import * as THREE from 'three';
import { makeNora, makeSlick } from '/lib3d/cast3d.js';
window.THREE = THREE;

const W = 1080, H = 1920;
const timing = await (await fetch('/episodes/s1e03/timing.json', { cache: 'no-store' })).json();
const LINES = timing.lines, lineById = Object.fromEntries(LINES.map(l => [l.id, l])), DUR = timing.duration;
const $ = id => document.getElementById(id);
const ui = { chapter: $('chapter'), kicker: $('chapter-kicker'), title: $('chapter-title'), sub: $('chapter-sub'), stamp: $('stamp'), captions: $('captions') };

const renderer = new THREE.WebGLRenderer({ canvas: $('stage'), antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0xf1efe7, 1); renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0xf1efe7); scene.fog = new THREE.Fog(0xf1efe7, 20, 46);
const camera = new THREE.PerspectiveCamera(34, W / H, 0.1, 90);
scene.add(new THREE.HemisphereLight(0xffffff, 0xc9c2b2, 1.45));
const keyLight = new THREE.DirectionalLight(0xfff8ec, 1.7); keyLight.position.set(-3, 8, 7.5); scene.add(keyLight);
const fillLight = new THREE.DirectionalLight(0xbfe3f7, 0.45); fillLight.position.set(5, 4, 5); scene.add(fillLight);
const rimLight = new THREE.DirectionalLight(0xffe0b8, 0.4); rimLight.position.set(0, 4, -6); scene.add(rimLight);

const clamp01 = x => Math.max(0, Math.min(1, x));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const ease = x => x * x * (3 - 2 * x);
const lerp = (a, b, k) => a + (b - a) * k;
function canvasTex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function mono(g, text, x, y, size, color = '#111', weight = 700, align = 'left') { g.font = `${weight} ${size}px Consolas, 'Courier New', monospace`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x, y); }
function sans(g, text, x, y, size, color = '#0f172a', weight = 700, align = 'left') { g.font = `${weight} ${size}px 'Trebuchet MS', Arial, sans-serif`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(text, x, y); }

// ---------------------------------------------------------------------------
// Style-C canvas: clean light studio with dashed selection marquees
// ---------------------------------------------------------------------------
const wallTex = canvasTex(1400, 1400, (g, w, h) => {
  g.fillStyle = '#f1efe7'; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(15,23,42,.08)';
  for (let y = 28; y < h; y += 44) for (let x = 28; x < w; x += 44) { g.beginPath(); g.arc(x, y, 2.4, 0, 7); g.fill(); }
  g.strokeStyle = 'rgba(47,128,237,.10)'; g.lineWidth = 3;
  for (let r = 180; r < 900; r += 160) { g.beginPath(); g.arc(w * 0.5, h * 0.58, r, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); }
});
const wall = new THREE.Mesh(new THREE.PlaneGeometry(26, 20), new THREE.MeshBasicMaterial({ map: wallTex })); wall.position.set(0, 6.4, -3.5); scene.add(wall);
const floorTex = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#e9e5da'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(15,23,42,.08)'; for (let y = 16; y < h; y += 34) for (let x = 16; x < w; x += 34) { g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); } });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), new THREE.MeshBasicMaterial({ map: floorTex })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
for (const [x, z] of [[-1.05, 0.2], [1.05, -0.15]]) {
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.78, 40), new THREE.MeshBasicMaterial({ color: 0xbfb9a9, transparent: true, opacity: 0.5 })); sh.rotation.x = -Math.PI / 2; sh.scale.y = 0.42; sh.position.set(x, 0.013, z); scene.add(sh);
}

