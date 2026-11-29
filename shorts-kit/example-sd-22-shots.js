// (22/30) WHAT IS A SINGLE POINT OF FAILURE: the shot list. Analogy: an island town with just one bridge.
// One broken part takes the whole app down = a single point of failure. Island town, one bridge: it closes, nobody gets in
// or out. Apps: everything on one server, it crashes, everyone's locked out. Fix = redundancy (a backup): a second bridge,
// two or more servers, the load balancer sends people to the rest. Twist: the load balancer can fail too, so big apps
// give it a backup too. Loop: one bridge is a risk, two is a plan. Tease: health checks and failover.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, fillAll, circle, ell, line, rr, bigText } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const E = (v) => (v <= 0 ? 0 : eob(v));
const GREEN = '#5BAE6A', BLUE = '#3A7BD5', ORANGE = '#F29A3A', PURPLE = '#8A63D2';
const PCOLS = [C.yellow, GREEN, ORANGE, C.pink, BLUE];
const bg = (ring = '#CFE8F3', base = C.sky) => { fillAll(base); circle(540, 740, 560, ring); };
const warm = () => bg('#F7E3C8', C.bg);
const BY0 = K.MAINLAND_Y - 40;                       // bridge top (on the mainland road)
// cars looping along a bridge at x: n cars, speed v px/s. stopY = queue line for down-going cars (up-going ones vanish)
function traffic(x, y0, y1, t, n = 3, v = 260, stopY = null, ofs = 0) {
  const len = y1 - y0 + 200;
  for (let k = 0; k < n; k++) {
    const dn = k % 2 === 0, lane = dn ? -34 : 34;
    const u = ((t * v + k * len / n + ofs) % len + len) % len;
    let y = dn ? y0 - 100 + u : y1 + 100 - u;
    if (stopY != null && !dn) continue;
    if (stopY != null) y = Math.min(y, stopY - 140 * Math.floor(k / 2));
    K.carV(x + lane, y, 0.42, PCOLS[(k + 1) % 5], dn ? 1 : -1);
  }
}
// users in a row at the top, each wired to (tx, ty)
function users(lt, a0, tx, ty, broken = 0, y = 250) {
  for (let k = 0; k < 5; k++) {
    const x = 140 + k * 200, p = E(seg(lt, a0 + k * 0.05, a0 + 0.25 + k * 0.05));
    if (p <= 0) continue;
    ctx.save(); ctx.globalAlpha = 0.5 * clamp(p); line([[x, y + 70], [tx, ty]], broken > 0 ? C.red : C.ink, 6); ctx.restore();
    K.personIcon(x, y, 0.95 * p, PCOLS[k], broken);
  }
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (w, i) => Wd(w, i);

  // ── 1 · What if one broken part could take down your whole app? ──
  {
    const st = cut(0), on = at('one', 0) - st, br = at('broken', 0) - st, dn = at('down', 0) - st, ap = at('app', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.1, note: 'DAY 22 / 30; phone (app) left wired to one server right; server smokes on "broken"; phone goes APP DOWN on "down"; red pill on "app"',
      draw(lt, d, t) {
        bg();
        K.pill('DAY 22 / 30', 540, 200, 64, C.yellow, C.ink, E(seg(lt, 0, 0.25)));
        K.route(380, 700, 760, 700, 120, 0, 1, 0.35);
        K.phone(270, 780, 0.68, () => (lt > dn ? K.downScreen() : K.homeScreen()));
        K.crashServer(820, 780, 0.6 * E(seg(lt, on - 0.15, on + 0.15)), t, lt > br ? (lt - br) * 3 : 0);
        if (lt > br) K.redX(820, 780, lerp(1.4, 0.7, eo(seg(lt, br, br + 0.2))), 1);
        if (lt > ap) K.pill('WHOLE APP DOWN', 540, 1210, 60, C.red, C.white, E(seg(lt, ap, ap + 0.25)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.35 }); cue(st + br, 'slam', { gain: 0.3 }); cue(st + dn, 'boing', { gain: 0.22 }); cue(st + ap, 'pop', { gain: 0.3 });
  }

  // ── 2 · That's called a single point of failure. ──
  {
    const st = cut(1), si = at('single', 1) - st, fa = at('failure', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 720], zoom: 0.12, note: 'one server centre; red dashed target ring + "1" badge on "single"; SPOF pill + full name on "failure"',
      draw(lt, d, t) {
        warm();
        K.server(540, 760, 0.75 * E(seg(lt, 0, 0.25)), t);
        if (lt > si) { const k = eo(seg(lt, si, si + 0.3)); ctx.save(); ctx.lineWidth = 18; ctx.strokeStyle = C.red; ctx.setLineDash([40, 22]); ctx.lineDashOffset = -lt * 60; ctx.globalAlpha = k; ctx.beginPath(); ctx.arc(540, 760, lerp(520, 300, k), 0, Math.PI * 2); ctx.stroke(); ctx.restore(); K.countBadge(760, 500, 60, 1, C.red, E(seg(lt, si, si + 0.2))); }
        if (lt > fa && lt < fa + 0.6) K.burst(540, 260, 2.6, clamp(1 - (lt - fa) * 1.8));
        if (lt > fa) { K.pill('SPOF', 540, 260, 110, C.yellow, C.ink, lerp(1.5, 1, eo(seg(lt, fa, fa + 0.2)))); K.pill('SINGLE POINT OF FAILURE', 540, 1180, 52, C.red, C.white, E(seg(lt, fa + 0.1, fa + 0.35))); }
      } });
    cue(st, 'whoosh'); cue(st + si, 'pop', { gain: 0.3 }); cue(st + fa, 'sparkle', { dur: 0.5, gain: 0.25 });
  }

  // ── 3 · Picture an island town with just one bridge. ──
  {
    const st = cut(2), is = at('island', 2) - st, on = at('one', 2) - st, br = at('bridge', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 700], zoom: 0.08, note: 'top-down: water, mainland strip, island houses pop in on "island"; one bridge builds down on "one"; cars start driving; ONE BRIDGE pill',
      draw(lt, d, t) {
        K.islandScene(t, seg(lt, is - 0.2, is + 0.5));
        const g = eio(seg(lt, on - 0.1, br + 0.2)), by1 = K.islandTopAt(540);
        K.bridge(540, BY0, by1, g);
        if (g >= 1) traffic(540, BY0, by1, lt - br, 3, 280);
        if (lt > br) K.pill('ONE BRIDGE', 830, 500, 50, C.ink, C.white, E(seg(lt, br, br + 0.25)));
        if (lt > is) K.pill('ISLAND TOWN', 540, 1190, 48, C.white, C.ink, E(seg(lt, is, is + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + is, 'pop', { gain: 0.3 }); cue(st + on, 'slide', { dur: 0.5, gain: 0.18 }); cue(st + br + 0.2, 'thud', { gain: 0.28 });
  }

  // ── 4 · If that bridge closes, ──
  {
    const st = cut(3), cl = at('closes', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 500], zoom: 0.16, note: 'push in on the bridge; cars drive; on "closes" barrier + cones slam onto the deck, cars stop behind it; CLOSED red pill',
      draw(lt, d, t) {
        K.islandScene(t, 1);
        const by1 = K.islandTopAt(540);
        K.bridge(540, BY0, by1, 1, lt > cl ? E(seg(lt, cl, cl + 0.25)) : 0);
        traffic(540, BY0, by1, lt + 2, 3, 280, lt > cl ? (BY0 + by1) / 2 - 90 : null);
        if (lt > cl) K.pill('CLOSED', 810, 470, 56, C.red, C.white, E(seg(lt, cl, cl + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + cl, 'slam', { gain: 0.35 });
  }

  // ── 5 · nobody gets in or out. ──
  {
    const st = cut(4), no = at('nobody', 4) - st, ou = at('out', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 700], zoom: 0.06, note: 'wide: closed bridge, cars queued on the mainland road, people on the island with "?" from "nobody"; STUCK! pill on "out"',
      draw(lt, d, t) {
        K.islandScene(t, 1);
        const by1 = K.islandTopAt(540), mid = (BY0 + by1) / 2;
        K.bridge(540, BY0, by1, 1, 1);
        [150, 330, 750, 930].forEach((x, k) => K.carTop(x, K.MAINLAND_Y - 110, 0.42, PCOLS[k]));
        if (lt > no) [[330, 1110], [720, 1130], [600, 880]].forEach(([x, y], k) => K.personIcon(x, y, 0.9 * E(seg(lt, no + k * 0.08, no + 0.25 + k * 0.08)), PCOLS[k + 1], 1));
        if (lt > ou) K.pill('STUCK!', 810, mid, 60, C.red, C.white, E(seg(lt, ou, ou + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + no, 'pop', { gain: 0.3 }); cue(st + ou, 'boing', { gain: 0.22 });
  }

  // ── 6 · Apps have the same problem. ──
  {
    const st = cut(5), sa = at('same', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 760], zoom: 0.1, note: 'split: little closed-bridge card left = one server right; "=" pops; SAME PROBLEM pill on "same"',
      draw(lt, d, t) {
        warm();
        const p = E(seg(lt, 0, 0.3));
        if (p > 0) {
          ctx.save(); ctx.translate(280, 790); ctx.scale(0.36 * p, 0.36 * p); ctx.translate(-540, -760);
          ctx.save(); rr(40, 100, 1000, 1320, 70); ctx.clip(); K.islandScene(t, 1); K.bridge(540, BY0, K.islandTopAt(540), 1, 1); ctx.restore();
          rr(40, 100, 1000, 1320, 70); ctx.lineWidth = 22; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
        }
        K.server(810, 790, 0.6 * E(seg(lt, 0.2, 0.5)), t);
        if (lt > 0.4) { const k = E(seg(lt, 0.4, 0.6)); for (const yy of [760, 820]) { rr(560 - 40 * k, yy - 13 * k, 80 * k, 26 * k, 10 * k); ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); } }
        if (lt > sa) K.pill('SAME PROBLEM', 540, 300, 66, C.yellow, C.ink, E(seg(lt, sa, sa + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.4, 'pop', { gain: 0.28 }); cue(st + sa, 'pop', { gain: 0.3 });
  }

  // ── 7 · Run everything on one server, ──
  {
    const st = cut(6), ev = at('everything', 6) - st, on = at('one', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 700], zoom: 0.1, note: 'one server centre; five users pop in on top from "everything", lines into the server; ONE SERVER pill on "one"',
      draw(lt, d, t) {
        bg();
        users(lt, ev - 0.1, 540, 600);
        K.server(540, 820, 0.7 * E(seg(lt, 0, 0.25)), t);
        if (lt > on) K.pill('ONE SERVER', 540, 1190, 60, C.ink, C.white, E(seg(lt, on, on + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ev, 'pop', { gain: 0.28 }); cue(st + on, 'pop', { gain: 0.3 });
  }

  // ── 8 · and if it crashes, everyone's locked out. ──
  {
    const st = cut(7), cr = at('crashes', 7) - st, ev = at('everyone', 7) - st, lo = at('locked', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 760], zoom: 0.12, note: 'same layout; on "crashes" server shakes, smokes, red X; on "everyone" the lines go red and users show "?"; LOCKED OUT pill on "locked"',
      draw(lt, d, t) {
        bg();
        users(lt, -1, 540, 600, lt > ev ? E(seg(lt, ev, ev + 0.25)) : 0);
        K.crashServer(540, 820, 0.7, t, lt > cr ? (lt - cr) * 3 : 0);
        if (lt > cr) K.redX(540, 820, lerp(1.6, 0.9, eo(seg(lt, cr, cr + 0.2))), 1);
        if (lt > lo) K.pill('LOCKED OUT', 540, 1190, 62, C.red, C.white, E(seg(lt, lo, lo + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + cr, 'slam', { gain: 0.35 }); cue(st + cr + 0.1, 'alarm', { dur: 0.5, gain: 0.1 }); cue(st + lo, 'pop', { gain: 0.3 });
  }

  // ── 9 · The fix is redundancy, which just means a backup. ──
  {
    const st = cut(8), fi = at('fix', 8) - st, re = at('redundancy', 8) - st, ba = at('backup', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 760], zoom: 0.1, note: 'THE FIX pill, then REDUNDANCY pill + burst; one server, on "backup" a second server slides in beside it, MAIN / BACKUP tags',
      draw(lt, d, t) {
        warm();
        const g = eo(seg(lt, ba - 0.2, ba + 0.2));
        K.server(lerp(540, 330, g), 780, 0.6, t);
        if (lt > ba - 0.2) K.server(lerp(1400, 750, g), 780, 0.6, t + 1);
        if (g > 0.9) { K.backupTag(330, 1080, 'MAIN', BLUE, E(seg(lt, ba + 0.1, ba + 0.3))); K.backupTag(750, 1080, 'BACKUP', GREEN, E(seg(lt, ba + 0.2, ba + 0.4))); }
        if (lt > fi && lt < re) K.pill('THE FIX', 540, 300, 70, C.ink, C.white, E(seg(lt, fi, fi + 0.2)));
        if (lt > re && lt < re + 0.6) K.burst(540, 300, 3, clamp(1 - (lt - re) * 1.8));
        if (lt > re) K.pill('REDUNDANCY', 540, 300, 90, C.yellow, C.ink, lerp(1.5, 1, eo(seg(lt, re, re + 0.2))));
      } });
    cue(st, 'whoosh'); cue(st + fi, 'pop', { gain: 0.28 }); cue(st + re, 'sparkle', { dur: 0.5, gain: 0.25 }); cue(st + ba - 0.2, 'slide', { dur: 0.4, gain: 0.2 }); cue(st + ba + 0.2, 'thud', { gain: 0.28 });
  }

  // ── 10 · Build a second bridge, and traffic keeps moving. ──
  {
    const st = cut(9), se = at('second', 9) - st, tr = at('traffic', 9) - st, mo = at('moving', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 640], zoom: 0.08, note: 'island; old bridge (left) still closed; second bridge builds down on the right from "second"; cars drive on it from "traffic"; KEEPS MOVING green pill',
      draw(lt, d, t) {
        K.islandScene(t, 1);
        const xa = 390, xb = 690;
        K.bridge(xa, BY0, K.islandTopAt(xa), 1, 1);
        const g = eio(seg(lt, se - 0.15, tr - 0.05)), yb = K.islandTopAt(xb);
        K.bridge(xb, BY0, yb, g);
        if (lt > tr - 0.05) traffic(xb, BY0, yb, lt - tr + 0.05, 4, 320);
        if (lt > se) K.pill('BRIDGE #2', 920, 470, 44, GREEN, C.white, E(seg(lt, se, se + 0.25)));
        if (lt > mo) K.pill('TRAFFIC KEEPS MOVING', 540, 1190, 52, GREEN, C.white, E(seg(lt, mo, mo + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + se, 'slide', { dur: 0.6, gain: 0.2 }); cue(st + tr, 'thud', { gain: 0.26 }); cue(st + mo, 'sparkle', { dur: 0.4, gain: 0.25 });
  }

  // ── 11 · Same with servers. Run two or more, ──
  {
    const st = cut(10), sv = at('servers', 10) - st, tw = at('two', 10) - st, mo = at('more', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 760], zoom: 0.1, note: 'one server on "servers"; second pops on "two"; third + fourth on "more"; count badge; TWO OR MORE pill',
      draw(lt, d, t) {
        bg();
        const X = [200, 413, 627, 840], A = [0, tw, mo, mo + 0.12];
        X.forEach((x, k) => { if (lt > A[k]) K.server(x, 820, 0.42 * E(seg(lt, A[k], A[k] + 0.25)), t + k); });
        if (lt > tw) K.countBadge(540, 380, 80, lt > mo ? 4 : 2, GREEN, E(seg(lt, tw, tw + 0.2)));
        if (lt > mo) K.pill('TWO OR MORE', 540, 1170, 60, C.yellow, C.ink, E(seg(lt, mo, mo + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + sv, 'pop', { gain: 0.28 }); cue(st + tw, 'pop', { gain: 0.3 }); cue(st + mo, 'pop', { gain: 0.3 }); cue(st + mo + 0.12, 'pop', { gain: 0.26 });
  }

  // ── 12 · and if one dies, the load balancer sends people to the rest. ──
  {
    const st = cut(11), di = at('dies', 11) - st, lb = at('load', 11) - st, se = at('sends', 11) - st, rs = at('rest', 11) - st;
    const SX = [220, 540, 860];
    add({ id: 'S12', at: st, cam: [540, 740], zoom: 0.08, note: 'users top, load balancer middle, 3 servers bottom; middle server crashes on "dies"; LB pill on "load"; envelopes go only to the 2 live servers from "sends"; ticks on "rest"',
      draw(lt, d, t) {
        bg();
        for (let k = 0; k < 5; k++) K.personIcon(140 + k * 200, 200, 0.8, PCOLS[k]);
        K.lbBox(540, 470, 0.75, t, lt > se ? (Math.floor((lt - se) * 4) % 2 ? 2 : 0) : -1);
        SX.forEach((x, k) => { if (k === 1) K.crashServer(x, 1010, 0.4, t, lt > di ? (lt - di) * 3 : 0); else K.server(x, 1010, 0.4, t + k); });
        if (lt > di) K.redX(540, 1010, lerp(1.0, 0.55, eo(seg(lt, di, di + 0.2))), 1);
        if (lt > se) for (let j = 0; j < 4; j++) { const u = ((lt - se) * 1.6 + j / 4) % 1, tx = j % 2 ? 860 : 220, [x, y] = K.arcAt(540, 560, tx, 870, 60, eo(u)); K.envelope(x, y, 0.3); }
        if (lt > lb) K.pill('LOAD BALANCER', 540, 330, 46, C.ink, C.white, E(seg(lt, lb, lb + 0.25)));
        if (lt > rs) { K.okTick(220, 1190, E(seg(lt, rs, rs + 0.2)) * 0.8); K.okTick(860, 1190, E(seg(lt, rs + 0.08, rs + 0.28)) * 0.8); }
      } });
    cue(st, 'whoosh'); cue(st + di, 'slam', { gain: 0.32 }); cue(st + lb, 'pop', { gain: 0.28 }); cue(st + se, 'slide', { dur: 0.8, gain: 0.18 }); cue(st + rs, 'sparkle', { dur: 0.4, gain: 0.25 });
  }

  // ── 13 · But wait, the load balancer can fail too, ──
  {
    const st = cut(12), wa = at('wait', 12) - st, fa = at('fail', 12) - st;
    add({ id: 'S13', at: st, cam: [540, 720], zoom: 0.14, note: 'LB alone (servers dim below); BUT WAIT pill on "wait"; LB shakes, smokes, warning sign on "fail"; NEW SPOF? red pill',
      draw(lt, d, t) {
        warm();
        const hit = lt > fa ? (lt - fa) * 3 : 0, sh = hit > 0 && hit < 1.4 ? Math.sin(t * 60) * 10 : 0;
        ctx.save(); ctx.globalAlpha = 0.35; [220, 540, 860].forEach((x, k) => K.server(x, 1060, 0.3, t + k)); ctx.restore();
        K.lbBox(540 + sh, 700, 1.0, hit > 0 ? 0.2 : t, -1);
        if (hit > 0) { ctx.save(); ctx.globalAlpha = 0.45 * clamp(hit); rr(310 + sh, 600, 460, 200, 30); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore(); K.smokePuffs(540, 600, t, clamp(hit)); K.warning(870, 520, 0.4 * E(seg(lt, fa, fa + 0.2))); }
        if (lt > wa) K.pill('BUT WAIT...', 540, 280, 72, C.yellow, C.ink, E(seg(lt, wa, wa + 0.25)));
        if (lt > fa + 0.3) K.pill('NEW SPOF?', 540, 900, 58, C.red, C.white, E(seg(lt, fa + 0.3, fa + 0.55)));
      } });
    cue(st, 'whoosh'); cue(st + wa, 'boing', { gain: 0.22 }); cue(st + fa, 'slam', { gain: 0.32 }); cue(st + fa + 0.1, 'alarm', { dur: 0.5, gain: 0.1 });
  }

  // ── 14 · so big apps give it a backup as well. ──
  {
    const st = cut(13), bi = at('big', 13) - st, ba = at('backup', 13) - st, we = at('well', 13) - st;
    add({ id: 'S14', at: st, cam: [540, 740], zoom: 0.1, note: 'main LB on top; on "backup" a second LB slides up under it, MAIN / BACKUP tags; ticks on "well"; BIG APPS pill on "big"',
      draw(lt, d, t) {
        bg();
        K.lbBox(540, 560, 0.85, t, Math.floor(lt * 4) % 3);
        K.backupTag(540, 410, 'MAIN', BLUE, 1);
        if (lt > ba - 0.2) K.lbBox(540, lerp(1700, 900, eo(seg(lt, ba - 0.2, ba + 0.2))), 0.85, t + 1, -1);
        if (lt > ba + 0.2) K.backupTag(540, 1060, 'BACKUP', GREEN, E(seg(lt, ba + 0.2, ba + 0.4)));
        if (lt > we) { K.okTick(920, 560, E(seg(lt, we, we + 0.2)) * 0.8); K.okTick(920, 900, E(seg(lt, we + 0.08, we + 0.28)) * 0.8); }
        if (lt > bi) K.pill('BIG APPS', 540, 230, 64, C.yellow, C.ink, E(seg(lt, bi, bi + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + bi, 'pop', { gain: 0.28 }); cue(st + ba - 0.2, 'slide', { dur: 0.4, gain: 0.2 }); cue(st + ba + 0.2, 'thud', { gain: 0.28 }); cue(st + we, 'sparkle', { dur: 0.4, gain: 0.25 });
  }

  // ── 15 · One bridge is a risk. Two is a plan. ──
  {
    const st = cut(14), ri = at('risk', 14) - st, tw = at('two', 14) - st, pl = at('plan', 14) - st;
    add({ id: 'S15', at: st, cam: [540, 640], zoom: 0.06, note: 'loop back to the island: bridge 1 with traffic; "1 = RISK" red on "risk"; bridge 2 builds in with traffic on "two"; "2 = PLAN" green on "plan"',
      draw(lt, d, t) {
        K.islandScene(t, 1);
        const xa = 390, xb = 690;
        K.bridge(xa, BY0, K.islandTopAt(xa), 1); traffic(xa, BY0, K.islandTopAt(xa), lt, 3, 280);
        if (lt > tw - 0.1) { K.bridge(xb, BY0, K.islandTopAt(xb), eio(seg(lt, tw - 0.1, tw + 0.25))); if (lt > tw + 0.25) traffic(xb, BY0, K.islandTopAt(xb), lt, 3, 300, null, 150); }
        if (lt > ri) K.pill('1 = RISK', 160, 420, 42, C.red, C.white, E(seg(lt, ri, ri + 0.25)));
        if (lt > pl) K.pill('2 = PLAN', 920, 420, 42, GREEN, C.white, E(seg(lt, pl, pl + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ri, 'boing', { gain: 0.2 }); cue(st + tw, 'slide', { dur: 0.35, gain: 0.18 }); cue(st + pl, 'sparkle', { dur: 0.4, gain: 0.25 });
  }

  // ── 16 · Tomorrow: health checks and failover. ──
  {
    const st = cut(15), to = at('tomorrow', 15) - st, he = at('health', 15) - st, fa = at('failover', 15) - st;
    add({ id: 'S16', at: st, cam: [540, 700], zoom: 0.03, note: 'DAY 22 / 30; NEXT pill on "tomorrow"; a beating heart under the server on "health"; backup server + arrow on "failover"',
      draw(lt, d, t) {
        bg();
        K.pill('DAY 22 / 30', 540, 170, 64, C.yellow, C.ink, E(seg(lt, 0, 0.25)));
        if (lt > to) K.pill('NEXT: HEALTH CHECKS & FAILOVER', 540, 310, 42, C.ink, C.white, E(seg(lt, to, to + 0.25)));
        K.server(300, 760, 0.55 * E(seg(lt, 0.05, 0.35)), t);
        if (lt > he) K.heart(300, 1080, 0.55 * E(seg(lt, he, he + 0.2)), Math.max(0, Math.sin((lt - he) * 9)));
        if (lt > fa) { K.server(790, 760, 0.55 * E(seg(lt, fa, fa + 0.25)), t + 1); const k = E(seg(lt, fa + 0.1, fa + 0.35)); if (k > 0) { ctx.save(); ctx.translate(430, 760); ctx.scale(k, k); rr(0, -26, 150, 52, 14); ctx.fillStyle = GREEN; ctx.fill(); ctx.beginPath(); ctx.moveTo(140, -70); ctx.lineTo(230, 0); ctx.lineTo(140, 70); ctx.closePath(); ctx.fill(); ctx.restore(); } }
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.35 }); cue(st + to, 'pop', { gain: 0.3 }); cue(st + he, 'tock', { gain: 0.3 }); cue(st + fa, 'pop', { gain: 0.3 });
  }

  return { shots: S, cues: CUES };
}
