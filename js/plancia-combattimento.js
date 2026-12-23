/* Plancia Behemoth: combattimento.
   - pulsanti laterali Infuriato / Aethercaricato, con le conseguenze di ogni stato;
   - attacchi del Behemoth (costo, dadi, quando si possono usare; + bonus FOR da infuriato);
   - PV di ogni parte su due barre (mirato e lacerante) e scudo da aethercaricato;
   - stordimento: un'unica barra per tutto il mostro (sulla testa ×1,5), soglia 3 × COST che sale del 5% a ogni stordimento.
   Dati in dati/behemoth-combattimento.js. Stato salvato dentro plState[id] (cb), come il resto della Plancia. */

function plcCb(s){
  if(!s.cb) s.cb = { furia:false, aether:false, pp:{}, st:{ d:0, n:0 } };
  if(!s.cb.pp) s.cb.pp = {};
  if(!s.cb.st) s.cb.st = { d:0, n:0 };
  if(!s.cb.lv) s.cb.lv = 1;
  if(!s.cb.log) s.cb.log = [];
  if(!s.cb.ev) s.cb.ev = [];
  if(!s.cb.dado) s.cb.dado = {};
  if(s.cb.ca == null) s.cb.ca = plcCaInizio(s);
  if(s.cb.scudoOn == null && plcScheda(s).scudoIniziale) s.cb.scudoOn = true;   /* es. lo Skarn parte con l'armatura */
  return s.cb;
}
function plcBeh(s){ return PL_BEHEMOTHS[s.behIndex]; }
function plcScheda(s){ return (typeof PL_COMB !== "undefined" && PL_COMB[plcBeh(s).nome]) || {}; }
function plcTaglia(s){ return (typeof PL_TAGLIE !== "undefined" && PL_TAGLIE[PL_TAGLIA[plcBeh(s).nome]]) || null; }
/* attacchi del Behemoth: Leggero e Pesante (dalla taglia) + i suoi speciali */
function plcAttacchi(s){
  var sc = plcScheda(s), out = [];
  if(plcTaglia(s)){
    out.push({ n: "Leggero", c: 1, d: "L", q: "sempre", note: sc.leggeri ? "Es.: " + sc.leggeri + "." : "", rot: sc.rotL, colpi: sc.colpiL, base: true });
    /* Pesante (22/12): 2 dadi a ogni livello, così vale quanto due Leggeri; i leggendari (D20) partono da 2 dadi e ne aggiungono 1 a livello */
    out.push({ n: "Pesante", c: 2, d: "2P", perLv: plcLeggendario(s) ? 1 : 2, q: "sempre", note: sc.pesanti ? "Es.: " + sc.pesanti + "." : "", rot: sc.rotP, base: true });
  }
  /* colpiParte: tanti colpi quanti pezzi di quella parte sono ancora interi (es. 7 aculei del Quillshot, 25/11) */
  return out.concat((sc.speciali || []).map(function(x){
    if(!x.colpiParte) return x;
    var n = Math.max(0, x.colpiParte.n - Math.min(x.colpiParte.n, plcRotteN(s, x.colpiParte.p)));
    var y = Object.assign({}, x, { colpi: n, colpiZero: n === 0 ? x.colpiParte.p : null });
    if(x.colpiFuria) y.colpiFuria = n * 2;
    return y;
  }));
}
function plcPvMax(s){ return plPvMassimi(plcBeh(s), s); }
/* testa = dove va lo stordimento: "Testa", oppure la parte frontale indicata nella scheda (sc.testa) */
function plcIsTesta(label, s){ var sc = s ? plcScheda(s) : null; return sc && sc.testa ? label === sc.testa : /^testa/i.test(label); }
/* parti "sovrastanti" (corno sopra la testa, antenne, gemma sulla coda…): 5% mirato e 1% lacerante */
var PLC_PERC_SOPRA = { mir: 5, lac: 1 };
function plcSovrastante(s, label){
  if(!/^(corno|corna|antenna|gemma)/i.test(label)) return false;
  var dm = PL_DROPS[plcBeh(s).nome]; if(!dm) return false;
  return dm.p.some(function(p){ return /^(testa|coda)/i.test(p.l); }) && !plcIsTesta(label, s);
}

/* percentuali di una parte: scheda del Behemoth, altrimenti regola generale */
function plcPerc(s, label){
  var sc = plcScheda(s);
  if(sc && sc.pvFissi && sc.pvFissi[label]) return { mir: 1, lac: sc.pvFissi[label].lac ? 1 : 0 };
  if(sc && sc.perc && sc.perc[label]) return sc.perc[label];
  if(sc && sc.cornaSuTesta){
    var dtc = PL_DROPS[plcBeh(s).nome], tt = dtc && dtc.p.filter(function(p){ return plcIsTesta(p.l, s); })[0];
    if(tt){
      var cat0 = (sc.cat && typeof PL_CATEGORIE !== "undefined" && PL_CATEGORIE[sc.cat] && PL_CATEGORIE[sc.cat].perc) || PL_PERC_DEF, pt = (sc.perc && sc.perc[tt.l]) || cat0.testa;
      if(label === sc.cornaSuTesta) return { mir: pt.mir * 0.75, lac: 0 };
      if(label === tt.l) return { mir: pt.mir * 0.75, lac: pt.lac };
    }
  }
  if(sc && sc.cornaTesta === label){ var dt = PL_DROPS[plcBeh(s).nome], t = dt && dt.p.filter(function(p){ return plcIsTesta(p.l, s); })[0]; if(t) return plcPerc(s, t.l); }
  if(plcSovrastante(s, label)) return PLC_PERC_SOPRA;
  var cat = (sc && sc.cat && typeof PL_CATEGORIE !== "undefined" && PL_CATEGORIE[sc.cat] && PL_CATEGORIE[sc.cat].perc) || PL_PERC_DEF;
  return plcIsTesta(label, s) ? cat.testa : cat.altro;
}
/* corna del Koshai (sc.cornaTesta): nascono con l'aethercarica copiando le barre della testa e la coprono;
   rotte, il Behemoth esce dall'aethercarica e la testa resta com'era (25/11) */
function plcCornaNascono(s, cb){
  var sc = plcScheda(s), dm = PL_DROPS[plcBeh(s).nome]; if(!sc || !sc.cornaTesta || !dm) return;
  var it = -1, ic = -1; dm.p.forEach(function(p, i){ if(plcIsTesta(p.l, s)) it = i; if(p.l === sc.cornaTesta) ic = i; });
  if(ic < 0) return;
  var t = it >= 0 ? (cb.pp[it + "-0"] || {}) : {};
  cb.pp[ic + "-0"] = { mir: t.mir || 0, lac: t.lac || 0, sc: 0, rotta: false };
}
function plcMaxParte(s, label, tipo){
  var scF = plcScheda(s); if(scF && scF.pvFissi && scF.pvFissi[label]) return scF.pvFissi[label][tipo] || 0;   /* PV fissi (es. 20 per aculeo del Quillshot) */ return Math.ceil(plPv(plcBeh(s), s.mult) * plcPerc(s, label)[tipo] / 100); }

/* soglie di stordimento (28/11): 3 × COST, poi +5% dell'ultima a ogni stordimento, per difetto */
function plcSoglia(s, n){
  var t = plcBeh(s).stats.COST * 3;
  for(var i = 0; i < n; i++) t = Math.floor(t * 1.05);
  return t;
}

