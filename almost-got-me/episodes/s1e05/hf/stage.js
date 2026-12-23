import * as THREE from 'three';
import { makeNora, makeSlick } from '/lib3d/cast3d.js';
window.THREE = THREE;

const W = 1080, H = 1920;
const timing = await (await fetch('/episodes/s1e05/timing.json', { cache: 'no-store' })).json();
const LINES = timing.lines, lineById = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = timing.duration;
const $ = id => document.getElementById(id);
const ui = { chapter: $('chapter'), kicker: $('chapter-kicker'), title: $('chapter-title'), sub: $('chapter-sub'), stamp: $('stamp'), captions: $('captions') };

const renderer = new THREE.WebGLRenderer({ canvas: $('stage'), antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0x0b0908, 1); renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b0908); scene.fog = new THREE.Fog(0x0b0908, 19, 44);
const camera = new THREE.PerspectiveCamera(34, W / H, 0.1, 90);
scene.add(new THREE.HemisphereLight(0xfff0d8, 0x2c3242, 1.5));
const keyLight = new THREE.DirectionalLight(0xfff1da, 2.0); keyLight.position.set(-3, 8, 7.5); scene.add(keyLight);
const fillLight = new THREE.DirectionalLight(0x5fe6ef, 0.62); fillLight.position.set(5, 4, 5); scene.add(fillLight);
const rimLight = new THREE.DirectionalLight(0xff8a4c, 0.7); rimLight.position.set(0, 4, -6); scene.add(rimLight);
const screenLight = new THREE.PointLight(0xff3b30, 6, 10, 2); screenLight.position.set(0, 3.35, -1.1); scene.add(screenLight);

const clamp01 = x => Math.max(0, Math.min(1, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const ease = x => x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;

function canvasTex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function mono(g, text, x, y, size, color = '#FFE14D', weight = 700, align = 'left') { g.font = `${weight} ${size}px Consolas, 'Courier New', monospace`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x, y); }
function sans(g, text, x, y, size, color = '#fff', weight = 700, align = 'left') { g.font = `${weight} ${size}px 'Trebuchet MS', Arial, sans-serif`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x, y); }
function serif(g, text, x, y, size, color = '#fff', weight = 700, align = 'left', italic = false) { g.font = `${italic ? 'italic ' : ''}${weight} ${size}px Georgia, 'Times New Roman', serif`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x, y); }

// ---------------------------------------------------------------------------
// Style-A portrait set: computer desk with a giant screaming monitor
// ---------------------------------------------------------------------------
const wallTex = canvasTex(1400, 1400, (g, w, h) => {
  const gr = g.createRadialGradient(w * 0.5, h * 0.55, 60, w * 0.5, h * 0.55, w * 0.72);
  gr.addColorStop(0, '#1d2838'); gr.addColorStop(0.55, '#121822'); gr.addColorStop(1, '#0b0908');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(95,230,239,.08)'; g.lineWidth = 2;
  for (let x = 0; x <= w; x += 70) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let y = 0; y <= h; y += 70) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  g.fillStyle = 'rgba(255,240,215,.10)';
  for (let y = 26; y < h; y += 38) for (let x = 26; x < w; x += 38) { g.beginPath(); g.arc(x, y, 2.1, 0, 7); g.fill(); }
  mono(g, "S1E05 · YOUR COMPUTER IS SCREAMING", 46, 40, 22, 'rgba(243,230,201,.32)');
});
const wall = new THREE.Mesh(new THREE.PlaneGeometry(24, 20), new THREE.MeshBasicMaterial({ map: wallTex })); wall.position.set(0, 6.4, -3.5); scene.add(wall);
const floorTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#0e1118'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(180,215,255,.10)'; for (let y = 16; y < h; y += 32) for (let x = 16; x < w; x += 32) { g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); } });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ map: floorTex })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
const rugTex = canvasTex(1024, 1024, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(20,28,42,.88)'; g.beginPath(); g.arc(512, 512, 500, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#5fe6ef'; g.lineWidth = 15; g.beginPath(); g.arc(512, 512, 470, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = 'rgba(243,230,201,.5)'; g.lineWidth = 7; g.beginPath(); g.arc(512, 512, 420, 0, Math.PI * 2); g.stroke();
  g.setLineDash([18, 16]); g.strokeStyle = 'rgba(255,93,71,.65)'; g.lineWidth = 6; g.beginPath(); g.arc(512, 512, 350, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
  mono(g, 'S1E05 · YOUR COMPUTER IS SCREAMING', 512, 480, 36, '#f3e6c9', 700, 'center'); mono(g, "DON'T CALL THAT NUMBER", 512, 540, 34, '#5fe6ef', 700, 'center');
});
const rug = new THREE.Mesh(new THREE.CircleGeometry(2.75, 64), new THREE.MeshBasicMaterial({ map: rugTex, transparent: true })); rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.012, 0.45); scene.add(rug);
const ceilTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#141a25'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,240,210,.07)'; for (let y = 16; y < h; y += 48) for (let x = 16; x < w; x += 48) { g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill(); } });
const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(16, 12), new THREE.MeshBasicMaterial({ map: ceilTex })); ceiling.rotation.x = Math.PI / 2; ceiling.position.set(0, 5.35, -1.2); scene.add(ceiling);
const ceilLamp = new THREE.Mesh(new THREE.CircleGeometry(0.4, 32), new THREE.MeshBasicMaterial({ color: 0xfff1d0 })); ceilLamp.rotation.x = Math.PI / 2; ceilLamp.position.set(0, 5.33, -1.1); scene.add(ceilLamp);
const ceilRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.045, 10, 32), new THREE.MeshBasicMaterial({ color: 0x5fe6ef })); ceilRing.rotation.x = Math.PI / 2; ceilRing.position.set(0, 5.32, -1.1); scene.add(ceilRing);

const edgeMat = new THREE.LineBasicMaterial({ color: 0x0d0a08 });
function propBox(geo, color, pos, parent, edge = true) { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color })); m.position.set(...pos); if (edge) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat)); parent.add(m); return m; }

// Desk
{
  const g = new THREE.Group(); g.position.set(0, 0, -1.85); scene.add(g);
  const wood = 0x8a5a36, woodDark = 0x5b3a24;
  propBox(new THREE.BoxGeometry(3.4, 0.14, 1.3), wood, [0, 1.28, 0], g);
  propBox(new THREE.BoxGeometry(3.44, 0.04, 1.34), 0xa8734a, [0, 1.365, 0], g, false);
  [[-1.55, -0.5], [1.55, -0.5], [-1.55, 0.5], [1.55, 0.5]].forEach(([x, z]) => propBox(new THREE.BoxGeometry(0.16, 1.21, 0.16), woodDark, [x, 0.605, z], g));
  propBox(new THREE.BoxGeometry(1.1, 0.34, 0.08), woodDark, [-0.9, 1.0, 0.63], g);
  propBox(new THREE.BoxGeometry(0.32, 0.05, 0.06), 0xc9a46a, [-0.9, 1.0, 0.69], g, false);
}
// Keyboard + mouse + mug + plant
{
  const kb = new THREE.Group(); kb.position.set(0, 1.42, -1.42); scene.add(kb);
  propBox(new THREE.BoxGeometry(1.5, 0.05, 0.46), 0x2a3142, [0, 0, 0], kb);
  const keys = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 0.38), new THREE.MeshBasicMaterial({ map: canvasTex(600, 170, (g, w, h) => { g.fillStyle = '#2a3142'; g.fillRect(0, 0, w, h); const cols = 14, rows = 4; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { if (r === 3 && c > 4 && c < 9) continue; g.fillStyle = '#3f4a63'; g.beginPath(); g.roundRect(10 + c * 41.5, 10 + r * 38, 34, 29, 6); g.fill(); } g.fillStyle = '#3f4a63'; g.beginPath(); g.roundRect(10 + 5 * 41.5, 10 + 3 * 38, 4 * 41.5 - 7, 29, 6); g.fill(); g.fillStyle = '#ff5d47'; g.beginPath(); g.roundRect(10 + 13 * 41.5, 10 + 38, 34, 29, 6); g.fill(); }) })); keys.rotation.x = -Math.PI / 2; keys.position.set(0, 0.028, 0); kb.add(keys);
  propBox(new THREE.BoxGeometry(0.2, 0.06, 0.3), 0x2a3142, [1.0, 1.415, -1.42], scene);
  const mug = new THREE.Group(); mug.position.set(-1.35, 1.47, -1.6); scene.add(mug);
  propBox(new THREE.CylinderGeometry(0.15, 0.13, 0.26, 20), 0xf3e6c9, [0, 0, 0], mug);
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.153, 0.153, 0.06, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xff5d47 })); mug.add(stripe);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.028, 8, 18, Math.PI), new THREE.MeshLambertMaterial({ color: 0xf3e6c9 })); handle.position.set(0.15, 0, 0); handle.rotation.z = -Math.PI / 2; mug.add(handle);
  const plant = new THREE.Group(); plant.position.set(1.42, 1.35, -1.98); scene.add(plant);
  propBox(new THREE.CylinderGeometry(0.17, 0.13, 0.24, 16), 0xc96f4a, [0, 0.12, 0], plant);
  [[0, 0.42, 0, 0.17], [-0.13, 0.33, 0.04, 0.12], [0.13, 0.34, -0.03, 0.13], [0.02, 0.52, -0.04, 0.11]].forEach(([x, y, z, r]) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), new THREE.MeshLambertMaterial({ color: 0x3f9b5a })); m.position.set(x, y, z); plant.add(m); });
}
// Sticky notes on the wall
{
  const note = (txt, x, y, bg, fg, rot) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.52, 0.52), new THREE.MeshBasicMaterial({ map: canvasTex(260, 260, (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 0, w, 26); mono(g, txt, w / 2, h / 2 + 8, 56, fg, 700, 'center'); }) })); m.position.set(x, y, -3.44); m.rotation.z = rot; scene.add(m); };
  note('PAUSE?', -2.35, 3.62, '#FFE14D', '#172033', 0.08);
  note('CHECK?', -2.38, 2.96, '#ffb3a8', '#5a1720', -0.07);
  note('NO!', -2.3, 2.32, '#9feff5', '#12323a', 0.05);
}

