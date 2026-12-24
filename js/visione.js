/* Visioni del Master (14/12/2026) — la parte che si vede sullo schermo del player, su qualunque sito della campagna.
   Il Master (Zona Master › «🌀 Visione», js/master-visioni.js) sceglie uno o più player, un elemento, una lingua e un testo.
   Sullo schermo del player (16/12/2026: la visione resta finché il player non la chiude):
     1. lo schermo sfuma nel colore dell'elemento e arriva il suo effetto (js/sblocco-zone.js):
        Glaciale ghiaccio che si crepa · Oscuro catrame dai bordi · Terrestre edera e rovi ·
        Radiante luce dal centro (l'opposto dell'Oscuro) · Ardente fiamme dal basso · Folgorante scosse dal centro;
     2. al centro compare la scritta nella lingua scelta dal Master (js/lingue.js);
     3. la scritta si trasforma, lettera per lettera, nel testo vero in italiano;
     4. la visione resta sullo schermo; quando il testo italiano è tutto comparso, il player tocca (o preme un tasto)
        e tutto si ritira: lo schermo torna com'era.
   Uso: tcjVisione({ pg: "athena" | "panlan" | "asonnes", elemento: "glaciale" | … | "" (= Aether del player),
                     lingua: "rune" | … | "madre" | "", testo: "…" }).
   Si carica da solo (anche sugli altri siti, dall'indirizzo del sito della campagna) quando arriva una visione. */
