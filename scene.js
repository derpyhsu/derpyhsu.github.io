// Derpy's portfolio: a pop-up-book paper office that grows with a career (9 scenes, plus my chameleon on the monitor).
// Built on the Papercraft skill (MIT, xikhar/papercraft): harness.js and lib/ are the skill's files, with small marked edits (portfolio edit: ...).
//
// PAPER SPEC
// BRIEF    one engineer's office told as a pop-up book: a single desk at night grows into a team floor.
// SUBJECT  my desk (me from behind, chair, monitor, lamp, mug), later a 10-person team, a server corner, a whiteboard.
// STOCK    warm cream card (#f3ece0); ground a quiet putty cream: the plain background the brief asks for.
// PALETTE  ink #2e2520, wood #c48a57, slate #3d4250, coral #d9654a, mustard #e0ad45, teal-green #3e9a72, dusty blue #5f7fa6.
// LIGHT    key upper left 45-55 deg up, frontal fill ~1/3; night = moon + desk lamp; golden morning; day.
// LENS     28 deg macro, pitch 38-50, tilt-shift band on the subject.
// MOTION   step scroll: one gesture = one glide (1.8 s) + pieces rise on hinges with overshoot, staggered 0.06-0.12 s.
// LIFE     screen that ticks, lamp pool, hover wobble, confetti, review bubbles.
// BANNED   pure white, black, grey shadows, things that scale or fade in.
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { platform, paperMaterial } from 'papercraft/lib/paperkit-3d.js';
import { createHarness, MOODS } from './harness.js';

// language: ?lang=, then the switch (saved), then the browser; everything printed on the paper reads it once at build, so switching reloads
const LANG = window.__LANG || 'zh', EN = LANG === 'en', L = (zh, en) => (EN ? en : zh);

// fonts for printed text (cards print once at build)
await Promise.race([
  Promise.all(['700 40px "Noto Sans TC"', '500 40px "JetBrains Mono"', '700 40px "JetBrains Mono"', '900 40px "Noto Serif TC"'].map((f) => document.fonts.load(f))),
  new Promise((r) => setTimeout(r, 2500)),
]);

const C = {
  ground: '#e3d9c6', wash: '#d8ccb5', washB: '#ebe2d1',
  ink: '#2e2520', cream: '#f4ecdc',
  wood: '#c48a57', woodD: '#8c5a36', woodL: '#d9a878',
  slate: '#3d4250', slateL: '#596071', screen: '#17202a',
  coral: '#d9654a', coralD: '#a8452f', mustard: '#e0ad45', mustardD: '#b98423',
  green: '#3e9a72', greenD: '#2b6f52', navy: '#34475c', blue: '#5f7fa6', blueD: '#405f86',
  sage: '#86a578', sageD: '#557a4c', pot: '#b7643f',
  skin: '#e7bf9a', skinD: '#c99a72', hair: '#3a2a22', hairB: '#6b4a32',
  rug: '#c58a6c', carpet: '#d4c4a3', floorS: '#bfc3bb', cork: '#c99c66', board: '#efe9dc',
};
const D = P2.draw2;
const MONO = '"JetBrains Mono", ui-monospace, monospace', SANS = '"Noto Sans TC", system-ui, sans-serif', SERIF = '"Noto Serif TC", serif';

const MOOD_SET = {
  night: { ...MOODS.night, ki: 1.25, si: 0.7, post: { ...MOODS.night.post, exposure: 0.86, haze: '#1f2338', hazeStart: 20, hazeEnd: 64, hazeAmount: 0.6, vignette: 0.18 } },
  dusk: { ...MOODS.dusk, fill: '#8f86b4', fi: 1.0, sky: '#c9b7c8', si: 0.7, post: { ...MOODS.dusk.post, saturation: 0.9, haze: '#a99aa6', hazeStart: 30, hazeEnd: 90, hazeAmount: 0.3 } },
  golden: { key: '#ffe2bd', ki: 3.2, dir: [-0.82, 0.62, 0.5], fill: '#c9cbe0', fi: 0.9, sky: '#fff1de', skyG: '#8f8072', si: 0.45, leak: '#93583a',
    post: { exposure: 0.86, tint: [1.02, 0.995, 0.975], saturation: 0.97, haze: '#ecdcc0' } },
};

// phones are fill-bound: every pixel runs PCSS shadows, a depth-of-field gather and a grade pass with contact AO (15 depth
// reads a pixel). Phones get a smaller shadow map, fewer shadow and blur taps, no contact AO / sharpen / chroma, and start
// at 1x. ?full forces the desktop look on a phone, ?phone the phone one on a desktop (to compare on one device)
const QS = new URLSearchParams(location.search);
const PHONE = QS.has('phone') || (!QS.has('full') && matchMedia('(pointer: coarse)').matches);
const H = createHarness({
  ground: C.ground, stock: '#f3ece0', bounds: { x0: -42, x1: 42, z0: -36, z1: 18 },
  view: { pitch: 40, dist: 25, target: [0, 3.4, -0.6], fov: 28, yaw: 12 },
  autoOpen: false, roam: true, mood: 'night', moods: MOOD_SET,
  light: { ground: '#a8957a', leak: '#9a6440', shadowExtent: 38, distance: 90, mapSize: PHONE ? 1024 : 2048, target: new THREE.Vector3(0, 0, -6), ...(PHONE ? { blockerSamples: 4, filterSamples: 8 } : {}) },
  lens: { taps: PHONE ? 8 : 16, samples: 2, ...(PHONE ? { ao: 0, sharpen: 0, chroma: 0, edgeLine: 0 } : {}), haze: '#d9ccb2', hazeStart: 40, hazeEnd: 110, hazeAmount: 0.22, focusBand: 0.36, ramp: 0.34, maxBlur: 12, vignette: 0.05, greenDesat: 0.1 },
});

