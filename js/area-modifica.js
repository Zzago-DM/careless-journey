/* ✎ Modifica area — ogni player sistema a modo suo i riquadri della propria Area dello Slayer.

   Il tasto «✎ Modifica area» apre una schermata a widget, come la home di un telefono:
   - i widget si trascinano per cambiare l'ordine (col mouse da tutto il widget, col dito dalla maniglia ⠿);
   - la maniglia ⤡ nell'angolo li allarga/stringe (mezza riga ↔ riga intera) e li allunga/accorcia
     (Intera → Media → Compatta → Chiusa); toccando un widget si apre lo stesso menu a pulsanti;
   - «Conferma» mostra la scheda PRIMA e DOPO, con «Continua a modificare», «Annulla» e «Salva» (attivo dopo 3 secondi).

   Altezza: Intera = tutto il contenuto; Media e Compatta = altezza fissa con scorrimento interno (solo per le sezioni
   che possono diventare lunghe, elenco PZ qui sotto); Chiusa = solo il titolo, si apre col tocco.

   La disposizione sta nella chiave tcj-lay-<pg>, dentro il pacchetto online del personaggio (js/sync-giocatori.js):
   dopo «Salva» viene caricata online subito, se il player ha il token collegato, e lo segue su ogni dispositivo.
   I riquadri sono riconosciuti dall'attributo data-pz in sezioni/scheda.js: per aggiungerne uno nuovo basta dargli
   un data-pz e aggiungerlo a PZ (comparirà nella sua posizione originale anche per chi ha già una disposizione). */
