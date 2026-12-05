// Paris kit (Tall Tale look): a cartoon Eiffel Tower, a Paris plaza (Champ de Mars), a Paris street, 2D overlay helpers.
//   eiffelTower(h)       -> Group  (.rust(k) tints it orange-brown, 0..1)   ~h metres tall, base ~0.42 h wide
//   parisPlaza(E, opts)  -> { scene, sun, tower }      lawn + paths + trees + the tower at z -38 (sunset: true)
//   parisStreet(E)       -> mainStreet with Paris shops (HOTEL DE CRILLON first on the right) + the tower at the end
//   pill(ctx, txt, x, y, p, col) · stamp(ctx, txt, x, y, p, col, sub)   2D overlays (p = 0..1 pop-in)
import * as THREE from 'three';
import { T, mat, canvasTex, sky, sunlight, clouds, hills, tree, mainStreet, lamp } from './world.js';

const box = (w, h, d, m, x = 0, y = 0, z = 0, parent) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = b.receiveShadow = true; if (parent) parent.add(b); return b; };

const latticeTex = () => canvasTex('lattice', 256, 256, (g, w, h) => {
  g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#5E5E5E'; g.lineWidth = 7;
  g.strokeRect(0, 0, w, h);
  g.beginPath(); g.moveTo(0, 0); g.lineTo(w, h); g.moveTo(w, 0); g.lineTo(0, h); g.stroke();
  g.lineWidth = 4; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
}, [1, 1]);

/** a frustum with 4 sides (square), half-widths a (bottom) and b (top) */
function frustum(a, b, h, m) { const geo = new THREE.CylinderGeometry(b * Math.SQRT2, a * Math.SQRT2, h, 4, 1, true); geo.rotateY(Math.PI / 4); const me = new THREE.Mesh(geo, m); me.castShadow = me.receiveShadow = true; return me; }

export function eiffelTower(H = 30, col = '#8B6B52') {
  const g = new THREE.Group(); const s = H / 30;
  const lt = latticeTex(); lt.repeat.set(2, 6);
  const m = mat({ color: col, map: lt, side: THREE.DoubleSide, roughness: 0.7 });
  const solid = mat({ color: col, roughness: 0.7 });
  const mats = [m, solid];
  // four legs
  const up = new THREE.Vector3(0, 1, 0);
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([sx, sz]) => {
    const a = new THREE.Vector3(sx * 6.3 * s, 0, sz * 6.3 * s), b = new THREE.Vector3(sx * 3.4 * s, 9 * s, sz * 3.4 * s);
    const dir = b.clone().sub(a); const len = dir.length(); dir.normalize();
    const leg = frustum(1.25 * s, 0.85 * s, len, m); leg.position.copy(a.clone().add(b).multiplyScalar(0.5)); leg.quaternion.setFromUnitVectors(up, dir); g.add(leg);
  });
  // arches on each face
  for (let i = 0; i < 4; i++) {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(4.6 * s, 0.32 * s, 6, 24, Math.PI), solid); arc.castShadow = true;
    const ang = i * Math.PI / 2; arc.position.set(Math.sin(ang) * 5.0 * s, 2.6 * s, Math.cos(ang) * 5.0 * s); arc.rotation.y = ang; g.add(arc);
  }
  // first platform
  box(9.6 * s, 1.0 * s, 9.6 * s, solid, 0, 9.3 * s, 0, g);
  box(10.2 * s, 0.25 * s, 10.2 * s, mat({ color: '#6E523E' }), 0, 9.9 * s, 0, g);
  // middle section
  const mid = frustum(3.7 * s, 1.7 * s, 8.5 * s, m); mid.position.y = 14 * s; g.add(mid);
  box(4.4 * s, 0.7 * s, 4.4 * s, solid, 0, 18.4 * s, 0, g);
  // top section
  const top = frustum(1.55 * s, 0.38 * s, 10 * s, m); top.position.y = 23.6 * s; g.add(top);
  box(1.1 * s, 0.9 * s, 1.1 * s, solid, 0, 29 * s, 0, g);
  const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.06 * s, 0.12 * s, 2.2 * s, 6), solid); ant.position.y = 30.5 * s; g.add(ant);
  const base = new THREE.Color(col), rustC = new THREE.Color('#C2611F');
  g.rust = (k) => { const c = base.clone().lerp(rustC, k); m.color.copy(c); solid.color.copy(c); };
  g.mats = mats;
  return g;
}

