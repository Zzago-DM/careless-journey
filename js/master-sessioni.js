/* Zona Master — capitolo «Telegram e messaggi»: collega il bot di Telegram e apre i Messaggi con gli Slayer.
   (Inizia e Fine sessione sono stati tolti il 16/12/2026, il Diario di bordo il 23/12/2026.)
   La parte dei messaggi che gira su tutti i dispositivi è in js/sessioni.js.

   TELEGRAM
   - il token del bot resta SOLO in questo browser (localStorage «tcjtg»), non va mai nel codice del sito né su GitHub;
   - i messaggi partono da qui direttamente verso api.telegram.org. «Trova il gruppo» legge il /start scritto nel gruppo.
   - ai comandi dei giocatori risponde il bot sempre acceso su Cloudflare (bot/worker.js). Fino al 25/12/2026, se quello mancava,
     rispondeva questa pagina a /incontri e /help: tolto, /incontri non c'è più dal 30/11/2026.
   - window.TCJTG serve al capitolo «Mostra su Telegram» (js/master-telegram.js) per mandare foto nel gruppo. */
(function(){
  "use strict";
  var ms = document.getElementById("ms");
  if(!ms || !ms.querySelector(".msec") || !window.SESS) return;
  var S = window.SESS, esc = S.esc, int = S.int;

  var sec = document.createElement("div");
  sec.className = "msec"; sec.id = "m-sessione"; sec.style.borderTop = "1px solid rgba(242,177,27,.1)";
  sec.innerHTML = '<div class="msecsub">Al tavolo</div><div class="msect">Telegram e messaggi</div><div class="msecl"></div><div id="mses"></div>';
  var tutte = ms.querySelectorAll(".msec"), ultima = tutte[tutte.length - 1];
  ultima.insertAdjacentElement("afterend", sec);
  var nav = ms.querySelector(".msnav");
  if(nav){ var a = document.createElement("a"); a.href = "#m-sessione"; a.textContent = "Telegram e messaggi"; nav.appendChild(a); }
  var box = document.getElementById("mses");

  /* ---------- Telegram ---------- */
  function tg(){ try { return JSON.parse(localStorage.getItem("tcjtg") || "null") || {}; } catch(e){ return {}; } }
  function salvaTg(o){ try { localStorage.setItem("tcjtg", JSON.stringify(o)); } catch(e){} }
  function tgApi(metodo, param){
    var t = tg(); if(!t.token) return Promise.reject(new Error("token"));
    var corpo = new URLSearchParams(); Object.keys(param || {}).forEach(function(k){ corpo.append(k, param[k]); });
    return fetch("https://api.telegram.org/bot" + t.token + "/" + metodo, { method: "POST", body: corpo }).then(function(r){ return r.json(); }).then(function(j){ if(!j.ok) throw j; return j.result; });
  }
  function tgInvia(testo){ var t = tg(); if(!t.token || !t.chat) return Promise.resolve(false); return tgApi("sendMessage", { chat_id: t.chat, text: testo, parse_mode: "HTML", disable_web_page_preview: "true" }).then(function(){ return true; }); }
  /* foto pronta per Telegram: JPEG, lato lungo al massimo 2560 px, sotto i 10 MB; la trasparenza diventa sfondo scuro */
  function fotoPronta(src){
    var apri = src instanceof Blob ? createImageBitmap(src) : Promise.resolve(src);
    return apri.then(function(im){
      var w0 = im.naturalWidth || im.width, h0 = im.naturalHeight || im.height, lato = 2560;
      function giro(){
        var k = Math.min(1, lato / Math.max(w0, h0)), cv = document.createElement("canvas");
        cv.width = Math.max(1, Math.round(w0 * k)); cv.height = Math.max(1, Math.round(h0 * k));
        var x = cv.getContext("2d"); x.fillStyle = "#15110d"; x.fillRect(0, 0, cv.width, cv.height); x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, cv.width, cv.height);
        return new Promise(function(ris){ cv.toBlob(ris, "image/jpeg", 0.9); }).then(function(b){
          if(b && b.size > 9.5e6 && lato > 800){ lato = Math.round(lato * 0.75); return giro(); }
          return b;
        });
      }
      return giro();
    });
  }
  /* invio di un file (foto o documento) con FormData: niente server, parte da questo browser */
  function tgFile(metodo, campo, blob, nome, param){
    var t = tg(); if(!t.token || !t.chat) return Promise.reject(new Error("bot"));
    var fd = new FormData(); fd.append("chat_id", t.chat);
    Object.keys(param || {}).forEach(function(k){ if(param[k] != null && param[k] !== "") fd.append(k, param[k]); });
    fd.append(campo, blob, nome || "foto.jpg");
    return fetch("https://api.telegram.org/bot" + t.token + "/" + metodo, { method: "POST", body: fd }).then(function(r){ return r.json(); }).then(function(j){ if(!j.ok) throw j; return j.result; });
  }
  function tgFoto(src, didascalia, param){
    return fotoPronta(src).then(function(b){ return tgFile("sendPhoto", "photo", b, "foto.jpg", Object.assign({ caption: didascalia || "", parse_mode: didascalia ? "HTML" : "" }, param || {})); });
  }
  window.TCJTG = {
    pronto: function(){ var t = tg(); return !!(t.token && t.chat); },
    /* testo già in HTML di Telegram (la chat di gruppo del sito lo usa per «Anche su Telegram») */
    testo: function(html){ return tgInvia(html); },
    gruppo: function(){ return tg().nome || ""; },
    foto: function(src, didascalia){ return tgFoto(src, didascalia ? "<b>" + h(didascalia) + "</b>" : ""); },
    /* qualità piena: il file così com'è (mappe grandi, GIF animate) */
    file: function(blob, nome, didascalia){
      var gif = /\.gif$/i.test(nome || "") || blob.type === "image/gif";
      return tgFile(gif ? "sendAnimation" : "sendDocument", gif ? "animation" : "document", blob, nome, didascalia ? { caption: "<b>" + h(didascalia) + "</b>", parse_mode: "HTML" } : null);
    }
  };
  function h(s){ return esc(s); }

  /* ---------- disegno del capitolo ---------- */
  var lavoro = "";
  function tgBox(){
    var t = tg();
    var stato = !t.token ? "Non collegato" : !t.chat ? "Bot collegato · manca il gruppo" : "Collegato a «" + esc(t.nome || "gruppo") + "»";
    return '<div class="mses-tg"><div class="mses-g">🤖 Bot Telegram <span class="mses-st' + (t.token && t.chat ? " ok" : "") + '">' + stato + '</span></div>'
      + (!t.token ? '<p class="mses-n">Incolla qui il token che ti ha dato @BotFather. Resta salvato <b>solo in questo browser</b>: non finisce sul sito e non va su GitHub.</p>'
        + '<div class="mses-riga"><input type="password" id="mses-tok" placeholder="123456789:ABC…" autocomplete="off" aria-label="Token del bot"><button type="button" class="bk-btn" data-az="tok">Collega</button></div>'
        : (!t.chat ? '<p class="mses-n">Scrivi <b>/start</b> nel gruppo della campagna (con il bot già dentro), poi premi «Trova il gruppo».</p>' : '')
          + '<div class="mses-riga"><button type="button" class="bk-btn" data-az="trova">🔎 Trova il gruppo</button>' + (t.chat ? '<button type="button" class="bk-btn" data-az="prova">✉ Messaggio di prova</button>' : "")
          + '<button type="button" class="bk-btn mses-sec" data-az="scollega">Dimentica il token</button></div><div id="mses-gruppi"></div>'
          + (t.chat ? '<p class="mses-n">Ai comandi dei giocatori risponde il bot sempre acceso, anche a sito chiuso.</p>' : ""))
      + '</div>';
  }
  function disegna(){
    var html = '<p class="mses-intro">Qui colleghi il <b>bot di Telegram</b> e apri i <b>Messaggi</b> con gli Slayer.</p>';
    if(!S.tokMaster()) html += '<p class="mses-err">Per i Messaggi serve il token GitHub del Master su questo dispositivo (capitolo «Aree dei giocatori online»).</p>';
    html += lavoro ? '<p class="mses-lav">' + esc(lavoro) + '</p>' : "";
    html += '<div class="mses-riga mses-alt"><button type="button" class="bk-btn" data-az="msg">✉ Messaggi agli Slayer</button>'
      + '</div>';
    html += tgBox();
    var att = document.activeElement, idA = att && att.id, val = {};
    ["mses-tok"].forEach(function(i){ var x = document.getElementById(i); if(x) val[i] = x.value; });
    box.innerHTML = html;
    Object.keys(val).forEach(function(i){ var x = document.getElementById(i); if(x) x.value = val[i]; });
    if(idA && document.getElementById(idA)) try { document.getElementById(idA).focus({ preventScroll: true }); } catch(e){}
  }
  disegna();
  function stato(t){ lavoro = t || ""; var p = box.querySelector(".mses-lav"); if(p){ p.textContent = lavoro; p.hidden = !lavoro; } else disegna(); }
  function gruppoDalBot(){
    var tok = tg().token || "";
    var imp = window.crypto && crypto.subtle ? crypto.subtle.digest("SHA-256", new TextEncoder().encode(tok)).then(function(b){ return Array.from(new Uint8Array(b)).map(function(x){ return ("0" + x.toString(16)).slice(-2); }).join(""); }) : Promise.resolve("");
    return imp.then(function(h){ return fetch("https://careless-bot.visonacarlo.workers.dev/gruppo?h=" + h, { cache: "no-store" }); })
      .then(function(r){ return r.json(); }).then(function(j){ return j && j.id ? String(j.id) : ""; })
      .catch(function(){ return ""; })
      .then(function(id){ return id || (typeof window.grTgChat === "function" ? window.grTgChat() : ""); });
  }
  function errore(e){ console.error(e); stato("Qualcosa non è andato: " + (e && e.status === 401 ? "il token GitHub del Master non è valido." : e && e.description ? "Telegram dice: " + e.description : "controlla la connessione e riprova.")); }

  box.addEventListener("click", function(e){
    var b = e.target.closest("[data-az]"); if(!b) return;
    var az = b.getAttribute("data-az");
    if(az === "msg"){ S.apriMessaggi(); return; }
    /* Telegram */
    if(az === "tok"){
      var v = ($("mses-tok").value || "").trim();
      if(!/^\d+:[\w-]{20,}$/.test(v)){ stato("Questo non sembra un token di Telegram: è fatto come 123456789:ABC… e lo trovi nel messaggio di @BotFather."); return; }
      salvaTg({ token: v }); stato("Controllo il token…");
      tgApi("getMe").then(function(me){ var t = tg(); t.bot = me.username; salvaTg(t); stato("Bot @" + me.username + " collegato. Ora scrivi /start nel gruppo e premi «Trova il gruppo»."); disegna(); })
        .catch(function(e){ salvaTg({}); stato("Telegram non riconosce questo token" + (e && e.description ? " (" + e.description + ")" : "") + "."); disegna(); });
      return;
    }
    if(az === "trova"){
      stato("Cerco i gruppi in cui hai scritto /start…");
      tgApi("getUpdates", { allowed_updates: '["message","my_chat_member"]' }).catch(function(e){
        /* 16/12/2026: il bot risponde da Cloudflare (webhook), quindi Telegram non lascia leggere i messaggi da qui (errore 409).
           Il gruppo lo prendo dal bot su Cloudflare, o da quello già salvato nello stato del gruppo, e chiedo il nome a Telegram. */
        if(!e || e.error_code !== 409) throw e;
        return gruppoDalBot().then(function(id){
          if(!id) throw { description: "il bot è su Cloudflare e non ha ancora visto il gruppo: scrivete /help nel gruppo Telegram, aspettate la risposta del bot e riprovate" };
          return tgApi("getChat", { chat_id: id }).then(function(c){ return [{ message: { chat: c } }]; });
        });
      }).then(function(L){
        var visti = {}, G = [];
        (L || []).forEach(function(u){ var m = u.message || u.my_chat_member, c = m && m.chat; if(c && (c.type === "group" || c.type === "supergroup") && !visti[c.id]){ visti[c.id] = 1; G.push(c); } });
        var g = $("mses-gruppi");
        if(!G.length){ stato("Non trovo nessun gruppo: controlla che il bot sia nel gruppo e scrivi /start (meglio /start@" + (tg().bot || "nomedelbot") + "), poi riprova."); if(g) g.innerHTML = ""; return; }
        stato(G.length === 1 ? "Trovato! Premi il gruppo per sceglierlo." : "Scegli il gruppo della campagna:");
        if(g) g.innerHTML = G.map(function(c){ return '<button type="button" class="bk-btn" data-az="sceglie" data-id="' + esc(c.id) + '" data-nome="' + esc(c.title || "gruppo") + '">👥 ' + esc(c.title || c.id) + '</button>'; }).join("");
      }).catch(errore);
      return;
    }
    if(az === "sceglie"){ var t = tg(); t.chat = b.getAttribute("data-id"); t.nome = b.getAttribute("data-nome"); salvaTg(t); stato("Gruppo «" + t.nome + "» scelto."); disegna(); return; }
    if(az === "prova"){ stato("Mando un messaggio di prova…"); tgInvia("🧭 Il bot della Careless è collegato.").then(function(){ stato("Messaggio di prova mandato: controlla il gruppo."); }).catch(errore); return; }
    if(az === "scollega"){
      (typeof tcjConferma === "function" ? tcjConferma({ titolo: "Dimenticare il token del bot?", testo: "Questo browser non potrà più scrivere nel gruppo finché non incolli di nuovo il token. Il bot resta su Telegram.", si: "Sì, dimentica", attesa: 1 }) : Promise.resolve(true))
        .then(function(ok){ if(ok){ salvaTg({}); stato("Token dimenticato."); disegna(); } });
      return;
    }
  });
  function $(id){ return document.getElementById(id); }
})();
