## V.13.20_step 14 — DOCUMENT_LIST_DATE_SORT (Ordinario + Forfettario, sola vista)

- **Elenco Documenti**: ordine cronologico per **data del documento decrescente**, poi numero decrescente (confronto naturale dei numeri) in caso di stessa data. I prefissi non influenzano più la priorità temporale.
- Colonne ora **Tipo → Data → Numero → Cliente**; rimangono nella posizione precedente netto da incassare, scadenza, stato e azioni.
- La data viene letta soltanto nel formato ISO utilizzato dall'app; date assenti o non valide sono poste in fondo. L'array `invoices` non viene riordinato in memoria: viene usata una copia per il rendering.
- **Entrambi i regimi**: stessi filtri e azioni; nessun cambiamento a numerazione, date salvate, emissione, gestione XML/PDF, Fiscalità, Registro F24, Acquisti, Timesheet e Firestore.
- Test: `node tests/invoices-list-date-sort.node.test.cjs` con prefissi differenti, pari data, date mancanti/non valide, filtri di anno e controllo non-mutazione.

## V.13.20_step 13 — F24_UI_READABILITY (solo interfaccia)

- In **Fiscalità → Registro F24**, i pulsanti **Modello estivo** e **Modello novembre** hanno contrasto migliorato sia in tema chiaro sia in tema scuro, testo più leggibile e sottotitoli distintivi (prima rata/saldi e seconda rata).
- Il modello attualmente selezionato è evidenziato anche per accessibilità (`aria-pressed`); la scelta del modello continua a proporre esattamente le stesse righe.
- Migliorata la leggibilità del messaggio informativo del solo Registro F24, senza cambiare avvisi in altre pagine. Layout adattivo per schermi stretti.
- **Nessuna variazione** a codici, importi, tipologie, convalida, date, salvataggio, riconciliazione, `companyInfo.f24Register`, calcoli fiscali, Ordinario, Acquisti, fatture, XML, Timesheet e Firebase.

## V.13.20_step 12 — ACQUISTI_FORFETTARIO_SCADENZE_RATEALI (solo Forfettario)

- **Ordinario invariato**: stessa maschera acquisti, scadenze a pagamento unico, registri IVA e formule. Le nuove rate non sono visibili né modificabili in Ordinario.
- Nel **Forfettario RF19** sono ora disponibili Fornitori, Acquisti e pagamenti dello Scadenziario. I registri IVA restano nascosti; nessun costo acquisto o IVA a credito entra nella simulazione LM/RR o nel Registro F24.
- Import di **un XML italiano per volta**: il flusso forfettario utilizza “Applica al modulo” seguito da “Salva Acquisto”, dopo verifica del fornitore, dei dati e del piano rateale. È disabilitato il salvataggio diretto/multiplo in Forfettario; in Ordinario rimane invariato.
- **Piano rateale opzionale** esclusivo RF19: scadenza, importo, pagata/non pagata, data effettiva del pagamento. Fattura unica con stato derivato: Da Pagare / Parzialmente pagata / Pagata; nessun doppio addebito e una riga di scadenziario per rata.
- Scadenziario RF19: orizzonte iniziale 365 giorni (Ordinario mantiene 60 giorni), rate pagate visibili usando “Mostra pagate”, aggiornamento indipendente della singola rata.
- Per la fattura AICA 777/AS il documento XML è di **289,99 €** ma le 6 rate concordate sommano **290,00 €**: differenza di 0,01 € tollerata esclusivamente dopo conferma esplicita, senza modifiche automatiche agli importi. Differenze maggiori vengono bloccate.
- Compatibilità: `purchases[].installments` è una proprietà opzionale sui documenti esistenti, nessuna migrazione o nuova collezione Firestore; fornitori e acquisti esistenti non vengono modificati all'installazione.
- Test: `node tests/forfettario-purchases-installments.node.test.cjs` e suite pregresse; prova Chromium isolata su importi AICA, salvataggio, scadenziario, una rata marcata Pagata e separazione dell'Ordinario.

## V.13.20_step 11 — REGISTRO_F24_GUIDATO (solo Forfettario)

- Nuova schermata **Registro F24** nella sezione Fiscalità, con preset estivo e novembre, documenti pagati o pianificati, data scadenza, data pagamento facoltativa, righe codice/causale/anno/periodo/importo.
- Aggiunta sorgente opzionale `companyInfo.f24Register`, senza nuove collezioni Firebase né migrazione automatica; registro storico e modello fiscale rimangono separati fino alla riconciliazione esplicita.
- **Confronta e attiva il collegamento**: preview vecchio → nuovo, conferma manuale, sostituzione (mai somma) dei campi F24 riconosciuti per anno; operazioni successive sincronizzate quando il Registro è già collegato.
- Campi annuali gestiti dal Registro protetti nella simulazione fiscale e in fase di salvataggio; i campi non gestiti e gli altri anni restano invariati. LM35 e crediti non compilati dal Registro.
- Inclusi test unitari su F24 reali luglio/novembre 2026, pagati/non pagati, doppio conteggio, idempotenza, modifica/rimozione e separazione per anno.
- Modificati solo `index.html`, `js/features/navigation/navigation-module.js`, `js/ui/navigation-visibility.js`, `js/ui/tax-render.js`, nuovi `js/features/tax/f24-register.js`, `js/ui/f24-register-render.js`, nuovi test, versione/cache busting e documentazione; invariati XML, fatture, Timesheet, Ordinario, formule di calcolo e servizi Firebase.

## V.13.20_step 10 — AUTO_CLIENTE_FINALE_PROGETTI (entrambi i regimi)

- **Nuovo Progetto**: il Cliente finale è proposto dall'anagrafica “Fatturo a” della commessa selezionata (anche se la commessa è preselezionata dal filtro). Il campo resta sempre editabile.
- **Cambio commessa nella modale Progetto**: aggiorna il Cliente finale solo se vuoto o coincidente con il precedente cliente fatturato; non sovrascrive un cliente finale differente scelto manualmente.
- **Modifica progetto esistente**: non propone nulla all'apertura e non altera progetti storici; proposta soltanto dopo un cambio effettivo di commessa. Nessun aggiornamento massivo o retroattivo.
- Nel caso di commesse senza cliente fatturato valido, non viene proposta un'anagrafica inesistente.
- Modificati solo `js/features/commesse/projects-module.js`, help inline nella modale Progetto di `index.html`, test, versione/cache busting e documentazione; nessuna modifica a commesse CRUD, fatture, XML, dashboard, timesheet, fiscalità, Firebase/Firestore o modello dati.
- Test automatici Node con helper puro e simulazione eventi della modale (`tests/projects-client-final-default.node.test.cjs`).

## V.13.20_step 09 — DASHBOARD_CLIENTE_FINALE (entrambi i regimi)

- Dashboard: nuovo filtro **Cliente finale** (Tutti, anagrafiche assegnate ai progetti, **Senza cliente finale**) combinabile con Annuale/Mensile, Anno e Mese.
- KPI aggiuntivo **Ore da fatturare**; calcolo diretto dei worklog fatturabili senza `invoiceId`. I KPI per cliente visualizzano le ore cliente finale (`minutesFinal`) e le confrontano con le ore commessa.
- Nuova tabella **Riepilogo ore per Cliente finale** con ore totali, fatturabili, fatturate, da fatturare e numero worklog; dettaglio mensile/giornaliero esteso con le ore fatturate e da fatturare.
- Cliente finale letto esclusivamente da `projects.endCustomerId`; nessuna attribuzione implicita tramite `commesse.billToCustomerId`. Avviso per i worklog senza cliente finale.
- Nuovo helper puro `js/features/dashboard/dashboard-metrics.js` e 11 test automatizzati Node; nessuna modifica a salvataggi, Worklog, Fatture, XML, Fiscalità, Firestore o regime Ordinario.
- Aggiornati `index.html` (versione e cache busting), README, manuale utente, dashboard, changelog, workflow tecnico, mappe di moduli e selettori e documentazione in-app `docs-content.js`.

## V.13.20_step 08 — FIX_FISCAL_EMPTY_VALUES_AND_F24_HELP (solo Forfettario)

**A. Correzione campi dichiarativi annuali**
- Distinti i tre stati dei campi numerici fiscali: **vuoto** (`null`, non compilato), **0 esplicito** e **importo valorizzato**. Un LM35 vuoto non viene più salvato automaticamente come zero e continua a utilizzare il comportamento teorico del calcolo FAC.
- Visualizzazione coerente dopo salvataggio: lo zero esplicito resta `0`, il campo non compilato resta vuoto. Nessuna riscrittura automatica dei vecchi valori, anche se erano zero.
- Campi annuali vuoti con `null` non riattivano per errore valori legacy per lo stesso anno. Confermata la separazione fra anno redditi e acconti anno successivo.
- Validazione preventiva di tutti gli importi della maschera (punto, virgola italiana, separatore migliaia): un valore malformato blocca il salvataggio, senza scritture parziali.

