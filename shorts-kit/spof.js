// (22/30) Single point of failure components. Flat Inside Out look: flat fills, one darker shade, ink outlines on graphics.
// islandScene (top-down water + mainland strip + round island with little houses), bridge (vertical deck, can grow in,
// can be closed with a barrier), carV (a top-down car driving up/down), downScreen (phone "app down" screen),
// crashServer (server that shakes + smokes + red X), backupTag (small label card).
import { ctx, C, W, H, TAU, lerp, clamp, rr, circle, ell, line } from './lib.js';
import { server } from './tech.js';
import { carTop } from './latency.js';
import { smokePuffs } from './replication.js';

const WATER = '#7FC8E0', WATER_D = '#6BB6D0', WATER_L = '#A6DCEC', GRASS = '#A9D69B', GRASS_D = '#8FC283', SAND = '#F2DDA8';
const GREEN = '#5BAE6A';
export const MAINLAND_Y = 340;               // bottom edge of the mainland strip
export const ISLAND = [540, 920, 300];       // island centre x, y, radius
/** y where a vertical bridge at x meets the island top edge */
export const islandTopAt = (x) => ISLAND[1] - Math.sqrt(Math.max(0, ISLAND[2] ** 2 - (x - ISLAND[0]) ** 2)) + 30;

function house(x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-42, -20, 84, 62, 6); ctx.fillStyle = C.white; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-56, -14); ctx.lineTo(0, -64); ctx.lineTo(56, -14); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  rr(-12, 6, 24, 36, 4); ctx.fillStyle = C.hair; ctx.fill();
  rr(18, -6, 16, 16, 3); ctx.fillStyle = C.sky; ctx.fill();
  ctx.restore();
}
function tree(x, y, s) { ell(x, y + 18 * s, 16 * s, 6 * s, GRASS_D); circle(x, y, 26 * s, C.leaf); circle(x - 8 * s, y - 8 * s, 9 * s, '#7CC48A'); }

/** whole background: water with drifting wave dashes, mainland strip on top (with a road edge), island with houses. */
export function islandScene(t = 0, houses = 1) {
  ctx.fillStyle = WATER; ctx.fillRect(-300, -300, W + 600, H + 600);
  for (let k = 0; k < 18; k++) {
    const y = 420 + (k * 97) % 1300, x = ((k * 211 + t * 30) % 1300) - 110;
    rr(x, y, 90, 12, 6); ctx.fillStyle = k % 2 ? WATER_L : WATER_D; ctx.fill();
  }
  ctx.fillStyle = GRASS; ctx.fillRect(-300, -300, W + 600, MAINLAND_Y + 300);
  ctx.fillStyle = SAND; ctx.fillRect(-300, MAINLAND_Y - 26, W + 600, 26);
  ctx.fillStyle = '#9A9FA8'; ctx.fillRect(-300, MAINLAND_Y - 150, W + 600, 80);       // mainland road
  for (let x = -280; x < W + 300; x += 120) { rr(x, MAINLAND_Y - 114, 60, 8, 4); ctx.fillStyle = C.white; ctx.fill(); }
  const [ix, iy, r] = ISLAND;
  circle(ix, iy, r + 26, SAND); circle(ix, iy, r, GRASS);
  ell(ix + 40, iy + 60, r * 0.55, r * 0.4, GRASS_D);
  if (houses > 0) {
    const H5 = [[430, 830, C.red], [640, 800, '#3A7BD5'], [530, 960, '#F29A3A'], [720, 980, '#8A63D2'], [370, 1010, C.pink]];
    H5.forEach(([x, y, col], k) => house(x, y, 1.15 * clamp(houses * 1.6 - k * 0.15), col));
    tree(300, 900, 1); tree(780, 880, 1); tree(620, 1120, 1); tree(450, 1130, 0.9);
  }
}

