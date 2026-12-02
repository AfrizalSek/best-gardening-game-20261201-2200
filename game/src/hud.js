// hud.js — Kebun Nusantara: bar atas/bawah, panel, overlay.
// Satu job: semua teks + tombol di layar. Area klik diekspor untuk main.js.

import { COLORS, CROP_ORDER, CROPS, VIEW_W, VIEW_H, fmt } from './config.js';
import { dayInSeason, daysLeftInSeason, drawCalendar, seasonAt } from './season.js';
import { roundRect } from './render.js';

export const SEED_RECTS = {}; // cropId -> {x,y,w,h}
export const TOOL_RECTS = {}; // tool -> {x,y,w,h}
export let END_DAY_RECT = { x: 812, y: 616, w: 292, h: 44 };
export let MUTE_RECT = { x: 1224, y: 12, w: 40, h: 40 };

export function drawHUD(ctx, state, input) {
  drawTopBar(ctx, state);
  drawBottomBar(ctx, state, input);
  if (state.bannerTimer > 0 && state.banner) {
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(43,29,14,0.9)';
    ctx.strokeText(state.banner, VIEW_W / 2, 96);
    ctx.fillStyle = '#fff8e7';
    ctx.fillText(state.banner, VIEW_W / 2, 96);
    ctx.textAlign = 'left';
  }
  if (state.screen === 'title') drawTitle(ctx, state);
  if (state.screen === 'summary') drawSummary(ctx, state);
  if (state.screen === 'paused') drawPaused(ctx, input);
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(43,29,14,0.88)';
  ctx.fillRect(0, 0, VIEW_W, 64);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌱 KEBUN NUSANTARA', 16, 40);
  ctx.font = 'bold 19px sans-serif';
  ctx.fillStyle = COLORS.coin;
  ctx.fillText(`🪙 ${fmt(state.coins)}`, 300, 40);
  ctx.fillStyle = '#fff8e7';
  ctx.fillText(`Hari ${state.day}`, 432, 40);
  ctx.fillStyle = state.energy > 0 ? '#8be28b' : '#ff9a8a';
  ctx.fillText(`⚡ ${state.energy}`, 528, 40);
  // Musim + bonus.
  const s = seasonAt(state.day);
  ctx.fillStyle = s.color;
  roundRect(ctx, 596, 12, 196, 40, 8); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`Musim ${s.name} · H${dayInSeason(state.day)}/5`, 606, 29);
  ctx.font = '12px sans-serif';
  ctx.fillText(`Bonus: ${s.bonus.map((id) => CROPS[id].name).join(' & ')} x2`, 606, 46);
  // Kalender 10 hari.
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('Kalender', 806, 24);
  drawCalendar(ctx, 806, 28, state.day, 10);
  // Tombol bisu.
  ctx.fillStyle = 'rgba(255,248,231,0.2)';
  roundRect(ctx, MUTE_RECT.x, MUTE_RECT.y, MUTE_RECT.w, MUTE_RECT.h, 8); ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(state.muted ? '🔇' : '🔊', MUTE_RECT.x + 8, MUTE_RECT.y + 28);
}