**B. Guida contestuale**
- Nuovo pulsante **Guida passo passo F24** accanto all'Help rapido F24: apre la modale Bootstrap `#fiscalF24GuideModal` ampia e scorrevole, senza cambiare pagina né sovrascrivere i dati del modulo.
- Esempio luglio/novembre 2026 (1790, 1791, 1792, PXX) e riporto assistito fra anni, con avvertenze sui 3.267,75 € non verificati e sulla differenza tra F24 predisposto e pagato.
- Nuovo documento `DOCUMENTAZIONE/13_GUIDA_F24_PASSO_PASSO.md`, aggiornati indice, guida F24, manuale utente, README, workflow tecnico, mappe moduli/eventi e `docs-content.js`.
- Aggiornati versione applicazione a V.13.20_step 08 e cache-busting asset `13.20-step08`.
- Non modificati: fatture, XML/mapper FatturaPA, Timesheet, altri moduli, regole fiscali Ordinario, formule di simulazione e struttura di Firestore.

## V.13.20_step 07 — FIX_XML_RF19_NORMATIVE_LENGTH (solo Forfettario)
- Corretto il `RiferimentoNormativo` nelle fatture e note di credito **RF19** con data dal **01/01/2027**: la dicitura lunga dello step 06 (oltre 100 caratteri) è stata sostituita con **«Operazione senza IVA ex art. 234, c. 1, lett. a), D.Lgs. 117/2026»** (65 caratteri).
- Il limite FatturaPA del campo è **1–100 caratteri**: aggiunto test specifico che controlla presenza e lunghezza del valore XML; conservato il test sul testo storico dei documenti fino al 2026.
- Nessuna modifica a regime Ordinario, calcoli, IVA, rivalsa e scorporo, ritenute, `TaxRegimePolicy`, causali, Firestore, Timesheet, UI o struttura dell'XML.
- Aggiornati versione app, versione asset per evitare cache, README, changelog, manuale, workflow tecnico, mappe e documentazione in-app.
- La correzione riguarda un vincolo formale di lunghezza: non sostituisce la validazione ufficiale SdI/XSD e non garantisce l'assenza di altri errori nella fattura.

## V.13.20_step 06 — FatturaPA 2027: dicitura normativa RF19 (solo Forfettario)
- Adeguata **esclusivamente** la dicitura automatica del regime **Forfettario RF19** nell’XML FatturaPA, selezionata in base alla **data del documento** (non alla data di esportazione): fino al **31/12/2026** resta il richiamo alla L. 190/2014; dal **01/01/2027** si richiama l’**art. 234, comma 1, lett. a), D.Lgs. 117/2026**, nel contesto degli artt. 232-243.
- La dicitura viene inserita nel solo `RiferimentoNormativo` di `DatiRiepilogo`, come già faceva lo step 05; **nessuna nuova `Causale`** viene attivata e l’ordine dei tag XML rimane invariato.
- Invariati **RF19**, natura **N2.2**, **TD01/TD04**, importi, rivalsa INPS, scorporo, ritenute, calcoli, fatture salvate, stampa, Timesheet, Firebase/Firestore e regime **Ordinario**.
- Nessun supporto RF21 introdotto; nessuna modifica ai codici Natura/TipoDocumento o alle policy.
- Aggiunti test di regressione su fattura forfettaria 2026/2027, nota di credito 2027 e XML ordinario 2027; aggiornati versione e documentazione.
- La specifica tecnica FatturaPA **1.10** sarà utilizzabile dall’**11/01/2027**: questo step aggiorna il solo testo normativo RF19 e **non** sostituisce una validazione ufficiale SdI/XSD prima della trasmissione.
- Controllo delle suite esistenti: **73 PASS / 7 FAIL** nello step 06, contro **69 PASS / 7 FAIL** nello step 05. I 7 FAIL erano **già presenti** nella base (IBAN/banca, causali/documenti collegati XML e un test con helper mancante), non sono stati corretti per non estendere il perimetro dello step.

## V.13.20_step 05 — Scorporo rivalsa e netto da incassare
- Corretto il rilevamento delle opzioni cliente per lo scorporo Rivalsa INPS nelle righe fattura manuali; lo scorporo resta applicato anche modificando quantità o prezzo.
- Allineate le righe manuali al comportamento delle righe importate dal Timesheet, mantenendo i prezzi lordi marcati per il calcolo inverso della rivalsa.
- Aggiunta una regressione sul caso di 155 ore a € 47,25 con rivalsa al 4%, inclusi imponibile, IVA, ritenuta e netto.
- Nell’elenco dei documenti emessi la colonna mostra ora il **Netto da incassare**; per documenti storici senza il campo persistito usa totale documento meno ritenuta.
- Il dettaglio documento continua a mostrare separatamente totale documento e netto da incassare.

## V.13.20_step 04 — Riporto assistito acconti F24
- Aggiunto nella pagina **Fiscalità → Simulazione Fiscale (Quadro LM + Quadro RR/PXX)** un riquadro di suggerimento quando l’anno selezionato contiene acconti F24 già registrati come anno successivo da una dichiarazione precedente.
- Il riquadro propone il riporto esplicito di **1790 + 1791** nel campo **Acconti imposta già versati** e degli acconti **PXX** nel campo **Contributi RR/PXX già versati per l’anno**.
- Nessun dato viene applicato automaticamente: l’utente deve premere i pulsanti di copia e poi **Salva e ricalcola**, riducendo il rischio di doppio conteggio.
- La modifica è limitata alla UI e al binding dei pulsanti in `tax-render.js`; non cambia formule fiscali, schema `taxAdjustmentsByYear`, fatture, XML, Timesheet, export documenti o regime Ordinario.

## V.13.20_step 03 — Riquadro Versamenti stimati FAC
- Reintrodotto nella pagina **Fiscalità → Simulazione Fiscale (Quadro LM + Quadro RR/PXX)** un riquadro sintetico **Versamenti stimati FAC**, recuperando la leggibilità operativa della vecchia sezione “VERSAMENTI (stima)”.
- Il riquadro usa il nuovo modello annuale `companyInfo.taxAdjustmentsByYear`: se sono presenti importi F24/manuali, li evidenzia come **F24 inserito**; altrimenti mostra la **stima FAC**.
- Mostrati in modo compatto saldo imposta sostitutiva, saldo RR/PXX, acconti imposta anno successivo, acconti RR/PXX anno successivo e scadenze tipiche riepilogative 30/06 e 30/11.
- Nessuna modifica alle formule fiscali principali, ai campi dichiarativi annuali, a Firestore esistente, fatture, XML, Timesheet, export documenti o regime Ordinario.

## V.13.20_step 02 — Quadro RR/PXX e Help F24 Fiscalità
- Rinominata la simulazione forfettaria in **Quadro LM + Quadro RR/PXX**, distinguendo meglio imposta sostitutiva e previdenza.
- Aggiunta nel prospetto Fiscalità una mappa didattica **Quadro RR / PXX** con reddito previdenziale stimato, aliquota INPS, contributi stimati, contributi già versati, saldo stimato, saldo F24 PXX e acconti PXX dell’anno successivo.
- Aggiunto il pulsante **Help compilazione F24** nel blocco **Dati dichiarativi annuali**, con istruzioni operative su 1790, 1791, 1792 e causale PXX.
- Aggiunta la nuova guida documentale **12_GUIDA_F24_FISCALITA.md**, inclusa nella documentazione in-app.
- Migliorata la lettura degli importi manuali in formato italiano, inclusi valori copiati come `1.513,52`.
- Nessuna modifica a fatture, note di credito, XML, Timesheet, Firestore esistente, export documenti o regime Ordinario.

## V.13.20_step 01 — Dati dichiarativi annuali Fiscalità

Introdotto un modello dati annuale opzionale per rendere la simulazione fiscale forfettaria più confrontabile con il prospetto del commercialista/F24.

### Implementato
- Separati i parametri fiscali globali stabili dai dati dichiarativi variabili per anno.
- Rimossi dalla scheda Azienda i campi globali ambigui per versamenti/acconti/crediti.
- Aggiunto nella pagina **Fiscalità → Simulazione Fiscale (Quadro LM)** il blocco **Dati dichiarativi annuali**.
- Nuovi campi annuali per **LM / Imposta sostitutiva**:
  - LM35 contributi deducibili versati;
  - acconti imposta già versati;
  - crediti/compensazioni;
  - saldo F24 imposta 1792, solo per confronto.
- Nuovi campi annuali per **INPS / PXX**:
  - contributi/PXX già versati per l’anno redditi;
  - saldo F24 PXX dell’anno redditi;
  - acconti PXX dell’anno successivo.
