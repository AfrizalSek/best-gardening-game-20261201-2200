// player.js — Kebun Nusantara: petani dan alatnya.
// Satu job: posisi petani di kebun + gambar petani memegang watering can.
// Petani berdiri di samping bed yang terakhir dikerjakan.

import { bedRect } from './config.js';

// Gambar petani kecil (topi caping, baju lurik) di kiri bed target,
// memegang watering can yang diarahkan ke bed.
export function drawFarmer(ctx, state, t) {
  const r = bedRect(state.farmerBed);
  const x = r.x - 6;
  const y = r.y + r.h - 14;
  const bob = Math.sin(t * 2) * 1.5;
  ctx.save();
  ctx.translate(x, y + bob);
  // Kaki
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(-8, -26, 7, 26);
  ctx.fillRect(2, -26, 7, 26);
  // Baju lurik hijau
  ctx.fillStyle = '#2f7a3d';
  ctx.beginPath();
  ctx.moveTo(-13, -26); ctx.lineTo(13, -26); ctx.lineTo(10, -58); ctx.lineTo(-10, -58);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#f2d06b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-11, -44); ctx.lineTo(11, -44); ctx.stroke();
  // Kepala + caping
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath(); ctx.arc(0, -66, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9b64a';
  ctx.beginPath(); ctx.moveTo(-18, -70); ctx.lineTo(18, -70); ctx.lineTo(0, -84); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b8933a';
  ctx.beginPath(); ctx.arc(0, -70, 3, 0, Math.PI * 2); ctx.fill();
  // Lengan memegang watering can ke arah bed
  ctx.strokeStyle = '#2f7a3d'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(8, -54); ctx.lineTo(26, -46); ctx.stroke();
  drawCan(ctx, 34, -52, state.tool === 'water');
  ctx.restore();
}

// Watering can hijau, moncong ke kanan (ke arah bed).
export function drawCan(ctx, x, y, active) {
  ctx.save();
  ctx.translate(x, y);
  if (active) ctx.rotate(-0.12);
  ctx.fillStyle = '#1f9d8a';
  ctx.beginPath(); ctx.ellipse(0, 0, 14, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#157a6c';
  ctx.fillRect(-4, -12, 8, 6); // gagang atas
  ctx.strokeStyle = '#1f9d8a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(12, -2); ctx.lineTo(26, -10); ctx.stroke();
  ctx.fillStyle = '#7fd4c4';
  ctx.beginPath(); ctx.arc(28, -11, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}
