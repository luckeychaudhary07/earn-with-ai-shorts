// =====================================================================================================
// STORY: "Bat People On The Moon" — The Great Moon Hoax (New York, August 1835)  ·  Funny Toon 2.5D
// Voice: Kokoro am_michael x1.1 (times from data/lines.json + data/words.json of the voice run)
// Sources (fact-checked 2026-12-06):
//   - Encyclopaedia Britannica, "The Great Moon Hoax of 1835 Was Sci-Fi Passed Off as News"
//     https://www.britannica.com/story/the-great-moon-hoax-of-1835-was-sci-fi-passed-off-as-news
//   - Smithsonian Libraries blog, "The Great Moon Hoax of 1835" https://blog.library.si.edu/2013/08/great_moon_hoax_1835
//   - Library of Congress Folklife blog, "The Great Moon Hoax" https://blogs.loc.gov/folklife/2014/08/the-great-moon-hoax/
//   - HISTORY.com "This day in history: The Great Moon Hoax"; Wikipedia "Great Moon Hoax"
// Facts used: Aug 1835 the New York Sun ran a series claiming astronomer John Herschel, with a huge new telescope at the
// Cape of Good Hope, had seen life on the Moon: blue unicorn-like goats, beavers walking on two legs, furry bat-winged
// humanoids. Written by reporter Richard Adams Locke; Herschel knew nothing of it; sales soared (one of the best-selling
// papers in the world); the Sun never issued a retraction.
// =====================================================================================================
const TL = { D: 43.355 };
const TITLE = { t: [0.2, 1.6], l1: 'BAT PEOPLE', l2: 'ON THE MOON?!' };
const CAPS = [
  [0.35, 4.08, 'In 1835, a New York *newspaper* told the world'], [4.08, 6.0, 'there were *bat people* living on the *Moon.*'],
  [6.3, 7.4, 'And people *believed* it!'], [7.75, 11.48, 'See, *The Sun* newspaper said a famous astronomer, *John Herschel,*'],
  [11.9, 13.79, 'had built a *giant* new telescope.'], [14.09, 16.11, 'Through it, he spotted *blue unicorns,*'],
  [16.45, 18.19, '*beavers* walking on *two legs,*'], [18.29, 20.11, 'and furry people with *bat wings,*'],
  [20.49, 21.94, 'flying around and *chatting.*'], [22.29, 23.67, 'New Yorkers went *wild.*'],
  [23.97, 25.57, 'Everyone *rushed* to buy a copy,'], [26.06, 29.19, 'and The Sun became one of the *best-selling* papers on Earth.'],
  [29.54, 30.7, 'Only one *problem.*'], [31.0, 32.38, 'Herschel had *no idea!*'],
  [32.68, 34.57, 'He was far away in *South Africa,*'], [34.99, 37.09, 'and a *reporter* had *made the whole thing up.*'],
  [37.44, 38.47, 'And the *newspaper?*'], [38.77, 39.95, 'It *never* said sorry.'], [40.25, 42.16, 'It just kept all those *new readers.*'],
];
const RULES = [];
const END = null;
const K = { newspaper: 2.64, told: 3.20, world: 3.69, bat: 4.67, moon: 5.68, believed: 6.80, see: 7.75, sun: 8.32, famous: 9.79, john: 10.64, herschel: 11.09,
  built: 12.28, giant: 12.58, telescope: 13.24, spotted: 14.77, blue: 15.18, unicorns: 15.63, beavers: 16.45, two: 17.49, legs: 17.72, furry: 18.53, wings: 19.67,
  flying: 20.49, chatting: 21.61, wild: 23.42, rushed: 24.43, copy: 25.26, became: 26.77, best: 27.78, earth: 29.0, problem: 30.19, herschel2: 31.0, idea: 32.10,
  far: 33.01, africa: 34.06, reporter: 35.30, made: 35.93, up: 36.97, newspaper3: 37.86, never: 38.88, sorry: 39.54, kept: 40.76, readers: 41.83 };

// ---------- cast (chosen for this story: 1830s New York + an astronomer + moon folk) ----------
const HERSCHEL = { jacket: '#2e5a44', pants: '#3a3046', skin: '#f2c8a0', hair: '#eeeae0', hairStyle: 'curly', bag: false };
const LOCKE = { jacket: '#b5553c', pants: '#2b2a3a', skin: '#f0c49a', hair: '#3a2418', mustache: true, bag: false };
const EDITOR = { jacket: '#3b3346', pants: '#24202e', skin: '#e8b48a', hair: '#6a6a72', glasses: true, mustache: true, hat: 'top', hatCol: '#1f1c33', band: '#ffd23f', bag: false };
const NEWSBOY = { jacket: '#e8a23a', pants: '#4a5a8a', skin: '#f0c49a', hair: '#c9603f', hat: 'cap', hatCol: '#5a6a7a', sleeves: 'short', bag: '#c9a96a' };
const READER_A = { jacket: '#f28cb5', pants: '#5a3a6a', skin: '#f2c8a0', hair: '#8a4a2a', hairStyle: 'bun', hat: 'straw', hatCol: '#f2e2a0', band: '#3e7fd8', bag: false };
const READER_B = { jacket: '#3e7fd8', pants: '#2b3350', skin: '#d99a70', hair: '#2a1a14', beard: true, hat: 'top', hatCol: '#5a5a6a', band: '#ffd23f', bag: false };
const READER_C = { jacket: '#5fc08a', pants: '#5a4428', skin: '#8a5a3a', hair: '#1a1416', hairStyle: 'curly', hat: 'bowler', hatCol: '#3a2a20', bag: false };
const BATFOLK = { jacket: '#8e6aa8', pants: '#7a5a94', skin: '#e2c4ec', hair: '#7a5a94', hat: 'batears', hatCol: '#8e6aa8', bag: false };
const BATFOLK2 = { jacket: '#a8826a', pants: '#8a6a54', skin: '#f0d8c0', hair: '#8a6a54', hairStyle: 'curly', hat: 'batears', hatCol: '#a8826a', bag: false };
const who = (cast, o) => Object.assign({}, cast, o);
function handAt(o, front = true) { const s = o.s || 1, f = o.f || 1, A = o.arms || [0.12, 0.25, -0.1, 0.3], a1 = front ? A[0] : A[2], a2 = front ? A[1] : A[3];
  const hx = 4 + Math.sin(a1) * 46 + Math.sin(a1 + a2) * 42, hy = -178 + Math.cos(a1) * 46 + Math.cos(a1 + a2) * 42; return [o.x + f * s * hx, o.y + s * hy]; }
