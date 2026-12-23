/* Zona Master — Plancia di comando (12/12/2026, prima era master-libreria.js: la libreria a scaffali non c'è più).
   - PLANCIA DI COMANDO: i capitoli come riquadri divisi in gruppi, con in cima gli strumenti rapidi (Incontri, Reliquie,
     Mostra su Telegram). Il gruppo e l'icona di un capitolo si ricavano dal suo titolo (elenco GRUPPI qui sotto);
     quello che non si riconosce va in «Altri capitoli». Toccando un riquadro si apre solo quel capitolo, con in cima
     la barra «◂ Plancia» e i salti rapidi agli altri capitoli.
   - ◫ DOPPIA SCHERMATA (solo da computer, schermo largo almeno 1000 px): due capitoli affiancati, a sinistra e a destra,
     ognuno con il suo scorrimento e il suo menu per cambiare capitolo. Si entra dal pulsante della plancia o da «◫ Affianca»
     dentro un capitolo aperto; «✕ Chiudi la doppia schermata» riporta alla plancia. Il dispositivo se la ricorda.
   - ⏱ TURNI: la barra dei turni del Gruppo (numero del turno, chi ha concluso l'azione, Fine turno, Nuovo scontro)
     e l'ordine di iniziativa, fissi in cima alla Zona Master finché la barra è accesa. Funziona anche da telefono.
     Sono gli stessi elementi del quadro del Gruppo (js/gruppo.js), spostati qui: si aggiornano da soli.
   - ⛶ SOLO TURNI (pensato per il telefono): i turni a tutto schermo, con iniziativa e vita del gruppo, e nient'altro.
     Sul dispositivo scelto come «telefono» si apre da solo quando il Master accende lo scontro e si richiude alla fine;
     se lo chiudi a scontro acceso, non si riapre da solo fino allo scontro dopo.
   Qui c'è anche la finestra delle Schede dei Mael: le pagine stanno nel repository privato tcj-master
   (cartella mael/) e si scaricano con il token del Master, come il resto della Zona. */
