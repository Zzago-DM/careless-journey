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
    marathi: "Marathi · Ardenti, Amorlarien", hindi: "Hindi · Ardenti, Gothzian", precursor: "Precursor · Folgoranti, Ostinguard", iokharic: "Iokharic · Terrestri, Slayer di Frontiera", ignota: "Lingua degli Unseen · Occulti" };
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

  /* ---------------- Iokharic (draconico): lettere ridisegnate dall'alfabeto mandato da Zzago (26/11) ---------------- */
  var IOK = {"a":[90,"M40 104C37 103 31 102 27 101C21 100 20 100 20 98C20 96 25 95 38 95C42 95 47 94 48 93C54 91 65 98 64 104C64 107 49 107 40 104ZM51 79C48 78 45 78 40 78C34 78 32 77 30 75C28 74 25 73 21 73C13 72 11 70 14 67C16 64 35 63 42 65C46 67 49 67 63 66C76 66 79 66 80 67C81 69 80 71 72 75C68 77 63 79 61 80C58 82 55 82 51 79ZM46 49C41 48 37 47 31 48C21 48 17 47 18 44C18 42 30 38 36 38C38 37 41 37 43 36C58 31 76 42 61 48C54 51 53 51 46 49Z"],"b":[144,"M54 253C52 252 52 249 52 211C52 187 51 170 51 168C49 164 49 147 51 145C52 143 52 139 52 135C52 130 53 123 53 119C55 108 53 105 48 106C42 107 20 108 17 108C11 106 13 101 22 94C28 89 27 89 94 90C136 91 135 91 136 97C136 101 117 108 106 107C94 106 91 109 94 117C95 118 96 123 96 126C96 129 98 134 99 136C102 141 102 146 99 150C97 153 97 155 96 166C96 173 95 180 94 182C93 184 92 188 91 192C90 201 86 205 83 199C83 197 83 179 83 153C82 103 83 106 75 105C69 104 67 107 67 114C67 117 66 121 65 123C64 126 64 132 64 155C63 171 63 184 63 185C62 186 61 201 61 218C60 235 59 250 59 251C58 254 56 255 54 253ZM84 78C76 75 66 68 59 60C54 53 48 44 48 43C48 42 46 37 44 31C39 17 39 9 45 10C47 10 47 11 49 16C54 28 56 33 60 39C63 43 65 47 66 48C73 61 83 64 106 61C111 60 111 60 113 63C115 68 113 70 104 74C95 79 90 80 84 78Z"],"c":[132,"M60 208C60 208 59 202 58 195C56 164 56 160 55 157C53 151 53 140 55 135C56 132 57 131 56 128C54 122 54 121 57 116C61 108 58 106 35 107C17 107 14 106 10 102C7 99 9 96 15 94C19 93 24 93 47 93C64 93 75 92 76 92C78 90 78 83 76 76C75 73 73 67 72 64C70 58 68 55 60 43C56 38 55 37 50 36C47 35 43 33 41 33C39 32 36 30 34 30C26 29 27 23 36 23C38 23 43 25 46 26C49 27 52 29 54 29C55 29 59 30 62 32C64 34 67 36 68 36C70 36 76 42 78 46C80 48 82 52 84 54C87 56 89 60 90 62C91 63 93 66 94 68C95 69 96 73 96 77C97 88 100 91 108 89C119 87 121 91 112 99C102 108 101 109 87 107C70 106 68 108 73 118C75 123 75 124 73 127C72 130 71 135 70 145C70 152 69 162 69 168C68 173 67 184 67 192C67 200 66 208 65 208C64 210 61 210 60 208ZM40 78C33 74 35 67 44 66C47 66 52 65 54 64C63 60 69 70 60 75C56 78 44 79 40 78Z"],"d":[126,"M73 262C70 259 69 247 69 188C69 155 70 127 70 127C70 126 71 122 72 117C73 105 72 103 65 102C55 102 52 106 54 115C54 118 55 127 54 136C54 145 55 157 55 162C56 169 55 174 55 178C54 181 53 190 52 198C49 227 49 226 45 226C42 226 42 228 41 204C39 152 39 135 41 130C42 124 42 113 41 109C40 107 35 106 29 106C21 108 12 102 11 94C11 90 12 90 23 90C28 90 33 89 35 88C39 87 40 87 44 88C48 89 54 89 77 90L106 90L109 92C115 96 116 98 113 101C112 102 109 103 99 102C90 102 86 103 85 104C84 105 83 108 84 130C85 178 84 225 81 236C80 239 79 246 79 251C78 263 76 266 73 262Z"],"e":[114,"M16 152C10 147 10 145 16 142L21 139L37 139C45 139 56 139 62 140C67 140 76 141 82 141C93 142 96 143 95 147L95 150L69 151C42 151 31 152 26 154C22 156 20 156 16 152ZM31 131C29 129 29 127 32 125C33 125 35 122 36 121C42 109 49 103 53 105C60 107 59 102 51 94C47 91 43 86 41 84C40 82 37 78 35 76C33 73 29 67 27 62C24 57 21 52 20 50C19 48 17 44 17 42C16 38 16 36 14 35C11 32 11 27 14 27C15 27 16 28 17 30C18 32 20 35 21 36C23 38 25 39 25 40C25 42 34 54 44 64C50 69 61 81 70 89C85 105 89 108 97 112C103 115 103 119 97 123C93 126 89 126 86 123C84 122 82 120 80 119C78 118 75 116 74 115C68 111 67 111 48 124C46 125 43 127 41 129C37 132 33 133 31 131Z"],"f":[144,"M31 209C30 206 32 204 36 204C39 203 40 203 41 201C42 200 44 198 46 197C51 195 63 179 66 170C66 168 67 165 68 164C72 158 76 116 73 110C71 105 68 109 67 121C66 126 66 130 64 132C63 134 61 137 60 140C60 142 58 145 56 147C55 149 54 151 54 152C54 153 47 158 45 158C43 158 48 147 50 144C51 143 53 140 53 138C53 136 55 133 56 132C57 130 58 128 58 119C57 104 59 105 31 105L9 104L8 102C8 98 10 96 18 93L23 90L54 91C70 91 86 91 88 92C93 92 112 90 116 89C124 86 131 88 131 91C131 92 129 95 127 98C121 105 117 106 102 105C92 104 91 104 89 107C87 109 86 110 87 112C87 114 88 118 89 121C90 128 88 142 85 148C84 150 83 154 82 158C81 169 74 182 63 192C53 202 50 204 47 205C45 205 42 206 40 208C35 211 32 211 31 209Z"],"g":[150,"M42 189C39 188 41 185 46 178C55 168 55 165 55 135L56 109L52 106C49 103 45 103 40 105C37 107 35 107 25 107C9 107 8 106 19 96L26 90L37 89C120 89 136 89 137 91C138 93 138 93 133 98C129 102 125 103 115 103C109 104 99 106 97 108C96 109 95 114 96 142L96 175L100 179C105 184 105 188 100 187C95 186 83 169 83 164C83 163 81 160 80 158C77 152 76 120 80 112C83 104 77 99 71 105C67 108 67 110 70 114C72 116 72 118 71 126C70 141 66 159 63 165C62 166 60 169 60 171C58 178 46 190 42 189ZM73 82C72 81 72 80 72 69C72 58 72 56 70 49L68 41L70 36C74 27 81 27 84 36C85 39 87 42 88 44C90 48 90 50 88 54C85 58 83 68 83 74C83 81 78 85 73 82Z"],"h":[114,"M65 263C64 261 64 257 64 231C64 212 63 199 62 196C59 184 55 91 58 85C60 82 64 83 66 89C67 91 68 95 69 96C73 101 74 109 73 115C72 119 72 123 72 126C73 128 73 134 72 139C71 147 71 149 73 153C76 160 76 193 74 197C73 200 73 202 73 208C74 220 72 261 71 263C69 266 67 266 65 263ZM19 214C19 213 19 209 19 203C19 197 18 191 17 187C15 180 15 156 16 130C16 123 15 113 12 102C11 96 12 91 15 80C16 76 17 71 18 67C19 62 20 57 21 55C22 52 24 49 24 47C25 45 28 42 31 40C34 37 39 33 43 30C50 24 60 19 69 17C72 17 78 15 81 14L87 12L94 15C99 18 101 19 101 21C101 24 99 24 88 25C81 25 78 25 74 27C71 28 68 30 66 30C54 33 37 51 35 64C32 78 30 96 30 118C29 139 29 141 27 144C24 149 24 181 27 187C30 193 30 195 26 198C22 200 22 200 23 206C23 210 23 212 22 213C21 215 20 215 19 214Z"],"i":[102,"M48 171C47 171 47 162 46 153C45 118 45 118 33 118C25 118 24 118 24 114C23 110 26 108 34 107C41 107 44 105 45 101C45 97 50 94 53 97C53 98 57 101 60 103C66 108 67 112 63 114C60 115 60 116 59 136C59 148 58 153 57 155C56 157 56 161 55 164C54 171 50 176 48 171ZM12 90C9 88 8 81 9 78C11 72 16 71 28 74C31 75 39 75 44 76C62 76 80 78 83 80C84 81 86 83 87 83C91 86 90 89 85 89C72 88 29 88 18 90C15 90 12 90 12 90Z"],"j":[120,"M29 257C29 256 29 240 29 208L29 160L32 155C33 152 35 149 35 147C37 140 49 127 57 125C59 124 62 123 64 122C66 121 80 117 85 117C89 117 91 122 88 125C86 126 84 127 83 127C79 126 70 133 62 143C57 148 54 153 54 154C54 154 52 156 51 158C50 160 48 162 48 164C48 165 46 168 45 170C44 172 43 176 43 178C43 180 41 185 40 190C37 198 37 199 38 214C38 225 38 232 37 233C37 235 36 241 36 247C36 252 36 258 35 258C34 260 31 260 29 257ZM59 105C54 103 50 103 32 103C12 102 10 102 9 100C7 98 8 95 13 92C15 90 17 90 60 90C85 91 105 91 106 91C109 93 104 101 98 103C96 103 93 105 91 106C85 108 66 108 59 105Z"],"k":[126,"M42 275C41 271 40 154 41 133C42 120 42 111 41 109C40 106 41 106 26 104C14 102 12 101 12 98C13 96 15 95 21 94C23 94 27 93 30 92C34 90 41 90 69 90L102 90L107 93C118 99 115 103 99 103C79 103 78 103 78 126C78 161 87 191 101 203C106 207 106 211 101 211C98 211 97 209 89 201C81 193 72 179 72 177C71 176 71 174 70 172C64 162 60 139 62 127C65 112 64 106 59 108L56 109L55 122C55 129 54 137 53 140C52 145 52 148 53 153C55 159 55 199 53 210C52 215 52 225 52 233C52 245 51 248 50 252C48 255 48 258 48 265C47 275 47 278 44 278C43 278 42 277 42 275ZM48 82C46 80 47 78 51 76C55 74 57 72 62 63C64 59 66 55 67 54C70 53 73 54 76 57C80 62 79 65 68 73C55 83 50 85 48 82Z"],"l":[102,"M72 226C72 226 72 194 72 155L73 85L77 77C81 69 81 67 76 66C73 65 70 66 64 70C62 71 59 71 56 71C53 72 50 72 49 73C47 74 44 75 41 77C28 84 18 98 18 110C18 110 20 113 23 116C34 127 36 133 28 129C24 128 17 120 16 118C16 117 15 115 14 113C6 104 19 71 33 65C35 64 37 63 37 63C37 62 40 61 43 60C45 59 50 57 52 56C58 53 84 51 88 54L91 56L90 72C90 82 89 89 88 91C85 96 85 104 87 107C90 111 90 118 88 122C88 124 87 134 86 150C86 169 85 175 84 181C82 187 82 190 82 201C83 214 83 214 80 221C77 226 76 228 75 228C73 228 72 227 72 226Z"],"m":[138,"M47 236C46 235 43 235 41 235C34 234 29 230 31 226C32 225 33 225 35 226C56 233 89 217 92 197C92 195 93 191 94 188C96 181 96 177 93 168C92 164 89 158 88 154C81 132 79 128 68 116C57 104 58 104 33 105C12 105 10 104 11 100C11 97 11 97 16 93L20 90L66 90C92 90 115 90 118 90C128 91 130 97 121 104L116 108L107 108C94 107 93 108 93 115C93 118 93 123 95 126C96 128 97 131 97 132C97 133 98 136 99 137C100 139 102 142 102 144C102 146 105 151 107 156L111 165L111 180C111 198 110 203 100 212C87 226 73 234 60 235C49 237 48 237 47 236ZM65 69C64 67 62 65 61 64C60 62 60 60 60 54C60 48 60 48 65 41C70 35 74 32 75 34C76 35 78 39 79 44L82 53L79 59C73 73 68 76 65 69Z"],"n":[138,"M59 253C44 250 25 229 23 213C23 209 22 204 21 201C19 195 19 182 21 177C22 175 23 169 23 165C23 159 24 156 25 154C26 153 28 150 28 148C30 142 37 134 51 122C58 116 64 110 64 109C65 106 62 104 58 105C52 107 44 107 38 104C34 103 30 102 23 102C14 102 11 101 10 98C10 97 15 92 19 91C24 89 46 89 52 91C56 93 57 93 62 91C66 89 69 89 87 90C98 90 110 90 114 90C123 89 126 90 126 94C127 100 115 106 107 104C105 103 99 103 95 103L86 104L77 114C72 119 67 125 66 127C65 129 62 133 60 135C52 141 43 153 41 158C41 161 40 165 39 167C37 170 36 176 36 184C35 191 34 198 34 200C32 204 32 207 34 210C35 211 36 215 36 218C38 226 41 231 49 239C56 245 57 246 68 245C78 244 82 245 82 248C82 252 69 254 59 253Z"],"o":[138,"M36 158C28 154 18 144 14 136C9 128 9 103 13 95C14 92 16 88 16 86C17 84 19 80 20 78C22 76 25 72 27 70C33 60 36 58 42 62C47 67 50 68 56 67L62 66L73 75C84 85 94 95 96 100C97 101 100 105 103 108C106 111 111 118 115 122C119 126 122 130 123 131C127 133 126 140 123 140C122 140 120 138 119 136C117 132 109 124 100 117C97 115 92 111 89 108C86 106 84 104 83 104C83 104 77 99 71 93C49 74 46 74 37 84C34 88 31 92 30 93C30 94 28 97 27 100C24 104 24 106 24 119C23 137 24 138 41 152L45 155L57 155C65 155 69 155 69 156C68 163 47 164 36 158ZM72 117C69 115 66 113 64 112C63 110 59 109 56 108C48 107 43 100 46 97C50 93 55 95 66 103C68 105 70 107 71 107C72 107 81 115 81 116C81 117 77 120 76 119C76 119 74 118 72 117Z"],"p":[150,"M98 265C95 260 94 126 97 119C100 111 97 107 88 107C84 107 80 111 81 113C86 125 87 131 85 137C84 140 83 146 83 150C83 153 81 158 80 160C78 164 78 166 77 196C76 232 76 236 77 241C77 245 77 245 74 245C69 246 69 245 69 203C68 179 68 160 67 149C66 140 65 127 65 121C65 109 65 108 60 107C54 106 53 109 55 119C57 126 57 131 54 155C54 162 53 177 53 187C53 206 53 206 51 209C48 212 48 213 50 216C54 221 50 224 45 219C43 217 43 215 42 205C42 198 41 187 40 180C39 171 39 164 39 158C40 136 41 112 40 110C39 108 37 107 34 107C31 107 27 106 26 105C24 104 20 103 17 103C7 102 6 98 14 93C19 90 20 90 31 89C37 89 45 88 48 87C56 85 77 85 82 88C86 90 89 89 90 84C90 82 92 80 93 78C95 75 95 74 95 61L95 46L91 39C89 35 86 31 84 30C80 25 74 21 70 19C65 16 64 15 66 13C67 11 74 11 78 14C80 15 83 16 84 16C87 17 101 32 102 36C102 37 103 39 105 41L108 46L108 66C108 81 108 87 109 88C110 89 114 90 124 90C136 89 138 90 139 92C145 97 138 105 125 107C112 109 113 108 113 162C113 203 112 204 110 208C109 211 108 215 108 221C107 226 107 230 106 233C104 235 104 240 103 251C103 268 101 272 98 265Z"],"q":[150,"M107 215C107 214 107 204 107 192C107 177 107 168 106 167C105 165 104 161 103 157C99 147 93 139 89 138C87 138 84 137 82 136C80 135 75 135 63 135C44 135 44 134 46 130C48 127 52 125 58 124C59 124 62 124 65 122C71 120 79 119 88 122C92 123 97 125 99 125C101 126 105 128 108 131C113 135 113 135 113 142C114 146 115 150 116 153C120 158 120 187 117 193C115 195 115 198 115 204C115 208 114 213 113 214C112 215 108 216 107 215ZM14 106C11 104 15 99 25 93L30 90L77 90C130 90 135 90 137 93C141 99 133 105 123 103C118 102 117 102 110 105C101 108 87 108 81 105C76 102 69 102 65 104C59 107 56 107 50 104C45 102 41 102 29 105C20 108 15 108 14 106Z"],"r":[114,"M54 296C53 291 54 266 56 262C57 260 56 245 55 234C54 231 55 225 56 218C58 207 58 206 56 196C54 183 53 135 55 124C57 116 57 115 38 96C30 88 24 80 23 79C22 77 20 74 19 72C16 66 13 58 12 57C12 54 15 54 18 56C19 57 21 59 22 59C24 60 65 102 67 105C70 111 74 116 81 124C91 135 102 146 102 147C102 148 101 149 100 151C97 154 89 151 85 146C80 139 73 133 72 133C70 132 69 135 71 137C73 140 72 173 69 179C68 182 67 186 67 212C67 248 65 272 62 279C60 281 60 285 60 289C59 297 59 300 56 300C55 300 54 298 54 296ZM30 268C29 267 29 259 29 234C29 207 28 200 27 194C26 190 25 184 26 172C26 155 26 136 25 123C25 116 25 115 27 115C31 114 33 115 35 119C36 121 38 124 40 125C43 127 44 131 43 138C43 140 42 162 42 186C42 220 41 230 40 233C39 234 38 242 38 250C36 267 34 272 30 268Z"],"s":[138,"M51 272C46 267 49 264 58 263C62 263 65 262 66 260C68 259 71 257 74 256C79 253 86 247 89 242C96 229 96 232 96 207C96 184 95 183 93 178C92 176 90 172 90 169C90 165 88 160 86 155C84 151 83 147 83 147C83 147 82 145 80 143C79 142 78 138 77 136C76 133 75 130 74 130C72 127 70 118 70 113C70 105 61 99 56 104C54 106 54 107 56 118C57 138 56 149 51 156C49 158 49 161 49 163C49 167 46 170 44 169C42 169 41 154 43 149C43 147 43 142 43 139C42 136 42 128 43 122C44 105 41 102 29 106C22 109 18 109 14 105C8 100 9 96 17 95C19 95 21 94 23 92C25 90 27 90 71 90L117 91L123 94C131 98 131 99 122 105C116 109 111 109 101 106C95 104 86 104 84 107C83 109 84 112 88 117C89 119 91 122 91 123C91 125 92 128 93 130C94 132 96 136 96 139C96 141 98 145 99 146C103 153 104 158 105 162C105 168 108 181 111 185C114 189 113 210 111 215C110 217 108 220 108 222C107 227 102 237 99 242C98 243 97 245 97 246C97 248 81 263 78 264C76 264 73 266 71 267C68 269 55 275 54 275C54 275 52 273 51 272Z"],"t":[162,"M41 257C41 209 40 172 38 160C37 150 38 122 40 115C42 106 38 103 24 102C7 102 3 98 16 92L23 89L85 89C152 89 151 88 151 94C151 99 148 101 142 102C138 102 134 103 132 104C131 105 128 106 126 106C124 105 120 108 119 110C119 111 120 113 121 115C127 130 127 126 122 145C119 153 119 159 121 166C123 172 123 177 121 183C119 189 119 198 121 206C123 213 123 230 121 237C121 239 120 248 120 257C119 273 117 280 112 281C108 282 108 281 108 233C108 207 107 173 107 157C106 135 107 125 108 119C109 107 108 106 98 107L90 108L90 123C89 136 89 138 87 143L84 147L85 166C86 176 86 185 86 186C86 186 85 193 85 200C84 223 82 233 77 234C75 235 75 230 75 201C75 180 74 174 73 170C71 164 71 118 73 115C76 109 74 106 63 107C52 107 51 108 52 115C53 118 54 127 54 135C55 146 55 150 57 153C60 160 59 190 56 198C55 202 54 206 53 228C53 242 52 257 52 263C51 268 50 278 50 286L49 300L45 300L40 300L41 257Z"],"u":[120,"M25 139C18 136 13 131 10 126C5 118 11 119 19 127C23 132 29 133 37 131C44 129 52 122 53 117C53 115 55 112 56 110C57 107 58 104 59 102C59 100 59 96 61 94C64 88 63 87 48 73C41 67 35 61 34 59C33 57 31 56 31 55C30 55 28 53 26 51C24 50 22 49 21 49C19 48 12 42 12 40C12 37 14 36 18 39C19 40 21 42 22 42C22 42 24 43 26 44C28 46 30 47 31 47C32 47 36 51 43 57C45 59 49 62 52 65C55 67 59 71 62 73C68 79 70 79 76 78C81 76 86 78 87 80C87 81 87 83 85 86C82 92 83 93 96 106C102 113 108 119 107 120C107 125 101 129 95 128C92 127 87 120 83 112C81 109 78 109 75 113C64 126 61 129 56 133C46 140 32 143 25 139ZM71 51C69 49 66 46 64 45C62 44 60 43 60 43C57 43 54 38 54 34C54 30 58 25 61 25C63 25 70 32 70 34C71 37 75 44 80 46C85 50 85 51 83 53C81 56 76 55 71 51Z"],"v":[102,"M41 195C39 194 37 192 35 191C31 189 24 181 23 177C23 176 22 174 21 172C17 168 14 158 15 152C15 145 19 131 21 127C22 125 22 118 23 101L23 79L20 79C18 79 15 79 15 80C12 80 12 75 15 72C18 69 26 62 33 59C35 58 38 56 40 55C42 54 44 54 44 54C45 54 46 53 48 51C49 50 53 48 57 47C60 46 65 44 67 43C69 42 72 41 74 41C75 41 78 39 80 38C84 34 88 34 89 36C92 39 89 42 77 52C59 67 59 67 59 94C59 107 58 116 57 120C56 124 55 132 54 138C54 145 53 150 53 151C52 152 50 152 48 149C47 146 46 96 48 84C49 69 49 67 44 67C40 67 35 72 36 77C36 79 35 86 34 92C32 103 32 106 33 112C35 119 36 132 36 155L36 167L40 173C47 183 54 188 60 186C61 185 64 185 66 185C69 185 77 180 79 176C81 174 85 174 85 176C85 178 70 191 64 194C57 199 45 199 41 195Z"],"w":[126,"M55 213C53 212 53 210 55 204C57 198 58 198 60 205C62 212 58 217 55 213ZM56 169C55 130 55 116 56 95C57 75 57 72 53 72C50 71 49 74 50 78C52 82 51 83 50 85C49 86 47 91 45 96C42 106 38 111 32 114C30 115 28 116 27 117C25 119 22 120 20 118C18 116 18 116 20 114C22 113 23 112 24 113C25 113 26 111 28 109C29 107 31 105 31 105C35 101 38 82 36 73C35 66 34 65 24 65C14 65 11 64 10 61C10 54 28 51 45 55C53 57 61 57 71 55C83 53 108 54 113 57C118 60 118 64 113 66C111 67 108 68 107 69C105 71 104 72 97 72C88 72 87 72 88 82C89 95 91 105 94 108C97 112 97 112 100 114C103 116 103 118 100 118C99 118 97 117 95 116C94 115 92 113 91 113C87 113 79 102 78 94C78 92 77 88 76 85C75 83 75 80 75 77C75 71 67 68 66 74C66 75 66 78 68 82C71 88 71 94 69 103C67 108 67 109 69 112C72 118 71 134 68 145C66 152 66 155 66 166C66 179 65 181 61 185C59 186 58 189 58 192C57 194 57 185 56 169Z"],"x":[126,"M85 198C84 198 83 190 83 182C83 175 82 165 81 161C80 157 79 152 79 151C79 146 79 145 73 144C70 143 66 142 64 141C62 140 60 138 59 138C54 137 48 131 44 125L41 119L41 99C41 74 41 74 27 73C19 73 19 72 16 69C8 60 23 54 45 58C53 59 108 60 109 58C110 58 111 58 112 59C119 62 106 71 93 72C49 74 50 74 52 80C54 86 54 89 52 91C50 94 50 102 53 109C58 120 69 127 82 127C87 127 95 130 96 133C97 135 94 165 91 183C90 186 90 191 90 193C89 198 87 201 85 198ZM77 111C76 109 75 95 76 90C77 85 79 84 83 84C88 84 90 86 90 94C90 106 81 118 77 111Z"],"y":[90,"M15 185C12 183 13 180 19 179C21 178 24 177 25 176C25 175 28 174 29 173C32 172 35 169 39 164C42 159 45 155 47 154C50 151 50 149 53 140C55 131 55 128 55 74C55 23 55 17 57 14C63 3 68 10 62 22C59 30 59 31 66 41C71 49 71 50 71 55C70 59 71 63 71 65C72 67 73 72 73 76C73 81 74 85 75 87C78 93 78 98 76 103C75 105 73 109 73 111C71 123 66 141 62 150C54 167 39 181 29 181C28 181 26 183 24 184C21 187 18 187 15 185ZM23 139C21 136 22 51 24 48C28 41 32 38 35 39C39 40 40 43 38 48C36 52 36 54 37 57C39 74 37 115 33 120C31 122 31 124 31 128C31 136 29 141 26 141C25 141 23 140 23 139Z"],"z":[138,"M50 236C46 231 49 228 58 227C62 227 65 226 66 225C68 223 71 221 74 220C80 216 87 210 91 201L95 194L95 171C95 148 95 147 93 142C92 139 91 135 91 134C91 129 88 121 82 110C80 105 77 100 77 99C77 98 76 95 74 92C72 88 71 84 71 79C70 70 68 67 62 67C55 67 54 69 55 80C55 85 56 91 57 94C58 98 58 100 56 103C55 105 54 109 54 112C54 115 52 118 51 120C50 122 49 125 49 127C48 132 45 135 44 133C43 131 43 83 44 77C45 69 40 67 28 71L21 73L18 71C9 66 9 61 16 59C19 58 21 57 23 56C25 55 31 55 71 55L117 55L122 58C128 61 129 63 125 67C118 73 114 74 98 70C85 67 82 70 87 79C89 81 91 85 91 88C91 90 92 93 93 95C94 97 96 100 96 103C96 106 98 110 99 112C103 118 106 125 105 127C104 129 108 145 111 150C114 156 114 173 111 178C109 180 108 183 108 185C108 195 88 223 78 228C75 229 72 230 71 231C67 235 53 238 50 236ZM59 42C57 41 54 40 53 39C51 38 47 35 44 33C33 26 24 15 25 11C26 9 31 9 35 12C37 14 40 16 43 17C45 19 48 20 49 21C57 28 84 28 90 20C91 19 93 18 95 17C97 16 99 14 101 12C104 9 105 9 107 11C110 14 109 16 104 20C102 22 97 27 92 32C88 36 83 40 81 41C76 43 64 44 59 42Z"]};
  function iokharic(t){
    return senzaAccenti(t).toLowerCase().split(/\n/).map(function(riga){
      return riga.split(/\s+/).filter(Boolean).map(function(w){
        return '<span class="ik-w">' + w.split("").map(function(c){
          var g = IOK[c];
          return g ? '<svg class="ik-c" viewBox="0 0 ' + g[0] + ' 300" style="width:' + (g[0] / 300 * 2.1).toFixed(2) + 'em" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="' + g[1] + '"/></svg>' : '<span class="ik-p">' + esc(c) + '</span>';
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
    if(l === "iokharic") return paragrafi(t, iokharic, "lg-iok");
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
