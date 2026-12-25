# The Careless Journey — com'è fatto il sito

Il sito era un unico file `index.html`. Adesso è diviso in pezzi: ogni parte sta nel suo file, e `index.html` li richiama nell'ordine giusto. Per chi apre il sito non cambia niente.

## Le cartelle

| Cartella | Cosa contiene | Quando la tocchi |
|---|---|---|
| `index.html` | Solo lo scheletro: l'elenco dei pezzi nell'ordine in cui vengono caricati | Quando aggiungi o togli un pezzo intero |
| `sezioni/` | Il testo e la struttura di ogni sezione (Mondo, Mappa, Mael, Nave, Zona Master…) | Per cambiare testi, titoli, riquadri |
| `sezioni/mappe/` | Le mappe ingrandite dei continenti, di Ramsgate e del Maelstrom | Per cambiare il disegno delle mappe |
| `css/` | L'aspetto: colori, caratteri, animazioni. Il numero davanti al nome è l'ordine di caricamento | Per cambiare come appare qualcosa |
| `js/` | Il funzionamento: pulsanti, finestre, salvataggi, suoni, animazioni | Per cambiare cosa succede quando si clicca |
| `dati/` | Solo valori: statistiche dei Behemoth, armi, celle, drop, schede della Zona Master | Per cambiare un numero o una scheda |
| `media/` | Le immagini che prima erano incollate dentro la pagina (Corone, simbolo dei Mael) | Per sostituire un'immagine |
| `img/`, `beh/` | Foto dei Maestri e degli Incontri, icone dei Behemoth. In `img/p/` e `beh/p/` le copie piccole per gli elenchi | Icona nuova: metterla in `beh/` e lanciare `python3 strumenti/icone_behemoth.py`. Foto messa a mano in `img/`: `python3 strumenti/foto_piccole.py` (quelle pubblicate dalla Zona Master si fanno da sole) |

## La Zona Master sta in un altro sito (dal 11/12/2026)

La Zona Master non è più dentro questo sito: ha il suo indirizzo, https://zzago-dm.github.io/zona_master/ (repository `Zzago-DM/zona_master`).
Quella pagina non ha una copia dei file: scarica `index.html` di questo sito e lo apre con `TCJ_SITO_MASTER = true` (vedi `js/master-cache.js`).
- Qui, nel sito della campagna, i programmi e i contenuti della Zona Master non si caricano più; il pulsante «Master» apre il sito della Zona Master (con il token) o chiede il token.
- Il Master con il token tiene i suoi comandi dentro le sezioni dei player (aprire le aree, Gruppo, sessioni): `paMaster()` in `js/area-giocatori.js`.
- Nel sito della Zona Master si vede solo la Zona: le sezioni del sito si caricano (la Zona usa alcune loro funzioni) ma restano nascoste.

## Regole da ricordare

