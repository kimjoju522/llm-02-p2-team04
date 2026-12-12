// 화면 전환과 상태. 모든 화면은 상태(S)로부터 다시 그린다.
import { REQUESTS, HERITAGE, QUESTIONS } from './data.js';
import {
  validateAnswer, buildReview, pendingElderItems, applyElderAnswer,
  canPublish, stepFont, FONT_STEPS, mergeReview, createTapGuard,
} from './state.js';
import { makePlan, renderPoster, renderCards, HASHTAGS, esc } from './render.js';
import { speak, stopSpeaking, findKoreanVoice } from './speech.js';

const store = {
  get(k, d) { try { const v = localStorage.getItem(`gongmyeong.${k}`); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem(`gongmyeong.${k}`, JSON.stringify(v)); } catch { /* 저장 못 해도 동작 */ } },
};

const examples = () => Object.fromEntries(QUESTIONS.map((q) => [q.id, q.example]));
const S = {
  screen: 'home', step: 0, returnToResult: false, backup: null, error: '', gen: 0,
  answers: examples(), review: null, plan: null, card: 0,
  elder: { queue: [], i: 0, fs: stepFont(store.get('fs', 3), 0), sizeReturn: null, hc: store.get('hc', false), sound: 'unknown', error: '' },
};
const ELDER = ['elder-size', 'elder-start', 'elder-item', 'elder-fix', 'elder-done'];
const FS_NAME = { 1: '작게', 2: '보통', 3: '크게', 4: '더 크게', 5: '가장 크게' };
const app = document.getElementById('app');
let genTimer = null;
const tapGuard = createTapGuard(700); // 어르신 두 번 누름 방지

