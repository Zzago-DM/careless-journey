/* Zona Master — capitolo «Traduttore delle lingue» (27/11).
   Compare come libro nella Biblioteca e come riquadro tra gli Strumenti rapidi della Plancia di comando.
   Apre lo stesso traduttore dell'Area dello Slayer (js/traduttore.js): tutte le lingue; a parte, la tabella «chi conosce cosa» (anche dal pannello Messaggi). */
(function(){
  "use strict";
  var ms = document.getElementById("ms");
  if(!ms || !ms.querySelector(".msec")) return;
  var sec = document.createElement("div");
  sec.className = "msec"; sec.id = "m-traduttore"; sec.style.borderTop = "1px solid rgba(242,177,27,.1)";
  sec.innerHTML = '<div class="msecsub">Al tavolo</div><div class="msect">Traduttore delle lingue</div><div class="msecl"></div>'
    + '<p class="mtr-p">Scrivi un testo in una delle lingue, leggi un messaggio cliccando i simboli oppure scegli quali lingue conosce ogni Slayer (si fa anche dal pannello Messaggi, con «🗝 Lingue»). '
    + 'Gli alfabeti sono gli stessi della chat: quello che scrivi qui è identico a quello che vedono i giocatori.</p>'
    + '<button type="button" class="bk-btn mtr-btn">🗝 Apri il traduttore</button> <button type="button" class="bk-btn mtr-lingue">Chi conosce quale lingua</button>';
  sec.querySelector(".mtr-btn").addEventListener("click", function(){ apriCon("tcjTraduttore"); });
  sec.querySelector(".mtr-lingue").addEventListener("click", function(){ apriCon("tcjLingueMaster"); });
  /* il traduttore e le lingue si scaricano la prima volta che servono (js/caricamento.js, gruppo «lingue») */
  function apriCon(f){ var p = window.tcjCarica ? tcjCarica("lingue") : Promise.resolve(); p.then(function(){ if(window[f]) window[f](); }); }
  var dopo = document.getElementById("m-telegram") || document.getElementById("m-sessione"), tutte = ms.querySelectorAll(".msec");
  (dopo || tutte[tutte.length - 1]).insertAdjacentElement("afterend", sec);
  var nav = ms.querySelector(".msnav");
  if(nav){ var a = document.createElement("a"); a.href = "#m-traduttore"; a.textContent = "Traduttore"; nav.appendChild(a); }
})();
