import * as THREE from 'three';
import { makeNora, makeSlick } from '/lib3d/cast3d.js';
window.THREE = THREE;

const W = 1080, H = 1920;
const timing = await (await fetch('/episodes/s1e04/timing.json', { cache: 'no-store' })).json();
const LINES = timing.lines;
const lineById = Object.fromEntries(LINES.map(l => [l.id, l]));
const DUR = timing.duration;

const $ = id => document.getElementById(id);
const ui = { chapter: $('chapter'), kicker: $('chapter-kicker'), title: $('chapter-title'), sub: $('chapter-sub'), stamp: $('stamp'), captions: $('captions') };

const renderer = new THREE.WebGLRenderer({ canvas: $('stage'), antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.setClearColor(0x14243b, 1);
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x162742);
scene.fog = new THREE.Fog(0x162742, 19, 42);
const camera = new THREE.PerspectiveCamera(34, W / H, 0.1, 90);
scene.add(new THREE.HemisphereLight(0xfff4e2, 0x4e628c, 1.5));
const keyLight = new THREE.DirectionalLight(0xfff1da, 2.05); keyLight.position.set(-3.5, 7.5, 7.5); scene.add(keyLight);
const fillLight = new THREE.DirectionalLight(0x7fd6ff, 0.7); fillLight.position.set(4.5, 4, 5); scene.add(fillLight);
const rimLight = new THREE.DirectionalLight(0xff9c6b, 0.75); rimLight.position.set(0, 4, -6); scene.add(rimLight);

const clamp01 = x => Math.max(0, Math.min(1, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const ease = x => x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;

// ---------------------------------------------------------------------------
// 2D canvas textures for paper panels and props
// ---------------------------------------------------------------------------
function canvasTex(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'); fn(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function paperBase(g, w, h, bg = '#f2e5c7') {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(23,32,51,.10)'; g.lineWidth = 2;
  for (let y = 28; y < h; y += 34) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  for (let x = 28; x < w; x += 34) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  g.strokeStyle = '#111827'; g.lineWidth = 10; g.strokeRect(10, 10, w - 20, h - 20);
  g.strokeStyle = 'rgba(17,24,39,.35)'; g.lineWidth = 3; g.strokeRect(26, 26, w - 52, h - 52);
}
function serif(g, text, x, y, size, color = '#162033', weight = 700, align = 'left', italic = false) {
  g.font = `${italic ? 'italic ' : ''}${weight} ${size}px Georgia, 'Times New Roman', serif`;
  g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x, y);
}
function mono(g, text, x, y, size, color = '#8f2d25', weight = 700, align = 'left') {
  g.font = `${weight} ${size}px Consolas, 'Courier New', monospace`;
  g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x, y);
}

// ---------------------------------------------------------------------------
// Set: archive / bank room
// ---------------------------------------------------------------------------
const floorTex = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#162943'; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(143,231,238,.12)'; g.lineWidth = 4;
  for (let i = 0; i <= 8; i++) { const p = i * w / 8; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.moveTo(0, p); g.lineTo(w, p); g.stroke(); }
  g.strokeStyle = 'rgba(242,229,199,.10)'; g.lineWidth = 3;
  for (let r = 120; r < 520; r += 110) { g.beginPath(); g.arc(512, 512, r, 0, Math.PI * 2); g.stroke(); }
});
const floor = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), new THREE.MeshBasicMaterial({ map: floorTex }));
floor.rotation.x = -Math.PI / 2; scene.add(floor);

const rugTex = canvasTex(1024, 1024, (g, w, h) => {
  g.clearRect(0, 0, w, h);
  g.fillStyle = '#243a57'; g.beginPath(); g.arc(512, 512, 500, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#e9d8b6'; g.lineWidth = 22; g.beginPath(); g.arc(512, 512, 468, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = 'rgba(233,216,182,.55)'; g.lineWidth = 8; g.beginPath(); g.arc(512, 512, 420, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = 'rgba(143,231,238,.5)'; g.lineWidth = 5;
  for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; g.beginPath(); g.moveTo(512 + Math.cos(a) * 405, 512 + Math.sin(a) * 405); g.lineTo(512 + Math.cos(a) * 440, 512 + Math.sin(a) * 440); g.stroke(); }
  g.strokeStyle = '#d9a44c'; g.lineWidth = 12; g.beginPath(); g.arc(512, 512, 160, 0, Math.PI * 2); g.stroke();
  mono(g, 'CASE 04', 512, 500, 70, '#f2e5c7', 700, 'center'); mono(g, 'OVERPAYMENT', 512, 572, 38, '#8fe7ee', 700, 'center');
});
const rug = new THREE.Mesh(new THREE.CircleGeometry(3.5, 64), new THREE.MeshBasicMaterial({ map: rugTex, transparent: true }));
rug.rotation.x = -Math.PI / 2; rug.position.set(0, 0.012, 0.1); scene.add(rug);

const wallTex = canvasTex(2048, 1200, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1d3150'); gr.addColorStop(1, '#14243b');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(143,231,238,.12)'; g.lineWidth = 3;
  for (let r = 140; r < 860; r += 120) { g.beginPath(); g.arc(w * 0.6, h * 0.48, r, Math.PI * 0.92, Math.PI * 1.92); g.stroke(); }
  g.strokeStyle = 'rgba(242,229,199,.10)'; g.lineWidth = 2;
  for (let x = 0; x < w; x += 96) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
  for (let y = 0; y < h; y += 96) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
});
const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 17), new THREE.MeshBasicMaterial({ map: wallTex }));
wall.position.set(0, 5.3, -3.6); scene.add(wall);

function paperPanel(w, h, tex, x, y, z, rz = 0) {
  const grp = new THREE.Group();
  const back = new THREE.Mesh(new THREE.BoxGeometry(w + 0.09, h + 0.09, 0.05), new THREE.MeshBasicMaterial({ color: 0x0b1425 }));
  grp.add(back);
  const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex }));
  front.position.z = 0.032; grp.add(front);
  grp.position.set(x, y, z); grp.rotation.z = rz; scene.add(grp); return grp;
}
const tPanelCase = canvasTex(640, 560, (g, w, h) => {
  paperBase(g, w, h);
  mono(g, 'ARCHIVE FILE', 54, 80, 34, '#9b2c24');
  serif(g, 'CASE 04', 52, 150, 86, '#172033');
  g.fillStyle = '#172033'; g.fillRect(52, 206, 536, 7);
  serif(g, 'THE REFUND WITH', 52, 286, 50, '#172033');
  serif(g, 'EXTRA ZEROS', 52, 348, 50, '#172033');
  mono(g, 'FAKE CHEQUE · OVERPAYMENT', 54, 424, 28, '#3f4b64');
  serif(g, 'a dry Q&A', 52, 486, 42, '#9b2c24', 700, 'left', true);
});
const tPanelMap = canvasTex(640, 460, (g, w, h) => {
  paperBase(g, w, h, '#f4e8cc');
  g.strokeStyle = '#35516f'; g.lineWidth = 5;
  g.beginPath(); g.moveTo(70, 360); g.quadraticCurveTo(220, 100, 430, 280); g.quadraticCurveTo(510, 340, 590, 150); g.stroke();
  g.setLineDash([14, 12]); g.beginPath(); g.moveTo(90, 170); g.quadraticCurveTo(250, 330, 460, 110); g.stroke(); g.setLineDash([]);
  for (const [px, py] of [[110, 330], [260, 190], [430, 285], [560, 180]]) { g.fillStyle = '#9b2c24'; g.beginPath(); g.arc(px, py, 15, 0, Math.PI * 2); g.fill(); }
  mono(g, 'ROUTE: REFUND → NORA → ?', 48, 70, 28, '#3f4b64');
  mono(g, 'MAP SHEET 04-B', 48, 420, 24, '#9b2c24');
});
const tPanelLedger = canvasTex(640, 480, (g, w, h) => {
  paperBase(g, w, h, '#f3e6c9');
  mono(g, 'THE LEDGER · BANK', 46, 68, 30, '#9b2c24');
  g.strokeStyle = '#172033'; g.lineWidth = 4;
  for (let y = 120; y <= 390; y += 54) { g.beginPath(); g.moveTo(46, y); g.lineTo(w - 46, y); g.stroke(); }
  g.beginPath(); g.moveTo(330, 94); g.lineTo(330, 392); g.stroke();
  serif(g, 'CHEQUE', 60, 160, 36); serif(g, 'PENDING…', 360, 160, 36, '#9b2c24');
  serif(g, 'CLEARS', 60, 270, 36); serif(g, '? WEEKS', 360, 270, 36);
  serif(g, 'SENT BACK', 60, 360, 36); serif(g, 'REAL £', 360, 360, 36, '#1f6d4b');
});
paperPanel(2.15, 1.88, tPanelCase, -2.65, 3.05, -3.05, 0.035);
paperPanel(1.9, 1.36, tPanelMap, -0.15, 4.25, -3.05, -0.045);
paperPanel(2.1, 1.58, tPanelLedger, 2.75, 3.25, -3.05, 0.03);

