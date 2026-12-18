# Dashboard — V.13.20_step 09 (Annuale / Mensile / Cliente finale)

La **Dashboard** riepiloga i worklog per periodo, commessa e **cliente finale**. Non modifica fatture, ore registrate o dati Firestore.

## Filtri

1. Apri **Dashboard** dal menu.
2. Scegli **Periodo**: Annuale (dettaglio per mese) o Mensile (dettaglio per giorno).
3. Seleziona **Anno** e, se necessario, **Mese**.
4. In **Cliente finale**, scegli **Tutti i clienti finali**, il cliente desiderato oppure **Senza cliente finale**.
5. I valori sono ricalcolati al cambio del filtro; **Aggiorna** forza un nuovo calcolo.

La lista include i clienti finali effettivamente assegnati ai **Progetti**. La scelta non dipende dal cliente di fatturazione della commessa.

## Che cosa significano i KPI

- **Ore timesheet totali**: tutte le ore dei worklog nel periodo.
- **Ore fatturabili**: worklog con `billable !== false`.
- **Ore già fatturate**: worklog con `invoiceId` valorizzato (collegamento a una fattura, indipendentemente dallo stato incasso).
- **Ore da fatturare**: worklog **fatturabili e privi di `invoiceId`**; non è una stima derivata da documenti o importi monetari.
- **Ore commessa**: `minutes` / 60.
- **Ore CF (Cliente finale)**: `minutesFinal` / 60; se non compilato usa `minutes`. Lo zero esplicito di `minutesFinal` resta zero.

Con **Tutti i clienti finali** i KPI principali continuano a mostrare le **ore commessa**, con il confronto delle ore CF sotto al valore.
Con un **cliente specifico** o **Senza cliente finale**, i KPI principali mostrano le **ore CF** del gruppo selezionato, con il confronto delle ore commessa sotto al valore.

Le ore già fatturate possono includere un worklog non fatturabile con `invoiceId`, perciò «da fatturare» è calcolato direttamente, anziché sottrarre indiscriminatamente «già fatturate» dalle «fatturabili».

## Riepilogo ore per Cliente finale

La nuova tabella comprende per ciascun cliente:

| Colonna | Significato |
|---|---|
| Cliente finale | Nome dell'anagrafica assegnata al progetto |
| Ore totali CF | Tutti i minuti CF dei worklog |
| Fatturabili CF | Solo worklog fatturabili |
| Fatturate CF | Worklog con `invoiceId` |
| Da fatturare CF | Worklog fatturabili senza `invoiceId` |
| Worklog | Numero registrazioni |

Il **Totale filtro** corrisponde al filtro Cliente finale selezionato. Il dettaglio mensile/giornaliero, i Top Progetti e i Top Commesse rispettano lo stesso filtro.

## Caso particolare: «Senza cliente finale»

Il campo **Cliente finale** è in **Progetti → Modifica Progetto** (proprietà `endCustomerId`). Un worklog senza progetto, con progetto senza cliente finale oppure con un riferimento a un cliente eliminato viene conteggiato nel gruppo **Senza cliente finale**. La Dashboard mostra un avviso con il numero di worklog non assegnati.

**Non si attribuisce automaticamente il worklog al cliente «Fatturo a» della commessa**: i due clienti possono essere differenti. Per rendere utile il filtro, completa prima il Cliente finale dei progetti pertinenti; non serve modificare i worklog esistenti.

## Dettaglio periodo e Top

- **Annuale**: per mese, ore totali, fatturabili, già fatturate, da fatturare e percentuale fatturabile.
- **Mensile**: stesse colonne, per giorno.
- **Top Progetti / Top Commesse**: mostrano al massimo 10 righe nel periodo e cliente selezionati.
- Le ore appartengono al **periodo del worklog**, non alla data della fattura collegata.

## Limiti e prudenza

Questo riepilogo è gestionale: «fatturato» significa **worklog collegato a fattura**, non controllo contabile dello SdI, né incasso, né confronto delle righe XML. Non sono alterati i collegamenti worklog/fatture e non vengono scritti dati su Firestore.
