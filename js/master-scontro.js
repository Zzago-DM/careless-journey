/* Zona Master — Plancia Behemoth e dossier umanoidi dentro lo scontro (5/12)
   - «⚔ Aggiungi allo scontro» su ogni Behemoth della Plancia e su ogni dossier umanoide: chiede l'iniziativa
     e lo mette nella barra dell'iniziativa del gruppo (la stessa sul sito completo e sul sito della scheda).
     Se c'è già, cambia solo l'iniziativa.
   - I tiri dei Behemoth (attacchi e 1D20) e degli umanoidi (Attacca, Spara/Scocca) vanno anche nel gruppo Telegram,
     con il bot collegato nel capitolo «Telegram e messaggi» (window.TCJTG). Si può spegnere con «📣 Telegram».
   Solo sui dispositivi del Master (index.html: tcjSoloMaster). */
(function(){
  "use strict";
  var LOC = "tcj-scontro-tg";
  function tgAcceso(){ try { return localStorage.getItem(LOC) !== "0"; } catch(e){ return true; } }
  function esc(s){ return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function testoDa(html){ var d = document.createElement("div"); d.innerHTML = String(html || "").replace(/<br\s*\/?>/gi, "\n"); return d.textContent; }
  function manda(html){
    if(!tgAcceso() || !window.TCJTG || !TCJTG.pronto()) return;
    try { TCJTG.testo(html).catch(function(){}); } catch(e){}
  }
  function behNome(id){ try { return plcBeh(plState[id]).nome; } catch(e){ return "Behemoth"; } }
  function npcNome(d){ return typeof window.tcjNpcNome === "function" ? window.tcjNpcNome(d) : (d.nome || ((d.role || "Umanoide") + (d.num ? " #" + d.num : ""))); }

  /* ---------- aggiungi allo scontro ----------
     Nella Zona Master queste due funzioni sono sostituite da quelle di js/master-turni.js (che propongono l'iniziativa già tirata),
     ma servono nel sito della scheda, linguetta «👑 Master», dove master-turni.js non c'è: non toglierle. */
  function chiediIni(nome){
    var v = prompt("Iniziativa di " + nome + "?\n(lascia vuoto per scriverla dopo nella barra)", "");
    if(v === null) return undefined;
    v = String(v).trim(); if(v === "") return null;
    var n = parseInt(v, 10); return isNaN(n) ? null : n;
  }
  window.tcjScontroBeh = function(id){
    if(typeof window.grIniAggiungi !== "function") return;
    var n = behNome(id), v = chiediIni(n); if(v === undefined) return;
    window.grIniAggiungi({ src: "pl:" + id, b: n }, v);
  };
  window.tcjScontroNpc = function(id){
    if(typeof window.grIniAggiungi !== "function") return;
    var d = (typeof NPC_DOSS !== "undefined" ? NPC_DOSS : []).filter(function(x){ return x.id === id; })[0]; if(!d) return;
    var n = npcNome(d), v = chiediIni(n); if(v === undefined) return;
    window.grIniAggiungi({ src: "npc:" + id, nome: n, img: d.img || "" }, v);
  };
  function bottone(fn, id){ return '<button type="button" class="tcj-scontro-b" onclick="' + fn + "('" + id + "')\" title=\"Lo mette nella barra dell'iniziativa\">⚔ Aggiungi allo scontro</button>"; }
  if(typeof plCard === "function"){ var _pc = plCard; plCard = function(id){ var h = _pc.apply(this, arguments); return h.replace(/^(\s*<div[^>]*>)/, "$1" + bottone("tcjScontroBeh", id)); }; }
  function tokB(d){
    return '<button type="button" class="tcj-tok-b' + (d.img ? " con" : "") + '" onclick="tcjNpcToken(\'' + d.id + '\')" title="Immagine del token (per esempio un alleato che aiuta i player)">'
      + (d.img ? '<img src="' + d.img + '" alt="">' : "🖼") + '<span>' + (d.img ? "Cambia token" : "Token") + '</span></button>';
  }
  if(typeof npcCard === "function"){ var _nc = npcCard; npcCard = function(d){ var h = _nc.apply(this, arguments); return h.replace(/^(\s*<div[^>]*>)/, "$1" + '<div class="tcj-scontro-r">' + bottone("tcjScontroNpc", d.id) + tokB(d) + "</div>"); }; }

  /* ---------- token degli umanoidi: scegli un'immagine, spostala e ingrandiscila nel quadrato ---------- */
  var LATO = 160;
  window.tcjNpcToken = function(id){
    var d = (typeof NPC_DOSS !== "undefined" ? NPC_DOSS : []).filter(function(x){ return x.id === id; })[0]; if(!d) return;
    var inp = document.createElement("input"); inp.type = "file"; inp.accept = "image/*";
    var ov = document.createElement("div"); ov.className = "tcj-tok-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.innerHTML = '<div class="tcj-tok-box"><div class="tcj-tok-tit">Token di ' + esc(npcNome(d)) + '</div>'
      + '<div class="tcj-tok-cornice"><canvas width="' + (LATO * 2) + '" height="' + (LATO * 2) + '"></canvas><p class="tcj-tok-vuoto">Scegli un\'immagine</p></div>'
      + '<label class="tcj-tok-zoom">🔍 <input type="range" min="1" max="4" step="0.01" value="1" aria-label="Ingrandimento"></label>'
      + '<p class="tcj-tok-aiuto">Trascina l\'immagine per spostarla, usa la barra (o la rotellina) per ingrandirla.</p>'
      + '<div class="tcj-tok-az"><button type="button" data-a="scegli">📁 Scegli immagine</button>' + (d.img ? '<button type="button" data-a="togli">Togli il token</button>' : "") + '<button type="button" data-a="no">Annulla</button><button type="button" data-a="si" class="si" disabled>✓ Salva</button></div></div>';
    document.body.appendChild(ov);
    var cv = ov.querySelector("canvas"), cx = cv.getContext("2d"), zoom = ov.querySelector("input[type=range]"), img = null, z = 1, ox = 0, oy = 0, base = 1;
    function disegna(){
      cx.fillStyle = "#14110b"; cx.fillRect(0, 0, cv.width, cv.height); if(!img) return;
      var sc = base * z, w = img.width * sc, h = img.height * sc;
      ox = Math.min(0, Math.max(cv.width - w, ox)); oy = Math.min(0, Math.max(cv.height - h, oy));
      cx.drawImage(img, ox, oy, w, h);
    }
    function carica(src){
      var im = new Image(); im.onload = function(){ img = im; base = Math.max(cv.width / im.width, cv.height / im.height); z = 1; zoom.value = 1;
        ox = (cv.width - im.width * base) / 2; oy = (cv.height - im.height * base) / 2; ov.querySelector(".tcj-tok-vuoto").hidden = true; ov.querySelector("[data-a=si]").disabled = false; disegna(); };
      im.src = src;
    }
    if(d.img) carica(d.img);
    function zooma(nz, px, py){
      if(!img) return; nz = Math.max(1, Math.min(4, nz)); px = px == null ? cv.width / 2 : px; py = py == null ? cv.height / 2 : py;
      ox = px - (px - ox) * nz / z; oy = py - (py - oy) * nz / z; z = nz; zoom.value = nz; disegna();
    }
    zoom.addEventListener("input", function(){ zooma(parseFloat(zoom.value)); });
    var tir = null;
    function pos(e){ var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height }; }
    cv.addEventListener("pointerdown", function(e){ if(!img) return; tir = pos(e); cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", function(e){ if(!tir) return; var p = pos(e); ox += p.x - tir.x; oy += p.y - tir.y; tir = p; disegna(); });
    cv.addEventListener("pointerup", function(){ tir = null; });
    cv.addEventListener("wheel", function(e){ if(!img) return; e.preventDefault(); var p = pos(e); zooma(z * (e.deltaY < 0 ? 1.08 : 1 / 1.08), p.x, p.y); }, { passive: false });
    inp.addEventListener("change", function(){ var f = inp.files && inp.files[0]; if(!f) return; var r = new FileReader(); r.onload = function(){ carica(r.result); }; r.readAsDataURL(f); });
    function chiudi(){ ov.remove(); }
    function salva(nuova){
      d.img = nuova || undefined; if(!nuova) delete d.img;
      try { npcRender(); } catch(e){} try { npcSalva(); } catch(e){}
      if(typeof window.grIniImg === "function") window.grIniImg("npc:" + d.id, nuova || "");
      chiudi();
    }
    ov.addEventListener("click", function(e){
      if(e.target === ov) return chiudi();
      var b = e.target.closest("[data-a]"); if(!b) return;
      var a = b.getAttribute("data-a");
      if(a === "scegli") inp.click();
      else if(a === "no") chiudi();
      else if(a === "togli") salva("");
      else if(a === "si" && img){
        var o = document.createElement("canvas"); o.width = o.height = LATO; o.getContext("2d").drawImage(cv, 0, 0, LATO, LATO);
        var u = o.toDataURL("image/webp", 0.82); if(u.indexOf("data:image/webp") !== 0) u = o.toDataURL("image/jpeg", 0.85);
        salva(u);
      }
    });
    if(!d.img) inp.click();
  };

  /* ---------- tiri su Telegram ---------- */
  if(typeof plcTira === "function"){
    var _pt = plcTira; plcTira = function(id){
      var r = _pt.apply(this, arguments);
      try { var l = plcCb(plState[id]).log[0]; if(l) manda("🐉 <b>" + esc(behNome(id)) + "</b> · " + esc(l.t) + (l.f ? " <i>(" + esc(l.f) + ")</i>" : "") + "\n"
        + (l.dadi && l.dadi.length ? esc(typeof l.dadi[0] === "string" ? l.dadi.join(" ") : "[" + l.dadi.join(", ") + "]") : "") + (l.note && l.note.length ? " " + esc(l.note.join(", ")) : "") + "\n= <b>" + esc(l.tot) + "</b>"); } catch(e){}
      return r;
    };
  }
  if(typeof plcTiraD20 === "function"){
    var _pd = plcTiraD20; plcTiraD20 = function(id){
      var r = _pd.apply(this, arguments);
      try { var l = plcCb(plState[id]).log[0]; if(l) manda("🐉 <b>" + esc(behNome(id)) + "</b> · 1D20\n= <b>" + esc(l.tot) + "</b>"); } catch(e){}
      return r;
    };
  }
  ["npcAttacca", "npcSupporto"].forEach(function(f){
    if(typeof window[f] !== "function") return;
    var _f = window[f]; window[f] = function(id){
      var r = _f.apply(this, arguments);
      try { var d = NPC_DOSS.filter(function(x){ return x.id === id; })[0]; if(d && d.log && d.log[0]) manda("🗡 <b>" + esc(npcNome(d)) + "</b>\n" + esc(testoDa(d.log[0]))); } catch(e){}
      return r;
    };
  });

  /* ---------- interruttore «📣 Telegram» in cima a Plancia e dossier ---------- */
  function interruttori(){
    ["m-plancia", "m-npcgen"].forEach(function(sid){
      var s = document.getElementById(sid); if(!s || s.querySelector(".tcj-scontro-tg")) return;
      var b = document.createElement("button"); b.type = "button"; b.className = "tcj-scontro-tg";
      var corpo = s.querySelector(":scope > .msec-body");
      if(corpo) corpo.insertBefore(b, corpo.firstChild); else { var t = s.querySelector(".msecl"); (t || s.firstChild).insertAdjacentElement("afterend", b); }
    });
    var on = tgAcceso();
    document.querySelectorAll(".tcj-scontro-tg").forEach(function(b){
      b.textContent = on ? "📣 Tiri su Telegram: sì" : "🔕 Tiri su Telegram: no"; b.setAttribute("aria-pressed", String(on)); b.classList.toggle("on", on);
      b.title = (window.TCJTG && TCJTG.pronto()) ? "Tocca per accendere o spegnere" : "Il bot non è collegato su questo dispositivo (capitolo «Telegram e messaggi»)";
    });
  }
  document.addEventListener("click", function(e){
    var b = e.target.closest && e.target.closest(".tcj-scontro-tg"); if(!b) return;
    try { localStorage.setItem(LOC, tgAcceso() ? "0" : "1"); } catch(er){} interruttori();
  });
  window.addEventListener("load", function(){ setTimeout(function(){ interruttori(); try { plRender(); } catch(e){} try { npcRender(); } catch(e){} }, 50); });
})();