// Giant monitor (center back)
const MON_POS = [0, 3.45, -2.35], MON_W = 2.1, MON_H = 1.4;
function scr(bg, border, label, labelColor, fn) {
  return canvasTex(900, 600, (g, w, h) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 0, w, 56);
    ['#ff5d47', '#FFE14D', '#5ee08a'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(32 + i * 28, 28, 8, 0, 7); g.fill(); });
    mono(g, label, 130, 29, 24, labelColor, 700, 'left');
    fn(g, w, h);
    g.fillStyle = 'rgba(0,0,0,.09)'; for (let y = 0; y < h; y += 4) g.fillRect(0, y, w, 1);
    g.strokeStyle = border; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
  });
}
function alertTex(on) {
  return scr(on ? '#c81f1f' : '#8a1313', '#ffd9d2', 'SYSTEM ALERT · POP-UP', 'rgba(255,255,255,.82)', (g, w, h) => {
    g.fillStyle = '#FFE14D'; g.strokeStyle = '#3a0a0a'; g.lineWidth = 8; g.beginPath(); g.moveTo(150, 78); g.lineTo(206, 178); g.lineTo(94, 178); g.closePath(); g.fill(); g.stroke();
    mono(g, '!', 150, 140, 76, '#3a0a0a', 700, 'center');
    sans(g, 'WARNING!', 232, 132, 94, '#fff', 700, 'left');
    sans(g, 'VIRUS DETECTED!', 450, 250, 82, '#FFE14D', 700, 'center');
    sans(g, 'Call this number immediately:', 450, 322, 44, '#ffe9e6', 700, 'center');
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(120, 352, 660, 104, 22); g.fill();
    sans(g, '0800 555 0199', 450, 406, 74, '#b31414', 700, 'center');
    mono(g, 'DO NOT CLOSE THIS WINDOW', 450, 526, 30, 'rgba(255,255,255,.9)', 700, 'center');
  });
}
const TEX = {};
TEX.alertA = alertTex(true); TEX.alertB = alertTex(false);
TEX.countdown = scr('#1a0b0e', '#ff5d47', 'COUNTDOWN · POP-UP', '#ffb3a8', (g, w, h) => {
  sans(g, 'YOUR PHOTOS', 450, 140, 82, '#fff', 700, 'center');
  sans(g, 'ARE NEXT', 450, 238, 94, '#ff5d47', 700, 'center');
  g.fillStyle = '#2a0f14'; g.strokeStyle = '#ff5d47'; g.lineWidth = 6; g.beginPath(); g.roundRect(120, 300, 660, 116, 20); g.fill(); g.stroke();
  mono(g, 'DELETING IN 00:04', 450, 360, 56, '#FFE14D', 700, 'center');
  sans(g, 'CALL NOW: 0800 555 0199', 450, 482, 46, '#fff', 700, 'center');
  mono(g, 'DO NOT CLOSE THIS WINDOW', 450, 552, 26, 'rgba(255,255,255,.85)', 700, 'center');
});
TEX.tech = scr('#0c1322', '#5fe6ef', 'REMOTE ACCESS · REQUEST', '#9feff5', (g, w, h) => {
  sans(g, 'REMOTE ACCESS', 450, 148, 74, '#5fe6ef', 700, 'center');
  sans(g, 'REQUESTED', 450, 240, 84, '#fff', 700, 'center');
  sans(g, "A helpful 'technician' only needs", 450, 322, 42, '#f3e6c9', 700, 'center');
  sans(g, 'to connect... just for a moment.', 450, 378, 42, '#f3e6c9', 700, 'center');
  g.fillStyle = '#2fb35a'; g.strokeStyle = '#eafff0'; g.lineWidth = 5; g.beginPath(); g.roundRect(150, 430, 300, 86, 20); g.fill(); g.stroke();
  sans(g, 'CONNECT?', 300, 474, 48, '#fff', 700, 'center');
  g.strokeStyle = '#ff8d7a'; g.lineWidth = 5; g.beginPath(); g.roundRect(480, 430, 280, 86, 20); g.stroke();
  sans(g, 'NOT NOW', 620, 474, 44, '#ffb3a8', 700, 'center');
});
TEX.problems = scr('#0c1322', '#ff7059', 'SCAN RESULTS · POP-UP', '#ffb3a8', (g, w, h) => {
  sans(g, '12 TERRIBLE PROBLEMS', 450, 112, 64, '#ff7059', 700, 'center');
  mono(g, 'FOUND ON YOUR PC', 450, 162, 26, '#f3e6c9', 700, 'center');
  [['VIRUS × 4', '£99'], ['SLOW PC', '£149'], ['BAD WI-FI', '£199'], ['MYSTERY ERROR', '£299']].forEach(([a, b], i) => {
    const y = 232 + i * 68; sans(g, a, 120, y, 46, '#fff', 700, 'left'); sans(g, b, 780, y, 50, '#FFE14D', 700, 'right');
    g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 3; g.beginPath(); g.moveTo(110, y + 35); g.lineTo(790, y + 35); g.stroke();
  });
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 4; g.beginPath(); g.moveTo(110, 480); g.lineTo(790, 480); g.stroke();
  mono(g, 'TOTAL TODAY', 120, 526, 38, '#f3e6c9', 700, 'left'); sans(g, '£746', 780, 524, 60, '#FFE14D', 700, 'right');
});
TEX.bank = scr('#0c1322', '#FFE14D', 'IDENTITY CHECK · POP-UP', '#FFE14D', (g, w, h) => {
  sans(g, 'SHOW ME YOUR', 450, 136, 78, '#fff', 700, 'center');
  sans(g, 'BANK PAGE', 450, 242, 100, '#FFE14D', 700, 'center');
  serif(g, 'just checking!', 450, 326, 50, '#ffb3a8', 700, 'center', true);
  g.fillStyle = '#16305a'; g.strokeStyle = '#5fe6ef'; g.lineWidth = 5; g.beginPath(); g.roundRect(190, 370, 520, 150, 20); g.fill(); g.stroke();
  mono(g, 'ACCOUNT BALANCE', 222, 406, 26, '#9feff5', 700, 'left'); sans(g, '£ £ £ . 00', 222, 470, 56, '#fff', 700, 'left');
  mono(g, 'some ask to see your bank page too', 450, 558, 28, 'rgba(255,255,255,.82)', 700, 'center');
});
TEX.tellA = scr('#0f1723', '#FFE14D', 'THE TELL · READ IT TWICE', '#FFE14D', (g, w, h) => {
  sans(g, 'READ THE WARNING', 450, 118, 72, '#fff', 700, 'center');
  sans(g, 'TWICE.', 450, 216, 100, '#FFE14D', 700, 'center');
  g.fillStyle = '#ff8d7a'; g.beginPath(); g.arc(100, 316, 30, 0, 7); g.fill(); mono(g, '1', 100, 317, 36, '#172033', 700, 'center');
  sans(g, "It's SHOUTING.", 150, 316, 52, '#ff8d7a', 700, 'left');
  g.fillStyle = '#ff8d7a'; g.beginPath(); g.arc(100, 424, 30, 0, 7); g.fill(); mono(g, '2', 100, 425, 36, '#172033', 700, 'center');
  sans(g, 'It wants you to', 150, 398, 44, '#fff', 700, 'left');
  sans(g, 'PHONE SOMEONE.', 150, 452, 54, '#ff8d7a', 700, 'left');
  mono(g, 'two clues. every time.', 450, 548, 30, 'rgba(255,255,255,.82)', 700, 'center');
});
TEX.tellB = scr('#0f1723', '#5ee08a', 'THE TELL · THE RULE', '#9ff5b8', (g, w, h) => {
  sans(g, 'REAL SECURITY', 450, 136, 78, '#fff', 700, 'center');
  sans(g, "WARNINGS DON'T ASK", 450, 232, 64, '#5ee08a', 700, 'center');
  sans(g, 'YOU TO CALL A NUMBER.', 450, 318, 64, '#5ee08a', 700, 'center');
  g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 4; g.beginPath(); g.moveTo(160, 378); g.lineTo(740, 378); g.stroke();
  sans(g, 'No phone number. Ever.', 450, 430, 48, '#f3e6c9', 700, 'center');
  mono(g, 'read it twice · then close it', 450, 528, 30, 'rgba(255,255,255,.82)', 700, 'center');
});
TEX.action = scr('#0c1322', '#5fe6ef', 'DO THIS · THREE MOVES', '#9feff5', (g, w, h) => {
  [['1', "DON'T CALL.", '#ff7059'], ['2', 'CLOSE THE BROWSER.', '#FFE14D'], ['3', 'STUCK? RESTART.', '#5fe6ef']].forEach(([n, txt, c], i) => {
    const y = 140 + i * 112; g.fillStyle = c; g.beginPath(); g.arc(92, y, 30, 0, 7); g.fill(); mono(g, n, 92, y + 1, 36, '#172033', 700, 'center');
    sans(g, txt, 146, y, 62, '#fff', 700, 'left');
  });
  g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 4; g.beginPath(); g.moveTo(110, 436); g.lineTo(790, 436); g.stroke();
  mono(g, 'NEVER GIVE REMOTE CONTROL', 450, 492, 38, '#FFE14D', 700, 'center');
  mono(g, 'TO AN UNEXPECTED CALLER', 450, 546, 38, '#FFE14D', 700, 'center');
});
TEX.cta = scr('#0a1a24', '#5fe6ef', 'S1E05 · GOTCHA', '#9feff5', (g, w, h) => {
  sans(g, 'ONE SLICK', 96, 150, 74, '#fff', 700, 'left');
  sans(g, 'CLOSED…', 96, 238, 74, '#ff8d7a', 700, 'left');
  sans(g, 'SEVEN TO GO.', 96, 338, 76, '#FFE14D', 700, 'left');
  g.fillStyle = '#FFE14D'; g.strokeStyle = '#0f172a'; g.lineWidth = 8; g.beginPath(); g.arc(690, 200, 100, 0, 7); g.fill(); g.stroke();
  mono(g, '7', 690, 205, 140, '#172033', 700, 'center');
  sans(g, 'WHICH TRICK', 96, 452, 56, '#fff', 700, 'left');
  sans(g, 'NEXT?', 96, 528, 90, '#5fe6ef', 700, 'left');
});
const monitorG = new THREE.Group(); monitorG.position.set(...MON_POS); scene.add(monitorG);
let monScr, monGlow;
{
  monGlow = new THREE.Mesh(new THREE.PlaneGeometry(2.52, 1.86), new THREE.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: 0.18 })); monGlow.position.z = -0.09; monitorG.add(monGlow);
  propBox(new THREE.BoxGeometry(2.3, 1.66, 0.12), 0x1c2438, [0, 0, 0], monitorG);
  monScr = new THREE.Mesh(new THREE.PlaneGeometry(MON_W, MON_H), new THREE.MeshBasicMaterial({ map: TEX.alertA })); monScr.position.z = 0.066; monitorG.add(monScr);
  const cam = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), new THREE.MeshBasicMaterial({ color: 0x5fe6ef })); cam.position.set(0, 0.75, 0.065); monitorG.add(cam);
  propBox(new THREE.BoxGeometry(0.24, 1.15, 0.14), 0x1c2438, [0, -1.6, 0.02], monitorG);
  propBox(new THREE.BoxGeometry(0.95, 0.07, 0.55), 0x1c2438, [0, -2.06, 0.12], monitorG);
}
// Cable from monitor to floor
{
  const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0.62, 2.28, -2.42), new THREE.Vector3(0.95, 1.3, -2.6), new THREE.Vector3(1.45, 0.06, -2.7), new THREE.Vector3(1.9, 0.04, -2.2)]);
  const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 30, 0.035, 8), new THREE.MeshLambertMaterial({ color: 0x10141c })); scene.add(cable);
}

