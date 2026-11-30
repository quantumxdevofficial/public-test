// SIM card components (What Does a SIM Card Actually Do?). Same flat Inside Out look:
// flat fills, one darker shade, one light highlight, ink outlines only on graphics.
// simCard, simContacts, bigSimCard1991, simSizes, passport
import { ctx, C, TAU, lerp, clamp, rr, circle, ell, line } from './lib.js';

const GOLD = '#E8B84A', GOLD_D = '#B98A24', GOLD_L = '#FFE27A', PLAST = '#F7F7F9', PLAST_D = '#D9DCE3';
const CARD = '#3A7BD5', CARD_D = '#2F67BE';
export const SIM_GOLD = GOLD;

const T = (txt, x, y, size, col, align = 'center', weight = 900) => {
  ctx.font = `${weight} ${size}px Inter`; ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y);
};
/** SIM outline path: w x h centred, top-right corner cut */
function simPath(w, h, cut, r) {
  const x0 = -w / 2, y0 = -h / 2, x1 = w / 2, y1 = h / 2;
  ctx.beginPath(); ctx.moveTo(x0 + r, y0); ctx.lineTo(x1 - cut, y0); ctx.lineTo(x1, y0 + cut); ctx.lineTo(x1, y1 - r);
  ctx.arcTo(x1, y1, x1 - r, y1, r); ctx.lineTo(x0 + r, y1); ctx.arcTo(x0, y1, x0, y1 - r, r); ctx.lineTo(x0, y0 + r); ctx.arcTo(x0, y0, x0 + r, y0, r); ctx.closePath();
}
/** gold contact pad with 8 segments. s = 1 → 200x160. glow 0..1 */
export function simContacts(x, y, s, glow = 0, xr = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (glow > 0) { ctx.save(); ctx.globalAlpha = 0.45 * glow; rr(-130, -110, 260, 220, 40); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore(); }
  const fill = xr ? 'rgba(79,209,232,0.18)' : (glow > 0.5 ? GOLD_L : GOLD), st = xr ? C.cyan : GOLD_D;
  rr(-100, -80, 200, 160, 26); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = st; ctx.stroke();
  line([[-100, -26], [-30, -26]], st, 6); line([[-100, 26], [-30, 26]], st, 6);
  line([[30, -26], [100, -26]], st, 6); line([[30, 26], [100, 26]], st, 6);
  line([[-30, -80], [-30, 80]], st, 6); line([[30, -80], [30, 80]], st, 6);
  ctx.restore();
}
/** a nano SIM card, portrait. s = 1 → 300x400. o: { xr 0..1 (x-ray: navy, cyan outline, chip die inside), glow 0..1 (die lit),
 *  shadow } */
export function simCard(x, y, s, rot = 0, o = {}) {
  if (s <= 0) return;
  const { xr = 0, glow = 0, shadow = true } = o;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round';
  if (shadow) { ctx.save(); ctx.globalAlpha = 0.16; ctx.translate(14, 18); simPath(300, 400, 80, 30); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore(); }
  if (xr < 1) {
    ctx.save(); ctx.globalAlpha = 1 - xr;
    simPath(300, 400, 80, 30); ctx.fillStyle = PLAST; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.save(); simPath(300, 400, 80, 30); ctx.clip(); ctx.beginPath(); ctx.moveTo(150, -100); ctx.lineTo(150, 200); ctx.lineTo(-60, 200); ctx.closePath(); ctx.fillStyle = PLAST_D; ctx.fill(); ctx.restore();
    simPath(300, 400, 80, 30); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    simContacts(0, 10, 1, glow);
    ctx.restore();
  }
  if (xr > 0) {
    ctx.save(); ctx.globalAlpha = clamp(xr);
    simPath(300, 400, 80, 30); ctx.fillStyle = C.xnavy; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.cyan; ctx.stroke();
    simContacts(0, 10, 1, 0, true);
    // the chip die under the contacts
    const g = clamp(glow);
    rr(-48, -38, 96, 96, 12); ctx.fillStyle = g > 0 ? `rgba(255,212,59,${0.35 + 0.65 * g})` : 'rgba(79,209,232,0.35)'; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = g > 0 ? C.yellow : C.cyan; ctx.stroke();
    for (let k = -1; k <= 1; k++) { line([[-48, 10 + k * 26], [-66, 10 + k * 26]], g > 0 ? C.yellow : C.cyan, 5); line([[48, 10 + k * 26], [66, 10 + k * 26]], g > 0 ? C.yellow : C.cyan, 5); }
    ctx.restore();
  }
  ctx.restore();
}
/** the 1991 SIM: a credit-card-sized white card with a breakout SIM outline on the left.
 *  s = 1 → 600x380. out 0..1 = the small plug-in SIM lifts out of the card. label shown top right */
export function bigSimCard1991(x, y, s, rot = 0, out = 0, label = '1991') {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round';
  ctx.save(); ctx.globalAlpha = 0.16; rr(-284, -170, 600, 380, 34); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
  rr(-300, -190, 600, 380, 34); ctx.fillStyle = PLAST; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.save(); rr(-300, -190, 600, 380, 34); ctx.clip(); ctx.fillStyle = C.red; ctx.fillRect(-300, -190, 600, 70); ctx.restore();
  rr(-300, -190, 600, 380, 34); ctx.stroke();
  T('SIM', -260, -155, 40, C.white, 'left');
  T(label, 250, 120, 60, C.ink, 'right');
  // breakout outline + hole
  ctx.save(); ctx.translate(-150, 40); ctx.setLineDash([12, 10]); simPath(150, 200, 40, 16); ctx.lineWidth = 5; ctx.strokeStyle = '#9AA0AC'; ctx.stroke(); ctx.restore();
  if (out > 0) { ctx.save(); ctx.translate(-150, 40); simPath(150, 200, 40, 16); ctx.fillStyle = '#E4E6EB'; ctx.fill(); ctx.restore(); }
  ctx.restore();
  // the plug-in, lifted
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  simCard(-150 + out * 40, 40 - out * 260, 0.5, out * 0.25, { shadow: out > 0 });
  ctx.restore();
}
/** row of SIM sizes shrinking (mini, micro, nano). p = how many shown (0..3) */
export function simSizes(x, y, s, p = 3) {
  const sizes = [[-330, 1.0, 'MINI'], [0, 0.78, 'MICRO'], [290, 0.58, 'NANO']];
  sizes.forEach(([dx, sc, lab], k) => {
    const a = clamp(p - k); if (a <= 0) return;
    simCard(x + dx * s, y, s * sc * (0.6 + 0.4 * a), 0, {});
    T(lab, x + dx * s, y + 260 * s, 46 * s, C.ink);
  });
}
/** passport booklet. s = 1 → 340x460. sim = show a SIM card on the cover */
export function passport(x, y, s, rot = 0, sim = true) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.save(); ctx.globalAlpha = 0.16; rr(-156, -212, 340, 460, 26); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
  rr(-170, -230, 340, 460, 26); ctx.fillStyle = C.navy; ctx.fill();
  rr(-170, -230, 34, 460, [26, 0, 0, 26]); ctx.fillStyle = '#1C2C44'; ctx.fill();
  T('PASSPORT', 15, -170, 40, GOLD);
  ctx.strokeStyle = GOLD; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(15, -30, 80, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(15, -30, 36, 80, 0, 0, TAU); ctx.stroke();
  line([[-65, -30], [95, -30]], GOLD, 7);
  if (sim) simCard(15, 140, 0.32, 0, { shadow: false });
  ctx.restore();
}
