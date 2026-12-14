"""
Lolli-Video: macht aus einem Standbild ein 9-Sekunden-Video fuer Instagram.

So funktioniert es (vereinfacht):
- Wir berechnen 270 Einzelbilder (9 Sekunden x 30 Bilder pro Sekunde).
- In jedem Bild wird das Original ein kleines bisschen "verbogen" (wie beim
  Verfluessigen-Werkzeug in Bildbearbeitungsprogrammen):
    * das ganze Bild atmet und wiegt sich leicht
    * Hand + Lolli wandern sanft zum Mund und zurueck (3x "Schlecken")
    * die Haarspitzen schwingen leicht
- Dazu pulsieren die Neon-Herzen und es glitzern kleine Sterne.
- ffmpeg setzt alle Bilder zu einer MP4-Datei zusammen.

Aufruf:  python animation.py
Ergebnis: lolli-video.mp4 im selben Ordner
"""

import math
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
import imageio_ffmpeg

ORDNER = Path(__file__).parent
QUELLE = ORDNER / "maedchen.webp"
ZIEL = ORDNER / "lolli-video.mp4"

SEKUNDEN = 9
FPS = 30
GROESSE = 1080          # Instagram-Quadrat: 1080 x 1080
FRAMES = SEKUNDEN * FPS

# ---------------------------------------------------------------- Bild laden
bild = Image.open(QUELLE).convert("RGB")
src = np.asarray(bild).astype(np.float32)
H, W = src.shape[:2]                      # 1248 x 1248

# Koordinatengitter des Ausgabebildes, umgerechnet in Original-Pixel
skala = W / GROESSE
ys, xs = np.mgrid[0:GROESSE, 0:GROESSE].astype(np.float32)
xs = (xs + 0.5) * skala - 0.5
ys = (ys + 0.5) * skala - 0.5
MX, MY = W / 2, H / 2


