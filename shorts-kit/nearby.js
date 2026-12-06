// (29/30) Design "find nearby drivers" like Uber: components. Flat fills, one darker shade, ink outlines on graphics.
// hexXY (axial → pixel, pointy-top), HEX_RING (the six neighbour directions), hexTile (one flat hexagon cell),
// hexField (a honeycomb of cells around a centre), cityGrid (top-down street grid background),
// sortRack (post-office sorting rack of neighbourhood cubbies with letters), letterSmall (a tiny envelope),
// requestScreen (phone screen with a big REQUEST button), recapPlanCard (numbered step list card for the recap)
import { ctx, C, lerp, clamp, rr, circle, line } from './lib.js';

const S3 = Math.sqrt(3);
/** axial (q, r) → pixel centre for pointy-top hexagons of radius R around (cx, cy) */
export const hexXY = (cx, cy, R, q, r) => [cx + R * S3 * (q + r / 2), cy + R * 1.5 * r];
/** the six neighbour directions in axial coords (clockwise from east) */
export const HEX_RING = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
/** all axial cells within distance n of the centre */
export function hexCells(n) {
  const out = [];
  for (let q = -n; q <= n; q++) for (let r = -n; r <= n; r++) { const s = -q - r; if (Math.abs(s) <= n) out.push([q, r]); }
  return out;
}
/** hex distance between two axial cells */
export const hexDist = (a, b) => (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[0] + a[1] - b[0] - b[1])) / 2;

function hexPath(x, y, R) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + (i * Math.PI) / 3; const px = x + R * Math.cos(a), py = y + R * Math.sin(a); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.closePath();
}
/** one hexagon cell. fill = colour or null, a = fill alpha, line = outline width, sc = pop scale */
export function hexTile(x, y, R, fill = null, a = 1, lineW = 6, col = C.ink, sc = 1) {
  if (sc <= 0) return;
  const r = R * sc;
  if (fill) { ctx.save(); ctx.globalAlpha = a; hexPath(x, y, r - lineW / 2); ctx.fillStyle = fill; ctx.fill(); ctx.restore(); }
  if (lineW > 0) { ctx.save(); hexPath(x, y, r - lineW / 2); ctx.lineWidth = lineW; ctx.strokeStyle = col; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); }
}
/** honeycomb of cells within distance n of (cx, cy). style(q, r, d) → { fill, a, sc, line } or null to skip */
export function hexField(cx, cy, R, n, style = () => ({})) {
  for (const [q, r] of hexCells(n)) {
    const o = style(q, r, hexDist([0, 0], [q, r])); if (!o) continue;
    const [x, y] = hexXY(cx, cy, R, q, r);
    hexTile(x, y, R, o.fill ?? null, o.a ?? 1, o.line ?? 6, o.col ?? C.ink, o.sc ?? 1);
  }
}

/** top-down city: beige blocks, white streets every `step` px, small green parks */
export function cityGrid(step = 360, off = 0) {
  ctx.fillStyle = '#E9E4D8'; ctx.fillRect(-300, -300, 1680, 2520);
  for (let x = -180 + off; x < 1380; x += step) { ctx.fillStyle = C.white; ctx.fillRect(x - 40, -300, 80, 2520); }
  for (let y = -180; y < 2200; y += step) { ctx.fillStyle = C.white; ctx.fillRect(-300, y - 40, 1680, 80); }
  for (const [x, y] of [[0, 360], [720, 720], [360, 1080], [1080, 0]]) { rr(x + 60 + off, y + 60, step - 200, step - 200, 30); ctx.fillStyle = '#B9DDA6'; ctx.fill(); }
}

/** a tiny envelope (no outline label). s = 1 → 120 x 80 */
export function letterSmall(x, y, s, rot = 0, col = C.white) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-60, -40, 120, 80, 8); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-56, -36); ctx.lineTo(0, 6); ctx.lineTo(56, -36); ctx.stroke();
  ctx.restore();
}

