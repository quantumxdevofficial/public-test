// Inside Out: PASSKEY components (browserCard, passkeyScreen, challengeCard, hacker, siteTag, passkeyIcon).
// Same flat look: flat fills, one darker shade, one light highlight, ink outlines only on graphics/cards.
// Sites are fictional ("coolshop.com" / look-alike "c00lshop.com"), no brand logos.
import { ctx, C, TAU, lerp, clamp, rr, circle, ell, line } from './lib.js';
import { key } from './https.js';
const MONO = "'DejaVu Sans Mono', monospace";
const GOLD = '#FFD43B', GOLD_D = '#E6B82E', GREEN = '#5BAE6A', BLUE = '#3A7BD5', BLUE_D = '#2F67BE';

/** the passkey symbol: a person with a key beside it. s = 1 → ~200 wide */
export function passkeyIcon(x, y, s, col = C.ink) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  circle(-40, -40, 42, col);
  ctx.beginPath(); ctx.moveTo(-110, 90); ctx.quadraticCurveTo(-110, 10, -40, 10); ctx.quadraticCurveTo(30, 10, 30, 90); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  ctx.lineWidth = 18; ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(70, -10, 30, 0, TAU); ctx.stroke();
  line([[70, 20], [70, 100]], col, 18); line([[70, 70], [94, 70]], col, 14); line([[70, 92], [90, 92]], col, 14);
  ctx.restore();
}

/** browser window card. s = 1 → 700x520, centred. url in the bar; fake = red look-alike page; hi 0..1 highlights the url */
export function browserCard(x, y, s, url = 'coolshop.com', o = {}) {
  if (s <= 0) return;
  const fake = !!o.fake, hi = o.hi || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-350, -260, 700, 520, 34); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.save(); rr(-350, -260, 700, 520, 34); ctx.clip();
  ctx.fillStyle = '#E4DCCB'; ctx.fillRect(-350, -260, 700, 110);
  for (const [k, c] of [[0, C.red], [1, GOLD], [2, GREEN]]) circle(-310 + k * 38, -205, 12, c);
  // address field
  rr(-190, -238, 510, 66, 33); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  if (hi > 0) { ctx.save(); ctx.globalAlpha = hi; rr(-184, -232, 498, 54, 27); ctx.fillStyle = fake ? '#F6C3C9' : GOLD; ctx.fill(); ctx.restore(); }
  ctx.font = '800 38px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = fake ? C.red : C.ink; ctx.fillText(url, -160, -203);
  // page: header + two product tiles + a button
  ctx.fillStyle = fake ? C.red : BLUE; ctx.fillRect(-350, -150, 700, 90);
  ctx.fillStyle = C.white; ctx.font = '900 44px Inter'; ctx.textAlign = 'center'; ctx.fillText(fake ? 'C00LSHOP' : 'COOLSHOP', 0, -104);
  for (const k of [-1, 1]) { rr(k * 160 - 130, -30, 260, 160, 20); ctx.fillStyle = '#EEF3F8'; ctx.fill(); circle(k * 160, 50, 46, k < 0 ? C.pink : GOLD); }
  rr(-200, 160, 400, 70, 35); ctx.fillStyle = fake ? C.red : C.ink; ctx.fill();
  ctx.fillStyle = C.white; ctx.font = '900 32px Inter'; ctx.fillText('SIGN IN', 0, 196);
  ctx.restore();
  ctx.restore();
}

/** phone screen (for K.phone): a site's sign-in page with a passkey button. press 0..1 darkens the button, state 1 = signed in */
export const passkeyScreen = (state = 0, press = 0) => () => {
  ctx.fillStyle = '#DCEEF6'; ctx.fillRect(-166, -350, 332, 700);
  ctx.fillStyle = BLUE; ctx.fillRect(-166, -350, 332, 140);
  ctx.fillStyle = C.white; ctx.font = '900 38px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('COOLSHOP', 0, -262);
  if (state === 1) {
    circle(0, -10, 100, GREEN);
    ctx.lineWidth = 22; ctx.strokeStyle = C.white; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(-44, -10); ctx.lineTo(-12, 24); ctx.lineTo(48, -42); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.font = '900 40px Inter'; ctx.fillText('SIGNED IN', 0, 150);
    return;
  }
  ctx.fillStyle = C.ink; ctx.font = '900 40px Inter'; ctx.fillText('Sign in', 0, -140);
  passkeyIcon(0, -10, 0.75, BLUE_D);
  rr(-140, 120, 280, 84, 42); ctx.fillStyle = press > 0.5 ? '#000' : C.ink; ctx.fill();
  ctx.fillStyle = C.white; ctx.font = '900 28px Inter'; ctx.fillText('USE PASSKEY', 0, 163);
  ctx.fillStyle = '#7A7A80'; ctx.font = '700 22px Inter'; ctx.fillText('no password needed', 0, 250);
};

