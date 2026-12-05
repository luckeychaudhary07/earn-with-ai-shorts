// =====================================================================================================
// STORY: "The Man Who Sold The Eiffel Tower" (Paris, 1925)  ·  FUNNY DAY version of Horror Toon 2.5D
// Voice: Kokoro am_michael x1.1 (times below come from data/lines.json + data/words.json of the voice run)
// =====================================================================================================
const TL = { D: 41.804 };
const TITLE = { t: [0.2, 1.6], l1: 'THE MAN WHO SOLD', l2: 'THE EIFFEL TOWER' };
const CAPS = [
  [0.30, 4.03, 'In 1925, a con man *sold* the Eiffel Tower'], [4.03, 5.42, 'to a *scrap metal* dealer.'],
  [5.67, 8.50, 'See, Victor Lustig read that the tower was *rusting*'], [8.84, 10.81, 'and cost Paris a *fortune* to fix.'],
  [10.96, 12.73, 'So he printed *fake* government letters,'], [13.08, 15.75, 'invited scrap dealers to a *fancy hotel,*'],
  [16.09, 17.10, 'and told them a *secret:*'], [17.78, 22.10, 'Paris was *selling* the tower, all 7,000 tons of it, for *scrap!*'],
  [22.35, 26.10, 'One dealer, André Poisson, wanted the tower *so badly*'], [26.28, 28.45, 'he even paid Lustig a *bribe* on top.'],
  [28.60, 29.88, 'Lustig *grabbed* the cash'], [29.88, 31.19, 'and quietly *skipped town.*'],
  [31.49, 33.96, 'But Poisson was so *embarrassed* about being fooled'], [34.49, 35.83, 'he never told the *police.*'],
  [35.98, 37.16, 'So Lustig *came back,*'], [37.62, 41.3, 'and tried to sell the Eiffel Tower all over *again.*'],
];
const RULES = [];
const END = null;
// key words (seconds)
const K = { con: 2.02, sold: 2.75, eiffel: 3.26, scrap: 4.42, dealer: 5.08, victor: 6.21, rusting: 8.09, fortune: 9.87, printed: 11.32, fake: 11.67, gov: 11.86, letters: 12.30,
  dealers: 14.00, hotel: 15.38, secret: 16.78, selling: 18.42, tower7: 19.09, seven: 19.78, tons: 20.76, scrap2: 21.68, andre: 23.20, badly: 25.61, paid: 26.86, bribe: 27.75,
  grabbed: 28.98, cash: 29.47, skipped: 30.56, embarrassed: 32.31, fooled: 33.57, police: 35.54, back: 36.95, eiffel2: 38.80, again: 40.04 };

// ---------- cast (chosen for this story) ----------
const LUSTIG = { jacket: '#3b3346', pants: '#24202e', skin: '#f0c49a', hair: '#1a1416', mustache: true, hat: 'top', hatCol: '#1f1c33', band: '#d8343f', bag: false };
const POISSON = { jacket: '#7fa36a', pants: '#5a4428', skin: '#f2c8a0', hair: '#6b4a2a', glasses: true, hat: 'bowler', hatCol: '#5a4428', bag: false, hairStyle: 'curly' };
const DEALER1 = { jacket: '#b5553c', pants: '#3a3046', skin: '#d99a70', hair: '#2a1a14', mustache: true, hat: 'cap', hatCol: '#5a4428', bag: false };
const DEALER2 = { jacket: '#5fa39a', pants: '#2b3350', skin: '#f0c49a', hair: '#c98a3a', hat: 'straw', hatCol: '#e8c77a', band: '#b5372e', bag: false, hairStyle: 'curly' };
const COP = { jacket: '#2e3f7e', pants: '#1f2a52', skin: '#e8b48a', hair: '#2a1a14', mustache: true, hat: 'kepi', hatCol: '#2e3f6e', band: '#d8343f', bag: false };
const TOURIST = { jacket: '#e58a6a', pants: '#3e5fa8', skin: '#f2c8a0', hair: '#8a4a2a', hairStyle: 'bun', hat: 'straw', hatCol: '#f2c9d6', band: '#e8475f', bag: false };
const who = (cast, o) => Object.assign({}, cast, o);
// where a toon's hand is (idle pose, no lean): front = true for the front arm
function handAt(o, front = true) { const s = o.s || 1, f = o.f || 1, A = o.arms || [0.12, 0.25, -0.1, 0.3], a1 = front ? A[0] : A[2], a2 = front ? A[1] : A[3];
  const hx = 4 + Math.sin(a1) * 46 + Math.sin(a1 + a2) * 42, hy = -178 + Math.cos(a1) * 46 + Math.cos(a1 + a2) * 42; return [o.x + f * s * hx, o.y + s * hy]; }
const ARMS = { up: [2.9, 0.2, -0.1, 0.3], bothUp: [2.7, 0.3, -2.7, -0.3], shake: [1.35, 0.15, -0.1, 0.3], hold: [1.0, 0.9, -0.1, 0.3], rub: [0.9, 1.6, -0.7, -1.4], hip: [0.12, 0.25, -0.9, -1.8], tip: [2.6, 1.2, -0.1, 0.3], hush: [0.9, 2.3, -0.1, 0.3] };

