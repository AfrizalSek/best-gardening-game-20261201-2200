// config.js — Kebun Nusantara: angka, nama, warna. Satu job: konstanta.
// Tidak ada logika di sini.
export const VIEW_W = 1280;
export const VIEW_H = 720;
export const BEST_KEY = 'kebun-nusantara-best';

// Kebun siang Nusantara: langit terang, tanah coklat, dedaunan hijau segar.
export const COLORS = {
  sky: '#aee3f5',
  sky2: '#d8f3e3',
  grass: '#7cc46a',
  grass2: '#5da84f',
  soilDry: '#8a5a33',
  soilWet: '#5d3a1e',
  soilEdge: '#6b4423',
  bedWood: '#a9743f',
  gold: '#f2b705',
  coin: '#ffcf3d',
  bone: '#fff8e7',
  ink: '#2b1d0e',
  dim: '#6b5a44',
  panel: '#fff3d6',
  panelEdge: '#c98f3d',
  red: '#e63b2e',
  teal: '#1f9d8a',
  violet: '#7a5cff',
};

export const SEASON_LEN = 5; // hari per musim
export const SEASONS = [
  { id: 'hujan', name: 'Hujan', bonus: ['cabai', 'tomat'], color: '#2f7fc4', desc: 'Cabai & Tomat hasil x2' },
  { id: 'kemarau', name: 'Kemarau', bonus: ['jagung', 'padi'], color: '#e07b2a', desc: 'Jagung & Padi hasil x2' },
  { id: 'pancaroba', name: 'Pancaroba', bonus: ['bayam'], color: '#7a5cff', desc: 'Bayam hasil x2' },
];

// Tanaman: growDays = hari penuh sampai matang (bila tanah basah).
// yield = hasil panen per bed; price = harga jual per hasil; seedCost = harga benih.
export const CROPS = {
  bayam:  { name: 'Bayam',   growDays: 1, yield: 3, price: 8,  seedCost: 2,  color: '#3fae5a', fruit: '#7ee081', emoji: '🥬' },
  cabai:  { name: 'Cabai',   growDays: 2, yield: 4, price: 12, seedCost: 3,  color: '#e63b2e', fruit: '#ff5340', emoji: '🌶️' },
  tomat:  { name: 'Tomat',   growDays: 3, yield: 4, price: 25, seedCost: 6,  color: '#d43d2a', fruit: '#ff6b4a', emoji: '🍅' },
  jagung: { name: 'Jagung',  growDays: 4, yield: 3, price: 45, seedCost: 10, color: '#e8a91c', fruit: '#ffd94d', emoji: '🌽' },
  padi:   { name: 'Padi',    growDays: 5, yield: 4, price: 60, seedCost: 12, color: '#d9b64a', fruit: '#f2d06b', emoji: '🌾' },
};
export const CROP_ORDER = ['bayam', 'cabai', 'tomat', 'jagung', 'padi'];

export const DAY_ENERGY = 12; // aksi per hari (tanam/siram/panen = 1 energi)
export const PEST_CHANCE = 0.22; // peluang hama muncul di satu bed saat ganti hari
export const START_COINS = 40;

// 8 bed: 2 baris x 4 kolom. Area kebun di bawah HUD atas.
export const BEDS = { x: 60, y: 108, w: 280, h: 196, gapX: 24, gapY: 18, cols: 4, rows: 2 };
export function bedRect(i) {
  const col = i % BEDS.cols, row = Math.floor(i / BEDS.cols);
  return {
    x: BEDS.x + col * (BEDS.w + BEDS.gapX),
    y: BEDS.y + row * (BEDS.h + BEDS.gapY),
    w: BEDS.w, h: BEDS.h,
  };
}

// Deterministic RNG (mulberry32) supaya shot staged identik.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
export function fmt(n) { return String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
