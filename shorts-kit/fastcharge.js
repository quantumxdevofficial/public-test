// Inside Out: FAST CHARGING components. Flat fills, one darker shade, ink outlines on graphics.
// wallCharger, usbcPlug, cableBetween, cableDots, batteryScreen, bigBattery, eqTile, powerEq, chargeCurve, checkBadge, qMark
import { ctx, C, TAU, lerp, clamp, rr, circle, ell, line } from './lib.js';

export const FC = { green: '#5BAE6A', greenD: '#3F8A4E', steel: '#C3CCD6', steelD: '#9AA6B4', plug: '#2E2E36', body: '#F7F7F9', bodyD: '#DDE1E7' };

/** white wall charger brick, prongs up, USB-C port at the bottom. s=1 → 300x380. o.label (e.g. '65W'), o.led 0..1, o.face (eyes) */
export function wallCharger(x, y, s, o = {}) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  rr(-80, -250, 34, 90, 8); ctx.fillStyle = FC.steel; ctx.fill(); rr(46, -250, 34, 90, 8); ctx.fill();
  rr(-150, -180, 300, 380, 56); ctx.fillStyle = FC.body; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(80, -176, 66, 372, [0, 52, 52, 0]); ctx.fillStyle = FC.bodyD; ctx.fill();
  rr(-60, 140, 120, 34, 17); ctx.fillStyle = C.ink; ctx.fill(); rr(-40, 150, 80, 14, 7); ctx.fillStyle = '#55555F'; ctx.fill();
  if (o.label) { ctx.fillStyle = C.ink; ctx.font = '900 70px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(o.label, -10, o.face ? 70 : 0); }
  if (o.face) {
    const ey = -60; circle(-60, ey, 20, C.ink); circle(40, ey, 20, C.ink); circle(-54, ey - 7, 7, C.white); circle(46, ey - 7, 7, C.white);
  }
  if (o.led) circle(100, -130, 14, o.led > 0.5 ? FC.green : '#B9C3CE');
  ctx.restore();
}

/** USB-C plug, metal tip pointing UP (rot turns it). s=1 → 120 wide, tip at y -200, cable leaves at y +120.
 *  o.xr 0..1 shows the inside (navy, cyan) with the e-marker chip; o.glow 0..1 lights the chip; o.thick cable width */
export function usbcPlug(x, y, s, rot = 0, o = {}) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const th = o.thick || 34;
  rr(-th / 2, 100, th, o.tail ?? 160, th / 2); ctx.fillStyle = C.ink; ctx.fill();
  rr(-30, 80, 60, 60, 14); ctx.fillStyle = '#26262C'; ctx.fill();          // strain relief
  rr(-44, -200, 88, 80, [22, 22, 6, 6]); ctx.fillStyle = FC.steel; ctx.fill();
  rr(-28, -186, 56, 20, 10); ctx.fillStyle = FC.steelD; ctx.fill();
  rr(-60, -130, 120, 220, 30); ctx.fillStyle = FC.plug; ctx.fill();
  rr(28, -130, 32, 220, [0, 30, 30, 0]); ctx.fillStyle = '#3B3B45'; ctx.fill();
  if (o.xr > 0) {
    ctx.save(); ctx.globalAlpha = clamp(o.xr);
    rr(-60, -130, 120, 220, 30); ctx.fillStyle = C.xnavy; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.cyan; ctx.stroke();
    for (let k = 0; k < 4; k++) line([[-30 + k * 20, -126], [-30 + k * 20, 86]], 'rgba(79,209,232,0.55)', 4);
    const g = clamp(o.glow || 0);
    if (g > 0) circle(0, -20, 60 + 8 * g, `rgba(255,212,59,${0.35 * g})`);
    rr(-36, -56, 72, 72, 10); ctx.fillStyle = g > 0 ? C.yellow : '#3B4A5E'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    for (let k = 0; k < 3; k++) { line([[-46, -40 + k * 20], [-36, -40 + k * 20]], C.cyan, 4); line([[36, -40 + k * 20], [46, -40 + k * 20]], C.cyan, 4); }
    ctx.restore();
  }
  ctx.restore();
}

