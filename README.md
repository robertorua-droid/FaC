# Gestionale Cloud – Professionisti (didattico)

Questo progetto simula la gestione di un professionista e supporta due modalità **gestionali**:

- **Ordinario** (IVA + acquisti/fornitori + registri IVA + simulazione redditi ordinario)
- **Forfettario** (nessuna IVA a credito; acquisti gestionali di fatture italiane, scadenze e simulazione quadro LM)

> Il rendering UI è in transizione: `js/ui/ui-render.js` resta l'orchestratore alto livello, mentre alcune aree sono già state estratte in moduli dedicati.

---

## Documentazione aggiornata
La documentazione completa (manuale utente, guida laboratorio, workflow tecnico, etc.) è in:
- `DOCUMENTAZIONE/00_INDICE.md`

---

## Novità V.13.20_step 14 — Elenco Documenti in ordine cronologico

- **Ordinario e Forfettario**: in **Documenti Emessi → Elenco Documenti**, l'ordine predefinito è per **Data documento decrescente**, con **Numero** come secondo criterio solo a parità di data; prefissi diversi non anticipano più documenti vecchi.
- Colonne invertite: **Tipo → Data → Numero → Cliente**; i restanti campi e pulsanti rimangono invariati.
- I documenti con data mancante/non valida sono mostrati in fondo. Il renderer ordina una copia dell'elenco, senza modificare numeri, date, array originali, Firestore, XML, PDF, Fiscalità o stati.

## Novità V.13.20_step 13 — Registro F24 più leggibile

- **Modello estivo** e **Modello novembre** ora sono due opzioni ad alto contrasto, con sottotitoli, stato visivo selezionato e layout per mobile. Anche l'avviso informativo della sola pagina F24 è più leggibile nel tema scuro.
- Solo presentazione del Registro F24: invariati dati, salvataggi, riconciliazione, formule fiscali, acquisti e regime Ordinario.

## Novità V.13.20_step 12 — Acquisti gestionali forfettari e rate

- Disponibili **Fornitori e Acquisti** anche nel Forfettario, solo per monitorare fatture italiane e pagamenti; registri e liquidazioni IVA rimangono esclusivi dell'Ordinario.
- Import singolo XML italiano con verifica dei dati nel form prima del salvataggio; piano di pagamento rateale opzionale con rate e date individuali.
- Scadenziario mostra le singole rate aperte, con possibilità di marcarle come pagate; la fattura assume lo stato *Parzialmente pagata* finché resta un residuo.
- Esempio AICA: XML 289,99 € contro rate 290,00 € — conferma esplicita del centesimo di differenza; nessuna correzione silenziosa degli importi.
- **Comportamento Ordinario invariato**: nessun piano rateale attivato, registri IVA e funzioni acquisti precedenti intatti. Nessuna modifica a Fiscalità LM/RR, F24, fatture emesse, Timesheet o servizi Firebase.
- Guida: `DOCUMENTAZIONE/15_ACQUISTI_FORFETTARIO_RATE.md`.

## Novità V.13.20_step 11 — Registro F24 guidato (solo Forfettario)

- Nuova sezione **Fiscalità → Registro F24**: inserimento per modello estivo/novembre, righe con codici, anni, periodi PXX, importi a debito, scadenze, stato *Pagato / Da pagare*, modifica e cancellazione controllata.
- **Riconciliazione esplicita prima di collegare la simulazione**: i versamenti già inseriti non vengono sommati una seconda volta; dopo conferma il Registro sostituisce i valori annuali gestiti e protegge questi campi nella vecchia schermata.
- **LM35 non viene valorizzato automaticamente**: richiede verifica della deducibilità; non viene creato alcun bonifico o acquisto e non viene modificato il regime Ordinario.
- Dati nel documento `companyInfo.f24Register`, compatibile con il backup JSON esistente; nessun import automatico/migrazione dei dati storici. Guida completa in `DOCUMENTAZIONE/14_REGISTRO_F24_GUIDATO.md`.
- Test: `node tests/f24-register.node.test.cjs` e suite precedenti.

## Novità V.13.20_step 10 — Progetti: Cliente finale precompilato