// ---------- reusable set layers (cache keys are always built by the same function) ----------
const SKY = (key, o) => ({ d: 10, cache: [key, -500, -700, 1300, 1500, (c) => daySky(c, -500, -700, 1300, 1500, o)] });
const HILLS = (key, base) => ({ d: 5, cache: [key, -600, 300, 1500, 1500, (c) => { dayHills(c, -600, 1500, base, 120, DAY.hill1, key); }] });
const TOWER = (key, rust, h = 820, x = 360, base = 930, d = 2.6) => ({ d, cache: [key, -200, base - h - 80, 900, base + 20, (c) => towerArt(c, x, base, h, { rust, flag: '#e8475f' })] });
const PARKFG = { d: 1.2, cache: ['parkfg', -700, 300, 1500, 1200, (c) => { [-520, -260, 980, 1240].forEach((x, i) => roundTree(c, x, 960, 300 + (i % 2) * 40, i % 2 ? '#4e9a3c' : '#5aa848', 'pt' + i)); [-80, 800].forEach((x) => streetLamp(c, x, 960, 300)); }] };
const PARKGROUND = { d: 0.6, cache: ['parkground', -900, 900, 1700, 1700, (c) => dayGround(c, -900, 1700, 960, { pathY: 50, pathH: 170 })] };
const PARK = (rust, sky = 'skyP') => [SKY(sky, { sun: [600, 180, 46], clouds: 5, seed: sky }), HILLS('hillsP', 900), TOWER(rust > 0.5 ? 'towerR' : 'towerB', rust), PARKFG, PARKGROUND];
const STREET_SHOPS = [[-560, 230, 330, 'BOULANGERIE', '#c9603f', '#e8475f'], [-310, 240, 300, 'CAFE', '#e58a6a', '#2e7d4a'], [-50, 250, 340, 'LIBRAIRIE', '#5fa39a', '#ffd23f'], [220, 260, 320, 'FLEURS', '#f2c9d6', '#3e7fd8'], [500, 270, 340, 'HOTEL DE CRILLON', '#e9dcc0', '#9e2e3a'], [790, 240, 310, 'BANQUE', '#c7b79a', '#e8475f'], [1050, 250, 330, 'CHAPEAUX', '#d9a34a', '#5fc08a']];
const STREET = [SKY('skyS', { sun: [140, 160, 40], clouds: 4, seed: 'skyS' }), TOWER('towerS', 0.9, 560, 360, 800, 4),
  { d: 1.5, cache: ['shops', -800, 300, 1500, 1000, (c) => STREET_SHOPS.forEach(([x, w, h, sign, wall, aw]) => shopArt(c, x, 940, w, h, { sign, wall, awning: aw, roof: '#4a3a4a' }))] },
  { d: 0.6, cache: ['streetground', -900, 900, 1900, 1700, (c) => { dayGround(c, -900, 1900, 950, { pathY: 20, pathH: 220 }); [-300, 260, 820, 1380].forEach((x) => streetLamp(c, x, 960, 320)); }] }];
const WIN = { x: 250, y: 300, w: 220, h: 260 };
const HOTEL = [{ d: 4, cache: ['hotelOut', -300, 0, 1100, 1300, (c) => { daySky(c, -300, 0, 1100, 1300, { clouds: 3, seed: 'ho' }); towerArt(c, 360, 900, 520, { rust: 0.9 }); }] },
  { d: 1, cache: ['hotelWall', -400, -400, 1200, 1600, (c) => { wallpaperRoom(c, -400, 1200, WIN, { wall: '#9e2e3a', pattern: 'rgba(255,200,120,0.25)', frames: [[-180, 420, 160, 120, '#e9dcc0'], [600, 400, 150, 130, '#bfe6ff']] }); txt(c, 'HOTEL DE CRILLON', 360, 250, { f: TITLE_F(26), c: '#e2b33c', a: 'center', st: INK, sw: 6 }); }],
    live: (c, t) => chandelierArt(c, 590, 200, t) }];
const OWIN = { x: 420, y: 330, w: 200, h: 220 };
const OFFICE = [{ d: 4, cache: ['offOut', -300, 0, 1100, 1300, (c) => { daySky(c, -300, 0, 1100, 1300, { clouds: 4, seed: 'oo' }); }] },
  { d: 1, cache: ['offWall', -400, -400, 1200, 1600, (c) => { wallpaperRoom(c, -400, 1200, OWIN, { wall: '#3e6088', pattern: 'rgba(200,220,255,0.22)', wainscot: '#2e3a55', frames: [[60, 360, 230, 170, '#f4ebd6']] }); txt(c, 'MINISTRY OF POSTS', 175, 430, { f: TITLE_F(17), c: INK, a: 'center' }); txt(c, '(totally real)', 175, 470, { f: CAP_F(18), c: '#c0182a', a: 'center' }); }] }];

// ---------- shots: [start time, draw(c, t, lt)] — every shot moves the camera ----------
const SHOTS = [];
const shot = (t0, fn, cut = { d: 0.001 }) => SHOTS.push({ t0, fn, cut });
const C = (keys, lt) => camAt(keys, lt);

// 1 · title over the park, camera glides toward the tower
shot(0, (c, t, lt) => { const cam = C([[0, -40, -120, -0.05], [1.7, 0, -40, 0.12]], lt);
  view(c, cam, [...PARK(0), { d: 0.6, live: (c, t) => { toon(c, who(TOURIST, { x: 140, y: 1060, s: 0.75, pose: 'walk', ph: t * 7, t })); toon(c, who(DEALER2, { x: 600, y: 1080, s: 0.75, pose: 'walk', ph: t * 7 + 2, f: -1, t })); } }], t);
  nameCard(c, 'PARIS', '1925', W / 2, 330, span(t, 0.6, 1.0)); });
