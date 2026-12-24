/* Il Gruppo: Punti Vita e stati alterati di tutti gli Slayer, visibili a tutti e aggiornati in diretta.

   Dove stanno i dati: nel repository privato Zzago-DM/gruppo, file stato.json (uno per tutto il gruppo).
   - Ogni volta che un giocatore cambia PV o stati nella propria scheda, il sito invia la sua riga a stato.json
     (dopo un paio di secondi, così più tocchi di fila diventano un solo invio).
   - Ogni dispositivo con un token (di un giocatore o del Master) rilegge stato.json ogni pochi secondi
     mentre la pagina è aperta: se nulla è cambiato GitHub risponde «uguale» e non costa niente.
   - Per scrivere si usa il token del personaggio; se manca, quello del Master; se manca anche quello,
     un altro token presente sul dispositivo. Tutti i token devono includere gruppo.

   Nella scheda: PV attuali / massimi con barra e pulsanti ±, e la scelta degli stati alterati
   (salvati nella scheda come «pvmax» e «stati», quindi seguono anche il salvataggio online dell'area). */
(function(){
  "use strict";
  var OWNER = "Zzago-DM", REPO = OWNER + "/gruppo", FILE = "stato.json";
  var API = "https://api.github.com/repos/";
  if(typeof SC_CHARS === "undefined") return;
  /* sugli altri siti (bestiario, traduttore, mappa 3D…) js/turni-ovunque.js carica questo file solo per la barra dei turni */
  var SOLO = !!window.TCJ_SOLO_TURNI;
  var CH = SC_CHARS.map(function(c){ return c.k; });
  var EMO = {}; SC_CHARS.forEach(function(c){ EMO[c.k] = c.e; });
  var NOME = {}; CH.forEach(function(k){ NOME[k] = (typeof PA_FULL !== "undefined" && PA_FULL[k]) || k; });
  var EL_C = { glaciale:"#7ec8e3", ardente:"#e05a20", folgorante:"#f0d020", terrestre:"#5fae50", radiante:"#d4a8ff", oscuro:"#9a72e0", neutro:"#a8a8b8" };
  var RIDOTTO = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- stati alterati (dal Manuale dello Slayer) ---------- */
  var AE = [
    { f:"fuoco",    n:"Fuoco",       i:"🔥", c:"#ff6a2a", forme:[{id:"scottato", n:"Scottato", fx:"−2 PV a round", t:3, dot:2}, {id:"bruciato", n:"Bruciato", fx:"−5 PV a round", t:3, dot:5}] },
    { f:"ghiaccio", n:"Ghiaccio",    i:"❄️", c:"#7ec8e3", forme:[{id:"ghiacciato", n:"Ghiacciato", fx:"−3 al modificatore di DES", t:3}, {id:"ibernato", n:"Ibernato", fx:"−5 al modificatore di DES", t:3}] },
    { f:"fulmine",  n:"Elettricità", i:"⚡", c:"#f0d020", forme:[{id:"elettrificato", n:"Elettrificato", fx:"−1 PV a round · niente azioni secondarie", t:3, dot:1}, {id:"fulminato", n:"Fulminato", fx:"−3 PV a round · niente azioni secondarie", t:3, dot:3}] },
    { f:"terra",    n:"Terra",       i:"🌍", c:"#5fae50", forme:[{id:"interrato", n:"Drenato", fx:"Movimento dimezzato · −1D6 PV a round (tiralo e toglili da solo)", t:3}, {id:"drenato", n:"Avvelenato", fx:"Movimento a ⅓ · −2D8 PV a round (tiralo e toglili da solo)", t:3}] },
    { f:"oscurita", n:"Oscurità",    i:"🌑", c:"#a57cf0", forme:[{id:"corrotto", n:"Corrotto", fx:"−5 PV a round · svantaggio ai tiri di COST", t:5, dot:5}] },
    { f:"luce",     n:"Luce",        i:"✨", c:"#e2c2ff", forme:[{id:"abbagliato", n:"Sovraesposto", fx:"−5 PV a round · svantaggio ai tiri di DES", t:5, dot:5}] }
  ];
  var DI = [
    { f:"sanguinante", n:"Sanguinante", i:"🩸", c:"#e0533f", forme:[{id:"sanguinante", n:"Sanguinante", fx:"−2 PV quando ti muovi o agisci · si toglie rinunciando al turno", t:3}] },
    { f:"emorragia",   n:"Emorragia",   i:"🩸", c:"#b3203a", forme:[{id:"emorragia", n:"Emorragia", fx:"−5 PV quando ti muovi o agisci · si toglie rinunciando al turno", t:5}] },
    { f:"stordito",    n:"Stordito",    i:"💫", c:"#e8c870", forme:[{id:"stordito", n:"Stordito", fx:"Perdi il primo turno; nel secondo non puoi muoverti", t:2}] },
    { f:"frenesia",    n:"Frenesia",    i:"💢", c:"#ff7a4a", forme:[{id:"frenesia", n:"Frenesia", fx:"+8 al modificatore di FOR · celle spente · nel turno dopo non puoi agire", t:1}] }
  ];
  window.GR_STATI = { AE: AE, DI: DI };   /* le regole degli stati, lette anche dal sito della scheda */
  var FAM = AE.concat(DI), FORMA = {}, FAMI = {};
  FAM.forEach(function(fa){ FAMI[fa.f] = fa; fa.forme.forEach(function(fo, i){ FORMA[fo.id] = { fa: fa, fo: fo, grave: i > 0 }; }); });

  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  function leggiJ(key){ try { return JSON.parse(localStorage.getItem(key) || "null") || {}; } catch(e){ return {}; } }
  function suono(n){ try { if(typeof sfxPlay === "function") sfxPlay(n); } catch(e){} }
  function num(v){ var m = String(v == null ? "" : v).match(/-?\d+/); return m ? parseInt(m[0], 10) : null; }
  function pvDi(pv, max){
    var cur = num(pv), mx = num(max);
    if(mx === null){ var m = String(pv || "").match(/\/\s*(\d+)/); if(m) mx = parseInt(m[1], 10); }
    if(mx !== null && mx <= 0) mx = null;
    return { pv: cur, max: mx };
  }
  function statiDi(v){
    var a; try { a = typeof v === "string" ? JSON.parse(v || "[]") : v; } catch(e){ a = []; }
    if(!Array.isArray(a)) return [];
    var visti = {};
    return a.filter(function(x){
      if(!x || !FORMA[x.id]) return false;
      var f = FORMA[x.id].fa.f; if(visti[f]) return false; visti[f] = 1; return true;
    }).map(function(x){ var t = num(x.t), o = { id: x.id, t: t === null ? FORMA[x.id].fo.t : Math.max(0, Math.min(99, t)) }; if(x.mz) o.mz = 1; return o; });
  }
  window.grStatiTesto = function(v){
    return statiDi(v).map(function(x){ return FORMA[x.id].fo.n + (x.t ? " (" + x.t + " round)" : ""); }).join(", ");
  };
  function elDi(k){ try { if(typeof paPref === "function") return paPref(k).c; } catch(e){} return (typeof PA_DEF !== "undefined" && PA_DEF[k]) || "neutro"; }
  function colore(pct){ return "hsl(" + Math.round(4 + pct * 122) + ",72%," + Math.round(50 + pct * 4) + "%)"; }
  function fa(iso){
    if(!iso) return "";
    var d = new Date(iso), s = (Date.now() - d.getTime()) / 1000;
    if(isNaN(s)) return "";
    if(s < 45) return "adesso";
    if(s < 3600) return Math.max(1, Math.round(s / 60)) + " min fa";
    var hm = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
    if(s < 20 * 3600) return "alle " + hm;
    return d.getDate() + "/" + (d.getMonth() + 1) + " alle " + hm;
  }

  /* ---------- dati locali della scheda ---------- */
  function scheda(k){
    try { var s = localStorage.getItem("tcj-sc4-" + k); if(s === null && k === CH[0]) s = localStorage.getItem("tcj-sc4"); return s ? JSON.parse(s) : null; } catch(e){ return null; }
  }
  function daScheda(k){
    var d = scheda(k); if(!d) return null;
    var p = pvDi(d.pv, d.pvmax);
    return { pv: p.pv, max: p.max, st: statiDi(d.stati), el: elDi(k), rit: (d.id && d.id.ritratto) || "" };
  }
  function daDom(){
    var p = pvDi(($("sc-pv") || {}).value, ($("sc-pvmax") || {}).value);
    return { pv: p.pv, max: p.max, st: statiDi(($("sc-stati") || {}).value), el: elDi(scCur), rit: null };
  }
  function firma(r){ if(!r) return ""; var s = r.rit || ""; return JSON.stringify([r.pv, r.max, r.st, r.el, s ? s.length + ":" + s.slice(-48) : ""]); }

  /* ---------- miniatura del ritratto (piccola, per stato.json) ---------- */
  var mini = {};
  function miniatura(src){
    if(!src) return Promise.resolve("");
    var key = src.length + ":" + src.slice(-64);
    if(mini[key] !== undefined) return Promise.resolve(mini[key]);
    return new Promise(function(fine){
      var im = new Image();
      im.onload = function(){
        try {
          var S = 120, c = document.createElement("canvas"); c.width = c.height = S;
          var g = c.getContext("2d"), w = im.naturalWidth, h = im.naturalHeight, m = Math.min(w, h);
          g.drawImage(im, (w - m) / 2, Math.max(0, (h - m) * 0.18), m, m, 0, 0, S, S);
          mini[key] = c.toDataURL("image/jpeg", 0.74);
        } catch(e){ mini[key] = ""; }
        fine(mini[key]);
      };
      im.onerror = function(){ mini[key] = ""; fine(""); };
      im.src = src;
    });
  }

  /* ---------- GitHub ---------- */
  function tokMaster(){ return leggiJ("tcjgh_master").token || ""; }
  function tokPg(k){ var s = leggiJ("tcjgh_" + k); return (s.token && s.repo) ? s.token : ""; }
  function tokLettura(){ var m = tokMaster(); if(m) return m; for(var i = 0; i < CH.length; i++){ var t = tokPg(CH[i]); if(t) return t; } return ""; }
  function tokScrittura(k){ return tokPg(k) || tokMaster() || tokLettura(); }
  function b64e(str){ var by = new TextEncoder().encode(str), bin = ""; for(var i = 0; i < by.length; i += 0x8000) bin += String.fromCharCode.apply(null, by.subarray(i, i + 0x8000)); return btoa(bin); }
  function b64d(b){ var bin = atob(String(b).replace(/\s/g, "")), by = new Uint8Array(bin.length); for(var i = 0; i < bin.length; i++) by[i] = bin.charCodeAt(i); return new TextDecoder().decode(by); }
  function gh(tok, metodo, perc, corpo, extra){
    var h = { "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
    if(tok) h.Authorization = "Bearer " + tok;
    if(corpo) h["Content-Type"] = "application/json";
    if(extra) Object.keys(extra).forEach(function(x){ h[x] = extra[x]; });
    /* GitHub tiene in memoria le risposte fino a 60 secondi: un parametro sempre diverso obbliga a leggere la versione appena salvata */
    if(metodo === "GET") perc += (perc.indexOf("?") < 0 ? "?" : "&") + "_=" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    return fetch(API + REPO + perc, { method: metodo, headers: h, body: corpo ? JSON.stringify(corpo) : undefined, cache: "no-store" });
  }
  function aspetta(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }

  /* ---------- stato condiviso ---------- */
  var doc = leggiJ("tcjgr_cache"); if(!doc.pg) doc = { pg: {} };
  var etag = null, accesso = "?", locali = {}, base = {};
  function salvaCache(){ try { localStorage.setItem("tcjgr_cache", JSON.stringify(doc)); } catch(e){} }
  function ricevi(d){
    if(!d || typeof d !== "object") return;
    d.pg = d.pg && typeof d.pg === "object" ? d.pg : {};
    doc = d; salvaCache();
    if(SOLO){ rendiBoard(); return; }
    /* il Master dice al bot (che rilegge stato.json) qual è il gruppo Telegram, così i tiri arrivano anche se nel gruppo non è stato scritto nessun comando */
    try { var tgc = (JSON.parse(localStorage.getItem("tcjtg") || "null") || {}).chat; if(tgc && tokMaster() && String(d.tgChat || "") !== String(tgc) && !ricevi._tg){ ricevi._tg = 1; modifica(tokMaster(), function(x){ x.tgChat = tgc; return "Gruppo · collegamento al gruppo Telegram"; }).catch(function(){ ricevi._tg = 0; }); } } catch(e){}
    try { controllaTurno(); } catch(e){ console.error(e); }
    try { controllaCassa(); } catch(e){ console.error(e); }
    rendiBoard();
  }

  /* ---------- lettura periodica ---------- */
  var leggendo = false, timer = null, inVista = false, ultimoOk = 0;
  function leggi(){
    if(leggendo) return Promise.resolve(); leggendo = true;
    var tok = tokLettura(), ex = { "Accept": "application/vnd.github.raw+json" };
    if(etag) ex["If-None-Match"] = etag;
    return gh(tok, "GET", "/contents/" + FILE, null, ex).then(function(r){
      if(r.status === 304){ segnala("ok"); return; }
      if(r.ok){ etag = r.headers.get("ETag"); return r.text().then(function(t){ var j = null; try { j = JSON.parse(t); } catch(e){} if(j){ ricevi(j); window.dispatchEvent(new CustomEvent("tcj-stato", { detail: j })); } segnala("ok"); }); }   /* l'evento: js/siti-menu.js usa questa lettura per l'avviso «Inizia lo scontro!» */
      if(r.status === 404) return gh(tok, "GET", "").then(function(r2){ if(r2.ok){ segnala("ok"); } else segnala(tok ? "noaccesso" : "notoken"); });
      if(r.status === 401) return segnala("tokenko");
      if(r.status === 403 || r.status === 429) return segnala(tok ? "limite" : "notoken");
      segnala("errore");
    }).catch(function(){ segnala("rete"); }).then(function(){ leggendo = false; });
  }
/* alleggerimento (29/11): se nessuno tocca la pagina da 10 minuti, i ricontrolli rallentano ×3 */
  if(!window.tcjLento){ var _ult = Date.now(); ["pointerdown","keydown","scroll","touchstart"].forEach(function(ev){ window.addEventListener(ev, function(){ var eraFermo = Date.now() - _ult > 600000; _ult = Date.now(); if(eraFermo) window.dispatchEvent(new Event("tcj-sveglia")); }, { passive: true }); });
    window.tcjLento = function(ms){ return Date.now() - _ult > 600000 ? ms * 3 : ms; }; }
  function prossimo(){
    clearTimeout(timer);
    if(document.hidden) return;
    if(SOLO){ if(!tokLettura()) return; timer = setTimeout(function(){ leggi().then(prossimo); }, window.tcjLento(iniDoc().on ? 2000 : 12000)); return; }
    /* 16/12/2026: durante lo scontro si ricontrolla ogni 2 secondi, così turni e PV passano subito da un sito all'altro */
    var ms = !tokLettura() ? 120000 : (accesso === "noaccesso" || accesso === "tokenko") ? 20000 : window.tcjLento(iniDoc().on ? 2000 : inVista ? 3000 : 6000);
    timer = setTimeout(function(){ leggi().then(prossimo); }, ms);
  }
  document.addEventListener("visibilitychange", function(){ if(!document.hidden){ leggi().then(prossimo); } else clearTimeout(timer); });
  window.addEventListener("online", function(){ leggi().then(prossimo); });
  window.addEventListener("tcj-sveglia", function(){ leggi().then(prossimo); });   /* chi torna dopo una pausa vede subito i dati nuovi */

  /* ---------- invio ---------- */
  var coda = {}, invioT = null, inviando = false;
  function accoda(k){ coda[k] = 1; clearTimeout(invioT); invioT = setTimeout(invia, 500); condivisione("attesa"); }   /* più modifiche ravvicinate partono insieme */
  function applicato(k){ var v = parseInt(localStorage.getItem("tcjgr_tb_" + k) || "", 10); return isNaN(v) ? -1 : v; }
  function segnaApplicato(k, n){ try { localStorage.setItem("tcjgr_tb_" + k, String(n)); } catch(e){} }
  function turnoN(d){ return (d && d.turno && d.turno.n) || 0; }
  function voce(k){
    var r = daScheda(k); if(!r) return Promise.resolve(null);
    return miniatura(r.rit).then(function(img){
      return { n: NOME[k], pv: r.pv, max: r.max, st: r.st, el: r.el, img: img, t: new Date().toISOString(), tb: applicato(k) };
    });
  }
  /* legge stato.json, lo cambia con fn(d) e lo salva; se nel frattempo qualcun altro l'ha salvato, riprova */
  function modifica(tok, fn, tent){
    tent = tent || 0;
    return gh(tok, "GET", "/contents/" + FILE).then(function(r){
      if(r.status === 404) return { d: { app: "the-careless-journey", tipo: "stato-del-gruppo", v: 1, pg: {} }, sha: null };
      if(!r.ok) throw r;
      return r.json().then(function(j){
        var c = j.content ? Promise.resolve(j.content) : gh(tok, "GET", "/git/blobs/" + j.sha).then(function(x){ return x.json(); }).then(function(b){ return b.content; });
        return c.then(function(b64){ var d = {}; try { d = JSON.parse(b64d(b64)); } catch(e){} return { d: d, sha: j.sha }; });
      });
    }).then(function(o){
      var d = o.d && typeof o.d === "object" ? o.d : {}; d.pg = d.pg && typeof d.pg === "object" ? d.pg : {};
      var msg = fn(d);
      if(!msg){ ricevi(d); return; }
      d.agg = new Date().toISOString();
      var corpo = { message: msg, content: b64e(JSON.stringify(d)) };
      if(o.sha) corpo.sha = o.sha;
      return gh(tok, "PUT", "/contents/" + FILE, corpo).then(function(r){
        if((r.status === 409 || r.status === 422) && tent < 5) return aspetta(300 + tent * 450).then(function(){ return modifica(tok, fn, tent + 1); });
        if(!r.ok) throw r;
        etag = null; ricevi(d);
      });
    });
  }
  function scrivi(tok, voci){
    return modifica(tok, function(d){
      var nomi = [];
      Object.keys(voci).forEach(function(k){
        var v = voci[k];
        if(turnoN(d) > Math.max(v.tb, 0)) return;     /* il Master ha appena chiuso un turno: prima si prendono i suoi valori, poi si riscrive */
        var vecchia = d.pg[k] || {};
        delete v.tb;
        d.pg[k] = Object.assign({}, vecchia, v);
        nomi.push(NOME[k].split(" ")[0] + " " + (v.pv == null ? "—" : v.pv) + (v.max ? "/" + v.max : "") + " PV");
      });
      return nomi.length ? "Gruppo · " + nomi.join(" · ") : false;
    });
  }
  function invia(){
    if(inviando){ invioT = setTimeout(invia, 900); return; }
    var ks = Object.keys(coda); if(!ks.length) return; coda = {};
    var gruppi = {}, senza = [];
    ks.forEach(function(k){ var t = tokScrittura(k); if(t) (gruppi[t] = gruppi[t] || []).push(k); else senza.push(k); });
    if(senza.length && !Object.keys(gruppi).length){ condivisione("notoken"); return; }
    inviando = true; condivisione("invio");
    var catena = Promise.resolve(), errore = null;
    Object.keys(gruppi).forEach(function(tok){
      catena = catena.then(function(){
        return Promise.all(gruppi[tok].map(voce)).then(function(vs){
          var voci = {}; gruppi[tok].forEach(function(k, i){ if(vs[i]) voci[k] = vs[i]; });
          if(!Object.keys(voci).length) return;
          return scrivi(tok, voci, 0);
        }).catch(function(e){ errore = e; gruppi[tok].forEach(function(k){ coda[k] = 1; }); });
      });
    });
    catena.then(function(){
      inviando = false;
      if(!errore){ condivisione("ok"); segnala("ok"); return; }
      var st = errore && errore.status;
      condivisione(st === 404 ? "noaccesso" : st === 401 ? "tokenko" : st === 403 ? "permesso" : "rete");
      if(st !== 404 && st !== 401 && st !== 403){ clearTimeout(invioT); invioT = setTimeout(invia, 5000); }   /* riprova da solo se era solo la rete */
      else coda = {};
    });
  }

  /* prima volta: se il quadro non ha ancora la riga di un personaggio di cui questo dispositivo ha il token, la manda */
  var avviati = {};
  function primoInvio(){
    CH.forEach(function(k){
      if(avviati[k] || !tokPg(k) || (doc.pg && doc.pg[k])) return;
      var r = daScheda(k); if(!r || (r.pv === null && !r.st.length)) return;
      avviati[k] = 1; accoda(k);
    });
  }

  /* ---------- messaggi ---------- */
  var MSG = {
    ok: "In diretta",
    notoken: "Collega il salvataggio online nella tua Area dello Slayer per vedere il gruppo in diretta. Qui sotto c'è solo ciò che è salvato su questo dispositivo.",
    noaccesso: "Il quadro del gruppo non è ancora attivo: manca il repository «gruppo», oppure il token non lo include ancora.",
    tokenko: "Il token di questo dispositivo non è più valido: chiedine uno nuovo al Master.",
    limite: "GitHub ha chiesto una pausa: il quadro riprende tra poco.",
    rete: "Connessione assente: il quadro riprende appena torna internet.",
    errore: "GitHub non risponde: riprovo tra poco."
  };
  function segnala(s){
    accesso = s; if(s === "ok" && SOLO){ ultimoOk = Date.now(); return; }
    if(s === "ok"){ ultimoOk = Date.now(); primoInvio(); if(gcVisti === null){ gcVisti = {}; var cz = cassaDi(doc); ((cz && cz.mov) || []).forEach(function(m){ if(m && m.id) gcVisti[m.id] = 1; }); } try { autoImport(); } catch(e){ console.error(e); } }
    var w = $("gr-live"), t = $("gr-live-t"); if(!w || !t) return;
    w.setAttribute("data-s", s === "ok" ? "ok" : (s === "notoken" ? "loc" : "ko"));
    t.textContent = MSG[s] || MSG.errore;
    if(s === "noaccesso" && (!shareStato || shareStato === "ok")) condivisione("noaccesso");
    var bt = $("gr-diag-b");
    if((s === "noaccesso" || s === "tokenko") && !bt){
      bt = document.createElement("button"); bt.type = "button"; bt.id = "gr-diag-b"; bt.className = "gr-sbtn gr-diag-b"; bt.textContent = "🔍 Controlla i token";
      bt.onclick = diagnosi; w.appendChild(bt);
    }
    if(bt) bt.hidden = !(s === "noaccesso" || s === "tokenko");
    if(s === "ok"){ var dg = $("gr-diag"); if(dg) dg.remove(); }
    rendiBoard();
  }

  /* ---------- controllo dei token di questo dispositivo ---------- */
  function prova(tok, repo){
    return fetch(API + repo + "?_=" + Date.now().toString(36), { headers: { "Authorization": "Bearer " + tok, "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" }, cache: "no-store" })
      .then(function(r){ return r.status; }).catch(function(){ return 0; });
  }
  function diagnosi(){
    var box = $("gr-diag");
    if(!box){ box = document.createElement("div"); box.id = "gr-diag"; box.className = "gr-diag"; var w = $("gr-live"); w.parentNode.insertBefore(box, w.nextSibling); }
    var elenco = [];
    var m = tokMaster(); if(m) elenco.push({ nm: "Token del Master", tok: m, suo: OWNER + "/tcj-" + CH[0] });
    CH.forEach(function(k){ var st = leggiJ("tcjgh_" + k); if(st.token && st.repo) elenco.push({ nm: "Token di " + NOME[k].split(" ")[0], tok: st.token, suo: st.repo }); });
    if(!elenco.length){ box.innerHTML = "<p>Su questo dispositivo non c'è nessun token: collegalo dall'Area dello Slayer («☁ Collega salvataggio online»).</p>"; return; }
    box.innerHTML = "<p>Controllo in corso…</p>";
    var usato = tokLettura();
    Promise.all(elenco.map(function(e){ return Promise.all([prova(e.tok, REPO), prova(e.tok, e.suo)]); })).then(function(ris){
      var vede = 0, validi = 0, h = "<ul>";
      elenco.forEach(function(e, i){
        var g = ris[i][0], s = ris[i][1], esito, cls;
        if(g === 200){ esito = "✓ vede «gruppo»"; cls = "si"; vede++; validi++; }
        else if(g === 401 || s === 401){ esito = "✗ non è più valido (revocato o sostituito): va incollato quello nuovo"; cls = "no"; }
        else if(g === 0){ esito = "? nessuna risposta da GitHub (connessione)"; cls = "forse"; }
        else if(s === 200){ esito = "✗ funziona, ma <b>non vede «gruppo»</b>"; cls = "no"; validi++; }
        else { esito = "✗ non vede né «gruppo» né il suo repository (" + g + ")"; cls = "no"; }
        h += '<li class="' + cls + '"><b>' + esc(e.nm) + "</b>" + (e.tok === usato ? " <small>(quello che usa il quadro)</small>" : "") + ": " + esito + "</li>";
      });
      h += "</ul>";
      if(!vede && validi) h += "<p>Nessun token vede «gruppo». Di solito vuol dire che il repository <b>ha un nome diverso</b> (deve essere esattamente <b>gruppo</b>, sotto <b>" + OWNER + "</b>), oppure che nella pagina del token non è stato premuto <b>Update</b> dopo averlo aggiunto.</p>";
      else if(vede < elenco.length) h += "<p>Ai token segnati con ✗ va aggiunto «gruppo» (GitHub → Settings → Developer settings → Fine-grained tokens → il token → Edit → Repository access → Update).</p>";
      else h += "<p>Tutti i token vedono «gruppo»: il quadro si accende tra un istante.</p>";
      box.innerHTML = h;
      if(vede){ etag = null; leggi().then(prossimo); }
    });
  }
  var SHARE = {
    attesa: ["att", "Modifica in arrivo al gruppo…"],
    invio: ["att", "Invio al gruppo…"],
    ok: ["ok", "✓ Il gruppo vede questi PV e stati"],
    notoken: ["loc", "Solo su questo dispositivo: collega il salvataggio online qui sotto per mostrarli al gruppo."],
    noaccesso: ["ko", "Non inviato: manca il repository «gruppo» o il token non lo include."],
    tokenko: ["ko", "Non inviato: il token non è più valido."],
    permesso: ["ko", "Non inviato: il token può solo leggere «gruppo» (serve «Contents: Read and write»)."],
    rete: ["ko", "Non inviato per ora: riprovo appena torna la connessione."]
  };
  var shareStato = null;
  function condivisione(s){
    shareStato = s; var e = $("gr-share"); if(!e) return;
    if(!s){ e.textContent = ""; e.removeAttribute("data-s"); return; }
    var m = SHARE[s] || SHARE.rete; e.setAttribute("data-s", m[0]); e.textContent = m[1];
  }

  /* =================== Quadro del gruppo =================== */
  function datiDi(k){
    var r = doc.pg && doc.pg[k] ? doc.pg[k] : null, l = locali[k];
    if(l && (!r || !r.t || l.t > r.t)){
      var va = !!tokScrittura(k) && accesso !== "noaccesso" && accesso !== "tokenko";
      return { pv: l.pv, max: l.max, st: l.st, el: l.el, img: r ? r.img : "", t: l.t, attesa: va, solo: !va, tiri: r ? r.tiri : null };
    }
    if(r) return r;
    if(accesso !== "ok"){ var s = daScheda(k); if(s && (s.pv !== null || s.st.length)) return { pv: s.pv, max: s.max, st: s.st, el: s.el, img: "", t: null, solo: true }; }
    return null;
  }
  function creaCard(k){
    var a = document.createElement("article");
    a.className = "gr-card"; a.setAttribute("data-k", k);
    a.innerHTML = '<div class="gr-glow" aria-hidden="true"></div>'
      + '<div class="gr-head"><div class="gr-av"><img alt="" decoding="async"><span class="gr-av-e" aria-hidden="true">' + EMO[k] + '</span></div>'
      + '<div class="gr-who"><div class="gr-nm">' + esc(NOME[k]) + '</div><div class="gr-meta"></div></div>'
      + '<div class="gr-num"><b class="gr-pv">—</b><span class="gr-max"></span><small>PV</small></div></div>'
      + '<div class="gr-fatto" aria-hidden="true">✓ Azione conclusa</div>'
      + '<div class="gr-bar" aria-hidden="true"><i class="gr-ghost"></i><i class="gr-fill"></i><span class="gr-shine"></span></div>'
      + '<div class="gr-chips"></div><div class="gr-ko" aria-hidden="true">Atterrato</div>';
    a.addEventListener("click", function(){
      try {
        if(typeof paIsOpen !== "function" || !paIsOpen(k)) return;
        if(k !== scCur && typeof scSwitch === "function") scSwitch(k);
        var c = $("gr-stcard"); if(c) setTimeout(function(){ c.scrollIntoView({ behavior: RIDOTTO ? "auto" : "smooth", block: "center" }); }, 60);
      } catch(e){}
    });
    return a;
  }
  function contaA(el, da, a){
    if(RIDOTTO || da === null || a === null || da === a){ el.textContent = a === null ? "—" : a; return; }
    var t0 = performance.now(), dur = 520;
    cancelAnimationFrame(el._raf);
    (function passo(t){ var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(da + (a - da) * e); if(p < 1) el._raf = requestAnimationFrame(passo); })(t0);
  }
  function barra(b, pv, max, prima){
    var pct = (pv !== null && max) ? Math.max(0, Math.min(1, pv / max)) : (pv !== null ? 1 : 0);
    var su = prima !== undefined && prima !== null && pct > prima;
    b.classList.toggle("cura", !!su);
    b.classList.toggle("nomax", pv !== null && !max);
    b.classList.toggle("basso", !!max && pv !== null && pct <= 0.25 && pct > 0);
    b.style.setProperty("--hp", colore(pct));
    b.querySelector(".gr-fill").style.width = (pct * 100) + "%";
    b.querySelector(".gr-ghost").style.width = (pct * 100) + "%";
    return pct;
  }
  function flottante(card, delta){
    if(RIDOTTO || !delta) return;
    var f = document.createElement("span");
    f.className = "gr-float " + (delta < 0 ? "dan" : "cur");
    f.textContent = (delta > 0 ? "+" : "−") + Math.abs(delta);
    f.style.left = (38 + Math.random() * 24) + "%";
    card.appendChild(f);
    setTimeout(function(){ f.remove(); }, 1500);
  }
  function scatta(card, cls){ card.classList.remove(cls); void card.offsetWidth; card.classList.add(cls); clearTimeout(card["_" + cls]); card["_" + cls] = setTimeout(function(){ card.classList.remove(cls); }, 900); }
  function chips(box, st){
    var ora = {}; st.forEach(function(x){ ora[FORMA[x.id].fa.f] = x; });
    [].slice.call(box.querySelectorAll(".gr-chip")).forEach(function(c){
      var f = c.getAttribute("data-f");
      if(!ora[f] && !c.classList.contains("via")){ c.classList.add("via"); setTimeout(function(){ c.remove(); vuoto(box); }, RIDOTTO ? 0 : 420); }
    });
    st.forEach(function(x){
      var F = FORMA[x.id], f = F.fa.f, c = box.querySelector('.gr-chip[data-f="' + f + '"]:not(.via)');
      if(!c){
        c = document.createElement("span"); c.className = "gr-chip nuovo"; c.setAttribute("data-f", f); c.style.setProperty("--c", F.fa.c);
        box.appendChild(c); setTimeout(function(){ c.classList.remove("nuovo"); }, 700);
      } else if(c.getAttribute("data-id") !== x.id){ c.classList.remove("cambia"); void c.offsetWidth; c.classList.add("cambia"); }
      c.setAttribute("data-id", x.id);
      c.classList.toggle("grave", F.grave);
      c.title = F.fo.n + ": " + F.fo.fx;
      c.innerHTML = '<span class="gr-ci" aria-hidden="true">' + F.fa.i + '</span>' + esc(F.fo.n) + (x.t ? '<small title="Turni rimasti">' + x.t + '</small>' : "");
    });
    vuoto(box);
  }
  function vuoto(box){
    var n = box.querySelectorAll(".gr-chip:not(.via)").length, e = box.querySelector(".gr-none");
    if(!n && !e){ e = document.createElement("span"); e.className = "gr-none"; e.textContent = "Nessuno stato alterato"; box.appendChild(e); }
    if(n && e) e.remove();
  }
  /* =================== Tiri di dado (sito della scheda) ===================
     Ogni tiro fatto nella scheda va in stato.json, nella riga del personaggio (campo «tiri», gli ultimi 4),
     e compare nel quadro del gruppo sotto il suo nome: cosa ha tirato, il risultato e quando. */
  function tiriCard(card, tiri){
    var box = card.querySelector(".gr-tiri");
    tiri = Array.isArray(tiri) ? tiri.slice(-4).reverse() : [];
    if(!tiri.length){ if(box) box.remove(); return; }
    if(!box){ box = document.createElement("ol"); box.className = "gr-tiri"; box.setAttribute("aria-label", "Ultimi tiri"); card.appendChild(box); }
    var h = tiri.map(function(x, i){
      return '<li class="' + (x.c === "su" ? "su " : x.c === "giu" ? "giu " : "") + (i === 0 ? "ult" : "") + '"><span class="gr-tn">🎲 ' + esc(x.n) + '</span><b>' + esc(x.r) + '</b><small>' + esc(x.f || "") + (x.t ? " · " + fa(x.t) : "") + '</small></li>';
    }).join("");
    if(box._h !== h){ var nuovo = box._h && tiri[0] && box._p !== tiri[0].t; box._h = h; box._p = tiri[0] && tiri[0].t; box.innerHTML = h; if(nuovo){ box.firstChild.classList.add("nuovo"); } }
  }
  var codaTiri = {}, tiriT = null;
  window.grTiro = function(k, nome, risultato, formula, crit, dettaglio){
    if(!k || !NOME[k]) return;
    var x = { n: String(nome).slice(0, 40), r: String(risultato), f: String(formula || "").slice(0, 30), c: crit || "", t: new Date().toISOString() };
    if(dettaglio) x.x = String(dettaglio).slice(0, 600);   /* il conto completo, per il bot di Telegram */
    (codaTiri[k] = codaTiri[k] || []).push(x);
    /* subito nel quadro di questo dispositivo, poi online insieme agli altri tiri fatti di fila */
    var r = doc.pg && doc.pg[k]; if(r){ r.tiri = (r.tiri || []).concat(codaTiri[k].slice(-1)).slice(-4); try { rendiBoard(); } catch(e){} }
    clearTimeout(tiriT); tiriT = setTimeout(inviaTiri, 900);
  };
  function inviaTiri(){
    var ks = Object.keys(codaTiri); if(!ks.length) return;
    var coda = codaTiri; codaTiri = {};
    ks.forEach(function(k){
      var tok = tokScrittura(k); if(!tok) return;
      modifica(tok, function(d){ d.pg = d.pg || {}; var r = d.pg[k] = d.pg[k] || {}; r.tiri = (r.tiri || []).concat(coda[k]).slice(-4); return "Gruppo · tiro di " + NOME[k].split(" ")[0]; })
        .then(function(){ avvisaBot(coda[k].map(function(x){ return x.t; })); })
        .catch(function(){ codaTiri[k] = (codaTiri[k] || []).concat(coda[k]); clearTimeout(tiriT); tiriT = setTimeout(inviaTiri, 5000); });
    });
  }
  /* il bot di Telegram rilegge stato.json e manda nel gruppo i tiri nuovi (non riceve testo dal sito: solo «guarda») */
  var BOT = "https://careless-bot.visonacarlo.workers.dev/tiri";
  function avvisaBot(ts){
    try { fetch(BOT, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ t: ts || [] }), keepalive: true }).catch(function(){}); } catch(e){}
  }
  window.grStatiDi = function(k){ var r = doc.pg && doc.pg[k]; return r && Array.isArray(r.st) ? r.st.map(function(x){ return x && (x.id || x); }) : []; };

  /* ---------- tipo di combattimento: contro un Behemoth o contro NPC (lo sceglie il Master, i player lo vedono acceso) ---------- */
  var LOTTE = [["beh", "🐉", "Behemoth"], ["npc", "🗡", "NPC"], ["misto", "⚔", "Misto"]], lottaLoc = null;   /* misto (16/12/2026): Behemoth e NPC insieme */
  /* in uno scontro acceso dal Master decide lui (Behemoth o NPC) e i player non possono cambiare;
     fuori dallo scontro ogni player sceglie da sé, su questo dispositivo, con quali regole tirare (5/12) */
  function lottaMia(){ try { var v = localStorage.getItem("tcj-lotta-mia") || ""; return v === "beh" || v === "npc" ? v : ""; } catch(e){ return ""; } }
  function scontroAcceso(){ return lottaLoc !== null ? !!lottaLoc : !!(doc && doc.ini && doc.ini.on && doc.lotta); }
  window.grLotta = function(){
    if(lottaLoc !== null) return lottaLoc;
    if(scontroAcceso()) return (doc && doc.lotta) || "";
    return sonoMaster() ? "" : lottaMia();
  };
  function lottaBar(box){
    var m = sonoMaster(), acc = scontroAcceso(), cur = window.grLotta(), blocca = !m && acc;
    var nota = m ? (acc ? "⚔ scontro in corso · ritocca per chiuderlo" : "tocca per iniziare lo scontro")
                 : (acc ? "⚔ scontro in corso: lo sceglie il Master" : "nessuno scontro: scegli tu con quali regole tirare");
    var h = '<span class="gr-lotta-t">Combattimento contro</span>' + LOTTE.filter(function(x){ return x[0] !== "misto" || m || acc; }).map(function(x){
      return '<button type="button" data-l="' + x[0] + '" class="' + (cur === x[0] ? "on " : "") + x[0] + '"' + (blocca ? " disabled" : "") + ' aria-pressed="' + (cur === x[0]) + '"><span aria-hidden="true">' + x[1] + '</span> ' + x[2] + '</button>';
    }).join("") + '<small class="gr-lotta-n">' + nota + '</small>';
    if(box._h !== h){ box._h = h; box.innerHTML = h; }
    box.classList.toggle("master", m); box.classList.toggle("libera", !m && !acc); box.classList.toggle("scontro", acc);
  }
  function rendiLotta(){
    var b = $("gr-board"), box = $("gr-lotta");
    if(b && !box){ box = document.createElement("div"); box.id = "gr-lotta"; box.className = "gr-lotta"; b.parentNode.insertBefore(box, b); }
    document.querySelectorAll("#gr-lotta, .gr-lotta-copia").forEach(lottaBar);
    var cur = window.grLotta();
    if(document.documentElement.getAttribute("data-lotta") !== cur){ document.documentElement.setAttribute("data-lotta", cur); window.dispatchEvent(new CustomEvent("tcj-lotta", { detail: cur })); }
  }
  window.grLottaBar = function(el){ if(!el.classList.contains("gr-lotta-copia")) el.classList.add("gr-lotta", "gr-lotta-copia"); lottaBar(el); };
  document.addEventListener("click", function(e){
    var x = e.target.closest && e.target.closest(".gr-lotta button[data-l]"); if(!x) return;
    if(!sonoMaster()){
      if(scontroAcceso()) return;
      var w = x.getAttribute("data-l"); if(lottaMia() === w) w = "";
      try { localStorage.setItem("tcj-lotta-mia", w); } catch(er){}
      rendiLotta(); return;
    }
    var v = x.getAttribute("data-l"); if(window.grLotta() === v) v = "";   /* ripremere spegne */
    avviaLotta(v);
  });
  /* accende lo scontro con quel tipo (beh, npc, misto), o lo chiude con "" */
  function avviaLotta(v){
    lottaLoc = v; rendiLotta(); try { rendiPop(); rendiIni(); } catch(e){}
    /* scegliere contro chi si combatte ACCENDE lo scontro (iniziativa sempre in vista); spegnerlo lo chiude */
    modifica(tokMaster(), function(d){
      d.lotta = v;
      var J = d.ini && typeof d.ini === "object" ? d.ini : (d.ini = { L: [], cur: "", giro: 1 });
      var era = !!J.on; J.on = !!v; if(J.on && !era) J.t0 = Date.now();   /* t0: quando è iniziato lo scontro (serve all'avviso sugli altri siti) */
      if(!Array.isArray(J.L)) J.L = [];
      if(v && !J.cur) iniAvanti(J);
      return "Gruppo · combattimento " + (v === "beh" ? "contro un Behemoth" : v === "npc" ? "contro NPC" : v === "misto" ? "misto (Behemoth e NPC)" : "concluso");
    })
      .then(function(){ lottaLoc = null; rendiLotta(); }).catch(function(){ lottaLoc = null; rendiLotta(); condivisione("rete"); });
  }
  /* ⚔ «Inizia lo scontro» (16/12/2026): prima una schermata con tre pulsanti, NPC, Behemoth o misto */
  window.grIniziaScontro = function(){
    if(!sonoMaster()) return;
    var o = $("gr-scelta"); if(o) o.remove();
    o = document.createElement("div"); o.id = "gr-scelta"; o.className = "gr-scelta"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
    o.innerHTML = '<div class="gr-scelta-box"><div class="gr-scelta-t">⚔ Che combattimento è?</div><p>Lo scontro si accende per tutti: giocatori e bot tirano con queste regole.</p>'
      + '<div class="gr-scelta-b"><button type="button" data-v="npc"><span>🗡</span><b>Combattimento NPC</b><small>Umani, Slayer, guardie</small></button>'
      + '<button type="button" data-v="beh"><span>🐉</span><b>Combattimento Behemoth</b><small>Uno o più Behemoth</small></button>'
      + '<button type="button" data-v="misto"><span>⚔</span><b>Combattimento misto</b><small>Behemoth e NPC insieme: ognuno sceglie il bersaglio</small></button></div>'
      + '<button type="button" class="gr-scelta-x" data-v="">Annulla</button></div>';
    o.addEventListener("click", function(e){ var b = e.target.closest("button[data-v]"); if(e.target !== o && !b) return; o.remove(); if(b && b.getAttribute("data-v")){ suono("gong"); avviaLotta(b.getAttribute("data-v")); } });
    document.body.appendChild(o);
  };

  /* ---------- 🎯 Iniziativa: chi tocca, in ordine (5/12) ----------
     stato.json → ini = { L: [ {id, k} player | {id, b: nome Behemoth} | {id, nome} NPC ; v = iniziativa ; nas = nascosto ai player ], cur: id, giro }
     Ogni player scrive (o tira) la sua iniziativa; il Master aggiunge Behemoth (con la foto) e NPC, li nasconde, fa avanzare.
     Chi è di turno si illumina; il player di turno chiude con «Fine del mio turno» (o con «Ho concluso l'azione»). */
  var iniLoc = null, iniEdit = null;
  function iniDoc(){ var I = iniLoc || (doc && doc.ini) || {}; return { L: Array.isArray(I.L) ? I.L : [], cur: I.cur || "", giro: I.giro || 1, on: !!I.on, t0: I.t0 }; }
  function iniLista(I){
    var L = I.L.slice();
    CH.forEach(function(k){ if(!L.some(function(x){ return x.k === k; })) L.push({ id: "pg-" + k, k: k, v: null }); });
    return L.map(function(x, i){ return { x: x, i: i }; }).sort(function(a, b){
      var va = a.x.v == null ? -999 : a.x.v, vb = b.x.v == null ? -999 : b.x.v;
      return vb - va || (a.x.k ? 0 : 1) - (b.x.k ? 0 : 1) || a.i - b.i;
    }).map(function(o){ return o.x; });
  }
  function iniMio(k){ return !!tokPg(k); }
  function iniScrivi(tok, fn, msg){
    var I = iniDoc(), nuovo = { L: I.L.map(function(x){ return Object.assign({}, x); }), cur: I.cur, giro: I.giro, on: I.on, t0: I.t0 };
    fn(nuovo); iniLoc = nuovo; rendiIni();
    return modifica(tok, function(d){
      var J = d.ini && Array.isArray(d.ini.L) ? d.ini : { L: [], cur: "", giro: 1 };
      J = { L: J.L.map(function(x){ return Object.assign({}, x); }), cur: J.cur || "", giro: J.giro || 1, on: !!J.on, t0: J.t0 };
      var g0 = J.giro; fn(J); d.ini = J;
      /* l'iniziativa è ripartita dall'inizio: si chiude il round per tutti (stati che scendono e fanno danni), come «Fine turno» */
      if(J.on && J.giro > g0){ var fr = fineRoundIn(d); return "Gruppo · fine del round " + g0 + (fr ? " · " + fr : "") + " · inizia il round " + J.giro; }
      return "Gruppo · iniziativa: " + msg;
    }).then(function(){ iniLoc = null; rendiIni(); }).catch(function(e){ iniLoc = null; rendiIni(); avvisa("Iniziativa non inviata: " + errMsg(e) + ".", true); });
  }
  function iniAvanti(J){
    var L = iniLista(J).filter(function(x){ return x.v != null; }); if(!L.length) return;
    var i = L.map(function(x){ return x.id; }).indexOf(J.cur);
    if(i < 0){ J.cur = L[0].id; return; }
    if(i + 1 >= L.length){ J.cur = L[0].id; J.giro = (J.giro || 1) + 1; } else J.cur = L[i + 1].id;
  }
  function iniNome(x){ return x.k ? CORTO(x.k) : x.b || x.nome || "?"; }
  /* l'iniziale del nome dell'umanoide (il nome scelto dal Master); se due nella fila hanno la stessa iniziale, un numerino li distingue */
  function iniziale(x){
    var nm = String(x.nome || "?").replace(/\s*#\d+\s*$/, "").trim() || "?", c = nm.charAt(0).toUpperCase();
    var stessi = iniLista(iniDoc()).filter(function(y){ return !y.k && !y.b && String(y.nome || "?").replace(/\s*#\d+\s*$/, "").trim().charAt(0).toUpperCase() === c; });
    if(stessi.length < 2) return c;
    var i = stessi.map(function(y){ return y.id; }).indexOf(x.id);
    return c + (i >= 0 ? String(i + 1).replace(/\d/g, function(d){ return "₀₁₂₃₄₅₆₇₈₉".charAt(+d); }) : "");
  }
  window.grIniziale = iniziale;
  window.grTgChat = function(){ return doc && doc.tgChat ? String(doc.tgChat) : ""; };
  function iniFaccia(x){
    if(x.k){ var dd = datiDi(x.k), img = dd && dd.img; return img ? '<img src="' + esc(img) + '" alt="">' : '<span class="gi-in">' + esc(iniNome(x).charAt(0)) + '</span>'; }
    if(x.b) return typeof tcjBehToken === "function" ? tcjBehToken(x.b, "gi-beh") : '<span class="gi-in">🐉</span>';
    if(x.img && /^data:image\//.test(x.img)) return '<img src="' + esc(x.img) + '" alt="">';
    return '<span class="gi-in npc">' + esc(iniziale(x)) + '</span>';
  }
  function rendiIni(){
    try { rendiPop(); } catch(e){}
    try { avvisoTurno(); } catch(e){ console.error(e); }
    var b = $("gr-board"); if(!b) return;
    var box = $("gr-ini");
    if(!box){ box = document.createElement("div"); box.id = "gr-ini"; box.className = "gr-ini"; box.setAttribute("aria-label", "Ordine di iniziativa"); b.parentNode.insertBefore(box, b); }
    var I = iniDoc(), m = sonoMaster(), L = iniLista(I).filter(function(x){ return m || !x.nas; });
    var ord = iniLista(I).filter(function(x){ return x.v != null; }).map(function(x){ return x.id; });
    var ic = ord.indexOf(I.cur), prossimo = ic >= 0 && ord.length > 1 ? ord[(ic + 1) % ord.length] : "";
    var mioTurno = false;
    var h = '<div class="gi-testa"><span class="gi-t">🎯 Iniziativa</span><span class="gi-giro">Giro ' + I.giro + '</span>';
    L.forEach(function(x){ if(x.id === I.cur && x.k && iniMio(x.k)) mioTurno = true; });
    if(mioTurno) h += '<button type="button" class="gi-b gi-fine" data-a="fine">✓ Fine del mio turno</button>';
    if(m) h += '<span class="gi-mas"><button type="button" class="gi-b gi-on' + (I.on ? " acceso" : "") + '" data-a="onoff" title="Con lo scontro acceso la fila dell\'iniziativa resta sempre in vista, su tutti e due i siti">' + (I.on ? "🏳 Fine dello scontro" : "⚔ Inizia lo scontro") + '</button><button type="button" class="gi-b" data-a="avanti">▶ Avanti</button><button type="button" class="gi-b" data-a="beh">＋ Behemoth</button><button type="button" class="gi-b" data-a="npc">＋ NPC</button><button type="button" class="gi-b gi-via" data-a="svuota" title="Toglie nemici e NPC e azzera le iniziative">⟲ Nuovo scontro</button></span>';
    h += '</div><ol class="gi-fila">';
    h += L.map(function(x){
      var ed = (x.k && iniMio(x.k)) || m;
      var cl = "gi-p" + (x.id === I.cur ? " cur" : "") + (x.id === prossimo ? " dopo" : "") + (x.k ? " pg" : x.b ? " beh" : " npc") + (x.al ? " al" : "") + (x.nas ? " nas" : "") + (x.v == null ? " senza" : "");
      var col = x.k ? (EL_C[(datiDi(x.k) || {}).el || elDi(x.k)] || EL_C.neutro) : "";
      var val = iniEdit === x.id
        ? '<input class="gi-in-v" type="text" inputmode="numeric" maxlength="3" value="' + (x.v == null ? "" : x.v) + '" data-id="' + esc(x.id) + '" aria-label="Iniziativa di ' + esc(iniNome(x)) + '">'
        : '<button type="button" class="gi-v" data-a="ed" data-id="' + esc(x.id) + '"' + (ed ? "" : " disabled") + ' title="' + (ed ? "Scrivi l'iniziativa" : "") + '">' + (x.v == null ? "—" : x.v) + '</button>';
      return '<li class="' + cl + '"' + (col ? ' style="--c:' + col + '"' : "") + ' data-id="' + esc(x.id) + '">'
        + '<div class="gi-f">' + iniFaccia(x) + '</div>' + val
        + '<span class="gi-n">' + esc(iniNome(x)) + '</span>'
        + (x.k && iniMio(x.k) && iniEdit !== x.id ? '<button type="button" class="gi-d" data-a="d20" data-id="' + esc(x.id) + '" title="Tira l\'iniziativa (d20 + DES)">🎲</button>' : "")
        + (m && !x.k ? '<span class="gi-mx"><button type="button" data-a="nas" data-id="' + esc(x.id) + '" title="' + (x.nas ? "Mostra ai player" : "Nascondi ai player") + '">' + (x.nas ? "🙈" : "👁") + '</button><button type="button" data-a="via" data-id="' + esc(x.id) + '" title="Togli">✕</button></span>' : "")
        + (m && x.id !== I.cur && x.v != null ? '<button type="button" class="gi-qui" data-a="qui" data-id="' + esc(x.id) + '" title="Tocca a lui">◉</button>' : "")
        + '</li>';
    }).join("") + '</ol>';
    if(box._h !== h){
      var foc = document.activeElement && document.activeElement.classList.contains("gi-in-v");
      if(foc) return;   /* non riscrivere mentre si sta digitando */
      box._h = h; box.innerHTML = h;
      var inp = box.querySelector(".gi-in-v"); if(inp){ inp.focus(); inp.select(); }
    }
  }
  /* ⚔ Barra dei turni (16/12/2026): durante lo scontro è in vista su TUTTI i siti (campagna, scheda, Zona Master, bestiario,
     traduttore, mappa 3D). Ognuno la sistema come vuole, e la scelta vale su tutti i siti di questo dispositivo:
     posizione (in alto, in basso, a sinistra, a destra, dove vuole), grandezza (piccola, media, grande) e verso. Resta così
     anche negli scontri dopo.
     23/12/2026: non si può più ridurre a icona, durante lo scontro c'è sempre. Ridotta dopo averla spostata a mano finiva
     fuori dallo schermo e non tornava più. A tutti riparte in alto, una volta sola (tcj-gi-ver).
     Il pulsante dice sempre di chi è il turno: «Fine turno di Athena». Lo può premere chi è di turno (dal suo dispositivo)
     o il Master; per gli altri è lucchettato. Premuto, il turno passa da solo al successivo. */
  var POS = [["alto", "⬆", "In alto"], ["basso", "⬇", "In basso"], ["sx", "⬅", "A sinistra"], ["dx", "➡", "A destra"], ["libera", "✥", "Dove l'hai messa tu"]];
  /* 17/12/2026: con «✎ Modifica» la barra si trascina dove vuoi e si allarga/allunga dai bordi (posizione «libera»,
     salvata in tcj-gi-libera come frazioni dello schermo); orizzontale o verticale (tcj-gi-ori: o | v) */
  function libera(){ try { var j = JSON.parse(localStorage.getItem("tcj-gi-libera") || "null"); return j && j.w ? j : null; } catch(e){ return null; } }
  function popOri(pos){ var o = ""; try { o = localStorage.getItem("tcj-gi-ori") || ""; } catch(e){} return o === "o" || o === "v" ? o : (pos === "sx" || pos === "dx" ? "v" : "o"); }
  var DIM = [["s", "Piccola"], ["m", "Media"], ["l", "Grande"]];
  function pref(k, def, ok){ var v = ""; try { v = localStorage.getItem(k) || ""; } catch(e){} return ok.some(function(x){ return x[0] === v; }) ? v : def; }
  try { if(localStorage.getItem("tcj-gi-ver") !== "2"){
    ["tcj-gi-pop", "tcj-gi-pos", "tcj-gi-libera", "tcj-gi-ori", "tcj-gi-dim"].forEach(function(k){ localStorage.removeItem(k); });
    localStorage.setItem("tcj-gi-ver", "2");
  } } catch(e){}
  function popPos(){ var p = pref("tcj-gi-pos", "alto", POS); return p === "libera" && !libera() ? "alto" : p; }
  function popDim(){ return pref("tcj-gi-dim", "m", DIM); }
  function puoFinire(x){ return !!x && (sonoMaster() || (!!x.k && iniMio(x.k))); }
  function premiFine(){
    var I = iniDoc(), ch = iniLista(I).filter(function(y){ return y.id === I.cur; })[0]; if(!ch) return;
    if(ch.k && iniMio(ch.k)){ fineMioTurno(); return; }
    if(sonoMaster()){ window.grIniAvanti(); return; }
    avvisa("🔒 Il turno lo chiude <b>" + esc(iniNome(ch)) + "</b> (o il Master).");
  }
  window.grPremiFine = premiFine;
  /* Azioni del turno (22/12/2026): pallino arancione = azione secondaria, tratto verde = azione, che la freccina divide
     in due azioni secondarie. Un tocco usa, un altro annulla. Solo per chi è di turno, sopra a «Fine turno»; resta su
     questo dispositivo (tcj-gi-az) e si azzera da solo al turno dopo. */
  function azChiave(k){ var I = iniDoc(); return k + "|" + (I.t0 || "") + "|" + I.giro; }
  function azLeggi(k){
    var a = null; try { a = JSON.parse(localStorage.getItem("tcj-gi-az") || "null"); } catch(e){}
    return a && a.t === azChiave(k) ? a : (azLeggi.m && azLeggi.m.t === azChiave(k) ? azLeggi.m : { t: azChiave(k), s: 0, a: 0, d: 0, x: 0, y: 0 });
  }
  function azHTML(k){
    var a = azLeggi(k), b = function(c, w, nome){
      return '<button type="button" class="' + c + (a[w] ? " usata" : "") + '" data-az="' + w + '" aria-pressed="' + !!a[w] + '" title="' + nome + '" aria-label="' + nome + (a[w] ? ": usata, tocca per annullare" : ": tocca per usarla") + '"><i></i></button>'; };
    var bl = a.d ? a.x || a.y : a.a, fr = a.d ? "Torna a un'azione intera" : "Dividi l'azione in due azioni secondarie";
    return '<div class="gaz" data-gaz="' + k + '" role="group" aria-label="Azioni del turno">' + b("gaz-p", "s", "Azione secondaria")
      + '<span class="gaz-g"><span class="gaz-r">' + (a.d ? b("gaz-p", "x", "Azione secondaria") + b("gaz-p", "y", "Azione secondaria") : b("gaz-t", "a", "Azione")) + '</span>'
      + '<button type="button" class="gaz-f" data-az="d"' + (bl ? " disabled" : "") + ' title="' + fr + '" aria-label="' + fr + '">' + (a.d ? "▴" : "▾") + '</button></span></div>';
  }
  document.addEventListener("click", function(e){
    var t = e.target.closest && e.target.closest("[data-az]"), g = t && t.closest("[data-gaz]"); if(!g || t.disabled) return;
    var k = g.getAttribute("data-gaz"), w = t.getAttribute("data-az"), a = azLeggi(k);
    a[w] = a[w] ? 0 : 1; azLeggi.m = a;
    try { localStorage.setItem("tcj-gi-az", JSON.stringify(a)); } catch(er){}
    suono(w === "d" ? "flip" : a[w] ? "on" : "off");
    var dove = g.parentElement && g.parentElement.id; rendiPop();
    var n = document.querySelector((dove ? "#" + dove + " " : "") + '[data-gaz] [data-az="' + w + '"]'); if(n) n.focus({ preventScroll: true });
  });
  window.addEventListener("storage", function(e){ if(e.key === "tcj-gi-az") rendiPop(); });
  function bottoneFine(ch){
    if(!ch) return '<button type="button" class="gp-fine vuoto" disabled>⏳ In attesa delle iniziative</button>';
    var ok = puoFinire(ch), mio = !!ch.k && iniMio(ch.k);
    return '<button type="button" class="gp-fine' + (ok ? (mio ? " mio" : " master") : " blocco") + '" data-a="fine" title="' + (ok ? "Chiude il turno di " + esc(iniNome(ch)) + " e passa al prossimo" : "Lo chiude " + esc(iniNome(ch)) + " o il Master") + '"' + (ok ? "" : ' aria-disabled="true"') + '>'
      + (ok ? "⏭ " : '<span aria-hidden="true">🔒</span> ') + "Fine turno di " + '<b>' + esc(iniNome(ch)) + '</b></button>';
  }
  function rendiPop(){
    var I = iniDoc(), m = sonoMaster(), ord = iniLista(I).filter(function(x){ return x.v != null && (m || !x.nas); });
    var p = $("gi-pop"), scheda = !!window.TCJ_PAGINA_SCHEDA;
    var acceso = iniLoc ? !!iniLoc.on : lottaLoc !== null ? !!lottaLoc : !!(doc && doc.ini && doc.ini.on);
    document.documentElement.classList.toggle("gi-scontro", acceso);
    var f0 = $("gi-fisso"); if(f0) f0.remove();   /* il vecchio pulsante fisso: ora «Fine turno» sta nella barra */
    if(!acceso){ if(p) p.hidden = true; document.documentElement.removeAttribute("data-gi-pos"); return; }
    if(!p){
      p = document.createElement("div"); p.id = "gi-pop"; p.setAttribute("role", "region"); p.setAttribute("aria-label", "Turni dello scontro");
      document.body.appendChild(p);
      p.addEventListener("click", function(e){
        var t = e.target.closest("[data-a]"); if(!t) return;
        var a = t.getAttribute("data-a");
        if(a === "fine") premiFine();
        else if(a === "vai"){ if(p.classList.contains("gp-mod")) return; var g = $("gr-ini"); if(g) g.scrollIntoView({ behavior: "smooth", block: "center" }); else p.classList.toggle("scegli"); }
        else if(a === "set"){ p.classList.toggle("scegli"); }
        else if(a === "mod"){ p.classList.toggle("gp-mod"); p.classList.remove("scegli"); p._h = null; rendiPop(); }
        else if(a === "ori-o" || a === "ori-v"){ try { localStorage.setItem("tcj-gi-ori", a.slice(4)); } catch(er){} p._h = null; rendiPop(); }
        else if(a.indexOf("pos-") === 0){ try { localStorage.setItem("tcj-gi-pos", a.slice(4)); } catch(er){} p._h = null; rendiPop(); }
        else if(a.indexOf("dim-") === 0){ try { localStorage.setItem("tcj-gi-dim", a.slice(4)); } catch(er){} p._h = null; rendiPop(); }
      });
    }
    var pos = popPos(), dim = popDim(), ori = popOri(pos), mod = p.classList.contains("gp-mod"), cur = ord.filter(function(x){ return x.id === I.cur; })[0];
    var ic = ord.indexOf(cur), dopo = ic >= 0 && ord.length > 1 ? ord[(ic + 1) % ord.length] : null;
    var set = '<div class="gp-set"><div><small>Posizione</small>' + POS.map(function(x){ return '<button type="button" data-a="pos-' + x[0] + '" class="' + (x[0] === pos ? "on" : "") + '" title="' + x[2] + '" aria-label="' + x[2] + '">' + x[1] + '</button>'; }).join("")
      + '</div><div><small>Grandezza</small>' + DIM.map(function(x){ return '<button type="button" data-a="dim-' + x[0] + '" class="gp-d-' + x[0] + (x[0] === dim ? " on" : "") + '" title="' + x[1] + '" aria-label="' + x[1] + '">A</button>'; }).join("")
      + '</div><div><small>Verso</small><button type="button" data-a="ori-o" class="' + (ori === "o" ? "on" : "") + '" title="Orizzontale" aria-label="Orizzontale">↔</button><button type="button" data-a="ori-v" class="' + (ori === "v" ? "on" : "") + '" title="Verticale" aria-label="Verticale">↕</button></div></div>';
    var h = '<div class="gp-testa"><button type="button" class="gp-t" data-a="vai" title="' + ($("gr-ini") ? "Vai alla fila dell'iniziativa" : "Sistema la barra") + '">🎯 <b>Round ' + I.giro + '</b></button>'
        + '<span class="gp-ctl"><button type="button" data-a="mod" class="' + (mod ? "on" : "") + '" title="' + (mod ? "Fatto: blocca la barra" : "Modifica: trascina la barra dove vuoi e cambia la grandezza dai bordi") + '" aria-label="Modifica la barra">' + (mod ? "✓" : "✎") + '</button><button type="button" data-a="set" title="Posizione, grandezza e verso" aria-label="Posizione, grandezza e verso">⚙</button></span></div>'
        + set
        + '<ol>' + (ord.length ? ord.map(function(x){
          return '<li class="' + (x.id === I.cur ? "cur" : "") + (dopo && x.id === dopo.id ? " dopo" : "") + (x.k ? " pg" : x.b ? " beh" : " npc") + (x.al ? " al" : "") + '"' + (x.k ? ' style="--c:' + (EL_C[(datiDi(x.k) || {}).el || elDi(x.k)] || EL_C.neutro) + '"' : "") + ' title="' + esc(iniNome(x)) + " · iniziativa " + x.v + '"><div class="gi-f">' + iniFaccia(x) + '</div><span class="gp-n">' + esc(iniNome(x)) + '</span><small>' + x.v + '</small></li>';
        }).join("") : '<li class="gp-vuoto">In attesa delle iniziative</li>') + '</ol>'
        + (dopo ? '<div class="gp-dopo">Poi: <b>' + esc(iniNome(dopo)) + '</b>' + (ic === ord.length - 1 ? " · nuovo round" : "") + '</div>' : "")
        + (cur && cur.k && iniMio(cur.k) && !sonoMaster() ? azHTML(cur.k) : "") + bottoneFine(cur)
        + (mod ? '<span class="gp-rz gp-rz-e" data-rz="e" aria-hidden="true"></span><span class="gp-rz gp-rz-s" data-rz="s" aria-hidden="true"></span><span class="gp-rz gp-rz-se" data-rz="se" aria-hidden="true"></span><span class="gp-rz gp-rz-w" data-rz="w" aria-hidden="true"></span><span class="gp-rz gp-rz-n" data-rz="n" aria-hidden="true"></span>' : "");
    if(p._h !== h){ p._h = h; p.innerHTML = h; }
    p.className = "gi-pop gp pos-" + pos + " dim-" + dim + " or-" + ori + (mod ? " gp-mod" : "") + (cur && cur.k && iniMio(cur.k) ? " tocca-me" : "") + (p.classList.contains("scegli") ? " scegli" : "");
    var lb = pos === "libera" ? libera() : null;
    if(lb){
      var W = innerWidth, H = innerHeight, w = Math.min(lb.w, W - 8), hh = lb.h ? Math.min(lb.h, H - 8) : 0;
      var x = Math.max(4, Math.min(W - w - 4, lb.x * W)), y = Math.max(4, Math.min(H - (hh || 80) - 4, lb.y * H));
      p.style.left = x + "px"; p.style.top = y + "px"; p.style.width = w + "px"; p.style.height = hh ? hh + "px" : "";
      /* le facce crescono con la barra */
      var f = ori === "v" ? Math.max(28, Math.min(64, (w - 40) * 0.2)) : hh ? Math.max(28, Math.min(96, hh - 128)) : 0;
      if(f) p.style.setProperty("--gp-f", Math.round(f) + "px"); else p.style.removeProperty("--gp-f");
      p.style.maxHeight = (H - 8) + "px"; p.hidden = false;
      var rr = p.getBoundingClientRect(); if(rr.bottom > H - 4) p.style.top = Math.max(4, H - 4 - rr.height) + "px";
    } else { p.style.left = p.style.top = p.style.width = p.style.height = p.style.maxHeight = ""; p.style.removeProperty("--gp-f"); }
    p.hidden = false;
    if(!scheda) return;
    /* sito della scheda: la pagina fa posto alla barra (css/50-barra-turni.css e css/scheda.css di tcj-schede) */
    var R = document.documentElement, q = p.getBoundingClientRect();
    R.setAttribute("data-gi-pos", pos); R.style.setProperty("--gi-fine", Math.round(q.bottom) + "px"); R.style.setProperty("--gi-sx", Math.round(q.left) + "px"); R.style.setProperty("--gi-alta", Math.round(q.height) + "px");
    R.classList.toggle("gi-largo", q.left < 230);   /* a sinistra non resta posto per gli strumenti */
  }
  /* ✎ Modifica: trascina la barra (da un punto vuoto o dal titolo) e i suoi bordi */
  var gpT = null;
  document.addEventListener("pointerdown", function(e){
    var p = $("gi-pop"); if(!p || !p.classList.contains("gp-mod") || !p.contains(e.target)) return;
    var rz = e.target.closest("[data-rz]");
    if(!rz && e.target.closest("button,a,input,select") && !e.target.closest(".gp-t")) return;
    e.preventDefault();
    var r = p.getBoundingClientRect();
    gpT = { id: e.pointerId, rz: rz ? rz.getAttribute("data-rz") : "", x0: e.clientX, y0: e.clientY, r: { x: r.left, y: r.top, w: r.width, h: r.height } };
    try { localStorage.setItem("tcj-gi-pos", "libera"); localStorage.setItem("tcj-gi-libera", JSON.stringify({ x: r.left / innerWidth, y: r.top / innerHeight, w: r.width, h: lib0(p) ? r.height : 0 })); } catch(er){}
    try { (rz || p).setPointerCapture(e.pointerId); } catch(er){}
    document.documentElement.classList.add("gp-trascino");
  });
  function lib0(p){ var lb = libera(); return !!(lb && lb.h); }
  document.addEventListener("pointermove", function(e){
    if(!gpT || e.pointerId !== gpT.id) return; e.preventDefault();
    var r = gpT.r, dx = e.clientX - gpT.x0, dy = e.clientY - gpT.y0, x = r.x, y = r.y, w = r.w, h = r.h, d = gpT.rz;
    if(!d){ x = Math.max(0, Math.min(innerWidth - w, x + dx)); y = Math.max(0, Math.min(innerHeight - 60, y + dy)); }
    if(d.indexOf("e") >= 0) w = Math.max(150, r.w + dx);
    if(d.indexOf("w") >= 0){ w = Math.max(150, r.w - dx); x = r.x + r.w - w; }
    if(d.indexOf("s") >= 0) h = Math.max(90, r.h + dy);
    if(d === "n"){ h = Math.max(90, r.h - dy); y = r.y + r.h - h; }
    var lb = libera() || {}, keepH = d.indexOf("s") >= 0 || d === "n" || !!lb.h;
    try { localStorage.setItem("tcj-gi-libera", JSON.stringify({ x: x / innerWidth, y: y / innerHeight, w: Math.round(w), h: keepH ? Math.round(h) : 0 })); } catch(er){}
    rendiPop();
  }, { passive: false });
  function gpLascia(e){ if(!gpT || (e && e.pointerId !== gpT.id)) return; gpT = null; document.documentElement.classList.remove("gp-trascino"); }
  document.addEventListener("pointerup", gpLascia); document.addEventListener("pointercancel", gpLascia);
  window.addEventListener("resize", function(){ var p = $("gi-pop"); if(p && !p.hidden) rendiPop(); });
  function iniSalvaVal(id, v){
    iniEdit = null;
    var I = iniDoc(), x = iniLista(I).filter(function(y){ return y.id === id; })[0]; if(!x){ rendiIni(); return; }
    var tok = x.k && iniMio(x.k) ? tokPg(x.k) : tokMaster(); if(!tok){ rendiIni(); return; }
    var n = String(v).trim() === "" ? null : parseInt(v, 10); if(n !== null && isNaN(n)){ rendiIni(); return; }
    iniScrivi(tok, function(J){ var y = J.L.filter(function(z){ return z.id === id; })[0]; if(!y){ y = Object.assign({}, x); J.L.push(y); } y.v = n; }, iniNome(x) + " " + (n == null ? "—" : n));
  }
  function desMod(k){
    try { if(scCur === k){ var e = document.getElementById("scv-DES"); var v = parseInt(e && e.value, 10); if(!isNaN(v)) return Math.floor((v - 10) / 2); } } catch(er){}
    return 0;
  }
  document.addEventListener("click", function(e){
    var t = e.target.closest && e.target.closest("#gr-ini [data-a]"); if(!t) return;
    var a = t.getAttribute("data-a"), id = t.getAttribute("data-id"), m = sonoMaster();
    if(a === "ed"){ iniEdit = id; box_h_reset(); return; }
    if(a === "d20"){
      var x = iniLista(iniDoc()).filter(function(y){ return y.id === id; })[0]; if(!x || !x.k) return;
      var dado = 1 + Math.floor(Math.random() * 20), mod = desMod(x.k), tot = dado + mod;
      suono("dice"); iniSalvaVal(id, tot);
      try { window.grTiro(x.k, "Iniziativa", tot, "1d20 " + (mod >= 0 ? "+" : "") + mod, dado === 20 ? "su" : dado === 1 ? "giu" : "", dado + " " + (mod >= 0 ? "+ " : "− ") + Math.abs(mod)); } catch(er){}
      return;
    }
    if(a === "fine"){
      var I = iniDoc(), cur = iniLista(I).filter(function(y){ return y.id === I.cur; })[0]; if(!cur || !cur.k || !iniMio(cur.k)) return;
      suono("seal"); iniScrivi(tokPg(cur.k), function(J){ if(J.cur === cur.id) iniAvanti(J); }, iniNome(cur) + " ha finito il turno"); return;
    }
    if(!m) return;
    var tm = tokMaster();
    if(a === "onoff" && !iniDoc().on){ window.grIniziaScontro(); return; }   /* accendere: prima si sceglie il tipo */
    if(a === "onoff"){ var acc = !iniDoc().on; suono(acc ? "gong" : "off"); iniScrivi(tm, function(J){ if(acc && !J.on) J.t0 = Date.now(); J.on = acc; if(acc && !J.cur) iniAvanti(J); }, acc ? "inizia lo scontro" : "fine dello scontro"); }
    else if(a === "avanti"){ suono("flip"); iniScrivi(tm, iniAvanti, "avanti"); }
    else if(a === "qui") iniScrivi(tm, function(J){ J.cur = id; }, "turno scelto dal Master");
    else if(a === "via") iniScrivi(tm, function(J){ J.L = J.L.filter(function(z){ return z.id !== id; }); if(J.cur === id) J.cur = ""; }, "tolto");
    else if(a === "nas") iniScrivi(tm, function(J){ J.L.forEach(function(z){ if(z.id === id) z.nas = !z.nas; }); }, "nascosto/mostrato");
    else if(a === "svuota"){
      var vai = function(){ iniScrivi(tm, function(J){ J.L = []; J.cur = ""; J.giro = 1; J.on = false; }, "nuovo scontro"); };
      if(typeof tcjConferma === "function") tcjConferma({ titolo: "Nuovo scontro?", testo: "Tolgo Behemoth e NPC e azzero tutte le iniziative.", si: "Sì, azzera", attesa: 0 }).then(function(ok){ if(ok) vai(); }); else vai();
    }
    else if(a === "beh"){
      if(typeof tcjScegliBehemoth !== "function") return;
      tcjScegliBehemoth({ titolo: "Quale Behemoth entra in combattimento?" }).then(function(n){
        if(!n) return; var nid = "b-" + Date.now().toString(36);
        iniScrivi(tm, function(J){ J.L.push({ id: nid, b: n, v: null }); }, n + " entra"); iniEdit = nid; box_h_reset();
      });
    }
    else if(a === "npc"){
      var nomeN = (prompt("Nome dell'NPC (come lo vedranno i player):") || "").trim().slice(0, 30); if(!nomeN) return;
      var nid2 = "n-" + Date.now().toString(36);
      iniScrivi(tm, function(J){ J.L.push({ id: nid2, nome: nomeN, v: null }); }, nomeN + " entra"); iniEdit = nid2; box_h_reset();
    }
  });
  function box_h_reset(){ var bx = $("gr-ini"); if(bx) bx._h = null; rendiIni(); }
  document.addEventListener("keydown", function(e){ var t = e.target; if(!t.classList || !t.classList.contains("gi-in-v")) return; if(e.key === "Enter"){ e.preventDefault(); t.blur(); } if(e.key === "Escape"){ iniEdit = null; t.blur(); } });
  document.addEventListener("focusout", function(e){ var t = e.target; if(!t.classList || !t.classList.contains("gi-in-v")) return; var id = t.getAttribute("data-id"); if(iniEdit === null){ box_h_reset(); return; } iniSalvaVal(id, t.value); }, true);
  /* dalla Plancia e dai dossier del Master: entra nello scontro (o cambia iniziativa se c'è già) */
  window.grIniAggiungi = function(o, v){
    var tm = tokMaster(); if(!tm) return;
    var id = (o.b ? "b-" : "n-") + Date.now().toString(36);
    iniScrivi(tm, function(J){
      var y = o.src ? J.L.filter(function(z){ return z.src === o.src; })[0] : null;
      if(y){ y.v = v; if(o.b) y.b = o.b; if(o.nome) y.nome = o.nome; }
      else { y = { id: id, v: v, src: o.src || "" }; if(o.b) y.b = o.b; else y.nome = o.nome || "NPC"; J.L.push(y); }
      if(o.img) y.img = o.img; else delete y.img;
      if(o.al) y.al = 1; else delete y.al;
    }, (o.b || o.nome) + " entra nello scontro");
    suono("spawn"); avvisa("⚔ <b>" + esc(o.b || o.nome) + "</b> è nello scontro" + (v == null ? ": scrivi la sua iniziativa nella barra." : " con iniziativa " + v + "."));
  };
  /* più entrate insieme (per esempio «Tutti i dossier nello scontro»): una sola scrittura */
  window.grIniAggiungiTanti = function(lista){
    var tm = tokMaster(); if(!tm || !lista.length) return;
    iniScrivi(tm, function(J){
      lista.forEach(function(it, i){
        var o = it.o, v = it.v, y = o.src ? J.L.filter(function(z){ return z.src === o.src; })[0] : null;
        if(!y){ y = { id: (o.b ? "b-" : "n-") + Date.now().toString(36) + i, src: o.src || "" }; J.L.push(y); }
        y.v = v; if(o.b) y.b = o.b; else y.nome = o.nome || "NPC";
        if(o.img) y.img = o.img; else delete y.img;
        if(o.al) y.al = 1; else delete y.al;
      });
    }, lista.length + " entrano nello scontro");
    suono("spawn"); avvisa("⚔ <b>" + lista.length + "</b> nello scontro, con l'iniziativa già tirata.");
  };
  /* il token di un umanoide è cambiato: se è nello scontro, cambia anche nella barra */
  window.grIniImg = function(src, img){
    var tm = tokMaster(); if(!tm || !iniDoc().L.some(function(z){ return z.src === src; })) return;
    iniScrivi(tm, function(J){ J.L.forEach(function(z){ if(z.src === src){ if(img) z.img = img; else delete z.img; } }); }, "token cambiato");
  };
  /* ---------- API per la Zona Master (dossier, Plancia) e per l'avviso al player ---------- */
  window.grIniStato = function(){
    var I = iniDoc(), ord = iniLista(I).filter(function(x){ return x.v != null; });
    return { on: I.on, cur: I.cur, giro: I.giro, t0: I.t0 || "", lotta: (doc && doc.lotta) || "", ord: ord.map(function(x){ return { id: x.id, src: x.src || "", k: x.k || "", b: x.b || "", nome: iniNome(x), v: x.v, al: !!x.al, nas: !!x.nas }; }),
      tutti: iniLista(I).map(function(x){ return { id: x.id, src: x.src || "", v: x.v }; }) };
  };
  window.grIniAvanti = function(){
    var tm = tokMaster(); if(!tm){ avvisa("Solo il Master può passare il turno.", true); return; }
    suono("flip"); iniScrivi(tm, iniAvanti, "avanti");
  };
  /* cambia nome o schieramento di chi è già nella fila (per esempio un dossier rinominato) */
  window.grIniAggiorna = function(src, cambi){
    var tm = tokMaster(); if(!tm || !iniDoc().L.some(function(z){ return z.src === src; })) return;
    iniScrivi(tm, function(J){ J.L.forEach(function(z){ if(z.src === src) Object.keys(cambi).forEach(function(c){ if(cambi[c] === null || cambi[c] === false) delete z[c]; else z[c] = cambi[c]; }); }); }, "aggiornato");
  };
  /* il player di questo dispositivo: chi tocca adesso è lui? */
  function mioTurnoK(){ var I = iniDoc(); if(!I.on || !/^pg-/.test(I.cur)) return ""; var k = I.cur.slice(3); return iniMio(k) ? k : ""; }
  window.grMioTurno = mioTurnoK;
  function fineMioTurno(){
    var k = mioTurnoK(); if(!k) return;
    suono("seal"); iniScrivi(tokPg(k), function(J){ if(J.cur === "pg-" + k) iniAvanti(J); }, iniNome({ k: k }) + " ha finito il turno");
    try { if(!eFatto(k)) segnaFatto(k, true); } catch(e){}
    var o = $("gi-tuo"); if(o) o.classList.remove("on");
  }
  window.grFineMioTurno = fineMioTurno;
  /* ⚔ «È il tuo turno»: avviso grande quando tocca al player di questo dispositivo, e pulsante fisso per finire il turno */
  var ultimoCur = null, ultimoGiro = null;
  function tiriTesto(){
    var l = window.grLotta ? window.grLotta() : "";
    var NPC = '<li><b>Colpire</b> 1D20 + DES contro CD 13</li><li><b>Danni</b> dado dell’arma + FOR</li><li><b>Pistola</b> (azione secondaria) o <b>arco</b> (azione)</li><li>Se ti attaccano: <b>schivare</b> CD 13 o <b>respingere</b> CD 17</li><li>Niente celle e niente cariche contro gli umani</li>';
    var BEH = '<li><b>Colpire</b> 1D20 + DES (mirato o lacerante) o FOR (stordente) contro CD 5 + DES del Behemoth</li><li><b>Danni</b> dado dell’arma + lo stesso bonus, poi le percentuali</li><li><b>Speciale</b> con 3 cariche</li><li>Se ti attacca: <b>schivare</b> CD 15 o <b>respingere</b> CD 13 + FOR del Behemoth</li><li>Pistola e arco non servono contro i Behemoth</li>';
    if(l === "npc") return NPC;
    if(l === "misto") return '<li class="gi-sub">🗡 Contro gli NPC</li>' + NPC + '<li class="gi-sub">🐉 Contro il Behemoth</li>' + BEH;
    return BEH;
  }
  window.grTiriTesto = tiriTesto;
  function avvisoTurno(){
    var k = mioTurnoK(), I = iniDoc();
    if(I.cur === ultimoCur && I.giro === ultimoGiro) return;
    ultimoCur = I.cur; ultimoGiro = I.giro;
    try { window.dispatchEvent(new CustomEvent("tcj-turno", { detail: { cur: I.cur, giro: I.giro, on: I.on } })); } catch(e){}
    if(!k) { var o0 = $("gi-tuo"); if(o0) o0.classList.remove("on"); return; }
    var chiave = I.giro + ":" + I.cur + ":" + (I.t0 || "");
    try { if(localStorage.getItem("tcj-gi-tuo-visto") === chiave) return; localStorage.setItem("tcj-gi-tuo-visto", chiave); } catch(e){}
    var o = $("gi-tuo");
    if(!o){
      o = document.createElement("div"); o.id = "gi-tuo"; o.className = "gi-tuo"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true");
      o.addEventListener("click", function(e){ var b = e.target.closest("[data-gt]"); if(e.target === o || (b && b.getAttribute("data-gt") === "ok")) o.classList.remove("on"); else if(b && b.getAttribute("data-gt") === "fine") fineMioTurno(); });
      document.body.appendChild(o);
    }
    var l = window.grLotta ? window.grLotta() : "", ord = iniLista(I).filter(function(x){ return x.v != null && !x.nas; }), i = ord.map(function(x){ return x.id; }).indexOf(I.cur), dopo = i >= 0 && ord.length > 1 ? ord[(i + 1) % ord.length] : null;
    o.innerHTML = '<div class="gi-tuo-box"><div class="gi-tuo-t">⚔ È il tuo turno</div><div class="gi-tuo-n">' + esc(NOME[k] || k) + ' · round ' + I.giro + (l ? " · " + (l === "npc" ? "contro NPC" : l === "misto" ? "scontro misto" : "contro un Behemoth") : "") + '</div>'
      + '<div class="gi-tuo-s"><b>Nel tuo turno</b><ul class="gi-tuo-cosa"><li>Movimento</li><li>Azione</li><li>Azione secondaria</li></ul></div>'
      + '<div class="gi-tuo-s"><b>I tiri' + (l === "npc" ? " contro gli NPC" : l === "misto" ? " · scontro misto" : l ? " contro il Behemoth" : "") + '</b><ul>' + tiriTesto() + '</ul></div>'
      + (dopo ? '<div class="gi-tuo-d">Dopo di te: <b>' + esc(iniNome(dopo)) + '</b></div>' : "")
      + '<div class="gi-tuo-az"><button type="button" class="gi-b" data-gt="ok">Ok, gioco</button><button type="button" class="gi-b gi-fine" data-gt="fine">✓ Ho finito il mio turno</button></div></div>';
    void o.offsetWidth; o.classList.add("on"); suono("gong"); try { if(navigator.vibrate) navigator.vibrate([120, 60, 120]); } catch(e){}
  }
  window.grIniFineTurno = function(k){   /* «Ho concluso l'azione» passa anche il turno, se toccava a lui */
    var I = iniDoc(); if(I.cur !== "pg-" + k || !tokPg(k)) return;
    iniScrivi(tokPg(k), function(J){ if(J.cur === "pg-" + k) iniAvanti(J); }, iniNome({ k: k }) + " ha finito il turno");
  };

  /* solo il Master: nascondere i tiri (su questo dispositivo) o cancellarli per tutti */
  function tiriNascosti(){ try { return localStorage.getItem("tcj-gr-tiri-no") === "1"; } catch(e){ return false; } }
  function comandiTiri(b){
    var m = !!tokMaster(), box = $("gr-tiri-ctl");
    b.classList.toggle("tiri-nascosti", m && tiriNascosti());
    if(!m){ if(box) box.remove(); return; }
    if(!box){
      box = document.createElement("div"); box.id = "gr-tiri-ctl"; box.className = "gr-tiri-ctl";
      box.innerHTML = '<span>🎲 Tiri dei giocatori</span><button type="button" data-a="vedi"></button><button type="button" data-a="via">🗑 Cancella tutti i tiri</button>';
      b.parentNode.insertBefore(box, b);
      box.addEventListener("click", function(e){
        var x = e.target.closest("button"); if(!x) return;
        if(x.getAttribute("data-a") === "vedi"){ try { localStorage.setItem("tcj-gr-tiri-no", tiriNascosti() ? "0" : "1"); } catch(er){} rendiBoard(); return; }
        var vai = function(){
          Object.keys(doc.pg || {}).forEach(function(k){ if(doc.pg[k]) delete doc.pg[k].tiri; }); rendiBoard();
          modifica(tokMaster(), function(d){ Object.keys(d.pg || {}).forEach(function(k){ if(d.pg[k]) delete d.pg[k].tiri; }); return "Gruppo · tiri cancellati dal Master"; })
            .catch(function(){ condivisione("rete"); });
        };
        if(typeof tcjConferma === "function") tcjConferma({ titolo: "Cancellare tutti i tiri?", testo: "Spariscono dal quadro del gruppo per tutti i giocatori.", si: "Sì, cancella", attesa: 0 }).then(function(ok){ if(ok) vai(); });
        else if(confirm("Cancellare tutti i tiri dal quadro del gruppo?")) vai();
      });
    }
    var v = box.querySelector('[data-a="vedi"]'), nas = tiriNascosti();
    var t = nas ? "👁 Mostra i tiri" : "🙈 Nascondi i tiri"; if(v.textContent !== t){ v.textContent = t; v.setAttribute("aria-pressed", String(nas)); }
  }
  function aggiornaCard(card, k, d){
    var vuota = !d;
    card.classList.toggle("vuota", vuota);
    card.style.setProperty("--c", EL_C[(d && d.el) || elDi(k)] || EL_C.neutro);
    var img = card.querySelector(".gr-av img"), src = d && d.img ? d.img : "";
    if(img.getAttribute("src") !== src){ if(src) img.setAttribute("src", src); else img.removeAttribute("src"); }
    card.querySelector(".gr-av").classList.toggle("conimg", !!src);
    var meta = card.querySelector(".gr-meta");
    meta.textContent = vuota ? "In attesa del primo aggiornamento" : d.solo ? "Salvato su questo dispositivo" : d.attesa ? "Sta aggiornando…" : ("Aggiornato " + fa(d.t));
    var pv = d ? (d.pv === undefined ? null : d.pv) : null, max = d ? (d.max || null) : null;
    var pvEl = card.querySelector(".gr-pv"), prima = card._pv === undefined ? null : card._pv;
    contaA(pvEl, prima, pv);
    card.querySelector(".gr-max").textContent = max ? "/ " + max : "";
    var pct = barra(card.querySelector(".gr-bar"), pv, max, card._pct);
    if(prima !== null && pv !== null && pv !== prima && card._pronta){ scatta(card, pv < prima ? "colpo" : "cura"); flottante(card, pv - prima); }
    card._pv = pv; card._pct = pct; card._pronta = true;
    card.classList.toggle("ko", pv !== null && pv <= 0 && !vuota);
    chips(card.querySelector(".gr-chips"), d && d.st ? statiDi(d.st) : []);
    tiriCard(card, d && d.tiri);
    var st = d && d.st ? statiDi(d.st).map(function(x){ return FORMA[x.id].fo.n; }).join(", ") : "";
    card.setAttribute("aria-label", NOME[k] + ": " + (pv === null ? "PV sconosciuti" : pv + (max ? " su " + max : "") + " PV") + (st ? ". Stati: " + st : ". Nessuno stato alterato"));
    var apribile = false; try { apribile = typeof paIsOpen === "function" && paIsOpen(k); } catch(e){}
    card.classList.toggle("apri", apribile);
    var fatto = !vuota && eFatto(k);
    if(fatto && !card.classList.contains("fatto") && card._pronta2){ card.classList.remove("fatto-in"); void card.offsetWidth; card.classList.add("fatto-in"); }
    card.classList.toggle("fatto", fatto); card._pronta2 = true;
    card.title = apribile ? "Apri la scheda" : "";
  }
  function rendiBoard(){
    rendiTurno(); rendiFatto();
    try { rendiLotta(); } catch(e){ console.error(e); }
    try { rendiIni(); } catch(e){ console.error(e); }
    try { rendiPop(); } catch(e){ console.error(e); }
    var b = $("gr-board"); if(!b) return;
    comandiTiri(b);
    CH.forEach(function(k){
      var c = b.querySelector('.gr-card[data-k="' + k + '"]');
      if(!c){ c = creaCard(k); b.appendChild(c); }
      aggiornaCard(c, k, datiDi(k));
    });
    try { rendiCassa(); } catch(e){ console.error(e); }
  }
  setInterval(function(){ if(!document.hidden) rendiBoard(); }, 30000);


  /* =================== Turni: «Ho concluso l'azione» e «Fine turno» del Master =================== */
  var fattoLoc = {}, visto = null;
  function eFatto(k){ if(fattoLoc[k]) return fattoLoc[k].v; return !!(doc.pg && doc.pg[k] && doc.pg[k].fatto); }
  function recente(iso){ var t = Date.parse(iso || ""); return !isNaN(t) && Date.now() - t < 45000; }
  function sonoMaster(){ return !!tokMaster(); }
  var toastEl = null;
  function avvisa(msg, err){
    if(!toastEl){ toastEl = document.createElement("div"); toastEl.className = "gh-toast gr-toast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl); }
    toastEl.innerHTML = msg; toastEl.classList.toggle("err", !!err);
    toastEl.classList.remove("on"); void toastEl.offsetWidth; toastEl.classList.add("on");
    clearTimeout(avvisa._t); avvisa._t = setTimeout(function(){ toastEl.classList.remove("on"); }, err ? 6000 : 4200);
  }
  function errMsg(e){ var st = e && e.status; return st === 404 ? "manca il repository «gruppo» o il token non lo include" : st === 401 ? "il token non è più valido" : st === 403 ? "il token non può scrivere" : "connessione assente"; }

  /* cosa fa la fine del turno a un personaggio: danni degli stati attivi, poi un turno in meno a ogni stato */
  function calcolaTurno(r){
    var st = statiDi(r.st), danni = 0, voci = [], eff = [], resta = [];
    st.forEach(function(x){
      var F = FORMA[x.id]; eff.push(F.fa.f);
      var dot = F.fo.dot ? (x.mz ? Math.ceil(F.fo.dot / 2) : F.fo.dot) : 0;   /* mz: dimezzato da una cella (Benedetto, Marchiato +3) */
      if(dot){ danni += dot; voci.push(F.fo.n + (x.mz ? " (dimezzato)" : "") + " −" + dot); }
      if((x.t || 0) - 1 > 0){ var y = { id: x.id, t: x.t - 1 }; if(x.mz) y.mz = 1; resta.push(y); }
    });
    var pv = (r.pv === null || r.pv === undefined) ? null : Math.max(0, r.pv - danni);
    return { danni: pv === null ? 0 : danni, voci: voci, eff: eff, st: resta, pv: pv };
  }
  /* chiude il round dentro stato.json: stati che scendono di un round e fanno i loro danni, azioni concluse azzerate */
  function fineRoundIn(d){
    var n = turnoN(d) + 1, ora = new Date().toISOString(), nomi = [];
    d.pg = d.pg || {};
    CH.forEach(function(k){
      var r = d.pg[k]; if(!r) return;
      var c = calcolaTurno(r);
      r.pv = c.pv === null ? r.pv : c.pv; r.st = c.st; r.fatto = false; r.t = ora;
      r.ultimo = { n: n, danni: c.danni, eff: c.eff };
      if(c.danni) nomi.push(NOME[k].split(" ")[0] + " −" + c.danni);
    });
    d.turno = { n: n, s: (d.turno && d.turno.s) || 0, t: ora };
    return nomi.join(" · ");
  }
  window.grFineTurnoMaster = function(){
    /* scontro con l'iniziativa acceso: «Fine turno» passa il turno al prossimo; il round si chiude da solo quando l'iniziativa riparte */
    if(sonoMaster() && iniDoc().on){ window.grIniAvanti(); return; }
    if(!sonoMaster()){ avvisa("Solo il Master può chiudere il turno."); return; }
    if(accesso !== "ok"){ avvisa("Il quadro non è collegato: " + (MSG[accesso] || ""), true); return; }
    var righe = [], manca = [];
    CH.forEach(function(k){
      var r = doc.pg[k]; if(!r) return;
      var c = calcolaTurno(r), nm = esc(NOME[k].split(" ")[0]);
      righe.push("<b>" + nm + "</b>: " + (c.danni ? "−" + c.danni + " PV <small>(" + esc(c.voci.join(", ")) + ")</small>" : "nessun danno") + (statiDi(r.st).some(function(x){ return /sanguinante|emorragia/.test(x.id); }) ? " <small>· sanguina: i PV si tolgono quando si muove o agisce</small>" : ""));
      if(!r.fatto) manca.push(nm);
    });
    if(!righe.length){ avvisa("Nessun personaggio sul quadro."); return; }
    var testo = righe.join("<br>") + (manca.length ? "<br><br>⚠ Non hanno ancora concluso l'azione: <b>" + manca.join(", ") + "</b>" : "");
    var vai = function(){
      var b = $("gr-fine"); if(b) b.disabled = true;
      modifica(tokMaster(), function(d){
        var n = turnoN(d) + 1, ora = new Date().toISOString(), nomi = [];
        CH.forEach(function(k){
          var r = d.pg[k]; if(!r) return;
          var c = calcolaTurno(r);
          r.pv = c.pv === null ? r.pv : c.pv; r.st = c.st; r.fatto = false; r.t = ora;
          r.ultimo = { n: n, danni: c.danni, eff: c.eff };
          if(c.danni) nomi.push(NOME[k].split(" ")[0] + " −" + c.danni);
        });
        d.turno = { n: n, s: (d.turno && d.turno.s) || 0, t: ora };
        return "Fine del turno " + (n - ((d.turno.s) || 0)) + (nomi.length ? " · " + nomi.join(" · ") : "");
      }).then(function(){ var b2 = $("gr-fine"); if(b2) b2.disabled = false; })
        .catch(function(e){ var b2 = $("gr-fine"); if(b2) b2.disabled = false; avvisa("Turno non chiuso: " + errMsg(e) + ". Riprova.", true); });
    };
    if(typeof tcjConferma === "function") tcjConferma({ titolo: "Chiudere il turno " + turnoMostrato() + "?", testo: testo, si: "⏭ Sì, chiudi il turno", attesa: 1 }).then(function(ok){ if(ok) vai(); });
    else vai();
  };
  window.grAzzera = function(){
    if(!sonoMaster()) return;
    var vai = function(){
      modifica(tokMaster(), function(d){
        var n = turnoN(d); d.turno = { n: n, s: n, t: (d.turno && d.turno.t) || null };
        CH.forEach(function(k){ if(d.pg[k]) d.pg[k].fatto = false; });
        return "Nuovo scontro: i turni ripartono da 1";
      }).catch(function(e){ avvisa("Non riuscito: " + errMsg(e) + ".", true); });
    };
    if(typeof tcjConferma === "function") tcjConferma({ titolo: "Nuovo scontro?", testo: "Il contatore dei turni riparte da 1 e le azioni concluse si azzerano. PV e stati restano come sono.", si: "Sì, ricomincia", attesa: 1 }).then(function(ok){ if(ok) vai(); });
    else vai();
  };
  function turnoMostrato(){ var T = doc.turno || {}; return (T.n || 0) - (T.s || 0) + 1; }
  function rendiTurno(){
    var nEl = $("gr-turno"); if(!nEl) return;
    var nuovo = String(turnoMostrato());
    if(nEl.textContent !== nuovo){ if(nEl.textContent && nEl.textContent !== "—"){ nEl.classList.remove("cambia"); void nEl.offsetWidth; nEl.classList.add("cambia"); } nEl.textContent = nuovo; }
    var righe = CH.filter(function(k){ return doc.pg && doc.pg[k]; }), fatti = righe.filter(eFatto);
    var dn = $("gr-tb-done");
    if(dn) dn.innerHTML = '<span class="gr-tb-pips">' + righe.map(function(k){ return '<i class="' + (eFatto(k) ? "on" : "") + '" title="' + esc(NOME[k]) + (eFatto(k) ? ": azione conclusa" : ": sta ancora agendo") + '">' + EMO[k] + '</i>'; }).join("") + '</span>Azioni concluse <b>' + fatti.length + " / " + righe.length + "</b>";
    var m = sonoMaster(), b = $("gr-fine"), h = $("gr-tb-h"), az = $("gr-azzera"), bar = $("gr-turnbar");
    if(bar) bar.classList.toggle("tutti", righe.length > 0 && fatti.length === righe.length);
    var I = iniDoc();
    if(I.on){
      var ordT = iniLista(I).filter(function(x){ return x.v != null && (m || !x.nas); }), iT = ordT.map(function(x){ return x.id; }).indexOf(I.cur), chT = ordT[iT], dopoT = iT >= 0 && ordT.length > 1 ? ordT[(iT + 1) % ordT.length] : null;
      if(dn) dn.innerHTML = '🎯 Round <b>' + I.giro + '</b> · tocca a <b>' + (chT ? esc(iniNome(chT)) : "—") + '</b>' + (dopoT ? ' · poi ' + esc(iniNome(dopoT)) : "");
      if(b){ b.classList.toggle("bloccato", !m); b.setAttribute("aria-disabled", m ? "false" : "true"); b.title = m ? "Passa il turno al prossimo nella fila; finito il giro, il round si chiude da solo (stati e danni)" : "Lo passa chi è di turno, o il Master"; b.innerHTML = (m ? "" : '<span aria-hidden="true">🔒 </span>') + "⏭ Fine turno" + (chT ? " di " + esc(iniNome(chT)) : ""); }
      if(h) h.textContent = m ? "Finito il giro, il round si chiude da solo: gli stati scendono e fanno i loro danni" : "Quando tocca a te, premi «Fine del mio turno»";
      if(az) az.hidden = !m;
      return;
    }
    if(b){ b.classList.toggle("bloccato", !m); b.setAttribute("aria-disabled", m ? "false" : "true"); b.title = m ? "Chiude il turno per tutti: danni degli stati, un round in meno a ogni stato" : "Solo il Master può chiudere il turno"; b.innerHTML = (m ? "" : '<span aria-hidden="true">🔒 </span>') + "⏭ Fine turno"; }
    if(h) h.textContent = m ? (fatti.length === righe.length && righe.length ? "Tutti hanno concluso: puoi chiudere il turno" : "Quando sei pronto, chiudi il turno per tutti") : "Solo il Master può chiudere il turno";
    if(az) az.hidden = !m;
  }

  /* giocatore: «Ho concluso l'azione» / «Riprendi l'azione» */
  function segnaFatto(k, v){
    var tok = tokScrittura(k);
    if(!tok){ avvisa("Collega il salvataggio online qui sotto: senza token il gruppo non può vederlo.", true); return; }
    fattoLoc[k] = { v: v }; rendiBoard(); suono(v ? "seal" : "flip");
    try { if(typeof paFlush === "function") paFlush(); } catch(e){}
    modifica(tok, function(d){
      var r = d.pg[k] || (d.pg[k] = { n: NOME[k] });
      if(!!r.fatto === v) return false;
      r.fatto = v;
      return NOME[k].split(" ")[0] + (v ? " ha concluso l'azione" : " riprende l'azione");
    }).then(function(){ delete fattoLoc[k]; rendiBoard(); })
      .catch(function(e){ delete fattoLoc[k]; rendiBoard(); avvisa("Non inviato: " + errMsg(e) + ". Riprova.", true); });
  }
  window.grConcludi = function(){
    var k = scCur;
    if(iniDoc().on){ if(mioTurnoK() === k) fineMioTurno(); else avvisa("Non è il tuo turno: aspetta che tocchi a te nella fila dell'iniziativa."); return; }
    if(eFatto(k)){ segnaFatto(k, false); return; }
    var vai = function(){ segnaFatto(k, true); try { window.grIniFineTurno(k); } catch(e){} };
    if(typeof tcjConferma === "function") tcjConferma({ titolo: "Hai concluso l'azione?", testo: "Il Master e il gruppo vedranno che hai finito. Finché il Master non chiude il turno potrai tornare indietro con «↩ Riprendi l'azione».", si: "✓ Sì, ho concluso", no: "No, sto ancora agendo", attesa: 0 }).then(function(ok){ if(ok) vai(); });
    else vai();
  };
  function rendiFatto(){
    var b = $("gr-concludi"), banner = $("gr-attesa"); if(!b) return;
    var f = eFatto(scCur), I = iniDoc();
    if(I.on){   /* scontro con l'iniziativa: un solo pulsante, «Fine del mio turno», attivo solo quando tocca a lui */
      var tocca = mioTurnoK() === scCur, ch = iniLista(I).filter(function(x){ return x.id === I.cur; })[0];
      b.textContent = tocca ? "✓ Fine del mio turno" : "⏳ Tocca a " + (ch ? iniNome(ch) : "…");
      b.classList.toggle("fatto", !tocca); b.classList.toggle("tocca", tocca);
      if(banner) banner.hidden = true;
      return;
    }
    b.classList.remove("tocca");
    b.textContent = f ? "↩ Riprendi l'azione" : "✓ Ho concluso l'azione";
    b.classList.toggle("fatto", f);
    if(banner){ banner.hidden = !f; banner.textContent = "Azione conclusa · in attesa che il Master chiuda il turno"; }
  }

  /* un turno nuovo arrivato da stato.json */
  function controllaTurno(){
    var T = doc.turno || {}, n = T.n || 0;
    CH.forEach(function(k){
      var app = applicato(k);
      if(n <= app) return;
      var r = doc.pg[k];
      if(r && r.ultimo && r.ultimo.n === n && daScheda(k)) adotta(k, r, recente(T.t));
      segnaApplicato(k, n);
    });
    if(visto === null){ visto = n; return; }
    if(n > visto){
      visto = n;
      suono("gong");
      var tuoi = [];
      CH.forEach(function(k){
        var r = doc.pg[k]; if(!r || !r.ultimo || r.ultimo.n !== n) return;
        setTimeout(function(){ var c = document.querySelector('.gr-card[data-k="' + k + '"]'); if(c) effetto(c, r.ultimo, false); }, 80);
        if(tokPg(k)) tuoi.push(k);
      });
      var x = tuoi.length === 1 ? doc.pg[tuoi[0]].ultimo : null;
      avvisa("⏭ Il Master ha chiuso il turno · inizia il <b>turno " + turnoMostrato() + "</b>" + (x && x.danni ? " · <b>−" + x.danni + " PV</b>" : ""));
    }
  }
  /* porta nella scheda di questo dispositivo i PV e gli stati decisi dalla fine del turno */
  function adotta(k, r, conEffetto){
    var key = localStorage.getItem("tcj-sc4-" + k) !== null ? "tcj-sc4-" + k : (k === CH[0] && localStorage.getItem("tcj-sc4") !== null ? "tcj-sc4" : null);
    if(!key) return;
    var d = scheda(k); if(!d) return;
    var st = statiDi(r.st);
    d.pv = r.pv === null || r.pv === undefined ? (d.pv || "") : String(r.pv);
    if(r.max) d.pvmax = String(r.max);
    d.stati = st.length ? JSON.stringify(st) : "";
    var prima = localStorage.getItem(key);
    try { localStorage.setItem(key, JSON.stringify(d)); if(window.tcjSchedaAggiornata) tcjSchedaAggiornata(k, prima); } catch(e){}   /* non è un'altra finestra: js/sync-siti.js */
    delete locali[k];
    var aperta = false; try { aperta = k === scCur && paIsOpen(k) && !!$("sc-pv"); } catch(e){}
    if(aperta){
      $("sc-pv").value = d.pv; if($("sc-pvmax") && d.pvmax) $("sc-pvmax").value = d.pvmax; $("sc-stati").value = d.stati;
      rendiPv(); rendiTiles();
      if(conEffetto) effetto(null, r.ultimo, true);
    }
    base[k] = firma(daScheda(k));
  }

  /* ---------- effetti visivi della fine del turno ---------- */
  var FX = { fuoco:{n:22, s:"🔥"}, ghiaccio:{n:16, s:"❄"}, fulmine:{n:0}, terra:{n:18}, oscurita:{n:9}, luce:{n:10}, sanguinante:{n:12}, emorragia:{n:16}, stordito:{n:6, s:"✦"}, frenesia:{n:0} };
  function effetto(card, u, schermo){
    if(!u || window.TCJ_LEGGERO) return;   /* versione leggera: niente effetti, l'avviso e i PV si aggiornano comunque */
    var eff = (u.eff || []).filter(function(f, i, a){ return a.indexOf(f) === i && FX[f]; }).slice(0, 4);
    var bersaglio = schermo ? document.querySelector("#pa-body .sc-wrap") : card;
    if(schermo){
      var sc = $("scheda"); if(!sc) return;
      var rc = sc.getBoundingClientRect(); if(rc.bottom < 0 || rc.top > innerHeight) return;   /* la scheda non è sullo schermo: basta la card */
    }
    var box = document.createElement("div");
    box.className = "gr-fx" + (schermo ? " schermo" : "") + (RIDOTTO ? " calmo" : "");
    if(!eff.length) box.innerHTML = '<div class="gr-fx-l" data-f="nessuno"><span class="gr-fx-sweep"></span></div>';
    eff.forEach(function(f, j){
      var l = document.createElement("div"); l.className = "gr-fx-l"; l.setAttribute("data-f", f); l.style.setProperty("--c", FAMI[f].c); l.style.animationDelay = (j * 0.18) + "s";
      var h = '<span class="gr-fx-vig"></span>';
      if(!RIDOTTO){
        if(f === "fulmine") h += '<span class="gr-fx-flash"></span><svg class="gr-fx-bolt" viewBox="0 0 40 100" preserveAspectRatio="none" style="left:' + (15 + Math.random() * 55) + '%"><path d="M24 0 L8 46 L20 46 L12 100 L34 38 L21 38 L30 0 Z"/></svg>';
        if(f === "luce") h += '<span class="gr-fx-bloom"></span>';
        if(f === "frenesia") h += '<span class="gr-fx-pulse"></span>';
        var nn = FX[f].n * (schermo ? 1 : 0.6);
        for(var i = 0; i < nn; i++){
          var x = Math.random() * 100, dl = (Math.random() * 0.7 + j * 0.18).toFixed(2), sz = (0.6 + Math.random() * 0.9).toFixed(2);
          h += '<i class="gr-fx-p" style="left:' + x.toFixed(1) + '%;animation-delay:' + dl + 's;--s:' + sz + ';--r:' + Math.round(Math.random() * 360) + 'deg;--x:' + Math.round(Math.random() * 60 - 30) + 'px">' + (FX[f].s || "") + '</i>';
        }
      }
      l.innerHTML = h; box.appendChild(l);
    });
    if(schermo && u.danni){ var t = document.createElement("div"); t.className = "gr-fx-dan"; t.innerHTML = "<small>Fine del turno</small>−" + u.danni + " PV"; box.appendChild(t); }
    else if(schermo){ var t2 = document.createElement("div"); t2.className = "gr-fx-dan zero"; t2.innerHTML = "<small>Fine del turno</small>Turno " + turnoMostrato(); box.appendChild(t2); }
    (schermo ? document.body : card).appendChild(box);
    if(bersaglio && !RIDOTTO){
      var cls = eff.indexOf("terra") >= 0 || u.danni ? "gr-scossa" : eff.indexOf("stordito") >= 0 ? "gr-barcolla" : "";
      if(cls){ bersaglio.classList.remove(cls); void bersaglio.offsetWidth; bersaglio.classList.add(cls); setTimeout(function(){ bersaglio.classList.remove(cls); }, 900); }
    }
    setTimeout(function(){ box.classList.add("via"); }, 2100);
    setTimeout(function(){ box.remove(); }, 2700);
  }

  /* =================== Scheda: PV e stati =================== */
  function tocca(el){ if(!el) return; el.dispatchEvent(new Event("input", { bubbles: true })); }
  function leggiStati(){ return statiDi(($("sc-stati") || {}).value); }
  /* token elementali sugli Slayer: stanno nello stesso campo degli stati, come voci { tk: famiglia, n: token, im: 1 se una cella
     dà l'immunità alla forma lieve }. statiDi le ignora, quindi il quadro del gruppo e la fine del turno non le vedono.
     Regole (Manuale, cap. 13): 1 token per colpo, 2 se il Behemoth è aethercaricato. A 5 token arriva la forma lieve; altri 5
     mentre dura → forma grave, e la durata riparte. Con l'immunità alla lieve servono 10 token per la grave. Corrotto e
     Sovraesposto arrivano a 5, e altri 5 fanno ripartire la durata. I PV di Drenato e Avvelenato non si tolgono da soli. */
  function leggiTok(){
    var a; try { a = JSON.parse(($("sc-stati") || {}).value || "[]"); } catch(e){ a = []; }
    var o = {}; if(Array.isArray(a)) a.forEach(function(x){ if(x && x.tk && FAMI[x.tk]) o[x.tk] = { n: Math.max(0, Math.min(99, num(x.n) || 0)), im: x.im ? 1 : 0, im2: x.im2 ? 1 : 0 }; });
    return o;
  }
  function scriviStati(a, tk){
    var h = $("sc-stati"); if(!h) return;
    tk = tk || leggiTok();
    var tutto = a.slice();
    Object.keys(tk).forEach(function(f){ var v = tk[f]; if(v.n || v.im || v.im2){ var e = { tk: f, n: v.n }; if(v.im) e.im = 1; if(v.im2) e.im2 = 1; tutto.push(e); } });
    h.value = tutto.length ? JSON.stringify(tutto) : ""; tocca(h); rendiTiles();
  }
  function soglia(f, tk){ var fa = FAMI[f]; return fa.forme.length > 1 && tk[f] && tk[f].im ? 10 : 5; }
  function token(f, d){
    var a = leggiStati(), tk = leggiTok(), fa = FAMI[f], v = tk[f] || { n: 0, im: 0 };
    v.n = Math.max(0, Math.min(99, v.n + d)); tk[f] = v;
    var lim = soglia(f, tk), pos = -1, i = -1;
    a.forEach(function(x, j){ if(FORMA[x.id].fa.f === f){ pos = j; i = fa.forme.indexOf(FORMA[x.id].fo); } });
    /* celle +6: immune alla forma grave (Ignifuga, Antigelo, Isolante, Ferreo) o immune del tutto (Benedetto, Marchiato) */
    var tuttoImmune = fa.forme.length === 1 ? v.im2 : (v.im && v.im2);
    if(d > 0 && v.n >= lim && tuttoImmune){ v.n = 0; suono("off"); scriviStati(a, tk); return; }
    if(d > 0 && v.n >= lim){
      v.n -= lim;
      var nx;
      if(fa.forme.length === 1) nx = 0;                           /* Corrotto, Sovraesposto: arriva o riparte */
      else if(v.im) nx = 1;                                       /* immune alla lieve: dritto alla grave */
      else if(v.im2) nx = 0;                                      /* immune alla grave: la lieve riparte e basta */
      else nx = Math.min(1, i + 1);                               /* niente → lieve → grave (la grave riparte) */
      var st = { id: fa.forme[nx].id, t: fa.forme[nx].t };
      if(fa.forme.length === 1 && v.im) st.mz = 1;                /* Benedetto/Marchiato +3: stato dimezzato */
      if(pos >= 0) a[pos] = st; else a.push(st);
      suono(nx > 0 ? "crack" : "charge");
      var el = document.querySelector('#gr-stcard .gr-tile[data-f="' + f + '"]');
      if(el){ el.classList.remove("burst"); void el.offsetWidth; el.classList.add("burst"); }
    } else suono("tick");
    scriviStati(a, tk);
  }
  /* a terra (0 PV): tutti gli stati e i token spariscono subito (js/atterrato.js) */
  window.grAzzeraStati = function(){ try { scriviStati([], {}); } catch(e){} };
  window.grScontroAcceso = function(){ return !!(doc && doc.ini && doc.ini.on); };
  function immune(f, on, k){
    var tk = leggiTok(), v = tk[f] || { n: 0, im: 0, im2: 0 }; v[k === 2 ? "im2" : "im"] = on ? 1 : 0; tk[f] = v;
    var a = leggiStati();
    if(FAMI[f].forme.length === 1 && k !== 2) a.forEach(function(x){ if(FORMA[x.id].fa.f === f){ if(on) x.mz = 1; else delete x.mz; } });
    scriviStati(a, tk);
  }
  /* Agarus, Fenroar e Alpheion danno Avvelenato senza passare da Drenato */
  function diretto(f){
    var a = leggiStati(), fa = FAMI[f], st = { id: fa.forme[fa.forme.length - 1].id, t: fa.forme[fa.forme.length - 1].t }, pos = -1;
    a.forEach(function(x, j){ if(FORMA[x.id].fa.f === f) pos = j; });
    if(pos >= 0) a[pos] = st; else a.push(st);
    suono("crack"); scriviStati(a);
  }
  function tile(fa){
    var d = document.createElement("div");
    d.className = "gr-tile"; d.setAttribute("role", "button"); d.tabIndex = 0;
    d.setAttribute("data-f", fa.f); d.style.setProperty("--c", fa.c);
    d.innerHTML = '<span class="gr-tring" aria-hidden="true"></span><span class="gr-ti" aria-hidden="true">' + fa.i + '</span><span class="gr-tn"></span><span class="gr-tfx"></span>'
      + '<span class="gr-tt"><button type="button" data-a="-1" aria-label="Un round in meno">−</button><b></b><button type="button" data-a="1" aria-label="Un round in più">+</button></span>';
    if(AE.indexOf(fa) >= 0){
      d.innerHTML += '<span class="gr-tk"><span class="gr-tkl">Token</span><button type="button" data-k="-1" aria-label="Un token ' + fa.n + ' in meno">−</button><b class="gr-tkn"></b>'
        + '<button type="button" data-k="1" aria-label="Un token ' + fa.n + ': un colpo">+1</button><button type="button" data-k="2" title="Behemoth aethercaricato" aria-label="Due token ' + fa.n + ': colpo di un Behemoth aethercaricato">+2 ⚡</button></span>'
        + (fa.forme.length > 1
            ? '<label class="gr-tkim"><input type="checkbox" data-im="1"> immune a ' + fa.forme[0].n + ' (cella)</label><label class="gr-tkim"><input type="checkbox" data-im="2"> immune a ' + fa.forme[1].n + ' (cella)</label>'
            : '<label class="gr-tkim"><input type="checkbox" data-im="1"> ' + fa.forme[0].n + ' dimezzato (cella)</label><label class="gr-tkim"><input type="checkbox" data-im="2"> immune a ' + fa.forme[0].n + ' (cella)</label>')
        + (fa.f === "terra" ? '<button type="button" class="gr-tkdir" data-dir="1" title="Agarus, Fenroar e Alpheion">☠ Avvelenato diretto</button>' : '');
    }
    d.addEventListener("change", function(e){ var c = e.target.closest("input[data-im]"); if(c){ e.stopPropagation(); immune(fa.f, c.checked, +c.getAttribute("data-im")); } });
    d.addEventListener("click", function(e){
      if(e.target.closest(".gr-tkim")){ e.stopPropagation(); return; }
      var bk = e.target.closest("button[data-k]");
      if(bk){ e.stopPropagation(); token(fa.f, parseInt(bk.getAttribute("data-k"), 10)); return; }
      if(e.target.closest("button[data-dir]")){ e.stopPropagation(); diretto(fa.f); return; }
      var btn = e.target.closest("button[data-a]");
      if(btn){ e.stopPropagation(); turni(fa.f, parseInt(btn.getAttribute("data-a"), 10)); return; }
      ciclo(fa.f);
    });
    d.addEventListener("keydown", function(e){ if((e.key === "Enter" || e.key === " ") && e.target === d){ e.preventDefault(); ciclo(fa.f); } });
    return d;
  }
  function ciclo(f){
    var a = leggiStati(), fa = FAMI[f], i = -1, pos = -1;
    a.forEach(function(x, j){ if(FORMA[x.id].fa.f === f){ pos = j; i = fa.forme.indexOf(FORMA[x.id].fo); } });
    var nx = i + 1;
    if(nx >= fa.forme.length){ a.splice(pos, 1); suono("off"); }
    else {
      var v = { id: fa.forme[nx].id, t: fa.forme[nx].t };
      if(fa.forme.length === 1 && (leggiTok()[f] || {}).im) v.mz = 1;
      if(pos >= 0) a[pos] = v; else a.push(v);
      suono(nx > 0 ? "crack" : "charge");
      var el = document.querySelector('#gr-stcard .gr-tile[data-f="' + f + '"]');
      if(el){ el.classList.remove("burst"); void el.offsetWidth; el.classList.add("burst"); }
    }
    scriviStati(a);
  }
  function turni(f, d){
    var a = leggiStati();
    for(var j = 0; j < a.length; j++){
      if(FORMA[a[j].id].fa.f !== f) continue;
      a[j].t = Math.max(0, Math.min(99, (a[j].t || 0) + d));
      if(a[j].t === 0){ a.splice(j, 1); suono("off"); } else suono("tick");
      break;
    }
    scriviStati(a);
  }
  window.grPulisci = function(){
    if(!leggiStati().length && !Object.keys(leggiTok()).length) return;
    var fai = function(){ suono("mend"); scriviStati([], {}); };
    if(typeof tcjConferma === "function") tcjConferma({ titolo: "Togliere tutti gli stati?", testo: "Spariranno dalla scheda e dal quadro del gruppo.", si: "Sì, togli tutti" }).then(function(ok){ if(ok) fai(); });
    else fai();
  };
  window.grPv = function(d){
    var p = $("sc-pv"), m = $("sc-pvmax"); if(!p) return;
    var v = pvDi(p.value, m ? m.value : ""), cur = v.pv === null ? (v.max || 0) : v.pv;
    var nv = Math.max(0, cur + d); if(v.max) nv = Math.min(v.max, nv);
    if(m && !m.value && v.max) m.value = v.max;
    p.value = nv; tocca(p);
    suono(d < 0 ? "crack" : "mend");
    var c = p.closest(".sc-card"); if(c){ var cls = d < 0 ? "colpo" : "cura"; c.classList.remove("colpo", "cura"); void c.offsetWidth; c.classList.add(cls); }
  };
  /* danno o cura a piacere: un solo cambio di PV (e un solo invio al Gruppo) invece di tanti tocchi su −1/+1 */
  window.grPvX = function(seg){
    var q = $("gr-pvq"); if(!q) return;
    var n = parseInt(String(q.value).replace(/[^0-9]/g, ""), 10);
    if(!n){ q.focus(); q.classList.remove("gr-pvq-no"); void q.offsetWidth; q.classList.add("gr-pvq-no"); return; }
    q.value = ""; q.classList.remove("gr-pvq-no");
    grPv(seg < 0 ? -n : n);
  };
  function rendiTiles(){
    var ae = $("gr-ae"), di = $("gr-di"); if(!ae || !di) return;
    if(!ae.children.length){ AE.forEach(function(fa){ ae.appendChild(tile(fa)); }); DI.forEach(function(fa){ di.appendChild(tile(fa)); }); }
    var a = leggiStati(), per = {}, tk = leggiTok();
    a.forEach(function(x){ per[FORMA[x.id].fa.f] = x; });
    AE.forEach(function(fa){
      var el = document.querySelector('#gr-stcard .gr-tile[data-f="' + fa.f + '"]'); if(!el) return;
      var v = tk[fa.f] || { n: 0, im: 0 }, b = el.querySelector(".gr-tkn"); if(b) b.textContent = v.n + "/" + soglia(fa.f, tk);
      el.classList.toggle("tk", v.n > 0);
      el.querySelectorAll("input[data-im]").forEach(function(c){ c.checked = c.getAttribute("data-im") === "2" ? !!v.im2 : !!v.im; });
    });
    FAM.forEach(function(fa){
      var el = document.querySelector('#gr-stcard .gr-tile[data-f="' + fa.f + '"]'); if(!el) return;
      var x = per[fa.f], F = x ? FORMA[x.id] : null;
      el.classList.toggle("on", !!x); el.classList.toggle("grave", !!(F && F.grave));
      el.setAttribute("aria-pressed", x ? "true" : "false");
      el.querySelector(".gr-tn").textContent = F ? F.fo.n : fa.n;
      el.querySelector(".gr-tfx").textContent = F ? (x.mz ? F.fo.fx.replace(/−(\d+) PV/, function(m, n){ return "−" + Math.ceil(n / 2) + " PV"; }) + " (dimezzato)" : F.fo.fx) : (fa.forme.length > 1 ? fa.forme.map(function(fo){ return fo.n; }).join(" → ") : fa.forme[0].fx);
      el.querySelector(".gr-tt b").textContent = x ? x.t + " round" : "";
      el.setAttribute("aria-label", (F ? F.fo.n + " attivo, " + x.t + " round. Tocca per " + (F.grave || fa.forme.length === 1 ? "toglierlo" : "passare alla forma grave") : fa.n + ": tocca per attivare " + fa.forme[0].n));
    });
  }
  function rendiPv(){
    var p = $("sc-pv"), m = $("sc-pvmax"), b = $("sc-pvbar"); if(!p || !b) return;
    if(m && !m.value && /\//.test(p.value)){ var v0 = pvDi(p.value, ""); if(v0.max){ m.value = v0.max; p.value = v0.pv === null ? "" : v0.pv; } }
    var v = pvDi(p.value, m ? m.value : "");
    b._pct = barra(b, v.pv, v.max, b._pct);
    var c = p.closest(".sc-card"); if(c) c.classList.toggle("ko", v.pv !== null && v.pv <= 0);
  }
  function rendiScheda(){
    rendiPv(); rendiTiles(); rendiFatto();
    var s = shareStato;
    if(!s || s === "notoken" || s === "ok") s = !tokScrittura(scCur) ? "notoken" : (accesso === "noaccesso" ? "noaccesso" : (s === "ok" ? "ok" : null));
    condivisione(s);
  }

  /* modifica in corso nella scheda → il quadro si aggiorna subito, l'invio parte dopo il salvataggio */
  var ritLoc = null;
  document.addEventListener("input", function(e){
    var id = e.target && e.target.id;
    if(id !== "sc-pv" && id !== "sc-pvmax" && id !== "sc-stati") return;
    if(id !== "sc-stati") rendiPv();
    try { if(!paIsOpen(scCur)) return; } catch(err){ return; }
    var r = daDom(); r.t = new Date().toISOString(); locali[scCur] = r;
    clearTimeout(ritLoc); ritLoc = setTimeout(rendiBoard, 60);
  });

  /* ---------- aggancio a scheda (costruzione e salvataggio) ---------- */
  if(typeof scBuild === "function"){
    var _build = scBuild;
    scBuild = function(){
      var out = _build.apply(this, arguments);
      try { base[scCur] = firma(daScheda(scCur)); delete locali[scCur]; rendiScheda(); rendiBoard(); } catch(e){ console.error(e); }
      return out;
    };
  }
  if(typeof scSave === "function"){
    var _save = scSave;
    scSave = function(){
      var k = scCur, out = _save.apply(this, arguments);
      try {
        var f = firma(daScheda(k));
        if(f && f !== base[k]){ base[k] = f; accoda(k); }
      } catch(e){ console.error(e); }
      return out;
    };
  }

  /* =================== Cassa di squadra (in stato.json, campo «cassa») ===================
     cassa = { val: [{ n: "Corone di Ramsgate", q: 120 }, …], mov: [ultimi 10 movimenti, il più recente per primo] }
     - Il totale del gruppo non si scrive mai: è la somma delle valute.
     - Ogni movimento (togli, aggiungi, nuova valuta, valuta eliminata) passa da modifica(): rilegge stato.json, applica,
       salva; se nel frattempo qualcun altro ha salvato, riprova sui dati nuovi (così due spese insieme non si cancellano).
     - Gli altri dispositivi vedono il movimento alla lettura successiva (pochi secondi) con un avviso «chi e quanto».
     - Le monete scritte prima nelle schede: le porta nella cassa il dispositivo di Athena da solo (se la cassa non è mai
       stata creata), oppure il Master con «🔍 Controlla le schede» (legge le schede online dei tre Slayer). */
  function CORTO(k){ var c = SC_CHARS.find(function(x){ return x.k === k; }); return (c && c.n) || NOME[k].split(" ")[0]; }
  var GC_ORO = "Monete d'oro", GC_FONTE = "athena";
  var gcVisti = null, gcMiei = {}, gcPrima = null, gcOccupato = false;
  function intero(v){ var s = String(v == null ? "" : v).replace(/[^0-9]/g, ""); return s ? Math.min(9999999, parseInt(s, 10)) : 0; }
  function fmt(n){ return String(n || 0).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  function cassaDi(d){ var c = d && d.cassa; return c && Array.isArray(c.val) ? c : null; }
  function totaleDi(c){ return c ? c.val.reduce(function(a, v){ return a + (v.q || 0); }, 0) : 0; }
  function trova(c, n){ var m = String(n || "").trim().toLowerCase(); for(var i = 0; i < c.val.length; i++) if(String(c.val[i].n).toLowerCase() === m) return c.val[i]; return null; }
  function rid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  /* chi sta facendo il movimento su questo dispositivo, e con quale token */
  function autore(){
    var k = null;
    try { if(typeof scCur !== "undefined" && paIsOpen(scCur)) k = scCur; } catch(e){}
    if(k && tokPg(k)) return { chi: CORTO(k), tok: tokPg(k) };
    if(tokMaster()) return { chi: "Il Master", tok: tokMaster() };
    if(k && tokScrittura(k)) return { chi: CORTO(k), tok: tokScrittura(k) };
    return { chi: null, tok: "" };
  }
  function testoMov(m, html){
    var b = html ? function(x){ return "<b>" + esc(x) + "</b>"; } : function(x){ return x; };
    var chi = b(m.chi || "Qualcuno");
    if(m.k === "n") return chi + " ha creato la valuta " + b(m.v) + (m.d ? " con " + fmt(m.d) + " monete" : "");
    if(m.k === "x") return chi + " ha eliminato la valuta " + b(m.v);
    if(m.k === "i") return chi + " ha portato nella cassa le monete della scheda di " + esc(m.da || "Athena") + " (" + fmt(m.d) + " monete)";
    return chi + (m.d < 0 ? " ha tolto " : " ha aggiunto ") + b(fmt(Math.abs(m.d))) + " " + (html ? esc(m.v) : m.v);
  }
  function gcErr(msg){ avvisa(msg, true); }
  function operazione(fn, aut){
    var a = aut || autore();
    if(!a.tok){ gcErr("Per muovere le monete collega il salvataggio online nella tua Area dello Slayer."); return Promise.resolve(false); }
    if(gcOccupato) return Promise.resolve(false);
    gcOccupato = true; rendiCassa();
    var errore = null, mio = null;
    return modifica(a.tok, function(d){
      var c = cassaDi(d) || (d.cassa = { val: [], mov: [] });
      if(!Array.isArray(c.mov)) c.mov = [];
      var r = fn(c);
      if(!r || r.err){ errore = r && r.err; return false; }
      mio = Object.assign({ id: rid(), t: new Date().toISOString(), chi: a.chi }, r);
      gcMiei[mio.id] = 1;
      c.mov.unshift(mio); c.mov = c.mov.slice(0, 10);
      return "Cassa · " + testoMov(mio, false);
    }).then(function(){
      gcOccupato = false;
      if(errore){ gcErr(errore); rendiCassa(); return false; }
      if(mio){ suono("coin"); avvisa("✓ " + testoMov(mio, true).replace(/^<b>[^<]*<\/b> ha /, "Hai ")); }
      rendiCassa(); return true;
    }).catch(function(e){ gcOccupato = false; rendiCassa(); gcErr("Non salvato: " + errMsg(e) + ". Riprova."); return false; });
  }
  function scosso(el){ if(!el) return; el.classList.remove("gc-no"); void el.offsetWidth; el.classList.add("gc-no"); el.focus(); }
  window.gcMuovi = function(seg){
    var q = $("gc-q"), sel = $("gc-sel"); if(!q || !sel) return;
    var n = intero(q.value), v = sel.value;
    if(!v){ scosso($("gc-nuova")); avvisa("Prima crea una valuta con «+ Nuova valuta»."); return; }
    if(!n){ scosso(q); return; }
    operazione(function(c){
      var x = trova(c, v); if(!x) return { err: "La valuta «" + v + "» non c'è più nella cassa." };
      if(seg < 0 && n > (x.q || 0)) return { err: "Nella cassa ci sono solo " + fmt(x.q || 0) + " " + x.n + "." };
      x.q = (x.q || 0) + (seg < 0 ? -n : n);
      return { k: "m", v: x.n, d: seg < 0 ? -n : n };
    }).then(function(ok){ if(ok) q.value = ""; });
  };
  window.gcNuova = function(){
    var nn = $("gc-nn"), nq = $("gc-nq"); if(!nn) return;
    var nome = String(nn.value || "").replace(/\s+/g, " ").trim(), q = intero(nq && nq.value);
    if(!nome){ scosso(nn); return; }
    operazione(function(c){
      if(trova(c, nome)) return { err: "La valuta «" + nome + "» c'è già." };
      c.val.push({ n: nome, q: q });
      return { k: "n", v: nome, d: q };
    }).then(function(ok){ if(ok){ nn.value = ""; if(nq) nq.value = ""; var det = $("gc-nuova"); if(det) det.open = false; var s = $("gc-sel"); if(s) s.value = nome; } });
  };
  window.gcElimina = function(nome){
    var vai = function(){ operazione(function(c){
      var x = trova(c, nome); if(!x) return false;
      if(x.q) return { err: "Si può eliminare solo una valuta a zero (ora ne ha " + fmt(x.q) + ")." };
      c.val.splice(c.val.indexOf(x), 1);
      return { k: "x", v: x.n, d: 0 };
    }); };
    if(typeof tcjConferma === "function") tcjConferma({ titolo: "Eliminare la valuta?", testo: "«" + esc(nome) + "» sparirà dalla cassa di squadra, per tutti.", si: "Sì, elimina", attesa: 0 }).then(function(ok){ if(ok) vai(); });
    else vai();
  };

  /* valute scritte in una scheda → righe della cassa (stessi nomi sommati; senza nome = «Monete d'oro») */
  function valuteDaScheda(sc){
    var out = [], somma = {};
    (Array.isArray(sc && sc.coins) ? sc.coins : []).forEach(function(r){
      var q = intero(r && r.a), n = String((r && r.c) || "").replace(/\s+/g, " ").trim() || GC_ORO;
      if(!q && !(r && String(r.c || "").trim())) return;
      var k = n.toLowerCase(); if(somma[k]) somma[k].q += q; else { somma[k] = { n: n, q: q }; out.push(somma[k]); }
    });
    if(!out.length && intero(sc && sc.coin_team)) out.push({ n: GC_ORO, q: intero(sc.coin_team) });
    return out;
  }
  function importa(val, daChi, aut){
    var tot = val.reduce(function(a, v){ return a + v.q; }, 0);
    return operazione(function(c){
      if(c.val.length || c.mov.length) return false;          /* la cassa nel frattempo è già stata creata: non sovrascrivo */
      c.val = val.map(function(v){ return { n: v.n, q: v.q }; });
      return { k: "i", v: "", d: tot, da: daChi };
    }, aut);
  }
  /* dispositivo di Athena: se la cassa non è mai stata creata, ci porta da solo le monete della sua scheda */
  var autoFatto = false;
  function autoImport(){
    if(autoFatto || accesso !== "ok" || doc.cassa || !tokPg(GC_FONTE)) return;
    var val = valuteDaScheda(scheda(GC_FONTE)); if(!val.length) return;
    autoFatto = true;
    var nm = CORTO(GC_FONTE);
    importa(val, nm, { chi: nm, tok: tokPg(GC_FONTE) });
  }
  /* Master: legge le schede online dei tre Slayer (diretta.json, se no dati.json) e mostra le monete di ciascuno */
  function schedaOnline(k){
    var tok = tokMaster(), repo = OWNER + "/tcj-" + k;
    function leggiF(f){
      return fetch(API + repo + "/contents/" + f + "?_=" + rid(), { headers: { "Authorization": "Bearer " + tok, "Accept": "application/vnd.github.raw+json", "X-GitHub-Api-Version": "2022-11-28" }, cache: "no-store" })
        .then(function(r){ return r.ok ? r.text().then(function(t){ try { return JSON.parse(t); } catch(e){ return null; } }) : null; }).catch(function(){ return null; });
    }
    return leggiF("diretta.json").then(function(dj){
      if(dj && dj.sc) return { sc: dj.sc, da: "scheda in diretta" };
      return leggiF("dati.json").then(function(p){
        var s = p && p.data && (p.data["tcj-sc4-" + k] || (k === CH[0] ? p.data["tcj-sc4"] : null));
        try { return s ? { sc: JSON.parse(s), da: "salvataggio online" } : null; } catch(e){ return null; }
      });
    });
  }
  window.gcControlla = function(){
    var box = $("gc-imp"); if(!box || !tokMaster()) return;
    box.innerHTML = "<p>Leggo le schede online dei tre Slayer…</p>";
    Promise.all(CH.map(schedaOnline)).then(function(ris){
      var h = "<ul>", fonte = null;
      CH.forEach(function(k, i){
        var r = ris[i], nm = esc(CORTO(k));
        if(!r){ h += "<li><b>" + nm + "</b>: scheda online non trovata</li>"; return; }
        var val = valuteDaScheda(r.sc), tot = val.reduce(function(a, v){ return a + v.q; }, 0), ft = intero(r.sc.coin_team);
        h += "<li><b>" + nm + "</b> <small>(" + r.da + ")</small>: " + (val.length ? val.map(function(v){ return fmt(v.q) + " " + esc(v.n); }).join(" · ") + " — <b>" + fmt(tot) + "</b> monete" : "nessuna valuta")
          + (ft && ft !== tot ? " <small>· nel campo «Monete di Squadra · Totale» c'era scritto " + fmt(ft) + "</small>" : "") + "</li>";
        if(k === GC_FONTE && val.length) fonte = val;
      });
      h += "</ul>";
      if(fonte){ h += '<button type="button" class="gc-b gc-agg" id="gc-imp-b">Porta nella cassa le monete di ' + esc(CORTO(GC_FONTE)) + "</button>"; }
      else h += "<p>Nella scheda online di " + esc(CORTO(GC_FONTE)) + " non ci sono monete: create le valute a mano con «+ Nuova valuta».</p>";
      box.innerHTML = h;
      var b = $("gc-imp-b"); if(b) b.onclick = function(){ b.disabled = true; importa(fonte, CORTO(GC_FONTE)).then(function(ok){ if(!ok) b.disabled = false; }); };
    });
  };

  /* movimenti arrivati da altri dispositivi → avviso a tutti */
  function controllaCassa(){
    var c = cassaDi(doc), mov = c && Array.isArray(c.mov) ? c.mov : [];
    if(gcVisti === null){ gcVisti = {}; mov.forEach(function(m){ gcVisti[m.id] = 1; }); return; }
    var nuovi = mov.filter(function(m){ return m && m.id && !gcVisti[m.id]; }).reverse();
    nuovi.forEach(function(m){ gcVisti[m.id] = 1; });
    nuovi = nuovi.filter(function(m){ return !gcMiei[m.id]; });
    if(!nuovi.length) return;
    suono("coin");
    avvisa("💰 " + nuovi.slice(-3).map(function(m){ return testoMov(m, true); }).join("<br>💰 "));
  }
  function rendiCassa(){
    var box = $("gc-cassa"); if(!box) return;
    var c = cassaDi(doc), val = c ? c.val : [], tot = totaleDi(c), a = autore();
    var tEl = $("gc-tot"), nuovoT = c ? fmt(tot) : "—";
    if(tEl.textContent !== nuovoT){ if(gcPrima !== null && c){ tEl.classList.remove("su", "giu"); void tEl.offsetWidth; tEl.classList.add(tot < gcPrima.tot ? "giu" : "su"); } tEl.textContent = nuovoT; }
    var prima = gcPrima ? gcPrima.q : {};
    var vl = $("gc-val"), hv = val.length ? val.map(function(v){
      var k = String(v.n).toLowerCase(), cam = prima[k] !== undefined && prima[k] !== v.q ? (v.q < prima[k] ? " giu" : " su") : "";
      return '<div class="gc-v' + cam + '"><button type="button" class="gc-vb" data-n="' + esc(v.n) + '" title="Scegli questa valuta"><span class="gc-vn">' + esc(v.n) + '</span><b>' + fmt(v.q) + '</b></button>'
        + (v.q ? "" : '<button type="button" class="gc-vx" data-x="' + esc(v.n) + '" title="Elimina la valuta" aria-label="Elimina ' + esc(v.n) + '">×</button>') + "</div>";
    }).join("") : '<p class="gc-vuota">' + (c ? "Nessuna valuta: creane una con «+ Nuova valuta»." : accesso === "ok" ? "La cassa non è ancora stata creata." : "La cassa compare appena il quadro è collegato.") + "</p>";
    if(vl._h !== hv){ vl._h = hv; vl.innerHTML = hv; }
    var q = {}; val.forEach(function(v){ q[String(v.n).toLowerCase()] = v.q; }); gcPrima = { tot: tot, q: q };
    var sel = $("gc-sel"), scelto = sel.value, ho = val.length ? val.map(function(v){ return '<option value="' + esc(v.n) + '">' + esc(v.n) + "</option>"; }).join("") : '<option value="">— nessuna valuta —</option>';
    if(sel._h !== ho){ sel._h = ho; sel.innerHTML = ho; if(scelto && trova({ val: val }, scelto)) sel.value = trova({ val: val }, scelto).n; }
    var puo = !!a.tok && accesso === "ok";
    box.classList.toggle("gc-off", !puo); box.classList.toggle("gc-lavora", gcOccupato);
    [].forEach.call(box.querySelectorAll(".gc-mov button,.gc-nuova button,.gc-vx"), function(b){ b.disabled = !puo || gcOccupato; });
    var msg = $("gc-msg");
    msg.hidden = !!a.tok;
    msg.textContent = "Per togliere o aggiungere monete collega il salvataggio online nella tua Area dello Slayer.";
    var imp = $("gc-imp"), mostra = accesso === "ok" && !doc.cassa && sonoMaster();
    if(imp){ if(mostra && imp.hidden){ imp.hidden = false; imp.innerHTML = "<p>Le monete sono ancora scritte nelle schede degli Slayer.</p><button type=\"button\" class=\"gc-b\" onclick=\"gcControlla()\">🔍 Controlla le schede</button>"; } else if(!mostra && !imp.hidden && doc.cassa){ imp.hidden = true; imp.innerHTML = ""; } }
    var mov = c && Array.isArray(c.mov) ? c.mov : [], sto = $("gc-sto");
    var hs = mov.length ? mov.map(function(m){
      var cl = m.k === "m" ? (m.d < 0 ? "giu" : "su") : "info";
      return '<li class="' + cl + '"><span class="gc-q2">' + (m.k === "m" ? (m.d < 0 ? "−" : "+") + fmt(Math.abs(m.d)) : m.k === "i" ? "+" + fmt(m.d) : m.k === "n" ? "✦" : "×") + "</span><span class=\"gc-tx\">" + testoMov(m, true) + '</span><time>' + esc(fa(m.t)) + "</time></li>";
    }).join("") : '<li class="gc-nessuno">Ancora nessun movimento.</li>';
    if(sto._h !== hs){ sto._h = hs; sto.innerHTML = hs; }
  }
  document.addEventListener("click", function(e){
    var t = e.target; if(!t || !t.closest) return;
    var v = t.closest("#gc-val .gc-vb"); if(v){ var s = $("gc-sel"); if(s){ s.value = v.getAttribute("data-n"); } var q = $("gc-q"); if(q) q.focus(); return; }
    var x = t.closest("#gc-val .gc-vx"); if(x && !x.disabled) gcElimina(x.getAttribute("data-x"));
  });

  /* ---------- avvio ---------- */
  CH.forEach(function(k){ base[k] = firma(daScheda(k)); });
  function avvia(){
    if(SOLO){ rendiBoard(); if(tokLettura()) leggi().then(prossimo); return; }
    rendiScheda(); rendiBoard();
    var sez = [$("gruppo"), $("scheda")].filter(Boolean);
    if("IntersectionObserver" in window && sez.length){
      var vis = {};
      var io = new IntersectionObserver(function(en){
        en.forEach(function(x){ vis[x.target.id] = x.isIntersecting; });
        var prima = inVista; inVista = Object.keys(vis).some(function(k){ return vis[k]; });
        if(inVista && !prima && Date.now() - ultimoOk > 5000) leggi().then(prossimo); else if(inVista !== prima) prossimo();
      }, { rootMargin: "200px 0px" });
      sez.forEach(function(s){ io.observe(s); });
    }
    leggi().then(prossimo);
  }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", avvia); else avvia();
})();