// Pop-up gag: big popup with Slick's face, plus 7 trick popups
function drawSlickMask(g, cx, cy, r) {
  g.fillStyle = '#7a4cd8'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
  g.strokeStyle = '#7a4cd8'; g.lineWidth = r * 0.16; g.beginPath(); g.arc(cx + r * 0.12, cy - r * 1.02, r * 0.2, Math.PI * 0.9, Math.PI * 2.1); g.stroke();
  g.fillStyle = '#fff1d8'; g.beginPath(); g.ellipse(cx, cy + r * 0.04, r * 0.58, r * 0.7, 0, 0, 7); g.fill();
  g.strokeStyle = '#141a2b'; g.lineWidth = r * 0.085; g.lineCap = 'round';
  g.beginPath(); g.arc(cx - r * 0.22, cy - r * 0.06, r * 0.15, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
  g.beginPath(); g.arc(cx + r * 0.22, cy - r * 0.06, r * 0.15, Math.PI * 1.08, Math.PI * 1.92); g.stroke();
  g.beginPath(); g.arc(cx, cy + r * 0.2, r * 0.24, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
  g.strokeStyle = '#e5483b'; g.lineWidth = r * 0.1;
  g.beginPath(); g.moveTo(cx - r * 0.52, cy - r * 0.42); g.lineTo(cx - r * 0.78, cy - r * 0.8); g.stroke();
  g.beginPath(); g.moveTo(cx + r * 0.52, cy - r * 0.42); g.lineTo(cx + r * 0.78, cy - r * 0.8); g.stroke();
}
const POP_TEX = canvasTex(600, 440, (g, w, h) => {
  g.fillStyle = '#a31616'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#d92626'; g.fillRect(0, 0, w, 50);
  ['#FFE14D', '#5fe6ef', '#fff'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(26 + i * 24, 25, 7, 0, 7); g.fill(); });
  mono(g, 'WARNING! · POP-UP', 110, 26, 24, '#fff', 700, 'left');
  g.strokeStyle = '#ffd9d2'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
  drawSlickMask(g, 140, 232, 90);
  sans(g, 'VIRUS!', 262, 122, 60, '#FFE14D', 700, 'left');
  sans(g, 'DETECTED!', 262, 190, 54, '#fff', 700, 'left');
  mono(g, 'CALL NOW:', 262, 268, 38, '#ffe9e6', 700, 'left');
  mono(g, '0800 555 0199', 262, 326, 38, '#FFE14D', 700, 'left');
  g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(0, 392, w, 48);
  mono(g, 'DO NOT CLOSE THIS WINDOW', 300, 416, 24, 'rgba(255,255,255,.9)', 700, 'center');
});
const popupMain = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 1.26), new THREE.MeshBasicMaterial({ map: POP_TEX, transparent: true, side: THREE.DoubleSide })); scene.add(popupMain);
const TRICK_ACC = ['#ff5d47', '#5fe6ef', '#FFE14D', '#5ee08a', '#ff8a63', '#c79bff', '#ffd35a'];
const trickCards = [];
for (let i = 0; i < 7; i++) {
  const accent = TRICK_ACC[i], n = i + 2;
  const tex = canvasTex(360, 260, (g, w, h) => {
    g.fillStyle = '#101a2c'; g.fillRect(0, 0, w, h);
    g.fillStyle = accent; g.fillRect(0, 0, w, 44);
    mono(g, 'WARNING!', 18, 23, 24, '#0d1424', 700, 'left');
    g.fillStyle = '#0d1424'; g.beginPath(); g.arc(w - 30, 22, 9, 0, 7); g.fill();
    g.strokeStyle = accent; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
    sans(g, '?', w / 2, 130, 116, accent, 700, 'center');
    mono(g, `TRICK ${n} OF 8`, w / 2, 228, 22, '#f3e6c9', 700, 'center');
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.58), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })); m.visible = false; scene.add(m); trickCards.push(m);
}
const TAG_POS = [[-1.48, 4.52, -1.8], [-0.48, 4.66, -1.75], [0.48, 4.6, -1.75], [1.34, 4.46, -1.8]];
const TAG_ROT = [-0.18, 0.08, -0.06, 0.16];
const priceTags = [];
['£99', '£149', '£199', '£299'].forEach((price, i) => {
  const tex = canvasTex(360, 200, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.strokeStyle = '#f3e6c9'; g.lineWidth = 7; g.beginPath(); g.moveTo(86, 100); g.lineTo(86, 8); g.stroke();
    g.fillStyle = '#FFE14D'; g.strokeStyle = '#172033'; g.lineWidth = 9; g.beginPath(); g.moveTo(70, 40); g.lineTo(320, 40); g.lineTo(350, 100); g.lineTo(320, 160); g.lineTo(70, 160); g.lineTo(40, 100); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#0b0908'; g.strokeStyle = '#172033'; g.lineWidth = 6; g.beginPath(); g.arc(86, 100, 13, 0, 7); g.fill(); g.stroke();
    sans(g, price, 212, 104, 84, '#172033', 700, 'center');
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.37), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })); m.visible = false; scene.add(m); priceTags.push(m);
});
// Remote-access laptop prop
const laptop = new THREE.Group(); laptop.visible = false; scene.add(laptop);
{
  propBox(new THREE.BoxGeometry(0.56, 0.035, 0.36), 0x2a3142, [0, 0, 0], laptop);
  const lid = new THREE.Group(); lid.position.set(0, 0.02, -0.17); lid.rotation.x = -0.28; laptop.add(lid);
  propBox(new THREE.BoxGeometry(0.56, 0.37, 0.03), 0x1c2438, [0, 0.185, 0], lid);
  const tex = canvasTex(360, 220, (g, w, h) => {
    g.fillStyle = '#0c1322'; g.fillRect(0, 0, w, h); g.strokeStyle = '#5fe6ef'; g.lineWidth = 7; g.strokeRect(4, 4, w - 8, h - 8);
    mono(g, 'REMOTE ACCESS', w / 2, 42, 26, '#5fe6ef', 700, 'center');
    sans(g, 'CONNECT?', w / 2, 100, 56, '#fff', 700, 'center');
    g.fillStyle = '#ff5d47'; g.beginPath(); g.arc(54, 154, 9, 0, 7); g.fill();
    mono(g, 'TECHNICIAN WAITING', 74, 155, 21, '#f3e6c9', 700, 'left');
    mono(g, 'just a moment…', w / 2, 192, 22, 'rgba(255,255,255,.75)', 700, 'center');
  });
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.305), new THREE.MeshBasicMaterial({ map: tex })); sc.position.set(0, 0.185, 0.018); lid.add(sc);
}
// Sandwich prop
const sandwich = new THREE.Group(); scene.add(sandwich);
{
  const add = (geo, color, pos, rot = [0, 0, 0]) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color })); m.position.set(...pos); m.rotation.set(...rot); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x2a1b0e }))); sandwich.add(m); return m; };
  add(new THREE.BoxGeometry(0.44, 0.08, 0.38), 0xe0b06a, [0, 0, 0]);
  add(new THREE.BoxGeometry(0.47, 0.045, 0.41), 0x6fbf4a, [0, 0.06, 0], [0, 0.1, 0.03]);
  add(new THREE.BoxGeometry(0.42, 0.04, 0.36), 0xe5483b, [0, 0.1, 0], [0, -0.08, 0]);
  add(new THREE.BoxGeometry(0.44, 0.035, 0.38), 0xffd35a, [0, 0.135, 0], [0, 0.06, -0.03]);
  add(new THREE.BoxGeometry(0.44, 0.085, 0.38), 0xe8bd78, [0, 0.2, 0], [0, 0, 0]);
}
// "POOF!" burst for the lab coat
const poof = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.05), new THREE.MeshBasicMaterial({ map: canvasTex(360, 280, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.beginPath();
  for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, r = i % 2 ? 60 : 116; const x = 180 + Math.cos(a) * r, y = 132 + Math.sin(a) * r * 0.86; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.closePath(); g.fillStyle = '#FFE14D'; g.fill(); g.strokeStyle = '#172033'; g.lineWidth = 9; g.stroke();
  sans(g, 'POOF!', 180, 134, 70, '#172033', 700, 'center');
}), transparent: true, depthWrite: false })); poof.visible = false; scene.add(poof);