// 2 · "a con man" — Lustig, smug, twirls; CON MAN label
shot(1.67, (c, t, lt) => { const cam = C([[0, 0, 0, 0.02], [1.05, 0, -20, 0.08]], lt);
  view(c, cam, [...PARK(0), { d: 0.6, live: (c, t) => toon(c, who(LUSTIG, { x: 360, y: 1290, s: 2.4, pose: 'idle', t, arms: ARMS.hip, eyes: 'tired', mouth: t > K.con ? 'laugh' : 'smile', look: [0.5, 0] })) }], t);
  nameCard(c, 'VICTOR LUSTIG', 'CON MAN', W / 2, 250, span(t, K.con, K.con + 0.3), '#3b3346', '#e8475f'); sparkles(c, t, 520, 520, 70, 5); }, { d: 0.18, type: 'whip', dir: 1 });
// 3 · "sold" — handshake, SOLD! stamp, coins, flash, shake
shot(2.70, (c, t, lt) => { const cam = C([[0, 0, 0, 0.05], [0.56, 0, 0, 0.09]], lt); c.save(); shake(c, t, [K.sold], 12, 0.3);
  const pump = t > K.sold ? Math.sin(t * 22) * 0.12 : 0;
  view(c, cam, [...PARK(0), { d: 0.6, live: (c, t) => { toon(c, who(LUSTIG, { x: 250, y: 1120, s: 1.35, t, arms: [1.35 + pump, 0.15, -0.1, 0.3], eyes: 'tired', mouth: 'smile', look: [0.6, 0] })); toon(c, who(POISSON, { x: 470, y: 1120, s: 1.35, f: -1, t, arms: [1.35 - pump, 0.15, -2.6, -0.3], eyes: t > K.sold ? 'shut' : 'normal', mouth: 'laugh', look: [0.6, 0] })); } }], t); c.restore();
  flashFx(c, t, K.sold, 0.14, 0.35); coinsFx(c, t, K.sold, W / 2, 760, 12); stampFx(c, 'SOLD!', W / 2, 300, span(t, K.sold, K.sold + 0.14)); });
// 4 · "the Eiffel Tower" — tilt up the tower, sparkles, confetti
shot(3.21, (c, t, lt) => { const cam = C([[0, 0, 200, 0.25], [0.82, 0, -420, 0.25]], lt);
  view(c, cam, PARK(0), t); sparkles(c, t, W / 2, 330, 120, 9); confettiFx(c, t, K.eiffel, 60); }, { d: 0.001 });
// 5 · "to a scrap metal dealer." — Poisson laughs by his scrap pile
shot(4.03, (c, t, lt) => { const cam = C([[0, 60, 0, 0], [1.64, 0, -10, 0.07]], lt);
  view(c, cam, [...PARK(0), { d: 0.62, cache: ['scrap', 300, 700, 900, 1120, (c) => scrapPile2D(c, 560, 1080)] },
    { d: 0.6, live: (c, t) => toon(c, who(POISSON, { x: 300, y: 1130, s: 1.6, t, arms: t > K.scrap ? ARMS.bothUp : ARMS.hold, mouth: 'laugh', eyes: t > K.dealer ? 'shut' : 'normal', look: [0.6, 0] })) }], t);
  nameCard(c, 'ANDRÉ POISSON', 'SCRAP METAL DEALER', W / 2, 250, span(t, K.scrap, K.scrap + 0.3), '#2e5a44'); arrowFx(c, 560, 300, 600, 640, span(t, K.dealer, K.dealer + 0.35)); }, { d: 0.18, type: 'whip', dir: -1 });
// 6 · "See, Victor Lustig" — the Paris street; Lustig strolls in (truck with him)
shot(5.61, (c, t, lt) => { const px = 120 + 150 * lt, cam = { x: (px - 280) * 1.3 + HAND(t) * 4, y: 0, z: 0.05 };
  view(c, cam, [...STREET, { d: 0.6, live: (c, t) => { toon(c, who(LUSTIG, { x: px, y: 1090, s: 1.15, pose: 'walk', ph: px * 0.06, t, mouth: 'smile', look: [0.6, 0] })); toon(c, who(TOURIST, { x: 820 - lt * 60, y: 1070, s: 0.9, pose: 'walk', ph: t * 7, f: -1, t })); } }], t);
  nameCard(c, 'VICTOR LUSTIG', null, W / 2, 250, span(t, K.victor, K.victor + 0.3), '#3b3346', '#e8475f'); }, { d: 0.35, type: 'fade' });
// 7 · "read that the tower was rusting" — café table, newspaper; the headline flies in on "rusting"
shot(6.97, (c, t, lt) => { const cam = C([[0, -220, 0, 0.12], [1.9, -250, -10, 0.2]], lt), n = span(t, K.rusting, K.rusting + 0.35);
  view(c, cam, [...STREET, { d: 0.6, live: (c, t) => { cafeTableArt(c, 170, 1090); const o = who(LUSTIG, { x: 60, y: 1090, s: 1.2, pose: 'sit', t, arms: ARMS.hold, eyes: t > K.rusting ? 'wide' : 'normal', mouth: t > K.rusting ? 'o' : 'line', look: [0.6, 0.3] }); toon(c, o); const [hx, hy] = handAt(o); newspaperArt(c, hx + 30, hy - 40, 0.28, -0.08, 'NEWS'); } }], t);
  if (n > 0) { c.fillStyle = `rgba(10,8,20,${0.35 * n})`; c.fillRect(0, 0, W, H); newspaperArt(c, W / 2, 560, lerp(0.2, 1.15, ez.out3(n)), (1 - n) * 6 - 0.05, 'TOWER RUSTING!', (g) => { g.fillStyle = '#bfe4f7'; g.fillRect(-120, -96, 240, 140); towerArt(g, 0, 40, 130, { rust: 1 }); }); } }, { d: 0.001 });
