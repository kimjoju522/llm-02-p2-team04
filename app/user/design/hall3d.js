
// 공명 v48 — 선으로 그린 모던 한옥 한 채.
// 블렌더에서 지은 집(models/hanok44.glb)을 면은 흰색, 모서리와 격자는 선으로만 그린다. 색은 쓰지 않는다(옅은 그림자만).
// 열면 화면 왼쪽·오른쪽·아래 가장자리에서 곧은 선들이 기어 들어와 집에 닿고, 거기서부터 끊기지 않고 모서리를 타고 이어 그려져 집이 된다.
// (입자처럼 흩어졌다 모이는 것이 아니라, 이어진 선이 끊기지 않고 자라난다.) 다 번지면 줄기는 거두어지고 흰 면이 차오른다.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const GM = window.GM, hero = document.getElementById('gate-hero'), stage = document.getElementById('g3d');
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const R3 = new THREE.WebGLRenderer({ canvas: stage, antialias: true, alpha: false, powerPreference: 'high-performance' });
R3.setClearColor(0xffffff, 1);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(27, 1, 0.5, 200);
const faceMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 1.5, transparent: true, opacity: 0, depthWrite: false });

// aD = 그 점까지 선이 타고 온 거리. 앞머리(uF)가 지나간 곳만 그린다 → 선이 이어서 자란다. uTail 아래는 지운다(줄기 거두기).
function growMat(color, opacity, head) {
  const m = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
  m.userData.u = { uF: { value: -1e6 }, uTail: { value: -1e6 }, uHead: { value: head } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, m.userData.u);
    s.vertexShader = 'attribute float aD;\nvarying float vD;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vD = aD;');
    s.fragmentShader = 'uniform float uF, uTail, uHead;\nvarying float vD;\n' + s.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\n  if (vD > uF || vD < uTail) discard;\n  diffuseColor.a = mix(1.0, diffuseColor.a, smoothstep(0.0, uHead, uF - vD));');   // 앞머리는 새까맣게, 지나가면 제 농도로
  };
  return m;
}
const hardMat = growMat(0x111111, 0.92, 0.3), softMat = growMat(0x000000, 0.17, 0.9);
let house = null, hard = null, soft = null, nH = 0, nS = 0, t0 = 0, vw = 1, vh = 1, on = true, dirty = true;
let mx = 0, my = 0, sx = 0, sy = 0, hold = null, MAXD = 1, TL = 1;

