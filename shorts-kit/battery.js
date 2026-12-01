// Battery percentage / fuel gauge components (Inside Out flat look).
import { ctx, C, clamp, lerp, rr, circle, line } from './lib.js';

/** phone screen that is switched off (screen-local 332x700): near-black glass, faint power icon (a 0..1) */
export function offScreen(a = 0.5) {
  ctx.fillStyle = '#121218'; ctx.fillRect(-200, -400, 400, 800);
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 0, 70, -Math.PI / 2 + 0.6, -Math.PI / 2 - 0.6 + Math.PI * 2); ctx.lineWidth = 18; ctx.strokeStyle = '#5A5F6E'; ctx.stroke();
  line([[0, -95], [0, -20]], '#5A5F6E', 18);
  ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.08; ctx.beginPath(); ctx.moveTo(-200, -260); ctx.lineTo(60, -400); ctx.lineTo(200, -400); ctx.lineTo(-200, -60); ctx.closePath(); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.restore();
}

/** phone screen with a busy game (screen-local): sky, ground, a bouncing hero square and coins. t = time */
export function gameScreen(t = 0) {
  ctx.fillStyle = '#7CC4E8'; ctx.fillRect(-200, -400, 400, 800);
  ctx.fillStyle = '#5BAE6A'; ctx.fillRect(-200, 160, 400, 260);
  ctx.fillStyle = '#3F8A4E'; ctx.fillRect(-200, 160, 400, 24);
  for (let k = 0; k < 4; k++) { const x = ((k * 120 - t * 220) % 480 + 480) % 480 - 240; circle(x, -40 - (k % 2) * 60, 24, C.yellow); circle(x, -40 - (k % 2) * 60, 12, '#E8B92E'); }
  const by = 110 - Math.abs(Math.sin(t * 6)) * 150;
  rr(-90, by - 50, 100, 100, 18); ctx.fillStyle = C.red; ctx.fill();
  circle(-55, by - 15, 10, C.white); circle(-20, by - 15, 10, C.white);
  ctx.fillStyle = C.white; ctx.font = '900 44px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('SCORE ' + (120 + Math.floor(t * 37) % 900), 0, -300);
}

/** straight wire from a to b (w thick) with charge dots running along it. dir 1 = a→b, -1 = b→a; a_ = alpha */
export function gaugeWire(a, b, t, w = 22, dots = 0, col = C.yellow, dir = 1, n = 4) {
  line([a, b], C.ink, w);
  if (dots <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(dots);
  for (let k = 0; k < n; k++) {
    let u = ((t * 0.9 + k / n) % 1); if (dir < 0) u = 1 - u;
    const x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u);
    circle(x, y, w * 0.95, C.ink); circle(x, y, w * 0.7, col);
  }
  ctx.restore();
}
