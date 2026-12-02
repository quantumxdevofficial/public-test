// JPEG compression components (photo scene, pixelation, 8x8 blocks, DCT patterns, chroma vs luma, meme), Inside Out flat look.
import { ctx, setCtx, C, clamp, lerp, rr, circle, ell, line, TAU } from './lib.js';

const GRASS = '#5BAE6A', GRASS_D = '#4A9558', HILL = '#7CC47F', MTN = '#8E9AB8', MTN_D = '#76829F', SNOW = '#FFFFFF';
const ROOF = '#D62839', WALL = '#F2E3C6', TRUNK = '#8A5A3B', FLOWER = ['#FFD43B', '#E57A8A', '#FFFFFF'];
const MONO = '"DejaVu Sans Mono", monospace';

function txt(s, x, y, size, col = C.ink, align = 'center', font = 'Inter', w = 900) {
  ctx.font = `${w} ${size}px ${font}`; ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}

/** the "photo": a sunny landscape drawn in a w x h box from (0,0). Fine detail = grass blades, flowers, roof tiles, leaves */
export function sceneDraw(w, h, t = 0) {
  ctx.save(); ctx.scale(w / 600, h / 450);
  ctx.fillStyle = C.sky; ctx.fillRect(0, 0, 600, 450);
  circle(480, 90, 48, C.yellow);
  // clouds
  for (const [cx, cy, s] of [[150, 80, 1], [330, 55, 0.7]]) { ell(cx, cy, 60 * s, 24 * s, C.white); ell(cx - 30 * s, cy - 12 * s, 34 * s, 24 * s, C.white); ell(cx + 26 * s, cy - 14 * s, 30 * s, 22 * s, C.white); }
  // mountains
  ctx.beginPath(); ctx.moveTo(-10, 270); ctx.lineTo(170, 110); ctx.lineTo(300, 230); ctx.lineTo(400, 140); ctx.lineTo(610, 290); ctx.lineTo(610, 450); ctx.lineTo(-10, 450); ctx.closePath(); ctx.fillStyle = MTN; ctx.fill();
  ctx.beginPath(); ctx.moveTo(170, 110); ctx.lineTo(300, 230); ctx.lineTo(240, 260); ctx.closePath(); ctx.fillStyle = MTN_D; ctx.fill();
  ctx.beginPath(); ctx.moveTo(170, 110); ctx.lineTo(205, 141); ctx.lineTo(185, 150); ctx.lineTo(165, 140); ctx.lineTo(140, 137); ctx.closePath(); ctx.fillStyle = SNOW; ctx.fill();
  ctx.beginPath(); ctx.moveTo(400, 140); ctx.lineTo(432, 163); ctx.lineTo(410, 170); ctx.lineTo(382, 153); ctx.closePath(); ctx.fill();
  // hills
  ctx.beginPath(); ctx.moveTo(-10, 330); ctx.quadraticCurveTo(160, 240, 330, 310); ctx.quadraticCurveTo(470, 250, 610, 300); ctx.lineTo(610, 450); ctx.lineTo(-10, 450); ctx.closePath(); ctx.fillStyle = HILL; ctx.fill();
  ctx.fillStyle = GRASS; ctx.fillRect(-10, 360, 620, 100);
  // grass blades (fine detail)
  ctx.strokeStyle = GRASS_D; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
  for (let i = 0; i < 70; i++) { const gx = (i * 37) % 600 + 4, gy = 375 + ((i * 53) % 70); ctx.moveTo(gx, gy); ctx.lineTo(gx + 4, gy - 12); }
  ctx.stroke();
  for (let i = 0; i < 26; i++) circle((i * 71 + 13) % 590 + 5, 384 + ((i * 29) % 60), 5, FLOWER[i % 3]);
  // house
  ctx.fillStyle = WALL; ctx.fillRect(90, 300, 120, 90);
  ctx.beginPath(); ctx.moveTo(78, 305); ctx.lineTo(150, 248); ctx.lineTo(222, 305); ctx.closePath(); ctx.fillStyle = ROOF; ctx.fill();
  ctx.strokeStyle = '#A81E2C'; ctx.lineWidth = 2; ctx.beginPath(); for (let k = 0; k < 5; k++) { ctx.moveTo(98 + k * 26, 300); ctx.lineTo(150, 252 + k * 2); } ctx.stroke();
  ctx.fillStyle = C.shirt; ctx.fillRect(110, 322, 28, 26); ctx.fillStyle = TRUNK; ctx.fillRect(160, 336, 28, 54);
  // tree
  ctx.fillStyle = TRUNK; ctx.fillRect(452, 300, 22, 80);
  circle(463, 280, 52, GRASS_D); circle(440, 262, 36, GRASS); circle(488, 258, 32, GRASS);
  for (let i = 0; i < 14; i++) circle(430 + (i * 23) % 70, 240 + (i * 17) % 70, 4, HILL);
  ctx.restore();
}

