import { test } from 'node:test';
import assert from 'node:assert/strict';
import { HERITAGE, QUESTIONS, REQUESTS } from '../js/data.js';
import {
  validateAnswer, buildReview, pendingElderItems,
  applyElderAnswer, canPublish, stepFont, FONT_STEPS,
} from '../js/state.js';

const baseAnswers = () => Object.fromEntries(QUESTIONS.map(q => [q.id, q.example]));
const item = (review, id) => review.find(r => r.id === id);

test('data: 요청 5종 중 하루 수업(class)만 시연 가능', () => {
  assert.equal(REQUESTS.length, 5);
  assert.deepEqual(REQUESTS.filter(r => r.ready).map(r => r.id), ['class']);
});

test('data: 질문지는 7문항, 정해진 순서', () => {
  assert.deepEqual(QUESTIONS.map(q => q.id),
    ['date', 'time', 'place', 'capacity', 'fee', 'program', 'quote']);
});

test('validateAnswer: 공백만 있으면 "적어 주세요"', () => {
  assert.deepEqual(validateAnswer('  '), { ok: false, message: '적어 주세요' });
  assert.deepEqual(validateAnswer(''), { ok: false, message: '적어 주세요' });
  assert.equal(validateAnswer('1월 18일').ok, true);
});

test('buildReview: 참가비가 DB 기준과 다르면 mismatch', () => {
  const r = buildReview({ ...baseAnswers(), fee: '30000' }, HERITAGE);
  assert.equal(HERITAGE.feeAtDB, 25000);
  assert.equal(item(r, 'fee').status, 'mismatch');
});

test('buildReview: 참가비를 DB 기준과 같게 고치면 ok (쉼표·원 포함해도)', () => {
  assert.equal(item(buildReview({ ...baseAnswers(), fee: '25000' }, HERITAGE), 'fee').status, 'ok');
  assert.equal(item(buildReview({ ...baseAnswers(), fee: '25,000원' }, HERITAGE), 'fee').status, 'ok');
});

test('buildReview: 장소·체험 내용은 전승자 확인 필요, 나머지는 ok', () => {
  const r = buildReview(baseAnswers(), HERITAGE);
  assert.equal(item(r, 'place').status, 'elder');
  assert.equal(item(r, 'program').status, 'elder');
  for (const id of ['date', 'time', 'capacity', 'quote']) assert.equal(item(r, id).status, 'ok');
  assert.ok(r.every(x => x.elderAnswer === null));
  assert.equal(pendingElderItems(r).length, 2);
});

test('applyElderAnswer: 답한 항목은 다시 묻지 않고 원본은 그대로', () => {
  const r = buildReview(baseAnswers(), HERITAGE);
  const r2 = applyElderAnswer(r, 'place', true);
  assert.deepEqual(pendingElderItems(r2).map(x => x.id), ['program']);
  assert.equal(item(r, 'place').elderAnswer, null);
  assert.deepEqual(item(r2, 'place').elderAnswer, { ok: true, note: '' });
});

test('canPublish: 전승자 확인 모두 맞아요 + 참가비 일치일 때만 true', () => {
  let r = buildReview({ ...baseAnswers(), fee: '25000' }, HERITAGE);
  assert.equal(canPublish(r), false);
  r = applyElderAnswer(r, 'place', true);
  assert.equal(canPublish(r), false);
  const allOk = applyElderAnswer(r, 'program', true);
  assert.equal(canPublish(allOk), true);
  const oneFix = applyElderAnswer(r, 'program', false, '장구 대신 북');
  assert.equal(canPublish(oneFix), false);
});

test('canPublish: 참가비 mismatch가 남아 있으면 false', () => {
  let r = buildReview({ ...baseAnswers(), fee: '30000' }, HERITAGE);
  r = applyElderAnswer(applyElderAnswer(r, 'place', true), 'program', true);
  assert.equal(canPublish(r), false);
});

test('stepFont: 5단계, 크게/작게로 한 단계씩, 끝에서 멈춤(돌아가지 않음)', () => {
  assert.equal(FONT_STEPS, 5);
  assert.equal(stepFont(3, 1), 4);
  assert.equal(stepFont(3, -1), 2);
  assert.equal(stepFont(5, 1), 5);
  assert.equal(stepFont(1, -1), 1);
});

test('stepFont: 저장된 값이 이상하면 기본 3단계로', () => {
  assert.equal(stepFont(undefined, 0), 3);
  assert.equal(stepFont(9, 0), 5);
});

test('mergeReview: 값이 그대로인 항목은 전승자 답을 유지, 바뀐 항목은 다시 확인', async () => {
  const { mergeReview } = await import('../js/state.js');
  let old = buildReview(baseAnswers(), HERITAGE);
  old = applyElderAnswer(applyElderAnswer(old, 'place', true), 'program', false, '장구 대신 북');
  const fresh = buildReview({ ...baseAnswers(), program: '북 장단 배우기 (예시)' }, HERITAGE);
  const merged = mergeReview(old, fresh);
  assert.deepEqual(item(merged, 'place').elderAnswer, { ok: true, note: '' });
  assert.equal(item(merged, 'program').elderAnswer, null);
  assert.deepEqual(pendingElderItems(merged).map(x => x.id), ['program']);
});

test('buildReview: 항목 이름은 짧은 이름(전승자 화면용)', () => {
  const r = buildReview(baseAnswers(), HERITAGE);
  assert.equal(item(r, 'place').label, '수업 장소');
  assert.equal(item(r, 'program').label, '수업 내용');
});

test('createTapGuard: 화면이 바뀐 뒤 700ms 동안 누름을 막는다 (두 번 누름 방지)', async () => {
  const { createTapGuard } = await import('../js/state.js');
  const g = createTapGuard(700);
  assert.equal(g.allowed(0), true);
  g.arm(1000);
  assert.equal(g.allowed(1500), false);
  assert.equal(g.allowed(1701), true);
});