const ARMS = { up: [2.9, 0.2, -0.1, 0.3], bothUp: [2.3, -0.6, -2.3, 0.6], hold: [1.0, 0.9, -0.1, 0.3], read: [1.0, 0.9, -1.0, -0.9], hip: [0.12, 0.25, -0.9, -1.8], wave: [2.6, 0.6, -0.1, 0.3], shrug: [1.6, -1.2, -1.6, 1.2], write: [0.9, 1.3, -0.1, 0.3], cross: [0.9, 1.9, -0.9, -1.9], fly: [2.0, 0.3, -2.0, -0.3] };
const bat = (c, o, t, open = 1) => { batWings(c, o.x + (o.f || 1) * 4 * o.s, o.y - 175 * o.s, o.s, t, { col: o.jacket === BATFOLK.jacket ? '#6a4a84' : '#7a5a44', open, speed: o.flapSp || 9, flap: o.flap }); toon(c, o); };
const paperIn = (c, o, head = 'MOON LIFE!', s = 0.3, rot = -0.1) => { const [hx, hy] = handAt(o); newspaperArt(c, hx + (o.f || 1) * 20, hy - 30, s, rot, head, null, 'THE SUN'); };

// ---------- reusable set layers ----------
const SKY = (key, o) => ({ d: 10, cache: [key, -500, -700, 1300, 1500, (c) => daySky(c, -500, -700, 1300, 1500, o)] });
const NY_ROW = { d: 1.5, cache: ['nyrow', -800, 200, 1500, 1000, (c) => brickRow(c, -800, 1500, 940, { seed: 'ny', signs: ['THE SUN', 'BAKERY', 'HATS', 'TAILOR', 'BOOKS', 'BANK', 'CANDY'] })] };
const NY_GROUND = { d: 0.6, cache: ['nyground', -900, 900, 1900, 1700, (c) => { dayGround(c, -900, 1900, 950, { pathY: 20, pathH: 220 }); [-300, 260, 820, 1380].forEach((x) => streetLamp(c, x, 960, 320)); }] };
const NY = [SKY('skyNY', { sun: [590, 170, 44], clouds: 4, seed: 'ny' }), NY_ROW, NY_GROUND];
const MOON_SKY = { d: 10, cache: ['moonsky', -500, -700, 1300, 1500, (c) => { moonSky(c, -500, -700, 1300, 1500, 'msk'); c.beginPath(); c.arc(560, 150, 70, 0, TAU); inked(c, '#5fa8ff', 4); c.fillStyle = '#6cc04a'; c.beginPath(); c.ellipse(540, 130, 30, 22, 0.4, 0, TAU); c.ellipse(585, 175, 22, 16, -0.3, 0, TAU); c.fill(); }] };
const MOON_HILLS = { d: 5, cache: ['moonhills', -600, 300, 1500, 1500, (c) => dayHills(c, -600, 1500, 900, 140, '#a99ae0', 'mh')] };
const MOON_GROUND = { d: 0.6, cache: ['moonground', -900, 880, 1700, 1700, (c) => lunarGround(c, -900, 1700, 930, 'mg')] };
const MOONLAND = [MOON_SKY, MOON_HILLS, MOON_GROUND];
const CAPE_SKY = { d: 10, cache: ['capesky', -500, -700, 1300, 1500, (c) => { moonSky(c, -500, -700, 1300, 1500, 'csk'); moonArt(c, 600, 170, 95); }] };
const CAPE_HILLS = { d: 5, cache: ['capehills', -600, 300, 1500, 1500, (c) => dayHills(c, -600, 1500, 910, 110, '#9a7ab0', 'ch')] };
const CAPE_TREES = { d: 1.4, cache: ['capetrees', -700, 400, 1500, 1000, (c) => { acaciaArt(c, -250, 960, 360); acaciaArt(c, 960, 960, 320); }] };
const CAPE_GROUND = { d: 0.6, cache: ['capeground', -900, 900, 1700, 1700, (c) => savannaGround(c, -900, 1700, 950, 'cg')] };
const CAPE = [CAPE_SKY, CAPE_HILLS, CAPE_TREES, CAPE_GROUND];
const AFRICA = [SKY('skyAF', { sun: [170, 190, 50], clouds: 3, seed: 'af', top: '#5ab8ff', bot: '#ffe9b8' }), { d: 5, cache: ['afhills', -600, 300, 1500, 1500, (c) => dayHills(c, -600, 1500, 900, 130, '#d9b05a', 'ah')] },
  { d: 1.4, cache: ['aftrees', -700, 400, 1500, 1000, (c) => { acaciaArt(c, -120, 960, 380); acaciaArt(c, 820, 960, 330); acaciaArt(c, 1240, 960, 300); }] }, { d: 0.6, cache: ['afground', -900, 900, 1700, 1700, (c) => savannaGround(c, -900, 1700, 950, 'ag')] }];
