// THE MAN WHO SOLD THE EIFFEL TOWER (Paris, 1925): the shot list (Tall Tale 3D).
// A shot: { id, at, note, draw(lt, d, t, blit) }. cut(i) = just before line i, Wd('word', i) = when that word is said.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import * as PA from './core/paris.js';
import { Toon, PROPS } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);

// the cast (original cartoon designs)
const LOOK = {
  lustig: { body: '#3B3346', hat: 'tophat', hatCol: '#1F1C33', neck: 'bowtie', neckCol: '#D8343F', pattern: 'vest', patCol: '#7A2E3A', extra: ['mustache'] },
  poisson: { body: '#7FA36A', hat: 'bowler', hatCol: '#5A4428', neck: 'tie', neckCol: '#3E5FA8', extra: ['glasses', 'blush'] },
  dealer1: { body: '#B5553C', hat: 'cap', hatCol: '#5A4428', neck: 'scarf', neckCol: '#F2C230', extra: ['mustache'] },
  dealer2: { body: '#5FA39A', hat: 'boater', hatCol: '#E8C77A', band: '#B5372E', neck: 'collar', extra: ['freckles'] },
  cop: { body: '#2E3F7E', hat: 'kepi', hatCol: '#2E3F6E', neck: 'collar', pattern: 'vest', patCol: '#24305E', extra: ['mustache'] },
};
const person = (k, opts) => new Toon({ ...LOOK[k], extra: [...(LOOK[k].extra || [])] }, opts);

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.06);
  const cam = camera(36);
  const LK = { field: { bloom: 0.22, aperture: 0.001, maxblur: 0.007 }, wide: { bloom: 0.2, aperture: 0.0003, maxblur: 0.004 }, room: { bloom: 0.3, aperture: 0.001, maxblur: 0.008 } };
  const shoot = (scene, people, from, to, at, at2, k, look, focus) => {
    if (cam.fov !== (look.fov || 36)) { cam.fov = look.fov || 36; cam.updateProjectionMatrix(); }
    cam.position.copy(mix(from, to, k)); cam.lookAt(at2 ? mix(at, at2, k) : at);
    people.forEach((p) => p.face(cam));
    E.render(scene, cam, { ...look, focus: focus ?? cam.position.distanceTo(at2 ? mix(at, at2, k) : at) });
  };

  // ── sets ──
  const PZ = PA.parisPlaza(E);
  const pzL = person('lustig'), pzP = person('poisson'), pzCop = person('cop');
  [pzL, pzP, pzCop].forEach((p) => PZ.scene.add(p.group));
  const pzAll = [pzL, pzP, pzCop]; const pzOnly = (...v) => pzAll.forEach((p) => (p.group.visible = v.includes(p)));

  const ST = PA.parisStreet(E);
  ST.people.forEach((p) => (p.group.visible = false));
  const stL = person('lustig'), stP = person('poisson'), stD1 = person('dealer1'), stD2 = person('dealer2'), stCop = person('cop');
  const stAll = [stL, stP, stD1, stD2, stCop]; stAll.forEach((p) => ST.scene.add(p.group));
  const stOnly = (...v) => stAll.forEach((p) => (p.group.visible = v.includes(p)));

  // hotel room (Hotel de Crillon salon)
  const HR = WD.interior(E, { w: 7, depth: 6, wall: '#7A1F2A', motif: '#9A3A3A', ceiling: '#3A2A20', floor: '#7A3E24', signText: null, counterOn: false, litter: false, picture: true });
  const hdesk = PR.desk(2.4); hdesk.position.set(0, 0, -3.6); HR.scene.add(hdesk);
  { const sb = WD.signBoard('HOTEL DE CRILLON', { w: 2.8, h: 0.42, bg: '#2A2638', fg: '#E2B33C' }); sb.position.set(0, 3.55, -5.88); HR.scene.add(sb); }
  const hrL = person('lustig'), hrP = person('poisson'), hrD1 = person('dealer1'), hrD2 = person('dealer2');
  const hrAll = [hrL, hrP, hrD1, hrD2]; hrAll.forEach((p) => HR.scene.add(p.group));

  // Lustig's little office (blue)
  const OF = WD.interior(E, { w: 6, depth: 5, wall: '#2E4E6E', motif: '#3E6088', ceiling: '#24324A', floor: '#8A5A3A', signText: null, counterOn: false, litter: true, picture: false });
  const odesk = PR.desk(2.2); odesk.position.set(0, 0, -2.2); OF.scene.add(odesk);
  { const mp = PR.poster(['MINISTRY', 'OF POSTS', '(TOTALLY REAL)'], { w: 1.4, h: 1.6 }); mp.position.set(-1.9, 2.2, -4.87); OF.scene.add(mp); }
  const ofL = person('lustig'); OF.scene.add(ofL.group);

  const tower = PZ.tower;
  const saleSign = WD.signBoard('FOR SALE', { w: 1.3, h: 0.5, bg: '#F2D37A', fg: '#1F1C33' }); saleSign.position.set(0.7, 2.05, 2.05); saleSign.visible = false; PZ.scene.add(saleSign);
  const salePost = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.85, 0.08), WD.mat({ color: '#9A6A43' })); salePost.position.set(0.7, 0.92, 2.0); salePost.castShadow = true; salePost.visible = false; PZ.scene.add(salePost);
  const resetPZ = () => { tower.rust(0); };
  const sale = (on) => { saleSign.visible = salePost.visible = on; };

  // ── 1 · "In 1925, a con man sold the Eiffel Tower" (fly in to the tower; Lustig + Poisson shake on it; SOLD stamp) ──
  { const st = cut(0), wcon = Wd('con', 0), wsold = Wd('sold', 0);
    add({ id: 'S01', at: st, note: 'fly in down the lawn toward the tower; Lustig (top hat) and Poisson (bowler) in front; SOLD stamp on "sold"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); resetPZ(); pzOnly(pzL, pzP);
      pzL.at(-0.55, 0, 2); pzP.at(0.55, 0, 2);
      const shake = t > wsold - 0.1;
      pzL.set({ mood: t > wcon ? 'sly' : 'smug', armR: shake ? [70, 0] : [20, 10], armL: [20, 10], blink: blink(t), look: [0.4, 0] });
      pzP.set({ mood: shake ? 'laugh' : 'happy', armL: shake ? [70, 0] : [20, 10], armR: [20, 10], look: [-0.4, 0], blink: blink(t, 1) });
      shoot(PZ.scene, [pzL, pzP], V3(1.5, 4.0, 20), V3(0.2, 1.7, 7.2), V3(0, 6, -20), V3(0, 2.6, 0), k, { ...LK.wide, fov: 44 });
      blit();
      PA.stamp(ctx, 'SOLD!', 540, 470, clamp((t - wsold) / 0.18));
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.6 }); cue(Wd('nineteen', 0), 'ding', { gain: 0.6 }); cue(wsold, 'stamp', { gain: 1 }); }

  // ── 2 · "to a scrap metal dealer." (Poisson close-up, thrilled; pill SCRAP DEALER) ──
  { const st = cut(1), ws = Wd('scrap', 1);
    add({ id: 'S02', at: st, note: 'push in on Poisson beaming in front of the tower; SCRAP DEALER pill on "scrap"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); resetPZ(); pzOnly(pzP);
      pzP.at(0, 0, 2); pzP.set({ mood: 'laugh', armL: [140, 30], armR: [140, 30], bob: Math.sin(t * 8) * 6, blink: blink(t) });
      shoot(PZ.scene, [pzP], V3(0.6, 1.4, 6.4), V3(0.2, 1.6, 4.9), V3(0, 1.9, -6), V3(0, 1.5, 2), k, { ...LK.field, fov: 44 });
      blit();
      PA.pill(ctx, 'SCRAP DEALER', 540, 380, clamp((t - ws) / 0.25), '#3E5FA8');
    } });
    cue(st, 'whoosh'); cue(ws, 'pop', { gain: 0.8 }); }

  // ── 3 · "See, Victor Lustig read that the tower was rusting" (Lustig reads a newspaper on the Paris street) ──
  { const st = cut(2), wn = Wd('Victor', 2), wr = Wd('rusting', 2);
    add({ id: 'S03', at: st, note: 'Paris street, the tower at the end; Lustig reads a newspaper, eyebrows up on "rusting"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); stOnly(stL); ST.tower.rust(0);
      stL.at(-1.2, 0, 2.5);
      stL.set({ mood: t > wr ? 'sly' : 'neutral', armR: [70, -50], armL: [70, -50], holdR: PROPS.paper('RUSTING!'), v: 'news', look: [0.3, 0.3], blink: blink(t) });
      shoot(ST.scene, [stL], V3(0.6, 1.8, 8.5), V3(-0.2, 1.7, 6.2), V3(-0.4, 3.5, -40), V3(-1.2, 1.5, 2.5), k, { ...LK.field, fov: 44 });
      blit();
      PA.pill(ctx, 'VICTOR LUSTIG', 540, 330, clamp((t - wn) / 0.25), '#1F1C33');
    } });
    cue(st, 'whoosh'); cue(wn, 'ding', { gain: 0.5 }); cue(wr, 'boing', { gain: 0.5 }); }

  // ── 4 · "and cost Paris a fortune to fix." (crane up the tower as it rusts; REPAIRS $$$ pill) ──
  { const st = cut(3), wf = Wd('fortune', 3);
    add({ id: 'S04', at: st, note: 'low angle crane up the tower; it goes rusty orange; REPAIRS: $$$$ pill on "fortune"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); pzOnly(); tower.rust(clamp(lt / d) * 0.9);
      shoot(PZ.scene, [], V3(1.5, 1.6, -12), V3(0.8, 2.2, -19), V3(0, 8, -38), V3(0, 22, -38), k, { ...LK.wide, aperture: 0, fov: 50 });
      blit();
      PA.pill(ctx, 'REPAIRS: $$$$', 540, 1000, clamp((t - wf) / 0.25), '#C8283A', 72);
    } });
    cue(st, 'whoosh'); cue(wf, 'ding', { gain: 0.8 }); }

  // ── 5 · "So he printed fake government letters," (Lustig at a desk with letters; OFFICIAL stamp, "(not really)") ──
  { const st = cut(4), wfake = Wd('fake', 4);
    add({ id: 'S05', at: st, note: 'Lustig behind a desk in a little office, holds up letters, winks; OFFICIAL stamp with (NOT REALLY) on "fake"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d));
      ofL.at(0, 0, -2.9);
      ofL.set({ mood: t > wfake ? 'sly' : 'smug', armR: [110, -20], holdR: PROPS.letters, armL: [20, 10], v: 'l', blink: t > wfake + 0.3 && t < wfake + 0.5 ? 1 : 0, talk: talk(t) * 0.3 });
      shoot(OF.scene, [ofL], V3(0.4, 1.75, 2.0), V3(0.1, 1.65, 0.9), V3(0, 1.5, -3), null, k, { ...LK.room, fov: 44 });
      blit();
      PA.stamp(ctx, 'OFFICIAL', 540, 470, clamp((t - wfake) / 0.18), '#C8283A', '(NOT REALLY)');
    } });
    cue(st, 'whoosh'); cue(wfake, 'stamp', { gain: 1 }); }

  // ── 6 · "invited scrap dealers to a fancy hotel," (three dealers walk up to the HOTEL DE CRILLON) ──
  { const st = cut(5), wh = Wd('hotel', 5);
    add({ id: 'S06', at: st, note: 'street: three scrap dealers stroll along the boardwalk to the HOTEL DE CRILLON front; camera pans with them', draw(lt, d, t, blit) {
      const kk = clamp(lt / d), k = eio(kk); stOnly(stP, stD1, stD2); ST.tower.rust(0.9);
      const z0 = lerp(11.5, 7.6, kk);
      [stP, stD1, stD2].forEach((p, i) => { p.at(4.7 - i * 0.05, 0.18, z0 + i * 1.0); p.set({ legs: 'walk', phase: t * 8 + i, mood: t > wh ? 'happy' : ['proud', 'neutral', 'happy'][i], armL: [20, 10], armR: [20, 10], blink: blink(t, i) }); });
      shoot(ST.scene, [stP, stD1, stD2], V3(1.4, 1.8, 15.5), V3(1.0, 1.9, 13.0), V3(4.6, 1.5, 10.5), V3(5.0, 2.0, 7.5), k, { ...LK.field, fov: 46 });
      blit();
    } });
    cue(st, 'whoosh'); [0.2, 0.55, 0.9, 1.25, 1.6, 1.95].forEach((o) => cue(st + o, 'tock', { gain: 0.3 })); cue(wh, 'ding', { gain: 0.6 }); }

  // ── 7 · "and told them a secret:" (hotel salon; Lustig leans in, finger up; dealers lean in) ──
  const hotel = () => { hrAll.forEach((p) => (p.group.visible = true)); hrD2.group.visible = false; hrL.at(-0.75, 0, -2.0); hrP.at(0.0, 0, -2.2); hrD1.at(0.75, 0, -2.0); };
  { const st = cut(6), ws = Wd('secret', 6);
    add({ id: 'S07', at: st, note: 'hotel salon: Lustig whispers with a finger up, the three dealers lean in; slow push-in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); hotel();
      hrL.set({ mood: 'sly', armR: [150, 20], armL: [20, 10], lean: 6, talk: talk(t) * 0.5, look: [0, 0.2] });
      [hrP, hrD1].forEach((p, i) => p.set({ mood: t > ws ? 'happy' : 'neutral', lean: -6, look: [-0.6, 0], armL: [20, 10], armR: [20, 10], blink: blink(t, i) }));
      shoot(HR.scene, [hrL, hrP, hrD1], V3(0.2, 1.8, 4.0), V3(0.0, 1.7, 3.0), V3(0.0, 1.45, -2.1), null, k, { ...LK.room, fov: 46 });
      blit();
    } });
    cue(st, 'whoosh'); cue(ws, 'sparkle', { gain: 0.5 }); }

  // ── 8 · "Paris was selling the tower, all 7,000 tons of it," (the tower with a FOR SALE stamp; 7,000 TONS pill) ──
  const wScrap = Wd('scrap', 7);
  { const st = cut(7), wsell = Wd('selling', 7), w7 = Wd('seven', 7);
    add({ id: 'S08', at: st, note: 'slow pull back from the rusty tower: FOR SALE stamp on "selling", 7,000 TONS pill on "seven"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); pzOnly(); tower.rust(0.9);
      shoot(PZ.scene, [], V3(0, 6, -6), V3(-3, 4, 6), V3(0, 15, -38), V3(0, 14, -38), k, { ...LK.wide, aperture: 0, fov: 50 });
      blit();
      PA.stamp(ctx, 'FOR SALE', 540, 420, clamp((t - wsell) / 0.18), '#2E7D4A');
      PA.pill(ctx, '7,000 TONS', 540, 1050, clamp((t - w7) / 0.25), '#3E5FA8', 76);
    } });
    cue(st, 'whoosh'); cue(wsell, 'stamp', { gain: 0.9 }); cue(w7, 'pop', { gain: 0.8 }); }

  // ── 9 · "for scrap!" (dealers jump with joy) ──
  { const st = wScrap - 0.25;
    add({ id: 'S09', at: st, note: 'hotel: punch-in on the three dealers jumping with joy, Lustig smug', draw(lt, d, t, blit) {
      const k = eo(clamp(lt / 0.3)); hotel();
      hrL.set({ mood: 'smug', armR: [20, 10], armL: [20, 10], look: [0.4, 0] });
      [hrP, hrD1].forEach((p, i) => p.set({ mood: 'laugh', legs: (lt + i * 0.1) % 0.5 < 0.25 ? 'jump' : 'stand', armL: [150, 20], armR: [150, 20] }));
      shoot(HR.scene, [hrL, hrP, hrD1], V3(0.0, 1.7, 3.6), V3(0.0, 1.6, 2.6), V3(0.0, 1.45, -2.1), null, k, { ...LK.room, fov: 46 });
      blit();
    } });
    cue(st + 0.15, 'boing', { gain: 0.7 }); cue(st + 0.4, 'boing', { gain: 0.5 }); }

  // ── 10 · "One dealer, André Poisson, wanted the tower so badly" (Poisson dreamy, little tower in a thought bubble) ──
  { const st = cut(8), wn = Wd('André', 8), wb = Wd('badly', 8);
    add({ id: 'S10', at: st, note: 'Poisson close-up, dreamy, thought bubble with a little tower; name pill on "André"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); hotel();
      hrP.set({ mood: t > wb ? 'laugh' : 'happy', armL: [60, -90], armR: [60, -90], look: [0.3, -0.5], blink: blink(t) });
      hrD1.set({ mood: 'neutral', look: [-0.6, 0] }); hrL.set({ mood: 'sly', look: [0.6, 0] });
      shoot(HR.scene, [hrP, hrL, hrD1], V3(0.1, 1.75, 1.6), V3(0.0, 1.7, 0.6), V3(0.0, 1.65, -2.2), null, k, { ...LK.room, fov: 44 });
      blit();
      PA.pill(ctx, 'ANDRÉ POISSON', 540, 1080, clamp((t - wn) / 0.25), '#2E7D4A');
      const p = eob(clamp((lt - 0.4) / 0.35));
      if (p > 0) { ctx.save(); ctx.translate(800, 330); ctx.scale(p, p); ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 8;
        [[-150, 160, 18], [-110, 110, 28]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke(); });
        ctx.beginPath(); ctx.ellipse(0, 0, 150, 120, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#8B6B52'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-55, 85); ctx.quadraticCurveTo(-12, 20, -6, -90); ctx.lineTo(6, -90); ctx.quadraticCurveTo(12, 20, 55, 85); ctx.lineTo(28, 85); ctx.quadraticCurveTo(0, 50, -28, 85); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillRect(-34, 10, 68, 10); ctx.strokeRect(-34, 10, 68, 10);
        ctx.fillStyle = '#E8475F'; [[-95, -50], [90, -40]].forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(x, y + 14); ctx.bezierCurveTo(x - 26, y - 6, x - 10, y - 24, x, y - 8); ctx.bezierCurveTo(x + 10, y - 24, x + 26, y - 6, x, y + 14); ctx.fill(); });
        ctx.restore(); }
    } });
    cue(st, 'whoosh'); cue(st + 0.45, 'pop', { gain: 0.6 }); cue(wn, 'ding', { gain: 0.5 }); }

  // ── 11 · "he even paid Lustig a bribe on top." (Poisson hands over a stack of cash; + A BRIBE pill) ──
  const deal = () => { hrAll.forEach((p) => (p.group.visible = p === hrP || p === hrL)); hrP.at(-0.6, 0, -1.5); hrL.at(0.5, 0, -1.6); };
  { const st = cut(9), wbr = Wd('bribe', 9);
    add({ id: 'S11', at: st, note: 'Poisson holds out a stack of cash, Lustig rubs his hands; + A BRIBE pill on "bribe"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); deal();
      hrP.set({ mood: 'happy', armR: [75, -20], holdR: PROPS.stack, v: 's', armL: [20, 10], look: [0.6, 0], blink: blink(t) });
      hrL.set({ mood: t > wbr ? 'laugh' : 'smug', armL: [60, -110 + Math.sin(t * 16) * 15], armR: [60, -110 - Math.sin(t * 16) * 15], look: [-0.6, 0] });
      shoot(HR.scene, [hrP, hrL], V3(0.2, 1.7, 3.4), V3(0, 1.65, 2.6), V3(0, 1.4, -1.5), null, k, { ...LK.room, fov: 44 });
      blit();
      PA.pill(ctx, '+ A BRIBE', 540, 380, clamp((t - wbr) / 0.25), '#2E7D4A', 72);
    } });
    cue(st, 'whoosh'); cue(wbr, 'ding', { gain: 0.9 }); }

  // ── 12 · "Lustig grabbed the cash" (Lustig grabs the money, punch-in on "cash") ──
  { const st = cut(10), wc = Wd('cash', 10);
    add({ id: 'S12', at: st, note: 'Lustig snatches the cash and holds it up, laughing; punch-in on "cash"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); deal();
      const got = t > wc - 0.15;
      hrP.set({ mood: 'happy', armR: got ? [20, 10] : [75, -20], holdR: got ? null : PROPS.stack, v: got ? 'n' : 's', look: [0.6, 0] });
      hrL.set({ mood: got ? 'laugh' : 'smug', armR: got ? [140, 10] : [60, -100], holdR: got ? PROPS.cash(4) : null, v: got ? 'c' : 'n', armL: [20, 10], look: [-0.3, 0] });
      const punch = eo(clamp((t - wc) / 0.22));
      shoot(HR.scene, [hrP, hrL], V3(0.3, 1.7, 2.8), mix(V3(0.35, 1.7, 2.2), V3(0.45, 1.8, 1.4), punch), V3(0.3, 1.55, -1.6), null, k, { ...LK.room, fov: 44 });
      blit();
    } });
    cue(st, 'whoosh'); cue(wc, 'pop', { gain: 0.9 }); }

  // ── 13 · "and quietly skipped town." (Lustig sneaks off down the street with the money purse) ──
  { const st = cut(11);
    add({ id: 'S13', at: st, note: 'street: Lustig sneaks away down the road with a money purse, camera follows, tower ahead', draw(lt, d, t, blit) {
      const kk = clamp(lt / d), k = eio(kk); stOnly(stL); ST.tower.rust(0.9);
      const z = lerp(4, -2.5, kk);
      stL.at(0.3, 0, z); stL.set({ legs: 'walk', phase: t * 10, mood: 'sly', armR: [40, -30], holdR: PROPS.purse, armL: [150, 30], v: 'p', look: [0.6, 0] });
      shoot(ST.scene, [stL], V3(2.4, 1.7, z + 4.6), V3(2.6, 1.8, z + 4.2), V3(0.2, 1.5, z), V3(0, 2.6, z - 10), k, { ...LK.field, fov: 46 });
      blit();
    } });
    cue(st, 'whoosh'); [0.1, 0.35, 0.6, 0.85, 1.1].forEach((o) => cue(st + o, 'tock', { gain: 0.35 })); }

  // ── 14 · "But Poisson was so embarrassed about being fooled" (Poisson alone at the tower, covers his face) ──
  { const st = cut(12), we = Wd('embarrassed', 12);
    add({ id: 'S14', at: st, note: 'Poisson alone on the lawn under the tower, red-faced, covers his face on "embarrassed"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); pzOnly(pzP); tower.rust(0.9);
      pzP.at(0, 0, 2);
      const cover = t > we;
      pzP.set({ mood: cover ? 'sad' : 'worried', tears: cover ? 1 : 0, sweat: 1, armL: cover ? [150, 120] : [20, 10], armR: cover ? [150, 120] : [20, 10], look: [0, 0.4] });
      shoot(PZ.scene, [pzP], V3(-0.4, 1.8, 5.8), V3(-0.1, 1.7, 4.7), V3(0, 2.2, -6), V3(0, 1.5, 2), k, { ...LK.field, fov: 44 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(we, 'slide', { dur: 0.6, gain: 0.4 }); }

  // ── 15 · "he never told the police." (a policeman strolls past; Poisson smiles nervously) ──
  { const st = cut(13), wp = Wd('police', 13);
    add({ id: 'S15', at: st, note: 'a French policeman (kepi) strolls past; Poisson freezes, sweats; NOT A WORD pill on "police"', draw(lt, d, t, blit) {
      const kk = clamp(lt / d), k = eio(kk); pzOnly(pzP, pzCop); tower.rust(0.9);
      pzP.at(-0.5, 0, 2); pzCop.at(lerp(1.5, 0.6, kk), 0, 1.7);
      pzCop.set({ legs: 'walk', phase: t * 7, mood: 'neutral', armL: [20, 10], armR: [20, 10], look: [-0.6, 0] });
      pzP.set({ mood: 'worried', sweat: 1, look: [0.7, 0], armL: [20, 10], armR: [20, 10] });
      shoot(PZ.scene, [pzP, pzCop], V3(0.1, 1.7, 7.0), V3(0.0, 1.65, 5.8), V3(0.0, 1.45, 1.8), null, k, { ...LK.field, fov: 44 });
      blit();
      PA.pill(ctx, 'NOT A WORD', 540, 380, clamp((t - wp) / 0.25), '#1F1C33');
    } });
    cue(st, 'whoosh'); cue(wp, 'boing', { gain: 0.6 }); }

  // ── 16 · "So Lustig came back," (Lustig strolls back up the street, tips his hat) ──
  { const st = cut(14), wb = Wd('back', 14);
    add({ id: 'S16', at: st, note: 'street: Lustig walks back toward camera, tips his top hat on "back"', draw(lt, d, t, blit) {
      const kk = clamp(lt / d), k = eio(kk); stOnly(stL); ST.tower.rust(0.9);
      const walking = t < wb;
      stL.at(0, 0, lerp(-1.5, 1.2, eo(kk))); stL.set({ legs: walking ? 'walk' : 'stand', phase: t * 8, mood: walking ? 'smug' : 'sly', armR: walking ? [20, 10] : [150, 20], armL: [20, 10], blink: blink(t) });
      shoot(ST.scene, [stL], V3(0.2, 1.6, 7.5), V3(0.1, 1.7, 5.4), V3(0, 1.6, 0), null, k, { ...LK.field, fov: 44 });
      blit();
    } });
    cue(st, 'whoosh'); cue(wb, 'ding', { gain: 0.6 }); }

  // ── 17 · "and tried to sell the Eiffel Tower all over again." (FOR SALE sign under the tower; AGAIN! stamp) ──
  { const st = cut(15), wag = Wd('again', 15);
    add({ id: 'S17', at: st, note: 'Lustig on the lawn holds up a FOR SALE sign under the tower; pull back; AGAIN! stamp on "again"; holds for the outro', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / Math.min(d, 3.2))); pzOnly(pzL); tower.rust(0.9); sale(true);
      pzL.at(-0.35, 0, 2); pzL.set({ mood: t > wag ? 'laugh' : 'sly', armR: [100, -10], armL: [20, 10], blink: blink(t) });
      shoot(PZ.scene, [pzL], V3(0.15, 1.7, 5.8), V3(0.2, 1.9, 7.0), V3(0.15, 1.7, 2), V3(0.3, 3.0, -10), k, { ...LK.wide, fov: 46 });
      sale(false); blit();
      PA.stamp(ctx, 'AGAIN!', 540, 430, clamp((t - wag) / 0.18), '#C8283A', 'SALE #2');
    } });
    cue(st, 'whoosh'); cue(wag, 'stamp', { gain: 1 }); cue(wag + 0.25, 'boing', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