// ---- helpers ----------------------------------------------------------------------------------------------------
const draw = (fn, w, h, name) => P2.fromDrawing(fn, { w, h, name });
const seg = (g, x0, y0, x1, y1, t) => { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L * t / 2, ny = dx / L * t / 2; D.poly(g, [[x0 + nx, y0 + ny], [x1 + nx, y1 + ny], [x1 - nx, y1 - ny], [x0 - nx, y0 - ny]]); };
// text printed on a card, in shape units (the print's y is up: flip it locally)
function txt(P, s, x, y, size, color, { font = SANS, weight = 700, align = 'center', rot = 0 } = {}) {
  P.draw((g) => {
    g.translate(x, y); g.rotate(rot); g.scale(P.px, -P.px);
    g.font = `${weight} ${size / P.px}px ${font}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle';
    g.fillText(s, 0, 0);
  });
}
const woodPrint = (base) => (P) => {
  P.gradient(P2.shade(base, 0.08), P2.shade(base, -0.12), 0.2);
  P.marks('hatch', { color: P2.shade(base, -0.35), alpha: 0.22, size: 0.05, angle: 0.02 });
  P.marks('dab', { color: P2.shade(base, 0.25), alpha: 0.12, size: 0.12, density: 0.3 });
  P.innerShade(C.woodD, { alpha: 0.35, blurPx: 8 });
};

// pieces registry: chapter -> [{ h, delay }]; picks: mesh -> info
// every piece is up for a range of chapters [from, to]; a number means "from then on"
const pieces = [];
const picks = [];
const pickOf = (h) => { let r = null; h.group.traverse((o) => { if (!r && o.userData.pick) r = o.userData.pick; }); return r; };
// pieces were authored for 10 chapters; the two bridge chapters (3: org change, 6: closure) were folded into their
// neighbours, and the side-projects chapter (PERSONAL) was added after the third job, so authored chapter numbers map onto
// the 9 there are now (a range inside a removed chapter never shows). An authored piece whose range runs across PERSONAL
// skips it, unless it is part of my desk at home (HOME, set where that chapter is built)
const PERSONAL = 6;
const FROM8 = [0, 1, 2, 3, 3, 4, 5, 5, 7, 8], TO8 = [0, 1, 2, 2, 3, 4, 4, 5, 7, 8];
const put = (range, h, delay, info = null) => {
  let [from, to] = Array.isArray(range) ? range : [range, 99];
  if (from <= 9) from = FROM8[from]; if (to <= 9) to = TO8[to];
  return putAt(from, to, h, delay, info, from < PERSONAL && to > PERSONAL ? PERSONAL : -1);
};
// a piece placed by the chapter numbers in use now (no mapping); skip: one chapter inside the range it sits out
const shows = (q, n) => n >= q.from && n <= q.to && n !== q.skip;
const putAt = (from, to, h, delay, info = null, skip = -1) => {
  pieces.push({ h, delay, from, to, skip, on: false });
  if (info) { info.h = h; h.group.traverse((o) => { if (o.isMesh) { o.userData.pick = info; picks.push(o); } }); }
  return h;
};

// ---- the printed ground: a plain putty sheet; a rug under my desk, the team carpet, the server floor ----------------
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, line }) => {
  washes([C.wash, C.washB, C.wash, C.washB]);
  // team carpet: tiles
  torn([[-22, -21], [22, -21], [22, -7.5], [-22, -7.5]], P2.rgba(C.carpet, 0.95));
  g.strokeStyle = P2.rgba(P2.shade(C.carpet, -0.25), 0.35); g.lineWidth = 0.06 * ppu;
  for (let x = -22; x <= 22; x += 2.75) { g.beginPath(); g.moveTo(X(x), Z(-21)); g.lineTo(X(x), Z(-7.5)); g.stroke(); }
  for (let z = -21; z <= -7.5; z += 2.75) { g.beginPath(); g.moveTo(X(-22), Z(z)); g.lineTo(X(22), Z(z)); g.stroke(); }
  // server corner: raised floor panels
  torn([[18.5, -10.5], [28, -10.5], [28, 0.5], [18.5, 0.5]], C.floorS);
  g.strokeStyle = P2.rgba('#7d8380', 0.5); g.lineWidth = 0.07 * ppu;
  for (let x = 18.5; x <= 28; x += 1.9) { g.beginPath(); g.moveTo(X(x), Z(-10.5)); g.lineTo(X(x), Z(0.5)); g.stroke(); }
  for (let z = -10.5; z <= 0.5; z += 1.9) { g.beginPath(); g.moveTo(X(18.5), Z(z)); g.lineTo(X(28), Z(z)); g.stroke(); }
  // my rug: terracotta with a pale border line
  const rug = (k) => Array.from({ length: 36 }, (_, i) => { const a = i / 36 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); return [0.2 + Math.sign(c) * Math.pow(Math.abs(c), 0.45) * 7.2 * k, 0.6 + Math.sign(s) * Math.pow(Math.abs(s), 0.45) * 4.6 * k]; });
  torn(rug(1), C.rug);
  g.save(); g.setLineDash([0.5 * ppu, 0.3 * ppu]); g.strokeStyle = P2.rgba('#f3dcc4', 0.8); g.lineWidth = 0.1 * ppu; g.beginPath();
  rug(0.86).forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.closePath(); g.stroke(); g.restore();
  // the cable from my desk to the servers (taped down)
  const cable = P2.pathLine([[3.5, -3.6], [8, -5.5], [14, -5.2], [19.5, -4.6]]).pts;
  line(cable, 0.16, '#3d4250');
  for (let i = 4; i < cable.length; i += 7) { const [x, z] = cable[i]; g.fillStyle = P2.rgba('#e9d9a8', 0.9); g.save(); g.translate(X(x), Z(z)); g.rotate(0.3 + rnd() * 0.3); g.fillRect(-0.35 * ppu, -0.18 * ppu, 0.7 * ppu, 0.36 * ppu); g.restore(); }
  // a few paper scraps, sparse
  for (let k = 0; k < 26; k++) { const x = -38 + rnd() * 76, z = -34 + rnd() * 50; g.fillStyle = P2.rgba(rnd() < 0.5 ? '#efe7d6' : '#d1c3a8', 0.7); g.save(); g.translate(X(x), Z(z)); g.rotate(rnd() * 3); g.fillRect(-0.12 * ppu, -0.08 * ppu, 0.24 * ppu, 0.16 * ppu); g.restore(); }
});

// ================================================================================================================
// CHAPTER 0: one desk at night
// ================================================================================================================
const DESK = { w: 8.4, d: 4.2, h: 2.7 };
const legs = (w, h, leg, y0 = 0) => [[-w / 2, y0], [-w / 2 + leg, y0], [-w / 2 + leg, y0 + h - 0.55], [w / 2 - leg, y0 + h - 0.55], [w / 2 - leg, y0], [w / 2, y0], [w / 2, y0 + h], [-w / 2, y0 + h]];
const deskNode = platform({
  w: DESK.w, d: DESK.d, h: DESK.h, paper: H.paper, print: H.cardOpts(0, 0),
  facePts: legs(DESK.w, DESK.h, 0.55), supportPts: legs(DESK.w * 0.92, DESK.h, 0.5, -DESK.h),
  paints: {
    face: (P) => { woodPrint(C.wood)(P); P.draw((g) => { g.fillStyle = P2.rgba(C.woodD, 0.55); g.fillRect(-DESK.w / 2, DESK.h - 0.62, DESK.w, 0.07); }); },
    deck: (P) => { woodPrint(C.woodL)(P); P.draw((g) => { g.fillStyle = P2.rgba('#2e2520', 0.18); g.beginPath(); g.ellipse(1.4, 2.2, 2.9, 1.1, 0, 0, 7); g.fill(); }); },   // desk mat
    support: woodPrint(C.woodD),
  },
});
const desk = put(0, H.popup(null, null, { node: deskNode, height: DESK.h, x: 0, z: 0, yaw: 0, level: true }), 0.0);
const deck = deskNode.userData.deck;
const onDesk = (ch, pts, paint, x, z, delay, info, o = {}) => put(ch, H.popup(pts, paint, { parent: deck, x, z, yaw: o.yaw ?? 0, order: 0, ...o }), delay, info);

// me, from behind, in headphones
const mePts = draw((g) => {
  D.rect(g, -0.16, 0, 0.32, 1.9);
  D.rect(g, -1.35, 1.6, 2.7, 2.35, 0.62);
  D.ell(g, 0, 3.92, 0.95, 0.42);
  D.rect(g, -0.3, 3.8, 0.6, 0.5);
  D.ell(g, 0, 4.62, 0.7, 0.76);
  D.ell(g, -0.74, 4.5, 0.2, 0.3); D.ell(g, 0.74, 4.5, 0.2, 0.3);
  seg(g, -0.72, 4.6, -0.42, 5.28, 0.14); seg(g, 0.72, 4.6, 0.42, 5.28, 0.14); seg(g, -0.44, 5.27, 0.44, 5.27, 0.14);
}, 3.2, 5.6, 'me');
const mePaint = (P) => {
  P.fill(C.mustard);
  P.parts((g, ink) => {
    g.fillStyle = ink(C.slate); D.rect(g, -0.16, 0, 0.32, 1.9);
    g.fillStyle = ink(C.mustard); D.rect(g, -1.35, 1.6, 2.7, 2.35, 0.62);
    g.fillStyle = ink(C.mustardD); D.ell(g, 0, 3.92, 0.95, 0.42);
    g.fillStyle = ink(C.skinD); D.rect(g, -0.3, 3.8, 0.6, 0.5);
    g.fillStyle = ink(C.skin); D.ell(g, -0.68, 4.5, 0.14, 0.22); D.ell(g, 0.68, 4.5, 0.14, 0.22);
    g.fillStyle = ink(C.hair); D.ell(g, 0, 4.66, 0.7, 0.74);
    g.fillStyle = ink(C.coral); seg(g, -0.72, 4.6, -0.42, 5.28, 0.14); seg(g, 0.72, 4.6, 0.42, 5.28, 0.14); seg(g, -0.44, 5.27, 0.44, 5.27, 0.14);
    g.fillStyle = ink(C.coralD); D.ell(g, -0.74, 4.5, 0.2, 0.3); D.ell(g, 0.74, 4.5, 0.2, 0.3);
  });
  P.draw((g) => { g.strokeStyle = P2.rgba(C.mustardD, 0.7); g.lineWidth = 0.05; g.beginPath(); g.moveTo(0, 1.7); g.lineTo(0, 3.6); g.stroke(); }); // hoodie seam
  P.innerShade(C.ink, { alpha: 0.35, blurPx: 9 });
};
const me = put(0, H.popup(mePts, mePaint, { x: -0.5, z: 1.5, yaw: 0.04 }), 0.55, { kind: 'me' });

const chairPts = draw((g) => {
  D.rect(g, -1.4, 1.85, 2.8, 1.5, 0.5);
  D.rect(g, -1.55, 1.45, 3.1, 0.45, 0.12);
  D.rect(g, -0.18, 0.25, 0.36, 1.3);
  D.rect(g, -1.4, 0.13, 2.8, 0.22, 0.1);
  D.ell(g, -1.28, 0.13, 0.14, 0.14); D.ell(g, 1.28, 0.13, 0.14, 0.14); D.ell(g, 0, 0.13, 0.14, 0.14);
}, 3.3, 3.5, 'chair');
const chairPaint = (P) => {
  P.fill(C.blue);
  P.parts((g, ink) => {
    g.fillStyle = ink(C.slate); D.rect(g, -0.18, 0.25, 0.36, 1.3); D.rect(g, -1.4, 0.13, 2.8, 0.22, 0.1);
    g.fillStyle = ink(C.ink); D.ell(g, -1.28, 0.13, 0.14, 0.14); D.ell(g, 1.28, 0.13, 0.14, 0.14); D.ell(g, 0, 0.13, 0.14, 0.14);
    g.fillStyle = ink(C.blueD); D.rect(g, -1.55, 1.45, 3.1, 0.45, 0.12);
    g.fillStyle = ink(C.blue); D.rect(g, -1.4, 1.85, 2.8, 1.5, 0.5);
    g.fillStyle = ink(P2.shade(C.blue, 0.12)); D.rect(g, -1.05, 2.15, 2.1, 0.9, 0.35);
  });
  P.marks('dot', { color: C.blueD, alpha: 0.35, size: 0.08, region: { x0: -1.2, x1: 1.2, y0: 2.0, y1: 3.2 } });
  P.innerShade(C.ink, { alpha: 0.35, blurPx: 8 });
};
const chair = put(0, H.popup(chairPts, chairPaint, { x: -0.5, z: 2.3, yaw: 0.04 }), 0.4, { kind: 'chair' });

// monitor (its screen is a live canvas laid on the card)
const MON = { sx: -2.22, sy: 1.08, sw: 4.44, sh: 2.64 };
const monPts = draw((g) => { D.ell(g, 0, 0.12, 1.0, 0.13); D.rect(g, -1.0, 0, 2.0, 0.22, 0.08); D.rect(g, -0.2, 0.1, 0.4, 1.0); D.rect(g, -2.4, 0.9, 4.8, 3.0, 0.18); }, 5.0, 4.0, 'monitor');
const monPaint = (P) => {
  P.fill(C.slate);
  P.parts((g, ink) => {
    g.fillStyle = ink(C.slateL); D.ell(g, 0, 0.12, 1.0, 0.13); D.rect(g, -1.0, 0, 2.0, 0.22, 0.08);
    g.fillStyle = ink(C.slateL); D.rect(g, -0.2, 0.1, 0.4, 1.0);
    g.fillStyle = ink(C.slate); D.rect(g, -2.4, 0.9, 4.8, 3.0, 0.18);
    g.fillStyle = ink(C.screen); D.rect(g, MON.sx, MON.sy, MON.sw, MON.sh, 0.05);
    g.fillStyle = ink('#7ee0a8', 'print'); D.ell(g, 2.15, 0.99, 0.045, 0.045);
  });
  P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 });
};
const monitor = onDesk(0, monPts, monPaint, 0.5, -2.9, 0.75, { kind: 'monitor' });
// live screen
const scr = document.createElement('canvas'); scr.width = 720; scr.height = 428;
const scrTex = new THREE.CanvasTexture(scr); scrTex.colorSpace = THREE.SRGBColorSpace; scrTex.anisotropy = 8;
const scrMat = new THREE.MeshBasicMaterial({ map: scrTex });
scrMat.color.setScalar(1.25);
const scrMesh = new THREE.Mesh(new THREE.PlaneGeometry(MON.sw - 0.08, MON.sh - 0.08), scrMat);
scrMesh.position.set(MON.sx + MON.sw / 2, MON.sy + MON.sh / 2, 0.052);
monitor.pivot.children[0].add(scrMesh);
scrMesh.userData.pick = { kind: 'monitor', h: monitor }; picks.push(scrMesh);

// my chameleon, gripping the monitor's top-right corner; it shifts colour with each chapter
const cham = { c: document.createElement('canvas'), col: new THREE.Color('#5aa36b'), to: new THREE.Color(), tongue: -9, look: 0, blink: 3, last: -1, msg: 0 };
cham.c.width = 384; cham.c.height = 224;
cham.tex = new THREE.CanvasTexture(cham.c); cham.tex.colorSpace = THREE.SRGBColorSpace;
const CHAM_COL = ['#4f9a62', '#7cbf5a', '#3f9a8c', '#c9a23a', '#d0703f', '#4f86b8', '#c9604f', '#8a6fb8', '#5aa36b'];
const CHAM_SAYS = [L('我是小島輝，Derpy 養的變色龍', "I'm Kojima Hikaru, Derpy's chameleon"), L('換章節，我也換個顏色', "New chapter, new colour"), L('（盯著你的游標）', "(staring at your cursor)"), L('今天有蟋蟀嗎？', "Any crickets today?")];
const chamMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 1.12), new THREE.MeshStandardMaterial({ map: cham.tex, transparent: true, alphaTest: 0.4, roughness: 0.9 }));
chamMesh.position.set(1.5, 4.34, 0.07); chamMesh.scale.setScalar(1.3);
monitor.pivot.children[0].add(chamMesh);
chamMesh.userData.pick = { kind: 'chameleon', h: monitor }; picks.push(chamMesh);
function drawCham(t) {
  const g = cham.c.getContext('2d'), S = 160;              // 1 unit = 160px; origin: left edge, monitor top at y = 0.30u from bottom
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cham.c.width, cham.c.height);
  g.setTransform(S, 0, 0, -S, 0, cham.c.height); g.lineJoin = 'round'; g.lineCap = 'round';
  const body = '#' + cham.col.getHexString(), dark = '#' + cham.col.clone().multiplyScalar(0.62).getHexString(), lite = '#' + cham.col.clone().lerp(new THREE.Color('#fff4d6'), 0.45).getHexString();
  const breathe = 1 + Math.sin(t * 2.2) * 0.02, by = 0.30;
  const shape = (fill) => {
    g.beginPath(); g.ellipse(0.98, by + 0.29, 0.5, 0.21 * breathe, 0.06, 0, 7); g.fill();          // body
    g.beginPath(); g.moveTo(0.52, by + 0.43); g.quadraticCurveTo(0.42, by + 0.62, 0.30, by + 0.52); g.lineTo(0.12, by + 0.30); g.quadraticCurveTo(0.3, by + 0.13, 0.58, by + 0.16); g.closePath(); g.fill();   // head + casque
    g.lineWidth = fill ? 0.11 : 0.17;                                                                     // legs gripping the bezel
    for (const [x0, x1] of [[0.66, 0.6], [0.86, 0.9], [1.2, 1.16], [1.36, 1.44]]) { g.beginPath(); g.moveTo(x0, by + 0.2); g.lineTo(x1, by - 0.02); g.stroke(); }
    g.lineWidth = fill ? 0.09 : 0.15; g.beginPath(); g.moveTo(1.44, by + 0.27); g.quadraticCurveTo(1.72, by + 0.24, 1.76, by - 0.05);   // tail over the corner, curled
    g.arc(1.62, by - 0.05, 0.14, 0, Math.PI * 1.75, true); g.stroke();
  };
  g.fillStyle = g.strokeStyle = '#f4ecdc'; g.save(); g.lineWidth = 0.06; shape(false); g.restore();       // cut-paper margin
  g.fillStyle = g.strokeStyle = body; shape(true);
  g.fillStyle = dark; for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(0.74 + i * 0.18, by + 0.3, 0.035, 0.13, 0.15, 0, 7); g.fill(); }
  g.fillStyle = lite; g.beginPath(); g.ellipse(0.95, by + 0.13, 0.36, 0.05, 0.04, 0, 7); g.fill();
  g.strokeStyle = dark; g.lineWidth = 0.025; g.beginPath(); g.moveTo(0.5, by + 0.47); for (let i = 0; i < 7; i++) g.lineTo(0.6 + i * 0.13, by + 0.48 + (i % 2 ? 0.04 : 0.02) - Math.abs(i - 3) * 0.012); g.stroke();   // crest
  const tg = Math.max(0, 1 - Math.abs(t - cham.tongue - 0.25) * 4);                                       // tongue flick
  if (tg > 0) { g.strokeStyle = '#e0607e'; g.lineWidth = 0.035; g.beginPath(); g.moveTo(0.16, by + 0.27); g.lineTo(0.16 - tg * 0.15, by + 0.27 + tg * 0.02); g.stroke(); g.fillStyle = '#e0607e'; g.beginPath(); g.arc(0.16 - tg * 0.15, by + 0.27 + tg * 0.02, 0.035, 0, 7); g.fill(); }
  const ex = 0.38, ey = by + 0.36, blink = (t % cham.blink) < 0.12;                                       // turret eye
  g.fillStyle = body; g.beginPath(); g.arc(ex, ey, 0.085, 0, 7); g.fill(); g.strokeStyle = dark; g.lineWidth = 0.018; g.stroke();
  if (blink) { g.strokeStyle = '#2e2520'; g.lineWidth = 0.02; g.beginPath(); g.moveTo(ex - 0.05, ey); g.lineTo(ex + 0.05, ey); g.stroke(); }
  else { const a = cham.look; g.fillStyle = '#2e2520'; g.beginPath(); g.arc(ex + Math.cos(a) * 0.035, ey + Math.sin(a) * 0.035, 0.03, 0, 7); g.fill(); }
  cham.tex.needsUpdate = true;
}

// desk lamp (an arm lamp, the shade toward the desk)
const lampPts = draw((g) => {
  D.ell(g, 0.6, 0.12, 0.75, 0.13); D.rect(g, -0.15, 0, 1.5, 0.22, 0.08);
  seg(g, 0.6, 0.2, 1.1, 2.1, 0.16); D.ell(g, 1.1, 2.1, 0.16, 0.16);
  seg(g, 1.1, 2.1, -0.1, 2.95, 0.15); D.ell(g, -0.1, 2.95, 0.15, 0.15);
  D.poly(g, [[-1.35, 2.35], [-0.35, 3.25], [0.1, 2.85], [-0.75, 2.0]]);
}, 3.4, 3.6, 'lamp');
const lampPaint = (P) => {
  P.fill(C.coral);
  P.parts((g, ink) => {
    g.fillStyle = ink(C.coralD); D.ell(g, 0.6, 0.12, 0.75, 0.13); D.rect(g, -0.15, 0, 1.5, 0.22, 0.08);
    g.fillStyle = ink(C.slate); seg(g, 0.6, 0.2, 1.1, 2.1, 0.16); seg(g, 1.1, 2.1, -0.1, 2.95, 0.15);
    g.fillStyle = ink(C.ink); D.ell(g, 1.1, 2.1, 0.16, 0.16); D.ell(g, -0.1, 2.95, 0.15, 0.15);
    g.fillStyle = ink(C.coral); D.poly(g, [[-1.35, 2.35], [-0.35, 3.25], [0.1, 2.85], [-0.75, 2.0]]);
    g.fillStyle = ink('#ffe2a0'); D.poly(g, [[-1.3, 2.33], [-0.78, 2.04], [-0.95, 2.28]]);
  });
  P.glow((g) => { D.poly(g, [[-1.3, 2.33], [-0.78, 2.04], [-0.95, 2.28]]); });
  P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 });
};
const lamp = onDesk(0, lampPts, lampPaint, 3.0, -2.6, 0.95, { kind: 'lamp' });
H.glowing(lamp.group);
H.lamp(2.0, DESK.h + 2.1, -1.9, 1.0, 9);

const mugPts = draw((g) => { D.rect(g, -0.42, 0, 0.84, 0.95, 0.12); D.ell(g, 0.48, 0.52, 0.3, 0.27); }, 1.5, 1.0, 'mug');
const mugPaint = (col) => (P) => {
  P.fill(col);
  P.parts((g, ink) => { g.fillStyle = ink(P2.shade(col, -0.2)); D.ell(g, 0.48, 0.52, 0.3, 0.27); g.fillStyle = ink(col); D.rect(g, -0.42, 0, 0.84, 0.95, 0.12); g.fillStyle = ink(C.cream, 'print'); D.rect(g, -0.42, 0.5, 0.84, 0.12); });
  P.draw((g) => { g.fillStyle = P2.rgba(C.ink, 0.6); g.beginPath(); g.ellipse(0.48, 0.52, 0.13, 0.12, 0, 0, 7); g.fill(); });
  P.innerShade(C.ink, { alpha: 0.3, blurPx: 5 });
};
const mug = onDesk(0, mugPts, mugPaint(C.cream), -2.4, -1.0, 1.1, { kind: 'mug' });

const plantPts = (h) => draw((g) => {
  D.poly(g, [[-0.5, 0], [0.5, 0], [0.62, 0.85], [-0.62, 0.85]]);
  for (let i = 0; i < 7; i++) { const a = -1.1 + i * 0.37, L = h * (0.7 + 0.3 * Math.sin(i * 2.1 + 1)); D.ell(g, Math.sin(a) * L * 0.5, 0.8 + Math.cos(a) * L * 0.5, 0.22 * h / 2, L * 0.5, -a); }
}, 2.4 * h / 2 + 0.6, h + 1.2, 'plant');
const plantPaint = (P) => {
  P.fill(C.sage);
  P.parts((g, ink) => {
    const h = P.box.h - 1.0;
    for (let i = 0; i < 7; i++) { const a = -1.1 + i * 0.37, L = h * (0.7 + 0.3 * Math.sin(i * 2.1 + 1)); g.fillStyle = ink(i % 2 ? C.sage : C.sageD); D.ell(g, Math.sin(a) * L * 0.5, 0.8 + Math.cos(a) * L * 0.5, 0.22 * h / 2, L * 0.5, -a); }
    g.fillStyle = ink(C.pot); D.poly(g, [[-0.5, 0], [0.5, 0], [0.62, 0.85], [-0.62, 0.85]]);
    g.fillStyle = ink(P2.shade(C.pot, -0.2)); D.rect(g, -0.62, 0.7, 1.24, 0.15);
  });
  P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 });
};
const deskPlant = onDesk(0, plantPts(1.6), plantPaint, -3.3, -3.4, 1.2, { kind: 'plant' }, { cross: true, yaw: 0.5 });
const bigPlant = put(0, H.popup(plantPts(4.2), plantPaint, { x: -6.8, z: -1.2, cross: true, scale: 1.0 }), 0.3, { kind: 'plant' });

// ================================================================================================================
// CHAPTER 1: betting front end (Vue 2 -> Vue 3)
// ================================================================================================================
const notePts = draw((g) => { D.rect(g, -0.75, 0.25, 1.5, 1.45, 0.04); D.rect(g, -0.1, 0, 0.2, 0.35); D.rect(g, -0.4, 0, 0.8, 0.08); }, 1.7, 1.8, 'note');
const notePaint = (bg, fg, label, sub, size = 0.42) => (P) => {
  P.fill(bg);
  P.parts((g, ink) => { g.fillStyle = ink(C.slate); D.rect(g, -0.1, 0, 0.2, 0.35); D.rect(g, -0.4, 0, 0.8, 0.08); g.fillStyle = ink(bg); D.rect(g, -0.75, 0.25, 1.5, 1.45, 0.04); g.fillStyle = ink(P2.shade(bg, -0.12), 'print'); D.rect(g, -0.75, 1.42, 1.5, 0.28); });
  txt(P, label, 0, 0.95, size, fg, { font: SANS, weight: 900 });
  txt(P, sub, 0, 0.5, 0.17, P2.rgba(fg, 0.8), { font: MONO, weight: 500 });
  P.innerShade(C.ink, { alpha: 0.25, blurPx: 5 });
};
const vue2 = onDesk([1, 5], notePts, notePaint(C.mustard, C.navy, 'Vue 2', 'Options API'), -2.0, -2.5, 0.5, { kind: 'vue2' }, { yaw: 0.12 });
const vue3 = onDesk([1, 5], notePts, notePaint(C.green, '#f4ecdc', 'Vue 3', 'Composition API'), -1.3, -1.7, 1.7, { kind: 'vue3' }, { yaw: -0.1 });
const goNote = onDesk([1, 5], notePts, notePaint('#2f8fb0', '#f4ecdc', 'Go', 'RESTful API'), 3.65, -1.95, 1.8, { kind: 'go' }, { yaw: -0.15, scale: 0.8 });   // the back end, across the desk from the Vue cards

const ballPts = draw((g) => { D.ell(g, 0, 0.66, 0.56, 0.56); D.rect(g, -0.3, 0, 0.6, 0.2, 0.05); }, 1.3, 1.3, 'ball');
const ballPaint = (P) => {
  P.fill(C.cream);
  P.parts((g, ink) => {
    g.fillStyle = ink(C.slate); D.rect(g, -0.3, 0, 0.6, 0.2, 0.05);
    g.fillStyle = ink(C.cream); D.ell(g, 0, 0.66, 0.56, 0.56);
    g.fillStyle = ink(C.slate); const pent = (cx, cy, r) => D.poly(g, Array.from({ length: 5 }, (_, i) => [cx + Math.cos(i * 1.2566 + 1.57) * r, cy + Math.sin(i * 1.2566 + 1.57) * r]));
    pent(0, 0.66, 0.17); pent(-0.4, 0.88, 0.12); pent(0.4, 0.88, 0.12); pent(-0.3, 0.28, 0.12); pent(0.3, 0.28, 0.12);
  });
  P.innerShade(C.ink, { alpha: 0.35, blurPx: 6 });
};
onDesk([1, 2], ballPts, ballPaint, 1.7, -0.6, 0.9, { kind: 'ball' });
const cupsPaint = mugPaint(C.coral);
onDesk([1, 3], mugPts, mugPaint(C.blue), -3.3, -0.7, 1.05, { kind: 'mug' }, { yaw: -0.3 });
onDesk([1, 3], mugPts, cupsPaint, -3.0, -1.6, 1.15, { kind: 'mug' }, { yaw: 0.4 });

// pinboard: what a betting front end is made of
const pinPts = draw((g) => { D.rect(g, -2.7, 1.0, 5.4, 3.5, 0.1); D.rect(g, -2.35, 0, 0.22, 1.2); D.rect(g, 2.13, 0, 0.22, 1.2); D.rect(g, -2.6, 0, 0.9, 0.12); D.rect(g, 1.7, 0, 0.9, 0.12); }, 5.6, 4.6, 'pinboard');
const pinPaint = (P) => {
  P.fill(C.cork);
  P.parts((g, ink) => {
    g.fillStyle = ink(C.woodD); D.rect(g, -2.35, 0, 0.22, 1.2); D.rect(g, 2.13, 0, 0.22, 1.2); D.rect(g, -2.6, 0, 0.9, 0.12); D.rect(g, 1.7, 0, 0.9, 0.12);
    g.fillStyle = ink(C.woodD); D.rect(g, -2.7, 1.0, 5.4, 3.5, 0.1);
    g.fillStyle = ink(C.cork); D.rect(g, -2.5, 1.2, 5.0, 3.1, 0.05);
  });
  P.marks('dot', { color: P2.shade(C.cork, -0.35), alpha: 0.5, size: 0.06, region: { x0: -2.5, x1: 2.5, y0: 1.2, y1: 4.3 } });
  P.parts((g, ink) => {
    g.fillStyle = ink(C.greenD); D.rect(g, -2.25, 2.55, 2.0, 1.45, 0.03);                 // a pitch
    g.fillStyle = ink(C.cream); D.rect(g, 0.05, 3.0, 2.1, 1.05, 0.03);                     // odds card
    g.fillStyle = ink('#f1d6cf'); D.rect(g, 0.25, 1.45, 1.8, 1.25, 0.03);                  // ticket
    g.fillStyle = ink(C.mustard); D.rect(g, -2.1, 1.4, 1.6, 0.9, 0.03);                    // sticky
  }, { depth: 0.6 });
  P.draw((g) => {
    g.strokeStyle = P2.rgba('#f4ecdc', 0.85); g.lineWidth = 0.04;
    g.strokeRect(-2.13, 2.67, 1.76, 1.21); g.beginPath(); g.moveTo(-1.25, 2.67); g.lineTo(-1.25, 3.88); g.stroke();
    g.beginPath(); g.arc(-1.25, 3.275, 0.22, 0, 7); g.stroke();
    for (const [x, y, c] of [[-1.7, 2.95, C.coral], [-0.8, 3.5, C.mustard], [-1.0, 3.05, C.cream]]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 0.06, 0, 7); g.fill(); }
    for (const [x, y, c] of [[-1.25, 4.0, C.coral], [1.1, 4.0, C.blue], [1.15, 2.7, C.green], [-1.3, 2.3, C.coral]]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 0.07, 0, 7); g.fill(); } // pins
  });
  txt(P, 'LIVE', 1.1, 3.8, 0.2, C.coral, { font: MONO });
  txt(P, '1.85  3.40  4.20', 1.1, 3.4, 0.16, C.ink, { font: MONO, weight: 500 });
  txt(P, 'WebSocket', 1.15, 2.3, 0.17, C.ink, { font: MONO, weight: 500, rot: 0.05 });
  txt(P, L('即時賠率', "Live odds"), 1.15, 1.9, 0.2, C.ink, { font: SANS, weight: 700, rot: 0.05 });
  txt(P, 'Vuex → Pinia', -1.3, 1.85, 0.17, C.navy, { font: MONO, weight: 700, rot: -0.04 });
  P.innerShade(C.ink, { alpha: 0.3, blurPx: 8 });
};
put([1, 2], H.popup(pinPts, pinPaint, { x: -5.6, z: -6.2, yaw: 0.22 }), 0.3, { kind: 'pinboard' });

// ================================================================================================================
// CHAPTER 2: full stack + tech lead: the office grows
// ================================================================================================================
const flagPts = draw((g) => { D.rect(g, -0.06, 0, 0.12, 2.6); D.poly(g, [[0.0, 2.62], [1.55, 2.22], [0.0, 1.82]]); D.ell(g, 0, 0.06, 0.35, 0.08); D.ell(g, 0, 2.66, 0.09, 0.09); }, 3.4, 2.9, 'flag');
const flagPaint = (P) => {
  P.fill(C.coral);
  P.parts((g, ink) => { g.fillStyle = ink(C.slate); D.rect(g, -0.06, 0, 0.12, 2.6); D.ell(g, 0, 0.06, 0.35, 0.08); g.fillStyle = ink(C.mustard); D.ell(g, 0, 2.66, 0.09, 0.09); g.fillStyle = ink(C.coral); D.poly(g, [[0.0, 2.62], [1.55, 2.22], [0.0, 1.82]]); });
  txt(P, 'LEAD', 0.58, 2.22, 0.2, C.cream, { font: MONO, weight: 700 });
  P.innerShade(C.ink, { alpha: 0.3, blurPx: 4 });
};
const flag = onDesk([2, 3], flagPts, flagPaint, -3.7, -3.6, 0.15, { kind: 'flag' }, { yaw: 0.3 });

// team desks: one print for every desk, three people prints stamped across ten
const tdPts = draw((g) => { D.rect(g, -2.4, 1.95, 4.8, 0.3, 0.04); D.rect(g, -2.2, 0, 0.26, 2.0); D.rect(g, 1.94, 0, 0.26, 2.0); D.rect(g, -2.2, 0.9, 4.4, 1.1); D.rect(g, -0.95, 2.2, 1.9, 1.2, 0.08); }, 5.0, 3.5, 'teamDesk');
const tdPaint = (P) => {
  woodPrint(C.wood)(P);
  P.parts((g, ink) => {
    g.fillStyle = ink(C.woodD); D.rect(g, -2.2, 0.9, 4.4, 1.1);
    g.fillStyle = ink(C.woodL); D.rect(g, -2.4, 1.95, 4.8, 0.3, 0.04);
    g.fillStyle = ink(C.slateL); D.rect(g, -0.95, 2.2, 1.9, 1.2, 0.08);
    g.fillStyle = ink(C.cream, 'print'); D.ell(g, 0, 2.8, 0.14, 0.14);
    g.fillStyle = ink(C.mustard, 'print'); D.rect(g, 0.45, 2.45, 0.3, 0.2);
  });
  P.innerShade(C.ink, { alpha: 0.3, blurPx: 7 });
};
const tdMat = H.printed(tdPts, tdPaint);
const personPts = draw((g) => { D.rect(g, -0.15, 0, 0.3, 2.2); D.rect(g, -1.2, 1.9, 2.4, 2.0, 0.55); D.rect(g, -0.25, 3.7, 0.5, 0.45); D.ell(g, 0, 4.45, 0.62, 0.7); D.ell(g, 0, 5.05, 0.42, 0.34); }, 2.8, 5.5, 'person');
const personPaint = (shirt, hairC, style, glasses) => (P) => {
  P.fill(shirt);
  P.parts((g, ink) => {
    g.fillStyle = ink(C.slate); D.rect(g, -0.15, 0, 0.3, 2.2);
    g.fillStyle = ink(shirt); D.rect(g, -1.2, 1.9, 2.4, 2.0, 0.55);
    g.fillStyle = ink(C.skinD); D.rect(g, -0.25, 3.7, 0.5, 0.45);
    if (style === 'long') { g.fillStyle = ink(hairC); D.rect(g, -0.7, 3.7, 1.4, 1.0, 0.3); }
    g.fillStyle = ink(C.skin); D.ell(g, 0, 4.4, 0.6, 0.66);
    g.fillStyle = ink(hairC);
    if (style === 'bun') { D.ell(g, 0, 5.05, 0.36, 0.3); D.ell(g, 0, 4.86, 0.6, 0.26); }
    else D.ell(g, 0, 4.9, 0.64, 0.28);
    g.fillStyle = ink(P2.shade(shirt, -0.18), 'print'); D.poly(g, [[-0.35, 3.9], [0.35, 3.9], [0, 3.45]]);
  });
  P.draw((g) => {
    g.fillStyle = C.ink; g.beginPath(); g.arc(-0.22, 4.38, 0.055, 0, 7); g.arc(0.22, 4.38, 0.055, 0, 7); g.fill();
    g.strokeStyle = P2.rgba(C.coralD, 0.8); g.lineWidth = 0.05; g.beginPath(); g.arc(0, 4.15, 0.14, 0.3, 2.84); g.stroke();
    if (glasses) { g.strokeStyle = C.ink; g.lineWidth = 0.045; g.beginPath(); g.arc(-0.22, 4.38, 0.15, 0, 7); g.moveTo(0.37, 4.38); g.arc(0.22, 4.38, 0.15, 0, 7); g.moveTo(-0.07, 4.4); g.lineTo(0.07, 4.4); g.stroke(); }
    g.fillStyle = P2.rgba(C.coral, 0.25); g.beginPath(); g.arc(-0.36, 4.2, 0.1, 0, 7); g.arc(0.36, 4.2, 0.1, 0, 7); g.fill();
  });
  P.innerShade(C.ink, { alpha: 0.3, blurPx: 7 });
};
const people = [
  H.printed(personPts, personPaint(C.blue, C.hair, 'short', true)),
  H.printed(personPts, personPaint(C.green, C.hairB, 'bun', false)),
  H.printed(personPts, personPaint(C.coral, C.hair, 'long', false)),
  H.printed(personPts, personPaint(C.slateL, C.hairB, 'short', false)),
];
const REVIEWS = ['LGTM 👍', L('這個 composable 可以抽出來', "This composable could be pulled out"), L('Go 的 error 記得 wrap', "Remember to wrap Go errors"), L('PR 有點大，拆兩個？', "PR's a bit big, split in two?"), L('測試補好了 ✅', "Tests added ✅"), L('這支 API 要加 cache 嗎', "Should this API get a cache?"), L('週五不上版 🙏', "No deploys on Friday 🙏"), L('明天 demo 前 merge？', "Merge before tomorrow's demo?"), L('N+1 query 修掉了', "Fixed the N+1 query"), L('goroutine 記得收', "Don't leak that goroutine")];
let ti = 0;
const STAY = [1, 2, 3, 6, 8], team = [];   // the five who leave with me
for (const [row, z] of [[0, -10.5], [1, -17]]) for (const x of [-16, -8, 0, 8, 16]) {
  const dist = Math.hypot(x / 8, row), yaw = -Math.atan2(x, 50) * 0.6;
  const d0 = 0.25 + dist * 0.12 + row * 0.15;
  put([2, 2], H.popup(tdPts, null, { x, z, yaw, materials: tdMat }), d0, { kind: 'desk' });
  const i = ti++, stays = STAY.includes(i);
  put([2, 2], H.popup(personPts, null, { x: x + 0.15, z: z - 0.9, yaw, materials: people[i % 4] }), d0 + 0.2, { kind: 'person', say: REVIEWS[i], i });
  if (stays) { team.push({ x, z, yaw, i }); }
}

// server racks (Go services)
const rackPts = draw((g) => { D.rect(g, -1.3, 0.15, 2.6, 6.0, 0.08); D.rect(g, -1.2, 0, 0.35, 0.3); D.rect(g, 0.85, 0, 0.35, 0.3); }, 2.8, 6.3, 'rack');
const rackPaint = (label) => (P) => {
  P.fill(C.slate);
  P.parts((g, ink) => { g.fillStyle = ink(C.ink); D.rect(g, -1.2, 0, 0.35, 0.3); D.rect(g, 0.85, 0, 0.35, 0.3); g.fillStyle = ink(C.slate); D.rect(g, -1.3, 0.15, 2.6, 6.0, 0.08); });
  P.parts((g, ink) => { g.fillStyle = ink(C.slateL); for (let k = 0; k < 9; k++) D.rect(g, -1.1, 0.55 + k * 0.58, 2.2, 0.44, 0.03); }, { depth: 0.5 });
  const leds = [];
  for (let k = 0; k < 9; k++) for (let j = 0; j < 3; j++) leds.push([0.55 + j * 0.18, 0.77 + k * 0.58, (k + j) % 4 === 0 ? '#f0b44c' : '#7ee0a8']);
  P.draw((g) => { for (const [x, y, c] of leds) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 0.045, 0, 7); g.fill(); } g.fillStyle = P2.rgba('#0e1216', 0.6); for (let k = 0; k < 9; k++) g.fillRect(-0.95, 0.68 + k * 0.58, 1.2, 0.18); });
  P.glow((g) => { for (const [x, y] of leds) { g.beginPath(); g.arc(x, y, 0.05, 0, 7); g.fill(); } });
  P.parts((g, ink) => { g.fillStyle = ink(C.cream); D.rect(g, -0.9, 5.75, 1.8, 0.32, 0.03); }, { depth: 0.5 });
  txt(P, label, 0, 5.91, 0.17, C.ink, { font: MONO, weight: 700 });
  P.innerShade('#11141a', { alpha: 0.35, blurPx: 7 });
};
for (const [x, z, label, d] of [[21.5, -2.2, 'go · api', 0.6], [22.8, -6.4, 'go · odds-ws', 0.75]]) {
  const h = put([2, 2], H.popup(rackPts, rackPaint(label), { x, z, cross: 'half', yaw: -0.38 }), d, { kind: 'rack' });
  H.glowing(h.group);
}

// whiteboard: the sprint
const wbPts = draw((g) => { D.rect(g, -3.3, 1.5, 6.6, 3.7, 0.08); D.rect(g, -2.9, 0, 0.18, 1.7); D.rect(g, 2.72, 0, 0.18, 1.7); D.rect(g, -3.3, 0, 1.0, 0.12); D.rect(g, 2.3, 0, 1.0, 0.12); }, 6.8, 5.4, 'whiteboard');
const wbPaint = (P) => {
  P.fill(C.board);
  P.parts((g, ink) => { g.fillStyle = ink(C.slateL); D.rect(g, -2.9, 0, 0.18, 1.7); D.rect(g, 2.72, 0, 0.18, 1.7); D.rect(g, -3.3, 0, 1.0, 0.12); D.rect(g, 2.3, 0, 1.0, 0.12); D.rect(g, -3.3, 1.5, 6.6, 3.7, 0.08); g.fillStyle = ink(C.board); D.rect(g, -3.12, 1.68, 6.24, 3.34, 0.04); });
  P.draw((g) => { g.strokeStyle = P2.rgba(C.navy, 0.55); g.lineWidth = 0.04; for (const x of [-1.05, 1.05]) { g.beginPath(); g.moveTo(x, 1.85); g.lineTo(x, 4.5); g.stroke(); } g.beginPath(); g.moveTo(-3.0, 4.45); g.lineTo(3.0, 4.45); g.stroke(); });
  txt(P, 'TODO', -2.07, 4.68, 0.22, C.navy, { font: MONO }); txt(P, 'DOING', 0, 4.68, 0.22, C.navy, { font: MONO }); txt(P, 'DONE', 2.07, 4.68, 0.22, C.green, { font: MONO });
  const notes = [[-2.5, 3.6, C.mustard, 'i18n'], [-1.75, 2.7, '#f1d6cf', 'SSR'], [-0.55, 3.6, C.blue, 'Go API'], [0.4, 2.7, C.mustard, 'Vue 3'], [1.6, 3.6, C.green, 'WS'], [2.4, 2.7, C.green, 'CI'], [1.55, 1.95, C.green, 'Pinia']];
  P.parts((g, ink) => { for (const [x, y, c] of notes) { g.fillStyle = ink(c); D.rect(g, x - 0.38, y - 0.33, 0.76, 0.66, 0.02); } }, { depth: 0.5 });
  for (const [x, y, c, s] of notes) txt(P, s, x, y, 0.15, c === C.blue || c === C.green ? C.cream : C.ink, { font: MONO, weight: 700 });
  P.innerShade(C.ink, { alpha: 0.25, blurPx: 8 });
};
put([2, 2], H.popup(wbPts, wbPaint, { x: -22.5, z: -4.5, yaw: 0.42 }), 0.55, { kind: 'board' });
for (const [x, z, s, d] of [[-12, -13.8, 0.9, 0.9], [12, -13.8, 1.0, 0.95], [-20.5, -15, 1.1, 1.0], [19.5, -14.5, 0.85, 1.05], [5.5, -6.5, 0.8, 0.85]]) put([2, 2], H.popup(plantPts(4.2), plantPaint, { x, z, cross: true, scale: s }), d, { kind: 'plant' });


// ================================================================================================================
// live canvases laid on cards (monitor, slot reels, fish table)
// ================================================================================================================
function liveScreen(h, r, w, hpx, gain = 1.2) {
  const c = document.createElement('canvas'); c.width = w; c.height = hpx;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mat = new THREE.MeshBasicMaterial({ map: tex }); mat.color.setScalar(gain);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(r.sw - 0.08, r.sh - 0.08), mat);
  mesh.position.set(r.sx + r.sw / 2, r.sy + r.sh / 2, 0.052);
  h.pivot.children[0].add(mesh);
  return { c, g: c.getContext('2d'), tex, mesh };
}

// ================================================================================================================
// CHAPTER 3: the org cut: lights go down, the floor folds away, five stay with their boxes
// ================================================================================================================
const boxPts = draw((g) => { D.rect(g, -0.85, 0, 1.7, 1.25, 0.04); D.poly(g, [[-0.85, 1.2], [-1.15, 1.55], [-0.3, 1.55], [-0.2, 1.2]]); D.poly(g, [[0.85, 1.2], [1.15, 1.5], [0.3, 1.5], [0.2, 1.2]]); }, 2.5, 1.7, 'box');
const kraft = '#c9a274';
const boxPaint = (label) => (P) => {
  P.fill(kraft);
  P.parts((g, ink) => {
    g.fillStyle = ink(P2.shade(kraft, -0.12)); D.poly(g, [[-0.85, 1.2], [-1.15, 1.55], [-0.3, 1.55], [-0.2, 1.2]]); D.poly(g, [[0.85, 1.2], [1.15, 1.5], [0.3, 1.5], [0.2, 1.2]]);
    g.fillStyle = ink(kraft); D.rect(g, -0.85, 0, 1.7, 1.25, 0.04);
    g.fillStyle = ink('#e6d9b8', 'print'); D.rect(g, -0.85, 1.0, 1.7, 0.2);
  });
  if (label) txt(P, label, 0, 0.55, 0.22, '#4a3424', { font: SANS, weight: 700 });
  P.innerShade('#5a3a20', { alpha: 0.35, blurPx: 6 });
};
const boxMat = H.printed(boxPts, boxPaint(L('私人物品', "Personal items")));
const leavers = pieces.filter((q) => q.from === 2 && q.to === 2 && pickOf(q.h)?.kind === 'person' && !STAY.includes(pickOf(q.h).i));
leavers.forEach((q, i) => { q.down = 0.15 + i * 0.12; });   // the five who are let go fold one by one
team.forEach(({ x, z, yaw }, k) => put([3, 3], H.popup(boxPts, null, { x: x + 1.5, z: z - 0.4, yaw, materials: boxMat }), 0.9 + k * 0.12, { kind: 'box' }));

// ================================================================================================================
// CHAPTER 4: the startup: Cocos slots and a fishing table
// ================================================================================================================
team.forEach(({ x, z, yaw }, k) => put([4, 4], H.popup(tdPts, null, { x, z, yaw, materials: tdMat }), 0.2 + k * 0.08, { kind: 'desk' }));
// colleagues, not reports: from behind like me, at their own desks
const backOf = (bun) => draw((g) => { D.rect(g, -0.16, 0, 0.32, 1.9); D.rect(g, -1.35, 1.6, 2.7, 2.35, 0.62); D.ell(g, 0, 3.92, 0.95, 0.42); D.rect(g, -0.3, 3.8, 0.6, 0.5); D.ell(g, 0, 4.62, 0.7, 0.76); D.ell(g, -0.68, 4.5, 0.14, 0.22); D.ell(g, 0.68, 4.5, 0.14, 0.22); if (bun) D.ell(g, 0, 5.3, 0.38, 0.3); }, 3.0, 5.8, 'back');
const backPts = backOf(false), bunPts = backOf(true);
const backPaint = (shirt, hairC, style) => (P) => {
  P.fill(shirt);
  P.parts((g, ink) => {
    g.fillStyle = ink(C.slate); D.rect(g, -0.16, 0, 0.32, 1.9);
    g.fillStyle = ink(shirt); D.rect(g, -1.35, 1.6, 2.7, 2.35, 0.62);
    g.fillStyle = ink(P2.shade(shirt, -0.15)); D.ell(g, 0, 3.92, 0.95, 0.42);
    g.fillStyle = ink(C.skinD); D.rect(g, -0.3, 3.8, 0.6, 0.5);
    g.fillStyle = ink(C.skin); D.ell(g, -0.68, 4.5, 0.14, 0.22); D.ell(g, 0.68, 4.5, 0.14, 0.22);
    g.fillStyle = ink(hairC); D.ell(g, 0, 4.66, 0.7, 0.74);
    if (style === 'long') D.rect(g, -0.72, 3.75, 1.44, 1.0, 0.3);
    if (style === 'bun') D.ell(g, 0, 5.3, 0.36, 0.3);
  });
  P.innerShade(C.ink, { alpha: 0.35, blurPx: 9 });
};
const backs = [H.printed(backPts, backPaint(C.blue, C.hair, 'short')), H.printed(bunPts, backPaint(C.green, C.hairB, 'bun')), H.printed(backPts, backPaint(C.coral, C.hair, 'long')), H.printed(backPts, backPaint(C.slateL, C.hairB, 'short')), H.printed(backPts, backPaint(C.sage, C.hair, 'short'))];
const chairMat = H.printed(chairPts, chairPaint);
const MATES_SAY = [L('Spine 動畫我接了', "I'll take the Spine animation"), L('魚機的同步再測一輪', "One more sync test on the fish game"), L('後台報表好了', "Back-office report's done"), L('這版 particle 有點吃效能', "This particle build is a bit heavy"), L('明天出測試包', "Test build out tomorrow")];
team.forEach(({ x, z, yaw }, k) => {
  const d = 0.35 + k * 0.08, cx = x - 1.0;   // seated off-centre, so the monitor shows beside them, as mine does
  put([4, 4], H.popup(k === 1 ? bunPts : backPts, null, { x: cx, z: z + 1.2, yaw, scale: 0.8, materials: backs[k] }), d + 0.15, { kind: 'mate', say: MATES_SAY[k] });
  put([4, 4], H.popup(chairPts, null, { x: cx, z: z + 1.9, yaw, scale: 0.8, materials: chairMat }), d, { kind: 'chair' });
});

const SLOT = { sx: -1.45, sy: 1.3, sw: 2.9, sh: 4.35 };
// the pull handle is its own part (leverPivot below), so it can swing down on each spin
const LEVER = { x: 1.875, y: 3.325, len: 1.5, rest: -0.47, down: -2.45 };
const slotPts = draw((g) => {
  D.rect(g, -2.1, 0, 4.2, 0.5, 0.08); D.rect(g, -1.9, 0.3, 3.8, 5.65, 0.25); D.ell(g, 0, 6.05, 1.6, 0.55);
  D.rect(g, 1.7, 3.1, 0.35, 0.45, 0.08);
}, 5.8, 6.6, 'slot');
const slotPaint = (P) => {
  P.fill(C.coral);
  P.parts((g, ink) => {
    g.fillStyle = ink(C.slate); D.rect(g, -2.1, 0, 4.2, 0.5, 0.08); D.rect(g, 1.7, 3.1, 0.35, 0.45, 0.08);
    g.fillStyle = ink(C.coral); D.rect(g, -1.9, 0.3, 3.8, 5.65, 0.25);
    g.fillStyle = ink(C.mustard); D.ell(g, 0, 6.05, 1.6, 0.55);
    g.fillStyle = ink(C.coralD); D.rect(g, -1.62, 1.15, 3.24, 4.65, 0.14);
    g.fillStyle = ink(C.slate); D.rect(g, -1.6, 0.55, 3.2, 0.48, 0.08);
  });
  P.draw((g) => { for (const [x, c] of [[-0.9, C.green], [-0.3, C.mustard], [0.3, C.blue], [0.9, C.coral]]) { g.fillStyle = c; g.beginPath(); g.ellipse(x, 0.79, 0.2, 0.14, 0, 0, 7); g.fill(); } });
  txt(P, L('多路連消', "Cascading ways"), 0, 6.05, 0.32, C.coralD, { font: SANS, weight: 900 });
  txt(P, 'Cocos 2.2', 0, 0.2, 0.16, C.cream, { font: MONO, weight: 700 });
  P.innerShade(C.ink, { alpha: 0.35, blurPx: 8 });
};
const slot = put([4, 4], H.popup(slotPts, slotPaint, { x: 13.5, z: -10, yaw: -0.3, scale: 1.15 }), 0.5, { kind: 'slot' });
H.glowing(slot.group);
// the handle: a slate rod and a mustard knob on a pivot at its mount, hung on the card's front face
const leverPivot = new THREE.Group();
leverPivot.position.set(LEVER.x, LEVER.y, 0.09);
leverPivot.rotation.z = LEVER.rest;
const leverRod = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, LEVER.len, 12), paperMaterial({ color: C.slate, map: H.paper.map }));
leverRod.position.y = LEVER.len / 2;
const leverKnob = new THREE.Mesh(new THREE.SphereGeometry(0.27, 18, 12), paperMaterial({ color: C.mustard, map: H.paper.map }));
leverKnob.position.y = LEVER.len;
leverPivot.add(leverRod, leverKnob);
leverPivot.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.userData.pick = { kind: 'slot', h: slot }; picks.push(o); } });
slot.pivot.children[0].add(leverPivot);
// a pull: down over 0.3 s, back up over 0.65 s
let leverT = -9;
function stepLever(t) {
  const e = t - leverT;
  let k = 0;
  if (e >= 0 && e < 0.3) k = Math.sin((e / 0.3) * Math.PI / 2);
  else if (e >= 0.3 && e < 0.95) k = Math.cos(((e - 0.3) / 0.65) * Math.PI / 2);
  leverPivot.rotation.z = LEVER.rest + (LEVER.down - LEVER.rest) * k;
}

const FISH = { sx: -3.1, sy: 2.3, sw: 6.2, sh: 3.0 };
const fishPts = draw((g) => { D.rect(g, -3.0, 0, 6.0, 2.3, 0.12); D.rect(g, -3.45, 2.0, 6.9, 3.6, 0.25); D.rect(g, -2.4, 5.4, 4.8, 0.75, 0.25); }, 7.2, 6.3, 'fish');
const fishPaint = (P) => {
  P.fill(C.blue);
  P.parts((g, ink) => {
    g.fillStyle = ink(C.blueD); D.rect(g, -3.0, 0, 6.0, 2.3, 0.12);
    g.fillStyle = ink(C.mustard); D.rect(g, -2.4, 5.4, 4.8, 0.75, 0.25);
    g.fillStyle = ink(C.slate); D.rect(g, -3.45, 2.0, 6.9, 3.6, 0.25);
    ['#f0c46a', '#86d4c0', '#f1a6b8', '#9fb6e8'].forEach((c, i) => { g.fillStyle = ink(c); D.ell(g, [-2.1, -0.7, 0.7, 2.1][i], 1.3, 0.38, 0.26); });
  });
  P.draw((g) => { g.fillStyle = C.ink; for (const x of [-2.1, -0.7, 0.7, 2.1]) { g.beginPath(); g.arc(x, 1.3, 0.1, 0, 7); g.fill(); } });
  txt(P, L('深海捕魚', "Deep Sea Fishing"), 0, 5.78, 0.36, C.ink, { font: SANS, weight: 900 });
  txt(P, 'Cocos 3.3', 0, 0.45, 0.2, C.cream, { font: MONO, weight: 700 });
  P.innerShade(C.ink, { alpha: 0.35, blurPx: 8 });
};
const fish = put([4, 4], H.popup(fishPts, fishPaint, { x: -14.5, z: -10, yaw: 0.3, scale: 1.05 }), 0.65, { kind: 'fish' });

// the fix behind the Safari OOMs: Cocos' native download -> decode -> upload, held in a queue. Left: everything at once
// (long tasks block the main thread, memory crosses the line); right: one at a time (short tasks, memory stays under)
const queuePts = draw((g) => { D.rect(g, -3.1, 1.4, 6.2, 5.3, 0.1); seg(g, -2.2, 0, -1.8, 1.5, 0.18); seg(g, 2.2, 0, 1.8, 1.5, 0.18); D.rect(g, -3.2, 1.25, 6.4, 0.22, 0.05); }, 6.6, 6.8, 'queueBoard');
const TEX = ['#e0ad45', '#5f7fa6', '#d9654a', '#3e9a72', '#8a6fb8', '#e0ad45'];
const queuePaint = (P) => {
  P.fill('#fbf8f1');
  P.parts((g, ink) => { g.fillStyle = ink(C.woodD); seg(g, -2.2, 0, -1.8, 1.5, 0.18); seg(g, 2.2, 0, 1.8, 1.5, 0.18); D.rect(g, -3.2, 1.25, 6.4, 0.22, 0.05); g.fillStyle = ink('#fbf8f1'); D.rect(g, -3.1, 1.4, 6.2, 5.3, 0.1); });
  txt(P, 'Cocos native load queue', 0, 6.3, 0.3, C.ink, { font: MONO, weight: 700 });
  P.draw((g) => {
    const tile = (x, y, c, r = 0) => { g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = c; g.fillRect(-0.13, -0.13, 0.26, 0.26); g.strokeStyle = C.ink; g.lineWidth = 0.025; g.strokeRect(-0.13, -0.13, 0.26, 0.26); g.restore(); };
    const station = (x, y, k, busy) => {   // download, decode, upload
      g.fillStyle = busy ? '#fde7e2' : '#eef0e6'; g.strokeStyle = C.ink; g.lineWidth = 0.035; g.beginPath(); g.roundRect(x - 0.3, y - 0.27, 0.6, 0.54, 0.08); g.fill(); g.stroke();
      g.strokeStyle = C.slate; g.lineWidth = 0.05; g.lineCap = 'round'; g.beginPath();
      if (k === 0) { g.moveTo(x, y + 0.15); g.lineTo(x, y - 0.08); g.moveTo(x - 0.1, y + 0.02); g.lineTo(x, y - 0.08); g.lineTo(x + 0.1, y + 0.02); g.moveTo(x - 0.15, y - 0.15); g.lineTo(x + 0.15, y - 0.15); }
      else if (k === 1) { g.rect(x - 0.15, y - 0.12, 0.3, 0.24); g.moveTo(x - 0.15, y - 0.06); g.lineTo(x - 0.03, y + 0.04); g.lineTo(x + 0.05, y - 0.02); g.lineTo(x + 0.15, y + 0.06); }
      else { g.rect(x - 0.12, y - 0.16, 0.24, 0.14); g.moveTo(x, y + 0.16); g.lineTo(x, y - 0.0); g.moveTo(x - 0.09, y + 0.07); g.lineTo(x, y + 0.16); g.lineTo(x + 0.09, y + 0.07); }
      g.stroke();
    };
    const arrow = (x0, y0, x1, y1, c = C.ink) => { const a = Math.atan2(y1 - y0, x1 - x0); g.strokeStyle = c; g.lineWidth = 0.035; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.moveTo(x1 - Math.cos(a - 0.5) * 0.12, y1 - Math.sin(a - 0.5) * 0.12); g.lineTo(x1, y1); g.lineTo(x1 - Math.cos(a + 0.5) * 0.12, y1 - Math.sin(a + 0.5) * 0.12); g.stroke(); };
    const badge = (x, y, ok) => { g.fillStyle = ok ? C.green : C.coral; D.ell(g, x, y, 0.17, 0.17); g.strokeStyle = '#fff'; g.lineWidth = 0.05; g.lineCap = 'round'; g.beginPath(); if (ok) { g.moveTo(x - 0.08, y); g.lineTo(x - 0.02, y - 0.07); g.lineTo(x + 0.09, y + 0.07); } else { g.moveTo(x - 0.07, y - 0.07); g.lineTo(x + 0.07, y + 0.07); g.moveTo(x + 0.07, y - 0.07); g.lineTo(x - 0.07, y + 0.07); } g.stroke(); };
    g.fillStyle = '#e3e6ea'; g.fillRect(-0.012, 1.65, 0.024, 4.1);   // before | after
    for (const [cx, ok] of [[-1.5, false], [1.5, true]]) {
      const xs = [cx - 0.8, cx, cx + 0.8], sy = 4.45;
      badge(cx - 1.3, 5.55, ok);
      xs.forEach((x, k) => station(x, sy, k, !ok));
      if (!ok) {   // a pile drops on all three at once
        xs.forEach((x, k) => { for (let j = 0; j < 2; j++) tile(x - 0.12 + j * 0.2 + (k - 1) * 0.04, 5.2 + j * 0.16 + k * 0.05, TEX[k * 2 + j], (j - 0.5) * 0.5); arrow(x, 5.0, x, 4.8, C.coral); });
      } else {     // single file through a gate, one tile in each station
        for (let j = 0; j < 3; j++) tile(xs[0], 5.12 + j * 0.3, TEX[j + 2]);
        g.fillStyle = C.mustard; g.fillRect(xs[0] - 0.24, 4.88, 0.48, 0.06);
        xs.forEach((x, k) => { if (k < 2) arrow(x + 0.33, sy, x + 0.47, sy); });
      }
      // main thread: tall long tasks vs short even ones
      const ty = 3.05, tx0 = cx - 1.25, tw = 2.5;
      g.fillStyle = '#d7dbe0'; g.fillRect(tx0, ty - 0.02, tw, 0.02);
      const blocks = ok ? Array.from({ length: 11 }, (_, i) => [i * 0.225, 0.14, 0.12]) : [[0.0, 0.18, 0.55], [0.5, 0.7, 0.62], [1.35, 0.32, 0.28], [1.75, 0.65, 0.55]];
      for (const [x, w, h] of blocks) { g.fillStyle = ok ? C.green : h > 0.4 ? '#e5484d' : '#f0a43a'; g.fillRect(tx0 + x, ty, w, h); }
      // memory against the OOM line
      const my = 2.0, top = 2.62;
      g.strokeStyle = '#e5484d'; g.lineWidth = 0.025; g.setLineDash([0.08, 0.06]); g.beginPath(); g.moveTo(tx0, top); g.lineTo(tx0 + tw, top); g.stroke(); g.setLineDash([]);
      g.strokeStyle = ok ? C.blue : '#e5484d'; g.lineWidth = 0.05; g.lineJoin = 'round'; g.beginPath();
      for (let i = 0; i <= 20; i++) { const u = i / 20, v = ok ? 0.28 + 0.05 * Math.sin(i * 1.3) : 0.12 + u * 0.72 + 0.05 * Math.sin(i * 2.1); i ? g.lineTo(tx0 + u * tw, my + v) : g.moveTo(tx0, my + v); }
      g.stroke();
      if (!ok) { g.fillStyle = '#e5484d'; D.ell(g, tx0 + tw, my + 0.84, 0.07, 0.07); }
    }
  });
  txt(P, 'OOM', 2.82, 2.74, 0.12, '#e5484d', { font: MONO, weight: 700, align: 'right' });
  P.innerShade(C.ink, { alpha: 0.22, blurPx: 8 });
};
put([5, 5], H.popup(queuePts, queuePaint, { x: 3.2, z: -11.5, yaw: -0.05, scale: 0.9 }), 0.95, { kind: 'queue', tag: L('Cocos 原生載入排隊', 'Cocos load queue'), tip: { t: L('Cocos 原生載入排隊', "Cocos native load queue"), d: L('攔截 Cocos 原生的下載、解碼、上傳，改成排隊處理，long task 不再塞住主執行緒；並檢查逐款遊戲的影像記憶體及 JS allocation，優化壓縮並調校至 OOM 標準之下。', "Intercepted Cocos' native download, decode and upload and queued them, so long tasks no longer block the main thread; then checked each game's image memory and JS allocation, tuning compression to stay under the OOM limit.") } });
// the hunt itself: CPU (a long task in the flame chart, traced down to the native loads) and GPU (memory by kind,
// Spine textures on top, and one 2048 x 2048 atlas that holds a small picture)
const profPaint = (P) => {
  P.fill('#fbf8f1');
  P.parts((g, ink) => { g.fillStyle = ink(C.woodD); seg(g, -2.2, 0, -1.8, 1.5, 0.18); seg(g, 2.2, 0, 1.8, 1.5, 0.18); D.rect(g, -3.2, 1.25, 6.4, 0.22, 0.05); g.fillStyle = ink('#fbf8f1'); D.rect(g, -3.1, 1.4, 6.2, 5.3, 0.1); });
  txt(P, 'CPU / GPU profiling', 0, 6.3, 0.3, C.ink, { font: MONO, weight: 700 });
  txt(P, 'CPU', -2.75, 5.72, 0.16, C.slate, { font: MONO, weight: 700, align: 'left' });
  txt(P, 'GPU', 0.25, 5.72, 0.16, C.slate, { font: MONO, weight: 700, align: 'left' });
  P.draw((g) => {
    const lens = (x, y, r, c) => { g.strokeStyle = c; g.lineWidth = 0.06; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.lineWidth = 0.1; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + r * 0.72, y - r * 0.72); g.lineTo(x + r * 1.25, y - r * 1.25); g.stroke(); };
    g.fillStyle = '#e3e6ea'; g.fillRect(-0.012, 1.65, 0.024, 4.25);
    // CPU: the main thread, one long task (red corner, as DevTools marks it), a lens on it, its stack below
    const ty = 5.05;
    g.fillStyle = '#d7dbe0'; g.fillRect(-2.8, ty - 0.02, 2.55, 0.02);
    for (const [x, w] of [[-2.8, 0.12], [-2.6, 0.08], [-2.42, 0.15], [-1.0, 0.1], [-0.82, 0.14], [-0.6, 0.09], [-0.45, 0.12]]) { g.fillStyle = '#9aa3ad'; g.fillRect(x, ty, w, 0.16); }
    g.fillStyle = '#f0c46a'; g.fillRect(-2.2, ty, 1.05, 0.16);
    g.fillStyle = '#e5484d'; g.beginPath(); g.moveTo(-1.42, ty + 0.16); g.lineTo(-1.15, ty + 0.16); g.lineTo(-1.15, ty - 0.11 + 0.16); g.closePath(); g.fill();
    lens(-1.68, ty + 0.08, 0.36, C.ink);
    g.strokeStyle = P2.rgba(C.ink, 0.35); g.lineWidth = 0.02; g.setLineDash([0.06, 0.05]); g.beginPath(); g.moveTo(-2.04, ty - 0.2); g.lineTo(-2.8, 4.45); g.moveTo(-1.32, ty - 0.2); g.lineTo(-0.3, 4.45); g.stroke(); g.setLineDash([]);
    // the zoomed stack: wide frames narrowing down to three native calls side by side
    const fx = -2.8, fw = 2.5; let y = 4.3;
    [['#f0c46a', 0, 1], ['#e9b45a', 0.04, 0.92], ['#c9a0dc', 0.08, 0.8]].forEach(([c, a, k]) => { g.fillStyle = c; g.fillRect(fx + fw * a, y, fw * k, 0.2); y -= 0.24; });
    const icons = [0, 1, 2], iw = (fw * 0.8 - 0.1) / 3;
    icons.forEach((k) => { const x = fx + fw * 0.12 + k * (iw + 0.05); g.fillStyle = ['#7f9aa8', '#86a578', '#d9897a'][k]; g.fillRect(x, y - 0.3, iw, 0.5);
      g.strokeStyle = C.ink; g.lineWidth = 0.035; g.lineCap = 'round'; const cx = x + iw / 2, cy = y - 0.05; g.beginPath();
      if (k === 0) { g.moveTo(cx, cy + 0.13); g.lineTo(cx, cy - 0.07); g.moveTo(cx - 0.08, cy + 0.01); g.lineTo(cx, cy - 0.07); g.lineTo(cx + 0.08, cy + 0.01); g.moveTo(cx - 0.12, cy - 0.13); g.lineTo(cx + 0.12, cy - 0.13); }
      else if (k === 1) { g.rect(cx - 0.12, cy - 0.1, 0.24, 0.2); g.moveTo(cx - 0.12, cy - 0.05); g.lineTo(cx - 0.02, cy + 0.03); g.lineTo(cx + 0.04, cy - 0.01); g.lineTo(cx + 0.12, cy + 0.05); }
      else { g.rect(cx - 0.1, cy - 0.13, 0.2, 0.11); g.moveTo(cx, cy + 0.13); g.lineTo(cx, cy); g.moveTo(cx - 0.07, cy + 0.06); g.lineTo(cx, cy + 0.13); g.lineTo(cx + 0.07, cy + 0.06); }
      g.stroke(); });
    // CPU usage over time, the spike right where the long task is
    g.strokeStyle = C.coral; g.lineWidth = 0.045; g.lineJoin = 'round'; g.beginPath();
    for (let i = 0; i <= 24; i++) { const u = i / 24, x = -2.8 + u * 2.55, v = 0.12 + 0.05 * Math.sin(i * 1.9) + (u > 0.22 && u < 0.62 ? 0.55 : 0); i ? g.lineTo(x, 1.95 + v) : g.moveTo(x, 1.95 + v); }
    g.stroke(); g.fillStyle = '#d7dbe0'; g.fillRect(-2.8, 1.93, 2.55, 0.02);
    // GPU: memory by kind, Spine textures the biggest share
    const by = 5.05, bx = 0.25, bw = 2.55, kinds = [[0.52, C.coral], [0.2, C.mustard], [0.12, C.blue], [0.16, '#c9ccd1']];
    let x = bx; for (const [k, c] of kinds) { g.fillStyle = c; g.fillRect(x, by, bw * k - 0.02, 0.32); x += bw * k; }
    lens(bx + bw * 0.26, by + 0.16, 0.36, C.ink);
    g.strokeStyle = P2.rgba(C.ink, 0.35); g.lineWidth = 0.02; g.setLineDash([0.06, 0.05]); g.beginPath(); g.moveTo(bx + bw * 0.26 - 0.36, by - 0.15); g.lineTo(bx + 0.35, 4.3); g.moveTo(bx + bw * 0.26 + 0.36, by - 0.15); g.lineTo(bx + 2.25, 4.3); g.stroke(); g.setLineDash([]);
    // one 2048 x 2048 atlas: a small Spine part in a corner, the rest wasted
    const ax = bx + 0.35, ay = 2.4, aw = 1.9;
    g.fillStyle = '#fff'; g.fillRect(ax, ay, aw, aw);
    g.save(); g.beginPath(); g.rect(ax, ay, aw, aw); g.clip(); g.strokeStyle = P2.rgba('#e5484d', 0.35); g.lineWidth = 0.03; g.beginPath(); for (let k = -aw; k < aw * 2; k += 0.14) { g.moveTo(ax + k, ay); g.lineTo(ax + k + aw, ay + aw); } g.stroke(); g.restore();
    g.fillStyle = '#fbf8f1'; g.fillRect(ax + 0.06, ay + aw - 0.62, 0.56, 0.56);
    g.fillStyle = C.green; D.ell(g, ax + 0.34, ay + aw - 0.28, 0.17, 0.2); g.fillStyle = C.mustard; D.ell(g, ax + 0.34, ay + aw - 0.24, 0.07, 0.07);
    g.strokeStyle = C.ink; g.lineWidth = 0.04; g.strokeRect(ax, ay, aw, aw); g.lineWidth = 0.025; g.setLineDash([0.05, 0.04]); g.strokeRect(ax + 0.06, ay + aw - 0.62, 0.56, 0.56); g.setLineDash([]);
    // an iPhone: this was recorded in Safari on the device
    g.fillStyle = C.slate; g.beginPath(); g.roundRect(0.78, 5.55, 0.18, 0.34, 0.04); g.fill(); g.fillStyle = '#1d5d82'; g.fillRect(0.8, 5.59, 0.14, 0.26);
  });
  txt(P, '2048²', 0.6 + 1.9 - 0.02, 4.42, 0.13, C.ink, { font: MONO, weight: 700, align: 'right' });
  P.innerShade(C.ink, { alpha: 0.22, blurPx: 8 });
};
put([5, 5], H.popup(queuePts, profPaint, { x: 7.6, z: -4.8, yaw: -0.25 }), 0.8, { kind: 'link', tag: L('CPU / GPU 資源排查', 'CPU / GPU profiling'), url: 'https://claude.ai/artifact/Rot6HqzQUdQpMq4ZtcGeBC', say: L('分享簡報：FPS 與 CPU 效能排查 ↗', "Shared deck: FPS & CPU profiling ↗"), tip: { t: L('CPU / GPU 資源排查', "CPU / GPU resource profiling"), cta: L('簡報 ↗ 開新分頁', "Deck ↗ new tab"), d: L('用 Chrome DevTools 讀火焰圖，追到主執行緒的 long task 來自 Cocos 原生下載、解碼、上傳同時併發；在 iPhone 上用 Safari 側錄 GPU 記憶體，發現 Spine 貼圖占最多，再逐一找出尺寸過大的圖資，例如一張小圖卻用了 2048 × 2048。', "Read flame charts in Chrome DevTools and traced main-thread long tasks to Cocos' native download, decode and upload running all at once; recorded GPU memory with Safari on iPhone, found Spine textures took the most, then tracked down oversized assets one by one — e.g. a small image shipped at 2048 × 2048.") } });

// ================================================================================================================
// CHAPTER 5: the investor pulls out: the machines fold, a box of notes stays on the desk
// ================================================================================================================
const notesBox = onDesk(6, boxPts, boxPaint(L('效能筆記', "Perf notes")), -3.3, -1.9, 0.9, { kind: 'notes' }, { scale: 0.85, yaw: -0.15 });

// ================================================================================================================
// CHAPTER 6: now: AI on the team: agents at work, the tools I built on easels
// ================================================================================================================
const botPts = draw((g) => { D.rect(g, -0.12, 0, 0.24, 0.6); D.rect(g, -0.75, 0.5, 1.5, 1.2, 0.3); D.rect(g, -0.85, 1.6, 1.7, 1.25, 0.35); seg(g, 0, 2.8, 0.25, 3.3, 0.07); D.ell(g, 0.27, 3.36, 0.13, 0.13); D.ell(g, -0.95, 2.2, 0.15, 0.25); D.ell(g, 0.95, 2.2, 0.15, 0.25); D.ell(g, 0, 0.06, 0.5, 0.08); }, 2.4, 3.6, 'bot');
const botPaint = (col, badge) => (P) => {
  P.fill(col);
  P.parts((g, ink) => {
    g.fillStyle = ink(C.slate); D.rect(g, -0.12, 0, 0.24, 0.6); D.ell(g, 0, 0.06, 0.5, 0.08); seg(g, 0, 2.8, 0.25, 3.3, 0.07);
    g.fillStyle = ink(C.coral); D.ell(g, 0.27, 3.36, 0.13, 0.13);
    g.fillStyle = ink(col); D.rect(g, -0.75, 0.5, 1.5, 1.2, 0.3);
    g.fillStyle = ink(P2.shade(col, -0.2)); D.ell(g, -0.95, 2.2, 0.15, 0.25); D.ell(g, 0.95, 2.2, 0.15, 0.25);
    g.fillStyle = ink(C.cream); D.rect(g, -0.85, 1.6, 1.7, 1.25, 0.35);
    g.fillStyle = ink('#1a2630'); D.rect(g, -0.62, 1.82, 1.24, 0.8, 0.2);
    g.fillStyle = ink(C.cream, 'print'); D.rect(g, -0.45, 0.85, 0.9, 0.4, 0.06);
  });
  P.glow((g) => { g.beginPath(); g.ellipse(-0.25, 2.24, 0.1, 0.13, 0, 0, 7); g.ellipse(0.25, 2.24, 0.1, 0.13, 0, 0, 7); g.fill(); });
  P.draw((g) => { g.fillStyle = '#7ee0a8'; g.beginPath(); g.ellipse(-0.25, 2.24, 0.1, 0.13, 0, 0, 7); g.ellipse(0.25, 2.24, 0.1, 0.13, 0, 0, 7); g.fill(); g.strokeStyle = '#7ee0a8'; g.lineWidth = 0.04; g.beginPath(); g.arc(0, 2.06, 0.14, 0.4, 2.74); g.stroke(); });
  txt(P, badge, 0, 1.05, 0.2, C.ink, { font: MONO, weight: 700 });
  P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 });
};
const BOTS = [[5.6, 2.2, C.green, 'e2e', L('截圖看過了：5 過 1 錯', "Checked the screenshots: 5 pass, 1 fail")], [7.6, 0.4, C.mustard, 'perf', L('40 轉跑完，報告出來了', "40 spins done, report's out")], [3.8, 4.0, C.blue, 'slot', L('4×4 Way Game，Free Game 3×3', "4×4 Way Game, Free Game 3×3")]];
for (const [x, z, col, badge, line] of BOTS) { const h = put([7, 8], H.popup(botPts, botPaint(col, badge), { x, z, sway: 0.6 }), 0.9 + x * 0.04, { kind: 'bot', say: line }); H.glowing(h.group); }

const easelPts = draw((g) => { D.rect(g, -2.4, 1.3, 4.8, 3.9, 0.08); seg(g, -1.6, 0, -1.2, 1.5, 0.16); seg(g, 1.6, 0, 1.2, 1.5, 0.16); D.rect(g, -2.5, 1.15, 5.0, 0.22, 0.05); }, 5.2, 5.4, 'easel');
const posterPaint = (bg, draw2, title, sub, tag) => (P) => {
  P.fill(bg);
  P.parts((g, ink) => { g.fillStyle = ink(C.woodD); seg(g, -1.6, 0, -1.2, 1.5, 0.16); seg(g, 1.6, 0, 1.2, 1.5, 0.16); D.rect(g, -2.5, 1.15, 5.0, 0.22, 0.05); g.fillStyle = ink(bg); D.rect(g, -2.4, 1.3, 4.8, 3.9, 0.08); });
  draw2(P);
  txt(P, title, -2.1, 4.75, 0.3, C.ink, { font: MONO, weight: 700, align: 'left' });
  txt(P, sub, -2.1, 4.38, 0.18, '#5c4a3c', { font: SANS, weight: 500, align: 'left' });
  if (tag) { P.parts((g, ink) => { g.fillStyle = ink(C.coral); D.rect(g, 0.75, 1.55, 1.45, 0.48, 0.06); }, { depth: 0.6 }); txt(P, tag, 1.475, 1.79, 0.22, C.cream, { font: SANS, weight: 900 }); }
  P.innerShade(C.ink, { alpha: 0.28, blurPx: 8 });
};
const ring = (P, x, y, v, label, col) => P.draw((g) => {
  g.lineWidth = 0.12; g.strokeStyle = P2.rgba(C.ink, 0.12); g.beginPath(); g.arc(x, y, 0.48, 0, 7); g.stroke();
  g.strokeStyle = col; g.lineCap = 'round'; g.beginPath(); g.arc(x, y, 0.48, Math.PI / 2, Math.PI / 2 - v / 100 * Math.PI * 2, true); g.stroke();
});
const stockPoster = posterPaint('#eef0e6', (P) => {
  P.draw((g) => { const r = P2.rng(5); let y = 2.7; for (let k = 0; k < 16; k++) { const x = -2.0 + k * 0.26, o = y, c = y + (r() - 0.42) * 0.35; const hi = Math.max(o, c) + r() * 0.12, lo = Math.min(o, c) - r() * 0.12; const up = c >= o; g.strokeStyle = up ? '#c8452d' : '#2b8a5e'; g.lineWidth = 0.03; g.beginPath(); g.moveTo(x, lo); g.lineTo(x, hi); g.stroke(); g.fillStyle = up ? '#c8452d' : '#2b8a5e'; g.fillRect(x - 0.08, Math.min(o, c), 0.16, Math.max(0.03, Math.abs(c - o))); y = c; }
    g.strokeStyle = P2.rgba(C.blueD, 0.8); g.lineWidth = 0.04; g.setLineDash([0.08, 0.06]); g.beginPath(); g.moveTo(-2.1, 2.45); g.lineTo(2.1, 3.7); g.stroke(); g.setLineDash([]); });
  txt(P, L('每晚 22:00 自動更新 · Telegram 推播', "Updates nightly at 22:00 · Telegram alerts"), 0.05, 2.1, 0.16, '#5c4a3c', { font: SANS, weight: 700 });
}, 'stock-backtest', L('台股選股策略回測 · 線上運行中', "TW stock strategy backtest · running live"), L('個人專案', "Side project"));
const coachPoster = posterPaint('#f4e3da', (P) => {
  P.parts((g, ink) => { g.fillStyle = ink(C.slate); D.rect(g, -1.65, 2.05, 1.35, 2.15, 0.16); g.fillStyle = ink(C.cream, 'print'); D.rect(g, -1.55, 2.2, 1.15, 1.85, 0.08); }, { depth: 0.6 });
  P.draw((g) => { for (let k = 0; k < 5; k++) { g.fillStyle = k === 2 ? C.green : P2.rgba(C.blue, 0.35); g.fillRect(-1.45, 3.75 - k * 0.32, 0.95, 0.22); } });
  txt(P, 'Go + Expo', 0.6, 3.6, 0.22, C.ink, { font: MONO, weight: 700 });
  txt(P, L('Android 先', "Android first"), 0.6, 3.15, 0.18, '#5c4a3c', { font: SANS, weight: 700 });
}, 'coach-booking', L('教練約課 App · 個人專案', "Coach booking app · side project"), L('製作中', "In progress"));
const LINKS = { perf: 'https://github.com/derpyhsu/slot-page-perf', stock: 'https://github.com/derpyhsu/stock-backtest', coach: 'https://github.com/derpyhsu/coach-booking', gh: 'https://github.com/derpyhsu', lighthouse: 'https://claude.ai/artifact/AMC1QzT9kZ6sS6dk3ojkBJ' };
const stockEasel = putAt(PERSONAL, PERSONAL, H.popup(easelPts, stockPoster, { x: 6.9, z: -3.6, yaw: -0.4, scale: 0.68 }), 0.8, { kind: 'app', reel: 'stock', tag: 'stock-backtest' });   // opens its reel: backtest vs the index, and what runs every night
const coachEasel = putAt(PERSONAL, PERSONAL, H.popup(easelPts, coachPoster, { x: 8.6, z: -7.6, yaw: -0.34, scale: 0.68 }), 0.95, { kind: 'app', reel: 'coach', tag: L('課到 Kado', "Kado") });   // opens its reel
// (both posters stand in the side-projects chapter, built further down)   // opens its reel; GitHub is linked inside

// the hero of this chapter: slot-page-perf, printed like one of its own reports
const boardPts = draw((g) => { D.rect(g, -3.7, 1.3, 7.4, 5.6, 0.1); seg(g, -2.6, 0, -2.1, 1.5, 0.2); seg(g, 2.6, 0, 2.1, 1.5, 0.2); D.rect(g, -3.8, 1.15, 7.6, 0.24, 0.05); }, 7.9, 7.1, 'perfBoard');
const AMBER = '#e2a336';
const boardPaint = (P) => {
  P.fill('#fbf8f1');
  P.parts((g, ink) => { g.fillStyle = ink(C.woodD); seg(g, -2.6, 0, -2.1, 1.5, 0.2); seg(g, 2.6, 0, 2.1, 1.5, 0.2); D.rect(g, -3.8, 1.15, 7.6, 0.24, 0.05); g.fillStyle = ink('#fbf8f1'); D.rect(g, -3.7, 1.3, 7.4, 5.6, 0.1); });
  txt(P, 'slot-page-perf', -3.35, 6.45, 0.4, C.ink, { font: MONO, weight: 700, align: 'left' });
  txt(P, L('從網頁定錨 HTML5 slot 效能 · Codex / Claude Code / Cursor 都能跑', "Pinpoint HTML5 slot perf from a URL · runs in Codex / Claude Code / Cursor"), -3.35, 6.05, 0.17, '#5f6368', { font: SANS, weight: 500, align: 'left' });
  [[-2.35, 54, L('載入階段', "Loading")], [-0.35, 12, L('幀率穩定度', "Frame stability")], [1.65, 57, L('資源占用', "Resources")]].forEach(([x, v, l]) => { const AMBER = v < 60 ? '#d93025' : v >= 90 ? '#188038' : '#e2a336';   // red / green / amber, like the report
    P.draw((g) => { g.lineWidth = 0.1; g.strokeStyle = '#e6e8eb'; g.beginPath(); g.arc(x + 0.35, 4.85, 0.55, 0, 7); g.stroke(); g.strokeStyle = AMBER; g.lineCap = 'round'; g.beginPath(); g.arc(x + 0.35, 4.85, 0.55, Math.PI / 2, Math.PI / 2 - v / 100 * Math.PI * 2, true); g.stroke(); });
    txt(P, String(v), x + 0.35, 4.85, 0.38, AMBER, { font: MONO, weight: 700 });
    txt(P, l, x + 0.35, 4.05, 0.17, AMBER, { font: SANS, weight: 700 });
  });
  P.draw((g) => { g.fillStyle = '#e3e6ea'; g.fillRect(-3.35, 3.75, 6.7, 0.025); });
  txt(P, L('可優化項目', "What to fix"), -3.35, 3.48, 0.18, C.ink, { font: SANS, weight: 900, align: 'left' });
  const todo = [['P0', '#d93025', L('載入時頓了 7 次，最長 845 ms', "Load stalled 7 times, longest 845 ms")], ['P1', '#e8710a', L('記憶體推估 512 MB，佔預算 171%', "Est. memory 512 MB, 171% of budget")], ['P1', '#e8710a', L('354 個即時運算的 Spine，18107 根骨頭', "354 runtime Spines, 18,107 bones")], ['P2', '#c98a12', L('遊戲規則每幀畫 160 次，是待機的 1.7 倍', "Rules redraw 160×/frame, 1.7× idle")]];
  todo.forEach(([b, c, t], i) => {
    const y = 3.08 - i * 0.37;
    P.draw((g) => { g.fillStyle = c; g.fillRect(-3.35, y - 0.12, 0.38, 0.24); g.fillStyle = '#e3e6ea'; g.fillRect(-3.35, y - 0.2, 6.7, 0.012); });
    txt(P, b, -3.16, y, 0.13, '#fff', { font: MONO, weight: 700 });
    txt(P, t, -2.85, y, 0.16, '#202124', { font: SANS, weight: 500, align: 'left' });
  });
  P.draw((g) => { const r = P2.rng(9); for (let k = 0; k < 46; k++) { const x = -3.35 + k * 0.146, h = 0.05 + (k === 21 ? 0.42 : k === 33 ? 0.28 : r() * 0.1); g.fillStyle = k === 21 ? '#e5484d' : k === 33 ? '#f76b15' : '#60646c'; g.fillRect(x, 1.58, 0.11, h); } });
  txt(P, 'GitHub ↗', 3.35, 6.45, 0.17, C.blueD, { font: MONO, weight: 700, align: 'right' });
  P.innerShade(C.ink, { alpha: 0.22, blurPx: 8 });
};
put([7, 7], H.popup(boardPts, boardPaint, { x: -7.6, z: -8.2, yaw: 0.22, scale: 1.12 }), 0.35, { kind: 'perfboard', reel: 'perf', tag: 'slot-page-perf' });

// its neighbour: art-preflight, printed like the top of its own report (case 1 of the reel: the light slot game)
const artPaint = (P) => {
  const PAGE = '#f6f5f2', CARD = '#ffffff', LINE = '#e3e1db', RED = '#b42318', ORG = '#b3541e', INK = '#22252b', MUTE = '#6b7079';
  const box = (g, x, y, w, h) => { g.fillStyle = CARD; g.strokeStyle = LINE; g.lineWidth = 0.025; g.beginPath(); g.roundRect(x, y, w, h, 0.08); g.fill(); g.stroke(); };
  const chip = (x, y, t, c, w = 0.56) => { P.draw((g) => { g.strokeStyle = c; g.lineWidth = 0.022; g.beginPath(); g.roundRect(x, y - 0.11, w, 0.22, 0.11); g.stroke(); }); txt(P, t, x + w / 2, y, 0.12, c, { font: MONO, weight: 700 }); };
  P.fill(PAGE);
  P.parts((g, ink) => { g.fillStyle = ink(C.woodD); seg(g, -2.6, 0, -2.1, 1.5, 0.2); seg(g, 2.6, 0, 2.1, 1.5, 0.2); D.rect(g, -3.8, 1.15, 7.6, 0.24, 0.05); g.fillStyle = ink(PAGE); D.rect(g, -3.7, 1.3, 7.4, 5.6, 0.1); });
  txt(P, 'art-preflight', -3.35, 6.45, 0.4, C.ink, { font: MONO, weight: 700, align: 'left' });
  txt(P, 'GitHub ↗', 3.35, 6.45, 0.17, C.blueD, { font: MONO, weight: 700, align: 'right' });
  txt(P, L('案例 1 · 輕量老虎機 · 只讀檔案，不改原始檔', "Case 1 · light slot · reads files, never edits sources"), -3.35, 6.05, 0.17, MUTE, { font: SANS, weight: 500, align: 'left' });
  // the three summary boxes
  P.draw((g) => { box(g, -3.35, 4.55, 2.15, 1.2); box(g, -1.07, 4.55, 2.15, 1.2); box(g, 1.2, 4.55, 2.15, 1.2); });
  [[-3.2, L('要處理的素材', "Assets to fix"), L('11 個', "11")], [-0.92, L('可以自動修正', "Auto-fixable"), L('4 條', "4 rules")], [1.35, L('最多同時疊', "Peak overdraw"), L('14.8 層', "14.8 layers")]].forEach(([x, l, v]) => {
    txt(P, l, x, 5.55, 0.13, MUTE, { font: SANS, weight: 500, align: 'left' });
    txt(P, v, x, 5.18, 0.3, INK, { font: SANS, weight: 900, align: 'left' });
  });
  chip(-3.2, 4.78, 'P0 6', RED); chip(-2.58, 4.78, 'P1 5', ORG);
  txt(P, L('改完逐格比對畫面', "Frame-diffed after fixing"), -0.92, 4.78, 0.12, MUTE, { font: SANS, weight: 500, align: 'left' });
  txt(P, L('全螢幕 · 估算', "Full screen · est."), 1.35, 4.78, 0.12, MUTE, { font: SANS, weight: 500, align: 'left' });
  // one finding card: the picture on the left (a soft sprite on transparency checks), the finding on the right
  P.draw((g) => {
    box(g, -3.35, 1.6, 6.7, 2.75);
    const cx = -3.2, cy = 2.25, cw = 1.55, chh = 1.75;
    for (let i = 0; i < 10; i++) for (let j = 0; j < 11; j++) { g.fillStyle = (i + j) % 2 ? '#e9e9e9' : '#f7f7f7'; g.fillRect(cx + i * cw / 10, cy + j * chh / 11, cw / 10, chh / 11); }
    const r = P2.rng(13);
    for (let k = 0; k < 10; k++) { const x = cx + 0.2 + r() * 1.15, y = cy + 0.3 + r() * 1.15, rr = 0.2 + r() * 0.28, gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(150,150,150,0.75)'); gr.addColorStop(1, 'rgba(150,150,150,0)'); g.fillStyle = gr; g.fillRect(x - rr, y - rr, rr * 2, rr * 2); }
  });
  txt(P, L('img_01 ×16 片', "img_01 ×16 pcs"), -3.2, 2.05, 0.11, MUTE, { font: SANS, weight: 500, align: 'left' });
  chip(-1.45, 4.08, 'P0', RED, 0.38);
  txt(P, 'u7m3s.json', -0.98, 4.08, 0.19, INK, { font: SANS, weight: 900, align: 'left' });
  txt(P, 'Spine 3.7 JSON', 0.42, 4.08, 0.12, MUTE, { font: SANS, weight: 500, align: 'left' });
  const rows = [[L('問題', "Issue"), L('第 0.4 秒同時疊了約 14.8 層全螢幕', "At 0.4 s, ~14.8 full-screen layers stack")], ['', L('占最多：img_01 ×16 片，放大 6–51 倍', "Biggest: img_01 ×16, scaled 6–51×")], [L('建議', "Fix"), L('Spine 編輯器：減少同時出現的片數', "Spine editor: show fewer pieces at once")], ['', L('不需要的時段用附件 key 關掉', "Turn off attachment keys when unused")], [L('目標', "Goal"), L('這一刻降到 1.5 層以下', "Bring this moment under 1.5 layers")]];
  rows.forEach(([k, t], i) => {
    const y = 3.7 - i * 0.37;
    if (k) txt(P, k, -1.45, y, 0.13, MUTE, { font: SANS, weight: 700, align: 'left' });
    txt(P, t, -0.98, y, 0.145, INK, { font: SANS, weight: 500, align: 'left' });
  });
  P.innerShade(C.ink, { alpha: 0.22, blurPx: 8 });
};
put([7, 7], H.popup(boardPts, artPaint, { x: -16.6, z: -8.8, yaw: 0.3, scale: 1.1 }), 0.5, { kind: 'artboard', reel: 'art', tag: 'art-preflight' });

// a metronome: the Cocos 2.4 frame limiter I rewrote so every frame lands on a screen refresh. Its pendulum swings evenly
// (a group on the card's front, like the slot's lever); the scale on its face reads in Hz instead of beats
const metroPts = draw((g) => { D.rect(g, -1.65, 0, 3.3, 0.38, 0.06); D.poly(g, [[-1.45, 0.3], [1.45, 0.3], [0.78, 4.45], [-0.78, 4.45]]); D.rect(g, -0.95, 4.35, 1.9, 0.32, 0.1); }, 3.5, 4.8, 'metronome');
const metroPaint = (P) => {
  woodPrint(C.wood)(P);
  P.parts((g, ink) => {
    g.fillStyle = ink(C.woodD); D.rect(g, -1.65, 0, 3.3, 0.38, 0.06); D.rect(g, -0.95, 4.35, 1.9, 0.32, 0.1);
    g.fillStyle = ink(C.wood); D.poly(g, [[-1.45, 0.3], [1.45, 0.3], [0.78, 4.45], [-0.78, 4.45]]);
    g.fillStyle = ink(C.cream); D.poly(g, [[-0.92, 1.25], [0.92, 1.25], [0.52, 4.0], [-0.52, 4.0]]);
  });
  P.draw((g) => {   // the tempo scale, in refresh rates, and the slot the pendulum swings in front of
    g.fillStyle = P2.rgba(C.ink, 0.12); g.fillRect(-0.07, 1.35, 0.14, 2.55);
    g.strokeStyle = P2.rgba(C.ink, 0.7); g.lineWidth = 0.025;
    for (let k = 0; k <= 12; k++) { const y = 1.45 + k * 0.2, w = k % 3 ? 0.1 : 0.2; g.beginPath(); g.moveTo(-0.16 - w, y); g.lineTo(-0.16, y); g.stroke(); }
    g.fillStyle = C.coral; g.beginPath(); g.arc(0, 0.82, 0.2, 0, 7); g.fill();
  });
  [['240', 3.85], ['144', 3.25], ['120', 2.65], ['75', 2.05], ['60', 1.45]].forEach(([s, y]) => txt(P, s, -0.42, y, 0.13, C.ink, { font: MONO, weight: 700, align: 'right' }));
  txt(P, 'Hz', 0.42, 3.85, 0.12, '#5c4a3c', { font: MONO, weight: 700 });
  txt(P, 'vsync', 0, 0.19, 0.16, C.cream, { font: MONO, weight: 700 });
  P.innerShade(C.ink, { alpha: 0.3, blurPx: 7 });
};
const metro = put([7, 7], H.popup(metroPts, metroPaint, PHONE ? { x: -5.0, z: -4.2, yaw: 0.25, scale: 0.85 } : { x: 7.0, z: -5.6, yaw: -0.36, scale: 1.05 }), 0.85, { kind: 'metro', reel: 'vsync', tag: L('幀率對齊螢幕刷新', 'Frame pacing') });   // a phone's narrow frame cuts the right side off: there it stands left of the desk
const metroArm = new THREE.Group();
metroArm.position.set(0, 0.82, 0.1);
{
  const mat = (c) => paperMaterial({ color: c, map: H.paper.map });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.45, 10), mat(C.slate)); rod.position.y = 1.72;
  const weight = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.34, 0.14), mat(C.mustard)); weight.position.y = 2.35;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 18), mat(C.ink)); hub.rotation.x = Math.PI / 2;
  metroArm.add(rod, weight, hub);
  const info = pickOf(metro);   // the same pick as the card: one hover tip, one name tag
  metroArm.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.userData.pick = info; picks.push(o); } });
}
metro.pivot.children[0].add(metroArm);

// ================================================================================================================
// CHAPTER 7: a calling card
// ================================================================================================================
const cardPts = draw((g) => { D.rect(g, -3.0, 0.4, 6.0, 3.4, 0.12); D.rect(g, -2.2, 0, 0.3, 0.6); D.rect(g, 1.9, 0, 0.3, 0.6); }, 6.2, 3.9, 'card');
const cardPaint = (P) => {
  P.fill(C.cream);
  P.parts((g, ink) => { g.fillStyle = ink(C.slate); D.rect(g, -2.2, 0, 0.3, 0.6); D.rect(g, 1.9, 0, 0.3, 0.6); g.fillStyle = ink(C.cream); D.rect(g, -3.0, 0.4, 6.0, 3.4, 0.12); g.fillStyle = ink(C.coral); D.rect(g, -3.0, 0.4, 0.35, 3.4); });
  txt(P, 'Derpy', -2.3, 2.95, 0.62, C.ink, { font: SERIF, weight: 900, align: 'left' });
  txt(P, L('徐子桓 · 前端 · 全端 · Cocos · AI 工程化', "Frontend · Full-stack · Cocos · AI"), -2.3, 2.2, 0.2, '#5c4a3c', { font: SANS, weight: 700, align: 'left' });
  txt(P, 'arowbeast@gmail.com', -2.3, 1.65, 0.22, C.coralD, { font: MONO, weight: 700, align: 'left' });
  txt(P, 'github.com/derpyhsu', -2.3, 1.1, 0.22, C.blueD, { font: MONO, weight: 700, align: 'left' });
  P.innerShade(C.ink, { alpha: 0.25, blurPx: 8 });
};
put(9, H.popup(cardPts, cardPaint, { x: 5.2, z: 4.2, yaw: -0.12 }), 0.3, { kind: 'contact', tag: L('聯絡方式', 'Contact'), tip: { t: L('聯絡方式', "Contact"), d: L('Email、Telegram 與 GitHub；正在找全職機會，歡迎聯絡。', "Email, Telegram and GitHub; looking for a full-time role — get in touch."), cta: L('✉ 打開', "✉ Open") } });

// ================================================================================================================
// the live screen
// ================================================================================================================
let screenMode = 'night', goalT = -9, termLines = 0;
const MATCHES = [[L('北港 FC', "Northport FC"), L('河岸聯', "Riverside")], [L('藍灣', "Blue Bay"), L('山城競技', "Hill City")], [L('港都', "Harbor"), L('北辰 SC', "Polaris SC")], [L('南洋', "South Seas"), L('鐵橋隊', "Iron Bridge")]];
const odds = MATCHES.map(() => [1.6 + Math.random() * 1.4, 3 + Math.random() * 0.8, 2.4 + Math.random() * 2.6]);
const flash = MATCHES.map(() => [0, 0, 0]);
function drawScreen(t) {
  const g = scr.getContext('2d'), W = scr.width, Hh = scr.height;
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (screenMode === 'night') {
    g.fillStyle = '#121a22'; g.fillRect(0, 0, W, Hh);
    g.font = `500 26px ${MONO}`; g.textBaseline = 'top';
    const lines = ['~ $ vue create my-first-app', '✔  Vue CLI v3 · Vue 2', '~ $ npm run serve', '  App running at:', '  - Local:  http://localhost:8080', '~ $ '];
    lines.forEach((l, i) => { g.fillStyle = i % 2 ? '#87d3a8' : '#d8cdb8'; g.fillText(l, 28, 26 + i * 44); });
    if (Math.floor(t * 2) % 2) { g.fillStyle = '#f0c46a'; g.fillRect(28 + g.measureText('~ $ ').width, 26 + 5 * 44, 15, 28); }
  } else if (screenMode === 'odds' || screenMode === 'goal') {
    g.fillStyle = '#0f1c26'; g.fillRect(0, 0, W, Hh);
    g.fillStyle = '#2b7a55'; g.fillRect(0, 0, W, 58);
    g.font = `700 26px ${SANS}`; g.fillStyle = '#f4ecdc'; g.textBaseline = 'middle'; g.fillText(L('● LIVE  足球 · 讓球盤', "● LIVE  Football · Handicap"), 24, 30);
    g.font = `700 24px ${MONO}`; g.textAlign = 'right'; g.fillText(`${60 + Math.floor(t / 4) % 30}'`, W - 24, 30); g.textAlign = 'left';
    g.font = `500 22px ${MONO}`; g.fillStyle = '#7f9aa8'; ['1', 'X', '2'].forEach((s, j) => { g.textAlign = 'center'; g.fillText(s, 438 + j * 96, 84); }); g.textAlign = 'left';
    MATCHES.forEach(([a, b], i) => {
      const y = 116 + i * 72;
      g.fillStyle = i % 2 ? '#13232f' : '#162a38'; g.fillRect(14, y - 30, W - 28, 64);
      g.font = `700 23px ${SANS}`; g.fillStyle = '#e9dfcb'; g.fillText(`${a}`, 28, y - 10); g.fillStyle = '#9fb3bf'; g.fillText(`${b}`, 28, y + 18);
      odds[i].forEach((o, j) => {
        const x = 438 + j * 96, f = flash[i][j], k = Math.max(0, 1 - (t - Math.abs(f)) / 0.9);
        g.fillStyle = k > 0 ? (f > 0 ? `rgba(62,154,114,${0.25 + 0.6 * k})` : `rgba(217,101,74,${0.25 + 0.6 * k})`) : '#21384a';
        g.fillRect(x - 42, y - 22, 84, 44);
        g.font = `700 24px ${MONO}`; g.fillStyle = '#f4ecdc'; g.textAlign = 'center'; g.fillText(o.toFixed(2), x, y + 1); g.textAlign = 'left';
        if (k > 0) { g.fillStyle = f > 0 ? '#7ee0a8' : '#ff9a80'; g.font = `700 16px ${MONO}`; g.fillText(f > 0 ? '▲' : '▼', x + 26, y - 14); }
      });
    });
    g.font = `500 18px ${MONO}`; g.fillStyle = '#6f8796'; g.fillText('vue@3 · websocket', 24, Hh - 20);
    if (screenMode === 'goal') {
      const k = t - goalT;
      g.fillStyle = `rgba(224,173,69,${Math.min(0.92, k * 3)})`; g.fillRect(0, 0, W, Hh);
      g.save(); g.translate(W / 2, Hh / 2); g.rotate(-0.06); const s = 1 + 0.25 * Math.exp(-k * 6) * Math.sin(k * 30); g.scale(s, s);
      g.font = `900 132px ${SANS}`; g.textAlign = 'center'; g.fillStyle = '#2e2520'; g.fillText('GOAL!', 0, 0);
      g.font = `700 30px ${MONO}`; g.fillText('2 : 1', 0, 92); g.restore(); g.textAlign = 'left';
      if (k > 2.2) screenMode = 'odds';
    }
  } else if (screenMode === 'code') {
    g.fillStyle = '#121a22'; g.fillRect(0, 0, W, Hh);
    g.fillStyle = '#1b2631'; g.fillRect(0, 0, W, 44); g.font = `500 20px ${MONO}`; g.textBaseline = 'middle';
    [['odds.go', '#e9dfcb'], ['Board.vue', '#7f9aa8'], ['PR #214', '#7f9aa8']].forEach(([s, c], i) => { g.fillStyle = i === 0 ? '#121a22' : '#1b2631'; g.fillRect(i * 150, 0, 148, 44); g.fillStyle = c; g.fillText(s, 16 + i * 150, 22); });
    const code = [
      [['func ', '#d98ab0'], ['(s *Server) ', '#e9dfcb'], ['Push', '#87c7e8'], ['(m Match) ', '#e9dfcb'], ['error {', '#e9dfcb']],
      [['  odds, err := ', '#e9dfcb'], ['s.calc', '#87c7e8'], ['(m)', '#e9dfcb']],
      [['  if ', '#d98ab0'], ['err != nil {', '#e9dfcb']],
      [['    return ', '#d98ab0'], ['fmt.Errorf', '#87c7e8'], ['("push: %w", err)', '#f0c46a']],
      [['  }', '#e9dfcb']],
      [['  return ', '#d98ab0'], ['s.hub.Broadcast', '#87c7e8'], ['(odds)', '#e9dfcb']],
      [['}', '#e9dfcb']],
    ];
    g.font = `500 22px ${MONO}`;
    code.forEach((ln, i) => { let x = 58; g.fillStyle = '#4c5d6b'; g.fillText(String(i + 12), 14, 74 + i * 36); for (const [s, c] of ln) { g.fillStyle = c; g.fillText(s, x, 74 + i * 36); x += g.measureText(s).width; } });
    g.fillStyle = '#1b2631'; g.fillRect(0, Hh - 74, W, 74);
    const ok = Math.floor(t * 1.5) % 6;
    g.fillStyle = '#87d3a8'; g.fillText('$ go test ./...', 16, Hh - 52);
    g.fillStyle = ok > 1 ? '#87d3a8' : '#6f8796'; g.fillText(ok > 1 ? 'ok   odds  0.214s   ✔ 3 approvals' : 'running…', 16, Hh - 22);
  }
  if (screenMode === 'bye' || screenMode === 'off' || screenMode === 'ai' || screenMode === 'cocos') g.textBaseline = 'middle';
  if (screenMode === 'bye') {
    g.fillStyle = '#121a22'; g.fillRect(0, 0, W, Hh); g.font = `500 24px ${MONO}`;
    [L('$ git commit -m "交接文件 v3"', "$ git commit -m \"handover docs v3\""), '$ git push origin main', L('✔ 最後一次 deploy 完成', "✔ Last deploy done"), '', L('謝謝大家，這五年 🙏', "Thanks, everyone — five years 🙏")].forEach((l, i) => { g.fillStyle = i === 4 ? '#f0c46a' : i === 2 ? '#87d3a8' : '#d8cdb8'; g.fillText(l, 30, 60 + i * 64); });
  } else if (screenMode === 'off') {
    g.fillStyle = '#0d1217'; g.fillRect(0, 0, W, Hh); g.font = `700 30px ${SANS}`; g.fillStyle = '#6f8796'; g.textAlign = 'center';
    g.fillText(L('與伺服器的連線已中斷', "Connection to server lost"), W / 2, Hh / 2 - 22); g.font = `500 20px ${MONO}`; g.fillStyle = '#4c5d6b'; g.fillText('ERR_CONNECTION_CLOSED', W / 2, Hh / 2 + 26); g.textAlign = 'left';
  } else if (screenMode === 'cocos') {
    g.fillStyle = '#1d2328'; g.fillRect(0, 0, W, Hh);
    g.fillStyle = '#2a3238'; g.fillRect(0, 0, W, 40); g.font = `500 18px ${MONO}`; g.fillStyle = '#c9c2b2'; g.fillText('Cocos Creator 3.3 · SlotMain.scene', 14, 20);
    g.fillStyle = '#252c31'; g.fillRect(0, 40, 170, Hh - 40); ['Canvas', ' ├ Reels', ' │ ├ Spine:wild', ' ├ WinFx', ' ├ UI', ' └ Label(cache)'].forEach((l, i) => { g.fillStyle = i === 2 ? '#f0c46a' : '#9fb3bf'; g.fillText(l, 10, 66 + i * 30); });
    const gx = 190, gy = 70, gw = W - 210, gh = 200; g.fillStyle = '#151a1e'; g.fillRect(gx, gy, gw, gh);
    g.strokeStyle = '#3a4650'; g.beginPath(); g.moveTo(gx, gy + gh * 0.1); g.lineTo(gx + gw, gy + gh * 0.1); g.stroke();
    g.strokeStyle = '#7ee0a8'; g.lineWidth = 3; g.beginPath();
    for (let k = 0; k <= 60; k++) { const tt = t * 6 + k, v = 58 + Math.sin(tt * 0.7) * 1.5 - (Math.floor(tt / 23) % 3 === 0 && k % 23 < 4 ? 14 : 0); const y = gy + gh - (v / 66) * gh; k ? g.lineTo(gx + k / 60 * gw, y) : g.moveTo(gx, y); }
    g.stroke(); g.lineWidth = 1;
    g.font = `700 22px ${MONO}`; g.fillStyle = '#7ee0a8'; g.fillText('FPS 59.2', gx + 12, gy + 22);
    g.font = `500 18px ${MONO}`; g.fillStyle = '#c9c2b2'; g.fillText(L('drawcall 38 → 21   Spine 快取 · 貼圖 ASTC', "drawcall 38 → 21   Spine cache · ASTC textures"), gx, gy + gh + 34); g.fillText(L('低階機 OOM ✕ → ✔', "Low-end OOM ✕ → ✔"), gx, gy + gh + 64);
  } else if (screenMode === 'ai') {
    // say it in words, get a slot: the harness turns a sentence into a playable spec
    g.fillStyle = '#121a22'; g.fillRect(0, 0, W, Hh); g.textBaseline = 'middle';
    const k = t % 11, ask = L('產生 4×4 的 Way Game Slot，Free Game 要 3×3', "Make a 4×4 Way Game Slot, Free Game 3×3");
    g.fillStyle = '#22313d'; g.beginPath(); g.roundRect(22, 20, W - 44, 54, 12); g.fill();
    g.font = `500 21px ${SANS}`; g.fillStyle = '#e9dfcb'; g.fillText('🗨 ' + ask.slice(0, Math.floor(Math.min(1, k / 2.2) * ask.length)), 40, 47);
    const steps = [L('讀規格', "Read spec"), L('產生設定', "Gen config"), L('組場景', "Build scene"), L('跑 E2E', "Run E2E")];
    steps.forEach((st, i) => { const on = k > 2.6 + i * 0.7; g.font = `700 17px ${MONO}`; g.fillStyle = on ? '#87d3a8' : '#3d4c58'; g.fillText((on ? '✔ ' : '· ') + st, 30, 112 + i * 34); });
    const gx = 300, gy = 96, cw = 84, ch = 56, sy = ['🍒', '🍋', '🍇', '⭐', '🍉'];
    g.fillStyle = '#7a2a24'; g.fillRect(gx - 10, gy - 10, cw * 4 + 20, ch * 4 + 20);
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { const on = k > 5.2 + c * 0.25; g.fillStyle = on ? '#f6efe0' : '#5a2420'; g.fillRect(gx + c * cw + 3, gy + r * ch + 3, cw - 6, ch - 6); if (on) { g.font = `28px ${SANS}`; g.textAlign = 'center'; g.fillText(sy[(c * 3 + r * 2) % 5], gx + c * cw + cw / 2, gy + r * ch + ch / 2 + 2); g.textAlign = 'left'; } }
    if (k > 6.8) { g.font = `700 18px ${SANS}`; g.fillStyle = '#f0c46a'; g.fillText(L('✔ 第一版產出 · 交給 E2E 驗收', "✔ First build out · handed to E2E"), 30, Hh - 32); }
  } else if (screenMode === 'perf') {
    // a Safari Web Inspector timeline taken on an iPhone: image memory and JS allocations by phase; before, it piles up; after, it is collected
    g.fillStyle = '#121a22'; g.fillRect(0, 0, W, Hh); g.textBaseline = 'middle';
    g.font = `700 18px ${MONO}`; g.fillStyle = '#ff9a80'; g.fillText('● Safari Web Inspector · Timeline', 22, 28);
    const fixed = (t % 12) > 6; g.fillStyle = fixed ? '#87d3a8' : '#f0c46a'; g.textAlign = 'right'; g.fillText(fixed ? L('調整後', "After") : L('調整前', "Before"), W - 22, 28); g.textAlign = 'left';
    const gx = 22, gy = 62, gw = W - 44, gh = 150, phases = [L('載入', "Load"), L('進大廳', "Lobby"), L('轉輪', "Spin"), L('停輪', "Stop"), L('再轉', "Respin")];
    g.fillStyle = '#0d141b'; g.fillRect(gx, gy, gw, gh);
    phases.forEach((ph, i) => { const x = gx + i * gw / 5; g.strokeStyle = '#26323c'; g.beginPath(); g.moveTo(x, gy); g.lineTo(x, gy + gh); g.stroke(); g.font = `500 14px ${SANS}`; g.fillStyle = '#6f8290'; g.fillText(ph, x + 8, gy + gh - 12); });
    const prog = Math.min(1, ((t % 6) / 4.5));
    const line = (col, f) => { g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); for (let k = 0; k <= 100 * prog; k++) { const y = gy + gh - 20 - f(k / 100) * (gh - 40); k ? g.lineTo(gx + k / 100 * gw, y) : g.moveTo(gx, y); } g.stroke(); g.lineWidth = 1; };
    const saw = (x) => (x * 5) % 1;
    line('#7fb6e8', fixed ? (x) => 0.25 + Math.min(x * 3, 1) * 0.2 + saw(x) * 0.08 * (x > 0.4) : (x) => 0.2 + x * 0.65 + saw(x) * 0.12 * (x > 0.4));     // image memory
    line('#e8a07f', fixed ? (x) => 0.15 + saw(x) * 0.15 : (x) => 0.1 + x * 0.4 + saw(x) * 0.18);                                                         // JS heap
    g.font = `600 14px ${SANS}`; g.fillStyle = '#7fb6e8'; g.fillText(L('■ 影像記憶體', "■ Image memory"), gx + 10, gy + 16); g.fillStyle = '#e8a07f'; g.fillText(L('■ JS 記憶體', "■ JS memory"), gx + 130, gy + 16);
    g.font = `700 19px ${SANS}`; g.fillStyle = fixed ? '#7ee0a8' : '#f0c46a'; g.fillText(fixed ? L('每輪都有回收，沒有堆積', "Freed every round, no pile-up") : L('每轉一輪就往上疊，沒放掉', "Piles up every spin, never released"), gx, gy + gh + 26);
    g.font = `700 15px ${MONO}`; g.fillStyle = '#9fb3bf'; g.fillText(L('JS Allocations · 占比', "JS Allocations · share"), gx, gy + gh + 58);
    const rows = fixed ? [[L('Spine 動畫實例', "Spine instances"), 0.34], [L('Label 文字貼圖', "Label textures"), 0.22], [L('轉輪符號節點', "Reel symbol nodes"), 0.18]] : [[L('轉輪符號節點', "Reel symbol nodes"), 0.82], [L('Label 文字貼圖', "Label textures"), 0.55], [L('Spine 動畫實例', "Spine instances"), 0.4]];
    rows.forEach(([n, v], i) => { const y = gy + gh + 84 + i * 26; g.font = `500 15px ${SANS}`; g.fillStyle = '#d8cdb8'; g.fillText(n, gx, y); g.fillStyle = i === 0 && !fixed ? '#d9654a' : '#3e9a72'; g.fillRect(gx + 150, y - 8, (gw - 160) * v, 16); });
  } else if (screenMode === 'fps') {
    // a little shooter I play after work: walk the corridor, a target slime pops out, aim, fire, next
    const cx = W / 2, hz = Hh * 0.46, walk = t * 1.4, cyc = 1.9, ph = (t % cyc) / cyc, n = Math.floor(t / cyc);
    const bob = Math.sin(walk * 4) * 3;
    g.fillStyle = '#2b2630'; g.fillRect(0, 0, W, hz + bob);                       // ceiling
    const fl = g.createLinearGradient(0, hz, 0, Hh); fl.addColorStop(0, '#4a3f38'); fl.addColorStop(1, '#7a6250'); g.fillStyle = fl; g.fillRect(0, hz + bob, W, Hh);
    const vw = 70, vh = 46;                                                          // the far end of the corridor
    const wall = (sgn) => {                                                          // side walls in perspective
      g.fillStyle = sgn < 0 ? '#5d5262' : '#544959'; g.beginPath();
      g.moveTo(cx + sgn * W, -40); g.lineTo(cx + sgn * vw, hz - vh + bob); g.lineTo(cx + sgn * vw, hz + vh + bob); g.lineTo(cx + sgn * W, Hh + 140); g.fill();
    };
    wall(-1); wall(1);
    g.fillStyle = '#1c1820'; g.fillRect(cx - vw, hz - vh + bob, vw * 2, vh * 2);
    g.strokeStyle = 'rgba(255,240,210,.14)'; g.lineWidth = 2;
    for (let i = 0; i < 6; i++) {                                                    // ribs sliding past as I walk
      const z = 1 - ((i + walk) % 6) / 6, k = 1 / (0.12 + z * 1.9), hw = Math.min(W, vw * k), hh = Math.min(Hh * 2, vh * k);
      g.strokeRect(cx - hw, hz - hh + bob, hw * 2, hh * 2);
    }
    for (let i = 0; i < 4; i++) {                                                    // ceiling lamps
      const z = 1 - ((i * 1.5 + walk) % 6) / 6, k = 1 / (0.12 + z * 1.9);
      g.fillStyle = `rgba(255,226,160,${Math.min(0.9, 0.2 + k * 0.12)})`; g.beginPath(); g.ellipse(cx, hz - vh * k * 0.92 + bob, 10 * k, 3 * k, 0, 0, 7); g.fill();
    }
    // the target: a round paper slime with a bullseye belly, somewhere down the hall
    const side = [-1, 0.55, -0.35, 1, 0.1][n % 5], tz = 0.12 + 0.18 * ((n * 7) % 3) / 2, tk = 1 / (0.12 + tz * 1.9);
    const tx = cx + side * vw * tk * 0.75, ty = hz + vh * tk * 0.55 + bob, r = 24 * tk;
    const pop = Math.min(1, ph / 0.18), hit = ph > 0.62, fall = hit ? Math.min(1, (ph - 0.62) / 0.2) : 0;
    if (fall < 1) {
      g.save(); g.translate(tx, ty); g.scale(1, pop * (1 - fall)); g.translate(0, -r);
      g.fillStyle = hit ? '#e9dfcb' : '#7fb069'; g.beginPath(); g.ellipse(0, 0, r, r * 1.05, 0, 0, 7); g.fill();
      g.fillStyle = '#e9dfcb'; g.beginPath(); g.arc(0, r * 0.25, r * 0.5, 0, 7); g.fill();
      g.fillStyle = '#d9654a'; g.beginPath(); g.arc(0, r * 0.25, r * 0.3, 0, 7); g.fill();
      g.fillStyle = '#e9dfcb'; g.beginPath(); g.arc(0, r * 0.25, r * 0.12, 0, 7); g.fill();
      g.fillStyle = '#1d1a1e'; g.beginPath(); g.arc(-r * 0.32, -r * 0.35, r * 0.11, 0, 7); g.arc(r * 0.32, -r * 0.35, r * 0.11, 0, 7); g.fill();
      g.restore();
    }
    // the crosshair glides from where it was onto the target, then fires
    const prev = [-1, 0.55, -0.35, 1, 0.1][(n + 4) % 5], aim = Math.min(1, Math.max(0, (ph - 0.15) / 0.4)), e = aim * aim * (3 - 2 * aim);
    const ax = cx + (prev + (side - prev) * e) * vw * tk * 0.75, ay = ty - r * 0.75;
    const fire = ph > 0.6 && ph < 0.66, kick = ph > 0.6 && ph < 0.75 ? (0.75 - ph) / 0.15 : 0;
    g.strokeStyle = fire ? '#ffd27a' : '#f4ecd8'; g.lineWidth = 2.5;
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => { g.beginPath(); g.moveTo(ax + dx * 7, ay + dy * 7); g.lineTo(ax + dx * 17, ay + dy * 17); g.stroke(); });
    g.fillStyle = '#f4ecd8'; g.fillRect(ax - 1.5, ay - 1.5, 3, 3);
    if (hit && fall < 1) { g.fillStyle = '#ffd27a'; g.font = `800 ${Math.round(16 + 8 * (1 - fall))}px ${MONO}`; g.textAlign = 'center'; g.fillText('+100', tx, ty - r * 2.4 - fall * 20); }
    // the gun, bottom right, bobbing as I walk and kicking when it fires
    const gx = W * 0.62 + Math.cos(walk * 2) * 6, gy = Hh - 120 + Math.abs(bob) * 2 + kick * 16;
    g.save(); g.translate(gx, gy); g.scale(1.7, 1.7); g.translate(-gx, -gy);
    if (fire) { g.fillStyle = 'rgba(255,214,120,.9)'; g.beginPath(); g.arc(gx - 6, gy - 14, 26, 0, 7); g.fill(); g.fillStyle = '#fff6d8'; g.beginPath(); g.arc(gx - 6, gy - 14, 12, 0, 7); g.fill(); }
    g.fillStyle = '#3a3438'; g.beginPath(); g.moveTo(gx - 18, gy); g.lineTo(gx + 10, gy - 6); g.lineTo(gx + 96, gy + 70); g.lineTo(gx + 40, gy + 110); g.lineTo(gx - 26, gy + 26); g.fill();
    g.fillStyle = '#5a5054'; g.beginPath(); g.moveTo(gx - 14, gy + 2); g.lineTo(gx + 8, gy - 2); g.lineTo(gx + 40, gy + 30); g.lineTo(gx + 14, gy + 40); g.fill();
    g.fillStyle = '#d9654a'; g.fillRect(gx + 30, gy + 48, 26, 8);
    g.restore();
    // HUD
    const score = n * 100 + (hit ? 100 : 0), ammo = 30 - ((n + (ph > 0.6 ? 1 : 0)) % 30);
    g.textBaseline = 'middle'; g.font = `700 18px ${MONO}`; g.textAlign = 'left';
    g.fillStyle = 'rgba(20,16,18,.55)'; g.fillRect(14, Hh - 46, 150, 32); g.fillRect(W - 164, 14, 150, 32);
    g.fillStyle = '#7fb069'; g.fillText('♥ 100', 26, Hh - 30);
    g.fillStyle = '#f0c46a'; g.textAlign = 'right'; g.fillText(String(score).padStart(5, '0'), W - 26, 30);
    g.fillStyle = 'rgba(20,16,18,.55)'; g.fillRect(14, 14, 120, 32); g.fillStyle = '#e9dfcb'; g.textAlign = 'left'; g.fillText(`${String(ammo).padStart(2, '0')} / 90`, 26, 30);
  } else if (screenMode === 'next') {
    g.fillStyle = '#121a22'; g.fillRect(0, 0, W, Hh); g.textBaseline = 'middle';
    const lines = [L('$ 找出團隊最花時間的事', "$ find what eats the team's time"), L('  ▸ 手動回歸測試 ········ 改一行就重測', "  ▸ Manual regression ···· retest on every change"), L('  ▸ 規格來回確認 ········ 各說各話', "  ▸ Spec back-and-forth ·· everyone means something else"), L('  ▸ 效能問題回報 ········ 上線後才知道', "  ▸ Perf bug reports ····· found after release"), L('  ▸ 新人交接 ············ 靠口耳相傳', "  ▸ Onboarding ··········· word of mouth"), L('$ 一個一個，交給 AI ▍', "$ hand them to AI, one by one ▍")];
    const n = Math.min(lines.length, Math.floor((t % 10) * 1.1) + 1); g.font = `500 21px ${MONO}`;
    lines.slice(0, n).forEach((l, i) => { g.fillStyle = i === 0 || i === 5 ? '#f0c46a' : '#d8cdb8'; g.fillText(l, 26, 48 + i * 62); });
  }
  scrTex.needsUpdate = true;
}