// Door frame (left)
{
  const door = new THREE.Group(); door.position.set(-2.25, 0, -1.85); scene.add(door);
  const frameMat = new THREE.MeshLambertMaterial({ color: 0xe6d4b0 });
  const edge = new THREE.LineBasicMaterial({ color: 0x0d1627 });
  const mk = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), frameMat); m.position.set(x, y, z); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), edge)); door.add(m); return m; };
  mk(0.2, 3.7, 0.28, -0.86, 1.85, 0); mk(0.2, 3.7, 0.28, 0.86, 1.85, 0); mk(1.92, 0.22, 0.28, 0, 3.6, 0);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 3.42), new THREE.MeshBasicMaterial({ color: 0x08111f })); dark.position.set(0, 1.74, -0.18); door.add(dark);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 3.42), new THREE.MeshBasicMaterial({ color: 0xf3e6c9, transparent: true, opacity: 0.0 })); glow.position.set(0, 1.74, -0.16); door.add(glow);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.32), new THREE.MeshBasicMaterial({ map: canvasTex(420, 150, (g, w, h) => { g.fillStyle = '#f2e5c7'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111827'; g.lineWidth = 8; g.strokeRect(5, 5, w - 10, h - 10); mono(g, 'REFUNDS DEPT.', w / 2, h / 2 + 2, 38, '#172033', 700, 'center'); }) }));
  sign.position.set(0, 3.92, 0.06); door.add(sign);
  door.userData.glow = glow;
}

// Small archive trolley with toaster (centre back)
const toaster = new THREE.Group();
{
  const trolley = new THREE.Group(); trolley.position.set(0.1, 0, -1.0); scene.add(trolley);
  const edge = new THREE.LineBasicMaterial({ color: 0x0d1627 });
  const add = (geo, color, pos, parent = trolley) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color })); m.position.set(...pos); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edge)); parent.add(m); return m; };
  add(new THREE.BoxGeometry(0.95, 0.9, 0.68), 0x2c4264, [0, 0.45, 0]);
  add(new THREE.BoxGeometry(1.04, 0.08, 0.76), 0xe6d4b0, [0, 0.94, 0]);
  for (const sx of [-0.38, 0.38]) for (const sz of [-0.25, 0.25]) add(new THREE.CylinderGeometry(0.07, 0.07, 0.08, 16), 0xd9a44c, [sx, 0.06, sz]);
  toaster.position.set(0.1, 1.0, -1.0); scene.add(toaster);
  const cream = 0xefe2c6;
  add(new THREE.BoxGeometry(0.82, 0.48, 0.52), cream, [0, 0.29, 0], toaster);
  add(new THREE.BoxGeometry(0.68, 0.36, 0.14), 0x1b2438, [0, 0.55, -0.13], toaster);
  add(new THREE.BoxGeometry(0.68, 0.36, 0.14), 0x1b2438, [0, 0.55, 0.13], toaster);
  add(new THREE.BoxGeometry(0.1, 0.18, 0.12), 0xd6493e, [0.46, 0.33, 0], toaster);
  add(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 12).rotateZ(Math.PI / 2), 0x1b2438, [-0.2, 0.07, 0.16], toaster);
  add(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 12).rotateZ(Math.PI / 2), 0x1b2438, [0.2, 0.07, 0.16], toaster);
  for (const zz of [-0.13, 0.13]) {
    const t = add(new THREE.BoxGeometry(0.5, 0.42, 0.07), 0xd8a15a, [0, 0.62, zz], toaster);
    t.name = 'toast' + (zz > 0 ? 'B' : 'A');
  }
  toaster.userData.toastA = toaster.getObjectByName('toastA'); toaster.userData.toastB = toaster.getObjectByName('toastB');
}

// Bank desk with ledger (right)
{
  const desk = new THREE.Group(); desk.position.set(2.3, 0, -1.15); scene.add(desk);
  const edge = new THREE.LineBasicMaterial({ color: 0x0d1627 });
  const add = (geo, color, pos, parent = desk) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color })); m.position.set(...pos); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edge)); parent.add(m); return m; };
  add(new THREE.BoxGeometry(1.75, 0.92, 1.0), 0x2c4264, [0, 0.46, 0]);
  add(new THREE.BoxGeometry(1.9, 0.09, 1.12), 0xe6d4b0, [0, 0.965, 0]);
  add(new THREE.BoxGeometry(0.95, 0.11, 0.66), 0x1f6d4b, [-0.15, 1.07, 0.02]);
  const page = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.58), new THREE.MeshBasicMaterial({ map: canvasTex(520, 350, (g, w, h) => { g.fillStyle = '#f7ecd3'; g.fillRect(0, 0, w, h); g.strokeStyle = '#172033'; g.lineWidth = 4; for (let y = 70; y < h; y += 46) { g.beginPath(); g.moveTo(28, y); g.lineTo(w - 28, y); g.stroke(); } mono(g, 'CHEQUE STATUS', 30, 42, 30, '#9b2c24'); serif(g, 'PENDING…', 34, 116, 44, '#172033'); serif(g, 'clears in ? weeks', 34, 182, 34, '#3f4b64', 400, 'left', true); serif(g, 'if it clears at all', 34, 250, 34, '#9b2c24', 400, 'left', true); }) }));
  page.rotation.x = -Math.PI / 2; page.position.set(-0.15, 1.13, 0.02); desk.add(page);
}