// Slick's lab coat (child of slick root)
const labCoat = new THREE.Group();
function buildLabCoat() {
  slick.add(labCoat);
  const pts = [[0.5, 1.12], [0.52, 1.26], [0.47, 1.7], [0.42, 2.25], [0.4, 2.66], [0.36, 2.82], [0.3, 2.92]].map(p => new THREE.Vector2(p[0], p[1]));
  const coat = new THREE.Mesh(new THREE.LatheGeometry(pts, 30, 0.3, Math.PI * 2 - 0.6), new THREE.MeshLambertMaterial({ color: 0xf7f4ec, side: THREE.DoubleSide })); coat.scale.set(1, 1, 0.86); labCoat.add(coat);
  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.505, 0.03, 8, 30, Math.PI * 2 - 0.66), new THREE.MeshLambertMaterial({ color: 0xd9d4c8 })); hem.rotation.order = 'YXZ'; hem.rotation.x = Math.PI / 2; hem.rotation.y = Math.PI / 2; hem.position.y = 1.14; hem.scale.set(1, 0.86, 1); labCoat.add(hem);
  [-1, 1].forEach(s => { const lap = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.82, 0.045), new THREE.MeshLambertMaterial({ color: 0xe6e1d4 })); lap.position.set(s * 0.118, 2.28, 0.372); lap.rotation.set(0, s * 0.26, s * 0.1); labCoat.add(lap); const col = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.05), new THREE.MeshLambertMaterial({ color: 0xffffff })); col.position.set(s * 0.135, 2.82, 0.335); col.rotation.set(0, s * 0.32, s * 0.38); labCoat.add(col); });
  const badge = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.19), new THREE.MeshBasicMaterial({ map: canvasTex(300, 210, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff5d47'; g.fillRect(0, 0, w, 52); mono(g, 'HELLO', w / 2, 27, 32, '#fff', 700, 'center'); mono(g, 'TECH', w / 2, 104, 56, '#172033', 700, 'center'); mono(g, 'here to "help"', w / 2, 166, 26, '#5b3a24', 700, 'center'); }) })); badge.position.set(-0.305, 2.08, 0.29); badge.rotation.y = -0.75; labCoat.add(badge);
  labCoat.visible = false;
}

// ---------------------------------------------------------------------------
// Cast, timing helpers, choreography
// ---------------------------------------------------------------------------
const nora = makeNora(); scene.add(nora);
const slick = makeSlick(); slick.scale.setScalar(0.88); scene.add(slick);
buildLabCoat();
const wordsById = Object.fromEntries(LINES.map(l => [l.id, l.words]));
function wt(id, word, occ = 1) { const target = word.toLowerCase().replace(/[^a-z0-9']/g, ''); let n = 0; for (const w of (wordsById[id] || [])) if (w.text.toLowerCase().replace(/[^a-z0-9']/g, '') === target) { n++; if (n === occ) return w.start; } return lineById[id].start + 0.5; }
function mouthAt(t) {
  for (const L of LINES) { if (t < L.start - 0.03 || t > L.end + 0.06) continue; for (const c of (L.chars || [])) { if (t >= c.start - 0.025 && t <= c.end + 0.03) { const k = c.ch.toLowerCase(); if ('aeo'.includes(k)) return 0.95; if ('iu'.includes(k)) return 0.78; if (k === 'y') return 0.62; if ('mbp'.includes(k)) return 0.08; if ('fv'.includes(k)) return 0.24; if (' ,.!?;:—-\'"“”‘’…'.includes(k)) return 0.04; if (k === 'w') return 0.35; return 0.46; } } }
  return 0;
}
const N = LINES.length;
const BOUNDS = LINES.map((l, i) => [i === 0 ? 0 : (LINES[i - 1].end + l.start) / 2, i === N - 1 ? DUR : (l.end + LINES[i + 1].start) / 2]);
const STOPS = Array.from({ length: N }, () => ({ nx: -1.35, nz: 0.2, nry: 0.22, sx: 1.35, sz: -0.1, sry: -0.25 }));
function sceneIndexAt(t) { for (let i = 0; i < N; i++) if (t < BOUNDS[i][1]) return i; return N - 1; }

function updateCast(t, idx, monShot) {
  const mouth = mouthAt(t), stop = STOPS[idx];
  let nx = stop.nx, nz = stop.nz, nry = stop.nry, ny = 0, nwalk = null;
  let sx = stop.sx, sz = stop.sz, sry = stop.sry, sy = 0, swalk = null;
  if (monShot) { nx = -3.4; sx = 3.4; }
  if (t < 1.04) { const k = ease(seg(t, 0.02, 1.0)); nx = lerp(-1.97, -1.35, k); if (t > 0.04 && t < 0.99) nwalk = (t - 0.02) * 12; }
  let np = { handL: [-0.95, 1.05, 0.3], handR: [0.95, 1.15, 0.4], smile: 0.3, brow: 0.1, tilt: 0.1, lidL: 0.12, lidR: 0.12, lookX: 0, lookY: 0, lean: 0, headTilt: 0, headTurn: 0, open: mouth * 0.95 + 0.02 };
  let sp = { handL: [-1.15, 2.15, 0.25], handR: [1.15, 2.15, 0.25], bendL: 0.35, bendR: -0.35, smile: 0.55, tilt: 0.5, lidL: 0.5, lidR: 0.42, lookX: 0, lookY: 0, maskSlip: 0, lean: 0, headTilt: 0, headTurn: 0, open: mouth * 0.85 + 0.03 };

  if (idx === 0) { // hook
    const warn = wt('01_hook', 'warning'), call = wt('01_hook', 'call');
    const jolt = ease(seg(t, warn - 0.05, warn + 0.14));
    np.handR = [lerp(0.74, 0.88, jolt), lerp(2.02, 2.4, jolt) + 0.04 * Math.sin(t * 9), 0.62]; np.lookX = lerp(0.0, 0.28, jolt); np.lookY = lerp(-0.05, 0.12, jolt); np.headTurn = lerp(0.04, 0.24, jolt); np.tilt = lerp(0.1, 0.14, jolt); np.brow = lerp(0.1, 1.15, jolt); np.smile = lerp(0.4, -0.35, jolt); np.lidL = np.lidR = lerp(0.3, 0.02, jolt); np.handL = [lerp(-0.9, -0.82, jolt), lerp(1.25, 1.75, jolt), 0.42]; np.open = mouth * 0.95 + 0.1 * jolt;
    if (t > warn - 0.03) { ny += 0.17 * Math.abs(Math.sin(seg(t, warn - 0.03, warn + 0.3) * Math.PI)); np.headTilt = 0.03 * Math.sin((t - warn) * 28) * Math.exp(-(t - warn) * 3); }
    if (t > call) { np.lookX = 0.32; np.lookY = 0.14; np.headTurn = 0.28; }
    const up = ease(seg(t, 1.45, 2.0));
    sy = t < 1.45 ? -3.7 : lerp(-3.7, 0, up) + 0.15 * Math.sin(seg(t, 2.0, 2.55) * Math.PI);
    sp.smile = 1.0; sp.brow = 0.75; sp.tilt = -0.3; sp.lookX = -0.5; sp.headTurn = -0.12; sp.handL = [-1.35, 2.95 + 0.08 * Math.sin(t * 7), 0.3]; sp.handR = [1.35, 2.95 + 0.08 * Math.cos(t * 7), 0.3]; sp.bendL = 0.6; sp.bendR = -0.6; sp.lidL = 0.5; sp.lidR = 0.45; sp.lean = 0.04 * Math.sin(t * 3.2); sp.headTilt = 0.05 * Math.sin(t * 4); sp.open = mouth * 0.85 + 0.25;
  } else if (idx === 1) { // chase 1
    const beep = wt('02_chase', 'beep'), scrT = wt('02_chase', 'screen'), sand = wt('02_chase', 'sandwich'), hits = wt('02_chase', 'hits');
    const jolt = ease(seg(t, beep - 0.04, beep + 0.12)), thr = ease(seg(t, hits - 0.04, hits + 0.24)), drop = ease(seg(t, hits + 0.4, hits + 0.85));
    np.handR = [lerp(lerp(0.74, 0.88, jolt), 0.95, thr) - drop * 0.05, lerp(lerp(2.02, 2.42, jolt), 3.62, thr) - drop * 1.5 + 0.04 * Math.sin(t * 9), 0.62 - drop * 0.16];
    np.handL = [lerp(-0.9, -0.9, jolt), lerp(1.3, 2.0, jolt) + 0.04 * Math.sin(t * 8), 0.45];
    np.smile = lerp(0.35, -0.4, jolt); np.brow = lerp(0.1, 1.15, jolt); np.lidL = np.lidR = lerp(0.3, 0.02, jolt);
    np.lookX = lerp(0.0, 0.3, jolt); np.lookY = lerp(-0.05, 0.12, jolt) + thr * 0.45; np.headTurn = 0.24; np.tilt = lerp(0.1, 0.12, jolt) - thr * 0.22; np.headTilt = -thr * 0.26; np.open = mouth * 0.95 + 0.1 * jolt;
    if (t > beep - 0.02 && t < beep + 0.5) ny += 0.16 * Math.abs(Math.sin(seg(t, beep - 0.02, beep + 0.3) * Math.PI));
    if (t > thr && t < hits + 0.5) np.smile = lerp(-0.4, -0.6, seg(t, hits, hits + 0.3));
    // Slick
    const ears = ease(seg(t, beep - 0.04, beep + 0.12)), point = ease(seg(t, sand - 0.1, sand + 0.15));
    sp.handL = [lerp(lerp(-1.15, -0.62, ears), -0.78, point), lerp(lerp(2.15, 3.3, ears), 2.55 + 0.05 * Math.sin(t * 10), point), lerp(lerp(0.25, 0.42, ears), 0.5, point)];
    sp.handR = [lerp(lerp(1.15, 0.62, ears), 0.55, point), lerp(lerp(2.15, 3.3, ears), 3.55 + 0.06 * Math.sin(t * 9), point), lerp(lerp(0.25, 0.42, ears), 0.4, point)];
    sp.bendL = lerp(lerp(0.35, 0.7, ears), 0.55, point); sp.bendR = lerp(lerp(-0.35, -0.7, ears), -0.1, point);
    sp.smile = lerp(lerp(0.55, 0.2, ears), 1.0, point); sp.brow = lerp(lerp(0.55, 1.0, ears), 0.8, point); sp.lidL = lerp(lerp(0.5, 0.05, ears), 0.52, point); sp.lidR = lerp(lerp(0.42, 0.05, ears), 0.52, point);
    sp.tilt = lerp(lerp(0.5, 0.1, ears), -0.25, point); sp.lookX = lerp(-0.2, -0.35, point); sp.lookY = point * 0.32; sp.headTurn = -0.1; sp.headTilt = -0.18 * point; sp.lean = -0.05 * ears; sp.squash = 0.07 * ears * (1 - point);
    if (t > sand - 0.1) sy = 0.05 * Math.abs(Math.sin((t - sand + 0.1) * 8));
  } else if (idx === 2) { // chase 2
    const closeT = wt('03_chase', 'close'), count = wt('03_chase', 'countdown'), andT = wt('03_chase', 'and'), helpT = wt('03_chase', 'helpful'), connT = wt('03_chase', 'connect'), afterT = wt('03_chase', 'after'), priceT = wt('03_chase', 'price'), bankT = wt('03_chase', 'bank');
    const poke = t < count - 0.25 ? 0.14 * Math.sin((t - closeT) * 11) : 0; const hope = ease(seg(t, helpT - 0.15, helpT + 0.25)); const worry = ease(seg(t, connT - 0.15, connT + 0.2)); const bankP = ease(seg(t, bankT - 0.15, bankT + 0.15));
    np.handR = [0.88 + 0.02 * Math.sin(t * 7), 1.9 + 0.03 * Math.sin(t * 8) * (1 - bankP), 0.52];
    np.handL = t < count - 0.25 ? [0.12 + poke, 2.8 + 0.05 * Math.sin(t * 9), 0.34] : [lerp(-0.85, -0.25, bankP), lerp(2.85 + 0.06 * Math.sin(t * 9), 2.2, bankP), lerp(0.52, 0.62, bankP)];
    np.lookX = lerp(0.28, lerp(0.62, 0.22, hope), ease(seg(t, andT - 0.1, andT + 0.2))); np.lookY = 0.1; np.headTurn = lerp(0.24, lerp(0.46, 0.22, hope), ease(seg(t, andT - 0.1, andT + 0.2)));
    np.tilt = lerp(0.14, 0.3, ease(seg(t, andT - 0.1, andT + 0.3))); np.brow = lerp(1.15, 0.55, hope) + worry * 0.5 + bankP * 0.25;
    np.smile = lerp(-0.3, 0.28, hope) - worry * 0.5 - bankP * 0.2; np.lidL = np.lidR = lerp(0.04, 0.24, hope) - worry * 0.18;
    np.handR[1] += 0.07 * Math.sin(seg(t, count - 0.1, count + 0.5) * Math.PI) * 4;
    np.open = mouth * 0.95 + 0.08 * (1 - hope);
    if (t > priceT && t < priceT + 0.7) np.headTilt = 0.06 * Math.sin((t - priceT) * 16) * (1 - seg(t, priceT + 0.45, priceT + 0.7));
    // Slick
    const labT = wt('03_chase', 'lab'), labK = ease(seg(t, labT - 0.16, labT + 0.08));
    const bow = ease(seg(t, helpT - 0.1, helpT + 0.3)), laptop = ease(seg(t, connT - 0.35, connT - 0.12)), rub = ease(seg(t, afterT + 0.15, afterT + 0.45)), sell = ease(seg(t, priceT + 0.7, priceT + 1.05)), leanIn = ease(seg(t, bankT - 0.2, bankT + 0.1));
    const armsCross = { L: [-0.35, 2.35, 0.5], R: [0.35, 2.35, 0.55] };
    const armsPolite = { L: [-0.5, 2.45, 0.55], R: [0.6, 2.45, 0.55] };
    const armsLaptop = { L: [-0.95, 2.65 + 0.05 * Math.sin(t * 5), 0.4], R: [0.62, 2.55, 0.66] };
    const armsRub = { L: [-0.3, 2.42 + 0.06 * Math.sin(t * 16), 0.55], R: [0.3, 2.42 - 0.06 * Math.sin(t * 16), 0.55] };
    const armsSell = { L: [-0.95, 2.35, 0.45], R: [1.15, 2.9 + 0.05 * Math.sin(t * 6), 0.4] };
    const armsBank = { L: [-0.8, 2.6, 0.55], R: [0.8, 2.6 + 0.03 * Math.sin(t * 6), 0.6] };
    const mix = (a, b, k) => ({ L: a.L.map((v, i) => lerp(v, b.L[i], k)), R: a.R.map((v, i) => lerp(v, b.R[i], k)) });
    let A = mix(armsCross, armsPolite, bow); A = mix(A, armsLaptop, laptop); A = mix(A, armsRub, rub); A = mix(A, armsSell, sell); A = mix(A, armsBank, leanIn);
    sp.handL = A.L; sp.handR = A.R;
    sp.bendL = lerp(lerp(0.5, 0.45, bow), 0.6, Math.max(laptop * (1 - rub), rub * (1 - sell), leanIn)); sp.bendR = lerp(lerp(-0.5, -0.45, bow), -0.6, Math.max(laptop * (1 - rub), rub * (1 - sell), leanIn));
    sp.smile = lerp(lerp(0.9, 0.8, bow), 1.0, Math.max(rub, sell, leanIn)); sp.brow = lerp(lerp(0.7, 0.32, bow), 0.92, Math.max(rub, sell, leanIn)); sp.lidL = lerp(0.5, 0.56, bow); sp.lidR = lerp(0.42, 0.56, bow);
    sp.tilt = lerp(lerp(-0.2, 0.55, bow), -0.22, sell) - 0.13 * leanIn; sp.lookX = -0.52; sp.headTurn = -0.12 - 0.08 * leanIn; sp.headTilt = 0.1 * Math.sin(t * 2.4) * bow * (1 - laptop) + (t > afterT + 0.3 ? 0.04 * Math.sin(t * 9) * rub * (1 - sell) : 0);
    sp.lean = -0.055 * leanIn; sp.squash = 0.07 * Math.exp(-Math.max(0, t - labT) * 6) * (t >= labT - 0.12 ? 1 : 0) + 0.04 * Math.exp(-Math.max(0, t - afterT) * 5) * (t >= afterT ? 1 : 0);
    sp.open = mouth * 0.85 + 0.2 * labK * (1 - bow) + 0.14 * Math.max(rub, sell, leanIn);
    sy = 0.05 * Math.exp(-Math.max(0, t - labT) * 5) * Math.abs(Math.sin((t - labT) * 12)) * (t >= labT - 0.12 ? 1 : 0) + 0.035 * Math.abs(Math.sin(t * 6)) * rub * (1 - sell) + 0.03 * Math.abs(Math.sin(t * 4)) * Math.max(sell, leanIn);
  } else if (idx === 3) { // tell
    const read = wt('04_tell', 'read'), shout = wt('04_tell', 'shouting'), wants = wt('04_tell', 'wants'), real = wt('04_tell', 'real'), call = wt('04_tell', 'call');
    const calm = ease(seg(t, real - 0.15, real + 0.2)), wag = ease(seg(t, shout - 0.1, shout + 0.2)) * (1 - calm);
    np.handR = [0.92 + 0.02 * Math.sin(t * 7), 1.78 + 0.03 * Math.sin(t * 8), 0.46];
    np.handL = t < read + 0.5 ? [-0.5 + 0.04 * Math.sin(t * 7), 2.95 + 0.04 * Math.sin(t * 8), 0.62] : [lerp(lerp(0.15, 0.25, calm), 0.3, wag), 2.72 + 0.06 * Math.sin(t * 9) * wag, 0.62];
    np.brow = 0.9 + 0.1 * calm; np.smile = lerp(0.05, 0.34, calm); np.lidL = np.lidR = 0.22; np.tilt = 0.3; np.lookX = lerp(0.26, 0.55, ease(seg(t, real - 0.1, real + 0.2))); np.lookY = 0.05; np.headTurn = lerp(0.22, 0.44, calm);
    np.open = mouth * 0.95 + 0.03 * calm;
    if (t > call - 0.05) np.headTilt = 0.07 * Math.sin((t - call + 0.05) * 16) * (1 - seg(t, call + 0.5, call + 0.85));
    sp.smile = lerp(0.35, -0.15, calm); sp.brow = 1.0 + 0.06 * calm; sp.tilt = lerp(0.2, -0.1, calm); sp.lookX = -0.5; sp.headTurn = -0.1; sp.maskSlip = lerp(0.18, 0.34, calm);
    sp.handL = [-1.08, lerp(2.72, 2.4, calm) + 0.04 * Math.sin(t * 13), 0.33]; sp.handR = [1.08, lerp(2.72, 2.4, calm) + 0.04 * Math.cos(t * 13), 0.33]; sp.bendL = 0.55; sp.bendR = -0.55;
    sp.lean = lerp(-0.05, -0.07, calm); sp.headTilt = 0.03 * Math.sin(t * 11) * (1 - calm) + 0.1 * calm; sp.lidL = 0.06; sp.lidR = 0.06;
    sp.squash = 0.05 * calm + 0.06 * Math.exp(-Math.max(0, t - call) * 7) * (t >= call ? 1 : 0); sp.open = mouth * 0.85 + 0.1 * calm;
  } else if (idx === 4) { // action
    const dont = wt('05_action', "don't"), closeB = wt('05_action', 'close'), browser = wt('05_action', 'browser'), stuck = wt('05_action', 'stuck'), restart = wt('05_action', 'restart'), andT = wt('05_action', 'and'), never = wt('05_action', 'never'), control = wt('05_action', 'control'), screen = wt('05_action', 'screen');
    const sw = ease(seg(t, closeB - 0.08, browser + 0.22)), press = ease(seg(t, restart - 0.1, restart + 0.12)) * (1 - ease(seg(t, restart + 0.5, restart + 0.8))), palm = ease(seg(t, andT - 0.05, andT + 0.25));
    np.handR = [0.88 + 0.02 * Math.sin(t * 6), 1.98 + 0.03 * Math.sin(t * 7), 0.44];
    let hl = [-0.22, 2.72 + 0.05 * Math.sin(t * 9), 0.6];
    if (t > closeB - 0.1 && t < stuck) hl = [lerp(-0.6, 0.35, sw), lerp(2.9, 2.55, sw), 0.55];
    if (t >= stuck) hl = [lerp(0.35, 0.3, press), lerp(2.75, 2.45, press), lerp(0.55, 0.42, press)];
    if (t > andT) hl = [lerp(0.3, 0.38, palm) + 0.03 * Math.sin(t * 6), lerp(2.45, 2.8, palm), 0.62];
    np.handL = hl;
    np.brow = 0.9 + 0.15 * palm; np.smile = lerp(0.0, 0.12, ease(seg(t, restart, restart + 0.4))); np.lidL = np.lidR = 0.22; np.tilt = 0.3; np.lookX = lerp(0.28, 0.56, ease(seg(t, andT - 0.1, andT + 0.2))); np.lookY = 0.08; np.headTurn = lerp(0.24, 0.44, ease(seg(t, andT - 0.1, andT + 0.2))); np.open = mouth * 0.95 + 0.03;
    if (t > dont && t < closeB - 0.15) np.headTilt = 0.07 * Math.sin((t - dont) * 16);
    if (t > never && t < never + 0.8) np.headTilt = 0.06 * Math.sin((t - never) * 17) * (1 - seg(t, never + 0.5, never + 0.8));
    // Slick
    const hug = ease(seg(t, control - 0.22, control + 0.05)), wave = ease(seg(t, restart - 0.1, restart + 0.1)) * (1 - hug);
    sp.handL = [lerp(-1.0, -0.5, hug), lerp(2.42, 2.28, hug) + 0.03 * Math.sin(t * 9), lerp(0.3, 0.62, hug)];
    sp.handR = [lerp(lerp(1.0, 1.15, wave), 0.5, hug), lerp(lerp(2.42, 2.85, wave), 2.28, hug) + 0.06 * Math.sin(t * 12) * wave * (1 - hug), lerp(0.3, 0.62, hug)];
    sp.bendL = lerp(0.4, 0.6, hug); sp.bendR = lerp(-0.4, -0.6, hug); sp.smile = -0.22 - 0.1 * hug; sp.brow = 1.0; sp.maskSlip = 0.28; sp.lidL = 0.08; sp.lidR = 0.08; sp.lookX = -0.5; sp.headTurn = 0.1 * hug; sp.headTilt = 0.12 + 0.05 * hug; sp.lean = -0.09 - 0.02 * hug; sp.squash = 0.04 + 0.05 * hug; sp.open = mouth * 0.85 + 0.05;
    sy = 0.012 * Math.sin(t * 26) * hug;
  } else { // cta
    const slickW = wt('06_cta', 'slick'), closeT = slickW + 0.33, seven = wt('06_cta', 'seven'), which = wt('06_cta', 'which');
    const sw = ease(seg(t, closeT - 0.16, closeT + 0.1)), laugh = ease(seg(t, closeT + 0.1, closeT + 0.45)), ask = ease(seg(t, which - 0.08, which + 0.18));
    np.handR = [0.88, 2.02 + 0.03 * Math.sin(t * 7), 0.46];
    np.handL = t < closeT - 0.2 ? [-0.85, 1.6, 0.38] : (t < which - 0.1 ? [lerp(-0.15, -0.55, sw), lerp(2.85, 2.0, sw), 0.5] : [0.32 + 0.06 * Math.sin(t * 6), 2.82 + 0.06 * Math.sin(t * 6 + 0.6), 0.46]);
    np.smile = lerp(0.55, 1.0, laugh); np.brow = 0.55; np.lidL = np.lidR = lerp(0.2, 0.16, laugh); np.tilt = 0.24; np.lookX = 0.52; np.headTurn = 0.2; np.open = mouth * 0.95 + 0.14 * laugh;
    if (t > closeT + 0.15) { ny = 0.04 * Math.abs(Math.sin(t * 7)); np.headTilt = 0.07 * Math.sin(t * 6); }
    // Slick
    const slam = ease(seg(t, closeT, closeT + 0.12)), shock = t >= closeT + 0.05 ? Math.exp(-Math.max(0, t - closeT) * 3.5) : 0, fan = ease(seg(t, seven - 0.08, seven + 0.2)), shrug = ease(seg(t, which - 0.1, which + 0.14));
    const proud = { L: [-1.0, 2.8, 0.4], R: [1.0, 2.8, 0.4] };
    const heads = { L: [-0.58, 3.45, 0.42], R: [0.58, 3.45, 0.42] };
    const windL = [-1.22 + 0.28 * Math.sin(t * 9), 2.95 + 0.2 * Math.cos(t * 9), 0.35], windR = [1.22 + 0.28 * Math.cos(t * 9 + 1), 2.95 + 0.2 * Math.sin(t * 9 + 1), 0.35];
    const shrugL = [-1.2, 3.05 + 0.04 * Math.sin(t * 6), 0.35], shrugR = [1.2, 3.05 + 0.04 * Math.sin(t * 6 + 0.5), 0.35];
    let A = { L: proud.L.map((v, i) => lerp(v, heads.L[i], slam)), R: proud.R.map((v, i) => lerp(v, heads.R[i], slam)) };
    A = mixArms(A, { L: windL, R: windR }, fan); A = mixArms(A, { L: shrugL, R: shrugR }, shrug);
    sp.handL = A.L; sp.handR = A.R; sp.bendL = 0.58; sp.bendR = -0.58;
    sp.smile = lerp(lerp(1.0, 0.1, slam), lerp(0.3, 0.45, shrug), fan); sp.brow = lerp(0.8, 1.05, slam); sp.tilt = lerp(-0.25, lerp(0.15, -0.22, shrug), fan); sp.lidL = lerp(0.5, 0.05, slam); sp.lidR = lerp(0.5, 0.05, slam);
    sp.lookX = -0.45; sp.headTurn = -0.1 + 0.16 * Math.sin((t - which) * 3) * shrug; sp.maskSlip = 0.12 * slam; sp.headTilt = 0.1 * Math.sin(t * 11) * fan * (1 - shrug) + 0.09 * Math.sin((t - which) * 4) * shrug; sp.lean = 0.03 * Math.sin(t * 5) * (1 - fan); sp.squash = 0.1 * shock + 0.03 * Math.sin(t * 12) * fan * (1 - shrug);
    sp.open = mouth * 0.85 + 0.1 * slam;
    sy = 0.055 * Math.abs(Math.sin(t * 9)) * fan * (1 - shrug) + 0.025 * Math.abs(Math.sin(t * 5)) * laugh * (1 - fan);
  }
  function mixArms(a, b, k) { return { L: a.L.map((v, i) => lerp(v, b.L[i], k)), R: a.R.map((v, i) => lerp(v, b.R[i], k)) }; }
  const nB = Math.sin(t * 1.55 + 0.4) > 0.9965 ? 1 : 0; if (nB) { np.lidL = 1; np.lidR = 1; }
  const sB = Math.sin(t * 1.45 + 2.1) > 0.9965 ? 1 : 0; if (sB) { sp.lidL = 1; sp.lidR = 1; }
  if (nwalk != null) np.walk = nwalk; if (swalk != null) sp.walk = swalk;
  nora.position.set(nx, ny, nz); nora.rotation.y = nry; nora.pose({ t, ...np });
  slick.position.set(sx, sy, sz); slick.rotation.y = sry; slick.pose({ t, ...sp });
  const cs = Math.cos(sry), sn = Math.sin(sry);
  const worldHand = (bx, by, bz, h) => [bx + h[0] * cs + h[2] * sn, by + h[1], bz - h[0] * sn + h[2] * cs];
  return { nx, ny, nz, sx, sy, sz, nhR: [nx + np.handR[0], ny + np.handR[1], nz + np.handR[2]], nhL: [nx + np.handL[0], ny + np.handL[1], nz + np.handL[2]], shR: worldHand(sx, sy, sz, sp.handR), shL: worldHand(sx, sy, sz, sp.handL) };
}

const PANEL_POS = [[0.35, 4.18, -0.25], [1.15, 4.4, -0.15], [1.98, 4.1, -0.25], [2.05, 3.18, 0.15], [1.95, 2.2, 0.2], [0.05, 3.38, -0.05], [0.18, 2.34, 0.05]];
const SAND_DEFAULT = [0.15, 0.2, 0.15];
function updateProps(t, idx, pos, monShot) {
  const countdown = wt('03_chase', 'countdown'), lab = wt('03_chase', 'lab'), connect = wt('03_chase', 'connect'), after = wt('03_chase', 'after'), price = wt('03_chase', 'price'), bank = wt('03_chase', 'bank');
  const real = wt('04_tell', 'real'), control = wt('05_action', 'control'), slickW = wt('06_cta', 'slick'), closeT = slickW + 0.33, seven = wt('06_cta', 'seven');
  // monitor state
  let state = 'alert', flashing = false;
  if (idx <= 1) { state = 'alert'; flashing = true; }
  else if (idx === 2) { if (t < countdown - 0.12) { state = 'alert'; flashing = true; } else if (t < lab - 0.18) state = 'countdown'; else if (t < after - 0.18) state = 'tech'; else if (t < bank - 0.15) state = 'problems'; else state = 'bank'; }
  else if (idx === 3) state = t < real - 0.12 ? 'tellA' : 'tellB';
  else if (idx === 4) state = 'action'; else state = 'cta';
  const flashOn = Math.floor(t / 0.3) % 2 === 0;
  const mtex = state === 'alert' ? (flashOn ? TEX.alertA : TEX.alertB) : TEX[state];
  const mat = monScr.material; if (mat.map !== mtex) { mat.map = mtex; mat.needsUpdate = true; }
  const glowCol = state === 'alert' ? 0xff3b30 : state === 'countdown' ? 0xff5d47 : state === 'problems' ? 0xff7059 : state === 'bank' || state === 'tellA' ? 0xFFE14D : 0x5fe6ef;
  monGlow.material.color.setHex(glowCol);
  monGlow.material.opacity = (state === 'alert' ? (flashOn ? 0.34 : 0.14) : 0.17 + 0.07 * Math.sin(t * 2.2));
  screenLight.color.setHex(glowCol);
  screenLight.intensity = monShot ? 0 : (state === 'alert' ? (flashOn ? 30 : 5) : 9 + 3 * Math.sin(t * 2.2));

  // sandwich
  const hits = wt('02_chase', 'hits');
  let sPos, sRot = [0.1, 0.2, 0.15 + 0.04 * Math.sin(t * 6)];
  if (idx === 0 || (idx === 1 && t < hits - 0.02)) { sPos = [pos.nhR[0] + 0.02, pos.nhR[1] + 0.05, pos.nhR[2] + 0.05]; sRot = [0.1, 0.2, 0.15 + 0.04 * Math.sin(t * 6)]; }
  else if (idx === 1 && t < hits + 0.42) { const k = seg(t, hits - 0.02, hits + 0.42), e = ease(k); sPos = [lerp(pos.nhR[0] + 0.02, -0.45, e), lerp(pos.nhR[1] + 0.05, 5.02, e), lerp(pos.nhR[2] + 0.05, 0.55, e)]; sRot = [-k * 10, 0.2, k * 3]; }
  else if (idx === 1) { const wob = 0.012 * Math.sin(t * 32) * Math.exp(-(t - hits - 0.42) * 5); sPos = [-0.45, 5.02 + wob, 0.55]; sRot = [-10, 0.2, 3 + wob]; }
  else if (idx === 2 && t < 14.05) { sPos = [-0.45, 5.02, 0.55]; sRot = [-10, 0.2, 3 + 0.012 * Math.sin(t * 30)]; }
  else if (idx === 2 && t < 14.55) { const k = seg(t, 14.05, 14.55); sPos = [lerp(-0.45, pos.nhR[0] + 0.02, k), lerp(5.02, pos.nhR[1] + 0.05, k * k), lerp(0.55, pos.nhR[2] + 0.05, k)]; sRot = [lerp(-10, 0.1, k), 0.2, lerp(3, 0.15, k)]; }
  else { sPos = [pos.nhR[0] + 0.02, pos.nhR[1] + 0.05, pos.nhR[2] + 0.05]; }
  sandwich.position.set(...sPos); sandwich.rotation.set(...sRot); sandwich.visible = !monShot;

  // lab coat + poof
  const coatOn = (idx === 2 && t >= lab - 0.14) || idx >= 3;
  labCoat.visible = coatOn;
  if (coatOn) { const ck = idx === 2 ? ease(seg(t, lab - 0.14, lab + 0.06)) : 1; const pop = idx === 2 ? (0.55 + 0.45 * ck + 0.16 * Math.sin(seg(t, lab + 0.06, lab + 0.36) * Math.PI)) : 1; labCoat.scale.setScalar(Math.max(0.001, pop)); }
  const poofOn = idx === 2 && t > lab - 0.08 && t < lab + 0.55;
  poof.visible = poofOn;
  if (poofOn) { const k = seg(t, lab - 0.08, lab + 0.55); poof.position.set(pos.sx, 3.0, pos.sz + 1.05); poof.scale.setScalar(0.55 + 1.25 * ease(k)); poof.material.opacity = 1 - seg(k, 0.55, 1); poof.rotation.z = -0.15 + 0.12 * Math.sin(k * 9); }

  // laptop prop
  const lapOn = (idx === 2 && t > connect - 0.35 && t < after + 0.12) || (idx === 4 && t > control - 0.25);
  laptop.visible = lapOn && !monShot;
  if (laptop.visible) {
    if (idx === 2) { laptop.position.set(pos.shR[0] + 0.0, pos.shR[1] + 0.04, pos.shR[2] + 0.16); laptop.rotation.set(0.06, -0.4, 0.04 + 0.03 * Math.sin(t * 6)); laptop.scale.setScalar(1.12); }
    else { laptop.position.set(pos.sx - 0.48, pos.sy + 2.28, pos.sz + 0.8); laptop.rotation.set(0.1, -0.42, 0.05 * Math.sin(t * 24)); laptop.scale.setScalar(1.12); }
  }

  // big popup gag
  const popOn = idx === 5 && t < closeT + 0.15;
  popupMain.visible = popOn;
  if (popOn) {
    const pop = ease(seg(t, 57.36, 57.62)); const slam = ease(seg(t, closeT, closeT + 0.12));
    const sc = 0.001 + pop * (1 + 0.1 * Math.sin(seg(t, 57.62, 57.9) * Math.PI));
    popupMain.position.set(pos.sx, 2.95 - 0.06 * slam, pos.sz + 0.82); popupMain.rotation.set(0, -0.08, (t > closeT - 0.22 ? 0.03 * Math.sin(t * 42) : 0) + 0.035 * Math.sin(t * 4.5) + 0.1 * slam);
    popupMain.scale.set(sc, sc * lerp(1, 0.02, slam), 1);
  }
  // seven trick popups
  trickCards.forEach((m, i) => {
    const t0 = seven + i * 0.075, k = ease(seg(t, t0, t0 + 0.28));
    if (idx !== 5 || t < t0) { m.visible = false; return; }
    m.visible = true; const b = 1 + 0.14 * Math.sin(seg(t, t0 + 0.28, t0 + 0.62) * Math.PI);
    m.position.set(PANEL_POS[i][0], PANEL_POS[i][1] + 0.045 * Math.sin(t * 3 + i * 1.3), PANEL_POS[i][2]);
    m.rotation.set(0.03 * Math.sin(t * 2.2 + i), 0.14 * (i - 3) * 0.25, [-0.07, 0.05, -0.04, 0.06, -0.05, 0.04, -0.06][i] + 0.05 * Math.sin(t * 3 + i));
    m.scale.setScalar(Math.max(0.001, k * b));
    m.material.opacity = seg(t, t0, t0 + 0.14);
  });
  // price tags
  priceTags.forEach((m, i) => {
    const t0 = price - 0.06 + i * 0.13, k = ease(seg(t, t0, t0 + 0.34));
    if (idx !== 2 || t < t0 || t > bank - 0.1 || monShot) { m.visible = false; return; }
    m.visible = true; const base = TAG_POS[i];
    m.position.set(base[0] * (0.6 + 0.4 * k), lerp(3.85, base[1], k) + 0.045 * Math.sin(t * 3 + i), base[2]);
    m.rotation.set(0, 0.1 * (i - 1.5), TAG_ROT[i] + 0.06 * Math.sin(t * 4 + i));
    m.scale.setScalar(Math.max(0.001, 0.5 + 0.5 * k));
  });
}

// ---------------------------------------------------------------------------
// Camera shots
// ---------------------------------------------------------------------------
function mkCam(px, py, pz, lx, ly, lz, fov = 34, push = 0.6) { return { p0: [px, py, pz], p1: [px, py - 0.05, pz - push], l0: [lx, ly, lz], l1: [lx, ly, lz], fov }; }
const C = {
  wide: mkCam(0, 3.1, 15.2, 0, 2.72, 0, 34, 0.9),
  nora: mkCam(-1.35, 2.95, 7.4, -1.35, 2.8, 0.2, 34, 0.5),
  slick: mkCam(1.22, 3.05, 8.4, 1.22, 2.98, -0.1, 34, 0.5),
  mon: mkCam(0, 3.45, 4.95, 0, 3.45, -2.35, 34, 0.3),
  two: mkCam(0, 3.1, 14.2, 0, 2.86, 0, 34, 0.7),
};
const TEMPLATES = [C.wide, C.nora, C.slick, C.mon, C.two];
const ORDER = [[0, 3, 1], [3, 0, 4], [0, 3, 2, 3, 0, 3, 0, 3], [1, 3, 4, 0], [0, 3, 1, 2], [0, 2, 4]];
const SHOTS = [];
for (let i = 0; i < N; i++) {
  const [t0, t1] = BOUNDS[i], dur = t1 - t0; let n = Math.max(1, Math.ceil(dur / 3.1)); if (n > 1 && dur / n < 2.0) n--;
  const order = ORDER[i].slice(0, n);
  for (let k = 0; k < n; k++) { const cam = TEMPLATES[order[k % order.length]]; SHOTS.push({ t0: t0 + dur * k / n, t1: t0 + dur * (k + 1) / n, kind: cam.l0[2] < -2 ? 'monitor' : 'normal', ...cam }); }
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
  { k: 'COLD OPEN · S1E05', t: '“WARNING! Virus detected! Call this number immediately!”', s: 'One loud pop-up, one very startled Nora.' },
  { k: 'THE HOOK', t: 'One loud beep.', s: 'A flashing red screen — and Nora’s sandwich is on its way to the ceiling.' },
  { k: 'THE CHASE', t: '“A helpful technician, naturally.”', s: 'Won’t close? A countdown? A lab coat? That’s the whole fake pop-up.' },
  { k: 'THE TELL', t: 'Shouting. And a phone number.', s: 'Real security warnings don’t ask you to call a number.' },
  { k: 'DO THIS', t: 'Don’t call. Close the browser.', s: 'If it’s stuck, restart the computer — and never hand over remote control.' },
  { k: 'GOTCHA · CTA', t: 'One Slick closed, seven to go.', s: 'Which trick should he try next?' },
];
function stampAt(t, idx) {
  if (idx === 0) return "DON'T CALL THAT NUMBER";
  if (idx === 1) return t >= wt('02_chase', 'sandwich') - 0.1 ? 'SANDWICH: CEILING' : 'ONE LOUD BEEP';
  if (idx === 2) { const lab = wt('03_chase', 'lab'), price = wt('03_chase', 'price'), bank = wt('03_chase', 'bank'); return t >= bank - 0.15 ? 'SHOW ME YOUR BANK PAGE' : t >= price - 0.1 ? "EVERY 'PROBLEM' HAS A PRICE" : t >= lab - 0.15 ? '“HELPFUL TECHNICIAN”, NATURALLY' : "THE WINDOW WON'T CLOSE"; }
  if (idx === 3) return t >= wt('04_tell', 'real') - 0.12 ? "REAL WARNINGS DON'T ASK FOR A CALL" : 'SHOUTING + A PHONE NUMBER';
  if (idx === 4) { const closeB = wt('05_action', 'close'), restart = wt('05_action', 'restart'), control = wt('05_action', 'control'); return t >= control - 0.1 ? 'NO REMOTE CONTROL FOR STRANGERS' : t >= restart - 0.1 ? 'STUCK? RESTART THE COMPUTER' : t >= closeB - 0.1 ? 'CLOSE THE BROWSER' : "DON'T CALL"; }
  return t >= wt('06_cta', 'seven') - 0.1 ? 'ONE CLOSED · SEVEN TO GO' : 'ONE SLICK, CAUGHT';
}
let lastChapter = -1, lastCue = null, lastActiveWord = -1, lastStamp = '';
function updateUI(t, idx) {
  if (idx !== lastChapter) { lastChapter = idx; ui.kicker.textContent = CH[idx].k; ui.title.textContent = CH[idx].t; ui.sub.textContent = CH[idx].s; }
  const stamp = stampAt(t, idx);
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
  const monShot = shotAt(t).kind === 'monitor';
  const pos = updateCast(t, idx, monShot); updateProps(t, idx, pos, monShot); updateCamera(t); renderer.render(scene, camera); updateUI(t, idx); window.__t = t;
}
update(0); window.READY = true; window.seek = update;
window.__timelines = window.__timelines || {};
window.__timelines['s1e05'] = { duration: () => DUR, pause() {}, play() {}, seek: (t) => update(t), totalTime: () => lastT, time: () => lastT, progress: () => lastT / DUR };
const onSeek = e => { if (e && e.detail && typeof e.detail.time === 'number') update(e.detail.time); };
window.addEventListener('hf-seek', onSeek); document.addEventListener('hf-seek', onSeek);
