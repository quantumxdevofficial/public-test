// (27/30) DESIGN A NEWS FEED LIKE INSTAGRAM: the shot list. Analogy: a paperboy who delivers before you wake up.
// Your feed mixes posts from everyone you follow; checking each one at open time is too slow. Fan-out on write:
// when a friend posts, a copy drops into every follower's feed, so yours is ready before you open the app.
// Celebrity with hundreds of millions of followers → far too many copies. So celebrity posts are fetched at read time
// (when you open your feed), mixed in, and ranked by what you'll probably like. Loop: deliver the many, fetch the few.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, fillAll, circle, ell, line, rr, bigText } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const E = (v) => (v <= 0 ? 0 : eob(v));
const GREEN = '#5BAE6A';
const FC = K.FEED_COLS;
const bg = (ring = '#CFE8F3', base = C.sky) => { fillAll(base); circle(540, 760, 560, ring); };
const warm = () => bg('#F7E3C8', C.bg);
const rows = (n, o = {}) => Array.from({ length: n }, (_, i) => ({ col: FC[i % FC.length], y: i, ...o }));
// a point on a hop between two points (height h)
const arc = (x1, y1, x2, y2, h, u) => [lerp(x1, x2, u), lerp(y1, y2, u) - Math.sin(u * Math.PI) * h];

