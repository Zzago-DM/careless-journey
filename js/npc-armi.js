/* Dossier umanoidi — armi, tiri e token elementali (cap. 21 del Manuale).
   Ogni umanoide riceve un'arma principale e una di supporto a caso, più l'elemento del suo nucleo.
   L'umanoide non tira per colpire: tira solo i danni (dado dell'arma + bonus FOR); lo Slayer tira per schivare.
   Ha anche un nucleo di difesa: ¼ di danni in meno dal suo elemento, ¼ in più dall'elemento opposto.
   Subisce i token elementali come i player: 5 token → stato lieve (3 round); altri 5 mentre dura → grave. */
var NPC_ARMI = ["Spada","Lancia","Martello","Ascia","Pugni Aetherici","Lame a Catena"];
var NPC_LEGGERE = {"Pugni Aetherici":1,"Lame a Catena":1};
var NPC_ICO = {"Spada":"🗡️","Lancia":"🔱","Martello":"🔨","Ascia":"🪓","Pugni Aetherici":"👊","Lame a Catena":"⛓️","Pistola":"🔫","Arco":"🏹"};
var NPC_EL = [
  {k:"fuoco",n:"Ardente",i:"🔥",c:"#ff6a2a",f:[{id:"scottato",n:"Scottato",fx:"−2 PV a round",dot:2},{id:"bruciato",n:"Bruciato",fx:"−5 PV a round",dot:5}]},
  {k:"ghiaccio",n:"Glaciale",i:"❄️",c:"#7ec8e3",f:[{id:"ghiacciato",n:"Ghiacciato",fx:"−3 DES",des:-3},{id:"ibernato",n:"Ibernato",fx:"−5 DES",des:-5}]},
  {k:"fulmine",n:"Folgorante",i:"⚡",c:"#f0d020",f:[{id:"elettrificato",n:"Elettrificato",fx:"−1 PV a round · niente azioni secondarie",dot:1,noBonus:1},{id:"fulminato",n:"Fulminato",fx:"−3 PV a round · niente azioni secondarie",dot:3,noBonus:1}]},
  {k:"terra",n:"Terrestre",i:"🌍",c:"#5fae50",f:[{id:"drenato",n:"Drenato",fx:"Movimento dimezzato · −1D6 PV a round",dado:[1,6]},{id:"avvelenato",n:"Avvelenato",fx:"Movimento a ⅓ · −2D8 PV a round",dado:[2,8]}]},
  {k:"oscurita",n:"Oscuro",i:"🌑",c:"#a57cf0",f:[{id:"corrotto",n:"Corrotto",fx:"−5 PV a round · svantaggio ai tiri di COST",dot:5}]},
  {k:"luce",n:"Radiante",i:"✨",c:"#e2c2ff",f:[{id:"abbagliato",n:"Sovraesposto",fx:"−5 PV a round · svantaggio ai tiri di DES",dot:5,svant:1}]}
];
/* elemento opposto: chi ha il nucleo di difesa X prende ¼ in meno da X e ¼ in più dal suo opposto */
var NPC_OPP = {fuoco:"ghiaccio", ghiaccio:"fuoco", terra:"fulmine", fulmine:"terra", luce:"oscurita", oscurita:"luce"};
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
  if(!d.dif){ d.dif = npcRnd(NPC_EL).k; cambiato = true; }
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
/* armi di supporto: pistola 1–5 proiettili D4 (1 token elementale a raffica), arco una freccia 2D4→2D12 (3 token; sotto i 5 quadretti nessun token) — dal 5/12; fasce come l'arma principale dal 15/12 */
function npcDadoSup(d){
  var i = d.level <= 5 ? 0 : d.level <= 10 ? 1 : d.level <= 15 ? 2 : d.level <= 20 ? 3 : 4;   /* dal 15/12: a inizio rango (6, 11, 16, 21) */
  if(d.sup === "Pistola") return {n: i + 1, f: 4, t: (i + 1) + "D4", nota: (i + 1) + (i ? " proiettili" : " proiettile")};
  var f = [4, 6, 8, 10, 12][i];
  return {n: 2, f: f, t: "2D" + f, nota: "1 freccia"};
}
function npcStatoAttivo(d, chiave){ return (d.st || []).some(function(s){ var x = NPC_STATO[s.id]; return x && x.f[chiave]; }); }

