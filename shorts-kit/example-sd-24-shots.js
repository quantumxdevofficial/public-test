// (24/30) CONSISTENT HASHING: the shot list. Analogy: a circular bus route, servers are the bus stops.
// Naive way: hash(key) % N → add one server and most keys move (9 of 12 here). Ring: each key lands on the ring and
// walks clockwise to the next stop. Add a stop → only the keys just before it move (2 of 11), everyone else stays put.
// Used by Cassandra and DynamoDB. Loop: add a server, move a slice, not everything. Tease: URL shortener.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, fillAll, circle, ell, line, rr, bigText } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const E = (v) => (v <= 0 ? 0 : eob(v));
const GREEN = '#5BAE6A', BLUE = '#3A7BD5', ORANGE = '#F29A3A', PURPLE = '#8A63D2', GREY = '#9AA1AC';
const bg = (ring = '#CFE8F3', base = C.sky) => { fillAll(base); circle(540, 760, 560, ring); };
const warm = () => bg('#F7E3C8', C.bg);

// ── the ring ──
const CX = 540, CY = 760, R = 300;
const SRV = [{ d: 300, col: BLUE, l: 'A' }, { d: 45, col: ORANGE, l: 'B' }, { d: 150, col: C.pink, l: 'C' }, { d: 230, col: PURPLE, l: 'D' }];
const NEW = { d: 95, col: GREEN, l: 'E' };
const ALL = [...SRV, NEW];
const KEYS = [5, 22, 62, 80, 122, 175, 205, 255, 280, 322, 342];
const owner = (deg, list) => { const s = [...list].sort((a, b) => a.d - b.d); return s.find((v) => v.d >= deg) || s[0]; };
const cwTo = (from, to) => (to >= from ? to : to + 360);
const keyR = R, srvR = R + 10;
/** a walking trail on the inner lane from deg a to b (clockwise) */
function trail(a, b, col, al = 1) {
  if (al <= 0 || b <= a) return;
  ctx.save(); ctx.globalAlpha = 0.85 * al; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(CX, CY, R - 62, a * Math.PI / 180, b * Math.PI / 180); ctx.lineWidth = 22; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.lineWidth = 12; ctx.strokeStyle = col; ctx.stroke();
  const [x, y] = K.ringAt(CX, CY, R - 62, b); circle(x, y, 15, C.ink); circle(x, y, 9, col);
  ctx.restore();
}
// where each key parks: just before its stop, stacked so they don't overlap
const spread = (list) => { const base = KEYS.map((dg) => owner(dg, list).d); return KEYS.map((dg, i) => { const n = KEYS.filter((_, j) => j > i && base[j] === base[i]).length; return cwTo(dg, base[i]) - 15 - n * 13; }); };
function stops(t, list, sc = null) {
  list.forEach((s, i) => { const [x, y] = K.ringAt(CX, CY, srvR, s.d); K.stopServer(x, y + 30, 0.78, s.col, s.l, t + i, sc ? sc[i] : 1); });
}
/** draw keys: pos[i] = degrees, col[i] = colour, sc[i] scale, ring[i] highlight phase */
function keys(pos, col, sc = null, ring = null) {
  pos.forEach((d, i) => { const [x, y] = K.ringAt(CX, CY, keyR, d); K.keyChip(x, y, 26, col[i], sc ? sc[i] : 1, ring ? ring[i] : 0); });
}

