/* Plancia Behemoth: dati di combattimento. Usati da js/plancia-combattimento.js.

   SISTEMA (23/11): ogni Behemoth ha
     - Leggero: 1 punto azione, dado leggero della sua TAGLIA;
     - Pesante: 2 punti azione, dado pesante della sua TAGLIA;
     - i suoi Speciali, scritti mostro per mostro.
   Si scrive solo il tipo di dado: quanti dadi si tirano lo decide il livello (livello 1 = 1 dado, livello 2 = 2 dadi…).
   Tutti i 63 Behemoth hanno Leggero e Pesante grazie alla taglia, anche senza scheda.

   Campi della scheda (PL_COMB["Nome"]), tutti facoltativi:
     cat      = categoria di Zzago (Colosso, Canidi, Salamandre, Rapaci…)
     pa, mov  = punti azione e movimento; movFuria = quadretti in più da infuriato
     stati    = cosa infligge agli Slayer
     note     = righe di comportamento
     leggeri, pesanti = esempi di come raccontarli (solo descrizione: "morso, zampata…")
     colpiL   = colpi del Leggero (es. 2 per le due chele del Kharabak)
     rotL, rotP = effetto delle parti rotte su Leggero / Pesante: { "Parte": "perde" | "meta" | numero }
     speciali = [{ n, c: punti azione, d: dadi, q: "sempre" | "furia" | "aether" | "entrambi", fin: attacco finale,
                   colpi, colpiFuria, colpiDado (es. "1D2+2"), rot, note }]
                d può essere "L" / "P" (dado leggero / pesante della taglia, "2P" = due dadi pesanti)
                oppure un dado fisso ("1D4"). Il livello aggiunge sempre un dado.
     scudo    = true (tutte le parti) oppure ["Testa","Coda"]
     perc     = percentuali dei PV delle parti diverse da quelle generali (lac: 0 = niente barra lacerante)
     testa    = nome della parte frontale dove va lo stordimento, se non si chiama "Testa"
     Le parti sovrastanti (corno sopra la testa, antenne, gemma sulla coda) hanno 5% mirato e 1% lacerante.
     mod      = rotture sulle statistiche: { "Parte": { FOR: -2, DES: -2, mov: -2 | "meta" } }
     evoc     = cose create in campo (torrette, globi…): [{ k, n, pv (0 = senza PV, "terzo" = 1/3 dei PV del mostro), crea, elemento (true = elemento a caso), q, cariche, piena, distrutta, note }]
     elemCasuale = true se l'attacco ha un elemento a caso (il sito lo tira)
     rimbalzo = true se il Behemoth subisce lo stesso danno che infligge
     ca       = cariche che costa uno speciale (di base 1; la mossa finale dei leggendari 10)
     CARICHE: tutti partono con 1 carica (25/11), +1 per ogni Slayer colpito, massimo 5.
     LEGGENDARI: 10 cariche al massimo, partono con 3, 5 speciali + la mossa finale (ca: 10)
     rottura  = { "Parte": "effetto scritto" } */

/* Colori dei tre tipi di colpo: diversi da quelli degli elementi (Folgorante, Ardente, Glaciale) */
const PL_COLORI = { mir: "#f2e49b", lac: "#ffb27a", sto: "#5b78ff", scudo: "#dfe8ef" };

/* PV di ogni parte: 15% dei PV totali per il mirato, 10% per il lacerante, per eccesso */
const PL_PERC_DEF = { testa: { mir: 15, lac: 10 }, altro: { mir: 15, lac: 10 } };

/* Scudo di ogni parte quando il Behemoth è aethercaricato (se la scheda lo prevede) */
const PL_SCUDO = 15;

/* Dadi per taglia: leggero / pesante */
const PL_TAGLIE = {
  piccola:     { nome: "Piccola",     L: 6,  P: 8 },
  media:       { nome: "Media",       L: 8,  P: 10 },
  grande:      { nome: "Grande",      L: 10, P: 12 },
  leggendaria: { nome: "Leggendaria", L: 12, P: 20 }
};
const PL_TAGLIA = {
  "Boreus": "grande", "Boreus Alboreo": "grande",
  "Frostwülf": "piccola",
  "Pangar": "grande", "Pangar Gelovelo": "grande",
  "Skraev": "media",
  "Charrogg": "grande", "Charrogg Sporizzato": "grande", "Charrogg Spinofiamma": "grande",
  "Embermane": "piccola",
  "Hellion": "grande", "Hellion Magmatico": "grande",
  "Drask": "media", "Drask Tuonante": "media", "Drask Foscomanto": "media",
  "Nayzaga": "piccola", "Nayzaga Foscomanto": "piccola", "Nayzaga Statico": "piccola",
  "Stormclaw": "media",
  "Fenroar": "piccola",
  "Kharabak": "piccola", "Kharabak Regina": "grande",
  "Koshai": "media", "Koshai Alboreo": "media", "Koshai Foscomanto": "media",
  "Skarn": "media", "Skarn Algente": "media", "Skarn Fortificato": "media",
  "Rezakiri": "grande", "Rezakiri Fiammeggiante": "grande",
  "Valomyr": "grande", "Valomyr Regnante": "grande",
  "Riftstalker": "piccola", "Riftstalker Sopravvissuto": "media",
  "Shrowd": "grande", "Shrowd Spargisangue": "grande",
  "Gnasher": "piccola", "Gnasher Algente": "media", "Gnasher Fiammeggiante": "media",
  "Quillshot": "media", "Quillshot Fiammeggiante": "media",
  "Shrike": "piccola", "Shrike Magno": "piccola",
  "Phaelanx": "media",
  "Sahvyt": "piccola", "Sahvyt 2.0": "media",
  "Alyra": "media", "Alyra Primo": "grande",
  "Karkonos": "grande",
  "Urska": "leggendaria", "Torgadoro": "leggendaria", "Malkarion": "leggendaria",
  "Agarus": "leggendaria", "Cronovoro": "leggendaria", "Thrax": "leggendaria",
  "Cryomuth": "media",
  "Shar'dmaw": "grande",
  "Yondrake": "media", "Yondrake Tuonante": "media",
  "Alpheion": "media",
  "Noctylume": "media", "Noctylume Foscomanto": "grande",
  "Prysaloose": "piccola"
};

/* Frenesia: solo i neutri (deciso 25/11, varianti elementali escluse). Sanguinamento: queste famiglie (varianti comprese) */
const PL_FRENESIA = ["Gnasher", "Quillshot", "Shrike", "Shrike Magno", "Prysaloose"];
const PL_SANGUE = ["Kharabak", "Kharabak Regina", "Quillshot", "Quillshot Fiammeggiante", "Shrike", "Shrike Magno",
  "Skraev", "Sahvyt", "Sahvyt 2.0", "Phaelanx", "Alpheion"];

const PL_CATEGORIE = {
  "Colosso": { nota: "Si muove al massimo di 10 quadretti per turno." },
  "Canidi": { nota: "Si muovono di 8 quadretti; sotto il 50% dei PV diventano più veloci." },
  "Salamandre": { nota: "Si muovono di 8 quadretti; da infuriate 2 in più." },
  "Rapaci": { nota: "6 punti azione; da infuriati diventano molto più veloci." }
};

