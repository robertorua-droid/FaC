# 2. Manuale utente

Questo manuale descrive l’uso quotidiano del gestionale, con particolare attenzione a:
- configurazione iniziale dell’**anagrafica azienda**
- differenze operative tra **Ordinario** e **Forfettario**
- ciclo completo **commesse → progetti → timesheet → fattura**
- uso corretto di documenti, acquisti, scadenziario e gestione dati

---

## 2.1 Accesso e primo avvio
1) Apri l’app da hosting statico o da server locale.
2) Effettua il login.
   - Se hai dimenticato la password, usa **Password dimenticata?** nella schermata di accesso: inserendo l'email, Firebase invia il link per reimpostarla.
   - Il messaggio di conferma è volutamente neutro e non indica se l'indirizzo è registrato.
3) Al primo accesso entra in **Impostazioni → Azienda**.
4) Compila l’anagrafica in modo completo.
5) Imposta il **Regime fiscale (gestionale)**.
6) Salva.

> Finché l’anagrafica azienda non è stata impostata in modo coerente, alcune sezioni possono restare limitate o comportarsi in modo incompleto.

---

## 2.2 Impostazioni → Azienda
Questa è la pagina più importante del progetto. Da qui dipendono:
- comportamento del gestionale
- visibilità di alcune sezioni
- calcoli IVA e fiscali
- generazione XML
- dati mostrati in stampa e dettaglio documento

### 2.2.1 Cosa conviene compilare sempre
Compila con attenzione almeno questi gruppi di dati:

#### A. Dati identificativi dello studio/azienda
- denominazione / ragione sociale
- nome e cognome, se lavori come persona fisica
- partita IVA
- codice fiscale
- indirizzo
- CAP
- comune
- provincia
- nazione

Questi dati vengono usati in più punti:
- intestazioni documento
- stampa PDF
- export XML
- validazione formale

#### B. Regime fiscale gestionale
Campo chiave del progetto.

Puoi scegliere tra:
- **Ordinario**
- **Forfettario**

Il regime gestionale determina il comportamento dell’app:

**Ordinario**
- abilita gestione IVA
- abilita fornitori e acquisti
- abilita registri IVA
- abilita scadenze IVA nello scadenziario
- abilita simulazione ordinaria

**Forfettario**
- semplifica la UI
- disattiva acquisti/fornitori/registri IVA
- forza IVA = 0 nelle fatture
- abilita simulazione quadro LM
- mantiene il focus su incassi, compensi e simulazione forfettaria

> Se il dato `taxRegime` non è valorizzato, il sistema prova a risolvere il comportamento anche da `codiceRegimeFiscale`, ma è sempre meglio compilare esplicitamente il regime gestionale.

#### C. Dati bancari
Compila almeno il conto principale:
- nome banca
- IBAN

Se usi più conti, puoi compilare anche il conto secondario.

Questi dati servono per:
- dettaglio fattura
- esportazione XML
- controlli formali sui pagamenti

#### D. Parametri IVA e fiscali
In **Ordinario** compila in modo coerente:
- aliquota IVA predefinita
- periodicità IVA (mensile/trimestrale)
- eventuali parametri contributivi e previdenziali richiesti dal tuo scenario didattico

In **Forfettario** verifica invece:
- codice regime fiscale corretto
- eventuali aliquote contributive / parametri usati dalla simulazione

### 2.2.2 Buone pratiche per la compilazione
- salva l’anagrafica azienda **prima** di creare documenti
- compila sempre indirizzo, CAP, comune e provincia
- compila sempre almeno un IBAN valido se usi pagamenti bancari
- ricontrolla il regime prima di iniziare un’esercitazione

### 2.2.3 Preferenze App
Nella pagina Azienda trovi anche le **Preferenze App**, tra cui il tema.

In più, nella sidebar è presente un toggle rapido **Dark mode** per passare velocemente tra chiaro e scuro. Il cambio tema aggiorna anche la sidebar/menu di navigazione, oltre alla finestra principale.

