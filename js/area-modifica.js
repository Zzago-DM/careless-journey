/* ✥ Componi — ogni player dispone a modo suo i riquadri della scheda, dal sito della scheda (tcj-schede).
   Sul sito completo la scheda resta com'è stata pensata: questo file rimette solo l'ordine originale.

   Si lavora su una COPIA leggera: un rettangolo per ogni riquadro, su una griglia di quadretti (24 in larghezza).
   Si spostano e si ridimensionano quelli; con «💾 Salva impostazioni» la scheda vera prende le stesse misure.

   La disposizione sta nella chiave tcj-lay-<pg>, dentro il pacchetto online del personaggio (js/sync-giocatori.js):
     g quadretti in larghezza · o ordine · w largo/stretto · s larghezze · h altezze · p posizioni (computer)
     f altezze «minime»: 1 messa dal salvataggio, 2 scelta a mano ma non più corta del contenuto · u lato del quadretto
     tel ordine delle caselle sul telefono (lo gestisce js/caselle.js di tcj-schede)
   Dal 23/12/2026 computer e telefono hanno ognuno la sua: prima le altezze del computer tagliavano la scheda sul
   telefono. Sullo stesso schermo la scheda resta identica alla copia; un riquadro con altezza minima cresce se il suo
   contenuto si allunga, uno accorciato a mano resta corto e dentro si scorre. Se i quadretti cambiano misura, le
   altezze messe dal salvataggio tornano quelle del contenuto e restano solo quelle scelte a mano.

   I riquadri sono riconosciuti dall'attributo data-pz in sezioni/scheda.js: per aggiungerne uno nuovo basta dargli
   un data-pz e aggiungerlo a PZ (comparirà nella sua posizione originale anche per chi ha già una disposizione). */