(function(){
  var ms = document.getElementById("ms");
  if(!ms) return;
  var secs = [].slice.call(ms.querySelectorAll(".msec"));
  if(!secs.length) return;
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function suono(n){ try{ sfxPlay(n); }catch(_){} }
  function esc(t){ return String(t).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function salva(k, v){ try { localStorage.setItem(k, v); } catch(_){} }
  function leggi(k){ try { return localStorage.getItem(k); } catch(_){ return null; } }
  try { localStorage.removeItem("tcj-zm-vista"); } catch(_){}   /* scelta della vecchia vista a libreria: non serve più */
  var ROMANI = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII","XIV","XV","XVI","XVII","XVIII","XIX","XX","XXI","XXII","XXIII","XXIV"];
  ms.classList.add("zm-on");

  /* i capitoli: titolo principale, seconda parte (dopo «—») e sottotitolo */
  var cap = secs.map(function(sec, i){
    var tit = sec.querySelector(".msect"), sub = sec.querySelector(".msecsub");
    var t = (tit ? tit.textContent : "Capitolo").trim(), parti = t.split(/\s+[—–]\s+/);
    return { i: i, sec: sec, t: t, princ: parti[0], sec2: parti.slice(1).join(" — "), sub: sub ? sub.textContent.trim() : "" };
  });

  /* ---------- la plancia di comando ---------- */
  function nn(t){ return String(t || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase(); }
  var GRUPPI = [
    { id: "rapidi", t: "⚡ Strumenti rapidi", regole: [[/incontr/, "👥"], [/reliqui/, "🏺"], [/telegram/, "📤"], [/tradutt/, "🗝"]] },
    { id: "tavolo", t: "🎲 Al tavolo", regole: [[/sessione/, "🎬"], [/aree dei giocatori|giocatori online|in diretta/, "🧾"], [/plancia/, "🐉"], [/stiva/, "📦"], [/omnicell/, "🔓"], [/generatore|statistiche/, "🎲"], [/combatt|iniziativ/, "⚔"]] },
    { id: "mondo", t: "🌍 Mondo e personaggi", regole: [[/\bmael\b/, "🌀"], [/maestr/, "🎓"], [/npc|png|personagg/, "🎭"], [/behemoth|bestiar|mostr/, "🐲"], [/fazion|gilda/, "⚜"], [/mapp|luogh|isol|contin/, "🗺"]] },
    { id: "appunti", t: "📝 Appunti e segreti", regole: [[/note|appunt/, "📝"], [/dossier/, "🗂"], [/segret|nascost|twist|trama|lore|retroscen/, "🔒"], [/timeline|calendar|cronolog/, "📅"]] }
  ];
  /* Questo file è pubblico: i capitoli il cui titolo è già un segreto non si riconoscono da qui, ma dicono da soli dove stanno,
     nel file privato (tcj-master/zona-master.html): data-plancia="gruppo|icona|posto" */
  /* ordine in cui si cercano le regole: i segreti prima del mondo («Segreti dei Personaggi» va tra i segreti) */
  var PRIORITA = ["rapidi", "tavolo", "appunti", "mondo"];
  var per = {}, ordine = [];
  GRUPPI.concat([{ id: "altro", t: "✦ Altri capitoli", regole: [] }]).forEach(function(g){ per[g.id] = { g: g, L: [] }; });
  cap.forEach(function(c){
    var t = nn(c.t + " " + c.sub), dove = "altro", ico = "✦", ord = 99, suo = (c.sec.getAttribute("data-plancia") || "").split("|");
    if(per[suo[0]]){ dove = suo[0]; ico = suo[1] || ico; ord = parseFloat(suo[2]) || 0; }
    else PRIORITA.some(function(id){ var g = GRUPPI.filter(function(x){ return x.id === id; })[0]; return g.regole.some(function(r, k){ if(r[0].test(t)){ dove = g.id; ico = r[1]; ord = k; return true; } }); });
    c.ico = ico; per[dove].L.push({ c: c, ord: ord });
  });
  Object.keys(per).forEach(function(id){ per[id].L.sort(function(a, b){ return a.ord - b.ord || a.c.i - b.c.i; }); });

  function largo(){ return window.innerWidth >= 1000; }
  var plancia = document.createElement("div");
  plancia.className = "pc-box"; plancia.setAttribute("aria-label", "Plancia di comando della Zona Master");
  (function(){
    var h = '<div class="pc-testa"><span class="pc-titolo">Plancia di comando</span><span class="pc-comandi">'
      + '<button type="button" class="pc-vista zm-b-turni" data-zm="turni" aria-pressed="false">⏱ Turni</button>'
      + '<button type="button" class="pc-vista zm-b-doppia" data-zm="doppia">◫ Doppia schermata</button></span></div>';
    Object.keys(per).forEach(function(id){
      var x = per[id]; if(!x.L.length) return;
      h += '<div class="pc-gruppo pc-' + id + '" role="group" aria-label="' + esc(x.g.t.replace(/^\S+\s/, "")) + '"><h3 class="pc-gt">' + x.g.t + '</h3><div class="pc-griglia">' + x.L.map(function(o){
        var c = o.c;
        return '<button type="button" class="pc-tile" data-i="' + c.i + '"><span class="pc-ico" aria-hidden="true">' + c.ico + '</span>'
          + '<span class="pc-txt"><span class="pc-num">' + (ROMANI[c.i] || (c.i + 1)) + (c.sub ? " · " + esc(c.sub) : "") + '</span><b>' + esc(c.princ) + '</b>' + (c.sec2 ? '<small>' + esc(c.sec2) + '</small>' : "")
          + '<span class="pc-stato" data-id="' + esc(c.sec.id || "") + '"></span></span></button>';
      }).join("") + '</div></div>';
    });
    plancia.innerHTML = h;
  })();
  var nav = ms.querySelector(".msnav"), hdr = ms.querySelector(".mshdr"), dopo = nav || hdr;
  if(dopo) dopo.insertAdjacentElement("afterend", plancia); else ms.insertBefore(plancia, secs[0]);

  /* piccole informazioni dal vivo sui riquadri */
  function statoTile(){
    if(plancia.hidden || document.hidden) return;
    [].forEach.call(plancia.querySelectorAll(".pc-stato"), function(el){
      var id = el.getAttribute("data-id"), t = "";
      try {
        if(id === "m-telegram" && window.TCJTG) t = TCJTG.pronto() ? "● Bot collegato" : "○ Bot da collegare";
      } catch(_){}
      if(el.textContent !== t) el.textContent = t;
    });
  }
  setInterval(statoTile, 5000); setTimeout(statoTile, 1500);

  /* ---------- un capitolo alla volta ---------- */
  var torna = document.createElement("div");
  torna.className = "mb-torna";
  /* salti rapidi: tutti i capitoli in fila, si passa dall'uno all'altro senza tornare alla plancia */
  torna.innerHTML = '<button type="button" class="mb-torna-b">◂ Plancia</button>'
    + '<button type="button" class="mb-freccia" data-dir="-1" aria-label="Capitolo precedente">◀</button>'
    + '<div class="mb-salti" role="navigation" aria-label="Vai a un altro capitolo">' + cap.map(function(c){
      return '<button type="button" class="mb-salto" data-i="' + c.i + '" title="' + esc(c.t) + '"><span class="mb-salto-n">' + (ROMANI[c.i] || (c.i + 1)) + '</span>' + esc(c.princ) + '</button>'; }).join("") + '</div>'
    + '<button type="button" class="mb-freccia" data-dir="1" aria-label="Capitolo successivo">▶</button>'
    + '<button type="button" class="mb-affianca" title="Apri un secondo capitolo accanto a questo">◫ Affianca</button>';
  torna.addEventListener("click", function(e){
    if(e.target.closest(".mb-torna-b")){ chiudi(true); return; }
    if(e.target.closest(".mb-affianca")){ if(aperta) doppia(aperta, null); return; }
    var s = e.target.closest(".mb-salto"), f = e.target.closest(".mb-freccia"), i = -1;
    if(s) i = +s.getAttribute("data-i");
    else if(f && aperta){ var n = secs.length; i = (secs.indexOf(aperta) + +f.getAttribute("data-dir") + n) % n; }
    if(i >= 0 && secs[i] && secs[i] !== aperta){ suono("paper"); aperta.classList.remove("zm-vis"); mostra(secs[i]); }
  });
  function segnaSalto(sec){
    var i = secs.indexOf(sec), sel = null;
    [].forEach.call(torna.querySelectorAll(".mb-salto"), function(x){ var on = +x.getAttribute("data-i") === i; x.classList.toggle("on", on); x.setAttribute("aria-current", on ? "true" : "false"); if(on) sel = x; });
    if(sel){ var nv = sel.parentNode; nv.scrollLeft = sel.offsetLeft - (nv.clientWidth - sel.offsetWidth) / 2; }
  }
  function apriSec(sec){ if(sec._open) sec._open(); else sec.classList.add("open"); }

  var aperta = null;
  function mostra(sec){
    if(inDoppia) esciDoppia(false);
    plancia.hidden = true;
    if(aperta && aperta !== sec) aperta.classList.remove("zm-vis");
    secs.forEach(function(s){ s.classList.toggle("zm-vis", s === sec); });
    sec.insertBefore(torna, sec.firstChild); segnaSalto(sec);
    apriSec(sec);
    aperta = sec;
    setTimeout(function(){ window.dispatchEvent(new Event("resize")); }, 60);
    var y = sec.getBoundingClientRect().top + window.scrollY - altezzaCima() - 12;
    window.scrollTo({ top: y, behavior: RM ? "auto" : "smooth" });
    var bt = torna.querySelector(".mb-salto.on") || torna.querySelector("button"); try{ bt.focus({ preventScroll: true }); }catch(_){}
  }
  function chiudi(scorri){
    if(aperta) aperta.classList.remove("zm-vis");
    var era = aperta; aperta = null;
    plancia.hidden = false;
    suono("swish"); statoTile();
    if(scorri){
      var y = plancia.getBoundingClientRect().top + window.scrollY - altezzaCima() - 12;
      window.scrollTo({ top: y, behavior: RM ? "auto" : "smooth" });
    }
    if(era){ var pt = plancia.querySelector('.pc-tile[data-i="' + secs.indexOf(era) + '"]'); if(pt) try{ pt.focus({ preventScroll: true }); }catch(_){} }
  }

  /* ---------- ◫ doppia schermata ---------- */
  var DOPPIA_K = "tcj-zm-doppia", inDoppia = false, posto = new Map();
  var doppio = document.createElement("div");
  doppio.className = "zm-doppio"; doppio.hidden = true;
  function menuCapitoli(){
    var h = '<option value="">Scegli un capitolo…</option>';
    Object.keys(per).forEach(function(id){
      var x = per[id]; if(!x.L.length) return;
      h += '<optgroup label="' + esc(x.g.t.replace(/^\S+\s/, "")) + '">' + x.L.map(function(o){ return '<option value="' + o.c.i + '">' + esc(o.c.ico + " " + o.c.t) + '</option>'; }).join("") + '</optgroup>';
    });
    return h;
  }
  function riquadriScelta(){
    var h = '<div class="zm-scegli"><p>Scegli il capitolo da mettere qui</p>';
    Object.keys(per).forEach(function(id){
      var x = per[id]; if(!x.L.length) return;
      h += '<h4>' + x.g.t + '</h4><div class="zm-scegli-g">' + x.L.map(function(o){ return '<button type="button" data-i="' + o.c.i + '"><span aria-hidden="true">' + o.c.ico + '</span> ' + esc(o.c.princ) + '</button>'; }).join("") + '</div>';
    });
    return h + '</div>';
  }
  doppio.innerHTML = '<div class="zm-d-testa"><span class="zm-d-tit">◫ Doppia schermata</span>'
    /* anche qui, come in cima alla plancia: la barra dei turni e le visioni (js/master-visioni.js) */
    + '<button type="button" class="pc-vista zm-b-turni" data-zm="turni" aria-pressed="false">⏱ Turni</button>'
    + '<button type="button" class="pc-vista zm-d-visione">🌀 Visione</button>'
    + '<button type="button" class="pc-vista zm-d-scambia" title="Scambia sinistra e destra">⇄ Scambia</button>'
    + '<button type="button" class="pc-vista zm-d-esci">✕ Chiudi la doppia schermata</button></div>'
    + '<div class="zm-d-lati">' + ["sx", "dx"].map(function(l){
      return '<div class="zm-lato" data-lato="' + l + '"><div class="zm-lato-bar"><span class="zm-lato-n">' + (l === "sx" ? "◧ Sinistra" : "◨ Destra") + '</span>'
        + '<select class="zm-lato-sel" aria-label="Capitolo a ' + (l === "sx" ? "sinistra" : "destra") + '">' + menuCapitoli() + '</select>'
        + '<button type="button" class="zm-lato-x" title="Togli questo capitolo" aria-label="Togli il capitolo">✕</button></div>'
        + '<div class="zm-corpo"></div></div>';
    }).join("") + '</div>';
  plancia.insertAdjacentElement("afterend", doppio);
  var lati = { sx: doppio.querySelector('[data-lato="sx"]'), dx: doppio.querySelector('[data-lato="dx"]') }, inLato = { sx: null, dx: null };
  function metti(l, sec){
    var altro = l === "sx" ? "dx" : "sx";
    if(sec && inLato[altro] === sec){ metti(altro, inLato[l]); }   /* lo stesso capitolo non può stare da due parti: si scambiano */
    var vecchio = inLato[l];
    if(vecchio && vecchio !== sec && inLato[altro] !== vecchio) rimetti(vecchio);
    inLato[l] = sec || null;
    var corpo = lati[l].querySelector(".zm-corpo"), sel = lati[l].querySelector(".zm-lato-sel");
    corpo.innerHTML = "";
    if(sec){
      if(!posto.has(sec)){ var segno = document.createComment("posto del capitolo"); sec.parentNode.insertBefore(segno, sec); posto.set(sec, segno); }
      corpo.appendChild(sec); sec.classList.add("zm-vis"); apriSec(sec); corpo.scrollTop = 0;
      sel.value = String(secs.indexOf(sec));
    } else { corpo.innerHTML = riquadriScelta(); sel.value = ""; }
    salva(DOPPIA_K, JSON.stringify({ sx: inLato.sx ? secs.indexOf(inLato.sx) : -1, dx: inLato.dx ? secs.indexOf(inLato.dx) : -1 }));
    setTimeout(function(){ window.dispatchEvent(new Event("resize")); }, 60);
  }
  function rimetti(sec){
    var segno = posto.get(sec);
    sec.classList.remove("zm-vis");
    if(segno && segno.parentNode){ segno.parentNode.insertBefore(sec, segno); segno.remove(); }
    posto.delete(sec);
  }
  function doppia(a, b){
    if(!largo()){ suono("swish"); return; }
    if(aperta){ if(torna.parentNode) torna.remove(); aperta.classList.remove("zm-vis"); aperta = null; }
    inDoppia = true; plancia.hidden = true; doppio.hidden = false; ms.classList.add("zm-in-doppia");
    metti("sx", a || null); metti("dx", b || null);
    suono("paper"); misuraCima();
    var y = doppio.getBoundingClientRect().top + window.scrollY - altezzaCima() - 8;
    window.scrollTo({ top: y, behavior: RM ? "auto" : "smooth" });
  }
  function esciDoppia(alla_plancia){
    if(!inDoppia) return;
    ["sx", "dx"].forEach(function(l){ if(inLato[l]) rimetti(inLato[l]); inLato[l] = null; lati[l].querySelector(".zm-corpo").innerHTML = ""; });
    inDoppia = false; doppio.hidden = true; ms.classList.remove("zm-in-doppia");
    try { localStorage.removeItem(DOPPIA_K); } catch(_){}
    if(alla_plancia){ plancia.hidden = false; suono("swish"); statoTile(); window.scrollTo({ top: plancia.getBoundingClientRect().top + window.scrollY - altezzaCima() - 12, behavior: RM ? "auto" : "smooth" }); }
  }
  doppio.addEventListener("change", function(e){
    var s = e.target.closest(".zm-lato-sel"); if(!s) return;
    var l = s.closest(".zm-lato").getAttribute("data-lato");
    metti(l, s.value === "" ? null : secs[+s.value]); suono("paper");
  });
  doppio.addEventListener("click", function(e){
    var x = e.target.closest(".zm-lato-x"), sc = e.target.closest(".zm-scegli-g button");
    if(x){ metti(x.closest(".zm-lato").getAttribute("data-lato"), null); suono("swish"); return; }
    if(sc){ metti(sc.closest(".zm-lato").getAttribute("data-lato"), secs[+sc.getAttribute("data-i")]); suono("paper"); return; }
    if(e.target.closest(".zm-d-visione")){ if(window.tcjMasterVisione) window.tcjMasterVisione(); return; }
    if(e.target.closest(".zm-d-esci")){ esciDoppia(true); return; }
    if(e.target.closest(".zm-d-scambia")){ var a = inLato.sx, b = inLato.dx; inLato.sx = inLato.dx = null; metti("sx", b); metti("dx", a); suono("swish"); }
  });
  /* se lo schermo diventa stretto (finestra rimpicciolita), si torna a un capitolo alla volta */
  window.addEventListener("resize", function(){
    if(inDoppia && !largo()){ var a = inLato.sx || inLato.dx; esciDoppia(false); if(a) mostra(a); else { plancia.hidden = false; } }
    misuraCima();
  });

  /* ---------- ⏱ barra dei turni fissa in cima ---------- */
  var TURNI_K = "tcj-zm-turni", turniOn = false, turniBox = document.createElement("div"), turniPosti = {};
  turniBox.className = "zm-turni"; turniBox.hidden = true; turniBox.setAttribute("aria-label", "Turni e iniziativa");
  turniBox.innerHTML = '<div class="zm-t-testa"><span>⏱ Turni</span><button type="button" class="zm-t-ini" aria-expanded="true">🎯 Iniziativa ▾</button>'
    + '<button type="button" class="zm-t-solo" title="Solo i turni, a tutto schermo">⛶ Solo turni</button>'
    + '<button type="button" class="zm-t-esci">↩ Torna alla Zona</button>'
    + '<button type="button" class="zm-t-x" aria-label="Nascondi la barra dei turni">✕</button></div><div class="zm-t-corpo"></div>';
  plancia.insertAdjacentElement("beforebegin", turniBox);   /* sotto l'intestazione della Zona, sopra la plancia: resta ferma in cima scorrendo */
  var turniCorpo = turniBox.querySelector(".zm-t-corpo");
  function prendi(id){
    var el = document.getElementById(id); if(!el || el.parentNode === turniCorpo) return;
    if(!turniPosti[id]){ var segno = document.createComment("posto di " + id); el.parentNode.insertBefore(segno, el); turniPosti[id] = segno; }
    if(id === "gr-lotta") turniCorpo.insertBefore(el, turniCorpo.firstChild);
    else if(id === "gr-turnbar"){ var lo = document.getElementById("gr-lotta"); if(lo && lo.parentNode === turniCorpo) lo.insertAdjacentElement("afterend", el); else turniCorpo.insertBefore(el, turniCorpo.firstChild); }
    else turniCorpo.appendChild(el);
  }
  function restituisci(id){
    var el = document.getElementById(id), segno = turniPosti[id];
    if(el && segno && segno.parentNode){ segno.parentNode.insertBefore(el, segno); }
    if(segno) segno.remove(); delete turniPosti[id];
  }
  var turniTimer = null;
  function turni(on){
    turniOn = !!on; salva(TURNI_K, on ? "1" : "0");
    turniBox.hidden = !on; ms.classList.toggle("zm-con-turni", !!on);
    [].forEach.call(document.querySelectorAll(".zm-b-turni"), function(b){ b.setAttribute("aria-pressed", on ? "true" : "false"); b.classList.toggle("on", !!on); });
    clearInterval(turniTimer);
    if(on){
      prendi("gr-lotta"); prendi("gr-turnbar"); prendi("gr-ini");
      /* l'iniziativa viene creata dal quadro del Gruppo solo quando serve: la si prende appena compare */
      turniTimer = setInterval(function(){ prendi("gr-lotta"); prendi("gr-turnbar"); prendi("gr-ini"); misuraCima(); }, 1000);
      if(!document.getElementById("gr-turnbar")) turniCorpo.innerHTML = '<div class="zm-t-vuoto">Il quadro del Gruppo non è ancora pronto…</div>';
    } else { restituisci("gr-ini"); restituisci("gr-turnbar"); restituisci("gr-lotta"); }
    misuraCima();
  }
  turniBox.addEventListener("click", function(e){
    if(e.target.closest(".zm-t-x")){ soloTurni(false, true); turni(false); suono("swish"); return; }
    if(e.target.closest(".zm-t-solo")){ soloTurni(true); suono("paper"); return; }
    if(e.target.closest(".zm-t-esci")){ soloTurni(false, true); suono("swish"); return; }
    var bi = e.target.closest(".zm-t-ini");
    if(bi){ var ch = turniBox.classList.toggle("zm-t-ini-chiusa"); bi.setAttribute("aria-expanded", ch ? "false" : "true"); bi.textContent = "🎯 Iniziativa " + (ch ? "▸" : "▾"); salva(TURNI_K + "-ini", ch ? "0" : "1"); misuraCima(); }
  });
  if(leggi(TURNI_K + "-ini") === "0"){ turniBox.classList.add("zm-t-ini-chiusa"); var bi0 = turniBox.querySelector(".zm-t-ini"); bi0.setAttribute("aria-expanded", "false"); bi0.textContent = "🎯 Iniziativa ▸"; }
  ms.addEventListener("click", function(e){
    var b = e.target.closest("[data-zm]"); if(!b) return;
    var a = b.getAttribute("data-zm");
    if(a === "turni"){ turni(!turniOn); suono(turniOn ? "paper" : "swish"); }
    if(a === "doppia") doppia(null, null);
  });
  /* altezza di quello che sta fisso in alto (barra del sito + turni): le barre dei capitoli si fermano sotto */
  function altezzaNav(){ var n = document.querySelector("nav"); if(!n) return 0; var p = getComputedStyle(n).position; return (p === "fixed" || p === "sticky") ? n.getBoundingClientRect().height : 0; }
  function altezzaCima(){ return altezzaNav() + (turniOn ? turniBox.getBoundingClientRect().height : 0); }
  function misuraCima(){
    var nv = altezzaNav();
    ms.style.setProperty("--zm-nav", nv + "px");
    ms.style.setProperty("--mb-top", (nv + (turniOn ? turniBox.getBoundingClientRect().height : 0)) + "px");
  }
  window.tcjZmTurni = turni;

  /* ---------- ⛶ solo turni a tutto schermo (telefono) ---------- */
  var solo = false, nonDaSolo = false;   /* nonDaSolo: chiuso a mano durante questo scontro, non riaprire da solo */
  function telefono(){ try { if(typeof tcjDispositivo === "function") return tcjDispositivo() === "telefono"; } catch(_){} return window.innerWidth < 760; }
  function scontro(){ return document.documentElement.classList.contains("gi-scontro"); }
  function soloTurni(on, aMano){
    if(on === solo){ if(!on && aMano && scontro()) nonDaSolo = true; return; }
    solo = !!on;
    /* a tutto schermo la barra va portata fuori dalla Zona Master, che ha un suo livello sotto la barra del sito */
    if(on){ if(!turniOn) turni(true); prendi("gr-board"); document.body.appendChild(turniBox); }
    else { restituisci("gr-board"); plancia.insertAdjacentElement("beforebegin", turniBox); if(aMano && scontro()) nonDaSolo = true; }
    document.documentElement.classList.toggle("zm-solo-turni", solo);
    misuraCima();
  }
  /* il quadro del Gruppo accende/spegne lo scontro mettendo la classe gi-scontro sulla pagina */
  /* 16/12/2026: prima, fuori dallo scontro, «⛶ Solo turni» si richiudeva all'istante (questo controllo parte a ogni cambio
     di classe della pagina, anche quello fatto da soloTurni stesso). Ora si chiude da solo solo quando uno scontro FINISCE. */
  var eraScontro = false;
  function guardaScontro(){
    var ora = scontro();
    if(ora){ if(!eraScontro && telefono() && !solo && !nonDaSolo) soloTurni(true); }
    else if(eraScontro){ nonDaSolo = false; if(solo) soloTurni(false); }
    eraScontro = ora;
  }
  new MutationObserver(guardaScontro).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  setTimeout(guardaScontro, 1200);
  window.tcjZmSoloTurni = soloTurni;
  if(leggi(TURNI_K) === "1") setTimeout(function(){ turni(true); }, 300);
  misuraCima();

  /* clic su un riquadro della plancia */
  ms.addEventListener("click", function(e){
    var t = e.target.closest(".pc-tile"); if(t){ suono("paper"); mostra(secs[+t.getAttribute("data-i")]); }
  });
  /* i collegamenti interni (#m-…) aprono il capitolo giusto */
  ms.addEventListener("click", function(e){
    var a = e.target.closest('a[href^="#m-"]');
    if(!a) return;
    var sec = document.getElementById(a.getAttribute("href").slice(1));
    if(!sec || secs.indexOf(sec) < 0) return;
    e.preventDefault();
    /* in doppia schermata il collegamento apre il capitolo nell'altra metà */
    if(inDoppia){ var l = a.closest(".zm-lato"); metti(l && l.getAttribute("data-lato") === "sx" ? "dx" : "sx", sec); }
    else mostra(sec);
  });
  /* riapre la doppia schermata com'era l'ultima volta */
  (function(){
    var d = null; try { d = JSON.parse(leggi(DOPPIA_K) || "null"); } catch(_){}
    if(d && largo() && (d.sx >= 0 || d.dx >= 0)) setTimeout(function(){ doppia(secs[d.sx] || null, secs[d.dx] || null); window.scrollTo(0, 0); }, 400);
  })();

  /* ---------- Schede dei Mael ---------- */
  var API = "https://api.github.com/repos/Zzago-DM/tcj-master/contents/mael/";
  var MAEL = [
    { id: "symael", nome: "Symael", c: "#7fe0ff" },
    { id: "raphael", nome: "Raphael", c: "#ff9a4d" },
    { id: "mykael", nome: "Mykael", c: "#f2d84a" },
    { id: "azrael", nome: "Azrael", c: "#b48cff" },
    { id: "estarossa", nome: "Estarossa", c: "#6fe08a" },
    { id: "gabrael", nome: "Gabrael", c: "#f5e6b8" }
  ];
  function token(){ try { return (JSON.parse(localStorage.getItem("tcjgh_master") || "null") || {}).token || ""; } catch(e){ return ""; } }
  function scarica(percorso){
    return fetch(API + percorso, { headers: { "Authorization": "Bearer " + token(), "Accept": "application/vnd.github.raw+json", "X-GitHub-Api-Version": "2022-11-28" }, cache: "no-store" })
      .then(function(r){ if(!r.ok) throw r.status; return r; });
  }
  var pagine = {}, immagini = {};
  function pagina(n){ return pagine[n] || (pagine[n] = scarica(n + ".html").then(function(r){ return r.text(); }).catch(function(e){ delete pagine[n]; throw e; })); }
  function immagine(f){ return immagini[f] || (immagini[f] = scarica("img/" + f).then(function(r){ return r.blob(); }).then(function(b){ return URL.createObjectURL(b); }).catch(function(e){ delete immagini[f]; throw e; })); }
  function errore(e){
    if(e === 401) return "Il token del Master non è valido o è stato revocato.";
    if(e === 403 || e === 404) return "Non trovo le schede nel repository tcj-master (cartella mael/).";
    return "Non riesco a raggiungere GitHub: controlla la connessione e riprova.";
  }

  var ov = null, corpo = null, attuale = null, prima = null;
  function costruisciFinestra(){
    ov = document.createElement("div");
    ov.className = "mv-ov";
    ov.hidden = true;
    ov.setAttribute("role", "dialog");
    ov.setAttribute("aria-modal", "true");
    ov.setAttribute("aria-label", "Schede dei Mael");
    var bar = '<div class="mv-bar">';
    MAEL.forEach(function(m){ bar += '<button type="button" class="mv-tab" data-mv="' + m.id + '" style="--c:' + m.c + '">' + m.nome + '</button>'; });
    bar += '<button type="button" class="mv-zoom" aria-pressed="false" aria-label="Ingrandisci la pagina" title="Ingrandisci la pagina">🔍</button><button type="button" class="mv-x" aria-label="Chiudi le schede">✕</button></div>';
    ov.innerHTML = bar + '<div class="mv-corpo"></div><div class="mv-aiuto" aria-hidden="true">Tocca la pagina per ingrandirla, o gira il telefono</div>';
    corpo = ov.querySelector(".mv-corpo");
    ov.addEventListener("click", function(e){
      var t = e.target.closest("[data-mv]");
      if(t){ carica(t.getAttribute("data-mv")); return; }
      if(e.target.closest(".mv-x")){ chiudiFinestra(); return; }
      if(e.target.closest(".mv-zoom")){ ingrandisci(zoom === 1, null); return; }
      var pg = e.target.closest(".mv-pag"); if(pg && ov.classList.contains("mv-piccola") && !String(window.getSelection())) ingrandisci(zoom === 1, { pag: pg, x: e.clientX, y: e.clientY });
    });
    ov.addEventListener("keydown", function(e){
      if(e.key === "Escape"){ e.preventDefault(); chiudiFinestra(); }
      if(e.key === "ArrowRight" || e.key === "ArrowLeft"){
        if(e.target.closest("input,textarea")) return;
        var i = MAEL.findIndex(function(m){ return m.id === attuale; });
        if(i < 0) return;
        i = (i + (e.key === "ArrowRight" ? 1 : MAEL.length - 1)) % MAEL.length;
        carica(MAEL[i].id);
      }
    });
    document.body.appendChild(ov);
    window.addEventListener("resize", function(){ if(ov && !ov.hidden) scala(); });
  }
  /* 23/12/2026 — da telefono la pagina intera diventa così piccola che non si legge: con 🔍, o toccandola, si ingrandisce quanto basta
     perché una colonna di testo riempia lo schermo, e si scorre con il dito; toccando di nuovo torna intera. zoom: 1 = intera, 2 = grande */
  var zoom = 1, GRANDE = .92;
  function scala(){
    var W = corpo.clientWidth - 32, due = W >= 1700;
    var s = Math.min(1, due ? (W - 20) / 1680 : W / 840), piccola = s < .85;
    if(!piccola) zoom = 1; else if(zoom > 1) s = Math.max(s, GRANDE);
    ov.classList.toggle("mv-piccola", piccola); ov.classList.toggle("mv-grande", zoom > 1);
    var bz = ov.querySelector(".mv-zoom"), nome = zoom > 1 ? "Torna alla pagina intera" : "Ingrandisci la pagina";
    bz.setAttribute("aria-pressed", zoom > 1 ? "true" : "false"); bz.setAttribute("aria-label", nome); bz.title = nome;
    corpo.querySelectorAll(".mv-pag").forEach(function(p){
      p.style.width = Math.floor(840 * s) + "px";
      p.style.height = Math.floor(1188 * s) + "px";
      p.firstChild.style.transform = "scale(" + s + ")";
    });
  }
  /* in altezza il punto toccato resta sotto il dito; in larghezza ci si ferma sulla metà toccata (misure della pagina: 840, testo da 62 a 778).
     Con il pulsante: la prima pagina che si vede, dalla parte del testo (a destra nella prima, a sinistra nella seconda) */
  function ingrandisci(on, qui){
    var b = corpo.getBoundingClientRect(), pagine = [].slice.call(corpo.querySelectorAll(".mv-pag"));
    if(!qui){ var pp = pagine.filter(function(p){ return p.getBoundingClientRect().bottom > b.top + 60; })[0]; if(!pp) return; var r0 = pp.getBoundingClientRect(); qui = { pag: pp, x: pagine.indexOf(pp) === 0 ? r0.right : r0.left, y: Math.max(r0.top, b.top + 8) }; }
    var r = qui.pag.getBoundingClientRect(), fx = (qui.x - r.left) / r.width, fy = (qui.y - r.top) / r.height;
    zoom = on ? 2 : 1; ov.classList.add("mv-toccata"); scala();
    var d = qui.pag.getBoundingClientRect(), k = d.width / 840;
    corpo.scrollTop += d.top + fy * d.height - qui.y;
    if(on) corpo.scrollLeft += fx > .5 ? d.left + 778 * k - b.right : d.left + 62 * k - b.left;
    suono(on ? "paper" : "swish");
  }
  function carica(id){
    var m = MAEL.filter(function(x){ return x.id === id; })[0];
    if(!m) return;
    attuale = id; zoom = 1;
    ov.querySelectorAll(".mv-tab").forEach(function(t){ t.setAttribute("aria-current", t.getAttribute("data-mv") === id ? "true" : "false"); });
    corpo.innerHTML = '<div class="mv-stato">Apro le schede di ' + m.nome + '…</div>';
    corpo.scrollTop = 0;
    Promise.all([pagina(id + "-1"), pagina(id + "-2")]).then(function(html){
      if(attuale !== id) return;
      corpo.innerHTML = "";
      html.forEach(function(h, k){
        var p = document.createElement("div");
        p.className = "mv-pag";
        p.setAttribute("aria-label", m.nome + ", pagina " + (k + 1));
        var sc = document.createElement("div");
        sc.className = "mv-scala";
        sc.innerHTML = h;
        p.appendChild(sc);
        corpo.appendChild(p);
      });
      corpo.querySelectorAll("img[src^='img/']").forEach(function(img){
        var f = img.getAttribute("src").slice(4);
        img.removeAttribute("src");
        immagine(f).then(function(u){ img.src = u; }).catch(function(){});
      });
      scala();
    }).catch(function(e){
      if(attuale !== id) return;
      corpo.innerHTML = '<div class="mv-stato"></div>';
      corpo.firstChild.textContent = errore(e);
    });
  }
  function apriFinestra(id){
    if(!ov) costruisciFinestra();
    prima = document.activeElement;
    ov.hidden = false; ov.classList.remove("mv-toccata"); document.documentElement.classList.add("mv-aperta");
    document.documentElement.style.overflow = "hidden";
    suono("paper");
    carica(id || attuale || MAEL[0].id);
    var t = ov.querySelector('[data-mv="' + attuale + '"]');
    try{ (t || ov.querySelector(".mv-x")).focus(); }catch(_){}
  }
  function chiudiFinestra(){
    ov.hidden = true; document.documentElement.classList.remove("mv-aperta");
    document.documentElement.style.overflow = "";
    suono("swish");
    if(prima) try{ prima.focus({ preventScroll: true }); }catch(_){}
  }
  window.tcjSchedeMael = apriFinestra;
  ms.addEventListener("click", function(e){
    var b = e.target.closest("[data-mael]");
    if(b) apriFinestra(b.getAttribute("data-mael"));
  });
})();
