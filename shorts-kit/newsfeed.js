// (27/30) Design a news feed: components. Flat fills, one darker shade, one highlight, ink outlines on graphics.
// avatar (round profile pic, optional celebrity star + shades), feedPost (mini social post), newspaper (rolled paper),
// feedList (phone screen: a list of post cards with ranks), starBadge, crowdDots (a sea of follower heads), satchel
import { ctx, C, TAU, lerp, clamp, rr, circle, ell, line } from './lib.js';

export const GOLD = '#F2B233', GOLD_D = '#C98E1E';
export const FEED_COLS = ['#F29A3A', '#5BAE6A', '#3A7BD5', '#E57A8A', '#9B6BD3', '#4FB3A9'];

/** five-point star. s = 1 → 100 wide */
export function starBadge(x, y, s, col = GOLD, a = 1, rot = 0) {
  if (s <= 0 || a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= a;
  const path = (r1, r2) => { ctx.beginPath(); for (let i = 0; i < 10; i++) { const an = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? r2 : r1; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); } ctx.closePath(); };
  path(56, 24); ctx.fillStyle = C.ink; ctx.fill();
  path(46, 19); ctx.fillStyle = col; ctx.fill();
  ell(-10, -14, 9, 5, '#FFE7A8', -0.5);
  ctx.restore();
}

/** round profile picture. s = 1 → 160 wide. o = { star (celebrity: gold ring, shades, star), sc (pop), hair } */
export function avatar(x, y, s, col = FEED_COLS[0], o = {}) {
  const sc = o.sc ?? 1; if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 86, o.star ? GOLD_D : C.ink);
  circle(0, 0, 78, o.star ? GOLD : C.white);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 70, 0, TAU); ctx.clip();
  circle(0, 0, 70, col);
  ell(0, 78, 58, 44, C.white); ell(0, 78, 58, 44, 'rgba(26,26,30,0.18)');
  circle(0, -6, 32, C.skin);
  ctx.beginPath(); ctx.arc(0, -14, 33, Math.PI, TAU); ctx.fillStyle = o.hair || C.hair; ctx.fill();
  if (o.star) { rr(-30, -14, 26, 14, 6); ctx.fillStyle = C.ink; ctx.fill(); rr(4, -14, 26, 14, 6); ctx.fill(); line([[-6, -8], [6, -8]], C.ink, 4); }
  else { circle(-11, -4, 4, C.ink); circle(11, -4, 4, C.ink); }
  ctx.restore();
  if (o.star) starBadge(58, -58, 0.55);
  ctx.restore();
}

/** a mini social post card. s = 1 → 220 x 260. o = { rot, sc, star (celebrity post), heart 0..1, a } */
export function feedPost(x, y, s, col = FEED_COLS[0], o = {}) {
  const sc = o.sc ?? 1; if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s * sc, s * sc); ctx.globalAlpha *= (o.a ?? 1);
  rr(-114, -134, 228, 268, 20); ctx.fillStyle = C.ink; ctx.fill();
  rr(-106, -126, 212, 252, 14); ctx.fillStyle = C.white; ctx.fill();
  circle(-80, -100, 16, o.star ? GOLD : col); rr(-56, -108, 90, 16, 8); ctx.fillStyle = '#D9D4CA'; ctx.fill();
  if (o.star) starBadge(-68, -112, 0.22);
  ctx.save(); rr(-94, -76, 188, 150, 10); ctx.clip();
  ctx.fillStyle = col; ctx.fillRect(-94, -76, 188, 150);
  circle(48, -38, 20, '#FFF3C4');
  ctx.beginPath(); ctx.moveTo(-100, 74); ctx.quadraticCurveTo(-40, 0, 10, 40); ctx.quadraticCurveTo(50, 10, 100, 40); ctx.lineTo(100, 74); ctx.closePath();
  ctx.fillStyle = 'rgba(26,26,30,0.22)'; ctx.fill();
  ctx.restore();
  // heart (outline → red)
  const hp = o.heart || 0;
  ctx.save(); ctx.translate(-74, 100); ctx.scale(0.24 * (1 + 0.3 * Math.sin(clamp(hp) * Math.PI)), 0.24 * (1 + 0.3 * Math.sin(clamp(hp) * Math.PI)));
  ctx.beginPath(); ctx.moveTo(0, 70); ctx.bezierCurveTo(-150, -20, -90, -130, 0, -60); ctx.bezierCurveTo(90, -130, 150, -20, 0, 70);
  if (hp > 0) { ctx.fillStyle = C.red; ctx.fill(); } else { ctx.lineWidth = 22; ctx.strokeStyle = C.ink; ctx.stroke(); }
  ctx.restore();
  rr(-40, 92, 120, 14, 7); ctx.fillStyle = '#E2DCD0'; ctx.fill();
  ctx.restore();
}

/** a rolled-up newspaper. s = 1 → 220 x 90 */
export function newspaper(x, y, s, rot = 0, sc = 1) {
  if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  rr(-110, -45, 220, 90, 40); ctx.fillStyle = '#E9E4D8'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-110, -45, 60, 90, [40, 0, 0, 40]); ctx.fillStyle = '#D6CFBE'; ctx.fill();
  for (const yy of [-18, 0, 18]) line([[-30, yy], [80, yy]], '#9A9384', 6);
  rr(-8, -45, 22, 90, 0); ctx.fillStyle = C.red; ctx.fill();
  ctx.restore();
}