/* PV attuali del Behemoth (la casella "Attuali" della Plancia) */
function plcPvCur(s){
  var v = parseInt(s.pvCurrent, 10);
  return isNaN(v) ? plcPvMax(s) : v;
}
function plcTogliPv(s, n){
  if(n <= 0) return;
  s.pvCurrent = String(Math.max(0, plcPvCur(s) - n));
}

/* ---------- stati ---------- */
function plcFuria(id){
  var cb = plcCb(plState[id]); cb.furia = !cb.furia;
  if(typeof sfxPlay === "function") sfxPlay(cb.furia ? "on" : "off");
  plRender();
}
function plcAether(id){
  var s = plState[id], cb = plcCb(s); cb.aether = !cb.aether;
  /* lo scudo si rigenera ogni volta che il Behemoth si carica */
  Object.keys(cb.pp).forEach(function(k){ cb.pp[k].sc = 0; });
  if(cb.aether) plcCornaNascono(s, cb);
  if(typeof sfxPlay === "function") sfxPlay(cb.aether ? "on" : "off");
  plRender();
}

/* ---------- colpi alle parti ---------- */
function plcPP(cb, key){ if(!cb.pp[key]) cb.pp[key] = { mir:0, lac:0, sc:0, rotta:false }; return cb.pp[key]; }

/* applica il danno allo scudo, se c'è; restituisce il danno che passa alla parte */
/* scudo: true = tutte le parti; un elenco = solo quelle parti (es. ["Testa","Coda"]) */
/* lo scudo è attivo: da aethercaricato, oppure (sc.scudoSpeciale) quando ha usato lo speciale che lo crea */
function plcScudoOn(cb, sc){ return !!(sc && sc.scudo && (sc.scudoSpeciale ? cb.scudoOn : cb.aether)); }
function plcScudoOff(id){ var cb = plcCb(plState[id]); cb.scudoOn = false; plRender(); }
function plcHaScudo(sc, label){ return !!(sc && sc.scudo && (sc.scudo === true || sc.scudo.indexOf(label) >= 0)); }
function plcScudo(s, cb, p, n, label){
  var sc = plcScheda(s);
  if(!plcScudoOn(cb, sc) || !plcHaScudo(sc, label)) return n;
  var resto = PL_SCUDO - (p.sc || 0);
  if(resto <= 0) return n;
  var preso = Math.min(resto, n);
  p.sc = (p.sc || 0) + preso;
  return n - preso;
}

function plcColpo(id, i, k, tipo){
  var s = plState[id], cb = plcCb(s), dm = PL_DROPS[plcBeh(s).nome];
  if(!dm || !dm.p[i]) return;
  var inp = document.getElementById("plc-in-" + id + "-" + i + "-" + k);
  var n = inp ? parseInt(inp.value, 10) : NaN;
  if(isNaN(n) || n <= 0){ if(inp) inp.focus(); return; }
  var label = dm.p[i].l, key = i + "-" + k, p = plcPP(cb, key);
  var passa = plcScudo(s, cb, p, n, label);
  /* corna sopra la testa (sc.cornaSuTesta, 25/11): il mirato sulla testa rompe prima le corna, poi la testa */
  var scT = plcScheda(s);
  if(tipo === "mir" && scT && scT.cornaSuTesta && plcIsTesta(label, s) && !p.rotta){
    var ic = -1; dm.p.forEach(function(q, j){ if(q.l === scT.cornaSuTesta) ic = j; });
    var pc = ic >= 0 ? plcPP(cb, ic + "-0") : null;
    if(pc && !pc.rotta){
      var maxc = plcMaxParte(s, scT.cornaSuTesta, "mir"), entra = Math.min(passa, Math.max(0, maxc - (pc.mir || 0)));
      pc.mir = (pc.mir || 0) + entra; plcTogliPv(s, entra); passa -= entra;
      if(pc.mir >= maxc){
        pc.rotta = true; s.brokenParts[ic] = Math.min(dm.p[ic].q, (s.brokenParts[ic] || 0) + 1);
        if(typeof sfxPlay === "function") sfxPlay("crack");
      }
      if(passa <= 0){ plRender(); return; }
    }
  }

  if(tipo === "sto"){
    /* stordente (28/11): vale su qualsiasi parte e va in un'unica barra; sulla testa conta ×1,5 (per eccesso) */
    var scS = plcScheda(s), suTesta = plcIsTesta(label, s) || (scS && scS.cornaTesta === label);
    cb.st.d += suTesta ? Math.ceil(passa * 1.5) : passa;
    var stordito = false;
    while(cb.st.d >= plcSoglia(s, cb.st.n)){ cb.st.d -= plcSoglia(s, cb.st.n); cb.st.n++; stordito = true; }
    plcTogliPv(s, passa);
    if(stordito){ cb.ultimoStord = Date.now(); if(typeof sfxPlay === "function") sfxPlay("crack"); }
  } else if(!p.rotta){
    p[tipo] = (p[tipo] || 0) + passa;
    plcTogliPv(s, passa);
    if(p[tipo] >= plcMaxParte(s, label, tipo)){
      p.rotta = true;
      s.brokenParts[i] = Math.min(dm.p[i].rg ? 999 : dm.p[i].q, (s.brokenParts[i] || 0) + 1);
      if(typeof sfxPlay === "function") sfxPlay("crack");
      var scC = plcScheda(s);
      if(scC && scC.cornaTesta === label && cb.aether){ cb.aether = false; plcLog(cb, { t: "Corna rotte: esce dall'aethercarica", f: "", dadi: [], note: [], tot: "✦" }); }
    }
  } else {
    plcTogliPv(s, passa);
  }
  plRender();
}

function plcRipara(id, i, k){
  var s = plState[id], cb = plcCb(s), key = i + "-" + k, p = cb.pp[key];
  if(!p) return;
  if(p.rotta) s.brokenParts[i] = Math.max(0, (s.brokenParts[i] || 0) - 1);
  delete cb.pp[key];
  if(typeof sfxPlay === "function") sfxPlay("mend");
  plRender();
}
function plcStordReset(id){ var cb = plcCb(plState[id]); cb.st = { d:0, n:0 }; plRender(); }

/* ---------- disegno ---------- */
function plcBarra(val, max, col, etichetta){
  var resto = Math.max(0, max - val), pct = max ? Math.round(resto / max * 100) : 0;
  return "<div class='plc-bar'><span class='plc-bl' style='color:" + col + "'>" + etichetta + "</span>"
    + "<div class='plc-bt'><div class='plc-bf' style='width:" + pct + "%;background:" + col + "'></div></div>"
    + "<span class='plc-bn'>" + resto + "<i>/" + max + "</i></span></div>";
}

/* ---------- cariche aetheriche del Behemoth (24/11) ----------
   Parte con 1 carica (25/11). +1 per ogni Slayer che colpisce, massimo 5. Ogni speciale costa 1 carica.
   Con 5 cariche può spenderle tutte per entrare in aethercarica.
   La furia invece arriva dai PV: si sblocca al 75% e al 30%. */