// 8 · "and cost Paris a fortune to fix." — rusty tower, repair bill counter, coins
shot(8.78, (c, t, lt) => { const cam = C([[0, 0, 120, 0.2], [2.1, 0, -260, 0.28]], lt);
  view(c, cam, PARK(0.95), t); counterPill(c, 0, 1000000, W / 2, 760, span(t, K.fortune, K.fortune + 0.7), (v) => 'REPAIRS: ' + Math.round(v).toLocaleString('en-US') + ' F', '#e0283a', 34); coinsFx(c, t, K.fortune, W / 2, 200, 14); }, { d: 0.18, type: 'whip', dir: 1 });
// 9 · "So he printed" — Lustig's office, stamping papers
shot(10.90, (c, t, lt) => { const cam = C([[0, 0, 0, 0.02], [0.72, 0, 0, 0.06]], lt), hit = Math.max(0, Math.sin((t - K.printed) * 14));
  view(c, cam, [...OFFICE, { d: 0.7, live: (c, t) => { const o = who(LUSTIG, { x: 360, y: 1110, s: 1.45, t, arms: [lerp(1.0, 1.9, hit), 0.6, -0.1, 0.3], mouth: 'smile', eyes: 'tired', look: [0.3, 0.6] }); toon(c, o); } },
    { d: 0.6, live: (c, t) => { deskArt(c, 360, 960, 460); paperStack(c, 220, 952, 7); paperStack(c, 500, 952, 5); } }], t);
  if (t > K.printed) [0, 1, 2].forEach((i) => popWord(c, 'STAMP!', 230 + i * 130, 760 - i * 40, t, K.printed + i * 0.22, { px: 28, col: '#ffd23f', hold: 0.25 })); }, { d: 0.18, type: 'whip', dir: -1 });
// 10 · "fake government" — close-up wink; OFFICIAL (NOT REALLY) stamp
shot(11.62, (c, t, lt) => { const cam = C([[0, 0, -40, 0.0], [0.3, 0, -40, 0.06]], lt), wink = t > K.fake + 0.1 && t < K.fake + 0.45;
  view(c, cam, [...OFFICE, { d: 0.6, live: (c, t) => { const o = who(LUSTIG, { x: 340, y: 1500, s: 2.7, t, arms: [2.2, 0.9, -0.1, 0.3], eyes: wink ? 'shut' : 'tired', mouth: 'smile', look: [0.5, 0] }); toon(c, o); const [hx, hy] = handAt(o); letterArt(c, hx + 10, hy - 30, 1.3, -0.2); letterArt(c, hx + 40, hy - 10, 1.3, 0.15); } }], t);
  speedLines(c, t, 1 - span(lt, 0, 0.45)); stampFx(c, 'OFFICIAL', W / 2, 300, span(t, K.gov, K.gov + 0.14), '#e0283a', '(NOT REALLY)'); }, { d: 0.001 });
// 11 · "letters," — envelopes fly across Paris
shot(12.25, (c, t, lt) => { const cam = C([[0, 0, -60, -0.05], [0.8, 0, -100, 0.0]], lt);
  view(c, cam, STREET, t); for (let i = 0; i < 7; i++) { const u = span(lt, i * 0.06, i * 0.06 + 0.65); if (u <= 0 || u >= 1) continue; letterArt(c, 80 + i * 90 + u * 120, 640 - u * 380 + i * 18, 0.6 + u * 1.4, Math.sin(u * 8 + i) * 0.4); } }, { d: 0.18, type: 'whip', dir: 1 });
// 12 · "invited scrap dealers" — three dealers read the invitation, idea bulbs pop
shot(13.02, (c, t, lt) => { const cam = C([[0, 900, 0, 0.1], [1.42, 920, -10, 0.16]], lt);
  view(c, cam, [...STREET, { d: 0.6, live: (c, t) => [POISSON, DEALER1, DEALER2].forEach((P2, i) => { const o = who(P2, { x: 1010 + (i - 1) * 130, y: 1090, s: 1.05, t, f: i === 2 ? -1 : 1, arms: ARMS.hold, eyes: t > K.dealers + i * 0.08 ? 'wide' : 'normal', mouth: t > K.dealers + i * 0.08 ? 'grin' : 'line', look: [0.4, 0.6] }); toon(c, o); const [hx, hy] = handAt(o); letterArt(c, hx + (i === 2 ? -10 : 10), hy - 20, 0.7, 0.1); }) }], t);
  [0, 1, 2].forEach((i) => iconPop(c, 'idea', 230 + i * 130, 560, 0.75, span(t, K.dealers + i * 0.08, K.dealers + i * 0.08 + 0.3), t)); }, { d: 0.35, type: 'fade' });
// 13 · "to a fancy hotel," — the dealers walk to the HOTEL DE CRILLON, sparkles on the sign
shot(14.44, (c, t, lt) => { const cam = C([[0, 1170, 60, 0.18], [1.6, 1210, -80, 0.26]], lt);
  view(c, cam, [...STREET, { d: 0.6, live: (c, t) => [POISSON, DEALER1, DEALER2].forEach((P2, i) => toon(c, who(P2, { x: 760 + lt * 90 - i * 110, y: 1090, s: 1.0, pose: 'walk', ph: t * 8 + i, t, mouth: 'smile', look: [0.6, -0.1] }))) }], t);
  if (t > K.hotel) sparkles(c, t, W / 2, 470, 150, 9); }, { d: 0.001 });
