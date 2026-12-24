"""Composes assets/song.mp3, an original instrumental for santoor, bansuri, tanpura and tabla.
Everything is synthesised here, so no recording or sample is used. Needs numpy and ffmpeg.
Run: python tools/song.py"""
import pathlib, subprocess, sys, tempfile, wave
import numpy as np

SR, BPM, SA = 44100, 84, 293.665            # Sa is D
E = 60 / BPM / 2                            # one eighth note
BARS = 32
N = int(round(BARS * 8 * E * SR))
rng = np.random.default_rng(14)
hz = lambda semi: SA * 2 ** (semi / 12)
dry, wet = np.zeros((2, N)), np.zeros((2, N))


def put(sound, at, gain, pan=0.0, send=0.3):
    """Mix a sound in. Tails wrap round to the start, so the song loops without a gap."""
    i = int(at * SR) % N; k = min(len(sound), N - i)
    for ch, g in enumerate((np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4))):
        s = sound * gain * g
        for bus, x in ((dry[ch], s), (wet[ch], s * send)):
            bus[i:i + k] += x[:k]; bus[:len(x) - k] += x[k:]


def santoor(f, length=2.6):
    t = np.arange(int(length * SR)) / SR
    out = np.zeros_like(t)
    for detune in (-1.6, 0, 1.4):                       # three strings per note, slightly apart
        base = f * 2 ** (detune / 1200)
        for k in range(1, 11):
            fk = base * k * np.sqrt(1 + 0.00025 * k * k)
            if fk < 15000:
                out += np.sin(2 * np.pi * fk * t + rng.uniform(0, 6.28)) * np.exp(-t * (1.5 + 0.85 * k)) / k ** 1.25
    click = rng.normal(size=len(t)) * np.exp(-t * 420) * 0.35
    return (out / 3 + click) * np.minimum(1, t / 0.0015) * np.minimum(1, (length - t) / 0.2)


def bansuri(notes):
    """notes: (start, length, semitone) in eighths. One breath, gliding between notes."""
    a, b = notes[0][0], notes[-1][0] + notes[-1][1]
    t = np.arange(int((b - a) * E * SR + 0.35 * SR)) / SR
    pitch, amp = np.zeros_like(t), np.zeros_like(t)
    for s, d, n in notes:
        on = t >= (s - a) * E
        pitch[on] = n
        amp[on] = 0.82 + 0.18 * np.exp(-((t[on] - (s - a) * E) / 0.12))
    w = int(0.075 * SR); win = np.hanning(w); win /= win.sum()
    pitch = np.convolve(np.pad(pitch, w, mode="edge"), win, "same")[w:-w]
    amp = np.convolve(np.pad(amp, w, mode="edge"), win, "same")[w:-w]
    since = np.zeros_like(t)
    for s, d, n in notes:
        on = t >= (s - a) * E
        since[on] = t[on] - (s - a) * E
    pitch = pitch + 0.2 * np.sin(2 * np.pi * 5.1 * t) * np.clip((since - 0.35) / 0.5, 0, 1)
    ph = 2 * np.pi * np.cumsum(SA * 2 ** (pitch / 12)) / SR
    tone = np.sin(ph) + 0.30 * np.sin(2 * ph) + 0.11 * np.sin(3 * ph) + 0.04 * np.sin(4 * ph)
    air = np.convolve(rng.normal(size=len(t)), np.hanning(9) / 4.5, "same") * 0.022
    end = (b - a) * E
    env = np.clip(t / 0.09, 0, 1) ** 1.5 * np.clip((end + 0.3 - t) / 0.4, 0, 1) ** 1.5
    return (tone + air) * amp * env


def tanpura(f):
    t = np.arange(int(5.5 * SR)) / SR
    out = np.zeros_like(t)
    for k in range(1, 22):                              # upper harmonics bloom late: the tanpura buzz
        bloom = 0.10 * k
        out += np.sin(2 * np.pi * f * k * t + rng.uniform(0, 6.28)) * np.exp(-((t - bloom).clip(0)) * (0.6 + 0.05 * k)) * np.clip(t / (0.02 + bloom), 0, 1) / k ** 0.95
    return out * np.clip((5.5 - t) / 1.2, 0, 1)


def pad(chord, length):
    t = np.arange(int((length + 1.2) * SR)) / SR
    out = np.zeros_like(t)
    for n in chord:
        for d in (-4, 3):
            f = hz(n) * 2 ** (d / 1200)
            out += np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) + 0.22 * np.sin(4 * np.pi * f * t)
    return out * np.clip(t / 0.9, 0, 1) * np.clip((length + 1.2 - t) / 1.2, 0, 1) / len(chord)


def dayan(kind):
    t = np.arange(int(0.5 * SR)) / SR
    parts, dec = {"na": (((1, .5), (2, 1), (3, .55), (4, .2)), 13), "tin": (((1, 1), (2, .4), (3, .15)), 8), "ti": (((1.5, .5), (2.7, .4)), 55)}[kind]
    out = sum(a * np.sin(2 * np.pi * SA * r * t) * np.exp(-t * dec * (0.7 + 0.3 * r)) for r, a in parts)
    return out + rng.normal(size=len(t)) * np.exp(-t * 260) * 0.5


def bayan(bend=1.0):
    t = np.arange(int(0.75 * SR)) / SR
    f = 74 + 16 * bend * np.clip(t / 0.22, 0, 1) + 38 * np.exp(-t * 70)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.35 * np.sin(2 * ph)) * np.exp(-t * 6.2) * np.clip(t / 0.003, 0, 1)


def bells():
    t = np.arange(int(0.35 * SR)) / SR
    return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * d) for f, d in ((5230, 22), (6710, 28), (8120, 34), (9400, 40))) / 4


