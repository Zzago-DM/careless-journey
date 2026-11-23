/* Plancia Behemoth: combattimento.
   - pulsanti laterali Infuriato / Aethercaricato, con le conseguenze di ogni stato;
   - attacchi del Behemoth (costo, dadi, quando si possono usare; + bonus FOR da infuriato o aethercaricato);
   - PV di ogni parte su due barre (mirato e lacerante) e scudo da aethercaricato;
   - stordimento sulla testa, con la soglia che sale del 50% a ogni stordimento.
   Dati in dati/behemoth-combattimento.js. Stato salvato dentro plState[id] (cb), come il resto della Plancia. */

function plcCb(s){
  if(!s.cb) s.cb = { furia:false, aether:false, pp:{}, st:{ d:0, n:0 } };
  if(!s.cb.pp) s.cb.pp = {};
  if(!s.cb.st) s.cb.st = { d:0, n:0 };
  return s.cb;
}
function plcBeh(s){ return PL_BEHEMOTHS[s.behIndex]; }
function plcScheda(s){ return (typeof PL_COMB !== "undefined" && PL_COMB[plcBeh(s).nome]) || null; }
function plcPvMax(s){ return plcBeh(s).pv[s.mult]; }
function plcIsTesta(label){ return /^testa/i.test(label); }

/* percentuali di una parte: scheda del Behemoth, altrimenti regola generale */
function plcPerc(s, label){
  var sc = plcScheda(s);
  if(sc && sc.perc && sc.perc[label]) return sc.perc[label];
  var cat = (sc && sc.cat && typeof PL_CATEGORIE !== "undefined" && PL_CATEGORIE[sc.cat] && PL_CATEGORIE[sc.cat].perc) || PL_PERC_DEF;
  return plcIsTesta(label) ? cat.testa : cat.altro;
}
function plcMaxParte(s, label, tipo){ return Math.ceil(plcPvMax(s) * plcPerc(s, label)[tipo] / 100); }

/* soglie di stordimento: COST, poi +50% dell'ultima, per eccesso */
function plcSoglia(s, n){
  var t = plcBeh(s).stats.COST;
  for(var i = 0; i < n; i++) t = Math.ceil(t * 1.5);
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
  if(typeof sfxPlay === "function") sfxPlay(cb.aether ? "on" : "off");
  plRender();
}

/* ---------- colpi alle parti ---------- */
function plcPP(cb, key){ if(!cb.pp[key]) cb.pp[key] = { mir:0, lac:0, sc:0, rotta:false }; return cb.pp[key]; }

