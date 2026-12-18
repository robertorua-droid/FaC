# 13. Guida passo passo: gli F24 estivi e di novembre in Fiscalità

Questa guida è per **FAC V.13.20_step 08**, regime **Forfettario**. È la versione testuale della finestra **Guida passo passo F24** accessibile direttamente da Fiscalità.

> Si tratta di una simulazione gestionale. Un modello F24 da pagare non è una quietanza; per i versamenti effettivi controlla l'esito del pagamento. Le dichiarazioni e i calcoli ufficiali restano quelli del commercialista.

## A. Tre regole da ricordare

1. Quando ricevi la dichiarazione nel 2026 per i redditi 2025, **seleziona 2025** in Fiscalità. I saldi riguardano il 2025, gli acconti l'anno successivo 2026.
2. Guarda **codice tributo e anno** nella sezione Erario, oppure **causale PXX e periodo** nella sezione INPS. Non usare il totale F24 come importo di un singolo campo.
3. A novembre **aggiungi la seconda rata**, senza sovrascrivere quella di luglio. Premi sempre **Salva e ricalcola** e controlla i valori.

## B. Dove si trova la maschera

1. Apri **Fiscalità → Simulazione Fiscale (Quadro LM + Quadro RR/PXX)**.
2. In alto seleziona **Anno redditi 2025** (non «Tutti»).
3. Vai in **Dati dichiarativi annuali** e usa i campi LM/RR e **Acconti anno successivo 2026**.
4. Puoi aprire **Help rapido F24** o **Guida passo passo F24** senza cambiare pagina.

## C. Tabella codice → campo

| Dato sul modello F24 | Che cosa indica | Campo FAC se visualizzi redditi 2025 |
|---|---|---|
| **1790 / anno 2026** | Primo acconto imposta sostitutiva 2026 | Acconti anno successivo → 1790 1ª rata |
| **1791 / anno 2026** | Secondo acconto (o unica rata) imposta 2026 | Acconti anno successivo → 1791 2ª rata |
| **1792 / anno 2025** | Saldo imposta sostitutiva 2025, se presente | LM → Saldo F24 imposta 1792 |
| **PXX / periodo 01/2025–12/2025** | Saldo/conguaglio INPS per 2025 | RR → Saldo F24 PXX anno redditi |
| **PXX / periodo 01/2026–12/2026** | Acconto INPS 2026 | Acconti anno successivo → PXX 1ª o 2ª rata secondo la scadenza |

## D. Esempio guidato: estate 2026

Dall'F24 con **scadenza 20/07/2026**, totale **€ 2.258,52**:

1. Anno redditi FAC: **2025**.
2. Campo **Saldo F24 PXX anno redditi**: `516,00` (periodo PXX 2025).
3. Campo **1790 acconto imposta 1ª rata 2026**: `229,00`.
4. Campo **PXX acconto INPS 1ª rata 2026**: `1513,52`.
5. La seconda rata resta non compilata fino a quando disponi dei relativi dati.
6. Premi **Salva e ricalcola**; verifica che luglio sia memorizzato.

**Non sommare** i 516 € ai 1.513,52 €: il primo è un saldo 2025, il secondo è un acconto 2026.

## E. Esempio guidato: novembre 2026

Dall'F24 con **scadenza 30/11/2026**, totale **€ 1.742,52**:

1. Seleziona **ancora 2025** in FAC.
2. Controlla che 1790 prima rata sia `229,00` e PXX prima rata sia `1513,52`.
3. Campo **1791 acconto imposta 2ª rata 2026**: `229,00`.
4. Campo **PXX acconto INPS 2ª rata 2026**: `1513,52`.
5. Premi **Salva e ricalcola**: non modificare le prime rate.

**Controllo finale:** acconti imposta 2026 € 458,00; acconti PXX 2026 € 3.027,04; acconti 2026 complessivi € 3.485,04. Con il saldo PXX 2025 di € 516,00, i due F24 sommano **€ 4.001,04**.

## F. Gli altri campi non si possono riempire con i due F24

| Campo FAC | Dato da reperire |
|---|---|
| **LM35 contributi deducibili versati** | Quadro LM o prospetto del commercialista sui contributi deducibili dell'anno redditi |
| **Acconti imposta già versati** | Versamenti riconosciuti per l'anno redditi 2025, non acconti 2026 |
| **Crediti/compensazioni imposta** | Crediti dichiarativi documentati |
| **Saldo F24 imposta 1792** | Solo se nell'F24 esiste una riga 1792 con anno 2025 |
| **Contributi RR/PXX già versati per l’anno** | Quadro RR, prospetto contributivo o versamenti riconosciuti riferiti al 2025 |

Il valore **3.267,75 €** discusso in passato per LM35 e RR era **una stima inversa**, non è documentato dai due F24: **non considerarlo un importo ufficiale**.

### Campo vuoto / zero / importo: novità step 08

- **Campo vuoto** = non conosci ancora il dato; FAC non lo tratta come uno zero manuale. Per **LM35** mantiene la deduzione teorica della simulazione.
- **`0` scritto espressamente** = valore zero dichiarato; per **LM35** è diverso dal caso vuoto.
- **Importo (ad esempio `3267,75`)** = valore manuale disponibile, da usare solo se verificato.

Svuotare un importo già memorizzato comporta la scelta consapevole di **non usarlo più come dato manuale** per quell'anno. Non cancella la registrazione di un altro anno né gli acconti già salvati sull'anno successivo. Lo step 08 **non corregge automaticamente** gli importi storici: interviene quando modifichi e salvi il campo.

## G. L'anno dopo: riporto assistito

1. Quando esamini i redditi **2026**, scegli **Anno redditi 2026**.
2. FAC riconosce le rate F24 salvate nel 2026 e propone i pulsanti **Usa per acconti imposta** e **Usa per contributi RR/PXX**.
3. Usa il pulsante solo **dopo aver verificato l'effettivo pagamento** delle rate considerate. Il pulsante propone la somma delle rate registrate: non usarlo se una rata non è ancora pagata.
4. Verifica gli importi proposti e premi **Salva e ricalcola**. Non sommarli una seconda volta a importi già inseriti.
5. Con gli F24 del 2027, visualizzando 2026 potrai compilare **Acconti anno successivo 2027**.

## H. Checklist da ripetere a ogni scadenza

- [ ] Ho selezionato l'**anno redditi**, non l'anno della data sul modello F24.
- [ ] Ho letto il **codice tributo** oppure la **causale PXX e il periodo**.
- [ ] Ho distinto **saldo** e **prima/seconda rata**.
- [ ] Non ho modificato per errore la rata precedente.
- [ ] Ho verificato il pagamento prima di dire che un acconto è **già versato**.
- [ ] Ho inserito LM35 e RR soltanto con valori documentati.
- [ ] Ho premuto **Salva e ricalcola** e, se possibile, eseguito un **backup JSON**.

La guida non cambia i calcoli del gestionale e non sostituisce le istruzioni fiscali ufficiali.


## V.13.20_step 11 — Metodo più semplice
La procedura descritta qui resta disponibile per i dati dichiarativi. Per registrare **i versamenti F24** usa ora la schermata dedicata **Fiscalità → Registro F24**. È separata dai dati LM35 e non aggiorna i campi fiscali finché non confermi la riconciliazione iniziale; dopo l'attivazione, i campi controllati dal Registro diventano non modificabili nel quadro manuale. [Guida completa](./14_REGISTRO_F24_GUIDATO.md).
