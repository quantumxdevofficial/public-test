// "Why does restarting fix almost everything?" components. Same flat look: flat fills, one darker shade, ink outlines.
import { ctx, C, TAU, lerp, clamp, rr, circle, ell, line } from './lib.js';

export const MEM_COLS = ['#3A7BD5', '#5BAE6A', '#F29A3A', '#B07CD8'];

/** RAM chip seen from above: a green board with a grid of memory blocks (cols x rows).
 *  cell(i) → null (empty) or { col, a (0..1 pop), leak (0..1 red outline flash) }. s = 1 → 760 x 520. */
export function memGrid(x, y, s, cell = () => null, cols = 6, rows = 4, sc = 1) {
  if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-380, -250, 760, 520, 34); ctx.fillStyle = '#2F7A4A'; ctx.fill();
  rr(-380, -260, 760, 520, 34); ctx.fillStyle = '#3E9460'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  for (let k = 0; k < 14; k++) { rr(-330 + k * 48, 248, 26, 34, 6); ctx.fillStyle = C.yellow; ctx.fill(); }
  const cw = 108, ch = 104, gx = -(cols * cw) / 2, gy = -(rows * ch) / 2 - 10;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = r * cols + c, cx = gx + c * cw + cw / 2, cy = gy + r * ch + ch / 2;
    rr(cx - 46, cy - 44, 92, 88, 16); ctx.fillStyle = '#2A6B42'; ctx.fill();
    const v = cell(i); if (!v || (v.a ?? 1) <= 0) continue;
    const a = clamp(v.a ?? 1);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(a, a);
    rr(-46, -44, 92, 88, 16); ctx.fillStyle = v.col; ctx.fill();
    rr(-46, -44, 92, 26, [16, 16, 0, 0]); ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fill();
    if (v.leak > 0) { ctx.globalAlpha = clamp(v.leak); rr(-46, -44, 92, 88, 16); ctx.lineWidth = 12; ctx.strokeStyle = C.red; ctx.stroke(); }
    ctx.restore();
  }
  ctx.restore();
}

/** a falling red drip (memory leaking). p 0..1 travel */
export function drip(x, y, s, p) {
  if (p <= 0 || p >= 1) return;
  ctx.save(); ctx.translate(x, y + p * 260 * s); ctx.scale(s, s); ctx.globalAlpha = 1 - p * 0.6;
  ctx.beginPath(); ctx.moveTo(0, -38); ctx.bezierCurveTo(22, -6, 26, 10, 0, 22); ctx.bezierCurveTo(-26, 10, -22, -6, 0, -38); ctx.fillStyle = C.red; ctx.fill();
  ell(-7, 2, 6, 9, '#F07C88', -0.3);
  ctx.restore();
}

/** hourglass. spin = rotation (rad), sand 0..1 (how much fell) */
export function hourglass(x, y, s, spin = 0, sand = 0.5) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(spin); ctx.scale(s, s);
  rr(-90, -130, 180, 22, 10); ctx.fillStyle = '#A85C38'; ctx.fill(); rr(-90, 108, 180, 22, 10); ctx.fill();
  const glass = () => { ctx.beginPath(); ctx.moveTo(-70, -108); ctx.lineTo(70, -108); ctx.lineTo(10, 0); ctx.lineTo(70, 108); ctx.lineTo(-70, 108); ctx.lineTo(-10, 0); ctx.closePath(); };
  glass(); ctx.fillStyle = '#DCEEF6'; ctx.fill();
  ctx.save(); glass(); ctx.clip(); ctx.fillStyle = C.yellow;
  ctx.fillRect(-80, lerp(-60, -2, sand), 160, 120); ctx.fillRect(-80, lerp(108, 30, sand), 160, 120);
  ctx.restore();
  glass(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.restore();
}

/** a stuck task card: title, hourglass, progress bar frozen at p. s = 1 → 560 x 300 */
export function taskCard(x, y, s, title = 'Task', p = 0.4, t = 0, stuck = 0) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-280, -150, 560, 300, 36); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = stuck > 0.5 ? C.red : C.ink; ctx.stroke();
  hourglass(-180, 0, 0.55, Math.sin(t * 3) * 0.3, (t * 0.4) % 1);
  ctx.fillStyle = C.ink; ctx.font = '900 54px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(title, -90, -50);
  ctx.font = '800 38px Inter'; ctx.fillStyle = '#6E7A8C'; ctx.fillText('waiting' + '.'.repeat(1 + Math.floor(t * 3) % 3), -90, 4);
  rr(-90, 52, 320, 34, 17); ctx.fillStyle = '#E4DCCB'; ctx.fill();
  rr(-90, 52, 320 * clamp(p), 34, 17); ctx.fillStyle = stuck > 0.5 ? C.red : '#3A7BD5'; ctx.fill();
  ctx.restore();
}

/** frost over a phone screen (call inside a phone() screen fn). a 0..1 */
export function frost(a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = 0.75 * a; ctx.fillStyle = '#CFEFF8'; ctx.fillRect(-166, -350, 332, 700);
  ctx.globalAlpha = a; ctx.strokeStyle = C.white; ctx.lineWidth = 7; ctx.lineCap = 'round';
  for (const [cx, cy, r] of [[-90, -230, 60], [80, -40, 80], [-60, 190, 70], [100, 250, 46]]) {
    for (let k = 0; k < 6; k++) { const an = k / 6 * TAU; line([[cx, cy], [cx + Math.cos(an) * r, cy + Math.sin(an) * r]], C.white, 7); }
  }
  ctx.restore();
}

/** a black square power generator box with a lightning bolt. on 0..1 (1 = yellow bolt, 0 = grey + red light) */
export function generator(x, y, s, on = 1, t = 0) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-110, -100, 220, 210, 26); ctx.fillStyle = '#2A3142'; ctx.fill();
  rr(-110, -110, 220, 210, 26); ctx.fillStyle = '#3B4458'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  for (let k = 0; k < 3; k++) { rr(-80, 40 + k * 16, 160, 8, 4); ctx.fillStyle = '#2A3142'; ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(14, -88); ctx.lineTo(-40, -6); ctx.lineTo(0, -6); ctx.lineTo(-14, 30); ctx.lineTo(44, -34); ctx.lineTo(4, -34); ctx.closePath();
  ctx.fillStyle = on > 0.5 ? C.yellow : '#6E7A8C'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
  circle(78, -78, 13, on > 0.5 ? '#5BAE6A' : C.red);
  ctx.restore();
}

/** digital counter box (like an odometer). text = digits; red = overflow look */
export function overflowCounter(x, y, s, text, red = 0, label = 'COUNTER') {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-360, -140, 720, 280, 36); ctx.fillStyle = C.ink; ctx.fill();
  rr(-330, -80, 660, 190, 22); ctx.fillStyle = red > 0.5 ? '#3A0F14' : '#11202E'; ctx.fill();
  ctx.fillStyle = '#9AA1AE'; ctx.font = '900 40px Inter'; ctx.letterSpacing = '6px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, -108);
  ctx.letterSpacing = '0px'; ctx.font = '900 128px "Courier New", monospace'; ctx.fillStyle = red > 0.5 ? C.red : '#5BE39A'; ctx.fillText(text, 0, 18);
  ctx.restore();
}