- Nella modale **Nuovo Progetto**, il campo **Cliente finale** propone il cliente “Fatturo a” della **Commessa** selezionata; la proposta resta modificabile.
- Cambiando Commessa, il Cliente finale segue il nuovo “Fatturo a” **solo se era vuoto o coincideva con il precedente**; una scelta manuale diversa rimane invariata.
- In **Modifica Progetto**, l'apertura non aggiunge o riscrive il Cliente finale di progetti esistenti: il suggerimento scatta solo cambiando Commessa. Nessuna migrazione retroattiva.
- Modifica confinata alla maschera Progetti; dati salvati solo al clic su **Salva**. Non cambiano fatture, XML, Timesheet, Dashboard, Fiscalità o schema Firestore. Test automatici `tests/projects-client-final-default.node.test.cjs`.

## Versione corrente
- **V.13.20_step 12 — ACQUISTI_FORFETTARIO_SCADENZE_RATEALI**
- **V.13.20_step 08 — FIX_FISCAL_EMPTY_VALUES_AND_F24_HELP**: in Fiscalità (solo Forfettario) i campi dichiarativi distinguono vuoto, zero esplicito e importo; guida F24 passo passo in finestra Bootstrap con esempi luglio/novembre, senza modifiche a formule fiscali, XML, Fatture o Timesheet.
- **Correzione lunghezza RiferimentoNormativo RF19 – V.13.20_step 07**: dal 2027 XML forfettario usa una dicitura di 65 caratteri (entro il limite FatturaPA di 100); precedenti documenti, Ordinario e calcoli invariati.
- **FatturaPA 2027 RF19 – V.13.20_step 06**: il Forfettario utilizza il richiamo normativo storico fino al 2026 e quello agli artt. 232-243 D.Lgs. 117/2026 (in particolare art. 234, c. 1, lett. a) per la non rivalsa IVA) dal 2027, in base alla data documento. Ordinario e logiche fiscali, rivalsa/scorporo, XML strutturale e dati persistiti invariati.
- **Scorporo rivalsa e netto elenco documenti – V.13.20_step 05**: uniformato lo scorporo INPS sulle righe manuali, importate e modificate; nell’elenco documenti viene mostrato il netto da incassare.
- **Riporto assistito acconti F24 – V.13.20_step 04**: nella pagina Fiscalità, quando l’anno selezionato contiene acconti F24 già registrati, FAC propone di copiarli esplicitamente nei campi “già versati” dell’anno, senza automatismi nascosti e senza rischio di doppio conteggio.
- **Riquadro Versamenti stimati FAC – V.13.20_step 03**: riepilogo operativo dei versamenti stimati LM + RR/PXX, usando il modello annuale `taxAdjustmentsByYear`; mostra saldi, acconti, fonte stima/F24 e scadenze tipiche.
- **Quadro RR/PXX e Help F24 – V.13.20_step 02**: la simulazione forfettaria distingue in modo più chiaro **Quadro LM** e **Quadro RR/PXX**, aggiunge una mappa didattica RR/PXX, un pulsante **Help compilazione F24** e la guida in-app per inserire correttamente saldi/acconti anno per anno. Nessuna modifica a fatture, XML, Timesheet o regime Ordinario.
- **Pulizia UI Esportazioni Documenti – V.13.10_step 34**: rimossi dalla pagina export i badge tecnici “Step” e i pulsanti “Anno filtro”; i periodi restano precompilati automaticamente e la logica XML/PDF degli step 31–32 resta invariata.
- **Sezione Esportazioni Documenti – V.13.10_step 33**: gli export massivi XML e PDF unico sono stati spostati da Documenti Emessi in una voce dedicata della sidebar, visibile solo in regime Forfettario; ID, handler e logica degli step 31–32 restano invariati.
- **PDF unico documenti emessi – V.13.10_step 32**: la stampa massiva PDF in fascicolo unico resta invariata ed è ora accessibile dalla sezione Esportazioni Documenti, limitata al regime Forfettario e basata sulla stampa browser/“Salva come PDF”.
- **Export massivo XML forfettario – V.13.10_step 31**: l’export XML per intervallo date resta invariato ed è ora accessibile dalla sezione Esportazioni Documenti, con download dei singoli file separati e riepilogo dei documenti scaricati o saltati.
- **Percentuali fiscali decimali – V.13.10_step 30**: i campi percentuali fiscali accettano valori decimali, in particolare INPS % forfettario (es. `26.07`), e i calcoli normalizzano anche la virgola italiana nei valori numerici.
- **Filigrana BOZZA in stampa fattura – V.13.10_step 29**: le fatture salvate con stato **Bozza** mostrano una filigrana “BOZZA” solo in stampa/anteprima stampa; i documenti finalizzati non vengono modificati.

