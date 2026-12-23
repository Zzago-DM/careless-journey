/* Zona Master — turni dentro i dossier umanoidi e la Plancia Behemoth (16/12/2026)
   - In cima ai dossier e alla Plancia una barra fissa: round, chi tocca adesso (e chi dopo) e il pulsante grande
     «⏭ Fine turno», che passa il turno al prossimo nella fila dell'iniziativa; finito il giro il round si chiude
     da solo (js/gruppo.js: stati dei player) e qui gli umanoidi nello scontro fanno il loro «Fine round».
     Senza scontro: la scelta Behemoth / NPC (accende lo scontro per tutti, e il bot tira con quelle regole).
   - Il dossier (o il Behemoth) a cui tocca si illumina e si porta in vista; ogni dossier mostra la sua iniziativa
     e il suo posto nella fila.
   - «⚔ Aggiungi allo scontro» propone l'iniziativa già tirata (1D20 + DES); «⚔ Tutti nello scontro» mette dentro
     tutti i dossier ancora in piedi in un colpo solo.
   - Ogni dossier si può modificare dopo averlo generato: nome, ruolo, arma, arma di supporto, nucleo d'attacco e di difesa.
   - Schieramento di ogni dossier: ⚔ nemico (contro i player) o 🤝 alleato (aiuta i player); e contro chi combatte:
     🗡 Slayer/NPC (regole del cap. 21) o 🐉 un Behemoth (regole degli Slayer). Gli alleati nella fila sono in verde.
   Solo sui dispositivi del Master (index.html: tcjSoloMaster). */
