/* Plancia Behemoth: dati di combattimento (attacchi, stati, PV delle parti, stordimento).
   Usati da js/plancia-combattimento.js. I Behemoth senza scheda qui usano solo le regole generali
   (PV delle parti in percentuale e soglie di stordimento).

   Campi della scheda di un Behemoth (PL_COMB["Nome"]):
     cat      = categoria di Zzago (es. "Colosso", vedi PL_CATEGORIE)
     pa       = punti azione per turno
     mov      = movimento in quadretti
     stati    = stati che infligge agli Slayer
     fren     = true se causa Frenesia
     note     = righe di comportamento (quando si infuria, quando si carica…)
     perc     = percentuali dei PV delle parti, se diverse da quelle generali: { "Testa": {mir:25, lac:20} }
     attacchi = [{ n: nome, c: costo in punti azione, d: dadi, q: quando ("sempre", "furia", "aether", "entrambi"),
                   fin: true se è l'attacco finale (se fallisce, il Behemoth resta scoperto), note }]
     scudo    = true (scudo su tutte le parti) oppure ["Testa","Coda"] (solo quelle parti)
     mod      = effetti delle rotture sulle statistiche, contati dalla Plancia:
                { "Parte": { FOR: -2, DES: -2, mov: -2 oppure "meta" } }
     movFuria = quadretti in più da infuriato
     negli attacchi, colpi = numero di colpi (ognuno si tira e si schiva a parte); colpiFuria = colpi da infuriato
     evoc     = cose che il Behemoth crea in campo (torrette, globi…), con i loro PV:
                [{ k, n: nome, pv, crea: quante ne crea, q: quando, cariche: n, piena: "cosa succede",
                   spegneAether: true se distruggerla interrompe l'aethercarica, distrutta: "cosa succede", note }]
     negli attacchi, rot = { "Parte": "perde" | "meta" | numero } → se la parte è rotta l'attacco
                non si può usare, fa metà danno, oppure ha quel malus ai danni
     rottura  = { "Nome parte": "effetto quando si rompe" } */

/* Colori dei tre tipi di attacco: diversi da quelli degli elementi (Folgorante, Ardente, Glaciale) */
const PL_COLORI = { mir: "#f2e49b", lac: "#ffb27a", sto: "#5b78ff", scudo: "#dfe8ef" };
const PL_TIPI = [
  { k: "mir", nome: "Mirato" },
  { k: "lac", nome: "Lacerante" }
];

/* Regola generale (23/11): PV di ogni parte = 15% dei PV totali per il mirato, 10% per il lacerante, per eccesso. */
const PL_PERC_DEF = { testa: { mir: 15, lac: 10 }, altro: { mir: 15, lac: 10 } };

/* Scudo di ogni parte quando il Behemoth è aethercaricato (se la sua scheda lo prevede) */
const PL_SCUDO = 15;

const PL_CATEGORIE = {
  "Colosso": { mov: 10, nota: "Si muove al massimo di 10 quadretti per turno." },
  "Canidi": { mov: 8, nota: "Si muovono di 8 quadretti; sotto il 50% dei PV diventano più veloci." },
  "Salamandre": { mov: 8, nota: "Si muovono di 8 quadretti; da infuriate 2 in più." },
  "Rapaci": { mov: 6, nota: "6 punti azione; da infuriati diventano molto più veloci." }
};