const OWIN = { x: 420, y: 330, w: 200, h: 220 };
const OFFICE = [{ d: 4, cache: ['sunOut', -300, 0, 1100, 1300, (c) => { daySky(c, -300, 0, 1100, 1300, { clouds: 4, seed: 'so' }); brickRow(c, -300, 1100, 900, { seed: 'so2' }); }] },
  { d: 1, cache: ['sunWall', -400, -400, 1200, 1600, (c) => { wallpaperRoom(c, -400, 1200, OWIN, { wall: '#d08a3a', pattern: 'rgba(255,240,180,0.28)', wainscot: '#6b3a2a', frames: [[60, 370, 230, 170, '#f4ebd6']] }); txt(c, 'THE SUN', 175, 450, { f: TITLE_F(34), c: '#e0283a', a: 'center' }); moonArt(c, 175, 495, 20); }] }];

// ---------- shots ----------
const SHOTS = [];
const shot = (t0, fn, cut = { d: 0.001 }) => SHOTS.push({ t0, fn, cut });
const C = (keys, lt) => camAt(keys, lt);

// 1 · title: a sunny New York street, 1835
shot(0, (c, t, lt) => { const cam = C([[0, -60, -100, -0.05], [1.77, 0, -30, 0.1]], lt);
  view(c, cam, [...NY, { d: 0.6, live: (c, t) => { toon(c, who(READER_A, { x: 130, y: 1070, s: 0.8, pose: 'walk', ph: t * 7, t, mouth: 'smile' })); toon(c, who(READER_B, { x: 610, y: 1080, s: 0.8, pose: 'walk', ph: t * 7 + 2, f: -1, t, mouth: 'smile' })); } }], t);
  nameCard(c, 'NEW YORK', '1835', W / 2, 330, span(t, 0.7, 1.1)); });
// 2 · "a New York newspaper" — the newsboy waves THE SUN
shot(1.77, (c, t, lt) => { const cam = C([[0, -100, 0, 0.12], [1.43, -100, -20, 0.2]], lt), wv = Math.sin(t * 9) * 0.3;
  view(c, cam, [...NY, { d: 0.6, live: (c, t) => { const o = who(NEWSBOY, { x: 330, y: 1120, s: 1.35, t, arms: [2.2 + wv * 0.5, -0.7, -0.1, 0.3], mouth: 'laugh', eyes: 'normal', look: [0.5, 0] }); toon(c, o); paperIn(c, o, 'EXTRA!', 0.34, wv * 0.5); } }], t);
  popWord(c, 'EXTRA!', 470, 420, t, K.newspaper, { px: 54, col: '#ffd23f', hold: 0.7 }); }, { d: 0.18, type: 'whip', dir: 1 });
// 3 · "told the world" — the headline flies at the camera
shot(3.20, (c, t, lt) => { const cam = C([[0, -100, 0, 0.2], [0.9, -100, 0, 0.24]], lt), n = span(t, K.told, K.told + 0.5);
  view(c, cam, NY, t); c.fillStyle = `rgba(10,8,20,${0.3 * n})`; c.fillRect(0, 0, W, H);
  newspaperArt(c, W / 2, 600, lerp(0.3, 1.25, ez.out3(n)), (1 - n) * 5 - 0.05, 'LIFE ON MOON!', (g) => { g.fillStyle = '#2b2f7d'; g.fillRect(-120, -96, 240, 140); moonArt(g, 0, -26, 46); }, 'THE SUN'); }, { d: 0.001 });
// 4 · "there were bat people" — a bat person flaps up into frame on the Moon
shot(4.08, (c, t, lt) => { const cam = C([[0, 0, -40, 0.05], [1.0, 0, -60, 0.12]], lt), up = ez.out3(span(lt, 0, 0.6));
  view(c, cam, [...MOONLAND, { d: 0.6, live: (c, t) => bat(c, who(BATFOLK, { x: 360, y: lerp(1500, 1120, up) - Math.sin(t * 5) * 14, s: 1.5, t, arms: [2.3, -0.6, -0.1, 0.3], mouth: 'smile', look: [0, 0] }), t) }], t);
  burst(c, W / 2, 300, span(t, K.bat, K.bat + 0.22), 'BAT PEOPLE?!', '#ffd23f', '#e0283a', 50); }, { d: 0.35, type: 'fade' });
// 5 · "living on the Moon." — pull back: the whole Moon, tiny bat folk waving on top
shot(5.10, (c, t, lt) => { const z = lerp(0.3, -0.05, ez.inout3(span(lt, 0, 1.1)));
  c.save(); moonSky(c, 0, 0, W, H, 'm5'); c.translate(W / 2, 640); c.scale(1 + z, 1 + z); c.translate(-W / 2, -640); moonArt(c, W / 2, 680, 290);
  [[-120, 0.7], [0, 0.9], [120, 0.7]].forEach(([dx, sc], i) => { const a = dx / 290, px = W / 2 + Math.sin(a) * 290, py = 680 - Math.cos(a) * 290 + 6; c.save(); c.translate(px, py); c.rotate(a); bat(c, who(i === 1 ? BATFOLK : BATFOLK2, { x: 0, y: 0, s: 0.32 * sc / 0.7, t: t + i, arms: ARMS.wave, mouth: 'smile', flapSp: 7 + i }), t + i); c.restore(); });
  c.restore(); sparkles(c, t, W / 2, 680, 330, 10); nameCard(c, 'THE MOON', 'POPULATION: ???', W / 2, 1010, span(t, K.moon, K.moon + 0.3), '#2b2f7d'); }, { d: 0.001 });
