import * as THREE from 'three';
import { makeNora, makeSlick } from '/lib3d/cast3d.js';
window.THREE = THREE;

const W = 1080, H = 1920;
const timing = await (await fetch('/episodes/s1e06/timing.json', { cache: 'no-store' })).json();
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
function serif(g, text, x, y, size, color = '#111', weight = 700, align = 'left', italic = false) { g.font = `${italic ? 'italic ' : ''}${weight} ${size}px Georgia, 'Times New Roman', serif`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x, y); }

// ---------------------------------------------------------------------------
// Style-B set: white paper doodle prize stage with flat blue / tan panels
// ---------------------------------------------------------------------------
const wallTex = canvasTex(1400, 1400, (g, w, h) => {
  g.fillStyle = '#f7f4eb'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(17,17,17,.10)';
  for (let y = 30; y < h; y += 44) for (let x = 30; x < w; x += 44) { g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(47,128,237,.12)'; g.lineWidth = 3;
  for (let y = 90; y < h; y += 90) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  // marker doodles: a little trophy and a big question mark
  g.strokeStyle = '#111'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(110, 190); g.lineTo(230, 190); g.lineTo(206, 250); g.lineTo(134, 250); g.closePath(); g.stroke();
  g.beginPath(); g.moveTo(170, 250); g.lineTo(170, 290); g.moveTo(140, 292); g.lineTo(200, 292); g.stroke();
  g.beginPath(); g.arc(110, 214, 26, Math.PI * 0.5, Math.PI * 1.5); g.stroke(); g.beginPath(); g.arc(230, 214, 26, Math.PI * 1.5, Math.PI * 0.5); g.stroke();
  mono(g, 'PRIZE?', 170, 352, 34, '#111', 700, 'center');
  serif(g, '?', 1240, 240, 150, '#2f80ed', 700, 'center');
  mono(g, 'YOU NEVER ENTERED', 1220, 348, 26, '#111', 700, 'center');
});
const wall = new THREE.Mesh(new THREE.PlaneGeometry(26, 20), new THREE.MeshBasicMaterial({ map: wallTex })); wall.position.set(0, 6.4, -3.5); scene.add(wall);
const floorTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(17,17,17,.10)'; for (let y = 16; y < h; y += 34) for (let x = 16; x < w; x += 34) { g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); } });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ map: floorTex })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
const rugTex = canvasTex(1024, 1024, (g, w, h) => {
  g.clearRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(512, 512, 495, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#111'; g.lineWidth = 18; g.beginPath(); g.arc(512, 512, 470, 0, Math.PI * 2); g.stroke();
  g.strokeStyle = '#2f80ed'; g.lineWidth = 10; g.setLineDash([26, 18]); g.beginPath(); g.arc(512, 512, 405, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
  sans(g, 'THE PRIZE YOU NEVER ENTERED', 512, 486, 50, '#111', 700, 'center'); mono(g, 'PAY TO GET SOMETHING FREE?', 512, 556, 34, '#e5483b', 700, 'center');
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
function sticky(text, color, x, y, rot) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.56), new THREE.MeshBasicMaterial({ map: canvasTex(360, 300, (g, w, h) => { g.fillStyle = color; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); sans(g, text, w / 2, h / 2 + 4, 58, '#111', 700, 'center'); }) }));
  m.position.set(x, y, -2.62); m.rotation.z = rot; scene.add(m); return m;
}
sticky('WON?', '#ffd43b', -1.72, 4.28, -0.08); sticky('FREE?', '#ff9fb2', 1.76, 4.22, 0.09); sticky('FEE!', '#9be3c8', 1.52, 1.55, -0.06);

// Side props: contest podium (left back) and gold-paint shelf (right back)
{
  const g = new THREE.Group(); g.position.set(-1.95, 0, -1.6); scene.add(g);
  propBox(new THREE.BoxGeometry(0.95, 0.95, 0.62), 0xd8eaf5, [0, 0.475, 0], g);
  propBox(new THREE.BoxGeometry(1.05, 0.08, 0.72), 0xffffff, [0, 1.0, 0], g);
  propBox(new THREE.BoxGeometry(0.5, 0.34, 0.06), 0xffd43b, [-0.18, 1.2, 0.05], g);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.3), new THREE.MeshBasicMaterial({ map: canvasTex(360, 160, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#111'; c.lineWidth = 9; c.strokeRect(5, 5, w - 10, h - 10); sans(c, 'CONTEST?', w / 2, 56, 46, '#111', 700, 'center'); mono(c, 'ENTRIES: 0', w / 2, 114, 30, '#e5483b', 700, 'center'); }) })); lab.position.set(0, 0.62, 0.315); g.add(lab);
  const t2 = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.24), new THREE.MeshBasicMaterial({ map: canvasTex(300, 210, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#111'; c.lineWidth = 8; c.strokeRect(4, 4, w - 8, h - 8); serif(c, '?', w / 2, h / 2 + 4, 140, '#2f80ed', 700, 'center'); }) })); t2.position.set(0.28, 1.24, 0.06); t2.rotation.z = 0.12; g.add(t2);
}
{
  const g = new THREE.Group(); g.position.set(1.95, 0, -1.7); scene.add(g);
  propBox(new THREE.BoxGeometry(1.25, 1.7, 0.5), 0xe9dcc3, [0, 0.85, 0], g);
  propBox(new THREE.BoxGeometry(1.35, 0.09, 0.6), 0xffffff, [0, 1.72, 0], g);
  propBox(new THREE.CylinderGeometry(0.17, 0.17, 0.26, 18), 0xf5b942, [-0.28, 1.9, 0.02], g);
  propBox(new THREE.CylinderGeometry(0.14, 0.14, 0.22, 18), 0xf5b942, [0.1, 1.88, 0.08], g);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.26), new THREE.MeshBasicMaterial({ map: canvasTex(400, 140, (c, w, h) => { c.fillStyle = '#f5b942'; c.fillRect(0, 0, w, h); c.strokeStyle = '#111'; c.lineWidth = 9; c.strokeRect(5, 5, w - 10, h - 10); sans(c, 'GOLD PAINT', w / 2, h / 2 + 3, 56, '#111', 700, 'center'); }) })); lab.position.set(0, 1.28, 0.26); g.add(lab);
  const brush = propBox(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 8), 0xb9854f, [0.42, 1.52, 0.12], g); brush.rotation.z = 0.5;
}

// Giant prize-notice board (center back)
function cardScreen(tag, lines, accent, foot, tint = '#ffffff') {
  return canvasTex(620, 1020, (g, w, h) => {
    g.fillStyle = '#111'; g.beginPath(); g.roundRect(0, 0, w, h, 54); g.fill();
    g.fillStyle = tint; g.beginPath(); g.roundRect(18, 18, w - 36, h - 36, 40); g.fill();
    g.fillStyle = accent; g.beginPath(); g.roundRect(18, 18, w - 36, 118, 40); g.fill(); g.fillRect(18, 100, w - 36, 36);
    mono(g, tag, w / 2, 74, 30, '#fff', 700, 'center');
    let yy = 220; for (const ln of lines) { const sz = ln.length > 16 ? 54 : 68; sans(g, ln, w / 2, yy, sz, '#111', 700, 'center'); yy += 112; }
    g.strokeStyle = '#111'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(70, h - 168); g.lineTo(w - 70, h - 168); g.stroke();
    mono(g, foot, w / 2, h - 104, 27, '#111', 700, 'center');
  });
}
const CARD = {
  win: cardScreen('TEXT MESSAGE · 9:41 AM', ['CONGRATS!', "You've WON!", 'Just pay the', 'fee →'], '#e5483b', 'a contest you never entered'),
  fee: cardScreen('CLAIM YOUR PRIZE · STEP 1', ['Processing', 'fee', '£4.99', 'Pay now →'], '#e5483b', 'step 1 of…?'),
  delivery: cardScreen('STEP 2 · DELIVERY', ['Delivery', 'charge', '£12.50', 'Pay now →'], '#f08c2e', 'one more tiny step'),
  tax: cardScreen('STEP 3 · TAX', ['Tax', '£87.00', 'must be paid', 'TODAY'], '#e5483b', 'act now!'),
  total: cardScreen('WINNING IS GETTING EXPENSIVE', ['PAID SO FAR', '£4.99', '£12.50', '£87.00', '= £104.49'], '#2f80ed', 'and still no prize'),
  stairs: cardScreen('THE STEPS TO YOUR PRIZE', ['FEE', '+ DELIVERY', '+ TAX', '+ FEE 2…', '+ MORE'], '#2f80ed', 'every payment adds a step'),
  tell: cardScreen('THE SMALL PRINT', ['PAY TO GET', 'SOMETHING', 'FREE?', 'You never', 'entered!'], '#e5483b', 'check it twice'),
  action: cardScreen('DO THIS', ["DON'T PAY.", "DON'T REPLY.", 'DELETE IT.', 'Named a brand?', 'find them yourself'], '#2f80ed', 'not the link in the message'),
  web: cardScreen('CONTACT THEM YOURSELF', ['Type their', 'real website', 'into your', 'browser'], '#3bb273', 'not the link in the message'),
  cta: cardScreen('GOTCHA', ["Trophy's a", 'PAINTED BIN!', 'Send this to', 'your luckiest', 'friend →'], '#2f80ed', 'Almost Got Me'),
};
const phoneBoard = new THREE.Group(); phoneBoard.position.set(0, 3.06, -2.35); scene.add(phoneBoard);
{
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.6, 0.1), new THREE.MeshLambertMaterial({ color: 0x111111 })); phoneBoard.add(back);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 2.52), new THREE.MeshBasicMaterial({ map: CARD.win })); scr.position.z = 0.07; phoneBoard.add(scr); phoneBoard.userData.scr = scr;
}
// Held phone screens
function phoneScreen(tag, accent, lines, foot) {
  return canvasTex(360, 680, (g, w, h) => {
    g.fillStyle = '#111'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(16, 16, w - 32, h - 32, 34); g.fill();
    g.fillStyle = accent; g.beginPath(); g.roundRect(16, 16, w - 32, 100, 34); g.fill(); mono(g, tag, w / 2, 68, 26, '#fff', 700, 'center');
    let y = 170; for (const ln of lines) { sans(g, ln, w / 2, y, ln.length > 13 ? 34 : 44, '#111', 700, 'center'); y += 76; }
    mono(g, foot, w / 2, h - 66, 26, '#111', 700, 'center');
  });
}
const HELD = {
  win: phoneScreen('TEXT · 9:41 AM', '#e5483b', ['CONGRATS!', "You've WON!", 'a prize!', 'Just pay a fee →'], 'wait… what contest?'),
  claim: phoneScreen('CLAIM YOUR PRIZE', '#e5483b', ['Processing fee', '£4.99', 'Pay now →'], 'small print?'),
  paid: phoneScreen('PAYMENTS MADE', '#f08c2e', ['£4.99 fee', '£12.50 delivery', '£87.00 tax', 'TOTAL £104.49'], 'winning is expensive'),
  del: phoneScreen('MESSAGE', '#2f80ed', ["DON'T PAY", "DON'T REPLY", 'DELETE IT'], 'your move, Nora'),
  deleted: phoneScreen('DELETED ✓', '#3bb273', ['Gone.', 'Nothing paid.'], 'nice one, Nora'),
  web: phoneScreen('BROWSER', '#2f80ed', ['type the real', 'website yourself', 'company.example ✓'], 'find them yourself'),
};
const phone = new THREE.Group(); scene.add(phone);
{
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.86, 0.06), new THREE.MeshLambertMaterial({ color: 0x111111 })); phone.add(body);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.74), new THREE.MeshBasicMaterial({ map: HELD.win })); scr.position.z = 0.034; phone.add(scr); phone.userData.scr = scr;
}
// Golden "WINNER" letter held by Slick in the hook
const prizeLetter = new THREE.Group(); scene.add(prizeLetter);
{
  propBox(new THREE.BoxGeometry(0.5, 0.34, 0.045), 0xf5b942, [0, 0, 0], prizeLetter);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.28), new THREE.MeshBasicMaterial({ map: canvasTex(320, 200, (g, w, h) => { g.fillStyle = '#f5b942'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); g.beginPath(); g.moveTo(8, 10); g.lineTo(w / 2, h / 2); g.lineTo(w - 8, 10); g.stroke(); sans(g, 'WINNER!', w / 2, h - 46, 46, '#111', 700, 'center'); }) })); lab.position.z = 0.026; prizeLetter.add(lab);
}
// Magnifying glass (tell)
const magnifier = new THREE.Group(); scene.add(magnifier);
{
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 10, 28), new THREE.MeshLambertMaterial({ color: 0x111111 })); magnifier.add(ring);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.125, 28), new THREE.MeshBasicMaterial({ color: 0xbfe3f7, transparent: true, opacity: 0.45, side: THREE.DoubleSide })); glass.position.z = 0.005; magnifier.add(glass);
  const handle = propBox(new THREE.CylinderGeometry(0.04, 0.04, 0.32, 10), 0xe5483b, [0.2, -0.22, 0], magnifier); handle.rotation.z = -0.72;
}