// ================================================================================================================
// MORE OF THE STORY: things that pile up on my desk, and the pieces of each era
// ================================================================================================================
const lives = [];                                  // live canvases on cards: drawn while their card is up
const live = (h, r, w, hp, fn, gain = 1.2) => { const L = liveScreen(h, r, w, hp, gain); lives.push({ h, L, fn }); return L; };

// ---- my desk, ch0: a keyboard and a stack of books ---------------------------------------------------------------
const kbPts = draw((g) => { D.rect(g, -1.15, 0, 2.3, 0.42, 0.08); }, 2.4, 0.5, 'keyboard');
const kbPaint = (P) => {
  P.fill(C.slate);
  P.draw((g) => { g.fillStyle = P2.rgba(C.cream, 0.85); for (let r = 0; r < 3; r++) for (let k = 0; k < 14; k++) g.fillRect(-1.05 + k * 0.152 + (r % 2) * 0.05, 0.06 + r * 0.115, 0.12, 0.08); g.fillStyle = C.coral; g.fillRect(0.93, 0.29, 0.12, 0.08); });
  P.innerShade(C.ink, { alpha: 0.3, blurPx: 4 });
};
const keyboard = onDesk(0, kbPts, kbPaint, 0.5, -1.55, 1.0, { kind: 'keyboard' });
const BOOKS = [[-0.62, 0.0, 1.24, 0.3, C.navy, 'JavaScript'], [-0.5, 0.3, 1.06, 0.26, C.coral, 'CSS'], [-0.56, 0.56, 1.14, 0.28, C.mustard, L('演算法', "Algorithms")], [-0.44, 0.84, 0.92, 0.24, C.green, L('UX 設計', "UX Design")]];
const bookPts = draw((g) => { for (const [x, y, w, h] of BOOKS) D.rect(g, x, y, w, h, 0.03); }, 1.4, 1.2, 'books');
const bookPaint = (P) => {
  P.fill(C.navy);
  P.parts((g, ink) => { for (const [x, y, w, h, c] of BOOKS) { g.fillStyle = ink(c); D.rect(g, x, y, w, h, 0.03); } });
  BOOKS.forEach(([x, y, w, h, c, s]) => txt(P, s, x + w / 2, y + h / 2, 0.13, c === C.mustard ? C.ink : C.cream, { font: SANS, weight: 700 }));
  P.innerShade(C.ink, { alpha: 0.3, blurPx: 4 });
};
onDesk(0, bookPts, bookPaint, 3.55, -0.85, 1.15, { kind: 'books' }, { yaw: -0.2 });

