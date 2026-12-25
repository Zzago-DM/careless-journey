/* Schermate iniziali: l'avviso sulla qualità del sito e le novità.

   1. NOVITÀ — riquadri a lato, uno alla volta dopo l'animazione d'apertura (30 secondi l'uno, › successiva, ✕ chiude),
      con icona, titolo e una riga breve. Ognuna si vede una volta sola per dispositivo (tcj-novita-viste), al massimo
      le 3 più recenti: su un dispositivo nuovo le altre contano come già viste.
      Per annunciarne una nuova basta aggiungerla in fondo all'elenco NOVITA con un id mai usato.
      ATTENZIONE: qui va solo ciò che i giocatori possono sapere. Mai Zona Master, segreti, lore nascosta
      o sorprese (per esempio le animazioni di sblocco delle zone).
   2. QUALITÀ DEL SITO — Bassa (di partenza), Media o Alta, con un avviso una volta sola per dispositivo (tcj-avviso-qualita).
      Si cambia quando si vuole dal menu ⚔ Slayer → «Qualità e suoni», dove si accendono anche le singole animazioni.
   L'avviso compare prima di tutto il resto: l'animazione d'apertura (js/intro.js) aspetta che sia chiuso.
   In qualità Bassa l'animazione d'apertura non c'è, a meno di accenderla da sola. */
