// season.js — Kebun Nusantara: musim dan kalender.
// Satu job: musim berjalan, bonus tanaman musim, dan strip kalender HUD.

import { SEASONS, SEASON_LEN, CROPS } from './config.js';

export function seasonAt(day) {
  const idx = Math.floor((day - 1) / SEASON_LEN) % SEASONS.length;
  return { ...SEASONS[idx], idx };
}
export function nextSeasonAt(day) {
  const idx = (Math.floor((day - 1) / SEASON_LEN) + 1) % SEASONS.length;
  return { ...SEASONS[idx], idx };
}
export function dayInSeason(day) { return ((day - 1) % SEASON_LEN) + 1; }
export function daysLeftInSeason(day) { return SEASON_LEN - dayInSeason(day); }

// Kalender 15 hari ke depan: [{day, season, bonusNames}] untuk strip HUD.
export function calendarStrip(day, n = 15) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const s = seasonAt(day + i);
    out.push({
      day: day + i,
      season: s.name,
      color: s.color,
      bonus: s.bonus.map((id) => CROPS[id].name).join(' & '),
      today: i === 0,
    });
  }
  return out;
}

// Gambar strip kalender: kotak per hari, warna musim, hari ini ditebalkan.
export function drawCalendar(ctx, x, y, day, n = 10) {
  const strip = calendarStrip(day, n);
  const cw = 34, ch = 30;
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  for (let i = 0; i < strip.length; i++) {
    const d = strip[i];
    const bx = x + i * (cw + 4);
    ctx.fillStyle = d.color;
    ctx.globalAlpha = d.today ? 1 : 0.55;
    ctx.fillRect(bx, y, cw, ch);
    ctx.globalAlpha = 1;
    if (d.today) {
      ctx.strokeStyle = '#fff8e7'; ctx.lineWidth = 2.5;
      ctx.strokeRect(bx + 1, y + 1, cw - 2, ch - 2);
    }
    ctx.fillStyle = '#fff';
    ctx.fillText(String(d.day), bx + cw / 2, y + 13);
    ctx.font = '9px sans-serif';
    ctx.fillText(d.season.slice(0, 3), bx + cw / 2, y + 25);
    ctx.font = 'bold 11px sans-serif';
  }
  ctx.textAlign = 'left';
}
