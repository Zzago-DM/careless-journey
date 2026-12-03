/* Schermate iniziali: le novità del sito e la scelta del dispositivo.

   1. NOVITÀ — non si aprono più da sole: finita l'animazione d'apertura compare per 15 secondi, sul lato destro,
      il riquadro «Ci sono novità». Toccandolo si aprono una alla volta («Novità · 1 di 6», «Ho capito →», «← Indietro»);
      con la ✕ si ignorano. Ogni novità letta o ignorata non torna più su quel dispositivo (tcj-novita-viste);
      se il riquadro sparisce da solo, ricompare alla prossima apertura.
      Per annunciarne una nuova basta aggiungerla in fondo all'elenco NOVITA con un id mai usato.
      ATTENZIONE: qui va solo ciò che i giocatori possono sapere. Mai Zona Master, segreti, lore nascosta
      o sorprese (per esempio le animazioni di sblocco delle zone).
   2. DISPOSITIVO — «Telefono · versione leggera» oppure «Computer · versione completa», chiesto una volta sola
      per dispositivo (chiave tcj-dispositivo), con già segnata quella adatta. Si cambia quando si vuole dal menu
      ⚔ Slayer → «Dispositivo».
   La scelta del dispositivo compare prima di tutto il resto: l'animazione d'apertura (js/intro.js) aspetta che sia chiusa.
   Nella versione leggera l'animazione d'apertura non c'è proprio. */
