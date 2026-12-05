// THE MAN WHO SOLD THE EIFFEL TOWER — DETAILED version (Tall Tale 3D + fx kit). 34 shots, a new picture on every key word.
// Every shot has 3 layers of life: the actors acting (idle breathing, blinking, gestures), the set moving (birds, walkers,
// dust, light shafts), and a 2D motion-graphic beat (stamp, burst, counter, arrow, icon, card) landing on its word.
// Transitions: whipIn on most cuts, flash + shake on impacts, iris-out at the end.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import * as PA from './core/paris.js';
import * as FX from './core/fx.js';
import { Toon, PROPS } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);

const LOOK = {
  lustig: { body: '#3B3346', hat: 'tophat', hatCol: '#1F1C33', neck: 'bowtie', neckCol: '#D8343F', pattern: 'vest', patCol: '#7A2E3A', extra: ['mustache'] },
  poisson: { body: '#7FA36A', hat: 'bowler', hatCol: '#5A4428', neck: 'tie', neckCol: '#3E5FA8', extra: ['glasses', 'blush'] },
  dealer1: { body: '#B5553C', hat: 'cap', hatCol: '#5A4428', neck: 'scarf', neckCol: '#F2C230', extra: ['mustache'] },
  dealer2: { body: '#5FA39A', hat: 'boater', hatCol: '#E8C77A', band: '#B5372E', neck: 'collar', extra: ['freckles'] },
  cop: { body: '#2E3F7E', hat: 'kepi', hatCol: '#2E3F6E', neck: 'collar', pattern: 'vest', patCol: '#24305E', extra: ['mustache'] },
};
const TOURISTS = [
  { body: '#E58A6A', hat: 'flower', hatCol: '#F2C9D6', neck: 'none' }, { body: '#6FA3B8', hat: 'boater', hatCol: '#E8C77A', band: '#3E5FA8', neck: 'bowtie', neckCol: '#D8343F' },
  { body: '#B98ACF', hat: 'bow', hatCol: '#D8343F', neck: 'collar' }, { body: '#C7B79A', hat: 'bowler', hatCol: '#3B3346', neck: 'tie', neckCol: '#2E4E3F', extra: ['mustache'] },
  { body: '#E3C16F', hat: 'cap', hatCol: '#3E5FA8', neck: 'scarf', neckCol: '#D8343F' },
];
const person = (k, opts) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, opts);