(function(){
  /* [chiave data-pz, icona, nome, si può accorciare (Media/Compatta)?] — nell'ordine originale del sito */
  var PZ = [
    ["licenza","🪪","Licenza dello Slayer",true],
    ["livello","⭐","Livello, rango, Benny e Ispirazioni",false],
    ["pv","❤","Punti Vita",false],
    ["malus","📝","Altri malus e note",false],
    ["stati","🌀","Stati alterati",true],
    ["statistiche","📊","Statistiche",true],
    ["competenze","🎯","Competenze",true],
    ["arma1","⚔","Arma principale",false],
    ["abilita","✨","Abilità dell'arma",false],
    ["nuclei","🔮","Nuclei d'attacco e difesa",false],
    ["arma2","🏹","Arma secondaria",false],
    ["equip","🎒","Equipaggiamento",true],
    ["inventario","📦","Inventario",true],
    ["celle","💎","Celle equipaggiate",true],
    ["corone","👑","Corone Aetheriche",true],
    ["note","📜","Note personali",true],
    ["salvataggi","☁","Salvataggi",false]
  ];
  var ALT_PX = { m: 360, c: 210 };   /* altezza massima nella scheda vera per Media e Compatta */
  /* 16–17/12/2026: grandezza libera, come le finestre di un computer, su una griglia di quadrati:
     la scheda è larga 24 quadrati (mezza riga = 12, riga intera = 24) e alta quanti quadrati servono.
     L.s = larghezza in quadrati, L.h = altezza in quadrati (vuota = quella del contenuto), L.p = posizione libera. */
  var N = 24, SP_MIN = 4, H_MIN = 2, H_MAX = 120;
  function largo(L, k){ return L.s && L.s[k] ? (L.s[k] >= 18 ? "f" : "h") : L.w[k]; }
  function spanDi(L, k){ return (L.s && L.s[k]) || (L.w[k] === "f" ? N : N / 2); }
  /* lato di un quadrato in pixel (larghezza della scheda + spazio, diviso 24): la griglia si adatta allo schermo */
  function gapDi(w){ return parseFloat(getComputedStyle(w).columnGap) || 20; }
  function passo(w){ return (w.clientWidth + gapDi(w)) / N; }
  var KEYS = PZ.map(function(p){ return p[0]; }), INFO = {}, DEF_W = {};
  PZ.forEach(function(p){ INFO[p[0]] = p; });
  var NOMI_ALT = { i: "Intera", m: "Media", c: "Compatta" };

  function wrap(){ return document.querySelector("#pa-body .sc-wrap:not(.am-clone)"); }
  function chi(){ return (typeof scCur !== "undefined") ? scCur : ""; }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function suono(n){ try { if(typeof sfxPlay === "function") sfxPlay(n); } catch(e){} }
  function unaColonna(){ return window.matchMedia ? matchMedia("(max-width:640px)").matches : innerWidth <= 640; }

  /* ---------------- disposizione: lettura, scrittura, confronto ---------------- */
  function leggiOriginali(){
    var w = wrap(); if(!w) return;
    KEYS.forEach(function(k){ var c = w.querySelector('[data-pz="' + k + '"]'); if(c && !DEF_W[k]) DEF_W[k] = c.classList.contains("sc-full") ? "f" : "h"; });
  }
  function originale(){ var L = { o: KEYS.slice(), w: {}, a: {}, x: {}, s: {}, h: {} }; KEYS.forEach(function(k){ L.w[k] = DEF_W[k] || "f"; L.a[k] = "i"; L.x[k] = false; }); return L; }
  function copia(L){ return JSON.parse(JSON.stringify(L)); }
  /* legge la disposizione salvata e la rende sempre valida: riquadri sconosciuti via, quelli nuovi al loro posto */
  function carica(ch){
    var def = originale(), raw = null;
    try { raw = JSON.parse(localStorage.getItem("tcj-lay-" + ch) || "null"); } catch(e){ raw = null; }
    if(!raw || !Array.isArray(raw.o)) return def;
    var o = raw.o.filter(function(k, i, a){ return INFO[k] && a.indexOf(k) === i; });
    KEYS.forEach(function(k, i){
      if(o.indexOf(k) >= 0) return;
      var prima = -1;
      for(var j = i - 1; j >= 0; j--){ var p = o.indexOf(KEYS[j]); if(p >= 0){ prima = p; break; } }
      o.splice(prima + 1, 0, k);
    });
    var L = { o: o, w: {}, a: {}, x: {}, s: {}, h: {} };
    KEYS.forEach(function(k){
      var w = raw.w && raw.w[k], a = raw.a && raw.a[k];
      L.w[k] = (w === "h" || w === "f") ? w : def.w[k];
      L.a[k] = (INFO[k][3] && (a === "m" || a === "c")) ? a : "i";
      L.x[k] = !!(raw.x && raw.x[k]);
      /* prima del 17/12 le larghezze erano su 12 colonne e le altezze in pixel: le converto ai quadrati */
      var vec = raw.g !== N, sp = raw.s && +raw.s[k] * (vec ? 2 : 1), hh = raw.h && +raw.h[k];
      if(hh && vec) hh = Math.round((hh + 20) / 38);
      if(sp >= SP_MIN && sp <= N) L.s[k] = Math.round(sp);
      if(hh >= H_MIN && hh <= H_MAX) L.h[k] = Math.round(hh);
    });
    /* 17/12/2026: posizione libera { k: { c: prima colonna 1–24, s: quadrati di larghezza } } — l'ordine è L.o */
    if(raw.p && typeof raw.p === "object"){
      L.p = {}; var vp = raw.g !== N;
      KEYS.forEach(function(k){
        var q = raw.p[k] || {}, c0 = +q.c || 1, s0 = +q.s;
        if(vp){ c0 = (c0 - 1) * 2 + 1; s0 = s0 * 2; }
        var sp = Math.max(SP_MIN, Math.min(N, s0 || spanDi(L, k)));
        L.p[k] = { c: Math.max(1, Math.min(N + 1 - sp, c0)), s: sp };
      });
    }
    return L;
  }
  function uguale(a, b){ return a.o.join() === b.o.join() && KEYS.every(function(k){ return a.w[k] === b.w[k] && a.a[k] === b.a[k] && !!a.x[k] === !!b.x[k] && (a.s && a.s[k] || 0) === (b.s && b.s[k] || 0) && (a.h && a.h[k] || 0) === (b.h && b.h[k] || 0); }) && JSON.stringify(a.p || null) === JSON.stringify(b.p || null); }
  function scrivi(ch, L){
    try {
      if(uguale(L, originale())) localStorage.removeItem("tcj-lay-" + ch);
      else {   /* salvo solo ciò che serve */
        var a = {}, x = {}, sp = {}, hh = {}; KEYS.forEach(function(k){ if(L.a[k] !== "i") a[k] = L.a[k]; if(L.x[k]) x[k] = 1; if(L.s && L.s[k]) sp[k] = L.s[k]; if(L.h && L.h[k]) hh[k] = L.h[k]; });
        var J = { g: N, o: L.o, w: L.w, a: a, x: x }; if(Object.keys(sp).length) J.s = sp; if(Object.keys(hh).length) J.h = hh;
        if(L.p){ allinea(L); J.p = L.p; }
        localStorage.setItem("tcj-lay-" + ch, JSON.stringify(J));
      }
    } catch(e){}
  }

  /* con la posizione libera, le larghezze scelte altrove (✎ Modifica area, ⇔) restano d'accordo con le colonne */
  function allinea(L){
    if(!L.p) return;
    KEYS.forEach(function(k){
      var q = L.p[k] || (L.p[k] = { c: 1, s: N }), sp = spanDi(L, k);
      q.s = sp; q.c = Math.max(1, Math.min(N + 1 - sp, q.c));
    });
  }

  /* ---------------- posizione libera: ogni riquadro sta sotto a quello che lo precede nelle sue colonne ----------------
     Come le finestre affiancate: i riquadri si mettono in ordine (L.o), ognuno nelle sue colonne (c, s), il più in alto
     possibile. Così due riquadri impilati possono stare accanto a uno solo più alto. La scheda è una griglia di righe da
     4 px: ogni riquadro occupa quante righe gli servono per la sua altezza (che resta quella del contenuto, o quella scelta). */
  function impacca(w, L){
    if(!w || !L.p || unaColonna()){ return; }
    var gap = gapDi(w), U = passo(w), sky = [], i;
    for(i = 0; i < N; i++) sky.push(0);
    w.style.setProperty("--am-gap", gap + "px"); w.style.setProperty("--am-q", U + "px");
    var figli = [].slice.call(w.children).filter(function(el){ return el.nodeType === 1 && !el.classList.contains("am-cap"); });
    var noti = L.o.map(function(k){ return w.querySelector(':scope > [data-pz="' + k + '"]'); }).filter(Boolean);
    var tutti = noti.concat(figli.filter(function(el){ return noti.indexOf(el) < 0; }));
    tutti.forEach(function(el){
      var k = el.getAttribute("data-pz"), q = (k && L.p[k]) || { c: 1, s: N };
      el.style.setProperty("--am-c", String(q.c)); el.style.setProperty("--am-s", String(q.s));
      el.style.minHeight = "";
    });
    /* prima le colonne (cambiano l'altezza del testo), poi le misure, poi le righe: ogni riquadro occupa quadrati interi */
    tutti.forEach(function(el){
      var k = el.getAttribute("data-pz"), q = (k && L.p[k]) || { c: 1, s: N };
      if(getComputedStyle(el).display === "none"){ el.style.setProperty("--am-r", "1"); el.style.setProperty("--am-hh", "1"); return; }
      var hq = k && L.h && L.h[k] && !L.x[k] ? L.h[k] : 0;
      var n = hq || Math.max(1, Math.ceil((el.offsetHeight + gap) / U)), y = 0;
      for(i = q.c - 1; i < q.c - 1 + q.s; i++) y = Math.max(y, sky[i]);
      el.style.setProperty("--am-r", String(y + 1)); el.style.setProperty("--am-hh", String(n));
      if(!hq) el.style.minHeight = (n * U - gap) + "px";   /* anche i riquadri «auto» arrivano al bordo del loro ultimo quadrato */
      el._amY = y; el._amN = n;
      for(i = q.c - 1; i < q.c - 1 + q.s; i++) sky[i] = y + n;
    });
  }
  var oss = null, ossRaf = 0;
  function osserva(w, L){
    if(oss){ oss.disconnect(); oss = null; }
    if(!w || !L.p || !window.ResizeObserver) return;
    oss = new ResizeObserver(function(){ cancelAnimationFrame(ossRaf); ossRaf = requestAnimationFrame(function(){ var L2 = rid ? rid.L : carica(chi()); impacca(wrap(), L2); if(rid) maniglie(); }); });
    [].slice.call(w.children).forEach(function(el){ oss.observe(el); });
  }

  /* ---------------- applica una disposizione a una scheda (vera o miniatura) ---------------- */
  function applicaA(w, L){
    w.classList.add("am-12");
    w.classList.toggle("am-libera", !!L.p);
    if(!L.p) [].slice.call(w.children).forEach(function(el){ ["--am-c","--am-r","--am-hh"].forEach(function(v){ el.style.removeProperty(v); }); el.style.minHeight = ""; });
    L.o.forEach(function(k, i){
      var c = w.querySelector('[data-pz="' + k + '"]'); if(!c) return;
      var wd = largo(L, k), d = DEF_W[k], al = L.a[k], ch = !!L.x[k], sp = L.s && L.s[k], hh = L.h && L.h[k];
      if(sp) c.style.setProperty("--am-s", String(sp)); else c.style.removeProperty("--am-s");
      c.classList.toggle("am-sp", !!sp);
      c.style.order = String(i);
      c.classList.toggle("sc-full", wd === "f");
      c.classList.toggle("am-stretta", wd === "h" && d === "f");   /* nato largo, ora a mezza riga: impaginazione compatta */
      c.classList.toggle("am-larga", wd === "f" && d === "h");
      c.classList.toggle("am-alt-m", al === "m");
      c.classList.toggle("am-alt-c", al === "c");
      c.style.maxHeight = hh || al === "i" ? "" : ALT_PX[al] + "px";
      c.style.height = hh && !ch ? (hh * (unaColonna() ? 38 : passo(w)) - gapDi(w)) + "px" : "";   /* da telefono i quadrati restano di 38 px */
      c.classList.toggle("am-hx", !!hh && !ch);
      c.classList.toggle("am-chiuso", ch);
      var cap = c.querySelector(":scope > .am-cap");
      if(ch && !cap){
        cap = document.createElement("button"); cap.type = "button"; cap.className = "am-cap";
        cap.innerHTML = '<span class="am-cap-i" aria-hidden="true">' + INFO[k][1] + '</span><span class="am-cap-n">' + esc(INFO[k][2]) + '</span><span class="am-cap-f" aria-hidden="true">▸</span>';
        c.insertBefore(cap, c.firstChild);
      }
      if(!ch){ if(cap) cap.remove(); c.classList.remove("am-aperto"); }
      if(cap) cap.setAttribute("aria-expanded", String(c.classList.contains("am-aperto")));
    });
    impacca(w, L);
  }
  /* 17/12/2026: sul sito completo la scheda resta com'è stata pensata (non si modifica); la si sistema solo dal sito della scheda */
  var SCHEDA = !!window.TCJ_PAGINA_SCHEDA;
  if(SCHEDA) document.documentElement.classList.add("am-scheda");
  function applica(){ var w = wrap(); if(!w) return; leggiOriginali(); var L = SCHEDA ? carica(chi()) : originale(); applicaA(w, L); osserva(w, L); }
  window.amApplica = applica;

  /* i riquadri chiusi si aprono e chiudono col tocco sul titolo (solo per questa visita: la disposizione non cambia) */
  document.addEventListener("click", function(e){
    var cap = e.target.closest && e.target.closest(".sc-wrap:not(.am-clone) .am-cap"); if(!cap) return;
    var c = cap.parentElement, on = !c.classList.contains("am-aperto");
    c.classList.toggle("am-aperto", on); cap.setAttribute("aria-expanded", String(on)); suono("paper");
  });

  /* ogni volta che l'area viene ricostruita (cambio personaggio, scaricamento online…) rimetto la disposizione */
  if(typeof window.scBuild === "function"){
    var _scBuild = window.scBuild;
    window.scBuild = function(){ var r = _scBuild.apply(this, arguments); try { if(rid && rid.k !== chi()) fineRid(false); applica(); if(rid){ applicaA(wrap(), rid.L); wrap().classList.add("am-rid"); maniglie(); } tasto(); } catch(e){} return r; };
  }

  /* ================= schermata di modifica ================= */
  var ov = null, grid = null, prima = null, ora = null, nat = {}, natW = {}, vista = "widget", contoT = null;

  function nomeAttuale(){
    var c = (typeof SC_CHARS !== "undefined" ? SC_CHARS : []).find(function(x){ return x.k === chi(); });
    return c ? (c.e + " " + ((typeof PA_FULL !== "undefined" && PA_FULL[c.k]) || c.n)) : "";
  }
  /* altezza naturale di ogni riquadro (senza scorrimento né chiusura), per dare ai widget la grandezza giusta */
  function misura(){
    var w = wrap(); if(!w) return;
    KEYS.forEach(function(k){
      var c = w.querySelector('[data-pz="' + k + '"]'); if(!c) return;
      var cl = ["am-alt-m","am-alt-c","am-chiuso"].filter(function(x){ return c.classList.contains(x); }), mh = c.style.maxHeight;
      cl.forEach(function(x){ c.classList.remove(x); }); c.style.maxHeight = "";
      nat[k] = c.offsetHeight || 200; natW[k] = c.classList.contains("sc-full") ? "f" : "h";
      cl.forEach(function(x){ c.classList.add(x); }); c.style.maxHeight = mh;
    });
  }
  function altezzaVera(k, L){                       /* quanto occuperebbe nella scheda vera */
    if(L.x[k]) return 50;
    if(L.h && L.h[k]) return L.h[k] * 38;
    var h = nat[k] || 200, uno = unaColonna();
    if(!uno && natW[k] === "h" && largo(L, k) === "f") h *= 0.62;
    if(!uno && natW[k] === "f" && largo(L, k) === "h") h *= 1.6;
    return L.a[k] === "i" ? h : Math.min(h, ALT_PX[L.a[k]]);
  }
  function altezzaWidget(k, L){ var uno = unaColonna(); return L.x[k] ? 46 : Math.round(Math.max(58, Math.min(uno ? 200 : 260, altezzaVera(k, L) * (uno ? 0.2 : 0.3)))); }
  function etichetta(k, L){
    var t = [];
    if(!unaColonna()) t.push(L.s[k] ? "Larga " + L.s[k] + " quadrati" : L.w[k] === "f" ? "Riga intera" : "Mezza riga");
    t.push(L.x[k] ? "Chiusa" : L.h[k] ? "Alta " + L.h[k] + " quadrati" : NOMI_ALT[L.a[k]]);
    return t.join(" · ");
  }
  function tile(k, L){
    var p = INFO[k];
    return '<div class="am-t' + (largo(L, k) === "f" ? " am-f" : "") + (L.x[k] ? " am-tx" : "") + (L.a[k] !== "i" && !L.x[k] ? " am-tsc" : "") + '" data-k="' + k + '" style="height:' + altezzaWidget(k, L) + 'px">' +
      '<button type="button" class="am-h" aria-label="Sposta: ' + esc(p[2]) + ' (frecce)" title="Trascina per spostare">⠿</button>' +
      '<button type="button" class="am-corpo" aria-label="Grandezza di ' + esc(p[2]) + ': ' + etichetta(k, L) + '"><span class="am-i" aria-hidden="true">' + p[1] + '</span>' +
      '<span class="am-tx2"><span class="am-n">' + esc(p[2]) + '</span><span class="am-sz">' + etichetta(k, L) + '</span></span></button>' +
      (L.a[k] !== "i" && !L.x[k] ? '<span class="am-scroll" aria-hidden="true">⇕</span>' : '') +
      '<span class="am-r" aria-hidden="true" title="Trascina per cambiare la grandezza">⤡</span></div>';
  }
  function disegna(){ grid.innerHTML = ora.o.map(function(k){ return tile(k, ora); }).join(""); aggiornaPiede(); }
  function aggiornaTile(k){
    var t = grid.querySelector('.am-t[data-k="' + k + '"]'); if(!t) return;
    var n = document.createElement("div"); n.innerHTML = tile(k, ora); t.replaceWith(n.firstChild);
  }
  function leggiOrdine(){ ora.o = Array.prototype.map.call(grid.querySelectorAll(".am-t"), function(t){ return t.getAttribute("data-k"); }); }
  function aggiornaPiede(){
    ov.querySelector(".am-reset").disabled = uguale(ora, originale());
    var b = ov.querySelector(".am-conferma"); b.disabled = uguale(ora, prima);
    b.textContent = b.disabled ? "Nessuna modifica" : "Conferma →";
  }

  function crea(){
    if(ov) return;
    ov = document.createElement("div");
    ov.className = "am-ov"; ov.id = "am-ov"; ov.hidden = true;
    ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-labelledby", "am-tit");
    ov.innerHTML =
      '<div class="am-box" id="am-box">' +
        '<div class="am-head"><div class="am-hd"><div class="am-kick" id="am-chi"></div><h3 class="am-tit" id="am-tit">Sistema la tua area</h3></div>' +
        '<button type="button" class="am-x" aria-label="Chiudi senza salvare">✕</button></div>' +
        /* --- vista 1: widget --- */
        '<div class="am-v am-vw">' +
          '<p class="am-p">Trascina i widget per spostarli. Con <b>⤡</b> nell\'angolo li allarghi, li accorci o li chiudi; toccandoli scegli la grandezza dal menu.</p>' +
          '<div class="am-schermo"><div class="am-grid" id="am-grid"></div></div>' +
          '<div class="am-sheet" id="am-sheet" hidden></div>' +
        '</div>' +
        /* --- vista 2: confronto --- */
        '<div class="am-v am-vc" hidden>' +
          '<p class="am-p">Ecco come cambia la tua area. Puoi tornare ai widget, annullare tutto o salvare.</p>' +
          '<div class="am-cmp" id="am-cmp"><div class="am-col"><div class="am-ct">Prima</div><div class="am-mini" id="am-mini-a"></div></div>' +
          '<div class="am-col"><div class="am-ct am-ct2">Dopo</div><div class="am-mini" id="am-mini-b"></div></div></div>' +
        '</div>' +
        '<div class="am-foot am-fw"><button type="button" class="bk-btn am-reset">↺ Originale</button><span class="am-sp"></span>' +
          '<button type="button" class="bk-btn am-annulla">Annulla</button><button type="button" class="bk-btn am-prim am-conferma">Conferma →</button></div>' +
        '<div class="am-foot am-fc" hidden><button type="button" class="bk-btn am-indietro">← Continua a modificare</button><span class="am-sp"></span>' +
          '<button type="button" class="bk-btn am-annulla">Annulla</button><button type="button" class="bk-btn am-prim am-salva" disabled>✓ Salva</button></div>' +
      '</div>';
    document.body.appendChild(ov);
    grid = ov.querySelector("#am-grid");

    ov.querySelector(".am-x").addEventListener("click", chiudi);
    ov.querySelectorAll(".am-annulla").forEach(function(b){ b.addEventListener("click", chiudi); });
    ov.querySelector(".am-reset").addEventListener("click", function(){ var o = originale(); flip(function(){ ora = o; disegna(); }); suono("paper"); });
    ov.querySelector(".am-conferma").addEventListener("click", confronto);
    ov.querySelector(".am-indietro").addEventListener("click", function(){ mostraVista("widget"); suono("paper"); });
    ov.querySelector(".am-salva").addEventListener("click", salva);
    grid.addEventListener("keydown", function(e){
      var h = e.target.closest(".am-h"); if(!h) return;
      var t = h.closest(".am-t"), d = (e.key === "ArrowUp" || e.key === "ArrowLeft") ? -1 : ((e.key === "ArrowDown" || e.key === "ArrowRight") ? 1 : 0);
      if(!d) return; e.preventDefault();
      var altro = d < 0 ? t.previousElementSibling : t.nextElementSibling; if(!altro) return;
      flip(function(){ if(d < 0) grid.insertBefore(t, altro); else grid.insertBefore(altro, t); });
      leggiOrdine(); h.focus(); aggiornaPiede();
    });
    grid.addEventListener("click", function(e){
      if(Date.now() - ultimoTrascino < 350) return;
      var b = e.target.closest(".am-corpo"); if(b) apriMenu(b.closest(".am-t").getAttribute("data-k"));
    });
    grid.addEventListener("pointerdown", inizia);
    ov.querySelector("#am-sheet").addEventListener("click", sceltaMenu);
    document.addEventListener("keydown", function(e){
      if(e.key !== "Escape" || !ov || ov.hidden || trasc) return;
      var sh = ov.querySelector("#am-sheet"); if(!sh.hidden){ chiudiMenu(); return; }
      if(vista === "confronto") mostraVista("widget"); else chiudi();
    });
    window.addEventListener("resize", function(){ if(ov && !ov.hidden && vista === "widget") disegna(); });
  }

  /* la schermata sta sopra tutta la pagina, quindi prende i colori del personaggio direttamente dall'area */
  var VARS = ["--gold-rgb","--bg","--bg2","--bg3","--gold","--gold2","--gold3","--border","--pa-glow","--text","--text2"];
  function colori(){
    var sez = document.getElementById("scheda"); if(!sez) return;
    var cs = getComputedStyle(sez);
    VARS.forEach(function(v){ var x = cs.getPropertyValue(v).trim(); if(x) ov.style.setProperty(v, x); else ov.style.removeProperty(v); });
  }
  var fermo = null;
  window.amApri = function(){
    if(!wrap() || !chi()) return;
    if(rid) fineRid(true);
    crea(); leggiOriginali(); colori(); misura();
    prima = carica(chi()); ora = copia(prima);
    ov.querySelector("#am-chi").textContent = "Area dello Slayer · " + nomeAttuale();
    mostraVista("widget"); disegna();
    ov.hidden = false; void ov.offsetWidth; ov.classList.add("on");
    fermo = document.documentElement.style.overflow; document.documentElement.style.overflow = "hidden";
    suono("paper");
    setTimeout(function(){ var h = grid.querySelector(".am-h"); if(h) h.focus({ preventScroll: true }); }, 60);
  };
  function chiudi(){
    if(!ov || ov.hidden) return;
    clearInterval(contoT); chiudiMenu();
    ov.classList.remove("on"); ov.hidden = true;
    ov.querySelector("#am-mini-a").innerHTML = ""; ov.querySelector("#am-mini-b").innerHTML = "";
    document.documentElement.style.overflow = fermo || "";
    var b = document.getElementById("am-btn"); if(b) b.focus({ preventScroll: true });
  }
  function mostraVista(v){
    vista = v; clearInterval(contoT);
    ov.querySelector(".am-vw").hidden = v !== "widget"; ov.querySelector(".am-fw").hidden = v !== "widget";
    ov.querySelector(".am-vc").hidden = v !== "confronto"; ov.querySelector(".am-fc").hidden = v !== "confronto";
    ov.querySelector("#am-tit").textContent = v === "widget" ? "Sistema la tua area" : "Prima e dopo";
    ov.querySelector("#am-box").scrollTop = 0;
    if(v === "widget"){ ov.querySelector("#am-mini-a").innerHTML = ""; ov.querySelector("#am-mini-b").innerHTML = ""; }
  }

  /* ---------------- menu a pulsanti di un widget ---------------- */
  var menuK = null;
  function apriMenu(k){
    menuK = k; var p = INFO[k], sh = ov.querySelector("#am-sheet"), L = ora, uno = unaColonna();
    var bt = function(gr, v, txt, on, dis){ return '<button type="button" class="am-op' + (on ? ' on' : '') + '" data-g="' + gr + '" data-v="' + v + '"' + (dis ? ' disabled' : '') + ' aria-pressed="' + on + '">' + txt + '</button>'; };
    sh.innerHTML = '<div class="am-sh-in" role="group" aria-label="Grandezza di ' + esc(p[2]) + '"><div class="am-sh-t"><span>' + p[1] + '</span> ' + esc(p[2]) + '</div>' +
      '<div class="am-sh-l">Larghezza' + (uno ? ' <small>· vale da PC e tablet</small>' : '') + '</div><div class="am-sh-r">' + bt("w","h","◧ Mezza riga",L.w[k] === "h") + bt("w","f","▭ Riga intera",L.w[k] === "f") + '</div>' +
      '<div class="am-sh-l">Altezza</div>' + (p[3]
        ? '<div class="am-sh-r am-sh-3">' + bt("a","i","Intera",L.a[k] === "i") + bt("a","m","Media",L.a[k] === "m") + bt("a","c","Compatta",L.a[k] === "c") + '</div><small class="am-sh-n">Media e Compatta: se il contenuto è più lungo, si scorre dentro il riquadro.</small>'
        : '<small class="am-sh-n">Questa sezione è già corta: resta sempre intera.</small>') +
      '<div class="am-sh-r am-sh-x">' + bt("x","1",(L.x[k] ? "✓ " : "") + "Chiusa: solo il titolo, si apre col tocco",L.x[k]) + '</div>' +
      '<button type="button" class="bk-btn am-prim am-sh-ok" data-g="ok">Fatto</button></div>';
    sh.hidden = false; void sh.offsetWidth; sh.classList.add("on");
    var t = grid.querySelector('.am-t[data-k="' + k + '"]'); if(t) t.classList.add("am-sel");
    setTimeout(function(){ var f = sh.querySelector(".am-op.on") || sh.querySelector(".am-op"); if(f) f.focus(); }, 30);
    suono("paper");
  }
  function chiudiMenu(){
    if(!ov) return; var sh = ov.querySelector("#am-sheet"); if(sh.hidden) return;
    sh.classList.remove("on"); sh.hidden = true;
    var t = grid.querySelector(".am-sel"); if(t){ t.classList.remove("am-sel"); var c = t.querySelector(".am-corpo"); if(c) c.focus({ preventScroll: true }); }
    menuK = null;
  }
  function sceltaMenu(e){
    var b = e.target.closest("button"); if(!b || !menuK){ if(e.target.id === "am-sheet") chiudiMenu(); return; }
    var g = b.getAttribute("data-g"), v = b.getAttribute("data-v"), k = menuK;
    if(g === "ok"){ chiudiMenu(); return; }
    flip(function(){
      if(g === "w"){ ora.w[k] = v; delete ora.s[k]; }
      if(g === "a"){ ora.a[k] = v; ora.x[k] = false; delete ora.h[k]; }
      if(g === "x") ora.x[k] = !ora.x[k];
      aggiornaTile(k);
    });
    var t = grid.querySelector('.am-t[data-k="' + k + '"]'); if(t) t.classList.add("am-sel");
    aggiornaPiede(); apriMenu(k);
  }

  /* animazione morbida quando i widget cambiano posto o grandezza (FLIP) */
  function flip(cambia, salta){
    var tt = Array.prototype.slice.call(grid.querySelectorAll(".am-t")), pos = new Map();
    tt.forEach(function(t){ if(t !== salta) pos.set(t.getAttribute("data-k"), t.getBoundingClientRect()); });
    cambia();
    grid.querySelectorAll(".am-t").forEach(function(t){
      if(t === salta) return; var r = pos.get(t.getAttribute("data-k")); if(!r) return;
      var n = t.getBoundingClientRect(), dx = r.left - n.left, dy = r.top - n.top;
      if(!dx && !dy) return;
      t.style.transition = "none"; t.style.transform = "translate(" + dx + "px," + dy + "px)";
      requestAnimationFrame(function(){ requestAnimationFrame(function(){ t.style.transition = "transform .22s ease"; t.style.transform = ""; }); });
    });
  }

  /* ================= trascinamento: spostare e ridimensionare (mouse e dita) ================= */
  var trasc = null, ultimoTrascino = 0;
  function inizia(e){
    if(e.button !== undefined && e.button !== 0) return;
    var t = e.target.closest(".am-t"); if(!t) return;
    var r = e.target.closest(".am-r"), h = e.target.closest(".am-h");
    if(r){ iniziaRidim(e, t); return; }
    if(!h && e.pointerType !== "mouse") return;            /* col dito si sposta solo dalla maniglia, così la schermata scorre */
    var rc = t.getBoundingClientRect();
    trasc = { tipo: "sposta", t: t, id: e.pointerId, gx: e.clientX - rc.left, gy: e.clientY - rc.top, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, box: ov.querySelector("#am-box"), raf: 0, mosso: false };
    if(h){ e.preventDefault(); try { h.setPointerCapture(e.pointerId); } catch(_){} }   /* col mouse sul widget catturo solo quando parte il trascinamento, così un clic apre il menu */
    ascolta();
  }
  function iniziaRidim(e, t){
    e.preventDefault();
    var k = t.getAttribute("data-k"), rc = t.getBoundingClientRect();
    trasc = { tipo: "ridim", t: t, k: k, id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, w0: rc.width, h0: rc.height, box: ov.querySelector("#am-box"), raf: 0, mosso: true,
      colW: (grid.clientWidth - 10) / 2 };
    t.classList.add("am-ridim"); grid.classList.add("am-dragging");
    try { e.target.setPointerCapture(e.pointerId); } catch(_){}
    ascolta();
  }
  function ascolta(){
    document.addEventListener("pointermove", muovi, { passive: false });
    document.addEventListener("pointerup", lascia);
    document.addEventListener("pointercancel", lascia);
  }
  function muovi(e){
    if(!trasc || e.pointerId !== trasc.id) return;
    trasc.x = e.clientX; trasc.y = e.clientY;
    if(trasc.tipo === "ridim"){ e.preventDefault(); ridimensiona(); return; }
    if(!trasc.mosso){
      if(Math.hypot(trasc.x - trasc.x0, trasc.y - trasc.y0) < 6) return;      /* è un clic, non ancora un trascinamento */
      trasc.mosso = true; try { trasc.t.setPointerCapture(trasc.id); } catch(_){} trasc.t.classList.add("am-drag"); grid.classList.add("am-dragging"); trasc.t.style.transition = "none"; scorri();
    }
    e.preventDefault(); riordina(); segui();
  }
  function segui(){
    var t = trasc.t; t.style.transform = "";
    var r = t.getBoundingClientRect();
    t.style.transform = "translate(" + (trasc.x - trasc.gx - r.left) + "px," + (trasc.y - trasc.gy - r.top) + "px) scale(1.03)";
  }
  function riordina(){
    var t = trasc.t, x = trasc.x, y = trasc.y, sopra = null;
    grid.querySelectorAll(".am-t").forEach(function(o){
      if(o === t) return; var r = o.getBoundingClientRect();
      if(x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) sopra = { o: o, r: r };
    });
    if(!sopra){
      var ult = grid.lastElementChild;
      if(ult && ult !== t && y > ult.getBoundingClientRect().bottom) flip(function(){ grid.appendChild(t); }, t);
      return;
    }
    var o = sopra.o, r = sopra.r, primo;
    if(o.classList.contains("am-f") || grid.offsetWidth - r.width < 40) primo = y < r.top + r.height / 2;
    else primo = x < r.left + r.width / 2;
    var dove = primo ? o : o.nextElementSibling;
    if(dove === t || (primo && o.previousElementSibling === t) || (!primo && o.nextElementSibling === t)) return;
    flip(function(){ grid.insertBefore(t, dove); }, t);
  }
  /* ridimensionamento: a destra/sinistra cambia la larghezza, in su/giù l'altezza (fino a chiudere il widget) */
  function ridimensiona(){
    var k = trasc.k, dx = trasc.x - trasc.x0, dy = trasc.y - trasc.y0, cambio = false;
    if(!unaColonna()){
      var w = (trasc.w0 + dx) > trasc.colW * 1.45 ? "f" : "h";
      if(w !== ora.w[k] || ora.s[k]){ ora.w[k] = w; delete ora.s[k]; cambio = true; }
    }
    var scelte = [{ x: true, a: ora.a[k] }].concat((INFO[k][3] ? ["c","m","i"] : ["i"]).map(function(a){ return { x: false, a: a }; }));
    var voluta = trasc.h0 + dy, migliore = null, dist = 1e9;
    scelte.forEach(function(s){
      var L = { w: ora.w, a: {}, x: {} }; L.a[k] = s.a; L.x[k] = s.x;
      var d = Math.abs(altezzaWidget(k, L) - voluta); if(d < dist - 2){ dist = d; migliore = s; }
    });
    if(migliore && (migliore.x !== !!ora.x[k] || (!migliore.x && migliore.a !== ora.a[k]))){ ora.x[k] = migliore.x; if(!migliore.x) ora.a[k] = migliore.a; delete ora.h[k]; cambio = true; }
    if(cambio){
      flip(function(){ aggiornaTile(k); });
      trasc.t = grid.querySelector('.am-t[data-k="' + k + '"]'); trasc.t.classList.add("am-ridim");
      aggiornaPiede();
    }
  }
  function scorri(){
    if(!trasc) return;
    var b = trasc.box, r = b.getBoundingClientRect(), m = 70, v = 0;
    if(trasc.y < r.top + m) v = -Math.ceil((r.top + m - trasc.y) / 6);
    else if(trasc.y > r.bottom - m) v = Math.ceil((trasc.y - (r.bottom - m)) / 6);
    if(v){ var p = b.scrollTop; b.scrollTop += v; if(b.scrollTop !== p && trasc.tipo === "sposta"){ riordina(); segui(); } }
    trasc.raf = requestAnimationFrame(scorri);
  }
  function lascia(e){
    if(!trasc || (e && e.pointerId !== trasc.id)) return;
    var t = trasc.t, mosso = trasc.mosso, tipo = trasc.tipo;
    cancelAnimationFrame(trasc.raf);
    document.removeEventListener("pointermove", muovi);
    document.removeEventListener("pointerup", lascia);
    document.removeEventListener("pointercancel", lascia);
    trasc = null;
    grid.classList.remove("am-dragging");
    if(t){ t.classList.remove("am-ridim"); if(mosso && tipo === "sposta"){ t.style.transition = "transform .2s ease"; t.style.transform = ""; t.classList.remove("am-drag"); setTimeout(function(){ t.style.transition = ""; }, 220); } }
    if(mosso){ ultimoTrascino = Date.now(); leggiOrdine(); aggiornaPiede(); suono("paper"); }
  }

  /* ================= confronto prima / dopo ================= */
  function clona(){
    var w = wrap(), c = w.cloneNode(true), orig = w.querySelectorAll("input,textarea,select"), cop = c.querySelectorAll("input,textarea,select");
    c.classList.add("am-clone"); c.classList.remove("am-nuova"); c.setAttribute("inert", ""); c.setAttribute("aria-hidden", "true");
    c.querySelectorAll("[name]").forEach(function(x){ x.removeAttribute("name"); });     /* niente gruppi in comune con la scheda vera */
    for(var i = 0; i < cop.length && i < orig.length; i++){
      var o = orig[i], d = cop[i];
      if(o.type === "checkbox" || o.type === "radio") d.checked = o.checked;
      else if(o.type !== "file") d.value = o.value;
    }
    var ocv = w.querySelectorAll("canvas"), ccv = c.querySelectorAll("canvas");
    for(var j = 0; j < ccv.length && j < ocv.length; j++){ try { ccv[j].getContext("2d").drawImage(ocv[j], 0, 0); } catch(_){} }
    c.querySelectorAll("[id]").forEach(function(x){ x.removeAttribute("id"); });
    c.querySelectorAll("[for]").forEach(function(x){ x.removeAttribute("for"); });
    c.querySelectorAll(".am-aperto").forEach(function(x){ x.classList.remove("am-aperto"); });
    c.style.width = w.clientWidth + "px"; c.style.maxWidth = "none"; c.style.margin = "0";
    return c;
  }
  function miniatura(dove, L){
    var c = clona(), scena = document.createElement("div"), W = wrap().clientWidth;
    scena.className = "am-mini-in"; scena.appendChild(c); dove.innerHTML = ""; dove.appendChild(scena);
    applicaA(c, L);
    var s = Math.min(1, dove.clientWidth / W);
    scena.style.width = W + "px"; scena.style.transform = "scale(" + s + ")";
    dove.style.height = Math.ceil(c.offsetHeight * s) + "px";
  }
  function confronto(){
    if(uguale(ora, prima)) return;
    chiudiMenu(); mostraVista("confronto");
    var a = ov.querySelector("#am-mini-a"), b = ov.querySelector("#am-mini-b");
    requestAnimationFrame(function(){ miniatura(a, prima); miniatura(b, ora); });
    var bs = ov.querySelector(".am-salva"), n = 3;
    bs.disabled = true; bs.textContent = "✓ Salva (" + n + ")";
    contoT = setInterval(function(){ n--; if(n > 0) bs.textContent = "✓ Salva (" + n + ")"; else { clearInterval(contoT); bs.disabled = false; bs.textContent = "✓ Salva"; } }, 1000);
    suono("paper");
  }

  /* ================= salvataggio ================= */
  function stato(t){
    var st = document.getElementById("pa-status"); if(!st) return;
    var p = st.getAttribute("data-am") === "1" ? st.getAttribute("data-prima") : st.textContent;
    st.setAttribute("data-prima", p); st.setAttribute("data-am", "1"); st.textContent = t;
    clearTimeout(stato.t); stato.t = setTimeout(function(){ if(st.getAttribute("data-am") === "1"){ st.textContent = st.getAttribute("data-prima"); st.removeAttribute("data-am"); } }, 4000);
  }
  function salva(){
    if(ov.querySelector(".am-salva").disabled) return;
    var k = chi(), L = copia(ora);
    scrivi(k, L); applica(); chiudi(); suono("on");
    var w = wrap(); if(w){ w.classList.remove("am-nuova"); void w.offsetWidth; w.classList.add("am-nuova"); }
    var sez = document.getElementById("scheda"); if(sez) sez.scrollIntoView({ behavior: "smooth", block: "start" });
    var g = window.ghSync;
    if(g && g.salvaSeLibero && g.collegato && g.collegato(k)){
      stato("✓ Disposizione salvata · ☁ la carico online…");
      g.salvaSeLibero(k).then(function(r){
        if(r === "ok"){ var n = 0, t = setInterval(function(){ var s = g.stato(k) || {}; n++; if(!s.dirty){ clearInterval(t); stato("✓ Disposizione salvata anche online ☁"); } else if(n > 40) clearInterval(t); }, 250); }
        else if(r === "occupato") stato("✓ Disposizione salvata · premi «☁ Salva online» quando ha finito di sincronizzare");
        else if(r === "errore") stato("✓ Disposizione salvata su questo dispositivo · online non è riuscito");
      });
    } else stato("✓ Disposizione salvata su questo dispositivo");
  }

  /* ================= ⤡ Sistema (e ✥ Componi del sito della scheda): spostare e ridimensionare i riquadri ================= */
  /* La scheda diventa una griglia di quadrati (24 in larghezza, quanti ne servono in altezza), disegnata sullo sfondo:
     - ✥ in alto a sinistra: trascini il riquadro dove vuoi; gli altri si spostano per fargli posto
       (così due riquadri uno sotto l'altro possono stare accanto a uno più alto);
     - bordo destro: larghezza, bordo in basso: altezza, angolo: tutte e due — sempre a quadrati interi;
     - 🔍 − / +: la scheda si rimpicciolisce per vederla tutta mentre la sistemi (solo durante la modifica).
     Se un riquadro è più basso del suo contenuto, si scorre dentro con la rotella o col dito.
     Doppio clic su una maniglia: quella misura torna come prima. Da telefono (una colonna) solo l'altezza e l'ordine.
     Tutto si salva nella disposizione del personaggio (tcj-lay-<pg>) e va online come «✎ Modifica area». */
  var rid = null;   /* { k: personaggio, prima: disposizione all'apertura, L: quella che si sta cambiando } */
  var ZOOM = [1, .85, .7, .55, .45, .35], zi = 2;
  try { var z0 = +localStorage.getItem("tcj-am-zoom"); if(ZOOM.indexOf(z0) >= 0) zi = ZOOM.indexOf(z0); } catch(e){}
  function zs(){ return rid && !unaColonna() ? ZOOM[zi] : 1; }
  function zoom(){
    var w = wrap(); if(!w) return;
    var z = zs();
    w.style.setProperty("--am-lw", (1 / z).toFixed(2) + "px");   /* le righe dei quadretti restano visibili anche da lontano */
    if(z === 1 || !rid){ w.style.transform = ""; w.style.marginBottom = ""; w.style.transformOrigin = ""; }
    else { w.style.transformOrigin = "top center"; w.style.transform = "scale(" + z + ")"; w.style.marginBottom = (-(1 - z) * w.offsetHeight) + "px"; }
    var et = document.querySelector("#am-rbar .am-z-et"); if(et) et.textContent = Math.round(z * 100) + "%";
    maniglie();
  }
  function barraRid(){
    var b = document.getElementById("am-rbar");
    if(!b){
      b = document.createElement("div"); b.id = "am-rbar"; b.className = "am-rbar"; b.setAttribute("role", "toolbar"); b.setAttribute("aria-label", "Sistema i riquadri");
      b.innerHTML = '<span class="am-rbar-t">⤡ <b>Sistema la scheda</b> · ✥ sposta · bordi: grandezza a quadrati</span>'
        + '<span class="am-z"><button type="button" class="bk-btn" data-r="z-" aria-label="Rimpicciolisci la scheda">🔍−</button><span class="am-z-et">100%</span><button type="button" class="bk-btn" data-r="z+" aria-label="Ingrandisci la scheda">🔍+</button></span><span class="am-sp"></span>'
        + '<button type="button" class="bk-btn" data-r="tut" title="Tutorial" aria-label="Tutorial">🎓</button><button type="button" class="bk-btn" data-r="reset">↺ Originale</button><button type="button" class="bk-btn" data-r="annulla">Annulla</button><button type="button" class="bk-btn am-prim" data-r="ok">✓ Fatto</button>';
      document.body.appendChild(b);
      b.addEventListener("click", function(e){
        var t = e.target.closest("[data-r]"); if(!t) return; var a = t.getAttribute("data-r");
        if(a === "ok") fineRid(true); else if(a === "annulla") fineRid(false);
        else if(a === "tut"){ if(!tut) tutorial(); }
        else if(a === "z-" || a === "z+"){ zi = Math.max(0, Math.min(ZOOM.length - 1, zi + (a === "z-" ? 1 : -1))); try { localStorage.setItem("tcj-am-zoom", String(ZOOM[zi])); } catch(er){} zoom(); suono("paper"); }
        else { var o = originale(); KEYS.forEach(function(k){ o.x[k] = rid.L.x[k]; o.a[k] = rid.L.a[k]; }); rid.L = o; if(!unaColonna()) daQuelloCheSiVede(o, true); applicaA(wrap(), o); osserva(wrap(), o); zoom(); suono("paper"); }
      });
    }
    return b;
  }
  /* le maniglie stanno in un livello sopra la scheda (così non scorrono via dentro i riquadri che hanno lo scorrimento) */
  var strato = null, ro = null;
  function maniglie(){
    var w = wrap(); if(!w || !rid) return;
    if(!strato){ strato = document.createElement("div"); strato.className = "am-rlayer"; document.body.appendChild(strato); }
    var L = rid.L, sx = window.scrollX || 0, sy = window.scrollY || 0, uno = unaColonna();
    KEYS.forEach(function(k){
      var c = w.querySelector('[data-pz="' + k + '"]'), f = strato.querySelector('.am-rf[data-k="' + k + '"]');
      if(!c || !c.offsetParent){ if(f) f.hidden = true; return; }
      if(!f){
        f = document.createElement("div"); f.className = "am-rf"; f.setAttribute("data-k", k);
        f.innerHTML = '<span class="am-rm am-rm-mv" data-d="mv" title="Trascina per spostare il riquadro">✥</span><span class="am-rm am-rm-e" data-d="e" title="Trascina: larghezza"></span><span class="am-rm am-rm-s" data-d="s" title="Trascina: altezza"></span><span class="am-rm am-rm-se" data-d="se" title="Trascina: larghezza e altezza"></span><span class="am-rm-et"></span>';
        strato.appendChild(f);
      }
      var r = c.getBoundingClientRect();
      f.hidden = false; f.style.left = (r.left + sx) + "px"; f.style.top = (r.top + sy) + "px"; f.style.width = r.width + "px"; f.style.height = r.height + "px";
      f.classList.toggle("now", !!(rt && rt.k === k)); f.classList.toggle("piccolo", r.width < 150);
      var sp = L.p ? L.p[k].s : spanDi(L, k), hq = L.h[k] || c._amN;
      f.querySelector(".am-rm-et").textContent = INFO[k][1] + " " + (uno ? "" : sp + " × ") + (L.h[k] ? L.h[k] : (hq ? hq + " auto" : "auto"));
    });
  }
  function togliManiglie(){ if(strato){ strato.remove(); strato = null; } if(ro){ ro.disconnect(); ro = null; } window.removeEventListener("resize", maniglie); }
  /* la posizione libera parte da quella che si vede adesso (le colonne si leggono dalla scheda a grandezza piena) */
  function daQuelloCheSiVede(L, ordineDato){
    var w = wrap(), z = zs(), wr = w.getBoundingClientRect(), U = passo(w) * z;
    var pos = {};
    KEYS.forEach(function(k){
      var c = w.querySelector('[data-pz="' + k + '"]'), sp = spanDi(L, k), r = c && c.offsetParent ? c.getBoundingClientRect() : null;
      var cc = r ? Math.round((r.left - wr.left) / U) + 1 : 1;
      pos[k] = { c: Math.max(1, Math.min(N + 1 - sp, cc)), s: sp, top: r ? r.top : 1e9, left: r ? r.left : 0 };
    });
    L.p = {}; KEYS.forEach(function(k){ L.p[k] = { c: pos[k].c, s: pos[k].s }; L.s[k] = pos[k].s; });
    if(!ordineDato) L.o = L.o.slice().sort(function(a, b){ return (pos[a].top - pos[b].top) || (pos[a].left - pos[b].left); });
  }
  window.amRidimensiona = function(){
    var w = wrap(); if(!w || !chi()) return;
    if(rid){ fineRid(true); return; }
    leggiOriginali();
    var L = carica(chi());
    rid = { k: chi(), prima: copia(L), L: L };
    if(!L.p && !unaColonna()){ daQuelloCheSiVede(L); applicaA(w, L); osserva(w, L); }
    w.classList.add("am-rid"); barraRid().hidden = false; document.documentElement.classList.add("am-rid-on");
    w.querySelectorAll(".am-chiuso").forEach(function(c){ c.classList.add("am-aperto"); });   /* i chiusi si aprono, così si vede cosa si sistema */
    applicaA(w, L); zoom(); suono("paper");
    var sez = document.getElementById("scheda") || w; try { w.scrollIntoView({ block: "start" }); scrollBy(0, -90); } catch(e){}
    window.addEventListener("resize", maniglie);
    if(window.ResizeObserver){ ro = new ResizeObserver(function(){ maniglie(); }); ro.observe(w); }
    var b = document.getElementById("am-rbtn"); if(b) b.classList.add("on");
    setTimeout(chiediTutorial, 350);
  };
  window.amSistemaAttivo = function(){ return !!rid; };
  function fineRid(tieni){
    if(!rid) return;
    var k = rid.k, L = tieni ? rid.L : rid.prima, cambiato = !uguale(rid.L, rid.prima);
    var w = wrap(); togliManiglie(); if(w) w.classList.remove("am-rid");
    var b = document.getElementById("am-rbar"); if(b) b.hidden = true;
    document.documentElement.classList.remove("am-rid-on");
    var bt = document.getElementById("am-rbtn"); if(bt) bt.classList.remove("on");
    rid = null; zoom();
    if(tieni && cambiato){ scrivi(k, L); applica(); salvaOnline(k); suono("on"); }
    else applica();
    try { document.dispatchEvent(new CustomEvent("tcj-am-fine")); } catch(e){}
  }
  /* trascinamento delle maniglie (mouse e dita); le misure sullo schermo vanno divise per lo zoom */
  var rt = null;
  document.addEventListener("pointerdown", function(e){
    var m = e.target.closest && e.target.closest(".am-rlayer .am-rm"); if(!m || !rid) return;
    if(e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    var k = m.parentElement.getAttribute("data-k"), w = wrap(), c = w.querySelector('[data-pz="' + k + '"]'); if(!c) return;
    var cr = c.getBoundingClientRect(), z = zs();
    rt = { m: m, c: c, k: k, d: m.getAttribute("data-d"), id: e.pointerId, x0: e.clientX, y0: e.clientY, w0: cr.width, h0: cr.height, z: z, U: unaColonna() ? 38 : passo(w), gap: gapDi(w), gx: e.clientX - cr.left, gy: e.clientY - cr.top, nat: 0 };
    if(rt.d !== "mv"){   /* altezza del contenuto, per capire quando si torna ad «auto» */
      var hs = c.style.height, mh = c.style.maxHeight, mn = c.style.minHeight; c.style.height = ""; c.style.maxHeight = ""; c.style.minHeight = ""; c.classList.remove("am-hx", "am-alt-m", "am-alt-c");
      rt.nat = Math.max(1, Math.ceil((c.offsetHeight + rt.gap) / rt.U)); c.style.height = hs; c.style.maxHeight = mh; c.style.minHeight = mn; applicaA(w, rid.L);
    }
    try { m.setPointerCapture(e.pointerId); } catch(_){}
    c.classList.add("am-rid-now"); document.documentElement.classList.add("am-rid-drag"); if(rt.d === "mv") document.documentElement.classList.add("am-rid-mv");
    maniglie(); scorriRid();
  });
  /* scorrimento automatico vicino ai bordi della finestra mentre si sposta */
  function scorriRid(){
    if(!rt) return;
    var v = 0; if(rt.y != null){ if(rt.y < 80) v = -Math.ceil((80 - rt.y) / 5); else if(rt.y > innerHeight - 80) v = Math.ceil((rt.y - innerHeight + 80) / 5); }
    if(v){ scrollBy(0, v); if(rt.d === "mv") sposta(); maniglie(); }
    rt.raf = requestAnimationFrame(scorriRid);
  }
  function sposta(){
    var L = rid.L, k = rt.k, w = wrap(); if(!L.p) return;
    var wr = w.getBoundingClientRect(), q = L.p[k], Us = rt.U * rt.z;
    rt.c.style.transform = "";
    q.c = Math.max(1, Math.min(N + 1 - q.s, Math.round((rt.x - rt.gx - wr.left) / Us) + 1));
    /* il posto nell'ordine: dopo tutti i riquadri che cominciano più in alto del punto in cui lo stai portando */
    var cima = (rt.y - rt.gy - wr.top) / Us, resto = L.o.filter(function(x){ return x !== k; }), i = 0;
    for(; i < resto.length; i++){
      var el = w.querySelector('[data-pz="' + resto[i] + '"]');
      var yy = el && el.offsetParent ? (el._amY || 0) : -1;
      if(yy > cima + .3) break;
    }
    resto.splice(i, 0, k);
    var cambio = resto.join() !== L.o.join() || q._c !== q.c; q._c = q.c;
    if(cambio){ L.o = resto; applicaA(w, L); }
    var c = rt.c, r = c.getBoundingClientRect();
    c.style.transform = "translate(" + ((rt.x - rt.gx - r.left) / rt.z) + "px," + ((rt.y - rt.gy - r.top) / rt.z) + "px)";
  }
  document.addEventListener("pointermove", function(e){
    if(!rt || e.pointerId !== rt.id) return; e.preventDefault();
    rt.x = e.clientX; rt.y = e.clientY;
    var L = rid.L, k = rt.k, dx = e.clientX - rt.x0, dy = e.clientY - rt.y0, Us = rt.U * rt.z;
    if(rt.d === "mv"){ if(unaColonna()) muoviUna(); else sposta(); maniglie(); return; }
    if(rt.d !== "s" && !unaColonna()){
      var sp = Math.max(SP_MIN, Math.min(N, Math.round((rt.w0 + dx + rt.gap * rt.z) / Us)));
      if(L.p){ L.p[k].s = sp; L.p[k].c = Math.min(L.p[k].c, N + 1 - sp); L.s[k] = sp; }
      else { var def = DEF_W[k] === "f" ? N : N / 2; if(sp === def && L.w[k] === DEF_W[k]) delete L.s[k]; else L.s[k] = sp; }
    }
    if(rt.d !== "e"){
      var hq = Math.max(H_MIN, Math.min(H_MAX, Math.round((rt.h0 + dy + rt.gap * rt.z) / Us)));
      if(hq === rt.nat) delete L.h[k];        /* quanto il contenuto: torna ad altezza automatica */
      else { L.h[k] = hq; L.x[k] = false; }
    }
    applicaA(wrap(), L); zoom();
  }, { passive: false });
  /* da telefono: si sposta solo su e giù nell'ordine */
  function muoviUna(){
    var L = rid.L, k = rt.k, w = wrap(), resto = L.o.filter(function(x){ return x !== k; }), i = 0;
    for(; i < resto.length; i++){ var el = w.querySelector('[data-pz="' + resto[i] + '"]'); if(!el || !el.offsetParent) continue; var r = el.getBoundingClientRect(); if(rt.y < r.top + r.height / 2) break; }
    resto.splice(i, 0, k); if(resto.join() !== L.o.join()){ L.o = resto; applicaA(w, L); }
  }
  function lasciaRid(e){
    if(!rt || (e && e.pointerId !== rt.id)) return;
    cancelAnimationFrame(rt.raf); rt.c.style.transform = "";
    rt.c.classList.remove("am-rid-now"); document.documentElement.classList.remove("am-rid-drag", "am-rid-mv"); rt = null; zoom(); suono("paper");
  }
  document.addEventListener("pointerup", lasciaRid);
  document.addEventListener("pointercancel", lasciaRid);
  document.addEventListener("dblclick", function(e){
    var m = e.target.closest && e.target.closest(".am-rlayer .am-rm"); if(!m || !rid) return;
    var k = m.parentElement.getAttribute("data-k"), d = m.getAttribute("data-d"), L = rid.L;
    if(d === "e" || d === "se"){ var def = DEF_W[k] === "f" ? N : N / 2; delete L.s[k]; L.w[k] = DEF_W[k]; if(L.p){ L.p[k].s = def; L.p[k].c = Math.min(L.p[k].c, N + 1 - def); } }
    if(d === "s" || d === "se") delete L.h[k];
    applicaA(wrap(), L); zoom(); suono("paper");
  });
  /* ================= ✥ Componi (17/12/2026, sera): si sistema una COPIA semplificata della scheda ================= */
  /* Per non far fatica al sito, mentre si sistema non si tocca la scheda vera: si apre una schermata con una copia leggera
     (un rettangolo per ogni riquadro, con nome e misura, sulla griglia di quadretti). Si spostano e ridimensionano quelli;
     con «💾 Salva impostazioni» la scheda vera copia la disposizione della copia, una volta sola. */
  var ed = null;   /* { k, L, prima, nat: {k: quadretti auto}, w0: {k: larghezza misurata}, U, gap, z } */
  function apriClone(){
    var w = wrap(); if(!w || !chi() || ed) return;
    leggiOriginali();
    var L = carica(chi()), prima = copia(L), uno = unaColonna();
    /* misure dalla scheda vera, una volta sola */
    var U = uno ? 38 : passo(w), gap = gapDi(w), nat = {}, w0 = {}, vis = {};
    KEYS.forEach(function(k){
      var c = w.querySelector('[data-pz="' + k + '"]');
      vis[k] = !!c;   /* anche i riquadri nascosti in questo momento (pagine da telefono, modalità combattimento) */
      if(!c || !c.offsetParent){ if(c){ nat[k] = 6; w0[k] = spanDi(L, k); } return; }
      var hs = c.style.height, mh = c.style.maxHeight, mn = c.style.minHeight; c.style.height = ""; c.style.maxHeight = ""; c.style.minHeight = "";
      nat[k] = Math.max(1, Math.ceil((c.offsetHeight + gap) / U)); w0[k] = Math.max(1, Math.round((c.offsetWidth + gap) / U));
      c.style.height = hs; c.style.maxHeight = mh; c.style.minHeight = mn;
    });
    if(!L.p){
      /* la posizione libera parte da quella che si vede adesso */
      var wr = w.getBoundingClientRect(), pos = {};
      KEYS.forEach(function(k){
        var c = w.querySelector('[data-pz="' + k + '"]'), sp = spanDi(L, k), r = c && c.offsetParent ? c.getBoundingClientRect() : null;
        pos[k] = { c: Math.max(1, Math.min(N + 1 - sp, r ? Math.round((r.left - wr.left) / U) + 1 : 1)), top: r ? r.top : 1e9, left: r ? r.left : 0 };
      });
      L.p = {}; KEYS.forEach(function(k){ var sp = spanDi(L, k); L.p[k] = { c: uno ? 1 : pos[k].c, s: sp }; L.s[k] = sp; });
      L.o = L.o.slice().sort(function(a, b){ return (pos[a].top - pos[b].top) || (pos[a].left - pos[b].left); });
    }
    ed = { storia: [], avanti: [], auto: {}, k: chi(), L: L, prima: prima, nat: nat, w0: w0, vis: vis, U: U, gap: gap, uno: uno, W: uno ? w.clientWidth : N * U - gap };
    var ov = document.createElement("div"); ov.className = "am-ed2"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Componi la scheda");
    ov.innerHTML = '<div class="am-ed2-top"><b>✥ Componi la scheda</b><span>Sposta e ridimensiona i rettangoli: la scheda vera cambia quando salvi.</span></div>'
      + '<div class="am-ed2-area"><div class="am-ed2-tela"></div></div>'
      + '<div class="am-rbar am-ed2-bar" role="toolbar" aria-label="Componi la scheda">'
      + '<span class="am-z"><button type="button" class="bk-btn" data-r="z-" aria-label="Rimpicciolisci">🔍−</button><span class="am-z-et">100%</span><button type="button" class="bk-btn" data-r="z+" aria-label="Ingrandisci">🔍+</button></span><span class="am-sp"></span>'
      + '<button type="button" class="bk-btn" data-r="undo" title="Annulla l\'ultima mossa (Ctrl+Z)" aria-label="Annulla l\'ultima mossa">↶ Indietro</button><button type="button" class="bk-btn" data-r="redo" title="Rifai (Ctrl+Y)" aria-label="Rifai">↷</button>'
      + '<button type="button" class="bk-btn" data-r="tut" title="Tutorial" aria-label="Tutorial">🎓</button><button type="button" class="bk-btn" data-r="reset">↺ Originale</button><button type="button" class="bk-btn" data-r="annulla">✕ Esci senza salvare</button><button type="button" class="bk-btn am-prim" data-r="ok">💾 Salva impostazioni</button></div>';
    document.body.appendChild(ov); document.documentElement.classList.add("am-ed2-on");
    ed.ov = ov; ed.tela = ov.querySelector(".am-ed2-tela"); ed.area = ov.querySelector(".am-ed2-area");
    /* zoom di partenza: la copia entra in larghezza */
    var spazio = ed.area.clientWidth - 40; zi = 2; while(zi < ZOOM.length - 1 && ed.W * ZOOM[zi] > spazio) zi++;   /* si parte dal 70% (o meno, se serve per farla entrare) */
    disegnaClone(true); zoomClone(); tastiStoria();
    ov.addEventListener("click", function(e){
      var t = e.target.closest("[data-r]"); if(!t) return; var a = t.getAttribute("data-r");
      if(a === "ok") chiudiClone(true); else if(a === "annulla") chiudiClone(false);
      else if(a === "tut"){ if(!tut) tutorial(); }
      else if(a === "undo") indietro(); else if(a === "redo") rifai();
      else if(a === "z-" || a === "z+"){ zi = Math.max(0, Math.min(ZOOM.length - 1, zi + (a === "z-" ? 1 : -1))); zoomClone(); suono("paper"); }
      else { ricorda(); var o = originale(); KEYS.forEach(function(k){ o.x[k] = ed.L.x[k]; o.a[k] = ed.L.a[k]; }); o.p = {}; var cx = {}; KEYS.forEach(function(k){ var sp = spanDi(o, k); o.p[k] = { c: 1, s: sp }; o.s[k] = sp; });
        /* come all'inizio: le mezze righe una accanto all'altra */
        var col = 1; o.o.forEach(function(k){ var sp = o.p[k].s; if(col + sp - 1 > N) col = 1; o.p[k].c = ed.uno ? 1 : col; col += sp; if(col > N) col = 1; });
        ed.L = o; disegnaClone(); suono("paper"); }
    });
    suono("paper");
    setTimeout(chiediTutorial, 300);
  }
  /* ↶ / ↷: ogni mossa (spostare, allargare, allungare, doppio clic, Originale) si può annullare una alla volta */
  function istantanea(){ return JSON.stringify({ L: ed.L, auto: ed.auto }); }
  function ricorda(){ if(!ed) return; ed.storia.push(istantanea()); if(ed.storia.length > 80) ed.storia.shift(); ed.avanti = []; tastiStoria(); }
  function ripristina(j){ var o = JSON.parse(j); ed.L = o.L; ed.auto = o.auto || {}; disegnaClone(); tastiStoria(); suono("paper"); }
  function indietro(){ if(!ed || !ed.storia.length) return; ed.avanti.push(istantanea()); ripristina(ed.storia.pop()); }
  function rifai(){ if(!ed || !ed.avanti.length) return; ed.storia.push(istantanea()); ripristina(ed.avanti.pop()); }
  function tastiStoria(){ if(!ed) return; var u = ed.ov.querySelector('[data-r="undo"]'), r = ed.ov.querySelector('[data-r="redo"]'); if(u) u.disabled = !ed.storia.length; if(r) r.disabled = !ed.avanti.length; }
  document.addEventListener("keydown", function(e){
    if(!ed || tut || !(e.ctrlKey || e.metaKey)) return;
    var k = e.key.toLowerCase();
    if(k === "z" && !e.shiftKey){ e.preventDefault(); indietro(); }
    else if(k === "y" || (k === "z" && e.shiftKey)){ e.preventDefault(); rifai(); }
  });
  /* altezza in quadretti di un rettangolo: quella scelta, o una stima di quella del contenuto */
  function altezzaQ(k){
    var L = ed.L; if(L.x[k]) return 1;
    if(L.h[k]) return L.h[k];
    var n = ed.nat[k] || 4, sp = ed.uno ? N : L.p[k].s, w0 = ed.w0[k] || sp;
    if(!ed.uno && sp !== w0) n = Math.max(2, Math.round(n * Math.sqrt(w0 / sp)));
    return n;
  }
  /* dove va ogni rettangolo, solo coi numeri (nessuna misura sulla pagina): ognuno il più in alto possibile nelle sue colonne */
  function impila(ordine, salta){
    var L = ed.L, sky = [], i, pos = {}, alto = 0;
    for(i = 0; i < N; i++) sky.push(0);
    ordine.forEach(function(k){
      if(!ed.vis[k] || k === salta) return;
      var q = L.p[k], c = ed.uno ? 1 : q.c, sp = ed.uno ? N : q.s, n = altezzaQ(k), y = 0;
      for(i = c - 1; i < c - 1 + sp; i++) y = Math.max(y, sky[i]);
      for(i = c - 1; i < c - 1 + sp; i++) sky[i] = y + n;
      pos[k] = { c: c, sp: sp, n: n, y: y }; alto = Math.max(alto, y + n);
    });
    return { pos: pos, alto: alto };
  }
  function disegnaClone(primo){
    var L = ed.L, U = ed.U, gap = ed.gap, P = impila(L.o), mv = ct && ct.d === "mv" ? ct.k : "";
    ed.tela.style.width = ed.W + "px"; ed.tela.style.setProperty("--am-q", U + "px");
    L.o.forEach(function(k){
      var p = P.pos[k]; if(!p) return;
      var f = ed.tela.querySelector('.am-rf[data-k="' + k + '"]');
      if(!f){
        f = document.createElement("div"); f.className = "am-rf am-t2"; f.setAttribute("data-k", k);
        f.innerHTML = '<div class="am-t2-n"><span>' + INFO[k][1] + '</span> ' + esc(INFO[k][2]) + '</div><span class="am-rm am-rm-mv" data-d="mv" title="Trascina per spostare">✥</span>'
          + '<span class="am-rm am-rm-e" data-d="e" title="Larghezza"></span><span class="am-rm am-rm-s" data-d="s" title="Altezza"></span><span class="am-rm am-rm-se" data-d="se" title="Larghezza e altezza"></span><span class="am-rm-et"></span>';
        ed.tela.appendChild(f);
      }
      var x = ed.uno ? 0 : (p.c - 1) * U, y = p.y * U, w = ed.uno ? ed.W : p.sp * U - gap, h = Math.max(24, p.n * U - gap);
      if(k === mv){
        /* quello che stai spostando segue il puntatore; l'alone luminoso mostra dove andrà, grande com'è adesso */
        var g = ed.alone || (ed.alone = ed.tela.appendChild(Object.assign(document.createElement("div"), { className: "am-alone" })));
        g.hidden = false; g.style.left = x + "px"; g.style.top = y + "px"; g.style.width = w + "px"; g.style.height = h + "px";
        f.style.width = w + "px"; f.style.height = h + "px";
      } else {
        f.style.left = x + "px"; f.style.top = y + "px"; f.style.width = w + "px"; f.style.height = h + "px";
      }
      f.classList.toggle("now", !!(ct && ct.k === k)); f.classList.toggle("auto", !L.h[k]);
      f.querySelector(".am-rm-et").textContent = (ed.uno ? "" : p.sp + " × ") + (L.h[k] ? L.h[k] : "≈" + p.n + " auto");
      f._y = p.y;
    });
    if(!mv && ed.alone) ed.alone.hidden = true;
    /* durante lo spostamento la tela non si accorcia (niente salti dello scorrimento) */
    var hh = P.alto * U + 80; if(ct) hh = Math.max(hh, parseFloat(ed.tela.style.height) || 0);
    ed.tela.style.height = hh + "px";
    if(primo) zoomClone();
  }
  function zoomClone(){
    if(!ed) return;
    var z = ed.uno ? 1 : ZOOM[zi];
    ed.z = z; ed.tela.style.zoom = String(z);   /* zoom vero: la copia occupa davvero meno spazio */
    ed.tela.style.setProperty("--am-lw", (1 / z).toFixed(2) + "px");
    var et = ed.ov.querySelector(".am-z-et"); if(et) et.textContent = Math.round(z * 100) + "%";
  }
  function chiudiClone(salva){
    if(!ed) return;
    var k = ed.k, L = ed.L, cambiato = !uguale(L, ed.prima);
    if(tut){ tut.remove(); tut = null; }
    /* 17/12/2026: la scheda vera prende ESATTAMENTE le misure della copia: anche le sezioni «auto» restano alte come le
       vedi; se il contenuto è più lungo, dentro si scende con la rotella e la barra laterale */
    if(salva){ KEYS.forEach(function(x){ if(ed.vis[x] && !L.x[x] && !L.h[x] && !ed.auto[x]) L.h[x] = altezzaQ(x); }); cambiato = !uguale(L, ed.prima); }
    if(salva && cambiato){
      ed.ov.querySelector(".am-ed2-bar").innerHTML = '<span class="am-ed2-salvo">💾 Salvo le impostazioni e sistemo la scheda…</span>';
      setTimeout(function(){
        scrivi(k, L); applica(); salvaOnline(k); suono("on");
        if(ed){ ed.ov.remove(); ed = null; } document.documentElement.classList.remove("am-ed2-on");
        try { document.dispatchEvent(new CustomEvent("tcj-am-fine")); } catch(e){}
      }, 60);
      return;
    }
    ed.ov.remove(); ed = null; document.documentElement.classList.remove("am-ed2-on");
    try { document.dispatchEvent(new CustomEvent("tcj-am-fine")); } catch(e){}
  }
  /* trascinamento nella copia: solo numeri e rettangoli, niente scheda vera */
  var ct = null;
  document.addEventListener("pointerdown", function(e){
    if(!ed) return;
    var m = e.target.closest && e.target.closest(".am-ed2 .am-rm"); var f = m ? m.parentElement : (e.target.closest && e.target.closest(".am-ed2 .am-t2"));
    if(!f) return; if(e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    var k = f.getAttribute("data-k"), r = f.getBoundingClientRect();
    ed.prova = istantanea();
    ct = { f: f, k: k, d: m ? m.getAttribute("data-d") : "mv", id: e.pointerId, x0: e.clientX, y0: e.clientY, w0: r.width, h0: r.height, gx: e.clientX - r.left, gy: e.clientY - r.top, nat: altezzaQ(k) };
    if(ed.L.h[k]){ var hh = ed.L.h[k]; delete ed.L.h[k]; ct.nat = altezzaQ(k); ed.L.h[k] = hh; }
    try { (m || f).setPointerCapture(e.pointerId); } catch(_){}
    document.documentElement.classList.add("am-rid-drag"); if(ct.d === "mv") document.documentElement.classList.add("am-rid-mv");
    f.classList.add("now");
  });
  document.addEventListener("pointermove", function(e){
    if(!ct || e.pointerId !== ct.id || !ed) return; e.preventDefault();
    var L = ed.L, k = ct.k, z = ed.z, Us = ed.U * z, dx = e.clientX - ct.x0, dy = e.clientY - ct.y0;
    if(ct.d === "mv"){
      var tr = ed.tela.getBoundingClientRect(), q = L.p[k];
      /* il rettangolo segue il puntatore senza animazioni */
      ct.f.style.left = ((e.clientX - ct.gx - tr.left) / z) + "px"; ct.f.style.top = ((e.clientY - ct.gy - tr.top) / z) + "px";
      var nc = ed.uno ? 1 : Math.max(1, Math.min(N + 1 - q.s, Math.round((e.clientX - ct.gx - tr.left) / Us) + 1));
      /* il posto nell'ordine si calcola sugli ALTRI rettangoli (senza quello che sposti): così non oscilla */
      var cima = (e.clientY - ct.gy - tr.top) / Us, resto = L.o.filter(function(x){ return x !== k; }), Pa = impila(resto), i = 0;
      for(; i < resto.length; i++){ var pa = Pa.pos[resto[i]]; if(!pa) continue; var tocca = ed.uno || (pa.c < nc + q.s && nc < pa.c + pa.sp); if(pa.y > cima + .5 && (tocca || pa.y > cima + 2)) break; }
      resto.splice(i, 0, k);
      if(resto.join() !== L.o.join() || nc !== q.c){ L.o = resto; q.c = nc; disegnaClone(); }
      scorriArea(e.clientY);
      return;
    }
    if(ct.d !== "s" && !ed.uno){ var sp = Math.max(SP_MIN, Math.min(N, Math.round((ct.w0 + dx + ed.gap * z) / Us))); L.p[k].s = sp; L.p[k].c = Math.min(L.p[k].c, N + 1 - sp); L.s[k] = sp; }
    if(ct.d !== "e"){ var hq = Math.max(H_MIN, Math.min(H_MAX, Math.round((ct.h0 + dy + ed.gap * z) / Us))); delete ed.auto[k]; if(hq === ct.nat) delete L.h[k]; else { L.h[k] = hq; L.x[k] = false; } }
    disegnaClone();
  }, { passive: false });
  function scorriArea(y){ var a = ed.area, r = a.getBoundingClientRect(); if(y < r.top + 60) a.scrollTop -= 14; else if(y > r.bottom - 60) a.scrollTop += 14; }
  function lasciaClone(e){
    if(!ct || (e && e.pointerId !== ct.id)) return;
    ct.f.style.transform = ""; ct.f.classList.remove("now"); ct = null;
    if(ed && ed.alone) ed.alone.hidden = true;
    if(ed && ed.prova && ed.prova !== istantanea()){ ed.storia.push(ed.prova); if(ed.storia.length > 80) ed.storia.shift(); ed.avanti = []; tastiStoria(); }
    if(ed) ed.prova = null;
    document.documentElement.classList.remove("am-rid-drag", "am-rid-mv"); if(ed) disegnaClone(); suono("paper");
  }
  document.addEventListener("pointerup", lasciaClone); document.addEventListener("pointercancel", lasciaClone);
  document.addEventListener("dblclick", function(e){
    if(!ed) return; var m = e.target.closest && e.target.closest(".am-ed2 .am-rm"); if(!m) return;
    var k = m.parentElement.getAttribute("data-k"), d = m.getAttribute("data-d"), L = ed.L;
    /* il doppio clic arriva dopo due clic che non hanno cambiato niente: ricordo lo stato di prima */
    ricorda();
    if(d === "e" || d === "se"){ var def = DEF_W[k] === "f" ? N : N / 2; delete L.s[k]; L.w[k] = DEF_W[k]; L.p[k].s = def; L.p[k].c = Math.min(L.p[k].c, N + 1 - def); }
    if(d === "s" || d === "se"){ delete L.h[k]; ed.auto[k] = true; }   /* «auto» scelto apposta: resta alto quanto il contenuto */
    disegnaClone(); suono("paper");
  });
  /* «✥ Componi» (sito della scheda) e «⤡ Sistema» aprono la copia; sul sito completo non si modifica */
  window.amRidimensiona = function(){ if(!SCHEDA) return; if(ed) chiudiClone(true); else apriClone(); };
  window.amSistemaAttivo = function(){ return !!ed; };
  /* ================= 🎓 Tutorial (17/12/2026) ================= */
  /* A ogni «⤡ Sistema» / «✥ Componi» un piccolo pop-up chiede se si vuole il tutorial (si può dire «non chiederlo più»).
     Il tutorial illumina un pezzo alla volta sulla scheda vera e una manina mostra il gesto da fare. */
  function chiediTutorial(){
    if(!ed) return;
    try { if(localStorage.getItem("tcj-am-tut") === "mai") return; } catch(e){}
    var d = document.createElement("div"); d.className = "am-tq"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true");
    d.innerHTML = '<div class="am-tq-box"><div class="am-tq-t">🎓 Vuoi il tutorial?</div><p>Ti mostro in un minuto come si sistema adesso la scheda: spostare i riquadri, cambiarne la grandezza, i quadretti e lo zoom.</p>'
      + '<label class="am-tq-mai"><input type="checkbox"> Non chiedermelo più</label>'
      + '<div class="am-tq-az"><button type="button" class="bk-btn" data-t="no">No, grazie</button><button type="button" class="bk-btn am-prim" data-t="si">Sì, mostrami</button></div></div>';
    document.body.appendChild(d); requestAnimationFrame(function(){ d.classList.add("on"); });
    d.addEventListener("click", function(e){
      var b = e.target.closest("[data-t]"); if(!b) return;
      try { if(d.querySelector("input").checked) localStorage.setItem("tcj-am-tut", "mai"); } catch(er){}
      d.remove(); if(b.getAttribute("data-t") === "si") tutorial();
    });
    setTimeout(function(){ var b = d.querySelector('[data-t="si"]'); if(b) b.focus(); }, 50);
  }
  window.amTutorial = function(){ if(!ed) window.amRidimensiona(); setTimeout(tutorial, 400); };
  var tut = null;
  function primoRiquadro(){
    var fs = [].slice.call(document.querySelectorAll(".am-ed2 .am-rf"));
    fs.sort(function(a, b){ var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return (Math.abs(ra.top - 140) - Math.abs(rb.top - 140)); });
    return fs.filter(function(f){ var r = f.getBoundingClientRect(); return r.top > 60 && r.top < innerHeight - 200 && r.width > 120; })[0] || fs[0];
  }
  function tutorial(){
    if(!ed) return;
    var f0 = primoRiquadro(), nome = f0 ? INFO[f0.getAttribute("data-k")][2] : "un riquadro";
    var q = function(sel){ return function(){ var f = primoRiquadro(); return f ? f.querySelector(sel) : null; }; };
    var passi = [
      { el: function(){ return document.querySelector(".am-ed2-tela"); }, t: "Una copia leggera della scheda", x: "Qui non tocchi la scheda vera: ogni rettangolo è una sua sezione, con nome e misura. Sistemi la copia, poi con <b>💾 Salva impostazioni</b> la scheda vera prende la stessa disposizione.<br>Sullo sfondo i <b>quadretti</b>: la scheda è larga <b>24 quadretti</b> e alta quanti ne servono.", g: "" },
      { el: q(".am-rm-mv"), t: "✥ Spostare un riquadro", x: "Tieni premuta la maniglia <b>✥</b> in alto a sinistra e trascina il riquadro dove vuoi. Gli altri si spostano per fargli posto. Puoi anche mettere due riquadri uno sotto l'altro accanto a uno più alto.", g: "xy" },
      { el: q(".am-rm-e"), t: "↔ Larghezza", x: "Trascina il <b>bordo destro</b> per allargare o stringere il riquadro, a scatti di un quadretto. Mezza scheda sono 12 quadretti, tutta la scheda 24.", g: "x" },
      { el: q(".am-rm-s"), t: "↕ Altezza", x: "Trascina il <b>bordo in basso</b> per allungarlo o accorciarlo. Se lo fai più basso del contenuto, dentro si scorre con la rotella del mouse o col dito. Se lo porti all'altezza del contenuto torna «auto».", g: "y" },
      { el: q(".am-rm-se"), t: "⤡ Tutte e due insieme", x: "Il <b>pallino nell'angolo</b> cambia larghezza e altezza insieme, in diagonale.", g: "xy" },
      { el: q(".am-rm-et"), t: "La misura", x: "Qui leggi la grandezza del riquadro: <b>larghezza × altezza</b> in quadretti. «≈ auto» vuol dire alto quanto il suo contenuto (nella copia è una stima). <br>Un <b>doppio clic</b> su una maniglia rimette quella misura com'era.", g: "" },
      { el: function(){ return document.querySelector(".am-ed2 .am-z"); }, t: "🔍 Vedere tutta la copia", x: "Con <b>🔍−</b> la copia si rimpicciolisce, così la vedi quasi tutta; con <b>🔍+</b> torna grande.", g: "tap" },
      { el: function(){ return document.querySelector('.am-ed2 [data-r="undo"]'); }, t: "↶ Tornare indietro", x: "Hai sbagliato una mossa? <b>↶ Indietro</b> (o Ctrl+Z) la annulla, una alla volta, fino all'inizio. <b>↷</b> (o Ctrl+Y) la rifà.", g: "tap" },
      { el: function(){ return document.querySelector('.am-ed2 [data-r="reset"]'); }, t: "↺ Originale ed Esci", x: "<b>↺ Originale</b> rimette la copia come la scheda di partenza (si può annullare con ↶). <b>✕ Esci senza salvare</b> (o il tasto Esc) chiude senza cambiare niente.", g: "" },
      { el: function(){ return document.querySelector('.am-ed2 [data-r="ok"]'); }, t: "💾 Salva impostazioni", x: "Quando ti piace, premi <b>💾 Salva impostazioni</b>: la scheda vera copia la disposizione e la salva sulla tua scheda (e online, se il salvataggio è collegato).<br>Il tutorial lo ritrovi da <b>🎓</b> nella barra in basso.", g: "tap" }
    ];
    if(unaColonna()) passi.splice(2, 1);
    var i = 0, ov = document.createElement("div"); ov.className = "am-tut";
    ov.innerHTML = '<div class="am-tut-luce"></div><div class="am-tut-mano" aria-hidden="true">👆</div><div class="am-tut-box" role="dialog" aria-live="polite"><div class="am-tut-n"></div><div class="am-tut-t"></div><div class="am-tut-x"></div><div class="am-tut-az"><button type="button" class="bk-btn" data-u="esci">Chiudi</button><span class="am-sp"></span><button type="button" class="bk-btn" data-u="ind">← Indietro</button><button type="button" class="bk-btn am-prim" data-u="av">Avanti →</button></div></div>';
    document.body.appendChild(ov); tut = ov;
    var luce = ov.querySelector(".am-tut-luce"), mano = ov.querySelector(".am-tut-mano"), box = ov.querySelector(".am-tut-box");
    function mostra(){
      var P = passi[i], el = P.el();
      ov.querySelector(".am-tut-n").textContent = "Passo " + (i + 1) + " di " + passi.length;
      ov.querySelector(".am-tut-t").textContent = P.t; ov.querySelector(".am-tut-x").innerHTML = P.x;
      ov.querySelector('[data-u="ind"]').disabled = i === 0;
      ov.querySelector('[data-u="av"]').textContent = i === passi.length - 1 ? "✓ Ho capito" : "Avanti →";
      if(el && el.scrollIntoView && i > 0 && i < 6){ var r0 = el.getBoundingClientRect(); if(r0.top < 80 || r0.bottom > innerHeight - 220) el.scrollIntoView({ block: "center" }); }
      setTimeout(function(){
        var r = el ? el.getBoundingClientRect() : { left: innerWidth / 2 - 100, top: innerHeight / 2 - 60, width: 200, height: 120 };
        var pad = i === 0 ? 4 : 8, L = r.left - pad, T = Math.max(4, r.top - pad), W = r.width + pad * 2, H = Math.min(innerHeight - T - 4, r.height + pad * 2);
        luce.style.left = L + "px"; luce.style.top = T + "px"; luce.style.width = W + "px"; luce.style.height = H + "px";
        /* la manina fa il gesto sul pezzo illuminato */
        mano.className = "am-tut-mano" + (P.g ? " g-" + P.g : ""); mano.hidden = !P.g;
        mano.style.left = (r.left + r.width / 2 - 6) + "px"; mano.style.top = (r.top + Math.min(r.height, 60) / 2 - 4) + "px";
        if(P.g === "y" || P.g === "x"){ mano.style.left = (r.left + r.width / 2 - 6) + "px"; mano.style.top = (r.top + r.height / 2 - 4) + "px"; }
        /* il riquadro con la spiegazione sta dove c'è posto */
        var bw = Math.min(360, innerWidth - 24), bx = Math.max(12, Math.min(innerWidth - bw - 12, r.left + r.width / 2 - bw / 2));
        box.style.width = bw + "px"; box.style.left = bx + "px";
        var sotto = innerHeight - (T + H), sopra = T;
        if(i === 0 || (sotto < 230 && sopra < 230)){ box.style.top = ""; box.style.bottom = "90px"; }
        else if(sotto >= 230){ box.style.bottom = ""; box.style.top = Math.min(innerHeight - 230, T + H + 12) + "px"; }
        else { box.style.bottom = ""; box.style.top = Math.max(8, T - 12 - box.offsetHeight) + "px"; }
      }, 60);
    }
    function esci(){ if(tut){ tut.remove(); tut = null; } window.removeEventListener("resize", mostra); window.removeEventListener("scroll", ridisegna, true); }
    function ridisegna(){ clearTimeout(ridisegna.t); ridisegna.t = setTimeout(mostra, 80); }
    ov.addEventListener("click", function(e){
      var b = e.target.closest("[data-u]"); if(!b) return; var u = b.getAttribute("data-u");
      if(u === "esci") esci(); else if(u === "ind"){ i = Math.max(0, i - 1); mostra(); } else { if(i === passi.length - 1) esci(); else { i++; mostra(); } }
      suono("paper");
    });
    document.addEventListener("keydown", function k(e){ if(!tut){ document.removeEventListener("keydown", k); return; } if(e.key === "Escape"){ e.stopPropagation(); esci(); } else if(e.key === "ArrowRight"){ ov.querySelector('[data-u="av"]').click(); } else if(e.key === "ArrowLeft" && i > 0){ i--; mostra(); } }, true);
    window.addEventListener("resize", mostra); window.addEventListener("scroll", ridisegna, true);
    mostra(); setTimeout(function(){ ov.querySelector('[data-u="av"]').focus(); }, 80);
  }

  document.addEventListener("keydown", function(e){ if(e.key === "Escape" && !tut){ if(ed && !ct) chiudiClone(false); else if(rid && !rt) fineRid(false); } });
  window.addEventListener("resize", function(){ clearTimeout(window._amRs); window._amRs = setTimeout(function(){ if(rid){ applicaA(wrap(), rid.L); zoom(); } else applica(); }, 150); });
  /* il tasto «⤡ Sistema» accanto a «✎ Modifica area» */
  function tasto(){
    if(!SCHEDA) return;
    var am = document.getElementById("am-btn"); if(!am || document.getElementById("am-rbtn")) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "bk-btn am-rbtn"; b.id = "am-rbtn"; b.textContent = "⤡ Sistema";
    b.title = "Sposta i riquadri e trascina i loro bordi per cambiarne la grandezza";
    b.addEventListener("click", function(){ window.amRidimensiona(); });
    am.parentNode.insertBefore(b, am.nextSibling);
  }
  function salvaOnline(k){
    var g = window.ghSync;
    if(g && g.salvaSeLibero && g.collegato && g.collegato(k)){
      stato("✓ Scheda sistemata · ☁ la carico online…");
      g.salvaSeLibero(k).then(function(r){
        if(r === "ok") stato("✓ Scheda sistemata, salvata anche online ☁");
        else if(r === "occupato") stato("✓ Scheda sistemata · premi «☁ Salva online» quando ha finito di sincronizzare");
        else if(r === "errore") stato("✓ Scheda sistemata su questo dispositivo · online non è riuscito");
      });
    } else stato("✓ Scheda sistemata su questo dispositivo");
  }

  /* le larghezze originali si leggono subito, prima che qualcuno le cambi */
  try { leggiOriginali(); } catch(e){}
  function avvio(){ try { applica(); tasto(); } catch(e){} }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", avvio); else avvio();
})();
