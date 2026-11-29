// Random-number components (Can a computer actually pick a random number?):
// lavaLamp, lavaWall, numberMachine, seedChip, seedIcon, stepsCard, formulaCard, numberRow, camFrame.
// Flat fills, one darker shade, one light highlight, ink outlines on graphics/cards.
import { ctx, C, TAU, lerp, clamp, rr, circle, ell, line } from './lib.js';

const MONO = 'ui-monospace, Menlo, Consolas, monospace';
const GREEN = '#5BAE6A', GREEN_D = '#3F8A50', STEEL = '#AEB7C4', STEEL_D = '#8C96A5', SEED = '#C8874A', SEED_D = '#9E6534';
export const LAVA = ['#F2643A', '#E8459B', '#FFB020', '#7C5CE0', '#3FB8E0', '#5BAE6A'];

/** one lava lamp. s = 1 → ~150 wide, ~460 tall; origin = centre of the glass. col = wax colour, t animates the blobs, seed varies them */
export function lavaLamp(x, y, s, t = 0, col = LAVA[0], seed = 0) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  // base cone + cap (metal)
  const base = () => { ctx.beginPath(); ctx.moveTo(-50, 150); ctx.lineTo(50, 150); ctx.lineTo(80, 240); ctx.lineTo(-80, 240); ctx.closePath(); };
  base(); ctx.fillStyle = STEEL; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.save(); base(); ctx.clip(); ctx.fillStyle = STEEL_D; ctx.fillRect(30, 140, 60, 110); ctx.restore(); base(); ctx.stroke();
  rr(-24, -228, 48, 34, 10); ctx.fillStyle = STEEL; ctx.fill(); ctx.stroke();
  // glass (tapered capsule)
  const glass = () => { ctx.beginPath(); ctx.moveTo(-26, -196); ctx.quadraticCurveTo(-78, 0, -52, 150); ctx.lineTo(52, 150); ctx.quadraticCurveTo(78, 0, 26, -196); ctx.closePath(); };
  glass(); ctx.fillStyle = '#FFF2C8'; ctx.fill();
  ctx.save(); glass(); ctx.clip();
  ctx.fillStyle = col;
  ell(0, 150, 70, 34, col);                                     // pool at the bottom
  for (let k = 0; k < 4; k++) {                                // rising / sinking blobs
    const ph = t * (0.35 + 0.12 * ((k + seed) % 3)) + k * 1.7 + seed * 2.3;
    const yy = 110 - ((Math.sin(ph) + 1) / 2) * 260, xx = Math.sin(ph * 1.7 + k) * 16;
    const r = 18 + ((k * 7 + seed * 3) % 4) * 6, sq = 1 + Math.sin(ph * 2.3) * 0.25;
    ell(xx, yy, r / sq, r * sq, col);
  }
  ctx.globalAlpha = 0.5; line([[-34, -120], [-46, 90]], C.white, 10); ctx.globalAlpha = 1;
  ctx.restore();
  glass(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.restore();
}

/** a shelf wall of lava lamps: cols x rows, s = 1 → each lamp at 0.55, pitch 120 x 330. p 0..1 = how many lamps are on (left→right) */
export function lavaWall(x, y, s, t = 0, cols = 7, rows = 2, p = 1) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const PX = 120, PY = 330, w = cols * PX + 40, h = rows * PY + 20;
  rr(-w / 2, -h / 2, w, h, 20); ctx.fillStyle = '#5A4A3E'; ctx.fill();
  for (let r = 0; r < rows; r++) {
    const sy = -h / 2 + (r + 1) * PY - 20;
    rr(-w / 2, sy, w, 22, 6); ctx.fillStyle = '#8A6E55'; ctx.fill();
    for (let c = 0; c < cols; c++) {
      const i = r * cols + c, on = clamp(p * cols * rows - i);
      if (on <= 0) continue;
      lavaLamp(-((cols - 1) / 2) * PX + c * PX, sy - 140 * 0.55 - 10, 0.55 * (0.6 + 0.4 * on), t, LAVA[(i * 5 + r) % LAVA.length], i);
    }
  }
  ctx.restore();
}

