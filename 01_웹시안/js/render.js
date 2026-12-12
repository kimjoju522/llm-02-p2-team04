// 포스터·카드뉴스 템플릿. 값은 모두 escape 해서 HTML 문자열로 만든다.
import { formatWon } from './state.js';

export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const SAEKDONG = '<div class="saek" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>';
const PHOTO = (h) => `<div class="photo" style="height:${h}"><span>연합회 제공 사진 자리</span></div>`;

export function makePlan(answers, heritage) {
  return {
    target: '전통 체험이 처음인 20~30대 (축 1: 즐기는 사람)',
    message: `하루 만에 ${heritage.name} 장단 하나, 내 손으로`,
    tone: '가볍고 신나게, 존댓말',
  };
}

export function renderPoster(answers, heritage, plan) {
  const rows = [
    ['날짜', answers.date], ['시간', answers.time], ['장소', answers.place],
    ['참가비', formatWon(answers.fee)], ['정원', `${answers.capacity}명`],
  ];
  return `<article class="poster" aria-label="클래스 포스터 미리 보기">
    ${SAEKDONG}
    <p class="kicker">원데이 클래스</p>
    <h3 class="ptitle">${esc(heritage.name)}</h3>
    <p class="pmsg">${esc(plan.message)}</p>
    ${PHOTO('34%')}
    <dl class="pinfo">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <p class="pquote">${esc(answers.quote)}<br><span>${esc(heritage.holder)}</span></p>
    <p class="pfoot">${esc(heritage.designation)} · ${esc(heritage.region)}</p>
  </article>`;
}

export function renderCards(answers, heritage, plan) {
  const card = (n, body, tone = '') => `<article class="card ${tone}" aria-label="카드뉴스 ${n}장">${body}<span class="cno">${n}/5</span></article>`;
  return [
    card(1, `${SAEKDONG}<p class="kicker">원데이 클래스</p><h3>${esc(plan.message)}</h3>${PHOTO('40%')}`, 'red'),
    card(2, `<p class="kicker">${esc(heritage.name)}이란?</p><h3>${esc(heritage.region)}에서 이어 온 농악</h3>
      <p>${esc(heritage.designation)}이에요.</p><ul class="inst">${heritage.instruments.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`),
    card(3, `<p class="kicker">이런 걸 해요</p><h3>${esc(answers.program)}</h3>${PHOTO('42%')}`),
    card(4, `<p class="kicker">언제, 어디서</p><dl class="pinfo">
      <div><dt>날짜</dt><dd>${esc(answers.date)}</dd></div><div><dt>시간</dt><dd>${esc(answers.time)}</dd></div>
      <div><dt>장소</dt><dd>${esc(answers.place)}</dd></div><div><dt>참가비</dt><dd>${esc(formatWon(answers.fee))}</dd></div>
      <div><dt>정원</dt><dd>${esc(answers.capacity)}명</dd></div></dl>`),
    card(5, `<p class="kicker">선생님 한마디</p><h3>${esc(answers.quote)}</h3><p>${esc(heritage.holder)}</p>
      <p class="apply">신청은 프로필 링크에서 (예시)</p>`, 'blue'),
  ];
}

export const HASHTAGS = ['#고산농악', '#대구무형유산', '#원데이클래스', '#전통체험', '#수성구'];