/** simple flat cat meme picture in a w x h box from (0,0), with top/bottom meme text */
export function memeDraw(w, h, top = 'ME ON', bot = 'MONDAY') {
  ctx.save(); ctx.scale(w / 500, h / 500);
  ctx.fillStyle = '#8FC9E0'; ctx.fillRect(0, 0, 500, 500);
  ctx.fillStyle = '#E4DCCB'; ctx.fillRect(0, 380, 500, 120);
  const fur = '#F0A04B', furD = '#D9843A';
  ell(250, 420, 130, 80, fur);
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(250 + sd * 120, 210); ctx.lineTo(250 + sd * 140, 110); ctx.lineTo(250 + sd * 50, 170); ctx.closePath(); ctx.fillStyle = furD; ctx.fill(); }
  ell(250, 260, 140, 115, fur);
  for (const k of [-1, 0, 1]) { ctx.save(); ctx.translate(250 + k * 34, 160); ctx.rotate(k * 0.2); rr(-6, 0, 12, 40, 6); ctx.fillStyle = furD; ctx.fill(); ctx.restore(); }
  for (const sd of [-1, 1]) { ell(250 + sd * 52, 245, 26, 32, C.white); circle(250 + sd * 52, 250, 15, C.ink); circle(250 + sd * 52 - 5, 243, 5, C.white); }
  ctx.beginPath(); ctx.moveTo(238, 288); ctx.lineTo(262, 288); ctx.lineTo(250, 302); ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill();
  ell(250, 322, 20, 12, C.mouth);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath();
  for (const sd of [-1, 1]) for (const dy of [-8, 8]) { ctx.moveTo(250 + sd * 70, 300 + dy); ctx.lineTo(250 + sd * 150, 292 + dy * 2); }
  ctx.stroke();
  ctx.font = '900 64px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = C.ink;
  ctx.strokeText(top, 250, 56); ctx.fillStyle = C.white; ctx.fillText(top, 250, 56);
  ctx.strokeText(bot, 250, 452); ctx.fillText(bot, 250, 452);
  ctx.restore();
}

// offscreen canvases, cached by size
const OFF = new Map();
function off(key, w, h) {
  let c = OFF.get(key);
  if (!c || c.width !== w || c.height !== h) { c = new OffscreenCanvas(Math.max(1, w), Math.max(1, h)); OFF.set(key, c); }
  const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.filter = 'none';
  return [c, g];
}
function renderTo(key, w, h, drawFn) {
  const [c, g] = off(key, w, h); const keep = ctx; setCtx(g); try { drawFn(w, h); } finally { setCtx(keep); } return c;
}

/** a framed picture (centred at x, y, size w x h) rendered through a JPEG-like filter.
 *  o: { draw (fn(w, h)), px (pixel size in screen px; 0 = smooth), block (0..1 blockiness: 8x8 averaged squares mixed over),
 *       gray (0..1 brightness only), chroma (0..1 colour kept at a coarse resolution), grid (alpha of a pixel grid),
 *       grid8 (alpha of yellow 8x8 block lines), hiBlock [i, j] (ring one 8x8 block), gen (0..1 generation loss), frame, sc, rot } */