/** vertical bridge at x from y0 (mainland) to y1 (island). grow 0..1 builds it from the top down. closed 0..1 drops a barrier. */
export function bridge(x, y0, y1, grow = 1, closed = 0, w = 150) {
  if (grow <= 0) return;
  const ye = lerp(y0, y1, clamp(grow));
  for (let py = y0 + 60; py < ye - 20; py += 110) { rr(x - w / 2 - 6, py, w + 12, 22, 8); ctx.fillStyle = '#6E5A48'; ctx.fill(); }   // piers
  rr(x - w / 2, y0 - 10, w, ye - y0 + 10, 10); ctx.fillStyle = '#9A9FA8'; ctx.fill();
  rr(x - w / 2, y0 - 10, 18, ye - y0 + 10, 6); ctx.fillStyle = '#C9A26B'; ctx.fill();
  rr(x + w / 2 - 18, y0 - 10, 18, ye - y0 + 10, 6); ctx.fillStyle = '#C9A26B'; ctx.fill();
  for (let py = y0 + 10; py < ye - 30; py += 70) { rr(x - 4, py, 8, 36, 4); ctx.fillStyle = C.white; ctx.fill(); }
  if (closed > 0) {
    const by = (y0 + y1) / 2, k = clamp(closed);
    ctx.save(); ctx.translate(x, by); ctx.scale(k, k);
    rr(-w / 2 - 30, -22, w + 60, 44, 12); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.save(); rr(-w / 2 - 30, -22, w + 60, 44, 12); ctx.clip();
    for (let sx = -w / 2 - 60; sx < w / 2 + 40; sx += 52) { ctx.beginPath(); ctx.moveTo(sx, 22); ctx.lineTo(sx + 26, -22); ctx.lineTo(sx + 52, -22); ctx.lineTo(sx + 26, 22); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); }
    ctx.restore();
    for (const cx of [-w / 2 + 10, w / 2 - 10]) { ctx.beginPath(); ctx.moveTo(cx - 24, 70); ctx.lineTo(cx, 26); ctx.lineTo(cx + 24, 70); ctx.closePath(); ctx.fillStyle = '#F29A3A'; ctx.fill(); rr(cx - 12, 44, 24, 8, 3); ctx.fillStyle = C.white; ctx.fill(); }
    ctx.restore();
  }
}

/** top-down car driving vertically. dir = 1 drives down (toward the island), -1 up */
export function carV(x, y, s, col = C.red, dir = 1) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(dir > 0 ? Math.PI / 2 : -Math.PI / 2); carTop(0, 0, s, col); ctx.restore();
}

/** phone screen: app is down (grey screen, sad cloud icon, "APP DOWN") — for K.phone(…, () => K.downScreen()) */
export function downScreen() {
  ctx.fillStyle = '#E4E0D8'; ctx.fillRect(-300, -600, 600, 1200);
  ctx.save(); ctx.translate(0, -60);
  circle(-50, 0, 60, '#9AA3B1'); circle(30, -20, 76, '#9AA3B1'); circle(95, 15, 50, '#9AA3B1'); rr(-110, 0, 255, 64, 32); ctx.fillStyle = '#9AA3B1'; ctx.fill();
  ctx.lineCap = 'round'; line([[-10, 30], [20, 60]], C.ink, 10); line([[20, 30], [-10, 60]], C.ink, 10); line([[50, 30], [80, 60]], C.ink, 10); line([[80, 30], [50, 60]], C.ink, 10);
  ctx.restore();
  ctx.fillStyle = C.red; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 62px Inter'; ctx.fillText('APP DOWN', 0, 130);
  ctx.fillStyle = '#7C8391'; ctx.font = '800 34px Inter'; ctx.fillText('try again later', 0, 200);
}

/** server that has crashed: shake (0..1), smoke, dark lights. hit 0..1 = how crashed */
export function crashServer(x, y, s, t, hit = 0) {
  if (s <= 0) return;
  const sh = hit > 0 ? Math.sin(t * 60) * 10 * clamp(1 - (hit - 1)) * (hit < 1.4 ? 1 : 0) : 0;
  server(x + sh, y, s, hit > 0 ? 0.25 : t);
  if (hit > 0) {
    ctx.save(); ctx.globalAlpha = 0.45 * clamp(hit); rr(x - 170 * s, y - 260 * s, 340 * s, 520 * s, 30 * s); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
    smokePuffs(x, y - 240 * s, t, clamp(hit));
  }
}

/** small label card with a coloured stripe (e.g. MAIN / BACKUP). sc animates the pop */
export function backupTag(x, y, text, col = GREEN, sc = 1, size = 44) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '3px';
  const w = ctx.measureText(text).width + size * 1.4, h = size * 1.7;
  rr(-w / 2, -h / 2, w, h, 16); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-w / 2 + 4, -h / 2 + 4, 18, h - 8, 8); ctx.fillStyle = col; ctx.fill();
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 9, 2);
  ctx.letterSpacing = '0px'; ctx.restore();
}