const PL_COMB = {
  "Boreus": {
    cat: "Colosso", pa: 4, mov: 10,
    stati: "Ghiacciato / Ibernato (con i token). Stordito solo con la Carica, da infuriato e aethercaricato.",
    fren: false,
    scudo: true,
    note: [
      "Non si infuria prima del 50% dei PV.",
      "Tra l'80% e il 70% dei PV si aethercarica da solo.",
      "Al 50% dei PV: infuriato e aethercaricato insieme per 4 round."
    ],
    attacchi: [
      { n: "Incornata", c: 1, d: "1D8", q: "sempre" },
      { n: "Zampata", c: 1, d: "1D8", q: "sempre", note: "Con le zampe posteriori." },
      { n: "Spazzata laterale", c: 1, d: "1D8", q: "sempre", note: "Colpo di coda.", rot: { "Coda": "meta" } },
      { n: "Carica", c: 1, d: "1D12", q: "sempre", note: "Da infuriato e aethercaricato può Stordire." },
      { n: "Richiamo", c: 1, d: "", q: "sempre", note: "Evoca piccoli minion glaciali con pochissimi PV." },
      { n: "Carica glaciale", c: 2, d: "2D8", q: "aether" },
      { n: "Schianto dal pilastro", c: 4, d: "4D10", q: "entrambi", fin: true, note: "Si lancia in alto da un pilastro di ghiaccio e si schianta. Se non colpisce nessuno, resta scoperto per 1 round." }
    ],
    mod: { "Testa": { FOR: -2 }, "Zampa posteriore": { mov: "meta" } },
    rottura: {
      "Testa": "−2 FOR.",
      "Zampa posteriore": "Velocità dimezzata per 2 round (può ancora pestare).",
      "Coda": "Spazzata laterale: 1 quadretto in meno di portata e metà danno."
    }
  },
  "Frostwülf": {
    cat: "Canidi", pa: 6, mov: 8,
    stati: "Token glaciali (Ghiacciato / Ibernato).",
    fren: false,
    note: [
      "Ogni attacco costa 1 punto azione: fino a 6 attacchi per turno.",
      "Sotto il 50% dei PV: infuriato e aethercaricato per 4 round, movimento 12 e il morso dà 2 token glaciali.",
      "Non ha attacchi finali: non resta mai scoperto."
    ],
    attacchi: [
      { n: "Zampata", c: 1, d: "1D4", q: "sempre" },
      { n: "Morso", c: 1, d: "1D6", q: "sempre" },
      { n: "Spazzata laterale", c: 1, d: "1D4", q: "sempre", rot: { "Coda": "perde" } },
      { n: "Carica", c: 1, d: "1D6", q: "sempre" },
      { n: "Carica glaciale", c: 1, d: "1D10", q: "entrambi", note: "Una carica più forte." }
    ],
    mod: { "Zampa": { DES: -2 } },
    rottura: {
      "Testa": "Il morso non dà più token.",
      "Zampa": "−2 DES; la Carica arriva a metà distanza.",
      "Coda": "Perde la Spazzata laterale."
    }
  },
  "Pangar": {
    cat: "Colosso", pa: 4, mov: 10,
    stati: "Token glaciali (Ghiacciato / Ibernato).",
    fren: false,
    scudo: ["Testa", "Coda"],
    note: [
      "Da aethercaricato: scudo da 15 PV solo su testa e coda, non sulle zampe.",
      "Al 50% dei PV: infuriato e aethercaricato insieme per 4 round."
    ],
    attacchi: [
      { n: "Testata", c: 1, d: "1D8", q: "sempre", rot: { "Testa": "perde" } },
      { n: "Zampata", c: 1, d: "1D8", q: "sempre", rot: { "Zampa posteriore": -3 } },
      { n: "Spazzata laterale", c: 1, d: "1D8", q: "sempre", rot: { "Coda": "perde" } },
      { n: "Carica", c: 1, d: "1D12", q: "sempre" },
      { n: "Caricata rotolata", c: 2, d: "2D8", q: "aether", note: "Al posto della carica si arrotola e rotola addosso a uno Slayer." },
      { n: "Caricata rotolata furiosa", c: 4, d: "4D10", q: "entrambi", fin: true, note: "Si arrotola a riccio e rotola per la mappa per colpire più Slayer possibile. Se non colpisce nessuno, resta scoperto per 1 round." }
    ],
    rottura: {
      "Testa": "Più facile da stordire e perde la Testata.",
      "Zampa posteriore": "Le zampate fanno 3 danni in meno.",
      "Coda": "Perde la Spazzata laterale."
    }
  },
  "Skraev": {
    cat: "Rapaci", pa: 6, mov: 6,
    stati: "Token glaciali (Ghiacciato / Ibernato).",
    fren: false,
    note: [
      "Da infuriato è molto più veloce: movimento 10.",
      "Al 50% dei PV: infuriato e aethercaricato insieme per 4 round.",
      "Non ha attacchi finali: non resta mai scoperto."
    ],
    attacchi: [
      { n: "Artigliata", c: 1, d: "1D6", q: "sempre", rot: { "Zampa": "perde" } },
      { n: "Beccata", c: 1, d: "1D6", q: "sempre" },
      { n: "Spazzata d'ala", c: 1, d: "1D6", q: "sempre" },
      { n: "Carica (planata)", c: 1, d: "1D8", q: "sempre" },
      { n: "Getto d'ala", c: 1, d: "1D6", q: "sempre", note: "A distanza: lancia una piuma-lama che attraversa un lungo tratto della mappa in linea retta." },
      { n: "Tornado di ghiaccio", c: 4, d: "2D10", q: "sempre", note: "Colpisce tutti gli Slayer nell'area del tornado." },
      { n: "Globo di ghiaccio", c: 2, d: "", q: "entrambi", note: "Crea un globo di ghiaccio con 20 PV. Raggio 10 quadretti: chi è dentro non vede e tira con svantaggio a tutto, anche a schivare. Sparisce quando i PV arrivano a 0." }
    ],
    evoc: [{ k: "globo", n: "Globo di ghiaccio", pv: 20, q: "entrambi", note: "raggio 10 quadretti, dentro si tira con svantaggio a tutto." }],
    rottura: {
      "Testa": "−2 a colpire con la Beccata.",
      "Ala": "Non può più volare: gli Slayer lo schivano più facilmente (CD per Schivare −2).",
      "Zampa": "Perde l'Artigliata.",
      "Coda": "Non può più virare in volo: la planata va solo in linea retta."
    }
  },
  "Charrogg": {
    cat: "Salamandre", pa: 6, mov: 8,
    stati: "Token ardenti.",
    fren: false,
    perc: { "Sacca magmatica": { mir: 5, lac: 1 } },
    note: [
      "Da infuriato si muove di 2 quadretti in più.",
      "Da aethercaricato: da sopra ogni zampa esce un getto di fiamme. Chi passa vicino deve schivare ogni volta. I getti restano finché resta carico o finché non si rompe la sacca da cui escono.",
      "Al 50% dei PV: infuriato e aethercaricato insieme per 4 round.",
      "Non ha attacchi finali: non resta mai scoperto."
    ],
    attacchi: [
      { n: "Morso", c: 1, d: "1D6", q: "sempre" },
      { n: "Zampata", c: 1, d: "1D6", q: "sempre" },
      { n: "Spazzata laterale", c: 1, d: "1D6", q: "sempre" },
      { n: "Colpo di coda", c: 1, d: "1D8", q: "sempre", note: "Sul posto: colpisce chi gli sta intorno.", rot: { "Coda": "perde" } },
      { n: "Getti di fiamme", c: "—", d: "1D6", q: "aether", note: "Non costano punti azione: sono sempre attivi. Un tiro per schivare ogni volta che uno Slayer passa vicino a un getto." }
    ],
    movFuria: 2,
    mod: { "Testa": { FOR: -2 }, "Zampa": { mov: -2 } },
    rottura: {
      "Testa": "−2 FOR nei colpi diretti.",
      "Sacca magmatica": "Il getto di fiamme di quella zampa si spegne.",
      "Zampa": "Si muove di 2 quadretti in meno.",
      "Coda": "Perde il Colpo di coda."
    }
  },
  "Embermane": {
    cat: "Canidi", pa: 6, mov: 8,
    stati: "Token ardenti.",
    fren: false,
    note: [
      "Ogni attacco base costa 1 punto azione.",
      "Sotto il 50% dei PV: infuriato e aethercaricato per 4 round, e diventa più veloce (movimento 12).",
      "Non ha attacchi finali: non resta mai scoperto."
    ],
    attacchi: [
      { n: "Morso", c: 1, d: "1D6", q: "sempre" },
      { n: "Zampata", c: 1, d: "1D4", q: "sempre" },
      { n: "Spazzata laterale", c: 1, d: "1D4", q: "sempre", rot: { "Coda": "perde" } },
      { n: "Carica", c: 1, d: "1D6", q: "sempre", note: "Da infuriato usa la Carica furiosa.", rot: { "Corno": "meta" } },
      { n: "Carica furiosa", c: 1, d: "1D10", q: "furia", note: "La carica da infuriato: fa più danno.", rot: { "Corno": "meta" } },
      { n: "Palle di fuoco a parabola", c: 2, d: "1D8", q: "entrambi", note: "A distanza: le spara verso l'alto e ricadono a terra sul bersaglio, come un mortaio." },
      { n: "Raffica di palle di fuoco", c: 6, d: "1D6 a palla", q: "entrambi", note: "Tutto il turno: 4 o 5 palle di fuoco una dopo l'altra, a cono davanti a sé. Ogni palla si schiva a parte." }
    ],
    mod: { "Zampa": { DES: -2 } },
    rottura: {
      "Corno": "La Carica fa metà danno.",
      "Testa": "Il morso non dà più token.",
      "Zampa": "−2 DES; la Carica arriva a metà distanza.",
      "Coda": "Perde la Spazzata laterale."
    }
  },
  "Hellion": {
    cat: "Colosso", pa: 4, mov: 10,
    stati: "Token ardenti.",
    fren: false,
    note: [
      "Da infuriato rilascia lava a terra intorno a sé: chi ci sta sopra prende 1 token ardente all'inizio del proprio turno.",
      "Al 50% dei PV: infuriato e aethercaricato insieme per 4 round.",
      "Non ha scudo."
    ],
    attacchi: [
      { n: "Testata", c: 1, d: "1D8", q: "sempre" },
      { n: "Zampata", c: 1, d: "1D8", q: "sempre" },
      { n: "Spazzata laterale", c: 1, d: "1D8", q: "sempre", rot: { "Coda": "perde" } },
      { n: "Carica", c: 1, d: "1D12", q: "sempre", rot: { "Testa": -3 } },
      { n: "Caricata rotolata", c: 2, d: "2D8", q: "aether", note: "Come il Pangar: invece della carica si arrotola e rotola addosso a uno Slayer." },
      { n: "Lava", c: "—", d: "", q: "furia", note: "Sempre attiva da infuriato: chi sta sulla lava prende 1 token ardente a inizio turno." },
      { n: "Scavo e schianto", c: 2, d: "3D10", q: "entrambi", fin: true, note: "Metà turno: scava, va sottoterra, riesce da un'altra parte del campo, si lancia in alto e si schianta. Se non colpisce nessuno, resta scoperto per 1 round." }
    ],
    mod: { "Zampa posteriore": { DES: -1, mov: -2 } },
    rottura: {
      "Testa": "La Carica fa 3 danni in meno ed è più facile da stordire.",
      "Zampa posteriore": "−1 DES e 2 quadretti di movimento in meno.",
      "Coda": "Perde la Spazzata laterale."
    }
  },
  "Drask": {
    cat: "Salamandre", pa: 6, mov: 8, movFuria: 2,
    stati: "Token folgoranti.",
    fren: false,
    note: [
      "Da infuriato non carica più di corsa: si fa colpire da un fulmine e si teletrasporta vicino agli Slayer.",
      "Da aethercaricato può teletrasportarsi più volte nello stesso turno e sparare fulmini dalla bocca.",
      "Al 50% dei PV: infuriato e aethercaricato insieme per 4 round.",
      "Non ha attacchi finali: non resta mai scoperto."
    ],
    attacchi: [
      { n: "Morso", c: 1, d: "1D6", q: "sempre" },
      { n: "Zampata", c: 1, d: "1D6", q: "sempre" },
      { n: "Colpo di coda", c: 1, d: "1D6", q: "sempre" },
      { n: "Giro di coda", c: 2, d: "1D6", colpi: 2, q: "sempre", note: "Gira su se stesso: colpo di coda a 360°, due volte. Ogni colpo si schiva a parte.", rot: { "Coda": "perde" } },
      { n: "Carica", c: 1, d: "1D8", q: "sempre", note: "Da infuriato usa il Teletrasporto fulmineo al suo posto." },
      { n: "Teletrasporto fulmineo", c: 1, d: "1D4", q: "furia", note: "Un fulmine lo colpisce senza fargli danno e lui ricompare vicino agli Slayer. Il fulmine fa poco danno a chi è lì. Da aethercaricato può farlo più volte nel turno." },
      { n: "Fulmini dalla bocca", c: 3, d: "1D6", colpi: 4, q: "aether", note: "Metà turno: 4 fulmini dritti verso gli Slayer. Ognuno si schiva a parte.", rot: { "Testa": "perde" } }
    ],
    mod: { "Zampa": { DES: -1 } },
    rottura: {
      "Testa": "Perde i Fulmini dalla bocca.",
      "Zampa": "−1 DES.",
      "Coda": "Perde il Giro di coda."
    }
  },
  "Nayzaga": {
    cat: "Salamandre", pa: 6, mov: 8, movFuria: 2,
    stati: "Token folgoranti.",
    fren: false,
    note: [
      "Ha gli aculei sulla schiena: li spara in alto e si piantano a terra come torrette.",
      "Da infuriato è più veloce: 2 quadretti in più.",
      "Da aethercaricato la carica dà la scossa a chi ha intorno lungo il percorso, e crea la Torretta madre.",
      "Torretta madre: ogni round prende 1 carica; dopo 3 round il Nayzaga esplode con un'ondata di fulmini intorno a sé. Se la torretta viene distrutta, l'aethercarica si interrompe e il Nayzaga resta a terra per 1 round.",
      "Al 50% dei PV: infuriato e aethercaricato insieme per 4 round.",
      "Non ha attacchi finali."
    ],
    attacchi: [
      { n: "Morso", c: 1, d: "1D6", q: "sempre" },
      { n: "Zampata", c: 1, d: "1D6", q: "sempre" },
      { n: "Spazzata laterale", c: 1, d: "1D6", q: "sempre", rot: { "Coda": "perde" } },
      { n: "Carica", c: 1, d: "1D8", q: "sempre" },
      { n: "Pioggia di aculei", c: 2, d: "", q: "sempre", note: "Spara gli aculei in alto: si piantano a terra e diventano 4 torrette da 15 PV." },
      { n: "Sfera della torretta", c: "—", d: "1D4", q: "sempre", note: "Ogni round ogni torretta d'aculei spara una sfera elettrica a uno Slayer." },
      { n: "Carica elettrica", c: 1, d: "1D8", q: "aether", note: "Al posto della carica: chi gli sta intorno lungo il percorso prende la scossa (tira la Scossa)." },
      { n: "Scossa della carica", c: "—", d: "1D6", q: "aether", note: "A ogni Slayer vicino al percorso della Carica elettrica." },
      { n: "Sfere inseguitrici", c: "—", d: "1D6", q: "aether", note: "Ogni round la Torretta madre lancia una sfera per ogni Slayer in campo: lo segue." },
      { n: "Esplosione di fulmini", c: "—", d: "3D8", q: "aether", note: "Quando la Torretta madre ha 3 cariche: ondata di fulmini intorno al Nayzaga." }
    ],
    evoc: [
      { k: "torr", n: "Torretta d'aculei", pv: 15, crea: 4, q: "sempre", note: "4 per ogni Pioggia di aculei; ogni round spara una sfera a uno Slayer." },
      { k: "madre", n: "Torretta madre", pv: 40, q: "aether", cariche: 3, piena: "il Nayzaga esplode (Esplosione di fulmini)", spegneAether: true, distrutta: "Aethercarica interrotta: il Nayzaga resta a terra per 1 round.", note: "1 carica a round; se distrutta interrompe l'aethercarica." }
    ],
    mod: { "Zampa": { DES: -2 } },
    rottura: {
      "Testa": "Il morso non dà più token.",
      "Zampa": "−2 DES.",
      "Coda": "Perde la Spazzata laterale."
    }
  },
  "Quillshot": {
    cat: "Salamandre", pa: 6, mov: 8, movFuria: 2,
    stati: "Neutro: non dà token.",
    fren: false,
    note: [
      "È un po' lento: la carica costa 2 punti azione.",
      "Da infuriato tutti gli attacchi con gli aculei sono raddoppiati, e carica più volte di fila.",
      "Gli aculei sulla schiena si rigenerano quando è aethercaricato.",
      "Al 50% dei PV: infuriato e aethercaricato insieme per 4 round.",
      "Non ha attacchi finali."
    ],
    attacchi: [
      { n: "Morso", c: 1, d: "1D6", q: "sempre" },
      { n: "Zampata", c: 1, d: "1D6", q: "sempre" },
      { n: "Spazzata laterale", c: 1, d: "1D6", q: "sempre", rot: { "Coda": "perde" } },
      { n: "Carica", c: 2, d: "1D10", q: "sempre", rot: { "Testa": -2 } },
      { n: "Cariche a raffica", c: 3, d: "1D10", colpi: 3, q: "furia", note: "Metà turno: più cariche una dopo l'altra, contano come un solo attacco. Ogni carica si schiva a parte.", rot: { "Testa": -2, "Zampa": "perde" } },
      { n: "Aculei dall'alto", c: 2, d: "1D8", colpi: 1, colpiFuria: 2, q: "sempre", note: "Li spara in alto e ricadono sullo Slayer; si spaccano quando toccano terra. Da infuriato raddoppiati." },
      { n: "Raffica d'aculei", c: 6, d: "2D6", colpi: 1, colpiFuria: 2, q: "sempre", note: "Tutto il turno: si sdraia sul fianco e spara aculei tutto intorno, a chiunque sia vicino. Da infuriato raddoppiata." }
    ],
    mod: { "Zampa": { mov: -2 } },
    rottura: {
      "Testa": "La Carica fa 2 danni in meno.",
      "Zampa": "Più lento (−2 movimento) e perde le Cariche a raffica.",
      "Coda": "Perde la Spazzata laterale.",
      "Aculei": "Si rigenerano quando è aethercaricato: si possono rompere di nuovo."
    }
  }
};