// Selection marquees with handles and labels
function labelTex(text, align = 'left') {
  return canvasTex(640, 110, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#0f172a'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); mono(g, text, align === 'right' ? w - 26 : 26, h / 2 + 2, 40, '#0f172a', 700, align); });
}
function makeMarquee(x0, x1, y0, y1, z, label, align = 'left') {
  const grp = new THREE.Group(); scene.add(grp);
  const zz = z;
  const pts = [[x0, y0, zz], [x1, y0, zz], [x1, y0, zz], [x1, y1, zz], [x1, y1, zz], [x0, y1, zz], [x0, y1, zz], [x0, y0, zz]];
  const geo = new THREE.BufferGeometry().setFromPoints(pts.map(p => new THREE.Vector3(...p)));
  const line = new THREE.LineSegments(geo, new THREE.LineDashedMaterial({ color: 0x2f80ed, dashSize: 0.13, gapSize: 0.08 })); line.computeLineDistances(); grp.add(line);
  for (const [cx, cy] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) {
    const h = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.15), new THREE.MeshBasicMaterial({ map: canvasTex(64, 64, (g, w, hh) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, hh); g.strokeStyle = '#2f80ed'; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, hh - 12); }) }));
    h.position.set(cx, cy, zz + 0.01); grp.add(h);
  }
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 0.24), new THREE.MeshBasicMaterial({ map: labelTex(label, align), transparent: true }));
  lab.position.set(align === 'right' ? x1 - 0.315 : x0 + 0.315, y1 + 0.66, zz + 0.01); grp.add(lab);
  return grp;
}
const marqueeN = makeMarquee(-1.84, -0.28, 0.02, 4.05, -1.15, 'NORA — THE TARGET', 'left');
const marqueeS = makeMarquee(0.28, 1.84, 0.02, 4.05, -1.15, 'SLICK — THE SCAMMER', 'right');

