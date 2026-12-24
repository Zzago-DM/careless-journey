/* Tema del sito: Attuale (di base), Cieli Tersi, Manuale classico, Cacciatore, Gastrocomiche, Reami Dimenticati, Arena o Truasilia — scelto nel menu in alto a destra (⚔ Slayer ▾).

   - Cambia l'aspetto generale di tutto il sito (sfondo, cornici, pulsanti, caratteri) e segue il colore Aether già scelto.
   - Non tocca la Zona Master, l'animazione iniziale e la mappa (vedi i file css/31…36-tema-*.css e css/37-caratteri-*.css).
   - Si scaricano solo gli stili del tema scelto; sul telefono gli effetti più pesanti si spengono da soli (css/38-temi-telefono.css).
   - Nella versione leggera il tema già scelto resta (chi passa dal computer al telefono non lo perde) e si può cambiare dal menu; gli effetti animati restano spenti.
   - La scelta resta in questo browser (chiave tcj-tema) e non cambia quando si apre o si carica la scheda di uno Slayer.
   - Il primo script in <head> la applica subito, prima che la pagina compaia, per non vedere il tema sbagliato per un attimo. */
(function(){
  /* [chiave salvata, nome nel menu] — le chiavi restano quelle di prima, così chi aveva già scelto un tema lo ritrova */
  var TEMI = [["attuale","Attuale"],["dauntless","Cieli Tersi"],["pergamena","Manuale classico"],["mh","Cacciatore"],["osteria","Gastrocomiche"],["reami","Reami Dimenticati"],["arena","Arena"],["truasilia","Truasilia"]];
  function valido(v){ return TEMI.some(function(t){ return t[0] === v; }); }
  function attivo(){ try { return typeof paActive === "function" ? paActive() : null; } catch(e){ return null; } }
  window.temaSito = function(){
    var v = null;   /* il tema è del dispositivo: caricare la scheda di uno Slayer non lo cambia */
    try { v = localStorage.getItem("tcj-tema"); } catch(e){}
    return valido(v) ? v : "attuale";
  };
  /* scarica gli stili del tema solo quando serve (elenco in TCJ_TEMI_CSS, dentro index.html) */
  function caricaCss(v){
    var l = (window.TCJ_TEMI_CSS || {})[v]; if(!l || document.querySelector('link[data-tema-css="' + v + '"]')) return;
    l.forEach(function(u){ var k = document.createElement("link"); k.rel = "stylesheet"; k.href = u; k.setAttribute("data-tema-css", v); document.body.appendChild(k); });
  }
  /* …e il programma dei disegni animati, per i due temi che ne hanno uno (elenco in TCJ_TEMI_JS, dentro index.html) */
  function caricaJs(v){
    var u = (window.TCJ_TEMI_JS || {})[v]; if(!u || document.querySelector('script[src="' + u + '"]')) return;
    var k = document.createElement("script"); k.src = u; document.body.appendChild(k);
  }
  /* temaApplica() e paTheme() si chiamano a vicenda (il tema cambia i colori, i colori controllano il tema):
     «inCorso» fa sì che ognuna chiami l'altra una volta sola. Senza, giravano a vuoto migliaia di volte (dic 2026). */
  var inCorso = false;
  window.temaApplica = function(){
    var v = temaSito(), h = document.documentElement;
    /* versione leggera (telefono): il tema scelto resta, fermo; gli effetti pesanti li spengono css/38-temi-telefono.css e css/39-leggero.css */
    caricaCss(v); caricaJs(v);
    if(v === "attuale") h.removeAttribute("data-tema"); else h.setAttribute("data-tema", v);
    /* colori ed effetti laterali dipendono dal tema (Truasilia non li usa): js/area-giocatori.js */
    if(inCorso) return;
    inCorso = true;
    try { if(typeof paTheme === "function") paTheme(); } catch(e){} finally { inCorso = false; }
  };
  window.temaSet = function(v){
    if(!valido(v)) return;
    try { localStorage.setItem("tcj-tema", v); } catch(e){}
    temaApplica();
    try { if(typeof slRender === "function") slRender(); } catch(e){}
  };
  /* riga del menu (la inserisce slRender in js/area-giocatori.js) */
  window.temaRiga = function(){
    var v = temaSito();
    return '<div class="sl-row sl-mq"><div><span>Tema del sito</span><small>Cambia l\'aspetto di tutto il sito</small></div>' +
      '<select class="sl-mqsel" aria-label="Tema del sito" onchange="temaSet(this.value)">' +
      TEMI.map(function(t){ return '<option value="' + t[0] + '"' + (t[0] === v ? ' selected' : '') + '>' + t[1] + '</option>'; }).join("") + '</select></div>';
  };
  /* quando cambia il personaggio attivo (o il suo pacchetto arriva da online) il tema lo segue */
  if(typeof window.paTheme === "function"){
    var orig = window.paTheme;
    window.paTheme = function(){
      var r = orig.apply(this, arguments);
      if(inCorso) return r;
      inCorso = true;
      try { temaApplica(); } catch(e){} finally { inCorso = false; }
      return r;
    };
  }
  window.addEventListener("storage", function(e){ if(!e.key || e.key === "tcj-tema" || e.key.indexOf("tcj_bg_") === 0) temaApplica(); });
  temaApplica();
})();
