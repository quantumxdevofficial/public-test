// (21/30) Idempotency components. Flat Inside Out look: flat fills, one darker shade, ink outlines on graphics.
// payScreen (phone checkout: PAY button / frozen spinner / PAID tick), PAY_BTN, elevator (steel doors + floor display),
// callButton (round elevator call button that lights up), keyTag (a luggage-style tag carrying a payment key),
// receipt (paper receipt with zig-zag bottom + optional stamp), ledger (server's key → result table).
import { ctx, C, TAU, lerp, clamp, rr, circle, ell, line } from './lib.js';

const GREEN = '#5BAE6A', GREEN_D = '#3F8A4E', BLUE = '#3A7BD5', STEEL = '#9AA3B1', STEEL_D = '#7A8494', STEEL_L = '#BCC3CE';
const T = (txt, x, y, size, col, align = 'center', weight = 900) => {
  ctx.font = `${weight} ${size}px Inter`; ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y);
};
const tick = (x, y, s, col = GREEN) => {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [w, c] of [[30, C.ink], [18, col]]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(-40, 0); ctx.lineTo(-10, 30); ctx.lineTo(45, -35); ctx.stroke(); }
  ctx.restore();
};

/** phone checkout screen for K.phone(…, screen). state 'pay' | 'wait' | 'done'. press 0..1 darkens the button,
 *  spin = spinner angle (freeze it by passing a constant) */
export function payScreen(state = 'pay', press = 0, spin = 0) {
  ctx.fillStyle = '#F7F4EE'; ctx.fillRect(-300, -600, 600, 1200);
  T('CHECKOUT', 0, -370, 40, '#7C8391');
  rr(-170, -310, 340, 250, 26); ctx.fillStyle = '#F7D88A'; ctx.fill();
  circle(0, -185, 74, C.red); ell(-22, -210, 24, 15, C.pinkLight, -0.5); rr(-6, -280, 12, 38, 6); ctx.fillStyle = C.leaf; ctx.fill();
  T('TOTAL', -150, 0, 40, C.ink, 'left'); T('$20', 150, 0, 52, C.ink, 'right');
  line([[-150, 70], [150, 70]], '#E2DCD0', 6);
  if (state === 'pay') {
    rr(-170, 160, 340, 120, 30); ctx.fillStyle = press > 0.5 ? GREEN_D : GREEN; ctx.fill();
    T('PAY', 0, 224, 76, C.white);
  } else if (state === 'wait') {
    rr(-170, 160, 340, 120, 30); ctx.fillStyle = '#C9C2B5'; ctx.fill();
    ctx.save(); ctx.translate(0, 220);
    for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + spin; ctx.globalAlpha = 0.2 + 0.8 * (i / 8); circle(Math.cos(an) * 34, Math.sin(an) * 34, 9, C.ink); }
    ctx.restore(); ctx.globalAlpha = 1;
  } else {
    rr(-170, 160, 340, 120, 30); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = GREEN; ctx.stroke();
    tick(-90, 222, 0.7); T('PAID', 40, 224, 64, GREEN_D);
  }
}
/** where the PAY button sits on payScreen (local screen coords) */
export const PAY_BTN = [0, 220];

/** elevator: steel frame + two sliding doors + floor display. s = 1 → 520 wide, 820 tall, origin = door centre.
 *  open 0..1 slides the doors, floor = text in the display, ding 0..1 lights the arrow */
export function elevator(x, y, s, open = 0, floor = '1', ding = 0, sc = 1) {
  if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-300, -470, 600, 880, 24); ctx.fillStyle = STEEL_D; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-250, -380, 500, 780, 10); ctx.fillStyle = '#F7E3C8'; ctx.fill();                     // inside (warm light)
  rr(-250, 330, 500, 70, 0); ctx.fillStyle = '#E4C9A3'; ctx.fill();
  const o = clamp(open) * 240;
  for (const sd of [-1, 1]) {
    const x0 = sd < 0 ? -250 - o : o;
    ctx.save(); ctx.beginPath(); ctx.rect(-250, -380, 500, 780); ctx.clip();
    rr(x0, -380, 250, 780, 0); ctx.fillStyle = STEEL; ctx.fill();
    rr(x0 + 30, -350, 40, 720, 14); ctx.fillStyle = STEEL_L; ctx.fill();
    line([[x0 + (sd < 0 ? 248 : 2), -380], [x0 + (sd < 0 ? 248 : 2), 400]], STEEL_D, 6);
    ctx.restore();
  }
  // floor display
  rr(-110, -455, 220, 70, 14); ctx.fillStyle = C.ink; ctx.fill();
  ctx.fillStyle = ding > 0.5 ? C.yellow : '#5E6775'; ctx.beginPath(); ctx.moveTo(-80, -405); ctx.lineTo(-55, -440); ctx.lineTo(-30, -405); ctx.closePath(); ctx.fill();
  T(floor, 40, -418, 50, C.yellow);
  ctx.restore();
}