// Giant call card (center back)
function drawWave(g, x, y, w, h, color, n = 26, seed = 1) {
  g.fillStyle = color; const bw = w / (n * 1.7);
  for (let i = 0; i < n; i++) { const amp = (0.25 + 0.75 * Math.abs(Math.sin(i * 1.7 + seed))) * h; const bx = x + i * (w / n); g.beginPath(); g.roundRect(bx, y - amp / 2, bw, amp, bw / 2); g.fill(); }
}
function callScreen(tag, lines, accent, foot, opts = {}) {
  return canvasTex(620, 1020, (g, w, h) => {
    g.fillStyle = '#0f172a'; g.beginPath(); g.roundRect(0, 0, w, h, 46); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(16, 16, w - 32, h - 32, 36); g.fill();
    g.fillStyle = accent; g.beginPath(); g.roundRect(16, 16, w - 32, 116, 36); g.fill(); g.fillRect(16, 98, w - 32, 34);
    mono(g, tag, w / 2, 72, 30, '#fff', 700, 'center');
    let yy = opts.wave ? 200 : 226;
    for (const ln of lines) { const sz = ln.length > 16 ? 50 : 66; sans(g, ln, w / 2, yy, sz, '#0f172a', 700, 'center'); yy += opts.wave ? 94 : 108; }
    if (opts.wave) {
      const wy = yy + 26;
      drawWave(g, 90, wy, w - 180, 96, accent, 26, 1.2);
      if (opts.wave === 'copy') { mono(g, 'COPY', w / 2, wy + 116, 30, '#7a4cd8', 700, 'center'); drawWave(g, 90, wy + 176, w - 180, 96, accent, 26, 1.2); }
    }
    g.strokeStyle = '#0f172a'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(70, h - 160); g.lineTo(w - 70, h - 160); g.stroke();
    mono(g, foot, w / 2, h - 96, 29, '#0f172a', 700, 'center');
  });
}
const CARD = {
  call: callScreen('INCOMING CALL · UNKNOWN NUMBER', ['“GRANDMA?”', '“It’s me —', 'I’m in trouble.”'], '#e5483b', 'voice sounds familiar…', { wave: true }),
  guess: callScreen('WHO IS IT?', ['“It’s me…”', 'He never says', 'which grandchild.'], '#1d6fdb', 'waits for her to guess…'),
  ai: callScreen('AI VOICE CLONE', ['from a short clip', 'copy a real voice'], '#7a4cd8', 'sounding right ≠ proof', { wave: 'copy' }),
  tell: callScreen('THREE THINGS', ['1  PANIC', '2  SECRECY', '3  MONEY NOW'], '#e5483b', 'they stop you checking'),
  act1: callScreen('DO THIS', ['HANG UP.', 'CALL THEIR', 'USUAL NUMBER'], '#1d6fdb', 'or ring family'),
  act2: callScreen('EVEN BETTER', ['AGREE A', 'SAFE WORD', 'TODAY'], '#1f9d63', 'before you need it'),
  cta: callScreen('GOTCHA', ['Wrong wig,', 'Slick.', 'Send this to your', 'family.'], '#7a4cd8', 'pick your safe word'),
};
const phoneBoard = new THREE.Group(); phoneBoard.position.set(0, 3.08, -2.4); scene.add(phoneBoard);
{
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.62, 2.62, 0.1), new THREE.MeshLambertMaterial({ color: 0x0f172a })); phoneBoard.add(back);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.54, 2.54), new THREE.MeshBasicMaterial({ map: CARD.call })); scr.position.z = 0.07; phoneBoard.add(scr); phoneBoard.userData.scr = scr;
}
// Name tags ("waits for her to guess a name")
const tags = [];
[['NICO?', '#ffd43b', -1.12, 4.5, -0.06], ['LEA?', '#ff9fb2', 1.12, 4.38, 0.07], ['SAM?', '#9be3c8', 0.18, 4.86, -0.02]].forEach(([txt, col, x, y, rot]) => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.4), new THREE.MeshBasicMaterial({ map: canvasTex(420, 190, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.strokeStyle = '#0f172a'; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12); sans(g, txt, w / 2, h / 2 + 4, 72, '#0f172a', 700, 'center'); }), transparent: true }));
  m.position.set(x, y, -1.4); m.rotation.z = rot; m.visible = false; scene.add(m); tags.push({ m, x, y, rot, i: tags.length });
});
// Held phone
const held = {
  call: canvasTex(360, 680, (g, w, h) => { g.fillStyle = '#0f172a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 34); g.fill(); g.fillStyle = '#e5483b'; g.beginPath(); g.roundRect(14, 14, w - 28, 96, 34); g.fill(); mono(g, 'INCOMING CALL', w / 2, 64, 28, '#fff', 700, 'center'); sans(g, '“GRANDMA?”', w / 2, 196, 44, '#0f172a', 700, 'center'); sans(g, '“I’m in trouble.”', w / 2, 280, 30, '#0f172a', 700, 'center'); sans(g, 'send money…', w / 2, 350, 28, '#e5483b', 700, 'center'); }),
  hang: canvasTex(360, 680, (g, w, h) => { g.fillStyle = '#0f172a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 34); g.fill(); g.fillStyle = '#1f9d63'; g.beginPath(); g.roundRect(14, 14, w - 28, 96, 34); g.fill(); mono(g, 'CALL ENDED', w / 2, 64, 28, '#fff', 700, 'center'); sans(g, 'HANG UP.', w / 2, 230, 46, '#0f172a', 700, 'center'); sans(g, '✓', w / 2, 340, 82, '#1f9d63', 700, 'center'); }),
  call2: canvasTex(360, 680, (g, w, h) => { g.fillStyle = '#0f172a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 34); g.fill(); g.fillStyle = '#1d6fdb'; g.beginPath(); g.roundRect(14, 14, w - 28, 96, 34); g.fill(); mono(g, 'USUAL NUMBER', w / 2, 64, 28, '#fff', 700, 'center'); sans(g, 'CALLING', w / 2, 200, 42, '#0f172a', 700, 'center'); sans(g, 'BACK', w / 2, 264, 48, '#0f172a', 700, 'center'); sans(g, '✓ real voice', w / 2, 400, 30, '#1f9d63', 700, 'center'); }),
  safe: canvasTex(360, 680, (g, w, h) => { g.fillStyle = '#0f172a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 34); g.fill(); g.fillStyle = '#1f9d63'; g.beginPath(); g.roundRect(14, 14, w - 28, 96, 34); g.fill(); mono(g, 'FAMILY SAFE WORD', w / 2, 64, 26, '#fff', 700, 'center'); sans(g, 'SAFE WORD:', w / 2, 200, 36, '#0f172a', 700, 'center'); sans(g, '________', w / 2, 280, 46, '#1d6fdb', 700, 'center'); sans(g, 'pick one today', w / 2, 400, 30, '#1f9d63', 700, 'center'); }),
};
const phone = new THREE.Group();
{
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.86, 0.06), new THREE.MeshLambertMaterial({ color: 0x0f172a })); phone.add(body);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.74), new THREE.MeshBasicMaterial({ map: held.call })); scr.position.z = 0.034; phone.add(scr); phone.userData.scr = scr; scene.add(phone);
}
// Slick's grey wig
const wig = new THREE.Group(); wig.visible = false; scene.add(wig);
{
  const grey = 0xd6cfe2, grey2 = 0xc2b9d4;
  const add = (geo, color, pos, scale) => { const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color })); m.position.set(...pos); if (scale) m.scale.set(...scale); m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0x2a2438 }))); wig.add(m); return m; };
  add(new THREE.SphereGeometry(1, 24, 16), grey, [0, 0.05, 0], [0.72, 0.5, 0.68]);
  add(new THREE.SphereGeometry(0.3, 16, 12), grey2, [0, 0.52, -0.08], [1, 0.9, 1]);
  for (const [x, y, z] of [[-0.56, 0.06, 0.2], [0.56, 0.06, 0.2], [-0.62, -0.12, -0.05], [0.62, -0.12, -0.05], [-0.34, 0.32, 0.32], [0.34, 0.32, 0.32], [0, 0.2, 0.5], [-0.18, 0.42, 0.1], [0.2, 0.44, 0.02]]) add(new THREE.SphereGeometry(0.17, 12, 10), grey2, [x, y, z]);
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

  if (idx === 0) { // hook: incoming call
    np.handR = [0.38, 2.95, 0.48]; np.lookX = 0.05; np.lookY = 0.02; np.headTurn = 0.05; np.tilt = 0.34; np.brow = 1.0; np.smile = -0.12; np.lidL = np.lidR = 0.1; np.lean = 0.02;
    sp.smile = -0.35; sp.brow = 1.25; sp.tilt = -0.3; sp.lookX = -0.45; sp.lookY = 0.03; sp.headTurn = -0.1; sp.handL = [-0.66, 3.02, 0.38]; sp.handR = [0.66, 3.02, 0.38]; sp.bendL = 0.5; sp.bendR = -0.5; sp.headTilt = 0.06 * Math.sin(t * 5); sp.lean = 0.05; sp.lidL = 0.35; sp.lidR = 0.3; sy = 0.03 * Math.abs(Math.sin(t * 3));
  } else if (idx === 1) { // chase 1: voice too rehearsed
    const reh = wt('02_chase', 'rehearsed');
    np.handR = [0.38, 2.95, 0.48]; np.lookX = t > reh - 0.3 ? 0.22 : 0.05; np.lookY = 0.02; np.headTurn = 0.08; np.tilt = t > reh - 0.3 ? 0.28 : 0.34; np.brow = t > reh - 0.3 ? 0.95 : 0.85; np.smile = t > reh - 0.3 ? 0.08 : -0.08; np.lidL = np.lidR = 0.12; np.lean = 0.02;
    sp.smile = t > reh - 0.2 ? 0.55 : -0.28; sp.brow = t > reh - 0.2 ? 0.8 : 1.2; sp.tilt = -0.22; sp.lookX = -0.45; sp.headTurn = -0.1; sp.handL = [-0.2, 2.5 + 0.04 * Math.sin(t * 5), 0.45]; sp.handR = [0.2, 2.5 - 0.04 * Math.sin(t * 5), 0.45]; sp.bendL = 0.45; sp.bendR = -0.45; sp.maskSlip = t > reh - 0.2 ? 0.08 : 0; sp.headTilt = 0.05 * Math.sin(t * 5); sp.lean = 0.04;
  } else if (idx === 2) { // long chase: guess name / AI voice copy
    const racing = wt('03_chase', 'racing'), listen = wt('03_chase', 'listen'), never = wt('03_chase', 'never'), guess = wt('03_chase', 'guess'), software = wt('03_chase', 'software'), sounding = wt('03_chase', 'sounding'), proof = wt('03_chase', 'proof');
    const alarm = t > software - 0.2; const firm = t > sounding - 0.2;
    if (t < listen - 0.15) { np.handR = [0.32, 2.42 + 0.03 * Math.sin(t * 6), 0.5]; np.tilt = 0.4; np.brow = 1.05; np.smile = -0.15; np.lookX = 0.05; np.lookY = -0.05; }
    else if (!firm) { np.handR = [lerp(0.38, 0.82, ease(seg(t, software, software + 0.4))), lerp(2.95, 2.55, ease(seg(t, software, software + 0.4))), 0.5]; np.tilt = t > never - 0.15 ? 0.36 : 0.24; np.brow = alarm ? 1.0 : (t > never - 0.15 ? 0.88 : 0.7); np.smile = alarm ? 0.05 : -0.05; np.lookX = alarm ? 0.4 : 0.06; np.lookY = 0.08; np.lidL = np.lidR = alarm ? 0.04 : 0.14; np.open = mouth * 0.95 + (alarm ? 0.14 : 0.02); }
    else { np.handR = [0.88, 2.56, 0.55]; np.tilt = 0.58; np.brow = 1.05; np.smile = 0.02; np.lookX = 0.32; np.lookY = 0.02; np.lidL = np.lidR = 0.2; }
    np.headTurn = 0.1; np.lean = 0.02;
    const sly = t > never - 0.15;
    sp.smile = sly ? 0.85 : (t > listen - 0.1 ? -0.2 : -0.3); sp.brow = sly ? 0.78 : 1.1; sp.tilt = sly ? 0.2 : -0.25; sp.lookX = -0.45; sp.headTurn = -0.1; sp.maskSlip = t > software ? 0.12 : 0.04; sp.lean = 0.04;
    if (t >= guess - 0.1 && t < software - 0.1) { sp.handL = [-0.25, 2.42 + 0.06 * Math.sin(t * 10), 0.48]; sp.handR = [0.25, 2.42 - 0.06 * Math.sin(t * 10), 0.48]; sp.bendL = 0.5; sp.bendR = -0.5; }
    else if (t >= software - 0.1 && t < sounding - 0.2) { sp.handL = [-0.28, 2.42 + 0.05 * Math.sin(t * 12), 0.48]; sp.handR = [0.28, 2.42 - 0.05 * Math.sin(t * 12), 0.48]; sp.bendL = 0.5; sp.bendR = -0.5; }
    else if (firm) { sp.handL = [-1.15, 2.6 + 0.04 * Math.sin(t * 4), 0.4]; sp.handR = [1.15, 2.6 - 0.04 * Math.sin(t * 4), 0.4]; sp.tilt = -0.2; sp.lean = 0.04 * Math.sin(t * 4); }
    else { sp.handL = [-1.1, 2.55, 0.35]; sp.handR = [1.1, 2.55, 0.35]; sp.bendL = 0.45; sp.bendR = -0.45; }
    sy = 0.03 * Math.abs(Math.sin(t * 4.2));
  } else if (idx === 3) { // tell
    const panic = wt('04_tell', 'panic'), secrecy = wt('04_tell', 'secrecy'), money = wt('04_tell', 'money');
    let hx = 0.85, hy = 2.6; if (t >= panic - 0.1) { hx = 0.9; hy = 2.66; } if (t >= secrecy - 0.1) { hx = 0.94; hy = 2.74; } if (t >= money - 0.1) { hx = 0.98; hy = 2.82; }
    np.handR = [hx, hy + 0.03 * Math.sin(t * 6), 0.55]; np.brow = 1.0; np.tilt = 0.55; np.smile = 0.0; np.lookX = 0.28; np.lookY = 0.03; np.lidL = np.lidR = 0.2; np.headTurn = 0.12; np.lean = 0.02;
    sp.smile = 0.15; sp.brow = 1.0; sp.tilt = -0.32; sp.lookX = -0.55; sp.headTurn = -0.1; sp.handL = [-1.1, 2.72, 0.35]; sp.handR = [1.1, 2.72, 0.35]; sp.lean = -0.04; sp.maskSlip = 0.18; sp.headTilt = 0.05 * Math.sin(t * 5);
  } else if (idx === 4) { // action
    const hang = wt('05_action', 'hang'), call = wt('05_action', 'call'), ring = wt('05_action', 'ring'), safe = wt('05_action', 'safe'), today = wt('05_action', 'today');
    if (t < call - 0.15) { np.handR = [0.55, 2.28, 0.55]; np.smile = 0.15; np.brow = 0.9; np.tilt = 0.45; np.lookX = 0.04; np.lookY = -0.18; }
    else if (t < ring - 0.1) { np.handR = [0.38, 2.95, 0.48]; np.smile = 0.38; np.brow = 0.5; np.tilt = 0.24; np.lookX = 0.05; np.lookY = 0.03; }
    else { np.handR = t > safe - 0.15 ? [0.92, 2.68 + 0.04 * Math.sin(t * 5), 0.52] : [0.86, 2.5, 0.5]; np.smile = t > safe - 0.15 ? 0.68 : 0.48; np.brow = 0.42; np.tilt = 0.2; np.lookX = safe && t < today + 0.2 ? -0.1 : 0.1; np.lookY = t > safe - 0.15 ? 0.06 : 0.02; }
    np.lidL = np.lidR = 0.24; np.headTurn = 0.08; np.open = mouth * 0.95 + (t > safe - 0.15 ? 0.08 : 0.02);
    sp.smile = -0.25; sp.brow = 0.9; sp.tilt = -0.38; sp.lookX = -0.5; sp.headTurn = 0.12; sp.handL = [-1.1, 2.05, 0.26]; sp.handR = [1.1, 2.05, 0.26]; sp.lean = -0.06; sp.maskSlip = 0.26; sp.headTilt = 0.07;
  } else { // cta: wrong wig
    const wrong = wt('06_cta', 'wrong'), send = wt('06_cta', 'send'), pick = wt('06_cta', 'pick');
    np.smile = 0.98; np.brow = 0.55; np.lidL = np.lidR = 0.3; np.open = mouth * 0.95 + 0.14; np.tilt = 0.22; np.lookX = 0.55; np.headTurn = 0.2;
    np.handR = t > send - 0.15 ? [1.05 + 0.12 * Math.sin(t * 6), 3.0 + 0.1 * Math.sin(t * 6 + 0.5), 0.4] : [0.98, 2.62 + 0.06 * Math.sin(t * 8), 0.5];
    ny = 0.025 * Math.abs(Math.sin(t * 3.6));
    sp.smile = 0.35; sp.brow = 1.05; sp.tilt = -0.22; sp.maskSlip = 0.5; sp.lookX = -0.45; sp.headTurn = -0.1; sp.squash = 0.06;
    sp.handL = [-1.34, 2.82 + 0.13 * Math.sin(t * 10), 0.35]; sp.handR = [1.34, 2.78 + 0.13 * Math.cos(t * 10), 0.35]; sp.bendL = 0.55; sp.bendR = -0.55;
    sy = t > wrong - 0.2 ? 0.08 * Math.abs(Math.sin((t - wrong + 0.2) * 7)) : 0;
  }
  const nB = Math.sin(t * 1.55 + 0.4) > 0.9965 ? 1 : 0; if (nB) { np.lidL = 1; np.lidR = 1; }
  const sB = Math.sin(t * 1.45 + 2.1) > 0.9965 ? 1 : 0; if (sB) { sp.lidL = 1; sp.lidR = 1; }
  if (nwalk != null) np.walk = nwalk; if (swalk != null) sp.walk = swalk;
  nora.position.set(nx, ny, nz); nora.rotation.y = nry; nora.pose({ t, ...np });
  slick.position.set(sx, sy, sz); slick.rotation.y = sry; slick.pose({ t, ...sp });
  return { nx, nz, sx, sz, sy };
}

