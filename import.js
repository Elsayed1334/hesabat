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
    ['suppliers', 'الموردين', 'Suppliers']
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
      '<div class="card"><div class="hint">' + L('من Excel: ملف ← حفظ باسم ← CSV UTF-8. العمود الأول لازم يكون فيه أسماء الأعمدة (الاسم/الكود/سعر البيع…).', 'From Excel: File → Save as → CSV UTF-8. The first row must contain column names.') + '</div>' +
      '<div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap">' +
      KINDS.map(function (k) { return '<button class="chip ' + (state.kind === k[0] ? 'on' : '') + '" onclick="Importer.kind(\'' + k[0] + '\')">' + esc2(L(k[1], k[2])) + '</button>'; }).join('') +
      '</div>' +
      '<input id="impFile" type="file" accept=".csv,text/csv,text/plain" style="margin-top:10px;font-size:13px" onchange="Importer.read(this)">' +
      '<div class="hint" id="impMsg" style="margin-top:6px"></div></div>' +
      '<div id="impPreview"></div>';
  }

  function kind(k) { state.kind = k; state.rows = []; state.header = []; state.errors = []; view(); }

  function read(inp) {
    var f = inp && inp.files && inp.files[0];
    if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      var rows = parseCsv(r.result);
      if (!rows.length) { document.getElementById('impMsg').textContent = L('الملف فاضي', 'Empty file'); return; }
      state.header = rows[0];
      state.rows = rows.slice(1);
      state.file = f.name || '';
      var map = mapHeader(state.kind, state.header);
      if (map.name === undefined) {
        document.getElementById('impMsg').textContent = L('مالقيتش عمود الأسماء. الأعمدة اللي في الملف: ' + state.header.join(' · '), 'No name column found. Columns: ' + state.header.join(' · '));
        return;
      }
      preview(map);
    };
    r.readAsText(f, 'utf-8');
  }

  function preview(map) {
    var out = document.getElementById('impPreview');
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

  window.Importer = { view: view, kind: kind, read: read, apply: apply, parseCsv: parseCsv };
})();
