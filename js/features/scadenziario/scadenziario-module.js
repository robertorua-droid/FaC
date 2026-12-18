// js/features/scadenziario/scadenziario-module.js

(function () {
  window.AppModules = window.AppModules || {};
  window.AppModules.scadenziario = window.AppModules.scadenziario || {};

  let _bound = false;

  function bind() {
    if (_bound) return;
    _bound = true;

    // SCADENZIARIO
    $('#scadenziario').on('change', '#scad-from, #scad-to, #scad-show-incassi, #scad-show-pagamenti, #scad-show-iva, #scad-show-iva-crediti, #scad-show-chiuse', function () {
      try {
        if (typeof renderScadenziarioPage === 'function') renderScadenziarioPage();
      } catch (e2) {}
    });

    $('#scadenziario-table-body').on('click', '.btn-scad-mark-invoice-paid', async function () {
      const id = $(this).attr('data-id');
      const invObjRaw = getData('invoices').find((i) => String(i.id) === String(id));
      const invObj = (window.DomainNormalizers && typeof window.DomainNormalizers.normalizeInvoiceStatusInfo === 'function') ? window.DomainNormalizers.normalizeInvoiceStatusInfo(invObjRaw) : invObjRaw;
      if (!invObj) return;
      if (invObj.isCreditNote === true || invObj.type === 'Nota di Credito') return;
      if (invObj.isPaid === true || invObj.status === 'Pagata') return;

      await saveDataToCloud('invoices', { status: 'Pagata' }, String(id));
      try {
        if (window.UiRefresh && typeof window.UiRefresh.refreshInvoicesAnalysisAndScadenziario === 'function') {
          window.UiRefresh.refreshInvoicesAnalysisAndScadenziario();
        } else if (window.UiRefresh && typeof window.UiRefresh.refreshSalesAndScadenziario === 'function') {
          window.UiRefresh.refreshSalesAndScadenziario();
        } else {
          if (typeof renderInvoicesTable === 'function') renderInvoicesTable();
          if (typeof renderScadenziarioPage === 'function') renderScadenziarioPage();
        }
      } catch (e2) {}
    });

    $('#scadenziario-table-body').on('click', '.btn-scad-toggle-installment', async function () {
      const forf = window.TaxRegimePolicy && window.TaxRegimePolicy.isForfettario(getData('companyInfo') || {});
      if (!forf || !window.ForfettarioPurchasePlan) return;
      const id = String($(this).attr('data-id') || '');
      const rateId = String($(this).attr('data-rate-id') || '');
      const original = (getData('purchases') || []).find(p => String(p.id) === id);
      if (!original || !Array.isArray(original.installments)) return;
      const plan = window.ForfettarioPurchasePlan;
      const installments = plan.normalize(original.installments);
      const rate = installments.find(r => r.id === rateId);
      if (!rate) return;
      const newPaid = !rate.paid;
      let paidDate = '';
      if (newPaid) {
        const suggested = new Date().toISOString().slice(0, 10);
        const entered = prompt('Data di pagamento della rata (AAAA-MM-GG); puoi lasciare vuoto se non nota:', suggested);
        if (entered === null) return;
        paidDate = String(entered).trim();
        if (paidDate && !/^\d{4}-\d{2}-\d{2}$/.test(paidDate)) { alert('Data non valida: usa AAAA-MM-GG.'); return; }
      } else if (!confirm('Rimettere questa singola rata nello stato Da pagare?')) return;
      rate.paid = newPaid;
      rate.paidDate = newPaid ? paidDate : '';
      const summary = plan.summarize(installments, original.totaleDocumento != null ? original.totaleDocumento : original.total);
      await saveDataToCloud('purchases', { ...original, installments: installments, status:summary.status,
        dataScadenza: summary.nextDue || original.dataScadenza }, id);
      if (window.UiRefresh && typeof window.UiRefresh.refreshPurchasesAnalysisAndScadenziario === 'function') {
        window.UiRefresh.refreshPurchasesAnalysisAndScadenziario();
      } else {
        if (typeof renderScadenziarioPage === 'function') renderScadenziarioPage();
        if (typeof renderPurchasesTable === 'function') renderPurchasesTable();
      }
    });

    $('#scadenziario-table-body').on('click', '.btn-scad-toggle-purchase-status', async function () {
      const id = $(this).attr('data-id');
      const p = getData('purchases').find((x) => String(x.id) === String(id));
      if (!p) return;
      if (window.TaxRegimePolicy && window.TaxRegimePolicy.isForfettario(getData('companyInfo') || {})
          && Array.isArray(p.installments) && p.installments.length) {
        alert('Per questa fattura modifica le singole rate.');
        return;
      }
      const newStatus = p.status === 'Pagata' ? 'Da Pagare' : 'Pagata';

      await saveDataToCloud('purchases', { ...p, status: newStatus }, String(id));
      try {
        if (window.UiRefresh && typeof window.UiRefresh.refreshPurchasesAnalysisAndScadenziario === 'function') {
          window.UiRefresh.refreshPurchasesAnalysisAndScadenziario();
        } else if (window.UiRefresh && typeof window.UiRefresh.refreshPurchasesAndAnalysis === 'function') {
          window.UiRefresh.refreshPurchasesAndAnalysis();
        } else {
          if (typeof renderPurchasesTable === 'function') renderPurchasesTable();
          if (typeof renderScadenziarioPage === 'function') renderScadenziarioPage();
        }
      } catch (e2) {}
    });
  }



    // Export CSV
    $('#scadenziario').on('click', '#scad-export-csv-btn', function () {
      try {
        const items = (window._lastScadenziarioItems || []).slice();
        if (!items.length) {
          alert('Nessun dato da esportare per il periodo selezionato.');
          return;
        }

        const from = String($('#scad-from').val() || '').trim();
        const to = String($('#scad-to').val() || '').trim();

        function cleanText(val) {
          return String(val ?? '').replace(/\r\n|\r|\n/g, ' ').replace(/\s+/g, ' ').trim();
        }
        function formatDateIT(dateStr) {
          const s = cleanText(dateStr);
          const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
          if (m) return `${m[3]}/${m[2]}/${m[1]}`;
          return s;
        }
        function escapeCsvField(val) {
          const s = String(val ?? '');
          if (/[";\n\r]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
          return s;
        }
        function downloadCsv(csvText, filename) {
          const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8' });
          const a = document.createElement('a');
          a.download = filename;
          a.href = URL.createObjectURL(blob);
          a.click();
          URL.revokeObjectURL(a.href);
        }

        const header = ['Date', 'Tipo', 'Soggetto', 'Documento', 'Importo', 'Stato'];
        const lines = [header.join(';')];

        items.forEach(it => {
          const amount = (typeof it.amount === 'number')
            ? it.amount.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
            : cleanText(it.amount);
          const row = [
            formatDateIT(it.date || ''),
            cleanText(it.kind || ''),
            cleanText(it.soggetto || ''),
            cleanText(it.doc || ''),
            amount,
            cleanText(it.status || '')
          ].map(escapeCsvField).join(';');
          lines.push(row);
        });

        const fn = `scadenziario_${from || 'da'}_${to || 'a'}.csv`.replace(/[^a-zA-Z0-9_\-\.]/g, '_');
        downloadCsv(lines.join('\r\n'), fn);
      } catch (e) {
        console.error('Export scadenziario CSV error:', e);
        alert('Errore export CSV.');
      }
    });
  window.AppModules.scadenziario.bind = bind;
})();
