(function () {
  'use strict';
  const h = window.TestHarness;
  const M = window.DashboardMetrics;
  const customers = [{id:'A', name:'Cliente Alfa'}, {id:'B', name:'Cliente Beta'}];
  const projects = [{id:'p1',endCustomerId:'A'}, {id:'p2',endCustomerId:'B'}, {id:'p3',endCustomerId:''}];
  const worklogs = [
    {date:'2026-03-01',projectId:'p1',minutes:60,minutesFinal:0,billable:true,invoiceId:'f1'},
    {date:'2026-03-02',projectId:'p1',minutes:120,minutesFinal:90,billable:true},
    {date:'2026-03-03',projectId:'p2',minutes:90,billable:false,invoiceId:'f2'},
    {date:'2026-03-04',projectId:'p3',minutes:60,minutesFinal:45,billable:true},
    {date:'2025-03-04',projectId:'p1',minutes:300,billable:true}
  ];
  const calc = filter => M.compute({projects,customers,worklogs,
    start:'2026-01-01',end:'2026-12-31',customerFilter:filter||M.ALL});
  h.test('Filtro Cliente finale mantiene solo le ore del progetto assegnato', function(){
    const r=calc('customer:A');
    h.assertEqual(r.totals.worklogsCount,2);
    h.assertEqual(r.totals.tot,180);
    h.assertEqual(r.totals.totFinal,90);
  });
  h.test('Minuti CF=0 restano zero',function(){
    h.assertEqual(M.minutesFinal({minutes:60,minutesFinal:0}),0);
  });
  h.test('Ore da fatturare: solo worklog fatturabile non collegato',function(){
    const r=calc('customer:A');
    h.assertEqual(r.totals.pending,120);
    h.assertEqual(r.totals.pendingFinal,90);
  });
  h.test('Worklog non fatturabile ma fatturato non genera saldo negativo',function(){
    const r=calc('customer:B');
    h.assertEqual(r.totals.invoiced,90);
    h.assertEqual(r.totals.pending,0);
  });
  h.test('Cliente finale non assegnato rimane visibile come categoria a parte',function(){
    const r=calc(M.UNASSIGNED);
    h.assertEqual(r.totals.pendingFinal,45);
    h.assertEqual(r.withoutCustomerCount,1);
  });
  h.run();
})();
