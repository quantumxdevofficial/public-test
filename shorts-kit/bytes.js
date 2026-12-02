// Bits vs bytes (Mbps vs MB/s, 1 TB = 931 GB) components, Inside Out flat look.
import { ctx, C, clamp, lerp, rr, circle, line, TAU } from './lib.js';

const GREEN = '#5BAE6A', MONO = '"DejaVu Sans Mono", monospace', CARD_D = '#E2DED6', BOX = '#C8734A', BOX_D = '#A85E3A';

function txt(s, x, y, size, col = C.ink, align = 'center', font = 'Inter', w = 900) {
  ctx.font = `${w} ${size}px ${font}`; ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y);
}

/** internet plan card: header strip, big number + unit. s = 1 → 520x360. hiB 0..1 rings the unit's letter at index hiIdx */
export function planCard(x, y, s, num = '100', unit = 'Mbps', o = {}) {
  const sc = o.sc ?? 1; if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s * sc, s * sc);
  rr(-260, -180, 520, 360, 36); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-260, -180, 520, 90, [36, 36, 0, 0]); ctx.fillStyle = o.col || C.shirt; ctx.fill(); rr(-260, -180, 520, 360, 36); ctx.stroke();
  txt(o.title || 'INTERNET PLAN', 0, -134, 44, C.white);
  txt(num, 0, -14, 140, o.numCol || C.ink);
  ctx.font = '900 66px Inter'; const uw = ctx.measureText(unit).width;
  const ux = -uw / 2;
  if ((o.hiB || 0) > 0 && o.hiIdx != null) {
    const pre = ctx.measureText(unit.slice(0, o.hiIdx)).width, cw = ctx.measureText(unit[o.hiIdx]).width;
    ctx.save(); ctx.translate(ux + pre + cw / 2, 118); ctx.scale(o.hiB, o.hiB);
    circle(0, 0, 40, C.yellow); ctx.beginPath(); ctx.arc(0, 0, 40, 0, TAU); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
  }
  txt(unit, ux, 118, 66, C.ink, 'left');
  ctx.restore();
}

/** download window: file row, progress bar, speed readout. s = 1 → 620x330.
 *  o: { name, p (0..1 progress), speed '12.5', unit 'MB/s', red, hiB (rings the B), hiIdx } */
export function dlWindow(x, y, s, o = {}) {
  const sc = o.sc ?? 1; if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-310, -165, 620, 330, 30); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-310, -165, 620, 70, [30, 30, 0, 0]); ctx.fillStyle = CARD_D; ctx.fill(); rr(-310, -165, 620, 330, 30); ctx.stroke();
  for (const [i, c] of [[0, C.red], [1, C.yellow], [2, GREEN]]) circle(-270 + i * 36, -130, 11, c);
  txt('DOWNLOADING', 60, -130, 32, C.ink);
  // file icon
  ctx.beginPath(); ctx.moveTo(-270, -70); ctx.lineTo(-215, -70); ctx.lineTo(-190, -45); ctx.lineTo(-190, 20); ctx.lineTo(-270, 20); ctx.closePath();
  ctx.fillStyle = C.sky; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
  txt(o.name || 'game.zip', -165, -25, 46, C.ink, 'left');
  // bar
  const p = clamp(o.p ?? 0.4);
  rr(-270, 45, 540, 34, 17); ctx.fillStyle = CARD_D; ctx.fill();
  if (p > 0) { rr(-270, 45, Math.max(34, 540 * p), 34, 17); ctx.fillStyle = o.red ? C.red : GREEN; ctx.fill(); }
  // speed
  const unit = o.unit || 'MB/s', sp = (o.speed ?? '12.5') + ' ';
  ctx.font = '900 54px Inter'; const w1 = ctx.measureText(sp).width, w2 = ctx.measureText(unit).width; const x0 = -(w1 + w2) / 2;
  if ((o.hiB || 0) > 0) {
    const idx = o.hiIdx ?? 1; const pre = ctx.measureText(unit.slice(0, idx)).width, cw = ctx.measureText(unit[idx]).width;
    ctx.save(); ctx.translate(x0 + w1 + pre + cw / 2, 122); ctx.scale(o.hiB, o.hiB);
    circle(0, 0, 40, C.yellow); ctx.beginPath(); ctx.arc(0, 0, 40, 0, TAU); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
  }
  txt(sp, x0, 122, 54, o.red ? C.red : C.ink, 'left'); txt(unit, x0 + w1, 122, 54, o.red ? C.red : C.ink, 'left');
  ctx.restore();
}

/** one bit tile. d '0'/'1'. size = tile height */
export function bitTile(x, y, d, size = 90, sc = 1, rot = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  rr(-size * 0.4, -size * 0.5, size * 0.8, size, size * 0.18); ctx.fillStyle = d === '1' ? C.yellow : C.white; ctx.fill();
  ctx.lineWidth = size * 0.07; ctx.strokeStyle = C.ink; ctx.stroke();
  txt(d, 0, size * 0.04, size * 0.72, C.ink, 'center', MONO, 700);
  ctx.restore();
}

