/* 내 컴퓨터에서 시험할 때 쓰는 서버. Vercel 에서는 쓰지 않는다.
   실행: node app/user/dev.js  →  http://localhost:5180 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const NAMES = ['GEMINI_API_KEY', 'GEMINI_MODEL', 'GROQ_API_KEY', 'GROQ_MODEL', 'SUPABASE_URL', 'SUPABASE_ANON_KEY', 'PORTONE_STORE_ID', 'PORTONE_CHANNEL_KEY', 'PORTONE_API_SECRET', 'SUPABASE_SERVICE_ROLE_KEY'];

/* app/user/.env 를 먼저, 없는 값은 app/manager/.env 에서 위 이름만 가져온다 */
for (const file of [path.join(ROOT, '.env'), path.join(ROOT, '..', 'manager', '.env')]) {
  try {
    for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
      const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
      if (m && NAMES.includes(m[1]) && m[2] && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  } catch (e) { /* 파일이 없으면 지나간다 */ }
}

const API = { '/api/config': require('./api/config'), '/api/adult': require('./api/adult') };
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.svg': 'image/svg+xml', '.json': 'application/json' };

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (API[url.pathname]) {
    res.status = (code) => { res.statusCode = code; return res; };
    res.json = (data) => { res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.end(JSON.stringify(data)); };
    let raw = '';
    req.on('data', (c) => { raw += c; if (raw.length > 10000) req.destroy(); });
    req.on('end', async () => {
      try { req.body = raw ? JSON.parse(raw) : {}; await API[url.pathname](req, res); }
      catch (e) { console.error(e.message); res.status(400).json({ error: '요청이 올바르지 않아요.' }); }
    });
    return;
  }
  const name = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname).slice(1) + (url.pathname.endsWith('/') ? 'index.html' : '');   // past-life/ 같은 폴더 주소는 그 안의 index.html
  const file = path.resolve(ROOT, name);
  const hidden = !file.startsWith(ROOT + path.sep) || name.split('/').some((p) => p.startsWith('.')) || name.startsWith('api/') || name === 'dev.js';
  if (hidden || !TYPES[path.extname(file)] || !fs.existsSync(file)) { res.statusCode = 404; return res.end('not found'); }
  res.setHeader('Content-Type', TYPES[path.extname(file)]);
  res.setHeader('Cache-Control', 'no-store');
  fs.createReadStream(file).pipe(res);
}).listen(Number(process.argv[2]) || 5180, '127.0.0.1', function () {
  console.log('http://localhost:' + this.address().port);
});
