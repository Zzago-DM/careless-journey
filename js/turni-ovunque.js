/* ⚔ Barra dei turni su tutti i siti della campagna (16/12/2026)
   La richiama js/siti-menu.js sui siti che non hanno già il gruppo (bestiario, traduttore, mappa 3D, musica…).
   Carica js/gruppo.js in modalità «solo turni»: legge stato.json del repository privato «gruppo» con il token
   che questo dispositivo ha già (i siti stanno tutti su zzago-dm.github.io e condividono il browser),
   e mostra la barra dei turni, l'avviso «È il tuo turno» e il pulsante «Fine turno di …».
   Senza token non fa niente (stato.json è privato). */
(function(){
  "use strict";
  if(window.TCJ_SOLO_TURNI || typeof window.grIniStato === "function") return;
  function leggiJ(k){ try { return JSON.parse(localStorage.getItem(k) || "null") || {}; } catch(e){ return {}; } }
  var PG = [{ k: "athena", n: "Athena", e: "❄️" }, { k: "panlan", n: "Pan Lan", e: "🌑" }, { k: "asonnes", n: "Asonnes", e: "🌍" }];
  var tok = leggiJ("tcjgh_master").token || PG.some(function(c){ var s = leggiJ("tcjgh_" + c.k); return s.token && s.repo; });
  if(!tok) return;
  window.TCJ_SOLO_TURNI = true;
  document.documentElement.classList.add("tcj-solo-turni");
  /* i dati che gruppo.js prende dal sito della campagna: solo i nomi e gli elementi dei tre Slayer */
  if(typeof window.SC_CHARS === "undefined") window.SC_CHARS = PG;
  if(typeof window.PA_FULL === "undefined") window.PA_FULL = { athena: "Athena de la Roche", panlan: "Pan Lan Batuk", asonnes: "Asonnes Eninbaal" };
  if(typeof window.PA_DEF === "undefined") window.PA_DEF = { athena: "glaciale", panlan: "oscuro", asonnes: "terrestre" };
  var BASE = "https://zzago-dm.github.io/careless-journey/", V = "?v=" + Math.floor(Date.now() / 600000).toString(36);
  var l = document.createElement("link"); l.rel = "stylesheet"; l.href = BASE + "css/50-barra-turni.css" + V; document.head.appendChild(l);
  var s = document.createElement("script"); s.src = BASE + "js/gruppo.js" + V; document.head.appendChild(s);
})();