### 2.2.4 Google Calendar in Home
Il campo opzionale **Google Calendar Home** permette di sostituire il calendario locale della Home con un calendario Google incorporato in vista **7 giorni**.

Puoi inserire:
- l'URL embed copiato da Google Calendar
- oppure direttamente l'ID del calendario

Il calendario deve essere pubblico oppure condiviso con l'utente che apre l'app. Se il campo resta vuoto o l'URL non è valido, la Home continua a mostrare il calendario locale precedente.

---

## 2.3 Anagrafiche
Le anagrafiche sono la base dei documenti e dei flussi timesheet/fatturazione.

### 2.3.1 Clienti
Menu: **Anagrafiche → Clienti**

Per ogni cliente puoi inserire:
- ragione sociale oppure nome/cognome
- partita IVA e/o codice fiscale
- indirizzo completo
- codice destinatario / PEC
- condizioni di pagamento
- opzioni fiscali e contributive legate al cliente

#### Opzioni importanti in anagrafica cliente
- **Rivalsa INPS**
- **Scorporo Rivalsa**
- **Sostituto d’imposta**
- **Bollo a carico studio**

Questi flag incidono direttamente su:
- calcolo fattura
- totale documento
- XML
- riepiloghi in dettaglio

#### Solo Forfettario: prefisso import timesheet
Puoi impostare un testo da usare come prefisso nelle righe importate dal timesheet in fattura.

Esempio:
- “Attività di docenza”
- “Prestazione professionale”
- “Supporto progettuale”

Se lasci il campo vuoto, l’import non aggiunge alcun prefisso fisso.

### 2.3.2 Servizi
Menu: **Anagrafiche → Servizi**

Qui definisci il catalogo base delle prestazioni:
- codice
- descrizione
- prezzo
- IVA
- eventuali attributi usati nei flussi progetto/fattura

In **Forfettario**, l’IVA proposta dal servizio non prevale sul comportamento del regime: nel documento l’IVA viene comunque gestita come zero.

### 2.3.3 Fornitori
Menu: **Anagrafiche → Fornitori**

Disponibile in **Ordinario** e **Forfettario** (dal V.13.20_step 12). Nel Forfettario serve esclusivamente a censire i fornitori di spese professionali italiane: non attiva registri o detrazioni IVA.

Serve per:
- acquisti manuali
- import XML acquisti
- scadenziario pagamenti
- analisi e registri IVA

---

## 2.4 Fatture di vendita
Menu: **Fatture di Vendita**

### 2.4.1 Nuova fattura
Crea una nuova fattura selezionando:
- cliente
- data documento
- numero
- metodo di pagamento
- eventuale banca/conto

Poi aggiungi le righe documento.

Ogni riga può includere:
- descrizione
- quantità
- prezzo
- aliquota IVA / natura
- subtotal calcolato

### 2.4.2 Nuova nota di credito
La nota di credito funziona come un documento collegato a un’operazione precedente.

Compila con attenzione:
- tipo documento
- causale
- riferimento alla fattura collegata
- data e numero del documento collegato, se richiesti dal tuo flusso

Il sistema usa questi dati anche nella costruzione dell’XML.

### 2.4.3 Ricalcolo totali
Il gestionale ricalcola i totali in base a:
- righe documento
- regime fiscale
- impostazioni cliente
- bollo
- rivalsa
- ritenuta
- scorporo

In **Forfettario**:
- IVA = 0
- viene usata la natura prevista
- il bollo può essere inserito automaticamente sopra soglia

### 2.4.4 Elenco documenti
Menu: **Fatture di Vendita → Elenco Documenti**

Da qui puoi:
- filtrare per anno
- consultare i documenti **dalla data più recente alla più vecchia**, anche con prefissi diversi; a parità di data prevale il numero. I documenti privi di data valida compaiono in fondo
- leggere le colonne **Tipo, Data, Numero, Cliente, Netto da incassare, Scadenza, Stato, Azioni** (valido in Ordinario e Forfettario)
- aprire il dettaglio
- modificare
- eliminare
- marcare come pagata
- marcare come inviata
- esportare il singolo XML dal dettaglio o dalle azioni disponibili