// Rolling cart with trophy -> painted bin
const cart = new THREE.Group(); cart.position.set(0.45, 0, 0.45); scene.add(cart);
const CART_REF = {};
{
  propBox(new THREE.BoxGeometry(1.0, 0.18, 0.72), 0x2f80ed, [0, 0.84, 0], cart);
  propBox(new THREE.BoxGeometry(1.06, 0.06, 0.78), 0xffffff, [0, 0.96, 0], cart);
  [[-0.44, -0.3], [0.44, -0.3], [-0.44, 0.3], [0.44, 0.3]].forEach(([x, z]) => propBox(new THREE.BoxGeometry(0.06, 0.8, 0.06), 0x111111, [x, 0.48, z], cart));
  [[-0.46, -0.3], [0.46, -0.3], [-0.46, 0.3], [0.46, 0.3]].forEach(([x, z]) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.09, 18), new THREE.MeshLambertMaterial({ color: 0x111111 })); w.rotation.z = Math.PI / 2; w.position.set(x, 0.14, z); cart.add(w); });
  propBox(new THREE.BoxGeometry(0.06, 0.8, 0.06), 0x111111, [0.48, 1.36, -0.26], cart); propBox(new THREE.BoxGeometry(0.06, 0.8, 0.06), 0x111111, [0.48, 1.36, 0.26], cart);
  propBox(new THREE.BoxGeometry(0.07, 0.07, 0.62), 0x111111, [0.48, 1.76, 0], cart);
  // drum on the cart
  const drum = new THREE.Group(); drum.position.set(0.34, 1.07, 0.15); cart.add(drum);
  propBox(new THREE.CylinderGeometry(0.15, 0.15, 0.2, 18), 0xe5483b, [0, 0, 0], drum);
  const dtop = new THREE.Mesh(new THREE.CircleGeometry(0.14, 20), new THREE.MeshBasicMaterial({ color: 0xfff1d8 })); dtop.rotation.x = -Math.PI / 2; dtop.position.y = 0.103; drum.add(dtop);
  // certificate
  const certTex = canvasTex(520, 360, (g, w, h) => {
    g.fillStyle = '#fffdf8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16); g.lineWidth = 4; g.strokeRect(22, 22, w - 44, h - 44);
    mono(g, 'CERTIFICATE', w / 2, 74, 46, '#111', 700, 'center'); mono(g, 'OF WINNING', w / 2, 122, 24, '#e5483b', 700, 'center');
    serif(g, 'NORA', w / 2, 196, 64, '#2f80ed', 700, 'center', true);
    g.strokeStyle = '#111'; g.lineWidth = 4; g.beginPath(); g.moveTo(90, 250); g.lineTo(300, 250); g.stroke();
    g.fillStyle = '#e5483b'; g.beginPath(); g.arc(410, 258, 36, 0, 7); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 5; g.stroke();
    g.beginPath(); g.moveTo(392, 292); g.lineTo(378, 340); g.lineTo(404, 322); g.lineTo(420, 342); g.lineTo(424, 292); g.fillStyle = '#e5483b'; g.fill(); g.stroke();
    mono(g, 'PRIZE DEPT.', 90, 300, 24, '#111', 500, 'left');
  });
  const cert = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.61), new THREE.MeshBasicMaterial({ map: certTex, side: THREE.DoubleSide })); cert.position.set(-0.46, 1.56, 0.36); cert.rotation.set(0.06, -0.22, 0.1); cert.visible = false; cart.add(cert); CART_REF.cert = cert;
  // price tags
  function tagTex(top, price, bg) {
    return canvasTex(420, 220, (g, w, h) => {
      g.clearRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 7; g.beginPath(); g.moveTo(48, 110); g.lineTo(48, 8); g.stroke();
      g.fillStyle = bg; g.beginPath(); g.moveTo(40, 46); g.lineTo(380, 46); g.lineTo(408, 110); g.lineTo(380, 174); g.lineTo(40, 174); g.lineTo(12, 110); g.closePath(); g.fill();
      g.strokeStyle = '#111'; g.lineWidth = 9; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(58, 110, 12, 0, 7); g.fill(); g.lineWidth = 6; g.stroke();
      mono(g, top, 86, 82, 28, '#111'); sans(g, price, 86, 138, 60, '#111', 700, 'left');
    });
  }
  const tagDefs = [['PROCESSING FEE', '£4.99', '#ffd43b', [-0.72, 1.52, 0.44, -0.16]], ['DELIVERY CHARGE', '£12.50', '#f2b872', [0.62, 1.66, 0.44, 0.14]], ['TAX — PAY TODAY', '£87.00', '#ff9fb2', [-0.06, 2.18, 0.44, 0.03]]];
  CART_REF.tags = tagDefs.map(([top, price, bg, pos]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.36), new THREE.MeshBasicMaterial({ map: tagTex(top, price, bg), transparent: true, side: THREE.DoubleSide })); m.position.set(pos[0], pos[1], pos[2]); m.rotation.z = pos[3]; m.visible = false; m.userData = { base: pos }; cart.add(m); return m; });
  // golden trophy
  const trophy = new THREE.Group(); trophy.position.set(-0.12, 0.99, 0.04); trophy.scale.setScalar(1.22); cart.add(trophy); CART_REF.trophy = trophy;
  propBox(new THREE.BoxGeometry(0.4, 0.14, 0.4), 0x3b2a1a, [0, 0.07, 0], trophy);
  propBox(new THREE.CylinderGeometry(0.055, 0.08, 0.26, 16), 0xd9a531, [0, 0.27, 0], trophy);
  const knop = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), new THREE.MeshLambertMaterial({ color: 0xf5b942 })); knop.position.set(0, 0.19, 0); trophy.add(knop);
  const cupPts = [[0.03, 0], [0.08, 0.05], [0.17, 0.16], [0.24, 0.34], [0.275, 0.5], [0.285, 0.58]].map(p => new THREE.Vector2(p[0], p[1]));
  const cup = new THREE.Mesh(new THREE.LatheGeometry(cupPts, 30), new THREE.MeshLambertMaterial({ color: 0xf5b942, side: THREE.DoubleSide })); cup.position.y = 0.37; trophy.add(cup);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.285, 0.028, 10, 30), new THREE.MeshLambertMaterial({ color: 0xffd35a })); rim.rotation.x = Math.PI / 2; rim.position.y = 0.95; trophy.add(rim);
  [-1, 1].forEach(s => { const h = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.03, 8, 16, Math.PI), new THREE.MeshLambertMaterial({ color: 0xf5b942 })); h.position.set(s * 0.34, 0.72, 0); h.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2; trophy.add(h); });
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.11), new THREE.MeshBasicMaterial({ map: canvasTex(300, 120, (g, w, h) => { g.fillStyle = '#f5b942'; g.fillRect(0, 0, w, h); serif(g, 'WINNER', w / 2, h / 2 + 3, 56, '#5b3a12', 700, 'center'); }), transparent: true })); plate.position.set(0, 0.6, 0.272); plate.rotation.x = -0.16; trophy.add(plate);
  // grey wheelie bin in disguise
  const bin = new THREE.Group(); bin.position.set(-0.12, 0.99, 0.04); bin.scale.setScalar(1.22); bin.visible = false; cart.add(bin); CART_REF.bin = bin;
  const binBody = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.23, 0.82, 4), new THREE.MeshLambertMaterial({ color: 0x8a939c })); binBody.geometry.rotateY(Math.PI / 4); binBody.position.y = 0.41; binBody.add(new THREE.LineSegments(new THREE.EdgesGeometry(binBody.geometry), edgeMat)); bin.add(binBody);
  const lidG = new THREE.Group(); lidG.position.set(0, 0.84, -0.28); bin.add(lidG); CART_REF.lid = lidG;
  propBox(new THREE.BoxGeometry(0.6, 0.08, 0.6), 0x39414d, [0, 0.02, 0.28], lidG);
  propBox(new THREE.BoxGeometry(0.26, 0.06, 0.08), 0x111111, [0, 0.1, 0.56], lidG, false);
  const goldBlob = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), new THREE.MeshLambertMaterial({ color: 0xf5b942 })); goldBlob.scale.set(1.3, 0.35, 1.05); goldBlob.position.set(0.08, 0.09, 0.2); lidG.add(goldBlob);
  [[0.2, 0.62, 0.205, 0.035], [-0.17, 0.52, 0.215, 0.03]].forEach(([x, y, z, r]) => { const d = new THREE.Mesh(new THREE.CapsuleGeometry(r, 0.24, 4, 8), new THREE.MeshLambertMaterial({ color: 0xf5b942 })); d.position.set(x, y, z); bin.add(d); });
  const sticker = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.3), new THREE.MeshBasicMaterial({ map: canvasTex(240, 230, (g, w, h) => { g.fillStyle = '#fffdf8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 9; g.strokeRect(5, 5, w - 10, h - 10); sans(g, 'NOT A', w / 2, 76, 52, '#111', 700, 'center'); sans(g, 'PRIZE', w / 2, 142, 58, '#e5483b', 700, 'center'); }), transparent: true })); sticker.position.set(0.0, 0.42, 0.235); bin.add(sticker);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), new THREE.MeshLambertMaterial({ color: 0xfff1d8 })); ball.position.set(0.15, 0.9, 0.06); bin.add(ball);
  const peel1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.2, 4, 8), new THREE.MeshLambertMaterial({ color: 0xffd43b })); peel1.position.set(-0.13, 0.9, 0.16); peel1.rotation.z = 1.05; bin.add(peel1);
  const peel2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.16, 4, 8), new THREE.MeshLambertMaterial({ color: 0xe6b82e })); peel2.position.set(-0.02, 0.93, 0.18); peel2.rotation.z = -0.9; bin.add(peel2);
}
// drumsticks in Slick's hands during the drum roll
const stickL = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.36, 8), new THREE.MeshLambertMaterial({ color: 0xb9854f })); stickL.visible = false; scene.add(stickL);
const stickR = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.36, 8), new THREE.MeshLambertMaterial({ color: 0xb9854f })); stickR.visible = false; scene.add(stickR);
// gold paint tin + brush (CTA)
const tin = new THREE.Group(); tin.visible = false; scene.add(tin);
{
  propBox(new THREE.CylinderGeometry(0.17, 0.16, 0.24, 18), 0xf3f0e6, [0, 0, 0], tin);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.17), new THREE.MeshBasicMaterial({ map: canvasTex(260, 170, (g, w, h) => { g.fillStyle = '#f5b942'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 7; g.strokeRect(4, 4, w - 8, h - 8); sans(g, 'GOLD', w / 2, 56, 44, '#111', 700, 'center'); sans(g, 'PAINT', w / 2, 112, 44, '#111', 700, 'center'); }) })); lab.position.set(0, 0, 0.172); tin.add(lab);
  const rimT = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 8, 22), new THREE.MeshLambertMaterial({ color: 0x9aa1a8 })); rimT.rotation.x = Math.PI / 2; rimT.position.y = 0.12; tin.add(rimT);
  const stick = propBox(new THREE.CylinderGeometry(0.025, 0.025, 0.4, 8), 0xb9854f, [0.13, 0.26, 0.02], tin); stick.rotation.z = 0.45;
  const brist = propBox(new THREE.BoxGeometry(0.1, 0.15, 0.06), 0xf5b942, [0.24, 0.47, 0.02], tin); brist.rotation.z = 0.45;
}
// gold paint splat on Slick (CTA)
const paintBlob = new THREE.Group(); paintBlob.visible = false; scene.add(paintBlob);
{
  const gold = new THREE.MeshLambertMaterial({ color: 0xf5b942 });
  const main = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), gold); main.scale.set(1.15, 0.42, 1.05); paintBlob.add(main);
  [[0.3, -0.12, 0.18, 0.075], [-0.31, -0.1, 0.12, 0.07], [0.06, -0.18, 0.3, 0.065], [-0.05, -0.1, -0.26, 0.07]].forEach(([x, y, z, r]) => { const d = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), gold); d.position.set(x, y, z); paintBlob.add(d); });
  const drip = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.3, 4, 8), gold); drip.position.set(-0.34, -0.32, 0.22); paintBlob.add(drip);
  const drip2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.2, 4, 8), gold); drip2.position.set(0.3, -0.28, 0.24); paintBlob.add(drip2);
}
// confetti pool: 16 pieces for the hook burst, 30 for the chase burst
const confetti = [];
{
  const cols = ['#e5483b', '#2f80ed', '#ffd43b', '#3bb273', '#b79cff', '#ff8fb3'];
  for (let i = 0; i < 46; i++) {
    const hookB = i < 16, r = (n) => ((i * 37 + n * 53) % 100) / 100;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.15), new THREE.MeshBasicMaterial({ color: cols[i % cols.length], side: THREE.DoubleSide, transparent: true }));
    m.userData = hookB ? { t0: 0, ox: 0.2, oy: 4.05, oz: -1.3, vx: (r(1) - 0.5) * 2.6, vy0: 0.6 + r(2) * 1.8, vz: 0.2 + r(3) * 0.9, g: 3.2, life: 2.0, spin: 4 + r(4) * 6 }
      : { t0: 0, ox: 0.45, oy: 3.35, oz: 0.2, vx: (r(1) - 0.5) * 3.4, vy0: 0.7 + r(2) * 2.3, vz: (r(3) - 0.3) * 0.9, g: 3.4, life: 2.6, spin: 4 + r(4) * 7 };
    m.userData.hookB = hookB; m.visible = false; scene.add(m); confetti.push(m);
  }
}
// six "tiny steps" that pop up between Nora and the prize
const steps = [];
{
  const labels = ['FEE', 'DELIVERY', 'TAX', 'FEE 2', 'FEE 3', '…'];
  labels.forEach((txt, k) => {
    const h = 0.16 + k * 0.13, w = 0.3, d = 0.56;
    const g = new THREE.Group(); g.position.set(-0.86 + k * 0.26, 0, 0.95); scene.add(g); g.visible = false;
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: 0xfffdf8 })); box.position.y = h / 2; box.add(new THREE.LineSegments(new THREE.EdgesGeometry(box.geometry), edgeMat)); g.add(box);
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.94, Math.min(0.2, h * 0.9)), new THREE.MeshBasicMaterial({ map: canvasTex(260, 130, (c, cw, ch) => { c.fillStyle = k % 2 ? '#ffd43b' : '#bfe3f7'; c.fillRect(0, 0, cw, ch); c.strokeStyle = '#111'; c.lineWidth = 9; c.strokeRect(4, 4, cw - 8, ch - 8); sans(c, txt, cw / 2, ch / 2 + 3, 50, '#111', 700, 'center'); }) })); lab.position.set(0, h / 2, d / 2 + 0.012); g.add(lab);
    g.userData = { h, t0: 0 }; steps.push(g);
  });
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
const STOPS = Array.from({ length: N }, () => ({ nx: -1.05, nz: 0.2, nry: 0.22, sx: 1.3, sz: -0.1, sry: -0.25 }));
function sceneIndexAt(t) { for (let i = 0; i < N; i++) if (t < BOUNDS[i][1]) return i; return N - 1; }

