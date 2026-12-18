# 1. Panoramica del progetto

## Obiettivo didattico
L'applicazione simula la gestione di un professionista con due **regimi gestionali**:

- **Ordinario**: gestione IVA, acquisti/fornitori, registri IVA, simulazione ordinario.
- **Forfettario**: semplificazione (IVA assente/forzata a 0), simulazione quadro LM.

L'app è pensata per esercitazioni: anagrafiche, documenti, scadenze, commesse/progetti, timesheet, backup e ripristini.

## Stack tecnico
- Front-end: **HTML + Bootstrap + jQuery** (single page app).
- Backend: **Firebase**
  - **Authentication** (login)
  - **Cloud Firestore** (dati utente)

> Non usa un backend custom: tutti i dati sono salvati su Firestore sotto l’utente autenticato.

## Dati e struttura Firestore
Dati per utente:

- Path base: `users/{uid}/...`
- Impostazioni: `users/{uid}/settings/*` (es. `settings/companyInfo`)
- Collezioni principali:
  - `products` (servizi)
  - `customers` (clienti)
  - `suppliers` (fornitori)
  - `invoices` (fatture + note di credito)
  - `purchases` (acquisti)
  - `notes` (block-notes)
  - `commesse` (collegate a un cliente "Fatturo a"; possono avere **Ore previste** come budget gestionale opzionale)
  - `projects` (collegate a una commessa; contengono **codice progetto** e **cliente finale**)
  - `worklogs` (timesheet giornaliero; collegabili a una fattura tramite `invoiceId`)

## Pagine principali (menu)
- **Home**: dashboard, block-notes e calendario. Il calendario locale può essere sostituito da un Google Calendar incorporato in vista 7 giorni configurando l’URL embed/ID in **Dati Azienda**.
- **Statistiche**: riepiloghi annuali
- **Registri IVA** *(solo Ordinario)*
- **Simulazioni fiscali**: Ordinario / LM
- **Anagrafiche**: Clienti, Fornitori *(Ordinario e Forfettario gestionale)*, Servizi
- **Documenti**: Nuova Fattura, Nuova Nota Credito, Elenco Documenti
- Le fatture in stato **Bozza** possono essere stampate con filigrana “BOZZA”, utile per distinguere copie non definitive.
- **Acquisti**: Nuovo Acquisto, Elenco Acquisti (nel Forfettario solo gestione finanziaria di fatture italiane e rate, niente IVA a credito)
- **Scadenziario**: incassi, pagamenti, scadenze IVA
- **Commesse / Progetti / Timesheet** con export CSV/JSON integrato nella pagina Timesheet
- **Impostazioni**: Azienda, Uso dati (stima), Gestione Dati

## Regime gestionale: effetto sulle funzionalità
Il regime viene scelto in **Impostazioni → Azienda**.

### Ordinario
- Abilita: Fornitori, Acquisti, Registri IVA, simulazione ordinario.
- L’IVA è gestita in righe documenti, riepiloghi e registri.

### Forfettario
- Nasconde/Disabilita: Fornitori e Acquisti, Registri IVA.
- L’IVA viene forzata a 0 nei flussi per evitare errori.
- Abilita: simulazione quadro LM.

## Concetti chiave per l’uso didattico
- **Timesheet**: è salvato come `worklogs` (giorno/commessa/progetto/minuti) e viene esportato in CSV/JSON dalla pagina Timesheet.
- **Import ore in fattura**: dal timesheet puoi generare righe fattura. Il sistema gestisce un **binding sicuro**: i worklog vengono marcati come "fatturati" solo al salvataggio definitivo della fattura, garantendo coerenza in caso di annullamento o modifiche del form.
- **Gestione Dati**: backup, import, cancellazioni per anno, reset totale per “passaggio classe”.
- **Uso dati (stima)**: utile per parlare di quote/limiti (stima su 1 GiB Spark).

### Nota fiscale UI
I campi percentuali fiscali dell’anagrafica azienda supportano valori decimali, utili per aliquote contributive come `26.07`. La normalizzazione numerica accetta anche la virgola italiana nei calcoli.


### Registro F24 guidato (Forfettario, step 11)
- Il menu Fiscalità comprende **Registro F24**, distinto dalla Simulazione (LM). Il Registro conserva F24 pagati/da pagare e opzionalmente allinea i campi annuali dopo riconciliazione esplicita.
- Campo dati opzionale nel documento `settings/companyInfo`: `f24Register`. Non è un sistema di pagamenti bancari né una dichiarazione fiscale.