function updateProps(t, idx, pos, frame) {
  // marquees visible on wide / two-shot
  const showM = frame === 'wide' || frame === 'two';
  marqueeN.visible = showM; marqueeS.visible = showM;
  // phone board
  let ctex = CARD.call;
  if (idx === 2) ctex = t >= wt('03_chase', 'software') - 0.15 ? CARD.ai : CARD.guess;
  else if (idx === 3) ctex = CARD.tell;
  else if (idx === 4) ctex = t >= wt('05_action', 'safe') - 0.15 ? CARD.act2 : CARD.act1;
  else if (idx === 5) ctex = CARD.cta;
  const cm = phoneBoard.userData.scr.material; if (cm.map !== ctex) { cm.map = ctex; cm.needsUpdate = true; }
  phoneBoard.position.y = 3.08 + 0.025 * Math.sin(t * 1.7); phoneBoard.rotation.z = 0.012 * Math.sin(t * 1.2);
  // name tags around "waits for her to guess a name"
  const n0 = wt('03_chase', 'never') - 0.1, n1 = wt('03_chase', 'person') + 0.3;
  tags.forEach(({ m, x, y, rot, i }) => {
    const ts = n0 + i * 0.35; const k = ease(seg(t, ts, ts + 0.35));
    const on = idx === 2 && t > ts && t < n1 + 0.3;
    m.visible = on;
    if (on) { m.position.set(x + 0.05 * Math.sin(t * 3 + i), y + 0.06 * Math.sin(t * 2.6 + i * 2), -1.4); m.rotation.z = rot + 0.06 * Math.sin(t * 2 + i); m.scale.setScalar(Math.max(0.001, k * (1 - 0.25 * ease(seg(t, n1, n1 + 0.3))))); }
  });
  // held phone
  const phoneOn = idx !== 5 && t > 0.2 && t < LINES[5].start - 0.2;
  let hk = 'call';
  if (idx === 4) { const hang = wt('05_action', 'hang'), call = wt('05_action', 'call'), safe = wt('05_action', 'safe'); hk = t >= safe - 0.2 ? 'safe' : (t >= call - 0.2 ? 'call2' : (t >= hang - 0.2 ? 'hang' : 'call')); }
  phone.visible = phoneOn;
  if (phoneOn) {
    const hz = held[hk], hm = phone.userData.scr.material; if (hm.map !== hz) { hm.map = hz; hm.needsUpdate = true; }
    phone.position.set(pos.nx + 0.66, 2.52 + 0.03 * Math.sin(t * 4), pos.nz + 0.64); phone.rotation.set(-0.06, 0.16, 0.1 + 0.03 * Math.sin(t * 2.4));
  }
  // grey wig on Slick in CTA
  const wigOn = idx === 5;
  wig.visible = wigOn;
  if (wigOn) {
    const wrong = wt('06_cta', 'wrong'); const k = ease(seg(t, wrong - 0.1, wrong + 0.45));
    wig.position.set(pos.sx + 0.04 + 0.34 * k, pos.sy + 3.44 - 0.1 * k, pos.sz + 0.02);
    wig.rotation.set(-0.1 - 0.25 * k, -0.2, 0.28 + 0.95 * k + 0.05 * Math.sin(t * 6) * k);
    wig.scale.setScalar(0.9);
  }
}