- Aggiunti i campi per acconti dell’anno successivo:
  - imposta sostitutiva 1790/1791;
  - INPS/PXX prima e seconda rata.
- I dati sono salvati in `companyInfo.taxAdjustmentsByYear`, indicizzati per anno.
- Se l’utente non inserisce dati annuali, la simulazione teorica resta compatibile con il comportamento precedente; i vecchi campi globali semplici di versamenti/acconti non vengono più applicati automaticamente per evitare contaminazioni tra anni.

### Non modificato
- Nessuna modifica a fatture, note di credito, XML, Timesheet o Firestore esistente.
- Nessuna modifica al regime Ordinario.
- Nessuna modifica ai parametri globali fiscali già presenti: regime, RF, coefficiente redditività, aliquote e rivalsa.

### Controlli
- Aggiornati test browser-based del motore forfettario per il nuovo schema annuale.

---

## V.13.10_step 34 — Pulizia UI Esportazioni Documenti
- Rimossi dalla pagina **Esportazioni Documenti** i badge tecnici “Step 31”, “Step 32” e “Step 33”, perché utili solo alla tracciabilità interna e non all’operatività utente.
- Rimossi i pulsanti **Anno filtro** dai pannelli export XML e PDF unico, evitando un comando poco chiaro nella nuova sezione separata.
- Mantenuta la precompilazione automatica del periodo **Da/A** all’apertura dei pannelli, senza dipendere da un’azione manuale aggiuntiva.
- Nessuna modifica alla logica di export XML, alla stampa PDF, alla navigazione, a Firestore, stati documento, Timesheet, calcoli fiscali o regime Ordinario.

## V.13.10_step 33 — Sezione dedicata Esportazioni Documenti
- Aggiunta nella sidebar, sotto **Fatture di Vendita**, la nuova voce **Esportazioni Documenti**, disponibile solo in regime **Forfettario**.
- Spostati nella nuova pagina i pannelli **Export massivo XML** e **PDF unico documenti emessi**, alleggerendo la schermata **Elenco Documenti**.
- Mantenuti invariati ID dei controlli, handler, servizi e logiche introdotte negli step 31–32; la modifica riguarda esclusivamente collocazione UI, navigazione e visibilità per regime.
- Aggiunto un guard nella navigazione per impedire l’apertura della pagina in regime Ordinario anche tramite richiamo non previsto.
- Nessuna modifica a Firestore, stato documenti, calcoli fiscali, XML mapper, stampa documenti, Timesheet o regime Ordinario.

## V.13.10_step 32 — PDF unico documenti emessi forfettario
- Aggiunto in **Documenti Emessi** un pannello **PDF unico documenti emessi** disponibile solo in regime **Forfettario**.
- L’utente può selezionare un intervallo **Da / A** e includere fatture e/o note di credito; il sistema prepara un fascicolo unico stampabile.
- La generazione resta browser-based: non crea file PDF separati, non usa ZIP e non introduce nuove librerie PDF. L’utente salva il file dalla finestra di stampa scegliendo **Salva come PDF**.
- Le bozze sono escluse dal fascicolo dei documenti emessi e vengono riepilogate tra i documenti non inclusi.
- Nessuna modifica a stato documento, Firestore, Timesheet, calcoli fiscali, XML o regime Ordinario.

## V.13.10_step 31 — Export massivo XML forfettario
- Aggiunto in **Documenti Emessi** un pannello **Export massivo XML** disponibile solo in regime **Forfettario**.
- L’utente può scegliere un intervallo **Da / A** e includere fatture e/o note di credito; i documenti vengono filtrati per data documento.
- L’export riusa `InvoiceExportService.buildXmlPayload()` per ogni documento, quindi mantiene le stesse validazioni e la stessa generazione XML del download singolo.
- I file vengono scaricati come XML separati, senza creare ZIP e senza introdurre nuove dipendenze esterne.
- Le bozze e i documenti non esportabili vengono saltati e mostrati nel riepilogo finale; non vengono modificati stato documento, Firestore, calcoli fiscali, Timesheet o XML mapper.
- Il regime **Ordinario** non è stato alterato: il pannello resta nascosto in questo step.

## V.13.10_step 30 — Percentuali fiscali decimali
- Abilitato l’inserimento di valori decimali nei principali campi percentuali fiscali dell’anagrafica azienda, inclusi **INPS %** forfettario, **Coeff. Redditività %**, **Imposta Sostitutiva %** e **Rivalsa INPS %**.
- Il campo **INPS %** forfettario può ora accettare valori come `26.07`, evitando la validazione HTML che prima consentiva solo interi.
- Aggiornata la normalizzazione numerica usata dai calcoli per interpretare anche la virgola italiana (`26,07`) come valore decimale.
- Nessuna modifica alle formule fiscali, alle fatture, all’XML, al Timesheet o ai dati già salvati.

## V.13.10_step 29 — Filigrana BOZZA nella stampa fattura
- Aggiunta una filigrana **BOZZA** nelle stampe delle fatture salvate con stato Bozza.
- La filigrana è applicata solo in fase di stampa/anteprima stampa dal dettaglio fattura.
- Le fatture emesse, inviate o pagate non mostrano la filigrana.
- Modifica solo UI/CSS di stampa: nessuna variazione a XML, calcoli, Firestore o stati documento.

## V.13.10_step 28 — Fix allineamento tabella Commesse
- Corretto il rischio di disallineamento nella tabella Commesse dopo l’aggiunta delle colonne **Ore previste**, **Ore caricate** e **Ore residue**.
- Aggiunto versionamento agli asset locali JS/CSS caricati da `index.html`, così il browser non riutilizza versioni vecchie di `ui-render.js` o altri moduli dopo il deploy.
- Rafforzata la resa della tabella Commesse con allineamento verticale e celle numeriche non spezzate.
- Nessuna modifica a dati, Timesheet, fatturazione o logiche fiscali.

## V.13.10_step 27 — Ore previste e residue sulle Commesse
- Aggiunto nella modale Commessa il campo opzionale **Ore previste**, salvato come dato gestionale della commessa.
- La tabella Commesse mostra ora **Ore previste**, **Ore caricate** dal Timesheet e **Ore residue** calcolate a video.
- Le ore residue hanno evidenza visiva: positivo = disponibilità residua, zero = commessa esaurita, negativo = ore superate.
- Le ore residue non vengono salvate come dato persistente: sono sempre calcolate dai worklog collegati alla commessa.
- Nessuna modifica alla struttura del Timesheet, alla fatturazione, all’import ore in fattura o all’XML.

## V.13.10_step 26 — Fix Timesheet JSON, contatori e Dashboard mensile
- **Export Timesheet JSON**: le note/descrizioni preservano ora le righe a capo logiche invece di essere appiattite su una sola riga. Nei raggruppamenti JSON le note vengono concatenate con newline, mentre il CSV mantiene la sanitizzazione su singola riga.
- **Timesheet**: corretto il contatore in testata **Totale (cliente finale)**, che ora somma `minutesFinal` quando presente e usa `minutes` come fallback.
- **Dashboard mensile**: corretto il calcolo del periodo mese evitando `toISOString()`, che in alcuni fusi orari anticipava primo/fine mese di un giorno. Ora il mese va sempre dal giorno 01 all’ultimo giorno reale del mese selezionato.
- **Export CSV**: corretto un allineamento interno della riga di dettaglio per evitare una data duplicata rispetto all’intestazione.
- Nessuna modifica a Firestore, fatturazione, import ore in fattura o struttura dati.

## V.13.10_step 25 — Chiusura commessa e archiviazione progetti collegati
- Quando una commessa **esistente** viene salvata passando da **Attiva** a **Chiusa**, l’app verifica i progetti collegati non ancora archiviati.
- Se sono presenti progetti collegati ancora attivi, viene chiesta conferma all’utente prima di aggiornarli.
- Rispondendo **Sì**, solo i progetti collegati alla commessa vengono aggiornati con `status: 'archiviato'`; rispondendo **No**, i progetti restano invariati.
- La modifica non elimina dati e non tocca Timesheet, fatturazione, export o struttura Firestore.

## V.13.10_step 24 — Fix XML FatturaPA forfettario con rivalsa
- Corretto `InvoiceXMLMapper` per rimuovere `RiferimentoNormativo` da `DatiCassaPrevidenziale`, nodo non previsto dal tracciato FatturaPA in quel blocco.
- Corretto l’ordine di `RiferimentoNormativo` in `DatiRiepilogo`: ora viene scritto dopo `ImponibileImporto` e `Imposta`, come richiesto dalla sequenza XSD.
- Il tag `NumeroCivico` del cedente viene ora omesso quando è vuoto o non compatibile con il limite FatturaPA, invece di generare un tag vuoto.
- Aggiunti controlli nella suite `invoice-xml-mapper.spec.js` per prevenire regressioni su questi casi.

