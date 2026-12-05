/* Zona Master — Plancia Behemoth e dossier umanoidi dentro lo scontro (5/12)
   - «⚔ Aggiungi allo scontro» su ogni Behemoth della Plancia e su ogni dossier umanoide: chiede l'iniziativa
     e lo mette nella barra dell'iniziativa del gruppo (la stessa sul sito completo e sul sito della scheda).
     Se c'è già, cambia solo l'iniziativa.
   - I tiri dei Behemoth (attacchi e 1D20) e degli umanoidi (Attacca, Spara/Scocca) vanno anche nel gruppo Telegram,
     con il bot collegato nel capitolo «Sessione di gioco» (window.TCJTG). Si può spegnere con «📣 Telegram».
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
  function npcNome(d){ return (d.role || "Umanoide") + (d.num ? " #" + d.num : ""); }

  /* ---------- aggiungi allo scontro ---------- */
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
    window.grIniAggiungi({ src: "npc:" + id, nome: n }, v);
  };
  function bottone(fn, id){ return '<button type="button" class="tcj-scontro-b" onclick="' + fn + "('" + id + "')\" title=\"Lo mette nella barra dell'iniziativa\">⚔ Aggiungi allo scontro</button>"; }
  if(typeof plCard === "function"){ var _pc = plCard; plCard = function(id){ var h = _pc.apply(this, arguments); return h.replace(/^(\s*<div[^>]*>)/, "$1" + bottone("tcjScontroBeh", id)); }; }
  if(typeof npcCard === "function"){ var _nc = npcCard; npcCard = function(d){ var h = _nc.apply(this, arguments); return h.replace(/^(\s*<div[^>]*>)/, "$1" + bottone("tcjScontroNpc", d.id)); }; }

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
      b.title = (window.TCJTG && TCJTG.pronto()) ? "Tocca per accendere o spegnere" : "Il bot non è collegato su questo dispositivo (capitolo «Sessione di gioco»)";
    });
  }
  document.addEventListener("click", function(e){
    var b = e.target.closest && e.target.closest(".tcj-scontro-tg"); if(!b) return;
    try { localStorage.setItem(LOC, tgAcceso() ? "0" : "1"); } catch(er){} interruttori();
  });
  window.addEventListener("load", function(){ setTimeout(function(){ interruttori(); try { plRender(); } catch(e){} try { npcRender(); } catch(e){} }, 50); });
})();
