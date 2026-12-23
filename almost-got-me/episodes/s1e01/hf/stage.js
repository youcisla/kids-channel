import * as THREE from 'three';
import { makeNora, makeSlick } from '/lib3d/cast3d.js';
window.THREE = THREE;

const W = 1080, H = 1920;
const timing = await (await fetch('/episodes/s1e01/timing.json', { cache: 'no-store' })).json();
const LINES = timing.lines, lineById = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = timing.duration;
const $ = id => document.getElementById(id);
const ui = { chapter: $('chapter'), kicker: $('chapter-kicker'), title: $('chapter-title'), sub: $('chapter-sub'), stamp: $('stamp'), captions: $('captions') };

const renderer = new THREE.WebGLRenderer({ canvas: $('stage'), antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0x0b0908, 1); renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b0908); scene.fog = new THREE.Fog(0x0b0908, 17, 42);
const camera = new THREE.PerspectiveCamera(34, W / H, 0.1, 90);
scene.add(new THREE.HemisphereLight(0xfff0d8, 0x3a2c22, 1.55));
const keyLight = new THREE.DirectionalLight(0xfff1da, 2.0); keyLight.position.set(-3, 8, 7.5); scene.add(keyLight);
const fillLight = new THREE.DirectionalLight(0x5fe6ef, 0.62); fillLight.position.set(5, 4, 5); scene.add(fillLight);
const rimLight = new THREE.DirectionalLight(0xff8a4c, 0.7); rimLight.position.set(0, 4, -6); scene.add(rimLight);

const clamp01 = x => Math.max(0, Math.min(1, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const ease = x => x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;

function canvasTex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function mono(g, text, x, y, size, color = '#FFE14D', weight = 700, align = 'left') { g.font = `${weight} ${size}px Consolas, 'Courier New', monospace`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x, y); }
function sans(g, text, x, y, size, color = '#fff', weight = 700, align = 'left') { g.font = `${weight} ${size}px 'Trebuchet MS', Arial, sans-serif`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x, y); }
function serif(g, text, x, y, size, color = '#fff', weight = 700, align = 'left', italic = false) { g.font = `${italic ? 'italic ' : ''}${weight} ${size}px Georgia, 'Times New Roman', serif`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x, y); }

// ---------------------------------------------------------------------------
// Style-A portrait set: parcel corner with a giant phone billboard
// ---------------------------------------------------------------------------
const wallTex = canvasTex(1400, 1400, (g, w, h) => {
  const gr = g.createRadialGradient(w * 0.5, h * 0.55, 60, w * 0.5, h * 0.55, w * 0.72);
  gr.addColorStop(0, '#2b1b11'); gr.addColorStop(0.55, '#17110d'); gr.addColorStop(1, '#0b0908');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,240,215,.10)';
  for (let y = 26; y < h; y += 38) for (let x = 26; x < w; x += 38) { g.beginPath(); g.arc(x, y, 2.1, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(95,230,239,.10)'; g.lineWidth = 3;
  for (let r = 160; r < 820; r += 130) { g.beginPath(); g.arc(w * 0.5, h * 0.58, r, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); }
  mono(g, 'S1E01 · THE PARCEL THAT WASN\'T', 46, 40, 22, 'rgba(243,230,201,.35)');
});
const wall = new THREE.Mesh(new THREE.PlaneGeometry(24, 20), new THREE.MeshBasicMaterial({ map: wallTex })); wall.position.set(0, 6.4, -3.5); scene.add(wall);
const floorTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#100d0b'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,235,205,.10)'; for (let y = 16; y < h; y += 32) for (let x = 16; x < w; x += 32) { g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); } });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ map: floorTex })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
const rugTex = canvasTex(1024, 1024, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(28,22,17,.86)'; g.beginPath(); g.arc(512, 512, 500, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#5fe6ef'; g.lineWidth = 15; g.beginPath(); g.arc(512, 512, 470, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = 'rgba(243,230,201,.5)'; g.lineWidth = 7; g.beginPath(); g.arc(512, 512, 420, 0, Math.PI * 2); g.stroke();
  g.setLineDash([18, 16]); g.strokeStyle = 'rgba(255,93,71,.65)'; g.lineWidth = 6; g.beginPath(); g.arc(512, 512, 350, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
  mono(g, 'S1E01 · THE PARCEL THAT WASN\'T', 512, 490, 46, '#f3e6c9', 700, 'center'); mono(g, 'PAUSE · CHECK · DON\'T TAP', 512, 550, 34, '#5fe6ef', 700, 'center');
});
const rug = new THREE.Mesh(new THREE.CircleGeometry(2.75, 64), new THREE.MeshBasicMaterial({ map: rugTex, transparent: true })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.012, 0.35); scene.add(rug);

const edgeMat = new THREE.LineBasicMaterial({ color: 0x0d0a08 });
function propBox(geo, color, pos, parent, edge = true) { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color })); m.position.set(...pos); if (edge) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat)); parent.add(m); return m; }

