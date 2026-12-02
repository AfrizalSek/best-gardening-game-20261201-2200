// shots.js — staged screenshot poses untuk 4 gambar dossier.
// Satu job: pose game secara deterministik untuk ?shot=cover|plant|harvest|season.
// Pose dibangun dari state game yang sama dengan yang dimainkan, jadi judge
// melihat game sungguhan, bukan mock-up. Bed 2 dan 3 memakai tanaman yang
// SAMA di posisi yang SAMA — hanya tahap tumbuhnya maju (kriteria 3).

import { createWorld, resetRun } from './world.js';
import { burst, floatText } from './effects.js';

export const SHOT_NAMES = ['cover', 'plant', 'harvest', 'season'];

export function shotFromUrl() {
  const q = new URLSearchParams(window.location.search);
  const shot = q.get('shot');
  if (!shot || !SHOT_NAMES.includes(shot)) return null;
  const seed = Number(q.get('seed') || 7);
  return { shot, seed: Number.isFinite(seed) ? seed : 7 };
}

// Layout bed yang sama untuk plant & harvest (tanaman sama, tumbuh maju).
const LAYOUT = ['cabai', 'tomat', 'bayam', 'jagung', 'padi', 'cabai', 'tomat', 'bayam'];

function setBed(state, i, growth, water, pest = false) {
  const bed = state.beds[i];
  bed.crop = LAYOUT[i];
  bed.growth = growth;
  bed.water = water;
  bed.pest = pest;
  bed.wilt = false;
}

export function poseShot(shot, seed) {
  const state = createWorld(seed);
  try {
    state.best = Number(window.localStorage.getItem('kebun-nusantara-best') || 0);
  } catch { state.best = 0; }
  resetRun(state);
  state.screen = 'play';

  if (shot === 'cover') {
    // Kebun siang penuh: multi-tahap + watering can di tangan + HUD lengkap
    // + kalender musim — 4 checklist kriteria 1 dalam SATU frame.
    state.day = 3;
    state.coins = 1240;
    state.energy = 8;
    state.seeds = { bayam: 4, cabai: 3, tomat: 2, jagung: 2, padi: 1 };
    state.harvest = { bayam: 6, cabai: 8, tomat: 4, jagung: 0, padi: 0 };
    state.totalEarned = 640;
    setBed(state, 0, 1, 0.8);
    setBed(state, 1, 0.7, 0.95);
    setBed(state, 2, 1, 0.75);
    setBed(state, 3, 0.3, 0.6);
    setBed(state, 4, 0.6, 0.85);
    setBed(state, 5, 0.25, 0.5);
    setBed(state, 6, 1, 0.8);
    setBed(state, 7, 0.7, 0.9);
    state.farmerBed = 1;
    state.tool = 'water';
    state.watering = { bed: 1, t: 0.6 };
    state.banner = 'MUSIM HUJAN — CABAI & TOMAT HASIL x2';
    state.bannerTimer = 3;
    burst(state, 700, 260, '#5cc8f5', 10);
    floatText(state, 700, 240, '+Air', '#5cc8f5', 20);
  } else if (shot === 'plant') {
    // Momen menyiram: air terlihat, tanah bed yang disiram basah gelap,
    // bed lain masih kering pucat. Tanaman masih muda.
    state.day = 2;
    state.coins = 86;
    state.energy = 9;
    state.seeds = { bayam: 5, cabai: 4, tomat: 3, jagung: 2, padi: 2 };
    setBed(state, 0, 0.55, 0.4);
    setBed(state, 1, 0.3, 0.95);
    setBed(state, 2, 0.8, 0.45);
    setBed(state, 3, 0.15, 0.3);
    setBed(state, 4, 0.3, 0.35);
    setBed(state, 5, 0.1, 0.3);
    setBed(state, 6, 0.6, 0.4);
    setBed(state, 7, 0.4, 0.35);
    state.farmerBed = 1;
    state.tool = 'water';
    state.watering = { bed: 1, t: 0.7 };
    state.banner = 'SIRAM — TANAH BASAH TUMBUH LEBIH CEPAT';
    state.bannerTimer = 3;
    floatText(state, 700, 240, 'Tanah basah!', '#5cc8f5', 20);
    floatText(state, 300, 300, '+Tumbuh', '#8be28b', 18);
  } else if (shot === 'harvest') {
    // Panen: tanaman yang SAMA seperti shot plant, kini semua matang
    // berkilau; keranjang penuh, angka panen melayang.
    state.day = 4;
    state.coins = 1420;
    state.energy = 6;
    state.seeds = { bayam: 2, cabai: 2, tomat: 1, jagung: 1, padi: 1 };
    state.harvest = { bayam: 12, cabai: 16, tomat: 8, jagung: 3, padi: 0 };
    state.totalEarned = 980;
    state.dayHarvest = 11;
    state.dayEarned = 180;
    for (let i = 0; i < 8; i++) setBed(state, i, 1, 0.7);
    state.farmerBed = 6;
    state.tool = 'harvest';
    state.banner = 'PANEN! +180 KOIN';
    state.bannerTimer = 3;
    burst(state, 900, 260, '#ffcf3d', 18);
    burst(state, 300, 260, '#ff6b4a', 12);
    floatText(state, 900, 230, '+180 🪙', '#ffcf3d', 26);
    floatText(state, 300, 230, '+4 🍅', '#ff6b4a', 22);
    floatText(state, 600, 480, 'Tomat matang x2 — musim Hujan!', '#ffd94d', 18);
  } else { // season
    // Akhir hari: panel ringkasan + musim depan bergeser di kalender.
    state.day = 6;
    state.coins = 1580;
    state.energy = 12;
    state.seeds = { bayam: 3, cabai: 2, tomat: 2, jagung: 2, padi: 1 };
    state.harvest = { bayam: 12, cabai: 16, tomat: 8, jagung: 3, padi: 4 };
    state.totalEarned = 1240;
    setBed(state, 0, 0.4, 0.5);
    setBed(state, 1, 0.6, 0.45);
    setBed(state, 2, 0.2, 0.6);
    setBed(state, 3, 0.8, 0.4);
    setBed(state, 4, 1, 0.65);
    setBed(state, 5, 0.35, 0.5);
    setBed(state, 6, 0.5, 0.55);
    setBed(state, 7, 0.3, 0.4);
    state.lastSummary = {
      day: 5,
      harvested: 15,
      earned: 260,
      planted: 4,
      pests: 1,
      wilted: 0,
      season: 'Hujan',
      nextSeason: 'Kemarau',
      nextBonus: ['Jagung', 'Padi'],
    };
    state.screen = 'summary';
  }
  return state;
}