// 14 · "and told them a secret:" — hotel salon; Lustig whispers, the room darkens around him
shot(16.03, (c, t, lt) => { const cam = C([[0, 0, 0, 0.0], [1.7, -60, -20, 0.12]], lt), dark = span(t, K.secret - 0.2, K.secret + 0.4);
  view(c, cam, [...HOTEL, { d: 0.6, live: (c, t) => { toon(c, who(LUSTIG, { x: 230, y: 1120, s: 1.3, t, arms: ARMS.hush, eyes: 'tired', mouth: 'smile', look: [0.6, 0] })); toon(c, who(POISSON, { x: 400, y: 1120, s: 1.25, f: -1, t, eyes: 'wide', mouth: 'o', look: [0.6, 0] })); toon(c, who(DEALER1, { x: 530, y: 1120, s: 1.25, f: -1, t, eyes: 'wide', mouth: 'o', look: [0.6, 0] })); } }], t);
  if (dark > 0) darkness(c, 0.6 * dark, [{ x: 230, y: 760, r: 300, k: 1 }]); iconPop(c, 'exclaim', 240, 470, 0.7, span(t, K.secret, K.secret + 0.25), t); }, { d: 0.35, type: 'fade' });
// 15 · "Paris was selling" — the dealers' jaws drop, punch-in, speed lines
shot(17.72, (c, t, lt) => { const cam = C([[0, 80, 0, 0.1], [1.3, 80, 0, 0.14]], lt); cam.z += (punch(t, [K.selling], 0.12, 0.6) - 1);
  view(c, cam, [...HOTEL, { d: 0.6, live: (c, t) => { const sh = t > K.selling; toon(c, who(POISSON, { x: 330, y: 1120, s: 1.3, t, arms: sh ? ARMS.bothUp : undefined, eyes: sh ? 'wide' : 'normal', mouth: sh ? 'o' : 'line', sweat: sh, look: [-0.3, 0] })); toon(c, who(DEALER1, { x: 500, y: 1120, s: 1.3, f: -1, t, arms: sh ? ARMS.bothUp : undefined, eyes: sh ? 'wide' : 'normal', mouth: sh ? 'o' : 'line', sweat: sh, look: [0.3, 0] })); } }], t);
  speedLines(c, t, span(t, K.selling, K.selling + 0.1) * (1 - span(t, K.selling + 0.5, K.selling + 0.9))); iconPop(c, 'exclaim', 300, 470, 0.75, span(t, K.selling, K.selling + 0.22), t); iconPop(c, 'exclaim', 480, 470, 0.75, span(t, K.selling + 0.08, K.selling + 0.3), t + 1); }, { d: 0.001 });
// 16 · "the tower, all seven thousand tons" — FOR SALE stamp, 7,000 TONS counter, thud + shake on "tons"
shot(19.0, (c, t, lt) => { const cam = C([[0, 0, -200, 0.25], [2.6, 0, 40, 0.1]], lt); c.save(); shake(c, t, [K.tons], 16, 0.4);
  view(c, cam, PARK(0.95), t); c.restore(); stampFx(c, 'FOR SALE', W / 2, 260, span(t, K.tower7, K.tower7 + 0.14), '#2e7d4a');
  counterPill(c, 0, 7000, W / 2, 760, span(t, K.seven, K.tons), (v) => Math.round(v).toLocaleString('en-US') + ' TONS', '#3e7fd8', 40); }, { d: 0.18, type: 'whip', dir: 1 });
// 17 · "for scrap!" — the dealers jump for joy, SCRAP! burst, confetti
shot(21.60, (c, t, lt) => { const cam = C([[0, 0, 0, 0.06], [0.75, 0, -10, 0.1]], lt), j = (k) => -Math.abs(Math.sin(t * 9 + k)) * 60;
  view(c, cam, [...HOTEL, { d: 0.6, live: (c, t) => { toon(c, who(LUSTIG, { x: 150, y: 1120, s: 1.2, t, arms: ARMS.hip, eyes: 'tired', mouth: 'smile', look: [0.6, 0] })); toon(c, who(POISSON, { x: 360, y: 1120 + j(0), s: 1.25, t, arms: ARMS.bothUp, eyes: 'shut', mouth: 'laugh' })); toon(c, who(DEALER1, { x: 540, y: 1120 + j(1.3), s: 1.25, f: -1, t, arms: ARMS.bothUp, eyes: 'shut', mouth: 'laugh' })); } }], t);
  confettiFx(c, t, K.scrap2, 80); burst(c, W / 2, 330, span(t, K.scrap2, K.scrap2 + 0.22), 'SCRAP!', '#ffd23f', '#e0283a', 56); }, { d: 0.001 });
// 18 · "One dealer, André Poisson" — spotlight swings onto Poisson; name card
shot(22.29, (c, t, lt) => { const cam = C([[0, 0, 0, 0.1], [1.9, 20, -10, 0.24]], lt), sx = lerp(560, 360, ez.out3(span(lt, 0, 0.45)));
  view(c, cam, [...HOTEL, { d: 0.6, live: (c, t) => { toon(c, who(DEALER1, { x: 560, y: 1120, s: 1.25, f: -1, t, eyes: 'normal', look: [0.5, 0] })); toon(c, who(POISSON, { x: 360, y: 1120, s: 1.35, t, mouth: 'smile', look: [0, 0] })); toon(c, who(LUSTIG, { x: 160, y: 1120, s: 1.25, t, arms: ARMS.hip, eyes: 'tired', look: [0.6, 0] })); } }], t);
  darkness(c, 0.62, [{ x: sx, y: 760, r: 260, k: 1 }]); nameCard(c, 'ANDRÉ POISSON', 'THE BUYER', W / 2, 250, span(t, K.andre, K.andre + 0.3), '#2e5a44'); }, { d: 0.35, type: 'fade' });
