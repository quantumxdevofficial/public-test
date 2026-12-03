// HOW DO PASSKEYS REPLACE PASSWORDS?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, bigText, fillAll, circle, ell, line, rr } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';
const E = (v) => (v <= 0 ? 0 : eob(v));
const BLUE = '#3A7BD5', GREEN = '#5BAE6A';
const disc = (y = 740, r = 520) => { fillAll(C.bg); circle(540, y, r, '#E4DCCB'); };
// layout used by the "conversation" shots: website card top-left, phone bottom-right
const WX = 360, WY = 430, WS = 0.82, PX = 800, PY = 900, PSc = 0.72;

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // ── 1 · How do you log in with no password at all? ──────────────
  {
    const st = cut(0), lo = Wd('log', 0) - st, pa = Wd('password', 0) - st, al = Wd('all', 0) - st;
    add({ id: 'S01', at: st, cam: [540, 700], zoom: 0.12, note: 'phone login form, password dots type in from "log"; PASSWORD? pill on "password"; red X slams on "all"',
      draw(lt) {
        disc();
        K.phone(540, 700, 1.3 * E(seg(lt, 0, 0.3)), () => K.loginScreen(lt > lo ? (lt - lo) * 12 : 0, lt));
        if (lt > pa) K.pill('PASSWORD?', 540, 170, 80, C.ink, C.white, E(seg(lt, pa, pa + 0.25)));
        if (lt > al) K.redX(540, 760, lerp(1.6, 0.9, eo(seg(lt, al, al + 0.2))), 1);
      } });
    cue(st + 0.05, 'pop', { gain: 0.35 }); for (let i = 0; i < 8; i++) cue(st + lo + i / 12, 'tock', { gain: 0.12 }); cue(st + pa, 'pop', { gain: 0.35 }); cue(st + al + 0.05, 'slam', { gain: 0.45 });
  }
  // ── 2 · With a passkey, which is really two matching keys ────────
  {
    const st = cut(1), pk = Wd('passkey', 1) - st, tw = Wd('two', 1) - st, ke = Wd('keys', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 720], zoom: 0.12, note: 'passkey icon pops on "passkey" (PASSKEY pill); on "two" it splits into a blue padlock and a gold key; 2 KEYS pill on "keys"',
      draw(lt) {
        disc();
        const sp = eio(seg(lt, tw - 0.15, tw + 0.35));
        if (sp < 1) { ctx.save(); ctx.globalAlpha = 1 - sp; K.passkeyIcon(540, 720, 2.2 * E(seg(lt, 0, 0.3)) * (1 - 0.4 * sp), C.ink); ctx.restore(); }
        if (sp > 0) {
          K.padlock(lerp(540, 330, sp), 760, 1.05 * sp, 0, BLUE);
          K.privateKey(lerp(540, 790, sp), 760, 1.2 * sp, -0.5);
          bigText('+', 560, 760, 120, C.ink, 0, sp);
        }
        if (lt > pk && lt < ke) K.pill('PASSKEY', 540, 190, 84, C.yellow, C.ink, E(seg(lt, pk, pk + 0.25)));
        if (lt > ke) K.pill('2 MATCHING KEYS', 540, 190, 72, C.yellow, C.ink, E(seg(lt, ke, ke + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + pk, 'pop', { gain: 0.4 }); cue(st + tw, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(st + ke, 'pop', { gain: 0.4 });
  }
  // ── 3 · The website keeps the public one, like a lock ───────────
  {
    const st = cut(2), we = Wd('website', 2) - st, pu = Wd('public', 2) - st, lk = Wd('lock', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 640], zoom: 0.12, note: 'browser card pops on "website"; blue padlock drops onto it on "public" (PUBLIC KEY tag); padlock pulses on "lock"',
      draw(lt) {
        disc(660);
        K.browserCard(540, 560, 1.15 * E(seg(lt, we - 0.25, we + 0.05)), 'coolshop.com');
        if (lt > pu - 0.15) {
          const u = eob(seg(lt, pu - 0.15, pu + 0.25)), pul = lt > lk ? 1 + 0.12 * Math.sin(seg(lt, lk, lk + 0.4) * Math.PI) : 1;
          K.padlock(820, lerp(-200, 900, u), 0.85 * pul, 0, BLUE);
          K.pill('PUBLIC KEY', 540, 1170, 72, BLUE, C.white, E(seg(lt, pu, pu + 0.25)));
        }
        if (lt > lk) K.pill('= A LOCK', 540, 170, 80, C.yellow, C.ink, E(seg(lt, lk, lk + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + we - 0.2, 'pop', { gain: 0.35 }); cue(st + pu + 0.2, 'thud', { gain: 0.4 }); cue(st + lk, 'pop', { gain: 0.4 });
  }
  // ── 4 · and your phone keeps the private key that opens it ──────
  {
    const st = cut(3), ph = Wd('phone', 3) - st, pr = Wd('private', 3) - st, op = Wd('opens', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 700], zoom: 0.1, note: 'phone pops on "phone"; gold key appears on its screen on "private" (PRIVATE KEY pill); key slides into the blue padlock and it opens on "opens"',
      draw(lt) {
        disc();
        const pp = E(seg(lt, ph - 0.25, ph + 0.05));
        K.phone(330, 760, 1.05 * pp, () => { ctx.fillStyle = '#1F2A44'; ctx.fillRect(-166, -350, 332, 700); });
        K.padlock(820, 760, 0.95, eio(seg(lt, op + 0.15, op + 0.45)), BLUE);
        if (lt > pr - 0.1) {
          const m = eio(seg(lt, op - 0.35, op + 0.1));
          K.privateKey(lerp(330, 735, m), 760, 1.0 * E(seg(lt, pr - 0.1, pr + 0.2)), lerp(-1.2, 0, m));
          K.pill('PRIVATE KEY', 540, 1170, 72, C.yellow, C.ink, E(seg(lt, pr, pr + 0.25)));
        }
        if (lt > op + 0.3) K.pill('OPENS IT ✓', 540, 190, 80, GREEN, C.white, E(seg(lt, op + 0.3, op + 0.55)));
      } });
    cue(st, 'whoosh'); cue(st + ph - 0.2, 'pop', { gain: 0.35 }); cue(st + pr, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(st + op - 0.3, 'slide', { dur: 0.35, gain: 0.25 }); cue(st + op + 0.2, 'pop', { gain: 0.45 });
  }
  // ── 5 · To sign in, the site sends a random challenge ───────────
  {
    const st = cut(4), si = Wd('sign', 4) - st, se = Wd('sends', 4) - st, ch = Wd('challenge', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 660], zoom: 0.1, note: 'website card top-left, phone with passkey screen bottom-right, button pressed on "sign"; challenge card arcs site→phone from "sends"; RANDOM CHALLENGE pill on "challenge"',
      draw(lt) {
        disc();
        K.browserCard(WX, WY, WS, 'coolshop.com');
        K.phone(PX, PY, PSc, K.passkeyScreen(0, lt > si && lt < si + 0.4 ? 1 : 0));
        if (lt > si) K.ripple(PX, PY + 163 * PSc, seg(lt, si, si + 0.6));
        if (lt > se - 0.1) {
          const u = eio(seg(lt, se - 0.1, ch + 0.2));
          K.route(WX + 100, WY + 200, PX - 120, PY - 160, 260, 0, u);
          const [cx, cy] = K.arcAt(WX + 100, WY + 200, PX - 120, PY - 160, 260, u);
          K.challengeCard(cx, cy, lerp(0.35, 0.6, u), '7F3A 91C2', 0, lerp(-0.2, 0.1, u));
        }
        if (lt > ch) K.pill('RANDOM CHALLENGE', 540, 1170, 66, C.yellow, C.ink, E(seg(lt, ch, ch + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + si, 'pop', { gain: 0.3 }); cue(st + se - 0.1, 'slide', { dur: 0.6, gain: 0.3 }); cue(st + ch, 'pop', { gain: 0.4 });
  }
  // ── 6 · you unlock it with your face or fingerprint ─────────────
  {
    const st = cut(5), un = Wd('unlock', 5) - st, fa = Wd('face', 5) - st, fi = Wd('fingerprint', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 700], zoom: 0.12, note: 'phone big: Face ID scan from "unlock", green ✓ on "face" (FACE pill); fingerprint badge pops right on "fingerprint" (OR FINGERPRINT pill)',
      draw(lt) {
        disc();
        const ok = lt > fa + 0.15 ? 1 : 0;
        K.phone(540, 700, 1.3, K.faceLockScreen(ok, lt > un ? 1 : 0, lt));
        if (lt > fa) K.pill('FACE ✓', 540, 170, 80, GREEN, C.white, E(seg(lt, fa + 0.1, fa + 0.35)));
        if (lt > fi) {
          const p = E(seg(lt, fi, fi + 0.3));
          circle(880, 1060, 110 * p, C.ink); circle(880, 1060, 96 * p, '#2E3B5C'); if (p > 0.2) K.fpIcon(880, 1060, 1.5 * p, GREEN);
          K.pill('OR FINGERPRINT', 540, 1190, 62, C.yellow, C.ink, p);
        }
      } });
    cue(st, 'whoosh'); cue(st + un, 'sparkle', { dur: 0.5, gain: 0.2 }); cue(st + fa + 0.15, 'pop', { gain: 0.45 }); cue(st + fi, 'pop', { gain: 0.4 });
  }
  // ── 7 · and your phone signs it with the private key ────────────
  {
    const st = cut(6), si = Wd('signs', 6) - st, pr = Wd('private', 6) - st;
    add({ id: 'S07', at: st, cam: [540, 700], zoom: 0.12, note: 'challenge card big centre; gold key swings down and stamps a SIGNED seal on "signs"; PRIVATE KEY pill on "private"',
      draw(lt) {
        disc();
        K.challengeCard(540, 720, 1.4 * E(seg(lt, 0, 0.3)), '7F3A 91C2', seg(lt, si, si + 0.2));
        const sw = eio(seg(lt, si - 0.45, si)), back = eio(seg(lt, si + 0.15, si + 0.5));
        K.privateKey(lerp(880, 700, sw) + back * 80, lerp(330, 470, sw) - back * 120, 1.1, lerp(-0.6, 0.4, sw) - back * 0.6);
        if (lt > si && lt < si + 0.5) K.burst(806, 860, 2, 1 - seg(lt, si, si + 0.5));
        if (lt > pr) K.pill('PRIVATE KEY', 540, 1170, 72, C.yellow, C.ink, E(seg(lt, pr, pr + 0.25)));
        if (lt > si) K.pill('SIGNED', 540, 190, 84, C.ink, C.white, E(seg(lt, si, si + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + si - 0.4, 'slide', { dur: 0.35, gain: 0.25 }); cue(st + si, 'thud', { gain: 0.5 }); cue(st + pr, 'pop', { gain: 0.35 });
  }
  // ── 8 · The site checks it, and you're in ───────────────────────
  {
    const st = cut(7), ck = Wd('checks', 7) - st, yi = Wd('in', 7) - st;
    add({ id: 'S08', at: st, cam: [540, 660], zoom: 0.1, note: 'signed card flies phone→site; blue padlock beside the site checks it: seal turns green ✓ on "checks"; phone shows SIGNED IN + YOU\'RE IN on "in"',
      draw(lt) {
        disc();
        K.browserCard(WX, WY, WS, 'coolshop.com');
        K.padlock(WX + 250, WY + 290, 0.42, lt > ck ? 1 : 0, BLUE);
        K.phone(PX, PY, PSc, K.passkeyScreen(lt > yi ? 1 : 0));
        const u = eio(seg(lt, 0, ck - 0.05));
        if (lt < yi) { const [cx, cy] = K.arcAt(PX - 120, PY - 160, WX + 60, WY + 120, 220, u); K.challengeCard(cx, cy, lerp(0.55, 0.62, u), '7F3A 91C2', 1, 0.05, lt > ck ? 1 : 0); }
        if (lt > ck && lt < yi) K.pill('MATCHES ✓', 540, 1170, 72, GREEN, C.white, E(seg(lt, ck, ck + 0.25)));
        if (lt > yi) { K.pill("YOU'RE IN", 540, 1170, 80, GREEN, C.white, E(seg(lt, yi, yi + 0.25))); K.burst(PX, PY - 10, 2, 1 - seg(lt, yi, yi + 0.6)); }
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'zip', { gain: 0.3 }); cue(st + ck, 'pop', { gain: 0.45 }); cue(st + yi, 'sparkle', { dur: 0.6, gain: 0.45 });
  }
  // ── 9 · The private key never goes to the website ───────────────
  {
    const st = cut(8), pr = Wd('private', 8) - st, go = Wd('goes', 8) - st, we = Wd('website', 8) - st;
    add({ id: 'S09', at: st, cam: [540, 660], zoom: 0.1, note: 'phone with key; on "goes" the key tries to fly to the site and bounces back off a red X; NEVER SENT pill on "website"',
      draw(lt) {
        disc();
        K.browserCard(WX, WY, WS, 'coolshop.com');
        K.phone(PX, PY, PSc, () => { ctx.fillStyle = '#1F2A44'; ctx.fillRect(-166, -350, 332, 700); });
        const out = eo(seg(lt, go - 0.1, go + 0.25)), back = eio(seg(lt, go + 0.3, go + 0.7));
        const u = out * 0.45 * (1 - back);
        const [kx, ky] = K.arcAt(PX, PY, WX + 120, WY + 120, 200, u);
        K.privateKey(kx, ky, 0.75 * E(seg(lt, pr - 0.15, pr + 0.15)), -0.5);
        if (lt > go + 0.2) K.redX(560, 640, lerp(0.9, 0.42, eo(seg(lt, go + 0.2, go + 0.4))), 1);
        if (lt > pr) K.pill('PRIVATE KEY', 540, 1170, 72, C.yellow, C.ink, E(seg(lt, pr, pr + 0.25)));
        if (lt > we) K.pill('NEVER SENT', 540, 170, 80, C.red, C.white, E(seg(lt, we, we + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + pr, 'pop', { gain: 0.3 }); cue(st + go - 0.1, 'zip', { gain: 0.3 }); cue(st + go + 0.25, 'slam', { gain: 0.45 }); cue(st + we, 'pop', { gain: 0.35 });
  }
  // ── 10 · so if hackers steal its data, they only get locks ──────
  {
    const st = cut(9), ha = Wd('hackers', 9) - st, da = Wd('data', 9) - st, on = Wd('only', 9) - st, lo = Wd('locks', 9) - st;
    add({ id: 'S10', at: st, cam: [540, 700], zoom: 0.12, note: 'database left; hacker pops right on "hackers"; blue padlocks stream from the database to the hacker on "data"; ONLY LOCKS pill + "?" on "locks"',
      draw(lt, d, t) {
        disc();
        K.database(300, 720, 0.9, lt > da ? 0.6 + 0.4 * Math.sin(lt * 10) : 0);
        K.hacker(800, 760, 1.2 * E(seg(lt, ha - 0.15, ha + 0.15)), t, eio(seg(lt, da, on)));
        for (let k = 0; k < 4; k++) {
          const u = eio(seg(lt, da + k * 0.15, da + k * 0.15 + 0.45)); if (u <= 0) continue;
          const tx = [640, 960, 690, 910][k], ty = [690, 690, 600, 600][k];
          const [x, y] = K.arcAt(320, 560, tx, ty, 180, u);
          K.padlock(x, y, 0.32, 0, BLUE, Math.sin(lt * 4 + k) * 0.1);
        }
        if (lt > ha) K.pill('HACKERS', 540, 170, 80, C.red, C.white, E(seg(lt, ha, ha + 0.25)));
        if (lt > lo) { K.pill('ONLY LOCKS', 540, 1170, 76, C.yellow, C.ink, E(seg(lt, lo, lo + 0.25))); bigText('?', 800, 300, 140, C.white, 0, E(seg(lt, lo, lo + 0.3))); }
      } });
    cue(st, 'whoosh'); cue(st + ha, 'pop', { gain: 0.4 }); cue(st + da, 'slide', { dur: 0.8, gain: 0.25 }); cue(st + lo, 'boing', { gain: 0.4 });
  }
  // ── 11a · The twist? ─────────────────────────────────────────────
  {
    const st = cut(10), tw = Wd('twist', 10) - st, ea = Wd('each', 10) - 0.08;
    add({ id: 'S11', at: st, cam: [540, 700], zoom: 0.1, note: 'THE TWIST red pill; key spins in',
      draw(lt) {
        disc();
        K.privateKey(540, 760, 1.6 * E(seg(lt, 0, 0.35)), lerp(-3, -0.4, eo(seg(lt, 0, 0.5))));
        if (lt > tw) K.pill('THE TWIST', 540, 200, 90, C.red, C.white, E(seg(lt, tw, tw + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + tw, 'boing', { gain: 0.35 });
    // ── 11b · Each passkey is tied to the real site's address ──────
    const st2 = ea, ti = Wd('tied', 10) - st2, re = Wd('real', 10) - st2, ad = Wd('address', 10) - st2;
    add({ id: 'S12', at: st2, cam: [540, 660], zoom: 0.1, note: 'browser card top; key below; on "tied" a gold tag "coolshop.com" ties to the key; on "real"/"address" the url highlights yellow + REAL ADDRESS pill',
      draw(lt) {
        disc();
        K.browserCard(540, 470, 1.0, 'coolshop.com', { hi: eio(seg(lt, re, re + 0.25)) });
        K.privateKey(330, 940, 1.3 * E(seg(lt, 0, 0.3)), -0.2);
        if (lt > ti - 0.1) K.siteTag(225, 930, 690, 1010, 'coolshop.com', 1.35, E(seg(lt, ti - 0.1, ti + 0.2)));
        if (lt > ad) K.pill('REAL ADDRESS', 540, 1190, 70, C.yellow, C.ink, E(seg(lt, ad, ad + 0.25)));
      } });
    cue(st2, 'whoosh'); cue(st2 + ti, 'pop', { gain: 0.4 }); cue(st2 + re, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(st2 + ad, 'pop', { gain: 0.35 });
  }
  // ── 12 · so a fake look-alike site gets nothing ─────────────────
  {
    const st = cut(11), fa = Wd('fake', 11) - st, lk = Wd('look', 11) - st, no = Wd('nothing', 11) - st;
    add({ id: 'S13', at: st, cam: [540, 660], zoom: 0.12, note: 'fake red c00lshop.com card drops in with a hook on "fake"; url flashes red on "look-alike"; key with its tag stays put, red X + GETS NOTHING on "nothing"',
      draw(lt) {
        disc();
        K.hook(880, 330 + Math.sin(lt * 3) * 12, 0.6);
        K.browserCard(500, lerp(-400, 470, eob(seg(lt, fa - 0.2, fa + 0.2))), 1.0, 'c00lshop.com', { fake: true, hi: lt > lk ? 0.5 + 0.5 * Math.sin(lt * 10) : 0 });
        K.privateKey(330, 940, 1.3, -0.2);
        K.siteTag(225, 930, 690, 1010, 'coolshop.com', 1.35, 1);
        if (lt > fa) K.pill('FAKE SITE', 540, 170, 80, C.red, C.white, E(seg(lt, fa, fa + 0.25)));
        if (lt > no) { K.redX(500, 560, lerp(1.1, 0.55, eo(seg(lt, no, no + 0.2))), 1); K.pill('GETS NOTHING', 540, 1190, 72, C.ink, C.white, E(seg(lt, no, no + 0.25))); }
      } });
    cue(st, 'whoosh'); cue(st + fa, 'thud', { gain: 0.4 }); cue(st + lk, 'alarm', { dur: 0.6, gain: 0.2 }); cue(st + no + 0.05, 'slam', { gain: 0.5 });
  }
  // ── 13 · No password to type means no password to steal ─────────
  {
    const st = cut(12), ty = Wd('type', 12) - st, me = Wd('means', 12) - st, stl = Wd('steal', 12) - st;
    add({ id: 'S14', at: st, cam: [540, 700], zoom: 0.14, note: 'password dots card with red X on "type"; X\'d card shrinks away and the passkey icon + gold key pop in on "means"; NOTHING TO STEAL pill on "steal"',
      draw(lt) {
        disc();
        const sw = eio(seg(lt, me - 0.1, me + 0.3));
        if (sw < 1) {
          const s = 1.2 * E(seg(lt, 0, 0.3)) * (1 - sw);
          K.passDots(540, 720, s, 8, lt * 14);
          if (lt > ty) K.redX(540, 720, s * lerp(0.9, 0.5, eo(seg(lt, ty, ty + 0.2))), 1);
        }
        if (sw > 0) {
          if (lt > stl) K.burst(540, 720, 3, 1 - seg(lt, stl, stl + 0.6));
          K.passkeyIcon(470, 720, 1.8 * sw, BLUE);
          K.privateKey(760, 760, 1.0 * sw, -0.6);
        }
        if (lt > stl) K.pill('NOTHING TO STEAL', 540, 1170, 66, C.yellow, C.ink, E(seg(lt, stl, stl + 0.25)));
        if (lt > me) K.pill('PASSKEY', 540, 190, 90, C.yellow, C.ink, E(seg(lt, me, me + 0.25)));
      } });
    cue(st, 'whoosh'); for (let i = 0; i < 8; i++) cue(st + i / 14, 'tock', { gain: 0.1 }); cue(st + ty + 0.05, 'slam', { gain: 0.4 }); cue(st + me, 'zip', { gain: 0.3 }); cue(st + stl, 'sparkle', { dur: 0.7, gain: 0.45 });
  }

  return { shots: S, cues: CUES };
}
