// Cake components (system design day 28: video streaming). Flat loaf cake that slices into pieces, a knife.
import { ctx, C, TAU, lerp, clamp, rr, circle, ell, line } from './lib.js';

export const CAKE_SPONGE = '#F2C46D', CAKE_SPONGE_D = '#D9A54E', CAKE_JAM = '#E57A8A', CAKE_ICING = '#FFFFFF', CAKE_CHOC = '#7A4A2E';

// one slab of cake w wide x 260 tall, top-left at (x, y): sponge / jam / sponge / icing with drips. cherry on the top if cherry
function slab(x, y, w, o = {}) {
  const h = 260;
  rr(x - 6, y - 6, w + 12, h + 12, 20); ctx.fillStyle = C.ink; ctx.fill();
  ctx.save(); rr(x, y, w, h, 16); ctx.clip();
  ctx.fillStyle = CAKE_SPONGE; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = CAKE_SPONGE_D; ctx.fillRect(x, y + h - 26, w, 26);
  ctx.fillStyle = CAKE_JAM; ctx.fillRect(x, y + 128, w, 30);
  ctx.fillStyle = CAKE_CHOC; ctx.fillRect(x, y, w, 52);
  // icing drips
  ctx.fillStyle = CAKE_CHOC; for (let k = 0; k < w / 46; k++) { const dx = x + 14 + k * 46, dh = 18 + ((k * 37) % 3) * 14; rr(dx, y + 30, 26, 22 + dh, 13); ctx.fill(); }
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x, y + 8, w, 8);
  ctx.restore();
}

/** a loaf cake made of n slices, centred at (x, y) (centre of the body). s = 1 → 640 x 260.
 *  o = { n = 6, sep = 0 (px gap between slices), cuts = 0..1 (dashed cut guides), cherries = true, hi = -1 (slice index to highlight), lift = 0 (raise the hi slice) } */
export function cake(x, y, s, o = {}) {
  if (s <= 0) return;
  const { n = 6, sep = 0, cuts = 0, cherries = true, hi = -1, lift = 0, skip = -1 } = o;
  const w = 640 / n, total = 640 + sep * (n - 1);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 150, total / 2 + 60, 26, 'rgba(26,26,30,0.15)');
  // plate
  rr(-total / 2 - 60, 128, total + 120, 26, 13); ctx.fillStyle = C.ink; ctx.fill(); rr(-total / 2 - 52, 132, total + 104, 16, 8); ctx.fillStyle = '#E2DCD0'; ctx.fill();
  if (sep <= 0.5) {
    slab(-320, -130, 640);
    if (cherries) for (let k = 0; k < n; k++) cherry(-320 + w * (k + 0.5), -140, 0.8);
  } else {
    for (let k = 0; k < n; k++) {
      if (k === skip) continue;
      const sx = -total / 2 + k * (w + sep), up = k === hi ? -lift : 0;
      if (k === hi && lift > 0) { rr(sx - 16, -146 + up, w + 32, 292, 26); ctx.fillStyle = C.yellow; ctx.fill(); }
      slab(sx, -130 + up, w);
      if (cherries) cherry(sx + w / 2, -140 + up, 0.8);
    }
  }
  if (cuts > 0 && sep <= 0.5) {
    ctx.save(); ctx.setLineDash([18, 14]); ctx.globalAlpha = clamp(cuts);
    for (let k = 1; k < n; k++) line([[-320 + k * w, -170], [-320 + k * w, -170 + 300 * clamp(cuts * 1.2 - k * 0.04)]], C.ink, 6);
    ctx.restore();
  }
  ctx.restore();
}

/** one cake slice (front view), centre (x, y). s = 1 → 107 x 260 (one of six) */
export function cakeSlice(x, y, s, rot = 0) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  slab(-54, -130, 107); cherry(0, -140, 0.8);
  ctx.restore();
}

/** a cherry on top. s = 1 → r 26 */
export function cherry(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[0, -18], [10, -46]], '#3F8F52', 6);
  circle(0, 0, 30, C.ink); circle(0, 0, 24, C.red); circle(-8, -8, 7, '#F29AA7');
  ctx.restore();
}

/** a flat kitchen knife, handle at (x, y), blade pointing along rot (0 = right). s = 1 → ~420 long */
export function knife(x, y, s, rot = 0) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-120, -26, 130, 52, 20); ctx.fillStyle = C.ink; ctx.fill(); rr(-112, -18, 114, 36, 14); ctx.fillStyle = '#8A5A3A'; ctx.fill();
  circle(-80, 0, 6, '#E2DCD0'); circle(-36, 0, 6, '#E2DCD0');
  ctx.beginPath(); ctx.moveTo(4, -34); ctx.lineTo(260, -34); ctx.quadraticCurveTo(320, -30, 330, 30); ctx.lineTo(4, 30); ctx.closePath();
  ctx.fillStyle = C.ink; ctx.fill();
  ctx.beginPath(); ctx.moveTo(12, -26); ctx.lineTo(258, -26); ctx.quadraticCurveTo(308, -22, 316, 22); ctx.lineTo(12, 22); ctx.closePath();
  ctx.fillStyle = '#DCE3EA'; ctx.fill();
  ctx.fillStyle = '#FFFFFF'; ctx.fillRect(20, -20, 230, 8);
  ctx.restore();
}
