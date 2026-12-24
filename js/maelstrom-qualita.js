/* Animazione del Maelstrom: qualità Alta / Media / Bassa, scelta nel menu in alto a destra (⚔ Slayer ▾).
   Alta  = la scena attuale a clessidra (sezioni/mappe/maelstrom-scena.html), la più pesante.
   Media = la stessa scena alleggerita (meno scie, nubi e rocce, 30 fotogrammi al secondo, risoluzione normale).
   Bassa = la vista originale del Maelstrom in SVG (sezioni/mappe/maelstrom-scena-originale.html), la più leggera.
   La scelta resta in questo browser (chiave tcj_mael). Di base segue la qualità del sito: Bassa con Bassa (e ferma), al massimo Media con Media;
   con Alta è Alta, tranne su telefoni, tablet e computer con poca memoria, dove resta Bassa. Si può alzare a mano, con un avviso (tcj-q-mael). */
(function(){
  var LIVELLI = [["alta","Alta"],["media","Media"],["bassa","Bassa"]];
  function predefinita(){
    var tocco = false, poca = false;
    try { tocco = matchMedia("(pointer: coarse)").matches || Math.min(screen.width, screen.height) < 820; } catch(e){}
    try { poca = navigator.deviceMemory && navigator.deviceMemory <= 4; } catch(e){}
    return (tocco || poca) ? "bassa" : "alta";
  }
  window.maelQ = function(){
    var v = null, mano = false; try { v = localStorage.getItem("tcj_mael"); mano = localStorage.getItem("tcj-q-mael") === "1"; } catch(e){}
    v = (v === "alta" || v === "media" || v === "bassa") ? v : predefinita();
    if(!mano){   /* se non l'ha alzata a mano: qualità del sito Bassa → sempre Bassa (e ferma), Media → al massimo Media */
      if(window.TCJ_LEGGERO) return "bassa";
      if(window.TCJ_QUALITA === "media" && v === "alta") v = "media";
    }
    return v;
  };
  /* l'indirizzo della scena da caricare nella vista del Maelstrom */
  window.maelScena = function(f){
    var q = maelQ();
    if(q === "bassa"){ var b = f.getAttribute("data-bassa") || f.getAttribute("data-src"); return window.TCJ_LEGGERO ? b + (b.indexOf("?") >= 0 ? "&" : "?") + "fermo=1" : b; }
    var s = f.getAttribute("data-src");
    return q === "media" ? s + (s.indexOf("?") >= 0 ? "&" : "?") + "q=media" : s;
  };
  var ORD = { bassa: 0, media: 1, alta: 2 };
  window.maelQSet = function(v){
    var tetto = window.TCJ_LEGGERO ? "bassa" : window.TCJ_QUALITA === "media" ? "media" : "alta", mano = false;
    try { mano = localStorage.getItem("tcj-q-mael") === "1"; } catch(e){}
    if(!mano && ORD[v] > ORD[tetto] && typeof tcjConferma === "function"){   /* sopra il livello del sito: prima l'avviso */
      return tcjConferma({ titolo: "Alzare l'animazione del Maelstrom?", attesa: 0, si: "Alza lo stesso", no: "Lascia com'è",
        testo: "Con questa qualità del sito il Maelstrom resta più semplice per tenere il sito leggero. Alzarla <b>potrebbe appesantire il sito</b>, soprattutto su telefoni e computer meno potenti." })
        .then(function(ok){ if(ok){ try { localStorage.setItem("tcj-q-mael", "1"); } catch(e){} maelQSet(v); } else try { slRender(); } catch(e){} });
    }
    try { localStorage.setItem("tcj_mael", v); } catch(e){}
    var o = document.getElementById("cj-maelstrom"), f = o && o.querySelector("iframe[data-src]");
    if(f && f.getAttribute("src")){                      /* già caricata: la cambio subito se la vista è aperta, altrimenti alla prossima apertura */
      if(o.classList.contains("open")) f.setAttribute("src", maelScena(f)); else f.removeAttribute("src");
    }
    try { if(typeof slRender === "function") slRender(); } catch(e){}
  };
  /* riga del menu (la inserisce slRender in js/area-giocatori.js) */
  window.maelQRiga = function(){
    var q = maelQ();
    return '<div class="sl-row sl-mq"><div><span>Animazione del Maelstrom</span><small>Alta è la più ricca, Bassa la più leggera</small></div>' +
      '<select class="sl-mqsel" aria-label="Qualità dell\'animazione del Maelstrom" onchange="maelQSet(this.value)">' +
      LIVELLI.map(function(l){ return '<option value="' + l[0] + '"' + (l[0] === q ? ' selected' : '') + '>' + l[1] + '</option>'; }).join("") + '</select></div>';
  };
})();