const PL_COMB = {
  "Boreus": {
    cat: "Colosso", pa: 4, mov: 10,
    stati: "Token glaciali. Stordito solo col Pesante (carica), da infuriato e aethercaricato.",
    scudo: true, scudoSpeciale: "Corazza di ghiaccio",
    leggeri: "incornata, zampata, spazzata laterale", pesanti: "carica",
    note: [
      "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."
    ],
    rotL: { "Coda": -2 }, rotP: { "Testa": -2 },
    speciali: [
      { n: "Corazza di ghiaccio", c: 2, d: "", q: "sempre", scudo: true, note: "Si copre di ghiaccio: ogni parte prende uno scudo da 15 PV, da rompere prima di colpire la parte." },
      { n: "Evocazione minion", c: 1, d: "", q: "sempre", note: "Evoca 1D4 piccoli minion glaciali (10 PV ciascuno)." },
      { n: "Tuffo glaciale", c: 4, d: "3P", q: "entrambi", fin: true, note: "Crea un pilastro di ghiaccio, si lancia in alto e si tuffa schiantandosi. Se non colpisce nessuno, per 1 round gli Slayer lo attaccano con vantaggio." }
    ],
    evoc: [{ k: "minion", n: "Minion glaciale", pv: 10, crea: "1D4", q: "sempre", note: "piccolo minion, attacca col dado leggero." }],
    mod: { "Zampa posteriore": { DES: -2, per: 1 } },
    rottura: {
      "Testa": "I pesanti fanno 2 danni in meno per dado.",
      "Zampa posteriore": "−2 DES per ogni zampa rotta (−4 con tutte e due).",
      "Coda": "I leggeri fanno 2 danni in meno per dado."
    }
  },
  "Frostwülf": {
    cat: "Canidi", pa: 6, mov: 8,
    stati: "Token glaciali.",
    leggeri: "zampata, morso, spazzata laterale", pesanti: "carica",
    note: [
      "Furia al 75% e al 30% dei PV: movimento 12 e il morso dà 2 token glaciali.",
      "Non ha attacchi finali."
    ],
    rotL: { "Coda": -2 }, rotP: { "Testa": -2 },
    speciali: [
      { n: "Evocazione minion", c: 2, d: "", q: "sempre", note: "Chiama 1D4 lupi minori (10 PV ciascuno) che attaccano col dado leggero." },
      { n: "Carica glaciale", c: 2, d: "2P", q: "sempre", note: "Una carica avvolta nel gelo, più forte della carica normale." },
      { n: "Spazzata di brina", c: 2, d: "2L", q: "sempre", note: "Con la coda spazza il terreno e solleva una piccola ondata gelida a cono davanti a sé." }
    ],
    evoc: [{ k: "lupo", n: "Lupo minore", pv: 10, crea: "1D4", q: "sempre", note: "attacca col dado leggero; si abbatte con pochi colpi." }],
    mod: { "Zampa": { DES: -1, per: 1 } },
    rottura: {
      "Testa": "I pesanti fanno 2 danni in meno per dado.",
      "Zampa": "−1 DES per ogni zampa rotta (−4 con tutte e quattro).",
      "Coda": "I leggeri fanno 2 danni in meno per dado."
    }
  },
  "Pangar": {
    cat: "Colosso", pa: 4, mov: 10,
    stati: "Token glaciali.",
    scudo: ["Testa", "Coda"], scudoSpeciale: "Armatura glaciale",
    leggeri: "testata, zampata, spazzata laterale", pesanti: "carica, caricata rotolata",
    note: [
      "Armatura glaciale: scudo da 15 PV solo su testa e coda, non sulle zampe.",
      "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."
    ],
    rotL: { "Coda": -2 }, rotP: { "Testa": -2 },
    speciali: [
      { n: "Armatura glaciale", c: 2, d: "", q: "sempre", scudo: true, note: "Si copre di ghiaccio: testa e coda prendono uno scudo da 15 PV, da rompere prima di colpire la parte." },
      { n: "Carica repentina", c: 4, d: "3P", q: "sempre", note: "Si arrotola a riccio e rotola all'improvviso per la mappa, per colpire più Slayer possibile. Se non colpisce nessuno, per 1 round gli Slayer lo attaccano con vantaggio." },
      { n: "Soffio di ghiaccio", c: 2, d: "2L", q: "sempre", note: "Soffio gelido a cono davanti a sé." }
    ],
    mod: { "Zampa posteriore": { DES: -2, per: 1 } },
    rottura: {
      "Testa": "I pesanti fanno 2 danni in meno per dado.",
      "Zampa posteriore": "−2 DES per ogni zampa rotta (−4 con tutte e due).",
      "Coda": "I leggeri fanno 2 danni in meno per dado."
    }
  },
  "Skraev": {
    cat: "Rapaci", pa: 6, mov: 6, movFuria: 4,
    stati: "Token glaciali.",
    leggeri: "artigliata, beccata, spazzata d'ala, getto d'ala (a distanza, in linea retta)", pesanti: "carica in planata",
    note: [
      "Da infuriato è molto più veloce: movimento 10.",
      "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche.",
      "Non ha attacchi finali."
    ],
    rotL: { "Coda": -2 }, rotP: { "Zampa": -2 }, mod: { "Ala": { DES: -2, per: 1 } },
    speciali: [
      { n: "Tornado di ghiaccio", c: 4, d: "2P", q: "sempre", note: "Colpisce tutti gli Slayer nell'area del tornado." },
      { n: "Spazzate d'aria", c: 2, d: "L", colpi: 3, q: "sempre", note: "Con le ali lancia lame d'aria a distanza, una dopo l'altra. Ognuna si schiva a parte." },
      { n: "Torre annebbiante", c: 2, d: "", q: "sempre", note: "Alza una torre di ghiaccio (20 PV) che annebbia tutto per 10 quadretti intorno: chi è dentro non vede e tira con svantaggio a tutto, anche a schivare. Sparisce quando viene distrutta.", rot: { "Testa": "perde" } }
    ],
    evoc: [{ k: "globo", n: "Torre annebbiante", pv: 20, q: "sempre", note: "raggio 10 quadretti, dentro si tira con svantaggio a tutto." }],
    rottura: {
      "Testa": "Perde la Torre annebbiante: non può più creare la nebbia che acceca.",
      "Ala": "−2 DES per ogni ala rotta (−4 con tutte e due).",
      "Zampa": "I pesanti fanno 2 danni in meno per dado.",
      "Coda": "I leggeri fanno 2 danni in meno per dado."
    }
  },
  "Charrogg": {
    cat: "Salamandre", pa: 6, mov: 8, movFuria: 2,
    stati: "Token ardenti.",
    perc: { "Sacca magmatica": { mir: 5, lac: 1 } },
    leggeri: "morso, zampata, spazzata laterale", pesanti: "colpo di coda sul posto (colpisce chi gli sta intorno)",
    note: [
      "Da infuriato si muove di 2 quadretti in più.",
      "Da aethercaricato: da sopra ogni zampa esce un getto di fiamme. Chi passa vicino deve schivare ogni volta. I getti restano finché resta carico o finché non si rompe la sacca da cui escono.",
      "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche.",
      "Non ha attacchi finali."
    ],
    rotL: { "Coda": -2 }, rotP: { "Testa": -2 },
    speciali: [
      { n: "Guscio incandescente", c: 2, d: "L", q: "sempre", note: "Per 2 round si chiude nel guscio rovente: chi lo colpisce da vicino si scotta (tira il dado a ogni colpo ricevuto)." },
      { n: "Palla di magma", c: 2, d: "2P", q: "sempre", note: "Sputa una palla di magma a distanza su uno Slayer." },
      { n: "Lago di lava", c: 4, d: "L", q: "sempre", note: "Allaga di lava una zona del campo: chi ci sta sopra a inizio turno prende il danno e 1 token ardente. Resta 3 round." },
      { n: "Getti di fiamme", c: "—", d: "L", q: "aether", note: "Da aethercaricato, sempre attivi: un tiro per schivare ogni volta che uno Slayer passa vicino a un getto." }
    ],
    mod: { "Zampa": { DES: -1, per: 1 } },
    rottura: {
      "Testa": "I pesanti fanno 2 danni in meno per dado.",
      "Sacca magmatica": "Il getto di fiamme di quella zampa si spegne: da lì non spara più.",
      "Zampa": "−1 DES per ogni zampa rotta (−4 con tutte e quattro).",
      "Coda": "I leggeri fanno 2 danni in meno per dado."
    }
  },
  "Embermane": {
    cat: "Canidi", pa: 6, mov: 8, cornaSuTesta: "Corno",
    stati: "Token ardenti.",
    leggeri: "morso, zampata, spazzata laterale", pesanti: "carica",
    note: [
      "Furia al 75% e al 30% dei PV e diventa più veloce (movimento 12).",
      "Non ha attacchi finali."
    ],
    rotL: { "Coda": -2 }, rotP: { "Corno": -2 },
    speciali: [
      { n: "Carica furiosa", c: 2, d: "2P", q: "furia", note: "La carica da infuriato: fa più danno." },
      { n: "Mortaio di fuoco", c: 2, d: "P", q: "entrambi", note: "A distanza: spara palle di fuoco verso l'alto che ricadono sul bersaglio, come un mortaio.", rot: { "Testa": "tre4" } },
      { n: "Raffica di palle di fuoco", c: 6, d: "L", colpi: 5, q: "entrambi", note: "Tutto il turno: 4 o 5 palle di fuoco a cono davanti a sé. Ognuna si schiva a parte (se sono 4, ignora l'ultima).", rot: { "Testa": "tre4" } }
    ],
    mod: { "Zampa": { DES: -1, per: 1 } },
    rottura: {
      "Corno": "I pesanti fanno 2 danni in meno per dado.",
      "Testa": "Le palle di fuoco (Mortaio e Raffica) fanno ¼ di danno in meno.",
      "Zampa": "−1 DES per ogni zampa rotta (−4 con tutte e quattro).",
      "Coda": "I leggeri fanno 2 danni in meno per dado."
    }
  },
  "Hellion": {
    cat: "Colosso", pa: 4, mov: 10,
    stati: "Token ardenti.",
    leggeri: "testata, zampata, spazzata laterale", pesanti: "carica, caricata rotolata",
    note: [
      "Da infuriato rilascia lava a terra intorno a sé: chi ci sta sopra prende 1 token ardente all'inizio del proprio turno.",
      "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche.",
      "Non ha scudo."
    ],
    rotL: { "Coda": -2 }, rotP: { "Testa": -2 },
    speciali: [
      { n: "Eruzione di lava", c: 2, d: "2P", q: "sempre", note: "Colonne di lava esplodono dal terreno sotto gli Slayer." },
      { n: "Mini vulcano", c: 2, d: "", q: "sempre", note: "Alza un piccolo vulcano (20 PV) che a ogni round spara lapilli su uno Slayer finché non viene distrutto." },
      { n: "Lapilli del vulcano", c: "—", d: "L", q: "sempre", note: "A ogni round, da ogni mini vulcano in campo." },
      { n: "Lava", c: "—", d: "", q: "furia", note: "Sempre attiva da infuriato: chi sta sulla lava prende 1 token ardente a inizio turno." },
      { n: "Assalto sottoterra", c: 2, d: "3P", q: "entrambi", fin: true, note: "Metà turno: scava, va sottoterra, riesce da un'altra parte del campo, si lancia in alto e si schianta. Se non colpisce nessuno, per 1 round gli Slayer lo attaccano con vantaggio." }
    ],
    evoc: [{ k: "vulcano", n: "Mini vulcano", pv: 20, q: "sempre", note: "ogni round spara lapilli (dado leggero) su uno Slayer." }],
    mod: { "Zampa posteriore": { DES: -2, per: 1 } },
    rottura: {
      "Testa": "I pesanti fanno 2 danni in meno per dado.",
      "Zampa posteriore": "−2 DES per ogni zampa rotta (−4 con tutte e due).",
      "Coda": "I leggeri fanno 2 danni in meno per dado."
    }
  },
  "Drask": {
    cat: "Salamandre", pa: 6, mov: 8, movFuria: 2,
    stati: "Token folgoranti.",
    leggeri: "morso, zampata, colpo di coda", pesanti: "carica",
    note: [
      "Da infuriato non carica più di corsa: si fa colpire da un fulmine e si teletrasporta vicino agli Slayer.",
      "Può teletrasportarsi più volte nello stesso turno, pagando ogni volta.",
      "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche.",
      "Non ha attacchi finali."
    ],
    speciali: [
      { n: "Teletrasporto fulmineo", c: 1, d: "1D4", q: "furia", note: "Al posto della carica: un fulmine lo colpisce senza fargli danno e lui ricompare vicino agli Slayer. Il fulmine fa poco danno a chi è lì. Da aethercaricato può farlo più volte nel turno." },
      { n: "Morso tuonante", c: 1, d: "2P", q: "sempre", note: "All'improvviso scatta di un suo intero movimento e morde uno Slayer.", rot: { "Testa": "perde" } },
      { n: "Fulmini", c: 3, d: "L", colpi: 4, q: "sempre", note: "Metà turno: scarica 4 fulmini dritti verso gli Slayer. Ognuno si schiva a parte." }
    ],
    rotP: { "Coda": -2 }, mod: { "Zampa": { DES: -1, per: 1 } },
    rottura: {
      "Testa": "Perde il Morso tuonante.",
      "Zampa": "−1 DES per ogni zampa rotta (−4 con tutte e quattro).",
      "Coda": "I pesanti fanno 2 danni in meno per dado."
    }
  },
  "Nayzaga": {
    cat: "Salamandre", pa: 6, mov: 8, movFuria: 2,
    stati: "Token folgoranti.",
    leggeri: "morso, zampata, spazzata laterale", pesanti: "carica",
    note: [
      "Da infuriato è più veloce: 2 quadretti in più.",
      "Spara gli aculei della schiena in alto: si piantano a terra come torrette minori.",
      "Torretta madre: ogni round prende 1 carica; dopo 3 round il Nayzaga esplode con un'ondata di fulmini intorno a sé. Se la torretta viene distrutta, il Nayzaga resta a terra per 1 round.",
      "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche.",
      "Non ha attacchi finali."
    ],
    rotL: { "Coda": -2 },
    speciali: [
      { n: "Torrette minori", c: 2, d: "", q: "sempre", note: "Spara gli aculei della schiena in alto: si piantano a terra e diventano 1D6 torrette da 15 PV.", rot: { "Testa": "perde" } },
      { n: "Torretta madre", c: 2, d: "", q: "sempre", note: "Pianta la Torretta madre (40 PV): ogni round prende 1 carica, alla terza il Nayzaga esplode. Se viene distrutta, il Nayzaga resta a terra per 1 round." },
      { n: "Scatto elettrico", c: 1, d: "P", q: "sempre", note: "Scatta carico di elettricità: chi gli sta intorno lungo il percorso prende la scossa (tira la Scossa)." },
      { n: "Scossa dello scatto", c: "—", d: "L", q: "sempre", note: "A ogni Slayer vicino al percorso dello Scatto elettrico." },
      { n: "Sfera della torretta", c: "—", d: "1D4", q: "sempre", note: "Ogni round ogni torretta minore spara una sfera elettrica a uno Slayer." },
      { n: "Sfere inseguitrici", c: "—", d: "L", q: "sempre", note: "Ogni round la Torretta madre lancia una sfera per ogni Slayer in campo: lo segue." },
      { n: "Esplosione di fulmini", c: "—", d: "3P", q: "sempre", note: "Quando la Torretta madre ha 3 cariche: ondata di fulmini intorno al Nayzaga." }
    ],
    evoc: [
      { k: "torr", n: "Torretta minore", pv: 15, crea: "1D6", q: "sempre", note: "1D6 a ogni uso; ogni round spara una sfera a uno Slayer." },
      { k: "madre", n: "Torretta madre", pv: 40, q: "sempre", cariche: 3, piena: "il Nayzaga esplode (Esplosione di fulmini)", distrutta: "Torretta madre distrutta: il Nayzaga resta a terra per 1 round.", note: "1 carica a round; se distrutta interrompe l'aethercarica." }
    ],
    mod: { "Zampa": { DES: -1, per: 1 } },
    rottura: {
      "Testa": "Perde le Torrette minori.",
      "Zampa": "−1 DES per ogni zampa rotta (−4 con tutte e quattro).",
      "Coda": "I leggeri fanno 2 danni in meno per dado."
    }
  },
  "Quillshot": {
    cat: "Salamandre", pa: 6, mov: 8, movFuria: 2, pvFissi: { "Aculei": { mir: 20, lac: 0 } },
    stati: "Neutro: non dà token.",
    leggeri: "morso, zampata, spazzata laterale", pesanti: "carica (è un po' lento)",
    note: [
      "Da infuriato tutti gli attacchi con gli aculei sono raddoppiati.",
      "Gli aculei sulla schiena si rigenerano quando è aethercaricato.",
      "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche.",
      "Non ha attacchi finali."
    ],
    rotL: { "Coda": -2 }, rotP: { "Testa": -2 },
    speciali: [
      { n: "Pioggia di aculei", c: 2, d: "3D6", colpiFuria: 2, colpiParte: { p: "Aculei", n: 7 }, q: "sempre", note: "Li spara in alto e ricadono sullo Slayer; si spaccano quando toccano terra. Da infuriato raddoppiati." },
      { n: "Raffica d'aculei", c: 6, d: "3D6", colpiFuria: 2, colpiParte: { p: "Aculei", n: 7 }, q: "sempre", note: "Tutto il turno: si sdraia sul fianco e spara aculei tutto intorno, a chiunque sia vicino. Da infuriato raddoppiata." },
      { n: "Zannata frenetica", c: 1, d: "P", q: "sempre", note: "Una zannata rabbiosa: chi viene colpito subisce Frenesia.", rot: { "Zanne": "perde" } }
    ],
    mod: { "Zampa": { DES: -1, per: 1 } },
    rottura: {
      "Zanne": "Perde la Zannata frenetica.",
      "Testa": "I pesanti fanno 2 danni in meno per dado.",
      "Zampa": "−1 DES per ogni zampa rotta (−4 con tutte e quattro).",
      "Coda": "I leggeri fanno 2 danni in meno per dado.",
      "Aculei": "Spara 7 aculei: ogni aculeo fa 3D6 e ha 20 PV (niente lacerante); ogni aculeo rotto è un aculeo in meno nella Pioggia e nella Raffica d'aculei. Si rigenerano quando è aethercaricato."
    }
  }
};

