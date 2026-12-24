#!/usr/bin/env python3
"""Registro degli Incontri: copie piccole delle foto per l'elenco (cerchietti da 52 punti).

    python3 strumenti/foto_piccole.py          (serve Pillow: pip install Pillow)

- img/<nome>.webp      foto intera: la usa la scheda del personaggio
- img/p/<nome>.webp    copia con il lato corto da 160 punti: la usano l'elenco e il riquadro «Incontri»
Le foto pubblicate dalla Zona Master si fanno la copia da sole (js/master-incontri.js). Questo serve per quelle messe a mano in img/.
Se una copia manca, il sito mostra da solo la foto intera.
"""
import json
from pathlib import Path
from PIL import Image

R = Path(__file__).resolve().parent.parent
LATO = 160
usate, fatte = set(), 0
for p in json.loads((R / "dati/incontri.json").read_text(encoding="utf-8"))["personaggi"]:
    f = p.get("foto") or ""
    if not f.startswith("img/"):
        continue
    da, a = R / f, R / "img/p" / f[4:]
    usate.add(a)
    if not da.exists() or a.exists():
        continue
    a.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(da) as im:
        im = im.convert("RGBA")
    k = min(1, LATO / min(im.size))
    im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).save(a, "WEBP", quality=82, method=6)
    fatte += 1
print("copie nuove:", fatte, "| in tutto:", len(usate), "|", sum(a.stat().st_size for a in usate if a.exists()) // 1024, "KB")
