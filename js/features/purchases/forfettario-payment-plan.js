// V.13.20_step 12 — Gestione rate ESCLUSIVAMENTE Forfettario.
// Helper puro: non cambia gli oggetti o lo stato del regime Ordinario.
(function (root) {
  'use strict';
  function cents(value) {
    var s = String(value == null ? '' : value).trim().replace(/\s/g, '').replace(',', '.');
    if (!/^(?:\d+)(?:\.\d{1,2})?$/.test(s)) return NaN;
    return Math.round(Number(s) * 100);
  }
  function iso(s) { return /^\d{4}-\d{2}-\d{2}$/.test(String(s || '')) && !Number.isNaN(Date.parse(s + 'T12:00:00')) ? s : ''; }
  function normalize(rows) {
    return (Array.isArray(rows) ? rows : []).map(function (row, i) {
      var r = row && typeof row === 'object' ? row : {};
      return {id: String(r.id || 'rata-' + (i + 1)), dueDate: String(r.dueDate || ''), amount: Number(r.amount), paid: r.paid === true, paidDate: String(r.paidDate || '')};
    });
  }
  function summarize(rows, total) {
    var arr = normalize(rows), dueCents = 0, paidCents = 0;
    arr.forEach(function (r) {
      var amount = cents(r.amount);
      if (Number.isFinite(amount)) { dueCents += amount; if (r.paid) paidCents += amount; }
    });
    var totalCents = cents(total);
    var status = !arr.length ? 'Da Pagare' : (arr.every(function (r) { return r.paid; }) ? 'Pagata' : (arr.some(function (r) { return r.paid; }) ? 'Parzialmente pagata' : 'Da Pagare'));
    var open = arr.filter(function (r) { return !r.paid && iso(r.dueDate); }).sort(function (a,b) { return a.dueDate.localeCompare(b.dueDate); });
    return {status:status, total:totalCents/100, planned:dueCents/100, paid:paidCents/100, open:(dueCents-paidCents)/100, discrepancy:Number.isFinite(totalCents) ? (dueCents-totalCents)/100 : NaN, nextDue:open.length ? open[0].dueDate : '', count:arr.length};
  }
  function validate(rows, documentTotal) {
    var arr = normalize(rows), errors = [], ids = {};
    if (!arr.length) errors.push('Inserisci almeno una rata.');
    arr.forEach(function (r, i) {
      var n = i + 1;
      if (!iso(r.dueDate)) errors.push('Rata ' + n + ': data scadenza non valida.');
      if (!Number.isFinite(cents(r.amount)) || cents(r.amount) <= 0) errors.push('Rata ' + n + ': importo non valido.');
      if (ids[r.id]) errors.push('Identificativo rata duplicato.');
      ids[r.id] = true;
      if (r.paidDate && !iso(r.paidDate)) errors.push('Rata ' + n + ': data pagamento non valida.');
    });
    var summary = summarize(arr, documentTotal);
    if (!Number.isFinite(cents(documentTotal)) || cents(documentTotal) <= 0) errors.push('Totale fattura non valido.');
    if (Math.abs(Math.round(summary.discrepancy * 100)) > 1) errors.push('La somma delle rate deve coincidere con il totale fattura (tolleranza massima: 0,01 €).');
    return {ok:errors.length === 0, errors:errors, summary:summary};
  }
  function withStatus(p) {
    if (!p || !Array.isArray(p.installments) || !p.installments.length) return p;
    var out = Object.assign({}, p), s = summarize(out.installments, out.totaleDocumento != null ? out.totaleDocumento : out.total);
    out.status = s.status;
    return out;
  }
  var api = Object.freeze({cents:cents, normalize:normalize, summarize:summarize, validate:validate, withStatus:withStatus});
  root.ForfettarioPurchasePlan = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
