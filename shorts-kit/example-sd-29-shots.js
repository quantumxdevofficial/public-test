// (29/30) DESIGN "FIND NEARBY DRIVERS" LIKE UBER: the shot list. Analogy: the post office sorts letters into
// neighbourhood bins instead of searching every letter. Every driver's phone sends its location every few seconds;
// checking every car in town for every ride is too slow. So the map is split into hexagon tiles (Uber's H3), each
// driver is dropped into their tile, and a request checks your tile plus the six touching it. Hexagons: every
// neighbour's centre is the same distance away. A handful of cars to compare → fast match.
// Loop: split the map, sort the drivers, search next door. Tease: Day 30, a plan for any system design question.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, fillAll, circle, ell, line, rr, bigText } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const E = (v) => (v <= 0 ? 0 : eob(v));
const GREEN = '#5BAE6A', BLUE = '#3A7BD5', PURPLE = '#9B6BD3', ORANGE = '#F29A3A';
const CAR_COLS = [C.red, BLUE, GREEN, PURPLE, ORANGE];
const bg = (ring = '#CFE8F3', base = C.sky) => { fillAll(base); circle(540, 760, 560, ring); };
const warm = () => bg('#F7E3C8', C.bg);
const arc = (x1, y1, x2, y2, h, u) => [lerp(x1, x2, u), lerp(y1, y2, u) - Math.sin(u * Math.PI) * h];