V.13.20_step 08

- **Tema sidebar/menu – V.13.10_step 16**: il toggle Chiaro/Scuro ora cambia anche la sidebar di navigazione e la barra menu, non solo l'area contenuto principale; in Light Mode il menu usa sfondi e testi chiari, mentre in Dark Mode mantiene il look blu notte.
- **Timesheet Ticket e CSV – V.13.10_step 15**: aggiunto campo opzionale **Ticket** nelle righe Timesheet; l’export CSV include ora sia **Ticket** sia **Note** nei formati dettaglio e raggruppati.
- **Fix login/caricamento acquisti – V.13.10_step 14**: ripristinato il normalizzatore elenco acquisti usato dopo il login, evitando l'errore `getNormalizedPurchases is not defined` durante il caricamento dashboard/DB.
- **Recupero password Firebase – V.13.10_step 13**: aggiunta nella schermata di login la funzione **Password dimenticata?** per inviare il link di reset password tramite Firebase Auth, senza backend custom e senza modifiche ai dati applicativi.

- **Google Calendar in Home – V.13.10_step 12**: la Home può sostituire il calendario locale con un Google Calendar incorporato in vista 7 giorni, configurabile da Dati Azienda tramite URL embed o ID calendario. Se non configurato, resta il calendario locale precedente.

- **Dark Mode Allegato Timesheet XML – V.13.10_step 11**: migliorata la leggibilità del blocco “Allegato XML da Timesheet” nel form fattura in modalità scura, con sfondo, bordo, testi e stato disabilitato coerenti con il tema.

- **Allegato Timesheet XML – V.13.10_step 10**: aggiunta in fattura l'opzione per allegare all'XML un PDF con il dettaglio non aggregato dei worklog importati dal Timesheet, con note operative opzionali. L'allegato è descrittivo e non modifica i totali fiscali del documento.

- **Stati documento + audit store/read – V.13.10_step 04**: aggiunto `normalizeInvoiceStatusInfo()` per riallineare bozza/emessa/inviata/pagata tra lista fatture e scadenziario, ridotti altri fallback a `renderAll()` nei CRUD semplici e rimossa una lettura legacy diretta di `globalData` nell'import XML acquisti.

