// Pig War kit (Tall Tale look): the pig cut-out, the island, sea, warships, tents, flagpoles, potato patch, headstone.
//   new Pig({ height })  .set({ mood: happy|chew|shock|smug|angel, phase, walk, look, flip, chew })  .face(cam)  .at()
//   island(E, { sunset })  -> { scene, sun, sea }      a round grass island in a blue sea, distant islands, trees
//   ship(scale) .update(t)  ·  tent(col)  ·  flagpole(kind) .update(t)  ·  potatoPatch() .eat(k)  ·  headstone()
import * as THREE from 'three';
import { INK, drawFlag } from './toon.js';
import { T, mat, canvasTex, sky, sunlight, clouds, hills, tree, fence } from './world.js';

const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };
const cyl = (r1, r2, h, m, x, y, z, parent, seg = 16) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); c.position.set(x, y, z); c.castShadow = c.receiveShadow = true; if (parent) parent.add(c); return c; };

// ---------- the pig (2D, 512 x 512, feet at y 480, facing right) ----------
export function drawPig(g, st = {}) {
  const S = { mood: 'happy', phase: 0, walk: 0, look: [0.3, 0], chew: 0, ...st };
  const PINK = '#F4A3B4', DARK = '#D97F95';
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  if (S.flip) { g.translate(512, 0); g.scale(-1, 1); }
  const bob = S.walk ? Math.abs(Math.sin(S.phase)) * -10 : (S.bob || 0);
  const angel = S.mood === 'angel';
  g.translate(0, bob);
  // wings (angel)
  if (angel) {
    const flap = Math.sin(S.phase * 1.3) * 0.25;
    g.save(); g.translate(230, 250); g.rotate(-0.5 + flap); g.fillStyle = '#FFFFFF'; g.strokeStyle = INK; g.lineWidth = 8;
    g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-40, -120, -150, -140, -170, -90); g.bezierCurveTo(-130, -80, -150, -50, -110, -40); g.bezierCurveTo(-120, -10, -80, 0, -60, 10); g.closePath(); g.fill(); g.stroke(); g.restore();
  }
  // legs
  g.strokeStyle = INK; g.lineWidth = 14;
  [[170, 0], [205, Math.PI], [330, Math.PI], [365, 0]].forEach(([x, ph], i) => {
    const a = S.walk ? Math.sin(S.phase + ph) * 22 : 0, lift = S.walk ? Math.max(0, -Math.cos(S.phase + ph)) * 16 : 0;
    g.strokeStyle = i % 2 ? DARK : PINK; g.lineWidth = 30; g.beginPath(); g.moveTo(x, 360); g.lineTo(x + a, 460 - lift); g.stroke();
    g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(x - 15, 360); g.lineTo(x + a - 15, 460 - lift); g.moveTo(x + 15, 360); g.lineTo(x + a + 15, 460 - lift); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.roundRect(x + a - 17, 452 - lift, 34, 26, 6); g.fill();
  });
  // tail (curly)
  g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.moveTo(100, 270); g.bezierCurveTo(60, 240, 50, 290, 80, 290); g.bezierCurveTo(100, 290, 90, 250, 60, 255); g.stroke();
  // body
  g.fillStyle = PINK; g.strokeStyle = INK; g.lineWidth = 10;
  g.beginPath(); g.ellipse(250, 300, 160, 105, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.beginPath(); g.ellipse(230, 250, 90, 30, -0.1, 0, 7); g.fill();
  // head
  const hx = 390, hy = 235 + (S.chew ? Math.sin(S.phase * 3) * 3 : 0);
  // ears
  g.fillStyle = DARK; [[-38, -1], [30, 1]].forEach(([dx, s]) => { g.beginPath(); g.moveTo(hx + dx - 24, hy - 70); g.lineTo(hx + dx + s * 10, hy - 140); g.lineTo(hx + dx + 30, hy - 66); g.closePath(); g.fill(); g.stroke(); });
  g.fillStyle = PINK; g.beginPath(); g.arc(hx, hy, 92, 0, 7); g.fill(); g.stroke();
  // snout
  g.fillStyle = '#F7B8C6'; g.beginPath(); g.ellipse(hx + 74, hy + 28, 38, 46, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INK; [-1, 1].forEach((s) => { g.beginPath(); g.ellipse(hx + 76, hy + 28 + s * 16, 7, 11, 0, 0, 7); g.fill(); });
  // eyes
  const m = S.mood, [lx, ly] = S.look;
  [[hx - 30, hy - 26], [hx + 26, hy - 32]].forEach(([ex, ey]) => {
    if (angel || m === 'chew' || m === 'blissful') { g.lineWidth = 8; g.strokeStyle = INK; g.beginPath(); g.arc(ex, ey + 6, 14, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); return; }
    const big = m === 'shock' ? 1.3 : 1;
    g.fillStyle = '#FFFFFF'; g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.ellipse(ex, ey, 20 * big, 24 * big, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.arc(ex + lx * 7, ey + ly * 7, m === 'shock' ? 7 : 10, 0, 7); g.fill();
    if (m === 'smug') { g.fillStyle = PINK; g.fillRect(ex - 24, ey - 30, 48, 28); g.lineWidth = 6; g.beginPath(); g.moveTo(ex - 22, ey - 2); g.lineTo(ex + 22, ey - 2); g.stroke(); }
  });
  // mouth
  g.strokeStyle = INK; g.lineWidth = 7;
  if (m === 'shock') { g.fillStyle = '#3A1A2A'; g.beginPath(); g.ellipse(hx + 30, hy + 70, 12, 16, 0, 0, 7); g.fill(); g.stroke(); }
  else if (m === 'chew') { const o = Math.abs(Math.sin(S.phase * 3)); g.fillStyle = '#3A1A2A'; g.beginPath(); g.ellipse(hx + 28, hy + 68, 16, 4 + o * 10, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#B07A48'; g.beginPath(); g.arc(hx + 44, hy + 70, 9, 0, 7); g.fill(); g.lineWidth = 4; g.stroke(); }
  else { g.beginPath(); g.moveTo(hx + 4, hy + 62); g.quadraticCurveTo(hx + 26, hy + 82, hx + 48, hy + 60); g.stroke(); }
  // blush
  g.fillStyle = 'rgba(230,90,120,0.35)'; g.beginPath(); g.ellipse(hx - 40, hy + 30, 18, 10, 0, 0, 7); g.fill();
  // halo
  if (angel) { g.strokeStyle = '#F2C230'; g.lineWidth = 14; g.beginPath(); g.ellipse(hx, hy - 150, 64, 18, 0, 0, 7); g.stroke(); g.strokeStyle = '#FFF2A8'; g.lineWidth = 5; g.stroke(); }
  g.restore();
}

let blobT = null;
function blobTex() {
  if (blobT) return blobT;
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, 'rgba(30,20,40,0.75)'); gr.addColorStop(0.6, 'rgba(30,20,40,0.25)'); gr.addColorStop(1, 'rgba(30,20,40,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); blobT = new THREE.CanvasTexture(c); return blobT;
}
/** a square camera-facing cut-out drawn by drawPig. height = metres of the 512 box */
export class Pig {
  constructor({ height = 1.15, res = 1.5 } = {}) {
    this.canvas = document.createElement('canvas'); this.canvas.width = this.canvas.height = 512 * res; this.res = res;
    this.g = this.canvas.getContext('2d');
    this.tex = new THREE.CanvasTexture(this.canvas); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    const geo = new THREE.PlaneGeometry(height, height); geo.translate(0, height / 2 - height * (32 / 512), 0);
    this.mat = new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, toneMapped: false });
    this.mesh = new THREE.Mesh(geo, this.mat); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.tex, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(height * 0.8, height * 0.3), new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, opacity: 0.5 }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.position.y = 0.01;
    this.group = new THREE.Group(); this.pivot = new THREE.Group(); this.pivot.add(this.mesh); this.group.add(this.pivot, this.blob);
    this.key = ''; this.set({});
  }
  set(st = {}) {
    const key = JSON.stringify(st, (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v));
    if (key === this.key) return this; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, this.canvas.width, this.canvas.height); g.scale(this.res, this.res); drawPig(g, st);
    this.tex.needsUpdate = true; return this;
  }
  face(cam) { const p = new THREE.Vector3(); this.group.getWorldPosition(p); this.pivot.rotation.y = Math.atan2(cam.position.x - p.x, cam.position.z - p.z) - this.group.rotation.y; return this; }
  at(x, y, z) { this.group.position.set(x, y, z); return this; }
}

