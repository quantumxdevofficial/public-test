// HOW DOES YOUR PHONE KNOW ITS BATTERY PERCENTAGE?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, circle, ell, line, rr } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const E = (v) => (v <= 0 ? 0 : eob(v));
const disc = () => { fillAll(C.bg); circle(540, 740, 520, '#E4DCCB'); };
const G = K.FC.green;
const BAT = [330, 780], CHIP = [790, 780];      // fuel gauge layout (lines 2-3)
const WIRE_A = [BAT[0] + 130, BAT[1]], WIRE_B = [CHIP[0] - 120, CHIP[1]];

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // ── 1 · How does your phone know it has forty two percent left? ──
  {
    const st = cut(0), kn = Wd('know', 0) - st, fo = Wd('forty', 0) - st, le = Wd('left', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 700], zoom: 0.14, note: 'phone pops in showing 42%; question marks pop on "know"; burst on "forty"; HOW DOES IT KNOW? pill on "left"',
      draw(lt, d, t) {
        disc();
        K.phone(540, 700, E(seg(lt, 0, 0.35)), () => K.batteryScreen(0.42, false));
        if (lt > kn) { K.qMark(190, 520, E(seg(lt, kn, kn + 0.25)), t, 1); K.qMark(890, 470, E(seg(lt, kn + 0.12, kn + 0.37)), t + 0.6, 1); }
        if (lt > fo) K.burst(860, 330, 1.3, 1 - seg(lt, fo + 0.2, fo + 0.8));
        if (lt > le) K.pill('HOW DOES IT KNOW?', 540, 220, 58, C.yellow, C.ink, E(seg(lt, le, le + 0.25)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.3 }); cue(st + kn, 'boing', { gain: 0.25 }); cue(st + fo, 'sparkle', { dur: 0.5, gain: 0.25 }); cue(st + le, 'pop', { gain: 0.35 });
  }
  // ── 2 · Well, it can't actually see inside the battery. ──
  {
    const st = cut(1), ca = Wd('can', 1) - st, se = Wd('see', 1) - st, ba = Wd('battery', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 700], zoom: 0.1, note: 'big battery (no %), an eye pops on "can\'t", red slash on "see"; CAN\'T LOOK INSIDE pill on "battery"',
      draw(lt, d, t) {
        disc();
        K.bigBattery(540, 830, 0.95, 0.42, { pct: false });
        if (lt > ca - 0.1) K.blindEye(540, 330, 0.9 * E(seg(lt, ca - 0.1, ca + 0.2)), eo(seg(lt, se, se + 0.25)));
        if (lt > ba) K.pill("CAN'T LOOK INSIDE", 540, 1170, 54, C.red, C.white, E(seg(lt, ba, ba + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ca, 'pop', { gain: 0.3 }); cue(st + se, 'slam', { gain: 0.3 }); cue(st + ba, 'pop', { gain: 0.3 });
  }
  // ── 3 · A tiny fuel gauge chip ──
  {
    const st = cut(2), fu = Wd('fuel', 2) - st, chp = Wd('chip', 2) - st;
    add({ id: 'S03', at: st, cam: [560, 760], zoom: 0.14, note: 'x-ray inside the phone: battery left, wire draws; chip pops on "fuel", glows + FUEL GAUGE tag on "chip"',
      draw(lt, d, t) {
        K.xray(t);
        K.bigBattery(BAT[0], BAT[1], 0.8, 0.42, { pct: false });
        const wp = eio(seg(lt, 0, fu));
        K.gaugeWire(WIRE_A, [lerp(WIRE_A[0], WIRE_B[0], wp), WIRE_B[1]], t, 22);
        if (lt > fu - 0.1) K.accelChip(CHIP[0], CHIP[1], E(seg(lt, fu - 0.1, fu + 0.2)), lt > chp ? 0.6 + 0.4 * Math.sin(lt * 8) : 0, 'GAUGE');
        if (lt > chp) K.tag('FUEL GAUGE CHIP', 640, 300, CHIP[0], CHIP[1] - 130, 56, E(seg(lt, chp, chp + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + fu, 'pop', { gain: 0.35 }); cue(st + chp, 'sparkle', { dur: 0.5, gain: 0.3 });
  }
  // ── 4 · counts every bit of charge going in and out, ──
  {
    const st = cut(3), co = Wd('counts', 3) - st, i_ = Wd('in', 3) - st, ou = Wd('out', 3) - st;
    add({ id: 'S04', at: st, cam: [560, 720], zoom: 0.1, note: 'battery + chip + wire; counter on "counts"; yellow dots run INTO the battery on "in" (counter up), cyan dots run OUT on "out" (counter down)',
      draw(lt, d, t) {
        disc();
        const inA = seg(lt, i_ - 0.1, i_ + 0.1) * (1 - seg(lt, ou - 0.15, ou)), outA = seg(lt, ou - 0.05, ou + 0.15);
        K.bigBattery(BAT[0], BAT[1], 0.8, lerp(0.42, 0.47, seg(lt, i_, ou)) - 0.04 * seg(lt, ou, d), { pct: false });
        K.gaugeWire(WIRE_A, WIRE_B, t, 22, inA, C.yellow, -1);
        K.gaugeWire(WIRE_A, WIRE_B, t + 0.15, 22, outA, C.cyan, 1);
        K.accelChip(CHIP[0], CHIP[1], 1, 0.4, 'GAUGE');
        const v = Math.round(1680 + 60 * seg(lt, i_, ou) - 50 * seg(lt, ou, d));
        if (lt > co - 0.1) K.wideCounter(540, 360, 0.85 * E(seg(lt, co - 0.1, co + 0.2)), v + ' mAh', 'CHARGE COUNTED');
        if (lt > i_) K.pill('IN', 470, 1110, 56, C.yellow, C.ink, E(seg(lt, i_, i_ + 0.2)));
        if (lt > ou) K.pill('OUT', 650, 1110, 56, C.cyan, C.ink, E(seg(lt, ou, ou + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + co, 'pop', { gain: 0.3 }); cue(st + i_, 'slide', { dur: 0.4, gain: 0.2 }); cue(st + ou, 'slide', { dur: 0.4, gain: 0.2 });
  }
  // ── 5 · and it also checks the voltage. ──
  {
    const st = cut(4), ch = Wd('checks', 4) - st, vo = Wd('voltage', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 720], zoom: 0.1, note: 'chip small on top; voltage meter pops on "checks", needle swings up; VOLTAGE pill on "voltage"',
      draw(lt, d, t) {
        disc();
        K.accelChip(540, 330, 0.75, 0.4, 'GAUGE');
        if (lt > ch - 0.1) K.meter(540, 820, 1.25 * E(seg(lt, ch - 0.1, ch + 0.2)), lerp(0.1, 0.62, eob(seg(lt, ch, ch + 0.6))), 1);
        if (lt > vo) K.pill('VOLTAGE', 540, 1150, 60, C.ink, C.white, E(seg(lt, vo, vo + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ch, 'pop', { gain: 0.3 }); cue(st + ch + 0.1, 'slide', { dur: 0.4, gain: 0.2 }); cue(st + vo, 'pop', { gain: 0.3 });
  }
  // ── 6 · But voltage is tricky. ──
  {
    const st = cut(5), tr = Wd('tricky', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 760], zoom: 0.16, note: 'meter close-up, needle wobbles nervously; question mark + TRICKY pill on "tricky"',
      draw(lt, d, t) {
        disc();
        const v = 0.55 + 0.18 * Math.sin(lt * 9) * (0.4 + seg(lt, tr - 0.3, tr));
        K.meter(540, 780, 1.45, v, 0);
        if (lt > tr) { K.qMark(880, 420, E(seg(lt, tr, tr + 0.25)), t, 1); K.pill('TRICKY', 540, 1150, 64, C.red, C.white, E(seg(lt, tr, tr + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + tr, 'boing', { gain: 0.3 });
  }
  // ── 7 · It dips when you game or film, ──
  {
    const st = cut(6), di = Wd('dips', 6) - st, ga = Wd('game', 6) - st, fi = Wd('film', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 720], zoom: 0.1, note: 'phone left playing a game, meter right; needle dips on "dips"; DIPS pill; gamepad on "game"; retro camera flashes on "film"',
      draw(lt, d, t) {
        disc();
        K.phone(290, 700, 0.7, () => K.gameScreen(t));
        const v = lerp(0.62, 0.18, eo(seg(lt, di - 0.1, di + 0.3))) + 0.03 * Math.sin(lt * 14) * seg(lt, di, di + 0.3);
        K.meter(790, 640, 0.8, v, 0);
        if (lt > di) K.pill('DIPS', 790, 920, 56, C.red, C.white, E(seg(lt, di, di + 0.25)));
        if (lt > ga) K.gamepad(290, 1130, 0.42 * E(seg(lt, ga, ga + 0.25)), -0.1, t);
        if (lt > fi) K.retroCamera(790, 1130, 0.42 * E(seg(lt, fi, fi + 0.25)), 1 - seg(lt, fi + 0.1, fi + 0.5), 0.08);
      } });
    cue(st, 'whoosh'); cue(st + di, 'slide', { dur: 0.3, gain: 0.25 }); cue(st + ga, 'pop', { gain: 0.3 }); cue(st + fi, 'pop', { gain: 0.3 });
  }
  // ── 8 · and bounces back when the phone rests. ──
  {
    const st = cut(7), bo = Wd('bounces', 7) - st, re = Wd('rests', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 720], zoom: 0.1, note: 'phone screen dark (resting) with zzz; needle springs back up on "bounces"; RESTING pill on "rests"',
      draw(lt, d, t) {
        disc();
        K.phone(290, 700, 0.7, () => K.offScreen(0.25));
        if (lt > re - 0.2) K.zzz(400, 300, 2, t, seg(lt, re - 0.2, re + 0.2));
        const v = lerp(0.18, 0.62, eob(seg(lt, bo, bo + 0.6)));
        K.meter(790, 640, 0.8, v, 0);
        if (lt > bo) K.pill('BOUNCES BACK', 790, 920, 48, G, C.white, E(seg(lt, bo, bo + 0.25)));
        if (lt > re) K.pill('RESTING', 290, 1150, 52, C.ink, C.white, E(seg(lt, re, re + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + bo, 'boing', { gain: 0.3 }); cue(st + re, 'pop', { gain: 0.25 });
  }
  // ── 9 · That's why it can suddenly drop from fifteen to three, ──
  {
    const st = cut(8), su = Wd('suddenly', 8) - st, dr = Wd('drop', 8) - st, th = Wd('three', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 700], zoom: 0.14, note: 'phone at 15%; shakes on "suddenly"; arrow down on "drop"; % plunges to 3% on "three"; 15% → 3% pill',
      draw(lt, d, t) {
        disc();
        const sh = lt > su && lt < th + 0.3 ? Math.sin(lt * 40) * 8 : 0;
        const lv = lt < th - 0.1 ? 0.15 : lerp(0.15, 0.03, eo(seg(lt, th - 0.1, th + 0.15)));
        K.phone(540 + sh, 700, 1.0, () => K.batteryScreen(lv, false));
        if (lt > dr) K.arrow(900, 560, 260, Math.PI / 2, seg(lt, dr, dr + 0.2));
        if (lt > th) K.pill('15% → 3%', 540, 1160, 62, C.red, C.white, E(seg(lt, th, th + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + su, 'alarm', { dur: 0.6, gain: 0.15 }); cue(st + th, 'slam', { gain: 0.3 });
  }
  // ── 10 · the chip just fixed its guess. ──
  {
    const st = cut(9), fx = Wd('fixed', 9) - st, gu = Wd('guess', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 720], zoom: 0.12, note: 'big gauge chip glowing; bubble OOPS, REALLY 3% on "fixed"; green check + GUESS FIXED pill on "guess"',
      draw(lt, d, t) {
        disc();
        K.accelChip(540, 780, 1.6, 0.5 + 0.3 * Math.sin(lt * 6), 'GAUGE');
        if (lt > fx - 0.05) K.bubble(540, 330, 0.85, 'OOPS, REALLY 3%', E(seg(lt, fx - 0.05, fx + 0.2)), -1);
        if (lt > gu) { K.checkBadge(850, 1060, 0.9, E(seg(lt, gu, gu + 0.25))); K.pill('GUESS FIXED', 470, 1160, 56, G, C.white, E(seg(lt, gu, gu + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + fx, 'pop', { gain: 0.35 }); cue(st + gu, 'sparkle', { dur: 0.4, gain: 0.3 });
  }
  // ── 11 · Here's the twist. ──
  {
    const st = cut(10), tw = Wd('twist', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 720], zoom: 0.2, note: 'empty battery spins in on a burst; THE TWIST pill on "twist"',
      draw(lt, d, t) {
        disc();
        const p = eob(seg(lt, 0, 0.45));
        K.burst(540, 760, 2.2, 0.6);
        ctx.save(); ctx.translate(540, 780); ctx.rotate(lerp(-1.2, -0.12, p)); K.bigBattery(0, 0, 0.9 * p, 0.0); ctx.restore();
        if (lt > tw) K.pill('THE TWIST', 540, 240, 72, C.yellow, C.ink, E(seg(lt, tw, tw + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'boing', { gain: 0.3 }); cue(st + tw, 'pop', { gain: 0.35 });
  }
  // ── 12 · Zero percent isn't really empty. ──
  {
    const st = cut(11), ze = Wd('zero', 11) - st, em = Wd('empty', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 700], zoom: 0.12, note: 'phone at 0%; EMPTY? pill on "zero"; red X slams over EMPTY on "empty"',
      draw(lt, d, t) {
        disc();
        K.phone(540, 680, 0.95, () => K.batteryScreen(0, false));
        if (lt > ze) K.pill('EMPTY?', 540, 1160, 66, C.ink, C.white, E(seg(lt, ze, ze + 0.25)));
        if (lt > em) K.redX(540, 1160, lerp(0.7, 0.32, eo(seg(lt, em, em + 0.2))), 1);
      } });
    cue(st, 'whoosh'); cue(st + ze, 'pop', { gain: 0.3 }); cue(st + em, 'slam', { gain: 0.35 });
  }
  // ── 13 · Your phone shuts down with a little charge left, ──
  {
    const st = cut(12), sh = Wd('shuts', 12) - st, li = Wd('little', 12) - st;
    add({ id: 'S13', at: st, cam: [560, 720], zoom: 0.1, note: 'phone at 0% goes dark on "shuts"; battery beside it keeps a small yellow reserve that glows; HIDDEN RESERVE tag on "little"',
      draw(lt, d, t) {
        disc();
        K.phone(290, 680, 0.7, () => (lt < sh ? K.batteryScreen(0, false) : K.offScreen(seg(lt, sh, sh + 0.3) * 0.5)));
        const g = lt > li ? 0.5 + 0.5 * Math.sin(lt * 7) : 0;
        if (g > 0) circle(780, 900, 150, `rgba(255,212,59,${0.25 * g})`);
        K.bigBattery(780, 720, 0.8, 0.08, { pct: false, col: C.yellow });
        if (lt > li) K.tag('HIDDEN RESERVE', 640, 1170, 780, 920, 52, E(seg(lt, li, li + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + sh, 'thud', { gain: 0.3 }); cue(st + li, 'sparkle', { dur: 0.5, gain: 0.3 });
  }
  // ── 14 · because draining it fully would hurt the battery. ──
  {
    const st = cut(13), dr = Wd('draining', 13) - st, hu = Wd('hurt', 13) - st, ba = Wd('battery', 13) - st;
    add({ id: 'S14', at: st, cam: [540, 720], zoom: 0.12, note: 'reserve drains to nothing from "draining"; warning pops + battery shakes on "hurt"; DRAINED = DAMAGED pill on "battery"',
      draw(lt, d, t) {
        disc();
        const lv = lerp(0.08, 0, eio(seg(lt, dr, hu)));
        const sh = lt > hu ? Math.sin(lt * 36) * 7 * (1 - seg(lt, hu + 0.3, hu + 0.8)) : 0;
        K.bigBattery(540 + sh, 760, 0.95, lv, { pct: false, col: C.red });
        if (lt > hu) K.warning(850, 400, 0.75 * E(seg(lt, hu, hu + 0.25)));
        if (lt > ba) K.pill('DRAINED = DAMAGED', 540, 1160, 56, C.red, C.white, E(seg(lt, ba, ba + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + dr, 'slide', { dur: 0.6, gain: 0.2 }); cue(st + hu, 'alarm', { dur: 0.6, gain: 0.18 }); cue(st + ba, 'pop', { gain: 0.3 });
  }
  // ── 15 · So that forty two percent? ──
  {
    const st = cut(14), fo = Wd('forty', 14) - st, pe = Wd('percent', 14) - st;
    add({ id: 'S15', at: st, cam: [540, 700], zoom: 0.16, note: 'back to the hook: phone at 42%, burst on "forty", question mark on "percent"',
      draw(lt, d, t) {
        disc();
        K.phone(540, 700, 1.0, () => K.batteryScreen(0.42, false));
        if (lt > fo) K.burst(220, 330, 1.3, 1 - seg(lt, fo + 0.2, fo + 0.7));
        if (lt > pe) K.qMark(880, 420, E(seg(lt, pe, pe + 0.25)), t, 1);
      } });
    cue(st, 'whoosh'); cue(st + fo, 'pop', { gain: 0.3 }); cue(st + pe, 'boing', { gain: 0.25 });
  }
  // ── 16 · It's a really, really good guess. ──
  {
    const st = cut(15), re = Wd('really', 15) - st, gu = Wd('guess', 15) - st;
    add({ id: 'S16', at: st, cam: [540, 720], zoom: 0.12, note: 'phone 42% with the gauge chip beside it; green check on "really"; A REALLY GOOD GUESS pill on "guess"',
      draw(lt, d, t) {
        disc();
        K.phone(430, 720, 0.95, () => K.batteryScreen(0.42, false));
        K.accelChip(850, 880, 0.75, 0.3 + 0.3 * Math.sin(lt * 5), 'GAUGE');
        if (lt > re) K.checkBadge(850, 470, 1.0, E(seg(lt, re, re + 0.25)));
        if (lt > gu) K.pill('A REALLY GOOD GUESS', 540, 210, 58, C.yellow, C.ink, E(seg(lt, gu, gu + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + re, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(st + gu, 'pop', { gain: 0.35 });
  }
  return { shots: S, cues: CUES };
}