// 19 · "wanted the tower so badly" — dreamy close-up, hearts, thought bubble with the tower
shot(24.20, (c, t, lt) => { const cam = C([[0, 0, 0, 0.0], [2.1, 0, -20, 0.08]], lt);
  view(c, cam, [...HOTEL, { d: 0.6, live: (c, t) => toon(c, who(POISSON, { x: 330, y: 1560, s: 2.8, t, arms: [0.9, 1.6, -0.9, -1.6], eyes: t > K.badly ? 'shut' : 'normal', mouth: t > K.badly ? 'laugh' : 'smile', look: [0.4, -0.6] })) }], t);
  thought(c, 520, 280, span(lt, 0.15, 0.5), (g) => towerArt(g, 0, 70, 140, { flag: '#e8475f' }));
  for (let i = 0; i < 6; i++) { const u = (t * 0.45 + i / 6) % 1; iconPop(c, 'heart', 120 + i * 95 + Math.sin(t * 2 + i) * 20, 980 - u * 600, 0.35 + 0.15 * Math.sin(i), 1 - u); } }, { d: 0.001 });
// 20 · "he even paid Lustig" — Poisson holds out the cash, Lustig rubs his hands
shot(26.22, (c, t, lt) => { const cam = C([[0, 0, 0, 0.08], [1.5, -20, 0, 0.14]], lt), rubk = Math.sin(t * 16) * 0.25;
  view(c, cam, [...HOTEL, { d: 0.6, live: (c, t) => { const p = who(POISSON, { x: 240, y: 1120, s: 1.4, t, arms: ARMS.shake, mouth: 'smile', look: [0.6, 0] }); toon(c, p); const [hx, hy] = handAt(p); moneyStack(c, hx + 10, hy + 4, 0.9);
    toon(c, who(LUSTIG, { x: 480, y: 1120, s: 1.4, f: -1, t, arms: [0.9 + rubk, 1.6, -0.7 - rubk, -1.4], eyes: 'tired', mouth: 'smile', look: [0.6, 0] })); } }], t);
  iconPop(c, 'money', 240, 520, 0.8, span(t, K.paid, K.paid + 0.25), t); }, { d: 0.18, type: 'whip', dir: -1 });
// 21 · "a bribe on top" — BRIBE! burst, coins, flash
shot(27.65, (c, t, lt) => { const cam = C([[0, 0, 40, 0.2], [0.95, 0, 40, 0.26]], lt); c.save(); shake(c, t, [K.bribe], 10, 0.3);
  view(c, cam, [...HOTEL, { d: 0.6, live: (c, t) => { const p = who(POISSON, { x: 260, y: 1120, s: 1.4, t, arms: ARMS.shake, mouth: 'smile', look: [0.6, 0] }); toon(c, p); const [hx, hy] = handAt(p); moneyStack(c, hx + 10, hy + 4, 0.9); moneyStack(c, hx + 10, hy - 56, 0.9);
    toon(c, who(LUSTIG, { x: 470, y: 1120, s: 1.4, f: -1, t, arms: ARMS.shake, eyes: t > K.bribe ? 'shut' : 'tired', mouth: t > K.bribe ? 'laugh' : 'smile', look: [0.6, 0] })); } }], t); c.restore();
  flashFx(c, t, K.bribe, 0.14, 0.3); coinsFx(c, t, K.bribe, W / 2, 760, 14); burst(c, W / 2, 330, span(t, K.bribe, K.bribe + 0.22), 'BRIBE!', '#8fd08a', '#1f1c33', 56); }, { d: 0.001 });
// 22 · "Lustig grabbed the cash" — snatch! speed lines, he holds it up laughing
shot(28.54, (c, t, lt) => { const cam = C([[0, 60, 0, 0.12], [1.3, 80, -30, 0.2]], lt); cam.z += punch(t, [K.cash], 0.1, 0.5) - 1; const got = t > K.grabbed;
  view(c, cam, [...HOTEL, { d: 0.6, live: (c, t) => { toon(c, who(POISSON, { x: 220, y: 1120, s: 1.4, t, arms: got ? undefined : ARMS.shake, eyes: got ? 'wide' : 'normal', mouth: got ? 'o' : 'smile', look: [0.6, 0] })); const o = who(LUSTIG, { x: 470, y: 1120, s: 1.4, f: -1, t, arms: got ? ARMS.up : ARMS.rub, eyes: got ? 'shut' : 'tired', mouth: got ? 'laugh' : 'smile', look: [0.6, 0] }); toon(c, o); if (got) { const [hx, hy] = handAt(o); moneyStack(c, hx, hy - 10, 1.1); } } }], t);
  speedLines(c, t, span(t, K.grabbed, K.grabbed + 0.08) * (1 - span(t, K.grabbed + 0.35, K.grabbed + 0.7))); sparkles(c, t, 470, 560, 90, 6, '#bff5c0'); }, { d: 0.18, type: 'whip', dir: 1 });
// 23 · "and quietly" — tiptoe along the street with the money bag
shot(29.82, (c, t, lt) => { const px = 200 + lt * 120, cam = { x: (px - 300) * 1.3, y: 0, z: 0.12 };
  view(c, cam, [...STREET, { d: 0.6, live: (c, t) => { const o = who(LUSTIG, { x: px, y: 1090 - Math.abs(Math.sin(t * 6)) * 16, s: 1.25, pose: 'walk', ph: t * 5, t, arms: [0.6, 1.2, -2.4, -0.4], eyes: 'tired', mouth: 'smile', look: [0.8, 0] }); toon(c, o); const [hx, hy] = handAt(o); moneyBag(c, hx + 10, hy + 26); } }], t);
  iconPop(c, 'zzz', 480, 560, 0.7, span(t, 29.95, 30.2), t); }, { d: 0.001 });
