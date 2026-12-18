// Run with: node --test tests/dashboard-metrics.node.test.cjs
const { test } = require('node:test');
const assert = require('node:assert/strict');
const M = require('../js/features/dashboard/dashboard-metrics.js');

const customers = [{id:'A',name:'Alfa'},{id:'B',name:'Beta'},{id:'C',name:'Cliente inattivo'}];
const projects = [
  {id:'p1',endCustomerId:'A',commessaId:'c1'},
  {id:'p2',endCustomerId:'B',commessaId:'c1'},
  {id:'p3',endCustomerId:'',commessaId:'c2'},
  {id:'p4',endCustomerId:'X',commessaId:'c3'}
];
const worklogs = [
  {id:'1',date:'2026-01-03',projectId:'p1',commessaId:'c1',minutes:60,minutesFinal:30,billable:true,invoiceId:'f1'},
  {id:'2',date:'2026-01-08',projectId:'p1',commessaId:'c1',minutes:120,minutesFinal:0,billable:true},
  {id:'3',date:'2026-01-11',projectId:'p2',commessaId:'c1',minutes:30,billable:true,invoiceId:''},
  {id:'4',date:'2026-01-13',projectId:'p2',commessaId:'c1',minutes:60,minutesFinal:30,billable:false,invoiceId:'f2'},
  {id:'5',date:'2026-01-14',projectId:'p3',commessaId:'c2',minutes:90,minutesFinal:120,billable:true},
  {id:'6',date:'2026-01-15',projectId:'p4',commessaId:'c3',minutes:15,minutesFinal:20,billable:true},
  {id:'7',date:'2025-12-31',projectId:'p1',commessaId:'c1',minutes:240,billable:true},
];
const compute = (overrides = {}) => M.compute({
  projects, customers, worklogs, start:'2026-01-01', end:'2026-01-31', ...overrides
});

test('clienti finali: filtra per progetto, non per cliente intestatario della commessa', () => {
  const res = compute({customerFilter:'customer:A'});
  assert.deepEqual(res.filteredWorklogs.map(x=>x.id), ['1','2']);
  assert.equal(res.totals.tot, 180);
  assert.equal(res.totals.totFinal, 30);
  assert.equal(res.totals.invoiced, 60);
  assert.equal(res.totals.invoicedFinal, 30);
  assert.equal(res.totals.pending, 120);
  assert.equal(res.totals.pendingFinal, 0);
});
test('minutesFinal zero resta zero, non diventa minuti commessa', () => {
  assert.equal(M.minutesFinal({minutes:120,minutesFinal:0}),0);
  assert.equal(M.minutesFinal({minutes:120,minutesFinal:'0'}),0);
});
test('minutesFinal assente mantiene il fallback su minutes', () => {
  assert.equal(M.minutesFinal({minutes:95}),95);
  assert.equal(M.minutesFinal({minutes:95,minutesFinal:''}),95);
});
test('cliente Beta: un worklog fatturato non fatturabile non riduce il da fatturare', () => {
  const res = compute({customerFilter:'customer:B'});
  assert.equal(res.totals.bill,30);
  assert.equal(res.totals.invoiced,60);
  assert.equal(res.totals.pending,30);
  assert.equal(res.totals.pendingFinal,30);
});
test('non assegnati e riferimento cliente inesistente restano separati dai clienti noti', () => {
  const res = compute({customerFilter:M.UNASSIGNED});
  assert.deepEqual(res.filteredWorklogs.map(x=>x.id),['5','6']);
  assert.equal(res.totals.pendingFinal,140);
  assert.equal(res.withoutCustomerCount,2);
});
test('nessun worklog viene sommato due volte filtrando tutti i clienti', () => {
  const res = compute();
  assert.equal(res.totals.worklogsCount,6);
  assert.equal(res.rows.reduce((acc,r) => acc + r.worklogsCount,0),6);
  assert.equal(res.totals.pending,120 + 30 + 90 + 15);
  assert.equal(res.totals.pendingFinal,0 + 30 + 120 + 20);
});
test('filtro temporale esclude altre annualità', () => {
  const res = compute({start:'2025-01-01',end:'2025-12-31'});
  assert.equal(res.totals.worklogsCount,1);
  assert.equal(res.totals.bill,240);
});
test('opzioni ordinate e deduplicate, non includono clienti senza progetto', () => {
  assert.deepEqual(M.options(projects,customers),[
    {key:'customer:A', label:'Alfa'}, {key:'customer:B',label:'Beta'}
  ]);
});
test('clienti con zero ore producono zero senza attribuzioni fasulle', () => {
  const res = compute({customerFilter:'customer:C'});
  assert.equal(res.totals.worklogsCount,0);
  assert.deepEqual(res.rows,[]);
});
test('solo lettura: l aggregazione non modifica le entità input', () => {
  const before = JSON.stringify({projects,customers,worklogs});
  compute();
  assert.equal(JSON.stringify({projects,customers,worklogs}),before);
});
test('periodo giornaliero e filtro selezionato con ore 0 esplicite', () => {
  const r = compute({customerFilter:'customer:A',start:'2026-01-08',end:'2026-01-08'});
  assert.equal(r.totals.pending,120);
  assert.equal(r.totals.pendingFinal,0);
});