## V.13.10_step 23 — Export Timesheet integrato nella pagina Timesheet
- Rimossa dalla sidebar la voce separata **Export CSV**, per compattare il menu laterale.
- Aggiunto nella pagina **Timesheet** un dropdown **Esporta** con scelte **CSV** e **JSON**.
- Aggiunto un selettore compatto **Raggruppa export** nella card dei filtri Timesheet.
- L’export riusa la logica esistente di `timesheet-export.js`, applicando i filtri già presenti nella pagina Timesheet.
- La vecchia sezione tecnica `export-timesheet` resta nel codice come supporto/fallback interno, ma non è più esposta nel menu.

## V.13.10_step 22 — Export Timesheet JSON
- Aggiunto nella pagina **Export Timesheet** il pulsante **Esporta JSON** accanto all’export CSV.
- Il JSON riusa gli stessi filtri e le stesse modalità di raggruppamento del CSV: dettaglio, giorno pivot, giorno + progetto, progetto e commessa.
- Nel JSON sono inclusi anche **Ticket** e **Note**, coerentemente con l’export CSV introdotto nello step 15.
- Nessuna modifica al modello dati Timesheet, a Firestore, alla fatturazione o all’import ore in fattura.

## V.13.10_step 21 — Rifinitura finale spazi payoff logo FAC
- Corretta ulteriormente la spaziatura del payoff del logo nella schermata di login.
- Aumentata la distanza tra **Fast** e **Accounting** per evitare l’effetto di parola attaccata.
- Mantenuti spazi più uniformi tra **Fast**, **Accounting**, **&** e **Control**.
- Nessuna modifica alla logica applicativa o agli altri asset di branding.

## V.13.10_step 20 — Uniformazione spazi payoff logo FAC
- Rifinita la spaziatura del payoff del logo nella schermata di login.
- Gli spazi tra **Fast**, **Accounting**, **&** e **Control** sono stati riallineati per una resa più uniforme.
- Nessuna modifica a favicon, sidebar compatta o logica applicativa.

## V.13.10_step 19 — Fix spaziatura payoff logo FAC
- Corretto il payoff del logo orizzontale nella schermata di login, aumentando la distanza visiva tra “Accounting”, “&” e “Control”.
- Per evitare differenze di rendering tra browser, nella login viene usata la versione **PNG trasparente** del logo completo.
- Nessuna modifica alla favicon, alla sidebar compatta o alla logica applicativa.

## V.13.10_step 18 — Rifinitura logo/login FAC
- Corretta la spaziatura del payoff nel logo orizzontale per evitare sovrapposizioni tra “Accounting” e “&”.
- Rimossa dalla schermata di login la riga ripetuta “Fast Accounting & Control” sotto il logo, per una presentazione più pulita.
- Nessuna modifica alla favicon, alla sidebar compatta o al comportamento applicativo.

## V.13.10_step 17 — Branding FAC (logo + favicon)
- Integrati gli asset ufficiali **FAC – Fast Accounting & Control** nella UI.
- Aggiunta favicon globale in `index.html` e nuovi asset nella cartella `assets/brand/`.
- Inserito il logo orizzontale nella schermata di login.
- Inserito un brand compatto con icona FAC nella testata della sidebar.
- Asset PNG con trasparenza: nessuno sfondo bianco incorporato nel logo o nella favicon, così restano puliti in Light e Dark Mode.

## V.13.10_step 16 — Tema applicato anche alla sidebar/menu
- Il toggle **Dark mode** ora modifica anche la sidebar di navigazione e la barra menu, non solo la finestra principale.
- In modalità chiara la sidebar usa sfondo, bordi, testi, hover e toggle coerenti con il tema Light; in modalità scura mantiene il look blu notte esistente.
- Modifica solo CSS/UI: nessuna variazione a dati, Firestore, Timesheet, fatture o calendario.

## V.13.10_step 15 — Ticket Timesheet ed export CSV
- **Timesheet**: aggiunto campo opzionale **Ticket** sul worklog, utile per indicare il numero ticket/richiesta collegato all’intervento.
- **Tabella Timesheet**: aggiunta colonna **Ticket** accanto alle note.
- **Export Timesheet CSV**: aggiunte colonne **Ticket** e **Note** nell’export di dettaglio; nei raggruppamenti e nel pivot i valori vengono aggregati con separatore ` | `.
- Modifica circoscritta al timesheet e all’export CSV: nessuna variazione a fatturazione, calcoli ore o import in fattura.

## V.13.10_step 14 — Fix caricamento acquisti dopo login
- Risolto l'errore post-login `getNormalizedPurchases is not defined`, emerso durante il caricamento dei dati/dashboard.
- Aggiunto nel modulo Acquisti un helper locale prudente che normalizza gli acquisti tramite `DomainNormalizers.normalizePurchaseInfo()` quando disponibile, mantenendo fallback sicuro ai dati grezzi.
- Nessuna modifica a recupero password, Timesheet, fatturazione o Google Calendar Home.

## V.13.10_step 13 — Recupero password Firebase in login
- aggiunto nella schermata di accesso il link **Password dimenticata?**.
- introdotta una modale Bootstrap per inserire l'email e richiedere a Firebase Auth l'invio del link di reset password.
- messaggio di conferma neutro: non espone se l'indirizzo email è registrato oppure no.
- nessuna modifica a Firestore, Timesheet, fatture, calendario o modello dati applicativo.

## V.13.10_step 12 — Google Calendar 7 giorni in Home
- aggiunta in **Dati Azienda** l'impostazione opzionale `Google Calendar Home` per inserire un URL embed Google Calendar o un ID calendario.
- la Home usa Google Calendar in modalità `WEEK` quando l'impostazione è presente e valida; in caso contrario mantiene il calendario locale esistente.
- integrazione volutamente prudente: nessun OAuth Calendar, nessuna modifica a Firebase Auth e nessun nuovo backend applicativo.

## V.13.10_step 11 — Dark Mode blocco Allegato XML da Timesheet
- migliorata la leggibilità del blocco **Allegato XML da Timesheet** nel form fattura quando è attiva la Dark Mode.
- aggiunto uno stile mirato per `#invoice-timesheet-attachment-options`, perché la classe Bootstrap `bg-light-subtle` non era coperta dagli override dark mode già presenti per `bg-light` e `bg-white`.
- nessuna modifica al flusso funzionale dell'allegato: il PDF resta descrittivo, opzionale e non modifica righe, totali o documento fiscale principale.

## V.13.10_step 10 — Allegato Timesheet PDF nell'XML della fattura
- aggiunte nel form fattura le opzioni per allegare all'XML un **PDF con il dettaglio non aggregato del timesheet** e per includere le **note operative** dei worklog.
- il dataset dell'allegato viene ricostruito dai worklog collegati alla fattura tramite `timesheetImport` e metadati `tsWorklogIds`, così il dettaglio resta separato dalle righe fiscali aggregate.
- introdotti `invoice-timesheet-attachment-service.js` e `invoice-timesheet-pdf-service.js` per costruire l'allegato e generare un PDF browser-side senza dipendenze esterne.
- `InvoiceExportService` prepara l'allegato solo se richiesto, mentre `InvoiceXMLMapper` serializza il blocco `<Allegati>` nel tracciato FatturaPA senza alterare i totali del documento.

## V.13.10_step 09 — Toggle visibilità password in login
- aggiunto nella schermata di accesso un pulsante con icona **occhio** per mostrare o nascondere la password digitata.
- nessuna modifica alla logica di autenticazione: cambia solo la visibilità del campo password lato interfaccia.

## V.13.10_step 08 — Revisione completa manuale utente
- riscritta e ampliata la sezione **Manuale utente** con spiegazioni più chiare su anagrafica azienda, regimi fiscali, documenti, acquisti, scadenziario e simulazioni.
- estesa la guida passo-passo con un percorso più completo su commesse, progetti, timesheet, import ore in fattura, nota di credito e collaudo finale.
- rigenerata la documentazione in-app (`docs-content.js`) a partire dai file Markdown aggiornati.

## V.13.10_step 08 — Azioni XML contestuali nel dettaglio fattura
- aggiunto nel footer della modale dettaglio documento un menu a tendina **XML** al posto del pulsante singolo di export.
- il menu include: **Genera XML**, **Copia XML**, **Apri FatturaCheck**, **Apri FEX** e **Apri Agenzia Entrate**.
- i validatori esterni si aprono sempre in una **nuova tab** e non ricevono automaticamente il file: il caricamento o l'incolla dell'XML resta sotto controllo dell'utente.
- aggiunto un disclaimer privacy sui servizi di validazione di terze parti.
- spostato anche il toggle **Dark mode** sopra la voce **Home** nella sidebar.

