// Step 14 — Elenco Documenti: ordinamento cronologico per entrambi i regimi.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const code = fs.readFileSync(path.join(root, 'js/ui/ui-render.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
let tests = 0;
function test(name, fn) { fn(); tests += 1; console.log('✓', name); }

function contextFor(regime, invoices, selectors = {}) {
  const rendered = [];
  const source = invoices.slice();
  const values = { '#invoice-year-filter': 'all', '#invoice-customer-filter': 'all', '#invoice-status-filter': 'all', '#invoice-search-filter': '', ...selectors };
  function $(selector) {
    if (selector === '#invoices-table-body') return { empty() { rendered.length = 0; return this; }, append(text) { rendered.push(text); return this; } };
    return { length: 1, val() { return values[selector]; } };
  }
  const sandbox = { window: {}, $, getData(key) { if (key === 'invoices') return source; if (key === 'customers') return [{ id: 'C1', name: 'Cliente Esempio' }]; if (key === 'companyInfo') return { taxRegime: regime }; return []; }, formatDateForDisplay(d) { return d || '-'; } };
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { filename: 'ui-render.js' });
  return { sandbox, source, rendered, render() { sandbox.renderInvoicesTable(); return rendered.map(row => ({ number: row.match(/<td class="fw-bold">([^<]*)<\/td>/)?.[1], date: row.match(/<td>(\d{4}-\d{2}-\d{2}|-)<\/td>/)?.[1] })); } };
}

const doc = (id, number, date, more = {}) => ({ id, number, date, customerId: 'C1', type: 'Fattura', status: 'Emessa', total: 99, ...more });
const docs = [
  doc('a', 'Z-2024-01', '2024-02-15'),
  doc('b', 'A-2026-02', '2026-05-03'),
  doc('c', 'Z-2025-97', '2025-11-20'),
  doc('d', 'A-2026-10', '2026-05-03'),
  doc('e', 'X-2027-01', '2027-01-02'),
  doc('f', 'SENZA', ''),
  doc('g', 'INVALIDA', '2026-02-31'),
  doc('h', 'Z-2026-99', '2026-04-15')
];

test('la data, non il prefisso, determina la priorità', () => {
  const c = contextFor('Ordinario', docs);
  assert.deepEqual(c.render().map(r => r.number).slice(0, 6), ['X-2027-01', 'A-2026-10', 'A-2026-02', 'Z-2026-99', 'Z-2025-97', 'Z-2024-01']);
});
test('stessa data: numero naturale decrescente (10 prima di 2)', () => {
  const c = contextFor('Ordinario', docs);
  assert.deepEqual(c.render().map(r => r.number).slice(1, 3), ['A-2026-10', 'A-2026-02']);
});
test('date assenti o non valide in fondo', () => {
  const c = contextFor('Forfettario', docs);
  assert.deepEqual(c.render().map(r => r.number).slice(-2), ['SENZA', 'INVALIDA'].sort((a,b)=>b.localeCompare(a,'it',{numeric:true,sensitivity:'base'})));
});
test('ordinamento identico per Ordinario e Forfettario', () => {
  assert.deepEqual(contextFor('Forfettario', docs).render(), contextFor('Ordinario', docs).render());
});
test('non muta l’array degli acquisti emessi salvato in memoria', () => {
  const c = contextFor('Forfettario', docs);
  const before = JSON.stringify(c.source);
  c.render();
  assert.equal(JSON.stringify(c.source), before);
});
test('filtro anno mantiene gli stessi documenti validi', () => {
  const c = contextFor('Ordinario', docs, {'#invoice-year-filter':'2026'});
  assert.deepEqual(c.render().map(r=>r.number), ['A-2026-10','A-2026-02','Z-2026-99','INVALIDA']);
});
test('filtro cliente e ricerca rimangono operativi', () => {
  const c = contextFor('Forfettario', docs, {'#invoice-search-filter':'Z-2025'});
  assert.deepEqual(c.render().map(r=>r.number), ['Z-2025-97']);
  const d = contextFor('Ordinario', docs, {'#invoice-customer-filter':'ALTRO'});
  assert.equal(d.render().length, 0);
});
test('interfaccia: colonne Tipo, Data, Numero, Cliente', () => {
  const section = html.split('<div class="content-section d-none" id="elenco-fatture">')[1].split('</thead>')[0];
  assert.match(section, /<th>Tipo<\/th>\s*<th>Data<\/th>\s*<th>Numero<\/th>\s*<th>Cliente<\/th>/);
  const fragment = code.slice(code.indexOf('const savedNetAmount = parseFloat(inv.nettoDaPagare)'), code.indexOf('function populateDropdowns()'));
  assert.ok(fragment.indexOf('${formatDateForDisplay(inv.date)}') < fragment.indexOf('${inv.number}'));
});
test('nuova versione e busting risorse HTML', () => {
  assert.match(html, /FAC - V\.13\.20_step 14/);
  assert.match(html, /js\/ui\/ui-render\.js\?v=13\.20-step14/);
});
console.log(`Elenco documenti step 14: ${tests} test superati`);
