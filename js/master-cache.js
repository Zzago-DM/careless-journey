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
  tcjSezione(TCJ_MASTER && TCJ_SITO_MASTER ? TCJ_MASTER.html : '<div id="ms" style="display:none"></div>');
}
/* il Master con il token su questo dispositivo: nel sito della campagna tiene i suoi comandi dentro le sezioni dei player
   (aprire le aree, Gruppo, sessioni), anche se la Zona Master è nell'altro sito */
function tcjTokenMaster(){ try { return !!(JSON.parse(localStorage.getItem("tcjgh_master") || "null") || {}).token; } catch(e){ return false; } }

/* I programmi e gli stili della Zona Master si scaricano SOLO sui dispositivi con il token del Master:
   in index.html sono scritti dentro tcjSoloMaster('…'). Per tutti gli altri non partono nemmeno.
   Restano per tutti solo questo file, l'accesso (master-accesso.js) e l'animazione del sigillo (sezioni/sblocco-master.js). */
function tcjSoloMaster(tag){ if(TCJ_MASTER && TCJ_SITO_MASTER) document.write(tag); }

/* Nel sito della Zona Master si vede solo la Zona: le sezioni del sito della campagna si caricano lo stesso
   (la Zona usa alcune loro funzioni), ma restano nascoste. Nella barra in alto resta solo il ritorno al sito. */
if(TCJ_SITO_MASTER){
  document.documentElement.classList.add("tcj-sito-master");
  document.write('<style>html.tcj-sito-master body>section:not(#ms),html.tcj-sito-master body>footer,html.tcj-sito-master .fx-side,html.tcj-sito-master #intro,'
    + 'html.tcj-sito-master nav .nav-links,html.tcj-sito-master nav .sk-btn,html.tcj-sito-master nav .sl-dd,html.tcj-sito-master #mbtn,html.tcj-sito-master #nov-avv{display:none!important}'
    + 'html.tcj-sito-master #ms{display:block!important;min-height:100vh}</style>');
  document.addEventListener("DOMContentLoaded", function(){
    var n = document.querySelector("nav .nav-inner");
    if(n && !document.getElementById("zm-sito")){ var a = document.createElement("a"); a.id = "zm-sito"; a.className = "sk-btn"; a.style.cssText = "display:inline-flex!important;align-items:center;margin-left:auto;text-decoration:none";
      a.href = "https://zzago-dm.github.io/careless-journey/"; a.target = "_blank"; a.rel = "noopener"; a.textContent = "🌐 Sito della campagna ↗"; n.appendChild(a); }
  });
  document.addEventListener("DOMContentLoaded", function(){
    document.title = "Zona Master — The Careless Journey";
    var ms = document.getElementById("ms"), nav = document.querySelector("nav"), hero = document.getElementById("hero");
    if(ms && nav) nav.parentNode.insertBefore(ms, nav.nextSibling);
    if(hero) hero.style.display = "none";
  });
}
