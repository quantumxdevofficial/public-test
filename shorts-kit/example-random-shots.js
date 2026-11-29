// CAN A COMPUTER ACTUALLY PICK A RANDOM NUMBER?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, circle, ell, line, rr } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const E = (v) => (v <= 0 ? 0 : eob(v));
const disc = () => { fillAll(C.bg); circle(540, 740, 520, '#E4DCCB'); };
const GREEN = '#3FAE5F';
const NUMS = ['58', '3', '91', '27'];

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // ── 1 · Can a computer actually pick a random number? ──────────
  {
    const st = cut(0), pk = Wd('pick', 0) - st, ra = Wd('random', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 700], zoom: 0.12, note: 'monitor shows a big "?"; on "pick" a die tumbles in and digits flicker on screen; RANDOM? pill on "random"',
      draw(lt, d, t) {
        disc();
        const flick = lt > pk ? String(Math.floor(Math.abs(Math.sin(Math.floor(lt * 12) * 91.7)) * 100)) : '?';
        K.monitor(540, 560, 0.85, () => { ctx.fillStyle = lt > pk ? C.shirt : C.ink; ctx.font = '900 230px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(flick, 0, 10); }, E(seg(lt, 0, 0.3)));
        if (lt > pk) {
          const u = seg(lt, pk, pk + 0.7);
          K.dice(lerp(1250, 830, eo(u)), 1080 - Math.abs(Math.sin(u * 7)) * 120 * (1 - u), 0.7, 1 + (Math.floor(lt * 10) % 6), lerp(4, 0.2, eo(u)));
        }
        if (lt > ra) { K.pill('RANDOM?', 300, 1080, 74, C.yellow, C.ink, E(seg(lt, ra, ra + 0.25))); K.burst(300, 1080, 2, 1 - seg(lt, ra, ra + 0.5)); }
      } });
    cue(st + 0.05, 'pop', { gain: 0.35 }); cue(st + pk, 'boing', { gain: 0.35 }); cue(st + ra, 'pop', { gain: 0.45 });
  }
  // ── 2 · Not really, because computers just follow instructions, ─
  {
    const st = cut(1), re = Wd('really', 1) - st, ins = Wd('instructions', 1) - st, co = Wd('computers', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 720], zoom: 0.1, note: 'robot computer shakes head on "really"; instructions card slides in on "computers", steps light one by one from "instructions"',
      draw(lt, d, t) {
        disc();
        const shake = lt > re && lt < re + 0.7 ? Math.sin(lt * 30) * 0.08 : 0;
        K.robot(300, 820, 0.95, t, { rot: shake });
        const cp = E(seg(lt, co - 0.2, co + 0.2));
        if (cp > 0) K.stepsCard(lerp(1300, 760, cp), 700, 0.92, ['ADD 7', 'TIMES 3', 'SUBTRACT 2', 'REPEAT'], seg(lt, co, co + 0.9), lt > ins ? Math.floor((lt - ins) * 3) % 4 : -1);
        if (lt > re && lt < co + 0.2) K.pill('NOT REALLY', 540, 260, 70, C.red, C.white, E(seg(lt, re, re + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + re, 'boing', { gain: 0.3 }); cue(st + co, 'slide', { dur: 0.4, gain: 0.25 }); cue(st + ins, 'pop', { gain: 0.35 });
  }
  // ── 3 · and the same steps always give the same answer. ─────────
  {
    const st = cut(2), sa = Wd('same', 2) - st, gi = Wd('give', 2) - st, an = Wd('answer', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 700], zoom: 0.1, note: 'two identical machines; 7 drops into both on "same"; both spit out 42 on "give"; = SAME ANSWER pill on "answer"',
      draw(lt, d, t) {
        disc();
        for (const mx of [300, 780]) {
          const sh = clamp(seg(lt, sa + 0.3, gi + 0.1) * 4) * (lt < gi + 0.1 ? 1 : 0);
          K.numberMachine(mx, 640, 0.75, sh, t, 'STEPS');
          const [ix, iy] = K.machineIn(mx, 640, 0.75);
          const u = seg(lt, sa - 0.1, sa + 0.4);
          if (u > 0 && u < 1) K.digitBox(ix, lerp(260, iy + 40, eio(u)), 1, '7');
          const [ox, oy] = K.machineOut(mx, 640, 0.75), o = seg(lt, gi, gi + 0.4);
          if (o > 0) K.numberRow(lerp(ox, mx, eo(o)), lerp(oy, 1060, eo(o)), 0.95, ['42'], 1, C.white);
        }
        if (lt > an) { K.pill('=', 540, 1060, 90, C.yellow, C.ink, E(seg(lt, an, an + 0.2))); K.pill('SAME ANSWER', 540, 250, 66, C.yellow, C.ink, E(seg(lt, an, an + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + sa + 0.3, 'thud', { gain: 0.3 }); cue(st + gi, 'pop', { gain: 0.35 }); cue(st + an, 'pop', { gain: 0.45 });
  }
  // ── 4 · So they fake it, with a formula ─────────────────────────
  {
    const st = cut(3), fa = Wd('fake', 3) - st, fo = Wd('formula', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 700], zoom: 0.14, note: 'robot holds a die, winks; FAKE stamp on "fake"; a formula card types out on "formula"',
      draw(lt, d, t) {
        disc();
        K.robot(540, 900, 0.85, t, { arm: E(seg(lt, 0, 0.35)), eyes: lt > fa ? 'sus' : 'n' });
        const [hx, hy] = [540 + 210 * 0.85, 900 - 230 * 0.85];
        K.dice(hx, hy - 90, 0.6, 3, 0.15);
        if (lt > fa) K.pill('FAKE!', hx - 330, hy - 150, 70, C.red, C.white, E(seg(lt, fa, fa + 0.2)));
        const f0 = Math.min(fo - 0.15, fa + 0.35); if (lt > f0) K.formulaCard(540, 300, 1, '(x × 75 + 74) mod 65537', seg(lt, f0, f0 + 0.6), E(seg(lt, f0, f0 + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + fa, 'slam', { gain: 0.3 }); cue(st + fo, 'sparkle', { dur: 0.5, gain: 0.25 });
  }
  // ── 5 · that scrambles a starting number called a seed. ─────────
  {
    const st = cut(4), sc = Wd('scrambles', 4) - st, nu = Wd('number', 4) - st, se = Wd('seed', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 720], zoom: 0.12, note: 'big formula machine shakes on "scrambles"; seed chip 1234 drops into hopper on "number"; sprout + SEED tag on "seed", numbers tumble out',
      draw(lt, d, t) {
        disc();
        const shake = lt > sc ? 1 : 0;
        K.numberMachine(480, 760, 1, shake, t, 'FORMULA');
        const [ix, iy] = K.machineIn(480, 760, 1);
        const u = seg(lt, nu - 0.2, nu + 0.4);
        if (u < 1) K.seedChip(ix, lerp(150, iy + 10, eio(u)) - 60, 0.9, '1234', 0, lt > se ? E(seg(lt, se, se + 0.3)) : 0);
        if (lt > se) K.pill('SEED', 830, 380, 66, GREEN, C.white, E(seg(lt, se, se + 0.25)));
        if (lt > se) K.numberRow(820, 1080, 0.75, NUMS.slice(0, 3), seg(lt, se, se + 0.8), C.white);
      } });
    cue(st, 'whoosh'); cue(st + sc, 'slide', { dur: 0.8, gain: 0.25 }); cue(st + nu + 0.3, 'thud', { gain: 0.3 }); cue(st + se, 'pop', { gain: 0.4 });
  }
  // ── 6 · Same seed, same random numbers, every single time. ──────
  {
    const st = cut(5), s1 = Wd('seed', 5) - st, ra = Wd('random', 5) - st, ti = Wd('time', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 700], zoom: 0.1, note: 'two runs: seed 1234 → 58 3 91 27 twice, second row on "random"; both rows flash yellow + EVERY TIME on "time"',
      draw(lt, d, t) {
        disc();
        const hit = lt > ti;
        K.seedChip(540, 300, 0.85, '1234', 0, 1);
        K.pill('RUN 1', 160, 560, 44, C.navy, C.white, E(seg(lt, 0, 0.2)));
        K.numberRow(600, 560, 0.8, NUMS, seg(lt, 0.1, s1 + 0.3), hit ? C.yellow : C.white);
        if (lt > ra - 0.1) { K.pill('RUN 2', 160, 820, 44, C.navy, C.white, E(seg(lt, ra - 0.1, ra + 0.1)));
          K.numberRow(600, 820, 0.8, NUMS, seg(lt, ra - 0.1, ra + 0.5), hit ? C.yellow : C.white); }
        if (hit) { K.pill('EVERY TIME', 540, 1080, 70, C.yellow, C.ink, E(seg(lt, ti, ti + 0.25))); K.burst(540, 1080, 2, 1 - seg(lt, ti, ti + 0.5)); }
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop', { gain: 0.3 }); cue(st + ra, 'pop', { gain: 0.3 }); cue(st + ti, 'slam', { gain: 0.35 });
  }
  // ── 7 · So the trick is a seed that nobody can guess, ───────────
  {
    const st = cut(6), tr = Wd('trick', 6) - st, se = Wd('seed', 6) - st, gu = Wd('guess', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 740], zoom: 0.12, note: 'hero squints and thinks "1234?"; seed chip shows ????; red X on the guess on "guess"',
      draw(lt, d, t) {
        K.room();
        K.man({ x: 320, y: 1080, s: 0.8, arm: K.ARM.mouth, eyes: 'n', mouth: 'flat', brow: 0.2 });
        if (lt > tr) K.seedChip(720, 820, 0.9, lt > se ? '????' : '1234', 0, 1);
        if (lt > tr) K.pill('THE TRICK', 720, 640, 56, C.yellow, C.ink, E(seg(lt, tr, tr + 0.25)));
        const bp = E(seg(lt, se + 0.1, se + 0.4));
        if (bp > 0) K.thoughtBubble(420, 330, 0.55 * bp, 330, 560, () => { ctx.fillStyle = C.ink; ctx.font = '900 110px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('1234?', 0, 20); });
        if (lt > gu) K.redX(420, 330, lerp(0.9, 0.45, eo(seg(lt, gu, gu + 0.2))), 1);
      } });
    cue(st, 'whoosh'); cue(st + tr, 'pop', { gain: 0.35 }); cue(st + se + 0.1, 'pop', { gain: 0.3 }); cue(st + gu, 'slam', { gain: 0.35 });
  }
  // ── 8 · like the exact timing of your mouse moves and key presses.
  {
    const st = cut(7), ti = Wd('timing', 7) - st, mo = Wd('mouse', 7) - st, pr = Wd('presses', 7) - st;
    const path = K.wobblyPath(170, 940, 430, 940, 40, 90, 3);
    add({ id: 'S08', at: st, cam: [540, 720], zoom: 0.1, note: 'stopwatch ticking on "timing"; mouse wiggles a trail on "mouse"; keys tap on "presses"; every move drops a digit into the seed chip',
      draw(lt, d, t) {
        disc();
        if (lt > ti - 0.1) K.stopwatch(540, 380, 0.55 * E(seg(lt, ti - 0.1, ti + 0.2)), lt * 6);
        const mp = seg(lt, mo - 0.1, mo + 1.2);
        K.trail(path, mp, C.yellow, 12, true);
        const [mx, my] = K.trailAt(path, mp);
        K.pcMouse(mx, my, 0.55, 0, 120);
        const taps = [pr, pr + 0.22, pr + 0.44];
        const press = {}; [[1, 2], [0, 5], [2, 3]].forEach(([r, c], k) => { press[r + ',' + c] = clamp(1 - Math.abs(lt - taps[k]) / 0.1); });
        K.kbBoard(760, 960, 0.46, { press });
        const digits = '7' + (mp > 0.4 ? '3' : '') + (mp > 0.8 ? '9' : '') + (lt > taps[0] ? '1' : '') + (lt > taps[1] ? '6' : '') + (lt > taps[2] ? '4' : '');
        K.seedChip(540, 640, 0.8, digits, 0, 1);
      } });
    cue(st, 'whoosh'); cue(st + ti, 'tock', { gain: 0.35 }); cue(st + mo, 'slide', { dur: 1.0, gain: 0.2 }); cue(st + pr, 'tock', { gain: 0.3 }); cue(st + pr + 0.22, 'tock', { gain: 0.3 }); cue(st + pr + 0.44, 'tock', { gain: 0.3 });
  }
  // ── 9 · And here's the wild part: ───────────────────────────────
  {
    const st = cut(8), wi = Wd('wild', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 650], zoom: 0.18, note: 'hero close-up, eyes go wide with shock lines on "wild"',
      draw(lt, d, t) {
        K.room();
        const w = lt > wi;
        K.man({ x: 540, y: 1150, s: 1.5, arm: w ? K.ARM.mouth : K.ARM.down, eyes: w ? 'wide' : 'n', mouth: w ? 'o' : 'smile', brow: w ? 1 : 0.3 });
        if (w) { K.shockLines(540, 470, 260, 1); K.pill('WILD!', 840, 330, 70, C.yellow, C.ink, E(seg(lt, wi, wi + 0.2))); }
      } });
    cue(st, 'whoosh'); cue(st + wi, 'boing', { gain: 0.4 });
  }
  // ── 10 · Cloudflare, a huge internet company, ───────────────────
  {
    const st = cut(9), cf = Wd('Cloudflare', 9) - st, in_ = Wd('internet', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 720], zoom: 0.12, note: 'office building rises with CLOUDFLARE label; globe with network lines on "internet"',
      draw(lt, d, t) {
        disc();
        const r = E(seg(lt, cf, cf + 0.4));
        K.providerBuilding(400, lerp(1300, 1060, r), 1.05, t, 0, 'CLOUDFLARE');
        if (lt > in_) {
          const g = E(seg(lt, in_, in_ + 0.3));
          K.globe(810, 520, 1.3 * g, t);
          ctx.save(); ctx.setLineDash([14, 12]); ctx.globalAlpha = clamp(g); line([[560, 640], [700, 560]], C.shirt, 8); ctx.restore();
          K.pill('INTERNET COMPANY', 540, 220, 58, C.yellow, C.ink, g);
        }
      } });
    cue(st, 'whoosh'); cue(st + cf, 'thud', { gain: 0.35 }); cue(st + in_, 'pop', { gain: 0.35 });
  }
  // ── 11 · points a camera at a wall of lava lamps, ───────────────
  {
    const st = cut(10), ca = Wd('camera', 10) - st, wa = Wd('wall', 10) - st, la = Wd('lava', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 700], zoom: 0.14, note: 'camera on a pole on the right sweeps in on "camera"; lamp wall switches on left→right from "wall"; LAVA LAMPS pill on "lava"',
      draw(lt, d, t) {
        disc();
        K.lavaWall(470, 720, 0.95, t, 6, 2, eio(seg(lt, 0.05, la + 0.3)));
        const cp = E(seg(lt, ca - 0.15, ca + 0.25));
        K.cctv(lerp(1250, 960, cp), 300, 0.9, -0.1);
        if (lt > la) K.pill('LAVA LAMPS', 470, 220, 64, C.yellow, C.ink, E(seg(lt, la, la + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ca, 'slide', { dur: 0.4, gain: 0.25 }); cue(st + wa, 'sparkle', { dur: 0.8, gain: 0.25 }); cue(st + la, 'pop', { gain: 0.4 });
  }
  // ── 12 · and turns those wobbly blobs into seeds for encryption. ─
  {
    const st = cut(11), wo = Wd('wobbly', 11) - st, se = Wd('seeds', 11) - st, en = Wd('encryption', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 700], zoom: 0.1, note: 'camera photo of lamps; pixelates into numbers on "wobbly"/"blobs"; numbers squeeze into a seed chip on "seeds"; padlock clicks shut on "encryption"',
      draw(lt, d, t) {
        disc();
        const px = eio(seg(lt, wo + 0.3, wo + 0.8)), num = seg(lt, wo + 0.6, wo + 1.0);
        const shrink = eio(seg(lt, se - 0.2, se + 0.3));
        K.camFrame(540, lerp(470, 380, shrink), lerp(1.2, 0.8, shrink), t * 2, px, num);
        if (lt > se - 0.1) { line([[540, 600], [540, 690]], C.ink, 10); K.seedChip(540, 770, 0.85 * E(seg(lt, se - 0.1, se + 0.2)), '84 217 9 160', 0, 1); }
        if (lt > en - 0.3) {
          const p = E(seg(lt, en - 0.3, en));
          K.padlock(540, 1110, 0.75 * p, 1 - seg(lt, en, en + 0.25));
          if (lt > en + 0.25) K.burst(540, 1110, 1.4, 1 - seg(lt, en + 0.25, en + 0.7));
        }
      } });
    cue(st, 'whoosh'); cue(st + wo + 0.3, 'sparkle', { dur: 0.6, gain: 0.25 }); cue(st + se, 'pop', { gain: 0.35 }); cue(st + en + 0.25, 'thud', { gain: 0.4 });
  }
  // ── 13 · So computers can't make randomness on their own. ───────
  {
    const st = cut(12), ca = Wd("can't", 12) - st, ra = Wd('randomness', 12) - st, ow = Wd('own', 12) - st;
    add({ id: 'S13', at: st, cam: [540, 720], zoom: 0.12, note: 'robot alone on the disc; red X slams on "can\'t"; dice pops on "randomness"; NOT ON ITS OWN pill on "own"',
      draw(lt, d, t) {
        disc();
        K.robot(540, 880, 0.9, t, { eyes: lt > ca ? 'x' : 'n' });
        K.dice(540, 360, 0.65 * E(seg(lt, 0, 0.3)) * (lt > ra ? 1 + 0.15 * Math.sin(seg(lt, ra, ra + 0.3) * Math.PI) : 1), 5, Math.sin(lt * 6) * 0.2);
        if (lt > ca) K.redX(540, 360, lerp(0.8, 0.45, eo(seg(lt, ca, ca + 0.2))), 1);
        if (lt > ow) K.pill('NOT ON ITS OWN', 540, 1130, 62, C.red, C.white, E(seg(lt, ow, ow + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ca, 'slam', { gain: 0.35 }); cue(st + ra, 'pop', { gain: 0.3 }); cue(st + ow, 'pop', { gain: 0.35 });
  }
  // ── 14 · They borrow it from the messy real world. ──────────────
  {
    const st = cut(13), bo = Wd('borrow', 13) - st, me = Wd('messy', 13) - st, wo = Wd('world', 13) - st;
    add({ id: 'S14', at: st, cam: [540, 700], zoom: 0.12, note: 'room; hero holds a lava lamp beside the monitor; die + mouse fly into the screen on "borrow"; hero winks on "world"',
      draw(lt, d, t) {
        K.room();
        const w = lt > wo;
        K.man({ x: 760, y: 1080, s: 0.8, arm: K.ARM.point, armL: K.ARM.down, eyes: w ? 'wink' : 'n', mouth: w ? 'grin' : 'smile', smirk: w, brow: 0.5,
          holding: (x, y) => K.lavaLamp(x, y - 170, 0.9, t, K.LAVA[0], 2) });
        K.monitor(300, 560, 0.48, () => K.numberRow(0, 0, 0.9, ['58', '3', '91'], seg(lt, bo + 0.4, bo + 1.0), C.white), 1);
        const things = [[(x, y, s) => K.dice(x, y, 0.45 * s, 4, lt * 3), 120, 1100], [(x, y, s) => K.pcMouse(x, y, 0.3 * s, 0.4, 0), 380, 1150]];
        things.forEach(([fn, x0, y0], k) => {
          const u = eio(seg(lt, bo + k * 0.15, bo + 0.6 + k * 0.15));
          if (u < 1) fn(lerp(x0, 300, u), lerp(y0, 560, u), 1 - u * 0.8);
        });
        if (lt > me) K.pill('MESSY REAL WORLD', 540, 200, 58, C.yellow, C.ink, E(seg(lt, me, me + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + bo, 'zip', { gain: 0.3 }); cue(st + me, 'pop', { gain: 0.35 }); cue(st + wo, 'sparkle', { dur: 0.5, gain: 0.35 });
  }
  return { shots: S, cues: CUES };
}