// 6 · "And people believed it!" — readers gasp, then nod: TRUE! stamp
shot(6.30, (c, t, lt) => { const cam = C([[0, 0, 0, 0.06], [1.45, 0, -10, 0.12]], lt), bel = t > K.believed;
  view(c, cam, [...NY, { d: 0.6, live: (c, t) => [READER_A, READER_B, READER_C].forEach((R0, i) => { const o = who(R0, { x: 170 + i * 190, y: 1120 - (bel ? Math.abs(Math.sin(t * 8 + i)) * 26 : 0), s: 1.15, f: i === 2 ? -1 : 1, t, arms: bel ? ARMS.bothUp : ARMS.hold, eyes: bel ? 'wide' : 'normal', mouth: bel ? 'o' : 'smile', look: [0.3, 0.5] }); toon(c, o); if (!bel) paperIn(c, o, 'MOON!', 0.22); }) }], t);
  stampFx(c, 'BELIEVED!', W / 2, 330, span(t, K.believed, K.believed + 0.14), '#2e7d4a'); }, { d: 0.18, type: 'whip', dir: -1 });
// 7 · "See, The Sun newspaper" — rewind: the front page, push in on the masthead
shot(7.75, (c, t, lt) => { const cam = C([[0, 0, 0, 0.0], [1.46, 0, 0, 0.1]], lt);
  view(c, cam, OFFICE, t); const s = lerp(1.2, 1.5, span(lt, 0, 1.46));
  newspaperArt(c, W / 2, 640, s, -0.04, 'AMAZING!', (g) => { g.fillStyle = '#2b2f7d'; g.fillRect(-120, -96, 240, 140); moonArt(g, -40, -26, 40); telescopeArt(g, 60, 40, 120, 0.6); }, 'THE SUN');
  popWord(c, 'REWIND!', W / 2, 250, t, 7.8, { px: 44, col: '#ffffff', hold: 0.8 }); sparkles(c, t, W / 2, 1000, 200, 6); }, { d: 0.35, type: 'fade' });
// 8 · "said a famous astronomer, John Herschel" — Herschel beside his telescope, name card
shot(9.21, (c, t, lt) => { const cam = C([[0, -40, 0, 0.04], [2.69, 20, -20, 0.14]], lt);
  view(c, cam, [...CAPE, { d: 0.62, live: (c, t) => telescopeArt(c, 520, 1110, 520, 0.6) }, { d: 0.6, live: (c, t) => toon(c, who(HERSCHEL, { x: 240, y: 1120, s: 1.35, t, arms: t > K.john ? ARMS.hip : ARMS.wave, mouth: 'smile', eyes: 'normal', look: [0.3, -0.2] })) }], t);
  nameCard(c, 'JOHN HERSCHEL', 'FAMOUS ASTRONOMER', W / 2, 250, span(t, K.john, K.john + 0.3), '#2e5a44'); if (t > K.famous) sparkles(c, t, 250, 720, 90, 6); }, { d: 0.18, type: 'whip', dir: 1 });
// 9 · "had built a giant new telescope." — tilt up a HUGE telescope, GIANT! stamp
shot(11.90, (c, t, lt) => { const cam = C([[0, 0, 220, 0.0], [1.9, 0, -260, 0.0]], lt); c.save(); shake(c, t, [K.giant], 12, 0.35);
  view(c, cam, [...CAPE, { d: 0.62, live: (c, t) => telescopeArt(c, 360, 1110, 1100, 0.95) }, { d: 0.6, live: (c, t) => toon(c, who(HERSCHEL, { x: 150, y: 1120, s: 0.75, t, arms: ARMS.bothUp, mouth: 'laugh', eyes: 'shut' })) }], t); c.restore();
  stampFx(c, 'GIANT!', W / 2, 300, span(t, K.giant, K.giant + 0.14), '#e0283a', 'NEW TELESCOPE'); }, { d: 0.001 });
// 10 · "Through it, he spotted" — Herschel peeks into the eyepiece; ! pops
shot(14.09, (c, t, lt) => { const cam = C([[0, -60, -30, 0.18], [1.0, -60, -40, 0.26]], lt), sp = t > K.spotted;
  view(c, cam, [...CAPE, { d: 0.62, live: (c, t) => telescopeArt(c, 480, 1110, 520, 0.45, 409) }, { d: 0.6, live: (c, t) => toon(c, who(HERSCHEL, { x: 220, y: 1120, s: 1.3, t, arms: ARMS.hold, eyes: sp ? 'wide' : 'shut', mouth: sp ? 'o' : 'line', look: [1, 0] })) }], t);
  iconPop(c, 'exclaim', 200, 470, 0.85, span(t, K.spotted, K.spotted + 0.22), t); }, { d: 0.35, type: 'fade' });
