/* Lingue degli Slayer — un testo scritto in italiano, mostrato a ogni giocatore nella sua lingua madre.
     Athena  → rune anglosassoni (Futhorc), lettera per lettera come i convertitori online (Hello → ᚻᛖᛚᛚᚩ)
     Asonnes → gallifreyano circolare, con le regole di Loren Sherman (lo stesso sistema da cui parte il traduttore
               ufficiale della BBC): ogni parola è un cerchio, le lettere girano in senso antiorario partendo dal basso.
               Al suo posto si può mettere un'immagine fatta con il traduttore ufficiale (vedi js/sessioni.js).
     Pan Lan → lingua delle Terre Oscure: l'alfabeto Aurebesh (font libero «Aurebesh» di SilvinoR, licenza OFL,
               in media/font/), con le doppie lettere ch, sh, th, ae, eo, kh, ng, oo unite come nel vero Aurebesh.
   In più, la «Lingua …»: lingua extra da scegliere a mano e MAI traducibile dal sito (niente «Traduci», per nessuno).
               Va lettera per lettera; la s in fondo alla parola diventa ς.
   Uso: LINGUE.html(testo, chi) → HTML già pronto (rune, disegno SVG o testo normale); LINGUE.nome(chi) → nome della lingua.
        «chi» è uno Slayer (athena, asonnes, panlan: la sua lingua madre) oppure una lingua (rune, gallifreyano, aurebesh, ignota).
   Il testo italiano resta sempre quello originale: il pulsante «Traduci» lo mostra (lo gestisce chi usa questo file). */
