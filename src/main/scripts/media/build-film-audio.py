"""Builds the soundtrack of the About film: English voice-over, original background music and sound effects.

Run it after changing the voice-over text of the film in the dashboard (About film -> chapters -> "Voice-over"):

    conda run -n venv_qonesolution python scripts/media/build-film-audio.py

It reads server/data/content.json and writes
    public/film/narration.json      chapter lengths and caption timings (the film follows these)
    public/film/story-audio.m4a     the mixed soundtrack (voice + music + effects)
    public/film/story-captions.srt  captions, e.g. for Facebook or YouTube uploads

Voice: Kokoro text-to-speech (open source, Apache 2.0, runs offline). Pick another narrator with FILM_VOICE,
e.g. FILM_VOICE=bm_george (samples in ../../media/voice-samples). Music: composed here in code, so there is no copyright issue.
"""
import json
import os
import re
import subprocess
import tempfile

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MEDIA = os.path.join(ROOT, '..', '..', 'media')
VOICE = os.environ.get('FILM_VOICE', 'am_michael')
SPEED = float(os.environ.get('FILM_VOICE_SPEED', '0.93'))
OUT = os.path.join(ROOT, 'public', 'film')
SR = 48000
SHOT_S = 4.8

# Shortest length of each chapter (seconds) and when its voice-over starts. Keep in step with brandfilm.jsx.
MIN = {'logo': 8, 'story': 9, 'office': 15, 'korea': 12, 'founder': 13, 'world': 11, 'build': 24, 'improve': 11, 'saas': 20,
       'solutions': 10, 'numbers': 8, 'outro': 9}
VOICE_AT = {'logo': 4.8, 'story': 0.9, 'office': 1.3, 'korea': 1.4, 'founder': 1.2, 'world': 1.0, 'build': 0.9, 'work': 0.9,
            'improve': 0.8, 'saas': 0.9, 'solutions': 0.8, 'numbers': 0.8, 'outro': 1.6}
# Chapters whose parts change with each line of the voice-over: leave room between lines so each part can breathe.
LINE_GAP = {'build': 1.1, 'saas': 0.9}
TAIL = 1.3


def load_content():
    with open(os.path.join(ROOT, 'server', 'data', 'content.json'), encoding='utf-8') as f:
        return json.load(f)


_kokoro = None


def tts(text):
    global _kokoro
    if _kokoro is None:
        from kokoro_onnx import Kokoro
        v = os.path.join(MEDIA, 'voices')
        _kokoro = Kokoro(os.path.join(v, 'kokoro-v1.0.onnx'), os.path.join(v, 'voices-v1.0.bin'))
    lang = 'en-gb' if VOICE.startswith('b') else 'en-us'
    a, sr = _kokoro.create(text, voice=VOICE, speed=SPEED, lang=lang)
    a = resample_poly(np.asarray(a, np.float32), SR, sr).astype(np.float32)
    idx = np.where(np.abs(a) > 0.01)[0]
    if len(idx):
        a = a[max(0, idx[0] - 400): idx[-1] + 2400]
    return a


def voice_polish(a):
    a = sosfilt(butter(2, 80, 'highpass', fs=SR, output='sos'), a)
    # a little warmth (low-mid shelf) and presence, like a broadcast voice chain
    low = sosfilt(butter(2, 220, 'lowpass', fs=SR, output='sos'), a)
    pres = sosfilt(butter(2, [2500, 5500], 'bandpass', fs=SR, output='sos'), a)
    a = a + 0.25 * low + 0.18 * pres
    a = np.tanh(a * 1.4) / np.tanh(1.4)
    ir = np.random.default_rng(1).standard_normal(int(SR * 0.4)) * np.exp(-np.linspace(0, 9, int(SR * 0.4)))
    wet = fftconvolve(a, ir)[: len(a)]
    wet /= np.max(np.abs(wet)) + 1e-9
    a = a + 0.05 * wet
    return a / (np.max(np.abs(a)) + 1e-9) * 0.9


def sentences(line):
    return [p for p in re.split(r'(?<=[.!?])\s+', line.strip()) if p]


