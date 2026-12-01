// SMS / 160-character components (Inside Out flat look).
import { ctx, C, clamp, lerp, rr, circle, line } from './lib.js';

const GREEN = '#5BAE6A', BUBBLE = '#C9EFC0', MONO = '"DejaVu Sans Mono", monospace';

function wrap(text, maxW) {
  const out = []; let cur = '';
  for (const w of text.split(' ')) {
    const t = cur ? cur + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && cur) { out.push(cur); cur = w; } else cur = t;
  }
  if (cur) out.push(cur);
  return out;
}

/** phone screen (for phone()): a text chat. o = { text, chars (typed so far), p (bubble pop 0..1), count, max,
 *  red (0..1 counter turns red), emoji (draw fn(x, y) after the text), name, size } */
export function smsScreen(o = {}) {
  ctx.fillStyle = '#EAF4EC'; ctx.fillRect(-166, -350, 332, 700);
  ctx.fillStyle = GREEN; ctx.fillRect(-166, -350, 332, 110);
  circle(-110, -285, 28, C.white);
  ctx.fillStyle = C.white; ctx.font = '900 30px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(o.name || 'Sam', -70, -285);
  const p = o.p ?? 1, size = o.size || 30;
  if (p > 0 && o.text) {
    ctx.save(); ctx.font = `800 ${size}px Inter`;
    const shown = o.text.slice(0, Math.floor(o.chars ?? 1e9));
    const lines = wrap(shown || ' ', 240), lh = size * 1.25;
    const h = Math.max(1, lines.length) * lh + 36 + (o.emoji ? 70 : 0);
    ctx.translate(30, -200 + h / 2); ctx.scale(clamp(p), clamp(p));
    rr(-130, -h / 2, 260, h, 30); ctx.fillStyle = BUBBLE; ctx.fill();
    ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    lines.forEach((l, i) => ctx.fillText(l, -112, -h / 2 + 18 + i * lh));
    if (o.emoji) o.emoji(0, h / 2 - 50);
    ctx.restore();
  }
  // input bar + counter
  rr(-146, 270, 230, 56, 28); ctx.fillStyle = C.white; ctx.fill();
  circle(122, 298, 30, GREEN);
  ctx.beginPath(); ctx.moveTo(110, 284); ctx.lineTo(138, 298); ctx.lineTo(110, 312); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
  if (o.count != null) {
    const txt = `${o.count}/${o.max ?? 160}`;
    ctx.font = '900 34px Inter'; const w = ctx.measureText(txt).width + 36;
    rr(-w / 2, 196, w, 54, 27); ctx.fillStyle = (o.red || 0) > 0.5 ? C.red : C.ink; ctx.fill();
    ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 225);
  }
}

/** flat typewriter. s = 1 → ~620 wide; (x, y) = centre of the body. paper shows typed lines (array), chars = typed so far
 *  across all lines; t animates the carriage bob */
export function typewriter(x, y, s, lines = [], chars = 1e9, t = 0, key = 0) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // paper
  const ph = 300;
  rr(-200, -150 - ph, 400, ph + 40, 8); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.font = `700 26px ${MONO}`; ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  let left = chars;
  lines.forEach((l, i) => { if (left <= 0) return; ctx.fillText(l.slice(0, Math.max(0, Math.floor(left))), -175, -150 - ph + 40 + i * 42); left -= l.length; });
  // carriage / roller
  rr(-290, -175, 580, 60, 30); ctx.fillStyle = '#2A2A30'; ctx.fill();
  circle(-300, -145, 34, C.ink); circle(300, -145, 34, C.ink); circle(-300, -145, 14, '#5A5F6E'); circle(300, -145, 14, '#5A5F6E');
  // body
  ctx.beginPath(); ctx.moveTo(-270, -115); ctx.lineTo(270, -115); ctx.lineTo(320, 160); ctx.lineTo(-320, 160); ctx.closePath();
  ctx.fillStyle = C.red; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-270, -115); ctx.lineTo(270, -115); ctx.lineTo(280, -60); ctx.lineTo(-280, -60); ctx.closePath(); ctx.fillStyle = '#B21F30'; ctx.fill();
  rr(-320, 150, 640, 40, 14); ctx.fillStyle = '#9E1B2B'; ctx.fill();
  // keys
  const rows = [10, 9, 8];
  rows.forEach((n, r) => {
    for (let k = 0; k < n; k++) {
      const kx = (k - (n - 1) / 2) * 52, ky = -20 + r * 52;
      const down = key && ((k * 7 + r * 3 + Math.floor(t * 9)) % 11 === 0) ? 5 : 0;
      circle(kx, ky + 4, 21, '#111114'); circle(kx, ky + down, 21, C.ink); circle(kx - 5, ky - 5 + down, 6, '#3A3A42');
    }
  });
  rr(-150, 136, 300, 24, 12); ctx.fillStyle = C.ink; ctx.fill();
  ctx.restore();
}

/** postcard: s = 1 → 520x340. stamp top right, handwriting squiggles left, address lines right */
export function mailPostcard(x, y, s, rot = 0, sc = 1) {
  if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  rr(-260, -170, 520, 340, 18); ctx.fillStyle = '#FFF8E8'; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  line([[20, -130], [20, 130]], '#C9C2B5', 5);
  rr(150, -145, 85, 100, 8); ctx.fillStyle = C.red; ctx.fill(); circle(192, -95, 26, '#F29AA7');
  for (let i = 0; i < 3; i++) line([[50, 10 + i * 45], [230, 10 + i * 45]], '#C9C2B5', 5);
  ctx.lineCap = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = C.shirt;
  for (let i = 0; i < 4; i++) {
    const yy = -110 + i * 50, w = [200, 230, 180, 120][i];
    ctx.beginPath(); ctx.moveTo(-235, yy);
    for (let u = 0; u <= w; u += 12) ctx.lineTo(-235 + u, yy + Math.sin(u * 0.25 + i) * 7);
    ctx.stroke();
  }
  ctx.restore();
}

/** one letter tile and its 7 bits. p 0..1 reveals the bits left→right */
export function bitRow(x, y, s, letter, bits = '1000001', p = 1, sc = 1) {
  if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-420, -60, 120, 120, 22); ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = C.ink; ctx.font = '900 84px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(letter, -360, 4);
  ctx.font = '900 40px Inter'; ctx.fillText('=', -255, 2);
  for (let i = 0; i < 7; i++) {
    const a = clamp((p * 7.5 - i) * 2); if (a <= 0) continue;
    ctx.save(); ctx.translate(-170 + i * 86, 0); ctx.scale(a, a);
    rr(-36, -46, 72, 92, 14); ctx.fillStyle = bits[i] === '1' ? C.ink : C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = bits[i] === '1' ? C.white : C.ink; ctx.font = `700 50px ${MONO}`; ctx.fillText(bits[i], 0, 4);
    ctx.restore();
  }
  ctx.restore();
}

/** a numbered message piece (part of a long text). s = 1 → 300x170. label e.g. '1/3' */
export function msgPiece(x, y, s, label, rot = 0, sc = 1, col = BUBBLE) {
  if (s * sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  rr(-150, -85, 300, 170, 30); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  for (let i = 0; i < 3; i++) line([[-110, -40 + i * 38], [lerp(110, 30, i / 2), -40 + i * 38]], '#7FA67A', 12);
  ctx.font = '900 40px Inter'; const w = ctx.measureText(label).width + 30;
  rr(80 - w / 2, -115, w, 56, 28); ctx.fillStyle = C.ink; ctx.fill();
  ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 80, -86);
  ctx.restore();
}
