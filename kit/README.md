# Earn With AI — daily short kit

Drop-in files for the faceless-shorts skill, Tall Tale 3D style.

## ⭐ DETAILED ANIMATION STANDARD (owner's request, 2026-12-06 — follow this every day)
The owner said the old videos looked flat/weak. Every video must now be richly detailed, whatever it costs in time.
**This section OVERRIDES the older settings in the scheduled-task prompt** (`QS='&res=0.6&aa=0&shadow=1024' FPS=24` for the final video,
the 10-minute foreground render, `sheet ... 1 7`, the pig-war pattern file): those are now only for quick previews.
Also copy `paris.js` + `fx.js` into `src/core/`, and run `prefix_words.py` after `voice.py`.
Pattern to copy: `tall-tale/example-detailed-eiffel-shots.js` (34 shots for 42 s). Setup: copy `toon.js`, `pigwar.js`,
`paris.js`, `fx.js` into `src/core/`.
1. **A new picture on every key word.** 30-40 shots for ~40 s (each 0.5-2 s). Cut with `at('word', line)` (= Wd - 0.05),
   not only at line starts. Each noun/verb that matters ("sold", "fake", "bribe", "tons", "police") gets its own shot or beat.
2. **Word timing:** after voice.py run `~/fs-skill/scripts/py kit/tools/prefix_words.py <proj>` (Whisper can't download
   here; this aligns each word inside the exact line times by Kokoro word length + snaps to pauses).
3. **Three layers of life in every shot** (`fx.js`):
   - actors acting: `FX.alive(t, seed)` (blink + breathing bob) on everyone, `FX.gest()` wobbling arms, `talk` while
     their line is spoken, mood change on the beat word, walking/running legs whenever someone moves;
   - a moving world: `FX.birds`, `FX.walkers` (extras really walking in the background), `FX.motes` + `FX.sunShaft`
     indoors, chandeliers/plants/rugs/benches/lamps/flower beds — never an empty set;
   - a 2D motion-graphic beat landing ON the word: `PA.stamp`, `FX.burst`, `FX.counter`, `FX.card` (names/places/dates),
     `FX.arrow`, `FX.icon` (money, idea, exclaim, question, heart, sweat, cross, zzz), `FX.coins`, `FX.confetti`,
     `FX.sparkles`, `PA.newspaper` inserts, thought bubbles.
4. **Camera always moving + transitions:** push-ins, cranes, punch-in on the key word, `FX.shake` on impacts,
   `FX.whipIn` smear on most cuts (via the `add(..., { whip })` helper), `FX.flash` (max 0.45, short) on reveals,
   `FX.speedLines` on shocks/snatches, `FX.lightLeak` for rewinds/dreams, `FX.iris` out at the end.
5. **Faces never under the caption:** for a standing person (1.75 m) aim the camera at y 1.38-1.45, not 1.7.
6. **Render at FULL quality, 30 fps:** `SOFTWARE_GL=1 QS='&res=1&aa=4&shadow=2048' FPS=30` (~1 s/frame here ≈ 20-25 min).
   Run it in the background with nohup and poll the log; use the low-quality settings only for check/sheet/frames.
7. **QA:** `sheet review/all.jpg 0.5 12` (every 0.5 s) and LOOK; fix faces cut off, faces under captions, props blocking
   people, washed-out flashes, empty frames, unreadable labels. Re-check key frames with `frames`.
8. Street sets: hide the green hill wall at the end of `mainStreet` (see the `traverse` line in the example).

- `tall-tale/toon.js` — replaces `src/core/toon.js` in a new project. Adds hats `kepi`, `shako`, `crown`, prop `PROPS.flag('us'|'uk')`, and `drawFlag()`.
- `tall-tale/pigwar.js` — copy to `src/core/`. A 2D animal cut-out (`Pig`: moods happy/chew/shock/smug/angel), `island(E,{sunset})`, `ship()`, `tent()`, `flagpole()`, `potatoPatch()`, `headstone()`.
- `tall-tale/fx.js` — copy to `src/core/`. Life + motion graphics + transitions (see the header of the file).
- `tall-tale/paris.js` — copy to `src/core/`. `eiffelTower(h)` (`.rust(k)`), `parisPlaza(E)` (lawn, lamps, benches, flower beds, tower), `parisStreet(E)` (French shops incl. HOTEL DE CRILLON, café terrace, tower at the end), `bench`, `flowerBed`, `cafeTable`, `scrapPile`, `chandelier`, `rug`, `pottedPlant`, 2D `pill`, `stamp`, `newspaper`, `drawTower2D`.
- `tools/prefix_words.py` — word timings without Whisper.
- `tall-tale/example-eiffel-con-shots.js` + script: 17-shot Eiffel Tower con video (hotel salon, office, street, plaza; 3D FOR SALE signboard on a post).
- `tall-tale/example-pig-war-shots.js` + `example-pig-war-script.json` — a complete working 20-shot video to copy patterns from.

## Framing rules learned (vertical 9:16)
- At fov 36 a 9:16 frame is only ~1.5 m wide at 4 m. Two people side by side: ≤ 1.2 m apart, camera 4.5–5.5 m away, fov 42–46.
- Keep the camera at y 1.5–1.9 looking at y 1.4 for faces; caption sits at y 1340 px.
- Sprite clouds in front of a character hide it: put them lower and behind.
- Ships/props far away (40–75 m) with fov 42–56; sails face the camera.
- Render without GPU: `SOFTWARE_GL=1 QS='&res=0.6&aa=0&shadow=1024' FPS=24` (~0.7 s/frame).
- Hand-held `PROPS.sign` gets clipped when the arm is raised to the side: use a 3D `signBoard` on a post instead.
- 4 people in a 9:16 room never fit: keep 3 in frame (x -0.75 / 0 / 0.75), camera ~5.5 m away, fov 46.
- `samples/eiffel-detailed-v2.mp4` — the reference for the detailed standard (34 shots, full quality, 30 fps). `samples/eiffel-before-after.jpg` = old (top) vs detailed (bottom).
