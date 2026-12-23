import * as THREE from 'three';
import { makeNora, makeSlick } from '/lib3d/cast3d.js';
window.THREE = THREE;

const W = 1080, H = 1920;
const timing = await (await fetch('/episodes/s1e02/timing.json', { cache: 'no-store' })).json();
const LINES = timing.lines, lineById = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = timing.duration;
const $ = id => document.getElementById(id);
const ui = { chapter: $('chapter'), kicker: $('chapter-kicker'), title: $('chapter-title'), sub: $('chapter-sub'), stamp: $('stamp'), captions: $('captions') };

const renderer = new THREE.WebGLRenderer({ canvas: $('stage'), antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0xf7f4eb, 1); renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xf7f4eb); scene.fog = new THREE.Fog(0xf7f4eb, 20, 46);
const camera = new THREE.PerspectiveCamera(34, W / H, 0.1, 90);
scene.add(new THREE.HemisphereLight(0xffffff, 0xcdbfae, 1.45));
const keyLight = new THREE.DirectionalLight(0xfff8ec, 1.75); keyLight.position.set(-3, 8, 7.5); scene.add(keyLight);
const fillLight = new THREE.DirectionalLight(0xbfe3f7, 0.45); fillLight.position.set(5, 4, 5); scene.add(fillLight);
const rimLight = new THREE.DirectionalLight(0xffd7a8, 0.4); rimLight.position.set(0, 4, -6); scene.add(rimLight);

const clamp01 = x => Math.max(0, Math.min(1, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const ease = x => x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;
function canvasTex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function mono(g, text, x, y, size, color = '#111', weight = 700, align = 'left') { g.font = `${weight} ${size}px Consolas, 'Courier New', monospace`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x, y); }
function sans(g, text, x, y, size, color = '#111', weight = 700, align = 'left') { g.font = `${weight} ${size}px 'Trebuchet MS', Arial, sans-serif`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x, y); }

// ---------------------------------------------------------------------------
// Style-B set: white paper doodle office with flat blue / tan panels and a phone card
// ---------------------------------------------------------------------------
const wallTex = canvasTex(1400, 1400, (g, w, h) => {
  g.fillStyle = '#f7f4eb'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(17,17,17,.10)';
  for (let y = 30; y < h; y += 44) for (let x = 30; x < w; x += 44) { g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(47,128,237,.12)'; g.lineWidth = 3;
  for (let y = 90; y < h; y += 90) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  // marker doodles
  g.strokeStyle = '#111'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.arc(170, 250, 74, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(170, 250); g.lineTo(170, 200); g.moveTo(170, 250); g.lineTo(212, 268); g.stroke();
  mono(g, 'MON 9:00', 170, 352, 34, '#111', 700, 'center');
  g.beginPath(); g.moveTo(1200, 220); g.quadraticCurveTo(1260, 150, 1310, 230); g.quadraticCurveTo(1340, 280, 1280, 300); g.stroke();
  g.beginPath(); g.moveTo(1270, 260); g.lineTo(1292, 312); g.lineTo(1236, 292); g.stroke();
});
const wall = new THREE.Mesh(new THREE.PlaneGeometry(26, 20), new THREE.MeshBasicMaterial({ map: wallTex })); wall.position.set(0, 6.4, -3.5); scene.add(wall);
const floorTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(17,17,17,.10)'; for (let y = 16; y < h; y += 34) for (let x = 16; x < w; x += 34) { g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); } });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ map: floorTex })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
const rugTex = canvasTex(1024, 1024, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(512, 512, 495, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#111'; g.lineWidth = 18; g.beginPath(); g.arc(512, 512, 470, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#2f80ed'; g.lineWidth = 10; g.setLineDash([26, 18]); g.beginPath(); g.arc(512, 512, 405, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
  sans(g, "THE BOSS WHO WASN'T", 512, 490, 62, '#111', 700, 'center'); mono(g, 'URGENT · SECRET · 5 CARDS', 512, 560, 34, '#e5483b', 700, 'center');
});
const rug = new THREE.Mesh(new THREE.CircleGeometry(2.75, 64), new THREE.MeshBasicMaterial({ map: rugTex, transparent: true })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.012, 0.35); scene.add(rug);

const edgeMat = new THREE.LineBasicMaterial({ color: 0x111111 });
function propBox(geo, color, pos, parent, edge = true) { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color })); m.position.set(...pos); if (edge) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat)); parent.add(m); return m; }