/** the scrambler machine (a formula box). s = 1 → 420 x 380 body + top hopper + bottom chute. origin = body centre.
 *  shake 0..1, t = time (gears), label on the front */
export function numberMachine(x, y, s, shake = 0, t = 0, label = 'FORMULA', col = C.shirt) {
  if (s <= 0) return;
  const sh = Math.sin(t * 55) * 6 * shake;
  ctx.save(); ctx.translate(x + sh, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  // hopper
  ctx.beginPath(); ctx.moveTo(-120, -280); ctx.lineTo(120, -280); ctx.lineTo(60, -190); ctx.lineTo(-60, -190); ctx.closePath();
  ctx.fillStyle = STEEL; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  // body
  rr(-210, -190, 420, 380, 36); ctx.fillStyle = col; ctx.fill(); ctx.stroke();
  rr(110, -190, 100, 380, [0, 36, 36, 0]); ctx.fillStyle = 'rgba(0,0,0,0.13)'; ctx.fill();
  rr(-210, -190, 420, 380, 36); ctx.stroke();
  // gear window
  circle(0, -40, 110, C.navy);
  for (const [gx, gy, gr, dir] of [[-38, -60, 52, 1], [44, -10, 40, -1.3]]) {
    ctx.save(); ctx.translate(gx, gy); ctx.rotate(t * 3 * dir * (0.3 + shake));
    ctx.fillStyle = C.yellow;
    for (let k = 0; k < 8; k++) { ctx.rotate(TAU / 8); ctx.fillRect(-9, -gr - 14, 18, 22); }
    circle(0, 0, gr, C.yellow); circle(0, 0, gr * 0.35, C.navy);
    ctx.restore();
  }
  ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, -40, 110, 0, TAU); ctx.stroke();
  // label plate
  rr(-150, 100, 300, 64, 16); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.stroke();
  ctx.fillStyle = C.ink; ctx.font = '900 40px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 133);
  // chute
  rr(150, 120, 120, 56, [0, 18, 18, 0]); ctx.fillStyle = STEEL; ctx.fill(); ctx.lineWidth = 9; ctx.stroke();
  ctx.restore();
}
/** where things drop into the machine / come out of its chute, for a machine at (x, y, s) */
export const machineIn = (x, y, s) => [x, y - 300 * s];
export const machineOut = (x, y, s) => [x + 290 * s, y + 148 * s];

/** flat seed icon (a sprouting seed). s = 1 → ~90 px */
export function seedIcon(x, y, s, sprout = 1) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (sprout > 0) {
    line([[0, -20], [0, -20 - 40 * sprout]], GREEN_D, 10);
    ctx.save(); ctx.translate(0, -20 - 40 * sprout); ctx.scale(sprout, sprout);
    ell(-20, -6, 22, 11, GREEN, -0.5); ell(20, -6, 22, 11, GREEN, 0.5); ctx.restore();
  }
  ell(0, 10, 34, 42, SEED_D); ell(-4, 6, 30, 38, SEED); ell(-12, -6, 8, 14, '#E2A874', -0.3);
  ctx.restore();
}

/** seed chip: seed icon + a number on a green card. s = 1 → height 130 */
export function seedChip(x, y, s, text = '1234', rot = 0, sprout = 1, col = C.white) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.font = `900 72px ${MONO}`; const tw = ctx.measureText(text).width, w = tw + 200;
  rr(-w / 2, -65, w, 130, 30); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  seedIcon(-w / 2 + 70, 8, 0.85, sprout);
  ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(text, -w / 2 + 140, 4);
  ctx.restore();
}

