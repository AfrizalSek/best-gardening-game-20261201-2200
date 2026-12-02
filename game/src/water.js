// water.js — Kebun Nusantara: air dan tanah.
// Satu job: kelembapan tanah, tetesan siram, dan warna tanah basah vs kering.
// Air yang disiram hari ini terbawa ke besok (lihat world.endDay).

import { COLORS } from './config.js';

// Warna tanah dari kelembapan 0 (kering, pucat) ke 1 (basah, gelap).
export function soilColor(water) {
  const t = Math.max(0, Math.min(1, water));
  const dry = [138, 90, 51], wet = [93, 58, 30];
  const c = dry.map((d, i) => Math.round(d + (wet[i] - d) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

// Garis kelembapan di bawah bed: biru = basah, coklat = kering.
export function drawMoisture(ctx, x, y, w, water) {
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(x, y, w, 6);
  ctx.fillStyle = water > 0.5 ? '#3d9bd6' : water > 0.2 ? '#7fb8d9' : '#c98f3d';
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, water)), 6);
}

// Tetesan air dari watering can ke bed saat animasi siram aktif.
export function drawDroplets(ctx, x, y, t) {
  ctx.fillStyle = '#5cc8f5';
  ctx.strokeStyle = 'rgba(92,200,245,0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const ph = (t * 2.2 + i * 0.37) % 1;
    const dx = (i - 3) * 14 + Math.sin(i * 7) * 6;
    const dy = -70 + ph * 70;
    ctx.beginPath();
    ctx.ellipse(x + dx, y + dy, 3.5, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + dx, y + dy + 6);
    ctx.lineTo(x + dx, y + dy + 14);
    ctx.stroke();
  }
}

// Genangan kecil di tanah yang baru disiram.
export function drawPuddle(ctx, x, y, r, alpha) {
  ctx.fillStyle = `rgba(61,155,214,${alpha})`;
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.32, 0, 0, Math.PI * 2); ctx.fill();
}