// ---------------------------------------------------------------------------
// Props: cheque, phone, card, halo, soup bowl, coins, fake zeros, smoke, splash
// ---------------------------------------------------------------------------
const chequeTex = canvasTex(1400, 700, (g, w, h) => {
  g.fillStyle = '#f7e9c8'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#1d6f6d'; g.lineWidth = 24; g.strokeRect(18, 18, w - 36, h - 36);
  g.strokeStyle = '#111827'; g.lineWidth = 6; g.strokeRect(44, 44, w - 88, h - 88);
  mono(g, 'THE ALMOST BANK', 90, 106, 46, '#1d6f6d');
  mono(g, 'CHEQUE No. 000004', w - 90, 106, 40, '#172033', 700, 'right');
  serif(g, 'PAY TO:', 90, 214, 44, '#3f4b64', 400); serif(g, 'NORA', 300, 214, 68, '#172033');
  g.fillStyle = '#172033'; g.fillRect(90, 258, w - 180, 6);
  serif(g, 'THE SUM OF:', 90, 330, 38, '#3f4b64', 400, 'left', true);
  serif(g, 'TEN THOUSAND ZEROS', 90, 400, 62, '#9b2c24');
  g.fillStyle = '#172033'; g.fillRect(90, 448, w - 180, 6);
  serif(g, '£10,000.00', 90, 532, 88, '#172033');
  mono(g, 'MEMO: REFUND — WE SENT TOO MUCH', 90, 614, 34, '#9b2c24');
  serif(g, 'signed: Slick', w - 100, 610, 44, '#1d3d7a', 700, 'right', true);
  g.strokeStyle = '#1d3d7a'; g.lineWidth = 7; g.beginPath(); g.moveTo(w - 420, 624); g.quadraticCurveTo(w - 340, 570, w - 270, 626); g.quadraticCurveTo(w - 210, 660, w - 140, 612); g.quadraticCurveTo(w - 110, 594, w - 84, 624); g.stroke();
  g.save(); g.translate(w - 150, 540); g.rotate(-0.13); g.strokeStyle = 'rgba(155,44,36,.55)'; g.lineWidth = 8; g.strokeRect(-150, -42, 300, 84); mono(g, 'PENDING', 0, 4, 46, 'rgba(155,44,36,.65)', 700, 'center'); g.restore();
});
const cheque = new THREE.Group();
{
  const m1 = new THREE.Mesh(new THREE.PlaneGeometry(2.72, 1.36), new THREE.MeshBasicMaterial({ map: chequeTex, side: THREE.DoubleSide }));
  m1.position.z = 0.02; cheque.add(m1);
  const back = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.44, 0.045), new THREE.MeshBasicMaterial({ color: 0x0c1626 })); back.position.z = -0.02; cheque.add(back);
  scene.add(cheque);
}
function phoneTex(lines, opts = {}) {
  return canvasTex(360, 680, (g, w, h) => {
    g.fillStyle = '#0c1220'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#16233c'; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 36); g.fill();
    g.strokeStyle = opts.border || '#5ddde5'; g.lineWidth = 8; g.stroke();
    g.fillStyle = opts.accent || '#5ddde5'; g.font = `700 30px Consolas, monospace`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(opts.top || 'NORA PHONE', w / 2, 72);
    lines.forEach(([text, size, col, y]) => { g.fillStyle = col || '#f8f8f4'; g.font = `700 ${size}px Georgia, serif`; g.fillText(text, w / 2, y); });
  });
}
const phone = new THREE.Group();
{
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.8, 0.06), new THREE.MeshLambertMaterial({ color: 0x1c2438 })); phone.add(body);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.69), new THREE.MeshBasicMaterial({ map: phoneTex([['BALANCE', 34, '#8fe7ee', 190], ['+ £10,000', 54, '#FFE14D', 300], ['looks real?', 34, '#f8f8f4', 420]]) }));
  screen.position.z = 0.033; phone.add(screen); phone.userData.screen = screen; scene.add(phone);
}
const phoneTextures = {
  balance: phoneTex([['BALANCE', 34, '#8fe7ee', 190], ['+ £10,000', 54, '#FFE14D', 300], ['looks real?', 34, '#f8f8f4', 420]], { top: 'NORA · BANK APP' }),
  calling: phoneTex([['CALLING', 38, '#8fe7ee', 190], ['BANK', 62, '#f8f8f4', 300], ['on the card…', 30, '#FFE14D', 420]], { top: 'SAVED NUMBER', accent: '#FFE14D' }),
  confirmed: phoneTex([['BANK SAYS:', 32, '#8fe7ee', 180], ['PENDING', 50, '#FFE14D', 280], ['FAKE CHEQUE', 48, '#ff5d47', 370], ['✓ CHECKED', 42, '#4DE983', 490]], { top: 'CALL COMPLETE', accent: '#4DE983', border: '#4DE983' }),
};
const cardTex = canvasTex(640, 400, (g, w, h) => {
  g.fillStyle = '#f5ebd3'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111827'; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20);
  g.fillStyle = '#e0b44c'; g.beginPath(); g.roundRect(56, 120, 112, 84, 12); g.fill(); g.strokeStyle = '#111827'; g.lineWidth = 6; g.stroke();
  mono(g, 'YOUR BANK CARD', 56, 70, 30, '#172033');
  mono(g, 'CALL THE NUMBER', 56, 260, 34, '#9b2c24'); mono(g, 'PRINTED ON IT', 56, 314, 34, '#9b2c24');
  for (let i = 0; i < 4; i++) g.fillRect(220 + i * 92, 150, 56, 34);
});
const card = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.45), new THREE.MeshBasicMaterial({ map: cardTex, side: THREE.DoubleSide }));
scene.add(card);

const halo = new THREE.Group();
{
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.055, 12, 40), new THREE.MeshBasicMaterial({ color: 0xffd35a }));
  ring.rotation.x = Math.PI / 2; halo.add(ring); scene.add(halo);
}

// Soup bowl on pedestal (centre front)
const soup = new THREE.Group();
let soupBowl, soupSteams = [];
{
  const edge = new THREE.LineBasicMaterial({ color: 0x0d1627 });
  const ped = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.05, 0.75), new THREE.MeshLambertMaterial({ color: 0x2c4264 })); ped.position.set(0, 0.525, 0); ped.add(new THREE.LineSegments(new THREE.EdgesGeometry(ped.geometry), edge)); soup.add(ped);
  const pedTop = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.08, 0.84), new THREE.MeshLambertMaterial({ color: 0xe6d4b0 })); pedTop.position.set(0, 1.08, 0); pedTop.add(new THREE.LineSegments(new THREE.EdgesGeometry(pedTop.geometry), edge)); soup.add(pedTop);
  const bowl = new THREE.Group(); bowl.position.set(0, 1.12, 0); soup.add(bowl); soupBowl = bowl;
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.38, 0.48, 40, 1, true), new THREE.MeshLambertMaterial({ color: 0xf2e5c7, side: THREE.DoubleSide })); outer.position.y = 0.24; bowl.add(outer);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.045, 12, 48), new THREE.MeshLambertMaterial({ color: 0x1d6f6d })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.48; bowl.add(rim);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.3, 0.06, 32), new THREE.MeshLambertMaterial({ color: 0xe6d4b0 })); base.position.y = 0.03; bowl.add(base);
  const surface = new THREE.Mesh(new THREE.CircleGeometry(0.62, 48), new THREE.MeshBasicMaterial({ map: canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#8a6a3e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 22; i++) { g.fillStyle = i % 3 ? 'rgba(235,214,170,.65)' : 'rgba(49,84,64,.75)'; g.beginPath(); g.ellipse((i * 193) % w, (i * 97) % h, 34 + (i % 4) * 12, 12 + (i % 3) * 7, i * 0.6, 0, 7); g.fill(); } }) }));
  surface.rotation.x = -Math.PI / 2; surface.position.y = 0.4; bowl.add(surface);
  for (let i = 0; i < 9; i++) { const s = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.07), new THREE.MeshBasicMaterial({ color: 0xf3e6c9, side: THREE.DoubleSide })); s.position.set(Math.cos(i * 1.9) * 0.34, 0.42, Math.sin(i * 1.9) * 0.34); s.rotation.set(-Math.PI / 2 + 0.3, i * 0.7, i * 0.5); bowl.add(s); }
  for (let i = 0; i < 3; i++) {
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3((i - 1) * 0.2, 0.42, 0), new THREE.Vector3((i - 1) * 0.2 + 0.12, 0.75, 0.02), new THREE.Vector3((i - 1) * 0.2 - 0.1, 1.05, -0.02), new THREE.Vector3((i - 1) * 0.2 + 0.05, 1.35, 0)]);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.028, 8), new THREE.MeshBasicMaterial({ color: 0xf3e6c9, transparent: true, opacity: 0.36 })); bowl.add(tube); soupSteams.push(tube);
  }
  soup.position.set(0.55, 0, 0.55); scene.add(soup);
}

const fakeZeros = new THREE.Group(); scene.add(fakeZeros);
for (let i = 0; i < 6; i++) {
  const z = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.038, 8, 22), new THREE.MeshBasicMaterial({ color: 0xf7e9c8 }));
  z.userData.phase = i * Math.PI / 3; fakeZeros.add(z);
}
const coins = [];
for (let i = 0; i < 5; i++) {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.185, 0.065, 24), new THREE.MeshBasicMaterial({ color: 0xffd35a }));
  c.rotation.x = Math.PI / 2; c.visible = false; scene.add(c); coins.push(c);
}
const smoke = [];
for (let i = 0; i < 6; i++) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), new THREE.MeshBasicMaterial({ color: 0xd8d0c0, transparent: true, opacity: 0.4 }));
  m.visible = false; scene.add(m); smoke.push(m);
}
const drops = [];
for (let i = 0; i < 8; i++) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 8), new THREE.MeshBasicMaterial({ color: i % 2 ? 0x8a6a3e : 0xf2e5c7 }));
  m.visible = false; scene.add(m); drops.push(m);
}

// ---------------------------------------------------------------------------
// Cast
// ---------------------------------------------------------------------------
const nora = makeNora(); nora.position.set(-1.05, 0, 0.15); nora.rotation.y = 0.28; scene.add(nora);
const slick = makeSlick(); slick.position.set(1.18, 0, 0); slick.rotation.y = -0.28; slick.scale.setScalar(0.88); scene.add(slick);

function mouthAt(t) {
  for (const L of LINES) {
    if (t < L.start - 0.03 || t > L.end + 0.05) continue;
    for (const c of (L.chars || [])) {
      if (t >= c.start - 0.025 && t <= c.end + 0.03) {
        const k = c.ch.toLowerCase();
        if ('aeo'.includes(k)) return 0.95;
        if ('iu'.includes(k)) return 0.78;
        if (k === 'y') return 0.62;
        if ('mbp'.includes(k)) return 0.08;
        if ('fv'.includes(k)) return 0.24;
        if (' ,.!?;:—-\'"“”‘’…'.includes(k)) return 0.04;
        if (k === 'w') return 0.35;
        return 0.46;
      }
    }
  }
  return 0;
}

