// (26/30) Design a chat app: components. Flat fills, one darker shade, one highlight, ink outlines on graphics.
// postOffice (24/7 post office building), ticks (grey/blue message ticks), chatTicks (phone chat screen whose
// bubbles carry ticks), poof (a soft delete cloud)
import { ctx, C, lerp, clamp, rr, circle, ell } from './lib.js';

const GREEN = '#5BAE6A', TICK_GREY = '#8A93A3', TICK_BLUE = '#34B7F1', BRICK = '#D9785B', BRICK_D = '#B95E44';

/** a post office building. s = 1 → 640 wide x 620 tall, (x, y) = bottom centre. open24 shows an "OPEN 24/7" sign */
export function postOffice(x, y, s, t = 0, open24 = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-320, -480, 640, 480, 10); ctx.fillStyle = BRICK; ctx.fill();
  rr(220, -480, 100, 480, [0, 10, 0, 0]); ctx.fillStyle = BRICK_D; ctx.fill();
  // roof
  ctx.beginPath(); ctx.moveTo(-360, -470); ctx.lineTo(0, -640); ctx.lineTo(360, -470); ctx.closePath(); ctx.fillStyle = C.navy; ctx.fill();
  // sign
  rr(-200, -440, 400, 90, 18); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = C.ink; ctx.font = '900 60px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('POST', 0, -393);
  // windows (lit, night-and-day)
  for (const wx of [-230, 150]) { rr(wx, -310, 90, 110, 10); ctx.fillStyle = '#FFE58A'; ctx.fill(); rr(wx, -310, 90, 30, [10, 10, 0, 0]); ctx.fillStyle = '#FFF3C4'; ctx.fill(); }
  // door
  rr(-80, -250, 160, 250, [60, 60, 0, 0]); ctx.fillStyle = '#7A4A2E'; ctx.fill();
  rr(-60, -226, 120, 226, [48, 48, 0, 0]); ctx.fillStyle = '#FFE58A'; ctx.fill();
  // open sign
  if (open24 > 0) {
    ctx.save(); ctx.translate(0, -150); ctx.rotate(Math.sin(t * 3) * 0.05); ctx.scale(open24, open24);
    rr(-110, -36, 220, 72, 14); ctx.fillStyle = GREEN; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.white; ctx.font = '900 38px Inter'; ctx.fillText('OPEN 24/7', 0, 2);
    ctx.restore();
  }
  // mailbox
  rr(250, -150, 80, 150, [40, 40, 6, 6]); ctx.fillStyle = C.red; ctx.fill(); rr(262, -110, 56, 12, 6); ctx.fillStyle = C.ink; ctx.fill();
  ctx.restore();
}

/** message ticks: n = 1 or 2 check marks. s = 1 → ~70x40. blue = 0..1 (grey → WhatsApp-like blue). sc pops */
export function ticks(x, y, s, n = 1, blue = 0, sc = 1) {
  if (s * sc <= 0 || n <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const col = blue > 0.5 ? TICK_BLUE : TICK_GREY;
  const one = (dx) => { ctx.beginPath(); ctx.moveTo(dx - 22, 0); ctx.lineTo(dx - 8, 14); ctx.lineTo(dx + 20, -18); ctx.lineWidth = 9; ctx.strokeStyle = col; ctx.stroke(); };
  if (n >= 2) { one(-10); one(12); } else one(0);
  ctx.restore();
}

/** a chat screen for phone(): header with a name; msgs = [[text, mine, p, nTicks, blue]]; off = grey overlay */
export function chatTicks(name = 'Sam', msgs = [], typed = '', sendHi = 0) {
  ctx.fillStyle = '#EAF4EC'; ctx.fillRect(-166, -350, 332, 700);
  ctx.fillStyle = GREEN; ctx.fillRect(-166, -350, 332, 110);
  circle(-110, -285, 28, C.white); ctx.fillStyle = C.white; ctx.font = '900 30px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(name, -70, -285);
  msgs.forEach(([txt, mine, p, n, blue], k) => {
    if (p <= 0) return;
    ctx.save(); ctx.globalAlpha = clamp(p);
    const y = -170 + k * 100, w = 272, bx = mine ? 166 - 16 - w : -150;
    rr(bx, y - 36, w, 72, 24); ctx.fillStyle = mine ? '#C9EFC0' : C.white; ctx.fill();
    ctx.fillStyle = C.ink; ctx.font = '700 28px Inter'; ctx.textAlign = 'left'; ctx.fillText(txt, bx + 22, y - 2);
    if (mine && n) ticks(bx + w - 34, y + 14, 0.5, n, blue);
    ctx.restore();
  });
  rr(-146, 270, 230, 56, 28); ctx.fillStyle = C.white; ctx.fill();
  ctx.fillStyle = C.ink; ctx.font = '600 24px Inter'; ctx.textAlign = 'left'; ctx.fillText(typed, -126, 298);
  circle(122, 298, 30 + sendHi * 6, sendHi ? C.yellow : GREEN);
  ctx.beginPath(); ctx.moveTo(110, 284); ctx.lineTo(138, 298); ctx.lineTo(110, 312); ctx.closePath(); ctx.fillStyle = sendHi ? C.ink : C.white; ctx.fill();
}

/** a soft "poof" cloud for a deleted item. p 0..1 grows and fades it */
export function poof(x, y, s, p) {
  if (p <= 0 || p >= 1) return;
  ctx.save(); ctx.globalAlpha = 1 - p;
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2, r = lerp(10, 90, p) * s;
    circle(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, lerp(30, 50, p) * s, i % 2 ? '#E4E7EC' : C.white);
  }
  ctx.restore();
}