/** instructions card: numbered steps. p 0..1 reveals the steps; hi = index of the highlighted step (-1 none) */
export function stepsCard(x, y, s, steps, p = 1, hi = -1, title = 'INSTRUCTIONS') {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const h = 130 + steps.length * 96;
  rr(-240, -h / 2 + 8, 480, h, 30); ctx.fillStyle = '#C9C2B5'; ctx.fill();
  rr(-240, -h / 2, 480, h, 30); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-240, -h / 2, 480, 100, [30, 30, 0, 0]); ctx.fillStyle = C.navy; ctx.fill();
  ctx.fillStyle = C.white; ctx.font = '900 46px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(title, 0, -h / 2 + 52);
  steps.forEach((st, i) => {
    const a = clamp(p * steps.length - i); if (a <= 0) return;
    const yy = -h / 2 + 160 + i * 96;
    ctx.globalAlpha = a;
    if (i === hi) { rr(-215, yy - 40, 430, 80, 18); ctx.fillStyle = C.yellow; ctx.fill(); }
    circle(-170, yy, 30, C.shirt); ctx.fillStyle = C.white; ctx.font = '900 36px Inter'; ctx.fillText(String(i + 1), -170, yy + 2);
    ctx.fillStyle = C.ink; ctx.font = '800 44px Inter'; ctx.textAlign = 'left'; ctx.fillText(st, -120, yy + 2); ctx.textAlign = 'center';
    ctx.globalAlpha = 1;
  });
  ctx.restore();
}

/** formula card: a monospace formula on a navy card with gold text. p 0..1 types it */
export function formulaCard(x, y, s, text = 'x × 75 + 74', p = 1, sc = 1) {
  if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  ctx.font = `800 60px ${MONO}`; const w = ctx.measureText(text).width + 90;
  rr(-w / 2, -70, w, 140, 30); ctx.fillStyle = C.navy; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = C.yellow; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const n = Math.floor(text.length * clamp(p)); const shown = text.slice(0, n);
  ctx.textAlign = 'left'; ctx.fillText(shown, -w / 2 + 45, 4);
  ctx.restore();
}

/** a row of number tiles. nums = array of strings, p reveals left→right, col = tile colour */
export function numberRow(x, y, s, nums, p = 1, col = C.white, fg = C.ink) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const PW = 170, x0 = -((nums.length - 1) / 2) * PW;
  nums.forEach((n, i) => {
    const a = clamp(p * nums.length - i); if (a <= 0) return;
    const sc = 0.6 + 0.4 * a;
    ctx.save(); ctx.translate(x0 + i * PW, 0); ctx.scale(sc, sc);
    rr(-70, -62, 140, 132, 24); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fill();
    rr(-70, -70, 140, 132, 24); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = fg; ctx.font = `900 64px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(n, 0, -2);
    ctx.restore();
  });
  ctx.restore();
}

/** a camera photo frame of the lamp wall turning into numbers. s = 1 → 600 x 400. px 0..1 pixelates, num 0..1 shows digits */
export function camFrame(x, y, s, t = 0, px = 0, num = 0) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-310, -210, 620, 420, 24); ctx.fillStyle = C.ink; ctx.fill();
  ctx.save(); rr(-290, -190, 580, 380, 14); ctx.clip();
  ctx.fillStyle = '#5A4A3E'; ctx.fillRect(-300, -200, 600, 400);
  if (px < 1) { ctx.globalAlpha = 1 - px; lavaWall(0, 0, 0.62, t, 4, 1, 1); ctx.globalAlpha = 1; }
  if (px > 0) {
    const N = 8, M = 6, cw = 580 / N, chh = 380 / M;
    for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
      const h = Math.abs(Math.sin(i * 12.9898 + j * 78.233 + Math.floor(t * 6) * 0.37) * 43758.5453) % 1;
      ctx.globalAlpha = px; ctx.fillStyle = LAVA[Math.floor(h * LAVA.length)];
      ctx.fillRect(-290 + i * cw, -190 + j * chh, cw + 1, chh + 1);
      if (num > 0) {
        ctx.globalAlpha = px * num; ctx.fillStyle = C.white; ctx.font = `900 30px ${MONO}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(String(Math.floor(h * 256)), -290 + (i + 0.5) * cw, -190 + (j + 0.5) * chh);
      }
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  circle(250, -160, 14, C.red);
  ctx.restore();
}
