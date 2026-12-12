"""운영 매니저 웹 서버. 컴퓨터에서는 127.0.0.1 로만 열린다.
Vercel 에서는 api/index.py 가 이 파일을 쓰고, 모든 요청에서 Supabase 직원 로그인을 확인한다.

화면(index.html)을 보여 주고, 에이전트 호출을 받아 AI 에 전달한다.
- claude : 이 컴퓨터에 로그인된 Claude Code 명령 (내 계정)
- gpt    : 이 컴퓨터에 로그인된 Codex 명령 (내 ChatGPT 계정)
- free   : 무료 API (Gemini). .env 의 GEMINI_API_KEY 가 있을 때만
- groq   : 무료 API (Groq). .env 의 GROQ_API_KEY 가 있을 때만
키는 이 저장소의 .env 에서만 읽는다(다른 프로젝트의 환경변수를 쓰지 않는다).
실패해도 다른 AI 로 몰래 바꾸지 않는다.
"""
import base64
import hmac
import json
import os
import re
import secrets
import shutil
import subprocess
import sys
import tempfile
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
sys.path.insert(0, str(ROOT / 'agents'))
import prompts  # noqa: E402
sys.path.insert(0, str(HERE))
import ig  # noqa: E402

PORT = 5173
# Vercel 에서 돌 때. 키는 프로젝트 환경변수에서 읽고, Claude·GPT 구독은 쓸 수 없다.
HOSTED = bool(os.environ.get('VERCEL'))
HOSTED_ENV = ('GEMINI_API_KEY', 'GEMINI_MODEL', 'GROQ_API_KEY', 'GROQ_MODEL', 'CF_ACCOUNT_ID',
              'CF_API_TOKEN', 'SUPABASE_URL', 'SUPABASE_ANON_KEY',
              # 인스타 게시 (서버 안에서만 쓰고 화면으로 보내지 않는다)
              'IG_APP_ID', 'IG_APP_SECRET', 'IG_CONFIG_ID', 'SNS_TOKEN_KEY', 'SUPABASE_SERVICE_ROLE_KEY')
MAX_BODY = 200_000
# 로그인 항목(LaunchAgent)으로 켜면 PATH 가 짧아서 명령 위치를 더해 준다.
EXTRA_PATH = [str(Path.home() / '.local/bin'), '/opt/homebrew/bin', '/usr/local/bin']
# AI 명령에는 이 환경변수만 넘긴다(.env 의 키는 넘기지 않는다).
KEEP_ENV = ('HOME', 'USER', 'LOGNAME', 'SHELL', 'TERM', 'LANG', 'LC_ALL', 'TMPDIR',
            'CLAUDE_CONFIG_DIR', 'CODEX_HOME', 'HTTPS_PROXY', 'HTTP_PROXY', 'NO_PROXY')
LABEL = {'claude': 'Claude (내 계정)', 'gpt': 'GPT (내 계정)', 'free': '무료 API (Gemini)',
         'groq': '무료 API (Groq)'}
# AI 마다 동시에 부를 수 있는 수. 서로 다른 AI 와 서로 다른 일은 함께 돈다.
GATES = {k: threading.BoundedSemaphore(n) for k, n in
         (('claude', 3), ('gpt', 2), ('free', 4), ('groq', 4), ('image', 1), ('gptimage', 1))}
PHONE = re.compile(r'01[016789][-. ]?\d{3,4}[-. ]?\d{4}')
EMAIL = re.compile(r'[\w.+-]+@[\w-]+(\.[\w-]+)+')


class AIError(Exception):
    """화면에 그대로 보여 줄 수 있는 실패 이유."""


# 공명 Supabase 의 공개 값. 브라우저에 그대로 전달되는 값이고, 데이터는 RLS 정책이 지킨다.
# 환경변수나 .env 에 값이 있으면 그 값이 우선한다. secret 키는 여기에 절대 적지 않는다.
PUBLIC_SUPABASE = {'SUPABASE_URL': 'https://taevlbxbydblvlosvpnd.supabase.co',
                   'SUPABASE_ANON_KEY': 'sb_publishable_u6EjuE5L81PCUgCrAZob1A_t7_5qy8U'}


def load_env():
    """app/manager/.env 와 저장소 맨 위 .env 를 읽는다. 비밀 값은 화면으로 보내지 않는다."""
    if HOSTED:
        values = {k: os.environ[k].strip() for k in HOSTED_ENV if os.environ.get(k)}
    else:
        values = {}
        for path in (ROOT / '.env', HERE / '.env'):
            if path.is_file():
                for line in path.read_text(encoding='utf-8').splitlines():
                    key, sep, value = line.strip().partition('=')
                    value = value.strip().strip('"\'')
                    # 같은 이름이 두 번 있으면 값이 있는 줄을 쓴다 (빈 줄이 앞에서 넣은 키를 지우지 않게)
                    if sep and value and not key.startswith('#'):
                        values[key.strip()] = value
    for key, value in PUBLIC_SUPABASE.items():
        values[key] = values.get(key) or value
    return values


def search_path():
    return os.pathsep.join(EXTRA_PATH + [os.environ.get('PATH', '/usr/bin:/bin')])


def command(name):
    return shutil.which(name, path=search_path())


