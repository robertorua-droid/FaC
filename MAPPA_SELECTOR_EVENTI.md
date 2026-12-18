# Mappa selector/eventi → modulo/file (V.13.20_step 11)

Questa mappa elenca **dove** vengono gestiti i principali eventi UI.

> Nota: molti handler sono *delegati* su `<tbody>` per gestire righe dinamiche.

---

## Auth (`js/features/auth/auth-module.js`)

| Selector | Evento | Azione |
|---|---|---|
| `#login-form` | `submit` | Login Firebase + UI feedback |
| `#logout-btn` | `click` | Logout + reset UI |

---

## Navigazione (`js/features/navigation/navigation-module.js`)

| Selector | Evento | Azione |
|---|---|---|
| `.sidebar .nav-link` | `click` | Switch pagina via `data-target` + guard regime |
| `#menu-esportazioni-documenti` | `click` | apre la sezione dedicata `#esportazioni-documenti` solo in regime Forfettario |
| `#sidebar-toggle-btn` | `click` | Toggle sidebar (collapsed/expanded) |
| `.nav-section-header` | `click` | Toggle espansione singola sezione + persistenza |
| `#btn-expand-all` | `click` | Espande tutte le sezioni del menu |
| `#btn-collapse-all` | `click` | Comprime tutte le sezioni del menu |
| `#invoice-year-filter` | `change` | `renderInvoicesTable()` |
| `#stats-year-filter` | `change` | `renderStatisticsPage()` |
| `#lm-year-select, #lm-only-paid, #lm-include-bollo` | `change` | `renderLMPage()` (solo forfettario) |
| `#lm-refresh-btn` | `click` | `renderLMPage()` |
| `#lm-save-tax-adjustments-btn` | `click` | salva `companyInfo.taxAdjustmentsByYear` per anno redditi e acconti anno successivo, poi ricalcola il prospetto LM/RR/PXX |
| `#lm-f24-help-toggle` | Bootstrap collapse | apre/chiude l’Help rapido F24 |
| `#lm-f24-step-guide-btn` | Bootstrap `data-bs-toggle="modal"` | apre la guida estesa `#fiscalF24GuideModal`, senza cambio sezione |
| `#fiscalF24GuideModal` | Bootstrap modal (statico in `index.html`) | mostra la procedura passo passo F24 luglio/novembre, chiusura con pulsante/ESC |

---

## Azienda (`js/features/company/company-module.js`)

| Selector | Evento | Azione |
|---|---|---|
| `#company-taxRegime` | `change` | show/hide `.forfettario-only` / `.ordinario-only` |
| `#company-name` | `input` | aggiorna `#company-name-sidebar` |
| `#company-info-form` | `submit` | salva `companyInfo` → `renderAll()` |

---

## Clienti (`js/features/masterdata/customers-module.js`)

| Selector | Evento | Azione |
|---|---|---|
| `#newCustomerBtn` | `click` | reset form + apre modal |
| `#saveCustomerBtn` | `click` | salva cliente → `renderAll()` |
| `#customer-bolloAcaricoEmittente` | `change` | (opzionale) flag "Bollo a carico studio" usato in fatture/XML |
| `#customer-timesheetPrefix` | `input` | (solo forfettario) prefisso descrizione import ore timesheet in fattura |
| `#customers-table-body` | `click` su `.btn-edit-customer` | modifica |
| `#customers-table-body` | `click` su `.btn-delete-customer` | elimina |

---

## Servizi (`js/features/masterdata/products-module.js`)

| Selector | Evento | Azione |
|---|---|---|
| `#newProductBtn` | `click` | reset form + default IVA (forfettario=0) |
| `#saveProductBtn` | `click` | salva servizio → `renderAll()` |
| `#product-iva` | `change` | toggle campo esenzione/natura |
| `#products-table-body` | `click` su `.btn-edit-product` | modifica |
| `#products-table-body` | `click` su `.btn-delete-product` | elimina |

---

## Fornitori (`js/features/masterdata/suppliers-module.js`) *(solo ordinario)*

| Selector | Evento | Azione |
|---|---|---|
| `#newSupplierBtn` | `click` | reset form + apre modal |
| `#saveSupplierBtn` | `click` | salva fornitore → `renderAll()` |
| `#suppliers-table-body` | `click` su `.btn-edit-supplier` | modifica |
| `#suppliers-table-body` | `click` su `.btn-delete-supplier` | elimina |

---

## Fatture – form (`js/features/invoices/invoices-form-module.js`)

