// (23/30) Health checks and failover components. Flat Inside Out look: flat fills, one darker shade, ink outlines on graphics.
// pitch (side-view sports field with a sideline bench), athlete (flat footballer with jersey number, thumbs-up,
// running legs, tired face), coachCap + whistle (worn by K.man), ecgCard (heartbeat monitor: green beat / red flat),
// statusDot (green/red health light), thumbIcon (thumbs-up glyph), pingRing (expanding check ring).
import { ctx, C, W, H, TAU, lerp, clamp, rr, circle, ell, line, fillAll } from './lib.js';

const GRASS = '#7FC36E', GRASS_D = '#6CB25C', GRASS_L = '#93D082', GREEN = '#5BAE6A', GREEN_D = '#3F8A4E';
const WOOD = '#C8734A', WOOD_D = '#A65C38';
export const HC_GREEN = GREEN;

/** sports field, side view: sky, far stand, striped grass from `horizon`, white sideline, optional bench at (bx). */
export function pitch(horizon = 760, { bench = false, bx = 860 } = {}) {
  fillAll(C.sky);
  ell(240, 230, 120, 44, C.white); ell(310, 210, 80, 50, C.white); ell(860, 330, 100, 36, C.white);
  // far stand (flat blocks with tiny crowd dots)
  rr(-300, horizon - 170, W + 600, 170, 0); ctx.fillStyle = '#9FB3C8'; ctx.fill();
  rr(-300, horizon - 170, W + 600, 26, 0); ctx.fillStyle = '#8399B0'; ctx.fill();
  for (let k = 0; k < 40; k++) circle(-40 + k * 31, horizon - 100 + (k % 3) * 26, 10, [C.red, C.yellow, C.white, C.shirt][k % 4]);
  // grass with mowing stripes
  ctx.fillStyle = GRASS; ctx.fillRect(-300, horizon, W + 600, H + 600);
  for (let k = 0; k < 8; k++) { ctx.fillStyle = k % 2 ? GRASS_D : GRASS_L; ctx.globalAlpha = 0.5; ctx.fillRect(-300, horizon + 60 + k * 150, W + 600, 75); }
  ctx.globalAlpha = 1;
  ctx.fillStyle = C.white; ctx.fillRect(-300, horizon + 20, W + 600, 12);
  if (bench) {
    const by = horizon + 30;
    rr(bx - 200, by - 150, 400, 40, 12); ctx.fillStyle = WOOD; ctx.fill();
    rr(bx - 200, by - 110, 400, 14, 6); ctx.fillStyle = WOOD_D; ctx.fill();
    for (const lx of [-170, 150]) { rr(bx + lx, by - 100, 20, 100, 6); ctx.fillStyle = C.ink; ctx.fill(); }
  }
}

/** thumbs-up glyph (fist + thumb), s = 1 → ~90 px. col = skin */
export function thumbIcon(x, y, s, col = C.skin, rot = 0) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-34, -64, 30, 66, 15); ctx.fillStyle = col; ctx.fill();                    // thumb up
  rr(-40, -10, 80, 62, 18); ctx.fill();                                         // fist
  for (let k = 0; k < 3; k++) line([[2, 4 + k * 16], [36, 4 + k * 16]], C.skinShade, 5);
  ctx.restore();
}

/**
 * A footballer. origin = waist; at s = 1 head top ≈ -300, feet ≈ +190.
 * o = { col (jersey), num, thumb 0..1 (right arm up with thumbs-up), run (phase, swings legs/arms; null = standing),
 *   tired 0..1 (droopy eyes, sweat), face (-1 left / 1 right), mouth ('smile'|'flat'|'o'), wave 0..1 (left arm up) }
 */