// ---------------------------------------------------------------------------
// Choreography
// ---------------------------------------------------------------------------
const T = id => lineById[id];
const t1 = T('01_hook'), t2 = T('02_chase'), t3 = T('03_chase'), t4 = T('04_tell'), t5 = T('05_action'), t6 = T('06_cta');
const A = {
  worried: 17.92, mistake: 19.52, job: 21.04, angel: 22.88, send: 23.52, today: 25.68,
  checks: 27.64, number: 28.96, real: 30.08, clever: 31.2, bad: 32.44, cheque: 32.64, bank: 34.08, fake: 35.08,
  count: 36.79, overpays: 38.39, return: 40.51, vanish: 42.79, moneySend: 44.39, realMoney: 45.03,
  actSend: 47.34, contact: 48.7, bankCall: 49.38, cardNum: 50.7, card: 51.34, wait: 52.22, confirm: 53.02,
  soup: 56.13, soupWord: 58.45, save: 59.69,
};

function updateCast(t) {
  const mouth = mouthAt(t);
  // ================= NORA =================
  let nx = -1.05, nz = 0.15, nry = 0.28, ny = 0, nwalk = null;
  let np = { handL: [-0.95, 1.05, 0.3], handR: [0.95, 1.12, 0.4], smile: 0.32, brow: 0, tilt: 0, lidL: 0.12, lidR: 0.12, lookX: 0, lookY: 0, lean: 0, headTilt: 0, headTurn: 0, open: mouth * 0.95 + 0.02 };

  if (t < 7.43) {
    const back = ease(seg(t, 2.2, 4.3)); nx = -1.05 - 0.35 * back; if (t >= 2.2 && t < 4.3) nwalk = (t - 2.2) * 9.5;
    if (t < 0.92) { const k = ease(seg(t, 0.02, 0.9)); nx = lerp(-1.72, -1.05, k); nwalk = (t - 0.02) * 12; }
    np.lookX = lerp(0.1, -0.55, back); np.headTurn = lerp(0.05, -0.25, back);
    np.brow = lerp(0.2, 0.95, back); np.smile = lerp(0.3, -0.05, back); np.tilt = lerp(0, 0.35, back);
    np.handR = [lerp(0.95, 1.0, back), lerp(1.12, 2.35, back), lerp(0.4, 0.45, back)]; np.lean = -0.04 * back;
    if (t > 4.4) { np.lookX = -0.35; np.brow = 0.75; }
  } else if (t < 16.3) {
    const back = ease(seg(t, 7.5, 9.4)); nx = -1.4 - 0.14 * back; if (t >= 7.5 && t < 9.4) nwalk = (t - 7.5) * 8.5;
    np.lookX = -0.3; np.brow = 0.8; np.tilt = 0.3; np.smile = 0.05;
    np.handR = [1.0, 2.35 - 0.3 * ease(seg(t, 10.6, 12.4)), 0.45];
    if (t > 12.6) { const toasterK = ease(seg(t, 12.6, 13.2)); np.lookX = lerp(-0.3, 0.55, toasterK); np.headTurn = lerp(0, 0.22, toasterK); np.brow = 0.55; np.tilt = 0.15; }
    if (t > 14.2) { np.smile = -0.12; np.lidL = np.lidR = 0.3; np.tilt = 0.45; }
  } else if (t < 36.6) {
    nx = -1.4; np.lookX = 0.65; np.headTurn = 0.22; np.brow = 0.4; np.tilt = 0.1; np.smile = 0.12; np.handR = [0.9, 1.65, 0.4];
    if (t >= A.worried) { np.lean = 0.03; np.smile = 0.1; np.brow = 0.55; }
    const sym = ease(seg(t, A.job, A.angel));
    np.smile = lerp(np.smile, 0.38, sym); np.brow = lerp(np.brow, 0.55, sym); np.tilt = lerp(np.tilt, 0.3, sym); np.handR = [lerp(0.9, 0.55, sym), lerp(1.65, 2.1, sym), 0.5]; np.lean = lerp(np.lean, 0.01, sym);
    if (t >= A.angel) { const hal = 1 - ease(seg(t, A.today + 0.6, A.checks - 0.2)); np.smile = 0.42 + 0.28 * hal; np.brow = 0.5; np.lidL = np.lidR = lerp(0.12, 0.3, hal); np.tilt = 0.25; np.handR = [0.5, 2.15, 0.55]; }
    if (t >= A.checks) {
      const down = ease(seg(t, A.checks, A.checks + 0.4));
      np.headTurn = 0.12; np.lookX = 0; np.lookY = -0.32 * down; np.handR = [0.64, 2.28, 0.64]; np.brow = 0.5; np.smile = 0.15; np.tilt = 0.2;
      if (t >= A.number) { const k = ease(seg(t, A.number, A.number + 0.3)); np.lidL = np.lidR = lerp(0.2, 0.02, k); np.brow = lerp(0.5, 0.95, k); np.open = Math.max(np.open, 0.25 * k); }
      if (t >= A.real) { np.headTilt = 0.07 * Math.sin(seg(t, A.real, A.real + 0.5) * Math.PI); np.smile = lerp(np.smile, 0.28, ease(seg(t, A.real, A.real + 0.4))); }
      if (t >= A.clever) { np.lookX = 0.45; }
      if (t >= A.bad) { np.brow = 0.95; np.tilt = 0.6; np.smile = -0.2; np.lidL = np.lidR = 0.22; np.headTurn = 0.2; np.lookX = 0.55; np.lookY = 0; }
    }
    if (t >= A.bad + 1.0) { np.handR = [0.5, 2.0, 0.55]; np.lookX = 0.55; np.lookY = 0; }
  } else if (t < 46.6) {
    nx = -1.4; np.brow = 0.95; np.tilt = 0.55; np.smile = -0.18; np.lidL = np.lidR = 0.2; np.lookX = 0.45; np.handR = [0.52, 2.0, 0.55];
    if (t >= A.overpays) { np.lookX = -0.15; np.headTurn = 0; }
    if (t >= A.return) { const k = ease(seg(t, A.return, A.return + 0.35)); np.handR = [lerp(0.52, 0.92, k), lerp(2.0, 2.45, k), 0.55]; np.tilt = 0.35; }
    if (t >= A.vanish) { np.lookX = 0.3; np.headTurn = 0.18; np.brow = 1.0; }
    if (t >= A.moneySend) { np.lookX = 0.65; np.tilt = 0.65; np.smile = 0.0; }
    if (t >= A.realMoney) { np.brow = 1.05; np.tilt = 0.7; np.smile = 0.05; np.handR = [0.78, 2.3, 0.55]; }
  } else if (t < 55.98) {
    nx = -1.4; np.brow = 1.0; np.tilt = 0.65; np.smile = 0.1; np.lidL = np.lidR = 0.15; np.handR = [0.52, 2.55, 0.58]; np.headTurn = 0.1; np.lookX = 0.05; np.lookY = -0.22;
    if (t >= A.contact) { const tap = Math.max(0, Math.sin((t - A.contact) * 7)) * (t < A.contact + 0.7 ? 1 : 0); np.handR = [0.52, 2.52 - tap * 0.06, 0.58]; np.lookY = -0.3; }
    if (t >= A.card) { np.lookX = -0.35; np.lookY = -0.1; np.headTurn = -0.1; np.handR = [0.45, 2.4, 0.58]; }
    if (t >= A.wait) { np.lookX = 0.05; np.headTurn = 0.05; np.lookY = -0.2; }
    if (t >= A.confirm) { const k = ease(seg(t, A.confirm, A.confirm + 0.45)); np.smile = lerp(0.1, 0.78, k); np.brow = lerp(1.0, 0.35, k); np.tilt = lerp(0.65, 0.2, k); np.lidL = np.lidR = lerp(0.15, 0.35, k); np.handR = [0.55, 2.42 - 0.05 * Math.sin(seg(t, A.confirm, A.confirm + 0.5) * Math.PI), 0.58]; }
  } else {
    nx = -1.4; np.lookX = 0.6; np.headTurn = 0.3; np.brow = 0.8; np.smile = 0.25; np.open = Math.max(np.open, 0.2); np.handR = [0.42, 2.82, 0.55];
    if (t >= A.soup + 0.9) { const k = ease(seg(t, A.soup + 0.9, A.soup + 1.8)); np.smile = lerp(0.25, 0.95, k); np.brow = lerp(0.8, 0.55, k); np.handR = [lerp(0.42, 0.95, k), lerp(2.82, 2.35, k), 0.5]; }
    if (t >= A.save - 0.2) { np.lookX = 0.05; np.headTurn = 0.02; np.smile = 0.95; np.brow = 0.55; np.tilt = 0.18; np.handR = [1.18 + 0.12 * Math.sin(t * 6), 3.02 + 0.12 * Math.sin(t * 6 + 0.5), 0.42]; }
    if (t >= t6.end) { np.handR = [1.18 + 0.12 * Math.sin(t * 6), 3.02 + 0.12 * Math.sin(t * 6 + 0.5), 0.42]; ny = Math.abs(Math.sin((t - t6.end) * 3.2)) * 0.035; }
  }
  const nBlink = Math.sin(t * 1.55 + 0.4) > 0.996 ? 1 : 0;
  if (nBlink) { np.lidL = 1; np.lidR = 1; }
  if (nwalk != null) np.walk = nwalk;
  nora.position.set(nx, ny, nz); nora.rotation.y = nry;
  nora.pose({ t, ...np });

  // ================= SLICK =================
  let sx = 1.18, sz = 0, sry = -0.28, sy = 0, swalk = null;
  let sp = { handL: [-1.15, 2.15, 0.25], handR: [1.15, 2.15, 0.25], bendL: 0.35, bendR: -0.35, smile: 0.55, tilt: 0.5, lidL: 0.5, lidR: 0.42, open: mouth * 0.85 + 0.03, maskSlip: 0, lean: 0, headTilt: 0, headTurn: 0 };

  if (t < 7.43) {
    const panic = ease(seg(t, 4.25, 4.9)); sx = lerp(1.18, 1.04, ease(seg(t, 1, 4.2)));
    if (t < 0.92) { const k = ease(seg(t, 0.02, 0.88)); sx = lerp(2.18, 1.18, k); swalk = (t - 0.02) * 12; }
    const bounce = Math.abs(Math.sin((t - 0.9) * 4.2)) * 0.09 * (1 - panic) * (t < 0.92 ? 0.25 : 1); sy = bounce + 0.05 * Math.sin(t * 5) * (1 - panic) * (t < 0.92 ? 0.3 : 1);
    sp.smile = lerp(1.0, -0.45, panic); sp.brow = lerp(0.85, 1.35, panic); sp.tilt = lerp(-0.15, -0.3, panic); sp.headTilt = lerp(0.08 * Math.sin(t * 4), -0.12, panic); sp.lean = lerp(0.05 * Math.sin(t * 4), -0.09, panic);
    sp.handL = [lerp(-1.25, -0.66, panic), lerp(2.65 + 0.16 * Math.sin(t * 5), 3.08, panic), 0.4]; sp.handR = [lerp(1.28, 0.66, panic), lerp(2.7 + 0.14 * Math.cos(t * 5), 3.08, panic), 0.4];
    sp.maskSlip = 0;
  } else if (t < 16.3) {
    sx = 1.04; sp.smile = 0.72; sp.brow = 0.45; sp.tilt = 0.35; sp.headTurn = -0.3; sp.lookX = -0.6; sp.handL = [-0.32, 2.32 + 0.04 * Math.sin(t * 4), 0.45]; sp.handR = [0.32, 2.32 - 0.04 * Math.sin(t * 4), 0.45];
    if (t >= 12.6) { const k = ease(seg(t, 12.6, 13.4)); sp.headTurn = lerp(-0.3, -0.08, k); sp.lookX = lerp(-0.6, 0.25, k); sp.smile = 0.55; }
    if (t >= 14.2) { sp.brow = 0.8; sp.handL = [-1.0, 2.25, 0.35]; sp.handR = [1.1, 2.45, 0.4]; sp.smile = 0.4; }
  } else if (t < 36.6) {
    sx = 1.04; sp.headTurn = -0.08; sp.lookX = -0.6; sp.smile = -0.15; sp.brow = 1.1; sp.tilt = -0.35;
    const wr = 0.65 * Math.sin(t * 8);
    sp.handL = [-0.28, 2.32 + 0.06 * Math.sin(t * 8), 0.46]; sp.handR = [0.28, 2.32 - 0.06 * Math.sin(t * 8), 0.46]; sp.lean = 0.05 + 0.025 * wr;
    if (t >= A.mistake) { const k = ease(seg(t, A.mistake, A.mistake + 0.5)); sp.handL = [lerp(-0.28, -0.68, k), lerp(2.32, 3.06, k), 0.38]; sp.handR = [lerp(0.28, 0.68, k), lerp(2.32, 3.06, k), 0.38]; sp.brow = 1.3; sp.smile = -0.5; sp.headTurn = 0.08 * Math.sin(t * 7); }
    if (t >= A.job) { const k = ease(seg(t, A.job, A.job + 0.5)); sp.lean = lerp(0.05, 0.15, k); sp.handL = [lerp(-0.68, -0.55, k), lerp(3.06, 2.62, k), 0.55]; sp.handR = [lerp(0.68, 0.55, k), lerp(3.06, 2.62, k), 0.55]; sp.brow = 1.25; sp.smile = -0.1; }
    if (t >= A.angel) { const k = ease(seg(t, A.angel, A.angel + 0.5)); sp.handL = [lerp(-0.55, -0.1, k), lerp(2.62, 2.35, k), 0.58]; sp.handR = [lerp(0.55, 0.1, k), lerp(2.62, 2.35, k), 0.58]; sp.lean = 0.2; sp.brow = 1.15; sp.smile = -0.05; sp.headTurn = -0.15; sp.lookX = -0.65; }
    if (t >= A.send) { sp.handL = [-0.75, 2.45, 0.5]; sp.handR = [0.95, 2.75, 0.45]; }
    if (t >= A.today + 0.4) { const k = ease(seg(t, A.today + 0.4, A.checks - 0.1)); sx = lerp(1.04, 1.25, k); sp.handL = [-1.15, 2.1, 0.28]; sp.handR = [1.2, 2.1, 0.28]; sp.smile = lerp(-0.05, 0.62, k); sp.brow = lerp(1.15, 0.55, k); sp.lean = lerp(0.2, 0.02, k); sp.headTurn = lerp(-0.15, 0.05, k); sp.lookX = lerp(-0.65, -0.45, k); sp.tilt = 0.35; }
    if (t >= A.clever) { const k = ease(seg(t, A.clever, A.bad + 0.6)); sp.maskSlip = lerp(0, 0.3, k); sp.headTurn = 0.18; sp.lookX = 0.2; sp.smile = 0.7; }
    if (t >= A.bank) { sp.lookX = 0.55; sp.headTurn = 0.3; sp.handR = [1.18, 2.5, 0.42]; sp.handL = [-0.95, 2.15, 0.25]; }
    if (t >= A.fake) { sp.handL = [-1.05, 2.55, 0.35]; sp.handR = [1.1, 2.58, 0.35]; sp.brow = 1.0; sp.smile = 0.25; sp.lean = -0.04; }
  } else if (t < 46.6) {
    sx = 1.25; sp.maskSlip = lerp(0.3, 0.36, seg(t, 36.6, 46.6)); sp.smile = 0.62; sp.brow = 0.65; sp.tilt = -0.15; sp.lookX = -0.55; sp.headTurn = -0.15; sp.handL = [-0.9, 2.2, 0.3]; sp.handR = [0.9, 2.2, 0.3];
    if (t >= A.overpays) { const k = ease(seg(t, A.overpays, A.overpays + 0.4)); sp.handL = [lerp(-0.9, -0.25, k), 2.32 + 0.07 * Math.sin(t * 9), 0.5]; sp.handR = [lerp(0.9, 0.25, k), 2.32 - 0.07 * Math.sin(t * 9), 0.5]; sp.lean = 0.1; sp.smile = 0.75; }
    if (t >= A.return) { sp.handL = [-0.72, 2.55, 0.45]; sp.handR = [0.72, 2.55, 0.45]; sp.smile = 0.85; }
    if (t >= A.vanish) { sp.lookX = -0.4; sp.brow = 0.85; }
    if (t >= A.moneySend) { sp.handL = [-0.35, 2.35, 0.5]; sp.handR = [0.9, 2.75, 0.42]; sp.smile = 0.95; }
    if (t >= A.realMoney) { sp.smile = 1.0; sp.brow = 0.65; sp.headTilt = 0.06 * Math.sin(seg(t, A.realMoney, A.realMoney + 0.45) * Math.PI); }
  } else if (t < 55.98) {
    sx = 1.25; sp.maskSlip = 0.34; sp.headTurn = -0.15; sp.lookX = -0.55; sp.brow = 1.05; sp.smile = -0.1; sp.tilt = -0.25;
    const wave = 0.12 * Math.sin(t * 8);
    sp.handL = [-0.9, 2.8 + wave, 0.4]; sp.handR = [0.9, 2.8 - wave, 0.4]; sp.lean = -0.04;
    if (t >= A.actSend + 0.5) { sp.lean = 0.12; sp.handL = [-1.0, 2.35, 0.42]; sp.handR = [1.28, 2.68, 0.6]; sp.brow = 1.2; sp.smile = -0.32; }
    if (t >= A.card) { const k = ease(seg(t, A.card, A.card + 0.5)); sp.maskSlip = lerp(0.34, 0.52, k); sp.lean = lerp(0.12, -0.1, k); sp.handL = [lerp(-1.0, -0.95, k), lerp(2.35, 2.05, k), 0.35]; sp.handR = [lerp(1.28, 1.08, k), lerp(2.68, 2.32, k), 0.4]; }
    if (t >= A.wait) { const k = ease(seg(t, A.wait, A.wait + 0.8)); sp.handL = [-1.1, 1.95, 0.3]; sp.handR = [1.12, 1.95, 0.3]; sp.smile = lerp(-0.32, -0.55, k); sp.brow = lerp(1.2, 0.9, k); sp.tilt = -0.4; sp.lean = -0.05; }
    if (t >= A.confirm) { sp.maskSlip = 0.58; sp.headTilt = 0.12; sp.smile = -0.7; sp.handL = [-1.12, 1.8, 0.28]; sp.handR = [1.12, 1.8, 0.28]; }
  } else {
    sx = 1.25; sp.lookX = -0.25; sp.headTurn = -0.1; sp.tilt = -0.35;
    const fall = ease(seg(t, 57.2, 58.35));
    sp.maskSlip = lerp(0.58, 1.0, fall); sp.lean = lerp(-0.05, -0.08, fall); sp.brow = lerp(0.9, 1.3, fall); sp.smile = lerp(-0.55, -0.9, fall); sp.open = Math.max(sp.open, 0.3 * fall * (t > 57.2 && t < 58.6 ? 1 : 0));
    sp.handL = [lerp(-1.12, -1.3, fall), lerp(1.8, 2.75, fall) + 0.1 * Math.sin(t * 10) * (1 - ease(seg(t, 58.4, 58.9))), 0.32];
    sp.handR = [lerp(1.12, 1.3, fall), lerp(1.8, 2.72, fall) + 0.1 * Math.cos(t * 10) * (1 - ease(seg(t, 58.4, 58.9))), 0.32];
    if (t >= 58.45) { const k = ease(seg(t, 58.45, 59.2)); sp.handL = [lerp(-1.3, -1.15, k), lerp(2.75, 1.8, k), 0.28]; sp.handR = [lerp(1.3, 1.15, k), lerp(2.72, 1.8, k), 0.28]; sp.headTilt = lerp(-0.12, 0.14, k); sp.lean = -0.04; }
    if (t >= A.save) { sp.headTilt = 0.18; sp.smile = -0.8; sp.brow = 0.9; }
  }
  const sBlink = Math.sin(t * 1.45 + 2.1) > 0.996 ? 1 : 0;
  if (sBlink) { sp.lidL = 1; sp.lidR = 1; }
  if (swalk != null) sp.walk = swalk;
  slick.position.set(sx, sy, sz); slick.rotation.y = sry;
  slick.pose({ t, ...sp });

  return { nx, nz, sx, sz };
}