var PLC_CA_MAX = 5, PLC_CA_AETHER = 5;
/* i leggendari hanno 10 cariche, partono con 3; la mossa finale ne costa 10 */
function plcLeggendario(s){ return typeof PL_TAGLIA !== "undefined" && PL_TAGLIA[plcBeh(s).nome] === "leggendaria"; }
function plcCaMax(s){ var sc = plcScheda(s); return sc.caMax || (plcLeggendario(s) ? 10 : PLC_CA_MAX); }
/* tutti i Behemoth partono con 1 carica (25/11); i leggendari con 3 */
function plcCaInizio(s){ var sc = plcScheda(s); return sc.caInizio != null ? sc.caInizio : (plcLeggendario(s) ? 3 : 1); }
function plcEntraAether(id){
  var s = plState[id], cb = plcCb(s); if(cb.ca < PLC_CA_AETHER) return;
  cb.ca -= PLC_CA_AETHER; cb.aether = true;
  Object.keys(cb.pp).forEach(function(k){ cb.pp[k].sc = 0; });
  plcCornaNascono(s, cb);
  plcLog(cb, { t: "Entra in aethercarica", f: "", dadi: [], note: ["spese 5 cariche"], tot: "✦" });
  if(typeof sfxPlay === "function") sfxPlay("crack");
  plRender();
}
/* ogni speciale costa 1 carica (24/11).
   Leggero, Pesante, effetti passivi (—) e attacchi finali non costano cariche. */
function plcCostoCa(a){
  if(a.ca != null) return a.ca;
  if(a.base || a.fin || typeof a.c !== "number") return 0;
  return 1;
}
function plcUsa(id, k){
  var s = plState[id], cb = plcCb(s), a = plcAttacchi(s)[k]; if(!a) return;
  var costo = plcCostoCa(a); cb.ca = Math.max(0, cb.ca - costo);
  if(a.scudo){ cb.scudoOn = true; Object.keys(cb.pp).forEach(function(q){ cb.pp[q].sc = 0; }); }
  /* ripara: lo speciale ricostruisce una parte rotta (es. l'armatura del dorso dello Skarn); il loot già preso resta */
  if(a.ripara){ var dmR = PL_DROPS[plcBeh(s).nome]; if(dmR) dmR.p.forEach(function(p, i){ if(p.l !== a.ripara) return; Object.keys(cb.pp).forEach(function(q){ if(q.indexOf(i + "-") === 0 && cb.pp[q].rotta){ delete cb.pp[q]; s.brokenParts[i] = Math.max(0, (s.brokenParts[i] || 0) - 1); } }); }); }
  if(a.evoca) plcEvNuove(s, a.evoca);
  plcLog(cb, { t: a.n, f: "", dadi: [], note: costo ? ["−" + costo + (costo === 1 ? " carica" : " cariche")] : [], tot: "✓" });
  plRender();
}
/* furia dai PV (24/11): al 75% e al 30% dei PV la furia diventa disponibile;
   il Master sceglie se attivarla subito o tenersela per dopo. */
var PLC_SOGLIE_FURIA = [75, 30];
function plcFuriaPV(s, cb){
  var pv = plcPvCur(s), max = plcPvMax(s);
  if(cb.fd == null) cb.fd = 0;
  PLC_SOGLIE_FURIA.forEach(function(p){
    var k = "f" + p;
    if(pv <= max * p / 100 && !cb[k]){ cb[k] = true; cb.fd++; plcLog(cb, { t: "Furia disponibile (" + p + "% dei PV)", f: "", dadi: [], note: [], tot: "🔥" }); }
  });
}
function plcUsaFuria(id){
  var cb = plcCb(plState[id]); if(!cb.fd) return;
  cb.fd--; cb.furia = true;
  if(typeof sfxPlay === "function") sfxPlay("on");
  plRender();
}
/* cariche segnate a mano dal Master, come quelle dei player: si clicca il pallino (25/11).
   Il pallino cliccato diventa l'ultimo acceso; non si spegne da solo.
   Con la barra piena compare «Aethercarica»: premendolo le cariche si azzerano e il Behemoth entra in aethercarica. */
function plcCaSet(id, n){
  var s = plState[id], cb = plcCb(s);
  n = Math.max(0, Math.min(plcCaMax(s), n));
  if(n === cb.ca) return;
  if(typeof sfxPlay === "function") sfxPlay(n > cb.ca ? "on" : "off");
  cb.ca = n;
  plRender();
}
function plcCaHTML(id, s, cb){
  var pips = "", max = plcCaMax(s);
  for(var i = 0; i < max; i++) pips += "<button type='button' class='plc-pip" + (i < cb.ca ? " on" : "") + "' onclick=\"plcCaSet('" + id + "'," + (i + 1) + ")\" aria-label='" + (i + 1) + (i ? " cariche" : " carica") + "' title='" + (i + 1) + "'></button>";
  var pieno = cb.ca >= PLC_CA_AETHER;
  return "<div class='plc-ca'><span class='plc-cal'>Cariche aetheriche</span><span class='plc-pips'>" + pips + "</span><b>" + cb.ca + "/" + max + "</b>"
    + (pieno && !cb.aether ? "<button class='plc-caon' onclick=\"plcEntraAether('" + id + "')\">✦ Aethercarica</button>" : "")
    + "<small>" + (plcLeggendario(s) ? "Leggendario: parte con 3 cariche, ne tiene fino a 10, la mossa finale costa 10." : "Parte con 1 carica.") + " +1 per ogni Slayer che colpisce. Ogni speciale costa 1 carica. Con 5 cariche compare «Aethercarica»: premilo e le cariche si spendono.</small></div>";
}

function plcStatiHTML(id, s, cb, sc, v){
  plcFuriaPV(s, cb);
  var bs = plcSegno(v.bFOR);
  var righe = [];
  if(cb.furia) righe.push("Ogni attacco fa i suoi dadi <b>" + bs + "</b> (bonus FOR).");
  if(cb.furia) righe.push("<b>Infuriato:</b> dura 3 round. La furia si sblocca al 75% e al 30% dei PV.");
  if(cb.aether){
    righe.push("<b>Aethercaricato:</b> dura 3 round. Dà <b>2 token</b> elementali agli Slayer a ogni colpo.");
    if(sc && sc.scudo && !sc.scudoSpeciale) righe.push((sc.scudo === true ? "Ogni parte ha" : sc.scudo.join(" e ") + " hanno") + " uno <b>scudo da " + PL_SCUDO + " PV</b>: va rotto prima di colpire la parte.");
  }
  if(plcScudoOn(cb, sc) && sc.scudoSpeciale) righe.push((sc.scudo === true ? "Ogni parte ha" : sc.scudo.join(" e ") + " hanno") + " uno <b>scudo da " + PL_SCUDO + " PV</b> (" + plEsc(sc.scudoSpeciale) + "): va rotto prima di colpire la parte. <button class='plc-lgclr' onclick=\"plcScudoOff('" + id + "')\">togli</button>");
  if(cb.furia && cb.aether && plcAttacchi(s).some(function(a){ return a.q === "entrambi"; }))
    righe.push("Infuriato e aethercaricato: si sblocca l'<b>attacco finale</b>.");
  var note = (sc && sc.note) ? "<ul class='plc-note'>" + sc.note.map(function(n){ return "<li>" + plEsc(n) + "</li>"; }).join("") + "</ul>" : "";
  var fdisp = cb.fd ? "<div class='plc-fd'><button onclick=\"plcUsaFuria('" + id + "')\">🔥 Attiva furia</button><span>" + (cb.fd > 1 ? cb.fd + " furie disponibili" : "Furia disponibile") + ": attivala ora o tienila per dopo.</span></div>" : "";
  return "<div class='plc-stati'>" + fdisp + plcCaHTML(id, s, cb) + (righe.length ? "<div class='plc-cons'>" + righe.map(function(r){ return "<div>" + r + "</div>"; }).join("") + "</div>" : "") + note + "</div>";
}

