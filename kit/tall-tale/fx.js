// FX kit (Tall Tale look): life in the 3D world + 2D motion graphics + transitions. Copy to src/core/fx.js.
// 3D (build once, call .update(t) every frame of a shot that shows them):
//   birds(scene, { n, center:[x,y,z], r, h })      a flock of flapping cartoon birds circling in the sky
//   walkers(scene, paths, looks)                     background extras that really walk: paths = [[x0,z0, x1,z1, speed, phase, y]]
//   motes(scene, { box:[x,y,z,w,h,d], n, col })     glowing dust specks drifting (interiors, sun shafts)
//   sunShaft(scene, from:[x,y,z], to:[x,y,z], r)    a soft additive light beam (window light)
//   confetti3D(scene, { n, area })                   paper confetti falling through 3D space (.update(t, t0))
// helpers: alive(t, seed) -> { blink, bob, sway } for idle acting · gest(t, base:[sh,el], amp, f) wobbling arm
//          shake(t, t0, amp, dur) -> THREE.Vector3 camera offset (impact shake)
// 2D on the composed frame (ctx = the 1080x1920 canvas, p = 0..1 progress):
//   whipIn(ctx, lt, dir)            smear-in transition for the first 0.16 s of a shot (motion blur + offset)
//   flash(ctx, t, t0, dur, col)     quick colour flash on an impact
//   speedLines(ctx, t, p, cx, cy)   radial comic speed lines (punch-ins, shocks)
//   burst(ctx, x, y, p, txt, col)   comic starburst with a word (WOW! / HA!)
//   confetti(ctx, t, t0)            2D confetti rain
//   coins(ctx, t, t0, x, y, n)      coins / bills flying out of a point
//   sparkles(ctx, t, x, y, r, n)    twinkling stars around a point
//   arrow(ctx, x1, y1, x2, y2, p, col)  hand-drawn curved arrow that draws itself
//   icon(ctx, kind, x, y, s, p, t)  pop-in icons: money | question | exclaim | heart | idea | anger | zzz | sweat | check | cross
//   card(ctx, title, sub, x, y, p, col)  slide-in title card (names, places, dates)
//   counter(ctx, from, to, x, y, p, fmt, col)  number rolling up in a pill
//   iris(ctx, p, x, y)              classic cartoon iris-out (p 0 open → 1 closed)
//   lightLeak(ctx, t, a)            warm moving light leak for flashbacks / dreamy beats
import * as THREE from 'three';
import { Toon } from './toon.js';

const INK = '#1F1C33';
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const eob = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const eo = (t) => 1 - Math.pow(1 - t, 3);
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ───────────── idle acting ─────────────
export const alive = (t, seed = 0) => ({ blink: ((t + seed * 1.37) % 3.1) < 0.11 ? 1 : 0, bob: Math.sin(t * 2.6 + seed) * 2.5, sway: Math.sin(t * 1.3 + seed) * 1.5 });
export const gest = (t, base, amp = 12, f = 5, seed = 0) => [base[0] + Math.sin(t * f + seed) * amp, base[1] + Math.sin(t * f * 0.7 + seed + 1) * amp * 0.8];
export function shake(t, t0, amp = 0.06, dur = 0.35) {
  const k = (t - t0) / dur; if (k < 0 || k > 1) return new THREE.Vector3();
  const a = amp * (1 - k) * (1 - k);
  return new THREE.Vector3(Math.sin(t * 91) * a, Math.sin(t * 77 + 1) * a, 0);
}

