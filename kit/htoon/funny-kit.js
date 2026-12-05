// =====================================================================================================
// FUNNY DAY KIT (Earn With AI)  ·  Horror Toon 2.5D drawing language, turned into a sunny comedy look.
// Same ink outlines, flat fills, depth layers and parallax camera, but daytime colours, bouncy music,
// comic bursts, stamps, counters and icons. Everything is a pure function of t; all randomness seeded.
//
//   daySky(c, x0, y0, x1, y1, o)        sunny sky: o.sun [x,y,r], o.clouds n, o.seed, o.top/o.bot, o.sunset
//   dayHills(c, x0, x1, base, amp, col, seed)   inked rolling hills with tiny trees
//   roundTree(c, x, base, h, col, seed)  cartoon tree (inked trunk + bumpy canopy)
//   dayGround(c, x0, x1, top, o)         grass, a sandy path (o.path), flowers
//   shopArt(c, x, base, w, h, o)         colourful shop front: o.wall, o.roof, o.awning, o.sign, o.door
//   towerArt(c, x, base, h, o)           an Eiffel-style iron tower (o.col, o.rust 0..1)
//   streetLamp(c, x, base, h)            daytime iron street lamp
//   cafeTableArt(c, x, base, col)        round café table + umbrella
//   deskArt(c, x, top, w)                office desk (top = desk top y)
//   paperStack(c, x, y, n)  moneyStack(c, x, y, s)  letterArt(c, x, y, s, rot)  newspaperArt(c, x, y, s, rot, head)
//   wallpaperRoom(c, x0, x1, win, o)     roomWallArt with a patterned wallpaper + skirting (o.pattern colour)
//   chandelierArt(c, x, y, t)
//   hatArt(c, hx, hy, o)                 hats drawn by toon(): o.hat = 'top' | 'bowler' | 'cap' | 'kepi' | 'beret' | 'straw' (o.hatCol, o.band)
// FX (2D, on top of the frame):
//   burst(c, x, y, p, txt, col, txtCol, px)   comic starburst word      stampFx(c, txt, x, y, p, col, sub)
//   speedLines(c, t, p, cx, cy)               radial speed lines          sparkles(c, t, x, y, r, n)
//   coinsFx(c, t, t0, x, y, n)                coins + bills fly out       confettiFx(c, t, t0, n)
//   iconPop(c, kind, x, y, s, p, t)           money|exclaim|question|heart|idea|sweat|cross|check|zzz|anger
//   nameCard(c, title, sub, x, y, p, col, acc) slide-in label            counterPill(c, from, to, x, y, p, fmt, col, px)
//   arrowFx(c, x1, y1, x2, y2, p, col)        self-drawing curved arrow   thought(c, x, y, p, fn)  bubble with a drawing
//   irisOut(c, p, x, y)                       cartoon iris close           dust(c, t, t0, x, y)   running dust puffs
//   flashFx(c, t, t0, d, a)                   short white flash (keep a <= 0.45)
// Sound: comedyBed(k, t0, t1, g) = a bouncy major-key bed (padBed with kick/hats/snare).
// =====================================================================================================
const DAY = { skyTop: '#4fb0ff', skyBot: '#d4f1ff', hill1: '#8fd16f', hill2: '#6dbb55', grass: '#6cc04a', grassDk: '#4e9a3c', path: '#ecd29c', pathDk: '#d6b77a',
  sun: '#ffe066', cloud: '#ffffff', iron: '#8b6b52', rust: '#c8612a', red: '#e8475f', yellow: '#ffd23f', green: '#5fc08a', blue: '#3e7fd8' };

