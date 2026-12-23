/* Zona Master — unire le modifiche fatte su due dispositivi (23/12/2026). Usato da Incontri e Reliquie.
   Prima l'ultimo dispositivo che salvava cancellava in silenzio le modifiche dell'altro.
   Ognuno dei due capitoli tiene un elenco in un file di tcj-master. Se quel file è cambiato altrove mentre qui è aperto,
   si confrontano tre versioni:
     prima    l'ultima uguale per tutti (letta o salvata online da questo dispositivo)
     qui      quella aperta su questo dispositivo (viene modificata sul posto)
     online   quella salvata dall'altro
   e restano le modifiche di tutti e due, campo per campo. Un testo cambiato in due modi diversi non si perde:
   restano tutte e due le versioni. Una voce tolta da una parte e modificata dall'altra resta.
   Regole (R):
     elenco   nome dell'elenco (voci con un id)
     testi    campi di testo che si possono unire (le note del Master)
     altrove  campi letti dai player: se cambiano da tutte e due le parti resta quello di qui, e l'altro finisce in fondo al campo «note»
     liste    campi che sono elenchi di parole (nelle voci e in cima al file)
     foto     campi che sono elenchi di foto (oggetti con «file»)
     sempre   elenchi in cima al file che si sommano soltanto
     date     campi in cima al file di cui vale il più recente
     firme    come confrontare certi campi (es. le foto: senza badare agli arrotondamenti) */