| Selector | Evento | Azione |
|---|---|---|
| `#newInvoiceChoiceModal` | `show.bs.modal` | popola select copia fattura |
| `#btn-create-new-blank-invoice` | `click` | apre form vuoto |
| `#btn-copy-from-invoice` | `click` | carica dati da fattura scelta |
| `#add-product-to-invoice-btn` | `click` | aggiunge riga a `tempInvoiceLines` |
| `#invoice-lines-tbody` | `change` su `.line-qty,.line-price,.line-iva,.line-natura` | ricalcolo totali |
| `#invoice-lines-tbody` | `click` su `.del-line` | elimina riga |

### Fatture — editing inline descrizione riga
- `#invoice-lines-tbody .line-desc-cell` → attiva edit descrizione (textarea) — `js/features/invoices/invoices-form-module.js`
- `#invoice-lines-tbody textarea.line-desc-edit` → salva/annulla descrizione (blur / Ctrl+Invio / Esc) — `js/features/invoices/invoices-form-module.js`
| `#invoice-product-select` | `change` | compila descrizione/prezzo/IVA da servizio |
| `#invoice-modalitaPagamento` | `change` | show/hide banca + termini (solo bonifico) |
| `#invoice-bank-select` | `change` | salva `bankChoice` |
| `#invoice-date` | `change` | allinea `#invoice-dataRiferimento` + ricalcolo scadenza |
| `#invoice-dataRiferimento,#invoice-giorniTermini,#invoice-fineMese,#invoice-giornoFissoEnabled,#invoice-giornoFissoValue` | `change/keyup` | ricalcolo `#invoice-dataScadenza` |
| `#new-invoice-form` | `submit` | salva documento (TD01/TD04) → elenco |

---

## Fatture – elenco/view (`js/features/invoices/invoices-list-module.js`)

| Selector | Evento | Azione |
|---|---|---|
| `#invoices-table-body` | `click` su `.btn-edit-invoice` | modifica documento |
| `#invoices-table-body` | `click` su `.btn-delete-invoice` | elimina |
| `#invoices-table-body` | `click` su `.btn-mark-paid` | marca pagata |
| `#invoices-table-body` | `click` su `.btn-mark-sent` | marca inviata |
| `#invoices-table-body` | `click` su `.btn-view-invoice` | apre modale dettaglio |
| `#print-invoice-btn` | `click` | stampa |

## Export XML — sezione `#esportazioni-documenti` (`js/features/invoices/invoices-xml-module.js`)

| Selector | Evento | Azione |
|---|---|---|
| `#export-xml-btn` / `.btn-export-xml-row` | `click` | `generateInvoiceXML(invoiceId)` |
| `#bulk-xml-export-btn` | `click` | export massivo XML forfettario con download sequenziale dei file separati |
| `#bulk-xml-start-date,#bulk-xml-end-date,#bulk-xml-include-invoices,#bulk-xml-include-credit-notes` | `change/input` | pulisce il riepilogo export massivo |

## PDF unico documenti emessi — sezione `#esportazioni-documenti` (`js/features/invoices/invoices-pdf-module.js`)

| Selector | Evento | Azione |
|---|---|---|
| `#bulk-pdf-print-btn` | `click` | prepara il fascicolo unico e apre la stampa browser per “Salva come PDF” |
| `#bulk-pdf-start-date,#bulk-pdf-end-date,#bulk-pdf-include-invoices,#bulk-pdf-include-credit-notes` | `change/input` | pulisce il riepilogo stampa massiva |

---

## Acquisti (`js/features/purchases/purchases-module.js`) *(solo ordinario)*

| Selector | Evento | Azione |
|---|---|---|
| `#purchase-year-filter` | `change` | render elenco acquisti |
| `#purchases-table-body` | `click` su `.btn-edit-purchase` | modifica |
| `#purchases-table-body` | `click` su `.btn-delete-purchase` | elimina |
| `#purchases-table-body` | `click` su `.btn-toggle-paid` | pagata/da pagare |

---

## Scadenziario (`js/features/scadenziario/scadenziario-module.js`)

| Selector | Evento | Azione |
|---|---|---|
| `#scad-from,#scad-to,#scad-show-incassi,#scad-show-pagamenti,#scad-show-iva,#scad-show-iva-crediti,#scad-show-chiuse` | `change` | refresh lista scadenze |
| `.btn-toggle-done` (in tabella) | `click` | spunta/riapre (tooltip azione) |