// 화면 가장자리에서 기어 들어오는 곧은 선: 닿을 곳(to 근처 꼭짓점)과 들어오는 방향(ax: 0=좌우, 2=앞쪽 / s: 어느 쪽에서)
const LEADS = [
  { to: [-8.5, 0.3, 1.5], ax: 0, s: -1 }, { to: [-8.4, 4.8, -0.5], ax: 0, s: -1 }, { to: [-8.4, 6.2, -3.3], ax: 0, s: -1 }, { to: [-4.4, 8.3, -3], ax: 0, s: -1 },
  { to: [8.5, 0.3, 1.5], ax: 0, s: 1 }, { to: [8.4, 4.8, -0.5], ax: 0, s: 1 }, { to: [8.4, 6.2, -3.3], ax: 0, s: 1 }, { to: [4.4, 8.3, -3], ax: 0, s: 1 },
  { to: [-6, 0.3, 2], ax: 2, s: 1 }, { to: [-2, 0.1, 3.4], ax: 2, s: 1 }, { to: [0.2, 0.1, 3.4], ax: 2, s: 1 }, { to: [2.5, 0.1, 3.4], ax: 2, s: 1 }, { to: [6, 0.3, 2], ax: 2, s: 1 },
];
function rnd(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

// 모든 선을 하나의 그물로 엮고, 줄기가 닿은 곳에서부터 선을 타고 가는 거리를 잰다
function weave(gh, gs) {
  const key = new Map(), P = [];
  const vid = (p, i) => { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = Math.round(x * 500) + '_' + Math.round(y * 500) + '_' + Math.round(z * 500); let v = key.get(k); if (v === undefined) { v = P.length / 3; key.set(k, v); P.push(x, y, z); } return v; };
  const segs = (g) => { const p = g.attributes.position, ix = g.index ? g.index.array : null, n = (ix ? ix.length : p.count) / 2, o = new Int32Array(n * 2); for (let i = 0; i < n; i++) { o[i * 2] = vid(p, ix ? ix[i * 2] : i * 2); o[i * 2 + 1] = vid(p, ix ? ix[i * 2 + 1] : i * 2 + 1); } return o; };
  const sh = segs(gh), ss = segs(gs), N = P.length / 3, adj = Array.from({ length: N }, () => []);
  const len = (a, b) => Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]);
  const link = (a, b, f) => { if (a === b) return; const d = len(a, b) * f; adj[a].push(b, d); adj[b].push(a, d); };
  for (let i = 0; i < sh.length; i += 2) link(sh[i], sh[i + 1], 0.9 + rnd(i) * 0.25);          // 선마다 빠르기가 조금씩 달라 앞머리가 들쭉날쭉 뻗는다
  for (let i = 0; i < ss.length; i += 2) link(ss[i], ss[i + 1], 1.15 + rnd(i + 0.5) * 0.3);
  // 떨어져 있는 부재(살·기와)로도 옮겨 붙도록, 가까운 점끼리 보이지 않는 다리를 놓는다
  const C = 0.5, cells = new Map();
  for (let v = 0; v < N; v++) { const cx = Math.floor(P[v * 3] / C), cy = Math.floor(P[v * 3 + 1] / C), cz = Math.floor(P[v * 3 + 2] / C), k = cx + '_' + cy + '_' + cz, c = cells.get(k); if (c) link(v, c[3], 2.2); else cells.set(k, [cx, cy, cz, v]); }
  cells.forEach((c) => { for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) { if (dx < 0 || (dx === 0 && (dy < 0 || (dy === 0 && dz <= 0)))) continue; const o = cells.get((c[0] + dx) + '_' + (c[1] + dy) + '_' + (c[2] + dz)); if (o) link(c[3], o[3], 2.2); } });

  const D = new Float32Array(N).fill(Infinity), hd = [], hv = [];
  const push = (d, v) => { let i = hd.length; hd.push(d); hv.push(v); while (i > 0) { const p = (i - 1) >> 1; if (hd[p] <= d) break; hd[i] = hd[p]; hv[i] = hv[p]; i = p; } hd[i] = d; hv[i] = v; };
  const pop = () => { const d = hd[0], v = hv[0], ld = hd.pop(), lv = hv.pop(), n = hd.length; if (n) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= n) break; if (c + 1 < n && hd[c + 1] < hd[c]) c++; if (hd[c] >= ld) break; hd[i] = hd[c]; hv[i] = hv[c]; i = c; } hd[i] = ld; hv[i] = lv; } return [d, v]; };
  const seeds = LEADS.map((t) => { let b = 0, bd = Infinity; for (let v = 0; v < N; v++) { const d = Math.hypot(P[v * 3] - t.to[0], P[v * 3 + 1] - t.to[1], P[v * 3 + 2] - t.to[2]); if (d < bd) { bd = d; b = v; } } return b; });
  seeds.forEach((v) => { D[v] = 0; push(0, v); });
  while (hd.length) { const [d, v] = pop(); if (d > D[v]) continue; const a = adj[v]; for (let i = 0; i < a.length; i += 2) { const nd = d + a[i + 1]; if (nd < D[a[i]]) { D[a[i]] = nd; push(nd, a[i]); } } }
  let mxd = 0; for (let v = 0; v < N; v++) if (D[v] < Infinity && D[v] > mxd) mxd = D[v];
  for (let v = 0; v < N; v++) if (D[v] === Infinity) { let m = Infinity; seeds.forEach((s) => { m = Math.min(m, len(v, s)); }); D[v] = Math.min(mxd, m * 1.6); }
  MAXD = mxd; TL = mxd * 0.34;

  // 들어오는 선: 닿는 점에서 화면 밖까지 곧게 뻗은 한 줄. 바깥 끝부터 그려져 집에 닿는다(모두 같은 때에 닿는다)
  const vine = [], vd = [], K = 40;
  LEADS.forEach((t, ti) => {
    const s = seeds[ti], b = [P[s * 3], P[s * 3 + 1], P[s * 3 + 2]], a = b.slice(); a[t.ax] = t.s * (t.ax === 0 ? 46 : 34);
    for (let k = 0; k < K; k++) { const u = k / K, v = (k + 1) / K; vine.push(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v, a[2] + (b[2] - a[2]) * v); vd.push(-TL * (1 - u), -TL * (1 - v)); }
  });

  const build = (g, sg, extra, extraD) => {
    const n = sg.length / 2, pos = new Float32Array(n * 6 + extra.length), dd = new Float32Array(n * 2 + extraD.length);
    for (let i = 0; i < sg.length; i++) { const v = sg[i]; pos[i * 3] = P[v * 3]; pos[i * 3 + 1] = P[v * 3 + 1]; pos[i * 3 + 2] = P[v * 3 + 2]; dd[i] = D[v]; }
    pos.set(extra, n * 6); dd.set(extraD, n * 2);
    g.setIndex(null); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aD', new THREE.BufferAttribute(dd, 1));
    g.deleteAttribute('normal'); g.computeBoundingSphere(); return dd.length;
  };
  nH = build(gh, sh, vine, vd); nS = build(gs, ss, [], []);
}