window.tcjUnisci = (function(){
  "use strict";
  function ordina(x){
    if(Array.isArray(x)) return x.map(ordina);
    if(x && typeof x === "object"){ var o = {}; Object.keys(x).sort().forEach(function(k){ o[k] = ordina(x[k]); }); return o; }
    return x;
  }
  function firma(x){ return x === undefined ? "" : JSON.stringify(ordina(x)); }
  function firmaCampo(k, v, R){ return R && R.firme && R.firme[k] ? firma(R.firme[k](v)) : firma(v); }
  function chiavi(a, b){ var m = {}; Object.keys(a || {}).concat(Object.keys(b || {})).forEach(function(k){ m[k] = 1; }); return Object.keys(m); }
  function uguali(a, b, R){ if(!a || !b) return !a && !b; return chiavi(a, b).every(function(k){ return firmaCampo(k, a[k], R) === firmaCampo(k, b[k], R); }); }
  function copia(x){ return x === undefined ? undefined : JSON.parse(JSON.stringify(x)); }

  function testo(b, m, o){
    b = b || ""; m = m || ""; o = o || "";
    if(m.indexOf(o) >= 0) return m;
    if(o.indexOf(m) >= 0) return o;
    if(b && m.indexOf(b) === 0 && o.indexOf(b) === 0) return o.replace(/\s+$/, "") + "\n" + m.slice(b.length).replace(/^\s+/, "");   /* tutti e due hanno aggiunto in fondo */
    return m.replace(/\s+$/, "") + "\n\n— scritto su un altro dispositivo —\n" + o;
  }
  function lista(b, m, o){
    b = b || []; m = m || []; o = o || [];
    var r = o.filter(function(x){ return b.indexOf(x) < 0 || m.indexOf(x) >= 0; });
    m.forEach(function(x){ if(r.indexOf(x) < 0 && b.indexOf(x) < 0) r.push(x); });
    return r;
  }
  function foto(b, m, o){
    function nomi(L){ return (L || []).map(function(f){ return f.file; }); }
    var nb = nomi(b), nm = nomi(m), no = nomi(o);
    var r = (m || []).filter(function(f){ return no.indexOf(f.file) >= 0 || nb.indexOf(f.file) < 0; });   /* via quelle tolte dall'altro */
    (o || []).forEach(function(f){ if(nb.indexOf(f.file) < 0 && nm.indexOf(f.file) < 0) r.push(copia(f)); });
    return r;
  }
  function oggetto(b, m, o){
    b = b || {}; m = m || {}; o = o || {};
    var r = {};
    chiavi(m, o).forEach(function(k){
      var fb = firma(b[k]), fm = firma(m[k]), fo = firma(o[k]), v;
      if(fm === fb) v = o[k]; else if(fo === fb) v = m[k];
      else v = typeof m[k] === "number" && typeof o[k] === "number" ? Math.max(m[k], o[k]) : m[k];
      if(v !== undefined) r[k] = v;
    });
    return r;
  }

  /* una voce presente da tutte e due le parti: m viene modificata sul posto */
  function voce(b, m, o, R){
    b = b || {};
    var dopo = [];
    chiavi(m, o).forEach(function(k){
      if(k === "id") return;
      var fb = firmaCampo(k, b[k], R), fm = firmaCampo(k, m[k], R), fo = firmaCampo(k, o[k], R);
      if(fm === fo || fo === fb) return;                                    /* uguali, o cambiato solo qui: resta così */
      if(fm === fb){ if(o[k] === undefined) delete m[k]; else m[k] = copia(o[k]); return; }   /* cambiato solo altrove */
      if((R.testi || []).indexOf(k) >= 0) m[k] = testo(b[k], m[k], o[k]);
      else if((R.liste || []).indexOf(k) >= 0) m[k] = lista(b[k], m[k], o[k]);
      else if((R.foto || []).indexOf(k) >= 0) m[k] = foto(b[k], m[k], o[k]);
      else if(R.altrove && R.altrove[k]){ if(String(o[k] || "").trim()) dopo.push("— " + R.altrove[k] + ", scritta su un altro dispositivo —\n" + o[k]); }
      else if(m[k] && o[k] && typeof m[k] === "object" && typeof o[k] === "object" && !Array.isArray(m[k])) m[k] = oggetto(b[k], m[k], o[k]);
    });
    dopo.forEach(function(t){ if(String(m.note || "").indexOf(t) < 0) m.note = (m.note ? String(m.note).replace(/\s+$/, "") + "\n\n" : "") + t; });
  }

  function unisci(prima, qui, online, R){
    var b = prima || {}, E = R.elenco, B = {}, M = {}, O = {};
    (b[E] || []).forEach(function(v){ B[v.id] = v; }); (qui[E] || []).forEach(function(v){ M[v.id] = v; }); (online[E] || []).forEach(function(v){ O[v.id] = v; });
    /* ordine: il mio se qui l'ho cambiato, altrimenti quello online; le voci nuove dell'altra parte in fondo */
    function ids(L){ return (L || []).map(function(v){ return v.id; }); }
    var ib = ids(b[E]).filter(function(i){ return M[i]; }), im = ids(qui[E]).filter(function(i){ return B[i]; });
    var guida = firma(ib) !== firma(im) ? [qui[E], online[E]] : [online[E], qui[E]], ordine = [];
    guida.forEach(function(L){ ids(L).forEach(function(i){ if(ordine.indexOf(i) < 0) ordine.push(i); }); });
    var esito = [];
    ordine.forEach(function(i){
      var m = M[i], o = O[i], v = B[i];
      if(m && o){ voce(v, m, o, R); esito.push(m); }
      else if(o){ if(!v || !uguali(o, v, R)) esito.push(copia(o)); }     /* nuova altrove, o tolta qui ma cambiata altrove */
      else if(m){ if(!v || !uguali(m, v, R)) esito.push(m); }             /* nuova qui, o tolta altrove ma cambiata qui */
    });
    qui[E] = esito;
    chiavi(qui, online).forEach(function(k){
      if(k === E) return;
      if((R.sempre || []).indexOf(k) >= 0){ var L = (qui[k] || []).slice(); (online[k] || []).forEach(function(x){ if(L.indexOf(x) < 0) L.push(x); }); qui[k] = L; return; }
      if((R.date || []).indexOf(k) >= 0){ if(online[k] && (!qui[k] || online[k] > qui[k])) qui[k] = online[k]; return; }
      var fb = firma(b[k]), fm = firma(qui[k]), fo = firma(online[k]);
      if(fm === fo || fo === fb) return;
      if(fm === fb){ if(online[k] === undefined) delete qui[k]; else qui[k] = copia(online[k]); return; }
      if((R.liste || []).indexOf(k) >= 0) qui[k] = lista(b[k], qui[k], online[k]);
      else if(qui[k] && online[k] && typeof qui[k] === "object" && typeof online[k] === "object" && !Array.isArray(qui[k])) qui[k] = oggetto(b[k], qui[k], online[k]);
    });
    return qui;
  }
  /* due elenchi sono uguali? (senza badare ai campi in «sempre», che non sono modifiche da salvare) */
  function stessi(a, b, R){
    function senza(d){ var o = {}; Object.keys(d).forEach(function(k){ if(k !== R.elenco && (R.sempre || []).indexOf(k) < 0) o[k] = d[k]; }); return firma(o); }
    var x = a[R.elenco] || [], y = b[R.elenco] || [];
    return senza(a) === senza(b) && x.length === y.length && x.every(function(v, i){ return v.id === y[i].id && uguali(v, y[i], R); });
  }
  return { unisci: unisci, uguali: uguali, stessi: stessi, copia: copia };
})();

