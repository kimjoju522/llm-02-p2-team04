"""인스타그램 게시. 대사투! festival 웹(데모 v06 backend/sns_*_v06.py)의 방식을 그대로 옮겼다.

- 계정 연결: Meta 앱(IG_APP_ID, IG_APP_SECRET)으로 OAuth. IG_CONFIG_ID 가 있으면 '통합 로그인'
  (facebook.com 승인, graph.facebook.com 게시, 만료 없는 시스템 사용자 토큰), 없으면 'Instagram 로그인'
  (instagram.com 승인, graph.instagram.com 게시, 60일 토큰을 30일 남으면 갱신).
- 이미지 주소: Supabase Storage 비공개 버킷 sns-temp 에 올리고 1시간짜리 서명 주소를 인스타에 준다. 게시가 끝나면 지운다.
- 게시 순서: 장마다 컨테이너(is_carousel_item) → 모두 FINISHED → 캐러셀 컨테이너 → FINISHED → media_publish 한 번 → permalink.
- Vercel 서버 함수는 오래 기다릴 수 없어서, 기다리기(상태 확인)는 화면이 몇 초마다 묻는다. 서버는 한 번에 한 단계만 한다.
- 토큰·앱 비밀값·서명 주소는 화면·기록·오류 문구에 남기지 않는다. Meta 가 보낸 오류 문구도 옮기지 않고 번호만 보여 준다.
- 토큰은 Supabase 표 sns_account 에 암호화해 둔다(비밀 키로만 읽음, RLS 정책 없음).
"""
import sys
import base64
import hashlib
import hmac
import json
import os
import re
import secrets
import time
import urllib.error
import urllib.parse
import urllib.request

VERSION = 'v27.0'
IG_AUTH = 'https://www.instagram.com/oauth/authorize'
IG_SHORT = 'https://api.instagram.com/oauth/access_token'
IG_GRAPH = 'https://graph.instagram.com'
FB_DIALOG = 'https://www.facebook.com/dialog/oauth'
FB_GRAPH = 'https://graph.facebook.com/' + VERSION
IG_PUBLISH = 'instagram_business_content_publish'
IG_SCOPES = 'instagram_business_basic,' + IG_PUBLISH
UNIFIED_LIFETIME = 10 * 365 * 86400
IG_MARGIN, IG_MIN_AGE = 30 * 86400, 86400
BUCKET = 'sns-temp'
SIGN_SECONDS = 3600
STATE_SECONDS = 600
QUOTA = {4, 9, 17, 32, 613}

NOT_CONFIGURED = '인스타 앱 설정(IG_APP_ID, IG_APP_SECRET)이 아직 없어요. Vercel 환경변수(이 컴퓨터는 .env)에 넣어 주세요.'
NO_STORE = 'SUPABASE_SERVICE_ROLE_KEY 가 없어서 연결 정보를 저장·읽지 못해요.'
NO_TABLE = 'Supabase 에 sns_account 표가 아직 없어요. 총괄 관리자가 SQL 을 실행해 주세요.'
NOT_CONNECTED = '연결된 인스타 계정이 없어요. 총괄 관리자가 ‘계정 연결’을 해 주세요.'
RECONNECT = '인스타 연결이 만료됐어요. 총괄 관리자가 다시 연결해 주세요.'
TEMPORARY = '인스타그램에 잠시 연결하지 못했어요. 잠시 후 다시 해 주세요.'
REJECTED = '계정 연결이 거절됐어요. 계정 연결을 처음부터 다시 해 주세요.'
NO_PUBLISH = '게시 권한이 빠졌어요. 다시 연결하면서 게시 권한을 허용해 주세요.'
NO_PROFILE = '인스타그램 계정 정보를 읽지 못했어요. 프로페셔널 계정인지 확인한 뒤 다시 연결해 주세요.'
BAD_STATE = '연결 요청이 오래됐거나 올바르지 않아요. ‘계정 연결’을 다시 눌러 주세요.'
STORAGE_FAILED = '이미지를 임시 저장소에 올리지 못했어요. 잠시 후 다시 해 주세요.'
IG_MEDIA = '인스타그램이 이미지를 받지 못했어요. JPEG, 4:5, 8MB 이하인지 확인해 주세요.'
IG_EXPIRED = '인스타그램 처리 시간이 지나 만료됐어요. 처음부터 다시 올려 주세요.'
UNCONFIRMED = '게시됐는지 확인하지 못했어요. 인스타 앱에서 올라갔는지 먼저 보고, 없을 때만 다시 올려 주세요.'


