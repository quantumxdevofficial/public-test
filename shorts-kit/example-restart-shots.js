// WHY DOES RESTARTING FIX ALMOST EVERYTHING?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, circle, ell, line, rr } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const E = (v) => (v <= 0 ? 0 : eob(v));
const GREEN = '#5BAE6A';
const disc = (y = 740, r = 520) => { fillAll(C.bg); circle(540, y, r, '#E4DCCB'); };
const dark = () => { ctx.fillStyle = '#10151F'; ctx.fillRect(-166, -350, 332, 700); };
const MC = K.MEM_COLS;
// which app owns each memory block (order they get filled)
const OWN = [0, 0, 1, 1, 2, 2, 0, 1, 2, 3, 3, 0, 1, 2, 3, 2, 2, 3];
const LEAKY = 2;   // the orange app forgets to give its memory back

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // ── 1 · Why does turning it off and on again fix almost everything? ──
  {
    const st = cut(0), of = Wd('off', 0) - st, on = Wd('on', 0) - st, ev = Wd('everything', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 700], zoom: 0.12, note: 'frozen phone (frost + spinner, FROZEN pill); power button presses + screen goes dark on "off"; restart arrow + home screen on "on"; FIXES EVERYTHING? pill on "everything"',
      draw(lt, d, t) {
        disc();
        const off = lt > of && lt < on + 0.1, back = lt > on + 0.1;
        K.phone(400, 720, 1.15 * E(seg(lt, 0, 0.3)), () => {
          if (off) return dark();
          K.homeScreen();
          if (!back) { K.frost(1); K.spinner(0, 0, 0.9, t); }
        });
        K.powerButton(840, 470, 0.62 * E(seg(lt, of - 0.3, of)), off ? 0 : 1, lt > of && lt < of + 0.15 ? 1 : 0);
        if (back) { K.restartArrow(840, 470, 0.62, eo(seg(lt, on + 0.1, on + 0.5)), lt); K.burst(400, 720, 2, 1 - seg(lt, on + 0.1, on + 0.7)); }
        if (lt < of) K.pill('FROZEN', 540, 205, 80, C.red, C.white, E(seg(lt, 0.2, 0.45)));
        if (lt > ev) K.pill('FIXES EVERYTHING?', 540, 205, 70, C.yellow, C.ink, E(seg(lt, ev, ev + 0.25)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.35 }); cue(st + of, 'thud', { gain: 0.45 }); cue(st + on + 0.1, 'sparkle', { dur: 0.5, gain: 0.35 }); cue(st + ev, 'pop', { gain: 0.4 });
  }
  // ── 2 · Well, while your phone runs, every app grabs some memory ─────
  {
    const st = cut(1), ph = Wd('phone', 1) - st, ap = Wd('app', 1) - st, me = Wd('memory', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 740], zoom: 0.1, note: 'four app tiles pop in a row on "phone"; memory chip below fills with blocks in each app\'s colour from "app"; MEMORY (RAM) pill on "memory"',
      draw(lt) {
        disc(760);
        for (let k = 0; k < 4; k++) {
          const p = E(seg(lt, 0.1 + k * 0.12, 0.4 + k * 0.12)), bob = lt > ap ? Math.sin(lt * 6 + k) * 8 : 0;
          K.appTile(240 + k * 200, 330 + bob, 1.6 * p, MC[k]);
        }
        const fill = (lt - (ap + 0.2)) / 0.12;
        K.memGrid(540, 840, 1, (i) => (i < OWN.length && fill > i ? { col: MC[OWN[i]], a: E(clamp(fill - i)) } : null), 6, 4, E(seg(lt, 0, 0.3)));
        if (lt > me) K.pill('MEMORY (RAM)', 540, 1190, 70, C.yellow, C.ink, E(seg(lt, me, me + 0.25)));
      } });
    cue(st, 'whoosh'); for (let k = 0; k < 4; k++) cue(st + 0.1 + k * 0.12, 'pop', { gain: 0.25 }); for (let i = 0; i < 18; i += 3) cue(st + ap + 0.2 + i * 0.12, 'tock', { gain: 0.12 }); cue(st + me, 'pop', { gain: 0.4 });
  }
  // ── 3 · and some apps forget to give it back ─────────────────────────
  {
    const st = cut(2), fo = Wd('forget', 2) - st, ba = Wd('back', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 740], zoom: 0.1, note: 'apps close: tiles shrink away and their blocks empty; orange app\'s blocks STAY and flash red on "forget" (red ?); NOT GIVEN BACK pill on "back"',
      draw(lt) {
        disc(760);
        for (let k = 0; k < 4; k++) {
          const g = 1 - eio(seg(lt, 0.15 + k * 0.1, 0.4 + k * 0.1));
          if (g > 0) K.appTile(240 + k * 200, 330, 1.6 * g, MC[k]);
        }
        K.memGrid(540, 840, 1, (i) => {
          if (i >= OWN.length) return null;
          const o = OWN[i];
          if (o !== LEAKY) { const a = 1 - eio(seg(lt, 0.25 + o * 0.1, 0.5 + o * 0.1)); return a > 0 ? { col: MC[o], a } : null; }
          return { col: MC[o], a: 1, leak: lt > fo ? 0.6 + 0.4 * Math.sin(lt * 12) : 0 };
        });
        if (lt > fo) bigText('?', 540, 380, 200, C.red, 0.15, E(seg(lt, fo, fo + 0.3)));
        if (lt > ba) K.pill('NOT GIVEN BACK', 540, 1190, 68, C.red, C.white, E(seg(lt, ba, ba + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'zip', { gain: 0.3 }); cue(st + fo, 'boing', { gain: 0.35 }); cue(st + ba, 'pop', { gain: 0.4 });
  }
  // ── 4 · That's called a memory leak. ─────────────────────────────────
  {
    const st = cut(3), me = Wd('memory', 3) - st;
    const order = [0, 1, 6, 7, 18, 19, 20, 21, 22, 23, 3, 10, 11, 9, 12, 14, 17];
    add({ id: 'S04', at: st, cam: [540, 700], zoom: 0.08, note: 'leaked blocks spread red across the chip, red drips fall below it; RAM meter climbs into red; MEMORY LEAK pill on "memory"',
      draw(lt) {
        disc(720);
        const grow = lt * 9;
        K.memGrid(540, 600, 0.95, (i) => {
          if (i < OWN.length && OWN[i] === LEAKY) return { col: MC[LEAKY], a: 1, leak: 1 };
          const k = order.indexOf(i);
          if (k < 0 || grow < k) return null;
          return { col: C.red, a: E(clamp(grow - k)) };
        });
        for (let k = 0; k < 6; k++) K.drip(300 + k * 96, 880, 0.9, ((lt * 0.9 + k * 0.37) % 1.3));
        K.memMeter(540, 1170, 1, lerp(0.55, 0.97, eio(seg(lt, 0.1, 1.3))), 'RAM');
        if (lt > me) K.pill('MEMORY LEAK', 540, 205, 84, C.red, C.white, E(seg(lt, me, me + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'bubbles', { dur: 1.2, gain: 0.2 }); cue(st + me, 'alarm', { dur: 0.6, gain: 0.25 });
  }
  // ── 5 · Little glitches pile up too, like a task stuck waiting forever ─
  {
    const st = cut(4), gl = Wd('glitches', 4) - st, up = Wd('up', 4) - st, ta = Wd('task', 4) - st, fo = Wd('forever', 4) - st;
    const spots = [[200, 320, -0.4], [880, 300, 0.5], [170, 1060, 0.3], [910, 1070, -0.6], [540, 240, 0.1], [150, 480, 0.9]];
    add({ id: 'S05', at: st, cam: [540, 700], zoom: 0.1, note: 'red glitch bugs pop around from "glitches", more on "up"; stuck task card centre with spinning hourglass on "task"; bar turns red + STUCK FOREVER pill on "forever"',
      draw(lt, d, t) {
        disc();
        spots.forEach(([x, y, r], k) => {
          const at = k < 2 ? gl + k * 0.15 : up + (k - 2) * 0.15;
          if (lt > at) K.beetle(x + Math.sin(lt * 5 + k) * 10, y, 0.55 * E(seg(lt, at, at + 0.25)), t, r, C.red);
        });
        K.taskCard(560, 760, 1.2 * E(seg(lt, 0.1, 0.4)) * (lt > ta && lt < ta + 0.3 ? 1 + 0.08 * Math.sin(seg(lt, ta, ta + 0.3) * Math.PI) : 1), 'Sync photos', 0.42, lt, lt > fo ? 1 : 0);
        if (lt > fo) K.pill('STUCK FOREVER', 540, 1170, 70, C.red, C.white, E(seg(lt, fo, fo + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + gl, 'pop', { gain: 0.3 }); cue(st + gl + 0.15, 'pop', { gain: 0.3 }); for (let k = 0; k < 4; k++) cue(st + up + k * 0.15, 'pop', { gain: 0.22 }); cue(st + 0.1, 'pop', { gain: 0.35 }); cue(st + ta, 'pop', { gain: 0.35 }); cue(st + fo, 'alarm', { dur: 0.6, gain: 0.25 });
  }
  // ── 6 · until everything feels slow, or just freezes ─────────────────
  {
    const st = cut(5), sl = Wd('slow', 5) - st, fr = Wd('freezes', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 720], zoom: 0.12, note: 'phone big with a spinner; snail crawls in on "slow" (SLOW pill); screen frosts over on "freezes" (FROZEN pill red)',
      draw(lt, d, t) {
        disc();
        const fz = eio(seg(lt, fr, fr + 0.35));
        K.phone(540, 640, 1.2, () => { K.homeScreen(); K.spinner(0, 0, 0.9, lt > fr + 0.2 ? st + fr : t); K.frost(fz); });
        if (lt > sl - 0.2) K.snail(lerp(1250, 840, eo(seg(lt, sl - 0.2, sl + 1.2))), 1200, 0.75, lt);
        if (lt > sl && lt < fr) K.pill('SLOW…', 540, 205, 84, C.yellow, C.ink, E(seg(lt, sl, sl + 0.25)));
        if (lt > fr) K.pill('FROZEN', 540, 205, 84, C.red, C.white, E(seg(lt, fr, fr + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + sl, 'slide', { dur: 0.8, gain: 0.2 }); cue(st + fr, 'sparkle', { dur: 0.5, gain: 0.3 }); cue(st + fr + 0.3, 'thud', { gain: 0.4 });
  }
  // ── 7 · A restart wipes the memory completely clean ──────────────────
  {
    const st = cut(6), re = Wd('restart', 6) - st, wi = Wd('wipes', 6) - st, cl = Wd('clean', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 720], zoom: 0.1, note: 'power button pops + presses on "restart", green restart arrow; full red chip wiped left→right by a white sweep from "wipes"; CLEAN pill + sparkles on "clean"',
      draw(lt) {
        disc();
        K.powerButton(540, 300, 0.7 * E(seg(lt, re - 0.25, re)), 1, lt > re && lt < re + 0.15 ? 1 : 0);
        if (lt > re + 0.15) K.restartArrow(540, 300, 0.7, eo(seg(lt, re + 0.15, re + 0.5)), lt);
        const sw = eio(seg(lt, wi, cl)), sx = lerp(170, 920, sw);
        K.memGrid(540, 820, 1, (i) => {
          const cx = 540 - 324 + (i % 6) * 108 + 54;
          if (cx < sx) return null;
          return { col: i % 3 ? C.red : MC[LEAKY], a: 1 };
        });
        if (sw > 0 && sw < 1) { ctx.save(); ctx.globalAlpha = 0.85; rr(sx - 22, 560, 44, 510, 22); ctx.fillStyle = C.white; ctx.fill(); ctx.restore(); }
        if (lt > cl) { for (let k = 0; k < 5; k++) K.sparkleStar(240 + k * 150, 700 + (k % 2) * 220, 0.6, 1 - seg(lt, cl + k * 0.05, cl + 0.9)); K.pill('CLEAN ✓', 540, 1190, 84, GREEN, C.white, E(seg(lt, cl, cl + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + re, 'thud', { gain: 0.45 }); cue(st + wi, 'slide', { dur: 0.8, gain: 0.3 }); cue(st + cl, 'sparkle', { dur: 0.6, gain: 0.45 });
  }
  // ── 8 · so every app starts fresh from a known good state ────────────
  {
    const st = cut(7), ap = Wd('app', 7) - st, fr = Wd('fresh', 7) - st, kn = Wd('known', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 740], zoom: 0.1, note: 'clean chip; app tiles pop back in on "app" and each takes a tidy row of blocks; FRESH START pill on "fresh"; green ✓ badge on "known"',
      draw(lt) {
        disc(760);
        for (let k = 0; k < 4; k++) K.appTile(240 + k * 200, 330, 1.6 * E(seg(lt, ap + k * 0.1, ap + k * 0.1 + 0.3)), MC[k]);
        const fill = (lt - (ap + 0.3)) / 0.06;
        K.memGrid(540, 840, 1, (i) => { const r = Math.floor(i / 6), c = i % 6, n = r * 3 + c; return c < 3 && fill > n ? { col: MC[r], a: E(clamp(fill - n)) } : null; });
        if (lt > fr) K.pill('FRESH START', 540, 1190, 76, GREEN, C.white, E(seg(lt, fr, fr + 0.25)));
        if (lt > kn) { const p = E(seg(lt, kn, kn + 0.3)); circle(750, 820, 120 * p, C.ink); circle(750, 820, 106 * p, GREEN); if (p > 0.3) line([[700, 825], [738, 865], [810, 780]], C.white, 26 * p); }
      } });
    cue(st, 'whoosh'); for (let k = 0; k < 4; k++) cue(st + ap + k * 0.1, 'pop', { gain: 0.25 }); cue(st + fr, 'pop', { gain: 0.4 }); cue(st + kn, 'sparkle', { dur: 0.5, gain: 0.4 });
  }
  // ── 9a · The twist? In twenty fifteen, Boeing's seven eighty-seven ───
  {
    const st = cut(8), tw = Wd('twist', 8) - st, tf = Wd('twenty', 8) - st, bo = Wd("Boeing's", 8) - st, ha = Wd('had', 8) - 0.08;
    add({ id: 'S09', at: st, cam: [540, 700], zoom: 0.1, note: 'THE TWIST red pill; 2015 pill on "twenty"; jet flies in on "Boeing\'s" with BOEING 787 pill',
      draw(lt, d, t) {
        fillAll(C.sky); K.hills(1260, lt * 40);
        K.jetSide(lerp(1500, 540, eo(seg(lt, 0.05, 1.0))), 720 + Math.sin(lt * 2) * 10, 1.15, t);
        if (lt > tw && lt < tf) K.pill('THE TWIST', 540, 215, 90, C.red, C.white, E(seg(lt, tw, tw + 0.25)));
        if (lt > tf) K.pill('2015', 540, 215, 96, C.ink, C.white, E(seg(lt, tf, tf + 0.25)));
        if (lt > bo) K.pill('BOEING 787', 540, 1170, 80, C.yellow, C.ink, E(seg(lt, bo + 0.1, bo + 0.35)));
      } });
    cue(st, 'whoosh'); cue(st + tw, 'boing', { gain: 0.35 }); cue(st + tf, 'pop', { gain: 0.4 }); cue(st + 0.05, 'zip', { gain: 0.35 }); cue(st + bo, 'pop', { gain: 0.35 });
    // ── 9b · had to be switched off regularly ──────────────────────────
    const st2 = ha, sw = Wd('switched', 8) - st2, rg = Wd('regularly', 8) - st2;
    add({ id: 'S10', at: st2, cam: [540, 760], zoom: 0.1, note: 'jet parked on the tarmac; power button above turns red + scene dims on "switched"; yellow restart arrow loops + REGULARLY pill on "regularly"',
      draw(lt, d, t) {
        fillAll(C.sky); ctx.fillStyle = '#B9BFC9'; ctx.fillRect(-300, 960, W + 600, 1300);
        for (let k = 0; k < 6; k++) { rr(k * 220 - 60, 1060, 120, 16, 8); ctx.fillStyle = C.white; ctx.fill(); }
        K.jetSide(540, 880, 1.15, t);
        const off = lt > sw ? 1 : 0;
        if (off) { ctx.save(); ctx.globalAlpha = 0.25 * eo(seg(lt, sw, sw + 0.3)); ctx.fillStyle = C.navy; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
        K.powerButton(540, 440, 0.7 * E(seg(lt, 0, 0.3)), off ? 0 : 1, lt > sw && lt < sw + 0.15 ? 1 : 0);
        if (lt > rg) { K.restartArrow(540, 440, 0.72, 1, lt, C.yellow); K.pill('REGULARLY', 540, 1190, 80, C.yellow, C.ink, E(seg(lt, rg, rg + 0.25))); }
        if (lt > sw) K.pill('SWITCHED OFF', 540, 205, 80, C.red, C.white, E(seg(lt, sw, sw + 0.25)));
      } });
    cue(st2, 'whoosh'); cue(st2 + sw, 'thud', { gain: 0.5 }); cue(st2 + rg, 'pop', { gain: 0.4 });
  }
  // ── 10 · because after two hundred and forty-eight days left on ───────
  {
    const st = cut(9), af = Wd('after', 9) - st, da = Wd('days', 9) - st, on = Wd('left', 9) - st;
    add({ id: 'S11', at: st, cam: [540, 720], zoom: 0.12, note: 'calendar drops on "after" and counts 1→248 until "days"; LEFT ON pill on "left"',
      draw(lt) {
        disc();
        const n = Math.round(lerp(1, 248, eio(seg(lt, af, da))));
        K.calendar(540, lerp(-500, 660, eob(seg(lt, af - 0.35, af + 0.1))), 0.95, String(n), 'DAYS', lt > da ? 0 : Math.sin(lt * 30) * 0.02);
        if (lt > da) K.burst(540, 660, 2.6, 1 - seg(lt, da, da + 0.6));
        if (lt > on) K.pill('LEFT ON', 540, 1190, 84, C.yellow, C.ink, E(seg(lt, on, on + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + af, 'thud', { gain: 0.4 }); for (let k = 0; k < 10; k++) cue(st + lerp(af, da, k / 10), 'tock', { gain: 0.12 }); cue(st + da, 'slam', { gain: 0.4 }); cue(st + on, 'pop', { gain: 0.35 });
  }
  // ── 11 · a counter inside overflowed and could shut down every generator ─
  {
    const st = cut(10), co = Wd('counter', 10) - st, ov = Wd('overflowed', 10) - st, sh = Wd('shut', 10) - st, ge = Wd('generator', 10) - st;
    add({ id: 'S12', at: st, cam: [540, 700], zoom: 0.1, note: 'counter box spins up digits from "counter"; on "overflowed" it flips to red OVERFLOW + shake + warning; four generators go dark one by one from "shut"; ALL POWER OFF pill on "generator"',
      draw(lt) {
        disc();
        const over = lt > ov + 0.2;
        const v = String(Math.floor(lerp(2147400000, 2147483647, clamp((lt - co) / (ov + 0.2 - co)))));
        const sk = over && lt < ov + 0.8 ? Math.sin(lt * 60) * 10 : 0;
        K.overflowCounter(540 + sk, 430, 1.05 * E(seg(lt, co - 0.3, co)), over ? 'OVERFLOW' : lt > co ? v.slice(-7) : '0000000', over ? 1 : 0);
        for (let k = 0; k < 4; k++) K.generator(195 + k * 230, 880, 0.82, lt > sh + k * 0.18 ? 0 : 1);
        if (over) K.warning(910, 220, 0.55 * E(seg(lt, ov + 0.2, ov + 0.45)));
        if (lt > ge) K.pill('ALL POWER OFF', 540, 1170, 74, C.red, C.white, E(seg(lt, ge, ge + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + co, 'slide', { dur: Math.max(0.3, ov - co), gain: 0.2 }); cue(st + ov + 0.2, 'slam', { gain: 0.5 }); for (let k = 0; k < 4; k++) cue(st + sh + k * 0.18, 'thud', { gain: 0.3 }); cue(st + ge, 'alarm', { dur: 0.7, gain: 0.25 });
  }
  // ── 12 · So if a jet needs a restart, your phone does too. ────────────
  {
    const st = cut(11), je = Wd('jet', 11) - st, re = Wd('restart', 11) - st, ph = Wd('phone', 11) - st, to = Wd('too', 11) - st;
    add({ id: 'S13', at: st, cam: [540, 720], zoom: 0.14, note: 'jet top on "jet" with green restart arrow on "restart"; phone pops below on "phone", its own restart arrow + burst on "too"; RESTART IT pill',
      draw(lt, d, t) {
        disc();
        K.jetSide(470, 420, 0.75 * E(seg(lt, je - 0.25, je + 0.05)), t);
        if (lt > re) K.restartArrow(880, 330, 0.42, eo(seg(lt, re, re + 0.4)), lt);
        K.phone(540, 900, 0.62 * E(seg(lt, ph - 0.2, ph + 0.1)), K.homeScreen);
        if (lt > to) { K.restartArrow(820, 900, 0.5, eo(seg(lt, to, to + 0.35)), lt); K.burst(540, 900, 2.2, 1 - seg(lt, to, to + 0.6)); K.pill('RESTART IT', 540, 205, 84, C.yellow, C.ink, E(seg(lt, to, to + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + je - 0.2, 'zip', { gain: 0.3 }); cue(st + re, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(st + ph - 0.15, 'pop', { gain: 0.35 }); cue(st + to, 'sparkle', { dur: 0.6, gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