def providers():
    ready = {'claude': bool(command('claude')), 'gpt': bool(command('codex')),
             'free': bool(load_env().get('GEMINI_API_KEY')),
             'groq': bool(load_env().get('GROQ_API_KEY'))}
    return [{'id': k, 'label': LABEL[k], 'ready': ready[k]} for k in LABEL
            if not (HOSTED and k in ('claude', 'gpt'))]


def redact(value):
    """전화번호·이메일은 AI 로 보내기 전에 가린다."""
    if isinstance(value, str):
        return EMAIL.sub('[이메일]', PHONE.sub('[전화번호]', value))
    if isinstance(value, list):
        return [redact(v) for v in value]
    if isinstance(value, dict):
        return {k: redact(v) for k, v in value.items()}
    return value


def cli_env():
    env = {k: v for k, v in os.environ.items() if k in KEEP_ENV}
    env['PATH'] = search_path()
    return env


def run(args, text, cwd, timeout=240):
    try:
        done = subprocess.run(args, input=text, cwd=cwd, env=cli_env(), capture_output=True,
                              text=True, encoding='utf-8', timeout=timeout)
    except subprocess.TimeoutExpired:
        raise AIError('AI 답이 너무 오래 걸려 멈췄어요. 다시 해 주세요.')
    except OSError:
        raise AIError('AI 명령을 실행하지 못했어요.')
    if done.returncode:
        sys.stderr.write('[ai] exit %d: %s\n' % (done.returncode, (done.stderr or done.stdout)[-600:]))
    return done


def ask_claude(system, user, schema, tier):
    env = load_env()
    model = (env.get('CLAUDE_MODEL_HIGH') or 'sonnet') if tier == 'high' else (env.get('CLAUDE_MODEL_LIGHT') or 'haiku')
    args = [command('claude'), '-p', '--model', model, '--tools', '', '--strict-mcp-config',
            '--setting-sources', '', '--disable-slash-commands', '--no-session-persistence',
            '--output-format', 'json', '--system-prompt', system,
            '--json-schema', json.dumps(schema, ensure_ascii=False)]
    with tempfile.TemporaryDirectory() as tmp:
        done = run(args, user, tmp)
    try:
        out = json.loads(done.stdout)['structured_output']
    except (ValueError, KeyError, TypeError):
        out = None
    if not isinstance(out, dict):
        raise AIError('Claude 에서 답을 받지 못했어요. 터미널에서 claude 로그인과 사용 한도를 확인해 주세요.')
    return out


def ask_gpt(system, user, schema, tier):
    with tempfile.TemporaryDirectory() as tmp:
        schema_file, out_file = os.path.join(tmp, 'schema.json'), os.path.join(tmp, 'out.json')
        Path(schema_file).write_text(json.dumps(schema), encoding='utf-8')
        args = [command('codex'), 'exec', '--skip-git-repo-check', '--ephemeral', '--sandbox', 'read-only',
                '--disable', 'image_generation',
                '--output-schema', schema_file, '--output-last-message', out_file, '-']
        if tier != 'high':   # 카드뉴스 글처럼 깊은 추론이 필요 없는 일은 덜 생각하게 해서 빨리 받는다
            args[2:2] = ['-c', 'model_reasoning_effort="low"']
        run(args, system + '\n\n[입력]\n' + user, tmp)
        try:
            out = json.loads(Path(out_file).read_text(encoding='utf-8'))
        except (OSError, ValueError):
            raise AIError('GPT 에서 답을 받지 못했어요. 터미널에서 codex 로그인과 사용 한도를 확인해 주세요.')
    return out


GEMINI_SPARE = 'gemini-flash-lite-latest'   # 기본 모델이 붐빌 때(503) 대신 쓰는 가벼운 모델


class _GeminiBusy(Exception):
    def __init__(self, limit=False):
        super().__init__()
        self.limit = limit   # True 면 한도(429), False 면 붐빔(503 등)


def _gemini_once(model, key, body):
    req = urllib.request.Request(
        'https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent' % model,
        data=json.dumps(body).encode('utf-8'),
        headers={'Content-Type': 'application/json', 'x-goog-api-key': key})
    try:
        with urllib.request.urlopen(req, timeout=120) as res:
            data = json.load(res)
        text = ''.join(p.get('text', '') for p in data['candidates'][0]['content']['parts'])
        return json.loads(text)
    except urllib.error.HTTPError as e:
        sys.stderr.write('[ai] gemini http %d\n' % e.code)
        if e.code in (500, 502, 503, 504):
            raise _GeminiBusy()
        if e.code == 404 and model == GEMINI_SPARE:
            raise _GeminiBusy()
        if e.code == 429:
            raise _GeminiBusy(limit=True)   # 한도는 모델마다 따로라 가벼운 모델로 넘어간다
        raise AIError('무료 API 가 요청을 거절했어요 (%d). .env 의 키와 모델 이름을 확인해 주세요.' % e.code)
    except (urllib.error.URLError, OSError):
        raise AIError('무료 API 에 연결하지 못했어요. 인터넷을 확인해 주세요.')
    except (ValueError, KeyError, IndexError, TypeError):
        raise AIError('무료 API 의 답을 읽지 못했어요. 다시 해 주세요.')