function updateCast(t, idx, cardShot) {
  const mouth = mouthAt(t), stop = STOPS[idx];
  let nx = stop.nx, nz = stop.nz, nry = stop.nry, ny = 0, nwalk = null;
  let sx = stop.sx, sz = stop.sz, sry = stop.sry, sy = 0, swalk = null;
  if (cardShot) { nx = -3.4; sx = 3.4; }
  if (t < 1.04) { const k = ease(seg(t, 0.02, 1.0)); nx = lerp(-1.72, -1.05, k); sx = lerp(1.95, 1.3, k); if (t > 0.04 && t < 0.99) { nwalk = (t - 0.02) * 12; swalk = (t - 0.02) * 12; } }
  let np = { handL: [-0.95, 1.05, 0.3], handR: [0.95, 1.15, 0.4], smile: 0.3, brow: 0.1, tilt: 0.1, lidL: 0.12, lidR: 0.12, lookX: 0, lookY: 0, lean: 0, headTilt: 0, headTurn: 0, open: mouth * 0.95 + 0.02 };
  let sp = { handL: [-1.15, 2.15, 0.25], handR: [1.15, 2.15, 0.25], bendL: 0.35, bendR: -0.35, smile: 0.55, tilt: 0.5, lidL: 0.5, lidR: 0.42, lookX: 0, lookY: 0, maskSlip: 0, lean: 0, headTilt: 0, headTurn: 0, open: mouth * 0.85 + 0.03 };

  if (idx === 0) { // hook
    const congrats = wt('01_hook', 'congratulations'), won = wt('01_hook', 'won'), pay = wt('01_hook', 'pay');
    const wow = ease(seg(t, congrats - 0.1, congrats + 0.2)), ok = ease(seg(t, pay - 0.1, pay + 0.2));
    np.handR = [0.74, 2.3 + 0.03 * Math.sin(t * 6), 0.62]; np.handL = [-0.9, 1.25, 0.36];
    np.lookX = 0.26; np.lookY = 0.12; np.headTurn = 0.2; np.tilt = lerp(0.1, lerp(0.18, 0.32, ok), wow); np.brow = lerp(0.1, lerp(0.55, 0.8, ok), wow); np.smile = lerp(0.3, lerp(0.35, 0.0, ok), wow); np.lidL = np.lidR = lerp(0.12, 0.2, wow); np.open = mouth * 0.95 + 0.08 * wow;
    if (t > won - 0.03) ny += 0.08 * Math.abs(Math.sin(seg(t, won - 0.03, won + 0.26) * Math.PI));
    sp.handR = [1.12 + 0.06 * Math.sin(t * 6), 2.9 + 0.05 * Math.sin(t * 7), 0.42]; sp.handL = [-1.2, 2.6 + 0.06 * Math.sin(t * 5), 0.3];
    sp.smile = 1.0; sp.brow = 0.72; sp.tilt = -0.24; sp.lookX = -0.45; sp.headTurn = -0.12; sp.lidL = 0.5; sp.lidR = 0.44; sp.open = mouth * 0.85 + 0.2;
    if (t > won - 0.03) sy += 0.14 * Math.sin(seg(t, won - 0.03, won + 0.34) * Math.PI);
    if (t > pay - 0.08) { sp.handL = [-0.55, 2.8 + 0.05 * Math.sin(t * 9), 0.42]; sp.lean = 0.04 * Math.sin(t * 6); }
  } else if (idx === 1) { // chase 1
    const never = wt('02_chase', 'never'), lucky = wt('02_chase', 'lucky');
    const conf = ease(seg(t, never - 0.1, never + 0.2)), luck = ease(seg(t, lucky - 0.1, lucky + 0.2));
    np.handR = [0.74, 2.3 + 0.03 * Math.sin(t * 6), 0.62]; np.handL = [-0.9, 1.3, 0.36];
    np.lookX = lerp(0.22, lerp(0.12, 0.26, luck), conf); np.lookY = lerp(-0.14, 0.06, conf); np.headTurn = lerp(0.14, 0.2, conf); np.tilt = lerp(0.16, 0.24, conf); np.brow = lerp(0.55, 0.95, conf); np.smile = lerp(0.25, 0.05, conf); np.lidL = np.lidR = 0.18; np.open = mouth * 0.95 + 0.03;
    if (t > never && t < never + 0.6) np.headTilt = 0.07 * Math.sin((t - never) * 11) * (1 - seg(t, never + 0.3, never + 0.6));
    sp.handR = [1.12 + 0.08 * Math.sin(t * 5), 2.92 + 0.05 * Math.sin(t * 6), 0.42]; sp.handL = [-1.15, 2.3 + 0.04 * Math.sin(t * 4), 0.3];
    sp.smile = 0.98; sp.brow = 0.7; sp.tilt = -0.2; sp.lookX = -0.45; sp.headTurn = -0.12; sp.lidL = 0.5; sp.lidR = 0.44; sp.open = mouth * 0.85 + 0.15;
    if (t > lucky - 0.1) { sp.handL = [-1.25, 2.55 + 0.05 * Math.sin(t * 7), 0.35]; sp.bendL = 0.5; sy = 0.03 * Math.abs(Math.sin(t * 5)); }
  } else if (idx === 2) { // chase 2: cart, drum roll, confetti, certificate, fees, steps
    const rollS = wt('03_chase', 'slick') - 0.1, arriv = wt('03_chase', 'trophy') + 0.25, drum = wt('03_chase', 'drum'), confettiT = wt('03_chase', 'confetti'), cert = wt('03_chase', 'certificate'), feeT = wt('03_chase', "there's", 3), deliv = wt('03_chase', 'delivery'), taxT = wt('03_chase', 'tax'), winT = wt('03_chase', 'winning'), everyT = wt('03_chase', 'every'), paysT = wt('03_chase', 'pays'), prizeT = wt('03_chase', 'prize');
    const push = t < arriv + 0.15 ? 1 - ease(seg(t, arriv - 0.2, arriv + 0.15)) : 0;
    const drumK = ease(seg(t, drum - 0.35, drum - 0.05)) * (1 - ease(seg(t, confettiT - 0.15, confettiT + 0.15)));
    const conf = ease(seg(t, confettiT - 0.05, confettiT + 0.2));
    const sad = ease(seg(t, feeT - 0.15, feeT + 0.15)), worse = ease(seg(t, taxT - 0.1, taxT + 0.2)), exp = ease(seg(t, winT - 0.15, winT + 0.2)), stepsK = ease(seg(t, everyT - 0.15, everyT + 0.2));
    // Nora
    np.handR = [0.76, lerp(lerp(2.3, 2.08, worse), 2.26, exp) + 0.03 * Math.sin(t * 7), 0.58];
    np.handL = [-0.9, lerp(lerp(1.35, 2.25, worse), 2.05, exp) + 0.04 * Math.sin(t * 8), lerp(0.4, 0.52, worse)];
    np.lookX = lerp(0.32, 0.22, Math.max(exp, sad * 0.4)); np.lookY = lerp(-0.06, 0.26, (1 - conf) * (t > confettiT - 0.3 ? 1 : 0) * 0); if (t > confettiT - 0.2 && t < cert + 0.3) np.lookY = 0.28; if (t >= feeT - 0.12) np.lookY = -0.06; if (t > winT - 0.1) { np.lookX = 0.16; np.lookY = -0.18; np.headTurn = 0.1; }
    np.headTurn = t > winT - 0.1 ? 0.1 : (t > feeT - 0.1 ? 0.26 : 0.28); np.tilt = lerp(0.18, 0.26, sad); np.brow = lerp(0.5, 1.12, Math.max(sad, worse)); np.smile = lerp(lerp(0.4, 0.5, conf), -0.35, Math.max(sad, worse)); np.lidL = np.lidR = lerp(0.24, 0.04, worse);
    np.open = mouth * 0.95 + 0.09 * conf + 0.08 * worse;
    if (t > confettiT - 0.05 && t < confettiT + 0.5) ny += 0.07 * Math.abs(Math.sin(seg(t, confettiT - 0.05, confettiT + 0.3) * Math.PI));
    if (t > taxT - 0.05 && t < taxT + 0.4) ny += 0.06 * Math.abs(Math.sin(seg(t, taxT - 0.05, taxT + 0.3) * Math.PI));
    if (t > everyT - 0.05) { np.lookY = -0.1; np.lookX = 0.3; np.headTurn = 0.28; }
    // Slick
    const rub = ease(seg(t, everyT - 0.15, everyT + 0.15)) * (1 - ease(seg(t, prizeT - 0.15, prizeT + 0.15)));
    const present = ease(seg(t, prizeT - 0.15, prizeT + 0.15));
    const armsPush = { L: [-0.78, 1.95 + 0.04 * Math.sin(t * 10), 0.5], R: [-0.32, 2.02 + 0.04 * Math.cos(t * 10), 0.5] };
    const armsDrum = { L: [-0.38, 1.55 + 0.16 * Math.abs(Math.cos((t - drum) * 21)), 0.62], R: [-0.05, 1.55 + 0.16 * Math.abs(Math.sin((t - drum) * 21)), 0.62] };
    const armsUp = { L: [-1.3, 3.0 + 0.06 * Math.sin(t * 9), 0.3], R: [1.3, 3.0 + 0.06 * Math.cos(t * 9), 0.3] };
    const armsSales = { L: [-0.95, 2.55, 0.45], R: [0.95, 2.68 + 0.06 * Math.sin(t * 7), 0.45] };
    const armsShrug = { L: [-1.2, 2.95 + 0.04 * Math.sin(t * 5), 0.35], R: [1.2, 2.95 + 0.04 * Math.sin(t * 5 + 0.5), 0.35] };
    const armsRub = { L: [-0.3, 2.42 + 0.06 * Math.sin(t * 16), 0.55], R: [0.3, 2.42 - 0.06 * Math.sin(t * 16), 0.55] };
    const armsPresent = { L: [-1.0, 2.75, 0.4], R: [0.65, 2.45, 0.5] };
    const mix = (a, b, k) => ({ L: a.L.map((v, i) => lerp(v, b.L[i], k)), R: a.R.map((v, i) => lerp(v, b.R[i], k)) });
    let A = mix(armsPush, armsDrum, drumK); if (t >= confettiT - 0.2) A = mix(A, armsUp, conf); A = mix(A, armsSales, ease(seg(t, cert - 0.1, cert + 0.25)) * (1 - exp)); A = mix(A, armsShrug, exp * (1 - stepsK)); A = mix(A, armsRub, rub); A = mix(A, armsPresent, present);
    sp.handL = A.L; sp.handR = A.R;
    const bendBase = lerp(0.45, 0.55, Math.max(conf, exp, stepsK)); sp.bendL = bendBase; sp.bendR = -bendBase;
    sp.smile = lerp(lerp(1.0, 0.82, exp), 0.98, Math.max(rub, present)); sp.brow = lerp(0.72, 0.92, Math.max(exp, rub, present)); sp.tilt = lerp(-0.24, -0.15, exp); sp.lookX = -0.45; sp.lookY = t > drum - 0.3 && t < confettiT - 0.1 ? -0.22 : 0; sp.headTurn = -0.12;
    sp.lidL = 0.5; sp.lidR = 0.44; sp.lean = 0.09 * push + 0.03 * rub; sp.squash = 0.03 * Math.abs(Math.sin(t * 6)) * rub; sp.open = mouth * 0.85 + 0.18 * Math.max(conf, rub, present); sp.headTilt = 0.05 * Math.sin(t * 16) * drumK + 0.04 * Math.sin(t * 9) * rub;
    sy = 0.04 * Math.abs(Math.sin(t * 11)) * push + 0.06 * Math.sin(seg(t, confettiT - 0.05, confettiT + 0.3) * Math.PI) + 0.035 * Math.abs(Math.sin(t * 8)) * Math.max(rub, present);
    if (t > taxT - 0.06 && t < taxT + 0.15) sp.squash += 0.05 * Math.sin(seg(t, taxT - 0.06, taxT + 0.15) * Math.PI);
  } else if (idx === 3) { // tell
    const small = wt('04_tell', 'small'), payT = wt('04_tell', 'pay'), free = wt('04_tell', 'free'), andT = wt('04_tell', 'and'), entered = wt('04_tell', 'entered');
    const scan = ease(seg(t, 36.6, 37.2)), watch = ease(seg(t, payT - 0.1, payT + 0.2)), ask = ease(seg(t, andT - 0.1, andT + 0.2));
    np.handR = [lerp(0.66 + 0.08 * Math.sin((t - 36.6) * 2.1), 0.78, ask), lerp(2.52 + 0.07 * Math.sin((t - 36.6) * 3), 2.2, ask), lerp(0.66, 0.52, ask)];
    np.handL = [lerp(-0.9, -0.55, ask), lerp(1.35, 2.6, ask), lerp(0.38, 0.55, ask)];
    np.smile = lerp(lerp(0.1, 0.02, scan), -0.18, ask); np.brow = lerp(0.9, 1.1, Math.max(watch * 0.6, ask)); np.lidL = np.lidR = lerp(0.35, 0.08, ask); np.tilt = lerp(0.28, 0.2, ask);
    np.lookX = lerp(0.32, 0.55, ask); np.lookY = lerp(-0.05, 0.04, ask); np.headTurn = lerp(0.28, 0.44, ask); np.open = mouth * 0.95 + 0.04 * ask;
    sp.smile = lerp(0.3, -0.05, ease(seg(t, free - 0.1, free + 0.2))); sp.brow = 1.0; sp.tilt = 0.15; sp.lookX = -0.5; sp.headTurn = -0.1; sp.maskSlip = lerp(0.16, 0.36, ease(seg(t, payT - 0.1, entered)));
    sp.handL = [-1.05, 2.72 + 0.04 * Math.sin(t * 13), 0.33]; sp.handR = [1.05, 2.72 + 0.04 * Math.cos(t * 13), 0.33]; sp.bendL = 0.55; sp.bendR = -0.55; sp.lidL = 0.06; sp.lidR = 0.06; sp.lean = -0.05; sp.headTilt = 0.03 * Math.sin(t * 11); sp.squash = 0.04 + 0.06 * Math.exp(-Math.max(0, t - entered) * 7) * (t >= entered ? 1 : 0); sp.open = mouth * 0.85 + 0.08;
  } else if (idx === 4) { // action
    const dont = wt('05_action', "don't"), reply = wt('05_action', "don't", 2), del = wt('05_action', 'delete'), ifT = wt('05_action', 'if'), contact = wt('05_action', 'contact'), real = wt('05_action', 'real');
    const nope = ease(seg(t, dont - 0.05, dont + 0.12)), push = ease(seg(t, reply - 0.08, reply + 0.12)), swipe = ease(seg(t, del - 0.1, del + 0.16)), read = ease(seg(t, ifT - 0.08, ifT + 0.15)), tapT = ease(seg(t, contact - 0.08, contact + 0.12));
    np.handR = [lerp(lerp(0.74, 0.88, push), 0.72, read), lerp(lerp(2.3, 2.02, push), 2.4, read), lerp(0.62, 0.58, push)]; np.handR[1] += 0.03 * Math.sin(t * 7);
    np.handL = t < push ? [-0.25 + 0.04 * Math.sin(t * 9), 2.72, 0.6] : (t < del - 0.15 ? [-0.6, 0.0 + 2.0, 0.55] : (t < read ? [lerp(-0.7, 0.35, swipe), 2.3, 0.62] : [0.52, 2.42 - 0.06 * Math.abs(Math.sin((t - contact) * 14)), 0.64]));
    np.brow = lerp(lerp(0.95, 1.05, nope), 0.8, read); np.smile = lerp(0.0, 0.3, ease(seg(t, real - 0.1, real + 0.15))); np.lidL = np.lidR = 0.2; np.tilt = lerp(0.28, 0.16, read); np.lookX = lerp(lerp(0.4, 0.12, push), 0.16, read); np.lookY = lerp(0.04, -0.2, read); np.headTurn = lerp(0.24, 0.12, read); np.open = mouth * 0.95 + 0.03;
    if (t > dont && t < reply + 0.1) np.headTilt = 0.07 * Math.sin((t - dont) * 16);
    if (t > real - 0.05 && t < real + 0.6) np.headTilt = 0.06 * Math.sin((t - real + 0.05) * 15) * (1 - seg(t, real + 0.3, real + 0.6));
    if (t > del - 0.1 && t < del + 0.4) ny += 0.05 * Math.abs(Math.sin(seg(t, del - 0.1, del + 0.35) * Math.PI));
    sp.smile = -0.25; sp.brow = 1.0; sp.maskSlip = 0.3; sp.lidL = 0.08; sp.lidR = 0.08; sp.lookX = -0.5; sp.headTurn = 0.08; sp.headTilt = 0.14; sp.lean = -0.09; sp.squash = 0.05 + 0.06 * Math.exp(-Math.max(0, t - del) * 7) * (t >= del ? 1 : 0);
    sp.handL = [-1.05, 2.02 + 0.03 * Math.sin(t * 8), 0.3]; sp.handR = [1.05, 2.02 + 0.03 * Math.cos(t * 8), 0.3]; sp.bendL = 0.35; sp.bendR = -0.35; sp.open = mouth * 0.85 + 0.06;
  } else { // cta
    const painted = wt('06_cta', 'painted'), binW = wt('06_cta', 'bin'), send = wt('06_cta', 'send');
    const pt = painted - 0.08, spill = ease(seg(t, pt, pt + 0.3)), laugh = ease(seg(t, pt + 0.15, pt + 0.4)), point = ease(seg(t, painted, painted + 0.25)), wave = ease(seg(t, send - 0.1, send + 0.15));
    np.handR = [0.88 + 0.02 * Math.sin(t * 7), 2.02 + 0.03 * Math.sin(t * 7), 0.46];
    np.handL = t < pt - 0.1 ? [-0.85, 1.6, 0.38] : (t < send - 0.15 ? [0.36 + 0.07 * Math.sin(t * 7), 2.74 + 0.05 * Math.sin(t * 7 + 0.5), 0.5] : [0.5 + 0.12 * Math.sin(t * 8), 2.9, 0.55]);
    np.smile = lerp(0.6, 1.0, laugh); np.brow = 0.55; np.lidL = np.lidR = lerp(0.22, 0.15, laugh); np.tilt = 0.24; np.lookX = 0.5; np.headTurn = 0.22; np.open = mouth * 0.95 + 0.14 * laugh;
    if (t > pt + 0.15) { ny = 0.04 * Math.abs(Math.sin(t * 7)); np.headTilt = 0.07 * Math.sin(t * 6); }
    // Slick
    const shock = t >= pt + 0.02 ? Math.exp(-Math.max(0, t - pt - 0.02) * 3.2) : 0;
    const proud = { L: [-0.62, 2.55 + 0.04 * Math.sin(t * 5), 0.55], R: [0.8, 2.72 + 0.04 * Math.sin(t * 6), 0.62] };
    const tip = { L: [-0.9, 2.6, 0.35], R: [0.55, 3.65, 0.45] };
    const flail = { L: [-1.0 + 0.15 * Math.sin(t * 12), 3.25 + 0.1 * Math.cos(t * 12), 0.35], R: [1.0 + 0.15 * Math.cos(t * 12), 3.25 + 0.1 * Math.sin(t * 12), 0.35] };
    const mix = (a, b, k) => ({ L: a.L.map((v, i) => lerp(v, b.L[i], k)), R: a.R.map((v, i) => lerp(v, b.R[i], k)) });
    let A = mix(proud, tip, ease(seg(t, pt - 0.12, pt + 0.15))); if (t > pt + 0.05) A = mix(A, flail, ease(seg(t, pt + 0.05, pt + 0.3)));
    sp.handL = A.L; sp.handR = A.R; sp.bendL = 0.5; sp.bendR = -0.5;
    sp.smile = lerp(1.0, 0.05, ease(seg(t, pt, pt + 0.2))); sp.brow = lerp(0.75, 1.05, spill); sp.tilt = lerp(-0.22, 0.2, spill); sp.lookX = -0.45; sp.lookY = 0.25 * spill; sp.headTurn = -0.1; sp.lidL = lerp(0.5, 0.05, spill); sp.lidR = lerp(0.5, 0.05, spill); sp.maskSlip = 0.12 * spill; sp.lean = 0.03 * Math.sin(t * 5) * (1 - spill); sp.headTilt = 0.08 * Math.sin(t * 11) * spill; sp.squash = 0.1 * shock; sp.open = mouth * 0.85 + 0.22 * spill;
    sy = 0.02 * Math.sin(t * 28) * shock + 0.05 * Math.abs(Math.sin(t * 10)) * spill * (1 - shock);
  }
  const nB = Math.sin(t * 1.55 + 0.4) > 0.9965 ? 1 : 0; if (nB) { np.lidL = 1; np.lidR = 1; }
  const sB = Math.sin(t * 1.45 + 2.1) > 0.9965 ? 1 : 0; if (sB) { sp.lidL = 1; sp.lidR = 1; }
  if (nwalk != null) np.walk = nwalk; if (swalk != null) sp.walk = swalk;
  nora.position.set(nx, ny, nz); nora.rotation.y = nry; nora.pose({ t, ...np });
  slick.position.set(sx, sy, sz); slick.rotation.y = sry; slick.pose({ t, ...sp });
  const cs = Math.cos(sry), sn = Math.sin(sry);
  const wh = (bx, by, bz, h) => [bx + h[0] * cs + h[2] * sn, by + h[1], bz - h[0] * sn + h[2] * cs];
  return { nx, ny, nz, sx, sy, sz, nhR: [nx + np.handR[0], ny + np.handR[1], nz + np.handR[2]], shR: wh(sx, sy, sz, sp.handR), shL: wh(sx, sy, sz, sp.handL) };
}

