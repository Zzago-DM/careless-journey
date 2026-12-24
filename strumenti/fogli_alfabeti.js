#!/usr/bin/env node
/* Rifà i fogli PDF degli alfabeti (media/alfabeti/), con gli stessi disegni del traduttore: js/lingue.js, js/traduttore.js, css/47-sessioni.css.
   Da lanciare dopo ogni modifica a un alfabeto:   node strumenti/fogli_alfabeti.js [Tecnoslayer Solcavuoto …]   (senza nomi: tutti)
   Serve Playwright con Chrome. */
const fs = require("fs"), http = require("http"), path = require("path");
const RADICE = path.join(__dirname, ".."), FUORI = path.join(RADICE, "media/alfabeti"), solo = process.argv.slice(2);
let pw; for(const m of ["playwright", "/opt/npm-tools/node_modules/playwright"]) if(!pw) try { pw = require(m); } catch(e){}
if(!pw) throw new Error("Manca Playwright");

const STILE = `@page{size:210mm 297mm;margin:0}
*{box-sizing:border-box}html,body{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{width:210mm;height:297mm;padding:14mm;font-family:"Liberation Serif",Georgia,serif;color:#1d130a}
.foglio{height:269mm;padding:9mm 10.6mm 5mm;background:#f6eedb;border:1.1mm double #8a6a35;display:flex;flex-direction:column}
h1{margin:0;text-align:center;font-size:23pt;line-height:1.15;font-variant:small-caps;letter-spacing:.07em;color:#7a1f12}
.sotto{margin:1mm 0 4.2mm;text-align:center;font-style:italic;font-size:10pt;color:#7a5c2e}
.griglia{display:grid;grid-template-columns:repeat(5,1fr);gap:3.1mm;flex:1;min-height:0;grid-auto-rows:1fr}
.c{border:.25mm solid #b89a62;border-radius:1.6mm;background:#fdf6e9;padding:1.2mm 5mm 1.4mm;display:flex;flex-direction:column;align-items:center;overflow:hidden;min-height:0}
.s{flex:1;min-height:0;width:calc(100% + 8mm);display:flex;align-items:center;justify-content:center;font-size:29pt;line-height:1.2}
.s *{margin:0!important}.s p{line-height:1.15}.s svg{max-height:22mm;max-width:100%}.s .gf-blocco{height:100%;align-items:center}.s .gf{height:100%;max-height:24mm;width:auto}
.c b{width:100%;border-top:.2mm solid #d8c49a;text-align:center;font-size:14pt;line-height:1;padding-top:1.6mm;color:#7a1f12}
.note{margin:3mm 0 0;text-align:center;font-style:italic;font-size:10.5pt;line-height:1.35;color:#5c4630}
.num{margin:3.4mm 0 2.4mm;text-wrap:balance;font-size:11pt;line-height:1.3;color:#5c4630;text-align:center}.num b{color:#7a1f12}
.cifre{display:grid;grid-template-columns:repeat(10,1fr);gap:2mm;height:23mm}
.cifre .c{padding:.6mm 1.5mm 1mm}.cifre .s{width:100%;font-size:21pt}.cifre .s .gf{max-height:15mm}.cifre .c b{font-size:12pt;padding-top:1mm}`;

(async () => {
  const srv = http.createServer((q, r) => {
    const f = path.join(RADICE, decodeURIComponent(q.url.split("?")[0]));
    if(q.url === "/foglio"){ r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end('<!DOCTYPE html><html lang="it"><meta charset="utf-8"><link rel="stylesheet" href="css/47-sessioni.css"><style>' + STILE + '</style><body></body></html>'); }
    if(!f.startsWith(RADICE) || !fs.existsSync(f) || fs.statSync(f).isDirectory()){ r.writeHead(404); return r.end(); }
    r.writeHead(200, { "content-type": { ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2" }[path.extname(f)] || "application/octet-stream" }); r.end(fs.readFileSync(f));
  }).listen(0, "127.0.0.1");
  await new Promise(ok => srv.on("listening", ok));
  const b = await pw.chromium.launch(fs.existsSync("/usr/bin/google-chrome") ? { executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] } : {}), p = await b.newPage();
  await p.goto("http://127.0.0.1:" + srv.address().port + "/foglio");
  await p.addScriptTag({ url: "js/lingue.js" }); await p.addScriptTag({ url: "js/traduttore.js" });
  for(const l of await p.evaluate(() => tcjAlfabeti.elenco())){
    if(solo.length && !solo.includes(l.file)) continue;
    await p.evaluate(async l => {
      const casella = c => '<div class="c"><div class="s">' + tcjAlfabeti.simbolo(c, l.k) + '</div><b>' + c.toUpperCase() + '</b></div>';
      document.title = "Lingua · " + l.nome;
      document.body.innerHTML = '<div class="foglio"><h1>Lingua · ' + l.nome + '</h1><p class="sotto">Alfabeto</p><div class="griglia">' + [..."abcdefghijklmnopqrstuvwxyz"].map(casella).join("") + '</div>'
        + (l.numeri ? '<p class="num"><b>Numeri.</b> ' + l.numeri + '</p><div class="cifre">' + [..."0123456789"].map(casella).join("") + '</div>' : "")
        + (l.nota ? '<p class="note">' + l.nota + '</p>' : "") + '</div>';
      await document.fonts.ready; await new Promise(r => setTimeout(r, 250)); await document.fonts.ready;
    }, l);
    const f = path.join(FUORI, "Alfabeto_" + l.file + ".pdf");
    await p.pdf({ path: f, preferCSSPageSize: true, printBackground: true });
    console.log(path.basename(f), Math.round(fs.statSync(f).size / 1024) + " KB");
  }
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
