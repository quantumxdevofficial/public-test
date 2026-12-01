// Inside Out: consistent hashing components (hash ring as a circular bus route, stop-servers, key chips, bus,
// mod card, slice wedge, database card). Flat fills, one darker shade, ink outlines on graphics.
import { ctx, C, clamp, lerp, circle, rr } from './lib.js';

const ROAD = '#5A6170', ROAD_D = '#474D5A';

/** point on a ring. deg: canvas degrees (0 = 3 o'clock, grows clockwise) */
export function ringAt(cx, cy, r, deg) {
  const a = deg * Math.PI / 180;
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
}

/** circular road, drawn clockwise from 12 o'clock up to fraction p. w = road width */
export function ringRoad(cx, cy, r, p = 1, w = 70, a = 1) {
  if (p <= 0 || a <= 0) return;
  const a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2 * clamp(p);
  ctx.save(); ctx.globalAlpha = a; ctx.lineCap = p >= 1 ? 'butt' : 'round';
  ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.lineWidth = w + 16; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.lineWidth = w; ctx.strokeStyle = ROAD; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r + w * 0.3, a0, a1); ctx.lineWidth = w * 0.22; ctx.strokeStyle = ROAD_D; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r, a0, a1); ctx.setLineDash([26, 24]); ctx.lineWidth = 8; ctx.strokeStyle = C.white; ctx.stroke();
  ctx.restore();
}

/** a server as a bus stop: small rack with a round coloured stop sign (letter) on a pole above it. s = 1 → ~150 tall rack */
export function stopServer(x, y, s, col, letter, t = 0, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  // rack
  rr(-50, -75, 100, 150, 14); ctx.fillStyle = C.ink; ctx.fill();
  rr(-43, -68, 86, 136, 10); ctx.fillStyle = C.navy; ctx.fill();
  for (let i = 0; i < 3; i++) {
    const uy = -58 + i * 42;
    rr(-34, uy, 68, 32, 6); ctx.fillStyle = C.pants; ctx.fill();
    const on = Math.sin(t * 9 + i * 2.1) > -0.2;
    circle(12, uy + 16, 6, on ? C.yellow : '#6B5A1E'); circle(26, uy + 16, 6, '#5BAE6A');
  }
  // sign
  rr(-5, -150, 10, 80, 5); ctx.fillStyle = C.ink; ctx.fill();
  circle(0, -160, 44, C.ink); circle(0, -160, 36, col);
  ctx.fillStyle = C.white; ctx.font = '900 44px Inter, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(letter, 0, -157);
  ctx.restore();
}

/** a key chip: round tag with a little key glyph, coloured by its owner (col) or white when unassigned. r ≈ radius */
export function keyChip(x, y, r, col = C.white, sc = 1, ring = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  if (ring > 0) { ctx.save(); ctx.globalAlpha = clamp(1 - ring); ctx.beginPath(); ctx.arc(0, 0, r + 10 + ring * 40, 0, Math.PI * 2); ctx.lineWidth = 8; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.restore(); }
  circle(0, 0, r + 7, C.ink); circle(0, 0, r, col);
  const g = col === C.white ? C.ink : C.white;
  // key glyph
  ctx.beginPath(); ctx.arc(-r * 0.28, 0, r * 0.3, 0, Math.PI * 2); ctx.lineWidth = r * 0.14; ctx.strokeStyle = g; ctx.stroke();
  ctx.fillStyle = g; ctx.fillRect(0, -r * 0.07, r * 0.58, r * 0.14); ctx.fillRect(r * 0.38, 0, r * 0.12, r * 0.24);
  ctx.restore();
}

/** flat side-view bus. s = 1 → 300 wide. rot in rad */
export function bus(x, y, s, rot = 0, col = C.yellow) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-158, -88, 316, 156, 30); ctx.fillStyle = C.ink; ctx.fill();
  rr(-150, -80, 300, 140, 24); ctx.fillStyle = col; ctx.fill();
  rr(-150, 30, 300, 30, [0, 0, 24, 24]); ctx.fillStyle = '#E0B32A'; ctx.fill();
  for (let i = 0; i < 4; i++) { rr(-130 + i * 62, -60, 48, 46, 8); ctx.fillStyle = C.sky; ctx.fill(); }
  rr(118, -60, 22, 60, 6); ctx.fillStyle = C.sky; ctx.fill();
  [-90, 90].forEach((wx) => { circle(wx, 64, 30, C.ink); circle(wx, 64, 13, '#9AA1AC'); });
  ctx.restore();
}

/** white equation card, e.g. '17 % 4 = 1'. hi = index of the char run to tint (result) */
export function modCard(x, y, s, left, result, col = C.yellow, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-330, -95, 660, 190, 34); ctx.fillStyle = C.ink; ctx.fill();
  rr(-320, -85, 640, 170, 28); ctx.fillStyle = C.white; ctx.fill();
  ctx.font = '900 96px Inter, system-ui, sans-serif'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const lw = ctx.measureText(left + ' = ').width, rw = ctx.measureText(result).width, x0 = -(lw + rw) / 2;
  ctx.fillStyle = C.ink; ctx.fillText(left + ' = ', x0, 4);
  rr(x0 + lw - 14, -62, rw + 28, 128, 20); ctx.fillStyle = col; ctx.fill();
  ctx.fillStyle = C.ink; ctx.fillText(result, x0 + lw, 4);
  ctx.restore();
}

/** a translucent pie slice of the ring between degrees d0 → d1 (clockwise) */
export function sliceWedge(cx, cy, r, d0, d1, col = C.yellow, a = 0.45) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, r, d0 * Math.PI / 180, d1 * Math.PI / 180); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.restore();
}

/** database card: cylinder icon + name. s = 1 → 420x300 */
export function dbCard(x, y, s, name, col, sc = 1, ringIcon = true) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-210, -150, 420, 300, 34); ctx.fillStyle = C.ink; ctx.fill();
  rr(-200, -140, 400, 280, 28); ctx.fillStyle = C.white; ctx.fill();
  // cylinder
  const cx = ringIcon ? -70 : 0;
  ctx.fillStyle = col; ctx.fillRect(cx - 70, -80, 140, 110);
  ctx.beginPath(); ctx.ellipse(cx, 30, 70, 24, 0, 0, Math.PI); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx, -80, 70, 24, 0, 0, Math.PI * 2); ctx.fillStyle = lighten(col); ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = C.white; ctx.beginPath(); ctx.ellipse(cx, -25, 70, 24, 0, 0.15, Math.PI - 0.15); ctx.stroke();
  if (ringIcon) {
    ctx.beginPath(); ctx.arc(90, -25, 56, 0, Math.PI * 2); ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.stroke();
    [0, 1, 2, 3].forEach((k) => { const a = k * Math.PI / 2 - Math.PI / 4; circle(90 + Math.cos(a) * 56, -25 + Math.sin(a) * 56, 15, ['#3A7BD5', '#F29A3A', C.pink, '#8A63D2'][k]); });
  }
  ctx.fillStyle = C.ink; ctx.font = '900 50px Inter, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(name, 0, 95);
  ctx.restore();
}
function lighten(hex) {
  const n = parseInt(hex.slice(1), 16), f = (v) => Math.round(lerp(v, 255, 0.3));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}