// ---------- sea + island ----------
const waterTex = (col) => canvasTex('water' + col, 512, 512, (g, w, h) => {
  g.fillStyle = col; g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 4;
  for (let i = 0; i < 90; i++) { const x = rnd(i) * w, y = rnd(i * 3.1) * h, l = 20 + rnd(i * 7) * 40; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 6, x + l, y); g.stroke(); }
}, [40, 40]);
const sandTex = () => T.dirt('#E9CF94', [12, 12], false);

export function island(E, { sunset = false } = {}) {
  const scene = new THREE.Scene();
  sky(scene, sunset ? { top: '#5B4FA8', horizon: '#FF9E6E', ground: '#FF9E6E' } : { top: '#3D8EE0', horizon: '#CBEAF8', ground: '#CBEAF8' });
  const sun = sunlight(scene, E, sunset ? { col: '#FFB27A', i: 2.4, pos: [-14, 5, -16], sky: '#C9A6E0', ground: '#6A4A3A', hemi: 1.05, box: 16 } : { pos: [9, 13, 8], box: 16 });
  clouds(scene, [[-40, 26, -110, 16], [30, 34, -120, 20], [80, 22, -100, 13], [-8, 18, -80, 9]], sunset ? '#FFB8A0' : '#FFFFFF');
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), mat({ map: waterTex(sunset ? '#4A6FA8' : '#2F8FCB'), roughness: 0.35, color: '#FFFFFF' }));
  sea.rotation.x = -Math.PI / 2; sea.position.y = -0.12; sea.receiveShadow = true; scene.add(sea);
  const beach = new THREE.Mesh(new THREE.CircleGeometry(31, 64), mat({ map: sandTex() })); beach.rotation.x = -Math.PI / 2; beach.position.set(0, -0.06, 2); beach.receiveShadow = true; scene.add(beach);
  const grass = new THREE.Mesh(new THREE.CircleGeometry(28, 64), mat({ map: T.grass(sunset ? '#7DB55A' : '#6DBB4A', [14, 14]) })); grass.rotation.x = -Math.PI / 2; grass.position.set(0, 0, 2); grass.receiveShadow = true; scene.add(grass);
  hills(scene, { z: -120, col: sunset ? '#86B860' : '#79C25A' });
  [[-16, -12, 'round'], [17, -14, 'round'], [-22, -6, 'cypress'], [-20, -16, 'cypress'], [22, -6, 'cypress'], [9, -20, 'round'], [-9, -21, 'round'], [24, 4, 'cypress'], [-24, 6, 'cypress']].forEach(([x, z, k], i) => { const t = tree(1.2 + rnd(i) * 0.4, '#4E9A3C', k); t.position.set(x, 0, z); scene.add(t); });
  const fl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.05, 0), new THREE.MeshStandardMaterial({ roughness: 0.6 }), 900), m4 = new THREE.Matrix4();
  for (let i = 0; i < 900; i++) { const a = rnd(i) * 6.28, r = 6 + rnd(i * 3.3) * 20; m4.makeTranslation(Math.cos(a) * r, 0.08, Math.sin(a) * r + 2); fl.setMatrixAt(i, m4); fl.setColorAt(i, new THREE.Color(['#F2D23A', '#F29BB5', '#FFFFFF', '#B98ACF'][i % 4])); }
  scene.add(fl);
  sun.key.shadow.camera.far = 90; Object.assign(sun.key.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18 }); sun.key.shadow.camera.updateProjectionMatrix();
  return { scene, sun, sea, update: (t) => { sea.material.map.offset.set(t * 0.004, t * 0.01); } };
}

