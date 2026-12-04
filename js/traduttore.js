/* Traduttore delle lingue (27/11) — Area dello Slayer › «🗝 Traduttore».
   Usa SOLO LINGUE.html (js/lingue.js), la stessa funzione della chat e dei messaggi: i simboli sono identici per costruzione.
   - Master (Zona Master aperta): tutte le lingue + la tabella «chi conosce cosa» per ogni Slayer.
   - Tutti gli altri (anche senza accesso): tutte le lingue, con i soli nomi della campagna. La tabella «chi conosce» serve solo alla chat (testo in chiaro).
   Due modi: «Scrivi» (testo → simboli) e «Leggi» (tastiera di simboli → testo). Più il foglio dell'alfabeto in PDF.
   Ai giocatori si mostra solo il nome della campagna (Isole Glaciali, Thornguard…), mai quello della scrittura reale. */
(function(){
  if(!window.LINGUE) return;
  var LETTERE = "abcdefghijklmnopqrstuvwxyz".split("");
  var PDF = { rune: "Isole_Glaciali", gallifreyano: "Solcavuoto", aurebesh: "Isole_Oscure", tengwar: "Maelstrom", matoran: "Tecnoslayer", ogham: "Pirati",
    cuneiforme: "Primordiali", galattico: "Paradosso", marathi: "Amorlarien", hindi: "Gothzian", precursor: "Ostinguard", iokharic: "Slayer_di_Frontiera", sheikah: "Thornguard", ignota: "Occulti" };
  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function luogo(n){ return n.split(" · ").slice(1).join(" · ") || n; }
  function io(){ return typeof window.tcjIo === "function" ? window.tcjIo() : ""; }
  function pgs(){ return typeof SC_CHARS !== "undefined" ? SC_CHARS : []; }
  function disponibili(me){
    var tutte = LINGUE.elenco();
    return tutte;   /* aperto a tutti (27/11): sono informazioni da biblioteca, chiunque può leggere e tradurre */
  }
  /* un simbolo singolo, come lo disegna la chat; per il Solcavuoto si inquadra solo la lettera sul cerchio */
  function simbolo(c, k){
    var h = LINGUE.html(c, k, {}) || "";
    if(k === "gallifreyano") h = h.replace(/<circle cx="0" cy="0" r="[\d.]+"\/><circle cx="0" cy="0" r="[\d.]+"[^>]*\/>/, "").replace(/viewBox="[^"]*"/, 'viewBox="-23 -4 46 44"');
    return h;
  }

  var PAGINA = !!window.TCJ_TRD_PAGINA, BASE = window.TCJ_BASE || "";   /* PAGINA: sito separato tcj-traduttore, disegna dentro #trd-app */
  var ov = null, stato = { k: "", modo: "scrivi", testo: "", letto: "", vista: "trad" };
  function chiudi(){ if(!ov || PAGINA) return; ov.parentNode.removeChild(ov); ov = null; document.documentElement.classList.remove("trd-aperto"); }
  function apri(){
    var me = io();
    if(!ov && PAGINA){ ov = document.getElementById("trd-app"); ov.addEventListener("click", clic); ov.addEventListener("input", scrivi); ov.addEventListener("change", cambio); }
    if(!ov){
      ov = document.createElement("div"); ov.className = "trd-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Traduttore");
      ov.addEventListener("click", clic); ov.addEventListener("input", scrivi); ov.addEventListener("change", cambio);
      document.body.appendChild(ov); document.documentElement.classList.add("trd-aperto");
    }
    if(window.tcjConosciuteCarica) window.tcjConosciuteCarica().then(function(){ if(ov) disegna(); });
    disegna();
  }
  window.tcjTraduttore = function(){ stato.vista = "trad"; apri(); };
  /* solo Master: la tabella «chi conosce quale lingua» (dal pannello Messaggi e dalla Zona Master), mai nel traduttore pubblico */
  window.tcjLingueMaster = function(){ if(io() !== "master" || PAGINA) return; stato.vista = "lingue"; apri(); };

  function disegna(){
    if(!ov) return;
    var me = io(), L = disponibili(me);
    if(L.length && !L.some(function(l){ return l.k === stato.k; })) stato.k = L[0].k;
    if(!L.length) stato.k = "";
    if(stato.vista === "lingue" && me === "master" && !PAGINA){
      ov.innerHTML = '<div class="trd-box"><div class="trd-testa"><b>🗝 Chi conosce quale lingua</b><button type="button" class="trd-x" data-a="chiudi" aria-label="Chiudi">✕</button></div>' + tabellaMaster() + '</div>';
      return;
    }
    var h = '<div class="trd-box"><div class="trd-testa"><b>🗝 Traduttore</b>' + (PAGINA ? (window.tcjTrdChi ? window.tcjTrdChi() : "") : '<button type="button" class="trd-x" data-a="chiudi" aria-label="Chiudi">✕</button>') + '</div>';
    if(!L.length){
      h += '<p class="trd-vuoto">Nessuna lingua disponibile.</p>';
    } else {
      h += '<label class="trd-sel">Lingua <select data-c="lingua">' + L.map(function(l){ return '<option value="' + l.k + '"' + (l.k === stato.k ? " selected" : "") + '>' + esc(me === "master" ? l.n : luogo(l.n)) + '</option>'; }).join("") + '</select></label>';
      h += '<div class="trd-tab"><button type="button" data-a="modo" data-v="scrivi" class="' + (stato.modo === "scrivi" ? "on" : "") + '">✒ Scrivi</button><button type="button" data-a="modo" data-v="leggi" class="' + (stato.modo === "leggi" ? "on" : "") + '">🔍 Leggi</button><button type="button" data-a="modo" data-v="alfabeto" class="' + (stato.modo === "alfabeto" ? "on" : "") + '">🔤 Alfabeto</button></div>';
      if(stato.modo === "scrivi"){
        h += '<textarea class="trd-in" data-c="testo" rows="3" placeholder="Scrivi qui in italiano…">' + esc(stato.testo) + '</textarea><div class="trd-out" id="trd-out">' + (stato.testo ? LINGUE.html(stato.testo, stato.k, {}) : '<small>Qui compare la scritta, uguale a come la mostra la chat.</small>') + '</div>'
          + (LINGUE.immagine ? '<p class="trd-foto"><button type="button" class="bk-btn" data-a="foto">💾 Salva come immagine</button> <span class="trd-esito" id="trd-foto-es"></span></p>' : "");
      } else if(stato.modo === "leggi"){
        h += '<p class="trd-aiuto">Clicca i simboli nell\'ordine in cui li vedi nel messaggio: sotto compare il testo.</p>'
          + '<div class="trd-letto"><div class="trd-letto-s">' + (stato.letto ? LINGUE.html(stato.letto, stato.k, {}) : "<small>—</small>") + '</div><div class="trd-letto-t">' + (esc(stato.letto) || "<small>il testo apparirà qui</small>") + '</div></div>'
          + '<div class="trd-tast">' + LETTERE.map(function(c){ return '<button type="button" data-a="lettera" data-v="' + c + '" title="' + c.toUpperCase() + '">' + simbolo(c, stato.k) + '</button>'; }).join("")
          + '<button type="button" data-a="lettera" data-v=" " class="trd-sp">spazio</button><button type="button" data-a="canc" class="trd-sp">⌫</button><button type="button" data-a="svuota" class="trd-sp">svuota</button></div>';
        if(stato.k === "gallifreyano") h += '<p class="trd-aiuto"><small>Nel Solcavuoto ogni parola è un cerchio: le lettere si leggono dal basso, girando in senso antiorario.</small></p>';
      } else {
        h += '<div class="trd-alf">' + LETTERE.map(function(c){ return '<div><span>' + simbolo(c, stato.k) + '</span><b>' + c.toUpperCase() + '</b></div>'; }).join("") + '</div>'
          + (PDF[stato.k] ? '<p><a class="bk-btn" href="' + BASE + 'media/alfabeti/Alfabeto_' + PDF[stato.k] + '.pdf" target="_blank" rel="noopener">📄 Foglio dell\'alfabeto (PDF)</a></p>' : "");
      }
    }
    h += '</div>';
    ov.innerHTML = h;
  }
  function aggiornaUscita(){
    var o = ov && ov.querySelector("#trd-out"); if(!o) return;
    o.innerHTML = stato.testo ? LINGUE.html(stato.testo, stato.k, {}) : '<small>Qui compare la scritta, uguale a come la mostra la chat.</small>';
  }

  /* ---------- Master: chi conosce quale lingua ---------- */
  var bozza = null;
  function tabellaMaster(){
    if(!bozza) bozza = window.tcjConosciuteTutte ? window.tcjConosciuteTutte() : {};
    var P = pgs(), L = LINGUE.elenco();
    var h = '<div class="trd-master"><h4>Chi conosce quale lingua <small>· solo tu vedi questa parte</small></h4><div class="trd-tab-wrap"><table class="trd-mt"><tr><th></th>' + P.map(function(p){ return '<th>' + esc(p.n) + '</th>'; }).join("") + '</tr>';
    L.forEach(function(l){
      h += '<tr><td>' + esc(luogo(l.n)) + ' <small>' + esc(l.n.split(" · ")[0]) + '</small></td>' + P.map(function(p){
        var on = (bozza[p.k] || []).indexOf(l.k) >= 0;
        return '<td><input type="checkbox" data-c="conosce" data-p="' + p.k + '" data-l="' + l.k + '"' + (on ? " checked" : "") + ' aria-label="' + esc(p.n + " conosce " + luogo(l.n)) + '"></td>';
      }).join("") + '</tr>';
    });
    return h + '</table></div><p class="trd-nota">Chi conosce una lingua vede i messaggi nei loro simboli e, subito sotto, cosa dicono, anche quelli con «🔒 Senza Traduci». I giocatori non vedono questa tabella.</p><button type="button" class="bk-btn" data-a="salva">💾 Salva</button> <span class="trd-esito" id="trd-esito"></span></div>';
  }

  function clic(e){
    var b = e.target.closest("[data-a]"); if(!b || !ov.contains(b)) { if(e.target === ov) chiudi(); return; }
    var a = b.getAttribute("data-a");
    if(a === "chiudi") return chiudi();
    if(a === "modo"){ stato.modo = b.getAttribute("data-v"); return disegna(); }
    if(a === "lettera"){ stato.letto += b.getAttribute("data-v"); return disegna(); }
    if(a === "canc"){ stato.letto = stato.letto.slice(0, -1); return disegna(); }
    if(a === "svuota"){ stato.letto = ""; return disegna(); }
    if(a === "foto"){
      var ef = ov.querySelector("#trd-foto-es");
      if(!stato.testo.trim()){ if(ef) ef.textContent = "Scrivi prima qualcosa"; return; }
      if(ef) ef.textContent = "Preparo l'immagine…";
      var nomeF = "Scritta_" + (PDF[stato.k] || stato.k) + "_" + stato.testo.trim().slice(0, 24).replace(/[^\w\u00C0-\u017F]+/g, "_").replace(/^_|_$/g, "") + ".png";
      LINGUE.immagine(stato.testo, stato.k, {}).then(function(blob){
        if(!blob) throw new Error("immagine vuota");
        var u = URL.createObjectURL(blob), a2 = document.createElement("a"); a2.href = u; a2.download = nomeF;
        document.body.appendChild(a2); a2.click(); a2.remove(); setTimeout(function(){ URL.revokeObjectURL(u); }, 4000);
        if(ef) ef.textContent = "✓ Salvata: " + nomeF;
      }).catch(function(err){ if(ef) ef.textContent = "Non riuscita: " + (err && err.message ? err.message : "riprova"); });
      return;
    }
    if(a === "salva"){
      var es = ov.querySelector("#trd-esito"); if(es) es.textContent = "Salvataggio…";
      window.tcjConosciuteSalva(bozza).then(function(){ if(es) es.textContent = "✓ Salvato"; disegna(); })
        .catch(function(err){ if(es) es.textContent = "Non salvato: " + (err && err.message ? err.message : "riprova"); });
    }
  }
  function scrivi(e){ if(e.target.getAttribute("data-c") === "testo"){ stato.testo = e.target.value; aggiornaUscita(); } }
  function cambio(e){
    var c = e.target.getAttribute("data-c");
    if(c === "lingua"){ stato.k = e.target.value; disegna(); }
    if(c === "conosce"){
      var p = e.target.getAttribute("data-p"), l = e.target.getAttribute("data-l"), a = (bozza[p] = bozza[p] || []), i = a.indexOf(l);
      if(e.target.checked && i < 0) a.push(l); if(!e.target.checked && i >= 0) a.splice(i, 1);
      var es = ov.querySelector("#trd-esito"); if(es) es.textContent = "Modifiche da salvare";
    }
  }
  document.addEventListener("keydown", function(e){ if(ov && e.key === "Escape") chiudi(); });
  if(window.tcjConosciuteAscolta) window.tcjConosciuteAscolta(function(){ bozza = null; if(ov) disegna(); });

  /* pulsante nel menu in alto (per tutti, accanto a «Cerca») e nella barra dell'Area dello Slayer */
  (function(){
    var cerca = document.querySelector("nav .sk-btn"); if(!cerca) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "sk-btn"; b.id = "trd-nav"; b.textContent = "🗝 Traduttore"; b.title = "Traduttore delle lingue delle isole";
    b.addEventListener("click", apri);
    cerca.parentNode.insertBefore(b, cerca.nextSibling);
  })();
  (function(){
    var bar = document.querySelector("#scheda .pa-bar"); if(!bar) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "bk-btn"; b.id = "trd-btn"; b.textContent = "🗝 Traduttore";
    b.addEventListener("click", apri);
    var am = document.getElementById("am-btn"); bar.insertBefore(b, am || null);
    if(window.TCJ_PAGINA_SCHEDA) return;   /* sul sito della scheda il pulsante per sé stesso non serve */
    var s = document.createElement("a"); s.className = "bk-btn"; s.id = "scheda-btn"; s.textContent = "📜 Scheda completa";
    s.href = "https://zzago-dm.github.io/tcj-schede/"; s.target = "_blank"; s.rel = "noopener noreferrer"; s.title = "Apre la scheda in un sito a parte, più grande e leggero";
    bar.insertBefore(s, b);
  })();
})();
