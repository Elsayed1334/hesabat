/* سند — الرواتب: موظفين، مسير رواتب، خصومات، سلف، تأمينات GOSI، ملف بنكي، إيصال راتب.
   كله على الجهاز زي باقي البرنامج: مفيش سيرفر ومفيش إرسال بيانات. */
(function () {
  'use strict';

  var T = {
    ar: {
      docs: 'الأوراق', pay: 'الرواتب', runs: 'مسيرات الرواتب', employees: 'الموظفون', advances: 'السلف', pset: 'إعدادات الراتب',
      newRun: '+ مسير جديد', newEmp: '+ موظف', newAdv: '+ سلفة',
      name: 'الاسم', job: 'الوظيفة', nat: 'الجنسية', saudi: 'سعودي', nonsaudi: 'غير سعودي', iqama: 'الهوية / الإقامة',
      joinDate: 'تاريخ المباشرة', basic: 'الراتب الأساسي', housing: 'بدل السكن', transport: 'بدل النقل',
      otherAllow: 'بدلات أخرى', allow: 'البدلات', salary: 'إجمالي الراتب', bank: 'البنك', iban: 'رقم الآيبان (IBAN)',
      active: 'على رأس العمل', month: 'الشهر', gross: 'الإجمالي', bonus: 'مكافأة', ded: 'خصومات', advDed: 'خصم سلفة',
      gosiEmp: 'تأمينات الموظف', gosiCo: 'تأمينات الشركة', net: 'الصافي', total: 'الإجمالي',
      post: 'ترحيل المسير', posted: 'مُرحّل', draft: 'مسودة', paid: 'مدفوع', payNow: 'تسجيل الدفع',
      printRun: 'طباعة المسير', payslips: 'إيصالات الرواتب', bankFile: 'ملف بنكي (CSV)', status: 'الحالة',
      noRuns: 'مفيش مسيرات لسه. اضغط «+ مسير جديد» عشان تعمل مسير الشهر.', noEmps: 'مفيش موظفين. ضيف الموظفين الأول.',
      noAdv: 'مفيش سلف مسجّلة.',
      gosiRates: 'نسب التأمينات الاجتماعية (GOSI)', gosiBase: 'وعاء حساب التأمينات', basicOnly: 'الأساسي فقط', basicHousing: 'الأساسي + بدل السكن',
      gosiNote: 'النسب دي افتراضية وقابلة للتعديل — راجع النسب السارية عند المؤسسة العامة للتأمينات الاجتماعية قبل الاعتماد، والنسب بتتطبق على الموظف السعودي؛ غير السعودي عليه فرع المخاطر المهنية بس.',
      advNote: 'السلفة بتتخصم من المسير على أقساط. المتبقي بيتحسب من السلف المسجّلة ناقص اللي اتخصم في المسيرات المُرحّلة.',
      empNote: 'الراتب بيتحسب من الأساسي + البدلات. تقدر تعدّل أي بند جوه المسير من غير ما تغيّر بيانات الموظف.',
      deleteAsk: 'متأكد من الحذف؟', postAsk: 'ترحيل المسير بيسجّل القيود في المحاسبة. نكمّل؟',
      payAsk: 'تسجيل دفع صافي الرواتب من الخزنة/البنك؟', runExists: 'فيه مسير للشهر ده بالفعل.',
      outstanding: 'المتبقي من السلف', amount: 'المبلغ', date: 'التاريخ', note: 'ملاحظة', actions: 'إجراءات',
      installment: 'قسط الخصم الشهري', method: 'طريقة الدفع', cash: 'نقدي', bankTr: 'تحويل بنكي',
      edit: 'تعديل', del: 'حذف', save: 'حفظ', cancel: 'إلغاء', back: 'رجوع', count: 'عدد الموظفين',
      needEmp: 'ضيف موظف واحد على الأقل الأول.', empInactive: 'موقوف', paidOn: 'تاريخ الدفع',
      totalsRow: 'إجمالي المسير', print: 'طباعة', gosiTotal: 'إجمالي التأمينات', netTotal: 'صافي المستحق',
      empCount: 'موظف', noLines: 'مفيش بنود في المسير.', locked: 'المسير مُرحّل — التعديل مقفول.',
      wpsNote: 'الملف CSV فيه: الاسم، الآيبان، البنك، الأساسي، البدلات، الخصومات، الصافي، الشهر — جاهز للرفع على بوابة البنك (راجع قالب بنكك).',
      slipNote: 'إيصال راتب — مش مستند ضريبي.', monthly: 'شهري'
    },
    en: {
      docs: 'Documents', pay: 'Payroll', runs: 'Payroll runs', employees: 'Employees', advances: 'Advances', pset: 'Payroll settings',
      newRun: '+ New run', newEmp: '+ Employee', newAdv: '+ Advance',
      name: 'Name', job: 'Job', nat: 'Nationality', saudi: 'Saudi', nonsaudi: 'Non-Saudi', iqama: 'ID / Iqama',
      joinDate: 'Start date', basic: 'Basic salary', housing: 'Housing allowance', transport: 'Transport allowance',
      otherAllow: 'Other allowances', allow: 'Allowances', salary: 'Total salary', bank: 'Bank', iban: 'IBAN',
      active: 'Active', month: 'Month', gross: 'Gross', bonus: 'Bonus', ded: 'Deductions', advDed: 'Advance deduction',
      gosiEmp: 'Employee GOSI', gosiCo: 'Employer GOSI', net: 'Net', total: 'Total',
      post: 'Post run', posted: 'Posted', draft: 'Draft', paid: 'Paid', payNow: 'Record payment',
      printRun: 'Print run', payslips: 'Payslips', bankFile: 'Bank file (CSV)', status: 'Status',
      noRuns: 'No payroll runs yet. Tap "+ New run" to create this month.', noEmps: 'No employees yet. Add employees first.',
      noAdv: 'No advances recorded.',
      gosiRates: 'GOSI rates', gosiBase: 'GOSI calculation base', basicOnly: 'Basic only', basicHousing: 'Basic + housing',
      gosiNote: 'These rates are editable defaults. Check the rates currently in force at GOSI before relying on them. They apply to Saudi employees; non-Saudis carry the occupational hazard branch only.',
      advNote: 'An advance is recovered in instalments deducted from payroll. The outstanding balance is advances recorded minus what posted runs deducted.',
      empNote: 'Pay is basic + allowances. You can change any line inside a run without changing the employee record.',
      deleteAsk: 'Delete for sure?', postAsk: 'Posting records the accounting entries. Continue?',
      payAsk: 'Record the net payroll payment from cash/bank?', runExists: 'A run already exists for that month.',
      outstanding: 'Advances outstanding', amount: 'Amount', date: 'Date', note: 'Note', actions: 'Actions',
      installment: 'Monthly instalment', method: 'Payment method', cash: 'Cash', bankTr: 'Bank transfer',
      edit: 'Edit', del: 'Delete', save: 'Save', cancel: 'Cancel', back: 'Back', count: 'Employees',
      needEmp: 'Add at least one employee first.', empInactive: 'Inactive', paidOn: 'Paid on',
      totalsRow: 'Run totals', print: 'Print', gosiTotal: 'Total GOSI', netTotal: 'Net payable',
      empCount: 'employees', noLines: 'No lines in this run.', locked: 'This run is posted — editing is locked.',
      wpsNote: 'The CSV has: name, IBAN, bank, basic, allowances, deductions, net, month — ready to upload to your bank portal (check your bank template).',
      slipNote: 'Payslip — not a tax document.', monthly: 'Monthly'
    }
  };
  function tt(k) { var d = T[lang] || T.ar; return d[k] !== undefined ? d[k] : (T.ar[k] || k); }
  function uid(p) { return p + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3); }
  function emp(id) { return (D.employees || []).filter(function (e) { return e.id === id; })[0] || null; }
  function pset() {
    D.pay = D.pay || {};
    if (D.pay.gosiEmp === undefined) D.pay.gosiEmp = 0.0975;
    if (D.pay.gosiCo === undefined) D.pay.gosiCo = 0.1175;
    if (D.pay.gosiOther === undefined) D.pay.gosiOther = 0.02;
    if (!D.pay.base) D.pay.base = 'basic_housing';
    return D.pay;
  }
  function advOutstanding(empId) {
    var out = 0, used = 0;
    (D.advances || []).forEach(function (a) { if (a.empId === empId) out += n(a.amount); });
    (D.payrolls || []).forEach(function (p) {
      if (p.status !== 'posted') return;
      (p.lines || []).forEach(function (l) { if (l.empId === empId) used += n(l.adv); });
    });
    return n(Math.max(0, out - used));
  }
  function gosiFor(e, line) {
    var s = pset(), base = n(line.basic || 0);
    if (s.base !== 'basic') base = n(base + n(line.housing || 0));
    /* مهم: ممنوع n() على النسبة نفسها — n بيدوّر لرقمين عشريين فبيحوّل 9.75% لـ10%. */
    if (e.nat === 'other') return { emp: 0, co: n(base * (+s.gosiOther || 0)) };
    return { emp: n(base * (+s.gosiEmp || 0)), co: n(base * (+s.gosiCo || 0)) };
  }
  function recalc(line) {
    line.gross = n(n(line.basic) + n(line.allow) + n(line.bonus));
    var e = emp(line.empId) || {};
    var g = gosiFor(e, line);
    line.gosiEmp = g.emp; line.gosiCo = g.co;
    line.net = n(n(line.gross) - n(line.ded) - n(line.gosiEmp) - n(line.adv));
    return line;
  }
  function totals(p) {
    var t = { basic: 0, allow: 0, gross: 0, bonus: 0, ded: 0, adv: 0, ge: 0, gc: 0, net: 0 };
    (p.lines || []).forEach(function (l) {
      /* بنعيد حساب الإجمالي من المكوّنات — مش بنثق في قيمة مخزّنة ممكن تكون قديمة */
      var g = n(n(l.basic) + n(l.allow) + n(l.bonus));
      t.basic += n(l.basic); t.allow += n(l.allow);
      t.gross += g; t.bonus += n(l.bonus); t.ded += n(l.ded); t.adv += n(l.adv);
      t.ge += n(l.gosiEmp); t.gc += n(l.gosiCo);
      t.net += n(g - n(l.ded) - n(l.gosiEmp) - n(l.adv));
    });
    Object.keys(t).forEach(function (k) { t[k] = n(t[k]); });
    return t;
  }

  /* ---------- ledger ---------- */
  function entries() {
    var out = [];
    (D.advances || []).forEach(function (a) {
      var e = emp(a.empId), who = e ? e.name : '';
      if (!n(a.amount)) return;
      out.push({ date: a.date || today(), ref: '', desc: tt('advances') + ' — ' + who,
        lines: [{ acc: '1120', dr: n(a.amount) }, { acc: cashAcc(a.method), cr: n(a.amount) }] });
    });
    (D.payrolls || []).forEach(function (p) {
      if (p.status !== 'posted') return;
      var t = totals(p);
      if (!t.gross && !t.gc) return;
      var lines = [
        { acc: '6100', dr: n(t.gross - t.ded) },
        { acc: '6150', dr: n(t.gc) },
        { acc: '2130', cr: n(t.ge + t.gc) },
        { acc: '2140', cr: n(t.net) },
        { acc: '1120', cr: n(t.adv) }
      ].filter(function (l) { return n(l.dr) || n(l.cr); });
      out.push({ date: p.date || today(), ref: p.month, desc: tt('pay') + ' ' + p.month, lines: lines });
      if (p.paid && n(t.net)) {
        out.push({ date: p.paidOn || p.date || today(), ref: p.month, desc: tt('pay') + ' ' + p.month + ' — ' + tt('paid'),
          lines: [{ acc: '2140', dr: n(t.net) }, { acc: cashAcc(p.method), cr: n(t.net) }] });
      }
    });
    return out;
  }

  /* ---------- UI ---------- */
  var PU = { t: 'runs', open: null, form: null };

  function subTabs() {
    var list = [['runs', tt('runs')], ['emp', tt('employees')], ['adv', tt('advances')], ['eos', (lang === 'ar' ? 'نهاية الخدمة' : 'End of service')], ['set', tt('pset')]];
    /* شبكة ٢×٢ ثابتة: مفيش wrap ولا تراكب مع الكارت اللي تحتها */
    return '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 12px">' + list.map(function (x) {
      return '<button class="chip ' + (PU.t === x[0] ? 'on' : '') + '" style="justify-content:center;width:100%" onclick="Payroll.tab(\'' + x[0] + '\')">' + esc(x[1]) + '</button>';
    }).join('') + '</div>';
  }

  function view() {
    var ap = document.getElementById('app'); if (!ap) return;
    var body = '';
    if (PU.form && PU.form.kind === 'emp') body = empForm();
    else if (PU.form && PU.form.kind === 'adv') body = advForm();
    else if (PU.open) body = runDetail();
    else if (PU.t === 'emp') body = empList();
    else if (PU.t === 'adv') body = advList();
    else if (PU.t === 'eos') body = eosView();
    else if (PU.t === 'set') body = setForm();
    else body = runList();
    ap.innerHTML = head(tt('pay'), '') + (function () { try { return typeof payrollAnalytics === 'function' ? payrollAnalytics() : ''; } catch (e) { return ''; } })() + subTabs() + body;
    window.scrollTo(0, 0);
  }

  function runList() {
    var runs = (D.payrolls || []).slice().sort(function (a, b) { return String(b.month).localeCompare(String(a.month)); });
    var ex = (window.Payroll && Payroll.expiring ? Payroll.expiring() : []).slice(0, 4);
    var expCard = ex.length ? '<div class="card" style="border-color:#f0d79a;background:#fff8e6"><b>' + tt('expiring') + '</b>' +
      ex.map(function (x) { return '<div class="hint" onclick="Payroll.docsView(\'' + x.emp.id + '\')" style="cursor:pointer;margin-top:4px">' + esc(x.emp.name) + ' — ' + esc(x.doc.kind) + ' · ' + (x.days < 0 ? 'منتهية' : tt('expSoon') + ' ' + x.days + ' ' + tt('days')) + '</div>'; }).join('') + '</div>' : '';
    var add = '<div class="card"><div class="row between"><div><b>' + tt('newRun') + '</b><div class="hint">' + tt('monthly') + '</div></div>' +
      '<button class="btn" onclick="Payroll.newRun()">' + tt('newRun') + '</button></div></div>' + expCard;
    if (!(D.employees || []).length) return add + '<div class="card"><div class="empty">' + tt('noEmps') + '</div></div>';
    if (!runs.length) return add + '<div class="card"><div class="empty">' + tt('noRuns') + '</div></div>';
    return add + runs.map(function (p) {
      var t = totals(p);
      return '<div class="card" onclick="Payroll.openRun(\'' + p.id + '\')" style="cursor:pointer">' +
        '<div class="row between"><b>' + esc(p.month) + '</b>' +
        '<span class="pill ' + (p.status === 'posted' ? 'ok' : '') + '">' + (p.status === 'posted' ? tt('posted') : tt('draft')) + '</span></div>' +
        '<div class="hint" style="margin-top:4px">' + (p.lines || []).length + ' ' + tt('empCount') + ' · ' + tt('gross') + ': ' + f(t.gross) + ' · ' + tt('net') + ': ' + f(t.net) + '</div>' +
        (p.paid ? '<div class="pill ok" style="margin-top:6px">' + tt('paid') + ' — ' + esc(p.paidOn || '') + '</div>' : '') +
        '</div>';
    }).join('');
  }

  function runDetail() {
    var p = (D.payrolls || []).filter(function (x) { return x.id === PU.open; })[0];
    if (!p) { PU.open = null; return runList(); }
    var t = totals(p), locked = p.status === 'posted';
    var lines = (p.lines || []).map(function (l, i) {
      var e = emp(l.empId) || {};
      var row = '<div class="card" style="padding:10px">' +
        '<div class="row between"><b>' + esc(l.name) + '</b><span class="amt">' + f(l.net) + '</span></div>' +
        '<div class="hint">' + esc(e.job || '') + (e.nat === 'other' ? ' · ' + tt('nonsaudi') : '') + '</div>';
      if (locked) {
        row += '<div class="hint" style="margin-top:6px">' + tt('basic') + ': ' + f(l.basic) + ' · ' + tt('allow') + ': ' + f(l.allow) +
          ' · ' + tt('bonus') + ': ' + f(l.bonus) + ' · ' + tt('ded') + ': ' + f(l.ded) + ' · ' + tt('advDed') + ': ' + f(l.adv) +
          ' · ' + tt('gosiEmp') + ': ' + f(l.gosiEmp) + '</div>';
      } else {
        row += '<div class="grid" style="margin-top:6px">' +
          '<div><label>' + tt('basic') + '</label><input inputmode="decimal" value="' + l.basic + '" oninput="Payroll.editLine(' + i + ',\'basic\',this.value)"></div>' +
          '<div><label>' + tt('allow') + '</label><input inputmode="decimal" value="' + l.allow + '" oninput="Payroll.editLine(' + i + ',\'allow\',this.value)"></div>' +
          '<div><label>' + tt('bonus') + '</label><input inputmode="decimal" value="' + l.bonus + '" oninput="Payroll.editLine(' + i + ',\'bonus\',this.value)"></div>' +
          '<div><label>' + tt('ded') + '</label><input inputmode="decimal" value="' + l.ded + '" oninput="Payroll.editLine(' + i + ',\'ded\',this.value)"></div>' +
          '<div><label>' + tt('advDed') + '</label><input inputmode="decimal" value="' + l.adv + '" oninput="Payroll.editLine(' + i + ',\'adv\',this.value)"></div>' +
          '</div>';
      }
      row += '<div class="hint" style="margin-top:4px">' + tt('gosiEmp') + ': ' + f(l.gosiEmp) + ' · ' + tt('gosiCo') + ': ' + f(l.gosiCo) + '</div></div>';
      return row;
    }).join('');
    var actions = locked
      ? '<div class="row">' + (p.paid ? '<span class="pill ok">' + tt('paid') + '</span>' :
          '<button class="btn g" onclick="Payroll.payRun()">' + tt('payNow') + '</button>') +
        '<button class="btn s" onclick="Payroll.printRun()">' + tt('printRun') + '</button>' +
        '<button class="btn s" onclick="Payroll.slips()">' + tt('payslips') + '</button>' +
        '<button class="btn s" onclick="Payroll.bankFile()">' + tt('bankFile') + '</button></div>'
      : '<div class="row"><button class="btn" onclick="Payroll.postRun()">' + tt('post') + '</button>' +
        '<button class="btn s" onclick="Payroll.printRun()">' + tt('printRun') + '</button>' +
        '<button class="btn d" onclick="Payroll.delRun()">' + tt('del') + '</button></div>';
    return '<div class="row between" style="margin-bottom:8px"><button class="btn s sm" onclick="Payroll.closeRun()">‹ ' + tt('back') + '</button>' +
      '<b>' + esc(p.month) + '</b></div>' +
      '<div class="card"><div class="row between"><span>' + tt('totalsRow') + '</span><span class="amt">' + f(t.net) + '</span></div>' +
      '<div class="hint" style="margin-top:6px">' + tt('gross') + ': ' + f(t.gross) + ' · ' + tt('bonus') + ': ' + f(t.bonus) + ' · ' + tt('ded') + ': ' + f(t.ded) +
      ' · ' + tt('advDed') + ': ' + f(t.adv) + ' · ' + tt('gosiTotal') + ': ' + f(t.ge + t.gc) + '</div>' +
      '<div style="margin-top:10px">' + actions + '</div>' +
      (locked ? '<div class="hint" style="margin-top:8px">' + tt('locked') + '</div>' : '') + '</div>' +
      wpsCheckView() + gosiView() +
      (lines || '<div class="card"><div class="empty">' + tt('noLines') + '</div></div>');
  }

  function empList() {
    var list = D.employees || [];
    var add = '<div class="row" style="margin-bottom:8px"><button class="btn" onclick="Payroll.editEmp()">' + tt('newEmp') + '</button></div>';
    if (!list.length) return add + '<div class="card"><div class="empty">' + tt('noEmps') + '</div></div>';
    return add + list.map(function (e) {
      var sal = n(n(e.basic) + n(e.housing) + n(e.transport) + n(e.other));
      return '<div class="card"><div class="row between"><b>' + esc(e.name) + '</b><span class="amt">' + f(sal) + '</span></div>' +
        '<div class="hint">' + esc(e.job || '') + ' · ' + (e.nat === 'other' ? tt('nonsaudi') : tt('saudi')) + (e.active === false ? ' · ' + tt('empInactive') : '') + '</div>' +
        '<div class="hint">' + tt('outstanding') + ': ' + f(advOutstanding(e.id)) + (e.iban ? ' · IBAN: ' + esc(e.iban) : '') + '</div>' +
        '<div class="row" style="margin-top:8px"><button class="btn s sm" onclick="Payroll.docsView(\'' + e.id + '\')">' + tt('docs') + ' (' + ((e.docs || []).length) + ')</button>' +
        '<button class="btn s sm" onclick="Payroll.editEmp(\'' + e.id + '\')">' + tt('edit') + '</button>' +
        '<button class="btn d" onclick="Payroll.delEmp(\'' + e.id + '\')">' + tt('del') + '</button></div></div>';
    }).join('');
  }

  function empForm() {
    var e = PU.form.id ? emp(PU.form.id) : { name: '', job: '', nat: 'sa', iqama: '', joinDate: today(), basic: 0, housing: 0, transport: 0, other: 0, bank: '', iban: '', active: true };
    return '<div class="card"><h3>' + (PU.form.id ? tt('edit') : tt('newEmp')) + '</h3>' +
      '<label>' + tt('name') + '</label><input id="pe_name" value="' + esc(e.name) + '">' +
      '<div class="grid"><div><label>' + tt('job') + '</label><input id="pe_job" value="' + esc(e.job) + '"></div>' +
      '<div><label>' + tt('nat') + '</label><select id="pe_nat"><option value="sa"' + (e.nat !== 'other' ? ' selected' : '') + '>' + tt('saudi') + '</option><option value="other"' + (e.nat === 'other' ? ' selected' : '') + '>' + tt('nonsaudi') + '</option></select></div></div>' +
      '<div class="grid"><div><label>' + tt('iqama') + '</label><input id="pe_iq" value="' + esc(e.iqama) + '" inputmode="numeric"></div>' +
      '<div><label>' + tt('joinDate') + '</label><input id="pe_jd" type="date" value="' + esc(e.joinDate) + '"></div></div>' +
      '<div class="grid"><div><label>' + tt('basic') + '</label><input id="pe_basic" inputmode="decimal" value="' + n(e.basic) + '"></div>' +
      '<div><label>' + tt('housing') + '</label><input id="pe_hou" inputmode="decimal" value="' + n(e.housing) + '"></div>' +
      '<div><label>' + tt('transport') + '</label><input id="pe_tr" inputmode="decimal" value="' + n(e.transport) + '"></div>' +
      '<div><label>' + tt('otherAllow') + '</label><input id="pe_oth" inputmode="decimal" value="' + n(e.other) + '"></div></div>' +
      '<div class="grid"><div><label>' + tt('bank') + '</label><input id="pe_bank" value="' + esc(e.bank) + '"></div>' +
      '<div><label>' + tt('iban') + '</label><input id="pe_iban" dir="ltr" value="' + esc(e.iban) + '" placeholder="SA00 0000 0000 0000 0000 0000"></div></div>' +
      '<label style="display:flex;align-items:center;gap:6px;margin:6px 0"><input type="checkbox" id="pe_act"' + (e.active === false ? '' : ' checked') + '>' + tt('active') + '</label>' +
      '<div class="hint">' + tt('empNote') + '</div>' +
      '<div class="row" style="margin-top:10px"><button class="btn" onclick="Payroll.saveEmp()">' + tt('save') + '</button>' +
      '<button class="btn s" onclick="Payroll.cancel()">' + tt('cancel') + '</button></div></div>';
  }


  /* ---------- مكافأة نهاية الخدمة (نظام العمل السعودي) ---------- */
  function eosYears(e, to) {
    var s = e.joinDate || e.start || '';
    if (!s) return 0;
    var d1 = new Date(s), d2 = to ? new Date(to) : new Date();
    var m = (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth());
    if (d2.getDate() < d1.getDate()) m -= 1;
    return Math.max(0, m) / 12;
  }
  function eosWage(e) { return n(n(e.basic) + n(e.housing) + n(e.transport) + n(e.other)); }
  function eosCalc(e, kind, to) {
    var y = eosYears(e, to), w = eosWage(e);
    var full = y <= 5 ? n(y * 0.5 * w) : n(5 * 0.5 * w + (y - 5) * w);
    var factor = 1;
    if (kind === 'resign') factor = y < 2 ? 0 : (y <= 5 ? 1 / 3 : (y <= 10 ? 2 / 3 : 1));
    return { years: y, wage: w, full: full, factor: factor, amount: n(full * factor), kind: kind || 'term' };
  }
  function eosView() {
    var emps = (D.employees || []).filter(function (e) { return e.active !== false; });
    var rows = emps.map(function (e) {
      var t = eosCalc(e, 'term'), r = eosCalc(e, 'resign');
      return '<div class="mrow"><div class="mrow-main"><b>' + esc(e.name) + '</b>' +
        '<div class="hint">' + (lang === 'ar' ? 'الخدمة: ' : 'Service: ') + t.years.toFixed(2) + (lang === 'ar' ? ' سنة · آخر أجر: ' : ' yrs · wage: ') + f(t.wage) + '</div>' +
        '<div class="hint">' + (lang === 'ar' ? 'استغناء عن خدمات: ' : 'Termination: ') + '<b>' + f(t.amount) + '</b> · ' + (lang === 'ar' ? 'استقالة: ' : 'Resignation: ') + '<b>' + f(r.amount) + '</b></div></div></div>';
    }).join('');
    return '<div class="card"><h3>' + (lang === 'ar' ? 'مكافأة نهاية الخدمة' : 'End of service') + '</h3>' +
      '<div class="hint">' + (lang === 'ar'
        ? 'حسب نظام العمل: نصف شهر لكل سنة من أول ٥ سنين، وشهر لكل سنة بعدها، على آخر أجر شامل. الاستقالة: لا شيء أقل من سنتين، ثلث المكافأة من ٢ لـ٥، ثلثان من ٥ لـ١٠، كاملة بعد ١٠ سنين.'
        : 'Per Saudi labour law: half a month per year for the first 5 years, one month per year after, on the last full wage. Resignation: none under 2 years, one third 2-5, two thirds 5-10, full after 10.') + '</div>' +
      (rows || '<div class="empty">' + (lang === 'ar' ? 'مفيش موظفين' : 'No employees') + '</div>') +
      '<div class="row" style="margin-top:8px"><button class="btn s sm" onclick="Payroll.printEos()">' + (lang === 'ar' ? 'طباعة' : 'Print') + '</button></div></div>';
  }
  function printEos() {
    var emps = (D.employees || []).filter(function (e) { return e.active !== false; });
    var rows = emps.map(function (e) {
      var t = eosCalc(e, 'term'), r = eosCalc(e, 'resign');
      return '<tr><td>' + esc(e.name) + '</td><td>' + esc(e.joinDate || '') + '</td><td>' + t.years.toFixed(2) + '</td><td>' + f(t.wage) + '</td><td>' + f(t.amount) + '</td><td>' + f(r.amount) + '</td></tr>';
    }).join('');
    var pa = document.getElementById('printArea'); if (!pa) return;
    pa.innerHTML = '<div class="doc" dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '"><h2>' + esc((D.co && D.co.name) || '') + ' — ' + (lang === 'ar' ? 'مكافأة نهاية الخدمة' : 'End of service') + '</h2>' +
      '<table><tr><th>' + (lang === 'ar' ? 'الموظف' : 'Employee') + '</th><th>' + (lang === 'ar' ? 'تاريخ الالتحاق' : 'Joined') + '</th><th>' + (lang === 'ar' ? 'سنوات الخدمة' : 'Years') + '</th><th>' + (lang === 'ar' ? 'آخر أجر' : 'Wage') + '</th><th>' + (lang === 'ar' ? 'استغناء' : 'Termination') + '</th><th>' + (lang === 'ar' ? 'استقالة' : 'Resignation') + '</th></tr>' + rows + '</table>' +
      '<div class="small" style="margin-top:10px">' + (lang === 'ar' ? 'طُبع من سند — ' : 'Printed from Sanad — ') + today() + '</div></div>';
    window.print();
  }

  function advList() {
    var list = (D.advances || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    var add = '<div class="row" style="margin-bottom:8px"><button class="btn" onclick="Payroll.newAdv()">' + tt('newAdv') + '</button></div>';
    var note = '<div class="hint" style="margin-bottom:8px">' + tt('advNote') + '</div>';
    if (!list.length) return add + note + '<div class="card"><div class="empty">' + tt('noAdv') + '</div></div>';
    return add + note + list.map(function (a) {
      var e = emp(a.empId) || {};
      return '<div class="card"><div class="row between"><b>' + esc(e.name || '—') + '</b><span class="amt">' + f(a.amount) + '</span></div>' +
        '<div class="hint">' + esc(a.date) + ' · ' + (a.method === 'bank' ? tt('bankTr') : tt('cash')) + ' · ' + tt('installment') + ': ' + f(a.installment) + '</div>' +
        (a.note ? '<div class="hint">' + esc(a.note) + '</div>' : '') +
        '<div class="hint">' + tt('outstanding') + ': ' + f(advOutstanding(a.empId)) + '</div>' +
        '<div class="row" style="margin-top:8px"><button class="btn d" onclick="Payroll.delAdv(\'' + a.id + '\')">' + tt('del') + '</button></div></div>';
    }).join('');
  }

  function advForm() {
    var emps = (D.employees || []).filter(function (e) { return e.active !== false; });
    if (!emps.length) return '<div class="card"><div class="empty">' + tt('needEmp') + '</div></div>';
    return '<div class="card"><h3>' + tt('newAdv') + '</h3>' +
      '<label>' + tt('name') + '</label><select id="pa_emp">' + emps.map(function (e) { return '<option value="' + e.id + '">' + esc(e.name) + '</option>'; }).join('') + '</select>' +
      '<div class="grid"><div><label>' + tt('amount') + '</label><input id="pa_amt" inputmode="decimal" value=""></div>' +
      '<div><label>' + tt('installment') + '</label><input id="pa_inst" inputmode="decimal" value=""></div></div>' +
      '<div class="grid"><div><label>' + tt('date') + '</label><input id="pa_date" type="date" value="' + today() + '"></div>' +
      '<div><label>' + tt('method') + '</label><select id="pa_m"><option value="cash">' + tt('cash') + '</option><option value="bank">' + tt('bankTr') + '</option></select></div></div>' +
      '<label>' + tt('note') + '</label><input id="pa_note">' +
      '<div class="row" style="margin-top:10px"><button class="btn" onclick="Payroll.saveAdv()">' + tt('save') + '</button>' +
      '<button class="btn s" onclick="Payroll.cancel()">' + tt('cancel') + '</button></div></div>';
  }

  function setForm() {
    var s = pset();
    return '<div class="card"><h3>' + tt('gosiRates') + '</h3>' +
      '<div class="grid"><div><label>' + tt('gosiEmp') + ' %</label><input id="pp_ge" inputmode="decimal" value="' + n(s.gosiEmp * 100) + '"></div>' +
      '<div><label>' + tt('gosiCo') + ' %</label><input id="pp_gc" inputmode="decimal" value="' + n(s.gosiCo * 100) + '"></div></div>' +
      '<div><label>' + tt('gosiCo') + ' — ' + tt('nonsaudi') + ' %</label><input id="pp_go" inputmode="decimal" value="' + n(s.gosiOther * 100) + '"></div>' +
      '<label>' + tt('gosiBase') + '</label><select id="pp_base"><option value="basic"' + (s.base === 'basic' ? ' selected' : '') + '>' + tt('basicOnly') + '</option><option value="basic_housing"' + (s.base !== 'basic' ? ' selected' : '') + '>' + tt('basicHousing') + '</option></select>' +
      '<div class="hint">' + tt('gosiNote') + '</div>' +
      '<div class="row" style="margin-top:10px"><button class="btn" onclick="Payroll.saveSet()">' + tt('save') + '</button></div></div>';
  }

  /* ---------- actions ---------- */
  function newRun() {
    if (!(D.employees || []).filter(function (e) { return e.active !== false; }).length) { toast(tt('needEmp')); return; }
    var m = new Date().toISOString().slice(0, 7);
    var ex = (D.payrolls || []).filter(function (p) { return p.month === m; })[0];
    if (ex) { PU.open = ex.id; PU.t = 'runs'; view(); return; }
    var lines = (D.employees || []).filter(function (e) { return e.active !== false; }).map(function (e) {
      var l = { empId: e.id, name: e.name, basic: n(e.basic), allow: n(n(e.housing) + n(e.transport) + n(e.other)), housing: n(e.housing), bonus: 0, ded: 0, adv: 0 };
      var out = advOutstanding(e.id);
      if (out > 0) {
        var inst = 0;
        (D.advances || []).forEach(function (a) { if (a.empId === e.id && n(a.installment) > inst) inst = n(a.installment); });
        l.adv = n(Math.min(out, inst || out));
      }
      return recalc(l);
    });
    var p = { id: uid('pr'), month: m, date: today(), status: 'draft', lines: lines, ts: nowISO() };
    D.payrolls = D.payrolls || []; D.payrolls.push(p); save();
    PU.open = p.id; PU.t = 'runs'; view();
  }
  function openRun(id) { PU.open = id; view(); }
  function closeRun() { PU.open = null; view(); }
  function editLine(i, k, v) {
    var p = (D.payrolls || []).filter(function (x) { return x.id === PU.open; })[0]; if (!p) return;
    var l = p.lines[i]; if (!l) return;
    l[k] = n(v); recalc(l);
    // تحديث الأرقام من غير ما نعيد بناء الحقول (عشان التركيز ما يضيعش)
    var cards = document.querySelectorAll('#app .card');
    var box = cards[1 + i];
    if (box) {
      var amt = box.querySelector('.amt'); if (amt) amt.textContent = f(l.net);
      var hs = box.querySelectorAll('.hint');
      var last = hs[hs.length - 1];
      if (last) last.textContent = tt('gosiEmp') + ': ' + f(l.gosiEmp) + ' · ' + tt('gosiCo') + ': ' + f(l.gosiCo);
    }
    var tot = document.querySelector('#app .card .row.between .amt');
    if (tot) tot.textContent = f(totals(p).net);
    save();
  }
  async function postRun() {
    var p = (D.payrolls || []).filter(function (x) { return x.id === PU.open; })[0]; if (!p) return;
    if (!(await uiConfirm(tt('postAsk')))) return;
    p.status = 'posted'; p.date = p.date || today(); save(); toast(tt('posted')); view();
  }
  async function payRun() {
    var p = (D.payrolls || []).filter(function (x) { return x.id === PU.open; })[0]; if (!p) return;
    if (!(await uiConfirm(tt('payAsk')))) return;
    var m = await uiPrompt(tt('method'), tt('method') + ' (1 = ' + tt('cash') + ' / 2 = ' + tt('bankTr') + ')', '1', true);
    if (m === null) return;
    p.paid = true; p.paidOn = today(); p.method = (String(m).trim() === '2' ? 'bank' : 'cash');
    save(); toast(tt('paid')); view();
  }
  async function delRun() {
    if (!confirm(tt('deleteAsk'))) return;
    D.payrolls = (D.payrolls || []).filter(function (x) { return x.id !== PU.open; });
    PU.open = null; save(); view();
  }
  function editEmp(id) { PU.form = { kind: 'emp', id: id || null }; view(); }
  function saveEmp() {
    var o = {
      name: ($('#pe_name').value || '').trim(), job: ($('#pe_job').value || '').trim(),
      nat: $('#pe_nat').value, iqama: ($('#pe_iq').value || '').trim(), joinDate: $('#pe_jd').value || today(),
      basic: n($('#pe_basic').value), housing: n($('#pe_hou').value), transport: n($('#pe_tr').value), other: n($('#pe_oth').value),
      bank: ($('#pe_bank').value || '').trim(), iban: ($('#pe_iban').value || '').replace(/\s+/g, '').toUpperCase(),
      active: $('#pe_act').checked
    };
    if (!o.name) { toast(tt('name')); return; }
    if (PU.form.id) { var e = emp(PU.form.id); Object.keys(o).forEach(function (k) { e[k] = o[k]; }); }
    else { o.id = uid('em'); D.employees = D.employees || []; D.employees.push(o); }
    PU.form = null; save(); view();
  }
  async function delEmp(id) {
    if (!confirm(tt('deleteAsk'))) return;
    D.employees = (D.employees || []).filter(function (e) { return e.id !== id; });
    D.advances = (D.advances || []).filter(function (a) { return a.empId !== id; });
    save(); view();
  }
  function newAdv() { PU.form = { kind: 'adv' }; view(); }
  function saveAdv() {
    var a = { id: uid('av'), empId: $('#pa_emp').value, amount: n($('#pa_amt').value), installment: n($('#pa_inst').value),
      date: $('#pa_date').value || today(), method: $('#pa_m').value, note: ($('#pa_note').value || '').trim() };
    if (!a.amount) { toast(tt('amount')); return; }
    D.advances = D.advances || []; D.advances.push(a);
    PU.form = null; PU.t = 'adv'; save(); view();
  }
  async function delAdv(id) {
    if (!confirm(tt('deleteAsk'))) return;
    D.advances = (D.advances || []).filter(function (a) { return a.id !== id; }); save(); view();
  }
  function saveSet() {
    var s = pset();
    s.gosiEmp = n($('#pp_ge').value) / 100; s.gosiCo = n($('#pp_gc').value) / 100;
    s.gosiOther = n($('#pp_go').value) / 100; s.base = $('#pp_base').value;
    (D.payrolls || []).forEach(function (p) { if (p.status !== 'posted') (p.lines || []).forEach(recalc); });
    save(); toast(tt('save')); view();
  }
  function cancel() { PU.form = null; view(); }
  function tab(t) { PU.t = t; PU.form = null; PU.open = null; view(); }

  /* ---------- مستندات ---------- */
  function curRun() { return (D.payrolls || []).filter(function (x) { return x.id === PU.open; })[0]; }
  function docHead(title) {
    return '<div class="doc" dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '"><div class="dh"><div><div class="coname">' + esc(D.co.name || '') + '</div>' +
      '<div class="small">' + (D.co.vat ? 'VAT: ' + esc(D.co.vat) : '') + '</div></div>' +
      '<div style="text-align:end"><h2>' + esc(title) + '</h2><div class="small">' + esc(today()) + '</div></div></div>';
  }
  function printRun() {
    var p = curRun(); if (!p) return;
    var t = totals(p);
    var rows = (p.lines || []).map(function (l) {
      return '<tr><td>' + esc(l.name) + '</td><td>' + f(l.basic) + '</td><td>' + f(l.allow) + '</td><td>' + f(l.bonus) + '</td><td>' + f(l.gosiEmp) + '</td><td>' + f(l.ded) + '</td><td>' + f(l.adv) + '</td><td>' + f(l.net) + '</td></tr>';
    }).join('');
    var html = docHead(tt('pay') + ' — ' + p.month) +
      '<table class="items" style="width:100%"><tr><th>' + tt('name') + '</th><th>' + tt('basic') + '</th><th>' + tt('allow') + '</th><th>' + tt('bonus') + '</th><th>' + tt('gosiEmp') + '</th><th>' + tt('ded') + '</th><th>' + tt('advDed') + '</th><th>' + tt('net') + '</th></tr>' +
      rows + '<tr class="grand"><td><b>' + tt('total') + '</b></td><td>' + f(t.basic) + '</td><td>' + f(t.allow) + '</td><td>' + f(t.bonus) + '</td><td>' + f(t.ge) + '</td><td>' + f(t.ded) + '</td><td>' + f(t.adv) + '</td><td><b>' + f(t.net) + '</b></td></tr></table>' +
      '<div class="thanks">' + esc(D.co.name || '') + ' · ' + tt('pay') + ' ' + esc(p.month) + '</div></div>';
    document.getElementById('printArea').innerHTML = html;
    window.print();
  }
  function slips() {
    var p = curRun(); if (!p) return;
    var html = (p.lines || []).map(function (l) {
      var e = emp(l.empId) || {};
      return docHead(tt('slipNote')) +
        '<div class="buyer"><b>' + esc(l.name) + '</b> · ' + esc(e.job || '') + ' · ' + esc(e.iqama || '') + '</div>' +
        '<table class="items" style="width:100%"><tr><th>' + tt('basic') + '</th><th>' + tt('allow') + '</th><th>' + tt('bonus') + '</th><th>' + tt('gosiEmp') + '</th><th>' + tt('ded') + '</th><th>' + tt('advDed') + '</th><th>' + tt('net') + '</th></tr>' +
        '<tr><td>' + f(l.basic) + '</td><td>' + f(l.allow) + '</td><td>' + f(l.bonus) + '</td><td>' + f(l.gosiEmp) + '</td><td>' + f(l.ded) + '</td><td>' + f(l.adv) + '</td><td><b>' + f(l.net) + '</b></td></tr></table>' +
        '<div class="thanks">' + tt('pay') + ' ' + esc(p.month) + ' · ' + tt('slipNote') + '</div>' +
        '<div style="page-break-after:always"></div>';
    }).join('');
    document.getElementById('printArea').innerHTML = html;
    window.print();
  }

  /* ---------- ملف حماية الأجور WPS / مدد ---------- */
  function wpsSet() {
    D.pay = D.pay || {};
    if (D.pay.mol === undefined) D.pay.mol = '';
    if (D.pay.payIban === undefined) D.pay.payIban = '';
    if (D.pay.bankCode === undefined) D.pay.bankCode = '';
    return D.pay;
  }
  function ibanOk(s) { return /^SA[0-9A-Z]{22}$/.test(String(s || '').replace(/\s+/g, '').toUpperCase()); }
  function idOk(s) { return /^[12][0-9]{9}$/.test(String(s || '').replace(/\s+/g, '')); }
  function wpsIssues(p) {
    var s = wpsSet(), out = [];
    var ar = lang === 'ar';
    if (!String(s.mol || '').trim()) out.push(ar ? 'رقم المنشأة في قوى/مدد ناقص في إعدادات الراتب' : 'Establishment (MOL) number is missing in payroll settings');
    if (!ibanOk(s.payIban)) out.push(ar ? 'آيبان المنشأة للرواتب ناقص أو مش صحيح (SA + ٢٢ خانة)' : 'Employer payroll IBAN missing or invalid (SA + 22)');
    if (!String((D.co && D.co.cr) || '').trim()) out.push(ar ? 'السجل التجاري ناقص في إعدادات الشركة' : 'CR number missing in company settings');
    (p.lines || []).forEach(function (l) {
      var e = emp(l.empId) || {};
      if (!idOk(e.iqama)) out.push((l.name || '') + ': ' + (ar ? 'رقم الهوية/الإقامة لازم ١٠ أرقام يبدأ بـ ١ أو ٢' : 'ID must be 10 digits starting with 1 or 2'));
      if (!ibanOk(e.iban)) out.push((l.name || '') + ': ' + (ar ? 'آيبان الموظف ناقص أو مش صحيح' : 'Employee IBAN missing or invalid'));
      if (e.gosiWage && Math.abs(n(n(l.basic) + n(l.housing)) - n(e.gosiWage)) > 0.5)
        out.push((l.name || '') + ': ' + (ar ? 'الأساسي + السكن ≠ الأجر المسجل في التأمينات' : 'Basic + housing differs from the GOSI wage'));
      if (n(l.net) <= 0) out.push((l.name || '') + ': ' + (ar ? 'صافي الراتب صفر أو سالب' : 'Net pay is zero or negative'));
    });
    return out;
  }
  function wpsSif(p, payDate) {
    var s = wpsSet(), c = D.co || {};
    var d = (payDate || today()).replace(/-/g, '');
    var ref = 'TM' + d + String(new Date().getHours()) + String(new Date().getMinutes()) + String(new Date().getSeconds());
    var bank = (s.bankCode || '').toUpperCase().slice(0, 4) || 'BANK';
    var lines = [];
    var total = 0;
    (p.lines || []).forEach(function (l) { total = n(total + n(l.net)); });
    /* سطر الرأس */
    lines.push([bank, String(s.mol || ''), String(s.payIban || '').replace(/\s+/g, '').toUpperCase(), 'SAR', d, String(total.toFixed(2)).replace('.', ','), d, ref, '', String(s.mol || '')].join('\t'));
    /* سطر لكل موظف */
    (p.lines || []).forEach(function (l) {
      var e = emp(l.empId) || {};
      var basic = n(l.basic), housing = n(l.housing), other = n(n(l.allow) - n(l.housing)), ded = n(n(l.ded) + n(l.adv) + n(l.gosiEmp));
      lines.push([
        String(n(l.net).toFixed(2)).replace('.', ','),
        String(e.iban || '').replace(/\s+/g, '').toUpperCase(),
        String(l.name || '').toUpperCase(),
        String(e.bank || '').toUpperCase(),
        'SALARY ' + p.month,
        '', String(basic.toFixed(2)).replace('.', ','), String(housing.toFixed(2)).replace('.', ','),
        String(other.toFixed(2)).replace('.', ','), String(ded.toFixed(2)).replace('.', ','),
        String(e.iqama || '')
      ].join('\t'));
    });
    return lines.join('\r\n');
  }
  function wpsExport() {
    var p = curRun(); if (!p) return;
    var ar = lang === 'ar';
    var iss = wpsIssues(p);
    if (iss.length) {
      var pa0 = document.getElementById('printArea');
      alert((ar ? 'لازم تصلّح الحاجات دي قبل الملف:\n\n' : 'Fix these before exporting:\n\n') + iss.slice(0, 12).join('\n'));
      return;
    }
    var d = (document.getElementById('wps_date') || {}).value || today();
    dl('wps-sif-' + p.month + '.txt', wpsSif(p, d), 'text/plain;charset=utf-8');
    toast(ar ? 'اتنزل الملف — قارنه بقالب بنكك قبل الرفع' : 'File downloaded — compare it with your bank template before uploading');
  }
  function wpsCheckView() {
    var p = curRun(); if (!p) return '';
    var ar = lang === 'ar', iss = wpsIssues(p);
    var s = wpsSet();
    return '<div class="card"><h3>' + (ar ? 'ملف حماية الأجور (WPS / مدد)' : 'WPS / Mudad file') + '</h3>' +
      '<div class="grid"><div><label>' + (ar ? 'رقم المنشأة في قوى/مدد' : 'Establishment (MOL) no') + '</label><input id="wps_mol" value="' + esc(s.mol || '') + '" onchange="Payroll.saveWps(\'mol\',this.value)"></div>' +
      '<div><label>' + (ar ? 'آيبان المنشأة للرواتب' : 'Employer payroll IBAN') + '</label><input id="wps_iban" dir="ltr" value="' + esc(s.payIban || '') + '" onchange="Payroll.saveWps(\'payIban\',this.value)"></div></div>' +
      '<div class="grid"><div><label>' + (ar ? 'رمز البنك (٤ حروف)' : 'Bank code (4 letters)') + '</label><input id="wps_bank" dir="ltr" value="' + esc(s.bankCode || '') + '" onchange="Payroll.saveWps(\'bankCode\',this.value)"></div>' +
      '<div><label>' + (ar ? 'تاريخ الصرف' : 'Pay date') + '</label><input id="wps_date" type="date" value="' + today() + '"></div></div>' +
      (iss.length
        ? '<div class="warnbox" style="margin-top:8px"><b>' + (ar ? 'فحص قبل التصدير — ' + iss.length + ' ملاحظة:' : 'Pre-export check — ' + iss.length + ' issue(s):') + '</b><br>' + iss.slice(0, 8).map(function (x) { return '• ' + esc(x); }).join('<br>') + '</div>'
        : '<div class="hint" style="margin-top:8px">✓ ' + (ar ? 'كل البيانات سليمة وجاهزة للتصدير.' : 'All checks passed.') + '</div>') +
      '<div class="row" style="margin-top:8px"><button class="btn s sm" onclick="Payroll.wpsExport()">' + (ar ? 'تنزيل ملف SIF' : 'Download SIF') + '</button>' +
      '<button class="btn s sm" onclick="Payroll.bankFile()">' + (ar ? 'CSV عام' : 'Generic CSV') + '</button></div>' +
      '<div class="hint">' + (ar ? 'الملف بيتبني حسب وسوم SIF المعتمدة (ESTB-ID / MOL-ESTBID / MOL-BAS / MOL-HAL …). كل بنك بيطلب ترتيب أعمدة مختلف — قارن الملف بقالب بنكك قبل الرفع، وممكن تستخدم CSV العام وتظبط الأعمدة عليه.' : 'The file uses the SIF tags (ESTB-ID / MOL-ESTBID / MOL-BAS / MOL-HAL …). Each bank wants a different column order — compare with your bank template before uploading, or use the generic CSV.') + '</div></div>';
  }

  function saveWps(k, v) {
    var s = wpsSet();
    s[k] = String(v || '').trim();
    save();
    toast(lang === 'ar' ? 'اتحفظ' : 'Saved');
    view();
  }

  /* ---------- تقرير اشتراكات التأمينات الشهري ---------- */
  function gosiRows(p) {
    return (p.lines || []).map(function (l) {
      var e = emp(l.empId) || {};
      var g = gosiFor(e, l);
      var base = n(n(l.basic) + (pset().base === 'basic' ? 0 : n(l.housing)));
      return { name: l.name, nat: e.nat === 'other' ? 'other' : 'sa', base: base, emp: g.emp, co: g.co, tot: n(g.emp + g.co) };
    });
  }
  function gosiView() {
    var p = curRun(); if (!p) return '';
    var ar = lang === 'ar', rows = gosiRows(p);
    var te = 0, tc = 0;
    rows.forEach(function (r) { te = n(te + r.emp); tc = n(tc + r.co); });
    return '<div class="card"><h3>' + (ar ? 'اشتراكات التأمينات (GOSI)' : 'GOSI contributions') + '</h3>' +
      '<div class="tw"><table><tr><th>' + (ar ? 'الموظف' : 'Employee') + '</th><th>' + (ar ? 'الجنسية' : 'Nationality') + '</th><th>' + (ar ? 'وعاء الاشتراك' : 'Base') + '</th><th>' + (ar ? 'حصة الموظف' : 'Employee') + '</th><th>' + (ar ? 'حصة المنشأة' : 'Employer') + '</th><th>' + (ar ? 'الإجمالي' : 'Total') + '</th></tr>' +
      rows.map(function (r) {
        return '<tr><td>' + esc(r.name) + '</td><td>' + (r.nat === 'other' ? (ar ? 'مقيم' : 'Non-Saudi') : (ar ? 'سعودي' : 'Saudi')) + '</td><td class="amt">' + f(r.base) + '</td><td class="amt">' + f(r.emp) + '</td><td class="amt">' + f(r.co) + '</td><td class="amt">' + f(r.tot) + '</td></tr>';
      }).join('') +
      '<tr><td colspan="3"><b>' + (ar ? 'الإجمالي' : 'Total') + '</b></td><td class="amt"><b>' + f(te) + '</b></td><td class="amt"><b>' + f(tc) + '</b></td><td class="amt"><b>' + f(n(te + tc)) + '</b></td></tr></table></div>' +
      '<div class="hint" style="margin-top:6px">' + (ar ? 'الوعاء والنسب من إعدادات الراتب. راجع النسب السارية عند التأمينات قبل الاعتماد.' : 'Base and rates come from payroll settings. Check the GOSI rates in force before relying on them.') + '</div>' +
      '<div class="row" style="margin-top:8px"><button class="btn s sm" onclick="Payroll.printGosi()">' + (ar ? 'طباعة' : 'Print') + '</button></div></div>';
  }
  function printGosi() {
    var p = curRun(); if (!p) return;
    var ar = lang === 'ar', rows = gosiRows(p), te = 0, tc = 0;
    rows.forEach(function (r) { te = n(te + r.emp); tc = n(tc + r.co); });
    var pa = document.getElementById('printArea'); if (!pa) return;
    pa.innerHTML = '<div class="doc" dir="' + (ar ? 'rtl' : 'ltr') + '"><h2>' + esc((D.co && D.co.name) || '') + ' — ' + (ar ? 'اشتراكات التأمينات' : 'GOSI contributions') + ' · ' + esc(p.month) + '</h2>' +
      '<table><tr><th>' + (ar ? 'الموظف' : 'Employee') + '</th><th>' + (ar ? 'الجنسية' : 'Nat') + '</th><th>' + (ar ? 'الوعاء' : 'Base') + '</th><th>' + (ar ? 'حصة الموظف' : 'Employee') + '</th><th>' + (ar ? 'حصة المنشأة' : 'Employer') + '</th><th>' + (ar ? 'الإجمالي' : 'Total') + '</th></tr>' +
      rows.map(function (r) { return '<tr><td>' + esc(r.name) + '</td><td>' + (r.nat === 'other' ? (ar ? 'مقيم' : 'Non-Saudi') : (ar ? 'سعودي' : 'Saudi')) + '</td><td>' + f(r.base) + '</td><td>' + f(r.emp) + '</td><td>' + f(r.co) + '</td><td>' + f(r.tot) + '</td></tr>'; }).join('') +
      '<tr><td colspan="3"><b>' + (ar ? 'الإجمالي' : 'Total') + '</b></td><td><b>' + f(te) + '</b></td><td><b>' + f(tc) + '</b></td><td><b>' + f(n(te + tc)) + '</b></td></tr></table>' +
      '<div class="small" style="margin-top:10px">' + (ar ? 'طُبع من سند — ' : 'Printed from Sanad — ') + today() + '</div></div>';
    window.print();
  }

  function bankFile() {
    var p = curRun(); if (!p) return;
    var head = ['name', 'iban', 'bank', 'basic', 'allowances', 'deductions', 'gosi_employee', 'advance', 'net', 'month'];
    var rows = (p.lines || []).map(function (l) {
      var e = emp(l.empId) || {};
      return [l.name, e.iban || '', e.bank || '', l.basic, l.allow, l.ded, l.gosiEmp, l.adv, l.net, p.month];
    });
    var csv = '\ufeff' + [head].concat(rows).map(function (r) {
      return r.map(function (c) { return '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"'; }).join(',');
    }).join('\r\n');
    dl('wps-' + p.month + '.csv', csv, 'text/csv;charset=utf-8');
    toast(tt('wpsNote'));
  }

  window.Payroll = {
    view: view, entries: entries, tab: tab,
    newRun: newRun, openRun: openRun, closeRun: closeRun, editLine: editLine, postRun: postRun, payRun: payRun, delRun: delRun,
    editEmp: editEmp, saveEmp: saveEmp, delEmp: delEmp, cancel: cancel,
    newAdv: newAdv, saveAdv: saveAdv, delAdv: delAdv, saveSet: saveSet,
    printRun: printRun, slips: slips, bankFile: bankFile, printEos: printEos, wpsExport: wpsExport, saveWps: saveWps, printGosi: printGosi,
    outstanding: advOutstanding
  };
})();