/* Varianti: stessa logica del Behemoth base, cambia l'elemento (e qualche dettaglio) */
/* sost = parole da cambiare in tutta la scheda (nomi di parti e attacchi, elemento) */
function plVariante(base, diff, sost){
  var j = JSON.stringify(PL_COMB[base]);
  if(sost) for(var a in sost) j = j.split(a).join(sost[a]);
  var o = JSON.parse(j); for(var k in diff) o[k] = diff[k]; return o;
}
PL_COMB["Quillshot Fiammeggiante"] = plVariante("Quillshot", { stati: "Token ardenti." });
PL_COMB["Nayzaga Statico"] = plVariante("Nayzaga", {});
PL_COMB["Nayzaga Foscomanto"] = plVariante("Nayzaga", { stati: "Token oscuri." });
PL_COMB["Nayzaga Foscomanto"].note = ["Carica perpetua: sparisce in un portale e carica passando da un portale all'altro. A volte al suo posto carica un clone oscuro."].concat(PL_COMB["Nayzaga"].note);
PL_COMB["Drask Tuonante"] = plVariante("Drask", {});
PL_COMB["Drask Foscomanto"] = plVariante("Drask", { stati: "Token oscuri." }, { "Teletrasporto fulmineo": "Teletrasporto oscuro", "Un fulmine lo colpisce senza fargli danno": "Un lampo oscuro lo avvolge senza fargli danno", "si fa colpire da un fulmine": "si avvolge in un lampo oscuro", "Fulmini dalla bocca": "Raggi oscuri dalla bocca", "4 fulmini dritti": "4 raggi oscuri dritti" });
PL_COMB["Charrogg Spinofiamma"] = plVariante("Charrogg", {});
PL_COMB["Charrogg Sporizzato"] = plVariante("Charrogg", { stati: "Token terrestri." }, { "Sacca magmatica": "Sacca velenifera", "Getti di fiamme": "Getti di spore", "getto di fiamme": "getto di spore", "Il getto di spore": "Il getto di spore" });
PL_COMB["Hellion Magmatico"] = plVariante("Hellion", {});
PL_COMB["Pangar Gelovelo"] = plVariante("Pangar", {});
PL_COMB["Boreus Alboreo"] = plVariante("Boreus", { stati: "Token radianti. Stordito solo con la Carica, da infuriato e aethercaricato." }, { "Carica glaciale": "Carica radiante", "minion glaciali": "minion radianti", "pilastro di ghiaccio": "pilastro di luce" });
/* il Boreus Alboreo non usa il pilastro: salta, atterra e poi torna indietro nel tempo fino al punto di partenza */
PL_COMB["Boreus Alboreo"].attacchi = PL_COMB["Boreus Alboreo"].attacchi.map(function(x){
  if(x.n !== "Schianto dal pilastro") return x;
  return { n: "Salto a ritroso", c: 4, d: "4D10", colpi: 2, q: "entrambi", fin: true,
    note: "Salta altissimo e atterra (1° colpo), poi torna indietro nel tempo e \"risalta\" al contrario fino al punto da cui era partito (2° colpo). Ogni colpo si schiva a parte. Se non colpisce nessuno, resta scoperto per 1 round." };
});
