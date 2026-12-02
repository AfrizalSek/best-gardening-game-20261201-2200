// input.js — Kebun Nusantara: keyboard + mouse + sentuh.
// Satu job: baca perangkat, paparkan state. Tanpa logika game.
// Tap bed = aksi sesuai tool aktif. Tombol tool di bar bawah bisa diklik
// mouse maupun disentuh; hint sentuh hanya muncul di perangkat sentuh.

import { VIEW_H, VIEW_W } from './config.js';

const IS_TOUCH = ('ontouchstart' in window)
  || navigator.maxTouchPoints > 0
  || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

export function createInput(canvas) {
  const input = {
    keys: new Set(),
    pressed: new Set(),
    mouse: { x: VIEW_W / 2, y: VIEW_H / 2, down: false },
    touch: IS_TOUCH,
    click: null, // {x, y} arena sekali per klik/tap, dikonsumsi main.js
  };

  function toArena(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / VIEW_W, rect.height / VIEW_H);
    const cw = VIEW_W * scale, ch = VIEW_H * scale;
    const ox = rect.left + (rect.width - cw) / 2;
    const oy = rect.top + (rect.height - ch) / 2;
    return {
      x: ((clientX - ox) / cw) * VIEW_W,
      y: ((clientY - oy) / ch) * VIEW_H,
    };
  }

  window.addEventListener('keydown', (ev) => {
    if (ev.repeat) return;
    input.keys.add(ev.code);
    input.pressed.add(ev.code);
    if (ev.code === 'Space') ev.preventDefault();
  });
  window.addEventListener('keyup', (ev) => input.keys.delete(ev.code));
  window.addEventListener('blur', () => {
    input.keys.clear();
    input.mouse.down = false;
  });

  canvas.addEventListener('mousemove', (ev) => {
    const p = toArena(ev.clientX, ev.clientY);
    input.mouse.x = p.x; input.mouse.y = p.y;
  });
  canvas.addEventListener('mousedown', (ev) => {
    const p = toArena(ev.clientX, ev.clientY);
    input.mouse.x = p.x; input.mouse.y = p.y;
    input.mouse.down = true;
    input.click = p;
  });
  window.addEventListener('mouseup', () => { input.mouse.down = false; });

  // Sentuh: tap = klik (tanam/siram/panen di bed, tombol di bar bawah).
  canvas.addEventListener('touchstart', (ev) => {
    ev.preventDefault();
    const t = ev.changedTouches[0];
    const p = toArena(t.clientX, t.clientY);
    input.mouse.x = p.x; input.mouse.y = p.y;
    input.mouse.down = true;
    input.click = p;
  }, { passive: false });
  canvas.addEventListener('touchend', (ev) => {
    ev.preventDefault();
    input.mouse.down = false;
  }, { passive: false });
  canvas.addEventListener('touchmove', (ev) => {
    ev.preventDefault();
    const t = ev.changedTouches[0];
    const p = toArena(t.clientX, t.clientY);
    input.mouse.x = p.x; input.mouse.y = p.y;
  }, { passive: false });

  return input;
}

export function wasPressed(input, code) {
  return input.pressed.has(code);
}
export function endFrame(input) {
  input.pressed.clear();
  input.click = null;
}