function daySky(c, x0, y0, x1, y1, o = {}) {
  const top = o.sunset ? '#6a5ad8' : (o.top || DAY.skyTop), bot = o.sunset ? '#ffb48a' : (o.bot || DAY.skyBot);
  c.fillStyle = lg(c, 0, y0, 0, o.horizon || 900, [[0, top], [1, bot]]); c.fillRect(x0, y0, x1 - x0, y1 - y0);
  if (o.sun) { const [sx, sy, sr] = o.sun; glow(c, sx, sy, sr * 4, 'rgba(255,240,170,0.45)');
    c.save(); c.translate(sx, sy); c.strokeStyle = 'rgba(255,224,102,0.8)'; c.lineWidth = 8; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * sr * 1.3, Math.sin(a) * sr * 1.3); c.lineTo(Math.cos(a) * sr * 1.7, Math.sin(a) * sr * 1.7); c.stroke(); } c.restore();
    c.beginPath(); c.arc(sx, sy, sr, 0, TAU); inked(c, DAY.sun, 4); }
  const R = rng('dcl' + (o.seed || '')); for (let i = 0; i < (o.clouds == null ? 4 : o.clouds); i++) { const cx = x0 + R() * (x1 - x0), cy = y0 + 120 + R() * 380, s = 0.7 + R() * 0.8; cloudArt(c, cx, cy, s); }
}
function cloudArt(c, x, y, s = 1) {
  c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); [[-60, 10, 34], [-22, -14, 44], [26, -18, 40], [62, 8, 30], [0, 16, 40]].forEach(([a, b, r]) => { c.moveTo(a + r, b); c.arc(a, b, r, 0, TAU); });
  c.fillStyle = '#ffffff'; c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); c.fill(); c.fillStyle = 'rgba(140,170,220,0.25)'; c.fillRect(-94, 22, 188, 26); c.restore();
}
function dayHills(c, x0, x1, base, amp, col, seed) {
  hillsArt(c, x0, x1, base, amp, col, seed); const n = noise1(seed); c.beginPath(); for (let x = x0; x <= x1; x += 10) { const y = base - amp * (0.55 + 0.45 * n(x * 0.004)) - amp * 0.25 * n(x * 0.017 + 9); x === x0 ? c.moveTo(x, y) : c.lineTo(x, y); } c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
  const R = rng(seed + 't'); for (let i = 0; i < 10; i++) { const x = x0 + R() * (x1 - x0), y = base - amp * (0.55 + 0.45 * n(x * 0.004)) - amp * 0.25 * n(x * 0.017 + 9); c.beginPath(); c.arc(x, y - 10, 12 + R() * 8, 0, TAU); inked(c, R() > 0.5 ? '#4e9a3c' : '#3f8a32', 2.5); }
}
function roundTree(c, x, base, h = 260, col = '#4e9a3c', seed = 't') {
  const R = rng(seed); c.beginPath(); c.moveTo(x - 14, base); c.lineTo(x - 8, base - h * 0.55); c.lineTo(x + 8, base - h * 0.55); c.lineTo(x + 16, base); c.closePath(); inked(c, '#8a5a3a', 3.5);
  const r = h * 0.3; c.beginPath(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, rx = x + Math.cos(a) * r * 0.7, ry = base - h * 0.72 + Math.sin(a) * r * 0.55; c.moveTo(rx + r * 0.55, ry); c.arc(rx, ry, r * (0.5 + R() * 0.12), 0, TAU); }
  c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); c.fill(); c.beginPath(); c.arc(x - r * 0.25, base - h * 0.82, r * 0.35, 0, TAU); c.fillStyle = 'rgba(255,255,255,0.18)'; c.fill();
}
function dayGround(c, x0, x1, top, o = {}) {
  c.fillStyle = lg(c, 0, top, 0, top + 500, [[0, DAY.grass], [1, DAY.grassDk]]); c.fillRect(x0, top, x1 - x0, 1600); c.fillStyle = INK; c.fillRect(x0, top - 3, x1 - x0, 5);
  if (o.path !== false) { const pt = top + (o.pathY || 60), ph = o.pathH || 140; c.fillStyle = DAY.path; c.fillRect(x0, pt, x1 - x0, ph); c.fillStyle = DAY.pathDk; c.fillRect(x0, pt + ph - 14, x1 - x0, 14); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x0, pt, x1 - x0, ph);
    const R = rng('peb' + top); c.fillStyle = 'rgba(160,120,60,0.35)'; for (let i = 0; i < 90; i++) { c.beginPath(); c.ellipse(x0 + R() * (x1 - x0), pt + 10 + R() * (ph - 24), 3 + R() * 5, 2 + R() * 2, 0, 0, TAU); c.fill(); } }
  const R = rng('fl' + top); for (let i = 0; i < (x1 - x0) / 22; i++) { const x = x0 + R() * (x1 - x0), y = top + 8 + R() * 40; if (o.path !== false && y > top + (o.pathY || 60) - 4) continue; c.fillStyle = ['#ffffff', '#ffd23f', '#f28cb5', '#e8475f'][i % 4]; c.beginPath(); c.arc(x, y, 4, 0, TAU); c.fill(); }
  grassTufts(c, x0, x1, top - 6, '#3f8a32', 'dtuft' + top, (x1 - x0) / 26, 18);
}
function shopArt(c, x, base, w, h, o = {}) {
  c.beginPath(); c.rect(x, base - h, w, h); inked(c, o.wall || '#e58a6a', 4); c.fillStyle = 'rgba(0,0,0,0.1)'; c.fillRect(x + w * 0.75, base - h, w * 0.25, h);
  c.beginPath(); c.rect(x - 10, base - h - 26, w + 20, 30); inked(c, o.roof || '#5a3a4a', 4);
  for (let r = 0; r < 2; r++) for (let k = 0; k < 3; k++) { const wx = x + 18 + k * (w - 36) / 3, wy = base - h + 30 + r * 70; c.beginPath(); c.rect(wx, wy, (w - 36) / 3 - 14, 46); inked(c, '#bfe6ff', 3); c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(wx + 6, wy + 6, 8, 30); }
  if (o.sign) { const sw = Math.min(w - 20, textW(c, o.sign, TITLE_F(20)) + 30); c.beginPath(); c.rect(x + w / 2 - sw / 2, base - 190, sw, 36); inked(c, o.signCol || '#2e4e3f', 3); txt(c, o.sign, x + w / 2, base - 165, { f: TITLE_F(18), c: '#ffe7a0', a: 'center' }); }
  const aw = o.awning || '#e8475f'; for (let i = 0; i < 7; i++) { c.beginPath(); c.moveTo(x - 6 + i * (w + 12) / 7, base - 150); c.lineTo(x - 6 + (i + 1) * (w + 12) / 7, base - 150); c.lineTo(x - 6 + (i + 1) * (w + 12) / 7, base - 118); c.quadraticCurveTo(x - 6 + (i + 0.5) * (w + 12) / 7, base - 104, x - 6 + i * (w + 12) / 7, base - 118); c.closePath(); inked(c, i % 2 ? '#ffffff' : aw, 3); }
  if (o.door !== false) { c.beginPath(); c.rect(x + w * 0.4, base - 100, w * 0.2, 100); inked(c, '#5a3a2a', 3); }
  c.beginPath(); c.rect(x + 10, base - 96, w * 0.26, 60); inked(c, '#bfe6ff', 3); c.beginPath(); c.rect(x + w * 0.66, base - 96, w * 0.26, 60); inked(c, '#bfe6ff', 3);
}
function towerArt(c, x, base, h, o = {}) {
  const col = o.rust ? mixHex(o.col || DAY.iron, DAY.rust, o.rust) : (o.col || DAY.iron), s = h / 600;
  c.save(); c.translate(x, base); c.scale(s, s); c.lineJoin = 'round';
  const leg = (sd) => { c.beginPath(); c.moveTo(sd * 170, 0); c.quadraticCurveTo(sd * 90, -150, sd * 62, -230); c.lineTo(sd * 30, -230); c.quadraticCurveTo(sd * 70, -130, sd * 105, 0); c.closePath(); inked(c, col, 5); };
  leg(-1); leg(1);
  c.beginPath(); c.moveTo(-105, 0); c.quadraticCurveTo(0, -150, 105, 0); c.lineTo(80, 0); c.quadraticCurveTo(0, -110, -80, 0); c.closePath(); inked(c, col, 4);
  c.beginPath(); c.rect(-80, -250, 160, 26); inked(c, col, 5);
  c.beginPath(); c.moveTo(-60, -224); c.lineTo(-30, -390); c.lineTo(30, -390); c.lineTo(60, -224); c.closePath(); inked(c, col, 5);
  c.beginPath(); c.rect(-42, -402, 84, 18); inked(c, col, 4);
  c.beginPath(); c.moveTo(-26, -384); c.lineTo(-6, -575); c.lineTo(6, -575); c.lineTo(26, -384); c.closePath(); inked(c, col, 5);
  c.beginPath(); c.rect(-10, -590, 20, 18); inked(c, col, 3); c.beginPath(); c.moveTo(0, -590); c.lineTo(0, -630); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
  c.strokeStyle = 'rgba(30,20,20,0.45)'; c.lineWidth = 3; const X = (x0, y0, x1, y1, n) => { for (let i = 0; i < n; i++) { const u0 = i / n, u1 = (i + 1) / n; c.beginPath(); c.moveTo(lerp(x0[0], x1[0], u0), lerp(y0, y1, u0)); c.lineTo(lerp(x0[1], x1[1], u1), lerp(y0, y1, u1)); c.moveTo(lerp(x0[1], x1[1], u0), lerp(y0, y1, u0)); c.lineTo(lerp(x0[0], x1[0], u1), lerp(y0, y1, u1)); c.stroke(); } };
  X([-50, 50], -228, [-28, 28], -388, 5); X([-24, 24], -386, [-5, 5], -572, 7);
  if (o.rust > 0.3) { const R = rng('rustspots'); c.fillStyle = 'rgba(120,50,20,0.55)'; for (let i = 0; i < 26; i++) { const yy = -R() * 560, ww = 60 * (1 - (-yy) / 600) + 10; c.beginPath(); c.arc((R() - 0.5) * ww * 2, yy, 5 + R() * 6, 0, TAU); c.fill(); } }
  if (o.flag) { c.beginPath(); c.moveTo(0, -630); c.lineTo(46, -616); c.lineTo(0, -602); c.closePath(); inked(c, o.flag, 3); }
  c.restore();
}
function mixHex(a, b, k) { const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); }
function streetLamp(c, x, base, h = 300) { c.beginPath(); c.rect(x - 6, base - h, 12, h); inked(c, '#2e3a35', 3); c.beginPath(); c.moveTo(x - 22, base - h); c.lineTo(x + 22, base - h); c.lineTo(x + 14, base - h - 44); c.lineTo(x - 14, base - h - 44); c.closePath(); inked(c, '#fff3c8', 3); c.beginPath(); c.moveTo(x - 26, base - h - 44); c.lineTo(x, base - h - 66); c.lineTo(x + 26, base - h - 44); c.closePath(); inked(c, '#2e3a35', 3); c.beginPath(); c.rect(x - 18, base - 14, 36, 14); inked(c, '#2e3a35', 3); }
function cafeTableArt(c, x, base, col = '#e8475f') {
  c.beginPath(); c.moveTo(x, base); c.lineTo(x, base - 280); c.strokeStyle = INK; c.lineWidth = 6; c.stroke();
  c.beginPath(); c.moveTo(x - 130, base - 250); c.quadraticCurveTo(x, base - 340, x + 130, base - 250); c.closePath(); inked(c, col, 4); for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x, base - 300); c.lineTo(x + i * 52, base - 252); c.strokeStyle = 'rgba(0,0,0,0.2)'; c.lineWidth = 3; c.stroke(); }
  c.beginPath(); c.ellipse(x, base - 110, 80, 14, 0, 0, TAU); inked(c, '#f4efe4', 4); c.beginPath(); c.moveTo(x, base - 104); c.lineTo(x, base); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); c.beginPath(); c.ellipse(x, base, 34, 7, 0, 0, TAU); inked(c, '#2a2a33', 3);
  c.beginPath(); c.roundRect(x + 20, base - 138, 22, 24, 4); inked(c, '#ffffff', 3);
}
function deskArt(c, x, top, w = 360) { c.beginPath(); c.rect(x - w / 2, top, w, 22); inked(c, '#8a5a3a', 4); c.beginPath(); c.rect(x - w / 2 + 10, top + 22, 80, 170); inked(c, '#7a4a2e', 4); c.beginPath(); c.rect(x + w / 2 - 90, top + 22, 80, 170); inked(c, '#7a4a2e', 4); [0, 1, 2].forEach((i) => { c.beginPath(); c.arc(x + w / 2 - 50, top + 60 + i * 50, 5, 0, TAU); c.fillStyle = '#d8b040'; c.fill(); }); }
function paperStack(c, x, y, n = 6) { for (let i = 0; i < n; i++) { c.beginPath(); c.rect(x - 40 + (i % 2) * 3, y - i * 6, 80, 6); inked(c, '#fffdf4', 2); } }
function moneyStack(c, x, y, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); for (let i = 0; i < 5; i++) { c.beginPath(); c.roundRect(-46, -i * 12, 92, 14, 3); inked(c, i % 2 ? '#7fbf7a' : '#8fd08a', 3); } c.beginPath(); c.rect(-10, -60, 20, 64); inked(c, '#e9d7a5', 2.5); c.restore(); }
function letterArt(c, x, y, s = 1, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.beginPath(); c.rect(-40, -26, 80, 52); inked(c, '#fffdf4', 3); c.beginPath(); c.moveTo(-40, -26); c.lineTo(0, 6); c.lineTo(40, -26); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.beginPath(); c.arc(0, 6, 8, 0, TAU); c.fillStyle = '#e0283a'; c.fill(); c.restore(); }
function newspaperArt(c, x, y, s = 1, rot = 0, head = 'NEWS!', pic) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.beginPath(); c.rect(-150, -200, 300, 400); inked(c, '#f4efe4', 5);
  txt(c, 'LE JOURNAL', 0, -160, { f: TITLE_F(30), c: INK, a: 'center' }); c.fillStyle = INK; c.fillRect(-130, -146, 260, 4);
  txt(c, head, 0, -112, { f: TITLE_F(30), c: '#c0182a', a: 'center' }); c.beginPath(); c.rect(-120, -96, 240, 140); inked(c, '#cfe8f7', 3);
  if (pic) { c.save(); c.beginPath(); c.rect(-120, -96, 240, 140); c.clip(); pic(c); c.restore(); }
  c.fillStyle = '#9b958a'; for (let i = 0; i < 6; i++) { c.fillRect(-120, 62 + i * 20, 110, 7); c.fillRect(10, 62 + i * 20, i === 5 ? 60 : 110, 7); } c.restore();
}
function wallpaperRoom(c, x0, x1, win, o = {}) {
  roomWallArt(c, x0, x1, win, { wall: o.wall || '#b8414c', wainscot: o.wainscot || '#6b3a2a', floor: o.floor || '#a8693e', frames: o.frames, door: o.door });
  c.save(); c.beginPath(); c.rect(x0, -400, x1 - x0, 1156); c.rect(win.x - 14, win.y - 14, win.w + 28, win.h + 28); c.clip('evenodd'); c.fillStyle = o.pattern || 'rgba(255,210,150,0.22)';
  for (let y = -380; y < 740; y += 70) for (let x = x0 + ((y / 70) % 2) * 35; x < x1; x += 70) { c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x + 9, y); c.lineTo(x, y + 12); c.lineTo(x - 9, y); c.closePath(); c.fill(); } c.restore();
}
function chandelierArt(c, x, y, t) { c.beginPath(); c.moveTo(x, y - 200); c.lineTo(x, y - 30); c.strokeStyle = '#c9a13b'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.ellipse(x, y, 90, 18, 0, 0, TAU); inked(c, '#e2b33c', 3.5); for (let i = -3; i <= 3; i++) { const bx = x + i * 26, by = y - 14; glow(c, bx, by, 34, 'rgba(255,220,150,0.5)'); c.beginPath(); c.arc(bx, by, 7, 0, TAU); c.fillStyle = '#fff6da'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); } }
// hats: called by toon() just before the eyes (head centre hx, hy)
function hatArt(c, hx, hy, o) {
  const col = o.hatCol || '#1f1c33', k = o.hat;
  if (k === 'top') { c.beginPath(); c.ellipse(hx, hy - 40, 66, 13, -0.05, 0, TAU); inked(c, col, 4); c.beginPath(); c.rect(hx - 40, hy - 130, 80, 92); inked(c, col, 4); c.fillStyle = o.band || '#d8343f'; c.fillRect(hx - 40, hy - 62, 80, 16); c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(hx - 40, hy - 62, 80, 16); c.beginPath(); c.ellipse(hx, hy - 130, 40, 9, 0, 0, TAU); inked(c, col, 3.5); }
  else if (k === 'bowler') { c.beginPath(); c.ellipse(hx, hy - 38, 64, 12, -0.05, 0, TAU); inked(c, col, 4); c.beginPath(); c.moveTo(hx - 44, hy - 40); c.bezierCurveTo(hx - 44, hy - 110, hx + 44, hy - 110, hx + 44, hy - 40); c.closePath(); inked(c, col, 4); if (o.band) { c.fillStyle = o.band; c.fillRect(hx - 43, hy - 56, 86, 10); } }
  else if (k === 'cap') { c.beginPath(); c.moveTo(hx - 50, hy - 26); c.bezierCurveTo(hx - 46, hy - 86, hx + 48, hy - 92, hx + 52, hy - 30); c.closePath(); inked(c, col, 4); c.beginPath(); c.ellipse(hx + 52, hy - 30, 34, 9, 0.1, 0, TAU); inked(c, col, 3.5); }
  else if (k === 'kepi') { c.beginPath(); c.moveTo(hx - 44, hy - 30); c.lineTo(hx - 38, hy - 100); c.lineTo(hx + 44, hy - 104); c.lineTo(hx + 46, hy - 34); c.closePath(); inked(c, col, 4); c.fillStyle = o.band || '#d8343f'; c.fillRect(hx - 42, hy - 52, 88, 14); c.beginPath(); c.ellipse(hx + 40, hy - 30, 32, 8, 0.15, 0, TAU); inked(c, '#111', 3); }
  else if (k === 'beret') { c.beginPath(); c.ellipse(hx - 4, hy - 46, 60, 26, -0.2, 0, TAU); inked(c, col, 4); c.beginPath(); c.moveTo(hx - 6, hy - 72); c.lineTo(hx - 4, hy - 86); c.strokeStyle = INK; c.lineWidth = 5; c.stroke(); }
  else if (k === 'straw') { c.beginPath(); c.ellipse(hx, hy - 40, 74, 14, -0.05, 0, TAU); inked(c, col || '#e8c77a', 4); c.beginPath(); c.rect(hx - 40, hy - 82, 80, 42); inked(c, col || '#e8c77a', 4); c.fillStyle = o.band || '#3e5fa8'; c.fillRect(hx - 40, hy - 56, 80, 12); }
}

