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
      { n: "Spazzata laterale", c: 1, d: "1D8", q: "sempre", note: "Colpo di coda." },
      { n: "Carica", c: 1, d: "1D12", q: "sempre", note: "Da infuriato e aethercaricato può Stordire." },
      { n: "Richiamo", c: 1, d: "", q: "sempre", note: "Evoca piccoli minion glaciali con pochissimi PV." },
      { n: "Carica glaciale", c: 2, d: "2D8", q: "aether" },
      { n: "Schianto dal pilastro", c: 4, d: "4D10", q: "entrambi", fin: true, note: "Si lancia in alto da un pilastro di ghiaccio e si schianta. Se non colpisce nessuno, resta scoperto per 1 round." }
    ],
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
      { n: "Spazzata laterale", c: 1, d: "1D4", q: "sempre" },
      { n: "Carica", c: 1, d: "1D6", q: "sempre" },
      { n: "Carica glaciale", c: 1, d: "1D10", q: "entrambi", note: "Una carica più forte." }
    ],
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
      { n: "Testata", c: 1, d: "1D8", q: "sempre" },
      { n: "Zampata", c: 1, d: "1D8", q: "sempre" },
      { n: "Spazzata laterale", c: 1, d: "1D8", q: "sempre" },
      { n: "Carica", c: 1, d: "1D12", q: "sempre" },
      { n: "Caricata rotolata", c: 2, d: "2D8", q: "aether", note: "Al posto della carica si arrotola e rotola addosso a uno Slayer." },
      { n: "Caricata rotolata furiosa", c: 4, d: "4D10", q: "entrambi", fin: true, note: "Si arrotola a riccio e rotola per la mappa per colpire più Slayer possibile. Se non colpisce nessuno, resta scoperto per 1 round." }
    ],
    rottura: {
      "Testa": "Più facile da stordire e perde la Testata.",
      "Zampa posteriore": "−3 FOR: le zampate fanno meno danni.",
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
      { n: "Artigliata", c: 1, d: "1D6", q: "sempre" },
      { n: "Beccata", c: 1, d: "1D6", q: "sempre" },
      { n: "Spazzata d'ala", c: 1, d: "1D6", q: "sempre" },
      { n: "Carica (planata)", c: 1, d: "1D8", q: "sempre" },
      { n: "Getto d'ala", c: 1, d: "1D6", q: "sempre", note: "A distanza: lancia una piuma-lama che attraversa un lungo tratto della mappa in linea retta." },
      { n: "Tornado di ghiaccio", c: 4, d: "2D10", q: "sempre", note: "Colpisce tutti gli Slayer nell'area del tornado." },
      { n: "Globo di ghiaccio", c: 2, d: "", q: "entrambi", note: "Crea un globo di ghiaccio con 20 PV. Raggio 10 quadretti: chi è dentro non vede e tira con svantaggio a tutto, anche a schivare. Sparisce quando i PV arrivano a 0." }
    ],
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
      "Da infuriato si muove di 2 quadretti in più (10).",
      "Da aethercaricato: da sopra ogni zampa esce un getto di fiamme. Chi passa vicino deve schivare ogni volta. I getti restano finché resta carico o finché non si rompe la sacca da cui escono.",
      "Al 50% dei PV: infuriato e aethercaricato insieme per 4 round.",
      "Non ha attacchi finali: non resta mai scoperto."
    ],
    attacchi: [
      { n: "Morso", c: 1, d: "1D6", q: "sempre" },
      { n: "Zampata", c: 1, d: "1D6", q: "sempre" },
      { n: "Spazzata laterale", c: 1, d: "1D6", q: "sempre" },
      { n: "Colpo di coda", c: 1, d: "1D8", q: "sempre", note: "Sul posto: colpisce chi gli sta intorno." },
      { n: "Getti di fiamme", c: "—", d: "1D6", q: "aether", note: "Non costano punti azione: sono sempre attivi. Un tiro per schivare ogni volta che uno Slayer passa vicino a un getto." }
    ],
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
      { n: "Spazzata laterale", c: 1, d: "1D4", q: "sempre" },
      { n: "Carica", c: 1, d: "1D6", q: "sempre", note: "Da infuriato usa la Carica furiosa." },
      { n: "Carica furiosa", c: 1, d: "1D10", q: "furia", note: "La carica da infuriato: fa più danno." },
      { n: "Palle di fuoco a parabola", c: 2, d: "1D8", q: "entrambi", note: "A distanza: le spara verso l'alto e ricadono a terra sul bersaglio, come un mortaio." },
      { n: "Raffica di palle di fuoco", c: 6, d: "1D6 a palla", q: "entrambi", note: "Tutto il turno: 4 o 5 palle di fuoco una dopo l'altra, a cono davanti a sé. Ogni palla si schiva a parte." }
    ],
    rottura: {
      "Corno": "La Carica fa metà danno.",
      "Testa": "Il morso non dà più token.",
      "Zampa": "−2 DES; la Carica arriva a metà distanza.",
      "Coda": "Perde la Spazzata laterale."
    }
  }
};
