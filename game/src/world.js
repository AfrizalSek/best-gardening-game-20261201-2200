// world.js — Kebun Nusantara: state permainan + pergantian hari.
// Satu job: data dunia dan aturan hari/musim. Bukan render, bukan input.

import { BEDS, CROPS, CROP_ORDER, DAY_ENERGY, PEST_CHANCE, SEASON_LEN, SEASONS, START_COINS, clamp, mulberry32 } from './config.js';
import { seasonAt } from './season.js';

export function createWorld(seed) {
  const rng = mulberry32(seed);
  const state = {
    rng,
    seed,
    screen: 'title', // title | play | summary | paused
    time: 0, frame: 0,
    day: 1,
    seasonIdx: 0,
    coins: START_COINS,
    energy: DAY_ENERGY,
    seeds: { bayam: 3, cabai: 3, tomat: 2, jagung: 1, padi: 1 },
    harvest: { bayam: 0, cabai: 0, tomat: 0, jagung: 0, padi: 0 },
    beds: [],
    tool: 'plant', // plant | water | harvest
    selCrop: 'cabai',
    farmerBed: 1, // bed tempat petani berdiri
    watering: null, // {bed, t} animasi siram aktif
    dayHarvest: 0, // hasil panen hari ini (buah)
    dayEarned: 0, // koin dari panen hari ini
    dayPlanted: 0,
    lastSummary: null,
    pestsEaten: 0,
    totalHarvest: 0,
    totalEarned: 0,
    best: 0,
    muted: false,
    banner: '', bannerTimer: 0,
    pausedFrom: null,
  };
  for (let i = 0; i < BEDS.cols * BEDS.rows; i++) {
    state.beds.push({ crop: null, growth: 0, water: 0, pest: false, wilt: false, flash: 0 });
  }
  return state;
}

export function seasonOf(state) { return SEASONS[state.seasonIdx % SEASONS.length]; }
export function isBonus(state, cropId) { return seasonOf(state).bonus.includes(cropId); }

// Tahap pertumbuhan 0..3: 0 benih, 1 kecambah, 2 tumbuh, 3 matang.
export function stageOf(bed) {
  if (!bed.crop) return -1;
  if (bed.growth >= 1) return 3;
  if (bed.growth >= 0.55) return 2;
  if (bed.growth >= 0.18) return 1;
  return 0;
}

export function resetRun(state) {
  const fresh = createWorld(state.seed);
  fresh.best = state.best;
  Object.keys(fresh).forEach((k) => { state[k] = fresh[k]; });
  state.screen = 'play';
}

// Tanam: 1 energi + 1 benih. Gagal bila bed terisi / benih habis / energi habis.
export function plantSeed(state, i) {
  const bed = state.beds[i];
  if (!bed || bed.crop || state.energy <= 0) return false;
  if ((state.seeds[state.selCrop] || 0) <= 0) return false;
  state.seeds[state.selCrop] -= 1;
  bed.crop = state.selCrop;
  bed.growth = 0; bed.water = 0.35; bed.pest = false; bed.wilt = false; bed.flash = 0.6;
  state.energy -= 1;
  state.dayPlanted += 1;
  state.farmerBed = i;
  return true;
}

// Siram: 1 energi, tanah basah penuh. Tanah basah = tumbuh.
export function waterBed(state, i) {
  const bed = state.beds[i];
  if (!bed || !bed.crop || state.energy <= 0) return false;
  if (bed.water >= 0.99 && bed.growth >= 1) return false;
  bed.water = 1;
  bed.wilt = false;
  bed.flash = 0.6;
  state.energy -= 1;
  state.farmerBed = i;
  state.watering = { bed: i, t: 0.9 };
  return true;
}