// 11 · "blue unicorns," — through the telescope: a blue unicorn trots across the Moon
shot(15.09, (c, t, lt) => { const cam = C([[0, -80, 0, 0.05], [1.36, 40, 0, 0.08]], lt), ux = lerp(120, 420, lt / 1.36);
  view(c, cam, [...MOONLAND, { d: 0.6, live: (c, t) => { unicornArt(c, ux + 200, 1080, 0.9, t + 1, { walk: true, col: '#8fc8ff' }); unicornArt(c, ux, 1130, 1.3, t, { walk: true }); } }], t);
  scopeMask(c, W / 2, 760, 340); burst(c, W / 2, 300, span(t, K.unicorns, K.unicorns + 0.22), 'BLUE UNICORNS!', '#8fd3f5', '#1f1c33', 46); }, { d: 0.18, type: 'whip', dir: 1 });
// 12 · "beavers walking" — a beaver strolls past on two legs (truck with it)
shot(16.45, (c, t, lt) => { const bx = 160 + lt * 190, cam = { x: (bx - 330) * 1.3, y: 0, z: 0.14 };
  view(c, cam, [...MOONLAND, { d: 0.6, live: (c, t) => { beaverArt(c, bx, 1120, 1.5, t, { walk: true }); beaverArt(c, bx - 260, 1100, 1.0, t + 0.5, { walk: true }); } }], t);
  scopeMask(c, W / 2, 760, 360); nameCard(c, 'MOON BEAVER', 'VERY POLITE', W / 2, 250, span(t, K.beavers + 0.2, K.beavers + 0.5), '#7a4a2e'); }, { d: 0.001 });
// 13 · "on two legs," — close: TWO LEGS counter, beaver waves
shot(17.30, (c, t, lt) => { const cam = C([[0, 0, 20, 0.2], [0.99, 0, 0, 0.26]], lt);
  view(c, cam, [...MOONLAND, { d: 0.6, live: (c, t) => beaverArt(c, 360, 1150, 2.1, t, { walk: true }) }], t);
  scopeMask(c, W / 2, 760, 380); counterPill(c, 0, 2, W / 2, 330, span(t, K.two, K.legs + 0.1), (v) => Math.round(v) + ' LEGS!', '#e0283a', 46); }, { d: 0.001 });
// 14 · "and furry people" — a furry little person on the Moon, wings folded
shot(18.29, (c, t, lt) => { const cam = C([[0, 0, 0, 0.12], [1.3, 0, -20, 0.2]], lt);
  view(c, cam, [...MOONLAND, { d: 0.6, live: (c, t) => { bat(c, who(BATFOLK2, { x: 360, y: 1130, s: 1.6, t, arms: ARMS.hip, mouth: 'smile', eyes: 'normal', look: [0, 0], flap: 0.1 }), t, 0.15); } }], t);
  scopeMask(c, W / 2, 760, 400); iconPop(c, 'heart', 520, 520, 0.7, span(t, K.furry, K.furry + 0.25), t); }, { d: 0.35, type: 'fade' });
// 15 · "with bat wings," — FLAP! the wings snap open, BAT WINGS! burst
shot(19.40, (c, t, lt) => { const cam = C([[0, 0, 0, 0.2], [0.89, 0, -10, 0.14]], lt), op = ez.back(span(t, K.wings - 0.1, K.wings + 0.25));
  view(c, cam, [...MOONLAND, { d: 0.6, live: (c, t) => bat(c, who(BATFOLK2, { x: 360, y: 1140, s: 1.6, t, arms: t > K.wings ? ARMS.bothUp : ARMS.hip, mouth: t > K.wings ? 'laugh' : 'smile', eyes: t > K.wings ? 'shut' : 'normal' }), t, 0.15 + 0.85 * op) }], t);
  speedLines(c, t, span(t, K.wings, K.wings + 0.1) * (1 - span(t, K.wings + 0.4, K.wings + 0.7))); burst(c, W / 2, 300, span(t, K.wings, K.wings + 0.2), 'BAT WINGS!', '#ffd23f', '#6a4a84', 54); }, { d: 0.001 });
// 16 · "flying around" — bat folk loop through the purple sky
shot(20.40, (c, t, lt) => { const cam = C([[0, -60, -160, 0.0], [1.1, 60, -200, 0.05]], lt);
  view(c, cam, [MOON_SKY, MOON_HILLS, MOON_GROUND, { d: 0.6, live: (c, t) => { [[BATFOLK, 0, 0.95], [BATFOLK2, 2.1, 0.75], [BATFOLK, 4.2, 0.6]].forEach(([B, ph, s], i) => { const a = t * 1.6 + ph; bat(c, who(B, { x: 360 + Math.cos(a) * 260, y: 760 + Math.sin(a * 1.3) * 140, s, f: Math.sin(a) > 0 ? -1 : 1, pose: 'run', ph: t * 6, t, arms: ARMS.fly, mouth: 'laugh', eyes: 'shut', flapSp: 12 }), t + i); }); } }], t);
  popWord(c, 'WHEEE!', W / 2, 300, t, K.flying + 0.1, { px: 56, col: '#ffd23f', hold: 0.6 }); }, { d: 0.18, type: 'whip', dir: -1 });
