/* Zona Master privata: i contenuti stanno nel repository privato Zzago-DM/tcj-master e NON nel sito pubblico.
   Sui dispositivi con il token del Master, l'ultima copia scaricata è tenuta in questo browser e viene inserita
   subito nella pagina, al posto giusto, così tutto il resto del sito la trova come prima.
   Senza token la Zona Master è solo un guscio vuoto. */
var MD = [], AD = [], MND = [], TCJ_MASTER = null;
/* Dal 11/12/2026 la Zona Master vive nel suo sito (Zzago-DM/zona_master): quella pagina carica questo stesso sito
   con TCJ_SITO_MASTER = true. Nel sito della campagna la Zona Master non c'è più: il pulsante «Master» porta al sito nuovo. */
var TCJ_SITO_MASTER = !!window.TCJ_SITO_MASTER, TCJ_URL_MASTER = "https://zzago-dm.github.io/zona_master/";
(function(){
  try {
    var c = JSON.parse(localStorage.getItem("tcjgh_mcache") || "null");
    var t = JSON.parse(localStorage.getItem("tcjgh_master") || "null");
    if(c && c.html && t && t.token){
      TCJ_MASTER = c;
      var s = c.schede || {};
      MD = s.MD || []; AD = s.AD || []; MND = s.MND || [];
    }
  } catch(e){}
})();
/* chiamata nel punto della pagina dove stava la Zona Master */
function tcjMasterSezione(){
  tcjSezione(TCJ_MASTER && TCJ_SITO_MASTER ? TCJ_MASTER.html : '<div id="ms" style="display:none">' + (TCJ_SITO_MASTER
    ? '<div class="zm-chiusa"><b>🔒 Zona Master</b><p>Su questo dispositivo la Zona è chiusa.</p><button type="button" class="bk-btn" onclick="openpw()">🔑 Entra con il token</button><a href="https://zzago-dm.github.io/careless-journey/">Torna al sito della campagna</a></div>' : '') + '</div>');
}
/* il Master con il token su questo dispositivo: nel sito della campagna tiene i suoi comandi dentro le sezioni dei player
   (aprire le aree, Gruppo, sessioni), anche se la Zona Master è nell'altro sito */
function tcjTokenMaster(){ try { return !!(JSON.parse(localStorage.getItem("tcjgh_master") || "null") || {}).token; } catch(e){ return false; } }

/* I programmi e gli stili della Zona Master si scaricano SOLO sui dispositivi con il token del Master:
   in index.html sono scritti dentro tcjSoloMaster('…'). Per tutti gli altri non partono nemmeno.
   Restano per tutti solo questo file e l'accesso (master-accesso.js). */
function tcjSoloMaster(tag){ if(TCJ_MASTER && TCJ_SITO_MASTER) document.write(tag); }
/* File che servono solo in una parte dei siti: in index.html sono scritti dentro tcjSolo('dove','…') e altrove non si scaricano nemmeno
   (24/12/2026: a un player o a un visitatore ne servivano 14 in meno, circa 100 KB).
     zona   = solo il sito della Zona Master, anche prima di avere il token
     master = la Zona Master, oppure un dispositivo con il token del Master
     scheda = solo il sito della scheda (tcj-schede), che questa riga la scioglie strumenti/genera.py */
function tcjSolo(dove, tag){ if(dove === "zona" ? TCJ_SITO_MASTER : dove === "master" ? TCJ_SITO_MASTER || tcjTokenMaster() : !!window.TCJ_PAGINA_SCHEDA) document.write(tag); }

/* Nel sito della Zona Master si vede solo la Zona: le sezioni del sito della campagna si caricano lo stesso
   (la Zona usa alcune loro funzioni), ma restano nascoste. Gli altri siti sono nella tendina in alto. */
if(TCJ_SITO_MASTER){
  document.documentElement.classList.add("tcj-sito-master");
  document.write('<style>html.tcj-sito-master body>section:not(#ms),html.tcj-sito-master body>footer,html.tcj-sito-master .fx-side,html.tcj-sito-master #intro,'
    + 'html.tcj-sito-master nav .nav-links,html.tcj-sito-master nav .sk-btn,html.tcj-sito-master nav .sl-dd,html.tcj-sito-master #mbtn,html.tcj-sito-master #nov-avv{display:none!important}'
    + 'html.tcj-sito-master #ms{display:block!important;min-height:100vh}'
    + '.zm-chiusa{max-width:26rem;margin:22vh auto 0;padding:1.6rem 1.2rem;text-align:center;color:#d8ccb0;border:1px solid rgba(200,168,75,.35);border-radius:12px;background:rgba(0,0,0,.35)}'
    + '.zm-chiusa b{font:700 1.1rem Cinzel,Georgia,serif;letter-spacing:.12em;color:#e8c870}.zm-chiusa p{margin:.7rem 0 1.1rem}.zm-chiusa .bk-btn{min-height:44px}.zm-chiusa a{display:block;margin-top:1rem;color:#c8a84b;font-size:.9rem}</style>');
  /* il ritorno al sito della campagna e gli altri siti sono nella tendina «I siti della campagna» (js/siti-menu.js) */

  document.addEventListener("DOMContentLoaded", function(){
    document.title = "Zona Master — The Careless Journey";
    var ms = document.getElementById("ms"), nav = document.querySelector("nav"), hero = document.getElementById("hero");
    if(ms && nav) nav.parentNode.insertBefore(ms, nav.nextSibling);
    if(hero) hero.style.display = "none";
  });
}