// Flat doodle panels behind each character
function panelTex(bg, name, role, accent) {
  return canvasTex(560, 1000, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.fillStyle = bg; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 44); g.fill();
    g.strokeStyle = '#111'; g.lineWidth = 16; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 44); g.stroke();
    mono(g, name, 44, 78, 42, '#111'); mono(g, role, 44, 126, 26, accent);
    g.strokeStyle = accent; g.lineWidth = 8; g.lineCap = 'round';
    g.beginPath(); g.moveTo(w - 160, 86); g.lineTo(w - 64, 110); g.moveTo(w - 150, 126); g.lineTo(w - 76, 92); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.55)';
    for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(70 + (i * 137) % (w - 120), 180 + (i * 211) % (h - 240), 9, 0, 7); g.fill(); }
  });
}
const panelL = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 3.55), new THREE.MeshBasicMaterial({ map: panelTex('#bfe3f7', 'NORA', 'THE TARGET', '#2f80ed'), transparent: true }));
panelL.position.set(-1.22, 2.98, -2.8); scene.add(panelL);
const panelR = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 3.55), new THREE.MeshBasicMaterial({ map: panelTex('#f2cf9a', 'SLICK', 'THE SCAMMER', '#e5483b'), transparent: true }));
panelR.position.set(1.22, 2.98, -2.8); scene.add(panelR);

// Sticky notes on panels
function sticky(text, color, x, y, rot) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.56), new THREE.MeshBasicMaterial({ map: canvasTex(360, 300, (g, w, h) => { g.fillStyle = color; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); sans(g, text, w / 2, h / 2 + 4, 58, '#111', 700, 'center'); }) }));
  m.position.set(x, y, -2.62); m.rotation.z = rot; scene.add(m); return m;
}
sticky('URGENT', '#ffd43b', -1.72, 4.28, -0.08); sticky('SECRET', '#ff9fb2', 1.76, 4.22, 0.09); sticky('5 CARDS', '#9be3c8', 1.52, 1.55, -0.06);