def build_voice(chapters, shots):
    """Synthesises every sentence, places it on the timeline and works out the chapter lengths."""
    timeline, caps, at = [], [], 0.0
    placed = []
    for ch in chapters:
        kind = ch['kind']
        base = 1.4 + max(1, shots) * SHOT_S if kind == 'work' else MIN.get(kind, 8)
        cursor = VOICE_AT.get(kind, 1.0)
        end = 0.0
        lines = [l for l in (ch.get('voice') or '').split('\n') if l.strip()]
        for line in lines:
            m = re.match(r'^@(\d+(?:\.\d+)?)\s+(.*)$', line.strip())
            if m:
                cursor = max(cursor, float(m.group(1)))
                line = m.group(2)
            for s in sentences(line):
                a = voice_polish(tts(s))
                d = len(a) / SR
                placed.append((at + cursor, a))
                caps.append({'t': round(at + cursor, 2), 'd': round(d, 2), 'text': s})
                end = cursor + d
                cursor = end + 0.34
            cursor += LINE_GAP.get(kind, 0.35)
        secs = round(max(base, end + TAIL), 2)
        timeline.append({'kind': kind, 'start': round(at, 2), 'seconds': secs})
        at += secs
    return timeline, caps, placed, at


# ---------------------------------------------------------------- music: instruments
def hz(n):  # MIDI note -> Hz
    return 440.0 * 2 ** ((n - 69) / 12)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, 'lowpass', fs=SR, output='sos'), x, axis=0)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, 'highpass', fs=SR, output='sos'), x, axis=0)


def env(n, a, r, hold=None):
    e = np.ones(n, np.float32)
    ai = max(1, min(n, int(a * SR)))
    e[:ai] = np.linspace(0, 1, ai) ** 1.5
    ri = max(1, min(n, int(r * SR)))
    e[n - ri:] *= np.linspace(1, 0, ri) ** 1.5
    return e


def piano(f, dur, vel=1.0, rng=None):
    """A soft grand piano: slightly inharmonic partials, high ones dying faster, two strings, a felt hammer."""
    n = int(dur * SR); t = np.arange(n) / SR
    out = np.zeros(n)
    B = 0.0003
    for k in range(1, 11):
        fk = k * f * np.sqrt(1 + B * k * k)
        if fk > 9000:
            break
        amp = (1 / k) ** 1.25 * np.exp(-(k - 1) * 0.12)
        dec = 0.9 + 0.45 * k + f / 500
        for det in (-0.5, 0.5):
            out += amp * np.sin(2 * np.pi * fk * (1 + det / 1200) * t + k) * np.exp(-t * dec) * 0.5
    ham = rng.standard_normal(min(n, int(0.012 * SR))) * 0.05
    out[: len(ham)] += lp(ham, 2500)
    out *= env(n, 0.002, 0.25)
    out = lp(out, 3000 + 3000 * vel)
    return (out * vel).astype(np.float32)


def saw(f, n, rng, vib=0.0025, rate=5.2):
    t = np.arange(n) / SR
    ph = np.cumsum(f * (1 + vib * np.sin(2 * np.pi * rate * t + rng.uniform(0, 6.28)))) / SR + rng.uniform(0, 1)
    return 2 * (ph % 1) - 1


def strings(notes, dur, a=1.2, r=1.4, bright=2200, rng=None, width=0.6):
    """A section of strings: several detuned bowed voices per note, filtered and spread in stereo."""
    n = int(dur * SR)
    out = np.zeros((n, 2))
    for m in notes:
        f = hz(m)
        for v in range(5):
            det = (v - 2) * 0.0018
            w = saw(f * (1 + det), n, rng)
            pan = (v - 2) / 2 * width
            out[:, 0] += w * np.sqrt(0.5 * (1 - pan))
            out[:, 1] += w * np.sqrt(0.5 * (1 + pan))
    out = lp(out, bright, 2)
    out = hp(out, 60)
    out *= env(n, a, r)[:, None]
    return (out / (len(notes) * 5) * 0.9).astype(np.float32)


def stab(notes, dur, rng):
    """Short bowed strings (spiccato) for the pulsing ostinato."""
    n = int(dur * SR); t = np.arange(n) / SR
    out = np.zeros(n)
    for m in notes:
        out += saw(hz(m), n, rng, vib=0.001)
    out = lp(out, 1900)
    out *= np.exp(-t * 9) * env(n, 0.006, 0.04)
    return (out / len(notes)).astype(np.float32)


def bass(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    w = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)
    w = np.tanh(w * 1.3) * env(n, 0.008, 0.08) * np.exp(-t * 2.2)
    return w.astype(np.float32)


def kick(rng):
    n = int(0.5 * SR); t = np.arange(n) / SR
    f = 46 + 110 * np.exp(-t * 32)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7.5)
    click = hp(rng.standard_normal(n), 3000) * np.exp(-t * 300) * 0.25
    return np.tanh((body + click) * 1.6).astype(np.float32)


