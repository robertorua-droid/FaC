// DOM-light smoke test for Dashboard rendering; no Firebase or network required.
// node tests/dashboard-render-smoke.node.cjs <optional path to an existing backup>
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const M = require('../js/features/dashboard/dashboard-metrics.js');
const backup = process.argv[2] ? JSON.parse(fs.readFileSync(process.argv[2], 'utf8')) : {
 customers:[{id:'A',name:'Cliente A'}],projects:[{id:'P',endCustomerId:'A'}],
 commesse:[{id:'C',name:'Commessa test',billToCustomerId:'A'}],
 worklogs:[{id:'1',date:'2026-03-15',projectId:'P',commessaId:'C',minutes:90,minutesFinal:90,billable:true}]
};
class FakeOption {
 constructor(){this.value='';this.label=''}
 val(v){if(v===undefined)return this.value;this.value=String(v);return this}
 text(v){if(v===undefined)return this.label;this.label=String(v);return this}
}
class FakeElement {
 constructor(v=''){this.selected=String(v);this.items=[];this.htmlValue=''}
 val(v){if(v===undefined)return this.selected;this.selected=String(v);return this}
 text(){const o=this.items.find(x=>x.value===this.selected);return o ? o.label : ''}
 empty(){this.items=[];this.selected='';return this}
 append(o){this.items.push(o);if(this.items.length===1)this.selected=o.value;return this}
 find(selector){if(selector==='option')return {toArray:()=>this.items,length:this.items.length};
  if(selector==='option:selected')return {text:()=>this.text(),length:this.items.some(x=>x.value===this.selected)?1:0};
  const match=selector.match(/^option\[value="(.*)"\]$/);const options=match?this.items.filter(x=>x.value===match[1]):[];
  return {length:options.length,toArray:()=>options};}
 show(){return this} hide(){return this}
 html(v){if(v===undefined)return this.htmlValue;this.htmlValue=String(v);return this}
}
const el = new Map([
 ['#dash-year',new FakeElement('2026')],['#dash-month',new FakeElement('03')],
 ['#dash-mode',new FakeElement('year')],['#dash-end-customer',new FakeElement('all')],
 ['#dash-month-wrap',new FakeElement()],['#dashboard-container',new FakeElement()]
]);
function $(selector){if(selector==='<option>')return new FakeOption();if(selector==='#dash-end-customer option:selected')return {text:()=>el.get('#dash-end-customer').text(),length:1};const x=el.get(selector);
 if(x){x.length=1;return x;}return {length:0};}
const env={window:{},$,
 DashboardMetrics:M,
 getData:k=>backup[k] || [],
 getCurrentCompanyInfo:()=>({}),getTaxRegimeCapabilities:()=>({canUseLmSimulation:false}),
 escapeHtml:value=>String(value==null?'':value).replace(/[&<>"']/g, m=>({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m]),
 console,Date,Map,Set};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../js/ui/dashboard-render.js'),'utf8'),env);
env.window.renderDashboardPage();
const all=el.get('#dashboard-container').html();
assert.match(all,/Ore da fatturare/);
assert.match(all,/Riepilogo ore per Cliente finale/);
if (M.compute({worklogs:backup.worklogs,projects:backup.projects,customers:backup.customers,start:'2026-01-01',end:'2026-12-31'}).withoutCustomerCount) assert.match(all,/Senza cliente finale/);
assert.match(all,/Ore già fatturate/);
assert.match(all,/Ore da fatturare/);
assert.equal(el.get('#dash-end-customer').items.some(x=>x.value===M.UNASSIGNED),true);
const opts=el.get('#dash-end-customer').items.filter(x=>x.value.startsWith('customer:'));
assert.ok(opts.length>0, 'at least one project has a cliente finale');
el.get('#dash-end-customer').val(opts[0].value);
env.window.renderDashboardPage();
const filtered=el.get('#dashboard-container').html();
assert.match(filtered,/Ore timesheet totali \(cliente finale\)/);
assert.ok(filtered.includes('Cliente finale: <strong>'+opts[0].label+'</strong>'));
assert.equal(el.get('#dash-end-customer').val(),opts[0].value,'filter preserved after redraw');
el.get('#dash-mode').val('month');
env.window.renderDashboardPage();
assert.match(el.get('#dashboard-container').html(),/Dettaglio Giornaliero/);
console.log('PASS dashboard render integration: all / specific customer / monthly period / preserved filter');