// ---- ch1: the analytics tent card, and the trading back office on its own stand ----------------------------------
const gaPts = draw((g) => { D.rect(g, -0.72, 0, 1.44, 1.0, 0.06); }, 1.5, 1.05, 'ga');
const gaPaint = (P) => {
  P.fill(C.cream);
  P.draw((g) => { [[1.0, C.blue], [0.72, C.blue], [0.46, C.mustard], [0.24, C.coral]].forEach(([w, c], i) => { g.fillStyle = c; g.fillRect(-0.55, 0.62 - i * 0.14, w, 0.1); }); });
  txt(P, 'GA4 · GTM', 0, 0.84, 0.15, C.ink, { font: MONO, weight: 700 });
  txt(P, L('使用者行為漏斗', "User funnel"), 0, 0.1, 0.1, '#5c4a3c', { font: SANS, weight: 700 });
  P.innerShade(C.ink, { alpha: 0.25, blurPx: 4 });
};
onDesk([1, 5], gaPts, gaPaint, 2.35, -1.95, 1.3, { kind: 'ga' }, { yaw: -0.18 });

const standPts = (w, h) => draw((g) => { D.rect(g, -w / 2, 1.6, w, h, 0.12); D.rect(g, -0.13, 0.15, 0.26, 1.6); D.ell(g, 0, 0.12, 0.9, 0.14); }, w + 0.2, h + 1.7, 'stand');
const standPaint = (title) => (P) => {
  P.fill(C.slate);
  P.parts((g, ink) => { g.fillStyle = ink(C.ink); D.rect(g, -0.13, 0.15, 0.26, 1.6); D.ell(g, 0, 0.12, 0.9, 0.14); g.fillStyle = ink(C.slate); D.rect(g, -P.box.w / 2 + 0.1, 1.6, P.box.w - 0.2, P.box.h - 1.7, 0.12); });
  if (title) txt(P, title, 0, 1.78, 0.14, C.cream, { font: SANS, weight: 700 });
  P.innerShade(C.ink, { alpha: 0.3, blurPx: 6 });
};
const BO = { sx: -2.05, sy: 1.95, sw: 4.1, sh: 2.5 };
const backOffice = put([1, 2], H.popup(standPts(4.4, 2.75), standPaint(L('操盤後台 · Vue', "Trading back office · Vue")), { x: 6.4, z: -5.6, yaw: -0.32 }), 0.6, { kind: 'backoffice' });
H.glowing(backOffice.group);
const boRows = MATCHES.map(([a, b]) => ({ name: `${a} vs ${b}`, v: 0.2 + Math.random() * 0.4, lock: 0 }));
live(backOffice, BO, 440, 268, (g, W, Hh, t) => {
  g.fillStyle = '#f3efe6'; g.fillRect(0, 0, W, Hh);
  g.fillStyle = '#34475c'; g.fillRect(0, 0, W, 38); g.font = `700 17px ${SANS}`; g.fillStyle = '#f4ecdc'; g.textBaseline = 'middle'; g.fillText(L('操盤後台 · 即時注量', "Back office · live bets"), 14, 20);
  g.font = `500 13px ${MONO}`; g.textAlign = 'right'; g.fillText(new Date(1700000000000 + t * 1000).toISOString().slice(11, 19), W - 12, 20); g.textAlign = 'left';
  boRows.forEach((r, i) => {
    const y = 64 + i * 52; r.v += (Math.random() - 0.35) * 0.012; if (r.v > 0.92 && !r.lock) r.lock = t; if (r.lock && t - r.lock > 2.4) { r.lock = 0; r.v = 0.3; }
    r.v = Math.max(0.1, Math.min(0.96, r.v));
    g.fillStyle = i % 2 ? '#ebe5d8' : '#f6f2ea'; g.fillRect(8, y - 22, W - 16, 46);
    g.font = `700 14px ${SANS}`; g.fillStyle = '#2e2520'; g.fillText(r.name, 16, y - 6);
    g.fillStyle = '#ddd5c4'; g.fillRect(16, y + 8, 250, 8); g.fillStyle = r.v > 0.8 ? '#d9654a' : r.v > 0.6 ? '#e0ad45' : '#3e9a72'; g.fillRect(16, y + 8, 250 * r.v, 8);
    const on = !r.lock; g.fillStyle = on ? '#3e9a72' : '#d9654a'; g.beginPath(); g.roundRect(W - 112, y - 14, 96, 28, 14); g.fill();
    g.fillStyle = '#fff'; g.font = `700 14px ${SANS}`; g.textAlign = 'center'; g.fillText(on ? L('開盤中', "Open") : L('封盤', "Suspended"), W - 64, y + 1); g.textAlign = 'left';
  });
});

// ---- ch2: the clippings I wrote, and the sharing sessions for other teams -----------------------------------------
const CLIPS = [[-2.35, 2.55, 2.1, 1.55, L('前端效能教學', "Frontend perf tips"), L('第 3 期 · 圖片與快取', "No. 3 · images & cache"), -0.04], [0.05, 2.75, 2.25, 1.45, L('Lighthouse 是什麼', "What is Lighthouse"), L('使用者體驗健檢', "A UX health check"), 0.05], [-2.1, 1.25, 2.0, 1.1, L('埋點規範', "Tracking guide"), L('GTM / GA4 新手篇', "GTM / GA4 basics"), 0.03], [0.3, 1.3, 1.9, 1.2, L('Vue 3 升級心得', "Vue 3 upgrade notes"), L('我們踩過的坑', "Pitfalls we hit"), -0.05]];
const clipPaint = (P) => {
  P.fill(C.cork);
  P.parts((g, ink) => {
    g.fillStyle = ink(C.woodD); D.rect(g, -2.35, 0, 0.22, 1.2); D.rect(g, 2.13, 0, 0.22, 1.2); D.rect(g, -2.6, 0, 0.9, 0.12); D.rect(g, 1.7, 0, 0.9, 0.12); D.rect(g, -2.7, 1.0, 5.4, 3.5, 0.1);
    g.fillStyle = ink(C.cork); D.rect(g, -2.5, 1.2, 5.0, 3.1, 0.05);
  });
  P.parts((g, ink) => { for (const [x, y, w, h] of CLIPS) { g.fillStyle = ink('#efe8d6'); D.rect(g, x, y - 0.05, w, h - 0.1, 0.02); } }, { depth: 0.6 });
  P.draw((g) => { g.fillStyle = P2.rgba(C.ink, 0.25); for (const [x, y, w, h] of CLIPS) for (let k = 0; k < 4; k++) g.fillRect(x + 0.14, y + 0.12 + k * 0.16, w * (0.75 - (k % 2) * 0.15), 0.05); g.fillStyle = C.coral; for (const [x, y, w, h] of CLIPS) { g.beginPath(); g.arc(x + w / 2, y + h - 0.12, 0.07, 0, 7); g.fill(); } });
  for (const [x, y, w, h, t1, t2] of CLIPS) { txt(P, t1, x + 0.14, y + h - 0.38, 0.2, C.ink, { font: SERIF, weight: 900, align: 'left' }); txt(P, t2, x + 0.14, y + h - 0.66, 0.12, '#5c4a3c', { font: SANS, weight: 700, align: 'left' }); }
  P.innerShade(C.ink, { alpha: 0.3, blurPx: 8 });
};
put([2, 2], H.popup(pinPts, clipPaint, { x: 11.5, z: -3.6, yaw: -0.35, scale: 1.1 }), 0.7, { kind: 'clips' });

const projPts = draw((g) => { D.rect(g, -2.75, 4.85, 5.5, 0.22, 0.08); D.rect(g, -2.55, 1.85, 5.1, 3.05); seg(g, 0, 1.9, -1.0, 0, 0.12); seg(g, 0, 1.9, 1.0, 0, 0.12); D.rect(g, -0.08, 1.7, 0.16, 3.2); }, 5.7, 5.2, 'projector');
const projPaint = (P) => {
  P.fill(C.cream);
  P.parts((g, ink) => { g.fillStyle = ink(C.slate); seg(g, 0, 1.9, -1.0, 0, 0.12); seg(g, 0, 1.9, 1.0, 0, 0.12); D.rect(g, -0.08, 1.7, 0.16, 3.2); D.rect(g, -2.75, 4.85, 5.5, 0.22, 0.08); g.fillStyle = ink('#f7f3ea'); D.rect(g, -2.55, 1.85, 5.1, 3.05); });
  P.innerShade(C.ink, { alpha: 0.22, blurPx: 6 });
};
const proj = put([2, 2], H.popup(projPts, projPaint, { x: -13.5, z: -2.6, yaw: 0.42, scale: 1.1 }), 0.65, { kind: 'link', tag: L('Lighthouse 分享', 'Lighthouse talk'), url: LINKS.lighthouse, say: L('分享簡報：Lighthouse 體驗指標 ↗', "Shared deck: Lighthouse UX metrics ↗"), tip: { t: L('Lighthouse 體驗指標分享', "Lighthouse UX metrics talk"), d: L('跨部門分享的簡報：用白話講網頁為什麼會卡、Lighthouse 怎麼看，以及用 GTM、GA4 埋點看使用者在哪一步離開。', "A cross-team talk: why pages feel slow in plain words, how to read Lighthouse, and using GTM and GA4 tracking to see where users drop off."), cta: L('簡報 ↗ 開新分頁', "Deck ↗ new tab") } });
const SLIDES = [
  [L('跨部門分享 · 第 5 場', "Cross-team talk · No. 5"), L('網頁為什麼會「卡」？', "Why do pages feel slow?"), [L('給客服、營運、設計的白話版', "Plain words for support, ops & design")], 'title'],
  [L('Lighthouse 是什麼', "What is Lighthouse"), L('幫網頁做健康檢查', "A health check for web pages"), [L('效能', "Performance"), L('無障礙', "Accessibility"), L('最佳做法', "Best practices"), 'SEO'], 'rings'],
  [L('使用者願意等多久？', "How long will users wait?"), L('每多 1 秒，就有人離開', "Every extra second, someone leaves"), [L('1 秒', "1 s"), L('3 秒', "3 s"), L('5 秒', "5 s")], 'bars'],
  [L('埋點：看懂使用者', "Tracking: understand users"), L('GTM 放點、GA4 看漏斗', "GTM to tag, GA4 for funnels"), [L('進站', "Visit"), L('看賽事', "Browse"), L('下單', "Bet"), L('完成', "Done")], 'funnel'],
];
let slideI = 0, slideT = 0;
live(proj, { sx: -2.45, sy: 1.95, sw: 4.9, sh: 2.85 }, 490, 285, (g, W, Hh, t) => {
  if (t - slideT > 4.5) { slideI = (slideI + 1) % SLIDES.length; slideT = t; }
  const [top, head, items, kind] = SLIDES[slideI];
  g.fillStyle = '#fbf8f1'; g.fillRect(0, 0, W, Hh); g.fillStyle = '#d9654a'; g.fillRect(0, 0, 10, Hh);
  g.textBaseline = 'middle'; g.font = `700 14px ${SANS}`; g.fillStyle = '#a8452f'; g.fillText(top, 30, 30);
  g.font = `900 30px ${SANS}`; g.fillStyle = '#2e2520'; g.fillText(head, 30, 72);
  if (kind === 'title') { g.font = `500 18px ${SANS}`; g.fillStyle = '#5c4a3c'; g.fillText(items[0], 30, 120); g.font = `900 70px ${SANS}`; g.fillStyle = 'rgba(217,101,74,.18)'; g.fillText('UX', W - 150, Hh - 70); }
  if (kind === 'rings') items.forEach((s, i) => { const cx = 80 + i * 112, cy = 170, v = [92, 88, 96, 100][i]; g.lineWidth = 9; g.strokeStyle = '#e6e1d4'; g.beginPath(); g.arc(cx, cy, 36, 0, 7); g.stroke(); g.strokeStyle = '#3e9a72'; g.beginPath(); g.arc(cx, cy, 36, -1.57, -1.57 + v / 100 * 6.283); g.stroke(); g.font = `700 20px ${MONO}`; g.fillStyle = '#2b6f52'; g.textAlign = 'center'; g.fillText(v, cx, cy + 1); g.font = `700 13px ${SANS}`; g.fillStyle = '#5c4a3c'; g.fillText(s, cx, cy + 56); g.textAlign = 'left'; });
  if (kind === 'bars') items.forEach((s, i) => { const y = 130 + i * 44, w = [80, 210, 330][i]; g.fillStyle = ['#3e9a72', '#e0ad45', '#d9654a'][i]; g.fillRect(90, y - 12, w * Math.min(1, (t - slideT) * 1.5), 24); g.font = `700 15px ${MONO}`; g.fillStyle = '#2e2520'; g.fillText(s, 30, y); });
  if (kind === 'funnel') items.forEach((s, i) => { const y = 122 + i * 38, w = 380 - i * 80; g.fillStyle = ['#5f7fa6', '#5f7fa6', '#e0ad45', '#3e9a72'][i]; g.fillRect((W - w) / 2, y - 14, w, 28); g.font = `700 14px ${SANS}`; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(s, W / 2, y); g.textAlign = 'left'; });
  g.font = `500 12px ${MONO}`; g.fillStyle = '#9a8f80'; g.textAlign = 'right'; g.fillText(`${slideI + 1} / ${SLIDES.length}`, W - 14, Hh - 14); g.textAlign = 'left';
});
// a few colleagues from other teams, listening
[[-11.2, 0.4, 2], [-12.9, 1.4, 1], [-14.8, 1.9, 3]].forEach(([x, z, k], i) => put([2, 2], H.popup(personPts, null, { x, z, yaw: 0.25, materials: people[k], scale: 0.85 }), 0.8 + i * 0.08, { kind: 'person', say: [L('原來圖片要壓縮！', "So images should be compressed!"), L('這個我們客服也看得懂', "Even our support team gets this"), L('埋點報表我來追', "I'll follow the tracking report")][i] }));

// ---- ch4: the brand site (front and back end) and the bot scheduler for the fish servers ------------------------
const sitePts = draw((g) => { D.rect(g, -3.3, 1.3, 6.6, 4.3, 0.1); seg(g, -2.3, 0, -1.9, 1.5, 0.18); seg(g, 2.3, 0, 1.9, 1.5, 0.18); D.rect(g, -3.4, 1.15, 6.8, 0.22, 0.05); }, 7.0, 5.7, 'site');
const sitePaint = (P) => {
  P.fill('#fbf8f1');
  P.parts((g, ink) => { g.fillStyle = ink(C.woodD); seg(g, -2.3, 0, -1.9, 1.5, 0.18); seg(g, 2.3, 0, 1.9, 1.5, 0.18); D.rect(g, -3.4, 1.15, 6.8, 0.22, 0.05); g.fillStyle = ink('#fbf8f1'); D.rect(g, -3.3, 1.3, 6.6, 4.3, 0.1); });
  P.draw((g) => {
    g.fillStyle = '#e6e0d3'; g.fillRect(-3.2, 5.12, 6.4, 0.38); for (const [i, c] of [[0, '#d9654a'], [1, '#e0ad45'], [2, '#3e9a72']]) { g.fillStyle = c; g.beginPath(); g.arc(-3.0 + i * 0.2, 5.31, 0.06, 0, 7); g.fill(); }
    g.fillStyle = '#fff'; g.fillRect(-2.3, 5.2, 3.6, 0.22);
    const bg = g.createLinearGradient(-3.2, 0, 3.2, 0); bg.addColorStop(0, '#7a2a24'); bg.addColorStop(1, '#d9654a'); g.fillStyle = bg; g.fillRect(-3.2, 3.85, 6.4, 1.2);
    const tiles = [['#34475c', '7'], ['#1d5d82', '🐟'], ['#3e9a72', '♠'], ['#8a4fa8', '★'], ['#e0ad45', '◆'], ['#a8452f', '🎲']];
    tiles.forEach(([c], i) => { g.fillStyle = c; g.fillRect(-3.05 + (i % 3) * 2.05, 2.55 - Math.floor(i / 3) * 0.95 + 0.4, 1.9, 0.8); });
  });
  txt(P, 'https://www.·········.com', -2.2, 5.31, 0.12, '#7a7064', { font: MONO, weight: 500, align: 'left' });
  txt(P, L('週年慶 · 新遊戲上線', "Anniversary · new games live"), -2.9, 4.55, 0.32, '#fff3c4', { font: SANS, weight: 900, align: 'left' });
  txt(P, L('前台、會員、後台都自己寫', "Front site, members, back office — all mine"), -2.9, 4.12, 0.15, '#f4ecdc', { font: SANS, weight: 700, align: 'left' });
  [L('拉霸', "Slots"), L('捕魚', "Fishing"), L('棋牌', "Cards"), L('新遊戲', "New"), L('活動', "Events"), L('小遊戲', "Minigames")].forEach((s, i) => txt(P, s, -2.1 + (i % 3) * 2.05, 3.35 - Math.floor(i / 3) * 0.95, 0.2, '#fff', { font: SANS, weight: 900 }));
  txt(P, L('遊戲平台 · Vue 3 + Go', "Game platform · Vue 3 + Go"), -3.1, 1.55, 0.16, C.ink, { font: SANS, weight: 700, align: 'left' });
  P.innerShade(C.ink, { alpha: 0.25, blurPx: 8 });
};
put([4, 4], H.popup(sitePts, sitePaint, { x: 0.5, z: -18.2, yaw: 0.0, scale: 1.25 }), 0.55, { kind: 'site' });

const sched = put([4, 4], H.popup(rackPts, rackPaint('bot · cron'), { x: -9.2, z: -14.8, yaw: 0.25, scale: 1.15 }), 0.7, { kind: 'sched' });
H.glowing(sched.group);
const ROOMS = Array.from({ length: 6 }, (_, i) => ({ seats: [Math.random() < 0.6 ? 'P' : '', '', Math.random() < 0.3 ? 'P' : '', ''], flash: -9 }));
let schedT = 0, schedRow = -1;
live(sched, { sx: -1.1, sy: 0.55, sw: 2.2, sh: 5.05 }, 220, 505, (g, W, Hh, t) => {
  if (t - schedT > 0.5) {
    schedT = t; schedRow = (schedRow + 1) % (ROOMS.length + 2);
    const r = ROOMS[schedRow];
    if (r) {
      const players = r.seats.filter((s) => s === 'P').length;
      if (players && r.seats.includes('')) { r.seats[r.seats.indexOf('')] = 'B'; r.flash = t; }
      else if (!players && r.seats.includes('B')) { r.seats[r.seats.indexOf('B')] = ''; r.flash = t; }
    } else { const q = ROOMS[Math.floor(Math.random() * 6)], k = Math.floor(Math.random() * 4); q.seats[k] = q.seats[k] === 'P' ? '' : q.seats[k] === '' ? 'P' : q.seats[k]; }
  }
  g.fillStyle = '#121a22'; g.fillRect(0, 0, W, Hh);
  g.textBaseline = 'middle'; g.font = `700 15px ${MONO}`; g.fillStyle = '#f0c46a'; g.fillText('fish-server', 12, 22); g.font = `500 12px ${SANS}`; g.fillStyle = '#9fb3bf'; g.fillText(L('有玩家才派機器人', "Bots only join when players do"), 12, 44);
  ROOMS.forEach((r, i) => {
    const y = 84 + i * 66, act = i === schedRow;
    g.fillStyle = act ? '#22384a' : '#18242f'; g.fillRect(8, y - 26, W - 16, 56);
    g.font = `700 12px ${MONO}`; g.fillStyle = '#9fb3bf'; g.fillText(`${L('房', 'Room')} 0${i + 1}`, 14, y - 12);
    r.seats.forEach((s, k) => {
      const x = 30 + k * 46, yy = y + 10, f = Math.max(0, 1 - (t - r.flash) / 0.6);
      g.fillStyle = s === 'P' ? '#e0ad45' : s === 'B' ? '#86d4c0' : '#2a3a48'; g.beginPath(); g.arc(x, yy, 14 + (s === 'B' ? f * 4 : 0), 0, 7); g.fill();
      g.fillStyle = '#121a22'; g.font = `900 12px ${MONO}`; g.textAlign = 'center'; g.fillText(s === 'P' ? L('人', "P") : s === 'B' ? 'AI' : '', x, yy + 1); g.textAlign = 'left';
    });
  });
  g.font = `500 11px ${MONO}`; g.fillStyle = '#6f8796'; g.fillText(L('● 玩家  ● 機器人', "● Player  ● Bot"), 12, Hh - 16);
}, 1.25);

