/* سند — متابعة الإيجارات (لنا / علينا): عقود + جدول استحقاقات + تسجيل السداد بقيد محاسبي.
   الصور بتتخزن بنفس طريقة المستندات (base64 على Firestore) — بدون أي تخزين مدفوع. */
(function () {
  var editing = null, paying = null;
  var FREQ = [['m', 1, 'شهري', 'Monthly'], ['q', 3, 'ربع سنوي', 'Quarterly'], ['h', 6, 'نصف سنوي', 'Half-yearly'], ['y', 12, 'سنوي', 'Annual']];

  function L(a, e) { return (window.lang === 'en') ? e : a; }
  function esc2(s) { return (typeof esc === 'function') ? esc(String(s)) : String(s); }
  function fm(x) { try { return (typeof f === 'function') ? f(x) : Number(x || 0).toFixed(2); } catch (e) { return Number(x || 0).toFixed(2); } }
  function n0(x) { var v = parseFloat(String(x).replace(/[^\d.\-]/g, '')); return isFinite(v) ? v : 0; }
  function R() { var d = window.D || {}; return d.rents || (d.rents = []); }
  function freqMonths(k) { for (var i = 0; i < FREQ.length; i++) if (FREQ[i][0] === k) return FREQ[i][1]; return 1; }
  function freqName(k) { for (var i = 0; i < FREQ.length; i++) if (FREQ[i][0] === k) return L(FREQ[i][2], FREQ[i][3]); return L('شهري', 'Monthly'); }
  function initAcc() {
    if (!window.ACC) return;
    ACC['6400'] = ACC['6400'] || { ar: 'إيجار مدفوع', en: 'Rent expense', t: 'exp' };
    ACC['4200'] = ACC['4200'] || { ar: 'إيرادات إيجارات', en: 'Rent income', t: 'rev' };
  }
  function addMonths(iso, m) {
    var p = String(iso || '').split('-'); if (p.length < 3) return iso;
    var d = new Date(+p[0], +p[1] - 1 + m, +p[2]);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function todayISO() { return (typeof today === 'function') ? today() : new Date().toISOString().slice(0, 10); }
  function daysTo(iso) {
    var p = String(iso || '').split('-'); if (p.length < 3) return null;
    var end = new Date(+p[0], +p[1] - 1, +p[2]), t = new Date();
    var now = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    return Math.round((end - now) / 86400000);
  }
  function schedule(r) {
    var step = freqMonths(r.freq), n = Math.max(1, Math.round(n0(r.n) || 1)), start = r.first || r.start;
    var out = [];
    for (var i = 0; i < n; i++) {
      var due = addMonths(start, i * step);
      var paid = (r.paid || []).filter(function (p) { return p.due === due; })[0];
      out.push({ i: i, due: due, amt: n0(r.amount), paid: paid || null });
    }
    return out;
  }
  function nextDue(r) {
    var s = schedule(r);
    for (var i = 0; i < s.length; i++) if (!s[i].paid) return s[i];
    return null;
  }

  function alertHtml() {
    var out = [];
    R().forEach(function (r) {
      var nd = nextDue(r); if (!nd) return;
      var d = daysTo(nd.due);
      if (d !== null && d <= 7) out.push({ r: r, due: nd, days: d });
    });
    if (!out.length) return '';
    out.sort(function (a, b) { return a.days - b.days; });
    var x = out[0];
    var txt = x.days < 0 ? (L('متأخر ', 'Overdue by ') + Math.abs(x.days) + L(' يوم', ' days')) : (L('فاضل ', 'Due in ') + x.days + L(' يوم', ' days'));
    return '<div class="alert warn" onclick="go(\'rent\')"><b>' + L('إيجارات', 'Rent') + '</b> — ' + esc2((x.r.side === 'in' ? L('لنا: ', 'Receivable: ') : L('علينا: ', 'Payable: ')) + (x.r.party || '')) + ' · ' + fm(x.due.amt) + ' · ' + esc2(txt) + '</div>';
  }

  function view() {
    initAcc();
    var el = document.getElementById('app'); if (!el) return;
    var arr = R();
    var inTot = 0, outTot = 0;
    arr.forEach(function (r) { var nd = nextDue(r); if (nd) { if (r.side === 'in') inTot += n0(nd.amt); else outTot += n0(nd.amt); } });
    var h = '<div class="row between" style="margin-bottom:8px"><h2 style="margin:0;font-size:17px">' + L('الإيجارات', 'Rent') + '</h2>' +
      '<button class="btn sm" onclick="Rent.form()">' + L('+ عقد إيجار', '+ Lease') + '</button></div>';
    if (arr.length) {
      h += '<div class="card"><div class="row between"><span>' + L('استحقاقات لنا', 'Receivable next') + '</span><b class="pos">' + fm(inTot) + '</b></div>' +
        '<div class="row between" style="border-top:1px solid var(--line);padding-top:6px;margin-top:6px"><span>' + L('استحقاقات علينا', 'Payable next') + '</span><b class="neg">' + fm(outTot) + '</b></div></div>';
    }
    if (!arr.length) {
      h += '<div class="card"><div class="hint">' + L('مفيش عقود إيجار مسجّلة. سجّل العقود اللي عليك واللي لك، وهنعمل جدول استحقاقات وننبّهك قبل كل دفعة، ونسجّل السداد بقيده.', 'No leases yet. Add the ones you pay and the ones you collect; we build the schedule, remind you before each payment, and post the entry when you pay.') + '</div></div>';
    } else {
      h += arr.map(function (r) {
        var s = schedule(r), nd = nextDue(r), paidCount = s.filter(function (x) { return x.paid; }).length;
        var d = nd ? daysTo(nd.due) : null;
        var badge = r.side === 'in'
          ? '<span style="background:#e8f6ef;color:#0f7a4a;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:700">' + L('لنا', 'Receivable') + '</span>'
          : '<span style="background:#fdeceb;color:#b3261e;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:700">' + L('علينا', 'Payable') + '</span>';
        return '<div class="card" style="margin-top:10px"><div class="row between" style="align-items:flex-start">' +
          '<span><b style="font-size:14px">' + esc2(r.party || L('بدون اسم', 'Unnamed')) + '</b> ' + badge +
          '<div class="hint">' + esc2(r.property || '') + '</div>' +
          '<div class="hint">' + fm(r.amount) + ' · ' + freqName(r.freq) + ' · ' + L('من ', 'from ') + esc2(r.first || r.start || '') + ' · ' + L('عدد الدفعات ', 'payments ') + Math.max(1, Math.round(n0(r.n) || 1)) + '</div>' +
          '<div class="hint">' + (nd ? (L('الاستحقاق الجاي ', 'Next due ') + esc2(nd.due) + (d !== null ? ' (' + (d < 0 ? L('متأخر ', 'late ') + Math.abs(d) : L('فاضل ', 'in ') + d) + L(' يوم', ' days') + ')' : '')) : L('كل الدفعات مسددة', 'All paid')) + ' · ' + L('مسدد ', 'paid ') + paidCount + '/' + s.length + '</div>' +
          '<div class="row" style="margin-top:6px;gap:6px;flex-wrap:wrap">' +
          (nd ? '<button class="btn sm" onclick="Rent.pay(\'' + r.id + '\')">' + L('تسجيل سداد', 'Record payment') + '</button>' : '') +
          '<button class="btn sm s" onclick="Rent.sched(\'' + r.id + '\')">' + L('الاستحقاقات', 'Schedule') + '</button>' +
          (r.fileId ? '<button class="btn sm s" onclick="Docs.open2(\'' + r.fileId + '\',\'' + esc2(L('عقد إيجار', 'Lease')) + '\')">' + L('العقد', 'Contract') + '</button>' : '') +
          '<button class="btn sm s" onclick="Rent.form(\'' + r.id + '\')">' + L('تعديل', 'Edit') + '</button>' +
          '<button class="btn sm d" onclick="Rent.del(\'' + r.id + '\')">' + L('حذف', 'Delete') + '</button></div></span></div></div>';
      }).join('');
    }
    el.innerHTML = h;
  }

  function form(id) {
    initAcc();
    editing = id || null;
    var r = id ? R().filter(function (x) { return x.id === id; })[0] : null;
    r = r || { side: 'out', party: '', property: '', amount: '', freq: 'm', first: todayISO(), n: 12, fileId: '' };
    var el = document.getElementById('app'); if (!el) return;
    el.innerHTML = '<div class="row between" style="margin-bottom:8px"><h2 style="margin:0;font-size:17px">' + (editing ? L('تعديل عقد إيجار', 'Edit lease') : L('عقد إيجار جديد', 'New lease')) + '</h2>' +
      '<button class="btn sm" onclick="Rent.view()">' + L('‹ رجوع', '‹ Back') + '</button></div>' +
      '<div class="card">' +
      '<label style="font-size:12.5px;color:var(--muted)">' + L('نوع العقد', 'Type') + '<select id="rn_side" class="inp" style="width:100%;margin-top:4px">' +
      '<option value="out"' + (r.side === 'out' ? ' selected' : '') + '>' + L('علينا — إيجار بندفعه (مصروف)', 'Payable — rent we pay (expense)') + '</option>' +
      '<option value="in"' + (r.side === 'in' ? ' selected' : '') + '>' + L('لنا — إيجار بنستلمه (إيراد)', 'Receivable — rent we collect (income)') + '</option></select></label>' +
      '<label style="font-size:12.5px;color:var(--muted);display:block;margin-top:8px">' + L('الطرف الآخر (مؤجر/مستأجر)', 'Other party') + '<input id="rn_party" class="inp" style="width:100%;margin-top:4px" value="' + esc2(r.party || '') + '"></label>' +
      '<label style="font-size:12.5px;color:var(--muted);display:block;margin-top:8px">' + L('العقار / الوحدة', 'Property / unit') + '<input id="rn_prop" class="inp" style="width:100%;margin-top:4px" value="' + esc2(r.property || '') + '"></label>' +
      '<div class="row" style="gap:8px;margin-top:8px"><label style="flex:1;font-size:12.5px;color:var(--muted)">' + L('قيمة الدفعة', 'Payment amount') + '<input id="rn_amt" class="inp" inputmode="decimal" style="width:100%;margin-top:4px" value="' + (r.amount === '' ? '' : esc2(String(r.amount))) + '"></label>' +
      '<label style="flex:1;font-size:12.5px;color:var(--muted)">' + L('الدورية', 'Frequency') + '<select id="rn_freq" class="inp" style="width:100%;margin-top:4px">' +
      FREQ.map(function (f) { return '<option value="' + f[0] + '"' + (r.freq === f[0] ? ' selected' : '') + '>' + esc2(L(f[2], f[3])) + '</option>'; }).join('') + '</select></label></div>' +
      '<div class="row" style="gap:8px;margin-top:8px"><label style="flex:1;font-size:12.5px;color:var(--muted)">' + L('تاريخ أول استحقاق', 'First due date') + '<input id="rn_first" type="date" class="inp" style="width:100%;margin-top:4px" value="' + esc2(r.first || r.start || '') + '"></label>' +
      '<label style="flex:1;font-size:12.5px;color:var(--muted)">' + L('عدد الدفعات', 'Number of payments') + '<input id="rn_n" class="inp" inputmode="numeric" style="width:100%;margin-top:4px" value="' + esc2(String(r.n || 12)) + '"></label></div>' +
      '<div style="margin-top:10px;font-size:12.5px;color:var(--muted)">' + L('صورة العقد (اختياري)', 'Contract image (optional)') + '</div>' +
      '<input id="rn_file" type="file" accept="image/*,application/pdf" style="font-size:13px;margin-top:4px">' +
      '<div id="rn_msg" class="hint" style="margin-top:6px">' + (r.fileId ? L('في عقد محفوظ بالفعل — اختار ملف جديد للاستبدال.', 'A contract file is saved — pick a new one to replace it.') : '') + '</div>' +
      '<button class="btn" style="margin-top:12px" onclick="Rent.save()">' + L('حفظ', 'Save') + '</button></div>';
  }

  var saving = false;
  async function save() {
    if (saving) return;
    if (window.Roles && !Roles.guard('write')) return;
    saving = true;
    var v = function (id) { var e = document.getElementById(id); return e ? String(e.value || '').trim() : ''; };
    var rec = { side: v('rn_side') || 'out', party: v('rn_party'), property: v('rn_prop'), amount: n0(v('rn_amt')), freq: v('rn_freq') || 'm', first: v('rn_first'), n: Math.max(1, Math.round(n0(v('rn_n')) || 1)) };
    if (!rec.party) { saving = false; return alert(L('اكتب اسم الطرف الآخر', 'Enter the other party')); }
    if (rec.amount <= 0) { saving = false; return alert(L('أدخل قيمة الدفعة', 'Enter the payment amount')); }
    if (!rec.first) { saving = false; return alert(L('أدخل تاريخ أول استحقاق', 'Enter the first due date')); }
    var inp = document.getElementById('rn_file');
    var f = inp && inp.files && inp.files[0];
    if (f) {
      try {
        var msg = document.getElementById('rn_msg'); if (msg) msg.textContent = L('بيتم الضغط والرفع…', 'Compressing and uploading…');
        rec.fileId = await attUpload(f, 'rent');
        rec.fileName = f.name || '';
      } catch (e) {
        var m2 = document.getElementById('rn_msg'); if (m2) m2.textContent = String(e.message || e);
        saving = false; return;
      }
    }
    var arr = R();
    if (editing) {
      var i = arr.findIndex(function (x) { return x.id === editing; });
      if (i >= 0) { var old = arr[i]; rec.fileId = rec.fileId || old.fileId; rec.paid = old.paid || []; arr[i] = Object.assign(old, rec); }
    } else {
      rec.id = 'rn' + Date.now().toString(36);
      rec.paid = [];
      rec.ts = (typeof nowISO === 'function') ? nowISO() : new Date().toISOString();
      arr.push(rec);
    }
    window.save(); saving = false; editing = null;
    if (window.Roles) Roles.log(L('عقد إيجار', 'Lease'), rec.party);
    view();
    if (typeof toast === 'function') toast(L('اتحفظ العقد', 'Lease saved'));
  }

  function sched(id) {
    var r = R().filter(function (x) { return x.id === id; })[0]; if (!r) return;
    var s = schedule(r);
    var el = document.getElementById('app');
    el.innerHTML = '<div class="row between" style="margin-bottom:8px"><h2 style="margin:0;font-size:17px">' + L('استحقاقات: ', 'Schedule: ') + esc2(r.party || '') + '</h2>' +
      '<button class="btn sm" onclick="Rent.view()">' + L('‹ رجوع', '‹ Back') + '</button></div>' +
      '<div class="card"><div class="tw"><table><tr><th>' + L('#', '#') + '</th><th>' + L('الاستحقاق', 'Due') + '</th><th>' + L('القيمة', 'Amount') + '</th><th>' + L('الحالة', 'Status') + '</th><th></th></tr>' +
      s.map(function (x) {
        var d = daysTo(x.due);
        var st = x.paid ? '<span style="color:#0f7a4a;font-weight:700">' + L('مسدد', 'Paid') + '</span>' + (x.paid.date ? ' <span class="hint">' + esc2(x.paid.date) + '</span>' : '')
          : (d < 0 ? '<span style="color:#b3261e;font-weight:700">' + L('متأخر ', 'Late ') + Math.abs(d) + L(' يوم', ' days') + '</span>' : '<span class="hint">' + L('فاضل ', 'in ') + d + L(' يوم', ' days') + '</span>');
        return '<tr><td>' + (x.i + 1) + '</td><td>' + esc2(x.due) + '</td><td class="amt">' + fm(x.amt) + '</td><td>' + st + '</td>' +
          '<td>' + (x.paid ? '' : '<button class="btn sm" onclick="Rent.pay(\'' + r.id + '\',\'' + x.due + '\')">' + L('سداد', 'Pay') + '</button>') + '</td></tr>';
      }).join('') + '</table></div></div>';
  }

  function pay(id, due) {
    var r = R().filter(function (x) { return x.id === id; })[0]; if (!r) return;
    var nd = due ? { due: due, amt: n0(r.amount) } : nextDue(r);
    if (!nd) return alert(L('كل الدفعات مسددة', 'All payments are recorded'));
    var date = prompt(L('تاريخ السداد (YYYY-MM-DD)', 'Payment date (YYYY-MM-DD)'), todayISO());
    if (!date) return;
    var acct = prompt(L('اتسددت من/إلى: اكتب 1 للصندوق أو 2 للبنك', 'Paid from/to: type 1 for cash or 2 for bank'), '2');
    var cashAcc = (String(acct || '2').trim() === '1') ? '1000' : '1010';
    var amt = n0(nd.amt);
    if (amt <= 0) return;
    initAcc();
    var lines;
    if (r.side === 'in') {
      lines = [{ acc: cashAcc, dr: amt }, { acc: '4200', cr: amt }];
    } else {
      lines = [{ acc: '6400', dr: amt }, { acc: cashAcc, cr: amt }];
    }
    var D2 = window.D;
    D2.seq = D2.seq || {}; D2.seq.JV = (D2.seq.JV || 0) + 1;
    D2.journals = D2.journals || [];
    D2.journals.push({
      id: (typeof uid === 'function') ? uid() : ('jv' + Date.now()),
      no: 'JV-' + String(D2.seq.JV).padStart(4, '0'),
      date: date, ts: (typeof nowISO === 'function') ? nowISO() : new Date().toISOString(),
      desc: (r.side === 'in' ? L('إيجار مستلم: ', 'Rent received: ') : L('إيجار مدفوع: ', 'Rent paid: ')) + (r.party || '') + ' — ' + nd.due,
      lines: lines
    });
    r.paid = r.paid || [];
    r.paid.push({ due: nd.due, date: date, amt: amt, acc: cashAcc });
    window.save();
    if (window.Roles) Roles.log(L('سداد إيجار', 'Rent payment'), (r.party || '') + ' ' + nd.due + ' ' + fm(amt));
    view();
    if (typeof toast === 'function') toast(L('اتسجل السداد وقيده', 'Payment and entry recorded'));
  }

  function del(id) {
    if (window.Roles && !Roles.guard('write')) return;
    if (!confirm(L('تحذف العقد ده؟ (القيود المسجلة بتفضل في المحاسبة)', 'Delete this lease? (posted entries stay in accounting)'))) return;
    var arr = R(); var i = arr.findIndex(function (x) { return x.id === id; });
    if (i < 0) return;
    var rec = arr[i];
    arr.splice(i, 1);
    window.save();
    if (rec.fileId) { try { SanadAuth.fs('DELETE', 'sanad/' + CID + '/files/' + rec.fileId); } catch (e) {} }
    view();
  }

  window.Rent = { view: view, form: form, save: save, sched: sched, pay: pay, del: del, alertHtml: alertHtml, schedule: schedule, nextDue: nextDue };
})();