/* ---------- livello, rotture e valori in combattimento ---------- */
var PLC_LV_MAX = 6;
function plcLivello(id, n){ var cb = plcCb(plState[id]); cb.lv = Math.max(1, Math.min(PLC_LV_MAX, n)); if(plState[id].multAuto) plCambiaMult(plState[id], plMultLv(plState[id])); if(typeof sfxPlay === "function") sfxPlay("on"); plRender(); }
function plcBonus(v){ return Math.floor((v - 10) / 2); }
function plcSegno(n){ return (n >= 0 ? "+" : "−") + Math.abs(n); }

/* true se almeno una parte con quel nome è rotta */
function plcRotta(s, label){
  var dm = PL_DROPS[plcBeh(s).nome]; if(!dm) return false;
  return dm.p.some(function(p, i){ return p.l === label && (s.brokenParts[i] || 0) > 0; });
}
/* quanti pezzi di quella parte sono rotti (es. 2 zampe posteriori su 2) */
function plcRotteN(s, label){
  var dm = PL_DROPS[plcBeh(s).nome], n = 0; if(!dm) return 0;
  dm.p.forEach(function(p, i){ if(p.l === label) n += Math.min(p.q || 1, s.brokenParts[i] || 0); });
  return n;
}
/* statistiche del Behemoth con le rotture (sc.mod = { "Parte": { FOR:-2, DES:-2, mov:-2 | "meta" } }) */
function plcValori(s){
  var b = plcBeh(s), sc = plcScheda(s);
  var v = { FOR: b.stats.FOR, DES: b.stats.DES, mov: sc.mov != null ? sc.mov : null, rotte: [] };
  var dm = PL_DROPS[b.nome];
  if(dm) dm.p.forEach(function(p, i){ var c = s.brokenParts[i] || 0; if(c) v.rotte.push(p.l + (p.q > 1 || p.rg ? " ×" + c : "")); });
  if(sc && sc.mod) Object.keys(sc.mod).forEach(function(parte){
    if(!plcRotta(s, parte)) return;
    var m = sc.mod[parte], k = m.per ? Math.max(0, plcRotteN(s, parte) - (m.dopo || 0)) : 1;   /* per: il malus vale per ogni pezzo rotto (dopo: i primi N non contano) */
    if(m.FOR) v.FOR += m.FOR * k;
    if(m.DES) v.DES += m.DES * k;
    if(m.mov != null && v.mov != null) v.mov = m.mov === "meta" ? Math.ceil(v.mov / 2) : Math.max(0, v.mov + m.mov);
  });
  var cb = plcCb(s);
  if(v.mov != null && cb.furia && sc && sc.movFuria) v.mov += sc.movFuria;
  v.bFOR = plcBonus(v.FOR); v.bDES = plcBonus(v.DES);
  return v;
}

/* l'attacco si può usare? ("" se sì, altrimenti il motivo) */
function plcBlocco(s, cb, a){
  if(a.q === "furia" && !cb.furia) return "Da infuriato";
  var costo = plcCostoCa(a);
  if(a.q === "aether" && !cb.aether && !costo) return "Da aethercaricato";
  if(costo && (cb.ca || 0) < costo) return costo === 1 ? "Serve 1 carica" : "Servono " + costo + " cariche";
  if(a.q === "entrambi" && !(cb.furia && cb.aether)) return "Infuriato e aethercaricato";
  if(a.rot) for(var parte in a.rot) if(a.rot[parte] === "perde" && plcRotta(s, parte)) return parte + " rotta: non può usarlo";
  if(a.colpiZero) return a.colpiZero + ": tutti rotti";
  /* rot "minN": si perde quando sono rotti almeno N pezzi di quella parte (es. 2 tentacoli su 4 del Cronovoro) */
  if(a.rot) for(var pm in a.rot){ var mm = /^min(\d+)$/.exec(String(a.rot[pm])); if(mm && plcRotteN(s, pm) >= parseInt(mm[1], 10)) return mm[1] + " × " + pm + " rotti: non può usarlo"; }
  if(a.rot) for(var pt in a.rot) if(a.rot[pt] === "tutti"){ var dmT = PL_DROPS[plcBeh(s).nome], qT = 0; if(dmT) dmT.p.forEach(function(p){ if(p.l === pt) qT += p.q || 1; }); if(qT && plcRotteN(s, pt) >= qT) return pt + ": tutti rotti"; }
  return "";
}
/* dadi dell'attacco al livello scelto: ogni livello sopra l'1 aggiunge un dado (perLv: quanti, per il Pesante 2) */
function plcDadi(a, lv, facce, tg){
  var d = a.d || "", m = /^(\d*)\s*([LP])$/.exec(d.trim()), n, f, extra = "";
  if(m){ if(!tg) return null; n = parseInt(m[1] || "1", 10); f = tg[m[2]]; }
  else { m = /(\d+)\s*D\s*(\d+)/i.exec(d); if(!m) return null; n = parseInt(m[1], 10); f = parseInt(m[2], 10); extra = d.replace(m[0], "").trim(); }
  return { n: n + (lv - 1) * (a.perLv || 1), f: facce || f, base: f, extra: extra };
}
/* dado scelto a mano dal Master per un attacco (cb.dado[k] = facce) */
var PLC_FACCE = [4, 6, 8, 10, 12, 20];
function plcSetDado(id, k, f){ var cb = plcCb(plState[id]); f = parseInt(f, 10); if(f) cb.dado[k] = f; else delete cb.dado[k]; plRender(); }
/* modificatori dell'attacco: bonus FOR (solo da infuriato), metà danno o malus per le parti rotte */
/* nd = quanti dadi tira l'attacco: i malus delle parti rotte valgono per dado (25/11) */
function plcModAtk(s, cb, a, v, nd){
  nd = nd || 1;
  var r = { fl: 0, meta: false, q34: false, note: [] };
  if(cb.furia){ r.fl += v.bFOR; r.note.push(plcSegno(v.bFOR) + " FOR"); }   /* 28/11: il bonus FOR solo da infuriato; l'aethercarica dà 2 token */
  if(a.rot) for(var parte in a.rot){
    if(!plcRotta(s, parte)) continue;
    var e = a.rot[parte];
    if(e === "meta"){ r.meta = true; r.note.push("metà danno (" + parte + " rotta)"); }
    else if(e === "tre4"){ r.q34 = true; r.note.push("¼ di danno in meno (" + parte + " rotta)"); }
    else if(typeof e === "number"){
      /* rotPer: il malus vale per ogni pezzo rotto (es. i 4 pezzi del tronco dell'Agarus) */
      var scR = plcScheda(s), kR = scR.rotPer && scR.rotPer[parte] ? plcRotteN(s, parte) : 1;
      r.fl += e * nd * kR; r.note.push(plcSegno(e * kR) + " per dado (" + parte + (kR > 1 ? " ×" + kR : "") + " rotta)");
    }
  }
  return r;
}
function plcFormula(s, cb, a, v, k){
  var d = plcDadi(a, cb.lv, cb.dado[k], plcTaglia(s)); if(!d) return "—";
  var m = plcModAtk(s, cb, a, v, d.n);
  var nc = plcColpi(cb, a);
  return (a.colpiEvoc ? "1 per radice × " : a.colpiDado ? a.colpiDado + " × " : nc > 1 ? nc + " × " : "") + d.n + "D" + d.f + (m.fl ? " " + plcSegno(m.fl).replace("+", "+ ").replace("−", "− ") : "") + (m.meta ? " ÷2" : "") + (m.q34 ? " ×¾" : "") + (d.extra ? " " + d.extra : "");
}

