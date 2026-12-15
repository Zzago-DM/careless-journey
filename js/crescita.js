/* ================= ⭐ Crescita dello Slayer (15/12/2026) =================
   1. Limiti delle celle per rango (letti da cellRefresh in js/area-giocatori.js):
      Novizio 1–5: 3 slot, solo Vigore e Tecnica, tutto al +3
      Cacciatore 6–10: 3 slot, al massimo 1 cella di Forza, tutto al +3
      Discepolo 11–15: 6 slot, Vigore e Tecnica fino al +6, Forza al massimo 2 e solo al +3 (bilanciamento imposto)
      Maestro 16–20: tutte fino al +6, sempre al massimo 2 celle di Forza
      Fenice dal 21: nessun limite
   2. Pop-up di crescita quando il livello sale: PV (formula, da aggiornare a mano), punti alle caratteristiche
      (ogni 2 livelli fino al 20: livelli 2, 6, 10, 14, 18 → SAG, INT, CAR; 4, 8, 12, 16, 20 → FOR, DES, COST),
      bonus di competenza (+1 ogni 4 livelli, +7 al 20 e poi si ferma) e, a inizio rango (6, 11, 16, 21),
      rango, dadi dell'arma, pistola o arco e celle. Più cose allo stesso livello = un solo pop-up.
      Il livello «già visto» è salvato su questo dispositivo per ogni personaggio: se il Master alza il livello,
      il pop-up compare la prima volta che si riapre la scheda. */
