import * as THREE from 'three';
import { makeNora, makeSlick } from '/lib3d/cast3d.js';
window.THREE = THREE;

const W = 1920, H = 1080;
const timing = await (await fetch('/episodes/l1/timing.json', { cache: 'no-store' })).json();
const LINES = timing.lines;
const lineById = Object.fromEntries(LINES.map(l => [l.id, l]));
const DUR = timing.duration;
const $ = id => document.getElementById(id);
const ui = { chapter: $('chapter'), kicker: $('chapter-kicker'), title: $('chapter-title'), sub: $('chapter-sub'), stamp: $('stamp'), captions: $('captions'), quiz: $('quiz'), rule: $('rule'), endcard: $('endcard') };

const renderer = new THREE.WebGLRenderer({ canvas: $('stage'), antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.setClearColor(0x0b0908, 1);
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0b0908);
scene.fog = new THREE.Fog(0x0b0908, 18, 46);
const camera = new THREE.PerspectiveCamera(34, W / H, 0.1, 100);
scene.add(new THREE.HemisphereLight(0xfff0d8, 0x3a2c22, 1.55));
const keyLight = new THREE.DirectionalLight(0xfff1da, 2.0); keyLight.position.set(-3.5, 8, 7.5); scene.add(keyLight);
const fillLight = new THREE.DirectionalLight(0x5fe6ef, 0.62); fillLight.position.set(5, 4, 5); scene.add(fillLight);
const rimLight = new THREE.DirectionalLight(0xff8a4c, 0.7); rimLight.position.set(0, 4, -6); scene.add(rimLight);

const clamp01 = x => Math.max(0, Math.min(1, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const ease = x => x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;

function canvasTex(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); fn(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function mono(g, text, x, y, size, color = '#FFE14D', weight = 700, align = 'left') {
  g.font = `${weight} ${size}px Consolas, 'Courier New', monospace`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x, y);
}
function serif(g, text, x, y, size, color = '#fff', weight = 700, align = 'left', italic = false) {
  g.font = `${italic ? 'italic ' : ''}${weight} ${size}px Georgia, 'Times New Roman', serif`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x, y);
}
function sans(g, text, x, y, size, color = '#fff', weight = 700, align = 'left') {
  g.font = `${weight} ${size}px 'Trebuchet MS', Arial, sans-serif`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x, y);
}
function wrapText(g, text, x, y, maxW, lineH, size, color, weight = 700, font = 'sans', align = 'left') {
  const setter = font === 'serif' ? serif : (font === 'mono' ? mono : sans);
  const words = text.split(' '); let line = ''; let yy = y;
  const measure = s => { g.font = `${weight} ${size}px ${font === 'serif' ? "Georgia, serif" : (font === 'mono' ? "Consolas, monospace" : "'Trebuchet MS', Arial, sans-serif")}`; return g.measureText(s).width; };
  for (const w of words) { const test = line ? line + ' ' + w : w; if (measure(test) > maxW && line) { setter(g, line, x, yy, size, color, weight, align); yy += lineH; line = w; } else line = test; }
  if (line) setter(g, line, x, yy, size, color, weight, align);
  return yy;
}

// ---------------------------------------------------------------------------
// Style-A set: dark chalkboard "holiday trap workshop"
// ---------------------------------------------------------------------------
const wallTex = canvasTex(2048, 1100, (g, w, h) => {
  const gr = g.createRadialGradient(w * 0.5, h * 0.55, 80, w * 0.5, h * 0.55, w * 0.62);
  gr.addColorStop(0, '#2a1a10'); gr.addColorStop(0.55, '#17110d'); gr.addColorStop(1, '#0b0908');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,240,215,.10)';
  for (let y = 30; y < h; y += 40) for (let x = 30; x < w; x += 40) { g.beginPath(); g.arc(x, y, 2.1, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(95,230,239,.10)'; g.lineWidth = 3;
  for (let r = 180; r < 900; r += 150) { g.beginPath(); g.arc(w * 0.5, h * 0.60, r, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); }
  mono(g, 'L1 · THE HOLIDAY TRAP MARATHON', 54, 44, 24, 'rgba(243,230,201,.35)');
});
const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 16), new THREE.MeshBasicMaterial({ map: wallTex }));
wall.position.set(0, 5.6, -3.5); scene.add(wall);

const floorTex = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#100d0b'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,235,205,.10)';
  for (let y = 16; y < h; y += 32) for (let x = 16; x < w; x += 32) { g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); }
});
const floor = new THREE.Mesh(new THREE.PlaneGeometry(42, 26), new THREE.MeshBasicMaterial({ map: floorTex }));
floor.rotation.x = -Math.PI / 2; scene.add(floor);

const rugTex = canvasTex(1024, 1024, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.fillStyle = 'rgba(28,22,17,.85)'; g.beginPath(); g.arc(512, 512, 500, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#5fe6ef'; g.lineWidth = 14; g.beginPath(); g.arc(512, 512, 470, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = 'rgba(243,230,201,.5)'; g.lineWidth = 7; g.beginPath(); g.arc(512, 512, 425, 0, Math.PI * 2); g.stroke();
  g.setLineDash([18, 16]); g.strokeStyle = 'rgba(255,93,71,.65)'; g.lineWidth = 6; g.beginPath(); g.arc(512, 512, 360, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
  mono(g, 'L1 · HOLIDAY TRAP MARATHON', 512, 490, 52, '#f3e6c9', 700, 'center');
  mono(g, 'STOP · CHECK · TELL', 512, 552, 38, '#5fe6ef', 700, 'center');
});
const rug = new THREE.Mesh(new THREE.CircleGeometry(4.3, 64), new THREE.MeshBasicMaterial({ map: rugTex, transparent: true }));
rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.012, 0.25); scene.add(rug);

function boardTexture(tag, title, body, accent, foot) {
  return canvasTex(920, 520, (g, w, h) => {
    g.fillStyle = '#14100d'; g.fillRect(0, 0, w, h);
    g.strokeStyle = accent; g.lineWidth = 14; g.strokeRect(12, 12, w - 24, h - 24);
    g.strokeStyle = 'rgba(243,230,201,.22)'; g.lineWidth = 3; g.strokeRect(34, 34, w - 68, h - 68);
    g.fillStyle = 'rgba(255,240,215,.10)';
    for (let y = 48; y < h; y += 36) for (let x = 48; x < w; x += 36) { g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill(); }
    mono(g, tag, 52, 76, 34, '#FFE14D');
    let yy = 146; const lines = title.split('\n');
    for (const ln of lines) { sans(g, ln, 50, yy, ln.length > 15 ? 66 : 78, '#fff', 700); yy += 80; }
    yy = wrapText(g, body, 52, yy + 12, w - 104, 56, 46, '#f3e6c9', 700, 'sans') + 54;
    if (foot) mono(g, foot, 52, h - 54, 30, accent);
  });
}
function makeBoard(tex, x, y, z, w = 2.55, h = 1.45) {
  const grp = new THREE.Group(); grp.position.set(x, y, z); scene.add(grp);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.22, h + 0.22), new THREE.MeshBasicMaterial({ color: 0x5fe6ef, transparent: true, opacity: 0.08 }));
  glow.position.z = -0.04; grp.add(glow);
  const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, h + 0.1, 0.07), new THREE.MeshBasicMaterial({ color: 0x0c0a08 })); grp.add(back);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex })); front.position.z = 0.04; grp.add(front);
  return { grp, front, glow };
}
const TEX = {
  b1msg: boardTexture('01 · PARCEL', 'PARCEL STUCK', 'Pay £1.99 today — tap here.', '#ff7059', 'unexpected message'),
  b1app: boardTexture('OFFICIAL CARRIER APP', 'OUT FOR DELIVERY', 'No fee. On its way.', '#5ee08a', '✓ checked yourself'),
  b1idle: boardTexture('01 · PARCEL', 'tracking?', "Check the carrier's own app.", '#5fe6ef', 'trap 01'),
  b2msg: boardTexture('02 · BOSS', '“Buy gift cards”', 'Today. Secret. Surprise.', '#ff7059', 'from a chat message'),
  b2dentist: boardTexture('02 · BOSS CALLED', 'AT THE DENTIST', '“No idea what you mean!”', '#5ee08a', '✓ called the saved number'),
  b2idle: boardTexture('02 · BOSS', 'urgent? secret?', 'Verify on a number you know.', '#5fe6ef', 'trap 02'),
  b3won: boardTexture('03 · PRIZE', "YOU'VE WON A HOLIDAY!", 'Processing fee → booking fee → tax.', '#FFE14D', 'you never entered…'),
  b3del: boardTexture('03 · DELETED', 'PRIZE? NO.', 'Real prizes are free.', '#5ee08a', '✓ stopped counting losses'),
  b3idle: boardTexture('03 · PRIZE', 'pay to collect?', 'Real prizes are free.', '#5fe6ef', 'trap 03'),
  b4msg: boardTexture('04 · REFUND', '+ £10,000.00', '“We sent too much…”', '#FFE14D', 'looks real?'),
  b4bank: boardTexture('04 · BANK CONFIRMED', 'PENDING · FAKE CHEQUE', 'Call the number on your card.', '#5ee08a', '✓ did not send anything'),
  b4idle: boardTexture('04 · REFUND', 'extra zeros?', 'Seeing a number ≠ keeping it.', '#5fe6ef', 'trap 04'),
};
const boards = {
  b1: makeBoard(TEX.b1idle, -3.55, 3.15, -2.95),
  b2: makeBoard(TEX.b2idle, -0.9, 3.15, -2.95),
  b3: makeBoard(TEX.b3idle, 1.45, 3.15, -2.95),
  b4: makeBoard(TEX.b4idle, 4.05, 3.15, -2.95),
};
function setBoard(b, tex) { if (b.front.material.map !== tex) { b.front.material.map = tex; b.front.material.needsUpdate = true; } }

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------
const edgeMat = new THREE.LineBasicMaterial({ color: 0x0d0a08 });
function propBox(geo, color, pos, parent, edge = true) {
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color })); m.position.set(...pos); if (edge) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat)); parent.add(m); return m;
}