// ---------- warship (side-on 3 master, ~14 m long, bow toward +x) ----------
export function ship(s = 1) {
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
  const hullTex = canvasTex('hull', 512, 128, (c) => { c.fillStyle = '#26232E'; c.fillRect(0, 0, 512, 128); c.fillStyle = '#F2E6CF'; c.fillRect(0, 40, 512, 26); c.fillStyle = '#1A1820'; for (let i = 0; i < 14; i++) c.fillRect(24 + i * 34, 44, 16, 18); c.fillStyle = '#8A3A2A'; c.fillRect(0, 108, 512, 20); });
  const sh = new THREE.Shape(); sh.moveTo(-7, 2.2); sh.lineTo(7.6, 2.4); sh.quadraticCurveTo(6.8, 0.2, 5, 0); sh.lineTo(-6, 0); sh.quadraticCurveTo(-7, 0.6, -7, 2.2);
  const hg = new THREE.ExtrudeGeometry(sh, { depth: 3, bevelEnabled: true, bevelSize: 0.3, bevelThickness: 0.3, bevelSegments: 2 }); hg.translate(0, 0, -1.5);
  const uv = hg.attributes.uv, pos = hg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) + 7.5) / 15, pos.getY(i) / 2.6);
  const hull = new THREE.Mesh(hg, mat({ map: hullTex })); hull.castShadow = true; hull.position.y = -0.8; inner.add(hull);
  box(14, 0.15, 2.8, mat({ map: T.planks('#B88A5A', [4, 1]) }), 0.2, 1.5, 0, inner);
  const sailTex = canvasTex('sail', 128, 128, (c) => { c.fillStyle = '#F4EFE4'; c.fillRect(0, 0, 128, 128); c.strokeStyle = 'rgba(120,100,80,0.35)'; c.lineWidth = 3; for (let x = 16; x < 128; x += 22) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 128); c.stroke(); } });
  const sm = mat({ map: sailTex, side: THREE.DoubleSide });
  [[-3.6, 9], [0.6, 11], [4.4, 8.5]].forEach(([x, h]) => {
    cyl(0.14, 0.18, h, mat({ color: '#6E4E36' }), x, 1.5 + h / 2, 0, inner, 8);
    [[0.45, 2.6, 3.0], [0.75, 2.2, 2.4], [0.95, 1.6, 1.8]].forEach(([f, sh2, sw]) => { const sg = new THREE.PlaneGeometry(sw, sh2, 6, 2); const p = sg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.35 * Math.cos(p.getX(i) / sw * Math.PI)); const sl = new THREE.Mesh(sg, sm); sl.position.set(x, 1.5 + h * f - 0.3, 0.25); sl.castShadow = true; inner.add(sl); });
  });
  const ft = canvasTex('ukflag', 192, 128, (c) => drawFlag(c, 'uk', 192, 128, false));
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshBasicMaterial({ map: ft, side: THREE.DoubleSide })); flag.position.set(-7.2, 3.6, 0); flag.rotation.y = Math.PI / 2; inner.add(flag);
  cyl(0.06, 0.06, 2.6, mat({ color: '#6E4E36' }), -6.6, 2.8, 0, inner, 6);
  g.scale.setScalar(s);
  g.update = (t, ph = 0) => { inner.position.y = Math.sin(t * 1.3 + ph) * 0.12; inner.rotation.x = Math.sin(t * 0.9 + ph) * 0.03; inner.rotation.z = Math.sin(t * 1.1 + ph) * 0.02; };
  return g;
}

