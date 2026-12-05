// (28/30) DESIGN VIDEO STREAMING LIKE YOUTUBE: the shot list. Analogy: you don't eat a cake whole, you slice it.
// 500+ hours uploaded every minute; one giant file is too slow to send in one go. So each video is cut into chunks a
// few seconds long (slices), every chunk is made in many sizes (144p → 4K), copies wait on servers near you (short trip),
// the player grabs chunks one by one and drops to a smaller size when Wi-Fi slows (adaptive streaming): blurry for a
// second, but it keeps playing. Loop: slice it, size it, ship it close. Tease: Day 29 find nearby drivers like Uber.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, fillAll, circle, ell, line, rr, bigText } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const E = (v) => (v <= 0 ? 0 : eob(v));
const GREEN = '#5BAE6A';
const bg = (ring = '#CFE8F3', base = C.sky) => { fillAll(base); circle(540, 760, 560, ring); };
const warm = () => bg('#F7E3C8', C.bg);
const arc = (x1, y1, x2, y2, h, u) => [lerp(x1, x2, u), lerp(y1, y2, u) - Math.sin(u * Math.PI) * h];
const kitchen = () => { fillAll(C.bg); circle(540, 700, 520, '#F7E3C8'); rr(-300, 1000, 1680, 1200, 0); ctx.fillStyle = '#C9A27A'; ctx.fill(); rr(-300, 1000, 1680, 24, 0); ctx.fillStyle = '#A8835E'; ctx.fill(); };
const redScreen = () => { ctx.fillStyle = C.red; ctx.fillRect(-166, -350, 332, 700); ctx.beginPath(); ctx.moveTo(-60, -80); ctx.lineTo(80, 0); ctx.lineTo(-60, 80); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); };

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const at = (w, i) => Wd(w, i);

  // ── 1 · How would you design video streaming like YouTube? ──
  {
    const st = cut(0), vi = at('video', 0) - st, yt = at('youtube', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 720], zoom: 0.1, note: 'DAY 28/30; player pops and plays; VIDEO STREAMING pill on "video"; play bar runs from "YouTube"',
      draw(lt, d, t) {
        bg();
        K.pill('DAY 28 / 30', 540, 190, 60, C.yellow, C.ink, E(seg(lt, 0, 0.25)));
        const sc = E(seg(lt, 0.05, 0.35));
        if (sc > 0) { ctx.save(); ctx.translate(540, 720); ctx.scale(sc, sc); K.player(0, 0, 1.15, t, { played: 0.1 + 0.5 * seg(lt, yt, d), buffered: 0.25 + 0.6 * seg(lt, yt - 0.3, d) }); ctx.restore(); }
        if (lt > vi) K.pill('VIDEO STREAMING', 540, 1150, 56, C.ink, C.white, E(seg(lt, vi, vi + 0.25)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.35 }); cue(st + vi, 'pop', { gain: 0.28 }); cue(st + yt, 'sparkle', { dur: 0.5, gain: 0.18 });
  }

  // ── 2 · People upload over five hundred hours of video every minute, ──
  {
    const st = cut(1), up = at('upload', 1) - st, fv = at('five', 1) - st, mi = at('minute', 1) - st;
    const SRC = [[130, 1100], [330, 1150], [540, 1170], [750, 1150], [950, 1100]];
    add({ id: 'S02', at: st, cam: [540, 700], zoom: 0.08, note: 'row of phones bottom; from "upload" video cards stream up into a big server; counter 500+ HOURS from "five"; stopwatch on "minute"',
      draw(lt, d, t) {
        warm();
        K.server(540, 560, 0.7, t * 2);
        if (lt > up) for (let i = 0; i < 16; i++) { if (lt - up < rnd(i) * 0.6) continue; const ph = ((lt - up) * 1.4 + rnd(i)) % 1; const [sx, sy] = SRC[i % 5]; const [x, y] = arc(sx, sy - 110, 540, 640, 60, ph); K.mediaCard(x, y, 0.32 * (1 - ph * 0.4), 'video', (rnd(i + 2) - 0.5) * 0.4); }
        SRC.forEach(([x, y]) => K.phone(x, y, 0.24, redScreen));
        if (lt > up) K.pill('UPLOAD', 540, 160, 58, C.ink, C.white, E(seg(lt, up, up + 0.25)));
        if (lt > fv) { const n = Math.floor(lerp(1, 500, eo(seg(lt, fv, fv + 0.9)))); K.counterBox(240, 360, 0.8 * E(seg(lt, fv, fv + 0.25)), (lt > fv + 0.9 ? '500+' : n) + '', 'HOURS'); }
        if (lt > mi) K.stopwatch(860, 470, 0.4 * E(seg(lt, mi, mi + 0.25)), (lt - mi) * 6);
      } });
    cue(st, 'whoosh'); cue(st + up, 'slide', { dur: 1.4, gain: 0.14 }); cue(st + fv, 'pop', { gain: 0.3 }); cue(st + mi, 'tock', { gain: 0.2 });
  }

  // ── 3 · and one giant video file (a) is way too slow to send in one go. (b) ──
  {
    const st = cut(2), gi = at('giant', 2) - st, fi = at('file', 2) - st;
    const s2 = at('way', 2) - 0.1;
    add({ id: 'S03', at: st, cam: [540, 700], zoom: 0.1, note: 'a small film strip swells into a GIANT one on "giant"; 10 GB tag on "file"',
      draw(lt, d, t) {
        bg();
        const g = eob(seg(lt, gi - 0.1, gi + 0.4));
        const s = lerp(0.45, 0.95, g), n = 6;
        K.filmStrip(540 - (240 * n * s) / 2 + lerp(0, 380, g) * 0, 720, s, n, t, 0);
        if (lt > gi) K.pill('GIANT FILE', 540, 230, 66, C.yellow, C.ink, E(seg(lt, gi, gi + 0.25)));
        if (lt > fi) K.pill('10 GB', 540, 1060, 60, C.ink, C.white, E(seg(lt, fi, fi + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + gi, 'thud', { gain: 0.3 }); cue(st + fi, 'pop', { gain: 0.26 });
    const sl = at('slow', 2) - s2, go = at('go', 2) - s2;
    add({ id: 'S03b', at: s2, cam: [540, 760], zoom: 0.08, note: 'giant strip crawls along a pipe; hero waits with a phone showing a spinner; TOO SLOW red + snail on "slow"; IN ONE GO pill on "go"',
      draw(lt, d, t) {
        warm();
        rr(-300, 470, 1680, 120, 0); ctx.fillStyle = '#9A9384'; ctx.fill(); rr(-300, 486, 1680, 88, 0); ctx.fillStyle = '#C9C2B5'; ctx.fill();
        K.filmStrip(-900 + lt * 60, 530, 0.36, 10, t, 0);
        K.man({ x: 720, y: 980, s: 0.45, arm: K.PHONE_ARM, eyes: 'n', mouth: lt > sl ? 'flat' : 'smile', brow: lt > sl ? 0.5 : 0, holding: (x, y) => K.phone(x, y, 0.2, () => { ctx.fillStyle = C.ink; ctx.fillRect(-166, -350, 332, 700); K.spinner(0, 0, 1.6, t); }) });
        if (lt > sl) { K.pill('TOO SLOW', 540, 230, 66, C.red, C.white, E(seg(lt, sl, sl + 0.25))); K.snail(260, 1120, 0.6 * E(seg(lt, sl, sl + 0.3)), t); }
        if (lt > go) K.pill('IN ONE GO', 540, 370, 50, C.ink, C.white, E(seg(lt, go, go + 0.25)));
      } });
    cue(s2, 'whoosh'); cue(s2 + sl, 'boing', { gain: 0.26 }); cue(s2 + go, 'pop', { gain: 0.25 });
  }

  // ── 4 · So think of a cake: ──
  {
    const st = cut(3), ck = at('cake', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 760], zoom: 0.14, note: 'kitchen counter; a big loaf cake drops onto the counter on "cake"; CAKE pill; sparkles',
      draw(lt, d, t) {
        kitchen();
        const y = lerp(-400, 860, eob(seg(lt, 0.1, 0.55)));
        K.cake(540, y, 1.2, {});
        if (lt > ck) { K.pill('CAKE', 540, 300, 72, C.yellow, C.ink, E(seg(lt, ck, ck + 0.25))); for (let i = 0; i < 3; i++) K.sparkleStar(220 + i * 320, 560 + (i % 2) * 40, 0.5, E(seg(lt, ck + 0.1 + i * 0.08, ck + 0.4 + i * 0.08))); }
      } });
    cue(st, 'whoosh'); cue(st + 0.5, 'thud', { gain: 0.3 }); cue(st + ck + 0.2, 'sparkle', { dur: 0.4, gain: 0.16 });
  }

  // ── 5 · you don't eat it whole, you slice it. ──
  {
    const st = cut(4), wh = at('whole', 4) - st, sl = at('slice', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 760], zoom: 0.06, note: 'hero behind the cake, mouth wide; red X + WHOLE? on "whole"; knife sweeps across, cut guides, slices separate on "slice"',
      draw(lt, d, t) {
        kitchen();
        K.man({ x: 540, y: 640, s: 0.55, arm: K.ARM.down, eyes: lt > wh ? 'wide' : 'n', mouth: lt < sl ? 'o' : 'grin', brow: 0.6 });
        const sep = eio(seg(lt, sl + 0.25, sl + 0.6)) * 26;
        K.cake(540, 890, 1.15, { cuts: seg(lt, sl - 0.1, sl + 0.25), sep });
        if (lt > sl - 0.1) { const u = seg(lt, sl - 0.1, sl + 0.45); if (u < 1) K.knife(lerp(60, 1000, u), 640 + Math.abs(Math.sin(u * Math.PI * 5)) * 80, 0.8, 1.35); }
        if (lt > wh && lt < sl) K.redX(540, 870, 1.1, 1);
        if (lt > wh) { const s2 = lt > sl; K.pill(s2 ? 'SLICE IT!' : 'WHOLE?', 540, 200, 64, s2 ? C.yellow : C.red, s2 ? C.ink : C.white, E(seg(lt, s2 ? sl : wh, (s2 ? sl : wh) + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + wh, 'slam', { gain: 0.26 }); cue(st + sl, 'zip', { gain: 0.22 }); cue(st + sl + 0.4, 'pop', { gain: 0.26 });
  }

  // ── 6 · YouTube cuts each video into chunks a few seconds long, ──
  {
    const st = cut(5), cu = at('cuts', 5) - st, ch = at('chunks', 5) - st, fw = at('few', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 760], zoom: 0.08, note: 'joined film strip of 4; knife chops at the joins from "cuts"; chunks pull apart on "chunks"; ~4 SEC tags on "few"',
      draw(lt, d, t) {
        bg();
        const gap = eio(seg(lt, ch - 0.1, ch + 0.35)) * 40;
        const s = 0.78, n = 4, w = 240 * n * s + gap * (n - 1);
        const cx = (k) => 540 - w / 2 + 120 * s + k * (240 * s + gap);
        K.filmStrip(540 - w / 2, 760, s, n, t, gap / s);
        if (lt > cu && lt < ch + 0.3) { const u = seg(lt, cu, ch + 0.3); const k = Math.min(2, Math.floor(u * 3)); const x = (cx(k) + cx(k + 1)) / 2; K.knife(x - 30, lerp(300, 560, Math.abs(Math.sin(u * Math.PI * 3))), 0.75, 1.57); }
        if (lt > ch) K.pill('CHUNKS', 540, 280, 66, C.yellow, C.ink, E(seg(lt, ch, ch + 0.25)));
        if (lt > fw) for (let k = 0; k < n; k++) K.pill('~4 SEC', cx(k), 1000, 38, C.ink, C.white, E(seg(lt, fw + k * 0.08, fw + k * 0.08 + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + cu, 'zip', { gain: 0.18 }); cue(st + ch, 'pop', { gain: 0.3 }); cue(st + fw, 'pop', { gain: 0.22 });
  }

  // ── 7 · and makes every chunk in many sizes, (a) from tiny to four K. (b) ──
  {
    const st = cut(6), ma = at('every', 6) - st;
    const s2 = at('from', 6) - 0.08;
    add({ id: 'S07', at: st, cam: [540, 760], zoom: 0.08, note: 'one chunk at top; on "many" it copies down into three sizes (small blocky, medium, large sharp); MANY SIZES pill',
      draw(lt, d, t) {
        warm();
        K.filmChunk(540, 400, 1.2 * E(seg(lt, 0, 0.3)), t);
        const P = [[190, 900, 0.6], [460, 900, 0.85], [800, 900, 1.15]];
        P.forEach(([x, y, s], i) => { const k = eio(seg(lt, ma + i * 0.15, ma + i * 0.15 + 0.45)); if (k > 0) K.filmChunk(lerp(540, x, k), lerp(400, y, k), lerp(0.5, s, k), t, { pix: [10, 4, 1][i] }); });
        if (lt > ma) K.pill('MANY SIZES', 540, 160, 62, C.yellow, C.ink, E(seg(lt, ma + 0.2, ma + 0.45)));
      } });
    cue(st, 'whoosh'); [0, 1, 2].forEach((i) => cue(st + ma + 0.45 + i * 0.15, 'pop', { gain: 0.22 }));
    const ti = at('tiny', 6) - s2, fk = at('four', 6) - s2;
    add({ id: 'S07b', at: s2, cam: [540, 760], zoom: 0.06, note: 'ladder of quality: blocky 144p on "tiny" → 360p → 1080p → big sharp 4K slams in on "four"',
      draw(lt, d, t) {
        bg();
        const Q = [['144p', 12, 0.42], ['360p', 6, 0.6], ['1080p', 2.5, 0.82], ['4K', 1, 1.12]];
        Q.forEach(([lab, pix, s], i) => {
          const tt = i === 0 ? ti : i === 3 ? fk : lerp(ti, fk, i / 3);
          const k = E(seg(lt, tt - 0.05, tt + 0.25)); if (k <= 0) return;
          const x = [190, 360, 590, 760][i], y = [1060, 900, 720, 430][i];
          ctx.save(); ctx.translate(x, y); ctx.scale(k, k); rr(-(320 * s) / 2 - 10, -(180 * s) / 2 - 10, 320 * s + 20, 180 * s + 20, 14); ctx.fillStyle = C.ink; ctx.fill(); K.movieFrame(0, 0, 320 * s, 180 * s, t, pix); ctx.restore();
          K.qualityBadge(x, y - (180 * s) / 2 - 50, 0.7, lab, i === 3 ? C.yellow : C.ink, i === 3 ? C.ink : C.white, k);
        });
      } });
    cue(s2, 'whoosh'); cue(s2 + ti, 'pop', { gain: 0.22 }); cue(s2 + lerp(ti, fk, 1 / 3), 'pop', { gain: 0.24 }); cue(s2 + lerp(ti, fk, 2 / 3), 'pop', { gain: 0.26 }); cue(s2 + fk, 'slam', { gain: 0.26 });
  }

  // ── 8 · Copies wait on servers near you, so the trip is short. ──
  {
    const st = cut(7), co = at('copies', 7) - st, ne = at('near', 7) - st, tr = at('trip', 7) - st, sh = at('short', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 760], zoom: 0.07, note: 'far data center top left; chunk copies fly into an internet-provider building next to your house on "copies"; NEAR YOU on "near"; one short hop building → house on "trip"; SHORT TRIP on "short"',
      draw(lt, d, t) {
        fillAll(C.sky); circle(920, 200, 60, C.yellow);
        rr(-300, 1010, 1680, 1200, 0); ctx.fillStyle = '#9FB7A0'; ctx.fill();
        K.server(170, 450, 0.45, t); K.pill('FAR AWAY', 170, 250, 40, C.white, C.ink);
        K.providerBuilding(540, 1010, 0.62, t, eo(seg(lt, co, co + 0.6)), 'PROVIDER');
        K.house(880, 1010, 0.75, '#F29A3A');
        if (lt > co) for (let i = 0; i < 3; i++) { const u = eio(seg(lt, co + i * 0.18, co + i * 0.18 + 0.7)); if (u > 0 && u < 1) { const [x, y] = arc(230, 450, 540, 820, 160, u); K.chunkToken(x, y, 1, t, i); } }
        if (lt > tr) { const u = eio(seg(lt, tr, tr + 0.5)); K.dashArc(620, 800, 860, 860, 90, u, C.ink, 8); if (u < 1) { const [x, y] = arc(620, 800, 860, 860, 90, u); K.chunkToken(x, y, 1, t, 2); } }
        if (lt > ne) K.pill('NEAR YOU', 700, 560, 52, C.yellow, C.ink, E(seg(lt, ne, ne + 0.25)));
        if (lt > sh) K.pill('SHORT TRIP', 540, 1150, 56, GREEN, C.white, E(seg(lt, sh, sh + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + co, 'slide', { dur: 0.9, gain: 0.15 }); cue(st + ne, 'pop', { gain: 0.28 }); cue(st + tr, 'zip', { gain: 0.18 }); cue(st + sh, 'pop', { gain: 0.3 });
  }

  // ── 9 · Your player grabs chunks one by one, ──
  {
    const st = cut(8), pl = at('player', 8) - st, gr = at('grabs', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 700], zoom: 0.08, note: 'player top; a queue of chunks on a shelf below; from "grabs" they hop up into the player one by one and the buffer bar grows; PLAYER pill, 1 BY 1 pill',
      draw(lt, d, t) {
        warm();
        const got = lt > gr ? (lt - gr) / 0.4 : 0, done = Math.floor(Math.min(4, got));
        K.player(540, 560, 0.95, t, { played: 0.15 + 0.12 * seg(lt, 0, d), buffered: 0.25 + 0.12 * Math.min(4, got), hi: lt > gr ? 1 : 0 });
        rr(-300, 1100, 1680, 26, 13); ctx.fillStyle = C.ink; ctx.fill();
        for (let k = 0; k < 7; k++) {
          const u = clamp(got - k);
          if (u <= 0) K.chunkToken(220 + (k - done) * 170, 1040, 1.3, t, k);
          else if (u < 1) { const [x, y] = arc(220, 1040, 540, 760, 160, eio(u)); K.chunkToken(x, y, lerp(1.3, 0.6, u), t, k); }
        }
        if (lt > pl) K.pill('PLAYER', 540, 160, 62, C.ink, C.white, E(seg(lt, pl, pl + 0.25)));
        if (lt > gr) K.pill('ONE BY ONE', 820, 880, 46, C.yellow, C.ink, E(seg(lt, gr, gr + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + pl, 'pop', { gain: 0.26 }); [0, 1, 2, 3].forEach((k) => cue(st + gr + 0.4 * (k + 1), 'plop', { gain: 0.18 }));
  }

  // ── 10 · and if your Wi-Fi slows, the next chunk comes smaller. ──
  {
    const st = cut(9), wf = at('wi-fi', 9) - st, sl = at('slows', 9) - st, nx = at('next', 9) - st, sm = at('smaller', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 720], zoom: 0.07, note: 'Wi-Fi icon top drops 3 → 1 bar (red) on "slows" + SLOW pill; HD chunk waits bottom-left; on "next" a small blocky SD chunk hops in instead; SD badge on "smaller"',
      draw(lt, d, t) {
        bg();
        const bars = lt < sl ? 3 : lt < sl + 0.25 ? 2 : 1;
        const ws = E(seg(lt, Math.max(0, wf - 0.3), wf));
        if (ws > 0) K.wifiIcon(540, 300, 1.0 * ws, bars, bars === 1 ? C.red : C.yellow);
        if (lt > sl) K.pill('SLOW', 820, 260, 50, C.red, C.white, E(seg(lt, sl, sl + 0.25)));
        K.player(540, 800, 0.8, t, { played: 0.4, buffered: lt > nx + 0.5 ? 0.55 : 0.46 });
        const u = eio(seg(lt, nx, nx + 0.5));
        K.filmChunk(300, 1160, 0.42, t, { a: lt > nx ? 0.35 : 1 });
        K.qualityBadge(300, 1040, 0.6, 'HD', C.ink, C.white, 1);
        if (lt > nx && u < 1) { const [x, y] = arc(800, 1160, 540, 820, 140, u); K.filmChunk(x, y, lerp(0.3, 0.2, u), t, { pix: 8, hi: 1 }); }
        if (lt > nx - 0.3 && lt < nx) K.filmChunk(800, 1160, 0.3 * E(seg(lt, nx - 0.3, nx)), t, { pix: 8, hi: 1 });
        if (lt > sm) K.qualityBadge(800, 560, 0.85, 'SD', C.yellow, C.ink, E(seg(lt, sm, sm + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + sl, 'boing', { gain: 0.2 }); cue(st + nx, 'slide', { dur: 0.5, gain: 0.14 }); cue(st + sm, 'pop', { gain: 0.3 });
  }

  // ── 11 · Blurry for a second, but it keeps playing! ──
  {
    const st = cut(10), bl = at('blurry', 10) - st, ke = at('keeps', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 760], zoom: 0.08, note: 'hero watches the player: blocky picture on "blurry" (BLURRY pill), bar keeps moving, no spinner; sharpens back; KEEPS PLAYING green + tick on "keeps"; hero grins',
      draw(lt, d, t) {
        warm();
        const pix = lt < ke ? 9 : lerp(9, 1, eo(seg(lt, ke, ke + 0.5)));
        K.player(540, 560, 0.95, t, { pix: Math.max(1, pix), played: 0.4 + 0.15 * seg(lt, 0, d), buffered: 0.6 });
        K.man({ x: 540, y: 1170, s: 0.4, arm: K.ARM.down, eyes: 'n', mouth: lt > ke ? 'grin' : 'smile', brow: lt > ke ? 0.5 : 0.2 });
        if (lt > bl) { const k2 = lt > ke; K.pill(k2 ? 'KEEPS PLAYING' : 'BLURRY', 540, 160, 60, k2 ? GREEN : C.white, k2 ? C.white : C.ink, E(seg(lt, k2 ? ke : bl, (k2 ? ke : bl) + 0.25))); }
        if (lt > ke) K.okTick(880, 340, 0.7 * E(seg(lt, ke + 0.1, ke + 0.35)));
      } });
    cue(st, 'whoosh'); cue(st + bl, 'pop', { gain: 0.22 }); cue(st + ke, 'sparkle', { dur: 0.5, gain: 0.18 }); cue(st + ke + 0.1, 'pop', { gain: 0.3 });
  }

  // ── 12 · Slice it, size it, ship it close. ──
  {
    const st = cut(11), sl = at('slice', 11) - st, sz = at('size', 11) - st, sh = at('ship', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 700], zoom: 0.05, note: 'three panels pop in on their words: SLICE (cake in slices), SIZE (three chunk sizes), SHIP CLOSE (provider building + house)',
      draw(lt, d, t) {
        bg();
        const P = [[540, 330, 0.05, 'SLICE'], [540, 650, sz, 'SIZE'], [540, 970, sh, 'SHIP CLOSE']];
        P.forEach(([x, y, w, lab], i) => {
          const k = E(seg(lt, w - 0.05, w + 0.25)); if (k <= 0) return;
          ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
          rr(-420, -135, 840, 270, 30); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
          if (i === 0) K.cake(-170, 0, 0.5, { sep: 14 });
          if (i === 1) { K.filmChunk(-320, 40, 0.3, t, { pix: 8 }); K.filmChunk(-200, 25, 0.45, t, { pix: 3 }); K.filmChunk(-20, 5, 0.65, t); }
          if (i === 2) { K.providerBuilding(-250, 120, 0.42, t, 1, 'PROVIDER'); K.house(-50, 120, 0.42, '#F29A3A'); }
          ctx.restore();
          K.pill(lab, x + 230, y, 54, i === 2 ? C.yellow : C.ink, i === 2 ? C.ink : C.white, k);
        });
      } });
    cue(st, 'whoosh'); cue(st + sl, 'pop', { gain: 0.28 }); cue(st + sz, 'pop', { gain: 0.28 }); cue(st + sh, 'pop', { gain: 0.32 });
  }

  // ── 13 · Tomorrow: design find nearby drivers like Uber. ──
  {
    const st = cut(12), to = at('tomorrow', 12) - st, ne = at('nearby', 12) - st, dr = at('drivers', 12) - st;
    const CARS = [[300, 560, 0.5], [800, 580, -0.7], [330, 980, 2.3], [800, 960, 3.4]];
    add({ id: 'S13', at: st, cam: [540, 760], zoom: 0.08, note: 'teaser: DAY 29/30 on "tomorrow"; street grid with a pin in the middle; ping ring on "nearby"; four cars pop in around it on "drivers"',
      draw(lt, d, t) {
        fillAll('#E9E4D8');
        for (const x of [180, 540, 900]) { rr(x - 50, -300, 100, 2500, 0); ctx.fillStyle = '#FFFFFF'; ctx.fill(); }
        for (const y of [380, 760, 1140]) { rr(-300, y - 50, 1680, 100, 0); ctx.fillStyle = '#FFFFFF'; ctx.fill(); }
        if (lt > ne) K.pingRing(540, 760, 340, ((lt - ne) * 0.8) % 1);
        CARS.forEach(([x, y, r], i) => { const k = E(seg(lt, dr + i * 0.12, dr + i * 0.12 + 0.3)); if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(r); K.carTop(0, 0, 0.7 * k, [C.red, '#3A7BD5', GREEN, '#9B6BD3'][i]); ctx.restore(); });
        K.mapPin(540, 740, 1.2 * E(seg(lt, 0.05, 0.35)));
        if (lt > to) K.pill('DAY 29 / 30', 540, 200, 60, C.yellow, C.ink, E(seg(lt, to, to + 0.25)));
        if (lt > ne) K.pill('NEARBY DRIVERS', 540, 1170, 54, C.ink, C.white, E(seg(lt, ne, ne + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + to, 'pop', { gain: 0.3 }); cue(st + ne, 'sparkle', { dur: 0.5, gain: 0.16 }); cue(st + dr, 'pop', { gain: 0.26 });
  }

  return { shots: S, cues: CUES };
}
