# 8. Workflow tecnico (sviluppo/manutenzione)

Questa guida è per chi modifica il progetto.

## 8.1 Avvio in locale
Essendo una single page app con Firebase, è consigliato servirla via HTTP.

Opzioni semplici:
- VS Code: estensione **Live Server**
- Python: `python -m http.server 8080`

Apri poi `http://localhost:8080`.

## 8.2 Struttura moduli
- `index.html`: layout e sezioni (`div.content-section`) con `id` uguale al `data-target` del menu.
- `js/services/firebase-cloud.js`: init Firebase + CRUD su Firestore.
- `js/ui/ui-render.js`: orchestratore UI di alto livello.
- `js/ui/*-render.js`: moduli di rendering per area (company, dashboard, scadenziario, tax, masterdata, analysis).
- `js/features/*`: moduli funzionali; ciascuno espone `bind()` idempotente.
- `js/features/invoices/invoices-xml-module.js`: gestisce sia l’export XML singolo sia l’export massivo XML forfettario, riusando `InvoiceExportService`.
- `js/features/invoices/invoice-print-service.js`: renderer read-only per la stampa dei documenti emessi.
- `js/features/invoices/invoices-pdf-module.js`: gestisce la stampa massiva PDF come fascicolo unico browser-based.
- `js/app/invoice-xml-migration.js`: orchestratore che chiama i `bind()` dei moduli.

## 8.3 Convenzioni importanti
### `globalData` come store in memoria
I dati caricati dal cloud finiscono in `globalData` (vedi `utils.js` e `firebase-cloud.js`).

### `bind()` idempotente
Ogni modulo feature deve:
- controllare una flag `_bound`
- registrare eventi una sola volta

### Refresh UI
Pattern tipico dopo una modifica dati:
1) aggiornare cloud (`saveDataToCloud` / `batchSaveDataToCloud` / delete)
2) ricaricare dati (`loadAllDataFromCloud`) se necessario
3) ridisegnare (`renderAll` oppure render specifici)

## 8.4 Aggiungere una nuova funzione (approccio “sicuro”)
1) Creare un nuovo file modulo in `js/features/<area>/...`.
2) Esportare `window.AppModules.<nome>.bind = bind;`.
3) Includere il file nello script loader (di solito in `index.html` o nel bootstrap, a seconda della versione).
4) Chiamare il `bind()` dall’orchestratore (`invoice-xml-migration.js`).
5) Evitare di toccare `ui-render.js` se non necessario.


### Export massivo XML forfettario
Lo step 31 mantiene l’export massivo nel modulo `invoices-xml-module.js` per evitare nuove dipendenze e non introdurre un packaging ZIP.

Principi tecnici:
- il pannello UI è in `index.html` nella sezione dedicata `#esportazioni-documenti`;
- la visibilità è limitata al regime Forfettario tramite `TaxRegimePolicy`;
- ogni XML viene generato con `InvoiceExportService.buildXmlPayload(invoice.id)`, quindi eredita le stesse validazioni dell’export singolo;
- il download è sequenziale e produce file XML separati;
- nessuna scrittura Firestore e nessuna modifica a stati, Timesheet, calcoli fiscali o mapper XML.

### PDF unico documenti emessi forfettario
Lo step 32 aggiunge una stampa massiva PDF senza introdurre librerie PDF e senza packaging ZIP.

Principi tecnici:
- il pannello UI è in `index.html` nella sezione dedicata `#esportazioni-documenti`;
- la visibilità è limitata al regime Forfettario tramite `TaxRegimePolicy`;
- `invoices-pdf-module.js` filtra i documenti per data/tipo, esclude le bozze e prepara il contenuto da stampare;
- `invoice-print-service.js` genera HTML read-only del documento usando i normalizzatori e il calcolo fattura già disponibili;
- `#bulkPdfPrintArea` e gli stili `body.bulk-pdf-print-mode` in `css/style.css` isolano la stampa massiva dalla UI ordinaria;
- l’utente ottiene il PDF tramite stampa browser → **Salva come PDF**;
- nessuna scrittura Firestore e nessuna modifica a XML, Timesheet, stati o calcoli fiscali.

### Sezione dedicata Esportazioni Documenti
Lo step 33 separa la UI degli export dalla pagina `#elenco-fatture` senza modificare i moduli funzionali degli step 31–32.

