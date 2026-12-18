/* FAC V.13.20_step 13 — Registro F24: preset leggibili (solo UI Forfettario). */
(function (window) {
  'use strict';
  var editId = '', season = 'jul', busy = false;
  var engine = function () { return window.F24Register; };
  function escapeHtml(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (x) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]; }); }
  function eu(n) { return (Number(n) || 0).toLocaleString('it-IT', {minimumFractionDigits:2,maximumFractionDigits:2}); }
  function company() { return getData('companyInfo') || {}; }
  function reg() { return engine().register(company()); }
  function options(selected) {
    return Object.entries(engine().KINDS).map(function (e) { return '<option value="' + e[0] + '" ' + (e[0] === selected ? 'selected' : '') + '>' + escapeHtml(e[1].label) + '</option>'; }).join('');
  }
  function rowHtml(line) {
    var r = line || {}, y = Number(r.refYear) || new Date().getFullYear();
    return '<tr class="f24-entry-line"><td><input aria-label="Codice" class="form-control form-control-sm f24-code" maxlength="8" value="' + escapeHtml(r.code || '') + '" placeholder="1790 / PXX"></td>' +
      '<td><select class="form-select form-select-sm f24-kind" aria-label="Tipologia F24">' + options(r.kind || 'other') + '</select></td>' +
      '<td><input type="number" class="form-control form-control-sm f24-year" aria-label="Anno di riferimento" min="2000" max="2100" value="' + y + '"></td>' +
      '<td><input class="form-control form-control-sm f24-period-from" aria-label="Periodo da (MM/AAAA)" value="' + escapeHtml(r.periodFrom || '') + '" placeholder="MM/AAAA" maxlength="7"></td>' +
      '<td><input class="form-control form-control-sm f24-period-to" aria-label="Periodo a (MM/AAAA)" value="' + escapeHtml(r.periodTo || '') + '" placeholder="MM/AAAA" maxlength="7"></td>' +
      '<td><input type="text" inputmode="decimal" class="form-control form-control-sm f24-amount" aria-label="Importo F24" value="' + (r.amount === undefined ? '' : escapeHtml(String(r.amount))) + '" placeholder="0,00"></td>' +
      '<td><button class="btn btn-sm btn-outline-danger f24-remove-line" type="button" title="Elimina riga">×</button></td></tr>';
  }
  // Evidenzia solo il modello mostrato; nessun effetto su importi, salvataggi o riconciliazione.
  function highlightPreset(which) {
    $('#f24-register-page .f24-preset').each(function () {
      var selected = $(this).attr('data-season') === which;
      $(this).toggleClass('is-selected', selected).attr('aria-pressed', selected ? 'true' : 'false');
    });
  }
  function preset(which) {
    var y = Number($('#f24-payyear').val()) || new Date().getFullYear();
    var rows = which === 'nov' ? [
      {kind:'imp_a2',code:'1791',refYear:y}, {kind:'inps_a2',code:'PXX',refYear:y}
    ] : [
      {kind:'imp_a1',code:'1790',refYear:y}, {kind:'inps_a1',code:'PXX',refYear:y}, {kind:'inps_saldo',code:'PXX',refYear:y-1}
    ];
    $('#f24-rows-body').html(rows.map(rowHtml).join('')); season = which; highlightPreset(which);
  }
  function reset(which) {
    editId = '';
    $('#f24-edit-title').text('Nuovo F24');
    $('#f24-save').text('Registra F24');
    $('#f24-due-date, #f24-paid-date, #f24-notes').val('');
    $('#f24-status').val('planned'); $('#f24-paid-date').prop('disabled', true);
    $('#f24-payyear').val(String(new Date().getFullYear()));
    preset(which || 'jul');
    $('#f24-cancel').addClass('d-none');
  }
  function formRead() {
    var rows = [];
    $('#f24-rows-body .f24-entry-line').each(function () {
      var $r = $(this);
      rows.push({code:$r.find('.f24-code').val(),kind:$r.find('.f24-kind').val(),refYear:$r.find('.f24-year').val(),periodFrom:$r.find('.f24-period-from').val(),periodTo:$r.find('.f24-period-to').val(),amount:$r.find('.f24-amount').val()});
    });
    return engine().validate({id:editId,season:season,dueDate:$('#f24-due-date').val(),paidDate:$('#f24-paid-date').val(),status:$('#f24-status').val(),notes:$('#f24-notes').val(),rows:rows});
  }
  function recordTotal(r) { return (r.rows || []).reduce(function (n, v) { return n + (Number(v.amount) || 0); }, 0); }
  function duplicateRecords(records, item) {
    return records.some(function (r) { return r.id !== item.id && engine().fingerprint(r) === engine().fingerprint(item); });
  }
  async function persist(records, enabled) {
    if (busy) return false;
    busy = true;
    try {
      var c = company(), old = reg();
      var next = {linked: enabled === undefined ? old.linked : enabled, records: records, managedSlots: old.managedSlots};
      var patch = {f24Register: next};
      if (next.linked) {
        var derived = engine().fiscalPatch(c, records, old.managedSlots);
        next.managedSlots = derived.managedSlots;
        patch.taxAdjustmentsByYear = derived.taxAdjustmentsByYear;
      }
      if (typeof saveDataToCloud !== 'function') { alert('Salvataggio cloud non disponibile.'); return false; }
      await saveDataToCloud('companyInfo', patch);
      // saveDataToCloud gestisce internamente gli errori: verifichiamo il dato in memoria.
      var now = engine().register(company());
      if (now.linked !== next.linked || JSON.stringify(now.records) !== JSON.stringify(records)) {
        alert('Salvataggio non confermato: verifica la connessione.'); return false;
      }
      render();
      return true;
    } catch (e) { alert('Errore F24: ' + e.message); return false; }
    finally { busy = false; }
  }
  function render() {
    var $out = $('#f24-register-page'); if (!$out.length) return;
    var cap = getTaxRegimeCapabilities(company());
    if (!cap.canUseLmSimulation) { $out.html('<div class="alert alert-info">Registro F24 disponibile solo per il regime Forfettario.</div>'); return; }
    if (!engine()) { $out.html('<div class="alert alert-danger">Modulo Registro F24 non disponibile.</div>'); return; }
    var r = reg(), t = engine().totals(r.records);
    var sorted = r.records.slice().sort(function (a,b) { return String(b.dueDate).localeCompare(String(a.dueDate)); });
    var tr = sorted.map(function (item) {
      return '<tr><td>' + escapeHtml(item.dueDate) + '</td><td>' + (item.status === 'paid' ? '<span class="text-success">Pagato</span>' : '<span class="text-warning">Da pagare</span>') + '</td>' +
        '<td>' + escapeHtml((item.rows||[]).map(function (x) { return x.code + ' (' + x.refYear + ')'; }).join(', ')) + '</td><td class="text-end">€ ' + eu(recordTotal(item)) + '</td>' +
        '<td class="text-nowrap"><button class="btn btn-sm btn-outline-primary f24-edit" data-id="' + escapeHtml(item.id) + '">Modifica</button> <button class="btn btn-sm btn-outline-danger f24-delete" data-id="' + escapeHtml(item.id) + '">Elimina</button></td></tr>';
    }).join('');
    $out.html('<div class="alert alert-info small">Inserisci i dati esattamente come nell’F24 e indica <b>Pagato</b> soltanto dopo il versamento. La causale <b>PXX</b> deve essere classificata come acconto o saldo: il solo codice non basta. Registra gli importi <b>a debito</b>: i crediti compensati richiedono un controllo separato. Se una riga proposta non compare nel tuo F24, rimuovila con ×. Non vengono creati pagamenti bancari reali. Per LM35 è sempre necessaria la verifica del commercialista.</div>' +
      '<div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2"><h5 class="mb-0">Registro F24</h5><span class="badge ' + (r.linked ? 'bg-success' : 'bg-secondary') + '">' + (r.linked ? 'Collegato alla Fiscalità' : 'Non ancora collegato') + '</span></div>' +
      '<div class="border rounded p-3 mb-3"><h6>Modelli registrati</h6><div class="table-responsive"><table class="table table-sm table-striped"><thead><tr><th>Scadenza</th><th>Stato</th><th>Righe</th><th class="text-end">Totale</th><th>Azioni</th></tr></thead><tbody>' + (tr || '<tr><td colspan="5" class="text-muted">Nessun F24 registrato.</td></tr>') + '</tbody></table></div>' +
      '<div class="row g-2 small"><div class="col-md-4"><b>Totale F24 inseriti:</b> € ' + eu(sorted.reduce(function (a,x) {return a+recordTotal(x);},0)) + '</div><div class="col-md-4"><b>Di cui pagati:</b> € ' + eu(sorted.filter(function (x) {return x.status==='paid';}).reduce(function (a,x) {return a+recordTotal(x);},0)) + '</div><div class="col-md-4"><b>Da pagare:</b> € ' + eu(sorted.filter(function (x) {return x.status!=='paid';}).reduce(function (a,x) {return a+recordTotal(x);},0)) + '</div></div></div>' +
      '<div class="border rounded p-3 mb-3 f24-editor-panel"><h6 class="mb-3" id="f24-edit-title">Nuovo F24</h6><div class="f24-preset-strip mb-3"><div class="f24-preset-label">Precompilazione rapida</div><div class="f24-preset-actions" role="group" aria-label="Modelli guidati F24"><button type="button" class="f24-preset" data-season="jul" aria-pressed="false"><span class="f24-preset-name">Modello estivo</span><span class="f24-preset-description">1ª rata e saldi</span></button><button type="button" class="f24-preset" data-season="nov" aria-pressed="false"><span class="f24-preset-name">Modello novembre</span><span class="f24-preset-description">2ª rata</span></button></div><div class="f24-preset-help">Il modello propone solo le righe. Controlla sempre anno, codici e importi sul tuo F24.</div></div>' +
      '<div class="row g-2 mb-2"><div class="col-sm-3"><label class="form-label small">Anno F24</label><input id="f24-payyear" type="number" class="form-control" min="2000" max="2100" value="' + new Date().getFullYear() + '"></div><div class="col-sm-3"><label class="form-label small">Scadenza riportata nel modello</label><input id="f24-due-date" type="date" class="form-control"></div>' +
      '<div class="col-sm-3"><label class="form-label small">Stato</label><select id="f24-status" class="form-select"><option value="planned">Da pagare</option><option value="paid">Pagato</option></select></div><div class="col-sm-3"><label class="form-label small">Data effettiva pagamento (se nota)</label><input id="f24-paid-date" type="date" class="form-control"></div></div>' +
      '<div class="small text-muted mb-2">Anno di riferimento: per PXX saldo, indica l’anno precedente; per gli acconti indica l’anno per cui vengono versati. Per le righe INPS puoi copiare il periodo MM/AAAA dall’F24. La data pagamento può restare vuota se non conosci il giorno esatto.</div>' +
      '<div class="table-responsive"><table class="table table-sm"><thead><tr><th style="min-width:100px">Codice</th><th style="min-width:220px">Tipologia</th><th>Anno rifer.</th><th>Periodo da</th><th>Periodo a</th><th>Importo €</th><th></th></tr></thead><tbody id="f24-rows-body"></tbody></table></div>' +
      '<button class="btn btn-sm btn-outline-secondary" type="button" id="f24-add-line">+ Aggiungi riga</button><div class="mt-2"><label class="form-label small">Note</label><input type="text" class="form-control" id="f24-notes" maxlength="500" placeholder="Facoltativo: indicazioni commercialista"></div>' +
      '<div class="mt-3 d-flex gap-2"><button class="btn btn-primary" type="button" id="f24-save">Registra F24</button><button type="button" class="btn btn-outline-secondary d-none" id="f24-cancel">Annulla modifica</button></div></div>' +
      '<div class="border rounded p-3"><h6>Collegamento alla simulazione fiscale</h6><div class="small mb-2">' + (r.linked ? 'Attivo. Gli importi pagati vengono <b>sostituiti</b> nei rispettivi campi annuali, senza sommarli ai vecchi valori. Le righe da pagare non contano come versate.' : 'Prima registra i tuoi F24 già pagati, poi confronta i totali con i dati preesistenti e attiva il collegamento. <b>Nessun dato fiscale viene modificato finché non confermi.</b>') + '</div>' +
      '<div class="alert alert-warning small">Il collegamento riguarda acconti, saldo e contributi RR/PXX. Non valorizza automaticamente LM35, che richiede verifica della deducibilità. In caso di vecchi versamenti mancanti, non attivare il collegamento finché il Registro non è completo.</div>' +
      (r.linked ? '<div class="text-success small">Collegamento attivo. I campi gestiti dal Registro sono protetti nella simulazione.</div>' : '<button type="button" class="btn btn-outline-primary" id="f24-link">Confronta e attiva il collegamento</button>') +
      '</div>');
    reset('jul');
    // Bind solo alla pagina creata; evita eventi doppi a ogni render.
    $out.find('.f24-preset').on('click',function () {
      if (editId && !confirm('Abbandonare la modifica del modello F24 attuale?')) return;
      var y=$('#f24-payyear').val(), which=$(this).data('season');
      reset(which); $('#f24-payyear').val(y); preset(which);
    });
    $out.find('#f24-payyear').on('change',function () { if (!editId) preset(season); });
    $out.find('#f24-add-line').on('click',function () { $('#f24-rows-body').append(rowHtml({refYear:Number($('#f24-payyear').val())||new Date().getFullYear(),kind:'other'})); });
    $out.off('change', '.f24-kind').on('change','.f24-kind', function () { var k=engine().KINDS[$(this).val()]; if (k && k.code) $(this).closest('tr').find('.f24-code').val(k.code); });
    $out.off('click', '.f24-remove-line').on('click','.f24-remove-line',function () { $(this).closest('tr').remove(); });
    $out.find('#f24-status').on('change',function () { $('#f24-paid-date').prop('disabled',$(this).val()!=='paid').val(''); });
    $out.find('#f24-cancel').on('click',function () { reset('jul'); });
    $out.find('#f24-save').on('click', async function () {
      try {
        var x = formRead(), saved = reg().records.slice();
        if (!x.id) x.id = 'F24-' + Date.now().toString(36) + '-' + Math.floor(Math.random()*100000).toString(36);
        if (duplicateRecords(saved,x)) { alert('Questo F24 risulta già registrato con gli stessi dati e scadenza.'); return; }
        var ix = saved.findIndex(function (v) {return v.id===x.id;});
        if (ix >= 0) saved[ix]=x; else saved.push(x);
        if (await persist(saved)) { alert('F24 registrato. ' + (reg().linked ? 'Fiscalità aggiornata.' : 'Prima di usare il Registro come fonte fiscale, completa la riconciliazione.')); }
      } catch(e) { alert('Controlla F24: ' + e.message); }
    });
    $out.find('.f24-edit').on('click',function () {
      var id=$(this).attr('data-id'), x=reg().records.find(function (v) {return v.id===id;}); if (!x) return;
      editId=x.id; season=x.season; highlightPreset(season);
      $('#f24-payyear').val(String(x.rows[0] ? x.rows[0].refYear : new Date().getFullYear()));
      $('#f24-due-date').val(x.dueDate); $('#f24-paid-date').val(x.paidDate || ''); $('#f24-status').val(x.status); $('#f24-notes').val(x.notes || '');
      $('#f24-rows-body').html(x.rows.map(rowHtml).join('')); $('#f24-edit-title').text('Modifica F24'); $('#f24-save').text('Salva modifica'); $('#f24-cancel').removeClass('d-none');
      $('#f24-paid-date').prop('disabled',x.status!=='paid');
      $('#f24-edit-title')[0].scrollIntoView({block:'start',behavior:'smooth'});
    });
    $out.find('.f24-delete').on('click',async function () {
      var id=$(this).attr('data-id'), old=reg().records;
      if (!confirm('Eliminare questo F24? Se il Registro è collegato, verranno ricalcolati i valori fiscali.')) return;
      await persist(old.filter(function (v) { return v.id!==id; }));
    });
    $out.find('#f24-link').on('click',async function () {
      var x = reg(), check=engine().preview(company(),x.records);
      if (!x.records.length) { alert('Registra prima almeno un F24.'); return; }
      var diffs = check.differences;
      if (!diffs.length) { alert('Non ci sono ancora righe F24 pagate con classificazione fiscale riconosciuta.'); return; }
      var report=diffs.map(function(d) {return d.slot + ': attuale ' + (d.old == null ? 'non compilato' : eu(d.old)) + ' → registro ' + eu(d.next) + (d.same?' (uguale)':' (diverso)');}).join('\n');
      var warnings=diffs.filter(function(d){return d.old!==null && d.old!=='' && !d.same;});
      var msg='RICONCILIAZIONE F24 / FISCALITÀ\n\n'+report+'\n\n'+(warnings.length?'ATTENZIONE: '+warnings.length+' importi non coincidono con i campi esistenti. Verifica che il Registro contenga tutti i versamenti e non sia incompleto.\n\n':'')+'Attivando, i valori del Registro SOSTITUIRANNO i corrispondenti valori manuali; non saranno mai sommati. Confermi?';
      if (!confirm(msg)) return;
      if (await persist(x.records,true)) alert('Registro F24 collegato alla Fiscalità. Nessun importo duplicato.');
    });
  }
  window.F24RegisterUI = {render:render};
})(window);