// ───────────── 3D life ─────────────
function birdTex() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d');
  g.strokeStyle = '#2A2638'; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(8, 22); g.quadraticCurveTo(36, 4, 64, 34); g.quadraticCurveTo(92, 4, 120, 22); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function birds(scene, { n = 7, center = [0, 14, -20], r = 10, h = 2, s = 0.9 } = {}) {
  const tex = birdTex(); const list = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false }));
    m.scale.set(s, s * 0.5, 1); scene.add(m); list.push(m);
  }
  return { list, update(t) { list.forEach((m, i) => {
    const a = t * (0.25 + rnd(i) * 0.12) + i * 0.9, rr = r * (0.6 + rnd(i + 3) * 0.5);
    m.position.set(center[0] + Math.cos(a) * rr, center[1] + Math.sin(t * 0.8 + i) * h * 0.4 + rnd(i + 7) * h, center[2] + Math.sin(a) * rr * 0.6);
    const flap = 0.35 + 0.65 * Math.abs(Math.sin(t * (9 + rnd(i) * 4) + i)); m.scale.set(s, s * 0.5 * flap, 1);
  }); } };
}
export function walkers(scene, paths, looks) {
  const ppl = paths.map((p, i) => { const w = new Toon(looks[i % looks.length], { height: 1.7, res: 0.6 }); scene.add(w.group); return { w, p }; });
  return { people: ppl.map((x) => x.w), update(t, cam) { ppl.forEach(({ w, p }, i) => {
    const [x0, z0, x1, z1, sp = 0.08, ph = 0] = p; const k = ((t * sp + ph) % 2 + 2) % 2, f = k < 1 ? k : 2 - k;
    w.at(x0 + (x1 - x0) * f, p[6] || 0, z0 + (z1 - z0) * f);
    w.set({ legs: 'walk', phase: t * 7 + i, mood: ['happy', 'neutral', 'proud', 'happy'][i % 4], armL: [14, 8], armR: [14, 8], flip: (k < 1) === (x1 < x0) });
    if (cam) w.face(cam);
  }); } };
}
export function motes(scene, { box = [0, 2, -2, 6, 3, 5], n = 160, col = '#FFE8B0', size = 0.035 } = {}) {
  const geo = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.Points(geo, new THREE.PointsMaterial({ color: col, size, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  scene.add(m);
  return { mesh: m, update(t) { const [x, y, z, w, h, d] = box; for (let i = 0; i < n; i++) {
    pos[i * 3] = x + (rnd(i) - 0.5) * w + Math.sin(t * 0.3 + i) * 0.15;
    pos[i * 3 + 1] = y + (((rnd(i + 11) + t * 0.03 * (0.5 + rnd(i + 5))) % 1) - 0.5) * h;
    pos[i * 3 + 2] = z + (rnd(i + 23) - 0.5) * d + Math.cos(t * 0.25 + i) * 0.15;
  } geo.attributes.position.needsUpdate = true; } };
}
export function sunShaft(scene, from, to, r = 1.2, col = '#FFE6B0', op = 0.16) {
  const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), len = a.distanceTo(b);
  const geo = new THREE.CylinderGeometry(r * 0.7, r, len, 24, 1, true); geo.translate(0, -len / 2, 0);
  const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
    uniforms: { c: { value: new THREE.Color(col) }, o: { value: op } },
    vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 c; uniform float o; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float edge = pow(abs(dot(vN, vV)), 1.5); float fade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.6, vUv.y); gl_FragColor = vec4(c * edge * fade * o, 1.0); }' });
  const m = new THREE.Mesh(geo, mat); m.position.copy(a); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), b.clone().sub(a).normalize()); scene.add(m); return m;
}
export function confetti3D(scene, { n = 220, area = [0, 3, 0, 5, 4] } = {}) {
  const geo = new THREE.PlaneGeometry(0.06, 0.035); const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), n);
  const cols = ['#F2C230', '#D8343F', '#3E5FA8', '#5FC08A', '#F28CB5', '#FFFFFF']; for (let i = 0; i < n; i++) m.setColorAt(i, new THREE.Color(cols[i % cols.length]));
  m.visible = false; scene.add(m); const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  return { mesh: m, update(t, t0) { const k = t - t0; m.visible = k > 0 && k < 4; if (!m.visible) return; const [x, y, z, w, d] = area;
    for (let i = 0; i < n; i++) { v.set(x + (rnd(i) - 0.5) * w + Math.sin(k * 3 + i) * 0.2, y + rnd(i + 3) * 1.5 - k * (0.8 + rnd(i + 9) * 0.6), z + (rnd(i + 17) - 0.5) * d); e.set(k * 6 + i, k * 4 + i * 2, k * 5); q.setFromEuler(e); M.compose(v, q, one); m.setMatrixAt(i, M); }
    m.instanceMatrix.needsUpdate = true; } };
}