Gli export massivi sono raccolti nella voce separata **Fatture di Vendita → Esportazioni Documenti**, visibile in questo step solo in regime Forfettario. In questo modo l’elenco operativo resta dedicato alla gestione dei documenti. La pagina export mostra solo i comandi operativi necessari, senza badge tecnici di step.

### 2.4.5 Export massivo XML forfettario
Menu: **Fatture di Vendita → Esportazioni Documenti**

Nel pannello **Export massivo XML** puoi selezionare un intervallo **Da / A** e scegliere se includere fatture e/o note di credito. Il periodo viene precompilato automaticamente quando disponibile, ma resta modificabile manualmente.

La funzione è disponibile in questo step solo in regime **Forfettario**. Ogni documento esportabile viene scaricato come file XML separato, senza generare uno ZIP.

Regole operative:
- vengono considerati i documenti con data compresa nell’intervallo selezionato;
- le bozze non vengono esportate;
- i documenti con dati mancanti o non validi per l’XML vengono saltati;
- al termine viene mostrato un riepilogo dei file scaricati e degli eventuali documenti saltati;
- l’export non modifica stato documento, dati salvati, Timesheet o calcoli fiscali.

Per periodi con molti documenti, il browser potrebbe chiedere conferma per consentire download multipli.

### 2.4.6 PDF unico documenti emessi forfettario
Menu: **Fatture di Vendita → Esportazioni Documenti**

Nel pannello **PDF unico documenti emessi** puoi selezionare un intervallo **Da / A** e scegliere se includere fatture e/o note di credito. Il periodo viene precompilato automaticamente quando disponibile, ma resta modificabile manualmente.

La funzione è disponibile in questo step solo in regime **Forfettario**. Il gestionale prepara un fascicolo unico stampabile con una copertina e un documento per pagina. Per ottenere il file devi usare la finestra di stampa del browser e scegliere **Salva come PDF**.

Regole operative:
- vengono considerati i documenti con data compresa nell’intervallo selezionato;
- le bozze non vengono incluse nel fascicolo dei documenti emessi;
- ogni documento usa una resa di stampa coerente con il dettaglio fattura;
- il PDF finale è un unico file prodotto dal browser, non una raccolta ZIP e non una serie di download separati;
- la funzione non modifica stato documento, dati salvati, Timesheet, XML o calcoli fiscali.

### Riferimento normativo XML RF19 dal 2027 (V.13.20_step 06)

Per il solo regime **Forfettario (RF19)**, quando generi l'XML di una fattura o nota di credito, il riferimento normativo automatico è scelto in base alla **data del documento**:

- **Documenti fino al 31/12/2026**: resta la dicitura storica dell'art. 1, commi 54–89, L. 190/2014, anche se esporti oggi un documento passato.
- **Documenti dal 01/01/2027**: viene utilizzata la dicitura con **art. 234, comma 1, lett. a), D.Lgs. 117/2026**, relativa alla mancata rivalsa IVA, nel quadro del regime forfetario degli artt. 232–243.

La dicitura viene riportata nel campo XML `RiferimentoNormativo` del riepilogo IVA. Questo step **non aggiunge né modifica** tag `Causale`. Rimangono **RF19**, **N2.2**, **TD01** per fattura e **TD04** per nota di credito. Non cambiano prezzi, rivalsa, netto da incassare o stato dei documenti.

La data da controllare è quella della fattura o nota di credito, **non** la data in cui scarichi l'XML. Il regime **Ordinario** non è modificato. Le specifiche tecniche 1.10 sono utilizzabili dall'**11 gennaio 2027**: prima dell'invio effettivo è comunque consigliabile verificare l'XML con gli strumenti SdI/consulente.

### Correzione campo XML RiferimentoNormativo dal 2027 (V.13.20_step 07)

Il campo FatturaPA `RiferimentoNormativo` accetta **da 1 a 100 caratteri**. Per i documenti **RF19** con data dal **01/01/2027**, FAC scrive la versione abbreviata:

> Operazione senza IVA ex art. 234, c. 1, lett. a), D.Lgs. 117/2026