## V.13.10_step 08 — Ripristino toggle Dark Mode
- reintrodotto un toggle **Dark mode on/off** visibile in fondo alla sidebar, così il cambio tema torna accessibile senza entrare nella pagina Azienda
- `theme-module.js` sincronizza ora sia la select completa `#app-theme-select` sia il nuovo switch `#sidebar-darkmode-toggle`
- il toggle laterale forza rapidamente **Chiaro/Scuro**, mentre la select in Preferenze App continua a supportare anche l'opzione **Segui sistema**

## V.13.10_step 04 — Stati documento + audit store/read
- introdotto `normalizeInvoiceStatusInfo()` in `js/core/domain-normalizers.js` per riallineare stato documento, bozza, inviata ad ADE e nota di credito tra lista fatture, scadenziario e flussi di export
- `invoices-list-module.js`, `scadenziario-module.js` e `scadenziario-render.js` leggono ora una shape canonica degli stati, riducendo mismatch tra pagata/inviata/bozza e filtraggio scadenziario
- ridotti altri fallback a `renderAll()` nei CRUD semplici (azienda/anagrafiche/acquisti) e rimossa una lettura legacy diretta di `globalData` dall'import XML acquisti

## V.13.10_step 01 — Timesheet import hardening (checklist punto 6)
- introdotto `normalizeTimesheetImportInfo()` in `js/core/domain-normalizers.js` per riallineare batch import, gruppi, worklog IDs e stato import tra modale fattura, sessione e persistenza
- `InvoiceFormSessionService`, `InvoiceFormStateService` e `InvoiceService` usano ora lo stesso normalizzatore per leggere e salvare `timesheetImport`
- `InvoicePersistenceService` usa anche il fallback dello stato `timesheetImport` per marcare i worklog come fatturati quando le righe importate sono già state trasformate
- estesi i test browser-based dei normalizer con casi dedicati al flusso Timesheet → Fattura

## V.13.00_step 08 — Totali documento hardening (checklist punto 5)
- introdotto `normalizeInvoiceTotalsInfo()` in `js/core/domain-normalizers.js` per riallineare totali, bollo, rivalsa, IVA, ritenuta e netto tra preview, persistenza e export XML
- `InvoiceService`, `invoices-form-module.js`, `invoices-list-module.js` e `InvoiceExportService` usano ora una risoluzione canonica dei totali documento
- aggiunti test browser-based sui fallback dei totali calcolati/persistiti

## V.13.00_step 07 — Credit note hardening (checklist punto 4)
- introdotto `normalizeCreditNoteInfo()` in `js/core/domain-normalizers.js` per riallineare alias legacy e campi canonici di **nota di credito**, documento collegato, data documento collegato e causale
- `InvoiceService`, `InvoiceFormStateService`, `InvoiceValidationService`, `InvoiceXMLValidator` e `InvoiceXMLMapper` usano ora la stessa risoluzione dei dati di nota di credito
- il mapper XML aggiunge `DatiFattureCollegate` quando sono disponibili sia numero sia data del documento collegato
- estesi i test browser-based dei normalizer con casi dedicati alle note di credito

## V.13.00_step 06 — Payment/account selection hardening (checklist punto 3)
- introdotto `normalizeInvoicePaymentInfo()` in `js/core/domain-normalizers.js`
- riallineati metodo di pagamento, `bankChoice`, fallback conto principale/secondario e banca/IBAN selezionati
- preview fattura, validator XML e mapper XML leggono ora la stessa risoluzione del pagamento
- aggiunti test browser-based sui casi `Rimessa Diretta` e conto 2 non configurato

## V.13.00_step 01 (Fase 5 completata – versione ridisegnata)
- Chiusa la Fase 5 del refactoring con una rifinitura finale della strategia di test browser-based.
- Aggiunta `tests/index.html` come pagina indice unica delle suite di dominio: `TaxRegimePolicy`, `InvoiceCalculator`, `InvoiceXMLValidator` e `InvoiceXMLMapper`.
- Nessun cambio funzionale ai flussi gestionali: lo step serve a rendere più semplice l'esecuzione manuale dei test e a segnare il passaggio alla versione ridisegnata del progetto.

## v12.51 (Fase 5 – test unitari InvoiceXMLMapper)
- Aggiunta la suite browser-based `tests/invoice-xml-mapper.spec.js` con pagina dedicata `tests/invoice-xml-mapper.test.html`.
- Esteso `tests/test-harness.js` con `assertIncludes(...)` e `assertMatch(...)` per verificare in modo leggibile frammenti e pattern del tracciato XML.
- Coperti i casi più delicati del mapper: XML ordinario, forfettario con natura `N2.2` e riferimento normativo, note di credito `TD04`, pagamento con banca/IBAN, anagrafiche persona fisica/azienda, bollo, rivalsa previdenziale, scorporo e spezzatura delle causali lunghe.
- Nessun cambio funzionale al flusso applicativo: step dedicato alla qualità del layer di export XML.

## v12.50 (Fase 5 – test unitari InvoiceXMLValidator)
- Aggiunta la suite browser-based `tests/invoice-xml-validator.spec.js` con pagina dedicata `tests/invoice-xml-validator.test.html`.
- Coperti i casi principali del layer `InvoiceXMLValidator`: numero e data documento, identità cliente, identificativi fiscali, indirizzi azienda/cliente, righe esportabili, codice regime fiscale, pagamento con IBAN e note di credito.
- Verificato anche l'aggancio con il controllo base di `InvoiceValidationService.validateXmlContext(...)`, così i test coprono sia i blocchi introdotti in Fase 3 sia i fallback di validazione preesistenti.
- Nessun cambio funzionale alla UI: step dedicato a qualità e affidabilità dell'export XML.

## v12.49 (Fase 5 – test unitari InvoiceCalculator)
- Aggiunta la suite browser-based `tests/invoice-calculator.spec.js` con pagina dedicata `tests/invoice-calculator.test.html`.
- Esteso `tests/test-harness.js` con `assertApprox(...)` per verifiche numeriche affidabili sui calcoli monetari.
- Coperti i casi principali del layer `InvoiceCalculator`: default di regime, aliquota IVA effettiva, errore se il motore comune manca, fattura ordinaria semplice, forfettario con bollo automatico, rivalsa INPS, ritenuta, scorporo e opzione `includeBolloInTotale`.
- Nessun cambio funzionale alla UI: step focalizzato sulla qualità del dominio di calcolo fatture.

## v12.48 (Fase 5 – test unitari TaxRegimePolicy)
- Introdotta la prima suite di test unitari browser-based nella cartella `tests/`.
- Aggiunti `tests/test-harness.js`, `tests/tax-regime-policy.spec.js` e `tests/tax-regime-policy.test.html`.
- Coperti i casi base del layer `TaxRegimePolicy`: risoluzione del regime, fallback da `codiceRegimeFiscale`, capability, visibilità UI e default fattura.
- Nessun cambio funzionale al flusso applicativo: step dedicato alla qualità e verificabilità del dominio.

## v12.47 (Refactoring Fase 4 – store adoption controllata)
- Avviata l'adozione reale di **AppStore** nei moduli semplici: **Azienda, Clienti, Servizi, Fornitori**.
- I renderer di anagrafiche leggono ora in modo esplicito dallo store, con fallback legacy compatibile.
- `company-render.js` supporta refresh dal dato passato o dal dato corrente nello store.
- `masterdata-helpers.js` usa lo store per edit di clienti/prodotti/fornitori e per la lettura del `companyInfo` corrente.
- `company-module.js` è stato collegato allo store anche in lettura, mantenendo compatibilità con il flusso Firestore esistente.

## v12.46 (Refactoring Fase 4 – meno `renderAll()` nei CRUD frequenti)
- **`UiRefresh` esteso ancora**: aggiunti refresh combinati per `fatture + analisi + scadenziario` e `acquisti + analisi + scadenziario`, così le aree dipendenti si aggiornano insieme senza ricorrere al refresh globale.
- **CRUD Fatture più mirati**: cancellazione documento, marcatura come pagata e marcatura come inviata aggiornano ora vendite, analisi e scadenziario tramite refresh selettivi.
- **CRUD Acquisti più mirati**: eliminazione acquisto e cambio stato pagamento aggiornano acquisti, analisi e scadenziario senza passare da `renderAll()` quando non serve.
- **Cambio stato da Scadenziario riallineato**: le azioni sullo scadenziario usano il refresh combinato delle fatture, così tabella vendite, analisi e scadenze restano coerenti con meno lavoro inutile.

## v12.45 (Refactoring Fase 4 – refresh mirati sui flussi frequenti)
- **`UiRefresh` esteso**: aggiunti refresh dedicati per company/navigation, scadenziario e aree dipendenti dal regime, così il layer introdotto in v12.44 copre più casi reali senza forzare `renderAll()`.
- **Salvataggio anagrafica azienda**: `company-module.js` usa ora un refresh mirato di company + navigation + aree dipendenti, invece del redraw completo dell'app dopo ogni modifica aziendale.
- **Fatture e acquisti**: submit fattura e salvataggio acquisto aggiornano in modo selettivo vendite/acquisti/analisi prima di riportare l'utente alla lista.
- **Scadenziario**: il cambio stato di fatture e acquisti da scadenziario aggiorna ora solo le aree interessate (vendite/scadenziario oppure acquisti/analisi), riducendo refresh globali e accoppiamento UI.

