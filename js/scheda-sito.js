/* Sito della sola scheda (scheda.html, creata da strumenti/genera-scheda.py).
   Usa la stessa Area dello Slayer del sito completo: stessi dati, stesso salvataggio online, quindi le due restano allineate.
   Qui aggiunge:
   - su ogni riquadro ⤢ per ingrandirlo a tutto schermo e – per chiuderlo (resta solo il titolo; si riapre toccandolo);
     i riquadri chiusi si ricordano per ogni personaggio, su questo dispositivo (tcj-ss-chiusi-<personaggio>);
   - toccando il ritratto si apre la vista a 360° del personaggio (quando ci saranno i fotogrammi dei video);
   - nel riquadro dell'arma principale «Vedi l'arma in 3D», con sotto le abilità dell'arma. */
(function(){
  if(!window.TCJ_PAGINA_SCHEDA) return;
  /* qui mancano le sezioni del mondo (catalogo, manuale, mappe, Plancia...): le funzioni che all'apertura le costruiscono
     non devono fermare il resto (tra cui la scheda), quindi se non trovano la loro sezione non fanno niente */
  ["buildBeh","mnQuandoVicino","buildTR","loadMN","mlLoad","initMapClicks","buildNpcQtyBtns","plAdd","tcjManuale","htlBuild","wmRoute","wmHoverInit","mlInit","calRender"].forEach(function(n){
    var f = window[n]; if(typeof f !== "function") return;
    window[n] = function(){ try { return f.apply(this, arguments); } catch(e){} };
  });
  var NOMI = {licenza:"🪪 Licenza dello Slayer",livello:"⭐ Livello e rango",pv:"❤ Punti Vita",malus:"📝 Altri malus e note",stati:"🌀 Stati alterati",
    statistiche:"📊 Statistiche",competenze:"🎯 Competenze",arma1:"⚔ Arma principale",abilita:"✨ Abilità dell'arma",nuclei:"🔮 Nuclei",arma2:"🏹 Arma secondaria",
    equip:"🎒 Equipaggiamento",inventario:"📦 Inventario",celle:"💎 Celle",corone:"👑 Corone Aetheriche",note:"📜 Note personali",salvataggi:"☁ Salvataggi"};
  /* armi in 3D (cartella armi3d/) */
  var ARMI3D = {athena:{f:"armi3d/lancia-athena.html",n:"Lancia di Athena"},panlan:{f:"armi3d/spada-panlan.html",n:"Spada di Pan Lan"},asonnes:{f:"armi3d/lame-asonnes.html",n:"Lame a Catena di Asonnes"}};
  /* vista a 360° dei personaggi: personaggi3d/<chiave>/ con i fotogrammi (da aggiungere quando arrivano i video) */
  var GIRO3D = {};

  function pg(){ try { return scCur; } catch(e){ return "athena"; } }
  function nomePg(){ try { var c = SC_CHARS.filter(function(x){ return x.k === pg(); })[0]; return c ? c.n : ""; } catch(e){ return ""; } }
  function chiusi(){ try { return JSON.parse(localStorage.getItem("tcj-ss-chiusi-" + pg()) || "[]"); } catch(e){ return []; } }
  function salvaChiusi(a){ try { localStorage.setItem("tcj-ss-chiusi-" + pg(), JSON.stringify(a)); } catch(e){} }

  /* ---------- riquadri: barra ⤢ / – ---------- */
  var ov = null, segnaposto = null, inPrimo = null;
  function barre(){
    document.querySelectorAll("#scheda .sc-wrap [data-pz]").forEach(function(c){
      if(c.querySelector(":scope>.ss-bar")) return;
      var k = c.getAttribute("data-pz");
      var t = document.createElement("div"); t.className = "ss-tit"; t.textContent = NOMI[k] || k; c.insertBefore(t, c.firstChild);
      var b = document.createElement("div"); b.className = "ss-bar";
      b.innerHTML = '<button type="button" data-ss="gr" title="Ingrandisci" aria-label="Ingrandisci il riquadro">⤢</button><button type="button" data-ss="ch" title="Chiudi o riapri" aria-label="Chiudi o riapri il riquadro">–</button>';
      c.appendChild(b);
    });
    applicaChiusi();
  }
  function applicaChiusi(){
    var a = chiusi();
    document.querySelectorAll("#scheda .sc-wrap [data-pz]").forEach(function(c){
      var on = a.indexOf(c.getAttribute("data-pz")) >= 0; c.classList.toggle("ss-chiusa", on);
      var bt = c.querySelector(":scope>.ss-bar [data-ss=ch]"); if(bt) bt.textContent = on ? "+" : "–";
    });
  }
  function chiudiApri(c){
    var k = c.getAttribute("data-pz"), a = chiusi(), i = a.indexOf(k);
    if(i >= 0) a.splice(i, 1); else a.push(k);
    salvaChiusi(a); applicaChiusi();
  }
  function ingrandisci(c){
    if(inPrimo){ rimetti(); return; }
    if(!ov){ ov = document.createElement("div"); ov.id = "ss-ov"; document.body.appendChild(ov);
      ov.addEventListener("click", function(e){ if(e.target === ov) rimetti(); }); }
    c.classList.remove("ss-chiusa");
    segnaposto = document.createComment("riquadro"); c.parentNode.insertBefore(segnaposto, c);
    ov.appendChild(c); ov.classList.add("on"); inPrimo = c; document.body.style.overflow = "hidden";
    var bt = c.querySelector(":scope>.ss-bar [data-ss=gr]"); if(bt){ bt.textContent = "✕"; bt.title = "Rimpicciolisci"; }
  }
  function rimetti(){
    if(!inPrimo) return;
    segnaposto.parentNode.insertBefore(inPrimo, segnaposto); segnaposto.remove();
    var bt = inPrimo.querySelector(":scope>.ss-bar [data-ss=gr]"); if(bt){ bt.textContent = "⤢"; bt.title = "Ingrandisci"; }
    inPrimo = null; ov.classList.remove("on"); document.body.style.overflow = ""; applicaChiusi();
  }
  document.addEventListener("click", function(e){
    var b = e.target.closest && e.target.closest(".ss-bar button");
    if(b){ e.preventDefault(); e.stopPropagation(); var c = b.closest("[data-pz]"); if(b.getAttribute("data-ss") === "gr") ingrandisci(c); else chiudiApri(c); return; }
    var ch = e.target.closest && e.target.closest(".sc-card.ss-chiusa");
    if(ch && !inPrimo){ chiudiApri(ch); }
  }, true);
  document.addEventListener("keydown", function(e){ if(e.key === "Escape"){ if(vista && vista.classList.contains("on")) chiudiVista(); else rimetti(); } });

  /* ---------- finestra 3D (personaggio o arma) ---------- */
  var vista = null;
  function apriVista(titolo, corpo, sotto){
    if(!vista){ vista = document.createElement("div"); vista.id = "ss-3d"; document.body.appendChild(vista);
      vista.addEventListener("click", function(e){ if(e.target.closest("[data-ss=x]")) chiudiVista(); if(e.target.closest("[data-ss=foto]")){ chiudiVista(); var f = document.getElementById("pa-portrait-file"); if(f) f.click(); } }); }
    vista.innerHTML = '<div class="ss-3d-top"><b>' + titolo + '</b><button type="button" data-ss="x">✕ Chiudi</button></div><div class="ss-3d-box">' + corpo + '</div><div class="ss-3d-sotto"></div>';
    if(sotto) vista.querySelector(".ss-3d-sotto").appendChild(sotto);
    vista.classList.add("on"); document.body.style.overflow = "hidden";
  }
  function chiudiVista(){ if(!vista) return; vista.classList.remove("on"); vista.innerHTML = ""; if(!inPrimo) document.body.style.overflow = ""; }

  /* ritratto → vista a 360° */
  function ritratto(){
    var w = document.querySelector("#scheda .pa-phw"); if(!w || w.querySelector(".ss-360")) return;
    var s = document.createElement("span"); s.className = "ss-360"; s.textContent = "◎ Vista a 360°"; w.appendChild(s); w.classList.add("ss-ha3d");
    w.addEventListener("click", function(e){
      var img = document.getElementById("pa-portrait"); if(!img || !img.getAttribute("src")) return;   /* senza ritratto resta il caricamento della foto */
      e.preventDefault(); e.stopPropagation();
      var g = GIRO3D[pg()];
      var corpo = g ? '<iframe src="' + g + '" title="Vista a 360°"></iframe>'
        : '<div class="ss-3d-vuoto"><img src="' + img.src + '" alt=""><p>Qui girerà ' + nomePg() + ' a 360°: la vista arriva appena ci sono i video dei personaggi.</p><button type="button" data-ss="foto" class="ss-arma3d" style="width:auto;padding:.45rem 1rem">Cambia ritratto</button></div>';
      apriVista(nomePg() + " · vista a 360°", corpo);
    }, true);
  }

  /* arma principale → modello 3D, con sotto le abilità */
  function arma(){
    var c = document.querySelector('#scheda [data-pz="arma1"]'); if(!c || c.querySelector(".ss-arma3d")) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "ss-arma3d"; b.textContent = "🗡 Vedi l'arma in 3D";
    c.insertBefore(b, c.querySelector(":scope>.ss-bar"));
    b.addEventListener("click", function(){
      var a = ARMI3D[pg()]; if(!a) return;
      var ab = document.querySelector('#scheda [data-pz="abilita"]'), cl = null;
      if(ab){ cl = ab.cloneNode(true); cl.classList.remove("ss-chiusa"); cl.querySelectorAll("[id]").forEach(function(x){ x.removeAttribute("id"); }); cl.querySelectorAll("input,select,textarea,button").forEach(function(x){ x.disabled = true; }); }
      apriVista(a.n, '<iframe src="' + a.f + '" title="' + a.n + ' in 3D"></iframe>', cl);
    });
  }

  /* la scheda si costruisce dopo il caricamento: aspetto che ci siano i riquadri, e rifaccio tutto al cambio di personaggio */
  function pronto(){ barre(); ritratto(); arma(); }
  var tent = 0, iv = setInterval(function(){ if(document.querySelector("#scheda .sc-wrap [data-pz]")){ clearInterval(iv); pronto(); } else if(++tent > 100) clearInterval(iv); }, 150);
  if(typeof window.scSwitch === "function"){ var orig = window.scSwitch; window.scSwitch = function(k){ var r = orig.apply(this, arguments); setTimeout(applicaChiusi, 50); return r; }; }
  /* la Modifica area (js/area-modifica.js) sposta i riquadri: rimetto le barre a quelli nuovi */
  new MutationObserver(function(){ if(document.querySelector("#scheda .sc-wrap [data-pz]:not(:has(>.ss-bar))")) barre(); }).observe(document.getElementById("scheda") || document.body, { childList: true, subtree: true });
})();