(function(){
"use strict";
if(window.tcjVisione) return;
var BASE = window.TCJ_BASE || (/\/careless-journey\//.test(location.pathname) || location.pathname === "/" ? "" : "https://zzago-dm.github.io/careless-journey/");
/* ogni elemento ha il suo effetto (js/sblocco-zone.js) e i suoi colori; se il Master non sceglie, vale l'Aether del player */
var PG_AE = { athena: "glaciale", panlan: "oscuro", asonnes: "radiante" };
var AE = {
  glaciale:   { c: "#7ec8e3", txt: "#e6f8ff", bg: "rgba(24,70,98,.95)",  lastra: "rgba(0,10,22,.55)" },
  oscuro:     { c: "#a57cf0", txt: "#ece2ff", bg: "rgba(34,12,66,.96)",  lastra: "rgba(6,0,14,.6)" },
  terrestre:  { c: "#5fae50", txt: "#eef8e2", bg: "rgba(20,50,20,.95)",  lastra: "rgba(2,10,2,.58)" },
  radiante:   { c: "#ffffff", txt: "#3a1d5c", bg: "rgba(70,48,86,.95)",  lastra: "rgba(255,250,240,.5)" },
  ardente:    { c: "#ff6a2a", txt: "#fff3cf", bg: "rgba(80,14,6,.95)",   lastra: "rgba(40,4,0,.45)" },
  folgorante: { c: "#f0d020", txt: "#fffbe2", bg: "rgba(34,30,6,.96)",   lastra: "rgba(0,0,0,.55)" }
};
var CSS = '.vis{position:fixed;inset:0;z-index:2147483100;pointer-events:auto;overflow:hidden;opacity:0;cursor:default}' +
  '.vis-bg{position:absolute;inset:0}' +
  '.vis canvas{position:absolute;inset:0;width:100%;height:100%}' +
  '.vis-lastra{position:absolute;left:50%;top:50%;width:min(1000px,120vw);height:min(560px,70vh);transform:translate(-50%,-50%);opacity:0;pointer-events:none}' +
  '.vis-txt{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(760px,88vw);text-align:center;font-family:"Cinzel",Georgia,serif;font-size:clamp(1.3rem,4.2vw,2.5rem);line-height:1.35;letter-spacing:.04em}' +
  '.vis-txt>div{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%)}' +
  '.vis-txt p{margin:.2em 0}' +
  '.vis-lg{opacity:0}' +
  '.vis-it{opacity:1}' +
  '.vis-w{white-space:nowrap;font-weight:inherit}' +
  '.vis-it span{display:inline-block;opacity:0;filter:blur(8px);transform:translateY(.25em)}' +
  '.vis-it span.on{opacity:1;filter:none;transform:none;transition:opacity .45s,filter .45s,transform .45s}' +
  '.vis-skip{position:absolute;left:50%;bottom:calc(8vh + env(safe-area-inset-bottom));transform:translateX(-50%);font-family:"Cinzel",Georgia,serif;font-size:.8rem;letter-spacing:.14em;text-transform:uppercase;opacity:0;transition:opacity .8s;white-space:nowrap;pointer-events:none}' +
  '.vis-skip.on{opacity:.85;animation:visRespiro 2.6s ease-in-out infinite}' +
  '@keyframes visRespiro{0%,100%{opacity:.5}50%{opacity:.95}}' +
  '.vis.pronta{cursor:pointer}' +
  '.vis .gf-blocco svg,.vis .gf-blocco img{max-height:28vh;max-width:100%}';
function carica(src){ return new Promise(function(ok){ var s = document.createElement("script"); s.src = src; s.onload = s.onerror = function(){ ok(); }; document.head.appendChild(s); }); }
function stile(href){ if([].some.call(document.styleSheets, function(x){ return x.href && x.href.indexOf(href) >= 0; })) return; var l = document.createElement("link"); l.rel = "stylesheet"; l.href = BASE + href; document.head.appendChild(l); }
/* servono: il disegno degli effetti (sblocco-zone) e, se c'è una lingua, gli alfabeti */
function prepara(lingua){
  var p = [];
  if(!window.pgDraw) p.push(carica(BASE + "js/sblocco-zone.js?v=" + Date.now().toString(36)));
  if(lingua && !window.LINGUE){
    if(window.tcjCarica && !BASE) p.push(window.tcjCarica("lingue"));
    else { if(!window.TCJ_BASE) window.TCJ_BASE = BASE; p.push(carica(BASE + "js/lingue.js?v=" + Date.now().toString(36))); }
  }
  if(lingua) stile("css/47-sessioni.css");
  return Promise.all(p);
}
function esc(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
var cl = function(x){ return x < 0 ? 0 : x > 1 ? 1 : x; };
var ease = function(x){ x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
var IN_CORSO = null;

window.tcjVisione = function(o){
  o = o || {};
  var pg = PG_AE[o.pg] ? o.pg : "athena", el = AE[o.elemento] ? o.elemento : PG_AE[pg], A = AE[el], testo = String(o.testo || "").slice(0, 400);
  var lingua = o.lingua === "madre" ? pg : (o.lingua || "");
  return prepara(lingua).then(function(){
    if(IN_CORSO) IN_CORSO.fine();
    if(!document.getElementById("vis-stile")){ var st = document.createElement("style"); st.id = "vis-stile"; st.textContent = CSS; document.head.appendChild(st); }
    var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var ov = document.createElement("div"); ov.className = "vis"; ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Visione");
    var lgHtml = lingua && window.LINGUE ? LINGUE.html(testo, lingua) : null;
    /* parola per parola (così non va a capo a metà parola), lettera per lettera dentro */
    var itHtml = testo.split("\n").map(function(riga){ return riga.split(/ +/).map(function(w){ return w ? '<b class="vis-w">' + w.split("").map(function(c){ return '<span>' + esc(c) + '</span>'; }).join("") + '</b>' : ""; }).join(" "); }).join("<br>");
    ov.innerHTML = '<div class="vis-bg"></div><canvas></canvas><div class="vis-lastra" style="background:radial-gradient(ellipse closest-side,' + A.lastra + ',transparent)"></div>'
      + '<div class="vis-txt" style="color:' + A.txt + ';text-shadow:0 0 14px ' + A.c + ',0 0 34px ' + A.c + '">'
      + (lgHtml ? '<div class="vis-lg">' + lgHtml + '</div>' : "") + '<div class="vis-it">' + itHtml + '</div></div><div class="vis-skip" style="color:' + A.txt + '">Tocca per chiudere la visione</div>';
    document.body.appendChild(ov);
    var bg = ov.querySelector(".vis-bg"), cv = ov.querySelector("canvas"), lastra = ov.querySelector(".vis-lastra"), lg = ov.querySelector(".vis-lg"), lett = [].slice.call(ov.querySelectorAll(".vis-it span"));
    bg.style.background = "radial-gradient(ellipse at center," + A.bg + " 0%,rgba(0,0,0,.97) 100%)";
    /* l'effetto dai bordi, come nella vecchia animazione di sblocco */
    var G = { k: el, cv: cv, t0: performance.now() };
    function misura(){ var W = Math.max(1, innerWidth), H = Math.max(1, innerHeight), q = "bassa"; try { q = localStorage.getItem("tcj-qualita") || q; } catch(e){}
      var d = Math.min(devicePixelRatio || 1, 1.25, Math.sqrt((q === "bassa" ? 9e5 : 2.1e6) / (W * H)));   /* come dprOf in js/sblocco-zone.js */
      cv.width = Math.round(W * d); cv.height = Math.round(H * d); G.ctx = cv.getContext("2d"); G.ctx.setTransform(d, 0, 0, d, 0, 0); G.W = W; G.H = H;
      try { G.geo = window.pgGeo ? pgGeo(el, W, H) : null; } catch(e){ G.geo = null; } }
    misura(); addEventListener("resize", misura);
    var raf = 0, finito = false, italiano = false, pronta = false, tc = 0, skip = ov.querySelector(".vis-skip");
    /* tempi (secondi): 0–3 lo schermo sfuma nell'Aether e arriva l'effetto, 3.2 la scritta nella lingua,
       5.4–7.2 diventa italiano; poi resta lì (la visione è «pronta») finché il player non tocca:
       allora in 2 secondi se ne va tutto */
    var FERMO = 7.9;
    function giro(now){
      if(finito) return;
      var t = (now - G.t0) / 1000;
      if(RM) t = t * 10 / 7;
      var te = tc ? 8 + (now - tc) / 1000 : Math.min(t, FERMO);
      var op = te < 1.2 ? te / 1.2 : te < 8.8 ? 1 : 1 - (te - 8.8) / 1.2;
      ov.style.opacity = String(cl(op));
      var p = te < .6 ? 0 : te < 3 ? ease((te - .6) / 2.4) : te < 8 ? 1 : 1 - ease((te - 8) / 1.8);
      if(G.geo && window.pgDraw){ try { pgDraw(G, p, te); } catch(e){} }
      lastra.style.opacity = String(te < 2.4 ? 0 : te < 3.4 ? ease(te - 2.4) : te < 8.8 ? 1 : 1 - ease((te - 8.8) / 1.2));
      if(lg){
        var l = te < 3.2 ? 0 : te < 4 ? ease((te - 3.2) / .8) : te < 5.4 ? 1 : 1 - ease((te - 5.4) / 1.4);
        lg.style.opacity = String(l); lg.style.filter = "blur(" + (te > 5.4 ? Math.min(8, (te - 5.4) * 6) : 0).toFixed(1) + "px)";
        if(!italiano && te >= 5.6){ italiano = true; scopri(1.6); }
      } else if(!italiano && te >= 3.2){ italiano = true; scopri(2); }
      /* il testo italiano è tutto comparso: da qui il player può chiudere */
      if(!pronta && !tc && t >= (lg ? 7.6 : 5.6)){ pronta = true; ov.classList.add("pronta"); skip.classList.add("on"); }
      if(te >= 8.8) ov.querySelector(".vis-txt").style.opacity = String(cl(1 - (te - 8.8) / 1.2));
      if(te >= 10){ fine(); return; }
      raf = requestAnimationFrame(giro);
    }
    function chiudi(){ if(!pronta || tc) return; tc = performance.now(); skip.classList.remove("on"); ov.classList.remove("pronta"); }
    ov.addEventListener("click", chiudi);
    /* il testo vero compare lettera per lettera, in ordine sparso, come se si ricomponesse */
    function scopri(durata){
      var ord = lett.map(function(_, i){ return i; }).sort(function(){ return Math.random() - .5; });
      ord.forEach(function(i, n){ setTimeout(function(){ if(lett[i]) lett[i].classList.add("on"); }, durata * 1000 * n / Math.max(1, ord.length)); });
    }
    function fine(){
      if(finito) return; finito = true; cancelAnimationFrame(raf); removeEventListener("resize", misura); removeEventListener("keydown", tasto);
      ov.remove(); if(IN_CORSO && IN_CORSO.ov === ov) IN_CORSO = null;
    }
    function tasto(e){ chiudi(); }
    addEventListener("keydown", tasto);
    IN_CORSO = { ov: ov, fine: fine };
    raf = requestAnimationFrame(giro);
    return new Promise(function(ok){ var c = setInterval(function(){ if(finito){ clearInterval(c); ok(); } }, 200); });
  });
};
})();
