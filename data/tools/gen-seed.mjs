// data/goods·hand7·classes의 *_공개데이터.md, data/reference의 참고 자료 md(원본)에서 seed.sql을 만든다.
// 사용: 저장소 맨 위(gongmyeong/)에서  node data/tools/gen-seed.mjs
// md의 `항목 | 저장 위치 | 상태 | 값` 표와 `(\`칸\`, 목록|글)` 소제목을 읽는다. seed.sql은 직접 고치지 말고 md를 고친 뒤 다시 실행한다.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DATA = join(dirname(fileURLToPath(import.meta.url)), '..');

// 굿즈 상품명 앞부분 → [products.id, item_id] (승희님 app/user/data.js의 id)
const PRODUCT_ID = { 살빛: ['window-lamp', 'changhojang'], 새김: ['cardcase', 'jogakjang'] };

const sq = (s) => (s === undefined || s === null || s === '' ? 'null' : `'${String(s).replace(/'/g, "''")}'`);
const jstr = (s) => `"${String(s ?? '').replace(/\\/g, '\\\\').replace(/"/g, '\\"')}"`;
const jobj = (o) => '{' + Object.keys(o).sort().map((k) => `${jstr(k)}:${jstr(o[k])}`).join(',') + '}';
const jarr = (rows) => '[' + rows.map(jobj).join(',') + ']';
const cells = (l) => {
  const parts = l.replace(/^\|\s*/, '').replace(/\s*\|\s*$/, '').split(/\s*\|\s*/);
  while (parts.length && parts[parts.length - 1] === '') parts.pop();
  return parts;
};
const stripMd = (s) => s.replace(/\[([^\]]*)\]\(([^)]*)\)/g, '$1').replace(/\*\*/g, '');
const mdLink = (s) => { const m = s.match(/\[([^\]]*)\]\(([^)]*)\)/); return m ? [m[1], m[2]] : [s, s]; };
const num = (s) => { if (s === undefined || /없음/.test(s)) return undefined; const m = s.replace(/,/g, '').match(/(\d+)/); return m ? m[1] : undefined; };
// split(sep, n): 마지막 조각에 나머지를 남긴다
const splitN = (s, sep, n) => { const p = s.split(sep); return n > 1 && p.length > n ? [...p.slice(0, n - 1), p.slice(n - 1).join(sep)] : p; };
const readLines = (f) => readFileSync(f, 'utf8').split('\n').map((l) => l.replace(/\r$/, ''));