// Office desk (right back) and filing cabinet (left back)
{
  const g = new THREE.Group(); g.position.set(1.9, 0, -1.7); scene.add(g);
  propBox(new THREE.BoxGeometry(1.3, 0.95, 0.8), 0xe9dcc3, [0, 0.475, 0], g);
  propBox(new THREE.BoxGeometry(1.42, 0.1, 0.9), 0xffffff, [0, 1.0, 0], g);
  propBox(new THREE.BoxGeometry(0.45, 0.14, 0.34), 0x2f80ed, [0.25, 1.11, 0.05], g); propBox(new THREE.BoxGeometry(0.34, 0.12, 0.22), 0x111111, [0.25, 1.24, 0.05], g, false);
  propBox(new THREE.CylinderGeometry(0.1, 0.09, 0.2, 16), 0xe5483b, [-0.35, 1.15, 0.08], g);
  const nameplate = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.22), new THREE.MeshBasicMaterial({ map: canvasTex(360, 130, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#111'; c.lineWidth = 9; c.strokeRect(5, 5, w - 10, h - 10); sans(c, 'BOSS?', w / 2, h / 2 + 2, 58, '#111', 700, 'center'); }) })); nameplate.position.set(-0.28, 1.18, 0.46); nameplate.rotation.x = -0.55; g.add(nameplate);
}
{
  const g = new THREE.Group(); g.position.set(-1.95, 0, -1.6); scene.add(g);
  propBox(new THREE.BoxGeometry(0.9, 1.7, 0.62), 0xd8eaf5, [0, 0.85, 0], g);
  propBox(new THREE.BoxGeometry(0.74, 0.04, 0.05), 0x111111, [0, 1.12, 0.33], g, false); propBox(new THREE.BoxGeometry(0.74, 0.04, 0.05), 0x111111, [0, 0.58, 0.33], g, false);
  propBox(new THREE.BoxGeometry(0.26, 0.08, 0.05), 0x111111, [0, 0.85, 0.34], g, false); propBox(new THREE.BoxGeometry(0.26, 0.08, 0.05), 0x111111, [0, 0.31, 0.34], g, false);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.24), new THREE.MeshBasicMaterial({ map: canvasTex(300, 140, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#111'; c.lineWidth = 9; c.strokeRect(5, 5, w - 10, h - 10); sans(c, 'HR', w / 2, h / 2 + 2, 64, '#111', 700, 'center'); }) })); lab.position.set(0, 1.45, 0.32); g.add(lab);
}

// Giant phone message card (center back)
function cardScreen(tag, lines, accent, foot, tint = '#ffffff') {
  return canvasTex(620, 1020, (g, w, h) => {
    g.fillStyle = '#111'; g.beginPath(); g.roundRect(0, 0, w, h, 54); g.fill();
    g.fillStyle = tint; g.beginPath(); g.roundRect(18, 18, w - 36, h - 36, 40); g.fill();
    g.fillStyle = accent; g.beginPath(); g.roundRect(18, 18, w - 36, 118, 40); g.fill(); g.fillRect(18, 100, w - 36, 36);
    mono(g, tag, w / 2, 74, 31, '#fff', 700, 'center');
    let yy = 220; for (const ln of lines) { const sz = ln.length > 16 ? 54 : 68; sans(g, ln, w / 2, yy, sz, '#111', 700, 'center'); yy += 112; }
    g.strokeStyle = '#111'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(70, h - 168); g.lineTo(w - 70, h - 168); g.stroke();
    mono(g, foot, w / 2, h - 104, 30, '#111', 700, 'center');
  });
}
const CARD = {
  msg: cardScreen('UNKNOWN NUMBER · 8:59 AM', ['"BOSS"', 'Urgent favour.', 'Buy five', 'gift cards.', 'Tell no one.'], '#e5483b', 'sounds urgent…'),
  tell: cardScreen('THE RED FLAGS', ['URGENT', '+ SECRET', '+ GIFT CARDS', '= THE TRAP'], '#e5483b', 'look at the pattern'),
  action: cardScreen('DO THIS', ['STOP.', 'CALL YOUR BOSS', 'on a number', 'you ALREADY have'], '#2f80ed', 'one awkward question'),
  dentist: cardScreen('SAVED NUMBER · BOSS', ['AT THE', 'DENTIST', '"No idea what', 'you mean!"'], '#3bb273', '✓ real boss'),
  cta: cardScreen('CARD AVALANCHE', ['Enjoy, Slick.', 'Follow', 'Almost Got Me', 'next trap →'], '#2f80ed', 'you’re buried'),
};
const phoneBoard = new THREE.Group(); phoneBoard.position.set(0, 3.06, -2.35); scene.add(phoneBoard);
{
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.6, 0.1), new THREE.MeshLambertMaterial({ color: 0x111111 })); phoneBoard.add(back);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 2.52), new THREE.MeshBasicMaterial({ map: CARD.msg })); scr.position.z = 0.07; phoneBoard.add(scr); phoneBoard.userData.scr = scr;
}
// Held phone
const held = {
  msg: canvasTex(360, 680, (g, w, h) => { g.fillStyle = '#111'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(16, 16, w - 32, h - 32, 34); g.fill(); g.fillStyle = '#e5483b'; g.beginPath(); g.roundRect(16, 16, w - 32, 100, 34); g.fill(); mono(g, 'BOSS · CHAT', w / 2, 68, 30, '#fff', 700, 'center'); sans(g, 'Urgent!', w / 2, 190, 44, '#111', 700, 'center'); sans(g, 'Buy 5 gift cards', w / 2, 268, 34, '#111', 700, 'center'); sans(g, 'Tell no one', w / 2, 330, 34, '#e5483b', 700, 'center'); sans(g, 'photograph numbers', w / 2, 440, 26, '#111', 500, 'center'); }),
  call: canvasTex(360, 680, (g, w, h) => { g.fillStyle = '#111'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(16, 16, w - 32, h - 32, 34); g.fill(); g.fillStyle = '#2f80ed'; g.beginPath(); g.roundRect(16, 16, w - 32, 100, 34); g.fill(); mono(g, 'SAVED NUMBER', w / 2, 68, 28, '#fff', 700, 'center'); sans(g, 'CALLING', w / 2, 200, 42, '#111', 700, 'center'); sans(g, 'YOUR BOSS', w / 2, 274, 38, '#111', 700, 'center'); sans(g, 'not the chat', w / 2, 390, 30, '#e5483b', 500, 'center'); }),
  dentist: canvasTex(360, 680, (g, w, h) => { g.fillStyle = '#111'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(16, 16, w - 32, h - 32, 34); g.fill(); g.fillStyle = '#3bb273'; g.beginPath(); g.roundRect(16, 16, w - 32, 100, 34); g.fill(); mono(g, 'BOSS ANSWERS', w / 2, 68, 28, '#fff', 700, 'center'); sans(g, 'AT THE', w / 2, 200, 46, '#111', 700, 'center'); sans(g, 'DENTIST', w / 2, 270, 50, '#111', 700, 'center'); sans(g, '✓ no idea', w / 2, 410, 34, '#3bb273', 700, 'center'); }),
};
const phone = new THREE.Group();
{
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.86, 0.06), new THREE.MeshLambertMaterial({ color: 0x111111 })); phone.add(body);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.74), new THREE.MeshBasicMaterial({ map: held.msg })); scr.position.z = 0.034; phone.add(scr); phone.userData.scr = scr; scene.add(phone);
}
// Five gift cards (hook / chase)
function giftCardTex(color, amount) {
  return canvasTex(460, 290, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 18; g.strokeRect(9, 9, w - 18, h - 18);
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(32, 34, 112, 70, 12); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 10; g.stroke();
    mono(g, 'GIFT CARD', 32, 176, 46, '#111'); sans(g, amount, w - 32, 224, 58, '#111', 700, 'right');
  });
}
const fiveCards = new THREE.Group(); scene.add(fiveCards);
['#ff8d7a', '#7fe0e4', '#ffd43b', '#b79cff', '#9bd7ff'].forEach((col, i) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.41), new THREE.MeshBasicMaterial({ map: giftCardTex(col, '£50'), side: THREE.DoubleSide }));
  fiveCards.add(m);
});
// Avalanche cards
const avalanche = [];
{
  const cols = ['#ff8d7a', '#7fe0e4', '#ffd43b', '#b79cff', '#9bd7ff', '#9be3c8'];
  for (let i = 0; i < 26; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.32), new THREE.MeshBasicMaterial({ map: giftCardTex(cols[i % cols.length], '£50'), side: THREE.DoubleSide }));
    m.userData = { delay: i * 0.045, x0: 0.25 + ((i * 37) % 11) / 11 * 0.9, x1: 0.15 + ((i * 53) % 15) / 15 * 1.9, y1: 0.35 + ((i * 29) % 9) * 0.2, z1: -0.35 + ((i * 41) % 13) / 13 * 1.35, spin: 2.2 + (i % 5) * 0.7 };
    m.visible = false; scene.add(m); avalanche.push(m);
  }
}

