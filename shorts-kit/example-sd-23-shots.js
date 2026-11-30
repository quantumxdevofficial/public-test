// (23/30) HEALTH CHECKS AND FAILOVER: the shot list. Analogy: a coach on the sideline checking on players + a substitute.
// The load balancer pings each server every few seconds; healthy ones answer "I'm OK". Miss a few checks in a row →
// marked unhealthy, users stop going there. Main dies → backup takes over = failover, like a sub from the bench, so the
// game never stops. Checks keep going; once it recovers it's put back in. Loop: check often, swap fast. Tease: consistent hashing.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, fillAll, circle, ell, line, rr, bigText } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const E = (v) => (v <= 0 ? 0 : eob(v));
const GREEN = '#5BAE6A', BLUE = '#3A7BD5', ORANGE = '#F29A3A', PURPLE = '#8A63D2', GREY = '#9AA1AC';
const bg = (ring = '#CFE8F3', base = C.sky) => { fillAll(base); circle(540, 760, 560, ring); };
const warm = () => bg('#F7E3C8', C.bg);

// ── server farm: load balancer on top, three servers below ──
const LB = [540, 360], SX = [220, 540, 860], SY = 880, SS = 0.46;
const LBOUT = [540, 440], STOP = (i) => [SX[i], SY - 240 * SS - 20];
/** o: { dead: [hit per server], off: [0..1 route cut per server], flow: users-dot speed or 0, pings: phase or null,
 *   noReply: [bool], dots: [status 0/1 or null], lbA: lb scale } */