export function athlete(x, y, s, o = {}) {
  if (s <= 0) return;
  const col = o.col || C.red, shade = o.shade || 'rgba(0,0,0,0.15)', f = o.face || 1, tired = o.tired || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * f, s);
  const ph = o.run, sw = ph == null ? 0 : Math.sin(ph);
  ctx.lineCap = 'round';
  // legs (socks + boots)
  for (const sd of [-1, 1]) {
    const a = sw * 0.55 * sd, hx = sd * 30, hy = 40;
    const fx = hx + Math.sin(a) * 150, fy = hy + Math.cos(a) * 150;
    line([[hx, hy], [fx, fy]], C.skin, 40);
    line([[lerp(hx, fx, 0.55), lerp(hy, fy, 0.55)], [fx, fy]], C.white, 42);
    ell(fx + 18, fy + 8, 34, 16, C.ink);
  }
  rr(-70, 0, 140, 70, 14); ctx.fillStyle = C.white; ctx.fill();                 // shorts
  rr(-70, 50, 140, 20, 8); ctx.fillStyle = '#E2DCD0'; ctx.fill();
  // back arm
  const armL = o.wave ? [[-70, -150], [-150, -260 * clamp(o.wave) - 40 * (1 - clamp(o.wave))]] : [[-70, -150], [-96 - sw * 40, -30]];
  line(armL, C.skin, 34);
  // jersey
  rr(-84, -190, 168, 200, [40, 40, 12, 12]); ctx.fillStyle = col; ctx.fill();
  rr(30, -190, 54, 200, [0, 40, 12, 0]); ctx.fillStyle = shade; ctx.fill();
  if (o.num != null) { ctx.fillStyle = C.white; ctx.font = '900 92px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.save(); ctx.scale(f, 1); ctx.fillText(String(o.num), 0, -80); ctx.restore(); }
  // front arm: thumbs-up blend
  const th = clamp(o.thumb || 0);
  const ex = lerp(110 + sw * 40, 150, th), ey = lerp(-60, -150, th), hx2 = lerp(100 + sw * 50, 150, th), hy2 = lerp(-10, -250, th);
  line([[70, -160], [ex, ey]], C.skin, 34); line([[ex, ey], [hx2, hy2]], C.skin, 32);
  line([[70, -165], [lerp(70, ex, 0.4), lerp(-165, ey, 0.4)]], col, 50);
  if (th > 0.6) thumbIcon(hx2 + 6, hy2 - 10, 0.75 * clamp((th - 0.6) / 0.4));
  else circle(hx2, hy2, 22, C.skin);
  // head
  ctx.save(); ctx.translate(0, -250);
  ell(0, -20, 62, 50, C.hair); circle(0, 4, 56, C.skin); ell(-6, -36, 58, 28, C.hair);
  const eyY = 6;
  if (tired > 0.5) { for (const sd of [-1, 1]) line([[sd * 22 + 10, eyY], [sd * 22 + 26, eyY]], C.ink, 7); }
  else for (const sd of [-1, 1]) { ell(sd * 20 + 14, eyY, 7, 9, C.ink); }
  const m = o.mouth || (tired > 0.5 ? 'o' : 'smile');
  ctx.strokeStyle = C.mouth; ctx.lineWidth = 6;
  if (m === 'smile') { ctx.beginPath(); ctx.moveTo(4, 30); ctx.quadraticCurveTo(18, 42, 34, 30); ctx.stroke(); }
  else if (m === 'flat') line([[6, 34], [32, 34]], C.mouth, 6);
  else ell(20, 34, 9, 11, C.mouth);
  if (tired > 0) { ctx.globalAlpha = clamp(tired); ctx.beginPath(); ctx.moveTo(-50, -20); ctx.quadraticCurveTo(-64, 0, -50, 8); ctx.quadraticCurveTo(-36, 0, -50, -20); ctx.fillStyle = '#7FC8E0'; ctx.fill(); ctx.globalAlpha = 1; }
  ctx.restore();
  ctx.restore();
}

