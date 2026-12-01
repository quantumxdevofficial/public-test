// WHY CAN A TEXT ONLY HOLD 160 CHARACTERS?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, circle, ell, line, rr } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const E = (v) => (v <= 0 ? 0 : eob(v));
const disc = () => { fillAll(C.bg); circle(540, 740, 520, '#E4DCCB'); };
const G = K.FC.green;
const LONG = 'Hey! Running ten minutes late, the bus broke down again. Save me a seat by the window and grab me a coffee please. I owe you one, see you very soon!! :)';
const LINES = ['WHERE ARE YOU?', 'SEE YOU AT 8.', 'CALL ME LATER.', 'IS IT RAINING?'];

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // ── 1 · Why does one text only hold a hundred and sixty characters? ──
  {
    const st = cut(0), te = Wd('text', 0) - st, hu = Wd('hundred', 0) - st, ch = Wd('characters', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 700], zoom: 0.14, note: 'phone: a long text types itself, counter climbs to 160/160 on "characters" and turns red; ? on "text"; 160 MAX pill',
      draw(lt, d, t) {
        disc();
        const n = Math.round(lerp(0, 160, eio(seg(lt, 0.1, ch + 0.05))));
        K.phone(540, 700, E(seg(lt, 0, 0.35)), () => K.smsScreen({ text: LONG, chars: n, count: n, size: 26, red: lt > ch ? 1 : 0 }));
        if (lt > te) { K.qMark(190, 480, E(seg(lt, te, te + 0.25)), t, 1); }
        if (lt > hu) K.qMark(900, 430, E(seg(lt, hu, hu + 0.25)), t + 0.6, 1);
        if (lt > ch) K.pill('160 MAX', 540, 220, 66, C.red, C.white, E(seg(lt, ch, ch + 0.25)));
      } });
    cue(st + 0.05, 'pop', { gain: 0.3 }); cue(st + 0.2, 'slide', { dur: 2.5, gain: 0.12 }); cue(st + te, 'boing', { gain: 0.25 }); cue(st + ch, 'slam', { gain: 0.3 });
  }
  // ── 2 · Well, in nineteen eighty five, ──
  {
    const st = cut(1), ni = Wd('nineteen', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 740], zoom: 0.12, note: 'year card 1985 drops in on "nineteen"',
      draw(lt, d, t) {
        disc();
        K.yearCard(540, lerp(-300, 760, eob(seg(lt, 0, ni + 0.3))), 1.15, '1985', 'YEAR', lerp(-0.2, -0.04, seg(lt, ni, ni + 0.4)));
      } });
    cue(st, 'whoosh'); cue(st + ni + 0.15, 'thud', { gain: 0.35 });
  }
  // ── 3 · German engineer Friedhelm Hillebrand sat at a typewriter ──
  {
    const st = cut(2), en = Wd('engineer', 2) - st, fr = Wd('friedhelm', 2) - st, ty = Wd('typewriter', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.1, note: 'hero (engineer) beside a red typewriter; ENGINEER pill on "engineer"; name tag on "Friedhelm"; keys clack on "typewriter"',
      draw(lt, d, t) {
        disc();
        K.man({ x: 270, y: 760, s: 0.55, arm: K.armPose(K.ARM.down, K.ARM.point, eo(seg(lt, ty - 0.3, ty))), finger: 0.1, eyes: 'n', mouth: 'smile', brow: 0.4, look: 0.5 });
        K.typewriter(740, 900, 0.62, LINES, lt > ty ? (lt - ty) * 14 : 0, t, lt > ty ? 1 : 0);
        if (lt > en) K.pill('ENGINEER', 270, 360, 54, C.ink, C.white, E(seg(lt, en, en + 0.25)));
        if (lt > fr) K.pill('FRIEDHELM HILLEBRAND', 540, 1170, 50, C.yellow, C.ink, E(seg(lt, fr, fr + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + en, 'pop', { gain: 0.3 }); cue(st + fr, 'pop', { gain: 0.3 }); cue(st + ty, 'tock', { gain: 0.25 }); cue(st + ty + 0.15, 'tock', { gain: 0.2 });
  }
  // ── 4 · and typed out random sentences. ──
  {
    const st = cut(3), ty = Wd('typed', 3) - st, se = Wd('sentences', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 560], zoom: 0.16, note: 'typewriter close-up, everyday sentences type onto the paper from "typed"; SENTENCES pill on "sentences"',
      draw(lt, d, t) {
        disc();
        K.typewriter(540, 840, 1.05, LINES, Math.max(0, (lt - ty + 0.1) * 26), t, 1);
        if (lt > se) K.pill('EVERYDAY SENTENCES', 540, 1160, 54, C.ink, C.white, E(seg(lt, se, se + 0.25)));
      } });
    cue(st, 'whoosh'); for (let k = 0; k < 8; k++) cue(st + ty + k * 0.22, 'tock', { gain: 0.16 });
  }
  // ── 5 · Almost every one fit in a hundred and sixty. ──
  {
    const st = cut(4), ev = Wd('every', 4) - st, fi = Wd('fit', 4) - st, hu = Wd('hundred', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 700], zoom: 0.1, note: 'sentence strips with character counts pop on "every"; ruler bar to 160 on "fit"; green check + UNDER 160 on "hundred"',
      draw(lt, d, t) {
        disc();
        LINES.forEach((l, i) => {
          const a = E(seg(lt, i * 0.12, 0.25 + i * 0.12)); if (a <= 0) return;
          ctx.save(); ctx.translate(470, 330 + i * 150); ctx.scale(a, a);
          rr(-330, -52, 560, 104, 22); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
          ctx.fillStyle = C.ink; ctx.font = '700 40px "DejaVu Sans Mono", monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(l, -300, 2);
          ctx.restore();
          K.pill(String(l.length), 820, 330 + i * 150, 46, G, C.white, a);
        });
        if (lt > fi) {
          const p = eo(seg(lt, fi, fi + 0.5));
          rr(140, 940, 800, 60, 30); ctx.fillStyle = '#D5CCB8'; ctx.fill();
          rr(140, 940, 800 * 0.1 * p, 60, 30); ctx.fillStyle = G; ctx.fill();
          line([[940, 910], [940, 1030]], C.red, 10);
        }
        if (lt > hu) { K.pill('ALL UNDER 160', 500, 1140, 56, G, C.white, E(seg(lt, hu, hu + 0.25))); K.checkBadge(880, 1140, 0.6, E(seg(lt, hu, hu + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + ev, 'pop', { gain: 0.25 }); cue(st + ev + 0.24, 'pop', { gain: 0.2 }); cue(st + fi, 'slide', { dur: 0.4, gain: 0.2 }); cue(st + hu, 'sparkle', { dur: 0.4, gain: 0.3 });
  }
  // ── 6 · Postcards were short too, so that was plenty. ──
  {
    const st = cut(5), po = Wd('postcards', 5) - st, sh = Wd('short', 5) - st, pl = Wd('plenty', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 720], zoom: 0.1, note: 'postcards fly in on "postcards" (a short scribble each); SHORT pill on "short"; 160 = PLENTY green pill on "plenty"',
      draw(lt, d, t) {
        disc();
        const pc = [[330, 500, -0.12], [720, 640, 0.1], [450, 890, 0.05]];
        pc.forEach(([x, y, r], i) => {
          const p = eo(seg(lt, po - 0.15 + i * 0.12, po + 0.25 + i * 0.12)); if (p <= 0) return;
          K.mailPostcard(lerp(x + (i % 2 ? 900 : -900), x, p), y, 0.85, r);
        });
        if (lt > sh) K.pill('SHORT', 840, 360, 60, C.ink, C.white, E(seg(lt, sh, sh + 0.25)));
        if (lt > pl) K.pill('160 = PLENTY', 540, 1160, 60, G, C.white, E(seg(lt, pl, pl + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + po, 'slide', { dur: 0.5, gain: 0.25 }); cue(st + sh, 'pop', { gain: 0.3 }); cue(st + pl, 'sparkle', { dur: 0.4, gain: 0.3 });
  }
  // ── 7 · Each letter uses just seven bits, ──
  {
    const st = cut(6), le = Wd('letter', 6) - st, ju = Wd('just', 6) - st, se = Wd('seven', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 700], zoom: 0.12, note: 'letter A pops on "letter", its 7 bits flip in on "just"; second row H; 7 BITS pill on "seven"',
      draw(lt, d, t) {
        disc();
        K.bitRow(560, 560, 1, 'A', '1000001', seg(lt, ju - 0.3, ju + 0.35), E(seg(lt, 0, 0.25)));
        if (lt > le + 0.2) K.bitRow(560, 760, 1, 'H', '1001000', seg(lt, ju, se + 0.2), E(seg(lt, le + 0.2, le + 0.45)));
        if (lt > se) K.pill('7 BITS EACH', 540, 1000, 64, C.yellow, C.ink, E(seg(lt, se, se + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + le, 'pop', { gain: 0.3 }); cue(st + ju, 'sparkle', { dur: 0.5, gain: 0.2 }); cue(st + se, 'pop', { gain: 0.35 });
  }
  // ── 8 · so they all squeeze into one tiny packet. ──
  {
    const st = cut(7), al = Wd('all', 7) - st, sq = Wd('squeeze', 7) - st, pa = Wd('packet', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 720], zoom: 0.12, note: 'grid of 160 tiny letter tiles on "all"; they stream into an envelope/packet from "squeeze"; 140 BYTES label on "packet"',
      draw(lt, d, t) {
        disc();
        const ga = E(seg(lt, 0, 0.3));
        for (let i = 0; i < 160; i++) {
          const c = i % 16, r = Math.floor(i / 16);
          const x0 = 220 + c * 43, y0 = 250 + r * 40;
          const u = eio(seg(lt, sq - 0.1 + (i % 40) * 0.012 + r * 0.03, sq + 0.4 + (i % 40) * 0.012 + r * 0.03));
          if (u >= 1) continue;
          const x = lerp(x0, 540, u), y = lerp(y0, 860, u), s = ga * (1 - u * 0.7);
          if (s <= 0) continue;
          rr(x - 17 * s, y - 15 * s, 34 * s, 30 * s, 6 * s); ctx.fillStyle = (i * 7) % 11 === 0 ? C.yellow : C.white; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.ink; ctx.stroke();
        }
        const pp = E(seg(lt, sq - 0.3, sq));
        if (pp > 0) K.envelope(540, 900, 1.5 * pp, Math.sin(lt * 20) * 0.03 * seg(lt, sq, pa), null, 0);
        if (lt > pa) K.pill('160 LETTERS = 140 BYTES', 540, 1160, 50, C.ink, C.white, E(seg(lt, pa, pa + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + al, 'pop', { gain: 0.25 }); cue(st + sq, 'slide', { dur: 0.8, gain: 0.25 }); cue(st + pa, 'thud', { gain: 0.3 });
  }
  // ── 9 · But here's the twist. ──
  {
    const st = cut(8), tw = Wd('twist', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 720], zoom: 0.2, note: 'laughing emoji spins in on a burst; THE TWIST pill on "twist"',
      draw(lt, d, t) {
        disc();
        const p = eob(seg(lt, 0, 0.45));
        K.burst(540, 760, 2.2, 0.6);
        K.emojiFace(540, 760, 2.4 * p, 'laugh', 'a', t, lerp(-1.5, 0, p));
        if (lt > tw) K.pill('THE TWIST', 540, 240, 72, C.yellow, C.ink, E(seg(lt, tw, tw + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'boing', { gain: 0.3 }); cue(st + tw, 'pop', { gain: 0.35 });
  }
  // ── 10 · Add one emoji and the phone switches codes, ──
  {
    const st = cut(9), em = Wd('emoji', 9) - st, ph = Wd('phone', 9) - st, sw = Wd('switches', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 700], zoom: 0.12, note: 'phone "On my way" counter /160; emoji pops into the bubble on "emoji"; code pill flips 7-BIT → 16-BIT on "switches", counter now /70',
      draw(lt, d, t) {
        disc();
        const on = lt > em;
        K.phone(330, 700, 0.95, () => K.smsScreen({ text: 'On my way', count: on ? 10 : 9, max: lt > sw ? 70 : 160, red: lt > sw ? 1 : 0,
          emoji: on ? (x, y) => K.emojiFace(x, y, 0.4 * E(seg(lt, em, em + 0.25)), 'laugh', 'a', t) : null }));
        if (lt > ph) {
          const f = eo(seg(lt, sw, sw + 0.3));
          ctx.save(); ctx.translate(820, 640); ctx.scale(1, Math.abs(Math.cos(f * Math.PI)) || 0.01);
          K.pill(f < 0.5 ? '7-BIT' : '16-BIT', 0, 0, 62, f < 0.5 ? C.ink : C.red, C.white, E(seg(lt, ph, ph + 0.25)));
          ctx.restore();
          bigText('CODE', 820, 520, 54, C.ink, 0, E(seg(lt, ph, ph + 0.25)));
        }
      } });
    cue(st, 'whoosh'); cue(st + em, 'pop', { gain: 0.35 }); cue(st + ph, 'pop', { gain: 0.25 }); cue(st + sw, 'zip', { gain: 0.3 });
  }
  // ── 11 · so the limit crashes to seventy. ──
  {
    const st = cut(10), li = Wd('limit', 10) - st, cr = Wd('crashes', 10) - st, se = Wd('seventy', 10) - st;
    add({ id: 'S11', at: st, cam: [540, 720], zoom: 0.16, note: 'big 160 on "limit"; falls and cracks on "crashes"; red 70 slams in on "seventy"',
      draw(lt, d, t) {
        disc();
        const fall = eio(seg(lt, cr - 0.05, cr + 0.4));
        if (fall < 1) { ctx.save(); ctx.globalAlpha = 1 - fall; bigText('160', 540 + Math.sin(lt * 40) * 10 * seg(lt, cr - 0.2, cr), lerp(720, 1050, fall), 300, C.white, fall * 0.8, E(seg(lt, 0, 0.25)) * (1 - 0.5 * fall)); ctx.restore(); }
        if (lt > cr) K.arrow(860, 520, 300, Math.PI / 2, seg(lt, cr, cr + 0.2));
        if (lt > se) { bigText('70', 540, 760, 380, C.red, 0, lerp(1.6, 1, eo(seg(lt, se, se + 0.2)))); K.pill('CHARACTERS', 540, 1080, 56, C.ink, C.white, E(seg(lt, se + 0.1, se + 0.35))); }
      } });
    cue(st, 'whoosh'); cue(st + li, 'pop', { gain: 0.3 }); cue(st + cr, 'slide', { dur: 0.4, gain: 0.25 }); cue(st + se, 'slam', { gain: 0.35 });
  }
  // ── 12 · Write more, and it splits into pieces that get rejoined. ──
  {
    const st = cut(11), mo = Wd('more', 11) - st, sp = Wd('splits', 11) - st, rj = Wd('rejoined', 11) - st;
    add({ id: 'S12', at: st, cam: [540, 700], zoom: 0.1, note: 'one long bubble on "more"; splits into 1/3 2/3 3/3 pieces that travel right on "splits"; snap back together + check on "rejoined"',
      draw(lt, d, t) {
        disc();
        const s = eo(seg(lt, sp, sp + 0.4)), j = eio(seg(lt, rj - 0.2, rj + 0.25));
        const sep = s * (1 - j);
        for (let i = 0; i < 3; i++) {
          const x = lerp(540, [250, 540, 830][i], sep), y = lerp(420 + i * 175, [460, 680, 900][i], sep) ;
          K.msgPiece(x, y, 0.95, `${i + 1}/3`, sep * (i - 1) * 0.12, E(seg(lt, i * 0.08, 0.25 + i * 0.08)));
        }
        if (lt > sp) K.pill('SENT IN PIECES', 540, 240, 54, C.ink, C.white, E(seg(lt, sp, sp + 0.25)) * (1 - seg(lt, rj - 0.2, rj)));
        if (lt > rj) { K.checkBadge(860, 1000, 0.7, E(seg(lt, rj, rj + 0.25))); K.pill('REJOINED', 540, 1160, 60, G, C.white, E(seg(lt, rj, rj + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + mo, 'pop', { gain: 0.3 }); cue(st + sp, 'zip', { gain: 0.3 }); cue(st + rj, 'thud', { gain: 0.3 }); cue(st + rj + 0.15, 'sparkle', { dur: 0.4, gain: 0.25 });
  }
  // ── 13 · And the very first text, in nineteen ninety two? ──
  {
    const st = cut(12), fi = Wd('first', 12) - st, ni = Wd('nineteen', 12) - st;
    add({ id: 'S13', at: st, cam: [540, 700], zoom: 0.12, note: 'old computer typing on "first"; 1992 year card drops in on "nineteen"',
      draw(lt, d, t) {
        disc();
        K.retroPC(540 - 210 * eo(seg(lt, ni - 0.2, ni + 0.2)), 820, 0.95, () => {
          ctx.fillStyle = '#2A6A4A'; ctx.font = '700 34px "DejaVu Sans Mono", monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          ctx.fillText('> SEND SMS_' .slice(0, Math.floor(clamp((lt - fi + 0.3) * 14, 0, 11))), -170, -20);
        });
        if (lt > fi) K.pill('FIRST TEXT EVER', 540, 300, 58, C.ink, C.white, E(seg(lt, fi, fi + 0.25)));
        if (lt > ni - 0.1) K.yearCard(820, lerp(-300, 760, eob(seg(lt, ni - 0.1, ni + 0.35))), 0.75, '1992', 'YEAR', 0.08);
      } });
    cue(st, 'whoosh'); cue(st + fi, 'pop', { gain: 0.3 }); cue(st + ni + 0.25, 'thud', { gain: 0.35 });
  }
  // ── 14 · Merry Christmas. A hundred and forty five characters to spare. ──
  {
    const st = cut(13), me = Wd('merry', 13) - st, hu = Wd('hundred', 13) - st, sp = Wd('spare', 13) - st;
    add({ id: 'S14', at: st, cam: [540, 700], zoom: 0.14, note: 'phone: "Merry Christmas" bubble on "Merry", counter 15/160; burst + 145 LEFT on "hundred"; sparkles + 145 TO SPARE pill on "spare"',
      draw(lt, d, t) {
        disc();
        K.phone(540, 700, 1.0, () => K.smsScreen({ text: 'Merry Christmas', p: E(seg(lt, me - 0.1, me + 0.2)), count: lt > me ? 15 : 0, size: 32, name: 'Richard' }));
        if (lt > hu) K.burst(800, 320, 1.3, 1 - seg(lt, hu + 0.2, hu + 0.8));
        if (lt > hu) K.pill('145 LEFT', 800, 320, 54, C.yellow, C.ink, E(seg(lt, hu, hu + 0.25)));
        if (lt > sp) K.pill('145 CHARACTERS TO SPARE', 540, 1160, 50, G, C.white, E(seg(lt, sp, sp + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + me, 'pop', { gain: 0.35 }); cue(st + hu, 'sparkle', { dur: 0.5, gain: 0.3 }); cue(st + sp, 'pop', { gain: 0.35 });
  }
  return { shots: S, cues: CUES };
}