def ask_free(system, user, schema, tier):
    """Gemini. 구글 쪽이 붐비면(503) 1초 뒤 한 번 더, 그래도 안 되면 가벼운 모델로 두 번까지 해 본다."""
    env = load_env()
    key = env.get('GEMINI_API_KEY')
    model = env.get('GEMINI_MODEL') or 'gemini-flash-latest'
    body = {'systemInstruction': {'parts': [{'text': system + '\n\n[답 형식 JSON Schema]\n' + json.dumps(schema, ensure_ascii=False)}]},
            'contents': [{'role': 'user', 'parts': [{'text': user}]}],
            'generationConfig': {'responseMimeType': 'application/json'}}
    tries = [(model, 0), (model, 1)] + ([(GEMINI_SPARE, 0), (GEMINI_SPARE, 1)] if model != GEMINI_SPARE else [])
    limit, skip = False, set()
    for m, wait in tries:
        if m in skip:
            continue
        if wait:
            time.sleep(wait)
        try:
            return _gemini_once(m, key, body)
        except _GeminiBusy as e:
            if e.limit:          # 한도는 기다려도 바로 풀리지 않으니 이 모델은 건너뛴다
                limit = True
                skip.add(m)
            continue
    if limit:
        raise AIError('무료 API 의 사용 한도를 넘었어요. 1분쯤 뒤에 다시 해 주세요.')
    raise AIError('Gemini 가 지금 붐벼서 답하지 못했어요. 잠시 뒤에 다시 해 주세요.')

def fetch_json(url, headers, body=None, timeout=30, method=None):
    """바깥 API 한 번 부르기. 주소에 토큰이 들어갈 수 있어 주소는 기록하지 않는다."""
    headers = dict(headers, **{'User-Agent': 'gongmyeong-manager/1.0'})
    data = None
    if body is not None:
        data = json.dumps(body).encode('utf-8')
        headers['Content-Type'] = 'application/json'
    try:
        with urllib.request.urlopen(urllib.request.Request(url, data=data, headers=headers, method=method), timeout=timeout) as res:
            return json.load(res)
    except urllib.error.HTTPError as e:
        sys.stderr.write('[api] http %d\n' % e.code)
        if e.code == 429:
            raise AIError('사용 한도를 넘었어요. 잠시 뒤에 다시 해 주세요.')
        raise AIError('요청을 거절했어요 (%d). 키 값과 권한을 확인해 주세요.' % e.code)
    except (urllib.error.URLError, OSError):
        raise AIError('연결하지 못했어요. 인터넷을 확인해 주세요.')
    except ValueError:
        raise AIError('답을 읽지 못했어요.')


def ask_groq(system, user, schema, tier):
    env = load_env()
    body = {'model': env.get('GROQ_MODEL') or 'openai/gpt-oss-120b',
            'messages': [{'role': 'system', 'content': system}, {'role': 'user', 'content': user}],
            'response_format': {'type': 'json_schema',
                                'json_schema': {'name': 'answer', 'strict': True, 'schema': schema}}}
    data = fetch_json('https://api.groq.com/openai/v1/chat/completions',
                      {'Authorization': 'Bearer ' + env.get('GROQ_API_KEY', '')}, body, 120)
    try:
        return json.loads(data['choices'][0]['message']['content'])
    except (ValueError, KeyError, IndexError, TypeError):
        raise AIError('Groq 의 답을 읽지 못했어요. 다시 해 주세요.')


ASK = {'claude': ask_claude, 'gpt': ask_gpt, 'free': ask_free, 'groq': ask_groq}


# ── API 연결: 어떤 기능에 어떤 키가 필요한지. 키 값은 화면으로 보내지 않는다 ──
CONNECTIONS = [
    {'id': 'gemini', 'group': '글·봇', 'name': 'Gemini', 'use': '소개 글 · 인스타 글 · 사실 확인 · 도움 봇 울림이',
     'keys': ['GEMINI_API_KEY'], 'cost': '무료 한도', 'url': 'https://aistudio.google.com/apikey',
     'note': '새 프로젝트에서 키를 만드세요. 같은 프로젝트의 키는 한도를 함께 씁니다. 입력이 서비스 개선에 쓰일 수 있어요.'},
    {'id': 'groq', 'group': '글·봇', 'name': 'Groq', 'use': '소개 글 · 인스타 글 · 사실 확인 · 도움 봇 울림이',
     'keys': ['GROQ_API_KEY'], 'cost': '무료 요금제', 'url': 'https://console.groq.com/keys',
     'note': '한도는 계정(조직)마다 셉니다. Gemini 가 막힐 때 골라 쓰세요.'},
    {'id': 'cloudflare', 'group': '이미지', 'name': 'Cloudflare Workers AI', 'use': '카드뉴스 시안 그림',
     'keys': ['CF_ACCOUNT_ID', 'CF_API_TOKEN'], 'cost': '하루 무료 한도',
     'url': 'https://dash.cloudflare.com/?to=/:account/ai/workers-ai',
     'note': '한도는 계정마다 셉니다. 만든 그림은 시안이며 실제 작품 사진처럼 쓰지 않아요.'},
    {'id': 'instagram', 'group': '인스타 업로드', 'name': 'Instagram API', 'use': '카드뉴스를 공명 인스타 계정에 바로 게시 (대사투 웹과 같은 방식)',
     'keys': ['IG_APP_ID', 'IG_APP_SECRET', 'SUPABASE_SERVICE_ROLE_KEY'], 'cost': '무료', 'url': 'https://developers.facebook.com/apps',
     'note': 'Meta 개발자 앱과 인스타 프로페셔널 계정이 필요해요. 통합 로그인이면 IG_CONFIG_ID 도 넣어요. 키를 넣은 뒤 Vercel 사이트에서 총괄 관리자가 ‘계정 연결’을 해요. 앱이 개발 모드면 그 앱에 역할(관리자·테스터)이 있는 페이스북 계정으로 허용해야 해요. 아니면 ‘앱이 비활성 상태임’이 떠요.'},
    {'id': 'supabase', 'group': '두 웹 연결', 'name': 'Supabase', 'use': '상품·주문·문의 함께 보기 (연결 기능은 다음 단계)',
     'keys': ['SUPABASE_URL', 'SUPABASE_ANON_KEY'], 'cost': '무료 요금제', 'url': 'https://supabase.com/dashboard',
     'note': '공명 프로젝트의 anon(publishable) 키만 넣으세요. service_role 키는 넣지 않아요.'},
]
SUPABASE_HOST = re.compile(r'https://[a-z0-9]+\.supabase\.co/?')