// ---- ch5: tuning on real devices (PC + iPhone screen recordings), and 3D characters made with AI ----------------
const tripodPts = draw((g) => { seg(g, 0, 0.75, -0.42, 0, 0.07); seg(g, 0, 0.75, 0.42, 0, 0.07); D.rect(g, -0.05, 0.6, 0.1, 0.45); D.rect(g, -0.32, 0.95, 0.64, 1.15, 0.08); }, 1.0, 2.2, 'tripod');
const tripodPaint = (P) => {
  P.fill(C.slate);
  P.parts((g, ink) => { g.fillStyle = ink(C.ink); seg(g, 0, 0.75, -0.42, 0, 0.07); seg(g, 0, 0.75, 0.42, 0, 0.07); D.rect(g, -0.05, 0.6, 0.1, 0.45); g.fillStyle = ink('#22262e'); D.rect(g, -0.32, 0.95, 0.64, 1.15, 0.08); g.fillStyle = ink('#1d5d82', 'print'); D.rect(g, -0.26, 1.03, 0.52, 0.99, 0.04); });
  P.draw((g) => { g.fillStyle = '#e0ad45'; for (let k = 0; k < 3; k++) g.fillRect(-0.18 + k * 0.13, 1.4, 0.1, 0.1); g.fillStyle = '#ff5a4a'; g.beginPath(); g.arc(-0.14, 1.9, 0.045, 0, 7); g.fill(); });
  P.glow((g) => { g.beginPath(); g.arc(-0.14, 1.9, 0.06, 0, 7); g.fill(); });
  txt(P, 'REC', 0.06, 1.9, 0.07, '#ff9a80', { font: MONO, weight: 700 });
  P.innerShade(C.ink, { alpha: 0.3, blurPx: 4 });
};
const tripod = onDesk([5, 5], tripodPts, tripodPaint, 1.85, -1.05, 0.6, { kind: 'iphone' }, { yaw: 0.25 });
H.glowing(tripod.group);

// the pipeline whiteboard: one goblin thief, three times: AI model -> rigged -> animated
const GOB = { skin: '#8cbf3f', skinD: '#6f9a2e', hat: '#2f3138', hatL: '#4a4d55', mask: '#1f2024', eye: '#f1e3b8', shirt: '#f2efe8', stripe: '#2f3138', pants: '#3a3d45', sack: '#93603a', sackD: '#6b4224', shoe: '#f2efe8', red: '#c8423a', clay: '#c4beb2', clayD: '#a19b8f', wire: '#4f73a0', wireF: '#d8e1ec', bone: '#e39a2e' };
function goblin(g, ox, oy, s, mode, walk = false) {
  const col = (c) => (mode === 'clay' ? ([GOB.hat, GOB.hatL, GOB.mask, GOB.pants, GOB.stripe].includes(c) ? GOB.clayD : GOB.clay) : mode === 'wire' ? GOB.wireF : c);
  const ink = mode === 'wire' ? GOB.wire : mode === 'clay' ? '#8a8478' : C.ink;
  g.save(); g.translate(ox, oy); g.scale(s, s);
  const part = (path, c) => { g.beginPath(); path(); g.fillStyle = col(c); g.fill(); if (ink) { g.strokeStyle = ink; g.lineWidth = mode === 'wire' ? 0.035 : 0.03; g.lineJoin = 'round'; g.stroke(); } };
  const limb = (x0, y0, x1, y1, w, c) => part(() => { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L * w / 2, ny = dx / L * w / 2; g.moveTo(x0 + nx, y0 + ny); g.lineTo(x1 + nx, y1 + ny); g.lineTo(x1 - nx, y1 - ny); g.lineTo(x0 - nx, y0 - ny); g.closePath(); }, c);
  const J = walk ? { fK: [0.3, 0.38], fA: [0.42, 0.1], bK: [-0.12, 0.36], bA: [-0.36, 0.14], el: [0.42, 1.0], hd: [0.62, 1.2] }
                 : { fK: [0.14, 0.38], fA: [0.16, 0.1], bK: [-0.12, 0.38], bA: [-0.14, 0.1], el: [0.36, 0.95], hd: [0.5, 0.72] };
  const shoe = ([x, y]) => { part(() => g.ellipse(x + 0.07, y - 0.02, 0.17, 0.08, 0, 0, 7), GOB.shoe); if (mode === 'color') { g.fillStyle = GOB.red; D.ell(g, x - 0.04, y - 0.02, 0.06, 0.06); } };
  limb(-0.1, 0.66, ...J.bK, 0.17, GOB.pants); limb(...J.bK, ...J.bA, 0.16, GOB.pants); shoe(J.bA);
  part(() => g.ellipse(-0.42, 1.0, 0.3, 0.36, 0.2, 0, 7), GOB.sack);
  part(() => { g.moveTo(-0.38, 1.33); g.lineTo(-0.52, 1.5); g.lineTo(-0.28, 1.47); g.closePath(); }, GOB.sackD);
  part(() => g.roundRect(-0.25, 0.58, 0.5, 0.7, 0.14), GOB.shirt);
  if (mode === 'color') { g.fillStyle = GOB.stripe; for (const y of [0.7, 0.88, 1.06]) g.fillRect(-0.24, y, 0.48, 0.08); }
  limb(0.1, 0.66, ...J.fK, 0.17, GOB.pants); limb(...J.fK, ...J.fA, 0.16, GOB.pants); shoe(J.fA);
  part(() => { g.moveTo(-0.38, 1.78); g.lineTo(-0.84, 2.02); g.lineTo(-0.46, 1.56); g.closePath(); }, GOB.skin);
  part(() => g.ellipse(0.05, 1.74, 0.5, 0.44, 0, 0, 7), GOB.skin);
  part(() => { g.moveTo(-0.46, 1.86); g.bezierCurveTo(-0.5, 2.5, 0.58, 2.5, 0.54, 1.86); g.closePath(); }, GOB.hat);
  part(() => g.roundRect(-0.52, 1.8, 1.1, 0.2, 0.08), GOB.hatL);
  part(() => g.roundRect(-0.04, 1.55, 0.6, 0.2, 0.1), GOB.mask);
  if (mode !== 'wire') { g.fillStyle = mode === 'clay' ? '#e2ddd3' : GOB.eye; D.ell(g, 0.14, 1.65, 0.07, 0.05); D.ell(g, 0.38, 1.65, 0.07, 0.05); }
  limb(0.14, 1.15, ...J.el, 0.13, GOB.skin); limb(...J.el, ...J.hd, 0.12, GOB.skin); part(() => g.arc(...J.hd, 0.08, 0, 7), GOB.skinD);
  if (mode === 'wire') {   // a few mesh lines over the head and the body
    g.strokeStyle = P2.rgba(GOB.wire, 0.55); g.lineWidth = 0.02;
    g.save(); g.beginPath(); g.ellipse(0.05, 1.74, 0.5, 0.44, 0, 0, 7); g.roundRect(-0.25, 0.58, 0.5, 0.7, 0.14); g.ellipse(-0.42, 1.0, 0.3, 0.36, 0.2, 0, 7); g.clip();
    g.beginPath(); for (let k = -6; k <= 6; k++) { g.moveTo(k * 0.16 - 1, 0.4); g.lineTo(k * 0.16 + 1, 2.4); g.moveTo(k * 0.16 + 1, 0.4); g.lineTo(k * 0.16 - 1, 2.4); } g.stroke(); g.restore();
  }
  if (mode === 'clay') {   // the rig on top: spine, neck, an arm, two legs
    const bones = [[[0, 0.66], [0, 1.2]], [[0, 1.2], [0.05, 1.95]], [[0.14, 1.15], J.el], [J.el, J.hd], [[0.1, 0.66], J.fK], [J.fK, J.fA], [[-0.1, 0.66], J.bK], [J.bK, J.bA]];
    g.strokeStyle = GOB.bone; g.lineWidth = 0.06; g.lineCap = 'round'; g.beginPath(); for (const [a, b] of bones) { g.moveTo(...a); g.lineTo(...b); } g.stroke();
    for (const [a, b] of bones) for (const p of [a, b]) { g.fillStyle = '#fff'; D.ell(g, p[0], p[1], 0.05, 0.05); g.lineWidth = 0.025; g.beginPath(); g.arc(p[0], p[1], 0.05, 0, 7); g.stroke(); }
  }
  g.restore();
}
const pipePts = draw((g) => { D.rect(g, -4.5, 1.6, 9.0, 5.0, 0.08); D.rect(g, -3.9, 0, 0.18, 1.8); D.rect(g, 3.72, 0, 0.18, 1.8); D.rect(g, -4.3, 0, 1.0, 0.12); D.rect(g, 3.3, 0, 1.0, 0.12); }, 9.2, 6.8, 'pipeBoard');
const pipePaint = (P) => {
  P.fill(C.board);
  P.parts((g, ink) => { g.fillStyle = ink(C.slateL); D.rect(g, -3.9, 0, 0.18, 1.8); D.rect(g, 3.72, 0, 0.18, 1.8); D.rect(g, -4.3, 0, 1.0, 0.12); D.rect(g, 3.3, 0, 1.0, 0.12); D.rect(g, -4.5, 1.6, 9.0, 5.0, 0.08); g.fillStyle = ink(C.board); D.rect(g, -4.32, 1.78, 8.64, 4.64, 0.04); });
  txt(P, 'AI 3D model workflow', 0, 6.02, 0.4, C.ink, { font: MONO, weight: 700 });
  P.draw((g) => {
    for (const x of [-2.9, 0, 2.9]) { g.fillStyle = P2.rgba(C.ink, 0.12); D.ell(g, x, 2.72, 0.75, 0.1); }
    g.strokeStyle = P2.rgba('#cf4840', 0.7); g.lineWidth = 0.03; g.beginPath(); g.moveTo(-1.0, 2.72); g.lineTo(1.0, 2.72); g.stroke();   // Blender's floor axes
    g.strokeStyle = P2.rgba('#50a046', 0.7); g.beginPath(); g.moveTo(-0.3, 2.45); g.lineTo(0.3, 3.0); g.stroke();
    goblin(g, -2.95, 2.75, 1.15, 'wire'); goblin(g, -0.05, 2.75, 1.15, 'clay'); goblin(g, 2.8, 2.75, 1.15, 'color', true);
    g.strokeStyle = C.ink; g.lineWidth = 0.07; g.lineCap = 'round'; g.lineJoin = 'round';   // marker arrows
    for (const x of [-1.62, 1.28]) { g.beginPath(); g.moveTo(x, 4.0); g.lineTo(x + 0.42, 4.0); g.moveTo(x + 0.26, 4.16); g.lineTo(x + 0.42, 4.0); g.lineTo(x + 0.26, 3.84); g.stroke(); }
    // a strip of keyframes under the walker, the playhead on one of them
    g.strokeStyle = P2.rgba(C.ink, 0.45); g.lineWidth = 0.03; g.beginPath(); g.moveTo(1.9, 2.2); g.lineTo(3.9, 2.2); g.stroke();
    [1.95, 2.45, 2.95, 3.45, 3.85].forEach((x, i) => { g.save(); g.translate(x, 2.2); g.rotate(Math.PI / 4); g.fillStyle = i === 2 ? C.mustard : '#f4efe2'; g.fillRect(-0.07, -0.07, 0.14, 0.14); g.strokeStyle = C.ink; g.lineWidth = 0.025; g.strokeRect(-0.07, -0.07, 0.14, 0.14); g.restore(); });
    g.strokeStyle = C.coral; g.lineWidth = 0.04; g.beginPath(); g.moveTo(2.95, 1.98); g.lineTo(2.95, 2.42); g.stroke();
  });
  P.innerShade(C.ink, { alpha: 0.25, blurPx: 8 });
};
put([5, 5], H.popup(pipePts, pipePaint, { x: -4.8, z: -8.6, yaw: 0.15 }), 0.7, { kind: 'pipe', reel: 'model3d', tag: L('3D 角色流程', '3D character pipeline') });

// ---- ch7: E2E where an agent looks at every screenshot, and a UX sketch on the desk -----------------------------
const e2eBoard = put([7, 7], H.popup(standPts(4.6, 3.0), standPaint(L('E2E · 依規格自動生成案例', "E2E · cases generated from spec")), { x: 1.6, z: -9.6, yaw: -0.05, scale: 1.05 }), 0.55, { kind: 'e2e' });
H.glowing(e2eBoard.group);
const SPECS = [[5, 3], [6, 4], [3, 3], [5, 4], [5, 3], [6, 5]];
live(e2eBoard, { sx: -2.18, sy: 1.95, sw: 4.36, sh: 2.75 }, 460, 290, (g, W, Hh, t) => {
  g.fillStyle = '#121a22'; g.fillRect(0, 0, W, Hh);
  const cyc = t % 9, at = Math.floor(cyc / 1.3);
  g.textBaseline = 'middle'; g.font = `700 13px ${MONO}`; g.fillStyle = '#87d3a8'; g.fillText(EN ? `▸ spec → ${SPECS.length} cases → agent checks screenshots` : `▸ 規格 → 生成 ${SPECS.length} 個案例 → agent 截圖檢查`, 12, 18);
  SPECS.forEach(([c, r], i) => {
    const x = 14 + (i % 3) * 148, y = 40 + Math.floor(i / 3) * 122, w = 136, h = 108;
    g.fillStyle = '#7a2a24'; g.fillRect(x, y, w, h);
    const bad = i === 4, cw = (w - 16) / c, ch = (h - 30) / r;
    for (let a = 0; a < c; a++) for (let b = 0; b < r; b++) { g.fillStyle = '#f6efe0'; g.fillRect(x + 8 + a * cw + (bad && b === 1 && a === 2 ? 7 : 1), y + 8 + b * ch + 1, cw - 2, ch - 2); }
    g.font = `500 10px ${MONO}`; g.fillStyle = '#f4ecdc'; g.fillText(`${c}×${r}`, x + 8, y + h - 10);
    if (i < at) { g.fillStyle = bad ? 'rgba(217,101,74,.92)' : 'rgba(62,154,114,.92)'; g.beginPath(); g.arc(x + w - 18, y + h - 16, 13, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = `900 15px ${SANS}`; g.textAlign = 'center'; g.fillText(bad ? '✕' : '✓', x + w - 18, y + h - 15); g.textAlign = 'left'; if (bad) { g.font = `700 11px ${SANS}`; g.fillStyle = '#ffd7cc'; g.fillText(L('符號錯位', "Misaligned symbol"), x + 40, y + h - 10); } }
    if (i === at) { const k = (cyc % 1.3) / 1.3; g.strokeStyle = '#f0c46a'; g.lineWidth = 3; g.strokeRect(x - 2, y - 2, w + 4, h + 4); if (k < 0.2) { g.fillStyle = `rgba(255,255,255,${0.7 - k * 3.5})`; g.fillRect(x, y, w, h); } }
  });
});
const uxPts = draw((g) => { D.rect(g, -0.75, 0, 1.5, 1.15, 0.05); }, 1.6, 1.2, 'ux');
const uxPaint = (P) => {
  P.fill('#fbf8f1');
  P.draw((g) => { g.strokeStyle = P2.rgba(C.navy, 0.8); g.lineWidth = 0.025; g.strokeRect(-0.6, 0.72, 1.2, 0.26); g.strokeRect(-0.6, 0.18, 0.55, 0.46); g.strokeRect(0.05, 0.42, 0.55, 0.22); g.fillStyle = C.coral; g.fillRect(0.05, 0.18, 0.55, 0.16); g.strokeStyle = C.coral; g.beginPath(); g.moveTo(-0.1, 0.05); g.quadraticCurveTo(0.2, -0.02, 0.32, 0.16); g.stroke(); });
  txt(P, 'UI/UX', -0.32, 0.86, 0.12, C.navy, { font: MONO, weight: 700 });
  P.innerShade(C.ink, { alpha: 0.25, blurPx: 4 });
};
onDesk(7, uxPts, uxPaint, -0.75, -0.55, 1.0, { kind: 'ux' }, { yaw: 0.15 });
// the agents I wire into the team's flow, on the desk while I consult
const AI_TOOLS = [[-2.0, -2.5, 0.12, C.coral, 'Claude', 'Claude Code', L('規格先寫好，再讓它動手', "Write the spec first, then let it act")], [-1.3, -1.7, -0.1, C.slate, 'Codex', 'CLI · Agent', L('平行開幾條任務', "Run tasks in parallel")], [2.35, -1.95, -0.18, C.navy, 'Cursor', 'IDE', L('邊寫邊改，最順手', "Edit as I write, smoothest")]];
for (const [x, z, yaw, bg, label, sub, line] of AI_TOOLS) onDesk([7, 7], notePts, notePaint(bg, '#f4ecdc', label, sub, 0.34), x, z, 1.4 + x * 0.05, { kind: 'aitool', say: line }, { yaw });

// ---- ch8: next: team pain points, each one flips over to what AI does about it ---------------------------------
const painPts = draw((g) => { D.rect(g, -1.7, 1.2, 3.4, 2.1, 0.1); D.rect(g, -0.1, 0, 0.2, 1.3); D.ell(g, 0, 0.05, 0.6, 0.1); }, 3.6, 3.4, 'pain');
const painPaint = (bg, fg, tag, line1, line2) => (P) => {
  P.fill(bg);
  P.parts((g, ink) => { g.fillStyle = ink(C.slate); D.rect(g, -0.1, 0, 0.2, 1.3); D.ell(g, 0, 0.05, 0.6, 0.1); g.fillStyle = ink(bg); D.rect(g, -1.7, 1.2, 3.4, 2.1, 0.1); });
  const tw = EN ? 1.5 : 1.0;   // English labels run longer
  P.parts((g, ink) => { g.fillStyle = ink(fg); D.rect(g, -1.5, 2.72, tw, 0.36, 0.05); }, { depth: 0.6 });
  txt(P, tag, -1.5 + tw / 2, 2.9, EN ? 0.15 : 0.17, bg, { font: SANS, weight: 900 });
  txt(P, line1, -1.5, 2.25, EN ? 0.21 : 0.26, fg, { font: SANS, weight: 900, align: 'left' });
  txt(P, line2, -1.5, 1.72, 0.17, P2.rgba(fg, 0.8), { font: SANS, weight: 700, align: 'left' });
  P.innerShade(C.ink, { alpha: 0.28, blurPx: 6 });
};
const PAINS = [
  [-10.6, -4.2, 0.55, L('改一行，全部重測', "One change, retest all"), L('回歸測試都靠人手', "Regression testing by hand"), L('Agent 依規格跑 E2E', "Agents run the E2E"), L('截圖判斷畫面對不對', "Screenshots judge the screen")],
  [-6.4, -9.4, 0.3, L('規格來回對不齊', "Specs never line up"), L('企劃、美術、RD 各說各話', "Design, art, RD all differ"), L('規格就是 context', "The spec is the context"), L('用自然語言直接生成', "Generate from plain language")],
  [6.6, -9.4, -0.3, L('效能上線才發現', "Perf found too late"), L('玩家先卡，我們才知道', "Players stall before we know"), L('每次提交自動測效能', "Perf on every commit"), L('slot-page-perf 給分數', "slot-page-perf scores it")],
  [10.8, -4.2, -0.55, L('經驗只在某人腦中', "Know-how in one head"), L('人一走，知識就斷了', "They leave, knowledge goes"), L('封裝成團隊工作庫', "A team skill library"), L('agent 也讀得懂', "Agents can read it too")],
];
const painPairs = PAINS.map(([x, z, yaw, a, b, c, d], i) => {
  const prob = put([8, 8], H.popup(painPts, painPaint('#f4e3da', C.coralD, L('痛點', "Pain point"), a, b), { x, z, yaw, scale: 1.15 }), 0.4 + i * 0.12, { kind: 'pain', i });
  const sol = put([99, 99], H.popup(painPts, painPaint('#e3efe6', C.greenD, L('AI 落地', "AI in practice"), c, d), { x, z, yaw, scale: 1.15 }), 0, { kind: 'cure', i, say: c });
  return { prob, sol };
});
const signPts = draw((g) => { D.rect(g, -0.1, 0, 0.2, 3.2); D.poly(g, [[-0.2, 2.4], [1.9, 2.4], [2.35, 2.75], [1.9, 3.1], [-0.2, 3.1]]); D.poly(g, [[0.2, 1.5], [-1.9, 1.5], [-2.35, 1.85], [-1.9, 2.2], [0.2, 2.2]]); }, 4.8, 3.3, 'sign');
const signPaint = (P) => {
  P.fill(C.wood);
  P.parts((g, ink) => { g.fillStyle = ink(C.woodD); D.rect(g, -0.1, 0, 0.2, 3.2); g.fillStyle = ink(C.mustard); D.poly(g, [[-0.2, 2.4], [1.9, 2.4], [2.35, 2.75], [1.9, 3.1], [-0.2, 3.1]]); g.fillStyle = ink(C.cream); D.poly(g, [[0.2, 1.5], [-1.9, 1.5], [-2.35, 1.85], [-1.9, 2.2], [0.2, 2.2]]); });
  txt(P, L('下一站 · AI 落地', "Next stop · AI in practice"), 1.0, 2.75, 0.2, C.ink, { font: SANS, weight: 900 });
  txt(P, L('團隊開發流程', "Team dev workflow"), -1.0, 1.85, 0.18, C.ink, { font: SANS, weight: 700 });
  P.innerShade(C.ink, { alpha: 0.3, blurPx: 5 });
};
put([8, 8], H.popup(signPts, signPaint, { x: -4.4, z: 1.9, yaw: 0.2 }), 0.3, { kind: 'sign' });

// ================================================================================================================
// CHAPTER 6 (PERSONAL): side projects, at my desk at home: two screens, a camera, books, figures on a shelf
// ================================================================================================================
// my desk stays; the work things on it sit this chapter out (put() gave every piece across it skip = PERSONAL)
for (const q of pieces) if ([desk, me, chair, monitor, lamp, mug, bigPlant, keyboard].includes(q.h)) q.skip = -1;
const onDeskAt = (ch, pts, paint, x, z, delay, info, o = {}) => putAt(ch, ch, H.popup(pts, paint, { parent: deck, x, z, yaw: o.yaw ?? 0, order: 0, ...o }), delay, info);

// the second screen, angled in on the left, like at home: stock-backtest's nightly run
const monitor2 = onDeskAt(PERSONAL, monPts, monPaint, -2.75, -2.55, 0.8, { kind: 'monitor2' }, { yaw: 0.42, scale: 0.84 });
const EQUITY = Array.from({ length: 60 }, (_, i) => 0.28 + i * 0.0085 + Math.sin(i * 0.7) * 0.05 + Math.sin(i * 0.23) * 0.07);
live(monitor2, MON, 720, 428, (g, W, Hh, t) => {
  g.fillStyle = '#121a22'; g.fillRect(0, 0, W, Hh); g.textBaseline = 'middle';
  g.fillStyle = '#1b2631'; g.fillRect(0, 0, W, 50); g.font = `700 22px ${MONO}`; g.fillStyle = '#e9dfcb'; g.fillText('stock-backtest', 22, 26);
  g.font = `500 17px ${SANS}`; g.fillStyle = '#87d3a8'; g.textAlign = 'right'; g.fillText(L('● 每晚 22:00 自動更新', "● Updates nightly at 22:00"), W - 22, 26); g.textAlign = 'left';
  const gx = 30, gy = 80, gw = W - 60, gh = 200, k = Math.min(1, (t % 9) / 5), m = Math.max(2, Math.floor(EQUITY.length * k));
  g.strokeStyle = '#26323c'; g.lineWidth = 1; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(gx, gy + i * gh / 4); g.lineTo(gx + gw, gy + i * gh / 4); g.stroke(); }
  g.strokeStyle = '#4c5d6b'; g.setLineDash([6, 6]); g.beginPath(); g.moveTo(gx, gy + gh * 0.72); g.lineTo(gx + gw, gy + gh * 0.5); g.stroke(); g.setLineDash([]);
  g.strokeStyle = '#f0c46a'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i < m; i++) { const x = gx + i / (EQUITY.length - 1) * gw, y = gy + gh - EQUITY[i] * gh; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.lineWidth = 1;
  g.font = `500 15px ${SANS}`; g.fillStyle = '#f0c46a'; g.fillText(L('■ 選股策略', "■ Strategy"), gx, gy + gh + 26); g.fillStyle = '#7f9aa8'; g.fillText(L('┄ 大盤', "┄ TAIEX"), gx + 120, gy + gh + 26);
  if (k >= 1) {   // the nightly push, sliding in once the curve is drawn
    const e = Math.min(1, ((t % 9) - 5) * 2), y = Hh - 70 + (1 - e) * 80;
    g.fillStyle = '#22313d'; g.beginPath(); g.roundRect(W - 360, y, 330, 54, 10); g.fill();
    g.font = `700 16px ${SANS}`; g.fillStyle = '#87c7e8'; g.fillText(L('Telegram · 今晚的回測', "Telegram · tonight's backtest"), W - 344, y + 18);
    g.font = `500 15px ${SANS}`; g.fillStyle = '#e9dfcb'; g.fillText(L('3 檔符合條件，明早開盤前看', "3 stocks match; check before open"), W - 344, y + 38);
  }
});

// a camera on the desk: weekends out with it
const camPts = draw((g) => { D.rect(g, -0.75, 0, 1.5, 0.95, 0.12); D.rect(g, -0.3, 0.85, 0.6, 0.28, 0.06); D.rect(g, 0.38, 0.9, 0.26, 0.12, 0.03); }, 1.6, 1.2, 'camera');
const camPaint = (P) => {
  P.fill(C.slate);
  P.parts((g, ink) => {
    g.fillStyle = ink(C.slate); D.rect(g, -0.75, 0, 1.5, 0.95, 0.12); D.rect(g, -0.3, 0.85, 0.6, 0.28, 0.06);
    g.fillStyle = ink(C.coral); D.rect(g, 0.38, 0.9, 0.26, 0.12, 0.03);
    g.fillStyle = ink('#2a2e38'); D.rect(g, -0.75, 0.12, 0.32, 0.7, 0.08);
  });
  P.parts((g, ink) => { g.fillStyle = ink('#22262e'); D.ell(g, 0.05, 0.46, 0.38, 0.38); g.fillStyle = ink('#3b5f86'); D.ell(g, 0.05, 0.46, 0.24, 0.24); }, { depth: 0.6 });
  P.draw((g) => { g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.arc(-0.03, 0.55, 0.06, 0, 7); g.fill(); g.fillStyle = C.mustard; g.fillRect(0.5, 0.72, 0.14, 0.08); });
  P.innerShade(C.ink, { alpha: 0.3, blurPx: 4 });
};
onDeskAt(PERSONAL, camPts, camPaint, 3.15, -0.95, 1.1, { kind: 'camera' }, { yaw: -0.3 });

// a toy dinosaur on the desk: an original round green one on a little stand (just a prop, no story)
const dinoShape = (g) => {
  D.rect(g, -0.62, 0, 1.24, 0.14, 0.05);                                              // stand
  D.ell(g, -0.05, 0.62, 0.42, 0.34);                                                  // body
  D.poly(g, [[-0.36, 0.5], [-0.78, 0.22], [-0.86, 0.16], [-0.72, 0.3], [-0.3, 0.76]]);     // tail
  D.ell(g, 0.3, 0.98, 0.17, 0.26);                                                    // neck
  D.ell(g, 0.42, 1.2, 0.27, 0.19);                                                    // head
  D.rect(g, -0.26, 0.1, 0.18, 0.32, 0.06); D.rect(g, 0.06, 0.1, 0.18, 0.32, 0.06);        // legs
};
const dinoPts = draw((g) => { dinoShape(g); for (const [x, y, r] of [[-0.42, 0.78, 0.09], [-0.22, 0.93, 0.11], [0.02, 0.98, 0.1], [0.2, 1.18, 0.08]]) D.ell(g, x, y, r, r); }, 1.8, 1.5, 'dino');
const dinoPaint = (P) => {
  P.fill('#6fa55e');
  P.parts((g, ink) => {
    g.fillStyle = ink('#c9a46a'); D.rect(g, -0.62, 0, 1.24, 0.14, 0.05);
    g.fillStyle = ink('#f0c46a'); for (const [x, y, r] of [[-0.42, 0.78, 0.09], [-0.22, 0.93, 0.11], [0.02, 0.98, 0.1], [0.2, 1.18, 0.08]]) D.ell(g, x, y, r, r);   // round back bumps
    g.fillStyle = ink('#6fa55e'); dinoShape(g);
  });
  P.parts((g, ink) => { g.fillStyle = ink('#e9dfa8'); D.ell(g, 0.02, 0.55, 0.24, 0.2); D.ell(g, 0.5, 1.12, 0.16, 0.07); }, { depth: 0.4 });   // belly, jaw
  P.draw((g) => {
    g.fillStyle = '#1d1a1e'; g.beginPath(); g.arc(0.5, 1.27, 0.045, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(0.51, 1.285, 0.015, 0, 7); g.fill();
    g.fillStyle = '#e88a7a'; g.beginPath(); g.arc(0.38, 1.14, 0.04, 0, 7); g.fill();    // a blush, it's a toy
  });
  P.innerShade(C.ink, { alpha: 0.28, blurPx: 4 });
};
onDeskAt(PERSONAL, dinoPts, dinoPaint, -3.3, -1.05, 1.2, { kind: 'dino' }, { yaw: 0.3, scale: 1.2 });

// dumbbells on the floor beside the desk
const BELLS = [[-0.55, 0.0], [0.45, 0.0]];   // two dumbbells lying side by side, seen end-on: plate, bar, plate
const bellShape = (g, x, y) => { D.rect(g, x - 0.42, y, 0.22, 0.62, 0.07); D.rect(g, x + 0.2, y, 0.22, 0.62, 0.07); D.rect(g, x - 0.48, y + 0.08, 0.08, 0.46, 0.03); D.rect(g, x + 0.4, y + 0.08, 0.08, 0.46, 0.03); D.rect(g, x - 0.22, y + 0.25, 0.44, 0.12, 0.04); };
const bellPts = draw((g) => { for (const [x, y] of BELLS) bellShape(g, x, y); }, 2.2, 0.8, 'dumbbells');
const bellPaint = (P) => {
  P.fill('#3a3438');
  P.parts((g, ink) => { for (const [x, y] of BELLS) { g.fillStyle = ink('#3a3438'); bellShape(g, x, y); g.fillStyle = ink('#9a948e'); D.rect(g, x - 0.22, y + 0.25, 0.44, 0.12, 0.04); } });
  P.draw((g) => { g.fillStyle = C.coral; for (const [x, y] of BELLS) { g.fillRect(x - 0.38, y + 0.27, 0.14, 0.08); g.fillRect(x + 0.24, y + 0.27, 0.14, 0.08); } });
  P.innerShade(C.ink, { alpha: 0.3, blurPx: 4 });
};
putAt(PERSONAL, PERSONAL, H.popup(bellPts, bellPaint, { x: 5.0, z: 1.3, yaw: -0.15, scale: 1.5 }), 0.85, { kind: 'dumbbells' });

// a bookshelf beside the desk: three shelves of spines, a couple leaning
const shelfPts = draw((g) => { D.rect(g, -1.7, 0, 3.4, 5.3, 0.06); }, 3.5, 5.4, 'shelf');
const SPINE = [C.navy, C.coral, C.mustard, C.green, C.blue, '#8a6fb8', C.sage, C.coralD, '#f1d6cf', C.slateL];
const shelfPaint = (P) => {
  woodPrint(C.woodD)(P);
  P.parts((g, ink) => { g.fillStyle = ink('#5e3c24'); for (const y of [0.35, 2.0, 3.65]) D.rect(g, -1.45, y, 2.9, 1.5, 0.02); }, { depth: 0.5 });
  P.parts((g, ink) => {
    const r = P2.rng(21);
    [0.35, 2.0, 3.65].forEach((y0, row) => {
      let x = -1.4, k = row * 3;
      while (x < 1.3) {
        const w = 0.16 + r() * 0.14, h = 0.95 + r() * 0.42; if (x + w > 1.4) break;
        const lean = row === 1 && x > 0.6 && x < 0.95;
        g.fillStyle = ink(SPINE[k++ % SPINE.length]);
        if (lean) { g.save(); g.translate(x, y0); g.rotate(-0.28); D.rect(g, 0, 0, w, h, 0.02); g.restore(); x += w + 0.3; }
        else { D.rect(g, x, y0, w, h, 0.02); x += w + 0.015; }
        if (row === 2 && x > 0.3 && x < 0.6) x += 0.55;   // room for a small plant on the top shelf
      }
    });
  }, { depth: 0.75 });
  P.draw((g) => { const r = P2.rng(4); for (const y0 of [0.35, 2.0, 3.65]) for (let x = -1.36; x < 1.3; x += 0.21) { g.fillStyle = 'rgba(244,236,220,.5)'; g.fillRect(x, y0 + 0.3 + r() * 0.4, 0.09, 0.04); } });
  P.parts((g, ink) => { g.fillStyle = ink(C.pot); D.rect(g, 0.38, 3.65, 0.4, 0.38, 0.05); g.fillStyle = ink(C.sage); D.ell(g, 0.58, 4.22, 0.3, 0.26); }, { depth: 0.9 });
  P.innerShade(C.ink, { alpha: 0.32, blurPx: 8 });
};
putAt(PERSONAL, PERSONAL, H.popup(shelfPts, shelfPaint, { x: -7.8, z: -5.4, yaw: 0.42 }), 0.5, { kind: 'shelf' });

// prints from photo walks, pinned on a cork board behind the desk
const PRINTS = [[-2.25, 2.4, 1.45, 1.1, 'hill', -0.05], [-0.6, 2.6, 1.3, 1.25, 'sea', 0.04], [0.85, 2.35, 1.4, 1.05, 'city', -0.03], [-1.6, 1.25, 1.15, 0.95, 'flower', 0.06], [0.15, 1.25, 1.35, 0.95, 'street', -0.04]];
const photoPaint = (P) => {
  P.fill(C.cork);
  P.parts((g, ink) => {
    g.fillStyle = ink(C.woodD); D.rect(g, -2.35, 0, 0.22, 1.2); D.rect(g, 2.13, 0, 0.22, 1.2); D.rect(g, -2.6, 0, 0.9, 0.12); D.rect(g, 1.7, 0, 0.9, 0.12); D.rect(g, -2.7, 1.0, 5.4, 3.5, 0.1);
    g.fillStyle = ink(C.cork); D.rect(g, -2.5, 1.2, 5.0, 3.1, 0.05);
  });
  P.marks('dot', { color: P2.shade(C.cork, -0.35), alpha: 0.5, size: 0.06, region: { x0: -2.5, x1: 2.5, y0: 1.2, y1: 4.3 } });
  P.parts((g, ink) => { for (const [x, y, w, h, , r] of PRINTS) { g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(r); g.fillStyle = ink('#fbf8f1'); D.rect(g, -w / 2, -h / 2, w, h, 0.02); g.restore(); } }, { depth: 0.6 });
  P.draw((g) => {
    for (const [x, y, w, h, kind, r] of PRINTS) {
      g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(r); const iw = w - 0.16, ih = h - 0.26, ix = -iw / 2, iy = -h / 2 + 0.2;
      g.beginPath(); g.rect(ix, iy, iw, ih); g.clip();
      const sky = { hill: ['#f3c98b', '#e88a5a'], sea: ['#bfe0ec', '#7fb6d6'], city: ['#2b3350', '#4d4a78'], flower: ['#dfe9c9', '#b9d39a'], street: ['#e9dcc6', '#cdbb9c'] }[kind];
      const gr = g.createLinearGradient(0, iy + ih, 0, iy); gr.addColorStop(0, sky[1]); gr.addColorStop(1, sky[0]); g.fillStyle = gr; g.fillRect(ix, iy, iw, ih);
      if (kind === 'hill') { g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(ix + iw * 0.7, iy + ih * 0.62, 0.13, 0, 7); g.fill(); g.fillStyle = '#6f7d5a'; g.beginPath(); g.moveTo(ix, iy); g.lineTo(ix + iw * 0.35, iy + ih * 0.6); g.lineTo(ix + iw * 0.6, iy + ih * 0.25); g.lineTo(ix + iw, iy + ih * 0.5); g.lineTo(ix + iw, iy); g.fill(); }
      if (kind === 'sea') { g.fillStyle = '#3f7fa8'; g.fillRect(ix, iy, iw, ih * 0.42); g.fillStyle = '#e9d9b0'; g.fillRect(ix, iy, iw, ih * 0.14); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 0.02; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(ix + 0.1 + k * 0.3, iy + ih * 0.3); g.lineTo(ix + 0.25 + k * 0.3, iy + ih * 0.3); g.stroke(); } }
      if (kind === 'city') { for (let k = 0; k < 7; k++) { const bw = iw / 7, bh = ih * (0.3 + ((k * 37) % 5) * 0.1); g.fillStyle = '#1b2033'; g.fillRect(ix + k * bw, iy, bw - 0.02, bh); g.fillStyle = '#f0c46a'; for (let j = 0; j < 3; j++) g.fillRect(ix + k * bw + 0.04, iy + 0.08 + j * 0.12, 0.04, 0.04); } }
      if (kind === 'flower') { g.fillStyle = '#5f8a4c'; g.fillRect(ix + iw * 0.48, iy, 0.04, ih * 0.5); g.fillStyle = C.coral; for (let k = 0; k < 6; k++) { g.beginPath(); g.ellipse(ix + iw * 0.5 + Math.cos(k) * 0.12, iy + ih * 0.6 + Math.sin(k) * 0.12, 0.09, 0.06, k, 0, 7); g.fill(); } g.fillStyle = C.mustard; g.beginPath(); g.arc(ix + iw * 0.5, iy + ih * 0.6, 0.06, 0, 7); g.fill(); }
      if (kind === 'street') { g.fillStyle = '#9a8f80'; g.beginPath(); g.moveTo(ix + iw * 0.3, iy); g.lineTo(ix + iw * 0.48, iy + ih * 0.55); g.lineTo(ix + iw * 0.52, iy + ih * 0.55); g.lineTo(ix + iw * 0.7, iy); g.fill(); g.fillStyle = '#b7643f'; g.fillRect(ix + 0.05, iy, iw * 0.25, ih * 0.75); g.fillStyle = '#5f7fa6'; g.fillRect(ix + iw * 0.75, iy, iw * 0.25, ih * 0.65); }
      g.restore();
    }
    g.fillStyle = C.coral; for (const [x, y, w, h] of PRINTS) { g.beginPath(); g.arc(x + w / 2, y + h - 0.08, 0.06, 0, 7); g.fill(); }
  });
  P.innerShade(C.ink, { alpha: 0.3, blurPx: 8 });
};
if (!PHONE) putAt(PERSONAL, PERSONAL, H.popup(pinPts, photoPaint, { x: -3.6, z: -8.6, yaw: 0.16, scale: 1.05 }), 0.6, { kind: 'photos' });   // on a phone the traffic-report board stands here instead

