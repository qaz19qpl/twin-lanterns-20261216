// audio.js — tiny WebAudio synth for Twin Lanterns. No audio files:
// every sound is a few oscillators with a soft envelope.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

// One note: frequency, start offset, length, waveform, peak gain.
function note(freq, at, dur, type = 'sine', gain = 0.16) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// A bright two-note chime; pitch climbs with the combo.
export function playFind(combo = 1) {
  const base = 660 * Math.pow(1.059, Math.min(combo - 1, 8));
  note(base, 0, 0.22, 'sine', 0.18);
  note(base * 1.5, 0.07, 0.3, 'sine', 0.16);
  note(base * 2, 0.14, 0.34, 'triangle', 0.1);
}

// A dull low buzz for a wrong tap.
export function playMiss() {
  note(150, 0, 0.2, 'square', 0.05);
  note(118, 0.05, 0.24, 'square', 0.045);
}

// Sparkle arpeggio when a hint rings a difference.
export function playHint() {
  [880, 1174.7, 1568, 2093].forEach((f, i) => note(f, i * 0.07, 0.26, 'sine', 0.1));
}

// Soft UI click.
export function playClick() {
  note(520, 0, 0.09, 'triangle', 0.09);
}

// Little fanfare for finishing a scene.
export function playWin() {
  [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5].forEach((f, i) =>
    note(f, i * 0.13, 0.42, 'triangle', 0.15));
  note(1318.5, 0.8, 0.7, 'sine', 0.13);
}

// Descending sigh when the timer runs out.
export function playLose() {
  [392, 329.63, 261.63].forEach((f, i) => note(f, i * 0.2, 0.45, 'sine', 0.13));
}

// Tick for the last ten seconds.
export function playTick() {
  note(980, 0, 0.06, 'square', 0.04);
}
