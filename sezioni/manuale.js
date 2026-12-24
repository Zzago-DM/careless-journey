/* Sezione: Manuale dello Slayer — testo e struttura HTML.
   Viene inserita nella pagina esattamente nel punto in cui index.html la richiama.
   Le schede di armi e celle sono costruite dai dati in dati/manuale.js. */
tcjSezione(`<section id="manuale">
  <div class="si">
    <div class="sh"><div class="sl">Regole</div><h2 class="st">Manuale dello Slayer</h2><div class="sline"></div><p class="sdesc">Le regole per giocare, spiegate in ordine: dalle basi al combattimento, fino a celle, elementi e progressione.</p></div>
    <div class="cta-row"><a href="https://zzago-dm.github.io/Manuale-Cacciatore/Manuale_dello_slayer.pdf" target="_blank" rel="noopener noreferrer" class="tcj-cta cta-manuale">📖 Manuale dello Slayer (PDF)</a><a href="https://www.owlbear.rodeo/room/jrCXLMk2u9Yz/The%20Faint%20Maker" target="_blank" rel="noopener noreferrer" class="tcj-cta tcj-cta-fuoco">⚔ Entra al tavolo · Owlbear Rodeo</a></div>
    <div class="mtabs">
      <button class="mtab active" data-p="basi" onclick="swTab('basi',this)">Le basi</button>
      <button class="mtab" data-p="combattimento" onclick="swTab('combattimento',this)">Combattimento</button>
      <button class="mtab" data-p="tipologie" onclick="swTab('tipologie',this)">Tipi di attacco</button>
      <button class="mtab" data-p="behemoth-turno" onclick="swTab('behemoth-turno',this)">Il Behemoth</button>
      <button class="mtab" data-p="armi" onclick="swTab('armi',this)">Armi</button>
      <button class="mtab" data-p="celle" onclick="swTab('celle',this)">Celle di Aether</button>
      <button class="mtab" data-p="elementi" onclick="swTab('elementi',this)">Nuclei &amp; Elementi</button>
      <button class="mtab" data-p="stati" onclick="swTab('stati',this)">Stati alterati</button>
      <button class="mtab" data-p="equipaggiamento" onclick="swTab('equipaggiamento',this)">Tonici &amp; Piloni</button>
      <button class="mtab" data-p="supporto" onclick="swTab('supporto',this)">Armi di supporto</button>
      <button class="mtab" data-p="progressione" onclick="swTab('progressione',this)">Progressione</button>
      <button class="mtab" data-p="omnicelle" onclick="swTab('omnicelle',this)">Omnicelle &amp; AMP</button>
      <button class="mtab" data-p="avventura" onclick="swTab('avventura',this)">All'avventura</button>
      <button class="mtab" data-p="ramsgate" onclick="swTab('ramsgate',this)">Ramsgate &amp; monete</button>
    </div>
    <div class="bbox" id="bbox-manuale">

    <!-- ===================== LE BASI ===================== -->
    <div class="mpanel active" id="p-basi">
      <p class="mn-lead">Ogni giocatore guida uno <b>Slayer</b>: un cacciatore addestrato ad affrontare i <b>Behemoth</b>, creature nate dall'eccesso di Aether. Si caccia in gruppo, e la cooperazione non è facoltativa: un gruppo disorganizzato, anche se forte, è destinato a fallire.</p>
      <p class="mn-p">I giocatori dicono <b>cosa fanno</b> i loro Slayer e quali rischi vogliono correre; i dadi stabiliscono <b>se ci riescono</b> e a che prezzo; il <b>Master</b> descrive il mondo, interpreta i Behemoth, decide quando serve un tiro e ha l'ultima parola su ciò che accade.</p>

      <h3 class="mn-h">Le sei caratteristiche</h3>
      <p class="mn-p">Le capacità del personaggio sono descritte da sei caratteristiche. Quando il Master chiede un tiro, al risultato del dado aggiungi il <b>bonus</b> della caratteristica coinvolta.</p>
      <div class="mn-tw"><table class="tcj-t"><thead><tr><th style="width:26%">Caratteristica</th><th>Cosa misura</th></tr></thead><tbody>
        <tr><td><b>Forza</b> (FOR)</td><td>Potenza fisica, atletismo, forza bruta. Quanto danno fai appoggiandoti a un muro.</td></tr>
        <tr><td><b>Destrezza</b> (DES)</td><td>Agilità, riflessi ed equilibrio: «vola come una farfalla, pungi come un'ape».</td></tr>
        <tr><td><b>Costituzione</b> (COST)</td><td>Salute, vigore e resistenza. Quanto reggi quando quel muro ti crolla addosso.</td></tr>
        <tr><td><b>Intelligenza</b> (INT)</td><td>Acume, memoria e capacità di ragionare.</td></tr>
        <tr><td><b>Saggezza</b> (SAG)</td><td>Sintonia con ciò che ti circonda: intuito, perspicacia, buon senso pratico.</td></tr>
        <tr><td><b>Carisma</b> (CAR)</td><td>Capacità di trattare con gli altri: sicurezza, eloquenza, fascino.</td></tr>
      </tbody></table></div>

      <h3 class="mn-h">Il bonus di caratteristica</h3>
      <div class="mn-tw"><table class="tcj-t"><thead><tr><th>Punteggio</th><th>8–9</th><th>10–11</th><th>12–13</th><th>14–15</th><th>16–17</th><th>18–19</th><th>20–21</th></tr></thead><tbody>
        <tr><td><b>Bonus</b></td><td>−1</td><td>+0</td><td>+1</td><td>+2</td><td>+3</td><td>+4</td><td>+5</td></tr>
      </tbody></table></div>
      <p class="mn-p">E così via: ogni 2 punti, +1. Il bonus si calcola sul punteggio di base. I modificatori dell'arma (DES e COST) contano <b>solo contro i Behemoth</b>.</p>

      <h3 class="mn-h">Competenze</h3>
      <p class="mn-p">Le competenze sono le attività in cui il tuo Slayer è particolarmente bravo. Ogni personaggio ne ha <b>5</b> fin dall'inizio. Quando fai un tiro che rientra in una tua competenza, aggiungi il tuo <b>bonus di competenza</b> (+2 ai livelli 1–4, poi +1 ai livelli 5, 9, 13 e 17) oltre al normale bonus della caratteristica.</p>
      <div class="mn-skills">
        <div>Acrobatica <span class="mn-chip">DES</span></div>
        <div>Ammaestrare creature <span class="mn-chip">SAG</span></div>
        <div>Atletica <span class="mn-chip">FOR</span></div>
        <div>Behemothologia <span class="mn-chip">INT</span></div>
        <div>Furtività <span class="mn-chip">DES</span></div>
        <div>Inganno <span class="mn-chip">CAR</span></div>
        <div>Intimidire <span class="mn-chip">CAR</span></div>
        <div>Intrattenere <span class="mn-chip">CAR</span></div>
        <div>Intuizione <span class="mn-chip">SAG</span></div>
        <div>Investigare <span class="mn-chip">INT</span></div>
        <div>Natura <span class="mn-chip">SAG</span></div>
        <div>Percezione <span class="mn-chip">SAG</span></div>
        <div>Persuasione <span class="mn-chip">CAR</span></div>
        <div>Pozioni <span class="mn-chip">INT</span></div>
        <div>Rapidità di mano <span class="mn-chip">DES</span></div>
        <div>Sopravvivenza <span class="mn-chip">SAG</span></div>
        <div>Storia <span class="mn-chip">INT</span></div>
        <div>Tradizioni <span class="mn-chip">INT</span></div>
      </div>

      <h3 class="mn-h">Quando si tira</h3>
      <p class="mn-p">Non si tira per tutto: aprire una porta o comprare tonici non richiede dadi. Si tira quando l'esito è incerto e sbagliare ha delle conseguenze. Decide il Master se serve un tiro, quale caratteristica usare e quale competenza c'entra. Si tira <b>1D20</b>, si aggiunge l'eventuale bonus e si confronta con la <b>CD</b>: se il risultato è uguale o più alto, l'azione riesce.</p>
      <div class="mn-tw"><table class="tcj-t"><thead><tr><th style="width:26%">Tipo di tiro</th><th>Come si fa</th></tr></thead><tbody>
        <tr><td><b>Tiro puro</b></td><td>Solo il dado. Si usa per rialzarsi da terra.</td></tr>
        <tr><td><b>Prova di caratteristica</b></td><td>Dado + bonus della caratteristica. Per esempio, sfondare una porta è dado + bonus FOR.</td></tr>
        <tr><td><b>Prova di competenza</b></td><td>Dado + bonus della caratteristica + bonus di competenza, se lo Slayer ha quella competenza.</td></tr>
        <tr><td><b>Tiro salvezza</b></td><td>Dado + bonus della caratteristica richiesta, per resistere a qualcosa che ti succede. Contro gli stati dei Behemoth la CD è sempre <b>13</b>.</td></tr>
      </tbody></table></div>
      <h3 class="mn-h">Quanto è difficile</h3>
      <div class="mn-tw"><table class="tcj-t"><thead><tr><th style="width:18%">CD</th><th>Difficoltà</th></tr></thead><tbody>
        <tr><td><b>5</b></td><td>Molto facile: quasi tutti ci riescono.</td></tr>
        <tr><td><b>7</b></td><td>Facile.</td></tr>
        <tr><td><b>9</b></td><td>Alla portata di chiunque ci metta un minimo d'impegno.</td></tr>
        <tr><td><b>11</b></td><td>Impegnativa.</td></tr>
        <tr><td><b>13</b></td><td>Difficile per una persona comune; normale per uno Slayer.</td></tr>
      </tbody></table></div>
      <p class="mn-p">E così via, salendo di 2 in 2: le CD sono sempre numeri dispari. Alcuni tiri hanno CD fisse: schivare un Behemoth è sempre 15, rialzarsi da terra arriva fino a 19.</p>
      <ul class="mn-list">
        <li><b>20 naturale:</b> in un attacco è sempre un colpo critico.</li>
        <li><b>1 naturale:</b> qualcosa va storto. Quanto va male lo decide il Master.</li>
        <li><b>Prove contrapposte:</b> quando due personaggi si sfidano (una gara di forza, un inseguimento), tirano tutti e due e vince il più alto.</li>
        <li><b>Aiutare un compagno:</b> se ha senso nella scena, chi viene aiutato tira con vantaggio; chi aiuta non tira.</li>
      </ul>

      <h3 class="mn-h">Benny e Ispirazioni</h3>
      <ul class="mn-list">
        <li><b>Benny:</b> ogni Slayer ne ha <b>3</b> all'inizio di ogni avventura. Ne spendi uno per rifare un tiro qualsiasi che non ti convince, e vale sempre il nuovo risultato, anche se è peggiore. Nel Time-out, tra una missione e l'altra, il Master può ricaricarli.</li>
        <li><b>Ispirazioni:</b> si parte con <b>0</b>, le concede il Master. Con un'Ispirazione descrivi una scena e la fai accadere, saltando tutti i tiri che servirebbero per arrivarci. Serve sempre l'approvazione del Master.</li>
      </ul>

      <h3 class="mn-h">I danni in più: le percentuali</h3>
      <p class="mn-p">Colpo potenziato, celle, nucleo contro l'elemento opposto, lacerazione, testa per lo stordimento: i danni in più sono sempre in percentuale, e <b>le percentuali si sommano</b>, non si moltiplicano (due +50% fanno +100%, cioè il doppio).</p>
      <div class="mn-tw"><table class="tcj-t"><thead><tr><th>Scritto</th><th>Come si fa</th><th>Uguale a</th></tr></thead><tbody>
        <tr><td><b>+20%</b></td><td>aggiungi un quinto</td><td>×1,2</td></tr>
        <tr><td><b>+25%</b></td><td>aggiungi un quarto</td><td>×1,25</td></tr>
        <tr><td><b>+50%</b></td><td>aggiungi la metà</td><td>×1,5</td></tr>
        <tr><td><b>+100%</b></td><td>raddoppi</td><td>×2</td></tr>
      </tbody></table></div>
      <ol class="mn-steps">
        <li>Tiri i dadi. Se è un colpo critico, prendi il massimo.</li>
        <li>Aggiungi il bonus della tua caratteristica (FOR o DES).</li>
        <li>Sommi le percentuali che valgono per quel colpo e le applichi al totale. Se viene un numero con la virgola, arrotondi per eccesso.</li>
        <li>Alla fine aggiungi tutti gli altri numeri: i bonus delle abilità (come il +6 dell'ascia ripresa al volo o la rincorsa della Carica Rivalsa), i tonici e i bonus fissi dati da un compagno. Questi non si moltiplicano.</li>
      </ol>
      <div class="mn-note"><span class="mn-k">Quando le regole non bastano</span>Decide il Master, e la sua parola vale per quella scena. Se la cosa si ripete, conviene decidere insieme una regola e scriverla.</div>

      <h3 class="mn-h">Parole da conoscere</h3>
      <div class="mn-gl">
        <div><b>CD (Classe Difficoltà)</b>Il numero che il tuo tiro deve superare perché l'azione riesca.</div>
        <div><b>1D20, 2D6…</b>Quanti dadi tirare e di che tipo: «2D6» significa due dadi a sei facce.</div>
        <div><b>Tiro puro</b>Tiri il dado così com'è, senza aggiungere bonus.</div>
        <div><b>Bonus</b>Il numero che una caratteristica (FOR, DES, COST…) aggiunge ai tiri.</div>
        <div><b>Round e turno</b>Un round è il giro completo in cui agiscono tutti, Behemoth compreso, nell'ordine dell'iniziativa. Il turno è il momento in cui agisci tu. Tutte le durate si contano in round.</div>
        <div><b>Quadretto</b>L'unità di misura per spostamenti, distanze e aree (per esempio 3×3).</div>
        <div><b>Parte</b>Ogni Behemoth ha parti (testa, zampe, coda…) che si possono colpire e rompere.</div>
        <div><b>Carica Aetherica</b>L'energia che accumuli combattendo, legata agli attacchi speciali delle armi.</div>
        <div><b>Token elementale</b>Segnalino elementale: sul Behemoth a 10 dello stesso elemento scatta il malus; su uno Slayer a 5 arriva lo stato leggero.</div>
        <div><b>Respingere</b>Affrontare un colpo a viso aperto e rimandarlo indietro (vedi Combattimento).</div>
        <div><b>Azione secondaria</b>La seconda azione del turno, più leggera: tonici, piloni, pistola, mossa bonus dell'arma, scatto.</div>
        <div><b>Vantaggio / Svantaggio</b>Tiri due D20 e tieni il più alto (vantaggio) o il più basso (svantaggio).</div>
        <div><b>Atterrato</b>Uno Slayer a 0 PV: non è morto, ma è a terra finché non si rialza.</div>
        <div><b>Nucleo</b>Il cristallo elementale montato su arma e armatura, scelto prima di partire.</div>
      </div>
    </div>

    <!-- ===================== COMBATTIMENTO ===================== -->
    <div class="mpanel" id="p-combattimento">
      <p class="mn-lead">Il combattimento procede a <b>round</b>: un round è il giro completo in cui agiscono tutti, Behemoth compreso. Lo scontro ruota attorno a tre cose: controllare lo spazio, rompere le parti del mostro e coordinarsi.</p>

      <h3 class="mn-h">Com'è fatto un round</h3>
      <ol class="mn-steps">
        <li><b>Iniziativa.</b> A inizio scontro tutti tirano <b>1D20 + Bonus DES</b>, sia gli Slayer sia il Behemoth. Si agisce dal risultato più alto al più basso.</li>
        <li><b>Turni.</b> Ognuno agisce nel suo turno, Behemoth compreso. Il mostro può colpire più Slayer, cambiare il terreno e reagire a ciò che il gruppo ha fatto (vedi <b>Il Behemoth</b>). Anche durante il suo turno gli Slayer non restano fermi: possono <b>schivare</b> o <b>respingere</b> i suoi colpi.</li>
        <li><b>Fine del round.</b> Gli stati scendono di un round e fanno i loro danni. Poi si ricomincia.</li>
      </ol>

      <h3 class="mn-h">Cosa puoi fare nel tuo turno</h3>
      <div class="mn-tw"><table class="tcj-t"><thead><tr><th style="width:24%">Cosa</th><th>Quanto e come</th></tr></thead><tbody>
        <tr><td><b>Movimento</b></td><td>6 quadretti.</td></tr>
        <tr><td><b>Azione</b></td><td>Di solito un attacco con l'arma. Oppure usare l'arco, rianimare un compagno, rialzarti da terra o fare qualcos'altro che richiede impegno. Puoi anche <b>dividerla in due azioni secondarie</b>.</td></tr>
        <tr><td><b>Azione secondaria</b></td><td>Bere un tonico, piantare un pilone, sparare con la pistola, usare la mossa bonus della tua arma, oppure scattare (+3 quadretti di movimento).</td></tr>
      </tbody></table></div>
      <p class="mn-p">Puoi anche fare cose veloci, come parlare o raccogliere un oggetto, se il Master è d'accordo.</p>
      <div class="mn-note"><span class="mn-k">Quando attacchi, dichiara sempre</span>1) con quale <b>arma</b>, 2) quale <b>parte</b> del Behemoth colpisci, 3) che <b>tipo di attacco</b> fai: mirato, lacerante o stordente.</div>

      <h3 class="mn-h">I tre tiri fondamentali</h3>
      <p class="mn-p">Quasi tutto il combattimento si risolve con questi tiri. Contro un Behemoth la difficoltà dipende dal mostro; contro umani e NPC è fissa.</p>
      <div class="mn-tw"><table class="tcj-t"><thead><tr><th style="width:18%">Azione</th><th>Contro un Behemoth</th><th>Contro un umano o un NPC</th></tr></thead><tbody>
        <tr><td><b>Colpire</b><span class="mn-sub">andare a segno con un attacco</span></td><td>Tiri <b>1D20 + il bonus del tipo di attacco</b> (mirato e lacerante: DES; stordente: FOR).<br>Devi superare <b>5 + Bonus DES del Behemoth</b>.</td><td>Tiri <b>1D20 + Bonus DES</b>, qualunque tipo di attacco.<br>Devi superare <b>13</b>.</td></tr>
        <tr><td><b>Danni</b><span class="mn-sub">dopo essere andato a segno</span></td><td><b>Dado dell'arma + il bonus del tipo di attacco</b>, poi le percentuali (vedi <b>Le basi</b>).</td><td><b>Dado dell'arma + Bonus FOR</b>.</td></tr>
        <tr><td><b>Schivare</b><span class="mn-sub">evitare un colpo spostandoti</span></td><td>Tiri <b>1D20 + Bonus DES</b>.<br>Devi superare <b>15</b>.</td><td>Tiri <b>1D20 + Bonus DES</b>.<br>Devi superare <b>13</b>.</td></tr>
        <tr><td><b>Respingere</b><span class="mn-sub">affrontare il colpo e rimandarlo indietro</span></td><td>Tiri <b>1D20 + Bonus FOR + Bonus COST</b>.<br>Devi superare <b>13 + Bonus FOR del Behemoth</b>.</td><td>Tiri <b>1D20 + Bonus FOR + Bonus COST</b>.<br>Devi superare <b>17</b>.</td></tr>
      </tbody></table></div>
      <h3 class="mn-h">Difendersi</h3>
      <p class="mn-p">Quando vieni attaccato puoi <b>schivare</b> o <b>respingere</b>.</p>
      <ul class="mn-list">
        <li><b>Schivare</b> si può tentare contro qualsiasi attacco: se riesce, non subisci nessun danno. Negli attacchi a più colpi ogni colpo si schiva a parte.</li>
        <li><b>Respingere</b> è la mossa più rischiosa. <b>Se riesce</b>, i danni dell'attacco tornano all'avversario, interi e al massimo; il suo turno finisce subito, e il primo Slayer che lo colpisce dopo non deve tirare per colpire. <b>Se fallisce</b>, subisci il massimo dei danni di quell'attacco e sei <b>Stordito</b>.</li>
      </ul>

      <h3 class="mn-h">Colpo critico</h3>
      <p class="mn-p">Un attacco è <b>critico</b> in due casi:</p>
      <ul class="mn-list">
        <li><b>Dado dei danni al massimo.</b> Dopo essere andato a segno tiri i danni: se il dado mostra il suo valore più alto (4 su un D4, 6 su un D6, 8 su un D8…) è critico. Se tiri più dadi insieme, basta che uno solo mostri il massimo.</li>
        <li><b>20 naturale per colpire.</b> Se il D20 per colpire mostra 20, l'attacco è critico qualunque sia il risultato dei danni.</li>
      </ul>
      <p class="mn-p">Un colpo critico fa il <b>massimo dei danni</b>, con le cariche che ne derivano.</p>

      <h3 class="mn-h">Combattere contro umani e NPC</h3>
      <ul class="mn-list">
        <li>Per colpire si usa sempre la <b>DES</b> (CD 13) e per i danni sempre la <b>FOR</b>, qualunque sia il tipo di attacco.</li>
        <li>I modificatori di DES e COST dell'arma non contano: si usano le caratteristiche di base.</li>
        <li>Le armi non si caricano di Aether, quindi niente attacchi speciali, e <b>le celle non funzionano</b>. Niente parti da rompere: si colpisce l'avversario e basta.</li>
        <li>L'NPC non tira per colpire: tira solo i danni (dado dell'arma + bonus FOR). Sei tu a tirare per schivare (CD 13) o respingere (CD 17).</li>
        <li>Le <b>armi di supporto</b> sono l'arma giusta (vedi <b>Armi di supporto</b>).</li>
        <li>Gli NPC subiscono i token elementali come gli Slayer: a 5 token lo stato leggero, altri 5 mentre dura e diventa grave.</li>
      </ul>

      <h3 class="mn-h">Vantaggio e svantaggio</h3>
      <p class="mn-p">Con il <b>vantaggio</b> tiri due D20 e tieni il risultato più alto; con lo <b>svantaggio</b> tieni il più basso. Non si sommano: se hai sia vantaggio sia svantaggio, si annullano e tiri normalmente.</p>

      <h3 class="mn-h">A 0 PV: a terra</h3>
      <p class="mn-p">Quando arrivi a 0 Punti Vita non muori: vai <b>a terra</b>. Sei fuori combattimento finché non ti rialzi, e il Behemoth non colpisce chi è a terra.</p>
      <ul class="mn-list">
        <li>Nel tuo turno puoi provare a <b>rialzarti</b> spendendo l'azione: tiri <b>1D20 puro</b> contro una CD che sale a ogni tentativo: <b>7</b>, poi <b>13</b>, <b>15</b> e <b>19</b>. Se ci riesci torni in piedi con <b>1D6 PV</b>.</li>
        <li>La CD non riparte da capo durante lo scontro: se cadi di nuovo, riprendi da dove eri arrivato.</li>
        <li><b>Al terzo tiro fallito nello stesso scontro svieni</b>: non puoi più rialzarti da solo e resti a terra finché un compagno non ti rianima.</li>
        <li>Un compagno può <b>rianimarti</b> spendendo la sua azione: torni in piedi con 1D6 PV, o di più con la cella Medico. In quel turno hai solo l'azione secondaria.</li>
        <li>Il pilone <b>Ispirazione</b> ti rimette in piedi da solo con 1D6 PV, ogni volta che vai a terra nella sua zona.</li>
        <li>Il <b>tonico Salute non rimette in piedi</b> chi è a terra.</li>
      </ul>
      <p class="mn-p">Se tutta la squadra è a terra e tutti hanno fallito i loro tre tiri, il gruppo <b>perde i sensi</b> e la sua sorte è nelle mani del Master.</p>

      <h3 class="mn-h">Stanchezza</h3>
      <p class="mn-p">La fatica, le ferite e la fame logorano il corpo. La stanchezza ha <b>6 livelli</b> e gli effetti si sommano: al livello 3 hai anche quelli dei livelli 1 e 2. Si prende un livello:</p>
      <ul class="mn-list">
        <li><b>ogni volta che vai a terra</b>;</li>
        <li>dopo <b>due scontri di fila senza riposarti</b>;</li>
        <li><b>senza viveri</b>: il primo dopo 2 giorni senza mangiare, poi uno in più ogni giorno.</li>
      </ul>
      <div class="mn-tw"><table class="tcj-t"><thead><tr><th style="width:18%">Livello</th><th>Effetto</th></tr></thead><tbody>
        <tr><td><b>1</b></td><td>Movimento dimezzato</td></tr>
        <tr><td><b>2</b></td><td>Svantaggio alle prove di caratteristica</td></tr>
        <tr><td><b>3</b></td><td>Svantaggio ai tiri per colpire e ai tiri salvezza</td></tr>
        <tr><td><b>4</b></td><td>Punti Vita massimi dimezzati</td></tr>
        <tr><td><b>5</b></td><td>Movimento a 0</td></tr>
        <tr><td><b>6</b></td><td>Svenimento</td></tr>
      </tbody></table></div>
      <div class="mn-note"><span class="mn-k">Come si recupera</span>Un <b>riposo breve</b> toglie 2 livelli. Un <b>riposo lungo</b> li toglie tutti.</div>
    </div>

    <!-- ===================== TIPI DI ATTACCO ===================== -->
    <div class="mpanel" id="p-tipologie">
      <p class="mn-lead">Ogni attacco va dichiarato come <b>mirato</b>, <b>lacerante</b> o <b>stordente</b>. Il tipo decide cosa provochi al Behemoth e quale caratteristica usi per colpire e per i danni.</p>
      <div class="mn-grid wide">
        <div class="mn-c"><div class="ct">🎯 Mirato</div>
          <p class="mn-sub">Un colpo preciso su una parte specifica.</p>
          <div class="mn-row"><span class="mn-k">Serve a</span><span>Rompere le parti del Behemoth. Ogni parte ha i suoi PV: quando li perde tutti, si rompe. Una parte già rotta non si può rompere di nuovo. I danni alle parti contano anche sui PV totali.</span></div>
          <div class="mn-row"><span class="mn-k">Per colpire</span><span>DES</span></div>
          <div class="mn-row"><span class="mn-k">Danni</span><span>DES</span></div>
        </div>
        <div class="mn-c"><div class="ct">🩸 Lacerante</div>
          <p class="mn-sub">Indebolisce una parte senza romperla subito.</p>
          <div class="mn-row"><span class="mn-k">Serve a</span><span>Indebolire una parte e aumentare i danni. Chi lacera ha <b>+2 ai danni per 1 round</b>. In più, finché dura la lacerazione (<b>2 round</b>), chiunque colpisca quella parte con un attacco <b>mirato</b> le fa <b>+50%</b> di danni. Non si può lacerare due volte la stessa parte.</span></div>
          <div class="mn-row"><span class="mn-k">Per colpire</span><span>DES</span></div>
          <div class="mn-row"><span class="mn-k">Danni</span><span>FOR</span></div>
        </div>
        <div class="mn-c"><div class="ct">💫 Stordente</div>
          <p class="mn-sub">Forza bruta per sopraffare il mostro. Rende di più sulla testa.</p>
          <div class="mn-row"><span class="mn-k">Serve a</span><span>Stordire: i danni stordenti valgono su qualsiasi parte e vanno in un'unica barra (sulla testa contano il <b>50% in più</b>). Alla soglia il Behemoth crolla ed è <b>inerme</b>. Il suo prossimo turno lo <b>salta</b>, e finché non si rialza <b>si colpisce senza tirare</b>. Al turno dopo si rialza e agisce normalmente. La prima soglia è 3 volte la COST del Behemoth; ogni stordimento la fa salire del 5% (per difetto). Quando si rialza, la barra riparte da zero.</span></div>
          <div class="mn-row"><span class="mn-k">Per colpire</span><span>FOR</span></div>
          <div class="mn-row"><span class="mn-k">Danni</span><span>FOR</span></div>
        </div>
      </div>
    </div>


    <!-- ===================== IL BEHEMOTH (cap. 13) ===================== -->
    <div class="mpanel" id="p-behemoth-turno">
      <p class="mn-lead">Un Behemoth non gioca come uno Slayer: non ha classi né armi, ma un corpo enorme, un istinto antico e un'energia che cresce ogni volta che ferisce qualcuno. Ecco cosa succede quando tocca a lui.</p>
      <h3 class="mn-h">Punti azione</h3>
      <p class="mn-p">Nel suo turno spende <b>punti azione</b>, quanti ne dice la sua scheda: di solito 6, i colossi più lenti 4, i più rapidi (come il Kharabak) 8. Il movimento è scritto nella scheda e non costa punti: si muove prima, dopo o in mezzo agli attacchi.</p>
      <div class="mn-tw"><table class="tcj-t"><thead><tr><th style="width:24%">Attacco</th><th>Costo</th><th>Cos'è</th></tr></thead><tbody>
        <tr><td><b>Leggero</b></td><td>1 punto</td><td>Colpi rapidi: morsi, zampate, colpi di coda.</td></tr>
        <tr><td><b>Pesante</b></td><td>2 punti</td><td>Colpi che fanno tremare il terreno: cariche, testate, schianti. Tira <b>2 dadi</b>.</td></tr>
        <tr><td><b>Speciale</b></td><td>I punti della scheda + 1 carica</td><td>Quello che rende unico ogni Behemoth: torrette, teletrasporti, vortici. Ne ha almeno tre, i leggendari cinque.</td></tr>
      </tbody></table></div>
      <p class="mn-p">Alcuni <b>effetti passivi</b> non costano niente e scattano da soli quando il Behemoth è in un certo stato (per esempio i getti di fiamme del Charrogg quando è aethercaricato).</p>
      <h3 class="mn-h">Taglia, dadi e livello</h3>
      <div class="mn-tw"><table class="tcj-t"><thead><tr><th>Taglia</th><th>Leggero</th><th>Pesante</th></tr></thead><tbody>
        <tr><td><b>Piccola</b></td><td>D6</td><td>D8</td></tr><tr><td><b>Media</b></td><td>D8</td><td>D10</td></tr><tr><td><b>Grande</b></td><td>D10</td><td>D12</td></tr><tr><td><b>Leggendaria</b></td><td>D12</td><td>D20</td></tr>
      </tbody></table></div>
      <p class="mn-p">Il pesante tira <b>2 dadi</b>; gli speciali usano gli stessi tipi di dado. Ogni <b>livello</b> sopra il primo aggiunge un dado al leggero e <b>due</b> al pesante e agli speciali da un colpo solo: al livello 3 un Behemoth medio fa 3D8 col leggero e 6D10 col pesante. Con gli speciali a più colpi, e con i leggendari, il dado in più è sempre uno. I <b>PV</b> sono COST × 10 × un moltiplicatore scelto dal Master, che di norma segue il livello. Ogni attacco va a segno, a meno che lo Slayer non lo schivi o lo respinga; negli attacchi a più colpi ogni colpo si schiva a parte.</p>
      <h3 class="mn-h">Cariche, aethercarica e furia</h3>
      <ul class="mn-list">
        <li>Ogni Behemoth entra in combattimento con <b>1 carica</b> e ne guadagna <b>1 per ogni Slayer che colpisce</b>, fino a 5. Ogni speciale costa 1 carica: senza cariche, niente speciali.</li>
        <li><b>Aethercarica:</b> con 5 cariche può spenderle tutte. Per 3 round ogni colpo dà agli Slayer <b>2 token</b> invece di 1, e alcuni Behemoth hanno effetti in più.</li>
        <li><b>Furia:</b> quando i PV scendono al <b>75%</b> e poi al <b>30%</b>, il Master guadagna una furia da usare quando vuole. Per 3 round ogni attacco fa i suoi dadi <b>più il bonus di FOR</b>, e molti Behemoth si muovono più veloci. Furia e aethercarica si possono sommare.</li>
        <li><b>Leggendari:</b> fino a 10 cariche, partono con 3, cinque speciali e una <b>mossa finale</b> da 10 cariche: 6 dadi pesanti su tutta l'arena, e chi schiva prende comunque metà danno.</li>
      </ul>
      <h3 class="mn-h">Evocazioni</h3>
      <p class="mn-p">Molti speciali creano qualcosa in campo: torrette, cloni, bombe, muri, radici. Ognuna ha i suoi PV e si colpisce come un bersaglio normale; alcune hanno un conto alla rovescia (una bomba oscura esplode dopo 3 round se nessuno la distrugge).</p>
      <h3 class="mn-h">Le parti</h3>
      <ul class="mn-list">
        <li>Ogni parte ha due barre, una per i colpi <b>mirati</b> e una per i <b>laceranti</b>: 15% e 10% dei PV totali; le parti sopra un'altra (corno sulla testa, antenne, gemma sulla coda) 5% e 1%. Le eccezioni sono nella scheda.</li>
        <li>Quando una delle due barre si svuota, la parte si rompe: gli Slayer prendono il materiale e il Behemoth subisce l'effetto scritto nella scheda (perde uno speciale, fa meno danno, rallenta). I danni alle parti contano anche sui PV totali.</li>
      </ul>
      <h3 class="mn-h">Lo stordimento</h3>
      <ul class="mn-list">
        <li>I danni stordenti, su qualsiasi parte, vanno in un'unica barra; sulla testa contano il 50% in più.</li>
        <li>La prima soglia è <b>3 volte la COST</b>; ogni volta che lo stordisci la soglia sale del 5%, per difetto. Un Boreus con COST 20 si stordisce a 60, poi 63, 66, 69.</li>
        <li>Alla soglia crolla ed è <b>inerme</b>: <b>salta</b> il suo prossimo turno (niente movimento, attacchi o cariche) e, fino al turno in cui si rialza, ogni attacco degli Slayer <b>va a segno da solo</b>. Al turno dopo quello saltato si rialza, agisce normalmente e la barra riparte da zero.</li>
      </ul>
    </div>

    <!-- ===================== ARMI ===================== -->
    <div class="mpanel" id="p-armi">
      <p class="mn-lead">Le armi aetheriche non sono semplici lame: sono <b>catalizzatori di Aether</b>, costruite per creature molto più grandi e forti di un essere umano. Ogni arma ha tre cose: il <b>dado di danno</b>, che cresce con i livelli; il <b>tipo di attacco</b> (mirato, lacerante o stordente, a scelta a ogni colpo); e le <b>Cariche Aetheriche</b>, che servono per gli attacchi speciali.</p>
      <h3 class="mn-h">Le tre famiglie</h3>
      <div class="mn-tw"><table class="tcj-t"><thead><tr><th>Famiglia</th><th>Modifica</th><th>Dado</th><th>Attacchi per turno</th></tr></thead><tbody>
        <tr><td><b>Pesanti</b><span class="mn-sub">Martello, Ascia</span></td><td>−1 DES, +2 COST</td><td>1D8</td><td>Uno solo. Eccellono nel danno stordente e nel controllo.</td></tr>
        <tr><td><b>Bilanciate</b><span class="mn-sub">Spada, Lancia</span></td><td>+1 DES, +1 COST</td><td>1D6</td><td>Due, ma il secondo solo se il primo va a segno.</td></tr>
        <tr><td><b>Leggere</b><span class="mn-sub">Pugni, Lame a Catena</span></td><td>+2 DES, −1 COST</td><td>1D4</td><td>Due. Se il primo colpisce, il secondo è garantito; se manca, si tira di nuovo per il secondo.</td></tr>
      </tbody></table></div>
      <h3 class="mn-h">Il danno che cresce</h3>
      <div class="mn-tw"><table class="tcj-t"><thead><tr><th>Livello</th><th>1–5</th><th>6–10</th><th>11–15</th><th>16–20</th><th>21–30</th></tr></thead><tbody>
        <tr><td><b>Dadi</b></td><td>1</td><td>2</td><td>3</td><td>4</td><td>6</td></tr>
      </tbody></table></div>
      <h3 class="mn-h">Le cariche aetheriche</h3>
      <ul class="mn-list">
        <li>Quando colpisci un Behemoth e tiri il dado del danno, un risultato alto carica l'arma: le soglie sono nella scheda di ogni arma. Se tiri più dadi, conta solo il più alto.</li>
        <li>Puoi accumulare al massimo <b>6 cariche</b>; ogni attacco speciale ne costa <b>3</b>.</li>
        <li>Le cariche si guadagnano solo contro i Behemoth e si azzerano alla fine di ogni scontro.</li>
        <li><b>Colpo potenziato:</b> tiri i dadi dell'arma, aggiungi il bonus del tipo di attacco e poi <b>+50%</b> (la metà, per eccesso). Se valgono altre percentuali, si sommano.</li>
      </ul>
      <div class="mn-note"><span class="mn-k">Come leggere le schede qui sotto</span>Il <b>dado di danno</b> cresce con il livello (riga dei livelli). La riga <b>Cariche</b> riporta i valori degli attacchi speciali di quell'arma. «<b>Vicino</b>» significa nei pressi del Behemoth, tra 1 e 2–3 quadretti; «<b>lontano</b>» più in là, a una distanza che si valuta sul momento.</div>
      <div id="wgrid" class="mn-grid wide"></div>
    </div>

    <!-- ===================== CELLE ===================== -->
    <div class="mpanel" id="p-celle">
      <p class="mn-lead">Le celle sono <b>cristalli di Aether raffinato</b> che si attivano vicino ai Behemoth o in presenza di Cariche Aetheriche. Ogni Slayer ne può montare <b>fino a 6</b> (quante e quali dipende dal livello: vedi <b>Progressione</b>).</p>
      <p class="mn-p">Ogni cella ha due gradi di potenziamento: <b>+3</b> (primo) e <b>+6</b> (massimo). Ci sono tre famiglie:</p>
      <div class="mn-grid small">
        <div class="mn-c"><div class="ct">⚔ Forza</div><p>Attacco: più danni, soprattutto se sai leggere lo stato del Behemoth.</p></div>
        <div class="mn-c"><div class="ct">🛡 Vigore</div><p>Sopravvivenza: attenuano o annullano gli stati alterati.</p></div>
        <div class="mn-c"><div class="ct">🧭 Tecnica</div><p>Stile di gioco: movimento, risorse, supporto e controllo del campo.</p></div>
      </div>
      <ul class="mn-list">
        <li>Le celle funzionano <b>solo contro i Behemoth</b>, quando sono accese: di solito sono spente, di un blu smorto; vicino a un Behemoth diventano verdi; quelle al +6 brillano di viola.</li>
        <li>Non si può montare due volte la stessa cella.</li>
        <li>Le celle nuove sono gratis: si paga solo il montaggio o il cambio da Arkan Drew. A portare una cella al +6 è il Mediatore.</li>
        <li>In <b>Frenesia</b> le celle non funzionano.</li>
      </ul>
      <div id="cgrid" class="mn-grid"></div>
    </div>

    <!-- ===================== NUCLEI & ELEMENTI ===================== -->
    <div class="mpanel" id="p-elementi">
      <p class="mn-lead">Il <b>nucleo elementale</b> si sceglie <b>prima di ogni esplorazione</b> e non si può cambiare durante l'avventura, a meno di montare un <b>nucleo dello zaino</b> (vedi sotto). Fa due cose insieme: dà un elemento ai tuoi <b>attacchi</b> e cambia la <b>resistenza</b> della tua armatura.</p>
      <div class="mn-note"><span class="mn-k">La regola d'oro</span>In <b>difesa</b> conviene lo <b>stesso elemento</b> del Behemoth (subisci meno danni). In <b>attacco</b> conviene l'<b>elemento opposto</b> (fai più danni).</div>

      <h3 class="mn-h">Token elementali</h3>
      <ul class="mn-list">
        <li>Ogni colpo con il nucleo d'attacco lascia sul Behemoth <b>1 token</b> del suo elemento. Se l'arma colpisce più volte, i token sono di più (per esempio con le armi leggere). Anche gli attacchi speciali danno token; le armi di supporto ai Behemoth no.</li>
        <li>Quando un elemento arriva a <b>10 token</b>, il Behemoth subisce il <b>malus aetherico</b> di quell'elemento (vedi <b>Stati alterati</b>).</li>
        <li>Il Behemoth è <b>immune al proprio elemento</b>: i token di quell'elemento non si applicano.</li>
        <li>I contatori dei diversi elementi sono <b>separati</b>: un Behemoth può subire più malus aetherici insieme.</li>
        <li>Il malus deve finire prima che il conteggio di quell'elemento riparta.</li>
        <li>I Behemoth <b>neutri</b> prendono token da tutti gli elementi; contro di loro il nucleo di difesa non serve.</li>
        <li>Gli stati hanno sul Behemoth lo stesso effetto che hanno sugli Slayer.</li>
      </ul>

      <h3 class="mn-h">Nuclei nello zaino</h3>
      <p>Ogni Slayer monta <b>due nuclei</b>, uno d'attacco e uno di difesa, e può portarne con sé altri <b>6 nello zaino</b>, di qualsiasi elemento, presi dalla stiva della nave o comprati al negozio: <b>8 in tutto</b>. Un nucleo non nasce d'attacco o di difesa: lo decidi <b>quando lo monti</b>. Una volta montato non si toglie più, e il nucleo che avevi prima <b>si consuma e sparisce</b>. Finché sei sulla nave, i nuclei dello zaino si possono rimettere nella stiva.</p>
      <h3 class="mn-h">I sei nuclei</h3>
      <div class="mn-grid">
        <div class="mn-c el" style="--c:var(--fire)"><div class="ct">🔥 Fiammeggiante</div>
          <div class="mn-row"><span class="mn-k">Sull'arma</span><span>+25% di danni (un quarto in più) contro i Behemoth glaciali, −25% contro quelli del suo stesso elemento. Può infliggere <b>Bruciato</b>, ma non ai Behemoth di fuoco.</span></div>
          <div class="mn-row"><span class="mn-k">Sull'armatura</span><span>¼ di danni in meno dai Behemoth infuocati, ¼ in più da quelli glaciali.</span></div></div>
        <div class="mn-c el" style="--c:var(--ice)"><div class="ct">❄️ Glaciale</div>
          <div class="mn-row"><span class="mn-k">Sull'arma</span><span>+25% di danni (un quarto in più) contro i Behemoth infuocati, −25% contro quelli del suo stesso elemento. Può infliggere <b>Ibernato</b>, ma non ai Behemoth di ghiaccio.</span></div>
          <div class="mn-row"><span class="mn-k">Sull'armatura</span><span>¼ di danni in meno dai Behemoth glaciali, ¼ in più da quelli infuocati.</span></div></div>
        <div class="mn-c el" style="--c:var(--earth)"><div class="ct">🌍 Terrestre</div>
          <div class="mn-row"><span class="mn-k">Sull'arma</span><span>+25% di danni (un quarto in più) contro i Behemoth elettrici, −25% contro quelli del suo stesso elemento. Può infliggere <b>Avvelenato</b>, ma non ai Behemoth di terra.</span></div>
          <div class="mn-row"><span class="mn-k">Sull'armatura</span><span>¼ di danni in meno dai Behemoth terrestri, ¼ in più da quelli elettrici.</span></div></div>
        <div class="mn-c el" style="--c:var(--lightning)"><div class="ct">⚡ Elettrico</div>
          <div class="mn-row"><span class="mn-k">Sull'arma</span><span>+25% di danni (un quarto in più) contro i Behemoth terrestri, −25% contro quelli del suo stesso elemento. Può infliggere <b>Fulminato</b>, ma non ai Behemoth elettrici.</span></div>
          <div class="mn-row"><span class="mn-k">Sull'armatura</span><span>¼ di danni in meno dai Behemoth elettrici, ¼ in più da quelli terrestri.</span></div></div>
        <div class="mn-c el" style="--c:var(--dark)"><div class="ct">🌑 Oscuro</div>
          <div class="mn-row"><span class="mn-k">Sull'arma</span><span>+25% di danni (un quarto in più) contro i Behemoth radianti, −25% contro quelli del suo stesso elemento. Può infliggere <b>Corrotto</b>, ma non ai Behemoth oscuri.</span></div>
          <div class="mn-row"><span class="mn-k">Sull'armatura</span><span>¼ di danni in meno dai Behemoth oscuri, ¼ in più da quelli radianti.</span></div></div>
        <div class="mn-c el" style="--c:var(--radiant)"><div class="ct">✨ Radiante</div>
          <div class="mn-row"><span class="mn-k">Sull'arma</span><span>+25% di danni (un quarto in più) contro i Behemoth oscuri, −25% contro quelli del suo stesso elemento. Può infliggere <b>Sovraesposto</b>, ma non ai Behemoth radianti.</span></div>
          <div class="mn-row"><span class="mn-k">Sull'armatura</span><span>¼ di danni in meno dai Behemoth radianti, ¼ in più da quelli oscuri.</span></div></div>
      </div>
    </div>

    <!-- ===================== STATI ALTERATI ===================== -->
    <div class="mpanel" id="p-stati">
      <p class="mn-lead">Gli stati alterati colpiscono sia gli Slayer sia i Behemoth. Quelli <b>aetherici</b> nascono dagli elementi e hanno quasi sempre una forma <b>lieve</b> e una <b>grave</b>; quelli <b>di stato</b> nascono da ferite, colpi e sforzi. Le <b>celle di Vigore</b> proteggono da entrambi.</p>

      <h3 class="mn-h">Il tiro salvezza</h3>
      <p class="mn-p">Quando un attacco o una mossa di un Behemoth può darti uno stato, o trascinarti via, fai un tiro salvezza: <b>1D20 + bonus della caratteristica</b>, contro <b>CD 13</b>, sempre. <b>COST</b> per resistere a quello che ti colpisce dentro (sanguinamento, stordimento, corruzione); <b>FOR o DES</b> per non farti trascinare, spingere o afferrare. Se riesci non succede niente, se fallisci subisci l'effetto.</p>

      <h3 class="mn-h">I token elementali sugli Slayer</h3>
      <p class="mn-p">Gli stati elementali non arrivano con un tiro salvezza, ma con i <b>token</b>.</p>
      <ul class="mn-list">
        <li>Ogni attacco di un Behemoth elementale che va a segno dà <b>1 token</b> del suo elemento; se il Behemoth è aethercaricato, <b>2</b>.</li>
        <li>A <b>5 token</b> arriva lo <b>stato leggero</b>, che dura 3 round.</li>
        <li>Se mentre dura lo stato leggero i token tornano a 5, lo stato diventa <b>grave</b> e la durata riparte da capo.</li>
        <li>Se una cella ti rende immune allo stato leggero ma non a quello grave, per il grave servono <b>10 token</b>.</li>
        <li><b>Corrotto</b> e <b>Sovraesposto</b> hanno una sola forma: arrivano a 5 token, e altri 5 mentre durano ne fanno ripartire la durata.</li>
        <li>Agarus, Fenroar e Alpheion saltano i token: i loro attacchi velenosi danno subito Avvelenato.</li>
        <li>Sui Behemoth c'è una sola soglia: a <b>10 token</b> arriva direttamente la forma grave.</li>
      </ul>
      <p class="mn-p">I PV indicati si perdono a ogni round, per tutta la durata. Quando uno stato cambia FOR o DES, cambia il <b>modificatore</b>, non il punteggio.</p>

      <h3 class="mn-h">Malus aetherici <small>forma lieve → forma grave</small></h3>
      <div class="mn-grid wide tre">
        <div class="mn-c el" style="--c:var(--fire)"><div class="ct">🔥 Fuoco</div><div class="mn-pair">
          <div><b>Scottato</b><span>−2 PV a round</span><i>3 round</i></div><div class="arr">→</div>
          <div><b>Bruciato</b><span>−5 PV a round</span><i>3 round</i></div></div></div>
        <div class="mn-c el" style="--c:var(--ice)"><div class="ct">❄️ Ghiaccio</div><div class="mn-pair">
          <div><b>Ghiacciato</b><span>−3 mod. DES</span><i>3 round</i></div><div class="arr">→</div>
          <div><b>Ibernato</b><span>−5 mod. DES</span><i>3 round</i></div></div></div>
        <div class="mn-c el" style="--c:var(--lightning)"><div class="ct">⚡ Elettricità</div><div class="mn-pair">
          <div><b>Elettrificato</b><span>−1 PV a round, niente azioni secondarie</span><i>3 round</i></div><div class="arr">→</div>
          <div><b>Fulminato</b><span>−3 PV a round, niente azioni secondarie</span><i>3 round</i></div></div></div>
        <div class="mn-c el" style="--c:var(--earth)"><div class="ct">🌍 Terra</div><div class="mn-pair">
          <div><b>Drenato</b><span>Movimento dimezzato, −1D6 PV a round</span><i>3 round</i></div><div class="arr">→</div>
          <div><b>Avvelenato</b><span>Movimento a ⅓, −2D8 PV a round</span><i>3 round</i></div></div></div>
        <div class="mn-c el" style="--c:var(--dark)"><div class="ct">🌑 Oscurità</div><div class="mn-pair">
          <div><b>Corrotto</b><span>−5 PV a round, svantaggio ai tiri di COST</span><i>5 round</i></div></div></div>
        <div class="mn-c el" style="--c:var(--radiant)"><div class="ct">✨ Luce</div><div class="mn-pair">
          <div><b>Sovraesposto</b><span>−5 PV a round, svantaggio ai tiri di DES</span><i>5 round</i></div></div></div>
      </div>

      <h3 class="mn-h">Malus di stato</h3>
      <div class="mn-grid piena">
        <div class="mn-c"><div class="ct">Sanguinante</div><p>Per <b>3 round</b> perdi <b>2 PV</b> ogni volta che ti muovi o fai un'azione.</p><p class="mn-sub">Si toglie rinunciando al proprio turno.</p></div>
        <div class="mn-c"><div class="ct">Emorragia</div><p>Per <b>5 round</b> perdi <b>5 PV</b> ogni volta che ti muovi o fai un'azione.</p><p class="mn-sub">Si toglie rinunciando al proprio turno.</p></div>
        <div class="mn-c"><div class="ct">Stordito</div><p>Dura <b>2 turni</b>: al primo non fai niente; al secondo puoi agire, ma non muoverti.</p></div>
        <div class="mn-c"><div class="ct">Frenesia</div><p>Per <b>1 round</b> ottieni <b>+8 al modificatore di FOR</b>; le celle non funzionano. Quando finisce, nel round dopo non puoi agire.</p></div>
      </div>
      <p class="mn-p"><b>Chi li provoca.</b> Sanguinamento ed Emorragia arrivano da alcuni Behemoth con artigli, falci e aculei (Kharabak, Quillshot, Shrike, Skraev, Sahvyt, Phaelanx, Alpheion e le loro varianti). La Frenesia solo dai Behemoth neutri (Gnasher, Quillshot, Shrike, Shrike Magno, Prysaloose). Il <b>tonico Frenesia</b> è diverso: dà +4 FOR e non spegne le celle. Un <b>Behemoth stordito</b> funziona in modo diverso: resta inerme, salta il turno e poi si rialza (vedi <b>Il Behemoth</b>).</p>

      <h3 class="mn-h">Come difendersi dagli stati</h3>
      <ul class="mn-list">
        <li><b>Celle di Vigore:</b> danno immunità o dimezzano gli stati.</li>
        <li><b>Antidoto:</b> annulla gli stati elementali leggeri e fa scendere quelli gravi alla versione leggera. Corrotto e Sovraesposto non si possono togliere.</li>
        <li><b>Pilone Ripulente:</b> nella sua zona gli stati smettono di peggiorare.</li>
        <li><b>Nucleo di difesa:</b> riduce i danni dell'elemento giusto.</li>
      </ul>
    </div>

    <!-- ===================== TONICI & PILONI ===================== -->
    <div class="mpanel" id="p-equipaggiamento">
      <p class="mn-lead">All'inizio di ogni spedizione ricevi gratis <b>5 tonici di guarigione</b> (curano 1D6 PV ciascuno). In più hai <b>3 slot</b> di equipaggiamento: in ogni slot puoi mettere <b>5 tonici</b> oppure <b>2 piloni</b>, sempre di un solo tipo. Ogni oggetto arriva dalla <b>stiva della nave</b>, e allora in stiva ne resta uno in meno, oppure dal <b>negozio</b>. Quello che non usi lo puoi riporre in stiva.</p>
      <h3 class="mn-h">Tonici base <small>durano 1 round</small></h3>
      <div class="mn-tw"><table class="tcj-t"><thead><tr><th style="width:30%">Tonico</th><th>Effetto</th></tr></thead><tbody>
        <tr><td><b>Salute</b></td><td>Recuperi 1D6 PV</td></tr><tr><td><b>Resistenza</b></td><td>+2 COST</td></tr><tr><td><b>Stamina</b></td><td>+2 DES</td></tr><tr><td><b>Assalto</b></td><td>+2 FOR</td></tr>
      </tbody></table></div>
      <h3 class="mn-h">Tonici avanzati <small>durano 3 round</small></h3>
      <div class="mn-tw"><table class="tcj-t"><thead><tr><th style="width:30%">Tonico</th><th>Effetto</th></tr></thead><tbody>
        <tr><td><b>Aether Carica</b></td><td>Ogni colpo applica 1 token elementale in più, e +2 DES</td></tr>
        <tr><td><b>Frenesia</b></td><td>+4 FOR, con le celle accese. Quando l'effetto finisce, nel round dopo non puoi muoverti</td></tr>
        <tr><td><b>Antidoto</b></td><td>+2 COST. Annulla gli stati leggeri (Scottato, Ghiacciato, Elettrificato, Drenato) e riduce quelli gravi alla versione leggera (Bruciato diventa Scottato, Ibernato Ghiacciato, Fulminato Elettrificato, Avvelenato Drenato). Corrotto e Sovraesposto non si possono togliere</td></tr>
        <tr><td><b>Rubavita</b></td><td>Perdi 1 PV a ogni round, ma recuperi 5 PV ogni volta che colpisci il Behemoth</td></tr>
      </tbody></table></div>
      <h3 class="mn-h">Piloni <small>durano 3 round · area 5×5</small></h3>
      <p class="mn-p">Si piantano a terra e creano una zona di 5×5 quadretti. Hanno effetto solo sugli Slayer, mai sul Behemoth, anche se ci sta dentro. Bere un tonico o piantare un pilone costa l'azione secondaria.</p>
      <div class="mn-tw"><table class="tcj-t"><thead><tr><th style="width:30%">Pilone</th><th>Effetto</th></tr></thead><tbody>
        <tr><td><b>Ripulente</b></td><td>Nell'area i malus aetherici smettono di peggiorare</td></tr>
        <tr><td><b>Inamovibile</b></td><td>Chi sta nella zona non può essere sbalzato né stordito. Chi va a terra nella zona può ancora attaccare una volta</td></tr>
        <tr><td><b>Ispirazione</b></td><td>Finché il pilone è attivo, ogni volta che uno Slayer va a terra nella zona torna subito in piedi con 1D6 PV</td></tr>
        <tr><td><b>Accogliente</b></td><td>Chi sta nella zona recupera 4 PV a ogni round</td></tr>
      </tbody></table></div>
    </div>

    <!-- ===================== ARMI DI SUPPORTO ===================== -->
    <div class="mpanel" id="p-supporto">
      <p class="mn-lead">Pistole e archi aetherici non servono ad abbattere i Behemoth: sono pensati per gli scontri contro <b>avversari umani e creature minori</b> e per controllare il campo. Li ha progettati il Maestro delle Pistole <b>Janek Zai</b>.</p>
      <div class="mn-tw"><table class="tcj-t"><thead><tr><th style="width:22%"></th><th>🔫 Pistola Aetherica</th><th>🏹 Arco Aetherico</th></tr></thead><tbody>
        <tr><td><b>Ideale per</b></td><td>Gruppi di avversari e effetti di controllo</td><td>Controllo del territorio e supporto da lontano</td></tr>
        <tr><td><b>Azione</b></td><td>Azione <b>secondaria</b></td><td><b>Azione</b> (più lento, ma più potente)</td></tr>
        <tr><td><b>Gittata</b></td><td>Fino a 10 quadretti</td><td>Fino a 30 quadretti. Sotto i 5 la freccia <b>non lascia token</b></td></tr>
        <tr><td><b>Token elementali</b></td><td><b>1 token</b> a raffica: dei proiettili sparati uno solo è elementale, gli altri sono normali</td><td><b>3 token</b> a freccia (nessuno sotto i 5 quadretti)</td></tr>
        <tr><td><b>Per colpire</b><span class="mn-sub">contro NPC</span></td><td colspan="2">Tiri <b>1D20 + Bonus DES</b> e devi superare <b>13</b>. Oltre la gittata la CD sale di <b>+4</b>, e di altri +4 ogni 10 quadretti in più.</td></tr>
      </tbody></table></div>
      <h3 class="mn-h">Danni per livello</h3>
      <div class="mn-tw"><table class="tcj-t"><thead><tr><th>Livello</th><th>Pistola</th><th>Arco</th></tr></thead><tbody>
        <tr><td><b>1–5</b></td><td>1 proiettile · 1D4</td><td>1 freccia · 2D4</td></tr>
        <tr><td><b>6–10</b></td><td>2 proiettili · 2D4</td><td>1 freccia · 2D6</td></tr>
        <tr><td><b>11–15</b></td><td>3 proiettili · 3D4</td><td>1 freccia · 2D8</td></tr>
        <tr><td><b>16–20</b></td><td>4 proiettili · 4D4</td><td>1 freccia · 2D10</td></tr>
        <tr><td><b>21 e oltre</b></td><td>5 proiettili · 5D4</td><td>1 freccia · 2D12</td></tr>
      </tbody></table></div>
      <div class="mn-note"><span class="mn-k">Munizioni</span>I colpi normali di pistole e archi <b>non finiscono mai</b>. Si contano solo i proiettili e le frecce <b>elementali</b>: una sola scorta comune dell'aeronave (per esempio 200), da cui ogni Slayer prende quello che gli serve prima di partire e rimette a posto quello che non usa. L'elemento si sceglie prima di sparare. Quando finiscono, si ricomprano da Janek Zai.</div>
      <h3 class="mn-h">Proiettili e frecce aetheriche <small>ogni effetto dura al massimo 3 round</small></h3>
      <div class="mn-grid wide">
        <div class="mn-c el" style="--c:var(--earth)"><div class="ct">🌍 Terrestre</div>
          <div class="mn-row"><span class="mn-k">Su di te o un alleato</span><span>Un vortice di pietre protegge il bersaglio: +3 COST.</span></div>
          <div class="mn-row"><span class="mn-k">Su un nemico</span><span>Lo rallenta: svantaggio ai tiri di DES e movimenti ridotti.</span></div></div>
        <div class="mn-c el" style="--c:var(--fire)"><div class="ct">🔥 Fiammeggiante</div>
          <p>Una palla di fuoco: <b>1D4 danni extra</b> in un'area 3×3 e il bersaglio prende fuoco. Chi gli sta vicino fa un tiro salvezza di COST con <b>CD 13</b>: se lo fallisce, prende fuoco anche lui.</p></div>
        <div class="mn-c el" style="--c:var(--ice)"><div class="ct">❄️ Glaciale</div>
          <p>Crea una zona di ghiaccio 5×5: hai <b>vantaggio</b> ai tiri contro gli avversari dentro l'area, che si muovono a fatica.</p></div>
        <div class="mn-c el" style="--c:var(--radiant)"><div class="ct">✨ Radiante</div>
          <p>Crea una zona 5×5: gli alleati dentro l'area hanno <b>+4 DES</b> e recuperano <b>2 PV</b> a ogni round.</p></div>
        <div class="mn-c el" style="--c:var(--dark)"><div class="ct">🌑 Oscuro</div>
          <p>Apre un portale che teletrasporta il bersaglio nel punto colpito dal proiettile.</p>
          <div class="mn-row"><span class="mn-k">Su un nemico</span><span>Tiri 1D20 + Bonus DES contro CD 7: se riesci, il nemico viene teletrasportato.</span></div>
          <div class="mn-row"><span class="mn-k">Su di te o un alleato</span><span>Teletrasporto automatico (per fuggire, schivare o liberarsi da una presa), ma il bersaglio subisce comunque il danno del colpo.</span></div></div>
        <div class="mn-c el" style="--c:var(--lightning)"><div class="ct">⚡ Fulmineo</div>
          <p>Un fulmine corre lungo la linea di tiro: il <b>primo avversario</b> colpito resta paralizzato e <b>perde il turno</b>.</p></div>
      </div>
    </div>

    <!-- ===================== PROGRESSIONE ===================== -->
    <div class="mpanel" id="p-progressione">
      <p class="mn-lead">Crescere di livello non significa solo diventare più forti: significa imparare a reggere più Aether, governare più celle e sopravvivere a cacce che spezzerebbero chiunque altro.</p>
      <h3 class="mn-h">A ogni livello</h3>
      <ul class="mn-list">
        <li><b>Punti Vita:</b> si ricalcolano: 20 + (5 + il tuo Bonus COST attuale) × il tuo livello.</li>
        <li><b>Ogni 2 livelli:</b> assegni 2 punti alle caratteristiche, alternando due gruppi: ai livelli 2, 6, 10, 14 e 18 <b>FOR, DES, COST</b>; ai livelli 4, 8, 12, 16 e 20 <b>SAG, INT, CAR</b>.</li>
        <li><b>Bonus di competenza:</b> sale di 1 ogni 4 livelli: +2 ai livelli 1–4, +3 dal 5, +4 dal 9, +5 dal 13, +6 dal 17. Poi si ferma.</li>
        <li><b>Dal livello 20</b> le caratteristiche non salgono più.</li>
      </ul>
      <h3 class="mn-h">Gli stadi dello Slayer</h3>
      <div class="mn-tw"><table class="tcj-t"><thead><tr><th style="width:20%">Stadio</th><th style="width:12%">Livelli</th><th>Celle</th></tr></thead><tbody>
        <tr><td style="color:var(--text2)"><b style="color:inherit">Novizio</b></td><td>1–5</td><td>Al massimo <b>3 celle</b>, solo di <b>Vigore e Tecnica</b>, tutte al <b>+3</b>. Si è ancora guidati (e limitati) dalla gilda.</td></tr>
        <tr><td style="color:var(--earth)"><b style="color:inherit">Cacciatore</b></td><td>6–10</td><td>Sempre <b>3 celle</b>. Si sbloccano le celle di <b>Forza</b>, ma <b>al massimo 1</b>. Tutte al +3.</td></tr>
        <tr><td style="color:var(--ice)"><b style="color:inherit">Discepolo</b></td><td>11–15</td><td>Fino a <b>6 celle</b>. Vigore e Tecnica si possono portare al <b>+6</b>. <b>Bilanciamento imposto:</b> al massimo <b>2 celle di Forza</b>, e solo al +3.</td></tr>
        <tr><td style="color:var(--gold2)"><b style="color:inherit">Maestro</b></td><td>16–20</td><td><b>Tutte le celle</b> si possono portare al +6, anche quelle di Forza. Resta il bilanciamento imposto: al massimo 2 celle di Forza.</td></tr>
        <tr><td style="color:var(--radiant)"><b style="color:inherit">Fenice</b></td><td>21–30</td><td><b>Cadono tutti i limiti.</b> Il corpo dello Slayer regge qualsiasi build, con equipaggiamenti che solo in pochi sanno usare.</td></tr>
      </tbody></table></div>
    </div>

    <!-- ===================== OMNICELLE & AMP (cap. 10) ===================== -->
    <div class="mpanel" id="p-omnicelle">
      <p class="mn-lead">Per gli Slayer che hanno visto quasi tutto esistono le <b>Omnicelle</b>: frammenti di Aether antichissimo. Prima di loro, per chi è pronto a fare un passo oltre le celle normali, ci sono gli <b>AMP</b>.</p>
      <h3 class="mn-h">Lo slot Omnicella</h3>
      <p class="mn-p">Ogni Slayer ha <b>un solo slot Omnicella</b>, diverso dagli slot delle celle: appartiene allo Slayer e lo segue qualunque arma impugni. Ci può tenere <b>fino a 4 AMP</b>, sempre attivi, <b>oppure un'Omnicella</b>. Può cambiare tra le due quando vuole, fuori dal combattimento.</p>
      <ul class="mn-list">
        <li>Gli <b>AMP</b> li introduce il Master quando preferisce, anche prima del livello 20: ricompensa di una missione, scoperta in una rovina, dono di un Maestro.</li>
        <li>Le <b>Omnicelle</b> arrivano solo dal livello 20 in poi. Quando una viene trovata, è disponibile per tutta la squadra.</li>
      </ul>
      <h3 class="mn-h">Cariche e Omnicelle</h3>
      <p class="mn-p">Ogni Omnicella costa <b>12 cariche</b>. Chi ne ha una nello slot ha il limite di cariche da 6 a 12: si guadagnano come sempre; le prime 6 si azzerano a fine scontro, le 6 in più, una volta piene, restano da uno scontro all'altro.</p>
      <h3 class="mn-h">Le sei Omnicelle</h3>
      <div class="mn-grid">
        <div class="mn-c el" style="--c:var(--earth)"><div class="ct">🌍 Risorgimento</div><p>Tutti gli alleati in campo recuperano tutti i PV e perdono tutti gli stati (i consumabili usati restano usati). Gli alleati a terra si rialzano con metà dei PV. Per questo round nessuno può essere stordito.</p></div>
        <div class="mn-c el" style="--c:var(--ice)"><div class="ct">❄️ Controllo</div><p>Scegli te stesso o un alleato, anche lontano: per 2 round è immune a qualunque danno o effetto negativo. Se sei tu e continui ad attaccare, i tuoi colpi diventano Radianti. Si può usare anche fuori dal combattimento, per rimettere in sesto un alleato.</p></div>
        <div class="mn-c el" style="--c:var(--fire)"><div class="ct">🔥 Disciplina</div><p>Reazione quando un attacco del Behemoth ti colpisce: non subisci danni, il danno torna al Behemoth come danno Ardente e gli dà subito Bruciato. Il suo turno si interrompe e il mostro è Stordito, senza tiro salvezza.</p></div>
        <div class="mn-c el" style="--c:var(--lightning)"><div class="ct">⚡ Tempesta</div><p>Ti lanci verso il Behemoth fino al doppio del movimento e tiri <b>20D6</b> di danno Folgorante, diviso in parti uguali (per difetto) tra tutte le parti ancora intere.</p></div>
        <div class="mn-c el" style="--c:var(--dark)"><div class="ct">🌑 Legame</div><p>Il Behemoth resta bloccato per questo round e subisce 5D6 di danno Oscuro; finché è bloccato tutta la squadra lo attacca con vantaggio. Per tenerlo nei round dopo spendi l'azione secondaria e superi una prova a CD 15, poi 17, poi 19.</p></div>
        <div class="mn-c el" style="--c:var(--radiant)"><div class="ct">✨ Paradosso</div><p>Il tempo torna indietro di 2 round per la squadra: gli Slayer hanno vantaggio per colpire e schivare, il Behemoth rifà le stesse mosse ma tiene danni e stati già subiti. Chi l'ha usata si toglie i suoi stati e, se è sotto metà PV, sale a metà.</p></div>
      </div>
      <h3 class="mn-h">Gli AMP</h3>
      <p class="mn-p">Funzionano da soli, appena succede quello che descrivono. Non costano azioni né cariche, se non è scritto diversamente.</p>
      <div class="mn-tw"><table class="tcj-t"><thead><tr><th style="width:30%">AMP</th><th>Effetto</th></tr></thead><tbody>
        <tr><td colspan="2"><b>Per la squadra</b></td></tr>
        <tr><td>Benedizione del Paladino</td><td>Quando schivi un attacco, tutti gli Slayer hanno +3 ai danni per 1 round.</td></tr>
        <tr><td>Flusso Curativo</td><td>Quando schivi un attacco, l'alleato con meno PV recupera 2D6 PV.</td></tr>
        <tr><td>Forma Elementale Terrestre</td><td>Quando schivi un attacco del Behemoth, tutti gli Slayer recuperano 2D6 PV.</td></tr>
        <tr><td>Grido dell'Eroe</td><td>Quando uno Slayer va a terra, tutti gli altri ricevono uno scudo pari a metà dei loro PV.</td></tr>
        <tr><td>Sogno Curativo</td><td>Mentre sei a terra, l'alleato con meno PV recupera 2D6 PV a ogni round.</td></tr>
        <tr><td>Tattiche di Branco</td><td>Dopo che hai interrotto un Behemoth, tutti gli Slayer hanno +4 al movimento per 1 round.</td></tr>
        <tr><td colspan="2"><b>Per resistere</b></td></tr>
        <tr><td>Robusto</td><td>+50 PV temporanei.</td></tr>
        <tr><td>Dalle Ceneri</td><td>Una volta per round, quando un attacco ti porta a 0 PV, recuperi PV pari ai danni subiti, più 20.</td></tr>
        <tr><td>Ultimi Secondi</td><td>Quando subisci un attacco, prendi subito metà del danno e l'altra metà alla fine del tuo turno.</td></tr>
        <tr><td>Sfera Scudante</td><td>Entro 2 quadretti dal Behemoth hai 20 PV temporanei. Non si accumulano.</td></tr>
        <tr><td>Avatar della Corruzione</td><td>Quando subisci uno stato grave, scende alla versione leggera e hai +5 ai danni finché dura.</td></tr>
        <tr><td>Frenesia di Strega</td><td>I tonici Salute fanno anche l'effetto di tutti i tonici base insieme.</td></tr>
        <tr><td colspan="2"><b>Per colpire</b></td></tr>
        <tr><td>Impatto Virulento</td><td>Dopo ogni colpo critico, metà di quel danno colpisce anche tutti gli altri Behemoth in campo.</td></tr>
        <tr><td>Precisione Chirurgica</td><td>Quando rompi una parte, il tuo attacco successivo è un critico sicuro.</td></tr>
        <tr><td colspan="2"><b>Per i token</b></td></tr>
        <tr><td>Mantello Tonante e Mantello Oscuro</td><td>Se usi tutto il movimento prima di attaccare, il colpo dà al Behemoth 2 token elementali in più.</td></tr>
        <tr><td>Colpo Rovente</td><td>A 10 o più quadretti dal Behemoth, con un'azione secondaria lanci una sfera elementale che gli dà 1 token in più.</td></tr>
        <tr><td>Sferzata del Vuoto</td><td>Ogni proiettile che spari a un Behemoth gli dà 1 token elementale in più.</td></tr>
        <tr><td colspan="2"><b>Per proiettili e piloni</b></td></tr>
        <tr><td>Colpi Zelanti</td><td>Ogni colpo che spari a un nemico che non è un Behemoth tira anche 1D8: con un 8, il bersaglio cade subito a terra.</td></tr>
        <tr><td>Eco del Fiore</td><td>Gli effetti dei proiettili raddoppiano, nel danno e nella durata.</td></tr>
        <tr><td>Occhio del Parafulmine</td><td>Ogni pilone che pianti spara da solo un proiettile elementale al bersaglio che scegli.</td></tr>
        <tr><td>Santuario Invernale</td><td>Se un Behemoth entra nell'area di un tuo pilone, subisce 1D4 danni e 1 token elementale in più.</td></tr>
      </tbody></table></div>
    </div>

    <!-- ===================== ALL'AVVENTURA (cap. 11) ===================== -->
    <div class="mpanel" id="p-avventura">
      <p class="mn-lead">Una caccia non comincia con il primo colpo d'arma, ma molto prima: con il viaggio, le scorte, il tempo che passa e le scelte fatte lungo la strada.</p>
      <h3 class="mn-h">Il tempo</h3>
      <p class="mn-p">In combattimento si conta in <b>round</b>, in esplorazione in minuti e ore, in viaggio in <b>giorni</b>.</p>
      <h3 class="mn-h">L'aeronave e i viveri</h3>
      <ul class="mn-list">
        <li>Per il gioco contano soprattutto la <b>stiva</b> (viveri e scorte), le <b>stanze</b> che il gruppo può costruire e cambiare, e il <b>portellone di carico</b>.</li>
        <li>Il cibo si misura in <b>casse</b>: una cassa basta a tutto il gruppo per un giorno. Quante se ne portano dipende dalla stiva.</li>
        <li>Senza viveri, dopo 2 giorni arriva il primo livello di stanchezza, poi uno in più ogni giorno.</li>
      </ul>
      <h3 class="mn-h">Il viaggio</h3>
      <p class="mn-p">Ogni tratta tra due isole ha una durata fissa con il cielo sereno (per esempio da Ramsgate alle Isole Oscure 3 giorni). Prima di partire il Master tira un <b>D4</b> per il meteo; si arrotonda per eccesso al mezzo giorno.</p>
      <div class="mn-tw"><table class="tcj-t"><thead><tr><th>D4</th><th>Meteo</th><th>Durata</th></tr></thead><tbody>
        <tr><td><b>1</b></td><td>Cielo sereno</td><td>Normale</td></tr><tr><td><b>2</b></td><td>Venti contrari</td><td>×1,3</td></tr><tr><td><b>3</b></td><td>Burrasca</td><td>×1,6</td></tr><tr><td><b>4</b></td><td>Tempesta aetherica</td><td>×2</td></tr>
      </tbody></table></div>
      <h3 class="mn-h">Allenarsi durante il viaggio</h3>
      <p class="mn-p">Chi si allena in una stanza adatta ottiene una <b>competenza temporanea</b>, che dura una missione. In <b>7 giorni</b> arriva sicura; per metterci meno si tira 1D20 + bonus della caratteristica (più il bonus di competenza se la si ha già). Se ti alleni in una competenza che hai già, per quella missione il bonus di competenza raddoppia.</p>
      <div class="mn-tw"><table class="tcj-t"><thead><tr><th>Giorni</th><th>6</th><th>5</th><th>4</th><th>3</th><th>2</th><th>1</th></tr></thead><tbody>
        <tr><td><b>CD</b></td><td>5</td><td>7</td><td>9</td><td>11</td><td>13</td><td>15</td></tr>
      </tbody></table></div>
      <div class="mn-tw"><table class="tcj-t"><thead><tr><th style="width:30%">Stanza</th><th>Competenze</th></tr></thead><tbody>
        <tr><td><b>Sala d'addestramento</b></td><td>Atletica, Acrobatica, Furtività, Rapidità di mano, Percezione, Sopravvivenza</td></tr>
        <tr><td><b>Biblioteca</b></td><td>Storia, Tradizioni, Behemothologia</td></tr>
        <tr><td><b>Laboratorio aetherico</b></td><td>Investigare, Pozioni, Natura</td></tr>
        <tr><td><b>Infermeria</b></td><td>Persuasione, Intrattenere, Intuizione</td></tr>
        <tr><td><b>Sala interrogatori</b></td><td>Inganno, Intimidire, Intuizione</td></tr>
        <tr><td><b>Serra</b></td><td>Ammaestrare creature (e fa crescere le piante per i tonici)</td></tr>
      </tbody></table></div>
      <p class="mn-p">La grandezza di una stanza decide quante persone ci lavorano insieme: piccola 1, media 2, grande tutto il gruppo.</p>
      <h3 class="mn-h">Riposare</h3>
      <ul class="mn-list">
        <li><b>Riposo breve:</b> almeno 1 ora di pausa. Recuperi <b>1D8 + bonus COST</b> PV e togli 2 livelli di stanchezza.</li>
        <li><b>Riposo lungo:</b> almeno 8 ore, di cui 6 di sonno. Recuperi tutti i PV e togli tutta la stanchezza. Se c'è più di 1 ora di combattimento o fatica, va ricominciato. Uno solo ogni 24 ore.</li>
      </ul>
    </div>

    <!-- ===================== RAMSGATE & MONETE (cap. 16–17) ===================== -->
    <div class="mpanel" id="p-ramsgate">
      <p class="mn-lead"><b>Ramsgate</b> è la città degli Slayer: un porto franco diviso in quattro quartieri, dove si torna tra una caccia e l'altra per riposare, rifornirsi e prendere nuovi incarichi. Qui ha sede la <b>Gilda</b>, guidata da Estarossa, con gli Alti Maestri (uno per ogni arma) e i Maestri Minori. Pochi centri affiliati, sparsi per le Isole, funzionano come Ramsgate.</p>
      <h3 class="mn-h">Chi trovi a Ramsgate</h3>
      <div class="mn-tw"><table class="tcj-t"><thead><tr><th style="width:34%">Chi</th><th>Dove e per cosa</th></tr></thead><tbody>
        <tr><td><b>Wils Bormen e Moyra Heigsketter</b></td><td>Alla forgia: armi, armature e nuclei elementali</td></tr>
        <tr><td><b>Arkan Drew</b></td><td>Montaggio e cambio delle celle</td></tr>
        <tr><td><b>Il Mediatore</b></td><td>Porta le celle al +6</td></tr>
        <tr><td><b>Nonna Yaga</b></td><td>Tonici e piloni</td></tr>
        <tr><td><b>Janek Zai</b></td><td>Armi di supporto e munizioni aetheriche</td></tr>
        <tr><td><b>Shaed Priyani</b></td><td>Alla biblioteca: tutto quello che si sa sui Behemoth, gratis</td></tr>
        <tr><td><b>Katerin Sorrel</b></td><td>La parte burocratica delle missioni</td></tr>
        <tr><td><b>Markus Boher</b></td><td>Navi, porto e provviste</td></tr>
        <tr><td><b>Gregorio Flynt</b></td><td>Materiali rari e abiti su misura</td></tr>
        <tr><td><b>Lady Luck</b></td><td>Compensi tra gli Slayer, e qualche sfida extra non del tutto legale</td></tr>
        <tr><td><b>Tressa</b></td><td>Alla Coda di Gnasher: un tavolo, un boccale e tutte le voci della città</td></tr>
        <tr><td><b>Ozz l'Onesto</b></td><td>Porta messaggi e materiali tra gli Slayer</td></tr>
      </tbody></table></div>
      <h3 class="mn-h">Missioni, ranghi e Time-out</h3>
      <ul class="mn-list">
        <li>Le richieste arrivano sui server della Gilda: la scansione della lettera originale, con data e paga. A fine missione il gruppo decide se dividere la paga o tenerla in una cassa comune.</li>
        <li>Il <b>rango</b> (Novizio, Cacciatore, Discepolo, Maestro, Fenice) segue il livello e dà accesso a missioni più complesse e più pagate.</li>
        <li>Il <b>Time-out</b> è il tempo tra una missione e l'altra: comprare e vendere, allenarsi, sistemare l'aeronave, affrontare le Sfide Indomabili (vedi <b>Corone Aetheriche</b>), riscuotere l'introito delle Corone una volta per Triade (un mese di 30 giorni), ricaricare i Benny se il Master è d'accordo, vivere la città.</li>
      </ul>
      <h3 class="mn-h">Monete, vendere e comprare</h3>
      <p class="mn-p">Si paga in monete d'oro di ogni continente e famiglia: a Ramsgate valgono tutte. Si guadagnano con la paga delle missioni, vendendo i materiali dei Behemoth e con l'introito delle Corone. Quando vendi (o compri), il compratore fa un prezzo e tu puoi provare ad alzarlo con una prova a scelta (1D20 + bonus, per esempio Persuasione, Inganno o Intimidire): se va bene il prezzo sale, se va male può anche scendere.</p>
      <h3 class="mn-h">I prezzi <small>indicativi: li decide il Master</small></h3>
      <div class="mn-tw"><table class="tcj-t"><thead><tr><th style="width:52%">Cosa</th><th>Prezzo</th></tr></thead><tbody>
        <tr><td>Materiale Comune · Raro · Epico</td><td>25–75 · 50–200 · 150–500 monete</td></tr>
        <tr><td>Nucleo elementale (forgia)</td><td>40–60 monete, con sconti per le casse</td></tr>
        <tr><td>Montaggio o cambio di una cella (Arkan Drew)</td><td>40–60 monete. Le celle nuove sono gratis</td></tr>
        <tr><td>Tonico base · avanzato (Nonna Yaga)</td><td>3–5 · 5–8 monete</td></tr>
        <tr><td>Pilone (Nonna Yaga)</td><td>Come un tonico avanzato</td></tr>
        <tr><td>Cassone di Nonna Yaga (50 pezzi di ogni tonico e pilone)</td><td>1.500–2.000 monete</td></tr>
        <tr><td>Proiettile o freccia elementale (Janek Zai)</td><td>Circa 2 monete l'uno</td></tr>
        <tr><td>Cassa di viveri (Markus Boher)</td><td>8–12 monete</td></tr>
        <tr><td>Abito su misura (Gregorio Flynt)</td><td>100–150 monete</td></tr>
      </tbody></table></div>
      <p class="mn-p">Gratis: le informazioni di Shaed Priyani e i 5 tonici Salute di ogni spedizione. Lontano da Ramsgate i prezzi di solito sono un po' più alti; in certi posti si paga più col baratto che con l'oro.</p>
      <h3 class="mn-h">La stiva dell'aeronave</h3>
      <p class="mn-p">È il magazzino del gruppo: viveri, nuclei, tonici, piloni, munizioni. Prima di una spedizione ogni Slayer prende quello che gli serve (la stiva lo perde) e rimette a posto quello che non usa. Quanto contiene dipende dall'aeronave.</p>
    </div>

    </div>
  </div>
</section>`);
