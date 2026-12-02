// (25/30) DESIGN A URL SHORTENER: the shot list. Analogy: a coat check — hand over a bulky coat, get a tiny ticket.
// Long link → saved in a database → gets an ID number → Base62 turns the number into a 7-character code
// (62^7 ≈ 3.5 trillion codes). Click → server looks up the code → redirect to the real page. Popular links → cache.
// Loop: big link in, tiny ticket out. Tease: chat app.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, fillAll, circle, ell, line, rr, bigText } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const E = (v) => (v <= 0 ? 0 : eob(v));
const GREEN = '#5BAE6A', BLUE = '#3A7BD5', ORANGE = '#F29A3A', PURPLE = '#8A63D2';
const bg = (ring = '#CFE8F3', base = C.sky) => { fillAll(base); circle(540, 760, 560, ring); };
const warm = () => bg('#F7E3C8', C.bg);

const LONG = 'mysite.com/recipes/2026/how-to-cook-perfect-pasta-at-home';
const SHORT = 'sho.rt/x7Kp2Qa', CODE = 'x7Kp2Qa', IDN = '1,881,506,384,674';
const ROWS = [['b9Xq1Za', 'news.site/world/2026/12/02/…'], ['x7Kp2Qa', 'mysite.com/recipes/2026/…'], ['Pq83kLm', 'shop.io/sale/winter/boots-…']];
const COATS = [C.red, BLUE, GREEN, null, PURPLE];
/** front counter drawn wide over the attendant's legs */
const counter = () => { rr(-40, 1000, 1160, 60, 14); ctx.fillStyle = '#C8915A'; ctx.fill(); ctx.fillStyle = '#A8743F'; ctx.fillRect(-20, 1060, 1120, 300); };