// 17 · "and chatting." — two bat folk hover and gossip: blah blah bubbles
shot(21.50, (c, t, lt) => { const cam = C([[0, 0, -40, 0.1], [0.79, 0, -50, 0.16]], lt);
  view(c, cam, [...MOONLAND, { d: 0.6, live: (c, t) => { bat(c, who(BATFOLK, { x: 220, y: 1060 + Math.sin(t * 5) * 18, s: 1.25, t, arms: ARMS.shrug, mouth: 'laugh', eyes: 'normal', look: [0.6, 0] }), t); bat(c, who(BATFOLK2, { x: 500, y: 1060 + Math.sin(t * 5 + 1) * 18, s: 1.25, f: -1, t, arms: ARMS.hip, mouth: 'smile', eyes: 'normal', look: [0.6, 0] }), t + 1); } }], t);
  chatBubble(c, 230, 500, span(t, K.chatting - 0.05, K.chatting + 0.2), 'blah blah!'); chatBubble(c, 500, 430, span(t, K.chatting + 0.2, K.chatting + 0.45), 'nice wings!', true); }, { d: 0.001 });
// 18 · "New Yorkers went wild." — back on the street, everyone jumps; WILD! burst + confetti
shot(22.29, (c, t, lt) => { const cam = C([[0, 0, 0, 0.04], [1.68, 0, -10, 0.12]], lt), wl = t > K.wild - 0.2;
  view(c, cam, [...NY, { d: 0.6, live: (c, t) => [READER_A, READER_B, READER_C, NEWSBOY].forEach((R0, i) => toon(c, who(R0, { x: 110 + i * 165, y: 1120 - (wl ? Math.abs(Math.sin(t * 9 + i * 1.3)) * 50 : 0), s: 1.0, f: i % 2 ? -1 : 1, t, arms: wl ? ARMS.bothUp : ARMS.hold, eyes: wl ? 'shut' : 'wide', mouth: 'laugh' }))) }], t);
  confettiFx(c, t, K.wild, 80); burst(c, W / 2, 320, span(t, K.wild, K.wild + 0.2), 'WILD!', '#ffd23f', '#e0283a', 64); }, { d: 0.35, type: 'fade' });
// 19 · "Everyone rushed to buy a copy," — the crowd runs to the newsboy, papers fly
shot(23.97, (c, t, lt) => { const cam = C([[0, 80, 0, 0.06], [1.6, 160, -10, 0.1]], lt);
  view(c, cam, [...NY, { d: 0.6, live: (c, t) => { const nb = who(NEWSBOY, { x: 600, y: 1120, s: 1.2, f: -1, t, arms: ARMS.wave, mouth: 'laugh', eyes: 'normal', look: [0.6, 0] }); toon(c, nb); paperStack(c, 670, 1110, 10);
    [READER_A, READER_B, READER_C].forEach((R0, i) => toon(c, who(R0, { x: 60 + i * 120 + lt * 220, y: 1110 + i * 6, s: 1.05, pose: 'run', ph: t * 14 + i, t, mouth: 'laugh', eyes: 'normal', look: [0.8, 0] }))); } }], t);
  speedLines(c, t, span(t, K.rushed, K.rushed + 0.1) * 0.7); for (let i = 0; i < 6; i++) { const u = span(t, K.copy - 0.2 + i * 0.07, K.copy + 0.5 + i * 0.07); if (u <= 0 || u >= 1) continue; newspaperArt(c, 560 - u * (200 + i * 50), 760 - Math.sin(u * PI) * 260, 0.18, u * 8 + i, 'MOON!', null, 'THE SUN'); }
  popWord(c, 'SOLD OUT!', W / 2, 300, t, K.copy, { px: 52, col: '#ffd23f', hold: 0.5 }); }, { d: 0.18, type: 'whip', dir: 1 });
// 20 · "and The Sun became" — the office: the editor and paper stacks growing
shot(26.06, (c, t, lt) => { const cam = C([[0, 0, 0, 0.02], [1.7, 0, -20, 0.1]], lt), g = span(t, K.became, K.best);
  view(c, cam, [...OFFICE, { d: 0.6, live: (c, t) => { toon(c, who(EDITOR, { x: 360, y: 1120, s: 1.35, t, arms: ARMS.bothUp, mouth: 'laugh', eyes: 'shut' })); paperStack(c, 70, 1110, 4 + Math.round(g * 22)); paperStack(c, 650, 1110, 4 + Math.round(g * 26)); } }], t);
  coinsFx(c, t, K.became, W / 2, 420, 12); }, { d: 0.35, type: 'fade' });
// 21 · "one of the best-selling papers on Earth." — BEST-SELLER stamp over a planet of newspapers
shot(27.70, (c, t, lt) => { const cam = C([[0, 0, 0, 0.0], [1.84, 0, 0, 0.08]], lt), z = 1 + 0.1 * lt;
  c.save(); moonSky(c, 0, 0, W, H, 'e21'); c.translate(W / 2, 700); c.scale(z, z); c.rotate(lt * 0.15); c.beginPath(); c.arc(0, 0, 250, 0, TAU); inked(c, '#5fa8ff', 6); c.fillStyle = '#6cc04a'; c.beginPath(); c.ellipse(-70, -60, 90, 60, 0.4, 0, TAU); c.ellipse(90, 70, 70, 50, -0.3, 0, TAU); c.fill(); c.restore();
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * 0.8; newspaperArt(c, W / 2 + Math.cos(a) * 320, 700 + Math.sin(a) * 140, 0.22, a, 'MOON!', null, 'THE SUN'); }
  stampFx(c, 'BEST-SELLER!', W / 2, 290, span(t, K.best, K.best + 0.14), '#e0283a', 'ON EARTH'); }, { d: 0.18, type: 'whip', dir: -1 });