/** a bell tent (cone) with a dark door flap facing +z */
export function tent(col = '#F2EDE0') {
  const g = new THREE.Group();
  const c = cyl(0, 1.5, 2.4, mat({ color: col }), 0, 1.2, 0, g, 14);
  const door = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-0.42, 0, 1.43), new THREE.Vector3(0.42, 0, 1.43), new THREE.Vector3(0, 1.4, 0.55)]), new THREE.MeshBasicMaterial({ color: '#3A2A22', side: THREE.DoubleSide })); door.position.y = 0.01; g.add(door);
  cyl(0.03, 0.03, 0.5, mat({ color: '#6E4E36' }), 0, 2.55, 0, g, 6);
  return g;
}

/** a flagpole with a waving flag. .update(t) */
export function flagpole(kind = 'us', h = 6) {
  const g = new THREE.Group();
  cyl(0.06, 0.08, h, mat({ color: '#EDE6D6' }), 0, h / 2, 0, g, 8);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), mat({ color: '#E2B33C', metalness: 0.5, roughness: 0.3 })); ball.position.y = h + 0.1; g.add(ball);
  const ft = canvasTex('flag' + kind, 384, 256, (c) => drawFlag(c, kind, 384, 256, false));
  const fg = new THREE.PlaneGeometry(2.1, 1.4, 16, 4); fg.translate(1.05, 0, 0);
  const flag = new THREE.Mesh(fg, mat({ map: ft, side: THREE.DoubleSide, roughness: 0.9 })); flag.position.y = h - 0.75; flag.castShadow = true; g.add(flag);
  const base = fg.attributes.position.array.slice();
  g.flag = flag;
  g.update = (t) => { const p = fg.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3]; p.setZ(i, Math.sin(x * 2.4 - t * 6) * 0.18 * (x / 2.1)); p.setY(i, base[i * 3 + 1] + Math.sin(x * 1.7 - t * 4) * 0.05 * (x / 2.1)); } p.needsUpdate = true; fg.computeVertexNormals(); };
  return g;
}