/** chat screen for phone(): a message bubble with the short link (blue) */
const chatScreen = (hi = 0) => () => {
  ctx.fillStyle = '#EEF2F6'; ctx.fillRect(-166, -350, 332, 700);
  ctx.fillStyle = BLUE; ctx.fillRect(-166, -350, 332, 90);
  circle(-110, -300, 26, C.white); rr(-70, -312, 130, 24, 12); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill();
  rr(-150, -200, 220, 70, 24); ctx.fillStyle = C.white; ctx.fill();
  rr(-150, -100, 300, 110, 24); ctx.fillStyle = hi ? C.yellow : C.white; ctx.fill();
  ctx.font = '800 30px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = BLUE; ctx.fillText(SHORT, -128, -45);
  ctx.fillRect(-128, -24, ctx.measureText(SHORT).width, 4);
};
/** the real page: a recipe with a plate of pasta */
const pastaPage = (a = 1) => (w, h) => {
  ctx.globalAlpha = a;
  ctx.fillStyle = C.red; ctx.fillRect(-w / 2, -h / 2, w, 80);
  rr(-w / 2 + 30, -h / 2 + 22, 220, 36, 18); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fill();
  circle(0, 20, 190, '#E4DCCB'); circle(0, 20, 150, C.white);
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-40 + rnd(i) * 80, 10 + rnd(i + 4) * 40, 50 + i * 7, i, i + 3.6); ctx.lineWidth = 12; ctx.strokeStyle = '#F2C14E'; ctx.stroke(); }
  ctx.restore();
  circle(-30, 0, 20, C.red); circle(40, 40, 18, C.red); circle(10, -50, 16, C.red);
  for (let i = 0; i < 3; i++) { rr(-w / 2 + 60, h / 2 - 150 + i * 40, w - 120 - i * 120, 20, 10); ctx.fillStyle = '#D8D2C4'; ctx.fill(); }
  ctx.globalAlpha = 1;
};
/** a click dot */
const clickDot = (x, y, col = C.white, s = 1) => { circle(x, y, 22 * s, C.ink); circle(x, y, 15 * s, col); };

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (w, i) => Wd(w, i);

  // ── 1 · How does a URL shortener turn a giant link into seven characters? ──
  {
    const st = cut(0), sh = at('shortener', 0) - st, gi = at('giant', 0) - st, se = at('seven', 0) - st, ch = at('characters', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 700], zoom: 0.1, note: 'DAY 25/30; giant link types out; URL SHORTENER pill on "shortener"; link shakes + 57 CHARACTERS on "giant"; squashes to sho.rt/x7Kp2Qa on "seven"; 7 tiles on "characters"',
      draw(lt, d, t) {
        bg();
        K.pill('DAY 25 / 30', 540, 170, 60, C.yellow, C.ink, E(seg(lt, 0, 0.25)));
        if (lt > sh) K.pill('URL SHORTENER', 540, 330, 62, C.ink, C.white, E(seg(lt, sh, sh + 0.25)));
        const k = eio(seg(lt, se, se + 0.4));
        const shake = lt > gi && lt < se ? Math.sin(lt * 50) * 6 : 0;
        if (k < 0.5) { ctx.save(); ctx.translate(540 + shake, 620); ctx.scale(lerp(1, 0.3, k * 2), 1); K.linkBar(LONG, 0, 0, 22, 1, lerp(0, LONG.length, seg(lt, 0.1, Math.max(0.4, gi)))); ctx.restore(); }
        else K.linkBar(SHORT, 540, 620, 60, lerp(0.4, 1, (k - 0.5) * 2));
        if (lt > gi && lt < se) K.pill('57 CHARACTERS', 540, 780, 44, C.red, C.white, E(seg(lt, gi, gi + 0.25)));
        if (lt > ch) { K.codeSlots(540, 880, 1, CODE, 7, -1, E(seg(lt, ch, ch + 0.3))); K.pill('JUST 7', 540, 1080, 50, C.yellow, C.ink, E(seg(lt, ch + 0.2, ch + 0.45))); }
      } });
    cue(st + 0.05, 'pop', { gain: 0.35 }); cue(st + 0.15, 'slide', { dur: 1.2, gain: 0.1 }); cue(st + sh, 'pop', { gain: 0.28 });
    cue(st + se, 'zip', { gain: 0.25 }); cue(st + ch, 'pop', { gain: 0.3 });
  }

  // ── 2 · Think of a coat check. ──
  {
    const st = cut(1), co = at('coat', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 700], zoom: 0.12, note: 'coat-check room: rail of coats, attendant behind the counter waving; COAT CHECK pill on "coat"',
      draw(lt, d, t) {
        warm();
        K.coatRoom(540, 1000, 1, t, COATS);
        K.man({ x: 540, y: 820, s: 0.5, arm: K.armPose(K.ARM.down, K.ARM.wave, 0.5 + 0.5 * Math.sin(lt * 9)), armL: K.ARM.down, mouth: 'smile' });
        counter();
        if (lt > co) K.pill('COAT CHECK', 540, 230, 62, C.yellow, C.ink, E(seg(lt, co, co + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + co, 'pop', { gain: 0.3 });
  }

  // ── 3 · You hand over a bulky coat, ──
  {
    const st = cut(2), ha = at('hand', 2) - st, bu = at('bulky', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.12, note: 'a big orange coat slides in from the left onto the counter on "hand"; BULKY COAT pill + coat wobbles on "bulky"',
      draw(lt, d, t) {
        warm();
        K.coatRoom(540, 1000, 1, t, COATS);
        K.man({ x: 760, y: 820, s: 0.5, arm: K.ARM.down, armL: K.ARM.down, mouth: 'smile', eyes: lt > bu ? 'wide' : 'n' });
        counter();
        const k = eo(seg(lt, ha - 0.2, ha + 0.4));
        const sq = lt > bu ? 1 + 0.08 * Math.sin((lt - bu) * 18) * clamp(1 - (lt - bu) * 2) : 1;
        ctx.save(); ctx.translate(lerp(-300, 400, k), 560); ctx.scale(sq, 1 / sq); K.coat(0, 0, 1, ORANGE); ctx.restore();
        if (lt > bu) K.pill('BULKY COAT', 400, 300, 56, C.ink, C.white, E(seg(lt, bu, bu + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ha - 0.2, 'slide', { dur: 0.5, gain: 0.16 }); cue(st + ha + 0.3, 'thud', { gain: 0.25 }); cue(st + bu, 'boing', { gain: 0.2 });
  }

  // ── 4 · and get a tiny ticket back. ──
  {
    const st = cut(3), ti = at('tiny', 3) - st, tk = at('ticket', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 760], zoom: 0.14, note: 'coat flies up to the empty hook; tiny yellow ticket No. 42 pops out on "tiny", grows to the camera on "ticket"; TINY TICKET pill',
      draw(lt, d, t) {
        warm();
        const k = eio(seg(lt, 0.05, 0.5));
        K.coatRoom(540, 1000, 1, t, COATS);
        K.coat(lerp(400, 745, k), lerp(560, 425, k), lerp(1, 0.62, k), ORANGE);
        K.man({ x: 230, y: 820, s: 0.5, arm: K.ARM.point, armL: K.ARM.down, finger: 0, mouth: 'grin' });
        counter();
        if (lt > ti) { const g = eo(seg(lt, tk, tk + 0.4)); K.coatTicket(lerp(600, 680, g), lerp(940, 760, g), lerp(0.35, 1.2, g), '42', lerp(0.3, -0.08, g), E(seg(lt, ti, ti + 0.25))); }
        if (lt > tk) K.pill('TINY TICKET', 540, 230, 60, C.yellow, C.ink, E(seg(lt, tk, tk + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'zip', { gain: 0.15 }); cue(st + ti, 'pop', { gain: 0.3 }); cue(st + tk, 'sparkle', { dur: 0.4, gain: 0.2 });
  }

  // ── 5 · A shortener saves your long link in a database, ──
  {
    const st = cut(4), lo = at('long', 4) - st, db = at('database', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 760], zoom: 0.1, note: 'long link bar glows on "long"; DATABASE card; link shrinks and drops into the database on "database"; SAVED pill',
      draw(lt, d, t) {
        bg();
        K.dbCard(540, 900, 1, 'DATABASE', BLUE, E(seg(lt, 0.05, 0.3)), false);
        const k = eio(seg(lt, db - 0.25, db + 0.25));
        if (k < 1) K.linkBar(LONG, 540, lerp(480, 870, k), 22, lerp(1, 0.2, k), 1e9, lt > lo ? C.yellow : C.white);
        if (lt > lo && lt < db) K.pill('LONG LINK', 540, 300, 56, C.ink, C.white, E(seg(lt, lo, lo + 0.25)));
        if (lt > db) { K.burst(540, 760, 2, clamp(1 - (lt - db - 0.25) * 2)); K.pill('SAVED', 540, 300, 60, GREEN, C.white, E(seg(lt, db + 0.2, db + 0.45))); }
      } });
    cue(st, 'whoosh'); cue(st + lo, 'pop', { gain: 0.25 }); cue(st + db - 0.25, 'slide', { dur: 0.5, gain: 0.16 }); cue(st + db + 0.25, 'plop', { gain: 0.3 });
  }

  // ── 6 · gives it an ID number, ──
  {
    const st = cut(5), id = at('id', 5) - st, nu = at('number', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 760], zoom: 0.12, note: 'small database top; ID NUMBER pill on "ID"; huge number counts up to 1,881,506,384,674 on "number"',
      draw(lt, d, t) {
        bg();
        K.dbCard(540, 420, 0.7, 'DATABASE', BLUE, 1, false);
        if (lt > id) K.pill('ID NUMBER', 540, 680, 56, C.yellow, C.ink, E(seg(lt, id, id + 0.25)));
        if (lt > nu) {
          const k = eo(seg(lt, nu, nu + 0.6)), n = Math.floor(1881506384674 * k);
          bigText(k >= 1 ? IDN : n.toLocaleString('en-US'), 540, 870, 92, C.white, 0, E(seg(lt, nu, nu + 0.25)));
        }
      } });
    cue(st, 'whoosh'); cue(st + id, 'pop', { gain: 0.3 }); cue(st + nu, 'tock', { gain: 0.2 }); cue(st + nu + 0.6, 'pop', { gain: 0.25 });
  }

  // ── 7 · and turns that number into a short code of letters and digits. (two shots) ──
  {
    const st = cut(6), tu = at('turns', 6) - st, sh = at('short', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 700], zoom: 0.1, note: 'number on top; BASE 62 pill below; arrows pulse down from "turns"',
      draw(lt, d, t) {
        bg();
        bigText(IDN, 540, 420, 80, C.white);
        if (lt > tu) { const p = ((lt - tu) * 1.6) % 1; K.arrow(540, lerp(560, 610, p), 150, Math.PI / 2, 1 - p * 0.5); K.arrow(540, lerp(930, 980, p), 150, Math.PI / 2, 1 - p * 0.5); }
        K.pill('BASE 62', 540, 770, 70, C.ink, C.yellow, E(seg(lt, tu, tu + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + tu, 'pop', { gain: 0.28 }); cue(st + tu + 0.1, 'bubbles', { dur: 0.6, gain: 0.12 });
    const s2 = st + sh - 0.06, le = at('letters', 6) - s2, di = at('digits', 6) - s2;
    add({ id: 'S07b', at: s2, cam: [540, 760], zoom: 0.12, note: 'the 7 code tiles fill one by one; a–z A–Z pill on "letters"; 0–9 pill + digit tiles glow on "digits"',
      draw(lt, d, t) {
        bg();
        K.pill('BASE 62', 540, 300, 56, C.ink, C.yellow);
        K.codeSlots(540, 620, 1, CODE, lt * 7 / 0.9, lt > di ? (Math.floor((lt - di) * 4) % 2 ? 1 : 4) : -1);
        if (lt > le) K.pill('a–z  A–Z', 330, 900, 54, C.white, C.ink, E(seg(lt, le, le + 0.25)));
        if (lt > di) K.pill('0–9', 800, 900, 54, C.yellow, C.ink, E(seg(lt, di, di + 0.25)));
        if (lt > di) K.pill('26 + 26 + 10 = 62', 540, 1080, 46, C.ink, C.white, E(seg(lt, di + 0.2, di + 0.45)));
      } });
    for (let i = 0; i < 7; i++) cue(s2 + i * 0.9 / 7, 'pop', { gain: 0.14 });
    cue(s2 + le, 'pop', { gain: 0.28 }); cue(s2 + di, 'pop', { gain: 0.28 });
  }

  // ── 8 · Seven characters can make over three trillion codes. ──
  {
    const st = cut(7), se = at('seven', 7) - st, th = at('three', 7) - st, co = at('codes', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 700], zoom: 0.12, note: '7 tiles, each gets a "62" tag from "seven"; 62⁷ pill; counter rolls to 3,521,614,606,208 from "three"; burst + 3.5 TRILLION CODES on "codes"',
      draw(lt, d, t) {
        bg();
        K.codeSlots(540, 420, 1, CODE);
        for (let i = 0; i < 7; i++) K.pill('62', 540 + (i - 3) * 124, 570, 30, C.ink, C.yellow, E(seg(lt, se + i * 0.07, se + 0.2 + i * 0.07)));
        if (lt > se) K.pill('62 × 62 × … = 62⁷', 540, 700, 46, C.white, C.ink, E(seg(lt, se + 0.5, se + 0.75)));
        if (lt > th) { const k = eo(seg(lt, th, co)); bigText(Math.floor(3521614606208 * k).toLocaleString('en-US'), 540, 880, 84, C.yellow, 0, E(seg(lt, th, th + 0.25))); }
        if (lt > co) { K.burst(540, 880, 3, clamp(1 - (lt - co) * 2)); K.pill('3.5 TRILLION CODES', 540, 1060, 54, GREEN, C.white, E(seg(lt, co, co + 0.25))); }
      } });
    cue(st, 'whoosh'); for (let i = 0; i < 7; i++) cue(st + se + i * 0.07, 'pop', { gain: 0.12 }); cue(st + th, 'tock', { gain: 0.2 }); cue(st + co, 'sparkle', { dur: 0.5, gain: 0.22 });
  }

  // ── 9 · When someone clicks it, ──
  {
    const st = cut(8), cl = at('clicks', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 650], zoom: 0.14, note: 'phone with a chat message holding the short link; a finger taps it on "clicks", ripple + link highlights',
      draw(lt, d, t) {
        warm();
        K.phone(540, 720, 1.1, chatScreen(lt > cl ? 1 : 0));
        const fx = 540, fy = 720 - 45 * 1.1;
        K.tapFinger(fx + 40, fy + 10, eo(seg(lt, 0, cl)), lt > cl ? 1 : 0);
        if (lt > cl) K.ripple(fx, fy, seg(lt, cl, cl + 0.5));
      } });
    cue(st, 'whoosh'); cue(st + cl, 'pop', { gain: 0.32 });
  }

  // ── 10 · the server looks up the code, ──
  {
    const st = cut(9), sv = at('server', 9) - st, lo = at('looks', 9) - st, co = at('code', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 760], zoom: 0.1, note: 'server pops on "server"; CODE → LONG LINK table; red scan bar runs down on "looks"; x7Kp2Qa row glows + tick on "code"',
      draw(lt, d, t) {
        bg();
        const ss = E(seg(lt, Math.max(0, sv - 0.1), sv + 0.15)); if (ss > 0) K.server(540, 380, 0.42 * ss, t);
        K.pill('x7Kp2Qa', 540, 570, 44, C.yellow, C.ink, E(seg(lt, 0.05, 0.3)));
        const rows = ROWS.map(([a, b], i) => [a, b, i === 1 && lt > co ? 1 : 0]);
        K.urlTable(540, 680, 1, rows);
        if (lt > lo && lt < co + 0.1) { const y = lerp(770, 960, seg(lt, lo, co)); rr(140, y - 6, 800, 12, 6); ctx.fillStyle = C.red; ctx.globalAlpha = 0.7; ctx.fill(); ctx.globalAlpha = 1; }
        if (lt > co) K.okTick(990, 810, 0.6 * E(seg(lt, co, co + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + sv, 'pop', { gain: 0.25 }); cue(st + lo, 'slide', { dur: 0.4, gain: 0.12 }); cue(st + co, 'pop', { gain: 0.3 });
  }

  // ── 11 · and redirects them to the real page. ──
  {
    const st = cut(10), re = at('redirects', 10) - st, rp = at('real', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 760], zoom: 0.1, note: 'browser shows sho.rt/x7Kp2Qa (blank); REDIRECT arrow sweeps on "redirects" and the bar types the long link; the pasta page fades in on "real" with a tick',
      draw(lt, d, t) {
        warm();
        const sw = lt > re;
        const typed = sw ? lerp(0, 40, seg(lt, re + 0.15, rp)) : 1e9;
        const url = sw ? 'mysite.com/recipes/2026/how-to-cook…' : SHORT;
        K.browser(540, 820, 900, 760, url, sw ? pastaPage(eo(seg(lt, rp, rp + 0.35))) : null, 1, typed);
        if (lt > re) {
          const p = eio(seg(lt, re, re + 0.4));
          ctx.save(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(540, 330, 150, Math.PI, Math.PI + p * Math.PI); ctx.lineWidth = 22; ctx.strokeStyle = C.red; ctx.stroke(); ctx.restore();
          K.pill('REDIRECT', 540, 250, 54, C.red, C.white, E(seg(lt, re, re + 0.25)));
        }
        if (lt > rp) { K.pill('REAL PAGE', 540, 1080, 54, GREEN, C.white, E(seg(lt, rp, rp + 0.25))); K.okTick(880, 560, 0.7 * E(seg(lt, rp + 0.1, rp + 0.35))); }
      } });
    cue(st, 'whoosh'); cue(st + re, 'zip', { gain: 0.25 }); cue(st + rp, 'sparkle', { dur: 0.4, gain: 0.2 });
  }

  // ── 12 · Popular links get clicked millions of times, ──
  {
    const st = cut(11), cl = at('clicked', 11) - st, mi = at('millions', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.14, note: 'server + database; click dots fly in from all sides from "clicked", faster on "millions"; click counter rolls up; warning on the database',
      draw(lt, d, t) {
        bg();
        const shake = lt > mi ? Math.sin(lt * 55) * 6 : 0;
        ctx.save(); ctx.translate(shake, 0);
        K.server(540, 700, 0.5, t); K.dbCard(540, 1030, 0.55, 'DATABASE', BLUE, 1, false);
        ctx.restore();
        if (lt > cl) {
          const n = lt > mi ? 26 : 10;
          for (let i = 0; i < n; i++) {
            const ph = ((lt - cl) * (lt > mi ? 2.4 : 1.4) + rnd(i)) % 1, a = rnd(i + 7) * Math.PI * 2;
            clickDot(540 + Math.cos(a) * lerp(620, 120, ph), 720 + Math.sin(a) * lerp(480, 140, ph), [C.white, C.yellow, C.pink][i % 3], 1);
          }
        }
        K.linkBar(SHORT, 540, 380, 40);
        if (lt > cl) {
          const k = seg(lt, cl, d), v = Math.floor(lerp(0, 2000000, k * k));
          K.pill(v.toLocaleString('en-US') + ' CLICKS', 540, 230, 52, lt > mi ? C.red : C.ink, C.white);
        }
        if (lt > mi) K.warning(830, 980, 0.4 * E(seg(lt, mi, mi + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + cl, 'bubbles', { dur: 0.8, gain: 0.14 }); cue(st + mi, 'alarm', { dur: 0.7, gain: 0.14 });
  }

  // ── 13 · so a cache keeps them instant. ──
  {
    const st = cut(12), ca = at('cache', 12) - st, ins = at('instant', 12) - st;
    add({ id: 'S13', at: st, cam: [540, 760], zoom: 0.1, note: 'CACHE box pops in front of the database on "cache"; clicks bounce off the cache straight back (turn green); INSTANT pill on "instant"',
      draw(lt, d, t) {
        bg();
        K.dbCard(540, 1040, 0.5, 'DATABASE', BLUE, 1, false);
        K.cacheCard(540, 640, 1, lt > ins ? 1 : 0, E(seg(lt, ca, ca + 0.3)));
        if (lt > ca) for (let i = 0; i < 10; i++) {
          const ph = ((lt - ca) * 2.2 + rnd(i)) % 1, a = -Math.PI / 2 + (rnd(i + 3) - 0.5) * 2.2, r = ph < 0.5 ? lerp(560, 200, ph * 2) : lerp(200, 560, (ph - 0.5) * 2);
          clickDot(540 + Math.cos(a) * r, 640 + Math.sin(a) * r * 0.8, ph < 0.5 ? C.white : GREEN, 0.9);
        }
        if (lt > ins) K.pill('INSTANT', 540, 220, 64, GREEN, C.white, E(seg(lt, ins, ins + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ca, 'pop', { gain: 0.3 }); cue(st + ca + 0.1, 'sparkle', { dur: 0.5, gain: 0.15 }); cue(st + ins, 'zip', { gain: 0.2 });
  }

  // ── 14 · Big link in, tiny ticket out. ──
  {
    const st = cut(13), bi = at('big', 13) - st, ti = at('tiny', 13) - st;
    add({ id: 'S14', at: st, cam: [540, 760], zoom: 0.1, note: 'hero left points, winks on "tiny"; long link squashes into the short one after "big"; ticket x7Kp2Qa pops on "tiny"',
      draw(lt, d, t) {
        warm();
        K.man({ x: 200, y: 1000, s: 0.6, arm: K.ARM.point, armL: K.ARM.down, finger: 0, eyes: lt > ti ? 'wink' : 'n', mouth: 'grin' });
        const k = eio(seg(lt, bi + 0.15, bi + 0.55));
        if (k < 0.5) { ctx.save(); ctx.translate(560, 330); ctx.scale(lerp(1, 0.3, k * 2), 1); K.linkBar(LONG, 0, 0, 20); ctx.restore(); }
        else K.linkBar(SHORT, 600, 330, 46, lerp(0.4, 1, (k - 0.5) * 2));
        if (lt > ti) K.coatTicket(680, 760, 1.25, CODE, -0.08, E(seg(lt, ti, ti + 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + bi + 0.15, 'zip', { gain: 0.22 }); cue(st + ti, 'pop', { gain: 0.32 });
  }

  // ── 15 · Tomorrow: design a chat app like WhatsApp. ──
  {
    const st = cut(14), to = at('tomorrow', 14) - st, ch = at('chat', 14) - st, wa = at('whatsapp', 14) - st;
    add({ id: 'S15', at: st, cam: [540, 720], zoom: 0.08, note: 'teaser: DAY 26/30 on "tomorrow"; two phones pop on "chat"; a message bubble flies between them on "whatsapp"; CHAT APP pill',
      draw(lt, d, t) {
        bg();
        if (lt > to) K.pill('DAY 26 / 30', 540, 230, 60, C.yellow, C.ink, E(seg(lt, to, to + 0.25)));
        const sc = E(seg(lt, ch, ch + 0.3));
        if (sc > 0) {
          for (const [x, r] of [[290, -0.08], [790, 0.08]]) { ctx.save(); ctx.translate(x, 760); ctx.scale(sc, sc); K.phone(0, 0, 0.75, () => { ctx.fillStyle = '#EEF2F6'; ctx.fillRect(-166, -350, 332, 700); ctx.fillStyle = BLUE; ctx.fillRect(-166, -350, 332, 90); }, r); ctx.restore(); }
          K.pill('CHAT APP', 540, 1110, 56, C.ink, C.white, sc);
        }
        if (lt > wa) { const k = eio(seg(lt, wa, wa + 0.6)); K.bubble(lerp(290, 790, k), 700 - Math.sin(k * Math.PI) * 220, 0.8, 'Hi!', 1, 0, BLUE, C.white, 56); }
      } });
    cue(st, 'whoosh'); cue(st + to, 'pop', { gain: 0.3 }); cue(st + ch, 'pop', { gain: 0.28 }); cue(st + wa, 'zip', { gain: 0.2 }); cue(st + wa + 0.6, 'pop', { gain: 0.25 });
  }

  return { shots: S, cues: CUES };
}
