/* I siti della campagna — menu unico per tutti i siti (12/12/2026)
   Questo file sta SOLO qui (careless-journey/js/siti-menu.js): gli altri siti lo richiamano da
   https://zzago-dm.github.io/careless-journey/js/siti-menu.js — per cambiare un sito o aggiungerne uno si tocca solo questo.

   Disposizione:
   - in cima, da solo, il sito completo (oro intenso)
   - i sei siti a coppie di Aether opposti: da computer 2 file da 3 (le coppie una sopra l'altra),
     da telefono 3 righe da 2 (le coppie una accanto all'altra)
   - in fondo, da sola, la musica (rosso cremisi)
   Il sito in cui si è resta illuminato del suo colore e non è cliccabile.
   Nel sito completo il menu è fisso nella pagina (dentro #siti-fissi); negli altri siti è una tendina che scende dall'alto. */
(function(){
  "use strict";
  if(window.__tcjSitiMenu) return; window.__tcjSitiMenu = true;

  var SITI = [
    { id:"completo",   ic:"🏰", n:"Sito completo",           url:"https://zzago-dm.github.io/careless-journey/", c:"oro" },
    { id:"manuale",    ic:"📖", n:"Manuale dello Slayer",    url:"https://zzago-dm.github.io/Manuale-Cacciatore/Manuale_dello_slayer.pdf", c:"radiante" },
    { id:"scheda",     ic:"📜", n:"Scheda completa",         url:"https://zzago-dm.github.io/tcj-schede/", c:"oscuro" },
    { id:"traduttore", ic:"🗝", n:"Traduttore delle lingue", url:"https://zzago-dm.github.io/tcj-traduttore/", c:"glaciale" },
    { id:"owlbear",    ic:"⚔", n:"Tavolo · Owlbear Rodeo",  url:"https://www.owlbear.rodeo/room/jrCXLMk2u9Yz/The%20Faint%20Maker", c:"ardente" },
    { id:"bestiario",  ic:"⚡", n:"Bestiario",               url:"https://zzago-dm.github.io/bestiario/", c:"folgorante" },
    { id:"mappa",      ic:"🗺", n:"Mappa 3D",                url:"https://zzago-dm.github.io/mappa_espansa/", c:"terrestre" },
    /* la musica: rosso cremisi (diverso dal rosso Ardente di Owlbear) */
    { id:"musica",     ic:"🎵", n:"Musica della campagna",   url:"https://zzago-dm.github.io/tcj-musica/", c:"cremisi" }
  ];

  /* in quale sito siamo (dall'indirizzo della pagina) */
  var P = location.pathname.toLowerCase(), QUI = "";
  if(/tcj-schede/.test(P)) QUI = "scheda";
  else if(/tcj-traduttore/.test(P)) QUI = "traduttore";
  else if(/bestiario|raccolta_musicale/.test(P)) QUI = "bestiario";
  else if(/mappa_espansa/.test(P)) QUI = "mappa";
  else if(/zona_master/.test(P)) QUI = "";
  else if(/musica/.test(P)) QUI = "musica";
  else if(/careless-journey/.test(P) || location.hostname === "zzago-dm.github.io") QUI = "completo";
  var s = document.currentScript; if(s && s.dataset && s.dataset.qui) QUI = s.dataset.qui;

  var CSS = '' +
  '.tcjs-griglia{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.6rem;width:100%}' +
  '.tcjs-griglia>*{box-sizing:border-box;display:flex;align-items:center;justify-content:center;gap:.45em;min-height:2.9rem;padding:.55rem .8rem;' +
    'font-family:Cinzel,"Cinzel Decorative",Georgia,serif;font-size:.74rem;letter-spacing:.12em;text-transform:uppercase;text-align:center;line-height:1.25;' +
    'text-decoration:none;border:1px solid;border-radius:2px;background:rgba(0,0,0,.28);transition:background .25s,color .25s,box-shadow .25s,border-color .25s}' +
  '.tcjs-griglia a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
  /* posti: computer = coppie una sopra l'altra */
  '.tcjs-completo{grid-column:1/-1;grid-row:1}.tcjs-musica{grid-column:1/-1;grid-row:4}' +
  '.tcjs-manuale{grid-column:1;grid-row:2}.tcjs-scheda{grid-column:1;grid-row:3}' +
  '.tcjs-traduttore{grid-column:2;grid-row:2}.tcjs-owlbear{grid-column:2;grid-row:3}' +
  '.tcjs-bestiario{grid-column:3;grid-row:2}.tcjs-mappa{grid-column:3;grid-row:3}' +
  /* colori */
  '.tcjs-c-oro{color:#f5b335;border-color:rgba(233,164,28,.7)}a.tcjs-c-oro:hover{background:#e9a41c;color:#1a1204;box-shadow:0 0 26px rgba(233,164,28,.45)}' +
  '.tcjs-c-radiante{color:#ead9ff;border-color:rgba(212,168,255,.7)}a.tcjs-c-radiante:hover{background:#d4a8ff;color:#1a1226;box-shadow:0 0 26px rgba(212,168,255,.4)}' +
  '.tcjs-c-oscuro{color:#c9b3ff;border-color:rgba(136,96,208,.65)}a.tcjs-c-oscuro:hover{background:#6a3fbf;color:#fff;box-shadow:0 0 26px rgba(136,96,208,.45)}' +
  '.tcjs-c-glaciale{color:#9fdcf0;border-color:rgba(126,200,227,.55)}a.tcjs-c-glaciale:hover{background:#7ec8e3;color:#081219;box-shadow:0 0 26px rgba(126,200,227,.4)}' +
  '.tcjs-c-ardente{color:#ff8a5c;border-color:rgba(224,90,32,.6)}a.tcjs-c-ardente:hover{background:#e05a20;color:#1a0904;box-shadow:0 0 26px rgba(224,90,32,.45)}' +
  '.tcjs-c-folgorante{color:#ffe866;border-color:rgba(240,208,32,.55)}a.tcjs-c-folgorante:hover{background:#f0d020;color:#1a1604;box-shadow:0 0 26px rgba(240,208,32,.4)}' +
  '.tcjs-c-terrestre{color:#8fd07f;border-color:rgba(74,150,64,.6)}a.tcjs-c-terrestre:hover{background:#4a9640;color:#08110a;box-shadow:0 0 26px rgba(74,150,64,.45)}' +
  '.tcjs-c-cremisi{color:#ff7a94;border-color:rgba(196,22,60,.65)}a.tcjs-c-cremisi:hover{background:#c4163c;color:#fff;box-shadow:0 0 26px rgba(196,22,60,.45)}' +
  '.tcjs-c-neutro{color:#c9ccd6;border-color:rgba(168,168,184,.5)}a.tcjs-c-neutro:hover{background:#a8a8b8;color:#111;box-shadow:0 0 26px rgba(168,168,184,.35)}' +
  /* il sito in cui si è: pieno del suo colore */
  '.tcjs-qui{cursor:default}' +
  '.tcjs-qui.tcjs-c-oro{background:#e9a41c;color:#1a1204;border-color:#e9a41c;box-shadow:0 0 22px rgba(233,164,28,.4)}' +
  '.tcjs-qui.tcjs-c-radiante{background:#d4a8ff;color:#1a1226;border-color:#d4a8ff}' +
  '.tcjs-qui.tcjs-c-oscuro{background:#6a3fbf;color:#fff;border-color:#8860d0}' +
  '.tcjs-qui.tcjs-c-glaciale{background:#7ec8e3;color:#081219;border-color:#7ec8e3}' +
  '.tcjs-qui.tcjs-c-ardente{background:#e05a20;color:#1a0904;border-color:#e05a20}' +
  '.tcjs-qui.tcjs-c-folgorante{background:#f0d020;color:#1a1604;border-color:#f0d020;box-shadow:0 0 22px rgba(240,208,32,.35)}' +
  '.tcjs-qui.tcjs-c-terrestre{background:#4a9640;color:#08110a;border-color:#4a9640}' +
  '.tcjs-qui.tcjs-c-cremisi{background:#c4163c;color:#fff;border-color:#c4163c;box-shadow:0 0 22px rgba(196,22,60,.4)}' +
  '.tcjs-qui.tcjs-c-neutro{background:#a8a8b8;color:#111;border-color:#a8a8b8}' +
  /* non ancora pronto */
  '.tcjs-presto{opacity:.5;cursor:default;border-style:dashed}.tcjs-presto em{font-style:normal;font-size:.85em;opacity:.8;letter-spacing:.06em}' +
  /* menu fisso nel sito completo */
  '.tcjs-fisso{width:min(780px,100%);margin:2.2rem auto 0}' +
  /* tendina negli altri siti */
  '.tcjs-lingua{position:fixed;top:0;left:50%;transform:translateX(-50%);z-index:2147483000;padding:.32rem 1.1rem .38rem;border:1px solid rgba(233,164,28,.55);border-top:none;' +
    'border-radius:0 0 10px 10px;background:rgba(10,9,7,.92);color:#f5b335;font:600 .68rem/1 Cinzel,Georgia,serif;letter-spacing:.16em;text-transform:uppercase;cursor:pointer;' +
    'box-shadow:0 4px 16px rgba(0,0,0,.45);transition:background .2s,color .2s}' +
  '.tcjs-corto{display:none}' +
  '.tcjs-lingua:hover,.tcjs-lingua[aria-expanded="true"]{background:#e9a41c;color:#1a1204}' +
  '.tcjs-velo{position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.45);opacity:0;transition:opacity .25s;pointer-events:none}' +
  '.tcjs-velo.on{opacity:1;pointer-events:auto}' +
  '.tcjs-tenda{position:fixed;top:0;left:50%;z-index:2147483002;width:min(780px,calc(100% - 16px));transform:translate(-50%,-105%);transition:transform .3s ease;' +
    'background:rgba(10,9,7,.97);border:1px solid rgba(233,164,28,.35);border-top:none;border-radius:0 0 14px 14px;padding:1rem 1rem .9rem;box-shadow:0 18px 50px rgba(0,0,0,.6);box-sizing:border-box}' +
  '.tcjs-tenda.on{transform:translate(-50%,0)}' +
  '.tcjs-testa{display:flex;justify-content:space-between;align-items:center;margin:0 0 .7rem;font:600 .7rem/1 Cinzel,Georgia,serif;letter-spacing:.2em;text-transform:uppercase;color:#a89a7a}' +
  '.tcjs-x{background:none;border:1px solid rgba(255,255,255,.18);color:#ddd;border-radius:50%;width:1.9rem;height:1.9rem;cursor:pointer;font-size:.9rem}' +
  '.tcjs-x:hover{border-color:#f5b335;color:#f5b335}' +
  /* telefono: 5 righe, le coppie una accanto all'altra */
  '@media (max-width:640px){' +
    '.tcjs-griglia{grid-template-columns:repeat(2,minmax(0,1fr));gap:.45rem}' +
    '.tcjs-griglia>*{font-size:.64rem;letter-spacing:.08em;padding:.5rem .45rem;min-height:2.7rem}' +
    '.tcjs-musica{grid-row:5}' +
    '.tcjs-manuale{grid-column:1;grid-row:2}.tcjs-scheda{grid-column:2;grid-row:2}' +
    '.tcjs-traduttore{grid-column:1;grid-row:3}.tcjs-owlbear{grid-column:2;grid-row:3}' +
    '.tcjs-bestiario{grid-column:1;grid-row:4}.tcjs-mappa{grid-column:2;grid-row:4}' +
    '.tcjs-tenda{width:100%;border-radius:0 0 12px 12px;padding:.8rem .7rem .75rem}' +
    '.tcjs-lungo{display:none}.tcjs-corto{display:inline}.tcjs-lingua{padding:.3rem .8rem .36rem}' +
  '}' +
  '@media (prefers-reduced-motion:reduce){.tcjs-tenda,.tcjs-velo{transition:none}}';

  function esc(t){ return String(t).replace(/[&<>"]/g, function(c){ return { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" }[c]; }); }
  function griglia(){
    return '<div class="tcjs-griglia">' + SITI.map(function(x){
      var cl = "tcjs-" + x.id + " tcjs-c-" + x.c, testo = '<span aria-hidden="true">' + x.ic + '</span> ' + esc(x.n);
      if(x.id === QUI) return '<span class="' + cl + ' tcjs-qui" aria-current="page">' + testo + '</span>';
      if(x.presto || !x.url) return '<span class="' + cl + ' tcjs-presto" aria-disabled="true">' + testo + ' <em>· presto</em></span>';
      return '<a class="' + cl + '" href="' + x.url + '" target="_blank" rel="noopener noreferrer">' + testo + '</a>';
    }).join("") + '</div>';
  }
  function stile(){
    if(document.getElementById("tcjs-stile")) return;
    var st = document.createElement("style"); st.id = "tcjs-stile"; st.textContent = CSS; document.head.appendChild(st);
  }

  /* sito completo: menu fisso dentro #siti-fissi (in cima, sotto il titolo) */
  function fisso(){
    var box = document.getElementById("siti-fissi");
    if(!box) return false;
    box.classList.add("tcjs-fisso"); box.innerHTML = griglia(); return true;
  }

  /* altri siti: linguetta in alto al centro che fa scendere la tendina */
  function tendina(){
    if(document.querySelector(".tcjs-lingua")) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "tcjs-lingua";
    b.setAttribute("aria-expanded", "false"); b.setAttribute("aria-controls", "tcjs-tenda"); b.innerHTML = '▾ <span class="tcjs-lungo">I siti della campagna</span><span class="tcjs-corto">Siti</span>';
    var v = document.createElement("div"); v.className = "tcjs-velo";
    var t = document.createElement("nav"); t.className = "tcjs-tenda"; t.id = "tcjs-tenda"; t.setAttribute("aria-label", "I siti della campagna"); t.hidden = true;
    t.innerHTML = '<div class="tcjs-testa"><span>I siti della campagna</span><button type="button" class="tcjs-x" aria-label="Chiudi">✕</button></div>' + griglia();
    function apri(){ t.hidden = false; void t.offsetWidth; t.classList.add("on"); v.classList.add("on"); b.setAttribute("aria-expanded", "true"); var f = t.querySelector("a"); if(f) f.focus({ preventScroll:true }); }
    function chiudi(){ t.classList.remove("on"); v.classList.remove("on"); b.setAttribute("aria-expanded", "false"); setTimeout(function(){ if(!t.classList.contains("on")) t.hidden = true; }, 320); }
    b.addEventListener("click", function(){ t.classList.contains("on") ? chiudi() : apri(); });
    v.addEventListener("click", chiudi);
    t.querySelector(".tcjs-x").addEventListener("click", function(){ chiudi(); b.focus(); });
    t.addEventListener("click", function(e){ if(e.target.closest("a")) chiudi(); });
    document.addEventListener("keydown", function(e){ if(e.key === "Escape" && t.classList.contains("on")){ chiudi(); b.focus(); } });
    document.body.appendChild(b); document.body.appendChild(v); document.body.appendChild(t);
  }

  function via(){
    stile();
    if(QUI === "completo"){
      if(fisso()) return;
      /* il titolo del sito completo viene costruito dagli script delle sezioni: se non c'è ancora, aspetta un attimo */
      var n = 0, iv = setInterval(function(){ if(fisso() || ++n > 40) clearInterval(iv); }, 150);
      return;
    }
    tendina();
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", via); else via();
  window.tcjSiti = SITI;
})();
