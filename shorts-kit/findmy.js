// Inside Out: FIND MY components (park, bench, lost phone, map pin, sealed report, blind eye, off screen,
// crowd map). Same flat look: flat fills, one darker shade, one light highlight, ink outlines only on graphics.
// No brand logos: devices are generic phones; "Apple" only appears as a plain text label.
import { ctx, C, W, H, TAU, lerp, clamp, rr, circle, ell, line, fillAll } from './lib.js';

const GRASS = '#8CCB7A', GRASS_D = '#74B565', WOOD = '#C8875A', WOOD_D = '#A96D45', PATH = '#E9DFC9';
const BT = '#2F7DF6', GREEN = '#3FAE5F';
export const FM_BLUE = BT, FM_GREEN = GREEN;

/** park bench, s = 1 → 520 wide, seat top at y - 20, legs to y + 150. origin = seat centre */
export function bench(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const lx of [-210, 170]) { rr(lx, -10, 40, 170, 8); ctx.fillStyle = C.ink; ctx.fill(); }
  rr(-260, -200, 520, 46, 14); ctx.fillStyle = WOOD; ctx.fill();
  rr(-260, -140, 520, 46, 14); ctx.fill();
  rr(-260, -200, 520, 14, [14, 14, 0, 0]); ctx.fillStyle = '#DDA077'; ctx.fill();
  for (const lx of [-210, 170]) { rr(lx, -210, 40, 220, 8); ctx.fillStyle = C.ink; ctx.fill(); }
  rr(-280, -30, 560, 50, 14); ctx.fillStyle = WOOD; ctx.fill();
  rr(-280, 4, 560, 16, [0, 0, 14, 14]); ctx.fillStyle = WOOD_D; ctx.fill();
  rr(-270, -26, 200, 10, 5); ctx.fillStyle = '#DDA077'; ctx.fill();
  ctx.restore();
}
/** flat round tree, s = 1 → ~560 tall, origin = trunk base */
export function tree(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-30, -260, 60, 260, 16); ctx.fillStyle = WOOD_D; ctx.fill();
  circle(0, -360, 170, C.leaf); circle(-110, -290, 110, C.leaf); circle(110, -290, 110, C.leaf);
  circle(60, -330, 120, '#4E9C5C'); circle(-50, -420, 60, '#7CC487');
  ctx.restore();
}
/** park background: sky, far trees, grass, a path. horizon = grass top */
export function park(horizon = 1000, { trees = true } = {}) {
  fillAll(C.sky);
  ell(260, 260, 120, 44, C.white); ell(330, 240, 80, 50, C.white); ell(820, 380, 100, 36, C.white);
  if (trees) { tree(120, horizon + 20, 0.9); tree(960, horizon + 30, 1.05); }
  ctx.fillStyle = GRASS; ctx.fillRect(-300, horizon, W + 600, H + 600);
  ctx.fillStyle = GRASS_D; ctx.fillRect(-300, horizon, W + 600, 24);
  ctx.beginPath(); ctx.moveTo(380, horizon); ctx.lineTo(700, horizon); ctx.lineTo(1100, H + 300); ctx.lineTo(-100, H + 300); ctx.closePath(); ctx.fillStyle = PATH; ctx.fill();
}
/** close-up grass (top view) filling the frame, with a few blades */
export function grassTop() {
  fillAll(GRASS);
  for (let i = 0; i < 60; i++) {
    const x = (i * 197) % 1300 - 100, y = (i * 331) % 2000 - 40;
    line([[x, y], [x + 10, y - 40]], GRASS_D, 10); line([[x + 18, y], [x + 34, y - 30]], GRASS_D, 8);
  }
}
/** lost-phone screen (screen-local 332x700): lock screen with time and "No Service" / "No Wi-Fi". off = 0..1 dims to black */
export const lostScreen = (off = 0, label = 'NO SERVICE') => () => {
  ctx.fillStyle = '#3A5A8C'; ctx.fillRect(-166, -350, 332, 700);
  circle(110, 220, 160, '#4A6EA4'); circle(-120, -200, 120, '#33507E');
  ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '900 110px Inter'; ctx.fillText('9:41', 0, -170);
  ctx.font = '900 30px Inter'; rr(-130, -60, 260, 56, 28); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
  ctx.fillStyle = C.white; ctx.fillText(label, 0, -31);
  if (off > 0) { ctx.globalAlpha = clamp(off); ctx.fillStyle = '#0A0A0C'; ctx.fillRect(-166, -350, 332, 700); ctx.globalAlpha = 1; }
};
/** map pin (teardrop). s = 1 → 120 wide, 170 tall, origin = tip. col = head colour */
export function fmPin(x, y, s = 1, col = C.red) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ell(0, 4, 34, 10, 'rgba(0,0,0,0.18)');
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-30, -50, -62, -80, -62, -112); ctx.arc(0, -112, 62, Math.PI, 0); ctx.bezierCurveTo(62, -80, 30, -50, 0, 0); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  circle(0, -112, 26, C.white); ell(-28, -138, 14, 8, 'rgba(255,255,255,0.45)', -0.6);
  ctx.restore();
}
/** the location report: a card with a code row and a pin. s = 1 → 420x220. lock 0..1 = navy sealed + padlock badge */
export function reportCard(x, y, s, code = 'A7F3', pin = 1, lock = 0, rot = 0) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-210, -110, 420, 220, 30); ctx.fillStyle = lock > 0.5 ? C.navy : C.white; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = lock > 0.5 ? '#FFD43B' : C.ink; ctx.font = "700 64px 'DejaVu Sans Mono', monospace"; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const txt = lock > 0.5 ? '#$%&@*' : code; ctx.fillText(txt, -180, 4);
  if (pin > 0 && lock <= 0.5) fmPin(140, 60, 0.75 * pin, C.red);
  if (lock > 0) {
    ctx.save(); ctx.translate(170, -100); ctx.scale(lock, lock);
    circle(0, 0, 62, C.ink); circle(0, 0, 52, '#FFD43B');
    rr(-26, -12, 52, 40, 8); ctx.fillStyle = C.ink; ctx.fill();
    ctx.beginPath(); ctx.arc(0, -14, 16, Math.PI, 0); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}