(function(){
  "use strict";
  var RANGHI = [
    { k: "novizio",    n: "Novizio",    da: 1,  slot: 3, forza: 0, vt6: false, f6: false, t: "3 celle, solo di Vigore e di Tecnica, tutte al +3." },
    { k: "cacciatore", n: "Cacciatore", da: 6,  slot: 3, forza: 1, vt6: false, f6: false, t: "3 celle. Si sbloccano le celle di Forza: al massimo 1. Tutte al +3." },
    { k: "discepolo",  n: "Discepolo",  da: 11, slot: 6, forza: 2, vt6: true,  f6: false, t: "6 celle. Vigore e Tecnica fino al +6; al massimo 2 celle di Forza, solo al +3." },
    { k: "maestro",    n: "Maestro",    da: 16, slot: 6, forza: 2, vt6: true,  f6: true,  t: "6 celle, tutte fino al +6; sempre al massimo 2 celle di Forza." },
    { k: "fenice",     n: "Fenice",     da: 21, slot: 6, forza: 6, vt6: true,  f6: true,  t: "Cadono tutti i limiti: 6 celle di qualsiasi tipo, tutte fino al +6." }
  ];
  function riDi(l){ return l <= 5 ? 0 : l <= 10 ? 1 : l <= 15 ? 2 : l <= 20 ? 3 : 4; }
  window.cellRegole = function(){
    var ri = typeof wpnRi === "function" ? wpnRi() : -1;
    return ri < 0 ? null : Object.assign({ ri: ri }, RANGHI[ri]);
  };
  window.cellRegoleTesto = function(ri){ return RANGHI[ri] ? RANGHI[ri].t : ""; };

  /* bonus di competenza: +2, poi +1 ogni 4 livelli; al 20 arriva a +7 e si ferma */
  function competenza(l){ return 2 + Math.floor(Math.min(l, 20) / 4); }
  /* punti alle caratteristiche (ogni 2 livelli, fino al 20) */
  function gruppo(l){ if(l % 2 || l > 20) return ""; return l % 4 === 2 ? "SAG, INT o CAR" : "FOR, DES o COST"; }

  var $ = function(i){ return document.getElementById(i); };
  function val(id){ var e = $(id); return e ? e.value : ""; }
  function esc(t){ return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function pg(){ try { return scCur; } catch(e){ return ""; } }
  function chiave(){ return "tcj-lvl-visto-" + pg(); }
  function visto(){ try { return parseInt(localStorage.getItem(chiave()), 10) || 0; } catch(e){ return 0; } }
  function segna(l){ try { localStorage.setItem(chiave(), String(l)); } catch(e){} }
  function livello(){ return typeof wpnLvl === "function" ? wpnLvl() : (parseInt(val("sc-lvl"), 10) || 0); }

  function contenuto(da, a){
    var cost = parseInt(val("scv-COST"), 10), bc = isNaN(cost) ? null : Math.floor((cost - 10) / 2);
    var b = bc == null ? 0 : bc, pv = 20 + (5 + b) * a, ora = val("sc-pvmax");
    var h = '<div class="lvup-tit">⭐ ' + (a - da > 1 ? "Livelli " + (da + 1) + "–" + a : "Livello " + a) + '</div>';
    h += '<div class="lvup-sub">' + esc(($("pa-title") || {}).textContent || "") + ' sale di livello</div>';
    /* Punti Vita: sempre */
    h += '<div class="lvup-sez"><b>❤ Punti Vita</b><p>I Punti Vita massimi vanno aggiornati.</p>'
      + '<div class="lvup-form">20 + (5 ' + (bc == null ? "+ bonus COST" : b < 0 ? "− " + (-b) : "+ " + b) + ') × ' + a + ' = <b>' + pv + '</b></div>'
      + '<small>20 + (5 + il tuo bonus di Costituzione attuale) × il tuo livello' + (ora ? ' · ora nella scheda: ' + esc(ora) : "") + (bc == null ? " · scrivi la COST nella scheda per il conto esatto" : "") + '</small></div>';
    /* caratteristiche */
    var car = [];
    for(var l = da + 1; l <= a; l++){ var g = gruppo(l); if(g) car.push("Livello " + l + ": 2 punti a " + g); }
    if(car.length) h += '<div class="lvup-sez"><b>📊 Caratteristiche</b>' + car.map(function(x){ return "<p>" + esc(x) + "</p>"; }).join("")
      + '<small>Tutti e due su una caratteristica, o +1 e +1 su due dello stesso gruppo.</small></div>';
    /* competenza */
    var c0 = competenza(da), c1 = competenza(a);
    if(c1 > c0) h += '<div class="lvup-sez"><b>🎯 Bonus di competenza</b><p>Da +' + c0 + ' a <b>+' + c1 + '</b>: aggiornalo nel riquadro delle competenze.</p>'
      + (a >= 20 ? '<small>Dal livello 20 non sale più.</small>' : "") + '</div>';
    /* nuovo rango */
    var r0 = riDi(da), r1 = riDi(a);
    if(r1 > r0){
      var R = RANGHI[r1], arma = val("sc-wcat"), W = typeof WD !== "undefined" ? WD.filter(function(w){ return w.n === arma; })[0] : null;
      var arco = val("sc-arma2t") === "arco", sup = arco ? ["2D4", "2D6", "2D8", "2D10", "2D12"][r1] : ["1D4", "2D4", "3D4", "4D4", "5D4"][r1];
      h += '<div class="lvup-sez lvup-rango"><b>🏅 Nuovo rango: ' + esc(R.n) + '</b>'
        + (W ? '<p>⚔ ' + esc(W.n) + ': <b>' + esc(W.tr[r1]) + '</b></p>' : "")
        + '<p>' + (arco ? "🏹 Arco: 1 freccia, <b>" : "🔫 Pistola: <b>") + sup + '</b></p>'
        + '<p>💠 Celle: ' + esc(R.t) + '</p></div>';
    }
    h += '<div class="lvup-btns"><button type="button" class="nv-go" data-lvup="chiudi">Ho capito</button></div>';
    return h;
  }
  function chiudi(){ var o = $("lvup-ov"); if(o){ o.classList.remove("on"); setTimeout(function(){ if(!o.classList.contains("on")) o.remove(); }, 300); } }
  function mostra(da, a){
    var o = $("lvup-ov");
    if(!o){
      o = document.createElement("div"); o.id = "lvup-ov"; o.className = "lvup-ov";
      o.innerHTML = '<div class="lvup-box" role="dialog" aria-modal="true"></div>';
      o.addEventListener("click", function(e){ if(e.target === o || (e.target.closest && e.target.closest('[data-lvup="chiudi"]'))) chiudi(); });
      document.body.appendChild(o);
    }
    o.querySelector(".lvup-box").innerHTML = contenuto(da, a);
    void o.offsetWidth; o.classList.add("on");
    try { if(typeof sfxPlay === "function") sfxPlay("charge"); } catch(e){}
  }
  window.crescitaMostra = mostra;   /* per le prove: crescitaMostra(5, 6) */

  /* confronta il livello della scheda con quello già visto su questo dispositivo */
  function controlla(){
    if(!$("scv-FOR") || !$("sc-lvl")) return;   /* scheda chiusa */
    var l = livello(); if(!l) return;
    var v = visto();
    if(v && l > v) mostra(v, l);
    if(l !== v) segna(l);   /* la prima volta (niente salvato) si segna e basta: nessun pop-up per i livelli già raggiunti */
  }
  /* alla riapertura della scheda (anche dopo un cambio del Master) */
  if(typeof window.scBuild === "function" && !window.scBuild._cr){
    var b0 = window.scBuild;
    window.scBuild = function(){ var r = b0.apply(this, arguments); setTimeout(controlla, 400); return r; };
    window.scBuild._cr = true;
  }
  /* quando si cambia il livello a mano: al «change» (fine scrittura o frecce), non a ogni cifra */
  document.addEventListener("change", function(e){ if(e.target && e.target.id === "sc-lvl") setTimeout(controlla, 60); });
  document.addEventListener("keydown", function(e){ if(e.key === "Escape" && $("lvup-ov")) chiudi(); });
})();
