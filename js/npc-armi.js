/* Dossier umanoidi — armi, tiri e token elementali (cap. 21 del Manuale).
   Ogni umanoide riceve un'arma principale e una di supporto a caso, più l'elemento del suo nucleo.
   Contro gli Slayer attacca come un player: 1D20 + bonus DES contro CD 13, danni = dado dell'arma + bonus FOR.
   Subisce i token elementali come i player: 5 token → stato lieve (3 round); altri 5 mentre dura → grave. */
var NPC_ARMI = ["Spada","Lancia","Martello","Ascia","Pugni Aetherici","Lame a Catena"];
var NPC_LEGGERE = {"Pugni Aetherici":1,"Lame a Catena":1};
var NPC_ICO = {"Spada":"🗡️","Lancia":"🔱","Martello":"🔨","Ascia":"🪓","Pugni Aetherici":"👊","Lame a Catena":"⛓️","Pistola":"🔫","Arco":"🏹"};
var NPC_EL = [
  {k:"fuoco",n:"Ardente",i:"🔥",c:"#ff6a2a",f:[{id:"scottato",n:"Scottato",fx:"−2 PV a round",dot:2},{id:"bruciato",n:"Bruciato",fx:"−5 PV a round",dot:5}]},
  {k:"ghiaccio",n:"Glaciale",i:"❄️",c:"#7ec8e3",f:[{id:"ghiacciato",n:"Ghiacciato",fx:"−3 DES",des:-3},{id:"ibernato",n:"Ibernato",fx:"−5 DES",des:-5}]},
  {k:"fulmine",n:"Folgorante",i:"⚡",c:"#f0d020",f:[{id:"elettrificato",n:"Elettrificato",fx:"−1 PV a round · niente azioni bonus",dot:1,noBonus:1},{id:"fulminato",n:"Fulminato",fx:"−3 PV a round · niente azioni bonus",dot:3,noBonus:1}]},
  {k:"terra",n:"Terrestre",i:"🌍",c:"#5fae50",f:[{id:"drenato",n:"Drenato",fx:"Movimento dimezzato · −1D6 PV a round",dado:[1,6]},{id:"avvelenato",n:"Avvelenato",fx:"Movimento a ⅓ · −2D8 PV a round",dado:[2,8]}]},
  {k:"oscurita",n:"Oscuro",i:"🌑",c:"#a57cf0",f:[{id:"corrotto",n:"Corrotto",fx:"−5 PV a round · svantaggio ai tiri di COST",dot:5}]},
  {k:"luce",n:"Radiante",i:"✨",c:"#e2c2ff",f:[{id:"abbagliato",n:"Abbagliato",fx:"−5 PV a round · svantaggio ai tiri di DES",dot:5,svant:1}]}
];
var NPC_ELK = {}; NPC_EL.forEach(function(e){ NPC_ELK[e.k] = e; });
var NPC_STATO = {}; NPC_EL.forEach(function(e){ e.f.forEach(function(f, i){ NPC_STATO[f.id] = {el:e, f:f, grave:i > 0 || e.f.length === 1}; }); });

function npcRnd(a){ return a[Math.floor(Math.random() * a.length)]; }
function npcB(v){ return Math.floor((v - 10) / 2); }
function npcSegno(n){ return n >= 0 ? "+" + n : "" + n; }
function npcD(f){ return 1 + Math.floor(Math.random() * f); }

/* dà l'equipaggiamento a un dossier che non ce l'ha ancora (anche a quelli salvati prima) */
function npcArmi(d){
  var cambiato = false;
  if(!d.arma){ d.arma = npcRnd(NPC_ARMI); cambiato = true; }
  if(!d.sup){ d.sup = npcRnd(["Pistola","Arco"]); cambiato = true; }
  if(!d.el){ d.el = npcRnd(NPC_EL).k; cambiato = true; }
  if(!d.tok){ d.tok = {}; cambiato = true; }
  if(!d.st){ d.st = []; cambiato = true; }
  if(!d.log){ d.log = []; cambiato = true; }
  /* PV con la formula del manuale: 20 + (5 + bonus COST) × livello */
  var giusti = 20 + (5 + npcB(d.stats.COST)) * d.level;
  if(!d.pv20){ var persi = d.hp - d.cur; d.hp = giusti; d.cur = Math.max(0, giusti - persi); d.pv20 = 1; cambiato = true; }
  return cambiato;
}