// 22 · "Only one problem." — record scratch: the happy crowd freezes in grey, UH-OH
shot(29.54, (c, t, lt) => { const cam = C([[0, 0, 0, 0.12], [1.46, 0, 0, 0.12]], lt), fr = t > K.problem;
  if (fr) c.filter = 'grayscale(0.85)';
  view(c, cam, [...NY, { d: 0.6, live: (c, t) => [READER_A, READER_B, READER_C].forEach((R0, i) => { const o = who(R0, { x: 170 + i * 190, y: 1120, s: 1.15, f: i === 2 ? -1 : 1, t: fr ? K.problem : t, arms: ARMS.hold, eyes: fr ? 'wide' : 'normal', mouth: fr ? 'o' : 'laugh', look: [0.3, 0.5] }); toon(c, o); paperIn(c, o, 'MOON!', 0.22); }) }], t);
  c.filter = 'none'; burst(c, W / 2, 320, span(t, K.problem, K.problem + 0.2), 'UH-OH...', '#ffffff', '#1f1c33', 56); }, { d: 0.001 });
// 23 · "Herschel had no idea!" — Herschel, at his telescope, turns and shrugs: ???
shot(31.00, (c, t, lt) => { const cam = C([[0, 0, 0, 0.1], [1.68, 0, -20, 0.2]], lt), sh = t > K.idea - 0.2;
  view(c, cam, [...CAPE, { d: 0.62, live: (c, t) => telescopeArt(c, 560, 1110, 520, 0.6) }, { d: 0.6, live: (c, t) => toon(c, who(HERSCHEL, { x: 300, y: 1120, s: 1.45, t, arms: sh ? ARMS.shrug : ARMS.hip, mouth: sh ? 'o' : 'line', eyes: sh ? 'wide' : 'normal', look: [-0.3, 0] })) }], t);
  [0, 1, 2].forEach((i) => iconPop(c, 'question', 200 + i * 110, 480 - i * 20, 0.7, span(t, K.idea + i * 0.1, K.idea + i * 0.1 + 0.25), t + i)); }, { d: 0.35, type: 'fade' });
// 24 · "He was far away in South Africa," — sunny savanna; map card
shot(32.68, (c, t, lt) => { const cam = C([[0, -80, -40, 0.15], [2.31, 60, -60, 0.0]], lt);
  view(c, cam, [...AFRICA, { d: 0.62, live: (c, t) => telescopeArt(c, 500, 1110, 420, 0.7) }, { d: 0.6, live: (c, t) => toon(c, who(HERSCHEL, { x: 280, y: 1120, s: 1.1, t, pose: 'look', arms: ARMS.hip, mouth: 'smile', eyes: 'normal', look: [Math.sin(t * 2), 0] })) }], t);
  nameCard(c, 'CAPE OF GOOD HOPE', 'SOUTH AFRICA', W / 2, 260, span(t, K.africa, K.africa + 0.3), '#7a4a2e', '#ffd23f'); arrowFx(c, 560, 1000, 600, 500, span(t, K.far, K.far + 0.4), '#ffd23f', -0.3); popWord(c, 'FAR, FAR AWAY', W / 2, 420, t, K.far, { px: 40, col: '#ffffff', hold: 0.9 }); }, { d: 0.18, type: 'whip', dir: 1 });
// 25 · "and a reporter" — Locke scribbling at his desk, name card
shot(34.99, (c, t, lt) => { const cam = C([[0, 0, 0, 0.04], [0.94, 0, 0, 0.1]], lt), sc = Math.sin(t * 20) * 0.15;
  view(c, cam, [...OFFICE, { d: 0.7, live: (c, t) => toon(c, who(LOCKE, { x: 360, y: 1110, s: 1.45, t, arms: [1.0 + sc, 0.7, -0.1, 0.3], mouth: 'smile', eyes: 'normal', look: [0.3, 0.6] })) },
    { d: 0.6, live: (c, t) => { deskArt(c, 360, 960, 460); paperStack(c, 230, 952, 6); letterArt(c, 430, 940, 1.2, 0.1); } }], t);
  nameCard(c, 'RICHARD ADAMS LOCKE', 'REPORTER', W / 2, 250, span(t, K.reporter, K.reporter + 0.3), '#b5553c'); }, { d: 0.35, type: 'fade' });
// 26 · "had made the whole thing up." — close-up: he laughs, thought bubble shows a bat person; MADE UP! stamp
shot(35.93, (c, t, lt) => { const cam = C([[0, 0, -30, 0.0], [1.51, 0, -40, 0.08]], lt), ha = t > K.up - 0.15;
  view(c, cam, [...OFFICE, { d: 0.6, live: (c, t) => toon(c, who(LOCKE, { x: 300, y: 1540, s: 2.7, t, arms: ha ? [0.9, 2.3, -0.1, 0.3] : ARMS.write, mouth: ha ? 'laugh' : 'smile', eyes: ha ? 'shut' : 'normal', look: [0.5, -0.5] })) }], t);
  thought(c, 520, 300, span(lt, 0.1, 0.4), (g) => { batWings(g, 0, -10, 0.35, t, { col: '#6a4a84' }); toon(g, who(BATFOLK, { x: 0, y: 50, s: 0.35, t, arms: ARMS.wave, mouth: 'smile' })); });
  stampFx(c, 'MADE UP!', W / 2, 560, span(t, K.up, K.up + 0.14), '#e0283a', '100% FAKE'); }, { d: 0.001 });