/** 8 bits that glue into one byte. glue 0..1: spread (gap 110) → packed in a frame labelled "1 BYTE".
 *  n = how many tiles shown (0..8, fractional pops the next). label (0..1) shows the BYTE tag. */
export function byteBlock(x, y, s, bits = '01000010', glue = 0, n = 8, label = 0, numbers = 0) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const gap = lerp(112, 82, glue);
  if (glue > 0) {
    const w = gap * 8 + 30 * glue;
    ctx.save(); ctx.globalAlpha = glue;
    rr(-w / 2, -72, w, 144, 30); ctx.fillStyle = C.shirt; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
  }
  for (let i = 0; i < 8; i++) {
    const a = clamp((n - i) * 3); if (a <= 0) continue;
    bitTile((i - 3.5) * gap, 0, bits[i], 104, Math.min(1, a * 1.1));
    if (numbers > 0) txt(String(i + 1), (i - 3.5) * gap, -100, 40, C.ink, 'center', 'Inter', 900);
  }
  if (label > 0) {
    ctx.save(); ctx.translate(0, 118); ctx.scale(label, label);
    ctx.font = '900 46px Inter'; const w = ctx.measureText('1 BYTE').width + 50;
    rr(-w / 2, -34, w, 68, 34); ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    txt('1 BYTE', 0, 2, 46);
    ctx.restore();
  }
  ctx.restore();
}

/** big letter tile ('b' or 'B') with a word under it. s = 1 → 300x300 tile */
export function letterTile(x, y, s, ch = 'b', word = 'BITS', col = C.white, sc = 1, rot = 0) {
  if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  rr(-150, -150, 300, 300, 46); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  txt(ch, 0, 12, ch === 'B' ? 230 : 250, C.ink);
  if (word) {
    ctx.font = '900 56px Inter'; const w = ctx.measureText(word).width + 56;
    rr(-w / 2, 180, w, 84, 42); ctx.fillStyle = C.ink; ctx.fill(); txt(word, 0, 223, 56, C.white);
  }
  ctx.restore();
}

/** retail drive box (3/4 front view). s = 1 → 420x520. label e.g. '1 TB' */
export function driveBox(x, y, s, label = '1 TB', rot = 0, sc = 1) {
  if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  // side + top
  ctx.beginPath(); ctx.moveTo(210, -260); ctx.lineTo(270, -300); ctx.lineTo(270, 220); ctx.lineTo(210, 260); ctx.closePath(); ctx.fillStyle = BOX_D; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-210, -260); ctx.lineTo(-150, -300); ctx.lineTo(270, -300); ctx.lineTo(210, -260); ctx.closePath(); ctx.fillStyle = '#D98A60'; ctx.fill(); ctx.stroke();
  rr(-210, -260, 420, 520, 10); ctx.fillStyle = BOX; ctx.fill(); ctx.stroke();
  // little drive picture
  rr(-120, -210, 240, 170, 20); ctx.fillStyle = '#C9CDD6'; ctx.fill(); ctx.lineWidth = 7; ctx.stroke();
  circle(-20, -125, 58, '#E2E5EA'); circle(-20, -125, 16, C.ink);
  line([[70, -70], [10, -150]], C.ink, 12);
  // label
  rr(-170, 0, 340, 150, 24); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 7; ctx.stroke();
  txt(label, 0, 78, 100);
  txt('HARD DRIVE', 0, 205, 40, C.white);
  ctx.restore();
}

/** "This PC" drive row as Windows shows it. s = 1 → 640x260. size text e.g. '931 GB', red 0..1 tints the number */
export function pcDrive(x, y, s, size = '931 GB', red = 0, sc = 1, fill = 0.08) {
  if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-320, -130, 640, 260, 30); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  // drive icon
  rr(-280, -60, 140, 90, 14); ctx.fillStyle = '#C9CDD6'; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
  circle(-170, 12, 8, GREEN);
  txt('LOCAL DISK (D:)', -110, -70, 38, C.ink, 'left');
  rr(-110, -30, 390, 34, 6); ctx.fillStyle = CARD_D; ctx.fill(); rr(-110, -30, 390 * fill, 34, 6); ctx.fillStyle = C.shirt; ctx.fill();
  txt(size, -110, 62, 66, red > 0.5 ? C.red : C.ink, 'left');
  ctx.restore();
}

/** stream of bits flowing along a straight lane from a to b. t = time, n tiles, size px */
export function bitStream(ax, ay, bx, by, t, n = 7, size = 56, a = 1, speed = 0.5) {
  if (a <= 0) return;
  for (let i = 0; i < n; i++) {
    const u = (t * speed + i / n) % 1;
    const sc = a * Math.min(1, u * 6, (1 - u) * 6);
    bitTile(lerp(ax, bx, u), lerp(ay, by, u), (i * 5 + 3) % 3 === 0 ? '0' : '1', size, sc);
  }
}