/** cable as a smooth curve from a to b (control points c1, c2). w = thickness */
export function cableBetween(a, c1, c2, b, w = 30, col = C.ink, p = 1) {
  if (p <= 0) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = col; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(a[0], a[1]);
  const N = 40, n = Math.round(N * clamp(p));
  for (let i = 1; i <= n; i++) { const [px, py] = bez(a, c1, c2, b, i / N); ctx.lineTo(px, py); }
  ctx.stroke(); ctx.restore();
}
export function bez(a, c1, c2, b, u) {
  const v = 1 - u;
  return [v * v * v * a[0] + 3 * v * v * u * c1[0] + 3 * v * u * u * c2[0] + u * u * u * b[0],
          v * v * v * a[1] + 3 * v * v * u * c1[1] + 3 * v * u * u * c2[1] + u * u * u * b[1]];
}
/** little message dots running along the cable. dir 1 = a→b, -1 = b→a */
export function cableDots(a, c1, c2, b, t, a_ = 1, col = C.yellow, dir = 1, n = 4) {
  if (a_ <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a_);
  for (let k = 0; k < n; k++) {
    let u = ((t * 0.7 + k / n) % 1); if (dir < 0) u = 1 - u;
    const [px, py] = bez(a, c1, c2, b, u);
    circle(px, py, 15, C.ink); circle(px, py, 10, col);
  }
  ctx.restore();
}

/** phone screen (use inside K.phone): navy, upright battery + big percent. level 0..1 */
export function batteryScreen(level = 0, bolt = true, col = null) {
  ctx.fillStyle = C.navy; ctx.fillRect(-200, -400, 400, 800);
  const lv = clamp(level), fill = col || (lv < 0.2 ? C.red : FC.green);
  rr(-40, -230, 80, 26, 8); ctx.fillStyle = C.white; ctx.fill();
  rr(-95, -210, 190, 330, 30); ctx.lineWidth = 12; ctx.strokeStyle = C.white; ctx.stroke();
  if (lv > 0) { const h = 296 * lv; rr(-78, 104 - h, 156, h, 16); ctx.fillStyle = fill; ctx.fill(); }
  if (bolt) {
    ctx.save(); ctx.translate(0, -45); ctx.scale(1.3, 1.3);
    ctx.beginPath(); ctx.moveTo(10, -60); ctx.lineTo(-34, 8); ctx.lineTo(-4, 8); ctx.lineTo(-14, 60); ctx.lineTo(34, -10); ctx.lineTo(4, -10); ctx.closePath();
    ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
  }
  ctx.fillStyle = C.white; ctx.font = '900 92px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(Math.round(lv * 100) + '%', 0, 230);
}

/** big upright battery (graphic). s=1 → 300x520. level 0..1; col fill; wear 0..1 shrinks the usable inside (grey dead zone) */
export function bigBattery(x, y, s, level, o = {}) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-60, -300, 120, 50, 14); ctx.fillStyle = C.ink; ctx.fill();
  rr(-150, -260, 300, 520, 46); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.stroke();
  const inner = 484, wear = clamp(o.wear || 0), cap = inner * (1 - wear);
  if (wear > 0) { rr(-128, -238, 256, inner - cap, 30); ctx.fillStyle = '#B9C3CE'; ctx.fill();
    ctx.save(); rr(-128, -238, 256, inner - cap, 30); ctx.clip(); for (let k = -6; k < 12; k++) line([[-140 + k * 40, -250], [-40 + k * 40, -250 + 200]], '#A3AEBB', 10); ctx.restore(); }
  const lv = clamp(level), h = cap * lv;
  if (h > 0) { rr(-128, 246 - h, 256, h, 30); ctx.fillStyle = o.col || (lv < 0.2 ? C.red : FC.green); ctx.fill();
    rr(-128, 246 - h, 60, h, [30, 0, 0, 30]); ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fill(); }
  if (o.pct !== false) {
    ctx.fillStyle = C.ink; ctx.font = '900 96px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 14; ctx.strokeStyle = C.white; ctx.lineJoin = 'round';
    const txt = Math.round(lv * 100 * (o.pctScale || 1)) + '%'; ctx.strokeText(txt, 0, 0); ctx.fillText(txt, 0, 0);
  }
  ctx.restore();
}