/** coach's cap on K.man (pass the man's x, y, s) */
export function coachCap(mx, my, s, col = C.red) {
  ctx.save(); ctx.translate(mx, my - 350 * s); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, -40, 112, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  rr(-40, -50, 200, 28, 14); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fill();
  rr(-30, -56, 210, 26, 13); ctx.fillStyle = col; ctx.fill();
  circle(0, -152, 12, C.white);
  ctx.restore();
}
/** whistle on a cord around K.man's neck (pass the man's x, y, s); blow 0..1 puts it at the mouth */
export function whistle(mx, my, s, blow = 0) {
  ctx.save(); ctx.translate(mx, my); ctx.scale(s, s);
  const wx = lerp(10, 30, blow), wy = lerp(-150, -282, blow);
  ctx.beginPath(); ctx.moveTo(-46, -214); ctx.quadraticCurveTo(-10, -150, wx, wy); ctx.quadraticCurveTo(30, -170, 46, -214);
  ctx.strokeStyle = C.yellow; ctx.lineWidth = 6; ctx.stroke();
  rr(wx - 26, wy - 18, 60, 36, 16); ctx.fillStyle = '#B8C0CC'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
  circle(wx + 2, wy, 8, C.ink);
  ctx.restore();
}

/** heartbeat monitor card. s = 1 → 520x300. alive 1 = green beating line, 0 = red flat line. label below */
export function ecgCard(x, y, s, t, alive = 1, label = null, sc = 1) {
  if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-260, -150, 520, 300, 34); ctx.fillStyle = C.navy; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-230, -120, 460, 240, 20); ctx.fillStyle = '#13263D'; ctx.fill();
  ctx.save(); rr(-230, -120, 460, 240, 20); ctx.clip();
  ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 3;
  for (let gx = -230; gx < 230; gx += 46) { ctx.beginPath(); ctx.moveTo(gx, -120); ctx.lineTo(gx, 120); ctx.stroke(); }
  const ok = alive >= 0.5, colr = ok ? '#6BE38A' : C.red;
  ctx.beginPath();
  for (let px = -230; px <= 230; px += 4) {
    let yy = 10;
    if (ok) { const u = (((px + 230) / 460 - t * 0.9) % 1 + 1) % 1, k = (u * 2) % 1;
      if (k > 0.40 && k < 0.45) yy = 10 - (k - 0.40) / 0.05 * 90; else if (k >= 0.45 && k < 0.5) yy = -80 + (k - 0.45) / 0.05 * 150;
      else if (k >= 0.5 && k < 0.55) yy = 70 - (k - 0.5) / 0.05 * 60; else if (k > 0.65 && k < 0.75) yy = 10 - Math.sin((k - 0.65) / 0.1 * Math.PI) * 22; }
    px === -230 ? ctx.moveTo(px, yy) : ctx.lineTo(px, yy);
  }
  ctx.lineJoin = 'round'; ctx.strokeStyle = colr; ctx.lineWidth = 10; ctx.stroke();
  ctx.restore();
  ctx.restore();
  if (label) { ctx.save(); ctx.translate(x, y + 190 * s * sc); ctx.scale(s * sc, s * sc);
    ctx.font = '900 48px Inter'; ctx.letterSpacing = '3px'; const w = ctx.measureText(label).width + 60;
    rr(-w / 2, -38, w, 76, 38); ctx.fillStyle = alive >= 0.5 ? GREEN : C.red; ctx.fill();
    ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 3); ctx.letterSpacing = '0px'; ctx.restore(); }
}

/** round health light with ink ring: ok 1 = green, 0 = red. sc pops it */
export function statusDot(x, y, r, ok = 1, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  circle(0, 0, r + 8, C.ink); circle(0, 0, r, ok >= 0.5 ? GREEN : C.red); circle(-r * 0.3, -r * 0.3, r * 0.25, 'rgba(255,255,255,0.5)');
  ctx.restore();
}

/** expanding ring (a health-check ping arriving). u 0..1 */
export function pingRing(x, y, r, u, col = C.yellow) {
  if (u <= 0 || u >= 1) return;
  ctx.save(); ctx.globalAlpha = 1 - u; ctx.lineWidth = 12; ctx.strokeStyle = col;
  ctx.beginPath(); ctx.arc(x, y, r * (0.4 + u), 0, TAU); ctx.stroke(); ctx.restore();
}