// ---------------------------------------------------------------------------
// Cameras (23 shots, 2.8-3.1 s)
// ---------------------------------------------------------------------------
function mkCam(px, py, pz, lx, ly, lz, fov = 34, push = 0.6) { return { p0: [px, py, pz], p1: [px, py - 0.05, pz - push], l0: [lx, ly, lz], l1: [lx, ly, lz], fov }; }
const TEMPLATES = [
  mkCam(-0.15, 2.95, 16.0, -0.15, 2.55, 0, 34, 0.9),
  mkCam(-1.05, 2.95, 7.4, -1.05, 2.8, 0.15, 34, 0.5),
  mkCam(1.05, 3.0, 7.3, 1.05, 2.8, -0.15, 34, 0.5),
  mkCam(0, 3.1, 8.7, 0, 3.15, -2.35, 34, 0.4),
  mkCam(-0.12, 2.95, 11.2, -0.12, 2.6, 0, 34, 0.6),
];
const ORDER = [[0, 1, 2], [0, 1, 2], [0, 3, 1, 2, 4, 3, 1], [3, 1, 2], [1, 3, 4, 2], [0, 2, 1]];
const SHOTS = [];
for (let i = 0; i < N; i++) {
  const [t0, t1] = BOUNDS[i], dur = t1 - t0; let n = Math.max(1, Math.ceil(dur / 3.1)); if (n > 1 && dur / n < 2.0) n--;
  for (let k = 0; k < n; k++) {
    const ti = ORDER[i][k % ORDER[i].length]; const cam = TEMPLATES[ti];
    const frame = ti === 0 ? 'wide' : (ti === 4 ? 'two' : (ti === 3 ? 'phone' : 'close'));
    SHOTS.push({ t0: t0 + dur * k / n, t1: t0 + dur * (k + 1) / n, frame, ...cam });
  }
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
  { k: 'S1E03 · COLD OPEN', t: '“Grandma, it’s me. I’m in trouble.”', s: 'Please send money… don’t tell Mum.' },
  { k: 'S1E03 · THE CALL', t: '“The voice sounds scared, familiar…”', s: '…and a little too rehearsed.' },
  { k: 'S1E03 · THE VOICE', t: '“He never says which grandchild he is.”', s: 'Software can copy a real voice from a short recording.' },
  { k: 'S1E03 · THE TELL', t: 'Panic. Secrecy. Money right now.', s: 'Three things that stop you from checking.' },
  { k: 'S1E03 · DO THIS', t: 'Hang up. Call their usual number.', s: 'Or ring family — and agree a safe word today.' },
  { k: 'S1E03 · GOTCHA · CTA', t: 'Wrong wig, Slick.', s: 'Send this to your family, and pick your safe word.' },
];
const STAMPS = ['DON’T TELL MUM', 'TOO REHEARSED', 'WHO IS IT?', 'PANIC + SECRECY + MONEY', 'CALL THE USUAL NUMBER', 'WRONG WIG, SLICK'];
let lastChapter = -1, lastCue = null, lastActiveWord = -1, lastStamp = '';
function updateUI(t, idx) {
  if (idx !== lastChapter) { lastChapter = idx; ui.kicker.textContent = CH[idx].k; ui.title.textContent = CH[idx].t; ui.sub.textContent = CH[idx].s; }
  let stamp = STAMPS[idx];
  if (idx === 2) stamp = t >= wt('03_chase', 'sounding') - 0.15 ? 'SOUNDING RIGHT ≠ PROOF' : 'WHO IS IT?';
  if (idx === 4) stamp = t >= wt('05_action', 'safe') - 0.15 ? 'PICK A SAFE WORD' : 'CALL THE USUAL NUMBER';
  if (stamp !== lastStamp) { lastStamp = stamp; ui.stamp.textContent = stamp; ui.stamp.style.display = 'block'; }
  let line = null; for (const L of LINES) if (t >= L.start - 0.12 && t <= L.end + 0.26) { line = L; break; }
  if (!line) { if (lastCue) { ui.captions.style.display = 'none'; lastCue = null; } return; }
  let cue = line.cues[0]; for (const c of line.cues) if (t >= c.start - 0.04) cue = c;
  if (t > line.cues[line.cues.length - 1].end + 0.3) { if (lastCue) { ui.captions.style.display = 'none'; lastCue = null; } return; }
  if (cue !== lastCue) {
    lastCue = cue; lastActiveWord = -1;
    const fs = Math.max(28, Math.min(44, Math.floor(860 / (cue.text.length * 0.56))));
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
  const idx = sceneIndexAt(t); const shot = shotAt(t);
  const pos = updateCast(t, idx, shot.frame === 'phone'); updateProps(t, idx, pos, shot.frame); updateCamera(t); renderer.render(scene, camera); updateUI(t, idx); window.__t = t;
}
update(0); window.READY = true; window.seek = update;
window.__timelines = window.__timelines || {};
window.__timelines['s1e03'] = { duration: () => DUR, pause() {}, play() {}, seek: (t) => update(t), totalTime: () => lastT, time: () => lastT, progress: () => lastT / DUR };
const onSeek = e => { if (e && e.detail && typeof e.detail.time === 'number') update(e.detail.time); };
window.addEventListener('hf-seek', onSeek); document.addEventListener('hf-seek', onSeek);