---

## Registri IVA (`js/features/registri-iva/registri-iva-module.js`) *(solo ordinario)*

| Selector | Evento | Azione |
|---|---|---|
| `#iva-year-select` | `change` | render totali IVA |
| `#iva-group-select` | `change` | mensile/trimestrale |

---

## Simulazione Redditi Ordinario (`js/features/tax/ordinario-sim-module.js`) *(solo ordinario)*

| Selector | Evento | Azione |
|---|---|---|
| `#ord-year-select,#ord-only-paid,#ord-include-bollo,#ord-inps-aliquota` | `change` | ricalcolo simulazione |
| `#ord-refresh-btn` | `click` | ricalcolo simulazione |

---

## Dashboard (`js/features/dashboard/dashboard-module.js`)

| Selector | Evento | Azione |
|---|---|---|
| `#dash-mode` | `change` | Toggle visibilità mese + rinfresco dashboard |
| `#dash-year, #dash-month` | `change` | Rinfresco dashboard |
| `#dash-refresh-btn` | `click` | Rinfresco dashboard manuale |

---

## Commesse (`js/features/commesse/commesse-module.js`)

| Selector | Evento | Azione |
|---|---|---|
| `#btn-new-commessa` | `click` | Reset form + apre modal |
| `#commessa-save-btn` | `click` | Salva commessa (Firestore) → render |
| `#commessa-table-body` | `click` su `.btn-edit-commessa` | Carica dati in modal |
| `#commessa-table-body` | `click` su `.btn-delete-commessa` | Elimina commessa (se non ha legami) |

---

## Progetti (`js/features/commesse/projects-module.js`)

| Selector | Evento | Azione |
|---|---|---|
| `#project-default-product` | `change` | Eredita tariffa e tipo (Lavoro/Costo) dal servizio |
| `#project-isLavoro, #project-isCosto` | `change` | Gestione flag mutuamente esclusivi |
| `#projects-commessa-filter` | `change` | Filtra elenco progetti |
| `#btn-new-project` | `click` | Apre nuovo progetto e propone Cliente finale da “Fatturo a” della commessa preselezionata |
| `#project-commessa` | `change` | Propone Cliente finale dalla nuova commessa solo se vuoto/precedente default; non sovrascrive scelte manuali diverse |
| `#project-endCustomer` | `change` (combo standard) | Scelta manuale libera; mantenuta nei successivi cambi commessa se differente dal vecchio “Fatturo a” |
| `#project-save-btn` | `click` | Salva il Progetto e il Cliente finale confermato dall'utente |
| `#projects-table-body` | `click` su `.btn-edit-project` | Carica dati in modal |
| `#projects-table-body` | `click` su `.btn-delete-project` | Elimina progetto (se non ha worklog) |

---

## Timesheet (`js/features/commesse/timesheet-module.js`)

| Selector | Evento | Azione |
|---|---|---|
| `#ts-save-btn` | `click` | Salva worklog (Minutes e FinalMinutes) |
| `#ts-commessa` | `change` | Popola select progetti collegati |
| `#ts-project` | `change` | Aggiorna label Cliente Finale |
| `#ts-hours, #ts-minutes` | `input` | Sync automatico ore Cliente Finale |
| `#ts-hours-final, #ts-minutes-final` | `input` | Interrompe sync automatico ore CF |
| `#ts-filter-from, #ts-filter-to, etc.` | `change` | Filtra elenco worklog |
| `#ts-select-all-invoiced` | `change` | Selezione massiva worklog fatturati |
| `#ts-unlock-selected-btn` | `click` | Sblocca worklog (reset `invoiceId`) |
| `#timesheet-table-body` | `click` su `.btn-edit-worklog` | Carica nel form e scrolla in alto |
| `#timesheet-table-body` | `click` su `.btn-delete-worklog` | Elimina worklog (con warning se fatturato) |

---

## Export Timesheet (`js/features/commesse/timesheet-export.js`)

| Selector | Evento | Azione |
|---|---|---|
| `#ts-export-csv-btn` | `click` | Genera CSV (Dettaglio / Gruppi / Pivot) |
| `#ts-export-group-select` | `change` | Cambia modalità raggruppamento (Dettaglio, Giorno, etc.) |

---

## Migrazione/backup (`js/features/migration/migration-module.js`)

| Selector | Evento | Azione |
|---|---|---|
| `#backup-btn` | `click` | export JSON |
| `#restore-btn` | `click` | import JSON |
| `#delete-documents-form` | `submit` | elimina documenti per anno |
| `#delete-purchases-form` | `submit` | elimina acquisti per anno (se presente) |