## v12.44 (Refactoring Fase 4 – Store minimo e refresh mirati)
- **Introdotto `AppStore`**: layer minimo sopra `globalData` con `get/set/update/mergeItem/removeItem/subscribe`, pensato per avviare la Fase 4 senza rompere la compatibilità legacy.
- **Cloud sincronizzato con lo store**: `loadAllDataFromCloud`, `saveDataToCloud`, `batchSaveDataToCloud` e `deleteDataFromCloud` aggiornano anche lo store applicativo.
- **Introdotto `UiRefresh`**: refresh mirati per masterdata, vendite, acquisti e analisi, così le operazioni più semplici non devono sempre passare da `renderAll()`.
- **Primi moduli aggiornati**: anagrafiche, alcune azioni elenco fatture e toggle stato acquisti usano refresh selettivi e `skipRender` nelle delete.

## v12.43 (Refactoring Fatture – Fase 3 final cleanup)
- **Sessione Modale Fattura**: `InvoiceFormSessionService` ora mantiene stato coerente di documento in editing, righe temporanee e import timesheet, sincronizzando i fallback legacy solo per compatibilità.
- **Import Timesheet**: `invoices-timesheet-import-module.js` usa la sessione fattura al posto di `tempInvoiceLines`/`App.invoices.timesheetImportState` sparsi, riducendo l'accoppiamento tra modale, import e persistenza.
- **Form Fattura**: `invoices-form-module.js` è stato alleggerito ancora nei punti di rimozione righe e bootstrap dello stato in nuovo documento/modifica/copia.
- **XML più robusto**: precheck più stretti su identità fiscale azienda/cliente, controllo migliore sulle note di credito e aggiunta di `DatiFattureCollegate` quando è presente un documento collegato.

## v12.42 (Refactoring Fatture – Fase 3 consolidamento controller/export)
- **Introdotto `InvoiceFormSessionService`**: stato della modale fattura (ID corrente, righe locali, stato import Timesheet) centralizzato in un layer dedicato, così `invoices-form-module.js` riduce ulteriormente la dipendenza da globali sparsi.
- **Introdotto `InvoiceExportService`**: il flusso XML ora passa da un orchestratore dedicato che recupera il contesto, valida l’esportabilità, calcola i totali e gestisce il download senza lasciare questa logica dentro `invoices-xml-module.js`.
- **Confini service più puliti**: `invoices-list-module.js` usa direttamente `InvoicePersistenceService` per sbloccare i worklog collegati durante l’eliminazione documento, evitando di passare dal modulo form.
- **XML ancora più blindato**: `InvoiceXMLValidator` verifica ora anche sede azienda con alias robusti e presenza di un IBAN aziendale quando la modalità di pagamento è bonifico/rimessa diretta.
- **`invoices-form-module.js` alleggerito ancora**: molte letture/scritture dello stato locale passano da helper di sessione (`getCurrentInvoiceIdSafe`, `getInvoiceLinesSafe`, `setInvoiceLinesSafe`) invece di usare direttamente variabili globali.

## v12.41 (Refactoring Fatture – Fase 3 rifinitura prudente)
- **Introdotto `InvoiceFormUiService`**: creazione riga da input UI, aggiornamento inline della riga, modifica descrizione e rimozione riga vengono delegati fuori da `invoices-form-module.js`, che resta più vicino al ruolo di controller della modale.
- **`invoices-form-module.js` alleggerito ancora**: gli handler di aggiunta/modifica/cancellazione righe usano ora un service dedicato invece di contenere direttamente logica su scorporo, classificazione costo/lavoro e mutazioni dell'array locale.
- **XML più robusto senza strappi**: `InvoiceXMLMapper` normalizza meglio anagrafica e indirizzi di azienda/cliente (alias comuni come `zip/cap`, `city/comune`, `address/indirizzo`) e continua a generare il tracciato senza una riscrittura aggressiva.
- **Precheck XML più severi**: `InvoiceXMLValidator` richiede anche un identificativo fiscale del cliente e usa una risoluzione più robusta dei campi sede prima dell'export.

## v12.40 (Refactoring Fatture – Fase 3 hardening XML e submit)
- **Introdotti `InvoiceFormStateService` e `InvoiceSubmitService`**: raccolta stato form, validazione, duplicate check e persistenza del documento vengono orchestrati fuori da `invoices-form-module.js`, che resta più vicino al ruolo di controller UI.
- **`invoices-form-module.js` alleggerito ancora**: l’handler di submit delega ora a service dedicati invece di contenere tutta la procedura di costruzione payload e salvataggio.
- **Confini service più netti**: `InvoiceFormStateService` raccoglie i dati UI, `InvoiceSubmitService` orchestra il flusso di salvataggio, `InvoiceService` continua a costruire il payload, `InvoicePersistenceService` persiste, `InvoiceXMLMapper` trasforma.
- **XML più blindato**: `InvoiceXMLValidator` verifica meglio anagrafica cliente/azienda e nota di credito; `InvoiceXMLMapper` gestisce causali XML e anagrafica cliente persona fisica vs azienda senza riscrivere il tracciato in modo aggressivo.

## v12.39 (Refactoring Fatture – Fase 3 consolidamento prudente)
- **Introdotto `InvoicePersistenceService`**: il salvataggio della fattura e la sincronizzazione dei worklog importati non vivono più nel submit della form, ma in un layer dedicato che centralizza persist e binding documento/worklog.
- **`invoices-form-module.js` alleggerito ancora**: il submit delega il persist al service e mantiene solo orchestrazione UI, validazione finale e gestione feedback.
- **Attenzione ulteriore all’XML**: `InvoiceXMLValidator` verifica ora anche numero/data documento, denominazione cliente, presenza di almeno una riga esportabile e codice regime fiscale azienda prima di chiamare il mapper.
- **Compatibilità mantenuta**: `InvoiceXMLMapper` non viene riscritto e il tracciato FatturaPA resta stabile; il refactor agisce sul contorno per ridurre rischio di regressioni.

## v12.38 (Refactoring Fatture – Fase 3 continuazione cauta)
- **Introdotto `InvoiceValidationService`**: validazione minima del form documento, controllo duplicati soft e messaggi di conferma sono stati centralizzati fuori da `invoices-form-module.js`.
- **Introdotto `InvoiceLineService`**: creazione/aggiornamento righe documento e raccolta degli ID worklog importati passano da un layer dedicato, riducendo logica sparsa nel form.
- **`InvoiceService` esteso**: costruisce ora anche il payload persistito del documento (stato bozza, pagamenti, bollo, dati calcolati), alleggerendo il submit della form.
- **Attenzione all’XML**: aggiunto `InvoiceXMLValidator` come pre-check dedicato per l’export, così la sicurezza del contesto XML aumenta senza riscrivere `InvoiceXMLMapper` né cambiare il tracciato FatturaPA generato.
- **`invoices-form-module.js` ulteriormente alleggerito**: il submit delega validazione, duplicate check e costruzione payload; gli handler riga usano i nuovi service senza cambiare il comportamento funzionale della UI.

## v12.37 (Refactoring Fatture – Fase 3 avviata)
- **Introdotto `InvoiceCalculator`**: il calcolo documento viene richiamato da un layer dedicato, lasciando compatibilità con il motore già presente in `invoices-common-calc.js`.
- **Introdotto `InvoiceService`**: recupero contesto documento (fattura/azienda/cliente), stato iniziale del form e stato di editing/copia centralizzati in un modulo dedicato.
- **Introdotto `InvoiceXMLMapper`**: la costruzione del tracciato XML FatturaPA è stata estratta in un mapper puro, così `invoices-xml-module.js` si occupa solo di orchestrare contesto, calcolo e download del file.
- **Attenzione alla stabilità XML**: il refactor non cambia il flusso di export né il naming del file; isola la costruzione del tracciato per poter evolvere il dominio fatture riducendo il rischio di regressioni sul file XML.
- **`invoices-form-module.js` alleggerito**: default fattura e stato di caricamento documento passano da `InvoiceService`, riducendo logica sparsa nel form.