- **Versione ridisegnata – V.13.10_step 01**: completato il controllo checklist punto 6 sul flusso **Timesheet → Fattura**, con `normalizeTimesheetImportInfo()` che riallinea stato import, worklog IDs, gruppi importati e persistenza del collegamento worklog/fattura.
- **Acquisti/scadenziario hardening – V.13.10_step 04**: introdotto `normalizePurchaseInfo()` per riallineare alias legacy di acquisto (fornitore, numero, date, stato, righe, totali) e collegato ai punti più sensibili: salvataggio manuale acquisti, import XML acquisti, tabelle elenco, scadenziario e analisi.
- **Test simulatori fiscali – V.13.10_step 04**: aggiunte le suite browser-based `tests/forfettario-calc.spec.js` e `tests/ordinario-calc.spec.js`, con pagine dedicate e indice aggiornato per verificare aggregazioni annuali, contributi, imposta sostitutiva, IRPEF e acconti dei due motori fiscali.
- **Refactoring Fase 5 – Step 4 test unitari `InvoiceXMLMapper` (v12.51)**: aggiunta una suite browser-based per il mapper XML FatturaPA, con copertura dei frammenti più delicati: ordinario, forfettario, nota di credito, anagrafiche, pagamento, bollo, rivalsa e scorporo.
- **Refactoring Fase 5 – Step 3 test unitari `InvoiceXMLValidator` (v12.50)**: aggiunta una suite browser-based per i controlli di esportabilità XML, con copertura di dati obbligatori, identità fiscali, indirizzi, IBAN e casi delicati di nota di credito.
- **Refactoring Fase 5 – Step 2 test unitari `InvoiceCalculator` (v12.49)**: aggiunta una suite browser-based per il calcolo documento, con copertura di casi ordinario/forfettario, rivalsa INPS, ritenuta, scorporo e bollo.
- **Refactoring Fase 5 – Step 1 test unitari `TaxRegimePolicy` (v12.48)**: introdotta una prima suite di test browser-based per il layer `TaxRegimePolicy`, con harness leggero e copertura dei casi base di risoluzione regime, capability, visibilità UI e default fattura.
- **Refactoring Fase 4 – Step 4 store adoption controllata (v12.47)**: primi moduli semplici (Azienda, Clienti, Servizi, Fornitori) leggono ora in modo esplicito da `AppStore`, con renderer anagrafiche più allineati allo store e minore dipendenza diretta da `globalData`.
- **Refactoring Fase 4 – Step 3 riduzione `renderAll()` nei CRUD più usati (v12.46)**: `UiRefresh` copre ora anche combinazioni vendite/acquisti + scadenziario/analisi; azioni frequenti su fatture e acquisti evitano più spesso il refresh globale completo.
- **Refactoring Fatture – Fase 3 rifinitura prudente (v12.41)**: aggiunto `InvoiceFormUiService` per togliere altra logica di righe documento da `invoices-form-module.js`; il mapper/validator XML usano ora normalizzazione più robusta di anagrafica e indirizzi, con precheck più stretti su identificativi fiscali e dati sede.
- **Refactoring Fatture – Fase 3 hardening XML e submit (v12.40)**: aggiunti `InvoiceFormStateService` e `InvoiceSubmitService` per togliere altro peso a `invoices-form-module.js`, mentre `InvoiceXMLValidator` e `InvoiceXMLMapper` vengono irrigiditi sui casi delicati (nota di credito, anagrafica cliente PF/azienda, causale XML).
- **Refactoring Fatture – Fase 3 continuazione cauta (v12.38)**: aggiunti `InvoiceValidationService`, `InvoiceLineService` e `InvoiceXMLValidator`. Il form fattura delega validazione, controllo duplicati, costruzione righe e payload di salvataggio, mentre l’export XML guadagna una pre-validazione dedicata senza cambiare il mapper del tracciato.
- **UI Render Split – Fase 2A Rifinitura (v12.34)**: aggiunto `js/ui/ui-regime-helpers.js` per centralizzare helper UI del regime fiscale e del `companyInfo` corrente. `ui-render.js` usa ora step di orchestrazione più leggibili (`renderMasterDataArea`, `renderPurchasesArea`, `renderSalesArea`, `renderAnalysisArea`), mentre i moduli estratti della Fase 2A dipendono da helper condivisi invece di duplicare fallback e accessi diretti allo stato.

## Novità V.13.20_step 09 — Dashboard Cliente finale

- Nuovo filtro **Cliente finale** (Tutti / cliente / Senza cliente finale) combinabile con Anno e Periodo Annuale/Mensile.
- Quarto KPI **Ore da fatturare**, tabella di riepilogo ore CF per cliente finale e colonne fatturate/da fatturare nel dettaglio mensile/giornaliero.
- Cliente finale deriva da `projects.endCustomerId`; nessuna attribuzione implicita a `commesse.billToCustomerId`. Le ore CF derivano da `minutesFinal` (con fallback a `minutes`).
- Calcoli Dashboard solo in lettura, con test automatizzati; invariati XML, fatture, timesheet, Fiscalità, Firestore e altri moduli.

## Novità V.13.20_step 08 — Fiscalità annuale e Help F24

- Solo **Forfettario**: campi dichiarativi annuali con semantica **vuoto / zero esplicito / importo**; corregge la precedente interpretazione del vuoto LM35 come zero dichiarato. I dati storici non sono riscritti.
- Nuova finestra **Guida passo passo F24**, richiamabile direttamente da Fiscalità, con esempi di luglio e novembre; guida estesa in `DOCUMENTAZIONE/13_GUIDA_F24_PASSO_PASSO.md`.
- Parsing degli importi validato prima del salvataggio; nessuna modifica a formule, fatture, XML, Timesheet, Ordinario o modello Firestore.