function drawBottomBar(ctx, state, input) {
  ctx.fillStyle = 'rgba(43,29,14,0.92)';
  ctx.fillRect(0, 540, VIEW_W, VIEW_H - 540);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('BENIH — klik kartu untuk pilih, klik lagi untuk beli (+1)', 16, 562);
  // Kartu benih.
  let x = 16;
  for (const id of CROP_ORDER) {
    const c = CROPS[id];
    const r = { x, y: 570, w: 148, h: 92 };
    SEED_RECTS[id] = r;
    const sel = state.selCrop === id;
    ctx.fillStyle = sel ? '#ffe9a8' : '#fff3d6';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    if (sel) {
      ctx.strokeStyle = COLORS.gold; ctx.lineWidth = 3;
      roundRect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 10); ctx.stroke();
    }
    ctx.fillStyle = COLORS.ink;
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText(`${c.emoji} ${c.name}`, r.x + 10, r.y + 24);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = '#6b5a44';
    ctx.fillText(`${c.growDays}h · panen ${c.yield} · jual ${c.price}`, r.x + 10, r.y + 44);
    ctx.fillText(`Benih: ${state.seeds[id] || 0}  ·  beli ${c.seedCost}🪙`, r.x + 10, r.y + 62);
    ctx.fillStyle = state.seeds[id] > 0 ? '#1f9d8a' : '#e63b2e';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(state.seeds[id] > 0 ? 'Siap tanam' : 'Habis — klik beli', r.x + 10, r.y + 82);
    x += 156;
  }
  // Tombol tool.
  const tools = [
    ['plant', '🌱 Tanam (1)'],
    ['water', '💧 Siram (2)'],
    ['harvest', '🧺 Panen (3)'],
  ];
  let tx = 812;
  for (const [tool, label] of tools) {
    const r = { x: tx, y: 570, w: 92, h: 44 };
    TOOL_RECTS[tool] = r;
    ctx.fillStyle = state.tool === tool ? COLORS.gold : '#fff3d6';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10); ctx.fill();
    ctx.fillStyle = COLORS.ink;
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, r.x + r.w / 2, r.y + 28);
    ctx.textAlign = 'left';
    tx += 100;
  }
  // Tombol akhiri hari.
  ctx.fillStyle = '#2f7a3d';
  roundRect(ctx, END_DAY_RECT.x, END_DAY_RECT.y, END_DAY_RECT.w, END_DAY_RECT.h, 10); ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🌙 Akhiri Hari (H)', END_DAY_RECT.x + END_DAY_RECT.w / 2, END_DAY_RECT.y + 29);
  ctx.textAlign = 'left';
  // Baris panen + hint.
  const parts = CROP_ORDER.filter((id) => state.harvest[id] > 0)
    .map((id) => `${CROPS[id].emoji}${state.harvest[id]}`);
  ctx.fillStyle = '#fff8e7';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`🧺 Panen: ${parts.length ? parts.join('  ') : '—'}    ·    Total koin panen: ${fmt(state.totalEarned)}`, 16, 690);
  if (input.touch) {
    ctx.fillStyle = '#ffd94d';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('Ketuk bed = Tanam / Siram / Panen sesuai alat aktif', 812, 690);
  } else {
    ctx.fillStyle = '#cbb98f';
    ctx.font = '13px sans-serif';
    ctx.fillText('Klik bed = aksi alat aktif · 1/2/3 ganti alat · H akhiri hari · M bisu', 812, 690);
  }
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(20,14,6,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const pw = 760, ph = 460, px = (VIEW_W - pw) / 2, py = 120;
  ctx.fillStyle = COLORS.panel;
  roundRect(ctx, px, py, pw, ph, 16); ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge; ctx.lineWidth = 3;
  roundRect(ctx, px, py, pw, ph, 16); ctx.stroke();
  ctx.fillStyle = COLORS.ink;
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText('🌱 KEBUN NUSANTARA', VIEW_W / 2, py + 70);
  ctx.font = '18px sans-serif';
  ctx.fillStyle = '#6b5a44';
  ctx.fillText('Tanam, siram, panen — kebun Indonesia, musim demi musim.', VIEW_W / 2, py + 104);
  ctx.textAlign = 'left';
  ctx.font = '17px sans-serif';
  ctx.fillStyle = COLORS.ink;
  const lines = [
    '🌶️  5 tanaman: Bayam 1 hari · Cabai 2 · Tomat 3 · Jagung 4 · Padi 5.',
    '💧  Tanah basah terbawa ke besok — siram hari ini, tumbuh besok.',
    '🌦️  Musim berganti tiap 5 hari: tanaman musim hasil PANEN x2.',
    '🐛  Hama bisa datang — klik untuk usir sebelum ia makan tanaman.',
    '⚡  Energi 12 aksi/hari. Akhiri hari untuk panen semalam + musim baru.',
  ];
  lines.forEach((l, i) => ctx.fillText(l, px + 48, py + 150 + i * 34));
  ctx.textAlign = 'center';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#2f7a3d';
  ctx.fillText('Klik / Enter / ketuk untuk mulai', VIEW_W / 2, py + 360);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = '#6b5a44';
  ctx.fillText(`Rekor koin panen: ${fmt(state.best)}`, VIEW_W / 2, py + 392);
  ctx.textAlign = 'left';
}

function drawSummary(ctx, state) {
  const s = state.lastSummary;
  if (!s) return;
  ctx.fillStyle = 'rgba(20,14,6,0.6)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const pw = 620, ph = 420, px = (VIEW_W - pw) / 2, py = 140;
  ctx.fillStyle = COLORS.panel;
  roundRect(ctx, px, py, pw, ph, 16); ctx.fill();
  ctx.strokeStyle = COLORS.panelEdge; ctx.lineWidth = 3;
  roundRect(ctx, px, py, pw, ph, 16); ctx.stroke();
  ctx.fillStyle = COLORS.ink;
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(`🌙 HARI ${s.day} SELESAI`, VIEW_W / 2, py + 58);
  ctx.font = '19px sans-serif';
  ctx.textAlign = 'left';
  const rows = [
    [`Panen hari ini`, `${s.harvested} buah  ·  +${fmt(s.earned)} koin`],
    [`Ditanam hari ini`, `${s.planted} bed`],
    [`Hama semalam`, s.pests ? `${s.pests} bed digerogoti` : 'tidak ada'],
    [`Tanaman layu`, s.wilted ? `${s.wilted} bed — siram besok!` : 'tidak ada'],
    [`Musim besok`, `${s.nextSeason} — bonus ${s.nextBonus.join(' & ')} x2`],
    [`Koin sekarang`, `${fmt(state.coins)}  ·  Hari ${state.day}`],
  ];
  rows.forEach(([k, v], i) => {
    const y = py + 104 + i * 36;
    ctx.fillStyle = '#6b5a44';
    ctx.fillText(k, px + 44, y);
    ctx.fillStyle = COLORS.ink;
    ctx.font = 'bold 19px sans-serif';
    ctx.fillText(v, px + 260, y);
    ctx.font = '19px sans-serif';
  });
  ctx.textAlign = 'center';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillStyle = '#2f7a3d';
  ctx.fillText('Klik / Enter / ketuk — Hari Berikutnya', VIEW_W / 2, py + 360);
  ctx.textAlign = 'left';
}

function drawPaused(ctx, input) {
  ctx.fillStyle = 'rgba(20,14,6,0.65)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff8e7';
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText('⏸ JEDA', VIEW_W / 2, 330);
  ctx.font = '20px sans-serif';
  ctx.fillText(input.touch
    ? 'Ketuk di mana saja untuk lanjut'
    : 'Tekan P / Esc untuk lanjut', VIEW_W / 2, 372);
  ctx.textAlign = 'left';
}