## v12.36 (Refactoring UI – Fase 2 completata)
- **Estratto `masterdata-render.js`**: ricerca anagrafiche e rendering tabelle di prodotti, clienti e fornitori non vivono più in `js/ui/ui-render.js`.
- **Estratto `analysis-render.js`**: filtri statistiche, registri IVA, Home e calendario sono stati spostati in un modulo dedicato.
- **`ui-render.js` rifinito come orchestratore**: resta il punto di coordinamento alto livello delle aree UI, mentre il dettaglio di rendering è distribuito in moduli specializzati.
- **Approccio prudente mantenuto**: nessun cambio aggressivo ai contratti pubblici dei moduli più fragili (fatture/acquisti), così la Fase 2 si chiude senza anticipare la Fase 3.

## v12.35 (Refactoring UI – Fase 2B cauta)
- **Estratto `tax-render.js`**: le simulazioni fiscali UI (Ordinario e Quadro LM) e i filtri anno dedicati non vivono più direttamente in `js/ui/ui-render.js`.
- **Approccio prudente**: `ui-render.js` mantiene solo wrapper difensivi che delegano a `window.TaxRender`, così il bootstrap legacy e i richiami globali esistenti continuano a funzionare senza cambiare contratto.
- **Ordine script aggiornato**: `index.html` carica ora `js/ui/tax-render.js` prima di `ui-render.js`, riducendo il peso del renderer generale senza toccare ancora le aree più fragili di fatture e acquisti.

## v12.34 (Refactoring UI – Fase 2A rifinitura)
- **Helper UI condivisi**: aggiunto `js/ui/ui-regime-helpers.js` per centralizzare accesso a `companyInfo`, capability del regime fiscale e visibilità UI.
- **Orchestrazione più leggibile**: `renderAll()` in `js/ui/ui-render.js` è stato rifinito in step chiari (`renderMasterDataArea`, `renderPurchasesArea`, `renderSalesArea`, `renderAnalysisArea`) invece di mantenere un unico blocco procedurale.
- **Moduli 2A uniformati**: `company-render`, `navigation-visibility`, `scadenziario-render` e `dashboard-render` usano ora helper condivisi, con meno dipendenze dirette da `globalData` e dalla policy richiamata in modo sparso.

## v12.33 (Refactoring UI – Fase 2A)

- **Estratto `navigation-visibility.js`**: la gestione della visibilità di menu, sezioni e filtri dipendenti dal regime fiscale non è più definita dentro `ui-render.js`.
- **Estratto `company-render.js`**: il rendering della form azienda è stato isolato in un modulo dedicato.
- **Estratto `scadenziario-render.js`**: il rendering della pagina scadenziario è stato separato dal renderer generale.
- **Estratto `dashboard-render.js`**: dashboard mensile/annuale, statistiche e simulazione fiscale lato UI sono stati spostati in un modulo dedicato.
- **`renderAll()` alleggerito**: `js/ui/ui-render.js` rimane l’orchestratore di alto livello, ma non contiene più direttamente queste aree di rendering.
- **`index.html` aggiornato**: caricati i nuovi moduli UI prima di `ui-render.js` per mantenere compatibilità e ordine di bootstrap.

# Changelog (principali aggiunte)

Questo changelog riassume le implementazioni introdotte negli ultimi step fino alla versione “stabile”.

## v12.32 (Tax Regime Policy – chiusura Fase 1)
- **Costanti di dominio**: introdotto `js/core/domain-constants.js` con costanti centralizzate per regime fiscale, codici RF, nature IVA documento e default aziendali.
- **Bonifica fallback residui**: gli ultimi punti ancora legati a controlli diretti su `taxRegime` ora passano dalla policy (`company-module`, `ui-render`).
- **Stringhe fiscali duplicate ridotte**: moduli fattura e XML riallineati all'uso di costanti condivise per `N2.2`, default IVA e tipi documento più sensibili.
- **Base più coerente per Fase 2**: la chiusura della Fase 1 lascia il dominio fiscale centralizzato e pronto per iniziare lo smontaggio di `ui-render.js`.

## v12.31 (Tax Regime Policy – fase 4)
- **UI visibility centralizzata**: aggiunto `getUiVisibility()` nella policy per guidare menu, sezioni azienda e scadenziario senza controlli sparsi nel renderer.
- **Ripulitura moduli legacy**: rimossi altri fallback diretti a `isForfettario()/isOrdinario()` in `ui-render`, `company-module`, `navigation`, `customers`, `products`, `invoice-form`, `invoice-list`, `invoice-calc` e import Timesheet.
- **Renderer più pulito**: `ui-render.js` usa ora helper locali capability/UI-visibility-first, preparando il distacco progressivo delle regole di dominio dal rendering.

## v12.30 (Tax Regime Policy – fase 3)
- **Modulo dedicato**: estratta la policy in `js/core/tax-regime-policy.js`, separando il dominio fiscale da `utils.js`.
- **Compatibilità legacy**: `utils.js` mantiene solo i wrapper globali (`getResolvedTaxRegime`, `isForfettario`, `isOrdinario`, ecc.) che delegano alla policy.
- **Capability-first esteso**: aggiornati render iniziale, navigation e anagrafica prodotti per usare capability/default della policy invece di controlli sparsi.
- **Base per step successivi**: il layer ora è pronto per essere riusato da moduli minori e da eventuali test unitari.

## v12.29 (Tax Regime Policy – fase 2)
- **Capability-first UI**: navigation e `updateCompanyUI()` ora decidono tramite capability della policy (`canManagePurchases`, `canManageSuppliers`, `canUseVatRegisters`, `canUseLmSimulation`, `canUseOrdinarioSimulation`) invece di confronti diretti sul regime.
- **Scadenziario centralizzato**: la visibilità dei filtri pagamenti acquisti / IVA passa da `getScadenziarioVisibility()` della policy.
- **Pulizia moduli**: ridotti ulteriormente i fallback manuali su `taxRegime` nei punti più sensibili (`company-module`, `navigation-module`, `ui-render`, `invoices-form-module`).
- **Nuovo aggregatore capability**: aggiunto `TaxRegimePolicy.getCapabilities()` per fornire un oggetto unico e coerente alle aree UI.

## v12.27 (Stampa fattura: layout tipografico)
- **Dettaglio/Stampa fattura**: rifinita la tabella righe con larghezze colonna più stabili tra descrizione e valori numerici.
- **Importi**: colonne **Prezzo** e **Totale** ora mantengono il valore in una sola riga (`€` + importo senza a capo).
- **Tipografia**: migliorati allineamento numerico, spaziature verticali e resa in stampa/PDF per un layout più pulito.

## v12.25 (Fatture: descrizione righe editabile)
- **Nuova/Modifica fattura**: resa **editabile** la cella *Descrizione* delle righe documento (anche righe importate da Timesheet) tramite edit inline (textarea).
- **Nota**: le fatture in stato **Inviata** restano non modificabili (comportamento invariato).

## v12.24 (Tema scuro: bottoni più leggibili)
- **UI Dark Mode**: aumentato il contrasto dei pulsanti *outline* (`btn-outline-secondary`, `btn-outline-dark`) e dei bottoni `btn-dark` per garantire leggibilità su sfondo scuro.

## v12.23 (Forfettario: Gestione Dati)
- **Impostazioni → Gestione Dati**: in regime **Forfettario** è nascosta la sezione “Elimina Acquisti per Anno”, perché gli acquisti non sono gestiti.

## v12.22 (Forfettario: prefisso descrizione import Timesheet)
- **Anagrafica clienti**: aggiunto campo "Prefisso descrizione import Timesheet (solo Forfettario)".
- **Import ore in fattura**: in regime **Forfettario**, il testo di testa della riga importata può essere personalizzato per cliente (es. "Area di docenza") oppure lasciato vuoto (nessun prefisso). In ordinario il comportamento resta invariato.

## v12.21 (Bollo cliente & Forfettario UI)
- **Forfettario: menu acquisti nascosto**: rimossa la sezione “Fatture di Acquisto” dalla sidebar quando il regime gestionale è Forfettario.
- **Flag cliente Bollo a carico studio**: nuova opzione in anagrafica clienti per non addebitare i 2€ in fattura (Totale Documento invariato), mantenendo comunque l’indicazione del bollo nel file XML.
- **Override sul documento**: il flag viene salvato sul documento (fattura/nota) e ha priorità rispetto all’anagrafica cliente durante calcoli e generazione XML.

## v12.20 (Commesse UI)
- **Allineamento Tabella Commesse**: corretta la generazione righe per rispettare l’intestazione (niente colonne “fantasma”).
- **Colonna “Fatturo a”**: assegnata larghezza più ampia con testo su una riga, ellissi e tooltip (title) per nomi lunghi.

## v12.19 (Timesheet UX)
- **Formattazione Orari Timesheet**: Aggiornato il formato di visualizzazione delle ore da "H / M" a "HH:mm" (es. "03:10") per una migliore leggibilità.
- **Modifica Worklog**: Migliorata l'esperienza di modifica: cliccando su "Modifica", la pagina scorre automaticamente in cima e il focus viene portato sul campo Data.

