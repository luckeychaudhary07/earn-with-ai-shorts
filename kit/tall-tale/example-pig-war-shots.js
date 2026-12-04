// THE WAR STARTED BY A PIG (San Juan Island, 1859): the shot list (Tall Tale 3D).
// A shot: { id, at, note, draw(lt, d, t, blit) }. cut(i) = just before line i, Wd('word', i) = when that word is said.
import * as THREE from 'three';
import { ctx, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import * as PR from './core/props.js';
import * as PW from './core/pigwar.js';
import { Toon, PROPS } from './core/toon.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const mix = (a, b, k) => a.clone().lerp(b, k);
const talk = (t, on = 1) => (on ? 0.25 + 0.75 * Math.abs(Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 5.3)) : 0);
const blink = (t, off = 0) => (((t + off) % 3.3) < 0.12 ? 1 : 0);

// the cast (original characters)
const LOOK = {
  yank: { body: '#3E5FA8', hat: 'kepi', hatCol: '#2E3F6E', neck: 'collar', pattern: 'vest', patCol: '#2E3F6E' },
  brit: { body: '#C8283A', hat: 'shako', hatCol: '#26232E', neck: 'collar', pattern: 'vest', patCol: '#F4EFE4' },
  farmer: { body: '#E3C16F', pattern: 'overalls', patCol: '#3E5FA8', hat: 'boater', hatCol: '#E8C77A', band: '#B5372E', extra: ['freckles'] },
  owner: { body: '#8A6A3A', hat: 'bowler', hatCol: '#3B3346', neck: 'bowtie', neckCol: '#D8343F', pattern: 'vest', patCol: '#5A4428', extra: ['mustache'] },
  officer: { body: '#2A3550', hat: 'tophat', hatCol: '#1F1C33', neck: 'bowtie', neckCol: '#C8283A', dots: 1, extra: ['monocle', 'mustache'] },
  kaiser: { body: '#2E4E8A', hat: 'crown', hatCol: '#E8B832', neck: 'collar', pattern: 'vest', patCol: '#E2B33C', extra: ['mustache'], mustacheCol: '#E9E4DA' },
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

  // ── the island (day) ─────────────────────────────────────────────
  const IS = PW.island(E);
  const cabin = PR.house({ wall: '#F2E6CF', roof: '#B5553C', door: '#3C6FB6' }); cabin.position.set(-4, 0, -6); IS.scene.add(cabin);
  const farm = PR.house({ wall: '#F2C9D6', roof: '#3E5FA8', door: '#D8343F' }); farm.position.set(13, 0, -9); farm.rotation.y = -0.45; IS.scene.add(farm);
  { const f = PW.fence(9); f.position.set(6, 0, -2.2); f.rotation.y = -0.3; IS.scene.add(f); }
  const patch = PW.potatoPatch(4, 4.6); patch.position.set(-4, 0, -1); IS.scene.add(patch);
  const usFlag = PW.flagpole('us', 6.5); usFlag.position.set(-9, 0, -3); IS.scene.add(usFlag);
  const ukFlag = PW.flagpole('uk', 6.5); ukFlag.position.set(8, 0, -3.5); IS.scene.add(ukFlag);
  const stone = PW.headstone(); stone.position.set(-4, 0, 3.2); stone.visible = false; IS.scene.add(stone);
  const tents = []; [[-15, 5, '#EDE6D6'], [-12.5, 8, '#EDE6D6'], [-16.5, 9.5, '#EDE6D6'], [14, 5, '#F2E2D2'], [11.5, 8.5, '#F2E2D2'], [16, 10, '#F2E2D2']].forEach(([x, z, c]) => { const t = PW.tent(c); t.position.set(x, 0, z); t.visible = false; IS.scene.add(t); tents.push(t); });
  const ships = [0, 1, 2, 3, 4].map((i) => { const s = PW.ship(1); s.position.set(-22 + i * 11, 0, -48 - (i % 2) * 6); IS.scene.add(s); return s; });
  const yank = person('yank'), brit = person('brit'), farmer = person('farmer'), owner = person('owner'), officer = person('officer');
  const brit2 = person('brit'), brit3 = person('brit');
  const marchers = [0, 1, 2, 3, 4].map(() => person('yank'));
  const pig = new PW.Pig({ height: 1.15 });
  const crowd = []; for (let i = 0; i < 16; i++) { const p = new Toon({ ...LOOK.yank }, { height: 1.75, res: 0.5 }); p.set({ mood: i % 3 ? 'angry' : 'worried', armL: [8, 6], armR: [8, 6] }); crowd.push(p); IS.scene.add(p.group); }
  const cast = [yank, brit, farmer, owner, officer, brit2, brit3, ...marchers];
  cast.forEach((p) => IS.scene.add(p.group)); IS.scene.add(pig.group);
  const angelCloud = WD.clouds(IS.scene, [[0, 0, 0, 1.6]])[0]; angelCloud.visible = false;
  const all = [...cast, ...crowd, pig];
  const only = (...vis) => { all.forEach((p) => (p.group.visible = vis.includes(p))); angelCloud.visible = false; };
  const tick = (t) => { IS.update(t); usFlag.update(t); ukFlag.update(t); ships.forEach((s, i) => s.update(t, i * 1.7)); };
  const shipsHome = () => ships.forEach((s, i) => { s.visible = true; s.position.set(-22 + i * 11, 0, -48 - (i % 2) * 6); });
  const reset = () => { tents.forEach((t) => (t.visible = false)); stone.visible = false; patch.eat(0); ships.forEach((s) => (s.visible = false)); };

  // ── the island at sunset (twelve years later) ──
  const SU = PW.island(E, { sunset: true });
  { const c = PR.house({ wall: '#F2E6CF', roof: '#B5553C', door: '#3C6FB6' }); c.position.set(-4, 0, -6); SU.scene.add(c);
    [[-5.5, 0.5, '#EDE6D6'], [-3.2, -1.6, '#EDE6D6'], [4.2, -1.2, '#F2E2D2'], [6.4, 0.8, '#F2E2D2']].forEach(([x, z, c2]) => { const t = PW.tent(c2); t.position.set(x, 0, z); SU.scene.add(t); });
    const u = PW.flagpole('us', 6.5); u.position.set(-9, 0, -3); SU.scene.add(u); const k = PW.flagpole('uk', 6.5); k.position.set(8, 0, -3.5); SU.scene.add(k); SU.flags = [u, k]; }
  const suYank = person('yank'), suBrit = person('brit'); suYank.restyle({ extra: ['mustache'], mustacheCol: '#9B958A' }); suBrit.restyle({ extra: ['mustache', 'glasses'], mustacheCol: '#9B958A' });
  [suYank, suBrit].forEach((p) => SU.scene.add(p.group));

  // ── the Kaiser's palace room ──
  const PA = WD.interior(E, { w: 7, depth: 6, wall: '#7A1F2A', motif: '#9A3A3A', ceiling: '#3A2A20', floor: '#7A3E24', signText: null, counterOn: false, litter: false, picture: true });
  const pdesk = PR.desk(2.4); pdesk.position.set(0.4, 0, -3.2); PA.scene.add(pdesk);
  { const fl = WD.signBoard('ARBITRATION · 1872', { w: 2.6, h: 0.42, bg: '#2A2638', fg: '#E2B33C' }); fl.position.set(0, 3.55, -5.88); PA.scene.add(fl);
    const mp = PR.poster(['SAN JUAN', '!ISLAND', 'U.S.  ⟷  BRITAIN'], { w: 1.3, h: 1.5 }); mp.position.set(-2.4, 2.1, -5.87); PA.scene.add(mp); }
  const kaiser = person('kaiser'); kaiser.at(0.4, 0, -3.95); PA.scene.add(kaiser.group);

  // ── 1 · "In eighteen fifty-nine, America and Britain" (fly in over the sea to the island, flags waving) ──
  const wAlmost = Wd('almost', 0);
  { const st = cut(0);
    add({ id: 'S01', at: st, note: 'fly in low over the sea toward the island: two flags, two soldiers in the middle', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); tick(t); reset(); only(yank, brit);
      yank.at(-0.6, 0, 1.6); brit.at(0.6, 0, 1.6);
      yank.set({ mood: 'angry', armL: [20, 10], armR: [30, -40], blink: blink(t) }); brit.set({ mood: 'angry', armL: [30, -40], armR: [20, 10], blink: blink(t, 1) });
      shoot(IS.scene, [yank, brit], V3(2, 4.5, 46), V3(0.3, 2.0, 9.5), V3(0, 2.4, 0), V3(0, 1.4, 1.6), k, { ...LK.wide, fov: 40 });
      blit();
    } });
    cue(st + 0.05, 'whoosh', { gain: 0.6 }); cue(Wd('eighteen', 0), 'ding', { gain: 0.7 }); }

  // ── 2 · "almost went to war" (the face-off, push in, both furious) ──
  { const st = wAlmost - 0.1, ww = Wd('war', 0);
    add({ id: 'S02', at: st, note: 'face-off close-up: the US soldier and the British soldier glare; punch on "war"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); tick(t); reset(); only(yank, brit);
      yank.at(-0.55, 0, 1.6); brit.at(0.55, 0, 1.6);
      const hit = t > ww;
      yank.set({ mood: 'angry', armL: [hit ? 60 : 20, hit ? -90 : 10], armR: [hit ? 60 : 30, hit ? -90 : -40], lean: hit ? 6 : 0, sweat: 0 });
      brit.set({ mood: 'angry', armL: [hit ? 60 : 30, hit ? -90 : -40], armR: [hit ? 60 : 20, hit ? -90 : 10], lean: hit ? -6 : 0 });
      const punch = eo(clamp((t - ww) / 0.2));
      shoot(IS.scene, [yank, brit], V3(0, 1.6, 7.0), mix(V3(0, 1.55, 5.6), V3(0, 1.5, 4.9), punch), V3(0, 1.4, 1.6), null, k, { ...LK.field, fov: 42 });
      blit();
    } });
    cue(st, 'whoosh'); cue(ww, 'thud', { gain: 0.9 }); }

  // ── 3 · "over one hungry pig." (crane down between them: the pig, chewing, looks at us) ──
  { const st = cut(1), wp = Wd('pig', 1);
    add({ id: 'S03', at: st, note: 'crane down between the soldiers to the pig chewing; pig looks up on "pig"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); tick(t); reset(); only(yank, brit, pig);
      yank.at(-0.6, 0, 1.4); brit.at(0.6, 0, 1.4); pig.at(0, 0, 2.3);
      yank.set({ mood: 'angry', look: [0.3, 0.6] }); brit.set({ mood: 'angry', look: [-0.3, 0.6] });
      pig.set({ mood: t > wp ? 'happy' : 'chew', phase: t * 4, look: [0.2, 0.2], bob: t > wp ? -8 : 0 });
      shoot(IS.scene, [yank, brit, pig], V3(0, 2.2, 6.6), V3(0.2, 0.9, 4.6), V3(0, 1.5, 1.5), V3(0, 0.55, 2.3), k, { ...LK.field, fov: 42 });
      blit();
    } });
    cue(st, 'whoosh'); cue(wp, 'pop', { gain: 0.9 }); cue(wp + 0.15, 'boing', { gain: 0.5 }); }

  // ── 4 · "See, both countries claimed the same island," (high orbit: island in the sea, both flags rise) ──
  { const st = cut(2), w1 = Wd('both', 2), w2 = Wd('claimed', 2);
    add({ id: 'S04', at: st, note: 'aerial orbit over the island in the sea; US flag rises on "both", UK flag on "claimed"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); tick(t); reset(); only();
      usFlag.scale.set(1.6, Math.max(0.01, eob(clamp((t - w1) / 0.35))) * 1.6, 1.6); ukFlag.scale.set(1.6, Math.max(0.01, eob(clamp((t - w2) / 0.35))) * 1.6, 1.6);
      shoot(IS.scene, [], V3(-26, 30, 44), V3(10, 26, 46), V3(-1, 0, -2), null, k, { ...LK.wide, aperture: 0, fov: 44 });
      usFlag.scale.set(1, 1, 1); ukFlag.scale.set(1, 1, 1);
      blit();
    } });
    cue(st, 'whoosh'); cue(w1, 'pop'); cue(w2, 'pop'); }

  // ── 5 · "and an American farmer named Lyman Cutlar" (farmer on his porch, proud) ──
  { const st = cut(3), wn = Wd('Lyman', 3);
    add({ id: 'S05', at: st, note: 'Cutlar on his cabin porch, tips his hat on his name; camera pushes in', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); tick(t); reset(); only(farmer);
      farmer.at(-3.6, 0.25, -2.7);
      const tip = clamp((t - wn) / 0.3);
      farmer.set({ mood: t > wn ? 'proud' : 'happy', armR: [lerp(20, 150, eo(tip)), lerp(10, 20, tip)], armL: [20, 10], blink: blink(t) });
      shoot(IS.scene, [farmer], V3(-1.6, 1.9, 6.0), V3(-2.6, 1.75, 2.4), V3(-3.6, 1.6, -2.7), null, k, LK.field);
      blit();
    } });
    cue(st, 'whoosh'); cue(wn, 'ding', { gain: 0.6 }); }

  // ── 6 · "caught a British pig eating his potatoes." (pig in the patch, potatoes vanish, farmer gasps) ──
  { const st = cut(4), wc = Wd('caught', 4), wpot = Wd('potatoes', 4);
    add({ id: 'S06', at: st, note: 'pig munching in the potato patch, potatoes disappear; farmer gasps; punch-in on "potatoes"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); tick(t); reset(); only(farmer, pig);
      patch.eat(clamp(lt / d) * 0.7);
      pig.at(-3.7, 0, 2.35); pig.set({ mood: 'chew', phase: t * 4, look: [0.3, 0] });
      farmer.at(-5.0, 0, 2.9); farmer.set({ mood: t > wc ? 'shock' : 'neutral', armL: [t > wc ? 130 : 20, 20], armR: [t > wc ? 130 : 20, 20], sweat: t > wc ? 1 : 0 });
      const punch = eo(clamp((t - wpot) / 0.25));
      shoot(IS.scene, [farmer, pig], V3(-4.0, 2.0, 7.6), mix(V3(-4.2, 1.6, 6.4), V3(-3.8, 1.0, 4.6), punch), V3(-4.3, 1.0, 2.6), V3(-3.7, 0.6, 2.35), k, { ...LK.field, fov: 42 });
      blit();
    } });
    cue(st, 'whoosh'); [0.3, 0.7, 1.1, 1.5].forEach((o) => cue(st + o, 'plop', { gain: 0.5 })); cue(wc, 'boing', { gain: 0.6 }); }

  // ── 7 · "So he shot it." (farmer fumes; BANG! comic burst; the pig gets a halo) ──
  const wShot = Wd('shot', 5);
  { const st = cut(5);
    add({ id: 'S07', at: st, note: 'farmer furious; on "shot": white flash + BANG! burst, the pig turns into an angel (no weapon, no injury shown)', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); tick(t); reset(); patch.eat(0.7); only(farmer, pig);
      const after = t > wShot + 0.08;
      farmer.at(-4.95, 0, 2.9); farmer.set({ mood: after ? 'shock' : 'angry', armL: [after ? 120 : 60, after ? 30 : -90], armR: [after ? 120 : 60, after ? 30 : -90], sweat: after ? 1 : 0 });
      pig.at(-3.7, after ? eo(clamp((t - wShot) / 0.8)) * 0.35 : 0, 2.35);
      pig.set(after ? { mood: 'angel', phase: t * 5 } : { mood: 'shock', look: [-0.6, 0] });
      shoot(IS.scene, [farmer, pig], V3(-4.2, 1.5, 7.0), V3(-4.3, 1.4, 6.2), V3(-4.3, 1.1, 2.6), null, k, { ...LK.field, fov: 42 });
      blit();
      const p = clamp((t - wShot) / 0.12);
      if (p > 0 && t < wShot + 0.9) {
        const f = 1 - clamp((t - wShot) / 0.25); if (f > 0) { ctx.fillStyle = `rgba(255,255,255,${0.85 * f})`; ctx.fillRect(0, 0, 1080, 1920); }
        const fade = 1 - clamp((t - wShot - 0.6) / 0.3);
        ctx.save(); ctx.globalAlpha = fade; ctx.translate(560, 560); ctx.rotate(-0.12); const sc = lerp(0.3, 1, eob(p)); ctx.scale(sc, sc);
        ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = i % 2 ? 190 : 300; ctx.lineTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 0.8); } ctx.closePath();
        ctx.fillStyle = '#FFD43B'; ctx.fill(); ctx.lineWidth = 14; ctx.strokeStyle = '#1F1C33'; ctx.stroke();
        ctx.font = '900 150px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 22; ctx.strokeStyle = '#1F1C33'; ctx.strokeText('BANG!', 0, 8); ctx.fillStyle = '#D8343F'; ctx.fillText('BANG!', 0, 8);
        ctx.restore();
      }
    } });
    cue(st, 'whoosh'); cue(wShot, 'slam', { gain: 0.7 }); cue(wShot + 0.02, 'thud', { gain: 0.8 }); cue(wShot + 0.3, 'sparkle', { gain: 0.6 }); }

  // ── 8 · "He offered ten dollars to say sorry," (farmer holds out $10, sheepish; owner scowls) ──
  const deal = (t) => { only(farmer, owner); farmer.at(-4.6, 0, 3.6); owner.at(-3.4, 0, 3.7); patch.eat(0.7); };
  { const st = cut(6), w10 = Wd('ten', 6);
    add({ id: 'S08', at: st, note: 'farmer sheepishly holds up a $10 sign; the pig owner (bowler hat) scowls', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); tick(t); reset(); deal(t);
      const up = eob(clamp((t - w10 + 0.2) / 0.3));
      farmer.set({ mood: 'worried', armR: [lerp(10, 50, up), lerp(0, -40, up)], holdR: up > 0.3 ? PROPS.sign('$10', '#9ED39A') : null, v: up > 0.3 ? 's10' : 'n', look: [0.6, 0], talk: talk(t, lt < d - 0.3) * 0.5 });
      owner.set({ mood: 'angry', armL: [40, -110], armR: [40, -110], look: [-0.6, 0], blink: blink(t) });
      shoot(IS.scene, [farmer, owner], V3(-4.2, 1.8, 8.6), V3(-4.0, 1.7, 7.6), V3(-4.0, 1.5, 3.6), null, k, { ...LK.field, fov: 44 });
      blit();
    } });
    cue(st, 'whoosh'); cue(w10, 'pop', { gain: 0.8 }); }

  // ── 9 · "but the pig's owner wanted a hundred." (owner slams up a $100 sign; punch-in) ──
  { const st = cut(7), wh = Wd('hundred', 7);
    add({ id: 'S09', at: st, note: 'owner close-up: he slaps up a big $100 sign on "hundred"; farmer gasps', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); tick(t); reset(); deal(t);
      const up = eob(clamp((t - wh + 0.15) / 0.3));
      owner.set({ mood: up > 0.5 ? 'smug' : 'angry', armL: [lerp(10, 60, up), lerp(0, -30, up)], holdL: up > 0.3 ? PROPS.sign('$100', '#F2D37A') : null, v: up > 0.3 ? 'h' : 'n', armR: [40, -110], look: [-0.5, 0] });
      farmer.set({ mood: t > wh + 0.1 ? 'shock' : 'worried', armR: [50, -40], holdR: PROPS.sign('$10', '#9ED39A'), v: 's', sweat: 1 });
      const punch = eo(clamp((t - wh) / 0.22));
      shoot(IS.scene, [farmer, owner], V3(-3.4, 1.7, 8.2), mix(V3(-3.5, 1.7, 7.2), V3(-3.4, 1.75, 6.0), punch), V3(-3.6, 1.55, 3.7), null, k, { ...LK.field, fov: 44 });
      blit();
    } });
    cue(st, 'whoosh'); cue(wh, 'boing', { gain: 0.8 }); }

  // ── 10 · "The British threatened to arrest him," (official in a top hat wags his finger, two redcoats) ──
  { const st = cut(8), wa = Wd('arrest', 8);
    add({ id: 'S10', at: st, note: 'British official with ARREST paper wags a finger, two redcoats behind; farmer sweats', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); tick(t); reset(); only(farmer, officer, brit2, brit3); patch.eat(0.7);
      farmer.at(-5.0, 0, 3.6); officer.at(-3.9, 0, 3.8); brit2.at(-3.1, 0, 2.8); brit3.at(-2.5, 0, 3.2);
      officer.set({ mood: 'angry', armL: [lerp(110, 140, (Math.sin(t * 14) + 1) / 2), -20], armR: [50, -60], holdR: PROPS.paper('ARREST'), v: 'p', talk: talk(t), look: [-0.6, 0] });
      [brit2, brit3].forEach((b, i) => b.set({ mood: 'angry', armL: [20, 10], armR: [20, 10], look: [-0.7, 0], blink: blink(t, i) }));
      farmer.set({ mood: 'worried', sweat: 1, armL: [130, 30], armR: [130, 30], legs: t > wa ? 'jump' : 'stand' });
      shoot(IS.scene, [farmer, officer, brit2, brit3], V3(-3.4, 1.7, 9.6), V3(-3.7, 1.65, 8.4), V3(-3.8, 1.45, 3.4), null, k, { ...LK.field, fov: 46 });
      blit();
    } });
    cue(st, 'whoosh'); cue(wa, 'boing', { gain: 0.6 }); }

  // ── 11 · "the Americans sent in soldiers," (five US soldiers march in with the flag, camera tracks) ──
  { const st = cut(9);
    add({ id: 'S11', at: st, note: 'five US soldiers march across the island, the front one carries the flag; camera tracks', draw(lt, d, t, blit) {
      const k = clamp(lt / d); tick(t); reset(); only(...marchers);
      const x0 = -11 + k * 4.5;
      marchers.forEach((m, i) => { m.at(x0 - i * 0.85, 0, 5.5 + (i % 2) * 0.5); m.set({ legs: 'walk', phase: t * 8 + (i % 2) * Math.PI, mood: i === 0 ? 'proud' : 'angry', armR: i === 0 ? [70, -60] : [20, 10], holdR: i === 0 ? PROPS.flag('us') : null, v: i === 0 ? 'f' : 'n', armL: [20, 10] }); });
      shoot(IS.scene, marchers, V3(x0 - 0.6, 1.6, 12.0), V3(x0 - 1.0, 1.7, 11.2), V3(x0 - 1.7, 1.6, 5.6), null, eio(k), { ...LK.field, fov: 46 });
      blit();
    } });
    cue(st, 'whoosh'); [0.2, 0.55, 0.9, 1.25, 1.6].forEach((o) => cue(st + o, 'thud', { gain: 0.35 })); }

  // ── 12 · "and Britain answered with warships." (from the north beach: warships glide into the bay) ──
  { const st = cut(10), ws = Wd('warships', 10);
    add({ id: 'S12', at: st, note: 'from the beach: three British warships glide into view, the last lands on "warships"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); tick(t); reset(); only();
      ships.forEach((s, i) => { s.visible = i < 3; const arrive = eo(clamp((t - st - i * 0.35) / (ws - st - i * 0.35 + 0.2))); s.position.set(lerp(45, -16 + i * 16, arrive), 0, -72 - i * 6); });
      shoot(IS.scene, [], V3(-2, 1.8, -20), V3(-1, 2.4, -22), V3(0, 4.5, -75), null, k, { ...LK.wide, aperture: 0, fov: 42 });
      blit();
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.4, gain: 0.4 }); cue(ws, 'ding', { gain: 0.8 }); }

  // ── 13 · "Soon, five warships were facing four hundred soldiers," (pull back: the soldier line vs five ships) ──
  { const st = cut(11), w5 = Wd('five', 11), w400 = Wd('four', 11);
    add({ id: 'S13', at: st, note: 'pull back from behind the ships: five warships facing a line of US soldiers on the beach', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); tick(t); reset(); shipsHome(); only(...crowd);
      ships.forEach((s, i) => s.position.set(-16 + i * 8, 0, -50 - (i % 2) * 6)); crowd.forEach((p, i) => { p.at(-5.4 + (i % 8) * 1.55, 0, -21 - Math.floor(i / 8) * 1.6 + (i % 2) * 0.3); });
      shoot(IS.scene, crowd, V3(0, 2.0, -12.5), V3(0, 4.2, -9.5), V3(0, 1.6, -30), V3(0, 2.6, -50), k, { ...LK.wide, aperture: 0, fov: 56 });
      blit();
      const pill = (txt, x, y, p, col) => { if (p <= 0) return; ctx.save(); ctx.translate(x, y); const s = eob(p); ctx.scale(s, s); ctx.font = '900 64px Inter'; const w = ctx.measureText(txt).width + 60; ctx.fillStyle = col; ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-w / 2, -50, w, 100, 50); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, 0, 4); ctx.restore(); };
      pill('5 SHIPS', 300, 330, clamp((t - w5) / 0.25), '#C8283A'); pill('400 MEN', 780, 470, clamp((t - w400) / 0.25), '#3E5FA8');
    } });
    cue(st, 'whoosh'); cue(w5, 'pop'); cue(w400, 'pop'); }

  // ── 14 · "all because of a pig." (the angel pig floats on a cloud, smug) ──
  { const st = cut(12), wp = Wd('pig', 12);
    add({ id: 'S14', at: st, note: 'the angel pig floats on a little cloud above the island, smug; punch-in on "pig"', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); tick(t); reset(); only(pig);
      pig.at(0, 3.4 + Math.sin(t * 2) * 0.08, 2); pig.set({ mood: t > wp ? 'smug' : 'angel', phase: t * 5, look: [0.5, 0.3] });
      if (t > wp) pig.set({ mood: 'smug', phase: t * 5, look: [0.5, 0.3] });
      angelCloud.visible = true; angelCloud.position.set(0, 3.05, 1.6); angelCloud.scale.set(2.2, 1.1, 1);
      const punch = eo(clamp((t - wp) / 0.22));
      shoot(IS.scene, [pig], V3(1.2, 3.5, 7.5), mix(V3(0.6, 3.8, 6.0), V3(0.3, 3.95, 4.4), punch), V3(0, 3.9, 2), null, k, LK.field);
      blit();
    } });
    cue(st, 'whoosh'); cue(st + 0.1, 'sparkle', { gain: 0.5 }); cue(wp, 'boing', { gain: 0.7 }); }

  // ── 15 · "Nobody actually wanted to fight," (the two soldiers shrug at each other) ──
  { const st = cut(13), wf = Wd('fight', 13);
    add({ id: 'S15', at: st, note: 'the US and British soldiers face each other, then both shrug and grin', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); tick(t); reset(); only(yank, brit);
      yank.at(-0.55, 0, 1.6); brit.at(0.55, 0, 1.6);
      const sh = eob(seg(t, wf - 0.3, wf + 0.1));
      const st2 = (sw) => ({ mood: sh > 0.6 ? 'happy' : 'worried', armL: [lerp(20, 75, sh), lerp(10, -70, sh)], armR: [lerp(20, 75, sh), lerp(10, -70, sh)], bob: -sh * 10, look: [sw * 0.6, 0] });
      yank.set(st2(1)); brit.set(st2(-1));
      shoot(IS.scene, [yank, brit], V3(0.4, 1.6, 6.6), V3(0.1, 1.6, 5.4), V3(0, 1.4, 1.6), null, k, { ...LK.field, fov: 42 });
      blit();
    } });
    cue(st, 'whoosh'); cue(wf, 'boing', { gain: 0.5 }); }

  // ── 16 · "so both armies just camped there" (tents both sides, soldiers sit around) ──
  { const st = cut(14);
    add({ id: 'S16', at: st, note: 'wide pan over two camps: US tents left, British tents right, soldiers lounging', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); tick(t); reset(); tents.forEach((x) => (x.visible = true)); only(yank, brit, ...marchers.slice(0, 2), brit2, brit3);
      yank.at(-12, 0, 11.2); marchers[0].at(-14.4, 0, 11.6); marchers[1].at(-10.2, 0, 10.6);
      brit.at(12, 0, 11.2); brit2.at(14.2, 0, 11.6); brit3.at(10, 0, 10.6);
      [yank, marchers[0], marchers[1], brit, brit2, brit3].forEach((p, i) => p.set({ legs: 'sit', mood: ['tired', 'happy', 'sly', 'tired', 'happy', 'proud'][i], armL: [20, -40], armR: [20, -40], blink: blink(t, i), holdR: i % 3 === 1 ? PROPS.cup : null, v: 'c' + (i % 3) }));
      shoot(IS.scene, [yank, brit, ...marchers.slice(0, 2), brit2, brit3], V3(-14, 3.4, 22), V3(13, 3.4, 22), V3(-12, 1.0, 9), V3(12, 1.0, 9), k, { ...LK.wide, fov: 42 });
      blit();
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 1.2, gain: 0.35 }); }

  // ── 17 · "for twelve years." (sunset, older, mustaches; the year counter rolls 1860 → 1872) ──
  { const st = cut(15);
    add({ id: 'S17', at: st, note: 'sunset, the same two soldiers sit by their tents, older with grey mustaches; year counter 1860 → 1872', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); SU.update(t); SU.flags.forEach((f) => f.update(t));
      suYank.at(-0.5, 0, 2.2); suBrit.at(0.5, 0, 2.2);
      suYank.set({ legs: 'sit', mood: 'tired', armL: [20, -40], armR: [20, -40], blink: blink(t) }); suBrit.set({ legs: 'sit', mood: 'tired', armL: [20, -40], armR: [20, -40], blink: blink(t, 1.5), holdR: PROPS.cup, v: 'c' });
      shoot(SU.scene, [suYank, suBrit], V3(0.6, 1.5, 7.0), V3(0, 1.5, 5.6), V3(0, 1.0, 2.2), null, k, { ...LK.field, bloom: 0.35, fov: 42 });
      blit();
      const yr = Math.round(lerp(1860, 1872, eio(clamp(lt / Math.max(0.6, d - 0.4)))));
      ctx.save(); ctx.translate(540, 360); const s = eob(clamp(lt / 0.25)); ctx.scale(s, s);
      ctx.fillStyle = '#F4EBD6'; ctx.strokeStyle = '#1F1C33'; ctx.lineWidth = 10; ctx.beginPath(); ctx.roundRect(-210, -95, 420, 190, 24); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#D8343F'; ctx.fillRect(-210, -95, 420, 46); ctx.strokeRect(-210, -95, 420, 46);
      ctx.fillStyle = '#1F1C33'; ctx.font = '900 110px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(yr), 0, 28);
      ctx.restore();
    } });
    cue(st, 'whoosh'); for (let i = 0; i < 6; i++) cue(st + 0.1 + i * 0.16, 'tock', { gain: 0.5 }); }

  // ── 18 · "Then a German emperor settled it," (the Kaiser stamps the decision) ──
  { const st = cut(16), wst = Wd('settled', 16);
    add({ id: 'S18', at: st, note: 'the German emperor (crown, white mustache) at his desk slams a stamp on "settled"; SETTLED 1872 stamp', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); const hit = clamp((t - wst + 0.2) / 0.2);
      kaiser.set({ mood: t > wst ? 'proud' : 'neutral', armR: [lerp(40, 140, eo(seg(lt, 0, Math.max(0.2, wst - st - 0.2)))) - hit * 110, -20], holdR: PROPS.rubberStamp, armL: [20, 10], v: 'rs', blink: blink(t) });
      shoot(PA.scene, [kaiser], V3(0.7, 1.75, 0.6), V3(0.5, 1.7, -0.4), V3(0.4, 1.5, -4), null, k, LK.room);
      blit();
      const sp = clamp((t - wst) / 0.18);
      if (sp > 0) { ctx.save(); ctx.translate(540, 520); ctx.rotate(-0.14); const s = lerp(2.4, 1.15, eo(sp)); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, sp * 1.5);
        ctx.strokeStyle = '#C8283A'; ctx.lineWidth = 14; ctx.beginPath(); ctx.roundRect(-300, -95, 600, 190, 22); ctx.stroke();
        ctx.fillStyle = '#C8283A'; ctx.font = '900 96px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SETTLED', 0, -26); ctx.font = '900 56px Inter'; ctx.fillText('1872', 0, 52); ctx.restore(); }
    } });
    cue(st, 'whoosh'); cue(wst, 'stamp', { gain: 1 }); cue(wst + 0.03, 'slam', { gain: 0.6 }); }

  // ── 19 · "and the only casualty of the whole war" (a little headstone by the potato patch, both soldiers hats off) ──
  { const st = cut(17);
    add({ id: 'S19', at: st, note: 'quiet push-in: both soldiers stand by a little R.I.P. THE PIG headstone at the potato patch', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / d)); tick(t); reset(); stone.visible = true; patch.eat(1); only(yank, brit);
      yank.at(-4.75, 0, 3.6); brit.at(-3.25, 0, 3.6);
      yank.set({ mood: 'sad', armL: [20, -60], armR: [20, -60], look: [0.6, 0.6] }); brit.set({ mood: 'sad', armL: [20, -60], armR: [20, -60], look: [-0.6, 0.6] });
      shoot(IS.scene, [yank, brit], V3(-4.0, 1.9, 10.5), V3(-4.0, 1.5, 7.8), V3(-4.0, 1.2, 3.4), null, k, { ...LK.field, fov: 44 });
      blit();
    } });
    cue(st, 'whoosh', { gain: 0.5 }); }

  // ── 20 · "was the pig." (the angel pig drifts down above the headstone and winks at us) ──
  { const st = cut(18), wp = Wd('pig', 18);
    add({ id: 'S20', at: st, note: 'the angel pig floats down over the headstone, then smug grin at camera; sparkle; holds for the outro', draw(lt, d, t, blit) {
      const k = eio(clamp(lt / Math.min(d, 1.4))); tick(t); reset(); stone.visible = true; patch.eat(1); only(yank, brit, pig);
      yank.at(-4.75, 0, 3.6); brit.at(-3.25, 0, 3.6);
      const down = eo(clamp(lt / 0.8));
      pig.at(-4.0, lerp(3.6, 1.45, down) + Math.sin(t * 2.2) * 0.06, 3.5); pig.set({ mood: t > wp + 0.25 ? 'smug' : 'angel', phase: t * 5, look: [0.4, 0.3] });
      if (t > wp + 0.25) pig.set({ mood: 'smug', phase: t * 5, look: [0.5, 0.4] });
      yank.set({ mood: t > wp + 0.2 ? 'shock' : 'sad', armL: [20, -60], armR: [20, -60], look: [0.5, -0.8] }); brit.set({ mood: t > wp + 0.2 ? 'shock' : 'sad', armL: [20, -60], armR: [20, -60], look: [-0.5, -0.8] });
      shoot(IS.scene, [yank, brit, pig], V3(-4.0, 1.7, 8.4), V3(-4.0, 2.0, 7.2), V3(-4.0, 1.4, 3.4), V3(-4.0, 1.75, 3.4), k, { ...LK.field, fov: 44 });
      blit();
    } });
    cue(st, 'sparkle', { gain: 0.7 }); cue(wp, 'boing', { gain: 0.7 }); cue(wp + 0.3, 'ding', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