def secret_key(key):
    """service_role(비밀) 키인지 본다. 비밀 키는 화면으로 보내지 않는다."""
    if key.startswith('sb_secret_'):
        return True
    parts = key.split('.')
    if len(parts) != 3:
        return False
    try:
        pad = parts[1] + '=' * (-len(parts[1]) % 4)
        return json.loads(base64.urlsafe_b64decode(pad)).get('role') != 'anon'
    except (ValueError, AttributeError):
        return True


def supabase_public():
    env = load_env()
    url, key = env.get('SUPABASE_URL', ''), env.get('SUPABASE_ANON_KEY', '')
    if SUPABASE_HOST.fullmatch(url) and key and not secret_key(key):
        return {'url': url.rstrip('/'), 'key': key}
    return {}


def staff_role(header):
    """Authorization 머리글의 로그인 토큰이 직원 것인지 Supabase 에 묻는다. 아니면 빈 글."""
    kind, _, token = (header or '').partition(' ')
    pub = supabase_public()
    if kind != 'Bearer' or not re.fullmatch(r'[A-Za-z0-9._~+/=-]{3,4000}', token) or not pub:
        return ''
    try:
        role = fetch_json(pub['url'] + '/rest/v1/rpc/my_role',
                          {'apikey': pub['key'], 'Authorization': 'Bearer ' + token}, {}, 10)
    except AIError:
        return ''
    return role if role in ('admin', 'manager', 'member') else ''


# ───── 계정 관리 (Vercel 의 총괄 관리자만) ─────
EMAIL = re.compile(r'[^@\s]{1,64}@[^@\s]{1,190}\.[^@\s]{2,24}')
NEW_ROLES = ('member', 'manager')   # 공명 테스터, 운영 매니저. 총괄 관리자는 화면에서 만들지 않는다.


def auth_users(url, admin):
    users = {}
    for page in range(1, 26):
        batch = fetch_json('%s/auth/v1/admin/users?page=%d&per_page=200' % (url, page), admin)['users']
        users.update((u['id'], u) for u in batch)
        if len(batch) < 200:
            break
    return users


def manage_staff(authorization, body):
    """로그인 계정은 비밀 키로, 직원 표는 총괄 관리자의 로그인 토큰으로(RLS) 다룬다."""
    pub = supabase_public()
    secret = os.environ.get('SUPABASE_SERVICE_ROLE_KEY', '').strip()
    action = body['action']
    if not secret:
        if action == 'list':
            return {'ready': False}
        raise AIError('Vercel 에 SUPABASE_SERVICE_ROLE_KEY 가 없어요.')
    admin = {'apikey': secret, 'Authorization': 'Bearer ' + secret}
    me = {'apikey': pub['key'], 'Authorization': authorization, 'Prefer': 'return=representation'}
    table = pub['url'] + '/rest/v1/staff'
    accounts = pub['url'] + '/auth/v1/admin/users'
    rows = {r['user_id']: r for r in fetch_json(table + '?select=user_id,name,role&order=created_at', me)}

    def password():
        pw = str(body['pw'])
        if not 8 <= len(pw) <= 72:
            raise AIError('비밀번호는 8~72자로 해 주세요.')
        return pw

    if action == 'list':
        users = auth_users(pub['url'], admin)
        return {'ready': True, 'staff': [{'id': i, 'name': r['name'], 'role': r['role'],
                                          'email': users.get(i, {}).get('email', '')} for i, r in rows.items()]}
    if action == 'add':
        name = str(body['name']).strip()
        email = str(body['email']).strip().lower()
        role = body['role']
        if not 1 <= len(name) <= 40:
            raise AIError('이름은 1~40자로 적어 주세요.')
        if not EMAIL.fullmatch(email):
            raise AIError('이메일을 다시 확인해 주세요.')
        if role not in NEW_ROLES:
            raise AIError('역할을 다시 골라 주세요.')
        pw = password()
        old = next((u for u in auth_users(pub['url'], admin).values()
                    if (u.get('email') or '').lower() == email), None)
        kept = False
        if old and old['id'] in rows:
            raise AIError('이미 직원으로 등록된 이메일이에요.')
        if not old:
            uid = fetch_json(accounts, admin, {'email': email, 'password': pw, 'email_confirm': True})['id']
        else:
            uid = old['id']
            if old.get('email_confirmed_at'):   # 본인이 인증한 계정의 비밀번호는 건드리지 않는다
                kept = True
            else:                               # 인증 안 된 가입은 누가 만들었는지 모르니 새로 정한다
                fetch_json(accounts + '/' + uid, admin, {'password': pw, 'email_confirm': True}, method='PUT')
        fetch_json(table, me, {'user_id': uid, 'name': name, 'role': role})
        return {'ok': True, 'kept': kept}
    uid = str(body['id'])
    if uid not in rows or rows[uid]['role'] == 'admin':
        raise AIError('바꿀 수 없는 계정이에요.')
    if action == 'pw':
        fetch_json(accounts + '/' + uid, admin, {'password': password()}, method='PUT')
        return {'ok': True}
    if action == 'remove':                      # 직원 표에서만 뺀다. 로그인 계정은 남는다.
        fetch_json(table + '?user_id=eq.' + urllib.parse.quote(uid), me, method='DELETE')
        return {'ok': True}
    raise AIError('모르는 요청이에요.')


