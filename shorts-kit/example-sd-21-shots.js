// (21/30) WHAT IS IDEMPOTENCY: the shot list. Analogy: an elevator call button (press it once or ten times, one elevator).
// Ever tapped Pay and the app froze, so you tapped again? Did you pay twice? Usually not, thanks to idempotency.
// Elevator button: press once or ten times, still one elevator. Repeating changes nothing. Payments: the app tags each
// payment with a unique key and sends it with the request; if the same key shows up twice the server says "already
// done, here's the result" instead of charging again. That's why apps can safely retry after a glitch.
// Loop: so tap twice, you still pay once. Tease: single points of failure.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, fillAll, circle, ell, line, rr, bigText } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const E = (v) => (v <= 0 ? 0 : eob(v));
const GREEN = '#5BAE6A', BLUE = '#3A7BD5', ORANGE = '#F29A3A', PURPLE = '#8A63D2';
const bg = (ring = '#CFE8F3', base = C.sky) => { fillAll(base); circle(540, 740, 560, ring); };
const warm = () => bg('#F7E3C8', C.bg);
const lobby = () => { fillAll('#EADFCB'); ctx.fillStyle = '#D9CBB2'; ctx.fillRect(-300, 1180, W + 600, 900); };
const scr = (px, py, s, p) => [px + p[0] * s, py + p[1] * s];

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (w, i) => Wd(w, i);

  // ── 1 · Ever tapped Pay, and the app just froze? ──
  {
    const st = cut(0), ta = at('tapped', 0) - st, fr = at('froze', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 780], zoom: 0.1, note: 'DAY 21 / 30; phone checkout; finger taps PAY on "tapped"; screen goes to a frozen spinner; FROZEN? pill on "froze"',
      draw(lt, d, t) {
        bg();
        K.pill('DAY 21 / 30', 540, 200, 64, C.yellow, C.ink, E(seg(lt, 0, 0.25)));
        const s = 0.95, px = 540, py = 820, press = lt > ta && lt < ta + 0.25 ? 1 : 0;
        const state = lt > ta + 0.25 ? 'wait' : 'pay';
        K.phone(px, py, s, () => K.payScreen(state, press, lt < fr ? lt * 8 : fr * 8));
        const [bx, by] = scr(px, py, s, K.PAY_BTN);
        K.tapFinger(bx, by, E(seg(lt, 0.1, ta)) * (1 - seg(lt, ta + 0.35, ta + 0.6)), press);
        if (lt > ta && lt < ta + 0.7) K.ripple(bx, by, (lt - ta) * 1.6);
        if (lt > fr) K.pill('FROZEN?', 540, 1210, 60, BLUE, C.white, E(seg(lt, fr, fr + 0.25)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.35 }); cue(st + ta, 'tock', { gain: 0.3 }); cue(st + fr, 'boing', { gain: 0.22 });
  }

  // ── 2 · So you tapped it again. ──
  {
    const st = cut(1), ta = at('tapped', 1) - st, ag = at('again', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.14, note: 'same phone, frozen spinner; finger comes back and taps again on "tapped"; red badge "2" on "again"',
      draw(lt, d, t) {
        bg();
        const s = 0.95, px = 540, py = 820, press = lt > ta && lt < ta + 0.2 ? 1 : 0;
        K.phone(px, py, s, () => K.payScreen('wait', press, 3));
        const [bx, by] = scr(px, py, s, K.PAY_BTN);
        K.tapFinger(bx, by, E(seg(lt, 0, Math.max(0.2, ta))), press);
        if (lt > ta && lt < ta + 0.7) K.ripple(bx, by, (lt - ta) * 1.6);
        if (lt > ag) K.countBadge(px + 200, py - 330, 62, 2, C.red, E(seg(lt, ag, ag + 0.2)));
        if (lt > ag) K.pill('TAP #2', 540, 230, 60, C.ink, C.white, E(seg(lt, ag, ag + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ta, 'tock', { gain: 0.32 }); cue(st + ag, 'pop', { gain: 0.3 });
  }

  // ── 3 · Did you just pay twice? ──
  {
    const st = cut(2), ju = at('just', 2) - st, tw = at('twice', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 740], zoom: 0.1, note: 'receipt 1 drops in on the left; receipt 2 drops on the right on "twice" and shakes; PAID TWICE? red pill',
      draw(lt, d, t) {
        warm();
        K.receipt(330, lerp(150, 720, eob(seg(lt, 0, 0.3))), 0.95, 'PAID', '$20', -0.06);
        if (lt > tw - 0.15) K.receipt(750 + (lt > tw ? Math.sin(lt * 50) * 6 * (1 - seg(lt, tw + 0.2, tw + 0.6)) : 0), lerp(-400, 760, eob(seg(lt, tw - 0.15, tw + 0.2))), 0.95, 'PAID', '$20', 0.07);
        if (lt > tw) K.pill('PAID TWICE?', 540, 1210, 66, C.red, C.white, E(seg(lt, tw, tw + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'thud', { gain: 0.3 }); cue(st + tw + 0.15, 'thud', { gain: 0.35 });
  }

  // ── 4 · Usually not, thanks to idempotency. ──
  {
    const st = cut(3), us = at('usually', 3) - st, th = at('thanks', 3) - st, id = at('eye', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 700], zoom: 0.12, note: 'the 2 receipts; red X slams on the second one on "usually"; it flies off; IDEMPOTENCY pill + burst on the word',
      draw(lt, d, t) {
        warm();
        const gone = seg(lt, th, th + 0.4);
        K.receipt(lerp(330, 540, eio(gone)), 720, 0.95, 'PAID', '$20', lerp(-0.06, 0, gone));
        if (gone < 1) {
          K.receipt(lerp(750, 1500, eo(gone)), 760 - gone * 200, 0.95, 'PAID', '$20', 0.07 + gone * 0.8);
          if (lt > us) K.redX(lerp(750, 1500, eo(gone)), 760 - gone * 200, lerp(1.4, 0.8, eo(seg(lt, us, us + 0.2))), 1);
        }
        if (lt > id && lt < id + 0.6) K.burst(540, 300, 3, clamp(1 - (lt - id) * 1.8));
        if (lt > id) K.pill('IDEMPOTENCY', 540, 300, 84, C.yellow, C.ink, lerp(1.5, 1, eo(seg(lt, id, id + 0.2))));
        if (lt > th + 0.3) K.pill('CHARGED ONCE', 540, 1190, 54, GREEN, C.white, E(seg(lt, th + 0.3, th + 0.55)));
      } });
    cue(st, 'whoosh'); cue(st + us, 'slam', { gain: 0.35 }); cue(st + th, 'zip', { gain: 0.25 }); cue(st + id, 'sparkle', { dur: 0.5, gain: 0.25 });
  }

  // ── 5 · Think of an elevator button. ──
  {
    const st = cut(4), el = at('elevator', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 720], zoom: 0.1, note: 'lobby: elevator doors rise into view, call button plate pops in to the right; ELEVATOR BUTTON pill on "elevator"',
      draw(lt, d, t) {
        lobby();
        K.elevator(430, lerp(1700, 740, eob(seg(lt, 0, 0.45))), 0.95, 0, '9');
        K.callButton(890, 720, 0.85, 0, 0, E(seg(lt, 0.3, 0.55)));
        if (lt > el) K.pill('ELEVATOR BUTTON', 540, 1215, 58, C.yellow, C.ink, E(seg(lt, el, el + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.4, 'thud', { gain: 0.3 }); cue(st + el, 'pop', { gain: 0.3 });
  }

  // ── 6 · Press it once, or press it ten times, ──
  {
    const st = cut(5), on = at('once', 5) - st, pr = at('press', 5) - st, te = at('ten', 5) - st, end = cut(6) - st;
    add({ id: 'S06', at: st, cam: [540, 700], zoom: 0.12, note: 'close-up on the call button; finger presses on "once" → it lights; from "ten" fast presses, counter climbs to 10',
      draw(lt, d, t) {
        lobby();
        const bx = 540, by = 700, fast = lt > te, ph = fast ? ((lt - te) * 7) % 1 : 1;
        const press = (lt > on && lt < on + 0.2) || (fast && ph < 0.35) ? 1 : 0;
        K.callButton(bx, by, 1.6, lt > on ? 1 : 0, press);
        K.tapFinger(bx, by, E(seg(lt, 0, Math.max(0.2, on))), press);
        const n = lt < on ? 0 : lt < te ? 1 : Math.min(10, 1 + Math.floor((lt - te) * 7 + 0.65));
        if (n > 0) K.counterBox(540, 260, 0.6 * E(seg(lt, on, on + 0.2)), `${n}x`, 'PRESSES', n >= 10 ? C.red : C.yellow);
      } });
    cue(st, 'whoosh'); cue(st + on, 'tock', { gain: 0.32 });
    for (let tt = te; tt < end - 0.05; tt += 1 / 7) cue(st + tt, 'tock', { gain: 0.2 });
  }

  // ── 7 · and still, just one elevator comes. ──
  {
    const st = cut(6), sti = at('still', 6) - st, on = at('one', 6) - st, co = at('comes', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 760], zoom: 0.08, note: 'elevator; floor display counts 4→1; ding + doors open on "one"; ONE ELEVATOR pill on "comes"; 10x counter stays small top-left',
      draw(lt, d, t) {
        lobby();
        const fl = lt < on ? Math.max(1, 4 - Math.floor(lt / Math.max(0.2, on / 3))) : 1;
        K.elevator(470, 760, 0.95, eio(seg(lt, on, on + 0.6)), String(fl), lt > on ? 1 : 0);
        K.callButton(930, 760, 0.6, lt < on + 0.3 ? 1 : 0);
        K.counterBox(910, 330, 0.45, '10x', 'PRESSES', C.yellow);
        if (lt > co) K.pill('STILL ONE ELEVATOR', 540, 1215, 56, GREEN, C.white, E(seg(lt, co, co + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + sti, 'tock', { gain: 0.2 }); cue(st + on, 'sparkle', { dur: 0.4, gain: 0.28 }); cue(st + on + 0.1, 'slide', { dur: 0.5, gain: 0.15 }); cue(st + co, 'pop', { gain: 0.3 });
  }

  // ── 8 · Repeating it changes nothing. ──
  {
    const st = cut(7), re = at('repeating', 7) - st, no = at('nothing', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 760], zoom: 0.1, note: '"1x" card = "10x" card (big =); IDEMPOTENT pill on "nothing"; ticks under both',
      draw(lt, d, t) {
        warm();
        K.counterBox(280, 700, 0.75 * E(seg(lt, 0, 0.25)), '1x', 'PRESS', C.yellow);
        K.counterBox(800, 700, 0.75 * E(seg(lt, re, re + 0.25)), '10x', 'PRESSES', C.yellow);
        if (lt > re + 0.2) { const k = E(seg(lt, re + 0.2, re + 0.45)); for (const yy of [670, 730]) { rr(540 - 60 * k, yy - 18 * k, 120 * k, 36 * k, 12 * k); ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); } }
        if (lt > no) { K.okTick(280, 950, E(seg(lt, no, no + 0.2))); K.okTick(800, 950, E(seg(lt, no + 0.08, no + 0.28))); }
        if (lt > no) K.pill('SAME RESULT = IDEMPOTENT', 540, 300, 52, C.ink, C.white, E(seg(lt, no, no + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + re, 'pop', { gain: 0.3 }); cue(st + no, 'sparkle', { dur: 0.4, gain: 0.25 });
  }

  // ── 9 · Payments work the same way. ──
  {
    const st = cut(8), pa = at('payments', 8) - st, sa = at('same', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 760], zoom: 0.1, note: 'phone (PAY) left, server right pop in; SAME IDEA pill on "same"',
      draw(lt, d, t) {
        bg();
        K.phone(250, 800, 0.62 * E(seg(lt, pa - 0.1, pa + 0.2)), () => K.payScreen('pay'));
        K.server(830, 800, 0.62 * E(seg(lt, pa + 0.1, pa + 0.4)), t);
        if (lt > sa) K.pill('SAME IDEA', 540, 260, 70, C.yellow, C.ink, E(seg(lt, sa, sa + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + pa, 'pop', { gain: 0.3 }); cue(st + sa, 'pop', { gain: 0.3 });
  }

  // ── 10 · Your app tags each payment with a unique key, ──
  {
    const st = cut(9), ta = at('tags', 9) - st, pa = at('payment', 9) - st, un = at('unique', 9) - st, ke = at('key', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 720], zoom: 0.1, note: 'big payment card ($20) centre; on "tags" a yellow KEY 7F3A tag swings in and clips on; UNIQUE pill on "unique"',
      draw(lt, d, t) {
        warm();
        K.msgCard(540, 640, 2.2 * E(seg(lt, 0, 0.3)), GREEN, '$20');
        if (lt > pa) K.pill('PAYMENT', 540, 380, 50, C.ink, C.white, E(seg(lt, pa, pa + 0.2)));
        if (lt > ta) { const g = eob(seg(lt, ta, ta + 0.4)); line([[540, 760], [lerp(900, 640, g), lerp(1250, 960, g)]], C.ink, 6); K.keyTag(lerp(900, 700, g), lerp(1250, 960, g), 1.1, '7F3A', lerp(0.6, -0.08, g) + Math.sin(lt * 4) * 0.04); }
        if (lt > un) K.pill('UNIQUE KEY', 540, 230, 62, C.yellow, C.ink, E(seg(lt, un, un + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ta, 'slide', { dur: 0.4, gain: 0.2 }); cue(st + ta + 0.35, 'tock', { gain: 0.3 }); cue(st + un, 'pop', { gain: 0.3 });
  }

  // ── 11 · and sends that key with the request. ──
  {
    const st = cut(10), se = at('sends', 10) - st, rq = at('request', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 760], zoom: 0.08, note: 'phone left, server right; the green card with the key tag arcs phone→server from "sends"; ledger below server writes 7F3A PAID on arrival',
      draw(lt, d, t) {
        bg();
        K.phone(210, 760, 0.62, () => K.payScreen('wait', 0, lt * 8));
        K.server(870, 720, 0.7, t);
        const g = seg(lt, se, rq + 0.3), [x, y] = K.arcAt(290, 640, 820, 640, 240, eio(g));
        if (lt > se - 0.1 && g < 1) { K.msgCard(x, y, 0.9, GREEN, '$20'); K.keyTag(x + 20, y + 110, 0.55, '7F3A', -0.1); }
        if (lt > rq) K.pill('REQUEST', 540, 230, 56, C.ink, C.white, E(seg(lt, rq, rq + 0.25)));
        if (g >= 1) K.ledger(540, 1010, 1.0, [['7F3A', 'PAID']], 1, E(seg(lt, rq + 0.3, rq + 0.55)));
      } });
    cue(st, 'whoosh'); cue(st + se, 'slide', { dur: 0.7, gain: 0.2 }); cue(st + rq + 0.3, 'pop', { gain: 0.3 });
  }

  // ── 12 · If that same key shows up twice, ──
  {
    const st = cut(11), sa = at('same', 11) - st, ke = at('key', 11) - st, tw = at('twice', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.08, note: 'retry card with the SAME 7F3A tag flies in; on "key" the ledger row glows yellow; MATCH! pill on "twice"',
      draw(lt, d, t) {
        bg();
        K.phone(210, 760, 0.62, () => K.payScreen('wait', 0, lt * 8));
        K.server(870, 720, 0.7, t);
        const g = seg(lt, 0.05, ke), [x, y] = K.arcAt(290, 640, 820, 640, 240, eio(g));
        if (g < 1) { K.msgCard(x, y, 0.9, GREEN, '$20'); K.keyTag(x + 20, y + 110, 0.55, '7F3A', -0.1, ORANGE); }
        const hi = lt > ke ? 0.5 + 0.5 * Math.sin((lt - ke) * 14) : 0;
        K.ledger(540, 1010, 1.0, [['7F3A', 'PAID', lt > ke ? Math.max(0.6, hi) : 0]]);
        if (lt > sa) K.pill('SAME KEY', 540, 230, 58, ORANGE, C.white, E(seg(lt, sa, sa + 0.25)));
        if (lt > tw) K.pill('SEEN IT!', 860, 420, 52, C.yellow, C.ink, E(seg(lt, tw, tw + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.6, gain: 0.2 }); cue(st + ke, 'pop', { gain: 0.32 }); cue(st + tw, 'boing', { gain: 0.22 });
  }

  // ── 13 · the server says, already done, here's the result, ──
  {
    const st = cut(12), se = at('server', 12) - st, al = at('already', 12) - st, he = at('here', 12) - st, rs = at('result', 12) - st;
    add({ id: 'S13', at: st, cam: [540, 760], zoom: 0.08, note: 'server right; ALREADY DONE bubble on "already"; on "here\'s" the saved receipt flies back to the phone, which shows PAID on "result"',
      draw(lt, d, t) {
        bg();
        const g = seg(lt, he, rs + 0.1);
        K.phone(210, 800, 0.62, () => K.payScreen(g >= 1 ? 'done' : 'wait', 0, lt * 8));
        K.server(870, 800, 0.7, t);
        if (lt > al) K.pill('ALREADY DONE!', 700, 330, 64, GREEN, C.white, E(seg(lt, al, al + 0.25)));
        if (lt > he && g < 1) { const [x, y] = K.arcAt(820, 700, 260, 700, 220, eio(g)); K.receipt(x, y, 0.45, 'PAID', '$20', -0.1); }
        if (lt > rs) K.okTick(210, 1130, E(seg(lt, rs, rs + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + al, 'pop', { gain: 0.32 }); cue(st + he, 'slide', { dur: 0.5, gain: 0.2 }); cue(st + rs, 'sparkle', { dur: 0.4, gain: 0.25 });
  }

  // ── 14 · instead of charging you again. ──
  {
    const st = cut(13), ch = at('charging', 13) - st, ag = at('again', 13) - st;
    add({ id: 'S14', at: st, cam: [540, 760], zoom: 0.1, note: 'CHARGED 1x counter green; a ghost second $20 charge card appears on "charging" and gets a red X on "again"',
      draw(lt, d, t) {
        warm();
        K.counterBox(540, 430, 0.75 * E(seg(lt, 0, 0.25)), '1x', 'CHARGED', GREEN);
        if (lt > ch) K.receipt(540, 880, 0.9, 'CHARGE #2', '$20', 0.05, null, 0, C.red, E(seg(lt, ch, ch + 0.25)));
        if (lt > ag) K.redX(540, 880, lerp(1.5, 0.9, eo(seg(lt, ag, ag + 0.2))), 1);
      } });
    cue(st, 'whoosh'); cue(st + ch, 'pop', { gain: 0.3 }); cue(st + ag, 'slam', { gain: 0.35 });
  }

  // ── 15 · That's why apps can safely retry after a glitch. ──
  {
    const st = cut(14), sa = at('safely', 14) - st, re = at('retry', 14) - st, gl = at('glitch', 14) - st;
    add({ id: 'S15', at: st, cam: [540, 760], zoom: 0.08, note: 'phone left, server right, wifi icon between gets a red slash on "glitch"; refresh arrow spins on "retry"; SAFE TO RETRY pill on "safely"',
      draw(lt, d, t) {
        bg();
        K.phone(210, 800, 0.6, () => K.payScreen('wait', 0, lt * 8));
        K.server(870, 800, 0.65, t);
        K.route(270, 740, 820, 740, 200, 0, 1, 0.35);
        if (lt > re) K.refreshIcon(540, 1050, 80 * E(seg(lt, re, re + 0.2)), (lt - re) * 6, GREEN);
        if (lt > sa) K.pill('SAFE TO RETRY', 540, 260, 64, GREEN, C.white, E(seg(lt, sa, sa + 0.25)));
        K.wifiIcon && K.wifiIcon(540, 600, 0.7);
        if (lt > gl) K.signalSlash(540, 600, 0.8, E(seg(lt, gl, gl + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + sa, 'pop', { gain: 0.3 }); cue(st + re, 'slide', { dur: 0.5, gain: 0.18 }); cue(st + gl, 'boing', { gain: 0.25 });
  }

  // ── 16 · So tap twice, and you still pay once. ──
  {
    const st = cut(15), tw = at('twice', 15) - st, sti = at('still', 15) - st, on = at('once', 15) - st;
    add({ id: 'S16', at: st, cam: [540, 780], zoom: 0.1, note: 'loop: the checkout phone from shot 1; finger taps twice on "twice"; PAID tick appears; PAY ONCE pill on "once"',
      draw(lt, d, t) {
        bg();
        const s = 0.95, px = 540, py = 820;
        const p1 = lt > tw - 0.15 && lt < tw + 0.05, p2 = lt > tw + 0.2 && lt < tw + 0.4, press = p1 || p2 ? 1 : 0;
        const state = lt > sti ? 'done' : lt > tw ? 'wait' : 'pay';
        K.phone(px, py, s, () => K.payScreen(state, press, lt * 8));
        const [bx, by] = scr(px, py, s, K.PAY_BTN);
        K.tapFinger(bx, by, E(seg(lt, 0, 0.3)) * (1 - seg(lt, sti, sti + 0.3)), press);
        if (lt > on) K.pill('TAP TWICE, PAY ONCE', 540, 230, 58, GREEN, C.white, E(seg(lt, on, on + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + tw - 0.15, 'tock', { gain: 0.3 }); cue(st + tw + 0.2, 'tock', { gain: 0.3 }); cue(st + sti, 'sparkle', { dur: 0.4, gain: 0.25 }); cue(st + on, 'pop', { gain: 0.3 });
  }

  // ── 17 · Tomorrow: single points of failure. ──
  {
    const st = cut(16), to = at('tomorrow', 16) - st, si = at('single', 16) - st, fa = at('failure', 16) - st;
    add({ id: 'S17', at: st, cam: [540, 700], zoom: 0.03, note: 'DAY 21 / 30; NEXT pill; ONE server with a crowd of users depending on it; warning sign on "failure"',
      draw(lt, d, t) {
        bg();
        K.pill('DAY 21 / 30', 540, 170, 64, C.yellow, C.ink, E(seg(lt, 0, 0.25)));
        if (lt > to) K.pill('NEXT: SINGLE POINT OF FAILURE', 540, 310, 46, C.ink, C.white, E(seg(lt, to, to + 0.25)));
        K.server(540, 720, 0.7 * E(seg(lt, 0.05, 0.35)), t);
        if (lt > si) for (let k = 0; k < 5; k++) K.personIcon(160 + k * 190, 1140, 1.1 * E(seg(lt, si + k * 0.05, si + 0.25 + k * 0.05)), [C.yellow, GREEN, ORANGE, C.pink, BLUE][k], 0);
        if (lt > fa) K.warning(820, 560, 0.4 * E(seg(lt, fa, fa + 0.2)));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.35 }); cue(st + to, 'pop', { gain: 0.3 }); cue(st + si, 'thud', { gain: 0.3 }); cue(st + fa, 'alarm', { dur: 0.4, gain: 0.12 });
  }

  return { shots: S, cues: CUES };
}
