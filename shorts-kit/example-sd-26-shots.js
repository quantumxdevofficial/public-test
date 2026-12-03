// (26/30) DESIGN A CHAT APP LIKE WHATSAPP: the shot list. Analogy: a post office that never closes.
// Every phone keeps an open line (persistent connection) to the chat server → messages flow both ways instantly.
// Send → reaches the server (1 grey tick) → server finds the friend's open line and passes it on (2 ticks, delivered).
// App closed → server holds it in a queue + sends a push notification → on reconnect: delivered, then deleted from
// the server → blue ticks = read. Loop: always connected, never lost. Tease: news feed.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, fillAll, circle, ell, line, rr, bigText } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const E = (v) => (v <= 0 ? 0 : eob(v));
const GREEN = '#5BAE6A', BLUE = '#3A7BD5', TBLUE = '#34B7F1';
const bg = (ring = '#CFE8F3', base = C.sky) => { fillAll(base); circle(540, 760, 560, ring); };
const warm = () => bg('#F7E3C8', C.bg);
const MSG = 'See you at 8?';

// shared network layout: server on top, two phones below, open lines between
const SV = [540, 400], PA = [230, 960], PB = [850, 960];
const LA = [PA[0] + 40, PA[1] - 230, SV[0] - 90, SV[1] + 150], LB = [PB[0] - 40, PB[1] - 230, SV[0] + 90, SV[1] + 150];
const at2 = (l, u) => K.lineAt(l[0], l[1], l[2], l[3], u);
const chatA = (n = 0, blue = 0, p = 1, typed = '', hi = 0) => () => K.chatTicks('Sam', [['Hi Sam!', true, 1, 2, 1], [MSG, true, p, n, blue]], typed, hi);
const chatB = (p = 1) => () => K.chatTicks('Alex', [['Hi Sam!', false, 1], [MSG, false, p]]);

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (w, i) => Wd(w, i);

  // ── 1 · How would you design a chat app like WhatsApp? ──
  {
    const st = cut(0), ch = at('chat', 0) - st, wa = at('whatsapp', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 720], zoom: 0.1, note: 'DAY 26/30; two phones pop; CHAT APP pill on "chat"; bubbles fly between the phones from "WhatsApp"',
      draw(lt, d, t) {
        bg();
        K.pill('DAY 26 / 30', 540, 200, 60, C.yellow, C.ink, E(seg(lt, 0, 0.25)));
        const sc = E(seg(lt, 0.1, 0.4));
        for (const [x, r, f] of [[280, -0.08, chatA(2, 0, 1)], [800, 0.08, chatB(1)]]) { if (sc <= 0) continue; ctx.save(); ctx.translate(x, 760); ctx.scale(sc, sc); K.phone(0, 0, 0.72, f, r); ctx.restore(); }
        if (lt > ch) K.pill('CHAT APP', 540, 1140, 60, C.ink, C.white, E(seg(lt, ch, ch + 0.25)));
        if (lt > wa) for (let i = 0; i < 2; i++) {
          const k = seg(lt, wa + i * 0.45, wa + i * 0.45 + 0.5); if (k <= 0 || k >= 1) continue;
          const u = eio(k), dir = i ? -1 : 1;
          K.bubble(lerp(540 - 260 * dir, 540 + 260 * dir, u), 560 - Math.sin(u * Math.PI) * 180, 0.7, i ? 'Hey!' : 'Hi!', 1, 0, i ? C.white : '#C9EFC0', C.ink, 56);
        }
      } });
    cue(st + 0.05, 'pop', { gain: 0.35 }); cue(st + 0.15, 'pop', { gain: 0.25 }); cue(st + ch, 'pop', { gain: 0.28 }); cue(st + wa, 'zip', { gain: 0.2 }); cue(st + wa + 0.45, 'zip', { gain: 0.18 });
  }

  // ── 2 · Think of a post office that never closes. ──
  {
    const st = cut(1), po = at('post', 1) - st, ne = at('never', 1) - st, cl = at('closes', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.12, note: 'post office building; POST OFFICE pill on "post"; sky turns to night on "never" (still lit); OPEN 24/7 sign pops on "closes"',
      draw(lt, d, t) {
        const night = lt > ne ? 1 : 0;
        if (night) bg('#2A3A5C', '#1F2A44'); else bg();
        if (night) { circle(860, 330, 70, '#FFF3C4'); circle(890, 310, 60, '#1F2A44'); for (let i = 0; i < 9; i++) circle(80 + rnd(i) * 920, 120 + rnd(i + 9) * 420, 6, '#FFF3C4'); } else circle(860, 330, 70, C.yellow);
        rr(-300, 1110, 1680, 1200, 0); ctx.fillStyle = '#9FB7A0'; ctx.fill();
        K.postOffice(540, 1120, 1, t, E(seg(lt, cl, cl + 0.3)));
        if (lt > po) K.pill('POST OFFICE', 540, 230, 62, C.yellow, C.ink, E(seg(lt, po, po + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + po, 'pop', { gain: 0.3 }); cue(st + ne, 'tock', { gain: 0.18 }); cue(st + ne + 0.33, 'tock', { gain: 0.18 }); cue(st + cl, 'pop', { gain: 0.32 });
  }

  // shared network scene
  const net = (t, pa = 1, pb = 1, glowA = 0, glowB = 0, scrA = chatA(0, 0, 0), scrB = chatB(0)) => {
    K.openLine(...LA, pa, t, glowA ? C.yellow : GREEN); K.openLine(...LB, pb, t, glowB ? C.yellow : GREEN);
    K.server(SV[0], SV[1], 0.55, t);
    K.phone(PA[0], PA[1], 0.55, scrA); K.phone(PB[0], PB[1], 0.55, scrB);
  };

  // ── 3 · Every phone keeps an open line to the chat server, ──
  {
    const st = cut(2), ph = at('phone', 2) - st, op = at('open', 2) - st, sv = at('server', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 700], zoom: 0.1, note: 'two phones pop on "phone"; open lines draw up to the server on "open"; OPEN LINE pill; CHAT SERVER pill on "server"',
      draw(lt, d, t) {
        bg();
        const p = eio(seg(lt, op, op + 0.5));
        K.openLine(...LA, p, t); K.openLine(...LB, p, t);
        const ss = E(seg(lt, 0, 0.3)); if (ss > 0) K.server(SV[0], SV[1], 0.55 * ss, t);
        const ps = E(seg(lt, ph - 0.1, ph + 0.2)); if (ps > 0) { K.phone(PA[0], PA[1], 0.55 * ps, chatA(0, 0, 0)); K.phone(PB[0], PB[1], 0.55 * ps, chatB(0)); }
        if (lt > op) K.pill('OPEN LINE', 540, 820, 50, GREEN, C.white, E(seg(lt, op + 0.2, op + 0.45)));
        if (lt > sv) K.pill('CHAT SERVER', 540, 160, 54, C.ink, C.white, E(seg(lt, sv, sv + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ph, 'pop', { gain: 0.28 }); cue(st + op, 'slide', { dur: 0.5, gain: 0.14 }); cue(st + sv, 'pop', { gain: 0.28 });
  }

  // ── 4 · so messages flow both ways instantly. ──
  {
    const st = cut(3), fl = at('flow', 3) - st, bo = at('both', 3) - st, ins = at('instantly', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 700], zoom: 0.12, note: 'message cards stream up and down the open lines from "flow" (both directions from "both"); INSTANTLY pill on "instantly"',
      draw(lt, d, t) {
        bg(); net(t);
        if (lt > fl) for (let i = 0; i < 6; i++) {
          if (i % 2 && lt < bo) continue;
          const ph = ((lt - fl) * 1.4 + i / 6) % 1, up = i % 2 === 0;
          const [ax, ay] = at2(LA, up ? ph : 1 - ph), [bx, by] = at2(LB, up ? 1 - ph : ph);
          K.msgCard(ax, ay, 0.5, up ? C.yellow : C.pink); K.msgCard(bx, by, 0.5, up ? C.pink : C.yellow);
        }
        if (lt > ins) K.pill('INSTANTLY', 540, 160, 60, C.yellow, C.ink, E(seg(lt, ins, ins + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + fl, 'bubbles', { dur: 0.8, gain: 0.12 }); cue(st + ins, 'zip', { gain: 0.24 });
  }

  // ── 5 · Hit send, and your message reaches the server first. (two shots) ──
  {
    const st = cut(4), se = at('send', 4) - st, me = at('message', 4);
    const s2 = me - 0.06;
    add({ id: 'S05', at: st, cam: [540, 650], zoom: 0.14, note: 'close-up chat; "See you at 8?" typed; finger taps SEND on "send", bubble appears (no ticks yet)',
      draw(lt, d, t) {
        warm();
        const typed = lt < se ? MSG.slice(0, Math.floor(lerp(0, MSG.length, seg(lt, 0, Math.max(0.2, se - 0.1))))) : '';
        K.phone(540, 720, 1.1, chatA(0, 0, lt > se ? E(seg(lt, se, se + 0.2)) : 0, typed, lt > se && lt < se + 0.3 ? 1 : 0));
        const fx = 540 + 122 * 1.1, fy = 720 + 298 * 1.1;
        K.tapFinger(fx + 40, fy + 10, eo(seg(lt, 0, se)), lt > se ? 1 : 0);
        if (lt > se) { K.ripple(fx, fy, seg(lt, se, se + 0.5)); K.pill('SEND', 540, 180, 60, GREEN, C.white, E(seg(lt, se, se + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + se, 'pop', { gain: 0.32 });
    const sv = at('server', 4) - s2, fi = at('first', 4) - s2;
    add({ id: 'S05b', at: s2, cam: [540, 650], zoom: 0.12, note: 'network: your message card rides YOUR line up into the server (arrives on "server"); server glows; SERVER FIRST pill on "first"',
      draw(lt, d, t) {
        bg(); net(t, 1, 1, 1, 0, chatA(0, 0, 1));
        const k = eio(seg(lt, 0.05, sv + 0.1));
        if (k < 1) { const [x, y] = at2(LA, k); K.msgCard(x, y, 0.7, C.yellow); }
        if (lt > sv + 0.1) K.burst(SV[0], SV[1], 2, clamp(1 - (lt - sv - 0.1) * 2));
        if (lt > fi) K.pill('SERVER FIRST', 540, 160, 56, C.yellow, C.ink, E(seg(lt, fi, fi + 0.25)));
      } });
    cue(s2, 'whoosh'); cue(s2 + 0.05, 'slide', { dur: sv, gain: 0.14 }); cue(s2 + sv + 0.1, 'thud', { gain: 0.24 }); cue(s2 + fi, 'pop', { gain: 0.28 });
  }

  // ── 6 · That's one grey tick. ──
  {
    const st = cut(5), on = at('one', 5) - st, ti = at('tick', 5) - st;
    add({ id: 'S06', at: st, cam: [600, 720], zoom: 0.14, note: 'your phone left; bubble gets 1 grey tick on "one"; big grey tick right; SENT pill on "tick"',
      draw(lt, d, t) {
        warm();
        K.phone(320, 740, 0.95, chatA(lt > on ? 1 : 0, 0, 1));
        if (lt > on) K.ticks(800, 620, 3.2, 1, 0, E(seg(lt, on, on + 0.3)));
        if (lt > ti) K.pill('SENT', 800, 830, 64, C.ink, C.white, E(seg(lt, ti, ti + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + on, 'pop', { gain: 0.34 }); cue(st + ti, 'pop', { gain: 0.24 });
  }

  // ── 7 · The server finds your friend's open line and passes it on. (two shots) ──
  {
    const st = cut(6), fi = at('finds', 6) - st, fr = at("friend's", 6) - st, op = at('open', 6) - st;
    const FR = [[200, 1040, 'MIA'], [540, 1040, 'SAM'], [880, 1040, 'JO']];
    const LN = FR.map(([x, y]) => [x, y - 150, SV[0] + (x - 540) * 0.25, SV[1] + 150]);
    add({ id: 'S07', at: st, cam: [540, 700], zoom: 0.1, note: 'server top, three friends\' phones with open lines; a yellow scan ring hops MIA→JO→SAM from "finds", lands on SAM on "friend\'s"; SAM\'s line turns yellow on "open"',
      draw(lt, d, t) {
        bg();
        LN.forEach((l, i) => K.openLine(...l, 1, t, i === 1 && lt > op ? C.yellow : GREEN, 16));
        K.server(SV[0], SV[1], 0.55, t);
        FR.forEach(([x, y, n]) => { K.phone(x, y, 0.34, () => K.chatTicks(n, [])); K.pill(n, x, y + 175, 40, C.white, C.ink); });
        if (lt > fi) {
          const seq = [0, 2, 1], k = lt > fr ? 2 : Math.min(1, Math.floor((lt - fi) / Math.max(0.1, (fr - fi) / 2)));
          const [x, y] = FR[seq[k]];
          ctx.save(); ctx.lineWidth = 14; ctx.strokeStyle = C.yellow; ctx.beginPath(); ctx.arc(x, y, 160 + Math.sin(lt * 10) * 8, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        }
        if (lt > fr) K.pill('YOUR FRIEND', 540, 160, 56, C.yellow, C.ink, E(seg(lt, fr, fr + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + fi, 'tock', { gain: 0.18 }); cue(st + fi + (fr - fi) / 2, 'tock', { gain: 0.18 }); cue(st + fr, 'pop', { gain: 0.3 });
    const s2 = at('passes', 6) - 0.06;
    add({ id: 'S07b', at: s2, cam: [540, 760], zoom: 0.12, note: 'network: the message rides from the server down SAM\'s line into his phone; his chat shows the bubble; PASSED ON pill',
      draw(lt, d, t) {
        bg();
        const k = eio(seg(lt, 0.05, 0.5));
        net(t, 1, 1, 0, 1, chatA(1, 0, 1), chatB(k >= 1 ? E(seg(lt, 0.5, 0.7)) : 0));
        if (k < 1) { const [x, y] = at2(LB, 1 - k); K.msgCard(x, y, 0.7, C.yellow); }
        if (lt > 0.5) { K.burst(PB[0], PB[1] - 100, 1.6, clamp(1 - (lt - 0.5) * 2)); K.pill('PASSED ON', 540, 160, 56, GREEN, C.white, E(seg(lt, 0.5, 0.75))); }
      } });
    cue(s2, 'whoosh'); cue(s2 + 0.05, 'slide', { dur: 0.45, gain: 0.14 }); cue(s2 + 0.5, 'plop', { gain: 0.28 });
  }

  // ── 8 · Two ticks: delivered. ──
  {
    const st = cut(7), tw = at('two', 7) - st, de = at('delivered', 7) - st;
    add({ id: 'S08', at: st, cam: [600, 720], zoom: 0.14, note: 'your phone; bubble ticks go 1 → 2 grey on "two"; big double grey tick; DELIVERED pill on "delivered"',
      draw(lt, d, t) {
        warm();
        K.phone(320, 740, 0.95, chatA(lt > tw ? 2 : 1, 0, 1));
        K.ticks(800, 620, 3.2, lt > tw ? 2 : 1, 0, lt > tw ? lerp(1.3, 1, eo(seg(lt, tw, tw + 0.25))) : 1);
        if (lt > de) K.pill('DELIVERED', 800, 830, 60, GREEN, C.white, E(seg(lt, de, de + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + tw, 'pop', { gain: 0.34 }); cue(st + de, 'sparkle', { dur: 0.4, gain: 0.2 });
  }

  // ── 9 · But what if their app is closed? ──
  {
    const st = cut(8), ap = at('app', 8) - st, cl = at('closed', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 700], zoom: 0.12, note: 'SAM\'s phone: chat app on screen; on "app" it pulses; on "closed" it drops to the lock screen, his open line snaps red + red X; APP CLOSED pill',
      draw(lt, d, t) {
        bg();
        const off = lt > cl;
        K.openLine(560, 520, 420, 380, off ? 0.45 : 1, t, off ? C.red : GREEN);
        K.server(330, 330, 0.4, t);
        const pu = lt > ap && !off ? 1 + 0.05 * Math.sin((lt - ap) * 18) : 1;
        ctx.save(); ctx.translate(680, 860); ctx.scale(pu, pu);
        K.phone(0, 0, 0.75, off ? () => K.lockScreen([], t, true) : chatB(1));
        ctx.restore();
        if (off) { K.redX(560, 520, 0.5 * E(seg(lt, cl, cl + 0.2)), 1); K.pill('APP CLOSED', 540, 160, 58, C.red, C.white, E(seg(lt, cl, cl + 0.25))); }
        else if (lt > ap) K.pill('SAM\'S APP', 540, 160, 56, C.white, C.ink, E(seg(lt, ap, ap + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ap, 'pop', { gain: 0.25 }); cue(st + cl, 'slam', { gain: 0.3 });
  }

  // ── 10 · The server holds your message in a queue, ──
  {
    const st = cut(9), ho = at('holds', 9) - st, qu = at('queue', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 700], zoom: 0.1, note: 'server top; queue tube; your message card slides in and stops on "holds"; QUEUE pill on "queue"; SAM\'s sleeping lock-screen phone below',
      draw(lt, d, t) {
        bg();
        K.server(540, 330, 0.42, t);
        K.queueTube(130, 950, 700, 170, 1, null);
        const k = eo(seg(lt, 0.05, ho));
        K.msgCard(lerp(60, 840, k), 700, 0.9, C.yellow);
        K.phone(540, 1030, 0.38, () => K.lockScreen([], t, true)); K.zzz(640, 900, 1.3, t, 1);
        if (lt > ho) K.pill('HELD', 840, 560, 46, C.ink, C.white, E(seg(lt, ho, ho + 0.25)));
        if (lt > qu) K.pill('QUEUE', 320, 560, 56, C.yellow, C.ink, E(seg(lt, qu, qu + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.6, gain: 0.14 }); cue(st + ho, 'thud', { gain: 0.24 }); cue(st + qu, 'pop', { gain: 0.28 });
  }

  // ── 11 · and sends a push notification. ──
  {
    const st = cut(10), pu = at('push', 10) - st, no = at('notification', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 700], zoom: 0.14, note: 'SAM\'s lock screen close-up; bell rings on "push"; banner "Alex: See you at 8?" slides down on "notification"; PUSH pill',
      draw(lt, d, t) {
        warm();
        K.phone(540, 760, 1.05, () => K.lockScreen([['Alex', MSG, GREEN, eo(seg(lt, no, no + 0.35))]], t, true));
        if (lt > pu) { K.bell(880, 300, 0.8, 1, 1, t); K.pill('PUSH', 260, 220, 64, C.yellow, C.ink, E(seg(lt, pu, pu + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + pu, 'pop', { gain: 0.3 }); cue(st + no, 'slide', { dur: 0.35, gain: 0.14 }); cue(st + no + 0.35, 'pop', { gain: 0.25 });
  }

  // ── 12 · When they reconnect, it's delivered, then deleted from the server. (two shots) ──
  {
    const st = cut(11), re = at('reconnect', 11) - st, de = at('delivered', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 700], zoom: 0.12, note: 'SAM\'s phone opens the chat; open line redraws green on "reconnect"; queued message leaves the server and rides down into his phone on "delivered"',
      draw(lt, d, t) {
        bg();
        const on = lt > re, p = eio(seg(lt, re, re + 0.35));
        K.openLine(...LB, p, t);
        K.server(SV[0], SV[1], 0.55, t);
        const k = eio(seg(lt, de - 0.3, de + 0.2));
        K.phone(PB[0], PB[1], 0.55, on ? chatB(k >= 1 ? 1 : 0) : () => K.lockScreen([], t, true));
        if (k > 0 && k < 1) { const [x, y] = at2(LB, 1 - k); K.msgCard(x, y, 0.7, C.yellow); }
        else if (k <= 0) K.msgCard(SV[0] + 90, SV[1] + 150, 0.7, C.yellow);
        if (on) K.pill('RECONNECTED', 300, 760, 46, GREEN, C.white, E(seg(lt, re, re + 0.25)));
        if (lt > de + 0.2) K.pill('DELIVERED', 540, 160, 58, GREEN, C.white, E(seg(lt, de + 0.2, de + 0.45)));
      } });
    cue(st, 'whoosh'); cue(st + re, 'slide', { dur: 0.35, gain: 0.14 }); cue(st + de - 0.3, 'slide', { dur: 0.5, gain: 0.14 }); cue(st + de + 0.2, 'plop', { gain: 0.28 });
    const s2 = at('then', 11) - 0.06, dl = at('deleted', 11) - s2, sv = at('server', 11) - s2;
    add({ id: 'S12b', at: s2, cam: [540, 650], zoom: 0.12, note: 'big server with the server\'s copy of the message on top; it poofs away on "deleted"; DELETED pill; FROM THE SERVER pill',
      draw(lt, d, t) {
        bg();
        K.server(540, 820, 0.8, t);
        if (lt < dl) K.msgCard(540, 470, 1.2, C.yellow, null, Math.sin(lt * 6) * 0.05);
        K.poof(540, 470, 1.6, seg(lt, dl, dl + 0.6));
        if (lt > dl) K.pill('DELETED', 540, 200, 64, C.ink, C.white, E(seg(lt, dl, dl + 0.25)));
        if (lt > sv) K.pill('FROM THE SERVER', 540, 310, 44, C.white, C.ink, E(seg(lt, sv, sv + 0.25)));
      } });
    cue(s2, 'whoosh'); cue(s2 + dl, 'sparkle', { dur: 0.5, gain: 0.2 }); cue(s2 + sv, 'pop', { gain: 0.24 });
  }

  // ── 13 · Blue ticks mean they read it. ──
  {
    const st = cut(12), bl = at('blue', 12) - st, rd = at('read', 12) - st;
    add({ id: 'S13', at: st, cam: [600, 720], zoom: 0.14, note: 'your phone; ticks turn blue on "blue"; big blue double tick; READ pill on "read"',
      draw(lt, d, t) {
        warm();
        const b = lt > bl ? 1 : 0;
        K.phone(320, 740, 0.95, chatA(2, b, 1));
        K.ticks(800, 620, 3.2, 2, b, b ? lerp(1.3, 1, eo(seg(lt, bl, bl + 0.25))) : 1);
        if (lt > rd) K.pill('READ', 800, 830, 64, TBLUE, C.white, E(seg(lt, rd, rd + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + bl, 'pop', { gain: 0.34 }); cue(st + rd, 'sparkle', { dur: 0.4, gain: 0.2 });
  }

  // ── 14 · Always connected, never lost. ──
  {
    const st = cut(13), al = at('always', 13) - st, ne = at('never', 13) - st;
    add({ id: 'S14', at: st, cam: [600, 720], zoom: 0.1, note: 'hero left grins, winks on "never"; right: server + phone joined by a green open line with cards flowing; ALWAYS ON / NEVER LOST pills + tick',
      draw(lt, d, t) {
        warm();
        K.openLine(800, 820, 800, 520, 1, t);
        for (let i = 0; i < 3; i++) { const ph = (lt * 1.2 + i / 3) % 1; K.msgCard(800, lerp(800, 540, i % 2 ? ph : 1 - ph), 0.45, i % 2 ? C.yellow : C.pink); }
        K.server(800, 400, 0.4, t); K.phone(800, 950, 0.4, chatA(2, 1, 1));
        K.man({ x: 260, y: 1000, s: 0.6, arm: K.ARM.point, armL: K.ARM.down, finger: 0, eyes: lt > ne ? 'wink' : 'n', mouth: 'grin' });
        if (lt > al) K.pill('ALWAYS ON', 280, 230, 50, GREEN, C.white, E(seg(lt, al, al + 0.25)));
        if (lt > ne) { K.pill('NEVER LOST', 800, 160, 54, C.yellow, C.ink, E(seg(lt, ne, ne + 0.25))); K.okTick(990, 820, 0.6 * E(seg(lt, ne + 0.1, ne + 0.35))); }
      } });
    cue(st, 'whoosh'); cue(st + al, 'pop', { gain: 0.28 }); cue(st + ne, 'pop', { gain: 0.32 });
  }

  // ── 15 · Tomorrow: design a news feed like Instagram. ──
  {
    const st = cut(14), to = at('tomorrow', 14) - st, ne = at('news', 14) - st, ig = at('instagram', 14) - st;
    add({ id: 'S15', at: st, cam: [540, 720], zoom: 0.08, note: 'teaser: DAY 27/30 on "tomorrow"; phone pops at the cut, photo feed fills + NEWS FEED pill on "news"; hearts float up on "Instagram"; NEWS FEED pill',
      draw(lt, d, t) {
        bg();
        if (lt > to) K.pill('DAY 27 / 30', 540, 200, 60, C.yellow, C.ink, E(seg(lt, to, to + 0.25)));
        const sc = E(seg(lt, 0.05, 0.35));
        if (sc > 0) { ctx.save(); ctx.translate(540, 740); ctx.scale(sc, sc); K.phone(0, 0, 0.85, () => K.feedScreen(seg(lt, ne, ne + 0.8), t)); ctx.restore(); }
        if (lt > ne) K.pill('NEWS FEED', 540, 1150, 56, C.ink, C.white, E(seg(lt, ne, ne + 0.25)));
        if (lt > ig) for (let i = 0; i < 5; i++) { const u = seg(lt, ig + i * 0.15, ig + i * 0.15 + 1.1); if (u > 0 && u < 1) K.heart(lerp(780, 860 + (rnd(i) - 0.5) * 160, u), lerp(900, 420, u), 0.45 * (1 - u * 0.3)); }
      } });
    cue(st, 'whoosh'); cue(st + to, 'pop', { gain: 0.3 }); cue(st + ne, 'pop', { gain: 0.28 }); cue(st + ig, 'sparkle', { dur: 0.6, gain: 0.2 });
  }

  return { shots: S, cues: CUES };
}
