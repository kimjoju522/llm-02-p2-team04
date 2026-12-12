// 화면과 무관한 규칙. Node 테스트로 검증한다.
import { QUESTIONS } from './data.js';

export function validateAnswer(value) {
  if (String(value ?? '').trim() === '') return { ok: false, message: '적어 주세요' };
  return { ok: true };
}

const toNumber = (v) => Number(String(v).replace(/[^0-9]/g, ''));
export const formatWon = (v) => `${toNumber(v).toLocaleString('ko-KR')}원`;

const ELDER_REASON = {
  place: '새로 들어온 정보라 선생님 확인이 필요해요',
  program: '체험 내용은 선생님이 직접 확인해 주셔야 해요',
};

export function buildReview(answers, heritage) {
  return QUESTIONS.map((q) => {
    const raw = answers[q.id] ?? '';
    const base = { id: q.id, label: q.short, value: String(raw), elderAnswer: null };
    if (q.id === 'fee') {
      const same = toNumber(raw) === heritage.feeAtDB;
      return {
        ...base,
        value: formatWon(raw),
        status: same ? 'ok' : 'mismatch',
        reason: same ? 'DB 기준과 같아요' : `DB 기준은 ${formatWon(heritage.feeAtDB)}이에요`,
      };
    }
    if (ELDER_REASON[q.id]) return { ...base, status: 'elder', reason: ELDER_REASON[q.id] };
    return { ...base, status: 'ok', reason: '입력과 DB가 맞아요' };
  });
}

export function pendingElderItems(review) {
  return review.filter((r) => r.status === 'elder' && r.elderAnswer === null);
}

export function applyElderAnswer(review, id, ok, note = '') {
  return review.map((r) => (r.id === id ? { ...r, elderAnswer: { ok, note } } : r));
}

export function canPublish(review) {
  return !review.some((r) => r.status === 'mismatch')
    && pendingElderItems(review).length === 0
    && !review.some((r) => r.elderAnswer && r.elderAnswer.ok === false);
}

// 전승자 화면 글씨 크기: 1(작게)~5(가장 크게). 끝에서 멈추고 돌아가지 않는다.
export const FONT_STEPS = 5;
export function stepFont(step, delta) {
  const cur = Number.isFinite(step) ? step : 3;
  return Math.min(FONT_STEPS, Math.max(1, cur + delta));
}

// 질문지를 고친 뒤 검수를 다시 만들 때: 값이 그대로면 전승자 답을 유지하고, 바뀌었으면 다시 묻는다.
export function mergeReview(oldReview, newReview) {
  return newReview.map((n) => {
    const o = oldReview.find((r) => r.id === n.id);
    return o && o.value === n.value && n.status === 'elder' ? { ...n, elderAnswer: o.elderAnswer } : n;
  });
}

// 화면이 바뀐 직후의 두 번째 누름이 다음 화면 버튼에 떨어지지 않게 잠깐 막는다.
export function createTapGuard(ms) {
  let until = -Infinity;
  return {
    arm(now) { until = now + ms; },
    allowed(now) { return now >= until; },
  };
}