def clap(rng):
    n = int(0.35 * SR); t = np.arange(n) / SR
    x = sosfilt(butter(2, [900, 5200], 'bandpass', fs=SR, output='sos'), rng.standard_normal(n))
    e = np.exp(-t * 22) + 0.5 * np.exp(-((t - 0.012) * 600) ** 2) + 0.4 * np.exp(-((t - 0.024) * 600) ** 2)
    body = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.4
    return (x * e * 0.8 + body).astype(np.float32)


def hat(rng, open_=False):
    n = int((0.25 if open_ else 0.05) * SR); t = np.arange(n) / SR
    x = hp(rng.standard_normal(n), 7500)
    return (x * np.exp(-t * (14 if open_ else 70))).astype(np.float32)


def tom(rng, f0=110):
    n = int(0.6 * SR); t = np.arange(n) / SR
    f = f0 * (0.7 + 0.3 * np.exp(-t * 10))
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 6) + lp(rng.standard_normal(n), 900) * np.exp(-t * 20) * 0.2).astype(np.float32)


def crash(rng, dur=3.0):
    n = int(dur * SR); t = np.arange(n) / SR
    x = hp(rng.standard_normal(n), 4000) * np.exp(-t * 1.6) * (1 - np.exp(-t * 200))
    return (x * 0.6).astype(np.float32)


def boom(rng, dur=3.5):
    n = int(dur * SR); t = np.arange(n) / SR
    low = np.sin(2 * np.pi * np.cumsum(34 + 46 * np.exp(-t * 5)) / SR) * np.exp(-t * 1.3)
    noise = lp(rng.standard_normal(n), 500) * np.exp(-t * 2.5) * 0.45
    return np.tanh((low + noise) * 1.2).astype(np.float32)


def riser(dur, rng):
    n = int(dur * SR); t = np.arange(n) / SR
    x = rng.standard_normal(n)
    out = np.zeros(n)
    blk = 2048
    for i in range(0, n, blk):
        fc = 250 + (t[min(i, n - 1)] / dur) ** 2 * 7000
        sos = butter(2, [fc * 0.7, min(fc * 1.4, SR / 2 - 100)], 'bandpass', fs=SR, output='sos')
        out[i:i + blk] = sosfilt(sos, x[i:i + blk])
    tone = np.sin(2 * np.pi * np.cumsum(220 * 2 ** (2 * t / dur)) / SR) * 0.12
    return ((out + tone) * (t / dur) ** 2.2 * 0.55).astype(np.float32)


def reverse_crash(rng, dur=2.0):
    return crash(rng, dur)[::-1].copy()


def whoosh(dur, rng):
    n = int(dur * SR); t = np.arange(n) / SR
    x = sosfilt(butter(2, [400, 3200], 'bandpass', fs=SR, output='sos'), rng.standard_normal(n))
    return (x * np.sin(np.pi * t / dur) ** 2 * 0.22).astype(np.float32)


