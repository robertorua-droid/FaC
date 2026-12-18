// Step 10: regressione compilazione Cliente finale nel form Progetti.
// Usa un DOM jQuery minimo in memoria: nessuna scrittura Firebase.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const handlers = new Map();
const values = new Map();
const props = new Map();
const dataAttrs = new Map();
const document = { getElementById: () => ({}) };
const modalCalls = [];
const saved = [];
const store = {
  commesse: [
    { id: 'm1', billToCustomerId: 'A' },
    { id: 'm2', billToCustomerId: 'B' },
    { id: 'm3', billToCustomerId: '' },
    { id: 'm4', billToCustomerId: 'deleted' }
  ],
  customers: [{id:'A'}, {id:'B'}, {id:'C'}],
  projects: [
    {id:'10', commessaId:'m1', name:'Differente', endCustomerId:'C'},
    {id:'11', commessaId:'m1', name:'Coincidente', endCustomerId:'A'},
    {id:'12', commessaId:'m1', name:'Vuoto', endCustomerId:''}
  ]
};
function wrap(target) {
  const key = typeof target === 'string' ? target : target === document ? 'document' : target?.key || 'unknown';
  const wrapper = {
    val(...args) { if (!args.length) return values.get(key) ?? ''; values.set(key, String(args[0] ?? '')); return this; },
    text(v) { return this; },
    prop(name, v) { if (arguments.length === 1) return props.get(key + ':' + name) ?? false; props.set(key + ':' + name, v); return this; },
    is(v) { return this.prop('checked'); },
    data(name) { return dataAttrs.get(key+':'+name); },
    on(event, selectorOrHandler, maybeHandler) {
      handlers.set(key+':'+event+(typeof selectorOrHandler === 'string' ? ':'+selectorOrHandler : ''), maybeHandler || selectorOrHandler);
      return this;
    },
    trigger(event) { const fn = handlers.get(key+':'+event); if(fn) fn.call(this); return this; }
  };
  return wrapper;
}
const $ = wrap;
const context = {
  window: {},
  document, $, bootstrap: { Modal: { getOrCreateInstance: () => ({show(){modalCalls.push('show');}, hide(){modalCalls.push('hide');}}) } },
  getData: n => store[n] || [],
  getNextId: () => 99,
  saveDataToCloud: async (...args) => saved.push(args),
  deleteDataFromCloud: async () => {},
  renderProjectsPage:()=>{}, renderTimesheetPage:()=>{}, renderTimesheetExportPage:()=>{},
  alert:()=>{}, console
};
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/features/commesse/projects-module.js'), 'utf8'), context);
const mod = context.window.AppModules.projects;
mod.bind();
function emit(key, event, ...args) {
  const callback = handlers.get(key+':'+event+(args.length ? ':'+args[0] : ''));
  assert.ok(callback, `Evento ${key}:${event} registrato`);
  return callback.call(args.length ? {key:'action'} : wrap(key));
}
function changeCommessa(id) { $('#project-commessa').val(id); emit('#project-commessa', 'change'); }
function editProject(id) {dataAttrs.set('action:id', id); emit('document', 'click', '.btn-edit-project');}
function newProject(filter='all') {$('#projects-commessa-filter').val(filter); emit('#btn-new-project', 'click');}

const cases = [
  ['vuoto -> propone', '', 'A', '', 'A'],
  ['uguale al vecchio -> segue', 'A', 'B', 'A', 'B'],
  ['cliente diverso -> preserva', 'A', 'B', 'C', 'C'],
  ['senza nuovo cliente -> svuota default', 'A', '', 'A', ''],
  ['senza nuovo cliente -> preserva manuale', 'A', '', 'C', 'C'],
  ['nuova commessa con cliente vuoto -> nessuno', '', '', '', ''],
  ['manualmente cancellato -> nuovo default', 'A', 'B', '', 'B'],
  ['non usare il precedente come default implicito', '', 'B', 'C', 'C']
];
for(const [name, prev, next, cur, expected] of cases) {
  assert.equal(mod.suggestEndCustomer(prev, next, cur), expected, name);
  console.log('PASS helper:', name);
}
newProject('m1'); assert.equal($('#project-endCustomer').val(),'A'); console.log('PASS nuovo con filtro commessa');
changeCommessa('m2'); assert.equal($('#project-endCustomer').val(),'B'); console.log('PASS cambio commessa con cliente auto');
$('#project-endCustomer').val('C'); changeCommessa('m1'); assert.equal($('#project-endCustomer').val(),'C'); console.log('PASS scelta manuale protetta');
newProject(); assert.equal($('#project-endCustomer').val(),''); changeCommessa('m1'); assert.equal($('#project-endCustomer').val(),'A'); console.log('PASS nuovo senza filtro');
newProject('m4'); assert.equal($('#project-endCustomer').val(),''); console.log('PASS cliente cancellato non proposto');
editProject('10'); assert.equal($('#project-endCustomer').val(),'C'); changeCommessa('m2'); assert.equal($('#project-endCustomer').val(),'C'); console.log('PASS edit divergente');
editProject('11'); assert.equal($('#project-endCustomer').val(),'A'); changeCommessa('m2'); assert.equal($('#project-endCustomer').val(),'B'); console.log('PASS edit coincidente');
editProject('12'); assert.equal($('#project-endCustomer').val(),''); console.log('PASS edit vuoto invariato');
changeCommessa('m2'); assert.equal($('#project-endCustomer').val(),'B'); console.log('PASS edit vuoto dopo cambio');
editProject('12'); assert.equal($('#project-endCustomer').val(),''); console.log('PASS riapertura edit non retroattiva');
$('#project-name').val('Vuoto');
(async ()=>{
  await emit('#project-save-btn','click');
  assert.equal(saved.length, 1);
  assert.equal(saved[0][0], 'projects');
  assert.equal(saved[0][1].endCustomerId, '');
  assert.equal(saved[0][2], '12');
  console.log('PASS salvataggio edit senza cambio: campo conservato vuoto');
  console.log('OK: 8 casi helper + 10 casi flusso form');
})().catch(err=>{console.error(err); process.exitCode = 1;});
