// main.js — Kebun Nusantara: boot + loop + alur layar.
// Satu job: sambungkan modul dan jalankan frame loop.
// Loop anti-mati: rAF dijadwalkan di AWAL, update/render dalam try/catch,
// exception dicatat ke window.__game.lastError dan loop terus hidup.

import { VIEW_H, VIEW_W, bedRect, CROP_ORDER } from './config.js';
import { createWorld, resetRun, plantSeed, waterBed, harvestBed, shooPest, updateGrowth, endDay, buySeed } from './world.js';
import { createInput, endFrame, wasPressed } from './input.js';
import { drawGame } from './render.js';
import { drawHUD, SEED_RECTS, TOOL_RECTS, END_DAY_RECT, MUTE_RECT } from './hud.js';
import { createAudio, ensureAudio, setMuted, sfxCoin, sfxDay, sfxError, sfxHarvest, sfxPest, sfxPlant, sfxWater, startMusic } from './audio.js';
import { burst, floatText, updateEffects, drawEffects } from './effects.js';
import { poseShot, shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const input = createInput(canvas);
const audio = createAudio();
const shot = shotFromUrl();

let state;
let shotFrames = 0;
if (shot) {
  state = poseShot(shot.shot, shot.seed);
} else {
  state = createWorld(20261202);
  try {
    state.best = Number(window.localStorage.getItem('kebun-nusantara-best') || 0);
  } catch { state.best = 0; }
}

window.__game = {
  get screen() { return state.screen; },
  get day() { return state.day; },
  get coins() { return state.coins; },
  get energy() { return state.energy; },
  get tool() { return state.tool; },
  get selCrop() { return state.selCrop; },
  get seeds() { return { ...state.seeds }; },
  get harvest() { return { ...state.harvest }; },
  get beds() { return state.beds.map((b) => ({ crop: b.crop, growth: +b.growth.toFixed(2), water: +b.water.toFixed(2), pest: b.pest })); },
  get lastError() { return state.lastError || null; },
  lastError: null,
};

function saveBest() {
  if (state.totalEarned > state.best) {
    state.best = state.totalEarned;
    try { window.localStorage.setItem('kebun-nusantara-best', String(state.best)); } catch { /* private mode */ }
  }
}

function startRun() {
  resetRun(state);
  state.screen = 'play';
  state.banner = 'HARI 1 — MUSIM HUJAN: CABAI & TOMAT x2';
  state.bannerTimer = 3;
  ensureAudio(audio);
  startMusic(audio);
}

function nextDay() {
  state.screen = 'play';
  state.banner = `HARI ${state.day} — LANJUTKAN KEBUNMU`;
  state.bannerTimer = 2.5;
}

function inRect(p, r) {
  return p && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}

function bedAt(p) {
  for (let i = 0; i < state.beds.length; i++) {
    const r = bedRect(i);
    if (p.x >= r.x - 6 && p.x <= r.x + r.w + 6 && p.y >= r.y - 6 && p.y <= r.y + r.h + 12) return i;
  }
  return -1;
}

function doBedAction(i) {
  const bed = state.beds[i];
  const r = bedRect(i);
  const cx = r.x + r.w / 2, cy = r.y + r.h - 60;
  if (bed.pest && shooPest(state, i)) {
    burst(state, cx, cy, '#ff6b5e', 10);
    floatText(state, cx, cy - 20, 'Hama diusir!', '#ff6b5e', 18);
    sfxPest(audio);
    return;
  }
  if (state.energy <= 0) {
    state.banner = 'ENERGI HABIS — AKHIRI HARI UNTUK PULIH';
    state.bannerTimer = 2.5;
    sfxError(audio);
    return;
  }
  if (state.tool === 'plant') {
    if (plantSeed(state, i)) {
      burst(state, cx, cy, '#8be28b', 8);
      floatText(state, cx, cy - 20, 'Ditanam!', '#8be28b', 18);
      sfxPlant(audio);
    } else {
      state.banner = (state.seeds[state.selCrop] || 0) <= 0
        ? 'BENIH HABIS — KLIK KARTU BENIH UNTUK BELI'
        : 'BED SUDAH TERISI';
      state.bannerTimer = 2;
      sfxError(audio);
    }
  } else if (state.tool === 'water') {
    if (waterBed(state, i)) {
      floatText(state, cx, cy - 20, 'Disiram!', '#5cc8f5', 18);
      sfxWater(audio);
    } else {
      state.banner = bed.crop ? 'SUDAH BASAH / SUDAH MATANG' : 'BED KOSONG — TANAM DULU';
      state.bannerTimer = 2;
      sfxError(audio);
    }
  } else { // harvest
    const coins = harvestBed(state, i);
    if (coins > 0) {
      burst(state, cx, cy, '#ffcf3d', 14);
      floatText(state, cx, cy - 20, `+${coins} 🪙`, '#ffcf3d', 22);
      sfxHarvest(audio);
      sfxCoin(audio);
      saveBest();
    } else {
      state.banner = bed.crop ? 'BELUM MATANG — SIRAM & TUNGGU' : 'BED KOSONG';
      state.bannerTimer = 2;
      sfxError(audio);
    }
  }
}

function handleClick(p) {
  if (!p) return;
  if (state.screen === 'title') { startRun(); return; }
  if (state.screen === 'summary') { nextDay(); return; }
  if (state.screen === 'paused') {
    if (input.touch) state.screen = 'play';
    return;
  }
  if (inRect(p, MUTE_RECT)) {
    state.muted = !state.muted;
    setMuted(audio, state.muted);
    return;
  }
  for (const id of CROP_ORDER) {
    if (inRect(p, SEED_RECTS[id])) {
      if (state.selCrop === id) {
        if (buySeed(state, id)) { sfxCoin(audio); }
        else sfxError(audio);
      } else {
        state.selCrop = id;
        sfxPlant(audio);
      }
      return;
    }
  }
  for (const tool of ['plant', 'water', 'harvest']) {
    if (inRect(p, TOOL_RECTS[tool])) { state.tool = tool; return; }
  }
  if (inRect(p, END_DAY_RECT)) {
    endDay(state);
    sfxDay(audio);
    saveBest();
    return;
  }
  const i = bedAt(p);
  if (i >= 0) doBedAction(i);
}

function update(dt) {
  state.time += dt;
  state.frame += 1;
  if (state.screen === 'title') {
    if (wasPressed(input, 'Enter') || input.click) startRun();
    return;
  }
  if (state.screen === 'summary') {
    if (wasPressed(input, 'Enter') || wasPressed(input, 'Space') || input.click) nextDay();
    return;
  }
  if (state.screen === 'paused') {
    if (wasPressed(input, 'KeyP') || wasPressed(input, 'Escape')
      || (input.touch && input.click)) state.screen = 'play';
    return;
  }
  // --- play ---
  if (wasPressed(input, 'KeyP') || wasPressed(input, 'Escape')) { state.screen = 'paused'; return; }
  if (wasPressed(input, 'KeyM')) {
    state.muted = !state.muted;
    setMuted(audio, state.muted);
  }
  if (wasPressed(input, 'Digit1')) state.tool = 'plant';
  if (wasPressed(input, 'Digit2')) state.tool = 'water';
  if (wasPressed(input, 'Digit3')) state.tool = 'harvest';
  if (wasPressed(input, 'KeyQ')) {
    const i = CROP_ORDER.indexOf(state.selCrop);
    state.selCrop = CROP_ORDER[(i + 1) % CROP_ORDER.length];
  }
  if (wasPressed(input, 'KeyH')) {
    endDay(state);
    sfxDay(audio);
    saveBest();
    return;
  }
  if (input.click) handleClick(input.click);
  updateGrowth(state, dt);
  updateEffects(state, dt);
}

let last = performance.now();
function loop(now) {
  // rAF di awal: loop tidak pernah mati walau satu frame melempar error.
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  try {
    update(dt);
    drawGame(ctx, state);
    drawEffects(ctx, state);
    drawHUD(ctx, state, input);
    endFrame(input);
    if (shot) {
      shotFrames += 1;
      if (shotFrames >= 30) window.__shotReady = true;
    }
  } catch (err) {
    state.lastError = String(err && err.message ? err.message : err);
    window.__game.lastError = state.lastError;
    try { endFrame(input); } catch { /* abaikan */ }
  }
}
requestAnimationFrame(loop);

// Auto-jeda saat halaman hilang / blur: tanpa auto-resume.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && state.screen === 'play') {
    state.screen = 'paused';
    state.pausedFrom = 'hidden';
  }
});
window.addEventListener('blur', () => {
  if (state.screen === 'play') {
    state.screen = 'paused';
    state.pausedFrom = 'blur';
  }
});