def connections():
    env = load_env()
    return [dict(c, ready=all(env.get(k) for k in c['keys'])) for c in CONNECTIONS]


def ig_client():
    return ig.IG(lambda name: load_env().get(name))


IG_ROUTES = ('/api/igstatus', '/api/igconnect', '/api/igdisconnect', '/api/igitem', '/api/igwait',
             '/api/igparent', '/api/igpublish', '/api/igclean')
IG_ADMIN = ('/api/igconnect', '/api/igdisconnect')
IG_POSTER = ('/api/igitem', '/api/igwait', '/api/igparent', '/api/igpublish', '/api/igclean')


def ig_route(path, body, role, host):
    """인스타 게시 한 단계. 기다리기는 화면이 몇 초마다 /api/igwait 로 묻는다."""
    c = ig_client()
    if path == '/api/igstatus':
        return c.status()
    if path == '/api/igconnect':
        if not HOSTED:
            raise ig.IGError('계정 연결은 Vercel 사이트(https)에서 해요. 연결하면 이 컴퓨터에서도 같은 계정으로 올라가요.', 400)
        return {'url': c.authorize_url(role, ig_redirect(host))}  # 이름은 페이스북 주소에 넣지 않는다
    if path == '/api/igdisconnect':
        c.disconnect()
        return {'ok': True}
    if path == '/api/igitem':
        data = str(body['image'])
        if not data.startswith('data:image/jpeg;base64,'):
            raise ig.IGError(ig.IG_MEDIA, 400)
        jpeg = base64.b64decode(data.split(',', 1)[1], validate=True)
        caption = body.get('caption')
        return c.item(jpeg, None if caption is None else str(caption))
    if path == '/api/igwait':
        return {'status': c.wait([ig.container_id(i) for i in body['ids']])}
    if path == '/api/igparent':
        return {'id': c.parent([ig.container_id(i) for i in body['children']], str(body['caption']))}
    if path == '/api/igpublish':
        return c.publish(ig.container_id(body['creation_id']), list(body.get('names') or []))
    c.delete_images(list(body.get('names') or []))
    return {'ok': True}


def ig_redirect(host):
    if not re.fullmatch(r'[a-z0-9.-]{3,200}', host or ''):
        raise ig.IGError('요청이 올바르지 않아요.', 400)
    return 'https://%s/api/igcallback' % host


def ig_page(ok, text):
    color = '#2c6c49' if ok else '#b8332a'
    return ('<!DOCTYPE html><html lang="ko"><meta charset="utf-8"><title>인스타 계정 연결</title>'
            '<body style="font-family:-apple-system,sans-serif;max-width:420px;margin:60px auto;padding:0 18px">'
            '<h2 style="color:%s">%s</h2><p>이 창을 닫고 운영 매니저 웹으로 돌아가요.</p>'
            '<p><a href="/">운영 매니저 웹 열기</a></p></body></html>' % (color, html_escape(text))).encode('utf-8')


def html_escape(t):
    return str(t).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')


def check_connection(cid):
    spec = next((c for c in CONNECTIONS if c['id'] == cid), None)
    if spec is None:
        raise AIError('요청이 올바르지 않아요.')
    env = load_env()
    if not all(env.get(k) for k in spec['keys']):
        raise AIError('.env 에 %s 가 비어 있어요.' % ', '.join(spec['keys']))
    if cid == 'gemini':
        fetch_json('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1',
                   {'x-goog-api-key': env['GEMINI_API_KEY']})
    elif cid == 'groq':
        fetch_json('https://api.groq.com/openai/v1/models', {'Authorization': 'Bearer ' + env['GROQ_API_KEY']})
    elif cid == 'cloudflare':
        fetch_json('https://api.cloudflare.com/client/v4/accounts/%s/ai/models/search?per_page=1'
                   % urllib.parse.quote(env['CF_ACCOUNT_ID'], safe=''),
                   {'Authorization': 'Bearer ' + env['CF_API_TOKEN']})
    elif cid == 'instagram':
        st = ig_client().status()
        if not st['connected']:
            raise AIError(st['reason'])
        return '@%s 계정에 연결됐어요. (%s)' % (st['username'][:40], st['mode'])
    else:
        if secret_key(env['SUPABASE_ANON_KEY']):
            raise AIError('비밀(service_role) 키예요. 지우고 anon(publishable) 키를 넣어 주세요.')
        if not SUPABASE_HOST.fullmatch(env['SUPABASE_URL']):
            raise AIError('SUPABASE_URL 은 https://프로젝트이름.supabase.co 형식이어야 해요.')
        fetch_json(env['SUPABASE_URL'].rstrip('/') + '/auth/v1/settings', {'apikey': env['SUPABASE_ANON_KEY']})
    return '연결됐어요.'


