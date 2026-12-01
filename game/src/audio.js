// Small synthesised sounds, made with the Web Audio API — no audio files,
// so the game stays a handful of static files and plays offline.

let context = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function ensureContext() {
  if (!context) {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      context = new AudioContext();
    } catch {
      context = null;
    }
  }
  if (context && context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, duration, type, volume, when = 0, slideTo = null) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + when;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, start + duration);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.05);
}

export function playPlant() {
  tone(320, 0.12, 'sine', 0.16, 0, 520);
}

export function playWater() {
  tone(900, 0.1, 'sine', 0.07, 0, 420);
  tone(700, 0.12, 'sine', 0.06, 0.07, 380);
  tone(560, 0.14, 'sine', 0.05, 0.14, 300);
}

export function playHarvest() {
  tone(660, 0.09, 'triangle', 0.14);
  tone(880, 0.12, 'triangle', 0.14, 0.08);
  tone(1320, 0.16, 'sine', 0.1, 0.16);
}

export function playCoin() {
  tone(988, 0.08, 'sine', 0.1);
  tone(1319, 0.18, 'sine', 0.1, 0.07);
}

export function playTill() {
  tone(180, 0.1, 'triangle', 0.12, 0, 90);
}

export function playPop() {
  tone(520, 0.07, 'square', 0.06, 0, 760);
}

export function playDay() {
  tone(392, 0.14, 'sine', 0.09);
  tone(523, 0.14, 'sine', 0.09, 0.12);
  tone(659, 0.22, 'sine', 0.09, 0.24);
}

export function playWin() {
  const notes = [523, 659, 784, 1047, 784, 1047];
  notes.forEach((freq, i) => tone(freq, 0.2, 'triangle', 0.12, i * 0.13));
}
