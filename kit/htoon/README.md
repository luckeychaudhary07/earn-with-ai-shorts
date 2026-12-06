# Funny Toon 2.5D — the daily style (from 2026-12-06)

The owner switched the daily short from Tall Tale 3D to **Horror Toon 2.5D in a FUNNY mood**: the same flat 2D cartoon
art with ink outlines on depth layers filmed by a parallax camera, but **sunny daytime colours, comedy timing, bouncy
music, comic bursts/stamps/icons, English captions**. It renders in about a minute (no 3D), so it costs far less.
Reference video: `samples/eiffel-funny-2.5d.mp4`. Reference story block: `example-eiffel-story.js` (30 shots, 42 s).

## Files
- `template.html` — the owner's Horror Toon 2.5D template (CM core, SFX kit, helpers, style kit, player). Never edit its
  CM / SFX / helper / player blocks.
- `funny-kit.js` — the FUNNY DAY KIT appended to the style kit: `daySky, cloudArt, dayHills, roundTree, dayGround,
  shopArt, towerArt, streetLamp, cafeTableArt, deskArt, paperStack, moneyStack, letterArt, newspaperArt, wallpaperRoom,
  chandelierArt, hatArt` (toon option `hat: top|bowler|cap|kepi|beret|straw`, `hatCol`, `band`) and FX `burst, stampFx,
  speedLines, sparkles, coinsFx, confettiFx, iconPop, nameCard, counterPill, arrowFx, thought, irisOut, dust, flashFx`,
  MOON HOAX pack (2026-12-06): `moonSky, starsArt, moonArt, lunarGround, telescopeArt, unicornArt, beaverArt, batWings`
  (+ toon hat `batears`), `acaciaArt, savannaGround, chatBubble, scopeMask, brickRow`; `newspaperArt` takes a `mast` name.
  Finished stories live in `stories/`.
  (`comedyBed` is retired: the owner disliked its 'tun tun' plucks). Add new reusable sets/props/FX for each new story HERE (same ink drawing language) and commit.
- `build.py` — assembles `template.html + funny-kit.js + <story>.js` into one page (adds the hat hook to toon(), embeds the
  voiceover with `--vo`).
- `render.mjs` — `node render.mjs sheet page.html sheet.jpg "t1,t2,..."` (QA contact sheet) and
  `node render.mjs video page.html out.mp4 narration.wav 30` (frames 720x1280 → 1080x1920, effects WAV from
  `SFX.render(..., {voiceover:true})`, mix: voice + fx×0.7, loudnorm −14 LUFS). Uses the preinstalled Playwright.
- `tools/prefix_words.py` — word timings without Whisper (run after the faceless-shorts `voice.py`).
- `tools/music.py` — the funny background music (soft Karplus-Strong pizzicato 'sneaky comedy' track: walking string
  bass, off-beat plucks, playful melody with rests, faint glockenspiel, soft brush; swing; ducked under the voice at
  about -40 LUFS, ~17 dB under the narration; owner asked for it quieter). `--seed` = day number so each video differs a little. Do NOT use synth
  beeps / kicks / hats for music, and keep it this quiet (owner: funny, but not over the top).

## Daily workflow
1. Story + research + script exactly as before (true funny history, 2+ sources, ~105-120 words, 38-45 s).
2. Voice: make a folder with a faceless-shorts style `script.json` (`voice am_michael`, `speed 1.1`, lines = one cut each),
   run `~/fs-skill/scripts/py ~/fs-skill/scripts/voice.py <dir>` then
   `~/fs-skill/scripts/py kit/htoon/tools/prefix_words.py <dir>` → `data/narration.wav`, `data/lines.json`, `data/words.json`.
3. Write `<slug>-story.js` following `example-eiffel-story.js`: `TL.D` = narration duration, `TITLE` (first 1.6 s),
   `CAPS` = one entry per voice line `[start, end, 'English words with *key* words starred']`, `RULES = []`, `END = null`,
   `K` = key-word times from words.json, a CAST of `toon()` looks chosen for THIS story (outfits, hats, hair, skin),
   reusable set layers (sky d10, hills d5, landmark d2.5-4, trees/shops d1.2-1.5, ground + people d0.6), then
   **25-35 shots** with `shot(t0, (c, t, lt) => {...}, cut)` — a new picture on every key beat, the camera always moving
   (`camAt`), and a comic beat ON the key word (stamp, burst, counter, icon, name card, coins, confetti, speed lines,
   thought bubble, newspaper insert). Cuts: mostly hard, `whip` for action, `fade` for time jumps. End with `irisOut`.
   `scoreSound` = EFFECTS ONLY: whoosh on whips + stamp/pop/chime/bloop on the beats + a happy major chord at the end
   (no music in the page).
4. FUNNY MOOD rules: daytime/sunny palette (no `darkness()` except a brief spotlight gag), no ghosts/scares/blood,
   faces read clearly (eyes `normal|wide|shut|tired`, mouths `smile|laugh|o|wobble` — avoid `grin`, its teeth look creepy),
   characters always acting (walk cycles, waving arms, laughing, sweating), people kept in y 250–1050, captions at y 1120
   never covering a face.
5. `python3 kit/htoon/build.py kit/htoon/template.html <story.js> page.html --vo vo.mp3 --title "<title>"`,
   then `node kit/htoon/render.mjs sheet ...` with ~30 times across the video, LOOK at it, fix, repeat;
   then `~/fs-skill/scripts/py kit/htoon/tools/music.py <dir>/data/narration.wav music.wav --seed <day of year>` and
   `node kit/htoon/render.mjs video page.html renders/<slug>.mp4 <dir>/data/narration.wav 30 music.wav`.
   Extract 3-4 frames from the MP4 and look before publishing.
