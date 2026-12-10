"""Measures the song for the show on the surface: writes eq.b64 from public/ambience.mp3.
   Twelve bands from 50 Hz to 9 kHz, 15 times a second, 4 bits each (two readings to a byte).
   Needs ffmpeg and numpy. Run from the repository root:  python3 src/measure.py
   Only needed if the song changes. The beat (124 a minute, first beat at 0.02 s) is set by hand in index.src.html."""
import base64, os, subprocess
import numpy as np
here = os.path.dirname(os.path.abspath(__file__))
SR, FPS, BANDS, WIN = 22050, 15, 12, 2048
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(here, '..', 'public', 'ambience.mp3'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'],
                     check=True, capture_output=True).stdout
x = np.frombuffer(raw, dtype=np.float32)
hop = SR // FPS
frames = len(x) // hop
x = np.concatenate([x, np.zeros(WIN, dtype=np.float32)])
edges = np.geomspace(50, 9000, BANDS + 1)
freqs = np.fft.rfftfreq(WIN, 1 / SR)
window = np.hanning(WIN)
levels = np.zeros((frames, BANDS))
for i in range(frames):
    mag = np.abs(np.fft.rfft(x[i * hop:i * hop + WIN] * window))
    for b in range(BANDS):
        levels[i, b] = mag[(freqs >= edges[b]) & (freqs < edges[b + 1])].mean()
# each band against its own loud passages, so the quiet high bands move as much as the bass
levels = np.sqrt(levels / np.percentile(levels, 99, axis=0))
q = np.clip(np.round(levels * 15), 0, 15).astype(np.uint8).reshape(-1)
if len(q) % 2: q = np.append(q, 0)
packed = (q[0::2] << 4 | q[1::2]).astype(np.uint8).tobytes()
open(os.path.join(here, 'eq.b64'), 'w').write(base64.b64encode(packed).decode() + '\n')
print('wrote eq.b64,', frames, 'frames of', BANDS, 'bands')