La dicitura è di **65 caratteri** e mantiene il richiamo alla non applicazione dell'IVA per il Forfettario. Non devi inserire manualmente questo testo: compare nell'XML esportato. Le fatture e note di credito datate fino al 2026 mantengono la vecchia dicitura; il regime **Ordinario** è invariato. Prima dell'invio, controlla comunque il file con i sistemi di validazione SdI e il consulente.

### 2.4.7 Dettaglio documento
Nel dettaglio fattura trovi:
- riepilogo cliente
- riepilogo documento
- righe
- totali
- pulsante stampa
- menu **XML**

Il menu **XML** contiene:
- **Genera XML**
- **Copia XML**
- **Apri FatturaCheck**
- **Apri FEX**
- **Apri Agenzia Entrate**

> I siti di validazione esterni si aprono in una nuova tab e non ricevono automaticamente il file. Il caricamento o l’incolla dell’XML resta sempre sotto il controllo dell’utente.

---

## 2.5 Fatture di acquisto
Menu: **Fatture di Acquisto**

Disponibile anche nel **Forfettario** dal V.13.20_step 12, solo come archivio di fatture italiane e scadenze. Il regime Ordinario conserva il funzionamento precedente, inclusi i registri IVA. Per la procedura specifica Forfettario consulta [Guida 15](./15_ACQUISTI_FORFETTARIO_RATE.md).

### 2.5.1 Nuovo acquisto
Compila:
- fornitore
- numero documento
- data documento
- data riferimento pagamento
- giorni termine
- eventuale data scadenza
- righe acquisto

Il sistema usa questi dati per:
- totale acquisto
- scadenziario pagamenti
- analisi
- registri IVA

### 2.5.2 Import XML acquisti
Nel form **Nuovo Acquisto** puoi importare un XML ricevuto dal fornitore.

Il sistema prova a precompilare:
- testata documento
- fornitore
- righe
- dati di scadenza, se presenti

Se il fornitore non esiste, viene proposta la creazione in anagrafica.

---

## 2.6 Scadenziario
Menu: **Analisi → Scadenziario**

Lo scadenziario raccoglie eventi di natura diversa:
- incassi fatture
- pagamenti acquisti
- scadenze IVA

### In Ordinario
Puoi vedere:
- incassi
- pagamenti acquisti
- scadenze IVA

### In Forfettario
- incassi delle fatture;
- pagamenti di acquisti professionali italiani;
- singole rate, se per l'acquisto è stato registrato un piano rateale;
- nessuna scadenza IVA ordinaria.

Lo stato *Parzialmente pagata* deriva dalle singole rate pagate. L'intervallo predefinito è di circa un anno, modificabile.

Lo scadenziario è utile per simulare il comportamento operativo di un piccolo studio professionale.

---

## 2.7 Commesse, progetti e timesheet
Questa è una delle parti più importanti del progetto perché collega l’operatività quotidiana alla fatturazione.

## 2.7.1 Logica generale
Il flusso corretto è questo:

1. **Cliente**
2. **Commessa**
3. **Progetto**
4. **Worklog / Timesheet**
5. **Import ore in fattura**

### Cliente
È il soggetto a cui emetterai il documento.

### Commessa
La commessa rappresenta il contenitore principale del lavoro commissionato da un cliente.

In pratica la commessa risponde alla domanda:
**“Per quale incarico sto lavorando e a chi fatturo?”**

### Progetto
Il progetto è un sotto-livello della commessa.

Serve per suddividere il lavoro in attività più specifiche.

In pratica il progetto risponde alla domanda:
**“Su quale attività concreta sto lavorando dentro questa commessa?”**

### Worklog / Timesheet
Il worklog è la registrazione puntuale del lavoro svolto:
- data
- commessa
- progetto
- durata
- note
- fatturabilità

### Import in fattura
Le ore registrate nel timesheet possono diventare righe fattura, mantenendo il legame logico con il lavoro svolto.

---

## 2.7.2 Commesse
Menu: **Commesse → Commesse**

Per ogni commessa definisci almeno:
- nome/descrizione
- cliente “Fatturo a”
- stato

