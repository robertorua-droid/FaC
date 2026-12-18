# 9. FAQ e Troubleshooting

## Login / dati non si vedono
- Verifica di essere loggato.
- Se i menu “spariscono” o alcune sezioni non funzionano, entra in **Impostazioni → Azienda** e controlla di aver salvato il **Regime fiscale (gestionale)**.
- Se hai appena importato un backup, rientra in Home oppure ricarica la pagina per aggiornare tutti i render.

## In Forfettario non vedo Acquisti/Fornitori (fino allo step 11)
È normale: in regime forfettario la sezione **Acquisti** e **Fornitori** è disabilitata (scopo didattico: niente IVA a credito).

## Import XML acquisto: “XML non valido”
- Il file deve essere un XML **FatturaPA** con `FatturaElettronicaHeader` e `FatturaElettronicaBody`.
- Alcuni file “stampati” o esportati da gestionali possono non essere FatturaPA completi.

## Import XML acquisto: fornitore non trovato
Non è bloccante.
- Se il fornitore non è presente, l’app chiede conferma e può **crearlo automaticamente**.
- Se annulli, l’import viene interrotto per evitare di salvare un acquisto “orfano”.

## Export Timesheet: le combo filtro non si aprono
Se succede (in genere dopo modifiche o cache vecchie):
- ricarica la pagina
- verifica di essere nella pagina **Timesheet** e di usare il dropdown **Esporta** nella card dei filtri

Nella versione stabile le combo **Fatturo a / Commessa / Progetto** sono popolate all’apertura della pagina Export.

## Gestione Dati: import “non cancella”
È corretto: **Importa Backup JSON** è un import *non distruttivo* (merge).
Se vuoi un ripristino “pulito” usa:
- **Ripristino totale (Reset + Import)**

## Reset totale: è davvero totale?
Sì. Cancella tutte le collezioni principali e **tutti i documenti sotto `settings/*`** (incluse eventuali impostazioni future).

## Ho cancellato per errore
Non c’è “undo”.
- Se hai un backup, usa **Ripristino totale (Reset + Import)**.
- Se non hai un backup, i dati non sono recuperabili dall’app.

## Suggerimento per laboratori
Per evitare problemi, salva sempre:
1) un backup “standard” per l’esercitazione
2) un backup “fine esercizio” per confronto/valutazione


## Posso inserire aliquote fiscali decimali come 26.07?
Sì. I campi percentuali fiscali supportano valori decimali. Per massima compatibilità puoi digitare il punto (`26.07`); la normalizzazione dei calcoli interpreta anche la virgola italiana (`26,07`).



## Cliente finale nel Progetto: perché cambia oppure resta vuoto?
Dalla **V.13.20_step 10**, scegliendo una Commessa in **Nuovo Progetto** viene proposto come Cliente finale il suo cliente “Fatturo a”. La proposta può essere modificata liberamente. Se il Cliente finale è diverso dal vecchio “Fatturo a”, non viene sostituito automaticamente quando cambi Commessa.

Per sicurezza, **Modifica Progetto** non corregge da solo i valori dei progetti esistenti, neppure se il Cliente finale è vuoto: devi modificare tu il dato, oppure cambiare la commessa nella modale per avere una nuova proposta. Il salvataggio avviene soltanto col pulsante **Salva**.


### Registro F24: perché gli acconti non aggiornano ancora Fiscalità?
Il Registro è inizialmente **non collegato** per non duplicare i dati manuali salvati prima dello step 11. Registra tutti i modelli pagati e usa **Confronta e attiva il collegamento**. Se i totali differiscono dai dati precedenti, verifica che non manchino rate o che un modello non sia segnato erroneamente *Da pagare*.

### Registro F24: posso mettere 3.543,04 € direttamente in LM35?
**No, non automaticamente.** I versamenti PXX pagati nel corso dell'anno non dimostrano da soli l'importo LM35 fiscalmente deducibile: richiedi il valore verificato dal commercialista.

## Step 12: una fattura non appare come Pagata anche dopo la prima rata

È normale: nel Forfettario una fattura rateale è *Parzialmente pagata* finché non vengono saldate tutte le rate. Nello Scadenziario usa la spunta della **singola rata**, non della fattura intera.

## Step 12: totale fattura differente di 0,01 € dal piano

Per es. AICA: documento XML 289,99 € e piano 290,00 €. FAC non altera nessuno dei due: segnala e chiede conferma esplicita. Differenze maggiori di 0,01 € vengono bloccate.

## Step 12: l'XML del Forfettario non offre “Importa e salva”

È voluto: usa **Applica al modulo** e poi **Salva Acquisto**, così puoi controllare le rate e i duplicati prima di scrivere su Cloud.

### Registro F24: cosa cambia con i nuovi pulsanti estivo e novembre?

Solo la leggibilità: modello selezionato evidenziato, descrizioni delle rate e contrasto adattato al tema. Nessun dato F24 esistente viene modificato dall'aggiornamento. Per modificare importi o stato di pagamento usa **Modifica** e poi salva normalmente.

### Perché una fattura con prefisso diverso non è più in cima all'elenco?

Dallo **step 14**, l'**Elenco Documenti** è ordinato per **data del documento**, dalla più recente alla più vecchia. Il numero (anche con prefissi diversi) viene usato come secondo criterio soltanto a parità di data. I documenti senza data valida sono in fondo. Questa regola è la stessa per Ordinario e Forfettario e non cambia i dati memorizzati.
