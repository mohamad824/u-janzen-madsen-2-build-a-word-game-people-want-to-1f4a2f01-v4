// WebAudio synth sounds: every note is generated, no audio files.
// A soft pentatonic pluck rises as the path grows, so spelling a word
// literally plays a small melody; ignition lands a warm chord.
let ctx = null;

function audio() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

const SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];

function tone(freq, { type = 'sine', gain = 0.12, dur = 0.35, delay = 0 } = {}) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.02);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function starPluck(step) {
  tone(SCALE[step % SCALE.length], { type: 'triangle', gain: 0.14, dur: 0.4 });
}

export function undoPluck() {
  tone(196, { type: 'triangle', gain: 0.08, dur: 0.2 });
}

export function bonusChime() {
  tone(783.99, { gain: 0.1, dur: 0.3 });
  tone(1046.5, { gain: 0.08, dur: 0.4, delay: 0.07 });
}

export function wrongThud() {
  tone(110, { type: 'sawtooth', gain: 0.06, dur: 0.25 });
  tone(98, { type: 'sawtooth', gain: 0.05, dur: 0.3, delay: 0.05 });
}

export function igniteChord() {
  [261.63, 329.63, 392.0, 523.25].forEach((f, i) => tone(f, { gain: 0.11, dur: 1.1, delay: i * 0.06 }));
  tone(1046.5, { gain: 0.06, dur: 1.4, delay: 0.3 });
}

export function chainRise(multiplier) {
  const base = 440 + (multiplier - 1) * 60;
  tone(base, { type: 'triangle', gain: 0.1, dur: 0.25 });
  tone(base * 1.5, { type: 'triangle', gain: 0.1, dur: 0.35, delay: 0.08 });
}
