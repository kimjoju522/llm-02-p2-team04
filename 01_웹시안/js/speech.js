// 브라우저 내장 음성 합성(Web Speech API) 래퍼.
// 한국어 목소리가 없거나 API가 없으면 'unsupported'를 돌려주고 흐름은 계속된다.

const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined;

export function isSpeechSupported() {
  return Boolean(synth && typeof window.SpeechSynthesisUtterance === 'function');
}

function waitForVoices(timeoutMs = 1000) {
  const now = synth.getVoices();
  if (now.length) return Promise.resolve(now);
  return new Promise((resolve) => {
    const done = () => { synth.removeEventListener('voiceschanged', done); resolve(synth.getVoices()); };
    synth.addEventListener('voiceschanged', done);
    setTimeout(done, timeoutMs);
  });
}

export async function findKoreanVoice() {
  if (!isSpeechSupported()) return null;
  const voices = await waitForVoices();
  return voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ko')) ?? null;
}

// 부를 때마다 번호를 올려, 목소리를 기다리는 사이 새 요청이나 멈춤이 오면 옛 요청은 읽지 않는다.
let seq = 0;

export function stopSpeaking() {
  seq += 1;
  if (isSpeechSupported()) synth.cancel();
}

export async function speak(text, { rate = 0.85 } = {}) {
  if (!isSpeechSupported()) return 'unsupported';
  synth.cancel(); // 이전 읽기를 끊고 겹쳐 읽지 않는다
  const id = ++seq;
  const voice = await findKoreanVoice();
  if (id !== seq) return 'cancelled';
  if (!voice) return 'unsupported';
  return new Promise((resolve) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    u.voice = voice;
    u.rate = rate;
    u.onend = () => resolve('done');
    u.onerror = () => resolve('done'); // 취소(cancel)도 여기로 온다
    synth.speak(u);
  });
}
