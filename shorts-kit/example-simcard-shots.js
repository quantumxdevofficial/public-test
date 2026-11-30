// WHAT DOES A SIM CARD ACTUALLY DO?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, circle, ell, line, rr } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const E = (v) => (v <= 0 ? 0 : eob(v));
const disc = () => { fillAll(C.bg); circle(540, 740, 520, '#E4DCCB'); };
const SIG = '#3A7BD5';
const homeScr = () => K.homeScreen();
const ID = '310 260 4815';
const RAND = '58 21 93';
const ANS = 'A7F3';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // ── 1 · What does that tiny SIM card in your phone actually do? ──
  {
    const st = cut(0), si = Wd('sim', 0) - st, dd = Wd('actually', 0) - st + 0.3;
    add({ id: 'S01', at: st, cam: [540, 740], zoom: 0.14, note: 'phone on the disc; SIM slides out of its right edge on "sim" and grows; pill on "do"',
      draw(lt, d, t) {
        disc();
        const p = eo(seg(lt, si - 0.25, si + 0.5));
        K.simCard(lerp(560, 800, p), lerp(700, 560, p), lerp(0.3, 0.7, p), lerp(0, 0.18, p));
        K.phone(lerp(420, 360, p), 760, 0.85, homeScr);
        if (lt > dd) K.pill('WHAT DOES IT DO?', 540, 240, 64, C.yellow, C.ink, E(seg(lt, dd, dd + 0.25)));
      } });
    cue(st + si - 0.2, 'slide', { dur: 0.6, gain: 0.25 }); cue(st + dd, 'pop', { gain: 0.4 });
  }
  // ── 2 · Well, it's actually a tiny computer, ────────────────────
  {
    const st = cut(1), co = Wd('computer', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 720], zoom: 0.16, note: 'big SIM card; flips to x-ray on "computer": chip die glows yellow; TINY COMPUTER pill',
      draw(lt, d, t) {
        disc();
        const xr = seg(lt, co - 0.2, co + 0.1);
        K.simCard(540, 740, 1.5, 0, { xr, glow: lt > co ? 0.6 + 0.4 * Math.sin(lt * 8) : 0 });
        if (lt > co) K.pill('TINY COMPUTER', 540, 240, 70, C.yellow, C.ink, E(seg(lt, co, co + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + co, 'sparkle', { dur: 0.5, gain: 0.3 });
  }
  // ── 3 · and it holds a number that says who you are, ────────────
  {
    const st = cut(2), nu = Wd('number', 2) - st, yo = Wd('you', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 700], zoom: 0.1, note: 'x-ray SIM left; ID number chip pops out on "number"; person icon on "you" with a link',
      draw(lt, d, t) {
        disc();
        K.simCard(270, 760, 0.95, -0.05, { xr: 1, glow: 0.6 });
        if (lt > nu - 0.1) {
          const p = E(seg(lt, nu - 0.1, nu + 0.25));
          K.chip(700, 520, 0.72 * p, ID, 'plain', 1e9, 0, 'YOUR NUMBER');
        }
        if (lt > yo) {
          const p = E(seg(lt, yo, yo + 0.25));
          ctx.save(); ctx.setLineDash([16, 14]); ctx.globalAlpha = 0.6 * clamp(p); line([[700, 600], [760, 820]], C.ink, 7); ctx.restore();
          K.personIcon(780, 950, 1.3 * p, C.shirt, 0, false);
          K.pill('THIS IS YOU', 780, 1140, 46, C.ink, C.white, p);
        }
      } });
    cue(st, 'whoosh'); cue(st + nu, 'pop', { gain: 0.4 }); cue(st + yo, 'pop', { gain: 0.35 });
  }
  // ── 4 · plus a secret key that only your carrier knows. ─────────
  {
    const st = cut(3), ke = Wd('key', 3) - st, ca = Wd('carrier', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 720], zoom: 0.1, note: 'gold key rises out of the SIM on "key"; cell tower appears on the right on "carrier" holding a matching key; ONLY 2 COPIES pill',
      draw(lt, d, t) {
        disc();
        K.simCard(250, 900, 0.8, 0, { xr: 1, glow: 0.6 });
        if (lt > ke - 0.15) K.key(250, lerp(860, 520, eo(seg(lt, ke - 0.15, ke + 0.3))), 0.75, -0.3);
        if (lt > ca) {
          const p = E(seg(lt, ca, ca + 0.3));
          K.cellTower(790, 1180, 0.95 * p, 0, t);
          K.key(790, 640, 0.6 * p, -0.3);
          K.pill('ONLY 2 COPIES', 540, 240, 62, C.yellow, C.ink, E(seg(lt, ca + 0.2, ca + 0.45)));
        }
      } });
    cue(st, 'whoosh'); cue(st + ke, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(st + ca, 'thud', { gain: 0.35 }); cue(st + ca + 0.25, 'pop', { gain: 0.35 });
  }
  // ── 5 · When your phone connects, ───────────────────────────────
  {
    const st = cut(4), co = Wd('connects', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 760], zoom: 0.12, note: 'hero in his room holds his phone; signal bars pop above it and fill on "connects"',
      draw(lt, d, t) {
        K.room();
        K.man({ x: 420, y: 980, s: 0.78, arm: K.PHONE_ARM, eyes: 'n', mouth: 'smile', look: 0.5,
          holding: (x, y) => K.miniPhone(x - 10, y - 30, 1.2, lt > co ? 1 : 0, SIG) });
        const n = lt > co ? Math.min(4, 1 + Math.floor((lt - co) * 9)) : 0;
        K.signalBars(820, 420, 1.5 * E(seg(lt, 0.1, 0.35)), n, SIG);
        if (lt > co) K.pill('CONNECTING…', 820, 610, 46, C.ink, C.white, E(seg(lt, co, co + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + co, 'pop', { gain: 0.35 });
  }
  // ── 6 · the network sends it a random number, ───────────────────
  {
    const st = cut(5), se = Wd('sends', 5) - st, ra = Wd('random', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 720], zoom: 0.08, note: 'tower right, phone left; number chip flies along a dotted arc tower → phone on "sends"; RANDOM pill on "random"',
      draw(lt, d, t) {
        disc();
        K.cellTower(800, 1150, 0.8, lt > se ? 1 : 0, t);
        K.phone(260, 840, 0.55, homeScr);
        const u = eio(seg(lt, se, se + 1.0));
        K.route(800, 560, 300, 640, 260, 0, lt > se ? 1 : 0, 0.3);
        if (lt > se - 0.1) { const [x, y] = K.arcAt(800, 560, 300, 640, 260, u); K.chip(x, y, 0.55 * E(seg(lt, se - 0.1, se + 0.15)), RAND, 'plain'); }
        if (lt > ra) K.pill('RANDOM NUMBER', 540, 240, 62, C.yellow, C.ink, E(seg(lt, ra, ra + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + se, 'zip', { gain: 0.3 }); cue(st + ra, 'pop', { gain: 0.4 });
  }
  // ── 7 · the SIM scrambles it with the secret key, ───────────────
  {
    const st = cut(6), sc = Wd('scrambles', 6) - st, ke = Wd('secret', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 700], zoom: 0.1, note: 'SIM blender: number chip drops in, spins on "scrambles"; the key drops in on "secret"',
      draw(lt, d, t) {
        disc();
        const drop = eio(seg(lt, 0.05, 0.45));
        const spin = lt > sc ? 1 : 0;
        if (drop < 1) K.chip(540, lerp(200, 560, drop), 0.5, RAND, 'plain');
        if (lt > ke - 0.3 && lt < ke + 0.15) K.key(540, lerp(150, 560, eio(seg(lt, ke - 0.3, ke + 0.1))), 0.5, Math.PI / 2);
        K.blender(540, 760, 1.0, spin, drop >= 1 ? (lt > ke ? C.yellow : C.white) : null, t, 'SIM');
        if (lt > sc) K.pill('SCRAMBLE', 540, 250, 66, C.yellow, C.ink, E(seg(lt, sc, sc + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.45, 'plop', { gain: 0.3 }); cue(st + sc, 'sizzle', { dur: 1.2, gain: 0.2 }); cue(st + ke + 0.1, 'plop', { gain: 0.3 });
  }
  // ── 8 · and sends back the answer. ──────────────────────────────
  {
    const st = cut(7), se = Wd('sends', 7) - st, an = Wd('answer', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 720], zoom: 0.08, note: 'phone → tower: navy answer chip flies back along the arc on "sends"; ANSWER pill on "answer"',
      draw(lt, d, t) {
        disc();
        K.cellTower(800, 1150, 0.8, 0, t);
        K.phone(260, 840, 0.55, homeScr);
        const u = eio(seg(lt, se - 0.1, se + 0.9));
        K.route(300, 640, 800, 560, 260, 0, 1, 0.3);
        if (u < 0.99) { const [x, y] = K.arcAt(300, 640, 800, 560, 260, u); K.chip(x, y, 0.55 * E(seg(lt, 0, 0.2)), ANS, 'hash'); }
        else K.burst(800, 520, 1.2, 1 - seg(lt, se + 0.9, se + 1.3));
        if (lt > an) K.pill('THE ANSWER', 540, 240, 62, C.yellow, C.ink, E(seg(lt, an, an + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + se, 'zip', { gain: 0.3 }); cue(st + an, 'pop', { gain: 0.4 });
  }
  // ── 9 · The network does the same math, and if they match, ──────
  {
    const st = cut(8), sa = Wd('same', 8) - st, ma = Wd('match', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 700], zoom: 0.1, note: 'network blender makes A7F3 too on "same"; the two chips side by side; green check on "match"',
      draw(lt, d, t) {
        disc();
        K.blender(300, 860, 0.7, lt < sa + 0.5 ? 1 : 0, C.yellow, t, 'NETWORK');
        const p = E(seg(lt, sa + 0.3, sa + 0.6));
        K.chip(300, lerp(620, 420, eo(seg(lt, sa + 0.3, sa + 0.7))), 0.6 * p, ANS, 'hash', 1e9, 0, p > 0.9 ? 'NETWORK' : null);
        K.chip(780, 420, 0.6, ANS, 'hash', 1e9, 0, 'FROM SIM');
        if (lt > ma) { K.check(780, 760, 1.2 * E(seg(lt, ma, ma + 0.25)), 1); }
      } });
    cue(st, 'whoosh'); cue(st + sa, 'sizzle', { dur: 0.5, gain: 0.2 }); cue(st + ma, 'pop', { gain: 0.5 });
  }
  // ── 10 · you're in. ─────────────────────────────────────────────
  {
    const st = cut(9);
    add({ id: 'S10', at: st, cam: [540, 760], zoom: 0.12, note: 'hero grins, phone glows, signal bars full green, YOU\'RE IN pill',
      draw(lt, d, t) {
        K.room();
        K.man({ x: 420, y: 980, s: 0.78, arm: K.PHONE_ARM, eyes: 'n', mouth: 'grin', brow: 0.5, look: 0.5,
          holding: (x, y) => K.miniPhone(x - 10, y - 30, 1.2, 1, SIG) });
        K.signalBars(820, 420, 1.5, 4, '#3FAE5F');
        K.pill("YOU'RE IN!", 820, 610, 56, C.yellow, C.ink, E(seg(lt, 0.05, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'sparkle', { dur: 0.4, gain: 0.3 });
  }
  // ── 11 · Only the answer travels, never the key. ────────────────
  {
    const st = cut(10), tr = Wd('travels', 10) - st, ne = Wd('never', 10) - st, ke = Wd('key', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 720], zoom: 0.08, note: 'phone → tower arc; answer chip travels on "travels"; key tries to follow, red X on "never"; KEY STAYS pill on "key"',
      draw(lt, d, t) {
        disc();
        K.cellTower(800, 1150, 0.8, 0, t);
        K.phone(260, 840, 0.55, homeScr);
        K.route(300, 640, 800, 560, 260, 0, 1, 0.3);
        const u = eio(seg(lt, tr - 0.3, tr + 0.6));
        if (u < 0.99) { const [x, y] = K.arcAt(300, 640, 800, 560, 260, u); K.chip(x, y, 0.5, ANS, 'hash'); }
        if (lt > ne - 0.4) {
          const [x, y] = K.arcAt(300, 640, 800, 560, 260, 0.12 + 0.2 * eo(seg(lt, ne - 0.4, ne)));
          K.key(x, y - 20, 0.45, -0.3);
          if (lt > ne) K.redX(x, y - 20, lerp(0.9, 0.5, eo(seg(lt, ne, ne + 0.2))), 1);
        }
        if (lt > ke) K.pill('KEY STAYS IN THE SIM', 540, 240, 56, C.red, C.white, E(seg(lt, ke, ke + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + tr - 0.3, 'zip', { gain: 0.3 }); cue(st + ne, 'slam', { gain: 0.35 }); cue(st + ke, 'pop', { gain: 0.35 });
  }
  // ── 12 · And the wild part? ─────────────────────────────────────
  {
    const st = cut(11), wi = Wd('wild', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 620], zoom: 0.2, note: 'hero close-up, eyes go wide with shock lines on "wild"',
      draw(lt, d, t) {
        K.room();
        const w = lt > wi;
        K.man({ x: 540, y: 1250, s: 1.6, eyes: w ? 'wide' : 'n', mouth: w ? 'o' : 'smile', brow: w ? 1 : 0.3 });
        if (w) K.shockLines(540, 420, 300, 1 - seg(lt, wi + 0.4, wi + 0.9));
      } });
    cue(st, 'whoosh'); cue(st + wi, 'boing', { gain: 0.35 });
  }
  // ── 13 · The very first SIM, in nineteen ninety-one, ────────────
  {
    const st = cut(12), fi = Wd('first', 12) - st, ni = Wd('nineteen', 12) - st;
    add({ id: 'S13', at: st, cam: [540, 720], zoom: 0.1, note: 'big 1991 SIM card drops in on "first"; 1991 pill on "nineteen"',
      draw(lt, d, t) {
        disc();
        K.bigSimCard1991(540, lerp(-300, 740, E(seg(lt, 0.05, 0.45))), 1.3, -0.04, 0, '');
        if (lt > ni) K.pill('1991', 540, 250, 90, C.yellow, C.ink, E(seg(lt, ni, ni + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.4, 'thud', { gain: 0.4 }); cue(st + ni, 'pop', { gain: 0.4 });
  }
  // ── 14 · was the size of a credit card. ─────────────────────────
  {
    const st = cut(13), si = Wd('size', 13) - st, cr = Wd('credit', 13) - st;
    add({ id: 'S14', at: st, cam: [540, 720], zoom: 0.08, note: 'the 1991 SIM on top, a bank card slides in below it, same size; SAME SIZE pill on "credit"; plug-in pops out',
      draw(lt, d, t) {
        disc();
        K.bigSimCard1991(540, 560, 0.95, 0, eo(seg(lt, cr + 0.3, cr + 0.8)), '');
        if (lt > si - 0.2) K.payCard(lerp(1400, 540, eo(seg(lt, si - 0.2, si + 0.3))), 1010, 0.95, 0, {});
        if (lt > cr) K.pill('SAME SIZE', 540, 240, 62, C.yellow, C.ink, E(seg(lt, cr, cr + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + si - 0.2, 'slide', { dur: 0.5, gain: 0.25 }); cue(st + cr, 'pop', { gain: 0.4 });
  }
  // ── 15 · Now many phones skip the card ──────────────────────────
  {
    const st = cut(14), sk = Wd('skip', 14) - st;
    add({ id: 'S15', at: st, cam: [540, 720], zoom: 0.1, note: 'mini, micro, nano SIMs pop in shrinking; red X over them all on "skip"',
      draw(lt, d, t) {
        disc();
        K.simSizes(540, 700, 0.95, lerp(0, 3, seg(lt, 0, sk - 0.05)));
        if (lt > sk) K.redX(540, 700, lerp(1.9, 1.3, eo(seg(lt, sk, sk + 0.2))), 1);
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop', { gain: 0.25 }); cue(st + 0.45, 'pop', { gain: 0.25 }); cue(st + sk, 'slam', { gain: 0.35 });
  }
  // ── 16 · and build the chip right in. ───────────────────────────
  {
    const st = cut(15), bu = Wd('build', 15) - st, in_ = Wd('in', 15) - st;
    add({ id: 'S16', at: st, cam: [540, 700], zoom: 0.12, note: 'x-ray phone; a small chip drops into the board on "build" and glows; eSIM pill on "in"',
      draw(lt, d, t) {
        K.xray(t);
        K.phoneXray(540, 760, 1.0, t);
        const p = eo(seg(lt, bu - 0.1, bu + 0.35));
        const g = lt > bu + 0.35 ? 0.6 + 0.4 * Math.sin(lt * 8) : 0;
        ctx.save(); ctx.translate(lerp(540, 610, p), lerp(260, 820, p)); rr(-42, -42, 84, 84, 12); ctx.fillStyle = g > 0 ? C.yellow : C.cyan; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
        if (g > 0) K.burst(610, 820, 1.0, 1 - seg(lt, bu + 0.35, bu + 0.8));
        if (lt > in_) K.pill('eSIM', 540, 230, 80, C.yellow, C.ink, E(seg(lt, in_, in_ + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + bu + 0.35, 'thud', { gain: 0.35 }); cue(st + in_, 'sparkle', { dur: 0.4, gain: 0.3 });
  }
  // ── 17 · So that little chip is your phone's passport. ──────────
  {
    const st = cut(16), li = Wd('little', 16) - st, pa = Wd('passport', 16) - st;
    add({ id: 'S17', at: st, cam: [540, 760], zoom: 0.12, note: 'hero holds up a passport with a SIM on the cover; winks on "passport"',
      draw(lt, d, t) {
        K.room();
        const w = lt > pa;
        const ap = E(seg(lt, li - 0.3, li));
        K.man({ x: 360, y: 1000, s: 0.8, arm: K.armPose(K.ARM.down, K.ARM.wave, clamp(ap)), eyes: w ? 'wink' : 'n', mouth: w ? 'grin' : 'smile', smirk: w, brow: 0.4, look: w ? 0 : 0.5,
          holding: (x, y) => (ap > 0.2 ? K.passport(x + 60, y - 90, 0.55, 0.12) : null) });
        if (w) K.pill("YOUR PHONE'S PASSPORT", 600, 240, 54, C.yellow, C.ink, E(seg(lt, pa, pa + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + li, 'pop', { gain: 0.3 }); cue(st + pa, 'sparkle', { dur: 0.5, gain: 0.35 });
  }
  return { shots: S, cues: CUES };
}