Principi tecnici:
- nuova voce sidebar `#menu-esportazioni-documenti` con `data-target="esportazioni-documenti"`;
- nuova `content-section` `#esportazioni-documenti` contenente gli stessi pannelli e gli stessi ID dei controlli esistenti;
- visibilità della voce gestita da `navigation-visibility.js` tramite `TaxRegimePolicy`;
- guard aggiuntivo in `navigation-module.js` per il regime Ordinario;
- nessuna duplicazione degli handler e nessun nuovo accesso a Firestore.

### Pulizia UI Esportazioni Documenti
Lo step 34 pulisce la nuova pagina export senza cambiare la logica funzionale.

Principi tecnici:
- rimossi da `index.html` i badge tecnici di step presenti nella pagina `#esportazioni-documenti`;
- rimossi i pulsanti **Anno filtro** perché poco chiari dopo la separazione dalla pagina elenco fatture;
- la precompilazione automatica dei campi `Da/A` resta gestita da `setBulkXmlDefaultPeriod(false)` e `setBulkPdfDefaultPeriod(false)` all’aggiornamento dei pannelli;
- rimossi solo i binding dei pulsanti non più presenti, mantenendo invariati gli handler principali di export XML e stampa PDF;
- nessuna modifica a navigazione, Firestore, stati documento, XML mapper, stampa documento singolo, Timesheet o calcoli fiscali.


### Riquadro Versamenti stimati FAC
Lo step V.13.20_step 03 reintroduce un riepilogo sintetico dei versamenti nella UI forfettaria, senza cambiare il modello dati e senza alterare le formule principali.

Principi tecnici:
- il riquadro è renderizzato in `tax-render.js` usando il `summary` già calcolato da `ForfettarioCalc.computeYearlySummary`;
- i dati provengono da `forfettarioSimulation.versamenti` e dai valori annuali `companyInfo.taxAdjustmentsByYear`;
- se sono presenti valori F24/manuali vengono mostrati come fonte operativa, altrimenti resta visibile la stima FAC;
- le scadenze 30/06 e 30/11 sono riepilogative e didattiche, senza introdurre nuove logiche di rateazione, proroga, interessi o compensazione F24;
- nessun impatto su fatture, XML, Timesheet, export documenti, Firestore esistente o regime Ordinario.

### Riporto assistito acconti F24
Lo step V.13.20_step 04 aggiunge un suggerimento UI per gli acconti F24 già salvati sull’anno selezionato.

Principi tecnici:
- `tax-render.js` legge gli acconti già presenti in `companyInfo.taxAdjustmentsByYear[anno].lm.acconto1F24/acconto2F24` e `companyInfo.taxAdjustmentsByYear[anno].inps.acconto1F24/acconto2F24`;
- il riquadro appare solo se l’anno specifico selezionato contiene acconti F24 registrati;
- i pulsanti compilano solo i campi UI `#lm-dich-acconti-imposta` e `#lm-dich-inps-versati-anno`;
- nessun salvataggio automatico viene eseguito: l’utente deve premere **Salva e ricalcola**;
- non vengono modificate formule fiscali, schema dati, fatture, XML, Timesheet, export documenti o regime Ordinario.

### Quadro RR/PXX e Help F24 Fiscalità
Lo step V.13.20_step 02 è una rifinitura prudente della UI fiscale forfettaria.

Principi tecnici:
- il modello dati `companyInfo.taxAdjustmentsByYear` resta invariato;
- la logica di calcolo del motore forfettario non cambia nelle formule principali;
- il prospetto UI distingue meglio **Quadro LM** e **Quadro RR/PXX**;
- il pulsante **Help compilazione F24** usa un collapse Bootstrap locale, senza nuovi moduli o nuove dipendenze;
- i campi dichiarativi manuali accettano anche importi copiati in formato italiano (`1.513,52`) tramite normalizzazione locale in `tax-render.js` e nel parser puro di `forfettario-calc.js`;
- nessun impatto su fatture, XML, Timesheet, export documenti, Firestore esistente o regime Ordinario.

### Dati dichiarativi annuali Fiscalità
Lo step V.13.20_step 01 introduce un modello additivo per i dati dichiarativi annuali del regime Forfettario.