PL_COMB["Stormclaw"] = {
  pa: 6, mov: 8, movFuria: 2,
  stati: "Token folgoranti.",
  note: [
    "Da infuriato è più veloce: 2 quadretti in più.",
    "Può attraversare i suoi recinti di tuono senza danno; gli Slayer no.",
    "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche.",
    "Non ha attacchi finali."
  ],
  rotL: { "Coda": -2 }, rotP: { "Testa": -2 },
  speciali: [
    { n: "Teletrasporto istantaneo", c: 1, d: "1D4", q: "sempre", note: "Diventa un fulmine e ricompare all'istante vicino a uno Slayer; il fulmine fa poco danno a chi è lì." },
    { n: "Recinto di tuono", c: 2, d: "", q: "sempre", note: "Crea 2D4 recinti di tuono da 15 PV ciascuno. Lui li attraversa, gli Slayer no." },
    { n: "Palle di tuono", c: 2, d: "P", colpi: 2, q: "sempre", note: "Spara palle di tuono a distanza. Ognuna si schiva a parte.", rot: { "Corna": "tre4" } },
    { n: "Scossa del recinto", c: "—", d: "L", q: "sempre", note: "A uno Slayer che tocca o prova ad attraversare un recinto." }
  ],
  evoc: [{ k: "recinto", n: "Recinto di tuono", pv: 15, crea: "2D4", q: "sempre", note: "lui lo attraversa, gli Slayer no; toccarlo dà la scossa." }],
  mod: { "Zampa": { DES: -1, per: 1 } },
  rottura: {
    "Corna": "Le Palle di tuono fanno ¼ di danno in meno.",
    "Testa": "I pesanti fanno 2 danni in meno per dado.",
    "Zampa": "−1 DES per ogni zampa rotta (−4 con tutte e quattro).",
    "Coda": "I leggeri fanno 2 danni in meno per dado."
  }
};

PL_COMB["Fenroar"] = {
  pa: 6, mov: 8, movFuria: 2, cornaSuTesta: "Corno",
  stati: "Token terrestri. Avvelena direttamente: i Getti veleniferi danno subito Avvelenato, senza passare dai token.",
  note: [
    "Plasma la terra: alza rocce sospese per saltare, muri di terra per bloccare e schiacciare.",
    "Da infuriato è più veloce: 2 quadretti in più.",
    "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche.",
    "Non ha attacchi finali."
  ],
  rotL: { "Coda": -2 }, rotP: { "Corno": -2 },
  speciali: [
    { n: "Balzo dalla roccia", c: 2, d: "2P", q: "sempre", note: "Plasma la terra e alza una roccia sospesa, ci salta sopra, balza in alto e piomba su uno Slayer." },
    { n: "Muri di terra", c: 2, d: "2P", q: "sempre", note: "Alza 2 muri di terra (20 PV ciascuno). Può farli scontrare: chi è in mezzo deve schivare o prende il danno. Oppure li usa per bloccare gli Slayer e tagliare il campo." },
    { n: "Getti veleniferi", c: 2, d: "L", colpi: 3, q: "sempre", note: "Spara intorno a sé 3 palle di veleno: chi viene colpito è subito Avvelenato (con la testa rotta invece è Drenato, e Avvelenato solo se lo era già). Ognuna si schiva a parte." }
  ],
  evoc: [{ k: "muro", n: "Muro di terra", pv: 20, crea: 2, q: "sempre", note: "può scontrarsi con l'altro muro o bloccare il passaggio." }],
  mod: { "Zampa": { DES: -1, per: 1 } },
  rottura: {
    "Corno": "I pesanti fanno 2 danni in meno per dado.",
    "Testa": "I Getti veleniferi non avvelenano più subito: chi è colpito diventa Drenato, e Avvelenato solo se era già Drenato.",
    "Zampa": "−1 DES per ogni zampa rotta (−4 con tutte e quattro).",
    "Coda": "I leggeri fanno 2 danni in meno per dado."
  }
};

PL_COMB["Kharabak"] = {
  pa: 8, mov: 8,
  stati: "Token terrestri. Sanguinamento dagli spuntoni.",
  leggeri: "artigliata con le due chele (massimo 4 di fila)", pesanti: "spazzata laterale con l'addome, carica breve",
  note: [
    "È il Behemoth più rapido: 8 punti azione, fa molti attacchi uno dopo l'altro.",
    "Artigliata: un colpo solo, un dado. Se il Master vuole, può tirare una seconda volta per l'altra chela (anche su un altro Slayer vicino); ogni colpo si schiva a parte.",
    "Ha spuntoni sulle zampe anteriori. Dopo il Lancio degli spuntoni ci mettono 2 round a ricrescere.",
    "Chi viene colpito dagli spuntoni: tiro salvezza COST CD 13, se fallisce Sanguinamento.",
    "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."
  ],
  speciali: [
    { n: "Carica fugace", c: 4, d: "2P", q: "sempre", note: "Si sposta così veloce da sembrare teletrasportarsi, si prepara e carica." },
    { n: "Lancio degli spuntoni", c: 2, d: "P", q: "aether", note: "Spezza gli spuntoni e li lancia davanti a sé. Poi 2 round per ricrescere.", rot: { "Zampa anteriore": "perde" } },
    { n: "Schianto", c: 8, d: "3P", q: "aether", fin: true, note: "Tutto il turno: scarica l'aethercarica su un'area. Chi è colpito cade prono; tiro salvezza COST CD 13 o è anche Stordito. Dopo torna normale (niente spuntoni). Se non colpisce nessuno, per 1 round gli Slayer lo attaccano con vantaggio." }
  ],
  rottura: {
    "Testa": "−2 DES.",
    "Zampa anteriore": "Perde il Lancio degli spuntoni.",
    "Coda": "I pesanti fanno 2 danni in meno per dado."
  },
  rotP: { "Coda": -2 }, mod: { "Testa": { DES: -2 } }
};

PL_COMB["Koshai"] = {
  pa: 6, mov: 8, movFuria: 2,
  stati: "Token terrestri. Trattiene con i viticci.",
  note: [
    "Usa i viticci per intrappolare gli Slayer e per arrampicarsi.",
    "Le corna compaiono solo quando è aethercaricato: nascono con le stesse barre della testa in quel momento e la coprono. Rotte le corna esce dall'aethercarica e la testa torna com'era.",
    "Da infuriato è più veloce: 2 quadretti in più.",
    "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche.",
    "Non ha attacchi finali."
  ],
  rotL: { "Testa": "perde" }, rotP: { "Coda": "perde" }, cornaTesta: "Corna",
  speciali: [
    { n: "Teletrasporto", c: 1, d: "", q: "sempre", note: "Sparisce e ricompare in un altro punto del campo." },
    { n: "Viticci", c: 2, d: "L", q: "sempre", note: "Fa spuntare viticci (10 PV) che intrappolano uno Slayer: tiro salvezza FOR CD 13 per liberarsi, altrimenti resta fermo. Li usa anche per arrampicarsi." },
    { n: "Ricrescita", c: 3, d: "", q: "sempre", note: "Metà turno: con i viticci si fa ricrescere una parte rotta qualsiasi, tranne le corna (premi ↺ sulla parte). Con la parte torna anche quello che aveva perso. Il loot già preso resta." }
  ],
  evoc: [{ k: "viticcio", n: "Viticcio", pv: 10, q: "sempre", note: "tiene fermo uno Slayer finché non si libera (FOR CD 13) o il viticcio non viene distrutto." }],
  mod: { "Zampa": { DES: -1, per: 1 } },
  rottura: {
    "Testa": "Perde gli attacchi leggeri finché non se la fa ricrescere (Ricrescita).",
    "Zampa": "−1 DES per ogni zampa rotta (−4 con tutte e quattro); con la Ricrescita la zampa torna e il malus sparisce.",
    "Coda": "Perde gli attacchi pesanti finché non se la fa ricrescere (Ricrescita).",
    "Corna": "Esce subito dall'aethercarica; la testa torna ai PV che aveva prima delle corna."
  }
};

PL_COMB["Skarn"] = {
  pa: 6, mov: 8,
  scudo: ["Testa", "Zampa"], scudoSpeciale: true, scudoIniziale: true,
  perc: { "Armatura/Dorso": { mir: 5, lac: 0 } },
  stati: "Token terrestri.",
  leggeri: "zampata, testata, morso", pesanti: "lancia le rocce dello scudo e se le richiama addosso",
  note: [
    "Controlla roccia e terra come il Fenroar: il suo scudo è fatto di rocce, che lancia e si rimette su.",
    "Parte sempre con l'armatura: il dorso crea uno scudo di roccia da 15 PV sulla testa e su ogni zampa, da rompere prima di colpire la parte. Con la Rigenerazione dell'armatura (tutto il turno) ricostruisce il dorso e gli scudi.",
    "Vortice di roccia: dura 2 round. A ogni suo turno gli Slayer vicini tirano DES CD 13 per non essere risucchiati; chi viene risucchiato prende i danni del Risucchio. Per interromperlo bisogna colpirlo (tiro per colpire normale) e fargli almeno 20 danni in totale: se si interrompe, per 1 round gli Slayer lo attaccano con vantaggio.",
    "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."
  ],
  speciali: [
    { n: "Rigenerazione dell'armatura", c: 6, d: "", q: "sempre", scudo: true, ripara: "Armatura/Dorso", note: "Tutto il turno: si ricostruisce l'armatura del dorso e gli scudi di roccia (15 PV) su testa e zampe. Se il dorso è rotto, è l'unico modo per tornare a usare Vortice e Macigno." },
    { n: "Vortice di roccia", c: 6, d: "", q: "aether", note: "Tutto il turno: si rintana, gira su se stesso e crea un vortice con le pietre dello scudo. Dura 2 round. Per interromperlo bisogna fare almeno 20 danni allo Skarn: se ci riescono, per 1 round gli Slayer lo attaccano con vantaggio.", rot: { "Armatura/Dorso": "perde" } },
    { n: "Macigno", c: 2, d: "2P", q: "sempre", note: "Strappa un masso enorme dal terreno e lo scaglia su uno Slayer.", rot: { "Armatura/Dorso": "perde" } },
    { n: "Risucchio del vortice", c: "—", d: "2P", q: "sempre", note: "A ogni Slayer che fallisce il tiro DES CD 13 e viene risucchiato nel vortice." }
  ],
  mod: { "Zampa": { DES: -1, per: 1 } },
  rotL: { "Testa": "perde" },
  rottura: {
    "Testa": "Perde gli attacchi leggeri.",
    "Zampa": "−1 DES per ogni zampa rotta (−4 con tutte e quattro).",
    "Armatura/Dorso": "Perde il Vortice di roccia e il Macigno finché non si rigenera l'armatura."
  }
};

PL_COMB["Rezakiri"] = {
  pa: 6, mov: 8, movFuria: 2,
  stati: "Token radianti.",
  note: [
    "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."
  ],
  rotL: { "Zampa posteriore": -2 },
  speciali: [
    { n: "Scudo di luce", c: 2, d: "", q: "sempre", note: "Imprigiona uno Slayer in uno scudo di energia da 30 PV: finché non si rompe non può muoversi." },
    { n: "Pioggia radiante", c: 2, d: "4D8", q: "sempre", note: "Una sequela di piccole sfere di luce sugli Slayer.", rot: { "Coda": "perde" } },
    { n: "Multilaser caudale", c: 6, d: "2D8", colpiDado: "1D2+2", q: "sempre", note: "Tutto il turno: dalla coda spara laser che attraversano tutta la mappa, per 3 o 4 giri. Dura un round intero: all'inizio del proprio turno ogni Slayer deve schivare ogni laser, altrimenti 2D8 per laser.", rot: { "Gemma sulla coda": "perde" } }
  ],
  evoc: [{ k: "scudoluce", n: "Scudo di luce", pv: 30, q: "sempre", note: "tiene fermo lo Slayer imprigionato finché non viene rotto." }],
  mod: { "Testa": { DES: -4 } },
  rotP: { "Zampa anteriore": -2 },
  rottura: {
    "Testa": "−4 DES.",
    "Zampa anteriore": "I pesanti fanno 2 danni in meno per dado.",
    "Zampa posteriore": "I leggeri fanno 2 danni in meno per dado.",
    "Coda": "Perde la Pioggia radiante.",
    "Gemma sulla coda": "Perde il Multilaser caudale."
  }
};

PL_COMB["Valomyr"] = {
  pa: 4, mov: 8,
  stati: "Token radianti.",
  note: [
    "Corazza radiante: una bolla di luce (30 PV) intorno a sé che intrappola gli Slayer vicini per 1 round; dentro piove luce, fuori non succede niente.",
    "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."
  ],
  rotL: { "Coda": -2 }, rotP: { "Testa": -2 },
  speciali: [
    { n: "Corazza radiante", c: 2, d: "2P", q: "sempre", note: "Crea una bolla di luce (30 PV) intorno a sé e intrappola gli Slayer vicini. Dura 1 round: chi è dentro deve schivare la pioggia radiante, altrimenti prende il danno. Chi è fuori non subisce niente." },
    { n: "Cannoni radianti", c: 2, d: "P", colpiDado: "1D4", q: "sempre", note: "Fa comparire 1D4 cannoni di luce dove vuole sulla mappa: ognuno spara un raggio a uno Slayer e poi sparisce. Ogni raggio si schiva a parte.", rot: { "Corno": "perde" } },
    { n: "Teletrasporto", c: 1, d: "", q: "sempre", note: "Sparisce in un lampo di luce e ricompare in un altro punto del campo." }
  ],
  evoc: [{ k: "bolla", n: "Bolla radiante", pv: 30, q: "sempre", cariche: 1, piena: "la bolla svanisce (dura 1 round)", note: "intrappola chi è dentro per 1 round; 30 danni la rompono prima." }],
  mod: { "Zampa": { DES: -1, per: 1 } },
  rottura: {
    "Corno": "Perde i Cannoni radianti.",
    "Testa": "I pesanti fanno 2 danni in meno per dado.",
    "Zampa": "−1 DES per ogni zampa rotta (−4 con tutte e quattro).",
    "Coda": "I leggeri fanno 2 danni in meno per dado."
  }
};