function npcLog(d, testo){ d.log = [testo]; }   /* solo l'ultimo tiro */
function npcRidisegna(d){
  var c = document.querySelector('.npc-card[data-id="' + d.id + '"]');
  if(c){ var tmp = document.createElement("div"); tmp.innerHTML = npcCard(d); c.replaceWith(tmp.firstElementChild); }
  npcSalva();
}
function npcTrova(id){ return NPC_DOSS.find(function(x){ return x.id === id; }); }

function npcTiraDanni(dado, crit){
  var v = []; for(var i = 0; i < dado.n; i++) v.push(crit ? dado.f : npcD(dado.f));
  return {v: v, s: v.reduce(function(a, b){ return a + b; }, 0)};
}
/* L'NPC non tira per colpire: tira solo i danni. È lo Slayer bersaglio che tira per schivare (CD 13) o respingere (CD 17). */
function npcColpoHTML(dado, bonus){
  var x = npcTiraDanni(dado, false), dn = Math.max(0, x.s + bonus);
  return {dn: dn, t: dado.t + " (" + x.v.join("+") + ")" + (bonus ? " " + npcSegno(bonus) : "") + " = <b>" + dn + "</b>"};
}
/* contro chi combatte il dossier (16/12): «npc» = contro Slayer o NPC (regole del cap. 21), «beh» = contro un Behemoth (regole degli Slayer) */
function npcContro(d){ return d.contro === "beh" ? "beh" : "npc"; }
function npcAttaccaBeh(d){
  var dado = npcDadoArma(d), forB = npcB(d.stats.FOR), desB = npcB(d.stats.DES), el = NPC_ELK[d.el], colpi = NPC_LEGGERE[d.arma] ? 2 : 1, righe = [];
  for(var c = 1; c <= colpi; c++){
    var t = npcD(20), x = npcTiraDanni(dado, t === 20), crit = t === 20 || x.v.every(function(v){ return v === dado.f; });
    righe.push((colpi > 1 ? c + "° colpo: " : "") + "per colpire 1D20 " + npcSegno(desB) + " = <b>" + (t + desB) + "</b>" + (t === 20 ? " (20 naturale)" : t === 1 ? " (1 naturale)" : "")
      + " · danni " + dado.t + " (" + x.v.join("+") + ")" + (crit ? " <b>critico</b>" : "") + ": mirato/lacerante <b>" + Math.max(0, x.s + desB) + "</b>, stordente <b>" + Math.max(0, x.s + forB) + "</b>");
  }
  npcLog(d, NPC_ICO[d.arma] + " <b>" + d.arma + "</b> contro il Behemoth<br>" + righe.join("<br>")
    + '<br><span class="npc-sch">Va a segno se arriva a CD 5 + DES del Behemoth. Poi le percentuali.</span> <span class="npc-tk" style="--c:' + el.c + '">' + el.i + " 1 token " + el.n.toLowerCase() + " per colpo a segno</span>");
  if(window.sfxPlay) sfxPlay("dice");
  npcRidisegna(d);
}
function npcAttacca(id){
  var d = npcTrova(id); if(!d) return;
  if(npcContro(d) === "beh") return npcAttaccaBeh(d);
  var dado = npcDadoArma(d), forB = npcB(d.stats.FOR), el = NPC_ELK[d.el], colpi = NPC_LEGGERE[d.arma] ? 2 : 1, righe = [];
  for(var c = 1; c <= colpi; c++){ var k = npcColpoHTML(dado, forB); righe.push((colpi > 1 ? c + "° colpo: " : "") + k.t); }
  npcLog(d, NPC_ICO[d.arma] + " <b>" + d.arma + "</b><br>" + righe.join("<br>")
    + '<br><span class="npc-sch">' + (d.lato === "alleato" ? "Il bersaglio" : "Lo Slayer") + ' tira per schivare (CD 13)' + (colpi > 1 ? ", un tiro per colpo" : "") + '.</span> <span class="npc-tk" style="--c:' + el.c + '">' + el.i + " 1 token " + el.n.toLowerCase() + " per colpo a segno</span>");
  if(window.sfxPlay) sfxPlay("dice");
  npcRidisegna(d);
}
function npcSupporto(id){
  var d = npcTrova(id); if(!d) return;
  if(npcContro(d) === "beh"){ npcLog(d, NPC_ICO[d.sup] + " <b>" + d.sup + "</b>: le armi di supporto non servono contro i Behemoth."); npcRidisegna(d); return; }
  if(d.sup === "Pistola" && npcStatoAttivo(d, "noBonus")){ npcLog(d, "🔫 <b>Pistola</b>: niente azioni secondarie finché è elettrificato o fulminato."); npcRidisegna(d); return; }
  var dado = npcDadoSup(d), k = npcColpoHTML(dado, 0);
  npcLog(d, NPC_ICO[d.sup] + " <b>" + d.sup + "</b> (" + (d.sup === "Pistola" ? "azione secondaria" : "azione") + ", " + dado.nota + ")<br>" + k.t
    + '<br><span class="npc-sch">' + (d.lato === "alleato" ? "Il bersaglio" : "Lo Slayer") + ' tira per schivare (CD 13). Niente token.</span>');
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
  var dado = npcDadoArma(d), sup = npcDadoSup(d), el = NPC_ELK[d.el], df = NPC_ELK[d.dif], op = NPC_ELK[NPC_OPP[d.dif]], forB = npcB(d.stats.FOR);
  var noB = d.sup === "Pistola" && npcStatoAttivo(d, "noBonus"), beh = npcContro(d) === "beh";
  var h = '<div class="npc-armi">'
    + '<div class="npc-arma"><span class="npc-ai">' + NPC_ICO[d.arma] + '</span><span><b>' + d.arma + '</b>' + (NPC_LEGGERE[d.arma] ? " <i>(2 colpi)</i>" : "") + '<br><small>' + dado.t + " " + (beh ? npcSegno(npcB(d.stats.DES)) + " DES / " + npcSegno(forB) + " FOR" : npcSegno(forB) + " FOR") + "</small></span></div>"
    + '<div class="npc-arma"><span class="npc-ai">' + NPC_ICO[d.sup] + '</span><span><b>' + d.sup + '</b><br><small>' + sup.t + " · " + (d.sup === "Pistola" ? "azione secondaria" : "azione") + "</small></span></div>"
    + '<div class="npc-arma" style="--c:' + el.c + '"><span class="npc-ai">' + el.i + '</span><span><b>Attacco ' + el.n.toLowerCase() + '</b><br><small>1 token a ogni colpo</small></span></div>'
    + '<div class="npc-arma" style="--c:' + df.c + '"><span class="npc-ai">🛡️' + df.i + '</span><span><b>Difesa ' + df.n.toLowerCase() + '</b><br><small>¼ danni in meno da ' + df.i + ", ¼ in più da " + op.i + "</small></span></div>"
    + "</div>"
    + '<div class="npc-regole">' + (beh ? "🐉 <b>Contro un Behemoth</b>: tira per colpire 1D20 + DES contro CD 5 + DES del Behemoth; danni + DES (mirato, lacerante) o + FOR (stordente). Pistola e arco non servono."
        : "🗡 <b>Contro Slayer o NPC</b>: tira solo i danni (dado + FOR); il bersaglio schiva con CD 13 o respinge con CD 17.") + "</div>"
    + '<div class="npc-btns"><button type="button" onclick="npcAttacca(\'' + d.id + '\')">' + NPC_ICO[d.arma] + " Attacca</button>"
    + '<button type="button" onclick="npcSupporto(\'' + d.id + '\')"' + (noB || beh ? ' disabled title="' + (beh ? "Non serve contro i Behemoth" : "Niente azioni secondarie") + '"' : "") + ">" + NPC_ICO[d.sup] + " " + (d.sup === "Pistola" ? "Spara" : "Scocca") + "</button>"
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
