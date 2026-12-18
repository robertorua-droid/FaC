// Test Step 12 — schema rateale Forfettario e regressione policy Ordinario.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const M = require('../js/features/purchases/forfettario-payment-plan.js');
let count = 0;
function test(name, fn) { fn(); count++; console.log('PASS', name); }
const rates = [
 {id:'rata-1',dueDate:'2026-12-09',amount:50,paid:true,paidDate:'2026-12-09'},
 {id:'rata-2',dueDate:'2027-01-08',amount:48,paid:false,paidDate:''},
 {id:'rata-3',dueDate:'2027-02-07',amount:48,paid:false,paidDate:''},
 {id:'rata-4',dueDate:'2027-03-09',amount:48,paid:false,paidDate:''},
 {id:'rata-5',dueDate:'2027-04-08',amount:48,paid:false,paidDate:''},
 {id:'rata-6',dueDate:'2027-05-08',amount:48,paid:false,paidDate:''}
];
test('AICA: 50 + 5 x 48 = 290 €', () => assert.equal(M.summarize(rates,289.99).planned,290));
test('AICA: saldo rate = 240 €', () => assert.equal(M.summarize(rates,289.99).open,240));
test('AICA: versato 50 €', () => assert.equal(M.summarize(rates,289.99).paid,50));
test('AICA: documento non cambia ed emerge differenza 0,01 €', () => assert.equal(M.summarize(rates,289.99).discrepancy,0.01));
test('AICA: differenza 0,01 € accettabile con conferma esplicita nella UI', () => assert.equal(M.validate(rates,289.99).ok,true));
test('AICA: stato Parzialmente pagata', () => assert.equal(M.summarize(rates,289.99).status,'Parzialmente pagata'));
test('AICA: prossima scadenza corretta', () => assert.equal(M.summarize(rates,289.99).nextDue,'2027-01-08'));
test('nessuna rata pagata = Da Pagare', () => assert.equal(M.summarize(rates.map(x=>({...x,paid:false})),289.99).status,'Da Pagare'));
test('tutte le rate pagate = Pagata', () => assert.equal(M.summarize(rates.map(x=>({...x,paid:true})),289.99).status,'Pagata'));
test('scadenza di rata già pagata non considerata nel residuo', () => assert.equal(M.summarize(rates.map(x=>({...x,paid:true})),289.99).nextDue,''));
test('differenze superiori a un centesimo bloccate', () => assert.equal(M.validate(rates,289.98).ok,false));
test('data di rata assente bloccata', () => assert.equal(M.validate(rates.map((x,i)=>i===1?({...x,dueDate:''}):x),289.99).ok,false));
test('rata con importo negativo bloccata', () => assert.equal(M.validate(rates.map((x,i)=>i===1?({...x,amount:-48}):x),289.99).ok,false));
test('rata duplicata id bloccata', () => assert.equal(M.validate(rates.map((x,i)=>i===1?({...x,id:'rata-1'}):x),289.99).ok,false));
test('rata con data pagamento malformata bloccata', () => assert.equal(M.validate(rates.map((x,i)=>i===1?({...x,paidDate:'02/2027'}):x),289.99).ok,false));
test('normalizzazione non modifica l’originale', () => {const a=JSON.stringify(rates);M.normalize(rates);assert.equal(JSON.stringify(rates),a)});
test('without installments: no new behavior', () => {const p={status:'Da Pagare',total:5};assert.equal(M.withStatus(p),p)});
test('policy Ordinario invariata / Forfettario acquisti senza IVA', () => {
 const source = fs.readFileSync(path.join(__dirname,'../js/core/tax-regime-policy.js'),'utf8');
 const env={window:{DomainConstants:{}}};vm.runInNewContext(source,env);
 const policy=env.window.TaxRegimePolicy;
 for (const ordinary of [{taxRegime:'ordinario'},{codiceRegimeFiscale:'RF01'}]) {
  const c=policy.getCapabilities(ordinary);
  assert.equal(c.canManagePurchases,true);
  assert.equal(c.canManageSuppliers,true);
  assert.equal(c.canUseVatRegisters,true);
  assert.equal(c.canUseOrdinarioSimulation,true);
  assert.equal(c.canUseLmSimulation,false);
 }
 const f=policy.getCapabilities({taxRegime:'forfettario',codiceRegimeFiscale:'RF19'});
 assert.equal(f.canManagePurchases,true);assert.equal(f.canManageSuppliers,true);
 assert.equal(f.canUseVatRegisters,false);assert.equal(f.canUseLmSimulation,true);
});
test('XML AICA 777/AS: totale effettivo 289.99', () => {
 const xml = fs.readFileSync(path.join(__dirname,'fixtures/aica-anon-777.xml'),'utf8');
 assert.match(xml,/<Numero>777\/AS<\/Numero>/);
 assert.match(xml,/<ImportoTotaleDocumento>289\.99<\/ImportoTotaleDocumento>/);
 assert.match(xml,/<ImponibileImporto>237\.70<\/ImponibileImporto>/);
 assert.match(xml,/<Imposta>52\.29<\/Imposta>/);
});
console.log('PASS all',count,'tests');