// 01 Parcel stack
{
  const g = new THREE.Group(); g.position.set(-3.9, 0, -1.3); scene.add(g);
  propBox(new THREE.BoxGeometry(1.25, 0.95, 1.0), 0xb9854f, [0, 0.475, 0], g);
  propBox(new THREE.BoxGeometry(0.86, 0.62, 0.78), 0xc9955c, [0.08, 1.26, 0.02], g);
  propBox(new THREE.BoxGeometry(1.27, 0.12, 0.14), 0xe8d7ae, [0, 0.95, 0.44], g, false);
  const label = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.34), new THREE.MeshBasicMaterial({ map: canvasTex(420, 250, (c, w, h) => { c.fillStyle = '#f3e6c9'; c.fillRect(0, 0, w, h); c.strokeStyle = '#172033'; c.lineWidth = 8; c.strokeRect(6, 6, w - 12, h - 12); mono(c, 'TO: NORA', 26, 66, 40, '#172033'); mono(c, 'SHOES?', 26, 130, 46, '#9b2c24'); mono(c, 'TRACKING: …', 26, 196, 30, '#3f4b64'); }) }));
  label.position.set(-0.18, 0.52, 0.51); g.add(label);
}
// 02 Gift-card rack
{
  const g = new THREE.Group(); g.position.set(-0.9, 0, -1.95); scene.add(g);
  propBox(new THREE.BoxGeometry(1.6, 2.35, 0.28), 0x2b2018, [0, 1.18, 0], g);
  propBox(new THREE.BoxGeometry(1.78, 0.16, 0.5), 0x1a1410, [0, 0.08, 0.05], g);
  for (const sy of [0.78, 1.36, 1.94]) propBox(new THREE.BoxGeometry(1.46, 0.07, 0.34), 0xf3e6c9, [0, sy, 0.12], g, false);
  const hd = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 0.3), new THREE.MeshBasicMaterial({ map: canvasTex(720, 150, (c, w, h) => { c.fillStyle = '#f3e6c9'; c.fillRect(0, 0, w, h); c.strokeStyle = '#0f172a'; c.lineWidth = 8; c.strokeRect(5, 5, w - 10, h - 10); sans(c, 'GIFT CARDS', w / 2, h / 2 + 2, 66, '#172033', 700, 'center'); }) }));
  hd.position.set(0, 2.42, 0.17); g.add(hd);
  const cols = [0xff5d47, 0x5fe6ef, 0xf5b942, 0x7a4cd8];
  let k = 0;
  for (const sy of [0.84, 1.42, 2.0]) for (let j = 0; j < 4; j++) {
    const card = new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.42), new THREE.MeshBasicMaterial({ color: cols[(j + k) % 4], side: THREE.DoubleSide }));
    card.position.set(-0.51 + j * 0.34, sy + 0.25, 0.28); card.rotation.z = (j - 1.5) * 0.03; g.add(card); k++;
  }
}
// 03 Prize podium + star
{
  const g = new THREE.Group(); g.position.set(1.45, 0, -1.75); scene.add(g);
  propBox(new THREE.BoxGeometry(1.15, 0.34, 0.85), 0x3a2a1c, [0, 0.17, 0], g);
  propBox(new THREE.BoxGeometry(0.72, 0.62, 0.62), 0xd9a44c, [0, 0.65, 0], g);
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.2 : 0.46; const a = -Math.PI / 2 + i * Math.PI / 5; const x = Math.cos(a) * r, y = Math.sin(a) * r; if (i === 0) starShape.moveTo(x, y); else starShape.lineTo(x, y); }
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(starShape, { depth: 0.08, bevelEnabled: false }), new THREE.MeshBasicMaterial({ color: 0xffd35a }));
  star.position.set(0, 1.55, 0); g.add(star);
}
// 03 fee slips (appear in chapter 3)
const feeSlips = [];
{
  const defs = [['PROCESSING FEE', '£9.99'], ['BOOKING FEE', '£24.00'], ['TAX', '£61.00']];
  defs.forEach(([a, b], i) => {
    const tex = canvasTex(560, 260, (c, w, h) => { c.fillStyle = '#f3e6c9'; c.fillRect(0, 0, w, h); c.strokeStyle = '#0f172a'; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12); mono(c, 'PRIZE CLAIM', 32, 48, 28, '#9b2c24'); sans(c, a, 32, 120, 46, '#172033'); sans(c, b, 32, 196, 68, '#9b2c24'); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.5), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
    m.position.set(1.85 + (i === 1 ? 0.22 : i === 2 ? -0.08 : 0), 1.5 + i * 0.56, -0.35 + i * 0.05); m.rotation.z = (i - 1) * -0.07; m.visible = false; scene.add(m); feeSlips.push(m);
  });
}
// 04 Refund desk + giant cheque
const chequeTex = canvasTex(1400, 700, (g, w, h) => {
  g.fillStyle = '#f7e9c8'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#1d6f6d'; g.lineWidth = 24; g.strokeRect(18, 18, w - 36, h - 36);
  g.strokeStyle = '#111827'; g.lineWidth = 6; g.strokeRect(44, 44, w - 88, h - 88);
  mono(g, 'THE ALMOST BANK', 90, 106, 46, '#1d6f6d'); mono(g, 'CHEQUE No. 000001', w - 90, 106, 40, '#172033', 700, 'right');
  serif(g, 'PAY TO:', 90, 214, 44, '#3f4b64', 400); serif(g, 'NORA', 300, 214, 68, '#172033');
  g.fillStyle = '#172033'; g.fillRect(90, 258, w - 180, 6);
  serif(g, 'THE SUM OF:', 90, 330, 38, '#3f4b64', 400, 'left', true); serif(g, 'TEN THOUSAND ZEROS', 90, 400, 62, '#9b2c24');
  g.fillStyle = '#172033'; g.fillRect(90, 448, w - 180, 6); serif(g, '£10,000.00', 90, 532, 88, '#172033');
  mono(g, 'MEMO: REFUND — WE SENT TOO MUCH', 90, 620, 34, '#9b2c24');
  serif(g, 'signed: Slick', w - 100, 600, 44, '#1d3d7a', 700, 'right', true);
});
const cheque = new THREE.Group();
{
  const m1 = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.35), new THREE.MeshBasicMaterial({ map: chequeTex, side: THREE.DoubleSide })); m1.position.z = 0.02; cheque.add(m1);
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.45, 0.05), new THREE.MeshBasicMaterial({ color: 0x0c1626 })); back.position.z = -0.03; cheque.add(back);
  scene.add(cheque);
}
{
  const g = new THREE.Group(); g.position.set(4.05, 0, -1.3); scene.add(g);
  propBox(new THREE.BoxGeometry(1.65, 0.92, 0.9), 0x2b2018, [0, 0.46, 0], g);
  propBox(new THREE.BoxGeometry(1.82, 0.1, 1.02), 0xe6d4b0, [0, 0.97, 0], g);
  propBox(new THREE.BoxGeometry(0.8, 0.1, 0.56), 0x1f6d4b, [-0.2, 1.07, 0.05], g);
}
// Held phone
const phoneTextures = {
  parcelMsg: canvasTex(360, 680, (g, w, h) => { g.fillStyle = '#0c1220'; g.fillRect(0, 0, w, h); g.fillStyle = '#16233c'; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 36); g.fill(); g.strokeStyle = '#ff7059'; g.lineWidth = 8; g.stroke(); mono(g, 'UNKNOWN SENDER', w / 2, 70, 26, '#ff7059', 700, 'center'); sans(g, 'PARCEL STUCK', w / 2, 210, 44, '#fff', 700, 'center'); sans(g, 'PAY £1.99', w / 2, 300, 58, '#FFE14D', 700, 'center'); sans(g, 'tap here →', w / 2, 420, 38, '#f3e6c9', 700, 'center'); }),
  parcelApp: canvasTex(360, 680, (g, w, h) => { g.fillStyle = '#0c1220'; g.fillRect(0, 0, w, h); g.fillStyle = '#16233c'; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 36); g.fill(); g.strokeStyle = '#5ee08a'; g.lineWidth = 8; g.stroke(); mono(g, 'CARRIER APP', w / 2, 70, 28, '#5ee08a', 700, 'center'); sans(g, 'OUT FOR', w / 2, 210, 50, '#fff', 700, 'center'); sans(g, 'DELIVERY', w / 2, 276, 50, '#fff', 700, 'center'); sans(g, 'NO FEE', w / 2, 388, 58, '#5ee08a', 700, 'center'); sans(g, '✓ on its way', w / 2, 492, 34, '#f3e6c9', 700, 'center'); }),
  bossMsg: canvasTex(360, 680, (g, w, h) => { g.fillStyle = '#0c1220'; g.fillRect(0, 0, w, h); g.fillStyle = '#16233c'; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 36); g.fill(); g.strokeStyle = '#ff7059'; g.lineWidth = 8; g.stroke(); mono(g, 'BOSS · CHAT', w / 2, 70, 28, '#ff7059', 700, 'center'); sans(g, 'Buy gift cards', w / 2, 200, 44, '#fff', 700, 'center'); sans(g, 'for a client', w / 2, 262, 40, '#f3e6c9', 700, 'center'); sans(g, "it's a surprise", w / 2, 344, 36, '#FFE14D', 700, 'center'); sans(g, "don't mention it", w / 2, 404, 34, '#ff7059', 700, 'center'); }),
  prizePay: canvasTex(360, 680, (g, w, h) => { g.fillStyle = '#0c1220'; g.fillRect(0, 0, w, h); g.fillStyle = '#16233c'; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 36); g.fill(); g.strokeStyle = '#FFE14D'; g.lineWidth = 8; g.stroke(); mono(g, 'PRIZE CLAIM', w / 2, 70, 28, '#FFE14D', 700, 'center'); sans(g, 'PAY FEE', w / 2, 190, 52, '#fff', 700, 'center'); sans(g, '£9.99', w / 2, 280, 46, '#FFE14D', 700, 'center'); sans(g, '+ £24.00', w / 2, 356, 44, '#FFE14D', 700, 'center'); sans(g, '+ £61.00', w / 2, 432, 44, '#ff7059', 700, 'center'); }),
  refundMsg: canvasTex(360, 680, (g, w, h) => { g.fillStyle = '#0c1220'; g.fillRect(0, 0, w, h); g.fillStyle = '#16233c'; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 36); g.fill(); g.strokeStyle = '#FFE14D'; g.lineWidth = 8; g.stroke(); mono(g, 'SHOP REFUND', w / 2, 70, 28, '#FFE14D', 700, 'center'); sans(g, '+ £10,000', w / 2, 210, 52, '#fff', 700, 'center'); sans(g, 'send back', w / 2, 310, 40, '#f3e6c9', 700, 'center'); sans(g, 'the extra?', w / 2, 366, 40, '#f3e6c9', 700, 'center'); }),
  bankCall: canvasTex(360, 680, (g, w, h) => { g.fillStyle = '#0c1220'; g.fillRect(0, 0, w, h); g.fillStyle = '#16233c'; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 36); g.fill(); g.strokeStyle = '#5fe6ef'; g.lineWidth = 8; g.stroke(); mono(g, 'SAVED NUMBER', w / 2, 70, 28, '#5fe6ef', 700, 'center'); sans(g, 'CALLING', w / 2, 200, 46, '#fff', 700, 'center'); sans(g, 'YOUR BANK', w / 2, 280, 52, '#FFE14D', 700, 'center'); sans(g, 'number on card', w / 2, 400, 34, '#f3e6c9', 700, 'center'); }),
  bankOk: canvasTex(360, 680, (g, w, h) => { g.fillStyle = '#0c1220'; g.fillRect(0, 0, w, h); g.fillStyle = '#16233c'; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 36); g.fill(); g.strokeStyle = '#5ee08a'; g.lineWidth = 8; g.stroke(); mono(g, 'BANK SAYS', w / 2, 70, 28, '#5ee08a', 700, 'center'); sans(g, 'PENDING', w / 2, 196, 50, '#FFE14D', 700, 'center'); sans(g, 'FAKE CHEQUE', w / 2, 280, 46, '#ff7059', 700, 'center'); sans(g, '✓ nothing sent', w / 2, 420, 36, '#5ee08a', 700, 'center'); }),
};
const phone = new THREE.Group();
{
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.84, 0.06), new THREE.MeshLambertMaterial({ color: 0x1c2438 })); phone.add(body);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.72), new THREE.MeshBasicMaterial({ map: phoneTextures.parcelMsg })); screen.position.z = 0.033; phone.add(screen); phone.userData.screen = screen; scene.add(phone);
}
// Ribbon wrap for Slick's CTA gag
const ribbon = new THREE.Group();
{
  const coral = 0xff5d47, gold = 0xf5b942;
  const mk = (geo, color, pos, rot) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color })); m.position.set(...pos); m.rotation.set(...rot); ribbon.add(m); return m; };
  mk(new THREE.TorusGeometry(0.72, 0.12, 12, 40), coral, [0, 1.92, 0], [Math.PI / 2, 0, 0.12]);
  mk(new THREE.TorusGeometry(0.7, 0.11, 12, 40), gold, [0, 2.22, 0], [Math.PI / 2 + 0.5, 0.35, -0.2]);
  mk(new THREE.TorusGeometry(0.28, 0.09, 10, 26), coral, [0.0, 2.62, 0.36], [0.2, 0, 0.6]);
  mk(new THREE.TorusGeometry(0.28, 0.09, 10, 26), coral, [0.42, 2.72, 0.36], [0.2, 0, -0.6]);
  mk(new THREE.SphereGeometry(0.16, 16, 12), gold, [0.21, 2.62, 0.4], [0, 0, 0]);
  mk(new THREE.BoxGeometry(0.16, 0.75, 0.05), coral, [0.55, 2.1, 0.35], [0, 0, -0.35]);
  mk(new THREE.BoxGeometry(0.16, 0.62, 0.05), gold, [0.72, 2.2, 0.3], [0, 0, 0.3]);
  ribbon.visible = false; scene.add(ribbon);
}
// Coins for refund-tell
const coins = [];
for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.06, 22), new THREE.MeshBasicMaterial({ color: 0xffd35a })); c.rotation.x = Math.PI / 2; c.visible = false; scene.add(c); coins.push(c); }
// Garland across the top
{
  const cols = [0xffd35a, 0xff5d47, 0x5fe6ef, 0xf5b942];
  for (let i = 0; i < 17; i++) {
    const x = -5.6 + i * 0.7; const y = 4.72 - Math.abs(i - 8) * 0.045;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshBasicMaterial({ color: cols[i % 4] })); b.position.set(x, y, -2.82); scene.add(b);
  }
}