/** a post-office sorting rack: cols x rows cubbies with neighbourhood labels; fill[i] = letters in cubby i (0..3);
 *  hi = cubby index glowing yellow. s = 1 → 840 x 520, (x, y) = centre */
export function sortRack(x, y, s, labels, fill = [], hi = -1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const cols = 3, rows = 2, cw = 260, ch = 230;
  rr(-430, -270, 860, 540, 22); ctx.fillStyle = '#A8835E'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  for (let i = 0; i < cols * rows; i++) {
    const c = i % cols, r = Math.floor(i / cols), bx = -400 + c * (cw + 20) + cw / 2, by = -245 + r * (ch + 30) + ch / 2;
    rr(bx - cw / 2, by - ch / 2, cw, ch, 12); ctx.fillStyle = i === hi ? '#FFE58A' : '#6E5440'; ctx.fill();
    const n = Math.floor(clamp(fill[i] ?? 0, 0, 3));
    for (let k = 0; k < n; k++) letterSmall(bx + (k - 1) * 14, by - 5 - k * 22, 1.3, (k - 1) * 0.06);
    rr(bx - 90, by + ch / 2 - 46, 180, 40, 10); ctx.fillStyle = C.white; ctx.fill();
    ctx.fillStyle = C.ink; ctx.font = '900 28px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(labels[i] ?? '', bx, by + ch / 2 - 25);
  }
  ctx.restore();
}
/** centre of cubby i of a sortRack drawn at (x, y, s) */
export const rackSlot = (x, y, s, i) => [x + s * (-400 + (i % 3) * 280 + 130), y + s * (-245 + Math.floor(i / 3) * 260 + 115)];

/** phone screen (use inside K.phone): little map with a pin + a big REQUEST button. press 0..1 darkens the button */
export function requestScreen(press = 0) {
  ctx.fillStyle = '#E9E4D8'; ctx.fillRect(-166, -350, 332, 700);
  ctx.fillStyle = C.white; ctx.fillRect(-166, -120, 332, 40); ctx.fillRect(-30, -350, 40, 560);
  ctx.save(); ctx.translate(-10, -100); ctx.scale(0.5, 0.5);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-30, -60, -80, -100, -80, -150); ctx.arc(0, -150, 80, Math.PI, 0); ctx.bezierCurveTo(80, -100, 30, -60, 0, 0); ctx.closePath();
  ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); circle(0, -150, 32, C.white);
  ctx.restore();
  rr(-140, 170, 280, 110, 26); ctx.fillStyle = lerp(0, 1, press) > 0.5 ? '#2A2F3A' : C.ink; ctx.fill();
  ctx.fillStyle = C.white; ctx.font = '900 46px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('REQUEST', 0, 228);
}

/** recap plan card: white card with numbered rows; shown = rows visible (fractional pops), done = rows ticked. s = 1 → 760 wide */
export function recapPlanCard(x, y, s, rows, shown = 99, done = 0, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  const h = 120 + rows.length * 120;
  rr(-380, -h / 2, 760, h, 36); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-380, -h / 2, 760, 100, [36, 36, 0, 0]); ctx.fillStyle = C.yellow; ctx.fill(); ctx.stroke();
  ctx.fillStyle = C.ink; ctx.font = '900 56px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('THE PLAN', 0, -h / 2 + 52);
  rows.forEach((txt, i) => {
    const k = clamp(shown - i); if (k <= 0) return;
    const yy = -h / 2 + 170 + i * 120;
    ctx.save(); ctx.globalAlpha = k;
    circle(-300, yy, 38, i < done ? '#5BAE6A' : C.ink);
    ctx.fillStyle = C.white; ctx.font = '900 44px Inter'; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), -300, yy + 2);
    line([[-230, yy], [lerp(-230, 300, k), yy]], '#E4DCCB', 34);
    ctx.fillStyle = C.ink; ctx.font = '900 44px Inter'; ctx.textAlign = 'left'; ctx.fillText(txt, -230, yy + 2);
    ctx.restore();
  });
  ctx.restore();
}