function updateProps(t, pos) {
  // ---- cheque ----
  let cx, cy, cz, crx = 0, cry = 0, crz = 0, csx = 1, csy = 1, visible = true;
  if (t < 2.1) { cx = -3.45; cy = 2.05; cz = -1.6; crz = -0.35; csx = 0.2; visible = false; }
  else if (t < 5.65) { const k = ease(seg(t, 2.1, 5.5)); cx = lerp(-3.45, -1.78, k); cy = 2.05 + 0.05 * Math.sin(t * 2.2); cz = lerp(-1.55, -0.2, k); crz = lerp(-0.35, -0.06, k) + 0.03 * Math.sin(t * 2.4); csx = lerp(0.2, 1, ease(seg(t, 2.1, 4.7))); csy = lerp(0.75, 1, ease(seg(t, 2.1, 4.7))); }
  else if (t < 36.6) { const k = ease(seg(t, 5.65, 7.4)); cx = lerp(-1.78, -1.72, k) + 0.04 * Math.sin(t * 1.4); cy = 2.15 + 0.08 * Math.sin(t * 1.8); cz = -0.22; crz = -0.06 + 0.03 * Math.sin(t * 1.7); cry = 0.14 * Math.sin(t * 1.1); }
  else if (t < 46.6) { cx = -1.72 + 0.03 * Math.sin(t * 1.3); cy = 2.15 + 0.05 * Math.sin(t * 1.6); cz = -0.22; crz = 0.02 * Math.sin(t * 2); cry = 0.1 * Math.sin(t * 0.9); }
  else if (t < 55.4) { cx = -1.72 + 0.03 * Math.sin(t * 1.1); cy = 2.15 + 0.04 * Math.sin(t * 1.4); cz = -0.22; crz = 0.02 * Math.sin(t * 1.8); cry = 0.08 * Math.sin(t * 0.8); }
  else {
    const toBowl = ease(seg(t, 55.4, 57.0)); const sink = ease(seg(t, 56.9, 58.35));
    cx = lerp(-1.72, 0.55 + 0.25 * sink, toBowl); cy = lerp(2.15, 2.18, toBowl) - 1.22 * sink; cz = lerp(-0.22, 0.52, toBowl);
    crz = lerp(0.02, -0.42, sink) + 0.06 * Math.sin(t * 7) * sink; crx = lerp(0, 1.05, sink); cry = 0.15 * Math.sin(t * 2) * (1 - sink);
    csy = lerp(1, 0.16, sink); csx = lerp(1, 0.72, sink);
    if (t > 58.6) visible = false;
  }
  cheque.visible = visible;
  cheque.position.set(cx, cy, cz); cheque.rotation.set(crx, cry, crz); cheque.scale.set(csx, csy, 1);

  const door = scene.children.find(o => o.isGroup && Math.abs(o.position.x + 2.25) < 0.01);
  if (door && door.userData.glow) door.userData.glow.material.opacity = 0.55 * Math.sin(clamp01(seg(t, 2.0, 5.6)) * Math.PI);

  // ---- toaster toast pop ----
  const popA = ease(seg(t, 13.35, 13.62)) * (1 - 0.35 * ease(seg(t, 14.8, 15.2)));
  const popB = ease(seg(t, 13.52, 13.8)) * (1 - 0.3 * ease(seg(t, 14.9, 15.3)));
  if (toaster.userData.toastA) toaster.userData.toastA.position.y = 0.62 + 0.36 * popA;
  if (toaster.userData.toastB) toaster.userData.toastB.position.y = 0.62 + 0.34 * popB;

  // ---- phone ----
  const phoneOn = t >= 27.35 && t < 55.6;
  phone.visible = phoneOn;
  if (phoneOn) {
    let px, py, pz, prx = -0.12, pry = 0.1, prz = 0.05;
    if (t < 46.6) { px = -0.5 + 0.02 * Math.sin(t * 2); py = 2.16 + 0.03 * Math.sin(t * 2.2); pz = 0.74; prz = 0.12 + 0.04 * Math.sin(t * 1.7); }
    else if (t < 49.4) { px = -0.74; py = 2.46 + 0.03 * Math.sin(t * 7); pz = 0.64; prz = 0.12; }
    else if (t < 52.4) { px = -0.7; py = 2.38; pz = 0.64; prz = 0.1; }
    else { px = lerp(-0.7, -0.78, ease(seg(t, 52.4, 53.4))); py = lerp(2.38, 2.34, ease(seg(t, 52.4, 53.4))); pz = 0.64; prz = 0.1; }
    phone.position.set(px, py, pz); phone.rotation.set(prx, pry, prz);
    const mat = phone.userData.screen.material;
    const wanted = t < A.contact ? phoneTextures.balance : (t < A.confirm ? phoneTextures.calling : phoneTextures.confirmed);
    if (mat.map !== wanted) { mat.map = wanted; mat.needsUpdate = true; }
  }

  // ---- halo ----
  const haloOn = t >= A.angel - 0.15 && t < A.checks - 0.05;
  halo.visible = haloOn;
  if (haloOn) {
    const k = ease(seg(t, A.angel - 0.15, A.angel + 0.35)) * (1 - ease(seg(t, A.checks - 0.65, A.checks - 0.05)));
    halo.scale.setScalar(Math.max(0.001, k));
    halo.position.set(pos.nx + 0.05, 4.03 + 0.06 * Math.sin(t * 2.4), 0.16); halo.rotation.y = t * 1.8; halo.rotation.z = 0.1 * Math.sin(t * 2);
  }

  // ---- fake zeros ----
  const zerosOn = t >= 7.8 && t < A.vanish + 0.35;
  fakeZeros.visible = zerosOn;
  if (zerosOn) {
    const die = seg(t, A.vanish, A.vanish + 0.35);
    fakeZeros.children.forEach((z, i) => {
      const a = z.userData.phase + t * 1.6; const rx = 1.6 + 0.1 * Math.sin(t * 2 + i), ry = 0.92 + 0.08 * Math.cos(t * 1.7 + i);
      z.position.set(cheque.position.x + Math.cos(a) * rx, cheque.position.y + Math.sin(a) * ry, cheque.position.z + 0.18 + 0.08 * Math.sin(a * 2));
      z.rotation.set(a * 1.2, a * 0.9, a); z.scale.setScalar((1 - die) * (0.85 + 0.15 * Math.sin(t * 5 + i)));
    });
  }

  // ---- smoke puffs ----
  let smokeT = -1, sx0 = cheque.position.x, sy0 = cheque.position.y;
  if (t >= A.vanish && t < A.vanish + 1.4) smokeT = t - A.vanish;
  if (t >= A.fake && t < A.fake + 1.2 && smokeT < 0) { smokeT = t - A.fake; sx0 = -1.65; sy0 = 2.15; }
  if (t >= A.soup + 0.9 && t < A.soup + 2.6) { smokeT = t - (A.soup + 0.9); sx0 = 0.55; sy0 = 2.0; }
  smoke.forEach((m, i) => {
    if (smokeT < 0) { m.visible = false; return; }
    m.visible = true; const k = smokeT / 1.4;
    m.position.set(sx0 + Math.cos(i * 1.9 + smokeT * 0.8) * (0.35 + k * 0.9), sy0 + 0.15 + k * (0.5 + i * 0.1), 0.1 + Math.sin(i * 2.3) * 0.25);
    m.scale.setScalar(0.5 + k * 1.5); m.material.opacity = Math.max(0, 0.42 * (1 - k));
  });

  // ---- real coins flow ----
  const coinStart = A.return + 0.25;
  coins.forEach((c, i) => {
    if (t >= 52.0) { c.visible = false; return; }
    const startT = coinStart + i * 0.18; const flyT = 0.85;
    if (t < startT) { c.visible = false; return; }
    c.visible = true;
    if (t < startT + flyT) {
      const k = ease((t - startT) / flyT); const x0 = -1.15, y0 = 1.55, z0 = 0.68; const x1 = 1.05, y1 = 2.05, z1 = 0.58;
      c.position.set(lerp(x0, x1, k), lerp(y0, y1, k) + Math.sin(k * Math.PI) * 0.85, lerp(z0, z1, k)); c.rotation.set(t * 5 + i, t * 3, i);
    } else {
      c.position.set(1.05 + (i % 3) * 0.14 - 0.14, 2.05 - (i % 2) * 0.05 + 0.05 * Math.sin(t * 2.4 + i) * (t > A.realMoney ? 1 : 0.3), 0.58 + (i % 2) * 0.08);
      c.rotation.set(0.2 * Math.sin(t * 2 + i), t * 1.2 + i, 0.2);
    }
  });

  // ---- card prop ----
  const cardOn = t >= A.cardNum - 0.15 && t < 55.5;
  card.visible = cardOn;
  if (cardOn) {
    const k = ease(seg(t, A.cardNum - 0.15, A.cardNum + 0.25));
    card.position.set(lerp(-0.9, -1.72, k), lerp(1.9, 2.12, k) + 0.04 * Math.sin(t * 3), 0.62); card.rotation.set(-0.08, 0.25 + 0.06 * Math.sin(t * 2), 0.08 + 0.04 * Math.sin(t * 2.4));
  }

  // ---- soup bowl ----
  const soupOn = t >= 55.45;
  soup.visible = soupOn;
  if (soupOn) {
    const k = ease(seg(t, 55.45, 55.95)); soup.scale.setScalar(0.001 + k * 0.999);
    soupSteams.forEach((s, i) => { s.position.y = 0.07 * Math.sin(t * 2.1 + i); s.material.opacity = 0.26 + 0.12 * Math.sin(t * 2.6 + i); });
  }
  drops.forEach((d, i) => {
    const t0 = A.soupWord - 0.1 + i * 0.025; const u = (t - t0) / 0.85;
    if (u < 0 || u > 1) { d.visible = false; return; }
    d.visible = true; const a = (i / drops.length) * Math.PI * 2;
    d.position.set(0.55 + Math.cos(a) * (0.25 + u * 0.55), 1.55 + Math.sin(u * Math.PI) * (0.55 + (i % 3) * 0.12), 0.55 + Math.sin(a) * (0.22 + u * 0.4));
    d.scale.setScalar(1 - 0.5 * u);
  });
}