function updateProps(t, idx, pos, cardShot) {
  const feeT = wt('03_chase', "there's", 3), deliv = wt('03_chase', 'delivery'), taxT = wt('03_chase', 'tax'), winT = wt('03_chase', 'winning'), everyT = wt('03_chase', 'every'), paysT = wt('03_chase', 'pays'), confettiT = wt('03_chase', 'confetti'), certT = wt('03_chase', 'certificate');
  const andT = wt('04_tell', 'and'), delA = wt('05_action', 'delete'), ifA = wt('05_action', 'if'), contactA = wt('05_action', 'contact'), realA = wt('05_action', 'real');
  const paintedT = wt('06_cta', 'painted'), binT = wt('06_cta', 'bin'), sendT = wt('06_cta', 'send');

  // card state
  let ctex = CARD.win;
  if (idx <= 1) ctex = CARD.win;
  else if (idx === 2) {
    if (t < feeT - 0.1) ctex = CARD.win; else if (t < wt('03_chase', 'then') - 0.1) ctex = CARD.fee; else if (t < wt('03_chase', 'then', 2) - 0.1) ctex = CARD.delivery;
    else if (t < winT - 0.1) ctex = CARD.tax; else if (t < everyT - 0.1) ctex = CARD.total; else ctex = CARD.stairs;
  } else if (idx === 3) ctex = CARD.tell;
  else if (idx === 4) ctex = t < ifA - 0.08 ? CARD.action : CARD.web;
  else ctex = t < paintedT - 0.05 ? CARD.total : CARD.cta;
  const cm = phoneBoard.userData.scr.material; if (cm.map !== ctex) { cm.map = ctex; cm.needsUpdate = true; }

  // cart + trophy/bin + tags + certificate
  const cartOn = idx >= 2 && !cardShot;
  cart.visible = cartOn;
  if (cartOn) {
    if (idx === 2) { const k = ease(seg(t, wt('03_chase', 'slick') - 0.1, wt('03_chase', 'trophy') + 0.25)); cart.position.set(lerp(2.9, 0.45, k), 0, lerp(-0.25, 0.45, k)); cart.rotation.z = 0.03 * Math.sin(t * 18) * (1 - k); cart.rotation.y = lerp(0.5, 0.1, k); }
    else { cart.position.set(0.45, 0, 0.45); cart.rotation.set(0, 0.1, 0); }
    const certOn = idx >= 2 && (idx > 2 || t >= certT - 0.1);
    CART_REF.cert.visible = certOn;
    if (certOn) { const ck = idx === 2 ? ease(seg(t, certT - 0.1, certT + 0.12)) : 1; CART_REF.cert.scale.setScalar(Math.max(0.001, 0.3 + 0.7 * ck + (idx === 2 ? 0.14 * Math.sin(seg(t, certT + 0.12, certT + 0.4) * Math.PI) : 0))); }
    const tagT = [feeT - 0.04, deliv - 0.06, taxT - 0.06];
    CART_REF.tags.forEach((m, i) => { const k = ease(seg(t, tagT[i], tagT[i] + 0.22)); const on = idx === 2 && t >= tagT[i] || idx === 3; m.visible = on; if (on) { const b = m.userData.base; m.position.set(b[0], b[1] + 0.4 * (1 - k), b[2]); m.scale.setScalar(Math.max(0.001, (0.4 + 0.6 * k) * (1 + 0.12 * Math.sin(seg(t, tagT[i] + 0.22, tagT[i] + 0.5) * Math.PI)))); m.rotation.z = b[3] + 0.05 * Math.sin(t * 4 + i); } });
    const revealed = idx === 5 && t >= paintedT - 0.08;
    CART_REF.trophy.visible = !revealed; CART_REF.bin.visible = revealed;
    if (revealed) { const k = ease(seg(t, paintedT - 0.08, paintedT + 0.12)); CART_REF.bin.scale.setScalar(1.22 * Math.max(0.001, 0.55 + 0.45 * k + 0.18 * Math.sin(seg(t, paintedT + 0.12, paintedT + 0.42) * Math.PI))); CART_REF.lid.rotation.x = -0.12 - 0.55 * Math.sin(seg(t, binT - 0.06, binT + 0.38) * Math.PI); }
  } else { CART_REF.tags.forEach(m => { m.visible = false; }); CART_REF.cert.visible = false; }

  // drumsticks
  const drumOn = idx === 2 && t > wt('03_chase', 'drum') - 0.38 && t < confettiT - 0.1;
  stickL.visible = stickR.visible = drumOn && !cardShot;
  if (stickL.visible) {
    stickL.position.set(pos.shL[0] - 0.02, pos.shL[1] - 0.12, pos.shL[2] + 0.05); stickL.rotation.set(0.2, 0, -0.9);
    stickR.position.set(pos.shR[0] - 0.02, pos.shR[1] - 0.12, pos.shR[2] + 0.05); stickR.rotation.set(0.2, 0, 0.9);
  }

  // held phone
  const phoneOn = (idx === 0 || idx === 1 || idx === 2 || idx === 4) && !cardShot && t > 0.25;
  phone.visible = phoneOn;
  if (phoneOn) {
    let hk = 'win';
    if (idx === 2) { hk = t < winT - 0.12 ? 'claim' : 'paid'; } else if (idx === 4) { hk = t < delA + 0.16 ? 'del' : (t < ifA - 0.08 ? 'deleted' : 'web'); }
    const hz = HELD[hk], hm = phone.userData.scr.material; if (hm.map !== hz) { hm.map = hz; hm.needsUpdate = true; }
    phone.position.set(pos.nhR[0] + 0.03, pos.nhR[1] + 0.1, pos.nhR[2] + 0.1); phone.rotation.set(0.06, 0.16, 0.08 + 0.03 * Math.sin(t * 2.4));
  }
  // prize letter (Slick's hand, hook + chase 1)
  prizeLetter.visible = (idx === 0 || idx === 1) && !cardShot && t > 0.3;
  if (prizeLetter.visible) { prizeLetter.position.set(pos.shR[0] - 0.02, pos.shR[1] + 0.2, pos.shR[2] + 0.08); prizeLetter.rotation.set(0.08, -0.25, 0.08 + 0.06 * Math.sin(t * 5)); }
  // magnifier (tell)
  const magOn = idx === 3 && !cardShot;
  magnifier.visible = magOn;
  if (magOn) { magnifier.position.set(pos.nhR[0] + 0.14, pos.nhR[1] + 0.16, pos.nhR[2] + 0.02); magnifier.rotation.set(0.1, 0.25, -0.45 + 0.15 * Math.sin(t * 3)); }
  // paint tin + blob (cta)
  const tinOn = idx === 5 && !cardShot;
  tin.visible = tinOn;
  if (tinOn) {
    const tipK = ease(seg(t, paintedT - 0.2, paintedT + 0.08));
    const hx = pos.shR[0] + 0.02, hy = pos.shR[1] + 0.16, hz = pos.shR[2] + 0.06;
    tin.position.set(lerp(hx, pos.sx + 0.12, tipK), lerp(hy, pos.sy + 3.95, tipK), lerp(hz, pos.sz + 0.3, tipK));
    tin.rotation.set(0.15 * tipK, 0, lerp(0.04 * Math.sin(t * 5), 2.45, tipK) + 0.05 * Math.sin(t * 34) * shockNoise(t, paintedT));
  }
  const blobOn = idx === 5 && !cardShot && t >= paintedT + 0.1;
  paintBlob.visible = blobOn;
  if (blobOn) { const k = ease(seg(t, paintedT + 0.1, paintedT + 0.32)); paintBlob.position.set(pos.sx, pos.sy + 3.58, pos.sz + 0.02); paintBlob.scale.setScalar(Math.max(0.001, k * (1 + 0.18 * Math.sin(seg(t, paintedT + 0.32, paintedT + 0.6) * Math.PI)))); paintBlob.rotation.z = 0.04 * Math.sin(t * 6) * k; }
  // confetti
  const hookWon = wt('01_hook', 'won');
  confetti.forEach(m => {
    const d = m.userData; const t0 = d.hookB ? hookWon - 0.02 : confettiT - 0.05; const tau = t - t0;
    const active = tau > 0 && tau < d.life && ((d.hookB && idx === 0) || (!d.hookB && idx === 2));
    if (!active) { m.visible = false; return; }
    m.visible = true; m.position.set(d.ox + d.vx * tau, Math.max(0.04, d.oy + d.vy0 * tau - 0.5 * d.g * tau * tau), d.oz + d.vz * tau);
    m.rotation.set(tau * d.spin, tau * d.spin * 0.7, tau * d.spin * 1.3); m.material.opacity = 1 - seg(tau / d.life, 0.75, 1);
  });
  // steps
  steps.forEach((g, k) => {
    const t0 = paysT - 0.05 + k * 0.42; const on = idx === 2 && t >= t0 && !cardShot;
    g.visible = on; if (on) { const kk = ease(seg(t, t0, t0 + 0.24)); g.scale.set(1, Math.max(0.001, kk * (1 + 0.15 * Math.sin(seg(t, t0 + 0.24, t0 + 0.5) * Math.PI))), 1); }
  });
}
function shockNoise(t, pt) { return Math.exp(-Math.max(0, t - pt) * 4); }

