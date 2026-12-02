// plants.js — Kebun Nusantara: gambar tanaman per tahap.
// Satu job: tiap tanaman dikenali di tiap tahap (benih, kecambah, tumbuh,
// matang). Bentuk + warna beda per tanaman, bukan sekadar angka.

import { CROPS } from './config.js';

// Gambar satu tanaman, titik jangkar di tengah bed (x, y = alas tanaman).
// s = skala, t = waktu (animasi goyang), sparkle = matang berkilau.
export function drawPlant(ctx, cropId, stage, x, y, s, t, sparkle) {
  const crop = CROPS[cropId];
  if (!crop || stage < 0) return;
  ctx.save();
  ctx.translate(x, y);
  const sway = Math.sin(t * 1.6 + x * 0.05) * 0.06;
  ctx.rotate(sway);
  if (stage === 0) {
    // Benih: gundukan tanah kecil + 3 titik benih.
    ctx.fillStyle = '#6b4423';
    ctx.beginPath(); ctx.ellipse(0, 0, 16 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.color;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath(); ctx.arc(dx * s, -3 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage === 1) {
    // Kecambah: dua daun muda.
    ctx.strokeStyle = '#3f8f4f'; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -14 * s); ctx.stroke();
    ctx.fillStyle = '#69c86a';
    leaf(ctx, -9 * s, -16 * s, 11 * s, -0.7);
    leaf(ctx, 9 * s, -16 * s, 11 * s, 0.7);
  } else if (stage === 2) {
    // Tumbuh: rimbun, bentuk khas per tanaman, belum berbuah.
    drawFoliage(ctx, cropId, s, 1);
  } else {
    // Matang: rimbun + buah besar, kilau bila sparkle.
    drawFoliage(ctx, cropId, s, 1.15);
    drawFruit(ctx, cropId, s);
    if (sparkle) {
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      const tw = 0.5 + 0.5 * Math.sin(t * 4 + x);
      ctx.globalAlpha = 0.35 + 0.45 * tw;
      star(ctx, -26 * s, -46 * s, 6 * s);
      star(ctx, 24 * s, -58 * s, 5 * s);
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();
}

function leaf(ctx, x, y, r, tilt) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.45, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawFoliage(ctx, cropId, s, k) {
  const c = CROPS[cropId];
  ctx.fillStyle = c.color;
  ctx.strokeStyle = '#2f7a3d'; ctx.lineWidth = 2 * s;
  if (cropId === 'bayam') {
    // Bayam: roset daun lebar rendah.
    for (const [dx, dy, r] of [[-20, -8, 15], [20, -8, 15], [0, -18, 17], [-10, -20, 13], [10, -20, 13]]) {
      ctx.beginPath(); ctx.ellipse(dx * s * k, dy * s * k, r * s * k, r * 0.6 * s * k, 0, 0, Math.PI * 2); ctx.fill();
    }
  } else if (cropId === 'cabai') {
    // Cabai: semak tegak, daun lancip.
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34 * s * k); ctx.stroke();
    for (const [dx, dy] of [[-18, -22], [18, -22], [-12, -34], [12, -34], [0, -42]]) {
      leaf(ctx, dx * s * k, dy * s * k, 12 * s * k, dx > 0 ? 0.6 : -0.6);
    }
  } else if (cropId === 'tomat') {
    // Tomat: rimbun bulat dengan sulur.
    for (const [dx, dy, r] of [[-16, -16, 14], [16, -16, 14], [0, -30, 16], [-8, -36, 12], [10, -36, 12]]) {
      ctx.beginPath(); ctx.arc(dx * s * k, dy * s * k, r * s * k, 0, Math.PI * 2); ctx.fill();
    }
  } else if (cropId === 'jagung') {
    // Jagung: batang tinggi + daun panjang menjuntai.
    ctx.strokeStyle = '#3f8f4f'; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -52 * s * k); ctx.stroke();
    ctx.fillStyle = c.color;
    leaf(ctx, -16 * s * k, -26 * s * k, 18 * s * k, -0.9);
    leaf(ctx, 16 * s * k, -38 * s * k, 18 * s * k, 0.9);
    leaf(ctx, -14 * s * k, -46 * s * k, 14 * s * k, -0.6);
  } else { // padi
    // Padi: rumpun malai menjuntai keemasan.
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2.5 * s;
    for (const dx of [-16, -8, 0, 8, 16]) {
      ctx.beginPath(); ctx.moveTo(dx * s * 0.4, 0);
      ctx.quadraticCurveTo(dx * s, -26 * s * k, dx * s * 1.2, -44 * s * k); ctx.stroke();
      ctx.fillStyle = c.fruit;
      ctx.beginPath(); ctx.ellipse(dx * s * 1.2, -46 * s * k, 4 * s * k, 8 * s * k, dx * 0.02, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawFruit(ctx, cropId, s) {
  const c = CROPS[cropId];
  ctx.fillStyle = c.fruit;
  if (cropId === 'bayam') return; // bayam matang = daunnya sendiri yang besar
  if (cropId === 'cabai') {
    for (const [dx, dy] of [[-14, -18], [10, -26], [0, -12]]) {
      ctx.save(); ctx.translate(dx * s, dy * s); ctx.rotate(0.5);
      ctx.beginPath(); ctx.ellipse(0, 0, 4 * s, 10 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  } else if (cropId === 'tomat') {
    for (const [dx, dy, r] of [[-14, -16, 8], [12, -24, 9], [2, -34, 8]]) {
      ctx.beginPath(); ctx.arc(dx * s, dy * s, r * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2f7a3d';
      ctx.beginPath(); ctx.arc(dx * s, (dy - r + 2) * s, 3 * s, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c.fruit;
    }
  } else if (cropId === 'jagung') {
    ctx.fillStyle = c.fruit;
    ctx.beginPath(); ctx.ellipse(6 * s, -34 * s, 8 * s, 16 * s, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 1.5 * s;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(0, (-26 - i * 6) * s); ctx.lineTo(12 * s, (-26 - i * 6) * s); ctx.stroke();
    }
  } else { // padi matang: malai penuh
    ctx.fillStyle = c.fruit;
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath(); ctx.ellipse(dx * s, -48 * s, 5 * s, 10 * s, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function star(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    ctx.lineTo(x + Math.cos(a + 0.4) * r * 0.35, y + Math.sin(a + 0.4) * r * 0.35);
  }
  ctx.closePath(); ctx.fill();
}