Principi tecnici:
- i parametri fiscali stabili restano in `companyInfo` come campi globali (`taxRegime`, `codiceRegimeFiscale`, `coefficienteRedditivita`, `aliquotaSostitutiva`, `aliquotaContributi`, `aliquotaInps`);
- i dati variabili per anno sono salvati in `companyInfo.taxAdjustmentsByYear`;
- la struttura è indicizzata per anno fiscale e distingue `lm` e `inps`;
- la pagina **Fiscalità** scrive solo patch additive via `saveDataToCloud('companyInfo', patch)`;
- `forfettario-calc.js` resta una funzione pura e legge i dati annuali senza accedere a DOM/Firebase;
- se i nuovi campi annuali sono assenti, il motore preserva il comportamento teorico precedente;
- per compatibilità vengono ancora letti, se presenti, i vecchi mapping per anno `contributiVersatiByYear`, `accontiVersatiByYear` e `creditiImpostaByYear`; i vecchi campi globali semplici non vengono più usati come fallback automatico.

Schema indicativo:
```js
companyInfo.taxAdjustmentsByYear = {
  "2025": {
    lm: {
      contributiDeducibiliVersati: 3267.75,
      accontiImpostaVersati: 0,
      creditiImposta: 0,
      saldoF24: 0
    },
    inps: {
      versatiAnno: 3267.75,
      saldoF24: 516.00
    },
    notes: "Dichiarazione 2026 su redditi 2025"
  },
  "2026": {
    lm: {
      acconto1F24: 229.00,
      acconto2F24: 229.00
    },
    inps: {
      acconto1F24: 1513.52,
      acconto2F24: 1513.52
    }
  }
};
```

La modifica non tocca fatture, XML, Timesheet, registri IVA, acquisti o regime Ordinario.


## 8.5 Firestore: collezioni e batch
- Batch Firestore: limite 500 operazioni; nel progetto si usa ~450 come margine.
- Collezioni per utente: `users/{uid}/<collection>`
- Settings: `users/{uid}/settings/*`

## 8.6 Backup/Import: note per manutenzione
- Il backup JSON include tutte le collezioni principali + `companyInfo`.
- L’import “merge” aggiorna per ID e non cancella record extra.
- Il “ripristino totale” esegue prima reset completo (incl. `settings/*`) e poi importa.

## 8.7 Modificare Firebase (nuovo progetto)
In `js/services/firebase-cloud.js` aggiorna:
- `firebaseConfig` (apiKey, projectId, ...)

Ricorda di configurare:
- Authentication provider (es. Email/Password)
- Firestore rules (accesso per `uid`)



## V.13.20_step 07 — Lunghezza RiferimentoNormativo FatturaPA RF19

- Per `invoice.date >= '2027-01-01'` e solo se è Forfettario, `resolveRiferimentoNormativoForfettario()` restituisce la dicitura abbreviata di **65 caratteri** (massimo FatturaPA **100**). La soglia sulla data resta quella introdotta allo step 06.
- Nessun nuovo ramo nella UI o nei servizi e nessuna modifica alla generazione XML Ordinario; restano inalterate le causali, i totali e l'ordine dei tag.
- `tests/invoice-xml-mapper.spec.js` controlla il contenuto esatto e la lunghezza di `RiferimentoNormativo` nel documento RF19 2027 e il limite sul riferimento storico 2026.

## V.13.20_step 06 — XML Forfettario RF19, decorrenza riferimenti 2027

- Ambito **solo Forfettario RF19**: `js/features/invoices/invoice-xml-mapper.js` seleziona il `RiferimentoNormativo` secondo `invoice.date` in formato ISO (`YYYY-MM-DD`).
- Fino al 31/12/2026 rimane la stringa storica L. 190/2014. Dal 01/01/2027 è usato il riferimento all'art. 234, c. 1, lett. a), D.Lgs. 117/2026, regime artt. 232–243. La funzione `buildGeneralCausaliXml` è presente nella base ma non richiamata: lo step 06 non la attiva né aggiunge tag `Causale`.
- Nessuna modifica a logica Ordinario, `TaxRegimePolicy`, XML schema, importi, IVA, scorporo rivalsa, Cassa Previdenziale, Firestore o file di fatture salvate. Non è stato introdotto RF21.
- Test: `tests/invoice-xml-mapper.spec.js` con fatture 2026/2027, nota di credito 2027, controllo di non-regressione Ordinario e ordine `DatiRiepilogo`.
- Specifiche FatturaPA versione 1.10: utilizzabili dall'11/01/2027; l'intervento riguarda il richiamo normativo e non equivale a certificazione SdI/XSD.
- Fonti normative: D.Lgs. 19/06/2026 n. 117 (artt. 232–243, art. 234); D.Lgs. 19/01/2026 n. 10; specifiche FatturaPA 1.10 (20/11/2026).