// ---------------------------------------------------------------------------
// Camera shots (cuts every 2-3 s)
// ---------------------------------------------------------------------------
const SHOTS = [
  { t0: 0.00, t1: 2.30, p0: [0.05, 2.95, 15.9], p1: [0.05, 2.75, 15.0], l0: [0, 2.05, 0], l1: [0, 2.0, 0], fov: 36 },
  { t0: 2.30, t1: 4.70, p0: [-2.05, 2.35, 8.8], p1: [-1.9, 2.15, 7.9], l0: [-2.15, 2.0, -0.7], l1: [-1.9, 2.05, -0.35], fov: 34 },
  { t0: 4.70, t1: 7.53, p0: [0.85, 2.95, 7.1], p1: [0.78, 2.85, 6.5], l0: [1.08, 2.85, 0], l1: [1.05, 2.8, 0], fov: 34 },
  { t0: 7.53, t1: 10.20, p0: [-0.1, 2.85, 14.6], p1: [-0.25, 2.65, 13.7], l0: [-0.2, 1.95, -0.1], l1: [-0.25, 1.95, -0.15], fov: 36 },
  { t0: 10.20, t1: 12.60, p0: [-1.85, 2.3, 9.0], p1: [-1.75, 2.15, 8.1], l0: [-1.85, 2.05, -0.35], l1: [-1.75, 2.05, -0.3], fov: 34 },
  { t0: 12.60, t1: 15.30, p0: [0.15, 1.95, 7.6], p1: [0.1, 1.85, 6.9], l0: [0.05, 1.32, -0.7], l1: [0.05, 1.3, -0.75], fov: 34 },
  { t0: 15.30, t1: 18.20, p0: [-1.45, 2.85, 7.7], p1: [-1.4, 2.72, 7.1], l0: [-1.32, 2.72, 0.1], l1: [-1.32, 2.68, 0.1], fov: 34 },
  { t0: 18.20, t1: 21.20, p0: [1.05, 2.9, 7.3], p1: [1.0, 2.8, 6.7], l0: [1.06, 2.78, 0], l1: [1.05, 2.72, 0], fov: 34 },
  { t0: 21.20, t1: 24.10, p0: [0.05, 2.85, 12.6], p1: [0.0, 2.65, 11.8], l0: [-0.15, 2.15, 0], l1: [-0.2, 2.1, 0], fov: 35 },
  { t0: 24.10, t1: 26.50, p0: [-1.32, 2.98, 7.9], p1: [-1.3, 2.88, 7.3], l0: [-1.32, 2.86, 0.15], l1: [-1.3, 2.8, 0.15], fov: 34 },
  { t0: 26.50, t1: 29.30, p0: [-0.95, 2.2, 8.6], p1: [-1.0, 2.12, 8.0], l0: [-1.02, 2.14, 0.3], l1: [-1.05, 2.1, 0.3], fov: 34 },
  { t0: 29.30, t1: 32.20, p0: [1.0, 2.88, 6.9], p1: [0.95, 2.78, 6.3], l0: [1.15, 2.75, 0], l1: [1.15, 2.7, 0], fov: 34 },
  { t0: 32.20, t1: 35.20, p0: [2.0, 1.8, 9.0], p1: [2.08, 1.72, 8.3], l0: [2.04, 1.52, -0.8], l1: [2.08, 1.5, -0.8], fov: 34 },
  { t0: 35.20, t1: 38.20, p0: [-0.05, 2.85, 13.4], p1: [-0.05, 2.68, 12.5], l0: [-0.15, 2.02, 0], l1: [-0.15, 2.0, 0], fov: 36 },
  { t0: 38.20, t1: 41.20, p0: [-1.75, 2.35, 9.1], p1: [-1.7, 2.22, 8.2], l0: [-1.75, 2.12, -0.25], l1: [-1.72, 2.1, -0.25], fov: 34 },
  { t0: 41.20, t1: 44.10, p0: [0.0, 2.65, 12.0], p1: [0.0, 2.5, 11.2], l0: [-0.12, 2.0, 0.15], l1: [-0.12, 1.98, 0.15], fov: 35 },
  { t0: 44.10, t1: 47.10, p0: [-1.45, 2.85, 7.6], p1: [-1.4, 2.72, 7.1], l0: [-1.3, 2.72, 0.12], l1: [-1.3, 2.68, 0.12], fov: 34 },
  { t0: 47.10, t1: 49.90, p0: [-1.5, 2.88, 7.6], p1: [-1.4, 2.75, 7.1], l0: [-1.28, 2.7, 0.12], l1: [-1.28, 2.7, 0.12], fov: 34 },
  { t0: 49.90, t1: 52.60, p0: [0.1, 2.85, 12.2], p1: [0.0, 2.68, 11.4], l0: [-0.1, 2.15, 0.05], l1: [-0.1, 2.12, 0.05], fov: 35 },
  { t0: 52.60, t1: 55.40, p0: [1.0, 2.88, 7.2], p1: [0.95, 2.78, 6.6], l0: [1.15, 2.72, 0], l1: [1.15, 2.68, 0], fov: 34 },
  { t0: 55.40, t1: 58.20, p0: [0.5, 2.05, 8.4], p1: [0.52, 1.95, 7.6], l0: [0.55, 1.45, 0.45], l1: [0.55, 1.4, 0.45], fov: 34 },
  { t0: 58.20, t1: 60.30, p0: [0.05, 2.85, 12.9], p1: [0.05, 2.68, 12.1], l0: [-0.1, 2.08, 0.1], l1: [-0.1, 2.04, 0.1], fov: 36 },
  { t0: 60.30, t1: 62.53, p0: [-1.25, 2.9, 7.5], p1: [-1.2, 2.78, 6.8], l0: [-1.28, 2.72, 0.15], l1: [-1.28, 2.68, 0.15], fov: 34 },
];