PL_COMB["Shrowd"] = {
  pa: 6, mov: 8, movFuria: 2,
  stati: "Token oscuri.",
  leggeri: "artigliata, beccata, colpo d'ala", pesanti: "picchiata, spazzata con le ali",
  note: [
    "È l'unico oscuro senza Portale oscuro: al suo posto ha la Bolla di oscurità.",
    "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."
  ],
  rotL: { "Coda": -2 }, rotP: { "Ala": -2 },
  speciali: [
    { n: "Clone oscuro", c: 2, d: "", q: "sempre", note: "Crea un suo clone oscuro con 1/3 dei suoi PV attuali, che combatte al suo fianco (attacca col dado leggero) e sparisce da solo dopo 2 round." },
    { n: "Bomba oscura", c: 2, d: "", q: "sempre", note: "Fa comparire una sola grande bomba oscura da 50 PV. Detona dopo 3 round: se non viene distrutta, gli Slayer lì vicino restano a 1 PV." },
    { n: "Bolla di oscurità", c: 3, d: "", q: "sempre", note: "Metà turno: avvolge il campo nell'oscurità per 2 round. Tutti gli Slayer non vedono e tirano con svantaggio a tutto. Non si può distruggere: finisce solo dopo i 2 round.", rot: { "Testa": "perde" } }
  ],
  evoc: [
    { k: "clone", n: "Clone oscuro", pv: "terzo", q: "sempre", cariche: 2, piena: "il clone sparisce", note: "ha 1/3 dei PV attuali dello Shrowd; attacca col dado leggero; sparisce dopo 2 round." },
    { k: "bomba", n: "Grande bomba oscura", pv: 50, q: "sempre", cariche: 3, piena: "ESPLODE: gli Slayer vicini restano a 1 PV", note: "segna 1 carica a ogni round; alla terza esplode. Distruggila prima." }
  ],
  mod: { "Zampa": { DES: -2, per: 1 } },
  rottura: {
    "Testa": "Perde la Bolla di oscurità.",
    "Ala": "I pesanti fanno 2 danni in meno per dado.",
    "Zampa": "−2 DES per ogni zampa rotta (−4 con tutte e due).",
    "Coda": "I leggeri fanno 2 danni in meno per dado."
  }
};

PL_COMB["Gnasher"] = {
  pa: 6, mov: 8, movFuria: 2,
  stati: "Neutro: non dà token. Il Morso frenetico causa Frenesia.",
  leggeri: "morso, artigliata", pesanti: "carica, spazzata laterale",
  note: [
    "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."
  ],
  rotP: { "Coda": -2 },
  speciali: [
    { n: "Morso frenetico", c: 1, d: "P", q: "sempre", note: "Un morso rabbioso: chi viene morso subisce Frenesia.", rot: { "Testa": "perde" } },
    { n: "Colpo di coda etereo", c: 2, d: "L", colpi: 3, q: "sempre", note: "Picchia la coda a terra più volte: ogni colpo manda un'onda d'urto aetherica fino agli Slayer. Ogni onda si schiva a parte." },
    { n: "Zampata eterica", c: 2, d: "L", colpi: 2, q: "sempre", note: "Picchia a terra con la zampa destra e poi con la sinistra: due onde d'urto aetheriche. Ognuna si schiva a parte." }
  ],
  mod: { "Zampa posteriore": { DES: -2, per: 1 } },
  rottura: {
    "Testa": "Perde il Morso frenetico.",
    "Zampa posteriore": "−2 DES per ogni zampa rotta (−4 con tutte e due).",
    "Coda": "I pesanti fanno 2 danni in meno per dado."
  }
};

PL_COMB["Shrike"] = {
  pa: 6, mov: 6, movFuria: 4,
  stati: "Neutro: non dà token. Causa Frenesia e Sanguinamento.",
  leggeri: "artigliata, beccata, colpo d'ala", pesanti: "picchiata, carica in volo",
  note: [
    "Da infuriato è molto più veloce: movimento 10.",
    "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."
  ],
  rotL: { "Coda": -2 }, rotP: { "Zampa": -2 },
  speciali: [
    { n: "Tornado eterico", c: 4, d: "2P", q: "sempre", note: "Con le ali solleva un tornado di aether: colpisce tutti gli Slayer nell'area." },
    { n: "Spazzate d'aria", c: 2, d: "L", colpi: 3, q: "sempre", note: "Con le ali lancia 3 lame d'aria a distanza, una dopo l'altra. Ognuna si schiva a parte." },
    { n: "Beccata frenetica", c: 1, d: "P", q: "sempre", note: "Una beccata rabbiosa: chi viene colpito subisce Frenesia. Con la testa rotta la beccata colpisce ancora, ma non dà più Frenesia." }
  ],
  mod: { "Ala": { DES: -2, per: 1 } },
  rottura: {
    "Testa": "La Beccata frenetica non dà più Frenesia.",
    "Ala": "−2 DES per ogni ala rotta (−4 con tutte e due).",
    "Zampa": "I pesanti fanno 2 danni in meno per dado.",
    "Coda": "I leggeri fanno 2 danni in meno per dado."
  }
};

PL_COMB["Phaelanx"] = {
  pa: 6, mov: 6, movFuria: 4,
  stati: "Token ardenti. Causa Sanguinamento.",
  leggeri: "artigliata, beccata, colpo d'ala", pesanti: "carica, colpo di coda",
  note: [
    "Behemoth meccanico: lento a terra, veloce in volo coi propulsori. Da infuriato movimento 10.",
    "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."
  ],
  speciali: [
    { n: "Laser oculari", c: 2, d: "2P", q: "sempre", note: "Spara dagli occhi un raggio laser in linea retta: chi è sulla linea deve schivarlo.", rot: { "Testa": "perde" } },
    { n: "Picchiata jet", c: 2, d: "2P", q: "sempre", note: "Si lancia in alto coi propulsori e piomba su uno Slayer a tutta velocità.", rot: { "Coda": "perde" } },
    { n: "Scaglie esplosive", c: 2, d: "", q: "sempre", note: "Lascia cadere 3D6 scaglie esplosive in una zona della mappa: dopo un round esplodono tutte.", rot: { "Ala": "perde" } },
    { n: "Esplosione delle scaglie", c: "—", d: "L", q: "sempre", note: "Quando le scaglie esplodono: tira per ogni Slayer vicino a una scaglia." }
  ],
  evoc: [{ k: "scaglia", n: "Scaglia esplosiva", pv: 5, crea: "3D6", q: "sempre", cariche: 1, piena: "ESPLODE: dado leggero a chi è vicino", note: "esplodono dopo un round; si possono distruggere prima (5 PV)." }],
  mod: { "Zampa": { DES: -2, per: 1 } },
  rottura: {
    "Testa": "Perde i Laser oculari.",
    "Ala": "Perde le Scaglie esplosive.",
    "Zampa": "−2 DES per ogni zampa rotta (−4 con tutte e due).",
    "Coda": "Perde la Picchiata jet."
  }
};

PL_COMB["Sahvyt"] = {
  pa: 6, mov: 8, movFuria: 2,
  stati: "Token folgoranti. Causa Sanguinamento.",
  leggeri: "falciata, morso", pesanti: "doppia falciata, carica",
  note: [
    "Velocissimo e preciso, ma poco resistente. Le falci sono il suo punto debole.",
    "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."
  ],
  rotL: { "Coda": -2 },
  speciali: [
    { n: "Frustata elettrica", c: 2, d: "P", q: "sempre", note: "Colpisce con le falci e lascia a terra 2 falciate elettriche che restano per un round: chi ci passa sopra prende 2 token folgoranti." },
    { n: "Scatto fulminante", c: 1, d: "2P", q: "sempre", note: "Scatta per 6 quadretti in linea retta e colpisce forte con l'elettricità chi trova sul percorso.", rot: { "Zampa": "perde" } },
    { n: "Onda folgorante", c: 2, d: "P", q: "sempre", note: "Lancia davanti a sé un'onda d'urto folgorante: chi è davanti a lui deve schivarla.", rot: { "Falce": "perde" } }
  ],
  mod: { "Testa": { DES: -2 } },
  rottura: {
    "Testa": "−2 DES.",
    "Falce": "Perde l'Onda folgorante.",
    "Zampa": "Perde lo Scatto fulminante.",
    "Coda": "I leggeri fanno 2 danni in meno per dado."
  }
};

PL_COMB["Alyra"] = {
  pa: 6, mov: 6, movFuria: 4,
  stati: "Token radianti (o dell'elemento del glifo su cui si trova).",
  leggeri: "artigliata, colpo d'ala, colpo di coda", pesanti: "picchiata, carica",
  note: [
    "Glifi elementali: se l'Alyra sta su un glifo, per un round prende quell'elemento in attacco e in difesa e i suoi colpi danno 2 token di quell'elemento. Se uno Slayer ci sale sopra, per un round i suoi colpi danno 1 token in più di quell'elemento.",
    "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."
  ],
  rotL: { "Coda": -2 }, rotP: { "Ala": -2 },
  speciali: [
    { n: "Teletrasporto accecante", c: 1, d: "", q: "sempre", note: "Un lampo di luce acceca tutti gli Slayer (svantaggio per 1 round) e lei ricompare in un'altra parte del campo." },
    { n: "Glifi elementali", c: 2, d: "", q: "sempre", note: "Lascia a terra 1D4 glifi, ognuno di un elemento a caso. Vedi la nota sui glifi.", rot: { "Testa": "perde" } },
    { n: "Controllo temporale", c: 2, d: "2P", q: "sempre", note: "Come il Riavvolgimento degli Alborei: torna indietro nel tempo dove si trovava il round prima, colpendo chi è sul percorso." }
  ],
  evoc: [{ k: "glifo", n: "Glifo", pv: 0, crea: "1D4", elemento: true, q: "sempre", note: "elemento a caso; chi ci sta sopra prende quell'elemento per un round." }],
  mod: { "Zampa": { DES: -2, per: 1 } },
  rottura: {
    "Testa": "Perde i Glifi elementali.",
    "Ala": "I pesanti fanno 2 danni in meno per dado.",
    "Zampa": "−2 DES per ogni zampa rotta (−4 con tutte e due).",
    "Coda": "I leggeri fanno 2 danni in meno per dado."
  }
};

PL_COMB["Karkonos"] = {
  pa: 4, mov: 8,
  stati: "Token oscuri.",
  leggeri: "colpo di chela, pestone", pesanti: "pungiglione della coda, doppia chela",
  note: [
    "Granchio colossale con la coda da scorpione: molti attacchi piovono dall'alto e colpiscono più Slayer insieme.",
    "Sfere della Codata traumatica: lente ma inseguono sempre gli Slayer e non si possono distruggere. Spariscono solo se il Karkonos ci passa sopra. Se colpiscono, lo Slayer prende 2D10 e il Karkonos perde la stessa quantità di PV.",
    "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."
  ],
  rotP: { "Testa": -2 },
  speciali: [
    { n: "Pioggia oscura", c: 2, d: "2P", q: "sempre", note: "Apre portali sopra di sé da cui cadono palle di oscurità sugli Slayer vicini." },
    { n: "Tenaglia d'ombra", c: 2, d: "2P", q: "sempre", note: "Un colpo di tenaglia che fa esplodere un cono d'ombra davanti a sé, verso lo Slayer che sta puntando.", rot: { "Chela": "perde" } },
    { n: "Codata traumatica", c: 2, d: "", q: "sempre", note: "Picchia la coda a terra e ne escono 1D4 piccole sfere oscure che inseguono gli Slayer.", rot: { "Coda": "perde" } },
    { n: "Colpo della sfera", c: "—", d: "2D10", rimbalzo: true, q: "sempre", note: "Quando una sfera raggiunge uno Slayer: il Karkonos perde la stessa quantità di PV (il sito la toglie da solo)." }
  ],
  evoc: [{ k: "sfera", n: "Sfera oscura", pv: 0, crea: "1D4", q: "sempre", note: "lenta, insegue uno Slayer, non si distrugge; sparisce se il Karkonos ci passa sopra (premi ✕)." }],
  mod: { "Zampa di sostegno": { DES: -1, per: 1 } },
  rottura: {
    "Testa": "I pesanti fanno 2 danni in meno per dado.",
    "Chela": "Perde la Tenaglia d'ombra.",
    "Zampa di sostegno": "−1 DES per ogni zampa rotta (−4 con tutte e quattro).",
    "Coda": "Perde la Codata traumatica."
  }
};