(function(){
  /* [chiave data-pz, icona, nome] — nell'ordine originale del sito */
  var PZ = [
    ["licenza","🪪","Licenza dello Slayer"],
    ["livello","⭐","Livello, rango, Benny e Ispirazioni"],
    ["pv","❤","Punti Vita"],
    ["malus","📝","Altri malus e note"],
    ["stati","🌀","Stati alterati"],
    ["statistiche","📊","Statistiche"],
    ["competenze","🎯","Competenze"],
    ["arma1","⚔","Arma principale"],
    ["abilita","✨","Abilità dell'arma"],
    ["nuclei","🔮","Nuclei d'attacco e difesa"],
    ["arma2","🏹","Arma secondaria"],
    ["equip","🎒","Equipaggiamento"],
    ["inventario","📦","Inventario"],
    ["celle","💎","Celle equipaggiate"],
    ["corone","👑","Corone Aetheriche"],
    ["note","📜","Note personali"],
    ["salvataggi","☁","Salvataggi"]
  ];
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

  function wrap(){ return document.querySelector("#pa-body .sc-wrap"); }
  function chi(){ return (typeof scCur !== "undefined") ? scCur : ""; }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function suono(n){ try { if(typeof sfxPlay === "function") sfxPlay(n); } catch(e){} }
  /* 17/12/2026: sul sito completo la scheda resta com'è stata pensata (non si modifica); la si sistema solo dal sito della scheda */
  var SCHEDA = !!window.TCJ_PAGINA_SCHEDA;
  if(SCHEDA) document.documentElement.classList.add("am-scheda");
  /* telefono: qui niente misure. Sul sito della scheda ci sono le caselle (js/caselle.js di tcj-schede, fino a 760 px) */
  function unaColonna(){ return matchMedia("(max-width:" + (SCHEDA ? 760 : 640) + "px)").matches; }

  /* ---------------- disposizione: lettura, scrittura, confronto ---------------- */
  function leggiOriginali(){
    var w = wrap(); if(!w) return;
    KEYS.forEach(function(k){ var c = w.querySelector('[data-pz="' + k + '"]'); if(c && !DEF_W[k]) DEF_W[k] = c.classList.contains("sc-full") ? "f" : "h"; });
  }
  function originale(){ var L = { o: KEYS.slice(), w: {}, s: {}, h: {}, f: {}, u: 0 }; KEYS.forEach(function(k){ L.w[k] = DEF_W[k] || "f"; }); return L; }
  function copia(L){ return JSON.parse(JSON.stringify(L)); }
  function leggi(ch){ try { return JSON.parse(localStorage.getItem("tcj-lay-" + ch) || "null"); } catch(e){ return null; } }
  /* legge la disposizione salvata e la rende sempre valida: riquadri sconosciuti via, quelli nuovi al loro posto */
  function carica(ch){
    var def = originale(), raw = leggi(ch);
    if(!raw || !Array.isArray(raw.o)) return def;
    var o = raw.o.filter(function(k, i, a){ return INFO[k] && a.indexOf(k) === i; });
    KEYS.forEach(function(k, i){
      if(o.indexOf(k) >= 0) return;
      var prima = -1;
      for(var j = i - 1; j >= 0; j--){ var p = o.indexOf(KEYS[j]); if(p >= 0){ prima = p; break; } }
      o.splice(prima + 1, 0, k);
    });
    var L = { o: o, w: {}, s: {}, h: {}, f: {}, u: +raw.u || 0 };
    KEYS.forEach(function(k){
      var w = raw.w && raw.w[k], a = raw.a && raw.a[k];
      L.w[k] = (w === "h" || w === "f") ? w : def.w[k];
      /* prima del 17/12 le larghezze erano su 12 colonne e le altezze in pixel: le converto ai quadrati */
      var vec = raw.g !== N, sp = raw.s && +raw.s[k] * (vec ? 2 : 1), hh = raw.h && +raw.h[k];
      if(hh && vec) hh = Math.round((hh + 20) / 38);
      if(!hh && (a === "m" || a === "c")) hh = a === "m" ? 7 : 4;   /* «Media» e «Compatta» del vecchio editor */
      if(sp >= SP_MIN && sp <= N) L.s[k] = Math.round(sp);
      if(hh >= H_MIN && hh <= H_MAX){ L.h[k] = Math.round(hh); if(raw.f && raw.f[k]) L.f[k] = raw.f[k] === 2 ? 2 : 1; }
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
  function uguale(a, b){ return a.o.join() === b.o.join() && KEYS.every(function(k){ return a.w[k] === b.w[k] && (a.s[k] || 0) === (b.s[k] || 0) && (a.h[k] || 0) === (b.h[k] || 0); }) && JSON.stringify(a.p || null) === JSON.stringify(b.p || null); }
  /* salvo solo ciò che serve; l'ordine scelto sul telefono (tel) resta com'è */
  function scrivi(ch, L){
    try {
      var tel = (leggi(ch) || {}).tel, J = null;
      if(!uguale(L, originale())){
        J = { g: N, o: L.o, w: L.w };
        ["s", "h", "f"].forEach(function(q){ var v = {}; KEYS.forEach(function(k){ if(L[q][k]) v[k] = L[q][k]; }); if(Object.keys(v).length) J[q] = v; });
        if(L.p){ allinea(L); J.p = L.p; }
        if(L.u) J.u = L.u;
      }
      if(tel){ J = J || { g: N }; J.tel = tel; }
      if(J) localStorage.setItem("tcj-lay-" + ch, JSON.stringify(J)); else localStorage.removeItem("tcj-lay-" + ch);
    } catch(e){}
  }

  /* con la posizione libera, le larghezze restano d'accordo con le colonne */
  function allinea(L){
    if(!L.p) return;
    KEYS.forEach(function(k){
      var q = L.p[k] || (L.p[k] = { c: 1, s: N }), sp = spanDi(L, k);
      q.s = sp; q.c = Math.max(1, Math.min(N + 1 - sp, q.c));
    });
  }

  /* ---------------- posizione libera: ogni riquadro sta sotto a quello che lo precede nelle sue colonne ----------------
     Come le finestre affiancate: i riquadri si mettono in ordine (L.o), ognuno nelle sue colonne (c, s), il più in alto
     possibile. Così due riquadri impilati possono stare accanto a uno solo più alto. La scheda è una griglia di quadretti:
     ogni riquadro ne occupa quanti gliene servono per la sua altezza (quella del contenuto, o quella scelta). */
  function impacca(w, L){
    if(!w || !L.p || unaColonna()) return;
    var gap = gapDi(w), U = passo(w), sky = [], i;
    for(i = 0; i < N; i++) sky.push(0);
    w.style.setProperty("--am-gap", gap + "px"); w.style.setProperty("--am-q", U + "px");
    var figli = [].slice.call(w.children).filter(function(el){ return el.nodeType === 1; });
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
      var hq = k && L.h[k] && !el.classList.contains("ss-chiusa") ? L.h[k] : 0;   /* chiuso con «–»: occupa solo il titolo */
      var fisso = hq && !L.f[k], n = fisso ? hq : Math.max(hq || 1, Math.ceil((el.offsetHeight + gap - .5) / U)), y = 0;
      for(i = q.c - 1; i < q.c - 1 + q.s; i++) y = Math.max(y, sky[i]);
      el.style.setProperty("--am-r", String(y + 1)); el.style.setProperty("--am-hh", String(n));
      if(!fisso) el.style.minHeight = (n * U - gap) + "px";   /* anche i riquadri «auto» arrivano al bordo del loro ultimo quadrato */
      for(i = q.c - 1; i < q.c - 1 + q.s; i++) sky[i] = y + n;
    });
  }
  var oss = null, ossRaf = 0;
  function osserva(w, L){
    if(oss){ oss.disconnect(); oss = null; }
    if(!w || !L.p || !window.ResizeObserver) return;
    oss = new ResizeObserver(function(){ cancelAnimationFrame(ossRaf); ossRaf = requestAnimationFrame(function(){ impacca(w, L); }); });
    [].slice.call(w.children).forEach(function(el){ oss.observe(el); });
  }

  /* ---------------- applica una disposizione alla scheda ---------------- */
  /* quadretti di misura diversa da quando si è salvato (altro computer, finestra più stretta): le altezze messe dal
     salvataggio tornano quelle del contenuto, restano solo quelle scelte a mano */
  function adatta(w, L){
    if(L.u && Math.abs(passo(w) - L.u) > L.u * .02) Object.keys(L.f).forEach(function(k){ if(L.f[k] === 1) delete L.h[k]; });
    return L;
  }
  /* disposizioni salvate prima del 23/12/2026: il salvataggio fissava tutte le altezze e non si sa su quale schermo. Se qui
     tagliano tre o più riquadri vengono da un altro schermo: si tolgono. Altrimenti restano, ma come minime; solo un
     riquadro molto più corto del suo contenuto è stato accorciato apposta e resta così */
  function vecchia(w, L){
    if(L.u || !Object.keys(L.h).length) return;
    var U = passo(w), corti = [], tagliati = 0;
    KEYS.forEach(function(k){
      var c = L.h[k] && w.querySelector('[data-pz="' + k + '"]'); if(!c || !c.offsetParent || c.classList.contains("ss-chiusa")) return;
      var m = c.scrollHeight - c.clientHeight; if(m > 8) tagliati++; if(m > U * 1.2) corti.push(k);
    });
    if(tagliati > 2){ L.h = {}; L.f = {}; } else KEYS.forEach(function(k){ if(L.h[k] && corti.indexOf(k) < 0) L.f[k] = 1; });
    applicaA(w, L);
  }
  function applicaA(w, L){
    w.classList.add("am-12");
    w.classList.toggle("am-libera", !!L.p);
    if(!L.p) [].slice.call(w.children).forEach(function(el){ ["--am-c","--am-r","--am-hh"].forEach(function(v){ el.style.removeProperty(v); }); el.style.minHeight = ""; });
    L.o.forEach(function(k, i){
      var c = w.querySelector('[data-pz="' + k + '"]'); if(!c) return;
      var wd = largo(L, k), d = DEF_W[k], sp = L.s[k], hh = L.h[k], fisso = hh && !L.f[k], px = hh ? (hh * passo(w) - gapDi(w)) + "px" : "";
      if(sp) c.style.setProperty("--am-s", String(sp)); else c.style.removeProperty("--am-s");
      c.classList.toggle("am-sp", !!sp);
      c.style.order = String(i);
      c.classList.toggle("sc-full", wd === "f");
      c.classList.toggle("am-stretta", wd === "h" && d === "f");   /* nato largo, ora a mezza riga: impaginazione compatta */
      c.style.height = fisso ? px : ""; if(!L.p && hh && !fisso) c.style.minHeight = px;   /* con le posizioni libere ci pensa impacca() */
      c.classList.toggle("am-hx", !!fisso);
    });
    impacca(w, L);
  }
  var ultimo = null;   /* quella che si vede adesso: «Componi» parte da qui */
  function applica(){
    var w = wrap(); if(!w) return; leggiOriginali();
    var mia = SCHEDA && !unaColonna(), L = mia ? adatta(w, carica(chi())) : originale();
    applicaA(w, L); if(mia) vecchia(w, L); osserva(w, L); ultimo = mia ? { k: chi(), L: L } : null;
    document.dispatchEvent(new CustomEvent("tcj-am-applicata"));   /* sul telefono js/caselle.js rimette il suo ordine */
  }
  window.amApplica = applica;

  /* ogni volta che l'area viene ricostruita (cambio personaggio, scaricamento online…) rimetto la disposizione */
  if(typeof window.scBuild === "function"){
    var _scBuild = window.scBuild;
    window.scBuild = function(){ var r = _scBuild.apply(this, arguments); try { applica(); } catch(e){} return r; };
  }

  function stato(t){
    var st = document.getElementById("pa-status"); if(!st) return;
    var p = st.getAttribute("data-am") === "1" ? st.getAttribute("data-prima") : st.textContent;
    st.setAttribute("data-prima", p); st.setAttribute("data-am", "1"); st.textContent = t;
    clearTimeout(stato.t); stato.t = setTimeout(function(){ if(st.getAttribute("data-am") === "1"){ st.textContent = st.getAttribute("data-prima"); st.removeAttribute("data-am"); } }, 4000);
  }
  var ZOOM = [1, .85, .7, .55, .45, .35], zi = 2;

  /* ================= ✥ Componi (17/12/2026, sera): si sistema una COPIA semplificata della scheda ================= */
  /* Per non far fatica al sito, mentre si sistema non si tocca la scheda vera: si apre una schermata con una copia leggera
     (un rettangolo per ogni riquadro, con nome e misura, sulla griglia di quadretti). Si spostano e ridimensionano quelli;
     con «💾 Salva impostazioni» la scheda vera copia la disposizione della copia, una volta sola. */
  var ed = null;   /* { k, L, prima, nat: {k: quadretti auto}, w0: {k: larghezza misurata}, U, gap, z } */
  function apriClone(){
    var w = wrap(); if(!w || !chi() || ed) return;
    leggiOriginali();
    var L = ultimo && ultimo.k === chi() ? copia(ultimo.L) : adatta(w, carica(chi())), auto = {}, vecchie = !L.u && copia(L.h);
    /* «auto» scelto apposta (doppio clic sul bordo in basso) resta tale; le altezze messe dal salvataggio si rifanno da capo */
    if(L.u) KEYS.forEach(function(k){ if(!L.h[k] && !L.f[k]) auto[k] = true; });
    Object.keys(L.f).forEach(function(k){ if(L.f[k] === 1) delete L.h[k]; }); L.f = {};
    /* misure dalla scheda vera, una volta sola (un riquadro chiuso con «–» si misura aperto) */
    var U = passo(w), gap = gapDi(w), nat = {}, w0 = {}, vis = {}, nasc = {};
    KEYS.forEach(function(k){
      var c = w.querySelector('[data-pz="' + k + '"]');
      vis[k] = !!c;
      if(!c || !c.offsetParent){ if(c){ nat[k] = 6; w0[k] = spanDi(L, k); nasc[k] = 1; } return; }   /* nascosto in questo momento: non si misura e non si fissa */
      var hs = c.style.height, mn = c.style.minHeight, ch = c.classList.contains("ss-chiusa");
      c.style.height = ""; c.style.minHeight = ""; if(ch) c.classList.remove("ss-chiusa");
      nat[k] = Math.max(1, Math.ceil((c.offsetHeight + gap - .5) / U)); w0[k] = Math.max(1, Math.round((c.offsetWidth + gap) / U));
      c.style.height = hs; c.style.minHeight = mn; if(ch) c.classList.add("ss-chiusa");
      if(vecchie && vecchie[k] > nat[k]) L.h[k] = vecchie[k];   /* disposizione vecchia: un riquadro più alto del contenuto resta com'era */
    });
    var prima = copia(L);
    if(!L.p){
      /* la posizione libera parte da quella che si vede adesso */
      var wr = w.getBoundingClientRect(), pos = {};
      KEYS.forEach(function(k){
        var c = w.querySelector('[data-pz="' + k + '"]'), sp = spanDi(L, k), r = c && c.offsetParent ? c.getBoundingClientRect() : null;
        pos[k] = { c: Math.max(1, Math.min(N + 1 - sp, r ? Math.round((r.left - wr.left) / U) + 1 : 1)), top: r ? r.top : 1e9, left: r ? r.left : 0 };
      });
      L.p = {}; KEYS.forEach(function(k){ var sp = spanDi(L, k); L.p[k] = { c: pos[k].c, s: sp }; L.s[k] = sp; });
      L.o = L.o.slice().sort(function(a, b){ return (pos[a].top - pos[b].top) || (pos[a].left - pos[b].left); });
    }
    ed = { storia: [], avanti: [], auto: auto, vecchia: !!vecchie && Object.keys(vecchie).length > 0, k: chi(), L: L, prima: prima, nat: nat, w0: w0, vis: vis, nasc: nasc, U: U, gap: gap, W: N * U - gap };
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
      else { ricorda(); var o = originale(); o.p = {};
        /* come all'inizio: le mezze righe una accanto all'altra. «orig»: salvando adesso la disposizione si toglie del tutto */
        var col = 1; o.o.forEach(function(k){ var sp = spanDi(o, k); if(col + sp - 1 > N) col = 1; o.p[k] = { c: col, s: sp }; o.s[k] = sp; col += sp; if(col > N) col = 1; });
        o.orig = 1; ed.L = o; ed.auto = {}; disegnaClone(); suono("paper"); }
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
  function altezzaQ(k){ return ed.L.h[k] || contenutoQ(k); }
  function contenutoQ(k){
    var n = ed.nat[k] || 4, sp = ed.L.p[k].s, w0 = ed.w0[k] || sp;
    if(sp !== w0) n = Math.max(2, Math.round(n * Math.sqrt(w0 / sp)));
    return n;
  }
  /* dove va ogni rettangolo, solo coi numeri (nessuna misura sulla pagina): ognuno il più in alto possibile nelle sue colonne */
  function impila(ordine, salta){
    var L = ed.L, sky = [], i, pos = {}, alto = 0;
    for(i = 0; i < N; i++) sky.push(0);
    ordine.forEach(function(k){
      if(!ed.vis[k] || k === salta) return;
      var q = L.p[k], c = q.c, sp = q.s, n = altezzaQ(k), y = 0;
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
      var x = (p.c - 1) * U, y = p.y * U, w = p.sp * U - gap, h = Math.max(24, p.n * U - gap);
      if(k === mv){
        /* quello che stai spostando segue il puntatore; l'alone luminoso mostra dove andrà, grande com'è adesso */
        var g = ed.alone || (ed.alone = ed.tela.appendChild(Object.assign(document.createElement("div"), { className: "am-alone" })));
        g.hidden = false; g.style.left = x + "px"; g.style.top = y + "px"; g.style.width = w + "px"; g.style.height = h + "px";
        f.style.width = w + "px"; f.style.height = h + "px";
      } else {
        f.style.left = x + "px"; f.style.top = y + "px"; f.style.width = w + "px"; f.style.height = h + "px";
      }
      f.classList.toggle("now", !!(ct && ct.k === k)); f.classList.toggle("auto", !L.h[k]);
      f.querySelector(".am-rm-et").textContent = p.sp + " × " + (L.h[k] ? L.h[k] : "≈" + p.n + " auto");
    });
    if(!mv && ed.alone) ed.alone.hidden = true;
    /* durante lo spostamento la tela non si accorcia (niente salti dello scorrimento) */
    var hh = P.alto * U + 80; if(ct) hh = Math.max(hh, parseFloat(ed.tela.style.height) || 0);
    ed.tela.style.height = hh + "px";
    if(primo) zoomClone();
  }
  function zoomClone(){
    if(!ed) return;
    var z = ZOOM[zi];
    ed.z = z; ed.tela.style.zoom = String(z);   /* zoom vero: la copia occupa davvero meno spazio */
    ed.tela.style.setProperty("--am-lw", (1 / z).toFixed(2) + "px");
    var et = ed.ov.querySelector(".am-z-et"); if(et) et.textContent = Math.round(z * 100) + "%";
  }
  function chiudiClone(salva){
    if(!ed) return;
    var k = ed.k, L = ed.L, cambiato = !uguale(L, ed.prima);
    if(tut){ tut.remove(); tut = null; }
    /* 17/12/2026: la scheda vera prende ESATTAMENTE le misure della copia: anche le sezioni «auto» restano alte come le
       vedi; se il contenuto è più lungo, dentro si scende con la rotella e la barra laterale.
       23/12/2026: quelle altezze si segnano in «f» e valgono solo con quadretti della stessa misura (u) */
    if(salva){
      if(L.orig) L = originale();   /* ↺ Originale: niente disposizione, la scheda si regola da sola */
      else {
        KEYS.forEach(function(x){
          if(!ed.vis[x] || ed.nasc[x]) return;
          if(L.h[x]){ if(L.h[x] >= contenutoQ(x)) L.f[x] = ed.vecchia ? 1 : 2; }
          else if(!ed.auto[x]){ L.h[x] = altezzaQ(x); L.f[x] = 1; }
        });
        L.u = passo(wrap());
      }
      cambiato = !uguale(L, ed.prima);
    }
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
    ct = { f: f, k: k, d: m ? m.getAttribute("data-d") : "mv", id: e.pointerId, x0: e.clientX, y0: e.clientY, w0: r.width, h0: r.height, gx: e.clientX - r.left, gy: e.clientY - r.top, nat: contenutoQ(k) };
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
      var nc = Math.max(1, Math.min(N + 1 - q.s, Math.round((e.clientX - ct.gx - tr.left) / Us) + 1));
      /* il posto nell'ordine si calcola sugli ALTRI rettangoli (senza quello che sposti): così non oscilla */
      var cima = (e.clientY - ct.gy - tr.top) / Us, resto = L.o.filter(function(x){ return x !== k; }), Pa = impila(resto), i = 0;
      for(; i < resto.length; i++){ var pa = Pa.pos[resto[i]]; if(!pa) continue; var tocca = pa.c < nc + q.s && nc < pa.c + pa.sp; if(pa.y > cima + .5 && (tocca || pa.y > cima + 2)) break; }
      resto.splice(i, 0, k);
      if(resto.join() !== L.o.join() || nc !== q.c){ L.o = resto; q.c = nc; delete L.orig; disegnaClone(); }
      scorriArea(e.clientY);
      return;
    }
    delete L.orig;
    if(ct.d !== "s"){ var sp = Math.max(SP_MIN, Math.min(N, Math.round((ct.w0 + dx + ed.gap * z) / Us))); L.p[k].s = sp; L.p[k].c = Math.min(L.p[k].c, N + 1 - sp); L.s[k] = sp; }
    if(ct.d !== "e"){ var hq = Math.max(H_MIN, Math.min(H_MAX, Math.round((ct.h0 + dy + ed.gap * z) / Us))); delete ed.auto[k]; if(hq === ct.nat) delete L.h[k]; else L.h[k] = hq; }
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
    ricorda(); delete L.orig;
    if(d === "e" || d === "se"){ var def = DEF_W[k] === "f" ? N : N / 2; delete L.s[k]; L.w[k] = DEF_W[k]; L.p[k].s = def; L.p[k].c = Math.min(L.p[k].c, N + 1 - def); }
    if(d === "s" || d === "se"){ delete L.h[k]; ed.auto[k] = true; }   /* «auto» scelto apposta: resta alto quanto il contenuto */
    disegnaClone(); suono("paper");
  });
  /* «✥ Componi»: da computer apre la copia, da telefono l'ordine delle caselle (js/caselle.js di tcj-schede) */
  window.amRidimensiona = function(){ if(!SCHEDA) return; if(ed) chiudiClone(true); else if(!unaColonna()) apriClone(); else if(window.ssOrdina) window.ssOrdina(); };
  window.amSistemaAttivo = function(){ return !!ed; };
  window.amSalvaOnline = salvaOnline;
  /* ================= 🎓 Tutorial (17/12/2026) ================= */
  /* A ogni «✥ Componi» un piccolo pop-up chiede se si vuole il tutorial (si può dire «non chiederlo più»).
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

  document.addEventListener("keydown", function(e){ if(e.key === "Escape" && ed && !tut && !ct) chiudiClone(false); });
  /* solo se cambia la larghezza: la tastiera del telefono e la barra del browser cambiano l'altezza, e lì non serve rifare niente */
  var larga = innerWidth, rsT = null;
  window.addEventListener("resize", function(){ if(innerWidth === larga) return; larga = innerWidth; clearTimeout(rsT); rsT = setTimeout(applica, 150); });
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
  function avvio(){ try { applica(); } catch(e){} }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", avvio); else avvio();
})();