Quando salvi una commessa esistente cambiandone lo stato da **Attiva** a **Chiusa**, l’app verifica se ci sono progetti collegati ancora attivi. In quel caso chiede se vuoi archiviarli automaticamente: scegliendo **Sì** i progetti collegati vengono impostati come **archiviati**, scegliendo **No** restano invariati.

La commessa è il livello giusto per rappresentare un incarico, un contratto o una linea di lavoro verso un cliente.

### Esempio
Cliente: **Alfa Srl**
Commessa: **Supporto consulenziale 2025**

All’interno della stessa commessa puoi poi avere più progetti.

---

## 2.7.3 Progetti
Menu: **Commesse → Progetti**

Ogni progetto è collegato a una commessa.

Campi importanti:
- **Codice progetto**
- **Cliente finale**
- **Servizio predefinito**
- **Tariffa**
- tipo **Lavoro / Costo**

### Cliente finale: a cosa serve
È utile quando lavori per un cliente che ti commissiona attività verso un destinatario finale diverso.

Esempio:
- Fatturo a: **Società Beta**
- Cliente finale: **Comune di Gamma**

Così puoi distinguere:
- chi riceve la fattura
- per chi è stata effettivamente svolta l’attività

### Novità V.13.20_step 10 — Proposta automatica Cliente finale

Per ridurre gli errori quando **Fatturo a** e **Cliente finale** coincidono:

1. In **Commesse**, assicurati che la commessa abbia il corretto cliente **Fatturo a**.
2. Apri **Progetti → Nuovo Progetto** e scegli la commessa: il campo **Cliente finale** viene proposto con lo stesso cliente.
3. Se lavori per un destinatario diverso, selezionalo manualmente nel campo **Cliente finale**: il programma **non lo sovrascrive** quando cambi commessa.
4. Se cambi commessa quando il Cliente finale è ancora vuoto o corrispondeva al precedente “Fatturo a”, il programma propone il nuovo cliente della nuova commessa.
5. Controlla i valori e premi **Salva**: la proposta non effettua alcun salvataggio automatico.

**Progetti esistenti**: aprire **Modifica Progetto** non popola né corregge automaticamente il campo, anche se vuoto. Il suggerimento si attiva soltanto cambiando commessa nella modale. Non sono modificati Timesheet, fatture o dati salvati senza una tua azione.

### Servizio e tariffa del progetto
Se associ un servizio al progetto, il sistema può proporre in automatico:
- descrizione coerente
- tariffa coerente
- tipo di attività

Questo aiuta molto nei flussi timesheet → fattura.

---

## 2.7.4 Timesheet
Menu: **Commesse → Timesheet**

Qui registri il lavoro svolto giorno per giorno.

Ogni worklog può contenere:
- data
- commessa
- progetto
- minuti / ore
- minuti / ore cliente finale, se previsti
- numero **Ticket** opzionale collegato all’intervento
- flag fatturabile
- note

### Buone pratiche
- usa sempre commessa e progetto coerenti
- indica il numero ticket quando l’intervento fa riferimento a una richiesta tracciata
- descrivi le attività nelle note in modo chiaro
- marca come non fatturabili le attività interne o escluse dalla rendicontazione

### Modifica worklog
Puoi riaprire un worklog già salvato e modificarlo.

Se il worklog è già stato importato in fattura, conviene verificare con attenzione il suo stato prima di intervenire.

---

## 2.7.5 Import ore dal timesheet in fattura
Nel form fattura puoi usare l’import ore dal timesheet.

Il flusso corretto è:
1. selezioni cliente / documento
2. apri import timesheet
3. filtri il periodo
4. selezioni commessa/progetto, se necessario
5. il sistema costruisce righe fattura
6. salvi il documento

### Cosa fa il sistema
- genera righe documento dalle ore selezionate
- tiene traccia dei worklog collegati
- evita, per quanto possibile, doppie fatturazioni accidentali
- in fase di salvataggio collega i worklog alla fattura

### Cosa controllare sempre
- descrizione riga generata
- quantità/ore
- tariffa applicata
- cliente corretto
- eventuale prefisso forfettario