PL_COMB["Cryomuth"] = {
  pa: 4, mov: 8,
  stati: "Token glaciali.",
  leggeri: "pugno, zannata", pesanti: "doppio pugno, carica con le zanne",
  note: ["Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."],
  rotL: { "Zanna": -2 }, rotP: { "Testa": -2 },
  speciali: [
    { n: "Terremoto glaciale", c: 2, d: "2P", q: "sempre", note: "Picchia i pugni a terra: un'onda d'urto di ghiaccio colpisce tutta la zona intorno.", rot: { "Braccio anteriore": "perde" } },
    { n: "Macigno glaciale", c: 2, d: "2P", q: "sempre", note: "Soffia sulle mani e crea una gigantesca palla di ghiaccio, poi la scaglia contro uno Slayer." },
    { n: "Soffio glaciale", c: 2, d: "2L", q: "sempre", note: "Soffio gelido a cono davanti a sé." }
  ],
  mod: { "Zampa posteriore": { DES: -2, per: 1 } },
  rottura: {
    "Testa": "I pesanti fanno 2 danni in meno per dado.",
    "Zanna": "I leggeri fanno 2 danni in meno per dado.",
    "Braccio anteriore": "Perde il Terremoto glaciale.",
    "Zampa posteriore": "−2 DES per ogni zampa rotta (−4 con tutte e due)."
  }
};

PL_COMB["Shar'dmaw"] = {
  pa: 4, mov: 8, testa: "Corna",
  stati: "Token glaciali.",
  leggeri: "zampata, cornata", pesanti: "carica, colpo di coda",
  note: ["La sua testa sono le corna, sul davanti: lì va lo stordimento.", "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."],
  rotL: { "Coda": -2 }, rotP: { "Corna": -2 },
  speciali: [
    { n: "Rigetto glaciale", c: 2, d: "P", q: "sempre", note: "Da tutto il corpo rilascia aria gelida tutto intorno a sé: colpisce chi gli sta vicino." },
    { n: "Pioggia di stalagmiti", c: 2, d: "P", colpiDado: "1D4", q: "sempre", note: "Spara il soffio in cielo e fa piovere stalagmiti sul terreno. Ognuna si schiva a parte." },
    { n: "Soffio glaciale", c: 2, d: "2L", q: "sempre", note: "Soffio gelido a cono davanti a sé." }
  ],
  mod: { "Zampa": { DES: -1, per: 1 } },
  rottura: {
    "Corna": "I pesanti fanno 2 danni in meno per dado.",
    "Dorso": "Perde il Rigetto glaciale.",
    "Zampa": "−1 DES per ogni zampa rotta (−4 con tutte e quattro).",
    "Coda": "I leggeri fanno 2 danni in meno per dado."
  }
};
PL_COMB["Shar'dmaw"].speciali[0].rot = { "Dorso": "perde" };

PL_COMB["Yondrake"] = {
  pa: 6, mov: 8, movFuria: 2,
  stati: "Token folgoranti.",
  leggeri: "zampata, morso", pesanti: "carica, colpo di coda",
  note: [
    "Fulmine concatenato: lo Slayer agganciato, per 3 round, all'inizio del suo turno prende 1 token folgorante in più.",
    "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."
  ],
  rotL: { "Coda": -2 }, rotP: { "Testa": -2 },
  speciali: [
    { n: "Teletrasporto", c: 1, d: "", q: "sempre", note: "Diventa un fulmine e ricompare in un altro punto del campo." },
    { n: "Fulmine concatenato", c: 2, d: "P", q: "sempre", note: "Dalle corna spara fulmini che si agganciano agli Slayer colpiti: per 3 round, all'inizio del loro turno, prendono 1 token folgorante.", rot: { "Corna": "perde" } },
    { n: "Palla di tuono", c: 2, d: "2P", q: "sempre", note: "Spara una palla di tuono a distanza contro uno Slayer.", rot: { "Corna": "perde" } }
  ],
  mod: { "Zampa": { DES: -1, per: 1 } },
  rottura: {
    "Testa": "I pesanti fanno 2 danni in meno per dado.",
    "Corna": "Perde il Fulmine concatenato e la Palla di tuono.",
    "Zampa": "−1 DES per ogni zampa rotta (−4 con tutte e quattro).",
    "Coda": "I leggeri fanno 2 danni in meno per dado."
  }
};

PL_COMB["Alpheion"] = {
  pa: 6, mov: 8, movFuria: 2,
  stati: "Token terrestri. Causa Sanguinamento. Avvelena direttamente: il Colpo pressurizzato dà subito Avvelenato, senza passare dai token.",
  leggeri: "chelata, morso", pesanti: "doppia chela, colpo di coda",
  note: ["Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."],
  rotP: { "Testa": -2 },
  speciali: [
    { n: "Colpo pressurizzato", c: 2, d: "2P", q: "sempre", note: "Dalla chela spara un getto di aether terrestre contro uno Slayer: chi viene colpito è subito Avvelenato.", rot: { "Chela": "tutti" } },
    { n: "Assalto sotterraneo", c: 6, d: "P", colpi: 3, q: "sempre", note: "Tutto il turno: va sottoterra e per un round intero attacca gli Slayer da sotto. Ogni attacco si schiva a parte.", rot: { "Coda": "perde" } },
    { n: "Codata germoglio", c: 2, d: "", q: "sempre", note: "Picchia la coda a terra e fa spuntare 1D4 viticci intorno agli Slayer (non proprio sotto di loro)." }
  ],
  evoc: [{ k: "viticcio", n: "Viticcio", pv: 10, crea: "1D4", q: "sempre", note: "spunta intorno a uno Slayer e lo trattiene se ci passa (FOR CD 13 per liberarsi)." }],
  mod: { "Zampa posteriore": { DES: -1, per: 1 } },
  rottura: {
    "Testa": "I pesanti fanno 2 danni in meno per dado.",
    "Chela": "Con entrambe le chele rotte perde il Colpo pressurizzato.",
    "Zampa posteriore": "−1 DES per ogni zampa rotta (−4 con tutte e quattro).",
    "Coda": "Perde l'Assalto sotterraneo."
  }
};

PL_COMB["Noctylume"] = {
  pa: 6, mov: 8, movFuria: 2,
  stati: "Token radianti (la Luce elementale dà l'elemento tirato).",
  leggeri: "zampata, colpo di lingua", pesanti: "balzo, colpo di coda",
  note: ["Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."],
  rotL: { "Coda": -2 }, rotP: { "Testa": -2 },
  speciali: [
    { n: "Presa appiccicosa", c: 1, d: "L", q: "sempre", note: "Colpisce uno Slayer con la lingua, lo afferra e lo tiene fermo dov'è: tiro salvezza FOR CD 13 per liberarsi." },
    { n: "Salto radiante", c: 2, d: "2P", q: "sempre", note: "Con la protuberanza sulla testa crea piattaforme di luce in cielo, ci salta sopra e piomba sul terreno." },
    { n: "Luce elementale", c: 2, d: "P", elemCasuale: true, q: "sempre", note: "Dalla protuberanza sulla testa spara una palla elementale contro uno Slayer: l'elemento si tira a caso.", rot: { "Antenna": "perde" } }
  ],
  mod: { "Zampa": { DES: -1, per: 1 } },
  rottura: {
    "Testa": "I pesanti fanno 2 danni in meno per dado.",
    "Antenna": "Perde la Luce elementale.",
    "Zampa": "−1 DES per ogni zampa rotta (−4 con tutte e quattro).",
    "Coda": "I leggeri fanno 2 danni in meno per dado."
  }
};

PL_COMB["Prysaloose"] = {
  pa: 6, mov: 6,
  stati: "Neutro: non dà token. L'Ipnosi frenetica causa Frenesia.",
  leggeri: "colpo di tentacolo", pesanti: "stretta con più tentacoli",
  note: [
    "Chiamata d'aiuto: dopo un round arriva un altro Prysaloose. Gli Slayer hanno quel round per abbatterlo: se non ci riescono, ne arriva un altro (aggiungi una scheda alla Plancia).",
    "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."
  ],
  speciali: [
    { n: "Ipnosi frenetica", c: 2, d: "", q: "sempre", note: "A distanza fissa uno Slayer con lo sguardo: tiro salvezza SAG CD 13. Se fallisce, per 1 round diventa nemico dei compagni: entra in Frenesia e cerca di colpire gli alleati. L'ipnosi in sé non fa danno." },
    { n: "Chiamata d'aiuto", c: 2, d: "", q: "sempre", note: "Chiama un altro della sua specie, che arriva dopo un round. Crealo nelle Evocazioni per contare il round.", rot: { "Testa": "perde" } },
    { n: "Tocco soporifero", c: 1, d: "", q: "sempre", note: "Sfiora uno Slayer con un tentacolo: tiro salvezza COST CD 13, se fallisce si addormenta finché qualcuno non lo colpisce o lo scuote (o per 2 round).", rot: { "Arto tentacoloso": "tutti" } }
  ],
  evoc: [{ k: "rinforzo", n: "Prysaloose in arrivo", pv: 0, q: "sempre", cariche: 1, piena: "ARRIVA un altro Prysaloose: aggiungi una scheda", note: "un round per abbatterlo, poi arriva il rinforzo." }],
  rottura: {
    "Testa": "Perde l'Ipnosi frenetica e la Chiamata d'aiuto.",
    "Arto tentacoloso": "Con tutti e 6 i tentacoli rotti perde il Tocco soporifero."
  }
};
PL_COMB["Prysaloose"].speciali[0].rot = { "Testa": "perde" };

PL_COMB["Urska"] = {
  pa: 6, mov: 10, movFuria: 2,
  stati: "Token glaciali. La Presa può Stordire.",
  leggeri: "zampata, morso", pesanti: "balzo con zampate, colpo di coda",
  note: [
    "Leggendario: parte con 3 cariche, ne tiene fino a 10; la mossa finale ne costa 10.",
    "Si combatte nella sua arena, sotto una grande stalagmite.",
    "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."
  ],
  speciali: [
    { n: "Coda glaciale", c: 1, d: "P", q: "sempre", note: "Con la punta della coda cerca di infilzare uno Slayer: se lo colpisce, gli dà 3 token glaciali.", rot: { "Coda": "perde" } },
    { n: "Terremoto glaciale", c: 2, d: "2P", q: "sempre", note: "Comprime il ghiaccio intorno a sé e lo fa esplodere: colpisce tutta la zona intorno." },
    { n: "Lancia glaciale", c: 2, d: "P", q: "sempre", note: "Con la coda crea una punta di ghiaccio e la scaglia contro uno Slayer.", rot: { "Coda": "perde" } },
    { n: "Palla di ghiaccio", c: 1, d: "L", q: "sempre", note: "Sembra una zampata, ma dalla zampa anteriore spara una piccola palla di ghiaccio contro uno Slayer." },
    { n: "Presa", c: 2, d: "P", q: "sempre", note: "Afferra uno Slayer: tiro salvezza FOR CD 13. Se fallisce, finisce a terra Stordito e prende 3 token glaciali.", rot: { "Testa": "perde" } },
    { n: "Crollo della stalagmite", c: 6, d: "4P", ca: 10, fin: true, q: "sempre", note: "MOSSA FINALE (10 cariche, tutto il turno): si aggrappa alla stalagmite sopra di sé, la carica di energia glaciale e la fa crollare. L'esplosione colpisce tutta l'arena. Chi schiva prende metà danno." }
  ],
  mod: { "Zampa": { DES: -1, per: 1 } },
  rottura: {
    "Testa": "Perde la Presa.",
    "Zampa": "−1 DES per ogni zampa rotta (−4 con tutte e quattro).",
    "Coda": "Perde la Coda glaciale e la Lancia glaciale."
  }
};