export function jpegPic(x, y, w, h, o = {}) {
  const sc = o.sc ?? 1; if (sc <= 0) return;
  const draw = o.draw || sceneDraw, px = o.px || 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(sc, sc);
  if (o.frame !== false) { rr(-w / 2 - 18, -h / 2 - 18 + 14, w + 36, h + 36, 22); ctx.fillStyle = '#D7CFBF'; ctx.fill(); rr(-w / 2 - 18, -h / 2 - 18, w + 36, h + 36, 22); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke(); }
  ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip();
  const cols = px > 0 ? Math.round(w / px) : Math.round(w), rows = px > 0 ? Math.round(h / px) : Math.round(h);
  const full = renderTo('full' + (o.key || ''), cols, rows, draw);
  ctx.imageSmoothingEnabled = px === 0;
  const gray = clamp(o.gray || 0), chroma = clamp(o.chroma || 0), gen = clamp(o.gen || 0), block = clamp(Math.max(o.block || 0, gen * 0.9));
  // base: full image (optionally greyed)
  const f = []; if (gray > 0) f.push(`grayscale(${gray})`); if (o.blur) f.push(`blur(${o.blur}px)`); if (f.length) ctx.filter = f.join(' ');
  if (o.smooth) ctx.imageSmoothingEnabled = true;
  ctx.drawImage(full, -w / 2, -h / 2, w, h); ctx.filter = 'none';
  // chroma: colour from a coarse copy painted over the brightness
  if (chroma > 0) {
    const cc = Math.max(2, Math.round(cols / 10)), cr = Math.max(2, Math.round(rows / 10));
    const [sm, g] = off('chroma' + (o.key || ''), cc, cr); g.imageSmoothingEnabled = true; g.drawImage(full, 0, 0, cc, cr);
    ctx.save(); ctx.globalAlpha = chroma; ctx.globalCompositeOperation = 'color'; ctx.imageSmoothingEnabled = true;
    ctx.drawImage(sm, -w / 2, -h / 2, w, h); ctx.restore();
  }
  // blockiness: averaged 8x8 blocks
  if (block > 0) {
    const bc = Math.max(2, Math.round(cols / 8)), br = Math.max(2, Math.round(rows / 8));
    const [bl, g] = off('block' + (o.key || ''), bc, br); g.imageSmoothingEnabled = true;
    if (gen > 0) g.filter = `saturate(${1 + gen * 0.8}) contrast(${1 + gen * 0.35}) sepia(${gen * 0.35})`;
    g.drawImage(full, 0, 0, bc, br); g.filter = 'none';
    ctx.save(); ctx.globalAlpha = block; ctx.imageSmoothingEnabled = false; ctx.drawImage(bl, -w / 2, -h / 2, w, h); ctx.restore();
  }
  ctx.imageSmoothingEnabled = true;
  const cw = px > 0 ? w / cols : 0;
  if ((o.grid || 0) > 0 && cw > 0) {
    ctx.save(); ctx.globalAlpha = o.grid; ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(1, cw * 0.08); ctx.beginPath();
    for (let i = 1; i < cols; i++) { ctx.moveTo(-w / 2 + i * cw, -h / 2); ctx.lineTo(-w / 2 + i * cw, h / 2); }
    for (let j = 1; j < rows; j++) { ctx.moveTo(-w / 2, -h / 2 + j * cw); ctx.lineTo(w / 2, -h / 2 + j * cw); }
    ctx.stroke(); ctx.restore();
  }
  if ((o.grid8 || 0) > 0 && cw > 0) {
    const b = cw * 8, p = clamp(o.grid8);
    ctx.save(); ctx.strokeStyle = C.yellow; ctx.lineWidth = Math.max(3, cw * 0.35); ctx.beginPath();
    for (let i = 1; i * 8 < cols; i++) { const xx = -w / 2 + i * b; ctx.moveTo(xx, -h / 2); ctx.lineTo(xx, -h / 2 + h * p); }
    for (let j = 1; j * 8 < rows; j++) { const yy = -h / 2 + j * b; ctx.moveTo(-w / 2, yy); ctx.lineTo(-w / 2 + w * p, yy); }
    ctx.stroke(); ctx.restore();
  }
  ctx.restore();
  if (o.hiBlock && cw > 0) { const b = cw * 8, [i, j] = o.hiBlock; ctx.lineWidth = 10; ctx.strokeStyle = C.red; ctx.strokeRect(-w / 2 + i * b, -h / 2 + j * b, b, b); }
  ctx.restore();
}

/** one 8x8 block blown up: cells coloured from the scene at block (bi, bj) of a cols-wide picture. size = side in px */
export function blockZoom(x, y, size, bi, bj, cols = 48, rows = 36, o = {}) {
  const sc = o.sc ?? 1; if (sc <= 0) return;
  const img = renderTo('bz', cols, rows, o.draw || sceneDraw);
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  rr(-size / 2 - 16, -size / 2 - 16, size + 32, size + 32, 20); ctx.fillStyle = C.ink; ctx.fill();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(img, bi * 8, bj * 8, 8, 8, -size / 2, -size / 2, size, size);
  ctx.imageSmoothingEnabled = true;
  const c = size / 8; ctx.strokeStyle = 'rgba(26,26,30,0.35)'; ctx.lineWidth = 3; ctx.beginPath();
  for (let k = 1; k < 8; k++) { ctx.moveTo(-size / 2 + k * c, -size / 2); ctx.lineTo(-size / 2 + k * c, size / 2); ctx.moveTo(-size / 2, -size / 2 + k * c); ctx.lineTo(size / 2, -size / 2 + k * c); }
  ctx.stroke();
  ctx.restore();
}