(function(){
  "use strict";
  function esc(s){ return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function suono(n){ try { if(typeof sfxPlay === "function") sfxPlay(n); } catch(e){} }
  function stato(){ try { return typeof grIniStato === "function" ? grIniStato() : null; } catch(e){ return null; } }
  function dossier(){ return typeof NPC_DOSS !== "undefined" ? NPC_DOSS : []; }
  function trova(id){ return dossier().filter(function(x){ return x.id === id; })[0]; }
  function bon(v){ return Math.floor(((parseInt(v, 10) || 10) - 10) / 2); }
  function segno(n){ return n >= 0 ? "+ " + n : "− " + Math.abs(n); }
  function nomeNpc(d){ return d.nome || ((d.role || "Umanoide") + (d.num ? " #" + d.num : "")); }
  window.tcjNpcNome = nomeNpc;
  function salvaNpc(d){ try { if(typeof npcRidisegna === "function") npcRidisegna(d); else { npcRender(); npcSalva(); } } catch(e){} }

  /* ---------- iniziativa: tirata e proposta ---------- */
  function tira(mod){ var d = 1 + Math.floor(Math.random() * 20); return { v: d + mod, t: "1D20 (" + d + ") " + segno(mod) }; }
  function chiedi(nome, mod){
    var r = tira(mod), v = prompt("Iniziativa di " + nome + "\nTirata: " + r.t + " = " + r.v + "\n\nPuoi cambiarla. Vuoto: la scrivi dopo nella barra.", String(r.v));
    if(v === null) return undefined;
    v = String(v).trim(); if(v === "") return null;
    var n = parseInt(v, 10); return isNaN(n) ? null : n;
  }
  function behDes(id){ try { var b = PL_BEHEMOTHS[plState[id].behIndex]; return parseInt(b.bonus.DES, 10) || 0; } catch(e){ return 0; } }
  function behNome(id){ try { return plcBeh(plState[id]).nome; } catch(e){ try { return PL_BEHEMOTHS[plState[id].behIndex].nome; } catch(er){ return "Behemoth"; } } }
  function oggNpc(d){ return { src: "npc:" + d.id, nome: nomeNpc(d), img: d.img || "", al: d.lato === "alleato" }; }
  /* 16/12/2026: un umanoide entra nello scontro col suo nome (quello che i player vedono nella barra dei turni, con la sua iniziale) */
  function chiediNome(d){
    if(d.nome) return true;
    var n = prompt("Come si chiama? (lo vedranno i player nella barra dei turni, con la sua iniziale)", "");
    if(n === null) return false;
    n = n.trim().slice(0, 30); if(n){ d.nome = n; salvaNpc(d); }
    return true;
  }
  window.tcjScontroNpc = function(id){
    if(typeof window.grIniAggiungi !== "function") return;
    var d = trova(id); if(!d) return;
    if(!chiediNome(d)) return;
    var v = chiedi(nomeNpc(d), bon(d.stats.DES)); if(v === undefined) return;
    window.grIniAggiungi(oggNpc(d), v);
  };
  window.tcjScontroBeh = function(id){
    if(typeof window.grIniAggiungi !== "function") return;
    var n = behNome(id), v = chiedi(n, behDes(id)); if(v === undefined) return;
    window.grIniAggiungi({ src: "pl:" + id, b: n }, v);
  };
  window.tcjScontroTutti = function(){
    if(typeof window.grIniAggiungiTanti !== "function") return;
    var S = stato() || { tutti: [] }, dentro = {}; S.tutti.forEach(function(x){ if(x.src) dentro[x.src] = 1; });
    var nuovi = dossier().filter(function(d){ return d.cur > 0 && !dentro["npc:" + d.id]; });
    for(var i = 0; i < nuovi.length; i++){ if(!chiediNome(nuovi[i])) return; }
    var lista = nuovi.map(function(d){ return { o: oggNpc(d), v: tira(bon(d.stats.DES)).v }; });
    if(!lista.length){ alert("Tutti i dossier ancora in piedi sono già nello scontro."); return; }
    window.grIniAggiungiTanti(lista);
  };

  /* ---------- il dossier: nome, schieramento, contro chi, iniziativa ---------- */
  function capoDossier(d){
    var al = d.lato === "alleato", beh = d.contro === "beh";
    return '<div class="mt-npc-capo">'
      + '<button type="button" class="mt-nome" onclick="tcjNpcModifica(\'' + d.id + '\')" title="Cambia nome, ruolo, armi e nuclei">✎ ' + esc(nomeNpc(d)) + '</button>'
      + '<span class="mt-ini" data-ini="' + d.id + '"></span>'
      + '<span class="mt-scelte">'
      + '<button type="button" class="mt-lato ' + (al ? "al" : "ne") + '" onclick="tcjNpcLato(\'' + d.id + '\')" title="Tocca per cambiare: nemico dei player o alleato">' + (al ? "🤝 Alleato" : "⚔ Nemico") + '</button>'
      + '<button type="button" class="mt-contro ' + (beh ? "beh" : "npc") + '" onclick="tcjNpcContro(\'' + d.id + '\')" title="Tocca per cambiare: contro chi combatte (decide le regole dei suoi tiri)">' + (beh ? "contro 🐉 Behemoth" : "contro 🗡 Slayer/NPC") + '</button>'
      + '</span></div>';
  }
  if(typeof npcCard === "function"){
    var _nc = npcCard;
    npcCard = function(d){
      var h = _nc.apply(this, arguments);
      h = h.replace(/(<div class="npc-head">)/, capoDossier(d) + "$1");
      return h.replace(/^(\s*<div class="[^"]*)"/, '$1' + (d.lato === "alleato" ? " npc-alleato" : "") + (d.contro === "beh" ? " npc-vsbeh" : "") + '"');
    };
  }
  /* Plancia: ogni Behemoth sa chi è, per illuminarlo quando tocca a lui */
  if(typeof plCard === "function"){
    var _pc = plCard;
    plCard = function(id){ return _pc.apply(this, arguments).replace(/<div class="pl-card/, '<div data-plid="' + id + '" class="pl-card'); };
  }
  function aggiornaFila(d){ if(typeof window.grIniAggiorna === "function") window.grIniAggiorna("npc:" + d.id, { nome: nomeNpc(d), al: d.lato === "alleato" ? 1 : null }); }
  window.tcjNpcLato = function(id){
    var d = trova(id); if(!d) return;
    d.lato = d.lato === "alleato" ? "nemico" : "alleato";
    if(d.lato === "alleato" && d.contro !== "beh" && (stato() || {}).lotta === "beh") d.contro = "beh";   /* alleato in uno scontro col Behemoth: di solito combatte il Behemoth */
    suono("flip"); salvaNpc(d); aggiornaFila(d);
  };
  window.tcjNpcContro = function(id){
    var d = trova(id); if(!d) return;
    d.contro = d.contro === "beh" ? "npc" : "beh"; suono("flip"); salvaNpc(d);
  };

  /* ---------- ✎ modifica del dossier ---------- */
  window.tcjNpcModifica = function(id){
    var d = trova(id); if(!d) return;
    var EL = typeof NPC_EL !== "undefined" ? NPC_EL : [], AR = typeof NPC_ARMI !== "undefined" ? NPC_ARMI : [];
    function opz(lista, cur){ return lista.map(function(x){ var v = x.k || x, n = x.n ? (x.i + " " + x.n) : ((typeof NPC_ICO !== "undefined" && NPC_ICO[x]) ? NPC_ICO[x] + " " : "") + x; return '<option value="' + esc(v) + '"' + (v === cur ? " selected" : "") + ">" + esc(n) + "</option>"; }).join(""); }
    var ov = document.createElement("div"); ov.className = "mt-mod-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true");
    ov.innerHTML = '<form class="mt-mod"><div class="mt-mod-t">✎ ' + esc(nomeNpc(d)) + '</div>'
      + '<label>Nome <small>(come lo vedranno i player nella fila)</small><input name="nome" maxlength="30" value="' + esc(d.nome || "") + '" placeholder="' + esc((d.role || "Umanoide") + (d.num ? " #" + d.num : "")) + '"></label>'
      + '<label>Ruolo<input name="role" maxlength="40" value="' + esc(d.role || "") + '"></label>'
      + '<div class="mt-mod-2"><label>Arma<select name="arma">' + opz(AR, d.arma) + '</select></label>'
      + '<label>Arma di supporto<select name="sup">' + opz(["Pistola", "Arco"], d.sup) + '</select></label></div>'
      + '<div class="mt-mod-2"><label>Nucleo d\'attacco<select name="el">' + opz(EL, d.el) + '</select></label>'
      + '<label>Nucleo di difesa<select name="dif">' + opz(EL, d.dif) + '</select></label></div>'
      + '<div class="mt-mod-2"><label>Schieramento<select name="lato"><option value="nemico"' + (d.lato !== "alleato" ? " selected" : "") + '>⚔ Nemico dei player</option><option value="alleato"' + (d.lato === "alleato" ? " selected" : "") + '>🤝 Alleato dei player</option></select></label>'
      + '<label>Combatte contro<select name="contro"><option value="npc"' + (d.contro !== "beh" ? " selected" : "") + '>🗡 Slayer o NPC</option><option value="beh"' + (d.contro === "beh" ? " selected" : "") + '>🐉 un Behemoth</option></select></label></div>'
      + '<div class="mt-mod-az"><button type="button" data-a="no">Annulla</button><button type="submit" class="si">Salva</button></div></form>';
    document.body.appendChild(ov);
    var f = ov.querySelector("form"); setTimeout(function(){ f.nome.focus(); }, 30);
    function chiudi(){ ov.remove(); }
    ov.addEventListener("click", function(e){ if(e.target === ov || (e.target.closest("[data-a]") && e.target.closest("[data-a]").getAttribute("data-a") === "no")) chiudi(); });
    ov.addEventListener("keydown", function(e){ if(e.key === "Escape") chiudi(); });
    f.addEventListener("submit", function(e){
      e.preventDefault();
      var nome = f.nome.value.trim(); if(nome) d.nome = nome; else delete d.nome;
      d.role = f.role.value.trim() || d.role || "Umanoide";
      d.arma = f.arma.value; d.sup = f.sup.value; d.el = f.el.value; d.dif = f.dif.value; d.lato = f.lato.value; d.contro = f.contro.value;
      suono("seal"); salvaNpc(d); aggiornaFila(d); chiudi();
    });
  };

  /* ---------- barra «Fine turno» in cima ai dossier e alla Plancia ---------- */
  function faccia(x){
    if(x.k) return '<span class="mt-f pg">' + esc(x.nome.charAt(0)) + '</span>';
    if(x.b) return typeof tcjBehToken === "function" ? tcjBehToken(x.b, "mt-f") : '<span class="mt-f">🐉</span>';
    return '<span class="mt-f npc' + (x.al ? " al" : "") + '">' + esc(typeof grIniziale === "function" ? grIniziale(x) : String(x.nome || "?").charAt(0).toUpperCase()) + '</span>';
  }
  function barra(sec){
    var corpo = sec.querySelector(":scope > .msec-body") || sec; if(!corpo) return;
    var b = corpo.querySelector(":scope > .mt-barra");
    if(!b){ b = document.createElement("div"); b.className = "mt-barra"; corpo.insertBefore(b, corpo.firstChild); }
    var S = stato(), npc = sec.id === "m-npcgen", h;
    if(!S){ h = '<span class="mt-b-t">Il quadro del Gruppo non è ancora pronto…</span>'; }
    else if(!S.on){
      h = '<span class="mt-b-t">⚔ Nessuno scontro acceso</span><button type="button" class="mt-b-fine mt-b-via" onclick="grIniziaScontro()">⚔ Inizia lo scontro</button>'
        + (npc ? '<button type="button" class="mt-b-tutti" onclick="tcjScontroTutti()">⚔ Tutti i dossier nello scontro</button>' : "")
        + '<small class="mt-b-n">«Inizia lo scontro» chiede che combattimento è (NPC, Behemoth o misto): si accende per tutti e il bot tira con quelle regole. Poi aggiungi i combattenti con «⚔ Aggiungi allo scontro».</small>';
    } else {
      var i = S.ord.map(function(x){ return x.id; }).indexOf(S.cur), ch = S.ord[i], dopo = i >= 0 && S.ord.length > 1 ? S.ord[(i + 1) % S.ord.length] : null, primo = !ch && S.ord.length ? S.ord[0] : null;   /* primo: le iniziative ci sono, ma nessuno ha ancora cominciato */
      h = '<span class="mt-b-r">Round <b>' + S.giro + '</b></span><div class="mt-b-lotta"></div>'
        + '<span class="mt-b-ora">' + (ch ? faccia(ch) + '<span><small>Tocca a</small><b>' + esc(ch.nome) + '</b> <i>' + ch.v + '</i>' + (ch.k ? ' <em>(aspetta il suo «Fine turno» o passalo tu)</em>' : "") + '</span>' : primo ? '<span><small>Iniziative pronte</small><b>' + S.ord.length + ' nella fila</b></span>' : '<span><b>Nessuno di turno</b><small>Scrivi le iniziative nella fila</small></span>') + '</span>'
        + (dopo ? '<span class="mt-b-dopo"><small>Poi</small>' + esc(dopo.nome) + (i === S.ord.length - 1 ? ' <em>· nuovo round</em>' : "") + '</span>' : "")
        + (npc ? '<button type="button" class="mt-b-tutti picc" onclick="tcjScontroTutti()" title="Mette nello scontro i dossier in piedi che non ci sono ancora">＋ Tutti</button>' : "")
        + (primo ? '<button type="button" class="mt-b-fine mt-b-via" onclick="grIniAvanti()">▶ Comincia: tocca a ' + esc(primo.nome.split(" ")[0]) + '</button>'
          : ch ? '<button type="button" class="mt-b-fine" onclick="grIniAvanti()">⏭ Fine turno di ' + esc(ch.nome.split(" ")[0]) + '</button>'
          : typeof window.tcjZmTurni === "function" ? '<button type="button" class="mt-b-fine mt-b-via" onclick="tcjZmTurni(true)">⏱ Apri la fila</button>' : "");
    }
    b.classList.toggle("mt-on", !!(S && S.on));   /* ferma in cima solo durante lo scontro */
    if(b._h !== h){ b._h = h; b.innerHTML = h; }
    var lb = b.querySelector(".mt-b-lotta"); if(lb && typeof window.grLottaBar === "function") window.grLottaBar(lb);
  }

  /* ---------- chi tocca si illumina; iniziativa e posto su ogni dossier ---------- */
  var ultimo = "";
  function evidenzia(){
    var S = stato(); if(!S) return;
    ["m-npcgen", "m-plancia"].forEach(function(id){ var s = document.getElementById(id); if(s) barra(s); });
    var pos = {}, val = {}; S.ord.forEach(function(x, i){ if(x.src) pos[x.src] = i + 1; }); S.tutti.forEach(function(x){ if(x.src) val[x.src] = x.v; });
    var curSrc = ""; S.ord.forEach(function(x){ if(x.id === S.cur) curSrc = x.src; });
    if(!S.on) curSrc = "";
    var nuovo = null;
    document.querySelectorAll(".npc-card[data-id]").forEach(function(c){
      var src = "npc:" + c.getAttribute("data-id"), tocca = src === curSrc, e = c.querySelector(".mt-ini");
      c.classList.toggle("mt-tocca", tocca);
      if(e){ var t = src in val ? "🎯 " + (val[src] == null ? "—" : val[src]) + (pos[src] ? " · " + pos[src] + "° nella fila" : "") + (tocca ? " · ⚔ TOCCA A LUI" : "") : "fuori dallo scontro"; if(e.textContent !== t) e.textContent = t; e.classList.toggle("dentro", src in val); }
      if(tocca && curSrc !== ultimo) nuovo = c;
    });
    document.querySelectorAll(".pl-card[data-plid]").forEach(function(c){
      var src = "pl:" + c.getAttribute("data-plid"), tocca = src === curSrc;
      c.classList.toggle("mt-tocca", tocca);
      if(tocca && curSrc !== ultimo) nuovo = c;
    });
    if(curSrc !== ultimo){ ultimo = curSrc; if(nuovo && nuovo.offsetParent){ try { nuovo.scrollIntoView({ behavior: "smooth", block: "nearest" }); } catch(e){} } }
  }

  /* ---------- nuovo round: gli umanoidi nello scontro fanno il loro «Fine round» (una volta sola per round) ---------- */
  function nuovoRound(det){
    if(!det || !det.on || typeof npcFineRound !== "function") return;
    var S = stato(); if(!S) return;
    var chiave = (S.t0 || "") + ":" + det.giro;   /* segnato nel dossier (che si salva online): niente doppioni da un altro dispositivo */
    S.tutti.forEach(function(x){
      if(!/^npc:/.test(x.src)) return;
      var d = trova(x.src.slice(4)); if(!d || d.fr === chiave) return;
      d.fr = chiave;
      if(d.st && d.st.length) npcFineRound(d.id); else { try { npcSalva(); } catch(e){} }
    });
  }
  var giroVisto = null;
  window.addEventListener("tcj-turno", function(e){
    var det = e.detail || {};
    if(giroVisto !== null && det.on && det.giro > giroVisto) nuovoRound(det);
    giroVisto = det.giro;
    evidenzia();
  });
  if(typeof npcRender === "function"){ var _nr = npcRender; npcRender = function(){ var r = _nr.apply(this, arguments); try { var t = document.querySelector("#npc-results .npc-tools"); if(t && !t.querySelector(".mt-tutti")) t.insertAdjacentHTML("beforeend", '<button type="button" class="mt-tutti" onclick="tcjScontroTutti()">⚔ Tutti nello scontro</button>'); } catch(e){} setTimeout(evidenzia, 0); return r; }; }
  setInterval(function(){ if(!document.hidden) evidenzia(); }, 1500);
  window.addEventListener("load", function(){ setTimeout(function(){ try { npcRender(); } catch(e){} try { plRender(); } catch(e){} evidenzia(); }, 120); });
})();
