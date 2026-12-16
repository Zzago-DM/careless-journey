/* Zona Master › 🌀 Visione (14/12/2026)
   Il Master sceglie uno o più player, una lingua e un testo: sullo schermo di quei player, su qualunque sito della
   campagna stiano guardando, parte la «visione» (js/visione.js): lo schermo sfuma nel loro Aether, arriva il loro
   effetto (o quello dell'elemento scelto: ghiaccio, catrame, edera, luce, fiamme, scosse), poi la scritta nella lingua scelta che si trasforma nel
   testo vero. Resta sullo schermo finché il player non tocca per chiuderla (16/12/2026).
   Dove va: nel repository privato di ogni player scelto, file visione.json ({ v: { id, t, elemento, lingua, testo } }),
   scritto con il token del Master. Lo legge solo quel player (js/siti-menu.js, ogni 12 secondi circa):
   arriva entro pochi secondi e solo se è stata mandata negli ultimi 3 minuti. */
(function(){
"use strict";
var ms = document.getElementById("ms"); if(!ms) return;
var EL = [["glaciale", "❄️ Glaciale · ghiaccio che si crepa"], ["oscuro", "🌑 Oscuro · catrame dai bordi"], ["terrestre", "🌍 Terrestre · edera e rovi"],
  ["radiante", "✨ Radiante · luce dal centro"], ["ardente", "🔥 Ardente · fiamme dal basso"], ["folgorante", "⚡ Folgorante · scosse dal centro"]];
var PG = [["athena", "Athena", "#7ec8e3"], ["panlan", "Pan Lan", "#9b6cf0"], ["asonnes", "Asonnes", "#e6c8ff"]];
function leggiJ(k){ try { return JSON.parse(localStorage.getItem(k) || "null") || {}; } catch(_){ return {}; } }
function tok(){ return leggiJ("tcjgh_master").token || ""; }
function esc(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function b64e(t){ var by = new TextEncoder().encode(t), bin = ""; for(var i = 0; i < by.length; i += 0x8000) bin += String.fromCharCode.apply(null, by.subarray(i, i + 0x8000)); return btoa(bin); }
function gh(metodo, repo, file, corpo){
  var h = { "Accept": "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "Authorization": "Bearer " + tok() };
  if(corpo) h["Content-Type"] = "application/json";
  return fetch("https://api.github.com/repos/Zzago-DM/" + repo + "/contents/" + file + (metodo === "GET" ? "?_=" + Date.now().toString(36) : ""), { method: metodo, headers: h, body: corpo ? JSON.stringify(corpo) : undefined, cache: "no-store" });
}
/* il file della visione si riscrive ogni volta: serve solo lo sha per sovrascriverlo */
function scrivi(pg, v, tent){
  tent = tent || 0;
  return gh("GET", "tcj-" + pg, "visione.json").then(function(r){ return r.status === 404 ? null : r.ok ? r.json() : Promise.reject(r); })
    .then(function(j){
      var corpo = { message: "Visione del Master", content: b64e(JSON.stringify({ app: "the-careless-journey", tipo: "visione", v: v })) };
      if(j && j.sha) corpo.sha = j.sha;
      return gh("PUT", "tcj-" + pg, "visione.json", corpo);
    }).then(function(r){
      if((r.status === 409 || r.status === 422) && tent < 3) return scrivi(pg, v, tent + 1);
      if(!r.ok) throw r;
    });
}

/* ---------- la finestra ---------- */
var CSS = '.vz-ov{position:fixed;inset:0;z-index:4000;background:rgba(0,0,0,.72);display:flex;align-items:center;justify-content:center;padding:1rem}' +
  '.vz-ov[hidden]{display:none}' +
  '.vz{width:min(560px,100%);max-height:calc(100dvh - 2rem);overflow:auto;background:#0b0c12;border:1px solid var(--master,#c84848);border-radius:14px;padding:1rem 1.1rem;box-shadow:0 20px 60px -20px var(--master,#c84848);color:#e8e0d0}' +
  '.vz-t{display:flex;align-items:center;gap:.6rem;margin-bottom:.9rem;font-family:"Cinzel",serif;font-size:.85rem;letter-spacing:.14em;text-transform:uppercase;color:var(--master2,#ff6060)}' +
  '.vz-t span{margin-right:auto}.vz-x{width:2rem;height:2rem;border-radius:50%;border:1px solid rgba(255,255,255,.2);background:none;color:#ddd;cursor:pointer}' +
  '.vz-l{font-family:"Cinzel",serif;font-size:.6rem;letter-spacing:.16em;text-transform:uppercase;color:#908878;margin:.8rem 0 .35rem}' +
  '.vz-pg{display:flex;gap:.4rem;flex-wrap:wrap}' +
  '.vz-pg label{display:flex;align-items:center;gap:.35rem;padding:.4rem .75rem;border:1px solid rgba(255,255,255,.15);border-radius:99px;cursor:pointer;font-size:.95rem}' +
  '.vz-pg input{accent-color:var(--master,#c84848)}' +
  '.vz select,.vz textarea{width:100%;box-sizing:border-box;font:inherit;font-size:.95rem;color:#eee;background:#07080c;border:1px solid rgba(255,255,255,.18);border-radius:8px;padding:.5rem .6rem}' +
  '.vz textarea{min-height:5.5rem;resize:vertical}' +
  '.vz-az{display:flex;gap:.5rem;flex-wrap:wrap;margin-top:1rem}' +
  '.vz-az button{font-family:"Cinzel",serif;font-size:.66rem;letter-spacing:.12em;text-transform:uppercase;border-radius:6px;padding:.6rem 1rem;cursor:pointer}' +
  '.vz-prova{background:none;color:#e8e0d0;border:1px solid rgba(255,255,255,.25)}' +
  '.vz-manda{background:var(--master,#c84848);color:#fff;border:1px solid var(--master,#c84848)}' +
  '.vz-manda:disabled{opacity:.55;cursor:default}' +
  '.vz-msg{font-size:.9rem;margin-top:.6rem;color:#cfc6b6;min-height:1.2em}.vz-msg.err{color:#ff9a9a}' +
  '.vz-nota{font-size:.82rem;color:#908878;font-style:italic;margin:.3rem 0 0}';
var ov = null;
function apri(){
  if(!document.getElementById("vz-stile")){ var st = document.createElement("style"); st.id = "vz-stile"; st.textContent = CSS; document.head.appendChild(st); }
  if(!ov){
    ov = document.createElement("div"); ov.className = "vz-ov"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-modal", "true"); ov.setAttribute("aria-label", "Visione");
    document.body.appendChild(ov);
    ov.addEventListener("click", clic);
    document.addEventListener("keydown", function(e){ if(e.key === "Escape" && ov && !ov.hidden) chiudi(); });
  }
  var pronte = window.LINGUE ? Promise.resolve() : (window.tcjCarica ? tcjCarica("lingue") : Promise.resolve());
  pronte.then(function(){
    var lingue = window.LINGUE ? LINGUE.elenco() : [];
    ov.innerHTML = '<div class="vz"><div class="vz-t"><span>🌀 Visione</span><button type="button" class="vz-x" aria-label="Chiudi">✕</button></div>'
      + '<div class="vz-l">A chi</div><div class="vz-pg">' + PG.map(function(p){ return '<label style="border-color:' + p[2] + '55"><input type="checkbox" value="' + p[0] + '"> <span style="color:' + p[2] + '">' + p[1] + '</span></label>'; }).join("") + '</div>'
      + '<div class="vz-l">Elemento</div><select id="vz-el"><option value="">L\'Aether di ciascuno</option>'
      + EL.map(function(e){ return '<option value="' + e[0] + '">' + e[1] + '</option>'; }).join("") + '</select>'
      + '<div class="vz-l">In che lingua compare la scritta</div><select id="vz-lg"><option value="madre">Nella lingua madre di ciascuno</option><option value="">Nessuna: subito in italiano</option>'
      + lingue.map(function(l){ return '<option value="' + esc(l.k) + '">' + esc(l.n) + '</option>'; }).join("") + '</select>'
      + '<div class="vz-l">Il testo (quello vero, in italiano)</div><textarea id="vz-txt" maxlength="400" placeholder="Es. Ti vedo, Slayer."></textarea>'
      + '<p class="vz-nota">Sullo schermo di ognuno: l\'effetto dell\'elemento, poi la scritta nella lingua scelta che si trasforma nel testo vero. Resta lì finché il player non tocca per chiuderla.</p>'
      + '<div class="vz-az"><button type="button" class="vz-prova">👁 Prova qui</button><button type="button" class="vz-manda">🌀 Manda la visione</button></div><div class="vz-msg" id="vz-msg" aria-live="polite"></div></div>';
    ov.hidden = false;
    var t = document.getElementById("vz-txt"); if(t) t.focus();
  });
}
function chiudi(){ if(ov) ov.hidden = true; }
function msg(t, err){ var m = document.getElementById("vz-msg"); if(m){ m.textContent = t; m.classList.toggle("err", !!err); } }
function dati(){
  return {
    pg: [].map.call(ov.querySelectorAll(".vz-pg input:checked"), function(x){ return x.value; }),
    elemento: document.getElementById("vz-el").value,
    lingua: document.getElementById("vz-lg").value,
    testo: document.getElementById("vz-txt").value.trim()
  };
}
function caricaVisione(){
  if(window.tcjVisione) return Promise.resolve();
  return new Promise(function(ok){ var s = document.createElement("script"); s.src = (window.TCJ_BASE_MASTER || "") + "js/visione.js?v=" + Date.now().toString(36); s.onload = s.onerror = function(){ ok(); }; document.head.appendChild(s); });
}
function clic(e){
  if(e.target === ov || e.target.closest(".vz-x")){ chiudi(); return; }
  if(e.target.closest(".vz-prova")){
    var d = dati(); if(!d.testo){ msg("Scrivi il testo.", true); return; }
    chiudi();
    caricaVisione().then(function(){ return window.tcjVisione({ pg: d.pg[0] || "athena", elemento: d.elemento, lingua: d.lingua, testo: d.testo }); }).then(function(){ if(ov) ov.hidden = false; });
    return;
  }
  var bm = e.target.closest(".vz-manda");
  if(bm){
    var x = dati();
    if(!x.pg.length){ msg("Scegli almeno un player.", true); return; }
    if(!x.testo){ msg("Scrivi il testo.", true); return; }
    if(!tok()){ msg("Serve il token del Master su questo dispositivo.", true); return; }
    var v = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: Date.now(), elemento: x.elemento, lingua: x.lingua, testo: x.testo.slice(0, 400) };
    bm.disabled = true; bm.textContent = "Invio…"; msg("");
    Promise.all(x.pg.map(function(pg){ return scrivi(pg, v).then(function(){ return [pg, true]; }, function(){ return [pg, false]; }); })).then(function(es){
      bm.disabled = false; bm.textContent = "🌀 Manda la visione";
      var no = es.filter(function(r){ return !r[1]; }).map(function(r){ return PG.filter(function(p){ return p[0] === r[0]; })[0][1]; });
      if(no.length) msg("Non sono riuscito a mandarla a: " + no.join(", ") + ". Riprova.", true);
      else msg("Mandata. La vedranno entro una quindicina di secondi, su qualunque sito della campagna abbiano aperto.");
    });
  }
}

/* il pulsante in cima alla Plancia di comando, accanto a ⏱ Turni */
function pulsante(){
  var c = ms.querySelector(".pc-comandi"); if(!c || c.querySelector(".zm-b-visione")) return !!c;
  var b = document.createElement("button"); b.type = "button"; b.className = "pc-vista zm-b-visione"; b.textContent = "🌀 Visione";
  b.addEventListener("click", apri); c.insertBefore(b, c.firstChild);
  return true;
}
if(!pulsante()){ var n = 0, iv = setInterval(function(){ if(pulsante() || ++n > 40) clearInterval(iv); }, 250); }
window.tcjMasterVisione = apri;
})();