### Step 08 — Campi fiscali annuali e Help F24

- File: `js/ui/tax-render.js` gestisce visualizzazione, parsing prima del salvataggio, mantenimento di `null`/`0`/importo, copia assistita e nuova apertura modale.
- File: `js/features/tax/forfettario-calc.js` espone `parseManualFiscalAmount` (puro) e distingue un valore annuale `null` da un valore annuale `0`, senza ripiegare su valori legacy quando l'anno contiene un campo esplicitamente vuoto. Le formule fiscali restano invariate.
- HTML: `index.html` ospita la modale statica `#fiscalF24GuideModal` con scorrimento. Il pulsante `#lm-f24-step-guide-btn` viene inserito dinamicamente da `renderLMPage()`, utilizza Bootstrap 5 `data-bs-toggle="modal"` e non cambia la navigazione.
- Documentazione: `DOCUMENTAZIONE/13_GUIDA_F24_PASSO_PASSO.md`, indice, guida F24 e contenuto in-app in `docs-content.js`.
- Dati: solo la mappa opzionale `companyInfo.taxAdjustmentsByYear` su Firestore già esistente (nessuna migrazione/nuova collezione). Campo cancellato = `null`, zero esplicito = `0`; valori non validi bloccati prima della persistenza.
- Test: `tests/forfettario-calc.spec.js` copre le tre semantiche e la compatibilità con gli anni preesistenti.
- Perimetro escluso: Ordinario, fatture, XML, Timesheet e tutte le altre logiche fiscali.


## V.13.20_step 09 — Dashboard Cliente finale (read-only)

- `js/features/dashboard/dashboard-metrics.js`: helper puro con `compute`, `finalCustomerKey`, `options` e `minutesFinal`, testabile tramite Node (`tests/dashboard-metrics.node.test.cjs`).
- Associazione **solo** `worklog.projectId` → `projects[].endCustomerId` → `customers[].id`. Non usare `commesse[].billToCustomerId` per attribuire il cliente finale.
- Categoria `__unassigned__`: progetto o cliente finale mancante/non trovato; visibile nel filtro e nel riepilogo, senza correzioni automatiche.
- KPI commessa: `worklog.minutes`; KPI cliente finale: `minutesFinal` o fallback `minutes`, preservando uno zero esplicito.
- Ore ancora da fatturare: `billable !== false && !invoiceId`; ore già fatturate: `!!invoiceId`. Sono indicatori di collegamento worklog, non di fatture pagate.
- Filtri UI `#dash-mode`, `#dash-year`, `#dash-month`, `#dash-end-customer`: gestiti da `dashboard-module.js`; `dashboard-render.js` ricostruisce selezioni, KPI e tabelle senza scritture remote.
- Non cambia la semantica dei worklog e non tocca salvataggi, fatture, Fiscalità, mapper XML, OAuth o modello Firestore.


## V.13.20_step 10 — Default Cliente finale sui Progetti (sola UI)

- File: `js/features/commesse/projects-module.js`. Il valore proposto è calcolato a partire dalla commessa corrente (`billToCustomerId`) e da un cliente esistente in `customers`.
- `openModalForNew`: reset e proposta del cliente della commessa preselezionata. `openModalForEdit`: nessuna modifica automatica del campo; memorizza solo il precedente “Fatturo a” per un eventuale cambio commessa.
- Handler `change` di `#project-commessa`: aggiorna `#project-endCustomer` se vuoto o uguale al precedente “Fatturo a”; conserva la scelta manuale differente. Non invoca `saveDataToCloud`: persistono solo i dati confermati dall'utente con il pulsante Salva.
- Non cambiano `projects.endCustomerId` (schema), i worklog, le fatture, la Dashboard, le regole fiscali o la struttura Firestore. Nessuna migrazione dei progetti storici.
- Regressione automatizzata: `node tests/projects-client-final-default.node.test.cjs`.