// ── server row for the mod shots ──
const COLS4 = [180, 400, 620, 840], COLS5 = [140, 340, 540, 740, 940], ROWY = 1040;
const NK = [3, 7, 8, 11, 14, 17, 22, 26, 29, 33, 38, 41];
function numChip(x, y, n, col = C.white, sc = 1, ring = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  if (ring > 0) { ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI * 2); ctx.lineWidth = 9; ctx.strokeStyle = C.red; ctx.stroke(); }
  circle(0, 0, 38, C.ink); circle(0, 0, 31, col);
  ctx.fillStyle = col === C.white ? C.ink : C.white; ctx.font = '900 34px Inter, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(n), 0, 2);
  ctx.restore();
}
function rowServers(xs, t, lit = -1, sc = null) {
  xs.forEach((x, i) => {
    const s = sc ? sc[i] : 1; if (s <= 0) return;
    if (i === lit) circle(x, ROWY, 115 * s, C.yellow);
    K.server(x, ROWY, 0.3 * s, t + i);
    K.pill(String(i), x, ROWY + 120, 40, C.ink, C.white, s);
  });
}
function colPos(n, mod, xs) {
  const c = n % mod, idx = NK.filter((k) => k % mod === c).indexOf(n);
  return [xs[c], ROWY - 150 - idx * 82];
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (w, i) => Wd(w, i);

  // ── 1 · How does an app decide which server stores your data? ──
  {
    const st = cut(0), de = at('decide', 0) - st, sv = at('server', 0) - st, da = at('data', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.1, note: 'DAY 24/30; four servers; a key chip hops server to server from "decide"; "?" on "server"; YOUR DATA pill on "data"',
      draw(lt, d, t) {
        bg();
        rowServers(COLS4, t, -1, COLS4.map((_, i) => E(seg(lt, 0.05 * i, 0.3 + 0.05 * i))));
        K.pill('DAY 24 / 30', 540, 170, 60, C.yellow, C.ink, E(seg(lt, 0, 0.25)));
        if (lt > de) {
          const h = (lt - de) * 2.2, i0 = Math.floor(h) % 4, i1 = (i0 + 1) % 4, u = eio(h % 1);
          const x = lerp(COLS4[i0], COLS4[i1], u), y = 760 - Math.sin(u * Math.PI) * 140;
          K.keyChip(x, y, 50, C.white, E(seg(lt, de, de + 0.25)));
        }
        if (lt > sv) bigText('?', 540, 500, 170, C.yellow, 0.12, E(seg(lt, sv, sv + 0.25)));
        if (lt > da) K.pill('YOUR DATA', 540, 330, 56, C.ink, C.white, E(seg(lt, da, da + 0.25)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.35 }); cue(st + de, 'boing', { gain: 0.2 }); cue(st + sv, 'pop', { gain: 0.25 }); cue(st + da, 'pop', { gain: 0.25 });
  }

  // ── 2 · The simple trick: turn the key into a number, ──
  {
    const st = cut(1), ke = at('key', 1) - st, nu = at('number', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 700], zoom: 0.12, note: 'HASH blender; key chip "photo.jpg" drops in on "key", blender spins; number chip 17 pops out on "number"',
      draw(lt, d, t) {
        warm();
        const spin = lt > ke + 0.3 && lt < nu + 0.2 ? 1 : 0;
        K.blender(540, 780, 0.75, spin ? lt * 30 : 0, null, t);
        if (lt < ke + 0.4) { const y = lerp(260, 560, eio(seg(lt, ke, ke + 0.4))); const a = E(seg(lt, 0.1, 0.35)); K.keyChip(540, y, 46, C.white, a); if (lt < ke) K.pill('photo.jpg', 540, y - 100, 44, C.ink, C.white, a); }
        if (lt > nu) { const k = eo(seg(lt, nu, nu + 0.35)); numChip(lerp(700, 850, k), lerp(900, 560, k), 17, C.yellow, 2.4 * E(seg(lt, nu, nu + 0.25))); K.pill('KEY → 17', 540, 200, 60, C.yellow, C.ink, E(seg(lt, nu, nu + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + ke + 0.35, 'plop', { gain: 0.25 }); cue(st + ke + 0.4, 'bubbles', { dur: 0.8, gain: 0.15 }); cue(st + nu, 'pop', { gain: 0.32 });
  }

  // ── 3 · and divide by the number of servers. ──
  {
    const st = cut(2), dv = at('divide', 2) - st, sv = at('servers', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.1, note: 'card "17 % 4 = 1" on "divide"; four numbered servers; server 1 lights and the 17 chip flies to it on "servers"',
      draw(lt, d, t) {
        bg();
        rowServers(COLS4, t, lt > sv ? 1 : -1);
        K.modCard(540, 420, 1, '17 % 4', '1', C.yellow, E(seg(lt, dv, dv + 0.25)));
        const k = eio(seg(lt, sv, sv + 0.45));
        numChip(lerp(540, COLS4[1], k), lerp(640, ROWY - 150, k), 17, C.yellow, 1.2);
        if (lt > sv) K.pill('4 SERVERS', 540, 200, 54, C.ink, C.white, E(seg(lt, sv, sv + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + dv, 'pop', { gain: 0.3 }); cue(st + sv, 'slide', { dur: 0.4, gain: 0.15 }); cue(st + sv + 0.45, 'thud', { gain: 0.25 });
  }

  // ── 4 · But add just one server, and the math changes, ──
  {
    const st = cut(3), ad = at('add', 3) - st, ma = at('math', 3) - st, ch = at('changes', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 760], zoom: 0.1, note: 'a fifth server slides in on "add" and the row re-spaces; card flips to "17 % 5 = 2" (red) on "math"; 17 jumps from server 1 to 2 on "changes"',
      draw(lt, d, t) {
        bg();
        const k = eio(seg(lt, ad, ad + 0.5));
        const xs = [0, 1, 2, 3].map((i) => lerp(COLS4[i], COLS5[i], k)).concat([lerp(1300, COLS5[4], k)]);
        const tgt = lt > ch ? 2 : 1;
        rowServers(xs, t, tgt);
        if (lt > ad) K.pill('+1 SERVER', 540, 200, 56, GREEN, C.white, E(seg(lt, ad, ad + 0.25)));
        if (lt < ma) K.modCard(540, 420, 1, '17 % 4', '1'); else K.modCard(540, 420, 1, '17 % 5', '2', C.red, lerp(1.25, 1, eo(seg(lt, ma, ma + 0.2))));
        const j = eio(seg(lt, ch, ch + 0.4));
        numChip(lerp(xs[1], xs[2], j), ROWY - 150 - Math.sin(j * Math.PI) * 120, 17, C.yellow, 1.2);
      } });
    cue(st, 'whoosh'); cue(st + ad, 'slide', { dur: 0.5, gain: 0.18 }); cue(st + ma, 'slam', { gain: 0.22 }); cue(st + ch, 'boing', { gain: 0.2 });
  }

  // ── 5 · so most keys move to a new server. Chaos. ──
  {
    const st = cut(4), mo = at('move', 4) - st, ch = at('chaos', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 760], zoom: 0.14, note: '12 key chips stacked on 5 servers by %4; on "move" they fly to their %5 server, movers get red rings; CHAOS + 9 OF 12 MOVED on "chaos"',
      draw(lt, d, t) {
        bg();
        const shake = lt > ch ? Math.sin(lt * 60) * 8 * clamp(1 - (lt - ch) * 1.5) : 0;
        ctx.save(); ctx.translate(shake, 0);
        rowServers(COLS5, t);
        NK.forEach((n, i) => {
          const a = colPos(n, 4, COLS5), b = colPos(n, 5, COLS5), moved = n % 4 !== n % 5;
          const k = eio(seg(lt, mo + i * 0.04, mo + 0.5 + i * 0.04));
          numChip(lerp(a[0], b[0], k), lerp(a[1], b[1], k) - Math.sin(k * Math.PI) * 120, n, C.white, 0.9, moved && lt > mo ? 1 : 0);
        });
        ctx.restore();
        if (lt > ch) { K.burst(540, 300, 2.4, clamp(1 - (lt - ch) * 2)); bigText('CHAOS!', 540, 300, 140, C.red, -0.05, lerp(1.4, 1, eo(seg(lt, ch, ch + 0.2)))); K.pill('9 OF 12 MOVED', 540, 160, 52, C.ink, C.white, E(seg(lt, ch + 0.15, ch + 0.4))); }
      } });
    cue(st, 'whoosh'); cue(st + mo, 'slide', { dur: 0.8, gain: 0.2 }); cue(st + ch, 'slam', { gain: 0.3 }); cue(st + ch + 0.05, 'alarm', { dur: 0.5, gain: 0.15 });
  }

  // ── 6 · Consistent hashing fixes this with a ring. ──
  {
    const st = cut(5), co = at('consistent', 5) - st, ri = at('ring', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 760], zoom: 0.12, note: 'ring road draws itself clockwise from "consistent"; CONSISTENT HASHING pill; burst + THE RING pill in the middle on "ring"',
      draw(lt, d, t) {
        bg();
        K.ringRoad(CX, CY, R, eio(seg(lt, co, ri + 0.1)));
        if (lt > co) K.pill('CONSISTENT HASHING', 540, 220, 60, C.yellow, C.ink, E(seg(lt, co, co + 0.25)));
        if (lt > ri) { K.burst(CX, CY, 1.8, clamp(1 - (lt - ri) * 2)); K.pill('THE RING', CX, CY, 58, C.ink, C.white, E(seg(lt, ri, ri + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + co, 'slide', { dur: 0.9, gain: 0.15 }); cue(st + ri, 'sparkle', { dur: 0.4, gain: 0.22 });
  }

  // ── 7 · Picture a circular bus route, ──
  {
    const st = cut(6), ci = at('circular', 6) - st, ro = at('route', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 760], zoom: 0.08, note: 'the ring is a road; a yellow bus drives round it clockwise; BUS ROUTE pill on "route"',
      draw(lt, d, t) {
        warm();
        K.ringRoad(CX, CY, R);
        const deg = -150 + lt * 110, a = deg * Math.PI / 180, [x, y] = K.ringAt(CX, CY, R, deg);
        K.bus(x, y, 0.42 * E(seg(lt, 0, 0.3)), a + Math.PI / 2);
        if (lt > ci) K.pill('↻', CX, CY - 110, 70, C.yellow, C.ink, E(seg(lt, ci, ci + 0.25)));
        if (lt > ro) K.pill('BUS ROUTE', CX, CY, 58, C.ink, C.white, E(seg(lt, ro, ro + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.2, gain: 0.12 }); cue(st + ro, 'pop', { gain: 0.28 });
  }

  // ── 8 · with the servers as the bus stops. ──
  {
    const st = cut(7), sv = at('servers', 7) - st, sp = at('stops', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 760], zoom: 0.1, note: 'four stop-servers A-D pop onto the ring one by one from "servers"; SERVERS = STOPS pill on "stops"',
      draw(lt, d, t) {
        bg();
        K.ringRoad(CX, CY, R);
        stops(t, SRV, SRV.map((_, i) => E(seg(lt, sv + i * 0.12, sv + 0.25 + i * 0.12))));
        if (lt > sp) K.pill('SERVERS = STOPS', CX, CY, 52, C.ink, C.white, E(seg(lt, sp, sp + 0.25)));
      } });
    cue(st, 'whoosh'); [0, 1, 2, 3].forEach((i) => cue(st + sv + i * 0.12, 'pop', { gain: 0.22 })); cue(st + sp, 'pop', { gain: 0.3 });
  }

  // ── 9 · Each key lands somewhere on the ring, ──
  {
    const st = cut(8), ke = at('key', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 760], zoom: 0.08, note: 'white key chips fly from the centre onto spots on the ring from "key"; KEYS pill',
      draw(lt, d, t) {
        bg();
        K.ringRoad(CX, CY, R); stops(t, SRV);
        KEYS.forEach((dg, i) => {
          const k = eo(seg(lt, ke + i * 0.09, ke + 0.35 + i * 0.09)); if (k <= 0) return;
          const r = lerp(40, keyR, k), [x, y] = K.ringAt(CX, CY, r, dg); K.keyChip(x, y, 26, C.white, 1, k >= 1 ? clamp((lt - ke - 0.35 - i * 0.09) * 2) : 0);
        });
        if (lt > ke) K.pill('KEYS', CX, CY, 58, C.yellow, C.ink, E(seg(lt, ke, ke + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ke, 'sparkle', { dur: 1.0, gain: 0.15 });
  }

  // ── 10 · and walks clockwise to the next stop. ──
  {
    const st = cut(9), wa = at('walks', 9) - st, nx = at('next', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 760], zoom: 0.1, note: 'keys slide clockwise along the road to the next stop and take its colour from "walks"; CLOCKWISE pill; NEXT STOP on "next"',
      draw(lt, d, t) {
        bg();
        K.ringRoad(CX, CY, R); stops(t, SRV);
        const k = eio(seg(lt, wa, nx + 0.4));
        KEYS.forEach((dg) => trail(dg, lerp(dg, cwTo(dg, owner(dg, SRV).d) - 8, k), owner(dg, SRV).col, k > 0 ? 1 : 0));
        keys(KEYS, KEYS.map((dg) => (k >= 1 ? owner(dg, SRV).col : C.white)));
        if (lt > wa) K.pill('CLOCKWISE ↻', CX, CY, 54, C.ink, C.white, E(seg(lt, wa, wa + 0.25)));
        if (lt > nx) K.pill('NEXT STOP', CX, 230, 56, C.yellow, C.ink, E(seg(lt, nx, nx + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + wa, 'slide', { dur: 1.0, gain: 0.16 }); cue(st + nx + 0.4, 'pop', { gain: 0.25 });
  }

  // ── 11 · Now add a new stop. ──
  {
    const st = cut(10), ne = at('new', 10) - st;
    add({ id: 'S11', at: st, cam: [600, 900], zoom: 0.14, note: 'keys parked at their stops; a new green stop E pops in between B and C on "new" with a burst; NEW SERVER pill',
      draw(lt, d, t) {
        bg();
        K.ringRoad(CX, CY, R); stops(t, SRV);
        keys(KEYS, KEYS.map((dg) => owner(dg, SRV).col));
        if (lt > ne) { const [x, y] = K.ringAt(CX, CY, srvR, NEW.d); K.stopServer(x, y + 30, 0.78, NEW.col, NEW.l, t, E(seg(lt, ne, ne + 0.3))); K.burst(x, y - 60, 2, clamp(1 - (lt - ne) * 2)); K.pill('NEW SERVER', CX, CY, 54, GREEN, C.white, E(seg(lt, ne, ne + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + ne, 'pop', { gain: 0.35 }); cue(st + ne + 0.05, 'sparkle', { dur: 0.4, gain: 0.2 });
  }

  // ── 12 · Only the keys just before it move over, ──
  {
    const st = cut(11), be = at('before', 11) - st, mo = at('move', 11) - st;
    add({ id: 'S12', at: st, cam: [620, 880], zoom: 0.12, note: 'yellow slice B→E lights on "before"; the two keys in it slide to E and turn green on "move"',
      draw(lt, d, t) {
        bg();
        if (lt > be) K.sliceWedge(CX, CY, R + 40, SRV[1].d, NEW.d, C.yellow, 0.55 * E(seg(lt, be, be + 0.3)));
        K.ringRoad(CX, CY, R); stops(t, ALL);
        const k = eio(seg(lt, mo, mo + 0.5));
        const mv = KEYS.map((dg) => owner(dg, SRV) !== owner(dg, ALL));
        KEYS.forEach((dg, i) => { if (mv[i] && lt > mo) trail(dg, lerp(dg, NEW.d - 8, k), GREEN, 1); });
        keys(KEYS, KEYS.map((dg, i) => (mv[i] && k >= 1 ? GREEN : owner(dg, SRV).col)),
          null, KEYS.map((dg, i) => (mv[i] && lt > be ? ((lt - be) % 0.8) / 0.8 : 0)));
        if (lt > mo) K.pill('ONLY THESE MOVE', CX, CY, 50, C.ink, C.white, E(seg(lt, mo, mo + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + be, 'pop', { gain: 0.28 }); cue(st + mo, 'slide', { dur: 0.5, gain: 0.16 });
  }

  // ── 13 · and everyone else stays put. ──
  {
    const st = cut(12), ev = at('everyone', 12) - st, sp = at('stays', 12) - st;
    add({ id: 'S13', at: st, cam: [540, 760], zoom: 0.1, note: 'all keys at their stops; green ticks pop over the unmoved ones from "everyone"; 2 OF 11 MOVED pill on "stays"',
      draw(lt, d, t) {
        bg();
        K.ringRoad(CX, CY, R); stops(t, ALL);
        const b = KEYS;
        keys(b, KEYS.map((dg) => owner(dg, ALL).col));
        KEYS.forEach((dg, i) => { if (owner(dg, SRV) === owner(dg, ALL) && lt > ev) { const [x, y] = K.ringAt(CX, CY, keyR - 66, b[i]); K.okTick(x, y, 0.3 * E(seg(lt, ev + i * 0.03, ev + 0.2 + i * 0.03))); } });
        if (lt > sp) K.pill('2 OF 11 MOVED', CX, CY, 54, GREEN, C.white, E(seg(lt, sp, sp + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ev, 'sparkle', { dur: 0.5, gain: 0.18 }); cue(st + sp, 'pop', { gain: 0.3 });
  }

  // ── 14 · That's why Cassandra and DynamoDB use it. ──
  {
    const st = cut(13), ca = at('cassandra', 13) - st, dy = at('dynamodb', 13) - st, us = at('use', 13) - st;
    add({ id: 'S14', at: st, cam: [540, 740], zoom: 0.08, note: 'CASSANDRA card on "cassandra", DYNAMODB card on "dynamodb"; USED FOR REAL pill on "use"',
      draw(lt, d, t) {
        warm();
        K.dbCard(540, 520, 1, 'CASSANDRA', BLUE, E(seg(lt, Math.min(ca, 0.15), Math.min(ca, 0.15) + 0.25)));
        K.dbCard(540, 920, 1, 'DYNAMODB', ORANGE, E(seg(lt, dy, dy + 0.25)));
        if (lt > us) K.pill('USED FOR REAL', 540, 220, 58, C.yellow, C.ink, E(seg(lt, us, us + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ca, 'pop', { gain: 0.3 }); cue(st + dy, 'pop', { gain: 0.3 }); cue(st + us, 'sparkle', { dur: 0.4, gain: 0.18 });
  }

  // ── 15 · Add a server, move a slice, not everything. ──
  {
    const st = cut(14), sv = at('server', 14) - st, sl = at('slice', 14) - st, ev = at('everything', 14) - st;
    const cx = 680, cy = 700, r = 220;
    add({ id: 'S15', at: st, cam: [540, 760], zoom: 0.1, note: 'small ring right; green stop pops on "server"; slice glows on "slice"; guy left winks + NOT EVERYTHING on "everything"',
      draw(lt, d, t) {
        bg();
        if (lt > sl) K.sliceWedge(cx, cy, r + 30, SRV[1].d, NEW.d, C.yellow, 0.6 * E(seg(lt, sl, sl + 0.3)));
        K.ringRoad(cx, cy, r, 1, 54);
        [...SRV, ...(lt > sv ? [NEW] : [])].forEach((s, i) => { const [x, y] = K.ringAt(cx, cy, r + 8, s.d); K.stopServer(x, y + 24, 0.58, s.col, s.l, t + i, s === NEW ? E(seg(lt, sv, sv + 0.25)) : 1); });
        K.man({ x: 190, y: 1010, s: 0.6, arm: K.ARM.point, armL: K.ARM.down, finger: 0, eyes: lt > ev ? 'wink' : 'n', mouth: 'grin' });
        if (lt > sl) K.pill('MOVE A SLICE', cx, 1100, 50, C.yellow, C.ink, E(seg(lt, sl, sl + 0.25)));
        if (lt > ev) K.pill('NOT EVERYTHING', 540, 220, 56, C.red, C.white, E(seg(lt, ev, ev + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + sv, 'pop', { gain: 0.28 }); cue(st + sl, 'sparkle', { dur: 0.4, gain: 0.2 }); cue(st + ev, 'pop', { gain: 0.3 });
  }

  // ── 16 · Tomorrow: design a URL shortener. ──
  {
    const st = cut(15), to = at('tomorrow', 15) - st, sh = at('shortener', 15) - st;
    add({ id: 'S16', at: st, cam: [540, 700], zoom: 0.08, note: 'teaser: DAY 25/30 on "tomorrow"; long link pill squashes into a short one on "shortener"',
      draw(lt, d, t) {
        bg();
        if (lt > to) K.pill('DAY 25 / 30', 540, 300, 60, C.yellow, C.ink, E(seg(lt, to, to + 0.25)));
        const k = eio(seg(lt, sh, sh + 0.4));
        if (k < 0.5) K.pill('mysite.com/blog/2026/a-very-long-link', 540, 760, 38, C.white, C.ink, lerp(1, 0.4, k * 2) * E(seg(lt, 0.1, 0.35)));
        else K.pill('sho.rt/x7K', 540, 760, 80, C.white, C.ink, lerp(0.4, 1, (k - 0.5) * 2));
        if (lt > sh) { K.burst(540, 760, 2.4, clamp(1 - (lt - sh - 0.3) * 2)); K.pill('URL SHORTENER', 540, 1050, 54, C.ink, C.white, E(seg(lt, sh, sh + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + to, 'pop', { gain: 0.3 }); cue(st + sh, 'zip', { gain: 0.22 }); cue(st + sh + 0.35, 'pop', { gain: 0.3 });
  }

  return { shots: S, cues: CUES };
}