// Door (left back)
{
  const g = new THREE.Group(); g.position.set(-2.05, 0, -2.3); scene.add(g);
  propBox(new THREE.BoxGeometry(0.16, 3.6, 0.24), 0xe6d4b0, [-0.76, 1.8, 0], g);
  propBox(new THREE.BoxGeometry(0.16, 3.6, 0.24), 0xe6d4b0, [0.76, 1.8, 0], g);
  propBox(new THREE.BoxGeometry(1.7, 0.2, 0.24), 0xe6d4b0, [0, 3.5, 0], g);
  const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 3.36), new THREE.MeshLambertMaterial({ color: 0x3a2a1c })); panel.position.set(0, 1.7, -0.05); g.add(panel);
  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.34), new THREE.MeshBasicMaterial({ map: canvasTex(430, 170, (c, w, h) => { c.fillStyle = '#f3e6c9'; c.fillRect(0, 0, w, h); c.strokeStyle = '#172033'; c.lineWidth = 8; c.strokeRect(5, 5, w - 10, h - 10); mono(c, 'APT 01', w / 2, 60, 42, '#172033', 700, 'center'); mono(c, 'DELIVERIES', w / 2, 118, 30, '#9b2c24', 700, 'center'); }) })); label.position.set(0, 2.75, 0.08); g.add(label);
}
// Parcel stack (right foreground)
{
  const g = new THREE.Group(); g.position.set(1.75, 0, -1.0); scene.add(g);
  propBox(new THREE.BoxGeometry(1.15, 0.9, 0.95), 0xb9854f, [0, 0.45, 0], g);
  propBox(new THREE.BoxGeometry(0.8, 0.6, 0.72), 0xc9955c, [0.06, 1.2, 0.02], g);
  propBox(new THREE.BoxGeometry(1.17, 0.12, 0.14), 0xe8d7ae, [0, 0.9, 0.42], g, false);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.32), new THREE.MeshBasicMaterial({ map: canvasTex(380, 240, (c, w, h) => { c.fillStyle = '#f3e6c9'; c.fillRect(0, 0, w, h); c.strokeStyle = '#172033'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); mono(c, 'TO: NORA', 24, 64, 38, '#172033'); mono(c, 'SHOES?', 24, 124, 44, '#9b2c24'); mono(c, 'TRACKING: …', 24, 186, 28, '#3f4b64'); }) })); lab.position.set(-0.16, 0.5, 0.49); g.add(lab);
}
// Giant phone billboard (center back)
function phoneScreen(tag, lines, accent, foot) {
  return canvasTex(700, 1080, (g, w, h) => {
    g.fillStyle = '#0b111d'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#131e31'; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 44); g.fill();
    g.strokeStyle = accent; g.lineWidth = 12; g.beginPath(); g.roundRect(26, 26, w - 52, h - 52, 36); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.roundRect(w / 2 - 70, 38, 140, 14, 7); g.fill();
    mono(g, tag, w / 2, 108, 30, accent, 700, 'center');
    let yy = 220; for (const ln of lines) { const sz = ln.length > 17 ? 52 : 62; sans(g, ln, w / 2, yy, sz, '#fff', 700, 'center'); yy += 104; }
    if (foot) mono(g, foot, w / 2, h - 88, 30, accent, 700, 'center');
  });
}
const PHONE_TEX = {
  msg: phoneScreen('MESSAGES · UNKNOWN SENDER', ['Your parcel', 'is stuck.', 'Pay £1.99 →', 'track-parcel-fast.site'], '#ff7059', 'tap the link'),
  link: phoneScreen('track-parcel-fast.site', ['PARCEL ON HOLD', 'Pay £1.99', 'Tap to pay now'], '#ff7059', 'looks close enough?'),
  card: phoneScreen('PARCEL ON HOLD · PAY £1.99', ['Enter card', 'CARD NUMBER', '•••• •••• ••••', 'EXPIRY · CVV'], '#ff7059', 'the page wants her card'),
  app: phoneScreen('CARRIER APP · OPENED BY NORA', ['OUT FOR', 'DELIVERY', 'NO FEE', '✓ ON ITS WAY'], '#5ee08a', 'checked yourself'),
  tell: phoneScreen('THE WHOLE COSTUME', ['SURPRISE TEXT', '+ A LITTLE PANIC', '+ A PAY LINK', '= THE WHOLE COSTUME'], '#FFE14D', 'pause right there'),
  cta: phoneScreen("S1E01 · THE PARCEL THAT WASN'T", ['Slick, your box', 'has legs.', 'Send this to', 'someone waiting.'], '#5fe6ef', "don't tap the link"),
  idle: phoneScreen('01 · PARCEL', ['tracking?', 'check the', "carrier's own app"], '#5fe6ef', 'trap 01'),
};
const phoneBoard = new THREE.Group(); phoneBoard.position.set(0, 1.78, -2.25); scene.add(phoneBoard);
{
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.16, 3.2), new THREE.MeshBasicMaterial({ color: 0x5fe6ef, transparent: true, opacity: 0.16 })); glow.position.z = -0.08; phoneBoard.add(glow);
  const body = new THREE.Mesh(new THREE.BoxGeometry(1.98, 3.04, 0.12), new THREE.MeshLambertMaterial({ color: 0x1c2438 })); phoneBoard.add(body);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.84, 2.88), new THREE.MeshBasicMaterial({ map: PHONE_TEX.msg })); scr.position.z = 0.07; phoneBoard.add(scr); phoneBoard.userData.scr = scr; phoneBoard.userData.glow = glow;
}
// Held phone prop
const heldTex = {
  msg: canvasTex(360, 680, (g, w, h) => { g.fillStyle = '#0c1220'; g.fillRect(0, 0, w, h); g.fillStyle = '#16233c'; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 36); g.fill(); g.strokeStyle = '#ff7059'; g.lineWidth = 8; g.stroke(); mono(g, 'UNKNOWN SENDER', w / 2, 70, 26, '#ff7059', 700, 'center'); sans(g, 'PARCEL STUCK', w / 2, 200, 44, '#fff', 700, 'center'); sans(g, 'PAY £1.99', w / 2, 290, 56, '#FFE14D', 700, 'center'); sans(g, 'tap the link →', w / 2, 410, 34, '#f3e6c9', 700, 'center'); }),
  link: canvasTex(360, 680, (g, w, h) => { g.fillStyle = '#0c1220'; g.fillRect(0, 0, w, h); g.fillStyle = '#16233c'; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 36); g.fill(); g.strokeStyle = '#ff7059'; g.lineWidth = 8; g.stroke(); mono(g, 'track-parcel-fast.site', w / 2, 70, 23, '#ff7059', 700, 'center'); sans(g, 'PARCEL ON HOLD', w / 2, 190, 36, '#fff', 700, 'center'); sans(g, 'Pay £1.99', w / 2, 276, 52, '#FFE14D', 700, 'center'); sans(g, 'tap to pay →', w / 2, 390, 34, '#f3e6c9', 700, 'center'); }),
  card: canvasTex(360, 680, (g, w, h) => { g.fillStyle = '#0c1220'; g.fillRect(0, 0, w, h); g.fillStyle = '#16233c'; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 36); g.fill(); g.strokeStyle = '#ff7059'; g.lineWidth = 10; g.stroke(); mono(g, 'PARCEL ON HOLD', w / 2, 70, 26, '#ff7059', 700, 'center'); sans(g, 'CARD NUMBER', w / 2, 186, 36, '#fff', 700, 'center'); sans(g, '•••• ••••', w / 2, 256, 48, '#FFE14D', 700, 'center'); sans(g, 'EXPIRY · CVV', w / 2, 344, 32, '#f3e6c9', 700, 'center'); sans(g, 'wants her card', w / 2, 460, 32, '#ff7059', 700, 'center'); }),
  app: canvasTex(360, 680, (g, w, h) => { g.fillStyle = '#0c1220'; g.fillRect(0, 0, w, h); g.fillStyle = '#16233c'; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 36); g.fill(); g.strokeStyle = '#5ee08a'; g.lineWidth = 8; g.stroke(); mono(g, 'CARRIER APP', w / 2, 70, 28, '#5ee08a', 700, 'center'); sans(g, 'OUT FOR', w / 2, 206, 48, '#fff', 700, 'center'); sans(g, 'DELIVERY', w / 2, 270, 48, '#fff', 700, 'center'); sans(g, 'NO FEE', w / 2, 380, 56, '#5ee08a', 700, 'center'); sans(g, '✓ on its way', w / 2, 486, 34, '#f3e6c9', 700, 'center'); }),
};
const phone = new THREE.Group();
{
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.84, 0.06), new THREE.MeshLambertMaterial({ color: 0x1c2438 })); phone.add(body);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.72), new THREE.MeshBasicMaterial({ map: heldTex.msg })); scr.position.z = 0.033; phone.add(scr); phone.userData.scr = scr; scene.add(phone);
}
// Message burst cards ("thousands of people")
const burst = [];
{
  const tex = canvasTex(560, 300, (g, w, h) => { g.fillStyle = '#14100d'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ff7059'; g.lineWidth = 12; g.strokeRect(8, 8, w - 16, h - 16); mono(g, 'UNKNOWN SENDER', w / 2, 62, 26, '#ff7059', 700, 'center'); sans(g, 'PARCEL STUCK', w / 2, 140, 44, '#fff', 700, 'center'); sans(g, 'PAY £1.99 →', w / 2, 216, 46, '#FFE14D', 700, 'center'); });
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.44), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })); m.visible = false; scene.add(m); burst.push(m); }
}
// Slick's cardboard box costume (CTA gag)
const boxCostume = new THREE.Group(); boxCostume.visible = false; scene.add(boxCostume);
{
  const kraft = 0xb9854f, edge = new THREE.LineBasicMaterial({ color: 0x2a1b0e });
  const add = (geo, color, pos, rot = [0, 0, 0]) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color, side: THREE.DoubleSide })); m.position.set(...pos); m.rotation.set(...rot); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edge)); boxCostume.add(m); return m; };
  const w = 1.24, h = 1.22, d = 1.0;
  add(new THREE.BoxGeometry(w, h, 0.05), kraft, [0, 0, d / 2]); add(new THREE.BoxGeometry(w, h, 0.05), kraft, [0, 0, -d / 2]);
  add(new THREE.BoxGeometry(0.05, h, d), kraft, [-w / 2, 0, 0]); add(new THREE.BoxGeometry(0.05, h, d), kraft, [w / 2, 0, 0]);
  add(new THREE.BoxGeometry(0.16, h, 0.06), 0xe8d7ae, [0, 0, d / 2 + 0.04]);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.33), new THREE.MeshBasicMaterial({ map: canvasTex(400, 250, (c, cw, ch) => { c.fillStyle = '#f3e6c9'; c.fillRect(0, 0, cw, ch); c.strokeStyle = '#172033'; c.lineWidth = 9; c.strokeRect(6, 6, cw - 12, ch - 12); mono(c, 'TO: NORA', 26, 66, 40, '#172033'); mono(c, 'SHOES?', 26, 130, 46, '#9b2c24'); mono(c, 'TRACKING: …', 26, 198, 28, '#3f4b64'); }) })); lab.position.set(-0.28, -0.24, d / 2 + 0.032); boxCostume.add(lab);
}
// Garland
{
  const cols = [0xffd35a, 0xff5d47, 0x5fe6ef, 0xf5b942];
  for (let i = 0; i < 11; i++) { const x = -2.5 + i * 0.5, y = 5.25 - Math.abs(i - 5) * 0.06; const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: cols[i % 4] })); b.position.set(x, y, -2.9); scene.add(b); }
}