/** the lawn in front of the tower (Champ de Mars). Tower at (0,0,-38), H 34. */
export function parisPlaza(E, { sunset = false, towerZ = -38, towerH = 34 } = {}) {
  const scene = new THREE.Scene();
  sky(scene, sunset ? { top: '#5B4FA8', horizon: '#FF9E6E', ground: '#FF9E6E' } : { top: '#3D8EE0', horizon: '#CBEAF8', ground: '#CBEAF8' });
  const sun = sunlight(scene, E, sunset ? { col: '#FFB27A', i: 2.4, pos: [-12, 6, -6], sky: '#C9A6E0', ground: '#6A4A3A', hemi: 1.05, box: 14 } : { pos: [9, 13, 8], box: 14 });
  clouds(scene, [[-40, 30, -120, 16], [35, 40, -130, 20], [80, 26, -110, 13]], sunset ? '#FFB8A0' : '#FFFFFF');
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), mat({ map: T.grass(sunset ? '#7DB55A' : '#6DBB4A', [80, 80]) })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(7, 80), mat({ map: T.dirt('#E2C38E', [2, 20], false) })); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.01, -15); path.receiveShadow = true; scene.add(path);
  const sq = new THREE.Mesh(new THREE.PlaneGeometry(22, 22), mat({ map: T.dirt('#E2C38E', [5, 5], false) })); sq.rotation.x = -Math.PI / 2; sq.position.set(0, 0.012, towerZ); sq.receiveShadow = true; scene.add(sq);
  hills(scene, { z: -150, col: sunset ? '#86B860' : '#79C25A' });
  for (let i = 0; i < 7; i++) [-1, 1].forEach((sd) => { const t = tree(1.1, '#4E9A3C', 'round'); t.position.set(sd * (6.5 + (i % 2) * 0.4), 0, 6 - i * 6.5); scene.add(t); });
  for (let i = 0; i < 6; i++) [-1, 1].forEach((sd) => { const l = lamp(); l.position.set(sd * 3.9, 0, 4 - i * 7); scene.add(l); });
  for (let i = 0; i < 4; i++) [-1, 1].forEach((sd) => { const b = bench(); b.position.set(sd * 4.6, 0, 1 - i * 9); b.rotation.y = sd * -Math.PI / 2; scene.add(b); });
  [-1, 1].forEach((sd) => { const f = flowerBed(5, 1.2); f.position.set(sd * 9.5, 0, -2); scene.add(f); const f2 = flowerBed(5, 1.2); f2.position.set(sd * 9.5, 0, -14); scene.add(f2); });
  const tower = eiffelTower(towerH); tower.position.set(0, 0, towerZ); scene.add(tower);
  sun.key.shadow.camera.far = 120; sun.key.shadow.camera.updateProjectionMatrix();
  return { scene, sun, tower };
}

const PARIS_SHOPS = [['HOTEL DE CRILLON', '#E9DCC0', 'brick', '#9E2E3A'], ['CAFE', '#E58A6A', 'wood', '#2E4E3F'], ['BOULANGERIE', '#C9603F', 'brick', '#D8343F'], ['FROMAGE', '#E3C16F', 'wood', '#3C6FB6'],
  ['TAILLEUR', '#B98ACF', 'wood', '#2E4E3F'], ['BANQUE', '#C7B79A', 'brick', null], ['LIBRAIRIE', '#5FA39A', 'wood', '#D8343F'], ['FLEURS', '#F2C9D6', 'wood', '#3E5FA8'],
  ['THEATRE', '#A3485A', 'brick', '#F2C230'], ['PHARMACIE', '#7FA36A', 'wood', null], ['CHAPEAUX', '#D9A34A', 'wood', null], ['BISTRO', '#9E4A3A', 'brick', '#2E4E3F']];

