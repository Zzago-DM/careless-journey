#!/usr/bin/env python3
"""Icone dei Behemoth: copie piccole per gli elenchi.

Da lanciare quando si aggiunge o si cambia un'icona in beh/:
    python3 strumenti/icone_behemoth.py          (serve Pillow: pip install Pillow)

- beh/<nome>.webp    icona grande, al massimo 512 punti: la usa solo la scheda del Bestiario
- beh/p/<nome>.webp  copia da 320 punti: la usano tutti gli elenchi (Bestiario, catalogo, Plancia, scelta del Behemoth)
Se una copia piccola manca, i siti mostrano da soli quella grande.
"""
import os
from pathlib import Path
from PIL import Image

BEH = Path(__file__).resolve().parent.parent / "beh"
PICCOLE = BEH / "p"
GRANDE, PICCOLA = 512, 320


def salva(im, lato, dove, qualita):
    prova = dove.with_suffix(".tmp")
    im.resize((lato, lato), Image.LANCZOS).save(prova, "WEBP", quality=qualita, method=4)
    os.replace(prova, dove)


PICCOLE.mkdir(exist_ok=True)
fatte = 0
for f in sorted(BEH.glob("*.webp")):
    p = PICCOLE / f.name
    with Image.open(f) as im:
        im = im.convert("RGBA")
    if im.width == GRANDE and p.exists() and p.stat().st_mtime >= f.stat().st_mtime:
        continue
    salva(im, PICCOLA, p, 82)          # prima la piccola, dall'originale
    if im.width > GRANDE:
        salva(im, GRANDE, f, 88)
        os.utime(p)                     # la piccola resta «più nuova» della grande
    fatte += 1
for p in PICCOLE.glob("*.webp"):       # copie di icone tolte
    if not (BEH / p.name).exists():
        p.unlink()
print("icone sistemate:", fatte, "· grandi", round(sum(f.stat().st_size for f in BEH.glob("*.webp")) / 1024), "KB · piccole",
      round(sum(f.stat().st_size for f in PICCOLE.glob("*.webp")) / 1024), "KB")