// ---------------------------------------------------------------------------
// Cast, timing helpers, choreography
// ---------------------------------------------------------------------------
const nora = makeNora(); scene.add(nora);
const slick = makeSlick(); slick.scale.setScalar(0.88); scene.add(slick);
const wordsById = Object.fromEntries(LINES.map(l => [l.id, l.words]));
function wt(id, word, occ = 1) { const target = word.toLowerCase().replace(/[^a-z0-9']/g, ''); let n = 0; for (const w of (wordsById[id] || [])) if (w.text.toLowerCase().replace(/[^a-z0-9']/g, '') === target) { n++; if (n === occ) return w.start; } return lineById[id].start + 0.5; }
function mouthAt(t) {
  for (const L of LINES) { if (t < L.start - 0.03 || t > L.end + 0.06) continue; for (const c of (L.chars || [])) { if (t >= c.start - 0.025 && t <= c.end + 0.03) { const k = c.ch.toLowerCase(); if ('aeo'.includes(k)) return 0.95; if ('iu'.includes(k)) return 0.78; if (k === 'y') return 0.62; if ('mbp'.includes(k)) return 0.08; if ('fv'.includes(k)) return 0.24; if (' ,.!?;:—-\'"“”‘’…'.includes(k)) return 0.04; if (k === 'w') return 0.35; return 0.46; } } }
  return 0;
}
const N = LINES.length;
const BOUNDS = LINES.map((l, i) => [i === 0 ? 0 : (LINES[i - 1].end + l.start) / 2, i === N - 1 ? DUR : (l.end + LINES[i + 1].start) / 2]);
const STOPS = Array.from({ length: N }, () => ({ nx: -1.1, nz: 0.2, nry: 0.22, sx: 1.1, sz: -0.15, sry: -0.25 }));
function sceneIndexAt(t) { for (let i = 0; i < N; i++) if (t < BOUNDS[i][1]) return i; return N - 1; }