const LOGO = `<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="4" fill="var(--red)"/><circle cx="13" cy="13" r="8" fill="none" stroke="var(--red)" stroke-width="2" opacity=".55"/><circle cx="13" cy="13" r="11.5" fill="none" stroke="var(--red)" stroke-width="2" opacity=".25"/></svg>`;
const SPEAKER = `<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
const bar = () => `<header class="bar"><span class="logo">${LOGO}공명</span><span class="role">운영관리자</span><span class="chip">${esc(HERITAGE.name)} · 연합회 예시</span></header>`;
const dock = (inner) => `<div class="dock"><div class="in">${inner}</div></div>`;
const plain = (v) => String(v).replace(/\s*\(예시\)/g, '').replace(/["“”]/g, '').trim();
const isSample = (v) => /\(예시\)/.test(String(v));

function toast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 2200);
}

/* ---------- 운영관리자 화면 ---------- */
function home() {
  return `${bar()}<main class="page">
    <h1>무엇을 도와드릴까요?</h1>
    <p class="lead">선생님께 들은 요청을 골라 주세요.</p>
    <ul class="req">${REQUESTS.map((r) => `<li><button data-act="req" data-id="${r.id}" class="${r.ready ? 'ready' : ''}">
      <span class="say">“${esc(r.label)}”</span><span class="out">${esc(r.result)}</span>
      ${r.ready ? '<span class="go" aria-hidden="true">→</span>' : '<span class="tag">시연 준비 중</span>'}</button></li>`).join('')}</ul>
    <p class="sample">연합회, 전승자, 질문지 답은 모두 시연용 예시예요.</p></main>`;
}

function form() {
  const q = QUESTIONS[S.step];
  const n = QUESTIONS.length;
  const last = S.step === n - 1;
  const val = esc(S.answers[q.id]);
  const input = q.type === 'textarea'
    ? `<textarea id="ans" class="field" aria-describedby="hint err">${val}</textarea>`
    : `<input id="ans" class="field" value="${val}" ${q.type === 'number' ? 'inputmode="numeric"' : ''} autocomplete="off" aria-describedby="hint err">`;
  const next = S.returnToResult ? '고치고 결과로' : last ? '기획안 만들기' : '다음';
  return `${bar()}<main class="page">
    <div class="prog"><div class="track" role="progressbar" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${S.step + 1}"><div class="fill" style="width:${((S.step + 1) / n) * 100}%"></div></div><span class="num">${S.step + 1} / ${n}</span></div>
    <div class="db"><b>DB에서 불러옴</b> · 다시 묻지 않아요<br>${esc(HERITAGE.name)} · ${esc(HERITAGE.holder)} · ${esc(HERITAGE.designation)}</div>
    <label for="ans" class="q">${esc(q.label)}</label>
    <div id="hint" class="small">${esc(q.hint)} · 예시 답이 채워져 있어요</div>
    ${input}
    <div id="err" class="err" role="alert">${esc(S.error)}</div>
  </main>${dock(`<button class="btn back" data-act="prev">${S.step === 0 && !S.returnToResult ? '처음으로' : '이전'}</button><button class="btn primary" data-act="next">${next}</button>`)}`;
}

const GEN_STEPS = ['메인 기획: 공통 기획안 쓰는 중', '포스터·카드뉴스 동시에 만드는 중', '사실 확인: 입력과 DB 대조하는 중'];
function generating() {
  return `${bar()}<main class="page"><h1>만들고 있어요</h1><p class="lead">잠깐만 기다려 주세요. 시연에서는 몇 초 걸려요.</p>
    <ol class="steps">${GEN_STEPS.map((s, i) => {
      const cls = i < S.gen ? 'done' : i === S.gen ? 'on' : '';
      return `<li class="${cls}"><span class="dot">${i < S.gen ? '✓' : ''}</span>${s}</li>`;
    }).join('')}</ol></main>`;
}

function checkItem(r) {
  let cls = r.status; let pill = '확인됨'; let said = ''; let fix = false;
  if (r.status === 'mismatch') { pill = '입력과 다름'; fix = true; }
  if (r.status === 'elder') {
    if (!r.elderAnswer) pill = '선생님 확인 필요';
    else if (r.elderAnswer.ok) { cls = 'ok'; pill = '선생님 확인 완료'; said = '선생님: 맞아요'; }
    else { cls = 'fixme'; pill = '고쳐야 함'; said = `선생님: “${esc(r.elderAnswer.note)}”`; fix = true; }
  }
  return `<li class="${cls}"><div class="top"><span class="lab">${esc(r.label)}</span><span class="pill ${cls}">${pill}</span></div>
    <div class="val">${esc(r.value)}</div><div class="why">${esc(r.reason)}</div>
    ${said ? `<div class="said">${said}</div>` : ''}
    ${fix ? `<button class="btn sm" data-act="fix" data-id="${r.id}">고치기</button>` : ''}</li>`;
}

function result() {
  const r = S.review;
  const pending = pendingElderItems(r).length;
  const mism = r.filter((x) => x.status === 'mismatch').length;
  const fixme = r.filter((x) => x.elderAnswer && !x.elderAnswer.ok).length;
  const ok = canPublish(r);
  const reasons = [mism && `입력과 다른 값 ${mism}개`, pending && `선생님 확인 ${pending}개 남음`, fixme && `고쳐야 할 것 ${fixme}개`].filter(Boolean);
  const cards = renderCards(S.answers, HERITAGE, S.plan);
  return `${bar()}<main class="page" style="padding-bottom:180px">
    <p class="small">하루 수업 · ${esc(HERITAGE.name)}</p><h1>결과물이 나왔어요</h1>
    <div class="summary"><span>포스터 1장</span><span>카드뉴스 5장</span><span>확인할 것 ${mism + pending + fixme}개</span></div>
    <h2>공통 기획안</h2>
    <dl class="plan"><div><dt>누구에게</dt><dd>${esc(S.plan.target)}</dd></div><div><dt>한 줄 메시지</dt><dd>${esc(S.plan.message)}</dd></div><div><dt>말투</dt><dd>${esc(S.plan.tone)}</dd></div></dl>
    <h2>포스터</h2>${renderPoster(S.answers, HERITAGE, S.plan)}
    <h2>카드뉴스</h2>
    <div class="snap" id="snap" tabindex="0" aria-label="카드뉴스 넘겨 보기">${cards.join('')}</div>
    <div class="snapnav"><button class="btn sm" data-act="card" data-d="-1" aria-label="이전 카드">‹ 이전</button><span id="cardno" class="small">1 / 5</span><button class="btn sm" data-act="card" data-d="1" aria-label="다음 카드">다음 ›</button></div>
    <p class="tags">${HASHTAGS.join(' ')}</p>
    <h2>사실 확인 결과</h2>
    <ul class="checks">${r.map(checkItem).join('')}</ul>
    <p class="sample">사실 확인은 입력과 DB(예시)를 대조한 결과예요.</p>
  </main>${dock(`<div style="flex:1;display:grid;gap:8px">
      ${ok ? '' : `<p class="lock">게시하려면: ${reasons.join(' · ')}</p>`}
      <div style="display:flex;gap:10px">
        ${pending ? `<button class="btn blue" style="flex:1" data-act="elder">선생님께 확인받기</button>` : ''}
        <button class="btn primary" style="flex:1" data-act="publish" ${ok ? '' : 'disabled'}>게시하기</button>
      </div></div>`)}`;
}

function published() {
  const asked = S.review.filter((x) => x.status === 'elder').length;
  return `${bar()}<main class="page"><div class="done-mark" aria-hidden="true">✓</div>
    <h1>게시했어요</h1><p class="lead">20~50대 웹에 올라갈 결과물이에요. (시연이라 실제로 올라가지는 않아요)</p>
    <ul class="checks">
      <li class="ok"><div class="top"><span class="lab">클래스 포스터</span><span class="pill ok">1장</span></div></li>
      <li class="ok"><div class="top"><span class="lab">카드뉴스 + 해시태그</span><span class="pill ok">5장</span></div></li>
      <li class="ok"><div class="top"><span class="lab">선생님 확인</span><span class="pill ok">${asked}개 완료</span></div></li>
    </ul></main>${dock('<button class="btn primary" data-act="restart">처음으로</button>')}`;
}

/* ---------- 전승자 확인 화면 ---------- */
function elderShell(inner, foot) {
  const e = S.elder;
  return `<div class="elder" data-fs="${e.fs}" data-hc="${e.hc ? 1 : 0}">
    <header class="ebar"><span class="etitle">선생님 확인</span>
      ${S.screen === 'elder-size' ? '' : `<button class="etool" data-act="fs" aria-label="글씨 크기 다시 맞추기. 지금은 ${FS_NAME[e.fs]}"><b>가</b>A <span>글씨 크기</span></button>`}
      <button class="etool" data-act="hc" aria-pressed="${e.hc}">${e.hc ? '고대비 끄기' : '고대비 켜기'}</button></header>
    ${e.sound === 'unsupported' ? NOSOUND : ''}
    <main class="epage">${inner}</main>
    <footer class="efoot">${foot}</footer>
    ${S.screen === 'elder-done' ? '' : '<button class="eexit" data-act="elder-exit">운영관리자: 확인 멈추고 나가기</button>'}</div>`;
}
const NOSOUND = '<p class="enosound" role="status">이 기기에서는 소리를 낼 수 없어요. 화면 글씨를 읽어 드려 주세요.</p>';
const current = () => S.review.find((r) => r.id === S.elder.queue[S.elder.i]);

function elderSize() {
  const fs = S.elder.fs;
  const bars = Array.from({ length: FONT_STEPS }, (_, i) => `<i class="${i < fs ? 'on' : ''}" style="height:${14 + i * 7}px"></i>`).join('');
  return elderShell(`<p class="ecount">글씨 크기 맞추기</p>
      <p class="esizeprev">크기 조정</p>
      <p class="emid">이 글씨가 잘 보이세요?</p>
      <div class="elevel" role="img" aria-label="${FONT_STEPS}단계 중 ${fs}단계, ${FS_NAME[fs]}">${bars}<span>${FS_NAME[fs]}</span></div>
      <div class="esizebtns">
        <button class="ebtn back" data-act="size" data-d="-1" ${fs <= 1 ? 'disabled' : ''} aria-label="글씨 작게"><b class="eminus">가</b>작게</button>
        <button class="ebtn back" data-act="size" data-d="1" ${fs >= FONT_STEPS ? 'disabled' : ''} aria-label="글씨 크게"><b class="eplus">가</b>크게</button>
      </div>`,
    '<button class="ebtn go" data-act="size-ok">이 크기로 할게요</button>');
}
function elderStart() {
  const n = S.elder.queue.length;
  return elderShell(`<p class="ehello">${esc(HERITAGE.holder)},</p><p class="ebig">확인하실 것이<br>${n}개 있어요</p><p class="emid">하나씩 읽어 드릴게요.</p>`,
    '<button class="ebtn go" data-act="elder-go">시작하기</button>');
}
function elderItem() {
  const r = current();
  return elderShell(`<p class="ecount">${S.elder.queue.length}개 중 ${S.elder.i + 1}번째</p>
      <p class="elabel">${esc(r.label)}</p><p class="evalue">${esc(plain(r.value))}</p>
      ${isSample(r.value) ? '<p class="esample">시연용 예시</p>' : ''}
      <button class="ebtn listen" data-act="listen">${SPEAKER}다시 듣기</button>`,
    '<button class="ebtn yes" data-act="yes">맞아요</button><button class="ebtn no" data-act="no">고쳐야 해요</button>');
}
function elderFix() {
  const r = current();
  return elderShell(`<p class="elabel">${esc(r.label)}</p><p class="emid">선생님 말씀을 적어 주세요</p>
      <label for="enote" class="esmall">운영관리자가 받아 적어요</label>
      <textarea id="enote" class="efield">${esc(S.elder.note ?? '')}</textarea><p class="eerr" role="alert">${esc(S.elder.error)}</p>`,
    '<button class="ebtn back" data-act="fix-back">돌아가기</button><button class="ebtn go" data-act="fix-save">저장하고 다음</button>');
}
function elderDone() {
  return elderShell('<div class="emark" aria-hidden="true">✓</div><p class="ebig">확인해 주셔서<br>고맙습니다</p>',
    '<button class="ebtn go" data-act="elder-end">운영관리자 화면으로</button>');
}

async function say(text) {
  const res = await speak(text);
  if (res === 'unsupported' && S.elder.sound !== 'unsupported') {
    S.elder.sound = 'unsupported';
    app.querySelector('.ebar')?.insertAdjacentHTML('afterend', NOSOUND);
  }
}
const readItem = () => { const r = current(); say(`${r.label}. ${plain(r.value)}. 맞으면 맞아요를, 고칠 것이 있으면 고쳐야 해요를 눌러 주세요.`); };

/* ---------- 그리기와 이동 ---------- */
const VIEWS = { home, form, generating, result, published,
  'elder-size': elderSize, 'elder-start': elderStart, 'elder-item': elderItem, 'elder-fix': elderFix, 'elder-done': elderDone };

function render() {
  app.innerHTML = VIEWS[S.screen]();
  document.body.classList.toggle('is-elder', ELDER.includes(S.screen));
}
function go(screen) {
  if (ELDER.includes(S.screen) && !ELDER.includes(screen)) stopSpeaking();
  S.screen = screen; S.error = '';
  tapGuard.arm(performance.now());
  if (screen === 'result') S.card = 0;
  render(); window.scrollTo(0, 0);
}

function startGenerating() {
  S.gen = 0; go('generating');
  clearInterval(genTimer);
  genTimer = setInterval(() => {
    S.gen += 1;
    if (S.gen >= GEN_STEPS.length) {
      clearInterval(genTimer);
      S.plan = makePlan(S.answers, HERITAGE);
      S.review = buildReview(S.answers, HERITAGE);
      go('result');
    } else render();
  }, 900);
}

function nextElder() {
  S.elder.i += 1; S.elder.note = ''; S.elder.error = '';
  if (S.elder.i < S.elder.queue.length) { go('elder-item'); readItem(); } else { go('elder-done'); say('확인해 주셔서 고맙습니다.'); }
}

function scrollCard(d) {
  const snap = document.getElementById('snap'); if (!snap) return;
  S.card = Math.max(0, Math.min(snap.children.length - 1, S.card + d));
  snap.children[S.card].scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
}

const ACT = {
  req(b) {
    const r = REQUESTS.find((x) => x.id === b.dataset.id);
    if (!r.ready) { toast('시연에서는 “하루 수업”만 끝까지 해 볼 수 있어요'); return; }
    S.step = 0; S.returnToResult = false; go('form');
  },
  prev() {
    if (S.returnToResult) { // 고치기를 취소하면 원래 값으로 되돌린다
      S.answers[S.backup.id] = S.backup.value; S.returnToResult = false; go('result'); return;
    }
    if (S.step === 0) go('home'); else { S.step -= 1; go('form'); }
  },
  next() {
    const q = QUESTIONS[S.step];
    const v = validateAnswer(S.answers[q.id]);
    if (!v.ok) { S.error = v.message; render(); document.getElementById('ans')?.focus(); return; }
    if (S.returnToResult) {
      S.returnToResult = false;
      S.review = mergeReview(S.review, buildReview(S.answers, HERITAGE));
      S.plan = makePlan(S.answers, HERITAGE);
      go('result'); toast('고친 내용으로 다시 확인했어요'); return;
    }
    if (S.step === QUESTIONS.length - 1) startGenerating(); else { S.step += 1; go('form'); }
  },
  fix(b) {
    const id = b.dataset.id;
    S.step = QUESTIONS.findIndex((q) => q.id === id); S.backup = { id, value: S.answers[id] };
    S.returnToResult = true; go('form');
  },
  card(b) { scrollCard(Number(b.dataset.d)); },
  elder() {
    S.elder.queue = pendingElderItems(S.review).map((r) => r.id); S.elder.i = 0;
    S.elder.sizeReturn = 'elder-start';
    go('elder-size'); // 전승자 모드에 들어오면 글씨 크기부터 맞춘다
    say('선생님, 먼저 글씨 크기를 맞춰 볼게요. 크게나 작게를 눌러, 잘 보이는 크기를 골라 주세요.');
  },
  size(b) { S.elder.fs = stepFont(S.elder.fs, Number(b.dataset.d)); store.set('fs', S.elder.fs); render(); },
  'size-ok'() {
    const back = S.elder.sizeReturn ?? 'elder-start';
    go(back);
    if (back === 'elder-start') say(`선생님, 확인하실 것이 ${S.elder.queue.length}개 있어요. 시작하기를 눌러 주세요.`);
    if (back === 'elder-item') readItem();
  },
  'elder-go'() { go('elder-item'); readItem(); },
  listen() { readItem(); },
  yes() { S.review = applyElderAnswer(S.review, current().id, true); nextElder(); },
  no() { stopSpeaking(); S.elder.note = ''; S.elder.error = ''; go('elder-fix'); },
  'fix-back'() { go('elder-item'); readItem(); },
  'fix-save'() {
    const note = document.getElementById('enote').value;
    if (!validateAnswer(note).ok) { S.elder.error = '선생님 말씀을 적어 주세요'; S.elder.note = note; render(); return; }
    S.review = applyElderAnswer(S.review, current().id, false, note.trim()); nextElder();
  },
  'elder-end'() { go('result'); },
  'elder-exit'() { go('result'); toast('남은 항목은 다음에 이어서 확인해요'); },
  fs() { stopSpeaking(); S.elder.sizeReturn = S.screen; go('elder-size'); },
  hc() { S.elder.hc = !S.elder.hc; store.set('hc', S.elder.hc); render(); },
  publish() { if (canPublish(S.review)) go('published'); },
  restart() { S.answers = examples(); S.review = null; S.plan = null; S.step = 0; S.card = 0; go('home'); },
};

app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  if (ELDER.includes(S.screen) && !tapGuard.allowed(performance.now())) return;
  ACT[b.dataset.act]?.(b);
});
app.addEventListener('input', (e) => {
  if (e.target.id === 'ans') S.answers[QUESTIONS[S.step].id] = e.target.value;
  if (e.target.id === 'enote') S.elder.note = e.target.value;
});
app.addEventListener('keydown', (e) => {
  if (e.target.id === 'ans' && e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); ACT.next(); }
  if (e.target.id === 'snap' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); scrollCard(e.key === 'ArrowRight' ? 1 : -1); }
});
app.addEventListener('scroll', (e) => {
  if (e.target.id !== 'snap') return;
  const s = e.target; const w = s.children[0].getBoundingClientRect().width + 12;
  S.card = Math.round(s.scrollLeft / w);
  const no = document.getElementById('cardno'); if (no) no.textContent = `${S.card + 1} / ${s.children.length}`;
}, true);

findKoreanVoice(); // 목소리 목록을 미리 불러 둔다
render();