/** paperboy's satchel on K.man (pass the man's x, y, s) */
export function satchel(mx, my, s) {
  ctx.save(); ctx.translate(mx, my); ctx.scale(s, s);
  line([[-140, -190], [110, 120]], '#8A5A3A', 24);
  rr(40, 70, 170, 140, 22); ctx.fillStyle = '#B9774C'; ctx.fill(); rr(40, 70, 170, 50, [22, 22, 6, 6]); ctx.fillStyle = '#8A5A3A'; ctx.fill();
  newspaper(90, 60, 0.55, -0.3); newspaper(160, 56, 0.55, 0.25);
  ctx.restore();
}

/**
 * phone screen (for K.phone) with a vertical list of post rows. rows = [{ col, star, y (slot, float), a, num, heart }]
 * slot 0 is the top row; each row is 150 tall. o = { title, spin (0..1 loading spinner overlay), t }
 */
export function feedList(rows = [], o = {}) {
  ctx.fillStyle = '#F7F4EE'; ctx.fillRect(-166, -350, 332, 700);
  ctx.fillStyle = C.white; ctx.fillRect(-166, -350, 332, 80);
  ctx.fillStyle = C.ink; ctx.font = '900 34px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(o.title || 'Feed', -140, -310);
  circle(130, -310, 16, C.red);
  for (const r of rows) {
    if ((r.a ?? 1) <= 0) continue;
    const y = -200 + r.y * 160;
    ctx.save(); ctx.globalAlpha *= (r.a ?? 1); ctx.translate(r.x || 0, y);
    rr(-150, -70, 300, 144, 16); ctx.fillStyle = C.white; ctx.fill();
    if (r.hi) { ctx.lineWidth = 8; ctx.strokeStyle = C.yellow; ctx.stroke(); }
    rr(-136, -58, 120, 120, 12); ctx.fillStyle = r.col; ctx.fill();
    circle(-50, -30, 14, '#FFF3C4');
    ctx.beginPath(); ctx.moveTo(-136, 62); ctx.quadraticCurveTo(-96, 6, -56, 36); ctx.quadraticCurveTo(-36, 20, -16, 34); ctx.lineTo(-16, 62); ctx.closePath(); ctx.fillStyle = 'rgba(26,26,30,0.22)'; ctx.fill();
    circle(18, -36, 16, r.star ? GOLD : r.col); rr(42, -46, 90, 18, 9); ctx.fillStyle = '#D9D4CA'; ctx.fill();
    rr(4, -2, 128, 14, 7); ctx.fill(); rr(4, 22, 90, 14, 7); ctx.fill();
    if (r.star) starBadge(28, -48, 0.24);
    if (r.heart) { ctx.save(); ctx.translate(120, 40); ctx.scale(0.16, 0.16); ctx.beginPath(); ctx.moveTo(0, 70); ctx.bezierCurveTo(-150, -20, -90, -130, 0, -60); ctx.bezierCurveTo(90, -130, 150, -20, 0, 70); ctx.fillStyle = C.red; ctx.fill(); ctx.restore(); }
    if (r.num != null) { circle(-136, -58, 26, C.ink); ctx.fillStyle = C.yellow; ctx.font = '900 30px Inter'; ctx.textAlign = 'center'; ctx.fillText(String(r.num), -136, -56); }
    ctx.restore();
  }
  if (o.spin > 0) {
    ctx.save(); ctx.globalAlpha = 0.75 * o.spin; ctx.fillStyle = '#F7F4EE'; ctx.fillRect(-166, -270, 332, 620); ctx.globalAlpha = o.spin;
    ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.strokeStyle = '#D9D4CA'; ctx.beginPath(); ctx.arc(0, 30, 60, 0, TAU); ctx.stroke();
    ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, 30, 60, (o.t || 0) * 6, (o.t || 0) * 6 + 1.6); ctx.stroke();
    ctx.restore();
  }
}

/** a sea of tiny follower heads filling a box (p 0..1 = how much has filled, row by row from the bottom) */
export function crowdDots(x, y, w, h, p = 1, t = 0, r = 26) {
  const cols = Math.floor(w / (r * 2.3)), rows = Math.floor(h / (r * 2.5)), n = cols * rows, k = Math.floor(clamp(p) * n);
  for (let i = 0; i < k; i++) {
    const row = rows - 1 - Math.floor(i / cols), c = i % cols;
    const cx = x + (c + 0.5 + (row % 2) * 0.4) * (w / cols), cy = y + (row + 0.5) * (h / rows) + Math.sin(t * 4 + i) * 3;
    const col = FEED_COLS[(i * 7) % FEED_COLS.length];
    ell(cx, cy + r * 0.9, r * 0.95, r * 0.6, col);
    circle(cx, cy, r * 0.62, C.skin);
    ctx.beginPath(); ctx.arc(cx, cy - r * 0.2, r * 0.64, Math.PI, TAU); ctx.fillStyle = C.hair; ctx.fill();
  }
}