# 그림 설명은 정해 둔 문장만 보낸다(화면이 보낸 글은 보내지 않는다).
MOTIFS = {
    'h1': 'Korean dangcho scroll vine pattern carved into a wooden surface',
    'h2': 'detail of Korean traditional wooden joinery, interlocking wood without nails',
    'h3': 'Korean traditional flower lattice window, wooden hanok door',
    'h4': 'Korean dancheong painted pattern in five cardinal colors',
    'h5': 'close up of a Korean traditional leather drum',
    'h6': 'Korean calligraphy brush with a bamboo handle on hanji paper',
    'h7': 'lotus flowers beside white porcelain on hanji paper',
}


GPT_IMAGES = Path.home() / '.codex' / 'generated_images'


def gpt_image(motif):
    """이 컴퓨터에 로그인한 GPT(codex)의 그림 기능으로 한 장 만든다. 정해 둔 문장만 보낸다."""
    if HOSTED or not command('codex'):
        raise AIError('GPT 그림은 이 컴퓨터의 운영 매니저 웹에서만 만들 수 있어요.')
    if not GATES['gptimage'].acquire(timeout=1):
        raise AIError('다른 그림을 만들고 있어요. 끝난 뒤에 다시 해 주세요.')
    try:
        with tempfile.TemporaryDirectory() as tmp:
            out_file = os.path.join(tmp, 'out.txt')
            ask = ('Generate exactly one square image: ' + motif + ', calm background, soft natural light, '
                   'photographic, no text, no letters, no people. Reply with only the absolute path of the generated image file.')
            run([command('codex'), 'exec', '--skip-git-repo-check', '--ephemeral', '--sandbox', 'read-only',
                 '--output-last-message', out_file, '-'], ask, tmp, timeout=240)
            try:
                said = Path(out_file).read_text(encoding='utf-8')
            except OSError:
                said = ''
        found = [Path(m) for m in re.findall(r'(/[^\s\'"`]+\.(?:png|jpe?g|webp))', said)]
        base = GPT_IMAGES.resolve()
        found = [f.resolve() for f in found if f.exists()]
        found = [f for f in found if base in f.parents]   # codex 그림 폴더 밖의 파일은 읽지 않는다
        if not found:
            raise AIError('GPT 에서 그림을 받지 못했어요. 터미널에서 codex 로그인과 사용 한도를 확인해 주세요.')
        src = found[0]
        with tempfile.TemporaryDirectory() as tmp:
            jpg = os.path.join(tmp, 'a.jpg')
            done = subprocess.run(['/usr/bin/sips', '-s', 'format', 'jpeg', '-s', 'formatOptions', '85', '-Z', '1350', str(src), '--out', jpg],
                                  capture_output=True, timeout=60)
            if done.returncode or not os.path.exists(jpg):
                raise AIError('그림을 JPEG 로 바꾸지 못했어요.')
            data = base64.b64encode(Path(jpg).read_bytes()).decode('ascii')
        try:
            src.unlink()
            src.parent.rmdir()   # 비었을 때만 지워진다
        except OSError:
            pass
        return 'data:image/jpeg;base64,' + data
    finally:
        GATES['gptimage'].release()


def make_image(hid, ai=''):
    motif = MOTIFS.get(hid)
    if not motif:
        raise AIError('이 홍보물에는 그림을 만들 수 없어요.')
    if ai == 'gpt':
        return gpt_image(motif)
    env = load_env()
    if not (env.get('CF_ACCOUNT_ID') and env.get('CF_API_TOKEN')):
        raise AIError('Cloudflare 키가 아직 없어요. API 연결 화면을 확인해 주세요.')
    if not GATES['image'].acquire(timeout=1):
        raise AIError('다른 그림을 만들고 있어요. 끝난 뒤에 다시 해 주세요.')
    try:
        data = fetch_json('https://api.cloudflare.com/client/v4/accounts/%s/ai/run/@cf/black-forest-labs/flux-1-schnell'
                          % urllib.parse.quote(env['CF_ACCOUNT_ID'], safe=''),
                          {'Authorization': 'Bearer ' + env['CF_API_TOKEN']},
                          {'prompt': motif + ', calm background, soft natural light, no text, no people', 'steps': 4}, 120)
    finally:
        GATES['image'].release()
    image = (data.get('result') or data).get('image')
    if not isinstance(image, str) or not re.fullmatch(r'[A-Za-z0-9+/=\s]+', image):
        raise AIError('그림을 받지 못했어요. 다시 해 주세요.')
    return 'data:image/jpeg;base64,' + image


