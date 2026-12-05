/* 💀 A terra (0 PV) — sul sito completo e sul sito della scheda (5/12)
   Regole (Manuale, «Atterramento e morte», decise il 24/11):
   - a 0 PV lo Slayer non muore: va a terra. Tutti gli stati (e i token) spariscono subito.
   - la scheda si blocca finché non si rialza: può solo
       🎲 «Tira per rialzarti»: 1D20 puro, CD 7 → 13 → 15 → 19 (sale a ogni tentativo, anche riuscito). Riesce: torna con 1D6 PV. Fallisce: resta a terra.
          Al 3° tiro fallito nello stesso scontro sviene: non può più rialzarsi da solo, lo rialza solo un compagno (Manuale, cap. 14).
          Costa l'azione principale. Nello stesso scontro la CD non riparte: continua da dove era arrivata.
       ✚ «Rianima»: se il tiro l'ha fatto col bot di Telegram, o se un compagno lo ha rianimato (1D6 PV, o di più con Medico):
          scrive i PV con cui torna (o li tira qui con 1D6).
   - il tiro va nel quadro del Gruppo e su Telegram come tutti gli altri. */
(function(){
  "use strict";
  var CD = [7, 13, 15, 19], MAXT = 3;   /* CD: per tentativo (t); svenimento: al 3° fallimento (n) */
  function $(i){ return document.getElementById(i); }
  function pg(){ try { return scCur; } catch(e){ return ""; } }
  function aperta(){ try { return typeof paIsOpen === "function" ? paIsOpen(pg()) : true; } catch(e){ return true; } }
  function d(n){ var a = new Uint32Array(1); crypto.getRandomValues(a); return 1 + (a[0] % n); }
  function pv(){ var p = $("sc-pv"); if(!p || p.value === "") return null; var v = parseInt(p.value, 10); return isNaN(v) ? null : v; }
  function chiave(){ return "tcj-ko-" + pg(); }
  function stato(){ try { return JSON.parse(localStorage.getItem(chiave()) || "null") || { n: 0 }; } catch(e){ return { n: 0 }; } }
  function salva(o){ try { localStorage.setItem(chiave(), JSON.stringify(o)); } catch(e){} }
  function suono(n){ try { if(typeof sfxPlay === "function") sfxPlay(n); } catch(e){} }
  function metti(v){
    var p = $("sc-pv"); if(!p) return; p.value = v;
    ["input", "change"].forEach(function(t){ p.dispatchEvent(new Event(t, { bubbles: true })); });
    try { if(typeof paAuto === "function") paAuto(); } catch(e){}
  }
  function tiro(nome, r, f, c, x){ try { if(typeof window.grTiro === "function") window.grTiro(pg(), nome, r, f, c || "", x || ""); } catch(e){} }
  var box = null, eraKo = false, chi = "";
  function cdOra(){ var s = stato(); return CD[Math.min(s.t || 0, CD.length - 1)]; }
  function disegna(msg){
    var wrap = document.querySelector("#scheda .sc-wrap:not(.am-clone)"); if(!wrap) return;
    if(!box){ box = document.createElement("div"); box.className = "ko-ov"; box.setAttribute("role", "alertdialog"); box.setAttribute("aria-label", "A terra"); }
    if(box.parentNode !== wrap.parentNode) wrap.parentNode.insertBefore(box, wrap);
    var s = stato(), svenuto = s.n >= MAXT;
    box.innerHTML = '<div class="ko-box"><div class="ko-ico">💀</div><h3>A terra</h3>'
      + '<p>Sei a 0 PV: non muori, ma finché non ti rialzi la scheda è bloccata. Gli stati sono spariti.</p>'
      + (svenuto ? '<div class="ko-cd ko-sv">😵 <b>Svenuto</b><small>3 tiri falliti in questo scontro: non puoi più rialzarti da solo, ti rialza solo un compagno</small></div>'
                 : '<div class="ko-cd">Prossimo tentativo: <b>CD ' + cdOra() + '</b><small>' + (s.n ? "tiri falliti: " + s.n + " su 3" : (s.t ? "tentativo n° " + (s.t + 1) : "primo tentativo")) + ' · 7 → 13 → 15 → 19</small></div>')
      + (msg ? '<div class="ko-msg">' + msg + '</div>' : "")
      + (svenuto ? "" : '<div class="ko-az"><button type="button" class="ko-tira">🎲 Tira per rialzarti <small>1D20 puro · costa l\'azione principale</small></button></div>')
      + '<div class="ko-ri"><span>' + (svenuto ? "Quando un compagno ti rianima:" : "Hai tirato col bot di Telegram o ti ha rianimato un compagno?") + '</span>'
      + '<span class="ko-ri-r"><input type="text" inputmode="numeric" maxlength="3" placeholder="PV" aria-label="PV con cui torni"><button type="button" class="ko-d6" title="Tira 1D6 qui">🎲 1D6</button><button type="button" class="ko-riani">✚ Rianima</button></span></div></div>';
    wrap.classList.add("ko-bloccata"); wrap.setAttribute("inert", "");
  }
  function togli(){ var wrap = document.querySelector("#scheda .sc-wrap:not(.am-clone)"); if(wrap){ wrap.classList.remove("ko-bloccata"); wrap.removeAttribute("inert"); } if(box) box.remove(); }
  function giu(){
    eraKo = true;
    try { if(typeof window.grAzzeraStati === "function") window.grAzzeraStati(); } catch(e){}
    var s = stato(); if(!(window.grScontroAcceso && window.grScontroAcceso()) && !s.dentro){ s.n = 0; s.t = 0; }   /* nuovo scontro: la CD riparte */
    s.dentro = true; salva(s);
    suono("crack"); disegna();
  }
  function su(pvNuovi, come){
    var s = stato(); s.dentro = !!(window.grScontroAcceso && window.grScontroAcceso()); if(!s.dentro){ s.n = 0; s.t = 0; } salva(s);
    eraKo = false; togli(); metti(pvNuovi); suono("mend");
    try { if(typeof window.ssMostraTiro !== "function"){ /* sito completo: un avviso semplice */ } } catch(e){}
  }
  document.addEventListener("click", function(e){
    if(!box || !box.contains(e.target)) return;
    if(e.target.closest(".ko-tira")){
      if(stato().n >= MAXT) return;
      var cd = cdOra(), r = d(20), ok = r >= cd, s = stato(); s.t = (s.t || 0) + 1; salva(s);
      if(ok){
        var p6 = d(6);
        tiro("Rialzarsi (CD " + cd + ")", r, "1d20", r === 20 ? "su" : "", "💀 A terra · 1D20 puro [" + r + "] contro CD " + cd + " → si rialza con 1D6 = " + p6 + " PV");
        su(p6);
        mostra("💪 Ti rialzi! 1D20 = <b>" + r + "</b> (CD " + cd + ") · torni con <b>" + p6 + " PV</b> (1D6)");
      } else {
        s.n++; salva(s);
        var sv = s.n >= MAXT;
        tiro("Rialzarsi (CD " + cd + ")", r, "1d20", r === 1 ? "giu" : "", "💀 A terra · 1D20 puro [" + r + "] contro CD " + cd + (sv ? " → 3° tiro fallito: SVIENE, lo rialza solo un compagno" : " → resta a terra (prossima CD " + cdOra() + ")"));
        suono("off"); disegna("1D20 = <b>" + r + "</b>: non basta (CD " + cd + "). " + (sv ? "Era il terzo tiro fallito: <b>svieni</b>." : "Resti a terra; al prossimo turno la CD sarà <b>" + cdOra() + "</b>."));
      }
      return;
    }
    if(e.target.closest(".ko-d6")){ var x = d(6), inp = box.querySelector(".ko-ri input"); inp.value = x; suono("dice"); return; }
    if(e.target.closest(".ko-riani")){
      var v = parseInt((box.querySelector(".ko-ri input") || {}).value, 10);
      if(isNaN(v) || v < 1){ var i2 = box.querySelector(".ko-ri input"); i2.focus(); i2.classList.add("err"); setTimeout(function(){ i2.classList.remove("err"); }, 900); return; }
      tiro("Rianimato", v + " PV", "", "", "✚ Torna in piedi con " + v + " PV (tiro col bot o rianimato da un compagno)");
      su(v); mostra("✚ Rianimato: torni con <b>" + v + " PV</b>.");
    }
  });
  var toast = null;
  function mostra(h){
    if(!toast){ toast = document.createElement("div"); toast.className = "sync-toast"; toast.setAttribute("role", "status"); document.body.appendChild(toast); }
    toast.innerHTML = h; toast.classList.remove("on"); void toast.offsetWidth; toast.classList.add("on");
    clearTimeout(mostra._t); mostra._t = setTimeout(function(){ toast.classList.remove("on"); }, 6000);
  }
  /* controllo continuo: i PV arrivano a 0 (danno, fine del turno, Master) → a terra */
  setInterval(function(){
    var k = pg(); if(k !== chi){ chi = k; eraKo = false; togli(); }
    if(!aperta()) { if(box && box.parentNode) togli(); return; }
    var v = pv(), max = parseInt(($("sc-pvmax") || {}).value, 10);
    var ko = v !== null && v <= 0 && !isNaN(max) && max > 0;
    if(ko && !eraKo) giu();
    else if(ko && eraKo && (!box || !box.parentNode)) disegna();
    else if(!ko && eraKo){ eraKo = false; togli(); }
  }, 700);
})();
