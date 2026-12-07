# Slop Detector Extension
Estensione v1.0 per Chrome e Brave del progetto MIT di Paolo Gervasi, sviluppata da simoneiaia.

## v1.0: modalità live
L'analisi IA è attiva di default e si può spegnere da Impostazioni per vedere solo la demo. L'estensione invia solo `{message}` a POST /api/evaluate: il prompt di sistema è tenuto lato server (api/_prompt.js) e un prompt inviato dal client viene ignorato. Il backend accetta richieste solo dal sito e da estensioni Chrome (variabile EXTENSION_IDS per limitarle all'ID dello Store) e applica un limite per IP (RATE_LIMIT_PER_HOUR, default 30). Informativa: /privacy.html. Per il pacchetto dello Store: zippare il contenuto di browser-extension/extension.

## Installazione
Scarica questo branch come ZIP, estrailo, apri chrome://extensions oppure brave://extensions, abilita Modalità sviluppatore e carica browser-extension/extension come estensione non pacchettizzata. Fissa l'icona e apri il popup. Per una valutazione lunga, usa Apri nel pannello laterale. Carica il testo della pagina o della selezione, oppure incollalo. Premi Mostra risultato demo. Un URL da solo viene rifiutato: apri la pagina nella scheda e carica il testo. La demo mostra risultati simulati, non effettua analisi reali.

## Sviluppo
Node 20+: dalla cartella browser-extension eseguire npm test. Non ci sono dipendenze da installare. Per importare il prompt originale dalla root del fork eseguire node sync-prompt.mjs. Non abilitare l'API live senza autorizzazione del proprietario. Il backend POST /api/evaluate riceve system e message, restituisce content[].text (JSON). Nessuna chiave API nel client. Il prompt originale è incluso; LIVE_API_ENABLED in extension/prompt.js resta false a livello di build. Il pulsante live è disattivato. Lo script di sincronizzazione preserva il blocco.

## Privacy e limiti
L'estrazione è euristica, i feed e le pagine dinamiche possono richiedere selezione manuale. Nessun invio automatico, nessun tracking, profilo e storico locali su richiesta. Prima dell'uso live concordare con Paolo i costi e predisporre autenticazione, rate limit, limiti di spesa e prompt lato server, verificare CORS, informativa e ruoli privacy, non trasmettere dati riservati. I risultati non costituiscono verifica fattuale. Test manuali Chrome/Brave ancora necessari. Nessuna pubblicazione sul Chrome Web Store.

## Novità v0.2
Pannello più compatto, campi facoltativi richiudibili, estrazione testo visibile, titolo e URL della fonte, rifiuto di URL isolati e testi troppo brevi, esempio, svuota, copia del risultato, dettagli di veridicità e originalità, correttivo di utilità e barre dei criteri.

Licenza MIT, copyright 2026 Paolo Gervasi. Fonte: https://github.com/paologervasi/slop-detector.

## Novità v0.3
Logo SVG dal sorgente originale, adattato alle icone PNG 16/32/48/128 e favicon (font locale di fallback). Popup in sovraimpressione come apertura predefinita; il pannello laterale resta disponibile. Il popup nativo si chiude quando perde il focus. Trasferimento esplicito del testo e risultato al pannello tramite storage di sessione. Il menu contestuale tenta il popup e può usare il pannello laterale; se il browser non lo apre, cliccare subito l'icona per recuperare la selezione. Nessuna richiesta live, nessuna pubblicazione. Demo Brave v0.2 verificata dall'utente; v0.3 da verificare. Uso del logo per presentazione al proprietario, da concordare per distribuzione ufficiale.