/* ---------- ملف الموظف: الأوراق والمستندات (سجل + مرفقات على الجهاز نفسه) ---------- */
(function () {
  'use strict';
  /* المرفقات بتتخزن على الجهاز في IndexedDB — مفيش أي رفع سحابي (Storage مقفول على المشروع). */
  var DB = null;
  function db() {
    if (DB) return Promise.resolve(DB);
    return new Promise(function (res, rej) {
      var r = indexedDB.open('sanad-files', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('f'); };
      r.onsuccess = function () { DB = r.result; res(DB); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function putFile(id, blob) {
    return db().then(function (d) {
      return new Promise(function (res, rej) {
        var tx = d.transaction('f', 'readwrite');
        tx.objectStore('f').put(blob, id);
        tx.oncomplete = function () { res(true); }; tx.onerror = function () { rej(tx.error); };
      });
    });
  }
  function getFile(id) {
    return db().then(function (d) {
      return new Promise(function (res) {
        var tx = d.transaction('f', 'readonly'), q = tx.objectStore('f').get(id);
        q.onsuccess = function () { res(q.result || null); }; q.onerror = function () { res(null); };
      });
    });
  }
  function delFile(id) {
    return db().then(function (d) {
      var tx = d.transaction('f', 'readwrite'); tx.objectStore('f').delete(id);
    }).catch(function () {});
  }
  function tt2(k) {
    var ar = {
      docs: 'الأوراق والمستندات', addDoc: 'إضافة ورقة', kind: 'نوع الورقة', num: 'رقم الورقة', issue: 'تاريخ الإصدار', expiry: 'تاريخ الانتهاء',
      open: 'عرض', noDocs: 'مفيش أوراق مسجلة للموظف ده.', expiring: 'أوراق قربت تنتهي',
      expSoon: 'تنتهي خلال', days: 'يوم', saved: 'الورقة اتسجلت', localNote: 'المرفق بيتخزن على الجهاز ده بس (مفيش رفع سحابي).',
      expired: 'منتهية', noFile: 'الملف مش موجود على الجهاز ده',
      kinds: ['إقامة / هوية', 'جواز سفر', 'عقد عمل', 'شهادة', 'تأمين طبي', 'أخرى']
    };
    var en = {
      docs: 'Documents', addDoc: 'Add document', kind: 'Document type', num: 'Document number', issue: 'Issued', expiry: 'Expires',
      open: 'Open', noDocs: 'No documents recorded for this employee.', expiring: 'Documents expiring',
      expSoon: 'expires in', days: 'days', saved: 'Document saved', localNote: 'The attachment is stored on this device only (no cloud upload).',
      expired: 'Expired', noFile: 'The file is not on this device',
      kinds: ['ID / Iqama', 'Passport', 'Employment contract', 'Certificate', 'Medical insurance', 'Other']
    };
    return (lang === 'en' ? en : ar)[k] || k;
  }
  function emps() { return D.employees || []; }
  function daysTo(d) {
    if (!d) return null;
    var t0 = new Date(); t0.setHours(0, 0, 0, 0);
    return Math.round((new Date(d + 'T00:00:00').getTime() - t0.getTime()) / 86400000);
  }
  function expiring() {
    var out = [];
    emps().forEach(function (e) {
      (e.docs || []).forEach(function (d) {
        var k = daysTo(d.expiry);
        if (k !== null && k <= 90) out.push({ emp: e, doc: d, days: k });
      });
    });
    return out.sort(function (a, b) { return a.days - b.days; });
  }
  function docsView(empId) {
    var e = emps().filter(function (x) { return x.id === empId; })[0];
    var ap = document.getElementById('app'); if (!e || !ap) return;
    var list = (e.docs || []).map(function (d, k) {
      var dd = daysTo(d.expiry), pill = '';
      if (dd !== null && dd <= 90) pill = '<span class="pill ' + (dd < 0 ? 'no' : (dd <= 30 ? 'warn' : '')) + '">' + (dd < 0 ? tt2('expired') : tt2('expSoon') + ' ' + dd + ' ' + tt2('days')) + '</span>';
      return '<div class="card"><div class="row between"><b>' + esc(d.kind || '') + '</b>' + pill + '</div>' +
        '<div class="hint">' + (d.num ? esc(d.num) + ' · ' : '') + esc(d.issue || '—') + ' → ' + esc(d.expiry || '—') + (d.fileName ? ' · ' + esc(d.fileName) : '') + '</div>' +
        '<div class="row" style="margin-top:8px">' + (d.fileId ? '<button class="btn s sm" onclick="Payroll.openDoc(\'' + esc(d.fileId) + '\')">' + tt2('open') + '</button>' : '') +
        '<button class="btn d sm" onclick="Payroll.delDoc(\'' + e.id + '\',' + k + ')">' + t('del') + '</button></div></div>';
    }).join('');
    ap.innerHTML = '<div class="row between" style="margin-bottom:8px"><h2 style="margin:0;font-size:17px">' + esc(e.name) + ' — ' + tt2('docs') + '</h2>' +
      '<button class="btn s sm" onclick="Payroll.tab(\'emp\')">‹ ' + t('back') + '</button></div>' +
      '<div class="card"><h3>' + tt2('addDoc') + '</h3>' +
      '<div class="grid"><div><label>' + tt2('kind') + '</label><select id="pd_kind">' + tt2('kinds').map(function (k) { return '<option>' + esc(k) + '</option>'; }).join('') + '</select></div>' +
      '<div><label>' + tt2('num') + '</label><input id="pd_num" dir="ltr"></div></div>' +
      '<div class="grid"><div><label>' + tt2('issue') + '</label><input id="pd_issue" type="date"></div>' +
      '<div><label>' + tt2('expiry') + '</label><input id="pd_exp" type="date"></div></div>' +
      '<label class="btn s sm" style="margin:0">' + tt2('addDoc') + '<input type="file" accept="image/*,application/pdf" style="display:none" onchange="Payroll.upDoc(\'' + e.id + '\',this.files[0])"></label>' +
      '<div class="hint" style="margin-top:8px">' + tt2('localNote') + '</div></div>' +
      (list || '<div class="card"><div class="empty">' + tt2('noDocs') + '</div></div>');
  }
  function upDoc(empId, file) {
    var e = emps().filter(function (x) { return x.id === empId; })[0]; if (!e || !file) return;
    var fid = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    var rec = {
      id: 'd' + Math.random().toString(36).slice(2, 7), kind: ($('#pd_kind') || {}).value || '', num: ($('#pd_num') || {}).value || '',
      issue: ($('#pd_issue') || {}).value || '', expiry: ($('#pd_exp') || {}).value || '',
      fileName: file.name, fileId: fid, size: file.size, ts: new Date().toISOString()
    };
    e.docs = e.docs || []; e.docs.push(rec); save();
    putFile(fid, file).catch(function () {}).then(function () { toast(tt2('saved')); docsView(empId); });
  }
  function openDoc(fid) {
    getFile(fid).then(function (b) {
      if (!b) { alert(tt2('noFile')); return; }
      var u = URL.createObjectURL(b);
      window.open(u, '_blank');
      setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
    });
  }
  async function delDoc(empId, k) {
    var e = emps().filter(function (x) { return x.id === empId; })[0]; if (!e || !e.docs) return;
    if (!confirm(t('confirmDel'))) return;
    var d = e.docs[k]; if (d && d.fileId) delFile(d.fileId);
    e.docs.splice(k, 1); save(); docsView(empId);
  }
  window.Payroll = window.Payroll || {};
  window.Payroll.docsView = docsView;
  window.Payroll.upDoc = upDoc;
  window.Payroll.openDoc = openDoc;
  window.Payroll.delDoc = delDoc;
  window.Payroll.expiring = expiring;
})();