function plcAttacchiHTML(id, s, cb, sc, v){
  var lista = plcAttacchi(s), tg = plcTaglia(s);
  if(!lista.length) return "";
  var rows = lista.map(function(a, k){
    var no = plcBlocco(s, cb, a), d = plcDadi(a, cb.lv, cb.dado[k], plcTaglia(s));
    var sel = d ? "<select class='plc-dsel" + (cb.dado[k] ? " on" : "") + "' title='Cambia dado' aria-label='Dado di " + plEsc(a.n) + "' onchange=\"plcSetDado('" + id + "'," + k + ",this.value)\"><option value=''>D" + d.base + "</option>"
      + PLC_FACCE.filter(function(f){ return f !== d.base; }).map(function(f){ return "<option value='" + f + "'" + (cb.dado[k] === f ? " selected" : "") + ">D" + f + "</option>"; }).join("") + "</select>" : "";
    var costo = (typeof a.c === "number") ? a.c : "—";
    return "<div class='plc-atk" + (no ? " off" : "") + (a.fin ? " fin" : "") + (a.base ? " base" : "") + "'>"
      + "<span class='plc-ac'>" + costo + "</span>"
      + "<div class='plc-ai'><div class='plc-an'>" + plEsc(a.n) + (plcCostoCa(a) ? " <span class='plc-cac' title='cariche aetheriche'>✦" + plcCostoCa(a) + "</span>" : "") + (a.fin ? " <em>attacco finale</em>" : "") + "</div>"
      + (no ? "<div class='plc-aq'>" + plEsc(no) + "</div>" : "")
      + (a.note ? "<div class='plc-anote'>" + plEsc(a.note) + "</div>" : "") + "</div>"
      + "<span class='plc-ad'>" + plEsc(plcFormula(s, cb, a, v, k)) + "</span>" + sel
      + (d && !no ? "<button class='plc-roll' title='Tira i dadi' aria-label='Tira i dadi di " + plEsc(a.n) + "' onclick=\"plcTira('" + id + "'," + k + ")\">🎲</button>" : (!no && plcCostoCa(a) ? "<button class='plc-roll plc-usa' title='Usa (spende le cariche)' onclick=\"plcUsa('" + id + "'," + k + ")\">✓</button>" : "<span class='plc-roll-x'></span>"))
      + "</div>";
  }).join("");
  var nome = plcBeh(s).nome, extra = [];
  if(typeof PL_FRENESIA !== "undefined" && PL_FRENESIA.indexOf(nome) >= 0) extra.push("Può dare Frenesia.");
  if(typeof PL_SANGUE !== "undefined" && PL_SANGUE.indexOf(nome) >= 0) extra.push("Può dare Sanguinamento.");
  var info = (sc.stati || "") + (extra.length ? " " + extra.join(" ") : "");
  return "<div class='plc-sez'><span class='pl-lbl'>Attacchi" + (sc.pa ? " · " + sc.pa + " punti azione" : "") + (tg ? " · taglia " + tg.nome.toLowerCase() + " (leggero D" + tg.L + ", pesante D" + tg.P + ")" : "") + "</span>"
    + (info.trim() ? "<div class='plc-sinfo'>" + plEsc(info.trim()) + "</div>" : "")
    + (!sc.speciali ? "<div class='plc-sinfo'>Speciali non ancora scritti.</div>" : "")
    + "<div class='plc-atks'>" + rows + "</div></div>";
}

/* colpi di un attacco: colpiFuria li cambia da infuriato (es. aculei raddoppiati) */
function plcColpi(cb, a){ var n = (cb.furia && a.colpiFuria) ? a.colpiFuria : a.colpi; return n > 1 ? n : 1; }
/* colpi a numero casuale (colpiDado: "1D2+2" = 3 o 4) */
function plcColpiTira(cb, a){
  /* colpiEvoc: un colpo per ogni evocazione di quel tipo in campo (es. radici dell'Agarus) */
  if(a.colpiEvoc) return cb.ev.filter(function(e){ return e.k === a.colpiEvoc; }).length;
  var m = a.colpiDado && /^(\d+)D(\d+)(?:\+(\d+))?$/i.exec(a.colpiDado);
  if(!m) return plcColpi(cb, a);
  return plcLancia(parseInt(m[1], 10), parseInt(m[2], 10)).reduce(function(x, y){ return x + y; }, 0) + parseInt(m[3] || "0", 10);
}

/* ---------- evocazioni: torrette, globi, cloni… (sc.evoc) ---------- */
function plcEvDef(sc, k){ return (sc && sc.evoc || []).filter(function(e){ return e.k === k; })[0]; }
/* immagini delle evocazioni: il clone usa l'immagine del Behemoth, le altre un simbolo */
var PLC_EV_ICO = { guanti: "🥊", minion: "👾", lupo: "🐺", globo: "🔮", vulcano: "🌋", torr: "🗼", madre: "🏯", recinto: "⚡", roccia: "🪨",
  viticcio: "🌿", scudoluce: "🛡️", bomba: "💣", muro: "🧱", vortice: "🌀", bolla: "🫧", dimensione: "🌑", clone: "👤", scaglia: "💥", glifo: "🔯", sfera: "🟣", rinforzo: "📯", pugno: "👊", veleno: "☠️", radice: "🌳", bollacrono: "🫧", larva: "🐛" };
function plcEvPv(s, d){ return d.pv === "terzo" ? Math.max(1, Math.ceil(plcPvCur(s) / 3)) : d.pv; }
function plcEvCrea(id, k){ if(plcEvNuove(plState[id], k) && typeof sfxPlay === "function") sfxPlay("on"); plRender(); }
/* crea le evocazioni senza ridisegnare (la usano anche gli speciali) */
function plcEvNuove(s, k){
  var cb = plcCb(s), d = plcEvDef(plcScheda(s), k); if(!d) return 0;
  /* crea può essere un numero fisso o un tiro di dado ("1D6", "2D4") */
  var quante = d.crea || 1, m = /^(\d+)D(\d+)$/i.exec(String(quante));
  /* creaParte: tante quante ne fanno i pezzi ancora interi (es. 2 zone di veleno per ogni fungo dell'Agarus) */
  if(d.creaParte){ quante = d.creaParte.per * Math.max(0, d.creaParte.n - Math.min(d.creaParte.n, plcRotteN(s, d.creaParte.p))); m = null; }
  if(m){
    var dadi = plcLancia(parseInt(m[1], 10), parseInt(m[2], 10));
    quante = dadi.reduce(function(x, y){ return x + y; }, 0);
    plcLog(cb, { t: d.n, f: m[0].toUpperCase(), dadi: dadi, note: ["quante ne crea"], tot: quante });
  }
  var pv = plcEvPv(s, d);
  for(var i = 0; i < quante; i++) cb.ev.push({ k: k, d: 0, c: 0, pv: pv, el: d.elemento ? plcElemCasuale() : null });
  return quante;
}
function plcEvColpo(id, j){
  var s = plState[id], cb = plcCb(s), e = cb.ev[j]; if(!e) return;
  var d = plcEvDef(plcScheda(s), e.k), inp = document.getElementById("plc-ev-" + id + "-" + j);
  var n = inp ? parseInt(inp.value, 10) : NaN; if(isNaN(n) || n <= 0){ if(inp) inp.focus(); return; }
  var pvMax = e.pv || plcEvPv(s, d);
  e.d = Math.min(pvMax, e.d + n);
  if(e.d >= pvMax){
    cb.ev.splice(j, 1);
    if(d.spegneAether && cb.aether){ cb.aether = false; Object.keys(cb.pp).forEach(function(k){ cb.pp[k].sc = 0; }); }
    if(d.distrutta) plcLog(cb, { t: d.n + " distrutta", f: "", dadi: [], note: [d.distrutta], tot: "✕" });
    if(typeof sfxPlay === "function") sfxPlay("crack");
  }
  plRender();
}
function plcEvCarica(id, j){
  var s = plState[id], cb = plcCb(s), e = cb.ev[j]; if(!e) return;
  var d = plcEvDef(plcScheda(s), e.k); e.c = Math.min(d.cariche, e.c + 1);
  if(e.c >= d.cariche && typeof sfxPlay === "function") sfxPlay("crack");
  plRender();
}
function plcEvDel(id, j){ var cb = plcCb(plState[id]); cb.ev.splice(j, 1); plRender(); }

