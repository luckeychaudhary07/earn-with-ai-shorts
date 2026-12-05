"""Better word timings WITHOUT Whisper (its model host is blocked in the cloud sandbox).

  ~/fs-skill/scripts/py kit/tools/prefix_words.py <project>      run after voice.py (replaces words.py's fallback)

voice.py already gives EXACT line start/end times. Inside each line we split the time by how long Kokoro takes to say
each word on its own (so "government" gets more time than "the"; short function words are shrunk), add a little pause
after commas, then snap each word boundary to the quietest 10 ms frame of the real narration within ±0.09 s.
Typically within ~0.1 s of the true word onset: good enough to cut a new picture on each key word.
"""
import json, os, re, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile
sys.path.insert(0, os.environ.get('FS_SKILL_SCRIPTS', str(Path.home() / 'fs-skill/scripts')))
from voice import KDIR, SR, trim  # noqa: E402

norm = lambda w: re.sub(r'[^a-z0-9]+', '', w.lower())
FUNC = {'a', 'an', 'the', 'to', 'of', 'and', 'he', 'she', 'it', 'was', 'in', 'on', 'for', 'so', 'but', 'that', 'them', 'his', 'her', 'at', 'is', 'by'}


def main():
    P = Path(sys.argv[1]); S = json.loads((P / 'script.json').read_text()); L = json.loads((P / 'data/lines.json').read_text())['lines']
    from kokoro_onnx import Kokoro
    voice = S.get('voice', 'am_michael'); speed = S.get('speed', 1.0); lang = 'en-gb' if voice.startswith('b') else 'en-us'
    k = Kokoro(str(KDIR / 'kokoro-v1.0.onnx'), str(KDIR / 'voices-v1.0.bin'))
    cache = {}
    def dur(w):
        n = norm(w)
        if n not in cache: cache[n] = len(trim(np.asarray(k.create(re.sub(r'[^\w\'-]+', '', w) or w, voice=voice, speed=speed, lang=lang)[0], dtype=np.float64))) / SR
        return cache[n] * (0.55 if n in FUNC else 1.0)
    sr, a = wavfile.read(P / 'data/narration.wav'); a = a.astype(np.float64) / 32768; hop = sr // 100
    rms = np.sqrt(np.mean(a[:len(a) // hop * hop].reshape(-1, hop) ** 2, axis=1))
    def snap(t):
        f = int(round(t * 100)); lo, hi = max(0, f - 9), min(len(rms) - 1, f + 9)
        return (lo + int(np.argmin(rms[lo:hi + 1]))) / 100 if hi > lo else t
    words = []
    for i, ln in enumerate(S['lines']):
        toks = [w for w in ln['text'].split() if norm(w)]
        lo, hi = L[i]['start'], L[i]['end']
        ds = [dur(w) + (0.16 if w.endswith(',') and j < len(toks) - 1 else 0) for j, w in enumerate(toks)]
        tot = sum(ds); c = lo; bounds = [lo]
        for d in ds[:-1]:
            c += (hi - lo) * d / tot; b = snap(c)
            if b < bounds[-1] + 0.09: b = max(c, bounds[-1] + 0.09)
            bounds.append(min(b, hi - 0.1))
        bounds.append(hi)
        for j, w in enumerate(toks):
            s, e = bounds[j], max(bounds[j] + 0.06, bounds[j + 1] - 0.03)
            words.append({'w': w, 'line': i, 's': round(s, 3), 'e': round(e, 3)})
        print(f'{i:2d} ' + ' '.join(f"{w['w']}@{w['s']:.2f}" for w in words if w['line'] == i), flush=True)
    (P / 'data/words.json').write_text(json.dumps(words, indent=1))
    (P / 'data/words.txt').write_text('\n'.join(f"{w['s']:7.2f} {w['e']:7.2f}  L{w['line']:<2d} {w['w']}" for w in words))
    print(f'data/words.json: {len(words)} words (word-length + pause aligned)')


if __name__ == '__main__':
    main()