/** round elevator call button on a steel plate. s = 1 → plate 220 x 330. lit 0..1, press 0..1 pushes it in */
export function callButton(x, y, s, lit = 0, press = 0, sc = 1) {
  if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-110, -165, 220, 330, 30); ctx.fillStyle = STEEL_L; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  circle(0, 0, 78, C.ink);
  const r = 64 - press * 6;
  circle(0, 0, r, lit > 0.5 ? C.yellow : '#E4E7EC');
  if (lit > 0.5) { ctx.lineWidth = 8; ctx.strokeStyle = '#E8B820'; ctx.beginPath(); ctx.arc(0, 0, r - 4, 0, TAU); ctx.stroke(); }
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.moveTo(-30, 16); ctx.lineTo(0, -26); ctx.lineTo(30, 16); ctx.closePath(); ctx.fill();
  ctx.restore();
}

/** luggage-style tag with a hole and string, carrying a key code. s = 1 → 300 x 130, origin = centre */
export function keyTag(x, y, s, text = '7F3A', rot = 0, col = C.yellow, sc = 1) {
  if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  ctx.beginPath(); ctx.moveTo(-150, -30); ctx.lineTo(-110, -65); ctx.lineTo(150, -65); ctx.lineTo(150, 65); ctx.lineTo(-110, 65); ctx.lineTo(-150, 30); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke();
  circle(-112, 0, 14, C.ink);
  T('KEY', 30, -32, 28, C.ink); T(text, 30, 16, 60, C.ink);
  ctx.restore();
}

/** paper receipt. s = 1 → 340 x 440, origin = centre. stamp = text of a red/green stamp (or null), stampA 0..1 */
export function receipt(x, y, s, title = 'PAID', amount = '$20', rot = 0, stamp = null, stampA = 0, stampCol = C.red, sc = 1) {
  if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  ctx.beginPath(); ctx.moveTo(-170, -220); ctx.lineTo(170, -220); ctx.lineTo(170, 200);
  for (let i = 0; i < 8; i++) { const xx = 170 - (i + 0.5) * 42.5; ctx.lineTo(xx, 225); ctx.lineTo(xx - 21.25, 200); }
  ctx.lineTo(-170, 200); ctx.closePath();
  ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke();
  T('RECEIPT', 0, -170, 34, '#7C8391');
  line([[-130, -120], [130, -120]], '#E2DCD0', 6);
  T(title, 0, -50, 64, C.ink); T(amount, 0, 40, 84, C.ink);
  line([[-120, 120], [60, 120]], '#E2DCD0', 16); line([[-120, 160], [10, 160]], '#E2DCD0', 16);
  if (stamp && stampA > 0) {
    const k = lerp(1.6, 1, clamp(stampA)); ctx.save(); ctx.rotate(-0.25); ctx.scale(k, k); ctx.globalAlpha = clamp(stampA * 2);
    ctx.font = '900 60px Inter'; const w = ctx.measureText(stamp).width + 50;
    rr(-w / 2, -50, w, 100, 16); ctx.lineWidth = 10; ctx.strokeStyle = stampCol; ctx.stroke(); T(stamp, 0, 4, 60, stampCol);
    ctx.restore();
  }
  ctx.restore();
}

/** server's memory: KEY → RESULT table. rows = [[key, result, hi?]], hi row glows yellow. s = 1 → 560 wide */
export function ledger(x, y, s, rows, shown = 99, sc = 1) {
  if (s * sc <= 0) return;
  const h = 80 + rows.length * 96;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-280, 0, 560, h, 26); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-280, 0, 560, 80, [26, 26, 0, 0]); ctx.fillStyle = C.ink; ctx.fill();
  T('KEY', -240, 42, 32, C.white, 'left'); T('RESULT', 20, 42, 32, C.white, 'left');
  rows.forEach(([k, v, hi], i) => {
    if (i >= shown) return;
    const ry = 80 + i * 96;
    if (hi) { rr(-268, ry + 8, 536, 80, 14); ctx.fillStyle = C.yellow; ctx.globalAlpha = clamp(hi); ctx.fill(); ctx.globalAlpha = 1; }
    T(k, -240, ry + 50, 44, C.ink, 'left'); T(v, 20, ry + 50, 44, v === 'PAID' ? GREEN_D : C.ink, 'left');
  });
  ctx.restore();
}

/** green tick in an ink outline (s = 1 → ~90 wide) */
export function okTick(x, y, s, col = GREEN) { if (s > 0) tick(x, y, s, col); }