PL_COMB["Torgadoro"] = {
  pa: 6, mov: 10, movFuria: 2,
  stati: "Token ardenti. La Presa può Stordire.",
  leggeri: "pugno, gomitata", pesanti: "doppio pugno, pestone",
  note: [
    "Leggendario: parte con 3 cariche, ne tiene fino a 10; la mossa finale ne costa 10.",
    "Si combatte vicino a un vulcano.",
    "Pugni rinforzati: crea i Guanti di magma, un costrutto da 70 PV (compare nelle Evocazioni). Finché ci sono, per 3 round i suoi leggeri e pesanti tirano un dado in più (cambia il dado a mano o alza di uno il livello). Distrutti i guanti, l'effetto finisce.",
    "Pugno nella terra: resta fermo per un round. Se gli Slayer non fanno almeno 50 danni al pugno entro la fine del round, tutta l'arena si riempie di lava per 2 round: a inizio turno ogni Slayer prende il dado leggero e 2 token ardenti.",
    "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."
  ],
  mod: { "Zampa posteriore": { DES: -2, per: 1 } },
  speciali: [
    { n: "Presa", c: 2, d: "P", q: "sempre", note: "Afferra uno Slayer: tiro salvezza FOR CD 13. Se fallisce, finisce a terra Stordito e prende 3 token ardenti.", rot: { "Testa": "perde" } },
    { n: "Giravolta fiammante", c: 6, d: "P", colpi: 3, q: "sempre", note: "Tutto il turno, dura un round: gira su se stesso velocissimo come un tornado di fuoco e si lancia contro gli Slayer. Ogni colpo si schiva a parte.", rot: { "Braccio": "perde" } },
    { n: "Pugni rinforzati", c: 1, d: "", q: "sempre", note: "Infila i pugni nel terreno: il magma scioglie la roccia e gli forma pugni ancora più grossi (vedi nota).", evoca: "guanti" },
    { n: "Palla di magma", c: 2, d: "2P", q: "sempre", note: "Strappa una roccia da terra, la scioglie col magma e la scaglia contro uno Slayer.", rot: { "Braccio": "perde" } },
    { n: "Pugno nella terra", c: 6, d: "", q: "sempre", note: "Tutto il turno: pianta un pugno nel terreno e resta fermo per un round. Crealo nelle Evocazioni per contare i 50 danni da fare al pugno." },
    { n: "Lava nell'arena", c: "—", d: "L", q: "sempre", note: "Se il Pugno nella terra non è stato fermato: per 2 round, a inizio turno, a ogni Slayer (più 2 token ardenti)." },
    { n: "Pugno del vulcano", c: 6, d: "4P", ca: 10, fin: true, q: "sempre", note: "MOSSA FINALE (10 cariche, tutto il turno): si arrampica sul vulcano, ci si infila dentro, sfrutta l'eruzione per lanciarsi in aria e tira un pugno fortissimo al terreno. L'esplosione di fuoco colpisce tutta l'arena. Chi schiva prende metà danno." }
  ],
  evoc: [{ k: "pugno", n: "Pugno nella terra", pv: 50, q: "sempre", cariche: 1, piena: "NON FERMATO: lava in tutta l'arena per 2 round", distrutta: "Pugno fermato: niente lava.", note: "50 danni entro un round per fermarlo." },
    { k: "guanti", n: "Guanti di magma", pv: 70, q: "sempre", cariche: 3, piena: "i guanti si sciolgono: fine dei Pugni rinforzati", distrutta: "Guanti distrutti: fine dei Pugni rinforzati.", note: "costrutto dei Pugni rinforzati; segna 1 carica a round, dura 3 round." }],
  rottura: {
    "Testa": "Perde la Presa.",
    "Braccio": "Perde la Giravolta fiammante e la Palla di magma.",
    "Zampa posteriore": "−2 DES per ogni zampa rotta (−4 con tutte e due)."
  }
};

PL_COMB["Malkarion"] = {
  pa: 6, mov: 8, movFuria: 4,
  stati: "Token folgoranti. La Presa può Stordire.",
  leggeri: "artigliata, morso, colpo d'ala", pesanti: "picchiata, colpo di coda",
  note: [
    "Leggendario: parte con 3 cariche, ne tiene fino a 10; la mossa finale ne costa 10.",
    "Colpo fulminante: per 2 round tutti i suoi attacchi tirano un dado in più (alza di uno il livello nella Plancia per 2 round).",
    "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."
  ],
  rotL: { "Coda": -2 },
  speciali: [
    { n: "Presa", c: 2, d: "P", q: "sempre", note: "Afferra uno Slayer: tiro salvezza FOR CD 13. Se fallisce, finisce a terra Stordito e prende 3 token folgoranti.", rot: { "Testa": "perde" } },
    { n: "Sfera di tuono", c: 2, d: "2P", q: "sempre", note: "Crea una grande sfera di tuono e la schianta su uno Slayer.", rot: { "Ala": "perde" } },
    { n: "Fulmine impetuoso", c: 2, d: "P", colpi: 3, q: "sempre", note: "Apre la bocca e spara più fulmini contro gli Slayer. Ognuno si schiva a parte." },
    { n: "Colpo fulminante", c: 1, d: "P", q: "sempre", note: "Si copre di elettricità e colpisce: per 2 round tutti i suoi attacchi sono potenziati (vedi nota).", rot: { "Ala": "perde" } },
    { n: "Carica impetuosa", c: 4, d: "2P", q: "sempre", note: "Si carica di elettricità e plana su quasi tutta l'area, cercando di colpire tutti gli Slayer col suo colpo elettrico." },
    { n: "Uovo di tuono", c: 6, d: "4P", ca: 10, fin: true, q: "sempre", note: "MOSSA FINALE (10 cariche, tutto il turno): crea una gigantesca sfera di tuono, ci si chiude dentro come un cucciolo nell'uovo, scende piano fino a terra ed esplode su tutta l'arena. Chi schiva prende metà danno." }
  ],
  mod: { "Zampa": { DES: -2, per: 1 } },
  rottura: {
    "Testa": "Perde la Presa.",
    "Ala": "Perde il Colpo fulminante e la Sfera di tuono.",
    "Zampa": "−2 DES per ogni zampa rotta (−4 con tutte e due).",
    "Coda": "I leggeri fanno 2 danni in meno per dado."
  }
};

PL_COMB["Agarus"] = {
  pa: 6, mov: 2, testa: "Tronco",
  stati: "Token terrestri. Avvelena direttamente: i suoi attacchi velenosi danno subito Avvelenato, senza passare dai token.",
  leggeri: "colpo di liana, pestone di radice", pesanti: "manata col braccio-tronco",
  note: [
    "Leggendario: parte con 3 cariche, ne tiene fino a 10; la mossa finale ne costa 10.",
    "Quasi non si muove (1 o 2 caselle): resta sempre al centro dell'arena. La sua testa è la parte frontale del tronco: lì va lo stordimento.",
    "Pugno col braccio-tronco: il braccio si distrugge; nel round dopo deve usare il turno per ricostruirlo.",
    "Mossa finale: finché le radici restano in piedi, a ogni round tira la Rigenerazione delle radici (1D12 per radice). Intanto la zona intorno a lui è piena di tossine: chi ci sta è subito Avvelenato.",
    "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."
  ],
  rotP: { "Tronco": -2 }, rotPer: { "Tronco": true },
  speciali: [
    { n: "Presa", c: 2, d: "P", q: "sempre", note: "Afferra uno Slayer con la liana: tiro salvezza FOR CD 13. Se fallisce, finisce a terra Stordito e prende 3 token terrestri.", rot: { "Braccio liana": "perde" } },
    { n: "Frustata sottoterra", c: 2, d: "P", colpi: 2, q: "sempre", note: "Infila la liana sotto terra fino a uno Slayer: colpisce quando la tira su e di nuovo quando la ritira giù. Ogni colpo si schiva a parte.", rot: { "Braccio liana": "perde" } },
    { n: "Palla di tossine", c: 2, d: "P", colpi: 3, q: "sempre", note: "I 3 funghi sulla schiena lanciano 3 palle di tossine contro uno o più Slayer: chi viene colpito è subito Avvelenato." },
    { n: "Pugno col braccio-tronco", c: 4, d: "3P", q: "sempre", note: "Allunga il braccio-tronco e tira un pugno fortissimo che lo distrugge: nel round dopo deve usare il turno per ricostruirlo.", rot: { "Braccio massiccio": "perde" } },
    { n: "Zone di veleno", c: 2, d: "", q: "sempre", evoca: "veleno", note: "Ogni fungo crea 2 zone di veleno (6 con tutti e 3 i funghi) intorno alla mappa per un round: chi ci sta è subito Avvelenato. Vanno evitate, non si distruggono.", rot: { "Fungo": "tutti" } },
    { n: "Radici giganti", c: 6, d: "", ca: 10, fin: true, q: "sempre", note: "MOSSA FINALE (10 cariche): fa spuntare 4 radici giganti da 70 PV ciascuna. Finché restano in piedi lo curano ogni round (vedi Rigenerazione) e la zona intorno a lui si riempie di tossine (chi ci sta è Avvelenato)." },
    { n: "Rigenerazione delle radici", c: "—", d: "1D12", colpiEvoc: "radice", cura: true, q: "sempre", note: "A ogni round: 1D12 PV per ogni radice ancora in piedi. Il sito li aggiunge da solo ai PV attuali." }
  ],
  evoc: [
    { k: "veleno", n: "Zona di veleno", pv: 0, creaParte: { p: "Fungo", n: 3, per: 2 }, q: "sempre", cariche: 1, piena: "la zona sparisce", note: "dura un round; non si distrugge." },
    { k: "radice", n: "Radice gigante", pv: 70, crea: 4, q: "sempre", note: "finché è in piedi lo cura ogni round." }
  ],
  rottura: {
    "Braccio massiccio": "Perde il Pugno col braccio-tronco.",
    "Braccio liana": "Perde la Presa e la Frustata sottoterra.",
    "Fungo": "Ogni fungo rotto sono 2 zone di veleno in meno (6 → 4 → 2 → 0).",
    "Tronco": "I pesanti fanno 2 danni in meno per dado per ogni pezzo di tronco rotto (fino a −8). Si rigenera: si può rompere di nuovo."
  }
};

PL_COMB["Cronovoro"] = {
  pa: 6, mov: 8, movFuria: 4,
  stati: "Token radianti. La Presa può Stordire.",
  leggeri: "colpo di tentacolo, artigliata", pesanti: "frustata coi tentacoli, colpo di coda",
  note: [
    "Leggendario: parte con 3 cariche, ne tiene fino a 10; la mossa finale ne costa 10.",
    "Teletrasporto esplosivo: ogni volta che si teletrasporta lascia sfere radianti. Chi viene colpito prende poco danno ma resta chiuso in una bolla radiante da 15 PV, da rompere per uscire (aggiungila dalle Evocazioni).",
    "Rigenerazione: nel suo turno sceglie uno dei colpi subiti e recupera metà di quel danno (scrivilo tu nei PV attuali).",
    "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."
  ],
  rotL: { "Coda": -2 },
  speciali: [
    { n: "Teletrasporto esplosivo", c: 1, d: "L", colpiDado: "1D4", q: "sempre", note: "Sparisce e ricompare altrove lasciando una sequela di sfere radianti: poco danno, ma chi viene colpito resta imprigionato in una bolla radiante da 15 PV." },
    { n: "Presa", c: 2, d: "P", q: "sempre", note: "Afferra uno Slayer coi tentacoli: tiro salvezza FOR CD 13. Se fallisce, finisce a terra Stordito e prende 3 token radianti.", rot: { "Tentacolo": "min2" } },
    { n: "Fascio radiante", c: 2, d: "P", q: "sempre", note: "Un fascio di luce che colpisce tutti: chi viene colpito tira con svantaggio il prossimo tiro per colpire, perché il Cronovoro ha già visto il futuro.", rot: { "Testa": "perde" } },
    { n: "Rigenerazione", c: 1, d: "", q: "sempre", note: "Sceglie uno degli attacchi che ha subito e recupera PV pari alla metà di quel danno." },
    { n: "Onda d'urto radiante", c: 4, d: "P", colpiDado: "1D2+3", q: "sempre", note: "Si appallottola al centro e colpisce il suolo più volte: 4 o 5 onde d'urto che coprono tutta l'arena. Ognuna si schiva a parte.", rot: { "Tentacolo": "tutti" } },
    { n: "Supernova", c: 6, d: "4P", ca: 10, fin: true, q: "sempre", note: "MOSSA FINALE (10 cariche, tutto il turno): si fa cadere addosso un fascio di luce, si raggomitola come una piccola supernova ed esplode su tutta l'arena. Chi schiva prende metà danno." }
  ],
  evoc: [{ k: "bollacrono", n: "Bolla radiante", pv: 15, q: "sempre", note: "imprigiona lo Slayer colpito da una sfera del teletrasporto; 15 danni per liberarlo." }],
  mod: { "Ala": { DES: -2, per: 1 } },
  rottura: {
    "Testa": "Perde il Fascio radiante.",
    "Ala": "−2 DES per ogni ala rotta (−4 con tutte e due).",
    "Tentacolo": "Con 2 tentacoli rotti perde la Presa; con tutti e 4 rotti perde anche l'Onda d'urto radiante.",
    "Coda": "I leggeri fanno 2 danni in meno per dado."
  }
};