function updateCast(t, idx, phoneShot) {
  const mouth = mouthAt(t), stop = STOPS[idx], line = LINES[idx];
  let nx = stop.nx, nz = stop.nz, nry = stop.nry, ny = 0, nwalk = null;
  let sx = stop.sx, sz = stop.sz, sry = stop.sry, sy = 0, swalk = null;
  if (phoneShot) { nx = -3.4; sx = 3.4; }
  if (t < 1.04) { const k = ease(seg(t, 0.02, 1.0)); nx = lerp(-1.72, -1.1, k); sx = lerp(1.72, 1.1, k); if (t > 0.04 && t < 0.99) { nwalk = (t - 0.02) * 12; swalk = (t - 0.02) * 12; } }
  let np = { handL: [-0.95, 1.05, 0.3], handR: [0.95, 1.15, 0.4], smile: 0.3, brow: 0.1, tilt: 0.1, lidL: 0.12, lidR: 0.12, lookX: 0, lookY: 0, lean: 0, headTilt: 0, headTurn: 0, open: mouth * 0.95 + 0.02 };
  let sp = { handL: [-1.15, 2.15, 0.25], handR: [1.15, 2.15, 0.25], bendL: 0.35, bendR: -0.35, smile: 0.55, tilt: 0.5, lidL: 0.5, lidR: 0.42, lookX: 0, lookY: 0, maskSlip: 0, lean: 0, headTilt: 0, headTurn: 0, open: mouth * 0.85 + 0.03 };

  if (idx === 0) { // hook
    const pay = wt('01_hook', 'pay');
    np.handR = [0.76, 2.5 + 0.04 * Math.sin(t * 6), 0.56]; np.lookX = 0.04; np.lookY = -0.3; np.headTurn = 0.08; np.tilt = 0.24; np.brow = t > pay ? 0.95 : 0.75; np.smile = -0.05; np.lidL = np.lidR = 0.15;
    sp.smile = 0.95; sp.brow = 0.72; sp.tilt = -0.25; sp.lookX = -0.5; sp.headTurn = -0.12; sp.handL = [-1.1, 2.42, 0.32]; sp.handR = [1.18, 2.68 + 0.07 * Math.sin(t * 5), 0.38]; sp.lean = 0.04 * Math.sin(t * 3.2); sp.headTilt = 0.05 * Math.sin(t * 4); sy = 0.035 * Math.abs(Math.sin(t * 4.2));
  } else if (idx === 1) { // chase 1
    const lands = wt('02_chase', 'lands'), how = wt('02_chase', 'how'), didnt = wt('02_chase', "didn't");
    const excited = t > lands - 0.1 && t < how - 0.15;
    np.handR = [0.76, 2.5 + 0.04 * Math.sin(t * 5), 0.56]; np.lookX = excited ? 0.02 : (t >= how - 0.15 ? 0.3 : 0.04); np.lookY = t >= how - 0.15 ? 0.12 : -0.3; np.headTurn = t >= how - 0.15 ? 0.18 : 0.08; np.brow = t >= how - 0.15 ? 0.85 : 0.45; np.smile = excited ? 0.8 : (t >= how - 0.15 ? 0.15 : 0.45); np.lidL = np.lidR = excited ? 0.04 : 0.15; np.tilt = t >= how - 0.15 ? 0.38 : 0.2; if (t > didnt - 0.1) np.headTilt = 0.07 * Math.sin(seg(t, didnt, didnt + 0.6) * Math.PI); if (excited) ny = 0.05 * Math.abs(Math.sin((t - lands) * 7));
    sp.smile = 0.85; sp.brow = 0.68; sp.tilt = 0.2; sp.lookX = -0.55; sp.lookY = -0.12; sp.headTurn = -0.12; sp.handL = [-0.28, 2.4 + 0.05 * Math.sin(t * 12), 0.46]; sp.handR = [0.28, 2.4 - 0.05 * Math.sin(t * 12), 0.46]; sp.bendL = 0.5; sp.bendR = -0.5; sp.lean = 0.05 + 0.02 * Math.sin(t * 3);
  } else if (idx === 2) { // chase 2
    const thousands = wt('03_chase', 'thousands'), today = wt('03_chase', 'today'), link = wt('03_chase', 'link'), small = wt('03_chase', 'small'), problem = wt('03_chase', 'problem'), card = wt('03_chase', 'card');
    const burstT = t > thousands - 0.15 && t < today + 0.9;
    np.handR = burstT ? [0.76 + 0.02 * Math.sin(t * 14), 2.5 + 0.05 * Math.sin(t * 9), 0.56] : [0.76, 2.5 + 0.03 * Math.sin(t * 5), 0.56];
    np.lookX = t >= card ? 0.02 : (t >= link && t < problem ? 0.05 : 0.08); np.lookY = -0.3; np.headTurn = 0.08; np.tilt = t >= card ? 0.42 : (t >= small ? 0.32 : 0.22); np.brow = t >= problem ? 1.05 : (t >= link ? 0.65 : 0.45); np.smile = t >= problem ? -0.15 : (t >= today && t < link ? 0.5 : 0.1); np.lidL = np.lidR = t >= card ? 0.03 : 0.15; np.open = mouth * 0.95 + (t >= card ? 0.14 : 0.02); if (burstT) ny = 0.025 * Math.abs(Math.sin(t * 10));
    sp.smile = 0.88; sp.brow = 0.72; sp.tilt = 0.22; sp.lookX = -0.5; sp.headTurn = -0.1; sp.lean = 0.05; sy = 0.04 * Math.abs(Math.sin(t * 5));
    if (burstT) { sp.handR = [1.2, 2.85 + 0.14 * Math.sin(t * 8), 0.45]; sp.handL = [-1.05, 2.55 + 0.1 * Math.cos(t * 8), 0.35]; }
    else { sp.handL = [-0.3, 2.4 + 0.05 * Math.sin(t * 10), 0.46]; sp.handR = [0.3, 2.4 - 0.05 * Math.sin(t * 10), 0.46]; }
    sp.bendL = 0.5; sp.bendR = -0.5;
  } else if (idx === 3) { // tell
    const whole = wt('04_tell', 'whole');
    np.handR = [0.88, 2.58 + 0.03 * Math.sin(t * 4), 0.55]; np.brow = 0.95; np.tilt = 0.55; np.smile = 0.05; np.lookX = 0.3; np.lookY = 0.02; np.lidL = np.lidR = 0.2; np.headTurn = 0.12; np.lean = 0.02; if (t > whole - 0.2) { np.handR = [0.8, 2.45, 0.55]; np.tilt = 0.2; np.smile = 0.35; }
    sp.smile = t > whole ? 0.1 : 0.45; sp.brow = 1.0; sp.tilt = -0.32; sp.lookX = -0.55; sp.headTurn = -0.1; sp.handL = [-1.1, 2.72, 0.35]; sp.handR = [1.1, 2.72, 0.35]; sp.lean = -0.04; sp.maskSlip = 0.16; sp.headTilt = 0.05 * Math.sin(t * 5);
  } else if (idx === 4) { // action
    const open = wt('05_action', 'open'), app = wt('05_action', 'app'), look = wt('05_action', 'look');
    const k = ease(seg(t, open - 0.2, open + 0.4));
    np.handR = [lerp(0.8, 0.62, k), lerp(2.5, 2.36, k), 0.56]; np.lookX = 0.04; np.lookY = -0.26; np.headTurn = 0.08; np.brow = lerp(0.95, 0.42, ease(seg(t, app - 0.1, app + 0.4))); np.smile = lerp(0.05, 0.72, ease(seg(t, look - 0.2, look + 0.3))); np.tilt = 0.22; np.lidL = np.lidR = 0.25;
    sp.smile = -0.25; sp.brow = 0.9; sp.tilt = -0.38; sp.lookX = -0.5; sp.headTurn = 0.12; sp.handL = [-1.1, 2.05, 0.26]; sp.handR = [1.1, 2.05, 0.26]; sp.lean = -0.06; sp.maskSlip = 0.22; sp.headTilt = 0.07;
  } else { // cta
    const boxT = wt('06_cta', 'box'), legs = wt('06_cta', 'legs'), send = wt('06_cta', 'send');
    np.smile = 0.96; np.brow = 0.55; np.lidL = np.lidR = 0.3; np.open = mouth * 0.95 + 0.12; np.tilt = 0.22; np.lookX = 0.5; np.headTurn = 0.18;
    np.handR = t > send - 0.15 ? [1.05 + 0.12 * Math.sin(t * 6), 3.0 + 0.1 * Math.sin(t * 6 + 0.5), 0.4] : [0.45, 2.7 + 0.03 * Math.sin(t * 7), 0.55];
    ny = 0.025 * Math.abs(Math.sin(t * 3.6));
    sp.smile = 0.45; sp.brow = 1.0; sp.tilt = -0.2; sp.maskSlip = 0.5; sp.lookX = -0.45; sp.headTurn = -0.1; sp.squash = 0.08;
    sp.handL = [-1.35, 2.78 + 0.12 * Math.sin(t * 9), 0.35]; sp.handR = [1.35, 2.75 + 0.12 * Math.cos(t * 9), 0.35]; sp.bendL = 0.55; sp.bendR = -0.55;
    sy = t > boxT - 0.3 ? 0.11 * Math.abs(Math.sin((t - boxT + 0.3) * 6.5)) : 0;
  }
  const nB = Math.sin(t * 1.55 + 0.4) > 0.9965 ? 1 : 0; if (nB) { np.lidL = 1; np.lidR = 1; }
  const sB = Math.sin(t * 1.45 + 2.1) > 0.9965 ? 1 : 0; if (sB) { sp.lidL = 1; sp.lidR = 1; }
  if (nwalk != null) np.walk = nwalk; if (swalk != null) sp.walk = swalk;
  nora.position.set(nx, ny, nz); nora.rotation.y = nry; nora.pose({ t, ...np });
  slick.position.set(sx, sy, sz); slick.rotation.y = sry; slick.pose({ t, ...sp });
  return { nx, nz, sx, sz, sy };
}