### V.13.20_step 11 — F24 guidato
- `js/features/tax/f24-register.js`: helper puro (validazione, totali per codice/anno, sostituzione di slot fiscali gestiti, differenze per riconciliazione).
- `js/ui/f24-register-render.js`: form, elenco, editor, pagamento dichiarato, anteprima collegamento e persistenza in `companyInfo.f24Register`.
- `js/ui/tax-render.js`: protegge da modifiche manuali i campi gestiti quando `linked=true`; il calcolatore `forfettario-calc.js` resta invariato.
- `companyInfo.f24Register = { linked:boolean, records:[], managedSlots:[] }`. Per i dati preesistenti non è prevista migrazione automatica.
- UI esposta solo a regime Forfettario; nessun cambiamento a moduli Acquisti, Fatture, XML, Timesheet, Ordinario o schema Firestore. Test `node tests/f24-register.node.test.cjs`.


### V.13.20_step 12 — Acquisti RF19 con rate (isolation by regime)

- `TaxRegimePolicy`: abilita Fornitori/Acquisti per entrambi i regimi, mantiene `canUseVatRegisters` esclusivamente per l'Ordinario.
- `js/features/purchases/forfettario-payment-plan.js`: helper puro con validazione rate, differenza in centesimi, stato derivato e prossima scadenza. Usato soltanto se `TaxRegimePolicy.isForfettario`.
- `purchases[].installments`: opzionale, array `{id,dueDate,amount,paid,paidDate}`. Non aggiungere nuovi campi obbligatori o nuove collezioni Firebase.
- `purchases-module.js`: nel solo RF19 aggiunge la UI rate, validazione prima di `saveDataToCloud`, protezione dello stato aggregato e del piano contro la cancellazione involontaria.
- `scadenziario-render.js` e `scadenziario-module.js`: nel solo RF19 espongono e aggiornano le singole rate; Ordinario mantiene la riga unica e il toggle pagamento già presente.
- `purchase-xml-import-module.js`: nel solo RF19 consente documento singolo italiano TD01/TD04, esclude nature reverse N6 e richiede *Applica al modulo*, poi salvataggio con controllo duplicati già esistente. Per l'Ordinario rimane il percorso attuale.
- Non cambiare `ordinario-calc.js`, `forfettario-calc.js`, `tax-render.js`, registri IVA, F24, mapper XML delle fatture emesse, Timesheet e Firestore.
- Test automatici `tests/forfettario-purchases-installments.node.test.cjs` e regressione suite precedenti; test browser locale (senza Firebase reale), verificando switch di regime.

### V.13.20_step 13 — Solo leggibilità Registro F24

- `js/ui/f24-register-render.js`: sola struttura HTML dei pulsanti preset, sottotitoli, classi `is-selected` e `aria-pressed` sincronizzate con il preset scelto e con la modifica di un record. Gli eventi di salvataggio, riconciliazione e il motore F24 restano invariati.
- `css/style.css`: stile localizzato su `#f24-register-page`, con contrasti chiaro/scuro e comportamento responsive; nessuna regola CSS globale per altri moduli.
- `index.html`: intestazioni versione e query cache-busting. `docs-content.js` rigenerato dai documenti Markdown. Nessuna migrazione e nessuna modifica alle raccolte Firebase.

### V.13.20_step 14 — Ordinamento Elenco Documenti (due regimi)

- Renderer condiviso `js/ui/ui-render.js`, `renderInvoicesTable()`: `compareInvoicesForList()` confronta date ISO AAAA-MM-GG validate e poi numero con opzione `numeric: true`; date non valide o assenti in coda.
- Si ordina `(getData('invoices') || []).slice()`, **mai** l'array originale. Filtri di anno, cliente, stato e ricerca e pulsanti con `data-id` restano invariati.
- `index.html`: si scambiano solo intestazioni Data/Numero; lo stesso scambio avviene nelle celle, senza cambiare la posizione della colonna Stato usata dal CSS.
- Nessuna modifica a persistenza, normalizzatori, calcoli fiscali, Ordinario/Forfettario, documenti, PDF/XML, servizi Firebase.
- Regression: `node tests/invoices-list-date-sort.node.test.cjs` e suite Node pregresse.
