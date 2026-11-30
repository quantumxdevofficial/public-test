// HOW DOES FAST CHARGING ACTUALLY WORK?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, circle, ell, line, rr } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const E = (v) => (v <= 0 ? 0 : eob(v));
const disc = () => { fillAll(C.bg); circle(540, 740, 520, '#E4DCCB'); };
const G = K.FC.green;

// shared layout for the "they talk" shots (lines 4-5)
const PH = [300, 690, 0.72];              // phone x, y, s  (bottom at y 690 + 380*0.72 = 964)
const CH = [790, 640, 0.78];              // charger x, y, s (port at y 640 + 157*0.78 ≈ 762)
const PPLUG = [300, 1040, 0.45];          // plug into the phone bottom (tip top ≈ 950)
const CPLUG = [790, 850, 0.45];           // plug into the charger bottom (tip top ≈ 760)
const CAB = [[300, 1086], [300, 1225], [790, 1225], [790, 896]];
function talkScene(t, level, plugP = 1, cabP = 1, label = '5V') {
  disc();
  K.cableBetween(CAB[0], CAB[1], CAB[2], CAB[3], 26, C.ink, cabP);
  K.usbcPlug(CPLUG[0], CPLUG[1], CPLUG[2], 0, { tail: 0 });
  K.wallCharger(CH[0], CH[1], CH[2], { label, led: plugP >= 1 ? 1 : 0 });
  K.usbcPlug(PPLUG[0], lerp(PPLUG[1] + 260, PPLUG[1], plugP), PPLUG[2], 0, { tail: 0 });
  K.phone(PH[0], PH[1], PH[2], () => K.batteryScreen(level, plugP >= 1));
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // ── 1 · How does fast charging fill up your phone so quickly? ──
  {
    const st = cut(0), ch = Wd('charging', 0) - st, qu = Wd('quickly', 0) - st, fa = Wd('fast', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 720], zoom: 0.14, note: 'phone at 5% red; USB-C plug slides up into it on "charging"; battery races up to 60% by "quickly"; FAST CHARGING pill',
      draw(lt, d, t) {
        disc();
        const pp = eo(seg(lt, ch - 0.35, ch));
        const lv = lt < ch ? 0.05 : lerp(0.05, 0.6, eio(seg(lt, ch, qu + 0.3)));
        K.usbcPlug(540, lerp(1560, 1190, pp), 0.5, 0, { tail: 300 });
        K.phone(540, 700, 1.0, () => K.batteryScreen(lv, lt > ch));
        if (lt > fa) K.pill('FAST CHARGING', 540, 230, 70, C.yellow, C.ink, E(seg(lt, fa, fa + 0.25)));
        if (lt > ch && lt < qu + 0.6) K.speedLines(540, 700, 1 - seg(lt, qu, qu + 0.6));
      } });
    cue(st + fa, 'pop', { gain: 0.35 }); cue(st + ch - 0.35, 'slide', { dur: 0.35, gain: 0.25 }); cue(st + ch, 'thud', { gain: 0.3 }); cue(st + ch + 0.1, 'sparkle', { dur: 0.8, gain: 0.25 });
  }
  // ── 2 · Well, charging power is just voltage times current, ────
  {
    const st = cut(1), po = Wd('power', 1) - st, vo = Wd('voltage', 1) - st, cu = Wd('current', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 700], zoom: 0.1, note: 'charger on top; equation tiles POWER = VOLTAGE x CURRENT pop on their words',
      draw(lt, d, t) {
        disc();
        K.wallCharger(540, 470, 0.62, { face: true });
        const Y = 860;
        if (lt > po - 0.1) { K.eqTile(170, Y, 0.62, 'POWER', 'W', C.yellow, C.ink, E(seg(lt, po - 0.1, po + 0.2))); K.sym('=', 340, Y - 6, 1, seg(lt, po, po + 0.2)); }
        if (lt > vo - 0.1) { K.eqTile(510, Y, 0.62, 'VOLTAGE', 'V', C.white, C.ink, E(seg(lt, vo - 0.1, vo + 0.2))); K.sym('×', 680, Y - 6, 1, seg(lt, vo + 0.1, vo + 0.3)); }
        if (lt > cu - 0.1) K.eqTile(870, Y, 0.62, 'CURRENT', 'A', C.white, C.ink, E(seg(lt, cu - 0.1, cu + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + po, 'pop', { gain: 0.35 }); cue(st + vo, 'pop', { gain: 0.35 }); cue(st + cu, 'pop', { gain: 0.35 });
  }
  // ── 3 · so to charge faster, you push more of both. ────────────
  {
    const st = cut(2), fa = Wd('faster', 2) - st, mo = Wd('more', 2) - st, bo = Wd('both', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 700], zoom: 0.1, note: 'NORMAL row 5V x 2A = 10W; FAST row slides in on "faster": 9V on "more", 3A + 27W on "both"',
      draw(lt, d, t) {
        disc();
        const s = 0.68, r1 = 560, r2 = 960;
        K.pill('NORMAL', 540, 390, 48, C.ink, C.white, 1);
        K.eqTile(200, r1, s, 'VOLTS', '5V'); K.sym('×', 365, r1 - 6, 0.8); K.eqTile(530, r1, s, 'AMPS', '2A'); K.sym('=', 695, r1 - 6, 0.8); K.eqTile(860, r1, s, 'WATTS', '10W');
        if (lt > fa - 0.1) K.pill('FAST', 540, 790, 48, C.yellow, C.ink, E(seg(lt, fa - 0.1, fa + 0.2)));
        if (lt > mo - 0.1) { K.eqTile(200, r2, s, 'VOLTS', '9V', C.yellow, C.ink, E(seg(lt, mo - 0.1, mo + 0.2))); K.sym('×', 365, r2 - 6, 0.8, seg(lt, mo, mo + 0.2)); }
        if (lt > bo - 0.15) { K.eqTile(530, r2, s, 'AMPS', '3A', C.yellow, C.ink, E(seg(lt, bo - 0.15, bo + 0.15))); K.sym('=', 695, r2 - 6, 0.8, seg(lt, bo, bo + 0.2)); }
        if (lt > bo + 0.15) { K.burst(860, r2, 1.2, 1 - seg(lt, bo + 0.3, bo + 0.9)); K.eqTile(860, r2, s, 'WATTS', '27W', G, C.white, E(seg(lt, bo + 0.15, bo + 0.45))); }
      } });
    cue(st, 'whoosh'); cue(st + fa, 'pop', { gain: 0.3 }); cue(st + mo, 'pop', { gain: 0.35 }); cue(st + bo, 'pop', { gain: 0.35 }); cue(st + bo + 0.2, 'sparkle', { dur: 0.4, gain: 0.3 });
  }
  // ── 4 · But your phone and charger don't just guess. ───────────
  {
    const st = cut(3), ph = Wd('phone', 3) - st, ch = Wd('charger', 3) - st, gu = Wd('guess', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 720], zoom: 0.1, note: 'phone and charger side by side with question marks on their words; red X over both on "guess", NO GUESSING pill',
      draw(lt, d, t) {
        disc();
        K.phone(300, 760, 0.72, () => K.batteryScreen(0.1, false));
        K.wallCharger(790, 800, 0.85, { face: true });
        const x = lt > gu;
        if (lt > ph - 0.1) K.qMark(300, 390, E(seg(lt, ph - 0.1, ph + 0.2)), t, 1);
        if (lt > ch - 0.1) K.qMark(790, 440, E(seg(lt, ch - 0.1, ch + 0.2)), t + 0.5, 1);
        if (x) { const p = eo(seg(lt, gu, gu + 0.2)); K.redX(300, 390, lerp(1.2, 0.55, p), 1); K.redX(790, 440, lerp(1.2, 0.55, p), 1);
          K.pill('NO GUESSING', 540, 1150, 60, C.red, C.white, E(seg(lt, gu + 0.1, gu + 0.35))); }
      } });
    cue(st, 'whoosh'); cue(st + ph, 'boing', { gain: 0.25 }); cue(st + ch, 'boing', { gain: 0.25 }); cue(st + gu, 'slam', { gain: 0.35 });
  }
  // ── 5 · The moment you plug in, they chat over the cable, ──────
  {
    const st = cut(4), pl = Wd('plug', 4) - st, ca = Wd('chat', 4) - st, cb = Wd('cable', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 760], zoom: 0.08, note: 'cable draws, plug slides into the phone on "plug"; on "chat" message dots run both ways along the cable and charger says I CAN DO 5V TO 20V',
      draw(lt, d, t) {
        const pp = eo(seg(lt, pl - 0.35, pl + 0.05));
        talkScene(t, 0.1, pp, eio(seg(lt, 0, pl)), '5V');
        if (lt > ca - 0.05) {
          const a = seg(lt, ca - 0.05, ca + 0.2);
          K.cableDots(CAB[0], CAB[1], CAB[2], CAB[3], t, a, C.yellow, 1, 3);
          K.cableDots(CAB[0], CAB[1], CAB[2], CAB[3], t + 0.17, a, C.cyan, -1, 3);
          K.bubble(700, 270, 0.72, 'I CAN DO 5V TO 20V', E(seg(lt, ca, ca + 0.25)), 1);
        }
      } });
    cue(st, 'whoosh'); cue(st + pl - 0.3, 'slide', { dur: 0.3, gain: 0.25 }); cue(st + pl + 0.05, 'thud', { gain: 0.35 }); cue(st + ca, 'pop', { gain: 0.35 }); cue(st + ca, 'bubbles', { dur: 0.8, gain: 0.15 });
  }
  // ── 6 · and agree on the highest voltage your phone can safely take. ──
  {
    const st = cut(5), ag = Wd('agree', 5) - st, hi = Wd('highest', 5) - st, sa = Wd('safely', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 760], zoom: 0.08, note: 'phone says 9V PLEASE on "agree"; charger label flips 5V → 9V + DEAL! on "highest"; green check between them on "safely"',
      draw(lt, d, t) {
        const lab = lt > hi ? '9V' : '5V';
        talkScene(t, 0.1, 1, 1, lab);
        K.cableDots(CAB[0], CAB[1], CAB[2], CAB[3], t, 1 - seg(lt, hi, hi + 0.4), C.yellow, -1, 3);
        if (lt > ag - 0.05) K.bubble(320, 270, 0.78, '9V, PLEASE!', E(seg(lt, ag - 0.05, ag + 0.2)), 1);
        if (lt > hi) { K.bubble(800, 300, 0.78, 'DEAL!', E(seg(lt, hi, hi + 0.2)), -1); K.burst(780, 640, 0.8, 1 - seg(lt, hi, hi + 0.5)); }
        if (lt > sa) K.checkBadge(545, 1120, 0.9, E(seg(lt, sa, sa + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ag, 'pop', { gain: 0.35 }); cue(st + hi, 'pop', { gain: 0.35 }); cue(st + sa, 'sparkle', { dur: 0.4, gain: 0.3 });
  }
  // ── 7 · Then an empty battery gulps power fast, ─────────────────
  {
    const st = cut(6), em = Wd('empty', 6) - st, gu = Wd('gulps', 6) - st, fa = Wd('fast', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 700], zoom: 0.14, note: 'big battery, red 3% on "empty"; fills fast from "gulps" to ~70%; FAST pill + speed lines',
      draw(lt, d, t) {
        disc();
        const lv = lt < gu ? 0.03 : lerp(0.03, 0.7, eio(seg(lt, gu, d)));
        K.bigBattery(540, 740, 1.0, lv);
        if (lt > gu) K.speedLines(540, 740, 0.8);
        if (lt > fa) K.pill('FAST', 540, 300, 80, G, C.white, E(seg(lt, fa, fa + 0.25)));
        if (lt > em && lt < gu) K.pill('EMPTY', 540, 300, 70, C.red, C.white, E(seg(lt, em, em + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + em, 'pop', { gain: 0.3 }); cue(st + gu, 'gulp', { gain: 0.4 }); cue(st + gu, 'sparkle', { dur: 1.0, gain: 0.25 }); cue(st + fa, 'pop', { gain: 0.35 });
  }
  // ── 8 · but near full, the phone slows it right down, ───────────
  {
    const st = cut(7), fu = Wd('full', 7) - st, sl = Wd('slows', 7) - st, dn = Wd('down', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 700], zoom: 0.1, note: 'charge graph: green steep part already drawn; curve creeps on along the flat tail; tail turns orange/red on "slows"; SLOW pill on "down"',
      draw(lt, d, t) {
        disc();
        const p = lerp(0.42, 1, eio(seg(lt, 0, d)));
        K.chargeCurve(540, 720, 1.0, p, seg(lt, sl - 0.1, sl + 0.3) * 1, p);
        K.pill('FAST', 290, 330, 56, G, C.white, 1);
        if (lt > fu) K.pill('NEAR FULL', 760, 330, 56, C.ink, C.white, E(seg(lt, fu, fu + 0.25)));
        if (lt > dn) K.pill('SLOW DOWN', 540, 1130, 62, C.red, C.white, E(seg(lt, dn, dn + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + fu, 'pop', { gain: 0.3 }); cue(st + sl, 'slide', { dur: 0.9, gain: 0.2 }); cue(st + dn, 'pop', { gain: 0.35 });
  }
  // ── 9 · because forcing in that last bit makes heat and stress, ──
  {
    const st = cut(8), fo = Wd('forcing', 8) - st, he = Wd('heat', 8) - st, sr = Wd('stress', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 720], zoom: 0.12, note: 'battery at 95%, arrows push in from both sides on "forcing"; red heat waves on "heat"; HEAT and STRESS pills',
      draw(lt, d, t) {
        disc();
        const sq = lt > fo ? Math.sin(lt * 30) * 6 * seg(lt, fo, fo + 0.3) : 0;
        K.bigBattery(540 + sq, 760, 1.0, lerp(0.93, 0.97, seg(lt, fo, d)), { col: lt > he ? '#E2925A' : G });
        if (lt > fo - 0.1) { const a = seg(lt, fo - 0.1, fo + 0.2), o = Math.sin(lt * 12) * 14;
          K.arrow(170 + o, 760, 150, 0, a); K.arrow(910 - o, 760, 150, Math.PI, a); }
        K.heatRise(540, 450, 1.3, t, seg(lt, he - 0.1, he + 0.3), 3);
        if (lt > he) K.pill('HEAT', 300, 1120, 64, C.red, C.white, E(seg(lt, he, he + 0.25)));
        if (lt > sr) K.pill('STRESS', 780, 1120, 64, C.red, C.white, E(seg(lt, sr, sr + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + fo, 'thud', { gain: 0.3 }); cue(st + he, 'sizzle', { dur: 1.0, gain: 0.2 }); cue(st + sr, 'pop', { gain: 0.35 });
  }
  // ── 10 · and that wears a battery out. ──────────────────────────
  {
    const st = cut(9), we = Wd('wears', 9) - st, ou = Wd('out', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 720], zoom: 0.12, note: 'full battery; a grey dead zone grows down from the top on "wears" (less room to store charge); red pill on "out"',
      draw(lt, d, t) {
        disc();
        K.bigBattery(540, 760, 1.0, 1, { wear: 0.35 * eio(seg(lt, we - 0.1, ou + 0.3)), pct: false });
        if (lt > ou) K.pill('LESS ROOM OVER TIME', 540, 1120, 50, C.red, C.white, E(seg(lt, ou, ou + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + we, 'slide', { dur: 0.6, gain: 0.2 }); cue(st + ou, 'slam', { gain: 0.3 });
  }
  // ── 11 · And the wild part? ─────────────────────────────────────
  {
    const st = cut(10), wi = Wd('wild', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 720], zoom: 0.2, note: 'big USB-C plug spins in on a burst; WILD PART pill on "wild"',
      draw(lt, d, t) {
        disc();
        const p = eob(seg(lt, 0, 0.45));
        K.burst(540, 700, 1.6, 0.6);
        K.usbcPlug(540, 760, 1.6 * p, lerp(-1.2, -0.25, p), { tail: 120, thick: 40 });
        if (lt > wi) K.pill('THE WILD PART', 540, 260, 70, C.yellow, C.ink, E(seg(lt, wi, wi + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'boing', { gain: 0.3 }); cue(st + wi, 'pop', { gain: 0.35 });
  }
  // ── 12 · The cables built for the most power ────────────────────
  {
    const st = cut(11), ca = Wd('cables', 11) - st, mo = Wd('most', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 720], zoom: 0.1, note: 'two cables: everyday 60W cable and a thick 240W cable; 240W lifts and glows on "most"',
      draw(lt, d, t) {
        disc();
        const p = E(seg(lt, ca - 0.1, ca + 0.25)), m = eo(seg(lt, mo - 0.1, mo + 0.3));
        K.usbcPlug(330, 720, 1.0 * p, 0, { tail: 200 });
        K.pill('UP TO 60W', 330, 1100, 48, C.ink, C.white, p);
        if (m > 0) circle(750, 640 - 40 * m, 220 * m, 'rgba(255,212,59,0.35)');
        K.usbcPlug(750, 720 - 40 * m, (1.0 + 0.2 * m) * p, 0, { tail: 200, thick: 48 });
        K.pill('UP TO 240W', 750, 1100, 48, m > 0 ? C.yellow : C.ink, m > 0 ? C.ink : C.white, p * (1 + 0.15 * Math.sin(Math.PI * m)));
      } });
    cue(st, 'whoosh'); cue(st + ca, 'pop', { gain: 0.3 }); cue(st + mo, 'sparkle', { dur: 0.5, gain: 0.3 });
  }
  // ── 13 · hide their own tiny chip, ─────────────────────────────
  {
    const st = cut(12), hd = Wd('hide', 12) - st, chp = Wd('chip', 12) - st;
    add({ id: 'S13', at: st, cam: [540, 720], zoom: 0.16, note: 'x-ray film; giant plug goes x-ray from "hide"; chip lights yellow on "chip"; E-MARKER CHIP tag',
      draw(lt, d, t) {
        K.xray(t);
        const g = lt > chp ? 0.6 + 0.4 * Math.sin(lt * 8) : 0;
        K.usbcPlug(540, 760, 2.0, 0, { xr: eo(seg(lt, hd - 0.1, hd + 0.4)), glow: g, tail: 80 });
        if (lt > chp) { K.burst(540, 720, 1.0, 1 - seg(lt, chp, chp + 0.5)); K.tag('E-MARKER CHIP', 540, 250, 540, 560, 56, E(seg(lt, chp + 0.05, chp + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + hd, 'slide', { dur: 0.4, gain: 0.2 }); cue(st + chp, 'sparkle', { dur: 0.5, gain: 0.35 });
  }
  // ── 14 · that tells the charger how much they can handle. ──────
  {
    const st = cut(13), te = Wd('tells', 13) - st, ch = Wd('charger', 13) - st, ha = Wd('handle', 13) - st;
    add({ id: 'S14', at: st, cam: [540, 700], zoom: 0.1, note: 'x-ray plug (glowing chip) plugged up into the charger; chip says I CAN TAKE 5 AMPS on "tells"; charger shows 240W + green check on "handle"',
      draw(lt, d, t) {
        disc();
        K.wallCharger(760, 520, 0.8, { face: true, led: 1, label: lt > ha ? '240W' : null });
        K.usbcPlug(760, 840, 0.62, 0, { xr: 1, glow: 0.6 + 0.4 * Math.sin(lt * 8), tail: 200 });
        if (lt > te) K.bubble(330, 900, 0.72, 'I CAN TAKE 5 AMPS', E(seg(lt, te, te + 0.25)), 1);
        if (lt > ch && lt < ha) K.qMark(950, 300, 0.5 * E(seg(lt, ch, ch + 0.2)), t, 1);
        if (lt > ha) K.checkBadge(950, 300, 0.85, E(seg(lt, ha, ha + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + te, 'pop', { gain: 0.35 }); cue(st + ha, 'sparkle', { dur: 0.4, gain: 0.3 });
  }
  // ── 15 · So fast charging only happens when everyone agrees. ───
  {
    const st = cut(14), ev = Wd('everyone', 14) - st, ag = Wd('agrees', 14) - st;
    const cab = [[260, 1040], [260, 1190], [820, 1190], [820, 945]];
    add({ id: 'S15', at: st, cam: [540, 720], zoom: 0.12, note: 'phone, cable and charger connected, battery filling; three green checks pop on "everyone" (phone, cable, charger); EVERYONE AGREES pill on "agrees"',
      draw(lt, d, t) {
        disc();
        K.cableBetween(cab[0], cab[1], cab[2], cab[3], 24);
        K.cableDots(cab[0], cab[1], cab[2], cab[3], t, 1, C.yellow, -1, 4);
        K.usbcPlug(820, 905, 0.36, 0, { tail: 0 });
        K.wallCharger(820, 720, 0.7, { face: true, led: 1, label: '9V' });
        K.usbcPlug(260, 1005, 0.36, 0, { tail: 0 });
        K.phone(260, 700, 0.6, () => K.batteryScreen(lerp(0.6, 1, eio(seg(lt, 0, d))), true));
        const pops = [[260, 380], [540, 1140], [820, 420]];
        pops.forEach(([x, y], k) => { const s0 = ev + k * 0.12; if (lt > s0) K.checkBadge(x, y, 0.75, E(seg(lt, s0, s0 + 0.25))); });
        if (lt > ag) K.pill('EVERYONE AGREES', 540, 240, 64, C.yellow, C.ink, E(seg(lt, ag, ag + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ev, 'pop', { gain: 0.3 }); cue(st + ev + 0.12, 'pop', { gain: 0.3 }); cue(st + ev + 0.24, 'pop', { gain: 0.3 }); cue(st + ag, 'sparkle', { dur: 0.6, gain: 0.35 });
  }
  return { shots: S, cues: CUES };
}