function updateProps(t, idx, pos) {
  // phone board state
  let ptex = PHONE_TEX.idle;
  if (idx <= 1) ptex = PHONE_TEX.msg;
  else if (idx === 2) { const link = wt('03_chase', 'link'), card = wt('03_chase', 'card'); ptex = t >= card - 0.12 ? PHONE_TEX.card : (t >= link - 0.12 ? PHONE_TEX.link : PHONE_TEX.msg); }
  else if (idx === 3) ptex = PHONE_TEX.tell; else if (idx === 4) ptex = PHONE_TEX.app; else ptex = PHONE_TEX.cta;
  const mat = phoneBoard.userData.scr.material; if (mat.map !== ptex) { mat.map = ptex; mat.needsUpdate = true; }
  phoneBoard.userData.glow.material.opacity = 0.18 + 0.1 * Math.sin(t * 2.2) + (idx === 2 ? 0.08 : 0);

  // message burst during "thousands of people"
  const t0 = wt('03_chase', 'thousands'), t1 = wt('03_chase', 'today');
  burst.forEach((m, i) => {
    const u = (t - (t0 - 0.1) - i * 0.12) / (t1 - t0 + 0.9);
    if (idx !== 2 || u < 0 || u > 1) { m.visible = false; return; }
    m.visible = true; const a = ease(Math.min(1, u * 1.5));
    const tx = [-1.55, -0.85, 0.25, 0.95, 1.45][i], ty = [4.3, 4.9, 5.1, 4.75, 4.1][i];
    m.position.set(lerp(1.0, tx, a), lerp(2.6, ty, a) + 0.05 * Math.sin(t * 3 + i), lerp(-0.1, -0.9, a));
    m.rotation.z = (i - 2) * 0.06 + 0.05 * Math.sin(t * 4 + i); m.material.opacity = u > 0.8 ? Math.max(0, 1 - (u - 0.8) / 0.2) : 1; m.scale.setScalar(0.7 + 0.3 * a);
  });

  // held phone
  const phoneOn = idx !== 5 && t > 0.2 && t < LINES[5].start - 0.2;
  const ptexHeld = idx === 4 ? (t >= wt('05_action', 'open') - 0.15 ? 'app' : 'msg') : (idx === 3 ? 'msg' : (idx === 2 ? (t >= wt('03_chase', 'card') - 0.12 ? 'card' : (t >= wt('03_chase', 'link') - 0.12 ? 'link' : 'msg')) : 'msg'));
  phone.visible = phoneOn;
  if (phoneOn) {
    const hz = heldTex[ptexHeld], hm = phone.userData.scr.material; if (hm.map !== hz) { hm.map = hz; hm.needsUpdate = true; }
    phone.position.set(pos.nx + 0.66, 2.52 + 0.03 * Math.sin(t * 4), pos.nz + 0.64); phone.rotation.set(-0.06, 0.16, 0.1 + 0.03 * Math.sin(t * 2.4));
  }

  // box costume on Slick in CTA
  const boxOn = idx === 5 && t > wt('06_cta', 'box') - 0.45;
  boxCostume.visible = boxOn;
  if (boxOn) {
    const k = ease(seg(t, wt('06_cta', 'box') - 0.45, wt('06_cta', 'box') + 0.05));
    boxCostume.position.set(pos.sx, pos.sy + 1.98, pos.sz + 0.02); boxCostume.rotation.y = -0.2; boxCostume.rotation.z = 0.06 * Math.sin(t * 6.5);
    boxCostume.scale.setScalar(Math.max(0.001, 0.7 + 0.3 * k));
  }
}

