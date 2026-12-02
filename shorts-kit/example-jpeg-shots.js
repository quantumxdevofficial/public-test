// HOW DOES A JPEG MAKE PHOTOS SO SMALL?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, circle, ell, line, rr } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const E = (v) => (v <= 0 ? 0 : eob(v));
const disc = () => { fillAll(C.bg); circle(540, 720, 530, '#E4DCCB'); };
const G = '#5BAE6A';
// 6 DCT patterns: 3 simple (low frequency) + 3 fine (high frequency)
const PAT = [[0, 1], [1, 0], [1, 1], [5, 6], [7, 4], [6, 7]];

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cutW = (w, i) => Wd(w, i) - 0.08;

  // ── 1 · A phone photo can have twelve million pixels, ──
  {
    const st = 0, ph = Wd('photo', 0) - st, tw = Wd('twelve', 0) - st, px = Wd('pixels', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 700], zoom: 0.14, note: 'phone shows the landscape photo on "photo"; 12,000,000 pill on "twelve"; screen turns into chunky pixels on "pixels"',
      draw(lt, d, t) {
        disc();
        const pxs = lt > px ? Math.round(lerp(3, 22, eo(seg(lt, px, px + 0.4)))) : 0;
        K.phone(540, 720, 1.2, () => {
          K.jpegPic(0, 0, 332, 700, { draw: (w, h) => { ctx.save(); ctx.translate(-w * 0.55, 0); K.sceneDraw(w * 2.1, h); ctx.restore(); }, px: pxs, grid: pxs > 8 ? 0.4 : 0, frame: false, sc: E(seg(lt, 0, 0.25)), key: 'ph' });
        });
        if (lt > tw) K.pill('12,000,000', 540, 230, 80, C.yellow, C.ink, E(seg(lt, tw, tw + 0.25)));
        if (lt > px) K.pill('PIXELS', 540, 1200, 64, C.ink, C.white, E(seg(lt, px, px + 0.25)));
      } });
    cue(st + ph, 'pop', { gain: 0.3 }); cue(st + tw, 'sparkle', { dur: 0.4, gain: 0.25 }); cue(st + px, 'pop', { gain: 0.3 });
  }
  // ── 2 · so why is the file so small? ──
  {
    const st = cut(1), wh = Wd('why', 1) - st, fi = Wd('file', 1) - st, sm = Wd('small', 1) - st;
    add({ id: 'S02', at: st, cam: [600, 700], zoom: 0.14, note: 'hero confused left, ? on "why"; photo.jpg file pops on "file" with SHOULD BE 36 MB; its size drops to 3 MB green on "small"',
      draw(lt, d, t) {
        disc();
        K.man({ x: 230, y: 900, s: 0.45, arm: K.ARM.hip, eyes: lt > sm ? 'wide' : 'n', mouth: lt > sm ? 'o' : 'flat', brow: 0.8, look: 0.6 });
        if (lt > wh) K.qMark(230, 560, E(seg(lt, wh, wh + 0.25)), t, 1);
        if (lt > fi - 0.1) {
          const small = lt > sm;
          K.jpgFile(720, 620, lerp(1.1, 0.85, eo(seg(lt, sm, sm + 0.3))), 'photo.jpg', small ? '3 MB' : '36 MB?', { sc: E(seg(lt, fi - 0.1, fi + 0.2)), sizeCol: small ? G : C.red, sizeSc: small ? lerp(1.4, 1, eo(seg(lt, sm, sm + 0.2))) : 1 });
        }
        if (lt > fi && lt < sm) K.pill('SHOULD BE', 720, 300, 54, C.ink, C.white, E(seg(lt, fi, fi + 0.25)));
        if (lt > sm) K.pill('ONLY 3 MB?!', 720, 300, 64, C.yellow, C.ink, E(seg(lt, sm, sm + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + wh, 'boing', { gain: 0.25 }); cue(st + fi, 'pop', { gain: 0.3 }); cue(st + sm, 'zip', { gain: 0.3 });
  }
  // ── 3 · Well, the JPEG cheats, very cleverly. ──
  {
    const st = cut(2), jp = Wd('jpeg', 2) - st, ch = Wd('cheats', 2) - st, cl = Wd('cleverly', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 720], zoom: 0.14, note: 'hero points at the jpg file; JPEG pill on "jpeg"; CHEATS stamp tilts in on "cheats"; wink + CLEVERLY on "cleverly"',
      draw(lt, d, t) {
        disc();
        K.man({ x: 330, y: 900, s: 0.55, arm: K.ARM.point, finger: lt > cl ? Math.sin(lt * 11) * 0.3 : undefined, eyes: lt > cl ? 'wink' : 'n', mouth: lt > ch ? 'smirk' : 'smile', brow: 0.5, look: 0.4 });
        K.jpgFile(790, 640, 0.75, 'photo.jpg', null, { sc: E(seg(lt, 0, 0.3)), rot: 0.06 });
        if (lt > jp) K.pill('JPEG', 790, 330, 80, C.shirt, C.white, E(seg(lt, jp, jp + 0.25)));
        if (lt > ch) bigText('CHEATS', 790, 650, 110, C.red, -0.18, lerp(1.6, 1, eo(seg(lt, ch, ch + 0.2))));
        if (lt > cl) K.pill('...CLEVERLY', 540, 1150, 60, C.yellow, C.ink, E(seg(lt, cl, cl + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + jp, 'pop', { gain: 0.3 }); cue(st + ch, 'slam', { gain: 0.3 }); cue(st + cl, 'sparkle', { dur: 0.4, gain: 0.25 });
  }
  // ── 4 · It cuts the picture into tiny eight by eight squares, ──
  {
    const st = cut(3), cu = Wd('cuts', 3) - st, ti = Wd('tiny', 3) - st, ei = Wd('eight', 3) - st, sq = Wd('squares', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 650], zoom: 0.12, note: 'photo; yellow block lines sweep across on "cuts"; pixel grid on "tiny"; one block ringed red on "eight"; 8 x 8 PIXELS pill on "squares"',
      draw(lt, d, t) {
        disc();
        K.jpegPic(540, 640, 864, 576, { px: 18, grid: 0.35 * seg(lt, ti - 0.1, ti + 0.3), grid8: eio(seg(lt, cu, cu + 0.6)), hiBlock: lt > ei ? [3, 1] : null, sc: E(seg(lt, 0, 0.3)), key: 'a' });
        if (lt > sq) K.pill('8 × 8 PIXELS', 540, 1100, 66, C.ink, C.white, E(seg(lt, sq, sq + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + cu, 'slide', { dur: 0.6, gain: 0.25 }); cue(st + ei, 'pop', { gain: 0.3 }); cue(st + sq, 'thud', { gain: 0.3 });
  }
  // ── 5 · turns each square into simple patterns, ──
  {
    const st = cut(4), sq = Wd('square', 4) - st, pa = Wd('patterns', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 700], zoom: 0.1, note: 'one 8x8 block blown up on "square"; arrow; six grey patterns pop in a grid on "patterns"',
      draw(lt, d, t) {
        disc();
        K.blockZoom(540, 420, 330, 3, 1, 48, 32, { sc: E(seg(lt, 0, 0.3)) });
        if (lt > sq) K.arrow(540, 680, 160, Math.PI / 2, seg(lt, sq, sq + 0.2));
        for (let k = 0; k < 6; k++) {
          const [fx, fy] = PAT[k], a = pa - 0.2 + k * 0.08;
          K.patternTile(220 + (k % 3) * 320, 880 + Math.floor(k / 3) * 250, 190, fx, fy, { sc: E(seg(lt, a, a + 0.25)) });
        }
      } });
    cue(st, 'whoosh'); cue(st + sq, 'pop', { gain: 0.3 }); for (let k = 0; k < 6; k++) cue(st + pa - 0.2 + k * 0.08, 'tock', { gain: 0.14 });
  }
  // ── 6 · and throws away the fine detail your eyes barely notice. ──
  {
    const st = cut(5), th = Wd('throws', 5) - st, de = Wd('detail', 5) - st, ey = Wd('eyes', 5) - st, no = Wd('notice', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 700], zoom: 0.1, note: 'simple patterns stay (KEEP); the 3 fine ones fly into the bin on "throws"; FINE DETAIL tag on "detail"; big eye squints on "eyes"; BARELY NOTICE on "notice"',
      draw(lt, d, t) {
        disc();
        for (let k = 0; k < 3; k++) K.patternTile(220 + k * 320, 400, 190, PAT[k][0], PAT[k][1]);
        K.pill('KEEP', 540, 220, 54, G, C.white);
        const bx = 800, by = 950;
        K.trashCan(bx, by, 0.9, lt > th - 0.2 && lt < th + 1.0 ? 1 : 0, 0, 0);
        for (let k = 0; k < 3; k++) {
          const u = eio(seg(lt, th + k * 0.12, th + 0.55 + k * 0.12));
          if (u < 0.98) K.patternTile(lerp(220 + k * 320, bx, u), lerp(660, by - 120, u) - Math.sin(u * Math.PI) * 150, lerp(190, 60, u), PAT[k + 3][0], PAT[k + 3][1], { rot: u * 3 });
        }
        if (lt > de) K.pill('FINE DETAIL', bx, 1160, 50, C.red, C.white, E(seg(lt, de, de + 0.25)));
        if (lt > ey) K.bigEye(290, 950, 0.75 * E(seg(lt, ey, ey + 0.25)), Math.sin(lt * 3) * 0.5, lt > no ? 0.45 : 0);
        if (lt > no) K.pill('BARELY NOTICE', 290, 1150, 50, C.ink, C.white, E(seg(lt, no, no + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + th, 'zip', { gain: 0.3 }); cue(st + th + 0.6, 'thud', { gain: 0.3 }); cue(st + ey, 'pop', { gain: 0.3 }); cue(st + no, 'pop', { gain: 0.25 });
  }
  // ── 7 · It also keeps less color than brightness, ──
  {
    const st = cut(6), ke = Wd('keeps', 6) - st, co = Wd('color', 6) - st, br = Wd('brightness', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 680], zoom: 0.1, note: 'two copies of the photo: COLOR (soft blurry low-res colour) pops on "color", BRIGHTNESS (sharp grey) pops on "brightness"',
      draw(lt, d, t) {
        disc();
        if (lt > co - 0.15) { K.jpegPic(540, 430, 600, 400, { px: 50, smooth: true, blur: 6, sc: E(seg(lt, co - 0.15, co + 0.15)), key: 'c' }); K.pill('COLOR: BLURRY', 540, 175, 50, C.pink, C.white, E(seg(lt, co, co + 0.25))); }
        if (lt > br - 0.15) { K.jpegPic(540, 940, 600, 400, { px: 3, gray: 1, sc: E(seg(lt, br - 0.15, br + 0.15)), key: 'g' }); K.pill('BRIGHTNESS: SHARP', 540, 685, 50, C.ink, C.white, E(seg(lt, br, br + 0.25))); }
        if (lt < co - 0.15) K.pill('KEEPS LESS…', 540, 640, 72, C.yellow, C.ink, E(seg(lt, ke - 0.1, ke + 0.15)));
      } });
    cue(st, 'whoosh'); cue(st + co, 'pop', { gain: 0.3 }); cue(st + br, 'pop', { gain: 0.3 });
  }
  // ── 8 · because your eyes care more about light and dark. ──
  {
    const st = cut(7), ey = Wd('eyes', 7) - st, mo = Wd('more', 7) - st, li = Wd('light', 7) - st, da = Wd('dark', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 680], zoom: 0.1, note: 'big eye looks around; LIGHT/DARK meter fills full on "light"; COLOR meter only a third; merged photo (grey + soft colour) looks normal on "dark"',
      draw(lt, d, t) {
        disc();
        K.bigEye(540, 330, 0.9 * E(seg(lt, 0, 0.3)), Math.sin(lt * 4) * 0.6);
        K.sizeMeter(430, 600, 480, lerp(0, 1, eo(seg(lt, li - 0.1, li + 0.5))), 'LIGHT/DARK', C.yellow);
        K.sizeMeter(430, 720, 480, lerp(0, 0.35, eo(seg(lt, mo, mo + 0.5))), 'COLOR', C.pink);
        if (lt > da) K.jpegPic(540, 1000, 420, 280, { px: 3, chroma: 1, sc: E(seg(lt, da, da + 0.25)), key: 'm' });
        if (lt > da + 0.3) K.check(820, 880, 0.5 * E(seg(lt, da + 0.3, da + 0.55)), 1);
      } });
    cue(st, 'whoosh'); cue(st + ey, 'pop', { gain: 0.25 }); cue(st + li, 'slide', { dur: 0.5, gain: 0.2 }); cue(st + da, 'pop', { gain: 0.3 }); cue(st + da + 0.3, 'sparkle', { dur: 0.3, gain: 0.25 });
  }
  // ── 9a · So the file shrinks about ten times ──
  {
    const st = cut(8), sh = Wd('shrinks', 8) - st, te = Wd('ten', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 700], zoom: 0.14, note: 'file 36 MB squeezes down to 3.6 MB on "shrinks"; ÷10 burst on "ten"',
      draw(lt, d, t) {
        disc();
        const u = eio(seg(lt, sh - 0.05, sh + 0.45));
        K.jpgFile(540, 620, lerp(1.1, 0.55, u), 'photo.jpg', u > 0.5 ? '3.6 MB' : '36 MB', { sizeCol: u > 0.5 ? G : C.ink });
        if (lt > te) { bigText('÷10', 540, 330, 150, C.yellow, 0.1, lerp(1.6, 1, eo(seg(lt, te, te + 0.2)))); K.burst(540, 330, 2, 1 - seg(lt, te, te + 0.6)); }
      } });
    cue(st, 'whoosh'); cue(st + sh, 'zip', { gain: 0.3 }); cue(st + te, 'slam', { gain: 0.3 });
  }
  // ── 9b · and still looks the same. ──
  {
    const st = cutW('and', 8), lo = Wd('looks', 8) - st, sa = Wd('same', 8) - st;
    add({ id: 'S10', at: st, cam: [540, 700], zoom: 0.1, note: 'BEFORE (36 MB) and AFTER (3.6 MB) photos stacked, identical; = sign on "looks"; green check on "same"',
      draw(lt, d, t) {
        disc();
        K.jpegPic(540, 470, 600, 400, { px: 3, sc: E(seg(lt, 0, 0.25)), key: 'b1' });
        K.pill('36 MB', 540, 250, 48, C.ink, C.white, E(seg(lt, 0, 0.25)));
        K.jpegPic(540, 990, 600, 400, { px: 3, chroma: 1, block: 0.06, sc: E(seg(lt, 0.15, 0.4)), key: 'b2' });
        K.pill('3.6 MB', 540, 770, 48, G, C.white, E(seg(lt, 0.15, 0.4)));
        if (lt > sa) K.check(880, 990, 0.6 * E(seg(lt, sa, sa + 0.25)), 1);
      } });
    cue(st, 'whoosh'); cue(st + lo, 'pop', { gain: 0.3 }); cue(st + sa, 'sparkle', { dur: 0.4, gain: 0.3 });
  }
  // ── 10 · But here's the twist. ──
  {
    const st = cut(9), tw = Wd('twist', 9) - st;
    add({ id: 'S11', at: st, cam: [540, 700], zoom: 0.2, note: 'hero shocked on a burst; THE TWIST pill on "twist"',
      draw(lt, d, t) {
        disc();
        K.burst(540, 620, 2.2, 0.6);
        K.man({ x: 540, y: 820, s: 0.62, arm: K.ARM.mouth, armL: K.ARM.down, eyes: 'wide', mouth: 'o', brow: 1 });
        if (lt > tw) K.pill('THE TWIST', 540, 240, 72, C.yellow, C.ink, E(seg(lt, tw, tw + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'boing', { gain: 0.3 }); cue(st + tw, 'pop', { gain: 0.35 });
  }
  // ── 11 · Squeeze too hard and the squares start to show, ──
  {
    const st = cut(10), ha = Wd('hard', 10) - st, sq = Wd('squares', 10) - st, sh = Wd('show', 10) - st;
    add({ id: 'S12', at: st, cam: [540, 650], zoom: 0.12, note: 'photo + QUALITY meter draining from 100% to 5% from "hard"; blocky 8x8 squares appear on "squares"; red BLOCKY! on "show"',
      draw(lt, d, t) {
        disc();
        const q = lerp(1, 0.05, eio(seg(lt, ha - 0.2, sq + 0.2)));
        K.jpegPic(540, 560, 880, 580, { px: 10, block: eo(seg(lt, sq - 0.3, sq + 0.4)), key: 'q' });
        K.sizeMeter(400, 1050, 440, q, 'QUALITY', q < 0.3 ? C.red : G, Math.round(q * 100) + '%');
        if (lt > sh) K.pill('BLOCKY!', 540, 200, 72, C.red, C.white, E(seg(lt, sh, sh + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ha, 'slide', { dur: 0.7, gain: 0.25 }); cue(st + sq, 'thud', { gain: 0.3 }); cue(st + sh, 'slam', { gain: 0.3 });
  }
  // ── 12 · and every edit and re-save loses a little more. ──
  {
    const st = cut(11), ed = Wd('edit', 11) - st, re = Wd('re-save', 11) - st, mo = Wd('more', 11) - st;
    const steps = [0, ed, re, mo - 0.15];
    add({ id: 'S13', at: st, cam: [540, 700], zoom: 0.1, note: 'four copies of a cat meme in a 2x2 grid, each a save later and worse; SAVE #n tags; red pill on "more"',
      draw(lt, d, t) {
        disc();
        for (let k = 0; k < 4; k++) {
          if (lt < steps[k] - 0.1) continue;
          const x = 290 + (k % 2) * 500, y = 430 + Math.floor(k / 2) * 520;
          K.jpegPic(x, y, 400, 400, { draw: (w, h) => K.memeDraw(w, h), px: 5, gen: k / 3, sc: E(seg(lt, steps[k] - 0.1, steps[k] + 0.2)), key: 'mm' + k });
          K.pill(k === 0 ? 'ORIGINAL' : 'SAVE #' + k, x, y + 245, 40, k === 3 ? C.red : C.ink, C.white, E(seg(lt, steps[k], steps[k] + 0.25)));
        }
        if (lt > mo) K.pill('A LITTLE WORSE EACH TIME', 540, 1200, 46, C.red, C.white, E(seg(lt, mo, mo + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + ed, 'pop', { gain: 0.3 }); cue(st + re, 'pop', { gain: 0.3 }); cue(st + mo - 0.15, 'pop', { gain: 0.35 });
  }
  // ── 13a · So that blurry meme isn't old, ──
  {
    const st = cut(12), bl = Wd('blurry', 12) - st, ol = Wd('old', 12) - st;
    add({ id: 'S14', at: st, cam: [540, 680], zoom: 0.12, note: 'big crunchy meme on "blurry"; OLD? pill crossed with a red X on "old"',
      draw(lt, d, t) {
        disc();
        K.jpegPic(540, 640, 640, 640, { draw: (w, h) => K.memeDraw(w, h), px: 7, gen: 1, sc: E(seg(lt, 0, 0.3)), rot: -0.03, key: 'big' });
        if (lt > ol) { K.pill('OLD?', 540, 1070, 72, C.ink, C.white, E(seg(lt, ol, ol + 0.2))); K.redX(540, 1070, lerp(0.9, 0.36, eo(seg(lt, ol + 0.15, ol + 0.35))), seg(lt, ol + 0.15, ol + 0.2)); }
      } });
    cue(st, 'whoosh'); cue(st + bl, 'pop', { gain: 0.3 }); cue(st + ol + 0.15, 'slam', { gain: 0.3 });
  }
  // ── 13b · it's just been saved too many times. ──
  {
    const st = cutW("it's", 12), sv = Wd('saved', 12) - st, ma = Wd('many', 12) - st, ti = Wd('times', 12) - st;
    add({ id: 'S15', at: st, cam: [540, 700], zoom: 0.14, note: 'hero beside the small crunchy meme; save counter runs 1 → 999+ from "saved"; hero winks to camera on "times"',
      draw(lt, d, t) {
        disc();
        K.jpegPic(760, 560, 420, 420, { draw: (w, h) => K.memeDraw(w, h), px: 6, gen: 1, sc: E(seg(lt, 0, 0.25)), rot: 0.04, key: 'small' });
        const n = Math.round(lerp(1, 999, eio(seg(lt, sv, ti))));
        if (lt > sv) K.pill('SAVES: ' + (n >= 999 ? '999+' : n), 760, 900, 58, C.red, C.white, E(seg(lt, sv, sv + 0.2)));
        K.man({ x: 270, y: 860, s: 0.55, arm: K.armPose(K.ARM.down, K.ARM.point, eo(seg(lt, ma - 0.3, ma))), finger: lt > ma ? Math.sin(lt * 11) * 0.3 : undefined, eyes: lt > ti ? 'wink' : 'n', mouth: lt > ti ? 'smirk' : 'smile', brow: 0.5, look: lt > ti ? 0 : 0.5 });
      } });
    cue(st, 'whoosh'); cue(st + sv, 'slide', { dur: 0.8, gain: 0.2 }); cue(st + ti, 'sparkle', { dur: 0.5, gain: 0.3 });
  }
  return { shots: S, cues: CUES };
}