// ---------------------------------------------------------------------------
// Cast and choreography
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
const STOPS = Array.from({ length: N }, () => ({ nx: -1.05, nz: 0.2, nry: 0.22, sx: 1.05, sz: -0.15, sry: -0.25 }));
function sceneIndexAt(t) { for (let i = 0; i < N; i++) if (t < BOUNDS[i][1]) return i; return N - 1; }

function updateCast(t, idx, phoneShot) {
  const mouth = mouthAt(t), stop = STOPS[idx], line = LINES[idx];
  let nx = stop.nx, nz = stop.nz, nry = stop.nry, ny = 0, nwalk = null;
  let sx = stop.sx, sz = stop.sz, sry = stop.sry, sy = 0, swalk = null;
  if (phoneShot) { nx = -3.4; sx = 3.4; }
  if (t < 1.04) { const k = ease(seg(t, 0.02, 1.0)); nx = lerp(-1.7, -1.05, k); sx = lerp(1.7, 1.05, k); if (t > 0.04 && t < 0.99) { nwalk = (t - 0.02) * 12; swalk = (t - 0.02) * 12; } }
  let np = { handL: [-0.95, 1.05, 0.3], handR: [0.95, 1.15, 0.4], smile: 0.3, brow: 0.1, tilt: 0.1, lidL: 0.12, lidR: 0.12, lookX: 0, lookY: 0, lean: 0, headTilt: 0, headTurn: 0, open: mouth * 0.95 + 0.02 };
  let sp = { handL: [-1.15, 2.15, 0.25], handR: [1.15, 2.15, 0.25], bendL: 0.35, bendR: -0.35, smile: 0.55, tilt: 0.5, lidL: 0.5, lidR: 0.42, lookX: 0, lookY: 0, maskSlip: 0, lean: 0, headTilt: 0, headTurn: 0, open: mouth * 0.85 + 0.03 };

  if (idx === 0) { // hook
    np.handR = [0.76, 2.5 + 0.04 * Math.sin(t * 6), 0.56]; np.lookX = 0.04; np.lookY = -0.28; np.headTurn = 0.08; np.tilt = 0.26; np.brow = 0.85; np.smile = 0.05; np.lidL = np.lidR = 0.18;
    sp.smile = 0.96; sp.brow = 0.72; sp.tilt = -0.25; sp.lookX = -0.5; sp.headTurn = -0.12; sp.handL = [-1.15, 2.5, 0.32]; sp.handR = [1.28, 2.72 + 0.07 * Math.sin(t * 5), 0.38]; sp.lean = 0.04 * Math.sin(t * 3.2); sy = 0.035 * Math.abs(Math.sin(t * 4.2));
  } else if (idx === 1) { // chase 1
    const strange = wt('02_chase', 'strange'); const dentist = wt('02_chase', 'dentist');
    const puzz = t > strange - 0.15;
    np.handR = [0.76, 2.5 + 0.04 * Math.sin(t * 5), 0.56]; np.lookX = puzz ? 0.22 : 0.03; np.lookY = puzz ? 0.14 : -0.28; np.headTurn = puzz ? 0.16 : 0.06; np.brow = puzz ? 0.9 : 0.42; np.smile = puzz ? 0.1 : 0.55; np.tilt = puzz ? 0.4 : 0.2; np.lidL = np.lidR = puzz ? 0.12 : 0.2; if (t > dentist - 0.1) np.headTilt = 0.08 * Math.sin(seg(t, dentist, dentist + 0.6) * Math.PI);
    sp.smile = 0.86; sp.brow = 0.68; sp.tilt = 0.2; sp.lookX = -0.55; sp.lookY = -0.12; sp.headTurn = -0.12; sp.handL = [-0.28, 2.4 + 0.05 * Math.sin(t * 12), 0.46]; sp.handR = [0.28, 2.4 - 0.05 * Math.sin(t * 12), 0.46]; sp.bendL = 0.5; sp.bendR = -0.5; sp.lean = 0.05 + 0.02 * Math.sin(t * 3);
  } else if (idx === 2) { // chase 2
    const helpful = wt('03_chase', 'helpful'), card = wt('03_chase', 'card'), photograph = wt('03_chase', 'photographed'), very = wt('03_chase', 'very'), office = wt('03_chase', 'office');
    const alarm = t > card - 0.2 && t < very - 0.15; const deadpan = t >= very - 0.15;
    np.handR = [0.76, 2.5 + 0.04 * Math.sin(t * 5), 0.56]; np.lookX = deadpan ? 0.28 : 0.03; np.lookY = deadpan ? 0.08 : -0.28; np.headTurn = deadpan ? 0.16 : 0.06; np.brow = alarm ? 0.95 : (deadpan ? 0.75 : 0.4); np.smile = alarm ? 0.05 : (deadpan ? (t > office ? 0.02 : 0.18) : 0.55); np.tilt = deadpan ? 0.32 : (alarm ? 0.24 : 0.18); np.lidL = np.lidR = deadpan ? 0.34 : 0.2; np.open = mouth * 0.95 + (alarm ? 0.1 : 0.02);
    sp.smile = deadpan ? 0.72 : 0.86; sp.brow = 0.72; sp.tilt = deadpan ? -0.24 : 0.22; sp.lookX = -0.5; sp.headTurn = -0.1; sp.lean = deadpan ? 0.06 * Math.sin(t * 4) : 0.05; sy = 0.04 * Math.abs(Math.sin(t * 5));
    if (deadpan) { sp.handL = [-1.3, 2.78 + 0.06 * Math.sin(t * 4), 0.4]; sp.handR = [1.3, 2.78 - 0.06 * Math.sin(t * 4), 0.4]; }
    else { sp.handL = [-0.28, 2.4 + 0.05 * Math.sin(t * 12), 0.46]; sp.handR = [0.28, 2.4 - 0.05 * Math.sin(t * 12), 0.46]; }
    sp.bendL = 0.5; sp.bendR = -0.5;
  } else if (idx === 3) { // tell
    const urgent = wt('04_tell', 'urgent'), secret = wt('04_tell', 'secret'), gift = wt('04_tell', 'gift'), once = wt('04_tell', 'once');
    const count = t >= urgent - 0.1;
    np.handR = [count ? 0.82 : 0.9, count ? 2.68 + 0.05 * Math.sin(t * 5) : 2.55, 0.55]; np.brow = 0.95; np.tilt = 0.55; np.smile = 0.02; np.lookX = 0.25; np.lookY = 0.02; np.lidL = np.lidR = 0.2; np.headTurn = 0.12; np.lean = 0.02; if (t > once - 0.15) { np.smile = -0.05; np.brow = 1.05; np.tilt = 0.38; }
    sp.smile = 0.1; sp.brow = 1.0; sp.tilt = -0.32; sp.lookX = -0.55; sp.headTurn = -0.1; sp.handL = [-1.1, 2.72, 0.35]; sp.handR = [1.1, 2.72, 0.35]; sp.lean = -0.04; sp.maskSlip = 0.16; sp.headTilt = 0.05 * Math.sin(t * 5);
  } else if (idx === 4) { // action
    const call = wt('05_action', 'call'), awkward = wt('05_action', 'awkward');
    const k = ease(seg(t, call - 0.2, call + 0.4));
    np.handR = [lerp(0.85, 0.38, k), lerp(2.6, 2.95, k), 0.5]; np.lookX = 0.04; np.lookY = 0.02; np.headTurn = 0.08; np.brow = lerp(0.95, 0.45, ease(seg(t, awkward - 0.2, awkward + 0.3))); np.smile = lerp(0.05, 0.65, ease(seg(t, awkward - 0.2, awkward + 0.3))); np.tilt = 0.24; np.lidL = np.lidR = 0.25;
    sp.smile = -0.25; sp.brow = 0.9; sp.tilt = -0.38; sp.lookX = -0.5; sp.headTurn = 0.12; sp.handL = [-1.1, 2.05, 0.26]; sp.handR = [1.1, 2.05, 0.26]; sp.lean = -0.06; sp.maskSlip = 0.22; sp.headTilt = 0.07;
  } else { // cta
    const enjoy = wt('06_cta', 'enjoy'), follow = wt('06_cta', 'follow');
    np.smile = 0.97; np.brow = 0.55; np.lidL = np.lidR = 0.3; np.open = mouth * 0.95 + 0.14; np.tilt = 0.22; np.lookX = 0.55; np.headTurn = 0.2;
    np.handR = t > follow - 0.15 ? [1.05 + 0.12 * Math.sin(t * 6), 3.0 + 0.1 * Math.sin(t * 6 + 0.5), 0.4] : [1.0, 2.66 + 0.06 * Math.sin(t * 8), 0.5];
    ny = 0.025 * Math.abs(Math.sin(t * 3.6));
    sp.smile = 0.35; sp.brow = 1.05; sp.tilt = -0.2; sp.maskSlip = 0.5; sp.lookX = -0.45; sp.headTurn = -0.1; sp.squash = 0.06;
    sp.handL = [-1.36, 2.85 + 0.14 * Math.sin(t * 10), 0.35]; sp.handR = [1.36, 2.82 + 0.14 * Math.cos(t * 10), 0.35]; sp.bendL = 0.55; sp.bendR = -0.55;
    sy = t > enjoy - 0.2 ? 0.08 * Math.abs(Math.sin((t - enjoy + 0.2) * 8)) : 0;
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
  let ctex = CARD.msg;
  if (idx === 3) ctex = CARD.tell;
  else if (idx === 4) ctex = t >= wt('05_action', 'awkward') - 0.2 ? CARD.dentist : CARD.action;
  else if (idx === 5) ctex = CARD.cta;
  const cm = phoneBoard.userData.scr.material; if (cm.map !== ctex) { cm.map = ctex; cm.needsUpdate = true; }
  phoneBoard.position.y = 3.06 + 0.025 * Math.sin(t * 1.8); phoneBoard.rotation.z = 0.012 * Math.sin(t * 1.3);

  // five gift cards
  const fiveOn = idx <= 3 && t > 0.3;
  fiveCards.visible = fiveOn;
  if (fiveOn) {
    fiveCards.position.set(1.68, 3.0 + 0.06 * Math.sin(t * 2.2), -1.05);
    fiveCards.rotation.set(0, -0.18, 0.05 * Math.sin(t * 1.9));
    fiveCards.scale.setScalar(0.86);
    fiveCards.children.forEach((m, i) => { const a = (i - 2) * 0.2; m.position.set(Math.sin(a) * 0.95, 0.25 + Math.cos(a) * 0.42, i * 0.03); m.rotation.set(0.05 * Math.sin(t * 2 + i), 0.15 * Math.sin(t * 1.5 + i), -a * 0.7); });
  }
  // avalanche
  const avStart = wt('06_cta', 'enjoy') - 0.15;
  avalanche.forEach(m => {
    const d = m.userData; const tau = t - (avStart + d.delay);
    if (idx !== 5 || tau < 0) { m.visible = false; return; }
    m.visible = true; const u = Math.min(1, tau / 0.8); const fall = u * u * (3 - 2 * u) * 0.35 + u * 0.65;
    m.position.set(lerp(d.x0, d.x1, u), lerp(6.4, d.y1, fall), lerp(-0.3, d.z1, u));
    const settle = Math.max(0, tau - 0.8);
    m.rotation.set((1 - u) * d.spin + 0.25 * settle * Math.sin(d.x1 * 9), (1 - u) * 1.4 + 0.1, (1 - u) * d.spin * 0.8 + 0.06 * settle * Math.cos(d.x1 * 7));
  });
  // held phone
  const phoneOn = idx !== 5 && t > 0.2 && t < LINES[5].start - 0.2;
  let hk = 'msg';
  if (idx === 4) hk = t >= wt('05_action', 'awkward') - 0.2 ? 'dentist' : 'call';
  phone.visible = phoneOn;
  if (phoneOn) {
    const hz = held[hk], hm = phone.userData.scr.material; if (hm.map !== hz) { hm.map = hz; hm.needsUpdate = true; }
    phone.position.set(pos.nx + 0.66, 2.52 + 0.03 * Math.sin(t * 4), pos.nz + 0.64); phone.rotation.set(-0.06, 0.16, 0.1 + 0.03 * Math.sin(t * 2.4));
  }
}

// ---------------------------------------------------------------------------
// Camera shots (23 shots, 2.2-3.0 s)
// ---------------------------------------------------------------------------
function mkCam(px, py, pz, lx, ly, lz, fov = 34, push = 0.6) { return { p0: [px, py, pz], p1: [px, py - 0.05, pz - push], l0: [lx, ly, lz], l1: [lx, ly, lz], fov }; }
const TEMPLATES = [
  mkCam(0, 2.95, 15.2, 0, 2.55, 0, 34, 0.9),
  mkCam(-1.05, 2.95, 7.4, -1.05, 2.8, 0.15, 34, 0.5),
  mkCam(1.05, 3.0, 7.3, 1.05, 2.8, -0.15, 34, 0.5),
  mkCam(0, 3.05, 8.7, 0, 3.1, -2.3, 34, 0.4),
  mkCam(0, 2.95, 10.8, 0, 2.6, 0, 34, 0.6),
];
const ORDER = [[0, 1, 2], [0, 1, 2], [0, 3, 1, 2, 4, 1], [1, 3, 4, 2], [3, 1, 2, 4], [0, 4, 0]];
const SHOTS = [];
for (let i = 0; i < N; i++) {
  const [t0, t1] = BOUNDS[i], dur = t1 - t0; let n = Math.max(1, Math.ceil(dur / 3.1)); if (n > 1 && dur / n < 2.0) n--;
  const order = ORDER[i].slice(0, n);
  for (let k = 0; k < n; k++) { const cam = TEMPLATES[order[k % order.length]]; SHOTS.push({ t0: t0 + dur * k / n, t1: t0 + dur * (k + 1) / n, kind: cam.l0[2] < -2 ? 'phone' : 'normal', ...cam }); }
}
function shotAt(t) { for (const q of SHOTS) if (t >= q.t0 && t < q.t1) return q; return SHOTS[SHOTS.length - 1]; }
function updateCamera(t) {
  const s = shotAt(t); const k = ease(clamp01((t - s.t0) / Math.max(0.01, s.t1 - s.t0)));
  camera.fov = s.fov; camera.updateProjectionMatrix();
  camera.position.set(lerp(s.p0[0], s.p1[0], k) + Math.sin(t * 0.7) * 0.012, lerp(s.p0[1], s.p1[1], k) + Math.cos(t * 0.9) * 0.01, lerp(s.p0[2], s.p1[2], k));
  camera.lookAt(lerp(s.l0[0], s.l1[0], k), lerp(s.l0[1], s.l1[1], k), lerp(s.l0[2], s.l1[2], k));
}

// ---------------------------------------------------------------------------
// DOM overlays
// ---------------------------------------------------------------------------
const CH = [
  { k: 'COLD OPEN · S1E02', t: '“Urgent favour. Buy five gift cards.”', s: 'Tell no one. Sounds like a boss, right?' },
  { k: 'THE HOOK', t: '“It’s Monday morning — and the boss needs her.”', s: 'Strange… her boss is at the dentist.' },
  { k: 'THE CHASE', t: '“He can’t talk. He needs the card numbers.”', s: 'That’s exactly what Slick is counting on.' },
  { k: 'THE TELL', t: 'Urgent. Secret. Paid in gift cards.', s: 'Once those numbers are sent, the money is very hard to get back.' },
  { k: 'DO THIS', t: 'Call your boss on a number you ALREADY have.', s: 'One awkward question beats five empty cards.' },
  { k: 'GOTCHA · CTA', t: 'Enjoy the card avalanche, Slick.', s: 'Follow Almost Got Me for the next trap.' },
];
const STAMPS = ['URGENT · SECRET · 5 CARDS', 'REAL BOSS: DENTIST', 'CARD NUMBERS?', 'URGENT + SECRET + GIFT CARDS', 'ONE AWKWARD QUESTION', 'CARD AVALANCHE'];
let lastChapter = -1, lastCue = null, lastActiveWord = -1, lastStamp = '';
function updateUI(t, idx) {
  if (idx !== lastChapter) { lastChapter = idx; ui.kicker.textContent = CH[idx].k; ui.title.textContent = CH[idx].t; ui.sub.textContent = CH[idx].s; }
  let stamp = STAMPS[idx];
  if (idx === 2) stamp = t >= wt('03_chase', 'very') - 0.15 ? 'VERY NORMAL?' : 'CARD NUMBERS, PHOTOGRAPHED';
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
  const idx = sceneIndexAt(t); const phoneShot = shotAt(t).kind === 'phone';
  const pos = updateCast(t, idx, phoneShot); updateProps(t, idx, pos); updateCamera(t); renderer.render(scene, camera); updateUI(t, idx); window.__t = t;
}
update(0); window.READY = true; window.seek = update;
window.__timelines = window.__timelines || {};
window.__timelines['s1e02'] = { duration: () => DUR, pause() {}, play() {}, seek: (t) => update(t), totalTime: () => lastT, time: () => lastT, progress: () => lastT / DUR };
const onSeek = e => { if (e && e.detail && typeof e.detail.time === 'number') update(e.detail.time); };
window.addEventListener('hf-seek', onSeek); document.addEventListener('hf-seek', onSeek);
