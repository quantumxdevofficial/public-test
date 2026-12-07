// (30/30) recap components: stepBadge (big numbered STEP disc + label), speechBubble (rounded bubble with text + tail),
// mathPad (yellow note pad with written rows), tradeScale (balance scale with two labelled pans), medal (30/30 ribbon medal)
import { ctx, C, lerp, clamp, rr, circle, line } from './lib.js';

/** big numbered step disc with a label pill under it. s = 1 → disc r 150. col = disc colour */
export function stepBadge(x, y, s, n, label, col = C.yellow, sc = 1) {
  if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 10, 160, C.ink); circle(0, 0, 150, col); circle(-50, -60, 30, 'rgba(255,255,255,0.35)');
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '900 40px Inter'; ctx.letterSpacing = '6px'; ctx.fillText('STEP', 6, -78); ctx.letterSpacing = '0px';
  ctx.font = '900 190px Inter'; ctx.fillText(String(n), 0, 30);
  if (label) {
    ctx.font = '900 64px Inter'; ctx.letterSpacing = '3px'; const w = ctx.measureText(label).width + 80;
    rr(-w / 2, 190, w, 104, 52); ctx.fillStyle = C.ink; ctx.fill();
    ctx.fillStyle = C.white; ctx.fillText(label, 0, 244); ctx.letterSpacing = '0px';
  }
  ctx.restore();
}

/** white speech bubble with ink outline. tail points down-left (flip = down-right). size = font px */
export function speechBubble(x, y, text, size = 56, sc = 1, flip = false, col = C.white) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + size * 1.4, h = size * 2.1;
  const tx = flip ? w * 0.25 : -w * 0.25;
  ctx.beginPath(); ctx.moveTo(tx - 30, h / 2 - 6); ctx.lineTo(tx + (flip ? 50 : -50), h / 2 + 60); ctx.lineTo(tx + 30, h / 2 - 6); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(tx - 26, h / 2 - 10); ctx.lineTo(tx + 26, h / 2 - 10); ctx.lineWidth = 12; ctx.strokeStyle = col; ctx.stroke();
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.05);
  ctx.restore();
}

/** yellow note pad with written rows (each row is a string), shown = rows visible (fractional fades the next in). s = 1 → 640 wide */
export function mathPad(x, y, s, rows, shown = 99, sc = 1, hiRow = -1) {
  if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  const h = 120 + rows.length * 120;
  rr(-310, -h / 2 + 12, 640, h, 26); ctx.fillStyle = '#D8B92E'; ctx.fill();
  rr(-320, -h / 2, 640, h, 26); ctx.fillStyle = '#FFE98A'; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-320, -h / 2, 640, 60, [26, 26, 0, 0]); ctx.fillStyle = C.red; ctx.fill(); ctx.stroke();
  for (let k = -240; k <= 240; k += 80) circle(k, -h / 2, 14, C.ink);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  rows.forEach((r, i) => {
    const yy = -h / 2 + 140 + i * 120;
    line([[-280, yy + 44], [280, yy + 44]], '#E3C95A', 5);
    const k = clamp(shown - i); if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = k;
    if (i === hiRow) { rr(-290, yy - 46, 580, 92, 20); ctx.fillStyle = C.white; ctx.fill(); }
    ctx.fillStyle = C.ink; ctx.font = `900 ${i === hiRow ? 62 : 54}px Inter`; ctx.fillText(r, -270, yy + 2);
    ctx.restore();
  });
  ctx.restore();
}

/** balance scale: post + beam tilted by tilt (rad, + = right pan down) + two pans with labels. s = 1 → 760 wide, base at y + 360 */
export function tradeScale(x, y, s, tilt, left, right, lc = '#3A7BD5', rc = '#5BAE6A', sc = 1) {
  if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-150, 330, 300, 50, 20); ctx.fillStyle = C.ink; ctx.fill();
  rr(-22, -40, 44, 380, 14); ctx.fillStyle = '#4A4F5C'; ctx.fill();
  const ends = [-1, 1].map((d) => [d * 340 * Math.cos(tilt), d * 340 * Math.sin(tilt)]);
  line([ends[0], ends[1]], C.ink, 26);
  circle(0, 0, 36, C.yellow); circle(0, 0, 14, C.ink);
  ends.forEach(([ex, ey], i) => {
    line([[ex, ey], [ex - 110, ey + 170]], C.ink, 6); line([[ex, ey], [ex + 110, ey + 170]], C.ink, 6);
    ctx.beginPath(); ctx.moveTo(ex - 150, ey + 170); ctx.lineTo(ex + 150, ey + 170); ctx.quadraticCurveTo(ex, ey + 260, ex - 150, ey + 170); ctx.closePath();
    ctx.fillStyle = '#D9D4CA'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    const lab = i ? right : left, col = i ? rc : lc;
    ctx.font = '900 48px Inter'; ctx.letterSpacing = '2px'; const w = ctx.measureText(lab).width + 50;
    rr(ex - w / 2, ey + 70, w, 84, 42); ctx.fillStyle = col; ctx.fill();
    ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lab, ex, ey + 114); ctx.letterSpacing = '0px';
  });
  ctx.restore();
}

/** ribbon medal with text (e.g. "30/30"). s = 1 → disc r 170 */
export function medal(x, y, s, text = '30/30', sc = 1, rot = 0) {
  if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  for (const [d, col] of [[-1, C.red], [1, '#3A7BD5']]) { ctx.beginPath(); ctx.moveTo(d * 30, -150); ctx.lineTo(d * 150, -420); ctx.lineTo(d * 60, -420); ctx.lineTo(d * -50, -150); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
  circle(0, 10, 180, C.ink); circle(0, 0, 170, '#F2B92B'); circle(0, 0, 130, C.yellow); circle(-55, -60, 28, 'rgba(255,255,255,0.45)');
  ctx.fillStyle = C.ink; ctx.font = '900 84px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 6);
  ctx.restore();
}