function plcEvHTML(id, s, cb, sc){
  if(!sc || !sc.evoc || !sc.evoc.length) return "";
  var crea = sc.evoc.map(function(d){
    var pv = d.pv === "terzo" ? "⅓ PV" : d.pv ? d.pv + " PV" : "";
    return "<button class='plc-evadd' onclick=\"plcEvCrea('" + id + "','" + d.k + "')\">" + (PLC_EV_ICO[d.k] || "✦") + " + " + plEsc(d.n) + ((d.crea && d.crea !== 1) ? " ×" + d.crea : "") + " <small>" + pv + "</small></button>";
  }).join("");
  var note = sc.evoc.map(function(d){ return d.note ? "<div><b>" + plEsc(d.n) + ":</b> " + plEsc(d.note) + "</div>" : ""; }).join("");
  return "<div class='plc-sez'><span class='pl-lbl'>Evocazioni</span><div class='plc-help'>Compaiono da sole quando usi lo speciale che le crea; con questi pulsanti le aggiungi a mano. Le trovi accanto al mostro, nella colonna di destra.</div>"
    + "<div class='plc-evbar'>" + crea + "</div><div class='plc-help'>" + note + "</div></div>";
}
/* le evocazioni in campo, attaccate al mostro (colonna destra) */
function plcEvCampoHTML(id, s, cb, sc){
  if(!cb.ev.length) return "";
  var beh = plcBeh(s);
  var lista = cb.ev.map(function(e, j){
    var d = plcEvDef(sc, e.k); if(!d) return "";
    var pvMax = e.pv || plcEvPv(s, d), senzaPv = !pvMax;
    var nomeEv = plEsc(d.n) + (e.el ? " <b style='color:" + plcElemColore(e.el) + "'>" + e.el + "</b>" : "");
    var img = e.k === "clone" && typeof behIco === "function" ? "<span class='plc-evimg clone'>" + behIco(beh.nome) + "</span>" : "<span class='plc-evimg'>" + (PLC_EV_ICO[e.k] || "✦") + "</span>";
    var car = d.cariche ? "<div class='plc-evc'>" + (e.c >= d.cariche ? "<b>" + plEsc(d.piena || "pronta") + "</b>" : "Round " + e.c + "/" + d.cariche)
      + (e.c < d.cariche ? " <button onclick=\"plcEvCarica('" + id + "'," + j + ")\">+1 round</button>" : "") + "</div>" : "";
    if(senzaPv) return "<div class='plc-ev'" + (e.el ? " style='border-color:" + plcElemColore(e.el) + "'" : "") + "><div class='plc-evtop'>" + img + "<div class='plc-pn'>" + nomeEv + "</div></div>" + car
      + "<div class='plc-cmd'><button class='plc-fix' title='Togli' onclick=\"plcEvDel('" + id + "'," + j + ")\">✕ togli</button></div></div>";
    return "<div class='plc-ev'><div class='plc-evtop'>" + img + "<div class='plc-pn'>" + nomeEv + "</div></div>" + plcBarra(e.d, pvMax, "#9fd8ff", "PV") + car
      + "<div class='plc-cmd'><input id='plc-ev-" + id + "-" + j + "' type='text' inputmode='numeric' placeholder='Danni' onkeydown=\"if(event.key==='Enter'){event.preventDefault();plcEvColpo('" + id + "'," + j + ")}\">"
      + "<button class='plc-hit' onclick=\"plcEvColpo('" + id + "'," + j + ")\">Colpisci</button>"
      + "<button class='plc-fix' title='Togli' onclick=\"plcEvDel('" + id + "'," + j + ")\">✕</button></div></div>";
  }).join("");
  return "<div class='plc-sez plc-campo'><span class='pl-lbl' style='display:flex;justify-content:space-between;align-items:center'>In campo con lui <button class='pl-dcreset' onclick=\"plcEvTutte('" + id + "')\">Togli tutto</button></span><div class='plc-evgrid'>" + lista + "</div></div>";
}
function plcEvTutte(id){ plcCb(plState[id]).ev = []; plRender(); }

/* elemento a caso tra i sei (il neutro non vale) */
var PLC_ELEMENTI = ["Glaciale", "Ardente", "Folgorante", "Terrestre", "Radiante", "Oscuro"];
function plcElemCasuale(){ return PLC_ELEMENTI[Math.floor(Math.random() * PLC_ELEMENTI.length)]; }
function plcElemColore(el){ var x = (typeof PL_ELEMENTS !== "undefined" ? PL_ELEMENTS : []).filter(function(e){ return e.k === el; })[0]; return x ? x.c : "#ddd"; }

/* ---------- zona dei dadi ---------- */
function plcLancia(n, f){ var r = []; for(var i = 0; i < n; i++) r.push(1 + Math.floor(Math.random() * f)); return r; }
function plcLog(cb, voce){ cb.log = [voce]; }   /* si vede solo l'ultimo tiro, non quelli prima */
function plcTira(id, k){
  var s = plState[id], cb = plcCb(s), lista = plcAttacchi(s); if(!lista[k]) return;
  var a = lista[k], v = plcValori(s), d = plcDadi(a, cb.lv, cb.dado[k], plcTaglia(s)); if(!d) return;
  if(a.colpiEvoc && !cb.ev.some(function(e){ return e.k === a.colpiEvoc; })){ plcLog(cb, { t: a.n, f: "", dadi: [], note: ["niente in campo"], tot: "0" }); plRender(); return; }
  var costo = plcCostoCa(a); if(costo) cb.ca = Math.max(0, cb.ca - costo);
  if(a.evoca) plcEvNuove(s, a.evoca);
  var m = plcModAtk(s, cb, a, v, d.n), colpi = plcColpiTira(cb, a), tutti = [], tots = [];
  if(costo) m.note = m.note.concat(["−" + costo + (costo === 1 ? " carica" : " cariche")]);
  /* attacchi a più colpi: ogni colpo si tira (e si schiva) a parte */
  for(var c = 0; c < colpi; c++){
    var dadi = plcLancia(d.n, d.f), tot = dadi.reduce(function(x, y){ return x + y; }, 0);
    if(m.meta) tot = Math.ceil(tot / 2);
    if(m.q34) tot = Math.ceil(tot * 3 / 4);
    tots.push(Math.max(0, tot + m.fl)); tutti.push("[" + dadi.join(", ") + "]");
  }
  if(a.elemCasuale) m.note = m.note.concat(["elemento: " + plcElemCasuale()]);
  /* rimbalzo: il Behemoth subisce lo stesso danno che fa (es. sfere della Codata traumatica) */
  /* cura: il Behemoth recupera i PV tirati */
  if(a.cura){ var cur = tots.reduce(function(x, y){ return x + y; }, 0); s.pvCurrent = String(Math.min(plcPvMax(s), plcPvCur(s) + cur)); m.note = m.note.concat(["il Behemoth recupera " + cur + " PV"]); }
  if(a.rimbalzo){ var dann = tots.reduce(function(x, y){ return x + y; }, 0); plcTogliPv(s, dann); m.note = m.note.concat(["anche il Behemoth perde " + dann + " PV"]); }
  plcLog(cb, { t: a.n, f: (colpi > 1 ? colpi + " × " : "") + d.n + "D" + d.f, dadi: tutti, note: m.note, tot: tots.join(" · "), extra: d.extra });
  if(typeof sfxPlay === "function") sfxPlay("click");
  plRender();
}
function plcTiraD20(id){
  var cb = plcCb(plState[id]), r = plcLancia(1, 20);
  plcLog(cb, { t: "Tiro libero", f: "1D20", dadi: r, note: [], tot: r[0] });
  if(typeof sfxPlay === "function") sfxPlay("click");
  plRender();
}
function plcLogClear(id){ plcCb(plState[id]).log = []; plRender(); }