### Note UI V.13.20_step 04
- Il riquadro **Versamenti stimati FAC** dello step 03 resta renderizzato da `renderLMPage()` usando i dati già calcolati dal motore forfettario.
- Lo step 04 aggiunge il riporto assistito degli acconti F24 con due selector interattivi prudenti:

| Selector | Evento | Azione |
|---|---|---|
| `#lm-use-acconti-imposta-carryover` | `click` | Copia 1790+1791 nel campo `#lm-dich-acconti-imposta` senza salvare automaticamente |
| `#lm-use-inps-carryover` | `click` | Copia le rate PXX nel campo `#lm-dich-inps-versati-anno` senza salvare automaticamente |


## V.13.20_step 06 — Nota XML RF19
- Nessun selettore, handler o evento UI aggiunto o modificato.
- In `InvoiceXMLMapper` il testo automatico `RiferimentoNormativo` per **solo Forfettario RF19** dipende dalla data documento; XML Ordinario invariato.


## V.13.20_step 07 — Correzione lunghezza XML RF19
- Non sono stati aggiunti o modificati selector, handler o eventi UI.
- Modificato esclusivamente il testo `RiferimentoNormativo` RF19 dal 2027; XML Ordinario e logica di navigazione invariati.


## Dashboard — V.13.20_step 09

| Selector | Evento | Azione |
|---|---|---|
| `#dash-end-customer` | `change` | Seleziona cliente finale / Tutti / Senza cliente finale e ricalcola KPI e tabelle |
| `#dash-mode` | `change` | Ricalcola vista Annuale/Mensile, mantiene il Cliente finale |
| `#dash-year, #dash-month` | `change` | Ricalcola periodo conservando il filtro Cliente finale |
| `#dash-refresh-btn` | `click` | Aggiorna tutte le aggregazioni read-only |

Modulo handler: `js/features/dashboard/dashboard-module.js`. Renderer: `js/ui/dashboard-render.js`. Aggregazioni: `js/features/dashboard/dashboard-metrics.js`. Nessun evento di scrittura.

## V.13.20_step 11 — Registro F24 guidato
- Sidebar `data-target="registro-f24"` → navigation-module.js → `F24RegisterUI.render()`.
- `F24Register` legge `companyInfo.f24Register` ed elabora record pagati per anno e tipo; UI salva su settings/companyInfo.
- Riconciliazione esplicita aggiorna i campi riconosciuti in `taxAdjustmentsByYear` per **sostituzione**, mai somma. `tax-render.js` protegge i soli slot gestiti.
- Il registro non legge né modifica acquisti, Fatture/XML, Timesheet, Ordinario o altri archivi.


## V.13.20_step 12 — Eventi Forfettario

- `#purchase-installments-enabled`: mostra/nasconde editor rate.
- `#purchase-installment-add`, `#purchase-installments-tbody`: aggiunta, modifica importi/date, marcatura Pagata, cancellazione singola riga.
- `#savePurchaseBtn` (solo RF19 con rate): verifica importi, scadenze e differenze; salva `purchases[].installments`, non più fatture.
- `.btn-scad-toggle-installment`: cambia lo stato della sola rata in Scadenziario. Ordinario conserva `.btn-scad-toggle-purchase-status`.
- `#purchase-xml-confirm-apply` (RF19): importa un XML italiano singolo nel modulo. `#purchase-xml-confirm-save` resta disponibile solo all'Ordinario.

## V.13.20_step 13 — Evidenziazione modelli F24

| Selector | Evento | Azione |
|---|---|---|
| `.f24-preset` (`data-season="jul"`/`nov`) | `click` esistente | Precompila lo stesso modello dello step 12 e aggiorna la sola evidenza visiva (`is-selected`, `aria-pressed`) |
| `.f24-edit` | `click` esistente | Nella modifica evidenzia la stagione già associata al record, senza alterarne i dati |


## V.13.20_step 14 — Elenco Documenti per data
- Nessun nuovo selector o handler: `#invoice-year-filter`, `#invoice-customer-filter`, `#invoice-status-filter` e `#invoice-search-filter` continuano a richiamare `renderInvoicesTable()`.
- `#invoices-table-body` cambia solo ordine delle righe (data decrescente, numero a pari data) e posizione delle celle Data/Numero. Azioni legate a `data-id` e posizione Stato invariata.
