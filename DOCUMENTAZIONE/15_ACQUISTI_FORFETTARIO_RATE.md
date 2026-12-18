# 15. Acquisti Forfettario — import XML e scadenze rateali

**Versione:** V.13.20_step 12. Funzione gestionale per sole fatture professionali italiane ricevute. Non è un registro IVA e non modifica il reddito imponibile LM/RR.

## Prima di iniziare

1. Esegui un backup JSON del gestionale, soprattutto se hai già registrato F24 e modificato progetti.
2. Seleziona il regime **Forfettario** in Dati azienda.
3. Vai in **Fornitori**: controlla l'anagrafica, o lasciala creare dall'importazione XML dopo la conferma.

## Inserire una fattura italiana

1. Apri **Acquisti → Nuovo Acquisto → Importa XML**.
2. Seleziona **un solo XML FatturaPA** proveniente da un fornitore italiano (per es. AICA).
3. Leggi il riepilogo: controlla fornitore, destinatario, numero, imponibile, IVA, totale e scadenza. Se i totali sono inattesi, non proseguire.
4. Premi **Applica al modulo**. In Forfettario il tasto *Importa e salva* è volutamente nascosto: devi prima controllare la scheda.
5. Controlla fornitore, numero, data, righe e importi. L'IVA resta una componente del costo da pagare e non genera alcun credito IVA.
6. Se il pagamento è unico, seleziona *Da Pagare* o *Pagata* e salva normalmente. Se è suddiviso, usa il piano rateale.
7. Premi **Salva Acquisto**. L'app segnala eventuali fatture duplicate per fornitore, numero e anno.

## Suddividere in rate

1. Nella stessa scheda abilita **Pagamento rateale (solo Forfettario)**.
2. Per ogni rata inserisci **scadenza** e **importo**. Spunta *Pagata* solo per le rate già versate; la data di pagamento è facoltativa se non la conosci.
3. Premi **Aggiungi rata** fino a completare il piano. La somma viene mostrata e confrontata con il totale documento.
4. Premi **Salva Acquisto**. Se la differenza è di 1 centesimo, FAC chiede una conferma specifica; se supera 1 centesimo blocca il salvataggio.
5. Il documento rimane **uno solo**: lo stato dipende dalle rate pagate; non creare sei fatture diverse.

### Esempio AICA

| Rata | Scadenza | Importo | Stato iniziale |
|---|---|---:|---|
| 1/6 | 09/12/2026 (pagamento immediato) | 50,00 € | Pagata |
| 2/6 | 08/01/2027 | 48,00 € | Da pagare |
| 3/6 | 07/02/2027 | 48,00 € | Da pagare |
| 4/6 | 09/03/2027 | 48,00 € | Da pagare |
| 5/6 | 08/04/2027 | 48,00 € | Da pagare |
| 6/6 | 08/05/2027 | 48,00 € | Da pagare |

**Documento XML:** 289,99 €; **piano concordato:** 290,00 €; **pagato:** 50,00 €; **residuo rate:** 240,00 €. La differenza di 0,01 € non viene corretta automaticamente.

## Pagare una rata nello Scadenziario

1. Apri **Scadenziario**, attiva *Pagamenti acquisti*. Nel Forfettario il periodo iniziale copre circa 12 mesi, ma puoi modificarlo.
2. Ogni rata aperta compare come **Pagamento – Acq. #… Rata n/6**, non come sei fatture diverse.
3. Clicca la spunta della **singola rata**, indica la data effettiva (o lasciala vuota se non nota) e conferma.
4. Le rate pagate sono nascoste di default; abilita *Mostra pagate* per rivederle o annullare una marcatura errata.
5. Quando tutte le rate risultano pagate, il documento sarà contrassegnato **Pagata**.

## Limiti voluti e sicurezza

- Esclusivamente fornitori italiani, tipi di documento ordinari TD01/TD04; non sono supportati reverse charge, autofatture e acquisti UE/extra UE nella procedura guidata RF19.
- L'importatore registra i dati estratti e la provenienza, **non archivia il file XML originale come allegato fiscale**: conserva la fattura scaricata separatamente.
- Pagamenti F24 e Fiscalità LM/RR restano completamente separati. Acquisti e IVA non vengono detratti dal reddito forfettario.
- Il piano rateale per le fatture di acquisto è un archivio gestionale, non un servizio di bonifico automatico o di promemoria via email.
- Le funzioni e i registri IVA dell'**Ordinario** rimangono invariati.