// ---------------------------------------------------------------------------
// Camera shots (25 shots, 2.4-3.1 s)
// ---------------------------------------------------------------------------
function mkCam(px, py, pz, lx, ly, lz, fov = 34, push = 0.6) { return { p0: [px, py, pz], p1: [px, py - 0.05, pz - push], l0: [lx, ly, lz], l1: [lx, ly, lz], fov }; }
const TEMPLATES = [
  [mkCam(0, 2.95, 15.2, 0, 2.55, 0, 34, 0.9), mkCam(-1.1, 2.95, 7.4, -1.1, 2.8, 0.15, 34, 0.5), mkCam(1.1, 3.0, 7.3, 1.1, 2.8, -0.15, 34, 0.5), mkCam(0, 3.0, 8.6, 0, 3.05, -2.2, 34, 0.4)],
  [mkCam(0, 2.95, 14.8, 0, 2.55, 0, 34, 0.9), mkCam(-1.1, 2.95, 7.5, -1.1, 2.8, 0.15, 34, 0.5), mkCam(1.1, 3.0, 7.4, 1.1, 2.8, -0.15, 34, 0.5), mkCam(0, 2.95, 10.8, 0, 2.6, 0, 34, 0.6), mkCam(0, 3.0, 9.0, 0, 3.1, -2.1, 34, 0.4)],
  [mkCam(0, 2.95, 14.8, 0, 2.55, 0, 34, 0.9), mkCam(0, 3.0, 8.7, 0, 3.05, -2.2, 34, 0.4), mkCam(-1.1, 2.95, 7.4, -1.1, 2.8, 0.15, 34, 0.5), mkCam(1.1, 3.0, 7.3, 1.1, 2.8, -0.15, 34, 0.5), mkCam(0, 2.95, 10.8, 0, 2.6, 0, 34, 0.6), mkCam(0, 3.0, 9.0, 0, 3.1, -2.1, 34, 0.4)],
  [mkCam(-1.1, 2.95, 7.4, -1.1, 2.8, 0.15, 34, 0.5), mkCam(0, 3.0, 8.8, 0, 3.05, -2.2, 34, 0.4), mkCam(0, 2.95, 10.8, 0, 2.6, 0, 34, 0.6), mkCam(1.1, 3.0, 7.4, 1.1, 2.8, -0.15, 34, 0.5)],
  [mkCam(0, 3.0, 8.8, 0, 3.05, -2.2, 34, 0.4), mkCam(-1.1, 2.95, 7.4, -1.1, 2.8, 0.15, 34, 0.5), mkCam(0, 2.95, 10.8, 0, 2.6, 0, 34, 0.6), mkCam(0, 3.0, 8.8, 0, 3.05, -2.2, 34, 0.4)],
  [mkCam(0, 2.95, 14.8, 0, 2.55, 0, 34, 0.9), mkCam(1.1, 2.95, 7.6, 1.1, 2.7, -0.1, 34, 0.5), mkCam(-1.1, 2.95, 7.5, -1.1, 2.8, 0.15, 34, 0.5), mkCam(0, 2.95, 13.6, 0, 2.5, 0, 34, 0.7)],
];
const ORDER = [[0, 1, 2], [0, 1, 3, 2], [0, 3, 1, 2, 4, 3, 1], [1, 3, 2, 0], [3, 1, 2], [0, 1, 2, 3]];
const SHOTS = [];
for (let i = 0; i < N; i++) {
  const [t0, t1] = BOUNDS[i], dur = t1 - t0; let n = Math.max(1, Math.ceil(dur / 3.1)); if (n > 1 && dur / n < 2.0) n--;
  const order = ORDER[i].slice(0, n);
  for (let k = 0; k < n; k++) { const cam = TEMPLATES[i][order[k % order.length]]; SHOTS.push({ t0: t0 + dur * k / n, t1: t0 + dur * (k + 1) / n, kind: cam.l0[2] < -2 ? 'phone' : 'normal', ...cam }); }
}
function shotAt(t) { for (const q of SHOTS) if (t >= q.t0 && t < q.t1) return q; return SHOTS[SHOTS.length - 1]; }
function updateCamera(t) {
  const s = shotAt(t);
  const k = ease(clamp01((t - s.t0) / Math.max(0.01, s.t1 - s.t0)));
  camera.fov = s.fov; camera.updateProjectionMatrix();
  camera.position.set(lerp(s.p0[0], s.p1[0], k) + Math.sin(t * 0.7) * 0.012, lerp(s.p0[1], s.p1[1], k) + Math.cos(t * 0.9) * 0.01, lerp(s.p0[2], s.p1[2], k));
  camera.lookAt(lerp(s.l0[0], s.l1[0], k), lerp(s.l0[1], s.l1[1], k), lerp(s.l0[2], s.l1[2], k));
}

