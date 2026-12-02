// effects.js — Kebun Nusantara: partikel + teks melayang.
// Satu job: umpan balik visual seketika untuk tanam/siram/panen/hama.

export function burst(state, x, y, color, n) {
  if (!state.particles) state.particles = [];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 90;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
      life: 0.7 + Math.random() * 0.4, max: 1, color,
      r: 2 + Math.random() * 3.5,
    });
  }
}

export function floatText(state, x, y, text, color, size = 20) {
  if (!state.texts) state.texts = [];
  state.texts.push({ x, y, vy: -52, life: 1.1, max: 1.1, text, color, size });
}

export function updateEffects(state, dt) {
  if (state.particles) {
    for (const p of state.particles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; p.life -= dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0);
  }
  if (state.texts) {
    for (const t of state.texts) { t.y += t.vy * dt; t.life -= dt; }
    state.texts = state.texts.filter((t) => t.life > 0);
  }
  if (state.bannerTimer > 0) state.bannerTimer -= dt;
}

export function drawEffects(ctx, state) {
  if (state.particles) {
    for (const p of state.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  if (state.texts) {
    ctx.textAlign = 'center';
    for (const t of state.texts) {
      ctx.globalAlpha = Math.max(0, t.life / t.max);
      ctx.font = `bold ${t.size}px sans-serif`;
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(43,29,14,0.85)';
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }
}