// a display cabinet of figures and models (my own little cast, none of them anyone's character)
const cabPts = draw((g) => { D.rect(g, -1.6, 0, 3.2, 5.0, 0.1); }, 3.3, 5.1, 'cabinet');
const cabPaint = (P) => {
  P.fill(C.slate);
  P.parts((g, ink) => { g.fillStyle = ink(C.slate); D.rect(g, -1.6, 0, 3.2, 5.0, 0.1); g.fillStyle = ink('#dfe7ea'); D.rect(g, -1.38, 0.3, 2.76, 4.45, 0.04); });
  P.draw((g) => { g.fillStyle = '#b7c4ca'; for (const y of [0.3, 1.8, 3.3]) g.fillRect(-1.38, y, 2.76, 0.08); });
  P.parts((g, ink) => {
    const fig = (x, y, kind) => {
      g.fillStyle = ink(C.ink); D.rect(g, x - 0.28, y, 0.56, 0.1, 0.03);   // stand
      if (kind === 'robot') { g.fillStyle = ink(C.coral); D.rect(g, x - 0.18, y + 0.1, 0.36, 0.5, 0.06); g.fillStyle = ink(C.cream); D.rect(g, x - 0.2, y + 0.62, 0.4, 0.32, 0.08); g.fillStyle = ink(C.mustard); D.ell(g, x, y + 1.02, 0.04, 0.04); }
      if (kind === 'knight') { g.fillStyle = ink(C.slateL); D.rect(g, x - 0.17, y + 0.1, 0.34, 0.55, 0.08); D.ell(g, x, y + 0.82, 0.18, 0.2); g.fillStyle = ink(C.coral); D.rect(g, x - 0.03, y + 0.98, 0.06, 0.18); g.fillStyle = ink('#c9ccd1'); D.rect(g, x + 0.22, y + 0.1, 0.05, 0.85, 0.02); }
      if (kind === 'astro') { g.fillStyle = ink('#f4f1ea'); D.rect(g, x - 0.2, y + 0.1, 0.4, 0.5, 0.1); D.ell(g, x, y + 0.82, 0.24, 0.24); g.fillStyle = ink('#34475c'); D.ell(g, x + 0.03, y + 0.84, 0.15, 0.12); }
      if (kind === 'dino') { g.fillStyle = ink(C.green); D.ell(g, x - 0.05, y + 0.42, 0.3, 0.24); D.ell(g, x + 0.22, y + 0.78, 0.16, 0.14); D.rect(g, x + 0.12, y + 0.48, 0.12, 0.3); g.fillStyle = ink(C.greenD); D.poly(g, [[x - 0.32, y + 0.38], [x - 0.6, y + 0.2], [x - 0.3, y + 0.28]]); }
      if (kind === 'mecha') { g.fillStyle = ink(C.blue); D.rect(g, x - 0.22, y + 0.1, 0.44, 0.62, 0.05); g.fillStyle = ink(C.cream); D.rect(g, x - 0.15, y + 0.74, 0.3, 0.26, 0.05); g.fillStyle = ink(C.mustard); D.rect(g, x - 0.3, y + 0.5, 0.1, 0.24, 0.02); D.rect(g, x + 0.2, y + 0.5, 0.1, 0.24, 0.02); }
      if (kind === 'cat') { g.fillStyle = ink(C.mustard); D.ell(g, x, y + 0.38, 0.26, 0.26); D.ell(g, x, y + 0.78, 0.2, 0.18); D.poly(g, [[x - 0.18, y + 0.86], [x - 0.14, y + 1.04], [x - 0.04, y + 0.92]]); D.poly(g, [[x + 0.18, y + 0.86], [x + 0.14, y + 1.04], [x + 0.04, y + 0.92]]); }
    };
    fig(-0.85, 3.38, 'robot'); fig(0.0, 3.38, 'astro'); fig(0.85, 3.38, 'knight');
    fig(-0.8, 1.88, 'dino'); fig(0.1, 1.88, 'mecha'); fig(0.85, 1.88, 'cat');
    g.fillStyle = ink(C.mustardD); D.rect(g, -1.0, 0.38, 2.0, 0.9, 0.04);   // a model kit, still boxed
  }, { depth: 0.7 });
  P.draw((g) => { g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(-1.3, 4.7); g.lineTo(-0.9, 4.7); g.lineTo(-1.3, 3.9); g.fill(); g.beginPath(); g.moveTo(0.6, 0.35); g.lineTo(1.0, 0.35); g.lineTo(1.35, 1.0); g.lineTo(1.35, 1.6); g.fill(); });
  txt(P, 'MODEL KIT', 0, 0.9, 0.17, C.cream, { font: MONO, weight: 700 });
  txt(P, '1/144', 0, 0.6, 0.12, C.cream, { font: MONO, weight: 500 });
  P.innerShade(C.ink, { alpha: 0.3, blurPx: 7 });
};
putAt(PERSONAL, PERSONAL, H.popup(cabPts, cabPaint, { x: 3.4, z: -8.4, yaw: -0.12 }), 0.7, { kind: 'figures' });

// traffic-report: a private side project. Video in, a report pack out: the sharpest frames of the plate, the time, an address
const trafficPaint = (P) => {
  P.fill('#fbf8f1');
  P.parts((g, ink) => { g.fillStyle = ink(C.woodD); seg(g, -2.6, 0, -2.1, 1.5, 0.2); seg(g, 2.6, 0, 2.1, 1.5, 0.2); D.rect(g, -3.8, 1.15, 7.6, 0.24, 0.05); g.fillStyle = ink('#fbf8f1'); D.rect(g, -3.7, 1.3, 7.4, 5.6, 0.1); });
  txt(P, 'traffic-report', -3.35, 6.45, 0.4, C.ink, { font: MONO, weight: 700, align: 'left' });
  txt(P, 'private', 3.35, 6.45, 0.17, '#7a6450', { font: MONO, weight: 700, align: 'right' });
  txt(P, L('行車影片 → 關鍵影格、時間、地址 · 個人專案', "Dashcam video → key frames, time, address · side project"), -3.35, 6.05, 0.17, '#5f6368', { font: SANS, weight: 500, align: 'left' });
  P.draw((g) => {
    // the pipeline as a row of chips
    const steps = [[L('影片', "Video"), C.slate], [L('抽幀', "Frames"), C.blue], ['OCR', C.blue], [L('投票', "Vote"), C.blue], [L('證據圖', "Evidence"), C.coral], [L('地址', "Address"), C.green]];
    steps.forEach(([, c], i) => { const x = -3.35 + i * 1.14; g.fillStyle = c; g.beginPath(); g.roundRect(x, 5.18, 0.96, 0.44, 0.08); g.fill(); if (i < steps.length - 1) { g.fillStyle = '#9a8f80'; g.beginPath(); g.moveTo(x + 1.0, 5.4); g.lineTo(x + 1.1, 5.47); g.lineTo(x + 1.1, 5.33); g.fill(); } });
    // an evidence frame: a car from behind, its plate boxed in red, the zoomed inset in the corner
    const fx = -3.35, fy = 1.6, fw = 1.95, fh = 3.35;
    g.fillStyle = '#cfd8dc'; g.fillRect(fx, fy, fw, fh); g.fillStyle = '#e9e4d8'; g.fillRect(fx, fy + fh * 0.62, fw, fh * 0.38);
    g.fillStyle = '#8e9aa3'; g.fillRect(fx, fy, fw, fh * 0.34);
    g.fillStyle = '#26303a'; g.beginPath(); g.roundRect(fx + 0.25, fy + 0.35, 1.45, 1.1, 0.18); g.fill();
    g.fillStyle = '#3d4a57'; g.beginPath(); g.roundRect(fx + 0.42, fy + 1.15, 1.1, 0.55, 0.12); g.fill();
    g.fillStyle = '#c8423a'; g.fillRect(fx + 0.27, fy + 0.95, 0.22, 0.2); g.fillRect(fx + 1.46, fy + 0.95, 0.22, 0.2);
    const px = fx + 0.72, py = fy + 0.72; g.fillStyle = '#eef2f4'; g.fillRect(px, py, 0.5, 0.2);
    g.fillStyle = '#9aa6ae'; for (let k = 0; k < 6; k++) g.fillRect(px + 0.04 + k * 0.075, py + 0.05, 0.05, 0.1);   // pixelated plate
    g.strokeStyle = '#e5484d'; g.lineWidth = 0.035; g.strokeRect(px - 0.04, py - 0.04, 0.58, 0.28);
    const ix = fx + 0.95, iy = fy + 2.55; g.fillStyle = '#eef2f4'; g.fillRect(ix, iy, 0.9, 0.6);
    g.fillStyle = '#9aa6ae'; for (let k = 0; k < 6; k++) g.fillRect(ix + 0.08 + k * 0.13, iy + 0.2, 0.1, 0.3);
    g.strokeRect(ix, iy, 0.9, 0.6);
    g.beginPath(); g.moveTo(px + 0.25, py + 0.24); g.lineTo(ix + 0.3, iy); g.stroke();
    // the report card beside it
    const rx = -1.1, ry = 1.6, rw = 4.45, rh = 3.35;
    g.fillStyle = '#ffffff'; g.strokeStyle = '#e3e1db'; g.lineWidth = 0.025; g.beginPath(); g.roundRect(rx, ry, rw, rh, 0.08); g.fill(); g.stroke();
  });
  [L('影片', "Video"), L('抽幀', "Frames"), 'OCR', L('投票', "Vote"), L('證據圖', "Evidence"), L('地址', "Address")].forEach((s, i) => txt(P, s, -3.35 + i * 1.14 + 0.48, 5.4, 0.15, C.cream, { font: SANS, weight: 700 }));
  txt(P, 'report.json', -0.9, 4.65, 0.2, C.ink, { font: MONO, weight: 700, align: 'left' });
  [[L('時間', "Time"), L('畫面時間戳 OCR', "On-screen timestamp OCR")], [L('車牌', "Plate"), L('多幀逐字投票', "Per-char vote across frames")], [L('證據', "Evidence"), L('最清楚的 3 格', "Clearest 3 frames")], [L('地點', "Place"), L('市政北二路與河南路三段口', "Shizheng N. 2nd Rd & Henan Rd Sec. 3")]].forEach(([k, v], i) => {
    txt(P, k, -0.9, 4.15 - i * 0.6, 0.15, '#9a8b78', { font: SANS, weight: 700, align: 'left' });
    txt(P, v, -0.25, 4.15 - i * 0.6, 0.17, '#22252b', { font: SANS, weight: 700, align: 'left' });
  });
  txt(P, 'Google Geocoding · Places API', -0.9, 1.8, 0.13, C.blueD, { font: MONO, weight: 700, align: 'left' });
  P.innerShade(C.ink, { alpha: 0.22, blurPx: 8 });
};
putAt(PERSONAL, PERSONAL, H.popup(boardPts, trafficPaint, PHONE ? { x: -3.4, z: -9.4, yaw: 0.12, scale: 0.85 } : { x: -12.4, z: -8.4, yaw: 0.34, scale: 1.0 }), 0.45, { kind: 'trafficboard', reel: 'traffic', tag: 'traffic-report' });   // a phone's narrow frame: it takes the photo board's place behind the desk

