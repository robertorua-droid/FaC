# Registro F24 guidato — V.13.20_step 11

> Funzionalità **solo Forfettario**. È una registrazione gestionale di modelli F24 e relativi pagamenti, **non** un invio all'Agenzia delle Entrate, non una quietanza, non una verifica automatica dei debiti fiscali. Non sostituisce commercialista o documenti ufficiali.

## 1. Perché esiste

Non è più necessario interpretare ogni volta il riquadro di compilazione manuale del Quadro LM/RR per gli acconti e i saldi contenuti negli F24. Il nuovo percorso è **Fiscalità → Registro F24**, distinto dalla **Simulazione (LM)**.

L'utente trascrive il modello ricevuto indicando la scadenza effettiva del documento, le singole righe, il codice tributo/causale, l'anno di riferimento, l'eventuale periodo INPS `MM/AAAA`, il tipo di versamento e l'importo **a debito**. Poi seleziona **Pagato** solo per un F24 realmente saldato. Si possono inserire anche modelli futuri scegliendo **Da pagare**.

## 2. Operazione estiva — esempio reale 2026

1. Aprire `Fiscalità → Registro F24` e cliccare **Modello estivo**; nel campo *Anno F24* scegliere **2026**.
2. Nella *Scadenza F24* scrivere la data riportata sul modello, in questo caso `20/07/2026`. Il modello guida **non presume** che la scadenza si ripeta l'anno dopo.
3. Compilare le righe:

| Codice | Tipologia | Anno di riferimento | Importo a debito |
|---|---|---:|---:|
| `1790` | Primo acconto imposta | 2026 | 229,00 € |
| `PXX` | Primo acconto INPS | 2026 | 1.513,52 € |
| `PXX` | Saldo INPS | 2025 | 516,00 € |

4. Se il modello non contiene una delle righe proposte, rimuoverla con **×**. **Totale F24 estivo: 2.258,52 €** nell’esempio. Per PXX si possono copiare i periodi `01/2026–12/2026` e `01/2025–12/2025` nei rispettivi campi.
5. Impostare **Pagato** solo se il versamento è stato effettivamente effettuato; la *Data effettiva pagamento* è facoltativa se il giorno esatto non è noto.
6. Premere **Registra F24**.

## 3. Operazione di novembre — esempio reale 2026

1. Cliccare **Modello novembre** e scegliere anno **2026**.
2. Inserire la scadenza riportata sull'F24: `30/11/2026`.
3. Compilare le righe:

| Codice | Tipologia | Anno di riferimento | Importo a debito |
|---|---|---:|---:|
| `1791` | Secondo acconto imposta | 2026 | 229,00 € |
| `PXX` | Secondo acconto INPS | 2026 | 1.513,52 € |

4. **Totale F24 novembre: 1.742,52 €**. Impostare *Pagato* soltanto se eseguito, poi **Registra F24**.

## 4. Allineamento iniziale — estremamente importante

I valori degli F24 2026 erano già inseriti nella Fiscalità dello step 10. **Registrare gli F24 NON li somma ai vecchi campi**: il Registro rimane inizialmente *non collegato*.

Una volta registrati **tutti** i modelli pagati di interesse, cliccare **Confronta e attiva il collegamento**. FAC mostra in anteprima `valore attuale → valore del Registro` per anno/campo. Se un importo non coincide, controllare che non manchino modelli, rate o pagamenti. Solo dopo una **conferma esplicita** il Registro diventa fonte dei valori gestiti; questi **sostituiscono**, e non si sommano a, gli importi manuali.

Per i due F24 dell'esempio, la registrazione completa produce:

| Destinazione simulazione | Importo |
|---|---:|
| Anno 2026, `1790 + 1791`, acconti imposta già versati | **458,00 €** |
| Anno 2026, `PXX` primo + secondo acconto già versati | **3.027,04 €** |
| Anno 2025, saldo F24 INPS | **516,00 €** |
| Totale F24 pagati nel 2026 | **4.001,04 €** |

Per la simulazione, il Registro aggiorna anche i quattro campi di dettaglio dei singoli acconti nel 2026. **Non somma 516 € ai 3.027,04 €** del quadro RR 2026, perché il saldo è riferito al 2025.

Dopo il collegamento, ogni modifica, inserimento o cancellazione di un F24 ricalcola automaticamente i campi gestiti. La vecchia maschera dei dati annuali mostra quei campi come protetti. Per correggerli, tornare al Registro F24.

## 5. Che cosa NON viene scritto automaticamente

- **LM35**: il totale delle causali INPS pagate nel 2026 può essere mostrato a fini di controllo, ma il valore fiscalmente deducibile deve essere verificato con il commercialista; non viene salvato automaticamente come LM35.
- **Crediti e compensazioni F24**: questa prima versione registra gli importi **a debito**; se il modello presenta crediti, compensazioni, ravvedimenti, rateazioni particolari o altri codici, non interpretare il saldo netto come somma semplice delle righe. Utilizzare `Altro` come tracciamento informativo e consultare il commercialista.
- **Scadenziario generale e acquisti**: le scadenze F24 sono consultabili nel Registro, ma non creano automaticamente documenti di acquisto, bonifici o scadenze IVA. L'integrazione col flusso di cassa generale potrà essere valutata in uno step separato.

## 6. Modifica, cancellazione e sicurezza dei dati

- **Modifica** riapre un F24 già salvato; **Elimina** chiede conferma.
- Se il collegamento è attivo, cambiare *Pagato → Da pagare* o eliminare una rata può ridurre i versamenti che la Fiscalità considera già effettuati: controllare i riepiloghi prima di procedere.
- Il sistema prova a impedire due registrazioni identiche per data e contenuto. Non garantisce il riconoscimento automatico di due F24 equivalenti ma compilati con descrizioni diverse.
- Prima del primo utilizzo esportare il **backup JSON** da *Gestione Dati*; i dati rimangono nel documento Firestore già esistente `settings/companyInfo`, proprietà `f24Register`. Nessuna migrazione automatica dei vecchi versamenti.

## 7. Regole di compilazione

Il codice `1790` indica prima rata, `1791` seconda/unica, `1792` saldo imposta sostitutiva. **PXX non identifica da solo la rata**: selezionare la classificazione corretta secondo l'F24 e il prospetto del commercialista. Non inventare scadenze, periodi o importi. I codici diversi possono essere registrati in `Altro`, senza effetti automatici sulla Fiscalità.

## 8. Leggibilità dei modelli — step 13

In **Fiscalità → Registro F24** scegli **Modello estivo** (prima rata e saldo) oppure **Modello novembre** (seconda rata). I due pulsanti mostrano un sottotitolo descrittivo e quello selezionato è evidenziato. La selezione **precompila soltanto le righe**: verifica sempre anno di riferimento, importi e scadenza leggendo l'F24 del commercialista. Nel tema scuro i testi hanno contrasto dedicato. Le operazioni di salvataggio e riconciliazione non cambiano.