function goods(file, name) {
  const L = readLines(file);
  const v = {}; const specs = {}; const notice = [];
  for (let i = 0; i < L.length; i++) {
    const l = L[i];
    let m = l.match(/^###.*\(`([a-z_]+)`, (목록|글)\)/);
    if (m) {
      const [, fld, t] = m;
      let j = i + 1;
      if (t === '글') { while (L[j] === '') j++; v[fld] = L[j]; continue; }
      while (!/^\|/.test(L[j])) j++;
      const h = cells(L[j]); j += 2; const rows = [];
      while (j < L.length && /^\|/.test(L[j])) { const c = cells(L[j]); const o = {}; h.forEach((k, x) => { o[k] = c[x] === undefined ? undefined : stripMd(c[x]); }); rows.push(o); j++; }
      v[fld] = jarr(rows); continue;
    }
    m = l.match(/^\|[^|]*\| `products\.([^|]*)\| (기존|제안) \| (.*) \|$/);
    if (m) {
      const [, locs, , val] = m;
      const sm = locs.match(/^specs` · (.*?)\s*$/);
      if (sm) { specs[sm[1]] = stripMd(val); continue; }
      const cols = [...new Set([locs.match(/^([a-z_]+)/)[1], ...[...locs.matchAll(/([a-z_]+)`/g)].map((x) => x[1])])];
      const parts = cols.length > 1 ? splitN(val, ' · ', cols.length) : [val];
      cols.forEach((c, x) => { v[c] = parts[x]; });
      continue;
    }
    if (l === '```' && /notice/.test(L[i - 2] ?? '')) { let j = i + 1; while (L[j] !== '```') notice.push(L[j++]); i = j; }
  }
  const [id, item] = PRODUCT_ID[name.replace(/_.*/, '')];
  const imgs = [...(v.images ?? '').matchAll(/\]\(([^)]*)\)/g)].map((x) => x[1].replace(/^\.\.\/\.\.\//, ''));
  const ship = v.ship_type ?? ''; const days = ship.match(/\d+/g) ?? [];
  const w = v.weight_g ?? ''; const kg = w.match(/([\d.]+)\s*kg/);
  const pkg = (v.package_items ?? '').replace(/\([^)]*\)/g, '').replace(/\.\s.*/, '').split(',').map((x) => x.trim());
  const arr = (a) => `array[${a.map(sq).join(',')}]::text[]`;
  const c = {
    id: sq(id), item_id: sq(item), title: sq(v.title), description: sq(v.description),
    price: num(v.price) ?? 'null', list_price: num(v.list_price) ?? 'null', images: arr(imgs),
    subtitle: sq(v.subtitle), hook: sq(v.hook), product_type: sq(v.product_type),
    options: "'[]'", stock_limit: 'null', ship_fee: /무료/.test(v.ship_fee ?? '') ? 0 : (num(v.ship_fee) ?? 'null'),
    ship_type: sq(/주문/.test(ship) ? '주문 제작' : '재고'), lead_days: days.length ? days[days.length - 1] : 'null', size_image: 'null',
    size: sq(v.size), weight_g: kg ? Math.trunc(kg[1] * 1000) : (num(w) ?? 'null'), materials: sq(v.materials),
    package_items: arr(pkg), care: sq(v.care), maker: sq(v.maker), origin_country: sq(v.origin_country),
    warranty: sq(v.warranty), shipping_info: sq(v.shipping_info), notice: arr(notice), specs: sq(jobj(specs)) + '::jsonb',
  };
  for (const t of ['intro_scene', 'story_tradition', 'story_maker']) c[t] = sq(v[t]);
  for (const t of ['motifs', 'selling_points', 'process_steps', 'use_scenes', 'recommend_for', 'faq', 'product_details', 'install_steps']) c[t] = sq(v[t] ?? '[]') + '::jsonb';
  const k = Object.keys(c).sort();
  return `insert into public.products (${k.join(', ')})\nvalues (\n  ${k.map((x) => c[x]).join(',\n  ')}\n)\non conflict (id) do update set\n  ${k.filter((x) => x !== 'id').map((x) => `${x} = excluded.${x}`).join(',\n  ')};\n`;
}

// 종목 기본 정보 — baseline heritage_items의 기본 칸. 값은 research/손_7종목_상세_조사.md 1장 종목 표(원문 확인),
// 순서는 승희님 app/user/data.js. 소재가 '대구'로만 확인된 조각장·소목장은 district를 비운다.
const BASE = {
  jogakjang:     { name: '조각장', level: 'national', national_no: 35, daegu_no: null, designated_year: 1970, district: null,     sort_order: 1 },
  somokjang:     { name: '소목장', level: 'national', national_no: 55, daegu_no: null, designated_year: 1975, district: null,     sort_order: 2 },
  changhojang:   { name: '창호장', level: 'daegu', national_no: null, daegu_no: 17, designated_year: 2012, district: '동구',   sort_order: 3 },
  dancheongjang: { name: '단청장', level: 'daegu', national_no: null, daegu_no: 14, designated_year: 1999, district: '중구',   sort_order: 4 },
  daegojang:     { name: '대고장', level: 'daegu', national_no: null, daegu_no: 12, designated_year: 1996, district: '북구',   sort_order: 5 },
  mopiljang:     { name: '모필장', level: 'daegu', national_no: null, daegu_no: 15, designated_year: 2004, district: '달서구', sort_order: 6 },
  hahyangju:     { name: '하향주', level: 'daegu', national_no: null, daegu_no: 11, designated_year: 1996, district: '달성군', sort_order: 7 },
};
const sqNum = (x) => (x == null ? 'null' : String(x));

function hand7(file) {
  const L = readLines(file);
  const id = L.join('\n').match(/종목 ID `([a-z]+)`/)[1];
  const v = {}; const src = []; const steps = {}; let sec = '';
  const value = (col, val) => { const [, u] = mdLink(val); return /path$/.test(col) ? `data/hand7/${u}` : /url$/.test(col) ? u : stripMd(val); };
  for (const l of L) {
    const h = l.match(/^##+ (.*)/); if (h) sec = h[1];
    if (!/^\|/.test(l)) continue;
    const c = cells(l); if (!c.length || /^-+$/.test(c[0])) continue;
    if (sec === '만드는 과정' && /^\d+$/.test(c[0]) && c.length === 4) {
      const [e, t] = splitN(c[1], ' · ', 2); const hasImg = /\]\(/.test(c[3]); const [alt, p] = hasImg ? mdLink(c[3]) : [];
      steps[c[0]] = { easy_title: e, term: t, body: c[2], image_path: p ? `data/hand7/${p}` : undefined, image_alt: p ? alt : undefined }; continue;
    }
    if (sec === '장인과 작업' && /^\d+$/.test(c[0])) { src.push({ name: c[1], url: c[2] }); continue; }
    const loc = c.find((x) => /`heritage_/.test(x));
    if (!loc) {
      if (c.length >= 3 && /필드명 협의/.test(c[1])) { const col = c[0] === '상세 제목' ? 'detail_title' : 'image_caption'; v[col] ??= stripMd(c[c.length - 1]); }
      continue;
    }
    const m = loc.match(/`heritage_(items|steps)\.([a-z_]+)`/); if (!m) continue;
    const [, tb, col] = m; const val = c[c.length - 1];
    if (tb === 'items') { v[col] ??= value(col, val); continue; }
    const r = c[0].match(/(\d+)(?:~(\d+))?/); const a = +r[1]; const b = r[2] ? +r[2] : a;
    for (let n = a; n <= b; n++) (steps[n] ??= {})[col] = value(col, val);
  }
  const k = Object.keys(v).sort();
  const b = BASE[id]; if (!b) throw new Error(`BASE에 없는 종목 id: ${id}`);
  const cols = ['id', 'name', 'level', 'national_no', 'daegu_no', 'designated_year', 'district', 'sort_order', ...k, 'source_links'];
  const vals = [sq(id), sq(b.name), sq(b.level), sqNum(b.national_no), sqNum(b.daegu_no), sqNum(b.designated_year), sq(b.district ?? undefined), sqNum(b.sort_order), ...k.map((x) => sq(v[x])), `${sq(jarr(src))}::jsonb`];
  let out = `insert into public.heritage_items (${cols.join(', ')})\nvalues (\n  ${vals.join(',\n  ')}\n)\non conflict (id) do update set\n  ${cols.slice(1).map((x) => `${x} = excluded.${x}`).join(',\n  ')};\n\n`;
  const sc = ['easy_title', 'term', 'body', 'image_path', 'image_alt', 'image_credit', 'image_source_url', 'image_license', 'video_url', 'video_label'];
  for (const n of Object.keys(steps).map(Number).sort((x, y) => x - y)) {
    const s = steps[n];
    out += `insert into public.heritage_steps (item_id, step_no, ${sc.join(', ')})\nvalues (${sq(id)}, ${n}, ${sc.map((x) => sq(s[x])).join(', ')})\non conflict (item_id, step_no) do update set ${sc.map((x) => `${x} = excluded.${x}`).join(', ')};\n`;
  }
  return out;
}

// 클래스 md: `### 이름 (\`id\`)` 아래 4열 표 하나 = classes 행 하나. 값 '-'는 null.
const CLASS_NUM = new Set(['duration_min', 'price', 'capacity', 'seed_count', 'min_people']);
// 목록 칸: 값을 ' / '로 나눈다. steps 는 '단계(분) 내용'을 [{stage, minutes, content}] jsonb 로 바꾼다
const CLASS_ARR = new Set(['tools', 'materials']);
const arr = (v) => (v === undefined ? "'{}'" : `array[${v.split(' / ').map((x) => sq(x.trim())).join(', ')}]::text[]`);
const steps = (v) => {
  if (v === undefined) return "'[]'::jsonb";
  const out = v.split(' / ').map((x) => {
    const m = x.trim().match(/^(\S+)\(([\d~]+)분\) (.+)$/);
    if (!m) throw new Error(`진행 순서 모양이 '단계(분) 내용'이 아님: ${x}`);
    return { stage: m[1], minutes: m[2], content: m[3] };
  });
  return `${sq(JSON.stringify(out))}::jsonb`;
};
function classes(file) {
  const L = readLines(file); const rows = []; let cur = null;
  for (const l of L) {
    if (/^### /.test(l)) { cur = {}; rows.push(cur); continue; }
    const m = cur && l.match(/^\|[^|]*\| `classes\.([a-z_]+)` \| (기존|제안) \| (.*) \|$/);
    if (m) cur[m[1]] = m[3] === '-' ? undefined : m[3];
  }
  return rows.map((r) => {
    const k = Object.keys(r).sort();
    const val = (c) => (CLASS_NUM.has(c) ? (num(r[c]) ?? 'null') : CLASS_ARR.has(c) ? arr(r[c]) : c === 'steps' ? steps(r[c]) : c === 'starts_at' && r[c] ? `${sq(r[c])}::timestamptz` : sq(r[c]));
    return `insert into public.classes (${k.join(', ')})\nvalues (${k.map(val).join(', ')})\non conflict (id) do update set\n  ${k.filter((x) => x !== 'id').map((x) => `${x} = excluded.${x}`).join(',\n  ')};\n`;
  }).join('');
}

// 참고 자료 md: 머리줄 첫 칸이 id인 표 하나, 한 줄 = 한 행, 머리줄 = 칸 이름. 값 '-'는 null.
const REF_TABLE = { '가격_운영_참고값.md': 'ref_benchmarks', '사례.md': 'ref_cases' };
const REF_NUM = new Set(['price_min', 'price_max', 'duration_min', 'capacity', 'fee_rate']);
function reference(file, name) {
  const table = REF_TABLE[name]; if (!table) return '';
  const L = readLines(file); const i = L.findIndex((l) => /^\| id \|/.test(l));
  if (i < 0) return '';
  const h = cells(L[i]); const out = [];
  for (let j = i + 2; j < L.length && /^\|/.test(L[j]); j++) {
    const c = cells(L[j]);
    if (c.length !== h.length) throw new Error(`${name} ${j + 1}줄: 칸 ${c.length}개 (머리줄 ${h.length}개)`);
    const val = (k, x) => { const v = c[x] === '-' ? undefined : c[x];
      if (!REF_NUM.has(k)) return sq(v);
      if (v === undefined) return 'null';
      if (!/^\d+(\.\d+)?$/.test(v)) throw new Error(`${name} ${j + 1}줄 ${k}: 숫자가 아님 "${v}"`);
      return v; };
    out.push(`(${h.map(val).join(', ')})`);
  }
  return `insert into public.${table} (${h.join(', ')}) values\n${out.join(',\n')}\non conflict (id) do update set\n  ${h.filter((x) => x !== 'id').map((x) => `${x} = excluded.${x}`).join(',\n  ')}, updated_at = now();\n`;
}

const HEAD = {
  goods: [
    '-- 굿즈샵 상품 seed 초안 (Minji, 2026-12-11) — *_공개데이터.md에서 자동 생성. 직접 고치지 말고 md를 고친 뒤 다시 만든다.',
    '-- 다시 만들기: gongmyeong/에서 node data/tools/gen-seed.mjs',
    '-- 먼저 승희님 products 테이블(migrations 20261210120000) + 이 폴더 schema.sql이 적용돼 있어야 한다.',
    '-- 상품 id는 승희님 data.js(window-lamp·cardcase)를 따른다. 있으면 덮어쓰고(on conflict) 없으면 새로 넣는다.',
    '-- 이미지 경로는 지금 저장소 경로. Storage 등에 올리면 그 경로로 바꾼다. 아직 supabase/migrations·seed에 넣지 않음.',
  ],
  hand7: [
    '-- 손 7종목 상세 seed 초안 (Minji, 2026-12-11) — *_공개데이터.md에서 자동 생성. 직접 고치지 말고 md를 고친 뒤 다시 만든다.',
    '-- 다시 만들기: gongmyeong/에서 node data/tools/gen-seed.mjs',
    '-- 먼저 baseline(heritage_items 테이블) + 이 폴더 schema.sql이 적용돼 있어야 한다. 7종목 행은 없으면 새로 넣고 있으면 덮어쓴다(on conflict).',
    "-- '내부 MVP 시연용' 사진은 외부 공개 전 재사용 허락 확인. 이미지 경로는 지금 저장소 경로.",
    '-- 아직 supabase/migrations·seed에 넣지 않음.',
  ],
  classes: [
    '-- 클래스 처음 값 seed 초안 (Minji, 2026-12-11) — *_공개데이터.md에서 자동 생성. 직접 고치지 말고 md를 고친 뒤 다시 만든다.',
    '-- 다시 만들기: gongmyeong/에서 node data/tools/gen-seed.mjs',
    '-- 먼저 baseline(classes 테이블) + hand7 seed(heritage_items 7종목 행) + 이 폴더 schema.sql이 적용돼 있어야 한다. 같은 id는 덮어쓴다(on conflict).',
    '-- 칸: source_url 은 migrations 20261212100100, 난이도·대상·최소 인원·진행 순서·도구·재료는 20261212110300 (seed 전에 적용).',
  ],
  reference: [
    '-- 에이전트 참고 자료(가격·운영 참고값, 참고 사례) seed 초안 (Minji, 2026-12-11) — md에서 자동 생성. 직접 고치지 말고 md를 고친 뒤 다시 만든다.',
    '-- 다시 만들기: gongmyeong/에서 node data/tools/gen-seed.mjs',
    '-- 먼저 이 폴더 schema.sql이 적용돼 있어야 한다. 같은 id는 덮어쓴다(on conflict). 아직 supabase/migrations·seed에 넣지 않음.',
  ],
};

for (const kind of ['goods', 'hand7', 'classes', 'reference']) {
  const dir = join(DATA, kind);
  const files = readdirSync(dir).filter((f) => (kind === 'reference' ? f in REF_TABLE : f.endsWith('_공개데이터.md'))).sort();
  let body = '';
  for (const f of files) body += `\n-- ===== ${kind}/${f} =====\n` + (kind === 'goods' ? goods(join(dir, f), f) : kind === 'classes' ? classes(join(dir, f)) : kind === 'reference' ? reference(join(dir, f), f) : hand7(join(dir, f)));
  writeFileSync(join(dir, 'seed.sql'), `${HEAD[kind].join('\n')}\nbegin;\n${body}commit;\n`);
  console.log(`${kind}/seed.sql: ${files.length}개 md`);
}
