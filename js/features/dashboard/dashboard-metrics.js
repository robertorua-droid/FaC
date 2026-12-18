// DashboardMetrics — V.13.20_step 09
// Pure, read-only aggregations. A cliente finale is assigned by Progetto.endCustomerId,
// NOT inferred from the commessa's billToCustomerId (which can refer to a different customer).
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.DashboardMetrics = api;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : null), function () {
  'use strict';
  const ALL = 'all';
  const UNASSIGNED = '__unassigned__';
  const CUSTOMER_PREFIX = 'customer:';

  function minutes(wl) {
    return parseInt(wl && wl.minutes, 10) || 0;
  }
  function minutesFinal(wl) {
    if (wl && wl.minutesFinal != null && wl.minutesFinal !== '') {
      return parseInt(wl.minutesFinal, 10) || 0; // 0 is an intentional value
    }
    return minutes(wl);
  }
  function emptyTotals() {
    return { tot: 0, totFinal: 0, bill: 0, billFinal: 0,
      invoiced: 0, invoicedFinal: 0, pending: 0, pendingFinal: 0, worklogsCount: 0 };
  }
  function add(t, wl) {
    const main = minutes(wl);
    const fin = minutesFinal(wl);
    const billable = wl.billable !== false;
    const invoiced = !!wl.invoiceId;
    t.worklogsCount++;
    t.tot += main;
    t.totFinal += fin;
    if (billable) { t.bill += main; t.billFinal += fin; }
    if (invoiced) { t.invoiced += main; t.invoicedFinal += fin; }
    // Do not subtract all invoiced hours: non-billable hours can also have invoiceId.
    if (billable && !invoiced) { t.pending += main; t.pendingFinal += fin; }
  }
  function indexById(array) {
    return new Map((array || []).filter(Boolean).map(x => [String(x.id), x]));
  }
  function finalCustomerKey(wl, projectMap, customerMap) {
    const project = projectMap.get(String(wl.projectId == null ? '' : wl.projectId));
    const id = project && project.endCustomerId != null ? String(project.endCustomerId).trim() : '';
    return id && customerMap.has(id) ? CUSTOMER_PREFIX + id : UNASSIGNED;
  }
  function options(projects, customers) {
    const customerMap = indexById(customers);
    const found = new Map();
    (projects || []).forEach(p => {
      if (!p || p.endCustomerId == null) return;
      const id = String(p.endCustomerId).trim();
      const c = customerMap.get(id);
      if (id && c) found.set(CUSTOMER_PREFIX + id, String(c.name || ('Cliente #' + id)));
    });
    return Array.from(found, ([key, label]) => ({ key, label }))
      .sort((a, b) => a.label.localeCompare(b.label, 'it', { sensitivity: 'base' }));
  }
  function compute(input) {
    input = input || {};
    const projects = input.projects || [];
    const customers = input.customers || [];
    const projectMap = indexById(projects);
    const customerMap = indexById(customers);
    const filter = String(input.customerFilter || ALL);
    const start = input.start || '0000-01-01';
    const end = input.end || '9999-12-31';
    const allInPeriod = (input.worklogs || []).filter(wl => wl && typeof wl.date === 'string'
      && wl.date >= start && wl.date <= end);
    const customerRows = new Map();
    const filteredWorklogs = [];
    const totals = emptyTotals();
    let withoutCustomerCount = 0;

    allInPeriod.forEach(wl => {
      const customerKey = finalCustomerKey(wl, projectMap, customerMap);
      if (customerKey === UNASSIGNED) withoutCustomerCount++;
      let row = customerRows.get(customerKey);
      if (!row) {
        const customer = customerKey === UNASSIGNED ? null : customerMap.get(customerKey.slice(CUSTOMER_PREFIX.length));
        row = { key: customerKey, label: customer ? String(customer.name || 'Cliente senza nome') : 'Senza cliente finale', ...emptyTotals() };
        customerRows.set(customerKey, row);
      }
      add(row, wl);
      if (filter === ALL || filter === customerKey) {
        filteredWorklogs.push(wl);
        add(totals, wl);
      }
    });
    const rows = Array.from(customerRows.values())
      .filter(r => filter === ALL || r.key === filter)
      .sort((a, b) => a.key === UNASSIGNED ? 1 : (b.key === UNASSIGNED ? -1 : a.label.localeCompare(b.label, 'it', { sensitivity: 'base' })));

    return { rows, totals, filteredWorklogs, withoutCustomerCount,
      allInPeriodCount: allInPeriod.length, options: options(projects, customers), filter };
  }
  return { ALL, UNASSIGNED, CUSTOMER_PREFIX, minutes, minutesFinal, emptyTotals, finalCustomerKey, options, compute };
});