// ---------------------------------------------------------------------------
// Camera shots
// ---------------------------------------------------------------------------
function mkCam(px, py, pz, lx, ly, lz, fov = 34, push = 0.6) { return { p0: [px, py, pz], p1: [px, py - 0.05, pz - push], l0: [lx, ly, lz], l1: [lx, ly, lz], fov }; }
const TEMPLATES = [
  mkCam(0, 2.95, 15.2, 0, 2.55, 0, 34, 0.9),
  mkCam(-1.05, 2.95, 7.4, -1.05, 2.8, 0.15, 34, 0.5),
  mkCam(1.3, 3.0, 7.3, 1.3, 2.8, -0.15, 34, 0.5),
  mkCam(0, 3.05, 8.7, 0, 3.1, -2.3, 34, 0.4),
  mkCam(0, 2.95, 10.8, 0, 2.6, 0, 34, 0.6),
];
const ORDER = [[0, 3, 1], [0, 1, 2], [0, 4, 3, 0, 3, 1, 0, 4], [1, 3, 2, 4], [1, 0, 3], [0, 4, 2]];
const SHOTS = [];
for (let i = 0; i < N; i++) {
  const [t0, t1] = BOUNDS[i], dur = t1 - t0; let n = Math.max(1, Math.ceil(dur / 3.1)); if (n > 1 && dur / n < 2.0) n--;
  const order = ORDER[i].slice(0, n);
  for (let k = 0; k < n; k++) { const cam = TEMPLATES[order[k % order.length]]; SHOTS.push({ t0: t0 + dur * k / n, t1: t0 + dur * (k + 1) / n, kind: cam.l0[2] < -2 ? 'card' : 'normal', ...cam }); }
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
  { k: 'COLD OPEN · S1E06', t: '“Congratulations! You\'ve WON! Just pay a small processing fee.”', s: 'One golden prize — and one suspiciously tiny fee.' },
  { k: 'THE HOOK', t: '“Nora has won a contest she has never heard of.”', s: 'Lucky her. There’s a fee before the prize.' },
  { k: 'THE CHASE', t: 'Golden trophy. Confetti. Certificate. Then… a fee.', s: 'Delivery charge. Tax. Every payment adds one more tiny step.' },
  { k: 'THE TELL', t: 'You pay to receive something FREE?', s: 'Check the small print — and ask how you won something you never entered.' },
  { k: 'DO THIS', t: 'Don’t pay. Don’t reply. Delete it.', s: 'If a company you know is named, find them yourself and contact them through their real website.' },
  { k: 'GOTCHA · CTA', t: 'Your trophy’s a painted bin, Slick.', s: 'Send this to your luckiest friend.' },
];
function stampAt(t, idx) {
  if (idx === 0) return "YOU'VE WON… PAY?";
  if (idx === 1) return 'LUCKY HER';
  if (idx === 2) { const drum = wt('03_chase', 'drum'), conf = wt('03_chase', 'confetti'), cert = wt('03_chase', 'certificate'), fee = wt('03_chase', "there's", 3), del = wt('03_chase', 'delivery'), tax = wt('03_chase', 'tax'), win = wt('03_chase', 'winning'), every = wt('03_chase', 'every');
    if (t < conf - 0.08) return t >= drum - 0.5 ? 'DRUM ROLL…' : 'ROLLING OUT A TROPHY'; if (t < cert - 0.08) return 'CONFETTI!'; if (t < fee - 0.1) return 'CERTIFICATE!'; if (t < del - 0.06) return "THERE'S A FEE"; if (t < tax - 0.06) return '+ DELIVERY CHARGE'; if (t < win - 0.1) return '+ TAX — TODAY'; if (t < every - 0.1) return 'WINNING IS EXPENSIVE'; return 'ONE MORE TINY STEP'; }
  if (idx === 3) { const pay = wt('04_tell', 'pay'), andT = wt('04_tell', 'and'); return t >= andT - 0.1 ? 'YOU NEVER ENTERED' : t >= pay - 0.1 ? 'PAY TO GET SOMETHING FREE' : 'CHECK THE SMALL PRINT'; }
  if (idx === 4) { const reply = wt('05_action', "don't", 2), del = wt('05_action', 'delete'), ifT = wt('05_action', 'if'); return t >= ifT - 0.1 ? 'TYPE THEIR REAL WEBSITE YOURSELF' : t >= del - 0.1 ? 'DELETE IT' : t >= reply - 0.08 ? "DON'T REPLY" : "DON'T PAY"; }
  const painted = wt('06_cta', 'painted'), send = wt('06_cta', 'send'); return t >= send - 0.1 ? 'SEND TO YOUR LUCKIEST FRIEND' : t >= painted - 0.08 ? 'PAINTED BIN!' : 'GOLD PAINT, ANYONE?';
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
  const cardShot = shotAt(t).kind === 'card';
  const pos = updateCast(t, idx, cardShot); updateProps(t, idx, pos, cardShot); updateCamera(t); renderer.render(scene, camera); updateUI(t, idx); window.__t = t;
}
update(0); window.READY = true; window.seek = update;
window.__timelines = window.__timelines || {};
window.__timelines['s1e06'] = { duration: () => DUR, pause() {}, play() {}, seek: (t) => update(t), totalTime: () => lastT, time: () => lastT, progress: () => lastT / DUR };
const onSeek = e => { if (e && e.detail && typeof e.detail.time === 'number') update(e.detail.time); };
window.addEventListener('hf-seek', onSeek); document.addEventListener('hf-seek', onSeek);