// the hex map used from shot 6 on: centre (540, 700), radius 125
const HX = 540, HY = 700, HR = 125;
const hxy = (q, r) => K.hexXY(HX, HY, HR, q, r);
// drivers: axial cell + small offset inside it + colour + heading. The 3 within one step of the centre are the "handful".
const DRIVERS = [
  [1, 0, 20, -30, 0, 0.4], [-1, 1, -25, 10, 1, 2.2], [0, -1, 15, 25, 2, -0.6],
  [2, -2, -10, 20, 3, 1.1], [-2, 0, 20, -20, 4, 0.2], [3, -1, -20, 10, 1, 2.9], [-1, -2, 10, 30, 0, -1.4],
  [1, 2, -15, -25, 2, 0.9], [-3, 2, 25, -10, 3, 2.6], [2, 1, 30, 20, 4, -2.2], [-2, 3, -20, -15, 0, 0.1], [0, 3, 15, -20, 1, 1.9],
];
const NEAR = (dv) => K.hexDist([0, 0], [dv[0], dv[1]]) <= 1;
const carXY = (dv) => { const [x, y] = hxy(dv[0], dv[1]); return [x + dv[2], y + dv[3]]; };
const wander = (dv, i, t) => { const [x, y] = carXY(dv); return [x + Math.sin(t * 0.9 + i) * 26, y + Math.cos(t * 0.7 + i * 2) * 18]; };
const drawCar = (x, y, dv, s = 0.42, a = 1, hi = 0) => { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(dv[5]); K.carTop(0, 0, s, CAR_COLS[dv[4]], hi); ctx.restore(); };

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (w, i) => Wd(w, i);

  // ── 1 · How would you design find nearby drivers, like Uber? ──
  {
    const st = cut(0), ne = at('nearby', 0) - st, dr = at('drivers', 0) - st, ub = at('uber', 0) - st;
    const CARS = [[260, 520, 0.5], [830, 560, -0.7], [280, 1000, 2.3], [820, 960, 3.4], [540, 380, 1.57]];
    add({ id: 'S01', at: st, cam: [540, 740], zoom: 0.1, note: 'DAY 29/30; city grid; pin drops in the middle; ping ring from "nearby"; five cars pop in around on "drivers"; LIKE UBER pill',
      draw(lt, d, t) {
        K.cityGrid(360, 0);
        if (lt > ne) K.pingRing(540, 760, 360, ((lt - ne) * 0.8) % 1);
        CARS.forEach(([x, y, r], i) => { const k = E(seg(lt, dr + i * 0.1, dr + i * 0.1 + 0.3)); if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(r); K.carTop(0, 0, 0.6 * k, CAR_COLS[i]); ctx.restore(); });
        K.mapPin(540, 760, 1.1 * E(seg(lt, 0.05, 0.4)));
        K.pill('DAY 29 / 30', 540, 170, 60, C.yellow, C.ink, E(seg(lt, 0, 0.25)));
        if (lt > ne) K.pill('NEARBY DRIVERS', 540, 1150, 56, C.ink, C.white, E(seg(lt, ne, ne + 0.25)));
        if (lt > ub) K.pill('LIKE UBER', 820, 300, 44, C.white, C.ink, E(seg(lt, ub, ub + 0.25)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.32 }); cue(st + 0.35, 'thud', { gain: 0.24 }); cue(st + ne, 'sparkle', { dur: 0.5, gain: 0.16 }); cue(st + dr, 'pop', { gain: 0.26 }); cue(st + ub, 'pop', { gain: 0.22 });
  }

  // ── 2 · Every driver's phone sends its location every few seconds. ──
  {
    const st = cut(1), ph = at('phone', 1) - st, lo = at('location', 1) - st, se = at('seconds', 1) - st;
    const CARS = [200, 460, 720, 930];
    add({ id: 'S02', at: st, cam: [540, 720], zoom: 0.08, note: 'cars drive along a road at the bottom; each shows a yellow pin on "phone"; from "location" dots fly up to the server again and again; stopwatch + EVERY FEW SEC on "seconds"',
      draw(lt, d, t) {
        warm();
        K.server(540, 430, 0.62, t * 2);
        K.pill('SERVER', 540, 190, 48, C.ink, C.white);
        rr(-300, 960, 1680, 200, 0); ctx.fillStyle = '#4A4F5C'; ctx.fill();
        for (let x = -300 + ((lt * 80) % 160); x < 1380; x += 160) { ctx.fillStyle = C.white; ctx.fillRect(x, 1054, 70, 12); }
        CARS.forEach((x, i) => {
          const cx = x + Math.sin(lt * 1.3 + i) * 20, cy = i % 2 ? 1110 : 1010;
          K.carTop(cx, cy, 0.5, CAR_COLS[i]);
          if (lt > ph) K.mapPin(cx, cy - 50, 0.32 * E(seg(lt, ph + i * 0.06, ph + i * 0.06 + 0.25)), C.yellow);
          if (lt > lo) for (let k = 0; k < 3; k++) { if (lt - lo < k * 0.37) continue; const u = ((lt - lo) * 0.9 + i * 0.23 + k / 3) % 1; const [px, py] = arc(cx, cy - 130, 540, 520, 120, eio(u)); circle(px, py, 16, C.yellow); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(px, py, 16, 0, Math.PI * 2); ctx.stroke(); }
        });
        if (lt > lo) K.pill('LOCATION', 190, 640, 44, C.yellow, C.ink, E(seg(lt, lo, lo + 0.25)));
        if (lt > se) { K.stopwatch(890, 640, 0.32 * E(seg(lt, se, se + 0.25)), (lt - se) * 5); K.pill('EVERY FEW SEC', 540, 860, 46, C.ink, C.white, E(seg(lt, se, se + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + ph, 'pop', { gain: 0.24 }); cue(st + lo, 'slide', { dur: 1.2, gain: 0.13 }); cue(st + se, 'tock', { gain: 0.22 });
  }

  // ── 3 · But checking every car in town for every ride? (a) Way too slow. (b) ──
  {
    const st = cut(2), ch = at('checking', 2) - st, to = at('town', 2) - st;
    const s2 = at('way', 2) - 0.1;
    const N = 48, pos = Array.from({ length: N }, (_, i) => [120 + (i % 8) * 120, 330 + Math.floor(i / 8) * 125 + (i % 2) * 30]);
    add({ id: 'S03', at: st, cam: [540, 700], zoom: 0.08, note: 'a whole town of 48 cars in rows; from "checking" a magnifier hops car to car, the checked one glows; counter n / 48 CHECKED climbs slowly; EVERY CAR! red on "town"',
      draw(lt, d, t) {
        K.cityGrid(360, 0);
        const k = lt > ch ? (lt - ch) * 6 : 0, idx = Math.min(N - 1, Math.floor(k));
        pos.forEach(([x, y], i) => K.carTop(x, y, 0.42, CAR_COLS[i % 5], lt > ch && i === idx ? 1 : 0));
        if (lt > ch) { const [x, y] = pos[idx]; K.magnifier(x + 40, y - 40, 0.9, -0.6); K.counterBox(540, 1130, 0.6 * E(seg(lt, ch, ch + 0.25)), String(Math.min(N, idx + 1)) + ' / ' + N, 'CHECKED'); }
        if (lt > to) K.pill('EVERY CAR!', 540, 190, 60, C.red, C.white, E(seg(lt, to, to + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ch, 'tock', { gain: 0.16 }); cue(st + ch + 0.5, 'tock', { gain: 0.16 }); cue(st + to, 'pop', { gain: 0.26 });
    const sl = at('slow', 2) - s2;
    add({ id: 'S03b', at: s2, cam: [540, 760], zoom: 0.08, note: 'hero holds phone with a spinner, waiting; WAY TOO SLOW red + snail on "slow"',
      draw(lt, d, t) {
        warm();
        K.man({ x: 640, y: 900, s: 0.5, arm: K.PHONE_ARM, eyes: 'n', mouth: lt > sl ? 'flat' : 'o', brow: 0.5, holding: (x, y) => K.phone(x, y, 0.2, () => { ctx.fillStyle = C.ink; ctx.fillRect(-166, -350, 332, 700); K.spinner(0, 0, 1.6, t); }) });
        K.snail(260, 1180, 0.6 * E(seg(lt, sl - 0.1, sl + 0.25)), t);
        if (lt > sl) K.pill('WAY TOO SLOW', 540, 230, 66, C.red, C.white, E(seg(lt, sl, sl + 0.25)));
      } });
    cue(s2, 'whoosh'); cue(s2 + sl, 'boing', { gain: 0.24 });
  }

  // ── 4 · It's like the post office: ──
  {
    const st = cut(3), po = at('post', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 760], zoom: 0.12, note: 'post office building drops onto the street; POST OFFICE pill on "post"; letters flutter in',
      draw(lt, d, t) {
        fillAll(C.sky); circle(900, 230, 70, C.yellow);
        rr(-300, 1080, 1680, 1200, 0); ctx.fillStyle = '#9FB7A0'; ctx.fill();
        K.postOffice(540, lerp(-200, 1080, eob(seg(lt, 0.05, 0.45))), 0.9, t, 0);
        if (lt > po) { K.pill('POST OFFICE', 540, 230, 64, C.yellow, C.ink, E(seg(lt, po, po + 0.25))); for (let i = 0; i < 3; i++) K.letterSmall(200 + i * 340, 400 + Math.sin(t * 3 + i) * 20, E(seg(lt, po + i * 0.08, po + i * 0.08 + 0.3)), Math.sin(t * 2 + i) * 0.2); }
      } });
    cue(st, 'whoosh'); cue(st + 0.45, 'thud', { gain: 0.28 }); cue(st + po, 'pop', { gain: 0.28 });
  }

  // ── 5 · letters get sorted by neighborhood, not searched one by one. ──
  {
    const st = cut(4), so = at('sorted', 4) - st, nb = at('neighborhood', 4) - st, no = at('not', 4) - st;
    const LAB = ['PARK ST', 'HILL RD', 'LAKE AVE', 'MAIN ST', 'OAK LN', 'BAY RD'];
    const RX = 540, RY = 560, RS = 1.05;
    const ORDER = [0, 4, 2, 5, 1, 3, 0, 2, 4, 1];
    add({ id: 'S05', at: st, cam: [540, 700], zoom: 0.07, note: 'sorting rack of 6 neighbourhood cubbies; from "sorted" letters fly from a pile into their cubbies; BY NEIGHBORHOOD on "neighborhood"; red X over a searching magnifier on "not"',
      draw(lt, d, t) {
        warm();
        const per = 0.22, fill = [0, 0, 0, 0, 0, 0];
        let flying = null;
        ORDER.forEach((b, i) => { const t0 = so + i * per; if (lt > t0 + 0.3) fill[b]++; else if (lt > t0) flying = [b, (lt - t0) / 0.3]; });
        K.sortRack(RX, RY, RS, LAB, fill, flying ? flying[0] : -1);
        const left = Math.max(0, 6 - Math.floor(seg(lt, so, so + ORDER.length * per) * 6));
        for (let k = 0; k < left; k++) K.letterSmall(250 + (k % 3) * 30, 1080 - k * 18, 1.1, (rnd(k) - 0.5) * 0.5);
        if (flying) { const [sx, sy] = K.rackSlot(RX, RY, RS, flying[0]); const [x, y] = arc(270, 1040, sx, sy, 120, eio(flying[1])); K.letterSmall(x, y, 1.1, flying[1] * 0.6); }
        if (lt > nb) K.pill('BY NEIGHBORHOOD', 540, 160, 54, C.yellow, C.ink, E(seg(lt, nb, nb + 0.25)));
        if (lt > no) { K.magnifier(800, 1040, 0.9 * E(seg(lt, no, no + 0.2)), -0.6); K.redX(800, 1040, 0.4, E(seg(lt, no + 0.1, no + 0.3))); K.pill('ONE BY ONE', 800, 1190, 40, C.red, C.white, E(seg(lt, no + 0.1, no + 0.35))); }
      } });
    cue(st, 'whoosh'); ORDER.forEach((_, i) => i % 2 === 0 && cue(st + so + i * 0.22 + 0.3, 'plop', { gain: 0.14 })); cue(st + nb, 'pop', { gain: 0.28 }); cue(st + no + 0.15, 'slam', { gain: 0.22 });
  }

  // ── 6 · So Uber splits the map into hexagon tiles, ──
  {
    const st = cut(5), sp = at('splits', 5) - st, hx = at('hexagon', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 700], zoom: 0.08, note: 'city with wandering cars; from "splits" a honeycomb spreads out ring by ring from the middle; HEXAGON TILES on "hexagon"',
      draw(lt, d, t) {
        K.cityGrid(360, 0);
        DRIVERS.forEach((dv, i) => { const [x, y] = wander(dv, i, t); drawCar(x, y, dv); });
        if (lt > sp) K.hexField(HX, HY, HR, 4, (q, r, dd) => { const k = E(seg(lt, sp + dd * 0.12, sp + dd * 0.12 + 0.3)); return k > 0 ? { fill: C.white, a: 0.25, sc: k, line: 7 } : null; });
        if (lt > hx) K.pill('HEXAGON TILES', 540, 170, 62, C.yellow, C.ink, E(seg(lt, hx, hx + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + sp, 'sparkle', { dur: 0.7, gain: 0.16 }); cue(st + hx, 'pop', { gain: 0.3 });
  }

  // ── 7 · and drops each driver into their tile. ──
  {
    const st = cut(6), dp = at('drops', 6) - st, ti = at('tile', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 700], zoom: 0.07, note: 'honeycomb on the city; from "drops" each car hops into its spot in its tile and that tile tints yellow; EACH IN ITS TILE on "tile"',
      draw(lt, d, t) {
        K.cityGrid(360, 0);
        const lit = (q, r) => DRIVERS.findIndex((dv) => dv[0] === q && dv[1] === r);
        K.hexField(HX, HY, HR, 4, (q, r) => { const i = lit(q, r); const k = i >= 0 ? seg(lt, dp + i * 0.07 + 0.2, dp + i * 0.07 + 0.35) : 0; return { fill: k > 0 ? C.yellow : C.white, a: k > 0 ? 0.45 * k : 0.25, line: 7 }; });
        DRIVERS.forEach((dv, i) => {
          const [wx, wy] = wander(dv, i, t), [hx2, hy2] = carXY(dv);
          const u = eio(seg(lt, dp + i * 0.07, dp + i * 0.07 + 0.3));
          const [x, y] = arc(wx, wy, hx2, hy2, 50, u);
          drawCar(x, y, dv, 0.42 * (1 + 0.15 * Math.sin(u * Math.PI)));
        });
        if (lt > ti) K.pill('EACH IN ITS TILE', 540, 170, 58, C.ink, C.white, E(seg(lt, ti, ti + 0.25)));
      } });
    cue(st, 'whoosh'); [0, 3, 6, 9].forEach((i) => cue(st + dp + i * 0.07 + 0.3, 'plop', { gain: 0.16 })); cue(st + ti, 'pop', { gain: 0.28 });
  }

  // ── 8 · Tap request, (a) and it checks your tile, (b) ──
  {
    const st = cut(7), tp = at('tap', 7) - st, rq = at('request', 7) - st;
    const s2 = at('and', 7) - 0.08;
    add({ id: 'S08', at: st, cam: [540, 700], zoom: 0.1, note: 'big phone with map + REQUEST button; finger comes in on "tap" and presses on "request" with ripple',
      draw(lt, d, t) {
        bg();
        const press = seg(lt, rq, rq + 0.1) * (1 - seg(lt, rq + 0.3, rq + 0.4));
        K.phone(540, 640, 1.0, () => K.requestScreen(press));
        K.tapFinger(540, 868, eo(seg(lt, Math.max(0, tp - 0.2), rq)), press);
        K.ripple(540, 868, seg(lt, rq, rq + 0.5));
      } });
    cue(st, 'whoosh'); cue(st + rq, 'pop', { gain: 0.3 });
    const ck = at('checks', 7) - s2, yt = at('tile', 7) - s2;
    add({ id: 'S08b', at: s2, cam: [540, 700], zoom: 0.08, note: 'honeycomb with drivers; your pin drops into the centre tile; on "checks" the centre tile lights bright yellow; YOUR TILE pill on "tile"',
      draw(lt, d, t) {
        K.cityGrid(360, 0);
        const c = E(seg(lt, ck, ck + 0.3));
        K.hexField(HX, HY, HR, 4, (q, r, dd) => ({ fill: dd === 0 && c > 0 ? C.yellow : C.white, a: dd === 0 && c > 0 ? 0.8 : 0.25, line: 7 }));
        if (c > 0) { const [x, y] = hxy(0, 0); K.hexTile(x, y, HR, null, 1, 12, C.ink, lerp(1.2, 1, c)); }
        DRIVERS.forEach((dv) => { const [x, y] = carXY(dv); drawCar(x, y, dv); });
        K.mapPin(HX - 20, HY + 40, 0.55 * E(seg(lt, 0, 0.3)));
        if (lt > yt) K.pill('YOUR TILE', 540, 170, 62, C.yellow, C.ink, E(seg(lt, yt, yt + 0.25)));
      } });
    cue(s2, 'whoosh'); cue(s2 + 0.25, 'thud', { gain: 0.22 }); cue(s2 + ck, 'pop', { gain: 0.26 }); cue(s2 + yt, 'pop', { gain: 0.28 });
  }

  // ── 9 · plus the six tiles touching it. ──
  {
    const st = cut(8), sx = at('six', 8) - st, to = at('touching', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 700], zoom: 0.1, note: 'centre tile lit; from "six" the six neighbours light one by one clockwise with 1..6 numbers; 1 + 6 = 7 TILES on "touching"; rest of map dims',
      draw(lt, d, t) {
        K.cityGrid(360, 0);
        const dim = seg(lt, to, to + 0.4);
        K.hexField(HX, HY, HR, 4, (q, r, dd) => {
          if (dd === 0) return { fill: C.yellow, a: 0.8, line: 7 };
          if (dd === 1) { const i = K.HEX_RING.findIndex(([a, b]) => a === q && b === r); const k = seg(lt, sx + i * 0.12, sx + i * 0.12 + 0.2); return { fill: k > 0 ? C.yellow : C.white, a: k > 0 ? 0.45 : 0.25, line: 7 }; }
          return { fill: C.ink, a: 0.35 * dim, line: 7 };
        });
        DRIVERS.forEach((dv) => { const [x, y] = carXY(dv); drawCar(x, y, dv, 0.42, NEAR(dv) ? 1 : 1 - 0.5 * dim); });
        K.mapPin(HX - 20, HY + 40, 0.55);
        K.HEX_RING.forEach(([q, r], i) => { const k = E(seg(lt, sx + i * 0.12, sx + i * 0.12 + 0.25)); if (k <= 0) return; const [x, y] = hxy(q, r); K.pill(String(i + 1), x - 50, y - 55, 34, C.ink, C.white, k); });
        if (lt > to) K.pill('1 + 6 = 7 TILES', 540, 170, 58, C.yellow, C.ink, E(seg(lt, to, to + 0.25)));
      } });
    cue(st, 'whoosh'); for (let i = 0; i < 6; i += 2) cue(st + sx + i * 0.12, 'pop', { gain: 0.18 }); cue(st + to, 'pop', { gain: 0.3 });
  }

  // ── 10 · Hexagons, (a) because every neighbor sits the same distance away. (b) ──
  {
    const st = cut(9), hx = at('hexagons', 9) - st;
    const s2 = at('because', 9) - 0.08;
    add({ id: 'S10', at: st, cam: [540, 700], zoom: 0.12, note: 'a single big hexagon pops on a plain background; HEXAGONS pill',
      draw(lt, d, t) {
        bg();
        K.hexTile(540, 700, 300, C.yellow, 1, 14, C.ink, E(seg(lt, 0.02, 0.35)));
        if (lt > hx) K.pill('HEXAGONS', 540, 220, 70, C.ink, C.white, E(seg(lt, hx, hx + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.3 });
    const nb = at('neighbor', 9) - s2, sa = at('same', 9) - s2;
    const R2 = 150;
    add({ id: 'S10b', at: s2, cam: [540, 700], zoom: 0.07, note: 'centre hexagon + six neighbours; from "neighbor" a spoke grows to each neighbour centre; on "same" spokes turn green with = tags; SAME DISTANCE pill',
      draw(lt, d, t) {
        bg();
        K.hexTile(540, 700, R2, C.yellow, 1, 9);
        K.HEX_RING.forEach(([q, r], i) => { const [x, y] = K.hexXY(540, 700, R2, q, r); K.hexTile(x, y, R2, C.white, 1, 9, C.ink, E(seg(lt, i * 0.05, i * 0.05 + 0.3))); });
        const sm = lt > sa;
        K.HEX_RING.forEach(([q, r], i) => {
          const u = eio(seg(lt, nb + i * 0.07, nb + i * 0.07 + 0.3)); if (u <= 0) return;
          const [x, y] = K.hexXY(540, 700, R2, q, r);
          line([[540, 700], [lerp(540, x, u), lerp(700, y, u)]], sm ? GREEN : C.ink, 14); circle(lerp(540, x, u), lerp(700, y, u), 16, sm ? GREEN : C.ink);
          if (sm) { const k = E(seg(lt, sa + i * 0.05, sa + i * 0.05 + 0.25)); K.pill('=', lerp(540, x, 0.6), lerp(700, y, 0.6), 30, C.white, C.ink, k); }
        });
        circle(540, 700, 22, C.ink);
        if (sm) K.pill('SAME DISTANCE', 540, 220, 60, GREEN, C.white, E(seg(lt, sa, sa + 0.25)));
      } });
    cue(s2, 'whoosh'); cue(s2 + nb, 'slide', { dur: 0.5, gain: 0.13 }); cue(s2 + sa, 'sparkle', { dur: 0.5, gain: 0.18 }); cue(s2 + sa + 0.1, 'pop', { gain: 0.28 });
  }

  // ── 11 · Just a handful of cars to compare, so you match fast. ──
  {
    const st = cut(10), ha = at('handful', 10) - st, co = at('compare', 10) - st, ma = at('match', 10) - st;
    const near = DRIVERS.filter(NEAR);
    const pin = [HX - 20, HY + 40];
    const dist = near.map((dv) => { const [x, y] = carXY(dv); return Math.hypot(x - pin[0], y - pin[1] + 60); });
    const best = dist.indexOf(Math.min(...dist));
    add({ id: 'S11', at: st, cam: [540, 700], zoom: 0.08, note: 'the 7 lit tiles, rest dimmed; 3 CARS counter on "handful"; dashed lines pin → each near car on "compare"; on "match" the closest car glows, others fade, tick + MATCHED! green',
      draw(lt, d, t) {
        K.cityGrid(360, 0);
        K.hexField(HX, HY, HR, 4, (q, r, dd) => (dd <= 1 ? { fill: C.yellow, a: dd === 0 ? 0.8 : 0.45, line: 7 } : { fill: C.ink, a: 0.35, line: 7 }));
        const m = lt > ma;
        DRIVERS.forEach((dv) => { const [x, y] = carXY(dv); if (!NEAR(dv)) drawCar(x, y, dv, 0.42, 0.5); });
        near.forEach((dv, i) => {
          const [x, y] = carXY(dv);
          if (lt > co && !(m && i !== best)) K.dashArc(pin[0], pin[1] - 82, x, y, 0, eio(seg(lt, co + i * 0.12, co + i * 0.12 + 0.35)), i === best && m ? GREEN : C.ink, 14, 1);
          drawCar(x, y, dv, i === best && m ? 0.5 : 0.42, m && i !== best ? 0.45 : 1, i === best && m ? 1 : lt > ha ? 0.5 : 0);
        });
        K.mapPin(pin[0], pin[1], 0.55);
        if (lt > ha && !m) K.counterBox(540, 200, 0.65 * E(seg(lt, ha, ha + 0.25)), '3', 'CARS');
        if (m) { K.pill('MATCHED!', 540, 190, 66, GREEN, C.white, E(seg(lt, ma, ma + 0.25))); const [x, y] = carXY(near[best]); K.okTick(x + 70, y - 90, 0.6 * E(seg(lt, ma + 0.1, ma + 0.35))); }
      } });
    cue(st, 'whoosh'); cue(st + ha, 'pop', { gain: 0.28 }); cue(st + co, 'slide', { dur: 0.5, gain: 0.13 }); cue(st + ma, 'sparkle', { dur: 0.5, gain: 0.18 }); cue(st + ma + 0.1, 'pop', { gain: 0.3 });
  }

  // ── 12 · Split the map, sort the drivers, search next door. ──
  {
    const st = cut(11), sp = at('split', 11) - st, so = at('sort', 11) - st, se = at('search', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 700], zoom: 0.05, note: 'three panels pop on their words: SPLIT (honeycomb), SORT (cars in tiles), NEXT DOOR (lit 7-tile flower + pin)',
      draw(lt, d, t) {
        bg();
        const P = [[540, 330, sp, 'SPLIT'], [540, 650, so, 'SORT'], [540, 970, se, 'NEXT DOOR']];
        P.forEach(([x, y, w, lab], i) => {
          const k = E(seg(lt, w - 0.05, w + 0.25)); if (k <= 0) return;
          ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
          rr(-420, -135, 840, 270, 30); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
          ctx.save(); rr(-410, -125, 820, 250, 24); ctx.clip();
          if (i === 0) K.hexField(-200, 0, 52, 2, () => ({ fill: C.sky, a: 1, line: 5 }));
          if (i === 1) { const on = (q, r) => ((q - r) % 3 + 3) % 3 === 0; K.hexField(-200, 0, 52, 2, (q, r) => ({ fill: on(q, r) ? C.yellow : C.white, a: 0.7, line: 5 })); [[0, 0], [1, 1], [-1, -1], [2, -1], [-2, 1]].forEach(([q, r], j) => { const [cx, cy] = K.hexXY(-200, 0, 52, q, r); if (on(q, r)) K.carTop(cx, cy, 0.24, CAR_COLS[j]); }); }
          if (i === 2) { K.hexField(-200, 0, 52, 2, (q, r, dd) => ({ fill: dd === 0 ? C.yellow : dd === 1 ? '#FFE58A' : C.white, a: 1, line: 5 })); K.mapPin(-205, 20, 0.3); }
          ctx.restore(); ctx.restore();
          K.pill(lab, x + 210, y, 54, i === 2 ? C.yellow : C.ink, i === 2 ? C.ink : C.white, k);
        });
      } });
    cue(st, 'whoosh'); cue(st + sp, 'pop', { gain: 0.28 }); cue(st + so, 'pop', { gain: 0.28 }); cue(st + se, 'pop', { gain: 0.32 });
  }

  // ── 13 · Tomorrow, the finale: a plan for any system design question. ──
  {
    const st = cut(12), to = at('tomorrow', 12) - st, fi = at('finale', 12) - st, pl = at('plan', 12) - st, an = at('any', 12) - st;
    add({ id: 'S13', at: st, cam: [540, 700], zoom: 0.08, note: 'teaser: DAY 30/30 on "tomorrow"; FINALE + bursts on "finale"; plan card with 4 numbered rows (? ? ?) slides up on "plan", rows pop in; sparkle on "any"',
      draw(lt, d, t) {
        warm();
        K.pill('DAY 30 / 30', 540, 170, 62, C.yellow, C.ink, E(seg(lt, 0.02, 0.27)));
        if (lt > fi) { K.pill('FINALE', 540, 300, 50, C.red, C.white, E(seg(lt, fi, fi + 0.25))); K.burst(330, 300, 1.2, 1 - seg(lt, fi + 0.4, fi + 0.9)); K.burst(750, 300, 1.2, 1 - seg(lt, fi + 0.4, fi + 0.9)); }
        K.recapPlanCard(540, lerp(1500, 780, eo(seg(lt, 0.05, 0.45))), 0.95, ['? ? ?', '? ? ?', '? ? ?', '? ? ?'], (lt - pl) * 4, 0, 1);
        if (lt > an) K.sparkleStar(900, 520, 0.6, E(seg(lt, an, an + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + to, 'pop', { gain: 0.3 }); cue(st + fi, 'sparkle', { dur: 0.5, gain: 0.18 }); cue(st + pl, 'slide', { dur: 0.4, gain: 0.14 });
  }

  return { shots: S, cues: CUES };
}