(function(){
  "use strict";
  var LINGUA = { athena: "rune", asonnes: "gallifreyano", panlan: "aurebesh" };
  /* ogni lingua con il suo posto (26/11): l'etichetta compare nel menu del Master */
  var NOMI = { rune: "Rune · Isole Glaciali", gallifreyano: "Gallifreyano · Solcavuoto", aurebesh: "Lingua delle Terre Oscure · Isole Oscure",
    tengwar: "Elfico · Maelstrom", matoran: "Matoran · Folgoranti, Tecnoslayer", ogham: "Ogham · Radianti, Pirati",
    cuneiforme: "Cuneiforme · Radianti, Primordiali", galattico: "Glifi galattici · Radianti, Paradosso",
    marathi: "Marathi · Ardenti, Amorlarien", hindi: "Hindi · Ardenti, Gothzian", precursor: "Precursor · Folgoranti, Ostinguard", ignota: "Lingua degli Unseen · Occulti" };
  var SEGRETE = { ignota: true };   /* lingue extra: nessuno può tradurle in automatico */
  function lingua(chi){ return LINGUA[chi] || (NOMI[chi] ? chi : ""); }
  function esc(s){ return String(s == null ? "" : s).replace(/[&<>"]/g, function(c){ return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function senzaAccenti(t){ return String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, ""); }

  /* ---------------- rune anglosassoni (Futhorc) ---------------- */
  var RUNE = { a: "ᚪ", b: "ᛒ", c: "ᚳ", d: "ᛞ", e: "ᛖ", f: "ᚠ", g: "ᚷ", h: "ᚻ", i: "ᛁ", j: "ᛄ", k: "ᛣ", l: "ᛚ", m: "ᛗ", n: "ᚾ", o: "ᚩ",
    p: "ᛈ", q: "ᛢ", r: "ᚱ", s: "ᛋ", t: "ᛏ", u: "ᚢ", v: "ᚠ", w: "ᚹ", x: "ᛉ", y: "ᚣ", z: "ᛋ" };
  var RUNE2 = { th: "ᚦ", ng: "ᛝ", ea: "ᛠ", st: "ᛥ", ae: "ᚫ", oe: "ᛟ" };
  function rune(t){
    var s = senzaAccenti(t).toLowerCase(), o = "";
    for(var i = 0; i < s.length; i++){
      var d = s.substr(i, 2);
      if(RUNE2[d]){ o += RUNE2[d]; i++; continue; }
      var c = s[i];
      o += RUNE[c] || (c === "'" || c === "’" ? "×" : c === "." || c === ":" ? "᛫" : c);
    }
    return o;
  }
  var fontRune = false;
  function caricaFontRune(){
    if(fontRune) return; fontRune = true;
    var l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Noto+Sans+Runic&display=swap"; document.head.appendChild(l);
  }

  /* ---------------- lingua … ---------------- */
  var OCC = { a: "ㅏ", b: "б", c: "c", d: "δ", e: "э", f: "φ", g: "γ", h: "ㅎ", i: "и", j: "ㅈ", k: "ㅋ", l: "λ", m: "ㅁ", n: "n", o: "ω",
    p: "π", q: "ξ", r: "ㄹ", s: "σ", t: "t", u: "u", v: "v", w: "w", x: "x", y: "y", z: "з" };
  function ignota(t){
    var s = senzaAccenti(t).toLowerCase(), o = "";
    for(var i = 0; i < s.length; i++){
      var c = s[i];
      if(c === "s" && !/[a-z]/.test(s[i + 1] || "") && /[a-z]/.test(s[i - 1] || "")){ o += "ς"; continue; }   /* «s» da sola resta σ, come nel traduttore */
      o += OCC[c] || c;
    }
    return o;
  }

  /* ---------------- lingua delle Terre Oscure (Aurebesh) ---------------- */
  var fontAur = false;
  function caricaFontAur(){
    if(fontAur) return; fontAur = true;
    var st = document.createElement("style");
    st.textContent = '@font-face{font-family:"TCJ Aurebesh";src:url("media/font/aurebesh.woff2") format("woff2");font-display:swap}';
    document.head.appendChild(st);
  }
  function aurebesh(t){ return senzaAccenti(t).toLowerCase().replace(/’/g, "'"); }

  /* ---------------- gallifreyano circolare (Sherman) ----------------
     Consonanti, quattro forme sul cerchio della parola:
       «mezzaluna»  B CH D G H F    cerchio che morde la linea dall'interno (la linea si interrompe)
       «interno»    J PH K L N P M  cerchio pieno dentro la parola, staccato dalla linea
       «semicerchio» T SH R V W S   cerchio centrato sulla linea: si disegna solo la metà interna (la linea si interrompe)
       «sulla linea» TH Y Z QU X NG cerchio pieno centrato sulla linea, che resta intera
     I segni distinguono le lettere della stessa forma: puntini (1–3) o trattini (1–3).
     Vocali, piccoli cerchi: A fuori dalla linea, E sulla linea, I sulla linea con un trattino verso il centro,
     O dentro, U sulla linea con un trattino verso fuori. Dopo una consonante la vocale si appoggia a lei. */
  var CONS = {
    b: ["mz", 0, 0], ch: ["mz", 2, 0], d: ["mz", 3, 0], g: ["mz", 0, 1], h: ["mz", 0, 2], f: ["mz", 0, 3],
    j: ["in", 0, 0], ph: ["in", 1, 0], k: ["in", 2, 0], l: ["in", 3, 0], n: ["in", 0, 1], p: ["in", 0, 2], m: ["in", 0, 3],
    t: ["se", 0, 0], sh: ["se", 2, 0], r: ["se", 3, 0], v: ["se", 0, 1], w: ["se", 0, 2], s: ["se", 0, 3],
    th: ["sl", 0, 0], y: ["sl", 2, 0], z: ["sl", 3, 0], qu: ["sl", 0, 1], x: ["sl", 0, 2], ng: ["sl", 0, 3]
  };
  var VOC = { a: 1, e: 1, i: 1, o: 1, u: 1 };
  function lettere(parola){
    var s = senzaAccenti(parola).toLowerCase().replace(/[^a-z]/g, ""), out = [];
    for(var i = 0; i < s.length; i++){
      var d = s.substr(i, 2);
      if(d === "ch" || d === "sh" || d === "th" || d === "ph" || d === "ng" || d === "qu"){ out.push(d); i++; continue; }
      var c = s[i];
      if(c === "c"){ out.push(/[eiy]/.test(s[i + 1] || "") ? "s" : "k"); continue; }   /* come nel sistema di Sherman: c → k o s */
      if(c === "q"){ out.push("k"); continue; }
      out.push(c);
    }
    /* sillabe: una consonante con la vocale che la segue */
    var sil = [];
    out.forEach(function(l){
      var u = sil[sil.length - 1];
      if(VOC[l] && u && u.c && !u.v) u.v = l; else sil.push(VOC[l] ? { v: l } : { c: l });
    });
    return sil;
  }
  function f(n){ return Math.round(n * 100) / 100; }
  function arco(cx, cy, r, a0, a1){   /* da a0 a a1 (radianti, a1 > a0), sempre il verso positivo */
    var g = a1 - a0, x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    if(g >= Math.PI * 2 - 1e-4) return "M" + f(cx + r) + "," + f(cy) + " A" + f(r) + "," + f(r) + " 0 1,1 " + f(cx - r) + "," + f(cy) + " A" + f(r) + "," + f(r) + " 0 1,1 " + f(cx + r) + "," + f(cy);
    return "M" + f(x0) + "," + f(y0) + " A" + f(r) + "," + f(r) + " 0 " + (g > Math.PI ? 1 : 0) + ",1 " + f(x1) + "," + f(y1);
  }
  function cerchio(cx, cy, r, extra){ return '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(r) + '"' + (extra || "") + '/>'; }
  function linea(x0, y0, x1, y1){ return '<line x1="' + f(x0) + '" y1="' + f(y0) + '" x2="' + f(x1) + '" y2="' + f(y1) + '"/>'; }
  /* una parola: restituisce { svg (gruppo centrato in 0,0), r: raggio d'ingombro } */
  function parola(p){
    var S = lettere(p); if(!S.length) return null;
    var n = S.length, R = Math.max(26, n * 11), step = Math.PI * 2 / n;
    var rc = Math.min(R * .36, R * Math.sin(step / 2) * .82), rv = Math.max(3, rc * .3);
    var g = [], tagli = [];
    S.forEach(function(s, i){
      var th = Math.PI / 2 - i * step;                  /* dal basso, in senso antiorario */
      var ux = Math.cos(th), uy = Math.sin(th);         /* verso l'esterno */
      var lc = null;
      if(s.c){
        var C = CONS[s.c] || CONS.t, tipo = C[0], d;
        if(tipo === "mz") d = R - rc * .55; else if(tipo === "in") d = R - rc * 1.35; else d = R;
        var cx = ux * d, cy = uy * d; lc = { x: cx, y: cy, tipo: tipo };
        if(tipo === "mz" || tipo === "se"){
          /* punti in cui il cerchio della lettera taglia la parola */
          var cosA = (R * R + d * d - rc * rc) / (2 * R * d); cosA = Math.max(-1, Math.min(1, cosA));
          var dA = Math.acos(cosA); tagli.push([th - dA, th + dA]);
          var cosB = (rc * rc + d * d - R * R) / (2 * rc * d); cosB = Math.max(-1, Math.min(1, cosB));
          var dB = Math.acos(cosB);                       /* parte del cerchio della lettera che resta dentro la parola */
          g.push('<path d="' + arco(cx, cy, rc, th + dB, th + Math.PI * 2 - dB) + '"/>');
        } else g.push(cerchio(cx, cy, rc));
        /* puntini e trattini verso il centro della parola */
        var dentro = th + Math.PI, k;
        for(k = 0; k < C[1]; k++){ var a = dentro + (k - (C[1] - 1) / 2) * .5; g.push(cerchio(cx + Math.cos(a) * rc * .62, cy + Math.sin(a) * rc * .62, Math.max(1.4, rc * .11), ' class="gf-p"')); }
        for(k = 0; k < C[2]; k++){ var b = dentro + (k - (C[2] - 1) / 2) * .42; g.push(linea(cx + Math.cos(b) * rc, cy + Math.sin(b) * rc, cx + Math.cos(b) * (rc + R * .32), cy + Math.sin(b) * (rc + R * .32))); }
      }
      if(s.v){
        var vx, vy, v = s.v;
        if(lc){
          if(v === "a"){ vx = ux * (R + rv * 1.8); vy = uy * (R + rv * 1.8); }
          else if(v === "o"){ vx = lc.x - ux * rc * .95; vy = lc.y - uy * rc * .95; }
          else { vx = lc.x; vy = lc.y; if(lc.tipo === "se"){ vx = ux * (R - rc * .5); vy = uy * (R - rc * .5); } }
        } else {
          var dv = v === "a" ? R + rv * 1.8 : v === "o" ? R - rv * 1.8 : R;
          vx = ux * dv; vy = uy * dv;
          if(dv === R) tagli.push([th - rv / R, th + rv / R]);
        }
        g.push(cerchio(vx, vy, rv));
        if(v === "i") g.push(linea(vx - ux * rv, vy - uy * rv, vx - ux * (rv + R * .38), vy - uy * (rv + R * .38)));
        if(v === "u") g.push(linea(vx + ux * rv, vy + uy * rv, vx + ux * (rv + R * .3), vy + uy * (rv + R * .3)));
      }
    });
    /* il cerchio della parola, interrotto dove le lettere lo tagliano */
    var T = tagli.map(function(t){ var a = t[0], b = t[1]; while(a < 0){ a += Math.PI * 2; b += Math.PI * 2; } return [a, b]; }).sort(function(x, y){ return x[0] - y[0]; });
    if(!T.length) g.unshift(cerchio(0, 0, R));
    else {
      for(var j = 0; j < T.length; j++){
        var fine = T[j][1], inizio = T[(j + 1) % T.length][0] + (j + 1 === T.length ? Math.PI * 2 : 0);
        if(inizio > fine + 1e-3) g.unshift('<path d="' + arco(0, 0, R, fine, inizio) + '"/>');
      }
    }
    return { svg: g.join(""), r: R + rv * 3.2 + R * .05 };
  }
  /* una frase: le parole in cerchio dentro un cerchio grande (una parola sola: solo il suo cerchio, doppio) */
  function frase(t){
    var P = t.split(/\s+/).map(parola).filter(Boolean); if(!P.length) return "";
    var g = [], RR;
    if(P.length === 1){ RR = P[0].r + 8; g.push(P[0].svg); }
    else if(P.length === 2){   /* due parole: una sotto e una sopra */
      var d2 = (P[0].r + P[1].r) / 2 + 3; RR = d2 + Math.max(P[0].r, P[1].r) + 8;
      g.push('<g transform="translate(0,' + f(d2) + ')">' + P[0].svg + '</g>', '<g transform="translate(0,' + f(-d2) + ')">' + P[1].svg + '</g>');
    }
    else {
      var maxr = Math.max.apply(null, P.map(function(p){ return p.r; })), somma = P.reduce(function(a, p){ return a + p.r * 2.15; }, 0);
      var ring = Math.max(somma / (Math.PI * 2), maxr * 1.15); RR = ring + maxr + 8;
      var acc = 0;
      P.forEach(function(p){
        var a = Math.PI / 2 - (acc + p.r * 1.075) / ring; acc += p.r * 2.15;
        g.push('<g transform="translate(' + f(Math.cos(a) * ring) + ',' + f(Math.sin(a) * ring) + ')">' + p.svg + '</g>');
      });
    }
    var L = RR + 6;
    return '<svg class="gf" viewBox="' + f(-L) + ' ' + f(-L) + ' ' + f(L * 2) + ' ' + f(L * 2) + '" role="img" aria-label="Testo in gallifreyano">'
      + '<g fill="none" stroke="currentColor" stroke-width="' + f(Math.max(1.4, L / 150)) + '" stroke-linecap="round">' + cerchio(0, 0, RR) + cerchio(0, 0, RR + 4, ' stroke-width="' + f(Math.max(.8, L / 300)) + '"') + g.join("") + '</g></svg>';
  }
  function gallifreyano(t){
    var frasi = senzaAccenti(t).split(/[.!?;\n]+/).map(function(x){ return x.trim(); }).filter(Boolean);
    return '<div class="gf-blocco">' + frasi.map(frase).join("") + '</div>';
  }


  /* ---------------- font locali (licenze in media/font/LICENZE-FONT.txt) ---------------- */
  var fontFatti = {};
  function font(nome, file, formato){
    if(fontFatti[nome]) return; fontFatti[nome] = true;
    var st = document.createElement("style");
    st.textContent = '@font-face{font-family:"' + nome + '";src:url("media/font/' + file + '") format("' + (formato || "woff2") + '");font-display:swap}';
    document.head.appendChild(st);
  }
  function paragrafi(t, fn, cls, extra){
    return '<div class="' + cls + '"' + (extra || "") + '>' + t.split(/\n{2,}/).map(function(p){ return "<p>" + fn(p) + "</p>"; }).join("") + '</div>';
  }

  /* ---------------- elfico: Tengwar, modo d'uso generale (js/tengwar.js, font Tengwar Annatar) ---------------- */
  function tengwar(t){ if(typeof window.TCJ_TENGWAR !== "function") return esc(t); try { return esc(window.TCJ_TENGWAR(senzaAccenti(t).toLowerCase())).replace(/\n/g, "<br>"); } catch(e){ return esc(t); } }

  /* ---------------- Matoran (Bionicle): un cerchio per lettera, dai glifi di «matoran-alphabet» (MPL 2.0) ---------------- */
  var MAT = {"0": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><circle r=\"64\" cx=\"404\" cy=\"404\"/>", "1": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><circle r=\"64\" cx=\"404\" cy=\"404\"/><line x1=\"404\" y1=\"340\" x2=\"404\" y2=\"20\"/>", "2": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><circle r=\"64\" cx=\"404\" cy=\"404\"/><line x1=\"404\" y1=\"340\" x2=\"404\" y2=\"20\"/><line x1=\"404\" y1=\"468\" x2=\"404\" y2=\"788\"/>", "3": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><circle r=\"64\" cx=\"404\" cy=\"404\"/><line x1=\"404\" y1=\"340\" x2=\"404\" y2=\"20\"/><line x1=\"349.5\" y1=\"436.5\" x2=\"75\" y2=\"604\"/><line x1=\"458.5\" y1=\"436.5\" x2=\"733\" y2=\"604\"/>", "4": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><circle r=\"64\" cx=\"404\" cy=\"404\"/><line x1=\"404\" y1=\"340\" x2=\"404\" y2=\"20\"/><line x1=\"404\" y1=\"468\" x2=\"404\" y2=\"788\"/><line x1=\"340\" y1=\"404\" x2=\"20\" y2=\"404\"/><line x1=\"468\" y1=\"404\" x2=\"788\" y2=\"404\"/>", "5": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><circle r=\"64\" cx=\"404\" cy=\"404\"/><line x1=\"404\" y1=\"340\" x2=\"404\" y2=\"20\"/><line x1=\"343.5\" y1=\"384.5\" x2=\"39\" y2=\"285.5\"/><line x1=\"464.5\" y1=\"384.5\" x2=\"769\" y2=\"285.5\"/><line x1=\"367\" y1=\"455.5\" x2=\"178\" y2=\"714.5\"/><line x1=\"441\" y1=\"455.5\" x2=\"630\" y2=\"714.5\"/>", "6": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><circle r=\"64\" cx=\"404\" cy=\"404\"/><circle r=\"128\" cx=\"404\" cy=\"404\"/>", "7": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><circle r=\"64\" cx=\"404\" cy=\"404\"/><circle r=\"128\" cx=\"404\" cy=\"404\"/><line x1=\"404\" y1=\"276\" x2=\"404\" y2=\"20\"/>", "8": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><circle r=\"64\" cx=\"404\" cy=\"404\"/><circle r=\"128\" cx=\"404\" cy=\"404\"/><line x1=\"404\" y1=\"276\" x2=\"404\" y2=\"20\"/><line x1=\"404\" y1=\"532\" x2=\"404\" y2=\"788\"/>", "9": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><circle r=\"64\" cx=\"404\" cy=\"404\"/><circle r=\"128\" cx=\"404\" cy=\"404\"/><line x1=\"404\" y1=\"276\" x2=\"404\" y2=\"20\"/><line x1=\"295\" y1=\"469\" x2=\"75\" y2=\"604\"/><line x1=\"513\" y1=\"469\" x2=\"733\" y2=\"604\"/>", "a": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><circle r=\"64\" cx=\"404\" cy=\"660\"/>", "b": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><circle r=\"64\" cx=\"404\" cy=\"660\"/><circle r=\"64\" cx=\"404\" cy=\"148\"/>", "c": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><circle r=\"64\" cx=\"660\" cy=\"404\"/>", "d": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><circle r=\"64\" cx=\"660\" cy=\"404\"/><line x1=\"404\" y1=\"20\" x2=\"404\" y2=\"788\"/>", "e": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><line x1=\"74\" y1=\"212\" x2=\"734\" y2=\"212\"/><line x1=\"74\" y1=\"596\" x2=\"734\" y2=\"596\"/>", "f": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><line x1=\"74\" y1=\"212\" x2=\"734\" y2=\"212\"/>", "g": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><line x1=\"404\" y1=\"20\" x2=\"404\" y2=\"788\"/><line x1=\"404\" y1=\"404\" x2=\"788\" y2=\"404\"/>", "h": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><circle r=\"64\" cx=\"404\" cy=\"660\"/><circle r=\"64\" cx=\"404\" cy=\"148\"/><line x1=\"212\" y1=\"74\" x2=\"212\" y2=\"734\"/><line x1=\"596\" y1=\"74\" x2=\"596\" y2=\"734\"/>", "i": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><line x1=\"404\" y1=\"20\" x2=\"404\" y2=\"788\"/>", "j": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><circle r=\"64\" cx=\"212\" cy=\"596\"/><line x1=\"404\" y1=\"20\" x2=\"404\" y2=\"788\"/>", "k": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><line x1=\"404\" y1=\"404\" x2=\"20\" y2=\"404\"/><line x1=\"404\" y1=\"404\" x2=\"676\" y2=\"132\"/><line x1=\"404\" y1=\"404\" x2=\"676\" y2=\"676\"/>", "l": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><circle r=\"64\" cx=\"596\" cy=\"596\"/><line x1=\"404\" y1=\"20\" x2=\"404\" y2=\"788\"/>", "m": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><line x1=\"212\" y1=\"74\" x2=\"212\" y2=\"734\"/><line x1=\"596\" y1=\"74\" x2=\"596\" y2=\"734\"/>", "n": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><line x1=\"676\" y1=\"676\" x2=\"132\" y2=\"132\"/>", "o": "<circle r=\"384\" cx=\"404\" cy=\"404\"/>", "p": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><circle r=\"64\" cx=\"596\" cy=\"212\"/><line x1=\"404\" y1=\"20\" x2=\"404\" y2=\"788\"/>", "q": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><circle r=\"64\" cx=\"596\" cy=\"596\"/>", "r": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><circle r=\"64\" cx=\"596\" cy=\"212\"/><line x1=\"404\" y1=\"20\" x2=\"404\" y2=\"788\"/><line x1=\"404\" y1=\"404\" x2=\"788\" y2=\"404\"/>", "s": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><circle r=\"64\" cx=\"596\" cy=\"212\"/><circle r=\"64\" cx=\"212\" cy=\"596\"/>", "t": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><line x1=\"20\" y1=\"404\" x2=\"788\" y2=\"404\"/><line x1=\"404\" y1=\"404\" x2=\"404\" y2=\"788\"/>", "u": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><circle r=\"64\" cx=\"404\" cy=\"148\"/>", "v": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><circle r=\"64\" cx=\"404\" cy=\"148\"/><line x1=\"676\" y1=\"676\" x2=\"132\" y2=\"132\"/><line x1=\"676\" y1=\"132\" x2=\"132\" y2=\"676\"/>", "w": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><circle r=\"64\" cx=\"660\" cy=\"404\"/><circle r=\"64\" cx=\"148\" cy=\"404\"/><line x1=\"676\" y1=\"676\" x2=\"132\" y2=\"132\"/><line x1=\"676\" y1=\"132\" x2=\"132\" y2=\"676\"/>", "x": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><line x1=\"676\" y1=\"676\" x2=\"132\" y2=\"132\"/><line x1=\"676\" y1=\"132\" x2=\"132\" y2=\"676\"/>", "y": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><line x1=\"676\" y1=\"676\" x2=\"132\" y2=\"132\"/><line x1=\"404\" y1=\"404\" x2=\"676\" y2=\"132\"/>", "z": "<circle r=\"384\" cx=\"404\" cy=\"404\"/><line x1=\"676\" y1=\"132\" x2=\"132\" y2=\"676\"/>"};
  function matoran(t){
    return senzaAccenti(t).toLowerCase().split(/\n/).map(function(riga){
      return riga.split(/\s+/).filter(Boolean).map(function(w){
        return '<span class="mt-w">' + w.split("").map(function(c){
          return MAT[c] ? '<svg class="mt-c" viewBox="0 0 808 808" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="44">' + MAT[c] + '</g></svg>' : '<span class="mt-p">' + esc(c) + '</span>';
        }).join("") + '</span>';
      }).join(" ");
    }).join("<br>");
  }

  /* ---------------- Ogham ---------------- */
  var OGH = { b: "ᚁ", l: "ᚂ", f: "ᚃ", v: "ᚃ", w: "ᚃ", s: "ᚄ", n: "ᚅ", h: "ᚆ", d: "ᚇ", t: "ᚈ", c: "ᚉ", k: "ᚉ", q: "ᚊ", m: "ᚋ", g: "ᚌ", z: "ᚎ", r: "ᚏ",
    a: "ᚐ", o: "ᚑ", u: "ᚒ", e: "ᚓ", i: "ᚔ", j: "ᚔ", y: "ᚔ", p: "ᚚ", x: "ᚉᚄ" };
  function ogham(t){
    return senzaAccenti(t).toLowerCase().split(/\n/).map(function(riga){
      var s = riga.replace(/ng/g, "ᚍ").split("").map(function(c){ return OGH[c] || (c === " " ? " " : /[a-z]/.test(c) ? "" : c); }).join("");
      return s.trim() ? "᚛" + s.trim() + "᚜" : "";
    }).join("<br>");
  }

  /* ---------------- cuneiforme (alfabeto ugaritico) ---------------- */
  var UGA = { a: "𐎀", b: "𐎁", g: "𐎂", d: "𐎄", h: "𐎅", w: "𐎆", v: "𐎆", z: "𐎇", y: "𐎊", j: "𐎊", k: "𐎋", c: "𐎋", l: "𐎍", m: "𐎎", n: "𐎐", s: "𐎒",
    p: "𐎔", f: "𐎔", q: "𐎖", r: "𐎗", t: "𐎚", i: "𐎛", u: "𐎜", e: "𐎓", o: "𐎈", x: "𐎋𐎒" };
  function cuneiforme(t){ return senzaAccenti(t).toLowerCase().split("").map(function(c){ return UGA[c] || (c === " " ? "𐎟" : c === "\n" ? "<br>" : /[a-z]/.test(c) ? "" : esc(c)); }).join(""); }

  /* ---------------- glifi galattici (Standard Galactic Alphabet, resa in Unicode) ---------------- */
  var SGA = { a: "ᔑ", b: "ʖ", c: "ᓵ", d: "↸", e: "ᒷ", f: "⎓", g: "⊣", h: "⍑", i: "╎", j: "⋮", k: "ꖌ", l: "ꖎ", m: "ᒲ", n: "リ", o: "𝙹", p: "!¡", q: "ᑑ", r: "∷", s: "ᓭ",
    t: "ℸ ̣", u: "⚍", v: "⍊", w: "∴", x: " ̇/", y: "||", z: "⨅" };
  function galattico(t){ return senzaAccenti(t).toLowerCase().split("").map(function(c){ return SGA[c] || (c === "\n" ? "<br>" : esc(c)); }).join(""); }

  /* ---------------- marathi e hindi: l'italiano scritto in devanagari (non è una traduzione) ---------------- */
  var DV_V = { a: ["अ", ""], e: ["ए", "े"], i: ["इ", "ि"], o: ["ओ", "ो"], u: ["उ", "ु"] };
  function devanagari(t, marathi){
    var s = senzaAccenti(t).toLowerCase(), o = "", i = 0;
    function cons(i){
      var r3 = s.substr(i, 3), r2 = s.substr(i, 2), c = s[i], n = s[i + 1] || "";
      if(r3 === "sci" || r3 === "sce") return ["श", 2];
      if(r2 === "gn") return ["ञ", 2];
      if(r2 === "gl" && n === "l" && s[i + 2] === "i") return ["ल्य", 3];
      if(r2 === "ch") return ["क", 2]; if(r2 === "gh") return ["ग", 2]; if(r2 === "qu") return ["क्व", 2];
      if(c === "c") return [/[ei]/.test(n) ? "च" : "क", 1];
      if(c === "g") return [/[ei]/.test(n) ? "ज" : "ग", 1];
      if(c === "l" && marathi && n === "l") return ["ळ", 2];
      var M = { b: "ब", d: "द", f: "फ़", j: "ज", k: "क", l: "ल", m: "म", n: "न", p: "प", q: "क", r: "र", s: "स", t: "त", v: "व", w: "व", x: "क्स", y: "य", z: "ज़" };
      return M[c] ? [M[c], 1] : null;
    }
    while(i < s.length){
      var c = s[i];
      if(c === "h"){ i++; continue; }
      if(DV_V[c]){ o += DV_V[c][0]; i++; continue; }
      var k = cons(i);
      if(k){
        i += k[1];
        if(k[0] === "च" || k[0] === "ज" || k[0] === "श"){ if(s[i] === "i" && /[aeou]/.test(s[i + 1] || "")) i++; }   /* ci, gi, sci davanti a vocale: la i non si legge */
        var v = s[i];
        if(DV_V[v]){ o += k[0] + DV_V[v][1]; i++; }
        else o += k[0] + "्";
        continue;
      }
      o += c === "\n" ? "<br>" : esc(c); i++;
    }
    return o;
  }

  /* ---------------- l'uscita ---------------- */
  function html(t, pg, opz){
    var l = lingua(pg); opz = opz || {};
    if(l === "rune"){ caricaFontRune(); return '<div class="lg-rune" lang="ang">' + t.split(/\n{2,}/).map(function(p){ return "<p>" + esc(rune(p)).replace(/\n/g, "<br>") + "</p>"; }).join("") + '</div>'; }
    if(l === "aurebesh"){ caricaFontAur(); return '<div class="lg-aur" lang="x-aurebesh">' + t.split(/\n{2,}/).map(function(p){ return "<p>" + esc(aurebesh(p)).replace(/\n/g, "<br>") + "</p>"; }).join("") + '</div>'; }
    if(l === "ignota") return '<div class="lg-ign">' + t.split(/\n{2,}/).map(function(p){ return "<p>" + esc(ignota(p)).replace(/\n/g, "<br>") + "</p>"; }).join("") + '</div>';
    if(l === "tengwar"){ font("TCJ Tengwar", "tengwar-annatar.woff", "woff"); return paragrafi(t, tengwar, "lg-tng", ' lang="x-tengwar"'); }
    if(l === "matoran") return paragrafi(t, matoran, "lg-mat");
    if(l === "ogham"){ font("TCJ Ogham", "noto-ogham.woff2"); return paragrafi(t, ogham, "lg-ogh"); }
    if(l === "cuneiforme"){ font("TCJ Ugaritico", "noto-ugaritic.woff2"); return paragrafi(t, cuneiforme, "lg-cun"); }
    if(l === "precursor"){ font("TCJ Precursor", "precursor-alpha.woff2"); return paragrafi(t, function(p){ return esc(senzaAccenti(p)).replace(/\n/g, "<br>"); }, "lg-pre", ' lang="x-precursor"'); }
    if(l === "galattico") return paragrafi(t, galattico, "lg-sga");
    if(l === "marathi" || l === "hindi"){ font("TCJ Devanagari", "noto-devanagari.woff2"); return paragrafi(t, function(p){ return devanagari(p, l === "marathi"); }, "lg-dev", ' lang="' + (l === "marathi" ? "mr" : "hi") + '"'); }
    if(l === "gallifreyano"){ if(opz.img) return '<div class="gf-blocco"><img class="gf-img" src="' + opz.img + '" alt="Testo in gallifreyano"></div>'; return gallifreyano(t); }
    return null;   /* nessuna lingua (o non ancora pronta): chi chiama mostra l'italiano */
  }
  window.LINGUE = {
    html: html, rune: rune, ignota: ignota, gallifreyano: gallifreyano, ogham: ogham, cuneiforme: cuneiforme, galattico: galattico, devanagari: devanagari,
    di: lingua,
    nome: function(chi){ return NOMI[lingua(chi)] || ""; },
    pronta: function(chi){ return !!lingua(chi); },
    segreta: function(chi){ return !!SEGRETE[lingua(chi)]; },
    elenco: function(){ return Object.keys(NOMI).map(function(k){ return { k: k, n: NOMI[k] + (SEGRETE[k] ? " (extra · non traducibile)" : "") }; }); }
  };
})();