/** a DCT-style pattern tile: 8x8 cells shaded by cos(fx) x cos(fy). size = side px. fade 0..1 greys it out (thrown away) */
export function patternTile(x, y, size, fx, fy, o = {}) {
  const sc = o.sc ?? 1; if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(sc, sc); ctx.globalAlpha = clamp(o.a ?? 1);
  rr(-size / 2 - 10, -size / 2 - 10 + 10, size + 20, size + 20, 16); ctx.fillStyle = '#D7CFBF'; ctx.fill();
  rr(-size / 2 - 10, -size / 2 - 10, size + 20, size + 20, 16); ctx.fillStyle = C.ink; ctx.fill();
  const c = size / 8;
  for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) {
    const v = Math.cos((2 * i + 1) * fx * Math.PI / 16) * Math.cos((2 * j + 1) * fy * Math.PI / 16);
    const g = Math.round(lerp(40, 250, (v + 1) / 2));
    ctx.fillStyle = `rgb(${g},${g},${g})`; ctx.fillRect(-size / 2 + i * c, -size / 2 + j * c, c + 0.5, c + 0.5);
  }
  if ((o.fade || 0) > 0) { ctx.globalAlpha = clamp(o.a ?? 1) * 0.75 * clamp(o.fade); ctx.fillStyle = C.bg; ctx.fillRect(-size / 2, -size / 2, size, size); }
  ctx.restore();
}

/** an image file icon with a mini photo + name and a size label under it. s = 1 → 300x380 */
export function jpgFile(x, y, s, name = 'photo.jpg', size = '36 MB', o = {}) {
  const sc = o.sc ?? 1; if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s * sc, s * sc);
  const w = 300, h = 380, f = 70;
  const body = (dy) => { ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2 + dy); ctx.lineTo(w / 2 - f, -h / 2 + dy); ctx.lineTo(w / 2, -h / 2 + f + dy); ctx.lineTo(w / 2, h / 2 + dy); ctx.lineTo(-w / 2, h / 2 + dy); ctx.closePath(); };
  body(12); ctx.fillStyle = '#D7CFBF'; ctx.fill();
  body(0); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.lineJoin = 'round'; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(w / 2 - f, -h / 2); ctx.lineTo(w / 2 - f, -h / 2 + f); ctx.lineTo(w / 2, -h / 2 + f); ctx.closePath(); ctx.fillStyle = '#E2DED6'; ctx.fill(); ctx.stroke();
  ctx.save(); ctx.translate(-110, -90); const img = renderTo('fileicon', 220, 165, sceneDraw); ctx.drawImage(img, 0, 0, 220, 165); ctx.lineWidth = 6; ctx.strokeRect(0, 0, 220, 165); ctx.restore();
  txt(name, 0, 125, 40, C.ink);
  ctx.restore();
  if (size) { const sz = o.sizeSc ?? 1; if (sz > 0) { ctx.save(); ctx.translate(x, y + 260 * s * sc); ctx.scale(sz, sz); rr(-150, -50, 300, 100, 50); ctx.fillStyle = o.sizeCol || C.ink; ctx.fill(); txt(size, 0, 3, 56, o.sizeFg || C.white); ctx.restore(); } }
}

/** a pair of trash bits flying into a bin: small grey squares drift from (x1,y1) to (x2,y2) over u 0..1 */
export function confettiBits(x1, y1, x2, y2, u, n = 6) {
  for (let k = 0; k < n; k++) {
    const uu = clamp(u * 1.3 - k * 0.05); if (uu <= 0 || uu >= 1) continue;
    const xx = lerp(x1 + (k - n / 2) * 30, x2, uu), yy = lerp(y1, y2, uu) - Math.sin(uu * Math.PI) * 120;
    ctx.save(); ctx.translate(xx, yy); ctx.rotate(uu * 6 + k); ctx.globalAlpha = 1 - uu * 0.3;
    rr(-16, -16, 32, 32, 6); ctx.fillStyle = ['#BDBDBD', '#8E8E8E', '#D0D0D0'][k % 3]; ctx.fill(); ctx.restore();
  }
}