## Novità principali (versione ridisegnata)
- **Refactoring Fatture – Fase 3 continuazione cauta (v12.38)**: introdotti `InvoiceValidationService`, `InvoiceLineService` e `InvoiceXMLValidator`. `InvoiceService` ora costruisce anche il payload persistito del documento, il form riduce validazione/duplicate-check/logica righe, e l’export XML verifica prima il contesto senza cambiare il mapper del tracciato.
- **Tax Regime Policy (v12.31)**: fase 4 del refactoring. Aggiunti helper UI centralizzati nella policy (`getUiVisibility`), rimossi altri fallback legacy dai moduli residui e spostata `ui-render.js` su approccio capability/UI-visibility-first.
- **Adozione estesa**: navigation usa `getCurrentCapabilities()`, il render iniziale usa capability-first anche per acquisti/fornitori/registri IVA, e i default prodotti/fatture riusano la policy invece di logiche duplicate.
- **Fatture (v12.25)**: In Nuova/Modifica fattura la colonna **Descrizione** delle righe è editabile (anche righe importate da Timesheet).
- **Gestione Dati (v12.23, storico)**: all'epoca Forfettario non gestiva acquisti. Dal V.13.20_step 12 sono disponibili gli acquisti gestionali, senza registri IVA.
- **Dark mode (v12.24)**: Migliorato il contrasto dei pulsanti *outline* (es. `btn-outline-secondary`, `btn-outline-dark`) e dei bottoni `btn-dark` quando il tema è scuro.
- **Prefisso import Timesheet (v12.22)**: (Solo Forfettario) in anagrafica cliente puoi impostare un prefisso per la descrizione delle righe create dall’import Timesheet in fattura (es. “Area di docenza”) oppure lasciarlo vuoto (nessun prefisso).
- **Bollo & Forfettario UI (v12.21)**: In forfettario la sezione menu “Fatture di Acquisto” è nascosta. Aggiunto flag cliente “Bollo a carico dello studio” per non addebitarlo in fattura (totale invariato) ma indicarlo comunque nell’XML; il flag viene salvato sul documento e ha priorità rispetto all’anagrafica.
- **Commesse UI (v12.20)**: Tabella commesse riallineata e colonna “Fatturo a” ottimizzata (più spazio, ellissi e tooltip su nomi lunghi).
- **Timesheet UX (v12.19)**: Formattazione orari "HH:mm" e miglioramento focus in modifica (scroll automatico).
- **Refactoring & Date (v12.18)**: Filtri timesheet e export ottimizzati (default "Oggi"), fix fuso orario date, statistiche dashboard corrette (gestione ore CF=0), nuova colonna totali in Progetti.
- **Fix Timesheet (v12.17)**: Risolti problemi di salvataggio modifiche e logica ore cliente finale (supporto valori 0 espliciti).
- **Documentazione Dinamica (v12.16)**: Implementazione del caricamento asincrono dei manuali direttamente dai file Markdown. Introdotto script di sincronizzazione per l'uso offline/locale e sistema di fallback intelligente.
- **Portale Documentazione (v12.15)**: Trasformazione del manuale in un sistema interattivo con indice cliccabile, navigazione tra documenti e pulsante "Torna all'indice". Esclusione intelligente del Changelog dall'indice manuale.
- **UI/UX Premium (v12.14)**: Introduzione della **Dark Mode rifinita** (contrasti migliorati, zero blocchi bianchi), **uniformità globale delle tabelle** (zebra-striping, testate e totali in grassetto) e **ristrutturazione sidebar** (Scadenziario spostato in Analisi).
- **Documentazione In-App (Bundled)**: Manuale utente e Changelog integrati direttamente nell'app per consultazione immediata offline/locale senza server.
- **Impostazioni → Uso dati (stima)**: stima dimensione dati su quota 1 GiB (Spark).
- **Impostazioni → Gestione Dati** (ex “Migrazione”): backup JSON completo, import merge, eliminazioni per anno, ripristino totale (reset+import), reset totale “classe”.
- **Acquisti**: import XML FatturaPA fornitore con creazione fornitore su conferma.
- **Export Timesheet CSV**: date `gg/mm/aaaa`, pulizia `\n`, ordine colonne stabile, filtri funzionanti.

