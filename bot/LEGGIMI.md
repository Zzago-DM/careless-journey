# Il bot della Careless (sempre acceso)

Il file `worker.js` è il bot Telegram della campagna. Gira gratis su **Cloudflare Workers** e risponde sempre, anche a sito chiuso. Il sito non lo carica mai: non lo rende più pesante.

## Cosa fa

- **Dadi come il vecchio DiceRollerBot**: `/d20`, `/3d4`, `/d6+5`, `/4d6h3`, `/4d6l2`, `/2d20h1+5`, `/6x4d6h3`, `/(7x4d6h3)h6`, `/2xd20+5`, `/d20+5x3l1`, espressioni con `+ - * / ( )`, `/keyboard`, `/custom`, `/hide`, `/stats`.
- **Percentuali**: `/tira 3d8+4 +50% +50%`. Prima i dadi e i bonus, poi le percentuali sommate, arrotondando per eccesso.
- **`/d20 +5`**: con i pulsanti Vantaggio, Svantaggio e Normale.
- **`/sono Athena`**: collega l'account Telegram al personaggio (una volta sola).
- **`/attbeh`** (contro un Behemoth): legge la scheda e tira **solo i danni** (il tiro per colpire lo fanno i player col D20), con il modificatore dell'arma, le celle e le cariche. Si possono aggiungere parole: `mir`, `lac`, `sto`, `testa` (solo stordente), `el`, `stordito`, `furioso`, `aether`, `+2`, `+50%`. I pulsanti sotto il risultato cambiano le scelte e ricalcolano **con gli stessi dadi**; «🎲 Ritira» tira di nuovo lo stesso colpo; «💥 CRITICO» mette i dadi al massimo; «⚔ Tira il secondo colpo» (armi bilanciate e leggere) tira i danni del secondo attacco, che va a segno da solo, in un nuovo messaggio.
- **Stati alterati**: `/attbeh` e `/attply` leggono gli stati che il gruppo vede sul sito (Frenesia modificatore FOR +8, Ghiacciato modificatore DES −3, Ibernato modificatore DES −5 (gli stati toccano il modificatore, non il punteggio), Sovraesposto svantaggio ai tiri di DES, Elettrificato/Fulminato niente azioni secondarie, Stordito avviso) e li mettono nel conto da soli.
- **`/attply`** (contro un umano o un player): DES senza il modificatore dell'arma contro CD 13, danni con FOR, niente celle e niente cariche. `/attply supporto` (o `/attsup`) usa pistola o arco.
- **`/attacco`**: sceglie da solo tra i due secondo il combattimento impostato dal Master (Behemoth o NPC); nello scontro misto chiede chi si colpisce. **`/attfre`**: contro un Behemoth in Frenesia. **`/att`**: solo i dadi dell'arma, senza nessun modificatore.
- **Cariche**: dopo ogni attacco il bot dice quante cariche dà il colpo; i player le segnano sulla loro scheda del sito (il bot non tiene un contatore).
- **`/abb`**: menu con le abilità della propria arma; si tocca quella che si usa e il bot tira con il conto giusto (colpo potenziato, quadretti della Carica Rivalsa, parti vicine dello Schianto Rovinoso…). Si possono usare sempre: il contatore scende di 3 se ci sono cariche. Gli effetti dopo il colpo, come il +6 dell'ascia ripresa al volo, li scrive il bot come promemoria e li aggiunge il giocatore (per esempio `/attbeh +6`).
- **`/add +2`**, **`/add +50%`**: bonus dati **da un compagno** all'ultimo attacco, con gli stessi dadi. I numeri si sommano alla fine, dopo le percentuali; le percentuali si sommano alle altre. **`/sub`** toglie (`/sub 2`, `/sub 25%`). **`/add azzera`** toglie tutti i bonus. I bonus del giocatore stesso si scrivono insieme all'attacco (`/attbeh +2`) e vanno prima delle percentuali.
- **`/parti`**: tutte le parti di mostro nella stiva adesso (gruppo/stiva.json).
- **`/monete`**: la cassa del gruppo, per tipo e il totale.
- **`/sono master`**: il Master (il primo che lo scrive) può toccare i pulsanti degli attacchi di tutti.
- **`/siti`**: i link di tutti i siti della campagna, del Manuale e del tavolo su Owlbear. **`/stats`**: quanti tiri oggi e negli ultimi 7 giorni. **`/help`**: l'elenco dei comandi.
- **Tiri fatti dal sito**: quando un player tira dalla sua scheda, il sito avvisa il bot, che rilegge `gruppo/stato.json` e scrive il tiro nel gruppo.
- L'elenco dei comandi su Telegram si aggiorna da solo quando cambia.
- Tolti il 16/12/2026 insieme a «Inizia» e «Fine sessione»: `/guadagni` e `/riepilogo`.

## Come si accende (una volta sola)

1. **Chiave GitHub di sola lettura**: github.com › Settings › Developer settings › Fine-grained tokens › Generate new token.
   - Resource owner: **Zzago-DM**. Scadenza: 1 anno.
   - Repository access: **Only select repositories** › `tcj-athena`, `tcj-panlan`, `tcj-asonnes`, `gruppo`.
   - Permissions › Repository permissions › **Contents: Read-only**. Nient'altro.
2. **Cloudflare** (dash.cloudflare.com, account gratuito) › Workers & Pages › Create › Create Worker › nome `careless-bot` › Deploy.
3. **Edit code**: cancella tutto, incolla il contenuto di `worker.js` › Deploy.
4. **KV**: Storage & Databases › KV › Create › nome `tcj`. Poi nel Worker › Settings › Bindings › Add › KV namespace › Variable name **`TCJ`** › namespace `tcj`.
5. **Variabili** (Worker › Settings › Variables and Secrets › Add), tutte di tipo *Secret* tranne l'ultima:
   - `BOT_TOKEN`: il token del bot della Careless (lo stesso che c'è nel sito).
   - `GH_TOKEN`: la chiave del punto 1.
   - `SECRET`: una parola a piacere, senza spazi.
   - `BOT_NAME` (*Text*): il nome del bot senza la @.
6. Apri una volta `https://careless-bot.<tuo-nome>.workers.dev/setup?k=<SECRET>`: deve dire «Webhook: attivo».
7. Togli dal gruppo il vecchio DiceRollerBot. Ogni giocatore scrive una volta `/sono <nome>`.

Da quel momento il sito smette di ascoltare i comandi da solo (li gestisce il bot). Gli avvisi che il sito manda nel gruppo continuano come prima.

## Aggiornare il bot

Il Worker è collegato a GitHub (Impostazioni › Compilazioni, percorso «bot»): quando `worker.js` cambia, Cloudflare lo rimette online da solo. A mano, in caso di bisogno: Cloudflare › il Worker › Edit code › incolla la versione nuova › Deploy. Se sono cambiati i comandi, riapri anche `/setup?k=<SECRET>` per aggiornare il menu «/».

<!-- controllo collegamento Cloudflare: 2026-11-30 09:05 -->