### Se elimini o modifichi
In base al flusso:
- rimuovere righe importate
- modificare la fattura
- eliminare la fattura

può influire sul legame con i worklog importati.

Per questo conviene fare attenzione soprattutto nelle esercitazioni dove si prova più volte lo stesso scenario.

---

## 2.8 Export Timesheet CSV
Percorso: **Commesse → Timesheet**, card filtri, dropdown **Esporta**

Puoi esportare i worklog con diversi filtri e formati. L’export include anche i campi **Ticket** e **Note**, così da mantenere nel CSV il riferimento alla richiesta e il dettaglio operativo dell’intervento.

Utilissimo per:
- esercitazioni
- rendicontazioni
- confronti tra ore registrate e ore fatturate

Formati disponibili:
- dettaglio
- raggruppamento per progetto
- raggruppamento per commessa
- pivot per giorno/progetto

---

## 2.9 Dashboard e statistiche
Menu: **Analisi → Dashboard** / **Statistiche**

Queste pagine aiutano a leggere i dati gestionali del periodo:
- ore lavorate
- ore fatturabili
- fatturato
- andamento per periodo
- top progetti / commesse

Usale per confrontare:
- attività svolta
- documenti emessi
- sostenibilità del carico di lavoro

### V.13.20_step 09 — Filtro Dashboard per Cliente finale

Nella **Dashboard** sono presenti i filtri **Periodo**, **Anno**, **Mese** (solo nella vista mensile) e **Cliente finale**. Scegli un cliente per verificare ore totali, fatturabili, **già fatturate** e **ancora da fatturare**. Le ore da fatturare sono quelle dei worklog fatturabili senza collegamento fattura (`invoiceId` assente): non devi eseguire calcoli a mano.

Quando il filtro è **Tutti i clienti finali**, il dato principale delle quattro schede è espresso in ore della **commessa** e il dato **CF** compare sotto. Quando scegli un cliente, i dati principali si riferiscono alle **ore cliente finale** (`minutesFinal`, oppure `minutes` se non valorizzate), mentre il valore della commessa è mostrato sotto.

È disponibile la tabella **Riepilogo ore per Cliente finale**, con un gruppo separato **Senza cliente finale**. Se molti worklog compaiono in quel gruppo, vai in **Progetti**, modifica i progetti pertinenti e compila il campo **Cliente finale**. Non basta aver impostato **Fatturo a** nella commessa: può essere un cliente differente. Cambiare l'associazione cliente finale sul progetto aggiorna il riepilogo in lettura senza modificare le fatture.

Le tabelle mensile/giornaliera e Top Progetti/Commesse rispettano il filtro. Per istruzioni complete vedi `DOCUMENTAZIONE/10_DASHBOARD.md`.

---

## 2.10 Simulazioni fiscali
Menu: **Fiscalità**

### Ordinario
Disponibile in regime ordinario.

Serve per simulare il comportamento del professionista con IVA, costi e logica fiscale ordinaria.

### LM + RR/PXX / Forfettario
Disponibile in regime forfettario.

Serve per stimare il comportamento del reddito forfettario, dell’imposta sostitutiva e dei contributi previdenziali RR/PXX.

Nei dati azienda i campi percentuali fiscali supportano valori decimali. Per esempio, nel campo **INPS %** del forfettario è possibile indicare `26.07`; i calcoli accettano anche la virgola italiana (`26,07`) normalizzandola internamente.

#### Dati dichiarativi annuali
Dal ramo **V.13.20** la pagina Fiscalità distingue tra:
- **parametri globali** dell’azienda, come regime fiscale, codice RF, coefficiente di redditività, aliquota sostitutiva, aliquota INPS e rivalsa;
- **dati dichiarativi annuali**, cioè versamenti, acconti, crediti e saldi F24 forniti dal commercialista.

I dati dichiarativi si inseriscono direttamente nella pagina **Fiscalità**, dopo aver selezionato un anno specifico nel campo **Anno**. Non vengono più inseriti nella scheda Azienda perché non sono valori globali. I vecchi campi globali di versamenti/acconti, se presenti in backup precedenti, non vengono usati come fonte automatica dei nuovi calcoli annuali: vanno reinseriti una volta nell’anno corretto.

