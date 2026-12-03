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
    { id: "2026-10-nave-interattiva", i: "⛵", t: "Nave interattiva", p: [
      "Adesso potete entrare in ogni stanza della <b>Careless</b>. Nella sezione <b>Nave</b> toccate una stanza sulla mappa: a sinistra la vedete dall'alto, a destra trovate cosa ci potete fare.",
      "Per spostarvi c'è l'<b>elenco di tutte le stanze</b>, nella colonna di sinistra (sul telefono in una fila sopra il disegno): toccatene una e ci siete. Oppure muovetevi «a piedi» con i pulsanti sopra <b>porte</b>, <b>scale</b> e <b>ascensore</b> del disegno. La piccola nave in alto vi mostra dove siete.",
      "La <b>Stiva Primaria</b> è pronta per preparare le missioni: dentro c'è la stiva comune del gruppo (strumenti, parti di mostro, oggetti vari e dispensa), e i magazzini dei viveri si riempiono man mano che caricate la dispensa. C'è posto per <b>60 giorni</b> di viveri: per portarne di più allestite una <b>Stiva aggiuntiva</b> nella <b>Stiva Modulare</b> (piccola +10, media +20, grande +40). A stiva piena il + si ferma.",
      "Nella <b>Stiva Modulare</b> allestite gli spazi come vi servono, e nella <b>Sala Mappe</b> toccate il globo sul tavolo per aprire la Mappa del Mondo.",
      "<small>Per cambiare la stiva serve il salvataggio online collegato nella vostra Area dello Slayer.</small>"
    ]},
    { id: "2026-10-nuclei", i: "🔮", t: "Nuclei d'attacco e di difesa", p: [
      "Nell'Area dello Slayer è cambiato l'<b>Equipaggiamento</b>. C'è uno slot fisso con i <b>5 tonici di Salute</b>, gratis a ogni spedizione, e poi <b>3 slot</b>: in ognuno 5 tonici oppure 2 piloni, di un solo tipo. Toccate <b>«Equipaggia»</b>, scegliete l'oggetto e da dove arriva: <b>Dalla stiva</b> lo prende dalla nave (e lì ne resta uno in meno), <b>Negozio</b> lo aggiunge senza toccare la stiva.",
      "Nella scheda restano il <b>Nucleo d'attacco</b> e il <b>Nucleo di difesa</b> che avete montati. Sotto gli slot, in più, ci sono i <b>nuclei di ricambio</b>: potete portarne fino a <b>3</b>, d'attacco o di difesa, di qualsiasi elemento.",
      "I ricambi sono usa e getta: quando ne montate uno, il nucleo che avevate prima si consuma e sparisce. Il sito ve lo chiede prima di farlo. «Riponi» rimette nella stiva quello che non usate.",
      "Prima di partire scegliete bene quali elementi portarvi: contro il Behemoth sbagliato, un nucleo di ricambio può fare la differenza.",
      "<small>Quello che avevate scritto a mano nelle vecchie righe dell'Equipaggiamento lo ritrovate in fondo, sotto «Scritto a mano prima del cambio».</small>"
    ]},
    { id: "2026-11-zaino-nuclei", i: "⇄", t: "Nuclei nello zaino e «Scambia»", p: [
      "I nuclei di ricambio non stanno più nell'<b>Equipaggiamento</b>. Adesso, nella vostra Area dello Slayer, sotto il <b>Nucleo d'attacco</b> e il <b>Nucleo di difesa</b> c'è il pulsante <b>«⇄ Scambia»</b>.",
      "Toccandolo vedete in alto i due nuclei <b>equipaggiati</b>, con il loro effetto, e sotto il vostro <b>zaino</b>: <b>6 nuclei</b> di qualsiasi elemento, oltre ai due montati. Sul pulsante vedete sempre quanti ne avete dietro.",
      "Nello zaino un nucleo non è né d'attacco né di difesa. Quando toccate <b>«Monta»</b>, il sito vi chiede se montarlo <b>in attacco</b> o <b>in difesa</b> e vi spiega cosa farebbe in ognuno dei due casi. Il nucleo montato non si toglie più, e quello che avevate prima si consuma e sparisce.",
      "Anche nella <b>stiva</b> della nave i nuclei sono ora su un solo ripiano, <b>Nuclei elementali</b>: quelli che c'erano si sono sommati. Finché siete sulla nave, «Riponi» rimette nella stiva un nucleo dello zaino.",
      "Per riconoscerli al volo, sul nucleo d'attacco montato c'è una <b>spada</b> in trasparenza e su quello di difesa uno <b>scudo</b>.",
      "<small>I ricambi che avevate già li ritrovate nello zaino.</small>"
    ]},
    { id: "2026-11-stiva-50", i: "🧪", t: "Stiva: massimo 50 per tipo", p: [
      "Nella <b>stiva</b> della nave adesso c'è posto per al massimo <b>50 pezzi di ogni tonico e di ogni pilone</b>: accanto a ogni numero vedete «/50».",
      "Quando un tipo arriva a 50 il <b>+</b> si ferma, e non si può più riporre in stiva quell'oggetto finché non ne usate qualcuno. I nuclei elementali e i viveri seguono le loro regole di sempre."
    ]},
    { id: "2026-11-cornici", i: "🖼", t: "Cornici del ritratto", p: [
      "Nell'<b>Area dello Slayer</b> la cornice del vostro ritratto è cambiata: adesso è disegnata come un vero oggetto, fatto con i materiali del vostro <b>continente d'origine</b>.",
      "Glaciale: argento brinato con schegge di ghiaccio e ghiaccioli. Ardente: ferro battuto con crepe di brace e fiamme. Folgorante: ottone con rivetti e fulmini. Terrestre: legno intagliato con rampicanti e fiori. Radiante: madreperla e oro con raggi di luce. Oscuro: ossidiana con rune e spine. Ramsgate: bronzo con la cima da nave, la rosa dei venti e l'ancora.",
      "La cornice segue il continente che avete scelto nella scheda: se lo cambiate, cambia anche lei."
    ]},
    { id: "2026-11-dispensa-nuclei", i: "🍞", t: "Dispensa e nuclei nella stiva", p: [
      "Nella <b>stiva</b> la <b>Dispensa</b> adesso sta in cima agli Strumenti, prima dei tonici base, con il suo − e + come tutto il resto. Accanto al numero vedete quanti giorni di viveri ci stanno: <b>/60</b>, di più se avete allestito una Stiva aggiuntiva. Quando è piena il + si ferma.",
      "I <b>nuclei elementali</b> hanno un massimo di <b>20 per elemento</b>: accanto a ogni numero vedete «/20». Ora sono disposti su tre righe da due, così si vedono tutti senza scorrere di lato.",
      "In tutto il sito le <b>barre per scorrere</b> sono più spesse e sempre visibili, anche quelle in basso dei riquadri piccoli."
    ]},
    { id: "2026-11-modulare", i: "▭", t: "Navigazione a moduli", p: [
      "Adesso potete scegliere come muovervi nel sito. Aprite il menu <b>⚔ Slayer</b> in alto a destra e, nel riquadro <b>Aspetto del sito</b>, alla voce <b>Navigazione</b> scegliete tra <b>«↕ A scorrimento»</b>, com'è sempre stato, e <b>«▭ A moduli»</b>.",
      "<b>A moduli</b> vedete <b>una sezione alla volta</b>: toccando i pulsanti in alto si passa all'altra con una breve animazione, come una diapositiva. Se una sezione è lunga si scorre, ma finisce lì, senza sconfinare nella successiva.",
      "In fondo a ogni sezione trovate i pulsanti <b>◀ precedente</b> e <b>successiva ▶</b>. Ricaricando la pagina restate sulla sezione in cui eravate.",
      "<small>La scelta vale solo per il dispositivo su cui la fate: potete tenere lo scorrimento sul telefono e i moduli sul computer, o il contrario.</small>"
    ]},
    { id: "2026-11-messaggi", i: "✉", t: "Messaggi privati con il Master", p: [
      "Sul lato destro dello schermo adesso c'è la linguetta <b>✉ Messaggi</b>: apre una chat <b>solo tra voi e il Master</b>. Gli altri giocatori non la vedono e non possono leggerla.",
      "Potete scrivere al Master quando volete, anche durante la sessione, e mandargli un'<b>immagine</b> con il pulsante 🖼. Quando arriva un messaggio nuovo, sulla linguetta compare un <b>pallino</b> con il numero dei messaggi da leggere.",
      "A volte il Master potrebbe mostrarvi qualcosa <b>in grande sullo schermo</b>, come un'immagine o un messaggio: lo chiudete quando volete e resta comunque nella chat.",
      "<small>La linguetta compare quando avete aperto la vostra Area dello Slayer e collegato il salvataggio online, lo stesso che serve per la stiva. I messaggi arrivano dopo qualche secondo, non all'istante.</small>"
    ]}
    ,{ id: "2026-11-mod-arma", i: "⚔", t: "Il modificatore dell'arma", p: [
      "Nella vostra Area dello Slayer, accanto a <b>Destrezza</b> e <b>Costituzione</b>, adesso compare quanto la vostra arma principale alza o abbassa il modificatore, come scritto nel Manuale.",
      "<b>Armi pesanti</b> (martello, ascia): -1 DES, +2 COST. <b>Armi leggere</b> (pugni aetherici, lame a catena): +2 DES, -1 COST. <b>Armi bilanciate</b> (spada, lancia): +1 DES, +1 COST.",
      "Il numero si aggiorna da solo quando scegliete la categoria dell'arma principale: verde se aumenta, rosso se diminuisce."
    ]}
    ,{ id: "2026-11-ritratti", i: "🎨", t: "Nuovi ritratti", p: [
      "Per avvicinarsi di più allo <b>stile originale di Dauntless</b>, i disegni dei personaggi che avete incontrato sono stati <b>rifatti</b>: adesso seguono lo stesso stile del videogioco.",
      "Li trovate nella sezione <b>Incontri</b>."
    ]}
    ,{ id: "2026-11-chat-gruppo", i: "👥", t: "Chat di gruppo", p: [
      "Nella linguetta <b>✉ Messaggi</b>, sul lato destro, adesso ci sono due chat: <b>🔒 Con il Master</b>, la vostra chat privata come prima, e <b>👥 Gruppo</b>, dove scrivete tutti insieme, Master compreso.",
      "Con <b>☑ Seleziona</b> potete scegliere i vostri messaggi ed eliminarli con <b>🗑 Elimina</b>: spariscono per tutti."
    ]}
    ,{ id: "2026-11-nuovo-manuale-regole", i: "📖", t: "Il nuovo Manuale dello Slayer (prova)", p: [
      "Nella sezione <b>Manuale dello Slayer</b> trovate il pulsante <b>«📖 Nuovo Manuale · versione di prova»</b>: è il manuale riscritto da capo, impaginato come un vero libro, con <b>112 pagine</b> divise in cinque Parti, esempi al tavolo, appendici e la scheda dello Slayer da stampare.",
      "Da adesso <b>al tavolo valgono le regole del nuovo manuale</b>. Resta «in prova» solo per sistemare la forma: qualche frase, qualche refuso e i nomi nuovi di alcune cose.",
      "<small>Il file è pesante (circa 46 MB): sul telefono può metterci un po' ad aprirsi.</small>"
    ]}
    ,{ id: "2026-11-traduttore-per-tutti", i: "🗝", t: "Il Traduttore delle lingue", p: [
      "Nel menu in alto, accanto a «Cerca», c'è un nuovo pulsante: <b>«🗝 Traduttore»</b> (lo trovate anche nella vostra <b>Area dello Slayer</b>). Dentro ci sono le lingue scritte delle isole, aperte a tutti: è sapere che si trova in qualsiasi biblioteca.",
      "Per ogni lingua potete <b>scrivere</b> un testo e vederlo nei suoi simboli, <b>leggere</b> un messaggio cliccando i simboli uno alla volta, e guardare l'<b>alfabeto</b> completo, con il foglio da scaricare in PDF.",
      "E i messaggi in chat scritti in una lingua che conoscete li leggete <b>già in chiaro</b>, senza bisogno di tradurli."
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
