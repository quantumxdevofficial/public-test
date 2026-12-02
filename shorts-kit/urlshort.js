// (25/30) URL shortener components. Flat Inside Out look: flat fills, one darker shade, ink outlines on graphics.
// coat (hanging coat on a hanger), coatTicket (numbered cloakroom ticket), coatRoom (counter + rail of coats),
// codeSlots (row of 7 character tiles), urlTable (CODE → LONG LINK table), cacheCard (fast memory box with a bolt),
// linkBar (white address pill with a link icon, text can be typed on).
import { ctx, C, lerp, clamp, rr, circle, line } from './lib.js';

const GREEN = '#5BAE6A', WOOD = '#C8915A', WOOD_D = '#A8743F', PAPER = '#FFF6DF';
const T = (txt, x, y, size, col, align = 'center', weight = 900) => {
  ctx.font = `${weight} ${size}px Inter`; ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y);
};
const shade = (hex, k = 0.8) => { const n = parseInt(hex.slice(1), 16); const f = (v) => Math.round(clamp(v * k, 0, 255)); return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`; };

/** a coat on a hanger. s = 1 → ~300 wide x 430 tall, origin = hanger hook top. col = coat colour */
export function coat(x, y, s, col = C.red, rot = 0, sc = 1) {
  if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  // hook + hanger bar
  ctx.beginPath(); ctx.arc(0, 18, 16, Math.PI, Math.PI * 2.3); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  line([[0, 30], [-120, 80], [120, 80], [0, 30]], C.ink, 8);
  // body
  ctx.beginPath(); ctx.moveTo(-60, 60); ctx.lineTo(-140, 90); ctx.lineTo(-150, 430); ctx.lineTo(150, 430); ctx.lineTo(140, 90); ctx.lineTo(60, 60); ctx.closePath();
  ctx.fillStyle = col; ctx.fill();
  ctx.beginPath(); ctx.moveTo(40, 64); ctx.lineTo(140, 90); ctx.lineTo(150, 430); ctx.lineTo(90, 430); ctx.closePath(); ctx.fillStyle = shade(col, 0.82); ctx.fill();
  // collar + lapels
  ctx.beginPath(); ctx.moveTo(-60, 60); ctx.lineTo(0, 200); ctx.lineTo(60, 60); ctx.lineTo(30, 56); ctx.lineTo(0, 120); ctx.lineTo(-30, 56); ctx.closePath(); ctx.fillStyle = shade(col, 0.68); ctx.fill();
  line([[0, 200], [0, 430]], shade(col, 0.6), 6);
  for (const by of [250, 320, 390]) circle(-22, by, 10, C.ink);
  rr(-120, 300, 70, 14, 7); ctx.fillStyle = shade(col, 0.68); ctx.fill();
  ctx.restore();
}

/** cloakroom ticket. s = 1 → 220 x 300, origin = centre. num = big number/text */
export function coatTicket(x, y, s, num = '42', rot = 0, sc = 1, col = C.yellow) {
  if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  ctx.beginPath(); ctx.moveTo(-110, -150); ctx.lineTo(110, -150); ctx.lineTo(110, -20); ctx.arc(110, 0, 20, -Math.PI / 2, Math.PI / 2, true);
  ctx.lineTo(110, 150); ctx.lineTo(-110, 150); ctx.lineTo(-110, 20); ctx.arc(-110, 0, 20, Math.PI / 2, -Math.PI / 2, true); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  circle(0, -112, 14, C.ink);
  ctx.setLineDash([12, 10]); line([[-88, 0], [88, 0]], C.ink, 4); ctx.setLineDash([]);
  T('NO.', 0, -60, 34, C.ink); T(num, 0, 74, num.length > 4 ? 42 : 96, C.ink);
  ctx.restore();
}

/** coat-check room: rail with hanging coats behind a wooden counter. origin = counter top centre. s = 1 → 900 wide.
 *  coats = array of colours (null = empty hook). Returns nothing. */
export function coatRoom(x, y, s, t = 0, coats = [C.red, '#3A7BD5', GREEN, '#8A63D2', '#F29A3A']) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-470, -620, 940, 640, 30); ctx.fillStyle = '#E9E1D0'; ctx.fill();
  line([[-430, -560], [430, -560]], '#7A8494', 18);
  const n = coats.length, gap = 820 / Math.max(1, n - 1);
  coats.forEach((c, i) => { if (c) coat(-410 + i * gap, -575, 0.62, c, Math.sin(t * 1.6 + i) * 0.03); });
  rr(-500, 0, 1000, 60, 14); ctx.fillStyle = WOOD; ctx.fill();
  rr(-480, 60, 960, 300, 8); ctx.fillStyle = WOOD_D; ctx.fill();
  for (const px of [-300, 0, 300]) { rr(px - 110, 100, 220, 220, 12); ctx.fillStyle = WOOD; ctx.fill(); }
  ctx.restore();
}

/** a row of n character tiles. chars = string; shown = how many visible (fractional pops the next); hi = index glowing yellow (-1) */
export function codeSlots(x, y, s, chars, shown = 99, hi = -1, sc = 1, tile = 108) {
  if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  const n = chars.length, g = tile + 16, x0 = -((n - 1) * g) / 2;
  for (let i = 0; i < n; i++) {
    const k = clamp(shown - i); const px = x0 + i * g;
    rr(px - tile / 2, -tile * 0.65, tile, tile * 1.3, 18); ctx.fillStyle = i === hi ? C.yellow : C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    if (k > 0) { ctx.save(); ctx.translate(px, 4); ctx.scale(lerp(0.3, 1, k), lerp(0.3, 1, k)); ctx.globalAlpha = k; T(chars[i], 0, 0, tile * 0.72, C.ink); ctx.restore(); }
  }
  ctx.restore();
}

/** database table: CODE → LONG LINK. rows = [[code, link, hi]]; hi 0..1 glows the row yellow. s = 1 → 820 wide */
export function urlTable(x, y, s, rows, shown = 99, sc = 1, head = ['CODE', 'LONG LINK']) {
  if (s * sc <= 0) return;
  const h = 84 + rows.length * 92;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-410, 0, 820, h, 26); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-410, 0, 820, 84, [26, 26, 0, 0]); ctx.fillStyle = C.ink; ctx.fill();
  T(head[0], -370, 44, 32, C.white, 'left'); T(head[1], -120, 44, 32, C.white, 'left');
  line([[-140, 84], [-140, h - 8]], '#D8D2C4', 5);
  rows.forEach(([k, v, hi], i) => {
    if (i >= shown) return;
    const ry = 84 + i * 92;
    if (hi) { rr(-398, ry + 8, 796, 76, 14); ctx.fillStyle = C.yellow; ctx.globalAlpha = clamp(hi); ctx.fill(); ctx.globalAlpha = 1; }
    T(k, -370, ry + 48, 40, C.ink, 'left'); T(v, -120, ry + 48, 30, '#4A4A55', 'left', 800);
  });
  ctx.restore();
}

/** cache box: a small fast shelf with a lightning bolt. s = 1 → 360 x 260, origin = centre. glow 0..1 = yellow ring */
export function cacheCard(x, y, s, glow = 0, sc = 1, label = 'CACHE') {
  if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  if (glow > 0) { rr(-200, -150, 400, 300, 46); ctx.fillStyle = C.yellow; ctx.globalAlpha = 0.6 * clamp(glow); ctx.fill(); ctx.globalAlpha = 1; }
  rr(-180, -130, 360, 260, 34); ctx.fillStyle = C.ink; ctx.fill();
  rr(-170, -120, 340, 240, 28); ctx.fillStyle = C.white; ctx.fill();
  ctx.beginPath(); ctx.moveTo(20, -100); ctx.lineTo(-60, 10); ctx.lineTo(-5, 10); ctx.lineTo(-25, 80); ctx.lineTo(60, -25); ctx.lineTo(5, -25); ctx.closePath();
  ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke();
  T(label, 0, 100, 34, C.ink);
  ctx.restore();
}

/** white address bar with a chain-link icon. size = font px; chars = how many characters typed (fractional ok) */
export function linkBar(text, x, y, size = 40, sc = 1, chars = 1e9, bg = C.white, fg = C.ink) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.font = `800 ${size}px Inter`;
  const w = ctx.measureText(text).width + size * 2.6, h = size * 1.9;
  rr(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  // link icon: two rounded links
  ctx.save(); ctx.translate(-w / 2 + size * 1.05, 0); ctx.rotate(-0.7); ctx.lineWidth = size * 0.16; ctx.strokeStyle = C.shirt;
  rr(-size * 0.55, -size * 0.2, size * 0.6, size * 0.4, size * 0.2); ctx.stroke(); rr(-size * 0.05, -size * 0.2, size * 0.6, size * 0.4, size * 0.2); ctx.stroke(); ctx.restore();
  ctx.fillStyle = fg; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(text.slice(0, Math.max(0, Math.floor(chars))), -w / 2 + size * 1.85, size * 0.04);
  ctx.restore();
}
