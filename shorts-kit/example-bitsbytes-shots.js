// WHY IS YOUR DOWNLOAD SLOWER THAN YOUR INTERNET SPEED?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, circle, ell, line, rr } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const E = (v) => (v <= 0 ? 0 : eob(v));
const disc = () => { fillAll(C.bg); circle(540, 740, 520, '#E4DCCB'); };
const G = K.FC.green;
const BOXC = '#A85E3A';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cutW = (w, i) => Wd(w, i) - 0.08;

  // ── 1a · Your plan says a hundred, ──
  {
    const st = 0, pl = Wd('plan', 0) - st, hu = Wd('hundred', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 700], zoom: 0.14, note: 'router blinks with waves; plan card pops on "plan", number counts up to 100 on "hundred"',
      draw(lt, d, t) {
        disc();
        K.router(540, 1000, 0.9, t);
        K.waves(540, 900, t, { ang: -Math.PI / 2, spread: 0.7, n: 3, maxR: 260, a: 0.6 });
        const n = Math.round(lerp(0, 100, eo(seg(lt, hu - 0.25, hu + 0.15))));
        K.planCard(540, 520, 1, String(n), 'Mbps', { sc: E(seg(lt, pl - 0.1, pl + 0.2)) });
        if (lt > hu + 0.1) K.burst(540, 500, 1.6, 1 - seg(lt, hu + 0.1, hu + 0.7));
      } });
    cue(st + pl, 'pop', { gain: 0.3 }); cue(st + hu, 'sparkle', { dur: 0.4, gain: 0.25 });
  }
  // ── 1b · so why do downloads only show twelve? ──
  {
    const st = cutW('so', 0), wh = Wd('why', 0) - st, dl = Wd('downloads', 0) - st, tw = Wd('twelve', 0) - st;
    add({ id: 'S02', at: st, cam: [540, 720], zoom: 0.14, note: 'laptop with a download window, speed reads 12 MB/s in red on "twelve"; hero confused with ? marks on "why"',
      draw(lt, d, t) {
        disc();
        K.laptop(610, 720, 1.0, () => {
          K.dlWindow(0, 0, 0.9, { p: 0.08 + lt * 0.04, speed: lt > tw ? '12' : '—', unit: 'MB/s', red: lt > tw, sc: E(seg(lt, 0, 0.3)) });
        });
        K.man({ x: 170, y: 900, s: 0.42, arm: K.ARM.hip, eyes: lt > tw ? 'wide' : 'n', mouth: lt > tw ? 'o' : 'flat', brow: 0.8, look: 0.6 });
        if (lt > wh) K.qMark(170, 560, E(seg(lt, wh, wh + 0.25)), t, 1);
        if (lt > tw) K.pill('ONLY 12?!', 600, 330, 70, C.red, C.white, E(seg(lt, tw, tw + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + wh, 'boing', { gain: 0.25 }); cue(st + dl, 'pop', { gain: 0.25 }); cue(st + tw, 'slam', { gain: 0.3 });
  }
  // ── 2 · Well, nobody's stealing your speed, ──
  {
    const st = cut(1), nb = Wd('nobody', 1) - st, stl = Wd('stealing', 1) - st, sp = Wd('speed', 1) - st;
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.1, note: 'router → cable → laptop with bits flowing; THIEF? pill on "nobody", red X slams on "stealing"; FULL SPEED pill on "speed"',
      draw(lt, d, t) {
        disc();
        K.router(250, 960, 0.6, t);
        K.laptop(800, 900, 0.5, () => { ctx.fillStyle = '#2B3A55'; ctx.fillRect(-300, -180, 600, 360); });
        line([[250, 1010], [250, 1060], [800, 1060], [800, 1030]], C.ink, 14);
        K.bitStream(330, 1060, 720, 1060, t, 6, 54, 1, 0.6);
        if (lt > nb) {
          K.pill('THIEF?', 540, 520, 80, C.ink, C.white, E(seg(lt, nb, nb + 0.25)));
          if (lt > stl) K.redX(540, 520, lerp(1.9, 1.1, eo(seg(lt, stl, stl + 0.2))), 1);
        }
        if (lt > sp) K.pill('FULL SPEED', 540, 800, 56, G, C.white, E(seg(lt, sp, sp + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + nb, 'pop', { gain: 0.3 }); cue(st + stl, 'slam', { gain: 0.3 }); cue(st + sp, 'sparkle', { dur: 0.3, gain: 0.25 });
  }
  // ── 3 · it's just two different units. ──
  {
    const st = cut(2), tw = Wd('two', 2) - st, un = Wd('units', 2) - st;
    add({ id: 'S04', at: st, cam: [540, 700], zoom: 0.12, note: 'two letter tiles b and B pop on "two"; DIFFERENT UNITS pill on "units"',
      draw(lt, d, t) {
        disc();
        K.letterTile(320, 640, 1, 'b', null, C.white, E(seg(lt, 0, 0.3)), -0.06);
        K.letterTile(760, 640, 1, 'B', null, C.yellow, E(seg(lt, 0.15, 0.45)), 0.06);
        if (lt > tw) bigText('≠', 540, 640, 150, C.ink, 0, E(seg(lt, tw, tw + 0.25)));
        if (lt > un) K.pill('DIFFERENT UNITS', 540, 960, 64, C.ink, C.white, E(seg(lt, un, un + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + tw, 'pop', { gain: 0.3 }); cue(st + tw + 0.15, 'pop', { gain: 0.3 }); cue(st + un, 'thud', { gain: 0.3 });
  }
  // ── 4 · Your plan counts in megabits, tiny ones and zeros, ──
  {
    const st = cut(3), mb = Wd('megabits', 3) - st, on = Wd('ones', 3) - st, ze = Wd('zeros', 3) - st;
    add({ id: 'S05', at: st, cam: [540, 660], zoom: 0.12, note: 'plan card 100 Mbps, small b ringed yellow on "megabits"; ones and zeros stream out under it from "ones"; BIT = A 1 OR A 0 pill on "zeros"',
      draw(lt, d, t) {
        disc();
        K.planCard(540, 480, 1, '100', 'Mbps', { hiIdx: 1, hiB: E(seg(lt, mb, mb + 0.25)), sc: E(seg(lt, 0, 0.25)) });
        if (lt > on - 0.1) K.bitStream(60, 850, 1020, 850, t, 9, 96, E(seg(lt, on - 0.1, on + 0.2)), 0.3);
        if (lt > ze) K.pill('BIT = A 1 OR A 0', 540, 1080, 60, C.ink, C.white, E(seg(lt, ze, ze + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + mb, 'pop', { gain: 0.3 }); cue(st + on, 'slide', { dur: 1.0, gain: 0.15 }); cue(st + ze, 'pop', { gain: 0.3 });
  }
  // ── 5 · but your download counts in megabytes, ──
  {
    const st = cut(4), dl = Wd('download', 4) - st, mb = Wd('megabytes', 4) - st;
    add({ id: 'S06', at: st, cam: [540, 640], zoom: 0.12, note: 'download window slides in on "download"; big B in MB/s ringed yellow on "megabytes"',
      draw(lt, d, t) {
        disc();
        K.dlWindow(lerp(1500, 540, eo(seg(lt, 0, 0.35))), 620, 1.4, { p: 0.3 + lt * 0.05, speed: '12', unit: 'MB/s', hiIdx: 1, hiB: E(seg(lt, mb, mb + 0.25)) });
        if (lt > mb) K.pill('MEGABYTES', 540, 1020, 64, C.yellow, C.ink, E(seg(lt, mb + 0.1, mb + 0.35)));
      } });
    cue(st, 'whoosh'); cue(st + dl, 'slide', { dur: 0.4, gain: 0.25 }); cue(st + mb, 'pop', { gain: 0.35 });
  }
  // ── 6 · and one byte is eight bits glued together. ──
  {
    const st = cut(5), by = Wd('byte', 5) - st, ei = Wd('eight', 5) - st, gl = Wd('glued', 5) - st;
    add({ id: 'S07', at: st, cam: [540, 680], zoom: 0.12, note: '8 bit tiles pop in one by one (numbered) up to "eight"; they snap together into a blue byte block on "glued"; 1 BYTE label',
      draw(lt, d, t) {
        disc();
        const n = lerp(1, 8, seg(lt, 0.05, ei + 0.15));
        const g = eio(seg(lt, gl - 0.1, gl + 0.35));
        K.byteBlock(540, 680, 1.05, '01000010', g, n, E(seg(lt, gl + 0.25, gl + 0.5)), 1 - g);
        if (lt > ei) K.pill('8 BITS', 540, 400, 72, C.ink, C.white, E(seg(lt, ei, ei + 0.25)));
      } });
    cue(st, 'whoosh'); for (let k = 0; k < 8; k++) cue(st + 0.05 + k * ((ei + 0.1) / 8), 'tock', { gain: 0.14 }); cue(st + gl + 0.25, 'thud', { gain: 0.35 });
  }
  // ── 7 · So divide by eight, ──
  {
    const st = cut(6), dv = Wd('divide', 6) - st, ei = Wd('eight', 6) - st;
    add({ id: 'S08', at: st, cam: [540, 700], zoom: 0.18, note: 'big ÷ sign spins in on "divide"; yellow 8 slams on "eight"',
      draw(lt, d, t) {
        disc();
        bigText('÷', 380, 700, 300, C.white, lerp(-2, 0, eo(seg(lt, 0, 0.35))), E(seg(lt, 0, 0.3)));
        if (lt > ei) bigText('8', 700, 700, 380, C.yellow, 0, lerp(1.7, 1, eo(seg(lt, ei, ei + 0.2))));
      } });
    cue(st, 'whoosh'); cue(st + dv, 'zip', { gain: 0.25 }); cue(st + ei, 'slam', { gain: 0.3 });
  }
  // ── 8a · and a hundred megabits is ──
  {
    const st = cut(7), hu = Wd('hundred', 7) - st, mb = Wd('megabits', 7) - st;
    add({ id: 'S09', at: st, cam: [540, 640], zoom: 0.1, note: 'plan card 100 Mbps pops on "hundred"; ÷ 8 pill under it on "megabits"; arrow down',
      draw(lt, d, t) {
        disc();
        K.planCard(540, 500, 1, '100', 'Mbps', { sc: E(seg(lt, hu - 0.15, hu + 0.15)) });
        if (lt > mb) { K.pill('÷ 8', 540, 820, 80, C.yellow, C.ink, E(seg(lt, mb, mb + 0.25))); K.arrow(540, 900, 180, Math.PI / 2, seg(lt, mb + 0.1, mb + 0.3)); }
      } });
    cue(st, 'whoosh'); cue(st + hu, 'pop', { gain: 0.3 }); cue(st + mb, 'pop', { gain: 0.3 });
  }
  // ── 8b · twelve and a half megabytes a second, at best. ──
  {
    const st = cutW('twelve', 7), tw = Wd('twelve', 7) - st, mb = Wd('megabytes', 7) - st, be = Wd('best', 7) - st;
    add({ id: 'S10', at: st, cam: [540, 640], zoom: 0.14, note: 'result card 12.5 MB/s slams on "twelve" (green header); green check on "megabytes"; AT BEST pill on "best"',
      draw(lt, d, t) {
        disc();
        K.planCard(540, 560, 1.1, '12.5', 'MB/s', { title: 'DOWNLOAD SPEED', col: G, sc: lerp(1.5, 1, eo(seg(lt, tw, tw + 0.2))) * E(seg(lt, tw - 0.1, tw + 0.1)) });
        if (lt > mb) K.checkBadge(860, 330, 0.8, E(seg(lt, mb, mb + 0.25)));
        if (lt > be) K.pill('AT BEST', 540, 1010, 66, C.ink, C.white, E(seg(lt, be, be + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + tw + 0.1, 'slam', { gain: 0.3 }); cue(st + mb, 'sparkle', { dur: 0.4, gain: 0.25 }); cue(st + be, 'pop', { gain: 0.3 });
  }
  // ── 9 · Watch the letter: small b is bits, big B is bytes. ──
  {
    const st = cut(8), le = Wd('letter', 8) - st, sm = Wd('small', 8) - st, bi = Wd('big', 8) - st;
    add({ id: 'S11', at: st, cam: [540, 660], zoom: 0.1, note: '"Mb vs MB" on "letter"; b tile + BITS + Mbps on "small"; B tile + BYTES + MB/s on "big"',
      draw(lt, d, t) {
        disc();
        if (lt < sm + 0.2) { const a = E(seg(lt, 0, 0.3)) * (1 - seg(lt, sm, sm + 0.2)); bigText('Mb  vs  MB', 540, 640, 120, C.white, 0, a); }
        if (lt > sm) { K.letterTile(300, 580, 0.95, 'b', 'BITS', C.white, E(seg(lt, sm, sm + 0.3)), -0.05); K.pill('Mbps', 300, 960, 58, C.shirt, C.white, E(seg(lt, sm + 0.3, sm + 0.55))); }
        if (lt > bi) { K.letterTile(780, 580, 0.95, 'B', 'BYTES', C.yellow, E(seg(lt, bi, bi + 0.3)), 0.05); K.pill('MB/s', 780, 960, 58, G, C.white, E(seg(lt, bi + 0.3, bi + 0.55))); }
      } });
    cue(st, 'whoosh'); cue(st + le, 'pop', { gain: 0.25 }); cue(st + sm, 'pop', { gain: 0.3 }); cue(st + bi, 'pop', { gain: 0.35 });
  }
  // ── 10 · But here's the twist. ──
  {
    const st = cut(9), tw = Wd('twist', 9) - st;
    add({ id: 'S12', at: st, cam: [540, 700], zoom: 0.2, note: 'hero shocked on a burst; THE TWIST pill on "twist"',
      draw(lt, d, t) {
        disc();
        K.burst(540, 620, 2.2, 0.6);
        K.man({ x: 540, y: 820, s: 0.62, arm: K.ARM.mouth, armL: K.ARM.down, eyes: 'wide', mouth: 'o', brow: 1 });
        if (lt > tw) K.pill('THE TWIST', 540, 240, 72, C.yellow, C.ink, E(seg(lt, tw, tw + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'boing', { gain: 0.3 }); cue(st + tw, 'pop', { gain: 0.35 });
  }
  // ── 11 · Buy a one terabyte drive, ──
  {
    const st = cut(10), on = Wd('one', 10) - st, te = Wd('terabyte', 10) - st;
    add({ id: 'S13', at: st, cam: [540, 700], zoom: 0.12, note: 'drive box drops in on "one"; 1 TERABYTE pill on "terabyte"',
      draw(lt, d, t) {
        disc();
        K.driveBox(540, lerp(-500, 700, eob(seg(lt, 0, 0.45))), 1.05, '1 TB', lerp(-0.2, -0.04, seg(lt, 0, on + 0.3)));
        if (lt > te) K.pill('1 TERABYTE', 540, 1120, 62, C.ink, C.white, E(seg(lt, te, te + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.4, 'thud', { gain: 0.35 }); cue(st + te, 'pop', { gain: 0.3 });
  }
  // ── 12 · and Windows says just nine hundred thirty one gigabytes, ──
  {
    const st = cut(11), wi = Wd('windows', 11) - st, ni = Wd('nine', 11) - st, gi = Wd('gigabytes', 11) - st;
    add({ id: 'S14', at: st, cam: [540, 680], zoom: 0.12, note: 'laptop shows This PC drive row on "Windows"; size counts down 1000 → 931 GB from "nine", turns red; 69 GB MISSING? on "gigabytes"',
      draw(lt, d, t) {
        disc();
        const v = Math.round(lerp(1000, 931, eio(seg(lt, ni - 0.1, gi))));
        K.laptop(540, 680, 1.15, () => { K.pcDrive(0, 0, 0.88, v + ' GB', lt > gi ? 1 : 0, E(seg(lt, 0, 0.3)), 0.08); });
        if (lt > gi) K.pill('69 GB MISSING?', 540, 300, 62, C.red, C.white, E(seg(lt, gi, gi + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + wi, 'pop', { gain: 0.3 }); cue(st + ni, 'slide', { dur: 0.8, gain: 0.2 }); cue(st + gi, 'slam', { gain: 0.3 });
  }
  // ── 13a · because the box counts in thousands, ──
  {
    const st = cut(12), bx = Wd('box', 12) - st, th = Wd('thousands', 12) - st;
    add({ id: 'S15', at: st, cam: [540, 680], zoom: 0.1, note: 'drive box left on "box"; 1,000 PER STEP on "thousands"',
      draw(lt, d, t) {
        disc();
        K.driveBox(290, 640, 0.75, '1 TB', -0.05, E(seg(lt, 0, 0.3)));
        if (lt > th) { K.pill('1,000', 770, 600, 110, C.white, C.ink, E(seg(lt, th, th + 0.25))); K.pill('PER STEP', 770, 760, 50, C.ink, C.white, E(seg(lt, th + 0.15, th + 0.4))); }
      } });
    cue(st, 'whoosh'); cue(st + bx, 'thud', { gain: 0.3 }); cue(st + th, 'pop', { gain: 0.35 });
  }
  // ── 13b · but Windows counts in ten twenty fours. ──
  {
    const st = cutW('but', 12), wi = Wd('windows', 12) - st, te = Wd('ten', 12) - st;
    add({ id: 'S16', at: st, cam: [540, 680], zoom: 0.1, note: 'laptop left on "Windows"; 1,024 PER STEP on "ten"; SAME BYTES, SMALLER NUMBER pill',
      draw(lt, d, t) {
        disc();
        K.laptop(300, 640, 0.6, () => { K.pcDrive(0, 0, 0.88, '931 GB', 1, 1); }, E(seg(lt, 0, 0.3)));
        if (lt > wi) K.pill('WINDOWS', 300, 450, 56, C.shirt, C.white, E(seg(lt, wi, wi + 0.25)));
        if (lt > te) { K.pill('1,024', 770, 600, 110, C.yellow, C.ink, E(seg(lt, te, te + 0.25))); K.pill('PER STEP', 770, 760, 50, C.ink, C.white, E(seg(lt, te + 0.15, te + 0.4))); }
        if (lt > te + 0.6) K.pill('SAME BYTES, SMALLER NUMBER', 540, 1010, 46, G, C.white, E(seg(lt, te + 0.6, te + 0.85)));
      } });
    cue(st, 'whoosh'); cue(st + wi, 'pop', { gain: 0.3 }); cue(st + te, 'pop', { gain: 0.35 }); cue(st + te + 0.6, 'sparkle', { dur: 0.4, gain: 0.25 });
  }
  // ── 14 · So your internet was never slow, it's just counting in bits. ──
  {
    const st = cut(13), it = Wd('internet', 13) - st, sl = Wd('slow', 13) - st, co = Wd('counting', 13) - st, bi = Wd('bits', 13) - st;
    add({ id: 'S17', at: st, cam: [540, 700], zoom: 0.14, note: 'hero next to router with bits streaming up; SLOW? crossed on "slow"; 100 Mbps card on "counting"; wink to camera on "bits"',
      draw(lt, d, t) {
        disc();
        K.router(760, 1000, 0.7, t);
        K.bitStream(760, 880, 760, 300, t, 5, 70, E(seg(lt, it - 0.1, it + 0.2)), 0.45);
        K.man({ x: 290, y: 820, s: 0.55, arm: K.armPose(K.ARM.down, K.ARM.point, eo(seg(lt, co - 0.3, co))), finger: Math.sin(lt * 11) * 0.3 * seg(lt, co, co + 0.2), eyes: lt > bi ? 'wink' : 'n', mouth: lt > bi ? 'smirk' : 'smile', brow: 0.5, look: lt > bi ? 0 : 0.5 });
        if (lt > sl) { const f = 1 - seg(lt, co - 0.2, co); K.pill('SLOW?', 290, 300, 64, C.ink, C.white, f); K.redX(290, 300, 0.8 * f, 1); }
        if (lt > co) K.planCard(290, 290, 0.55, '100', 'Mbps', { hiIdx: 1, hiB: E(seg(lt, bi, bi + 0.25)), sc: E(seg(lt, co, co + 0.25)) });
      } });
    cue(st, 'whoosh'); cue(st + sl, 'slam', { gain: 0.25 }); cue(st + co, 'pop', { gain: 0.3 }); cue(st + bi, 'sparkle', { dur: 0.5, gain: 0.3 });
  }
  return { shots: S, cues: CUES };
}