// ---------- FX ----------
function burst(c, x, y, p, s = 'WOW!', col = '#ffd23f', tc = '#e0283a', px = 64, rot = -0.1) {
  if (p <= 0) return; const k = ez.back(Math.min(1, p)); c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k);
  const w = textW(c, s, TITLE_F(px)); c.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = i % 2 ? 0.7 : 1; c.lineTo(Math.cos(a) * (w * 0.78) * r, Math.sin(a) * (px * 1.3) * r); } c.closePath(); inked(c, col, 6);
  txt(c, s, 0, px * 0.36, { f: TITLE_F(px), c: tc, a: 'center', st: INK, sw: 10 }); c.restore();
}
function stampFx(c, s, x, y, p, col = '#e0283a', sub = null, rot = -0.14) {
  if (p <= 0) return; const q = Math.min(1, p), sc = lerp(2.3, 1, 1 - Math.pow(1 - q, 3)); c.save(); c.translate(x, y); c.rotate(rot); c.scale(sc, sc); c.globalAlpha *= Math.min(1, q * 1.6);
  const w = Math.max(230, textW(c, s, TITLE_F(54)) + 50), h = sub ? 118 : 84; rr(c, -w / 2, -h / 2, w, h, 14); c.fillStyle = 'rgba(255,255,255,0.82)'; c.fill(); c.strokeStyle = col; c.lineWidth = 9; c.stroke();
  txt(c, s, 0, sub ? -2 : 20, { f: TITLE_F(54), c: col, a: 'center' }); if (sub) txt(c, sub, 0, 38, { f: TITLE_F(24), c: col, a: 'center' }); c.restore();
}
function speedLines(c, t, p, cx = W / 2, cy = 560, col = 'rgba(255,255,255,0.85)') {
  if (p <= 0) return; c.save(); c.globalAlpha *= Math.min(1, p); c.fillStyle = col; const fr = Math.floor(t * 14), R = rng('sl' + fr);
  for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + R() * 0.08, r0 = 330 + R() * 160, r1 = 1100, w = 0.012 + R() * 0.012; c.beginPath(); c.moveTo(cx + Math.cos(a - w) * r1, cy + Math.sin(a - w) * r1); c.lineTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a + w) * r1, cy + Math.sin(a + w) * r1); c.fill(); }
  c.restore();
}
function sparkles(c, t, x, y, r = 90, n = 7, col = '#fff3b0') { for (let i = 0; i < n; i++) { const a = i / n * TAU + t * 0.6, tw = Math.max(0, Math.sin(t * 6 + i * 2.1)); if (tw < 0.05) continue; const R = rng('sp' + i), rr2 = r * (0.7 + R() * 0.5); c.save(); star(c, x + Math.cos(a) * rr2, y + Math.sin(a) * rr2, 9 + 12 * tw, 3 + 4 * tw, 4); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); c.restore(); } }
function coinsFx(c, t, t0, x, y, n = 12) {
  const k = t - t0; if (k < 0 || k > 1.6) return; const R = rng('coins' + t0);
  for (let i = 0; i < n; i++) { const vx = (R() - 0.5) * 620, vy = -520 - R() * 420, px = x + vx * k, py = y + vy * k + 1300 * k * k / 2; c.save(); c.globalAlpha *= clamp((1.6 - k) / 0.4); c.translate(px, py); c.rotate(k * 8 + i);
    if (i % 2) { rr(c, -30, -16, 60, 32, 4); inked(c, '#8fd08a', 3); txt(c, '$', 0, 9, { f: TITLE_F(20), c: '#2e7d4a', a: 'center' }); } else { c.scale(Math.abs(Math.cos(k * 9 + i)) + 0.15, 1); c.beginPath(); c.arc(0, 0, 17, 0, TAU); inked(c, '#f2c230', 3); txt(c, '$', 0, 8, { f: TITLE_F(18), c: '#b5862a', a: 'center' }); }
    c.restore(); }
}
function confettiFx(c, t, t0, n = 70) {
  const k = t - t0; if (k < 0 || k > 3.5) return; const R = rng('conf' + t0), cols = ['#f2c230', '#e0283a', '#3e7fd8', '#5fc08a', '#f28cb5', '#ffffff'];
  for (let i = 0; i < n; i++) { const x = R() * W + Math.sin(k * 3 + i) * 26, sp = 280 + R() * 260, y = -40 + k * sp - R() * 340; if (y < -30 || y > H + 30) continue; c.save(); c.translate(x, y); c.rotate(k * 5 + i); c.scale(1, Math.cos(k * 8 + i)); c.fillStyle = cols[i % cols.length]; c.fillRect(-8, -4, 16, 8); c.restore(); }
}
function iconPop(c, kind, x, y, s = 1, p = 1, t = 0) {
  if (p <= 0) return; const q = Math.min(1, p), k = ez.back(q) * s; c.save(); c.translate(x, y + Math.sin(t * 4) * 4); c.scale(k, k);
  const bub = (col) => { c.beginPath(); c.arc(0, 0, 42, 0, TAU); inked(c, col, 5); }; const T2 = (s2, col = '#fff', px = 56) => txt(c, s2, 0, px * 0.36, { f: TITLE_F(px), c: col, a: 'center', st: INK, sw: 8 });
  if (kind === 'money') { bub('#5fc08a'); T2('$'); } else if (kind === 'exclaim') { bub('#e0283a'); T2('!'); } else if (kind === 'question') { bub('#3e7fd8'); T2('?'); }
  else if (kind === 'check') { bub('#5fc08a'); T2('✓', '#fff', 48); } else if (kind === 'cross') { bub('#e0283a'); T2('✕', '#fff', 46); }
  else if (kind === 'heart') { c.beginPath(); c.moveTo(0, 34); c.bezierCurveTo(-60, -6, -28, -54, 0, -20); c.bezierCurveTo(28, -54, 60, -6, 0, 34); inked(c, '#e8475f', 5); }
  else if (kind === 'idea') { c.beginPath(); c.arc(0, -10, 32, PI * 0.8, PI * 2.2); c.lineTo(14, 26); c.lineTo(-14, 26); c.closePath(); inked(c, '#ffe066', 5); c.beginPath(); c.rect(-15, 28, 30, 14); inked(c, '#9b958a', 3); c.strokeStyle = '#ffe066'; c.lineWidth = 6; for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i - 2) * 0.55; c.beginPath(); c.moveTo(Math.cos(a) * 46, -10 + Math.sin(a) * 46); c.lineTo(Math.cos(a) * 62, -10 + Math.sin(a) * 62); c.stroke(); } }
  else if (kind === 'sweat') { c.beginPath(); c.moveTo(0, -36); c.bezierCurveTo(26, 0, 24, 30, 0, 30); c.bezierCurveTo(-24, 30, -26, 0, 0, -36); inked(c, '#8fd3f5', 4); }
  else if (kind === 'anger') { c.strokeStyle = '#e0283a'; c.lineWidth = 9; for (let i = 0; i < 4; i++) { c.save(); c.rotate(i * PI / 2); c.beginPath(); c.moveTo(8, -26); c.quadraticCurveTo(9, -9, 26, -8); c.stroke(); c.restore(); } }
  else if (kind === 'zzz') { T2('Z', '#fff', 44); c.translate(30, -30); T2('z', '#fff', 30); }
  c.restore();
}
function nameCard(c, title, sub, x, y, p, col = '#1f1c33', acc = '#ffd23f') {
  if (p <= 0) return; const q = Math.min(1, p), k = ez.back(q); c.save(); c.translate(x - (1 - k) * 500, y); c.rotate(-0.03);
  const w = Math.max(textW(c, title, TITLE_F(34)), sub ? textW(c, sub, CAP_F(22)) : 0) + 60, h = sub ? 96 : 66; rr(c, -w / 2, -h / 2, w, h, 14); inked(c, col, 5); c.fillStyle = acc; c.fillRect(-w / 2 + 5, -h / 2 + 5, 10, h - 10);
  txt(c, title, 6, sub ? -4 : 12, { f: TITLE_F(34), c: '#fff', a: 'center' }); if (sub) txt(c, sub, 6, 30, { f: CAP_F(22), c: acc, a: 'center' }); c.restore();
}
function counterPill(c, from, to, x, y, p, fmt = (v) => Math.round(v).toLocaleString('en-US'), col = '#3e7fd8', px = 46) {
  if (p <= 0) return; const v = lerp(from, to, ez.out3(Math.min(1, p))), sc = ez.back(Math.min(1, p * 3)); c.save(); c.translate(x, y); c.scale(sc, sc);
  const s = fmt(v), w = textW(c, fmt(to), TITLE_F(px)) + 56, h = px * 1.5; rr(c, -w / 2, -h / 2, w, h, h / 2); inked(c, col, 5); txt(c, s, 0, px * 0.36, { f: TITLE_F(px), c: '#fff', a: 'center' }); c.restore();
}
function arrowFx(c, x1, y1, x2, y2, p, col = '#ffd23f', bend = 0.25) {
  if (p <= 0) return; const k = ez.out3(Math.min(1, p)), mx = (x1 + x2) / 2 - (y2 - y1) * bend, my = (y1 + y2) / 2 + (x2 - x1) * bend; const pt = (u) => [(1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2, (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * my + u * u * y2];
  c.beginPath(); for (let i = 0; i <= 30; i++) { const [x, y] = pt(i / 30 * k); i ? c.lineTo(x, y) : c.moveTo(x, y); } stroke2(c, col, 9);
  if (k > 0.95) { const [ax, ay] = pt(1), [bx, by] = pt(0.92), a = Math.atan2(ay - by, ax - bx); c.save(); c.translate(ax, ay); c.rotate(a); c.beginPath(); c.moveTo(14, 0); c.lineTo(-20, -18); c.lineTo(-20, 18); c.closePath(); inked(c, col, 4); c.restore(); }
}
function thought(c, x, y, p, fn) {
  if (p <= 0) return; const k = ez.back(Math.min(1, p)); c.save(); c.translate(x, y); c.scale(k, k);
  [[-110, 120, 12], [-80, 84, 19]].forEach(([a, b, r]) => { c.beginPath(); c.arc(a, b, r, 0, TAU); inked(c, '#fff', 4); }); c.beginPath(); c.ellipse(0, 0, 110, 86, 0, 0, TAU); inked(c, '#fff', 5); if (fn) fn(c); c.restore();
}
function irisOut(c, p, x = W / 2, y = 560) { if (p <= 0) return; const r = (1 - ez.out3(Math.min(1, p))) * 900; c.save(); c.fillStyle = '#0e0c14'; c.beginPath(); c.rect(0, 0, W, H); c.arc(x, y, Math.max(0, r), 0, TAU, true); c.fill('evenodd'); c.restore(); }
function dust(c, t, t0, x, y) { for (let i = 0; i < 6; i++) { const u = clamp((t - t0 - i * 0.07) / 0.5); if (u <= 0 || u >= 1) continue; c.save(); c.globalAlpha *= 0.7 * (1 - u); c.beginPath(); c.arc(x - i * 26 - u * 30, y - u * 30, 14 + u * 30, 0, TAU); inked(c, '#f0dcb4', 2.5); c.restore(); } }
function flashFx(c, t, t0, d = 0.16, a = 0.4) { const u = (t - t0) / d; if (u < 0 || u > 1) return; c.save(); c.fillStyle = `rgba(255,255,255,${a * (1 - u)})`; c.fillRect(0, 0, W, H); c.restore(); }
// a bouncy comedy bed: bright major chords, kick, hats, snare (bus 'music', ducked under the voice)
function comedyBed(k, t0, t1, g = 1) { padBed(k, t0, t1, { bpm: 118, gain: 0.9 * g, wave: 'triangle', cut: 2200, chords: [['C4', 'E4', 'G4'], ['A3', 'C4', 'E4'], ['F3', 'A3', 'C4'], ['G3', 'B3', 'D4']], hats: [t0, t1], kick: [t0, t1], snare: [t0, t1] });
  for (let tb = t0, i = 0; tb < t1 - 0.3; tb += 60 / 118, i++) if (i % 2 === 0) SND.pluck(k, tb + 0.25, ['E5', 'G5', 'C6', 'G5', 'A5', 'G5', 'E5', 'D5'][(i / 2) % 8], 0.2, 0.55 * g); }