// ───────────── 2D motion graphics ─────────────
export function whipIn(ctx, lt, dir = 1, len = 0.16) {
  if (lt >= len) return; const k = 1 - eo(lt / len);
  const c = ctx.canvas; ctx.save(); ctx.globalAlpha = 0.65; ctx.filter = `blur(${Math.round(26 * k)}px)`;
  ctx.drawImage(c, dir * 140 * k, 0); ctx.drawImage(c, -dir * 70 * k, 0); ctx.restore();
}
export function flash(ctx, t, t0, dur = 0.22, col = '255,255,255', max = 0.8) {
  const k = (t - t0) / dur; if (k < 0 || k > 1) return; ctx.save(); ctx.fillStyle = `rgba(${col},${max * (1 - k)})`; ctx.fillRect(0, 0, 1080, 1920); ctx.restore();
}
export function speedLines(ctx, t, p, cx = 540, cy = 860, col = 'rgba(255,255,255,0.85)') {
  if (p <= 0) return; ctx.save(); ctx.globalAlpha = clamp(p) ; ctx.fillStyle = col;
  for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2 + rnd(i + Math.floor(t * 14)) * 0.08, r0 = 520 + rnd(i * 3 + Math.floor(t * 14)) * 260, r1 = 1500, w = 0.012 + rnd(i) * 0.012;
    ctx.beginPath(); ctx.moveTo(cx + Math.cos(a - w) * r1, cy + Math.sin(a - w) * r1); ctx.lineTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); ctx.lineTo(cx + Math.cos(a + w) * r1, cy + Math.sin(a + w) * r1); ctx.fill(); }
  ctx.restore();
}
export function burst(ctx, x, y, p, txt = 'WOW!', col = '#FFD43B', txtCol = '#D8343F', size = 120, rot = -0.12) {
  if (p <= 0) return; const s = eob(clamp(p)); ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(txt).width;
  ctx.beginPath(); for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, r = i % 2 ? 0.72 : 1.0; ctx.lineTo(Math.cos(a) * (w * 0.75) * r, Math.sin(a) * (size * 1.25) * r); } ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 18; ctx.strokeStyle = INK; ctx.strokeText(txt, 0, 6); ctx.fillStyle = txtCol; ctx.fillText(txt, 0, 6);
  ctx.restore();
}
export function confetti(ctx, t, t0, n = 90) {
  const k = t - t0; if (k < 0 || k > 3.5) return; const cols = ['#F2C230', '#D8343F', '#3E5FA8', '#5FC08A', '#F28CB5', '#FFFFFF'];
  ctx.save(); for (let i = 0; i < n; i++) { const x = rnd(i) * 1080 + Math.sin(k * 3 + i) * 40, y = -60 + k * (420 + rnd(i + 4) * 380) - rnd(i + 8) * 500; if (y < -40 || y > 1980) continue;
    ctx.save(); ctx.translate(x, y); ctx.rotate(k * 5 + i); ctx.scale(1, Math.cos(k * 8 + i)); ctx.fillStyle = cols[i % cols.length]; ctx.fillRect(-11, -6, 22, 12); ctx.restore(); }
  ctx.restore();
}
function drawBill(ctx, x, y, a, s = 1) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.fillStyle = '#8FD08A'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-46, -24, 92, 48, 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2E7D4A'; ctx.font = '900 30px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 2); ctx.restore(); }
function drawCoin(ctx, x, y, a, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s * Math.abs(Math.cos(a)) + 0.15, s); ctx.fillStyle = '#F2C230'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, 26, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#B5862A'; ctx.font = '900 30px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', 0, 2); ctx.restore(); }
export function coins(ctx, t, t0, x, y, n = 14, spread = 1) {
  const k = t - t0; if (k < 0 || k > 1.8) return; ctx.save();
  for (let i = 0; i < n; i++) { const vx = (rnd(i) - 0.5) * 900 * spread, vy = -700 - rnd(i + 2) * 600, g = 1700; const px = x + vx * k, py = y + vy * k + g * k * k / 2; if (py > 2000) continue;
    ctx.globalAlpha = clamp((1.8 - k) / 0.4); (i % 2 ? drawBill : drawCoin)(ctx, px, py, k * 8 + i, 1); }
  ctx.restore();
}
export function sparkles(ctx, t, x, y, r = 140, n = 8, col = '#FFF3B0') {
  ctx.save(); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + t * 0.6, rr = r * (0.7 + rnd(i) * 0.5), tw = Math.max(0, Math.sin(t * 6 + i * 2.1)); if (tw <= 0.05) continue;
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr, s = 14 + 18 * tw; ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); for (let j = 0; j < 8; j++) { const aa = j / 8 * Math.PI * 2, q = j % 2 ? s * 0.32 : s; ctx.lineTo(px + Math.cos(aa) * q, py + Math.sin(aa) * q); } ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
export function arrow(ctx, x1, y1, x2, y2, p, col = '#FFFFFF', bend = 0.25, w = 14) {
  if (p <= 0) return; const mx = (x1 + x2) / 2 - (y2 - y1) * bend, my = (y1 + y2) / 2 + (x2 - x1) * bend; const k = eo(clamp(p));
  const pt = (u) => [(1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2, (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * my + u * u * y2];
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const [lw, c] of [[w + 10, INK], [w, col]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); for (let i = 0; i <= 30; i++) { const [x, y] = pt(i / 30 * k); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
  if (k > 0.95) { const [ax, ay] = pt(1), [bx, by] = pt(0.92), a = Math.atan2(ay - by, ax - bx); ctx.translate(ax, ay); ctx.rotate(a);
    ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-30, -28); ctx.lineTo(-30, 28); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  ctx.restore();
}
export function icon(ctx, kind, x, y, s = 1, p = 1, t = 0) {
  if (p <= 0) return; const sc = eob(clamp(p)) * s; ctx.save(); ctx.translate(x, y + Math.sin(t * 4) * 6); ctx.scale(sc, sc); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const bubble = (col) => { ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 62, 0, 7); ctx.fill(); ctx.stroke(); };
  const txt = (s2, col = '#FFFFFF', sz = 84) => { ctx.font = `900 ${sz}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.strokeText(s2, 0, 6); ctx.fillStyle = col; ctx.fillText(s2, 0, 6); };
  if (kind === 'money') { bubble('#5FC08A'); txt('$'); }
  else if (kind === 'question') { bubble('#3E5FA8'); txt('?'); }
  else if (kind === 'exclaim') { bubble('#D8343F'); txt('!'); }
  else if (kind === 'check') { bubble('#5FC08A'); txt('✓', '#FFFFFF', 76); }
  else if (kind === 'cross') { bubble('#D8343F'); txt('✕', '#FFFFFF', 70); }
  else if (kind === 'heart') { ctx.fillStyle = '#E8475F'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(0, 50); ctx.bezierCurveTo(-90, -10, -40, -80, 0, -30); ctx.bezierCurveTo(40, -80, 90, -10, 0, 50); ctx.fill(); ctx.stroke(); }
  else if (kind === 'idea') { ctx.fillStyle = '#FFE066'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, -14, 48, Math.PI * 0.8, Math.PI * 2.2); ctx.lineTo(20, 40); ctx.lineTo(-20, 40); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#9B958A'; ctx.fillRect(-22, 44, 44, 20); ctx.strokeRect(-22, 44, 44, 20);
    ctx.strokeStyle = '#FFE066'; ctx.lineWidth = 8; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.55; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 70, -14 + Math.sin(a) * 70); ctx.lineTo(Math.cos(a) * 95, -14 + Math.sin(a) * 95); ctx.stroke(); } }
  else if (kind === 'anger') { ctx.strokeStyle = '#D8343F'; ctx.lineWidth = 14; for (let i = 0; i < 4; i++) { ctx.save(); ctx.rotate(i * Math.PI / 2); ctx.beginPath(); ctx.moveTo(12, -40); ctx.quadraticCurveTo(14, -14, 40, -12); ctx.stroke(); ctx.restore(); } }
  else if (kind === 'sweat') { ctx.fillStyle = '#8FD3F5'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, -55); ctx.bezierCurveTo(40, 0, 36, 45, 0, 45); ctx.bezierCurveTo(-36, 45, -40, 0, 0, -55); ctx.fill(); ctx.stroke(); }
  else if (kind === 'zzz') { txt('Z', '#FFFFFF', 70); ctx.translate(46, -46); txt('z', '#FFFFFF', 50); }
  ctx.restore();
}
export function card(ctx, title, sub, x, y, p, col = '#1F1C33', acc = '#F2C230') {
  if (p <= 0) return; const k = eob(clamp(p)); ctx.save(); ctx.translate(x + (1 - k) * -700, y); ctx.rotate(-0.03);
  ctx.font = '900 64px Inter'; const w = Math.max(ctx.measureText(title).width, sub ? (ctx.font = '800 38px Inter', ctx.measureText(sub).width) : 0) + 90, h = sub ? 170 : 120;
  ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 20); ctx.fill(); ctx.stroke();
  ctx.fillStyle = acc; ctx.fillRect(-w / 2 + 4, -h / 2 + 4, 16, h - 8);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFFFFF'; ctx.font = '900 64px Inter'; ctx.fillText(title, 8, sub ? -26 : 4);
  if (sub) { ctx.font = '800 38px Inter'; ctx.fillStyle = acc; ctx.fillText(sub, 8, 44); }
  ctx.restore();
}
export function counter(ctx, from, to, x, y, p, fmt = (v) => Math.round(v).toLocaleString('en-US'), col = '#3E5FA8', size = 92) {
  if (p <= 0) return; const v = from + (to - from) * eo(clamp(p)); const s = eob(clamp(p * 3));
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.font = `900 ${size}px Inter`; const txt = fmt(v); const w = ctx.measureText(fmt(to)).width + 80, h = size * 1.5;
  ctx.fillStyle = col; ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 6); ctx.restore();
}
export function iris(ctx, p, x = 540, y = 820) {
  if (p <= 0) return; const r = (1 - eo(clamp(p))) * 1400; ctx.save(); ctx.fillStyle = '#0E0C14'; ctx.beginPath(); ctx.rect(0, 0, 1080, 1920); ctx.arc(x, y, Math.max(0, r), 0, Math.PI * 2, true); ctx.fill('evenodd');
  ctx.strokeStyle = INK; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, 7); ctx.stroke(); ctx.restore();
}
export function lightLeak(ctx, t, a = 0.35) {
  ctx.save(); ctx.globalCompositeOperation = 'screen'; const x = 540 + Math.sin(t * 0.7) * 500, y = 400 + Math.cos(t * 0.5) * 300;
  const g = ctx.createRadialGradient(x, y, 0, x, y, 900); g.addColorStop(0, `rgba(255,190,120,${a})`); g.addColorStop(1, 'rgba(255,190,120,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920); ctx.restore();
}