PL_COMB["Thrax"] = {
  pa: 6, mov: 8, movFuria: 2,
  stati: "Token oscuri. La Presa può Stordire.",
  leggeri: "colpo di zampa, morso", pesanti: "doppio colpo di zampe, colpo di coda",
  note: [
    "Leggendario: parte con 3 cariche, ne tiene fino a 10; la mossa finale ne costa 10.",
    "Scia di oscurità: chi tocca la scia viene teletrasportato subito accanto al Thrax e prende 3 token oscuri (in tutto, per ogni volta che la tocca).",
    "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."
  ],
  speciali: [
    { n: "Presa", c: 2, d: "P", q: "sempre", note: "Afferra uno Slayer: tiro salvezza FOR CD 13. Se fallisce, finisce a terra Stordito e prende 3 token oscuri.", rot: { "Testa": "perde" } },
    { n: "Attacco di falci", c: 3, d: "L", colpi: 3, q: "sempre", note: "Infila un arto in un piccolo portale: si aprono portali vicino a ogni Slayer, da cui vengono trafitti più volte. Tira per ogni Slayer; ogni colpo si schiva a parte.", rot: { "Zampa": "min2" } },
    { n: "Scia di oscurità", c: 4, d: "", q: "sempre", note: "Carica più volte attraverso la mappa senza colpire nessuno, ma lascia una scia oscura a terra (vedi nota).", rot: { "Coda": "perde" } },
    { n: "Tuffo divoratore", c: 2, d: "2P", q: "sempre", note: "Sparisce dalla mappa e ricompare dall'alto con la bocca spalancata, mordendo gli Slayer sotto di lui." },
    { n: "Implosione di oscurità", c: 3, d: "2P", q: "sempre", note: "Si raggomitola, carica l'aether oscuro dentro di sé ed esplode: un'esplosione oscura tutto intorno." },
    { n: "Tuffo dell'ombra", c: 6, d: "4P", ca: 10, fin: true, q: "sempre", note: "MOSSA FINALE (10 cariche, tutto il turno): entra nella pozza d'oscurità dove sono gli Slayer e ne fa uscire una sua copia gigantesca, che si tuffa nell'arena ed esplode. Chi schiva prende metà danno." }
  ],
  mod: { "Zampa": { DES: -1, per: 1, dopo: 2 } },
  rottura: {
    "Testa": "Perde la Presa.",
    "Zampa": "Con 2 zampe rotte perde l'Attacco di falci; ogni zampa rotta dopo le prime 2 dà −1 DES (fino a −4).",
    "Coda": "Perde la Scia di oscurità."
  }
};

/* Portale oscuro: la mossa di tutti i Behemoth oscuri */
const PL_PORTALE_OSCURO = { n: "Portale oscuro", c: 1, d: "", q: "sempre", note: "Entra in un portale oscuro e ricompare da un altro punto del campo. Il primo attacco appena uscito ha vantaggio." };

/* Varianti: stessa logica del Behemoth base; sost = parole da cambiare in tutta la scheda */
function plVariante(base, diff, sost){
  var j = JSON.stringify(PL_COMB[base]);
  if(sost) for(var a in sost) j = j.split(a).join(sost[a]);
  var o = JSON.parse(j); for(var k in diff) o[k] = diff[k]; return o;
}
PL_COMB["Quillshot Fiammeggiante"] = plVariante("Quillshot", { stati: "Token ardenti." }, { "Zannata frenetica": "Zannata ardente", "Una zannata rabbiosa: chi viene colpito subisce Frenesia.": "Una zannata rovente: dà 1 token ardente in più." });
PL_COMB["Nayzaga Statico"] = plVariante("Nayzaga", {});
PL_COMB["Nayzaga Foscomanto"] = plVariante("Nayzaga", { stati: "Token oscuri." }, { "Torrette minori": "Torrette oscure", "Torretta minore": "Torretta oscura", "sfera elettrica": "sfera oscura" });
PL_COMB["Nayzaga Foscomanto"].note = ["Si muove con i portali oscuri.", "Spara gli aculei della schiena in alto: si piantano a terra come torrette oscure.", "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche.", "Non ha attacchi finali."];
PL_COMB["Nayzaga Foscomanto"].speciali = [
  PL_PORTALE_OSCURO,
  PL_COMB["Nayzaga Foscomanto"].speciali[0],
  { n: "Carica doppia", c: 6, d: "P", colpi: 4, q: "sempre", note: "Tutto il turno, dura un round: entra in un portale e ne apre due. Da uno esce lui, dall'altro un clone oscuro: caricano gli Slayer, poi spariscono di nuovo e ripetono. Ogni carica si schiva a parte." },
  PL_COMB["Nayzaga Foscomanto"].speciali[4]
];
/* testa rotta: perde la Carica doppia, non le torrette (25/11) */
delete PL_COMB["Nayzaga Foscomanto"].speciali[1].rot;
PL_COMB["Nayzaga Foscomanto"].speciali[2].rot = { "Testa": "perde" };
PL_COMB["Nayzaga Foscomanto"].rottura = Object.assign({}, PL_COMB["Nayzaga Foscomanto"].rottura, { "Testa": "Perde la Carica doppia." });
PL_COMB["Nayzaga Foscomanto"].evoc = PL_COMB["Nayzaga Foscomanto"].evoc.filter(function(e){ return e.k !== "madre"; });
PL_COMB["Drask Tuonante"] = plVariante("Drask", {});
PL_COMB["Drask Foscomanto"] = plVariante("Drask", { stati: "Token oscuri." });
PL_COMB["Drask Foscomanto"].note = ["Si muove con i portali oscuri.", "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche.", "Non ha attacchi finali."];
PL_COMB["Drask Foscomanto"].speciali = [
  Object.assign({}, PL_PORTALE_OSCURO, { rot: { "Testa": "perde" } }),
  { n: "Raggio di oscurità", c: 2, d: "2P", q: "sempre", note: "Spara dalla bocca un raggio di oscurità dritto davanti a sé." },
  { n: "Esplosione oscura", c: 3, d: "2P", q: "sempre", note: "Metà turno: si carica di energia oscura ed esplode. Chiunque sia nei paraggi prende il danno." }
];
PL_COMB["Drask Foscomanto"].rottura = Object.assign({}, PL_COMB["Drask Foscomanto"].rottura, { "Testa": "Perde il Portale oscuro." });
PL_COMB["Charrogg Spinofiamma"] = plVariante("Charrogg", {});
PL_COMB["Charrogg Sporizzato"] = plVariante("Charrogg", { stati: "Token terrestri." }, { "Sacca magmatica": "Sacca velenifera", "Getti di fiamme": "Getti di spore", "getto di fiamme": "getto di spore" });
PL_COMB["Hellion Magmatico"] = plVariante("Hellion", {});
PL_COMB["Pangar Gelovelo"] = plVariante("Pangar", {});
PL_COMB["Boreus Alboreo"] = plVariante("Boreus", { stati: "Token radianti. Stordito solo col Pesante (carica), da infuriato e aethercaricato.", scudo: false, scudoSpeciale: null }, { "minion glaciali": "minion radianti", "Minion glaciale": "Minion radiante" });
/* l'Alboreo non ha la corazza: salta e si tuffa, poi può riavvolgere il tempo */
PL_COMB["Boreus Alboreo"].speciali = [
  PL_COMB["Boreus Alboreo"].speciali[1],
  { n: "Tuffo radiante", c: 4, d: "3P", q: "entrambi", fin: true, note: "Salta altissimo e si tuffa schiantandosi a terra. Se non colpisce nessuno, per 1 round gli Slayer lo attaccano con vantaggio." },
  { n: "Riavvolgimento", c: 2, d: "3P", q: "sempre", note: "Torna indietro nel tempo: rifà il salto al contrario fino al punto da cui era partito e colpisce di nuovo chi è sul percorso." }
];
PL_COMB["Kharabak Regina"] = plVariante("Kharabak", {});
PL_COMB["Kharabak Regina"].speciali = [
  PL_COMB["Kharabak"].speciali[1],
  { n: "Evocazione minion", c: 2, d: "", q: "sempre", note: "Evoca 1D6 larve di Kharabak da 20 PV ciascuna." },
  { n: "Getto velenoso", c: 2, d: "P", q: "sempre", note: "Dall'addome spara un getto di aether che diventa viticci: se colpisce uno Slayer lo blocca dov'è (tiro salvezza FOR CD 13 per liberarsi); se manca, lascia per un round una zona di viticci che blocca chi ci entra.", rot: { "Coda": "perde" } }
];
/* la coda è l'addome (ovopositore): rotto, niente Getto velenoso e niente malus ai pesanti (25/11) */
PL_COMB["Kharabak Regina"].rotP = {};
PL_COMB["Kharabak Regina"].rottura = Object.assign({}, PL_COMB["Kharabak Regina"].rottura, { "Coda": "È l'addome: perde il Getto velenoso." });
PL_COMB["Kharabak Regina"].evoc = [{ k: "larva", n: "Larva", pv: 20, crea: "1D6", q: "sempre", note: "attacca col dado leggero." }];

PL_COMB["Koshai Alboreo"] = plVariante("Koshai", { stati: "Token radianti.", cornaTesta: null, cornaSuTesta: "Corna", rotL: {}, rotP: { "Testa": -2 } });
PL_COMB["Koshai Alboreo"].note = PL_COMB["Koshai Alboreo"].note.map(function(x){ return /^Le corna compaiono/.test(x) ? "Ha sempre le corna, anche quando non è aethercaricato." : x; });
PL_COMB["Koshai Alboreo"].note = PL_COMB["Koshai Alboreo"].note.filter(function(x){ return !/viticci/.test(x); });
PL_COMB["Koshai Alboreo"].evoc = [{ k: "scudoluce", n: "Scudo di luce", pv: 30, q: "sempre", note: "tiene fermo lo Slayer imprigionato finché non viene rotto." }];
PL_COMB["Koshai Alboreo"].speciali = [
  { n: "Riavvolgimento", c: 2, d: "2P", q: "sempre", note: "Torna indietro nel tempo fino al punto dove si trovava il round prima, colpendo chi c'è sul percorso." },
  { n: "Scudo di luce", c: 2, d: "", q: "sempre", note: "Come il Rezakiri: imprigiona uno Slayer in uno scudo di energia da 30 PV; finché non si rompe non può muoversi.", rot: { "Corna": "perde" } },
  { n: "Raggi radianti", c: 2, d: "P", colpi: 3, q: "sempre", note: "Spara raggi di luce dalla coda, uno dopo l'altro. Ognuno si schiva a parte.", rot: { "Coda": "perde" } }
];
PL_COMB["Koshai Alboreo"].rottura = {
  "Testa": "I pesanti fanno 2 danni in meno per dado.",
  "Zampa": "−1 DES per ogni zampa rotta (−4 con tutte e quattro).",
  "Coda": "Perde i Raggi radianti.",
  "Corna": "Perde lo Scudo di luce."
};

PL_COMB["Koshai Foscomanto"] = plVariante("Koshai", { stati: "Token oscuri.", cornaTesta: null, cornaSuTesta: "Corna", rotL: {}, rotP: { "Testa": -2 } });
PL_COMB["Koshai Foscomanto"].note = PL_COMB["Koshai Foscomanto"].note.map(function(x){ return /^Le corna compaiono/.test(x) ? "Ha sempre le corna, anche quando non è aethercaricato." : x; });
PL_COMB["Koshai Foscomanto"].note = PL_COMB["Koshai Foscomanto"].note.filter(function(x){ return !/viticci/.test(x); });
PL_COMB["Koshai Foscomanto"].speciali = [
  { n: "Bombe oscure", c: 2, d: "", q: "sempre", note: "Fa comparire 1D8 piccole bombe oscure (10 PV ciascuna). Detonano dopo 3 round: se non vengono distrutte, gli Slayer lì vicino restano a 1 PV.", rot: { "Corna": "perde" } },
  { n: "Palle di oscurità", c: 2, d: "P", q: "sempre", note: "Spara una palla di oscurità a distanza.", rot: { "Coda": "perde" } },
  PL_PORTALE_OSCURO
];
PL_COMB["Koshai Foscomanto"].evoc = [
  { k: "bomba", n: "Bomba oscura", pv: 10, crea: "1D8", q: "sempre", cariche: 3, piena: "ESPLODE: gli Slayer vicini restano a 1 PV", note: "segna 1 carica a ogni round; alla terza esplode. Distruggila prima." }
];
PL_COMB["Koshai Foscomanto"].rottura = {
  "Testa": "I pesanti fanno 2 danni in meno per dado.",
  "Zampa": "−1 DES per ogni zampa rotta (−4 con tutte e quattro).",
  "Coda": "Perde le Palle di oscurità.",
  "Corna": "Perde le Bombe oscure."
};