class IGError(Exception):
    def __init__(self, message, status=502):
        super().__init__(message)
        self.status = status


class Resp:
    def __init__(self, status, body):
        self.status, self.body = status, body or b''

    def json(self):
        try:
            data = json.loads(self.body)
        except ValueError:
            return {}
        return data if isinstance(data, dict) else {'data': data}


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


_OPENER = urllib.request.build_opener(_NoRedirect)


def call(method, url, headers=None, data=None, timeout=30):
    """바깥 호출 한 번. 어떤 상태든 Resp 로 돌려준다. 연결이 안 되면 None. (시험할 때 바꿔 끼운다)"""
    req = urllib.request.Request(url, data=data, method=method,
                                 headers=dict(headers or {}, **{'User-Agent': 'gongmyeong-manager/1.0'}))
    try:
        with _OPENER.open(req, timeout=timeout) as res:
            return Resp(res.status, res.read())
    except urllib.error.HTTPError as e:
        return Resp(e.code, e.read())
    except (urllib.error.URLError, OSError, ValueError):
        return None


class IG:
    def __init__(self, cfg, clock=time.time):
        self.cfg, self.clock = cfg, clock

    # ── 설정 ──
    def get(self, name):
        return str(self.cfg(name) or '').strip()

    def configured(self):
        return bool(self.get('IG_APP_ID') and self.get('IG_APP_SECRET'))

    def unified(self):
        return bool(self.get('IG_CONFIG_ID'))

    def graph(self):
        return FB_GRAPH if self.unified() else IG_GRAPH + '/' + VERSION

    def app(self):
        if not self.configured():
            raise IGError(NOT_CONFIGURED, 503)
        return self.get('IG_APP_ID'), self.get('IG_APP_SECRET')

    def supa(self):
        url, key = self.get('SUPABASE_URL').rstrip('/'), self.get('SUPABASE_SERVICE_ROLE_KEY')
        if not url.startswith('https://') or not key:
            raise IGError(NO_STORE, 503)
        return url, {'apikey': key, 'Authorization': 'Bearer ' + key}

    # ── 토큰 암호화: 앱 비밀값(또는 SNS_TOKEN_KEY)에서 만든 키로 HMAC-SHA256 스트림 + 무결성 표시 ──
    def _keys(self):
        base = (self.get('SNS_TOKEN_KEY') or self.app()[1]).encode()
        return (hmac.new(base, b'gongmyeong-sns-enc', hashlib.sha256).digest(),
                hmac.new(base, b'gongmyeong-sns-mac', hashlib.sha256).digest())

    def seal(self, text):
        enc, mac = self._keys()
        nonce, raw = secrets.token_bytes(16), text.encode()
        stream = b''.join(hmac.new(enc, nonce + i.to_bytes(4, 'big'), hashlib.sha256).digest()
                          for i in range(len(raw) // 32 + 1))
        ct = bytes(a ^ b for a, b in zip(raw, stream))
        tag = hmac.new(mac, nonce + ct, hashlib.sha256).digest()[:16]
        return 'v1.' + base64.urlsafe_b64encode(nonce + tag + ct).decode()

    def unseal(self, value):
        enc, mac = self._keys()
        try:
            blob = base64.urlsafe_b64decode(value[3:].encode()) if value.startswith('v1.') else b''
        except ValueError:
            blob = b''
        nonce, tag, ct = blob[:16], blob[16:32], blob[32:]
        if len(nonce) < 16 or not hmac.compare_digest(tag, hmac.new(mac, nonce + ct, hashlib.sha256).digest()[:16]):
            raise IGError(RECONNECT, 409)
        stream = b''.join(hmac.new(enc, nonce + i.to_bytes(4, 'big'), hashlib.sha256).digest()
                          for i in range(len(ct) // 32 + 1))
        return bytes(a ^ b for a, b in zip(ct, stream)).decode()

    # ── 연결 정보 저장 (Supabase 표 sns_account, 한 줄) ──
    def _rest(self, method, query='', body=None, prefer=None):
        url, h = self.supa()
        headers = dict(h)
        if body is not None:
            headers['Content-Type'] = 'application/json'
        if prefer:
            headers['Prefer'] = prefer
        r = call(method, url + '/rest/v1/sns_account' + query, headers,
                 None if body is None else json.dumps(body).encode())
        if r is None or r.status >= 500:
            raise IGError(TEMPORARY, 503)
        if r.status == 404 or (r.status >= 400 and b'sns_account' in r.body):
            raise IGError(NO_TABLE, 503)
        if r.status >= 400:
            raise IGError(NO_STORE, 503)
        return r

    def account(self):
        rows = json.loads(self._rest('GET', '?id=eq.1&select=*').body or b'[]')
        return rows[0] if rows else None

    def save(self, account_id, username, token, expires_at, by):
        now = int(self.clock())
        self._rest('POST', '', {'id': 1, 'mode': 'unified' if self.unified() else 'instagram', 'account_id': account_id,
                                'username': username, 'token': self.seal(token), 'expires_at': int(expires_at),
                                'refreshed_at': now, 'needs_reconnect': False, 'connected_by': by[:60]},
                   'resolution=merge-duplicates,return=minimal')

    def disconnect(self):
        self._rest('DELETE', '?id=eq.1')

    def status(self):
        if not self.configured():
            return {'ready': False, 'connected': False, 'reason': NOT_CONFIGURED}
        try:
            a = self.account()
        except IGError as e:
            return {'ready': False, 'connected': False, 'reason': str(e)}
        if not a:
            return {'ready': True, 'connected': False, 'reason': NOT_CONNECTED}
        expired = a.get('needs_reconnect') or int(a.get('expires_at') or 0) <= self.clock()
        return {'ready': True, 'connected': not expired, 'username': a.get('username') or '',
                'mode': '통합 로그인' if a.get('mode') == 'unified' else 'Instagram 로그인',
                'reason': RECONNECT if expired else ''}

    # ── OAuth ──
    def make_state(self, who):
        ts = str(int(self.clock()))
        who = re.sub(r'[^\w.@-]', '', who)[:40]
        sig = hmac.new(self.app()[1].encode(), ('state|%s|%s' % (ts, who)).encode(), hashlib.sha256).hexdigest()[:32]
        return '%s.%s.%s' % (ts, who, sig)

    def check_state(self, state):
        ts, _, rest = str(state).partition('.')
        who, _, sig = rest.rpartition('.')
        good = hmac.new(self.app()[1].encode(), ('state|%s|%s' % (ts, who)).encode(), hashlib.sha256).hexdigest()[:32]
        if not (ts.isdigit() and hmac.compare_digest(sig, good) and 0 <= self.clock() - int(ts) <= STATE_SECONDS):
            raise IGError(BAD_STATE, 400)
        return who

    def authorize_url(self, who, redirect_uri):
        client_id = self.app()[0]
        p = {'client_id': client_id, 'redirect_uri': redirect_uri, 'response_type': 'code', 'state': self.make_state(who)}
        if self.unified():
            p.update(config_id=self.get('IG_CONFIG_ID'), override_default_response_type='true')
            return FB_DIALOG + '?' + urllib.parse.urlencode(p)
        p.update(scope=IG_SCOPES, enable_fb_login='false', force_reauth='true')
        return IG_AUTH + '?' + urllib.parse.urlencode(p)

    def _send(self, method, url, data=None, headers=None):
        r = call(method, url, headers, data)
        if r is None or r.status == 429 or r.status >= 500:
            raise IGError(TEMPORARY, 503)
        return r

    def _ok(self, r, message=REJECTED):
        if r.status != 200:
            raise IGError(message)
        return r.json()

    @staticmethod
    def _first(body):
        data = body.get('data') if 'data' in body else None
        if data is None:
            return body
        return data[0] if isinstance(data, list) and data and isinstance(data[0], dict) else {}

    def finish(self, code, state, redirect_uri):
        who = self.check_state(state)
        client_id, secret = self.app()
        code = str(code).removesuffix('#_')
        q = urllib.parse.urlencode
        if self.unified():
            body = self._ok(self._send('GET', FB_GRAPH + '/oauth/access_token?' + q(
                {'client_id': client_id, 'client_secret': secret, 'redirect_uri': redirect_uri, 'code': code})))
            token = str(body.get('access_token') or '')
            if not token:
                raise IGError(REJECTED)
            expires = int(body.get('expires_in') or 0) or UNIFIED_LIFETIME
            found = self._ok(self._send('GET', FB_GRAPH + '/me/assigned_instagram_accounts?' + q(
                {'fields': 'id,username', 'access_token': token})), NO_PROFILE)
            item = self._first(found)
            account_id, username = str(item.get('id') or ''), str(item.get('username') or '')
        else:
            short = self._first(self._ok(self._send('POST', IG_SHORT, q(
                {'client_id': client_id, 'client_secret': secret, 'grant_type': 'authorization_code',
                 'redirect_uri': redirect_uri, 'code': code}).encode(),
                {'Content-Type': 'application/x-www-form-urlencoded'})))
            perms = short.get('permissions')
            if isinstance(perms, str):
                perms = [p.strip() for p in perms.split(',')]
            if not short.get('access_token'):
                raise IGError(REJECTED)
            if not isinstance(perms, list) or IG_PUBLISH not in perms:
                raise IGError(NO_PUBLISH)
            long = self._ok(self._send('GET', IG_GRAPH + '/access_token?' + q(
                {'grant_type': 'ig_exchange_token', 'client_secret': secret, 'access_token': short['access_token']})))
            token, expires = str(long.get('access_token') or ''), int(long.get('expires_in') or 0)
            if not token or not expires:
                raise IGError(REJECTED)
            me = self._first(self._ok(self._send('GET', IG_GRAPH + '/%s/me?' % VERSION + q(
                {'fields': 'user_id,username', 'access_token': token})), NO_PROFILE))
            account_id, username = str(me.get('user_id') or ''), str(me.get('username') or '')   # 게시에는 user_id 를 쓴다
        if not account_id:
            raise IGError(NO_PROFILE)
        self.save(account_id, username, token, self.clock() + expires, who)
        return username

    def access(self):
        """(계정 ID, 토큰). Instagram 로그인 토큰은 30일 안 남았고 하루 넘게 지났으면 갱신한다."""
        a = self.account()
        if not a:
            raise IGError(NOT_CONNECTED, 409)
        left = int(a.get('expires_at') or 0) - self.clock()
        if a.get('needs_reconnect') or left <= 0:
            raise IGError(RECONNECT, 409)
        token = self.unseal(a.get('token') or '')
        if a.get('mode') != 'unified' and left < IG_MARGIN and self.clock() - int(a.get('refreshed_at') or 0) > IG_MIN_AGE:
            r = call('GET', IG_GRAPH + '/refresh_access_token?' + urllib.parse.urlencode(
                {'grant_type': 'ig_refresh_token', 'access_token': token}))
            if r is not None and r.status == 200 and r.json().get('access_token'):
                token = r.json()['access_token']
                exp = self.clock() + int(r.json().get('expires_in') or 0)
                self._rest('PATCH', '?id=eq.1', {'token': self.seal(token), 'expires_at': int(exp),
                                                 'refreshed_at': int(self.clock())}, 'return=minimal')
            elif r is not None and (r.status == 401 or (r.status == 400 and (r.json().get('error') or {}).get('code') == 190)):
                self._rest('PATCH', '?id=eq.1', {'needs_reconnect': True}, 'return=minimal')
                raise IGError(RECONNECT, 409)
        return str(a['account_id']), token

    # ── 이미지 임시 저장 (Supabase Storage, 비공개 버킷 + 서명 주소) ──
    def put_image(self, jpeg):
        url, h = self.supa()
        name = secrets.token_urlsafe(24) + '.jpg'

        def upload():
            return call('POST', '%s/storage/v1/object/%s/%s' % (url, BUCKET, name),
                        dict(h, **{'Content-Type': 'image/jpeg', 'x-upsert': 'false'}), jpeg, 60)
        r = upload()
        if r is not None and r.status in (400, 404) and b'not found' in r.body.lower():
            call('POST', url + '/storage/v1/bucket', dict(h, **{'Content-Type': 'application/json'}),
                 json.dumps({'id': BUCKET, 'name': BUCKET, 'public': False}).encode())
            r = upload()
        if r is None or r.status not in (200, 201):
            raise IGError(STORAGE_FAILED)
        s = call('POST', '%s/storage/v1/object/sign/%s/%s' % (url, BUCKET, name),
                 dict(h, **{'Content-Type': 'application/json'}), json.dumps({'expiresIn': SIGN_SECONDS}).encode())
        link = (s.json().get('signedURL') or s.json().get('signedUrl')) if s is not None and s.status == 200 else ''
        if not isinstance(link, str) or not link.startswith('/'):
            self.delete_images([name])
            raise IGError(STORAGE_FAILED)
        return url + '/storage/v1' + link, name

    def delete_images(self, names):
        names = [n for n in names if isinstance(n, str) and re.fullmatch(r'[\w-]{20,64}\.jpg', n)][:10]
        if not names:
            return
        try:
            url, h = self.supa()
        except IGError:
            return
        call('DELETE', '%s/storage/v1/object/%s' % (url, BUCKET), dict(h, **{'Content-Type': 'application/json'}),
             json.dumps({'prefixes': names}).encode())

    # ── 게시 단계 ──
    @staticmethod
    def rejection(r):
        """Meta 의 오류 문구는 옮기지 않고 번호만 보여 준다."""
        if r is None or not 400 <= r.status < 500:
            return IGError(TEMPORARY, 503)
        err = r.json().get('error') if isinstance(r.json().get('error'), dict) else {}
        code, sub = err.get('code'), err.get('error_subcode')
        num = '%s%s' % (code, '-%s' % sub if sub else '')
        # 서버 기록(Vercel 로그)에만 번호와 Meta 제목을 남긴다. 토큰·게시 글은 남기지 않는다.
        sys.stderr.write('[ig] Meta 거절 %s %s %s\n' % (r.status, num, str(err.get('error_user_title') or err.get('type') or '')[:80]))
        if sub == 2207051:
            return IGError('인스타가 이 계정의 게시를 잠시 막았어요(새 계정·자동 게시 보호). 인스타 앱에서 알림을 확인하고, 몇 시간 뒤 다시 해 주세요. (오류 %s)' % num)
        if r.status == 429 or code in QUOTA or sub == 2207042:
            return IGError('인스타 게시 한도에 걸렸어요. 시간이 지난 뒤 다시 해 주세요. (오류 %s)' % num)
        if r.status == 401 or code == 190:
            return IGError(RECONNECT, 409)
        return IGError('인스타그램이 요청을 받지 않았어요. (오류 %s%s)' % (code, '-%s' % sub if sub else ''))

    def _post(self, edge, body, token, account_id):
        return call('POST', '%s/%s/%s' % (self.graph(), account_id, edge),
                    {'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json'}, json.dumps(body).encode(), 60)

    def _container(self, body, token, account_id):
        r = self._post('media', body, token, account_id)
        if r is not None and r.status == 400 and 'is_ai_generated' in body and (r.json().get('error') or {}).get('code') == 100:
            body = {k: v for k, v in body.items() if k != 'is_ai_generated'}   # 이 표시를 받지 않는 경우 한 번만 빼고 다시
            r = self._post('media', body, token, account_id)
        cid = str(r.json().get('id') or '') if r is not None and r.status == 200 else ''
        if not cid:
            raise self.rejection(r)
        return cid

    def item(self, jpeg, caption=None):
        """이미지 한 장 → 임시 저장 → 컨테이너. caption 이 있으면 한 장짜리 게시물, 없으면 캐러셀의 한 장."""
        if not jpeg.startswith(b'\xff\xd8') or len(jpeg) > 8 * 1024 * 1024:
            raise IGError(IG_MEDIA, 400)
        account_id, token = self.access()
        link, name = self.put_image(jpeg)
        body = {'image_url': link}
        if caption is None:
            body['is_carousel_item'] = True
        else:
            body.update(caption=check_caption(caption), is_ai_generated=True)
        try:
            return {'id': self._container(body, token, account_id), 'name': name}
        except IGError:
            self.delete_images([name])
            raise

    def wait(self, ids):
        """컨테이너 상태를 한 번 묻는다. 화면이 몇 초마다 다시 부른다."""
        account_id, token = self.access()
        out = {}
        for cid in ids[:11]:
            r = call('GET', '%s/%s?%s' % (self.graph(), cid, urllib.parse.urlencode({'fields': 'status_code', 'access_token': token})))
            if r is None or r.status >= 500:
                out[cid] = 'WAIT'
                continue
            if r.status >= 400:
                raise self.rejection(r)
            code = r.json().get('status_code') or 'WAIT'
            if code == 'ERROR':
                raise IGError(IG_MEDIA)
            if code == 'EXPIRED':
                raise IGError(IG_EXPIRED)
            out[cid] = code
        return out

    def parent(self, children, caption):
        account_id, token = self.access()
        if not 2 <= len(children) <= 10:
            raise IGError('캐러셀은 2~10장이에요.', 400)
        return self._container({'media_type': 'CAROUSEL', 'children': ','.join(children),
                                'caption': check_caption(caption), 'is_ai_generated': True}, token, account_id)

    def publish(self, creation_id, names):
        """media_publish 는 한 번만 보낸다. 결과가 불분명하면 컨테이너 상태로 확인하고, 다시 보내지 않는다."""
        account_id, token = self.access()
        try:
            r = self._post('media_publish', {'creation_id': creation_id}, token, account_id)
            media = str(r.json().get('id') or '') if r is not None and r.status == 200 else ''
            if media:
                p = call('GET', '%s/%s?%s' % (self.graph(), media, urllib.parse.urlencode({'fields': 'permalink', 'access_token': token})))
                link = p.json().get('permalink') if p is not None and p.status == 200 else ''
                link = link if isinstance(link, str) and re.match(r'https://(www\.)?instagram\.com/', link) else ''
                return {'state': 'done', 'media_id': media, 'link': link}
            if r is not None and 400 <= r.status < 500:
                raise self.rejection(r)
            s = call('GET', '%s/%s?%s' % (self.graph(), creation_id, urllib.parse.urlencode({'fields': 'status_code', 'access_token': token})))
            if s is not None and s.status == 200 and s.json().get('status_code') == 'PUBLISHED':
                return {'state': 'done', 'media_id': '', 'link': ''}
            return {'state': 'unknown', 'note': UNCONFIRMED}
        finally:
            self.delete_images(names)


def check_caption(caption):
    if not isinstance(caption, str) or len(caption) > 2200:
        raise IGError('게시 글은 2,200자 이하로 줄여 주세요.', 400)
    for mark, limit in (('#', 30), ('@', 20)):
        if len(re.findall(mark + r'(?=\w)', caption)) > limit:
            raise IGError('해시태그(#)는 30개, 계정 태그(@)는 20개까지예요.', 400)
    return caption


def container_id(value):
    value = str(value)
    if not re.fullmatch(r'\d{1,30}', value):
        raise IGError('요청이 올바르지 않아요.', 400)
    return value