- **L'ordine conta.** Gli stili si sovrascrivono in ordine (per questo i file in `css/` sono numerati), e alcuni script usano cose create da quelli prima. Se sposti una riga in `index.html`, controlla il sito.
- **I file in `sezioni/` sono HTML dentro un contenitore.** Il testo sta tra due accenti gravi `` ` ``. Se nel testo ti serve un accento grave o la sequenza `${`, mettici davanti una barra rovesciata: `` \` `` e `\${`.
- **I dati dei giocatori non sono qui.** Restano salvati nel browser di ciascuno, come prima.
- **Dopo una modifica, lancia `node strumenti/versiona.js`** (vedi sotto). Se te ne dimentichi il sito funziona lo stesso, solo che i browser possono tenere la versione vecchia per una decina di minuti.

## Aggiornamenti sicuri (strumenti/versiona.js)

Prima di ogni pubblicazione si lancia `node strumenti/versiona.js`. Lo strumento:

- aggiunge a ogni file richiamato da `index.html` un'etichetta `?v=…` che cambia **solo** quando cambia quel file: il browser riscarica solo ciò che è stato modificato, e non può mai mescolare file vecchi e nuovi;
- scrive la versione della pagina in `index.html` (`TCJ_VERSIONE`) e in `versione.json`. Se un browser apre una copia vecchia della pagina, nei primi secondi si aggiorna da solo; più tardi mostra «È disponibile una versione nuova del sito · Aggiorna», senza interrompere nessuno.

Si può lanciare quante volte si vuole: se non è cambiato niente, non tocca niente. Se aggiungi un file che a sua volta richiama altri file del sito, aggiungilo all'elenco `DA_AGGIORNARE` dentro lo strumento.

## Apertura leggera (js/caricamento.js)

Le parti pesanti che non servono nei primi secondi arrivano in sottofondo appena la pagina è aperta, nello stesso ordine e nello stesso punto di prima:

- `tcjGruppo("mappe", [...])` in `index.html`: le mappe ingrandite (`sezioni/mappe/`), il Maelstrom, l'isola sconosciuta e i loro script. Partono quando il mouse arriva sulla Mappa del Mondo o, con il dito, al primo tocco su una terra (scorrere la pagina non basta più). Se qualcuno tocca una terra prima che siano arrivate, vengono scaricate subito e la mappa si apre da sola.
- `tcjGruppo("lingue", [...])`: le lingue e il traduttore (`js/lingue.js`, `js/traduttore.js`). Arrivano solo la prima volta che servono: messaggi, pulsante «🗝 Traduttore», traduttore della Zona Master. Finché non sono arrivate, un testo in lingua non viene mai mostrato in italiano. I pulsanti «🗝 Traduttore» e «📜 Scheda completa» li crea subito `js/sessioni.js`; nella barra in alto il Traduttore si vede solo da 1320 px in su, altrimenti sta nel menu ⚔ Slayer.
- `tcjGruppo("nave", [...])`: le stanze della nave, la Stiva Modulare e le Reliquie. Si scaricano quando la sezione Nave arriva sullo schermo e partono quando se ne apre una. Una funzione che apre qualcosa della nave comincia con `if(tcjConNave(function(){ … }))return;`: se i programmi non ci sono ancora li fa arrivare e poi ripete la chiamata (vedi `nvPick` e `stvApri`).
- La scena animata del Maelstrom si accende solo alla prima apertura; il simbolo dei Mael e le Corone si caricano quando si arriva a vederli.

Per aggiungere un file a un gruppo basta metterlo nell'elenco, nella posizione giusta.

## Alleggerimento (16/12/2026)

- **Animazione d'apertura al massimo ogni 2 ore** su ogni dispositivo (chiave `tcj-intro-ora`: la scrive js/intro.js quando parte davvero), non a ogni apertura. Resta il pulsante per spegnerla del tutto (menu ⚔ Slayer).
- **Mappe ingrandite:** sul computer i loro file si scaricano in anticipo solo quando la Mappa del Mondo è sullo schermo (prima: dopo 6 secondi per tutti).
- **three.js minificato** (`lib/three/three.module.min.js`, la stessa versione 160): le armi 3D della scheda scaricano circa la metà.
- Tolte `nave_d.png` e `nave_m.png`, che nessuna pagina usava più.

## Aree dei giocatori online (js/sync-giocatori.js)

Ogni personaggio ha il suo "pacchetto" (scheda, licenza, ritratto, sigillo, note personali, alloggio, tema) che può essere salvato online in un repository privato tutto suo. Il token si incolla nel sito una volta per dispositivo e resta solo in quel browser.

**Preparazione (una volta sola, la fa il Master):**
1. Crea tre repository **privati** vuoti: `tcj-athena`, `tcj-panlan`, `tcj-asonnes` (spunta "Add a README" così non sono vuoti del tutto).
2. Per ognuno crea un token in *Settings → Developer settings → Personal access tokens → Fine-grained tokens*: Expiration **No expiration**, Repository access **Only select repositories** (solo quello del giocatore), Permissions **Contents: Read and write**.
3. Consegna a ogni giocatore il suo token, in privato.

**Il giocatore:** apre la sua Area dello Slayer con il codice → "☁ Collega salvataggio online" → incolla il token. Da lì: all'apertura dell'area il sito scarica l'ultima versione, con "☁ Salva online" la carica. Se trova modifiche fatte su due dispositivi, chiede quale versione tenere.

Se un token si perde: revocalo su GitHub e creane uno nuovo; ogni versione salvata resta nella cronologia del repository.

**Token del Master:** un solo token fine-grained con *Only select repositories* = `tcj-athena`, `tcj-panlan`, `tcj-asonnes`, *Contents: Read and write*, *No expiration*. Si incolla nella Zona Master → «Aree dei giocatori online». Da lì si scarica, si apre, si corregge e si salva online l'area di ciascun giocatore; il salvataggio compare su GitHub con la nota «(dal Master)». Il token resta solo sul dispositivo dove lo incolli.

## Il Gruppo — PV e stati in diretta (js/gruppo.js)

La sezione **Il Gruppo** (`sezioni/gruppo.js`, `css/22-gruppo.css`, `js/gruppo.js`), subito sopra l'Area dello Slayer, mostra a tutti i Punti Vita (con la barra) e gli stati alterati di ogni personaggio. Nella scheda ci sono i PV attuali / massimi con i pulsanti ±1 e ±5, una casella «Quanti PV?» con «− Danno» e «+ Cura» per qualunque importo (un solo cambio e un solo invio al Gruppo, `grPvX` in `js/gruppo.js`) e il riquadro «Stati alterati» (un tocco: forma lieve, due: grave, tre: via; «⏭ Fine turno» toglie un turno a tutti).

- I dati stanno nel repository **privato** `gruppo`, file `stato.json`. Quando un giocatore cambia PV o stati, dopo un paio di secondi il sito invia la sua riga; gli altri dispositivi la rileggono ogni pochi secondi mentre la pagina è aperta.
- Si usa il token del personaggio (se manca, quello del Master).
- **Turni.** Il giocatore preme «✓ Ho concluso l'azione» (con conferma; può tornare indietro con «↩ Riprendi l'azione» finché il turno è aperto) e sul quadro compare «Azione conclusa». Solo chi ha il **token del Master** può premere «⏭ Fine turno» nella sezione Il Gruppo: per ogni personaggio toglie i PV degli stati che fanno danno a turno (Scottato −2, Bruciato −5, Elettrificato −1, Fulminato −3, Corrotto −5, Abbagliato −5), toglie un turno a ogni stato e azzera le azioni concluse. Le schede dei giocatori si aggiornano da sole e partono gli effetti visivi. «↺» riporta il contatore a 1 per un nuovo scontro. Sanguinante ed Emorragia non tolgono PV in automatico (dipendono da quando ci si muove o si agisce). Senza token il quadro mostra solo ciò che è salvato su quel dispositivo.

**Cassa di squadra** (riquadro «💰 Cassa di squadra» sotto le schede del Gruppo). Le monete del gruppo stanno in `stato.json`, campo `cassa` = `{ val: [{n: nome valuta, q: monete}], mov: [ultimi 10 movimenti] }`.
- Il **totale del gruppo** non si scrive: è la somma delle valute (tutte monete d'oro, senza cambio).
- Si sceglie la valuta (anche toccandola nell'elenco), si scrive quante monete e «− Togli» / «+ Aggiungi». Nessuna valuta scende sotto zero. «+ Nuova valuta» la può creare chiunque; la × per eliminarla compare solo quando la valuta è a zero.
- Ogni movimento arriva agli altri dispositivi alla lettura successiva (3 secondi se il Gruppo o la scheda sono sullo schermo, 6 altrimenti) con un avviso «chi e quanto», senza motivo; sotto la cassa restano gli ultimi 10 movimenti.
- Serve un token: quello del personaggio con l'area aperta, oppure quello del Master (che compare come «Il Master»).
- **Passaggio dalle schede:** finché la cassa non è mai stata creata, il dispositivo di Athena ci porta da solo le valute della sua scheda; il Master può anche premere «🔍 Controlla le schede» (legge le schede online dei tre Slayer, mostra le monete di ciascuno e porta nella cassa quelle di Athena). Per ora nell'Area dello Slayer resta anche il vecchio riquadro «💰 Monete» (fondo di squadra, valute, quota personale), com'era: non è collegato alla cassa.

**Preparazione (una volta sola, la fa il Master):**
1. Crea il repository privato `gruppo` (spunta "Add a README").
2. In *Settings → Developer settings → Fine-grained tokens* apri **ognuno dei quattro token** (Athena, Pan Lan, Asonnes, Master) → *Edit* → in *Repository access* aggiungi `gruppo` → salva. I permessi restano *Contents: Read and write*. I giocatori non devono reincollare niente.

## Disporre i riquadri della scheda: «✥ Componi» (js/area-modifica.js)

Si fa solo dal **sito della scheda** (tcj-schede); sul sito completo la scheda resta com'è stata pensata. Computer e telefono hanno ognuno la sua disposizione.

- **Da computer:** si apre una copia leggera della scheda, un rettangolo per ogni riquadro su una griglia di 24 quadretti. Si spostano (✥), si allargano e si allungano; **↶ ↷** annullano e rifanno, **🔍** rimpicciolisce, **🎓** è il tutorial, **↺ Originale** toglie la disposizione. **💾 Salva impostazioni** dà alla scheda vera le stesse misure.
- **Da telefono:** le sezioni sono caselle che si aprono (`js/caselle.js` di tcj-schede) e «Componi» ne cambia solo l'ordine. Chi non l'ha mai scelto trova quello del computer o, se non c'è neanche quello, prima le sezioni che servono in combattimento.
- **Altezze:** quelle messe dal salvataggio valgono finché i quadretti hanno la stessa misura; su uno schermo diverso i riquadri tornano alti quanto il loro contenuto, tranne quelli allungati o accorciati a mano.

La disposizione è salvata nella chiave `tcj-lay-<personaggio>` (i campi sono spiegati in cima al file), dentro il pacchetto online del personaggio. Dopo «Salva» viene caricata online subito, se su quel dispositivo c'è il token del player (o del Master); se nel frattempo un altro dispositivo ha salvato, compare il confronto delle due versioni invece di sovrascrivere.

Ogni riquadro in `sezioni/scheda.js` ha un nome nell'attributo `data-pz`. Se aggiungi un riquadro nuovo, dagli un `data-pz` e aggiungilo all'elenco `PZ` in cima a `js/area-modifica.js` e all'elenco `SEZ` in cima a `js/caselle.js` (tcj-schede): comparirà al suo posto anche per chi ha già una disposizione salvata.

## Viaggi in nave (Mappa del Mondo · js/viaggi.js + dati/viaggi.js)

In alto a sinistra sulla Mappa del Mondo (sotto la mappa sul telefono) c'è **⛵ Viaggi**: si sceglie partenza, arrivo e condizioni del cielo, e il pannello dice quanti giorni di navigazione servono. **⛵ Salpa** fa partire la nave, **⚓ Siamo arrivati** la ferma alla meta, **↩ Annulla viaggio** la lascia dov'era. La nave non impiega il tempo vero.

- **Tempi:** in `dati/viaggi.js`, elenco `VG_VIAGGI`. Sono i giorni con **cielo sereno**, da costa a costa (i punti più vicini tra le due terre), e valgono in tutte e due le direzioni. Per cambiarne uno basta cambiare il numero (anche `1.5` per un giorno e mezzo).
- **Cielo:** `VG_CIELO` — Cielo sereno ×1, Venti contrari ×1,3, Burrasca ×1,6, Tempesta aetherica ×2, arrotondati per eccesso al mezzo giorno. Il cielo cambia solo la velocità (e il colore della rotta): **la rotta è sempre la stessa**.
- **Rotte:** in `VG_VIAGGI` (`rotta`), un elenco di punti della mappa. Il primo e l'ultimo sono gli approdi: i punti di costa più vicini tra le **isole principali** dei due continenti (le isolette intorno non contano). Sono state calcolate per passare nel cielo aperto: non sorvolano continenti diversi da partenza e arrivo e girano sempre attorno al Maelstrom (`VG_MAELSTROM`). Se sposti un punto a mano, controlla sulla mappa che la rotta resti nel vuoto.
- **Nave ferma:** `nave` in `VG_LUOGHI` è dove la nave resta su ogni terra se non c'è un viaggio.

Ogni player ha la sua nave: lo stato sta nella chiave `tcj-vg-<personaggio>`, dentro il pacchetto online del personaggio (segue il player su ogni dispositivo con «☁ Salva online»). Senza un personaggio attivo la nave resta solo nel browser (`tcj-vg`). Ha sostituito la vecchia rotta fissa da Ramsgate e l'opzione «Rotta della nave» del menu del Master.

## Avviso sulla qualità e novità (js/novita.js + css/40-novita.css)

1. **L'avviso sulla qualità** (una volta per dispositivo, chiave `tcj-avviso-qualita`): compare prima di tutto, anche dell'animazione d'apertura, che lo aspetta.
2. **Le novità**: riquadri a lato, uno alla volta dopo l'animazione d'apertura (30 secondi l'uno, › passa al successivo, ✕ le chiude tutte). Ognuna si vede **una volta sola per dispositivo** (chiave `tcj-novita-viste`).
   - Se ne mostrano **al massimo 3, le più recenti**: su un dispositivo nuovo le altre contano come già viste (`QUANTE` in `js/novita.js`).
   - Per annunciarne una nuova: aggiungerla in fondo all'elenco `NOVITA` con un `id` mai usato. Icona, titolo e una riga: la spiegazione la dà il Master al tavolo.
   - **Regola:** mai Zona Master, segreti, lore nascosta o sorprese (per esempio le animazioni di sblocco delle zone); nel dubbio, chiedere al Master.

## Qualità del sito: Bassa / Media / Alta (16/12/2026) — html[data-qualita], css/39-leggero.css

Prende il posto della scelta «telefono / computer». La scelta è in `tcj-qualita`; **di partenza, per tutti, è Bassa** (anche per chi aveva scelto «computer»). La prima volta compare un riquadro che lo spiega (js/novita.js, chiave `tcj-avviso-qualita`, una volta per dispositivo: vale per tutti i siti zzago-dm.github.io). Si cambia dal menu in alto a destra **⚔ Slayer → Qualità e suoni → Qualità del sito**; la pagina si ricarica nello stesso punto.
- **Bassa** (`TCJ_LEGGERO`, `html[data-leggero]`, la vecchia versione «telefono»): animazioni e transizioni finiscono subito, SVG animati fermi, «riduci il movimento» sempre attivo; niente effetti laterali, particelle, scintille in cima e animazione d'apertura; Maelstrom «Bassa» e fermo. **Tema, colore del sito e aspetto dell'area restano** come li ha scelti il giocatore, solo fermi (lo sfondo non cambia). Nella scheda: arma 3D ferma (si gira col dito, si ridisegna solo allora), giro a 360° fermo.
- **Media**: le animazioni del sito restano; niente effetti laterali, particelle, scintille in cima, animazione d'apertura; Maelstrom al massimo «Media». Arma 3D che gira da sola, senza particelle dell'elemento.
- **Alta**: tutto, come la vecchia versione «computer» (animazione d'apertura al massimo ogni 2 ore). Solo qui il menu mostra Animazione d'apertura, Effetti laterali e Particelle.
- **Animazioni singole** (menu → Qualità e suoni → «Animazioni singole»): Animazioni del sito, Animazione d'apertura, Effetti laterali, Particelle di sfondo, Scintille in cima, Arma e giro 3D nella scheda, più la qualità del Maelstrom. Di base seguono il livello (tabella `TCJ_ANIM_DEF` nel primo script di index.html; `window.tcjAnim(nome)` dice se è accesa); ognuna si può alzare anche in Bassa: se è sopra il livello compare un avviso che può appesantire il sito (`tcjAnimSet` in js/novita.js, chiavi `tcj-q-<nome>` = "1"/"0", Maelstrom `tcj-q-mael`). Cambiando livello, le scelte singole si azzerano.
- I suoni non dipendono dalla qualità: si accendono e spengono dal menu in tutte e tre.
- La Mappa 3D (mappa_espansa) ha la sua qualità e non cambia. Bestiario e Traduttore sono già senza animazioni (al bestiario è stata tolta la sfocatura della barra in alto).

## Animazione del Maelstrom: Alta / Media / Bassa (js/maelstrom-qualita.js)

Nel menu in alto a destra (⚔ Slayer ▾) c'è **Animazione del Maelstrom**, che decide quale vista si apre cliccando il Maelstrom sulla mappa:

- **Alta**: la scena a clessidra su canvas (`sezioni/mappe/maelstrom-scena.html`), la più ricca e la più pesante.
- **Media**: la stessa scena alleggerita (`…maelstrom-scena.html?q=media`): circa un terzo delle scie, metà delle rocce e delle nubi, 30 fotogrammi al secondo e risoluzione normale invece che alta.
- **Bassa**: la vista originale del Maelstrom in SVG (`sezioni/mappe/maelstrom-scena-originale.html`), recuperata dalla versione del sito prima della clessidra.

La scelta resta nel browser di ognuno (chiave `tcj_mael`). Di base segue la qualità del sito: con **Bassa** è Bassa e ferma, con **Media** al massimo Media. Con **Alta** è Alta sui computer; telefoni, tablet e computer con poca memoria restano su Bassa. Si può alzare a mano, con un avviso (`tcj-q-mael`).

## Reliquie (Nave › Zona Segreta + capitolo del Master)

- Nella Nave, toccando la **Zona Segreta** compare «🗝️ Entra nella stanza delle Reliquie»: una stanza con un piedistallo per ogni artefatto visibile (`js/reliquie.js`, `css/23-reliquie.css`). Toccando un artefatto si apre la sua scheda: descrizione del Master e «Le mie note» del giocatore, salvate nel suo pacchetto (`tcj-rel-<personaggio>`) e quindi nel suo salvataggio online.
- Il sito pubblico legge solo `dati/reliquie.json` e le immagini in `img/reliquie/`: contengono **solo** le reliquie che il Master ha deciso di mostrare.
- I dati veri stanno in `tcj-master`: `reliquie/reliquie.json` (tutte le reliquie, note del Master, «Mostra ai giocatori») e `reliquie/foto/` (galleria: gli 8 frammenti e armi e artefatti dei Mael).
- Si lavora dalla Zona Master, capitolo «Reliquie della nave» (`js/master-reliquie.js`, aggiunto da solo prima che i capitoli diventino riquadri della plancia). «📣 Pubblica sul sito» riscrive `dati/reliquie.json` e le immagini in un'unica modifica: il token del Master deve includere anche `careless-journey`.
- **Artefatti e oggetti del gruppo.** Sotto i piedistalli c'è una bacheca che scrivono i giocatori (`js/reliquie-bacheca.js`, stili in `css/23-reliquie.css`): ogni voce è solo testo (artefatto o oggetto, nome e descrizione) e la vedono tutti. Accanto a ogni voce compare chi l'ha messa via; il giocatore può togliere la spunta «Mostra il mio nome» e allora compare «una mano ignota» (il Master vede comunque il nome). Sta nel repository privato `gruppo`, file `oggetti.json`, quindi funziona con i token che ci sono già (niente da preparare). Ogni oggetto ricorda chi l'ha aggiunto: può modificarlo o toglierlo solo chi l'ha scritto (con la sua Area aperta) oppure il Master. Mentre la stanza è aperta la bacheca si aggiorna da sola ogni pochi secondi; senza token si vede l'ultima copia salvata sul dispositivo.

## Stiva della nave ed Equipaggiamento (js/stiva.js, js/master-stiva.js, css/43-stiva.css)

Il magazzino comune del gruppo sta nel repository privato `gruppo`, file `stiva.json` (funziona con i token che ci sono già, niente da preparare):
`str` (tonici, piloni e nuclei: `n-att-<elemento>`, `n-def-<elemento>`), `parti` (parti di mostro: Behemoth, materiale, rarità, quantità), `vari` (Oggetti vari), `grande` (Equipaggiamento grande) e `disp` (giorni di viveri; i mezzi giorni si arrotondano per difetto; il posto è in «Esplora la nave»).

- **Nave › Stiva Primaria › «🧰 Apri la stiva»** (anche dal riquadro sotto la mappa della Nave): una stanza con quattro sezioni, Strumenti, Parti di mostro (si sceglie il Behemoth tra quelli di `dati/plancia.js` e si aggiungono le parti), Oggetti vari e Dispensa. La vedono e la cambiano tutti; mentre è aperta si rilegge ogni 4 secondi.
- **Riquadro sotto la mappa della Nave**: «Equipaggiamento grande» e «Dispensa» ora sono quelli di `stiva.json`, comuni a tutti. La prima volta che la stiva viene creata, prende il testo e i giorni che quel dispositivo aveva nel vecchio riquadro (che era solo nel browser). Il vecchio contatore «Riserva Equipaggiamento» non c'è più: al suo posto c'è il riepilogo della stiva. Sotto la Dispensa c'è «Apri la dispensa in stiva» (`stvApri('dis')` apre la stanza direttamente su quella sezione).
- **Pila della dispensa**: nel riquadro della Nave e nella sezione Dispensa della stanza c'è un barile o una cassa per ogni giorno di viveri, fino a 99 visibili (oltre compare «+N»). Tipo e posa di ogni pezzo dipendono solo dalla sua posizione, quindi la pila è uguale per tutti; i pezzi nuovi cadono dall'alto, quelli tolti spariscono.
- **Clic veloci**: + e − si vedono subito e partono insieme dopo meno di un secondo, in una sola modifica su GitHub. Prendere e riporre per gli slot invece aspettano la risposta: si prende solo se in stiva c'è davvero (controllato sul file appena letto).
- **Equipaggiamento della scheda** (riquadro `data-pz="equip"`): slot fisso con i 5 tonici di Salute («↺ Nuova spedizione» li ricarica), 3 slot da 5 tonici o 2 piloni di un solo tipo, e fino a 3 nuclei di ricambio. Ogni oggetto arriva «📦 Dalla stiva» (scende in `stiva.json`) o «🛒 Negozio» (gratis, non tocca la stiva; le monete le conta il Master fuori dal sito). «Riponi in stiva» rimette in stiva tutto quello che resta, anche ciò che veniva dal negozio. «Monta» mette il ricambio al posto del nucleo d'attacco o di difesa della scheda, e quello vecchio si consuma.
  Lo stato sta nella scheda del personaggio, campo `eq2` (campo nascosto `sc-eq2`), quindi segue il salvataggio online. Le vecchie 4 righe scritte a mano (`eq_txt`, `eq_cnt`) compaiono in «Scritto a mano prima del cambio» finché il giocatore non le toglie.
- **Zona Master › «Stiva della nave»** (`js/master-stiva.js`, aggiunto prima che i capitoli diventino libri): gli stessi numeri con +1, −1 e «aggiungi o togli N», più la dispensa. Nessun avviso ai giocatori.
- Il catalogo (nomi, effetti, colori) è in cima a `js/stiva.js`, elenco `IT`: se aggiungi un tonico o un pilone, aggiungilo lì.

## Stiva Modulare (js/stiva-modulare.js, css/44-stiva-modulare.css)

Nella Nave, toccando la **Stiva Modulare** compare «🧭 Entra nella Stiva Modulare»: la pianta in scala (quadrato di lato 3x; al centro la navata larga x e lunga 3x con l'ascensore all'altezza della parete tra le stanze 3 e 4; ai lati 4 spazi per parte, S1–S4 e D1–D4, ognuno x × ¾x).

- Misure: **piccola** 1 spazio, **media** 2 spazi vicini sullo stesso lato, **grande** la navata oppure un lato intero. Ogni stanza si amplia o si riduce di una misura tra quelle del suo tipo, o si smonta. La navata senza uso è un corridoio vuoto.
- Le stanze si cambiano sempre (quando farlo lo decidono Master e giocatori). Catalogo, misure ammesse, descrizione e set di competenze sono nell'elenco `T` in cima al file; la regola delle competenze è in `REGOLA`. Lo Spazio libero ha nome e fino a 3 competenze scelti da chi lo allestisce.
- Ogni stanza ha un foglio di note comune. I dati stanno nella stiva condivisa (`stiva.json`, campo `mod`), quindi si vedono in diretta come la Stiva Primaria.
- L'arredo di ogni stanza è disegnato in SVG per uno spazio con la porta a destra (`ARREDO`); le medie ripetono l'arredo, le stanze di destra sono specchiate. Sul telefono sulla pianta compaiono solo le icone delle stanze.
- Questa modifica non ha una schermata Novità: il Master ha chiesto di non annunciarla.

## Esplora la nave (js/nave-esplora.js, css/45-nave-esplora.css)

Ogni zona della nave si apre in una pagina divisa: **a sinistra** la stanza vista dall'alto (disegno SVG), **a destra** il pannello di utilità. In alto piano e lato e la mappa della nave vista di lato con la stanza evidenziata (toccandola ci si sposta). Esc chiude.

Per spostarsi:
- **Elenco delle stanze**, nella colonna più a sinistra (sul telefono una fila da scorrere sopra il disegno): tutte le stanze divise per piano, per «teletrasportarsi» in qualsiasi stanza.
- **Porte sul disegno**: pulsanti sopra porte, scale e ascensore, con il nome della stanza a cui danno (↑ / ↓ se cambiano piano). Si toccano o si attivano con Invio. Le frecce di prima, e le frecce della tastiera, non ci sono più.

- La cornice (`js/nave-esplora.js`) ha l'elenco `ZONE` (nome, piano, lato e collegamenti tra le zone). Una zona si registra con `NAVE.zona(chiave, { sinistra, destra, apri, chiudi, esc, porte })`, dove `porte` è `[{ x, y, vai }]` nelle coordinate del disegno: la cornice aggiunge i pulsanti dentro l'svg `.sm-svg` e li rimette se la zona ridisegna la pianta; si apre con `NAVE.apri(chiave)` o, se la pagina è già aperta, `NAVE.vai(chiave)`.
- Un file per zona: `js/nave-alloggi.js`, `js/nave-mensa.js`, `js/nave-ponte.js` (Ponte di Comando), `js/nave-mappe.js` (Sala Mappe), `js/nave-esterno.js` (Ponte Esterno), `js/stiva-modulare.js`, `js/nave-macchine.js` (Sala Macchine), `js/nave-reliquie.js` (Stanza delle Reliquie), `js/nave-stiva.js` (Stiva Primaria).
- **Alloggi**: le cabine seguono chi le occupa; a destra il pannello degli alloggi. **Mensa**: a destra i giorni della dispensa e «Apri la dispensa in stiva». **Stiva Modulare**: la pianta resta interattiva come prima.
- **Stiva Primaria**: sei magazzini stretti per lato, spazio di carico al centro, ascensore (verso la Stiva Modulare). La porta davanti (verso prua) dà sul piano di sotto della Sala Macchine; sotto l'ascensore c'è la scala a chiocciola che sale fino agli Alloggi. I 3 magazzini per lato verso prua sono l'equipaggiamento degli Slayer (armi, armature, parti di mostro, scaffali, armadietti, cataste) e sono sempre pieni. I 3 per lato vicino all'ascensore sono i **viveri**: un pezzo (cassa, barile o sacco) per giorno di dispensa, 8 per magazzino, 48 in tutto; si riempiono dai due accanto all'ascensore, alternando i lati. Dal 49° al 60° giorno i pezzi stanno ai lati dello spazio centrale; oltre il 60° si vedono nelle Stive aggiuntive della Stiva Modulare. A destra la stiva condivisa: `js/stiva.js` sposta lì il suo contenuto (`STV.stanzaMonta` / `STV.stanzaSmonta`) e `stvApri()` porta a questa pagina invece della vecchia finestra.
- **Stanza delle Reliquie**: disegno solo decorativo (cerchio tagliato dalla parete rinforzata con la porta blindata, 24 cassette sigillate su due file, tappeto di velluto). A destra reliquie e bacheca: `js/reliquie.js` le sposta lì (`relNave.monta` / `relNave.smonta`) e `relApri()` porta a questa pagina; la scheda di una reliquia si apre sopra la pagina.
- **Sala Macchine**: il disegno è ruotato di 90° verso destra: l'ingresso dalla Stiva Modulare è in basso, la porta blindata della Stanza delle Reliquie in alto.
- **Sala Mappe**: sul Ponte Esterno si esce solo dalle due porte laterali in cima alle scale (in punta non c'è uscita); sul Ponte Esterno quelle porte stanno in fondo ai due corridoi. Toccando il globo al centro del tavolo, o il pulsante «Apri la Mappa del Mondo» a destra, la nave si chiude e la pagina scorre fino alla Mappa del Mondo (`#mappa`).
- Ponte di Comando, Sala Mappe, Ponte Esterno e Sala Macchine per ora hanno a destra solo la descrizione.
- **Posto per i viveri** (`STV.capienza()` in `js/stiva.js`): 60 giorni nella Stiva Primaria, più 10 per ogni spazio di «Stiva aggiuntiva» nella Stiva Modulare (piccola 10, media 20, grande o navata 40; la Stiva aggiuntiva ora può essere anche piccola). A stiva piena il + della dispensa si ferma (nella stiva e nel riquadro sotto la mappa della Nave); sotto il numero c'è «posto per…». Se si smonta o si riduce una Stiva aggiuntiva e i viveri non entrano più, il sito lo dice prima di farlo; i giorni in più restano «di troppo» (in rosso) finché non si consumano, e non si disegnano. Il limite vale anche per il + della Zona Master.
- Nei disegni non ci sono misure scritte. Novità: «Nave interattiva» (`2026-10-nave-interattiva`) e «Nuclei d'attacco e di difesa» (`2026-10-nuclei`), che hanno preso il posto della vecchia schermata sulla stiva (`2026-10-stiva`), così le vedono anche i giocatori che avevano già letto quella.

## Zona Master privata

I contenuti della Zona Master (testi, segreti, schede di Mael e Maestri) **non stanno più in questo repository**: sono nel repository privato `tcj-master` (`zona-master.html`, `schede.json`).

- Si entra dalla barra in alto con «🔒 Master» incollando il token del Master (che deve includere `tcj-master`). Niente più password.
- Il dispositivo tiene una copia dei contenuti e da lì in poi apre la Zona Master da solo. In cima alla Zona c'è «Scollega questo dispositivo» (`tcjMasterScollega` in `js/master-accesso.js`): prima mette online le modifiche rimaste indietro, poi toglie da quel browser token, contenuti, Note, Plancia, Incontri, Reliquie, messaggi, cartelle di Telegram e chiave del bot. Le schede dei player restano. Un programma nuovo che tiene dati del Master nel browser va aggiunto all'elenco `DEL_MASTER`, e se salva online anche a `tcjMasterSospesi`.
- Token scaduto: l'avviso ha «🔑 Incolla il token nuovo», che non fa perdere le modifiche non ancora salvate.
- Per modificare la Zona Master si modificano i file di `tcj-master`; i dispositivi con il token propongono «Ricarica» quando trovano la versione nuova.
- Le versioni precedenti di questo sito, nella cronologia di GitHub, contengono ancora i vecchi contenuti della Zona Master.

## La Plancia di comando della Zona Master (js/master-plancia.js)

Dal 12/12/2026 la Zona Master ha **solo la Plancia di comando** (la vecchia libreria a scaffali è stata tolta del tutto). I capitoli sono riquadri divisi in gruppi — ⚡ Strumenti rapidi, 🎲 Al tavolo, 🌍 Mondo e personaggi, 📝 Appunti e segreti, ✦ Altri capitoli — e il gruppo e l'icona si ricavano dal titolo del capitolo (elenco `GRUPPI` in cima al file). I capitoli il cui titolo è già un segreto non vanno nominati qui, perché il file è pubblico: dicono da soli dove stanno nel file privato, con `data-plancia="gruppo|icona|posto"`. Stili in `css/20-master-plancia.css`.

- **Schede dei Mael da telefono:** 🔍 (o un tocco sulla pagina) la ingrandisce finché una colonna di testo riempie lo schermo; un altro tocco la rimette intera. Mentre è aperta, la linguetta «Siti» si nasconde (`html.mv-aperta`).

- **Un capitolo alla volta**: toccando un riquadro si apre solo quel capitolo; la barra in alto (resta ferma mentre si scorre) ha «◂ Plancia», ◀ ▶ e tutti i capitoli in fila per saltare dall'uno all'altro.
- **◫ Doppia schermata** (solo da computer, schermo largo almeno 1000 px): due capitoli affiancati, ognuno con il suo scorrimento e il suo menu per cambiare capitolo; in cima anche «⏱ Turni» e «🌀 Visione», come sulla plancia; «⇄ Scambia» inverte i lati. Si entra dal pulsante in cima alla plancia o da «◫ Affianca» dentro un capitolo aperto. Il dispositivo si ricorda i due capitoli (`tcj-zm-doppia`). I collegamenti interni (#m-…) aprono il capitolo nell'altra metà.
- **⏱ Turni**: accende una barra ferma in cima alla Zona Master con la barra dei turni del Gruppo (turno, chi ha concluso, ⏭ Fine turno, Nuovo scontro) e l'ordine di iniziativa (si può richiudere con «🎯 Iniziativa»). Sono gli stessi elementi del quadro del Gruppo (`js/gruppo.js`) spostati lì: si aggiornano da soli. Funziona anche da telefono; il dispositivo se la ricorda (`tcj-zm-turni`).
- **⛶ Solo turni**: turni, iniziativa e vita del gruppo a tutto schermo, nient'altro («↩ Torna alla Zona» per uscire). Sul dispositivo scelto come «telefono» si apre da solo quando il Master accende lo scontro (classe `gi-scontro` messa da `js/gruppo.js`) e si richiude alla fine; se lo chiudi a scontro acceso non si riapre da solo fino allo scontro dopo.

Gli scaffali con i libri restano solo come aspetto «📚 Libri» dell'Area dello Slayer dei player: stili in `css/21-libri.css` (caricato per tutti).

## Schede in diretta (Zona Master › Aree dei giocatori online · js/diretta-schede.js)

Il capitolo «Aree dei giocatori online» è diviso in tre colonne, una per Slayer: in cima lo stato del salvataggio online **su questo dispositivo** («Apri scheda» apre il sito della scheda già su quello Slayer / Scarica / Salva online), sotto la **scheda in sola lettura**, aggiornata a ogni modifica del giocatore.

- **Dal giocatore:** quando la sua Area dello Slayer è aperta e collegata con il **suo** token, ogni modifica della scheda viene copiata nel file `diretta.json` del suo repository (`tcj-athena`, `tcj-panlan`, `tcj-asonnes`), dopo un paio di secondi; più modifiche di fila diventano un solo invio e tra due invii passano almeno 12 secondi. `dati.json` e il «☁ Salva online» del giocatore non cambiano. Il ritratto viaggia come miniatura. Gli altri giocatori non possono leggerlo: il repository lo aprono solo il token del personaggio e quello del Master.
- **Dal Master:** mentre il capitolo è aperto (o a schermo intero) il sito rilegge i tre `diretta.json` ogni 3 secondi (se nulla è cambiato GitHub risponde «uguale» e non costa niente). Ciò che è appena cambiato si illumina (un tocco lo spegne) e finisce in «Ultime modifiche». In cima a ogni scheda: «In diretta · adesso» se il giocatore ha modificato negli ultimi 2 minuti, e se ha modifiche non ancora salvate online.
- Finché un giocatore non ha mai mandato la diretta, la colonna mostra la copia di questo dispositivo e poi l'ultimo «Salva online» del giocatore.
- **⛶ Schermo intero** mette le tre schede sopra il sito, ognuna con il suo scorrimento; sul telefono si scorre da una scheda all'altra di lato (i tre nomi in cima portano alla scheda).
- Non serve preparare niente: bastano i token che ci sono già.

## Tema «Oro del Master» (js/tema-oro.js)

Nel menu **⚔ Slayer › Zona Master** ci sono tre scelte d'oro, indipendenti tra loro e visibili solo al Master:

- **Il Master** (dal 14/12/2026): il sito è sempre in Oro e ai lati c'è sempre il Sigillo Cremisi, che si accende e si spegne con «👑 Zona Master › Bordi cremisi» nelle impostazioni (è lo stesso interruttore degli effetti laterali). Niente più scelte di colore o di effetto per il Master: tolti il Cremisi come colore e il Sigillo Aureo come effetto laterale.
- **Colore della Zona Master:** dal 14/12/2026 sempre ☀ Oro · Golden Sun (`html[data-zm=oro]`, messo fisso in `js/area-giocatori.js`; il Cremisi e la scelta del colore sono stati tolti). Cambia **solo la Zona Master** e le sue finestre (plancia, strumenti, schede in diretta), non lo sfondo del sito. Libri in cuoio scuro e foglia d'oro con un riflesso che scorre sui dorsi; dietro il titolo, al posto dell'anello runico, il **Golden Sun** (il simbolo accanto a «The Careless Journey», `#gsun` in `sezioni/simboli-svg.js`): respira, gli girano attorno due aloni e una scia di luce ne ripercorre i contorni.
- **Colore del sito** «☀ Oro del Master» → `html[data-el=oro]`: solo sfondo e colori del resto del sito; la Zona Master segue la sua scelta.
- **Effetti laterali «Sigillo Aureo»:** ai due bordi dello schermo il Golden Sun d'oro (sul lato destro non viene specchiato), con un alone che respira, due cerchi tratteggiati che girano attorno alla spirale, fasci di luce, onde di luce che partono dalla spirale, un riflesso che lo attraversa dall'alto in basso, una scia luminosa lungo i contorni e scintille che si staccano dalle punte; intorno pulviscolo d'oro e scaglie di foglia d'oro che cadono girando. Il simbolo viene letto da `#gsun`, quindi se un giorno cambi il disegno lì cambia anche qui. Il disegno è in `js/tema-oro.js` (OFX); il motore degli effetti laterali resta in `js/area-giocatori.js`.
- `css/29-tema-oro-auto.css` è **generato**: `node strumenti/tema-oro.js` prende le regole cremisi della Zona Master e degli strumenti del Master e ne scrive la versione dorata (`html[data-zm=oro]`). Rilancialo se aggiungi stili rossi in quei file (l'elenco è in cima allo strumento), poi `node strumenti/versiona.js`.

## Tema del sito: Attuale / Cieli Tersi / Manuale classico / Cacciatore / Gastrocomiche / Reami Dimenticati / Arena (js/tema-sito.js)

Si sceglie nel menu in alto a destra (⚔ Slayer ▾ → «Tema del sito»). Di base resta **Attuale**. Nel codice i temi hanno ancora le chiavi di prima (`dauntless`, `pergamena`, `mh`, `osteria`, `reami`): cambiano solo i nomi nel menu.

- **Cieli Tersi** (`css/31-tema-dauntless.css`, ispirato a Dauntless): cielo con isole sospese ai lati, nuvole, alianti, una nave e un Behemoth volante che passano; pannelli blu notte con cornici d'acciaio, schede blu e pulsante principale dorato, come nei menu del gioco.
- **Manuale classico** (`css/32-tema-pergamena.css`): come un manuale di D&D classico — ogni sezione è un foglio di pergamena con bordi strappati e bruciacchiati, fibre, macchie e puntini del tempo; inchiostro scuro e titoli rossi.
- **Cacciatore** (`css/34-tema-monster-hunter.css`, ispirato a Monster Hunter): valle al tramonto (`media/cacciatore-valle.webp`, disegno originale) con montagne, alberi giganti, fiume e nebbia; lucciole guida verdi e creature mitologiche che attraversano il cielo a turno, da sinistra a destra o al contrario (`js/tema-creature.js`: drago occidentale, drago orientale, fenice, viverna, stormo); in basso a destra un piccolo accampamento su una collinetta, con tenda, falò, carne sullo spiedo che gira e un gatto che gira la manovella. Il colore Aether tinge la luce della valle.
- **Gastrocomiche** (`css/35-tema-osteria.css`): muro d'osteria, carta macchiata di vino, tovaglia a quadri e titoli scritti col gesso su lavagna (ispirato a Brancalonia e alle Gastrocomiche di InnTale).
- **Reami Dimenticati** (`css/36-tema-reami.css`, ispirato ai Forgotten Realms): sullo sfondo un tempio sotterraneo illuminato dal fuoco (`media/reami-tempio.webp`, disegno originale) con braci che salgono e luce che tremola; il colore Aether tinge la luce del tempio. I riquadri di testo sono muri di pietra scura a blocchi (texture SVG nel blocco «Pietra» in fondo al file) con le scritte incise in oro caldo e la luce delle torce dall'alto; barra del menu in cuoio rosso e oro.
- **Arena** (`css/41-tema-arena.css` + `js/tema-arena.js`, ispirato ai menu di Ratchet & Clank 3, Ratchet: Gladiator e Jak 2, senza nulla di originale dei giochi): sullo sfondo una stazione spaziale disegnata da zero (`media/arena-stazione.webp`) con due anelli che girano in versi opposti (fasce a spicchi che scorrono, mascherate sulla curva), navicelle, una scia e luci che lampeggiano; riquadri di metallo canna di fucile con cornice d'acciaio, staffe agli angoli e filo arancione; targa del titolo arancione semitrasparente con un leggero disturbo televisivo e asta d'acciaio sotto; filetti ambra. Sul telefono la stazione è ferma. Caratteri: Michroma (titoli), Rajdhani (etichette), Exo 2 (testo).
- Gli effetti laterali e le particelle di sfondo restano in tutti i temi (nei temi chiari diventano scuri come inchiostro, per vedersi sulla carta).
- Tutti seguono il **colore Aether** scelto (Impostazioni sfondo): in Cieli Tersi cambia il cielo (Glaciale = bianco sporco invernale, Oscuro = notte viola…), nel Manuale classico si tinge il foglio.
- **Non cambiano mai**: la Zona Master (e le sue finestre), l'animazione iniziale e la mappa del mondo con le mappe dei continenti. L'elenco di ciò che resta escluso è in cima ai file CSS dei temi (`:is(#ms,#pwo,…)`).
- **Leggerezza:** si scaricano solo gli stili del tema scelto (elenco `TCJ_TEMI_CSS` in `index.html`, caricato da `js/tema-sito.js`). Sul telefono `css/38-temi-telefono.css` spegne da solo gli effetti più pesanti (strati di colore fusi, bordi ruvidi dei titoli, aloni e due delle creature, nuvole che scorrono).
- La scelta resta nel browser (`tcj-tema`); se un personaggio è attivo finisce anche nel suo pacchetto (`tcj_bg_<pg>`, campo `t`) e lo segue su ogni dispositivo.

### Caratteri dei temi (css/37-caratteri-<tema>.css)

Ogni tema ha i suoi caratteri, che stanno in `media/font/web/` (niente più Google Fonts: l'indirizzo dei visitatori non va a terzi) e si scaricano solo se il tema li usa. Sono applicati a titoli, etichette e testo; Zona Master, mappa e Aspetto dell'area restano come sono.

| Tema | Titoli | Etichette e pulsanti | Testo |
|---|---|---|---|
| Cieli Tersi | Cinzel grassetto, maiuscolo | come prima (Barlow Condensed) | come prima |
| Cacciatore | Cinzel nerissimo con bordi ruvidi (filtro `#tcj-ruvido`) | Oswald | come prima |
| Gastrocomiche | Gloria Hallelujah (gesso sulla lavagna) | Patrick Hand | Patrick Hand |
| Reami Dimenticati | Cinzel inciso | Cinzel | EB Garamond |
| Arena | Michroma | Rajdhani | Exo 2 |
| Manuale classico | Great Vibes (calligrafia) | Dancing Script | Dancing Script |

Le regole sono generate partendo dagli stili che usano Cinzel Decorative (titoli), Cinzel (etichette) e Crimson Pro (testo): se si aggiunge una sezione nuova con questi caratteri, conviene aggiungere i suoi selettori ai file dei temi.

## Aspetto dell'Area dello Slayer (js/area-aspetto.js + css/33-area-aspetto.css)

Opzionale, solo per l'area del singolo player: di base resta la **scheda classica**. Dalla barra «Aspetto dell'area» il player può trasformare le sezioni in 📚 libri, ⚗ ampolle, 🗄 cassettiera, 🃏 tavolo pirata, 🔨 attrezzi, 📖 capitoli o 📌 bacheca. Toccando un oggetto si apre sotto solo quella sezione, con gli stessi dati della scheda.

- Gli oggetti sono disegnati realistici: i libri sono volumi in cuoio su uno scaffale (stili di `css/21-libri.css`), le ampolle sono di vetro con liquido, menisco, bolle e tappo di sughero, il tavolo ha assi di legno, candela accesa, monete, dadi e carte illustrate. Le trame (legno, carta, sughero) sono piccole immagini SVG in cima a `css/33-area-aspetto.css`.
- Sul telefono ampolle, carte, cassetti e attrezzi si rimpiccioliscono e stanno in più per riga.
- Misure, forme e inclinazioni partono a caso e restano uguali finché il player non preme «↻ Mescola».
- Con le ampolle, «✎ Personalizza ampolle» permette di scegliere forma e colore di ognuna («↺ Come prima» torna a quella casuale).
- L'ordine degli oggetti è quello della scheda.
- Si salva nella chiave `tcj-asp-<pg>`, dentro il pacchetto online del personaggio.
- Per una sezione nuova della scheda basta il suo `data-pz`: compare da sola. Nome, icona e attrezzo si aggiungono in `NOMI` e `ATTREZZI` in cima al file.

## Codici delle aree dei giocatori

Nel sito non c'è più nessun codice in chiaro: in `js/area-giocatori.js` (PA_HASH) c'è solo l'«impronta» di ogni codice, da cui non si risale al codice vero. Per cambiare il codice di un personaggio:

    node strumenti/impronta.js "NuovoCodice"

e incolla il risultato al posto dell'impronta di quel personaggio. Maiuscole e minuscole non contano.

## Incontri (sezione pubblica + editor del Master)

- La sezione **Incontri** (`sezioni/incontri.js`, `js/incontri.js`) legge `dati/incontri.json`: contiene **solo** ciò che i giocatori possono vedere. Le foto pubblicate, già ritagliate, stanno in `img/incontri/`.
- I dati veri stanno nel repository privato `tcj-master`: `incontri/personaggi.json` (elenco completo, note del Master, interruttori di visibilità) e `incontri/foto/` (galleria delle foto originali).
- Si lavora dalla Zona Master, capitolo «Incontri — Registro dei personaggi» (`js/master-incontri.js`). «📣 Pubblica sul sito» riscrive `dati/incontri.json` e le foto in un'unica modifica: il token del Master deve includere anche `careless-journey` (Contents: Read and write).
- **Due dispositivi insieme** (`js/master-unisci.js`, usato anche dalle Reliquie): se l'elenco online è cambiato altrove, il sito unisce le modifiche campo per campo invece di sovrascriverle. Un testo cambiato in due modi diversi tiene tutte e due le versioni (quelle dei campi letti dai player finiscono nelle note del Master). L'elenco si rilegge all'apertura, tornando sulla pagina e prima di pubblicare. Le modifiche non ancora arrivate online restano nel browser e si riprendono alla riapertura.
- Le foto dell'elenco si scaricano solo quando la loro riga è sullo schermo, e poi restano nella memoria del browser (le usa anche «Mostra su Telegram»).
- Le note dei giocatori sui personaggi stanno nel loro pacchetto (`tcj-inc-<personaggio>`) e seguono il loro salvataggio online.

## Mostra su Telegram (Zona Master · js/master-telegram.js + css/48-master-telegram.css)

Un capitolo della Zona Master, subito dopo «Telegram e messaggi»: si tocca una foto e il bot la manda nel gruppo della campagna. Usa il bot collegato in «Telegram e messaggi» (`window.TCJTG` in `js/master-sessioni.js`); se il bot non è collegato su quel dispositivo, il capitolo lo dice.

- **👤 Personaggi.** Tutti i personaggi degli Incontri, anche quelli non pubblicati (`tcj-master/incontri/personaggi.json`), con la foto ritagliata come nell'editor. Si cerca per nome. Se un personaggio ha più foto si sceglie quale. «Scrivi il nome sotto la foto» parte acceso solo per i personaggi pubblicati, così il nome vero di chi è ancora nascosto non scappa.
- **📁 Cartella.** «Collega la cartella» apre una cartella del computer (per esempio «Careless Journey» sul Desktop): sottocartelle, miniature, ricerca per nome in tutta la cartella. Le immagini non passano da GitHub né dal sito: vanno dal browser a Telegram. Si può aggiungere una scritta sotto la foto, oppure scegliere «Qualità piena» (parte come file: per le mappe grandi e le GIF animate).
  - Chrome, Edge, Opera/Opera GX: il browser si ricorda la cartella (in IndexedDB, solo su quel dispositivo); al massimo chiede un clic su «Riapri». Ricorda anche l'ultima sottocartella aperta.
  - Brave: la funzione è spenta di serie; si accende con `brave://flags/#file-system-access-api` → Enabled e riavvio.
  - Negli altri browser (e su telefono, dove possibile) la cartella si sceglie ogni volta.
- **🗺 Mappe · 🐉 Mostri · 🗡 Oggetti · 📦 Altro · ❔ Da sistemare.** Nessun riconoscimento automatico: la categoria di ogni cartella la decide il Master. Le scelte stanno in `tcj-master/telegram/categorie.json` (`{ "v": 1, "cartelle": { "Mappe": "mappe", "NPC › Mael": "pers", "Da rivisitare › Prompt": "nascosta" } }`, percorsi relativi alla cartella collegata, separati da « › »; `"."` = le immagini sciolte nella cartella principale) e valgono su tutti i dispositivi con il token del Master. Valori: `pers`, `mappe`, `mostri`, `oggetti`, `altro`, `nascosta` (non compare in nessuna categoria, resta solo in Cartella). Una scelta vale anche per le sottocartelle, salvo che abbiano una scelta loro. Le cartelle senza scelta stanno in **Da sistemare**, raggruppate per cartella principale con «Metti in»; nelle altre categorie ogni sottocartella ha «Sposta in». Le immagini delle cartelle segnate Personaggi compaiono in fondo alla scheda Personaggi, sotto «Dalla cartella». ↻ rilegge la cartella dopo aver aggiunto file.
- **Cartelle chiuse.** Nelle categorie basta toccare il nome di una cartella (▾/▸) per chiuderla: resta solo il nome con il numero di immagini e le sue miniature non si caricano finché non la riapri (così le categorie piene si aprono più in fretta). Le cartelle chiuse si salvano in `categorie.json` (`chiuse`) e valgono su tutti i dispositivi; cercando per nome si vedono comunque i risultati.
- Le foto partono come JPEG con il lato lungo al massimo di 2560 px (le parti trasparenti diventano scure), sotto il limite di 10 MB di Telegram.

## Messaggi: chat di gruppo ed eliminazione (js/sessioni.js · css/47-sessioni.css)

- La linguetta ✉ ha due conversazioni per i giocatori: **🔒 Con il Master** (privata, `tcj-<personaggio>/messaggi.json`) e **👥 Gruppo** (tutti gli Slayer e il Master, `gruppo/chat-gruppo.json`). Il Master ha i tre Slayer più «Gruppo». Nella chat di gruppo il Master ha solo «Mostra a schermo» (niente lingue, niente «A tutti»); un'immagine del Master nel gruppo va in grande solo se segnata «Mostra a schermo».
- **☑ Seleziona** → si toccano i messaggi → **🗑 Elimina**. I giocatori possono scegliere solo i propri, il Master tutti.
- Messaggio eliminato da un giocatore: resta nel file con `del: { da, t }`, sparisce per tutti tranne il Master, che lo vede in trasparenza con «🗑 eliminato» e un **OK** per toglierlo davvero; in cima compare «N messaggi eliminati (li vedi solo tu) · Togli gli eliminati». Quello che elimina il Master sparisce subito per tutti.
- **Svuota chat** (solo Master, in modalità Seleziona): cancella l'intera conversazione, con conferma.
- Nota: un messaggio eliminato da un giocatore resta nel file finché il Master non preme OK; chi sa leggere i file di GitHub con il proprio token potrebbe ancora trovarlo (la chat privata la legge solo quel giocatore, quella di gruppo tutti).

## Zona Master: caricamento e salti rapidi

- **Solo per il Master.** I programmi e gli stili della Zona Master (`js/master-*.js` tranne `master-cache.js` e `master-accesso.js`, `js/plancia-galleria.js` e i loro CSS) in `index.html` sono dentro `tcjSoloMaster('…')` (definita in `js/master-cache.js`, che ora sta prima dei CSS): si scaricano solo dove c'è il token del Master con i contenuti già scaricati. Con la stessa idea `tcjSolo('zona' | 'master' | 'scheda', '…')`, nello stesso file, scrive un pezzo solo nella Zona Master, solo per il Master (anche sul sito completo) o solo nel sito della scheda. Per tutti restano l'accesso (🔒 Master) e l'animazione del sigillo. Un nuovo file solo-Master va aggiunto allo stesso modo.
- **Salti rapidi** (`js/master-plancia.js`): dentro un capitolo aperto, la barra in alto (resta ferma mentre si scorre) ha «◂ Plancia», ◀ ▶ per il capitolo precedente/successivo e tutti i capitoli in fila: un tocco apre l'altro capitolo senza tornare alla libreria.
- **Plancia di comando** (`js/master-plancia.js`, unica vista): i capitoli come riquadri divisi in gruppi — ⚡ Strumenti rapidi (Incontri, Reliquie, Mostra su Telegram, più grandi), 🎲 Al tavolo, 🌍 Mondo e personaggi, 📝 Appunti e segreti, ✦ Altri capitoli. Gruppo e icona si ricavano dal titolo e dal sottotitolo del capitolo con le regole dell'elenco `GRUPPI`; quello che non si riconosce va in «Altri capitoli». Sui riquadri di Sessione e Telegram c'è una riga di stato dal vivo.

## Scegliere un Behemoth (js/scegli-behemoth.js · css/49-scegli-behemoth.css)

`tcjScegliBehemoth({ titolo, scelto })` apre una finestra con tutti i Behemoth divisi per elemento (titolo con l'emoji dell'Aether), ognuno con il suo token (la copia piccola `beh/p/<nome>.webp`), la categoria, una ricerca per nome e i filtri per elemento; restituisce una Promise con il nome scelto. `tcjBehToken(nome)` dà solo l'immagine del token. Vale per tutti: la usa la Stiva (Parti di mostro › «Behemoth affrontato», ora un pulsante con il token al posto del menu a tendina). In plancia (Zona Master) il nome del Behemoth in testa alla scheda apre la galleria, che ora è divisa per elemento.

## Visioni del Master (js/master-visioni.js · js/visione.js)

Dal 14/12/2026. Zona Master › Plancia › «🌀 Visione»: il Master sceglie uno o più player, un elemento (o «l'Aether di ciascuno»), una lingua (o «la lingua madre di ciascuno», o nessuna) e un testo; con «👁 Prova qui» la vede sul proprio schermo, con «🌀 Manda» la scrive nel repository privato di ogni player scelto (`tcj-<player>/visione.json`). Su qualunque sito della campagna il player stia guardando (`js/siti-menu.js` la controlla ogni 12 secondi circa, solo se mandata negli ultimi 3 minuti; finché quel file non esiste, una volta al minuto) parte la visione, al massimo 10 secondi: lo schermo sfuma nel colore dell'elemento e arriva il suo effetto (`js/sblocco-zone.js`: Glaciale ghiaccio che si crepa, Oscuro catrame dai bordi, Terrestre edera e rovi, Radiante luce dal centro che poi torna al centro, Ardente fiamme dal basso che poi ridiscendono, Folgorante scosse dal centro che si allargano e si richiudono; i primi tre erano la vecchia animazione di sblocco dell'Area dello Slayer, tolta dall'ingresso nell'area), poi al centro la scritta nella lingua scelta che si ricompone lettera per lettera nel testo vero. Nessun simbolo: solo la scritta.

## Avvisi a tutti i siti (js/siti-menu.js)

Quando il Master accende uno scontro (stato.json › ini.on, con l'ora d'inizio ini.t0) o consiglia un brano dal sito della Musica (musica.json › ora), a ogni player con il token sul dispositivo compare per 10 secondi un avviso in alto, su qualunque sito della campagna. Una volta sola per evento e solo se recente (10 minuti).

## Tolti o cambiati il 23/12/2026
- **Icone dei Behemoth:** in `beh/` sono tutte da 512 punti e le usa solo la scheda del Bestiario; gli elenchi (Bestiario, catalogo, Plancia, scelta del Behemoth) usano le copie da 320 in `beh/p/`, e quella grande solo se la piccola manca. Le copie si rifanno con `python3 strumenti/icone_behemoth.py`. L'icona del Drask Tuonante ora si chiama `drask_tuonante.webp` come il suo nome: non serve più l'eccezione nel codice.
- **Materiali:** la coda del Quillshot Fiammeggiante dà «Aculeo Caudale Ardente» (prima aveva lo stesso nome di quello dell'Embermane); le zampe posteriori del Torgadoro danno «Scaglia del Tallone Incrinata» (prima «delle Nocche», rimasto da quando la parte erano i guanti).
- **Diario di bordo** e scena di inizio/fine sessione: tolti dal sito e dalla Zona Master. In `js/sessioni.js` restano messaggi, chat di gruppo e lingue (il nome del file è rimasto perché lo usano anche gli altri siti). Il file `sessioni.json` nel repository privato `gruppo` non viene più letto né scritto.
- **Vecchia sezione «Il Mondo»** (`sezioni/mondo.js`) e **riquadro sotto la mappa** (`dati/continenti.js`): tolti, dicevano cose superate. La ricerca (⌕ Cerca) trova le isole, anche con il nome della capitale, e apre la loro pagina.
- **Colori e tema**: `temaApplica()` (`js/tema-sito.js`) e `paTheme()` (`js/area-giocatori.js`) si chiamano a vicenda; la variabile `inCorso` serve a non farle girare a vuoto. Non toglierla.
- **Modifiche alla scheda fatte dal sito** (per esempio i PV di «Fine turno»): chi scrive la scheda senza passare da `scSave()` deve avvisare `tcjSchedaAggiornata()` (`js/sync-siti.js`), altrimenti la modifica successiva del giocatore va persa.
- **Zona Master:** «Apri l'area» apre il sito della scheda; nella barra dei turni «▶ Comincia: tocca a…» quando le iniziative ci sono e nessuno ha ancora cominciato; sulla barra dei PV della Plancia le tacche della furia sono al 75% e al 30%. Note e Plancia riprovano da sole a salvare quando torna la linea, e non si riscrivono online se non è cambiato niente (`js/master-dati.js`). Tolte le righe mai usate: la vecchia scheda stretta e il vecchio elenco delle parti in `js/contenuti-e-master.js`, le funzioni doppie in `js/master-scontro.js`.
- **Sito della scheda:** tolta la linguetta «Master» accanto ai personaggi (gli scontri si fanno nella Zona Master). Quel sito non scarica più i programmi della Plancia; `dati/plancia.js` gli serve ancora per la stiva.
- **Il sito della Zona Master non scarica più le sezioni che non mostra** (mappa, nave, Manuale…): l'elenco è `SALTA` in `zona_master/index.html`. Le funzioni che costruiscono quelle sezioni lì girano senza fermare il resto: lo dice un piccolo script di `index.html`, prima di `js/npc-armi.js`. Un file nuovo del sito, se non è in quell'elenco, si carica come sempre. Se si toglie dal sito una funzione che la Zona usa, va provata anche lì.
- **Vecchi editor della scheda** («✎ Modifica area» e «⤡ Sistema»): tolti, resta solo «✥ Componi» nel sito della scheda. Nella disposizione salvata non servono più i campi `a` e `x`; se una scheda vecchia li ha ancora, `a` viene letto come altezza e `x` ignorato.
- **Sito della scheda:** senza «⌕ Cerca» (cercava cose che stanno solo qui) e senza stili e programmi di mappe, Maelstrom, Manuale e libri: l'elenco è in `tcj-schede/strumenti/genera.py`.
- **Finestra per ritagliare il ritratto** (`#pcrop`): spostata da `sezioni/nave.js` a `sezioni/scheda.js`, perché il sito della scheda non carica la nave.
- **Durata degli stati e degli effetti:** ovunque in round. Proiettile Oscuro: CD 7, come nel Manuale.
- **Barra dei turni che compare a tutti durante lo scontro** (`#gi-pop` in `js/gruppo.js`, stili in `css/50-barra-turni.css`): non si può più ridurre a icona, a scontro aperto c'è sempre. Ridotta dopo averla spostata a mano finiva fuori dallo schermo. A tutti è ripartita dall'alto una volta sola (chiave `tcj-gi-ver`); posizione, punto scelto trascinandola, grandezza e verso restano per gli scontri dopo, su quel dispositivo. Nel sito della scheda la pagina le fa posto con le misure `--gi-fine`, `--gi-sx` e `--gi-alta` che scrive la barra stessa.

## Lingue e traduttore (24/12/2026)

- **Dove stanno:** alfabeti in `js/lingue.js`, traduttore in `js/traduttore.js`, stile in `css/47-sessioni.css`, fogli PDF in `media/alfabeti/`. Li usano chat, visioni, Telegram e il sito `tcj-traduttore`, che è solo una pagina.
- **Dopo ogni modifica a un alfabeto** si rifanno i fogli PDF con `node strumenti/fogli_alfabeti.js` (serve Playwright con Chrome), poi `node strumenti/versiona.js`.
- **Nomi:** i giocatori vedono `LINGUE.posto()`, il Master `LINGUE.nome()`. Di una lingua i giocatori leggono solo «…» (in chat «Lingua …»), anche nel PDF.
- **Numeri:** restano normali, tranne nei Tecnoslayer (simboli propri) e nel Solcavuoto (un anello per cifra, dall'esterno all'interno: trattino 1, cerchietto 5, vuoto 0). La regola compare in «Alfabeto», in «Leggi» e nel PDF.
- **Primordiali:** la F ha un segno suo (prima era uguale alla P). C e K, J e Y, V e W restano uguali tra loro.
- **Parole lunghe:** vanno a capo solo quando non stanno in una riga. **Immagini:** l'altezza si misura isolata dallo stile della pagina; il nome del file non contiene la frase.
- Tolti il vecchio trascrittore elfico (`js/tengwar.js` e il suo carattere) e la vecchia scrittura indiana.

## Animazioni e caricamenti (24/12/2026)

- **Apertura (js/intro.js): la disegna il processore**, non la scheda grafica (`willReadFrequently`), al massimo con 2 milioni di punti. Su un computer la scheda grafica si era bloccata mentre sommava la luce: schermo tutto bianco e anche il resto del browser illuminato. Aspetto uguale; su uno schermo 4K va da 15 a 55 fotogrammi al secondo. Il buio di fondo si stende a tinta unita a ogni fotogramma, così la luce non si può accumulare.
- **Non si può restare chiusi fuori:** la copertura si toglie da sola se un programma non arriva (index.html, `tcjViaIntro`), se il disegno ha un intoppo o se la scheda grafica si riavvia.
- **«Un pezzo del sito non è arrivato»** (primo script di index.html, vale anche per la scheda e la Zona Master): compare se un programma o un foglio di stile non si scarica, con il pulsante per ricaricare.
- Particelle di sfondo, particelle delle isole e raggi del tema oro si disegnano senza sommare la luce: aspetto uguale. Sigillo del Master, Maelstrom e visioni hanno un limite ai punti da disegnare sugli schermi grandi; le visioni in Bassa ne usano la metà.
- **Barra dei turni:** la luce su chi è di turno batte tre volte e poi resta ferma. All'infinito, durante uno scontro, occupava un terzo di processore su Bestiario, Traduttore, Musica e Mappa, anche in Bassa.
- **js/risparmio.js:** i disegni animati (Mappa del Mondo) girano solo quando si vedono, non più quando sono vicini.
- **js/siti-menu.js** passa la lettura di musica.json al sito della Musica con l'evento `tcj-musica`: un solo programma legge quel file.

## Più leggero per i computer vecchi (24/12/2026)

- **File scritti solo dove servono:** strumenti di combattimento e stili della Zona Master (`tcjSolo`), i programmi dei temi Cacciatore e Arena (`TCJ_TEMI_JS` in `index.html`, li carica anche `js/tema-sito.js` quando si cambia tema), il mondo dell'animazione d'apertura (`dati/terra.js`, insieme a `js/intro.js`), le stanze della nave (gruppo «nave»).
- **Foto degli Incontri:** gli elenchi usano le copie piccole di `img/p/`; se una manca si vede quella intera. «📣 Pubblica sul sito» crea e toglie anche le copie.
- **Letture da GitHub:** `js/gruppo.js`, dopo aver letto stato.json, lo passa agli altri con l'evento `tcj-stato`: `js/siti-menu.js` non lo legge più per conto suo. Un file che ancora non esiste (visione.json di chi non ne ha mai ricevute) si cerca una volta al minuto: ogni «non trovato» conta nel limite di GitHub.
- **Disegno della nave** (`sezioni/nave.js`): contorno con misure arrotondate dentro un gruppo in scala, stesso aspetto.
- **Ramsgate** dal telefono risponde anche al tocco vicino, non solo al centro (cerchio trasparente `.rg-dito`).
- **Ricerca (⌕ Cerca):** trova anche Calendario, Nave, Viaggi, Traduttore, Reliquie e, con un'area aperta, le singole Corone. Una voce che si apre con un pulsante si aggiunge in `skBuild` con `cosa(testo, gruppo, funzione)`.
- **Tolti:** `dati/ritratti-giocatori.js` (vecchia animazione di sblocco), tre caratteri mai mostrati, circa 14 KB di stili e una decina di funzioni che nessuno chiamava, `css/27` (le due righe che servivano sono in `css/40-novita.css`).

## Sistemazioni del 25/12/2026

- **Zona Master tutta in oro:** le parti rimaste rosse (riquadri della Plancia, Incontri, Reliquie, Telegram, linee tra i capitoli) hanno la versione dorata; `strumenti/tema-oro.js` guarda anche `css/11`, `23`, `28` e `47`. Restano rossi di proposito: barra dei PV, «Nemico», errori, messaggi da leggere, colori dei tonici.
- **Plancia Behemoth:** `plRender` rifà solo la scheda cambiata, non più tutte. Ogni scheda ricorda il testo con cui è stata disegnata (`_h`); quella toccata si rifà sempre.
- **Paradosso** (glifi galattici): i segni vengono da `media/font/noto-segni.woff2` (2 KB, si scarica solo se serve), così si leggono anche dove il sistema non li ha. In Paradosso e in «…» le parole non si spezzano più a metà andando a capo.
- **Tolto** da `js/master-sessioni.js` l'ascolto dei comandi dalla pagina (`/incontri`, `/help` quando mancava il bot sempre acceso): i comandi li gestisce solo `bot/worker.js`.