/* Riftstalker: portale oscuro, dimensione oscura, caduta mortale */
PL_COMB["Riftstalker"] = {
  pa: 6, mov: 8, movFuria: 2,
  stati: "Token oscuri.",
  leggeri: "artigliata, morso", pesanti: "spazzata laterale, colpo di coda girando su se stesso",
  note: [
    "Dimensione oscura: una bolla che imprigiona gli Slayer per 3 round. Dentro attacca come vuole insieme ai suoi cloni: gli Slayer devono trovare e colpire quello vero e fargli almeno 30 danni per romperla. Se ci riescono, per 1 round gli Slayer lo attaccano con vantaggio.",
    "Furia al 75% e al 30% dei PV; si aethercarica spendendo 5 cariche."
  ],
  rotL: { "Coda": -2 }, rotP: { "Testa": -2 },
  speciali: [
    PL_PORTALE_OSCURO,
    { n: "Dimensione oscura", c: 4, d: "", q: "sempre", note: "Crea una bolla oscura che imprigiona gli Slayer per 3 round, piena di cloni. Crealo nelle Evocazioni per contare i 30 danni al Riftstalker vero." },
    { n: "Colpi dei cloni", c: "—", d: "L", colpiDado: "1D4", q: "sempre", note: "Dentro la Dimensione oscura, a ogni round: 1D4 cloni attaccano. Ogni colpo si schiva a parte." },
    { n: "Caduta mortale", c: 6, d: "P", colpi: 3, q: "sempre", note: "Tutto il turno: apre un portale sotto e uno sopra di sé e precipita senza sosta, sbucando da una parte all'altra della mappa addosso agli Slayer. Dura un round intero: gli Slayer devono schivarlo di continuo." }
  ],
  evoc: [{ k: "dimensione", n: "Dimensione oscura", pv: 30, q: "sempre", cariche: 3, piena: "la dimensione si chiude da sola (3 round)", distrutta: "Dimensione rotta: per 1 round gli Slayer attaccano il Riftstalker con vantaggio.", note: "segna 1 carica a round; 30 danni al Riftstalker vero la rompono." }],
  mod: { "Zampa": { DES: -1, per: 1 } },
  rottura: {
    "Testa": "I pesanti fanno 2 danni in meno per dado.",
    "Zampa": "−1 DES per ogni zampa rotta (−4 con tutte e quattro).",
    "Coda": "I leggeri fanno 2 danni in meno per dado."
  }
};
PL_COMB["Riftstalker Sopravvissuto"] = plVariante("Riftstalker", {});

PL_COMB["Skarn Algente"] = plVariante("Skarn", { stati: "Token glaciali." }, { "Armatura/Dorso": "Armatura/Dorso di ghiaccio", "Vortice di roccia": "Vortice glaciale", "Macigno": "Macigno ghiacciato", "scudi di roccia": "scudi di ghiaccio" });
PL_COMB["Skarn Fortificato"] = plVariante("Skarn", {});
/* il Fortificato fa più danno col vortice */
PL_COMB["Skarn Fortificato"].speciali.forEach(function(x){ if(x.n === "Risucchio del vortice") x.d = "3P"; });
PL_COMB["Rezakiri Fiammeggiante"] = plVariante("Rezakiri", { stati: "Token ardenti." }, { "Pioggia radiante": "Pioggia di fiamme", "piccole sfere di luce": "piccole palle di fuoco" });
/* il Fiammeggiante non ha lo scudo di luce: al suo posto fa cadere meteore di fuoco */
PL_COMB["Rezakiri Fiammeggiante"].evoc = [];
PL_COMB["Rezakiri Fiammeggiante"].speciali = PL_COMB["Rezakiri Fiammeggiante"].speciali.map(function(x){
  if(x.n !== "Scudo di luce") return x;
  return { n: "Meteore di fuoco", c: 6, d: "4D8", q: "sempre", note: "Tutto il turno: fa piovere su un'area una sequela di palle di fuoco. Fanno particolarmente male: 4D8 a ogni Slayer colpito nell'area." };
});
PL_COMB["Valomyr Regnante"] = plVariante("Valomyr", {});
PL_COMB["Shrowd Spargisangue"] = plVariante("Shrowd", {}, {
  "una sola grande bomba oscura da 50 PV": "una sola grande bomba oscura da 100 PV",
  "nell'oscurità per 2 round": "nell'oscurità per 4 round",
  "finisce solo dopo i 2 round": "finisce solo dopo i 4 round"
});
/* lo Spargisangue è più forte: bomba da 100 PV, bolla di 4 round */
PL_COMB["Shrowd Spargisangue"].evoc.forEach(function(e){ if(e.k === "bomba") e.pv = 100; });

PL_COMB["Gnasher Algente"] = plVariante("Gnasher", { stati: "Token glaciali." });
PL_COMB["Gnasher Algente"].speciali = [
  { n: "Morso gelante", c: 1, d: "P", q: "sempre", note: "Un morso gelido: dà 1 token glaciale in più.", rot: { "Testa": "perde" } },
  { n: "Palla di ghiaccio", c: 2, d: "2L", q: "sempre", note: "Con un colpo di coda scaglia una palla di ghiaccio a distanza." },
  PL_COMB["Gnasher"].speciali[2]
];
PL_COMB["Gnasher Algente"].rottura = Object.assign({}, PL_COMB["Gnasher"].rottura, { "Testa": "Perde il Morso gelante." });
PL_COMB["Gnasher Fiammeggiante"] = plVariante("Gnasher", { stati: "Token ardenti." });
PL_COMB["Gnasher Fiammeggiante"].speciali = [
  { n: "Morso ardente", c: 1, d: "P", q: "sempre", note: "Un morso rovente: dà 1 token ardente in più.", rot: { "Testa": "perde" } },
  { n: "Codata fiammante", c: 2, d: "L", colpi: 3, q: "sempre", note: "Picchia la coda a terra: ogni colpo manda un'onda d'urto di fiamme fino agli Slayer. Ogni onda si schiva a parte." },
  { n: "Zampate di fuoco", c: 2, d: "L", colpi: 2, q: "sempre", note: "Picchia a terra con la zampa destra e poi con la sinistra: ogni zampata rilascia una palla di fuoco. Ognuna si schiva a parte." }
];
PL_COMB["Gnasher Fiammeggiante"].rottura = Object.assign({}, PL_COMB["Gnasher"].rottura, { "Testa": "Perde il Morso ardente." });

PL_COMB["Shrike Magno"] = plVariante("Shrike", {});

PL_COMB["Sahvyt 2.0"] = plVariante("Sahvyt", {}, {
  "lascia a terra 2 falciate elettriche": "lascia a terra 2 falciate elettriche lunghe il doppio",
  "Scatta per 6 quadretti": "Scatta per 12 quadretti",
  "Lancia davanti a sé un'onda d'urto folgorante: chi è davanti a lui deve schivarla.": "Lancia un'onda d'urto folgorante a 360°, tutto intorno a sé: chi è vicino deve schivarla."
});

PL_COMB["Alyra Primo"] = plVariante("Alyra", { stati: "Token dell'elemento del raggio (a caso) o radianti." });
PL_COMB["Alyra Primo"].note = PL_COMB["Alyra Primo"].note.filter(function(x){ return !/Glifi/.test(x); });
PL_COMB["Alyra Primo"].evoc = [];
PL_COMB["Alyra Primo"].speciali = [
  PL_COMB["Alyra"].speciali[0],
  { n: "Raggio elementale", c: 2, d: "2P", q: "sempre", elemCasuale: true, note: "Spara davanti a sé un raggio laser contro uno Slayer, di un elemento a caso (il sito lo tira insieme ai danni): dà i token di quell'elemento.", rot: { "Testa": "perde" } },
  PL_COMB["Alyra"].speciali[2]
];
PL_COMB["Alyra Primo"].rottura = Object.assign({}, PL_COMB["Alyra Primo"].rottura, { "Testa": "Perde il Raggio elementale." });

PL_COMB["Yondrake Tuonante"] = plVariante("Yondrake", {}, {
  "prende 1 token folgorante in più": "prende 2 token folgoranti in più",
  "prendono 1 token folgorante.": "prendono 2 token folgoranti."
});
PL_COMB["Noctylume Foscomanto"] = plVariante("Noctylume", { stati: "Token oscuri." });
PL_COMB["Noctylume Foscomanto"].speciali = [
  { n: "Presa appiccicosa", c: 1, d: "L", q: "sempre", note: "Colpisce uno Slayer con la lingua, lo afferra e lo trascina vicino a sé: tiro salvezza FOR CD 13 per liberarsi." },
  { n: "Raggio oscuro", c: 2, d: "2P", q: "sempre", note: "Dalla protuberanza sulla testa spara un raggio oscuro contro uno Slayer.", rot: { "Antenna": "perde" } },
  { n: "Nuoto umbroso", c: 2, d: "L", q: "sempre", note: "Apre un portale nel terreno e ci nuota dentro per 2 round, con velocità doppia: lascia una scia oscura che fa danno a chi le si mette davanti." }
];
PL_COMB["Noctylume Foscomanto"].rottura = Object.assign({}, PL_COMB["Noctylume"].rottura, { "Antenna": "Perde il Raggio oscuro." });

/* 24/11: niente più attacchi finali né speciali legati agli stati (tranne le mosse finali dei leggendari).
   Ogni speciale con un costo in punti azione si usa quando si vuole, pagando 1 carica.
   Restano legati agli stati solo gli effetti passivi (—), come i getti del Charrogg o la lava dell'Hellion. */
(function(){
  Object.keys(PL_COMB).forEach(function(nome){
    if(PL_TAGLIA[nome] === "leggendaria") return;
    (PL_COMB[nome].speciali || []).forEach(function(a){
      if(typeof a.c !== "number") return;
      a.q = "sempre";
      if(a.fin){ delete a.fin; if(a.note) a.note = a.note.replace(/ ?Se non colpisce nessuno, per 1 round gli Slayer lo attaccano con vantaggio\.?/, ""); }
    });
    var sc = PL_COMB[nome];
    if(sc.note) sc.note = sc.note.filter(function(x){ return !/^Non ha attacchi finali/.test(x); });
  });
})();

/* Speciali che creano evocazioni: quando li usi, la Plancia le mette in campo da sola */
(function(){
  var lega = { "Evocazione minion": ["minion", "lupo", "larva"], "Torrette minori": ["torr"], "Torrette oscure": ["torr"], "Torretta madre": ["madre"],
    "Recinto di tuono": ["recinto"], "Rocce sospese": ["roccia"], "Viticci": ["viticcio"], "Scudo di luce": ["scudoluce"],
    "Bombe oscure": ["bomba"], "Bomba oscura": ["bomba"], "Muro di pietra": ["muro"], "Muri di terra": ["muro"],
    "Corazza radiante": ["bolla"], "Scaglie esplosive": ["scaglia"], "Glifi elementali": ["glifo"], "Codata traumatica": ["sfera"], "Codata germoglio": ["viticcio"], "Chiamata d'aiuto": ["rinforzo"], "Pugno nella terra": ["pugno"], "Zone di veleno": ["veleno"], "Radici giganti": ["radice"], "Dimensione oscura": ["dimensione"], "Clone oscuro": ["clone"], "Torre annebbiante": ["globo"], "Mini vulcano": ["vulcano"] };
  Object.keys(PL_COMB).forEach(function(nome){
    var sc = PL_COMB[nome], chiavi = (sc.evoc || []).map(function(e){ return e.k; });
    (sc.speciali || []).forEach(function(a){
      if(a.evoca || !lega[a.n]) return;
      var k = lega[a.n].filter(function(x){ return chiavi.indexOf(x) >= 0; })[0];
      if(k){ if(a === PL_PORTALE_OSCURO) return; a.evoca = k; }
    });
  });
})();

/* corna sopra la testa (25/11): il mirato sulla testa rompe prima le corna e poi la testa (mirato della testa ×1,5, diviso a metà) */
[["Stormclaw", "Corna"], ["Valomyr", "Corno"], ["Valomyr Regnante", "Corno"], ["Yondrake", "Corna"], ["Yondrake Tuonante", "Corna"],
 ["Noctylume", "Antenna"], ["Noctylume Foscomanto", "Antenna"], ["Quillshot", "Zanne"], ["Quillshot Fiammeggiante", "Zanne"]].forEach(function(x){ PL_COMB[x[0]].cornaSuTesta = x[1]; });
["Embermane", "Fenroar", "Koshai Alboreo", "Koshai Foscomanto", "Stormclaw", "Valomyr", "Valomyr Regnante", "Yondrake", "Yondrake Tuonante", "Noctylume", "Noctylume Foscomanto", "Quillshot", "Quillshot Fiammeggiante"].forEach(function(n){
  var c = PL_COMB[n]; c.note = (c.note || []).concat(["I colpi mirati alla testa rompono prima " + ({ Corno: "il corno", Corna: "le corna", Antenna: "l'antenna", Zanne: "le zanne" })[c.cornaSuTesta] + " e poi la testa. Lacerante e stordente vanno sempre alla testa."]);
});

/* SPECIALI RADDOPPIATI (22/12): le schede qui sopra tengono i dadi di prima; questo blocco li aggiorna, una volta sola.
   - speciali a colpo singolo (e gli effetti collegati in dadi pesanti, come il Risucchio): dadi raddoppiati, +2 dadi a livello;
   - leggendari: dadi raddoppiati, +1 dado a livello; la mossa finale passa da 4 a 6 dadi;
   - restano com'erano gli speciali a più colpi, quelli con dadi fissi (1D4, 4D8…) e gli altri effetti collegati. */
Object.keys(PL_COMB).forEach(function(nome){
  var legg = PL_TAGLIA[nome] === "leggendaria";
  (PL_COMB[nome].speciali || []).forEach(function(a){
    var m = /^(\d*)([LP])$/.exec(a.d || "");
    if(!m || a.perLv || a.colpi > 1 || a.colpiDado || a.colpiParte || a.colpiEvoc || a.colpiFuria || a.cura) return;
    if(typeof a.c !== "number" && m[2] !== "P") return;
    var n = parseInt(m[1] || "1", 10);
    a.d = (a.fin ? 6 : n * 2) + m[2]; a.perLv = legg ? 1 : 2;
  });
});
