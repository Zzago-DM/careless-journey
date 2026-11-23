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
     rottura  = { "Nome parte": "effetto quando si rompe" } */

/* Colori dei tre tipi di attacco: diversi da quelli degli elementi (Folgorante, Ardente, Glaciale) */
const PL_COLORI = { mir: "#f2e49b", lac: "#ffb27a", sto: "#5b78ff", scudo: "#dfe8ef" };
const PL_TIPI = [
  { k: "mir", nome: "Mirato" },
  { k: "lac", nome: "Lacerante" }
];

/* Regola generale: PV delle parti in percentuale dei PV totali, per eccesso.
   Il lacerante ha sempre il 5% in meno del mirato. */
const PL_PERC_DEF = { testa: { mir: 25, lac: 20 }, altro: { mir: 20, lac: 15 } };

/* Scudo di ogni parte quando il Behemoth è aethercaricato (se la sua scheda lo prevede) */
const PL_SCUDO = 15;

const PL_CATEGORIE = {
  "Colosso": { mov: 10, nota: "Si muove al massimo di 10 quadretti per turno." },
  "Canidi": { mov: 8, nota: "Si muovono di 8 quadretti; sotto il 50% dei PV diventano più veloci." }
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
    perc: { "Testa": { mir: 25, lac: 20 }, "Zampa posteriore": { mir: 20, lac: 15 }, "Coda": { mir: 20, lac: 15 } },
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
  }
};
