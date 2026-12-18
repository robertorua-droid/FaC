const assert = require('node:assert/strict');
const reg = require('../js/features/tax/f24-register.js');
// Fixture sintetico ricavato dai soli importi F24, senza dati personali né dipendenza dal backup dell'utente.
const backup = {companyInfo:{taxAdjustmentsByYear:{
  '2025':{lm:{contributiDeducibiliVersati:null,accontiImpostaVersati:0,creditiImposta:0,saldoF24:0},inps:{versatiAnno:null,saldoF24:516}},
  '2026':{lm:{acconto1F24:229,acconto2F24:229},inps:{acconto1F24:1513.52,acconto2F24:1513.52}}
}}};
let count = 0;
function test(name, fn) { fn(); count++; console.log('✓',name); }
const july = reg.validate({id:'july',season:'jul',dueDate:'2026-07-20',status:'paid',rows:[
 {kind:'imp_a1',code:'1790',refYear:2026,amount:'229,00'},
 {kind:'inps_a1',code:'PXX',refYear:2026,amount:'1.513,52'},
 {kind:'inps_saldo',code:'PXX',refYear:2025,amount:'516,00'}]});
const nov = reg.validate({id:'nov',season:'nov',dueDate:'2026-11-30',status:'paid',rows:[
 {kind:'imp_a2',code:'1791',refYear:2026,amount:'229,00'},
 {kind:'inps_a2',code:'PXX',refYear:2026,amount:'1.513,52'}]});
test('luglio 2026 totale F24 € 2258,52',()=>assert.equal(july.rows.reduce((x,r)=>x+r.amount,0),2258.52));
test('novembre 2026 totale F24 € 1742,52',()=>assert.equal(nov.rows.reduce((x,r)=>x+r.amount,0),1742.52));
const s = reg.totals([july,nov]);
test('due F24 pagati: acconti imposta 2026 € 458',()=>assert.equal(s.slots['2026/lm/accontiImpostaVersati'],458));
test('due F24 pagati: acconti INPS 2026 € 3027,04',()=>assert.equal(s.slots['2026/inps/versatiAnno'],3027.04));
test('saldo INPS 2025 € 516, non accreditato al 2026',()=>{assert.equal(s.slots['2025/inps/saldoF24'],516); assert.equal(s.slots['2026/inps/versatiAnno'],3027.04);});
test('valore cash pagato 2026 € 4001,04',()=>assert.equal(s.cashPaid['2026'],4001.04));
test('anno competenza non coincide necessariamente con anno pagamento',()=>assert.equal(s.paidCalendar['2026'],3543.04));
test('contributi deducibili LM35 non valorizzati automaticamente',()=>{let p=reg.fiscalPatch(backup.companyInfo,[july,nov],[]);assert.equal(p.taxAdjustmentsByYear['2025'].lm.contributiDeducibiliVersati,null); assert.equal(p.taxAdjustmentsByYear['2025'].inps.saldoF24,516);});
test('vecchi valori manuali SOSTITUITI senza doppia somma',()=>{let p=reg.fiscalPatch(backup.companyInfo,[july,nov],[]);assert.equal(p.taxAdjustmentsByYear['2026'].lm.acconto1F24,229);assert.equal(p.taxAdjustmentsByYear['2026'].lm.acconto2F24,229);assert.equal(p.taxAdjustmentsByYear['2026'].inps.acconto1F24,1513.52); assert.equal(p.taxAdjustmentsByYear['2026'].inps.acconto2F24,1513.52);});
test('altri campi azienda e 2025 invariati',()=>{let p=reg.fiscalPatch(backup.companyInfo,[july,nov],[]);assert.equal(p.taxAdjustmentsByYear['2025'].lm.accontiImpostaVersati,0); assert.equal(backup.companyInfo.taxAdjustmentsByYear['2025'].inps.saldoF24,516);});
test('segnalazione differenze prima della riconciliazione',()=>assert.equal(reg.preview(backup.companyInfo,[july,nov]).differences.some(v=>!v.same),true));
test('modello non pagato non entra nei versamenti',()=>{let j=JSON.parse(JSON.stringify(july)); j.status='planned';let v=reg.totals([j,nov]);assert.equal(v.slots['2026/lm/accontiImpostaVersati'],229);assert.equal(v.slots['2026/inps/versatiAnno'],1513.52);assert.equal(v.slots['2025/inps/saldoF24'],undefined);});
test('rimuovere versamento gestito azzera slot senza ripescare vecchio valore',()=>{let p=reg.fiscalPatch(backup.companyInfo,[july,nov],[]);let next=reg.fiscalPatch({...backup.companyInfo,taxAdjustmentsByYear:p.taxAdjustmentsByYear},[nov],p.managedSlots);assert.equal(next.taxAdjustmentsByYear['2026'].lm.acconto1F24,0); assert.equal(next.taxAdjustmentsByYear['2026'].lm.accontiImpostaVersati,229);});
test('PXX richiede tipologia esplicita',()=>assert.throws(()=>reg.validate({dueDate:'2026-11-30',status:'paid',rows:[{kind:'imp_a2',code:'PXX',refYear:2026,amount:10}]})));
test('blocca importi negativi, date impossibili e righe vuote',()=>{assert.throws(()=>reg.amount('-1'));assert.throws(()=>reg.validate({dueDate:'2026-02-31',status:'paid',rows:[{kind:'imp_a1',code:'1790',refYear:2026,amount:229}]}));});
test('PXX sconosciuto other non influisce sulla Fiscalità',()=>{let x=reg.validate({dueDate:'2026-09-10',status:'paid',rows:[{kind:'other',code:'ABCD',refYear:2026,amount:100}]});assert.equal(reg.totals([x]).slots['2026/inps/versatiAnno'],undefined);});
test('idempotenza applicazione due volte',()=>{let p=reg.fiscalPatch(backup.companyInfo,[july,nov],[]);let p2=reg.fiscalPatch({...backup.companyInfo,taxAdjustmentsByYear:p.taxAdjustmentsByYear},[july,nov],p.managedSlots);assert.deepEqual(p.taxAdjustmentsByYear,p2.taxAdjustmentsByYear);});
console.log(`F24 Register: ${count} test superati`);