function sizeStage() {
  const bar = document.querySelector('.topbar'); if (bar) document.documentElement.style.setProperty('--bar', bar.offsetHeight + 'px');
  const r = hero.getBoundingClientRect(); if (r.width < 10 || r.height < 10) return;   // 다른 화면이라 숨어 있을 때
  vw = Math.round(r.width); vh = Math.round(r.height);
  R3.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R3.setSize(vw, vh, false);
  cam.aspect = vw / vh; cam.updateProjectionMatrix(); fit(); dirty = true;
}

// 집은 제목·버튼을 뺀 빈자리에만 그린다. 화면 크기가 바뀔 때마다 빈자리를 다시 재서 거리와 위치를 맞춘다
// (휴대폰·태블릿·노트북·넓은 모니터 어디서든 글씨와 집이 겹치지 않게)
const AZ = -0.34, EL = 0.13, CEN = new THREE.Vector3(0, 3.7, -2.4), PTS = [], _v = new THREE.Vector3();
let fitD = 40;
function freeBox() {
  const H = hero.getBoundingClientRect(), t = hero.querySelector('.w-title'), c = hero.querySelector('.w-cta');
  const g = Math.max(14, Math.min(40, vw * 0.03));
  if (!t || !c) return { x0: g, x1: vw - g, y0: g, y1: vh - g };
  const T = t.getBoundingClientRect(), C = c.getBoundingClientRect();
  if (C.top - T.bottom > 80) return { x0: g, x1: vw - g, y0: T.bottom - H.top + g, y1: C.top - H.top - g };    // 위에 제목, 아래에 버튼
  return { x0: Math.max(T.right, C.right) - H.left + g * 1.5, x1: vw - g, y0: g, y1: vh - g };                 // 왼쪽에 제목·버튼, 오른쪽에 집
}
function place(d, az, el) {
  cam.position.set(CEN.x + Math.sin(az) * Math.cos(el) * d, CEN.y + Math.sin(el) * d, CEN.z + Math.cos(az) * Math.cos(el) * d);
  cam.lookAt(CEN); cam.updateMatrixWorld();
}
function spread() {   // 집 꼭짓점들이 화면(-1~1)에서 차지하는 범위
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const p of PTS) { _v.copy(p).project(cam); x0 = Math.min(x0, _v.x); x1 = Math.max(x1, _v.x); y0 = Math.min(y0, _v.y); y1 = Math.max(y1, _v.y); }
  return { x0, x1, y0, y1 };
}
function fit() {
  if (!PTS.length || vw < 10) return;
  const f = freeBox(), fw = Math.max(60, f.x1 - f.x0), fh = Math.max(60, f.y1 - f.y0);
  cam.clearViewOffset();
  let d = 40, e;
  for (let k = 0; k < 4; k++) { place(d, AZ, EL); e = spread(); d *= Math.max((e.x1 - e.x0) / 2 * vw / fw, (e.y1 - e.y0) / 2 * vh / fh) * 1.05; }
  place(d, AZ, EL); e = spread(); fitD = d;
  const px = ((e.x0 + e.x1) / 2 + 1) / 2 * vw, py = (1 - (e.y0 + e.y1) / 2) / 2 * vh;
  cam.setViewOffset(vw, vh, px - (f.x0 + f.x1) / 2, py - (f.y0 + f.y1) / 2, vw, vh);   // 집의 가운데를 빈자리 가운데로
}
function pose(now) {
  const sway = calm.matches ? 0 : Math.sin(now * 0.00022) * 0.018;
  place(fitD, AZ + sx * 0.13 + sway, EL - sy * 0.05);                               // 크기·자리는 fit() 이 빈자리에 맞춰 정한다
}
const ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const IN = 1.5, RUN = 3.4;                                                           // 줄기가 닿기까지, 집 전체로 번지기까지(초)
function frame(now) {
  if (!house) return;
  const T = hold != null ? hold : calm.matches ? 99 : (now - t0) / 1000;
  sx += (mx - sx) * 0.06; sy += (my - sy) * 0.06;
  const moving = Math.abs(mx - sx) > 0.0005 || Math.abs(my - sy) > 0.0005;
  if (T > 7 && !moving && !dirty && calm.matches) return;
  const front = T < IN ? -TL * (1 - T / IN) : MAXD * 1.14 * Math.min(1, (T - IN) / RUN);   // 일정한 빠르기로, 기계처럼
  const done = IN + RUN, pF = ease((T - done + 0.5) / 1.6);
  hardMat.userData.u.uF.value = front; softMat.userData.u.uF.value = front - MAXD * 0.07;
  hardMat.userData.u.uTail.value = T < done - 0.6 ? -1e6 : -TL * (1 - Math.min(1, (T - done + 0.6) / 1.0)) - 0.001;
  house.visible = pF > 0; faceMat.opacity = pF;
  if (pF >= 1 && faceMat.transparent && hold == null) { faceMat.transparent = false; faceMat.depthWrite = true; faceMat.needsUpdate = true; hero.classList.add('g3-drawn'); }
  pose(now); R3.render(scene, cam); dirty = false;
}
function loop(now) { if (on) frame(now); requestAnimationFrame(loop); }