// 24 · "skipped town." — he runs off, dust puffs
shot(30.51, (c, t, lt) => { const px = 240 + lt * 600, cam = { x: 200 + lt * 120, y: 0, z: 0.08 };
  view(c, cam, [...STREET, { d: 0.6, live: (c, t) => { const o = who(LUSTIG, { x: px, y: 1090, s: 1.15, pose: 'run', ph: t * 16, t, eyes: 'shut', mouth: 'laugh', look: [0.8, 0] }); toon(c, o); moneyBag(c, px - 40, 900); } }], t);
  const [sx, sy] = toScreen(cam, 0.6, px - 30, 1090); dust(c, t, K.skipped, sx, sy); }, { d: 0.18, type: 'whip', dir: 1 });
// 25 · "But Poisson" — waiting alone under the tower, question mark
shot(31.43, (c, t, lt) => { const cam = C([[0, 0, -20, 0.05], [0.95, 0, -20, 0.1]], lt);
  view(c, cam, [...PARK(0.95), { d: 0.6, live: (c, t) => toon(c, who(POISSON, { x: 360, y: 1120, s: 1.45, pose: 'look', t, arms: [0.12, 0.25, -0.9, -1.8], eyes: 'normal', mouth: 'line', look: [Math.sin(t * 2), -0.2] })) }], t);
  iconPop(c, 'question', 470, 520, 0.75, span(lt, 0.15, 0.4), t); }, { d: 0.35, type: 'fade' });
// 26 · "was so embarrassed about being fooled" — red face, covers it; a tourist points and laughs
shot(32.25, (c, t, lt) => { const cam = C([[0, 0, 0, 0.08], [2.2, 0, -10, 0.15]], lt), cov = t > K.embarrassed;
  view(c, cam, [...PARK(0.95), { d: 0.6, live: (c, t) => { toon(c, who(POISSON, { x: 270, y: 1120, s: 1.4, pose: cov ? 'cover' : 'idle', t, skin: cov ? '#f08a80' : POISSON.skin, eyes: cov ? 'shut' : 'wide', mouth: 'wobble', sweat: true })); toon(c, who(TOURIST, { x: 500, y: 1120, s: 1.3, f: -1, pose: t > K.fooled ? 'laugh' : 'idle', t, arms: t > K.fooled ? [1.5, 0.1, -0.9, -1.8] : undefined, eyes: t > K.fooled ? 'shut' : 'normal', mouth: t > K.fooled ? 'laugh' : 'smile', look: [0.6, 0] })); } }], t);
  iconPop(c, 'sweat', 190, 600, 0.6, span(t, K.embarrassed, K.embarrassed + 0.2), t); burst(c, 520, 380, span(t, K.fooled, K.fooled + 0.2), 'HA HA!', '#ffffff', '#1f1c33', 40, 0.08); }, { d: 0.001 });
// 27 · "he never told the police." — a policeman strolls past; Poisson freezes; NOT A WORD
shot(34.43, (c, t, lt) => { const cam = C([[0, 0, 0, 0.1], [1.55, 0, -10, 0.16]], lt), cx = lerp(640, 470, span(lt, 0, 1.2));
  view(c, cam, [...PARK(0.95), { d: 0.6, live: (c, t) => { toon(c, who(COP, { x: cx, y: 1120, s: 1.35, f: -1, pose: lt < 1.2 ? 'walk' : 'idle', ph: t * 7, t, mouth: 'smile', look: [0.6, 0] })); toon(c, who(POISSON, { x: 250, y: 1120, s: 1.4, t, arms: t > K.police ? ARMS.hush : undefined, eyes: 'wide', mouth: 'wobble', sweat: true, look: [-0.8, 0] })); } }], t);
  iconPop(c, 'cross', 250, 480, 0.8, span(t, K.police, K.police + 0.2), t); nameCard(c, 'NOT A WORD', null, W / 2, 250, span(t, K.police, K.police + 0.3), '#1f1c33', '#e0283a'); }, { d: 0.18, type: 'whip', dir: -1 });
// 28 · "So Lustig came back," — he walks back toward us and tips his hat
shot(35.92, (c, t, lt) => { const cam = C([[0, 0, 0, 0.0], [1.7, 0, -30, 0.12]], lt), walking = t < K.back, s = lerp(0.9, 1.6, ez.out3(span(lt, 0, 1.0)));
  view(c, cam, [...STREET, { d: 0.6, live: (c, t) => toon(c, who(LUSTIG, { x: 360, y: lerp(1060, 1160, span(lt, 0, 1.0)), s, pose: walking ? 'walk' : 'idle', ph: t * 7, t, arms: walking ? undefined : ARMS.tip, eyes: 'tired', mouth: 'smile', look: [0, 0] })) }], t);
  if (t > K.back) sparkles(c, t, 360, 600, 110, 7); nameCard(c, 'LUSTIG', 'IS BACK', W / 2, 250, span(t, K.back, K.back + 0.3), '#3b3346', '#ffd23f'); }, { d: 0.35, type: 'fade' });
// 29 · "and tried to sell the Eiffel Tower" — FOR SALE sign under the tower, he points up
shot(37.56, (c, t, lt) => { const cam = C([[0, 0, 60, 0.12], [1.9, 0, -160, 0.08]], lt);
  view(c, cam, [...PARK(0.95), { d: 0.6, live: (c, t) => { saleSign(c, 470, 1120); toon(c, who(LUSTIG, { x: 270, y: 1120, s: 1.4, pose: t > K.eiffel2 ? 'point' : 'idle', t, arms: t > K.eiffel2 ? [2.6, 0.1, -0.1, 0.3] : ARMS.hip, eyes: 'tired', mouth: 'smile', look: [0.5, -0.5] })); } }], t);
  arrowFx(c, 300, 620, 380, 280, span(t, K.eiffel2, K.eiffel2 + 0.35), '#ffffff', -0.2); }, { d: 0.18, type: 'whip', dir: 1 });
