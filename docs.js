/* سند — مستندات المنشأة (تراخيص وسجلات) مع تنبيهات قبل الانتهاء.
   الصور بتتخزن في Firestore جوه sanad/{CID}/files/{id} كـbase64 (نفس طريقة مرفقات الفواتير) — بدون Storage وبدون أي باقة مدفوعة. */
(function () {
  var editing = null;
  var TYPES = [
    ['cr', 'سجل تجاري', 'Commercial registration'],
    ['mun', 'رخصة بلدية', 'Municipal licence'],
    ['cd', 'شهادة الدفاع المدني', 'Civil defence certificate'],
    ['zatca', 'شهادة زكاة وضريبة', 'Zakat & tax certificate'],
    ['gosi', 'شهادة التأمينات', 'GOSI certificate'],
    ['lease', 'عقد إيجار', 'Lease contract'],
    ['act', 'رخصة نشاط', 'Activity licence'],
    ['other', 'مستند آخر', 'Other document']
  ];
  var ALERTS = [30, 14, 3];

  function L(a, e) { return (window.lang === 'en') ? e : a; }
  function esc2(s) { return (typeof esc === 'function') ? esc(String(s)) : String(s); }
  function D0() { return window.D || {}; }
  function list() { var d = D0(); return d.docs || (d.docs = []); }
  function typeName(k) { for (var i = 0; i < TYPES.length; i++) if (TYPES[i][0] === k) return L(TYPES[i][1], TYPES[i][2]); return L('مستند', 'Document'); }
  function daysLeft(dateStr) {
    if (!dateStr) return null;
    var p = String(dateStr).split('-');
    if (p.length < 3) return null;
    var end = new Date(+p[0], +p[1] - 1, +p[2]);
    var t = new Date(); var now = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    return Math.round((end - now) / 86400000);
  }
  function expiring(within) {
    var out = [];
    list().forEach(function (x) { var d = daysLeft(x.expiry); if (d !== null && d <= (within || 30)) out.push({ d: x, days: d }); });
    out.sort(function (a, b) { return a.days - b.days; });
    return out;
  }
  function chip(days) {
    var bg = '#eef7f0', fg = '#0f7a4a', txt = L('فاضل ', '') + days + L(' يوم', ' days left');
    if (days < 0) { bg = '#fdeceb'; fg = '#b3261e'; txt = L('منتهي من ', 'Expired ') + Math.abs(days) + L(' يوم', ' days ago'); }
    else if (days <= 3) { bg = '#fdeceb'; fg = '#b3261e'; }
    else if (days <= 14) { bg = '#fff5e6'; fg = '#8a5a00'; }
    else if (days <= 30) { bg = '#fffbe6'; fg = '#7a6a00'; }
    return '<span style="background:' + bg + ';color:' + fg + ';border-radius:999px;padding:3px 9px;font-size:11.5px;font-weight:700;white-space:nowrap">' + esc2(txt) + '</span>';
  }

  function alertHtml() {
    var ex = expiring(30);
    if (!ex.length) return '';
    var expired = ex.filter(function (x) { return x.days < 0; }).length;
    var soon = ex.filter(function (x) { return x.days >= 0 && x.days <= 14; }).length;
    var txt = expired ? (L('منتهي: ', 'Expired: ') + expired + ' · ') : '';
    txt += soon ? (L('بينتهي خلال ١٤ يوم: ', 'Expiring within 14 days: ') + soon) : L('قرب ينتهي: ', 'Expiring soon: ') + ex.length;
    return '<div class="alert warn" onclick="go(\'docs\')"><b>' + L('مستندات المنشأة', 'Company documents') + '</b> — ' + esc2(txt) + ' · ' + esc2(ex[0].d.no || typeName(ex[0].d.type)) + ' (' + chip(ex[0].days).replace(/<[^>]+>/g, '') + ')</div>';
  }

  function view() {
    var el = document.getElementById('app'); if (!el) return;
    var arr = list().slice().sort(function (a, b) {
      var da = daysLeft(a.expiry), db = daysLeft(b.expiry);
      if (da === null && db === null) return 0;
      if (da === null) return 1;
      if (db === null) return -1;
      return da - db;
    });
    var h = '<div class="row between" style="margin-bottom:8px"><h2 style="margin:0;font-size:17px">' + L('مستندات المنشأة', 'Company documents') + '</h2>' +
      '<button class="btn sm" onclick="Docs.form()">' + L('+ مستند', '+ Document') + '</button></div>';
    var ex = expiring(30);
    if (ex.length) {
      h += '<div class="card" style="border-color:#f0d79a;background:#fffdf7">' +
        '<b>' + L('تنبيهات الانتهاء', 'Expiry alerts') + '</b>' +
        '<div class="hint" style="margin-top:4px">' + L('التنبيهات على ٣٠ و١٤ و٣ أيام قبل الانتهاء.', 'Alerts at 30, 14 and 3 days before expiry.') + '</div>' +
        ex.map(function (x) {
          return '<div class="row between" style="border-top:1px solid #f3e7c9;padding:7px 0"><span style="font-size:13px">' + esc2(typeName(x.d.type)) + (x.d.no ? ' · ' + esc2(x.d.no) : '') + '</span>' + chip(x.days) + '</div>';
        }).join('') + '</div>';
    }
    if (!arr.length) {
      h += '<div class="card"><div class="hint">' + L('مفيش مستندات مسجّلة. ضيف السجل التجاري والرخصة والدفاع المدني وشهادة الزكاة، وهننبّهك قبل انتهاء أي واحد فيهم.', 'No documents yet. Add your CR, licence, civil defence and zakat certificate, and we will alert you before any of them expires.') + '</div></div>';
    } else {
      h += '<div class="card">' + arr.map(function (x) {
        var d = daysLeft(x.expiry);
        return '<div class="row between" style="border-top:1px solid var(--line);padding:9px 0;align-items:flex-start">' +
          '<span><b style="font-size:13.5px">' + esc2(typeName(x.type)) + '</b>' +
          (x.no ? '<div class="hint">' + L('الرقم: ', 'No: ') + esc2(x.no) + (x.issuer ? ' · ' + esc2(x.issuer) : '') + '</div>' : (x.issuer ? '<div class="hint">' + esc2(x.issuer) + '</div>' : '')) +
          '<div class="hint">' + (x.issue ? L('إصدار ', 'Issued ') + esc2(x.issue) + ' · ' : '') + (x.expiry ? L('انتهاء ', 'Expires ') + esc2(x.expiry) : L('بدون تاريخ انتهاء', 'No expiry')) + '</div>' +
          '<div class="row" style="margin-top:5px;gap:6px">' + (d !== null ? chip(d) : '') +
          (x.fileId ? '<button class="btn sm" onclick="Docs.open(\'' + x.id + '\')">' + L('معاينة', 'Preview') + '</button>' : '') +
          '<button class="btn sm s" onclick="Docs.form(\'' + x.id + '\')">' + L('تعديل', 'Edit') + '</button>' +
          '<button class="btn sm d" onclick="Docs.del(\'' + x.id + '\')">' + L('حذف', 'Delete') + '</button></div></span></div>';
      }).join('') + '</div>';
    }
    h += '<div class="card" style="margin-top:10px"><div class="hint">' + L('الصور بتتصغّر تلقائي وتتخزن جوه حساب شركتك على قاعدة البيانات (بدون تخزين ملفات مدفوع). الحد ~٥٦٠ كيلوبايت بعد الضغط، والـPDF لحد ٤٠٠ كيلوبايت.', 'Images are compressed and stored inside your company data on the database (no paid file storage). Limit about 560 KB after compression; PDF up to 400 KB.') + '</div></div>';
    el.innerHTML = h;
  }

  function form(id) {
    editing = id || null;
    var x = id ? list().filter(function (d) { return d.id === id; })[0] : null;
    x = x || { type: 'cr', no: '', issuer: '', issue: '', expiry: '', fileId: '' };
    var el = document.getElementById('app'); if (!el) return;
    el.innerHTML = '<div class="row between" style="margin-bottom:8px"><h2 style="margin:0;font-size:17px">' + (editing ? L('تعديل مستند', 'Edit document') : L('مستند جديد', 'New document')) + '</h2>' +
      '<button class="btn sm" onclick="Docs.view()">' + L('‹ رجوع', '‹ Back') + '</button></div>' +
      '<div class="card">' +
      '<label style="font-size:12.5px;color:var(--muted)">' + L('نوع المستند', 'Document type') + '<select id="dc_type" class="inp" style="width:100%;margin-top:4px">' +
      TYPES.map(function (t) { return '<option value="' + t[0] + '"' + (x.type === t[0] ? ' selected' : '') + '>' + esc2(L(t[1], t[2])) + '</option>'; }).join('') + '</select></label>' +
      '<label style="font-size:12.5px;color:var(--muted);display:block;margin-top:8px">' + L('رقم المستند', 'Document number') + '<input id="dc_no" class="inp" style="width:100%;margin-top:4px" value="' + esc2(x.no || '') + '"></label>' +
      '<label style="font-size:12.5px;color:var(--muted);display:block;margin-top:8px">' + L('جهة الإصدار', 'Issued by') + '<input id="dc_issuer" class="inp" style="width:100%;margin-top:4px" value="' + esc2(x.issuer || '') + '"></label>' +
      '<div class="row" style="gap:8px;margin-top:8px"><label style="flex:1;font-size:12.5px;color:var(--muted)">' + L('تاريخ الإصدار', 'Issue date') + '<input id="dc_issue" type="date" class="inp" style="width:100%;margin-top:4px" value="' + esc2(x.issue || '') + '"></label>' +
      '<label style="flex:1;font-size:12.5px;color:var(--muted)">' + L('تاريخ الانتهاء', 'Expiry date') + '<input id="dc_expiry" type="date" class="inp" style="width:100%;margin-top:4px" value="' + esc2(x.expiry || '') + '"></label></div>' +
      '<div style="margin-top:10px;font-size:12.5px;color:var(--muted)">' + L('صورة أو PDF', 'Image or PDF') + '</div>' +
      '<input id="dc_file" type="file" accept="image/*,application/pdf" style="font-size:13px;margin-top:4px">' +
      '<div id="dc_filemsg" class="hint" style="margin-top:6px">' + (x.fileId ? L('في ملف محفوظ بالفعل — اختار ملف جديد لو عايز تستبدله.', 'A file is already saved — pick a new one to replace it.') : '') + '</div>' +
      '<button class="btn" style="margin-top:12px" onclick="Docs.save()">' + L('حفظ', 'Save') + '</button>' +
      '</div>';
  }

  var saving = false;
  async function save() {
    if (saving) return;
    if (window.Roles && !Roles.guard('write')) return;
    saving = true;
    var v = function (id) { var e = document.getElementById(id); return e ? String(e.value || '').trim() : ''; };
    var rec = {
      type: v('dc_type') || 'cr', no: v('dc_no'), issuer: v('dc_issuer'),
      issue: v('dc_issue'), expiry: v('dc_expiry')
    };
    if (!rec.no && !rec.expiry) { saving = false; return alert(L('أدخل رقم المستند أو تاريخ الانتهاء على الأقل', 'Enter at least a document number or expiry date')); }
    var inp = document.getElementById('dc_file');
    var f = inp && inp.files && inp.files[0];
    var btn = document.querySelector('#app .btn');
    try {
      if (f) {
        if (btn) btn.disabled = true;
        var msg = document.getElementById('dc_filemsg');
        if (msg) msg.textContent = L('بيتم الضغط والرفع…', 'Compressing and uploading…');
        var fid = await attUpload(f, 'doc');
        rec.fileId = fid;
        rec.fileName = f.name || '';
      }
    } catch (e) {
      if (btn) btn.disabled = false;
      var m2 = document.getElementById('dc_filemsg');
      if (m2) m2.textContent = String(e.message || e);
      saving = false;
      return;
    }
    var arr = list();
    if (editing) {
      var i = arr.findIndex(function (d) { return d.id === editing; });
      if (i >= 0) { var old = arr[i]; rec.fileId = rec.fileId || old.fileId; rec.fileName = rec.fileName || old.fileName; arr[i] = Object.assign(old, rec); }
    } else {
      rec.id = 'doc' + Date.now().toString(36);
      rec.ts = (typeof nowISO === 'function') ? nowISO() : new Date().toISOString();
      arr.push(rec);
    }
    window.save();
    if (window.Roles) Roles.log(L('مستند', 'Document'), typeName(rec.type) + ' ' + (rec.no || ''));
    editing = null;
    saving = false;
    view();
    if (typeof toast === 'function') toast(L('اتحفظ المستند', 'Document saved'));
  }

  function del(id) {
    if (window.Roles && !Roles.guard('write')) return;
    if (!confirm(L('تحذف المستند ده؟', 'Delete this document?'))) return;
    var arr = list();
    var i = arr.findIndex(function (d) { return d.id === id; });
    if (i < 0) return;
    var rec = arr[i];
    arr.splice(i, 1);
    window.save();
    if (rec.fileId) { try { SanadAuth.fs('DELETE', 'sanad/' + CID + '/files/' + rec.fileId); } catch (e) {} }
    view();
  }

  async function open(id) {
    var rec = list().filter(function (d) { return d.id === id; })[0];
    if (!rec || !rec.fileId) return;
    try {
      var d = await SanadAuth.fs('GET', 'sanad/' + CID + '/files/' + rec.fileId);
      if (!d || !d.fields || !d.fields.blob) return alert(L('الملف مش موجود', 'File missing'));
      var meta = {}; try { meta = JSON.parse((d.fields.data || {}).stringValue || '{}'); } catch (e) {}
      var bin = atob(d.fields.blob.stringValue), arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      var isPdf = /pdf/i.test(meta.type || '');
      var url = URL.createObjectURL(new Blob([arr], { type: meta.type || 'application/octet-stream' }));
      var ov = document.createElement('div');
      ov.style.cssText = 'position:fixed;inset:0;background:rgba(8,20,35,.85);z-index:9999;display:flex;flex-direction:column;padding:14px';
      ov.innerHTML = '<div class="row between" style="margin-bottom:8px"><b style="color:#fff;font-size:13.5px">' + esc2(typeName(rec.type)) + (rec.no ? ' · ' + esc2(rec.no) : '') + '</b>' +
        '<span class="row" style="gap:8px"><a class="btn sm" href="' + url + '" download="' + esc2(meta.name || ('doc-' + rec.id)) + '" style="text-decoration:none">' + L('تحميل', 'Download') + '</a>' +
        '<button class="btn sm d" id="dcClose">' + L('إغلاق', 'Close') + '</button></span></div>' +
        (isPdf ? '<iframe src="' + url + '" style="flex:1;border:0;background:#fff;border-radius:10px"></iframe>'
          : '<img src="' + url + '" style="max-width:100%;max-height:100%;object-fit:contain;margin:auto;border-radius:10px">');
      document.body.appendChild(ov);
      ov.addEventListener('click', function (e) { if (e.target === ov) { ov.remove(); URL.revokeObjectURL(url); } });
      ov.querySelector('#dcClose').addEventListener('click', function () { ov.remove(); URL.revokeObjectURL(url); });
    } catch (e) { alert(L('تعذر فتح الملف', 'Cannot open the file')); }
  }

  async function open2(fileId, label) {
    try {
      var d = await SanadAuth.fs('GET', 'sanad/' + CID + '/files/' + fileId);
      if (!d || !d.fields || !d.fields.blob) return alert(L('الملف مش موجود', 'File missing'));
      var meta = {}; try { meta = JSON.parse((d.fields.data || {}).stringValue || '{}'); } catch (e) {}
      var bin = atob(d.fields.blob.stringValue), arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      var isPdf = /pdf/i.test(meta.type || '');
      var url = URL.createObjectURL(new Blob([arr], { type: meta.type || 'application/octet-stream' }));
      var ov = document.createElement('div');
      ov.style.cssText = 'position:fixed;inset:0;background:rgba(8,20,35,.85);z-index:9999;display:flex;flex-direction:column;padding:14px';
      ov.innerHTML = '<div class="row between" style="margin-bottom:8px"><b style="color:#fff;font-size:13.5px">' + esc2(label || '') + '</b>' +
        '<span class="row" style="gap:8px"><a class="btn sm" href="' + url + '" download="' + esc2(meta.name || 'file') + '" style="text-decoration:none">' + L('تحميل', 'Download') + '</a>' +
        '<button class="btn sm d" id="dcClose2">' + L('إغلاق', 'Close') + '</button></span></div>' +
        (isPdf ? '<iframe src="' + url + '" style="flex:1;border:0;background:#fff;border-radius:10px"></iframe>'
          : '<img src="' + url + '" style="max-width:100%;max-height:100%;object-fit:contain;margin:auto;border-radius:10px">');
      document.body.appendChild(ov);
      ov.addEventListener('click', function (e) { if (e.target === ov) { ov.remove(); URL.revokeObjectURL(url); } });
      ov.querySelector('#dcClose2').addEventListener('click', function () { ov.remove(); URL.revokeObjectURL(url); });
    } catch (e) { alert(L('تعذر فتح الملف', 'Cannot open the file')); }
  }

  window.Docs = { view: view, form: form, save: save, del: del, open: open, open2: open2, alertHtml: alertHtml, expiring: expiring, daysLeft: daysLeft };
})();
