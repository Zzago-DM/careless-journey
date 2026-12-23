/* Scheda aperta in due posti insieme (sito completo e sito della scheda, o due schede del browser) — 5/12
   I due siti usano la stessa memoria del browser (tcj-sc4-<pg>), ma ogni pagina tiene la scheda «disegnata» per conto suo:
   senza questo controllo, la pagina rimasta indietro poteva salvare sopra le modifiche fatte nell'altra.
   - Appena l'altra pagina salva (evento «storage», subito) e in più ogni minuto, controllo se la scheda in memoria
     è diversa da quella che questa pagina conosce.
   - Se qui non c'è niente di non salvato: ricarico la scheda dall'altra (la versione più nuova) e lo dico con un avviso.
   - Se qui ci sono modifiche non ancora salvate: finestra grande che chiede quale versione tenere. Finché non si sceglie,
     questa pagina non salva (così non cancella l'altra).
   Il salvataggio online resta quello di sempre: la versione scelta diventa «da salvare online» e parte come al solito. */
(function(){
  "use strict";
  if(typeof scSave !== "function" || typeof scBuild !== "function") return;
  var mio = {}, aperta = false, qui = window.TCJ_PAGINA_SCHEDA ? "sito della scheda" : "sito completo", altro = window.TCJ_PAGINA_SCHEDA ? "sito completo" : "sito della scheda";
  function chiave(k){ try { return scKey(k); } catch(e){ return "tcj-sc4-" + k; } }
  function leggi(k){ try { return localStorage.getItem(chiave(k)); } catch(e){ return null; } }
  function cur(){ try { return scCur; } catch(e){ return ""; } }
  function inSospeso(){ try { return !!paT; } catch(e){ return false; } }
  function nome(k){ try { return (PA_FULL && PA_FULL[k]) || k; } catch(e){ return k; } }
  function segna(k){ mio[k] = leggi(k); }
  /* chi cambia la scheda da qui dentro senza passare da scSave (es. i PV tolti da «Fine turno», js/gruppo.js) lo dice qui: «prima» è
     com'era la scheda salvata un attimo prima. Se era già uguale a quella che conosco, la nuova versione è mia e non un'altra finestra */
  window.tcjSchedaAggiornata = function(k, prima){ if(mio[k] !== undefined && mio[k] === prima) segna(k); };

  /* ogni salvataggio di questa pagina: prima controllo che nessun altro abbia scritto nel frattempo */
  var _save = scSave;
  scSave = function(){
    var k = cur();
    if(aperta) return;                                                  /* si sta scegliendo quale versione tenere */
    if(k && mio[k] !== undefined && leggi(k) !== mio[k]){ diversa(k); return; }
    var r = _save.apply(this, arguments); segna(k); return r;
  };
  var _build = scBuild;
  scBuild = function(){ var r = _build.apply(this, arguments); var k = cur(); if(k) segna(k); return r; };

  function ricarica(k, quale){
    try { clearTimeout(paT); paT = null; } catch(e){}
    window.paNoSave = true;
    try { _build(); } finally { window.paNoSave = false; }
    segna(k);
    avviso("🔄 La scheda di <b>" + nome(k) + "</b> è stata aggiornata con le modifiche fatte " + quale + ": ora è uguale in tutti e due i siti.");
  }
  function diversa(k){
    if(aperta || k !== cur()) return;
    var att = document.activeElement, scrive = att && att.closest && att.closest("#scheda") && /^(INPUT|TEXTAREA|SELECT)$/.test(att.tagName);
    if(!inSospeso() && !scrive){ ricarica(k, "nel " + altro + " o in un'altra finestra"); return; }
    scegli(k);
  }
  function scegli(k){
    aperta = true;
    var ov = document.createElement("div"); ov.className = "sync-ov"; ov.setAttribute("role", "alertdialog"); ov.setAttribute("aria-modal", "true");
    ov.innerHTML = '<div class="sync-box"><div class="sync-ico">⚠️</div><h3>Ci sono differenze tra le due schede</h3>'
      + '<p>La scheda di <b>' + nome(k) + '</b> è stata cambiata anche nel <b>' + altro + '</b> (o in un\'altra finestra), mentre qui c\'erano modifiche non ancora salvate.</p>'
      + '<p>Scegli quale versione tenere: l\'altra verrà sostituita, qui e nel ' + altro + '.</p>'
      + '<div class="sync-az"><button type="button" data-v="altra">📥 Tieni quella del ' + altro + '</button><button type="button" data-v="questa">💾 Tieni questa (' + qui + ')</button></div>'
      + '<p class="sync-nota">Consiglio: tieni la scheda aperta in un solo sito alla volta. Le modifiche passano comunque da un sito all\'altro da sole.</p></div>';
    document.body.appendChild(ov);
    try { if(typeof sfxPlay === "function") sfxPlay("warn"); } catch(e){}
    ov.addEventListener("click", function(e){
      var b = e.target.closest("button[data-v]"); if(!b) return;
      ov.remove(); aperta = false;
      if(b.getAttribute("data-v") === "altra") ricarica(k, "nel " + altro);
      else { try { clearTimeout(paT); paT = null; } catch(er){} _save(true); segna(k); avviso("💾 Tenuta la versione di questa pagina: ora è quella anche nel " + altro + "."); }
    });
  }
  var toast = null;
  function avviso(h){
    if(!toast){ toast = document.createElement("div"); toast.className = "sync-toast"; toast.setAttribute("role", "status"); document.body.appendChild(toast); }
    toast.innerHTML = h; toast.classList.remove("on"); void toast.offsetWidth; toast.classList.add("on");
    clearTimeout(avviso._t); avviso._t = setTimeout(function(){ toast.classList.remove("on"); }, 6000);
  }
  function controlla(){ var k = cur(); if(!k || mio[k] === undefined) return; if(leggi(k) !== mio[k]) diversa(k); }
  /* l'altra pagina ha appena salvato */
  window.addEventListener("storage", function(e){ var k = cur(); if(k && e.key === chiave(k)) setTimeout(controlla, 150); });
  /* e comunque una volta al minuto, e quando si torna su questa pagina */
  setInterval(controlla, 60000);
  document.addEventListener("visibilitychange", function(){ if(!document.hidden) controlla(); });
  window.addEventListener("load", function(){ var k = cur(); if(k) segna(k); });
})();
