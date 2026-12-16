/* سند SANAD — برنامج محاسبي عربي (PWA). كل البيانات على الجهاز. */
'use strict';
var K = 'hesabat-data-v1';
var VATD = 0.15;
var D = null, tab = 'home', draft = null, ui = { q: '', pstat: '', pv: null, per: null };

/* ---------- i18n ---------- */
var I = {
  ar: {
    home: 'الرئيسية', sales: 'المبيعات', purch: 'المشتريات', stock: 'المخزون', exp: 'المصروفات',
    cl: 'العملاء', su: 'الموردون', rep: 'التقارير', set: 'الإعدادات',
    tagline: 'شريكك الذكي في إدارة أعمالك',
    month: 'ملخص الشهر الحالي', salesL: 'المبيعات', purchL: 'المشتريات', expL: 'المصروفات', profit: 'صافي الربح',
    recv: 'مستحق من العملاء', pay: 'مستحق للموردين', vatdue: 'صافي ضريبة القيمة المضافة', stockVal: 'قيمة المخزون',
    newSale: '+ فاتورة بيع', newPurch: '+ فاتورة شراء', newExp: '+ مصروف', newProd: '+ صنف',
    alerts: 'تنبيهات', lowStock: 'أصناف وصلت حد إعادة الطلب', dueInv: 'فواتير عليها متبقي',
    invoices: 'الفواتير', invoice: 'فاتورة', saleInv: 'فاتورة بيع', purchInv: 'فاتورة شراء', bill: 'فاتورة',
    newI: '+ جديدة', party: 'الطرف', customer: 'العميل', supplier: 'المورد', no: 'رقم الفاتورة', noAuto: '(اتركه فارغ للترقيم التلقائي)',
    date: 'التاريخ', lines: 'البنود', desc: 'الوصف', qty: 'الكمية', price: 'السعر (بدون ضريبة)', vatRate: 'الضريبة',
    addLine: '+ بند', del: 'حذف', subtotal: 'الإجمالي قبل الضريبة', vat: 'ضريبة القيمة المضافة', total: 'الإجمالي',
    paid: 'المدفوع', remaining: 'المتبقي', notes: 'ملاحظات', save: 'حفظ', cancel: 'إلغاء', edit: 'تعديل',
    print: 'طباعة / PDF', whatsapp: 'إرسال واتساب', paidF: 'مدفوعة', partF: 'مدفوعة جزئياً', unpaid: 'غير مدفوعة',
    status: 'الحالة', all: 'الكل', search: 'بحث…', noData: 'لا يوجد بيانات بعد.',
    collect: 'تحصيل', collectT: 'التحصيل والدفعات', amount: 'المبلغ', method: 'طريقة الدفع', cash: 'نقداً', bank: 'تحويل بنكي', card: 'شبكة / بطاقة',
    recents: 'أحدث الدفعات', invRef: 'الفاتورة', addPay: 'تسجيل دفعة', payAll: 'دفع الكامل',
    stockT: 'الأصناف والمخزون', code: 'الكود', name: 'الاسم', unit: 'الوحدة', buy: 'سعر الشراء', sell: 'سعر البيع',
    opening: 'كمية افتتاحية', openingCost: 'تكلفة الافتتاحي', reorder: 'حد إعادة الطلب', exempt: 'معفى', tax: 'ضريبة',
    onHand: 'الكمية الحالية', avgCost: 'متوسط التكلفة', valCost: 'قيمة المخزون', valSale: 'قيمة البيع المتوقعة', expProfit: 'ربح متوقع',
    moves: 'حركة الصنف', adj: 'جرد / تسوية', adjQty: 'الكمية (+ إضافة / - صرف)', adjNote: 'السبب / ملاحظة',
    addProd: 'حفظ الصنف', products: 'الأصناف', exportCsv: 'تصدير CSV', importCsv: 'استيراد CSV', printCount: 'طباعة جرد',
    bal: 'الرصيد', inM: 'إضافة', outM: 'صرف', openingM: 'افتتاحي', adjustM: 'تسوية', ref: 'المرجع', runningBal: 'الرصيد بعد الحركة',
    noProds: 'لا توجد أصناف بعد. اضغط «+ صنف».', lowStockShort: 'تحت حد الطلب',
    statement: 'كشف حساب', aging: 'أعمار الديون', from: 'من', to: 'إلى', age0: '٠-٣٠', age1: '٣١-٦٠', age2: '٦١-٩٠', age3: '+٩٠',
    invDate: 'التاريخ', debit: 'مدين', credit: 'دائن', export: 'تصدير', balance: 'الرصيد',
    expCat: 'البند', expDesc: 'الوصف', expAmt: 'المبلغ (بدون ضريبة)', addExp: 'إضافة',
    cats: ['إيجار','رواتب','كهرباء وماء','اتصالات','وقود ومواصلات','مستلزمات','تسويق','صيانة','أخرى'],
    reports: 'التقارير', period: 'الفترة', vatReturn: 'ملخص ضريبة القيمة المضافة', outputVat: 'ضريبة المخرجات (مبيعات)',
    inputVat: 'ضريبة المدخلات (مشتريات ومصروفات)', netVat: 'صافي الضريبة', due: 'مستحق للهيئة', refund: 'مسترد',
    pl: 'الأرباح والخسائر', gross: 'إجمالي الربح', custBal: 'أرصدة العملاء', supBal: 'أرصدة الموردين', stockReport: 'تقييم المخزون',
    settings: 'الإعدادات', coName: 'اسم المنشأة', coVat: 'الرقم الضريبي', coCr: 'السجل التجاري', coPhone: 'الجوال', coAddr: 'العنوان',
    currency: 'العملة', defaultVat: 'نسبة الضريبة الافتراضية', logoUp: 'شعار المنشأة للفواتير', removeLogo: 'حذف الشعار',
    backup: 'النسخ الاحتياطي', backupHint: 'بياناتك محفوظة على جهازك فقط. خد نسخة احتياطية بشكل دوري.',
    dlBackup: 'تحميل نسخة', restore: 'استرجاع نسخة', langL: 'اللغة', installHint: 'تثبيت على الموبايل: من قائمة المتصفح اختر «إضافة إلى الشاشة الرئيسية».',
    taxInv: 'فاتورة ضريبية مبسطة', taxInvP: 'فاتورة ضريبية (مشتريات)', qrNote: 'رمز الاستجابة السريعة للفاتورة الإلكترونية',
    seller: 'البائع', buyer: 'المشتري', thanks: 'شكراً لتعاملكم معنا', genBy: 'أُنشئت بواسطة سند',
    confirmDel: 'تأكيد الحذف؟', saved: 'تم الحفظ', needParty: 'اختر الطرف أولاً', needItems: 'أكمل البنود',
    needName: 'اكتب الاسم', needCode: 'اكتب كود الصنف أو اسمه', dupCode: 'الكود مستخدم بالفعل',
    hasInv: 'لا يمكن الحذف، له فواتير', badFile: 'ملف غير صالح', replaceData: 'استبدال البيانات الحالية؟',
    pickProd: '— بدون صنف —', item: 'الصنف', unitP: 'حبة', phone: 'الجوال', vatNo: 'الرقم الضريبي',
    payMethod: 'طريقة', payDate: 'تاريخ الدفعة', settle: 'تسوية', over: 'المبلغ أكبر من المتبقي',
    agingT: 'أعمار الديون (المتبقي على الفواتير)', totalRem: 'إجمالي المتبقي', none: 'لا يوجد',
    lastMoves: 'آخر الحركات', view: 'عرض', back: 'رجوع', close: 'إغلاق', printRep: 'طباعة التقرير'
  },
  en: {
    home: 'Home', sales: 'Sales', purch: 'Purchases', stock: 'Inventory', exp: 'Expenses',
    cl: 'Customers', su: 'Suppliers', rep: 'Reports', set: 'Settings',
    tagline: 'Your smart business partner',
    month: 'This month', salesL: 'Sales', purchL: 'Purchases', expL: 'Expenses', profit: 'Net profit',
    recv: 'Receivable from customers', pay: 'Payable to suppliers', vatdue: 'Net VAT due', stockVal: 'Inventory value',
    newSale: '+ Sales invoice', newPurch: '+ Purchase invoice', newExp: '+ Expense', newProd: '+ Item',
    alerts: 'Alerts', lowStock: 'Items at reorder level', dueInv: 'Invoices with a balance',
    invoices: 'Invoices', invoice: 'Invoice', saleInv: 'Sales invoice', purchInv: 'Purchase invoice', bill: 'Bill',
    newI: '+ New', party: 'Party', customer: 'Customer', supplier: 'Supplier', no: 'Invoice no.', noAuto: '(leave empty for auto numbering)',
    date: 'Date', lines: 'Lines', desc: 'Description', qty: 'Qty', price: 'Price (excl. VAT)', vatRate: 'VAT',
    addLine: '+ Line', del: 'Delete', subtotal: 'Subtotal', vat: 'VAT', total: 'Total',
    paid: 'Paid', remaining: 'Remaining', notes: 'Notes', save: 'Save', cancel: 'Cancel', edit: 'Edit',
    print: 'Print / PDF', whatsapp: 'Send on WhatsApp', paidF: 'Paid', partF: 'Partially paid', unpaid: 'Unpaid',
    status: 'Status', all: 'All', search: 'Search…', noData: 'No data yet.',
    collect: 'Collect', collectT: 'Payments', amount: 'Amount', method: 'Method', cash: 'Cash', bank: 'Bank transfer', card: 'Card',
    recents: 'Recent payments', invRef: 'Invoice', addPay: 'Record payment', payAll: 'Pay full',
    stockT: 'Items & inventory', code: 'Code', name: 'Name', unit: 'Unit', buy: 'Cost', sell: 'Price',
    opening: 'Opening qty', openingCost: 'Opening cost', reorder: 'Reorder level', exempt: 'Exempt', tax: 'VAT',
    onHand: 'On hand', avgCost: 'Avg cost', valCost: 'Stock value', valSale: 'Expected sales', expProfit: 'Expected profit',
    moves: 'Item movements', adj: 'Count / adjustment', adjQty: 'Qty (+ in / - out)', adjNote: 'Reason / note',
    addProd: 'Save item', products: 'Items', exportCsv: 'Export CSV', importCsv: 'Import CSV', printCount: 'Print count sheet',
    bal: 'Balance', inM: 'In', outM: 'Out', openingM: 'Opening', adjustM: 'Adjust', ref: 'Ref', runningBal: 'Running balance',
    noProds: 'No items yet. Tap "+ Item".', lowStockShort: 'Low stock',
    statement: 'Statement', aging: 'Aging', from: 'From', to: 'To', age0: '0-30', age1: '31-60', age2: '61-90', age3: '90+',
    invDate: 'Date', debit: 'Debit', credit: 'Credit', export: 'Export', balance: 'Balance',
    expCat: 'Category', expDesc: 'Description', expAmt: 'Amount (excl. VAT)', addExp: 'Add',
    cats: ['Rent','Salaries','Utilities','Telecom','Fuel & transport','Supplies','Marketing','Maintenance','Other'],
    reports: 'Reports', period: 'Period', vatReturn: 'VAT summary', outputVat: 'Output VAT (sales)',
    inputVat: 'Input VAT (purchases & expenses)', netVat: 'Net VAT', due: 'Payable to authority', refund: 'Refundable',
    pl: 'Profit & loss', gross: 'Gross profit', custBal: 'Customer balances', supBal: 'Supplier balances', stockReport: 'Inventory valuation',
    settings: 'Settings', coName: 'Business name', coVat: 'VAT number', coCr: 'CR number', coPhone: 'Phone', coAddr: 'Address',
    currency: 'Currency', defaultVat: 'Default VAT rate', logoUp: 'Invoice logo', removeLogo: 'Remove logo',
    backup: 'Backup', backupHint: 'Your data stays on this device only. Take a backup regularly.',
    dlBackup: 'Download backup', restore: 'Restore backup', langL: 'Language', installHint: 'Install on phone: open the browser menu and choose "Add to Home Screen".',
    taxInv: 'Simplified tax invoice', taxInvP: 'Tax invoice (purchase)', qrNote: 'E-invoice QR code',
    seller: 'Seller', buyer: 'Buyer', thanks: 'Thank you for your business', genBy: 'Generated by Sanad',
    confirmDel: 'Delete?', saved: 'Saved', needParty: 'Pick the party first', needItems: 'Complete the lines',
    needName: 'Enter a name', needCode: 'Enter item code or name', dupCode: 'Code already used',
    hasInv: 'Cannot delete, has invoices', badFile: 'Invalid file', replaceData: 'Replace current data?',
    pickProd: '— no item —', item: 'Item', unitP: 'pc', phone: 'Phone', vatNo: 'VAT no.',
    payMethod: 'Method', payDate: 'Payment date', settle: 'Settle', over: 'Amount exceeds the balance',
    agingT: 'Aging (open balances)', totalRem: 'Total remaining', none: 'None',
    lastMoves: 'Latest movements', view: 'View', back: 'Back', close: 'Close', printRep: 'Print report'
  }
};
var lang = 'ar';
function t(k) { var v = (I[lang] || I.ar)[k]; return v === undefined ? (I.ar[k] || k) : v; }
function catName(i) { var c = t('cats'); return (c && c[i]) || ''; }

