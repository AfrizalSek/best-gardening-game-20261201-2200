// audio.js — Kebun Nusantara: SFX + musik tersintesis (WebAudio).
// Satu job: suara tanpa file audio. Semua bunyi dibuat dari oscillator.

export function createAudio() {
  return { ctx: null, master: null, musicTimer: null, muted: false, musicOn: false };
}

export function ensureAudio(audio) {
  if (audio.ctx) {
    if (audio.ctx.state === 'suspended') audio.ctx.resume().catch(() => {});
    return;
  }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    audio.ctx = new AC();
    audio.master = audio.ctx.createGain();
    audio.master.gain.value = audio.muted ? 0 : 0.5;
    audio.master.connect(audio.ctx.destination);
  } catch { /* tanpa audio, game tetap jalan */ }
}

export function setMuted(audio, muted) {
  audio.muted = muted;
  if (audio.master) audio.master.gain.value = muted ? 0 : 0.5;
}

function tone(audio, freq, dur, type, vol, when = 0, slideTo = null) {
  if (!audio.ctx || audio.muted) return;
  const t0 = audio.ctx.currentTime + when;
  const o = audio.ctx.createOscillator();
  const g = audio.ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g); g.connect(audio.master);
  o.start(t0); o.stop(t0 + dur + 0.02);
}

export function sfxPlant(audio) { ensureAudio(audio); tone(audio, 220, 0.12, 'sine', 0.25, 0, 330); }
export function sfxWater(audio) {
  ensureAudio(audio);
  tone(audio, 900, 0.25, 'sine', 0.12, 0, 420);
  tone(audio, 1200, 0.2, 'sine', 0.08, 0.08, 600);
}
export function sfxHarvest(audio) {
  ensureAudio(audio);
  tone(audio, 523, 0.12, 'triangle', 0.3);
  tone(audio, 659, 0.12, 'triangle', 0.3, 0.09);
  tone(audio, 784, 0.2, 'triangle', 0.3, 0.18);
}
export function sfxCoin(audio) { ensureAudio(audio); tone(audio, 988, 0.15, 'square', 0.12, 0, 1319); }
export function sfxPest(audio) { ensureAudio(audio); tone(audio, 180, 0.3, 'sawtooth', 0.12, 0, 90); }
export function sfxDay(audio) {
  ensureAudio(audio);
  tone(audio, 392, 0.15, 'triangle', 0.25);
  tone(audio, 523, 0.25, 'triangle', 0.25, 0.12);
}
export function sfxError(audio) { ensureAudio(audio); tone(audio, 140, 0.15, 'square', 0.12, 0, 110); }

// Loop musik: pentatonik pelan (C mayor pentatonik), satu nada per 0.42 detik.
const MELODY = [523, 587, 659, 784, 880, 784, 659, 587, 523, 659, 784, 659];
export function startMusic(audio) {
  ensureAudio(audio);
  if (!audio.ctx || audio.musicOn) return;
  audio.musicOn = true;
  let i = 0;
  const step = () => {
    if (!audio.musicOn) return;
    if (!audio.muted) tone(audio, MELODY[i % MELODY.length], 0.4, 'sine', 0.07);
    i += 1;
    audio.musicTimer = setTimeout(step, 420);
  };
  step();
}
export function stopMusic(audio) {
  audio.musicOn = false;
  if (audio.musicTimer) clearTimeout(audio.musicTimer);
}