## v12.18 (Date e Statistiche)
- **Filtri Data Intelligenti**: I filtri del Timesheet (visualizzazione ed export) ora propongono di default il periodo dal 1° del mese corrente fino alla **data odierna** (invece di fine mese).
- **Fix Fuso Orario**: Risolto un problema tecnico nella generazione delle date di default che in alcuni casi causava lo slittamento al giorno precedente.
- **Statistiche Dashboard**: Corretto il calcolo delle ore "Cliente Finale" nei KPI e nelle tabelle: ora i valori a 0 vengono correttamente conteggiati come tali.
- **Totali Progetti**: Aggiunta la colonna "Ore CF Tot" nella tabella Anagrafica Progetti per una rapida consultazione del monte ore lavorato per progetto.

## v12.17 (Fix Timesheet Update & CF Logic)
- **Fix Update Worklog**: Risolto bug critico che impediva il salvataggio delle modifiche ai worklog esistenti (i dati non venivano persistiti correttamente).
- **Data Preservation**: Ora l'aggiornamento preserva correttamente tutti i campi del worklog (inclusi i collegamenti alle fatture `invoiceId`).
- **Logica Ore Cliente Finale**: Migliorata la gestione dei campi "Ore CF" e "Minuti CF". Il sistema ora rispetta i valori inseriti manualmente dall'utente (anche se 0), evitando sovrascritture indesiderate con i valori principali, pur mantenendo il sync automatico di default.

## v12.16 (Documentazione Dinamica & Sync)
- **Documentazione Dinamica**: I manuali non sono più cablati nel codice JavaScript. L'app carica ora i file `.md` direttamente dalla cartella `DOCUMENTAZIONE`.
- **Script di Sincronizzazione**: Introdotto `aggiorna_manuali.py` (e `.ps1`) per generare automaticamente il bundle JavaScript per l'uso offline o su altri dispositivi.
- **Fallback Intelligente**: Sistema di caricamento ibrido (Fetch + Fallback) per garantire il funzionamento dei manuali in ogni ambiente di esecuzione.

## v12.15 (Portale Documentazione Interattivo)
- **Nuovo Visualizzatore**: Trasformazione del manuale in un'app-nella-app. L'indice (`00_INDICE.md`) funge da menu principale interattivo.
- **Navigazione Avanzata**: Supporto per link interni tra file Markdown e pulsante dinamico "Torna all'Indice".
- **Filtro Intelligente**: La sezione Changelog è esclusa automaticamente dall'indice del manuale per una consultazione più pulita.
- **Titoli Dinamici**: L'area documentazione aggiorna il titolo in base alla sezione visualizzata.

## v12.14 (Dark Mode Premium & Sidebar Restruct)
### UI/UX Refinement
- **Dark Mode Premium**: revisione profonda dei contrasti. Eliminati i "blocchi bianchi" (background `bg-light`) in testate fatture, riepiloghi e sezione Versione.
- **Contrasti**: migliorata la leggibilità di breadcrumb, testi secondari (`text-muted`) e campi di sola lettura (`form-control-plaintext`).
- **Uniformità Tabelle**: 
  - **Zebra Striping**: applicato universalmente (Light/Dark) per una scansione dati ottimale.
  - **Header & Footer**: testate e righe totali/footer ora sono in **grassetto** con colori di sfondo distinti dal corpo tabella.
  - **Fix Dark Mode**: rimosso lo sfondo bianco indesiderato sulle testate in modalità scura.

### Sidebar & Navigazione
- **Ristrutturazione Menu**: 
  - Voce **Scadenziario** spostata sotto la sezione **Analisi**.
  - Sezione **Analisi** riposizionata dopo le Fatture di Acquisto per un flusso di lavoro più logico.

## v12.13 (Sidebar Restyle & In-App Docs)
### Sidebar & UI/UX
- **Ristrutturazione Menu**: Sezione "Documenti" divisa in **Fatture di Vendita** (Vendite) e **Fatture di Acquisto** (Acquisti/Scadenziario).
- **Iconografia**: Aggiunte icone a tutte le intestazioni di sezione per una navigazione più intuitiva.
- **Controlli Globali**: Pulsanti **Espandi** e **Comprimi** tutto integrati nella riga "Home".
- **Stabilità Layout**: Fissata larghezza sidebar a 260px con `scrollbar-gutter: stable` per evitare restringimenti su Windows.
- **Custom Scrollbar**: Stilizzata la barra di scorrimento del menu con i colori del tema (`#2c3e50`) per un look più premium.

### Documentazione
- **Asset Bundling**: Manuale e Changelog ora integrati direttamente nel codice (`docs-content.js`).
- **Zero Configuration**: Eliminata la necessità di server locali o file `.bat` per la consultazione dei manuali.
- **Accesso Rapido**: Manuale e Versione accessibili istantaneamente dalla sezione **Info**.

## v12.11 (Binding Timesheet-Fatture e Progetti)
### Timesheet / Fatture
- **Binding Worklog-Fattura**: lo stato "Fatturato" dei worklog viene ora aggiornato solo al salvataggio definitivo della fattura.
- **Riconoscimento automatico**: durante l'importazione ore, il sistema riconosce i worklog già collegati ad altre fatture per evitare duplicationi.
- **Sincronizzazione cancellazione**: eliminando una riga fattura, il relativo worklog viene sbloccato; eliminando l'intera fattura, tutti i worklog collegati tornano disponibili.

### Progetti
- **Spostamento Dati**: i campi **Codice Progetto** e **Cliente finale** sono stati spostati dall'anagrafica Commesse ai singoli Progetti per una gestione più granulare.
- **Miglioramento UI**: popolamento automatico del selettore "Cliente finale" nella modale di creazione/modifica progetto.
- **Consistenza**: le tabelle dei progetti ora mostrano direttamente il codice e il cliente finale associato.

## v11.08 (Stable Cloud)
### Gestione Dati (ex Migrazione)
- Rinomina “Migrazione” → **Gestione Dati**.
- **Backup dal Cloud**: esportazione JSON completa (companyInfo + tutte le collezioni).
- **Importa Backup JSON**: import “merge” (aggiorna per ID, non cancella record extra).
- **Ripristino totale (Reset + Import)** con doppia conferma (prompt `ELIMINA`).
- **Reset totale dati (Reset classe)** con doppia conferma e cancellazione di:
  - tutte le collezioni principali
  - **tutti i doc in `settings/*`** (anche futuri)
- Eliminazioni parziali:
  - **Elimina Documenti per anno** (fatture/NC)
  - **Elimina Acquisti per anno**

### Impostazioni
- **Uso dati (stima)**: tabella + progress bar su 1 GiB (Spark), basata su dimensione JSON dei dati.

### Acquisti
- **Importa XML** (FatturaPA fornitore) nel form Nuovo Acquisto:
  - parsing header/body
  - creazione fornitore con conferma se mancante
  - precompilazione righe e scadenze (se presenti)

### Timesheet / Export CSV
- Esportazione CSV migliorata:
  - date in formato italiano `gg/mm/aaaa`
  - rimozione newline e sequenze `\\n` dai campi testo
  - ordine colonne: `Date|EndCustomer|BillToCustomer|Commessa|Project|Minutes|Hours|Billable`
- Fix popolamento combo filtri (Fatturo a / Commessa / Progetto) all’apertura pagina Export.

### Migliorie UX
- Forzato refresh delle select anno all’apertura della pagina Gestione Dati.

### Dashboard
- Aggiunta pagina **Dashboard** con selettore **Annuale/Mensile**.
- KPI principali: **Ore timesheet totali**, **Ore fatturabili**, **Ore già fatturate**, **N. worklog**.
- Tabelle: dettaglio mensile/giornaliero e Top Progetti/Commesse per ore fatturabili.

## v12.03 (Step39 – Progetti/Timesheet Cliente Finale)
### Progetti
- Aggiunti **Codice Progetto** e **Cliente finale** sul Progetto (non più in Commessa).
- In modale Progetto: quando selezioni un **Servizio**, eredita **tariffa** e flag **Lavoro/Costo** (modificabili).

### Timesheet
- Gestione doppia durata:
  - **Minutes / Hours** = ore da fatturare alla commessa (Fatturo a)
  - **FinalMinutes / FinalHours** = ore valorizzate per il **cliente finale** (di default uguali alle ore commessa)
- Note in timesheet supportano input **multiriga**.
- In modifica worklog, il form torna in testata e porta il focus sui campi principali.

### Export Timesheet
- Aggiunte colonne: **ProjectCode**, **FinalMinutes**, **FinalHours**.
- Nel pivot Giorno+Commessa aggiunti: **FinalTotalMinutes** e **FinalTotalHours**.

### Dashboard
- KPI e tabelle mostrano anche il confronto **Cliente finale (CF)**.
- In Top Commesse/Progetti, la colonna “Cliente finale” è derivata dai Progetti/Worklog del periodo.