/** rows of dirt with potato plants; .eat(k) hides the potatoes in front as k goes 0 → 1 */
export function potatoPatch(rows = 4, len = 5) {
  const g = new THREE.Group(), dirt = mat({ map: T.dirt('#8A5A36', [2, 0.5], false) }), leaf = mat({ color: '#4E9A3C' }), leaf2 = mat({ color: '#68B24A' }), spud = mat({ color: '#B88752', roughness: 0.9 });
  const spuds = [];
  for (let r = 0; r < rows; r++) {
    const z = r * 0.9; const b = box(len, 0.22, 0.55, dirt, 0, 0.11, z, g); b.scale.y = 1;
    for (let i = 0; i < 6; i++) {
      const x = -len / 2 + 0.45 + i * (len - 0.9) / 5;
      [[0, 0.38, 0, 0.22], [0.14, 0.32, 0.08, 0.16], [-0.12, 0.3, -0.06, 0.17]].forEach(([dx, y, dz, rr], k) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(rr, 1), k ? leaf2 : leaf); m.position.set(x + dx, y, z + dz); m.castShadow = true; g.add(m); });
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), spud); p.scale.set(1.3, 0.85, 1); p.position.set(x + 0.18, 0.24, z + 0.3); p.castShadow = true; g.add(p); spuds.push(p);
    }
  }
  g.eat = (k) => spuds.forEach((p, i) => (p.visible = rnd(i * 5.3) > k));
  return g;
}

/** a little cartoon headstone that says R.I.P. */
export function headstone(text = ['R.I.P.', 'THE PIG', '1859']) {
  const g = new THREE.Group();
  const t = canvasTex('stone' + text.join(), 256, 320, (c) => { c.fillStyle = '#A9A6B2'; c.fillRect(0, 0, 256, 320); c.fillStyle = '#3A3546'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '900 54px Inter'; c.fillText(text[0], 128, 120); c.font = '900 34px Inter'; c.fillText(text[1], 128, 186); c.font = '800 30px Inter'; c.fillText(text[2], 128, 236); });
  const sm = mat({ color: '#A9A6B2' });
  box(0.8, 0.8, 0.18, [sm, sm, sm, sm, mat({ map: t }), sm], 0, 0.4, 0, g);
  const top = cyl(0.4, 0.4, 0.18, sm, 0, 0.8, 0, g, 24); top.rotation.x = Math.PI / 2;
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 1), mat({ color: '#F29BB5' })); m.position.set(0.3, 0.1, 0.25); g.add(m);
  const m2 = m.clone(); m2.material = mat({ color: '#F2D23A' }); m2.position.set(-0.28, 0.1, 0.27); g.add(m2);
  return g;
}

export { fence };
