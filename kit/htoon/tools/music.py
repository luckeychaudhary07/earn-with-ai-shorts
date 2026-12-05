"""Funny background music for the daily short, made here with numpy (no files, no licences, $0).

  ~/fs-skill/scripts/py kit/htoon/tools/music.py <narration.wav> <out_music.wav> [--seed N] [--level -37]

A light "sneaky comedy" pizzicato track (the classic funny-shorts sound): plucked string bass walking root-fifth with a
chromatic pickup, soft plucked off-beat chords, a playful plucked melody with rests, a faint glockenspiel sparkle on
phrase starts and a very soft brushed snare. Plucks are Karplus-Strong strings (real string tone, not beeps), everything
is low-passed and rounded, swing feel. It is ducked under the voice and returned at a quiet level, ready to mix 1:1.
The seed picks key + tempo + melody variation so every day sounds a little different.
"""
import argparse, subprocess
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 48000
ap = argparse.ArgumentParser(); ap.add_argument('voice'); ap.add_argument('out'); ap.add_argument('--seed', type=int, default=7); ap.add_argument('--level', type=float, default=-37.0)
a = ap.parse_args()
rng = np.random.default_rng(a.seed)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.voice, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
voice = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
DUR = len(voice) / SR; N = len(voice)

def lp(x, f, o=2): b, aa = signal.butter(o, f / (SR / 2), 'low'); return signal.lfilter(b, aa, x)
def hp(x, f, o=2): b, aa = signal.butter(o, f / (SR / 2), 'high'); return signal.lfilter(b, aa, x)
def db(v): return 10 ** (v / 20)
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)

def pluck(f, d=0.6, bright=0.5, decay=0.996):
    """Karplus-Strong plucked string via an IIR comb (fast)"""
    n = int(d * SR); L = max(2, int(SR / f))
    exc = np.zeros(n); burst = rng.standard_normal(L); burst = lp(burst, 800 + bright * 5000); exc[:L] = burst / (np.abs(burst).max() + 1e-9)
    aa = np.zeros(L + 2); aa[0] = 1; aa[L] = -decay * 0.5; aa[L + 1] = -decay * 0.5
    y = signal.lfilter([1.0], aa, exc)
    e = np.ones(n); r = int(0.03 * SR); e[-r:] = np.linspace(1, 0, r); e[:int(0.002 * SR)] = np.linspace(0, 1, int(0.002 * SR))
    return y * e / (np.abs(y).max() + 1e-9)

def glock(f, d=1.2):
    t = np.arange(int(d * SR)) / SR
    return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 9)) * np.exp(-t * 3.2) * np.minimum(1, t / 0.002)

def brush(d=0.18):
    n = int(d * SR); x = rng.standard_normal(n); x = lp(hp(x, 1200), 5000); t = np.arange(n) / SR
    return x * np.exp(-t * 22) * np.minimum(1, t / 0.004)

key = int(rng.choice([0, 5, 7, 2]))           # C, F, G, D major
bpm = float(rng.choice([96, 100, 104]))
beat = 60 / bpm; swing = 0.58                  # swung eighths
root = 48 + key                                # bass octave
# I - vi - IV - V  |  I - III7 - IV - V7  (the comic E7 turn), one chord per bar
PROG = [(0, [0, 4, 7]), (9, [9, 12, 16]), (5, [5, 9, 12]), (7, [7, 11, 14]), (0, [0, 4, 7]), (4, [4, 8, 11]), (5, [5, 9, 12]), (7, [7, 11, 14, 17])]
# melody per bar: (eighth index 0..7, scale offset from chord root, or None) — playful with rests
MEL = [
    [(0, 7), (1, 4), (2, 7), (4, 12), (6, 11)], [(0, 12), (2, 9), (3, 12), (5, 16)], [(0, 9), (1, 12), (2, 9), (4, 5), (6, 7)], [(0, 11), (2, 14), (4, 11), (5, 12), (6, 14)],
    [(0, 7), (1, 9), (2, 11), (3, 12), (5, 7)], [(0, 8), (2, 11), (4, 16), (6, 14)], [(0, 9), (2, 12), (3, 14), (4, 12), (6, 9)], [(0, 7), (2, 5), (4, 2), (6, -1)],
]
if rng.random() < 0.5: MEL = MEL[4:] + MEL[:4]

def at(bar, eighth): return (bar * 4 + eighth // 2) * beat + (eighth % 2) * beat * swing
bass = np.zeros(N); chords = np.zeros(N); mel = np.zeros(N); spark = np.zeros(N); drums = np.zeros(N)
def put(buf, x, t, g):
    i = int(t * SR); n = min(len(x), N - i)
    if n > 0 and i >= 0: buf[i:i + n] += x[:n] * g
nbars = int(DUR / (4 * beat)) + 2
intro = 2 * beat                               # music starts gently, melody enters on bar 1
for b in range(nbars):
    r, ch = PROG[b % len(PROG)]; nxt = PROG[(b + 1) % len(PROG)][0]
    # bass: root on 1, fifth on 3, chromatic pickup to the next root on the "and" of 4
    put(bass, pluck(hz(root + r), 0.7, 0.25, 0.994), at(b, 0), 0.9)
    put(bass, pluck(hz(root + r + 7), 0.6, 0.25, 0.994), at(b, 4), 0.75)
    if b % 2 == 1: put(bass, pluck(hz(root + nxt - 1), 0.25, 0.3, 0.99), at(b, 7), 0.55)
    # off-beat staccato chord plucks on 2 and 4 (soft, short)
    for e in (2, 6):
        for k, n in enumerate(ch[:3]): put(chords, pluck(hz(root + 12 + n), 0.22, 0.45, 0.985), at(b, e) + k * 0.006, 0.28)
    # brushed snare on 2 and 4, very soft
    for e in (2, 6): put(drums, brush(), at(b, e), 0.35)
    # melody (skip bar 0 = intro; every 4th bar of 8 is lighter)
    if b >= 1:
        for e, off in MEL[b % len(MEL)]:
            if b % 8 == 7 and e > 3: continue
            put(mel, pluck(hz(root + 24 + r + off), 0.5, 0.6, 0.992), at(b, e), 0.55)
        if b % 4 == 1: put(spark, glock(hz(root + 36 + r + MEL[b % len(MEL)][0][1])), at(b, 0), 0.25)

music = lp(bass, 900) * 1.0 + lp(chords, 3500) * 0.55 + lp(mel, 4200) * 0.6 + lp(spark, 6000) * 0.2 + drums * 0.12
music = hp(music, 45)
# fades, then duck under the voice
fade = np.ones(N); fi = int(0.6 * SR); fo = int(1.6 * SR); fade[:fi] = np.linspace(0, 1, fi); fade[-fo:] = np.linspace(1, 0, fo)
music *= fade
music /= np.sqrt(np.mean(music ** 2)) + 1e-12
lev = np.abs(voice); lev = signal.lfilter([1 - 0.9993], [1, -0.9993], lev); lev /= lev.max() + 1e-9
music *= 1 - 0.45 * np.clip(lev * 3, 0, 1)
music *= db(a.level)
st = np.stack([music * 0.97, music], 1)
wavfile.write(a.out, SR, (np.clip(st, -1, 1) * 32767).astype(np.int16))
print(f'{a.out}: {DUR:.2f} s · key +{key} · {bpm:.0f} BPM · level {a.level} dB RMS (ducked under voice)')