A = [[(3, 7), (1, 9), (2, 7), (2, 4)], [(2, 4), (2, 2), (4, -3)], [(3, 5), (1, 7), (4, 9)], [(2, 7), (1, 4), (1, 2), (4, 2)],
     [(1, 4), (1, 7), (4, 12), (1, 11), (1, 9)], [(3, 9), (1, 11), (2, 9), (2, 5)], [(2, 7), (1, 4), (1, 5), (2, 4), (2, 2)], [(8, 0)]]
B = [[(4, 12), (1, 11), (3, 9)], [(3, 7), (1, 9), (4, 7)], [(4, 11), (2, 14), (2, 11)], [(3, 12), (1, 11), (4, 9)],
     [(3, 9), (1, 12), (2, 14), (2, 12)], [(1, 9), (5, 7), (2, 4)], [(2, 6), (4, 7), (2, 11)], [(6, 12)]]
CH = dict(D=(-12, -5, 0, 4), Bm=(-15, -8, -3, 2), G=(-19, -7, 0, 5), A=(-17, -5, -1, 2))
CA, CB = "D Bm G A D G A D".split(), "G D A Bm G D A D".split()
CH["Bm"] = (-15, -8, -3, 4)


def lead(bar0, tune, gain, shake):
    for i, bar in enumerate(tune):
        at = (bar0 + i) * 8
        for d, n in bar:
            put(santoor(hz(n)), at * E + rng.normal(0, .004), gain * rng.uniform(.9, 1.06), -.18, .42)
            if shake and d >= 4:                        # long notes shimmer, as a santoor player's would
                hits = int(d * 2) - 2
                for h in range(2, hits):
                    put(santoor(hz(n), 1.1), (at + h * .5) * E + rng.normal(0, .004), gain * .30 * (1 - .5 * h / hits), -.18, .5)
            at += d


def flute(bar0, tune, gain):
    phrase = []
    for i, bar in enumerate(tune):
        at = (bar0 + i) * 8
        for d, n in bar:
            phrase.append((at, d, n)); at += d
        if i % 2 or i == len(tune) - 1:                 # breathe every two bars
            s, d, n = phrase[-1]; phrase[-1] = (s, d - .5, n)
            put(bansuri(phrase), phrase[0][0] * E, gain, .2, .55); phrase = []


for sec in range(4):                                    # santoor, + tabla, flute, everyone
    b0, chords = sec * 8, CB if sec == 2 else CA
    for i, c in enumerate(chords):
        at = (b0 + i) * 8
        put(pad(CH[c], 8 * E), at * E, .040, 0, .5)
        for k, s in enumerate((0, 1, 2, 3, 2, 1, 2, 3)):
            if sec or k % 2 == 0:
                put(santoor(hz(CH[c][s] + (12 if CH[c][s] < -9 else 0)), 1.4), (at + k) * E + rng.normal(0, .005), .042 if sec else .05, .38, .4)
    if sec == 2: flute(b0, B, .098)
    else: lead(b0, A, .19, sec != 1)
    if sec == 3: flute(b0 + 4, A[4:], .070)
    if sec:
        for i in range(8):                              # keherwa: dha ge na ti | na ke dhi na
            at = (b0 + i) * 8
            for k, (d, g, b) in enumerate((("na", 1, 1), (None, 0, .6), ("na", .8, 0), ("ti", .5, 0), ("na", .75, 0), ("ti", .45, 0), ("tin", .8, .85), ("na", .7, 0))):
                when = (at + k + (.06 if k % 2 else 0)) * E + rng.normal(0, .003)
                if d: put(dayan(d), when, .070 * g * rng.uniform(.88, 1.08), .1, .22)
                if b: put(bayan(1.2 if k == 1 else .5), when, .19 * b, -.08, .10)
            if i % 4 == 3:
                for k in (6.5, 7.5): put(dayan("ti"), (at + k) * E, .04, .1, .2)
            for k in (2, 6): put(bells(), (at + k) * E, .018, .45, .5)
for beat in range(0, BARS * 8, 8):                      # tanpura: Pa Sa Sa Sa
    for k, n in enumerate((-17, -12, -12, -24)):
        put(tanpura(hz(n)), (beat + k * 2) * E, .020, (-.4, .3, -.2, 0)[k], .25)

t = np.arange(int(2.4 * SR)) / SR                       # a small marble hall
for ch in range(2):
    ir = rng.normal(size=len(t)) * np.exp(-t * 3.4) * np.clip(t / .018, 0, 1)
    ir = np.convolve(ir, np.hanning(7) / 3.5, "same"); ir /= np.sqrt((ir ** 2).sum())
    dry[ch] += np.fft.irfft(np.fft.rfft(wet[ch]) * np.fft.rfft(ir, N), N) * .75
f = np.fft.rfftfreq(N, 1 / SR)
mix = np.array([np.fft.irfft(np.fft.rfft(c) * (f ** 4 / (f ** 4 + 38 ** 4)), N) for c in dry])
mix = np.tanh(mix / np.percentile(np.abs(mix), 99.9) * .8); mix *= .62 / np.abs(mix).max()

out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else pathlib.Path(__file__).resolve().parent.parent / "assets" / "song.mp3"
with tempfile.TemporaryDirectory() as tmp:
    wav = pathlib.Path(tmp) / "song.wav"
    with wave.open(str(wav), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix.T * 32767).astype("<i2").tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav), "-b:a", "112k", "-metadata", "title=Two hearts, one journey", str(out)], check=True)
print(out.name, round(N / SR, 1), "seconds,", out.stat().st_size // 1024, "KB")