/** a Paris street (mainStreet with French shops, no cars) and the tower at the far end */
export function parisStreet(E, { towerZ = -66, towerH = 46 } = {}) {
  const S = mainStreet(E, { len: 60, cars: false, shops: PARIS_SHOPS });
  const tower = eiffelTower(towerH); tower.position.set(0, 0, towerZ); S.scene.add(tower); S.tower = tower;
  // café terrace in front of the CAFE (right side, second shop) + parked old cars
  [[3.1, -1.0], [3.1, -3.6], [1.9, -2.3]].forEach(([x, z]) => { const c = cafeTable(); c.position.set(x, 0, z); S.scene.add(c); });
  return S;
}

// ---------- 2D overlays ----------
export function pill(ctx, txt, x, y, p, col = '#C8283A', size = 64) {
  if (p <= 0) return; ctx.save(); ctx.translate(x, y); const e = p >= 1 ? 1 : 1 + 2.70158 * Math.pow(p - 1, 3) + 1.70158 * Math.pow(p - 1, 2); ctx.scale(e, e);
  ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(txt).width + 60, h = size * 1.55;
  ctx.fillStyle = col; ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 4); ctx.restore();
}
export function stamp(ctx, txt, x, y, p, col = '#C8283A', sub = null, rot = -0.14) {
  if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const s = 2.4 + (1.1 - 2.4) * (1 - Math.pow(1 - Math.min(1, p), 3)); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, p * 1.5);
  ctx.font = '900 96px Inter'; const w = Math.max(360, ctx.measureText(txt).width + 80), h = sub ? 190 : 140;
  ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.strokeStyle = col; ctx.lineWidth = 14; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 22); ctx.fill(); ctx.stroke();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, sub ? -26 : 4);
  if (sub) { ctx.font = '900 50px Inter'; ctx.fillText(sub, 0, 52); }
  ctx.restore();
}