(function(){
  var NOVITA = [
    /* ogni novità: id mai usato, i = icona, t = titolo, b = una riga breve (la spiegazione la dà il Master al tavolo) */
    { id: "2026-12-animazione", i: "🌍", t: "Nuova animazione iniziale", b: "L'apertura del sito è cambiata." },
    { id: "2026-12-lingue", i: "ᚠ", t: "Traduttore e lingue", b: "Ogni continente e gruppo di Slayer ha la sua lingua. Il traduttore è nel menu in alto." },
    { id: "2026-12-chat-gruppo", i: "💬", t: "Chat di gruppo espansa", b: "Nei Messaggi ora c'è anche la chat con tutto il gruppo." },
    { id: "2026-12-bot", i: "🤖", t: "Nuovo bot su Telegram", b: "@CarelessJourneyBot è sul gruppo: scrivete /help per i comandi." },
    { id: "2026-12-manuale", i: "📖", t: "Nuovo Manuale dello Slayer", b: "Regole aggiornate e correzioni: al tavolo vale il nuovo." },
    { id: "2026-12-mappa-3d", i: "🗺", t: "Mappa del mondo in 3D", b: "Nella Mappa del Mondo c'è il pulsante «Esplora la mappa in 3D»." },
    { id: "2026-12-bestiario", i: "⚡", t: "Nuovo sito: il Bestiario", b: "Parti, bottino e ricerca per materiale di ogni Behemoth. Pulsante giallo in cima al sito." },
    { id: "2026-12-sito-scheda", i: "📜", t: "Nuovo sito: la Scheda completa", b: "La vostra scheda in un sito a parte, più grande e leggero. Pulsante viola in cima al sito." },
    { id: "2026-12-secondo-colpo", i: "⚔", t: "Secondo colpo nella Scheda completa", b: "Con armi leggere e bilanciate: dopo «Attacca» compare il pulsante per i danni del secondo colpo." }
  ];


  var KV = "tcj-novita-viste";
  var L = null; try { L = window.localStorage; L.setItem("tcj-prova", "1"); L.removeItem("tcj-prova"); } catch(e){ L = null; }
  function leggi(k){ try { return L ? L.getItem(k) : null; } catch(e){ return null; } }
  function scrivi(k, v){ try { if(L) L.setItem(k, v); } catch(e){} }
  function viste(){ try { var a = JSON.parse(leggi(KV) || "[]"); return Array.isArray(a) ? a : []; } catch(e){ return []; } }
  function segna(id){ var a = viste(); if(a.indexOf(id) < 0){ a.push(id); scrivi(KV, JSON.stringify(a)); } }

  var leggero = !!window.TCJ_LEGGERO, tel = !!window.TCJ_TEL, KQ = "tcj-qualita", KA = "tcj-avviso-qualita";
  /* il dispositivo non si sceglie più (16/12/2026): resta solo per chi chiede «è un telefono?» (es. la Zona Master) */
  window.tcjDispositivo = function(){ return tel ? "telefono" : "computer"; };
  /* Qualità del sito: Bassa (di partenza), Media, Alta. Se cambia, la pagina si ricarica nello stesso punto. */
  var QUAL = [["bassa", "🌙 Bassa", "Tutto fermo: il sito più leggero e scorrevole. Tema, colore e aspetto dell'area restano."],
              ["media", "🌗 Media", "Le animazioni del sito sì, ma niente effetti laterali, particelle e animazione d'apertura."],
              ["alta", "☀️ Alta", "Tutto: animazione d'apertura, effetti laterali, particelle e Maelstrom in alta qualità."]];
  window.tcjQualita = function(){ return window.TCJ_QUALITA || "bassa"; };
  window.tcjQualitaSet = function(v){
    if(!QUAL.some(function(q){ return q[0] === v; })) return false;
    scrivi(KQ, v);
    if(v !== tcjQualita()){
      /* nuovo livello: le singole animazioni tornano quelle del livello */
      try { Object.keys(localStorage).forEach(function(k){ if(k.indexOf("tcj-q-") === 0) localStorage.removeItem(k); }); ["tcj-intro", "tcj_fx", "tcj_bgfx"].forEach(function(k){ localStorage.removeItem(k); }); } catch(e){} try { sessionStorage.setItem("tcj-scroll", String(window.scrollY || 0)); sessionStorage.setItem("tcj-no-intro", "1"); } catch(e){} location.reload(); return true; }
    return false;
  };
  /* singole animazioni (16/12/2026): si possono alzare anche in qualità Bassa, con un avviso che il sito può diventare più pesante */
  var ANIM = { anim: "Animazioni del sito", intro: "Animazione d'apertura", fx: "Effetti laterali", bgfx: "Particelle di sfondo", motes: "Scintille in cima", arma: "Arma e giro 3D nella scheda" };
  function defA(k){ var D = window.TCJ_ANIM_DEF || {}; return !!((D[tcjQualita()] || {})[k]); }
  function applica(k){
    if(k === "anim"){ try { sessionStorage.setItem("tcj-scroll", String(window.scrollY || 0)); sessionStorage.setItem("tcj-no-intro", "1"); } catch(e){} location.reload(); return; }
    if(k === "motes"){ document.documentElement.classList.toggle("q-no-motes", !tcjAnim("motes")); if(tcjAnim("motes") && window.heroMotes) heroMotes(); }
    if(k === "fx" && typeof fxSet === "function" && typeof paFxEl === "function") try { fxSet(paFxEl()); } catch(e){}
    if(k === "bgfx" && window.bgfxAggiorna) bgfxAggiorna();
    if(k === "arma" && window.TCJ_PAGINA_SCHEDA){ try { sessionStorage.setItem("tcj-scroll", String(window.scrollY || 0)); } catch(e){} location.reload(); return; }
    if(typeof slRender === "function") try { slRender(); } catch(e){}
  }
  window.tcjAnimSet = function(k, val){
    var nuovo = val == null ? !tcjAnim(k) : !!val;
    function salva(){ try { if(nuovo === defA(k)) localStorage.removeItem("tcj-q-" + k); else localStorage.setItem("tcj-q-" + k, nuovo ? "1" : "0");
      if(k === "intro" && nuovo) localStorage.removeItem("tcj-intro"); if(k === "fx" && nuovo) localStorage.removeItem("tcj_fx"); if(k === "bgfx" && nuovo) localStorage.removeItem("tcj_bgfx"); } catch(e){}
      applica(k); }
    if(nuovo && !defA(k) && typeof tcjConferma === "function"){
      return tcjConferma({ titolo: "Accendere «" + (ANIM[k] || k) + "»?", attesa: 0, si: "Accendi lo stesso", no: "Lascia spenta",
        testo: "Con la qualità <b>" + tcjQualita().replace(/^./, function(c){ return c.toUpperCase(); }) + "</b> questa animazione è spenta per tenere il sito leggero. Accenderla <b>potrebbe appesantire il sito</b> e renderlo più lento, soprattutto su telefoni e computer meno potenti." })
        .then(function(ok){ if(ok) salva(); else if(typeof slRender === "function") slRender(); });
    }
    salva();
  };
  /* le righe delle singole animazioni nel menu */
  window.tcjAnimRighe = function(){
    var sw = function(k, nota){ var on = tcjAnim(k);
      return '<div class="sl-row"><div><span>' + ANIM[k] + '</span><small>' + nota + (on !== defA(k) ? ' · <i>scelta a mano</i>' : '') + '</small></div><button type="button" class="sl-sw" role="switch" aria-checked="' + on + '" aria-label="' + ANIM[k] + '" onclick="tcjAnimSet(\'' + k + '\')"></button></div>'; };
    var h = '<div class="sl-sub">Animazioni singole</div>';
    h += sw("anim", "Comparse, bagliori, mappe e disegni che si muovono");
    if(!window.TCJ_PAGINA_SCHEDA) h += sw("intro", "Il mondo che esplode all'apertura (al massimo ogni 2 ore)");
    h += sw("fx", "Particelle animate ai lati della pagina, col colore dello Slayer");
    if(typeof bgfxOn === "function") h += sw("bgfx", "Scintille che scendono lungo la pagina");
    if(document.querySelector(".hero-motes")) h += sw("motes", "Le scintille che salgono nell'intestazione");
    if(window.TCJ_PAGINA_SCHEDA) h += sw("arma", "L'arma e il personaggio che girano da soli");   /* solo dove c'è: nel sito della scheda */
    return h;
  };
  /* riga del menu ⚔ Slayer → «Qualità e suoni» (la inserisce slRender in js/area-giocatori.js) */
  window.tcjQualitaRiga = function(){
    var v = tcjQualita(), d = QUAL.filter(function(q){ return q[0] === v; })[0];   /* cambiando livello le singole animazioni tornano quelle del livello */
    return '<div class="sl-row sl-mq"><div><span>Qualità del sito</span><small>' + d[2] + '</small></div>' +
      '<select class="sl-mqsel" aria-label="Qualità del sito" onchange="tcjQualitaSet(this.value)">' +
      QUAL.map(function(q){ return '<option value="' + q[0] + '"' + (q[0] === v ? " selected" : "") + '>' + q[1] + '</option>'; }).join("") + '</select></div>';
  };
  /* dopo il ricaricamento per il cambio di versione torno dove si era */
  try { var y = sessionStorage.getItem("tcj-scroll"); if(y !== null){ sessionStorage.removeItem("tcj-scroll"); window.addEventListener("load", function(){ setTimeout(function(){ window.scrollTo(0, parseInt(y, 10) || 0); }, 50); }); } } catch(e){}

  /* nella versione leggera niente animazione d'apertura (e nemmeno dopo un cambio di versione dal menu) */
  var noIntro = false; try { noIntro = sessionStorage.getItem("tcj-no-intro") === "1"; sessionStorage.removeItem("tcj-no-intro"); } catch(e){}
  if(leggero || noIntro || window.TCJ_NO_INTRO){ var it = document.getElementById("intro"); if(it) it.remove(); }   /* anche se lo Slayer ha spento l'animazione d'apertura (menu ⚔ Slayer › Effetti e suoni) */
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
  /* su un dispositivo nuovo l'elenco intero durerebbe minuti: si vedono solo le più recenti, le altre contano come già viste */
  var QUANTE = 3; if(daMostrare.length > QUANTE) daMostrare.splice(0, daMostrare.length - QUANTE).forEach(function(n){ segna(n.id); });
  var chiediDisp = !!L && !leggi(KA);   /* l'avviso sulla qualità: una volta sola per dispositivo */
  var ov = null, prima = "", scelta = tcjQualita();
  function $(id){ return document.getElementById(id); }

  /* ---------- scelta del dispositivo (solo la prima volta, prima dell'animazione d'apertura) ---------- */
  function apriDisp(){
    ov = document.createElement("div");
    ov.id = "nov-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-labelledby", "nov-tit");
    ov.innerHTML = '<div class="nov-box"><div class="nov-cap" id="nov-cap"></div><div class="nov-corpo" id="nov-corpo"></div><div class="nov-pie" id="nov-pie"></div></div>';
    document.body.appendChild(ov);
    prima = document.body.style.overflow; document.body.style.overflow = "hidden";
    ov.addEventListener("click", function(e){
      var op = e.target.closest(".nov-op");
      if(op){ scelta = op.getAttribute("data-v"); ov.querySelectorAll(".nov-op").forEach(function(b){ var on = b === op; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }); return; }
      var b = e.target.closest("button[data-a=entra]"); if(!b) return;
      scrivi(KA, "1");
      if(tcjQualitaSet(scelta)) return;
      ov.remove(); ov = null; document.body.style.overflow = prima; fine();
    });
    ov.addEventListener("keydown", function(e){ if(e.key === "Escape"){ e.preventDefault(); } });
    mostraDisp();
  }
  function mostraDisp(){
    function opz(q){
      return '<button type="button" class="nov-op' + (scelta === q[0] ? ' on' : '') + '" data-v="' + q[0] + '" aria-pressed="' + (scelta === q[0]) + '">' +
        '<span class="nov-opi" aria-hidden="true">' + q[1].split(" ")[0] + '</span><span class="nov-opt"><b>' + q[1].split(" ").slice(1).join(" ") + '</b><small>' + q[2] + '</small>' +
        (q[0] === "bassa" ? '<em>Consigliata</em>' : '') + '</span></button>';
    }
    $("nov-cap").innerHTML = "<span>Avviso</span>";
    $("nov-corpo").innerHTML = '<h2 class="nov-t" id="nov-tit">Un sito più leggero</h2>' +
      '<p>Per alleggerire i siti, la <b>qualità</b> è stata abbassata: animazioni ed effetti sono ridotti al minimo, così il sito è più veloce e si naviga meglio. ' +
      'Il vostro sfondo, il colore e l\'aspetto dell\'area restano come li avete scelti.</p>' +
      '<div class="nov-ops">' + QUAL.map(opz).join("") + '</div>' +
      '<p><small>La potete cambiare quando volete dal menu in alto a destra: <b>⚔ Slayer → Qualità e suoni → Qualità del sito</b>.</small></p>';
    $("nov-pie").innerHTML = '<span></span>' +
      '<button type="button" class="nov-b nov-ok" data-a="entra">Ho capito →</button>';
    $("nov-corpo").scrollTop = 0; fuoco();
  }
  function fuoco(){ setTimeout(function(){ var b = ov && ov.querySelector(".nov-ok"); if(b) try { b.focus({ preventScroll: true }); } catch(e){ b.focus(); } }, 30); }

  /* ---------- le novità: riquadri a lato, uno alla volta ----------
     Finita l'animazione d'apertura compaiono sul lato destro (dal telefono in basso), una dopo l'altra:
     icona, titolo e una riga. Ognuna resta 30 secondi (passandoci sopra il tempo si ferma), poi arriva la successiva.
     › passa subito alla prossima, ✕ chiude tutte le novità rimaste. Una novità già comparsa non torna più su quel dispositivo. */
  var DURATA = 30000, pos = 0;
  function mostra(){
    if(pos >= daMostrare.length) return;
    var n = daMostrare[pos], tot = daMostrare.length, ultima = pos === tot - 1;
    segna(n.id);
    var d = document.createElement("div");
    d.id = "nov-avv"; d.setAttribute("role", "status");
    d.innerHTML = '<span class="nov-avv-ic" aria-hidden="true">' + n.i + '</span>' +
      '<span class="nov-avv-tx"><em>Novità' + (tot > 1 ? ' · ' + (pos + 1) + ' di ' + tot : '') + '</em><b>' + n.t + '</b><small>' + n.b + '</small></span>' +
      '<span class="nov-avv-bt">' + '<button type="button" class="nov-avv-x" aria-label="Chiudi le novità" title="Chiudi">✕</button>' +
      (ultima ? '' : '<button type="button" class="nov-avv-av" aria-label="Novità successiva" title="Successiva">›</button>') + '</span>' +
      '<i class="nov-avv-t" aria-hidden="true"></i>';
    document.body.appendChild(d);
    var tm = null, t0 = Date.now(), resta = DURATA, chiusa = false;
    function via(poi){ if(chiusa) return; chiusa = true; clearTimeout(tm); d.classList.remove("on"); setTimeout(function(){ d.remove(); if(poi) poi(); }, 450); }
    function prossima(){ via(function(){ pos++; setTimeout(mostra, 350); }); }
    d.querySelector(".nov-avv-x").addEventListener("click", function(){ for(var k = pos; k < daMostrare.length; k++) segna(daMostrare[k].id); via(); });
    var av = d.querySelector(".nov-avv-av"); if(av) av.addEventListener("click", prossima);
    d.addEventListener("mouseenter", function(){ clearTimeout(tm); resta -= Date.now() - t0; d.classList.add("fermo"); });
    d.addEventListener("mouseleave", function(){ d.classList.remove("fermo"); t0 = Date.now(); tm = setTimeout(prossima, Math.max(1500, resta)); });
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ d.classList.add("on"); }); });
    tm = setTimeout(prossima, DURATA);
  }
  function dopoIntro(){
    var go = function(){ setTimeout(mostra, 1200); };
    if(!document.getElementById("intro")) return go();
    var iv = setInterval(function(){ if(!document.getElementById("intro")){ clearInterval(iv); go(); } }, 300);
  }
  if(daMostrare.length && !window.TCJ_PAGINA_SCHEDA){ if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", dopoIntro); else dopoIntro(); }

  if(chiediDisp){ if(document.body) apriDisp(); else document.addEventListener("DOMContentLoaded", apriDisp); }
  else fine();
})();