def check(value, schema):
    """받은 답이 약속한 형식인지 확인한다."""
    kind = schema['type']
    if kind == 'object':
        if not isinstance(value, dict):
            raise AIError('AI 답의 형식이 달라요. 다시 해 주세요.')
        return {k: check(value.get(k), s) for k, s in schema['properties'].items()}
    if kind == 'array':
        if not isinstance(value, list):
            raise AIError('AI 답의 형식이 달라요. 다시 해 주세요.')
        return [check(v, schema['items']) for v in value[:20]]
    if kind == 'integer':
        if not isinstance(value, int):
            raise AIError('AI 답의 형식이 달라요. 다시 해 주세요.')
        return value
    if not isinstance(value, str) or ('enum' in schema and value not in schema['enum']):
        raise AIError('AI 답의 형식이 달라요. 다시 해 주세요.')
    return value[:2000]


def call_agent(provider, agent, data):
    spec = prompts.AGENTS.get(agent)
    if spec is None or provider not in ASK:
        raise AIError('요청이 올바르지 않아요.')
    if not any(p['id'] == provider and p['ready'] for p in providers()):
        raise AIError('%s 가 아직 연결되지 않았어요.' % LABEL[provider])
    system = prompts.COMMON + '\n\n' + spec['task']
    user = json.dumps(redact(data), ensure_ascii=False)
    gate = GATES[provider]
    if not gate.acquire(timeout=120):
        raise AIError('다른 만들기가 너무 많아요. 끝난 뒤에 다시 해 주세요.')
    try:
        return check(ASK[provider](system, user, spec['schema'], spec['tier']), spec['schema'])
    finally:
        gate.release()