// ---------------------------------------------------------------------------
// Cast and timing helpers
// ---------------------------------------------------------------------------
const nora = makeNora(); scene.add(nora);
const slick = makeSlick(); slick.scale.setScalar(0.88); scene.add(slick);

const wordsById = Object.fromEntries(LINES.map(l => [l.id, l.words]));
function wt(id, word, occ = 1) {
  const target = word.toLowerCase().replace(/[^a-z0-9']/g, ''); let n = 0;
  for (const w of (wordsById[id] || [])) if (w.text.toLowerCase().replace(/[^a-z0-9']/g, '') === target) { n++; if (n === occ) return w.start; }
  return (lineById[id] ? lineById[id].start : 0) + 0.5;
}
function mouthAt(t) {
  for (const L of LINES) {
    if (t < L.start - 0.03 || t > L.end + 0.06) continue;
    for (const c of (L.chars || [])) {
      if (t >= c.start - 0.025 && t <= c.end + 0.03) {
        const k = c.ch.toLowerCase();
        if ('aeo'.includes(k)) return 0.95; if ('iu'.includes(k)) return 0.78; if (k === 'y') return 0.62;
        if ('mbp'.includes(k)) return 0.08; if ('fv'.includes(k)) return 0.24;
        if (' ,.!?;:—-\'"“”‘’…'.includes(k)) return 0.04; if (k === 'w') return 0.35; return 0.46;
      }
    }
  }
  return 0;
}

// Scene boundaries and character stops
const N = LINES.length;
const BOUNDS = LINES.map((l, i) => [i === 0 ? 0 : (LINES[i - 1].end + l.start) / 2, i === N - 1 ? DUR : (l.end + LINES[i + 1].start) / 2]);
const STOPS = [
  { nx: -1.2, nz: 0.2, nry: 0.22, sx: 1.7, sz: -0.2, sry: -0.25 },
  { nx: -1.8, nz: 0.2, nry: 0.12, sx: 1.7, sz: -0.2, sry: -0.25 },
  { nx: -2.4, nz: 0.2, nry: 0.18, sx: -0.9, sz: -0.3, sry: -0.35 },
  { nx: -2.4, nz: 0.2, nry: 0.18, sx: -0.8, sz: -0.35, sry: -0.35 },
  { nx: -0.6, nz: 0.25, nry: 0.12, sx: 0.4, sz: -1.25, sry: -0.1 },
  { nx: -0.6, nz: 0.25, nry: 0.12, sx: 0.9, sz: -0.25, sry: -0.25 },
  { nx: 1.0, nz: 0.25, nry: 0.05, sx: 2.6, sz: -0.4, sry: -0.32 },
  { nx: 1.0, nz: 0.25, nry: 0.05, sx: 2.7, sz: -0.45, sry: -0.32 },
  { nx: 3.1, nz: 0.25, nry: -0.06, sx: 4.5, sz: -0.35, sry: -0.34 },
  { nx: 3.1, nz: 0.25, nry: -0.06, sx: 4.55, sz: -0.4, sry: -0.34 },
  { nx: -1.4, nz: 0.25, nry: 0.22, sx: 1.5, sz: -0.1, sry: -0.22 },
  { nx: -1.6, nz: 0.25, nry: 0.2, sx: 1.8, sz: -0.1, sry: -0.2 },
  { nx: -1.5, nz: 0.25, nry: 0.22, sx: 1.4, sz: 0.08, sry: -0.2 },
];

function sceneIndexAt(t) {
  for (let i = 0; i < N; i++) if (t < BOUNDS[i][1]) return i;
  return N - 1;
}

function updateCast(t, idx) {
  const mouth = mouthAt(t);
  const stop = STOPS[idx]; const line = LINES[idx];
  let nx = stop.nx, nz = stop.nz, nry = stop.nry, ny = 0, nwalk = null;
  let sx = stop.sx, sz = stop.sz, sry = stop.sry, sy = 0, swalk = null;
  // walk across the gap from the previous stop
  if (idx > 0) {
    const prevEnd = LINES[idx - 1].end, start = line.start;
    if (t > prevEnd - 0.05 && t < start - 0.02) {
      const k = ease(seg(t, prevEnd + 0.05, start - 0.05));
      const p = STOPS[idx - 1];
      const distN = Math.hypot(stop.nx - p.nx, stop.nz - p.nz), distS = Math.hypot(stop.sx - p.sx, stop.sz - p.sz);
      if (distN > 0.25) { nx = lerp(p.nx, stop.nx, k); nz = lerp(p.nz, stop.nz, k); if (k > 0.01 && k < 0.99) nwalk = (t - prevEnd) * 9.5; }
      if (distS > 0.25) { sx = lerp(p.sx, stop.sx, k); sz = lerp(p.sz, stop.sz, k); if (k > 0.01 && k < 0.99) swalk = (t - prevEnd) * 9.5; }
    }
  }
  let np = { handL: [-0.95, 1.05, 0.3], handR: [0.95, 1.15, 0.4], smile: 0.3, brow: 0.1, tilt: 0.1, lidL: 0.12, lidR: 0.12, lookX: 0, lookY: 0, lean: 0, headTilt: 0, headTurn: 0, open: mouth * 0.95 + 0.02 };
  let sp = { handL: [-1.15, 2.15, 0.25], handR: [1.15, 2.15, 0.25], bendL: 0.35, bendR: -0.35, smile: 0.55, tilt: 0.5, lidL: 0.5, lidR: 0.42, lookX: 0, lookY: 0, maskSlip: 0, lean: 0, headTilt: 0, headTurn: 0, open: mouth * 0.85 + 0.03 };

  switch (idx) {
    case 0: { // hook
      const tRew = wt('01_hook', 'rewind');
      np.handR = [0.78, 2.55 + 0.04 * Math.sin(t * 6), 0.55]; np.lookX = -0.1; np.lookY = -0.28; np.brow = 0.9; np.smile = -0.1; np.lidL = np.lidR = 0.15; np.headTurn = 0.08; np.tilt = 0.25;
      if (t > tRew - 0.15) { np.lookX = 0.05; np.lookY = 0; np.lookTo = 0; np.brow = 0.55; np.smile = 0.15; np.handR = [0.82, 2.5, 0.55]; }
      sp.smile = 0.95; sp.brow = 0.7; sp.tilt = -0.25; sp.handL = [-1.1, 2.55, 0.35]; sp.handR = [1.22, 2.8 + 0.08 * Math.sin(t * 4), 0.4]; sp.headTilt = 0.06 * Math.sin(t * 3); sp.lean = 0.04 * Math.sin(t * 3); sp.lookX = -0.45;
      sy = 0.04 * Math.abs(Math.sin(t * 4.2)); break;
    }
    case 1: { // promise
      const marks = [[wt('02_promise', 'parcel'), -0.95, 0.55, 0.32, 0.95], [wt('02_promise', 'boss'), -0.4, 2.35, 0.5, 0.55], [wt('02_promise', 'prize'), 0.5, 2.4, 0.52, 0.25], [wt('02_promise', 'refund'), 0.92, 2.35, 0.5, -0.1]];
      let px = 0.3, py = 2.3, pz = 0.5, lx = 0, ly = 0, sm = 0.35;
      for (const [tm, hx, hy, hz, look] of marks) if (t >= tm - 0.15) { const k = ease(seg(t, tm - 0.15, tm + 0.25)); px = lerp(px, hx, k); py = lerp(py, hy, k); pz = lerp(pz, hz, k); lx = lerp(lx, look, k); sm = 0.55; }
      np.handR = [px, py, pz]; np.lookX = lx; np.brow = 0.55; np.smile = sm; np.tilt = 0.2; np.headTurn = lx * 0.25;
      sp.smile = 0.88; sp.brow = 0.65; sp.tilt = -0.2; sp.lookX = -0.55; sp.headTurn = -0.18; sp.handL = [-1.25, 2.65 + 0.06 * Math.sin(t * 4), 0.4]; sp.handR = [1.25, 2.65 - 0.06 * Math.sin(t * 4), 0.4]; sp.lean = 0.05 * Math.sin(t * 4); sy = 0.04 * Math.abs(Math.sin(t * 4));
      np.walk = nwalk || undefined; break;
    }
    case 2: { // parcel chase
      const hover = wt('03_chase', 'hovers'); const fee = wt('03_chase', 'fee');
      np.handR = [0.72, 2.42 + (t > hover - 0.8 ? 0.14 + 0.06 * Math.sin(t * 9) : 0.02 * Math.sin(t * 3)), 0.55]; np.lookX = 0.04; np.lookY = -0.3; np.headTurn = 0.1; np.tilt = 0.22 + (t > fee ? 0.15 : 0);
      np.brow = t > fee ? 0.9 : 0.55; np.smile = t > wt('03_chase', 'expecting') ? 0.22 : 0.08; np.lidL = np.lidR = 0.15;
      sp.smile = 0.82; sp.brow = 0.7; sp.tilt = 0.25; sp.lookX = -0.5; sp.lookY = -0.1; sp.headTurn = -0.15;
      sp.handL = [-0.3, 2.38 + 0.06 * Math.sin(t * 12), 0.48]; sp.handR = [0.3, 2.38 - 0.06 * Math.sin(t * 12), 0.48]; sp.bendL = 0.5; sp.bendR = -0.5; sp.lean = 0.05 + 0.03 * Math.sin(t * 3); sp.maskSlip = 0;
      sp.walk = swalk || undefined; break;
    }
    case 3: { // parcel tell
      const opens = wt('04_tell', 'opens'); const way = wt('04_tell', 'way');
      const k = ease(seg(t, opens - 0.1, opens + 0.4));
      np.handR = [lerp(0.7, 0.58, k), lerp(2.32, 2.5, k), 0.55]; np.lookX = 0.02; np.lookY = -0.24; np.headTurn = 0.08; np.brow = lerp(0.85, 0.4, k); np.smile = lerp(0.1, 0.72, ease(seg(t, way - 0.2, way + 0.25))); np.tilt = 0.22; np.lidL = np.lidR = lerp(0.15, 0.34, k);
      sp.smile = 0.42; sp.brow = 0.95; sp.tilt = -0.22; sp.lookX = -0.5; sp.headTurn = 0.12; sp.handL = [-1.12, 2.55, 0.32]; sp.handR = [1.12, 2.55, 0.32]; sp.lean = -0.05 + 0.02 * Math.sin(t * 5); sp.headTilt = 0.04 * Math.sin(t * 5); sp.walk = swalk || undefined; break;
    }
    case 4: { // boss chase
      const rack = wt('05_chase', 'rack'); const k = ease(seg(t, rack - 0.4, rack + 0.3));
      np.handR = [lerp(0.7, 0.85, k), lerp(2.3, 2.62, k) + 0.04 * Math.sin(t * 7) * k, 0.56]; np.lookX = 0.05; np.headTurn = 0.08; np.brow = 0.5; np.smile = t > wt('05_chase', 'politeness') ? 0.3 : 0.45; np.tilt = 0.22; np.lidL = np.lidR = 0.15; np.lean = 0.02;
      sp.smile = 1.0; sp.brow = 0.75; sp.tilt = -0.28; sp.lookX = -0.55; sp.handL = [-1.1, 2.85 + 0.1 * Math.sin(t * 6), 0.36]; sp.handR = [1.1, 2.85 - 0.1 * Math.sin(t * 6), 0.36]; sp.bendL = 0.5; sp.bendR = -0.5; sy = 0.05 * Math.abs(Math.sin(t * 6)); sp.lean = 0.05 * Math.sin(t * 3); break;
    }
    case 5: { // boss tell
      const ans = wt('06_tell', 'answers', 1) || wt('06_tell', 'dentist'); const laugh = wt('06_tell', 'laughs') || wt('06_tell', 'idea');
      np.handR = [0.38, 2.95, 0.48]; np.lookX = 0.05; np.lookY = 0; np.headTurn = 0.1; np.brow = 0.5; np.tilt = 0.2; np.smile = t > ans - 0.2 ? 0.85 : 0.25; np.open = mouth * 0.95 + (t > ans - 0.1 && t < ans + 1.4 ? 0.16 : 0.02); np.lidL = np.lidR = 0.2;
      sp.smile = t > ans - 0.2 ? -0.25 : 0.1; sp.brow = 1.05; sp.tilt = -0.35; sp.maskSlip = 0.16; sp.lookX = -0.5; sp.headTurn = -0.08; sp.lean = -0.04;
      sp.handL = t > wt('06_tell', 'idea') - 0.2 ? [-1.15, 2.5, 0.38] : [-1.12, 2.15, 0.28]; sp.handR = t > wt('06_tell', 'idea') - 0.2 ? [1.15, 2.5, 0.38] : [1.12, 2.15, 0.28]; sp.headTilt = t > ans ? 0.08 * Math.sin(t * 5) : 0; sp.walk = swalk || undefined; break;
    }
    case 6: { // prize chase
      const won = wt('07_chase', 'won'); const proc = wt('07_chase', 'processing'); const book = wt('07_chase', 'booking'); const tax = wt('07_chase', 'tax');
      const excited = t > won - 0.15 && t < proc; const paying = t >= proc - 0.1;
      np.handR = excited ? [0.85, 2.9 + 0.06 * Math.sin(t * 8), 0.45] : (paying ? [0.65, 2.42 + 0.05 * Math.sin(t * 8), 0.55] : [0.9, 2.2, 0.45]);
      np.lookX = paying ? 0.05 : -0.1; np.lookY = paying ? -0.26 : 0.05; np.brow = excited ? 0.75 : (t > tax ? 0.95 : 0.6); np.smile = excited ? 0.95 : (t > wt('07_chase', 'harder') ? 0.2 : 0.45); np.lidL = np.lidR = excited ? 0.02 : 0.18; np.tilt = 0.2; np.open = mouth * 0.95 + (excited ? 0.15 : 0.02);
      if (excited) ny = 0.06 * Math.abs(Math.sin((t - won) * 7));
      sy = 0.04 * Math.abs(Math.sin(t * 5.5));
      sp.smile = 1.0; sp.brow = 0.72; sp.tilt = -0.3; sp.lookX = -0.45; sp.handL = [-1.22, 2.65, 0.35]; sp.handR = [1.22, 3.0 + 0.12 * Math.sin(t * 5), 0.4]; sp.bendL = 0.55; sp.bendR = -0.55; sp.lean = 0.05 * Math.sin(t * 3.4); sp.headTilt = 0.07 * Math.sin(t * 4); sp.maskSlip = 0; break;
    }
    case 7: { // prize tell
      const del = wt('08_tell', 'deletes');
      const swipe = ease(seg(t, del - 0.2, del + 0.35));
      np.handR = [lerp(0.85, 0.45, swipe), lerp(2.65, 2.1, swipe), 0.55]; np.brow = 0.9; np.tilt = 0.55; np.smile = t > del + 0.2 ? 0.3 : -0.05; np.lookX = 0.05; np.lidL = np.lidR = 0.2; np.lean = 0.02;
      sp.smile = t > del + 0.2 ? -0.45 : 0.1; sp.brow = 1.0; sp.tilt = -0.42; sp.maskSlip = 0.24; sp.lean = -0.06; sp.lookX = -0.45; sp.headTilt = 0.1;
      sp.handL = [-1.12, 2.0, 0.26]; sp.handR = [1.12, 2.0, 0.26]; sy = 0; break;
    }
    case 8: { // refund chase
      const fright = wt('09_chase', 'frightened'); const tonight = wt('09_chase', 'tonight');
      np.handR = [0.66, 2.42 + 0.03 * Math.sin(t * 4), 0.56]; np.lookX = 0.02; np.lookY = -0.26; np.headTurn = 0.08; np.brow = 0.8; np.tilt = 0.28; np.smile = t > fright ? 0.22 : 0.1; np.lidL = np.lidR = t > tonight ? 0.3 : 0.15;
      sp.smile = t > fright ? -0.5 : 0.25; sp.brow = 1.25; sp.tilt = -0.35; sp.maskSlip = 0.08; sp.handL = [-0.66, 3.02, 0.38]; sp.handR = [0.66, 3.02, 0.38]; sp.headTilt = 0.06 * Math.sin(t * 5); sp.lean = 0.06; sp.lookX = -0.55; break;
    }
    case 9: { // refund tell
      const calls = wt('10_tell', 'calls'); const k = ease(seg(t, calls - 0.2, calls + 0.35)); const ok = wt('10_tell', 'sort');
      np.handR = [lerp(lerp(0.85, 0.66, k), 0.38, k), lerp(2.62, 2.95, k), 0.5]; np.brow = lerp(0.95, 0.45, ease(seg(t, ok - 0.2, ok + 0.3))); np.tilt = 0.5; np.smile = t > ok ? 0.6 : 0.05; np.lookX = t > ok ? 0.15 : 0.02; np.lookY = t > calls + 0.2 ? 0 : -0.1; np.lidL = np.lidR = t > ok ? 0.28 : 0.18; np.headTurn = 0.08;
      sp.maskSlip = lerp(0.28, 0.55, seg(t, line.start, line.end)); sp.smile = -0.35; sp.brow = 1.0; sp.tilt = -0.4; sp.lean = -0.04; sp.lookX = -0.5; sp.handL = [-1.1, 2.15, 0.28]; sp.handR = [1.1, 2.15, 0.28]; sp.headTilt = 0.08; break;
    }
    case 10: { // quiz
      const two = wt('11_quiz', 'two'); const three = wt('11_quiz', 'three'); const fine = wt('11_quiz', 'fine', 2); const sorry = wt('11_quiz', 'sorry');
      const thinking = t < fine + 0.4;
      np.handR = thinking ? [0.48, 2.42, 0.55] : [0.85, 2.2, 0.45]; np.brow = thinking ? 0.65 : 0.45; np.tilt = thinking ? 0.3 : 0.15; np.smile = t > sorry - 0.2 ? 0.7 : (t > fine ? 0.45 : 0.25); np.lookX = t > sorry - 0.2 ? 0.6 : 0.05; np.lidL = np.lidR = 0.18; np.headTurn = t > sorry - 0.2 ? 0.15 : 0.05;
      const defl = ease(seg(t, sorry - 0.2, sorry + 0.3));
      sp.smile = lerp(t > fine && t < three ? 0.15 : 0.85, -0.4, defl); sp.brow = lerp(0.7, 1.05, defl); sp.tilt = lerp(0.2, -0.35, defl); sp.maskSlip = 0.16; sp.headTilt = lerp(0.04 * Math.sin(t * 3), 0.1, defl); sp.lookX = -0.5; sp.lookY = 0.12;
      sp.handR = lerp(1.15, 0.9, defl) >= 0 ? [lerp(1.1, 0.9, defl), lerp(2.85 + 0.08 * Math.sin(t * 3), 2.05, defl), 0.45] : [1.1, 2.8, 0.45]; sp.handL = [-1.1, 2.1, 0.25]; break;
    }
    case 11: { // rule
      const s1 = wt('12_rule', 'stop'), s2 = wt('12_rule', 'check'), s3 = wt('12_rule', 'tell');
      let hx = 0.6, hy = 2.3; if (t >= s1 - 0.1) { hx = 0.72; hy = 2.5; } if (t >= s2 - 0.1) { hx = 0.85; hy = 2.72; } if (t >= s3 - 0.1) { hx = 0.92; hy = 2.95; }
      np.handR = [hx, hy, 0.5]; np.brow = 0.55; np.smile = 0.68; np.tilt = 0.2; np.lookX = 0.1; np.lidL = np.lidR = 0.24; np.headTurn = 0.06;
      sp.smile = 0.2; sp.brow = 0.72; sp.tilt = -0.15; sp.maskSlip = 0.25; sp.lean = -0.02; sp.lookX = -0.55; sp.handL = [-1.12, 2.05, 0.26]; sp.handR = [1.12, 2.05, 0.26]; sp.headTilt = 0.05; break;
    }
    default: { // cta
      const next = wt('13_cta', 'next'); const sub = wt('13_cta', 'subscribe');
      np.handR = t > sub - 0.2 ? [1.1 + 0.12 * Math.sin(t * 6), 3.0 + 0.1 * Math.sin(t * 6 + 0.5), 0.4] : [0.45, 2.7 + 0.03 * Math.sin(t * 7), 0.55]; np.smile = 0.98; np.brow = 0.55; np.lidL = np.lidR = 0.3; np.tilt = 0.22; np.lookX = 0.4; np.open = mouth * 0.95 + 0.12; np.headTurn = 0.12; ny = 0.025 * Math.abs(Math.sin(t * 3.4));
      sp.smile = -0.65; sp.brow = 1.2; sp.tilt = -0.42; sp.maskSlip = 0.75; sp.squash = 0.12; sp.lean = 0.06 * Math.sin(t * 6); sp.headTilt = 0.08 * Math.sin(t * 7); sp.lookX = -0.4;
      sp.handL = [-1.28, 2.75 + 0.12 * Math.sin(t * 11), 0.35]; sp.handR = [1.28, 2.72 + 0.12 * Math.cos(t * 11), 0.35]; sp.bendL = 0.55; sp.bendR = -0.55; sy = 0.07 * Math.abs(Math.sin(t * 6)); break;
    }
  }
  const nBlink = Math.sin(t * 1.55 + 0.4) > 0.9965 ? 1 : 0; if (nBlink) { np.lidL = 1; np.lidR = 1; }
  const sBlink = Math.sin(t * 1.45 + 2.1) > 0.9965 ? 1 : 0; if (sBlink) { sp.lidL = 1; sp.lidR = 1; }
  if (nwalk != null) np.walk = nwalk;
  if (swalk != null) sp.walk = swalk;
  nora.position.set(nx, ny, nz); nora.rotation.y = nry; nora.pose({ t, ...np });
  slick.position.set(sx, sy, sz); slick.rotation.y = sry; slick.pose({ t, ...sp });
  return { nx, nz, sx, sz, sy, swalk };
}

function updateProps(t, idx, pos) {
  const L = lineById;
  // Boards
  let b1 = TEX.b1idle, b2 = TEX.b2idle, b3 = TEX.b3idle, b4 = TEX.b4idle;
  const act = { b1: 0.08, b2: 0.08, b3: 0.08, b4: 0.08 };
  if (idx === 2) { b1 = TEX.b1msg; act.b1 = 0.5; }
  if (idx === 3) { b1 = t >= wt('04_tell', 'opens') - 0.1 ? TEX.b1app : TEX.b1msg; act.b1 = 0.6; }
  if (idx === 4) { b2 = TEX.b2msg; act.b2 = 0.5; }
  if (idx === 5) { b2 = t >= wt('06_tell', 'answers', 1) - 0.15 ? TEX.b2dentist : TEX.b2msg; act.b2 = 0.6; }
  if (idx === 6) { b3 = TEX.b3won; act.b3 = 0.6; }
  if (idx === 7) { b3 = t >= wt('08_tell', 'deletes') - 0.1 ? TEX.b3del : TEX.b3won; act.b3 = 0.6; }
  if (idx === 8) { b4 = TEX.b4msg; act.b4 = 0.55; }
  if (idx === 9) { b4 = t >= wt('10_tell', 'bank') - 0.1 ? TEX.b4bank : TEX.b4msg; act.b4 = 0.65; }
  setBoard(boards.b1, b1); setBoard(boards.b2, b2); setBoard(boards.b3, b3); setBoard(boards.b4, b4);
  boards.b1.glow.material.opacity = act.b1; boards.b2.glow.material.opacity = act.b2; boards.b3.glow.material.opacity = act.b3; boards.b4.glow.material.opacity = act.b4;

  // fee slips
  const feeTimes = [wt('07_chase', 'processing'), wt('07_chase', 'booking'), wt('07_chase', 'tax')];
  const delT = wt('08_tell', 'deletes');
  feeSlips.forEach((m, i) => {
    let k = ease(seg(t, feeTimes[i] - 0.05, feeTimes[i] + 0.35));
    if (idx < 6 || t > delT + 0.3) k = 0;
    if (idx === 7 && t <= delT + 0.3) k = 1 - ease(seg(t, delT - 0.1, delT + 0.3));
    m.visible = k > 0.02; if (m.visible) { m.scale.setScalar(Math.max(0.001, k)); m.position.y = 1.5 + i * 0.56 + 0.03 * Math.sin(t * 2.5 + i); }
  });

  // giant cheque
  const shrink = idx === 9 ? ease(seg(t, wt('10_tell', 'gone') - 0.1, wt('10_tell', 'gone') + 0.5)) : 0;
  const chequeOn = idx === 8 || idx === 9 || (idx === 10 && t < L['11_quiz'].start - 0.4);
  cheque.visible = chequeOn;
  if (chequeOn) {
    cheque.position.set(3.62 + 0.04 * Math.sin(t * 1.3), 2.36 + 0.06 * Math.sin(t * 1.7), -0.5);
    cheque.rotation.set(0.03 * Math.sin(t * 2), 0.12 * Math.sin(t * 1.1), 0.03 * Math.sin(t * 1.6));
    const sc = idx === 9 ? lerp(1, 0.35, shrink) : 1; cheque.scale.setScalar(Math.max(0.001, sc));
    if (idx === 9 && shrink > 0.95) cheque.visible = false;
  }

  // held phone
  const phoneScenes = { 0: 'parcelMsg', 2: 'parcelMsg', 3: null, 4: 'bossMsg', 5: 'bossCall', 6: 'prizePay', 8: 'refundMsg', 9: null };
  let ptex = null;
  if (idx === 3) ptex = t >= wt('04_tell', 'opens') - 0.1 ? 'parcelApp' : 'parcelMsg';
  else if (idx === 5) ptex = 'bossCall';
  else if (idx === 9) ptex = t >= wt('10_tell', 'bank') + 0.2 ? (t >= wt('10_tell', 'sort') - 0.15 ? 'bankOk' : 'bankCall') : null;
  else if (idx in phoneScenes) ptex = phoneScenes[idx];
  const showPhone = ptex && !(idx >= 10) && t > (idx === 0 ? 0.2 : LINES[idx].start - 0.3) && t < LINES[idx].end + 0.25;
  phone.visible = Boolean(showPhone);
  if (showPhone) {
    const tex = phoneTextures[ptex]; const mat = phone.userData.screen.material;
    if (mat.map !== tex) { mat.map = tex; mat.needsUpdate = true; }
    const px = pos.nx + 0.66, py = 2.5 + 0.03 * Math.sin(t * 4), pz = pos.nz + 0.66;
    phone.position.set(px, py, pz); phone.rotation.set(-0.06, 0.16, 0.1 + 0.03 * Math.sin(t * 2.4));
  }

  // ribbon around Slick in CTA
  const ribOn = idx === 12;
  ribbon.visible = ribOn;
  if (ribOn) {
    const k = ease(seg(t, LINES[12].start - 0.25, LINES[12].start + 0.45));
    ribbon.position.set(pos.sx, pos.sy, pos.sz); ribbon.rotation.y = -0.2;
    ribbon.scale.setScalar(Math.max(0.001, k)); ribbon.rotation.z = 0.04 * Math.sin(t * 3);
  }

  // coins flow in refund tell
  const cs = wt('10_tell', 'money'); // first "money" occurrence
  coins.forEach((c, i) => {
    const t0 = cs + i * 0.16; const u = (t - t0) / 0.9;
    if (idx !== 9 || u < 0 || u > 1) { c.visible = false; return; }
    c.visible = true; const a = ease(u);
    c.position.set(lerp(pos.nx + 0.5, 4.3, a), lerp(2.2, 2.5, a) + Math.sin(a * Math.PI) * 0.6, 0.5 - i * 0.04);
    c.rotation.set(t * 5 + i, t * 3, i); c.scale.setScalar(1 - 0.4 * a);
  });
}

// ---------------------------------------------------------------------------
// Camera shots
// ---------------------------------------------------------------------------
function mkCam(px, py, pz, lx, ly, lz, fov = 34, push = 0.7) { return { p0: [px, py, pz], p1: [px, py - 0.06, pz - push], l0: [lx, ly, lz], l1: [lx, ly, lz], fov }; }
const TEMPLATES = [
  [mkCam(0, 2.85, 12.6, 0, 2.45, 0, 34, 1.0), mkCam(-1.2, 2.95, 7.5, -1.2, 2.75, 0.15, 34, 0.5), mkCam(1.7, 3.0, 7.4, 1.7, 2.8, -0.15, 34, 0.5), mkCam(-0.1, 2.6, 11.6, 0, 2.3, 0, 34, 0.8)],
  [mkCam(0, 3.0, 13.8, 0, 2.55, 0, 34, 0.8), mkCam(-1.8, 2.95, 7.7, -1.8, 2.75, 0.1, 34, 0.5), { p0: [-3.4, 2.9, 10.8], p1: [2.6, 2.9, 10.8], l0: [-2.8, 2.6, -0.8], l1: [2.2, 2.6, -0.8], fov: 34 }, mkCam(1.7, 3.0, 7.7, 1.7, 2.8, -0.15, 34, 0.5), mkCam(-0.1, 2.9, 9.9, -0.1, 2.6, 0, 34, 0.6), mkCam(0.2, 2.7, 12.2, 0, 2.4, 0, 34, 0.8)],
  [mkCam(-1.7, 2.9, 11.7, -2.0, 2.45, 0, 34, 0.8), mkCam(-2.4, 2.95, 7.5, -2.4, 2.8, 0.15, 34, 0.5), mkCam(-3.3, 2.85, 7.9, -3.5, 3.0, -2.65, 34, 0.4), mkCam(-0.9, 3.0, 7.4, -0.9, 2.85, -0.3, 34, 0.5), mkCam(-2.0, 3.0, 7.9, -2.35, 2.85, 0.15, 34, 0.5), mkCam(-1.55, 2.9, 10.5, -1.7, 2.55, 0, 34, 0.7)],
  [mkCam(-2.4, 2.95, 7.6, -2.4, 2.8, 0.15, 34, 0.5), mkCam(-3.3, 2.85, 7.9, -3.5, 3.0, -2.65, 34, 0.4), mkCam(-2.0, 2.85, 7.3, -2.35, 2.65, 0.3, 34, 0.5), mkCam(-1.55, 2.9, 10.3, -1.75, 2.55, 0, 34, 0.7), mkCam(-0.9, 3.0, 7.4, -0.9, 2.85, -0.3, 34, 0.5), mkCam(-1.5, 2.9, 12.0, -1.85, 2.45, 0, 34, 0.8)],
  [mkCam(-0.35, 2.9, 10.9, -0.5, 2.45, 0, 34, 0.8), mkCam(-0.6, 2.95, 7.6, -0.6, 2.8, 0.2, 34, 0.5), mkCam(-0.75, 2.65, 7.6, -0.85, 2.45, -1.8, 34, 0.4), mkCam(0.5, 2.9, 7.2, 0.4, 2.75, -1.2, 34, 0.4), mkCam(-0.3, 2.95, 7.8, -0.55, 2.7, 0.25, 34, 0.5), mkCam(-0.15, 2.9, 9.9, -0.25, 2.55, 0, 34, 0.6)],
  [mkCam(-0.85, 2.85, 7.8, -0.9, 3.05, -2.65, 34, 0.4), mkCam(-0.6, 2.95, 7.6, -0.6, 2.8, 0.2, 34, 0.5), mkCam(0.9, 3.0, 7.5, 0.9, 2.8, -0.2, 34, 0.5), mkCam(-0.05, 2.9, 9.9, -0.15, 2.55, 0, 34, 0.6), mkCam(-0.35, 2.9, 7.7, -0.55, 2.75, 0.2, 34, 0.5), mkCam(-0.15, 2.9, 11.5, -0.3, 2.45, 0, 34, 0.8)],
  [mkCam(0.9, 2.95, 11.3, 1.25, 2.5, 0, 34, 0.8), mkCam(1.45, 2.95, 8.1, 1.45, 2.95, -1.25, 34, 0.4), mkCam(1.0, 2.95, 7.6, 1.0, 2.8, 0.2, 34, 0.5), mkCam(2.6, 3.0, 7.5, 2.5, 2.8, -0.25, 34, 0.5), mkCam(1.75, 2.25, 7.9, 1.7, 2.02, -0.35, 34, 0.3), mkCam(1.35, 2.9, 10.1, 1.3, 2.55, 0, 34, 0.6)],
  [mkCam(1.0, 2.95, 7.6, 1.0, 2.8, 0.2, 34, 0.5), mkCam(1.45, 2.95, 8.1, 1.45, 2.95, -1.25, 34, 0.4), mkCam(2.6, 2.95, 7.6, 2.4, 2.7, -0.3, 34, 0.5), mkCam(1.15, 2.9, 11.7, 1.3, 2.45, 0, 34, 0.8), mkCam(1.35, 2.9, 9.9, 1.3, 2.55, 0, 34, 0.6)],
  [mkCam(2.7, 2.9, 11.5, 2.95, 2.5, 0, 34, 0.8), mkCam(3.6, 2.45, 8.3, 3.6, 2.35, -0.5, 34, 0.4), mkCam(3.1, 2.95, 7.5, 3.1, 2.8, 0.2, 34, 0.5), mkCam(4.45, 2.95, 7.5, 4.4, 2.8, -0.35, 34, 0.5), mkCam(4.0, 2.85, 7.6, 4.0, 3.05, -2.65, 34, 0.4), mkCam(3.55, 2.9, 10.3, 3.65, 2.55, 0, 34, 0.6)],
  [mkCam(4.0, 2.85, 7.6, 4.0, 3.05, -2.65, 34, 0.4), mkCam(3.1, 2.95, 7.6, 3.1, 2.8, 0.2, 34, 0.5), mkCam(3.6, 2.45, 8.3, 3.6, 2.35, -0.5, 34, 0.4), mkCam(4.45, 2.95, 7.5, 4.4, 2.8, -0.35, 34, 0.5), mkCam(3.55, 2.9, 10.3, 3.65, 2.55, 0, 34, 0.6), mkCam(2.85, 2.9, 11.9, 3.2, 2.45, 0, 34, 0.8)],
  [mkCam(0, 3.15, 13.9, 0, 3.12, 0, 34, 0.7), mkCam(-0.05, 3.18, 11.6, 0, 3.34, 0, 34, 0.4), mkCam(1.6, 3.18, 9.0, 1.55, 3.36, -0.1, 34, 0.3), mkCam(-1.4, 3.18, 9.0, -1.4, 3.34, 0.1, 34, 0.3)],
  [mkCam(0, 3.0, 12.3, 0, 2.8, 0, 34, 0.7), mkCam(-1.6, 3.0, 7.9, -1.6, 2.85, 0.15, 34, 0.5), mkCam(1.8, 3.0, 7.9, 1.75, 2.8, -0.1, 34, 0.5), mkCam(0, 3.0, 10.1, 0, 2.78, 0, 34, 0.6)],
  [mkCam(0, 2.95, 11.7, 0, 2.5, 0, 34, 0.8), mkCam(-1.5, 2.95, 7.7, -1.5, 2.8, 0.15, 34, 0.5), mkCam(1.35, 2.8, 7.7, 1.35, 2.6, 0.05, 34, 0.5), mkCam(0, 2.9, 12.4, 0, 2.45, 0, 34, 0.7)],
];
const TEMPLATE_ORDER = [
  [0, 1, 2], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5, 2, 1, 3, 0], [0, 1, 2, 3, 4, 1], [0, 1, 2, 3, 4, 5, 0, 3], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5, 2, 4, 0], [0, 1, 2, 3, 4], [0, 1, 2, 3, 4, 5, 1, 2], [0, 1, 2, 3, 4, 1], [0, 1, 0, 2, 0, 3, 0, 1, 2, 0], [0, 1, 2, 3], [0, 1, 2, 3, 0],
];
const SHOTS = [];
for (let i = 0; i < N; i++) {
  const [t0, t1] = BOUNDS[i]; const dur = t1 - t0;
  let n = Math.max(1, Math.ceil(dur / 3.1)); if (n > 1 && dur / n < 2.0) n--;
  const order = TEMPLATE_ORDER[i];
  for (let k = 0; k < n; k++) {
    const cam = TEMPLATES[i][order[k % order.length]];
    const a = t0 + dur * k / n, b = t0 + dur * (k + 1) / n;
    SHOTS.push({ t0: a, t1: b, ...cam });
  }
}
function updateCamera(t) {
  let s = SHOTS[SHOTS.length - 1]; for (const q of SHOTS) if (t >= q.t0 && t < q.t1) { s = q; break; }
  const k = ease(clamp01((t - s.t0) / Math.max(0.01, s.t1 - s.t0)));
  camera.fov = s.fov; camera.updateProjectionMatrix();
  camera.position.set(lerp(s.p0[0], s.p1[0], k) + Math.sin(t * 0.55) * 0.015, lerp(s.p0[1], s.p1[1], k) + 0.16 + Math.cos(t * 0.7) * 0.012, lerp(s.p0[2], s.p1[2], k));
  camera.lookAt(lerp(s.l0[0], s.l1[0], k), lerp(s.l0[1], s.l1[1], k) + 0.2, lerp(s.l0[2], s.l1[2], k));
}

// ---------------------------------------------------------------------------
// DOM overlays
// ---------------------------------------------------------------------------
const CH = [
  { k: 'COLD OPEN · L1', t: 'One tap away from losing her holiday money.', s: 'A holiday marathon in four traps — and one tiny habit that beats them all.' },
  { k: 'THE PROMISE', t: 'Four traps. One habit.', s: 'A parcel. A boss. A prize. A refund.' },
  { k: 'TRAP 01 · THE PARCEL', t: '“Your parcel is stuck. Just a tiny fee.”', s: 'You’re expecting something, so the message feels late — not random.' },
  { k: 'TRAP 01 · THE TELL', t: 'She didn’t go looking for the page.', s: 'It came looking for her, with a fee attached.' },
  { k: 'TRAP 02 · THE BOSS', t: '“Buy gift cards. It’s a surprise.”', s: 'It isn’t greed that makes this work. It’s politeness.' },
  { k: 'TRAP 02 · THE TELL', t: 'Urgent. Secret. Gift cards.', s: 'Call the boss on the number you already have.' },
  { k: 'TRAP 03 · THE PRIZE', t: '“You’ve WON a holiday!”', s: 'Only a processing fee. Then a booking fee. Then a tax.' },
  { k: 'TRAP 03 · THE TELL', t: 'If you pay to collect a prize, stop.', s: 'If you never entered, stop sooner.' },
  { k: 'TRAP 04 · THE REFUND', t: '“We refunded you — with extra zeros.”', s: 'The person sounds frightened. It’s their first week.' },
  { k: 'TRAP 04 · THE TELL', t: 'Seeing a number isn’t keeping it.', s: 'Call your bank on the number on your card.' },
  { k: 'QUIZ TIME', t: 'Trap or fine?', s: 'Three messages. You decide.' },
  { k: 'THE ONE RULE', t: 'Stop. Check another way. Tell someone.', s: 'You don’t need to know every scam — only a pause and a second route you choose.' },
  { k: 'GOTCHA · NEXT SUNDAY', t: 'Slick wrapped himself in his own ribbon.', s: 'Next Sunday: L2 — Your Phone Is the Hunting Ground.' },
];

// Quiz cards
const QUIZ = [
  { tag: 'MESSAGE 01 · PARCEL', msg: '“Your parcel needs a fee. Tap here.”', verdict: 'TRAP', why: 'Check in the carrier’s own app.', activeAt: 0, verdictAt: wt('11_quiz', 'trap', 2), cls: 'trap' },
  { tag: 'MESSAGE 02 · WORK', msg: '“Bring the printed report to the meeting.”', verdict: 'FINE', why: 'No money. No secret. No strange payment.', activeAt: wt('11_quiz', 'two') - 0.35, verdictAt: wt('11_quiz', 'fine', 2), cls: 'fine' },
  { tag: 'MESSAGE 03 · PRIZE', msg: '“You’ve won! Pay the delivery charge.”', verdict: 'TRAP', why: 'Sorry, Slick.', activeAt: wt('11_quiz', 'three') - 0.35, verdictAt: wt('11_quiz', 'trap', 3), cls: 'trap' },
];
const qCards = QUIZ.map(q => {
  const d = document.createElement('div'); d.className = 'qcard';
  const a = document.createElement('div'); a.className = 'qtag'; a.textContent = q.tag;
  const b = document.createElement('div'); b.className = 'qmsg'; b.textContent = q.msg;
  const c = document.createElement('div'); c.className = 'verdict'; c.textContent = q.verdict;
  const e = document.createElement('div'); e.className = 'why'; e.textContent = q.why;
  d.append(a, b, c, e); ui.quiz.appendChild(d); return d;
});
// Rule cards
const RULE = [
  { n: '01', t: 'STOP.', at: wt('12_rule', 'stop') },
  { n: '02', t: 'CHECK ANOTHER WAY.', at: wt('12_rule', 'check') },
  { n: '03', t: 'TELL SOMEONE.', at: wt('12_rule', 'tell') },
];
const rCards = RULE.map(r => {
  const d = document.createElement('div'); d.className = 'rcard';
  const a = document.createElement('div'); a.className = 'rn'; a.textContent = 'RULE ' + r.n;
  const b = document.createElement('div'); b.className = 'rt'; b.textContent = r.t;
  d.append(a, b); ui.rule.appendChild(d); return d;
});

let lastChapter = -1, lastCue = null, lastActiveWord = -1, lastStamp = '', lastOverlay = '';
function updateUI(t, idx) {
  const quizOn = idx === 10 && t > LINES[10].start - 0.55 && t < LINES[10].end + 0.25;
  const ruleOn = idx === 11 && t > LINES[11].start - 0.55 && t < LINES[11].end + 0.2;
  const endOn = idx === 12 && t >= wt('13_cta', 'next') - 0.35;
  const overlay = quizOn ? 'quiz' : (ruleOn ? 'rule' : (endOn ? 'end' : ''));
  if (overlay !== lastOverlay) {
    lastOverlay = overlay;
    ui.quiz.style.display = quizOn ? 'grid' : 'none';
    ui.rule.style.display = ruleOn ? 'flex' : 'none';
    ui.endcard.style.display = endOn ? 'block' : 'none';
    ui.chapter.style.display = overlay ? 'none' : 'block';
  }
  if (!overlay) {
    ui.chapter.style.display = 'block';
    if (idx !== lastChapter) { lastChapter = idx; ui.kicker.textContent = CH[idx].k; ui.title.textContent = CH[idx].t; ui.sub.textContent = CH[idx].s; }
  } else if (lastChapter !== idx) { lastChapter = idx; }
  if (quizOn) {
    qCards.forEach((el, i) => {
      const q = QUIZ[i]; const active = i === 0 ? t < q.activeAt : (t >= q.activeAt && (i === 2 || t < QUIZ[i + 1].activeAt));
      el.classList.toggle('active', active || (i === 2 && t >= q.activeAt));
      const showVerdict = t >= q.verdictAt;
      el.classList.toggle('trap', showVerdict && q.cls === 'trap'); el.classList.toggle('fine', showVerdict && q.cls === 'fine');
    });
  }
  if (ruleOn) rCards.forEach((el, i) => el.classList.toggle('active', t >= RULE[i].at - 0.05));
  let stamp = '';
  if (!overlay) {
    if (idx === 0 && t >= wt('01_hook', 'rewind') - 0.35) stamp = '◀◀ REWIND';
    else if (idx === 3) stamp = "SHE DIDN'T GO LOOKING";
    else if (idx === 5) stamp = 'URGENT · SECRET · GIFT CARDS';
    else if (idx === 7) stamp = 'REAL PRIZES ARE FREE';
    else if (idx === 9) stamp = 'SEEING ≠ KEEPING';
  }
  if (stamp !== lastStamp) { lastStamp = stamp; if (stamp) { ui.stamp.textContent = stamp; ui.stamp.style.display = 'block'; } else ui.stamp.style.display = 'none'; }
  if (overlay) { if (lastCue) { ui.captions.style.display = 'none'; lastCue = null; } }
  // captions
  let line = null; for (const L of LINES) if (t >= L.start - 0.12 && t <= L.end + 0.26) { line = L; break; }
  if (!line) { if (lastCue) { ui.captions.style.display = 'none'; lastCue = null; } return; }
  let cue = line.cues[0]; for (const c of line.cues) if (t >= c.start - 0.04) cue = c;
  if (t > line.cues[line.cues.length - 1].end + 0.3) { if (lastCue) { ui.captions.style.display = 'none'; lastCue = null; } return; }
  if (cue !== lastCue) {
    lastCue = cue; lastActiveWord = -1;
    const fs = Math.max(32, Math.min(44, Math.floor(1500 / (cue.text.length * 0.56))));
    ui.captions.style.fontSize = fs + 'px';
    ui.captions.replaceChildren(...cue.words.map(w => { const s = document.createElement('span'); s.className = 'cw'; s.textContent = w.text; return s; }));
    ui.captions.style.display = 'block';
  }
  let active = -1; cue.words.forEach((w, i) => { if (t >= w.start - 0.02 && t <= w.end + 0.06) active = i; });
  if (active !== lastActiveWord) { lastActiveWord = active; [...ui.captions.children].forEach((el, i) => el.classList.toggle('active', i === active)); }
}

// ---------------------------------------------------------------------------
// Main update / seek contract
// ---------------------------------------------------------------------------
let lastT = -1;
function update(t) {
  t = Math.max(0, Math.min(DUR, Number(t) || 0)); lastT = t;
  const idx = sceneIndexAt(t);
  const pos = updateCast(t, idx);
  updateProps(t, idx, pos);
  updateCamera(t);
  renderer.render(scene, camera);
  updateUI(t, idx);
  window.__t = t;
}
update(0);
window.READY = true; window.seek = update;
window.__timelines = window.__timelines || {};
window.__timelines['l1'] = { duration: () => DUR, pause() {}, play() {}, seek: (t) => update(t), totalTime: () => lastT, time: () => lastT, progress: () => lastT / DUR };
const onSeek = e => { if (e && e.detail && typeof e.detail.time === 'number') update(e.detail.time); };
window.addEventListener('hf-seek', onSeek);
document.addEventListener('hf-seek', onSeek);