// Panen: matang saja. Bonus musim x2 hasil. Koin langsung masuk.
export function harvestBed(state, i) {
  const bed = state.beds[i];
  if (!bed || !bed.crop || bed.growth < 1) return 0;
  const crop = CROPS[bed.crop];
  const mult = isBonus(state, bed.crop) ? 2 : 1;
  const n = crop.yield * mult;
  const coins = n * crop.price;
  state.harvest[bed.crop] += n;
  state.coins += coins;
  state.dayHarvest += n;
  state.dayEarned += coins;
  state.totalHarvest += n;
  state.totalEarned += coins;
  state.energy -= 1;
  state.farmerBed = i;
  bed.crop = null; bed.growth = 0; bed.water = 0.25; bed.pest = false; bed.wilt = false; bed.flash = 0.6;
  return coins;
}

// Usir hama: klik bed berhama (tool apa pun, gratis, tanpa energi).
export function shooPest(state, i) {
  const bed = state.beds[i];
  if (!bed || !bed.pest) return false;
  bed.pest = false;
  bed.flash = 0.6;
  return true;
}

// Pertumbuhan real-time: tanaman di tanah basah tumbuh pelan supaya
// panen bisa dicapai dalam satu sesi main, bukan hanya lewat ganti hari.
export function updateGrowth(state, dt) {
  for (const bed of state.beds) {
    if (!bed.crop) continue;
    if (bed.flash > 0) bed.flash -= dt;
    if (bed.pest) {
      // Hama menggerogoti: pertumbuhan mundur.
      bed.growth = Math.max(0, bed.growth - dt * 0.02);
      continue;
    }
    if (bed.water > 0.25 && bed.growth < 1) {
      const rate = 1 / (CROPS[bed.crop].growDays * 22); // ~22 detik/hari-tumbuh bila basah
      bed.growth = Math.min(1, bed.growth + rate * dt);
    }
    if (bed.water > 0) bed.water = Math.max(0, bed.water - dt * 0.008);
    if (bed.water <= 0.05 && bed.growth < 1 && bed.growth > 0) bed.wilt = true;
  }
  if (state.watering) {
    state.watering.t -= dt;
    if (state.watering.t <= 0) state.watering = null;
  }
}

// Akhiri hari: pertumbuhan semalam dari kelembapan yang terbawa,
// air menyusut, musim bergeser, hama bisa datang, energi pulih.
export function endDay(state) {
  const summary = {
    day: state.day,
    harvested: state.dayHarvest,
    earned: state.dayEarned,
    planted: state.dayPlanted,
    pests: 0,
    wilted: 0,
    season: seasonOf(state).name,
    nextSeason: null,
    nextBonus: [],
  };
  for (const bed of state.beds) {
    if (!bed.crop) continue;
    if (bed.pest) { // hama yang dibiarkan makan tanaman semalam
      bed.growth = Math.max(0, bed.growth - 0.45);
      summary.pests += 1;
      if (bed.growth <= 0) { bed.crop = null; state.pestsEaten += 1; }
      bed.pest = false;
    } else if (bed.water > 0.3) {
      bed.growth = Math.min(1, bed.growth + 0.5 / CROPS[bed.crop].growDays);
    }
    bed.water = Math.max(0, bed.water - 0.35);
    if (bed.water <= 0.05 && bed.growth < 1) { bed.wilt = true; summary.wilted += 1; }
  }
  // Hama baru untuk besok.
  for (const bed of state.beds) {
    if (bed.crop && !bed.pest && state.rng() < PEST_CHANCE) bed.pest = true;
  }
  state.day += 1;
  state.seasonIdx = seasonAt(state.day).idx;
  const newSeason = seasonOf(state);
  if (newSeason.name !== summary.season) {
    summary.nextSeason = newSeason.name;
    summary.nextBonus = newSeason.bonus.map((id) => CROPS[id].name);
  } else {
    summary.nextSeason = newSeason.name;
    summary.nextBonus = newSeason.bonus.map((id) => CROPS[id].name);
  }
  state.energy = DAY_ENERGY;
  state.dayHarvest = 0; state.dayEarned = 0; state.dayPlanted = 0;
  state.lastSummary = summary;
  state.screen = 'summary';
  return summary;
}

// Beli benih dari toko (1 klik = 1 benih, koin langsung).
export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (!crop || state.coins < crop.seedCost) return false;
  state.coins -= crop.seedCost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
  return true;
}