// the "people you follow" ring around a central phone
const RING = Array.from({ length: 6 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 3; return [540 + Math.cos(a) * 360, 760 + Math.sin(a) * 380]; });

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (w, i) => Wd(w, i);

  // ── 1 · How would you design a news feed like Instagram? ──
  {
    const st = cut(0), nf = at('news', 0) - st, ig = at('instagram', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 720], zoom: 0.1, note: 'DAY 27/30; phone pops; posts load into the feed from "news"; NEWS FEED pill; hearts float on "Instagram"',
      draw(lt, d, t) {
        bg();
        K.pill('DAY 27 / 30', 540, 190, 60, C.yellow, C.ink, E(seg(lt, 0, 0.25)));
        const sc = E(seg(lt, 0.05, 0.35));
        const p = seg(lt, nf - 0.1, nf + 0.8);
        if (sc > 0) { ctx.save(); ctx.translate(540, 730); ctx.scale(sc, sc); K.phone(0, 0, 0.85, () => K.feedList(rows(4).map((r, i) => ({ ...r, a: clamp(p * 4 - i) }))), 0); ctx.restore(); }
        if (lt > nf) K.pill('NEWS FEED', 540, 1150, 58, C.ink, C.white, E(seg(lt, nf, nf + 0.25)));
        if (lt > ig) for (let i = 0; i < 5; i++) { const u = seg(lt, ig + i * 0.15, ig + i * 0.15 + 1.1); if (u > 0 && u < 1) K.heart(lerp(800, 880 + (rnd(i) - 0.5) * 160, u), lerp(900, 380, u), 0.42 * (1 - u * 0.3)); }
      } });
    cue(st + 0.05, 'pop', { gain: 0.35 }); cue(st + nf, 'pop', { gain: 0.28 }); cue(st + ig, 'sparkle', { dur: 0.6, gain: 0.2 });
  }

  // ── 2 · Your feed mixes posts from everyone you follow, ──
  {
    const st = cut(1), mx = at('mixes', 1) - st, fo = at('follow', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.1, note: 'phone centre, six friends ring it (pop in); from "mixes" a post card flies from each friend into the phone; FOLLOWING pill on "follow"',
      draw(lt, d, t) {
        bg();
        let landed = 0;
        const fly = [];
        RING.forEach(([x, y], i) => {
          const k = eio(seg(lt, mx + i * 0.2, mx + i * 0.2 + 0.45));
          if (k >= 1) landed++;
          else if (k > 0) fly.push([lerp(x, 540, k), lerp(y, 760, k), lerp(0.5, 0.25, k), FC[i], (1 - k) * 0.3]);
        });
        K.phone(540, 760, 0.55, () => K.feedList(rows(Math.min(4, landed))));
        RING.forEach(([x, y], i) => K.avatar(x, y, 0.75, FC[i], { sc: E(seg(lt, i * 0.06, i * 0.06 + 0.3)) }));
        fly.forEach(([x, y, s, c, r]) => K.feedPost(x, y, s, c, { rot: r }));
        if (lt > fo) K.pill('FOLLOWING', 540, 170, 58, C.ink, C.white, E(seg(lt, fo, fo + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.25 }); cue(st + mx, 'slide', { dur: 1.2, gain: 0.14 }); cue(st + fo, 'pop', { gain: 0.28 });
  }

  // ── 3 · and checking each one when you open the app is way too slow. ──
  {
    const st = cut(2), ch = at('checking', 2) - st, op = at('open', 2) - st, sl = at('slow', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.1, note: 'same ring; phone shows a loading spinner; a yellow scan ring hops friend to friend from "checking"; TOO SLOW red pill + snail on "slow"',
      draw(lt, d, t) {
        bg();
        if (lt > ch) {
          const i = Math.floor((lt - ch) / 0.32) % 6, [x, y] = RING[i];
          line([[540, 760], [lerp(540, x, 0.8), lerp(760, y, 0.8)]], C.yellow, 10);
          ctx.save(); ctx.lineWidth = 14; ctx.strokeStyle = C.yellow; ctx.beginPath(); ctx.arc(x, y, 82 + Math.sin(lt * 12) * 6, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        }
        K.phone(540, 760, 0.55, () => K.feedList([], { spin: 1, t }));
        RING.forEach(([x, y], i) => K.avatar(x, y, 0.75, FC[i]));
        if (lt > sl) { K.pill('TOO SLOW', 540, 170, 64, C.red, C.white, E(seg(lt, sl, sl + 0.25))); K.snail(880, 1200, 0.6 * E(seg(lt, sl, sl + 0.3)), t); }
      } });
    cue(st, 'whoosh'); cue(st + ch, 'tock', { gain: 0.16 }); cue(st + ch + 0.64, 'tock', { gain: 0.16 }); cue(st + ch + 1.28, 'tock', { gain: 0.16 }); cue(st + sl, 'boing', { gain: 0.26 });
  }

  // ── 4 · So think of a paperboy. ──
  {
    const st = cut(3), pb = at('paperboy', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 760], zoom: 0.14, note: 'street with houses; the hero as a paperboy (cap, satchel of newspapers); waves a newspaper on "paperboy"; PAPERBOY pill',
      draw(lt, d, t) {
        fillAll(C.sky); circle(880, 260, 70, C.yellow);
        K.house(170, 640, 0.9, '#F29A3A'); K.house(910, 640, 0.9, '#5BAE6A');
        rr(-300, 790, 1680, 1400, 0); ctx.fillStyle = '#9FB7A0'; ctx.fill();
        rr(-300, 1060, 1680, 1000, 0); ctx.fillStyle = '#C9C2B4'; ctx.fill();
        const wv = lt > pb ? Math.sin((lt - pb) * 10) * 0.25 : 0;
        const arm = K.armPose(K.ARM.down, K.ARM.wave, eo(seg(lt, pb - 0.2, pb + 0.1)));
        const s = 0.62, my = 830;
        K.satchel(540, my, s);
        K.man({ x: 540, y: my, s, arm, eyes: 'n', mouth: lt > pb ? 'grin' : 'smile', brow: lt > pb ? 0.6 : 0, holding: (x, y) => K.newspaper(x, y - 40, 1.1, -0.5 + wv) });
        K.coachCap(540, my, s, C.red);
        if (lt > pb) K.pill('PAPERBOY', 540, 170, 66, C.yellow, C.ink, E(seg(lt, pb, pb + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + pb, 'pop', { gain: 0.32 });
  }

  // ── 5 · When a friend posts, a copy drops into every follower's feed, (two shots) ──
  {
    const st = cut(4), po = at('posts', 4) - st, cp = at('copy', 4) - st;
    const s2 = at('into', 4) - 0.06;
    add({ id: 'S05', at: st, cam: [540, 640], zoom: 0.12, note: 'friend avatar top; new post card pops under it on "posts" (NEW POST pill); on "copy" a second copy peels off the card (COPY pill)',
      draw(lt, d, t) {
        warm();
        K.avatar(540, 330, 1.1, FC[3], { sc: E(seg(lt, 0, 0.3)) });
        K.pill('FRIEND', 540, 140, 48, C.white, C.ink, E(seg(lt, 0.1, 0.35)));
        if (lt > po) {
          const k = eo(seg(lt, cp, cp + 0.4));
          K.feedPost(540 - k * 160, 760, 1.2, FC[3], { sc: E(seg(lt, po, po + 0.3)), rot: -k * 0.08 });
          if (lt > cp) K.feedPost(540 + k * 220, 760 + k * 40, 1.2, FC[3], { rot: k * 0.18 });
          K.pill('NEW POST', 540, 1150, 52, C.ink, C.white, E(seg(lt, po, po + 0.25)));
        }
        if (lt > cp) K.pill('COPY', 820, 520, 52, C.yellow, C.ink, E(seg(lt, cp, cp + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + po, 'pop', { gain: 0.3 }); cue(st + cp, 'zip', { gain: 0.2 });
    const ev = at('every', 4) - s2;
    const PH = [150, 410, 670, 930];
    add({ id: 'S05b', at: s2, cam: [540, 760], zoom: 0.05, note: 'friend + post top; copies hop down into four follower phones one by one from the cut (each phone gains the post as top row); EVERY FOLLOWER pill on "every"',
      draw(lt, d, t) {
        warm();
        K.avatar(540, 260, 0.7, FC[3]); K.feedPost(540, 520, 0.8, FC[3]);
        const fly = [];
        PH.forEach((x, i) => {
          const k = eio(seg(lt, 0.05 + i * 0.25, 0.5 + i * 0.25));
          if (k > 0 && k < 1) fly.push([...arc(540, 520, x, 920, 120, k), lerp(0.7, 0.35, k)]);
          const has = k >= 1;
          K.phone(x, 1000, 0.42, () => K.feedList(has ? [{ col: FC[3], y: 0, hi: 1 }, { col: FC[i], y: 1 }, { col: FC[(i + 2) % 6], y: 2 }] : [{ col: FC[i], y: 1 }, { col: FC[(i + 2) % 6], y: 2 }]));
        });
        fly.forEach(([x, y, s]) => K.feedPost(x, y, s, FC[3]));
        if (lt > ev) K.pill('EVERY FOLLOWER', 540, 160, 50, C.yellow, C.ink, E(seg(lt, ev, ev + 0.25)));
      } });
    cue(s2, 'whoosh'); [0, 1, 2, 3].forEach((i) => cue(s2 + 0.5 + i * 0.25, 'plop', { gain: 0.2 }));
  }

  // ── 6 · so yours is ready before you even open the app. ──
  {
    const st = cut(5), re = at('ready', 5) - st, op = at('open', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 720], zoom: 0.14, note: 'your phone, screen off; READY + tick on "ready" (feed already waiting); finger taps on "open" → full feed appears instantly; INSTANT pill',
      draw(lt, d, t) {
        warm();
        const on = lt > op;
        K.phone(540, 740, 1.0, on ? () => K.feedList(rows(4)) : () => { ctx.fillStyle = C.ink; ctx.fillRect(-166, -350, 332, 700); });
        K.tapFinger(540 + 60, 740 + 240, eo(seg(lt, op - 0.5, op)), on ? 1 : 0);
        if (on) K.ripple(540 + 20, 740 + 230, seg(lt, op, op + 0.5));
        if (lt > re && !on) { K.pill('READY', 540, 180, 62, GREEN, C.white, E(seg(lt, re, re + 0.25))); K.okTick(800, 380, 0.6 * E(seg(lt, re + 0.1, re + 0.35))); }
        if (on) K.pill('INSTANT', 540, 180, 64, C.yellow, C.ink, E(seg(lt, op, op + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + re, 'pop', { gain: 0.3 }); cue(st + op, 'pop', { gain: 0.34 }); cue(st + op + 0.05, 'sparkle', { dur: 0.4, gain: 0.18 });
  }

  // ── 7 · That's called fan-out on write. ──
  {
    const st = cut(6), fa = at('fan', 6) - st, wr = at('write', 6) - st;
    const TG = [[840, 380], [840, 620], [840, 860], [840, 1100]];
    add({ id: 'S07', at: st, cam: [540, 740], zoom: 0.06, note: 'one post card left; four lines fan out to four feeds on the right on "fan" with copies streaming; FAN-OUT pill, ON WRITE pill on "write"',
      draw(lt, d, t) {
        bg();
        const p = eio(seg(lt, fa - 0.1, fa + 0.35));
        TG.forEach(([x, y]) => line([[300, 740], [lerp(300, x - 90, p), lerp(740, y, p)]], C.ink, 10));
        TG.forEach(([x, y], i) => K.phone(x, y, 0.27, () => K.feedList(rows(3).map((r, j) => ({ ...r, col: FC[(i + j) % 6] })))));
        if (lt > fa + 0.3) TG.forEach(([x, y], i) => { const u = ((lt - fa) * 1.2 + i * 0.25) % 1; K.feedPost(lerp(300, x - 90, u), lerp(740, y, u), 0.3, FC[3]); });
        K.feedPost(250, 740, 1.0, FC[3], { sc: E(seg(lt, 0, 0.3)) });
        if (lt > fa) K.pill('FAN-OUT', 300, 300, 64, C.yellow, C.ink, E(seg(lt, fa, fa + 0.25)));
        if (lt > wr) K.pill('ON WRITE', 300, 1130, 56, C.ink, C.white, E(seg(lt, wr, wr + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + fa, 'slide', { dur: 0.4, gain: 0.16 }); cue(st + fa + 0.1, 'pop', { gain: 0.3 }); cue(st + wr, 'pop', { gain: 0.28 });
  }

  // ── 8 · But a celebrity has hundreds of millions of followers, ──
  {
    const st = cut(7), ce = at('celebrity', 7) - st, hu = at('hundreds', 7) - st, mi = at('millions', 7) - st, fo = at('followers', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 700], zoom: 0.07, note: 'celebrity avatar (gold ring, shades, star) drops in on "celebrity"; follower crowd floods the bottom from "hundreds"; counter rolls to 600M+ on "millions"',
      draw(lt, d, t) {
        bg('#F7E3C8', C.bg);
        K.crowdDots(40, 720, 1000, 500, eo(seg(lt, hu, fo + 0.4)), t, 24);
        const cs = E(seg(lt, ce - 0.1, ce + 0.25));
        if (cs > 0) for (let i = 0; i < 3; i++) K.sparkleStar(300 + Math.cos(t * 2 + i * 2.1) * 165, 400 + Math.sin(t * 2 + i * 2.1) * 165, 0.5, cs);
        K.avatar(300, 400, 1.35, '#9B6BD3', { star: 1, sc: cs });
        if (lt > hu) {
          const n = Math.floor(lerp(1, 600, eo(seg(lt, hu, mi + 0.4))));
          K.counterBox(770, 400, 0.85 * E(seg(lt, hu, hu + 0.25)), lt > mi + 0.4 ? '600M+' : n + 'M', 'FOLLOWERS');
        }
        if (lt > ce) K.pill('CELEBRITY', 300, 630, 50, C.yellow, C.ink, E(seg(lt, ce, ce + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ce, 'sparkle', { dur: 0.4, gain: 0.2 }); cue(st + hu, 'bubbles', { dur: 1.4, gain: 0.12 }); cue(st + mi + 0.4, 'pop', { gain: 0.3 });
  }

  // ── 9 · that's way too many copies for one post! ──
  {
    const st = cut(8), tm = at('too', 8) - st, co = at('copies', 8) - st, po = at('post', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 760], zoom: 0.08, note: 'star post on top sprays copies down onto a fan-out server that overloads: flames on "too", warning on "copies", 1 POST pill on "post"',
      draw(lt, d, t) {
        bg('#F7E3C8', C.bg);
        const hot = lt > tm ? 1 : 0;
        if (hot) K.flames(540, 1180, 1.5 * E(seg(lt, tm, tm + 0.3)), t);
        K.server(540, 900, 0.55, t * (1 + hot * 3));
        const shake = hot ? Math.sin(lt * 50) * 4 : 0;
        for (let i = 0; i < 24; i++) {
          if (lt < 0.1 + rnd(i + 3) * 0.3) continue;
          const ph = (lt * 1.6 + rnd(i)) % 1;
          const tx = 120 + rnd(i + 7) * 840, ty = 760 + rnd(i + 11) * 400;
          const [x, y] = arc(540, 380, tx, ty, 160, ph);
          K.feedPost(x + shake, y, 0.3, '#9B6BD3', { star: 1, rot: (rnd(i) - 0.5) * 1.2 * ph });
        }
        K.feedPost(540 + shake, 360, 0.9, '#9B6BD3', { star: 1 });
        if (lt > tm) K.pill('TOO MANY!', 230, 620, 52, C.red, C.white, E(seg(lt, tm, tm + 0.25)));
        if (lt > co) K.warning(860, 640, 0.7 * E(seg(lt, co, co + 0.25)));
        if (lt > po) K.pill('1 POST', 850, 330, 52, C.ink, C.white, E(seg(lt, po, po + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'bubbles', { dur: 1.2, gain: 0.12 }); cue(st + tm, 'alarm', { dur: 1.2, gain: 0.18 }); cue(st + co, 'slam', { gain: 0.28 }); cue(st + po, 'pop', { gain: 0.25 });
  }

  // ── 10 · So their posts get fetched only when you open your feed, ──
  {
    const st = cut(9), fe = at('fetched', 9) - st, on = at('only', 9) - st, op = at('open', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 720], zoom: 0.06, note: 'celebrity + their post stay top-left (NOT SENT); FETCH ON READ pill on "fetched"; your phone right pulses on "only"; on "open" it opens and pulls the star post down a hop into the feed',
      draw(lt, d, t) {
        bg();
        K.avatar(250, 330, 0.9, '#9B6BD3', { star: 1 });
        const k = eio(seg(lt, op, op + 0.55));
        const opened = lt > op;
        if (opened) { ctx.save(); ctx.setLineDash([24, 22]); line([[300, 620], [640, 760]], C.ink, 8); ctx.restore(); }
        const pu = lt > on && !opened ? 1 + 0.04 * Math.sin((lt - on) * 16) : 1;
        ctx.save(); ctx.translate(760, 860); ctx.scale(pu, pu);
        K.phone(0, 0, 0.75, opened ? () => K.feedList([{ col: '#9B6BD3', star: 1, y: 0, a: k >= 1 ? 1 : 0, hi: 1 }, { col: FC[0], y: k >= 1 ? 1 : 0 }, { col: FC[1], y: k >= 1 ? 2 : 1 }, { col: FC[2], y: k >= 1 ? 3 : 2 }]) : () => { ctx.fillStyle = C.ink; ctx.fillRect(-166, -350, 332, 700); });
        ctx.restore();
        if (k < 1) { const [x, y] = arc(250, 640, 760, 720, 140, k); K.feedPost(x, y, lerp(0.8, 0.5, k), '#9B6BD3', { star: 1 }); }
        if (!opened) K.pill('NOT SENT', 250, 830, 42, C.white, C.ink);
        if (lt > fe) K.pill('FETCH ON READ', 540, 120, 56, C.yellow, C.ink, E(seg(lt, fe, fe + 0.25)));
        if (opened) K.tapFinger(760 + 40, 860 + 230, 1, 1);
      } });
    cue(st, 'whoosh'); cue(st + fe, 'pop', { gain: 0.3 }); cue(st + op, 'pop', { gain: 0.28 }); cue(st + op + 0.05, 'slide', { dur: 0.5, gain: 0.15 }); cue(st + op + 0.55, 'plop', { gain: 0.24 });
  }

  // ── 11 · then mixed in and ranked by what you'll probably like. ──
  {
    const st = cut(10), mx = at('mixed', 10) - st, rk = at('ranked', 10) - st, lk = at('like', 10) - st;
    // three friend posts, the star post slides into slot 3; ranking reorders them (rank = ORDER1 + 1)
    const ORDER0 = [0, 1, 2, 3], ORDER1 = [2, 0, 3, 1];
    const COLS = [FC[0], FC[1], FC[2], '#9B6BD3'];
    add({ id: 'S11', at: st, cam: [540, 720], zoom: 0.06, note: 'big feed: three friend posts; star post slides in on "mixed" (MIXED IN pill); on "ranked" rows reshuffle with rank badges 1-4 (RANKED pill); heart on the top row on "like"',
      draw(lt, d, t) {
        warm();
        const sx = eo(seg(lt, mx, mx + 0.4)), rp = eio(seg(lt, rk, rk + 0.6)), ranked = lt > rk;
        const rs = [0, 1, 2, 3].map((i) => ({ col: COLS[i], star: i === 3 ? 1 : 0, y: lerp(ORDER0[i], ORDER1[i], rp), x: i === 3 ? (1 - sx) * 380 : 0, a: i === 3 ? (lt > mx ? 1 : 0) : 1, num: ranked ? ORDER1[i] + 1 : null, heart: i === 1 && lt > lk ? 1 : 0, hi: i === 3 && lt > mx && !ranked ? 1 : 0 }));
        K.phone(540, 760, 1.0, () => K.feedList(rs));
        if (lt > mx) K.pill('MIXED IN', 300, 240, 52, C.white, C.ink, E(seg(lt, mx, mx + 0.25)));
        if (ranked) K.pill('RANKED', 790, 240, 58, C.yellow, C.ink, E(seg(lt, rk, rk + 0.25)));
        if (lt > lk) { const u = seg(lt, lk, lk + 0.9); K.heart(890, lerp(560, 360, eo(u)), 0.5 * E(seg(lt, lk, lk + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + mx, 'slide', { dur: 0.4, gain: 0.15 }); cue(st + rk, 'zip', { gain: 0.2 }); cue(st + rk + 0.6, 'pop', { gain: 0.26 }); cue(st + lk, 'pop', { gain: 0.32 });
  }

  // ── 12 · Deliver the many, fetch the few. ──
  {
    const st = cut(11), dl = at('deliver', 11) - st, fe = at('fetch', 11) - st;
    const LP = [100, 230, 360];
    add({ id: 'S12', at: st, cam: [540, 700], zoom: 0.05, note: 'split: left a friend pushes copies down to three phones (DELIVER MANY on "deliver"); right one phone pulls the star post (FETCH FEW on "fetch"); hero centre grins, winks on "fetch"',
      draw(lt, d, t) {
        warm();
        K.avatar(230, 330, 0.7, FC[3]);
        LP.forEach((x, i) => K.phone(x, 760, 0.25, () => K.feedList(rows(3))));
        if (lt > dl) LP.forEach((x, i) => { const u = ((lt - dl) * 1.3 + i * 0.33) % 1; K.feedPost(lerp(230, x, u), lerp(430, 650, u), 0.25, FC[3]); });
        K.avatar(850, 330, 0.7, '#9B6BD3', { star: 1 });
        K.phone(850, 760, 0.3, () => K.feedList(rows(3)));
        if (lt > fe) { const u = eio(seg(lt, fe, fe + 0.5)); K.feedPost(850, lerp(440, 640, u), 0.3, '#9B6BD3', { star: 1 }); }
        K.man({ x: 560, y: 1000, s: 0.4, arm: K.ARM.down, eyes: lt > fe ? 'wink' : 'n', mouth: 'grin' });
        if (lt > dl) K.pill('DELIVER MANY', 250, 220, 44, GREEN, C.white, E(seg(lt, dl, dl + 0.25)));
        if (lt > fe) K.pill('FETCH FEW', 830, 220, 46, C.yellow, C.ink, E(seg(lt, fe, fe + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + dl, 'pop', { gain: 0.3 }); cue(st + fe, 'pop', { gain: 0.32 });
  }

  // ── 13 · Tomorrow: design video streaming like YouTube. ──
  {
    const st = cut(12), to = at('tomorrow', 12) - st, vi = at('video', 12) - st, yt = at('youtube', 12) - st;
    add({ id: 'S13', at: st, cam: [540, 720], zoom: 0.08, note: 'teaser: DAY 28/30 on "tomorrow"; video player pops and plays; VIDEO STREAMING pill on "video"; play bar fills from "YouTube"',
      draw(lt, d, t) {
        bg();
        if (lt > to) K.pill('DAY 28 / 30', 540, 230, 60, C.yellow, C.ink, E(seg(lt, to, to + 0.25)));
        const sc = E(seg(lt, 0.05, 0.35));
        if (sc > 0) { ctx.save(); ctx.translate(540, 720); ctx.scale(sc, sc); K.player(0, 0, 1.15, t, { played: 0.1 + 0.6 * seg(lt, yt, d), buffered: 0.2 + 0.7 * seg(lt, yt - 0.3, d) }); ctx.restore(); }
        if (lt > vi) K.pill('VIDEO STREAMING', 540, 1150, 54, C.ink, C.white, E(seg(lt, vi, vi + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + to, 'pop', { gain: 0.3 }); cue(st + vi, 'pop', { gain: 0.28 }); cue(st + yt, 'sparkle', { dur: 0.5, gain: 0.18 });
  }

  return { shots: S, cues: CUES };
}