function plcDadiHTML(id, s, cb, sc, v){
  var liv = "";
  for(var n = 1; n <= PLC_LV_MAX; n++) liv += "<button class='plc-lv" + (cb.lv === n ? " on" : "") + "' onclick=\"plcLivello('" + id + "'," + n + ")\" aria-pressed='" + (cb.lv === n) + "'>" + n + "</button>";
  var rows = cb.log.map(function(l, i){
    return "<div class='plc-lg" + (i === 0 ? " new" : "") + "'><span class='plc-lgt'>" + plEsc(l.t) + " <i>" + l.f + (l.extra ? " " + plEsc(l.extra) : "") + "</i></span>"
      + "<span class='plc-lgd'>" + (!l.dadi.length ? "" : typeof l.dadi[0] === "string" ? l.dadi.join(" ") : "[" + l.dadi.join(", ") + "]") + (l.note.length ? " " + plEsc(l.note.join(", ")) : "") + "</span>"
      + "<b class='plc-lgn'>" + l.tot + "</b></div>";
  }).join("");
  var val = "<div class='plc-val'>"
    + "<span>FOR <b>" + v.FOR + "</b> (" + plcSegno(v.bFOR) + ")</span>"
    + "<span>DES <b>" + v.DES + "</b> (" + plcSegno(v.bDES) + ")</span>"
    + (v.mov != null ? "<span>Movimento <b>" + v.mov + "</b></span>" : "")
    + "</div>"
    + (v.rotte.length ? "<div class='plc-rotte'>Parti rotte: " + plEsc(v.rotte.join(", ")) + "</div>" : "");
  return "<div class='plc-sez plc-dadi'><span class='pl-lbl'>Livello e dadi</span>"
    + "<div class='plc-lvrow'><span>Livello</span>" + liv + "<small>Per Slayer di livello " + PL_LV_SLAYER[cb.lv] + ". Ogni livello aggiunge un dado agli attacchi (" + (plcLeggendario(s) ? "1 anche" : "2") + " al Pesante e agli speciali a colpo singolo)" + (s.multAuto ? " e alza i PV consigliati: ora ×" + plMultTx(s.mult) : "") + ".</small></div>"
    + val
    + "<div class='plc-lgbar'><button class='plc-d20' onclick=\"plcTiraD20('" + id + "')\">🎲 1D20</button>"
    + (cb.log.length ? "<button class='plc-lgclr' onclick=\"plcLogClear('" + id + "')\">pulisci</button>" : "<small>Premi 🎲 accanto a un attacco: conta da solo livello, stati e parti rotte.</small>") + "</div>"
    + (rows ? "<div class='plc-log'>" + rows + "</div>" : "")
    + "</div>";
}

/* posizione di una parte sulla "sagoma" del Behemoth, vista dall'alto:
   righe 1 corna · 2 testa · 3 arti anteriori · 4 ali e dorso · 5 arti posteriori · 6 coda · 7 punta della coda;
   colonne 1 sinistra · 2 centro · 3 destra */
function plcPos(label, k, q){
  var l = label.toLowerCase(), lato = (k % 2 === 0) ? 1 : 3;
  if(/^(corna|corno|antenna)/.test(l)) return { r: 1, c: 2 };
  if(/^testa/.test(l)) return { r: 2, c: 2 };
  if(/^zanna/.test(l)) return { r: 2, c: lato };
  if(/massiccio/.test(l)) return { r: 3, c: 1 };
  if(/liana/.test(l)) return { r: 3, c: 3 };
  if(/^(chela|falce|braccio|guanti)/.test(l) || /anteriore/.test(l)) return { r: 3, c: lato };
  if(/^ala/.test(l)) return { r: 4, c: lato };
  if(/posteriore/.test(l)) return { r: 5, c: lato };
  if(/^sacca/.test(l)) return { r: k < 2 ? 3 : 5, c: lato };
  if(/^(zampa|arto|tentacolo)/.test(l)){
    if(q === 2) return { r: 5, c: lato };
    if(q === 6) return { r: 3 + Math.floor(k / 2), c: lato };
    if(/^tentacolo/.test(l)) return { r: k < 2 ? 5 : 6, c: lato };
    return { r: k < 2 ? 3 : 5, c: lato };
  }
  if(/^fungo/.test(l)) return { r: 4, c: q === 3 ? k + 1 : 2 };
  if(/^gemma/.test(l)) return { r: 7, c: 2 };
  if(/^coda/.test(l)) return { r: 6, c: 2 };
  return { r: 4, c: 2 };
}

/* nome breve di una parte doppia: anteriore / posteriore, sinistra / destra */
function plcNomeLato(label, pos, q, k){
  if(pos.c === 2) return " " + (k + 1);
  var l = label.toLowerCase(), lato = pos.c === 1 ? "sx" : "dx", fila = "";
  if(/^(zampa|sacca|arto)/.test(l) && !/anteriore|posteriore/.test(l) && q >= 4)
    fila = q === 6 ? [" ant.", " centr.", " post."][Math.floor(k / 2)] : (pos.r <= 3 ? " ant." : " post.");
  if(/^tentacolo/.test(l)) fila = pos.r <= 5 ? " alto" : " basso";
  return fila + " " + lato;
}

