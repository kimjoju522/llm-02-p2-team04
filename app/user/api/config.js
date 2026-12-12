/* 브라우저에 알려 줄 공개 값. anon(publishable) 키는 공개해도 되는 키이고, 비밀 키는 내보내지 않는다. */
function isSecret(key) {
  if (key.startsWith('sb_secret_')) return true;
  const parts = key.split('.');
  if (parts.length !== 3) return false;
  try { return JSON.parse(Buffer.from(parts[1], 'base64url').toString()).role !== 'anon'; } catch (e) { return true; }
}

/* 공명 Supabase 의 공개 값. 브라우저에 그대로 전달되는 값이고, 데이터는 RLS 정책이 지킨다.
   환경변수를 넣으면 그 값이 우선한다. secret 키는 여기에 절대 적지 않는다. */
const PUBLIC_URL = 'https://taevlbxbydblvlosvpnd.supabase.co';
const PUBLIC_KEY = 'sb_publishable_u6EjuE5L81PCUgCrAZob1A_t7_5qy8U';

module.exports = (req, res) => {
  const url = (process.env.SUPABASE_URL || PUBLIC_URL).replace(/\/$/, '');
  const key = process.env.SUPABASE_ANON_KEY || PUBLIC_KEY;
  const shop = /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url) && key && !isSecret(key);
  res.setHeader('Cache-Control', 'no-store');
  /* 휴대폰 본인인증(PortOne): 상점 아이디와 채널 키는 공개 값. 서버 쪽 비밀 키까지 있어야 켠다 */
  const store = (process.env.PORTONE_STORE_ID || '').trim(), channel = (process.env.PORTONE_CHANNEL_KEY || '').trim();
  const portone = store && channel && process.env.PORTONE_API_SECRET && process.env.SUPABASE_SERVICE_ROLE_KEY ? { storeId: store, channelKey: channel } : null;
  res.status(200).json({ ...(shop ? { url, key } : {}), ai: !!(process.env.GEMINI_API_KEY || process.env.GROQ_API_KEY), ...(portone ? { portone } : {}) });
};
