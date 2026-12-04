"""Crea scheda.html (il sito della sola scheda) a partire da index.html.
   Toglie le sezioni del mondo, le mappe e l'animazione d'apertura; tiene tutto quello che serve all'Area dello Slayer
   (salvataggio online, gruppo, stiva, aspetto, chat...). Poi aggiunge lo stile e lo script della pagina scheda.
   Da rilanciare quando cambia index.html:  python3 strumenti/genera-scheda.py && node strumenti/versiona.js"""
import re, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
s = (R / "index.html").read_text(encoding="utf-8")

def via(pattern, flags=re.S):
    global s
    n = len(re.findall(pattern, s, flags))
    assert n >= 1, pattern[:60]
    s = re.sub(pattern, "", s, flags=flags)

s = s.replace("<title>The Careless Journey — Manuale del Mondo</title>", "<title>The Careless Journey — Scheda dello Slayer</title>")
# la pagina scheda si riconosce prima di tutto il resto
s = s.replace("<head>\n", "<head>\n<script>window.TCJ_PAGINA_SCHEDA=true;</script>\n", 1)
via(r'<div id="intro">.*?</div>\s*<button id="introSkip"[^>]*>[^<]*</button>\s*</div>\s*')
via(r"<script>/\* nella versione leggera l'animazione d'apertura.*?</script>\s*")
# sezioni del mondo che qui non servono
for f in ["hero", "mondo", "timeline", "mael", "behemoth", "manuale", "calendario", "corone", "npc", "incontri", "nave"]:
    via(r'<script src="sezioni/%s\.js\?v=[0-9a-f]+"></script>\s*' % f)
via(r'<link rel="stylesheet" href="css/07-mappa\.css\?v=[0-9a-f]+">\s*<script src="sezioni/mappa\.js\?v=[0-9a-f]+"></script>\s*<script src="js/maelstrom-mappa\.js\?v=[0-9a-f]+"></script>\s*')
via(r'<!-- ===== Viste dettagliate dei continenti.*?\]\)</script>\s*')
via(r'<script src="js/hero-animazione\.js\?v=[0-9a-f]+" id="hero-anim-js"></script>\s*')
via(r'<div class="mae-ov" id="mae-ov".*?(?=<link rel="stylesheet" href="css/15-maestri)')
via(r'<link rel="stylesheet" href="css/15-maestri\.css\?v=[0-9a-f]+" id="mae-css">\s*<script src="js/maestri\.js\?v=[0-9a-f]+" id="mae-js"></script>\s*')
# menu in alto: niente sezioni del mondo, solo il ritorno al sito
s = re.sub(r'<ul class="nav-links">.*?</ul>', '<ul class="nav-links"><li><a href="index.html">← Torna al sito completo</a></li></ul>', s, count=1, flags=re.S)
s = s.replace('<a href="#hero" class="nav-logo">', '<a href="index.html" class="nav-logo">', 1)
# stile e script della pagina scheda, in fondo
s = s.replace("</body>", '<link rel="stylesheet" href="css/50-scheda-sito.css">\n<script src="js/scheda-sito.js"></script>\n</body>', 1)
(R / "scheda.html").write_text(s, encoding="utf-8")
print("scheda.html creata:", len(s), "caratteri")