/* dado dell'arma per livello: Lv 1–5, 6–10, 11–15, 16–20, 21–30 */
function npcDadoArma(d){
  var w = (typeof WD !== "undefined") ? WD.find(function(x){ return x.n === d.arma; }) : null;
  var i = d.level <= 5 ? 0 : d.level <= 10 ? 1 : d.level <= 15 ? 2 : d.level <= 20 ? 3 : 4;
  var t = w ? w.tr[i] : "1D6", m = /(\d+)D(\d+)/.exec(t);
  return {n: +m[1], f: +m[2], t: t};
}
/* armi di supporto: pistola 1–5 proiettili D4, arco una freccia D6→D20 (oltre il 20 restano come al 20) */
function npcDadoSup(d){
  var i = d.level < 5 ? 0 : d.level < 10 ? 1 : d.level < 15 ? 2 : d.level < 20 ? 3 : 4;
  if(d.sup === "Pistola") return {n: i + 1, f: 4, t: (i + 1) + "D4", nota: (i + 1) + (i ? " proiettili" : " proiettile")};
  var f = [6, 8, 10, 12, 20][i];
  return {n: 1, f: f, t: "1D" + f, nota: "1 freccia"};
}
function npcStatoAttivo(d, chiave){ return (d.st || []).some(function(s){ var x = NPC_STATO[s.id]; return x && x.f[chiave]; }); }
function npcDesMod(d){ var m = 0; (d.st || []).forEach(function(s){ var x = NPC_STATO[s.id]; if(x && x.f.des) m += x.f.des; }); return m; }

function npcLog(d, testo){ d.log.unshift(testo); d.log = d.log.slice(0, 5); }
function npcRidisegna(d){
  var c = document.querySelector('.npc-card[data-id="' + d.id + '"]');
  if(c){ var tmp = document.createElement("div"); tmp.innerHTML = npcCard(d); c.replaceWith(tmp.firstElementChild); }
  npcSalva();
}
function npcTrova(id){ return NPC_DOSS.find(function(x){ return x.id === id; }); }

/* un tiro per colpire: 1D20 + DES (con i malus degli stati); Abbagliato tira con svantaggio */
function npcTiroColpire(d){
  var bon = npcB(d.stats.DES + npcDesMod(d)), a = npcD(20), b = null, r = a;
  if(npcStatoAttivo(d, "svant")){ b = npcD(20); r = Math.min(a, b); }
  return {r: r, tot: r + bon, bon: bon, testo: "1D20" + (b !== null ? " (svantaggio: " + a + " e " + b + ")" : "") + " " + r + " " + npcSegno(bon) + " = <b>" + (r + bon) + "</b>", nat20: r === 20, nat1: r === 1, colpisce: r === 20 || (r !== 1 && r + bon >= 13)};
}
function npcTiraDanni(dado, crit){
  var v = []; for(var i = 0; i < dado.n; i++) v.push(crit ? dado.f : npcD(dado.f));
  return {v: v, s: v.reduce(function(a, b){ return a + b; }, 0)};
}
function npcEsito(t){
  if(t.nat20) return '<span class="npc-ok">20 naturale: critico, danni al massimo</span>';
  if(t.nat1) return '<span class="npc-ko">1 naturale: mancato, e qualcosa va storto</span>';
  return t.colpisce ? '<span class="npc-ok">colpisce (CD 13)</span>' : '<span class="npc-ko">mancato (CD 13)</span>';
}