// ---- the slot machine: a 5×4 ways game. Wins pop, tiles cascade down, and each cascade bumps the multiplier --------
const SW_ = 300, SH_ = 450;
const slotScr = liveScreen(slot, SLOT, SW_, SH_, 1.25);
slotScr.mesh.userData.pick = { kind: 'slot', h: slot }; picks.push(slotScr.mesh);
const SYM = [
  { g: 'A', c: '#c8452d', pay: 1 }, { g: 'K', c: '#3a64a8', pay: 1 }, { g: 'Q', c: '#2b8a5e', pay: 1 }, { g: 'J', c: '#8a4fa8', pay: 1 },
  { g: '◆', c: '#1f9aa0', pay: 2 }, { g: '♣', c: '#34475c', pay: 2 }, { g: '★', c: '#e0ad45', pay: 4 }, { g: '♥', c: '#d9654a', pay: 3 },
];
const WILD = 99, MULTS = [1, 2, 3, 5], COLS = 5, ROWS = 4;
const GX = 8, GY = 70, CW = (SW_ - 16) / COLS, CH = 76;
const newTile = (c, y) => ({ s: c >= 1 && c <= 3 && Math.random() < 0.06 ? WILD : Math.floor(Math.random() * SYM.length), y, vy: 0, win: false });
const grid = Array.from({ length: COLS }, (_, c) => Array.from({ length: ROWS }, (_, r) => newTile(c, r)));
let spins = 0, sPhase = 'idle', sT = 0, sClock = 0, multI = 0, chainWin = 0, credit = 2000, bet = 2, lastWin = 0, winT = -9, sPops = [];
function spin() {
  if (sPhase !== 'idle') return;
  spins++; multI = 0; chainWin = 0; credit -= bet; lastWin = 0;
  grid.forEach((col, c) => col.forEach((t, r) => { Object.assign(t, newTile(c, r - ROWS - 0.6 - c * 0.7)); }));
  if (spins % 3 === 0) { const s = 6; for (const c of [0, 1, 2]) grid[c][1 + (c % 2)].s = s; }   // every third spin is a guaranteed chain
  sPhase = 'drop'; sT = sClock;
}
function evalWays() {
  let won = 0;
  for (let s = 0; s < SYM.length; s++) {
    const hits = []; let ways = 1, n = 0;
    for (let c = 0; c < COLS; c++) {
      const rows = grid[c].map((t, r) => (t.s === s || t.s === WILD ? r : -1)).filter((r) => r >= 0);
      if (!rows.length) break; n++; ways *= rows.length; hits.push(...rows.map((r) => [c, r]));
    }
    if (n >= 3) { won += SYM[s].pay * ways * (n - 2) * bet * MULTS[multI]; for (const [c, r] of hits) grid[c][r].win = true; }
  }
  return won;
}
function stepSlot(dt) {
  sClock += dt;
  if (sPhase === 'drop') {
    let settled = true;
    for (const col of grid) col.forEach((t, r) => {
      if (t.y < r || t.vy !== 0) { settled = false; t.vy += 42 * dt; t.y += t.vy * dt; if (t.y >= r) { t.y = r; t.vy = t.vy > 3 ? -t.vy * 0.22 : 0; } }
    });
    if (settled && sClock - sT > 0.25) {
      const w = evalWays();
      if (w > 0) { chainWin += w; sPops.push({ v: w, m: MULTS[multI], t: sClock }); sPhase = 'show'; sT = sClock; }
      else { sPhase = 'idle'; credit += chainWin; lastWin = chainWin; if (chainWin >= bet * 20 || multI >= 3) winT = sClock; }
    }
  } else if (sPhase === 'show' && sClock - sT > 0.75) { sPhase = 'pop'; sT = sClock; }
  else if (sPhase === 'pop' && sClock - sT > 0.3) {
    grid.forEach((col, c) => {
      const keep = col.filter((t) => !t.win), k = ROWS - keep.length;
      const fresh = Array.from({ length: k }, (_, i) => newTile(c, i - k - 0.4));
      const next = [...fresh, ...keep]; next.forEach((t) => (t.vy = t.vy || 0)); grid[c] = next;
    });
    multI = Math.min(3, multI + 1); sPhase = 'drop'; sT = sClock;
  }
  sPops = sPops.filter((p) => sClock - p.t < 1.2);
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function drawTile(g, t, x, y, w, h, k) {
  g.save(); g.translate(x + w / 2, y + h / 2); g.scale(k, k); g.translate(-w / 2, -h / 2);
  const wild = t.s === WILD;
  g.fillStyle = wild ? '#b9822a' : '#cfc4ae'; rr(g, 0, 3, w, h - 3, 7); g.fill();          // tile edge
  const fg = g.createLinearGradient(0, 0, 0, h); if (wild) { fg.addColorStop(0, '#ffe7a0'); fg.addColorStop(1, '#e2a336'); } else { fg.addColorStop(0, '#fffaf0'); fg.addColorStop(1, '#eee4d0'); }
  g.fillStyle = fg; rr(g, 0, 0, w, h - 5, 7); g.fill();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (wild) { g.fillStyle = '#8a2a20'; g.font = `900 15px ${SANS}`; g.fillText('WILD', w / 2, h / 2 - 3); }
  else { const s = SYM[t.s]; g.fillStyle = s.c; g.font = `900 ${s.g.length > 1 || /[A-Z]/.test(s.g) ? 34 : 38}px ${SANS}`; g.fillText(s.g, w / 2, h / 2 - 2); }
  g.restore();
}
function drawSlot(t) {
  const g = slotScr.g;
  const bg = g.createLinearGradient(0, 0, 0, SH_); bg.addColorStop(0, '#7a2a24'); bg.addColorStop(0.5, '#a83c2c'); bg.addColorStop(1, '#6e2420'); g.fillStyle = bg; g.fillRect(0, 0, SW_, SH_);
  // multiplier ladder
  g.fillStyle = 'rgba(20,8,6,.35)'; g.fillRect(0, 0, SW_, 62);
  g.fillStyle = '#f0c46a'; g.font = `700 11px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(L('1024 WAYS · 連消倍數', "1024 WAYS · cascade multiplier"), SW_ / 2, 13);
  MULTS.forEach((m, i) => {
    const on = i === multI && sPhase !== 'idle' || (sPhase === 'idle' && i === 0), x = 38 + i * 75, y = 41;
    if (on) { g.fillStyle = 'rgba(255,215,122,.25)'; rr(g, x - 30, y - 16, 60, 32, 16); g.fill(); }
    g.fillStyle = on ? '#ffd77a' : 'rgba(244,236,220,.45)'; g.font = `900 italic ${on ? 26 : 20}px ${SANS}`; g.fillText(`×${m}`, x, y + 1);
  });
  // grid
  g.fillStyle = 'rgba(20,8,6,.3)'; rr(g, GX - 4, GY - 4, SW_ - 8, CH * ROWS + 8, 10); g.fill();
  g.save(); g.beginPath(); g.rect(GX - 4, GY - 2, SW_ - 8, CH * ROWS + 4); g.clip();
  grid.forEach((col, c) => col.forEach((tile) => {
    let k = 1; if (tile.win && sPhase === 'pop') k = Math.max(0.01, 1 - (sClock - sT) / 0.3);
    const x = GX + c * CW + 2, y = GY + tile.y * CH + 2;
    drawTile(g, tile, x, y, CW - 4, CH - 4, k);
    if (tile.win && sPhase === 'show') { g.strokeStyle = `rgba(255,215,122,${0.6 + 0.4 * Math.sin(t * 20)})`; g.lineWidth = 4; rr(g, x, y, CW - 4, CH - 6, 8); g.stroke(); }
  }));
  g.restore();
  for (const p of sPops) {
    const e = (sClock - p.t) / 1.2; g.globalAlpha = Math.min(1, (1 - e) * 3);
    g.font = `900 30px ${SANS}`; g.textAlign = 'center'; g.strokeStyle = '#4a1510'; g.lineWidth = 6; g.fillStyle = '#ffd77a';
    const txt_ = `+${p.v}` + (p.m > 1 ? ` ×${p.m}` : ''); g.strokeText(txt_, SW_ / 2, GY + CH * 2 - e * 30); g.fillText(txt_, SW_ / 2, GY + CH * 2 - e * 30); g.globalAlpha = 1;
  }
  // bottom bar: credit · spin · win
  const by = GY + CH * ROWS + 10;
  g.fillStyle = 'rgba(20,8,6,.45)'; g.fillRect(0, by, SW_, SH_ - by);
  g.font = `700 12px ${MONO}`; g.textAlign = 'left'; g.fillStyle = 'rgba(244,236,220,.6)'; g.fillText(L('餘額', "Balance"), 12, by + 16); g.fillText(L('贏分', "Win"), SW_ - 86, by + 16);
  g.font = `700 15px ${MONO}`; g.fillStyle = '#f4ecdc'; g.fillText(credit.toLocaleString(), 12, by + 36);
  g.fillStyle = '#ffd77a'; g.fillText((sPhase === 'idle' ? lastWin : chainWin).toLocaleString(), SW_ - 86, by + 36);
  const cx = SW_ / 2, cy = by + 30, spinning = sPhase !== 'idle';
  g.fillStyle = '#2b8a5e'; g.beginPath(); g.arc(cx, cy, 24, 0, 7); g.fill(); g.strokeStyle = '#ffd77a'; g.lineWidth = 3; g.stroke();
  g.save(); g.translate(cx, cy); g.rotate(spinning ? t * 9 : 0); g.strokeStyle = '#f4ecdc'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 11, 0.3, 5.2); g.stroke();
  g.fillStyle = '#f4ecdc'; g.beginPath(); g.moveTo(11 * Math.cos(5.2) + 6, 11 * Math.sin(5.2) - 1); g.lineTo(11 * Math.cos(5.2) - 3, 11 * Math.sin(5.2) - 7); g.lineTo(11 * Math.cos(5.2) - 2, 11 * Math.sin(5.2) + 5); g.fill(); g.restore();
  if (sClock > winT && sClock < winT + 2.2) {
    const k = sClock - winT; g.fillStyle = `rgba(40,10,6,${0.6 * Math.min(1, k * 4)})`; g.fillRect(0, 0, SW_, SH_);
    g.fillStyle = '#ffd77a'; g.strokeStyle = '#4a1510'; g.lineWidth = 8; g.font = `900 ${48 + 5 * Math.sin(k * 14)}px ${SANS}`; g.textAlign = 'center';
    g.strokeText('BIG WIN', SW_ / 2, SH_ / 2 - 14); g.fillText('BIG WIN', SW_ / 2, SH_ / 2 - 14);
    g.font = `900 28px ${MONO}`; g.strokeText(lastWin.toLocaleString(), SW_ / 2, SH_ / 2 + 34); g.fillText(lastWin.toLocaleString(), SW_ / 2, SH_ / 2 + 34);
  }
  g.textAlign = 'left'; slotScr.tex.needsUpdate = true;
}

// ---- the fishing table: a 4-seat arcade shooter. Fish swim in from the sides; you hold one cannon, Go bots hold three ----
const FW = 744, FH = 360;
const fishScr = liveScreen(fish, FISH, FW, FH, 1.2);
fishScr.mesh.userData.pick = { kind: 'fishscreen', h: fish }; picks.push(fishScr.mesh);
const SEATS = [
  { x: FW * 0.27, y: FH, up: true, col: '#f0c46a', name: L('你', "You"), credit: 5000, bet: 1 },
  { x: FW * 0.73, y: FH, up: true, col: '#86d4c0', name: 'BOT·1', credit: 7320, bet: 2 },
  { x: FW * 0.27, y: 0, up: false, col: '#f1a6b8', name: 'BOT·2', credit: 4185, bet: 1 },
  { x: FW * 0.73, y: 0, up: false, col: '#9fb6e8', name: 'BOT·3', credit: 9610, bet: 3 },
];
SEATS.forEach((s) => { s.a = 0; s.cd = 0.5 + Math.random(); s.kick = -9; });
const KINDS = [
  { w: 20, h: 10, c: '#ef7d2e', stripe: '#fff6ea', mult: 2, sp: 58, n: 10 },    // clown
  { w: 24, h: 15, c: '#f2c94c', stripe: null, mult: 3, sp: 52, n: 7 },          // yellow tang
  { w: 28, h: 12, c: '#5aa9e6', stripe: '#1f3f66', mult: 5, sp: 74, n: 5 },     // blue streak
  { w: 22, h: 19, c: '#f1a6b8', stripe: '#c96a86', mult: 8, sp: 40, n: 3 },     // puffer
  { w: 44, h: 28, c: '#7fc8b4', stripe: '#3e7f70', mult: 15, sp: 34, n: 2 },    // ray
  { w: 56, h: 26, c: '#e2a336', stripe: '#fff1c2', mult: 40, sp: 28, n: 0.6, boss: true },
];
KINDS.forEach((k) => { k.w *= 1.3; k.h *= 1.3; });
const KSUM = KINDS.reduce((a, k) => a + k.n, 0);
let fishCursor = null, fT = 0, spawnCd = 0, school = [], shots = [], nets = [], coins = [], pops = [];
function pickKind() { let r = Math.random() * KSUM; for (const k of KINDS) { if ((r -= k.n) <= 0) return k; } return KINDS[0]; }
function spawn() {
  const k = pickKind(), dir = Math.random() < 0.5 ? 1 : -1, y0 = 70 + Math.random() * (FH - 140);
  const amp = 10 + Math.random() * 40, fq = 0.4 + Math.random() * 0.5, ph = Math.random() * 6;
  const n = k.mult === 2 ? 3 + Math.floor(Math.random() * 2) : 1;   // clownfish come in a little line
  for (let i = 0; i < n; i++) school.push({ k, dir, x: dir > 0 ? -60 - i * 42 : FW + 60 + i * 42, y0: y0 + i * 6, amp, fq, ph, age: -i * 0.6, y: y0, hd: 0, dead: 0, hit: -9 });
}
function fire(s, tx, ty) {
  const a = Math.atan2(tx - s.x, s.up ? s.y - ty : ty - s.y), lim = 1.35;
  s.a = Math.max(-lim, Math.min(lim, a)); s.kick = fT; s.credit -= s.bet;
  const dx = Math.sin(s.a), dy = s.up ? -Math.cos(s.a) : Math.cos(s.a);
  shots.push({ s, x: s.x + dx * 40, y: s.y + dy * 40, vx: dx * 460, vy: dy * 460, life: 2.4 });
}
function stepFish(dt) {
  fT += dt; spawnCd -= dt;
  if (spawnCd <= 0 && school.filter((f) => !f.dead).length < 16) { spawn(); spawnCd = 0.45 + Math.random() * 0.6; }
  for (const f of school) {
    if (f.dead) continue;
    f.age += dt; f.x += f.dir * f.k.sp * dt;
    f.y = f.y0 + f.amp * Math.sin(f.age * f.fq + f.ph);
    f.hd = Math.atan2(f.amp * f.fq * Math.cos(f.age * f.fq + f.ph), f.k.sp);
  }
  school = school.filter((f) => (f.dead ? fT - f.dead < 0.7 : f.dir > 0 ? f.x < FW + 90 : f.x > -90));
  // bots: pick a target (they like the big ones), lead it, fire
  for (let i = 1; i < 4; i++) {
    const s = SEATS[i]; s.cd -= dt;
    const live = school.filter((f) => !f.dead && f.x > 30 && f.x < FW - 30);
    if (s.cd <= 0 && live.length) {
      live.sort((a, b) => b.k.mult - a.k.mult + (Math.random() - 0.5) * 12);
      const f = live[0], d = Math.hypot(f.x - s.x, f.y - s.y) / 460, lx = f.x + f.dir * f.k.sp * d;
      fire(s, lx, f.y); s.cd = 0.35 + Math.random() * 0.55;
    }
  }
  const you = SEATS[0];
  if (fishCursor && fT - you.kick > 0.15) you.a += (Math.max(-1.35, Math.min(1.35, Math.atan2(fishCursor.x - you.x, you.y - fishCursor.y))) - you.a) * Math.min(1, dt * 14);
  for (const b of shots) {
    b.life -= dt; b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.x < 6 || b.x > FW - 6) { b.vx *= -1; b.x = Math.max(6, Math.min(FW - 6, b.x)); }   // bullets bounce, like the real cabinets
    if (b.y < 6 || b.y > FH - 6) { b.vy *= -1; b.y = Math.max(6, Math.min(FH - 6, b.y)); }
    for (const f of school) {
      if (f.dead) continue;
      const r = Math.max(f.k.w, f.k.h) * 0.9;
      if (Math.hypot(f.x - b.x, f.y - b.y) < r) { b.life = 0; castNet(b.s, b.x, b.y); break; }
    }
  }
  shots = shots.filter((b) => b.life > 0);
  nets = nets.filter((n) => fT - n.t < 0.6);
  for (const c of coins) if (fT - c.t > 0.75 && !c.paid) { c.paid = true; c.s.credit += c.v; }
  coins = coins.filter((c) => fT - c.t < 0.8);
  pops = pops.filter((p) => fT - p.t < 1.4);
}
function castNet(s, x, y) {
  nets.push({ s, x, y, t: fT });
  for (const f of school) {
    if (f.dead || Math.hypot(f.x - x, f.y - y) > 40 + f.k.w * 0.4) continue;
    f.hit = fT;
    if (Math.random() < Math.min(0.85, 1.7 / f.k.mult)) {
      f.dead = fT; const win = f.k.mult * s.bet, nc = Math.min(8, 2 + Math.floor(f.k.mult / 5));
      for (let i = 0; i < nc; i++) coins.push({ s, x: f.x + (Math.random() - 0.5) * 30, y: f.y + (Math.random() - 0.5) * 20, t: fT + i * 0.04, v: i ? 0 : win });
      pops.push({ x: f.x, y: f.y, t: fT, win, big: f.k.mult >= 15, col: s.col });
    }
  }
}
function drawOneFish(g, f, t) {
  const k = f.k, w = k.w, h = k.h, wag = Math.sin(t * (k.boss ? 5 : 10) + f.ph) * 0.35;
  g.save(); g.translate(f.x, f.y); g.scale(f.dir, 1); g.rotate(f.hd);
  if (f.dead) { const e = (fT - f.dead) / 0.7; g.rotate(Math.sin(e * 30) * 0.5); g.globalAlpha = 1 - e; }
  if (k.boss) { g.fillStyle = 'rgba(255,215,122,.35)'; g.beginPath(); g.ellipse(0, 0, w * 1.25, h * 1.35, 0, 0, 7); g.fill(); }
  g.fillStyle = k.c;
  g.beginPath(); g.moveTo(-w * 0.75, 0); g.lineTo(-w * 1.4, -h * (0.85 + wag)); g.lineTo(-w * 1.25, 0); g.lineTo(-w * 1.4, h * (0.85 - wag)); g.closePath(); g.fill();
  if (w > 40) { g.beginPath(); g.moveTo(-w * 0.1, -h * 0.6); g.lineTo(w * 0.15, -h * 1.5 - wag * 6); g.lineTo(w * 0.4, -h * 0.55); g.fill(); }   // ray / boss fin
  g.beginPath(); g.ellipse(0, 0, w, h, 0, 0, 7); g.fill();
  if (k.stripe) {
    g.save(); g.beginPath(); g.ellipse(0, 0, w, h, 0, 0, 7); g.clip(); g.fillStyle = k.stripe;
    if (k.mult === 2) for (const sx of [0.35, -0.2]) { g.fillRect(w * sx - 3, -h, 6, h * 2); }
    else if (k.mult === 5) g.fillRect(-w, -h * 0.15, w * 1.6, h * 0.3);
    else for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(-w * 0.5 + i * w * 0.28, (i % 2 ? -1 : 1) * h * 0.35, Math.max(2, h * 0.12), 0, 7); g.fill(); }
    g.restore();
  }
  g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(w * 0.1, -h * 0.45, w * 0.55, h * 0.22, 0, 0, 7); g.fill();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(w * 0.6, -h * 0.2, Math.max(3, h * 0.2), 0, 7); g.fill();
  g.fillStyle = '#1d1712'; g.beginPath(); g.arc(w * 0.64, -h * 0.2, Math.max(1.6, h * 0.11), 0, 7); g.fill();
  if (fT - f.hit < 0.12) { g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,120,90,.55)'; g.beginPath(); g.ellipse(0, 0, w, h, 0, 0, 7); g.fill(); }
  g.restore();
  if (k.boss && !f.dead) {
    g.save(); g.translate(f.x, f.y - h - 16); g.fillStyle = 'rgba(30,20,10,.7)'; g.beginPath(); g.roundRect(-22, -11, 44, 22, 11); g.fill();
    g.fillStyle = '#ffd77a'; g.font = `900 15px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(`×${k.mult}`, 0, 1); g.restore();
  }
}
function drawSeat(g, s, t) {
  const sg = s.up ? 1 : -1;
  g.save(); g.translate(s.x, s.y);
  g.fillStyle = 'rgba(10,22,36,.8)'; g.beginPath(); g.arc(0, 0, 36, 0, 7); g.fill();
  g.strokeStyle = s.col; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 36, 0, 7); g.stroke();
  const kick = Math.max(0, 1 - (fT - s.kick) / 0.12) * 6;
  g.save(); g.rotate(s.up ? s.a : Math.PI - s.a);
  g.fillStyle = '#3a4a5a'; g.beginPath(); g.roundRect(-9, -48 + kick, 18, 40, 4); g.fill();
  g.fillStyle = s.col; g.fillRect(-10, -50 + kick, 20, 7); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-6, -42 + kick, 4, 30);
  g.restore();
  g.fillStyle = '#26323e'; g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fill(); g.fillStyle = s.col; g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill();
  // seat tag: name + credit, beside the turret
  const tx = s.x < FW / 2 ? -150 : 56, ty = sg > 0 ? -30 : 6;
  g.fillStyle = 'rgba(10,22,36,.75)'; g.beginPath(); g.roundRect(tx, ty, 96, 24, 6); g.fill();
  g.fillStyle = s.col; g.font = `700 12px ${MONO}`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(s.name, tx + 7, ty + 12);
  g.fillStyle = '#f4ecdc'; g.textAlign = 'right'; g.fillText(Math.round(s.credit).toLocaleString(), tx + 90, ty + 12);
  g.restore();
}
function drawFish(t) {
  const g = fishScr.g, W = FW, Hh = FH;
  const bg = g.createLinearGradient(0, 0, 0, Hh); bg.addColorStop(0, '#2a7fa0'); bg.addColorStop(0.55, '#1d5d82'); bg.addColorStop(1, '#173f5c'); g.fillStyle = bg; g.fillRect(0, 0, W, Hh);
  // sea-floor tiles and drifting caustics
  g.strokeStyle = 'rgba(190,230,240,.10)'; g.lineWidth = 2;
  for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) { const cx = i * 92 + (j % 2) * 46 + Math.sin(t * 0.4 + i + j) * 6, cy = j * 80 + 20; g.beginPath(); g.ellipse(cx, cy, 40, 28, 0.3, 0, 7); g.stroke(); }
  g.fillStyle = 'rgba(244,236,220,.06)'; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse((k * 180 + t * 14) % 920 - 90, 0, 50, 260, 0.35, 0, 7); g.fill(); }
  // corals at the edges
  const coral = [['#d9654a', 18, 300, 1], ['#f1a6b8', 50, 330, 0.8], ['#7fc8b4', 712, 70, 0.9], ['#e0ad45', 690, 300, 0.8], ['#c96a86', 30, 60, 0.7], ['#86d4c0', 726, 330, 1]];
  for (const [c, x, y, s] of coral) { g.fillStyle = c; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x + Math.cos(i * 1.3) * 16 * s, y + Math.sin(i * 1.9) * 14 * s, 11 * s, 0, 7); g.fill(); } }
  g.fillStyle = 'rgba(244,236,220,.35)'; for (let k = 0; k < 16; k++) { g.beginPath(); g.arc((k * 47 + 13) % W, Hh - ((t * 36 + k * 61) % Hh), 2.5, 0, 7); g.fill(); }
  for (const f of school) drawOneFish(g, f, t);
  for (const b of shots) { g.fillStyle = b.s.col; g.beginPath(); g.ellipse(b.x, b.y, 7, 4, Math.atan2(b.vy, b.vx), 0, 7); g.fill(); }
  for (const n of nets) {
    const k = (fT - n.t) / 0.6, r = 18 + Math.min(1, k * 3) * 30;
    g.save(); g.globalAlpha = 1 - k; g.strokeStyle = n.s.col; g.lineWidth = 2;
    g.beginPath(); g.arc(n.x, n.y, r, 0, 7); g.stroke(); g.lineWidth = 1;
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(n.x, n.y); g.lineTo(n.x + Math.cos(a) * r, n.y + Math.sin(a) * r); g.stroke(); }
    g.beginPath(); g.arc(n.x, n.y, r * 0.55, 0, 7); g.stroke(); g.restore();
  }
  for (const c of coins) {
    const e = Math.max(0, Math.min(1, (fT - c.t) / 0.75)), q = e * e;
    const x = c.x + (c.s.x - c.x) * q, y = c.y + (c.s.y - c.y) * q - Math.sin(e * Math.PI) * 40;
    g.fillStyle = '#f0c46a'; g.beginPath(); g.ellipse(x, y, 7 * Math.abs(Math.cos(fT * 9 + c.x)) + 1.5, 7, 0, 0, 7); g.fill();
    g.strokeStyle = '#a8742a'; g.lineWidth = 1.5; g.stroke();
  }
  for (const p of pops) {
    const e = (fT - p.t) / 1.4, s = p.big ? 1 + Math.sin(Math.min(1, e * 4) * Math.PI) * 0.25 : 1;
    g.save(); g.globalAlpha = Math.min(1, (1 - e) * 3); g.translate(p.x, p.y - e * 26); g.scale(s, s);
    if (p.big) { g.fillStyle = '#8a2a20'; g.beginPath(); g.arc(0, 0, 34, 0, 7); g.fill(); g.strokeStyle = '#ffd77a'; g.lineWidth = 4; g.stroke(); }
    g.fillStyle = p.big ? '#ffd77a' : p.col; g.font = `900 ${p.big ? 22 : 18}px ${MONO}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.strokeStyle = 'rgba(10,22,36,.8)'; g.lineWidth = 4; g.strokeText(`+${p.win}`, 0, 0); g.fillText(`+${p.win}`, 0, 0); g.restore();
  }
  for (const s of SEATS) drawSeat(g, s, t);
  if (fishCursor) { g.strokeStyle = 'rgba(240,196,106,.8)'; g.lineWidth = 2; g.beginPath(); g.arc(fishCursor.x, fishCursor.y, 12, 0, 7); g.moveTo(fishCursor.x - 18, fishCursor.y); g.lineTo(fishCursor.x + 18, fishCursor.y); g.moveTo(fishCursor.x, fishCursor.y - 18); g.lineTo(fishCursor.x, fishCursor.y + 18); g.stroke(); }
  fishScr.tex.needsUpdate = true;
}
function shootAt(u, v) { const s = SEATS[0]; if (fT - s.kick < 0.12) return; fire(s, u * FW, (1 - v) * FH); }


// ================================================================================================================
// story: steps, camera, moods, captions
// ================================================================================================================
const POSES = [
  { t: [-1.3, 3.6, -0.8], yaw: 12, pitch: 40, dist: 25 },
  { t: [0.2, 3.8, -2.6], yaw: -9, pitch: 38, dist: 27 },
  { t: [-2.5, 2.4, -7.8], yaw: 0, pitch: 50, dist: 70 },
  { t: [-1.5, 3.0, -8.0], yaw: -4, pitch: 42, dist: 52 },
  { t: [0.4, 3.4, -3.2], yaw: -6, pitch: 40, dist: 34 },
  { t: [-4.4, 3.6, -3.6], yaw: -2, pitch: 40, dist: 45 },   // wider than before: two boards on the left (slot-page-perf, art-preflight)
  { t: [-2.0, 3.4, -4.2], yaw: 4, pitch: 38, dist: 47 },     // side projects: my desk at home, two screens, the shelves around it
  { t: [-0.6, 3.0, -4.2], yaw: 0, pitch: 40, dist: 46 },
  { t: [2.6, 2.6, 2.2], yaw: -8, pitch: 30, dist: 30 },
];
const MOODOF = ['night', 'golden', 'day', 'day', 'dusk', 'golden', 'dusk', 'day', 'golden'];
const SCREEN = ['night', 'odds', 'code', 'cocos', 'perf', 'ai', 'fps', 'next', 'next'];
const COPY = [
  { idx: L('徐子桓 Derpy', "Derpy Hsu"), title: L('Cocos 遊戲前端 · 全端工程師', "Cocos Game Frontend · Full-stack Engineer"), stat: [L('8–9 年', "8–9 yrs"), L('前端 · 全端 · Cocos 遊戲 · 效能', "Frontend · Full-stack · Cocos games · Performance")], short: L('專長 Vue 大型專案、Cocos Creator 遊戲開發與效能優化，也能獨立開發 Go 後端；近期專注把 AI Agent 整合成有規格、流程與驗證的工程系統。', "Large Vue projects, Cocos Creator game development and performance tuning, and Go backends on my own; lately focused on turning AI agents into an engineering system with specs, workflows and verification."), body: '', tip: '' },
  { idx: L('2019–2023 · 第一份工作 · 全端工程師', "2019–2023 · Job 1 · Full-stack Engineer"), title: L('體育遊戲前端與後台', "Sports betting frontend & back office"), stat: ['Vue 2 / 3 · Go', L('體育前端 · 遊戲平台 · 後台', "Sports · platform · back office")], short: L('負責體育遊戲前端、遊戲平台與後台管理系統的前後端開發與維運。', "Built and maintained the sports betting frontend, the game platform and the back-office system, front to back."), body: L('使用 Vue 2、Vue 3 與 Go，參與系統架構規劃、功能開發與既有系統維護。建置 GA4 / GTM 事件埋點，追蹤頁面瀏覽、功能操作與按鈕點擊，整理產品使用數據支援決策。', "Used Vue 2, Vue 3 and Go across architecture planning, feature work and maintaining existing systems. Set up GA4 / GTM event tracking for page views, feature use and button clicks, and turned the usage data into input for product decisions."), tip: '' },
  { idx: L('2019–2023 · 第一份工作 · Tech Leader / 開發組長', "2019–2023 · Job 1 · Tech Lead"), title: L('技術決策與團隊帶領', "Technical decisions & leading the team"), stat: [L('10+ 人', "10+ people"), L('技術開發團隊', "Engineering team")], short: L('帶領約 10+ 人的開發團隊，負責技術決策與新專案的架構設計。', "Led a team of about 10+ developers, owning technical decisions and the architecture of new projects."), body: L('團隊有技術方向要決定時由我拍板；協助需求規劃與拆解，帶新人訓練，並和團隊一起訂定開發規範。另外用 Lighthouse 分析首屏與資源載入瓶頸並優化；協助導入 Lighthouse CI 與 CI/CD，把效能檢測放進交付流程。整理效能與使用者體驗的教學剪報，對其他部門分享。', "Made the call when the team needed a technical direction; helped plan and break down requirements, trained new hires, and set development guidelines together with the team. Also used Lighthouse to find and fix first-screen and resource-loading bottlenecks, helped bring in Lighthouse CI and CI/CD so performance checks became part of delivery, and wrote performance and UX explainers shared with other departments."), tip: '' },
  { idx: L('2024–2026 · 第二份工作 · Cocos 遊戲前端 / 全端工程師', "2024–2026 · Job 2 · Cocos Game Frontend / Full-stack Engineer"), title: L('2D / 3D 遊戲與遊戲平台', "2D / 3D games & the game platform"), stat: ['80+', L('款老虎機與捕魚機', "slot and fishing games")], short: L('開發並維護約 70 款 2D 老虎機與 10 款捕魚機，以及遊戲平台的前後端。', "Built and maintained about 70 2D slot games and 10 fishing games, plus the game platform front to back."), body: L('粒子特效、3D Shader、Spine 動畫整合。以 Vue 3 與 Go 開發遊戲平台、後台、下注紀錄與遊戲大廳。設計 Go Robot Server，在玩家人數不足時依遊戲狀態補入機器人，維持多人捕魚機的對局體驗。建置多專案 Monorepo 與 CI/CD，協助 GCP Load Balancing 等部署。', "Particle effects, 3D shaders and Spine animation integration. Built the game platform, back office, bet history and game lobby with Vue 3 and Go. Designed a Go robot server that fills in bots by game state when there aren't enough players, keeping multiplayer fishing games lively. Set up a multi-project monorepo and CI/CD, and helped with deployment such as GCP Load Balancing."), tip: '' },
  { idx: L('2024–2026 · 第二份工作 · Cocos 遊戲前端 / 全端工程師', "2024–2026 · Job 2 · Cocos Game Frontend / Full-stack Engineer"), title: L('效能分析與 3D 素材流程', "Performance profiling & the 3D asset pipeline"), stat: [L('實機側錄', "On device"), 'Chrome DevTools · Safari Web Inspector'], short: L('負責大型專案的效能分析、瓶頸定位與優化。', "Owned performance analysis, bottleneck hunting and optimisation on large projects."), body: L('用 Chrome DevTools 側錄 Performance，閱讀火焰圖與 CPU 用量峰值，判斷主執行緒阻塞是哪一段造成的；在 iPhone 上用 Safari Web Inspector 側錄，觀察影像記憶體與 JS allocation 在哪個階段飆高，找出堆積、洩漏與占比最高的地方；修改 Cocos 原生底層，解決高併發下載造成的 CPU 阻塞。整合 Tripo AI、Meshy AI、Mixamo 與 Blender，建立從模型生成、綁骨、動畫到匯入 Cocos 的 3D 素材流程。', "Recorded Performance in Chrome DevTools and read flame charts and CPU peaks to find what blocked the main thread; recorded with Safari Web Inspector on iPhone to see at which stage image memory and JS allocation spiked, finding pile-ups, leaks and the biggest consumers; patched Cocos' native layer to fix CPU stalls from concurrent downloads. Combined Tripo AI, Meshy AI, Mixamo and Blender into a 3D asset pipeline from model generation, rigging and animation to import into Cocos."), tip: '' },
  { idx: L('2026– · 第三份工作 · 遊戲前端工程師', "2026– · Job 3 · Game Frontend Engineer"), title: L('技術諮詢與 AI Engineering 導入', "Technical consulting & bringing in AI engineering"), stat: ['60+', L('款 Cocos 舊遊戲以 AI 流程升級', "legacy Cocos games upgraded with an AI workflow")], short: L('以技術諮詢與工程改善為主：架構評估、問題診斷、流程優化，並在工作中逐步導入 AI Engineering。', "Mainly technical consulting and engineering improvements — architecture reviews, problem diagnosis, workflow optimisation — while gradually bringing AI engineering into the work."), body: L('以 Spec-driven Development 建立 slot 遊戲開發架構：例如「產生 4×4 的 Way Game Slot，Free Game 要 3×3」，Agent 依規格組合 Context、Skills 與規則產生實作；AI-driven E2E 由 Agent 依規格推導測試情境並驗收。以 AI Harness 串起程式分析、版本遷移與 Agent 執行打包後的遊戲測試，將 60+ 款 Cocos 2.0.9 遊戲遷移至 2.4.9。以 Agent 結合 Chrome DevTools MCP，把讀效能側錄的經驗交給 AI 執行：固定跑完連轉 50 轉、玩完 Free Game、開關下注紀錄等流程，檢查記憶體有沒有殘留或堆積，再用 Safari 側錄確認圖像實際占用多少；這套流程最後收進 slot-page-perf。自建 MCP Server：把既有 workflow 中每次固定的步驟（例如 E2E 產出 spec）改用寫好的 TypeScript 工具執行，包成 MCP 讓 Agent 直接調用。另外改寫 Cocos 2.4 的幀率限速，讓每一幀都對齊螢幕刷新：高更新率螢幕不再多跑一倍，幀與幀的間隔也不再忽長忽短。', "Built a spec-driven slot development setup: given a spec like “Make a 4×4 Way Game Slot, Free Game 3×3”, the agent assembles context, skills and rules to produce the implementation; in AI-driven E2E the agent derives test scenarios from the spec and verifies them. Used an AI harness to chain code analysis, version migration and agent-run tests of packaged builds, migrating 60+ Cocos 2.0.9 games to 2.4.9. Paired an agent with Chrome DevTools MCP so AI could do the profiling I used to read by hand: run 50 auto-spins, play through Free Game, toggle bet history, check memory for leftovers or pile-ups, then confirm actual image memory with a Safari recording; the whole flow ended up in slot-page-perf. Built my own MCP server: fixed steps in existing workflows (such as generating E2E specs) now run as TypeScript tools, wrapped as MCP for the agent to call. Also rewrote Cocos 2.4's frame-rate limiter so every frame lines up with a screen refresh: high-refresh screens no longer run twice the frames, and frame intervals no longer jitter."), tip: '<a href="https://github.com/derpyhsu/slot-page-perf" target="_blank" rel="noopener">slot-page-perf ↗</a> · <a href="https://github.com/derpyhsu/art-preflight" target="_blank" rel="noopener">art-preflight ↗</a>' },
  { idx: L('Side Projects · 個人專案', "Side Projects"), title: L('工作之外的個人專案', "Side projects outside work"), stat: ['', ''], short: L('下班後寫的個人專案：台股選股回測、教練約課 App，以及把行車影片自動整理成檢舉資料的工具。', "Things I build after hours: a Taiwan-stock strategy backtest, a coach booking app, and a tool that turns dashcam video into traffic-violation reports."), body: L('stock-backtest：為自己投資寫的台股選股策略回測，每晚自動更新、用 Telegram 推播，線上運行中。課到 Kado（coach-booking）：為教練約課需求做的 App，Go 後端加 Expo，學員依教練空檔直接預約，製作中。traffic-report：輸入行車影片，自動挑出車牌最清楚的影格、讀出拍攝時間，再從路名牌、招牌加上 Google Maps 推出地址（私人 repo，點白板看成果）。', "stock-backtest: a Taiwan-stock strategy backtest written for my own investing; updates nightly, alerts via Telegram, running live. Kado (coach-booking): an app built for coaches' booking needs — Go backend plus Expo; students book straight into a coach's open slots; in progress. traffic-report: feed it dashcam video and it picks the frames where the plate is clearest, reads the time, then works out the address from street signs and shop signs plus Google Maps (private repo; click the board to see results)."), tip: '' },
  { idx: L('接下來', "What's next"), title: L('持續把 AI 落地到開發流程', "Keep bringing AI into the dev workflow"), stat: ['', ''], short: L('針對團隊開發流程中的痛點，用 AI 逐一自動化。', "Take the team's workflow pain points and automate them with AI, one by one."), body: L('重測交給 agent、規格變成 context、效能每次提交都打分數、經驗封裝成團隊工作庫。', "Retesting goes to agents, specs become context, every commit gets a perf score, know-how becomes a team library."), tip: '' },
  { idx: L('聯絡', "Contact"), title: L('聯絡', "Contact"), stat: ['', ''], short: L('想聊工作、合作或任何點子，歡迎來信。', "Want to talk work, collaboration or any idea? Drop me a line."), body: '', tip: '<a href="mailto:arowbeast@gmail.com">arowbeast@gmail.com</a> · <a href="https://t.me/the_real_derpy" target="_blank" rel="noopener">Telegram ↗</a> · <a href="https://github.com/derpyhsu" target="_blank" rel="noopener">GitHub ↗</a>' },
];
let cur = 0, glide = null, mx = 0, my = 0, pmx = 0, pmy = 0, time = 0;
const pose = { t: new THREE.Vector3(...POSES[0].t), yaw: POSES[0].yaw, pitch: POSES[0].pitch, dist: POSES[0].dist };
const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); };

// turn to chapter n: what should stand rises (its own stagger), what should not folds away (a quick ripple first)
function setChapter(n, base = 0.35) {
  const downs = pieces.filter((q) => q.on && !shows(q, n));
  const anyDown = downs.length > 0;
  downs.forEach((q, i) => { q.on = false; H.fold(q.h, false, q.down ?? (downs.length - 1 - i) * 0.03); });
  for (const q of pieces) if (!q.on && shows(q, n)) { q.on = true; H.fold(q.h, true, base + (anyDown ? 0.5 : 0) + q.delay); }
}
function go(n) {
  if (n < 0 || n >= POSES.length || n === cur || (glide && time - glide.t0 < 0.9)) return;
  const from = cur;
  setChapter(n);
  clearConfetti();
  glide = { t0: time, dur: 1.9, a: { t: pose.t.clone(), yaw: pose.yaw, pitch: pose.pitch, dist: pose.dist }, b: POSES[n], ma: MOODOF[from], mb: MOODOF[n] };
  cur = n; screenMode = SCREEN[n]; caption(n); reelTip.classList.remove('on'); reelH = null; bubbles.forEach((b) => (b.until = 0));
}

H.setCameraController((t, dt, ctx) => {
  time = t;
  if (glide) {
    const k = ease((t - glide.t0) / glide.dur), { a, b } = glide;
    pose.t.set(a.t.x + (b.t[0] - a.t.x) * k, a.t.y + (b.t[1] - a.t.y) * k, a.t.z + (b.t[2] - a.t.z) * k);
    pose.yaw = a.yaw + (b.yaw - a.yaw) * k; pose.pitch = a.pitch + (b.pitch - a.pitch) * k;
    pose.dist = a.dist * Math.pow(b.dist / a.dist, k);              // zoom in log space: an even feel
    H.mixMood(glide.ma, glide.mb, k);
    if (k >= 1) glide = null;
  }
  const s = 1 - Math.exp(-dt * 2.5); pmx += (mx - pmx) * s; pmy += (my - pmy) * s;
  const yaw = (pose.yaw + pmx * 4 + Math.sin(t * 0.21) * 0.5) * Math.PI / 180, pit = (pose.pitch - pmy * 2.2 + Math.sin(t * 0.17) * 0.3) * Math.PI / 180;
  ctx.target.copy(pose.t);
  ctx.camera.position.set(pose.t.x + Math.sin(yaw) * Math.cos(pit) * pose.dist, pose.t.y + Math.sin(pit) * pose.dist, pose.t.z + Math.cos(yaw) * Math.cos(pit) * pose.dist);
  ctx.camera.lookAt(pose.t);
  if (ctx.shadowAt.distanceTo(pose.t) > 1.5) { ctx.shadowAt.copy(pose.t); ctx.fitShadow(ctx.lights, ctx.shadowAt); }
});

// ---- life: screen ticks, odds flicker, wobbles, confetti, bubbles -----------------------------------------------------
const wobbles = new Map();
const wobble = (h, amp = -0.14) => { if (h === desk) return; wobbles.set(h, { t0: time, amp }); };
const confetti = [];
const confMats = [C.coral, C.mustard, C.green, C.blue, C.cream].map((c) => paperMaterial({ color: c, map: H.paper.map, side: THREE.DoubleSide }));
const confGeo = new THREE.PlaneGeometry(0.3, 0.2);
function burst(origin) {
  for (let i = 0; i < 70; i++) {
    const m = new THREE.Mesh(confGeo, confMats[i % confMats.length]); m.castShadow = true;
    m.position.copy(origin).add(new THREE.Vector3((Math.random() - 0.5) * 3.5, (Math.random() - 0.5) * 2, 0.3));
    m.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
    H.scene.add(m);
    confetti.push({ m, v: new THREE.Vector3((Math.random() - 0.5) * 7, 5 + Math.random() * 6, 1.5 + Math.random() * 4), w: new THREE.Vector3(Math.random() * 9, Math.random() * 9, Math.random() * 9), rest: false });
  }
}
function clearConfetti() { for (const c of confetti) H.scene.remove(c.m); confetti.length = 0; }
let lastScreen = -1, lastScreenKey = null, lastTick = 0, lastFishDraw = -1, lastLive = -1;
const allPieces = pieces.map(({ h }) => h);
// ---- performance: shadows re-render only while something moves; the pixel ratio follows the frame rate ---------------
H.renderer.shadowMap.autoUpdate = false;
let lastShadow = -1, perfT0 = -1, perfN = 0, steadyUp = 0;
const PR0 = Math.min(devicePixelRatio || 1, PHONE ? 1 : 2);   // phones fill-bound at 1.25; desktops keep the sharp 2x they always had
let prCap = PR0;
H.setPixelCap?.(prCap);
function governor(t) {
  if (document.hidden || t < 3 || glide) { perfT0 = -1; return; }   // skip the warm-up (shader compiles) and the page turns
  if (perfT0 < 0) { perfT0 = performance.now(); perfN = 0; return; }
  perfN++;
  const ms = performance.now() - perfT0; if (ms < 1500) return;
  const fps = perfN * 1000 / ms; perfT0 = performance.now(); perfN = 0;
  const FLOOR = PHONE ? 0.6 : 0.75;
  if (fps < 45 && prCap > FLOOR) { prCap = Math.max(FLOOR, +(prCap - (PHONE ? 0.2 : 0.25)).toFixed(2)); steadyUp = 0; H.setPixelCap?.(prCap); }
  else if (fps > 58 && prCap < PR0) { if (++steadyUp >= 4) { prCap = Math.min(PR0, prCap + 0.25); steadyUp = 0; H.setPixelCap?.(prCap); } }
  else steadyUp = 0;
}
H.onStep((t, dt) => {
  governor(t);
  let busy = !!glide || wobbles.size > 0 || confetti.some((c) => !c.rest);
  for (const h of allPieces) { h.group.visible = h.p > 0.002 || (h.open === 1 && !h.pending); if (!busy && h.group.visible && h.p > 0.002 && h.p < 0.999) busy = true; }
  if ((busy && (!PHONE || t - lastShadow > 1 / 30)) || t - lastShadow > 1 / 4) { H.renderer.shadowMap.needsUpdate = true; lastShadow = t; }   // phones: moving shadows at 30 Hz   // idle: the bots' sway and the turning fish need only a few shadow updates a second   // a piece folded away is out of the book until its page turns
  for (const [h, w] of wobbles) { const e = t - w.t0; if (e > 1.6) { wobbles.delete(h); continue; } h.pivot.rotation.x += w.amp * Math.sin(e * 17) * Math.exp(-e * 3.6); }
  if (t - lastTick > 0.55 && (screenMode === 'odds')) {
    lastTick = t; const i = Math.floor(Math.random() * odds.length), j = Math.floor(Math.random() * 3), d = (Math.random() - 0.5) * 0.3;
    odds[i][j] = Math.max(1.05, odds[i][j] + d); flash[i][j] = d > 0 ? t : -t;
  }
  if (t - lastScreen > 1 / 20) {   // the terminal modes only change when the cursor blinks: skip the redraw and the 720 x 428 upload otherwise
    const key = screenMode === 'night' ? 'n' + (Math.floor(t * 2) % 2) : (screenMode === 'off' || screenMode === 'bye') ? screenMode : null;
    if (key === null || key !== lastScreenKey) { lastScreen = t; lastScreenKey = key; drawScreen(t); }
  }
  if (t - lastFishDraw > 1 / 24) { lastFishDraw = t; if (slot.group.visible) drawSlot(t); if (fish.group.visible) drawFish(t); }
  if (slot.group.visible) { stepSlot(dt); stepLever(t); }
  if (metro.group.visible) metroArm.rotation.z = 0.27 * Math.sin(t * Math.PI);   // one even swing a second, like the frames it stands for
  if (t - lastLive > 1 / 15) { lastLive = t; for (const l of lives) if (l.h.group.visible) { l.fn(l.L.g, l.L.c.width, l.L.c.height, t); l.L.tex.needsUpdate = true; } }
  if (monitor.group.visible && t - cham.last > 1 / 15) {
    cham.last = t; cham.to.set(CHAM_COL[cur] || CHAM_COL[0]); cham.col.lerp(cham.to, 0.06);
    cham.look += (Math.sin(t * 0.37) * 1.4 + Math.sin(t * 0.91) * 0.9 + Math.PI - cham.look) * 0.08; drawCham(t);
  }
  if (fish.group.visible) stepFish(dt);
  for (const c of confetti) {
    if (c.rest) continue;
    c.v.y -= 13 * dt; c.v.multiplyScalar(Math.exp(-dt * 1.6)); c.v.y = Math.max(c.v.y, -3.2);
    c.m.position.addScaledVector(c.v, dt); c.m.rotation.x += c.w.x * dt; c.m.rotation.y += c.w.y * dt; c.m.rotation.z += c.w.z * dt;
    const p = c.m.position, onTop = Math.abs(p.x) < DESK.w / 2 - 0.1 && p.z < -0.05 && p.z > -DESK.d + 0.05, floor = onTop && p.y > DESK.h - 0.3 ? DESK.h + 0.07 : 0.03;
    if (p.y <= floor && c.v.y < 0) { p.y = floor + Math.random() * 0.01; c.m.rotation.set(-Math.PI / 2 + (Math.random() - 0.5) * 0.2, 0, Math.random() * 6); c.rest = true; }
  }
  placeBubbles();
});

const inCardScroll = (el) => { const l = el && el.closest && el.closest('#card p.long'); return !!l && l.scrollHeight > l.clientHeight + 1; };
// ---- input: one gesture = one step ----------------------------------------------------------------------------------
let wheelAcc = 0, wheelT = 0;
addEventListener('wheel', (e) => {
  if (sheet.classList.contains('on')) return;   // a popup is open: let it scroll, leave the chapters alone
  if (inCardScroll(e.target)) return;            // over the card's opened text when it scrolls: that text scrolls, the page stays
  e.preventDefault();
  const now = performance.now(); if (now - wheelT > 260) wheelAcc = 0; wheelT = now; wheelAcc += e.deltaY;
  if (Math.abs(wheelAcc) > 38) { go(cur + Math.sign(wheelAcc)); wheelAcc = 0; }
}, { passive: false });
let ty = null;
addEventListener('touchstart', (e) => { ty = inCardScroll(e.target) ? null : e.touches[0].clientY; }, { passive: true });
addEventListener('touchend', (e) => { if (ty == null || sheet.classList.contains('on')) return; const dy = ty - e.changedTouches[0].clientY; if (Math.abs(dy) > 44) go(cur + Math.sign(dy)); ty = null; }, { passive: true });
addEventListener('keydown', (e) => {
  if (sheet.classList.contains('on')) return;
  if (['ArrowDown', 'PageDown', ' ', 'ArrowRight'].includes(e.key)) { e.preventDefault(); go(cur + 1); }
  if (['ArrowUp', 'PageUp', 'ArrowLeft'].includes(e.key)) { e.preventDefault(); go(cur - 1); }
});
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let lastHit = null;
function pickAt(cx, cy) {
  const r = H.renderer.domElement.getBoundingClientRect();
  ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, H.camera);
  const hit = ray.intersectObjects(picks, false).find((x) => x.object.userData.pick.h.p > 0.7 && x.object.userData.pick.h.group.visible);
  lastHit = hit || null;
  return hit ? hit.object.userData.pick : null;
}
let hoverInfo = null, hoverT = 0, down = null;
const reelOf = (info) => { const k = info && (info.reel || (info.kind === 'monitor' && cur === 5 ? 'harness' : null)); const r = k && REELS[k]; return r && (r.src || r.link || r.html || r.clips?.length) ? k : null; };   // a reel with no recording yet stays closed
const reelTip = document.getElementById('reelTip'); let reelH = null;
function showReelTip(info) {   // a recording's title and blurb, or a card's own tip (no recording to open)
  const k = reelOf(info), tip = k ? REELS[k] : info?.tip;
  if (!tip) { reelTip.classList.remove('on'); reelH = null; return; }
  if (reelH === info.h) return;
  reelH = info.h; reelTip.querySelector('b').textContent = tip.t; reelTip.querySelector('span').textContent = tip.h || tip.d;   // h: a shorter hover line, when the sheet's blurb is long
  const cta = tip.cta || (k ? L('▶ 看實錄', "▶ Watch") : info.kind === 'link' ? L('開新分頁 ↗', "New tab ↗") : '');   // everything clickable says what a click does
  reelTip.querySelector('em').textContent = cta; reelTip.querySelector('em').style.display = cta ? '' : 'none'; reelTip.querySelector('br').style.display = cta ? '' : 'none';
  reelTip.classList.remove('on'); void reelTip.offsetWidth; reelTip.classList.add('on');
}
addEventListener('pointermove', (e) => {
  mx = (e.clientX / innerWidth) * 2 - 1; my = (e.clientY / innerHeight) * 2 - 1;
  const now = performance.now(); if (now - hoverT < 60 || e.pointerType === 'touch') return; hoverT = now;
  const info = pickAt(e.clientX, e.clientY);
  if (info && info !== hoverInfo && !wobbles.has(info.h)) wobble(info.h, -0.07);
  fishCursor = info && info.kind === 'fishscreen' && lastHit.uv ? { x: lastHit.uv.x * FW, y: (1 - lastHit.uv.y) * FH } : null;
  showReelTip(info);
  hoverInfo = info; H.renderer.domElement.style.cursor = info ? (info.kind === 'fishscreen' ? 'crosshair' : 'pointer') : 'default';
});
addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
let cups = 1, lampOn = true;
const ME_SAYS = [L('嗨 👋 第一行 code 寫好了', "Hi 👋 first line of code done"), L('賠率又跳了，先 debounce', "Odds jumped again — debounce it"), L('下午兩點，分享會見', "2 pm, see you at the talk"), L('平台今晚上版', "Platform ships tonight"), L('這段記憶體一直往上爬，有東西沒放掉', "Memory keeps climbing — something isn't released"), L('規格寫好，Agent 產出第一版 slot', "Spec done, the agent ships a first slot"), L('下班了，換寫自己的專案', "Off work — time for my own projects"), L('下一個痛點是哪個？', "Which pain point next?"), L('來聊聊吧 👋', "Let's talk 👋")];
addEventListener('pointerup', (e) => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) { down = null; return; }
  down = null;
  if (e.target.closest && e.target.closest('#ui a, #ui button, #dots')) return;
  const info = pickAt(e.clientX, e.clientY); if (!info) return;
  wobble(info.h, -0.16);
  const rk = reelOf(info); if (rk) { openReel(rk); return; }
  if (info.kind === 'contact') { openSheet(CONTACT); return; }
  if (info.kind === 'monitor') {
    if (cur === 1 && screenMode !== 'goal') { screenMode = 'goal'; goalT = time; const p = new THREE.Vector3(); scrMesh.getWorldPosition(p); burst(p); }
  } else if (info.kind === 'person') say(info.h, info.say, 5.6);
  else if (info.kind === 'mate') say(info.h, info.say, 4.8);
  else if (info.kind === 'me') say(info.h, ME_SAYS[cur], 5.8);
  else if (info.kind === 'chameleon') { cham.tongue = time; say(info.h, CHAM_SAYS[cham.msg++ % CHAM_SAYS.length], 4.6); }
  else if (info.kind === 'mug') { ++cups; say(info.h, EN ? `Coffee no. ${cups} ☕` : `第 ${cups} 杯咖啡 ☕`, 1.4); }
  else if (info.kind === 'lamp') { lampOn = !lampOn; for (const L of H.lampLights) L.userData.k = lampOn ? 1 : 0; if (!glide) H.mixMood(MOODOF[cur]); lamp.pivot.children[0].userData.setGlow?.(lampOn ? (cur === 0 ? 1.4 : 0.35) : 0); }
  else if (info.kind === 'vue2' && cur >= 1) say(info.h, L('Options API，陪了我好幾年', "Options API, with me for years"), 2.0);
  else if (info.kind === 'vue3' && cur >= 1) say(info.h, L('<script setup> 真香', "<script setup> is so good"), 2.0);
  else if (info.kind === 'aitool') say(info.h, info.say, 2.0);
  else if (info.kind === 'go' && cur >= 1) say(info.h, L('後端 API 也自己寫', "I write the backend APIs too"), 2.0);
  else if (info.kind === 'flag') say(info.h, L('Tech Lead · 10+ 人', "Tech Lead · 10+ people"), 3.0);
  else if (info.kind === 'rack') say(info.h, L('Go RESTful API 與服務', "Go RESTful APIs & services"), 6.6);
  else if (info.kind === 'board') say(info.h, L('Sprint 24：還剩 3 張卡', "Sprint 24: 3 cards left"), 5.6);
  else if (info.kind === 'slot') { leverT = time; spin(); say(info.h, spins % 3 === 0 ? L('這把有感覺…', "Feeling lucky…") : L('轉！', "Spin!"), 7.4); }
  else if (info.kind === 'fishscreen') { if (lastHit.uv) shootAt(lastHit.uv.x, lastHit.uv.y); }
  else if (info.kind === 'fish') say(info.h, L('Go 機器人伺服器派了 3 個機器人上桌', "Go bot server sent 3 bots to the table"), 6.8);
  else if (info.kind === 'prof') say(info.h, L('先量，再改', "Measure first, then change"), 7.0);
  else if (info.kind === 'queue') say(info.h, L('下載、解碼、上傳排隊來，主執行緒不塞車', "Download, decode, upload take turns; the main thread stays clear"), 7.0);
  else if (info.kind === 'box') say(info.h, L('收好了', "All packed"), 1.8);
  else if (info.kind === 'notes') say(info.h, L('Spine 快取、貼圖壓縮、Label 快取…', "Spine cache, texture compression, label cache…"), 2.0);
  else if (info.kind === 'bot') say(info.h, info.say, 3.6);
  else if (info.kind === 'slides') { slideI = (slideI + 1) % SLIDES.length; slideT = time; }
  else if (info.kind === 'backoffice') { const r = boRows[Math.floor(Math.random() * boRows.length)]; r.lock = time; }
  else if (info.kind === 'site') say(info.h, L('前台、會員、後台都自己寫', "Front site, members, back office — all mine"), 6.0);
  else if (info.kind === 'clips') say(info.h, L('寫了好幾期的分享剪報', "A series of explainers I wrote"), 4.8);
  else if (info.kind === 'ga') say(info.h, L('大家都卡在下單那一步', "Everyone stalls at the bet step"), 1.4);
  else if (info.kind === 'iphone') say(info.h, L('Safari 側錄：看記憶體在哪個階段飆高', "Safari recording: where memory spikes"), 2.4);
  else if (info.kind === 'pipe') say(info.h, L('美術還沒排到？先自己做', "Art not scheduled yet? I'll make it"), 7.2);
  else if (info.kind === 'e2e') say(info.h, L('有一張符號錯位，退回去', "One symbol's misaligned — send it back"), 4.8);
  else if (info.kind === 'ux') say(info.h, L('按鈕再大一點，手指才點得到', "Bigger buttons, so fingers can hit them"), 1.4);
  else if (info.kind === 'books') say(info.h, L('最近在讀 UX 那本', "Reading that UX book lately"), 1.4);
  else if (info.kind === 'keyboard') say(info.h, L('喀噠喀噠', "Clack clack"), 0.8);
  else if (info.kind === 'sign') say(info.h, L('往這走 →', "This way →"), 3.4);
  else if (info.kind === 'monitor2') say(info.h, L('回測每晚自己跑，結果推到 Telegram', "The backtest runs nightly; results go to Telegram"), 4.4);
  else if (info.kind === 'pain') { const pr = painPairs[info.i], qa = pieces.find((q) => q.h === pr.prob), qb = pieces.find((q) => q.h === pr.sol); qa.on = false; H.fold(pr.prob, false, 0); qb.on = true; H.fold(pr.sol, true, 0.35); }
  else if (info.kind === 'cure') say(info.h, '✓ ' + info.say, 3.6);
  else if (info.kind === 'link') { say(info.h, info.say, info.url === LINKS.gh ? 4.2 : 5.6); window.open(info.url, '_blank', 'noopener'); }
});

// ---- speech bubbles (HTML, pinned to a piece) ------------------------------------------------------------------------
const bubbles = [];
const layer = document.getElementById('bubbles');
function say(h, text, y = 5) {
  for (const b of bubbles) if (b.h === h) b.until = 0;
  const el = document.createElement('div'); el.className = 'bubble'; el.textContent = text; layer.appendChild(el);
  bubbles.push({ h, el, y, until: time + 2.8 });
}
const _bp = new THREE.Vector3(), _tipBox = new THREE.Box3();
function placeBubbles() {
  const r = H.renderer.domElement.getBoundingClientRect();
  if (reelH) {
    if (!reelH.group.visible || reelH.p < 0.7) { reelTip.classList.remove('on'); reelH = null; }
    else {   // above the card's top edge, so a tall board is not covered
      _tipBox.setFromObject(reelH.pivot.children[0]); _tipBox.getCenter(_bp); _bp.y = _tipBox.max.y; _bp.project(H.camera);
      const x = r.left + (_bp.x * 0.5 + 0.5) * r.width, y = r.top + (-_bp.y * 0.5 + 0.5) * r.height;
      reelTip.style.transform = `translate(${Math.min(innerWidth - 250, Math.max(10, x - 115))}px, ${Math.max(10, y - reelTip.offsetHeight - 14)}px)`; }
  }
  for (let i = bubbles.length - 1; i >= 0; i--) {
    const b = bubbles[i];
    if (time > b.until) { b.el.classList.add('out'); if (time > b.until + 0.4) { b.el.remove(); bubbles.splice(i, 1); } continue; }
    const card = b.h.pivot.children[0]; _bp.set(0, b.y, 0); card.localToWorld(_bp); _bp.project(H.camera);
    b.el.style.transform = `translate(${r.left + (_bp.x * 0.5 + 0.5) * r.width}px, ${r.top + (-_bp.y * 0.5 + 0.5) * r.height}px) translate(-50%, -100%)`;
  }
}


// ---- captions + nav ---------------------------------------------------------------------------------------------------
const card = document.getElementById('card');
function caption(n) {
  const c = COPY[n];
  card.classList.remove('up'); void card.offsetWidth;
  card.querySelector('.idx').textContent = c.idx; card.querySelector('h1').textContent = c.title;
  const st = card.querySelector('.stat'); st.classList.toggle('none', !c.stat || !c.stat[0]); st.querySelector('b').textContent = c.stat?.[0] || ''; st.querySelector('span').textContent = c.stat?.[1] || '';
  card.querySelector('.short').textContent = c.short; { const l = card.querySelector('.long'); l.textContent = c.body || ''; l.scrollTop = 0; }
  card.classList.remove('open'); card.querySelector('.more').textContent = c.body ? L('看更多 ▾', "More ▾") : '';
  card.querySelector('.tip').innerHTML = c.tip;
  card.classList.add('up');
  document.querySelectorAll('#dots button').forEach((b, i) => b.classList.toggle('on', i === n));
  document.getElementById('hint').classList.toggle('gone', n === POSES.length - 1);
}
document.querySelectorAll('#dots button').forEach((b, i) => b.addEventListener('click', () => { go(i); }));
card.querySelector('.more').addEventListener('click', () => { const o = card.classList.toggle('open'); card.querySelector('.more').textContent = o ? L('收起 ▴', "Less ▴") : L('看更多 ▾', "More ▾"); });

// ---- recordings and contact: a paper sheet that unfolds over the scene ------------------------------------------------
// the perf reel: slot-page-perf's own report page for one run on a sample slot (Derpy's screenshot, mock data)
function perfReport() {   // one real run on a sample slot, as the report page itself
  return `<img class="longshot" src="reels/perf-sample.webp" width="2016" height="5326" loading="lazy" alt="${L('slot-page-perf 報告：範例 slot', 'slot-page-perf report: sample slot')}">`;
}
function artReport() {
  const CASES = [[L('案例 1 · 輕量', "Case 1 · light"), 'reels/art-case1.webp', 1280, 7911], [L('案例 2 · 重量級', "Case 2 · heavy"), 'reels/art-case2.webp', 1249, 8000]];
  return `<div class="runs"><input type="radio" name="artrun" id="artrun1" checked><input type="radio" name="artrun" id="artrun2">
    <div class="runtabs">${CASES.map(([t], i) => `<label for="artrun${i + 1}">${t}</label>`).join('')}</div>
    ${CASES.map(([t, src, w, h], i) => `<div class="run r${i + 1}"><img class="longshot" src="${src}" width="${w}" height="${h}" loading="lazy" alt="${L('art-preflight 報告：', 'art-preflight report: ')}${t}"></div>`).join('')}</div>`;
}
// the metronome's sheet: why "60 fps" can still stutter, and the limiter that lines every frame up with a refresh.
// No measured fps or ms here (they depend on the device): the demo is a slow-motion drawing of refresh ticks
const VSYNC_HTML = EN ? `
  <h3 class="vs-h">What most people assume</h3>
  <p class="vs-p">Set the frame rate to 60 in Cocos and the game runs a steady 60 fps.</p>
  <h3 class="vs-h">What actually happens</h3>
  <ul class="vs-ul">
    <li><b>Set to 60:</b> the engine hands off to the browser's requestAnimationFrame and runs once per screen refresh. On a 120Hz phone that's 120 frames — twice the work, with the battery drain and heat to match.</li>
    <li><b>Any other value:</b> the engine switches to a timer that queues the next refresh when it fires. If the timer is a hair late it misses that refresh and waits for the next one, so frame gaps alternate between one and two refreshes. The average looks fine; the picture stutters.</li>
  </ul>
  <div class="vs-demo">
    <div class="vs-top"><span>Refresh rate</span><div class="vs-hz"><button data-hz="60">60Hz</button><button data-hz="120" class="on">120Hz</button><button data-hz="144">144Hz</button></div><small>Slow motion · lines are screen refreshes, squares are game frames</small></div>
    <canvas class="vs-cv" aria-label="How three limiters place frames on screen refreshes"></canvas>
  </div>
  <h3 class="vs-h">My approach</h3>
  <p class="vs-p">No more timer. Wake on every screen refresh and decide whether this one runs a frame:</p>
  <pre class="vs-code">on every screen refresh:
  estimate the screen's Hz from recent refresh gaps
  step = run one frame every N refreshes (keep it ≤ 75 fps)
  fewer than step refreshes since the last frame → skip
  otherwise                                      → run a game frame</pre>
  <table class="vs-tb"><thead><tr><th>Screen</th><th>Frames run</th><th>Spacing</th></tr></thead><tbody>
    <tr><td>60 / 72 / 75Hz</td><td>every refresh</td><td>even</td></tr>
    <tr><td>120Hz</td><td>60</td><td>1 per 2 refreshes, even</td></tr>
    <tr><td>144Hz</td><td>72</td><td>1 per 2 refreshes, even</td></tr>
    <tr><td>165Hz</td><td>55</td><td>1 per 3 refreshes, even</td></tr>
    <tr><td>240Hz</td><td>60</td><td>1 per 4 refreshes, even</td></tr>
  </tbody></table>
  <h3 class="vs-h">Details</h3>
  <ul class="vs-ul vs-small">
    <li>It goes by elapsed time, not by counting refreshes: if the last frame ran long and missed a refresh, the next one catches up instead of waiting another round.</li>
    <li>The refresh rate comes from the median of the shortest cluster of gaps, so the doubled and tripled gaps of a busy game don't skew it; it adapts within about half a second when the screen changes or power saving drops the rate.</li>
    <li>At 90Hz and 100Hz an integer step gives too low a frame rate, so those screens use time accumulation instead: the frame rate holds, but spacing can't be perfectly even.</li>
    <li>The engine replaces this layer in setFrameRate, so once it's installed that call isn't used.</li>
  </ul>` : `
  <h3 class="vs-h">一般人以為的</h3>
  <p class="vs-p">在 Cocos 把幀率設成 60，遊戲就會穩穩跑 60 幀。</p>
  <h3 class="vs-h">實際上</h3>
  <ul class="vs-ul">
    <li><b>設 60：</b>引擎直接交給瀏覽器的 requestAnimationFrame，螢幕刷新幾次就跑幾次。在 120Hz 的手機上會跑到 120 幀，多算一倍，耗電和發熱也跟著上去。</li>
    <li><b>設 60 以外的值：</b>引擎改用計時器，時間到了才排下一次刷新。計時器只要晚一點點，就錯過這一格、只能等下一格，幀與幀的間隔變成一格、兩格交錯。平均幀率看起來沒問題，畫面卻會頓。</li>
  </ul>
  <div class="vs-demo">
    <div class="vs-top"><span>螢幕更新率</span><div class="vs-hz"><button data-hz="60">60Hz</button><button data-hz="120" class="on">120Hz</button><button data-hz="144">144Hz</button></div><small>慢動作示意 · 直線是螢幕刷新，方塊是遊戲跑的那一幀</small></div>
    <canvas class="vs-cv" aria-label="三種限速方式在每次螢幕刷新上跑幀的示意"></canvas>
  </div>
  <h3 class="vs-h">我的做法</h3>
  <p class="vs-p">不再靠計時器。每一次螢幕刷新都醒來，自己決定這一格要不要跑：</p>
  <pre class="vs-code">每次螢幕刷新：
  用最近幾次刷新的間隔，推估螢幕是幾 Hz
  step = 每幾格跑一幀（讓幀率不超過 75）
  離上一幀還不到 step 格 → 這格跳過
  否則                    → 跑遊戲這一幀</pre>
  <table class="vs-tb"><thead><tr><th>螢幕</th><th>跑幾幀</th><th>間隔</th></tr></thead><tbody>
    <tr><td>60 / 72 / 75Hz</td><td>每格都跑</td><td>平均</td></tr>
    <tr><td>120Hz</td><td>60</td><td>每 2 格一幀，平均</td></tr>
    <tr><td>144Hz</td><td>72</td><td>每 2 格一幀，平均</td></tr>
    <tr><td>165Hz</td><td>55</td><td>每 3 格一幀，平均</td></tr>
    <tr><td>240Hz</td><td>60</td><td>每 4 格一幀，平均</td></tr>
  </tbody></table>
  <h3 class="vs-h">細節</h3>
  <ul class="vs-ul vs-small">
    <li>用經過的時間判斷，不是數格子：上一幀做太久、錯過刷新時，下一格就補跑，不會再多等一輪。</li>
    <li>推估更新率時只取最短那一群間隔的中位數，遊戲忙的時候那些兩倍、三倍的間隔不會帶偏；換螢幕、省電降頻時大約半秒內跟上。</li>
    <li>90Hz、100Hz 整除後幀率太低，這種螢幕改用時間累加：幀率保住，但間隔沒辦法完全平均。</li>
    <li>引擎在 setFrameRate 時會換掉這層，所以裝上之後不再呼叫它。</li>
  </ul>`;
function vsyncDemo(root) {
  const cv = root.querySelector('.vs-cv'), g = cv.getContext('2d'), btns = [...root.querySelectorAll('.vs-hz button')];
  const ROWS = [[L('設 60', "Set to 60"), L('原生 rAF：刷新幾次跑幾次', "Native rAF: one frame per refresh"), '#e0ad45'], [L('設其他值', "Other values"), L('計時器：晚一點就等下一格', "Timer: late by a hair, wait a refresh"), '#d9654a'], [L('對齊刷新', "Synced"), L('我的做法：每 step 格跑一幀', "Mine: one frame every step refreshes"), '#3e9a72']];
  const WIN = 0.2, SLOW = 15, LW = 196;   // 0.2 s of refreshes, drawn 15x slower than real time
  let hz = 120, frames = [], seed = 7, raf = 0, cycle = 0, t0 = performance.now();
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  function build() {   // which refresh ticks each row runs a frame on, over one window
    const n = Math.round(WIN * hz), P = 1 / hz, step = Math.max(1, Math.ceil(hz / 75 - 0.05));
    const all = Array.from({ length: n }, (_, i) => i);
    const timer = new Set(); for (let k = 0; k * (1 / 61) < WIN; k++) { const due = k / 61 + (rnd() - 0.5) * 0.004; timer.add(Math.max(0, Math.ceil(due / P - 1e-9))); }
    frames = [all, [...timer].filter((i) => i < n).sort((a, b) => a - b), all.filter((i) => i % step === 0)];
    return n;
  }
  let n = build();
  function size() { const w = cv.clientWidth, h = 3 * 64 + 16, d = Math.min(devicePixelRatio || 1, 2); cv.width = w * d; cv.height = h * d; cv.style.height = h + 'px'; g.setTransform(d, 0, 0, d, 0, 0); }
  size();
  btns.forEach((b) => b.addEventListener('click', () => { btns.forEach((x) => x.classList.toggle('on', x === b)); hz = +b.dataset.hz; n = build(); t0 = performance.now(); }));
  function draw(now) {
    const w = cv.clientWidth, narrow = w < 520, lw = narrow ? 0 : LW, x0 = lw + 10, x1 = w - 14, dx = (x1 - x0) / n;
    const sim = (now - t0) / 1000 / SLOW, k = Math.floor(sim / WIN), head = (sim % WIN) * hz;   // the playhead, in ticks
    if (k !== cycle) { cycle = k; n = build(); }   // each pass draws a fresh run of timer jitter
    g.clearRect(0, 0, w, cv.height);
    ROWS.forEach(([a, b, col], r) => {
      const y = 12 + r * 64, ty = y + (narrow ? 40 : 30);
      g.textBaseline = 'middle';
      if (narrow) { g.font = '700 13px "Noto Sans TC", sans-serif'; g.fillStyle = '#2e2520'; g.fillText(a + ' · ' + b, 10, y + 6); }
      else { g.font = '900 14px "Noto Sans TC", sans-serif'; g.fillStyle = '#2e2520'; g.fillText(a, 10, y + 16); g.font = '500 12px "Noto Sans TC", sans-serif'; g.fillStyle = '#7a6450'; g.fillText(b, 10, y + 36); }
      g.fillStyle = '#e4d9c4'; g.fillRect(x0, ty + 14, x1 - x0, 2);
      for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(46,37,32,.28)'; g.fillRect(x0 + i * dx + dx / 2 - 0.5, ty - 4, 1, 22); }
      const fr = frames[r]; let last = fr[0];
      for (const i of fr) { const on = i <= head; if (on) last = i; g.fillStyle = on ? col : 'rgba(46,37,32,.1)'; const s = Math.min(10, dx * 0.7); g.fillRect(x0 + i * dx + dx / 2 - s / 2, ty + 15 - s / 2, s, s); }
      // the thing on screen: it moves only when a frame runs, so uneven gaps read as a stutter
      const bx = x0 + last * dx + dx / 2; g.fillStyle = col; g.beginPath(); g.arc(bx, ty - 10, 6, 0, 7); g.fill();
    });
    g.fillStyle = 'rgba(217,101,74,.55)'; g.fillRect(x0 + head * dx + dx / 2 - 1, 6, 2, cv.clientHeight - 12);
    raf = requestAnimationFrame(draw);
  }
  raf = requestAnimationFrame(draw);
  addEventListener('resize', size);
  return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); };
}
// stock-backtest: the mechanical paper account against the TAIEX, 2020-01-02 (cash) to 2026-12-01; daily data from 2019,
// the first year is warm-up for the one-year-high rule. Numbers from the repo's results/重測_2020 (v6, dividends left out)
const STOCK_ROWS = [['2020', '+42.9%', '-12.2%', '+21.8%', '-28.7%'], ['2021', '+23.6%', '-16.0%', '+22.3%', '-12.7%'], ['2022', '-2.5%', '-14.2%', '-22.6%', '-31.6%'],
  ['2023', '+34.5%', '-8.6%', '+26.1%', '-7.7%'], ['2024', '+39.5%', '-10.8%', '+29.0%', '-18.7%'], ['2025', '+29.0%', '-14.9%', '+26.9%', '-26.7%'], [L('2026（到 12/1）', "2026 (to 12/1)"), '+63.8%', '-18.4%', '+41.5%', '-27.7%']];
const STOCK_HTML = `
  <table class="bt">
    <thead><tr><th rowspan="2"></th><th colspan="2">${L('策略', 'Strategy')}</th><th colspan="2">${L('加權指數', 'TAIEX')}</th></tr><tr>${L('<th>報酬</th><th>最大回撤</th>', '<th>Return</th><th>Max DD</th>').repeat(2)}</tr></thead>
    <tbody>${STOCK_ROWS.map((r) => `<tr><td>${r[0]}</td>${r.slice(1).map((v, i) => `<td class="${i % 2 ? 'dd' : v[0] === '-' ? 'neg' : 'pos'}">${v}</td>`).join('')}</tr>`).join('')}</tbody>
    <tfoot><tr><td>${L('全期', 'Total')}</td><td class="pos">+596.8%</td><td class="dd">-18.4%</td><td class="pos">+243.3%</td><td class="dd">-31.6%</td></tr>
      <tr><td>${L('年化', 'Annualised')}</td><td class="pos">+32.4%</td><td></td><td class="pos">+19.5%</td><td></td></tr></tfoot>
  </table>
${EN ? `  <p class="tr-note">Starts in cash on 2020-01-02; data from 2019 (the first year is warm-up). Dividends are left out and this is a backtest after the fact, so real results would be worse.</p>
  <h3 class="bt-h">What it does every day</h3>
  <ul class="bt-list">
    <li><b>Scheduled nightly at 22:00</b>pulls market-wide daily bars, institutional flows, margin, monthly revenue and disposition notices, then reruns the screen and the backtest</li>
    <li><b>Rule-based picks</b>one-year highs, accelerating revenue, disposition stocks — fixed, backtestable rules, no hand-picking</li>
    <li><b>A simulated account trades by the rules</b>works out what to buy and sell the next day, and tracks its value against the TAIEX</li>
    <li><b>Telegram bot alerts</b>the day's stocks that fired a signal, the simulated holdings and P&amp;L; plus a pre-open US market note each morning</li>
  </ul>` : `  <p class="tr-note">2020-01-02 從現金開始，資料從 2019 年起（第一年當暖身）。回測沒算股息，是事後回測，實際表現會比較差。</p>
  <h3 class="bt-h">每天在做什麼</h3>
  <ul class="bt-list">
    <li><b>每晚 22:00 自動排程</b>抓全市場日線、法人、融資、月營收、處置股公告，重跑選股和回測</li>
    <li><b>規則選股</b>一年新高、營收加速、處置股，固定規則、可回測，不靠人手判斷</li>
    <li><b>模擬帳戶照規則買賣</b>算出隔天要買、要賣什麼，淨值和加權指數對照</li>
    <li><b>Telegram 機器人推播</b>當天有觸發訊號的股票、模擬帳戶持股與損益；早上另推一則開盤前美股消息</li>
  </ul>`}`;
// traffic-report (private repo): a short flow, three real runs with every plate pixelated, what comes out
const TRAFFIC_HTML = EN ? `
  <div class="tr-flow" aria-label="Flow">
    <div class="tr-node">Dashcam video</div><i></i>
    <div class="tr-node">Extract frames</div><i></i>
    <div class="tr-node tr-ocr">OCR<small>plates · timestamp · street &amp; shop signs</small></div><i></i>
    <div class="tr-split">
      <div class="tr-row"><div class="tr-node">Vote on the plate across frames</div><i></i><div class="tr-out">Key frame<small>red box + zoom</small></div></div>
      <div class="tr-row"><div class="tr-node">Match street names</div><i></i><div class="tr-node tr-g">Google Maps<small>Geocoding / Places</small></div><i></i><div class="tr-out">Address</div></div>
    </div>
  </div>
  <div class="tr-shots">
    <figure><img src="reels/traffic-1.webp" width="720" height="1280" loading="lazy" alt="Evidence image of a roadside car, plate pixelated"><figcaption>Roadside parking</figcaption></figure>
    <figure><img src="reels/traffic-2.webp" width="720" height="1280" loading="lazy" alt="Close-up evidence image, plate pixelated"><figcaption>Close-up</figcaption></figure>
    <figure><img src="reels/traffic-3.webp" width="720" height="1280" loading="lazy" alt="Evidence image of a car far across an intersection, plate pixelated"><figcaption>Across the intersection → Shizheng N. 2nd Rd &amp; Henan Rd Sec. 3</figcaption></figure>
  </div>
  <p class="tr-note">Output: key frames, time taken, plate and address, collected in one report.json. All plates pixelated; private repo.</p>` : `
  <div class="tr-flow" aria-label="流程">
    <div class="tr-node">行車影片</div><i></i>
    <div class="tr-node">抽出畫面</div><i></i>
    <div class="tr-node tr-ocr">OCR 讀字<small>車牌・時間戳・路牌・招牌</small></div><i></i>
    <div class="tr-split">
      <div class="tr-row"><div class="tr-node">多格投票定車牌</div><i></i><div class="tr-out">關鍵影格<small>紅框＋放大</small></div></div>
      <div class="tr-row"><div class="tr-node">路名比對</div><i></i><div class="tr-node tr-g">Google Maps<small>Geocoding / Places</small></div><i></i><div class="tr-out">地址</div></div>
    </div>
  </div>
  <div class="tr-shots">
    <figure><img src="reels/traffic-1.webp" width="720" height="1280" loading="lazy" alt="路邊停車的證據圖，車牌已打馬賽克"><figcaption>路邊停車</figcaption></figure>
    <figure><img src="reels/traffic-2.webp" width="720" height="1280" loading="lazy" alt="近拍的證據圖，車牌已打馬賽克"><figcaption>近拍</figcaption></figure>
    <figure><img src="reels/traffic-3.webp" width="720" height="1280" loading="lazy" alt="路口遠處車輛的證據圖，車牌已打馬賽克"><figcaption>路口遠處 → 市政北二路與河南路三段口</figcaption></figure>
  </div>
  <p class="tr-note">產出：關鍵影格、拍攝時間、車牌、地址，整理成一份 report.json。車牌皆已打馬賽克；私人 repo。</p>`;
// recordings go in ./reels/: src for one video, clips for a sequence (record with mock data: no game names, no internal hosts)
const REELS = {
  model3d: {
    t: L('AI + Tripo + Blender：3D 角色流程', "AI + Tripo + Blender: 3D character pipeline"),
    d: L('Tripo 用原圖生成模型 → Blender 綁骨架、調整動畫 → Cocos 3.3 放進場景、加上 particle 特效並因應角色調整、自寫 shader、比較不同 shader 搭配並調整 material → 套進 3D 魚機遊戲，配上出場動畫與特效。', "Tripo turns the original picture into a model → Blender for rigging and animation → Cocos 3.3 for the scene, particle effects tuned to each character, a custom shader, compared shader combinations and tuned materials → into a 3D fishing game with entrance animations and effects."),
    clips: [   // captions all read "stage: what was done", so the same stage reads the same way
      { src: 'reels/model3d-tripo-beanie.mp4', pair: 'reels/model3d-tripo-beanie-still.webp', cap: L('Tripo：用原圖生成 3D 模型', "Tripo: original picture to 3D model") },
      { src: 'reels/model3d-blender-rig.mp4', cap: L('Blender：綁骨架、調整動畫', "Blender: rigging and animation") },
      { src: 'reels/model3d-blender-knight.mp4', cap: L('Blender：綁骨架、調整動畫', "Blender: rigging and animation") },
      { src: 'reels/model3d-cocos-ogre.mp4', cap: L('Cocos 3.3：放進場景、加上 particle 特效', "Cocos 3.3: into the scene, add particle effects") },
      { src: 'reels/model3d-cocos-particles.mp4', cap: L('Cocos 3.3：放進場景、加上 particle 特效', "Cocos 3.3: into the scene, add particle effects") },
      { src: 'reels/model3d-cocos-zombie.mp4', cap: L('Cocos 3.3：放進場景、加上 particle 特效', "Cocos 3.3: into the scene, add particle effects") },
      { src: 'reels/model3d-cocos-particle-tune2.mp4', pair: 'reels/model3d-cocos-particle-tune.mp4', cap: L('Cocos 3.3：因應角色調整 particle 特效', "Cocos 3.3: tune the particle effects to fit each character") },   // two characters side by side
      { src: 'reels/model3d-cocos-shader.mp4', cap: L('Cocos 3.3：製作地圖場景、自寫角色 shader 並調整 material', "Cocos 3.3: build the map scene, write a character shader and tune materials") },
      { src: 'reels/model3d-cocos-shader-compare.mp4', cap: L('Cocos 3.3：調試不同 shader 搭配，選出角色風格', "Cocos 3.3: try different shader combinations and pick the character look") },
      { src: 'reels/model3d-fish-game.mp4', cap: L('3D 魚機遊戲：套上出場動畫、編排特效', "3D fishing game: entrance animations and effects") },
    ],
  },
  coach: {
    t: L('課到 Kado：教練約課 APP', "Kado: a coach booking app"),
    d: L('為教練約課的需求做的 App，Go 後端加 Expo。學員看教練空檔直接預約，教練處理取消申請。', "An app built for coaches' booking needs, with a Go backend and Expo. Students book straight into a coach's open slots; coaches handle cancellation requests."),
    tall: true,
    clips: [
      { src: 'reels/coach-booking.mp4', cap: L('學員約一堂課', "A student books a class") },
      { src: 'reels/coach-1.png', cap: L('依教練空檔直接預約', "Book straight into open slots") },
      { src: 'reels/coach-2.png', cap: L('確認時段與取消規則再送出', "Check the time and cancellation rules, then send") },
      { src: 'reels/coach-3.png', cap: L('預約完成，首頁立刻看到下一堂', "Booked — the next class shows on the home screen") },
      { src: 'reels/coach-4.png', cap: L('教練處理學員的取消申請', "The coach handles a cancellation request") },
    ],
  },
  perf: {
    t: L('slot-page-perf 實跑', "slot-page-perf in action"), cta: L('▶ 看報告', "▶ See report"),
    d: L('給一個網址，跑出載入、幀率、資源占用三個分數，和依優先度排好的優化清單。下面是一款範例 slot 的實跑報告；分數會隨裝置不同，最好的驗證方式是 clone 下來用你自己的手機跑一次。', "Give it a URL and it scores loading, frame rate and resource use, with a fix list ordered by priority. Below is a real run on a sample slot; scores vary by device, so the best check is to clone it and run it on your own phone."),
    src: null, link: LINKS.perf, linkText: L('GitHub · clone 下來試試 ↗', "GitHub · clone and try it ↗"),
    html: perfReport(),
  },
  stock: {
    t: L('stock-backtest：股票策略回測', "stock-backtest: a stock strategy backtest"), cta: L('▶ 看回測', "▶ See backtest"),
    h: L('台股選股策略回測，每晚自動排程，有訊號就用 Telegram 推播。', "A Taiwan-stock strategy backtest, scheduled nightly, with Telegram alerts when a signal fires."),
    d: L('為自己投資寫的台股選股策略：規則固定、可回測，每晚自動更新並推播。下面是模擬帳戶和加權指數的逐年比較。', "A Taiwan-stock strategy I wrote for my own investing: fixed rules, fully backtestable, updated and pushed nightly. Below, the simulated account against the TAIEX year by year."),
    html: STOCK_HTML,
  },
  traffic: {
    t: L('traffic-report：檢舉專用相機', "traffic-report: a camera for traffic reports"), cta: L('▶ 看成果', "▶ See results"),
    h: L('丟進一支行車影片，自動挑出車牌最清楚的幾格、讀出時間，再從路牌和招牌推出地址。', "Drop in a dashcam video; it picks the frames with the clearest plate, reads the time, then works out the address from street and shop signs."),
    d: L('丟進一支行車影片，自動挑出車牌最清楚的關鍵影格、讀出時間，再從路牌和招牌推出地址。下面是三支實際影片跑出來的結果。', "Drop in a dashcam video; it picks the key frames where the plate is clearest, reads the time, then works out the address from street and shop signs. Below are results from three real videos."),
    wide: true, html: TRAFFIC_HTML,
  },
  vsync: {
    t: L('讓每一幀都對齊螢幕刷新', "Line every frame up with the screen refresh"), cta: L('▶ 看原理', "▶ How it works"),
    h: L('FPS 顯示 60 不代表順，還要看每一幀的間隔是不是一樣長。', "60 on the FPS counter isn't smooth unless every frame interval is the same length."),
    d: L('Cocos 2.4 的幀率限速，在高更新率螢幕上會多跑一倍，改了設定又會忽快忽慢。我把它改成每次螢幕刷新都自己決定這一格要不要跑，讓每一幀的間隔一樣長。', "Cocos 2.4's frame-rate limiter runs twice the frames on high-refresh screens, and changing the setting makes it stutter. I rewrote it so each screen refresh decides for itself whether to run a frame, keeping every interval the same."),
    html: VSYNC_HTML, mount: vsyncDemo,
  },
  art: {
    t: L('art-preflight：美術交件前的健檢', "art-preflight: a check-up before art handoff"), cta: L('▶ 看報告', "▶ See report"),
    h: L('交件前跑一次，不開遊戲就找出吃記憶體、拖慢載入、壓低幀率的美術資源，附可省多少；無損的直接修好，問題留在美術端解決。', "Run it before handing off art: without opening the game, it finds assets that eat memory, slow loading or drag the frame rate, with how much each would save; lossless fixes are applied, the rest goes back to the artists."),
    d: L('讀 Spine、圖集、圖片、音效就算，不用開遊戲：列出問題在哪、算式和改法，能自動改的改完逐格比對畫面不變才寫出。下面是兩款老虎機的完整報告，往下滑看。', "Reads Spine, atlases, images and audio — no need to open the game: lists where each issue is, the math and the fix; auto-fixes are only written after a frame-by-frame diff shows the screen unchanged. Below are full reports for two slot games; scroll down."),
    wide: true, link: 'https://github.com/derpyhsu/art-preflight', linkText: L('GitHub · clone 下來試試 ↗', "GitHub · clone and try it ↗"),
    html: artReport(),
  },
};
const sheet = document.getElementById('sheet'), sheetBody = sheet.querySelector('.body');
const derpyMini = '<div class="derpy"><i>D</i><i>E</i><i>R</i><i>P</i><i>Y</i></div>';
function openSheet(html, wide = false) { sheetBody.innerHTML = html; sheet.classList.toggle('wide', wide); sheet.classList.add('on'); }   // wide: long report pictures, read near 1:1
let sheetStop = null;   // a live demo inside the sheet stops when the sheet closes
function closeSheet() { sheetStop?.(); sheetStop = null; sheet.classList.remove('on'); setTimeout(() => { if (!sheet.classList.contains('on')) sheetBody.innerHTML = ''; }, 350); }
sheet.addEventListener('click', (e) => { if (e.target === sheet || e.target.closest('.x')) closeSheet(); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });
const clipMedia = (c) => {
  if (c.pair) return `<div class="pair">${clipMedia(c.pair)}${clipMedia({ ...c, pair: null })}</div>`;   // something beside the clip in the same step: a still, or another clip
  const src = c.src || c, lift = c.lift ? ` class="lift" style="--lift:${c.lift}"` : '';
  return /\.mp4($|\?)/i.test(src)
    ? `<video${lift} src="${src}" autoplay muted loop playsinline></video>`
    : `<img${lift} src="${src}" alt="">`;
};
function openReel(key) {
  const r = REELS[key]; if (!r) return;
  const clips = r.clips?.length ? r.clips : (r.src ? [{ src: r.src, cap: '' }] : null);
  const soon = `<div class="soon">${derpyMini}<div>${L('實錄準備中', 'Recording on the way')}</div><small>${L('會用示意資料錄製，不含遊戲名稱與內部網址。', 'Recorded with mock data, without game names or internal URLs.')}</small></div>`;
  const link = r.link ? `<div class="acts"><a class="main" href="${r.link}" target="_blank" rel="noopener">${r.linkText || 'GitHub ↗'}</a></div>` : '';
  if (r.html) { openSheet(`<h2>${r.t}</h2><p class="sub">${r.d}</p>${r.html}${link}`, !!r.wide); sheetStop?.(); sheetStop = r.mount?.(sheetBody) || null; return; }
  if (!clips) { openSheet(`<h2>${r.t}</h2><p class="sub">${r.d}</p><div class="screen">${soon}</div>${link}`); return; }
  const steps = clips.map((c, i) => `<button type="button" data-i="${i}" class="${i ? '' : 'on'}" aria-label="${c.cap || i + 1}">${i + 1}</button>`).join('');
  openSheet(`<h2>${r.t}</h2><p class="sub">${r.d}</p><div class="screen clips${r.tall ? ' tall' : ''}">${clipMedia(clips[0])}</div><div class="clipbar"><div class="steps">${steps}</div><p class="cap">${clips[0].cap || ''}</p></div>${link}`, !r.tall);
  const screen = sheetBody.querySelector('.screen'), cap = sheetBody.querySelector('.cap');
  sheetBody.querySelectorAll('.steps button').forEach((b) => b.addEventListener('click', () => {
    const c = clips[+b.dataset.i];
    sheetBody.querySelectorAll('.steps button').forEach((x) => x.classList.toggle('on', x === b));
    screen.innerHTML = clipMedia(c);
    if (cap) cap.textContent = c.cap || '';
  }));
}
// popups with numbered pages (1 2 3 …): the wheel turns the page. Over the picture or the page bar it always does;
// elsewhere only once the popup can't scroll any further that way. One gesture = one page (trackpads keep firing, so
// wait for the wheel to go quiet before the next turn)
{
  let lockUntil = 0, quietAt = 0;
  sheetBody.addEventListener('wheel', (e) => {
    const btns = [...sheetBody.querySelectorAll('.steps button')];
    if (btns.length < 2 || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
    const down = e.deltaY > 0, onMedia = !!e.target.closest('.screen, .clipbar');
    const atEdge = down ? sheetBody.scrollTop + sheetBody.clientHeight >= sheetBody.scrollHeight - 2 : sheetBody.scrollTop <= 0;
    if (!onMedia && !atEdge) return;
    const i = btns.findIndex((b) => b.classList.contains('on')), j = i + (down ? 1 : -1);
    if (j < 0 || j >= btns.length) return;   // first / last page: leave the wheel alone
    e.preventDefault();
    const now = performance.now(), quiet = now - quietAt > 160; quietAt = now;
    if (!quiet || now < lockUntil) return;   // still the same swipe, or just turned
    lockUntil = now + 350; btns[j].click();
  }, { passive: false });
}
const CONTACT = EN ? `<h2>Derpy Hsu</h2><p class="sub">Frontend · Full-stack · Cocos games · AI engineering. Currently focused on bringing AI agents into team development workflows; looking for a full-time role.</p>
  <div class="reach"><dl><dt>Email</dt><dd><a href="mailto:arowbeast@gmail.com">arowbeast@gmail.com</a></dd><dt>GitHub</dt><dd><a href="https://github.com/derpyhsu" target="_blank" rel="noopener">github.com/derpyhsu</a></dd><dt>Telegram</dt><dd><a href="https://t.me/the_real_derpy" target="_blank" rel="noopener">@the_real_derpy</a></dd><dt>Location</dt><dd>Taichung, Taiwan</dd></dl><figure class="qr"><img src="reels/tg-qr.svg" alt="Telegram QR code" width="132" height="132"><figcaption>Scan to chat on Telegram</figcaption></figure></div>
  <div class="acts"><a class="main" href="mailto:arowbeast@gmail.com?subject=${encodeURIComponent("From Derpy's portfolio")}">Email me</a><a href="https://t.me/the_real_derpy" target="_blank" rel="noopener">Telegram ↗</a><a href="https://github.com/derpyhsu" target="_blank" rel="noopener">GitHub ↗</a></div>` : `<h2>徐子桓 · Derpy</h2><p class="sub">前端 · 全端 · Cocos 遊戲 · AI 工程化。目前專注把 AI agent 落地到團隊開發流程；尋找全職機會。</p>
  <div class="reach"><dl><dt>Email</dt><dd><a href="mailto:arowbeast@gmail.com">arowbeast@gmail.com</a></dd><dt>GitHub</dt><dd><a href="https://github.com/derpyhsu" target="_blank" rel="noopener">github.com/derpyhsu</a></dd><dt>Telegram</dt><dd><a href="https://t.me/the_real_derpy" target="_blank" rel="noopener">@the_real_derpy</a></dd><dt>地點</dt><dd>台中</dd></dl><figure class="qr"><img src="reels/tg-qr.svg" alt="Telegram QR code" width="132" height="132"><figcaption>手機掃描，用 Telegram 聊</figcaption></figure></div>
  <div class="acts"><a class="main" href="mailto:arowbeast@gmail.com?subject=${encodeURIComponent("From Derpy's portfolio")}">寫信給我</a><a href="https://t.me/the_real_derpy" target="_blank" rel="noopener">Telegram ↗</a><a href="https://github.com/derpyhsu" target="_blank" rel="noopener">GitHub ↗</a></div>`;
document.getElementById('talk').addEventListener('click', () => openSheet(CONTACT));

// every piece that opens something (and the project boards) carries its name on a small floating tag from the moment it stands up, no hover needed; it replaced the red glints
// (info.tag); the tag steps aside while the hover tip is showing for that same piece
const tags = [];
for (const info of new Set(picks.map((o) => o.userData.pick))) {
  if (!info.tag) continue;
  const card = info.h.pivot.children[0]; card.updateMatrixWorld(true);
  const inv = card.matrixWorld.clone().invert(), box = new THREE.Box3(), m4 = new THREE.Matrix4();
  card.traverse((m) => { if (!m.isMesh) return; m.geometry.computeBoundingBox(); box.union(m.geometry.boundingBox.clone().applyMatrix4(m4.multiplyMatrices(inv, m.matrixWorld))); });
  const el = document.createElement('div'); el.className = 'ptag'; el.textContent = info.tag; layer.appendChild(el);
  tags.push({ h: info.h, card, el, top: new THREE.Vector3((box.min.x + box.max.x) / 2, box.max.y, (box.min.z + box.max.z) / 2), on: false });
}
const _tp = new THREE.Vector3();
H.onStep((t) => {
  const r = H.renderer.domElement.getBoundingClientRect(), open = sheet.classList.contains('on');
  for (const g of tags) {
    const show = !open && g.h.group.visible && g.h.p > 0.85 && reelH !== g.h;
    if (show !== g.on) { g.on = show; g.el.classList.toggle('on', show); }
    if (!show) continue;
    _tp.copy(g.top); g.card.localToWorld(_tp); _tp.project(H.camera);
    g.el.style.transform = `translate(${r.left + (_tp.x * 0.5 + 0.5) * r.width}px, ${r.top + (-_tp.y * 0.5 + 0.5) * r.height}px) translate(-50%, calc(-100% - 10px - ${3 * Math.sin(t * 1.8 + g.top.x)}px))`;
  }
});

// warm up behind the loading screen: upload every print and compile every shader now, so no page turn stalls on a
// first-time texture upload or shader compile later
async function prewarm() {
  const R = H.renderer, vis = allPieces.map((h) => h.group.visible);
  allPieces.forEach((h) => (h.group.visible = true));
  H.scene.traverse((o) => { const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []; for (const m of ms) for (const k of ['map', 'normalMap', 'roughnessMap', 'alphaMap', 'bumpMap', 'emissiveMap']) if (m[k]) R.initTexture(m[k]); });
  try { await R.compileAsync(H.scene, H.camera); } catch (e) { /* older drivers: compile happens on first draw instead */ }
  allPieces.forEach((h, i) => (h.group.visible = vis[i]));
}
await prewarm();
H.start();
H.setPixelCap?.(prCap);   // H.setPixelCap exists only once the harness has started: the cap set above was a no-op, so phones drew at 2x
{ const ld = document.getElementById('loading'); if (ld) { ld.classList.add('done'); setTimeout(() => ld.remove(), 800); } }
// ?fps: a small frame-rate readout, for checking on a real device
if (new URLSearchParams(location.search).has('fps')) {
  const el = Object.assign(document.createElement('div'), { style: 'position:fixed;left:10px;top:50px;z-index:20;font:700 12px/1.4 monospace;color:#fff;background:rgba(0,0,0,.6);padding:6px 8px;border-radius:4px;pointer-events:none' });
  document.body.appendChild(el); let n = 0, t0 = performance.now(), worst = 0, last = t0;
  const f = (t) => { n++; worst = Math.max(worst, t - last); last = t; if (t - t0 > 1000) { el.textContent = `${Math.round(n * 1000 / (t - t0))} fps · 最慢一格 ${Math.round(worst)}ms · ${H.renderer.domElement.width}px · 倍率 ${prCap} · ${PHONE ? '手機' : '桌機'}設定`; n = 0; t0 = t; worst = 0; } requestAnimationFrame(f); };
  requestAnimationFrame(f);
}
H.cue(0.25, () => { setChapter(0, 0); caption(0); });
{ const m = /^#ch(\d)$/.exec(location.hash), n = m ? +m[1] : 0;   // back from the language switch: return to the chapter it was on
  if (m) history.replaceState(null, '', location.pathname + location.search);
  if (n > 0 && n < POSES.length) H.cue(0.9, () => go(n)); }
window.__portfolio = { go, openReel, get cur() { return cur; } };
if (new URLSearchParams(location.search).has('debug')) Object.assign(window.__portfolio, { H, pieces, openReel });