/** one equation tile: word over a value. s=1 → 260x200 */
export function eqTile(x, y, s, word, value, bg = C.white, fg = C.ink, sc = 1) {
  if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-130, -100, 260, 200, 34); ctx.fillStyle = bg; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '900 92px Inter'; ctx.fillText(value, 0, -14);
  ctx.font = '900 40px Inter'; ctx.letterSpacing = '3px'; ctx.fillText(word, 0, 62); ctx.letterSpacing = '0px';
  ctx.restore();
}
/** a symbol (×, =) in ink */
export function sym(text, x, y, s = 1, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.fillStyle = C.ink; ctx.font = `900 ${110 * s}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y); ctx.restore();
}

/** charge graph: battery % over time, steep then flat. p 0..1 draws the curve; hi 0..1 highlights the slow tail in red. s=1 → 760x560 */
export function chargeCurve(x, y, s, p = 1, hi = 0, dotU = -1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-380, -280, 760, 560, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  const X0 = -300, X1 = 330, Y0 = 200, Y1 = -200;
  line([[X0, Y1 - 20], [X0, Y0], [X1 + 10, Y0]], C.ink, 8);
  ctx.fillStyle = C.ink; ctx.font = '900 36px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('TIME', (X0 + X1) / 2, Y0 + 44); ctx.save(); ctx.translate(X0 - 44, 0); ctx.rotate(-Math.PI / 2); ctx.fillText('BATTERY', 0, 0); ctx.restore();
  const f = (u) => 1 - Math.pow(1 - u, 2.6);   // % vs time
  const pt = (u) => [lerp(X0, X1, u), lerp(Y0, Y1, f(u) * 0.97)];
  const split = 0.45, n = 60;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); for (let i = 0; i <= n * clamp(p); i++) { const u = i / n; if (u > split) break; const [px, py] = pt(u); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.lineWidth = 18; ctx.strokeStyle = FC.green; ctx.stroke();
  if (p > split) {
    ctx.beginPath(); for (let i = Math.floor(n * split); i <= n * clamp(p); i++) { const [px, py] = pt(i / n); i === Math.floor(n * split) ? ctx.moveTo(px, py) : ctx.lineTo(px, py); }
    ctx.lineWidth = 18; ctx.strokeStyle = hi > 0 ? (hi > 0.5 ? C.red : '#E2925A') : FC.green; ctx.stroke();
  }
  if (dotU >= 0) { const [px, py] = pt(clamp(dotU)); circle(px, py, 22, C.ink); circle(px, py, 14, C.yellow); }
  ctx.restore();
}

/** round green check badge (or red X if bad). sc pops it */
export function checkBadge(x, y, s, sc = 1, bad = false) {
  if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 70, C.ink); circle(0, 0, 60, bad ? C.red : FC.green);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = C.white; ctx.lineWidth = 18;
  ctx.beginPath(); if (bad) { ctx.moveTo(-24, -24); ctx.lineTo(24, 24); ctx.moveTo(24, -24); ctx.lineTo(-24, 24); } else { ctx.moveTo(-28, 2); ctx.lineTo(-8, 24); ctx.lineTo(30, -22); }
  ctx.stroke(); ctx.restore();
}

/** a bold question mark that wobbles */
export function qMark(x, y, s, t = 0, a = 1) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.rotate(Math.sin(t * 5) * 0.15); ctx.scale(s, s);
  ctx.font = '900 160px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.strokeText('?', 0, 0); ctx.fillStyle = C.yellow; ctx.fillText('?', 0, 0);
  ctx.restore();
}