hero.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const r = hero.getBoundingClientRect(); mx = ((e.clientX - r.left) / r.width - 0.5) * 2; my = ((e.clientY - r.top) / r.height - 0.5) * 2; });
hero.addEventListener('pointerleave', () => { mx = 0; my = 0; });
new ResizeObserver(sizeStage).observe(hero);
new IntersectionObserver((es) => { on = es[0].isIntersecting; }).observe(hero);

new GLTFLoader().load('design/hanok.glb', (g) => {
  g.scene.traverse((o) => {
    if (o.name === 'House') { house = o; o.material = faceMat; o.visible = false; }
    if (o.name === 'Hard') { hard = o; o.material = hardMat; o.frustumCulled = false; }
    if (o.name === 'Soft') { soft = o; o.material = softMat; o.frustumCulled = false; }
  });
  const w0 = performance.now(); weave(hard.geometry, soft.geometry); GM.g3Weave = Math.round(performance.now() - w0);
  scene.add(g.scene); g.scene.updateMatrixWorld(true);
  const hp = house.geometry.attributes.position, step = Math.max(1, Math.floor(hp.count / 3000));   // 맞추기에 쓸 집 꼭짓점 (최대 3천 개)
  for (let i = 0; i < hp.count; i += step) PTS.push(new THREE.Vector3().fromBufferAttribute(hp, i).applyMatrix4(house.matrixWorld));
  new THREE.Box3().setFromPoints(PTS).getCenter(CEN);
  sizeStage(); t0 = performance.now();
  if (document.fonts) document.fonts.ready.then(sizeStage);                        // 글꼴이 늦게 들어와 제목 폭이 바뀌어도 다시 맞춘다
  hero.classList.add('g3-ready'); GM.ready3d = true;
  requestAnimationFrame(loop);
}, undefined, () => { hero.classList.add('no3d'); });

Object.assign(GM, { g3Tick: (now) => frame(now), g3: () => ({ ready: !!house, nH, nS, maxd: MAXD, drawn: hero.classList.contains('g3-drawn'), cam: cam.position.toArray(), calls: R3.info.render.calls, tris: R3.info.render.triangles, lines: R3.info.render.lines }), g3At: (s) => { hold = s; dirty = true; }, g3Skip: () => { t0 = performance.now() - 9000; dirty = true; } });

  