// 30 · "all over again." — AGAIN! stamp, confetti, laugh; iris out
shot(39.40, (c, t, lt) => { const cam = C([[0, 0, 0, 0.16], [1.4, 0, -10, 0.2]], lt); c.save(); shake(c, t, [K.again], 10, 0.3);
  view(c, cam, [...PARK(0.95), { d: 0.6, live: (c, t) => { saleSign(c, 470, 1120); toon(c, who(LUSTIG, { x: 280, y: 1120, s: 1.45, pose: t > K.again ? 'laugh' : 'idle', t, eyes: t > K.again ? 'shut' : 'tired', mouth: t > K.again ? 'laugh' : 'smile', look: [0.4, 0] })); } }], t); c.restore();
  flashFx(c, t, K.again, 0.14, 0.3); confettiFx(c, t, K.again, 90); stampFx(c, 'AGAIN!', W / 2, 290, span(t, K.again, K.again + 0.14), '#e0283a', 'SALE #2');
  irisOut(c, span(t, TL.D - 0.95, TL.D - 0.2), 300, 760); }, { d: 0.001 });

// ---------- small story props ----------
function scrapPile2D(c, x, base) { const R = rng('scrap2d'); c.beginPath(); c.ellipse(x, base, 170, 70, 0, PI, TAU); inked(c, '#6e737a', 4);
  for (let i = 0; i < 16; i++) { const a = PI + R() * PI, r = R() * 140, px = x + Math.cos(a) * r, py = base + Math.sin(a) * r * 0.45 - 10; c.save(); c.translate(px, py); c.rotate(R() * 3); if (i % 3 === 0) { c.beginPath(); c.rect(-50, -6, 100, 12); inked(c, '#8a8f96', 3); } else if (i % 3 === 1) { c.beginPath(); c.arc(0, 0, 20, 0, TAU); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(); c.strokeStyle = '#a35a2e'; c.lineWidth = 5; c.stroke(); } else { c.beginPath(); c.rect(-30, -22, 60, 44); inked(c, '#b9bdc2', 3); } c.restore(); } }
function moneyBag(c, x, y) { c.beginPath(); c.moveTo(x - 26, y - 34); c.quadraticCurveTo(x - 50, y + 30, x, y + 34); c.quadraticCurveTo(x + 50, y + 30, x + 26, y - 34); c.closePath(); inked(c, '#c9a96a', 4); c.beginPath(); c.moveTo(x - 20, y - 36); c.lineTo(x + 20, y - 36); c.strokeStyle = INK; c.lineWidth = 6; c.stroke(); txt(c, '$', x, y + 16, { f: TITLE_F(30), c: '#2e7d4a', a: 'center' }); }
function saleSign(c, x, base) { c.beginPath(); c.rect(x - 6, base - 260, 12, 260); inked(c, '#9a6a43', 3); c.beginPath(); c.rect(x - 110, base - 300, 220, 80); inked(c, '#f2d37a', 4); txt(c, 'FOR SALE', x, base - 248, { f: TITLE_F(30), c: INK, a: 'center' }); }

const SCENES = SHOTS.map((s) => (c, t) => s.fn(c, t, t - s.t0));
const CUTS = SHOTS.slice(1).map((s) => Object.assign({ t: s.t0 }, s.cut));

function explainer(ctx, t) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.filter = 'none'; ctx.globalCompositeOperation = 'source-over';
  composite(ctx, t, SCENES, CUTS, (c) => { c.fillStyle = '#000'; c.fillRect(0, 0, W, H); });
  ctx.setTransform(1, 0, 0, 1, 0, 0); vignette(ctx, 0.22, 0.4, 0.95); grain(ctx, t, 0.025);
  title(ctx, t); captions(ctx, t);
  const fb = span(t, TL.D - 0.25, TL.D); if (fb > 0) { ctx.fillStyle = '#000'; ctx.globalAlpha = fb; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
}

// =================================== SOUND SCORE ===================================
// Effects only (the funny background music is a separate track from tools/music.py, mixed by render.mjs):
// a whoosh on whip cuts, small pops/dings on the beats, stamps on stamps, a happy chord at the end.
function scoreSound(k) {
  k = gainKit(k, 1.5);
  SHOTS.slice(1).forEach((s) => { if (s.cut.type === 'whip') k.play('whoosh', s.t0 - 0.05, { gain: 0.35, soft: true }); });
  [K.sold, K.gov, K.tower7, K.again].forEach((t) => k.play('stamp', t, { gain: 0.9 }));
  [K.con, K.scrap, K.victor, K.andre, K.back, K.police].forEach((t) => k.play('pop', t, { gain: 0.5, soft: true }));
  [K.fortune, K.paid, K.bribe, K.cash].forEach((t) => SND.chime(k, t, 0, 0.9));
  [K.dealers, K.dealers + 0.08, K.dealers + 0.16].forEach((t) => SND.bloop(k, t, 0, 0.8, 700));
  [K.selling, K.scrap2, K.fooled].forEach((t) => SND.bloop(k, t, 0, 1, 420));
  k.play('sparkle', K.eiffel, { gain: 0.5 }); k.play('sparkle', K.hotel, { gain: 0.5 }); k.play('sparkle', K.back, { gain: 0.4 });
  SND.thud(k, K.tons, 1.2); for (let i = 0; i < 3; i++) k.play('stamp', K.printed + i * 0.22, { gain: 0.35, soft: true });
  k.play('riser', K.skipped - 0.1, { dur: 0.5, gain: 0.2 }); k.play('glitch', K.embarrassed, { gain: 0.15, soft: true });
  SND.paper(k, K.rusting, 0, 0.9); SND.paper(k, K.letters, 0.3, 0.8);
  SND.chord(k, K.again + 0.1, ['C4', 'E4', 'G4', 'C5'], 1.2, 2.2);
}