Per ogni anno redditi puoi compilare:
- **LM / Imposta sostitutiva**: contributi LM35 deducibili versati, acconti imposta già versati, crediti/compensazioni e saldo F24 1792 per confronto;
- **Quadro RR / INPS-PXX**: contributi/PXX già versati per l’anno, saldo F24 PXX e acconti PXX dell’anno successivo;
- **Acconti anno successivo**: 1790, 1791 e rate PXX indicate dal commercialista.

Esempio: se stai visualizzando il **2025**, il gestionale salva i saldi del 2025 sull’anno 2025 e gli acconti del 2026 sull’anno 2026. In questo modo, se poi apri il 2024 o il 2026, non vengono riutilizzati per errore dati di un altro anno.

Dal pulsante **Help compilazione F24** puoi aprire una guida rapida direttamente nella pagina Fiscalità. La guida spiega come leggere:
- codici **1790**, **1791** e **1792** della sezione Erario;
- causale **PXX** nella sezione INPS;
- periodo di riferimento PXX per capire se il dato è saldo dell’anno redditi o acconto dell’anno successivo.

Per una guida più completa consulta anche **Documentazione → Guida F24 e dati dichiarativi annuali**.

#### Riquadro Versamenti stimati FAC
Dal ramo **V.13.20_step 03** la pagina Fiscalità mostra anche il riquadro **Versamenti stimati FAC**.

Il riquadro serve come riepilogo operativo rapido e mostra:
- saldo imposta sostitutiva dell’anno selezionato;
- saldo **Quadro RR/PXX** dell’anno selezionato;
- acconti imposta dell’anno successivo;
- acconti **RR/PXX** dell’anno successivo;
- scadenze tipiche riepilogative, normalmente 30/06 e 30/11 dell’anno successivo.

Se hai inserito valori F24/manuali nei dati dichiarativi annuali, il riquadro li usa e li segnala come **F24 inserito**. Se non hai inserito valori manuali, mostra la **stima FAC**.

#### Riporto assistito degli acconti F24
Dal ramo **V.13.20_step 04**, quando apri un anno che contiene acconti F24 già registrati dall’anno precedente, FAC mostra un riquadro di suggerimento.

Esempio operativo:
- visualizzando il **2025**, inserisci gli acconti 2026 ricevuti dal commercialista: **1790**, **1791** e rate **PXX**;
- questi importi vengono salvati sull’anno **2026**;
- quando in futuro apri la Fiscalità **2026**, FAC ti propone di copiarli nei campi “già versati” del 2026.

Il riporto non è automatico. Devi premere esplicitamente:
- **Usa per acconti imposta 2026**, per copiare 1790 + 1791 nel campo **Acconti imposta già versati**;
- **Usa per contributi RR/PXX 2026**, per copiare le rate PXX nel campo **Contributi RR/PXX già versati per l’anno**.

Dopo il click devi premere **Salva e ricalcola**. Questa scelta evita applicazioni nascoste e riduce il rischio di doppio conteggio se il commercialista fornisce rettifiche o valori aggiornati.

> Le simulazioni sono strumenti didattici: vanno interpretate come supporto allo studio, non come consulenza fiscale ufficiale.

---

## 2.11 Gestione dati
Menu: **Impostazioni → Gestione Dati**

Da qui puoi:
- fare backup JSON
- importare un backup
- eliminare documenti per anno
- eliminare acquisti per anno
- fare reset totale
- ripristinare un dataset standard

Questa sezione è molto utile in laboratorio, quando vuoi:
- preparare una classe
- ripartire da uno stato pulito
- distribuire uno scenario già pronto

---

## 2.12 Suggerimento operativo per l’uso corretto
Per lavorare bene col progetto, l’ordine consigliato è:

