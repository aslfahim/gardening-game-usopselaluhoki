// audio.js — every sound in Wildwood Allotment is synthesized with WebAudio.
// No audio files, no network: small oscillator envelopes, started on the first
// click or keypress so browsers allow them.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch (e) { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export const sfx = {
  plant() { tone(520, 0.09, 'triangle', 0.16); tone(780, 0.12, 'triangle', 0.12, 0.06); },
  water() { tone(900, 0.28, 'sine', 0.10, 0, 320); tone(620, 0.2, 'sine', 0.06, 0.05, 240); },
  harvest() { tone(660, 0.1, 'triangle', 0.16); tone(880, 0.1, 'triangle', 0.16, 0.08); tone(1320, 0.16, 'triangle', 0.14, 0.16); },
  coin() { tone(1240, 0.09, 'square', 0.07); tone(1660, 0.14, 'square', 0.06, 0.07); },
  weed() { tone(300, 0.12, 'sawtooth', 0.08, 0, 140); },
  error() { tone(160, 0.18, 'sawtooth', 0.10); },
  bee() { tone(220, 0.16, 'sine', 0.05, 0, 330); },
  rain() { tone(1400, 0.3, 'sine', 0.03, 0, 900); },
  dayEnd() { tone(523, 0.14, 'triangle', 0.14); tone(659, 0.14, 'triangle', 0.14, 0.12); tone(784, 0.22, 'triangle', 0.14, 0.24); },
  seasonEnd() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.2, 'triangle', 0.14, i * 0.13)); },
  click() { tone(700, 0.05, 'square', 0.05); },
};