function npcAttacca(id){
  var d = npcTrova(id); if(!d) return;
  var dado = npcDadoArma(d), forB = npcB(d.stats.FOR), el = NPC_ELK[d.el], colpi = NPC_LEGGERE[d.arma] ? 2 : 1;
  var righe = [], tot = 0, token = 0, t1 = null;
  for(var c = 1; c <= colpi; c++){
    var t;
    if(c === 2 && t1 && t1.colpisce) t = {colpisce: true, garantito: true};
    else t = npcTiroColpire(d);
    if(c === 1) t1 = t;
    var pre = colpi > 1 ? c + "° colpo: " : "";
    if(t.garantito){
      var g = npcTiraDanni(dado, false), dg = Math.max(0, g.s + forB); tot += dg; token++;
      righe.push(pre + '<span class="npc-ok">garantito</span> · ' + dado.t + " (" + g.v.join("+") + ") " + npcSegno(forB) + " = <b>" + dg + "</b>");
      continue;
    }
    var riga = pre + t.testo + " → " + npcEsito(t);
    if(t.colpisce){
      var x = npcTiraDanni(dado, t.nat20), dn = Math.max(0, x.s + forB); tot += dn; token++;
      riga += " · " + dado.t + " (" + x.v.join("+") + ") " + npcSegno(forB) + " = <b>" + dn + "</b>";
    }
    righe.push(riga);
  }
  var testa = NPC_ICO[d.arma] + " <b>" + d.arma + "</b>";
  var coda = tot ? ' <span class="npc-tot">Danni: ' + tot + "</span>" + (token ? ' <span class="npc-tk" style="--c:' + el.c + '">' + el.i + " " + token + " token " + el.n.toLowerCase() + "</span>" : "") : "";
  npcLog(d, testa + "<br>" + righe.join("<br>") + coda);
  if(window.sfxPlay) sfxPlay("dice");
  npcRidisegna(d);
}
function npcSupporto(id){
  var d = npcTrova(id); if(!d) return;
  if(d.sup === "Pistola" && npcStatoAttivo(d, "noBonus")){ npcLog(d, "🔫 <b>Pistola</b>: niente azioni bonus finché è elettrificato o fulminato."); npcRidisegna(d); return; }
  var dado = npcDadoSup(d), t = npcTiroColpire(d), riga = t.testo + " → " + npcEsito(t);
  if(t.colpisce){ var x = npcTiraDanni(dado, t.nat20); riga += " · " + dado.t + " (" + x.v.join("+") + ') = <b>' + x.s + '</b> <span class="npc-tot">Danni: ' + x.s + "</span>"; }
  npcLog(d, NPC_ICO[d.sup] + " <b>" + d.sup + "</b> (" + (d.sup === "Pistola" ? "azione bonus" : "azione principale") + ", " + dado.nota + ")<br>" + riga);
  if(window.sfxPlay) sfxPlay("dice");
  npcRidisegna(d);
}

/* token elementali presi dall'umanoide: a 5 scatta lo stato */
function npcToken(id, k, delta){
  var d = npcTrova(id); if(!d) return;
  var el = NPC_ELK[k]; d.tok[k] = Math.max(0, (d.tok[k] || 0) + delta);
  if(d.tok[k] >= 5){
    d.tok[k] = 0;
    var lieve = el.f[0], grave = el.f[el.f.length - 1];
    var ha = d.st.find(function(s){ return NPC_STATO[s.id] && NPC_STATO[s.id].el.k === k; });
    var nuovo = (ha && el.f.length > 1) ? grave : lieve;
    d.st = d.st.filter(function(s){ return !(NPC_STATO[s.id] && NPC_STATO[s.id].el.k === k); });
    d.st.push({id: nuovo.id, r: 3});
    npcLog(d, el.i + " <b>" + nuovo.n + "</b> per 3 round: " + nuovo.fx);
    if(window.sfxPlay) sfxPlay("tick");
  }
  npcRidisegna(d);
}
/* fine del round: gli stati scendono di uno e fanno i loro danni */
function npcFineRound(id){
  var d = npcTrova(id); if(!d) return;
  if(!d.st.length){ npcLog(d, "Fine round: nessuno stato attivo."); npcRidisegna(d); return; }
  var tot = 0, pezzi = [];
  d.st.forEach(function(s){
    var x = NPC_STATO[s.id]; if(!x) return;
    var dn = 0;
    if(x.f.dot) dn = x.f.dot;
    if(x.f.dado){ var v = []; for(var i = 0; i < x.f.dado[0]; i++) v.push(npcD(x.f.dado[1])); dn = v.reduce(function(a, b){ return a + b; }, 0); }
    if(dn){ tot += dn; pezzi.push(x.f.n + " −" + dn); }
    s.r--;
  });
  d.st = d.st.filter(function(s){ return s.r > 0; });
  if(tot){ d.cur = Math.max(0, d.cur - tot); }
  npcLog(d, "Fine round" + (pezzi.length ? ": " + pezzi.join(", ") + ' <span class="npc-tot">−' + tot + " PV</span>" : "."));
  npcRidisegna(d);
}
function npcTogliStato(id, sid){
  var d = npcTrova(id); if(!d) return;
  d.st = d.st.filter(function(s){ return s.id !== sid; });
  npcRidisegna(d);
}

