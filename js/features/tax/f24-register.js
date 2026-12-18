/* FAC V.13.20_step 11 — Registro F24 guidato. Funzioni pure, nessuna migrazione automatica. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.F24Register = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var KINDS = {
    imp_a1: {code: '1790', label: 'Imposta sostitutiva - 1° acconto', section: 'lm', field: 'acconto1F24', sumField: 'accontiImpostaVersati'},
    imp_a2: {code: '1791', label: 'Imposta sostitutiva - 2° acconto', section: 'lm', field: 'acconto2F24', sumField: 'accontiImpostaVersati'},
    imp_saldo: {code: '1792', label: 'Imposta sostitutiva - saldo', section: 'lm', field: 'saldoF24'},
    inps_a1: {code: 'PXX', label: 'INPS PXX - 1° acconto', section: 'inps', field: 'acconto1F24', sumField: 'versatiAnno'},
    inps_a2: {code: 'PXX', label: 'INPS PXX - 2° acconto', section: 'inps', field: 'acconto2F24', sumField: 'versatiAnno'},
    inps_saldo: {code: 'PXX', label: 'INPS PXX - saldo', section: 'inps', field: 'saldoF24'},
    other: {code: '', label: 'Altro (solo registro / uscite)'}
  };
  function obj(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
  function clone(v) { return JSON.parse(JSON.stringify(v)); }
  function amount(v) {
    if (v === null || v === undefined || String(v).trim() === '') throw new Error('Indica un importo per ogni riga.');
    var s = String(v).trim().replace(/[\s\u00a0€]/g, '');
    if (!/^(?:\d+(?:[.,]\d{1,2})?|\d{1,3}(?:\.\d{3})+(?:,\d{1,2})?)$/.test(s)) throw new Error('Importo non valido: ' + v);
    if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
    var n = Number(s);
    if (!Number.isFinite(n) || n < 0 || n > 100000000) throw new Error('Importo fuori intervallo.');
    return Math.round(n * 100) / 100;
  }
  function iso(s, label, required) {
    if (!s && !required) return '';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) throw new Error(label + ': data non valida.');
    var d = new Date(s + 'T12:00:00Z');
    if (!Number.isFinite(d.getTime()) || d.toISOString().slice(0, 10) !== s) throw new Error(label + ': data non valida.');
    return s;
  }
  function register(company) {
    var r = obj(obj(company).f24Register);
    return {linked: r.linked === true, records: Array.isArray(r.records) ? r.records : [], managedSlots: Array.isArray(r.managedSlots) ? r.managedSlots : []};
  }
  function validate(input) {
    var r = obj(input), rows = r.rows;
    iso(r.dueDate, 'Scadenza F24', true);
    if (r.status !== 'paid' && r.status !== 'planned') throw new Error('Stato del pagamento non valido.');
    iso(r.paidDate || '', 'Data pagamento', false);
    if (r.status === 'planned' && r.paidDate) throw new Error('Un F24 da pagare non può avere data di pagamento.');
    if (!Array.isArray(rows) || !rows.length || rows.length > 30) throw new Error('Inserisci da 1 a 30 righe F24.');
    var cleaned = rows.map(function (line, i) {
      var l = obj(line), kind = String(l.kind || ''), refYear = Number(l.refYear), code = String(l.code || '').trim().toUpperCase();
      if (!KINDS[kind]) throw new Error('Riga ' + (i + 1) + ': scegli la tipologia.');
      if (!/^[A-Z0-9]{2,8}$/.test(code)) throw new Error('Riga ' + (i + 1) + ': codice tributo/causale non valido.');
      if (!Number.isInteger(refYear) || refYear < 2000 || refYear > 2100) throw new Error('Riga ' + (i + 1) + ': anno di riferimento non valido.');
      if (kind !== 'other' && code !== KINDS[kind].code) throw new Error('Riga ' + (i + 1) + ': ' + kind + ' richiede il codice ' + KINDS[kind].code + '.');
      if (kind === 'other' && ['1790','1791','1792','PXX'].includes(code)) throw new Error('Riga ' + (i + 1) + ': seleziona la tipologia fiscale per il codice ' + code + '.');
      var from = String(l.periodFrom || '').trim(), to = String(l.periodTo || '').trim();
      if ((from && !/^(0[1-9]|1[0-2])\/20\d{2}$/.test(from)) || (to && !/^(0[1-9]|1[0-2])\/20\d{2}$/.test(to))) {
        throw new Error('Riga ' + (i + 1) + ': periodo INPS deve essere MM/AAAA.');
      }
      if (from && to && Number(from.slice(3) + from.slice(0,2)) > Number(to.slice(3) + to.slice(0,2))) {
        throw new Error('Riga ' + (i + 1) + ': periodo finale precedente a quello iniziale.');
      }
      return {code: code, kind: kind, refYear: refYear, amount: amount(l.amount), periodFrom: from, periodTo: to};
    });
    if (cleaned.some(function (r) { return r.amount === 0; })) throw new Error('Una riga F24 non può avere importo zero.');
    return {id: String(r.id || ''), season: r.season === 'nov' ? 'nov' : r.season === 'jul' ? 'jul' : 'other', dueDate: r.dueDate,
      paidDate: r.status === 'paid' ? (r.paidDate || '') : '', status: r.status, notes: String(r.notes || '').trim().slice(0, 500), rows: cleaned};
  }
  function fingerprint(r) {
    var x = obj(r); return [x.dueDate, (x.rows || []).map(function (v) { return [v.code, v.kind, v.refYear, v.amount, v.periodFrom, v.periodTo].join(':'); }).sort().join('|')].join('|');
  }
  function totals(records) {
    var slotTotals = {}, annualKinds = {}, years = {}, paidCalendar = {}, cashDue = {}, cashPaid = {};
    (records || []).forEach(function (r) {
      if (!r || !Array.isArray(r.rows)) return;
      var total = r.rows.reduce(function (a, l) { return a + (Number(l.amount) || 0); }, 0);
      var dueYear = String(r.dueDate || '').slice(0, 4), paidYear = String(r.paidDate || r.dueDate || '').slice(0,4);
      if (/^\d{4}$/.test(dueYear)) cashDue[dueYear] = Math.round(((cashDue[dueYear] || 0) + total) * 100) / 100;
      if (r.status !== 'paid') return;
      if (/^\d{4}$/.test(paidYear)) cashPaid[paidYear] = Math.round(((cashPaid[paidYear] || 0) + total) * 100) / 100;
      r.rows.forEach(function (l) {
        var k = KINDS[l.kind]; if (!k || !k.section) return;
        var y = String(l.refYear); years[y] = true;
        var key = [y, k.section, k.field].join('/');
        slotTotals[key] = Math.round(((slotTotals[key] || 0) + l.amount) * 100) / 100;
        if (k.sumField) {
          var sy = [y, k.section, k.sumField].join('/');
          annualKinds[sy] = Math.round(((annualKinds[sy] || 0) + l.amount) * 100) / 100;
        }
        if (l.kind.indexOf('inps_') === 0 && /^\d{4}$/.test(paidYear)) {
          paidCalendar[paidYear] = Math.round(((paidCalendar[paidYear] || 0) + l.amount) * 100) / 100;
        }
      });
    });
    return {slots: Object.assign({}, slotTotals, annualKinds), paidCalendar: paidCalendar, cashDue: cashDue, cashPaid: cashPaid, years: Object.keys(years)};
  }
  // In versione linked i valori gestiti sono SOSTITUITI, mai sommati ai valori manuali.
  // managedSlots conserva anche i campi di righe successivamente eliminate / rimesse in bozza.
  function fiscalPatch(company, records, previousManaged) {
    var data = obj(company), years = clone(obj(data.taxAdjustmentsByYear)), t = totals(records);
    var keys = Array.from(new Set([].concat(previousManaged || [], Object.keys(t.slots))));
    keys.forEach(function (slot) {
      var parts = slot.split('/'); if (parts.length !== 3 || !/^\d{4}$/.test(parts[0]) || !['lm','inps'].includes(parts[1])) return;
      var y = parts[0], section = parts[1], field = parts[2];
      years[y] = obj(years[y]); years[y][section] = obj(years[y][section]);
      years[y][section][field] = Object.prototype.hasOwnProperty.call(t.slots, slot) ? t.slots[slot] : 0;
    });
    return {taxAdjustmentsByYear: years, managedSlots: keys, summary: t};
  }
  function preview(company, records) {
    var r = register(company), patch = fiscalPatch(company, records, r.managedSlots), before = obj(company.taxAdjustmentsByYear);
    var differences = patch.managedSlots.map(function (slot) {
      var p = slot.split('/'), y = obj(before[p[0]]), section = obj(y[p[1]]);
      var old = Object.prototype.hasOwnProperty.call(section, p[2]) ? section[p[2]] : null;
      var next = patch.taxAdjustmentsByYear[p[0]][p[1]][p[2]];
      return {slot: slot, old: old, next: next, same: old !== null && old !== '' && Number(old) === next};
    });
    return {differences: differences, patch: patch};
  }
  return {KINDS: KINDS, register: register, validate: validate, fingerprint: fingerprint, totals: totals, fiscalPatch: fiscalPatch, preview: preview, amount: amount};
});