---

## Struttura cartelle

- `index.html` – entrypoint UI
- `css/` – stili
- `docs/` – note di step storici (step-by-step)
- `DOCUMENTAZIONE/` – **documentazione aggiornata**
- `js/`
  - `core/`
    - `utils.js` (store in memoria `globalData`, helper numerici/date, inattività)
    - `form-helpers.js` (helper UI: natura/esenzione IVA, ecc.)
  - `services/`
    - `firebase-cloud.js` (load/save/delete su Firestore)
  - `ui/`
    - `ui-render.js` (orchestratore alto livello dei render principali)
    - `navigation-visibility.js`, `company-render.js`, `scadenziario-render.js`, `dashboard-render.js` (moduli estratti in Fase 2A)
  - `features/` (moduli per area funzionale, ognuno con `bind()` idempotente)
    - `auth/` – login/logout, `auth.onAuthStateChanged`
    - `navigation/` – sidebar + guard (regime obbligatorio)
    - `company/` – anagrafica azienda + show/hide campi per regime
    - `masterdata/` – clienti/servizi/fornitori
    - `invoices/` – form fattura + elenco + export XML + import ore timesheet
    - `purchases/` – acquisti (solo ordinario) + import XML (modulo separato)
    - `registri-iva/` – totali IVA mensili/trimestrali (solo ordinario)
    - `scadenziario/` – scadenze incassi/pagamenti/IVA (in forfettario solo incassi)
    - `tax/` – simulazioni: quadro LM (forfettario) + ordinario (RE/RN/RR)
    - `notes/`, `migration/` (uso dati + gestione dati)
  - `app/`
    - `invoice-xml-migration.js` (**orchestratore**, mantiene nome storico)
    - `app-bootstrap.js`

---

## Avvio applicazione

1. `app-bootstrap.js` → `initFirebase()` → `bindEventListeners()`
2. `invoice-xml-migration.js` registra i listener chiamando i `bind()` dei moduli.
3. Se l’utente è loggato: `loadAllDataFromCloud()` → `renderAll()`.

---

## Regime fiscale (gestionale) – comportamento UI

In **Azienda** il campo **Regime fiscale (gestionale)** è **obbligatorio**.

### Ordinario
- Menu: visibili **Registri IVA**, **Acquisti**, **Fornitori**, **Simulazione Redditi (Ordinario)**.
- Anagrafica azienda: visibili campi IVA (aliquota, periodicità).

### Forfettario
- Menu: nascosti **Registri IVA**, **Fornitori** e l’intera sezione **Acquisti**.
- IVA: in servizi e in fattura l’IVA è **forzata a 0**.
- Visualizzazione documento: riepilogo IVA nascosto (evita confusione).

---

## Nota tecnica
Ogni modulo feature usa un `bind()` **idempotente** (non registra più volte gli stessi listener).


---

## Step24
- Coerenza regime fiscale: introdotti helper unificati (getResolvedTaxRegime / isForfettario / isOrdinario / hasTaxRegime) e aggiornati i moduli UI/calcolo per usarli.

## Stato Refactoring
- **Fase 4 avviata**: presente un `AppStore` minimale compatibile con `globalData` e un layer `UiRefresh` per i primi refresh mirati.
- In questa fase il progetto usa ancora `renderAll()` come fallback sicuro, ma alcune operazioni CRUD semplici passano già da refresh selettivi.

## Test unitari

Per la Fase 5 è stata introdotta una suite browser-based nella cartella `tests/`, ora raccolta anche nella pagina indice `tests/index.html`.

- Apri `tests/tax-regime-policy.test.html`
- La pagina esegue automaticamente i test del layer `TaxRegimePolicy`
- La suite attuale copre risoluzione del regime, fallback RF, capability, visibilità UI e default fattura


- V.13.10_step 09: aggiunto nel dettaglio fattura un menu **XML** con azioni per generare l'XML, copiarlo negli appunti e aprire validatori esterni in una nuova tab.