(function(){
  var NOVITA = [
    /* le novità precedenti sono state tolte il 3/12/2026 (copia in cronologia git) */
    { id: "2026-12-animazione", i: "🌍", t: "Nuova animazione iniziale", p: [
      "L'animazione d'apertura del sito è cambiata. Godetevela!"
    ]},
    { id: "2026-12-lingue", i: "ᚠ", t: "Il traduttore e le lingue", p: [
      "Ogni continente e ogni gruppo di Slayer ha la sua <b>lingua</b>, con il suo alfabeto.",
      "Il <b>Traduttore delle lingue</b> lo trovate nel menu in alto e nella vostra Area dello Slayer: scrivete una frase e la vedete nella lingua scelta, oppure decifrate una scritta. Potete anche salvarla come immagine.",
      "Le lingue che il vostro personaggio conosce le leggete già tradotte, sotto i simboli."
    ]},
    { id: "2026-12-chat-gruppo", i: "💬", t: "Chat di gruppo espansa", p: [
      "Nei <b>Messaggi</b>, oltre alla chat con il Master, c'è la <b>chat di gruppo</b> con tutti.",
      "Potete selezionare ed eliminare i vostri messaggi, e scrivere nelle lingue del mondo. L'italiano lì si chiama <b>Lingua comune</b>."
    ]},
    { id: "2026-12-bot", i: "🤖", t: "Nuovo bot sul gruppo Telegram", p: [
      "Sul gruppo Telegram c'è il bot della Careless, <b>@CarelessJourneyBot</b>, sempre acceso.",
      "Tira i dadi come il vecchio bot, calcola i danni degli attacchi con i pulsanti e vi dice parti, guadagni e monete del gruppo. Scrivete <b>/help</b> per vedere tutti i comandi."
    ]},
    { id: "2026-12-manuale", i: "📖", t: "Nuovo Manuale dello Slayer", p: [
      "È uscito il <b>nuovo Manuale dello Slayer</b>, con alcune regole aggiornate e alcune correzioni. Al tavolo valgono le sue regole.",
      "Lo aprite dal pulsante nella pagina iniziale o nella sezione Manuale."
    ]}
  ];

  var KV = "tcj-novita-viste", KD = "tcj-dispositivo";
  var L = null; try { L = window.localStorage; L.setItem("tcj-prova", "1"); L.removeItem("tcj-prova"); } catch(e){ L = null; }
  function leggi(k){ try { return L ? L.getItem(k) : null; } catch(e){ return null; } }
  function scrivi(k, v){ try { if(L) L.setItem(k, v); } catch(e){} }
  function viste(){ try { var a = JSON.parse(leggi(KV) || "[]"); return Array.isArray(a) ? a : []; } catch(e){ return []; } }
  function segna(id){ var a = viste(); if(a.indexOf(id) < 0){ a.push(id); scrivi(KV, JSON.stringify(a)); } }

  var leggero = !!window.TCJ_LEGGERO, tel = !!window.TCJ_TEL;
  window.tcjDispositivo = function(){ var d = leggi(KD); return d === "telefono" || d === "computer" ? d : (tel ? "telefono" : "computer"); };
  /* salva la scelta; se cambia versione la pagina si ricarica (stesso punto della pagina) */
  window.tcjDispositivoSet = function(v){
    if(v !== "telefono" && v !== "computer") return;
    scrivi(KD, v);
    if((v === "telefono") !== leggero){ try { sessionStorage.setItem("tcj-scroll", String(window.scrollY || 0)); sessionStorage.setItem("tcj-no-intro", "1"); } catch(e){} location.reload(); return true; }
    return false;
  };
  /* riga del menu ⚔ Slayer (la inserisce slRender in js/area-giocatori.js) */
  window.tcjDispositivoRiga = function(){
    var v = tcjDispositivo();
    return '<div class="sl-row sl-mq"><div><span>Dispositivo</span><small>' + (leggero ? "Versione leggera, senza animazioni né effetti" : "Versione completa, con animazioni, temi ed effetti") + '</small></div>' +
      '<select class="sl-mqsel" aria-label="Dispositivo" onchange="tcjDispositivoSet(this.value)">' +
      '<option value="telefono"' + (v === "telefono" ? " selected" : "") + '>📱 Telefono</option>' +
      '<option value="computer"' + (v === "computer" ? " selected" : "") + '>💻 Computer</option></select></div>';
  };
  /* dopo il ricaricamento per il cambio di versione torno dove si era */
  try { var y = sessionStorage.getItem("tcj-scroll"); if(y !== null){ sessionStorage.removeItem("tcj-scroll"); window.addEventListener("load", function(){ setTimeout(function(){ window.scrollTo(0, parseInt(y, 10) || 0); }, 50); }); } } catch(e){}

  /* nella versione leggera niente animazione d'apertura (e nemmeno dopo un cambio di versione dal menu) */
  var noIntro = false; try { noIntro = sessionStorage.getItem("tcj-no-intro") === "1"; sessionStorage.removeItem("tcj-no-intro"); } catch(e){}
  if(leggero || noIntro){ var it = document.getElementById("intro"); if(it) it.remove(); }
  /* …e i disegni SVG animati (bagliori sulla mappa, nuvole, rotta della nave) restano fermi:
     fermo il loro orologio appena compaiono, anche quelli aggiunti dopo (l'isola del Maelstrom non è SVG animato, resta com'è) */
  if(leggero){
    var ferma = function(r){
      if(!r || !r.querySelectorAll) return;
      var s = r.tagName && r.tagName.toLowerCase() === "svg" ? [r] : [];
      Array.prototype.push.apply(s, r.querySelectorAll("svg"));
      s.forEach(function(x){ if(!x.ownerSVGElement && x.pauseAnimations && x.querySelector("animate,animateTransform,animateMotion,set")){ try { x.pauseAnimations(); } catch(e){} } });
    };
    var tutti = function(){ ferma(document.body); };
    document.addEventListener("DOMContentLoaded", tutti); window.addEventListener("load", tutti);
    try {
      new MutationObserver(function(ls){
        ls.forEach(function(m){ for(var i = 0; i < m.addedNodes.length; i++){ var n = m.addedNodes[i]; if(n.nodeType !== 1) continue;
          var t = n.tagName.toLowerCase();
          if(/^(animate|animatetransform|animatemotion|set)$/.test(t) || n.ownerSVGElement) ferma(n.ownerSVGElement ? (function(x){ while(x.ownerSVGElement) x = x.ownerSVGElement; return x; })(n) : n);
          else if(t === "svg" || n.querySelector("svg")) ferma(n); } });
      }).observe(document.documentElement, { childList: true, subtree: true });
    } catch(e){}
  }

  /* ---------- schermate ---------- */
  var attese = [], finito = false;
  window.tcjPrimaIntro = function(cb){ if(finito) cb(); else attese.push(cb); };
  function fine(){ if(finito) return; finito = true; var a = attese; attese = []; a.forEach(function(cb){ try { cb(); } catch(e){} }); }

  var gia = viste(), daMostrare = L ? NOVITA.filter(function(n){ return gia.indexOf(n.id) < 0; }) : [];
  var chiediDisp = !!L && !leggi(KD);
  var ov = null, prima = "", pos = 0, totale = daMostrare.length, scelta = tcjDispositivo(), modo = "";
  function $(id){ return document.getElementById(id); }
  function apri(m){
    modo = m; pos = 0;
    ov = document.createElement("div");
    ov.id = "nov-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-labelledby", "nov-tit");
    ov.innerHTML = '<div class="nov-box"><div class="nov-cap" id="nov-cap"></div><div class="nov-corpo" id="nov-corpo"></div><div class="nov-pie" id="nov-pie"></div></div>';
    document.body.appendChild(ov);
    prima = document.body.style.overflow; document.body.style.overflow = "hidden";
    ov.addEventListener("click", clic);
    ov.addEventListener("keydown", function(e){ if(e.key === "Escape"){ e.preventDefault(); if(modo === "novita") chiudi(); } });
    if(modo === "novita") mostraNovita(); else mostraDisp();
  }

  function mostraNovita(){
    var n = daMostrare[pos];
    $("nov-cap").innerHTML = '<span>Novità · ' + (pos + 1) + ' di ' + totale + '</span>' + (totale > 1 ? '<span class="nov-pt">' + daMostrare.map(function(_, j){ return '<i' + (j === pos ? ' class="on"' : '') + '></i>'; }).join("") + '</span>' : '');
    $("nov-corpo").innerHTML = '<div class="nov-ic" aria-hidden="true">' + n.i + '</div><h2 class="nov-t" id="nov-tit">' + n.t + '</h2>' + n.p.map(function(x){ return '<p>' + x + '</p>'; }).join("");
    $("nov-pie").innerHTML = (pos > 0 ? '<button type="button" class="nov-b nov-ind" data-a="ind">← Indietro</button>' : '<button type="button" class="nov-b nov-ind" data-a="chiudi">Chiudi</button>') +
      '<button type="button" class="nov-b nov-ok" data-a="ok">' + (pos < totale - 1 ? 'Ho capito →' : 'Ho capito ✓') + '</button>';
    $("nov-corpo").scrollTop = 0; fuoco();
  }
  function mostraDisp(){
    function opz(v, ic, nm, ds){
      return '<button type="button" class="nov-op' + (scelta === v ? ' on' : '') + '" data-v="' + v + '" aria-pressed="' + (scelta === v) + '">' +
        '<span class="nov-opi" aria-hidden="true">' + ic + '</span><span class="nov-opt"><b>' + nm + '</b><small>' + ds + '</small>' +
        ((v === "telefono") === tel ? '<em>Consigliata per questo dispositivo</em>' : '') + '</span></button>';
    }
    $("nov-cap").innerHTML = "<span>Un'ultima cosa</span>";
    $("nov-corpo").innerHTML = '<h2 class="nov-t" id="nov-tit">Da dove aprite il sito?</h2><p>Scegliete la versione da usare su questo dispositivo.</p>' +
      '<div class="nov-ops">' +
      opz("telefono", "📱", "Telefono — versione leggera", "Senza animazioni, temi, effetti e suoni: più veloce. Tutti i contenuti restano.") +
      opz("computer", "💻", "Computer — versione completa", "Con l'animazione d'apertura, i temi del sito, gli effetti e i suoni.") +
      '</div><p><small>Potete cambiarla quando volete dal menu ⚔ Slayer → «Dispositivo».</small></p>';
    $("nov-pie").innerHTML = '<span></span>' +
      '<button type="button" class="nov-b nov-ok" data-a="entra">Entra →</button>';
    $("nov-corpo").scrollTop = 0; fuoco();
  }
  function fuoco(){ setTimeout(function(){ var b = ov.querySelector(".nov-ok"); if(b) try { b.focus({ preventScroll: true }); } catch(e){ b.focus(); } }, 30); }
  function chiudi(){
    if(!ov) return;
    ov.remove(); ov = null; document.body.style.overflow = prima;
    if(modo === "disp") fine();
  }
  function avanti(){
    if(modo === "novita"){
      segna(daMostrare[pos].id); pos++;
      if(pos < totale) mostraNovita(); else { chiudi(); daMostrare = []; totale = 0; }
    }
  }
  function clic(e){
    var op = e.target.closest(".nov-op");
    if(op){ scelta = op.getAttribute("data-v"); ov.querySelectorAll(".nov-op").forEach(function(b){ var on = b === op; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }); return; }
    var b = e.target.closest("button[data-a]"); if(!b) return;
    var a = b.getAttribute("data-a");
    if(a === "ok") avanti();
    else if(a === "chiudi") chiudi();
    else if(a === "ind"){ if(pos > 0){ pos--; mostraNovita(); } }
    else if(a === "entra"){ if(tcjDispositivoSet(scelta)) return; chiudi(); }
  }

  /* ---------- l'avviso a lato: «Ci sono novità» ----------
     Niente più schermate all'apertura: finita l'animazione iniziale compare per un po' un riquadro sul lato destro.
     Toccandolo si aprono le novità una alla volta (ognuna, letta, non torna più); la ✕ le ignora tutte (segnate come viste).
     Se il riquadro sparisce da solo senza essere toccato, alla prossima apertura del sito ricompare. */
  var DURATA = 15000;
  function avviso(){
    if(!totale || $("nov-avv")) return;
    var d = document.createElement("div");
    d.id = "nov-avv"; d.setAttribute("role", "status");
    d.innerHTML = '<button type="button" class="nov-avv-apri" aria-label="Apri le novità"><span class="nov-avv-ic" aria-hidden="true">✦</span>' +
      '<span class="nov-avv-tx"><b>Ci sono novità</b><small>' + (totale === 1 ? '1 aggiornamento del sito' : totale + ' aggiornamenti del sito') + ' · tocca per vederle</small></span></button>' +
      '<button type="button" class="nov-avv-x" aria-label="Ignora le novità" title="Ignora">✕</button><i class="nov-avv-t" aria-hidden="true"></i>';
    document.body.appendChild(d);
    var tm = null, t0 = Date.now(), resta = DURATA;
    function via(){ clearTimeout(tm); d.classList.remove("on"); setTimeout(function(){ d.remove(); }, 450); }
    d.querySelector(".nov-avv-apri").addEventListener("click", function(){ via(); apri("novita"); });
    d.querySelector(".nov-avv-x").addEventListener("click", function(){ daMostrare.forEach(function(n){ segna(n.id); }); daMostrare = []; totale = 0; via(); });
    d.addEventListener("mouseenter", function(){ clearTimeout(tm); resta -= Date.now() - t0; d.classList.add("fermo"); });
    d.addEventListener("mouseleave", function(){ d.classList.remove("fermo"); t0 = Date.now(); tm = setTimeout(via, Math.max(1500, resta)); });
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ d.classList.add("on"); }); });
    tm = setTimeout(via, DURATA);
  }
  function dopoIntro(){
    var go = function(){ setTimeout(avviso, 1200); };
    if(!document.getElementById("intro")) return go();
    var iv = setInterval(function(){ if(!document.getElementById("intro")){ clearInterval(iv); go(); } }, 300);
  }
  if(totale){ if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", dopoIntro); else dopoIntro(); }

  /* la scelta del dispositivo resta all'apertura, solo la prima volta */
  if(chiediDisp){ var parti = function(){ apri("disp"); }; if(document.body) parti(); else document.addEventListener("DOMContentLoaded", parti); }
  else fine();
})();
