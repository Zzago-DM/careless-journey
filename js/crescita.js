/* ================= ⭐ Crescita dello Slayer (15/12/2026) =================
   1. Limiti delle celle per rango (letti da cellRefresh in js/area-giocatori.js):
      Novizio 1–5: 3 slot, solo Vigore e Tecnica, tutto al +3
      Cacciatore 6–10: 3 slot, al massimo 1 cella di Forza, tutto al +3
      Discepolo 11–15: 6 slot, Vigore e Tecnica fino al +6, Forza al massimo 2 e solo al +3 (bilanciamento imposto)
      Maestro 16–20: tutte fino al +6, sempre al massimo 2 celle di Forza
      Fenice dal 21: nessun limite
   2. Pop-up di crescita quando il livello sale: punti alle caratteristiche da assegnare lì (si scrivono nella scheda),
      PV ricalcolati con la COST nuova (pulsante per scriverli), punti alle caratteristiche
      (ogni 2 livelli fino al 20: livelli 2, 6, 10, 14, 18 → FOR, DES, COST; 4, 8, 12, 16, 20 → SAG, INT, CAR),
      bonus di competenza (+3 al 5, +4 al 9, +5 al 13, +6 al 17, come nel Manuale) e, a inizio rango (6, 11, 16, 21),
      rango, dadi dell'arma, pistola o arco e celle. Più cose allo stesso livello = un solo pop-up.
      Il livello «già visto» è salvato nella scheda (online): il pop-up compare una volta sola, sul primo sito o
      dispositivo che apre la scheda dopo la salita di livello. Il Master che guarda la scheda di un player non lo vede. */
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

  /* bonus di competenza (Manuale, come D&D): +2 ai livelli 1–4, +3 dal 5, +4 dal 9, +5 dal 13, +6 dal 17; poi si ferma */
  function competenza(l){ return 2 + Math.floor((Math.min(l, 20) - 1) / 4); }
  /* punti alle caratteristiche (ogni 2 livelli, fino al 20) */
  var GR = { men: ["SAG", "INT", "CAR"], fis: ["FOR", "DES", "COST"] };
  var NOMI = { FOR: "Forza", DES: "Destrezza", COST: "Costituzione", SAG: "Saggezza", INT: "Intelligenza", CAR: "Carisma" };
  function gruppo(l){ if(l % 2 || l > 20) return null; return l % 4 === 2 ? GR.fis : GR.men; }   /* Manuale: livello 2 FOR, DES, COST; livello 4 SAG, INT, CAR; e così via */

  var $ = function(i){ return document.getElementById(i); };
  function val(id){ var e = $(id); return e ? e.value : ""; }
  function esc(t){ return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function pg(){ try { return scCur; } catch(e){ return ""; } }
  /* livello «già visto»: sta nella scheda stessa (campo nascosto sc-lvlvisto), salvata online. Così il pop-up compare
     una volta sola, sul primo sito o dispositivo che apre la scheda, e da nessun'altra parte (niente punti dati due volte) */
  function visto(){ return parseInt(val("sc-lvlvisto"), 10) || 0; }
  function segna(l){ var e = $("sc-lvlvisto"); if(!e) return; e.value = String(l); salva(); }
  /* il Master che guarda la scheda di un player con il suo accesso: niente pop-up e niente segno, lo vede il player */
  function vistaMaster(){ try { return typeof paMaster === "function" && paMaster() && paOpenList().indexOf(pg()) < 0; } catch(e){ return false; } }
  function livello(){ return typeof wpnLvl === "function" ? wpnLvl() : (parseInt(val("sc-lvl"), 10) || 0); }
  function base(id){ var v = parseInt(val("scv-" + id), 10); return isNaN(v) ? null : v; }
  function salva(){ try { if(typeof paAuto === "function") paAuto(); } catch(e){} }

  /* stato del pop-up aperto: livelli, punti assegnati per livello, se già scritti nella scheda */
  var S = null;
  function assegnati(id){ var t = 0; S.liv.forEach(function(L){ t += (S.pt[L] || {})[id] || 0; }); return t; }
  function usati(L){ var o = S.pt[L] || {}, t = 0; for(var k in o) t += o[k]; return t; }

  /* ⬡ esagono delle statistiche, accanto al pop-up (si accende e spegne; la scelta resta su questo dispositivo).
     In grigio le caratteristiche di adesso, in oro come diventano con i punti appena assegnati */
  var ESA = (function(){ try { return localStorage.getItem("tcj-lvup-esa") !== "0"; } catch(e){ return true; } })();
  var ORD = ["FOR", "DES", "COST", "INT", "SAG", "CAR"];
  function esagono(){
    var v0 = ORD.map(function(id){ return base(id) || 0; }), v1 = ORD.map(function(id, i){ return v0[i] + (S.fatto ? 0 : assegnati(id)); });
    var max = Math.max(20, Math.max.apply(null, v1)), cx = 110, cy = 104, R = 70, n = 6;
    function pt(i, r){ var a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }
    function poli(v){ return v.map(function(x, i){ return pt(i, R * Math.max(0.04, x / max)).map(function(z){ return z.toFixed(1); }).join(","); }).join(" "); }
    var h = '<svg viewBox="0 0 220 212" role="img" aria-label="Statistiche">';
    [0.25, 0.5, 0.75, 1].forEach(function(f){ h += '<polygon class="lvup-esa-g" points="' + ORD.map(function(_, i){ return pt(i, R * f).join(","); }).join(" ") + '"/>'; });
    ORD.forEach(function(_, i){ var p = pt(i, R); h += '<line class="lvup-esa-g" x1="' + cx + '" y1="' + cy + '" x2="' + p[0] + '" y2="' + p[1] + '"/>'; });
    h += '<polygon class="lvup-esa-v0" points="' + poli(v0) + '"/><polygon class="lvup-esa-v1" points="' + poli(v1) + '"/>';
    ORD.forEach(function(id, i){ var p = pt(i, R + 18), su = v1[i] > v0[i];
      h += '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 4).toFixed(1) + '" text-anchor="middle" class="lvup-esa-l' + (su ? " su" : "") + '">' + id + ' ' + (v0[i] ? v1[i] : "—") + (su ? " ▲" : "") + '</text>'; });
    return h + '</svg>';
  }

  function contenuto(){
    var da = S.da, a = S.a;
    var h = '<div class="lvup-tit">⭐ ' + (a - da > 1 ? "Livelli " + (da + 1) + "–" + a : "Livello " + a) + '</div>';
    h += '<div class="lvup-sub">' + esc(($("pa-title") || {}).textContent || "") + ' sale di livello'
      + ' <button type="button" class="lvup-esab' + (ESA ? " on" : "") + '" data-lvup="esa" title="Mostra o nascondi l\'esagono delle statistiche">⬡ Esagono</button></div>';
    /* caratteristiche: si assegnano qui, così i PV si ricalcolano con la COST nuova */
    if(S.liv.length){
      h += '<div class="lvup-sez"><b>📊 Caratteristiche</b>';
      S.liv.forEach(function(L){
        var g = gruppo(L), u = usati(L);
        h += '<div class="lvup-car"><div class="lvup-carh">Livello ' + L + ' · 2 punti a ' + g.join(", ") + ' <i>' + (S.fatto ? "✓ scritti" : (2 - u) + " da assegnare") + '</i></div>';
        g.forEach(function(id){
          var b0 = base(id), q = (S.pt[L] || {})[id] || 0;
          h += '<div class="lvup-st"><span>' + NOMI[id] + '</span>'
            + '<button type="button" data-lvup="meno:' + L + ':' + id + '"' + (S.fatto || !q ? " disabled" : "") + '>−</button>'
            + '<b>' + (q ? "+" + q : "0") + '</b>'
            + '<button type="button" data-lvup="piu:' + L + ':' + id + '"' + (S.fatto || u >= 2 ? " disabled" : "") + '>+</button>'
            + '<small>' + (b0 == null ? "—" : S.fatto || !assegnati(id) ? b0 : b0 + " → " + (b0 + assegnati(id))) + '</small></div>';
        });
        h += '</div>';
      });
      var tutti = S.liv.every(function(L){ return usati(L) === 2; });
      h += S.fatto ? '<small>Caratteristiche aggiornate nella scheda.</small>'
        : '<div class="lvup-az"><button type="button" class="lvup-b" data-lvup="applica"' + (tutti ? "" : " disabled") + '>✓ Scrivi nella scheda</button>'   /* solo a punti finiti: dopo aver scritto non se ne possono più aggiungere */
          + (tutti ? "" : '<small>Tutti e due su una caratteristica, o +1 e +1 su due dello stesso gruppo.</small>') + '</div>';
      h += '</div>';
    }
    /* Punti Vita: con la COST di adesso più i punti appena assegnati */
    var c0 = base("COST"), cost = c0 == null ? null : c0 + (S.fatto ? 0 : assegnati("COST"));
    var bc = cost == null ? null : Math.floor((cost - 10) / 2), b = bc == null ? 0 : bc, pv = 20 + (5 + b) * a, ora = val("sc-pvmax");
    h += '<div class="lvup-sez"><b>❤ Punti Vita</b><p>I Punti Vita massimi vanno aggiornati' + (S.liv.some(function(L){ return gruppo(L) === GR.fis; }) ? ": se metti punti in Costituzione, il conto cambia qui sotto." : ".") + '</p>'
      + '<div class="lvup-form">20 + (5 ' + (bc == null ? "+ bonus COST" : b < 0 ? "− " + (-b) : "+ " + b) + ') × ' + a + ' = <b>' + pv + '</b></div>'
      + '<small>20 + (5 + il tuo bonus di Costituzione attuale) × il tuo livello' + (ora ? ' · ora nella scheda: ' + esc(ora) : "") + (bc == null ? " · scrivi la COST nella scheda per il conto esatto" : "") + '</small>'
      + (bc != null && String(ora) !== String(pv) ? '<div class="lvup-az"><button type="button" class="lvup-b" data-lvup="pv:' + pv + '">❤ Porta i PV massimi a ' + pv + '</button></div>' : bc != null ? '<small>✓ PV massimi già a ' + pv + '.</small>' : "")
      + '</div>';
    /* competenza */
    var k0 = competenza(da), k1 = competenza(a);
    if(k1 > k0) h += '<div class="lvup-sez"><b>🎯 Bonus di competenza</b><p>Da +' + k0 + ' a <b>+' + k1 + '</b>: aggiornalo nel riquadro delle competenze.</p>'
      + (a >= 17 ? '<small>È il massimo: non sale più.</small>' : "") + '</div>';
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
    h += '<div class="lvup-btns"><button type="button" class="nv-go" data-lvup="chiudi">' + (S.liv.length && !S.fatto ? "Chiudi (i punti li assegno dopo)" : "Ho capito") + '</button></div>';
    return h;
  }
  function disegna(){
    var o = $("lvup-ov"); if(!o || !S) return;
    var box = o.querySelector(".lvup-box"); box.classList.toggle("con-esa", ESA);
    box.innerHTML = (ESA ? '<div class="lvup-esa">' + esagono() + '<small>In oro come diventano con i punti assegnati</small></div>' : "") + '<div class="lvup-cont">' + contenuto() + '</div>';
  }
  function chiudi(){ S = null; var o = $("lvup-ov"); if(o){ o.classList.remove("on"); setTimeout(function(){ if(!o.classList.contains("on")) o.remove(); }, 300); } }
  /* scrive i punti nella scheda (caratteristiche e modificatori) e salva */
  function applica(){
    var cambi = {};
    S.liv.forEach(function(L){ var o = S.pt[L] || {}; for(var id in o) cambi[id] = (cambi[id] || 0) + o[id]; });
    for(var id in cambi){ var e = $("scv-" + id); if(!e || !cambi[id]) continue; var v = parseInt(e.value, 10); e.value = (isNaN(v) ? 10 : v) + cambi[id]; }
    try { if(typeof scRecalc === "function") scRecalc(); } catch(e){}
    S.fatto = true; salva();
    try { if(typeof sfxPlay === "function") sfxPlay("tick"); } catch(e){}
  }
  function scriviPv(n){
    var m = $("sc-pvmax"); if(!m) return;
    m.value = n; m.dispatchEvent(new Event("input", { bubbles: true })); m.dispatchEvent(new Event("change", { bubbles: true }));
    salva();
    try { if(typeof sfxPlay === "function") sfxPlay("mend"); } catch(e){}
  }
  function mostra(da, a){
    var liv = []; for(var L = da + 1; L <= a; L++) if(gruppo(L)) liv.push(L);
    S = { da: da, a: a, liv: liv, pt: {}, fatto: false };
    var o = $("lvup-ov");
    if(!o){
      o = document.createElement("div"); o.id = "lvup-ov"; o.className = "lvup-ov";
      o.innerHTML = '<div class="lvup-box" role="dialog" aria-modal="true"></div>';
      o.addEventListener("click", function(e){
        if(e.target === o) return chiudi();
        var t = e.target.closest && e.target.closest("[data-lvup]"); if(!t || t.disabled || !S) return;
        var p = t.getAttribute("data-lvup").split(":");
        if(p[0] === "chiudi") return chiudi();
        if(p[0] === "piu" || p[0] === "meno"){ var L = +p[1], id = p[2], q = S.pt[L] = S.pt[L] || {}; q[id] = Math.max(0, Math.min(2, (q[id] || 0) + (p[0] === "piu" ? 1 : -1))); if(usati(L) > 2) q[id]--; }
        else if(p[0] === "applica") applica();
        else if(p[0] === "esa"){ ESA = !ESA; try { localStorage.setItem("tcj-lvup-esa", ESA ? "1" : "0"); } catch(er){} }
        else if(p[0] === "pv") scriviPv(+p[1]);
        disegna();
      });
      document.body.appendChild(o);
    }
    disegna();
    void o.offsetWidth; o.classList.add("on");
    try { if(typeof sfxPlay === "function") sfxPlay("charge"); } catch(e){}
  }
  window.crescitaMostra = mostra;   /* per le prove: crescitaMostra(5, 6) */

  /* confronta il livello della scheda con quello già visto su questo dispositivo */
  function controlla(){
    if(!$("scv-FOR") || !$("sc-lvl") || !$("sc-lvlvisto")) return;   /* scheda chiusa */
    if(vistaMaster()) return;
    var l = livello(); if(!l) return;
    var v = visto();
    if(v && l > v) mostra(v, l);
    if(l > v) segna(l);   /* la prima volta (niente salvato) si segna e basta: nessun pop-up per i livelli già raggiunti. Non scende mai: se il livello viene abbassato e rialzato, il pop-up non torna (niente punti dati due volte) */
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
