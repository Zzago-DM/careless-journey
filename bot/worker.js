/* Bot Telegram della Careless — gira su Cloudflare Workers (gratis), sempre acceso.
   Non fa parte del sito: il sito non carica mai questo file.

   Cosa sa fare
   - I dadi come il vecchio DiceRollerBot: /d20, /3d4, /d6+5, /4d6h3, /4d6l2, /2d20h1+5, /6x4d6h3,
     /(7x4d6h3)h6, /2xd20+5, /d20+5x3l1, /(6+4d20l2)x4, espressioni con + - * / ( ), /keyboard /custom /hide, /stats.
   - In più le percentuali della Careless: /tira 3d8+4 +50% +50%  (prima i dadi e i bonus, poi le percentuali sommate, per eccesso).
   - /attbeh (contro un Behemoth) e /attply (contro umani o player): leggono la scheda e tirano SOLO i danni (il tiro per colpire lo fanno i player); pulsanti CRITICO e «secondo colpo»; /add aggiunge un bonus all'ultimo attacco con gli stessi dadi.
   - /sono Nome: collega il proprio account Telegram al personaggio.
   - /parti (parti nella stiva), /guadagni e /riepilogo (sessione in corso), /monete (cassa per tipo e totale), /help.

   Impostazioni (Cloudflare › il Worker › Settings › Variables and Secrets):
     BOT_TOKEN  token del bot (segreto)
     GH_TOKEN   token GitHub di SOLA LETTURA su tcj-athena, tcj-panlan, tcj-asonnes e gruppo (segreto)
     SECRET     una parola a piacere, serve per /setup e per riconoscere Telegram (segreto)
   e un KV namespace collegato col nome TCJ (Settings › Bindings › KV namespace).
   Dopo il primo salvataggio si apre una volta https://<nome>.workers.dev/setup?k=<SECRET> */

const SITO = "https://zzago-dm.github.io/careless-journey/";
const OWNER = "Zzago-DM";
const PG = [{ k: "athena", n: "Athena" }, { k: "panlan", n: "Pan Lan" }, { k: "asonnes", n: "Asonnes" }];

/* armi: facce del dado, soglie di carica [1 carica, 2 cariche], tipo e modificatore DES (contro i Behemoth) */
const ARMI = {
  "Spada":           { f: 6, c: [4, 6],  cat: "Bilanciata", des: 1,  tipi: ["mir"] },
  "Lancia":          { f: 6, c: [4, 6],  cat: "Bilanciata", des: 1,  tipi: ["lac"] },
  "Martello":        { f: 8, c: [6, 8],  cat: "Pesante",    des: -1, tipi: ["sto"] },
  "Ascia":           { f: 8, c: [6, 8],  cat: "Pesante",    des: -1, tipi: ["sto", "lac"] },
  "Pugni Aetherici": { f: 4, c: [3, 99], cat: "Leggera",    des: 2,  tipi: ["mir", "sto"] },
  "Lame a Catena":   { f: 4, c: [3, 99], cat: "Leggera",    des: 2,  tipi: ["lac", "mir"] }
};
/* c = caratteristica per colpire, st = caratteristica dei danni (manuale, «I tre tipi di attacco») */
const TIPI = { mir: { n: "Mirato", c: "DES", st: "DES" }, lac: { n: "Lacerante", c: "DES", st: "FOR" }, sto: { n: "Stordente", c: "FOR", st: "FOR" } };
/* abilità speciali delle armi (manuale, cap. 5). pot = colpo potenziato; nodmg = niente danni; solo = solo i dadi dell'arma;
   quad = +1 danno per quadretto (max +6); vicine = 3 parti vicine con −4 */
const ABIL = {
  "Spada": [
    { id: "ondav", n: "Onda Lama · da vicino", tipo: "mir", pot: 1 },
    { id: "ondal", n: "Onda Lama · da lontano", tipo: "mir", pot: 0, nota: "Colpisci anche senza essere vicino al Behemoth." },
    { id: "parv", n: "Parata · da vicino", tipo: "mir", pot: 1, nota: "Annulli il danno appena subito e contrattacchi." },
    { id: "parl", n: "Parata · da lontano", nodmg: 1, nota: "Ignori l'attacco a distanza, come se non ti avesse colpito." },
    { id: "eco", n: "Eco della Forgia", solo: 1, nota: "Zona 3×3 per 3 round: se all'inizio del suo round il Behemoth è nella zona, subisce questi danni." }
  ],
  "Lancia": [
    { id: "proiv", n: "Proiettile Aetherico · da vicino", tipo: "lac", pot: 1 },
    { id: "proil", n: "Proiettile Aetherico · da lontano", tipo: "lac", pot: 0, nota: "Colpisci da qualsiasi distanza." },
    { id: "balzv", n: "Balzo Spericolato · da vicino", nodmg: 1, nota: "Annulli il danno appena subito e ti allontani di 6 quadretti." },
    { id: "balzl", n: "Balzo Spericolato · da lontano", tipo: "lac", pot: 1, nota: "Ti lanci sul Behemoth e non subisci il danno." },
    { id: "carica", n: "Carica Rivalsa", tipo: "lac", pot: 1, quad: 1, nota: "Rinunci al movimento del turno." }
  ],
  "Martello": [
    { id: "squarcia", n: "Squarciaterra Rovinoso", tipo: "sto", pot: 1, nota: "Da qualsiasi distanza, purché il Behemoth sia in vista." },
    { id: "cannone", n: "Cannone Aetherico", tipo: "sto", pot: 0, nota: "Da vicino. Non usa l'attacco del turno (al massimo una volta per turno)." }
  ],
  "Ascia": [
    { id: "mietitura", n: "Mietitura Aetherica", tipo: "sto", pot: 1, nota: "Poi tiro salvezza di DES (CD 13) per riprenderla al volo: se riesci, il tuo prossimo attacco fa +6 stordenti; se no, spendi l'azione bonus per recuperarla." },
    { id: "lancio", n: "Lancio Rovinoso", tipo: "lac", pot: 1, nota: "Poi tiro salvezza di DES (CD 13) per riprenderla al volo: se riesci, il tuo prossimo attacco fa +6 laceranti; se no, spendi l'azione bonus per recuperarla." }
  ],
  "Pugni Aetherici": [
    { id: "schianto", n: "Schianto Titanico", tipo: "sto", pot: 1, nota: "Da vicino." },
    { id: "laser", n: "Laser Aetherico", tipo: "mir", pot: 1, nota: "La CD per colpire sale di 2 ogni 5 quadretti di distanza." }
  ],
  "Lame a Catena": [
    { id: "schiantor", n: "Schianto Rovinoso", tipo: "mir", pot: 1, vicine: 1, nota: "A distanza di un movimento, sulla parte che scegli." },
    { id: "slancio", n: "Slancio Rovinoso", tipo: "lac", pot: 1, nota: "A distanza di un movimento; poi finisci sul lato opposto del mostro." }
  ]
};
function abilDi(S){ return S.abil ? (ABIL[S.d.arma] || []).find((x) => x.id === S.abil) : null; }

/* celle che cambiano i danni: a livello +3 e +6 */
const CELLE = [
  { n: "Re del Knockout",     p: [50, 100], quando: "contro un Behemoth stordito" },
  { n: "Cacciatore di Aether", p: [50, 100], quando: "contro un Behemoth aethercaricato" },
  { n: "Cacciatore Furioso",  p: [50, 100], quando: "contro un Behemoth infuriato" },
  { n: "Tempesta di Lame",    p: [20, 50], tipo: "mir" },
  { n: "Sopraffazione",       p: [20, 50], tipo: "sto" },
  { n: "Acido",               p: [20, 50], tipo: "lac" }
];