def add(buf, x, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= len(buf) or i + len(x) <= 0:
        return
    if i < 0:
        x = x[-i:]; i = 0
    x = x[: len(buf) - i]
    if x.ndim == 1:
        l, r = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
        buf[i:i + len(x), 0] += x * gain * l * 1.41
        buf[i:i + len(x), 1] += x * gain * r * 1.41
    else:
        buf[i:i + len(x)] += x * gain


def reverb(buf, secs=2.8, mix=0.3, seed=3, damp=5000):
    rng = np.random.default_rng(seed)
    n = int(SR * secs)
    out = buf.copy()
    for ch in range(2):
        ir = rng.standard_normal(n) * np.exp(-np.linspace(0, 7, n))
        ir = sosfilt(butter(1, damp, 'lowpass', fs=SR, output='sos'), ir)
        ir /= np.sqrt(np.sum(ir ** 2))
        out[:, ch] = buf[:, ch] + mix * fftconvolve(buf[:, ch], ir)[: len(buf)]
    return out


# ---------------------------------------------------------------- music: the score
# Energy of the music in each chapter: 0 intro, 1 piano, 2 pulse, 3 full groove, 4 climax.
ENERGY = {'logo': 0, 'story': 1, 'office': 2, 'korea': 2, 'founder': 1, 'world': 2, 'build': 3, 'work': 3, 'improve': 3,
          'saas': 3, 'solutions': 3, 'numbers': 4, 'outro': 1}


def build_music(total, timeline):
    rng = np.random.default_rng(7)
    n = int((total + 4) * SR)
    keys = np.zeros((n, 2), np.float32)    # piano, strings, pads: long reverb
    drums = np.zeros((n, 2), np.float32)   # drums and bass: short room
    fx = np.zeros((n, 2), np.float32)      # risers, booms, whooshes
    bpm = 92.0
    beat = 60.0 / bpm
    bar = beat * 4
    # B minor - G - D - A: hopeful, cinematic
    chords = [[59, 62, 66, 69], [55, 59, 62, 66], [57, 62, 66, 69], [57, 61, 64, 69]]
    roots = [35, 31, 38, 33]
    arp = [[47, 54, 59, 62, 66, 62, 59, 54], [43, 50, 55, 59, 62, 59, 55, 50], [50, 57, 62, 66, 69, 66, 62, 57], [45, 52, 57, 61, 64, 61, 57, 52]]
    melody = [[78, None, 76, 74], [74, None, 71, 74], [78, None, 81, 78], [76, None, 73, None]]

    def kind_at(s):
        for c in reversed(timeline):
            if s >= c['start']:
                return c['kind']
        return timeline[0]['kind']

    music_start = 2.0   # the music proper starts on the logo hit
    t = music_start
    i = 0
    while t < total + 1:
        kind = kind_at(t + 0.01)
        e = ENERGY.get(kind, 2)
        nxt = ENERGY.get(kind_at(t + bar + 0.01), e)
        c = i % 4
        # pads: strings in the middle register, always there
        add(keys, strings(chords[c], bar * 1.25, a=0.9 if e else 1.6, r=1.2, bright=1600 + e * 500, rng=rng), t, 0.55 if e < 3 else 0.75)
        if e >= 2:  # low strings an octave down
            add(keys, strings([roots[c] + 12, roots[c] + 24], bar * 1.2, a=0.6, r=1.0, bright=900, rng=rng), t, 0.45)
        if e >= 4:  # high strings for the climax
            add(keys, strings([m + 12 for m in chords[c][1:]], bar * 1.2, a=0.4, r=1.0, bright=3200, rng=rng), t, 0.35)
        # piano: gentle arpeggio, with a melody in the quiet chapters
        if e in (1, 2) or kind in ('outro',):
            for j, m in enumerate(arp[c]):
                add(keys, piano(hz(m + 12), beat * 2.5, vel=0.55 + 0.25 * (j % 4 == 0), rng=rng), t + j * beat / 2, 0.32, pan=-0.25 + (j % 2) * 0.5)
            for j, m in enumerate(melody[c]):
                if m is not None and e == 1:
                    add(keys, piano(hz(m), beat * 3, vel=0.8, rng=rng), t + j * beat, 0.3, pan=0.1)
        if e == 3 and i % 2 == 0:  # bright piano motif over the groove
            for j, m in enumerate(melody[c]):
                if m is not None:
                    add(keys, piano(hz(m), beat * 2, vel=0.7, rng=rng), t + j * beat, 0.22)
        # pulse: spiccato strings in eighths
        if e >= 2:
            for j in range(8):
                acc = 1.0 if j % 4 == 0 else 0.7
                add(keys, stab([chords[c][0] - 12, chords[c][2] - 12], beat / 2, rng), t + j * beat / 2, 0.42 * acc, pan=-0.35 if j % 2 else 0.35)
        # bass
        if e >= 2:
            for j in range(8 if e >= 3 else 4):
                step = beat / 2 if e >= 3 else beat
                add(drums, bass(hz(roots[c] + 12), step * 0.95), t + j * step, 0.5 if e >= 3 else 0.42)
        # drums
        if e == 2:
            for j in range(4):
                add(drums, kick(rng), t + j * beat, 0.42 if j % 2 == 0 else 0.25)
            for j in range(8):
                add(drums, hat(rng), t + j * beat / 2, 0.06 if j % 2 else 0.03, pan=0.3)
        if e >= 3:
            for j in range(4):
                add(drums, kick(rng), t + j * beat, 0.62)
            for j in (1, 3):
                add(drums, clap(rng), t + j * beat, 0.32, pan=-0.05)
            for j in range(16):
                add(drums, hat(rng, open_=(j % 8 == 6)), t + j * beat / 4, (0.1 if j % 4 == 2 else 0.05) * (1.2 if e >= 4 else 1), pan=0.3)
        # fills and builds before the energy rises
        if nxt > e and nxt >= 3:
            for j in range(8):
                add(drums, tom(rng, 140 - j * 8), t + bar - beat * 2 + j * beat / 4, 0.18 + j * 0.03, pan=-0.4 + j * 0.1)
            add(fx, reverse_crash(rng, beat * 2), t + bar - beat * 2, 0.5)
        if e > ENERGY.get(kind_at(t - bar + 0.01), e) and e >= 3:
            add(drums, crash(rng), t, 0.5, pan=0.2)
        t += bar
        i += 1
    keys = reverb(keys, 3.2, 0.42)
    drums = reverb(drums, 1.0, 0.12, seed=5, damp=7000)
    # intro: drone, riser into the logo hit, impact, shimmer
    nd = int(6 * SR); td = np.arange(nd) / SR
    drone = (np.sin(2 * np.pi * hz(35) * td) + 0.5 * np.sin(2 * np.pi * hz(47) * td)) * env(nd, 1.5, 3.5) * 0.25
    add(fx, drone.astype(np.float32), 0.0, 0.9)
    add(fx, riser(2.0, rng), 0.0, 1.0)
    add(fx, boom(rng), 2.0, 1.0)
    add(fx, crash(rng, 4.0), 2.0, 0.45)
    shimmer = np.zeros((int(SR * 3), 2), np.float32)
    for m in (86, 90, 93, 98):
        shimmer += piano(hz(m), 3, vel=0.6, rng=rng)[:, None] * 0.35
    add(fx, reverb(shimmer, 3.0, 0.6), 3.3, 0.6)
    for c in timeline[1:]:
        add(fx, whoosh(1.0, rng), c['start'] - 0.5, 0.5)
        if ENERGY.get(c['kind'], 2) >= 4:
            add(fx, boom(rng), c['start'], 0.6)
    outro = next((c['start'] for c in timeline if c['kind'] == 'outro'), total - 8)
    add(fx, boom(rng), outro + 0.1, 0.45)
    fx = reverb(fx, 2.5, 0.25, seed=9)
    music = keys * 0.9 + drums * 0.85 + fx * 0.8
    # end: let the last chord ring out
    end = int(total * SR)
    fo = int(3.0 * SR)
    music[end - fo:end] *= np.linspace(1, 0, fo)[:, None] ** 1.5
    music[end:] = 0
    return music[:end]


def main():
    content = load_content()
    film = content.get('film') or {}
    chapters = [c for c in film.get('chapters', []) if c.get('visible', True) is not False]
    shots = len([s for s in film.get('shots', []) if s.get('image') or s.get('video') or s.get('mock')])
    print('voice:', VOICE, 'speed', SPEED)
    timeline, caps, placed, total = build_voice(chapters, shots)
    print(f'film length: {total:.1f}s, {len(caps)} sentences')
    music = build_music(total, timeline)
    n = len(music)
    voice = np.zeros(n, np.float32)
    for at, a in placed:
        i = int(at * SR)
        voice[i:i + len(a)] += a[: max(0, n - i)]
    # duck the music under the voice (smooth envelope)
    active = (np.abs(voice) > 0.003).astype(np.float32)
    win = int(SR * 0.25)
    active = np.convolve(active, np.ones(win) / win, mode='same')
    active = np.clip(active * 3, 0, 1)
    hw = np.hanning(int(SR * 0.5))
    smooth = np.convolve(active, hw / np.sum(hw), mode='same')
    duck = 1 - 0.5 * smooth
    music = music / (np.max(np.abs(music)) + 1e-9)
    mix = music * duck[:, None] * 0.5 + voice[:, None] * 0.85
    mix = np.tanh(mix * 1.1) / np.tanh(1.1)
    mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.89
    os.makedirs(OUT, exist_ok=True)
    wav = os.path.join(tempfile.gettempdir(), 'q1-film-mix.wav')
    wavfile.write(wav, SR, (mix * 32767).astype(np.int16))
    m4a = os.path.join(OUT, 'story-audio.m4a')
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', wav, '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', str(SR), '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', m4a], check=True)
    if os.environ.get('FILM_STEMS'):
        wavfile.write(os.path.join(tempfile.gettempdir(), 'q1-film-music.wav'), SR, (music * 0.8 * 32767).astype(np.int16))
    with open(os.path.join(OUT, 'narration.json'), 'w', encoding='utf-8') as f:
        json.dump({'total': round(total, 2), 'chapters': timeline, 'captions': caps, 'audio': '/film/story-audio.m4a', 'voice': VOICE}, f, indent=1)

    def ts(s):
        h, r = divmod(s, 3600); m, r = divmod(r, 60)
        return f'{int(h):02}:{int(m):02}:{int(r):02},{int((r % 1) * 1000):03}'
    with open(os.path.join(OUT, 'story-captions.srt'), 'w', encoding='utf-8') as f:
        for i, c in enumerate(caps, 1):
            f.write(f"{i}\n{ts(c['t'])} --> {ts(c['t'] + c['d'])}\n{c['text']}\n\n")
    print('wrote', m4a, f'{os.path.getsize(m4a) // 1024} KB')


if __name__ == '__main__':
    main()