function npcCombHTML(d){
  npcArmi(d);
  var dado = npcDadoArma(d), sup = npcDadoSup(d), el = NPC_ELK[d.el], forB = npcB(d.stats.FOR), desB = npcB(d.stats.DES + npcDesMod(d));
  var noB = d.sup === "Pistola" && npcStatoAttivo(d, "noBonus");
  var h = '<div class="npc-armi">'
    + '<div class="npc-arma"><span class="npc-ai">' + NPC_ICO[d.arma] + '</span><span><b>' + d.arma + '</b>' + (NPC_LEGGERE[d.arma] ? " <i>(2 colpi)</i>" : "") + '<br><small>' + dado.t + " " + npcSegno(forB) + " FOR · colpire 1D20 " + npcSegno(desB) + " DES</small></span></div>"
    + '<div class="npc-arma"><span class="npc-ai">' + NPC_ICO[d.sup] + '</span><span><b>' + d.sup + '</b><br><small>' + sup.t + " · " + (d.sup === "Pistola" ? "azione bonus" : "azione principale") + "</small></span></div>"
    + '<div class="npc-arma" style="--c:' + el.c + '"><span class="npc-ai">' + el.i + '</span><span><b>Nucleo ' + el.n.toLowerCase() + '</b><br><small>1 token a ogni colpo</small></span></div>'
    + "</div>"
    + '<div class="npc-btns"><button type="button" onclick="npcAttacca(\'' + d.id + '\')">' + NPC_ICO[d.arma] + " Attacca</button>"
    + '<button type="button" onclick="npcSupporto(\'' + d.id + '\')"' + (noB ? ' disabled title="Niente azioni bonus"' : "") + ">" + NPC_ICO[d.sup] + " " + (d.sup === "Pistola" ? "Spara" : "Scocca") + "</button>"
    + '<button type="button" onclick="npcFineRound(\'' + d.id + '\')" title="Gli stati scendono di un round e fanno i loro danni">⏳ Fine round</button></div>'
    + '<div class="npc-tokr"><span class="npc-tokl">Token subiti</span>' + NPC_EL.map(function(e){
        var n = d.tok[e.k] || 0;
        return '<button type="button" class="npc-tokb' + (n ? " on" : "") + '" style="--c:' + e.c + '" onclick="npcToken(\'' + d.id + '\',\'' + e.k + '\',1)" oncontextmenu="event.preventDefault();npcToken(\'' + d.id + '\',\'' + e.k + '\',-1)" title="' + e.n + ': tocca per +1 token (tasto destro per −1). A 5 scatta lo stato.">' + e.i + "<b>" + n + "</b></button>";
      }).join("") + "</div>";
  if(d.st.length) h += '<div class="npc-stati">' + d.st.map(function(s){
      var x = NPC_STATO[s.id]; if(!x) return "";
      return '<span class="npc-stato" style="--c:' + x.el.c + '" title="' + x.f.fx + '">' + x.el.i + " " + x.f.n + " · " + s.r + "r <small>" + x.f.fx + '</small><button type="button" onclick="npcTogliStato(\'' + d.id + "','" + s.id + '\')" aria-label="Togli lo stato">✕</button></span>';
    }).join("") + "</div>";
  if(d.log.length) h += '<div class="npc-log">' + d.log.map(function(r, i){ return '<div class="npc-lr' + (i ? " old" : "") + '">' + r + "</div>"; }).join("") + "</div>";
  return h;
}
