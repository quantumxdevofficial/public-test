// (30/30) RECAP: A PLAN FOR ANY SYSTEM DESIGN QUESTION: the shot list. Analogy: opening a restaurant, you don't
// start by buying ovens. Step 1 ASK (what's on the menu, how many guests = features, users). Step 2 ESTIMATE (rough
// math: 1,000,000 a day ÷ 86,400 s ≈ 12 requests per second). Step 3 SKETCH the big boxes (app → load balancer →
// servers → database). Step 4 FIX: find what breaks first (the kitchen at dinner rush = the database) and fix it with
// the series' tools: caching, sharding, queues. No perfect design, only trade-offs you can explain.
// Loop: ask, estimate, sketch, fix. Ends the series: 30/30 medal, "now go design something".
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, fillAll, circle, ell, line, rr, bigText } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const E = (v) => (v <= 0 ? 0 : eob(v));
const GREEN = '#5BAE6A', BLUE = '#3A7BD5', PURPLE = '#9B6BD3', ORANGE = '#F29A3A';
const PCOLS = [BLUE, C.pink, GREEN, ORANGE, PURPLE, C.red];
const bg = (ring = '#CFE8F3', base = C.sky) => { fillAll(base); circle(540, 760, 560, ring); };
const warm = () => bg('#F7E3C8', C.bg);
const STEP_COL = [C.yellow, '#8FD3A0', '#9CC3F0', '#F7A8B4'];

