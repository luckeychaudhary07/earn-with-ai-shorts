// Paris kit (Tall Tale look): a cartoon Eiffel Tower, a Paris plaza (Champ de Mars), a Paris street, 2D overlay helpers.
//   eiffelTower(h)       -> Group  (.rust(k) tints it orange-brown, 0..1)   ~h metres tall, base ~0.42 h wide
//   parisPlaza(E, opts)  -> { scene, sun, tower }      lawn + paths + trees + the tower at z -38 (sunset: true)
//   parisStreet(E)       -> mainStreet with Paris shops (HOTEL DE CRILLON first on the right) + the tower at the end
//   pill(ctx, txt, x, y, p, col) · stamp(ctx, txt, x, y, p, col, sub)   2D overlays (p = 0..1 pop-in)
import * as THREE from 'three';
import { T, mat, canvasTex, sky, sunlight, clouds, hills, tree, mainStreet } from './world.js';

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
