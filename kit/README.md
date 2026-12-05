# Earn With AI — daily short kit

Drop-in files for the faceless-shorts skill, Tall Tale 3D style.

- `tall-tale/toon.js` — replaces `src/core/toon.js` in a new project. Adds hats `kepi`, `shako`, `crown`, prop `PROPS.flag('us'|'uk')`, and `drawFlag()`.
- `tall-tale/pigwar.js` — copy to `src/core/`. A 2D animal cut-out (`Pig`: moods happy/chew/shock/smug/angel), `island(E,{sunset})`, `ship()`, `tent()`, `flagpole()`, `potatoPatch()`, `headstone()`.
- `tall-tale/paris.js` — copy to `src/core/`. `eiffelTower(h)` (with `.rust(k)`), `parisPlaza(E)` (lawn + tower), `parisStreet(E)` (French shops incl. HOTEL DE CRILLON + tower at the end), 2D overlays `pill()` and `stamp()`.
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
