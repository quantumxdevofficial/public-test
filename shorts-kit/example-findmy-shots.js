// HOW DOES FIND MY FIND A LOST PHONE WITH NO INTERNET?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, circle, ell, line, rr } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const E = (v) => (v <= 0 ? 0 : eob(v));
const disc = () => { fillAll(C.bg); circle(540, 740, 520, '#E4DCCB'); };
const BT = K.FM_BLUE;
const btWaves = (x, y, t, a = 1, maxR = 420, n = 4) => K.waves(x, y, t, { ang: -Math.PI / 2, spread: Math.PI, n, maxR, speed: 0.9, col: BT, w: 14, a });
const CODES = ['A7F3', '9KD2', 'Q4M8', 'Z1X6'];

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // ── 1 · How does Find My find a lost phone with no internet? ────
  {
    const st = cut(0), lo = Wd('lost', 0) - st, it = Wd('internet', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 760], zoom: 0.14, note: 'park bench, a phone left on the seat; LOST? pill on "lost"; wifi icon with red X on "internet"',
      draw(lt, d, t) {
        K.park(1000);
        K.bench(540, 1000, 1.1);
        K.phone(420, 915, 0.26, K.lostScreen(0), -Math.PI / 2 + 0.08);
        if (lt > lo) { K.pill('LOST?', 420, 760, 64, C.red, C.white, E(seg(lt, lo, lo + 0.25))); }
        if (lt > it) {
          const p = E(seg(lt, it, it + 0.25));
          circle(760, 480, 150 * p, C.white); K.wifiIcon(760, 510, 1.2 * p, 3, C.ink);
          K.redX(760, 480, lerp(0.9, 0.5, eo(seg(lt, it + 0.1, it + 0.3))), lt > it + 0.1 ? 1 : 0);
        }
      } });
    cue(st + lo, 'pop', { gain: 0.4 }); cue(st + it + 0.1, 'slam', { gain: 0.35 });
  }
  // ── 2 · Well, your lost phone quietly shouts over Bluetooth, ────
  {
    const st = cut(1), sh = Wd('shouts', 1) - st, bl = Wd('Bluetooth', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.1, note: 'top view: phone lying in grass; blue waves ripple out on "shouts"; BLUETOOTH pill on "Bluetooth"',
      draw(lt, d, t) {
        K.grassTop();
        if (lt > sh) btWaves(540, 720, lt - sh, clamp((lt - sh) * 3), 520, 4);
        K.phone(540, 720, 0.75, K.lostScreen(0), 0.12);
        if (lt > bl) K.pill('BLUETOOTH', 540, 230, 74, BT, C.white, E(seg(lt, bl, bl + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + sh, 'sparkle', { dur: 0.6, gain: 0.25 }); cue(st + bl, 'pop', { gain: 0.4 });
  }
  // ── 3 · sending out a secret code that changes every fifteen minutes.
  {
    const st = cut(2), se = Wd('secret', 2) - st, ch = Wd('changes', 2) - st, mi = Wd('minutes', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 700], zoom: 0.1, note: 'code chip A7F3 floats out of the phone on "secret"; flips to new codes from "changes"; stopwatch + 15 MIN pill on "minutes"',
      draw(lt, d, t) {
        disc();
        btWaves(540, 900, t, 0.6, 380, 3);
        K.phone(540, 900, 0.5, K.lostScreen(0));
        if (lt > se - 0.1) {
          const p = eo(seg(lt, se - 0.1, se + 0.35));
          const k = lt > ch ? Math.min(3, 1 + Math.floor((lt - ch) * 2.2)) : 0;
          const flip = lt > ch ? Math.abs(Math.cos((lt - ch) * 2.2 * Math.PI)) : 1;
          ctx.save(); ctx.translate(540, lerp(900, 420, p)); ctx.scale(1, Math.max(0.08, flip));
          K.chip(0, 0, 1.2 * E(seg(lt, se - 0.1, se + 0.25)), CODES[k], 'hash');
          ctx.restore();
          if (p > 0.9) { ctx.fillStyle = C.ink; ctx.font = '900 52px Inter'; ctx.textAlign = 'center'; ctx.fillText('SECRET CODE', 540, 290); }
        }
        if (lt > mi - 0.15) { const p = E(seg(lt, mi - 0.15, mi + 0.15)); K.stopwatch(220, 640, 0.42 * p, lt * 5); K.pill('EVERY 15 MIN', 820, 640, 50, C.yellow, C.ink, p); }
      } });
    cue(st, 'whoosh'); cue(st + se, 'pop', { gain: 0.35 }); cue(st + ch, 'tock', { gain: 0.3 }); cue(st + ch + 0.45, 'tock', { gain: 0.3 }); cue(st + mi, 'pop', { gain: 0.4 });
  }
  // ── 4 · Then any Apple device walking past ──────────────────────
  {
    const st = cut(3), de = Wd('device', 3) - st, pa = Wd('past', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 820], zoom: 0.08, note: 'wide park: lost phone pulses on the bench; a stranger walks in from the right holding a phone; their phone glows on "past"',
      draw(lt, d, t) {
        K.park(1000);
        K.bench(330, 1000, 0.9);
        btWaves(230, 930, t, 0.8, 460, 4);
        K.phone(230, 930, 0.16, K.lostScreen(0), -Math.PI / 2 + 0.08);
        const wx = lerp(1150, 640, eio(seg(lt, 0, d)));
        const glow = lt > pa ? 1 : 0;
        K.man({ x: wx, y: 820, s: 0.62, arm: K.PHONE_ARM, eyes: 'n', mouth: 'smile', look: -0.6,
          holding: (x, y) => K.miniPhone(x - 10, y - 30, 1.1, glow, BT) });
        if (lt > de) K.pill('ANY APPLE DEVICE', 540, 260, 56, C.ink, C.white, E(seg(lt, de, de + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.4, gain: 0.15 }); cue(st + de, 'pop', { gain: 0.35 }); cue(st + pa, 'sparkle', { dur: 0.4, gain: 0.25 });
  }
  // ── 5 · hears that code and adds its own location, ──────────────
  {
    const st = cut(4), he = Wd('hears', 4) - st, ad = Wd('adds', 4) - st, lo = Wd('location', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 720], zoom: 0.1, note: 'stranger\'s phone close-up; waves reach it, code card lands on screen on "hears"; red pin drops beside the code on "location"',
      draw(lt, d, t) {
        disc();
        K.waves(-60, 700, t, { ang: 0, spread: 0.5, n: 4, maxR: 480, col: BT, w: 14, a: 0.8, speed: 0.9 });
        K.phone(600, 740, 0.95, () => {
          ctx.fillStyle = '#F4F6FA'; ctx.fillRect(-166, -350, 332, 700);
          ctx.fillStyle = '#7A808C'; ctx.font = '900 26px Inter'; ctx.textAlign = 'center'; ctx.fillText('HEARD NEARBY', 0, -250);
        });
        const p = eo(seg(lt, he - 0.25, he + 0.2));
        if (p > 0) K.reportCard(lerp(80, 600, p), lerp(560, 660, p), 0.72, CODES[1], lt > lo ? E(seg(lt, lo, lo + 0.3)) : 0, 0, 0);
        if (lt > lo) K.pill('+ MY LOCATION', 600, 960, 46, C.red, C.white, E(seg(lt, lo, lo + 0.25)));
        if (lt > ad && lt < lo) K.pill('+', 820, 560, 60, C.yellow, C.ink, E(seg(lt, ad, ad + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + he, 'thud', { gain: 0.3 }); cue(st + lo, 'pop', { gain: 0.45 });
  }
  // ── 6 · locks it up, and sends it to Apple. ─────────────────────
  {
    const st = cut(5), lk = Wd('locks', 5) - st, se = Wd('sends', 5) - st, ap = Wd('Apple', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 700], zoom: 0.1, note: 'report card gets sealed (navy, padlock badge) on "locks"; flies up a dotted route into a server on "sends"; APPLE SERVER pill on "Apple"',
      draw(lt, d, t) {
        disc();
        K.server(800, 520, 0.7, t);
        const u = eio(seg(lt, se, se + 0.8));
        K.route(260, 1000, 800, 560, 300, 0, lt > se ? 1 : 0, 0.3);
        const [x, y] = K.arcAt(260, 1000, 800, 560, 300, u);
        if (u < 0.98) K.reportCard(x, y, lerp(0.7, 0.3, u), CODES[1], 1, lt > lk ? E(seg(lt, lk, lk + 0.3)) : 0, u * 0.4);
        if (lt > ap) { K.pill('APPLE SERVER', 800, 940, 52, C.ink, C.white, E(seg(lt, ap, ap + 0.25))); K.burst(800, 520, 1.4, 1 - seg(lt, ap, ap + 0.5)); }
      } });
    cue(st, 'whoosh'); cue(st + lk, 'slam', { gain: 0.3 }); cue(st + se, 'zip', { gain: 0.3 }); cue(st + ap, 'pop', { gain: 0.4 });
  }
  // ── 7 · Only you have the key to unlock it, ─────────────────────
  {
    const st = cut(6), yo = Wd('you', 6) - st, ke = Wd('key', 6) - st, un = Wd('unlock', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 760], zoom: 0.12, note: 'hero in his room holds up a gold key on "key"; the sealed card beside him opens back to code + pin on "unlock"',
      draw(lt, d, t) {
        K.room();
        const ap = E(seg(lt, ke - 0.3, ke));
        K.man({ x: 330, y: 1060, s: 0.82, arm: K.armPose(K.ARM.down, K.ARM.wave, clamp(ap)), eyes: 'n', mouth: lt > un ? 'grin' : 'smile', brow: 0.3,
          holding: (x, y) => (ap > 0.2 ? K.key(x + 20, y - 40, 0.55, -0.6) : null) });
        if (lt > yo) K.pill('ONLY YOU', 330, 260, 58, C.yellow, C.ink, E(seg(lt, yo, yo + 0.25)));
        const op = seg(lt, un, un + 0.3);
        K.reportCard(780, 860, 0.72, CODES[1], 1, 1 - op, 0);
        if (lt > un) K.burst(780, 860, 1.6, 1 - seg(lt, un, un + 0.5));
      } });
    cue(st, 'whoosh'); cue(st + yo, 'pop', { gain: 0.35 }); cue(st + ke, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(st + un, 'pop', { gain: 0.45 });
  }
  // ── 8 · so you see a dot on the map, ────────────────────────────
  {
    const st = cut(7), dt = Wd('dot', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 700], zoom: 0.16, note: 'owner\'s phone big: map screen; green pin drops on "dot", label says Seen just now',
      draw(lt, d, t) {
        disc();
        K.phone(540, 720, 1.1, () => K.findScreen(eob(seg(lt, dt - 0.15, dt + 0.25)), t));
      } });
    cue(st, 'whoosh'); cue(st + dt + 0.1, 'thud', { gain: 0.4 });
  }
  // ── 9 · but Apple can't see where it is, or who found it. ───────
  {
    const st = cut(8), ca = Wd("can't", 8) - st, is = Wd('is', 8) - st, wh = Wd('who', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 700], zoom: 0.1, note: 'server with a big eye above; red slash on "can\'t"; sealed card on "is"; stranger icon with "?" on "who"',
      draw(lt, d, t) {
        disc();
        K.server(540, 820, 0.7, t);
        K.blindEye(540, 380, 1.0, lt > ca ? eo(seg(lt, ca, ca + 0.25)) : 0);
        if (lt > is) { K.reportCard(230, 1080, 0.55 * E(seg(lt, is - 0.1, is + 0.15)), '', 0, 1, -0.1); K.pill('WHERE?', 230, 920, 44, C.ink, C.white, E(seg(lt, is, is + 0.25))); }
        if (lt > wh) { K.personIcon(860, 1100, 1.4 * E(seg(lt, wh, wh + 0.25)), C.shirt, 1); K.pill('WHO?', 860, 880, 44, C.ink, C.white, E(seg(lt, wh, wh + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + ca, 'slam', { gain: 0.35 }); cue(st + is, 'pop', { gain: 0.3 }); cue(st + wh, 'pop', { gain: 0.35 });
  }
  // ── 10 · And here's the wild part: ──────────────────────────────
  {
    const st = cut(9), wi = Wd('wild', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 620], zoom: 0.2, note: 'hero close-up, eyes go wide with shock lines on "wild"',
      draw(lt, d, t) {
        K.room();
        const w = lt > wi;
        K.man({ x: 540, y: 1250, s: 1.6, eyes: w ? 'wide' : 'n', mouth: w ? 'o' : 'smile', brow: w ? 1 : 0.3 });
        if (w) K.shockLines(540, 420, 300, 1 - seg(lt, wi + 0.4, wi + 0.9));
      } });
    cue(st, 'whoosh'); cue(st + wi, 'boing', { gain: 0.35 });
  }
  // ── 11 · hundreds of millions of Apple devices ──────────────────
  {
    const st = cut(10), mi = Wd('millions', 10) - st, de = Wd('devices', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 760], zoom: -0.12, note: 'city map from above; device dots pop in, a few at first then the whole map fills on "millions"; pill on "devices"',
      draw(lt, d, t) {
        K.cityMap();
        const n = Math.floor(lerp(8, 30, seg(lt, 0, mi)) + lerp(0, 170, eo(seg(lt, mi, mi + 0.8))));
        for (let i = 0; i < n; i++) {
          const x = rnd(i * 3.1) * 1200 - 60, y = rnd(i * 7.7 + 2) * 1300 + 150;
          K.deviceDot(x, y, 1, t + rnd(i), BT, 12);
        }
        if (lt > de) K.pill('100s OF MILLIONS', 540, 260, 64, C.yellow, C.ink, E(seg(lt, de, de + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + mi, 'sparkle', { dur: 0.8, gain: 0.3 }); cue(st + de, 'pop', { gain: 0.4 });
  }
  // ── 12 · are one giant search party. ────────────────────────────
  {
    const st = cut(11), gi = Wd('giant', 11) - st, pa = Wd('party', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.14, note: 'map; lost phone pin in the middle; walkers around it each link a dotted line to it on "giant"; SEARCH PARTY pill on "party"',
      draw(lt, d, t) {
        K.cityMap();
        const ppl = [[220, 460], [860, 440], [180, 980], [900, 1020], [540, 400], [330, 1180], [760, 1180]];
        ppl.forEach(([x, y], k) => {
          const g = seg(lt, gi + k * 0.07, gi + k * 0.07 + 0.3);
          if (g > 0) { ctx.save(); ctx.setLineDash([16, 14]); ctx.globalAlpha = 0.7; line([[540, 720], [lerp(540, x, g), lerp(720, y - 40, g)]], BT, 8); ctx.restore(); }
        });
        btWaves(540, 720, t, 0.6, 380, 4);
        K.fmPin(540, 790, 0.9, C.red);
        ppl.forEach(([x, y], k) => { K.walker(x, y, 0.95, t * 6 + k, k % 2 ? C.pink : C.shirt, x > 540 ? -1 : 1); });
        if (lt > pa) K.pill('SEARCH PARTY', 540, 220, 70, C.yellow, C.ink, E(seg(lt, pa, pa + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + gi, 'sparkle', { dur: 0.6, gain: 0.25 }); cue(st + pa, 'pop', { gain: 0.45 });
  }
  // ── 13a · Newer iPhones even keep shouting ──────────────────────
  {
    const st = cut(12), ip = Wd('iPhones', 12) - st, sh = Wd('shouting', 12) - st;
    add({ id: 'S13', at: st, cam: [540, 720], zoom: 0.1, note: 'phone screen fades to black (switched off) yet blue waves keep rippling out on "shouting"; NEWER IPHONES pill',
      draw(lt, d, t) {
        disc();
        if (lt > sh - 0.1) btWaves(540, 760, lt, clamp((lt - sh + 0.1) * 3), 480, 4);
        K.phone(540, 760, 0.85, K.lostScreen(seg(lt, 0.1, 0.7)));
        if (lt > ip) K.pill('NEWER IPHONES', 540, 230, 62, C.ink, C.white, E(seg(lt, ip, ip + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + sh, 'sparkle', { dur: 0.6, gain: 0.25 });
  }
  // ── 13b · for hours after they switch off. ──────────────────────
  {
    const ho = Wd('hours', 12), st = ho - 0.12, so = Wd('switch', 12) - st;
    add({ id: 'S14', at: st, cam: [540, 720], zoom: 0.12, note: 'black phone with empty fmBattery; stopwatch spins; FOR HOURS pill; OFF badge on "switch"; waves keep going',
      draw(lt, d, t) {
        disc();
        btWaves(540, 820, t, 0.8, 460, 4);
        K.phone(540, 820, 0.85, () => { ctx.fillStyle = '#0A0A0C'; ctx.fillRect(-166, -350, 332, 700); K.fmBattery(0, 0, 0.9, 0.05); });
        K.stopwatch(540, 330, 0.5, lt * 9);
        K.pill('FOR HOURS', 860, 330, 50, C.yellow, C.ink, E(seg(lt, 0.05, 0.3)));
        if (lt > so) K.pill('OFF', 230, 330, 64, C.red, C.white, E(seg(lt, so, so + 0.25)));
      } });
    cue(ho - 0.12, 'whoosh'); cue(ho, 'tock', { gain: 0.3 }); cue(ho + 0.4, 'tock', { gain: 0.3 }); cue(st + so, 'slam', { gain: 0.3 });
  }
  // ── 14 · So your lost phone is never really alone. ──────────────
  {
    const st = cut(13), re = Wd('really', 13) - st, al = Wd('alone', 13) - st;
    add({ id: 'S15', at: st, cam: [540, 800], zoom: 0.12, note: 'back at the bench: lost phone pulses, device dots ping around; hero walks up, picks it up and winks on "alone"',
      draw(lt, d, t) {
        K.park(1000);
        K.bench(380, 1000, 0.9);
        const got = lt > al - 0.4;
        if (!got) { btWaves(280, 930, t, 0.8, 420, 4); K.phone(280, 930, 0.16, K.lostScreen(0), -Math.PI / 2 + 0.08); }
        for (let k = 0; k < 5; k++) K.deviceDot(120 + k * 210, 520 + (k % 2) * 120, E(seg(lt, 0.1 + k * 0.1, 0.4 + k * 0.1)), t + k * 0.3, BT, 12);
        const hx = lerp(1000, 500, eo(seg(lt, 0, re + 0.2)));
        const w = lt > al;
        K.man({ x: hx, y: 860, s: 0.66, arm: got ? K.PHONE_ARM : K.ARM.down, eyes: w ? 'wink' : 'n', mouth: w ? 'grin' : 'smile', smirk: w, brow: 0.4, look: w ? 0 : -0.5,
          holding: got ? (x, y) => K.miniPhone(x - 10, y - 30, 1.1, w ? 1 : 0, BT) : null });
        if (w) K.pill('NEVER ALONE', 540, 260, 66, C.yellow, C.ink, E(seg(lt, al, al + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + al - 0.4, 'boing', { gain: 0.3 }); cue(st + al, 'sparkle', { dur: 0.5, gain: 0.35 });
  }
  return { shots: S, cues: CUES };
}