function updateCamera(t) {
  let s = SHOTS[SHOTS.length - 1]; for (const q of SHOTS) { if (t >= q.t0 && t < q.t1) { s = q; break; } }
  const k = ease(clamp01((t - s.t0) / (s.t1 - s.t0)));
  camera.fov = s.fov; camera.updateProjectionMatrix();
  camera.position.set(lerp(s.p0[0], s.p1[0], k) + Math.sin(t * 0.7) * 0.012, lerp(s.p0[1], s.p1[1], k) + Math.cos(t * 0.9) * 0.01, lerp(s.p0[2], s.p1[2], k));
  camera.lookAt(lerp(s.l0[0], s.l1[0], k), lerp(s.l0[1], s.l1[1], k), lerp(s.l0[2], s.l1[2], k));
}

// ---------------------------------------------------------------------------
// DOM overlays
// ---------------------------------------------------------------------------
const CHAPTERS = [
  { key: 'intro', until: t2.start - 0.1, kicker: 'ARCHIVE FILE 04 · FAKE CHEQUE', title: 'The Refund With Extra Zeros', sub: 'A dry Q&A about a cheque with too many zeros.' },
  { key: 'q1', until: t3.start - 0.1, kicker: 'QUESTION 01', title: 'Who refunds a toaster with a fortune?', sub: 'A giant cheque squeezes through Nora’s door.' },
  { key: 'setup', until: t4.start - 0.15, kicker: 'THE SETUP', title: '“We sent far too much…”', sub: 'Slick looks worried. Is it his mistake — or the oldest trick in the ledger?' },
  { key: 'tell', until: t5.start - 0.15, kicker: 'THE TELL', title: 'Overpay, then ask for the difference back.', sub: 'The first money can vanish. The money you send is real.' },
  { key: 'fix', until: t6.start - 0.15, kicker: 'THE FIX', title: 'Call your bank on the number on your card.', sub: 'Don’t send anything. Wait until the bank confirms what happened.' },
  { key: 'gotcha', until: 59.55, kicker: 'GOTCHA', title: 'Your cheque just turned into soup, Slick.', sub: 'A bad cheque can show up before the bank finds out it’s fake.' },
  { key: 'save', until: 999, kicker: 'ALMOST GOT ME · CASE 04', title: 'SAVE THIS ONE.', sub: 'New case daily. Follow for the next trap.' },
];
let lastChapter = '', lastCue = null, lastActiveWord = -1, lastStamp = '';
function updateUI(t) {
  let ch = CHAPTERS[CHAPTERS.length - 1]; for (const c of CHAPTERS) if (t < c.until) { ch = c; break; }
  if (ch.key !== lastChapter) { lastChapter = ch.key; ui.kicker.textContent = ch.kicker; ui.title.textContent = ch.title; ui.sub.textContent = ch.sub; }
  let stamp = '';
  if (t >= t4.start - 0.25 && t < t4.end + 0.35) stamp = 'THE TELL · OVERPAY';
  else if (t >= t5.start - 0.25 && t < t5.end + 0.5) stamp = 'DO THIS · CALL YOUR BANK';
  if (stamp !== lastStamp) { lastStamp = stamp; if (stamp) { ui.stamp.textContent = stamp; ui.stamp.style.display = 'block'; } else ui.stamp.style.display = 'none'; }

  let line = null;
  for (const L of LINES) if (t >= L.start - 0.12 && t <= L.end + 0.22) { line = L; break; }
  if (!line) { if (lastCue) { ui.captions.style.display = 'none'; lastCue = null; } return; }
  let cue = line.cues[0]; for (const c of line.cues) if (t >= c.start - 0.04) cue = c;
  if (t > line.cues[line.cues.length - 1].end + 0.28) { if (lastCue) { ui.captions.style.display = 'none'; lastCue = null; } return; }
  if (cue !== lastCue) {
    lastCue = cue; lastActiveWord = -1;
    const fs = Math.max(28, Math.min(48, Math.floor(900 / (cue.text.length * 0.56))));
    ui.captions.style.fontSize = fs + 'px';
    ui.captions.replaceChildren(...cue.words.map(w => { const s = document.createElement('span'); s.className = 'cw'; s.textContent = w.text; return s; }));
    ui.captions.style.display = 'block';
  }
  let active = -1;
  cue.words.forEach((w, i) => { if (t >= w.start - 0.02 && t <= w.end + 0.06) active = i; });
  if (active !== lastActiveWord) {
    lastActiveWord = active;
    [...ui.captions.children].forEach((el, i) => el.classList.toggle('active', i === active));
  }
}

// ---------------------------------------------------------------------------
// Main update / seek contract
// ---------------------------------------------------------------------------
let lastT = -1;
function update(t) {
  t = Math.max(0, Math.min(DUR, Number(t) || 0));
  lastT = t;
  const pos = updateCast(t);
  updateProps(t, pos);
  updateCamera(t);
  renderer.render(scene, camera);
  updateUI(t);
  window.__t = t;
}
update(0);
window.READY = true;
window.seek = update;

window.__timelines = window.__timelines || {};
window.__timelines['s1e04'] = {
  duration: () => DUR,
  pause() {}, play() {},
  seek: (t) => update(t),
  totalTime: () => lastT,
  time: () => lastT,
  progress: () => lastT / DUR,
};
const onSeek = e => { if (e && e.detail && typeof e.detail.time === 'number') update(e.detail.time); };
window.addEventListener('hf-seek', onSeek);
document.addEventListener('hf-seek', onSeek);
