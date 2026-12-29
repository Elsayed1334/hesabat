/* سند — استيراد بيانات من Excel/CSV: أصناف، عملاء، موردين.
   بيقرأ ملف CSV (UTF-8 أو Excel المحفوظ كـCSV) ويعرض معاينة قبل الاستيراد. مفيش أي خدمة خارجية. */
(function () {
  var state = { kind: 'products', rows: [], header: [], errors: [], file: '' };

  function L(a, e) { return (window.lang === 'en') ? e : a; }
  function esc2(s) { return (typeof esc === 'function') ? esc(String(s)) : String(s); }
  function n0(x) { var v = parseFloat(String(x == null ? '' : x).replace(/[^\d.\-]/g, '')); return isFinite(v) ? v : 0; }

  var KINDS = [
    ['products', 'الأصناف', 'Items'],
    ['clients', 'العملاء', 'Customers'],
    ['suppliers', 'الموردين', 'Suppliers'],
    ['invoices', 'الفواتير', 'Invoices'],
    ['expcats', 'بنود المصروفات', 'Expense items']
  ];

  /* ---------- CSV ---------- */
  function parseCsv(text) {
    text = String(text || '').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    var rows = [], row = [], cur = '', q = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (q) {
        if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; }
        else cur += ch;
      } else {
        if (ch === '"') q = true;
        else if (ch === ',') { row.push(cur); cur = ''; }
        else if (ch === ';' && row.length === 0 && cur.indexOf(',') < 0) { row.push(cur); cur = ''; }
        else if (ch === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
        else cur += ch;
      }
    }
    row.push(cur);
    if (row.length > 1 || String(row[0]).trim()) rows.push(row);
    return rows.filter(function (r) { return r.some(function (c) { return String(c).trim(); }); });
  }

  var MAP = {
    products: {
      name: ['اسم الصنف', 'الصنف', 'الاسم', 'name', 'item', 'description'],
      code: ['الكود', 'كود', 'code', 'sku'],
      unit: ['الوحدة', 'unit', 'uom'],
      buy: ['سعر الشراء', 'التكلفة', 'buy', 'cost', 'purchase'],
      sell: ['سعر البيع', 'السعر', 'sell', 'price'],
      open: ['الكمية الافتتاحية', 'الكمية', 'open', 'qty', 'quantity', 'stock'],
      vatr: ['الضريبة', 'نسبة الضريبة', 'vat', 'tax'],
      barcode: ['الباركود', 'barcode']
    },
    clients: {
      name: ['الاسم', 'اسم العميل', 'name', 'customer', 'client'],
      phone: ['الهاتف', 'الجوال', 'phone', 'mobile', 'tel'],
      vat: ['الرقم الضريبي', 'vat', 'tax number']
    },
    suppliers: {
      name: ['الاسم', 'اسم المورد', 'name', 'supplier', 'vendor'],
      phone: ['الهاتف', 'الجوال', 'phone', 'mobile', 'tel'],
      vat: ['الرقم الضريبي', 'vat', 'tax number']
    },
    expcats: {
      name: ['البند', 'بند المصروف', 'اسم البند', 'البيان', 'الوصف', 'name', 'item', 'category', 'expense'],
      budget: ['الموازنة', 'مبلغ الموازنة', 'المبلغ', 'budget', 'amount']
    },
    invoices: {
      date: ['التاريخ', 'تاريخ الفاتورة', 'date'],
      no: ['رقم الفاتورة', 'الرقم', 'no', 'invoice no', 'number'],
      type: ['النوع', 'نوع الفاتورة', 'type'],
      party: ['العميل', 'المورد', 'اسم العميل', 'اسم المورد', 'party', 'customer', 'supplier', 'client'],
      item: ['الصنف', 'اسم الصنف', 'البيان', 'الوصف', 'item', 'description'],
      qty: ['الكمية', 'qty', 'quantity'],
      price: ['السعر', 'سعر الوحدة', 'price', 'unit price'],
      vat: ['الضريبة', 'نسبة الضريبة', 'vat', 'tax'],
      disc: ['الخصم', 'discount', 'disc']
    }
  };

  function norm(s) { return String(s || '').trim().toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه'); }

  function mapHeader(kind, header) {
    var m = MAP[kind], out = {};
    header.forEach(function (h, i) {
      var hn = norm(h);
      Object.keys(m).forEach(function (k) {
        if (out[k] !== undefined) return;
        if (m[k].some(function (alias) { return norm(alias) === hn || (hn && norm(alias).indexOf(hn) === 0 && hn.length > 2); })) out[k] = i;
      });
    });
    return out;
  }

  function view() {
    var el = document.getElementById('app'); if (!el) return;
    el.innerHTML = '<div class="row between" style="margin-bottom:8px"><h2 style="margin:0;font-size:17px">' + L('استيراد من Excel', 'Import from Excel') + '</h2>' +
      '<button class="btn sm" onclick="go(\'set\')">' + L('‹ رجوع', '‹ Back') + '</button></div>' +
      '<div class="card"><div class="hint">' + L('ارفع ملف Excel مباشرة (xlsx أو xls) أو CSV UTF-8. العمود الأول لازم يكون فيه أسماء الأعمدة (الاسم/الكود/سعر البيع…).', 'From Excel: File → Save as → CSV UTF-8. The first row must contain column names.') + '</div>' +
      '<div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap">' +
      KINDS.map(function (k) { return '<button class="chip ' + (state.kind === k[0] ? 'on' : '') + '" onclick="Importer.kind(\'' + k[0] + '\')">' + esc2(L(k[1], k[2])) + '</button>'; }).join('') +
      '</div>' +
      '<input id="impFile" type="file" accept=".csv,.xlsx,.xls,text/csv,text/plain,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel" style="margin-top:10px;font-size:13px" onchange="Importer.read(this)">' +
      '<div class="hint" id="impMsg" style="margin-top:6px"></div></div>' +
      '<div id="impPreview"></div>';
  }

  function kind(k) { state.kind = k; state.rows = []; state.header = []; state.errors = []; view(); }

  function isXlsx(name) { return /\.(xlsx|xlsm|xls)$/i.test(String(name || '')); }

  function rowsFromSheet(data) {
    if (!window.XLSX) throw new Error(L('مكتبة Excel مش محمّلة', 'The Excel library is not loaded'));
    var wb = XLSX.read(new Uint8Array(data), { type: 'array' });
    var ws = wb.Sheets[wb.SheetNames[0]];
    var aoa = XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' });
    return aoa.map(function (r) { return r.map(function (c) { return String(c == null ? '' : c).trim(); }); })
      .filter(function (r) { return r.some(function (c) { return c !== ''; }); });
  }

  function read(inp) {
    var f = inp && inp.files && inp.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      var rows;
      try {
        rows = isXlsx(f.name) ? rowsFromSheet(r.result) : parseCsv(r.result);
      } catch (e) {
        document.getElementById('impMsg').textContent = String(e.message || e);
        return;
      }
      if (!rows || !rows.length) { document.getElementById('impMsg').textContent = L('الملف فاضي', 'Empty file'); return; }
      state.header = rows[0];
      state.rows = rows.slice(1);
      state.file = f.name || '';
      var map = mapHeader(state.kind, state.header);
      if (state.kind === 'invoices' && map.party === undefined) {
        document.getElementById('impMsg').textContent = L('مالقيتش عمود العميل/المورد. الأعمدة اللي في الملف: ' + state.header.join(' · '), 'No party column found. Columns: ' + state.header.join(' · '));
        return;
      }
      if (state.kind !== 'invoices' && map.name === undefined) {
        document.getElementById('impMsg').textContent = L('مالقيتش عمود الأسماء. الأعمدة اللي في الملف: ' + state.header.join(' · '), 'No name column found. Columns: ' + state.header.join(' · '));
        return;
      }
      preview(map);
    };
    if (isXlsx(f.name)) r.readAsArrayBuffer(f); else r.readAsText(f, 'utf-8');
  }

  function groupInvoices(map) {
    var get = function (r, k) { return map[k] === undefined ? '' : String(r[map[k]] == null ? '' : r[map[k]]).trim(); };
    var groups = {}, order = [];
    state.rows.forEach(function (r, i) {
      var party = get(r, 'party');
      var tRaw = norm(get(r, 'type'));
      var type = /شراء|purch|bill/.test(tRaw) ? 'P' : 'S';
      var no = get(r, 'no') || ('IMP-' + (i + 2));
      var key = type + '|' + party + '|' + no;
      if (!groups[key]) { groups[key] = { type: type, party: party, no: no, date: get(r, 'date') || (typeof today === 'function' ? today() : ''), items: [] }; order.push(key); }
      var it = { d: get(r, 'item'), q: n0(get(r, 'qty')) || 1, p: n0(get(r, 'price')), vat: get(r, 'vat') ? n0(get(r, 'vat')) / 100 : null, disc: n0(get(r, 'disc')) };
      groups[key].items.push(it);
    });
    return order.map(function (k) { return groups[k]; });
  }

  function preview(map) {
    var out = document.getElementById('impPreview');
    if (state.kind === 'invoices') {
      var invs = groupInvoices(map);
      var parties = {};
      invs.forEach(function (x) { parties[norm(x.party)] = 1; });
      var known = {};
      (D.clients || []).forEach(function (c) { known[norm(c.name)] = 1; });
      (D.suppliers || []).forEach(function (c) { known[norm(c.name)] = 1; });
      var unknown = Object.keys(parties).filter(function (p) { return !known[p]; });
      var total = 0;
      invs.forEach(function (x) { x.items.forEach(function (i) { total += i.q * i.p * (1 + (i.vat === null ? 0 : i.vat)); }); });
      out.innerHTML = '<div class="card"><h3>' + L('معاينة الفواتير', 'Invoice preview') + '</h3>' +
        '<div class="row between"><span>' + L('عدد الفواتير', 'Invoices') + '</span><b>' + invs.length + '</b></div>' +
        '<div class="row between" style="border-top:1px solid var(--line);padding-top:6px;margin-top:6px"><span>' + L('إجمالي البنود', 'Lines') + '</span><b>' + state.rows.length + '</b></div>' +
        '<div class="row between"><span>' + L('إجمالي القيمة (تقديري)', 'Estimated total') + '</span><b>' + (typeof f === 'function' ? f(total) : total) + '</b></div>' +
        (unknown.length ? '<div class="hint" style="color:#8a5a00;margin-top:8px">' + L('أطراف جديدة هتتضاف تلقائي: ', 'New parties will be created: ') + unknown.slice(0, 8).map(function (u) { return esc2(u); }).join(' · ') + (unknown.length > 8 ? ' …' : '') + '</div>' : '') +
        '<div class="hint" style="margin-top:6px">' + L('كل فاتورة بتتسجل غير مسددة، وتقدر تحصّلها بعد كده من شاشة التحصيل.', 'Each invoice is created unpaid; collect later from the collection screen.') + '</div>' +
        '<button class="btn" style="margin-top:10px" onclick="Importer.apply()">' + L('استيراد ' + invs.length + ' فاتورة', 'Import ' + invs.length + ' invoices') + '</button></div>';
      return;
    }
    var rows = state.rows.slice(0, 10);
    var get = function (r, k) { return map[k] === undefined ? '' : String(r[map[k]] == null ? '' : r[map[k]]).trim(); };
    out.innerHTML = '<div class="card"><h3>' + L('معاينة', 'Preview') + ' — ' + state.rows.length + ' ' + L('صف', 'rows') + '</h3>' +
      '<div class="tw"><table><tr>' + state.header.slice(0, 7).map(function (h) { return '<th>' + esc2(h) + '</th>'; }).join('') + '</tr>' +
      rows.map(function (r) { return '<tr>' + state.header.slice(0, 7).map(function (h, i) { return '<td>' + esc2(r[i] || '') + '</td>'; }).join('') + '</tr>'; }).join('') +
      '</table></div>' +
      '<div class="hint" style="margin-top:6px">' + L('الأعمدة المفهومة: ', 'Mapped: ') +
      Object.keys(map).map(function (k) { return k + '←' + esc2(state.header[map[k]]); }).join(' · ') + '</div>' +
      '<button class="btn" style="margin-top:10px" onclick="Importer.apply()">' + L('استيراد ' + state.rows.length + ' صف', 'Import ' + state.rows.length + ' rows') + '</button></div>';
  }

  function apply() {
    if (window.Roles && !Roles.guard('write')) return;
    var map = mapHeader(state.kind, state.header);
    if (state.kind === 'invoices') return applyInvoices(map);
    if (state.kind === 'expcats') return applyExpCats(map);
    var get = function (r, k) { return map[k] === undefined ? '' : String(r[map[k]] == null ? '' : r[map[k]]).trim(); };
    var added = 0, skipped = 0, bad = [];
    var list = D[state.kind] || (D[state.kind] = []);
    var seen = {};
    list.forEach(function (x) { seen[norm(x.name)] = 1; });
    state.rows.forEach(function (r, idx) {
      var name = get(r, 'name');
      if (!name) { bad.push(idx + 2); return; }
      if (seen[norm(name)]) { skipped++; return; }
      seen[norm(name)] = 1;
      if (state.kind === 'products') {
        list.push({
          id: 'p' + Date.now().toString(36) + String(idx),
          name: name,
          code: get(r, 'code'),
          unit: get(r, 'unit') || '',
          buy: n0(get(r, 'buy')),
          sell: n0(get(r, 'sell')),
          open: n0(get(r, 'open')),
          openCost: n0(get(r, 'buy')),
          openDate: (typeof today === 'function' ? today() : ''),
          vatr: get(r, 'vatr') ? n0(get(r, 'vatr')) / 100 : undefined,
          barcode: get(r, 'barcode')
        });
      } else {
        list.push({ id: 'c' + Date.now().toString(36) + String(idx), name: name, phone: get(r, 'phone'), vat: get(r, 'vat') });
      }
      added++;
    });
    if (window.save) window.save();
    if (window.Roles) Roles.log(L('استيراد', 'Import'), state.kind + ' +' + added);
    state.rows = []; state.header = [];
    view();
    if (typeof toast === 'function') toast(L('اتضاف ' + added + ' · اتخطى مكرر ' + skipped, 'Added ' + added + ' · skipped ' + skipped));
  }

  function applyExpCats(map) {
    var get = function (r, k) { return map[k] === undefined ? '' : String(r[map[k]] == null ? '' : r[map[k]]).trim(); };
    var cats = (typeof catsList === 'function') ? catsList() : (D.cats || (D.cats = (t('cats') || []).slice()));
    var seen = {};
    cats.forEach(function (c) { seen[norm(c)] = 1; });
    var month = (typeof budgetMonth === 'function') ? budgetMonth() : (new Date().getFullYear() + '-' + ('0' + (new Date().getMonth() + 1)).slice(-2));
    var added = 0, skipped = 0, budgets = 0;
    state.rows.forEach(function (r) {
      var name = get(r, 'name');
      if (!name) return;
      if (seen[norm(name)]) { skipped++; }
      else { cats.push(name); seen[norm(name)] = 1; added++; }
      var b = map.budget === undefined ? 0 : n0(get(r, 'budget'));
      if (b > 0) {
        D.budget = D.budget || {};
        var m = D.budget[month] || (D.budget[month] = {});
        if (!(name in m)) { m[name] = b; budgets++; }
      }
    });
    D.cats = cats;
    if (window.save) window.save();
    if (window.Roles) Roles.log(L('استيراد بنود', 'Import items'), '+' + added);
    state.rows = []; state.header = [];
    view();
    if (typeof toast === 'function') toast(L('اتضاف ' + added + ' بند · اتخطى مكرر ' + skipped + (budgets ? ' · موازنة ' + budgets + ' بند' : ''), 'Added ' + added + ' · skipped ' + skipped + (budgets ? ' · budget for ' + budgets : '')));
  }

  function applyInvoices(map) {
    var invs = groupInvoices(map);
    var added = 0, lines = 0;
    invs.forEach(function (x) {
      if (!x.party) return;
      var key = x.type === 'S' ? 'clients' : 'suppliers';
      var list = D[key] || (D[key] = []);
      var party = list.filter(function (p) { return norm(p.name) === norm(x.party); })[0];
      if (!party) { party = { id: 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: x.party, phone: '', vat: '' }; list.push(party); }
      var prods = D.products || [];
      var items = x.items.map(function (it) {
        var pid = '';
        if (it.d) {
          var p = prods.filter(function (pp) { return norm(pp.name) === norm(it.d) || (pp.code && norm(pp.code) === norm(it.d)); })[0];
          if (p) pid = p.id;
        }
        return { d: it.d || '', pid: pid, q: it.q, p: it.p, vat: it.vat === null ? vatR() : it.vat, wh: defWh(), f: 1, u: '' };
      });
      D.seq[x.type] = (D.seq[x.type] || 0) + 1;
      var no = x.no && !(D.invoices || []).some(function (i) { return String(i.no) === String(x.no); }) ? x.no : ((x.type === 'S' ? 'INV-' : 'BILL-') + String(D.seq[x.type]).padStart(4, '0'));
      D.invoices.push({ id: 'i' + Date.now().toString(36) + String(added), type: x.type, no: no, date: x.date, ts: (typeof nowISO === 'function' ? nowISO() : ''), party: party.id, items: items, paid: 0, pm: '', note: L('استيراد Excel', 'Excel import'), branch: D.co.branch });
      added++; lines += items.length;
    });
    if (window.save) window.save();
    if (window.Roles) Roles.log(L('استيراد فواتير', 'Invoice import'), '+' + added);
    state.rows = []; state.header = [];
    view();
    if (typeof toast === 'function') toast(L('اتضافت ' + added + ' فاتورة (' + lines + ' بند)', 'Added ' + added + ' invoices (' + lines + ' lines)'));
  }

  window.Importer = { view: view, kind: kind, read: read, apply: apply, parseCsv: parseCsv };
})();