// the big-boxes diagram: app → load balancer → three servers → database. k = [app, lb, servers, db] pop 0..1
const DY = { app: 330, lb: 560, sv: 800, db: 1080 };
const SVX = [250, 540, 830];
function diagram(lt, t, k, dbState = 0, flow = 0, rush = 0) {
  const ln = (a, b, kk) => { if (kk <= 0) return; ctx.save(); ctx.globalAlpha = clamp(kk); line([a, b], '#7D8594', 10); ctx.restore(); };
  ln([540, DY.app + 90], [540, DY.lb - 60], Math.min(k[0], k[1]));
  SVX.forEach((x) => { ln([540, DY.lb + 60], [x, DY.sv - 110], Math.min(k[1], k[2])); ln([x, DY.sv + 110], [540, DY.db - 80], Math.min(k[2], k[3])); });
  if (flow > 0) {
    const n = Math.round(4 + rush * 10);
    for (let i = 0; i < n; i++) {
      const u = (t * (0.5 + rush * 0.6) + i / n) % 1, sx = SVX[i % 3];
      let x, y;
      if (u < 0.33) { const v = u / 0.33; x = 540; y = lerp(DY.app + 90, DY.lb - 60, v); }
      else if (u < 0.66) { const v = (u - 0.33) / 0.33; x = lerp(540, sx, v); y = lerp(DY.lb + 60, DY.sv - 110, v); }
      else { const v = (u - 0.66) / 0.34; x = lerp(sx, 540, v); y = lerp(DY.sv + 110, DY.db - 80, v); }
      ctx.save(); ctx.globalAlpha = flow; circle(x, y, 15, C.yellow); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
  }
  K.phone(540, DY.app, 0.24 * E(k[0]), () => K.homeScreen());
  K.lbBox(540, DY.lb, 0.5 * E(k[1]), t, Math.floor(t * 3) % 3);
  SVX.forEach((x, i) => { const kk = E(clamp(k[2] * 1.4 - i * 0.2)); if (kk > 0) K.server(x, DY.sv, 0.36 * kk, t + i); });
  if (dbState > 0) { ctx.save(); const sh = Math.sin(t * 40) * 6 * dbState; ctx.translate(sh, 0); }
  K.database(540, DY.db, 0.5 * E(k[3]), 0, 'DATABASE');
  if (dbState > 0) { ctx.restore(); ctx.save(); ctx.globalAlpha = 0.35 * dbState; rr(420, DY.db - 110, 240, 220, 40); ctx.fillStyle = C.red; ctx.fill(); ctx.restore(); }
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (w, i) => Wd(w, i);

  // ── 1 · How do you answer any system design question? ──
  {
    const st = cut(0), an = at('answer', 0) - st, de = at('design', 0) - st, qu = at('question', 0) - st;
    const TOP = [['URL SHORTENER', 250, 330], ['CHAT APP', 820, 420], ['NEWS FEED', 230, 560], ['NEARBY DRIVERS', 790, 640]];
    add({ id: 'S01', at: st, cam: [540, 740], zoom: 0.1, note: 'DAY 30/30; hero thinking; past-question pills pop around on "design"; big ? bubble on "question"',
      draw(lt, d, t) {
        bg();
        K.pill('DAY 30 / 30', 540, 170, 60, C.yellow, C.ink, E(seg(lt, 0, 0.25)));
        K.man({ x: 540, y: 960, s: 0.5, arm: K.ARM.hip, eyes: lt > qu ? 'wide' : 'n', mouth: lt > an ? 'o' : 'smile', brow: lt > an ? 0.8 : 0.3 });
        TOP.forEach(([txt, x, y], i) => K.pill(txt, x, y, 50, C.white, C.ink, E(seg(lt, de + i * 0.1, de + i * 0.1 + 0.25))));
        if (lt > qu) K.speechBubble(720, 760, '?', 110, E(seg(lt, qu, qu + 0.25)), false, C.yellow);
      } });
    cue(st + 0.05, 'pop', { gain: 0.3 }); cue(st + de, 'pop', { gain: 0.22 }); cue(st + de + 0.3, 'pop', { gain: 0.18 }); cue(st + qu, 'boing', { gain: 0.24 });
  }

  // ── 2 · It's like opening a restaurant: ──
  {
    const st = cut(1), op = at('opening', 1) - st, re = at('restaurant', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.12, note: 'restaurant building drops on "opening"; OPENING SOON pill + bursts on "restaurant"',
      draw(lt, d, t) {
        fillAll(C.sky); circle(900, 230, 70, C.yellow);
        rr(-300, 1040, 1680, 1200, 0); ctx.fillStyle = '#9FB7A0'; ctx.fill();
        K.bigKitchen(540, lerp(-300, 800, eob(seg(lt, op - 0.25, op + 0.2))), 0.95, t, 0, 0, 'RESTAURANT');
        if (lt > re) { K.pill('OPENING SOON', 540, 300, 58, C.yellow, C.ink, E(seg(lt, re, re + 0.25))); K.burst(220, 300, 1, 1 - seg(lt, re + 0.3, re + 0.8)); K.burst(860, 300, 1, 1 - seg(lt, re + 0.3, re + 0.8)); }
      } });
    cue(st, 'whoosh'); cue(st + op + 0.2, 'thud', { gain: 0.3 }); cue(st + re, 'pop', { gain: 0.28 });
  }

  // ── 3 · you don't start by buying ovens. ──
  {
    const st = cut(2), dn = at("don't", 2) - st, bu = at('buying', 2) - st, ov = at('ovens', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.08, note: 'hero wags finger from "don\'t"; a stove slides in on "buying"; red X slams on it on "ovens"; NOT FIRST! red pill',
      draw(lt, d, t) {
        warm();
        const wag = Math.sin(lt * 11) * 0.35;
        K.man({ x: 300, y: 860, s: 0.5, arm: lt > dn ? K.ARM.point : K.ARM.down, finger: lt > dn ? wag : undefined, eyes: 'n', mouth: lt > ov ? 'smirk' : 'flat', brow: 0.4 });
        K.stove(770, lerp(1500, 760, eo(seg(lt, bu - 0.1, bu + 0.3))), 0.7, t, 1);
        if (lt > ov) { K.redX(770, 870, lerp(0.9, 0.5, eo(seg(lt, ov, ov + 0.2))), 1); K.pill('NOT FIRST!', 540, 230, 66, C.red, C.white, E(seg(lt, ov, ov + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + bu, 'slide', { dur: 0.4, gain: 0.14 }); cue(st + ov + 0.05, 'slam', { gain: 0.26 });
  }

  // ── 4 · Step one, ask questions: ──
  {
    const st = cut(3), on = at('one', 3) - st, qs = at('questions', 3) - st;
    const Q = [[230, 420], [850, 450], [210, 980], [870, 960]];
    add({ id: 'S04', at: st, cam: [540, 700], zoom: 0.1, note: 'STEP 1 ASK badge pops on "one"; four ? bubbles pop around on "questions"',
      draw(lt, d, t) {
        bg();
        K.stepBadge(540, 640, 1.1 * (1 + 0.12 * Math.sin(Math.PI * seg(lt, on - 0.1, on + 0.25))), 1, 'ASK', STEP_COL[0], E(seg(lt, 0, 0.3)));
        Q.forEach(([x, y], i) => K.speechBubble(x, y + Math.sin(t * 3 + i) * 10, '?', 80, E(seg(lt, qs + i * 0.08, qs + i * 0.08 + 0.25)), i % 2 === 0, C.white));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.3 }); cue(st + qs, 'pop', { gain: 0.22 }); cue(st + qs + 0.24, 'pop', { gain: 0.2 });
  }

  // ── 5 · what's on the menu, and how many guests? ──
  {
    const st = cut(4), me = at('menu', 4) - st, ma = at('many', 4) - st, gu = at('guests', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 700], zoom: 0.08, note: 'menu card (= features) slides up on "menu" left; on "many" guest icons pop in rows; ? GUESTS counter on "guests"',
      draw(lt, d, t) {
        warm();
        K.menuCard(290, lerp(1500, 640, eo(seg(lt, 0, 0.35))), 0.62, ['PIZZA', 'PASTA', 'SALAD']);
        if (lt > me) K.pill('FEATURES', 290, 200, 46, C.ink, C.white, E(seg(lt, me, me + 0.25)));
        for (let i = 0; i < 12; i++) { const x = 600 + (i % 4) * 120, y = 470 + Math.floor(i / 4) * 175; K.personIcon(x, y, 1.1 * E(seg(lt, ma + i * 0.04, ma + i * 0.04 + 0.25)), PCOLS[i % 6]); }
        if (lt > gu) { K.counterBox(790, 1060, 0.6 * E(seg(lt, gu, gu + 0.25)), '?', 'GUESTS'); K.pill('USERS', 790, 200, 46, C.ink, C.white, E(seg(lt, gu, gu + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.4, gain: 0.14 }); cue(st + ma, 'sparkle', { dur: 0.5, gain: 0.14 }); cue(st + gu, 'pop', { gain: 0.28 });
  }

  // ── 6 · Step two, do some rough math, ──
  {
    const st = cut(5), tw = at('two', 5) - st, ro = at('rough', 5) - st, ma = at('math', 5) - st;
    const SYM = [['+', 220, 420], ['×', 860, 430], ['÷', 210, 960], ['=', 870, 950]];
    add({ id: 'S06', at: st, cam: [540, 700], zoom: 0.1, note: 'STEP 2 ESTIMATE badge on "two"; ROUGH IS FINE pill on "rough"; math symbols pop around on "math"',
      draw(lt, d, t) {
        bg();
        K.stepBadge(540, 640, 1.1 * (1 + 0.12 * Math.sin(Math.PI * seg(lt, tw - 0.1, tw + 0.25))), 2, 'ESTIMATE', STEP_COL[1], E(seg(lt, 0, 0.3)));
        if (lt > ro) K.pill('ROUGH IS FINE', 540, 200, 56, C.ink, C.white, E(seg(lt, ro, ro + 0.25)));
        SYM.forEach(([s, x, y], i) => { const k = E(seg(lt, ma + i * 0.07, ma + i * 0.07 + 0.25)); if (k > 0) { circle(x, y, 90 * k, C.white); bigText(s, x, y + 6, 130, C.yellow, Math.sin(t * 2 + i) * 0.15, k); } });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.3 }); cue(st + ro, 'pop', { gain: 0.2 }); cue(st + ma, 'sparkle', { dur: 0.4, gain: 0.14 });
  }

  // ── 7 · like how many requests hit you every second. ──
  {
    const st = cut(6), rq = at('requests', 6) - st, hi = at('hit', 6) - st, se = at('second', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 700], zoom: 0.08, note: 'yellow note pad: 1,000,000 A DAY on "requests", ÷ 86,400 SEC on "hit", ≈ 12 / SECOND highlighted on "second"; stopwatch',
      draw(lt, d, t) {
        warm();
        const shown = lt < rq ? 0 : lt < hi ? seg(lt, rq, rq + 0.25) : lt < se ? 1 + seg(lt, hi, hi + 0.25) : 2 + seg(lt, se, se + 0.25);
        K.mathPad(540, 720, 1.25, ['1,000,000 A DAY', '÷ 86,400 SEC', '≈ 12 / SECOND'], shown, E(seg(lt, 0, 0.3)), lt > se ? 2 : -1);
        if (lt > se) K.stopwatch(900, 290, 0.3 * E(seg(lt, se, se + 0.25)), (lt - se) * 5);
      } });
    cue(st, 'whoosh'); cue(st + rq, 'pop', { gain: 0.2 }); cue(st + hi, 'pop', { gain: 0.2 }); cue(st + se, 'tock', { gain: 0.26 });
  }

  // ── 8 · Step three, sketch the big boxes: ──
  {
    const st = cut(7), th = at('three', 7) - st, sk = at('sketch', 7) - st, bx = at('boxes', 7) - st;
    const BX = [[230, 320], [850, 320], [230, 1040], [850, 1040]];
    add({ id: 'S08', at: st, cam: [540, 700], zoom: 0.1, note: 'STEP 3 SKETCH badge on "three"; four dashed boxes draw in on "boxes"',
      draw(lt, d, t) {
        bg();
        K.stepBadge(540, 640, 1.1 * (1 + 0.12 * Math.sin(Math.PI * seg(lt, th - 0.1, th + 0.25))), 3, 'SKETCH', STEP_COL[2], E(seg(lt, 0, 0.3)));
        const b0 = Math.max(sk, bx - 0.15);
        BX.forEach(([x, y], i) => { const k = eo(seg(lt, b0 + i * 0.08, b0 + i * 0.08 + 0.3)); if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(k, k); rr(-110, -80, 220, 160, 26); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 9; ctx.setLineDash([24, 16]); ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.3 }); cue(st + bx - 0.1, 'slide', { dur: 0.4, gain: 0.14 });
  }

  // ── 9 · app, load balancer, servers, database. ──
  {
    const st = cut(8), ap = at('app', 8) - st, ba = at('balancer', 8) - st, sv = at('servers', 8) - st, db = at('database', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 700], zoom: 0.06, note: 'the diagram builds top to bottom, each part on its word; labels at the side; traffic dots start once the database lands',
      draw(lt, d, t) {
        bg();
        const k = [seg(lt, ap - 0.1, ap + 0.2), seg(lt, ba - 0.2, ba + 0.1), seg(lt, sv - 0.1, sv + 0.3), seg(lt, db - 0.1, db + 0.2)];
        diagram(lt, t, k, 0, seg(lt, db + 0.2, db + 0.5));
        if (lt > ap) K.pill('APP', 780, DY.app, 44, C.ink, C.white, E(seg(lt, ap, ap + 0.25)));
        if (lt > ba) K.pill('LOAD BALANCER', 540, DY.lb - 140, 40, C.ink, C.white, E(seg(lt, ba, ba + 0.25)));
        if (lt > db) K.pill('DATA', 850, DY.db, 44, C.ink, C.white, E(seg(lt, db, db + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ap, 'pop', { gain: 0.24 }); cue(st + ba, 'pop', { gain: 0.24 }); cue(st + sv, 'pop', { gain: 0.24 }); cue(st + db, 'thud', { gain: 0.28 });
  }

  // ── 10 · Step four, find what breaks first, ──
  {
    const st = cut(9), fo = at('four', 9) - st, br = at('breaks', 9) - st, fi = at('first', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 820], zoom: 0.1, note: 'STEP 4 pill on "four"; traffic rushes; database shakes red on "breaks"; BOTTLENECK red pill + warning on "first"',
      draw(lt, d, t) {
        bg();
        const r = seg(lt, br - 0.5, br);
        diagram(lt, t, [1, 1, 1, 1], seg(lt, br, br + 0.2), 1, r);
        K.pill('STEP 4 · FIX', 540, 170, 58, STEP_COL[3], C.ink, E(seg(lt, fo - 0.1, fo + 0.15)));
        if (lt > br) K.warning(830, DY.db - 40, 0.45 * E(seg(lt, br, br + 0.25)));
        if (lt > fi) K.pill('BOTTLENECK', 250, DY.db - 40, 44, C.red, C.white, E(seg(lt, fi, fi + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + fo, 'pop', { gain: 0.3 }); cue(st + br, 'alarm', { dur: 0.8, gain: 0.16 }); cue(st + fi, 'pop', { gain: 0.26 });
  }

  // ── 11 · like the kitchen at dinner rush, ──
  {
    const st = cut(10), ki = at('kitchen', 10) - st, ru = at('rush', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 760], zoom: 0.12, note: 'cook hero at a flaming stove; order tickets rain in and pile up; DINNER RUSH red pill on "rush"; shock lines',
      draw(lt, d, t) {
        warm();
        K.stove(720, 820, 0.75, t, 1);
        K.man({ x: 290, y: 860, s: 0.5, arm: K.ARM.mouth, eyes: 'wide', mouth: 'o', brow: 1 }); K.chefHat(290, 860, 0.5, 1);
        if (lt > ru) K.shockLines(290, 600, 140, 1);
        const n = Math.floor(clamp((lt - ki + 0.2) / 1.2) * 14);
        for (let i = 0; i < n; i++) { const t0 = ki - 0.2 + i * 0.085, u = eo(seg(lt, t0, t0 + 0.35)); K.ticket(620 + (rnd(i) - 0.5) * 420, lerp(-150, 330 + (i % 4) * 55, u), 0.6, (rnd(i + 9) - 0.5) * 0.6); }
        if (lt > ru) K.pill('DINNER RUSH', 540, 1180, 60, C.red, C.white, E(seg(lt, ru, ru + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ki, 'slide', { dur: 1, gain: 0.12 }); cue(st + ru, 'boing', { gain: 0.24 });
  }

  // ── 12 · and fix it with caching, sharding or queues. ──
  {
    const st = cut(11), fx = at('fix', 11) - st, ca = at('caching', 11) - st, sh = at('sharding', 11) - st, qu = at('queues', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 720], zoom: 0.06, note: 'FIX IT green pill on "fix"; three tool rows pop on their words: cache card, a database split in two, a queue with messages',
      draw(lt, d, t) {
        bg();
        K.pill('FIX IT', 540, 170, 66, GREEN, C.white, E(seg(lt, 0, 0.25)) * (1 + 0.15 * Math.sin(Math.PI * seg(lt, fx - 0.1, fx + 0.25))));
        const k1 = E(seg(lt, ca - 0.1, ca + 0.2)), k2 = E(seg(lt, sh - 0.1, sh + 0.2)), k3 = E(seg(lt, qu - 0.1, qu + 0.2));
        if (k1 > 0) { K.cacheCard(330, 420, 0.62, 1 - seg(lt, ca + 0.3, ca + 0.8), k1); K.pill('CACHING', 760, 420, 50, C.yellow, C.ink, k1); }
        if (k2 > 0) { const sp = eo(seg(lt, sh + 0.1, sh + 0.45)); K.database(lerp(330, 220, sp), 710, 0.36 * k2, 0, 'A-M'); if (sp > 0) K.database(lerp(330, 440, sp), 710, 0.36 * k2, 0, 'N-Z'); K.pill('SHARDING', 760, 710, 50, C.yellow, C.ink, k2); }
        if (k3 > 0) { K.queueTube(130, 560, 1000, 140, k3); for (let i = 0; i < 3; i++) { const x = 200 + ((Math.max(0, lt - qu) * 160 + i * 130) % 300); K.msgCard(x, 1000, 0.8, PCOLS[i], null, 0, k3); } K.pill('QUEUES', 790, 1000, 50, C.yellow, C.ink, k3); }
      } });
    cue(st, 'whoosh'); cue(st + fx, 'pop', { gain: 0.28 }); cue(st + ca, 'pop', { gain: 0.24 }); cue(st + sh, 'pop', { gain: 0.24 }); cue(st + qu, 'pop', { gain: 0.24 });
  }

  // ── 13 · There's no perfect design, ──
  {
    const st = cut(12), pe = at('perfect', 12) - st, de = at('design', 12) - st;
    add({ id: 'S13', at: st, cam: [540, 700], zoom: 0.1, note: 'a gold PERFECT DESIGN frame pops on "perfect"; red X slams on "design"',
      draw(lt, d, t) {
        warm();
        const k = E(seg(lt, 0, 0.3));
        if (k > 0) { ctx.save(); ctx.translate(540, 700); ctx.scale(k, k); rr(-330, -240, 660, 480, 30); ctx.fillStyle = '#F2B92B'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); rr(-270, -180, 540, 360, 16); ctx.fillStyle = C.white; ctx.fill(); ctx.stroke(); ctx.restore(); bigText('PERFECT', 540, 650, 96, C.yellow, 0, k); bigText('DESIGN', 540, 770, 96, C.yellow, 0, k); }
        if (lt > de) K.redX(540, 700, lerp(1.3, 0.85, eo(seg(lt, de, de + 0.2))), 1);
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'thud', { gain: 0.26 }); cue(st + de + 0.05, 'slam', { gain: 0.26 });
  }

  // ── 14 · only trade-offs you can explain. ──
  {
    const st = cut(13), tr = at('trade-offs', 13) - st, ex = at('explain', 13) - st;
    add({ id: 'S14', at: st, cam: [540, 700], zoom: 0.08, note: 'balance scale SPEED vs COST rocks; TRADE-OFFS pill on "trade-offs"; on "explain" hero pops in with a HERE\'S WHY bubble',
      draw(lt, d, t) {
        bg();
        K.tradeScale(540, 520, 0.95, Math.sin(lt * 3.2) * 0.14, 'SPEED', 'COST', BLUE, ORANGE, E(seg(lt, 0, 0.3)));
        if (lt > tr) K.pill('TRADE-OFFS', 540, 200, 66, C.yellow, C.ink, E(seg(lt, tr, tr + 0.25)));
        if (lt > ex - 0.1) { K.man({ x: 280, y: 1010, s: 0.3 * E(seg(lt, ex - 0.1, ex + 0.2)), arm: K.ARM.point, finger: 0, eyes: 'n', mouth: 'grin', brow: 0.5 }); K.speechBubble(660, 960, "HERE'S WHY", 54, E(seg(lt, ex, ex + 0.25)), false); }
      } });
    cue(st, 'whoosh'); cue(st + tr, 'pop', { gain: 0.3 }); cue(st + ex, 'pop', { gain: 0.26 });
  }

  // ── 15 · Ask, estimate, sketch, fix. ──
  {
    const st = cut(14), W4 = ['ask', 'estimate', 'sketch', 'fix'].map((w) => at(w, 14) - st);
    add({ id: 'S15', at: st, cam: [540, 700], zoom: 0.06, note: 'THE PLAN card: each row writes in on its word and its number turns green',
      draw(lt, d, t) {
        warm();
        const shown = W4.reduce((a, w) => a + seg(lt, w - 0.05, w + 0.2), 0);
        const done = W4.filter((w) => lt > w + 0.15).length;
        K.recapPlanCard(540, 700, 1.15, ['ASK', 'ESTIMATE', 'SKETCH', 'FIX'], shown, done, E(seg(lt, 0, 0.25)));
      } });
    cue(st, 'whoosh'); W4.forEach((w) => cue(st + w, 'pop', { gain: 0.26 }));
  }

  // ── 16 · That's thirty days. Now go design something. ──
  {
    const st = cut(15), th = at('thirty', 15) - st, dy = at('days', 15) - st, de = at('design', 15) - st;
    add({ id: 'S16', at: st, cam: [540, 760], zoom: 0.08, note: '30/30 medal drops on "thirty"; stars + bursts on "days"; hero pops in and points at the camera with a grin on "design"',
      draw(lt, d, t) {
        bg();
        K.medal(540, lerp(-400, 520, eob(seg(lt, th - 0.2, th + 0.25))), 0.8, '30/30', 1, Math.sin(t * 2) * 0.05);
        if (lt > dy) { const a = 1 - seg(lt, dy + 0.5, dy + 1.1); K.burst(260, 480, 1.4, a); K.burst(820, 480, 1.4, a); [[200, 330], [880, 330], [180, 700], [900, 700]].forEach(([x, y], i) => K.sparkleStar(x, y, 0.55, E(seg(lt, dy + i * 0.07, dy + i * 0.07 + 0.3)))); }
        if (lt > de - 0.3) K.man({ x: 540, y: 1100, s: 0.36 * E(seg(lt, de - 0.3, de)), arm: K.ARM.point, finger: 0, eyes: 'n', mouth: 'grin', brow: 0.6 });
      } });
    cue(st, 'whoosh'); cue(st + th + 0.2, 'thud', { gain: 0.3 }); cue(st + dy, 'sparkle', { dur: 0.7, gain: 0.2 }); cue(st + de, 'pop', { gain: 0.28 });
  }

  return { shots: S, cues: CUES };
}
