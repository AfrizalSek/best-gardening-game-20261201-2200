// render.js — Kebun Nusantara: gambar kebun.
// Satu job: langit, rumput, 8 bed, tanaman, petani, hama, air.
// HUD (bar atas/bawah, panel) hidup di hud.js.

import { BEDS, COLORS, VIEW_H, VIEW_W, bedRect } from './config.js';
import { stageOf } from './world.js';
import { drawPlant } from './plants.js';
import { drawDroplets, drawMoisture, drawPuddle, soilColor } from './water.js';
import { drawFarmer } from './player.js';

const STAGE_LABEL = ['Benih', 'Kecambah', 'Tumbuh', 'MATANG'];

export function drawGame(ctx, state) {
  const t = state.time;
  // Langit + matahari + awan.
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, COLORS.sky);
  sky.addColorStop(0.55, COLORS.sky2);
  sky.addColorStop(0.55, COLORS.grass);
  sky.addColorStop(1, COLORS.grass2);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // Matahari
  ctx.fillStyle = '#ffdf6b';
  ctx.beginPath(); ctx.arc(1238, 92, 22, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,223,107,0.35)';
  ctx.beginPath(); ctx.arc(1238, 92, 32, 0, Math.PI * 2); ctx.fill();
  // Awan melayang
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i++) {
    const cx = ((t * 12 + i * 420) % 1400) - 60;
    const cy = 30 + i * 22;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 46, 14, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 30, cy + 4, 34, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rumput: garis-garis halus.
  ctx.strokeStyle = 'rgba(0,0,0,0.08)'; ctx.lineWidth = 2;
  for (let x = 20; x < VIEW_W; x += 46) {
    ctx.beginPath(); ctx.moveTo(x, 540); ctx.lineTo(x + 6, 528); ctx.stroke();
  }

  // 8 bed.
  for (let i = 0; i < state.beds.length; i++) drawBed(ctx, state, i, t);

  // Petani + watering can di samping bed aktif.
  if (state.screen === 'play' || state.screen === 'summary') drawFarmer(ctx, state, t);

  // Tetesan siram.
  if (state.watering) {
    const r = bedRect(state.watering.bed);
    drawDroplets(ctx, r.x + r.w / 2, r.y + 40, 0.9 - state.watering.t);
    drawPuddle(ctx, r.x + r.w / 2, r.y + r.h - 46, 46, 0.5);
  }
}

function drawBed(ctx, state, i, t) {
  const bed = state.beds[i];
  const r = bedRect(i);
  // Bingkai kayu.
  ctx.fillStyle = COLORS.bedWood;
  roundRect(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 12);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  roundRect(ctx, r.x - 6, r.y + r.h - 12, r.w + 12, 8, 4);
  ctx.fill();
  // Tanah (warna ikut kelembapan).
  ctx.fillStyle = soilColor(bed.water);
  roundRect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  // Alur tanah.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2;
  for (let k = 1; k < 4; k++) {
    const y = r.y + (r.h * k) / 4;
    ctx.beginPath(); ctx.moveTo(r.x + 10, y); ctx.lineTo(r.x + r.w - 10, y); ctx.stroke();
  }
  // Tanaman: 3 tanaman per bed (kiri, tengah, kanan).
  if (bed.crop) {
    const stage = stageOf(bed);
    const spots = [r.x + r.w * 0.22, r.x + r.w * 0.5, r.x + r.w * 0.78];
    for (const sx of spots) {
      drawPlant(ctx, bed.crop, stage, sx, r.y + r.h - 34, 1.0, t, stage === 3);
    }
    // Label tahap + nama tanaman.
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,248,231,0.95)';
    ctx.fillText(`${cropName(bed.crop)} — ${STAGE_LABEL[stage]}`, r.x + 12, r.y + 22);
    if (bed.wilt) {
      ctx.fillStyle = '#ffd94d';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('🥀 Layu — siram!', r.x + 12, r.y + 42);
    }
    if (bed.pest) drawPest(ctx, r.x + r.w - 34, r.y + 30, t);
  } else {
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = 'rgba(255,248,231,0.7)';
    ctx.fillText('Bed kosong — pilih benih, lalu klik', r.x + 12, r.y + 22);
  }
  // Bar kelembapan di bawah bed.
  drawMoisture(ctx, r.x, r.y + r.h + 6, r.w, bed.water);
  // Kilau saat baru dikerjakan.
  if (bed.flash > 0) {
    ctx.globalAlpha = Math.min(0.5, bed.flash);
    ctx.fillStyle = '#fff8e7';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function cropName(id) {
  return { bayam: 'Bayam', cabai: 'Cabai', tomat: 'Tomat', jagung: 'Jagung', padi: 'Padi' }[id] || id;
}

// Hama: kumbang hitam dengan kaki, menggigit daun.
function drawPest(ctx, x, y, t) {
  const wob = Math.sin(t * 6) * 3;
  ctx.save();
  ctx.translate(x + wob, y);
  ctx.fillStyle = '#2b1d0e';
  ctx.beginPath(); ctx.ellipse(0, 0, 13, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e63b2e';
  ctx.beginPath(); ctx.arc(-8, -4, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(8, -4, 3, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2b1d0e'; ctx.lineWidth = 2;
  for (let k = -1; k <= 1; k++) {
    ctx.beginPath(); ctx.moveTo(k * 6, 6); ctx.lineTo(k * 8, 14); ctx.stroke();
  }
  ctx.restore();
  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = '#ff6b5e';
  ctx.textAlign = 'left';
  ctx.fillText('🐛 HAMA! Klik untuk usir', x - 108, y + 30);
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
