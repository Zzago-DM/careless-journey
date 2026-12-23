/* Messaggi privati, chat di gruppo e lingue degli Slayer — la parte che gira su tutti i dispositivi.
   (Il file si chiama ancora «sessioni» perché lo richiamano anche gli altri siti. L'inizio e la fine della sessione sono stati
   tolti il 16/12/2026 e il Diario di bordo il 23/12/2026.) Il capitolo della Zona Master è in js/master-sessioni.js.

   DOVE STANNO I DATI
   - Messaggi privati: nel repository privato di ogni personaggio (es. Zzago-DM/tcj-athena), file messaggi.json:
       { m: [{ id, da: "master" | <personaggio>, t, x: testo, img: immagine (data URL), mostra: true/false }] }
     Lo aprono solo il token di quel giocatore e quello del Master: gli altri giocatori non possono leggerlo.
   - Chat di gruppo (tutti i giocatori e il Master): repository Zzago-DM/gruppo, file chat-gruppo.json, stesso formato.
   - Messaggi eliminati: quando un giocatore elimina un suo messaggio resta nel file con del: { da, t } e sparisce per
     tutti tranne che per il Master, che lo vede in trasparenza e con «OK» lo toglie davvero (o li toglie tutti insieme
     con «Togli gli eliminati»). Quello che elimina il Master sparisce subito, per tutti. «Svuota chat» (solo il Master)
     cancella l'intera conversazione.
     Quello che si è già letto lo ricorda il dispositivo (localStorage), così leggere non costa nessuna scrittura.

   COSA SUCCEDE SUI DISPOSITIVI
   - Messaggi: la linguetta ✉ sul lato destro apre i messaggi: «Con il Master» (privata) e «Di gruppo» (per il Master:
     una conversazione per Slayer più quella di gruppo). «☑ Seleziona» permette di scegliere i messaggi da eliminare:
     i giocatori solo i propri, il Master tutti.
     Un'immagine del Master, o un messaggio con «Mostra a schermo», compare anche in grande sullo schermo del giocatore.
   - «🗝 Traduttore» (barra in alto, menu ⚔ Slayer, Area dello Slayer) e «📜 Scheda completa» (Area dello Slayer): i pulsanti
     ci sono subito; le lingue e il traduttore si scaricano solo quando si tocca il pulsante. */
