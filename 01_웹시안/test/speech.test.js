import { test } from 'node:test';
import assert from 'node:assert/strict';

// 목소리 목록이 늦게 오는 브라우저 흉내
const spoken = [];
let voices = [];
const listeners = new Set();
globalThis.window = {
  SpeechSynthesisUtterance: class { constructor(t) { this.text = t; } },
  speechSynthesis: {
    getVoices: () => voices,
    addEventListener: (_, f) => listeners.add(f),
    removeEventListener: (_, f) => listeners.delete(f),
    cancel() {},
    speak(u) { spoken.push(u.text); setTimeout(() => u.onend?.(), 0); },
  },
};
globalThis.SpeechSynthesisUtterance = window.SpeechSynthesisUtterance;
const { speak, stopSpeaking } = await import('../js/speech.js');
const loadVoices = () => { voices = [{ lang: 'ko-KR', name: '유나' }]; [...listeners].forEach((f) => f()); };

test('speak: 목소리 기다리는 중 다시 부르면 마지막 것만 읽는다', async () => {
  spoken.length = 0; voices = [];
  const a = speak('첫 번째'); const b = speak('두 번째');
  loadVoices();
  assert.equal(await a, 'cancelled');
  assert.equal(await b, 'done');
  assert.deepEqual(spoken, ['두 번째']);
});

test('stopSpeaking: 목소리 기다리는 중에 멈추면 아무것도 읽지 않는다', async () => {
  spoken.length = 0; voices = [];
  const a = speak('읽으면 안 됨');
  stopSpeaking();
  loadVoices();
  assert.equal(await a, 'cancelled');
  assert.deepEqual(spoken, []);
});