def glocke(x, y, cx, cy, rx, ry):
    """Weiche 'Glocke': 1 in der Mitte, faellt nach aussen sanft auf 0 ab."""
    return np.exp(-(((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2))


# ------------------------------------------------ Bereiche (in Original-Pixeln)
# Hand + Lolli: Kreis um den Lolli und die Hand, laeuft weich aus
LOLLI_MASKE = np.maximum(
    glocke(xs, ys, 570, 585, 120, 120),       # Lolli-Kopf
    glocke(xs, ys, 470, 790, 110, 150),       # Hand + Stiel
)
# Haarspitzen links und rechts: unten staerker als oben
HAAR_LINKS = glocke(xs, ys, 170, 900, 170, 330)
HAAR_RECHTS = glocke(xs, ys, 1060, 880, 170, 330)

# Neon-Herzen (fuer das Pulsieren)
HERZ_WAND = glocke(xs, ys, 1148, 440, 120, 110)
HERZ_PULLI = glocke(xs, ys, 637, 895, 90, 80)


def bilinear(img, x, y):
    """Liest Farbwerte an Kommazahl-Positionen (weich zwischen den Pixeln)."""
    x = np.clip(x, 0, W - 1.001)
    y = np.clip(y, 0, H - 1.001)
    x0 = x.astype(np.int32)
    y0 = y.astype(np.int32)
    fx = (x - x0)[..., None]
    fy = (y - y0)[..., None]
    a = img[y0, x0]
    b = img[y0, x0 + 1]
    c = img[y0 + 1, x0]
    d = img[y0 + 1, x0 + 1]
    oben = a + (b - a) * fx
    unten = c + (d - c) * fx
    return oben + (unten - oben) * fy


# ------------------------------------------------------------- Glitzersterne
rng = np.random.default_rng(7)            # feste Zahl = jedes Mal gleiches Video
STERNE = []
for _ in range(22):
    while True:
        x, y = rng.uniform(40, GROESSE - 40), rng.uniform(40, GROESSE - 40)
        # nicht ins Gesicht (Mitte oben) setzen
        if not (380 < x < 720 and 180 < y < 560):
            break
    STERNE.append((x, y, rng.uniform(6, 16), rng.uniform(0, 1), rng.uniform(0.7, 1.4)))


def zeichne_sterne(frame_img, t):
    ebene = Image.new("RGBA", frame_img.size, (0, 0, 0, 0))
    z = ImageDraw.Draw(ebene)
    for x, y, r, phase, tempo in STERNE:
        # jeder Stern blinkt in eigenem Rhythmus (passend zur 9-s-Schleife)
        h = math.sin(2 * math.pi * (t / SEKUNDEN * round(3 * tempo) + phase))
        hell = max(0.0, h) ** 3
        if hell < 0.02:
            continue
        a = int(255 * hell)
        rr = r * (0.6 + 0.4 * hell)
        farbe = (255, 255, 255, a)
        # vierzackiger Stern
        z.polygon([(x, y - rr), (x + rr * 0.22, y), (x, y + rr), (x - rr * 0.22, y)], fill=farbe)
        z.polygon([(x - rr, y), (x, y + rr * 0.22), (x + rr, y), (x, y - rr * 0.22)], fill=farbe)
    weich = ebene.filter(ImageFilter.GaussianBlur(1.2))
    ebene = Image.alpha_composite(weich, ebene)
    return Image.alpha_composite(frame_img.convert("RGBA"), ebene).convert("RGB")


# ------------------------------------------------------------- ein Einzelbild
def frame(i):
    t = i / FPS
    w = 2 * math.pi * t / SEKUNDEN       # eine volle Runde = 9 Sekunden

    # 1) ganzes Bild: atmen (zoomen) + leichtes Wiegen (drehen)
    zoom = 1.06 + 0.012 * math.sin(2 * w)
    winkel = math.radians(0.7 * math.sin(w))
    cos_a, sin_a = math.cos(winkel), math.sin(winkel)
    dx, dy = xs - MX, ys - MY
    sx = MX + (cos_a * dx + sin_a * dy) / zoom
    sy = MY + (-sin_a * dx + cos_a * dy) / zoom + 4 * math.sin(2 * w)

    # 2) Lolli zum Mund: 3x in 9 s, kurz hin, langsamer zurueck
    p = (3 * t / SEKUNDEN) % 1.0
    schleck = math.sin(math.pi * p) ** 2
    sx = sx - 16 * schleck * LOLLI_MASKE
    sy = sy + 22 * schleck * LOLLI_MASKE

    # 3) Haarspitzen schwingen
    schwung = math.sin(2 * w + 0.8)
    unten = np.clip((ys - 500) / 600, 0, 1)
    sx = sx + 7 * schwung * (HAAR_LINKS + HAAR_RECHTS) * unten

    bildpunkte = bilinear(src, sx, sy)

    # 4) Neon-Herzen pulsieren (aufhellen in Lila-Weiss)
    puls = 0.5 + 0.5 * math.sin(6 * w)
    glow = (0.35 * HERZ_WAND + 0.25 * HERZ_PULLI) * puls
    bildpunkte = bildpunkte + glow[..., None] * np.array([70, 50, 90], np.float32)

    out = Image.fromarray(np.clip(bildpunkte, 0, 255).astype(np.uint8))
    return zeichne_sterne(out, t)


# --------------------------------------------------- Video mit ffmpeg schreiben
def main():
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    befehl = [
        ffmpeg, "-y",
        "-f", "rawvideo", "-pix_fmt", "rgb24",
        "-s", f"{GROESSE}x{GROESSE}", "-r", str(FPS), "-i", "-",
        "-c:v", "libx264", "-preset", "slow", "-crf", "18",
        "-pix_fmt", "yuv420p",          # wichtig fuer Handys / Instagram
        "-movflags", "+faststart",
        str(ZIEL),
    ]
    proc = subprocess.Popen(befehl, stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)
    for i in range(FRAMES):
        proc.stdin.write(frame(i).tobytes())
        if i % 30 == 0:
            print(f"Bild {i + 1}/{FRAMES}")
    proc.stdin.close()
    proc.wait()
    print("Fertig:", ZIEL)


if __name__ == "__main__":
    main()