/** an eye with a red slash ("can't see"). s = 1 → 300 wide. slash 0..1 draws the slash */
export function blindEye(x, y, s = 1, slash = 0) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-150, 0); ctx.quadraticCurveTo(0, -150, 150, 0); ctx.quadraticCurveTo(0, 150, -150, 0); ctx.closePath();
  ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
  circle(0, 0, 56, C.shirt); circle(0, 0, 28, C.ink); circle(-16, -16, 12, C.white);
  if (slash > 0) { ctx.lineCap = 'round'; line([[-140, -120], [lerp(-140, 140, slash), lerp(-120, 120, slash)]], C.white, 44); line([[-140, -120], [lerp(-140, 140, slash), lerp(-120, 120, slash)]], C.red, 28); }
  ctx.restore();
}
/** owner's map screen (screen-local 332x700): plain street map and a pin that drops in with p 0..1 */
export function findScreen(p = 1, t = 0) {
  ctx.fillStyle = '#EDEAE2'; ctx.fillRect(-166, -350, 332, 700);
  for (let i = -3; i <= 3; i++) { line([[i * 110 + 20, -400], [i * 110 + 20, 400]], C.white, i % 2 ? 18 : 28); line([[-200, i * 130], [200, i * 130]], C.white, i % 2 ? 18 : 28); }
  rr(-140, 70, 110, 100, 14); ctx.fillStyle = '#BFE0B0'; ctx.fill();
  rr(50, -230, 90, 110, 14); ctx.fillStyle = '#BFE3F2'; ctx.fill();
  if (p > 0) {
    const pp = (t * 0.9) % 1; ctx.globalAlpha = 0.3 * (1 - pp) * clamp(p * 2); circle(0, 30, 30 + pp * 90, GREEN); ctx.globalAlpha = 1;
    fmPin(0, 30 - (1 - clamp(p)) * 260, 0.85, GREEN);
  }
  rr(-150, 220, 300, 110, 26); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#D5D9DF'; ctx.stroke();
  ctx.fillStyle = C.ink; ctx.font = '900 30px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('My Phone', -126, 254);
  ctx.fillStyle = '#7A808C'; ctx.font = '900 22px Inter'; ctx.fillText(p >= 1 ? 'Seen just now' : 'Searching…', -126, 296);
}
/** a tiny walking person with a phone (top-ish side view). s = 1 → ~150 tall. step = walk phase (rad) */
export function walker(x, y, s, step = 0, col = C.shirt, flip = 1) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
  const a = Math.sin(step) * 0.35;
  ctx.lineCap = 'round';
  line([[0, 10], [Math.sin(a) * 50, 70]], C.pants, 22); line([[0, 10], [-Math.sin(a) * 50, 70]], C.pants, 22);
  rr(-28, -60, 56, 80, [26, 26, 10, 10]); ctx.fillStyle = col; ctx.fill();
  circle(0, -88, 28, C.skin); ell(0, -104, 29, 14, C.hair);
  line([[16, -40], [44, -20]], C.skin, 14);
  rr(36, -46, 22, 36, 6); ctx.fillStyle = C.ink; ctx.fill();
  ctx.restore();
}
/** city map fill (top view) for crowd shots. Draws over the whole frame */
export function cityMap() {
  fillAll('#E9E4D6');
  for (let i = -2; i < 10; i++) for (let j = -2; j < 15; j++) {
    const k = (i * 7 + j * 13 + 50) % 9;
    rr(i * 150 + 22, j * 150 + 22, 106, 106, 14); ctx.fillStyle = k === 0 ? '#BFE0B0' : k === 4 ? '#BFE3F2' : '#DCD5C3'; ctx.fill();
  }
}
/** a small device dot that pings: circle + ring. p 0..1 appear, t pulses */
export function deviceDot(x, y, p = 1, t = 0, col = BT, r = 14) {
  if (p <= 0) return;
  const q = (t * 1.2) % 1;
  ctx.save(); ctx.globalAlpha = 0.35 * (1 - q) * p; ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(x, y, r + q * 40, 0, TAU); ctx.stroke(); ctx.restore();
  circle(x, y, r * p + 4, C.white); circle(x, y, r * p, col);
}
/** fmBattery icon. s = 1 → 160 wide. level 0..1, col for the fill */
export function fmBattery(x, y, s = 1, level = 0, col = C.red) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-80, -40, 150, 80, 18); ctx.lineWidth = 10; ctx.strokeStyle = C.white; ctx.stroke();
  rr(76, -16, 14, 32, 5); ctx.fillStyle = C.white; ctx.fill();
  if (level > 0) { rr(-66, -26, 122 * clamp(level), 52, 8); ctx.fillStyle = col; ctx.fill(); }
  ctx.restore();
}