function farm(lt, t, o = {}) {
  const dead = o.dead || [0, 0, 0], off = o.off || [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    const [tx, ty] = STOP(i);
    ctx.save(); ctx.globalAlpha = lerp(0.45, 0.12, off[i]);
    line([LBOUT, [tx, ty]], off[i] > 0.5 ? C.red : C.ink, 8); ctx.restore();
  }
  K.lbBox(LB[0], LB[1], 0.8 * (o.lbA ?? 1), t);
  for (let i = 0; i < 3; i++) {
    if (dead[i] > 0) K.crashServer(SX[i], SY, SS, t, dead[i]); else K.server(SX[i], SY, SS, t + i);
    if (o.dots && o.dots[i] != null) K.statusDot(SX[i] + 62, SY - 100, 24, o.dots[i]);
  }
  if (o.flow) for (let i = 0; i < 3; i++) {
    if (off[i] > 0.5) continue;
    for (let k = 0; k < 2; k++) { const u = ((lt * o.flow + k * 0.5 + i * 0.17) % 1); const [tx, ty] = STOP(i); K.dataDot(LBOUT[0], LBOUT[1], tx, ty, 0, u, [BLUE, ORANGE, C.pink][i], 18); }
  }
  if (o.pings != null) for (let i = 0; i < 3; i++) {
    const u = ((o.pings + i * 0.12) % 1), [tx, ty] = STOP(i);
    if (u < 0.6) { const k = u / 0.6, x = lerp(LBOUT[0], tx, k), y = lerp(LBOUT[1], ty, k); circle(x, y, 22, C.ink); circle(x, y, 15, C.yellow); }
    else if (!(o.noReply && o.noReply[i])) K.pingRing(tx, ty + 10, 70, (u - 0.6) / 0.4, GREEN);
  }
}
// tiny football
function ball(x, y, r, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  circle(0, 0, r + 6, C.ink); circle(0, 0, r, C.white);
  ctx.beginPath(); for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5 - Math.PI / 2; ctx.lineTo(Math.cos(a) * r * 0.38, Math.sin(a) * r * 0.38); } ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
  ctx.restore();
}
const COACH = { x: 250, y: 1010, s: 0.6 };
function coach(o = {}) {
  K.man({ x: COACH.x, y: COACH.y, s: COACH.s, arm: o.arm || K.ARM.hip, armL: K.ARM.down, eyes: o.eyes, mouth: o.mouth || 'smile', brow: o.brow, finger: o.finger });
  K.whistle(COACH.x, COACH.y, COACH.s, o.blow || 0);
  K.coachCap(COACH.x, COACH.y, COACH.s);
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (w, i) => Wd(w, i);

  // ── 1 · How does an app know one of its servers just died? ──
  {
    const st = cut(0), kn = at('know', 0) - st, sv = at('servers', 0) - st, di = at('died', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 700], zoom: 0.1, note: 'DAY 23/30; farm with users flowing; "?" on the lb on "know"; middle server crashes on "died" + red X',
      draw(lt, d, t) {
        bg();
        farm(lt, t, { flow: 0.9, dead: [0, lt > di ? (lt - di) * 3 : 0, 0], off: [0, lt > di ? 1 : 0, 0] });
        K.pill('DAY 23 / 30', 540, 170, 60, C.yellow, C.ink, E(seg(lt, 0, 0.25)));
        if (lt > kn) bigText('?', 760, 280, 150, C.yellow, 0.15, E(seg(lt, kn, kn + 0.25)));
        if (lt > di) K.redX(SX[1], SY, lerp(0.9, 0.38, eo(seg(lt, di, di + 0.2))), 1);
        if (lt > sv && lt < di) K.pill('3 SERVERS', 540, 1130, 50, C.ink, C.white, E(seg(lt, sv, sv + 0.25)));
        if (lt > di) K.pill('SERVER DOWN', 540, 1130, 54, C.red, C.white, E(seg(lt, di, di + 0.25)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.35 }); cue(st + kn, 'pop', { gain: 0.25 }); cue(st + di, 'slam', { gain: 0.32 });
  }

  // ── 2 · It uses health checks. ──
  {
    const st = cut(1), he = at('health', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 700], zoom: 0.14, note: 'big heartbeat monitor card, green line beating; server icon beside; HEALTH CHECKS label on "health"',
      draw(lt, d, t) {
        warm();
        K.ecgCard(540, 640, 1.35, t, 1, null, E(seg(lt, 0, 0.3)));
        K.server(540, 1050, 0.36 * E(seg(lt, 0.1, 0.4)), t);
        K.statusDot(600, 990, 22, 1, E(seg(lt, 0.3, 0.5)));
        if (lt > he) K.pill('HEALTH CHECKS', 540, 330, 66, C.yellow, C.ink, E(seg(lt, he, he + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.25, 'heartbeat', { gain: 0.5 }); cue(st + he, 'pop', { gain: 0.3 }); cue(st + he + 0.6, 'heartbeat', { gain: 0.5 });
  }

  // ── 3 · Picture a coach on the sideline, ──
  {
    const st = cut(2), co = at('coach', 2) - st, si = at('sideline', 2) - st;
    add({ id: 'S03', at: st, cam: [420, 850], zoom: 0.1, note: 'football pitch; coach (cap + whistle) slides in on the left on "coach"; two players on the field; SIDELINE line flashes yellow',
      draw(lt, d, t) {
        K.pitch(760);
        if (lt > si) { ctx.save(); ctx.globalAlpha = 0.8 * clamp(1 - (lt - si - 0.6)); ctx.fillStyle = C.yellow; ctx.fillRect(-300, 780, W + 600, 12); ctx.restore(); }
        K.athlete(620, 960, 0.75, { col: C.red, num: 7, run: lt * 9 });
        K.athlete(860, 900, 0.65, { col: C.red, num: 10, run: lt * 9 + 1.5 });
        const cx = lerp(-250, 0, eo(seg(lt, co - 0.3, co + 0.1)));
        ctx.save(); ctx.translate(cx, 0); coach(); ctx.restore();
        if (lt > co) K.pill('COACH', 250, 470, 54, C.ink, C.white, E(seg(lt, co, co + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + co - 0.2, 'slide', { dur: 0.4, gain: 0.18 }); cue(st + co, 'pop', { gain: 0.3 });
  }

  // ── 4 · asking every player, you good? ──
  {
    const st = cut(3), ev = at('every', 3) - st, go = at('good', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 780], zoom: 0.08, note: 'coach blows whistle, points; "YOU GOOD?" bubble on "good"; players stop and look at him; yellow rings on each player from "every"',
      draw(lt, d, t) {
        K.pitch(760);
        K.athlete(620, 960, 0.75, { col: C.red, num: 7, face: -1 });
        K.athlete(860, 900, 0.65, { col: C.red, num: 10, face: -1 });
        if (lt > ev) [[620, 770, 0], [860, 735, 0.15]].forEach(([x, y, dl]) => K.pingRing(x, y, 110, (lt - ev - dl) % 1.2));
        coach({ arm: lt > go ? K.ARM.point : K.ARM.mouth, blow: lt < go ? 1 : 0, mouth: lt > go ? 'o' : 'flat', finger: lt > go ? 0.9 : null });
        if (lt > go) K.bubble(360, 470, 1, 'YOU GOOD?', E(seg(lt, go, go + 0.25)), -1, C.white, C.ink, 64);
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'sparkle', { dur: 0.3, gain: 0.15 }); cue(st + ev, 'pop', { gain: 0.25 }); cue(st + go, 'pop', { gain: 0.32 });
  }

  // ── 5 · Thumbs up? Keep playing. ──
  {
    const st = cut(4), th = at('thumbs', 4) - st, pl = at('playing', 4) - st;
    add({ id: 'S05', at: st, cam: [700, 820], zoom: 0.12, note: 'close on the two players: thumbs up on "thumbs", green ticks; they run off on "playing"',
      draw(lt, d, t) {
        K.pitch(760);
        const runX = lt > pl ? (lt - pl) * 110 : 0;
        [[620, 960, 0.85, 7, 0], [880, 920, 0.75, 10, 0.12]].forEach(([x, y, s, n, dl]) => {
          const up = E(seg(lt, th + dl, th + dl + 0.25)), down = lt > pl ? 1 : 0;
          K.athlete(x + runX, y, s, { col: C.red, num: n, thumb: down ? 0 : up, run: down ? lt * 10 + n : null });
          if (lt > th + dl) K.okTick(x + runX, y - 330 * s, 0.9 * E(seg(lt, th + dl, th + dl + 0.2)));
        });
        if (lt > pl) K.pill('KEEP PLAYING', 540, 1150, 54, GREEN, C.white, E(seg(lt, pl, pl + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + th, 'pop', { gain: 0.3 }); cue(st + th + 0.12, 'pop', { gain: 0.25 }); cue(st + pl, 'zip', { gain: 0.2 });
  }

  // ── 6 · Load balancers do the same thing, ──
  {
    const st = cut(5), ba = at('balancers', 5) - st, sa = at('same', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 600], zoom: 0.1, note: 'farm; coach cap drops onto the load balancer on "balancers"; SAME IDEA pill on "same"',
      draw(lt, d, t) {
        bg();
        farm(lt, t, { lbA: E(seg(lt, 0, 0.3)) });
        if (lt > ba) { const y = lerp(-100, LB[1] - 70, eo(seg(lt, ba, ba + 0.3))); ctx.save(); ctx.translate(LB[0], y); ctx.scale(0.9, 0.9);
          ctx.beginPath(); ctx.arc(0, 0, 112, Math.PI, Math.PI * 2); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); rr(-30, -16, 210, 26, 13); ctx.fill(); circle(0, -112, 12, C.white); ctx.restore(); }
        if (lt > ba) K.pill('LOAD BALANCER', 540, 1130, 52, C.ink, C.white, E(seg(lt, ba, ba + 0.25)));
        if (lt > sa) K.pill('SAME IDEA', 540, 170, 60, C.yellow, C.ink, E(seg(lt, sa, sa + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ba + 0.3, 'thud', { gain: 0.25 }); cue(st + sa, 'pop', { gain: 0.3 });
  }

  // ── 7 · pinging each server every few seconds, ──
  {
    const st = cut(6), pi = at('pinging', 6) - st, fe = at('few', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 650], zoom: 0.08, note: 'yellow pings fly from the lb to each server and ring on arrival from "pinging"; EVERY FEW SECONDS pill + stopwatch on "few"',
      draw(lt, d, t) {
        bg();
        farm(lt, t, { pings: lt > pi ? (lt - pi) * 1.1 : null });
        if (lt > pi) K.pill('PING!', 540, 190, 60, C.yellow, C.ink, E(seg(lt, pi, pi + 0.25)));
        if (lt > fe) { K.stopwatch(220, 1130, 0.24 * E(seg(lt, fe, fe + 0.25)), lt * 5); K.pill('EVERY FEW SECONDS', 620, 1130, 46, C.ink, C.white, E(seg(lt, fe, fe + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + pi, 'pop', { gain: 0.25 }); cue(st + pi + 0.9, 'pop', { gain: 0.2 }); cue(st + fe, 'tock', { gain: 0.3 });
  }

  // ── 8 · and a healthy server answers, I'm OK. ──
  {
    const st = cut(7), he = at('healthy', 7) - st, an = at('answers', 7) - st, ok = at('ok', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 650], zoom: 0.08, note: 'pings continue; green dots on each server from "healthy"; "I\'M OK" bubbles pop over each server from "answers"; 200 OK pill on "ok"',
      draw(lt, d, t) {
        bg();
        farm(lt, t, { pings: lt * 1.1 + 0.3, dots: lt > he ? [1, 1, 1] : null });
        if (lt > an) SX.forEach((x, i) => K.bubble(x, 600, 0.55, "I'M OK", E(seg(lt, an + i * 0.12, an + 0.25 + i * 0.12)), 0, GREEN, C.white, 56));
        if (lt > ok) K.pill('200 OK', 540, 1130, 60, GREEN, C.white, E(seg(lt, ok, ok + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + he, 'pop', { gain: 0.25 }); cue(st + an, 'pop', { gain: 0.25 }); cue(st + an + 0.24, 'pop', { gain: 0.22 }); cue(st + ok, 'sparkle', { dur: 0.4, gain: 0.2 });
  }

  // ── 9 · But if one misses a few checks in a row, ──
  {
    const st = cut(8), on = at('one', 8) - st, mi = at('misses', 8) - st, ch = at('checks', 8) - st, ro = at('row', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 800], zoom: 0.14, note: 'middle server freezes on "one" (no reply ring); strike badges 1, 2, 3 pop under it on "misses", "checks", "row"',
      draw(lt, d, t) {
        bg();
        const hit = lt > on ? 1 + (lt - on) : 0;
        farm(lt, t, { pings: lt * 1.3, dead: [0, hit, 0], noReply: [0, lt > on, 0], dots: [1, lt > on ? 0 : 1, 1] });
        [mi, ch, ro].forEach((w, k) => { if (lt > w) K.countBadge(440 + k * 100, 1120, 38, k + 1, C.red, E(seg(lt, w, w + 0.2))); });
        if (lt > on) K.pill('NO ANSWER', 540, 190, 56, C.red, C.white, E(seg(lt, on, on + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + on, 'boing', { gain: 0.2 }); cue(st + mi, 'tock', { gain: 0.35 }); cue(st + ch, 'tock', { gain: 0.35 }); cue(st + ro, 'tock', { gain: 0.4 });
  }

  // ── 10 · it's marked unhealthy, and users stop going there. ──
  {
    const st = cut(9), un = at('unhealthy', 9) - st, us = at('users', 9) - st, th = at('there', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 760], zoom: 0.08, note: 'UNHEALTHY tag on the middle server; from "users" user dots flow only to the two healthy servers, route to the middle turns red + X on "there"',
      draw(lt, d, t) {
        bg();
        const cutR = lt > th ? 1 : 0;
        farm(lt, t, { dead: [0, 2, 0], dots: [1, 0, 1], flow: lt > us ? 0.9 : 0, off: [0, cutR, 0] });
        if (lt > us) [[200, 170, BLUE], [330, 150, ORANGE], [750, 150, C.pink], [880, 170, PURPLE]].forEach(([x, y, c], k) => K.personIcon(x, y, 0.8 * E(seg(lt, us + k * 0.05, us + 0.25 + k * 0.05)), c));
        if (lt > un) K.tag('UNHEALTHY', 540, 1130, SX[1], SY + 130, 52, E(seg(lt, un, un + 0.25)));
        if (lt > th) K.redX(540, 600, lerp(0.6, 0.25, eo(seg(lt, th, th + 0.2))), 1);
      } });
    cue(st, 'whoosh'); cue(st + un, 'pop', { gain: 0.3 }); cue(st + us, 'slide', { dur: 0.6, gain: 0.15 }); cue(st + th, 'slam', { gain: 0.25 });
  }

  // ── 11 · If the main server dies, a backup takes over. ──
  {
    const st = cut(10), ma = at('main', 10) - st, di = at('dies', 10) - st, ba = at('backup', 10) - st, ov = at('over', 10) - st;
    const MX = 300, BX = 780, Y = 860;
    add({ id: 'S11', at: st, cam: [540, 760], zoom: 0.08, note: 'MAIN server left (all traffic), BACKUP right (idle, grey). MAIN crashes on "dies"; BACKUP lights on "backup"; traffic route swings to it on "over"',
      draw(lt, d, t) {
        warm();
        const sw = eio(seg(lt, ov - 0.1, ov + 0.3)), tx = lerp(MX, BX, sw);
        ctx.save(); ctx.globalAlpha = 0.5; line([[540, 440], [tx, Y - 150]], C.ink, 10); ctx.restore();
        K.lbBox(540, 360, 0.8, t);
        for (let k = 0; k < 2; k++) { const u = (lt * 0.9 + k * 0.5) % 1; if (lt < di || lt > ov) K.dataDot(540, 440, tx, Y - 150, 0, u, BLUE, 18); }
        if (lt > di) K.crashServer(MX, Y, 0.55, t, (lt - di) * 3); else K.server(MX, Y, 0.55, t);
        const on = lt > ba ? 1 : 0;
        K.server(BX, Y, 0.55, on ? t : 0.3);
        if (!on) { ctx.save(); ctx.globalAlpha = 0.45; rr(BX - 94, Y - 143, 188, 286, 17); ctx.fillStyle = C.bg; ctx.fill(); ctx.restore(); }
        K.statusDot(MX + 70, Y - 110, 24, lt > di ? 0 : 1); K.statusDot(BX + 70, Y - 110, 24, on ? 1 : 0, on ? 1 : 0);
        K.backupTag(MX, Y + 210, 'MAIN', lt > di ? C.red : GREEN, E(seg(lt, ma - 0.1, ma + 0.15)), 44);
        K.backupTag(BX, Y + 210, 'BACKUP', on ? GREEN : GREY, E(seg(lt, ma, ma + 0.25)), 44);
        if (lt > ba) K.burst(BX, Y - 200, 1.6, clamp(1 - (lt - ba) * 2));
      } });
    cue(st, 'whoosh'); cue(st + ma, 'pop', { gain: 0.28 }); cue(st + di, 'slam', { gain: 0.3 }); cue(st + ba, 'sparkle', { dur: 0.4, gain: 0.2 }); cue(st + ov, 'slide', { dur: 0.4, gain: 0.18 });
  }

  // ── 12 · That switch is called failover, ──
  {
    const st = cut(11), sw = at('switch', 11) - st, fa = at('failover', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 720], zoom: 0.14, note: 'MAIN (red) and BACKUP (green) cards swap places on curved arrows on "switch"; big FAILOVER word on "failover"',
      draw(lt, d, t) {
        bg();
        const k = eio(seg(lt, sw - 0.05, sw + 0.45));
        const ax = lerp(300, 780, k), bx = lerp(780, 300, k), ay = 860 - Math.sin(k * Math.PI) * 160, by = 860 + Math.sin(k * Math.PI) * 160;
        K.crashServer(ax, ay, 0.4, t, 2); K.backupTag(ax, ay + 170, 'MAIN', C.red, 1, 40);
        K.server(bx, by, 0.4, t); K.statusDot(bx + 52, by - 80, 20, 1); K.backupTag(bx, by + 170, 'BACKUP', GREEN, 1, 40);
        if (lt > sw && lt < sw + 0.6) { K.arrow(540, 650, 300, 0, clamp(1 - (lt - sw - 0.3) * 3)); K.arrow(540, 1080, 300, Math.PI, clamp(1 - (lt - sw - 0.3) * 3)); }
        if (lt > fa) { K.burst(540, 360, 3, clamp(1 - (lt - fa) * 1.8)); bigText('FAILOVER', 540, 360, 150, C.yellow, -0.04, lerp(1.4, 1, eo(seg(lt, fa, fa + 0.2)))); }
      } });
    cue(st, 'whoosh'); cue(st + sw, 'zip', { gain: 0.22 }); cue(st + fa, 'slam', { gain: 0.28 });
  }

  // ── 13 · like a substitute running on from the bench, ──
  {
    const st = cut(12), su = at('substitute', 12) - st, ru = at('running', 12) - st, be = at('bench', 12) - st;
    add({ id: 'S13', at: st, cam: [600, 860], zoom: 0.08, note: 'pitch with bench right; tired #7 walks off left; #12 on the bench, SUB tag on "substitute", runs onto the field on "running"',
      draw(lt, d, t) {
        K.pitch(760, { bench: true, bx: 860 });
        const off = lt * 120;
        K.athlete(420 - off, 1000, 0.72, { col: C.red, num: 7, tired: 1, face: -1, run: lt * 5 });
        const g = eio(seg(lt, ru - 0.1, ru + 0.9));
        const sx = lerp(860, 520, g), sy = lerp(690, 1000, g);
        K.athlete(sx, sy, lerp(0.62, 0.78, g), { col: BLUE, num: 12, face: -1, run: g > 0 && g < 1 ? lt * 12 : null });
        if (lt > su) K.pill('SUB', 860, 360, 60, BLUE, C.white, E(seg(lt, su, su + 0.25)));
        if (lt > be) K.pill('BENCH', 860, 900, 44, C.ink, C.white, E(seg(lt, be, be + 0.25)));
        if (lt > ru) { const a = clamp(1 - Math.abs(g - 0.5) * 2) * 0.8; if (a > 0) { ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 4; i++) line([[sx + 90 + i * 14, sy - 170 + i * 40], [sx + 230 + i * 30, sy - 170 + i * 40]], C.ink, 9); ctx.restore(); } }
      } });
    cue(st, 'whoosh'); cue(st + su, 'pop', { gain: 0.28 }); cue(st + ru, 'zip', { gain: 0.22 }); cue(st + be, 'pop', { gain: 0.22 });
  }

  // ── 14 · so the game never stops. ──
  {
    const st = cut(13), ga = at('game', 13) - st, stp = at('stops', 13) - st;
    add({ id: 'S14', at: st, cam: [540, 860], zoom: 0.1, note: 'players running with a rolling ball, sub #12 in; GAME ON pill on "game"; green tick on "stops"',
      draw(lt, d, t) {
        K.pitch(760);
        const bx = 300 + lt * 260;
        K.athlete(bx - 140, 980, 0.75, { col: BLUE, num: 12, run: lt * 11 });
        K.athlete(bx + 260, 920, 0.65, { col: C.red, num: 10, run: lt * 11 + 2 });
        ball(bx + 10, 1150, 40, lt * 8);
        if (lt > ga) K.pill('GAME ON', 540, 420, 70, GREEN, C.white, E(seg(lt, ga, ga + 0.25)));
        if (lt > stp) K.check(860, 560, 0.5 * E(seg(lt, stp, stp + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ga, 'pop', { gain: 0.3 }); cue(st + stp, 'sparkle', { dur: 0.4, gain: 0.2 });
  }

  // ── 15 · The checks keep going, so once it recovers, ──
  {
    const st = cut(14), ch = at('checks', 14) - st, re = at('recovers', 14) - st;
    add({ id: 'S15', at: st, cam: [540, 800], zoom: 0.1, note: 'back on the farm: pings keep hitting the dead middle server (no reply); on "recovers" smoke clears, dot turns green, RECOVERED',
      draw(lt, d, t) {
        bg();
        const ok = lt > re;
        farm(lt, t, { pings: lt * 1.2, dead: [0, ok ? 0 : 2, 0], noReply: [0, !ok, 0], dots: [1, ok ? 1 : 0, 1], off: [0, 1, 0] });
        if (lt > ch) K.pill('STILL CHECKING', 540, 190, 54, C.yellow, C.ink, E(seg(lt, ch, ch + 0.25)));
        if (ok) { K.burst(SX[1], SY, 2.4, clamp(1 - (lt - re) * 2)); K.pill('RECOVERED', 540, 1130, 56, GREEN, C.white, E(seg(lt, re, re + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + ch, 'pop', { gain: 0.25 }); cue(st + re, 'sparkle', { dur: 0.5, gain: 0.25 });
  }

  // ── 16 · it's put right back in the game. ──
  {
    const st = cut(15), ba = at('back', 15) - st, ga = at('game', 15) - st;
    add({ id: 'S16', at: st, cam: [540, 760], zoom: 0.08, note: 'route to the middle server reconnects on "back"; user dots flow to all three again; BACK IN THE GAME pill on "game"',
      draw(lt, d, t) {
        bg();
        const on = lt > ba;
        farm(lt, t, { dots: [1, 1, 1], flow: 0.9, off: [0, on ? 0 : 1, 0] });
        if (on) K.okTick(SX[1], SY - 200, 1.1 * E(seg(lt, ba, ba + 0.2)));
        if (lt > ga) K.pill('BACK IN THE GAME', 540, 1130, 54, GREEN, C.white, E(seg(lt, ga, ga + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ba, 'thud', { gain: 0.25 }); cue(st + ga, 'pop', { gain: 0.3 });
  }

  // ── 17 · Check often. Swap fast. ──
  {
    const st = cut(16), ch = at('check', 16) - st, sw = at('swap', 16) - st;
    add({ id: 'S17', at: st, cam: [540, 760], zoom: 0.12, note: 'coach left grins; CHECK OFTEN card (ecg) on "check", SWAP FAST (sub with thumbs up + arrow) on "swap"; coach winks',
      draw(lt, d, t) {
        warm();
        K.ecgCard(700, 520, 0.7, t, 1, 'CHECK OFTEN', E(seg(lt, ch, ch + 0.25)));
        if (lt > sw) { const k = E(seg(lt, sw, sw + 0.25)); K.athlete(620, 1010, 0.55 * k, { col: BLUE, num: 12, thumb: 1 }); K.arrow(800, 950, 220, 0, k); K.pill('SWAP FAST', 760, 1130, 52, C.red, C.white, k); }
        coach({ eyes: lt > sw ? 'wink' : 'n', mouth: 'grin', arm: K.ARM.point, finger: 0 });
      } });
    cue(st, 'whoosh'); cue(st + ch, 'pop', { gain: 0.3 }); cue(st + sw, 'zip', { gain: 0.2 });
  }

  // ── 18 · Tomorrow: consistent hashing. ──
  {
    const st = cut(17), to = at('tomorrow', 17) - st, co = at('consistent', 17) - st;
    add({ id: 'S18', at: st, cam: [540, 700], zoom: 0.08, note: 'teaser: a ring with server dots spinning; DAY 24/30 on "tomorrow"; CONSISTENT HASHING on "consistent"',
      draw(lt, d, t) {
        bg();
        ctx.save(); ctx.lineWidth = 26; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(540, 760, 260, 0, Math.PI * 2); ctx.stroke(); ctx.lineWidth = 14; ctx.strokeStyle = C.white; ctx.stroke(); ctx.restore();
        [BLUE, ORANGE, C.pink, GREEN, PURPLE].forEach((c, k) => { const a = k * Math.PI * 2 / 5 + lt * 0.6; const p = E(seg(lt, 0.05 * k, 0.25 + 0.05 * k)); circle(540 + Math.cos(a) * 260, 760 + Math.sin(a) * 260, 44 * p, C.ink); circle(540 + Math.cos(a) * 260, 760 + Math.sin(a) * 260, 34 * p, c); });
        bigText('?', 540, 770, 160, C.yellow, 0, E(seg(lt, 0.2, 0.5)));
        if (lt > to) K.pill('DAY 24 / 30', 540, 300, 60, C.yellow, C.ink, E(seg(lt, to, to + 0.25)));
        if (lt > co) K.pill('CONSISTENT HASHING', 540, 1130, 54, C.ink, C.white, E(seg(lt, co, co + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + to, 'pop', { gain: 0.3 }); cue(st + co, 'sparkle', { dur: 0.5, gain: 0.2 });
  }

  return { shots: S, cues: CUES };
}