class Handler(BaseHTTPRequestHandler):
    server_version = 'gongmyeong'

    def log_message(self, fmt, *args):
        sys.stderr.write('%s %s\n' % (self.log_date_time_string(), fmt % args))

    def reply(self, status, body, kind='application/json; charset=utf-8'):
        if not isinstance(body, bytes):
            body = json.dumps(body, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', kind)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(body)

    def local_host(self):
        # 다른 주소 이름으로 이 컴퓨터를 가리키는 요청(DNS 바꿔치기)을 막는다.
        port = self.server.server_port
        return self.headers.get('Host') in ('localhost:%d' % port, '127.0.0.1:%d' % port)

    def do_HEAD(self):
        self.do_GET()

    def route(self):
        path, _, query = self.path.partition('?')
        # Vercel 은 /api/이름 을 /api/index?route=이름 으로 넘길 수 있다.
        name = urllib.parse.parse_qs(query).get('route') if HOSTED else None
        return '/api/' + name[0] if name else path

    def do_GET(self):
        if not HOSTED and not self.local_host():
            return self.reply(403, {'error': '이 컴퓨터에서만 열 수 있어요.'})
        path = self.route()
        if not HOSTED and path in ('/', '/index.html'):   # 이 파일 말고는 내주지 않는다 (.env, 소스)
            return self.reply(200, (HERE / 'index.html').read_bytes(), 'text/html; charset=utf-8')
        if not HOSTED and path == '/photos/ulimi-run.webp':   # 로딩 화면에서 달려오는 울림이
            return self.reply(200, (HERE / 'photos' / 'ulimi-run.webp').read_bytes(), 'image/webp')
        if not HOSTED and path.startswith('/photos/'):   # 캐러셀 사진: photos/goods·photos/class 의 jpg 만 내준다
            m = re.fullmatch(r'/photos/(goods|class)/([a-z0-9_]+\.jpg)', path)
            f = HERE / 'photos' / m.group(1) / m.group(2) if m else None
            if not f or not f.is_file():
                return self.reply(404, {'error': '없는 사진이에요.'})
            return self.reply(200, f.read_bytes(), 'image/jpeg')
        if not HOSTED and path == '/api/pwreset':   # 비밀번호 다시 정하기: 터미널에 붙여 넣을 명령
            return self.reply(200, {'cmd': 'python3 "%s" reset-code' % (HERE / 'server.py')})
        if path == '/api/supabase':        # 로그인 전에 필요한 공개 값(anon 키)
            return self.reply(200, supabase_public())
        if path == '/api/igcallback':      # Meta 에서 돌아오는 길. 총괄 관리자가 만든 서명된 state 로 확인한다
            q = urllib.parse.parse_qs(self.path.partition('?')[2])
            if not HOSTED or 'code' not in q or 'state' not in q:
                return self.reply(400, ig_page(False, '연결하지 못했어요. 다시 해 주세요.'), 'text/html; charset=utf-8')
            try:
                name = ig_client().finish(q['code'][0], q['state'][0], ig_redirect(self.headers.get('Host')))
                return self.reply(200, ig_page(True, '@%s 계정에 연결됐어요.' % name), 'text/html; charset=utf-8')
            except ig.IGError as e:
                return self.reply(e.status, ig_page(False, str(e)), 'text/html; charset=utf-8')
        if HOSTED and not staff_role(self.headers.get('Authorization')):
            return self.reply(401, {'error': '직원 계정으로 로그인해 주세요.'})
        if path == '/api/providers':
            return self.reply(200, {'providers': providers()})
        if path == '/api/connections':
            return self.reply(200, {'connections': connections()})
        return self.reply(404, {'error': '없는 주소예요.'})

    def do_POST(self):
        # 다른 웹사이트가 내 구독을 쓰지 못하게, 이 화면이 보낸 요청만 받는다.
        origin = self.headers.get('Origin')
        scheme = 'https://' if HOSTED else 'http://'
        if (not (HOSTED or self.local_host()) or self.headers.get('X-Gongmyeong') != '1'
                or not (self.headers.get('Content-Type') or '').startswith('application/json')
                or (origin and origin != scheme + (self.headers.get('Host') or ''))):
            return self.reply(403, {'error': '허용되지 않은 요청이에요.'})
        path = self.route()
        known = ('/api/agent', '/api/check', '/api/image') + IG_ROUTES
        if not HOSTED:                     # 비밀번호 다시 정하기는 이 컴퓨터에서만
            known += ('/api/pwreset',)
        else:                              # 계정 관리는 Vercel 에서만 (컴퓨터에서는 화면 안 계정을 쓴다)
            known += ('/api/staff',)
        if path not in known:
            return self.reply(404, {'error': '없는 주소예요.'})
        if HOSTED:
            role = staff_role(self.headers.get('Authorization'))
            if not role or (path in ('/api/check', '/api/staff') + IG_ADMIN and role != 'admin'):
                return self.reply(401, {'error': '직원 계정으로 로그인해 주세요.'})
            if path in IG_POSTER and role not in ('admin', 'manager'):
                return self.reply(403, {'error': '인스타 게시는 총괄 관리자와 운영 매니저만 할 수 있어요.'})
        else:
            role = 'local'
        try:
            size = int(self.headers.get('Content-Length') or 0)
            if not 0 < size <= (4_000_000 if path == '/api/igitem' else MAX_BODY):
                raise ValueError
            body = json.loads(self.rfile.read(size))
            if path in IG_ROUTES:
                try:
                    return self.reply(200, ig_route(path, body, role, self.headers.get('Host')))
                except ig.IGError as e:
                    return self.reply(e.status, {'error': str(e)})
            if path == '/api/staff':
                try:
                    return self.reply(200, manage_staff(self.headers.get('Authorization'), body))
                except AIError as e:
                    return self.reply(502, {'error': str(e)})
            if path == '/api/pwreset':
                try:
                    return self.reply(200, {'ok': use_reset_code(body['code'])})
                except AIError as e:
                    return self.reply(403, {'error': str(e)})
            if path in ('/api/check', '/api/image'):
                try:
                    if path == '/api/check':
                        return self.reply(200, {'message': check_connection(str(body['id']))})
                    return self.reply(200, {'image': make_image(str(body['hid']), str(body.get('ai') or ''))})
                except AIError as e:
                    return self.reply(502, {'error': str(e)})
            provider, agent, data = body['provider'], int(body['agent']), body['data']
        except (ValueError, KeyError, TypeError, AttributeError):
            return self.reply(400, {'error': '요청이 올바르지 않아요.'})
        try:
            return self.reply(200, {'result': call_agent(provider, agent, data)})
        except AIError as e:
            return self.reply(502, {'error': str(e)})


# ── 총괄 관리자 비밀번호를 잊었을 때 (이 컴퓨터에서만) ──
# 터미널에서 `python3 server.py reset-code` 로 6자리 코드를 받는다. 터미널을 쓸 수 있는 사람 = 이 맥 주인.
# 화면은 이 코드를 확인받은 뒤에만 비밀번호를 다시 정하게 한다. 코드는 10분, 5번 틀리면 없어진다.
STATE = Path(os.environ.get('GONGMYEONG_STATE') or Path.home() / 'Library/Application Support/gongmyeong')
RESET_FILE = STATE / 'pw-reset.json'
RESET_LOCK = threading.Lock()


def new_reset_code():
    STATE.mkdir(parents=True, exist_ok=True)
    code = '%06d' % secrets.randbelow(10 ** 6)
    tmp = RESET_FILE.with_suffix('.tmp')
    tmp.write_text(json.dumps({'code': code, 'exp': time.time() + 600, 'tries': 0}), encoding='utf-8')
    os.chmod(tmp, 0o600)
    os.replace(tmp, RESET_FILE)
    return code


def use_reset_code(code):
    with RESET_LOCK:
        try:
            saved = json.loads(RESET_FILE.read_text(encoding='utf-8'))
        except (OSError, ValueError):
            raise AIError('코드가 없어요. 터미널에서 코드를 먼저 받아 주세요.')
        if time.time() > saved.get('exp', 0):
            RESET_FILE.unlink(missing_ok=True)
            raise AIError('코드 시간(10분)이 지났어요. 터미널에서 다시 받아 주세요.')
        if hmac.compare_digest(str(code).strip(), str(saved.get('code'))):
            RESET_FILE.unlink(missing_ok=True)
            return True
        saved['tries'] = saved.get('tries', 0) + 1
        if saved['tries'] >= 5:
            RESET_FILE.unlink(missing_ok=True)
            raise AIError('5번 틀려서 코드가 없어졌어요. 터미널에서 다시 받아 주세요.')
        RESET_FILE.write_text(json.dumps(saved), encoding='utf-8')
        raise AIError('코드가 맞지 않아요. (%d/5)' % saved['tries'])


def main():
    if len(sys.argv) > 1 and sys.argv[1] == 'reset-code':
        print('비밀번호 다시 정하기 코드: %s  (10분 동안, 한 번만 쓸 수 있어요)' % new_reset_code())
        return
    port = int(sys.argv[1]) if len(sys.argv) > 1 else PORT
    server = ThreadingHTTPServer(('127.0.0.1', port), Handler)
    print('http://localhost:%d' % port, flush=True)
    server.serve_forever()


if __name__ == '__main__':
    main()