/* ---------- l'archivio: un elenco in un file di tcj-master, aperto anche su più dispositivi ----------
   Salva da solo poco dopo ogni modifica, quando si cambia app o si chiude la pagina, e quando torna la linea.
   Rilegge l'elenco online all'apertura, tornando sulla pagina e prima di pubblicare: se è cambiato, unisce le due versioni.
   Le modifiche non ancora arrivate online restano in questo browser (segnate «sporco») e si riprendono alla riapertura.
   o: nome («Incontri»), loc (chiave in questo browser), file, messaggio (del salvataggio), attesa (ms), regole (vedi sopra)
      gh(metodo, percorso, corpo, chiudo), b64e, b64d, token()
      pulisci(d)                completa i campi mancanti e restituisce d
      dati() / metti(d)         l'elenco aperto nella pagina
      disegna(), unito(era)     tutto da capo / solo quello che è cambiato dopo un'unione
      stato(t, err), avviso(t), errore(e), dopo() */
window.tcjArchivio = function(o){
  "use strict";
  var U = window.tcjUnisci, A = { sporco: false }, sha = null, prima = null, inCorso = null, timer = null, occupato = false, rev = 0, giri = 0, letto = 0, ultimoErr = null;
  function salvaLocale(){
    if(window.TCJ_SCOLLEGO) return;   /* «Scollega questo dispositivo»: qui non deve restare niente */
    try { localStorage.setItem(o.loc, JSON.stringify(A.sporco ? { d: o.dati(), sha: sha, sporco: true, prima: prima } : { d: o.dati(), sha: sha, sporco: false })); } catch(e){}
  }
  function programma(ms){ clearTimeout(timer); timer = setTimeout(function(){ salva(); }, ms); }
  /* la versione online; null se il file non c'è ancora */
  function scarica(){
    return o.gh("GET", "/contents/" + o.file).then(function(r){ if(r.status === 404) return null; if(!r.ok) throw r.status; return r.json(); })
      .then(function(j){ letto = Date.now(); return j ? { d: o.pulisci(JSON.parse(o.b64d(j.content || ""))), sha: j.sha } : null; });
  }
  /* unisce la versione online (r) a quella aperta qui; restituisce true se qui è cambiato qualcosa */
  function unisci(r){
    var D = o.dati(), era = U.copia(D), E = o.regole.elenco;
    U.unisci(prima, D, r.d, o.regole);
    prima = U.copia(r.d); sha = r.sha; A.sporco = !U.stessi(D, r.d, o.regole);
    if(!A.sporco) clearTimeout(timer);
    salvaLocale();
    var nuovo = D[E].length !== era[E].length || D[E].some(function(x, i){ return x.id !== era[E][i].id || !U.uguali(x, era[E][i], o.regole); });
    if(nuovo) o.unito(era);
    o.stato();
    return nuovo;
  }
  function allinea(){
    if(occupato) return inCorso || Promise.resolve();
    occupato = true;
    return (inCorso = scarica().then(function(r){
      occupato = false;
      if(r && r.sha !== sha && unisci(r)) o.avviso(o.nome + ": aggiunte le modifiche fatte su un altro dispositivo.");
      if(A.sporco) programma(600);
    }, function(e){ occupato = false; if(A.sporco) programma(o.attesa); throw e; }));
  }
  function salva(chiudo){
    if(occupato) return (inCorso || Promise.resolve()).catch(function(){});
    if(!A.sporco) return Promise.resolve();
    clearTimeout(timer); occupato = true; ultimoErr = null; o.stato("Salvo…");
    var mia = rev, inviato = U.copia(o.dati());
    var corpo = { message: o.messaggio, content: o.b64e(JSON.stringify(o.dati(), null, 1)) };
    if(sha) corpo.sha = sha;
    return (inCorso = o.gh("PUT", "/contents/" + o.file, corpo, chiudo === true).then(function(r){
      if(r.status === 409 || r.status === 422) return null;            /* il file è cambiato altrove */
      if(!r.ok) throw r.status; return r.json();
    }).then(function(j){
      if(j){
        sha = j.content && j.content.sha; prima = inviato; occupato = false; giri = 0;
        if(rev !== mia){ salvaLocale(); o.stato(); return salva(); }   /* modificato mentre salvavo: salvo di nuovo */
        A.sporco = false; salvaLocale(); o.stato(); return;
      }
      if(++giri > 5){ giri = 0; throw 409; }
      return new Promise(function(vai){ setTimeout(vai, 250 * giri); }).then(scarica).then(function(r){
        occupato = false;
        if(!r) sha = null;
        else if(r.sha !== sha && unisci(r)) o.avviso(o.nome + ": unite le modifiche fatte su un altro dispositivo.");
        return salva();
      });
    }).catch(function(e){
      occupato = false; ultimoErr = e;
      if(typeof e !== "number" || e >= 500){ o.stato("⚠ Non salvato online: riprovo da solo appena torna la linea.", true); programma(30000); }
      else o.stato(o.errore(e), true);
    }));
  }
  /* salva finché non è tutto online; se non ci riesce si ferma con { salva: errore } */
  function salvaTutto(n){
    return salva().then(function(){ if(!A.sporco) return; if((n || 0) >= 2) throw { salva: ultimoErr }; return salvaTutto((n || 0) + 1); });
  }

  A.cambiato = function(){ A.sporco = true; rev++; salvaLocale(); o.stato(); programma(o.attesa); };
  A.salvaLocale = salvaLocale;
  /* apertura: subito la copia di questo browser (con le modifiche rimaste indietro, se ce ne sono), poi quella online */
  A.apri = function(){
    var c = null, indietro = false;
    try { c = JSON.parse(localStorage.getItem(o.loc) || "null"); } catch(_){}
    if(c && c.d){
      o.metti(o.pulisci(c.d)); sha = c.sha || null; A.sporco = indietro = !!c.sporco;
      prima = c.prima || (c.sporco ? null : U.copia(o.dati())); o.disegna();
    }
    o.stato("Scarico l'elenco…"); occupato = true;
    return (inCorso = scarica().then(function(r){
      occupato = false;
      if(!r){ sha = null; prima = null; }
      else if(r.sha !== sha) unisci(r);
      else if(!A.sporco && !U.stessi(o.dati(), r.d, o.regole)){ prima = r.d; A.sporco = indietro = true; }   /* copia vecchia di questo browser, con modifiche mai arrivate online */
      salvaLocale(); o.stato();
      if(A.sporco && indietro) o.avviso(o.nome + ": riprese le modifiche rimaste su questo dispositivo.");
      if(A.sporco) programma(300);
      return o.dopo ? o.dopo() : undefined;
    }).catch(function(e){ occupato = false; o.stato(o.errore(e), true); if(A.sporco) programma(30000); }));
  };
  /* prima di pubblicare: tutto salvato e l'elenco più recente, così sul sito finisce anche quello che ha aggiunto l'altro dispositivo */
  A.aggiornato = function(){
    return salvaTutto().then(function(){ return allinea().catch(function(e){ throw { salva: e }; }); }).then(function(){ return salvaTutto(); });
  };

  window.addEventListener("beforeunload", function(e){ if(A.sporco && !window.TCJ_SCOLLEGO){ salva(true); e.preventDefault(); e.returnValue = ""; } });
  window.addEventListener("pagehide", function(){ if(A.sporco && !window.TCJ_SCOLLEGO) salva(true); });
  function torna(){ if(!o.token() || window.TCJ_SCOLLEGO) return; if(A.sporco) salva(); else if(Date.now() - letto > 5000) allinea().catch(function(){}); }
  document.addEventListener("visibilitychange", function(){ if(!document.hidden) torna(); else if(A.sporco && o.token() && !window.TCJ_SCOLLEGO) salva(true); });
  window.addEventListener("online", torna);
  (window.tcjMasterSospesi = window.tcjMasterSospesi || []).push({ nome: o.nome, sporco: function(){ return A.sporco; }, salva: function(){ return salvaTutto().catch(function(){}); } });   /* «Scollega questo dispositivo»: js/master-accesso.js */
  return A;
};
