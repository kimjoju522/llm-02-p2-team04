/* 성인 인증 확인. 브라우저가 PortOne 휴대폰 본인인증을 마치면 인증 번호만 보내고,
   여기서 PortOne 에 직접 물어 19세 이상인지 확인한 뒤 adult_verifications 에 적는다.
   브라우저가 보낸 생년월일은 믿지 않는다. 생년월일·이름·전화번호는 저장하지 않는다.
   필요한 Vercel 환경변수(비밀, 사용자가 직접 넣음): PORTONE_API_SECRET, SUPABASE_SERVICE_ROLE_KEY */
const PUBLIC_URL = 'https://taevlbxbydblvlosvpnd.supabase.co';
const PUBLIC_KEY = 'sb_publishable_u6EjuE5L81PCUgCrAZob1A_t7_5qy8U';
const ID = /^iv-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/* 청소년보호법 기준(연 나이): 올해 19세가 되는 해에 태어났으면 성인 */
function adultBirth(birthDate) {
  const year = Number(String(birthDate || '').slice(0, 4));
  const now = Number(new Date().toLocaleString('en-CA', { timeZone: 'Asia/Seoul' }).slice(0, 4));
  return year > 1900 && now - year >= 19;
}

module.exports = async (req, res) => {
  const fail = (code, error) => res.status(code).json({ error });
  if (req.method !== 'POST') return fail(405, 'POST 로만 받아요.');
  const secret = (process.env.PORTONE_API_SECRET || '').trim();
  const admin = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!secret || !admin) return fail(503, '휴대폰 본인인증이 아직 연결되지 않았어요.');
  const url = (process.env.SUPABASE_URL || PUBLIC_URL).replace(/\/$/, '');
  const anon = process.env.SUPABASE_ANON_KEY || PUBLIC_KEY;

  const id = String((req.body || {}).id || '');
  const token = String(req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!ID.test(id)) return fail(400, '인증 번호가 올바르지 않아요.');
  if (!token) return fail(401, '로그인해 주세요.');

  try {
    /* 누가 보냈는지: 사용자 로그인 토큰으로 확인 */
    const who = await fetch(url + '/auth/v1/user', { headers: { apikey: anon, Authorization: 'Bearer ' + token } });
    if (!who.ok) return fail(401, '다시 로그인해 주세요.');
    const user = await who.json();

    /* 인증 결과: PortOne 에 직접 묻는다 */
    const r = await fetch('https://api.portone.io/identity-verifications/' + encodeURIComponent(id), { headers: { Authorization: 'PortOne ' + secret } });
    if (!r.ok) return fail(400, '인증 결과를 찾지 못했어요. 다시 해 주세요.');
    const v = await r.json();
    if (v.status !== 'VERIFIED') return fail(400, '본인인증을 끝까지 마치지 않았어요.');
    const at = Date.parse(v.verifiedAt || '');
    if (!at || Date.now() - at > 30 * 60 * 1000) return fail(400, '인증한 지 오래됐어요. 다시 해 주세요.');
    if (!adultBirth(v.verifiedCustomer && v.verifiedCustomer.birthDate)) return fail(403, '19세 미만은 살 수 없어요.');

    /* 적기: 계정마다 한 줄(다시 인증하면 날짜만 새로). 같은 인증 번호를 다른 계정이 쓰면 막힌다 */
    const save = await fetch(url + '/rest/v1/adult_verifications?on_conflict=user_id', {
      method: 'POST',
      headers: { apikey: admin, Authorization: 'Bearer ' + admin, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({ user_id: user.id, verification_id: id, verified_at: new Date().toISOString() })
    });
    if (!save.ok) {
      const text = await save.text();
      if (/23505|duplicate/.test(text)) return fail(409, '이미 다른 계정에서 쓴 인증이에요.');
      console.error('adult save', save.status, text.slice(0, 200));
      return fail(500, '인증은 됐지만 저장하지 못했어요. 잠시 뒤 다시 해 주세요.');
    }
  } catch (e) {
    console.error('adult', e.message);
    return fail(502, '인증 서버에 연결하지 못했어요. 잠시 뒤 다시 해 주세요.');
  }
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({ ok: true });
};