/** the random challenge. s = 1 → 520x280. signed 0..1 stamps a gold "SIGNED" seal; ok 0..1 swaps the seal border to a green tick */
export function challengeCard(x, y, s, code = '7F3A 91C2', signed = 0, rot = 0, ok = 0) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-260, -140, 520, 280, 30); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = '#7A7A80'; ctx.font = '900 30px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('CHALLENGE', 0, -90);
  ctx.fillStyle = C.ink; ctx.font = `700 76px ${MONO}`; ctx.fillText(code, 0, 0);
  if (signed > 0) {
    const k = clamp(signed);
    ctx.save(); ctx.translate(190, 100); ctx.rotate(-0.25); ctx.scale(lerp(1.8, 1, k), lerp(1.8, 1, k)); ctx.globalAlpha = k;
    circle(0, 0, 92, C.ink); circle(0, 0, 82, ok > 0.5 ? GREEN : GOLD); circle(0, 0, 62, ok > 0.5 ? '#4E9A5C' : GOLD_D);
    if (ok > 0.5) { ctx.lineWidth = 16; ctx.strokeStyle = C.white; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(-8, 24); ctx.lineTo(34, -24); ctx.stroke(); }
    else { ctx.fillStyle = C.ink; ctx.font = '900 30px Inter'; ctx.fillText('SIGNED', 0, 2); }
    ctx.restore();
  }
  ctx.restore();
}

/** a faceless hooded hacker. s = 1 → ~420 tall, origin = chest. grab 0..1 raises the hands */
export function hacker(x, y, s, t = 0, grab = 0) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const HOOD = '#2A2F3A', HOOD_D = '#1E222B';
  for (const sd of [-1, 1]) line([[sd * 90, -40], [sd * lerp(130, 150, grab), lerp(120, -60, grab)]], HOOD_D, 46);
  rr(-120, -60, 240, 260, [80, 80, 20, 20]); ctx.fillStyle = HOOD; ctx.fill();
  rr(40, -60, 80, 260, [0, 80, 20, 0]); ctx.fillStyle = HOOD_D; ctx.fill();
  ell(0, -150, 112, 120, HOOD); ell(0, -140, 78, 86, '#11141A');
  const bl = Math.sin(t * 2.3) > 0.96 ? 0.2 : 1;
  for (const sd of [-1, 1]) ell(sd * 28, -146, 13, 9 * bl, C.white);
  ctx.restore();
}

/** a gold luggage-style tag on a string from (ax, ay) to the tag at (x, y), with text */
export function siteTag(ax, ay, x, y, text, s = 1, a = 1) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a);
  line([[ax, ay], [x, y - 40 * s]], C.ink, 6);
  ctx.translate(x, y); ctx.scale(s, s);
  ctx.font = '900 40px Inter'; const w = ctx.measureText(text).width + 70;
  ctx.beginPath(); ctx.moveTo(-w / 2 + 30, -44); ctx.lineTo(w / 2, -44); ctx.lineTo(w / 2, 44); ctx.lineTo(-w / 2 + 30, 44); ctx.lineTo(-w / 2, 0); ctx.closePath();
  ctx.fillStyle = GOLD; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  circle(-w / 2 + 34, 0, 9, C.ink);
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 16, 3);
  ctx.restore();
}

/** passkey key: the gold key with a small person badge on the bow (private key) */
export function privateKey(x, y, s, rot = 0) {
  if (s <= 0) return;
  key(x, y, s, rot, GOLD);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.translate(-90, 0);
  ctx.rotate(-rot); circle(0, -8, 11, C.ink); ctx.beginPath(); ctx.arc(0, 18, 16, Math.PI, TAU); ctx.fillStyle = C.ink; ctx.fill();
  ctx.restore();
}