/* ================= Telegram ================= */
async function tg(env, metodo, corpo){
  const r = await fetch("https://api.telegram.org/bot" + env.BOT_TOKEN + "/" + metodo, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(corpo) });
  return r.json();
}
function h(s){ return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function rispondi(env, m, testo, extra){
  return tg(env, "sendMessage", Object.assign({ chat_id: m.chat.id, text: testo, parse_mode: "HTML",
    reply_to_message_id: m.message_id, allow_sending_without_reply: true, disable_web_page_preview: true }, extra || {}));
}
function chi(u){ return h(u && (u.first_name || u.username) || "Qualcuno"); }

/* ================= Dadi ================= */
function d(n){ const a = new Uint32Array(1); crypto.getRandomValues(a); return 1 + (a[0] % n); }

/* analizzatore: sum := term (+|- term)* ; term := unary (*|/ unary)* ; unary := -unary | atom ; atom := numero | dadi | ( rep ) [keep] */
function analizza(src){
  const s = src.replace(/\s+/g, "").toLowerCase();
  let i = 0;
  const err = (msg) => { throw new Error(msg || "Non capisco «" + src + "»"); };
  const num = () => { const m = /^\d+/.exec(s.slice(i)); if(!m) return null; i += m[0].length; return parseInt(m[0], 10); };
  const keep = () => {
    const m = /^(max|min|h|l)(\d+)/.exec(s.slice(i)); if(!m) return null; i += m[0].length;
    return { alto: m[1] === "h" || m[1] === "max", k: parseInt(m[2], 10) };
  };
  function atom(){
    if(s[i] === "("){
      i++; const dentro = rep(); if(s[i] !== ")") err(); i++;
      const kp = keep();
      if(dentro.t === "rep"){ dentro.keep = kp; return dentro; }
      if(kp) err("Puoi tenere i migliori o i peggiori solo dopo una ripetizione: per esempio /(2xd20)h1");
      return { t: "par", e: dentro };
    }
    const n0 = num();
    if(s[i] === "d"){
      i++; const f = num(); if(!f) err("Manca il numero di facce: per esempio /3d6");
      const n = n0 == null ? 1 : n0;
      if(n < 1 || n > 100) err("Al massimo 100 dadi per tiro."); if(f < 2 || f > 1000) err("Dadi da 2 a 1000 facce.");
      return { t: "dadi", n: n, f: f, keep: keep() };
    }
    if(n0 == null) err();
    return { t: "num", v: n0 };
  }
  function unary(){ if(s[i] === "-"){ i++; return { t: "neg", e: unary() }; } if(s[i] === "+"){ i++; return unary(); } return atom(); }
  function term(){ let a = unary(); while(s[i] === "*" || s[i] === "/"){ const op = s[i++]; a = { t: "op", op: op, a: a, b: unary() }; } return a; }
  function sum(){ let a = term(); while(s[i] === "+" || s[i] === "-"){ const op = s[i++]; a = { t: "op", op: op, a: a, b: term() }; } return a; }
  function rep(){
    const m = /^(\d+)x/.exec(s.slice(i));   /* «6x4d6h3», «2xd20+5»: ripeti tutta l'espressione */
    if(m){ i += m[0].length; return mkRep(parseInt(m[1], 10), sum()); }
    const e = sum();
    const m2 = /^x(\d+)/.exec(s.slice(i));    /* «d20+5x3l1», «(6+4d20l2)x4» */
    if(m2){ i += m2[0].length; const r = mkRep(parseInt(m2[1], 10), e); const kp = keep(); if(kp) r.keep = kp; return r; }
    return e;
  }
  function mkRep(k, e){ if(k < 2 || k > 20) err("Le ripetizioni vanno da 2 a 20."); return { t: "rep", k: k, e: e, keep: null }; }
  const albero = rep();
  if(i < s.length) err();
  return albero;
}
/* valuta: restituisce { v, txt } — txt mostra ogni dado, quelli scartati barrati */
function valuta(nodo, info){
  switch(nodo.t){
    case "num": return { v: nodo.v, txt: String(nodo.v) };
    case "neg": { const r = valuta(nodo.e, info); return { v: -r.v, txt: "-" + r.txt }; }
    case "par": { const r = valuta(nodo.e, info); return { v: r.v, txt: "(" + r.txt + ")" }; }
    case "op": {
      const a = valuta(nodo.a, info), b = valuta(nodo.b, info);
      let v = nodo.op === "+" ? a.v + b.v : nodo.op === "-" ? a.v - b.v : nodo.op === "*" ? a.v * b.v : (b.v === 0 ? NaN : a.v / b.v);
      return { v: v, txt: a.txt + " " + nodo.op.replace("*", "×").replace("/", "÷") + " " + b.txt };
    }
    case "dadi": {
      const L = []; for(let j = 0; j < nodo.n; j++) L.push(d(nodo.f));
      let tenuti = L.map((x, j) => j);
      if(nodo.keep){
        const ord = L.map((x, j) => j).sort((p, q) => nodo.keep.alto ? L[q] - L[p] : L[p] - L[q]);
        tenuti = ord.slice(0, Math.min(nodo.keep.k, L.length));
      }
      const v = tenuti.reduce((t, j) => t + L[j], 0);
      if(info){ info.dadi.push({ n: nodo.n, f: nodo.f, L: L, tenuti: tenuti }); }
      const pezzi = L.map((x, j) => tenuti.indexOf(j) >= 0 ? String(x) : "<s>" + x + "</s>");
      return { v: v, txt: "[" + pezzi.join(", ") + "]" };
    }
    case "rep": {
      const righe = []; for(let j = 0; j < nodo.k; j++){ const r = valuta(nodo.e, info); righe.push(r); }
      let tenuti = righe.map((x, j) => j);
      if(nodo.keep){
        const ord = righe.map((x, j) => j).sort((p, q) => nodo.keep.alto ? righe[q].v - righe[p].v : righe[p].v - righe[q].v);
        tenuti = ord.slice(0, Math.min(nodo.keep.k, righe.length));
      }
      const v = tenuti.reduce((t, j) => t + righe[j].v, 0);
      return { v: v, rep: true, keep: !!nodo.keep, righe: righe.map((r, j) => ({ r: r, tenuto: tenuti.indexOf(j) >= 0 })) };
    }
  }
}
/* se l'espressione è solo una somma di gruppi di dadi e numeri (3d8+1d4+3), la scompone in pezzi con il loro segno */
function pezziSomma(n, segnoP, L){
  if(n.t === "op" && (n.op === "+" || n.op === "-")){ pezziSomma(n.a, segnoP, L); pezziSomma(n.b, n.op === "-" ? -segnoP : segnoP, L); return L; }
  if(n.t === "neg"){ return pezziSomma(n.e, -segnoP, L); }
  if(n.t === "dadi" || n.t === "num"){ L.push({ n: n, s: segnoP }); return L; }
  L.ok = false; return L;
}
function numBello(v){ return Number.isInteger(v) ? String(v) : String(Math.round(v * 100) / 100).replace(".", ","); }
/* tira un'espressione con eventuali percentuali (+50% …) alla fine; restituisce testo HTML */
function tiraTesto(espr, nome){
  let pct = 0; const pcts = [];
  const pulita = espr.replace(/([+-])\s*(\d+(?:[.,]\d+)?)\s*%/g, (m0, seg, n) => { const p = parseFloat(n.replace(",", ".")) * (seg === "-" ? -1 : 1); pct += p; pcts.push((p > 0 ? "+" : "") + numBello(p) + "%"); return ""; }).trim();
  if(!pulita) throw new Error("Scrivi cosa tirare, per esempio /tira 3d8+4 +50%");
  const albero = analizza(pulita);
  const r = valuta(albero, { dadi: [] });
  let testa = "🎲 " + nome + " · <code>" + h(pulita) + (pcts.length ? " " + pcts.join(" ") : "") + "</code>\n";
  let corpo;
  const P = pezziSomma(albero, 1, []);
  if(!r.rep && P.ok !== false){
    /* in colonna: un gruppo di dadi per riga, poi i modificatori, poi il risultato */
    const info = { dadi: [] }; let tot = 0, mod = 0; const righe = [];
    P.forEach((x) => {
      if(x.n.t === "num"){ mod += x.s * x.n.v; return; }
      const v = valuta(x.n, info); tot += x.s * v.v;
      const kp = x.n.keep ? (x.n.keep.alto ? "h" : "l") + x.n.keep.k : "";
      righe.push((x.s < 0 ? "− " : "") + x.n.n + "D" + x.n.f + kp + ": " + v.txt + " = " + v.v);
    });
    tot += mod;
    corpo = righe.join("\n") + (mod ? "\nModificatori: " + (mod > 0 ? "+" : "") + mod : "") + "\n──────────\n";
    let fin = tot;
    if(pcts.length){ fin = Math.ceil(tot * (1 + pct / 100) - 1e-9); corpo += "Somma: " + tot + "\nPercentuali: " + (pct >= 0 ? "+" : "") + numBello(pct) + "%\n"; }
    corpo += "Risultato: <b>" + fin + "</b>";
    return { testo: testa + corpo, v: fin, base: tot, pct: pct, espr: pulita + (pcts.length ? " " + pcts.join(" ") : "") };
  }
  if(r.rep){
    corpo = r.righe.map((x) => { const riga = x.r.txt + " = " + numBello(x.r.v); return x.tenuto || !r.keep ? riga : "<s>" + riga + "</s>"; }).join("\n");
    corpo += "\nTotale: <b>" + numBello(r.v) + "</b>";
  } else {
    corpo = r.txt + " = " + numBello(r.v);
  }
  let finale = r.v;
  if(pcts.length){
    finale = Math.ceil(r.v * (1 + pct / 100) - 1e-9);
    corpo += "\n" + numBello(r.v) + " " + (pct >= 0 ? "+" : "") + numBello(pct) + "% = <b>" + finale + "</b>";
  } else if(!r.rep){
    corpo = corpo.replace(/= ([-\d,]+)$/, "= <b>$1</b>");
  }
  return { testo: testa + corpo, v: finale, base: r.v, pct: pct, espr: pulita + (pcts.length ? " " + pcts.join(" ") : "") };
}

/* ================= KV (stato dei /colpo, chi è chi, statistiche) ================= */
async function kvGet(env, k){ if(!env.TCJ) return null; const v = await env.TCJ.get(k); return v ? JSON.parse(v) : null; }
async function kvPut(env, k, v, ttl){ if(!env.TCJ) return; await env.TCJ.put(k, JSON.stringify(v), ttl ? { expirationTtl: ttl } : undefined); }
function giorno(t){ return new Date(t || Date.now()).toISOString().slice(0, 10); }
async function contaTiro(env, m){
  if(!env.TCJ) return;
  const k = "st:" + m.chat.id + ":" + giorno(); const o = (await kvGet(env, k)) || {};
  const nome = (m.from && (m.from.first_name || m.from.username)) || "?"; o[nome] = (o[nome] || 0) + 1;
  await kvPut(env, k, o, 60 * 60 * 24 * 9);
}
async function statistiche(env, m){
  let oggi = (await kvGet(env, "st:" + m.chat.id + ":" + giorno())) || {}, sett = {};
  for(let j = 0; j < 7; j++){ const o = (await kvGet(env, "st:" + m.chat.id + ":" + giorno(Date.now() - j * 864e5))) || {}; for(const n in o) sett[n] = (sett[n] || 0) + o[n]; }
  const riga = (o) => { const L = Object.keys(o).sort((a, b) => o[b] - o[a]); return L.length ? L.map((n) => h(n) + ": " + o[n]).join(" · ") : "nessun tiro"; };
  return "📊 <b>Tiri di oggi</b>\n" + riga(oggi) + "\n\n📊 <b>Ultimi 7 giorni</b>\n" + riga(sett);
}

/* ================= GitHub (sola lettura) ================= */
async function ghRaw(env, repo, file){
  const r = await fetch("https://api.github.com/repos/" + repo + "/contents/" + file, {
    headers: { "Authorization": "Bearer " + env.GH_TOKEN, "Accept": "application/vnd.github.raw+json", "User-Agent": "tcj-bot", "Cache-Control": "no-cache" } });
  if(!r.ok) throw new Error("GitHub " + r.status);
  return r.json();
}
async function scheda(env, k){
  const p = await ghRaw(env, OWNER + "/tcj-" + k, "dati.json");
  const raw = (p.data || {})["tcj-sc4-" + k] || (k === PG[0].k ? (p.data || {})["tcj-sc4"] : null);
  if(!raw) throw new Error("scheda vuota");
  return JSON.parse(raw);
}
/* stati alterati che toccano l'attacco: li prende dalla diretta del gruppo (gruppo/stato.json), se no dalla scheda */
const STATI_ATT = {
  frenesia:      { n: "💢 Frenesia", fx: "modificatore FOR +8, celle spente", FOR: 8 },
  ghiacciato:    { n: "❄️ Ghiacciato", fx: "modificatore DES −3", DES: -3 },
  ibernato:      { n: "❄️ Ibernato", fx: "modificatore DES −5", DES: -5 },
  sovraesposto:  { n: "☀️ Sovraesposto", fx: "svantaggio ai tiri di DES", svDES: true },
  elettrificato: { n: "⚡ Elettrificato", fx: "niente azioni bonus", noBonus: true },
  fulminato:     { n: "⚡ Fulminato", fx: "niente azioni bonus", noBonus: true },
  stordito:      { n: "💫 Stordito", fx: "al primo turno non puoi agire, al secondo non puoi muoverti", avviso: true }
};
async function statiAttuali(env, k, sc){
  let L = null;
  try { const g = await ghRaw(env, OWNER + "/gruppo", "stato.json"); const r = g && g.pg && g.pg[k]; if(r && Array.isArray(r.st)) L = r.st; } catch(e){}
  if(!L){ try { L = typeof sc.stati === "string" ? JSON.parse(sc.stati || "[]") : (sc.stati || []); } catch(e){ L = []; } }
  return (L || []).map((x) => x && (x.id || x)).filter((id) => STATI_ATT[id]);
}
function intero(x){ const v = parseInt(x, 10); return isNaN(v) ? null : v; }
function datiColpo(sc){
  const arma = ARMI[sc.wcat] ? sc.wcat : null;
  const lvl = intero(sc.lvl) || 1;
  const n = lvl <= 5 ? 1 : lvl <= 10 ? 2 : lvl <= 15 ? 3 : lvl <= 20 ? 4 : 6;
  const st = sc.stats || {};
  const val = (id) => intero(st[id] && st[id].v);
  const FOR = val("FOR"), DESb = val("DES");
  const DES = DESb == null ? null : DESb + (arma ? ARMI[arma].des : 0);
  const bonus = (v) => v == null ? 0 : Math.floor((v - 10) / 2);
  /* limiti delle celle per rango (15/12, come la scheda del sito): slot aperti, al massimo N celle di Forza, +6 di Forza solo da Maestro.
     Le celle oltre il limite non contano nei danni (le celle di Forza +6 prima del Maestro valgono +3). Senza livello né rango: nessun limite */
  const RK = ["novizio", "cacciatore", "discepolo", "maestro", "fenice"];
  const lv0 = intero(sc.lvl), ri = lv0 ? (lv0 <= 5 ? 0 : lv0 <= 10 ? 1 : lv0 <= 15 ? 2 : lv0 <= 20 ? 3 : 4) : RK.indexOf(sc.rango || "");
  const LIM = ri < 0 ? null : { slot: ri < 2 ? 3 : 6, forza: [0, 1, 2, 2, 6][ri], f6: ri >= 3 };
  const FORZA = CELLE.map((x) => x.n.toLowerCase()).concat(["lavoro di squadra", "incremento aetherico"]);
  let nF = 0;
  const celle = (sc.celle || []).map((v, i) => {
    v = String(v || "").trim(); if(!v) return null;
    const m = /^(.*?)\s*\+\s*([36])\s*$/.exec(v); const nome = (m ? m[1] : v).toLowerCase(); let lv = m ? +m[2] : 3;
    if(LIM){
      if(i >= LIM.slot) return null;
      if(FORZA.some((f) => nome.indexOf(f) === 0 || f.indexOf(nome) === 0)){ nF++; if(nF > LIM.forza) return null; if(lv === 6 && !LIM.f6) lv = 3; }
    }
    const c = CELLE.find((x) => nome.indexOf(x.n.toLowerCase()) === 0 || x.n.toLowerCase().indexOf(nome) === 0);
    return c ? { n: c.n, p: c.p[lv === 6 ? 1 : 0], tipo: c.tipo, quando: c.quando, lv: lv } : null;
  }).filter(Boolean);
  return { arma: arma, lvl: lvl, n: n, bFOR: bonus(FOR), bFORfre: bonus(FOR == null ? null : FOR + 8), bDES: bonus(DES), bDESbase: bonus(DESb), vFOR: FOR, vDES: DES, vDESb: DESb, celle: celle };
}

/* ================= /attbeh (contro un Behemoth) e /attply (contro umani o player) ================= */
/* Il bot legge la scheda e tira solo i danni: il tiro per colpire lo fanno i player al tavolo.
   I pulsanti sotto il risultato cambiano le scelte e RICALCOLANO con gli stessi dadi; «🎲 Ritira» tira di nuovo.
   /add +2, /add +50%, /add azzera: aggiunge un bonus dimenticato all'ultimo attacco, con gli stessi dadi. */
function nomePg(k){ const p = PG.find((x) => x.k === k); return p ? p.n : k; }
function segno(v){ return (v >= 0 ? "+" : "") + v; }
function lancia(n, f){ const L = []; for(let j = 0; j < n; j++) L.push(d(f)); return L; }
function supporto(sc, lvl){
  const arco = String(sc.arma2t || "").toLowerCase() === "arco";
  const fa = lvl <= 5 ? 0 : lvl <= 10 ? 1 : lvl <= 15 ? 2 : lvl <= 20 ? 3 : 4;   /* dal 15/12: salgono a inizio rango (6, 11, 16, 21), come l'arma principale */
  if(arco){ const f = [4, 6, 8, 10, 12][fa]; return { n: "Arco aetherico", colpi: 1, dadi: 2, f: f }; }   /* 2 dadi, 3 token */
  const c = fa + 1;
  return { n: "Pistola aetherica", colpi: c, f: 4 };
}
/* legge le parole scritte dopo il comando: /attbeh sto testa pot el stordito +2 +50% */
function opzioni(S, testo){
  String(testo || "").toLowerCase().split(/\s+/).filter(Boolean).forEach((w) => {
    if(/^mir/.test(w)) S.tipo = "mir"; else if(/^lac/.test(w)) S.tipo = "lac"; else if(/^sto(r|$)/.test(w) && !/^stordit/.test(w)) S.tipo = "sto";
    else if(/^test/.test(w)) S.testa = true; else if(/^pot/.test(w)) S.pot = true; else if(/^(el|opp)/.test(w)) S.el = 1; else if(/^(stess|same)/.test(w)) S.el = -1;
    else if(/^fren?$|^frenesia/.test(w)) S.fre = true;
    else if(/^(supp|pist|arco)/.test(w)) S.arma = "supp"; else if(/^princ/.test(w)) S.arma = "princ";
    else if(/^stordit/.test(w) || /^furi/.test(w) || /^aeth/.test(w)){
      const quale = /^stordit/.test(w) ? "stordito" : /^furi/.test(w) ? "infuriato" : "aethercaricato";
      S.d.celle.forEach((c, j) => { if(c.quando && c.quando.indexOf(quale) >= 0 && S.cel.indexOf(j) < 0) S.cel.push(j); });
    }
    else aggiungi(S, w);
  });
}
/* da fuori = true per /add: i valori fissi dati da altri si sommano DOPO le percentuali;
   quelli scritti insieme al comando sono del giocatore e vanno PRIMA delle percentuali */
function aggiungi(S, w, daFuori){
  if(/^azzer|^reset|^0$/.test(w)){ S.flat = 0; S.pct = 0; S.ext = 0; return true; }
  let m = /^([+-]?\d+(?:[.,]\d+)?)%$/.exec(w); if(m){ S.pct += parseFloat(m[1].replace(",", ".")); return true; }
  m = /^([+-]?\d+)$/.exec(w); if(m){ if(daFuori) S.ext = (S.ext || 0) + parseInt(m[1], 10); else S.flat += parseInt(m[1], 10); return true; }
  return false;
}
/* ORDINE DEI CONTI (28/11): dadi + caratteristica → percentuali → TUTTI gli altri numeri alla fine
   (bonus scritti nell'attacco come il +6 dell'ascia, rincorsa, bonus da fuori con /add).
   L'elemento è una percentuale: +25% contro l'elemento opposto, −25% contro lo stesso elemento. */
function fuori(S, tot){ return S.ext ? "\n🤝 Bonus da fuori " + segno(S.ext) + " → <b>" + (tot + S.ext) + " danni</b>" : ""; }
function dopo(S, voci){
  const L = (voci || []).slice();
  if(S.flat) L.push(["bonus", S.flat]);
  if(S.ext) L.push(["da fuori", S.ext]);
  return { somma: L.reduce((a, x) => a + x[1], 0), txt: L.map((x) => x[0] + " " + segno(x[1])).join(", ") };
}
/* bonus effettivi con gli stati: gli stati cambiano il MODIFICATORE di FOR e DES (non il punteggio) */
function bonusVal(v){ return v == null ? 0 : Math.floor((v - 10) / 2); }
function eff(S){
  const D = S.d, st = S.st || [];
  let dFOR = st.reduce((a, id) => a + (STATI_ATT[id].FOR || 0), 0), dDES = st.reduce((a, id) => a + (STATI_ATT[id].DES || 0), 0);
  if(S.fre && st.indexOf("frenesia") < 0) dFOR += 8;
  return {
    bFOR: D.bFOR + dFOR,
    bDES: D.bDES + dDES,
    bDESbase: D.bDESbase + dDES,
    svDES: st.some((id) => STATI_ATT[id].svDES),
    noBonus: st.some((id) => STATI_ATT[id].noBonus),
    fre: S.fre || st.indexOf("frenesia") >= 0
  };
}
function rigaStati(S){
  const st = (S.st || []).slice(); if(S.fre && st.indexOf("frenesia") < 0) st.push("frenesia");
  return st.length ? "🩹 Stati: " + st.map((id) => STATI_ATT[id].n + " (" + STATI_ATT[id].fx + ")").join(", ") + "\n" +
    (st.indexOf("frenesia") >= 0 && S.mod === "b" && S.d.celle.length ? "🚫 In Frenesia le celle non funzionano.\n" : "") : "";
}
function percentuali(S){
  const L = []; let tot = 0;
  if(S.mod === "b"){
    if(S.pot){ L.push("colpo potenziato +50%"); tot += 50; }
    /* in Frenesia le celle non funzionano */
    if(!eff(S).fre) S.d.celle.forEach((c, j) => { const on = c.tipo ? c.tipo === S.tipo : S.cel.indexOf(j) >= 0; if(on){ L.push(c.n + " +" + c.p + "%"); tot += c.p; } });
  }
  if(S.mod === "b" && S.el === 1){ L.push("elemento opposto +25%"); tot += 25; }
  if(S.mod === "b" && S.el === -1){ L.push("stesso elemento −25%"); tot -= 25; }
  if(S.pct){ L.push("altri " + segno(S.pct) + "%"); tot += S.pct; }
  return { L: L, tot: tot };
}
function perEccesso(x){ return Math.ceil(x - 1e-9); }
function testoAtb(S){
  const D = S.d, A = ARMI[D.arma], T = TIPI[S.tipo];
  const E = eff(S);
  const bon = T.st === "FOR" ? E.bFOR : E.bDES;           /* danni */
  const AB = abilDi(S);
  let t = "⚔ <b>" + h(S.nome) + "</b> · " + h(D.arma) + " liv. " + D.lvl + " · <i>contro un Behemoth</i>\n" + rigaStati(S);
  if(AB){
    t += "✨ <b>" + h(AB.n) + "</b> · costa 3 cariche\n";
    if(AB.nota) t += "<i>" + h(AB.nota) + "</i>\n";
    if(AB.nodmg) return t;
    if(AB.solo){
      const crit0 = S.crit || S.L.some((x) => x === A.f), dd = crit0 ? S.L.length * A.f : S.L.reduce((a, x) => a + x, 0);
      return t + "💥 " + S.L.length + "D" + A.f + " [" + S.L.join(", ") + "]" + (crit0 ? " → <b>CRITICO</b>" : "") + " = <b>" + dd + " danni</b>" + fuori(S, dd);
    }
  }
  if((S.st || []).indexOf("stordito") >= 0) t += "⚠ Sei stordito: controlla di poter agire in questo turno.\n";
  if(S.secondo) t += "⚔ <b>Secondo colpo</b> (a segno in automatico)\n";
  const critico = S.crit || S.L.some((x) => x === A.f);
  const dadi = critico ? S.L.length * A.f : S.L.reduce((a, x) => a + x, 0);
  const quad = AB && AB.quad ? Math.min(6, S.quad == null ? 6 : S.quad) : 0;
  const base = dadi + bon;
  const DP = dopo(S, [].concat(quad ? [["rincorsa (" + quad + " quadretti)", quad]] : []));
  const P = percentuali(S);
  const tot = perEccesso(base * (1 + P.tot / 100));
  t += "💥 " + T.n + (S.testa ? " sulla testa" : "") + ": " + S.L.length + "D" + A.f + " [" + S.L.join(", ") + "]" + (critico ? " → <b>CRITICO</b> " + dadi : " = " + dadi);
  const fin = tot + DP.somma;
  t += " · " + T.st + " " + segno(bon) + " = " + base + "\n";
  if(P.tot) t += "✖ " + P.L.join(", ") + " = +" + P.tot + "% → " + tot + "\n";
  if(DP.txt) t += "➕ " + DP.txt + "\n";
  t += "= <b>" + fin + " danni</b>";
  if(S.tipo === "sto" && S.testa) t += "\n🌀 Allo stordimento (testa +50%): <b>" + (perEccesso(base * (1 + (P.tot + 50) / 100)) + DP.somma) + "</b>";
  if(AB && AB.vicine) t += "\n🔗 3 parti vicine, tutte diverse: <b>" + Math.max(0, fin - 4) + "</b> ciascuna, solo mirato · servono a rompere le parti, non tolgono PV al Behemoth";
  const car = S.npc ? 0 : caricheDi(S);   /* le cariche solo contro i Behemoth */
  if(!S.npc) t += "\n⚡ " + (car ? "+" + car + (car === 1 ? " carica" : " cariche") + " (segnale sulla scheda)" : "Nessuna carica con questo tiro.");
  return t;
}
function caricheDi(S){ const A = ARMI[S.d.arma], mx = S.crit ? A.f : Math.max.apply(null, S.L); return mx >= A.c[1] ? 2 : mx >= A.c[0] ? 1 : 0; }
function testoAtp(S){
  const D = S.d;
  const E = eff(S);
  let t = "🗡 <b>" + h(S.nome) + "</b> · <i>contro un umano</i>\n" + rigaStati(S);
  if(S.arma === "supp"){
    const W = S.sup; let somma = 0;
    t += h(W.n) + " liv. " + D.lvl + " · " + W.colpi + (W.colpi > 1 ? " colpi" : (W.n.indexOf("Arco") === 0 ? " freccia" : " colpo")) + "\n";
    if(E.noBonus && W.n.indexOf("Pistola") === 0) t += "⚠ Sei elettrificato: niente azioni bonus, e la pistola usa l'azione bonus.\n";
    S.colpi.forEach((c, j) => {
      if(c.dado2 != null){   /* freccia: 2 dadi */
        const crit2 = S.crit || c.dado === W.f || c.dado2 === W.f, dn2 = crit2 ? 2 * W.f : c.dado + c.dado2;
        t += "💥 2D" + W.f + " [" + c.dado + ", " + c.dado2 + "]" + (crit2 ? " CRITICO " : " = ") + dn2 + "\n";
        somma += dn2; return;
      }
      const crit = S.crit || c.dado === W.f, dn = crit ? W.f : c.dado;
      t += (W.colpi > 1 ? (j + 1) + ") " : "") + "💥 1D" + W.f + " [" + c.dado + "]" + (crit ? " CRITICO " + dn : "") + "\n";
      somma += dn;
    });
    t += W.n.indexOf("Arco") === 0 ? "🔸 Freccia elementale: <b>3 token</b> (nessuno se il bersaglio è a meno di 5 quadretti)\n" : "🔸 Proiettile elementale: <b>1 token</b> per raffica\n";
    if(W.colpi > 1) t += "<i>Se qualche colpo è andato a vuoto, togli i suoi danni (/sub).</i>\n";
    const P = percentuali(S);
    const DPs = dopo(S, []);
    const tot = somma ? perEccesso(somma * (1 + P.tot / 100)) + DPs.somma : 0;
    if(somma && (P.tot || DPs.txt)) t += "➕ " + [P.tot ? "+" + P.tot + "%" : "", DPs.txt].filter(Boolean).join(", ") + "\n";
    t += "= <b>" + tot + " danni</b>";
    return t;
  }
  const A = ARMI[D.arma];
  t += h(D.arma) + " liv. " + D.lvl + "\n";
  if(S.secondo) t += "⚔ <b>Secondo colpo</b> (a segno in automatico)\n";
  const critico = S.crit || S.L.some((x) => x === A.f);
  const dadi = critico ? S.L.length * A.f : S.L.reduce((a, x) => a + x, 0);
  const base = dadi + E.bFOR;
  const P = percentuali(S), tot = perEccesso(base * (1 + P.tot / 100)), DP = dopo(S, []);
  t += "💥 " + S.L.length + "D" + A.f + " [" + S.L.join(", ") + "]" + (critico ? " → <b>CRITICO</b> " + dadi : " = " + dadi) + " · FOR " + segno(E.bFOR) + " = " + base + "\n";
  if(P.tot) t += "✖ " + P.L.join(", ") + " = +" + P.tot + "% → " + tot + "\n";
  if(DP.txt) t += "➕ " + DP.txt + "\n";
  t += "= <b>" + (tot + DP.somma) + " danni</b>";
  return t;
}
function tastieraAtt(S, chiave){
  const b = (testo, a) => ({ text: testo, callback_data: "c:" + chiave + ":" + a });
  const v = (on) => on ? "✅ " : "";
  const R = [];
  if(S.mod === "quad"){
    R.push([1, 2, 3, 4, 5, 6].map((n) => b(String(n), "qa-" + n)));
    R.push([b("✖ Chiudi", "chiudi")]);
    return { inline_keyboard: R };
  }
  if(S.mod === "menu"){
    (ABIL[S.d.arma] || []).forEach((x) => R.push([b("✨ " + x.n, "ab-" + x.id)]));
    R.push([b("✖ Chiudi", "chiudi")]);
    return { inline_keyboard: R };
  }
  const AB = abilDi(S);
  if(S.mod === "b" && AB && AB.nodmg){ R.push([b("✖ Chiudi", "chiudi")]); return { inline_keyboard: R }; }
  if(S.mod === "b"){
    if(!AB) R.push([b(v(S.tipo === "mir") + "Mirato", "t-mir"), b(v(S.tipo === "lac") + "Lacerante", "t-lac"), b(v(S.tipo === "sto") + "Stordente", "t-sto")]);
    if(S.tipo === "sto") R.push([b(v(S.testa) + "Sulla testa (stordimento +50%)", "testa")]);
    R.push([b(v(S.el === 1) + "Opposto +25%", "el"), b(v(S.el !== 1 && S.el !== -1) + "Neutro ±0%", "neu"), b(v(S.el === -1) + "Stesso −25%", "els")]);
    if(AB && AB.quad) R.push([1, 2, 3, 4, 5, 6].map((n) => b(v((S.quad == null ? 6 : S.quad) === n) + n, "q-" + n)));
    if((S.st || []).indexOf("frenesia") < 0) R.push([b(v(S.fre) + "💢 Frenesia (modificatore FOR +8, niente celle)", "fre")]);
    const cond = eff(S).fre ? [] : S.d.celle.map((c, j) => ({ c: c, j: j })).filter((x) => !x.c.tipo);
    for(let j = 0; j < cond.length; j += 2) R.push(cond.slice(j, j + 2).map((x) => b(v(S.cel.indexOf(x.j) >= 0) + x.c.n + " +" + x.c.p + "%", "cel-" + x.j)));
  } else if(S.mod === "p"){
    R.push([b(v(S.arma !== "supp") + "Arma principale", "princ"), b(v(S.arma === "supp") + S.sup.n.split(" ")[0], "supp")]);
  }
  if(!(AB && AB.solo)) R.push([b(v(S.crit) + "💥 CRITICO", "crit")]);
  if(puoSecondo(S)) R.push([b("⚔ Tira il secondo colpo", "secondo")]);
  R.push([b("🎲 Ritira (questo colpo)", "ritira"), b("✖ Chiudi", "chiudi")]);
  return { inline_keyboard: R };
}
/* armi bilanciate e leggere: se il primo colpo va a segno, il secondo è automatico (niente nuovo tiro per colpire) */
function puoSecondo(S){
  if(S.secondo || S.fatto2 || abilDi(S) || (S.mod === "p" && S.arma === "supp")) return false;
  const A = ARMI[S.d.arma]; return !!A && (A.cat === "Bilanciata" || A.cat === "Leggera");
}
function nuoviDadi(S){
  if(S.mod === "b" || S.arma !== "supp"){ S.L = lancia(S.d.n, ARMI[S.d.arma].f); }
  if(S.mod === "p"){ S.colpi = []; for(let j = 0; j < S.sup.colpi; j++) S.colpi.push(S.sup.dadi === 2 ? { dado: d(S.sup.f), dado2: d(S.sup.f) } : { dado: d(S.sup.f) }); if(!S.L) S.L = lancia(S.d.n, ARMI[S.d.arma].f); }
}
function testoSolo(S){
  const D = S.d, A = ARMI[D.arma];
  const critico = S.crit || S.L.some((x) => x === A.f);
  const dadi = critico ? S.L.length * A.f : S.L.reduce((a, x) => a + x, 0);
  let t = "🎲 <b>" + h(S.nome) + "</b> · " + h(D.arma) + " liv. " + D.lvl + " · <i>solo l'arma, senza modificatori</i>\n";
  if(S.secondo) t += "⚔ <b>Secondo colpo</b> (a segno in automatico)\n";
  t += "💥 " + S.L.length + "D" + A.f + " [" + S.L.join(", ") + "]" + (critico ? " → <b>CRITICO</b>" : "") + " = <b>" + dadi + " danni</b>";
  return t + fuori(S, dadi);
}
function testoAtt(S){ const t = S.mod === "s" ? testoSolo(S) : S.mod === "b" ? testoAtb(S) : testoAtp(S); return S.crit ? t + "\n⚠ <b>Critico col pulsante</b>" : t; }
async function attacco(env, m, mod, arg){
  const io = await kvGet(env, "chi:" + m.from.id);
  if(!io) return rispondi(env, m, "Prima dimmi chi sei: scrivi /sono e il nome del tuo personaggio (" + PG.map((p) => p.n).join(", ") + ").");
  let sc;
  try { sc = await scheda(env, io); } catch(e){ return rispondi(env, m, "Non riesco a leggere la scheda di " + h(nomePg(io)) + " in questo momento. Riprova tra poco."); }
  const D = datiColpo(sc);
  if(!D.arma) return rispondi(env, m, "Nella scheda di " + h(nomePg(io)) + " non è scelta la categoria dell'arma principale. Sceglila nell'Area dello Slayer e riprova.");
  const st = await statiAttuali(env, io, sc);
  const S = { k: io, st: st, ext: 0, u: m.from.id, nome: nomePg(io), mod: mod, d: D, tipo: ARMI[D.arma].tipi[0], testa: false, pot: false, el: 0, cel: [], flat: 0, pct: 0, arma: "princ", sup: supporto(sc, D.lvl) };
  opzioni(S, arg);
  const chiave = Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
  if(mod === "menu"){
    const r0 = await rispondi(env, m, "✨ <b>Abilità di " + h(S.nome) + "</b> · " + h(D.arma) + "\nOgni abilità costa 3 cariche. Tocca quella che usi:", { reply_markup: tastieraAtt(S, chiave) });
    S.chat = m.chat.id; S.msg = r0 && r0.result ? r0.result.message_id : null;
    await kvPut(env, "att:" + chiave, S, 60 * 60 * 12);
    return;
  }
  nuoviDadi(S);
  const r = await rispondi(env, m, testoAtt(S), { reply_markup: tastieraAtt(S, chiave) });
  S.chat = m.chat.id; S.msg = r && r.result ? r.result.message_id : null;
  await kvPut(env, "att:" + chiave, S, 60 * 60 * 12);
  await kvPut(env, "ult:" + m.from.id, chiave, 60 * 60 * 12);
  await ricorda(env, m.from.id, { k: "att", chiave: chiave });
  await contaTiro(env, m);
}
async function aggiungiUltimo(env, m, arg){
  const U = await kvGet(env, "ultimo:" + m.from.id);
  const parti = String(arg || "").toLowerCase().split(/\s+/).filter(Boolean);
  if(U && U.k !== "att"){
    if(!parti.length) return rispondi(env, m, "Scrivi cosa aggiungere: /add +2, /add 25%, /sub 1, oppure /add azzera.");
    let ok = false, nopct = false;
    parti.forEach((w) => {
      if(/^azzer|^reset/.test(w)){ U.ext = 0; if(U.k === "tiro") U.pct = U.pct0; ok = true; return; }
      let mm = /^([+-]?\d+(?:[.,]\d+)?)%$/.exec(w);
      if(mm){ if(U.k === "tiro"){ U.pct += parseFloat(mm[1].replace(",", ".")); ok = true; } else nopct = true; return; }
      mm = /^([+-]?\d+)$/.exec(w); if(mm){ U.ext += parseInt(mm[1], 10); ok = true; }
    });
    if(!ok) return rispondi(env, m, nopct ? "Al D20 si aggiungono solo numeri, non percentuali: per esempio /add +2." : "Non ho capito cosa aggiungere. Esempi: /add +2 · /add 25% · /add azzera");
    await ricorda(env, m.from.id, U);
    if(U.k === "d20"){
      const tot = U.tot + U.ext;
      return rispondi(env, m, "🔁 <b>" + chi(m.from) + "</b> · stesso D20 [" + U.nat + "]" + (U.b ? " " + segno(U.b) : "") + " = " + U.tot + (U.ext ? " · aggiunto " + segno(U.ext) : "") + " → <b>" + tot + "</b>");
    }
    const conPct = Math.ceil(U.base * (1 + U.pct / 100) - 1e-9), tot = conPct + U.ext;
    return rispondi(env, m, "🔁 <b>" + chi(m.from) + "</b> · stesso tiro <code>" + h(U.espr) + "</code>\n" + numBello(U.base) + (U.pct ? " " + (U.pct >= 0 ? "+" : "") + numBello(U.pct) + "% = " + conPct : "") + (U.ext ? " · aggiunto " + segno(U.ext) : "") + " → <b>" + tot + "</b>");
  }
  const chiave = U && U.k === "att" ? U.chiave : await kvGet(env, "ult:" + m.from.id);
  const S = chiave ? await kvGet(env, "att:" + chiave) : null;
  if(!S) return rispondi(env, m, "Non trovo un tuo tiro recente: prima tira (per esempio /d20 +3, /3d6+2 o /attbeh).");
  if(!parti.length) return rispondi(env, m, "Scrivi cosa aggiungere: /add +2, /add +50%, /add -1, oppure /add azzera.");
  let ok = false; parti.forEach((w) => { if(aggiungi(S, w, true)) ok = true; });
  if(!ok) return rispondi(env, m, "Non ho capito cosa aggiungere. Esempi: /add +2 · /add +50% · /add azzera");
  await kvPut(env, "att:" + chiave, S, 60 * 60 * 12);
  if(S.msg) await tg(env, "editMessageText", { chat_id: S.chat, message_id: S.msg, text: testoAtt(S), parse_mode: "HTML", reply_markup: tastieraAtt(S, chiave) });
  return rispondi(env, m, "🔁 <b>Ricalcolato con gli stessi dadi</b>\n" + testoAtt(S));
}
/* il Master (KV «master» = id Telegram, oppure la variabile MASTER_ID) può toccare i pulsanti di tutti */
async function eMaster(env, uid){
  if(env.MASTER_ID && String(env.MASTER_ID) === String(uid)) return true;
  const m = await kvGet(env, "master"); return m != null && String(m) === String(uid);
}
async function premuto(env, q){
  const mm = /^c:([a-z0-9]+):(.+)$/.exec(q.data || "");
  if(!mm) return tg(env, "answerCallbackQuery", { callback_query_id: q.id });
  const chiave = mm[1], a = mm[2], k = "att:" + chiave;
  const S = await kvGet(env, k);
  if(!S) return tg(env, "answerCallbackQuery", { callback_query_id: q.id, text: "Questo attacco è scaduto: tira di nuovo con /attbeh o /attply.", show_alert: true });
  if(q.from.id !== S.u && !(await eMaster(env, q.from.id))) return tg(env, "answerCallbackQuery", { callback_query_id: q.id, text: "Questo è l'attacco di " + S.nome + "." });
  const msg = q.message;
  if(a === "chiudi"){
    await tg(env, "editMessageReplyMarkup", { chat_id: msg.chat.id, message_id: msg.message_id, reply_markup: { inline_keyboard: [] } });
    return tg(env, "answerCallbackQuery", { callback_query_id: q.id });
  }
  if(a === "ab-carica" && S.mod === "menu"){
    /* Carica Rivalsa: prima chiede di quanti quadretti ti sei spostato */
    S.mod = "quad"; S.abil = "carica";
    await kvPut(env, k, S, 60 * 60 * 12);
    await tg(env, "editMessageText", { chat_id: msg.chat.id, message_id: msg.message_id, text: "✨ <b>Carica Rivalsa</b> · " + h(S.nome) + "\nDi quanti quadretti ti sei spostato prima di colpire?", parse_mode: "HTML", reply_markup: tastieraAtt(S, chiave) });
    return tg(env, "answerCallbackQuery", { callback_query_id: q.id });
  }
  if(a.indexOf("ab-") === 0 || a.indexOf("qa-") === 0){
    if(a.indexOf("qa-") === 0) S.quad = parseInt(a.slice(3), 10); else S.abil = a.slice(3);
    S.mod = "b"; const AB = abilDi(S); if(AB.tipo) S.tipo = AB.tipo; S.pot = !!AB.pot;
    nuoviDadi(S);
    await contaTiro(env, { chat: msg.chat, from: q.from });
  }
  else if(a === "crit") S.crit = !S.crit;
  else if(a === "secondo"){
    if(!puoSecondo(S)) return tg(env, "answerCallbackQuery", { callback_query_id: q.id, text: "Il secondo colpo è già stato tirato." });
    S.fatto2 = true;
    await kvPut(env, k, S, 60 * 60 * 12);
    await tg(env, "editMessageReplyMarkup", { chat_id: msg.chat.id, message_id: msg.message_id, reply_markup: tastieraAtt(S, chiave) });
    const S2 = JSON.parse(JSON.stringify(S));
    S2.secondo = true; S2.fatto2 = false; S2.crit = false; S2.ext = 0;
    nuoviDadi(S2);
    const ch2 = Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
    const r2 = await tg(env, "sendMessage", { chat_id: msg.chat.id, text: testoAtt(S2), parse_mode: "HTML", reply_markup: tastieraAtt(S2, ch2) });
    S2.chat = msg.chat.id; S2.msg = r2 && r2.result ? r2.result.message_id : null;
    await kvPut(env, "att:" + ch2, S2, 60 * 60 * 12);
    await kvPut(env, "ult:" + S.u, ch2, 60 * 60 * 12);
    await ricorda(env, S.u, { k: "att", chiave: ch2 });
    await contaTiro(env, { chat: msg.chat, from: q.from });
    return tg(env, "answerCallbackQuery", { callback_query_id: q.id, text: "Secondo colpo tirato!" });
  }
  else if(a.indexOf("q-") === 0) S.quad = parseInt(a.slice(2), 10);
  else if(a === "ritira"){ nuoviDadi(S); S.ext = 0; await contaTiro(env, { chat: msg.chat, from: q.from }); }
  else if(a.indexOf("t-") === 0){ S.tipo = a.slice(2); if(S.tipo !== "sto") S.testa = false; }
  else if(a === "testa") S.testa = !S.testa;
  else if(a === "pot") S.pot = !S.pot;
  else if(a === "el") S.el = 1;
  else if(a === "els") S.el = -1;
  else if(a === "neu") S.el = 0;
  else if(a === "fre") S.fre = !S.fre;
  else if(a === "princ" || a === "supp") S.arma = a;
  else if(a.indexOf("cel-") === 0){ const j = parseInt(a.slice(4), 10), p = S.cel.indexOf(j); if(p >= 0) S.cel.splice(p, 1); else S.cel.push(j); }
  await kvPut(env, k, S, 60 * 60 * 12);
  await kvPut(env, "ult:" + S.u, chiave, 60 * 60 * 12);
  if(a.indexOf("ab-") === 0 || a.indexOf("qa-") === 0 || a === "ritira") await ricorda(env, S.u, { k: "att", chiave: chiave });
  await tg(env, "editMessageText", { chat_id: msg.chat.id, message_id: msg.message_id, text: testoAtt(S), parse_mode: "HTML", reply_markup: tastieraAtt(S, chiave) });
  return tg(env, "answerCallbackQuery", { callback_query_id: q.id, text: a === "ritira" ? "Ritirato!" : a === "crit" ? (S.crit ? "Critico: dadi al massimo" : "Critico tolto") : (a.indexOf("ab-") === 0 || a.indexOf("qa-") === 0) ? "Tirato!" : "Ricalcolato con gli stessi dadi" });
}

/* ================= /d20 con vantaggio e svantaggio ================= */
async function d20(env, m, arg){
  const b = /^[+-]\s*\d+$/.test(arg || "") ? parseInt(arg.replace(/\s/g, ""), 10) : 0;
  const R = tiraD20n(chi(m.from), b, "n");
  await contaTiro(env, m);
  await ricorda(env, m.from.id, { k: "d20", tot: R.tot, nat: R.nat, b: b, modo: "n", ext: 0 });
  return rispondi(env, m, R.t, { reply_markup: tastieraD20(b) });
}
function tastieraD20(b){
  return { inline_keyboard: [[{ text: "⬆ Vantaggio", callback_data: "v:" + b + ":a" }, { text: "⬇ Svantaggio", callback_data: "v:" + b + ":s" }, { text: "🎲 Normale", callback_data: "v:" + b + ":n" }]] };
}
function tiraD20(nome, b, modo){ return tiraD20n(nome, b, modo).t; }
function tiraD20n(nome, b, modo){
  const x = d(20), y = d(20);
  let t = "🎲 " + nome + " · D20" + (b ? " " + segno(b) : "") + (modo === "a" ? " con vantaggio" : modo === "s" ? " con svantaggio" : "") + "\n";
  let r;
  if(modo === "n"){ r = x; t += "[" + x + "]"; }
  else { const tieni = modo === "a" ? Math.max(x, y) : Math.min(x, y), via = tieni === x ? y : x; r = tieni; t += "[" + tieni + ", <s>" + via + "</s>]"; }
  const tot = r + b;
  t += (b ? " " + segno(b) : "") + " = <b>" + tot + "</b>";
  if(r === 20) t += "\n✨ <b>20 naturale!</b>"; else if(r === 1) t += "\n💀 <b>1 naturale</b>";
  return { t: t, tot: tot, nat: r, b: b, modo: modo };
}
/* ultimo tiro di ogni persona (per /add e /sub): attacco, tiro libero o D20 */
async function ricorda(env, uid, o){ await kvPut(env, "ultimo:" + uid, o, 60 * 60 * 12); }
async function premutoD20(env, q){
  const mm = /^v:(-?\d+):([asn])$/.exec(q.data || ""); if(!mm) return;
  const R = tiraD20n(chi(q.from), parseInt(mm[1], 10), mm[2]), t = R.t;
  await ricorda(env, q.from.id, { k: "d20", tot: R.tot, nat: R.nat, b: R.b, modo: R.modo, ext: 0 });
  await tg(env, "sendMessage", { chat_id: q.message.chat.id, text: t, parse_mode: "HTML", reply_to_message_id: q.message.message_id, allow_sending_without_reply: true, reply_markup: tastieraD20(parseInt(mm[1], 10)) });
  await contaTiro(env, { chat: q.message.chat, from: q.from });
  return tg(env, "answerCallbackQuery", { callback_query_id: q.id });
}

/* ================= Stiva, sessione in corso e cassa ================= */
const COMANDI = [
  ["attacco", "Danni secondo il combattimento scelto dal Master (Behemoth o NPC)"],
  ["attbeh", "Danni contro un Behemoth: /attbeh sto testa"],
  ["attply", "Contro umani o player: 1D20+DES per colpire (CD 13), danni + FOR, niente celle (/attply supporto)"],
  ["attsup", "Danni con pistola o arco contro un umano o un player"],
  ["attfre", "Attacco contro un Behemoth in Frenesia (modificatore FOR +8, niente celle)"],
  ["att", "Attacco con la sola arma: dadi puri, senza modificatori"],
  ["abb", "Le abilità della tua arma: tocca quella che usi"],
  ["sub", "Toglie dal tuo ultimo tiro: /sub 25% o /sub 2"],
  ["add", "Aggiunge al tuo ultimo tiro (tonici, bonus): /add +4"],
  ["d20", "Tira un D20, anche con vantaggio o svantaggio: /d20 +5"],
  ["tira", "Tira e somma: /tira 3d8+4 +50% +50%"],
  ["sono", "Dimmi chi sei: /sono Athena"],
  ["parti", "Tutte le parti di mostro nella stiva"],
  ["guadagni", "Monete guadagnate e spese nella sessione in corso"],
  ["monete", "La cassa del gruppo, per tipo e in totale"],
  ["riepilogo", "Cosa è entrato nella stiva nella sessione in corso"],
  ["keyboard", "Tastiera con i dadi"],
  ["stats", "Quanti tiri oggi e negli ultimi 7 giorni"],
  ["siti", "I link: sito, scheda, Manuale, traduttore, tavolo Owlbear"],
  ["help", "I comandi che potete usare"]
];
function aiuto(){
  return "🧭 <b>Comandi del bot della Careless</b>\n" + COMANDI.map((c) => "/" + c[0] + " · " + h(c[1])).join("\n") +
    "\n\n🎲 <b>Dadi</b>: scrivete il tiro dopo la barra\n/d20 · /3d4 · /d6+5 · /4d6h3 (i 3 più alti) · /4d6l2 (i 2 più bassi)\n/2d20h1+5 · /6x4d6h3 (6 volte) · /(7x4d6h3)h6 · /2xd20+5 · /d20+5x3l1\n/d6+2d8*3d12/(6+4d20l2) · si possono usare + - * / e le parentesi\n/keyboard o /k · /custom /2d6 /2d6+1 (o /c) · /hide o /h\n\n" +
    "⚔ <b>Attacchi</b>: il bot legge la tua scheda e tira solo i danni: il tiro per colpire lo fai tu col D20, poi chiedi i danni al bot. 💥 CRITICO mette i dadi al massimo. ⚔ Tira il secondo colpo (armi bilanciate e leggere): il secondo attacco va a segno da solo, tira solo i danni. 🎲 Ritira rifà lo stesso colpo. Il bot dice quante cariche dà il colpo: segnatele sulla scheda.\n/attbeh · contro un Behemoth. Puoi aggiungere parole: mir, lac, sto, testa (solo stordente), el (elemento opposto +25%), stesso (stesso elemento −25%); di base è Neutro ±0%, stordito, furioso, aether (accendono le celle giuste), +2, +50%\n/attply · contro un umano o un player: niente celle, niente cariche, DES senza il modificatore dell'arma. /attply supporto per pistola o arco\n/attfre · come /attbeh, ma in Frenesia (modificatore FOR +8, celle spente)\n/abb · le abilità della tua arma: tocca quella che usi e il bot tira (ognuna costa 3 cariche)\n/att · solo l'arma: dadi puri, senza bonus né celle\n/add +2 · /add 25% → aggiunge al TUO ultimo tiro (attacco, /d20 o tiro libero), con gli stessi dadi (anche i tonici: /add +4) · /sub 25% o /sub 2 → toglie · /add azzera toglie tutti i bonus\nCome conta: dadi + la tua caratteristica → poi le percentuali → poi tutti gli altri numeri (il +6 dell'ascia, la rincorsa…). L'elemento è una percentuale: opposto +25%, stesso −25%. Esempio: /attbeh +6\n\n" +
    "➗ <b>Percentuali</b>: /tira 3d8+4 +50% +50% → prima i dadi e i bonus, poi le percentuali sommate, arrotondando per eccesso.";
}
/* nomi degli oggetti della stiva (come js/stiva.js) */
const NOMI_STV = { salute: "Tonico di Salute", resistenza: "Tonico di Resistenza", stamina: "Tonico di Stamina", assalto: "Tonico d'Assalto",
  aether: "Tonico d'Aether", frenesia: "Tonico di Frenesia", antidoto: "Antidoto", rubavita: "Tonico Rubavita",
  ripulente: "Pilone Ripulente", inamovibile: "Pilone Inamovibile", ispirazione: "Pilone d'Ispirazione", accogliente: "Pilone Accogliente" };
function nomeStv(id){ if(NOMI_STV[id]) return NOMI_STV[id]; const m = /^n-(.+)$/.exec(id); return m ? "Nucleo " + m[1].charAt(0).toUpperCase() + m[1].slice(1) : id; }
function fmtN(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
function nomeParte(b, m, r){ return m + (b ? " di " + b : "") + (r && r !== "Comune" ? " (" + r + ")" : ""); }
/* /parti: tutte le parti di mostro che ci sono adesso nella stiva (gruppo/stiva.json › parti) */
async function partiStiva(env){
  const st = await ghRaw(env, OWNER + "/gruppo", "stiva.json");
  const L = ((st && st.parti) || []).filter((p) => p && p.m && parseInt(p.q, 10) > 0);
  if(!L.length) return "🦴 Nella stiva non ci sono parti di mostro.";
  const per = {}; L.forEach((p) => { const b = p.b || "Altro"; (per[b] = per[b] || []).push(p); });
  const tot = L.reduce((a, p) => a + parseInt(p.q, 10), 0);
  return "🦴 <b>Parti di mostro nella stiva</b> · " + tot + " in tutto\n" + Object.keys(per).sort((a, b) => a.localeCompare(b, "it")).map((b) =>
    "\n<b>" + h(b) + "</b>\n" + per[b].map((p) => "• " + h(p.m) + (p.r && p.r !== "Comune" ? " <i>(" + h(p.r) + ")</i>" : "") + " ×" + p.q).join("\n")).join("\n");
}
/* la sessione in corso: gruppo/sessioni.json › corrente.foto (la foto fatta dal sito a «Inizia sessione») */
async function inCorso(env){
  const doc = await ghRaw(env, OWNER + "/gruppo", "sessioni.json");
  const c = doc && doc.corrente;
  return c && c.foto ? c : null;
}
const NO_SESS = "Non c'è una sessione in corso: il conto parte quando il Master preme «Inizia sessione» sul sito.";
/* /guadagni: monete guadagnate e spese da inizio sessione, per tipo */
async function guadagni(env){
  const c = await inCorso(env); if(!c) return "🪙 " + NO_SESS;
  const g = await ghRaw(env, OWNER + "/gruppo", "stato.json");
  const ora = {}; (((g && g.cassa) || {}).val || []).forEach((v) => { if(v && v.n) ora[v.n] = (ora[v.n] || 0) + (parseInt(v.q, 10) || 0); });
  const pr = c.foto.cassa || {};
  const R = []; let tot = 0;
  Object.keys(Object.assign({}, pr, ora)).forEach((n) => { const d = (ora[n] || 0) - (parseInt(pr[n], 10) || 0); if(!d) return; tot += d; R.push((d > 0 ? "➕ Guadagnate " : "➖ Spese ") + "<b>" + fmtN(Math.abs(d)) + "</b> " + h(n)); });
  const testa = "🪙 <b>Monete della sessione " + (parseInt(c.n, 10) || "") + "</b>\n";
  if(!R.length) return testa + "Ancora nessun movimento nella cassa.";
  return testa + R.join("\n") + (R.length > 1 ? "\n──────────\nIn tutto: <b>" + (tot >= 0 ? "+" : "−") + fmtN(Math.abs(tot)) + "</b>" : "");
}
/* /riepilogo: cosa è entrato (e uscito) dalla stiva da inizio sessione: tonici, piloni, nuclei, parti, viveri */
async function riepilogoStiva(env){
  const c = await inCorso(env); if(!c) return "📦 " + NO_SESS;
  const st = await ghRaw(env, OWNER + "/gruppo", "stiva.json"), f = c.foto;
  const piu = [], meno = [];
  const str = (st && st.str) || {}, a = f.str || {};
  Object.keys(Object.assign({}, a, str)).forEach((k) => { const d = (parseInt(str[k], 10) || 0) - (parseInt(a[k], 10) || 0); if(d) (d > 0 ? piu : meno).push(h(nomeStv(k)) + " ×" + Math.abs(d)); });
  const pa = f.parti || {}, pb = {};
  ((st && st.parti) || []).forEach((p) => { if(!p || !p.m) return; const k = [p.b || "", p.m, p.r || "Comune"].join("|"); pb[k] = (pb[k] || 0) + (parseInt(p.q, 10) || 0); });
  Object.keys(Object.assign({}, pa, pb)).forEach((k) => { const d = (pb[k] || 0) - (parseInt(pa[k], 10) || 0); if(!d) return; const x = k.split("|"); (d > 0 ? piu : meno).push("🦴 " + h(nomeParte(x[0], x[1], x[2])) + " ×" + Math.abs(d)); });
  const dd = (parseInt(st && st.disp, 10) || 0) - (parseInt(f.disp, 10) || 0);
  if(dd) (dd > 0 ? piu : meno).push("Viveri: " + Math.abs(dd) + (Math.abs(dd) === 1 ? " giorno" : " giorni"));
  let t = "📦 <b>Stiva · sessione " + (parseInt(c.n, 10) || "") + "</b>\n";
  if(!piu.length && !meno.length) return t + "Dall'inizio della sessione nella stiva non è entrato né uscito niente.";
  if(piu.length) t += "\n<b>Ottenuto</b>\n" + piu.map((x) => "• " + x).join("\n") + "\n";
  if(meno.length) t += "\n<b>Uscito dalla stiva</b> <i>(usato, venduto o preso negli zaini)</i>\n" + meno.map((x) => "• " + x).join("\n");
  return t.trim();
}
/* cassa del gruppo: gruppo/stato.json › cassa = { val: [{ n, q }], mov: [...] } (la stessa del sito) */
async function cassa(env){
  const g = await ghRaw(env, OWNER + "/gruppo", "stato.json");
  const c = g && g.cassa, L = (c && c.val) || [];
  if(!L.length) return "💰 La cassa del gruppo è vuota.";
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const tot = L.reduce((a, v) => a + (parseInt(v.q, 10) || 0), 0);
  return "💰 <b>Cassa del gruppo</b>\n" + L.map((v) => "• " + h(v.n) + ": <b>" + fmt(v.q || 0) + "</b>").join("\n") + "\n──────────\nTotale: <b>" + fmt(tot) + "</b> monete";
}
function nn(s){ return String(s || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(); }
function distanza(a, b){
  if(Math.abs(a.length - b.length) > 3) return 9;
  let r = []; for(let j = 0; j <= b.length; j++) r[j] = j;
  for(let i = 1; i <= a.length; i++){ let pr = r[0]; r[0] = i;
    for(let k = 1; k <= b.length; k++){ const tmp = r[k]; r[k] = Math.min(r[k] + 1, r[k - 1] + 1, pr + (a[i - 1] === b[k - 1] ? 0 : 1)); pr = tmp; } }
  return r[b.length];
}
/* ================= Tastiere dei dadi (come il vecchio bot) ================= */
function tastieraDadi(L){
  const righe = []; for(let j = 0; j < L.length; j += 4) righe.push(L.slice(j, j + 4).map((x) => ({ text: x })));
  return { keyboard: righe, resize_keyboard: true, selective: true };
}

/* ================= Smistamento dei messaggi ================= */
async function messaggio(env, m){
  if(!m.text) return;
  const t = m.text.trim();
  if(t[0] !== "/") return;
  const mm = /^\/([^\s@]+)(?:@(\w+))?(?:\s+([\s\S]*))?$/.exec(t); if(!mm) return;
  if(mm[2] && env.BOT_NAME && mm[2].toLowerCase() !== env.BOT_NAME.toLowerCase()) return;   /* comando per un altro bot */
  const cmd = mm[1].toLowerCase(), arg = (mm[3] || "").trim();
  /* si ricorda il gruppo della campagna: lì manda i tiri fatti dal sito */
  if(m.chat && (m.chat.type === "group" || m.chat.type === "supergroup")){ try { if(String(await kvGet(env, "gruppo")) !== String(m.chat.id)) await kvPut(env, "gruppo", m.chat.id); } catch(e){} }
  try {
    if(cmd === "start" || cmd === "help" || cmd === "aiuto") return rispondi(env, m, aiuto());
    if(cmd === "siti" || cmd === "link") return rispondi(env, m, "🔗 <b>I siti della Careless</b>\n" +
      "🌍 Sito della campagna: https://zzago-dm.github.io/careless-journey/\n" +
      "📜 Scheda completa: https://zzago-dm.github.io/tcj-schede/\n" +
      "📖 Manuale dello Slayer: https://zzago-dm.github.io/Manuale-Cacciatore/Manuale_dello_slayer.pdf\n" +
      "🗝 Traduttore delle lingue: https://zzago-dm.github.io/tcj-traduttore/\n" +
      "⚡ Bestiario: https://zzago-dm.github.io/bestiario/\n" +
      "🗺 Mappa 3D: https://zzago-dm.github.io/mappa_espansa/\n" +
      "⚔ Tavolo su Owlbear Rodeo: https://www.owlbear.rodeo/room/jrCXLMk2u9Yz/The%20Faint%20Maker", { disable_web_page_preview: true });
    if(cmd === "sono" && /^(il\s+)?master$/i.test(arg)){
      const ora = await kvGet(env, "master");
      if(ora != null && String(ora) !== String(m.from.id) && !(env.MASTER_ID && String(env.MASTER_ID) === String(m.from.id)))
        return rispondi(env, m, "Il Master è già stato scelto: solo lui può cambiarlo.");
      await kvPut(env, "master", m.from.id);
      return rispondi(env, m, "👑 Fatto: per me ora sei <b>il Master</b>. Puoi toccare i pulsanti degli attacchi di tutti i player.");
    }
    if(cmd === "sono"){
      const q = nn(arg), p = PG.find((x) => nn(x.n) === q || x.k === q.replace(/\s/g, "") || nn(x.n).split(" ")[0] === q);
      if(!p) return rispondi(env, m, "Scrivi /sono e il nome del tuo personaggio: " + PG.map((x) => x.n).join(", ") + ".");
      await kvPut(env, "chi:" + m.from.id, p.k);
      return rispondi(env, m, "Fatto: per me ora sei <b>" + h(p.n) + "</b>. Ora puoi attaccare con /attbeh (contro un Behemoth) o /attply (contro un umano).");
    }
    if(cmd === "attacco" || cmd === "atk"){ let l = ""; try { const g = await ghRaw(env, OWNER + "/gruppo", "stato.json"); l = (g && g.lotta) || ""; } catch(e){} return attacco(env, m, l === "npc" ? "p" : "b", arg); }
    if(cmd === "attbeh" || cmd === "attb" || cmd === "atb" || cmd === "colpo") return attacco(env, m, "b", arg);
    if(cmd === "attply" || cmd === "attp" || cmd === "atp") return attacco(env, m, "p", arg);
    if(cmd === "attfre") return attacco(env, m, "b", "fre " + arg);
    if(cmd === "attsup") return attacco(env, m, "p", "supp " + arg);
    if(cmd === "att") return attacco(env, m, "s", arg);
    if(cmd === "abb" || cmd === "attabb") return attacco(env, m, "menu", arg);
    if(cmd === "add") return aggiungiUltimo(env, m, arg);
    if(cmd === "sub") return aggiungiUltimo(env, m, String(arg || "").split(/\s+/).filter(Boolean).map((w) => /^azzer|^reset/.test(w) ? w : "-" + w.replace(/^[+-]/, "")).join(" "));
    if(cmd === "d20" && (!arg || /^[+-]\s*\d+$/.test(arg))) return d20(env, m, arg);
    if(cmd === "tira" || cmd === "r" || cmd === "roll"){ const r = tiraTesto(arg, chi(m.from)); await contaTiro(env, m); await ricorda(env, m.from.id, { k: "tiro", base: r.base, pct: r.pct, pct0: r.pct, espr: r.espr, ext: 0 }); return rispondi(env, m, r.testo); }
    if(cmd === "parti") return rispondi(env, m, await partiStiva(env));
    if(cmd === "guadagni") return rispondi(env, m, await guadagni(env));
    if(cmd === "riepilogo") return rispondi(env, m, await riepilogoStiva(env));
    if(cmd === "monete") return rispondi(env, m, await cassa(env));
    if(cmd === "stats") return rispondi(env, m, await statistiche(env, m));
    if(cmd === "keyboard" || cmd === "k") return rispondi(env, m, "🎲 Tastiera dei dadi", { reply_markup: tastieraDadi(["/d3", "/d4", "/d6", "/d8", "/d10", "/d12", "/d20", "/d100"]) });
    if(cmd === "custom" || cmd === "c"){
      const L = arg.split(/\s+/).filter(Boolean).map((x) => x[0] === "/" ? x : "/" + x);
      if(!L.length) return rispondi(env, m, "Scrivi i tiri da mettere sulla tastiera: /custom /2d6 /2d6+1 /2d6+2");
      return rispondi(env, m, "🎲 Tastiera personalizzata", { reply_markup: tastieraDadi(L.slice(0, 24)) });
    }
    if(cmd === "hide" || cmd === "h") return rispondi(env, m, "Tastiera nascosta.", { reply_markup: { remove_keyboard: true, selective: true } });
    /* altrimenti è un tiro: /3d6+2, /2xd20+5, /(7x4d6h3)h6 … (tutto quello che c'è dopo la barra) */
    const espr = t.slice(1).replace(/@\w+/, "");
    if(/^[\d(]|^d\d/i.test(espr)){ const r = tiraTesto(espr, chi(m.from)); await contaTiro(env, m); await ricorda(env, m.from.id, { k: "tiro", base: r.base, pct: r.pct, pct0: r.pct, espr: r.espr, ext: 0 }); return rispondi(env, m, r.testo); }
  } catch(e){
    return rispondi(env, m, "⚠ " + h(e.message || "Qualcosa è andato storto."));
  }
}

/* ================= tiri fatti dal sito → gruppo Telegram =================
   Il sito non manda testo: dice solo «guarda». Il bot rilegge stato.json (gruppo privato) e manda i tiri che non ha ancora mandato. */
function testoTiro(p, x){
  const crit = x.c === "su" ? " · ✨ 20 naturale" : x.c === "giu" ? " · 💀 1 naturale" : "";
  let t = "🎲 <b>" + h(p.n) + "</b> · " + h(x.n) + "\n";
  if(x.x) t += h(x.x) + "\n";
  return t + "= <b>" + h(x.r) + "</b>" + (x.f ? " <i>(" + h(x.f) + ")</i>" : "") + crit;
}
async function statoFresco(env, attesi){
  /* GitHub a volte risponde per qualche secondo con la copia di prima: riprovo finché vedo i tiri annunciati dal sito */
  let g = null;
  for(let i = 0; i < 6; i++){
    g = await ghRaw(env, OWNER + "/gruppo", "stato.json?t=" + Date.now());
    if(!attesi || !attesi.length) return g;
    const visti = [];
    PG.forEach((p) => { ((g && g.pg && g.pg[p.k] && g.pg[p.k].tiri) || []).forEach((x) => { if(x && x.t) visti.push(x.t); }); });
    if(attesi.every((t) => visti.indexOf(t) >= 0)) return g;
    await new Promise((r) => setTimeout(r, 1500));
  }
  return g;
}
async function inoltraTiri(env, attesi){
  const g = await statoFresco(env, attesi);
  /* il gruppo: impostato a mano, imparato da un comando scritto nel gruppo, o comunicato dal sito del Master */
  const chat = env.CHAT_ID || await kvGet(env, "gruppo") || (g && g.tgChat); if(!chat) return "Non conosco ancora il gruppo: scrivete un comando (per esempio /help) nel gruppo.";
  const ult = (await kvGet(env, "tiri-ult")) || {}, limite = new Date(Date.now() - 3 * 60000).toISOString();
  let mandati = 0;
  for(const p of PG){
    const L = (g && g.pg && g.pg[p.k] && Array.isArray(g.pg[p.k].tiri)) ? g.pg[p.k].tiri : [];
    const da = ult[p.k] && ult[p.k] > limite ? ult[p.k] : limite;   /* mai tiri vecchi di più di 3 minuti */
    const nuovi = L.filter((x) => x && x.t && x.t > da).sort((a, b) => a.t < b.t ? -1 : 1);
    if(!nuovi.length) continue;
    ult[p.k] = nuovi[nuovi.length - 1].t;
    await kvPut(env, "tiri-ult", ult);   /* prima di mandare: due avvisi ravvicinati non mandano due volte */
    for(const x of nuovi){ await tg(env, "sendMessage", { chat_id: chat, text: testoTiro(p, x), parse_mode: "HTML", disable_web_page_preview: true, disable_notification: true }); mandati++; }
  }
  return "Tiri mandati: " + mandati;
}

export const _prova = { eff, statiAttuali, analizza, valuta, tiraTesto, datiColpo, testoAtb, testoAtp, tastieraAtt, nuoviDadi, opzioni, aggiungi, supporto, percentuali, tiraD20, aiuto };

export default {
  async fetch(req, env, ctx){
    const url = new URL(req.url);
    if(url.pathname === "/setup"){
      if(!env.SECRET || url.searchParams.get("k") !== env.SECRET) return new Response("Chiave sbagliata.", { status: 403 });
      const me = await tg(env, "getMe", {});
      const w = await tg(env, "setWebhook", { url: url.origin + "/telegram", secret_token: env.SECRET, allowed_updates: ["message", "callback_query"], drop_pending_updates: true });
      const c = await tg(env, "setMyCommands", { commands: COMANDI.map((x) => ({ command: x[0], description: x[1] })) });
      return new Response("Bot: " + (me.result ? "@" + me.result.username : "?") + "\nWebhook: " + (w.ok ? "attivo" : JSON.stringify(w)) + "\nComandi: " + (c.ok ? "registrati" : JSON.stringify(c)) +
        (me.result && !env.BOT_NAME ? "\n\nConsiglio: aggiungi anche la variabile BOT_NAME = " + me.result.username : ""), { headers: { "content-type": "text/plain; charset=utf-8" } });
    }
    if(url.pathname === "/tiri"){
      const cors = { "Access-Control-Allow-Origin": "*", "content-type": "text/plain; charset=utf-8" };
      if(req.method === "OPTIONS") return new Response("", { headers: Object.assign({ "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "Content-Type" }, cors) });
      if(req.method === "GET"){   /* controllo a mano: apri l'indirizzo nel browser */
        let sg = null; try { sg = await ghRaw(env, OWNER + "/gruppo", "stato.json"); } catch(e){}
        const gr = env.CHAT_ID || await kvGet(env, "gruppo") || (sg && sg.tgChat), ult = (await kvGet(env, "tiri-ult")) || {}, err = await kvGet(env, "tiri-err");
        return new Response("Tiri dal sito → Telegram\n\nGruppo: " + (gr ? "collegato ✓" : "NON ancora collegato: scrivete /help nel gruppo Telegram") +
          "\nUltimo tiro mandato: " + (Object.keys(ult).map((k) => nomePg(k) + " " + ult[k].replace("T", " ").slice(0, 19)).join(" · ") || "nessuno") +
          (err ? "\nUltimo errore: " + err : ""), { headers: cors });
      }
      if(req.method !== "POST") return new Response("Solo POST.", { status: 405, headers: cors });
      let attesi = []; try { const j = JSON.parse(await req.text()); if(j && Array.isArray(j.t)) attesi = j.t.slice(0, 20).map(String); } catch(e){}
      const lavoro = inoltraTiri(env, attesi).then(async (r) => { if(/^Tiri/.test(r)) await kvPut(env, "tiri-err", null); else await kvPut(env, "tiri-err", r); })
        .catch(async (e) => { await kvPut(env, "tiri-err", String(e.message || e) + " (" + new Date().toISOString().slice(11, 19) + ")"); });
      if(ctx && ctx.waitUntil){ ctx.waitUntil(lavoro); return new Response("ricevuto", { headers: cors }); }
      await lavoro; return new Response("ok", { headers: cors });
    }
    if(url.pathname === "/telegram" && req.method === "POST"){
      if(req.headers.get("X-Telegram-Bot-Api-Secret-Token") !== env.SECRET) return new Response("no", { status: 403 });
      const u = await req.json();
      try {
        /* se l'elenco dei comandi è cambiato, lo riregistra da solo su Telegram */
        const firma = COMANDI.map((x) => x.join("=")).join("|");
        if((await kvGet(env, "cmdfirma")) !== firma + "#2"){
          /* stesso elenco per tutti i posti: così un vecchio elenco «solo gruppi» non copre quello nuovo */
          const lista = COMANDI.map((x) => ({ command: x[0], description: x[1] }));
          const r = await Promise.all([{ type: "default" }, { type: "all_group_chats" }, { type: "all_private_chats" }].map((sc) => tg(env, "setMyCommands", { commands: lista, scope: sc })));
          if(r.every((c) => c && c.ok)) await kvPut(env, "cmdfirma", firma + "#2");
        }
        if(u.message) await messaggio(env, u.message);
        else if(u.callback_query){ const q = u.callback_query; if(/^v:/.test(q.data || "")) await premutoD20(env, q); else await premuto(env, q); }
      } catch(e){ /* Telegram non deve mai ricevere un errore, altrimenti ripete il messaggio */ }
      return new Response("ok");
    }
    return new Response("Bot della Careless: acceso.", { headers: { "content-type": "text/plain; charset=utf-8" } });
  }
};