// 27 · "And the newspaper?" — the editor at his window, everyone turns to him
shot(37.44, (c, t, lt) => { const cam = C([[0, 0, 0, 0.05], [1.33, 0, -20, 0.14]], lt);
  view(c, cam, [...OFFICE, { d: 0.6, live: (c, t) => { toon(c, who(EDITOR, { x: 360, y: 1120, s: 1.45, t, arms: ARMS.hip, mouth: 'smile', eyes: 'tired', look: [0, 0] })); paperStack(c, 70, 1110, 20); paperStack(c, 650, 1110, 24); } }], t);
  iconPop(c, 'question', 360, 450, 0.85, span(t, K.newspaper3, K.newspaper3 + 0.22), t); }, { d: 0.18, type: 'whip', dir: -1 });
// 28 · "It never said sorry." — arms crossed, head shake; NO SORRY stamp
shot(38.77, (c, t, lt) => { const cam = C([[0, 0, 0, 0.14], [1.48, 0, -10, 0.2]], lt), shk = t > K.never ? Math.sin(t * 14) * 8 : 0;
  view(c, cam, [...OFFICE, { d: 0.6, live: (c, t) => { toon(c, who(EDITOR, { x: 360 + shk, y: 1120, s: 1.5, t, arms: ARMS.cross, mouth: 'smile', eyes: t > K.never ? 'shut' : 'tired', look: [0, 0] })); paperStack(c, 70, 1110, 20); paperStack(c, 650, 1110, 24); } }], t);
  iconPop(c, 'cross', 560, 520, 0.8, span(t, K.never, K.never + 0.2), t); stampFx(c, 'NO SORRY', W / 2, 300, span(t, K.sorry, K.sorry + 0.14), '#e0283a', 'NOT EVEN ONE'); }, { d: 0.001 });
// 29 · "It just kept all those new readers." — the street full of happy readers, coins; iris out
shot(40.25, (c, t, lt) => { const cam = C([[0, 0, 0, 0.02], [3.1, 0, -20, 0.14]], lt);
  view(c, cam, [...NY, { d: 0.6, live: (c, t) => { [READER_A, READER_B, READER_C, NEWSBOY].forEach((R0, i) => { const o = who(R0, { x: 110 + i * 165, y: 1120, s: 1.0, f: i % 2 ? -1 : 1, t, arms: ARMS.hold, mouth: 'smile', eyes: t > K.readers ? 'shut' : 'normal', look: [0.3, 0.6] }); toon(c, o); paperIn(c, o, 'MOON!', 0.2); }); } }], t);
  counterPill(c, 0, 9999, W / 2, 300, span(t, K.kept, K.readers + 0.3), (v) => 'READERS ' + '+'.repeat(Math.max(1, Math.round(v / 2000))), '#2e7d4a', 40);
  if (t > K.readers) { coinsFx(c, t, K.readers, W / 2, 700, 14); confettiFx(c, t, K.readers, 60); }
  irisOut(c, span(t, TL.D - 0.95, TL.D - 0.2), 360, 760); }, { d: 0.35, type: 'fade' });

const SCENES = SHOTS.map((s) => (c, t) => s.fn(c, t, t - s.t0));
const CUTS = SHOTS.slice(1).map((s) => Object.assign({ t: s.t0 }, s.cut));

function explainer(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
  composite(ctx, t, SCENES, CUTS, (c) => { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); });
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.filter = 'none'; vignette(ctx, 0.22, 0.4, 0.95); grain(ctx, t, 0.025);
  title(ctx, t); captions(ctx, t);
  const fb = span(t, TL.D - 0.25, TL.D); if (fb > 0) { ctx.fillStyle = '#000'; ctx.globalAlpha = fb; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
}

// =================================== SOUND SCORE ===================================
// Effects only (music is the separate soft pizzicato track from tools/music.py).
function scoreSound(k) {
  k = gainKit(k, 1.5);
  SHOTS.slice(1).forEach((s) => { if (s.cut.type === 'whip') k.play('whoosh', s.t0 - 0.05, { gain: 0.35, soft: true }); });
  [K.believed, K.giant, K.best, K.up, K.sorry].forEach((t) => k.play('stamp', t, { gain: 0.9 }));
  [K.john, K.reporter, K.africa, K.moon, K.beavers + 0.2].forEach((t) => k.play('pop', t, { gain: 0.5, soft: true }));
  [K.bat, K.unicorns, K.wings, K.wild, K.problem].forEach((t) => SND.bloop(k, t, 0, 1, 420));
  [K.spotted, K.newspaper3].forEach((t) => SND.bloop(k, t, 0, 0.8, 700));
  [0, 1, 2].forEach((i) => SND.bloop(k, K.idea + i * 0.1, 0, 0.7, 600 + i * 90));
  [K.two, K.chatting, K.chatting + 0.25].forEach((t) => SND.tap(k, t, 0, 1, 520));
  [K.became, K.readers].forEach((t) => SND.chime(k, t, 0, 0.9));
  k.play('sparkle', K.moon, { gain: 0.5 }); k.play('sparkle', K.famous, { gain: 0.4 }); k.play('sparkle', K.blue, { gain: 0.4 });
  SND.paper(k, K.told, 0, 0.9); SND.paper(k, K.newspaper, 0, 0.7); SND.paper(k, K.copy, 0.2, 0.8); SND.paper(k, K.see, 0, 0.6);
  for (let i = 0; i < 5; i++) SND.swipe(k, K.flying + 0.1 + i * 0.2, (i % 2 ? 0.4 : -0.4), 0.4);
  SND.scratch(k, K.problem - 0.05, 0.3, 0, 1.2); SND.thud(k, K.giant, 0.9);
  SND.chord(k, K.readers + 0.1, ['C4', 'E4', 'G4', 'C5'], 1.2, 2.2);
}