(function(){
  "use strict";
  if(typeof SC_CHARS === "undefined") return;
  var OWNER = "Zzago-DM", API = "https://api.github.com/repos/", GRUPPO = OWNER + "/gruppo", MSGF = "messaggi.json";
  var CH = SC_CHARS.map(function(c){ return c.k; });
  var NOME = {}, EMO = {}; SC_CHARS.forEach(function(c){ NOME[c.k] = (typeof PA_FULL !== "undefined" && PA_FULL[c.k]) || c.n; EMO[c.k] = c.e; });
  var CORTO = {}; SC_CHARS.forEach(function(c){ CORTO[c.k] = c.n; });
  var ORE3 = 3 * 3600 * 1000;

  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function leggiJ(key){ try { return JSON.parse(localStorage.getItem(key) || "null") || {}; } catch(e){ return {}; } }
  function salvaJ(key, v){ try { localStorage.setItem(key, JSON.stringify(v)); } catch(e){} }
  function suono(n){ try { if(typeof sfxPlay === "function") sfxPlay(n); } catch(e){} }
  function int(v){ var n = parseInt(v, 10); return isNaN(n) ? 0 : n; }
  function oraIt(t){ try { return new Date(t).toLocaleTimeString("it-IT", { hour: "2-digit", minute: "2-digit" }); } catch(e){ return ""; } }
  function master(){ try { return typeof paMaster === "function" && paMaster(); } catch(e){ return false; } }

  /* ---------- token (come js/stiva.js e js/gruppo.js) ---------- */
  function tokMaster(){ return leggiJ("tcjgh_master").token || ""; }
  function tokPg(k){ var s = leggiJ("tcjgh_" + k); return (s.token && s.repo) ? s.token : ""; }
  function tokLettura(){ var m = tokMaster(); if(m) return m; for(var i = 0; i < CH.length; i++){ var t = tokPg(CH[i]); if(t) return t; } return ""; }
  /* chi scrive i messaggi da questo dispositivo: il Master (Zona Master aperta) o il giocatore con l'area aperta */
  function io(){
    if(master() && tokMaster()) return "master";
    var k = typeof scCur !== "undefined" ? scCur : "";
    if(k && typeof paIsOpen === "function" && paIsOpen(k) && tokPg(k)) return k;
    return "";
  }
  function tokPer(k){ var me = io(); return me === "master" ? tokMaster() : tokPg(k === "gruppo" ? me : k); }

  /* ---------- GitHub ---------- */
  function b64e(str){ var by = new TextEncoder().encode(str), bin = ""; for(var i = 0; i < by.length; i += 0x8000) bin += String.fromCharCode.apply(null, by.subarray(i, i + 0x8000)); return btoa(bin); }
  function b64d(b){ var bin = atob(String(b).replace(/\s/g, "")), by = new Uint8Array(bin.length); for(var i = 0; i < bin.length; i++) by[i] = bin.charCodeAt(i); return new TextDecoder().decode(by); }
  function gh(tok, metodo, repo, perc, corpo, extra){
    var h = { "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" };
    if(tok) h.Authorization = "Bearer " + tok;
    if(corpo) h["Content-Type"] = "application/json";
    if(extra) Object.keys(extra).forEach(function(x){ h[x] = extra[x]; });
    if(metodo === "GET") perc += (perc.indexOf("?") < 0 ? "?" : "&") + "_=" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    return fetch(API + repo + perc, { method: metodo, headers: h, body: corpo ? JSON.stringify(corpo) : undefined, cache: "no-store" });
  }
  function aspetta(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  /* legge un file JSON; con etag risponde { uguale: true } se non è cambiato */
  function leggiFile(tok, repo, file, etag){
    var ex = { "Accept": "application/vnd.github.raw+json" }; if(etag) ex["If-None-Match"] = etag;
    return gh(tok, "GET", repo, "/contents/" + file, null, ex).then(function(r){
      if(r.status === 304) return { uguale: true, etag: etag };
      if(r.status === 404) return { vuoto: true, j: null, etag: null };
      if(!r.ok) throw r;
      var et = r.headers.get("ETag");
      return r.text().then(function(t){ var j = null; try { j = JSON.parse(t); } catch(e){} return { j: j, etag: et }; });
    });
  }
  /* legge, cambia con fn(d) e salva; fn restituisce false per non salvare */
  function modificaFile(tok, repo, file, fn, msg, tent){
    tent = tent || 0;
    return gh(tok, "GET", repo, "/contents/" + file).then(function(r){
      if(r.status === 404) return { d: {}, sha: null };
      if(!r.ok) throw r;
      return r.json().then(function(j){
        var c = j.content ? Promise.resolve(j.content) : gh(tok, "GET", repo, "/git/blobs/" + j.sha).then(function(x){ return x.json(); }).then(function(b){ return b.content; });
        return c.then(function(b){ var d = {}; try { d = JSON.parse(b64d(b)); } catch(e){} return { d: d, sha: j.sha }; });
      });
    }).then(function(o){
      var d = o.d && typeof o.d === "object" ? o.d : {};
      if(fn(d) === false) return d;
      d.app = "the-careless-journey"; d.agg = new Date().toISOString();
      var corpo = { message: msg, content: b64e(JSON.stringify(d)) }; if(o.sha) corpo.sha = o.sha;
      return gh(tok, "PUT", repo, "/contents/" + file, corpo).then(function(r){
        if((r.status === 409 || r.status === 422) && tent < 5) return aspetta(300 + tent * 450).then(function(){ return modificaFile(tok, repo, file, fn, msg, tent + 1); });
        if(!r.ok) throw r;
        return d;
      });
    });
  }

/* alleggerimento (29/11): se nessuno tocca la pagina da 10 minuti, i ricontrolli rallentano ×3 */
  if(!window.tcjLento){ var _ult = Date.now(); ["pointerdown","keydown","scroll","touchstart"].forEach(function(ev){ window.addEventListener(ev, function(){ var eraFermo = Date.now() - _ult > 600000; _ult = Date.now(); if(eraFermo) window.dispatchEvent(new Event("tcj-sveglia")); }, { passive: true }); });
    window.tcjLento = function(ms){ return Date.now() - _ult > 600000 ? ms * 3 : ms; }; }
  document.addEventListener("visibilitychange", function(){ if(!document.hidden) giroM(); else clearTimeout(tM); });
  window.addEventListener("tcj-sveglia", function(){ giroM(); });

  function paragrafi(t){ return String(t || "").split(/\n{2,}/).map(function(p){ p = p.trim(); return p ? "<p>" + esc(p).replace(/\n/g, "<br>") + "</p>" : ""; }).join(""); }
  /* ---------- lingue degli Slayer (js/lingue.js) ----------
     Un testo con «lingue: true» si vede nella lingua madre di chi lo legge (rune, gallifreyano, Terre Oscure);
     con «lingue: "ignota"» (o un'altra lingua) tutti gli Slayer lo vedono in quella lingua. Il Master vede sempre l'italiano.
     sotto c'è «Traduci», a meno che il Master non l'abbia bloccato («blocca»: da decifrare).
     Per Asonnes al posto del disegno automatico può esserci un'immagine fatta con il traduttore ufficiale. */
  function mioPg(){ var k = typeof scCur !== "undefined" ? scCur : ""; return (k && !master() && typeof paIsOpen === "function" && paIsOpen(k)) ? k : ""; }
  /* in che lingua lo vede questo Slayer: la sua (lingue: true) o quella scelta dal Master */
  /* le lingue (js/lingue.js) non arrivano più all'apertura del sito: si scaricano la prima volta che servono
     (messaggi, traduttore, Telegram). Fino ad allora un testo in lingua non si mostra mai in italiano. */
  var lgProvate = false;
  function servonoLingue(){ return !window.LINGUE && !lgProvate && typeof window.tcjCarica === "function"; }
  function conLingue(fn){ if(!servonoLingue()) return fn(); return tcjCarica("lingue").then(function(){ lgProvate = true; return fn(); }); }
  function nomeLuogo(l){ var n = window.LINGUE ? LINGUE.nome(l) : ""; return (n.split(" · ")[1] || n); }   /* ai giocatori solo il nome della campagna */
  function chiLingua(lingue, pg){ if(!lingue || !pg || !window.LINGUE) return ""; return LINGUE.di(lingue === true ? pg : lingue); }
  function inLingua(testo, o){
    var pg = o.pg != null ? o.pg : mioPg(), it = paragrafi(testo), l = chiLingua(o.lingue, pg);
    if(o.lingue && pg && pg !== "master" && servonoLingue()){ conLingue(function(){}); return { html: '<p class="lg-attesa">…</p>', lingua: false }; }
    if(!l) return { html: it, lingua: false };
    var h = LINGUE.html(testo, l, { img: l === "gallifreyano" ? o.gf : "" }); if(!h) return { html: it, lingua: false };
    var n = esc(nomeLuogo(l)), bl = !!o.blocca || LINGUE.segreta(l);   /* le lingue extra non si traducono mai */
    /* lingua che lo Slayer conosce: vede la scritta nei suoi simboli e, subito sotto, cosa dice (anche se «Senza Traduci») */
    var sa = pg && pg !== "master" && window.tcjConosce && window.tcjConosce(pg, l);
    if(sa) return { lingua: true, nome: n, blocca: false, conosce: true, html: '<div class="lg-box lg-sa"><div class="lg-or">' + h + '</div><div class="lg-it lg-it-sa">' + it + '</div><p class="lg-nota">✒ ' + n + ' · la conosci</p></div>' };
    return { lingua: true, nome: n, blocca: bl, html: '<div class="lg-box"><div class="lg-or">' + h + '</div><div class="lg-it" hidden>' + it + '</div>'
      + (bl ? '<p class="lg-nota">🔒 ' + n + ' · da decifrare</p>' : '<button type="button" class="lg-trad" data-l="' + n + '">Traduci</button>') + '</div>' };
  }
  function giraLingua(box, b){
    var it = box.querySelector(".lg-it"), or = box.querySelector(".lg-or"), ora = it.hidden;
    it.hidden = !ora; or.hidden = ora;
    if(b) b.textContent = ora ? "Mostra in " + b.getAttribute("data-l") : "Traduci";
    return ora;
  }
  document.addEventListener("click", function(e){ var b = e.target.closest && e.target.closest(".lg-trad"); if(!b) return; var box = b.closest(".lg-box"); if(box) giraLingua(box, b); });
  /* =================== «🗝 Traduttore» e «📜 Scheda completa» ===================
     I pulsanti si creano qui, subito: il traduttore (js/traduttore.js) e le lingue si scaricano solo al primo tocco.
     - nella barra in alto, accanto a «Cerca», quando c'è spazio; sugli schermi più stretti sta nel menu ⚔ Slayer (js/area-giocatori.js);
     - nella barra dell'Area dello Slayer. */
  window.tcjApriTraduttore = function(){ return conLingue(function(){ if(window.tcjTraduttore) window.tcjTraduttore(); }); };
  function pulsanteTrad(cls, id){
    var b = document.createElement("button"); b.type = "button"; b.className = cls; b.id = id; b.textContent = "🗝 Traduttore"; b.title = "Traduttore delle lingue delle isole";
    b.addEventListener("click", function(){ window.tcjApriTraduttore(); });
    return b;
  }
  (function(){
    /* nella barra in alto sta dopo «Cerca»; nel sito della scheda «Cerca» non c'è, quindi prima del menu ⚔ */
    var cerca = document.querySelector("nav .sk-btn"), menu = cerca ? cerca.nextSibling : document.getElementById("sl-dd"); if(menu) menu.parentNode.insertBefore(pulsanteTrad("sk-btn", "trd-nav"), menu);
    var bar = document.querySelector("#scheda .pa-bar"); if(!bar) return;
    var chiudi = document.getElementById("pa-lockbtn");
    if(!window.TCJ_PAGINA_SCHEDA){   /* sul sito della scheda il pulsante per sé stesso non serve */
      var s = document.createElement("a"); s.className = "bk-btn"; s.id = "scheda-btn"; s.textContent = "📜 Scheda completa";
      s.href = "https://zzago-dm.github.io/tcj-schede/"; s.target = "_blank"; s.rel = "noopener noreferrer"; s.title = "Apre la scheda in un sito a parte, più grande e leggero";
      bar.insertBefore(s, chiudi);
    }
    bar.insertBefore(pulsanteTrad("bk-btn", "trd-btn"), chiudi);
  })();
  /* copie del vecchio Diario di bordo rimaste sui dispositivi: non servono più */
  try { ["tcjses_cache", "tcjses_viste"].forEach(function(k){ localStorage.removeItem(k); }); } catch(e){}

  /* =================== Lingue conosciute (27/11) ===================
     Il Master sceglie quali lingue conosce ogni Slayer (Area dello Slayer › 🗝 Traduttore).
     Si salva in Zzago-DM/gruppo › lingue.json: { pg: { athena: ["rune", ...], ... } }.
     Chi conosce una lingua legge i messaggi in quella lingua già in chiaro e la trova nel traduttore. */
  var LGF = "lingue.json", CONOSCE = leggiJ("tcj-lingue-conosciute").pg || {}, lgEtag = null, lgAsc = [];
  function caricaConosciute(){
    var tok = tokLettura(); if(!tok) return Promise.resolve(CONOSCE);
    return leggiFile(tok, GRUPPO, LGF, lgEtag).then(function(r){
      if(r.uguale) return CONOSCE;
      lgEtag = r.etag || null; CONOSCE = (r.j && r.j.pg) || {}; salvaJ("tcj-lingue-conosciute", { pg: CONOSCE });
      lgAsc.forEach(function(f){ try { f(); } catch(e){} }); return CONOSCE;
    }).catch(function(){ return CONOSCE; });
  }
  window.tcjIo = io;
  window.tcjConosce = function(pg, l){ return !!(pg && l && (CONOSCE[pg] || []).indexOf(l) >= 0); };
  window.tcjConosciuteTutte = function(){ return JSON.parse(JSON.stringify(CONOSCE)); };
  window.tcjConosciuteCarica = caricaConosciute;
  window.tcjConosciuteAscolta = function(f){ lgAsc.push(f); };
  window.tcjConosciuteSalva = function(nuove){
    var tok = tokMaster(); if(!tok) return Promise.reject(new Error("Serve la Zona Master aperta"));
    return modificaFile(tok, GRUPPO, LGF, function(d){ d.pg = nuove; }, "Lingue conosciute dagli Slayer").then(function(){
      CONOSCE = JSON.parse(JSON.stringify(nuove)); salvaJ("tcj-lingue-conosciute", { pg: CONOSCE }); lgEtag = null;
      lgAsc.forEach(function(f){ try { f(); } catch(e){} });
    });
  };
  setTimeout(caricaConosciute, 1500); setInterval(function(){ if(!document.hidden) caricaConosciute(); }, 60000);

  /* =================== Messaggi privati Master ↔ Slayer =================== */
  var CONV = {};    /* k -> { m: [...], etag }  (k = personaggio, oppure "gruppo" per la chat di tutti) */
  CH.concat(["gruppo"]).forEach(function(k){ CONV[k] = { m: (leggiJ("tcjmsg_" + k).m || []), etag: null }; });
  function repoDi(k){ return k === "gruppo" ? GRUPPO : OWNER + "/tcj-" + k; }
  function fileDi(k){ return k === "gruppo" ? "chat-gruppo.json" : MSGF; }
  /* i messaggi che vede questo dispositivo: gli eliminati li vede solo il Master */
  function visibili(k, me){ return CONV[k].m.filter(function(x){ return me === "master" || !x.del; }); }
  function letti(){ return leggiJ("tcjmsg_letti"); }
  function segnaLetto(k){ var l = letti(), c = CONV[k].m, ul = c.length ? c[c.length - 1].t : 0; l[io() + ">" + k] = ul; salvaJ("tcjmsg_letti", l); }
  function nonLetti(k){ var me = io(); if(!me) return 0; var da = letti()[me + ">" + k] || 0; return CONV[k].m.filter(function(x){ return x.t > da && !x.del && x.da !== me && (k === "gruppo" || (me === "master" ? x.da === k : x.da === "master")); }).length; }
  function conversazioni(){ var me = io(); return me === "master" ? CH.concat(["gruppo"]) : (me ? [me, "gruppo"] : []); }
  var selez = null;   /* modalità «Seleziona»: { id: true } dei messaggi scelti */
  var panel = null, tab = null, convSel = null, mostrati = leggiJ("tcjmsg_mostrati");
  function leggiConv(k){
    var tok = tokPer(k); if(!tok) return Promise.resolve();
    return leggiFile(tok, repoDi(k), fileDi(k), CONV[k].etag).then(function(r){
      if(r.uguale || r.vuoto) return;
      CONV[k].etag = r.etag; var prima = firma(CONV[k].m);
      CONV[k].m = ((r.j && Array.isArray(r.j.m)) ? r.j.m : []).filter(function(x){ return x && x.id; });
      salvaJ("tcjmsg_" + k, { m: CONV[k].m.slice(-60) });
      if(firma(CONV[k].m) !== prima) cambiato(k);
    }).catch(function(){});
  }
  function firma(m){ return m.map(function(x){ return x.id + (x.del ? "d" : ""); }).join(","); }
  function cambiato(k){
    disegnaTab(); if(panel && convSel === k) disegnaPanel(true);
    /* il Master mostra qualcosa a schermo: lo apro in grande al giocatore */
    var me = io(); if(!me || me === "master") return;
    CONV[k].m.forEach(function(x){
      /* nella chat di gruppo va in grande solo quello che il Master ha segnato «Mostra a schermo» */
      if(x.da !== "master" || x.del || mostrati[x.id] || !(k === "gruppo" ? x.mostra : (x.img || x.mostra))) return;
      mostrati[x.id] = 1; salvaJ("tcjmsg_mostrati", mostrati);
      if(Date.now() - x.t < ORE3) mostraASchermo(x);
    });
  }
  var tM = null;
  function giroM(){
    clearTimeout(tM); if(document.hidden) return;
    var L = conversazioni(); disegnaTab();
    if(!L.length){ tM = setTimeout(giroM, 15000); return; }
    var aperto = !!panel;
    Promise.all(L.map(leggiConv)).then(function(){ tM = setTimeout(giroM, window.tcjLento(aperto ? 5000 : (io() === "master" ? 25000 : 15000))); });
  }
  function disegnaTab(){
    var L = conversazioni();
    if(!L.length){ if(tab){ tab.hidden = true; } if(panel) chiudiPanel(); return; }
    if(!tab){
      tab = document.createElement("button"); tab.type = "button"; tab.id = "msg-tab"; tab.setAttribute("aria-label", "Messaggi privati");
      tab.addEventListener("click", function(){ if(panel) chiudiPanel(); else apriPanel(); });
      document.body.appendChild(tab);
    }
    tab.hidden = false;
    var n = 0; L.forEach(function(k){ n += nonLetti(k); });
    tab.innerHTML = '<span class="msg-tab-i">✉</span><span class="msg-tab-t">Messaggi</span>' + (n ? '<span class="msg-badge">' + n + '</span>' : "");
    tab.classList.toggle("nuovo", n > 0);
    if(panel) [].forEach.call(panel.querySelectorAll(".msg-ch"), function(b){ var k = b.getAttribute("data-k"), x = nonLetti(k); var s = b.querySelector(".msg-chn"); if(s) s.textContent = x ? x : ""; });
  }
  function apriPanel(k){
    if(servonoLingue()){ conLingue(function(){ apriPanel(k); }); return; }
    var L = conversazioni(); if(!L.length) return;
    convSel = k && L.indexOf(k) >= 0 ? k : (convSel && L.indexOf(convSel) >= 0 ? convSel : L[0]); selez = null;
    if(!panel){
      panel = document.createElement("aside"); panel.id = "msg-panel"; panel.setAttribute("aria-label", "Messaggi privati");
      document.body.appendChild(panel);
      panel.addEventListener("click", clicPanel);
      panel.addEventListener("keydown", function(e){ if(e.key === "Escape") chiudiPanel(); if(e.key === "Enter" && !e.shiftKey && e.target.id === "msg-txt"){ e.preventDefault(); invia(); } });
      panel.addEventListener("change", function(e){ if(e.target.id === "msg-file") allega(e.target); });
      requestAnimationFrame(function(){ if(panel) panel.classList.add("aperto"); });
    }
    disegnaPanel(); suono("swish"); giroM();
  }
  function chiudiPanel(){ if(!panel) return; var p = panel; panel = null; selez = null; p.classList.remove("aperto"); setTimeout(function(){ if(p.parentNode) p.parentNode.removeChild(p); }, 300); giroM(); }
  var allegato = null, inviando = false;
  /* testo di un messaggio: nella lingua del giocatore se il Master l'ha mandato così (per Asonnes l'immagine allegata fa da gallifreyano) */
  function testoMsg(x, me){
    var gfImg = !!(x.lingua && x.img && me !== "master" && chiLingua(x.lingua, me) === "gallifreyano");
    if(x.lingua && me && me !== "master" && x.x){
      return { html: inLingua(x.x, { lingue: x.lingua, blocca: x.blocca, pg: me, gf: gfImg ? x.img : "" }).html, gfImg: gfImg };
    }
    if(x.lingua && me === "master" && x.x && x.dest && window.LINGUE){
      /* il Master vede il testo vero e, sotto, come appare al giocatore */
      var ognuno = x.lingua === true && x.dest === "gruppo", lgM = x.lingua === true ? x.dest : x.lingua, vista = ognuno ? "" : LINGUE.html(x.x, lgM, {});
      return { html: '<div class="msg-x">' + esc(x.x).replace(/\n/g, "<br>") + '</div><span class="msg-lg">✒ ' + esc(ognuno ? "ognuno nella sua lingua" : LINGUE.nome(lgM) || "nella sua lingua") + (x.blocca || (x.lingua !== true && LINGUE.segreta(x.lingua)) ? " · 🔒 senza «Traduci»" : "") + '</span>'
        + (vista ? '<div class="msg-anteprima"><small>Come lo vede il giocatore</small>' + vista + '</div>' : ""), gfImg: false };
    }
    /* brano consigliato dal sito della Musica: copertina, titolo e link */
    if(x.brano && x.brano.yt){
      var bu = x.brano.url || ("https://www.youtube.com/watch?v=" + x.brano.yt);
      return { html: '<a class="msg-brano" href="' + esc(bu) + '" target="_blank" rel="noopener"><span class="msg-brano-cop" style="background-image:url(https://i.ytimg.com/vi/' + esc(x.brano.yt) + '/mqdefault.jpg)"></span>'
        + '<span class="msg-brano-t"><small>🎵 Brano consigliato</small><b>' + esc(x.brano.titolo || "Apri il brano") + '</b><em>▶ Apri su YouTube</em></span></a>', gfImg: false };
    }
    return { html: x.x ? '<div class="msg-x">' + collegamenti(esc(x.x)).replace(/\n/g, "<br>") + '</div>' : "", gfImg: false };
  }
  /* i link scritti nei messaggi diventano cliccabili */
  function collegamenti(h){ return h.replace(/\bhttps?:\/\/[^\s<]+/g, function(u){ var v = u.replace(/[).,;:!?]+$/, ""), r = u.slice(v.length); return '<a href="' + v + '" target="_blank" rel="noopener">' + v + '</a>' + r; }); }
  function eliminabile(x, me){ return me === "master" || (x.da === me && !x.del); }
  function bolla(x, me){
    var mio = x.da === me, chi = x.da === "master" ? "Master" : (CORTO[x.da] || x.da), T = testoMsg(x, me);
    var sel = selez && eliminabile(x, me), on = sel && selez[x.id];
    var testa = '<div class="msg-bh">' + esc(mio ? "Tu" : chi) + ' · ' + esc(oraIt(x.t)) + (x.mostra ? ' · <span title="Mostrato a schermo">📣</span>' : "")
      + (x.del ? ' · <span class="msg-delt">🗑 eliminato' + (x.del.da && x.del.da !== x.da ? " da " + esc(CORTO[x.del.da] || x.del.da) : "") + '</span>' : "") + '</div>';
    var corpo = (x.img && !T.gfImg ? (sel ? '<span class="msg-img"><img src="' + x.img + '" alt="Immagine"></span>' : '<button type="button" class="msg-img" data-img="' + esc(x.id) + '"><img src="' + x.img + '" alt="Immagine"></button>') : (x.imgVia ? '<p class="msg-via">(immagine non più conservata)</p>' : ""))
      + T.html;
    var cls = "msg-b" + (mio ? " mio" : "") + (x.del ? " del" : "") + (sel ? " sel" : "") + (on ? " on" : "");
    if(sel) return '<button type="button" class="' + cls + '" data-sel="' + esc(x.id) + '" aria-pressed="' + !!on + '"><span class="msg-spunta" aria-hidden="true">' + (on ? "☑" : "☐") + '</span>' + testa + corpo + '</button>';
    return '<div class="' + cls + '">' + testa + corpo
      + (x.del && me === "master" && !selez ? '<button type="button" class="msg-ok" data-ok="' + esc(x.id) + '" title="Il giocatore l\'ha eliminato: OK lo toglie anche a te">OK</button>' : "") + '</div>';
  }
  lgAsc.push(function(){ if(panel) disegnaPanel(true); });   /* lingue conosciute cambiate: ridisegna i messaggi */
  function disegnaPanel(soloLista){
    if(!panel) return;
    var me = io(), L = conversazioni(), k = convSel;
    if(!soloLista){
      var gr = k === "gruppo";
      var h = '<div class="msg-h"><div><div class="msg-sub">' + (gr ? "Tutti gli Slayer e il Master" : me === "master" ? "Messaggi privati" : "Solo tu e il Master") + '</div><div class="msg-t">' + (gr ? "✉ Chat di gruppo" : me === "master" ? "✉ Messaggi agli Slayer" : "✉ Messaggi con il Master") + '</div></div>'
        + '<div class="msg-hb">' + (visibili(k, me).some(function(x){ return eliminabile(x, me); }) || selez ? '<button type="button" class="msg-selb" aria-pressed="' + !!selez + '">' + (selez ? "Fine" : "☑ Seleziona") + '</button>' : "") + '' + (me === "master" && window.tcjLingueMaster ? '<button type="button" class="msg-selb msg-lingueb" title="Chi conosce quale lingua (lo vedi solo tu)">🗝 Lingue</button>' : "") + '<button type="button" class="msg-x" aria-label="Chiudi">✕</button></div></div>';
      h += '<div class="msg-chs' + (me === "master" ? "" : " due") + '">' + L.map(function(c){
        var et = c === "gruppo" ? "👥 Gruppo" : me === "master" ? EMO[c] + " " + esc(CORTO[c]) : "🔒 Con il Master";
        return '<button type="button" class="msg-ch' + (c === k ? " on" : "") + '" data-k="' + c + '">' + et + '<span class="msg-chn"></span></button>'; }).join("") + '</div>';
      var nDel = me === "master" ? CONV[k].m.filter(function(x){ return x.del; }).length : 0;
      if(nDel && !selez) h += '<div class="msg-delbar"><span>' + nDel + (nDel === 1 ? " messaggio eliminato" : " messaggi eliminati") + ' (li vedi solo tu)</span><button type="button" class="msg-togli-del">Togli gli eliminati</button></div>';
      h += '<div class="msg-lista" aria-live="polite"></div>';
      if(selez){
        var nS = Object.keys(selez).length;
        h += '<div class="msg-selbar"><button type="button" class="msg-elimina"' + (nS ? "" : " disabled") + '>🗑 Elimina' + (nS ? " (" + nS + ")" : "") + '</button>'
          + (me === "master" ? '<button type="button" class="msg-svuota">Svuota chat</button>' : "")
          + '<button type="button" class="msg-annulla">Annulla</button></div><div class="msg-err" id="msg-err" hidden></div>';
      } else
      h += '<div class="msg-scrivi">' + (allegato ? '<div class="msg-alleg"><img src="' + allegato + '" alt=""><button type="button" class="msg-tolgi">✕ Togli immagine</button></div>' : "")
        + '<textarea id="msg-txt" rows="2" placeholder="' + (gr ? "Scrivi al gruppo…" : me === "master" ? "Scrivi a " + esc(CORTO[k]) + "…" : "Scrivi al Master…") + '" aria-label="Messaggio"></textarea>'
        + '<div class="msg-az"><label class="msg-file-b" title="Allega un\'immagine">🖼<input type="file" id="msg-file" accept="image/*" hidden></label>'
        + (me === "master" ? '<label class="msg-opt">✒ <select id="msg-lingua" aria-label="Lingua del messaggio"><option value="">Lingua comune (italiano)</option><option value="sua">' + (gr ? "Ognuno nella sua lingua" : "Nella sua lingua") + '</option>' + (window.LINGUE ? LINGUE.elenco().map(function(l){ return '<option value="' + l.k + '">' + esc(l.n) + '</option>'; }).join("") : "") + '</select></label>'
          + '<label class="msg-opt" title="Spuntato: chi legge vede solo i simboli, senza il pulsante «Traduci». Lo capisce solo se lo decifra in gioco. Non spuntato: sotto al messaggio c\'è «Traduci» e il giocatore lo legge in italiano."><input type="checkbox" id="msg-blocca"> 🔒 Senza «Traduci» (da decifrare in gioco)</label>'
          + '<label class="msg-opt"><input type="checkbox" id="msg-mostra"> 📣 Mostra a schermo</label>'
          + (gr && window.TCJTG && TCJTG.pronto() ? '<label class="msg-opt" title="Il bot manda lo stesso messaggio nel gruppo Telegram' + (TCJTG.gruppo() ? " «" + esc(TCJTG.gruppo()) + "»" : "") + '"><input type="checkbox" id="msg-tg"> 📨 Anche su Telegram</label>' : "") + (gr ? "" : '<label class="msg-opt"><input type="checkbox" id="msg-tutti"> A tutti</label>') : "")
        + '<button type="button" class="msg-invia">Invia</button></div><div class="msg-err" id="msg-err" hidden></div></div>';
      var txt = panel.querySelector("#msg-txt"), val = txt ? txt.value : (panel._bozza || ""), lgS = panel.querySelector("#msg-lingua"), lgV = lgS ? lgS.value : "";
      panel._bozza = val; panel.innerHTML = h;
      if(val && panel.querySelector("#msg-txt")) panel.querySelector("#msg-txt").value = val;
      if(lgV && panel.querySelector("#msg-lingua")) panel.querySelector("#msg-lingua").value = lgV;
    }
    var lista = panel.querySelector(".msg-lista"), M = visibili(k, me), giu = lista.scrollHeight - lista.scrollTop - lista.clientHeight < 60 || !soloLista;
    lista.innerHTML = M.length ? M.map(function(x){ return bolla(x, me); }).join("") : '<p class="msg-vuoto">' + (k === "gruppo" ? "Nessun messaggio. Quello che scrivi qui lo leggono tutti gli Slayer e il Master." : me === "master" ? "Nessun messaggio con " + esc(CORTO[k]) + ". Quello che scrivi qui lo vede solo lui." : "Nessun messaggio. Quello che scrivi qui lo legge solo il Master.") + '</p>';
    if(giu && !selez) lista.scrollTop = lista.scrollHeight;
    segnaLetto(k); disegnaTab();
    if(!soloLista && !selez) setTimeout(function(){ var t = panel && panel.querySelector("#msg-txt"); if(t) try { t.focus({ preventScroll: true }); } catch(e){} }, 30);
  }
  function clicPanel(e){
    if(e.target.closest("button.msg-x")){ chiudiPanel(); return; }
    var c = e.target.closest(".msg-ch"); if(c){ convSel = c.getAttribute("data-k"); allegato = null; selez = null; panel._bozza = ""; var tx = panel.querySelector("#msg-txt"); if(tx) tx.value = ""; disegnaPanel(); leggiConv(convSel); return; }
    if(e.target.closest(".msg-lingueb")){ window.tcjLingueMaster(); return; }
    if(e.target.closest(".msg-selb")){ selez = selez ? null : {}; disegnaPanel(); return; }
    if(e.target.closest(".msg-annulla")){ selez = null; disegnaPanel(); return; }
    var sb = e.target.closest("[data-sel]"); if(sb && selez){ var sid = sb.getAttribute("data-sel"); if(selez[sid]) delete selez[sid]; else selez[sid] = true; disegnaPanel(); return; }
    if(e.target.closest(".msg-elimina")){ eliminaScelti(); return; }
    if(e.target.closest(".msg-svuota")){ svuota(); return; }
    if(e.target.closest(".msg-togli-del")){ togliEliminati(); return; }
    var ok = e.target.closest("[data-ok]"); if(ok){ ok.disabled = true; cambiaConv(convSel, function(m){ return m.filter(function(x){ return x.id !== ok.getAttribute("data-ok"); }); }, "Messaggio eliminato tolto dal Master"); return; }
    if(e.target.closest(".msg-invia")){ invia(); return; }
    if(e.target.closest(".msg-tolgi")){ allegato = null; disegnaPanel(); return; }
    var im = e.target.closest(".msg-img"); if(im){ var id = im.getAttribute("data-img"), x = CONV[convSel].m.filter(function(m){ return m.id === id; })[0]; if(x) mostraASchermo(x, true); }
  }
  /* immagini: ridotte sul dispositivo prima di partire (lato lungo 1280 px, JPEG), per tenere leggero il file */
  function allega(inp){
    var f = inp.files && inp.files[0]; if(!f) return;
    var fr = new FileReader();
    fr.onload = function(){
      var img = new Image();
      img.onload = function(){
        function riduci(lato, q){ var s = Math.min(1, lato / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); return c.toDataURL("image/jpeg", q); }
        var d = riduci(1280, .82); if(d.length > 520000) d = riduci(960, .74); if(d.length > 520000) d = riduci(720, .68);
        allegato = d; disegnaPanel();
      };
      img.onerror = function(){ errore("Non riesco ad aprire questa immagine."); };
      img.src = fr.result;
    };
    fr.readAsDataURL(f);
  }
  function errore(t){ var e = panel && panel.querySelector("#msg-err"); if(e){ e.textContent = t; e.hidden = !t; } }
  function invia(){
    if(inviando || !panel) return;
    var me = io(), t = panel.querySelector("#msg-txt"), x = (t.value || "").trim();
    if(!x && !allegato) return;
    var suTg = me === "master" && convSel === "gruppo" && !!(panel.querySelector("#msg-tg") || {}).checked;
    var mostra = !!(panel.querySelector("#msg-mostra") || {}).checked, tutti = !!(panel.querySelector("#msg-tutti") || {}).checked;
    var lgv = (panel.querySelector("#msg-lingua") || {}).value || "", lingua = lgv === "sua" ? true : lgv, blocca = lingua && !!(panel.querySelector("#msg-blocca") || {}).checked;
    var dest = convSel === "gruppo" ? ["gruppo"] : me === "master" ? (tutti ? CH.slice() : [convSel]) : [me];
    var msg = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), da: me, t: Date.now(), x: x.slice(0, 4000) };
    if(allegato) msg.img = allegato; if(mostra && me === "master") msg.mostra = true;
    if(lingua && me === "master" && x){ msg.lingua = lingua; if(blocca) msg.blocca = true; }
    inviando = true; errore(""); panel.querySelector(".msg-invia").disabled = true; panel.querySelector(".msg-invia").textContent = "Invio…";
    Promise.all(dest.map(function(k){
      var tok = tokPer(k);
      return modificaFile(tok, repoDi(k), fileDi(k), function(d){
        var m = Array.isArray(d.m) ? d.m : [];
        var mm = msg; if(msg.lingua){ mm = JSON.parse(JSON.stringify(msg)); mm.dest = k; }
        m.push(mm);
        /* restano gli ultimi 80 messaggi, e le immagini solo negli ultimi 15 */
        if(m.length > 80) m = m.slice(-80);
        var conImg = 0; for(var i = m.length - 1; i >= 0; i--){ if(m[i].img){ conImg++; if(conImg > 15){ delete m[i].img; m[i].imgVia = 1; } } }
        d.m = m; d.tipo = "messaggi";
      }, (k === "gruppo" ? "Chat di gruppo: messaggio " : "Messaggio ") + (me === "master" ? "del Master" : "di " + (CORTO[me] || me))).then(function(d){ CONV[k].m = d.m; CONV[k].etag = null; salvaJ("tcjmsg_" + k, { m: d.m.slice(-60) }); });
    })).then(function(){
      if(suTg) return versoTelegram(msg).catch(function(){ return "no"; });
    }).then(function(esito){
      inviando = false; allegato = null;
      if(!panel) return;
      t = panel.querySelector("#msg-txt"); if(t) t.value = ""; panel._bozza = "";
      disegnaPanel(); suono("ping");
      if(esito === "no") errore("Messaggio inviato sul sito, ma non su Telegram: controlla il bot nel capitolo Telegram e messaggi della Zona Master.");
    }).catch(function(e){
      inviando = false;
      var st = e && e.status;
      errore(st === 401 ? "Il token di questo dispositivo non è più valido." : st === 404 || st === 403 ? "Il token di questo dispositivo non può scrivere i messaggi." : st === 413 || st === 422 ? "Immagine troppo grande: prova con una più piccola." : "Messaggio non inviato: controlla la connessione e riprova.");
      var b = panel && panel.querySelector(".msg-invia"); if(b){ b.disabled = false; b.textContent = "Invia"; }
    });
  }
  /* ---------- «Anche su Telegram»: il bot ripete nel gruppo il messaggio del Master ----------
     in lingua comune manda il testo; in un'altra lingua manda la FOTO della scritta (mai l'italiano) */
  function fotoLingua(testo, l, titolo){
    return LINGUE.immagine(testo, l, { titolo: titolo }).then(function(b){ return b ? TCJTG.foto(b, "") : null; });
  }
  function versoTelegram(m){
    if(m.lingua && m.x && servonoLingue()) return conLingue(function(){ return versoTelegram(m); });
    var p = Promise.resolve();
    if(m.img) p = p.then(function(){ return fetch(m.img).then(function(r){ return r.blob(); }).then(function(b){ return TCJTG.foto(b, ""); }); });
    if(!m.x) return p;
    if(!m.lingua || !window.LINGUE || !LINGUE.immagine) return p.then(function(){ return TCJTG.testo(esc(m.x)); });
    if(m.lingua === true){
      /* ognuno nella sua lingua: una foto per ogni Slayer che ne ha una */
      return CH.filter(function(k){ return LINGUE.di(k); }).reduce(function(q, k){
        return q.then(function(){ return fotoLingua(m.x, LINGUE.di(k), "Per " + (CORTO[k] || k)); });
      }, p);
    }
    return p.then(function(){ return fotoLingua(m.x, m.lingua, ""); });
  }

  /* ---------- eliminare i messaggi ---------- */
  function conferma(o){ return typeof tcjConferma === "function" ? tcjConferma(o) : Promise.resolve(window.confirm(o.titolo)); }
  /* cambia la lista dei messaggi di una conversazione e la salva; fn(m) restituisce la lista nuova */
  function cambiaConv(k, fn, msg){
    errore("");
    return modificaFile(tokPer(k), repoDi(k), fileDi(k), function(d){
      d.m = fn(Array.isArray(d.m) ? d.m : []); d.tipo = "messaggi";
    }, msg).then(function(d){
      CONV[k].m = d.m; CONV[k].etag = null; salvaJ("tcjmsg_" + k, { m: d.m.slice(-60) }); disegnaPanel(); disegnaTab();
    }).catch(function(e){
      var st = e && e.status;
      errore(st === 401 ? "Il token di questo dispositivo non è più valido." : st === 404 || st === 403 ? "Il token di questo dispositivo non può modificare questi messaggi." : "Non riesco a salvare: controlla la connessione e riprova.");
      disegnaPanel(true);
    });
  }
  function eliminaScelti(){
    var me = io(), k = convSel, ids = Object.keys(selez || {}); if(!ids.length) return;
    conferma({ titolo: ids.length === 1 ? "Eliminare il messaggio?" : "Eliminare " + ids.length + " messaggi?",
      testo: me === "master" ? "Spariscono per tutti." : "Spariscono per tutti" + (k === "gruppo" ? " gli Slayer" : "") + ".", si: "Sì, elimina", attesa: 1 }).then(function(ok){
      if(!ok) return;
      var scelti = {}; ids.forEach(function(i){ scelti[i] = 1; }); selez = null;
      cambiaConv(k, function(m){
        if(me === "master") return m.filter(function(x){ return !scelti[x.id]; });
        /* il giocatore: i suoi messaggi restano segnati come eliminati, così il Master può ancora leggerli */
        return m.map(function(x){ if(scelti[x.id] && x.da === me && !x.del) x.del = { da: me, t: Date.now() }; return x; });
      }, me === "master" ? "Messaggi eliminati dal Master" : "Messaggi eliminati da " + (CORTO[me] || me));
    });
  }
  function svuota(){
    var k = convSel;
    conferma({ titolo: "Svuotare tutta la chat?", testo: k === "gruppo" ? "Si cancellano tutti i messaggi della chat di gruppo, per tutti." : "Si cancellano tutti i messaggi con " + esc(CORTO[k]) + ", anche per lui.", si: "Sì, svuota", attesa: 2 }).then(function(ok){
      if(!ok) return; selez = null; cambiaConv(k, function(){ return []; }, "Chat svuotata dal Master");
    });
  }
  function togliEliminati(){ cambiaConv(convSel, function(m){ return m.filter(function(x){ return !x.del; }); }, "Messaggi eliminati tolti dal Master"); }

  /* «Il Master ti mostra»: immagine o messaggio in grande, si chiude quando si vuole */
  function mostraASchermo(x, rivedi){
    if(x.lingua && servonoLingue()){ conLingue(function(){ mostraASchermo(x, rivedi); }); return; }
    var o = document.createElement("div"); o.className = "msg-show"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Il Master ti mostra");
    o.innerHTML = '<div class="msg-show-box"><div class="msg-show-h">' + (x.da === "master" ? (rivedi ? "Immagine" : "Il Master ti mostra") : "Da " + esc(CORTO[x.da] || x.da)) + '</div>'
      + (function(){ var me = io(), T = testoMsg(x, me); return (x.img && !T.gfImg ? '<img src="' + x.img + '" alt="Immagine mandata dal Master">' : "") + (T.html ? '<div class="msg-show-x">' + T.html + '</div>' : ""); })()
      + '<button type="button" class="msg-show-c">Chiudi</button></div>';
    document.body.appendChild(o);
    function via(){ if(o.parentNode) o.parentNode.removeChild(o); }
    o.addEventListener("click", function(e){ if(e.target === o || e.target.closest(".msg-show-c")) via(); });
    o.addEventListener("keydown", function(e){ if(e.key === "Escape") via(); });
    setTimeout(function(){ try { o.querySelector(".msg-show-c").focus({ preventScroll: true }); } catch(e){} }, 30);
    if(!rivedi) suono("bell");
  }

  /* =================== quello che serve al capitolo del Master =================== */
  window.SESS = {
    tokMaster: tokMaster, CH: CH, NOME: NOME, CORTO: CORTO, EMO: EMO, esc: esc, oraIt: oraIt, int: int,
    apriMessaggi: function(k){ apriPanel(k); }
  };

  /* avvio: dopo che il resto della pagina ha preparato aree e token */
  if(document.readyState === "complete") setTimeout(giroM, 1200); else window.addEventListener("load", function(){ setTimeout(giroM, 1200); });
  /* aprendo o chiudendo un'area (o la Zona Master) cambia chi può scrivere: ridisegno la linguetta */
  setInterval(function(){ if(!document.hidden) disegnaTab(); }, 4000);
})();