export function buildShots(E) {
  const S = [], CUES = [], cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const W = (w, i) => Wd(w, i);
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const at = (w, i) => W(w, i) - 0.05;                         // cut a hair before the word lands
  const cam = camera(36);
  const LK = { field: { bloom: 0.25, aperture: 0.0012, maxblur: 0.008 }, wide: { bloom: 0.22, aperture: 0.0003, maxblur: 0.004 }, room: { bloom: 0.38, aperture: 0.0014, maxblur: 0.009 } };
  const shoot = (scene, people, from, to, look1, look2, k, look, off) => {
    if (cam.fov !== (look.fov || 36)) { cam.fov = look.fov || 36; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); if (off) cam.position.add(off);
    const tgt = look2 ? mix(look1, look2, k) : look1; cam.lookAt(tgt); if (look.roll) cam.rotateZ(look.roll);
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: look.focus ?? cam.position.distanceTo(tgt) });
  };
  const add = (id, st, note, draw, { whip = 1, sfx = 'whoosh' } = {}) => {
    S.push({ id, at: st, note, draw(lt, d, t, blit) { draw(lt, d, t, blit); if (whip) FX.whipIn(ctx, lt, whip); } });
    if (sfx) cue(st + 0.01, sfx, { gain: 0.45 });
  };

  // ═════════════ SETS ═════════════
  const PZ = PA.parisPlaza(E);
  const pzBirds = FX.birds(PZ.scene, { n: 9, center: [0, 24, -34], r: 13, h: 3, s: 1.1 });
  const pzWalk = FX.walkers(PZ.scene, [[-2.6, -6, -2.6, -22, 0.05, 0], [2.4, -24, 2.4, -8, 0.06, 0.7], [-1.6, -14, 1.8, -14, 0.07, 1.3], [2.8, -3, 2.8, -15, 0.045, 0.2], [-2.9, -26, -2.9, -12, 0.05, 1.6]], TOURISTS);
  const pzL = person('lustig'), pzP = person('poisson'), pzCop = person('cop'), pzD1 = person('dealer2');
  const pzCast = [pzL, pzP, pzCop, pzD1]; pzCast.forEach((p) => PZ.scene.add(p.group));
  const pzOnly = (...v) => pzCast.forEach((p) => (p.group.visible = v.includes(p)));
  const scrap = PA.scrapPile(1.1); scrap.position.set(12.6, 0, -3.2); PZ.scene.add(scrap);
  const saleSign = WD.signBoard('FOR SALE', { w: 1.3, h: 0.5, bg: '#F2D37A', fg: '#1F1C33' }); saleSign.position.set(0.5, 2.05, 2.05); PZ.scene.add(saleSign);
  const salePost = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.85, 0.08), WD.mat({ color: '#9A6A43' })); salePost.position.set(0.5, 0.92, 2.0); salePost.castShadow = true; PZ.scene.add(salePost);
  const sale = (on) => { saleSign.visible = salePost.visible = on; };
  const confPZ = FX.confetti3D(PZ.scene, { n: 260, area: [0, 4.2, 2, 5, 3] });
  const tower = PZ.tower;
  const pz = (t, rust = 0.9) => { tower.rust(rust); pzBirds.update(t); sale(false); confPZ.update(t, 1e9); pzWalk.people.forEach((p) => (p.group.visible = true)); };

  const ST = PA.parisStreet(E);
  ST.people.forEach((p) => (p.group.visible = false));
  ST.scene.traverse((o) => { if (o.isMesh && o.scale.x > 20 && o.geometry.type === 'SphereGeometry') o.visible = false; });   // hide the green hills that wall off the street end
  const stBirds = FX.birds(ST.scene, { n: 6, center: [0, 22, -50], r: 9, h: 3, s: 1.0 });
  const stWalk = FX.walkers(ST.scene, [[-5.0, 6, -5.0, -20, 0.05, 0, 0.18], [-4.8, -24, -4.8, -2, 0.06, 0.6, 0.18], [5.1, -6, 5.1, -26, 0.05, 1.1, 0.18], [-5.2, -10, -5.2, -30, 0.04, 1.5, 0.18]], TOURISTS);
  const stL = person('lustig'), stP = person('poisson'), stD1 = person('dealer1'), stD2 = person('dealer2');
  const stCast = [stL, stP, stD1, stD2]; stCast.forEach((p) => ST.scene.add(p.group));
  const stOnly = (...v) => stCast.forEach((p) => (p.group.visible = v.includes(p)));
  const st = (t, rust = 0.9) => { ST.tower.rust(rust); stBirds.update(t); };

  const HR = WD.interior(E, { w: 7, depth: 6, wall: '#7A1F2A', motif: '#9A3A3A', ceiling: '#3A2A20', floor: '#7A3E24', signText: null, counterOn: false, litter: false, picture: true });
  { const sb = WD.signBoard('HOTEL DE CRILLON', { w: 2.8, h: 0.42, bg: '#2A2638', fg: '#E2B33C' }); sb.position.set(0, 3.55, -5.88); HR.scene.add(sb);
    const ch = PA.chandelier(); ch.position.set(0, 3.3, -2.4); HR.scene.add(ch);
    const rg = PA.rug(3.6, 2.4); rg.position.set(0, 0.01, -2.2); HR.scene.add(rg);
    [[-3.0, -5.3], [3.0, -5.3]].forEach(([x, z]) => { const pl = PA.pottedPlant(1.3); pl.position.set(x, 0, z); HR.scene.add(pl); });
    const tb = PR.desk(2.4); tb.position.set(0, 0, -3.9); HR.scene.add(tb);
    FX.sunShaft(HR.scene, [0.2, 2.4, -6.2], [0.6, 0, -2.4], 1.1, '#FFE2A8', 0.22); }
  const hrMotes = FX.motes(HR.scene, { box: [0.4, 1.6, -3.5, 3, 2.8, 4], n: 220 });
  const hrL = person('lustig'), hrP = person('poisson'), hrD1 = person('dealer1'), hrD2 = person('dealer2');
  const hrCast = [hrL, hrP, hrD1, hrD2]; hrCast.forEach((p) => HR.scene.add(p.group));
  const hotel = (t) => { hrMotes.update(t); hrCast.forEach((p) => (p.group.visible = p !== hrD2)); hrL.at(-0.75, 0, -2.0); hrP.at(0.0, 0, -2.2); hrD1.at(0.75, 0, -2.0); };
  const deal = (t) => { hrMotes.update(t); hrCast.forEach((p) => (p.group.visible = p === hrP || p === hrL)); hrP.at(-0.55, 0, -1.6); hrL.at(0.55, 0, -1.7); };

  const OF = WD.interior(E, { w: 6, depth: 5, wall: '#2E4E6E', motif: '#3E6088', ceiling: '#24324A', floor: '#8A5A3A', signText: null, counterOn: false, litter: true, picture: false });
  { const d = PR.desk(2.2); d.position.set(0, 0, -2.2); OF.scene.add(d);
    const mp = PR.poster(['MINISTRY', 'OF POSTS', '(TOTALLY REAL)'], { w: 1.4, h: 1.6 }); mp.position.set(-1.9, 2.2, -4.87); OF.scene.add(mp);
    const paperM = WD.mat({ color: '#FFFDF4' }); for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.22), paperM); b.position.set(0.55, 0.9 + i * 0.026, -2.1); b.rotation.y = (i % 3) * 0.08; b.castShadow = true; OF.scene.add(b); }
    const ink = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.08, 12), WD.mat({ color: '#1F1C33' })); ink.position.set(-0.5, 0.92, -2.0); OF.scene.add(ink);
    const lampG = new THREE.Group(); const sh = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.16, 16, 1, true), WD.mat({ color: '#2E7D4A', side: THREE.DoubleSide })); sh.position.y = 0.45; lampG.add(sh);
    const st2 = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.4, 6), WD.mat({ color: '#C9A13B' })); st2.position.y = 0.22; lampG.add(st2); const pl = new THREE.PointLight('#FFD9A0', 3, 4, 1.5); pl.position.y = 0.35; lampG.add(pl);
    lampG.position.set(-0.8, 0.88, -2.3); OF.scene.add(lampG);
    FX.sunShaft(OF.scene, [0.1, 2.2, -5.2], [0.4, 0, -1.8], 0.9, '#CFE2FF', 0.18); }
  const ofMotes = FX.motes(OF.scene, { box: [0.2, 1.6, -3, 3, 2.6, 3], n: 160, col: '#DDE8FF' });
  const ofL = person('lustig'); OF.scene.add(ofL.group);

  // ═════════════ SHOTS ═════════════
  { const s0 = cut(0);
    add('S01', s0, 'aerial drift toward the tower over the lawn, birds circling, tourists walking; PARIS 1925 card slides in', (lt, d, t, blit) => {
      const k = eio(clamp(lt / d)); pz(t, 0); pzOnly(); pzWalk.update(t, cam);
      shoot(PZ.scene, pzWalk.people, V3(-10, 22, 30), V3(-4, 14, 16), V3(0, 14, -38), V3(0, 12, -38), k, { ...LK.wide, fov: 48 });
      blit(); FX.card(ctx, 'PARIS', '1925', 540, 330, clamp((lt - 0.25) / 0.4));
    }, { whip: 0, sfx: null });
    cue(W('nineteen', 0), 'ding', { gain: 0.6 }); }

  { const s0 = at('a', 0), wc = W('con', 0);
    add('S02', s0, 'Lustig close-up on the lawn, smug, hand on hip; VICTOR LUSTIG / CON MAN card on "con"', (lt, d, t, blit) => {
      const k = eio(clamp(lt / d)); pz(t, 0); pzOnly(pzL); pzWalk.update(t, cam);
      pzL.at(0, 0, 2); const a = FX.alive(t, 1);
      pzL.set({ mood: t > wc ? 'sly' : 'smug', blink: a.blink, bob: a.bob, armR: FX.gest(t, [150, 30], 6, 9), armL: [40, -110], look: [0.3, 0] });
      shoot(PZ.scene, [pzL, ...pzWalk.people], V3(0.8, 1.6, 5.0), V3(0.2, 1.6, 4.1), V3(0, 1.42, 2), null, k, { ...LK.field, fov: 42 });
      blit();
      FX.card(ctx, 'VICTOR LUSTIG', 'CON MAN', 540, 360, clamp((t - wc) / 0.3), '#3B3346', '#D8343F');
      FX.sparkles(ctx, t, 760, 640, 110, 6);
    });
    cue(wc, 'pop', { gain: 0.7 }); }

  { const s0 = at('sold', 0), ws = W('sold', 0);
    add('S03', s0, 'handshake between Lustig and Poisson; SOLD! stamp + flash + coins + shake on "sold"', (lt, d, t, blit) => {
      const k = eio(clamp(lt / d)); pz(t, 0); pzOnly(pzL, pzP); pzWalk.update(t, cam);
      pzL.at(-0.5, 0, 2); pzP.at(0.5, 0, 2); const shook = t > ws + 0.05; const pump = Math.sin(t * 18) * 8;
      pzL.set({ mood: 'sly', armR: [70 + (shook ? pump : 0), 0], armL: [20, 10], look: [0.5, 0], bob: FX.alive(t).bob });
      pzP.set({ mood: shook ? 'laugh' : 'happy', armL: [70 - (shook ? pump : 0), 0], armR: [130, 30], look: [-0.5, 0], bob: FX.alive(t, 2).bob });
      shoot(PZ.scene, [pzL, pzP, ...pzWalk.people], V3(0, 1.6, 6.0), V3(0, 1.55, 5.3), V3(0, 1.4, 2), null, k, { ...LK.field, fov: 44 }, FX.shake(t, ws, 0.07));
      blit(); FX.flash(ctx, t, ws, 0.15, '255,255,255', 0.45); FX.coins(ctx, t, ws, 540, 900, 16);
      PA.stamp(ctx, 'SOLD!', 540, 430, clamp((t - ws) / 0.16));
    }, { whip: 0 });
    cue(ws, 'stamp', { gain: 1 }); cue(ws + 0.05, 'ding', { gain: 0.6 }); }

  { const s0 = at('Eiffel', 0), wt = W('Eiffel', 0);
    add('S04', s0, 'fast crane up the (still brown) tower from the lawn to the tip, sparkles + confetti', (lt, d, t, blit) => {
      const k = eio(clamp(lt / d)); pz(t, 0); pzOnly(); pzWalk.update(t, cam);
      shoot(PZ.scene, pzWalk.people, V3(2, 1.6, 4), V3(1.2, 4, -6), V3(0, 6, -38), V3(0, 30, -38), k, { ...LK.wide, fov: 52 });
      blit(); FX.sparkles(ctx, t, 540, 380, 140, 10); FX.confetti(ctx, t, wt);
    });
    cue(wt, 'sparkle', { gain: 0.6 }); }

  { const s0 = cut(1), ws = W('scrap', 1), wd = W('dealer', 1);
    add('S05', s0, 'Poisson stands proudly by a heap of scrap metal; name card; arrow to the pile on "dealer"', (lt, d, t, blit) => {
      const k = eio(clamp(lt / d)); pz(t, 0); pzOnly(pzP); pzWalk.update(t, cam);
      pzP.at(11.2, 0, 0.6); const a = FX.alive(t, 3);
      pzP.set({ mood: t > wd ? 'laugh' : 'happy', blink: a.blink, bob: a.bob, armL: t > ws ? [140, 30] : [20, 10], armR: FX.gest(t, [100, -10], 10, 7), look: [0.3, 0] });
      shoot(PZ.scene, [pzP, ...pzWalk.people], V3(10.2, 1.8, 6.2), V3(10.6, 1.7, 5.0), V3(11.8, 1.3, -1.2), null, k, { ...LK.field, fov: 46 });
      blit();
      FX.card(ctx, 'ANDRÉ POISSON', 'SCRAP METAL DEALER', 540, 330, clamp((t - ws) / 0.3), '#2E5A44');
      FX.arrow(ctx, 760, 430, 880, 820, clamp((t - wd) / 0.35), '#F2C230', -0.3);
    }, { whip: -1 });
    cue(ws, 'pop', { gain: 0.7 }); cue(ws + 0.15, 'plop', { gain: 0.5 }); }

  { const s0 = cut(2), wv = W('Victor', 2);
    add('S06', s0, 'REWIND chevrons + light leak, then the busy Paris street; Lustig strolls in', (lt, d, t, blit) => {
      const kk = clamp(lt / d), k = eio(kk); st(t, 0); stOnly(stL); stWalk.update(t, cam);
      stL.at(lerp(-1.6, -0.6, kk), 0, 3.0); stL.set({ legs: 'walk', phase: t * 7, mood: 'smug', armL: [14, 8], armR: [14, 8], blink: FX.alive(t).blink });
      shoot(ST.scene, [stL, ...stWalk.people], V3(-0.2, 2.6, 10.5), V3(-0.4, 1.8, 7.6), V3(0, 4, -40), V3(-0.6, 1.6, 3), k, { ...LK.field, fov: 46 });
      blit(); FX.lightLeak(ctx, t, 0.4 * (1 - clamp(lt / 0.6)));
      const rw = 1 - clamp((lt - 0.15) / 0.3); if (rw > 0) { ctx.save(); ctx.globalAlpha = rw; ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 8; [0, 1].forEach((j) => { ctx.beginPath(); ctx.moveTo(620 - j * 110, 760); ctx.lineTo(500 - j * 110, 860); ctx.lineTo(620 - j * 110, 960); ctx.closePath(); ctx.fill(); ctx.stroke(); }); ctx.restore(); }
    }, { whip: -1, sfx: 'slide' });
    cue(wv, 'ding', { gain: 0.5 }); }

  { const s0 = at('read', 2), ww = W('was', 2);
    add('S07', s0, 'café terrace: Lustig sits at a red-umbrella table reading a newspaper, coffee steaming', (lt, d, t, blit) => {
      const k = eio(clamp(lt / d)); st(t, 0); stOnly(stL); stWalk.update(t, cam);
      stL.at(2.55, 0, -2.3); stL.set({ legs: 'sit', mood: t > ww ? 'sly' : 'neutral', armR: [70, -50], armL: [70, -50], holdR: PROPS.paper('NEWS'), v: 'n', look: [0.3, 0.3], blink: FX.alive(t).blink, bob: FX.alive(t).bob });
      shoot(ST.scene, [stL, ...stWalk.people], V3(0.6, 1.3, 2.4), V3(1.0, 1.25, 1.5), V3(2.55, 1.0, -2.3), null, k, { ...LK.field, fov: 44 });
      blit();
      ctx.save(); ctx.globalAlpha = 0.5; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6; for (let i = 0; i < 3; i++) { const y0 = 1180 - ((t * 60 + i * 40) % 120); ctx.beginPath(); ctx.moveTo(760 + i * 14, y0); ctx.quadraticCurveTo(780 + i * 14 + Math.sin(t * 4 + i) * 16, y0 - 40, 760 + i * 14, y0 - 80); ctx.stroke(); } ctx.restore();
    });
  }

  { const s0 = at('rusting', 2);
    add('S08', s0, 'newspaper spins in over the blurred café: TOWER RUSTING! with a drawing of the orange tower', (lt, d, t, blit) => {
      st(t, 0); stOnly(stL); stWalk.update(t, cam);
      stL.at(2.55, 0, -2.3); stL.set({ legs: 'sit', mood: 'sly', armR: [70, -50], armL: [70, -50], holdR: PROPS.paper('NEWS'), v: 'n' });
      shoot(ST.scene, [stL, ...stWalk.people], V3(1.4, 1.3, 0.8), V3(1.5, 1.3, 0.6), V3(2.55, 1.0, -2.3), null, eio(clamp(lt / d)), { ...LK.field, aperture: 0.02, maxblur: 0.02, focus: 0.5, fov: 44 });
      blit(); ctx.fillStyle = 'rgba(20,16,30,0.35)'; ctx.fillRect(0, 0, 1080, 1920);
      PA.newspaper(ctx, 540, 820, clamp(lt / 0.35), 'LE JOURNAL', 'TOWER RUSTING!', (g) => { g.fillStyle = '#BFE4F7'; g.fillRect(0, 0, 420, 260); g.save(); g.translate(210, 250); PA.drawTower2D(g, 220, '#C2611F'); g.restore();
        g.fillStyle = '#8A3A1A'; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(150 + (i * 37) % 120, 120 + (i * 53) % 110, 6, 0, 7); g.fill(); } });
    }, { whip: 0, sfx: 'slide' });
    cue(s0 + 0.3, 'thud', { gain: 0.5 }); }

  { const s0 = cut(3), wf = W('fortune', 3);
    add('S09', s0, 'low angle up the rusty tower; REPAIRS counter rolls up on "fortune", coins rain', (lt, d, t, blit) => {
      const k = eio(clamp(lt / d)); pz(t, 0.9); pzOnly(); pzWalk.update(t, cam);
      shoot(PZ.scene, pzWalk.people, V3(1.2, 1.5, -14), V3(0.6, 2.4, -20), V3(0, 9, -38), V3(0, 24, -38), k, { ...LK.wide, fov: 54, roll: 0.05 });
      blit();
      FX.counter(ctx, 0, 1000000, 540, 1060, clamp((t - wf) / 0.7), (v) => 'REPAIRS: ' + Math.round(v).toLocaleString('en-US') + ' F', '#C8283A', 64);
      FX.coins(ctx, t, wf, 540, 300, 18, 1.4);
    });
    cue(wf, 'ding', { gain: 0.8 }); cue(wf + 0.2, 'tock', { gain: 0.4 }); cue(wf + 0.4, 'tock', { gain: 0.4 }); }

  { const s0 = cut(4), wp = W('printed', 4);
    add('S10', s0, 'blue office: Lustig stamping papers, dust motes in the window light, desk lamp glow', (lt, d, t, blit) => {
      const k = eio(clamp(lt / d)); ofMotes.update(t);
      ofL.at(0, 0, -2.9); const hit = Math.max(0, Math.sin((t - wp) * 14));
      ofL.set({ mood: 'smug', armR: [lerp(40, 110, hit), -30], holdR: PROPS.rubberStamp, v: 'rs', armL: [40, -60], look: [0, 0.4], blink: FX.alive(t).blink });
      shoot(OF.scene, [ofL], V3(-0.8, 2.1, 1.6), V3(-0.4, 1.9, 0.6), V3(0, 1.3, -2.6), null, k, { ...LK.room, fov: 46 });
      blit();
    }, { whip: -1 });
    [0, 0.22, 0.45].forEach((o) => cue(wp + o, 'stamp', { gain: 0.45 })); }

  { const s0 = at('fake', 4), wf = W('fake', 4), wg = W('government', 4);
    add('S11', s0, 'punch-in: Lustig winks holding letters; OFFICIAL (NOT REALLY) stamp on "government", speed lines', (lt, d, t, blit) => {
      const k = eo(clamp(lt / 0.3)); ofMotes.update(t);
      ofL.at(0, 0, -2.9); const wink = t > wf + 0.15 && t < wf + 0.45;
      ofL.set({ mood: 'sly', blink: wink ? 1 : 0, armR: [115, -20], holdR: PROPS.letters, armL: [20, 10], v: 'l', talk: talk(t) * 0.3 });
      shoot(OF.scene, [ofL], V3(0.3, 1.8, 0.8), V3(0.15, 1.85, 0.1), V3(0, 1.65, -2.9), null, k, { ...LK.room, fov: 42 });
      blit(); FX.speedLines(ctx, t, 1 - clamp(lt / 0.5), 540, 700);
      PA.stamp(ctx, 'OFFICIAL', 540, 400, clamp((t - wg) / 0.16), '#C8283A', '(NOT REALLY)');
    }, { whip: 0 });
    cue(wg, 'stamp', { gain: 1 }); }

  { const s0 = at('letters', 4);
    add('S12', s0, 'envelopes fly across the street toward the camera', (lt, d, t, blit) => {
      const k = eio(clamp(lt / d)); st(t, 0.9); stOnly(); stWalk.update(t, cam);
      shoot(ST.scene, stWalk.people, V3(0, 5, 6), V3(0, 4, 3), V3(0, 3, -30), null, k, { ...LK.wide, fov: 48 });
      blit();
      for (let i = 0; i < 7; i++) { const u = clamp((lt - i * 0.07) / 0.7); if (u <= 0 || u >= 1) continue; const x = 540 + (i - 3) * 140 * u + Math.sin(u * 6 + i) * 30, y = 700 - 300 * u + i * 30, s = 0.4 + u * 1.6;
        ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(u * 8 + i) * 0.4); ctx.scale(s, s); ctx.fillStyle = '#FFFDF4'; ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 4; ctx.beginPath(); ctx.rect(-50, -32, 100, 64); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-50, -32); ctx.lineTo(0, 6); ctx.lineTo(50, -32); ctx.stroke(); ctx.fillStyle = '#D8343F'; ctx.beginPath(); ctx.arc(0, 6, 9, 0, 7); ctx.fill(); ctx.restore(); }
    });
    [0, 0.15, 0.3].forEach((o) => cue(s0 + o, 'whoosh', { gain: 0.3 })); }

  { const s0 = cut(5), wd = W('dealers', 5);
    add('S13', s0, 'three scrap dealers on the boardwalk each read a letter; light bulbs pop on "dealers"', (lt, d, t, blit) => {
      const k = eio(clamp(lt / d)); st(t, 0.9); stOnly(stP, stD1, stD2); stWalk.update(t, cam);
      [stP, stD1, stD2].forEach((p, i) => { p.at(4.6 + (i - 1) * 0.78, 0.18, 10.5 - Math.abs(i - 1) * 0.25); const a = FX.alive(t, i);
        p.set({ mood: t > wd + i * 0.08 ? 'happy' : 'neutral', armL: [70, -60], armR: [70, -60], holdR: PROPS.paper('INVITE'), v: 'inv', blink: a.blink, bob: a.bob, look: [0, 0.4] }); });
      shoot(ST.scene, [stP, stD1, stD2, ...stWalk.people], V3(4.0, 1.9, 16.0), V3(4.3, 1.8, 15.0), V3(4.6, 1.5, 10.4), null, k, { ...LK.field, fov: 44 });
      blit();
      [0, 1, 2].forEach((i) => FX.icon(ctx, 'idea', 300 + i * 240, 520, 0.8, clamp((t - wd - i * 0.08) / 0.25), t));
    }, { whip: -1 });
    [0, 0.08, 0.16].forEach((o) => cue(wd + o, 'pop', { gain: 0.5 })); }

  { const s0 = at('to', 5), wh = W('hotel', 5);
    add('S14', s0, 'dealers walk to the HOTEL DE CRILLON; camera cranes up to the sign which sparkles on "hotel"', (lt, d, t, blit) => {
      const kk = clamp(lt / d), k = eio(kk); st(t, 0.9); stOnly(stP, stD1, stD2); stWalk.update(t, cam);
      const z0 = lerp(10.5, 8.2, kk);
      [stP, stD1, stD2].forEach((p, i) => { p.at(4.75 - i * 0.05, 0.18, z0 + i * 0.95); p.set({ legs: 'walk', phase: t * 8 + i, mood: ['proud', 'happy', 'happy'][i], armL: [14, 8], armR: [14, 8], blink: FX.alive(t, i).blink }); });
      shoot(ST.scene, [stP, stD1, stD2, ...stWalk.people], V3(1.6, 1.8, 15.0), V3(1.4, 3.0, 12.5), V3(4.6, 1.5, 10.0), V3(5.6, 3.6, 5.5), k, { ...LK.field, fov: 46 });
      blit(); if (t > wh) FX.sparkles(ctx, t, 700, 520, 180, 10);
    });
    cue(wh, 'sparkle', { gain: 0.7 }); }

  { const s0 = cut(6), wt = W('told', 6);
    add('S15', s0, 'hotel salon (chandelier, rug, palms, sun shaft with dust): Lustig leans in, the dealers lean in too', (lt, d, t, blit) => {
      const k = eio(clamp(lt / d)); hotel(t);
      hrL.set({ mood: 'sly', armR: [150, 20], armL: [20, 10], lean: 7, talk: talk(t, t > wt) * 0.5, look: [0.4, 0.1], blink: FX.alive(t).blink });
      [hrP, hrD1].forEach((p, i) => p.set({ mood: 'neutral', lean: -6, look: [-0.6, 0], armL: [20, 10], armR: [20, 10], blink: FX.alive(t, i + 2).blink, bob: FX.alive(t, i + 2).bob }));
      shoot(HR.scene, [hrL, hrP, hrD1], V3(0.4, 2.2, 4.4), V3(0.1, 1.8, 3.1), V3(0, 1.6, -2.1), V3(0, 1.45, -2.1), k, { ...LK.room, fov: 46 });
      blit();
    }, { whip: -1 });
  }

  { const s0 = at('secret', 6) - 0.12, ws = W('secret', 6);
    add('S16', s0, 'extreme close-up of Lustig whispering behind his hand, room darkens around him', (lt, d, t, blit) => {
      const k = eo(clamp(lt / 0.4)); hotel(t);
      hrL.set({ mood: 'sly', armR: [140, 110], armL: [20, 10], lean: 9, talk: talk(t) * 0.4, look: [0.7, 0] });
      hrP.set({ mood: 'neutral', look: [-0.6, 0] }); hrD1.set({ mood: 'neutral', look: [-0.6, 0] });
      shoot(HR.scene, [hrL, hrP, hrD1], V3(-0.82, 1.5, 0.3), V3(-0.8, 1.5, -0.35), V3(-0.75, 1.42, -2.0), null, k, { ...LK.room, fov: 40 });
      blit();
      const g = ctx.createRadialGradient(540, 760, 260, 540, 760, 900); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(10,6,14,${0.75 * k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
      FX.icon(ctx, 'exclaim', 800, 420, 0.8, clamp((t - ws) / 0.25), t);
    }, { whip: 0, sfx: null });
    cue(ws, 'sparkle', { gain: 0.5 }); }

  { const s0 = cut(7), wsell = W('selling', 7);
    add('S17', s0, 'the dealers in shock, sweat; exclamation icons on "selling"; camera punches in', (lt, d, t, blit) => {
      const k = eio(clamp(lt / d)); hotel(t);
      hrL.set({ mood: 'smug', look: [0.6, 0], armL: [40, -110], armR: [40, -110] });
      [hrP, hrD1].forEach((p) => p.set({ mood: t > wsell ? 'shock' : 'worried', sweat: t > wsell ? 1 : 0, armL: t > wsell ? [130, 30] : [20, 10], armR: t > wsell ? [130, 30] : [20, 10], look: [-0.5, 0], bob: t > wsell ? -6 : 0 }));
      const punch = eo(clamp((t - wsell) / 0.22));
      shoot(HR.scene, [hrL, hrP, hrD1], V3(0.35, 1.75, 3.0), mix(V3(0.35, 1.75, 2.6), V3(0.38, 1.8, 1.7), punch), V3(0.38, 1.55, -2.1), null, k, { ...LK.room, fov: 44 });
      blit(); FX.speedLines(ctx, t, punch * (1 - clamp((t - wsell - 0.4) / 0.4)), 640, 760);
      FX.icon(ctx, 'exclaim', 470, 470, 0.85, clamp((t - wsell) / 0.22), t); FX.icon(ctx, 'exclaim', 860, 470, 0.85, clamp((t - wsell - 0.08) / 0.22), t + 1);
    });
    cue(wsell, 'boing', { gain: 0.7 }); }

  { const s0 = at('the', 7), wt = W('tower', 7);
    add('S18', s0, 'the rusty tower against the sky, slow push; FOR SALE stamp on "tower"', (lt, d, t, blit) => {
      const k = eio(clamp(lt / d)); pz(t, 0.9); pzOnly(); pzWalk.update(t, cam);
      shoot(PZ.scene, pzWalk.people, V3(0, 5, 6), V3(0, 5.5, 2), V3(0, 16, -38), null, k, { ...LK.wide, fov: 50 }, FX.shake(t, wt, 0.05));
      blit(); PA.stamp(ctx, 'FOR SALE', 540, 470, clamp((t - wt) / 0.16), '#2E7D4A');
    }, { whip: -1 });
    cue(wt, 'stamp', { gain: 0.9 }); }

  { const s0 = at('all', 7), w7 = W('seven', 7), wt = W('tons', 7);
    add('S19', s0, 'pull back to the full tower: counter 0 → 7,000 TONS; heavy thud + shake on "tons"', (lt, d, t, blit) => {
      const k = eio(clamp(lt / d)); pz(t, 0.9); pzOnly(); pzWalk.update(t, cam);
      shoot(PZ.scene, pzWalk.people, V3(-1.5, 3, 8), V3(-2.5, 2.5, 18), V3(0, 13, -38), V3(0, 14, -38), k, { ...LK.wide, fov: 48 }, FX.shake(t, wt, 0.08, 0.45));
      blit();
      FX.counter(ctx, 0, 7000, 540, 1050, clamp((t - w7) / Math.max(0.3, wt - w7)), (v) => Math.round(v).toLocaleString('en-US') + ' TONS', '#3E5FA8', 84);
      FX.arrow(ctx, 300, 960, 430, 640, clamp((t - wt) / 0.3), '#F2C230', 0.25);
    });
    cue(w7, 'tock', { gain: 0.4 }); cue(wt, 'thud', { gain: 1 }); }

  { const s0 = at('for', 7), ws = W('scrap', 7);
    add('S20', s0, 'hotel: the dealers leap with joy; SCRAP! burst + confetti on "scrap"', (lt, d, t, blit) => {
      const k = eo(clamp(lt / 0.3)); hotel(t);
      hrL.set({ mood: 'smug', armR: [20, 10], armL: [40, -110], look: [0.4, 0] });
      [hrP, hrD1].forEach((p, i) => p.set({ mood: 'laugh', legs: t > ws && ((t * 4 + i * 0.5) % 1) < 0.5 ? 'jump' : 'stand', armL: [155, 20], armR: [155, 20], bob: t > ws ? -Math.abs(Math.sin(t * 9 + i)) * 14 : 0 }));
      shoot(HR.scene, [hrL, hrP, hrD1], V3(0.0, 1.6, 3.8), V3(0.0, 1.55, 3.0), V3(0.0, 1.5, -2.1), null, k, { ...LK.room, fov: 46 });
      blit(); FX.confetti(ctx, t, ws); FX.burst(ctx, 540, 430, clamp((t - ws) / 0.2), 'SCRAP!', '#FFD43B', '#D8343F', 110);
    }, { whip: -1 });
    cue(ws, 'boing', { gain: 0.8 }); cue(ws + 0.25, 'boing', { gain: 0.5 }); }

  { const s0 = cut(8), wa = W('André', 8);
    add('S21', s0, 'spotlight swings onto Poisson, the room dims; name card on "André"', (lt, d, t, blit) => {
      const k = eio(clamp(lt / d)); hotel(t);
      hrP.set({ mood: 'happy', armL: [20, 10], armR: FX.gest(t, [40, -20], 6, 6), look: [0, 0], blink: FX.alive(t, 4).blink, bob: FX.alive(t, 4).bob });
      hrL.set({ mood: 'sly', look: [0.6, 0] }); hrD1.set({ mood: 'neutral', look: [-0.6, 0] });
      shoot(HR.scene, [hrP, hrL, hrD1], V3(0.4, 1.7, 3.0), V3(0.1, 1.7, 1.6), V3(0.0, 1.5, -2.2), null, k, { ...LK.room, fov: 44 });
      blit();
      const sx = lerp(900, 540, eo(clamp(lt / 0.4))); const g = ctx.createRadialGradient(sx, 820, 200, sx, 820, 700); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(8,6,14,0.7)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
      FX.card(ctx, 'ANDRÉ POISSON', 'THE BUYER', 540, 330, clamp((t - wa) / 0.3), '#2E5A44');
    });
    cue(s0 + 0.05, 'slide', { gain: 0.4 }); cue(wa, 'ding', { gain: 0.5 }); }

  { const s0 = at('wanted', 8), wb = W('badly', 8);
    add('S22', s0, 'dreamy close-up of Poisson: thought bubble with the tower, floating hearts, warm light leak', (lt, d, t, blit) => {
      const k = eio(clamp(lt / d)); hotel(t);
      hrP.set({ mood: t > wb ? 'laugh' : 'happy', armL: [60, -90], armR: [60, -90], look: [0.3, -0.5], blink: FX.alive(t).blink, bob: Math.sin(t * 3) * 4 });
      shoot(HR.scene, [hrP, hrL, hrD1], V3(0.15, 1.8, 1.4), V3(0.05, 1.78, 0.6), V3(0, 1.7, -2.2), null, k, { ...LK.room, fov: 42 });
      blit(); FX.lightLeak(ctx, t, 0.35);
      const p = eob(clamp((lt - 0.15) / 0.35));
      if (p > 0) { ctx.save(); ctx.translate(790, 360); ctx.scale(p, p); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 8;
        [[-170, 190, 18], [-125, 135, 28]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); });
        ctx.beginPath(); ctx.ellipse(0, 0, 170, 140, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.translate(0, 95); PA.drawTower2D(ctx, 190); ctx.restore(); }
      for (let i = 0; i < 6; i++) { const u = ((t * 0.5 + i / 6) % 1); FX.icon(ctx, 'heart', 220 + i * 120 + Math.sin(t * 2 + i) * 30, 1250 - u * 700, 0.35 + 0.2 * Math.sin(i), 1 - u); }
    }, { whip: 0, sfx: 'sparkle' });
  }

  { const s0 = cut(9), wp = W('paid', 9);
    add('S23', s0, 'Poisson holds out a fat stack of cash, Lustig rubs his hands; money icon on "paid"', (lt, d, t, blit) => {
      const k = eio(clamp(lt / d)); deal(t);
      hrP.set({ mood: 'happy', armR: [75, -20], holdR: PROPS.stack, v: 's', armL: [20, 10], look: [0.6, 0], blink: FX.alive(t).blink });
      hrL.set({ mood: 'smug', armL: [60, -110 + Math.sin(t * 16) * 15], armR: [60, -110 - Math.sin(t * 16) * 15], look: [-0.6, 0] });
      shoot(HR.scene, [hrP, hrL], V3(-0.6, 1.7, 3.2), V3(-0.2, 1.65, 2.4), V3(0, 1.45, -1.6), null, k, { ...LK.room, fov: 44 });
      blit(); FX.icon(ctx, 'money', 380, 560, 0.9, clamp((t - wp) / 0.25), t);
    });
    cue(wp, 'pop', { gain: 0.7 }); }

  { const s0 = at('a', 9), wb = W('bribe', 9);
    add('S24', s0, 'close on the money changing hands; BRIBE! burst + coins + flash on "bribe"', (lt, d, t, blit) => {
      const k = eio(clamp(lt / d)); deal(t);
      hrP.set({ mood: 'happy', armR: [85, -10], holdR: PROPS.stack, v: 's', armL: [20, 10], look: [0.6, 0] });
      hrL.set({ mood: t > wb ? 'laugh' : 'smug', armL: [75, -10], armR: [60, -110], look: [-0.6, 0] });
      shoot(HR.scene, [hrP, hrL], V3(0.5, 1.5, 1.8), V3(0.3, 1.5, 1.3), V3(0, 1.35, -1.6), null, k, { ...LK.room, fov: 44 }, FX.shake(t, wb, 0.04));
      blit(); FX.flash(ctx, t, wb, 0.18, '255,240,180'); FX.coins(ctx, t, wb, 540, 950, 16);
      FX.burst(ctx, 540, 420, clamp((t - wb) / 0.2), 'BRIBE!', '#8FD08A', '#1F1C33', 120);
    }, { whip: -1 });
    cue(wb, 'slam', { gain: 0.7 }); cue(wb + 0.05, 'ding', { gain: 0.8 }); }

  { const s0 = cut(10), wg = W('grabbed', 10), wc = W('cash', 10);
    add('S25', s0, 'Lustig SNATCHES the money (speed lines), holds the bills up laughing; punch-in on "cash"', (lt, d, t, blit) => {
      const k = eio(clamp(lt / d)); deal(t);
      const got = t > wg;
      hrP.set({ mood: got ? 'shock' : 'happy', armR: got ? [60, -40] : [85, -10], holdR: got ? null : PROPS.stack, v: got ? 'n' : 's', look: [0.6, 0] });
      hrL.set({ mood: got ? 'laugh' : 'smug', armR: got ? [150, 10] : [60, -100], holdR: got ? PROPS.cash(5) : null, v: got ? 'c' : 'n', armL: [20, 10], look: [-0.3, 0], bob: got ? -Math.abs(Math.sin(t * 8)) * 6 : 0 });
      const punch = eo(clamp((t - wc) / 0.22));
      shoot(HR.scene, [hrP, hrL], V3(0.3, 1.7, 2.8), mix(V3(0.35, 1.72, 2.2), V3(0.5, 1.9, 1.2), punch), V3(0.4, 1.6, -1.7), null, k, { ...LK.room, fov: 44 });
      blit(); FX.speedLines(ctx, t, clamp((t - wg) / 0.1) * (1 - clamp((t - wg - 0.35) / 0.3)), 640, 760);
      FX.sparkles(ctx, t, 760, 560, 150, 8, '#BFF5C0');
    });
    cue(wg, 'whoosh', { gain: 0.7 }); cue(wc, 'pop', { gain: 0.9 }); }

  { const s0 = cut(11), wq = W('quietly', 11);
    add('S26', s0, 'street: Lustig tiptoes away with a money purse, finger raised, sneaky steps', (lt, d, t, blit) => {
      const kk = clamp(lt / d), k = eio(kk); st(t, 0.9); stOnly(stL); stWalk.update(t, cam);
      const z = lerp(4, 2.4, kk);
      stL.at(0.3, Math.abs(Math.sin(t * 5)) * 0.06, z); stL.set({ legs: 'walk', phase: t * 5, mood: 'sly', armR: [40, -30], holdR: PROPS.purse, armL: [150, 30], v: 'p', look: [0.6, 0], lean: 8 });
      shoot(ST.scene, [stL, ...stWalk.people], V3(2.6, 1.6, z + 4.2), V3(2.6, 1.7, z + 3.8), V3(0.2, 1.4, z), null, k, { ...LK.field, fov: 46 });
      blit(); FX.icon(ctx, 'zzz', 700, 520, 0.7, clamp((t - wq) / 0.25), t);
    }, { whip: -1, sfx: null });
    [0.1, 0.4, 0.7].forEach((o) => cue(s0 + o, 'tock', { gain: 0.3 })); }

  { const s0 = at('skipped', 11), ws = W('skipped', 11);
    add('S27', s0, 'Lustig sprints away toward the tower, dust puffs, camera holds as he shrinks', (lt, d, t, blit) => {
      const kk = clamp(lt / d), k = eio(kk); st(t, 0.9); stOnly(stL); stWalk.update(t, cam);
      const z = lerp(2.0, -8, kk);
      stL.at(0.2, 0, z); stL.set({ legs: 'run', phase: t * 16, mood: 'laugh', armR: [60, -40], holdR: PROPS.purse, armL: [80, -60], v: 'p', lean: 14 });
      shoot(ST.scene, [stL, ...stWalk.people], V3(0.4, 1.5, 6.5), V3(0.3, 1.6, 6.2), V3(0.2, 1.4, 1), V3(0.1, 2.2, -16), k, { ...LK.field, fov: 46 });
      blit();
      for (let i = 0; i < 8; i++) { const u = clamp((lt - i * 0.06) / 0.5); if (u <= 0 || u >= 1) continue; ctx.save(); ctx.globalAlpha = 0.7 * (1 - u); ctx.fillStyle = '#E9D2A8'; ctx.beginPath(); ctx.arc(520 + (i % 3 - 1) * 60, 1700 - i * 90 + u * 40, 40 + u * 80, 0, 7); ctx.fill(); ctx.restore(); }
    });
    cue(ws, 'whoosh', { gain: 0.8 }); }

  { const s0 = cut(12);
    add('S28', s0, 'Poisson waits alone on the lawn under the rusty tower, tapping, question icon; tourists stroll past', (lt, d, t, blit) => {
      const k = eio(clamp(lt / d)); pz(t, 0.9); pzOnly(pzP); pzWalk.update(t, cam);
      pzP.at(0, 0, 2); pzP.set({ mood: 'worried', armL: [40, -110], armR: FX.gest(t, [60, -60], 8, 6), look: [-0.6, 0.2], bob: Math.abs(Math.sin(t * 7)) * -3, blink: FX.alive(t).blink });
      shoot(PZ.scene, [pzP, ...pzWalk.people], V3(-1.2, 2.2, 7.5), V3(-0.6, 1.9, 6.2), V3(0, 3, -6), V3(0, 1.5, 2), k, { ...LK.field, fov: 46 });
      blit(); FX.icon(ctx, 'question', 760, 560, 0.75, clamp((lt - 0.2) / 0.25), t);
    }, { whip: -1 });
  }

  { const s0 = at('embarrassed', 12) - 0.25, we = W('embarrassed', 12), wf = W('fooled', 12);
    add('S29', s0, 'Poisson turns red and hides his face; a passing tourist points and laughs on "fooled"', (lt, d, t, blit) => {
      const k = eio(clamp(lt / d)); pz(t, 0.9); pzOnly(pzP, pzD1); pzWalk.update(t, cam); pzWalk.people.forEach((p) => (p.group.visible = false));
      pzP.at(-0.4, 0, 2); const cover = t > we; pzP.tint(cover ? '#FFB3B3' : '#FFFFFF');
      pzP.set({ mood: cover ? 'sad' : 'worried', tears: cover ? 1 : 0, sweat: 1, armL: cover ? [150, 120] : [20, 10], armR: cover ? [150, 120] : [20, 10], look: [0, 0.4], bob: cover ? Math.sin(t * 20) * 2 : 0 });
      pzD1.at(0.55, 0, 1.7); pzD1.set({ mood: t > wf ? 'laugh' : 'neutral', armR: t > wf ? [95, 0] : [20, 10], armL: [40, -110], look: [-0.7, 0], bob: t > wf ? -Math.abs(Math.sin(t * 10)) * 6 : 0 });
      shoot(PZ.scene, [pzP, pzD1], V3(0.2, 1.7, 6.6), V3(0.1, 1.65, 5.4), V3(0, 1.45, 1.9), null, k, { ...LK.field, fov: 44 });
      blit(); pzP.tint('#FFFFFF');
      FX.icon(ctx, 'sweat', 360, 560, 0.6, clamp((t - we) / 0.2), t);
      if (t > wf) FX.burst(ctx, 800, 470, clamp((t - wf) / 0.2), 'HA HA!', '#FFFFFF', '#1F1C33', 92, 0.1);
    });
    cue(we, 'slide', { gain: 0.4 }); cue(wf, 'boing', { gain: 0.6 }); }

  { const s0 = cut(13), wn = W('never', 13);
    add('S30', s0, 'a French policeman (kepi) strolls past; Poisson freezes with a nervous look', (lt, d, t, blit) => {
      const kk = clamp(lt / d), k = eio(kk); pz(t, 0.9); pzOnly(pzP, pzCop); pzWalk.update(t, cam);
      pzP.at(-0.5, 0, 2); pzCop.at(lerp(1.6, 0.55, kk), 0, 1.7);
      pzCop.set({ legs: 'walk', phase: t * 7, mood: 'happy', armL: [20, 10], armR: FX.gest(t, [30, 0], 10, 4), look: [-0.6, 0], blink: FX.alive(t).blink });
      pzP.set({ mood: t > wn ? 'worried' : 'neutral', sweat: 1, look: [-0.8, 0.3], armL: [20, 10], armR: [20, 10] });
      shoot(PZ.scene, [pzP, pzCop, ...pzWalk.people], V3(0.1, 1.7, 7.0), V3(0.0, 1.65, 5.8), V3(0.0, 1.45, 1.8), null, k, { ...LK.field, fov: 44 });
      blit();
    }, { whip: -1 });
  }

  { const s0 = at('the', 13), wp = W('police', 13);
    add('S31', s0, 'close on Poisson: hand over his mouth, red ✕ + NOT A WORD card on "police"', (lt, d, t, blit) => {
      const k = eo(clamp(lt / 0.35)); pz(t, 0.9); pzOnly(pzP, pzCop); pzWalk.update(t, cam);
      pzP.at(-0.5, 0, 2); pzCop.at(0.5, 0, 1.7);
      pzP.set({ mood: 'worried', sweat: 1, armR: [140, 110], armL: [20, 10], look: [0.6, 0] }); pzCop.set({ mood: 'neutral', look: [-0.6, 0] });
      shoot(PZ.scene, [pzP, pzCop], V3(-0.4, 1.55, 4.4), V3(-0.45, 1.55, 3.7), V3(-0.5, 1.42, 2), null, k, { ...LK.field, fov: 42 });
      blit(); FX.icon(ctx, 'cross', 760, 500, 0.9, clamp((t - wp) / 0.2), t); FX.card(ctx, 'NOT A WORD', null, 540, 330, clamp((t - wp) / 0.3), '#1F1C33', '#D8343F');
    }, { whip: 0 });
    cue(wp, 'thud', { gain: 0.6 }); }

  { const s0 = cut(14), wb = W('back', 14);
    add('S32', s0, 'street: Lustig struts back toward camera, tips his top hat on "back"; sparkle', (lt, d, t, blit) => {
      const kk = clamp(lt / d), k = eio(kk); st(t, 0.9); stOnly(stL); stWalk.update(t, cam);
      const walking = t < wb; stL.at(0, 0, lerp(-1.5, 1.2, eo(kk)));
      stL.set({ legs: walking ? 'walk' : 'stand', phase: t * 8, mood: walking ? 'smug' : 'sly', armR: walking ? [20, 10] : [150, 20], armL: [20, 10], blink: FX.alive(t).blink });
      shoot(ST.scene, [stL, ...stWalk.people], V3(0.4, 1.4, 7.5), V3(0.1, 1.7, 5.2), V3(0, 1.6, 0), null, k, { ...LK.field, fov: 44 });
      blit(); if (t > wb) FX.sparkles(ctx, t, 540, 560, 130, 8);
      FX.card(ctx, 'LUSTIG', 'IS BACK', 540, 330, clamp((t - wb) / 0.3), '#3B3346', '#F2C230');
    });
    cue(wb, 'ding', { gain: 0.6 }); }

  { const s0 = cut(15), we = W('Eiffel', 15);
    add('S33', s0, 'Lustig next to a FOR SALE signboard, points up at the tower; camera cranes up behind', (lt, d, t, blit) => {
      const k = eio(clamp(lt / d)); pz(t, 0.9); sale(true); pzOnly(pzL); pzWalk.update(t, cam);
      pzL.at(-0.35, 0, 2); pzL.set({ mood: 'sly', armR: t > we ? [160, 10] : [100, -10], armL: [20, 10], blink: FX.alive(t).blink, talk: talk(t) * 0.4 });
      shoot(PZ.scene, [pzL, ...pzWalk.people], V3(0.1, 1.55, 6.0), V3(0.3, 2.0, 7.6), V3(0.1, 1.4, 2), V3(0.1, 3.2, -10), k, { ...LK.field, fov: 46 });
      sale(false); blit();
      FX.arrow(ctx, 330, 900, 470, 300, clamp((t - we) / 0.35), '#FFFFFF', -0.2);
    }, { whip: -1 });
    cue(we, 'pop', { gain: 0.5 }); }

  { const s0 = at('all', 15), wa = W('again', 15);
    add('S34', s0, 'AGAIN! SALE #2 stamp + confetti + flash on "again"; Lustig laughs; iris-out at the end', (lt, d, t, blit) => {
      const k = eio(clamp(lt / Math.min(d, 1.4))); pz(t, 0.9); sale(true); pzOnly(pzL); pzWalk.update(t, cam); confPZ.update(t, wa);
      pzL.at(-0.35, 0, 2); pzL.set({ mood: t > wa ? 'laugh' : 'sly', armR: [100, -10], armL: t > wa ? [150, 20] : [20, 10], blink: FX.alive(t).blink, bob: t > wa ? -Math.abs(Math.sin(t * 6)) * 6 : 0 });
      shoot(PZ.scene, [pzL, ...pzWalk.people], V3(0.2, 1.6, 6.8), V3(0.15, 1.6, 6.1), V3(0.1, 1.45, 2), null, k, { ...LK.field, fov: 44 }, FX.shake(t, wa, 0.05));
      sale(false); blit();
      FX.flash(ctx, t, wa, 0.2); FX.confetti(ctx, t, wa, 120);
      PA.stamp(ctx, 'AGAIN!', 540, 420, clamp((t - wa) / 0.16), '#C8283A', 'SALE #2');
      FX.iris(ctx, clamp((t - (T.dur - 0.9)) / 0.7), 470, 830);
    }, { whip: 0 });
    cue(wa, 'stamp', { gain: 1 }); cue(wa + 0.2, 'boing', { gain: 0.6 }); cue(T.dur - 0.85, 'slide', { gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
