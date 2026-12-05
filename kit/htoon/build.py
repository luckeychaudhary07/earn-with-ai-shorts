"""Assemble a Funny Day page from the Horror Toon 2.5D template.
  python3 build.py <template.html> <story.js> <out.html> [--vo narration.mp3] [--title "Page title"] [--poster 3.0]
Keeps the template's CM / SFX / helper / style-kit / player blocks unchanged, appends funny-kit.js to the style kit,
adds the hat hook to toon(), and replaces the demo story block with <story.js>."""
import argparse, base64, os, re
ap = argparse.ArgumentParser(); ap.add_argument('template'); ap.add_argument('story'); ap.add_argument('out')
ap.add_argument('--vo'); ap.add_argument('--title', default='Funny Toon 2.5D'); ap.add_argument('--poster', type=float, default=3.0)
a = ap.parse_args()
here = os.path.dirname(os.path.abspath(__file__))
T = open(a.template, encoding='utf-8').read()
i_story = T.index('// DEMO STORY') if '// DEMO STORY' in T else T.index('// STORY:')
i_story = T.rfind('\n// ====', 0, i_story) + 1
i_player = T.index('// =================================== PLAYER')
kit, player = T[:i_story], T[i_player:]
hook = '  eyesArt(c, hx + 6, hy - 4, o, t);'
assert hook in kit, 'toon() eyes line not found'
if 'hatArt(c, hx, hy, o)' not in kit: kit = kit.replace(hook, '  if (o.hat) hatArt(c, hx, hy, o);\n' + hook, 1)
funny = open(os.path.join(here, 'funny-kit.js'), encoding='utf-8').read()
story = open(a.story, encoding='utf-8').read()
player = re.sub(r'window\.__posterT = [\d.]+; T = [\d.]+;', f'window.__posterT = {a.poster}; T = {a.poster};', player)
if a.vo:
    b64 = base64.b64encode(open(a.vo, 'rb').read()).decode()
    player = player.replace('</script>', f"const VO_URL = 'data:audio/mpeg;base64,{b64}';\nvoAudio = new Audio(VO_URL);\n</script>", 1)
out = kit + funny + '\n' + story + '\n' + player
out = re.sub(r'<title>.*?</title>', f'<title>{a.title}</title>', out, count=1)
open(a.out, 'w', encoding='utf-8').write(out)
print(f'{a.out}: {len(out)//1024} KB')
