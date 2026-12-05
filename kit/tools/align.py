"""Word timings WITHOUT Whisper (for machines where the Whisper model can't download, e.g. the cloud sandbox).
Run AFTER voice.py with the faceless-shorts venv python:   ~/.faceless-shorts/venv/bin/python align.py <project>
How: 1) every word is spoken alone by the same Kokoro voice -> its natural length (a weight);
     2) the real narration is cut into speech chunks at its pauses (10 ms RMS);
     3) inside a line, comma/colon phrases are matched to those chunks, and the words of a phrase share the chunk by weight;
     4) each word boundary is snapped to the quietest 10 ms within +-60 ms.
Writes data/words.json [{w, line, s, e}] (same format as words.py) and data/words.txt."""
import json, re, sys
from pathlib import Path
import numpy as np
from scipy.io import wavfile

KDIR = Path.home() / '.faceless-shorts' / 'kokoro'


def main():
    P = Path(sys.argv[1]); LN = json.loads((P / 'data/lines.json').read_text())
    from kokoro_onnx import Kokoro
    k = Kokoro(str(KDIR / 'kokoro-v1.0.onnx'), str(KDIR / 'voices-v1.0.bin'))
    voice = LN.get('voice', 'am_michael'); speed = LN.get('speed', 1.0); lang = 'en-gb' if voice.startswith('b') else 'en-us'
    cache = {}
    def wlen(w):
        key = re.sub(r'[^\w\'-]', '', w.lower())
        if key not in cache:
            x = np.asarray(k.create(key or w, voice=voice, speed=speed, lang=lang)[0], dtype=np.float64)
            idx = np.where(np.abs(x) > 0.01 * np.abs(x).max())[0]; cache[key] = max(0.08, (idx[-1] - idx[0]) / 24000 - 0.12) if len(idx) else 0.2
        return cache[key]
    sr, y = wavfile.read(P / 'data/narration.wav'); y = y.astype(np.float64) / 32768; y = y.mean(1) if y.ndim > 1 else y
    hop = int(0.01 * sr); nf = len(y) // hop; rms = np.sqrt(np.mean(y[:nf * hop].reshape(nf, hop) ** 2, axis=1)); rms /= rms.max()
    quiet = rms < 0.035
    out = []
    for ln in LN['lines']:
        words = ln['text'].split(); a, b = ln['start'], ln['end']
        fa, fb = int(a * 100), int(b * 100)
        # speech chunks inside the line (pauses >= 80 ms split them)
        segs, st, qrun = [], None, 0
        for f in range(fa, fb):
            if not quiet[f]:
                if st is None: st = f
                qrun = 0
            else:
                qrun += 1
                if st is not None and qrun >= 8: segs.append([st, f - qrun + 1]); st = None
        if st is not None: segs.append([st, fb])
        if not segs: segs = [[fa, fb]]
        # phrases split at , ; : inside the line
        phrases, cur = [], []
        for w in words:
            cur.append(w)
            if re.search(r'[,;:]$', w): phrases.append(cur); cur = []
        if cur: phrases.append(cur)
        # merge chunks until there are as many as phrases (merge across the shortest pause first)
        while len(segs) > len(phrases):
            gaps = [segs[i + 1][0] - segs[i][1] for i in range(len(segs) - 1)]; i = int(np.argmin(gaps)); segs[i] = [segs[i][0], segs[i + 1][1]]; del segs[i + 1]
        if len(segs) < len(phrases):                 # fewer pauses than commas: one chunk for the whole line
            segs = [[segs[0][0], segs[-1][1]]]; phrases = [words]
        for (s0, s1), ph in zip(segs, phrases):
            ws = np.array([wlen(w) for w in ph]); edges = s0 / 100 + np.concatenate([[0], np.cumsum(ws)]) / ws.sum() * (s1 - s0) / 100
            for j, w in enumerate(ph): out.append({'w': w, 'line': ln['i'], 's': round(float(edges[j]), 3), 'e': round(float(edges[j + 1]), 3)})
        # first word starts at the line start, last ends at the line end
        mine = [o for o in out if o['line'] == ln['i']]; mine[0]['s'] = min(mine[0]['s'], a); mine[-1]['e'] = max(mine[-1]['e'], b)
    for i in range(1, len(out)):                     # snap boundaries inside a phrase to the quietest frame nearby
        if out[i]['line'] != out[i - 1]['line'] or abs(out[i]['s'] - out[i - 1]['e']) > 0.02: continue
        c = out[i]['s']; lo = max(int((c - 0.06) * 100), int(out[i - 1]['s'] * 100) + 6); hi = min(int((c + 0.06) * 100), int(out[i]['e'] * 100) - 6)
        if hi > lo: f = lo + int(np.argmin(rms[lo:hi + 1])); t = round(f / 100 + 0.005, 3); out[i]['s'] = t; out[i - 1]['e'] = t
    (P / 'data/words.json').write_text(json.dumps(out, indent=1))
    (P / 'data/words.txt').write_text('\n'.join(f"{x['s']:.2f}-{x['e']:.2f} {x['w']}" for x in out))
    from itertools import groupby
    for l, g in groupby(out, key=lambda x: x['line']): print(f'{l:2d} ' + ' '.join(f"{x['w']}@{x['s']:.2f}" for x in g))
    print(f'data/words.json: {len(out)} words (Kokoro word weights + pause chunks)')


if __name__ == '__main__':
    main()