// ---------------------------------------------------------------------------
// DOM overlays
// ---------------------------------------------------------------------------
const CH = [
  { k: 'COLD OPEN · S1E01', t: '“Your parcel is stuck. Pay one tiny fee.”', s: 'New voice, new 3D cast — same trap.' },
  { k: 'THE HOOK', t: 'Nora IS waiting for shoes.', s: 'So when the text lands, it feels perfectly timed.' },
  { k: 'THE CHASE', t: 'How did they know?', s: 'They didn’t. Same text, thousands of people — waiting for someone expecting a box.' },
  { k: 'THE TELL', t: 'Surprise. Panic. A pay link.', s: 'That’s the whole costume.' },
  { k: 'DO THIS', t: 'Don’t tap it.', s: 'Open the carrier’s own app, or type their website yourself.' },
  { k: 'GOTCHA · CTA', t: 'Slick, your box has legs.', s: 'Send this to someone who’s always waiting for a delivery.' },
];
const STAMPS = ['PAY A TINY FEE?', 'THEY DIDN’T KNOW', 'SAME TEXT · THOUSANDS', 'THE WHOLE COSTUME', 'DON’T TAP IT', 'YOUR BOX HAS LEGS'];
let lastChapter = -1, lastCue = null, lastActiveWord = -1, lastStamp = '';
function updateUI(t, idx) {
  if (idx !== lastChapter) { lastChapter = idx; ui.kicker.textContent = CH[idx].k; ui.title.textContent = CH[idx].t; ui.sub.textContent = CH[idx].s; }
  let stamp = STAMPS[idx];
  if (idx === 2) { const link = wt('03_chase', 'link'), card = wt('03_chase', 'card'); stamp = t >= card - 0.15 ? 'THE PAGE WANTS HER CARD' : (t >= link - 0.15 ? 'LOOKS CLOSE ENOUGH?' : 'SAME TEXT · THOUSANDS'); }
  if (stamp !== lastStamp) { lastStamp = stamp; ui.stamp.textContent = stamp; ui.stamp.style.display = 'block'; }
  let line = null; for (const L of LINES) if (t >= L.start - 0.12 && t <= L.end + 0.26) { line = L; break; }
  if (!line) { if (lastCue) { ui.captions.style.display = 'none'; lastCue = null; } return; }
  let cue = line.cues[0]; for (const c of line.cues) if (t >= c.start - 0.04) cue = c;
  if (t > line.cues[line.cues.length - 1].end + 0.3) { if (lastCue) { ui.captions.style.display = 'none'; lastCue = null; } return; }
  if (cue !== lastCue) {
    lastCue = cue; lastActiveWord = -1;
    const fs = Math.max(28, Math.min(46, Math.floor(900 / (cue.text.length * 0.56))));
    ui.captions.style.fontSize = fs + 'px';
    ui.captions.replaceChildren(...cue.words.map(w => { const s = document.createElement('span'); s.className = 'cw'; s.textContent = w.text; return s; }));
    ui.captions.style.display = 'block';
  }
  let active = -1; cue.words.forEach((w, i) => { if (t >= w.start - 0.02 && t <= w.end + 0.06) active = i; });
  if (active !== lastActiveWord) { lastActiveWord = active; [...ui.captions.children].forEach((el, i) => el.classList.toggle('active', i === active)); }
}

let lastT = -1;
function update(t) {
  t = Math.max(0, Math.min(DUR, Number(t) || 0)); lastT = t;
  const idx = sceneIndexAt(t);
  const phoneShot = shotAt(t).kind === 'phone';
  const pos = updateCast(t, idx, phoneShot); updateProps(t, idx, pos); updateCamera(t); renderer.render(scene, camera); updateUI(t, idx); window.__t = t;
}
update(0); window.READY = true; window.seek = update;
window.__timelines = window.__timelines || {};
window.__timelines['s1e01'] = { duration: () => DUR, pause() {}, play() {}, seek: (t) => update(t), totalTime: () => lastT, time: () => lastT, progress: () => lastT / DUR };
const onSeek = e => { if (e && e.detail && typeof e.detail.time === 'number') update(e.detail.time); };
window.addEventListener('hf-seek', onSeek); document.addEventListener('hf-seek', onSeek);
