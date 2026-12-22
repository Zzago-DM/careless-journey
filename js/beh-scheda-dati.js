/* Scheda completa di un Behemoth, ricavata dai dati della Plancia (dati/plancia.js e dati/behemoth-combattimento.js).
   La usano il catalogo «I Behemoth» del sito (js/behemoth-schede.js) e il bestiario del nuovo manuale (PDF).
   tcjBehScheda(nome) → { nome, aether, cat, taglia, pa, mov, movFuria, pv, stats, cariche, stati, attacchi, speciali, parti, uccisione, regole } */
(function(g){
  "use strict";
  var CAT = { classico: "Classico", variante: "Variante", anomalo: "Anomalo", leggendario: "Leggendario", evoluto: "Evoluto", nuovo: "Nuova aggiunta" };
  function bonus(v){ return Math.floor((v - 10) / 2); }
  function segno(n){ return (n >= 0 ? "+" : "−") + Math.abs(n); }
  /* toglie le istruzioni rivolte alla Plancia (pulsanti, Evocazioni…), lasciando solo la regola */
  function pulisci(t){
    if(!t) return "";
    t = String(t).replace(/\s*\([^)]*(Evocazion|premi |sito|Plancia|cambia il dado|alza di uno)[^)]*\)/gi, "");
    return t.split(/(?<=[.!?])\s+/).filter(function(f){ return !/(Evocazion|premi |il sito|sul sito|Plancia|aggiungi una scheda|cambia il dado|alza di uno il livello|^Vedi )/i.test(f); }).join(" ").replace(/\s*\(vedi [^)]*\)/gi, "").trim();
  }
  function dadi(d, tg){
    if(!d) return "";
    var m = /^(\d*)\s*([LP])$/.exec(String(d).trim());
    if(m && tg){
      var n = parseInt(m[1] || "1", 10), f = m[2] === "L" ? tg.L : tg.P, tipo = m[2] === "L" ? "leggero" : "pesante";
      return (n > 1 ? n + " dadi " + (tipo === "leggero" ? "leggeri" : "pesanti") : "dado " + tipo) + " (" + n + "D" + f + ")";
    }
    return String(d).toUpperCase();
  }
  function colpi(a){
    if(a.colpiParte) return "un colpo per ogni " + a.colpiParte.p.toLowerCase().replace(/i$/, "o") + " intero (" + a.colpiParte.n + ")";
    if(a.colpiDado) return a.colpiDado.toUpperCase() + " colpi";
    if(a.colpiEvoc) return "un colpo per ogni evocazione in campo";
    if(a.colpi > 1) return a.colpi + " colpi" + (a.colpiFuria ? " (" + a.colpiFuria + " da infuriato)" : "");
    if(a.colpiFuria) return a.colpiFuria + " colpi da infuriato";
    return "";
  }
  function quando(q){ return q === "aether" ? "da aethercaricato" : q === "furia" ? "da infuriato" : q === "entrambi" ? "infuriato e aethercaricato" : ""; }
  function costoCa(a){ if(a.ca != null) return a.ca; if(a.fin || typeof a.c !== "number") return 0; return 1; }
  function perdeDa(a){
    var r = [];
    if(a.rot) Object.keys(a.rot).forEach(function(p){
      var e = a.rot[p], m = /^min(\d+)$/.exec(String(e));
      if(e === "perde") r.push("si perde se si rompe: " + p.toLowerCase());
      else if(e === "tutti") r.push("si perde quando sono rotti tutti i pezzi: " + p.toLowerCase());
      else if(m) r.push("si perde con " + m[1] + " pezzi rotti: " + p.toLowerCase());
      else if(e === "meta") r.push("metà danno se si rompe: " + p.toLowerCase());
      else if(e === "tre4") r.push("¼ di danno in meno se si rompe: " + p.toLowerCase());
    });
    return r.join("; ");
  }
  g.tcjBehScheda = function(nome){
    var B = (typeof PL_BEHEMOTHS !== "undefined" ? PL_BEHEMOTHS : []).filter(function(b){ return b.nome === nome; })[0]; if(!B) return null;
    var sc = (typeof PL_COMB !== "undefined" ? PL_COMB : {})[nome] || {}, dm = (typeof PL_DROPS !== "undefined" ? PL_DROPS : {})[nome] || { p: [], k: [] };
    var bd = (typeof BD !== "undefined" ? BD : []).filter(function(b){ return b.n === nome; })[0];
    var tk = (typeof PL_TAGLIA !== "undefined" ? PL_TAGLIA : {})[nome], tg = tk && typeof PL_TAGLIE !== "undefined" ? PL_TAGLIE[tk] : null;
    var legg = tk === "leggendaria";
    var o = {
      nome: nome, aether: B.aether, cat: bd ? (CAT[bd.c] || bd.c) : "", taglia: tg ? tg.nome : "",
      pa: sc.pa, mov: sc.mov, movFuria: sc.movFuria || 0,
      pv: B.pv, stats: ["FOR", "DES", "COST"].map(function(k){ return { k: k, v: B.stats[k], b: bonus(B.stats[k]) }; }),
      cariche: legg ? "parte con 3 cariche, ne tiene fino a 10" : "parte con 1 carica, ne tiene fino a 5",
      stati: pulisci(sc.stati || ""),
      frenesia: (typeof PL_FRENESIA !== "undefined" ? PL_FRENESIA : []).indexOf(nome) >= 0, sangue: (typeof PL_SANGUE !== "undefined" ? PL_SANGUE : []).indexOf(nome) >= 0,
      evocazioni: (sc.evoc || []).map(function(e){ return { n: e.n, pv: e.pv === "terzo" ? "1/3 dei PV attuali" : (e.pv ? e.pv + " PV" : ""), crea: e.creaParte ? e.creaParte.per + " per ogni " + e.creaParte.p.toLowerCase() + " intero" : (e.crea ? String(e.crea) : ""), nota: pulisci(e.note) }; }),
      attacchi: [], speciali: [], parti: [], uccisione: (dm.k || []).map(function(x){ return { m: x.m, r: x.r }; }),
      regole: (sc.note || []).map(pulisci).filter(function(x){ return x && !/^Leggendario: parte con|^Furia al 75%|^Non ha attacchi finali/.test(x); })
    };
    if(tg){
      o.attacchi.push({ n: "Leggero", punti: 1, dadi: dadi("L", tg), colpi: sc.colpiL > 1 ? sc.colpiL + " colpi" : "", es: sc.leggeri || "" });
      o.attacchi.push({ n: "Pesante", punti: 2, dadi: dadi("2P", tg), colpi: "", es: sc.pesanti || "" });
    }
    (sc.speciali || []).forEach(function(a){
      o.speciali.push({ n: a.n, punti: typeof a.c === "number" ? a.c : null, cariche: costoCa(a), finale: !!a.fin,
        dadi: dadi(a.d, tg), colpi: colpi(a), quando: quando(a.q), nota: pulisci(a.note), perde: perdeDa(a) });
    });
    (dm.p || []).forEach(function(p){
      o.parti.push({ l: p.l, q: p.q, loot: p.m, rar: p.r, resa: p.y || 1, rig: !!p.rg, cond: !!p.cd,
        rottura: (sc.rottura && sc.rottura[p.l]) || "" });
    });
    o.regole = o.regole.filter(function(x, i, a){ return a.indexOf(x) === i; });
    return o;
  };
  g.tcjBehSegno = segno;
})(typeof window !== "undefined" ? window : globalThis);