// ---------- set dressing ----------
const bx = (w, h, d, m, x, y, z, g) => box(w, h, d, m, x, y, z, g);
export function bench(col = '#2E5A44') {
  const g = new THREE.Group(), wood = mat({ map: T.planks('#B0703E', [1, 0.3]) }), iron = mat({ color: '#2A2A33', metalness: 0.4, roughness: 0.5 });
  bx(1.6, 0.06, 0.45, wood, 0, 0.45, 0, g); bx(1.6, 0.35, 0.06, wood, 0, 0.7, -0.22, g);
  [-0.7, 0.7].forEach((x) => { bx(0.06, 0.45, 0.45, iron, x, 0.22, 0, g); bx(0.06, 0.5, 0.06, iron, x, 0.7, -0.22, g); });
  return g;
}
export function flowerBed(w = 4, d = 1.2) {
  const g = new THREE.Group(); bx(w, 0.25, d, mat({ color: '#E9DCC0' }), 0, 0.12, 0, g); bx(w - 0.16, 0.06, d - 0.16, mat({ color: '#5A3A28' }), 0, 0.26, 0, g);
  const fl = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.09, 0), mat({ roughness: 0.6 }), 90), m4 = new THREE.Matrix4();
  for (let i = 0; i < 90; i++) { const r = (k) => { const x = Math.sin((i + k) * 127.1) * 43758.5; return x - Math.floor(x); }; m4.makeTranslation((r(1) - 0.5) * (w - 0.3), 0.36 + r(2) * 0.1, (r(3) - 0.5) * (d - 0.3)); fl.setMatrixAt(i, m4); fl.setColorAt(i, new THREE.Color(['#E8475F', '#F2C230', '#F28CB5', '#FFFFFF', '#B98ACF'][i % 5])); }
  fl.castShadow = true; g.add(fl); return g;
}
export function cafeTable(top = '#D8343F') {
  const g = new THREE.Group(), iron = mat({ color: '#2A2A33', metalness: 0.4, roughness: 0.5 });
  const c = (r1, r2, h, m, y) => { const x = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 18), m); x.position.y = y; x.castShadow = x.receiveShadow = true; g.add(x); return x; };
  c(0.35, 0.35, 0.04, mat({ color: '#F4EFE4' }), 0.74); c(0.03, 0.03, 0.72, iron, 0.37); c(0.2, 0.2, 0.03, iron, 0.02);
  c(0.02, 0.02, 2.2, iron, 1.1); const u = new THREE.Mesh(new THREE.ConeGeometry(1.0, 0.45, 8, 1, true), mat({ color: top, side: THREE.DoubleSide })); u.position.y = 2.25; u.castShadow = true; g.add(u);
  const cup = c(0.05, 0.04, 0.08, mat({ color: '#FFFFFF' }), 0.8); cup.position.x = 0.12;
  [[-0.55, 0], [0.55, 0]].forEach(([x, z]) => { const ch = new THREE.Group(); bx(0.4, 0.04, 0.4, mat({ color: '#C9A13B' }), 0, 0.45, 0, ch); bx(0.4, 0.4, 0.04, mat({ color: '#C9A13B' }), 0, 0.66, -0.19, ch); [-0.17, 0.17].forEach((lx) => [-0.17, 0.17].forEach((lz) => bx(0.03, 0.45, 0.03, iron, lx, 0.22, lz, ch))); ch.position.set(x, 0, z); ch.rotation.y = x < 0 ? Math.PI / 2 : -Math.PI / 2; g.add(ch); });
  return g;
}
/** a pile of scrap metal: pipes, plates, wheels, girders (for scrap dealers) */
export function scrapPile(s = 1) {
  const g = new THREE.Group(); const cols = ['#8A8F96', '#6E737A', '#A35A2E', '#5C6066', '#B9BDC2'];
  const r = (k) => { const x = Math.sin(k * 127.1 + 31.7) * 43758.5; return x - Math.floor(x); };
  for (let i = 0; i < 26; i++) {
    const m = mat({ color: cols[i % cols.length], metalness: 0.5, roughness: 0.45 }); let o;
    if (i % 3 === 0) o = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.2 + r(i) * 0.8, 10), m);
    else if (i % 3 === 1) o = new THREE.Mesh(new THREE.BoxGeometry(0.7 + r(i) * 0.6, 0.06, 0.5), m);
    else o = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.07, 8, 18), m);
    const rr = r(i + 3) * 1.3 * s, a = r(i + 5) * 6.28; o.position.set(Math.cos(a) * rr, 0.15 + (1.4 - rr) * 0.55 * s + r(i + 9) * 0.2, Math.sin(a) * rr * 0.7);
    o.rotation.set(r(i + 1) * 3, r(i + 2) * 3, r(i + 4) * 3); o.castShadow = o.receiveShadow = true; g.add(o);
  }
  const mound = new THREE.Mesh(new THREE.SphereGeometry(1.4 * s, 16, 10, 0, 6.29, 0, 1.4), mat({ color: '#5C6066', roughness: 0.9 })); mound.scale.y = 0.45; mound.castShadow = mound.receiveShadow = true; g.add(mound);
  return g;
}
/** a brass chandelier with glowing bulbs */
export function chandelier() {
  const g = new THREE.Group(), brass = mat({ color: '#C9A13B', metalness: 0.7, roughness: 0.3 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.03, 8, 32), brass); ring.rotation.x = Math.PI / 2; g.add(ring);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.8, 6), brass); rod.position.y = 0.4; g.add(rod);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28; const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshStandardMaterial({ color: '#FFF6DA', emissive: '#FFE2A0', emissiveIntensity: 2.4 })); b.position.set(Math.cos(a) * 0.45, 0.08, Math.sin(a) * 0.45); g.add(b); }
  const l = new THREE.PointLight('#FFD9A0', 5, 7, 1.5); l.position.y = -0.1; g.add(l); return g;
}
/** a patterned rug (plane) */
export function rug(w = 3, d = 2, col = '#7A1F2A', acc = '#E2B33C') {
  const t = canvasTex('rug' + col, 512, 340, (g, cw, ch) => { g.fillStyle = col; g.fillRect(0, 0, cw, ch); g.strokeStyle = acc; g.lineWidth = 14; g.strokeRect(20, 20, cw - 40, ch - 40); g.lineWidth = 5; g.strokeRect(44, 44, cw - 88, ch - 88);
    g.fillStyle = acc; for (let i = 0; i < 5; i++) { g.save(); g.translate(cw / 2, ch / 2); g.rotate(i * Math.PI / 5); g.beginPath(); g.ellipse(0, 0, 90, 22, 0, 0, 7); g.fill(); g.restore(); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat({ map: t })); m.rotation.x = -Math.PI / 2; m.position.y = 0.01; m.receiveShadow = true; return m;
}
/** potted palm */
export function pottedPlant(s = 1) {
  const g = new THREE.Group(); const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.25 * s, 0.18 * s, 0.45 * s, 16), mat({ color: '#B5553C' })); pot.position.y = 0.22 * s; pot.castShadow = true; g.add(pot);
  for (let i = 0; i < 9; i++) { const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.09 * s, 0.9 * s, 6), mat({ color: i % 2 ? '#4E9A3C' : '#5DB04A' })); const a = i / 9 * 6.28; leaf.position.set(Math.cos(a) * 0.2 * s, 0.8 * s, Math.sin(a) * 0.2 * s); leaf.rotation.set(Math.sin(a) * 0.7, 0, -Math.cos(a) * 0.7); leaf.castShadow = true; g.add(leaf); }
  return g;
}
/** a 2D newspaper that flies in and spins (p 0..1); draw(ctx) paints the picture area (w 420 x h 260 at 0,0) */
export function newspaper(ctx, x, y, p, masthead = 'LE JOURNAL', headline = 'BIG NEWS!', drawPic = null, rot = -0.06) {
  if (p <= 0) return; const k = Math.min(1, p); const s = 0.2 + 0.8 * (1 - Math.pow(1 - k, 3)), spin = (1 - k) * 6.28;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot + spin); ctx.scale(s, s);
  ctx.fillStyle = '#F4EFE4'; ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 9; ctx.beginPath(); ctx.rect(-300, -400, 600, 800); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#1F1C33'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 62px Caladea, Georgia, serif'; ctx.fillText(masthead, 0, -340);
  ctx.fillRect(-270, -298, 540, 6); ctx.font = '800 22px Inter'; ctx.fillText('PARIS · 1925 · 10 CENTIMES', 0, -276); ctx.fillRect(-270, -258, 540, 3);
  ctx.font = '900 70px Inter'; ctx.fillStyle = '#B5372E'; ctx.fillText(headline, 0, -200);
  ctx.save(); ctx.translate(-210, -150); ctx.fillStyle = '#E2D8C2'; ctx.fillRect(0, 0, 420, 260); ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 5; ctx.strokeRect(0, 0, 420, 260); if (drawPic) { ctx.beginPath(); ctx.rect(0, 0, 420, 260); ctx.clip(); drawPic(ctx); } ctx.restore();
  ctx.fillStyle = '#9B958A'; for (let i = 0; i < 9; i++) { ctx.fillRect(-270, 140 + i * 26, 255, 10); ctx.fillRect(15, 140 + i * 26, i === 8 ? 140 : 255, 10); }
  ctx.restore();
}
/** a little 2D Eiffel Tower drawing (for thought bubbles, newspapers, inserts), base centre at 0,0, height h */
export function drawTower2D(ctx, h = 180, col = '#8B6B52') {
  const s = h / 180; ctx.save(); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 5; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-55, 0); ctx.quadraticCurveTo(-12, -70, -6, -175); ctx.lineTo(6, -175); ctx.quadraticCurveTo(12, -70, 55, 0); ctx.lineTo(28, 0); ctx.quadraticCurveTo(0, -35, -28, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillRect(-34, -75, 68, 10); ctx.strokeRect(-34, -75, 68, 10); ctx.fillRect(-18, -120, 36, 8); ctx.strokeRect(-18, -120, 36, 8); ctx.restore();
}