1. **Compila Azienda**
2. **Configura il regime**
3. **Crea Clienti e Servizi**
4. **Crea Commesse**
5. **Crea Progetti**
6. **Inserisci Timesheet**
7. **Importa ore in fattura** oppure crea documenti manuali
8. **Esporta PDF/XML**
9. **Controlla Scadenziario e Simulazioni**
10. **Fai Backup**

Questo ordine riduce errori e rende più chiaro il legame tra i moduli.


## Allegato XML da Timesheet

Nel form fattura, sotto i pulsanti di importazione ore dal Timesheet, puoi attivare l'opzione **Allega il dettaglio non aggregato del timesheet all'XML della fattura (PDF)**.

Quando è attiva, il gestionale genera durante l'export XML un allegato PDF con il dettaglio dei worklog collegati alla fattura. Puoi anche scegliere se **includere le note operative** del timesheet. L'allegato è solo descrittivo e non modifica i totali fiscali della fattura.


### Export Timesheet JSON
Il dropdown **Esporta** nella pagina Timesheet permette di scaricare sia **CSV** sia **JSON**. Il JSON usa gli stessi filtri e raggruppamenti del CSV e mantiene Ticket e Note.


### Commesse: ore previste e residue
Le commesse possono avere un campo opzionale **Ore previste**. La tabella calcola a video **Ore caricate** dal Timesheet e **Ore residue**. Il calcolo non modifica Timesheet, fatture o import ore in fattura.

### Stampa delle fatture in bozza

Se una fattura è salvata con stato **Bozza**, la stampa dal dettaglio documento mostra una filigrana **BOZZA**. La filigrana serve a distinguere chiaramente le stampe non definitive e non modifica XML, importi, stato documento o dati salvati.


### V.13.20_step 08 — Compilazione annuale F24 con guida integrata

In **Fiscalità → Simulazione Fiscale (Quadro LM + Quadro RR/PXX)**, accanto a **Help rapido F24**, è disponibile il pulsante **Guida passo passo F24**. Apre una finestra Bootstrap ampia e scorrevole senza uscire dalla schermata e illustra l'inserimento dei dati estivi e di novembre; i dettagli sono anche in [13_GUIDA_F24_PASSO_PASSO.md](./13_GUIDA_F24_PASSO_PASSO.md).

I campi annuali ora distinguono **vuoto** (dato sconosciuto), **zero scritto esplicitamente** (valore dichiarato nullo) e **importo**. Per LM35, il vuoto mantiene la deduzione teorica stimata; l'eventuale zero già salvato nelle versioni precedenti non viene reinterpretato o cambiato automaticamente. Modifica i valori solo dopo aver verificato i documenti del commercialista.


### V.13.20_step 11 — Come registrare gli F24 senza confondere gli anni
1. Esportare un backup JSON prima del primo utilizzo.
2. In **Fiscalità → Registro F24**, scegliere **Modello estivo** oppure **Modello novembre**, leggere la scadenza e copiare codice tributo/causale, tipologia, anno, periodo e importo **a debito** da ciascuna riga F24.
3. Se il modello è effettivamente pagato, selezionare *Pagato* (la data di pagamento è facoltativa); altrimenti *Da pagare*. Premere **Registra F24**.
4. Registrare anche le altre rate già pagate. Poi usare **Confronta e attiva il collegamento**: controllare importo manuale e importo del Registro e confermare solo quando il Registro è completo.
5. Da quel momento la simulazione fiscale utilizza i valori del Registro nei campi gestiti, senza sommarli ai precedenti; per correggere un F24 tornare al Registro.
6. **LM35 e crediti/compensazioni** richiedono verifica con commercialista e restano separati. Guida completa in [14_REGISTRO_F24_GUIDATO.md](./14_REGISTRO_F24_GUIDATO.md).

### V.13.20_step 13 — Pulsanti Registro F24 più leggibili

Nella schermata **Fiscalità → Registro F24**, i due pulsanti di precompilazione sono ora più evidenti. **Modello estivo** propone 1ª rata e saldo; **Modello novembre** propone 2ª rata. Il modello scelto viene evidenziato, ma non viene salvato nessun importo finché non premi **Registra F24**. La riconciliazione con Fiscalità rimane separata e invariata.
