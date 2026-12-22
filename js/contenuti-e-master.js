/* Logica dei contenuti: bestiario, manuale (armi, celle), plancia, generatore NPC, calendario, note, accesso e schede della Zona Master, continenti */

/* BD: spostato in dati/behemoth.js */
const aC={glaciale:"var(--ice)",ardente:"var(--fire)",folgorante:"var(--lightning)",terrestre:"var(--earth)",radiante:"var(--radiant)",oscuro:"var(--dark)",neutro:"var(--neutral)"};
const aI={glaciale:"❄",ardente:"🔥",folgorante:"⚡",terrestre:"🌍",radiante:"✨",oscuro:"🌑",neutro:"◆"};
const cL={classico:"Classico",variante:"Variante",anomalo:"Anomalo",leggendario:"Leggendario",evoluto:"Evoluto",nuovo:"Nuova Aggiunta"};
const cC={classico:"var(--text2)",variante:"var(--ice)",anomalo:"var(--fire)",leggendario:"var(--gold2)",evoluto:"var(--radiant)",nuovo:"var(--lightning)"};
const aTC={glaciale:"tg",ardente:"ta",folgorante:"tf",terrestre:"tt",radiante:"tr",oscuro:"to",neutro:"tn"};

/* Catalogo dei Behemoth (12/12/2026): qui solo token, nome, elemento e categoria; la scheda completa sta nel sito del Bestiario */
const BEH_URL="https://zzago-dm.github.io/bestiario/",BEH_ALIAS={"Drask Tuonante":"drask_tonante"};
function behSlug(n){return BEH_ALIAS[n]||n.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/['’]/g,"").replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"");}
function buildBeh(){if(!document.getElementById("bgrid"))return;   /* nella pagina della sola scheda (scheda.html) il catalogo non c'è */
setTimeout(fbehApply,0);document.getElementById("bgrid").innerHTML=BD.map((b,i)=>{const sl=behSlug(b.n),sb=b.n.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/['’]/g,"").replace(/[^a-z0-9]+/g,"_").replace(/^_+|_+$/g,"");return `<a class="bcard" href="${BEH_URL}#${sb}" target="_blank" rel="noopener" data-cat="${b.c}" data-ae="${b.a}" data-i="${i}" title="Apri ${b.n} nel Bestiario"><span class="btok"><img src="beh/${sl}.webp" alt="" loading="lazy" decoding="async" onerror="this.remove()"></span><span class="bn">${b.n}</span><span class="btags"><span class="tag ${aTC[b.a]}">${aI[b.a]} ${b.a}</span><span class="tag" style="color:${cC[b.c]};border-color:${cC[b.c]}33">${cL[b.c]}</span></span></a>`;}).join("");}
/* Catalogo a 2 file che scorre da sinistra a destra (12/12/2026): 7 per fila per schermata (meno su schermi stretti).
   La griglia riempie le colonne dall'alto in basso: con «order» si rimettono i Behemoth in ordine di lettura, pagina per pagina.
   A schermo intero (finestra .bfs-ov) torna la griglia normale. */
function behPagine(daCapo){const g=document.getElementById("bgrid");if(!g)return;
  const n=parseInt(getComputedStyle(g).getPropertyValue("--n"))||7,vis=[...g.querySelectorAll(".bcard:not(.hidden)")];
  vis.forEach((c,i)=>{const p=Math.floor(i/(2*n)),r=i%(2*n),tot=Math.min(2*n,vis.length-p*2*n),col=tot<2*n?Math.ceil(tot/2):n,
    riga=Math.floor(r/col),cc=r%col;c.style.order=2*(p*n+cc)+riga;c.classList.toggle("bpag",r===0);});
  if(daCapo)g.scrollLeft=0;behFrecce();}
function behFrecce(){const g=document.getElementById("bgrid"),a=document.getElementById("bcar-p"),b=document.getElementById("bcar-n");if(!g||!a||!b)return;
  a.disabled=g.scrollLeft<=4;b.disabled=g.scrollLeft+g.clientWidth>=g.scrollWidth-4;}
function behScorri(d){const g=document.getElementById("bgrid");if(g)g.scrollBy({left:d*(g.clientWidth+parseFloat(getComputedStyle(g).columnGap||0)),behavior:"smooth"});}
document.addEventListener("DOMContentLoaded",()=>{const g=document.getElementById("bgrid");if(!g)return;
  g.addEventListener("scroll",behFrecce,{passive:true});
  document.getElementById("bcar-p").onclick=()=>behScorri(-1);document.getElementById("bcar-n").onclick=()=>behScorri(1);
  let t;addEventListener("resize",()=>{clearTimeout(t);t=setTimeout(()=>behPagine(false),150);});});
let BEH_F="all";function fbeh(t,btn){BEH_F=t;document.querySelectorAll(".fb").forEach(b=>b.classList.remove("active"));btn.classList.add("active");fbehApply();const bx=document.getElementById("bbox");if(bx)bx.scrollTop=0;}
function fbehApply(){const q=((document.getElementById("bsearch")||{}).value||"").trim().toLowerCase();let n=0;document.querySelectorAll("#bgrid .bcard").forEach(c=>{const ok=(BEH_F==="all"||c.dataset.cat===BEH_F||c.dataset.ae===BEH_F)&&(!q||c.textContent.toLowerCase().indexOf(q)>=0);c.classList.toggle("hidden",!ok);if(ok)n++;});const ct=document.getElementById("bcount");if(ct)ct.textContent=n+" Behemoth";behPagine(true);const no=document.getElementById("bnone");if(no)no.hidden=n>0;}
function buildMBeh(){if(!document.getElementById("msl"))return;document.getElementById("msl").innerHTML=BD.map(b=>{const sg=b.s?Object.entries(b.s).map(([k,v])=>{const bn=Math.floor((v-10)/2);const bs=bn>=0?"+"+bn:""+bn;return`<div style="background:rgba(200,56,56,.06);padding:.3rem;text-align:center"><div style="font-family:'Cinzel',serif;font-size:.46rem;letter-spacing:.06em;color:#a06060;text-transform:uppercase">${k}</div><div style="font-size:.82rem;color:var(--text)">${v}</div><div style="font-size:.68rem;color:${bn>=0?'var(--ice)':'var(--fire)'}">${bs}</div></div>`}).join(""):"";const hg=b.hp?`<div style="font-size:.54rem;font-family:'Cinzel',serif;letter-spacing:.1em;text-transform:uppercase;color:#a06060;margin:.55rem 0 .25rem">PV</div><div style="display:flex;gap:.55rem;flex-wrap:wrap">${b.hp.map((v,i)=>`<span style="font-size:.74rem;color:var(--text2)">×${[1.2,1.3,1.4,1.5][i]}: <strong style="color:var(--text)">${v}</strong></span>`).join("")}</div>`:"";return`<div class="mbcard" data-cat="${b.c}" data-ae="${b.a}"><div class="mbh" onclick="const x=this.nextElementSibling;x.style.display=x.style.display==='none'?'block':'none';this.querySelector('.mbtg').textContent=x.style.display==='none'?'▼':'▲'">${typeof behIco==="function"?behIco(b.n):""}<div style="flex:1;min-width:0"><div style="font-family:'Cinzel',serif;font-size:.78rem;font-weight:600;color:var(--master2);margin-bottom:.35rem">${b.n}</div><div style="display:flex;gap:.3rem;flex-wrap:wrap"><span class="tag ${aTC[b.a]}">${aI[b.a]} ${b.a}</span><span class="tag" style="color:${cC[b.c]};border-color:${cC[b.c]}33">${cL[b.c]}</span></div></div><span class="mbtg" style="color:#a06060;font-size:.72rem">▼</span></div><div style="display:none;margin-top:.65rem;border-top:1px solid rgba(200,56,56,.1);padding-top:.6rem"><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:.3rem">${sg}</div>${hg}</div></div>`}).join("");}

/* WD: spostato in dati/manuale.js */
function buildW(){const L=["Lv 1–5","Lv 6–10","Lv 11–15","Lv 16–20","Lv 21–30"],righe=x=>(x.r||[]).map(r=>`<p><span class="mn-k">${r[0]}</span>${r[1]}</p>`).join("");document.getElementById("wgrid").innerHTML=WD.map(w=>`<div class="mn-c"><div class="ct">${w.n}</div><div>${w.t.split(" · ").map(x=>`<span class="mn-chip">${x}</span>`).join("")}</div><div class="mn-k" style="margin:.55rem 0 .25rem">Dado di danno</div><div class="wp-dice">${L.map((l,i)=>`<div><i>${l}</i><span>${w.tr[i]}</span></div>`).join("")}</div><div class="mn-row"><span class="mn-k">Cariche</span><span>${w.ch}</span></div>${w.bm?`<div class="wp-sp"><div class="wp-n">Mossa bonus</div>${w.bm.d?`<p>${w.bm.d}</p>`:""}${righe(w.bm)}</div>`:""}${w.sp.map(s=>`<div class="wp-sp"><div class="wp-n">${s.n}${s.tp?`<em>${s.tp}</em>`:""}</div>${righe(s)}</div>`).join("")}</div>`).join("");}

/* CD: spostato in dati/manuale.js */
function buildC(){let h="";for(const[cat,items] of Object.entries(CD)){h+=`<div class="cct" style="grid-column:1/-1">${cat}</div>`;if(typeof CDD!=="undefined"&&CDD[cat])h+=`<div class="cct-d">${CDD[cat]}</div>`;h+=items.map(c=>`<div class="ccrd"><div class="cn">${c.n}</div><div class="cr"><span class="clbl">+3</span><span style="color:var(--text)">${c.p3}</span></div><div class="cr"><span class="clbl">+6</span><span style="color:var(--gold2)">${c.p6}</span></div></div>`).join("");}document.getElementById("cgrid").innerHTML=h;}
/* PL_BEHEMOTHS: spostato in dati/plancia.js */

const PL_ELEMENTS=[{k:"Glaciale",c:"#7ec8e3"},{k:"Ardente",c:"#e05a20"},{k:"Folgorante",c:"#f0d020"},{k:"Terrestre",c:"#8b9d6b"},{k:"Radiante",c:"#d4a8ff"},{k:"Oscuro",c:"#a888d8"}];
/* Moltiplicatori dei PV (22/12): di base seguono il livello del Behemoth (PL_MULT_LV); il Master può scriverne uno suo, da 0,1 a 9,9. PV = COST × 10 × moltiplicatore. */
const PL_MULT_LV={1:"1.5",2:"2.0",3:"3.0",4:"4.0",5:"5.0",6:"8.0"};
const PL_LV_SLAYER={1:"1–4",2:"5–8",3:"9–12",4:"13–16",5:"17–20",6:"21 e oltre"};
function plPv(beh,m){return Math.ceil(Math.round(beh.stats.COST*(parseFloat(m)||1)*1000)/100);}
function plMultLv(s){return PL_MULT_LV[(s.cb&&s.cb.lv)||1];}
const PL_STAT_ORDER=["FOR","DES","COST","INT","SAG","CAR"];
let plCounter=0;
let plState={};
function plAdd(){
  const id="pl"+(plCounter++);
  plState[id]={behIndex:0,mult:PL_MULT_LV[1],multAuto:true,pvCurrent:"",tokens:{},malus:{},brokenParts:{},variazioni:""};
  PL_ELEMENTS.forEach(e=>{plState[id].tokens[e.k]=0;plState[id].malus[e.k]=false;});
  plRender();
}
function plDel(id){const s=plState[id],bn=(s&&typeof PL_BEHEMOTHS!=="undefined"&&PL_BEHEMOTHS[s.behIndex])?PL_BEHEMOTHS[s.behIndex].nome:"";tcjConferma({titolo:"Togliere questo Behemoth dalla Plancia?",testo:"La scheda"+(bn?" di <b>"+String(bn).replace(/</g,"&lt;")+"</b>":"")+" verrà tolta dalla Plancia, con i suoi PV e le parti rotte.",si:"Sì, togli",attesa:0}).then(function(ok){if(!ok)return;sfxPlay("drop");delete plState[id];plRender();});}
function plSetBeh(id,idx){plState[id].behIndex=parseInt(idx);plState[id].brokenParts={};delete plState[id].cb;plState[id].pvMan=0;plState[id].pvCurrent="";if(plState[id].multAuto){plState[id].mult=plMultLv(plState[id]);}plRender();}
/* PV massimi: quelli del moltiplicatore, oppure quelli scritti a mano dal Master (s.pvMan) */
function plPvMassimi(beh,s){return s.pvMan>0?s.pvMan:plPv(beh,s.mult);}
function plTieniDanni(s,prima){
  const cur=parseInt(s.pvCurrent,10);
  if(!isNaN(cur))s.pvCurrent=String(Math.max(0,plPvMassimi(PL_BEHEMOTHS[s.behIndex],s)-Math.max(0,prima-cur)));
}
/* PV gestiti a mano (22/12): cambiano solo la vita; livello, dadi e PV delle parti restano com'erano */
function plSetPvMan(id,v){
  const s=plState[id],b=PL_BEHEMOTHS[s.behIndex],prima=plPvMassimi(b,s),n=parseInt(v,10);
  if(v===null||v==="")s.pvMan=0;else if(n>0)s.pvMan=Math.min(99999,n);
  if(s.pvMan===plPv(b,s.mult))s.pvMan=0;
  plTieniDanni(s,prima);plRender();
}
function plPvPiu(id,q){const s=plState[id],b=PL_BEHEMOTHS[s.behIndex];plSetPvMan(id,Math.max(1,plPvMassimi(b,s)+q));}
function plPvCampo(id,s,beh){
  const c=plPv(beh,s.mult),t=[-50,-10,10,50].map(q=>`<button type="button" onclick="plPvPiu('${id}',${q})" aria-label="${q>0?"Aggiungi":"Togli"} ${Math.abs(q)} PV">${q>0?"+":"−"}${Math.abs(q)}</button>`);
  return `<div class="pl-pvman"><span class="pl-lbl">PV a mano</span>${t[0]}${t[1]}<input type="text" inputmode="numeric" value="${plPvMassimi(beh,s)}" aria-label="PV massimi scritti dal Master" onchange="plSetPvMan('${id}',this.value)">${t[2]}${t[3]}${s.pvMan?`<button type="button" class="pl-pvtorna" onclick="plSetPvMan('${id}','')">↺ Dal moltiplicatore: ${c}</button>`:`<small>Dal moltiplicatore: ${c}</small>`}</div>`;
}
/* cambia il moltiplicatore tenendo i danni già fatti al Behemoth */
function plCambiaMult(s,m){
  const b=PL_BEHEMOTHS[s.behIndex],prima=plPvMassimi(b,s);
  s.mult=m;plTieniDanni(s,prima);
}
/* Moltiplicatore scritto dal Master: da 0,1 a 9,9, con la virgola o col punto; vuoto = torna a seguire il livello */
function plMultNum(v){
  const n=parseFloat(String(v).trim().replace(",","."));
  return n>0?Math.min(9.9,Math.max(.1,Math.round(n*10)/10)).toFixed(1):null;
}
function plMultTx(m){return String(m).replace(/\.0$/,"").replace(".",",");}
function plSetMult(id,v){
  const s=plState[id],n=plMultNum(v),prima=plPvMassimi(PL_BEHEMOTHS[s.behIndex],s);
  if(!n&&String(v).trim()!==""){plRender();return;}
  s.multAuto=!n||n===plMultLv(s);s.mult=n||plMultLv(s);s.pvMan=0;
  plTieniDanni(s,prima);plRender();
}
/* mentre scrivi: i PV si calcolano subito */
function plMultVedi(id,v){
  const n=plMultNum(v),el=document.getElementById("pl-pvn-"+id);
  if(n&&el)el.textContent=plPv(PL_BEHEMOTHS[plState[id].behIndex],n);
}
function plMultCampo(id,s){
  const lv=(s.cb&&s.cb.lv)||1,sug=PL_MULT_LV[lv];
  return `<label class="pl-multx"><b>×</b><input id="pl-mult-${id}" type="text" inputmode="decimal" autocomplete="off" value="${plMultTx(s.mult)}" aria-label="Moltiplicatore dei PV, da 0,1 a 9,9" oninput="plMultVedi('${id}',this.value)" onfocus="this.select()" onkeydown="if(event.key==='Enter')this.blur()" onchange="plSetMult('${id}',this.value)"></label>`;
}
/* sotto i campi: il moltiplicatore consigliato per il livello */
function plMultNota(id,s){
  const lv=(s.cb&&s.cb.lv)||1,sug=PL_MULT_LV[lv];
  return `<div class="pl-multn">${s.multAuto?`Consigliato per il livello ${lv}.`:`<button type="button" onclick="plSetMult('${id}','')">↺ Livello ${lv}: ×${plMultTx(sug)}</button>`} Da 0,1 a 9,9, con la virgola o col punto.</div>`;
}
function plSetPvCur(id,v){plState[id].pvCurrent=v;}
function plSetVar(id,v){plState[id].variazioni=v;}
function plSetToken(id,elem,val){const cur=plState[id].tokens[elem];plState[id].tokens[elem]=(cur===val)?val-1:val;const v=plState[id].tokens[elem];plState[id].malus[elem]=v>=10;plRender();}
function plToggleMalus(id,elem){plState[id].malus[elem]=!plState[id].malus[elem];sfxPlay(plState[id].malus[elem]?"on":"off");plRender();}
function plPartTog(id,i){var s=plState[id];s.brokenParts[i]=s.brokenParts[i]?0:1;sfxPlay(s.brokenParts[i]?"crack":"mend");plRender();}
function plPartStep(id,i,d){var s=plState[id];var p=PL_DROPS[PL_BEHEMOTHS[s.behIndex].nome].p[i];var mx=p.rg?999:p.q;var v=(s.brokenParts[i]||0)+d;s.brokenParts[i]=Math.max(0,Math.min(mx,v));plRender();}
function plPartsReset(id){tcjConferma({titolo:"Riparare tutte le parti?",testo:"Tutte le parti rotte di questo Behemoth torneranno integre.",si:"Sì, ripara",attesa:0}).then(function(ok){if(!ok||!plState[id])return;sfxPlay("mend");plState[id].brokenParts={};plRender();});}
function plEsc(x){return (""+x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");}
function plRar(r){return "<span class='pl-rp "+r+"'>"+r+"</span>";}
/* PL_DROPS: spostato in dati/plancia.js */
function plDrops(id,soloRiepilogo){
  var s=plState[id], dm=PL_DROPS[PL_BEHEMOTHS[s.behIndex].nome];
  if(!dm)return "";
  var parts=dm.p.map(function(p,i){
    var c=s.brokenParts[i]||0, ctrl;
    if(p.q===1 && !p.rg){
      ctrl="<div class='pl-dcchk"+(c?" on":"")+"' onclick=\"plPartTog('"+id+"',"+i+")\">"+(c?"\u2713":"")+"</div>";
    }else{
      var mx=p.rg?"\u267b":("/"+p.q);
      ctrl="<div class='pl-dcstep'><button onclick=\"plPartStep('"+id+"',"+i+",-1)\""+(c<=0?" disabled":"")+">\u2212</button><span>"+c+" <i>"+mx+"</i></span><button onclick=\"plPartStep('"+id+"',"+i+",1)\""+(c>=(p.rg?999:p.q)?" disabled":"")+">+</button></div>";
    }
    var fl=(p.cd?"<span class='pl-dcfl c' title='condizionale'>\u26a1</span>":"")+(p.rg?"<span class='pl-dcfl r' title='si rigenera'>\u267b</span>":"");
    var yl=p.y>1?" <b>\u00d7"+p.y+"</b>":"";
    return "<div class='pl-dcpart'>"+ctrl+"<div class='pl-dcinfo'><div class='pl-dcl'>"+plEsc(p.l)+(p.q>1?" \u00d7"+p.q:"")+fl+"</div><div class='pl-dcm'>"+plEsc(p.m)+yl+"</div></div></div>";
  }).join("");
  var agg={},order=[];
  dm.p.forEach(function(p,i){var c=s.brokenParts[i]||0;if(c<=0)return;if(!agg[p.m]){agg[p.m]={q:0,r:p.r};order.push(p.m);}agg[p.m].q+=c*(p.y||1);});
  var mats=order.length?order.map(function(n){return "<div class='pl-dcmat'><span>"+plEsc(n)+" <b>\u00d7"+agg[n].q+"</b></span>"+plRar(agg[n].r)+"</div>";}).join(""):"<div class='pl-dcempty'>Nessuna parte rotta \u2014 spunta le parti qui sopra.</div>";
  var kills=dm.k.map(function(k){return "<div class='pl-dckill'><span>"+plEsc(k.m)+"</span>"+plRar(k.r)+"</div>";}).join("");
  var notes=(dm.nt&&dm.nt.length)?"<div class='pl-dcnotes'>"+dm.nt.map(function(n){return "<div>"+plEsc(n)+"</div>";}).join("")+"</div>":"";
  if(soloRiepilogo)return "<div class='pl-drops plc-riep'>"+notes+"<div class='pl-dcsub'>Materiali ottenuti</div><div class='pl-dcmats'>"+mats.replace("spunta le parti qui sopra","colpisci o segna le parti qui sopra")+"</div><div class='pl-dcsub'>Drop da Uccisione (casuali)</div>"+kills+"</div>";
  return "<div class='pl-drops'><span class='pl-lbl' style='display:flex;justify-content:space-between;align-items:center'>Parti rotte &amp; Drop <button class='pl-dcreset' onclick=\"plPartsReset('"+id+"')\">Azzera parti</button></span><div class='pl-dcparts'>"+parts+"</div>"+notes+"<div class='pl-dcsub'>Materiali ottenuti</div><div class='pl-dcmats'>"+mats+"</div><div class='pl-dcsub'>Drop da Uccisione (casuali)</div>"+kills+"</div>";
}
function plRender(){const el=document.getElementById("pl-list");if(!el)return;el.innerHTML=Object.keys(plState).map(id=>plCard(id)).join("");}
function plCard(id){
  const s=plState[id];const beh=PL_BEHEMOTHS[s.behIndex];const pvMax=plPvMassimi(beh,s);
  const options=PL_BEHEMOTHS.map((b,i)=>`<option value="${i}" ${i===s.behIndex?"selected":""}>${b.nome}</option>`).join("");
  const statsHTML=PL_STAT_ORDER.map(sk=>{const val=beh.stats[sk];const bon=beh.bonus[sk];const bs=bon>=0?"+"+bon:bon;return `<div class="pl-stat"><div class="sk">${sk}</div><div class="sv">${val}</div><div class="sb">${bs}</div></div>`;}).join("");
  const tokensHTML=PL_ELEMENTS.map(e=>{const val=s.tokens[e.k];const on=s.malus[e.k];let dots="";for(let n=1;n<=10;n++){const filled=n<=val;const bg=filled?e.c:"rgba(0,0,0,.25)";const bd=filled?e.c:"rgba(255,255,255,.18)";dots+=`<button class="pl-dot" style="background:${bg};border-color:${bd}" onclick="plSetToken('${id}','${e.k}',${n})" title="${n}"></button>`;}return `<div class="pl-trow"><span class="pl-tname" style="color:${e.c}">${e.k}</span><div class="pl-tdots">${dots}</div><span class="pl-malus ${on?'on':''}" style="color:${e.c}" onclick="plToggleMalus('${id}','${e.k}')">Malus</span></div>`;}).join("");
  const dropsHTML=plDrops(id);
  if(typeof plcSinistra==="function")return plCardLarga(id,s,beh,pvMax,statsHTML,tokensHTML);
  const dropsHTML2=dropsHTML;
  return `<div class="pl-card">
    <div class="pl-head"><button type="button" class="pl-ico" onclick="plOpenPick('${id}')" title="Scegli un altro Behemoth" aria-label="Scegli un altro Behemoth">${typeof behIco==="function"?behIco(beh.nome):""}</button><button type="button" class="pl-title-sel pl-title-btn" onclick="plOpenPick('${id}')" title="Scegli un altro Behemoth"><span>${beh.nome}</span><small>${beh.aether||""} ▾</small></button><button class="pl-del" onclick="plDel('${id}')" title="Rimuovi">×</button></div>
    <div style="margin-bottom:.7rem;display:flex;gap:.35rem;flex-wrap:wrap"><span class="tag t-${beh.aether}">${beh.aether}</span>${typeof plCatTag==="function"?plCatTag(beh.nome):""}</div>
    <div style="margin-bottom:.9rem"><span class="pl-lbl">Statistiche</span><div class="pl-stats">${statsHTML}</div></div>
    <hr class="pl-sep">
    <div style="margin-bottom:.9rem"><span class="pl-lbl">Punti Vita</span><div class="pl-pv">${plMultCampo(id,s)}<div class="pl-pvmax"><div class="n" id="pl-pvn-${id}">${pvMax}</div><div class="l">PV max</div></div><div class="pl-pvcur" style="display:flex;align-items:center;gap:.4rem"><span class="pl-lbl" style="margin:0">Attuali:</span><input type="text" inputmode="numeric" placeholder="${pvMax}" value="${s.pvCurrent}" oninput="plSetPvCur('${id}',this.value)"></div></div></div>
    <hr class="pl-sep">
    <div style="margin-bottom:.9rem"><span class="pl-lbl">Token Elementali (10 → malus)</span><div class="pl-tokens">${tokensHTML}</div></div>
    <hr class="pl-sep">
    ${dropsHTML2}
    <hr class="pl-sep">
    <div><span class="pl-lbl">Variazioni / Note</span><textarea class="pl-var" placeholder="Modifiche, abilità speciali, condizioni particolari..." oninput="plSetVar('${id}',this.value)">${s.variazioni}</textarea></div>
  </div>`;
}
/* Plancia larga: due colonne (combattimento a sinistra, parti con PV e loot a destra) */
function plCardLarga(id,s,beh,pvMax,statsHTML,tokensHTML){
  const cbs=s.cb||{};
  const pvCur=(parseInt(s.pvCurrent,10)>=0)?parseInt(s.pvCurrent,10):pvMax;
  const pct=Math.max(0,Math.min(100,Math.round(pvCur/pvMax*100)));
  return `<div class="pl-card plc-wide plc-con-lato${cbs.furia?" plc-furia":""}${cbs.aether?" plc-aether":""}">${plcLato(id)}
    <div class="pl-head"><button type="button" class="pl-ico" onclick="plOpenPick('${id}')" title="Scegli un altro Behemoth" aria-label="Scegli un altro Behemoth">${typeof behIco==="function"?behIco(beh.nome):""}</button><button type="button" class="pl-title-sel pl-title-btn" onclick="plOpenPick('${id}')" title="Scegli un altro Behemoth"><span>${beh.nome}</span><small>${beh.aether||""} ▾</small></button><button class="pl-del" onclick="plDel('${id}')" title="Rimuovi">×</button></div>
    <div class="plc-top">
      <div class="plc-top-a"><div style="margin-bottom:.5rem;display:flex;gap:.35rem;flex-wrap:wrap"><span class="tag t-${beh.aether}">${beh.aether}</span>${typeof plCatTag==="function"?plCatTag(beh.nome):""}</div><div class="pl-stats">${statsHTML}</div>${typeof plcTiriHTML==="function"?plcTiriHTML(id):""}</div>
      <div class="plc-top-b"><span class="pl-lbl">Punti Vita</span><div class="pl-pv">${plMultCampo(id,s)}<div class="pl-pvmax"><div class="n" id="pl-pvn-${id}">${pvMax}</div><div class="l">PV max</div></div><div class="pl-pvcur" style="display:flex;align-items:center;gap:.4rem"><span class="pl-lbl" style="margin:0">Attuali:</span><input type="text" inputmode="numeric" placeholder="${pvMax}" value="${s.pvCurrent}" onchange="plSetPvCur('${id}',this.value);plRender()"></div></div>
        ${plMultNota(id,s)}${plPvCampo(id,s,beh)}<div class="plc-pvbar"><div style="width:${pct}%"></div><span>${pvCur} / ${pvMax}</span><i style="left:50%"></i></div></div>
    </div>
    <div class="plc-grid">
      <div class="plc-col">${plcSinistra(id)}
        <hr class="pl-sep"><div style="margin-bottom:.9rem"><span class="pl-lbl">Token Elementali (10 → malus)</span><div class="pl-tokens">${tokensHTML}</div></div>
        <div><span class="pl-lbl">Variazioni / Note</span><textarea class="pl-var" placeholder="Modifiche, abilità speciali, condizioni particolari..." oninput="plSetVar('${id}',this.value)">${s.variazioni}</textarea></div>
      </div>
      <div class="plc-col plc-col-dx">${plcDestra(id)}${plDrops(id,true)}</div>
    </div>
  </div>`;
}


// ─── GENERATORE STATISTICHE UMANOIDI (Zona Master) ─────────────────────────
const NPC_STATS=[{k:"FOR",l:"Forza"},{k:"DES",l:"Destrezza"},{k:"COST",l:"Costituzione"},{k:"INT",l:"Intelligenza"},{k:"SAG",l:"Saggezza"},{k:"CAR",l:"Carisma"}];
let npcQty=1;
function npcMod(v){const m=Math.floor((v-10)/2);return m>=0?`+${m}`:`${m}`;}
function npcRollStats(level){
  const s={FOR:8,DES:8,COST:8,INT:8,SAG:8,CAR:8};
  const keys=Object.keys(s);
  for(let i=0;i<30;i++){const k=keys[Math.floor(Math.random()*keys.length)];s[k]+=1;}
  for(let lvl=2;lvl<=level;lvl+=2){const k=keys[Math.floor(Math.random()*keys.length)];s[k]+=2;}
  return s;
}
function npcSyncLvl(){
  document.getElementById("npc-lvl-val").textContent=document.getElementById("npc-lvl").value;
}
/* − e + accanto al livello (16/12/2026: i pulsanti chiamavano npcStep, che non esisteva, e non facevano nulla) */
function npcStep(d){const r=document.getElementById("npc-lvl");if(!r)return;const mn=+r.min||1,mx=+r.max||30;r.value=Math.max(mn,Math.min(mx,(parseInt(r.value,10)||mn)+d));npcSyncLvl();}
/* Quantità: un numero da scrivere (1–99), con − e + accanto */
const NPC_QMAX=99;
function npcSetQty(q){
  q=parseInt(q,10);npcQty=Math.max(1,Math.min(NPC_QMAX,isNaN(q)?1:q));
  const inp=document.getElementById("npc-qty");if(inp&&+inp.value!==npcQty)inp.value=npcQty;
}
function buildNpcQtyBtns(){
  const el=document.getElementById("npc-qty-btns");
  if(!el)return;
  el.innerHTML=`<div class="npc-qty"><button type="button" class="sc-cnt-btn" onclick="npcSetQty(npcQty-1)" aria-label="Uno in meno">−</button>`
    +`<input type="number" id="npc-qty" min="1" max="${NPC_QMAX}" step="1" inputmode="numeric" value="${npcQty}" aria-label="Quanti dossier generare" oninput="if(this.value!=='')npcSetQty(this.value)" onchange="npcSetQty(this.value)" onkeydown="if(event.key==='Enter'){event.preventDefault();npcSetQty(this.value);npcGenerate()}">`
    +`<button type="button" class="sc-cnt-btn" onclick="npcSetQty(npcQty+1)" aria-label="Uno in più">+</button></div>`;
}
/* Dossier umanoidi: tenuti come dati (NPC_DOSS) così si possono salvare e ritrovare su ogni dispositivo del Master */
let NPC_DOSS=[];
function npcSalva(){if(window.tcjMasterCambio)tcjMasterCambio("plancia");}
function npcGenerate(){
  sfxPlay("dice");
  const level=parseInt(document.getElementById("npc-lvl").value);
  const role=document.getElementById("npc-role").value.trim()||"Umanoide";
  const nuovi=[];
  npcNumera();
  /* numero progressivo per ruolo: la nuova Guardia di Ostia continua da dove arriva l'ultima */
  let base=NPC_DOSS.filter(d=>d.role===role).reduce((m,d)=>Math.max(m,d.num||0),0);
  for(let i=0;i<npcQty;i++){
    const stats=npcRollStats(level);
    const hp=20+(5+Math.floor((stats.COST-10)/2))*level;
    const nd={id:"d"+Date.now().toString(36)+i+Math.random().toString(36).slice(2,5),role:role,num:base+i+1,level:level,stats:stats,hp:hp,cur:hp,pv20:1,nuovo:i+1};
    if(typeof npcArmi==="function")npcArmi(nd);
    nuovi.push(nd);
  }
  NPC_DOSS=nuovi.concat(NPC_DOSS);
  npcRender();npcSalva();
}
function npcCard(d){
  const cls="sc npc-card"+(d.cur===0?" npc-down":(d.cur<=d.hp/4?" npc-low":""));
  const anim=d.nuovo?` style="animation:npcStamp .4s ease-out both;animation-delay:${(d.nuovo-1)*70}ms"`:"";
  return `<div class="${cls}" data-id="${d.id}"${anim}>
      <div class="npc-head">
        <div class="npc-tit"><span class="npc-num">#${d.num||"?"}</span><span class="scl" style="margin-bottom:0">${plEsc(d.role)}</span></div>
        <div class="npc-ctl">
          <div class="npc-pv"><div class="npc-pv-l">PV</div><div class="npc-pv-n"><span class="npc-cur">${d.cur}</span><span class="npc-max">/${d.hp}</span></div></div>
          <div class="npc-dmg"><input type="number" inputmode="numeric" placeholder="0" aria-label="PV da togliere" title="Scrivi i danni e premi Invio (un numero negativo cura)" onkeydown="if(event.key==='Enter'){event.preventDefault();npcDmg(this)}"><button type="button" onclick="npcDmg(this.previousElementSibling)" title="Togli PV">−</button></div>
          <span style="font-family:'Cinzel',serif;font-size:.62rem;letter-spacing:.08em;border:1px solid var(--master);color:var(--master2);padding:.15rem .55rem">LV. ${d.level}</span>
          <button type="button" class="npc-x" onclick="npcDel('${d.id}')" title="Elimina questo dossier" aria-label="Elimina questo dossier">✕</button>
        </div>
      </div>
      <div class="npc-stats">
        ${NPC_STATS.map(s=>`<div class="npc-st" title="${s.l}">
          <span class="npc-st-l">${s.k}</span>
          <span class="npc-st-v">${d.stats[s.k]} <b>${npcMod(d.stats[s.k])}</b></span>
        </div>`).join("")}
      </div>
      <div class="npc-form">PV = 20 + (5 + bonus COST ${npcMod(d.stats.COST)}) × Lv.${d.level} = ${d.hp}</div>
      ${typeof npcCombHTML==="function"?npcCombHTML(d):""}
    </div>`;
}
/* i dossier salvati prima dei numeri: li numero per ruolo, dal più vecchio */
function npcNumera(){
  const per={};
  NPC_DOSS.slice().reverse().forEach(d=>{per[d.role]=Math.max(per[d.role]||0,d.num||0);});
  NPC_DOSS.slice().reverse().forEach(d=>{if(!d.num){per[d.role]=(per[d.role]||0)+1;d.num=per[d.role];}});
}
function npcRender(){
  npcNumera();
  if(typeof npcArmi==="function"){let c=false;NPC_DOSS.forEach(d=>{if(npcArmi(d))c=true;});if(c)setTimeout(npcSalva,0);}
  const el=document.getElementById("npc-results");if(!el)return;
  el.innerHTML=(NPC_DOSS.length?`<div class="npc-tools"><span>${NPC_DOSS.length} ${NPC_DOSS.length===1?"dossier":"dossier"} salvati</span><button type="button" class="npc-clear" onclick="npcClear()">Svuota tutti</button></div>`:"")+(NPC_DOSS.length?`<div class="npc-griglia">${NPC_DOSS.map(npcCard).join("")}</div>`:"");
  NPC_DOSS.forEach(d=>{delete d.nuovo;});
}
function npcDel(id){const d=NPC_DOSS.find(x=>x.id===id);tcjConferma({titolo:"Eliminare questo dossier?",testo:"Il dossier"+(d&&d.role?" <b>"+String(d.role).replace(/</g,"&lt;")+"</b>":"")+" verrà tolto dai dossier umanoidi.",si:"Sì, elimina",attesa:0}).then(function(ok){if(!ok)return;NPC_DOSS=NPC_DOSS.filter(d=>d.id!==id);sfxPlay("drop");npcRender();npcSalva();});}
function npcClear(){if(!NPC_DOSS.length)return;tcjConferma({titolo:"Eliminare tutti i dossier?",testo:"Verranno tolti <b>tutti i "+NPC_DOSS.length+" dossier umanoidi</b> generati.",si:"Sì, elimina tutti",attesa:0}).then(function(ok){if(!ok)return;NPC_DOSS=[];sfxPlay("drop");npcRender();npcSalva();});}
/* Toglie al dossier i PV scritti nel riquadro (un numero negativo li restituisce, senza superare il massimo) */
function npcDmg(inp){
  const v=parseInt(inp.value,10);inp.value="";
  if(!v)return;
  const card=inp.closest(".sc"),d=NPC_DOSS.find(x=>x.id===card.dataset.id);if(!d)return;
  d.cur=Math.max(0,Math.min(d.hp,d.cur-v));
  card.querySelector(".npc-cur").textContent=d.cur;
  card.classList.toggle("npc-down",d.cur===0);
  card.classList.toggle("npc-low",d.cur>0&&d.cur<=d.hp/4);
  if(v>0){card.style.animation="";card.classList.remove("npc-hit");void card.offsetWidth;card.classList.add("npc-hit");}
  sfxPlay(v>0?"tick":"mend");
  inp.focus();npcSalva();
}

const TR=[{n:1,b:"ly",nm:"Triade Radiante",t:"Nascita, inizio, luce pura"},{n:2,b:"ly",nm:"Triade Folgorante",t:"Scoperta, energia, espansione"},{n:3,b:"ly",nm:"Triade Ardente",t:"Conflitto, coraggio, passione"},{n:4,b:"ly",nm:"Triade Terrestre",t:"Stabilità, costruzione, prosperità"},{n:5,b:"ly",nm:"Triade Congelante",t:"Silenzio, attesa, gelo"},{n:6,b:"ly",nm:"Triade Oscura",t:"Crepuscolo, introspezione"},{n:"p",txt:"✦ Passaggio da Lyra a Kornos ✦",sub:"Giorno 30 Triade Oscura → Giorno 1 Triade Alborea"},{n:7,b:"ko",nm:"Triade Alborea",t:"Rinascita, memoria, chiarore dopo l'ombra"},{n:8,b:"ko",nm:"Triade Tuonante",t:"Turbolenza, prova, voce interiore"},{n:9,b:"ko",nm:"Triade Fiammeggiante",t:"Purificazione, rivoluzione"},{n:10,b:"ko",nm:"Triade Sporizzata",t:"Decomposizione, metamorfosi"},{n:11,b:"ko",nm:"Triade Algente",t:"Morte apparente, immobilità"},{n:12,b:"ko",nm:"Triade Foscomanto",t:"Oscurità totale, fine del ciclo"},{n:"p2",txt:"✦ Passaggio da Kornos a Lyra ✦",sub:"Giorno 30 Triade Foscomanto → Giorno 1 Triade Radiante"}];
function buildTR(){document.getElementById("trgrid").innerHTML=TR.map(t=>{if(t.n==="p"||t.n==="p2")return`<div class="tbanner" style="grid-column:1/-1">${t.txt}<br><span style="font-size:.8rem">${t.sub}</span></div>`;const badge=t.b==="ly"?`<div class="bly">🌕 Lyra</div>`:`<div class="bko">🌑 Kornos</div>`;return`<div class="trc"><div class="trn">${t.n}</div>${badge}<div class="trnm">${t.nm}</div><div class="trtm">${t.t}</div></div>`;}).join("");}

function swTab(id,btn){sfxPlay("swish");var _p=document.getElementById("p-"+id),_b=_p&&_p.closest(".bbox");if(_b)_b.scrollTop=0;document.querySelectorAll(".mtab").forEach(t=>t.classList.remove("active"));document.querySelectorAll(".mpanel").forEach(p=>p.classList.remove("active"));btn.classList.add("active");document.getElementById("p-"+id).classList.add("active");}

let mOpen=false;
function openpw(){if(mOpen){document.getElementById("ms").scrollIntoView({behavior:"smooth"});return;}document.getElementById("pwo").classList.add("open");if(window.__sfxLock){window.__sfxLock();}setTimeout(()=>document.getElementById("pwi").focus(),100);}
function closepw(){document.getElementById("pwo").classList.remove("open");document.getElementById("pwi").value="";document.getElementById("pwe").style.display="none";}
function chkpw(){if(window.tcjMasterProva)tcjMasterProva();}   /* accesso con il token del Master: js/master-accesso.js */
function playUnlock(){var ov=document.getElementById("munlock"),wrap=document.getElementById("sigilWrap");if(!ov||!wrap){revealMaster();return;}var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion:reduce)").matches;wrap.classList.remove("gold","appear");document.getElementById("sigilSvg").style.opacity="";ov.style.display="flex";if(window.__sfxSigil){window.__sfxSigil();}requestAnimationFrame(function(){ov.classList.add("show");requestAnimationFrame(function(){wrap.classList.add("appear");});});if(reduce){setTimeout(function(){wrap.classList.add("gold");},350);setTimeout(revealMaster,1500);return;}setTimeout(function(){wrap.classList.add("gold");},2400);setTimeout(explodeSigil,4800);}
function explodeSigil(){var svg=document.getElementById("sigilSvg"),cv=document.getElementById("munlockCanvas");if(!svg||!cv){revealMaster();return;}if(window.__sfxBurst){window.__sfxBurst();}var rect=svg.getBoundingClientRect(),DPR=Math.min(window.devicePixelRatio||1,2),IW=window.innerWidth,IH=window.innerHeight;cv.width=IW*DPR;cv.height=IH*DPR;cv.style.width=IW+"px";cv.style.height=IH+"px";var ctx=cv.getContext("2d");ctx.setTransform(DPR,0,0,DPR,0,0);svg.style.transition="opacity .3s ease";svg.style.opacity="0";var cx=rect.left+rect.width/2,cy=rect.top+rect.height/2,ser=new XMLSerializer().serializeToString(svg),img=new Image();img.onload=function(){var w=Math.max(2,Math.round(rect.width)),h=Math.max(2,Math.round(rect.height)),sc=document.createElement("canvas");sc.width=w;sc.height=h;var sx=sc.getContext("2d");sx.drawImage(img,0,0,w,h);var data=null;try{data=sx.getImageData(0,0,w,h).data;}catch(e){data=null;}var parts=[];if(data){var step=Math.max(5,Math.round(Math.min(w,h)/42));for(var y=0;y<h;y+=step){for(var x=0;x<w;x+=step){if(data[(y*w+x)*4+3]>25){var px=rect.left+x,py=rect.top+y,dx=px-cx,dy=py-cy,dist=Math.sqrt(dx*dx+dy*dy)||1,ang=Math.atan2(dy,dx)+(Math.random()-0.5)*0.5,spd=2+Math.random()*5.5+(dist/Math.max(w,h))*8.5;parts.push({x:px,y:py,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd-1.8,life:1,sz:2+Math.random()*3.8,rot:Math.random()*6.28,vr:(Math.random()-0.5)*0.32});}}}}var t0=null,fst=null;function fr(ts){if(t0===null){t0=ts;}var dt=Math.min((ts-t0)/16.7,3);t0=ts;if(fst===null){fst=ts;}var elp=(ts-fst)/1000;ctx.clearRect(0,0,IW,IH);ctx.globalCompositeOperation="lighter";if(elp<0.75){var kk=elp/0.75,fa=Math.pow(1-kk,1.6),rad=Math.max(IW,IH)*0.05+kk*Math.max(IW,IH)*0.5;var rg=ctx.createRadialGradient(cx,cy,rad*0.62,cx,cy,rad);rg.addColorStop(0,"rgba(255,240,200,0)");rg.addColorStop(0.82,"rgba(255,224,150,"+(0.26*fa)+")");rg.addColorStop(1,"rgba(255,210,120,0)");ctx.fillStyle=rg;ctx.beginPath();ctx.arc(cx,cy,rad,0,6.2832);ctx.fill();var cf=ctx.createRadialGradient(cx,cy,0,cx,cy,130);cf.addColorStop(0,"rgba(255,250,232,"+(0.55*fa)+")");cf.addColorStop(1,"rgba(255,240,200,0)");ctx.fillStyle=cf;ctx.beginPath();ctx.arc(cx,cy,130,0,6.2832);ctx.fill();}var alive=false;for(var n=0;n<parts.length;n++){var pt=parts[n];if(pt.life<=0){continue;}alive=true;pt.x+=pt.vx*dt;pt.y+=pt.vy*dt;pt.vy+=0.08*dt;pt.vx*=0.99;pt.vy*=0.99;pt.life-=0.005*dt;pt.rot+=pt.vr*dt;var a=pt.life<0?0:pt.life;ctx.save();ctx.translate(pt.x,pt.y);ctx.rotate(pt.rot);ctx.globalAlpha=a;ctx.fillStyle=a>0.6?"#fff2cc":"#e8c463";ctx.fillRect(-pt.sz,-pt.sz,pt.sz*2,pt.sz*2);ctx.restore();}ctx.globalCompositeOperation="source-over";if(alive||elp<0.8){requestAnimationFrame(fr);}else{ctx.clearRect(0,0,IW,IH);}}requestAnimationFrame(fr);setTimeout(revealMaster,3000);};img.onerror=function(){setTimeout(revealMaster,200);};img.src="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(ser);}
function revealMaster(){try{paRefresh();paTheme();slRender();if(mThemeActive())setTimeout(function(){sfxPlay("gong")},350);}catch(e){}var ov=document.getElementById("munlock"),ms=document.getElementById("ms"),b=document.getElementById("mbtn");if(b){b.textContent="\uD83D\uDD13 Master";b.classList.add("unlocked");}if(ms){ms.style.display="block";}if(ov){ov.classList.remove("show");setTimeout(function(){ov.style.display="none";var c=document.getElementById("munlockCanvas");if(c){var cc=c.getContext("2d");cc.setTransform(1,0,0,1,0,0);cc.clearRect(0,0,c.width,c.height);}var wrap=document.getElementById("sigilWrap");if(wrap){wrap.classList.remove("appear","gold");}var sg=document.getElementById("sigilSvg");if(sg){sg.style.opacity="";}},1300);}if(ms){setTimeout(function(){ms.scrollIntoView({behavior:"smooth"});},1550);}}
function updNav(){const ss=document.querySelectorAll("section[id]");const ls=document.querySelectorAll(".nav-links a");let cur="";ss.forEach(s=>{if(window.scrollY>=s.offsetTop-80)cur=s.id});ls.forEach(l=>l.classList.toggle("active",l.getAttribute("href")==="#"+cur));}
function loadMN(){["generale","sessione","trame","npc"].forEach(t=>{const s=localStorage.getItem("tcj-mn-"+t),e=document.getElementById("mn-"+t);if(s&&e)e.value=s;});}

function mod(v){const m=Math.floor((v-10)/2);return(m>=0?"+":"")+m;}

function buildMCards(data,maxStat,containerId){const el=document.getElementById(containerId);if(!el)return;el.innerHTML=data.map(d=>{const sHtml=Object.entries(d.s).map(([k,v])=>{const pct=Math.round(v/maxStat*100);return`<div><div style="display:flex;justify-content:space-between;margin-bottom:2px"><span style="font-family:'Cinzel',serif;font-size:.52rem;letter-spacing:.08em;text-transform:uppercase;color:#a06060">${k}</span><span style="font-size:.78rem;color:var(--text)">${v} <span style="color:#906060;font-size:.68rem">(${mod(v)})</span></span></div><div style="height:2px;background:rgba(200,56,56,.1)"><div style="height:100%;width:${pct}%;background:${d.ac};opacity:.75"></div></div></div>`;}).join("");const wpn=(d.wf||d.wp)?`<div style="margin-top:.7rem;font-size:.76rem;color:#c09060">⚔ <strong style="color:var(--text)">${d.wf||d.wp}</strong></div>`:"";const mech=d.mech?d.mech.map(([k,v])=>`<div style="display:flex;gap:.5rem;margin-top:.3rem;font-size:.76rem"><span style="font-family:'Cinzel',serif;font-size:.54rem;letter-spacing:.06em;text-transform:uppercase;color:#a06060;min-width:92px;flex-shrink:0;padding-top:.12rem">${k}</span><span style="color:var(--text2)">${v}</span></div>`).join(""):"";const art=d.ar?`<div style="margin-top:.7rem;font-size:.76rem;color:#c09060">◈ <strong style="color:var(--text)">${d.ar}</strong>${d.ad?` <span style="color:var(--text2);font-style:italic">— ${d.ad}</span>`:""}</div>`:"";const lvl=d.lv?`<div style="margin-top:.55rem;font-size:.62rem;color:#806060">Livello ${d.lv}</div>`:"";const quote=d.q?`<div style="margin-top:.55rem;padding:.5rem .65rem;background:rgba(200,56,56,.06);border-left:2px solid ${d.ac};font-size:.78rem;color:var(--text2);font-style:italic">${d.q}</div>`:"";const note=d.nt?`<div style="margin-top:.6rem;border-top:1px solid rgba(200,56,56,.1);padding-top:.55rem;font-size:.78rem;color:#a08080;font-style:italic">${d.nt}</div>`:"";return`<div class="mbcard" style="border-top:3px solid ${d.ac}${d.villain?';border:1px solid rgba(224,90,32,.4);border-top:3px solid #e05a20':''}"><div class="mbh" onclick="const x=this.nextElementSibling;x.style.display=x.style.display==='none'?'block':'none';this.querySelector('.mbtg').textContent=x.style.display==='none'?'▼':'▲'">${containerId!=="grid-mael"&&typeof maeIco==="function"?maeIco(d.nm):""}<div style="flex:1;min-width:0"><div style="font-size:.52rem;font-family:'Cinzel',serif;letter-spacing:.1em;text-transform:uppercase;color:${d.ac};margin-bottom:.15rem">${d.ae}</div><div style="font-family:'Cinzel',serif;font-size:.92rem;font-weight:700;color:var(--master2)">${d.nm}</div><div style="font-size:.72rem;color:#a08080;margin-top:.1rem">${d.rl}</div></div><div style="text-align:right;flex-shrink:0;margin-left:.6rem;display:flex;align-items:center;gap:.6rem"><div><div style="font-size:.5rem;color:#a06060;font-family:'Cinzel',serif;letter-spacing:.08em;text-transform:uppercase">HP</div><div style="font-size:1.3rem;color:${d.ac};font-family:'Cinzel Decorative',serif;line-height:1;font-weight:700">${d.hp}</div></div><span class="mbtg" style="color:#a06060;font-size:.72rem">▼</span></div></div><div style="display:none;margin-top:.7rem;border-top:1px solid rgba(200,56,56,.1);padding-top:.65rem"><div style="display:grid;grid-template-columns:1fr 1fr;gap:.4rem .75rem">${sHtml}</div>${wpn}${mech}${art}${lvl}${quote}${note}</div></div>`;}).join("");}
/* MD, AD, MND: schede della Zona Master, ora nel repository privato tcj-master (caricate da js/master-cache.js) */


/* CONT_DATA: spostato in dati/continenti.js */

function showCont(id){
  const d=CONT_DATA[id];if(!d)return;
  if(id==="ramsgate")sfxPlay("bell");else sfxPlay("orb",id);
  // Nascondi tutti i label, mostra solo quello cliccato
  ["ardente","terrestre","folgorante","radiante","glaciale","oscuro","ramsgate"].forEach(k=>{
    const lbl=document.getElementById("lbl-"+k);
    if(lbl)lbl.style.opacity=k===id?"1":"0";
  });
  const p=document.getElementById("cont-panel");
  const icon=document.getElementById("cp-icon");
  icon.textContent=d.icon;
  icon.style.background=d.bg;
  document.getElementById("cp-title").textContent=d.name;
  document.getElementById("cp-title").style.color=d.color;
  document.getElementById("cp-cap").textContent=d.capital;
  document.getElementById("cp-ruler").textContent=d.ruler;
  document.getElementById("cp-lore").innerHTML=d.lore;
  const det=document.getElementById("cp-detail");
  if(d.detail){det.textContent=d.detail;det.style.display="block";}else{det.style.display="none";}
  p.classList.add("visible");
  // Scroll verso il pannello
  setTimeout(()=>p.scrollIntoView({behavior:"smooth",block:"nearest"}),50);
}
function closeCont(){
  sfxPlay("swish");
  ["ardente","terrestre","folgorante","radiante","glaciale","oscuro","ramsgate"].forEach(k=>{
    const lbl=document.getElementById("lbl-"+k);
    if(lbl)lbl.style.opacity="0";
  });
  const p=document.getElementById("cont-panel");
  p.classList.remove("visible");
}
function initMapClicks(){
  ["ardente","terrestre","folgorante","radiante","glaciale","oscuro","ramsgate"].forEach(id=>{
    const g=document.getElementById("isl-"+id);
    if(g)g.addEventListener("click",()=>showCont(id));
  });
}

/* armi e celle del Manuale: costruite quando il Manuale si avvicina allo schermo (o quando la ricerca le chiede) */
let mnFatto=false;
function tcjManuale(){if(mnFatto)return;if(!document.getElementById("wgrid"))return;/* pagina senza il Manuale (sito della scheda) */mnFatto=true;try{buildW();buildC();}catch(e){console.error(e);}}
function mnQuandoVicino(){const m=document.getElementById("manuale");if(!m||!("IntersectionObserver" in window)){tcjManuale();return;}const io=new IntersectionObserver(v=>{if(v.some(x=>x.isIntersecting)){io.disconnect();tcjManuale();}},{rootMargin:"1500px 0px"});io.observe(m);}
window.addEventListener("load",()=>{buildBeh();mnQuandoVicino();buildTR();loadMN();mlLoad();scBuild();initMapClicks();try{document.querySelectorAll(".al-ov,.cr-ov").forEach(function(o){document.body.appendChild(o)});htlBuild();wmRoute();wmHoverInit();mlInit();calRender();}catch(e){console.error(e)}try{nvInit();nvToggleAll(localStorage.getItem("tcj_nv_all")==="1");}catch(e){}try{orbInit();orbSet("att",scGv("sc-natt-s"),true);orbSet("def",scGv("sc-ndef-s"),true);}catch(e){}buildNpcQtyBtns();if(!Object.keys(plState).length)plAdd();});
window.addEventListener("scroll",updNav,{passive:true});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closepw();});