function plcPartiHTML(id, s, cb, sc){
  var dm = PL_DROPS[plcBeh(s).nome];
  if(!dm || !dm.p.length) return "";
  var C = PL_COLORI, celle = {}, elenco = "";
  dm.p.forEach(function(part, i){
    var q = part.rg ? 1 : part.q, c = s.brokenParts[i] || 0, mx = part.rg ? 999 : part.q;
    /* elenco sotto la sagoma: loot, parti rotte, effetto di rottura */
    var ctrl = "<div class='pl-dcstep plc-gstep'><button onclick=\"plPartStep('" + id + "'," + i + ",-1)\"" + (c <= 0 ? " disabled" : "") + ">−</button><span>" + c + " <i>" + (part.rg ? "♻" : "/" + part.q) + "</i></span><button onclick=\"plPartStep('" + id + "'," + i + ",1)\"" + (c >= mx ? " disabled" : "") + ">+</button></div>";
    var fl = (part.cd ? " <span class='pl-dcfl c' title='condizionale'>⚡</span>" : "") + (part.rg ? " <span class='pl-dcfl r' title='si rigenera'>♻</span>" : "");
    var rott = (sc.rottura && sc.rottura[part.l]) ? "<div class='plc-rott'>Se si rompe: " + plEsc(sc.rottura[part.l]) + "</div>" : "";
    elenco += "<div class='plc-grp" + (c ? " ha-rotte" : "") + "'><div class='plc-gh'><div class='plc-gt'><b>" + plEsc(part.l) + (part.q > 1 ? " ×" + part.q : "") + "</b>" + fl
      + "<div class='plc-gl'>" + plEsc(part.m) + (part.y > 1 ? " <b>×" + part.y + "</b>" : "") + " " + plRar(part.r) + "</div></div>" + ctrl + "</div>" + rott + "</div>";
    /* riquadri sulla sagoma, uno per ogni parte */
    var testa = plcIsTesta(part.l, s) || (sc && sc.cornaTesta === part.l), conLac = plcPerc(s, part.l).lac > 0;
    for(var k = 0; k < q; k++){
      var key = i + "-" + k, p = cb.pp[key] || { mir:0, lac:0, sc:0, rotta:false };
      var pos = plcPos(part.l, k, q);
      var nome = part.l + (q > 1 ? plcNomeLato(part.l, pos, q, k) : "");
      var barre = plcBarra(p.mir, plcMaxParte(s, part.l, "mir"), C.mir, "Mir.")
                + (conLac ? plcBarra(p.lac, plcMaxParte(s, part.l, "lac"), C.lac, "Lac.") : "");
      if(plcScudoOn(cb, sc) && plcHaScudo(sc, part.l) && !p.rotta) barre = plcBarra(p.sc || 0, PL_SCUDO, C.scudo, "Scudo") + barre;
      if(testa) barre += plcBarra(cb.st.d, plcSoglia(s, cb.st.n), C.sto, "Stord. (tutto il mostro)");
      var idIn = "plc-in-" + id + "-" + i + "-" + k;
      var btn = function(tipo, nomeT, tit){ return "<button class='plc-hit " + tipo + "' title='" + tit + "' onclick=\"plcColpo('" + id + "'," + i + "," + k + ",'" + tipo + "')\">" + nomeT + "</button>"; };
      var comandi = "<div class='plc-cmd'><input id='" + idIn + "' type='text' inputmode='numeric' placeholder='Danni' aria-label='Danni a " + plEsc(nome) + "' onkeydown=\"if(event.key==='Enter'){event.preventDefault();plcColpo('" + id + "'," + i + "," + k + ",'mir')}\">"
        + (p.rotta ? "" : btn("mir", "M", "Mirato") + (conLac ? btn("lac", "L", "Lacerante") : ""))
        + btn("sto", "S", testa ? "Stordente (sulla testa conta +50%)" : "Stordente")
        + "<button class='plc-fix' title='Riporta la parte integra' onclick=\"plcRipara('" + id + "'," + i + "," + k + ")\">↺</button></div>";
      var stord = (testa && cb.st.n) ? "<div class='plc-stn'>Stordito " + cb.st.n + (cb.st.n === 1 ? " volta" : " volte") + " · soglia " + plcSoglia(s, cb.st.n) + " <button onclick=\"plcStordReset('" + id + "')\">azzera</button></div>" : "";
      var cella = pos.r + "-" + pos.c;
      (celle[cella] = celle[cella] || []).push("<div class='plc-part" + (p.rotta ? " rotta" : "") + (testa ? " testa" : "") + "'><div class='plc-pn'>" + plEsc(nome) + (p.rotta ? " <span class='plc-rb'>ROTTA</span>" : "") + "</div>"
        + barre + stord + comandi + "</div>");
    }
  });
  var mappa = "";
  for(var r = 1; r <= 7; r++){
    var riga = "", piena = false;
    for(var c2 = 1; c2 <= 3; c2++){ var x = celle[r + "-" + c2]; if(x) piena = true; riga += "<div class='plc-cella c" + c2 + "'>" + (x ? x.join("") : "") + "</div>"; }
    if(piena) mappa += "<div class='plc-riga r" + r + "'>" + riga + "</div>";
  }
  var leg = "<div class='plc-leg'><span style='color:" + C.mir + "'>■ Mirato (M)</span><span style='color:" + C.lac + "'>■ Lacerante (L)</span><span style='color:" + C.sto + "'>■ Stordente (S, sulla testa +50%)</span>"
    + (sc.scudo ? "<span style='color:" + C.scudo + "'>■ Scudo</span>" : "") + "</div>";
  return "<div class='plc-sez plc-partisez'><span class='pl-lbl' style='display:flex;justify-content:space-between;align-items:center'>Parti del Behemoth <button class='pl-dcreset' onclick=\"plPartsReset('" + id + "')\">Azzera parti</button></span>" + leg
    + "<div class='plc-help'>Le parti sono disposte come sul corpo, visto dall'alto: testa in cima, coda in fondo. Scrivi i danni e premi M, L o S (Invio = mirato).</div>"
    + "<div class='plc-sagoma'>" + mappa + "</div>"
    + "<div class='pl-dcsub'>Loot delle parti</div><div class='plc-gruppi'>" + elenco + "</div></div>";
}

/* tiri degli Slayer contro questo Behemoth, già calcolati (25/11):
   colpire = CD 5 + bonus DES · schivare = CD 15 · respingere = CD 13 + bonus FOR.
   Tengono conto delle parti rotte che tolgono DES o FOR. */
var PLC_CD_SCHIVARE = 15;
function plcTiriHTML(id){
  var s = plState[id]; if(!s) return "";
  var v = plcValori(s);
  var box = function(nome, cd, come){ return "<div class='plc-cd'><span class='plc-cdn'>" + nome + "</span><b>CD " + cd + "</b><small>" + come + "</small></div>"; };
  return "<div class='plc-cds'><span class='pl-lbl'>Tiri degli Slayer</span><div class='plc-cdrow'>"
    + box("Colpire", 5 + v.bDES, "1D20 + bonus del tipo d'attacco")
    + box("Schivare", PLC_CD_SCHIVARE, "1D20 + bonus DES")
    + box("Respingere", 13 + v.bFOR, "1D20 + bonus FOR + COST")
    + "</div></div>";
}

/* colonna sinistra: stati, livello e dadi, attacchi, evocazioni */
function plcSinistra(id){
  var s = plState[id]; if(!s) return "";
  var cb = plcCb(s), sc = plcScheda(s), v = plcValori(s);
  var tg = plcTaglia(s);
  var cat = (sc.cat ? "<span class='plc-cat'>" + plEsc(sc.cat) + "</span> " : "") + (tg ? "<span class='plc-cat'>Taglia " + plEsc(tg.nome.toLowerCase()) + "</span>" : "");
  return "<div class='plc'>" + cat + plcStatiHTML(id, s, cb, sc, v) + plcDadiHTML(id, s, cb, sc, v) + plcAttacchiHTML(id, s, cb, sc, v) + plcEvHTML(id, s, cb, sc) + "</div>";
}
/* colonna destra: parti con PV e loot */
function plcDestra(id){
  var s = plState[id]; if(!s) return "";
  return plcEvCampoHTML(id, s, plcCb(s), plcScheda(s)) + plcPartiHTML(id, s, plcCb(s), plcScheda(s));
}

/* pulsanti laterali della scheda */
function plcLato(id){
  var s = plState[id]; if(!s) return "";
  var cb = plcCb(s);
  return "<div class='plc-lato'>"
    + "<button class='plc-st furia" + (cb.furia ? " on" : "") + "' onclick=\"plcFuria('" + id + "')\" aria-pressed='" + cb.furia + "' title='Infuriato'><span>🔥</span><small>Infuriato</small></button>"
    + "<button class='plc-st aether" + (cb.aether ? " on" : "") + "' onclick=\"plcAether('" + id + "')\" aria-pressed='" + cb.aether + "' title='Aethercaricato'><span>✦</span><small>Aether</small></button>"
    + "</div>";
}