/* applica il danno allo scudo, se c'è; restituisce il danno che passa alla parte */
/* scudo: true = tutte le parti; un elenco = solo quelle parti (es. ["Testa","Coda"]) */
function plcHaScudo(sc, label){ return !!(sc && sc.scudo && (sc.scudo === true || sc.scudo.indexOf(label) >= 0)); }
function plcScudo(s, cb, p, n, label){
  var sc = plcScheda(s);
  if(!cb.aether || !plcHaScudo(sc, label)) return n;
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

  if(tipo === "sto"){
    /* stordente: va alla soglia di stordimento della testa */
    cb.st.d += passa;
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

function plcStatiHTML(id, s, cb, sc){
  var bonus = plcBeh(s).bonus.FOR, bs = (bonus >= 0 ? "+" : "") + bonus;
  var righe = [];
  if(cb.furia || cb.aether) righe.push("Ogni attacco fa i suoi dadi <b>" + bs + "</b> (bonus FOR).");
  if(cb.furia) righe.push("<b>Infuriato:</b> dura 3 round (4 se è sceso al 50% dei PV).");
  if(cb.aether){
    righe.push("<b>Aethercaricato:</b> dura 3 round (4 se è sceso al 50% dei PV). Dà <b>2 token</b> elementali agli Slayer a ogni colpo.");
    if(sc && sc.scudo) righe.push((sc.scudo === true ? "Ogni parte ha" : sc.scudo.join(" e ") + " hanno") + " uno <b>scudo da " + PL_SCUDO + " PV</b>: va rotto prima di colpire la parte.");
  }
  if(cb.furia && cb.aether && sc && sc.attacchi.some(function(a){ return a.q === "entrambi"; }))
    righe.push("Infuriato e aethercaricato: si sblocca l'<b>attacco finale</b>.");
  var pv = plcPvCur(s), meta = plcPvMax(s) / 2;
  var avviso = (pv <= meta && !(cb.furia && cb.aether)) ? "<div class='plc-avv'>Sotto il 50% dei PV: entra in furia e carica insieme, per 4 round.</div>" : "";
  var note = (sc && sc.note) ? "<ul class='plc-note'>" + sc.note.map(function(n){ return "<li>" + plEsc(n) + "</li>"; }).join("") + "</ul>" : "";
  return "<div class='plc-stati'>" + avviso + (righe.length ? "<div class='plc-cons'>" + righe.map(function(r){ return "<div>" + r + "</div>"; }).join("") + "</div>" : "") + note + "</div>";
}

function plcAttacchiHTML(s, cb, sc){
  if(!sc || !sc.attacchi) return "";
  var bonus = plcBeh(s).bonus.FOR, bs = (bonus >= 0 ? " + " : " − ") + Math.abs(bonus);
  var piu = cb.furia || cb.aether;
  var Q = { sempre:"", furia:"Da infuriato", aether:"Da aethercaricato", entrambi:"Infuriato e aethercaricato" };
  var rows = sc.attacchi.map(function(a){
    var ok = a.q === "sempre" || (a.q === "furia" && cb.furia) || (a.q === "aether" && cb.aether) || (a.q === "entrambi" && cb.furia && cb.aether);
    var dadi = a.d ? (a.d + (piu ? bs : "")) : "—";
    return "<div class='plc-atk" + (ok ? "" : " off") + (a.fin ? " fin" : "") + "'>"
      + "<span class='plc-ac'>" + a.c + "</span>"
      + "<div class='plc-ai'><div class='plc-an'>" + plEsc(a.n) + (a.fin ? " <em>attacco finale</em>" : "") + "</div>"
      + (Q[a.q] ? "<div class='plc-aq'>" + Q[a.q] + "</div>" : "")
      + (a.note ? "<div class='plc-anote'>" + plEsc(a.note) + "</div>" : "") + "</div>"
      + "<span class='plc-ad'>" + dadi + "</span></div>";
  }).join("");
  return "<div class='plc-sez'><span class='pl-lbl'>Attacchi · " + sc.pa + " punti azione · movimento " + sc.mov + " quadretti</span>"
    + (sc.stati ? "<div class='plc-sinfo'>" + plEsc(sc.stati) + (sc.fren ? " Causa Frenesia." : "") + "</div>" : "")
    + "<div class='plc-atks'>" + rows + "</div></div>";
}

function plcPartiHTML(id, s, cb, sc){
  var dm = PL_DROPS[plcBeh(s).nome];
  if(!dm || !dm.p.length) return "";
  var C = PL_COLORI, out = "";
  dm.p.forEach(function(part, i){
    var q = part.rg ? 1 : part.q;
    for(var k = 0; k < q; k++){
      var key = i + "-" + k, p = cb.pp[key] || { mir:0, lac:0, sc:0, rotta:false };
      var nome = part.l + (q > 1 ? " " + (k + 1) : "");
      var barre = plcBarra(p.mir, plcMaxParte(s, part.l, "mir"), C.mir, "Mirato")
                + plcBarra(p.lac, plcMaxParte(s, part.l, "lac"), C.lac, "Lacerante");
      if(cb.aether && plcHaScudo(sc, part.l) && !p.rotta) barre = plcBarra(p.sc || 0, PL_SCUDO, C.scudo, "Scudo") + barre;
      var testa = plcIsTesta(part.l);
      if(testa){
        var soglia = plcSoglia(s, cb.st.n);
        barre += plcBarra(cb.st.d, soglia, C.sto, "Stordente");
      }
      var rott = (sc && sc.rottura && sc.rottura[part.l]) ? "<div class='plc-rott'>Se si rompe: " + plEsc(sc.rottura[part.l]) + "</div>" : "";
      var idIn = "plc-in-" + id + "-" + i + "-" + k;
      var btn = function(tipo, nomeT){ return "<button class='plc-hit " + tipo + "' onclick=\"plcColpo('" + id + "'," + i + "," + k + ",'" + tipo + "')\">" + nomeT + "</button>"; };
      var comandi = "<div class='plc-cmd'><input id='" + idIn + "' type='text' inputmode='numeric' placeholder='Danni' aria-label='Danni a " + plEsc(nome) + "' onkeydown=\"if(event.key==='Enter'){event.preventDefault();plcColpo('" + id + "'," + i + "," + k + ",'mir')}\">"
        + (p.rotta ? "" : btn("mir", "Mirato") + btn("lac", "Lacerante"))
        + (testa ? btn("sto", "Stordente") : "")
        + "<button class='plc-fix' title='Riporta la parte integra' onclick=\"plcRipara('" + id + "'," + i + "," + k + ")\">↺</button></div>";
      var stord = (testa && cb.st.n) ? "<div class='plc-stn'>Stordito " + cb.st.n + (cb.st.n === 1 ? " volta" : " volte") + " · prossima soglia " + plcSoglia(s, cb.st.n) + " <button onclick=\"plcStordReset('" + id + "')\">azzera</button></div>" : "";
      out += "<div class='plc-part" + (p.rotta ? " rotta" : "") + "'><div class='plc-pn'>" + plEsc(nome) + (p.rotta ? " <span class='plc-rb'>ROTTA</span>" : "") + "</div>"
        + barre + stord + rott + comandi + "</div>";
    }
  });
  var leg = "<div class='plc-leg'><span style='color:" + C.mir + "'>■ Mirato</span><span style='color:" + C.lac + "'>■ Lacerante</span><span style='color:" + C.sto + "'>■ Stordente</span>"
    + ((sc && sc.scudo) ? "<span style='color:" + C.scudo + "'>■ Scudo</span>" : "") + "</div>";
  return "<div class='plc-sez'><span class='pl-lbl'>PV delle parti</span>" + leg
    + "<div class='plc-help'>Scrivi i danni e scegli il tipo di colpo. I danni vanno anche sui PV attuali; quando una barra si svuota la parte si rompe e il loot si segna da solo.</div>"
    + "<div class='plc-parts'>" + out + "</div></div>";
}

/* tutto il blocco combattimento della scheda */
function plcHTML(id){
  var s = plState[id]; if(!s) return "";
  var cb = plcCb(s), sc = plcScheda(s);
  var cat = sc && sc.cat ? "<span class='plc-cat'>" + plEsc(sc.cat) + "</span>" : "";
  return "<div class='plc'>" + cat + plcStatiHTML(id, s, cb, sc) + plcAttacchiHTML(s, cb, sc) + plcPartiHTML(id, s, cb, sc) + "</div>";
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