/* ---------- state ---------- */
function load() {
  var d = null;
  try { d = JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) { d = null; }
  if (!d || typeof d !== 'object') d = {};
  d.co = d.co || {};
  if (!d.co.vatRate) d.co.vatRate = VATD;
  if (!d.co.cur) d.co.cur = 'SAR';
  ['clients', 'suppliers', 'invoices', 'expenses', 'products', 'adj', 'payments'].forEach(function (k) { if (!Array.isArray(d[k])) d[k] = []; });
  d.seq = d.seq || { S: 0, P: 0 };
  d.lang = d.lang || 'ar';
  return d;
}
function save() { try { localStorage.setItem(K, JSON.stringify(D)); } catch (e) { alert('storage full'); } }
function boot() {
  D = load(); lang = D.lang || 'ar';
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  var lb = document.getElementById('langbtn'); if (lb) lb.textContent = lang === 'ar' ? 'EN' : 'ع';
  var tg = document.getElementById('tagline'); if (tg) tg.textContent = t('tagline');
  if (deepLinks()) return;
  render();
}
function toggleLang() { lang = lang === 'ar' ? 'en' : 'ar'; D.lang = lang; save(); boot(); }

/* ---------- helpers ---------- */
function $(s) { return document.querySelector(s); }
function n(v) { return Math.round((+v || 0) * 100) / 100; }
function f(v) { return n(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function cur() { return D.co.cur || 'SAR'; }
function money(v) { return f(v) + ' ' + cur(); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function nowISO() { var d = new Date(), o = -d.getTimezoneOffset(), s = o >= 0 ? '+' : '-', a = Math.abs(o);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + 'T' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0') + s + String(Math.floor(a / 60)).padStart(2, '0') + ':' + String(a % 60).padStart(2, '0'); }
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function vatR() { return n(D.co.vatRate || VATD); }
function per() { if (!ui.per) { var t0 = today(); ui.per = { from: t0.slice(0, 8) + '01', to: t0 }; } return ui.per; }
function monthStart() { return today().slice(0, 8) + '01'; }

/* ---------- totals & stock ---------- */
function lineRate(l) { return typeof l.vat === 'number' ? l.vat : (l.vat ? vatR() : 0); }
function tot(inv) {
  var sub = 0, vat = 0;
  (inv.items || []).forEach(function (x) { var a = n(x.q) * n(x.p); sub += a; vat += a * lineRate(x); });
  return { sub: n(sub), vat: n(vat), total: n(sub + vat) };
}
function partyName(kind, id) { var p = (D[kind] || []).find(function (x) { return x.id == id; }); return p ? p.name : '—'; }
function paidOf(inv) {
  var p = n(inv.paid || 0);
  D.payments.forEach(function (x) { if (x.invId == inv.id) p += n(x.amt); });
  return n(p);
}
function remOf(inv) { return n(tot(inv).total - paidOf(inv)); }
function statOf(inv) { var r = remOf(inv); return r <= 0.004 ? 'paid' : (paidOf(inv) > 0 ? 'part' : 'unpaid'); }
function statPill(inv) {
  var s = statOf(inv), cls = s === 'paid' ? 'ok' : (s === 'part' ? 'warn' : 'no'), lab = s === 'paid' ? t('paidF') : (s === 'part' ? t('partF') : t('unpaid'));
  return '<span class="pill ' + cls + '">' + lab + '</span>';
}
function stockMap() {
  var m = {};
  D.products.forEach(function (p) {
    m[p.id] = { qty: n(p.open), inQty: n(p.open), inVal: n(p.open) * n(p.openCost || p.buy), sold: 0, bought: 0 };
  });
  D.invoices.forEach(function (i) {
    (i.items || []).forEach(function (it) {
      var s = m[it.pid]; if (!s) return;
      var q = n(it.q);
      if (i.type === 'P') { s.qty = n(s.qty + q); s.inQty = n(s.inQty + q); s.inVal = n(s.inVal + q * n(it.p)); s.bought = n(s.bought + q); }
      else { s.qty = n(s.qty - q); s.sold = n(s.sold + q); }
    });
  });
  D.adj.forEach(function (a) { var s = m[a.pid]; if (s) s.qty = n(s.qty + n(a.qty)); });
  Object.keys(m).forEach(function (k) {
    var s = m[k]; s.avg = s.inQty ? n(s.inVal / s.inQty) : 0; s.val = n(s.qty * s.avg);
  });
  return m;
}
function prodMoves(pid) {
  var out = [], p = (D.products || []).find(function (x) { return x.id == pid; });
  if (!p) return out;
  if (n(p.open)) out.push({ date: p.openDate || '', type: 'open', qty: n(p.open), cost: n(p.openCost || p.buy), ref: '', note: '', ts: '' });
  D.invoices.forEach(function (i) {
    (i.items || []).forEach(function (it) {
      if (it.pid != pid || !n(it.q)) return;
      out.push({ date: i.date, type: i.type === 'P' ? 'in' : 'out', qty: i.type === 'P' ? n(it.q) : -n(it.q), cost: n(it.p), ref: i.no, note: partyName(i.type === 'P' ? 'suppliers' : 'clients', i.party), ts: i.ts || '' });
    });
  });
  D.adj.forEach(function (a) { if (a.pid == pid) out.push({ date: a.date, type: 'adj', qty: n(a.qty), cost: 0, ref: '', note: a.note || '', ts: a.ts || '' }); });
  out.sort(function (a, b) { return (a.date + (a.ts || '')).localeCompare(b.date + (b.ts || '')); });
  var bal = 0; out.forEach(function (m) { bal = n(bal + m.qty); m.bal = bal; });
  return out;
}
function lowStock() {
  var m = stockMap();
  return D.products.filter(function (p) { var s = m[p.id]; return n(p.reorder) > 0 && s && s.qty <= n(p.reorder); })
    .map(function (p) { return { p: p, qty: m[p.id].qty }; });
}
function openInvoices(type) {
  return D.invoices.filter(function (i) { return (!type || i.type === type) && remOf(i) > 0.004; })
    .sort(function (a, b) { return b.date.localeCompare(a.date); });
}

/* ---------- router ---------- */
var ICON = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>',
  sales: '<path d="M6 3h9l4 4v14H6z"/><path d="M9.5 12h5M9.5 16h5"/>',
  purch: '<path d="M4 8h16v12H4z"/><path d="M12 3v8m0 0 3-3m-3 3L9 8"/>',
  stock: '<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  exp: '<path d="M3 7h18v12H3z"/><path d="M3 7l2-3h12l2 3"/><path d="M16 13h2"/>',
  cl: '<circle cx="9" cy="8" r="3"/><path d="M3.5 20c0-3 2.5-5.5 5.5-5.5s5.5 2.5 5.5 5.5"/><path d="M16.5 11a2.5 2.5 0 1 0 0-5"/>',
  su: '<path d="M3 16V6h10v10"/><path d="M13 10h4l4 4v2h-8"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
  rep: '<path d="M4 4v16h16"/><rect x="7" y="12" width="3" height="6"/><rect x="12" y="8" width="3" height="10"/><rect x="17" y="14" width="3" height="4"/>',
  set: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'
};
var TABS = ['home', 'sales', 'purch', 'stock', 'exp', 'cl', 'su', 'rep', 'set'];
function nav() {
  var el = $('#nav'); if (!el) return;
  el.innerHTML = TABS.map(function (x) {
    return '<button class="' + (x === tab ? 'on' : '') + '" onclick="go(\'' + x + '\')"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + ICON[x] + '</svg></span>' + t(x) + '</button>';
  }).join('');
}
function go(x) { tab = x; draft = null; ui.q = ''; render(); }
function render() {
  nav();
  var v = { home: home, sales: function () { invList('S'); }, purch: function () { invList('P'); }, stock: stockView, exp: expView, cl: function () { party('clients'); }, su: function () { party('suppliers'); }, rep: repView, set: setView }[tab];
  if (v) v();
  window.scrollTo(0, 0);
}
function head(title, extra) {
  return '<div class="row between" style="margin:2px 0 8px"><h2 style="margin:0">' + title + '</h2><div class="row">' + (extra || '') + '</div></div>';
}

/* ---------- home ---------- */
function sums(from, to) {
  var s = { sub: 0, vat: 0 }, p = { sub: 0, vat: 0 }, es = 0, ev = 0;
  D.invoices.forEach(function (i) {
    if (i.date < from || i.date > to) return;
    var T = tot(i), o = i.type === 'S' ? s : p;
    o.sub += T.sub; o.vat += T.vat;
  });
  D.expenses.forEach(function (e) {
    if (e.date < from || e.date > to) return;
    es += n(e.amt); if (e.vat) ev += n(e.amt) * vatR();
  });
  return { s: s, p: p, es: n(es), ev: n(ev), net: n(s.sub - p.sub - es) };
}
function home() {
  var m = sums(monthStart(), today()), sm = stockMap();
  var rec = 0, pay = 0;
  D.invoices.forEach(function (i) { var r = remOf(i); if (i.type === 'S') rec += r; else pay += r; });
  var invVal = 0; Object.keys(sm).forEach(function (k) { invVal += sm[k].val; });
  var low = lowStock(), due = openInvoices();
  var alerts = '';
  if (low.length) alerts += '<div class="alert warn" onclick="go(\'stock\')"><b>' + t('lowStock') + '</b>: ' + ': <b>' + low.length + '</b> — ' + low.slice(0, 3).map(function (x) { return esc(x.p.name) + ' (' + f(x.qty) + ')'; }).join('، ') + '</div>';
  if (due.length) alerts += '<div class="alert" onclick="payView()"><b>' + t('dueInv') + '</b>: ' + ': <b>' + due.length + '</b> — ' + f(due.reduce(function (a, i) { return a + remOf(i); }, 0)) + ' ' + cur() + '</div>';
  $('#app').innerHTML =
    '<h2>' + t('month') + '</h2><div class="grid3">' +
    '<div class="card stat"><span>' + t('salesL') + '</span><b class="pos">' + f(m.s.sub) + '</b></div>' +
    '<div class="card stat"><span>' + t('purchL') + '</span><b>' + f(m.p.sub) + '</b></div>' +
    '<div class="card stat"><span>' + t('expL') + '</span><b>' + f(m.es) + '</b></div>' +
    '<div class="card stat"><span>' + t('profit') + '</span><b class="' + (m.net >= 0 ? 'pos' : 'neg') + '">' + f(m.net) + '</b></div>' +
    '<div class="card stat"><span>' + t('recv') + '</span><b>' + f(rec) + '</b></div>' +
    '<div class="card stat"><span>' + t('pay') + '</span><b>' + f(pay) + '</b></div>' +
    '<div class="card stat"><span>' + t('vatdue') + '</span><b>' + f(m.s.vat - m.p.vat - m.ev) + '</b></div>' +
    '<div class="card stat"><span>' + t('stockVal') + '</span><b>' + f(invVal) + '</b></div></div>' +
    (alerts ? '<h3>' + t('alerts') + '</h3>' + alerts : '') +
    '<div class="card"><div class="row"><button class="btn" onclick="go(\'sales\');newInv(\'S\')">' + t('newSale') + '</button>' +
    '<button class="btn s" onclick="go(\'purch\');newInv(\'P\')">' + t('newPurch') + '</button>' +
    '<button class="btn s" onclick="go(\'exp\')">' + t('newExp') + '</button>' +
    '<button class="btn s" onclick="payView()">' + t('collect') + '</button></div></div>';
}

/* ---------- invoices ---------- */
function invList(type) {
  if (draft && draft.type === type) { invForm(); return; }
  var key = type === 'S' ? 'clients' : 'suppliers';
  var L = D.invoices.filter(function (i) { return i.type === type; }).sort(function (a, b) { return (b.date + (b.ts || '')).localeCompare(a.date + (a.ts || '')); });
  var rows = L.map(function (i) {
    var T = tot(i), r = remOf(i);
    return '<div class="li" onclick="editInv(\'' + i.id + '\')"><div class="t"><b>' + esc(i.no) + ' · ' + esc(partyName(key, i.party)) + '</b>' +
      '<small>' + esc(i.date) + ' · ' + (i.items || []).length + ' ' + t('lines') + '</small></div>' +
      '<div style="text-align:end"><div class="amt">' + f(T.total) + '</div>' + statPill(i) + '</div></div>';
  }).join('');
  $('#app').innerHTML = head(t(type === 'S' ? 'saleInv' : 'purchInv'),
    '<button class="btn s sm" onclick="payView(\'' + type + '\')">' + t('collect') + '</button><button class="btn sm" onclick="newInv(\'' + type + '\')">' + t('newI') + '</button>') +
    '<div class="card">' + (rows || '<div class="empty">' + t('noData') + '</div>') + '</div>';
}
function newInv(type) {
  draft = { id: uid(), type: type, no: '', date: today(), party: '', items: [{ d: '', pid: '', q: 1, p: 0, vat: vatR() }], paid: 0, note: '', ts: nowISO() };
  invForm();
}
function editInv(id) { draft = JSON.parse(JSON.stringify(D.invoices.find(function (i) { return i.id == id; }))); draft.edit = 1; invForm(); }
function invForm() {
  var d = draft, key = d.type === 'S' ? 'clients' : 'suppliers', T = tot(d), parties = D[key];
  var prodOpts = function (sel) {
    return '<option value="">' + t('pickProd') + '</option>' + D.products.map(function (p) {
      return '<option value="' + p.id + '"' + (p.id == sel ? ' selected' : '') + '>' + esc(p.code ? p.code + ' — ' : '') + esc(p.name) + '</option>';
    }).join('');
  };
  var rateOpts = function (r) {
    return [[vatR(), f(vatR() * 100) + '%'], [0.14, '14%'], [0, t('exempt')]].map(function (o) {
      return '<option value="' + o[0] + '"' + (Math.abs(n(r) - o[0]) < 1e-9 ? ' selected' : '') + '>' + o[1] + '</option>';
    }).join('');
  };
  $('#app').innerHTML = '<div class="row between"><h2>' + (d.edit ? t('edit') : t('newI')) + ' · ' + t(d.type === 'S' ? 'saleInv' : 'purchInv') + '</h2>' +
    '<button class="btn s sm" onclick="go(\'' + (d.type === 'S' ? 'sales' : 'purch') + '\')">' + t('back') + '</button></div>' +
    '<div class="card"><label>' + t(d.type === 'S' ? 'customer' : 'supplier') + '</label>' +
    '<select onchange="draft.party=this.value">' + '<option value="">—</option>' + parties.map(function (x) { return '<option value="' + x.id + '"' + (x.id == d.party ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select>' +
    '<div class="grid"><div><label>' + t('no') + ' ' + t('noAuto') + '</label><input value="' + esc(d.no) + '" onchange="draft.no=this.value"></div>' +
    '<div><label>' + t('date') + '</label><input type="date" value="' + d.date + '" onchange="draft.date=this.value"></div></div>' +
    '<h3>' + t('lines') + '</h3>' +
    d.items.map(function (x, k) {
      var amt = n(x.q) * n(x.p), vr = lineRate(x);
      return '<div style="border-top:1px solid #eef2f6;padding-top:8px;margin-top:6px">' +
        '<label>' + t('item') + '</label><select onchange="setLine(' + k + ',this.value)">' + prodOpts(x.pid) + '</select>' +
        '<input placeholder="' + t('desc') + '" value="' + esc(x.d) + '" onchange="draft.items[' + k + '].d=this.value">' +
        '<div class="grid"><div><label>' + t('qty') + '</label><input type="number" step="any" inputmode="decimal" value="' + x.q + '" onchange="draft.items[' + k + '].q=this.value;invForm()"></div>' +
        '<div><label>' + t('price') + '</label><input type="number" step="any" inputmode="decimal" value="' + x.p + '" onchange="draft.items[' + k + '].p=this.value;invForm()"></div></div>' +
        '<div class="row between"><div style="flex:1"><label>' + t('vatRate') + '</label><select onchange="draft.items[' + k + '].vat=+this.value;invForm()">' + rateOpts(vr) + '</select></div>' +
        '<div class="amt" style="padding-top:14px">' + f(amt + amt * vr) + '</div></div>' +
        (d.items.length > 1 ? '<button class="btn d" onclick="draft.items.splice(' + k + ',1);invForm()">' + t('del') + '</button>' : '') + '</div>';
    }).join('') +
    '<div style="margin-top:8px"><button class="btn s sm" onclick="draft.items.push({d:\'\',pid:\'\',q:1,p:0,vat:' + vatR() + '});invForm()">' + t('addLine') + '</button></div>' +
    '<table style="margin-top:10px"><tr><td>' + t('subtotal') + '</td><td class="amt">' + f(T.sub) + '</td></tr>' +
    '<tr><td>' + t('vat') + '</td><td class="amt">' + f(T.vat) + '</td></tr>' +
    '<tr><td><b>' + t('total') + '</b></td><td class="amt"><b>' + f(T.total) + '</b></td></tr></table>' +
    '<label>' + t('paid') + '</label><input type="number" step="any" inputmode="decimal" value="' + (d.paid || 0) + '" onchange="draft.paid=this.value">' +
    '<label>' + t('notes') + '</label><textarea rows="2" onchange="draft.note=this.value">' + esc(d.note) + '</textarea>' +
    '<div class="row" style="margin-top:6px"><button class="btn" onclick="saveInv()">' + t('save') + '</button>' +
    '<button class="btn s" onclick="go(\'' + (d.type === 'S' ? 'sales' : 'purch') + '\')">' + t('cancel') + '</button>' +
    (d.edit ? '<button class="btn s" onclick="printInv(draft.id)">' + t('print') + '</button><button class="btn wa" onclick="waInv(draft.id)">' + t('whatsapp') + '</button><button class="btn d" onclick="delInv()">' + t('del') + '</button>' : '') + '</div></div>';
}
function setLine(k, pid) {
  var l = draft.items[k], p = D.products.find(function (x) { return x.id == pid; });
  l.pid = pid;
  if (p) {
    l.d = p.name; l.p = n(draft.type === 'P' ? p.buy : p.sell); l.vat = n(p.vatr == null ? vatR() : p.vatr);
  }
  invForm();
}
function saveInv() {
  var d = draft;
  if (!d.party) return alert(t('needParty'));
  if (!d.items.length || d.items.some(function (x) { return !x.d && !n(x.p); })) return alert(t('needItems'));
  if (!d.no) { d.no = (d.type === 'S' ? 'INV-' : 'BILL-') + String(++D.seq[d.type]).padStart(4, '0'); }
  if (!d.ts) d.ts = nowISO();
  d.paid = n(d.paid);
  var o = JSON.parse(JSON.stringify(d)); delete o.edit;
  var i = D.invoices.findIndex(function (x) { return x.id == d.id; });
  if (i >= 0) D.invoices[i] = o; else D.invoices.push(o);
  save(); draft = null; render();
}
function delInv() {
  if (!confirm(t('confirmDel'))) return;
  D.invoices = D.invoices.filter(function (i) { return i.id != draft.id; });
  D.payments = D.payments.filter(function (p) { return p.invId != draft.id; });
  save(); draft = null; render();
}

/* ---------- ZATCA QR (TLV base64) ---------- */
function zatcaPayload(inv) {
  var T = tot(inv), bytes = [];
  function push(tag, val) {
    var enc = new TextEncoder().encode(String(val == null ? '' : val));
    if (enc.length > 255) enc = enc.slice(0, 255);
    bytes.push(tag, enc.length);
    for (var i = 0; i < enc.length; i++) bytes.push(enc[i]);
  }
  var ts = inv.ts || (inv.date + 'T00:00:00Z');
  push(1, D.co.name || '');
  push(2, D.co.vat || '');
  push(3, ts);
  push(4, T.total.toFixed(2));
  push(5, T.vat.toFixed(2));
  var s = '';
  for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s);
}
function qrSvg(text, px) {
  try { return SanadQR.svg(text, { size: px || 118, level: 'M', quiet: 2 }); }
  catch (e) { return '<div style="font-size:11px">QR</div>'; }
}
function invDoc(inv) {
  var T = tot(inv), key = inv.type === 'S' ? 'clients' : 'suppliers', p = D[key].find(function (x) { return x.id == inv.party; }) || {};
  var brand = D.co.logo ? '<img src="' + D.co.logo + '" alt="">' : '<div class="coname">' + esc(D.co.name || 'سند') + '</div>';
  var rows = (inv.items || []).map(function (x, i) {
    var a = n(x.q) * n(x.p), vr = lineRate(x);
    return '<tr><td>' + (i + 1) + '</td><td>' + esc(x.d) + '</td><td>' + f(x.q) + '</td><td>' + f(x.p) + '</td><td>' + f(vr * 100) + '%</td><td>' + f(a + a * vr) + '</td></tr>';
  }).join('');
  var title = inv.type === 'S' ? t('taxInv') : t('taxInvP');
  var pay = paidOf(inv), rem = remOf(inv);
  var meta = [];
  if (D.co.vat) meta.push(t('coVat') + ': ' + esc(D.co.vat));
  if (D.co.cr) meta.push(t('coCr') + ': ' + esc(D.co.cr));
  if (D.co.phone) meta.push(esc(D.co.phone));
  if (D.co.addr) meta.push(esc(D.co.addr));
  return '<div class="doc" dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '">' +
    '<div class="dh"><div>' + brand + '<div class="small" style="margin-top:6px">' + meta.join('<br>') + '</div></div>' +
    '<div style="text-align:end"><h2>' + title + '</h2><div class="small">' + t('no') + ': <b>' + esc(inv.no) + '</b><br>' +
    t('date') + ': ' + esc(inv.date) + '<br>' + (inv.ts ? esc(inv.ts.slice(11, 19)) : '') + '</div></div></div>' +
    '<div class="buyer"><b>' + t(inv.type === 'S' ? 'buyer' : 'supplier') + ':</b> ' + esc(p.name || '') +
    (p.vat ? ' &nbsp;|&nbsp; ' + t('vatNo') + ': ' + esc(p.vat) : '') + (p.phone ? ' &nbsp;|&nbsp; ' + esc(p.phone) : '') + '</div>' +
    '<table class="items"><thead><tr><th>#</th><th>' + t('desc') + '</th><th>' + t('qty') + '</th><th>' + t('price') + '</th><th>' + t('vatRate') + '</th><th>' + t('total') + '</th></tr></thead><tbody>' + rows + '</tbody></table>' +
    '<div class="foot"><table class="tot">' +
    '<tr><td>' + t('subtotal') + '</td><td>' + f(T.sub) + '</td></tr>' +
    '<tr><td>' + t('vat') + '</td><td>' + f(T.vat) + '</td></tr>' +
    '<tr class="grand"><td>' + t('total') + '</td><td>' + f(T.total) + ' ' + esc(cur()) + '</td></tr>' +
    '<tr><td>' + t('paid') + '</td><td>' + f(pay) + '</td></tr>' +
    '<tr><td>' + t('remaining') + '</td><td>' + f(rem) + '</td></tr></table>' +
    '<div class="qrbox">' + qrSvg(zatcaPayload(inv), 124) + '<div class="small" style="text-align:center;margin-top:4px">' + t('qrNote') + '</div></div></div>' +
    (inv.note ? '<div class="small" style="margin-top:8px"><b>' + t('notes') + ':</b> ' + esc(inv.note) + '</div>' : '') +
    '<div class="thanks">' + t('thanks') + ' · ' + t('genBy') + '</div></div>';
}
function printInv(id) {
  var inv = D.invoices.find(function (i) { return i.id == id; }); if (!inv) return;
  $('#printArea').innerHTML = invDoc(inv);
  window.print();
}
function waInv(id) {
  var inv = D.invoices.find(function (i) { return i.id == id; }); if (!inv) return;
  var key = inv.type === 'S' ? 'clients' : 'suppliers', p = D[key].find(function (x) { return x.id == inv.party; }) || {};
  var T = tot(inv), rem = remOf(inv);
  var msg = (lang === 'ar'
    ? 'فاتورة ' + (inv.type === 'S' ? '' : 'شراء ') + 'رقم ' + inv.no + '\nالتاريخ: ' + inv.date + '\nالإجمالي: ' + f(T.total) + ' ' + cur() + (rem > 0.004 ? '\nالمتبقي: ' + f(rem) + ' ' + cur() : '\nمدفوعة بالكامل') + '\n' + (D.co.name || '')
    : 'Invoice ' + inv.no + '\nDate: ' + inv.date + '\nTotal: ' + f(T.total) + ' ' + cur() + (rem > 0.004 ? '\nRemaining: ' + f(rem) + ' ' + cur() : '\nFully paid') + '\n' + (D.co.name || ''));
  var phone = String(p.phone || '').replace(/[^0-9]/g, '');
  window.open('https://wa.me/' + (phone || '') + '?text=' + encodeURIComponent(msg), '_blank');
}

/* ---------- payments / collection ---------- */
function payView(type) {
  var L = openInvoices(type);
  var rows = L.map(function (i) {
    var key = i.type === 'S' ? 'clients' : 'suppliers', r = remOf(i);
    return '<div style="border-bottom:1px solid #eef2f6;padding:8px 0">' +
      '<div class="row between"><div class="t"><b>' + esc(i.no) + ' · ' + esc(partyName(key, i.party)) + '</b><br><small>' + esc(i.date) + ' · ' + t('remaining') + ': <b>' + f(r) + '</b></small></div>' + statPill(i) + '</div>' +
      '<div class="row" style="margin-top:6px"><input id="pa_' + i.id + '" type="number" step="any" inputmode="decimal" placeholder="' + t('amount') + '" value="' + r + '" style="flex:1;min-width:110px;margin:0">' +
      '<select id="pm_' + i.id + '" style="flex:1;min-width:100px;margin:0"><option>' + t('cash') + '</option><option>' + t('bank') + '</option><option>' + t('card') + '</option></select>' +
      '<button class="btn sm" onclick="addPay(\'' + i.id + '\')">' + t('addPay') + '</button></div></div>';
  }).join('');
  var rec = D.payments.slice().sort(function (a, b) { return (b.date + b.ts).localeCompare(a.date + a.ts); }).slice(0, 12).map(function (p) {
    var inv = D.invoices.find(function (i) { return i.id == p.invId; }) || {};
    return '<div class="li"><div class="t"><b>' + f(p.amt) + ' ' + esc(cur()) + '</b><small>' + esc(p.date) + ' · ' + esc(p.method || '') + ' · ' + esc(inv.no || '') + '</small></div>' +
      '<button class="btn d" onclick="delPay(\'' + p.id + '\')">' + t('del') + '</button></div>';
  }).join('');
  $('#app').innerHTML = '<div class="row between"><h2>' + t('collectT') + '</h2><button class="btn s sm" onclick="go(\'home\')">' + t('back') + '</button></div>' +
    '<div class="card">' + (rows || '<div class="empty">' + t('noData') + '</div>') + '</div>' +
    '<h3>' + t('recents') + '</h3><div class="card">' + (rec || '<div class="empty">' + t('noData') + '</div>') + '</div>';
}
function addPay(invId) {
  var inv = D.invoices.find(function (i) { return i.id == invId; }); if (!inv) return;
  var amt = n($('#pa_' + invId).value), m = $('#pm_' + invId).value;
  if (!amt) return;
  if (amt > remOf(inv) + 0.004) return alert(t('over'));
  D.payments.push({ id: uid(), invId: invId, date: today(), ts: nowISO(), amt: amt, method: m, note: '' });
  save(); payView(inv.type);
}
function delPay(id) { if (!confirm(t('confirmDel'))) return; D.payments = D.payments.filter(function (p) { return p.id != id; }); save(); payView(); }

/* ---------- products & inventory ---------- */
function stockView() {
  var sm = stockMap(), low = 0, val = 0, sale = 0;
  Object.keys(sm).forEach(function (k) { val += sm[k].val; sale += sm[k].qty * n((D.products.find(function (p) { return p.id == k; }) || {}).sell); });
  var q = (ui.q || '').toLowerCase();
  var L = D.products.filter(function (p) { return !q || (p.name + ' ' + (p.code || '')).toLowerCase().indexOf(q) >= 0; });
  var rows = L.map(function (p) {
    var s = sm[p.id], isLow = n(p.reorder) > 0 && s.qty <= n(p.reorder);
    if (isLow) low++;
    return '<div class="li" onclick="prodView(\'' + p.id + '\')"><div class="t"><b>' + esc(p.name) + (p.code ? ' <small>(' + esc(p.code) + ')</small>' : '') + '</b>' +
      '<small>' + t('onHand') + ': <b>' + f(s.qty) + '</b> ' + esc(p.unit || '') + ' · ' + t('avgCost') + ': ' + f(s.avg) + '</small></div>' +
      '<div style="text-align:end"><div class="amt">' + f(s.val) + '</div>' + (isLow ? '<span class="pill no">' + t('lowStockShort') + '</span>' : '<span class="pill ok">' + f(n(p.sell)) + '</span>') + '</div></div>';
  }).join('');
  $('#app').innerHTML = head(t('stockT'), '<button class="btn sm" onclick="prodForm()">' + t('newProd') + '</button>') +
    '<div class="grid3"><div class="card stat"><span>' + t('products') + '</span><b>' + D.products.length + '</b></div>' +
    '<div class="card stat"><span>' + t('valCost') + '</span><b>' + f(val) + '</b></div>' +
    '<div class="card stat"><span>' + t('valSale') + '</span><b>' + f(sale) + '</b></div>' +
    '<div class="card stat"><span>' + t('expProfit') + '</span><b class="pos">' + f(sale - val) + '</b></div></div>' +
    '<div class="card"><input placeholder="' + t('search') + '" value="' + esc(ui.q || '') + '" oninput="ui.q=this.value;stockView()">' +
    '<div class="row"><button class="btn s sm" onclick="exportProds()">' + t('exportCsv') + '</button>' +
    '<label class="btn s sm" style="margin:0">' + t('importCsv') + '<input type="file" accept=".csv,text/csv" style="display:none" onchange="importProds(this.files[0])"></label>' +
    '<button class="btn s sm" onclick="printCount()">' + t('printCount') + '</button></div></div>' +
    '<div class="card">' + (rows || '<div class="empty">' + t('noProds') + '</div>') + '</div>';
}
function prodForm(id) {
  var p = id ? D.products.find(function (x) { return x.id == id; }) : null;
  var v = p || { code: '', name: '', unit: t('unitP'), buy: 0, sell: 0, open: 0, openCost: 0, reorder: 0, vatr: vatR() };
  $('#app').innerHTML = '<div class="row between"><h2>' + (p ? t('edit') : t('newProd')) + '</h2><button class="btn s sm" onclick="go(\'stock\')">' + t('back') + '</button></div>' +
    '<div class="card"><div class="grid"><div><label>' + t('code') + '</label><input id="pc" value="' + esc(v.code) + '"></div>' +
    '<div><label>' + t('name') + '</label><input id="pn" value="' + esc(v.name) + '"></div></div>' +
    '<div class="grid"><div><label>' + t('unit') + '</label><input id="pu" value="' + esc(v.unit || '') + '"></div>' +
    '<div><label>' + t('reorder') + '</label><input id="pr" type="number" step="any" inputmode="decimal" value="' + n(v.reorder) + '"></div></div>' +
    '<div class="grid"><div><label>' + t('buy') + '</label><input id="pb" type="number" step="any" inputmode="decimal" value="' + n(v.buy) + '"></div>' +
    '<div><label>' + t('sell') + '</label><input id="ps" type="number" step="any" inputmode="decimal" value="' + n(v.sell) + '"></div></div>' +
    '<div class="grid"><div><label>' + t('opening') + '</label><input id="po" type="number" step="any" inputmode="decimal" value="' + n(v.open) + '"></div>' +
    '<div><label>' + t('openingCost') + '</label><input id="poc" type="number" step="any" inputmode="decimal" value="' + n(v.openCost) + '"></div></div>' +
    '<label>' + t('tax') + '</label><select id="pv"><option value="' + vatR() + '"' + (n(v.vatr) === vatR() ? ' selected' : '') + '>' + f(vatR() * 100) + '%</option><option value="0.14"' + (n(v.vatr) === 0.14 ? ' selected' : '') + '>14%</option><option value="0"' + (n(v.vatr) === 0 ? ' selected' : '') + '>' + t('exempt') + '</option></select>' +
    '<div class="row" style="margin-top:8px"><button class="btn" onclick="saveProd(' + (p ? '\'' + p.id + '\'' : 'null') + ')">' + t('addProd') + '</button>' +
    (p ? '<button class="btn d" onclick="delProd(\'' + p.id + '\')">' + t('del') + '</button>' : '') + '</div></div>';
}
function saveProd(id) {
  var code = ($('#pc').value || '').trim(), name = ($('#pn').value || '').trim();
  if (!name) return alert(t('needName'));
  if (code && D.products.some(function (p) { return p.code === code && p.id != id; })) return alert(t('dupCode'));
  var o = { id: id || uid(), code: code, name: name, unit: $('#pu').value, buy: n($('#pb').value), sell: n($('#ps').value), open: n($('#po').value), openCost: n($('#poc').value), reorder: n($('#pr').value), vatr: n($('#pv').value), openDate: today() };
  if (id) { var i = D.products.findIndex(function (p) { return p.id == id; }); var old = D.products[i]; o.openDate = old.openDate || today(); D.products[i] = o; }
  else D.products.push(o);
  save(); go('stock');
}
function delProd(id) {
  if (!confirm(t('confirmDel'))) return;
  var used = D.invoices.some(function (i) { return (i.items || []).some(function (x) { return x.pid == id; }); });
  if (used) return alert(t('hasInv'));
  D.products = D.products.filter(function (p) { return p.id != id; });
  D.adj = D.adj.filter(function (a) { return a.pid != id; });
  save(); go('stock');
}
function prodView(id) {
  var p = D.products.find(function (x) { return x.id == id; }); if (!p) return go('stock');
  var sm = stockMap()[id] || { qty: 0, avg: 0, val: 0 }, mv = prodMoves(id);
  var typeLab = { open: t('openingM'), in: t('inM'), out: t('outM'), adj: t('adjustM') };
  var rows = mv.slice().reverse().map(function (m) {
    return '<tr><td>' + esc(m.date) + '</td><td>' + typeLab[m.type] + '</td><td>' + esc(m.ref) + '</td><td>' + esc(m.note) + '</td>' +
      '<td class="' + (m.qty >= 0 ? 'pos' : 'neg') + '">' + (m.qty > 0 ? '+' : '') + f(m.qty) + '</td><td>' + f(m.bal) + '</td></tr>';
  }).join('');
  $('#app').innerHTML = '<div class="row between"><h2>' + esc(p.name) + '</h2><div class="row"><button class="btn s sm" onclick="prodForm(\'' + p.id + '\')">' + t('edit') + '</button><button class="btn s sm" onclick="go(\'stock\')">' + t('back') + '</button></div></div>' +
    '<div class="grid3"><div class="card stat"><span>' + t('onHand') + '</span><b>' + f(sm.qty) + '</b></div>' +
    '<div class="card stat"><span>' + t('avgCost') + '</span><b>' + f(sm.avg) + '</b></div>' +
    '<div class="card stat"><span>' + t('valCost') + '</span><b>' + f(sm.val) + '</b></div>' +
    '<div class="card stat"><span>' + t('reorder') + '</span><b>' + f(p.reorder) + '</b></div></div>' +
    '<div class="card"><h3>' + t('adj') + '</h3><div class="grid"><div><label>' + t('adjQty') + '</label><input id="aq" type="number" step="any" inputmode="decimal"></div>' +
    '<div><label>' + t('adjNote') + '</label><input id="an"></div></div>' +
    '<button class="btn sm" onclick="addAdj(\'' + p.id + '\')">' + t('save') + '</button></div>' +
    '<div class="card"><h3>' + t('moves') + '</h3><div class="tw"><table><tr><th>' + t('date') + '</th><th>' + t('status') + '</th><th>' + t('ref') + '</th><th>' + t('notes') + '</th><th>' + t('qty') + '</th><th>' + t('bal') + '</th></tr>' + (rows || '<tr><td colspan="6" class="empty">' + t('noData') + '</td></tr>') + '</table></div></div>';
}
function addAdj(pid) {
  var q = n($('#aq').value); if (!q) return;
  D.adj.push({ id: uid(), pid: pid, date: today(), ts: nowISO(), qty: q, note: $('#an').value || '', user: '' });
  save(); prodView(pid);
}
function exportProds() {
  var sm = stockMap(), q = function (s) { return '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"'; };
  var rows = [['code', 'name', 'unit', 'cost', 'price', 'opening', 'reorder', 'vat', 'onhand', 'avg_cost', 'stock_value']];
  D.products.forEach(function (p) {
    var s = sm[p.id];
    rows.push([p.code || '', p.name, p.unit || '', n(p.buy), n(p.sell), n(p.open), n(p.reorder), n(p.vatr), s.qty, s.avg, s.val]);
  });
  dl('sanad-items.csv', '\ufeff' + rows.map(function (r) { return r.map(q).join(','); }).join('\n'), 'text/csv');
}
function importProds(file) {
  if (!file) return;
  var r = new FileReader();
  r.onload = function () {
    try {
      var lines = String(r.result).replace(/^\ufeff/, '').split(/\r?\n/).filter(function (l) { return l.trim(); });
      var head = parseCsvLine(lines[0]).map(function (s) { return s.trim().toLowerCase(); });
      var idx = function (k) { return head.indexOf(k); };
      var added = 0, upd = 0;
      for (var i = 1; i < lines.length; i++) {
        var c = parseCsvLine(lines[i]); if (!c.length) continue;
        var code = (idx('code') >= 0 ? c[idx('code')] : '').trim();
        var name = (idx('name') >= 0 ? c[idx('name')] : '').trim();
        if (!name && !code) continue;
        var rec = {
          code: code, name: name || code, unit: idx('unit') >= 0 ? c[idx('unit')] : t('unitP'),
          buy: n(idx('cost') >= 0 ? c[idx('cost')] : 0), sell: n(idx('price') >= 0 ? c[idx('price')] : 0),
          open: n(idx('opening') >= 0 ? c[idx('opening')] : 0), openCost: n(idx('cost') >= 0 ? c[idx('cost')] : 0),
          reorder: n(idx('reorder') >= 0 ? c[idx('reorder')] : 0), vatr: n(idx('vat') >= 0 ? c[idx('vat')] : vatR())
        };
        var ex = D.products.find(function (p) { return (code && p.code === code) || (!code && p.name === name); });
        if (ex) { Object.assign(ex, rec); upd++; } else { rec.id = uid(); rec.openDate = today(); D.products.push(rec); added++; }
      }
      save(); alert(t('saved') + ': +' + added + ' / ~' + upd); stockView();
    } catch (e) { alert(t('badFile')); }
  };
  r.readAsText(file);
}
function parseCsvLine(line) {
  var out = [], cur = '', q = false;
  for (var i = 0; i < line.length; i++) {
    var ch = line[i];
    if (q) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
    else if (ch === '"') q = true; else if (ch === ',') { out.push(cur); cur = ''; } else cur += ch;
  }
  out.push(cur); return out;
}
function printCount() {
  var sm = stockMap();
  var rows = D.products.map(function (p) {
    return '<tr><td>' + esc(p.code) + '</td><td>' + esc(p.name) + '</td><td>' + esc(p.unit || '') + '</td><td>' + f(sm[p.id].qty) + '</td><td></td><td></td></tr>';
  }).join('');
  $('#printArea').innerHTML = '<div class="doc" dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '"><h2>' + esc(D.co.name || '') + ' — ' + t('printCount') + '</h2>' +
    '<div class="small">' + today() + '</div><table><tr><th>' + t('code') + '</th><th>' + t('name') + '</th><th>' + t('unit') + '</th><th>' + t('onHand') + '</th><th>' + t('adj') + '</th><th>' + t('notes') + '</th></tr>' + rows + '</table></div>';
  window.print();
}
function dl(name, text, type) {
  var a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: type }));
  a.download = name; a.click();
}

/* ---------- parties ---------- */
function party(kind) {
  var L = D[kind], type = kind === 'clients' ? 'S' : 'P';
  var rows = L.map(function (x) {
    var bal = 0;
    D.invoices.forEach(function (i) { if (i.type === type && i.party == x.id) bal += remOf(i); });
    return '<div class="li"><div class="t"><b>' + esc(x.name) + '</b><small>' + esc(x.phone || '') + (x.vat ? ' · ' + t('vatNo') + ' ' + esc(x.vat) : '') + '<br>' + t('balance') + ': <b>' + f(bal) + '</b></small></div>' +
      '<div class="row"><button class="btn s sm" onclick="statement(\'' + kind + '\',\'' + x.id + '\')">' + t('statement') + '</button>' +
      '<button class="btn d" onclick="delParty(\'' + kind + '\',\'' + x.id + '\')">' + t('del') + '</button></div></div>';
  }).join('');
  $('#app').innerHTML = head(t(kind === 'clients' ? 'cl' : 'su')) +
    '<div class="card"><div class="grid"><div><label>' + t('name') + '</label><input id="pn_' + kind + '"></div>' +
    '<div><label>' + t('phone') + '</label><input id="pp_' + kind + '" inputmode="tel"></div></div>' +
    '<label>' + t('vatNo') + '</label><input id="pv_' + kind + '" inputmode="numeric">' +
    '<button class="btn" onclick="addParty(\'' + kind + '\')">' + t('addExp') + '</button></div>' +
    '<div class="card">' + (rows || '<div class="empty">' + t('noData') + '</div>') + '</div>';
}
function addParty(kind) {
  var name = ($('#pn_' + kind).value || '').trim();
  if (!name) return alert(t('needName'));
  D[kind].push({ id: uid(), name: name, phone: $('#pp_' + kind).value || '', vat: $('#pv_' + kind).value || '' });
  save(); party(kind);
}
function delParty(kind, id) {
  var type = kind === 'clients' ? 'S' : 'P';
  if (D.invoices.some(function (i) { return i.type === type && i.party == id; })) return alert(t('hasInv'));
  if (!confirm(t('confirmDel'))) return;
  D[kind] = D[kind].filter(function (x) { return x.id != id; });
  save(); party(kind);
}
function ageBucket(days) { return days <= 30 ? 0 : (days <= 60 ? 1 : (days <= 90 ? 2 : 3)); }
function agingRows(type, partyId) {
  var out = [];
  D.invoices.forEach(function (i) {
    if (i.type !== type) return;
    if (partyId && i.party != partyId) return;
    var r = remOf(i); if (r <= 0.004) return;
    var days = Math.floor((new Date(today()) - new Date(i.date)) / 86400000);
    out.push({ inv: i, rem: r, days: days, bucket: ageBucket(days) });
  });
  return out.sort(function (a, b) { return b.days - a.days; });
}
function statement(kind, id) {
  var p = D[kind].find(function (x) { return x.id == id; }); if (!p) return party(kind);
  var type = kind === 'clients' ? 'S' : 'P', key = kind;
  var rows = [], bal = 0;
  D.invoices.forEach(function (i) {
    if (i.type !== type || i.party != id) return;
    var T = tot(i);
    rows.push({ date: i.date, ts: i.ts || '', doc: i.no, desc: t('invoice'), debit: T.total, credit: 0 });
    var p0 = n(i.paid || 0);
    if (p0) rows.push({ date: i.date, ts: (i.ts || '') + 'z', doc: i.no, desc: t('paid'), debit: 0, credit: p0 });
  });
  D.payments.forEach(function (pm) {
    var i = D.invoices.find(function (x) { return x.id == pm.invId; });
    if (!i || i.type !== type || i.party != id) return;
    rows.push({ date: pm.date, ts: pm.ts || '', doc: i.no, desc: t('paid') + ' (' + (pm.method || '') + ')', debit: 0, credit: n(pm.amt) });
  });
  rows.sort(function (a, b) { return (a.date + a.ts).localeCompare(b.date + b.ts); });
  var trs = rows.map(function (r) {
    bal = n(bal + r.debit - r.credit);
    return '<tr><td>' + esc(r.date) + '</td><td>' + esc(r.doc) + '</td><td>' + esc(r.desc) + '</td><td>' + (r.debit ? f(r.debit) : '') + '</td><td>' + (r.credit ? f(r.credit) : '') + '</td><td>' + f(bal) + '</td></tr>';
  }).join('');
  var ag = agingRows(type, id), b = [0, 0, 0, 0];
  ag.forEach(function (x) { b[x.bucket] += x.rem; });
  $('#app').innerHTML = '<div class="row between"><h2>' + t('statement') + ' · ' + esc(p.name) + '</h2><div class="row"><button class="btn s sm" onclick="party(\'' + kind + '\')">' + t('back') + '</button></div></div>' +
    '<div class="card"><div class="row"><button class="btn s sm" onclick="printStatement(\'' + kind + '\',\'' + id + '\')">' + t('print') + '</button>' +
    '<button class="btn s sm" onclick="exportStatement(\'' + kind + '\',\'' + id + '\')">' + t('export') + '</button></div></div>' +
    '<div class="card"><h3>' + t('aging') + '</h3><div class="tw"><table><tr><th>' + t('age0') + '</th><th>' + t('age1') + '</th><th>' + t('age2') + '</th><th>' + t('age3') + '</th><th>' + t('totalRem') + '</th></tr>' +
    '<tr><td>' + f(b[0]) + '</td><td>' + f(b[1]) + '</td><td>' + f(b[2]) + '</td><td>' + f(b[3]) + '</td><td><b>' + f(b[0] + b[1] + b[2] + b[3]) + '</b></td></tr></table></div></div>' +
    '<div class="card"><div class="tw"><table><tr><th>' + t('date') + '</th><th>' + t('ref') + '</th><th>' + t('desc') + '</th><th>' + t('debit') + '</th><th>' + t('credit') + '</th><th>' + t('balance') + '</th></tr>' + (trs || '<tr><td colspan="6" class="empty">' + t('noData') + '</td></tr>') + '</table></div></div>';
}
function statementDoc(kind, id) {
  var p = D[kind].find(function (x) { return x.id == id; }), type = kind === 'clients' ? 'S' : 'P';
  var rows = [], bal = 0;
  D.invoices.forEach(function (i) {
    if (i.type !== type || i.party != id) return;
    rows.push({ date: i.date, ts: i.ts || '', doc: i.no, desc: t('invoice'), debit: tot(i).total, credit: 0 });
    if (n(i.paid || 0)) rows.push({ date: i.date, ts: (i.ts || '') + 'z', doc: i.no, desc: t('paid'), debit: 0, credit: n(i.paid) });
  });
  D.payments.forEach(function (pm) {
    var i = D.invoices.find(function (x) { return x.id == pm.invId; });
    if (!i || i.type !== type || i.party != id) return;
    rows.push({ date: pm.date, ts: pm.ts || '', doc: i.no, desc: t('paid'), debit: 0, credit: n(pm.amt) });
  });
  rows.sort(function (a, b) { return (a.date + a.ts).localeCompare(b.date + b.ts); });
  var body = rows.map(function (r) { bal = n(bal + r.debit - r.credit); return '<tr><td>' + esc(r.date) + '</td><td>' + esc(r.doc) + '</td><td>' + esc(r.desc) + '</td><td>' + (r.debit ? f(r.debit) : '') + '</td><td>' + (r.credit ? f(r.credit) : '') + '</td><td>' + f(bal) + '</td></tr>'; }).join('');
  return '<div class="doc" dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '"><h2>' + esc(D.co.name || '') + '</h2><div class="small">' + t('statement') + ': ' + esc(p.name) + ' · ' + today() + '</div>' +
    '<table><tr><th>' + t('date') + '</th><th>' + t('ref') + '</th><th>' + t('desc') + '</th><th>' + t('debit') + '</th><th>' + t('credit') + '</th><th>' + t('balance') + '</th></tr>' + body +
    '<tr><td colspan="5"><b>' + t('balance') + '</b></td><td><b>' + f(bal) + '</b></td></tr></table></div>';
}
function printStatement(kind, id) { $('#printArea').innerHTML = statementDoc(kind, id); window.print(); }
function exportStatement(kind, id) {
  var p = D[kind].find(function (x) { return x.id == id; }), type = kind === 'clients' ? 'S' : 'P';
  var q = function (s) { return '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"'; };
  var rows = [['date', 'doc', 'desc', 'debit', 'credit']], bal = 0;
  D.invoices.forEach(function (i) {
    if (i.type !== type || i.party != id) return;
    rows.push([i.date, i.no, t('invoice'), tot(i).total, n(i.paid || 0)]);
  });
  D.payments.forEach(function (pm) {
    var i = D.invoices.find(function (x) { return x.id == pm.invId; });
    if (!i || i.type !== type || i.party != id) return;
    rows.push([pm.date, i.no, t('paid'), 0, n(pm.amt)]);
  });
  dl('statement-' + (p ? p.name : '') + '.csv', '\ufeff' + rows.map(function (r) { return r.map(q).join(','); }).join('\n'), 'text/csv');
}

/* ---------- expenses ---------- */
function expView() {
  var L = D.expenses.slice().sort(function (a, b) { return b.date.localeCompare(a.date); });
  var cats = t('cats');
  $('#app').innerHTML = head(t('expL')) +
    '<div class="card"><div class="grid"><div><label>' + t('date') + '</label><input type="date" id="ed" value="' + today() + '"></div>' +
    '<div><label>' + t('expCat') + '</label><select id="ec">' + cats.map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select></div></div>' +
    '<label>' + t('expDesc') + '</label><input id="ex">' +
    '<label>' + t('expAmt') + '</label><input id="ea" type="number" step="any" inputmode="decimal">' +
    '<label><input type="checkbox" id="ev" checked> ' + t('vatRate') + ' ' + f(vatR() * 100) + '%</label>' +
    '<button class="btn" onclick="addExp()">' + t('addExp') + '</button></div>' +
    '<div class="card">' + (L.map(function (e) {
      var g = n(e.amt) * (e.vat ? 1 + vatR() : 1);
      return '<div class="li"><div class="t"><b>' + esc(e.cat) + '</b> <small>' + esc(e.desc || '') + '</small><small>' + esc(e.date) + (e.vat ? ' · +' + t('vatRate') + ' ' + f(n(e.amt) * vatR()) : '') + '</small></div>' +
        '<div class="row"><span class="amt">' + f(g) + '</span><button class="btn d" onclick="delExp(\'' + e.id + '\')">×</button></div></div>';
    }).join('') || '<div class="empty">' + t('noData') + '</div>') + '</div>';
}
function addExp() {
  var a = n($('#ea').value); if (!a) return alert(t('needItems'));
  D.expenses.push({ id: uid(), date: $('#ed').value, cat: $('#ec').value, desc: $('#ex').value, amt: a, vat: $('#ev').checked });
  save(); expView();
}
function delExp(id) { if (!confirm(t('confirmDel'))) return; D.expenses = D.expenses.filter(function (e) { return e.id != id; }); save(); expView(); }

/* ---------- reports ---------- */
function repView() {
  var P = per(), m = sums(P.from, P.to), sm = stockMap();
  var invVal = 0, saleVal = 0;
  Object.keys(sm).forEach(function (k) {
    invVal += sm[k].val;
    var p = D.products.find(function (x) { return x.id == k; });
    saleVal += sm[k].qty * n(p ? p.sell : 0);
  });
  var custBal = D.clients.map(function (x) {
    var b = 0; D.invoices.forEach(function (i) { if (i.type === 'S' && i.party == x.id) b += remOf(i); }); return { name: x.name, b: n(b) };
  }).filter(function (x) { return x.b; });
  var supBal = D.suppliers.map(function (x) {
    var b = 0; D.invoices.forEach(function (i) { if (i.type === 'P' && i.party == x.id) b += remOf(i); }); return { name: x.name, b: n(b) };
  }).filter(function (x) { return x.b; });
  var ag = agingRows('S'), bk = [0, 0, 0, 0];
  ag.forEach(function (x) { bk[x.bucket] += x.rem; });
  var vatNet = n(m.s.vat - m.p.vat - m.ev);
  $('#app').innerHTML = head(t('reports')) +
    '<div class="card noprint"><div class="grid"><div><label>' + t('from') + '</label><input type="date" value="' + P.from + '" onchange="per().from=this.value;repView()"></div>' +
    '<div><label>' + t('to') + '</label><input type="date" value="' + P.to + '" onchange="per().to=this.value;repView()"></div></div>' +
    '<div class="row"><button class="btn s sm" onclick="printReport()">' + t('printRep') + '</button><button class="btn s sm" onclick="exportReport()">' + t('exportCsv') + '</button></div></div>' +
    '<div class="card"><h3>' + t('vatReturn') + '</h3><div class="tw"><table>' +
    '<tr><th></th><th>' + t('amount') + '</th><th>' + t('vat') + '</th></tr>' +
    '<tr><td>' + t('outputVat') + '</td><td>' + f(m.s.sub) + '</td><td>' + f(m.s.vat) + '</td></tr>' +
    '<tr><td>' + t('inputVat') + ' — ' + t('purchL') + '</td><td>' + f(m.p.sub) + '</td><td>' + f(m.p.vat) + '</td></tr>' +
    '<tr><td>' + t('inputVat') + ' — ' + t('expL') + '</td><td>' + f(m.es) + '</td><td>' + f(m.ev) + '</td></tr>' +
    '<tr><td><b>' + t('netVat') + '</b></td><td></td><td><b class="' + (vatNet >= 0 ? 'neg' : 'pos') + '">' + f(vatNet) + '</b></td></tr></table></div>' +
    '<div class="hint">' + (vatNet >= 0 ? t('due') : t('refund')) + '</div></div>' +
    '<div class="card"><h3>' + t('pl') + '</h3><table>' +
    '<tr><td>' + t('salesL') + '</td><td class="amt">' + f(m.s.sub) + '</td></tr>' +
    '<tr><td>' + t('purchL') + '</td><td class="amt">(' + f(m.p.sub) + ')</td></tr>' +
    '<tr><td><b>' + t('gross') + '</b></td><td class="amt"><b>' + f(n(m.s.sub - m.p.sub)) + '</b></td></tr>' +
    '<tr><td>' + t('expL') + '</td><td class="amt">(' + f(m.es) + ')</td></tr>' +
    '<tr><td><b>' + t('profit') + '</b></td><td class="amt"><b class="' + (m.net >= 0 ? 'pos' : 'neg') + '">' + f(m.net) + '</b></td></tr></table></div>' +
    '<div class="card"><h3>' + t('stockReport') + '</h3><table><tr><td>' + t('valCost') + '</td><td class="amt">' + f(invVal) + '</td></tr>' +
    '<tr><td>' + t('valSale') + '</td><td class="amt">' + f(saleVal) + '</td></tr>' +
    '<tr><td><b>' + t('expProfit') + '</b></td><td class="amt"><b class="pos">' + f(n(saleVal - invVal)) + '</b></td></tr></table></div>' +
    '<div class="card"><h3>' + t('agingT') + '</h3><div class="tw"><table><tr><th>' + t('age0') + '</th><th>' + t('age1') + '</th><th>' + t('age2') + '</th><th>' + t('age3') + '</th><th>' + t('totalRem') + '</th></tr>' +
    '<tr><td>' + f(bk[0]) + '</td><td>' + f(bk[1]) + '</td><td>' + f(bk[2]) + '</td><td>' + f(bk[3]) + '</td><td><b>' + f(bk[0] + bk[1] + bk[2] + bk[3]) + '</b></td></tr></table></div></div>' +
    '<div class="card"><h3>' + t('custBal') + '</h3><table>' + (custBal.map(function (x) { return '<tr><td>' + esc(x.name) + '</td><td class="amt">' + f(x.b) + '</td></tr>'; }).join('') || '<tr><td>' + t('none') + '</td></tr>') + '</table></div>' +
    '<div class="card"><h3>' + t('supBal') + '</h3><table>' + (supBal.map(function (x) { return '<tr><td>' + esc(x.name) + '</td><td class="amt">' + f(x.b) + '</td></tr>'; }).join('') || '<tr><td>' + t('none') + '</td></tr>') + '</table></div>';
}
function printReport() { $('#printArea').innerHTML = $('#app').innerHTML; window.print(); }
function exportReport() {
  var P = per(), m = sums(P.from, P.to), q = function (s) { return '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"'; };
  var rows = [['type', 'no', 'date', 'party', 'subtotal', 'vat', 'total', 'paid']];
  D.invoices.forEach(function (i) {
    if (i.date < P.from || i.date > P.to) return;
    var T = tot(i), key = i.type === 'S' ? 'clients' : 'suppliers';
    rows.push([i.type === 'S' ? 'sale' : 'purchase', i.no, i.date, partyName(key, i.party), T.sub, T.vat, T.total, paidOf(i)]);
  });
  D.expenses.forEach(function (e) {
    if (e.date < P.from || e.date > P.to) return;
    rows.push(['expense', '', e.date, e.cat + ' ' + (e.desc || ''), n(e.amt), e.vat ? n(n(e.amt) * vatR()) : 0, n(n(e.amt) * (e.vat ? 1 + vatR() : 1)), '']);
  });
  dl('sanad-report.csv', '\ufeff' + rows.map(function (r) { return r.map(q).join(','); }).join('\n'), 'text/csv');
}

/* ---------- settings ---------- */
function setView() {
  var c = D.co;
  $('#app').innerHTML = head(t('settings')) +
    '<div class="card"><h3>' + t('coName') + '</h3>' +
    '<div class="grid"><div><label>' + t('coName') + '</label><input id="cn" value="' + esc(c.name || '') + '"></div>' +
    '<div><label>' + t('coVat') + '</label><input id="cv" value="' + esc(c.vat || '') + '" inputmode="numeric"></div></div>' +
    '<div class="grid"><div><label>' + t('coCr') + '</label><input id="cc" value="' + esc(c.cr || '') + '"></div>' +
    '<div><label>' + t('coPhone') + '</label><input id="cp" value="' + esc(c.phone || '') + '" inputmode="tel"></div></div>' +
    '<label>' + t('coAddr') + '</label><input id="ca" value="' + esc(c.addr || '') + '">' +
    '<div class="grid"><div><label>' + t('currency') + '</label><input id="cu" value="' + esc(c.cur || 'SAR') + '"></div>' +
    '<div><label>' + t('defaultVat') + ' %</label><input id="cr" type="number" step="any" value="' + n((c.vatRate || VATD) * 100) + '"></div></div>' +
    '<div class="row"><button class="btn" onclick="saveCo()">' + t('save') + '</button></div></div>' +
    '<div class="card"><h3>' + t('logoUp') + '</h3>' +
    (c.logo ? '<img src="' + c.logo + '" style="max-height:70px;max-width:100%;display:block;margin-bottom:8px">' : '') +
    '<label class="btn s sm" style="margin:0">' + t('logoUp') + '<input type="file" accept="image/*" style="display:none" onchange="upLogo(this.files[0])"></label>' +
    (c.logo ? ' <button class="btn d" onclick="D.co.logo=\'\';save();setView()">' + t('removeLogo') + '</button>' : '') + '</div>' +
    '<div class="card"><h3>' + t('backup') + '</h3><div class="hint">' + t('backupHint') + '</div>' +
    '<div class="row" style="margin-top:6px"><button class="btn s sm" onclick="dl(\'sanad-backup.json\',JSON.stringify(D),\'application/json\')">' + t('dlBackup') + '</button>' +
    '<label class="btn s sm" style="margin:0">' + t('restore') + '<input type="file" accept=".json" style="display:none" onchange="restoreFile(this.files[0])"></label></div></div>' +
    '<div class="card"><h3>' + t('langL') + '</h3><div class="row"><button class="chip ' + (lang === 'ar' ? 'on' : '') + '" onclick="setLang(\'ar\')">العربية</button><button class="chip ' + (lang === 'en' ? 'on' : '') + '" onclick="setLang(\'en\')">English</button></div>' +
    '<div class="hint" style="margin-top:8px">' + t('installHint') + '</div></div>';
}
function saveCo() {
  D.co = Object.assign(D.co, {
    name: $('#cn').value, vat: $('#cv').value, cr: $('#cc').value, phone: $('#cp').value, addr: $('#ca').value,
    cur: ($('#cu').value || 'SAR').trim(), vatRate: n(($('#cr').value || 15)) / 100
  });
  save(); setView(); alert(t('saved'));
}
function setLang(l) { lang = l; D.lang = l; save(); boot(); }
function upLogo(file) {
  if (!file) return;
  var r = new FileReader();
  r.onload = function () { D.co.logo = r.result; save(); setView(); };
  r.readAsDataURL(file);
}
function restoreFile(file) {
  if (!file) return;
  var r = new FileReader();
  r.onload = function () {
    try {
      var x = JSON.parse(r.result);
      if (!x || !Array.isArray(x.invoices)) throw 0;
      if (!confirm(t('replaceData'))) return;
      localStorage.setItem(K, JSON.stringify(x)); boot(); alert(t('saved'));
    } catch (e) { alert(t('badFile')); }
  };
  r.readAsText(file);
}

/* ---------- deep links ---------- */
function deepLinks() {
  var qs = new URLSearchParams(location.search || '');
  var doc = qs.get('doc');
  if (doc) {
    var inv = D.invoices.find(function (i) { return i.id == doc; });
    if (inv) {
      var pa = document.getElementById('printArea');
      if (pa) { pa.innerHTML = invDoc(inv); document.body.classList.add('doconly'); }
      return true;
    }
  }
  var h = (location.hash || '').replace('#', '');
  if (h && TABS.indexOf(h) >= 0) tab = h;
  return false;
}

/* ---------- go ---------- */
if ('serviceWorker' in navigator) { navigator.serviceWorker.register('sw.js').catch(function () { }); }
boot();
