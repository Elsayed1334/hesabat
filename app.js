/* سند SANAD — برنامج محاسبي عربي (PWA). كل البيانات على الجهاز. */
'use strict';
var K = 'hesabat-data-v1';
var VATD = 0.15;
var SUPPORT_WA = '966509384995';   /* رقم واتساب الدعم بالصيغة الدولية بدون + وبدون صفر (افتراضي، بيتغير من الإعدادات) */
function waNum(s) {           /* تنظيف أي رقم واتساب: يشيل + والرموز والصفر الأول ويفهم الصيغة السعودية المحلية */
  var p = String(s || '').replace(/[^0-9]/g, '');
  if (p.slice(0, 2) === '00') p = p.slice(2);
  p = p.replace(/^0+/, '');
  if (p.length === 9 && p.charAt(0) === '5') p = '966' + p;
  return p;
}
function supportWa() { return waNum((D && D.co && D.co.support) || SUPPORT_WA); }
var D = null, tab = 'home', draft = null, ui = { q: '', pstat: '', pv: null, per: null };

/* ---------- i18n ---------- */
var I = {
  ar: {
    home: 'الرئيسية', sales: 'المبيعات', purch: 'المشتريات', stock: 'المخزون', exp: 'المصروفات', acc: 'المحاسبة', calc: 'رفيق المحاسب', docs: 'مستندات المنشأة', rent: 'الإيجارات',
    cl: 'العملاء', su: 'الموردون', rep: 'التقارير', pay: 'الرواتب', emp: 'الموظفين', set: 'الإعدادات',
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
    invCount: 'عدد الفواتير', unpaidTot: 'غير مدفوع', stAll: 'كل الحالات', fromD: 'من تاريخ', toD: 'إلى تاريخ',
    noNo: 'رقم الفاتورة', actCol: 'إجراءات', pageTotal: 'إجمالي المعروض', emptyT: 'لا توجد فواتير', clearF: 'مسح الفلاتر',
    emptyH: 'ابدأ بإنشاء أول فاتورة من الزر فوق.',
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
    expKind: 'نوع المصروف', kindNormal: 'مصروف عادي', kindPrepaid: 'مدفوع مقدمًا', kindAccrued: 'مستحق غير مدفوع', fifoRep: 'تقييم المخزون FIFO', fifoDiff: 'الفرق عن المتوسط المرجّح', prepaidRep: 'مقدم ومستحق',
    cats: ['إيجار','رواتب','كهرباء وماء','اتصالات','وقود ومواصلات','مستلزمات','تسويق','صيانة','أخرى'],
    reports: 'التقارير', period: 'الفترة', vatReturn: 'ملخص ضريبة القيمة المضافة', outputVat: 'ضريبة المخرجات (مبيعات)',
    inputVat: 'ضريبة المدخلات (مشتريات ومصروفات)', netVat: 'صافي الضريبة', due: 'مستحق للهيئة', refund: 'مسترد',
    pl: 'الأرباح والخسائر', gross: 'إجمالي الربح', custBal: 'أرصدة العملاء', supBal: 'أرصدة الموردين', stockReport: 'تقييم المخزون',
    settings: 'الإعدادات', coName: 'اسم المنشأة', coVat: 'الرقم الضريبي', coCr: 'السجل التجاري', coPhone: 'الجوال', coAddr: 'العنوان',
    currency: 'العملة', defaultVat: 'نسبة الضريبة الافتراضية', logoUp: 'شعار المنشأة للفواتير', removeLogo: 'حذف الشعار',
    backup: 'النسخ الاحتياطي', backupHint: 'بياناتك محفوظة على جهازك فقط. خد نسخة احتياطية بشكل دوري.',
    dlBackup: 'تحميل نسخة', restore: 'استرجاع نسخة', langL: 'اللغة', installHint: 'تثبيت على الموبايل: من قائمة المتصفح اختر «إضافة إلى الشاشة الرئيسية».',
    taxInv: 'فاتورة ضريبية مبسطة', taxInvP: 'فاتورة ضريبية (مشتريات)', qrNote: 'رمز الاستجابة السريعة للفاتورة الإلكترونية',
    seller: 'البائع', buyer: 'المشتري', thanks: 'شكراً لتعاملكم معنا', genBy: 'صدر بواسطة سند',
    trialBal: 'ميزان المراجعة', income: 'قائمة الدخل', balanceSheet: 'الميزانية العمومية', cashFlow: 'التدفق النقدي',
    journal: 'قيود اليومية', ledger: 'دفتر الأستاذ', vatMonth: 'إقرار الضريبة', account: 'الحساب', accounting: 'المحاسبة',
    balanced: 'متوازن', notBalanced: 'غير متوازن — الفرق:', assets: 'الأصول', liab: 'الالتزامات', equity: 'حقوق الملكية',
    retained: 'الأرباح التراكمية', liabEq: 'إجمالي الالتزامات وحقوق الملكية', cashIn: 'المتحصلات النقدية', cashOut: 'المدفوعات النقدية',
    cashNet: 'صافي التغير في النقدية', cost: 'تكلفة المبيعات', monthL: 'الشهر', cashBasis: 'الأساس النقدي', accrualBasis: 'أساس الاستحقاق',
    cashOpen: 'رصيد افتتاحي نقدي (صندوق/بنك)', supportPhone: 'رقم واتساب الدعم (للدفع والتفعيل)',
    pricesInc: 'الأسعار شاملة الضريبة', pricesIncHint: 'لو مفعّل: السعر اللي بتدخله هو الإجمالي والضريبة بتتستخرج منه. لو مقفول: الضريبة بتتضاف فوق السعر.',
    taxMode: 'نظام الضريبة', excl: 'غير شاملة الضريبة',
    monthCol: 'الشهر', recurring: 'الفواتير المتكررة', newRec: '+ فاتورة متكررة', recTitle: 'اسم القالب', everyL: 'التكرار', evDay: 'كل يوم', evWeek: 'كل أسبوع', evMonth: 'كل شهر', evYear: 'كل سنة', nextRun: 'الاستحقاق القادم', until: 'حتى', paused: 'موقوف', recActive: 'مفعّل', dueNow: 'مستحق الآن', genNow: 'توليد الآن', recMade: 'اتولّدت فواتير', recNote: 'الفواتير المتكررة بتتولّد أوتوماتيك أول ما تفتح البرنامج في يوم الاستحقاق. تقدر تولّد واحدة يدويًا في أي وقت.', needDate: 'حدد تاريخ الاستحقاق', costCenters: 'مراكز التكلفة', cc: 'مركز التكلفة', ccName: 'اسم المركز الجديد', ccNone: 'بدون مركز', ccRev: 'الإيرادات', ccExp: 'المصروفات', ccNet: 'الصافي', ccHint: 'المركز بيتحدد على الفواتير والمصروفات والسندات والقيود، والتقرير بيجمع الإيراد والمصروف لكل مركز.', returns: 'المرتجعات', srL: 'مرتجع بيع', prL: 'مرتجع شراء', newSR: '+ مرتجع بيع', newPR: '+ مرتجع شراء', returnNo: 'رقم المرتجع', reason: 'السبب', refundM: 'طريقة رد المبلغ', refundTo: 'طريقة التسوية', fromInv: 'من الفاتورة', retFromInv: 'مرتجع من الفاتورة', warehouse: 'المستودع', jvNo: 'رقم القيد', voucherNo: 'رقم السند', actions3: 'الإجراءات', vouchers: 'السندات', rv: 'سند قبض', pv: 'سند صرف', newRV: '+ سند قبض', newPV: '+ سند صرف', receivedFrom: 'استلمنا من', paidTo: 'دفعنا إلى', amountWords: 'المبلغ بالحروف', only: 'فقط', noOther: 'لا غير', preparedBy: 'المحاسب', receivedBy: 'المستلم', approvedBy: 'المدير', actions2: 'حفظ وطباعة', needAmount: 'اكتب مبلغ صحيح', jvManual: 'قيد يومية يدوي', jvNew: '+ قيد يدوي', lines: 'الأسطر', line: 'سطر', needLines: 'أضف سطرين على الأقل بحساب ومبلغ', needBalanced: 'القيد مش متوازن: المدين لازم يساوي الدائن',
    quoteNo: 'رقم العرض', convertedTo: 'اتحوّل لفاتورة', convertedShort: 'محوّل', quotes: 'عروض الأسعار', quote: 'عرض سعر', newQ: '+ عرض سعر', validUntil: 'صالح حتى', convertToInv: 'تحويل لفاتورة', converted: 'اتحول لفاتورة', openQ: 'مفتوح', wonQ: 'مقبول', lostQ: 'مرفوض',
    payM: 'طريقة الدفع', payMethods: 'طرق الدفع', addPM: '+ طريقة', remain: 'الباقي', onCredit: 'آجل',
    branch: 'الفرع', branches: 'الفروع', wh: 'المستودع', warehouses: 'المستودعات', transfer: 'تحويل بين المستودعات',
    trFrom: 'من مستودع', trTo: 'إلى مستودع', addBranch: '+ فرع', addWh: '+ مستودع', brReport: 'ملخص الفروع',
    allBranches: 'كل الفروع', allWh: 'كل المستودعات', trSaved: 'تم التحويل', whQty: 'رصيد المستودع',
    delRef: 'مش ممكن الحذف — مستخدم في مستندات', brName: 'اسم الفرع', whName: 'اسم المستودع',
    barcode: 'الباركود', unitsT: 'وحدات البيع', addUnit: '+ وحدة', unitName: 'اسم الوحدة', unitFactor: 'معامل التحويل (كام وحدة أساسية)', unitPrice: 'سعر الوحدة (اختياري)', baseUnit: 'الوحدة الأساسية', scan: 'مسح بالكاميرا', scanHint: 'امسح باركود الصنف — أو اكتبه وادوس Enter',
    noScanner: 'المتصفح ده مش بيدعم المسح بالكاميرا. اكتب الباركود في الخانة.', camDenied: 'مش قادر أفتح الكاميرا — اسمح بالوصول للكاميرا من إعدادات المتصفح.',
    notFound: 'مفيش صنف بالباركود ده', posWh: 'مستودع البيع', scanning: 'وجّه الكاميرا على الباركود…',
    negStockAsk: 'الكمية أكتر من رصيد المستودع — نكمّل والرصيد يبقى بالسالب؟', pos: 'نقطة بيع', svcItem: 'خدمة (بدون تتبع مخزون)', service: 'خدمة', cart: 'السلة', cartEmpty: 'السلة فاضية — اضغط على صنف.', checkout: 'تحصيل وطباعة إيصال',
    account: 'الحساب', signIn: 'تسجيل الدخول', signUp: 'إنشاء حساب', signOut: 'تسجيل خروج', guest: 'متابعة كضيف',
    email: 'الإيميل', password: 'كلمة السر', forgot: 'نسيت كلمة السر؟', googleBtn: 'الدخول بحساب Google', syncNow: 'مزامنة الآن',
    savedOnAccount: 'محفوظ على حسابك', demoBanner: 'دي بيانات تجريبية للتجربة — مش هتتحفظ. عايز تحفظ شغلك؟',
    localBanner: 'بياناتك محفوظة على الجهاز ده بس — مش على حساب.', createToSave: 'أنشئ حساب للحفظ', migrateTo: 'انقل بياناتي لحسابي',
    acctHint: 'حساب واحد يخلي بيانات شركتك على كل أجهزتك. من غير حساب، البرنامج بيشتغل عادي بس البيانات مش مضمونة.',
    welcome: 'أهلًا بيك في سند', signedInAs: 'مسجّل بـ', verifyNote: 'الإيميل مش مفعّل — الحفظ شغال عادي، التفعيل بيحمي حسابك.',
    verifyTitle: 'إيميلك مش مفعّل.', verifyBody: 'بعتنالك رابط تفعيل وقت التسجيل. لو مش واصلك اضغط إعادة الإرسال.', verifySend: 'أرسل الرابط تاني',
    passMin: 'كلمة السر ٦ حروف على الأقل', needEmail: 'اكتب الإيميل', syncing: 'بيزامن…', synced: 'اتزامن ✓', syncErr: 'المزامنة فشلت — جرب تاني',
    sub: 'الاشتراك', subStatus: 'حالة الاشتراك', trial: 'تجربة مجانية', active: 'مشترك', expired: 'منتهي', legacy: 'حساب قديم — مفتوح',
    daysLeft: 'يوم متبقي', endsOn: 'ينتهي في', startedOn: 'بدأ في', redeem: 'كود التفعيل', redeemBtn: 'تفعيل الكود', redeemOk: 'اتفعّل ✓ — اتضاف للاشتراك',
    redeemBad: 'الكود غير صحيح', redeemUsed: 'الكود ده مستخدم قبل كده', needLogin: 'سجّل حساب الأول عشان تفعّل',
    plans: 'الباقات والأسعار', perMonth: 'شهريًا', perYear: 'سنويًا', sar: 'ر.س', startTrial: 'ابدأ تجربة ١٤ يوم', payBtn: 'الدفع', payTitle: 'الدفع بتحويل بنكي',
    payBody: 'حوّل المبلغ على الحساب البنكي بتاعنا وابعت صورة التحويل، وبنبعتلك كود تفعيل. بوابة دفع آلية هتتضاف قريبًا.',
    askCode: 'اطلب كود التفعيل', admin: 'لوحة الإدارة', adminKey: 'مفتاح الإدارة', unlock: 'فتح', wrongKey: 'المفتاح غلط',
    setKeyTitle: 'حدّد مفتاح الإدارة', setKeyBody: 'أول مرة بس: اختار مفتاح خاص بيك (٨ حروف على الأقل) لفتح لوحة الإدارة. بنخزن بصمته بس — لو نسيته، أعد تعيينه من هنا.',
    adminKeyAgain: 'تأكيد المفتاح', saveKey: 'حفظ المفتاح', keyShort: 'المفتاح ٨ حروف على الأقل', keyMismatch: 'المفتاحين مش زي بعض', keySaved: 'اتحفظ المفتاح ✓',
    resetKey: 'نسيت المفتاح؟ إعادة تعيين', resetKeyAsk: 'هتمسح المفتاح وتحدد واحد جديد. متأكد؟',
    genCode: 'توليد كود', codes: 'الأكواد', code: 'الكود', usedBy: 'استخدمه', notUsed: 'لسه', companies: 'المشتركين', revenue: 'إيراد الأكواد المستخدمة',
    readOnlyTitle: 'الاشتراك منتهي — البرنامج في وضع القراءة فقط', readOnlyBody: 'بياناتك كلها محفوظة زي ما هي. فعّل بكود تفعيل وترجع تعدّل عادي.',
    saveBlocked: 'مش هينفع تحفظ — الاشتراك منتهي. بياناتك محفوظة زي ما هي.',
    walkin: 'عميل نقدي', last6: 'مبيعات ومصروفات آخر ٦ شهور', posBtn: 'نقطة بيع (كاشير)', vatReminder: 'إقرار ضريبة الشهر الماضي جاهز للمراجعة',
 cashNote: 'عرض نقدي: بيتحسب على تاريخ التحصيل والدفع، مش تاريخ الفاتورة.', recvCash: 'متحصلات من العملاء', paidSup: 'مدفوعات للموردين',
    expPaid: 'مصروفات مدفوعة', cashProfit: 'صافي نقدي',
    confirmDel: 'تأكيد الحذف؟', saved: 'تم الحفظ', needParty: 'اختر الطرف أولاً', needItems: 'أكمل البنود',
    needName: 'اكتب الاسم', needCode: 'اكتب كود الصنف أو اسمه', dupCode: 'الكود مستخدم بالفعل',
    hasInv: 'لا يمكن الحذف، له فواتير', badFile: 'ملف غير صالح', replaceData: 'استبدال البيانات الحالية؟',
    pickProd: '— بدون صنف —', item: 'الصنف', unitP: 'حبة', phone: 'الجوال', vatNo: 'الرقم الضريبي',
    payMethod: 'طريقة', payDate: 'تاريخ الدفعة', settle: 'تسوية', over: 'المبلغ أكبر من المتبقي',
    agingT: 'أعمار الديون (المتبقي على الفواتير)', totalRem: 'إجمالي المتبقي', none: 'لا يوجد',
    lastMoves: 'آخر الحركات', view: 'عرض', back: 'رجوع', close: 'إغلاق', printRep: 'طباعة التقرير'
  },
  en: {
    home: 'Home', sales: 'Sales', purch: 'Purchases', stock: 'Inventory', exp: 'Expenses', acc: 'Accounting', calc: 'Accountant tools', docs: 'Documents', rent: 'Rent',
    cl: 'Customers', su: 'Suppliers', rep: 'Reports', pay: 'Payroll', emp: 'Employees', set: 'Settings',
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
    invCount: 'Invoices', unpaidTot: 'Unpaid', stAll: 'All statuses', fromD: 'From', toD: 'To',
    noNo: 'Invoice #', actCol: 'Actions', pageTotal: 'Shown total', emptyT: 'No invoices yet', clearF: 'Clear filters',
    emptyH: 'Create your first invoice with the button above.',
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
    expKind: 'Expense type', kindNormal: 'Normal expense', kindPrepaid: 'Prepaid', kindAccrued: 'Accrued (unpaid)', fifoRep: 'FIFO stock valuation', fifoDiff: 'Difference vs weighted average', prepaidRep: 'Prepaid and accrued',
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
    trialBal: 'Trial balance', income: 'Income statement', balanceSheet: 'Balance sheet', cashFlow: 'Cash flow',
    journal: 'Journal entries', ledger: 'General ledger', vatMonth: 'VAT return', account: 'Account', accounting: 'Accounting',
    balanced: 'Balanced', notBalanced: 'Out of balance — difference:', assets: 'Assets', liab: 'Liabilities', equity: 'Equity',
    retained: 'Cumulative profit', liabEq: 'Total liabilities & equity', cashIn: 'Cash receipts', cashOut: 'Cash payments',
    cashNet: 'Net change in cash', cost: 'Cost of sales', monthL: 'Month', cashBasis: 'Cash basis', accrualBasis: 'Accrual basis',
    cashOpen: 'Opening cash (cash/bank)', supportPhone: 'Support WhatsApp number (payments/activation)',
    pricesInc: 'Prices include VAT', pricesIncHint: 'When on: the price you type is the total and VAT is extracted from it. When off: VAT is added on top.',
    taxMode: 'Tax mode', excl: 'VAT excluded',
    monthCol: 'Month', recurring: 'Recurring invoices', newRec: '+ Recurring invoice', recTitle: 'Template name', everyL: 'Repeat', evDay: 'Daily', evWeek: 'Weekly', evMonth: 'Monthly', evYear: 'Yearly', nextRun: 'Next run', until: 'Until', paused: 'Paused', recActive: 'Active', dueNow: 'Due now', genNow: 'Generate now', recMade: 'Invoices generated', recNote: 'Recurring invoices are created the first time the app is opened on the due date. You can also generate one manually.', needDate: 'Set the next run date', costCenters: 'Cost centers', cc: 'Cost center', ccName: 'New center name', ccNone: 'No center', ccRev: 'Revenue', ccExp: 'Expenses', ccNet: 'Net', ccHint: 'A center is set on invoices, expenses, vouchers and journal lines; this report totals revenue and expenses per center.', returns: 'Returns', srL: 'Sales return', prL: 'Purchase return', newSR: '+ Sales return', newPR: '+ Purchase return', returnNo: 'Return no', reason: 'Reason', refundM: 'Refund method', refundTo: 'Settlement method', fromInv: 'From invoice', retFromInv: 'Return from invoice', warehouse: 'Warehouse', jvNo: 'Journal no', voucherNo: 'Voucher no', actions3: 'Actions', vouchers: 'Vouchers', rv: 'Receipt voucher', pv: 'Payment voucher', newRV: '+ Receipt voucher', newPV: '+ Payment voucher', receivedFrom: 'Received from', paidTo: 'Paid to', amountWords: 'Amount in words', only: 'Only', noOther: '', preparedBy: 'Accountant', receivedBy: 'Received by', approvedBy: 'Manager', actions2: 'Save and print', needAmount: 'Enter a valid amount', jvManual: 'Manual journal entry', jvNew: '+ Journal entry', lines: 'Lines', line: 'Line', needLines: 'Add at least two lines with an account and amount', needBalanced: 'Entry is not balanced: debit must equal credit',
    quoteNo: 'Quotation no', convertedTo: 'Converted to invoice', convertedShort: 'Converted', quotes: 'Quotations', quote: 'Quotation', newQ: '+ Quotation', validUntil: 'Valid until', convertToInv: 'Convert to invoice', converted: 'Converted', openQ: 'Open', wonQ: 'Accepted', lostQ: 'Declined',
    payM: 'Payment method', payMethods: 'Payment methods', addPM: '+ Method', remain: 'Balance due', onCredit: 'On credit',
    branch: 'Branch', branches: 'Branches', wh: 'Warehouse', warehouses: 'Warehouses', transfer: 'Transfer between warehouses',
    trFrom: 'From warehouse', trTo: 'To warehouse', addBranch: '+ Branch', addWh: '+ Warehouse', brReport: 'Branch summary',
    allBranches: 'All branches', allWh: 'All warehouses', trSaved: 'Transfer saved', whQty: 'Warehouse balance',
    delRef: 'Cannot delete — used in documents', brName: 'Branch name', whName: 'Warehouse name',
    barcode: 'Barcode', unitsT: 'Selling units', addUnit: '+ Unit', unitName: 'Unit name', unitFactor: 'Factor (base units per unit)', unitPrice: 'Unit price (optional)', baseUnit: 'Base unit', scan: 'Scan with camera', scanHint: 'Scan the item barcode — or type it and press Enter',
    noScanner: 'This browser does not support camera scanning. Type the barcode instead.', camDenied: 'Could not open the camera — allow camera access in your browser settings.',
    notFound: 'No item with that barcode', posWh: 'Selling warehouse', scanning: 'Point the camera at the barcode…',
    negStockAsk: 'Quantity is more than the warehouse balance — continue with negative stock?', pos: 'Point of sale', svcItem: 'Service (no stock tracking)', service: 'Service', cart: 'Cart', cartEmpty: 'Cart is empty — tap an item.', checkout: 'Charge & print receipt',
    account: 'Account', signIn: 'Sign in', signUp: 'Create account', signOut: 'Sign out', guest: 'Continue as guest',
    email: 'Email', password: 'Password', forgot: 'Forgot password?', googleBtn: 'Continue with Google', syncNow: 'Sync now',
    savedOnAccount: 'Saved to your account', demoBanner: 'These are demo numbers — nothing is saved. Want to keep your work?',
    localBanner: 'Your data is on this device only — not on an account.', createToSave: 'Create an account', migrateTo: 'Move my data to my account',
    acctHint: 'One account keeps your company data on all your devices. Without one the app still works, but nothing is guaranteed to be kept.',
    welcome: 'Welcome to Sanad', signedInAs: 'Signed in as', verifyNote: 'Email not verified — saving works normally; verifying protects your account.',
    verifyTitle: 'Your email is not verified.', verifyBody: 'We sent you a verification link at signup. If it did not arrive, resend it.', verifySend: 'Resend link',
    passMin: 'Password must be 6+ characters', needEmail: 'Enter your email', syncing: 'Syncing…', synced: 'Synced ✓', syncErr: 'Sync failed — try again',
    sub: 'Subscription', subStatus: 'Subscription status', trial: 'Free trial', active: 'Subscribed', expired: 'Expired', legacy: 'Legacy account — full access',
    daysLeft: 'days left', endsOn: 'Ends', startedOn: 'Started', redeem: 'Activation code', redeemBtn: 'Activate', redeemOk: 'Activated ✓ — added to your subscription',
    redeemBad: 'Invalid code', redeemUsed: 'This code was already used', needLogin: 'Create an account first to activate',
    plans: 'Plans & pricing', perMonth: 'per month', perYear: 'per year', sar: 'SAR', startTrial: 'Start 14-day trial', payBtn: 'Pay', payTitle: 'Bank transfer',
    payBody: 'Transfer to our bank account and send us the receipt; we send you an activation code. Online payment is coming soon.',
    askCode: 'Request activation code', admin: 'Admin panel', adminKey: 'Admin key', unlock: 'Unlock', wrongKey: 'Wrong key',
    setKeyTitle: 'Set your admin key', setKeyBody: 'First time only: choose your own key (8+ characters) to open the admin panel. Only its hash is stored — if you forget it, reset it here.',
    adminKeyAgain: 'Confirm key', saveKey: 'Save key', keyShort: 'Key must be 8+ characters', keyMismatch: 'Keys do not match', keySaved: 'Key saved ✓',
    resetKey: 'Forgot the key? Reset it', resetKeyAsk: 'This clears the key so you can set a new one. Continue?',
    genCode: 'Generate code', codes: 'Codes', code: 'Code', usedBy: 'Used by', notUsed: 'unused', companies: 'Subscribers', revenue: 'Revenue from used codes',
    readOnlyTitle: 'Subscription expired — read-only mode', readOnlyBody: 'All your data is kept exactly as it is. Activate with a code to edit again.',
    saveBlocked: 'Cannot save — subscription expired. Your data is untouched.',
    walkin: 'Walk-in customer', last6: 'Sales & expenses, last 6 months', posBtn: 'Point of sale (cashier)', vatReminder: 'Last month VAT return is ready to review',
 cashNote: 'Cash view: based on receipt and payment dates, not invoice dates.', recvCash: 'Receipts from customers', paidSup: 'Payments to suppliers',
    expPaid: 'Expenses paid', cashProfit: 'Net cash',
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
function catsList() { if (!Array.isArray(D.cats) || !D.cats.length) { D.cats = t('cats').slice(); } return D.cats; }
function catName(i) { var c = t('cats'); return (c && c[i]) || ''; }

/* ---------- state / storage ---------- */
var LEGACY = 'hesabat-data-v1';
var MODE = 'guest-demo';            // account | guest-local | guest-demo
var USER = null, LASTSYNC = '';
var LIC = null, IS_OWNER = false, MUSTCHG = false, MUSTLOCK = false;
function cacheKey(uid) { return 'sanad-data-' + uid; }
function readJSON(key) { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (e) { return null; } }
function normalize(d) {
  d = d && typeof d === 'object' ? d : {};
  d.co = d.co || {};
  if (!d.co.vatRate) d.co.vatRate = VATD;
  if (!d.co.cur) d.co.cur = 'SAR';
  if (d.co.support === undefined || d.co.support === null) d.co.support = SUPPORT_WA;
  ['clients', 'suppliers', 'invoices', 'expenses', 'products', 'adj', 'payments', 'employees', 'payrolls', 'advances', 'quotes', 'vouchers', 'journals', 'returns', 'costCenters', 'recurring', 'pos', 'bank', 'assets', 'notes', 'docs', 'rents', 'reps'].forEach(function (k) { if (!Array.isArray(d[k])) d[k] = []; });
  d.seq = d.seq || { S: 0, P: 0 };
  if (d.seq.Q === undefined) d.seq.Q = 0;
  ['RV', 'PV', 'JV', 'SR', 'PR'].forEach(function (k) { if (d.seq[k] === undefined) d.seq[k] = 0; });
  d.lang = d.lang || 'ar';
  if (!Array.isArray(d.branches) || !d.branches.length) d.branches = [{ id: 'br1', name: 'الفرع الرئيسي', nameEn: 'Main branch' }];
  if (!Array.isArray(d.warehouses) || !d.warehouses.length) d.warehouses = [{ id: 'wh1', name: 'المستودع الرئيسي', nameEn: 'Main warehouse', branch: d.branches[0].id }];
  if (!Array.isArray(d.transfers)) d.transfers = [];
  if (!d.co.branch) d.co.branch = d.branches[0].id;
  // «شيك» اتشال من طرق الدفع. الفواتير القديمة اللي متسجلة بشيك بتفضل زي ما هي (طريقة الدفع محفوظة على الفاتورة نفسها).
  if (Array.isArray(d.co.payMethods)) d.co.payMethods = d.co.payMethods.filter(function (m) { return !/^\s*شيك\s*$|^\s*che(que|ck)\s*$/i.test(String(m || '')); });
  if (!Array.isArray(d.co.payMethods) || !d.co.payMethods.length) d.co.payMethods = ['نقدي', 'شبكة', 'تحويل', 'آجل'];
  if (d.co.pricesInc === undefined) d.co.pricesInc = false;
  return d;
}
function demoSeed() {
  var t0 = today();
  var d = normalize({
    co: { name: 'شركة تجريبية', vat: '300000000000003', cur: 'SAR', vatRate: 0.15, cashOpen: 5000, support: SUPPORT_WA },
    products: [
      { id: 'dp1', code: 'A-1', name: 'صنف تجريبي أ', unit: 'حبة', buy: 10, sell: 15, open: 50, openCost: 10, reorder: 10, vatr: 0.15, openDate: t0 },
      { id: 'dp2', code: 'A-2', name: 'صنف تجريبي ب', unit: 'حبة', buy: 20, sell: 30, open: 20, openCost: 20, reorder: 5, vatr: 0.15, openDate: t0 }
    ],
    clients: [{ id: 'dc1', name: 'عميل تجريبي', phone: '', vat: '' }],
    suppliers: [{ id: 'ds1', name: 'مورد تجريبي', phone: '', vat: '' }],
    invoices: [{ id: 'di1', type: 'S', no: 'INV-0001', date: t0, ts: nowISO(), party: 'dc1', paid: 0, note: '',
      items: [{ d: 'صنف تجريبي أ', pid: 'dp1', q: 3, p: 15, vat: 0.15 }] }],
    quotes: [{ id: 'dq1', type: 'Q', no: 'QUO-0001', date: t0, ts: nowISO(), valid: addDaysStr(t0, 30), party: 'dc1', status: 'open', note: '',
      items: [{ d: 'صنف تجريبي أ', pid: 'dp1', q: 10, p: 15, vat: 0.15 }] }],
    vouchers: [{ id: 'dv1', type: 'RV', no: 'RV-0001', date: t0, ts: nowISO(), amt: 100, pm: 'نقدي', party: 'dc1', acc: '1100', desc: 'دفعة تجريبية', ref: '' }],
    journals: [{ id: 'dj1', no: 'JV-0001', date: t0, ts: nowISO(), desc: 'قيد تجريبي', lines: [{ acc: '6100', dr: 50, cr: 0 }, { acc: '1000', dr: 0, cr: 50 }] }],
    seq: { S: 1, P: 0, Q: 1, RV: 1, JV: 1 }
  });
  return d;
}
function save() {
  D.lang = lang;
  if (MODE === 'account' && readOnly()) { toast(t('saveBlocked')); return; }
  if (MODE === 'account' && unverifiedBlocked()) { toast(lang === 'ar' ? 'أكّد إيميلك الأول عشان تقدر تحفظ — من الشريط فوق' : 'Verify your email first to save — use the banner above'); return; }
  if (MODE === 'account') {
    try { localStorage.setItem(cacheKey(USER.uid), JSON.stringify(D)); } catch (e) {}
    try { localStorage.setItem(dirtyKey(USER.uid), '1'); } catch (e) {}   /* لغاية ما المزامنة تنجح */
    if (window.SanadAuth) SanadAuth.push(D);
    if (window.Sub && USER && Date.now() - (window.__idx || 0) > 60000) {
      window.__idx = Date.now();
      Sub.writeIndex(CID || USER.uid, USER.email, D.co, D.sub, (MEMCACHE && MEMCACHE.length) || 1).catch(function () {});
    }
  } else if (MODE === 'guest-local') {
    try { localStorage.setItem(LEGACY, JSON.stringify(D)); } catch (e) { alert('storage full'); }
  }
  // guest-demo: ذاكرة فقط، مفيش حفظ
}
/* ---------- شريط حالة الاتصال: أوفلاين + مزامنة ---------- */
function setNet(state) {
  var el = document.getElementById('netstrip-off');
  if (!el) {
    el = document.createElement('div');
    el.id = 'netstrip-off';
    el.style.cssText = 'position:fixed;left:0;right:0;bottom:64px;z-index:60;display:none;text-align:center;padding:7px 10px;font:600 12.5px/1.6 system-ui,Tahoma,Arial;background:#fff5e6;color:#8a5a00;border-top:1px solid #f0d79a;border-bottom:1px solid #f0d79a';
    document.body.appendChild(el);
  }
  var off = state === 'off' || state === true;
  var pend = state === 'pending';
  el.textContent = off
    ? (lang === 'ar' ? 'أوفلاين — كل اللي بتعمله بيتحفظ على جهازك، وهيتزامن أول ما النت يرجع' : 'Offline — everything is saved on your device and will sync when you are back online')
    : (lang === 'ar' ? 'تعديلاتك محفوظة على جهازك — بتحاول المزامنة تاني…' : 'Your changes are saved on this device — retrying sync…');
  el.style.display = (off || pend) ? 'block' : 'none';
  el.style.background = off ? '#fff5e6' : '#eef7f0';
  el.style.color = off ? '#8a5a00' : '#0f7a4a';
  el.style.borderColor = off ? '#f0d79a' : '#cfe8d8';
  window.__NETOFF = off; window.__PEND = pend;
}
function netInit() {
  setNet(navigator.onLine === false ? 'off' : 'ok');
  window.addEventListener('offline', function () { setNet('off'); });
  window.addEventListener('online', function () {
    setNet(window.__PEND ? 'pending' : 'ok');
    if (window.__PEND && window.MODE === 'account' && window.SanadAuth && window.D) { try { SanadAuth.push(D, true); } catch (e) {} }
    if (typeof toast === 'function') toast(lang === 'ar' ? 'رجع النت — جاري التزامن' : 'Back online — syncing');
  });
  window.addEventListener('sanad-sync', function (e) {
    var ok = !!(e.detail && e.detail.ok);
    try { if (window.USER && USER.uid) localStorage.setItem(dirtyKey(USER.uid), ok ? '0' : '1'); } catch (er) {}
    setNet(navigator.onLine === false ? 'off' : (ok ? 'ok' : 'pending'));
  });
  setInterval(function () {
    if (window.__PEND && navigator.onLine !== false && window.MODE === 'account' && window.SanadAuth && window.D) {
      try { SanadAuth.push(D, true); } catch (e) {}
    }
  }, 45000);
}
function boot() {
  try { netInit(); } catch (e) {}
  lang = (readJSON(LEGACY) || {}).lang || 'ar';
  document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  initAuth();
}
function setLangUI() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  var lb = document.getElementById('langbtn'); if (lb) lb.textContent = lang === 'ar' ? 'EN' : 'ع';
  var tg = document.getElementById('tagline'); if (tg) tg.textContent = t('tagline');
}
function initAuth() {
  if (!window.SanadAuth) { startSession(null); return; }
  SanadAuth.onChange(function (u) { startSession(u); });
  startSession(SanadAuth.user);
}
async function loadLic() {
  LIC = null; IS_OWNER = false;
  if (!USER || !window.SanadAuth) return;
  try { var a = await SanadAuth.fs('GET', 'sanad_admins/' + USER.uid); IS_OWNER = !!a; } catch (e) {}
  var licId = (CID && CID !== USER.uid) ? CID : USER.uid;
  try {
    var d = await SanadAuth.fs('GET', 'sanad_lic/' + licId);
    if (d && d.fields) {
      var f = d.fields, g = function (k) { return f[k] ? (f[k].stringValue !== undefined ? f[k].stringValue : f[k].integerValue) : null; };
      LIC = { status: g('status') || 'trial', start: g('start') || '', end: g('end') || '', plan: g('plan') || '', upd: g('updated') || '' };
    }
  } catch (e) { LIC = null; }
  MUSTLOCK = !!(LIC && LIC.status === 'locked');
  /* لوحة عملاء الأدمن: أول دخول ياخد اسم الشركة وكودها، وبنسجّل آخر دخول وعدد الموظفين */
  try {
    var cu = await SanadAuth.fs('GET', 'sanad_customers/' + licId);
    if (cu && cu.fields) {
      var cv = function (k) { return (cu.fields[k] && cu.fields[k].stringValue !== undefined) ? cu.fields[k].stringValue : ''; };
      var cn = cv('name'), cc = cv('code');
      MUSTCHG = (MYROLE === 'owner' && !!(cu.fields.mustChange && cu.fields.mustChange.booleanValue));
      if (MYROLE === 'owner' && D && D.co) {
        var ch = false;
        if (cn && !D.co.cuNameApplied) { D.co.name = cn; D.co.cuNameApplied = true; ch = true; }
        if (cc && coCodeOk(cc) && !D.co.cuCodeApplied) {
          if (D.co.code && D.co.code !== cc && coCodeOk(D.co.code)) { try { await SanadAuth.fs('DELETE', 'sanad_company_codes/' + D.co.code); } catch (e) {} }
          D.co.code = cc; D.co.cuCodeApplied = true; ch = true;
        }
        if (ch) { try { save(); } catch (e) {} }
      }
      if (MYROLE === 'owner') {
        var todayS = today();
        var itemsN = (D.invoices || []).length + (D.expenses || []).length + (D.returns || []).length;
        var staffN = 1;
        try {
          var mj = await SanadAuth.fs('GET', 'sanad/' + CID + '/members?pageSize=100');
          var md = (mj && mj.documents) || [];
          staffN = md.length || 1;
        } catch (e) {}
        if (cv('lastLogin') !== todayS || cv('items') !== itemsN || cv('staffCount') !== staffN) {
          try {
            await SanadAuth.fsMask('sanad_customers/' + licId, {
              lastLogin: { stringValue: todayS },
              items: { integerValue: String(itemsN) },
              staffCount: { integerValue: String(staffN) } });
          } catch (e) {}
        }
      }
    }
  } catch (e) {}
}
function licLeft() {
  if (!LIC || !LIC.end) return null;
  var ms = new Date(LIC.end + 'T23:59:59').getTime() - Date.now();
  if (ms <= 0) return { d: 0, h: 0, ms: 0, over: true };
  return { d: Math.floor(ms / 86400000), h: Math.floor((ms % 86400000) / 3600000), ms: ms, over: false };
}
function licCountdownHTML() {
  var L2 = licLeft();
  if (!L2) return '';
  var label = lang === 'ar' ? 'باقي على نهاية التجربة' : 'Trial ends in';
  return '<div class="card" style="border-color:#cdeced;background:#f7fdfd"><div class="hint">' + label + '</div>' +
    '<div style="display:flex;gap:14px;align-items:baseline;margin-top:4px">' +
    '<div><b style="font-size:26px;color:#0b2d5a">' + L2.d + '</b> <small>' + (lang === 'ar' ? 'يوم' : 'days') + '</small></div>' +
    '<div><b style="font-size:26px;color:#0b2d5a">' + L2.h + '</b> <small>' + (lang === 'ar' ? 'ساعة' : 'hours') + '</small></div>' +
    '<span class="pill ' + (L2.d <= 3 ? 'warn' : 'ok') + '">' + (lang === 'ar' ? 'تجريبي' : 'Trial') + '</span></div>' +
    '<div class="hint" style="margin-top:6px">' + (lang === 'ar' ? 'بعد الانتهاء الحساب بيفتح بوضع قراءة بس — بياناتك مش بتتمسح.' : 'After it ends the account opens read-only — your data stays.') + '</div></div>';
}
function expiredScreen() {
  var wa = 'https://wa.me/' + supportWa() + '?text=' + encodeURIComponent(lang === 'ar' ? 'مرحبًا، تجربتي في سند خلصت وعايز أفعّل الحساب.' : 'Hi, my Sanad trial ended and I want to activate.');
  document.getElementById('app').innerHTML =
    '<div class="card" style="text-align:center;padding:26px 16px;border-color:#f0d79a;background:#fffdf7">' +
    '<h2 style="margin:0 0 6px">' + (lang === 'ar' ? 'انتهت الفترة التجريبية' : 'Your trial has ended') + '</h2>' +
    '<div class="hint" style="margin-bottom:12px">' + (lang === 'ar' ? 'كل بياناتك وفواتيرك ومخزونك محفوظة زي ما هي — الحساب بس في وضع قراءة لحد ما نفعّله.' : 'All your data, invoices and stock are safe — the account is read-only until it is activated.') + '</div>' +
    '<div class="row" style="justify-content:center"><a class="btn wa" target="_blank" rel="noopener" href="' + wa + '">' + (lang === 'ar' ? 'كلّمنا على واتساب للتفعيل' : 'Message us to activate') + '</a>' +
    '<button class="btn s" onclick="window.__browseExpired=1;go(\'home\')">' + (lang === 'ar' ? 'تصفح بياناتي' : 'Browse my data') + '</button></div>' +
    '<div class="hint" style="margin-top:10px">' + (lang === 'ar' ? 'أو من الحساب → الاشتراك: تقدر تدخل كود التفعيل.' : 'Or Account → Subscription to enter an activation code.') + '</div></div>';
}
function licDays() {
  if (!LIC || !LIC.end) return null;
  var t0 = new Date(); t0.setHours(0, 0, 0, 0);
  return Math.round((new Date(LIC.end + 'T00:00:00').getTime() - t0.getTime()) / 86400000);
}
var CID = null, MYROLE = 'owner', MYEMAIL = '', NOTMEMBER = false, MYNAME = '', MYMAXDISC = 100;
function isStaffEmail(e) { return String(e || '').toLowerCase().indexOf('@staff.sanad.local') > 0; }
function shownId(e) { return isStaffEmail(e) ? (MYNAME || String(e).split('@')[0]) : String(e || ''); }
function fsStr(d, k) { return (d && d.fields && d.fields[k] && d.fields[k].stringValue) || ''; }
async function resolveTenant(u) {
  CID = u.uid; MYROLE = 'owner'; MYEMAIL = (u.email || '').toLowerCase(); NOTMEMBER = false;
  var idx = null;
  try { idx = await SanadAuth.fs('GET', 'sanad_member_index/' + u.uid); } catch (e) {}
  if (idx && idx.fields) {
    var c = fsStr(idx, 'company'), r = fsStr(idx, 'role');
    if (c) CID = c;
    if (r) MYROLE = r;
  }
  /* الدعوة أولًا: لو فيه دعوة مفتوحة على شركة تانية، وشركتنا الحالية (شركتنا الشخصية) فاضية، نروح للدعوة */
  var inv = null;
  if (MYEMAIL) { try { inv = await SanadAuth.fs('GET', 'sanad_invites/' + encodeURIComponent(MYEMAIL)); } catch (e) {} }
  var ic = fsStr(inv, 'company'), ir = fsStr(inv, 'role');
  if (ic && ic !== CID) {
    var takeInvite = !idx;
    if (!takeInvite && CID === u.uid) {
      var own = null;
      try { own = await SanadAuth.fs('GET', 'sanad/' + CID); } catch (e) { own = null; }
      var ownData = fsStr(own, 'data');
      var ownEmpty = !ownData || ownData.length < 60;
      if (ownEmpty) {
        var invs = 0, ownItems = 0;
        try { invs = (JSON.parse(ownData).invoices || []).length; } catch (e) {}
        try { var cj = await SanadAuth.fs('GET', 'sanad/' + CID + '/invoices?pageSize=1'); ownItems = (cj && cj.documents || []).length; } catch (e) {}
        takeInvite = (invs === 0 && ownItems === 0);
      }
    }
    if (takeInvite) {
      CID = ic; MYROLE = ir || 'accountant';
      try { await SanadAuth.fs('PATCH', 'sanad_member_index/' + u.uid, { fields: {
        company: { stringValue: ic }, role: { stringValue: MYROLE },
        email: { stringValue: MYEMAIL }, since: { stringValue: nowISO() } } }); } catch (e) {}
    }
  }
  if (window.SanadAuth && SanadAuth.setCompany) SanadAuth.setCompany(CID);
  if (window.Roles && Roles.setServerRole) Roles.setServerRole(MYROLE);
  try { if (MYROLE === 'owner' && CID === u.uid) coCode(); } catch (e) {}
  /* صلاحيات العضو الدقيقة (لو المالك ظبطها) */
  try {
    var md = await SanadAuth.fs('GET', 'sanad/' + CID + '/members/' + encodeURIComponent(MYEMAIL));
    var pj = null;
    if (md && md.fields && md.fields.perms) {
      if (md.fields.perms.mapValue && md.fields.perms.mapValue.fields) {
        pj = {}; Object.keys(md.fields.perms.mapValue.fields).forEach(function (k) { pj[k] = (md.fields.perms.mapValue.fields[k] || {}).stringValue || ''; });
      } else if (md.fields.perms.stringValue) { try { pj = JSON.parse(md.fields.perms.stringValue); } catch (e) { pj = null; } }
    }
    if (window.Roles && Roles.setPerms) { Roles.setPerms(pj); window.PERM_GRID_ON = MYROLE !== 'owner'; }
    if (md && md.fields && md.fields.username && md.fields.username.stringValue) MYNAME = md.fields.username.stringValue;
    if (md && md.fields && md.fields.maxDisc) { var mdf = md.fields.maxDisc; MYMAXDISC = n(mdf.integerValue !== undefined ? mdf.integerValue : mdf.doubleValue); }
    else if (MYROLE !== 'owner') MYMAXDISC = 0;
  } catch (e) {}
  return CID;
}
async function ensureOwnerMember(u) {
  if (!CID || CID !== u.uid) return;
  try {
    var mk = encodeURIComponent(MYEMAIL || u.uid);
    var m = await SanadAuth.fs('GET', 'sanad/' + CID + '/members/' + mk);
    if (m) return;
    await SanadAuth.fs('PATCH', 'sanad/' + CID + '/members/' + mk, { fields: {
      role: { stringValue: 'owner' }, email: { stringValue: MYEMAIL },
      name: { stringValue: (D.co && D.co.name) || '' }, active: { booleanValue: true },
      addedAt: { stringValue: nowISO() } } });
  } catch (e) {}
}
function dirtyKey(uid) { return 'sanad-dirty-' + uid; }
function mergeOffline(remote, cached) {
  /* دمج اللي اتعمل أوفلاين: أي عنصر موجود على الجهاز ومش موجود على السيرفر بيتضاف،
     والترقيم بياخد الأكبر عشان مايتكررش. العناصر المحذوفة فعلاً على السيرفر مابتترجعش
     لو تاريخها قديم (أكتر من ١٤ يوم) لتقليل إحياء المحذوف. */
  var out = JSON.parse(JSON.stringify(remote || {}));
  var added = 0;
  var cut = new Date(); cut.setDate(cut.getDate() - 14);
  var cutIso = cut.getFullYear() + '-' + String(cut.getMonth() + 1).padStart(2, '0') + '-' + String(cut.getDate()).padStart(2, '0');
  ['invoices', 'quotes', 'payments', 'expenses', 'returns', 'vouchers', 'journals', 'docs', 'rents', 'products', 'clients', 'suppliers'].forEach(function (k) {
    var r = Array.isArray(out[k]) ? out[k].slice() : [], seen = {};
    r.forEach(function (x) { if (x && x.id) seen[x.id] = 1; });
    (Array.isArray(cached[k]) ? cached[k] : []).forEach(function (x) {
      if (!x || !x.id || seen[x.id]) return;
      var stamp = x.ts ? String(x.ts).slice(0, 10) : (x.date || '');
      if (stamp && stamp < cutIso) return;
      r.push(x); added++;
    });
    out[k] = r;
  });
  var sq = {}, s1 = out.seq || {}, s2 = (cached && cached.seq) || {};
  ['S', 'P', 'Q', 'JV'].forEach(function (k) { sq[k] = Math.max(n(s1[k] || 0), n(s2[k] || 0)); });
  out.seq = sq;
  return { data: out, added: added };
}
async function startSession(u) {
  USER = u;
  if (!u) {
    try {
      if (window.Roles) { Roles.setServerRole('owner'); if (Roles.setPerms) Roles.setPerms(null); }
      window.PERM_GRID_ON = false;
    } catch (e) {}
    var legacy = readJSON(LEGACY);
    if (legacy && (legacy.invoices || legacy.clients)) { D = normalize(legacy); MODE = 'guest-local'; lang = D.lang || lang; }
    else { D = demoSeed(); MODE = 'guest-demo'; }
    setLangUI(); if (deepLinks()) return; render(); return;
  }
  MODE = 'account';
  try { if (window.SanadAuth && SanadAuth.checkVer) SanadAuth.checkVer().then(function (v) { if (v && USER && !USER.verified) { USER.verified = true; try { render(); } catch (e) {} } }); } catch (e) {}
  await resolveTenant(u);
  var remote = null;
  try { remote = await (SanadAuth.pullAll || SanadAuth.pull).call(SanadAuth); } catch (e) { remote = null; }
  try { await ensureOwnerMember(u); } catch (e) {}
  if (remote) {
    var cachedOff = readJSON(cacheKey(u.uid)), dirtyOff = readJSON(dirtyKey(u.uid));
    var mergedN = 0;
    if (cachedOff && dirtyOff) { try { var mg = mergeOffline(remote, cachedOff); remote = mg.data; mergedN = mg.added; } catch (e) {} }
    D = normalize(remote);
    if (!D.sub) { D.sub = { plan: 'legacy', start: today(), end: '' }; try { await SanadAuth.push(D, true); } catch (e) {} }
    if (mergedN) {
      try {
        await SanadAuth.push(D, true);
        localStorage.setItem(dirtyKey(u.uid), '0');
        localStorage.setItem(cacheKey(u.uid), JSON.stringify(D));
        LASTSYNC = 'ok';
      } catch (e) { LASTSYNC = 'err'; }
    }
    LASTSYNC = LASTSYNC === 'err' ? 'err' : 'ok';
  } else {
    var legacy2 = readJSON(LEGACY);
    var migrated = readJSON('sanad-migrated-' + u.uid);
    var devMig = readJSON('sanad-migrated-device');
    if (legacy2 && (legacy2.invoices || legacy2.clients) && !migrated && !devMig) {
      D = normalize(legacy2);
      if (!D.sub) D.sub = { plan: 'legacy', start: today(), end: '' };
      try {
        await SanadAuth.push(D, true);
        localStorage.setItem('sanad-migrated-' + u.uid, '1');
        try { localStorage.setItem('sanad-migrated-device', JSON.stringify({ uid: u.uid, at: nowISO() })); } catch (e) {}
        localStorage.setItem(cacheKey(u.uid), JSON.stringify(D));
        LASTSYNC = 'ok';
      } catch (e) { LASTSYNC = 'err'; }
    } else {
      var cached = readJSON(cacheKey(u.uid));
      if (cached) D = normalize(cached);
      else {
        D = normalize({ co: {}, seq: { S: 0, P: 0 } });
        D.sub = { plan: 'trial', start: today(), end: Sub.addDays(today(), Sub.TRIAL_DAYS) };
      }
      LASTSYNC = 'ok';
    }
  }
  lang = D.lang || lang;
  /* حساب موظف قديم (قبل كود الشركة): نتأكد إن الكود اللي اتكتب بتاع شركته فعلًا */
  try {
    var typed = sessionStorage.getItem('su_code');
    if (typed && D.co && D.co.code && String(SanadAuth.codeKey(D.co.code)) !== String(SanadAuth.codeKey(typed)) &&
        (isStaffEmail(u.email) || String(u.email).toLowerCase().indexOf('@staff.sanad.local') > 0)) {
      sessionStorage.removeItem('su_code');
      SanadAuth.signOut(); USER = null; MODE = 'guest-demo'; D = demoSeed();
      toast(lang === 'ar' ? 'بيانات الدخول غلط' : 'Invalid sign-in details');
      go('account');
      return;
    }
    if (typed) sessionStorage.removeItem('su_code');
  } catch (e) {}
  await loadLic();
  if (MUSTLOCK && !IS_OWNER) { lockScreen(); return; }
  if (MUSTCHG) { mustChgScreen(); return; }
  setLangUI(); if (deepLinks()) return; render();
}
function lockScreen() {
  document.getElementById('app').innerHTML =
    '<div class="card" style="text-align:center;padding:26px 16px;border-color:#f0c9c9;background:#fffafa">' +
    '<h2 style="margin:0 0 6px">' + (lang === 'ar' ? 'الحساب موقوف' : 'Account suspended') + '</h2>' +
    '<div class="hint" style="margin-bottom:12px">' + (lang === 'ar' ? 'الحساب متوقف مؤقتًا. بياناتك كلها محفوظة زي ما هي ومش بتتمسح — كلّمنا على واتساب عشان نرجّعه.' : 'This account is paused. All your data is safe and untouched — message us on WhatsApp to restore it.') + '</div>' +
    '<a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/' + supportWa() + '">' + (lang === 'ar' ? 'كلّمنا على واتساب' : 'Message us on WhatsApp') + '</a></div>';
}
function mustChgScreen() {
  document.getElementById('app').innerHTML =
    '<div class="card"><h3>' + (lang === 'ar' ? 'غيّر كلمة السر قبل ما تبدأ' : 'Change your password first') + '</h3>' +
    '<div class="hint" style="margin-bottom:8px">' + (lang === 'ar' ? 'الحساب ده اتعمل بكلمة سر مؤقتة. اختار كلمة سر خاصة بيك (٨ حروف على الأقل) قبل أي شاشة تانية.' : 'This account was created with a temporary password. Choose your own (8+ characters) before continuing.') + '</div>' +
    '<label>' + (lang === 'ar' ? 'كلمة السر الجديدة' : 'New password') + '</label><input id="nc_pw" type="password" dir="ltr" autocomplete="new-password">' +
    '<label>' + (lang === 'ar' ? 'تأكيد كلمة السر' : 'Confirm password') + '</label><input id="nc_pw2" type="password" dir="ltr" autocomplete="new-password">' +
    '<div class="row" style="margin-top:10px"><button class="btn" onclick="mustChgSave()">' + (lang === 'ar' ? 'حفظ ومتابعة' : 'Save and continue') + '</button></div></div>';
}
async function mustChgSave() {
  var a = (($('#nc_pw') || {}).value || ''), b = (($('#nc_pw2') || {}).value || '');
  if (a.length < 8) return toast(lang === 'ar' ? 'كلمة السر ٨ حروف على الأقل' : 'Password: 8+ characters');
  if (a !== b) return toast(lang === 'ar' ? 'كلمتين السر مش زي بعض' : 'Passwords do not match');
  try {
    await SanadAuth.changeOwnPassword(a);
    try { await SanadAuth.fsMask('sanad_customers/' + (CID || USER.uid), { mustChange: { booleanValue: false } }); } catch (e) {}
    MUSTCHG = false;
    toast(lang === 'ar' ? 'اتحفظت — أهلاً بيك' : 'Saved — welcome');
    location.reload();
  } catch (e) { toast('ERR ' + e.message); }
}
function toggleLang() { lang = lang === 'ar' ? 'en' : 'ar'; D.lang = lang; save(); setLangUI(); render(); }

function toggleLang() { lang = lang === 'ar' ? 'en' : 'ar'; D.lang = lang; save(); setLangUI(); render(); }

/* ---------- helpers ---------- */
/* ---------- مودال حقيقي بدل prompt/confirm/alert ---------- */
var __dlg = null;
function uiAsk(o) {
  o = o || {};
  var AR = lang === 'ar';
  return new Promise(function (resolve) {
    var ov = document.createElement('div');
    ov.className = 'dlg-ov';
    var inputHtml = '';
    if (o.input) {
      inputHtml = '<label class="dlg-lbl" for="dlg_in">' + esc(o.label || '') + '</label>' +
        '<input id="dlg_in" class="dlg-in" value="' + esc(o.value || '') + '"' + (o.numeric ? ' inputmode="numeric"' : '') + ' autocomplete="off">';
    }
    ov.innerHTML = '<div class="dlg" role="dialog" aria-modal="true" aria-labelledby="dlg_t">' +
      '<div class="dlg-hd"><b id="dlg_t">' + esc(o.title || '') + '</b>' +
      (o.desc ? '<div class="dlg-desc">' + esc(o.desc) + '</div>' : '') + '</div>' +
      (inputHtml ? '<div class="dlg-body">' + inputHtml + '</div>' : '') +
      '<div class="dlg-ft"><button type="button" class="btn' + (o.danger ? ' d' : '') + ' sm" id="dlg_yes">' + esc(o.ok || (AR ? 'تأكيد' : 'Confirm')) + '</button>' +
      '<button type="button" class="btn g sm" id="dlg_no">' + esc(o.cancel || (AR ? 'إلغاء' : 'Cancel')) + '</button></div></div>';
    document.body.appendChild(ov);
    __dlg = ov;
    var inp = ov.querySelector('#dlg_in');
    if (inp) setTimeout(function () { try { inp.focus(); inp.select(); } catch (e) {} }, 30);
    function done(v) {
      if (__dlg !== ov) return;
      try { document.body.removeChild(ov); } catch (e) {}
      __dlg = null;
      document.removeEventListener('keydown', onKey);
      resolve(v);
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); done(o.input ? null : false); }
      if (e.key === 'Enter') { e.preventDefault(); done(o.input ? ((inp && inp.value.trim()) || null) : true); }
    }
    ov.querySelector('#dlg_no').onclick = function () { done(o.input ? null : false); };
    ov.querySelector('#dlg_yes').onclick = function () { done(o.input ? ((inp && inp.value.trim()) || null) : true); };
    ov.addEventListener('click', function (e) { if (e.target === ov) done(o.input ? null : false); });
    document.addEventListener('keydown', onKey);
  });
}
function uiConfirm(msg, o) {
  o = o || {};
  var AR = lang === 'ar';
  return uiAsk({ title: o.title || (AR ? 'تأكيد' : 'Confirm'), desc: msg, ok: o.ok, cancel: o.cancel, danger: o.danger !== false });
}
function uiPrompt(title, label, value, numeric) {
  var AR = lang === 'ar';
  return uiAsk({ title: title, label: label, value: value || '', input: true, numeric: !!numeric, ok: (AR ? 'حفظ' : 'Save') });
}
function uiChoose(title, desc, items) {
  var AR = lang === 'ar';
  return new Promise(function (resolve) {
    var ov = document.createElement('div');
    ov.className = 'dlg-ov';
    ov.innerHTML = '<div class="dlg" role="dialog" aria-modal="true"><div class="dlg-hd"><b>' + esc(title) + '</b>' +
      (desc ? '<div class="dlg-desc">' + esc(desc) + '</div>' : '') + '</div>' +
      '<div class="dlg-list">' + items.map(function (it, i) {
        return '<button type="button" class="dlg-item" data-i="' + i + '"><span>' + esc(it.label) + '</span>' +
          (it.hint ? '<small>' + esc(it.hint) + '</small>' : '') + '</button>';
      }).join('') + '</div>' +
      '<div class="dlg-ft"><button type="button" class="btn g sm" id="dlg_no">' + (AR ? 'إلغاء' : 'Cancel') + '</button></div></div>';
    document.body.appendChild(ov);
    function done(v) { try { document.body.removeChild(ov); } catch (e) {} resolve(v); }
    ov.querySelectorAll('.dlg-item').forEach(function (b) {
      b.onclick = function () { done(items[+b.getAttribute('data-i')].value); };
    });
    ov.querySelector('#dlg_no').onclick = function () { done(null); };
    ov.addEventListener('click', function (e) { if (e.target === ov) done(null); });
  });
}
function uiAlert(msg, title) {
  var AR = lang === 'ar';
  return uiAsk({ title: title || (AR ? 'تنبيه' : 'Notice'), desc: msg, ok: (AR ? 'تم' : 'OK'), danger: false });
}
window.alert = function (m) { uiAlert(String(m == null ? '' : m)); };

function toast(msg) {
  try {
    var d = document.createElement('div');
    d.textContent = msg;
    d.style.cssText = 'position:fixed;bottom:86px;left:50%;transform:translateX(-50%);background:#0b2d5a;color:#fff;padding:10px 16px;border-radius:10px;font:13px/1.5 system-ui;z-index:9999;max-width:90%;text-align:center';
    document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 4000);
  } catch (e) { alert(msg); }
}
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
function addDaysStr(ds, k) { var p = String(ds).split('-'), d = new Date(+p[0], (+p[1]) - 1, +p[2]); d.setDate(d.getDate() + (+k || 0)); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function vatR() { return n(D.co.vatRate || VATD); }
function per() { if (!ui.per) { var t0 = today(); ui.per = { from: t0.slice(0, 8) + '01', to: t0 }; } return ui.per; }
function monthStart() { return today().slice(0, 8) + '01'; }

/* ---------- totals & stock ---------- */
function lineRate(l) { return typeof l.vat === 'number' ? l.vat : (l.vat ? vatR() : 0); }
function pricesInc() { return !!(D && D.co && D.co.pricesInc); }
function tot(inv) {
  /* شاملة: السعر المدخل هو الإجمالي والضريبة بتتستخرج (سعر × النسبة ÷ (١+النسبة)) — مرة واحدة على مستوى البند.
     غير شاملة: الضريبة بتتضاف فوق السعر (الوضع الافتراضي والقديم). */
  var sub = 0, vat = 0, inc = pricesInc();
  (inv.items || []).forEach(function (x) {
    var a = n(x.q) * n(x.p), r = lineRate(x);
    var ld = Math.min(100, Math.max(0, n(x.disc)));
    if (ld) a = n(a * (1 - ld / 100));
    if (inc) {
      var gross = a, net = n(gross / (1 + r));
      sub += net; vat += n(gross - net);
    } else { sub += a; vat += n(a * r); }
  });
  var idisc = Math.min(100, Math.max(0, n(inv.disc)));
  if (idisc) { sub = n(sub * (1 - idisc / 100)); vat = n(vat * (1 - idisc / 100)); }
  sub = n(sub); vat = n(vat);
  return { sub: sub, vat: vat, total: n(sub + vat) };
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
function n4(v) { return Math.round((+v || 0) * 10000) / 10000; }
function stockCalc() {
  /* المخزون بيتحسب لكل مستودع لوحده (متوسط مرجّح لكل مستودع)، وبعدين بيتجمّع في state[pid]
     عشان كل الشاشات القديمة تفضل شغالة زي ما هي. */
  var byWh = {}, cost = {}, trCost = {}, DEF = defWh();
  function st(pid, w) { var k = pid + '|' + (w || DEF); if (!byWh[k]) byWh[k] = { qty: 0, val: 0, avg: 0 }; return byWh[k]; }
  var valid = {};
  D.products.forEach(function (p) {
    if (p.svc) return;
    valid[p.id] = 1;
    var s = st(p.id, p.wh);
    s.qty = n(p.open); s.val = n(n(p.open) * n(p.openCost || p.buy)); s.avg = n(p.openCost || p.buy);
  });
  var events = [];
  D.invoices.forEach(function (i) {
    if (!pendOK(i)) return;
    (i.items || []).forEach(function (it, idx) {
      if (!it.pid || !valid[it.pid]) return;
      events.push({ date: i.date, ts: i.ts || '', ord: i.type === 'P' ? 1 : 2, type: i.type, pid: it.pid, wh: it.wh || i.wh || DEF, q: n(n(it.q) * n(it.f || 1)), p: n(n(it.p) / n(it.f || 1)), invId: i.id, idx: idx });
    });
  });
  D.adj.forEach(function (a) {
    if (!valid[a.pid]) return;
    events.push({ date: a.date, ts: a.ts || '', ord: 3, type: 'adj', pid: a.pid, wh: a.wh || DEF, q: n(a.qty), adjId: a.id });
  });
  (D.returns || []).forEach(function (r) {
    (r.items || []).forEach(function (it, idx) {
      if (!it.pid || !valid[it.pid]) return;
      events.push({ date: r.date, ts: r.ts || '', ord: r.type === 'SR' ? 2 : 1, type: r.type === 'SR' ? 'sr' : 'pr', pid: it.pid, wh: it.wh || r.wh || DEF, q: n(n(it.q) * n(it.f || 1)), retId: r.id, idx: idx });
    });
  });
  (D.transfers || []).forEach(function (t) {
    (t.items || []).forEach(function (it, idx) {
      if (!valid[it.pid] || !n(it.q)) return;
      events.push({ date: t.date, ts: t.ts || '', ord: 4, type: 'tr_out', pid: it.pid, wh: t.from, q: n(it.q), trId: t.id, idx: idx });
      events.push({ date: t.date, ts: t.ts || '', ord: 5, type: 'tr_in', pid: it.pid, wh: t.to, q: n(it.q), trId: t.id, idx: idx });
    });
  });
  events.sort(function (a, b) { return (a.date + (a.ts || '') + a.ord).localeCompare(b.date + (b.ts || '') + b.ord); });
  events.forEach(function (e) {
    var s = st(e.pid, e.wh);
    if (e.type === 'P') {
      s.qty = n(s.qty + e.q); s.val = n(s.val + e.q * e.p);
      s.avg = s.qty > 0 ? n4(s.val / s.qty) : s.avg;
      e.cost = 0;
    } else if (e.type === 'S') {
      e.cost = n(e.q * s.avg);
      s.qty = n(s.qty - e.q); s.val = n(s.val - e.cost);
      cost[e.invId + '|' + e.idx] = e.cost;
    } else if (e.type === 'sr') {
      e.cost = n(e.q * s.avg);
      s.qty = n(s.qty + e.q); s.val = n(s.val + e.cost);
      cost['ret|' + e.retId + '|' + e.idx] = e.cost;
    } else if (e.type === 'pr') {
      e.cost = n(e.q * s.avg);
      s.qty = n(s.qty - e.q); s.val = n(s.val - e.cost);
      cost['ret|' + e.retId + '|' + e.idx] = e.cost;
    } else if (e.type === 'adj') {
      e.cost = n(e.q * s.avg);
      s.qty = n(s.qty + e.q); s.val = n(s.val + e.cost);
      cost['adj|' + e.adjId] = e.cost;
    } else if (e.type === 'tr_out') {
      e.cost = n(e.q * s.avg);
      trCost[e.trId] = n((trCost[e.trId] || 0) + e.cost);
      s.qty = n(s.qty - e.q); s.val = n(s.val - e.cost);
    } else if (e.type === 'tr_in') {
      var c = trCost[e.trId] !== undefined ? trCost[e.trId] : n(e.q * s.avg);
      e.cost = c;
      s.qty = n(s.qty + e.q); s.val = n(s.val + c);
      s.avg = s.qty > 0 ? n4(s.val / s.qty) : s.avg;
      cost['tr|' + e.trId] = n((cost['tr|' + e.trId] || 0) + c);
    }
  });
  var state = {};
  Object.keys(byWh).forEach(function (k) {
    var pid = k.split('|')[0], s = byWh[k], a = state[pid] || (state[pid] = { qty: 0, val: 0, avg: 0 });
    a.qty = n(a.qty + s.qty); a.val = n(a.val + s.val);
  });
  Object.keys(state).forEach(function (pid) { var a = state[pid]; a.avg = a.qty > 0 ? n4(a.val / a.qty) : 0; });
  return { state: state, byWh: byWh, events: events, cost: cost };
}
function defWh() { var w = D.warehouses && D.warehouses[0]; return w ? w.id : 'wh1'; }
function whList(br) { var w = D.warehouses || []; return br ? w.filter(function (x) { return x.branch === br; }) : w; }
function brName(id) { var b = (D.branches || []).filter(function (x) { return x.id === id; })[0]; return b ? (lang === 'ar' ? b.name : (b.nameEn || b.name)) : ''; }
function whName(id) { var w = (D.warehouses || []).filter(function (x) { return x.id === id; })[0]; return w ? (lang === 'ar' ? w.name : (w.nameEn || w.name)) : ''; }
function stockMap() {
  var calc = stockCalc(), m = {};
  D.products.forEach(function (p) {
    var s = calc.state[p.id] || { qty: 0, val: 0, avg: 0 };
    m[p.id] = { qty: s.qty, val: s.val, avg: s.avg, sold: 0, bought: 0 };
  });
  calc.events.forEach(function (e) {
    var r = m[e.pid]; if (!r) return;
    if (e.type === 'P') r.bought = n(r.bought + e.q);
    if (e.type === 'S') r.sold = n(r.sold + e.q);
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
      out.push({ date: i.date, type: i.type === 'P' ? 'in' : 'out', qty: (i.type === 'P' ? 1 : -1) * n(n(it.q) * n(it.f || 1)), cost: n(n(it.p) / n(it.f || 1)), ref: i.no, note: partyName(i.type === 'P' ? 'suppliers' : 'clients', i.party), ts: i.ts || '' });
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
  acc: '<path d="M4 19h16"/><path d="M6 19V9m5 10V5m5 14v-7"/><path d="M3 9l4-4 4 3 5-5"/>',
  rep: '<path d="M4 4v16h16"/><rect x="7" y="12" width="3" height="6"/><rect x="12" y="8" width="3" height="10"/><rect x="17" y="14" width="3" height="4"/>',
  emp: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3 2.6-5 6-5s6 2 6 5"/><path d="M16 11h4"/><path d="M18 9v4"/>',
  pay: '<circle cx="12" cy="8" r="3.2"/><path d="M5 20c0-3.4 3.1-5.6 7-5.6s7 2.2 7 5.6"/><path d="M17.5 11.5h3"/>',
  rent: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M9 20v-6h6v6"/>',
  docs: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/><path d="M9 12h6M9 16h6"/>',
  calc: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h4M7 12h2M7 16h2M14 8h3M14 12h3M14 16h3"/>',
  set: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'
};
var TABS = ['home', 'sales', 'purch', 'stock', 'emp', 'exp', 'cl', 'acc', 'calc', 'docs', 'rent', 'rep', 'set'];
function sideDrawer(open) {
  var s = document.getElementById('side'), sc = document.getElementById('scrim');
  if (!s) return;
  if (open) { if (!s.innerHTML) sideNav(); s.classList.add('open'); if (sc) sc.classList.add('on'); document.body.style.overflow = 'hidden'; }
  else { s.classList.remove('open'); if (sc) sc.classList.remove('on'); document.body.style.overflow = ''; }
}
function sideNav() {
  var el = document.getElementById('side');
  if (!el) { el = document.createElement('aside'); el.id = 'side'; document.body.appendChild(el); }
  var ar = lang === 'ar';
  var open = {};
  try { open = JSON.parse(localStorage.getItem('sanad-side') || '{}') || {}; } catch (e) { open = {}; }
  var ACT = {
    home: "go('home')", sales: "go('sales')", quotes: "quoteList()", rets: "returnsView('SR')", reps: "go('reps')",
    purch: "go('purch')", po: "go('po')", stock: "go('stock')", assets: "go('assets')",
    acc: "go('acc')", vouchers: "vouchersView('RV')", journals: "journalsView()", exp: "go('exp')", rep: "go('rep')", budget: "go('budget')",
    cl: "go('cl')", su: "go('su')", pay: "go('pay')", emp: "go('emp')", pos: "go('pos')", set: "go('set')"
  };
  var G = [
    { id: 'dash', h: ar ? 'لوحة المتابعة' : 'Dashboard', items: [['home', t('home')]] },
    { id: 'sales', h: ar ? 'المبيعات' : 'Sales', items: [['sales', t('sales')], ['quotes', ar ? 'عروض الأسعار' : 'Quotes'], ['rets', ar ? 'المرتجعات' : 'Returns'], ['reps', ar ? 'المناديب' : 'Sales reps']] },
    { id: 'purch', h: ar ? 'المشتريات' : 'Purchases', items: [['purch', t('purch')], ['po', ar ? 'أوامر الشراء' : 'Purchase orders']] },
    { id: 'stock', h: ar ? 'المنتجات والأصول' : 'Products & assets', items: [['stock', t('stock')], ['assets', ar ? 'الأصول الثابتة' : 'Fixed assets']] },
    { id: 'acc', h: ar ? 'المحاسبة والمالية' : 'Accounting', items: [['acc', t('acc')], ['vouchers', ar ? 'السندات' : 'Vouchers'], ['journals', ar ? 'القيود' : 'Journals'], ['exp', t('exp')], ['budget', ar ? 'الموازنة التقديرية' : 'Budget vs actual'], ['rep', t('rep')]] },
    { id: 'party', h: ar ? 'العملاء والموردون' : 'Customers & suppliers', items: [['cl', t('cl')], ['su', t('su')]] },
    { id: 'hr', h: ar ? 'الموظفون' : 'People', items: [['pay', ar ? 'الرواتب' : 'Payroll'], ['emp', t('emp')]] },
    { id: 'more', h: ar ? 'أخرى' : 'More', items: [['pos', t('posBtn')], ['set', t('set')]] }
  ];
  var ic = function (k) { return '<span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (ICON[k] || ICON.set || '<circle cx="12" cy="12" r="8"/>') + '</svg></span>'; };
  var cur = window.SIDEACT || '';
  if (!el._drawerHooked) { el._drawerHooked = 1; el.addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button') : null; if (b && !b.classList.contains('sgh')) setTimeout(function () { sideDrawer(0); }, 80); }); }
  el.innerHTML = '<div class="sh"><b>SANAD</b><span style="font-size:11px;opacity:.75">سند</span></div>' +
    G.map(function (g) {
      var isOpen = open[g.id] !== false && (open[g.id] === true || ['dash', 'sales', 'purch'].indexOf(g.id) >= 0 || open[g.id] === true);
      if (open[g.id] === undefined) isOpen = ['dash', 'sales', 'purch'].indexOf(g.id) >= 0;
      var on = g.items.some(function (it) { return it[0] === cur; });
      return '<div class="sg' + (isOpen ? ' open' : '') + '">' +
        '<button class="sgh' + (on ? ' has' : '') + '" onclick="sideToggle(\'' + g.id + '\')">' +
          '<span class="chev">▾</span><span class="sgt">' + esc(g.h) + '</span></button>' +
        '<div class="sgi">' + g.items.map(function (it) {
          return '<button class="' + (it[0] === cur ? 'on' : '') + '" onclick="sideGo(\'' + it[0] + '\')">' + ic(it[0]) + '<span>' + esc(it[1]) + '</span></button>';
        }).join('') + '</div></div>';
    }).join('');
  window.__SIDE_ACT = ACT;
}
function sideToggle(id) {
  var open = {};
  try { open = JSON.parse(localStorage.getItem('sanad-side') || '{}') || {}; } catch (e) { open = {}; }
  var cur = open[id];
  if (cur === undefined) { var d = ['dash', 'sales', 'purch']; cur = d.indexOf(id) >= 0; }
  open[id] = !cur;
  try { localStorage.setItem('sanad-side', JSON.stringify(open)); } catch (e) {}
  sideNav();
}
function sideGo(key) {
  window.SIDEACT = key;
  var a = (window.__SIDE_ACT || {})[key];
  sideNav();
  try { eval(a || ''); } catch (e) {}
}
function nav() {
  try { sideNav(); } catch (e) {}
  var el = $('#nav'); if (!el) return;
  el.innerHTML = TABS.map(function (x) {
    return '<button class="' + (x === tab ? 'on' : '') + '" onclick="go(\'' + x + '\')"><span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + ICON[x] + '</svg></span><span class="lbl">' + t(x) + '</span></button>';
  }).join('');
  // خلّي التبويب النشط ظاهر في الشريط (الشريط بيتحرك أفقيًا)
  var on = el.querySelector('button.on');
  if (on) { var target = on.offsetLeft - (el.clientWidth / 2) + (on.clientWidth / 2); el.scrollLeft = Math.max(0, target); }
}
function go(x) { tab = x; window.SIDEACT = x; draft = null; ui.q = ''; ui.plimit = 60; if (window.Roles && Roles.secOfTab) window.CURSEC = Roles.secOfTab(x); render(); }
function render() {
  nav(); syncChip();
  if (window.Roles) {
    if (!window.__rolesInit) { window.__rolesInit = 1; Roles.restore(); }
    if (!Roles.canTab(tab)) { Roles.deny(); return; }
  }
  // الفترة خلصت؟ مفيش قفل للبيانات — بس شريط تحذير والكتابة مقفولة
  var v = { home: home, budget: budgetView, sales: function () { invList('S'); }, purch: function () { invList('P'); }, stock: stockView, exp: expView, cl: function () { party('clients'); }, su: function () { party('suppliers'); }, acc: function () { accView(); }, calc: function () { if (window.Calc) Calc.view(); }, docs: function () { if (window.Docs) Docs.view(); }, rent: function () { if (window.Rent) Rent.view(); }, pay: function () { if (window.Payroll) Payroll.view(); }, emp: function () { if (window.Payroll) { Payroll.tab('emp'); } }, pos: posView, account: accountView, sub: subscriptionView, admin: function () { if (IS_OWNER) return companiesView(); adminView(); }, subscribe: subscribeView, rep: repView, set: setView, about: aboutView, bank: bankView, po: poList, assets: assetsView, team: function () { teamView(); }, reps: function () { repsView(); } }[tab];
  if (v) v();
  if (!window.__recRan) { window.__recRan = 1; setTimeout(function () { try { runRecurring(false); } catch (e) {} }, 400); }
  var bn = bannerHTML();
  if (MODE === 'account' && MYROLE === 'owner') {
    var pend = pendingItems();
    if (pend.length) {
      bn = (bn || '') + '<div class="card" style="border-color:#f0d79a;background:#fffdf7;margin-bottom:8px">' +
        '<b>' + (lang === 'ar' ? 'عمليات بانتظار اعتمادك' : 'Waiting for your approval') + ' (' + pend.length + ')</b>' +
        pend.slice(0, 6).map(function (x) {
          return '<div class="row between" style="border-top:1px solid #f3e7c9;padding:6px 0"><span style="font-size:13px">' + esc(x.label) + ' <span class="hint">' + esc(x.date) + (x.who ? ' · ' + esc(x.who) : '') + '</span></span>' +
            '<span class="row"><button class="btn sm" onclick="approveItem(\'' + x.kind + '\',\'' + x.id + '\',true)">' + (lang === 'ar' ? 'اعتماد' : 'Approve') + '</button>' +
            '<button class="btn d sm" onclick="approveItem(\'' + x.kind + '\',\'' + x.id + '\',false)">' + (lang === 'ar' ? 'رفض' : 'Reject') + '</button></span></div>';
        }).join('') + '</div>';
    }
  }
  if (MODE === 'account' && subState().code === 'expired') {
    bn = (bn || '') + '<div class="card" style="border-color:#f0d79a;background:#fffdf7;margin-bottom:8px"><div class="row between"><div><b>' + (lang === 'ar' ? 'الفترة التجريبية خلصت — الحساب في وضع قراءة' : 'Trial ended — read-only') + '</b>' +
      '<div class="hint">' + (lang === 'ar' ? 'بياناتك كلها موجودة ومتاحة. للكتابة تاني فعّل الاشتراك.' : 'All your data is here. Subscribe to write again.') + '</div></div>' +
      '<button class="btn sm" onclick="go(\'subscribe\')">' + (lang === 'ar' ? 'اشترك' : 'Subscribe') + '</button></div></div>';
  }
  if (bn) { var ap = $('#app'); if (ap) ap.insertAdjacentHTML('afterbegin', bn); }
  window.scrollTo(0, 0);
}
function coCodeOk(c) { return /^[0-9]{4}$/.test(String(c || '')); }
function coCodeNorm(v) { return String(v || '').replace(/[^0-9]/g, '').slice(0, 4); }
function coCodeRand() {           /* ٤ أرقام، مش بيبدأ بصفر عشان مايتحوّلش في الإكسل */
  var r = String(1 + Math.floor(Math.random() * 9));
  for (var i = 0; i < 3; i++) r += String(Math.floor(Math.random() * 10));
  return r;
}
function coCode() {
  D.co = D.co || {};
  if (!coCodeOk(D.co.code)) {
    D.co.code = coCodeRand();
    try { save(); } catch (e) {}
    try { coCodeClaim(); } catch (e) {}
  }
  return String(D.co.code);
}
/* نتأكد إن الكود مش مستخدم في شركة تانية، ونسجّله في فهرس الأكواد */
async function coCodeClaim() {
  for (var i = 0; i < 8; i++) {
    var c = String((D.co || {}).code || '');
    if (!coCodeOk(c)) return;
    var d = null;
    try { d = await SanadAuth.fs('GET', 'sanad_company_codes/' + c); } catch (e) { return; }
    var owner = d && d.fields && d.fields.company && d.fields.company.stringValue;
    if (d && owner && owner !== CID) { D.co.code = coCodeRand(); save(); continue; }
    if (!d) {
      try { await SanadAuth.fs('PATCH', 'sanad_company_codes/' + c, { fields: { company: { stringValue: CID }, at: { stringValue: nowISO() } } }); } catch (e) {}
    }
    return;
  }
}
function coCodeSet(v) {
  if (MYROLE !== 'owner') return toast(lang === 'ar' ? 'الكود بيتغيّر من المالك بس' : 'Owner only');
  var c = coCodeNorm(v);
  if (!coCodeOk(c)) return toast(lang === 'ar' ? 'كود الشركة ٤ أرقام بالظبط' : 'Company code: exactly 4 digits');
  var old = String((D.co || {}).code || '');
  (async function () {
    var d = null, bad = false;
    try { d = await SanadAuth.fs('GET', 'sanad_company_codes/' + c); } catch (e) { bad = true; }
    if (bad) return toast(lang === 'ar' ? 'مش قادر أتأكد من الرقم دلوقتي — جرّب تاني' : 'Could not check that code, try again');
    var owner = d && d.fields && d.fields.company && d.fields.company.stringValue;
    if (d && owner && owner !== CID) return toast(lang === 'ar' ? 'الرقم مستخدم، اختار غيره' : 'That code is taken, pick another');
    D.co = D.co || {}; D.co.code = c; save();
    if (!d) { try { await SanadAuth.fs('PATCH', 'sanad_company_codes/' + c, { fields: { company: { stringValue: CID }, at: { stringValue: nowISO() } } }); } catch (e) {} }
    if (old && old !== c && coCodeOk(old)) { try { await SanadAuth.fs('DELETE', 'sanad_company_codes/' + old); } catch (e) {} }
    if (window.Roles) Roles.log(lang === 'ar' ? 'كود الشركة' : 'Company code', c);
    toast(lang === 'ar' ? 'اتحفظ كود الشركة: ' + c : 'Company code saved: ' + c);
    setView();
  })();
}
function coCopy() {
  var c = coCode();
  try { navigator.clipboard.writeText(c); toast(lang === 'ar' ? 'اتنسخ' : 'Copied'); }
  catch (e) { prompt(lang === 'ar' ? 'انسخ الكود' : 'Copy the code', c); }
}

/* ---------- لوحة عملاء الأدمن (مالك المنصة بس) ---------- */
var CU = [];

/* ---------- الدفع اليدوي: بيانات التحويل + طلبات الاشتراك ---------- */
var PAYD = null, REQS = [];
function payFmt() {
  var d = PAYD || {};
  return {
    bank: d.bank || '', holder: d.holder || '', iban: d.iban || '', stc: d.stc || '', wa: waNum(d.wa || '')
  };
}
async function payLoad() {
  if (PAYD) return PAYD;
  try { var j = await SanadAuth.fs('GET', 'sanad_pay/global'); if (j && j.fields) {
    var g = function (k) { return (j.fields[k] && j.fields[k].stringValue) || ''; };
    PAYD = { bank: g('bank'), holder: g('holder'), iban: g('iban'), stc: g('stc'), wa: g('wa') };
  } } catch (e) {}
  return PAYD;
}
function payReady(d) { return !!(d && (d.bank || d.iban || d.stc)); }
function payInfo(planId) {
  var box = $('#paybox'); if (!box) return;
  var p = (window.Sub ? Sub.PLANS : []).filter(function (x) { return x.id === planId; })[0];
  var amount = p ? (p.priceF || p.price) : '';
  box.innerHTML = '<div class="card"><div class="hint">…</div></div>';
  payLoad().then(function (d0) {
    var d = payFmt();
    if (!payReady(d)) {
      var phone = supportWa();
      box.innerHTML = '<div class="card"><h3>' + t('payTitle') + '</h3><div class="hint">' + t('payBody') + '</div>' +
        (phone ? '<a class="btn wa" style="margin-top:8px;display:inline-flex" target="_blank" rel="noopener" href="https://wa.me/' + phone + '?text=' + encodeURIComponent(t('askCode')) + '">' + t('askCode') + '</a>' : '') + '</div>';
      return;
    }
    box.innerHTML = '<div class="card"><h3>' + (lang === 'ar' ? 'بيانات التحويل' : 'Transfer details') + '</h3>' +
      (amount ? '<div class="row between" style="margin-bottom:6px"><span class="hint">' + (lang === 'ar' ? 'المبلغ' : 'Amount') + '</span><b style="font-size:18px">' + amount + ' ' + t('sar') + '</b></div>' : '') +
      (d.bank ? '<div class="hint">' + (lang === 'ar' ? 'البنك: ' : 'Bank: ') + '<b>' + esc(d.bank) + '</b></div>' : '') +
      (d.holder ? '<div class="hint">' + (lang === 'ar' ? 'اسم صاحب الحساب: ' : 'Account holder: ') + '<b>' + esc(d.holder) + '</b></div>' : '') +
      (d.iban ? '<div class="hint">' + (lang === 'ar' ? 'الآيبان: ' : 'IBAN: ') + '<b dir="ltr">' + esc(d.iban) + '</b></div>' : '') +
      (d.stc ? '<div class="hint">STC Pay: <b dir="ltr">' + esc(d.stc) + '</b></div>' : '') +
      '<div class="row" style="margin-top:10px"><button class="btn" onclick="paySent(\'' + esc(planId) + '\',' + (amount || 0) + ')">' + (lang === 'ar' ? 'أرسلت التحويل' : 'I sent the transfer') + '</button></div>' +
      (d.wa ? '<a class="btn wa" style="margin-top:8px;display:inline-flex" target="_blank" rel="noopener" href="https://wa.me/' + d.wa + '">' + (lang === 'ar' ? 'تواصل واتساب' : 'WhatsApp us') + '</a>' : '') +
      '</div>';
  });
}
function reqNo() {
  var s = '';
  for (var i = 0; i < 4; i++) s += String(Math.floor(Math.random() * 10));
  return 'REQ-' + s;
}
async function paySent(planId, amount) {
  var id = reqNo();
  var fields = {
    company: { stringValue: CID }, name: { stringValue: (D.co && D.co.name) || '' },
    email: { stringValue: (USER && USER.email) || '' }, plan: { stringValue: planId },
    amount: { integerValue: String(Math.round(+amount || 0)) }, at: { stringValue: new Date().toISOString() },
    status: { stringValue: 'pending' }
  };
  try {
    for (var i = 0; i < 5; i++) {
      try { await SanadAuth.fsMask('sanad_reqs/' + id, fields); break; }
      catch (e) { if (i === 4) throw e; id = reqNo(); }
    }
  } catch (e) { return toast('ERR ' + e.message); }
  var phone = payFmt().wa || supportWa();
  var msg = (lang === 'ar' ? 'مرحبًا، حوّلت مبلغ الاشتراك. رقم الطلب: ' : 'Hi, I sent the subscription transfer. Request: ') + id;
  var box = $('#paybox');
  if (box) box.innerHTML = '<div class="card" style="border-color:#cdeced;background:#f7fdfd">' +
    '<h3 style="margin:0 0 4px">' + (lang === 'ar' ? 'وصلنا طلبك' : 'Request received') + '</h3>' +
    '<div class="hint">' + (lang === 'ar' ? 'رقم الطلب' : 'Request number') + ': <b dir="ltr">' + id + '</b></div>' +
    '<div class="hint">' + (lang === 'ar' ? 'هنراجع التحويل ونفعّل حسابك — التفعيل المتوقع خلال ساعتين في وقت العمل.' : 'We will review the transfer and activate your account — expected within 2 hours in business time.') + '</div>' +
    '<div class="warnbox" style="margin-top:8px">' + (lang === 'ar' ? 'لو ما اتفعّلش خلال ٢٤ ساعة من التحويل، المبلغ يرجع كامل.' : 'If it is not activated within 24 hours of the transfer, you get a full refund.') + '</div>' +
    '<a class="btn wa" style="margin-top:8px;display:inline-flex" target="_blank" rel="noopener" href="https://wa.me/' + phone + '?text=' + encodeURIComponent(msg) + '">' + (lang === 'ar' ? 'كلّمنا على واتساب' : 'Message us on WhatsApp') + '</a></div>';
  toast(lang === 'ar' ? 'اتسجل طلبك ' + id : 'Request ' + id + ' saved');
}
function cuPayForm() {
  var d = PAYD || {};
  return '<div style="border-top:1px solid #eef2f6;margin-top:10px;padding-top:10px"><b>' + (lang === 'ar' ? 'بيانات الدفع (بتظهر للعميل في صفحة الاشتراك)' : 'Payment details (shown to customers)') + '</b>' +
    '<div class="grid"><div><label>' + (lang === 'ar' ? 'البنك' : 'Bank') + '</label><input id="py_bank" value="' + esc(d.bank || '') + '"></div>' +
    '<div><label>' + (lang === 'ar' ? 'اسم صاحب الحساب' : 'Account holder') + '</label><input id="py_holder" value="' + esc(d.holder || '') + '"></div></div>' +
    '<div class="grid"><div><label>' + (lang === 'ar' ? 'الآيبان' : 'IBAN') + '</label><input id="py_iban" dir="ltr" value="' + esc(d.iban || '') + '"></div>' +
    '<div><label>STC Pay</label><input id="py_stc" dir="ltr" inputmode="tel" value="' + esc(d.stc || '') + '"></div></div>' +
    '<label>' + (lang === 'ar' ? 'رقم واتساب للتواصل' : 'WhatsApp number') + '</label><input id="py_wa" dir="ltr" inputmode="tel" value="' + esc(d.wa || '') + '">' +
    '<div class="row" style="margin-top:8px"><button class="btn s sm" onclick="paySave()">' + (lang === 'ar' ? 'حفظ بيانات الدفع' : 'Save payment details') + '</button></div></div>';
}
async function paySave() {
  if (!IS_OWNER) return;
  var v = {
    bank: (($('#py_bank') || {}).value || '').trim(), holder: (($('#py_holder') || {}).value || '').trim(),
    iban: (($('#py_iban') || {}).value || '').trim().toUpperCase(), stc: (($('#py_stc') || {}).value || '').trim(),
    wa: (($('#py_wa') || {}).value || '').trim()
  };
  try {
    await SanadAuth.fsMask('sanad_pay/global', {
      bank: { stringValue: v.bank }, holder: { stringValue: v.holder }, iban: { stringValue: v.iban },
      stc: { stringValue: v.stc }, wa: { stringValue: v.wa }
    });
    PAYD = v;
    toast(lang === 'ar' ? 'اتحفظت بيانات الدفع' : 'Payment details saved');
    setView();
  } catch (e) { toast('ERR ' + e.message); }
}
async function reqLoad() {
  var box = document.getElementById('req_list'); if (!box || !IS_OWNER) return;
  box.innerHTML = '<div class="hint">…</div>';
  try {
    var j = await SanadAuth.fs('GET', 'sanad_reqs?pageSize=100');
    var docs = (j && j.documents) || [];
    REQS = docs.map(function (d) {
      var f = d.fields || {}, g = function (k) { return f[k] ? (f[k].stringValue !== undefined ? f[k].stringValue : (f[k].integerValue !== undefined ? f[k].integerValue : '')) : ''; };
      return { id: d.name.split('/').pop(), company: g('company'), name: g('name'), email: g('email'), plan: g('plan'), amount: g('amount'), at: g('at'), status: g('status'), activatedAt: g('activatedAt') };
    }).sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); });
    if (!REQS.length) { box.innerHTML = '<div class="hint">' + (lang === 'ar' ? 'مفيش طلبات اشتراك.' : 'No subscription requests.') + '</div>'; return; }
    box.innerHTML = REQS.map(function (x) {
      var st = x.status === 'active' ? (lang === 'ar' ? 'مفعّل' : 'activated') : (x.status === 'rejected' ? (lang === 'ar' ? 'مرفوض' : 'rejected') : (lang === 'ar' ? 'بانتظار' : 'pending'));
      var cls = x.status === 'active' ? 'ok' : (x.status === 'rejected' ? 'no' : '');
      return '<div style="border-top:1px solid #eef2f6;padding:8px 0">' +
        '<div class="row between"><b dir="ltr">' + esc(x.id) + '</b><span class="badge ' + cls + '">' + st + '</span></div>' +
        '<div class="hint">' + esc(x.name || '') + ' · ' + esc(x.email || '') + ' · ' + esc(x.plan || '') + ' · ' + esc(String(x.amount || '')) + ' ' + t('sar') + ' · ' + esc(String(x.at || '').slice(0, 16).replace('T', ' ')) + '</div>' +
        (x.activatedAt ? '<div class="hint">' + (lang === 'ar' ? 'اتفعّل: ' : 'activated: ') + esc(String(x.activatedAt).slice(0, 16).replace('T', ' ')) + '</div>' : '') +
        (x.status === 'pending' ? '<div class="row" style="gap:6px;margin-top:6px"><button class="btn g sm" onclick="reqConfirm(\'' + x.id + '\')">' + (lang === 'ar' ? 'تأكيد وتفعيل' : 'Confirm and activate') + '</button>' +
          '<button class="btn d sm" onclick="reqReject(\'' + x.id + '\')">' + (lang === 'ar' ? 'رفض' : 'Reject') + '</button></div>' : '') +
        '</div>';
    }).join('');
  } catch (e) { box.innerHTML = '<div class="hint">' + (lang === 'ar' ? 'مش قادر أقرا الطلبات — محتاجة قواعد sanad_reqs.' : 'Cannot read requests.') + '</div>'; }
}
async function reqConfirm(id) {
  if (!IS_OWNER) return;
  var x = REQS.filter(function (r) { return r.id === id; })[0]; if (!x) return;
  try {
    var code = await Sub.createCode(x.plan || 'month', 'request:' + id, '');
    var days = 30;
    try { var pl = Sub.PLANS.filter(function (p) { return p.id === (x.plan || 'month'); })[0]; days = pl ? pl.days : 30; } catch (e) {}
    var base = today();
    try { var d = await SanadAuth.fs('GET', 'sanad_lic/' + x.company); var e = d && d.fields && d.fields.end && d.fields.end.stringValue; if (e && e > base) base = e; } catch (e) {}
    var end = days ? Sub.addDays(base, days) : '';
    await SanadAuth.fsMask('sanad_lic/' + x.company, {
      status: Sub.fsVal('paid'), plan: Sub.fsVal(x.plan || 'month'), start: Sub.fsVal(today()),
      end: Sub.fsVal(end), updated: Sub.fsVal(new Date().toISOString())
    });
    try { await SanadAuth.fsMask('sanad_index/' + x.company, { plan: Sub.fsVal(x.plan || 'month'), end: Sub.fsVal(end), updated: Sub.fsVal(today()) }); } catch (e) {}
    await SanadAuth.fsMask('sanad_reqs/' + id, { status: { stringValue: 'active' }, code: { stringValue: code }, activatedAt: { stringValue: new Date().toISOString() } });
    try { await SanadAuth.fsMask('sanad_customers/' + x.company, { status: { stringValue: 'paid' }, plan: { stringValue: x.plan || 'month' }, end: { stringValue: end } }); } catch (e) {}
    if (window.Roles) Roles.log(lang === 'ar' ? 'تفعيل طلب اشتراك' : 'Subscription activated', id + ' · ' + code);
    toast((lang === 'ar' ? 'اتفعّل ' + id + ' — الكود ' : 'Activated ' + id + ' — code ') + code);
    reqLoad();
  } catch (e) { toast('ERR ' + e.message); }
}
async function reqReject(id) {
  if (!IS_OWNER) return;
  try {
    await SanadAuth.fsMask('sanad_reqs/' + id, { status: { stringValue: 'rejected' }, activatedAt: { stringValue: new Date().toISOString() } });
    toast(lang === 'ar' ? 'اترفض' : 'Rejected');
    reqLoad();
  } catch (e) { toast('ERR ' + e.message); }
}
async function myReq() {
  try {
    var j = await SanadAuth.fs('GET', 'sanad_reqs?pageSize=50');
    return ((j && j.documents) || []).map(function (d) {
      var f = d.fields || {}, g = function (k) { return (f[k] && f[k].stringValue) || ''; };
      return { id: d.name.split('/').pop(), status: g('status'), activatedAt: g('activatedAt'), plan: g('plan') };
    }).filter(function (r) { return r.status === 'active' && r.activatedAt; })[0] || null;
  } catch (e) { return null; }
}

function cuGenPw() {
  var s = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789', o = '';
  for (var i = 0; i < 10; i++) o += s.charAt(Math.floor(Math.random() * s.length));
  return o;
}
function cuGen() {
  var el = document.getElementById('cu_pw');
  if (el) { el.value = cuGenPw(); el.type = 'text'; }
}
function cuCardHTML() {
  if (!IS_OWNER) return '';
  return '<div class="card"><h3>' + (lang === 'ar' ? 'العملاء' : 'Customers') + '</h3>' +
    '<div class="hint">' + (lang === 'ar' ? 'تعمل حساب شركة كامل بإيميل وكلمة سر، وتدير اشتراكه من هنا. البند ده بيظهر لصاحب المنصة بس.' : 'Create a full company account with an email and password, and manage its subscription. Platform owner only.') + '</div>' +
    '<div class="grid"><div><label>' + (lang === 'ar' ? 'اسم الشركة' : 'Company name') + '</label><input id="cu_name"></div>' +
    '<div><label>' + (lang === 'ar' ? 'إيميل المالك' : 'Owner email') + '</label><input id="cu_mail" dir="ltr" inputmode="email" autocomplete="off"></div></div>' +
    '<label>' + (lang === 'ar' ? 'كلمة السر (٦ حروف على الأقل)' : 'Password (6+ characters)') + '</label>' +
    '<div class="row"><input id="cu_pw" dir="ltr" style="flex:1;margin:0" autocomplete="new-password">' +
    '<button class="btn s sm" type="button" onclick="cuGen()">' + (lang === 'ar' ? 'اقتراح' : 'Suggest') + '</button></div>' +
    '<div class="row" style="margin-top:8px"><button class="btn" type="button" onclick="cuAdd()">+ ' + (lang === 'ar' ? 'إضافة عميل' : 'Add customer') + '</button>' +
    '<button class="btn s sm" type="button" onclick="cuLoad()">' + (lang === 'ar' ? 'تحديث القايمة' : 'Refresh list') + '</button></div>' +
    '<div id="cu_list" style="margin-top:10px"><div class="hint">…</div></div>' +
    cuPayForm() +
    '<div style="border-top:1px solid #eef2f6;margin-top:12px;padding-top:10px"><div class="row between"><b>' + (lang === 'ar' ? 'طلبات الاشتراك' : 'Subscription requests') + '</b>' +
    '<button class="btn s sm" onclick="reqLoad()">' + (lang === 'ar' ? 'تحديث' : 'Refresh') + '</button></div>' +
    '<div id="req_list" style="margin-top:6px"><div class="hint">…</div></div></div></div>';
}
async function cuPickCode(uid) {
  for (var i = 0; i < 8; i++) {
    var c = coCodeRand(), d = null;
    try { d = await SanadAuth.fs('GET', 'sanad_company_codes/' + c); } catch (e) { return c; }
    if (d) continue;
    try { await SanadAuth.fs('PATCH', 'sanad_company_codes/' + c, { fields: { company: { stringValue: uid }, at: { stringValue: nowISO() } } }); } catch (e) {}
    return c;
  }
  return coCodeRand();
}
async function cuAdd() {
  if (!IS_OWNER) return;
  var name = (($('#cu_name') || {}).value || '').trim();
  var mail = (($('#cu_mail') || {}).value || '').trim().toLowerCase();
  var pw = (($('#cu_pw') || {}).value || '').trim();
  if (name.length < 2) return toast(lang === 'ar' ? 'اكتب اسم الشركة' : 'Enter the company name');
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) return toast(lang === 'ar' ? 'الإيميل مش صح' : 'Invalid email');
  if (pw.length < 6) return toast(lang === 'ar' ? 'كلمة السر ٦ حروف على الأقل' : 'Password: 6+ characters');
  try {
    var r = await SanadAuth.createUser(mail, pw);
    var uid = r.uid, code = await cuPickCode(uid);
    var t0 = today(), t1 = Sub.addDays(t0, 14);
    try {
      await SanadAuth.fs('PATCH', 'sanad_customers/' + uid, { fields: {
        name: { stringValue: name }, email: { stringValue: mail }, since: { stringValue: t0 },
        status: { stringValue: 'trial' }, end: { stringValue: t1 }, code: { stringValue: code },
        staffCount: { integerValue: 1 }, items: { integerValue: 0 }, lastLogin: { stringValue: '' }, mustChange: { booleanValue: true } } });
    } catch (e) {}
    try {
      await SanadAuth.fs('PATCH', 'sanad_lic/' + uid, { fields: { status: Sub.fsVal('trial'), plan: Sub.fsVal('trial'), start: Sub.fsVal(t0), end: Sub.fsVal(t1), updated: Sub.fsVal(new Date().toISOString()) } });
    } catch (e) {}
    try {
      await SanadAuth.fs('PATCH', 'sanad_index/' + uid, { fields: { name: Sub.fsVal(name), email: Sub.fsVal(mail), plan: Sub.fsVal('trial'), end: Sub.fsVal(t1), members: { integerValue: 1 }, updated: Sub.fsVal(t0) } });
    } catch (e) {}
    toast((lang === 'ar' ? 'اتعمل حساب ' + name + ' — كود الشركة ' : 'Created ' + name + ' — company code ') + code);
    if ($('#cu_name')) $('#cu_name').value = '';
    if ($('#cu_mail')) $('#cu_mail').value = '';
    if ($('#cu_pw')) $('#cu_pw').value = cuGenPw();
    cuLoad();
  } catch (e) {
    var m = String(e.message || '');
    toast(/EMAIL_EXISTS/.test(m) ? (lang === 'ar' ? 'الإيميل ده متسجل قبل كده' : 'That email already has an account') : ('ERR ' + m));
  }
}
async function cuLoad() {
  var box = document.getElementById('cu_list'); if (!box || !IS_OWNER) return;
  box.innerHTML = '<div class="hint">…</div>';
  try {
    var j = await SanadAuth.fs('GET', 'sanad_customers?pageSize=200');
    var docs = (j && j.documents) || [];
    var IX = {};
    try {
      var ij = await SanadAuth.fs('GET', 'sanad_index?pageSize=300');
      ((ij && ij.documents) || []).forEach(function (d) {
        var f = d.fields || {}, g2 = function (k) { return f[k] ? (f[k].stringValue !== undefined ? f[k].stringValue : '') : ''; };
        IX[d.name.split('/').pop()] = { plan: g2('plan'), end: g2('end') };
      });
    } catch (e) {}
    CU = docs.map(function (d) {
      var f = d.fields || {}, g = function (k) {
        return f[k] ? (f[k].stringValue !== undefined ? f[k].stringValue : (f[k].integerValue !== undefined ? f[k].integerValue : '')) : '';
      };
      var cid = d.name.split('/').pop(), ix = IX[cid] || {};
      return { id: cid, name: g('name'), email: g('email'), since: g('since'), status: g('status'), end: (ix.end || g('end')), plan: (ix.plan || g('plan') || ''), code: g('code'), staff: g('staffCount'), items: g('items'), last: g('lastLogin') };
    });
    if (!CU.length) { box.innerHTML = '<div class="hint">' + (lang === 'ar' ? 'مفيش عملاء لسه — أضف أول عميل من الفورم فوق.' : 'No customers yet.') + '</div>'; return; }
    box.innerHTML = CU.map(function (x) {
      var st = x.status === 'locked' ? (lang === 'ar' ? 'موقوف' : 'suspended')
        : ((x.status === 'paid' || x.status === 'active') ? (lang === 'ar' ? 'مدفوع' : 'paid') : (lang === 'ar' ? 'تجربة' : 'trial'));
      return '<div style="border-top:1px solid #eef2f6;padding:9px 0">' +
        '<div class="row between"><b>' + esc(x.name || x.email) + '</b><span class="badge ' + (x.status === 'locked' ? 'no' : 'ok') + '">' + esc(st) + '</span></div>' +
        '<div class="hint">' + esc(x.email) + ' · ' + (lang === 'ar' ? 'كود ' : 'code ') + esc(x.code || '—') + ' · ' + (lang === 'ar' ? 'بدأ ' : 'since ') + esc(x.since || '—') + ' · ' + (lang === 'ar' ? 'ينتهي ' : 'ends ') + esc(x.end || '—') + '</div>' +
        '<div class="hint">' + (lang === 'ar' ? 'موظفين ' : 'staff ') + (x.staff || 1) + ' · ' + (lang === 'ar' ? 'عمليات ' : 'items ') + (x.items || 0) + ' · ' + (lang === 'ar' ? 'آخر دخول ' : 'last login ') + esc(x.last || '—') + '</div>' +
        '<div class="row" style="gap:6px;margin-top:6px">' +
        '<button class="btn s sm" onclick="cuExtend(\'' + x.id + '\')">+14</button>' +
        '<button class="btn g sm" onclick="cuMakeCode(\'' + x.id + '\',\'month\')">' + (lang === 'ar' ? 'كود شهر' : 'Monthly code') + '</button>' +
        '<button class="btn g sm" onclick="cuMakeCode(\'' + x.id + '\',\'year\')">' + (lang === 'ar' ? 'كود سنة' : 'Yearly code') + '</button>' +
        '<button class="btn d sm" onclick="cuLock(\'' + x.id + '\',' + (x.status === 'locked' ? 'false' : 'true') + ')">' + (x.status === 'locked' ? (lang === 'ar' ? 'تشغيل' : 'Enable') : (lang === 'ar' ? 'إيقاف' : 'Suspend')) + '</button>' +
        '<button class="btn d sm" onclick="cuDel(\'' + x.id + '\')">' + (lang === 'ar' ? 'مسح' : 'Delete') + '</button>' +
        '</div></div>';
    }).join('');
  } catch (e) {
    box.innerHTML = '<div class="hint">' + (lang === 'ar' ? 'مش قادر أقرا العملاء — محتاجة قواعد sanad_customers تتشر.' : 'Cannot read customers — the sanad_customers rules need publishing.') + '</div>';
  }
}
async function cuExtend(uid) {
  if (!IS_OWNER) return;
  var base = today();
  try { var d = await SanadAuth.fs('GET', 'sanad_lic/' + uid); var e = d && d.fields && d.fields.end && d.fields.end.stringValue; if (e && e > base) base = e; } catch (err) {}
  var end = Sub.addDays(base, 14);
  try {
    await SanadAuth.fs('PATCH', 'sanad_lic/' + uid, { fields: { status: Sub.fsVal('trial'), plan: Sub.fsVal('trial'), start: Sub.fsVal(today()), end: Sub.fsVal(end), updated: Sub.fsVal(new Date().toISOString()) } });
    await SanadAuth.fs('PATCH', 'sanad_customers/' + uid, { fields: { status: { stringValue: 'trial' }, end: { stringValue: end } } });
    toast((lang === 'ar' ? 'اتمددت التجربة لحد ' : 'Trial extended to ') + end);
    cuLoad();
  } catch (e) { toast('ERR ' + e.message); }
}
async function cuLock(uid, on) {
  if (!IS_OWNER) return;
  var st = on ? 'locked' : 'trial';
  try {
    await SanadAuth.fs('PATCH', 'sanad_lic/' + uid, { fields: { status: Sub.fsVal(st), updated: Sub.fsVal(new Date().toISOString()) } });
    await SanadAuth.fs('PATCH', 'sanad_customers/' + uid, { fields: { status: { stringValue: st } } });
    toast(on ? (lang === 'ar' ? 'الحساب اتوقف — بيفتح قراءة بس' : 'Account suspended — read-only') : (lang === 'ar' ? 'الحساب اشتغل' : 'Account enabled'));
    cuLoad();
  } catch (e) { toast('ERR ' + e.message); }
}
async function cuMakeCode(uid, plan) {
  if (!IS_OWNER) return;
  try {
    var code = await Sub.createCode(plan || 'month', 'customer:' + uid, '');
    var box = document.getElementById('cu_list');
    if (box) {
      var old = document.getElementById('cu_code_out'); if (old) old.parentNode.removeChild(old);
      var div = document.createElement('div');
      div.id = 'cu_code_out';
      div.className = 'card';
      div.style.marginTop = '8px';
      div.innerHTML = '<div class="hint">' + (lang === 'ar' ? 'كود التفعيل — ابعته للعميل يدخله من الحساب → الاشتراك:' : 'Activation code — send it to the customer (Account → Subscription):') + '</div>' +
        '<div class="row"><b dir="ltr" style="font-size:16px;flex:1">' + esc(code) + '</b>' +
        '<button class="btn s sm" onclick="try{navigator.clipboard.writeText(\'' + esc(code) + '\')}catch(e){}">' + (lang === 'ar' ? 'نسخ' : 'Copy') + '</button></div>';
      box.parentNode.insertBefore(div, box);
    }
    toast((lang === 'ar' ? 'الكود: ' : 'Code: ') + code);
  } catch (e) { toast('ERR ' + e.message); }
}
async function cuDel(uid) {
  if (!IS_OWNER) return;
  var x = CU.filter(function (c) { return c.id === uid; })[0] || {};
  if (+(x.items || 0) > 0) return toast(lang === 'ar' ? 'الشركة فيها عمليات — مينفعش تتمسح' : 'Company has records — cannot delete');
  if (!(await uiConfirm(lang === 'ar' ? 'تمسح شركة ' + (x.name || x.email) + '؟ الحساب الفاضي بس اللي بيتمسح.' : 'Delete ' + (x.name || x.email) + '? Empty accounts only.'))) return;
  try {
    await SanadAuth.fs('DELETE', 'sanad_customers/' + uid);
    /* بنقفل الترخيص بدل ما نمسحه: الحساب مايفتحش، والبيانات تفضل موجودة */
    try { await SanadAuth.fs('PATCH', 'sanad_lic/' + uid, { fields: { status: Sub.fsVal('locked'), updated: Sub.fsVal(new Date().toISOString()) } }); } catch (e) {}
    try { await SanadAuth.fs('DELETE', 'sanad_index/' + uid); } catch (e) {}
    try { await SanadAuth.fs('DELETE', 'sanad_company_codes/' + (x.code || '')); } catch (e) {}
    toast(lang === 'ar' ? 'اتشالت من القايمة والحساب اتقفل — البيانات زي ما هي' : 'Removed and the account is locked — data untouched');
    cuLoad();
  } catch (e) { toast('ERR ' + e.message); }
}

function secT(title) { return '<div style="font-size:12.5px;font-weight:700;color:#5b7186;margin:0 0 6px">' + title + '</div>'; }
function head(title, extra) {
  return '<div class="row between" style="margin:2px 0 8px"><h2 style="margin:0">' + title + '</h2><div class="row">' + (extra || '') + '</div></div>';
}

/* ---------- home ---------- */
async function approveItem(kind, id, ok) {
  if (MYROLE !== 'owner') return toast(lang === 'ar' ? 'الاعتماد للمالك بس' : 'Owner only');
  var list = kind === 'inv' ? D.invoices : D.expenses;
  var it = list.filter(function (x) { return x.id === id; })[0];
  if (!it) return;
  it.st = ok ? 'approved' : 'rejected';
  if (window.Roles) Roles.log(ok ? (lang === 'ar' ? 'اعتماد' : 'Approve') : (lang === 'ar' ? 'رفض' : 'Reject'), (it.no || it.cat || '') + ' — ' + f(kind === 'inv' ? tot(it).total : n(it.amt)));
  save(); render();
}
function pendOK(x) { return x && x.st !== 'pending' && x.st !== 'rejected'; }
function pendingItems() {
  var out = [];
  (D.invoices || []).forEach(function (i) { if (i.st === 'pending') out.push({ kind: 'inv', id: i.id, label: (i.no || '') + ' — ' + f(tot(i).total), date: i.date, who: i.by || '' }); });
  (D.expenses || []).forEach(function (e) { if (e.st === 'pending') out.push({ kind: 'exp', id: e.id, label: (e.cat || '') + ' ' + f(n(e.amt)), date: e.date, who: e.by || '' }); });
  return out;
}
function sums(from, to) {
  var s = { sub: 0, vat: 0 }, p = { sub: 0, vat: 0 }, es = 0, ev = 0;
  D.invoices.forEach(function (i) {
    if (i.date < from || i.date > to) return;
    if (!pendOK(i)) return;
    var T = tot(i), o = i.type === 'S' ? s : p, X = fxOf(i);
    o.sub += n(T.sub * X); o.vat += n(T.vat * X);
  });
  D.expenses.forEach(function (e) {
    if (e.date < from || e.date > to) return;
    if (!pendOK(e)) return;
    es += n(e.amt); if (e.vat) ev += n(e.amt) * vatR();
  });
  return { s: s, p: p, es: n(es), ev: n(ev), net: n(s.sub - p.sub - es) };
}
function home() {
  var m = sums(monthStart(), today()), sm = stockMap();
  var rec = 0, pay = 0;
  D.invoices.forEach(function (i) { var r = n(remOf(i) * fxOf(i)); if (i.type === 'S') rec += r; else pay += r; });
  var invVal = 0; Object.keys(sm).forEach(function (k) { invVal += sm[k].val; });
  var low = lowStock(), due = openInvoices();
  var alerts = '';
  if (low.length) alerts += '<div class="alert warn" onclick="go(\'stock\')"><b>' + t('lowStock') + '</b>: ' + ': <b>' + low.length + '</b> — ' + low.slice(0, 3).map(function (x) { return esc(x.p.name) + ' (' + f(x.qty) + ')'; }).join('، ') + '</div>';
  var prevM = (function () { var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); })();
  var pv = vatReturn(prevM);
  if (pv.out || pv.inp) alerts += '<div class="alert ok" onclick="go(\'acc\');accView(\'vat\')">' + t('vatReminder') + ' (' + prevM + ') — ' + t('netVat') + ': <b>' + f(pv.net) + '</b></div>';
  if (window.Payroll && Payroll.expiring) {
    var exd = Payroll.expiring();
    if (exd.length) alerts += '<div class="alert warn" onclick="go(\'pay\')"><b>' + t('pay') + '</b>: ' + exd.length + ' — ' + (lang === 'ar' ? 'أوراق موظفين قربت تنتهي أو منتهية' : 'employee documents expiring or expired') + '</div>';
  }
  if (window.Docs) { try { var dcA = Docs.alertHtml(); if (dcA) alerts += dcA; } catch (e) {} }
  if (window.Rent) { try { var rnA = Rent.alertHtml(); if (rnA) alerts += rnA; } catch (e) {} }
  if (due.length) alerts += '<div class="alert" onclick="payView()"><b>' + t('dueInv') + '</b>: ' + ': <b>' + due.length + '</b> — ' + f(due.reduce(function (a, i) { return a + n(remOf(i) * fxOf(i)); }, 0)) + ' ' + baseCur() + (hasForeignOpen() ? ' · ' + (lang === 'ar' ? 'يشمل عملات أجنبية محوّلة بسعر كل فاتورة' : 'includes foreign currency converted at each invoice rate') : '') + '</div>';
  $('#app').innerHTML = '<div class="dash">' +
    '<div class="span2"><h2 style="margin:0 0 8px">' + t('month') + '</h2><div class="grid3">' +
    '<div class="card stat"><span>' + t('salesL') + '</span><b class="pos">' + f(m.s.sub) + '</b></div>' +
    '<div class="card stat"><span>' + t('purchL') + '</span><b>' + f(m.p.sub) + '</b></div>' +
    '<div class="card stat"><span>' + t('expL') + '</span><b>' + f(m.es) + '</b></div>' +
    '<div class="card stat"><span>' + t('profit') + '</span><b class="' + (m.net >= 0 ? 'pos' : 'neg') + '">' + f(m.net) + '</b></div>' +
    '<div class="card stat"><span>' + t('recv') + (hasForeignOpen() ? ' · ' + (lang === 'ar' ? 'بالريال' : 'in base') : '') + '</span><b>' + f(rec) + '</b></div>' +
    '<div class="card stat"><span>' + t('pay') + '</span><b>' + f(pay) + '</b></div>' +
    '<div class="card stat"><span>' + t('vatdue') + '</span><b>' + f(m.s.vat - m.p.vat - m.ev) + '</b></div>' +
    '<div class="card stat"><span>' + t('stockVal') + '</span><b>' + f(invVal) + '</b></div></div></div>' +
    '<div class="col">' + (alerts || '') + collectCard() + '<div class="card"><div class="row"><button class="btn" onclick="go(\'sales\');newInv(\'S\')">' + t('newSale') + '</button>' +
    '<button class="btn s" onclick="go(\'purch\');newInv(\'P\')">' + t('newPurch') + '</button>' +
    '<button class="btn s" onclick="go(\'exp\')">' + t('newExp') + '</button>' +
    '<button class="btn s" onclick="payView()">' + t('collect') + '</button>' +
    '<button class="btn g" onclick="go(\'pos\')">' + t('posBtn') + '</button></div></div>' + chartTable() + '</div>' +
    chartHTML() + '</div>';
}

/* ---------- invoices ---------- */
function invList(type) {
  if (draft && draft.type === type) { invForm(); return; }
  var key = type === 'S' ? 'clients' : 'suppliers';
  var all = D.invoices.filter(function (i) { return i.type === type && (!ui.br || i.branch === ui.br); })
    .sort(function (a, b) { return (b.date + (b.ts || '')).localeCompare(a.date + (a.ts || '')); });
  var q = (ui.invq || '').toLowerCase(), st = ui.invst || '', f1 = ui.invfrom || '', f2 = ui.invto || '';
  var L = all.filter(function (i) {
    var pn = partyName(key, i.party) || '';
    if (q && String(i.no || '').toLowerCase().indexOf(q) < 0 && pn.toLowerCase().indexOf(q) < 0) return false;
    if (st && statOf(i) !== st) return false;
    if (f1 && i.date < f1) return false;
    if (f2 && i.date > f2) return false;
    return true;
  });
  var sumT = 0, sumU = 0;
  L.forEach(function (i) { sumT += n(tot(i).total); sumU += n(remOf(i)); });
  var PRINTICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" width="16" height="16"><path d="M7 8V4h10v4"/><path d="M6 18H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-1"/><path d="M7 14h10v6H7z"/></svg>';
  var plim = ui.plimit || 60;
  var shown = L.slice(0, plim);
  var rows = shown.map(function (i) {
    var T = tot(i), s = statOf(i);
    var cls = s === 'paid' ? 'ok' : (s === 'part' ? 'mid' : 'no');
    var lab = s === 'paid' ? t('paidF') : (s === 'part' ? t('partF') : t('unpaid'));
    return '<tr onclick="editInv(\'' + i.id + '\')">' +
      '<td class="c-no" data-l="' + esc(t('noNo')) + '">' + esc(i.no) + '</td>' +
      '<td class="c-party" data-l="' + esc(t(key === 'clients' ? 'cl' : 'su')) + '">' + esc(partyName(key, i.party)) + '</td>' +
      '<td class="c-date" data-l="' + esc(t('date')) + '"><span dir="ltr">' + esc(i.date) + '</span>' + (D.branches.length > 1 && i.branch ? ' · ' + esc(brName(i.branch)) : '') + '</td>' +
      '<td class="c-total num" data-l="' + esc(t('total')) + '">' + f(T.total) + '</td>' +
      '<td class="c-st" data-l="' + esc(t('status')) + '"><span class="badge ' + cls + '">' + lab + '</span></td>' +
      '<td class="c-act"><button class="ico" title="' + esc(t('print')) + '" onclick="event.stopPropagation();printInv(\'' + i.id + '\')">' + PRINTICON + '</button></td>' +
      '</tr>';
  }).join('');
  var stOpt = function (v, lab) { return '<option value="' + v + '"' + (st === v ? ' selected' : '') + '>' + lab + '</option>'; };
  var hasFilter = !!(q || st || f1 || f2);
  var emptySvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 12h7M9 16h5"/></svg>';
  var body = L.length
    ? '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      '<th>' + t('noNo') + '</th><th>' + t(key === 'clients' ? 'cl' : 'su') + '</th><th>' + t('date') + '</th>' +
      '<th class="num">' + t('total') + '</th><th>' + t('status') + '</th><th class="th-act"></th></tr></thead>' +
      '<tbody>' + rows + '</tbody>' +
      '<tfoot><tr><td colspan="3">' + t('pageTotal') + '<b class="tm">' + f(sumT) + '</b></td><td class="num">' + f(sumT) + '</td><td colspan="2"></td></tr></tfoot>' +
      (L.length > plim ? '<tfoot class="more-foot"><tr><td colspan="6" style="text-align:center;background:#fff;border-top:0">' +
        '<button class="btn s sm" onclick="ui.plimit=(ui.plimit||60)+60;render()">' +
        (lang === 'ar' ? 'عرض ' + Math.min(60, L.length - plim) + ' كمان (' + plim + ' من ' + L.length + ')' : 'Show ' + Math.min(60, L.length - plim) + ' more (' + plim + ' of ' + L.length + ')') +
        '</button></td></tr></tfoot>' : '') +
      '</table></div>'
    : '<div class="tbl-wrap"><div class="empty-state">' + emptySvg + '<p>' + t('emptyT') + '</p><span>' + t('emptyH') + '</span>' +
      '<button class="btn sm" onclick="newInv(\'' + type + '\')">' + t('newI') + '</button></div></div>';
  $('#app').innerHTML =
    '<div class="pg-hd"><div class="pg-hd-t"><h1>' + t(type === 'S' ? 'saleInv' : 'purchInv') + '</h1>' +
      '<div class="pg-stats"><span>' + t('invCount') + ' <b>' + L.length + '</b></span>' +
      '<span>' + t('total') + ' <b>' + f(sumT) + '</b></span>' +
      '<span>' + t('unpaidTot') + ' <b>' + f(sumU) + '</b></span></div></div>' +
      '<div class="row pg-acts">' +
      '<button class="btn sm" onclick="newInv(\'' + type + '\')">+ ' + (lang === 'ar' ? (type === 'S' ? 'إضافة فاتورة' : 'إضافة فاتورة شراء') : (type === 'S' ? 'New invoice' : 'New bill')) + '</button>' +
      '<button class="btn s sm" onclick="payView(\'' + type + '\')">' + (lang === 'ar' ? 'سداد سريع' : 'Quick payment') + '</button>' +
      (type === 'S' ? '<button class="btn s sm" onclick="go(\'reps\')">' + (lang === 'ar' ? 'إضافة مندوب' : 'Add rep') + '</button>' : '') +
      '<button class="btn s sm" onclick="exportInvCsv(\'' + type + '\')">' + (lang === 'ar' ? 'تصدير' : 'Export') + '</button>' +
      '<button class="btn s sm" onclick="go(\'set\')">' + (lang === 'ar' ? 'إعداد الفاتورة' : 'Invoice settings') + '</button>' +
      (type === 'S' ? '<button class="btn s sm" onclick="quoteList()">' + t('quotes') + '</button>' : '') +
      '<button class="btn s sm" onclick="returnsView(\'' + (type === 'S' ? 'SR' : 'PR') + '\')">' + t('returns') + '</button>' +
      '<button class="btn s sm" onclick="notesView(\'' + (type === 'S' ? 'CN' : 'DN') + '\')">' + (lang === 'ar' ? (type === 'S' ? 'إشعار دائن' : 'إشعار مدين') : 'Note') + '</button>' +
      '<button class="btn s sm" onclick="recurringView(\'' + type + '\')">' + t('recurring') + '</button>' +
      '<button class="btn s sm" onclick="go(\'' + (type === 'S' ? 'cl' : 'su') + '\')">' + t(type === 'S' ? 'cl' : 'su') + '</button></div></div>' +
    '<div class="tb">' +
      (type === 'P' ? '<button class="btn s tb-new" onclick="go(\'po\')">' + (lang === 'ar' ? 'أوامر الشراء' : 'Purchase orders') + '</button>' : '') +
      '<input class="tb-q" value="' + esc(ui.invq || '') + '" placeholder="' + esc(t('search')) + '" onchange="ui.invq=this.value;render()">' +
      '<select onchange="ui.invst=this.value;render()">' + stOpt('', t('stAll')) + stOpt('paid', t('paidF')) + stOpt('part', t('partF')) + stOpt('unpaid', t('unpaid')) + '</select>' +
      '<label class="dtf"><span>' + t('fromD') + '</span><input type="date" value="' + esc(f1) + '" onchange="ui.invfrom=this.value;render()"></label>' +
      '<label class="dtf"><span>' + t('toD') + '</span><input type="date" value="' + esc(f2) + '" onchange="ui.invto=this.value;render()"></label>' +
      (hasFilter ? '<button class="btn s sm" onclick="ui.invq=\'\';ui.invst=\'\';ui.invfrom=\'\';ui.invto=\'\';render()">' + t('clearF') + '</button>' : '') +
    '</div>' +
    listAnalytics(type) +
    (D.branches.length > 1 ? '<div class="row" style="gap:6px;margin-bottom:8px">' +
      '<button class="chip ' + (!ui.br ? 'on' : '') + '" onclick="ui.br=null;render()">' + t('allBranches') + '</button>' +
      D.branches.map(function (b) { return '<button class="chip ' + (ui.br === b.id ? 'on' : '') + '" onclick="ui.br=\'' + b.id + '\';render()">' + esc(lang === 'ar' ? b.name : (b.nameEn || b.name)) + '</button>'; }).join('') + '</div>' : '') +
    body;
}
/* ================= تحليلات القوائم + المناديب + القائمة الجانبية (v110) ================= */
function donutSVG(parts, size) {
  size = size || 150;
  var total = parts.reduce(function (a, p) { return a + Math.max(0, n(p.v)); }, 0);
  if (!total) return '<div class="hint" style="padding:' + Math.round((size || 150) / 2 - 10) + 'px 0;text-align:center">' + (lang === 'ar' ? 'مفيش بيانات كفاية للرسم' : 'Not enough data to chart') + '</div>';
  var r = size / 2 - 13, cx = size / 2, cy = size / 2, c = 2 * Math.PI * r, off = 0;
  var segs = parts.map(function (p) {
    var v = Math.max(0, n(p.v)); if (!v || !total) return '';
    var len = c * v / total;
    var out = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + p.c + '" stroke-width="17" stroke-linecap="butt" stroke-dasharray="' + len + ' ' + (c - len) + '" stroke-dashoffset="' + (-off) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"></circle>';
    off += len; return out;
  }).join('');
  return '<svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '" style="display:block">' + segs + '</svg>';
}
function hbarsSVG(parts) {
  var max = parts.reduce(function (a, p) { return Math.max(a, n(p.v)); }, 0) || 1;
  return '<div class="hbars">' + parts.map(function (p) {
    var w = Math.max(2, Math.round(n(p.v) / max * 100));
    return '<div class="hb"><span class="hbl">' + esc(p.l) + '</span><span class="hbt"><i style="width:' + w + '%;background:' + p.c + '"></i></span><b class="hbv">' + f(n(p.v)) + '</b></div>';
  }).join('') + '</div>';
}
function monthCols(vals, labels) {
  var sum = vals.reduce(function (a, v) { return a + Math.abs(n(v)); }, 0);
  if (!sum) return '<div class="hint">' + (lang === 'ar' ? 'مفيش حركة في آخر ١٢ شهر' : 'No movement in the last 12 months') + '</div>';
  var max = vals.reduce(function (a, v) { return Math.max(a, n(v)); }, 0) || 1;
  return '<div class="cols">' + vals.map(function (v, i) {
    var h = Math.max(2, Math.round(n(v) / max * 100));
    return '<div class="col"><b>' + (n(v) ? f(n(v)) : '') + '</b><i style="height:' + h + '%"></i><span>' + esc(labels[i]) + '</span></div>';
  }).join('') + '</div>';
}
function lastMonths(k) {
  var out = [], d = new Date();
  for (var i = k - 1; i >= 0; i--) {
    var x = new Date(d.getFullYear(), d.getMonth() - i, 1);
    out.push(x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0'));
  }
  return out;
}
function listAnalytics(type) {
  var ar = lang === 'ar';
  var inv = (D.invoices || []).filter(function (i) { return i.type === type; });
  var st = { paid: 0, part: 0, unpaid: 0 }, stc = { paid: 0, part: 0, unpaid: 0 }, pay = {};
  inv.forEach(function (i) {
    var T = tot(i), s = statOf(i), v = n(T.total * fxOf(i));
    st[s] = n(st[s] + v); stc[s]++;
    var pm = i.pm || (ar ? 'غير محدد' : 'Unspecified');
    pay[pm] = n((pay[pm] || 0) + v);
  });
  var COL = { paid: '#12b76a', part: '#f5b83d', unpaid: '#e5484d' };
  var lab = { paid: ar ? 'مدفوعة' : 'Paid', part: ar ? 'مدفوعة جزئيًا' : 'Partly paid', unpaid: ar ? 'غير مدفوعة' : 'Unpaid' };
  var total = n(st.paid + st.part + st.unpaid);
  var donut = donutSVG([{ v: st.paid, c: COL.paid }, { v: st.part, c: COL.part }, { v: st.unpaid, c: COL.unpaid }], 140);
  var legend = ['paid', 'part', 'unpaid'].map(function (k) {
    return '<div class="lg"><i style="background:' + COL[k] + '"></i>' + lab[k] + ' <b>' + f(st[k]) + '</b>' + (total ? ' <span class="hint">(' + Math.round(st[k] / total * 100) + '%)</span>' : '') + '</div>';
  }).join('');
  var payRows = Object.keys(pay).map(function (k) { return { l: k, v: pay[k], c: '#5b5bd6' }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 6);
  var months = lastMonths(12), mv = months.map(function (m) {
    var s2 = 0;
    inv.forEach(function (i) { if (String(i.date || '').slice(0, 7) === m) s2 = n(s2 + n(tot(i).total * fxOf(i))); });
    return s2;
  });
  var mlab = months.map(function (m) { return m.slice(5) + '/' + m.slice(2, 4); });
  return '<div class="an-grid">' +
    '<div class="an-card"><h4>' + (ar ? 'المساهمة في الإجمالي' : 'Share of total') + '</h4><div class="an-donut">' + donut + '<div class="an-leg">' + legend + '</div></div></div>' +
    '<div class="an-card"><h4>' + (ar ? 'حسب الحالة' : 'By status') + '</h4>' + hbarsSVG([{ l: lab.paid, v: st.paid, c: COL.paid }, { l: lab.part, v: st.part, c: COL.part }, { l: lab.unpaid, v: st.unpaid, c: COL.unpaid }]) +
      '<div class="hint">' + (ar ? 'عدد الفواتير: ' : 'Invoices: ') + stc.paid + ' / ' + stc.part + ' / ' + stc.unpaid + '</div></div>' +
    '<div class="an-card"><h4>' + (ar ? 'حسب طريقة الدفع' : 'By payment method') + '</h4>' + (payRows.length ? hbarsSVG(payRows) : '<div class="hint">' + (ar ? 'مفيش بيانات' : 'No data') + '</div>') + '</div>' +
    '<div class="an-card an-wide"><h4>' + (ar ? 'آخر ١٢ شهر' : 'Last 12 months') + '</h4>' + monthCols(mv, mlab) + '</div>' +
    '</div>';
}
/* ---------- المناديب ---------- */
function repById(id) { return (D.reps || []).filter(function (r) { return r.id === id; })[0] || null; }
function repName(id) { var r = repById(id); return r ? r.name : ''; }
function repStats(rid) {
  var cnt = 0, net = 0, gross = 0, col = 0, ret = 0, linked = {};
  (D.invoices || []).forEach(function (i) {
    if (i.type !== 'S' || (i.rep || '') !== rid) return;
    var T = tot(i), X = fxOf(i);
    cnt++; gross = n(gross + n(T.total * X)); net = n(net + n(T.sub * X));
    col = n(col + n(n(i.paid || 0) * X));
    linked[i.id] = 1;
  });
  (D.returns || []).forEach(function (r) {
    if (r.type !== 'SR') return;
    var inv = r.invId ? (D.invoices || []).filter(function (x) { return x.id === r.invId; })[0] : null;
    if (!inv || (inv.rep || '') !== rid) return;
    ret = n(ret + n(retTot(r).sub * fxOf(inv)));
  });
  net = n(net - ret);
  var r0 = repById(rid), rate = r0 ? n(r0.rate) : 0;
  var basis = (r0 && r0.basis === 'collected') ? 'collected' : 'sales';
  var cs = n(net * rate / 100), cc = n(col * rate / 100);
  return { count: cnt, net: net, gross: gross, collected: col, returns: ret, rate: rate, basis: basis,
    commSales: cs, commCollected: cc, comm: basis === 'collected' ? cc : cs };
}
function repsView() {
  var ar = lang === 'ar';
  var rows = (D.reps || []).map(function (r) {
    var s2 = repStats(r.id);
    var onS = s2.basis === 'sales', onC = s2.basis === 'collected';
    return '<tr>' +
      '<td>' + esc(r.name) + '</td>' +
      '<td dir="ltr">' + esc(r.phone || '') + '</td>' +
      '<td class="num">' + f(n(r.rate)) + '%</td>' +
      '<td>' + (onS ? (ar ? 'على المبيعات' : 'On sales') : (ar ? 'على المحصّل' : 'On collected')) + '</td>' +
      '<td class="num">' + s2.count + '</td>' +
      '<td class="num">' + f(s2.net) + '</td>' +
      '<td class="num">' + f(s2.collected) + '</td>' +
      '<td class="num"' + (onS ? ' style="font-weight:800;color:#0b2d5a"' : '') + '>' + f(s2.commSales) + '</td>' +
      '<td class="num"' + (onC ? ' style="font-weight:800;color:#0b2d5a"' : '') + '>' + f(s2.commCollected) + '</td>' +
      '<td><button class="ico" title="' + (ar ? 'تعديل' : 'Edit') + '" onclick="repEdit(\'' + r.id + '\')">✎</button>' +
      '<button class="ico" title="' + (ar ? 'حذف' : 'Delete') + '" onclick="repDel(\'' + r.id + '\')">🗑</button></td></tr>';
  }).join('');
  var totAll = (D.reps || []).reduce(function (a, r) { var s2 = repStats(r.id); return { t: n(a.t + s2.net), c: n(a.c + s2.comm), k: a.k + s2.count }; }, { t: 0, c: 0, k: 0 });
  $('#app').innerHTML =
    '<div class="pg-hd"><div class="pg-hd-t"><h1>' + (ar ? 'المناديب' : 'Sales reps') + '</h1>' +
      '<div class="pg-stats"><span>' + (ar ? 'عدد المناديب' : 'Reps') + ' <b>' + (D.reps || []).length + '</b></span>' +
      '<span>' + (ar ? 'صافي مبيعاتهم' : 'Net sales') + ' <b>' + f(totAll.t) + '</b></span>' +
      '<span>' + (ar ? 'عمولاتهم' : 'Commission') + ' <b>' + f(totAll.c) + '</b></span></div></div>' +
      '<div class="row pg-acts"><button class="btn sm" onclick="repEdit(\'\')">+ ' + (ar ? 'مندوب جديد' : 'New rep') + '</button>' +
      '<button class="btn s sm" onclick="go(\'sales\')">' + (ar ? 'فواتير المبيعات' : 'Sales invoices') + '</button></div></div>' +
    '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      '<th>' + (ar ? 'المندوب' : 'Rep') + '</th><th>' + (ar ? 'الهاتف' : 'Phone') + '</th><th class="num">' + (ar ? 'النسبة' : 'Rate') + '</th>' +
      '<th>' + (ar ? 'الأساس' : 'Basis') + '</th><th class="num">' + (ar ? 'فواتير' : 'Invoices') + '</th>' +
      '<th class="num">' + (ar ? 'صافي المبيعات (بدون ضريبة)' : 'Net sales (excl. VAT)') + '</th>' +
      '<th class="num">' + (ar ? 'المحصّل' : 'Collected') + '</th>' +
      '<th class="num">' + (ar ? 'عمولة على المبيعات' : 'Commission on sales') + '</th>' +
      '<th class="num">' + (ar ? 'عمولة على المحصّل' : 'Commission on collected') + '</th><th></th></tr></thead>' +
    '<tbody>' + (rows || '<tr><td colspan="10" class="hint">' + (ar ? 'مفيش مناديب بعد — أضف أول مندوب.' : 'No reps yet — add the first one.') + '</td></tr>') + '</tbody></table></div>' +
    '<div class="hint" style="margin-top:8px">' + (ar
      ? 'الأرقام دي <b>تقديرية</b> لحد ما تعتمد أساس العمولة لكل مندوب. الأساس الافتراضي: صافي المبيعات بدون ضريبة (الضريبة مش بيع)، والمرتجعات المرتبطة بفواتير المندوب بتتخصم. لو غيّرت الأساس لـ«على المحصّل» بتتحسب على المبلغ اللي اتحصّل فعلاً.'
      : 'These figures are estimates until you approve each rep\'s basis. Default basis: net sales excluding VAT (VAT is not revenue), less returns linked to the rep\'s invoices. Switching the basis to "on collected" uses the amount actually collected.') + '</div>';
}
function repEdit(id) {
  var ar = lang === 'ar', r = repById(id) || { id: '', name: '', phone: '', rate: 0 };
  $('#app').innerHTML = '<div class="pg-hd"><div class="pg-hd-t"><h1>' + (id ? (ar ? 'تعديل مندوب' : 'Edit rep') : (ar ? 'مندوب جديد' : 'New rep')) + '</h1></div>' +
    '<div class="row pg-acts"><button class="btn s sm" onclick="repsView()">‹ ' + (ar ? 'رجوع' : 'Back') + '</button></div></div>' +
    '<div class="card"><label>' + (ar ? 'الاسم' : 'Name') + '</label><input id="rp_n" value="' + esc(r.name) + '">' +
    '<div class="grid"><div><label>' + (ar ? 'الهاتف' : 'Phone') + '</label><input id="rp_p" dir="ltr" value="' + esc(r.phone || '') + '"></div>' +
    '<div><label>' + (ar ? 'نسبة العمولة %' : 'Commission %') + '</label><input id="rp_r" type="number" step="any" value="' + n(r.rate) + '"></div></div>' +
    '<label>' + (ar ? 'أساس العمولة' : 'Commission basis') + '</label><select id="rp_b">' +
      '<option value="sales"' + ((r.basis || 'sales') === 'sales' ? ' selected' : '') + '>' + (ar ? 'صافي المبيعات (بدون ضريبة)' : 'Net sales (excl. VAT)') + '</option>' +
      '<option value="collected"' + (r.basis === 'collected' ? ' selected' : '') + '>' + (ar ? 'المحصّل فعلاً' : 'Amount collected') + '</option></select>' +
    '<div class="row" style="margin-top:10px"><button class="btn" onclick="repSave(\'' + esc(id) + '\')">' + (ar ? 'حفظ' : 'Save') + '</button></div></div>';
}
function repSave(id) {
  if (window.Roles && !Roles.guard('write')) return;
  var ar = lang === 'ar';
  var nm = ($('#rp_n') || {}).value || '';
  if (!nm.trim()) return toast(ar ? 'اكتب اسم المندوب' : 'Enter the rep name');
  D.reps = D.reps || [];
  var o = { id: id || ('rp' + Date.now().toString(36)), name: nm.trim(), phone: (($('#rp_p') || {}).value || '').trim(), rate: n(($('#rp_r') || {}).value), basis: (($('#rp_b') || {}).value || 'sales') };
  var i = D.reps.findIndex(function (x) { return x.id === o.id; });
  if (i >= 0) D.reps[i] = o; else D.reps.push(o);
  save(); toast(ar ? 'اتحفظ' : 'Saved'); repsView();
}
async function repDel(id) {
  var ar = lang === 'ar';
  if (!(await uiConfirm(ar ? 'حذف المندوب؟ الفواتير هتفضل زي ما هي من غير مندوب.' : 'Delete the rep? Invoices stay, just without a rep.'))) return;
  D.reps = (D.reps || []).filter(function (x) { return x.id !== id; });
  (D.invoices || []).forEach(function (i) { if (i.rep === id) i.rep = ''; });
  save(); repsView();
}
/* ---------- تحليلات المصروفات والعملاء والمخزون (v112) ---------- */
function expAnalytics() {
  var ar = lang === 'ar';
  var byCat = {}, paid = 0, unpaid = 0, months = lastMonths(12), mv = months.map(function () { return 0; });
  (D.expenses || []).forEach(function (e) {
    var amt = n(n(e.amt) * (e.vat ? 1 + vatR() : 1));
    var c = e.cat || (ar ? 'غير مصنّف' : 'Uncategorised');
    byCat[c] = n((byCat[c] || 0) + amt);
    if (e.paid === false) unpaid = n(unpaid + amt); else paid = n(paid + amt);
    var mi = months.indexOf(String(e.date || '').slice(0, 7));
    if (mi >= 0) mv[mi] = n(mv[mi] + amt);
  });
  var COL = ['#5b5bd6', '#12b76a', '#f5b83d', '#e5484d', '#3f8ee0', '#8e5bd6'];
  var catRows = Object.keys(byCat).map(function (k, i) { return { l: k, v: byCat[k], c: COL[i % COL.length] }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 6);
  var tot = n(paid + unpaid);
  var donut = donutSVG(catRows.map(function (x) { return { v: x.v, c: x.c }; }), 140);
  return '<div class="an-grid">' +
    '<div class="an-card"><h4>' + (ar ? 'المصروفات حسب البند' : 'Expenses by category') + '</h4><div class="an-donut">' + donut +
      '<div class="an-leg">' + (catRows.length ? catRows.map(function (x) { return '<div class="lg"><i style="background:' + x.c + '"></i>' + esc(x.l) + ' <b>' + f(x.v) + '</b></div>'; }).join('') : '<div class="hint">' + (ar ? 'مفيش بيانات' : 'No data') + '</div>') + '</div></div></div>' +
    '<div class="an-card"><h4>' + (ar ? 'حسب حالة السداد' : 'By payment state') + '</h4>' +
      hbarsSVG([{ l: ar ? 'مدفوع' : 'Paid', v: paid, c: '#12b76a' }, { l: ar ? 'غير مدفوع' : 'Unpaid', v: unpaid, c: '#e5484d' }]) +
      '<div class="hint">' + (ar ? 'الإجمالي: ' : 'Total: ') + f(tot) + '</div></div>' +
    '<div class="an-card an-wide"><h4>' + (ar ? 'آخر ١٢ شهر' : 'Last 12 months') + '</h4>' + monthCols(mv, months.map(function (m) { return m.slice(5) + '/' + m.slice(2, 4); })) + '</div>' +
    '</div>';
}
function partyAnalytics(kind) {
  var ar = lang === 'ar', type = kind === 'clients' ? 'S' : 'P';
  var rows = D[kind].map(function (x) {
    var bal = 0, inv12 = 0;
    (D.invoices || []).forEach(function (i) { if (i.type === type && i.party == x.id) { bal = n(bal + n(remOf(i) * fxOf(i))); inv12 = n(inv12 + n(tot(i).total * fxOf(i))); } });
    return { name: x.name, bal: bal, inv: inv12 };
  });
  var b0 = 0, b30 = 0, b60 = 0;
  rows.forEach(function (r) { if (r.bal <= 0) return; if (r.bal <= 5000) b0 = n(b0 + r.bal); else if (r.bal <= 20000) b30 = n(b30 + r.bal); else b60 = n(b60 + r.bal); });
  var top = rows.slice().sort(function (a, b) { return b.bal - a.bal; }).slice(0, 6).map(function (r) { return { l: r.name, v: r.bal, c: '#3f8ee0' }; });
  var months = lastMonths(12), mv = months.map(function (m) {
    var t2 = 0;
    (D.invoices || []).forEach(function (i) { if (i.type === type && String(i.date || '').slice(0, 7) === m) t2 = n(t2 + n(tot(i).total * fxOf(i))); });
    return t2;
  });
  return '<div class="an-grid">' +
    '<div class="an-card"><h4>' + (ar ? 'توزيع الأرصدة' : 'Balance split') + '</h4><div class="an-donut">' +
      donutSVG([{ v: b0, c: '#12b76a' }, { v: b30, c: '#f5b83d' }, { v: b60, c: '#e5484d' }], 140) +
      '<div class="an-leg"><div class="lg"><i style="background:#12b76a"></i>' + (ar ? 'حتى ٥٠٠٠' : 'up to 5,000') + ' <b>' + f(b0) + '</b></div>' +
      '<div class="lg"><i style="background:#f5b83d"></i>' + (ar ? '٥٠٠١ – ٢٠٠٠٠' : '5,001 – 20,000') + ' <b>' + f(b30) + '</b></div>' +
      '<div class="lg"><i style="background:#e5484d"></i>' + (ar ? 'أكثر من ٢٠٠٠٠' : 'over 20,000') + ' <b>' + f(b60) + '</b></div></div></div></div>' +
    '<div class="an-card"><h4>' + (ar ? 'أكبر ٦ أرصدة' : 'Top 6 balances') + '</h4>' + (top.length ? hbarsSVG(top) : '<div class="hint">' + (ar ? 'مفيش أرصدة' : 'No balances') + '</div>') + '</div>' +
    '<div class="an-card an-wide"><h4>' + (ar ? 'آخر ١٢ شهر' : 'Last 12 months') + '</h4>' + monthCols(mv, months.map(function (m) { return m.slice(5) + '/' + m.slice(2, 4); })) + '</div>' +
    '</div>';
}
function stockAnalytics() {
  var ar = lang === 'ar', sm = stockMap(), byCat = {};
  Object.keys(sm).forEach(function (k) {
    var pr = (D.products || []).filter(function (p) { return p.id == k; })[0] || {};
    var c = pr.cat || (ar ? 'بدون تصنيف' : 'Uncategorised');
    byCat[c] = n((byCat[c] || 0) + n(sm[k].val));
  });
  var COL = ['#5b5bd6', '#12b76a', '#f5b83d', '#e5484d', '#3f8ee0', '#8e5bd6'];
  var rows = Object.keys(byCat).map(function (k, i) { return { l: k, v: byCat[k], c: COL[i % COL.length] }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 6);
  var top = Object.keys(sm).map(function (k) {
    var pr = (D.products || []).filter(function (p) { return p.id == k; })[0] || {};
    return { l: pr.name || k, v: n(sm[k].val), c: '#0b2d5a' };
  }).sort(function (a, b) { return b.v - a.v; }).slice(0, 6);
  return '<div class="an-grid">' +
    '<div class="an-card"><h4>' + (ar ? 'قيمة المخزون حسب التصنيف' : 'Stock value by category') + '</h4><div class="an-donut">' + donutSVG(rows.map(function (x) { return { v: x.v, c: x.c }; }), 140) +
      '<div class="an-leg">' + (rows.length ? rows.map(function (x) { return '<div class="lg"><i style="background:' + x.c + '"></i>' + esc(x.l) + ' <b>' + f(x.v) + '</b></div>'; }).join('') : '<div class="hint">' + (ar ? 'مفيش مخزون' : 'No stock') + '</div>') + '</div></div></div>' +
    '<div class="an-card"><h4>' + (ar ? 'أعلى ٦ أصناف بالقيمة' : 'Top 6 items by value') + '</h4>' + (top.length ? hbarsSVG(top) : '<div class="hint">' + (ar ? 'مفيش بيانات' : 'No data') + '</div>') + '</div>' +
    '</div>';
}
/* ================= رسوم إضافية لكل قائمة (v116) ================= */
function kpiRow(items) {
  return '<div class="kpis">' + items.map(function (k) {
    return '<div class="kpi"><small>' + esc(k.l) + '</small><b' + (k.c ? ' style="color:' + k.c + '"' : '') + '>' + k.v + '</b></div>';
  }).join('') + '</div>';
}
function assetsAnalytics() {
  var ar = lang === 'ar';
  var act = (D.assets || []).filter(function (a) { return !a.disposed; });
  var cost = 0, dep = 0;
  act.forEach(function (a) { cost = n(cost + n(a.cost)); dep = n(dep + n(assetPosted(a))); });
  var book = n(cost - dep);
  var top = act.map(function (a) { return { l: a.name || (ar ? 'أصل' : 'Asset'), v: n(n(a.cost) - n(assetPosted(a))), c: '#3f8ee0' }; })
    .sort(function (x, y) { return y.v - x.v; }).slice(0, 6);
  return kpiRow([
    { l: ar ? 'عدد الأصول' : 'Assets', v: act.length },
    { l: ar ? 'إجمالي التكلفة' : 'Total cost', v: f(cost) },
    { l: ar ? 'مجمع الإهلاك' : 'Accumulated dep.', v: f(dep), c: '#e5484d' },
    { l: ar ? 'القيمة الدفترية' : 'Book value', v: f(book), c: '#12b76a' }
  ]) + '<div class="an-grid">' +
    '<div class="an-card"><h4>' + (ar ? 'التكلفة مقابل الإهلاك' : 'Cost vs depreciation') + '</h4><div class="an-donut">' +
      donutSVG([{ v: dep, c: '#e5484d' }, { v: book, c: '#12b76a' }], 140) +
      '<div class="an-leg"><div class="lg"><i style="background:#12b76a"></i>' + (ar ? 'القيمة الدفترية' : 'Book value') + ' <b>' + f(book) + '</b></div>' +
      '<div class="lg"><i style="background:#e5484d"></i>' + (ar ? 'مجمع الإهلاك' : 'Accumulated') + ' <b>' + f(dep) + '</b></div></div></div></div>' +
    '<div class="an-card"><h4>' + (ar ? 'أعلى ٦ أصول بالقيمة الدفترية' : 'Top 6 assets by book value') + '</h4>' +
      (top.length ? hbarsSVG(top) : '<div class="hint">' + (ar ? 'مفيش أصول مسجّلة' : 'No assets yet') + '</div>') + '</div></div>';
}
function payrollAnalytics() {
  var ar = lang === 'ar';
  var runs = (D.payrolls || []).slice().sort(function (a, b) { return String(a.month).localeCompare(String(b.month)); });
  var basic = 0, allow = 0, bonus = 0, ded = 0, gosi = 0, net = 0;
  runs.forEach(function (p) {
    (p.lines || []).forEach(function (l) {
      basic = n(basic + n(l.basic)); allow = n(allow + n(l.allow)); bonus = n(bonus + n(l.bonus));
      ded = n(ded + n(l.ded) + n(l.adv)); gosi = n(gosi + n(l.gosiEmp)); net = n(net + n(l.net));
    });
  });
  var months = lastMonths(12), mv = months.map(function (m) {
    var p = runs.filter(function (x) { return String(x.month) === m; })[0];
    if (!p) return 0;
    return (p.lines || []).reduce(function (a, l) { return n(a + n(l.net)); }, 0);
  });
  return kpiRow([
    { l: ar ? 'مسيرات' : 'Runs', v: runs.length },
    { l: ar ? 'إجمالي الأساسي' : 'Basic', v: f(basic) },
    { l: ar ? 'بدلات' : 'Allowances', v: f(allow) },
    { l: ar ? 'استقطاعات + تأمينات' : 'Deductions + GOSI', v: f(n(ded + gosi)), c: '#e5484d' },
    { l: ar ? 'صافي الرواتب' : 'Net payroll', v: f(net), c: '#12b76a' }
  ]) + '<div class="an-grid">' +
    '<div class="an-card"><h4>' + (ar ? 'تركيب الرواتب' : 'Payroll composition') + '</h4><div class="an-donut">' +
      donutSVG([{ v: basic, c: '#0b2d5a' }, { v: allow, c: '#3f8ee0' }, { v: bonus, c: '#12b76a' }, { v: n(ded + gosi), c: '#e5484d' }], 140) +
      '<div class="an-leg"><div class="lg"><i style="background:#0b2d5a"></i>' + (ar ? 'أساسي' : 'Basic') + ' <b>' + f(basic) + '</b></div>' +
      '<div class="lg"><i style="background:#3f8ee0"></i>' + (ar ? 'بدلات' : 'Allowances') + ' <b>' + f(allow) + '</b></div>' +
      '<div class="lg"><i style="background:#12b76a"></i>' + (ar ? 'مكافآت' : 'Bonus') + ' <b>' + f(bonus) + '</b></div>' +
      '<div class="lg"><i style="background:#e5484d"></i>' + (ar ? 'استقطاعات وتأمينات' : 'Deductions & GOSI') + ' <b>' + f(n(ded + gosi)) + '</b></div></div></div></div>' +
    '<div class="an-card an-wide"><h4>' + (ar ? 'صافي الرواتب آخر ١٢ شهر' : 'Net payroll — last 12 months') + '</h4>' +
      monthCols(mv, months.map(function (m) { return m.slice(5) + '/' + m.slice(2, 4); })) + '</div></div>';
}
function vouchersAnalytics(type) {
  var ar = lang === 'ar';
  var list = (D.vouchers || []).filter(function (v) { return !type || v.type === type; });
  var rv = 0, pv = 0;
  (D.vouchers || []).forEach(function (v) { if (v.type === 'RV') rv = n(rv + n(v.amt)); else pv = n(pv + n(v.amt)); });
  var months = lastMonths(12);
  var mv = months.map(function (m) { return (list || []).filter(function (v) { return String(v.date || '').slice(0, 7) === m; }).reduce(function (a, v) { return n(a + n(v.amt)); }, 0); });
  return kpiRow([
    { l: ar ? 'سندات قبض' : 'Receipts', v: f(rv), c: '#12b76a' },
    { l: ar ? 'سندات صرف' : 'Payments', v: f(pv), c: '#e5484d' },
    { l: ar ? 'الصافي' : 'Net', v: f(n(rv - pv)) },
    { l: ar ? 'عدد السندات' : 'Count', v: (D.vouchers || []).length }
  ]) + '<div class="an-grid"><div class="an-card an-wide"><h4>' + (ar ? 'حركة السندات آخر ١٢ شهر' : 'Vouchers — last 12 months') + '</h4>' +
    monthCols(mv, months.map(function (m) { return m.slice(5) + '/' + m.slice(2, 4); })) + '</div></div>';
}
function journalsAnalytics() {
  var ar = lang === 'ar';
  var months = lastMonths(12), cnt = {}, val = {};
  (D.journals || []).forEach(function (j) {
    var m = String(j.date || '').slice(0, 7); if (months.indexOf(m) < 0) return;
    var v = (j.lines || []).reduce(function (a, l) { return n(a + n(l.dr)); }, 0);
    cnt[m] = (cnt[m] || 0) + 1; val[m] = n((val[m] || 0) + v);
  });
  var total = Object.keys(val).reduce(function (a, k) { return n(a + val[k]); }, 0);
  var auto = (D.journals || []).filter(function (j) { return j.auto; }).length;
  return kpiRow([
    { l: ar ? 'قيود الفترة' : 'Entries (12m)', v: (D.journals || []).length },
    { l: ar ? 'قيود آلية' : 'Automatic', v: auto },
    { l: ar ? 'إجمالي المدين' : 'Total debit', v: f(total) }
  ]) + '<div class="an-grid"><div class="an-card an-wide"><h4>' + (ar ? 'عدد القيود آخر ١٢ شهر' : 'Journal entries — last 12 months') + '</h4>' +
    monthCols(months.map(function (m) { return cnt[m] || 0; }), months.map(function (m) { return m.slice(5) + '/' + m.slice(2, 4); })) + '</div></div>';
}
function quotesAnalytics() {
  var ar = lang === 'ar';
  var st = { open: 0, won: 0, lost: 0, converted: 0 }, cnt = { open: 0, won: 0, lost: 0, converted: 0 };
  (D.quotes || []).forEach(function (q) {
    var k = q.status === 'converted' ? 'converted' : (q.status === 'won' ? 'won' : (q.status === 'lost' ? 'lost' : 'open'));
    st[k] = n(st[k] + n(tot(q).total)); cnt[k]++;
  });
  var months = lastMonths(12), mv = months.map(function (m) {
    return (D.quotes || []).filter(function (q) { return String(q.date || '').slice(0, 7) === m; }).reduce(function (a, q) { return n(a + n(tot(q).total)); }, 0);
  });
  var COL = { open: '#f5b83d', won: '#12b76a', lost: '#e5484d', converted: '#5b5bd6' };
  var LB = { open: ar ? 'مفتوح' : 'Open', won: ar ? 'مكسوب' : 'Won', lost: ar ? 'خسارة' : 'Lost', converted: ar ? 'تحوّل لفاتورة' : 'Converted' };
  return '<div class="an-grid">' +
    '<div class="an-card"><h4>' + (ar ? 'حسب الحالة' : 'By status') + '</h4><div class="an-donut">' +
      donutSVG(['open', 'won', 'lost', 'converted'].map(function (k) { return { v: st[k], c: COL[k] }; }), 140) +
      '<div class="an-leg">' + ['open', 'won', 'lost', 'converted'].map(function (k) { return '<div class="lg"><i style="background:' + COL[k] + '"></i>' + LB[k] + ' <b>' + f(st[k]) + '</b> <span class="hint">(' + cnt[k] + ')</span></div>'; }).join('') + '</div></div></div>' +
    '<div class="an-card an-wide"><h4>' + (ar ? 'قيمة العروض آخر ١٢ شهر' : 'Quote value — last 12 months') + '</h4>' + monthCols(mv, months.map(function (m) { return m.slice(5) + '/' + m.slice(2, 4); })) + '</div></div>';
}
function returnsAnalytics(type) {
  var ar = lang === 'ar';
  var sr = 0, pr = 0, srC = 0, prC = 0;
  (D.returns || []).forEach(function (r) {
    if (r.type === 'SR') { sr = n(sr + retTot(r).total); srC++; } else { pr = n(pr + retTot(r).total); prC++; }
  });
  var months = lastMonths(12);
  var mv = months.map(function (m) { return (D.returns || []).filter(function (r) { return String(r.date || '').slice(0, 7) === m; }).reduce(function (a, r) { return n(a + retTot(r).total); }, 0); });
  return kpiRow([
    { l: ar ? 'مرتجعات بيع' : 'Sales returns', v: f(sr) + ' (' + srC + ')', c: '#e5484d' },
    { l: ar ? 'مرتجعات شراء' : 'Purchase returns', v: f(pr) + ' (' + prC + ')', c: '#f5b83d' },
    { l: ar ? 'الصافي' : 'Net', v: f(n(sr - pr)) }
  ]) + '<div class="an-grid">' +
    '<div class="an-card"><h4>' + (ar ? 'بيع مقابل شراء' : 'Sales vs purchase returns') + '</h4>' +
      hbarsSVG([{ l: ar ? 'مرتجع بيع' : 'Sales', v: sr, c: '#e5484d' }, { l: ar ? 'مرتجع شراء' : 'Purchase', v: pr, c: '#f5b83d' }]) + '</div>' +
    '<div class="an-card an-wide"><h4>' + (ar ? 'المرتجعات آخر ١٢ شهر' : 'Returns — last 12 months') + '</h4>' + monthCols(mv, months.map(function (m) { return m.slice(5) + '/' + m.slice(2, 4); })) + '</div></div>';
}
function posAnalytics() {
  var ar = lang === 'ar';
  var byItem = {}, todayStr = today(), todayTotal = 0, todayCount = 0;
  (D.invoices || []).forEach(function (i) {
    if (i.type !== 'S') return;
    if (String(i.date) === todayStr) { todayTotal = n(todayTotal + n(tot(i).total)); todayCount++; }
    (i.items || []).forEach(function (it) {
      var k = it.d || (ar ? 'صنف' : 'Item');
      byItem[k] = n((byItem[k] || 0) + n(n(it.q) * n(it.p)));
    });
  });
  var top = Object.keys(byItem).map(function (k) { return { l: k, v: byItem[k], c: '#0b2d5a' }; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 6);
  return kpiRow([
    { l: ar ? 'مبيعات اليوم' : 'Today', v: f(todayTotal), c: '#12b76a' },
    { l: ar ? 'عدد فواتير اليوم' : 'Invoices today', v: todayCount }
  ]) + '<div class="an-grid"><div class="an-card an-wide"><h4>' + (ar ? 'أكثر ٦ أصناف مبيعًا (قيمة)' : 'Top 6 items by sales value') + '</h4>' +
    (top.length ? hbarsSVG(top) : '<div class="hint">' + (ar ? 'مفيش مبيعات بعد' : 'No sales yet') + '</div>') + '</div></div>';
}
function quoteList() {
  var L = (D.quotes || []).slice().sort(function (a, b) { return (b.date + (b.ts || '')).localeCompare(a.date + (a.ts || '')); });
  var rows = L.map(function (q) {
    var T = tot(q), today0 = new Date().setHours(0, 0, 0, 0);
    var dd = q.valid ? Math.round((new Date(q.valid + 'T00:00:00').getTime() - today0) / 86400000) : null;
    var isConv = q.status === 'converted', isOpen = !q.status || q.status === 'open';
    var st = isConv ? t('convertedShort') : (q.status === 'won' ? t('wonQ') : (q.status === 'lost' ? t('lostQ') : t('openQ')));
    var cls = isConv ? 'ok' : (isOpen && dd !== null && dd < 0 ? 'no' : (q.status === 'won' ? 'ok' : (q.status === 'lost' ? 'no' : '')));
    var sub = '<span dir="ltr">' + esc(q.date) + '</span>' + (q.valid ? ' · ' + t('validUntil') + ' <span dir="ltr">' + esc(q.valid) + '</span>' : '') +
      (isConv && q.invNo ? ' · <span dir="ltr" style="white-space:nowrap">' + esc(q.invNo) + '</span>' : '') +
      (isOpen && dd !== null && dd < 0 ? ' · ' + t('expired') : '');
    return '<div class="li" onclick="editQuote(\'' + q.id + '\')"><div class="t"><b>' + esc(q.no) + ' · ' + esc(partyName('clients', q.party)) + '</b>' +
      '<small>' + sub + '</small></div>' +
      '<div style="text-align:end"><div class="amt">' + f(T.total) + '</div><span class="pill ' + cls + '">' + esc(st) + '</span></div></div>';
  }).join('');
  $('#app').innerHTML = quotesAnalytics() + head(t('quotes'), '<button class="btn sm" onclick="newQuote()">' + t('newQ') + '</button><button class="btn s sm" onclick="go(\'sales\')">‹ ' + t('back') + '</button>') +
    '<div class="card">' + (rows || '<div class="empty">' + t('noData') + '</div>') + '</div>';
}
function newQuote() {
  draft = { id: uid(), type: 'Q', no: '', date: today(), valid: addDaysStr(today(), 30), party: '', branch: D.co.branch || (D.branches[0] || {}).id,
    items: [{ d: '', pid: '', q: 1, p: 0, vat: vatR(), wh: defWh(), f: 1, u: '' }], note: '', ts: nowISO(), status: 'open' };
  invForm();
}
function editQuote(id) { draft = JSON.parse(JSON.stringify(D.quotes.filter(function (x) { return x.id == id; })[0])); draft.edit = 1; invForm(); }
function quoteToInv(id) {
  var q = D.quotes.filter(function (x) { return x.id == id; })[0]; if (!q) return;
  if (q.status === 'converted') { alert(t('converted')); return; }
  var inv = { id: uid(), type: 'S', no: 'INV-' + String(++D.seq.S).padStart(4, '0'), date: today(), ts: nowISO(),
    party: q.party, branch: q.branch, items: JSON.parse(JSON.stringify(q.items)), paid: 0,
    pm: (D.co.payMethods || ['نقدي'])[0], note: q.note || '', quoteNo: q.no };
  D.invoices.push(inv);
  q.status = 'converted'; q.invId = inv.id; q.invNo = inv.no;
  save();
  draft = JSON.parse(JSON.stringify(inv)); draft.edit = 1; invForm();
}
function newInv(type) {
  draft = { id: uid(), type: type, no: '', date: today(), party: '', branch: D.co.branch || (D.branches[0] || {}).id, wh: defWh(), items: [{ d: '', pid: '', q: 1, p: 0, vat: vatR(), wh: defWh(), f: 1, u: '' }], paid: 0, pm: (D.co.payMethods || [])[0] || '', rep: '', note: '', ts: nowISO() };
  invForm();
}
function editInv(id) { draft = JSON.parse(JSON.stringify(D.invoices.find(function (i) { return i.id == id; }))); draft.edit = 1; invForm(); }
function invForm() {
  var d = draft, key = d.type === 'P' ? 'suppliers' : 'clients', T = tot(d), parties = D[key];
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
  var sec = function (title) { return '<div style="font-size:12.5px;font-weight:700;color:#5b7186;margin:0 0 6px">' + title + '</div>'; };
  var lines = d.items.map(function (x, k) {
    var amt = n(x.q) * n(x.p), vr = lineRate(x), pr = D.products.filter(function (y) { return y.id == x.pid; })[0];
    var ld = Math.min(100, Math.max(0, n(x.disc)));
    var net = ld ? n(amt * (1 - ld / 100)) : amt;
    var lineTotal = pricesInc() ? net : n(net + net * vr);
    return '<div class="card" style="padding:12px;margin-bottom:8px">' +
      '<div class="row between" style="margin-bottom:6px"><b style="font-size:13.5px">' + t('item') + ' ' + (k + 1) + '</b>' +
        (d.items.length > 1 ? '<button class="btn d" style="padding:5px 9px;min-height:32px" onclick="draft.items.splice(' + k + ',1);invForm()">' + t('del') + '</button>' : '') + '</div>' +
      '<select onchange="setLine(' + k + ',this.value)" style="margin-bottom:6px">' + prodOpts(x.pid) + '</select>' +
      '<input placeholder="' + t('desc') + '" value="' + esc(x.d) + '" onchange="draft.items[' + k + '].d=this.value" style="margin-bottom:6px">' +
      (pr && (pr.units || []).length ? '<div class="grid" style="margin-bottom:2px"><div><label>' + t('unit') + '</label><select onchange="setUnit(' + k + ',this.value)">' +
        '<option value="">' + esc(pr.unit || t('unitP')) + '</option>' +
        (pr.units || []).map(function (u) { return '<option value="' + esc(u.n) + '"' + (x.u === u.n ? ' selected' : '') + '>' + esc(u.n) + ' (×' + n(u.f) + ')</option>'; }).join('') +
        '</select></div><div></div></div>' : '') +
      '<div class="grid" style="grid-template-columns:1fr 1fr 0.8fr">' +
        '<div><label>' + t('qty') + '</label><input type="number" step="any" inputmode="decimal" value="' + x.q + '" onchange="draft.items[' + k + '].q=this.value;invForm()"></div>' +
        '<div><label>' + t('price') + '</label><input type="number" step="any" inputmode="decimal" value="' + x.p + '" onchange="draft.items[' + k + '].p=this.value;invForm()"></div>' +
        '<div><label>' + (lang === 'ar' ? 'خصم %' : 'Disc %') + '</label><input type="number" step="any" min="0" max="100" inputmode="decimal" value="' + n(x.disc) + '" onchange="draft.items[' + k + '].disc=this.value;invForm()"></div>' +
      '</div>' +
      '<div class="row between" style="align-items:flex-end;margin-top:2px">' +
        '<div style="flex:1"><label>' + t('vatRate') + '</label><select onchange="draft.items[' + k + '].vat=+this.value;invForm()">' + rateOpts(vr) + '</select></div>' +
        '<div style="text-align:end"><div class="hint">' + t('total') + '</div><b class="amt" style="font-size:16px">' + f(lineTotal) + '</b></div>' +
      '</div>' +
      (x.f && n(x.f) > 1 ? '<div class="hint">= ' + f(n(x.q) * n(x.f)) + ' ' + esc((pr || {}).unit || '') + ' · ' + t('avgCost') + ': ' + f(n(x.p) / n(x.f)) + '</div>' : '') +
      '</div>';
  }).join('');

  var summary = '<div class="card" style="position:sticky;bottom:76px;z-index:8;border-color:#cdeced;background:#f7fdfd">' +
    '<div class="row between"><span class="hint">' + (lang === 'ar' ? 'خصم على الفاتورة %' : 'Invoice discount %') + '</span>' +
      '<input type="number" step="any" min="0" max="100" inputmode="decimal" value="' + n(d.disc) + '" style="width:92px;margin:0" onchange="draft.disc=this.value;invForm()"></div>' +
    '<div class="row between"><span class="hint">' + t('subtotal') + '</span><span class="amt">' + f(T.sub) + '</span></div>' +
    '<div class="row between"><span class="hint">' + t('vat') + '</span><span class="amt">' + f(T.vat) + '</span></div>' +
    '<div class="row between" style="border-top:1px solid #cdeced;padding-top:6px;margin-top:4px"><b>' + t('total') + '</b><b class="amt" style="font-size:19px;color:#0b2d5a">' + f(T.total) + ' ' + esc(cur()) + '</b></div>' +
    '</div>';

  $('#app').innerHTML =
    '<div class="row between" style="margin-bottom:8px"><h2 style="margin:0;font-size:17px">' + (d.edit ? t('edit') : t('newI')) + ' · ' + t(d.type === 'Q' ? 'quote' : (d.type === 'S' ? 'saleInv' : 'purchInv')) + '</h2>' +
    '<button class="btn s sm" onclick="' + (d.type === 'Q' ? "quoteList()" : "go('" + (d.type === 'S' ? 'sales' : 'purch') + "')") + '">‹ ' + t('back') + '</button></div>' +

    '<div class="card">' + sec(t(d.type === 'P' ? 'supplier' : 'customer')) +
      '<select onchange="draft.party=this.value" style="margin-bottom:6px"><option value="">—</option>' +
      parties.map(function (x) { return '<option value="' + x.id + '"' + (x.id == d.party ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select>' +
      (d.type !== 'P' && (D.reps || []).length ? '<label>' + (lang === 'ar' ? 'المندوب' : 'Sales rep') + '</label>' +
        '<select onchange="draft.rep=this.value"><option value="">—</option>' + (D.reps || []).map(function (r) { return '<option value="' + r.id + '"' + (r.id === d.rep ? ' selected' : '') + '>' + esc(r.name) + '</option>'; }).join('') + '</select>' : '') +
      (d.type === 'P' && d.party ? '<button class="btn s sm" style="margin-bottom:6px" onclick="copyLastPurch()">' + (lang === 'ar' ? 'نسخ بنود آخر فاتورة من نفس المورد' : 'Copy lines from this supplier\'s last bill') + '</button>' : '') +
      '<div class="grid"><div><label>' + t(d.type === 'Q' ? 'quoteNo' : 'no') + '</label><input value="' + esc(d.no) + '" placeholder="' + t('noAuto') + '" onchange="draft.no=this.value"></div>' +
      '<div><label>' + t('date') + '</label><input type="date" value="' + d.date + '" onchange="draft.date=this.value"></div></div>' +
      '<div class="grid"><div><label>' + (lang === 'ar' ? 'العملة' : 'Currency') + '</label><select onchange="draft.cur=this.value;invForm()">' +
        ['SAR', 'USD', 'EUR', 'AED', 'KWD', 'EGP', 'GBP'].map(function (c) { return '<option value="' + c + '"' + (((d.cur || baseCur()) === c) ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></div>' +
        '<div><label>' + (lang === 'ar' ? 'سعر الصرف للعملة الأساسية' : 'Rate to base currency') + '</label>' +
        '<input type="number" step="any" inputmode="decimal" value="' + (d.cur && d.cur !== baseCur() ? (d.fx || '') : '') + '"' + (d.cur && d.cur !== baseCur() ? '' : ' disabled') + ' onchange="draft.fx=this.value;invForm()"></div></div>' +
        (d.cur && d.cur !== baseCur() ? '<div class="hint" style="margin-top:4px">' + (lang === 'ar' ? 'الإجمالي بالعملة الأساسية: ' : 'Total in base currency: ') + f(n(T.total * (n(d.fx) > 0 ? n(d.fx) : 1))) + ' ' + esc(baseCur()) + '</div>' : '') +
      ((D.costCenters || []).length ? '<label>' + t('cc') + '</label><select onchange="draft.cc=this.value">' + ccOptions(d.cc) + '</select>' : '') +
      (d.type === 'Q' ? '<label>' + t('validUntil') + '</label><input type="date" value="' + (d.valid || '') + '" onchange="draft.valid=this.value">' : '') +
      (D.branches.length > 1 ? '<label>' + t('branch') + '</label><select onchange="draft.branch=this.value">' + D.branches.map(function (b) { return '<option value="' + b.id + '"' + (b.id === (d.branch || D.co.branch) ? ' selected' : '') + '>' + esc(lang === 'ar' ? b.name : (b.nameEn || b.name)) + '</option>'; }).join('') + '</select>' : '') +
    '</div>' +

    '<div style="margin:12px 0 6px" class="row between"><h3 style="margin:0">' + t('lines') + '</h3>' +
      '<button class="btn s sm" onclick="draft.items.push({d:\'\',pid:\'\',q:1,p:0,vat:' + vatR() + ',wh:defWh(),f:1,u:\'\'});invForm()">' + t('addLine') + '</button></div>' +
    '<div class="hint" style="margin-bottom:8px">' + t('taxMode') + ': ' + (pricesInc() ? t('pricesInc') : t('excl')) + ' · <span style="text-decoration:underline;cursor:pointer" onclick="go(\'set\')">' + t('settings') + '</span></div>' +
    lines +

    summary +

    (d.type === 'Q' ? '' : '<div class="card" style="margin-top:10px">' + sec(t('payM')) +
      '<select onchange="draft.pm=this.value;if(isCredit(this.value)){draft.paid=0;}invForm()">' +
      (D.co.payMethods || []).map(function (m) { return '<option value="' + esc(m) + '"' + (d.pm === m ? ' selected' : '') + '>' + esc(m) + '</option>'; }).join('') +
      (d.pm && (D.co.payMethods || []).indexOf(d.pm) < 0 ? '<option value="' + esc(d.pm) + '" selected>' + esc(d.pm) + '</option>' : '') + '</select>' +
      '<div class="grid"><div><label>' + t('paid') + '</label><input type="number" step="any" inputmode="decimal" value="' + (d.paid || 0) + '"' + (isCredit(d.pm) ? ' disabled' : '') + ' onchange="draft.paid=this.value;invForm()"></div>' +
      '<div><label>' + t('remain') + '</label><input value="' + f(n(T.total - n(d.paid || 0))) + '" disabled></div></div>' +
      (d.paid && n(d.paid) < T.total ? '<div class="row"><button class="btn s sm" onclick="draft.paid=' + T.total + ';invForm()">' + t('paid') + ': ' + f(T.total) + '</button></div>' : '') +
    '</div>') +

    (d.type === 'P' ? '<div class="card">' + sec(lang === 'ar' ? 'تحقق إجمالي فاتورة المورد' : 'Supplier bill total check') +
      '<div class="grid"><div><label>' + (lang === 'ar' ? 'الإجمالي المكتوب على الفاتورة' : 'Total printed on the bill') + '</label>' +
      '<input type="number" step="any" inputmode="decimal" value="' + (d.paperTotal === undefined ? '' : d.paperTotal) + '" onchange="draft.paperTotal=this.value;invForm()"></div>' +
      '<div><label>' + (lang === 'ar' ? 'إجمالي سند' : 'Sanad total') + '</label><input value="' + f(T.total) + '" disabled></div></div>' +
      (paperDiff(d, T) !== null ? '<div class="hint" style="color:' + (Math.abs(paperDiff(d, T)) > 0.05 ? '#b3261e' : '#0f7a4a') + ';margin-top:6px">' +
        (Math.abs(paperDiff(d, T)) > 0.05
          ? (lang === 'ar' ? '⚠ فرق ' + f(paperDiff(d, T)) + ' عن الفاتورة — راجع البنود أو الضريبة قبل الحفظ' : '⚠ Difference ' + f(paperDiff(d, T)) + ' — check lines or VAT')
          : (lang === 'ar' ? '✓ مطابق للفاتورة' : '✓ Matches the bill')) + '</div>' : '') +
      '<div class="hint" style="margin-top:4px">' + (lang === 'ar' ? 'ارفع صورة فاتورة المورد في المرفقات تحت، والبرنامج بيربطها بالقيد.' : 'Attach the supplier bill image below; it stays linked to the entry.') + '</div></div>' : '') +
    '<div class="card">' + sec(t('notes')) + '<textarea rows="2" onchange="draft.note=this.value">' + esc(d.note) + '</textarea></div>' +
    (d.type === 'P' ? attBox() : '') +

    '<div class="card" style="position:sticky;bottom:0;z-index:9;border-top:2px solid #0b2d5a">' +
      '<button class="btn" style="width:100%" onclick="saveInv()">' + t('save') + '</button>' +
      '<div class="row" style="margin-top:6px">' +
        '<button class="btn s sm" onclick="go(\'' + (d.type === 'S' ? 'sales' : 'purch') + '\')">' + t('cancel') + '</button>' +
        (d.edit ? (d.type === 'Q' ? '<button class="btn g sm" onclick="quoteToInv(draft.id)">' + t('convertToInv') + '</button>' : '') + '<button class="btn s sm" onclick="retFromInv(draft.id)">' + t('retFromInv') + '</button><button class="btn s sm" onclick="printInv(draft.id,\'A4\')">' + t('print') + ' A4</button><button class="btn s sm" onclick="printInv(draft.id,\'A5\')">' + t('print') + ' A5</button><button class="btn wa sm" onclick="waInv(draft.id)">' + t('whatsapp') + '</button><button class="btn d sm" onclick="delInv()">' + t('del') + '</button>' : '') +
      '</div></div>';
}

function setUnit(k, name) {
  var x = draft.items[k], p = D.products.filter(function (y) { return y.id == x.pid; })[0];
  if (!p) return;
  if (!name) { x.u = ''; x.f = 1; x.p = n(p.sell); invForm(); return; }
  var u = (p.units || []).filter(function (y) { return y.n === name; })[0];
  x.u = name; x.f = u ? n(u.f) : 1;
  x.p = u && n(u.p) ? n(u.p) : n(n(p.sell) * n(x.f));
  invForm();
}
function setLine(k, pid) {
  var l = draft.items[k], p = D.products.find(function (x) { return x.id == pid; });
  l.pid = pid;
  if (p) {
    l.d = p.name; l.p = n(draft.type === 'P' ? p.buy : p.sell); l.vat = n(p.vatr == null ? vatR() : p.vatr);
  }
  invForm();
}
/* ---------- مرفقات (صورة/PDF) مخزّنة في Firestore بدون Storage ---------- */
function attId() { return 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function readB64(file) {
  return new Promise(function (res, rej) {
    var r = new FileReader();
    r.onload = function () { res(String(r.result).split(',')[1]); };
    r.onerror = function () { rej(new Error('read')); };
    r.readAsDataURL(file);
  });
}
function compressImage(file) {
  return new Promise(function (res, rej) {
    var img = new Image(), url = URL.createObjectURL(file);
    img.onload = function () {
      var max = 1200, w = img.width, h = img.height;
      if (w > max || h > max) { var k = Math.min(max / w, max / h); w = Math.round(w * k); h = Math.round(h * k); }
      var c = document.createElement('canvas'); c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      var d = c.toDataURL('image/jpeg', 0.65);
      URL.revokeObjectURL(url);
      res(d.split(',')[1]);
    };
    img.onerror = function () { URL.revokeObjectURL(url); rej(new Error('img')); };
    img.src = url;
  });
}
async function attUpload(file, ref) {
  var isPdf = /pdf/i.test(file.type), isImg = /^image\//i.test(file.type);
  if (!isPdf && !isImg) throw new Error(lang === 'ar' ? 'النوع مش مدعوم — صورة أو PDF بس' : 'Only images or PDF');
  var b64;
  if (isImg) b64 = await compressImage(file);
  else {
    if (file.size > 400 * 1024) throw new Error(lang === 'ar' ? 'الـPDF أكبر من ٤٠٠ كيلوبايت — صغّره وحاول تاني' : 'PDF over 400 KB');
    b64 = await readB64(file);
  }
  var bytes = Math.round(b64.length * 0.75);
  if (bytes > 560 * 1024) throw new Error(lang === 'ar' ? 'الملف كبير بعد الضغط — جرّب صورة أوضح وأصغر' : 'File too large after compression');
  var id = attId();
  await SanadAuth.fs('PATCH', 'sanad/' + CID + '/files/' + id, { fields: {
    data: { stringValue: JSON.stringify({ id: id, name: file.name || ('file-' + id), type: isPdf ? 'application/pdf' : 'image/jpeg', size: bytes, ref: ref || '', ts: nowISO() }) },
    blob: { stringValue: b64 },
    upd: { integerValue: String(Date.now()) }
  } });
  return id;
}
async function attAdd(inp) {
  var f = inp && inp.files && inp.files[0];
  if (!f) return;
  try {
    var id = await attUpload(f, (draft ? (draft.type + ':' + draft.id) : ''));
    draft.files = draft.files || []; draft.files.push(id);
    inp.value = '';
    invForm();
  } catch (e) { alert(String(e.message || e)); inp.value = ''; }
}
function attRemove(k) { draft.files.splice(k, 1); invForm(); }
async function attOpen(id) {
  try {
    var d = await SanadAuth.fs('GET', 'sanad/' + CID + '/files/' + id);
    if (!d || !d.fields || !d.fields.blob) return alert(lang === 'ar' ? 'الملف مش موجود' : 'File missing');
    var meta = {}; try { meta = JSON.parse((d.fields.data || {}).stringValue || '{}'); } catch (e) {}
    var bin = atob(d.fields.blob.stringValue), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    var url = URL.createObjectURL(new Blob([arr], { type: meta.type || 'application/octet-stream' }));
    window.open(url, '_blank');
  } catch (e) { alert(lang === 'ar' ? 'تعذر فتح الملف' : 'Cannot open file'); }
}
function attBox() {
  var ids = (draft && draft.files) || [];
  return '<div class="card"><div style="font-size:12.5px;font-weight:700;color:#5b7186;margin:0 0 6px">' + (lang === 'ar' ? 'مرفقات (صورة أو PDF)' : 'Attachments') + '</div>' +
    '<input type="file" accept="image/*,application/pdf" onchange="attAdd(this)" style="font-size:13px">' +
    '<div class="hint" style="margin-top:6px">' + (lang === 'ar' ? 'الصور بتتصغّر تلقائي · PDF لحد ٤٠٠ كيلوبايت' : 'Images are compressed · PDF up to 400 KB') + '</div>' +
    (ids.length ? '<div style="margin-top:8px">' + ids.map(function (id, k) {
      return '<div class="row between" style="border-top:1px solid #eef2f7;padding:6px 0"><a href="#" onclick="attOpen(\'' + id + '\');return false" style="font-size:13px">📎 ' + esc(id) + '</a>' +
        '<button class="btn d sm" onclick="attRemove(' + k + ')">' + t('del') + '</button></div>';
    }).join('') + '</div>' : '') + '</div>';
}
function paperDiff(d, T) {
  if (d.paperTotal === undefined || d.paperTotal === '' || d.paperTotal === null) return null;
  var pv = n(d.paperTotal);
  if (!pv) return null;
  return n(pv - T.total);
}
function copyLastPurch() {
  if (!draft || draft.type !== 'P' || !draft.party) return;
  var prev = (D.invoices || []).filter(function (i) { return i.type === 'P' && i.party == draft.party && (!draft.id || i.id != draft.id); })
    .sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')); })[0];
  if (!prev || !(prev.items || []).length) return toast(lang === 'ar' ? 'مفيش فاتورة سابقة للمورد ده' : 'No earlier bill for this supplier');
  draft.items = JSON.parse(JSON.stringify(prev.items)).map(function (x) { x.q = x.q || 1; return x; });
  if (!draft.pm && prev.pm) draft.pm = prev.pm;
  if (!draft.cc && prev.cc) draft.cc = prev.cc;
  if (window.Roles) Roles.log(lang === 'ar' ? 'نسخ بنود' : 'Copy lines', prev.no || '');
  invForm();
  toast(lang === 'ar' ? 'اتنسخت بنود ' + (prev.no || '') + ' — راجع الكميات والأسعار' : 'Copied from ' + (prev.no || ''));
}
function saveInv() {
  if (window.Roles && !Roles.guard('write')) return;
  var d = draft;
  var cap = (MYROLE === 'owner') ? 100 : n(MYMAXDISC);
  var over = (d.items || []).some(function (x) { return n(x.disc) > cap; }) || n(d.disc) > cap;
  if (over) return alert(lang === 'ar' ? ('الخصم أكبر من الحد المسموح لك (' + cap + '%)') : ('Discount above your limit (' + cap + '%)'));
  if (!d.edit && d.type !== 'Q' && limitBlockInv()) return;
  if (d.type === 'Q') {
    if (!d.party) return alert(t('needParty'));
    if (!d.items.length || d.items.some(function (x) { return !x.d && !n(x.p); })) return alert(t('needItems'));
    if (!d.no) d.no = 'QUO-' + String(++D.seq.Q).padStart(4, '0');
    if (!d.ts) d.ts = nowISO();
    var oq = JSON.parse(JSON.stringify(d)); delete oq.edit; delete oq.paid; delete oq.pm;
    oq.status = oq.status || 'open';
    var iq = D.quotes.findIndex(function (x) { return x.id == d.id; });
    if (iq >= 0) D.quotes[iq] = oq; else D.quotes.push(oq);
    if (window.Roles) Roles.log(Roles.T('actions').save, oq.no);
    save(); draft = null; quoteList(); return;
  }
  if (!d.party) return alert(t('needParty'));
  if (!d.items.length || d.items.some(function (x) { return !x.d && !n(x.p); })) return alert(t('needItems'));
  if (d.cur && d.cur !== baseCur() && !(n(d.fx) > 0)) return alert(lang === 'ar' ? 'أدخل سعر الصرف للعملة الأجنبية قبل الحفظ' : 'Enter the exchange rate before saving');
  if (!d.no) { d.no = (d.type === 'S' ? 'INV-' : 'BILL-') + String(++D.seq[d.type]).padStart(4, '0'); }
  /* حماية من تكرار رقم الفاتورة (ممكن يحصل لو اتنين سجلوا أوفلاين على نفس الحساب) */
  if ((D.invoices || []).some(function (x) { return String(x.no) === String(d.no) && x.id != d.id; })) {
    var pre = (d.type === 'S' ? 'INV-' : 'BILL-'), guard = 0;
    while ((D.invoices || []).some(function (x) { return String(x.no) === pre + String(D.seq[d.type] + 1).padStart(4, '0'); }) && guard < 500) { D.seq[d.type]++; guard++; }
    D.seq[d.type]++;
    var oldNo = d.no;
    d.no = pre + String(D.seq[d.type]).padStart(4, '0');
    toast(lang === 'ar' ? ('الرقم ' + oldNo + ' مستخدم — اتحوّل لـ ' + d.no) : (oldNo + ' was taken — changed to ' + d.no));
  }
  if (!d.ts) d.ts = nowISO();
  d.paid = n(d.paid);
  if (isCredit(d.pm)) d.paid = 0;
  var T0 = tot(d);
  if (d.paid > T0.total) d.paid = T0.total;
  if (d.paid < 0) d.paid = 0;
  var o = JSON.parse(JSON.stringify(d)); delete o.edit;
  if (D.co && D.co.approvals && MYROLE !== 'owner') { o.st = 'pending'; o.by = MYNAME || MYEMAIL; }
  var i = D.invoices.findIndex(function (x) { return x.id == d.id; });
  var prev = i >= 0 ? D.invoices[i] : null;
  if (i >= 0) D.invoices[i] = o; else D.invoices.push(o);
  if (o.poId) {
    var po = (D.pos || []).filter(function (x) { return x.id === o.poId; })[0];
    if (po && po.status !== 'closed') {
      po.status = 'closed'; po.invId = o.id; po.invNo = o.no;
      if (window.Roles) Roles.log(lang === 'ar' ? 'تحويل أمر شراء' : 'PO converted', po.no + ' → ' + o.no);
    }
  }
  if (window.Roles) {
    if (prev) {
      var before = tot(prev), after = T0;
      var diff = '';
      if (Math.abs(before.total - after.total) > 0.004) diff = ' · ' + (lang === 'ar' ? 'الإجمالي' : 'total') + ': ' + f(before.total) + ' → ' + f(after.total);
      Roles.log(Roles.T('actions').save, o.no + ' — ' + o.date + diff);
    } else Roles.log(Roles.T('actions').save, o.no + ' — ' + o.date);
  }
  save(); draft = null; render();
}
async function delInv() {
  if (!confirm(t('confirmDel'))) return;
  if (draft.type === 'Q') { D.quotes = D.quotes.filter(function (i) { return i.id != draft.id; }); save(); draft = null; quoteList(); return; }
  var gone = D.invoices.filter(function (i) { return i.id == draft.id; })[0];
  D.invoices = D.invoices.filter(function (i) { return i.id != draft.id; });
  D.payments = D.payments.filter(function (p) { return p.invId != draft.id; });
  if (window.Roles && gone) Roles.log(lang === 'ar' ? 'حذف' : 'Delete', (gone.no || '') + ' — ' + f(tot(gone).total));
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
function invDoc(inv, size) {
  size = (size || 'A4').toUpperCase();
  var T = tot(inv), key = inv.type === 'P' ? 'suppliers' : 'clients', p = D[key].find(function (x) { return x.id == inv.party; }) || {};
  var brand = D.co.logo ? '<img src="' + D.co.logo + '" alt="">' : '<div class="coname">' + esc(D.co.name || 'سند') + '</div>';
  var rows = (inv.items || []).map(function (x, i) {
    var a = n(x.q) * n(x.p), vr = lineRate(x);
    return '<tr><td>' + (i + 1) + '</td><td>' + esc(x.d) + (x.u ? ' <small>(' + esc(x.u) + ')</small>' : '') + '</td><td>' + f(x.q) + '</td><td>' + f(x.p) + '</td><td>' + f(vr * 100) + '%</td><td>' + f(a + a * vr) + '</td></tr>';
  }).join('');
  var title = inv.type === 'Q' ? t('quote') : (inv.type === 'S' ? t('taxInv') : t('taxInvP'));
  var pay = paidOf(inv), rem = remOf(inv);
  var meta = [];
  if (D.co.vat) meta.push(t('coVat') + ': ' + esc(D.co.vat));
  if (D.co.cr) meta.push(t('coCr') + ': ' + esc(D.co.cr));
  if (D.co.phone) meta.push(esc(D.co.phone));
  if (D.co.addr) meta.push(esc(D.co.addr));
  return '<div class="doc ' + (size === 'A5' ? 'a5' : 'a4') + '" dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '">' +
    '<div class="dh"><div>' + brand + '<div class="small" style="margin-top:6px">' + meta.join('<br>') + '</div></div>' +
    '<div style="text-align:end"><h2>' + title + '</h2><div class="small">' + t(inv.type === 'Q' ? 'quoteNo' : 'no') + ': <b>' + esc(inv.no) + '</b><br>' +
    t('date') + ': <span dir="ltr">' + esc(inv.date) + '</span><br>' + (inv.ts ? '<span dir="ltr">' + esc(inv.ts.slice(11, 19)) + '</span>' : '') + '</div></div></div>' +
    '<div class="buyer"><b>' + t(inv.type === 'P' ? 'supplier' : (inv.type === 'Q' ? 'customer' : 'buyer')) + ':</b> ' + esc(p.name || '') +
    (p.vat ? ' &nbsp;|&nbsp; ' + t('vatNo') + ': ' + esc(p.vat) : '') + (p.phone ? ' &nbsp;|&nbsp; ' + esc(p.phone) : '') + '</div>' +
    '<table class="items"><thead><tr><th>#</th><th>' + t('desc') + '</th><th>' + t('qty') + '</th><th>' + t('price') + '</th><th>' + t('vatRate') + '</th><th>' + t('total') + '</th></tr></thead><tbody>' + rows + '</tbody></table>' +
    (inv.type === 'Q' ? '<div class="small" style="margin:2px 0 6px"><b>' + t('validUntil') + ':</b> <span dir="ltr">' + esc(inv.valid || '') + '</span>' +
      (inv.status === 'converted' && inv.invNo ? ' &nbsp;|&nbsp; ' + t('convertedTo') + ' <span dir="ltr">' + esc(inv.invNo) + '</span>' : '') + '</div>' : '') +
    '<div class="foot"><table class="tot">' +
    '<tr><td>' + t('subtotal') + '</td><td>' + f(T.sub) + '</td></tr>' +
    '<tr><td>' + t('vat') + '</td><td>' + f(T.vat) + '</td></tr>' +
    '<tr class="grand"><td>' + t('total') + '</td><td>' + f(T.total) + ' ' + esc(curLabel(inv)) + '</td></tr>' +
    (fxOf(inv) !== 1 ? '<tr><td>' + (lang === 'ar' ? 'سعر الصرف' : 'Exchange rate') + '</td><td>' + f(fxOf(inv)) + ' ' + esc(baseCur()) + '</td></tr>' +
      '<tr><td>' + (lang === 'ar' ? 'الإجمالي بالعملة الأساسية' : 'Total in base currency') + '</td><td>' + f(n(T.total * fxOf(inv))) + ' ' + esc(baseCur()) + '</td></tr>' : '') +
    (inv.type === 'Q' ? '' : '<tr><td>' + t('payM') + '</td><td>' + esc(inv.pm || '') + '</td></tr>' +
      '<tr><td>' + t('paid') + '</td><td>' + f(pay) + '</td></tr>' +
      '<tr><td>' + t('remaining') + '</td><td>' + f(rem) + '</td></tr>') + '</table>' +
    (inv.type === 'Q' ? '' : '<div class="qrbox">' + qrSvg(zatcaPayload(inv), 124) + '<div class="small" style="text-align:center;margin-top:4px">' + t('qrNote') + '</div></div>') +
    (inv.type === 'S' ? payQrCo(inv) : '') + '</div>' +
    (inv.note ? '<div class="small" style="margin-top:8px"><b>' + t('notes') + ':</b> ' + esc(inv.note) + '</div>' : '') +
    '<div class="thanks">' + t('thanks') + ' · ' + t('genBy') + '</div></div>';
}
function printInv(id, size) {
  var inv = D.invoices.find(function (i) { return i.id == id; }) || (D.quotes || []).find(function (i) { return i.id == id; }); if (!inv) return;
  size = (size || 'A4').toUpperCase();
  setPrintSize(size);
  $('#printArea').innerHTML = invDoc(inv, size);
  window.print();
}
function setPrintSize(size) {
  var st = document.getElementById('printpage');
  if (!st) { st = document.createElement('style'); st.id = 'printpage'; document.head.appendChild(st); }
  st.textContent = size === 'A5'
    ? '@media print{@page{size:A5 portrait;margin:6mm}}'
    : '@media print{@page{size:A4 portrait;margin:10mm}}';
}
function waInv(id) {
  var inv = D.invoices.find(function (i) { return i.id == id; }) || (D.quotes || []).find(function (i) { return i.id == id; }); if (!inv) return;
  var key = inv.type === 'P' ? 'suppliers' : 'clients', p = D[key].find(function (x) { return x.id == inv.party; }) || {};
  var T = tot(inv), rem = inv.type === 'Q' ? 0 : remOf(inv);
  if (inv.type === 'Q') {
    var qm = (lang === 'ar' ? 'عرض سعر رقم ' + inv.no + '\nالتاريخ: ' + inv.date + (inv.valid ? '\nصالح حتى: ' + inv.valid : '') + '\nالإجمالي: ' + f(T.total) + ' ' + cur() + '\n' + (D.co.name || '')
      : 'Quotation ' + inv.no + '\nDate: ' + inv.date + (inv.valid ? '\nValid until: ' + inv.valid : '') + '\nTotal: ' + f(T.total) + ' ' + cur() + '\n' + (D.co.name || ''));
    window.open('https://wa.me/' + String(p.phone || '').replace(/[^0-9]/g, '') + '?text=' + encodeURIComponent(qm), '_blank'); return;
  }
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
async function delPay(id) { if (!confirm(t('confirmDel'))) return; D.payments = D.payments.filter(function (p) { return p.id != id; }); save(); payView(); }

/* ---------- products & inventory ---------- */
function stockView() {
  if (ui.tr) { transferForm(); return; }
  var sm = stockMap(), calc = stockCalc(), byWh = calc.byWh, low = 0, val = 0, sale = 0;
  Object.keys(sm).forEach(function (k) { val += sm[k].val; sale += sm[k].qty * n((D.products.find(function (p) { return p.id == k; }) || {}).sell); });
  var q = (ui.q || '').toLowerCase();
  var L = D.products.filter(function (p) { return !q || (p.name + ' ' + (p.code || '')).toLowerCase().indexOf(q) >= 0; });
  var rows = L.map(function (p) {
    var s = ui.wh ? (byWh[p.id + '|' + ui.wh] || { qty: 0, val: 0, avg: 0 }) : sm[p.id], isLow = n(p.reorder) > 0 && s.qty <= n(p.reorder);
    if (isLow) low++;
    return '<div class="li prow" onclick="prodView(\'' + p.id + '\')">' +
      '<div class="t"><b>' + esc(p.name) + '</b>' + (p.code ? '<small>(' + esc(p.code) + ')</small>' : '') + '</div>' +
      '<div class="cell cq"><small>' + t('onHand') + '</small><b>' + f(s.qty) + ' ' + esc(p.unit || '') + '</b></div>' +
      '<div class="cell cc"><small>' + t('avgCost') + '</small><b>' + f(s.avg) + '</b></div>' +
      '<div class="cell cv"><small>' + t('valCost') + '</small><b>' + f(s.val) + '</b>' + (isLow ? '<span class="pill no">' + t('lowStockShort') + '</span>' : '<span class="pill ok">' + f(n(p.sell)) + '</span>') + '</div></div>';
  }).join('');
  $('#app').innerHTML = head(t('stockT'), '<button class="btn sm" onclick="prodForm()">' + t('newProd') + '</button>') +
    stockAnalytics() +
    '<div class="grid3"><div class="card stat"><span>' + t('products') + '</span><b>' + D.products.length + '</b></div>' +
    '<div class="card stat"><span>' + t('valCost') + '</span><b>' + f(val) + '</b></div>' +
    '<div class="card stat"><span>' + t('valSale') + '</span><b>' + f(sale) + '</b></div>' +
    '<div class="card stat"><span>' + t('expProfit') + '</span><b class="pos">' + f(sale - val) + '</b></div></div>' +
    '<div class="card"><input placeholder="' + t('search') + '" value="' + esc(ui.q || '') + '" oninput="ui.q=this.value;stockView()">' +
    (D.warehouses.length > 1 ? '<div class="row" style="gap:6px;margin-bottom:8px">' +
      '<button class="chip ' + (!ui.wh ? 'on' : '') + '" onclick="ui.wh=null;stockView()">' + t('allWh') + '</button>' +
      D.warehouses.map(function (w) { return '<button class="chip ' + (ui.wh === w.id ? 'on' : '') + '" onclick="ui.wh=\'' + w.id + '\';stockView()">' + esc(lang === 'ar' ? w.name : (w.nameEn || w.name)) + '</button>'; }).join('') +
      '<button class="btn s sm" onclick="ui.tr=1;stockView()">' + t('transfer') + '</button></div>' : '') +
    '<div class="row"><button class="btn s sm" onclick="exportProds()">' + t('exportCsv') + '</button>' +
    '<label class="btn s sm" style="margin:0">' + t('importCsv') + '<input type="file" accept=".csv,text/csv" style="display:none" onchange="importProds(this.files[0])"></label>' +
    '<button class="btn s sm" onclick="printCount()">' + t('printCount') + '</button></div></div>' +
    '<div class="card">' + (rows || '<div class="empty">' + t('noProds') + '</div>') + '</div>';
}
function transferForm() {
  var w = D.warehouses || [];
  if (w.length < 2) { ui.tr = null; return; }
  var t0 = ui.trd || (ui.trd = { from: w[0].id, to: w[1].id, date: today(), note: '', items: [{ pid: '', q: 1 }] });
  var calc = stockCalc();
  var opts = function (sel) {
    return '<option value="">' + t('pickProd') + '</option>' + D.products.filter(function (p) { return !p.svc; }).map(function (p) {
      return '<option value="' + p.id + '"' + (p.id === sel ? ' selected' : '') + '>' + esc(p.code ? p.code + ' — ' : '') + esc(p.name) + '</option>';
    }).join('');
  };
  var wsel = function (id, onch) {
    return '<select onchange="' + onch + '">' + w.map(function (x) { return '<option value="' + x.id + '"' + (x.id === id ? ' selected' : '') + '>' + esc(lang === 'ar' ? x.name : (x.nameEn || x.name)) + '</option>'; }).join('') + '</select>';
  };
  $('#app').innerHTML = '<div class="row between"><h2>' + t('transfer') + '</h2><button class="btn s sm" onclick="ui.tr=null;ui.trd=null;stockView()">' + t('back') + '</button></div>' +
    '<div class="card"><div class="grid"><div><label>' + t('trFrom') + '</label>' + wsel(t0.from, "ui.trd.from=this.value;stockView()") + '</div>' +
    '<div><label>' + t('trTo') + '</label>' + wsel(t0.to, "ui.trd.to=this.value;stockView()") + '</div></div>' +
    '<label>' + t('date') + '</label><input type="date" value="' + t0.date + '" onchange="ui.trd.date=this.value">' +
    t0.items.map(function (it, k) {
      var avail = it.pid ? ((calc.byWh[it.pid + '|' + t0.from] || {}).qty || 0) : 0;
      return '<div style="border-top:1px solid #eef2f6;padding-top:8px;margin-top:6px">' +
        '<label>' + t('item') + '</label><select onchange="ui.trd.items[' + k + '].pid=this.value;stockView()">' + opts(it.pid) + '</select>' +
        '<div class="grid"><div><label>' + t('qty') + '</label><input inputmode="decimal" value="' + it.q + '" onchange="ui.trd.items[' + k + '].q=this.value;stockView()"></div>' +
        '<div><label>' + t('whQty') + '</label><input value="' + f(avail) + '" disabled></div></div>' +
        (t0.items.length > 1 ? '<button class="btn d" onclick="ui.trd.items.splice(' + k + ',1);stockView()">' + t('del') + '</button>' : '') + '</div>';
    }).join('') +
    '<div style="margin-top:8px"><button class="btn s sm" onclick="ui.trd.items.push({pid:\'\',q:1});stockView()">' + t('addLine') + '</button></div>' +
    '<label>' + t('notes') + '</label><input value="' + esc(t0.note) + '" onchange="ui.trd.note=this.value">' +
    '<div class="row" style="margin-top:10px"><button class="btn" onclick="saveTransfer()">' + t('save') + '</button></div></div>';
}
function saveTransfer() {
  if (window.Roles && !Roles.guard('write')) return;
  var t0 = ui.trd; if (!t0) return;
  if (t0.from === t0.to) { toast(t('trFrom') + ' = ' + t('trTo')); return; }
  var items = (t0.items || []).filter(function (x) { return x.pid && n(x.q) > 0; });
  if (!items.length) { toast(t('needItems')); return; }
  var calc = stockCalc();
  for (var i = 0; i < items.length; i++) {
    var avail = (calc.byWh[items[i].pid + '|' + t0.from] || { qty: 0 }).qty;
    if (n(items[i].q) > n(avail)) { toast(t('whQty') + ': ' + f(avail)); return; }
  }
  D.transfers.push({ id: uid('tr'), date: t0.date || today(), ts: nowISO(), from: t0.from, to: t0.to, note: t0.note || '',
    items: items.map(function (x) { return { pid: x.pid, q: n(x.q) }; }) });
  if (window.Roles) Roles.log(Roles.T('actions').transfer, whName(t0.from) + ' → ' + whName(t0.to));
  ui.tr = null; ui.trd = null; save(); toast(t('trSaved')); stockView();
}
function prodForm(id) {
  var p = id ? D.products.find(function (x) { return x.id == id; }) : null;
  var v = p || { code: '', name: '', unit: t('unitP'), buy: 0, sell: 0, open: 0, openCost: 0, reorder: 0, vatr: vatR() };
  $('#app').innerHTML = '<div class="row between"><h2>' + (p ? t('edit') : t('newProd')) + '</h2><button class="btn s sm" onclick="go(\'stock\')">' + t('back') + '</button></div>' +
    '<div class="card"><div class="grid"><div><label>' + t('code') + '</label><input id="pc" value="' + esc(v.code) + '"></div>' +
    '<div><label>' + t('name') + '</label><input id="pn" value="' + esc(v.name) + '"></div></div>' +
    '<label>' + t('barcode') + '</label><div class="row"><input id="pbc" dir="ltr" inputmode="numeric" value="' + esc(v.barcode || '') + '" style="flex:1;margin:0">' +
    '<button class="btn s sm" type="button" onclick="scanBarcode(function(c){var e=document.getElementById(\'pbc\');if(e)e.value=c;})">' + t('scan') + '</button></div>' +
    '<div class="grid"><div><label>' + t('unit') + '</label><input id="pu" value="' + esc(v.unit || '') + '"></div>' +
    '<div><label>' + t('reorder') + '</label><input id="pr" type="number" step="any" inputmode="decimal" value="' + n(v.reorder) + '"></div></div>' +
    '<div class="grid"><div><label>' + t('buy') + '</label><input id="pb" type="number" step="any" inputmode="decimal" value="' + n(v.buy) + '"></div>' +
    '<div><label>' + t('sell') + '</label><input id="ps" type="number" step="any" inputmode="decimal" value="' + n(v.sell) + '"></div></div>' +
    '<div class="grid"><div><label>' + t('opening') + '</label><input id="po" type="number" step="any" inputmode="decimal" value="' + n(v.open) + '"></div>' +
    '<div><label>' + t('openingCost') + '</label><input id="poc" type="number" step="any" inputmode="decimal" value="' + n(v.openCost) + '"></div></div>' +
    '<h3>' + t('unitsT') + '</h3><div class="hint">' + t('baseUnit') + ': ' + esc(v.unit || '') + '</div>' +
    (ui.punits || (ui.punits = JSON.parse(JSON.stringify(v.units || [])))).map(function (u, k) {
      return '<div class="grid" style="align-items:end"><div><label>' + t('unitName') + '</label><input value="' + esc(u.n) + '" onchange="ui.punits[' + k + '].n=this.value"></div>' +
        '<div><label>' + t('unitFactor') + '</label><input inputmode="decimal" value="' + n(u.f) + '" onchange="ui.punits[' + k + '].f=this.value"></div></div>' +
        '<div class="grid" style="align-items:end"><div><label>' + t('unitPrice') + '</label><input inputmode="decimal" value="' + n(u.p) + '" onchange="ui.punits[' + k + '].p=this.value"></div>' +
        '<div><button class="btn d" type="button" onclick="ui.punits.splice(' + k + ',1);prodForm(' + (p ? '\'' + p.id + '\'' : 'null') + ')">' + t('del') + '</button></div></div>';
    }).join('') +
    '<div class="row" style="margin:6px 0 10px"><button class="btn s sm" type="button" onclick="ui.punits.push({n:\'\',f:1,p:0});prodForm(' + (p ? '\'' + p.id + '\'' : 'null') + ')">' + t('addUnit') + '</button></div>' +
    '<label><input type="checkbox" id="psvc"' + (v.svc ? ' checked' : '') + '> ' + t('svcItem') + '</label>' +
    '<label>' + t('tax') + '</label><select id="pv"><option value="' + vatR() + '"' + (n(v.vatr) === vatR() ? ' selected' : '') + '>' + f(vatR() * 100) + '%</option><option value="0.14"' + (n(v.vatr) === 0.14 ? ' selected' : '') + '>14%</option><option value="0"' + (n(v.vatr) === 0 ? ' selected' : '') + '>' + t('exempt') + '</option></select>' +
    '<div class="row" style="margin-top:8px"><button class="btn" onclick="saveProd(' + (p ? '\'' + p.id + '\'' : 'null') + ')">' + t('addProd') + '</button>' +
    (p ? '<button class="btn d" onclick="delProd(\'' + p.id + '\')">' + t('del') + '</button>' : '') + '</div></div>';
}
function saveProd(id) {
  if (window.Roles && !Roles.guard('write')) return;
  var code = ($('#pc').value || '').trim(), name = ($('#pn').value || '').trim();
  if (!name) return alert(t('needName'));
  if (code && D.products.some(function (p) { return p.code === code && p.id != id; })) return alert(t('dupCode'));
  var bc = ($('#pbc') ? ($('#pbc').value || '').trim() : '');
  if (bc && D.products.some(function (p) { return (p.barcode || '') === bc && p.id != id; })) return alert(t('barcode') + ' ' + bc + ' — ' + t('dupCode'));
  var un = (ui.punits || []).filter(function (u) { return (u.n || '').trim() && n(u.f) > 0; })
    .map(function (u) { return { n: String(u.n).trim(), f: n(u.f), p: n(u.p) }; });
  ui.punits = null;
  var o = { id: id || uid(), code: code, name: name, barcode: bc, units: un, unit: $('#pu').value, buy: n($('#pb').value), sell: n($('#ps').value), open: n($('#po').value), openCost: n($('#poc').value), reorder: n($('#pr').value), vatr: n($('#pv').value), svc: $('#psvc').checked, openDate: today() };
  if (id) { var i = D.products.findIndex(function (p) { return p.id == id; }); var old = D.products[i]; o.openDate = old.openDate || today(); D.products[i] = o; }
  else D.products.push(o);
  save(); go('stock');
}
async function delProd(id) {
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
    D.invoices.forEach(function (i) { if (i.type === type && i.party == x.id) bal += n(remOf(i) * fxOf(i)); });
    (D.returns || []).forEach(function (r) {
      var rt = type === 'S' ? 'SR' : 'PR';
      if (r.type === rt && r.party == x.id) bal -= retTot(r).total;
    });
    return '<div class="li crow"><div class="t"><b>' + esc(x.name) + '</b><small>' + esc(x.phone || '') + (x.vat ? ' · ' + t('vatNo') + ' ' + esc(x.vat) : '') + '</small></div>' +
      '<div class="cbal"><small>' + t('balance') + '</small><b>' + f(bal) + '</b></div>' +
      '<div class="row"><button class="btn s sm" onclick="statement(\'' + kind + '\',\'' + x.id + '\')">' + t('statement') + '</button>' +
      '<button class="btn d" onclick="delParty(\'' + kind + '\',\'' + x.id + '\')">' + t('del') + '</button></div></div>';
  }).join('');
  $('#app').innerHTML = head(t(kind === 'clients' ? 'cl' : 'su')) +
    partyAnalytics(kind) +
    '<div class="card"><div class="grid"><div><label>' + t('name') + '</label><input id="pn_' + kind + '" aria-label="' + t('name') + '"></div>' +
    '<div><label>' + t('phone') + '</label><input id="pp_' + kind + '" inputmode="tel" aria-label="' + t('phone') + '"></div></div>' +
    '<label>' + t('vatNo') + '</label><input id="pv_' + kind + '" inputmode="numeric" aria-label="' + t('vatNo') + '">' +
    '<button class="btn" onclick="addParty(\'' + kind + '\')">' + t('addExp') + '</button></div>' +
    '<div class="card">' + (rows || '<div class="empty">' + t('noData') + '</div>') + '</div>';
}
function addParty(kind) {
  var name = ($('#pn_' + kind).value || '').trim();
  if (!name) return alert(t('needName'));
  D[kind].push({ id: uid(), name: name, phone: $('#pp_' + kind).value || '', vat: $('#pv_' + kind).value || '' });
  save(); party(kind);
}
async function delParty(kind, id) {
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
    out.push({ inv: i, rem: n(r * fxOf(i)), days: days, bucket: ageBucket(days) });
  });
  return out.sort(function (a, b) { return b.days - a.days; });
}
function fxCard(type, id) {
  var m = {};
  (D.invoices || []).forEach(function (i) {
    if (i.type !== type || i.party != id) return;
    var r = remOf(i); if (!(r > 0.004)) return;
    var c = curLabel(i);
    if (!m[c]) m[c] = { f: 0, b: 0 };
    m[c].f = n(m[c].f + r); m[c].b = n(m[c].b + r * fxOf(i));
  });
  var keys = Object.keys(m);
  if (!keys.length || (keys.length === 1 && keys[0] === baseCur())) return '';
  var tb = 0;
  var rows = keys.map(function (c) { tb = n(tb + m[c].b); return '<tr><td>' + esc(c) + '</td><td class="amt">' + f(m[c].f) + '</td><td class="amt">' + f(m[c].b) + '</td></tr>'; }).join('');
  return '<div class="card"><h3>' + (lang === 'ar' ? 'الأرصدة حسب العملة' : 'Balances by currency') + '</h3><div class="tw"><table><tr><th>' + (lang === 'ar' ? 'العملة' : 'Currency') + '</th><th>' + (lang === 'ar' ? 'المفتوح' : 'Open') + '</th><th>' + (lang === 'ar' ? 'بالعملة الأساسية' : 'In base') + '</th></tr>' +
    rows + '<tr><td><b>' + (lang === 'ar' ? 'الإجمالي' : 'Total') + '</b></td><td></td><td class="amt"><b>' + f(tb) + ' ' + esc(baseCur()) + '</b></td></tr></table></div>' +
    '<div class="hint">' + (lang === 'ar' ? 'الأرصدة الأجنبية محوّلة بسعر يوم كل فاتورة — لفروق نهاية الفترة استخدم شاشة فروق العملة في المحاسبة.' : 'Foreign balances converted at each invoice rate; use the FX revaluation screen for period-end differences.') + '</div></div>';
}
function statement(kind, id) {
  var p = D[kind].find(function (x) { return x.id == id; }); if (!p) return party(kind);
  var type = kind === 'clients' ? 'S' : 'P', key = kind;
  var rows = [], bal = 0;
  D.invoices.forEach(function (i) {
    if (i.type !== type || i.party != id) return;
    var T = tot(i), X = fxOf(i);
    rows.push({ date: i.date, ts: i.ts || '', doc: i.no, desc: t('invoice') + (X !== 1 ? ' (' + f(T.total) + ' ' + esc(curLabel(i)) + ')' : ''), debit: n(T.total * X), credit: 0 });
    var p0 = n(n(i.paid || 0) * X);
    if (p0) rows.push({ date: i.date, ts: (i.ts || '') + 'z', doc: i.no, desc: t('paid'), debit: 0, credit: p0 });
  });
  D.payments.forEach(function (pm) {
    var i = D.invoices.find(function (x) { return x.id == pm.invId; });
    if (!i || i.type !== type || i.party != id) return;
    rows.push({ date: pm.date, ts: pm.ts || '', doc: i.no, desc: t('paid') + ' (' + (pm.method || '') + ')', debit: 0, credit: n(n(pm.amt) * fxOf(i)) });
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
    fxCard(type, id) +
    '<div class="card"><div class="tw"><table><tr><th>' + t('date') + '</th><th>' + t('ref') + '</th><th>' + t('desc') + '</th><th>' + t('debit') + '</th><th>' + t('credit') + '</th><th>' + t('balance') + '</th></tr>' + (trs || '<tr><td colspan="6" class="empty">' + t('noData') + '</td></tr>') + '</table></div></div>';
}
function statementDoc(kind, id) {
  var p = D[kind].find(function (x) { return x.id == id; }), type = kind === 'clients' ? 'S' : 'P';
  var rows = [], bal = 0;
  D.invoices.forEach(function (i) {
    if (i.type !== type || i.party != id) return;
    rows.push({ date: i.date, ts: i.ts || '', doc: i.no, desc: t('invoice') + (fxOf(i) !== 1 ? ' (' + f(tot(i).total) + ' ' + curLabel(i) + ')' : ''), debit: n(tot(i).total * fxOf(i)), credit: 0 });
    if (n(i.paid || 0)) rows.push({ date: i.date, ts: (i.ts || '') + 'z', doc: i.no, desc: t('paid'), debit: 0, credit: n(n(i.paid) * fxOf(i)) });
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
  var cats = catsList();
  $('#app').innerHTML = head(t('expL')) +
    expAnalytics() +
    '<div class="card"><div class="grid"><div><label>' + t('date') + '</label><input type="date" id="ed" value="' + today() + '"></div>' +
    '<div><label>' + t('expCat') + '</label><select id="ec">' + cats.map(function (c) { return '<option>' + c + '</option>'; }).join('') + '</select></div></div>' +
    (D.branches.length > 1 ? '<label>' + t('branch') + '</label><select id="ebr">' + D.branches.map(function (b) { return '<option value="' + b.id + '"' + (b.id === D.co.branch ? ' selected' : '') + '>' + esc(lang === 'ar' ? b.name : (b.nameEn || b.name)) + '</option>'; }).join('') + '</select>' : '') +
    '<label>' + t('expDesc') + '</label><input id="ex">' +
    ((D.costCenters || []).length ? '<label>' + t('cc') + '</label><select id="ecc">' + ccOptions('') + '</select>' : '') +
    '<label>' + t('expKind') + '</label><select id="ek"><option value="">' + t('kindNormal') + '</option><option value="prepaid">' + t('kindPrepaid') + '</option><option value="accrued">' + t('kindAccrued') + '</option></select>' +
    '<label>' + t('expAmt') + '</label><input id="ea" type="number" step="any" inputmode="decimal">' +
    '<label><input type="checkbox" id="ev" checked> ' + t('vatRate') + ' ' + f(vatR() * 100) + '%</label>' +
    '<button class="btn" onclick="addExp()">' + t('addExp') + '</button>' +
    '<div style="margin-top:8px"><label>' + (lang === 'ar' ? 'مرفقات (صورة أو PDF)' : 'Attachments') + '</label>' +
      '<input type="file" accept="image/*,application/pdf" onchange="expAttAdd(this)" style="font-size:13px">' +
      '<div class="hint">' + (lang === 'ar' ? 'الصور بتتصغّر تلقائي · PDF لحد ٤٠٠ كيلوبايت' : 'Images are compressed · PDF up to 400 KB') + '</div>' +
      '<div id="expattlist" style="margin-top:6px">' + expAttList() + '</div></div></div>' +
    '<div class="card">' + (L.map(function (e) {
      var g = n(e.amt) * (e.vat ? 1 + vatR() : 1);
      return '<div class="li"><div class="t"><b>' + esc(e.cat) + '</b> <small>' + esc(e.desc || '') + '</small><small>' + esc(e.date) + ((e.files || []).length ? ' · 📎 ' + e.files.length : '') + (e.vat ? ' · +' + t('vatRate') + ' ' + f(n(e.amt) * vatR()) : '') + (e.kind === 'prepaid' ? ' · ' + t('kindPrepaid') : (e.kind === 'accrued' ? ' · ' + t('kindAccrued') : '')) + (D.branches.length > 1 && e.branch ? ' · ' + esc(brName(e.branch)) : '') + '</small></div>' +
        '<div class="row"><span class="amt">' + f(g) + '</span><button class="btn d" onclick="delExp(\'' + e.id + '\')">×</button></div></div>';
    }).join('') || '<div class="empty">' + t('noData') + '</div>') + '</div>';
}
var expFiles = [];
function expAttList() {
  if (!expFiles.length) return '';
  return expFiles.map(function (id, k) {
    return '<div class="row between" style="border-top:1px solid #eef2f7;padding:4px 0"><a href="#" onclick="attOpen(\'' + id + '\');return false" style="font-size:13px">📎 ' + esc(id) + '</a>' +
      '<button class="btn d sm" onclick="expFiles.splice(' + k + ',1);var b=document.getElementById(\'expattlist\');if(b)b.innerHTML=expAttList()">' + t('del') + '</button></div>';
  }).join('');
}
async function expAttAdd(inp) {
  var f = inp && inp.files && inp.files[0];
  if (!f) return;
  try {
    var id = await attUpload(f, 'E:new');
    expFiles.push(id);
    inp.value = '';
    var b = document.getElementById('expattlist'); if (b) b.innerHTML = expAttList();
  } catch (e) { alert(String(e.message || e)); inp.value = ''; }
}
function addExp() {
  if (window.Roles && !Roles.guard('write')) return;
  var a = n($('#ea').value); if (!a) return alert(t('needItems'));
  var exNew = { id: uid(), date: $('#ed').value, cat: $('#ec').value, desc: $('#ex').value, amt: a, vat: $('#ev').checked, kind: ($('#ek') ? $('#ek').value : ''), branch: ($('#ebr') ? $('#ebr').value : (D.co.branch || '')), cc: ($('#ecc') ? $('#ecc').value : ''), files: expFiles.slice() };
  if (D.co && D.co.approvals && MYROLE !== 'owner') { exNew.st = 'pending'; exNew.by = MYNAME || MYEMAIL; }
  D.expenses.push(exNew);
  expFiles = [];
  if (window.Roles) Roles.log(Roles.T('actions').save, $('#ec').value + ' ' + a);
  save(); expView();
}
async function delExp(id) { if (window.Roles && !Roles.guard('del')) return; if (!confirm(t('confirmDel'))) return; D.expenses = D.expenses.filter(function (e) { return e.id != id; }); save(); expView(); }

/* ---------- reports ---------- */
function bDateMs(d) {
  var t = Date.parse(String(d || '').replace(/[\/]/g, '-'));
  return isFinite(t) ? t : null;
}
function bDays(a, b) {
  var x = bDateMs(a), y = bDateMs(b);
  if (x === null || y === null) return 999;
  return Math.abs(Math.round((x - y) / 86400000));
}
var LASTWHY = '';
function bestMatch(r) {
  var amount = Math.abs(n(r.amt)), best = null, bestScore = 0, bestWhy = '', bestExact = false;
  LASTWHY = '';
  var desc = String(r.desc || '');
  function consider(id, total, date, party, bonus, no) {
    var diff = Math.abs(n(total) - amount);
    var tol = Math.max(2, amount * 0.01);              /* احتمال عمولة بنك أو تقريب */
    if (diff > 0.02 && diff > tol) return;
    var sc = (diff <= 0.02 ? 3 : 1) + (bonus || 0), why = [];
    if (diff <= 0.02) why.push(lang === 'ar' ? 'المبلغ مطابق' : 'amount matches');
    else why.push(lang === 'ar' ? 'فرق ' + f(diff) + ' (عمولة؟)' : 'differs by ' + f(diff));
    var dd = bDays(r.date, date);
    if (dd <= 3) { sc += 3; why.push(lang === 'ar' ? 'نفس اليوم تقريبًا' : 'within days'); }
    else if (dd <= 7) { sc += 2; why.push(lang === 'ar' ? 'خلال أسبوع' : 'within a week'); }
    else if (dd <= 15) sc += 1;
    var pn = String(party || '').trim();
    if (pn && pn.length > 1 && desc.indexOf(pn) >= 0) { sc += 3; why.push(lang === 'ar' ? 'اسم الطرف في الوصف' : 'party in description'); }
    if (no && String(no).length > 2 && desc.indexOf(String(no)) >= 0) { sc += 6; why.push(lang === 'ar' ? 'رقم الفاتورة في الوصف' : 'invoice no. in description'); }
    if (sc > bestScore) { bestScore = sc; best = id; bestExact = diff <= 0.02; bestWhy = why.join(' · '); }
  }
  (D.invoices || []).forEach(function (i) {
    consider('inv:' + i.id, tot(i).total, i.date, partyName(i.type === 'P' ? 'suppliers' : 'clients', i.party), 0, i.no);
  });
  (D.payments || []).forEach(function (p) {
    var inv = (D.invoices || []).filter(function (x) { return x.id === p.invId; })[0];
    consider('pay:' + p.id, n(p.amt), p.date, inv ? partyName('clients', inv.party) : '', 1, inv ? inv.no : '');
  });
  LASTWHY = bestWhy;
  return (bestScore >= 3 && bestExact) ? best : null;   /* المطابقة التلقائية للمبلغ المطابق بس — فرق العمولة يظهر كاقتراح يدوي */
}
function bankAuto() {
  var n2 = 0;
  (D.bank || []).forEach(function (r) { if (!r.m) { var m = bestMatch(r); if (m) { r.m = m; r.auto = 1; r.why = LASTWHY; n2++; } } });
  save();
  if (window.Roles) Roles.log(lang === 'ar' ? 'مطابقة تلقائية' : 'Auto match', String(n2));
  bankView();
  toast(lang === 'ar' ? ('اتطابقت ' + n2 + ' حركة تلقائي') : (n2 + ' auto matched'));
}
function bankView() {
  if (!Array.isArray(D.bank)) D.bank = [];
  var rows = D.bank.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  var matched = rows.filter(function (r) { return r.m; }).length;
  var unmatched = rows.length - matched;
  var sum = function (f) { return n(rows.filter(f).reduce(function (a, r) { return a + n(r.amt); }, 0)); };
  var cands = function (r) {
    var opts = ['<option value="">— ' + (lang === 'ar' ? 'غير مطابق' : 'unmatched') + ' —</option>'];
    var amt0 = Math.abs(n(r.amt)), tol0 = Math.max(5, amt0 * 0.015);
    (D.invoices || []).forEach(function (i) {
      var df0 = n(tot(i).total) - amt0;
      if (Math.abs(df0) <= tol0) opts.push('<option value="inv:' + i.id + '"' + (r.m === 'inv:' + i.id ? ' selected' : '') + '>' + (lang === 'ar' ? 'فاتورة ' : 'Invoice ') + esc(i.no || '') + ' — ' + f(tot(i).total) + (Math.abs(df0) > 0.02 ? (lang === 'ar' ? ' (فرق ' : ' (diff ') + f(Math.abs(df0)) + ')' : '') + '</option>');
    });
    (D.payments || []).forEach(function (p) {
      if (Math.abs(n(p.amt) - Math.abs(n(r.amt))) < 0.02) opts.push('<option value="pay:' + p.id + '"' + (r.m === 'pay:' + p.id ? ' selected' : '') + '>' + (lang === 'ar' ? 'تحصيل ' : 'Payment ') + f(n(p.amt)) + ' — ' + esc(p.date || '') + '</option>');
    });
    return opts.join('');
  };
  $('#app').innerHTML = head(lang === 'ar' ? 'المطابقة البنكية' : 'Bank reconciliation') +
    '<div class="card"><div class="hint">' + (lang === 'ar'
      ? 'استورد كشف الحساب (CSV: تاريخ، وصف، مبلغ). البرنامج بيقترح الفاتورة أو التحصيل اللي بنفس المبلغ، وانت تأكد.'
      : 'Import a statement (CSV: date, description, amount). Matching invoices/payments are suggested by amount.') + '</div>' +
      '<input type="file" accept=".csv,text/csv" onchange="bankImport(this)" style="margin-top:8px;font-size:13px">' +
      '<div class="row" style="margin-top:8px"><button class="btn s sm" onclick="bankAuto()">' + (lang === 'ar' ? 'مطابقة تلقائية للمتبقي' : 'Auto-match the rest') + '</button></div>' +
      (rows.length ? '<div class="row between" style="margin-top:10px"><span class="pill ok">' + (lang === 'ar' ? 'مطابق ' : 'Matched ') + matched + '</span>' +
        '<span class="pill no">' + (lang === 'ar' ? 'غير مطابق ' : 'Unmatched ') + unmatched + '</span>' +
        '<span class="hint">' + (lang === 'ar' ? 'إجمالي الكشف ' : 'Statement total ') + f(sum(function (r) { return Math.abs(n(r.amt)); })) + '</span></div>' : '') +
    '</div>' +
    (rows.length ? '<div class="card" style="padding:0"><div class="mlist">' + rows.map(function (r) {
      return '<div class="mrow" style="display:block"><div class="row between"><b style="font-size:13px">' + esc(r.desc || '') + '</b>' +
        '<span class="amt" style="color:' + (n(r.amt) < 0 ? '#b00020' : '#0b7a4b') + '">' + f(n(r.amt)) + '</span></div>' +
        '<div class="hint" style="margin:2px 0 4px">' + esc(r.date || '') + (r.auto ? ' · <span class="pill ok">' + (lang === 'ar' ? 'مقترح تلقائي' : 'auto') + '</span>' + (r.why ? ' <span class="hint">(' + esc(r.why) + ')</span>' : '') : '') + '</div>' +
        '<select onchange="bankMatch(\'' + r.id + '\',this.value)" style="font-size:13px">' + cands(r) + '</select></div>';
    }).join('') + '</div></div>'
      : '<div class="card"><div class="empty">' + (lang === 'ar' ? 'مفيش كشف مستورد بعد' : 'No statement imported yet') + '</div></div>');
}
function bankMatch(id, val) {
  if (!Array.isArray(D.bank)) return;
  var r = D.bank.filter(function (x) { return x.id === id; })[0];
  if (!r) return;
  r.m = val || null;
  r.auto = 0;
  save();
  if (window.Roles) Roles.log(lang === 'ar' ? 'مطابقة' : 'Reconcile', (r.desc || '') + ' — ' + f(n(r.amt)));
  bankView();
}
function bankImport(inp) {
  var f = inp && inp.files && inp.files[0];
  if (!f) return;
  var rd = new FileReader();
  rd.onload = function () {
    var text = String(rd.result || '');
    var lines = text.split(/\r?\n/).filter(function (l) { return l.trim(); });
    if (!lines.length) return alert(lang === 'ar' ? 'الملف فاضي' : 'Empty file');
    var added = 0;
    lines.forEach(function (l, idx) {
      var parts = l.split(/[,;\t]/).map(function (x) { return x.trim().replace(/^"|"$/g, ''); });
      if (parts.length < 3) return;
      var date = parts[0], desc = parts[1], amt = parts[2];
      if (idx === 0 && !/\d/.test(date.replace(/[^0-9]/g, ''))) return; /* header */
      var a = parseFloat(String(amt).replace(/[^0-9.\-]/g, ''));
      if (!isFinite(a)) return;
      D.bank = D.bank || [];
      var rec = { id: uid(), date: date, desc: desc, amt: a, m: null };
      var guess = bestMatch(rec);
      if (guess) { rec.m = guess; rec.auto = 1; }
      D.bank.push(rec);
      added++;
    });
    save();
    alert(lang === 'ar' ? ('اتضاف ' + added + ' حركة من الكشف') : (added + ' rows imported'));
    bankView();
  };
  rd.readAsText(f);
}
/* ---------- أوامر الشراء (PO) ---------- */
var PO = null;
function poTot(o) {
  var sub = 0, vat = 0;
  ((o && o.items) || []).forEach(function (x) { var a = n(x.q) * n(x.p); sub += a; vat += a * n(x.vat == null ? vatR() : x.vat); });
  return { sub: n(sub), vat: n(vat), total: n(sub + vat) };
}
function poList() {
  var L = (D.pos || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  var ar = lang === 'ar';
  $('#app').innerHTML = head(ar ? 'أوامر الشراء' : 'Purchase orders') +
    '<div class="card"><div class="row between"><div class="hint">' + (ar
      ? 'أمر الشراء مايلمسش المخزون. المخزون بيتحرك لما تحوّله لفاتورة شراء.'
      : 'A purchase order does not move stock. Stock moves when you convert it to a purchase invoice.') + '</div>' +
      '<button class="btn sm" onclick="poNew()">+ ' + (ar ? 'أمر شراء' : 'New PO') + '</button></div></div>' +
    (L.length ? '<div class="card" style="padding:0"><div class="mlist">' + L.map(function (o) {
      var st = o.status === 'closed' ? (ar ? 'مقفول' : 'closed') : (ar ? 'مفتوح' : 'open');
      return '<div class="mrow" style="display:block"><div class="row between"><b style="font-size:13.5px">' + esc(o.no || '') + '</b>' +
        '<span class="amt">' + f(poTot(o).total) + '</span></div>' +
        '<div class="hint">' + esc(o.date || '') + ' · ' + esc(partyName('suppliers', o.supplier)) + ' · ' + esc(st) + (o.expected ? ' · ' + (ar ? 'متوقع ' : 'expected ') + esc(o.expected) : '') + '</div>' +
        '<div class="row" style="margin-top:6px"><button class="btn s sm" onclick="poEdit(\'' + o.id + '\')">' + (ar ? 'تعديل' : 'Edit') + '</button>' +
        '<button class="btn s sm" onclick="printPO(\'' + o.id + '\',\'A4\')">A4</button>' +
        '<button class="btn s sm" onclick="printPO(\'' + o.id + '\',\'A5\')">A5</button>' +
        (o.status !== 'closed' ? '<button class="btn sm" onclick="poConvert(\'' + o.id + '\')">' + (ar ? 'تحويل لفاتورة شراء' : 'To purchase invoice') + '</button>' : '') +
        '<button class="btn d sm" onclick="poDel(\'' + o.id + '\')">' + t('del') + '</button></div></div>';
    }).join('') + '</div></div>'
      : '<div class="card"><div class="empty">' + (ar ? 'مفيش أوامر شراء بعد' : 'No purchase orders yet') + '</div></div>');
}
function poNew() {
  PO = { id: uid(), no: '', date: today(), supplier: '', items: [{ pid: '', d: '', q: 1, p: 0, vat: vatR() }], expected: '', status: 'open', note: '' };
  poForm();
}
function poEdit(id) { var o = (D.pos || []).filter(function (x) { return x.id === id; })[0]; if (!o) return; PO = JSON.parse(JSON.stringify(o)); poForm(); }
function poForm() {
  var ar = lang === 'ar', o = PO, T = poTot(o);
  var prodOpts = function (sel) {
    return '<option value="">' + (ar ? '— بدون صنف —' : '— none —') + '</option>' + (D.products || []).map(function (p) {
      return '<option value="' + p.id + '"' + (p.id == sel ? ' selected' : '') + '>' + esc(p.code ? p.code + ' — ' : '') + esc(p.name) + '</option>';
    }).join('');
  };
  var lines = o.items.map(function (x, k) {
    return '<div class="card" style="padding:10px;margin-bottom:8px"><div class="row between"><b style="font-size:13px">' + (ar ? 'بند ' : 'Line ') + (k + 1) + '</b>' +
      (o.items.length > 1 ? '<button class="btn d sm" onclick="PO.items.splice(' + k + ',1);poForm()">' + t('del') + '</button>' : '') + '</div>' +
      '<select onchange="PO.items[' + k + '].pid=this.value;poForm()" style="margin-bottom:6px">' + prodOpts(x.pid) + '</select>' +
      '<input placeholder="' + (ar ? 'الوصف' : 'Description') + '" value="' + esc(x.d) + '" onchange="PO.items[' + k + '].d=this.value" style="margin-bottom:6px">' +
      '<div class="grid"><div><label>' + (ar ? 'الكمية' : 'Qty') + '</label><input type="number" step="any" value="' + x.q + '" onchange="PO.items[' + k + '].q=this.value;poForm()"></div>' +
      '<div><label>' + (ar ? 'السعر' : 'Price') + '</label><input type="number" step="any" value="' + x.p + '" onchange="PO.items[' + k + '].p=this.value;poForm()"></div></div></div>';
  }).join('');
  $('#app').innerHTML = head(ar ? 'أمر شراء' : 'Purchase order', '<button class="btn s sm" onclick="go(\'po\')">‹ ' + t('back') + '</button>') +
    '<div class="card"><div class="grid"><div><label>' + (ar ? 'المورد' : 'Supplier') + '</label><select onchange="PO.supplier=this.value"><option value="">—</option>' +
      (D.suppliers || []).map(function (x) { return '<option value="' + x.id + '"' + (x.id == o.supplier ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select></div>' +
      '<div><label>' + (ar ? 'رقم الأمر' : 'PO no') + '</label><input value="' + esc(o.no) + '" placeholder="' + (ar ? 'تلقائي' : 'auto') + '" onchange="PO.no=this.value"></div></div>' +
      '<div class="grid"><div><label>' + (ar ? 'التاريخ' : 'Date') + '</label><input type="date" value="' + o.date + '" onchange="PO.date=this.value"></div>' +
      '<div><label>' + (ar ? 'تاريخ التوريد المتوقع' : 'Expected') + '</label><input type="date" value="' + (o.expected || '') + '" onchange="PO.expected=this.value"></div></div>' +
      '<label>' + (ar ? 'ملاحظات' : 'Notes') + '</label><textarea rows="2" onchange="PO.note=this.value">' + esc(o.note || '') + '</textarea></div>' +
    '<div class="row between" style="margin:10px 0 6px"><h3 style="margin:0">' + (ar ? 'البنود' : 'Lines') + '</h3>' +
      '<button class="btn s sm" onclick="PO.items.push({pid:\'\',d:\'\',q:1,p:0,vat:vatR()});poForm()">+ ' + (ar ? 'بند' : 'Line') + '</button></div>' + lines +
    '<div class="card"><div class="row between"><span class="hint">' + (ar ? 'الإجمالي قبل الضريبة' : 'Subtotal') + '</span><span class="amt">' + f(T.sub) + '</span></div>' +
      '<div class="row between"><span class="hint">' + (ar ? 'الضريبة' : 'VAT') + '</span><span class="amt">' + f(T.vat) + '</span></div>' +
      '<div class="row between" style="border-top:1px solid #cdeced;padding-top:6px;margin-top:4px"><b>' + (ar ? 'الإجمالي' : 'Total') + '</b><b class="amt">' + f(T.total) + '</b></div></div>' +
    '<div class="card" style="position:sticky;bottom:0;border-top:2px solid #0b2d5a"><button class="btn" style="width:100%" onclick="poSave()">' + t('save') + '</button></div>';
}
function poSave() {
  if (window.Roles && !Roles.guard('write')) return;
  if (!PO.supplier) return alert(lang === 'ar' ? 'اختار المورد' : 'Pick a supplier');
  if (!(PO.items || []).some(function (x) { return n(x.q) > 0 && (x.d || x.pid); })) return alert(lang === 'ar' ? 'ضيف بند واحد على الأقل' : 'Add at least one line');
  if (!PO.no) { D.seq = D.seq || {}; D.seq.PO = n(D.seq.PO) + 1; PO.no = 'PO-' + String(D.seq.PO).padStart(4, '0'); }
  D.pos = D.pos || [];
  var i = D.pos.findIndex(function (x) { return x.id === PO.id; });
  if (i >= 0) D.pos[i] = PO; else D.pos.push(PO);
  if (window.Roles) Roles.log(lang === 'ar' ? 'أمر شراء' : 'Purchase order', PO.no + ' — ' + f(poTot(PO).total));
  save(); PO = null; poList();
}
function printPO(id, size) {
  var o = (D.pos || []).filter(function (x) { return x.id === id; })[0];
  if (!o) return;
  var ar = lang === 'ar', T = poTot(o);
  size = (size || 'A4').toUpperCase();
  if (typeof setPrintSize === 'function') setPrintSize(size);
  var rows = (o.items || []).map(function (x, k) {
    var amt = n(x.q) * n(x.p);
    return '<tr><td>' + (k + 1) + '</td><td>' + esc(x.d || '') + '</td><td>' + f(n(x.q)) + '</td><td>' + f(n(x.p)) + '</td><td>' + f(amt) + '</td></tr>';
  }).join('');
  $('#printArea').innerHTML = '<div class="doc" dir="' + (ar ? 'rtl' : 'ltr') + '">' +
    '<h2>' + esc(D.co.name || '') + ' — ' + (ar ? 'أمر شراء' : 'Purchase order') + '</h2>' +
    '<div class="small">' + (ar ? 'رقم الأمر: ' : 'PO no: ') + esc(o.no || '') + ' · ' + (ar ? 'التاريخ: ' : 'Date: ') + esc(o.date || '') +
    (o.expected ? ' · ' + (ar ? 'توريد متوقع: ' : 'Expected: ') + esc(o.expected) : '') + '</div>' +
    '<div class="small">' + (ar ? 'المورد: ' : 'Supplier: ') + esc(partyName('suppliers', o.supplier)) + '</div>' +
    '<table><tr><th>#</th><th>' + (ar ? 'الوصف' : 'Description') + '</th><th>' + (ar ? 'الكمية' : 'Qty') + '</th><th>' + (ar ? 'السعر' : 'Price') + '</th><th>' + (ar ? 'الإجمالي' : 'Amount') + '</th></tr>' + rows + '</table>' +
    '<div class="small" style="margin-top:8px">' + (ar ? 'الإجمالي قبل الضريبة' : 'Subtotal') + ': ' + f(T.sub) + ' · ' + (ar ? 'الضريبة' : 'VAT') + ': ' + f(T.vat) + ' · <b>' + (ar ? 'الإجمالي' : 'Total') + ': ' + f(T.total) + '</b></div>' +
    (o.note ? '<div class="small">' + (ar ? 'ملاحظات: ' : 'Notes: ') + esc(o.note) + '</div>' : '') +
    '<div class="small" style="margin-top:18px">' + (ar ? 'توقيع المورد: ____________    توقيع المشتري: ____________' : 'Supplier: ____________    Buyer: ____________') + '</div>' +
    '</div>';
  window.print();
}
function poDel(id) {
  if (window.Roles && !Roles.guard('del')) return;
  if (!confirm(t('confirmDel'))) return;
  D.pos = (D.pos || []).filter(function (x) { return x.id !== id; });
  save(); poList();
}
function poConvert(id) {
  var o = (D.pos || []).filter(function (x) { return x.id === id; })[0];
  if (!o) return;
  if (o.status === 'closed') return;
  if (window.Roles && !Roles.guard('write')) return;
  /* مسودة: مش بتتسجل في الفواتير ولا بتلمس المخزون غير لما المستخدم يحفظ */
  draft = {
    id: uid(), type: 'P', no: '', date: today(), ts: nowISO(),
    party: o.supplier, items: JSON.parse(JSON.stringify(o.items || [])), paid: 0,
    pm: (D.co.payMethods || ['نقدي'])[0], note: (o.note || ''), poNo: o.no, poId: o.id, wh: defWh()
  };
  invForm();
}
/* ---------- الأصول الثابتة والإهلاك ---------- */
function assetMonths(a) { return Math.max(1, Math.round(n(a.months) || 60)); }
function assetMonthly(a) { return n((n(a.cost) - n(a.salvage)) / assetMonths(a)); }
function assetPosted(a) { return (a.posted || []).reduce(function (x, p) { return x + n(p.amount); }, 0); }
function assetBook(a) { return n(n(a.cost) - assetPosted(a)); }
function assetDone(a) { return (a.posted || []).length >= assetMonths(a); }
function assetsView() {
  var ar = lang === 'ar';
  var L = (D.assets || []).slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
  var act = L.filter(function (a) { return a.status !== 'disposed'; });
  var cost = act.reduce(function (x, a) { return x + n(a.cost); }, 0);
  var dep = act.reduce(function (x, a) { return x + assetPosted(a); }, 0);
  $('#app').innerHTML = assetsAnalytics() + head(ar ? 'الأصول الثابتة' : 'Fixed assets') +
    '<div class="card"><div class="row between"><div class="hint">' + (ar
      ? 'إهلاك شهري بالقسط الثابت، والقيد بيتعمل تلقائي على حساب 6200 / 1310.'
      : 'Straight-line monthly depreciation; posts 6200 / 1310 automatically.') + '</div>' +
      '<button class="btn sm" onclick="assetNew()">+ ' + (ar ? 'أصل' : 'Asset') + '</button></div>' +
      (act.length ? '<div class="row between" style="margin-top:8px"><span class="pill">' + (ar ? 'التكلفة ' : 'Cost ') + f(cost) + '</span>' +
        '<span class="pill mid">' + (ar ? 'مجمع الإهلاك ' : 'Depreciation ') + f(dep) + '</span>' +
        '<span class="pill ok">' + (ar ? 'القيمة الدفترية ' : 'Book value ') + f(n(cost - dep)) + '</span></div>' : '') + '</div>' +
    (L.length ? '<div class="card" style="padding:0"><div class="mlist">' + L.map(function (a) {
      var dis = a.status === 'disposed';
      return '<div class="mrow" style="display:block"><div class="row between"><b style="font-size:13.5px">' + esc(a.name || '') + '</b>' +
        '<span class="amt">' + f(assetBook(a)) + '</span></div>' +
        '<div class="hint">' + esc(a.date || '') + ' · ' + (ar ? 'تكلفة ' : 'cost ') + f(n(a.cost)) + ' · ' + (ar ? 'إهلاك شهري ' : 'monthly ') + f(assetMonthly(a)) +
        (dis ? ' · <span class="pill no">' + (ar ? 'مستبعد' : 'disposed') + '</span>' : (assetDone(a) ? ' · <span class="pill">' + (ar ? 'مكتمل الإهلاك' : 'fully depreciated') + '</span>' : '')) + '</div>' +
        '<div class="row" style="margin-top:6px"><button class="btn s sm" onclick="assetEdit(\'' + a.id + '\')">' + (ar ? 'تعديل' : 'Edit') + '</button>' +
        (!dis ? '<button class="btn d sm" onclick="assetDispose(\'' + a.id + '\')">' + (ar ? 'استبعاد/بيع' : 'Dispose') + '</button>' : '') + '</div></div>';
    }).join('') + '</div></div>'
      : '<div class="card"><div class="empty">' + (ar ? 'مفيش أصول مسجلة' : 'No assets yet') + '</div></div>') +
    '<div class="card"><b>' + (ar ? 'إهلاك الشهر' : 'Monthly depreciation') + '</b>' +
      '<div class="grid"><div><label>' + (ar ? 'الشهر' : 'Month') + '</label><input type="month" id="depm" value="' + today().slice(0, 7) + '"></div>' +
      '<div style="display:flex;align-items:flex-end"><button class="btn" onclick="postDep()">' + (ar ? 'ترحيل الإهلاك' : 'Post depreciation') + '</button></div></div>' +
      '<div class="hint" style="margin-top:6px">' + (ar ? 'بيترحّل مرة واحدة لكل شهر، ومش بيرحّل لأصل مستبعد أو خلص إهلاكه.' : 'Posts once per month, skips disposed or fully depreciated assets.') + '</div></div>';
}
var ASSET = null;
function assetNew() { ASSET = { id: uid(), name: '', date: today(), cost: 0, salvage: 0, months: 60, cat: '', note: '' }; assetForm(); }
function assetEdit(id) { var a = (D.assets || []).filter(function (x) { return x.id === id; })[0]; if (!a) return; ASSET = JSON.parse(JSON.stringify(a)); assetForm(); }
function assetForm() {
  var ar = lang === 'ar', a = ASSET;
  $('#app').innerHTML = head(ar ? 'أصل ثابت' : 'Fixed asset', '<button class="btn s sm" onclick="go(\'assets\')">‹ ' + t('back') + '</button>') +
    '<div class="card"><div class="grid"><div><label>' + (ar ? 'الاسم' : 'Name') + '</label><input value="' + esc(a.name) + '" onchange="ASSET.name=this.value"></div>' +
      '<div><label>' + (ar ? 'الفئة' : 'Category') + '</label><input value="' + esc(a.cat || '') + '" onchange="ASSET.cat=this.value"></div></div>' +
      '<div class="grid"><div><label>' + (ar ? 'تاريخ الشراء' : 'Purchase date') + '</label><input type="date" value="' + a.date + '" onchange="ASSET.date=this.value"></div>' +
      '<div><label>' + (ar ? 'التكلفة' : 'Cost') + '</label><input type="number" step="any" value="' + n(a.cost) + '" onchange="ASSET.cost=this.value;assetForm()"></div></div>' +
      '<div class="grid"><div><label>' + (ar ? 'قيمة الإنقاذ' : 'Salvage') + '</label><input type="number" step="any" value="' + n(a.salvage) + '" onchange="ASSET.salvage=this.value;assetForm()"></div>' +
      '<div><label>' + (ar ? 'العمر (شهور)' : 'Life (months)') + '</label><input type="number" step="1" value="' + assetMonths(a) + '" onchange="ASSET.months=this.value;assetForm()"></div></div>' +
      '<label>' + (ar ? 'ملاحظات' : 'Notes') + '</label><textarea rows="2" onchange="ASSET.note=this.value">' + esc(a.note || '') + '</textarea>' +
      '<div class="hint" style="margin-top:6px">' + (ar ? 'الإهلاك الشهري: ' : 'Monthly depreciation: ') + '<b>' + f(assetMonthly(a)) + '</b></div></div>' +
    '<div class="card" style="position:sticky;bottom:0;border-top:2px solid #0b2d5a"><button class="btn" style="width:100%" onclick="assetSave()">' + t('save') + '</button></div>';
}
function assetSave() {
  if (window.Roles && !Roles.guard('write')) return;
  if (!ASSET.name) return alert(lang === 'ar' ? 'اكتب اسم الأصل' : 'Enter a name');
  if (n(ASSET.cost) <= 0) return alert(lang === 'ar' ? 'التكلفة لازم تكون أكبر من صفر' : 'Cost must be > 0');
  D.assets = D.assets || [];
  var i = D.assets.findIndex(function (x) { return x.id === ASSET.id; });
  if (i >= 0) D.assets[i] = ASSET; else D.assets.push(ASSET);
  if (window.Roles) Roles.log(lang === 'ar' ? 'أصل ثابت' : 'Asset', ASSET.name + ' — ' + f(n(ASSET.cost)));
  save(); ASSET = null; assetsView();
}
function assetDispose(id) {
  var a = (D.assets || []).filter(function (x) { return x.id === id; })[0];
  if (!a) return;
  var ar = lang === 'ar';
  var p = prompt(ar ? 'قيمة البيع (اكتب 0 لو استبعاد بدون بيع)' : 'Sale proceeds (0 for scrapping)', '0');
  if (p === null) return;
  var proceeds = n(p);
  var book = assetBook(a), acc = assetPosted(a);
  a.status = 'disposed'; a.disposedDate = today(); a.proceeds = proceeds;
  /* قيد الاستبعاد: مدين مجمع الإهلاك + (خسارة/ربح) + النقدية / دائن تكلفة الأصل */
  var lines = [{ acc: '1310', dr: acc, cr: 0 }];
  if (proceeds > 0) lines.push({ acc: '1000', dr: proceeds, cr: 0 });
  var diff = n(proceeds - book);
  if (diff < 0) lines.push({ acc: '6300', dr: n(-diff), cr: 0 });
  else if (diff > 0) lines.push({ acc: '4900', dr: 0, cr: diff });
  lines.push({ acc: '1300', dr: 0, cr: n(a.cost) });
  D.seq = D.seq || {}; D.seq.JV = n(D.seq.JV) + 1;
  D.journals.push({ id: uid(), no: 'JV-' + String(D.seq.JV).padStart(4, '0'), date: today(), ts: nowISO(), desc: (ar ? 'استبعاد أصل: ' : 'Disposal: ') + a.name, lines: lines });
  if (window.Roles) Roles.log(ar ? 'استبعاد أصل' : 'Asset disposed', a.name + ' — ' + f(book));
  save(); assetsView();
}
function depPostDate(m) {          /* تاريخ القيد: آخر يوم في الشهر، أو النهارده لو الشهر الحالي */
  try {
    var y = +String(m).slice(0, 4), mo = +String(m).slice(5, 7);
    var last = new Date(y, mo, 0).getDate();
    var end = m + '-' + (last < 10 ? '0' + last : last);
    var t = today();
    return end > t ? t : end;
  } catch (e) { return today(); }
}
function postDep() {
  if (window.Roles && !Roles.guard('write')) return;
  var ar = lang === 'ar';
  var m = (document.getElementById('depm') || {}).value || today().slice(0, 7);
  var total = 0, cnt = 0;
  (D.assets || []).forEach(function (a) {
    if (a.status === 'disposed') return;
    a.posted = a.posted || [];
    if (a.posted.some(function (p) { return p.period === m; })) return;
    if (a.posted.length >= assetMonths(a)) return;
    var amt = assetMonthly(a);
    if (amt <= 0) return;
    a.posted.push({ period: m, amount: amt });
    total = n(total + amt); cnt++;
  });
  if (!cnt) return toast(ar ? 'مفيش إهلاك جديد للشهر ده' : 'Nothing to post for this month');
  D.seq = D.seq || {}; D.seq.JV = n(D.seq.JV) + 1;
  var depDate = depPostDate(m);
  D.journals.push({ id: uid(), no: 'JV-' + String(D.seq.JV).padStart(4, '0'), date: depDate, ts: nowISO(),
    desc: (ar ? 'إهلاك شهر ' : 'Depreciation ') + m,
    lines: [{ acc: '6200', dr: n(total), cr: 0 }, { acc: '1310', dr: 0, cr: n(total) }] });
  if (window.Roles) Roles.log(ar ? 'إهلاك' : 'Depreciation', m + ' — ' + f(n(total)));
  save(); assetsView();
  toast(ar ? ('اترحّل إهلاك ' + cnt + ' أصل بقيمة ' + f(n(total))) : ('Posted ' + cnt + ' assets: ' + f(n(total))));
}
/* ---------- تفصيل ضريبة القيمة المضافة (بند ٣): وعاء وضريبة لكل نوع + الإشعارات والمرتجعات ---------- */
function vatDetailCard(P) {
  var ar = lang === 'ar';
  function B() { return { stdB: 0, stdV: 0, zeroB: 0 }; }
  var s = B(), p = B(), ex = B(), cn = B(), dn = B(), sr = B(), pr = B();
  function add(b, base, rate, vat) {
    base = n(base);
    if (n(rate) > 0) { b.stdB = n(b.stdB + base); b.stdV = n(b.stdV + (vat == null ? n(base * n(rate)) : n(vat))); }
    else b.zeroB = n(b.zeroB + base);
  }
  function inPer(d) { d = String(d || ''); return d >= String(P.from || '') && d <= String(P.to || ''); }
  (D.invoices || []).forEach(function (i) {
    if (!inPer(i.date)) return;
    var X = fxOf(i), tgt = i.type === 'S' ? s : p;
    (i.items || []).forEach(function (it) {
      var base = n(n(it.q) * n(it.p)) * X, rate = it.vat == null ? vatR() : n(it.vat);
      add(tgt, base, rate, n(base * rate));
    });
  });
  (D.returns || []).forEach(function (r) {
    if (!inPer(r.date)) return;
    var tgt = r.type === 'SR' ? sr : pr;
    (r.items || []).forEach(function (it) {
      var base = n(n(it.q) * n(it.p)), rate = it.vat == null ? vatR() : n(it.vat);
      add(tgt, base, rate, n(base * rate));
    });
  });
  (D.notes || []).forEach(function (x) {
    if (!inPer(x.date)) return;
    var b = x.type === 'CN' ? cn : dn;
    b.stdB = n(b.stdB + n(x.sub)); b.stdV = n(b.stdV + n(x.vat));
  });
  (D.expenses || []).forEach(function (e) {
    if (!inPer(e.date) || !e.vat) return;
    ex.stdB = n(ex.stdB + n(e.amt)); ex.stdV = n(ex.stdV + n(n(e.amt) * vatR()));
  });
  var sBaseStd = n(s.stdB - sr.stdB - cn.stdB), sBaseZero = n(s.zeroB - sr.zeroB);
  var outVat = n(s.stdV - sr.stdV - cn.stdV);
  var pBaseStd = n(p.stdB - pr.stdB - dn.stdB), pBaseZero = n(p.zeroB - pr.zeroB);
  var inVat = n(p.stdV - pr.stdV - dn.stdV + ex.stdV);
  var net = n(outVat - inVat);
  var row = function (a, b, c, bold) {
    return '<tr><td>' + (bold ? '<b>' + a + '</b>' : a) + '</td><td class="amt">' + (b === null ? '' : (bold ? '<b>' + f(b) + '</b>' : f(b))) + '</td><td class="amt">' + (c === null ? '' : (bold ? '<b>' + f(c) + '</b>' : f(c))) + '</td></tr>';
  };
  return '<div class="card"><h3>' + (ar ? 'تفصيل ضريبة القيمة المضافة' : 'VAT return detail') + '</h3>' +
    '<div class="hint" style="margin-bottom:6px">' + (ar ? 'من ' : 'From ') + esc(P.from || '') + (ar ? ' إلى ' : ' to ') + esc(P.to || '') + ' · ' + (ar ? 'نسبة الضريبة ' : 'VAT rate ') + f(vatR() * 100) + '%</div>' +
    '<div class="tw"><table><tr><th>' + (ar ? 'البند' : 'Line') + '</th><th>' + (ar ? 'الوعاء' : 'Base') + '</th><th>' + (ar ? 'الضريبة' : 'VAT') + '</th></tr>' +
    row(ar ? 'مبيعات بالسعر الأساسي' : 'Sales at standard rate', sBaseStd, s.stdV) +
    row(ar ? 'مبيعات بالسعر الصفري / المعفاة' : 'Zero-rated / exempt sales', sBaseZero, null) +
    row(ar ? 'ناقص: إشعارات دائن ومرتجعات بيع' : 'Less: credit notes and sales returns', n(sr.stdB + cn.stdB), n(sr.stdV + cn.stdV)) +
    row(ar ? 'ضريبة المخرجات الصافية' : 'Net output VAT', null, outVat, true) +
    row(ar ? 'مشتريات بالسعر الأساسي' : 'Purchases at standard rate', pBaseStd, p.stdV) +
    row(ar ? 'مشتريات بالسعر الصفري / المعفاة' : 'Zero-rated / exempt purchases', pBaseZero, null) +
    row(ar ? 'ناقص: إشعارات مدين ومرتجعات شراء' : 'Less: debit notes and purchase returns', n(pr.stdB + dn.stdB), n(pr.stdV + dn.stdV)) +
    row(ar ? 'مصروفات عليها ضريبة' : 'Expenses with VAT', ex.stdB, ex.stdV) +
    row(ar ? 'ضريبة المدخلات الصافية' : 'Net input VAT', null, inVat, true) +
    row(ar ? 'الصافي' : 'Net', null, net, true) + '</table></div>' +
    '<div class="hint">' + (net >= 0 ? (ar ? 'مستحق على المنشأة: ' : 'Payable: ') : (ar ? 'قابل للاسترداد: ' : 'Refundable: ')) + '<b>' + f(Math.abs(net)) + ' ' + esc(baseCur()) + '</b></div>' +
    '<div class="hint" style="margin-top:6px">' + (ar ? 'ده تفصيل مساعد بس — الإقرار الرسمي بيتقدّم من بوابة هيئة الزكاة والضريبة والجمارك، وسند مش معتمد منها ولا بيقدّم الإقرار نيابة عنك.' : 'This is a helper breakdown only — the official return is filed on the ZATCA portal; Sanad is not ZATCA-approved and does not file for you.') + '</div></div>';
}
function repView() {
  var P = per(), m = sums(P.from, P.to), sm = stockMap();
  setTimeout(function () {
    var ap = document.getElementById('app');
    if (!ap || document.getElementById('banklink')) return;
    var d = document.createElement('div');
    d.id = 'banklink';
    d.className = 'card';
    d.innerHTML = '<div class="row between"><div><b>' + (lang === 'ar' ? 'المطابقة البنكية' : 'Bank reconciliation') + '</b>' +
      '<div class="hint">' + (lang === 'ar' ? 'استورد كشف الحساب وطابقه مع الفواتير والتحصيلات.' : 'Import a statement and match it.') + '</div></div>' +
      '<button class="btn s sm" onclick="go(\'bank\')">' + (lang === 'ar' ? 'افتح' : 'Open') + '</button></div>';
    ap.insertBefore(d, ap.firstChild);
  }, 0);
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

    vatDetailCard(P) +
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
    '<div class="card"><h3>' + t('supBal') + '</h3><table>' + (supBal.map(function (x) { return '<tr><td>' + esc(x.name) + '</td><td class="amt">' + f(x.b) + '</td></tr>'; }).join('') || '<tr><td>' + t('none') + '</td></tr>') + '</table></div>' +
    p23Cards(P) +
    (D.branches.length > 1 ? branchSummary(P) : '');
}
/* ---------- تقارير إضافية (بند ٢٣): ربحية الأصناف والعملاء + سجل الشيكات ---------- */
function inPer(P, d) { d = String(d || ''); return d >= String(P.from || '') && d <= String(P.to || ''); }
function p23Profit(P) {
  var cm = {}, items = {}, clients = {}, byId = {};
  try { cm = (stockCalc() || {}).cost || {}; } catch (e) { cm = {}; }
  (D.products || []).forEach(function (p) { byId[p.id] = p; });
  function addLine(pid, pname, cname, rev, cost, qty) {
    var k = String(pid);
    if (!items[k]) items[k] = { name: pname, qty: 0, rev: 0, cost: 0 };
    items[k].qty = n(items[k].qty + qty);
    items[k].rev = n(items[k].rev + rev); items[k].cost = n(items[k].cost + cost);
    var ck = cname || '—';
    if (!clients[ck]) clients[ck] = { rev: 0, cost: 0 };
    clients[ck].rev = n(clients[ck].rev + rev); clients[ck].cost = n(clients[ck].cost + cost);
  }
  (D.invoices || []).forEach(function (i) {
    if (i.type !== 'S' || !inPer(P, i.date)) return;
    var fx = (typeof fxOf === 'function' ? fxOf(i) : 1) || 1;
    var cn = partyName('clients', i.party);
    (i.items || []).forEach(function (it, idx) {
      if (!it.pid) return;
      var pr = byId[it.pid];
      addLine(it.pid, pr ? pr.name : String(it.pid), cn, n(n(it.q) * n(it.p)) * fx, n(cm[i.id + '|' + idx]) * fx, n(it.q) * n(it.f || 1));
    });
  });
  (D.returns || []).forEach(function (r) {
    if (r.type !== 'SR' || !inPer(P, r.date)) return;
    var fx = (typeof fxOf === 'function' ? fxOf(r) : 1) || 1;
    var cn = r.party ? partyName('clients', r.party) : '';
    (r.items || []).forEach(function (it, idx) {
      if (!it.pid) return;
      var pr = byId[it.pid];
      addLine(it.pid, pr ? pr.name : String(it.pid), cn, -n(n(it.q) * n(it.p)) * fx, -n(cm['ret|' + r.id + '|' + idx]) * fx, -n(it.q) * n(it.f || 1));
    });
  });
  var itemsArr = Object.keys(items).map(function (k) { var x = items[k]; x.gp = n(x.rev - x.cost); return x; });
  var clientsArr = Object.keys(clients).map(function (k) { var x = clients[k]; x.name = k; x.gp = n(x.rev - x.cost); return x; });
  itemsArr.sort(function (a, b) { return b.gp - a.gp; });
  clientsArr.sort(function (a, b) { return b.gp - a.gp; });
  return { items: itemsArr, clients: clientsArr };
}
function p23Cheques(P) {
  var rows = [];
  function isChq(m) { return /شيك|cheque|check/i.test(String(m || '')); }
  (D.invoices || []).forEach(function (i) {
    if (!inPer(P, i.date) || !isChq(i.pm)) return;
    var fx = (typeof fxOf === 'function' ? fxOf(i) : 1) || 1;
    rows.push({ date: i.date, kind: i.type === 'S' ? (lang === 'ar' ? 'شيك عميل' : 'Customer cheque') : (lang === 'ar' ? 'شيك مورد' : 'Supplier cheque'),
      no: i.no || '', party: partyName(i.type === 'S' ? 'clients' : 'suppliers', i.party), amt: n(n(tot(i).total) * fx),
      st: remOf(i) <= 0.01 ? (lang === 'ar' ? 'محصل' : 'Cleared') : (lang === 'ar' ? 'معلق' : 'Pending') });
  });
  (D.payments || []).forEach(function (p) {
    if (!inPer(P, p.date) || !isChq(p.payMethod || p.pm)) return;
    var inv = (D.invoices || []).filter(function (x) { return x.id === p.invId; })[0];
    rows.push({ date: p.date, kind: lang === 'ar' ? 'تحصيل بشيك' : 'Cheque payment', no: inv ? inv.no : '',
      party: inv ? partyName('clients', inv.party) : '', amt: n(p.amt), st: lang === 'ar' ? 'مسجل' : 'Recorded' });
  });
  rows.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  return rows;
}
function p23Fifo() {
  var sc = null;
  try { sc = stockCalc(); } catch (e) { return { rows: [], fifoVal: 0, avgVal: 0, diff: 0 }; }
  var on = {};
  (D.products || []).forEach(function (p) { if (!p.svc) on[p.id] = 1; });
  var layers = {}, short = {};
  (D.products || []).forEach(function (p) {
    if (p.svc || !on[p.id]) return;
    var oq = n(p.open), op = n(p.openCost || p.buy);
    if (oq > 0) layers[p.id] = [{ q: oq, p: op }];
  });
  function consume(L, q) {
    var left = n(q);
    while (left > 0.0001 && L.length) {
      if (L[0].q <= left + 0.0001) { left = n(left - L[0].q); L.shift(); }
      else { L[0].q = n(L[0].q - left); left = 0; }
    }
    return n(left);
  }
  (sc.events || []).forEach(function (e) {
    if (!on[e.pid]) return;
    var L = layers[e.pid] || (layers[e.pid] = []);
    var q = n(e.q);
    if (e.type === 'P') { if (q > 0) L.push({ q: q, p: n(e.p) }); }
    else if (e.type === 'S' || e.type === 'pr') { var left = consume(L, q); if (left > 0) short[e.pid] = n((short[e.pid] || 0) + left); }
    else if (e.type === 'sr') { var last = L.length ? L[L.length - 1].p : 0; L.push({ q: q, p: last }); }
    else if (e.type === 'adj') {
      if (q > 0) { var lp = L.length ? L[L.length - 1].p : 0; L.push({ q: q, p: lp }); }
      else { var l2 = consume(L, -q); if (l2 > 0) short[e.pid] = n((short[e.pid] || 0) + l2); }
    }
  });
  var rows = [], tF = 0, tA = 0;
  Object.keys(layers).forEach(function (pid) {
    var L = layers[pid], qty = 0, val = 0;
    L.forEach(function (x) { qty = n(qty + x.q); val = n(val + x.q * x.p); });
    if (!qty && !short[pid]) return;
    var st = (sc.state || {})[pid] || { qty: 0, val: 0 };
    var pr = (D.products || []).filter(function (x) { return x.id == pid; })[0];
    var avg = n(st.val);
    rows.push({ name: pr ? pr.name : String(pid), qty: qty, fifo: val, avg: avg, diff: n(val - avg), short: n(short[pid] || 0) });
    tF = n(tF + val); tA = n(tA + avg);
  });
  rows.sort(function (a, b) { return Math.abs(b.diff) - Math.abs(a.diff); });
  return { rows: rows, fifoVal: tF, avgVal: tA, diff: n(tF - tA) };
}
function p23Prepaid() {
  var pre = [], acc = [];
  (D.expenses || []).forEach(function (e) {
    if (e.kind !== 'prepaid' && e.kind !== 'accrued') return;
    var g = n(n(e.amt) * (e.vat ? 1 + vatR() : 1));
    (e.kind === 'prepaid' ? pre : acc).push({ date: e.date, cat: e.cat, desc: e.desc || '', amt: g });
  });
  var sum = function (a) { return n(a.reduce(function (x, y) { return x + n(y.amt); }, 0)); };
  return { pre: pre, acc: acc, preTotal: sum(pre), accTotal: sum(acc) };
}
function p23Cards(P) {
  var R = p23Profit(P), C = p23Cheques(P), ar = lang === 'ar';
  var top = function (arr, n0) { return arr.slice(0, n0 || 15); };
  var tHead = '<tr><th>' + (ar ? 'الصنف' : 'Item') + '</th><th>' + (ar ? 'الكمية' : 'Qty') + '</th><th>' + (ar ? 'الإيراد' : 'Revenue') + '</th><th>' + (ar ? 'التكلفة' : 'Cost') + '</th><th>' + (ar ? 'الربح' : 'Profit') + '</th></tr>';
  var tRows = top(R.items).map(function (x) {
    return '<tr><td>' + esc(x.name) + '</td><td class="amt">' + f(x.qty) + '</td><td class="amt">' + f(x.rev) + '</td><td class="amt">' + f(x.cost) + '</td><td class="amt"><b class="' + (x.gp >= 0 ? 'pos' : 'neg') + '">' + f(x.gp) + '</b></td></tr>';
  }).join('');
  var cHead = '<tr><th>' + (ar ? 'العميل' : 'Customer') + '</th><th>' + (ar ? 'الإيراد' : 'Revenue') + '</th><th>' + (ar ? 'التكلفة' : 'Cost') + '</th><th>' + (ar ? 'الربح' : 'Profit') + '</th></tr>';
  var cRows = top(R.clients).map(function (x) {
    return '<tr><td>' + esc(x.name) + '</td><td class="amt">' + f(x.rev) + '</td><td class="amt">' + f(x.cost) + '</td><td class="amt"><b class="' + (x.gp >= 0 ? 'pos' : 'neg') + '">' + f(x.gp) + '</b></td></tr>';
  }).join('');
  var qHead = '<tr><th>' + (ar ? 'التاريخ' : 'Date') + '</th><th>' + (ar ? 'النوع' : 'Type') + '</th><th>' + (ar ? 'رقم' : 'No.') + '</th><th>' + (ar ? 'الطرف' : 'Party') + '</th><th>' + (ar ? 'المبلغ' : 'Amount') + '</th><th>' + (ar ? 'الحالة' : 'Status') + '</th></tr>';
  var qRows = C.map(function (x) {
    return '<tr><td>' + esc(x.date) + '</td><td>' + esc(x.kind) + '</td><td>' + esc(x.no) + '</td><td>' + esc(x.party) + '</td><td class="amt">' + f(x.amt) + '</td><td>' + esc(x.st) + '</td></tr>';
  }).join('');
  return chartMonthly() + chartExpenses(P) + '<div class="card"><h3>' + (ar ? 'ربحية الأصناف' : 'Item profitability') + '</h3><div class="tw"><table>' + tHead +
    (tRows || '<tr><td colspan="5">' + t('none') + '</td></tr>') + '</table></div>' +
    '<div class="hint">' + (ar ? 'التكلفة من متوسط المخزون المرجّح وقت البيع، والمبالغ بعملة الشركة الأساسية. البنود المكتوبة وصف حر من غير ربط بصنف مش داخلة في التقرير.' : 'Cost uses weighted average stock at time of sale; amounts in base currency. Free-text lines with no item link are not included.') + '</div></div>' +
    '<div class="card"><h3>' + (ar ? 'ربحية العملاء' : 'Customer profitability') + '</h3><div class="tw"><table>' + cHead +
    (cRows || '<tr><td colspan="4">' + t('none') + '</td></tr>') + '</table></div></div>' +
    '<div class="card"><h3>' + (ar ? 'سجل الشيكات' : 'Cheque register') + '</h3><div class="tw"><table>' + qHead +
    (qRows || '<tr><td colspan="6">' + t('none') + '</td></tr>') + '</table></div>' +
    '<div class="hint">' + (ar ? 'بيعتمد على طريقة الدفع المسجلة على الفاتورة أو التحصيل.' : 'Based on the payment method recorded on the invoice or payment.') + '</div></div>' +
    p23ExtraCards();
}
function p23ExtraCards() {
  var ar = lang === 'ar', F = p23Fifo(), PP = p23Prepaid();
  var fHead = '<tr><th>' + (ar ? 'الصنف' : 'Item') + '</th><th>' + (ar ? 'الكمية' : 'Qty') + '</th><th>FIFO</th><th>' + (ar ? 'متوسط مرجّح' : 'Weighted avg') + '</th><th>' + t('fifoDiff') + '</th></tr>';
  var fRows = F.rows.slice(0, 15).map(function (x) {
    return '<tr><td>' + esc(x.name) + '</td><td class="amt">' + f(x.qty) + '</td><td class="amt">' + f(x.fifo) + '</td><td class="amt">' + f(x.avg) + '</td><td class="amt"><b class="' + (x.diff >= 0 ? 'pos' : 'neg') + '">' + f(x.diff) + '</b></td></tr>';
  }).join('');
  var pRows = function (arr) {
    return arr.map(function (x) { return '<tr><td>' + esc(x.date) + '</td><td>' + esc(x.cat) + ' ' + esc(x.desc) + '</td><td class="amt">' + f(x.amt) + '</td></tr>'; }).join('');
  };
  return '<div class="card"><h3>' + t('fifoRep') + '</h3><div class="tw"><table>' + fHead +
    (fRows || '<tr><td colspan="5">' + t('none') + '</td></tr>') +
    '<tr><td><b>' + t('total') + '</b></td><td></td><td class="amt"><b>' + f(F.fifoVal) + '</b></td><td class="amt"><b>' + f(F.avgVal) + '</b></td><td class="amt"><b>' + f(F.diff) + '</b></td></tr></table></div>' +
    '<div class="hint">' + (ar ? 'FIFO بيقيّم المخزون بسعر أقدم الشحنات المتبقية، والفرق بيوضح تأثيره مقارنة بالمتوسط المرجّح اللي البرنامج بيستخدمه في القوائم.' : 'FIFO values stock at the oldest remaining purchase layers; the difference shows its effect versus the weighted average used in the statements.') + '</div></div>' +
    '<div class="card"><h3>' + t('prepaidRep') + '</h3><div class="tw"><table>' +
    '<tr><th>' + (ar ? 'التاريخ' : 'Date') + '</th><th>' + (ar ? 'البند' : 'Item') + '</th><th>' + (ar ? 'المبلغ' : 'Amount') + '</th></tr>' +
    '<tr><td colspan="3"><b>' + t('kindPrepaid') + '</b></td></tr>' + (pRows(PP.pre) || '<tr><td colspan="3">' + t('none') + '</td></tr>') +
    '<tr><td></td><td><b>' + t('total') + '</b></td><td class="amt"><b>' + f(PP.preTotal) + '</b></td></tr>' +
    '<tr><td colspan="3"><b>' + t('kindAccrued') + '</b></td></tr>' + (pRows(PP.acc) || '<tr><td colspan="3">' + t('none') + '</td></tr>') +
    '<tr><td></td><td><b>' + t('total') + '</b></td><td class="amt"><b>' + f(PP.accTotal) + '</b></td></tr></table></div>' +
    '<div class="hint">' + (ar ? 'بيتعتمد على نوع المصروف اللي بتختاره في شاشة المصروفات: مدفوع مقدمًا أو مستحق غير مدفوع.' : 'Based on the expense type you pick on the expenses screen: prepaid or accrued.') + '</div></div>';
}
function branchSummary(P) {
  var rows = D.branches.map(function (b) {
    var s = 0, p2 = 0, e2 = 0;
    D.invoices.forEach(function (i) {
      if (i.branch !== b.id || i.date < P.from || i.date > P.to) return;
      if (i.type === 'S') s += tot(i).total; else p2 += tot(i).total;
    });
    D.expenses.forEach(function (x) { if (x.branch === b.id && x.date >= P.from && x.date <= P.to) e2 += n(x.amt) * (x.vat ? 1 + vatR() : 1); });
    return { name: lang === 'ar' ? b.name : (b.nameEn || b.name), s: n(s), p: n(p2), e: n(e2) };
  });
  var ts = rows.reduce(function (a, r) { return a + r.s; }, 0), tp = rows.reduce(function (a, r) { return a + r.p; }, 0), te = rows.reduce(function (a, r) { return a + r.e; }, 0);
  return '<div class="card"><h3>' + t('brReport') + '</h3><div class="tw"><table>' +
    '<tr><th>' + t('branch') + '</th><th>' + t('salesL') + '</th><th>' + t('purchL') + '</th><th>' + t('expL') + '</th></tr>' +
    rows.map(function (r) { return '<tr><td>' + esc(r.name) + '</td><td class="amt">' + f(r.s) + '</td><td class="amt">' + f(r.p) + '</td><td class="amt">' + f(r.e) + '</td></tr>'; }).join('') +
    '<tr><td><b>' + t('total') + '</b></td><td class="amt"><b>' + f(ts) + '</b></td><td class="amt"><b>' + f(tp) + '</b></td><td class="amt"><b>' + f(te) + '</b></td></tr></table></div></div>';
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

function exportInvCsv(type) {
  if (window.Roles && Roles.canTab && !Roles.canTab(tab)) return;
  var ar = lang === 'ar', key = type === 'S' ? 'clients' : 'suppliers';
  var q = function (x) { return '"' + String(x == null ? '' : x).replace(/"/g, '""') + '"'; };
  var rows = [[ar ? 'النوع' : 'type', ar ? 'الرقم' : 'no', ar ? 'التاريخ' : 'date', ar ? 'الطرف' : 'party',
    ar ? 'المندوب' : 'rep', ar ? 'قبل الضريبة' : 'subtotal', ar ? 'الضريبة' : 'vat', ar ? 'الإجمالي' : 'total', ar ? 'المدفوع' : 'paid', ar ? 'المتبقي' : 'remaining', ar ? 'الحالة' : 'status']];
  (D.invoices || []).forEach(function (i) {
    if (i.type !== type) return;
    var T = tot(i), s = statOf(i);
    rows.push([i.type === 'S' ? 'sale' : 'purchase', i.no, i.date, partyName(key, i.party), repName(i.rep || ''),
      n(T.sub), n(T.vat), n(T.total), n(i.paid || 0), n(remOf(i)), s === 'paid' ? 'paid' : (s === 'part' ? 'part' : 'unpaid')]);
  });
  dl('sanad-' + (type === 'S' ? 'sales' : 'purchases') + '.csv', '\ufeff' + rows.map(function (r) { return r.map(q).join(','); }).join('\n'), 'text/csv');
}

/* ---------- بند ٢١: QR الدفع + تذكير التحصيل + رسوم بيانية ---------- */
function payCoReady() { var c = D.co || {}; return !!(c.payIban || c.payBank || c.payStc); }
function payCoPayload(inv) {
  var c = D.co || {}, T = tot(inv), rem = remOf(inv);
  var amt = n(rem > 0 ? rem : T.total);
  var L = ['SANAD-PAY'];
  L.push('INV ' + (inv.no || ''));
  L.push('AMT ' + amt.toFixed(2) + ' ' + curLabel(inv));
  if (c.name) L.push('TO ' + c.name);
  if (c.payBank) L.push('BANK ' + c.payBank);
  if (c.payHolder) L.push('ACC ' + c.payHolder);
  if (c.payIban) L.push('IBAN ' + String(c.payIban).replace(/\s+/g, '').toUpperCase());
  if (c.payStc) L.push('STC ' + c.payStc);
  if (c.vat) L.push('VAT ' + c.vat);
  return L.join('\n');
}
function payQrCo(inv) {
  if (!payCoReady()) return '';
  return '<div class="qrbox">' + qrSvg(payCoPayload(inv), 110) +
    '<div class="small" style="text-align:center;margin-top:4px">' + (lang === 'ar' ? 'امسح للدفع' : 'Scan to pay') + '</div></div>';
}
function savePayCo() {
  D.co.payBank = ($('#pb').value || '').trim();
  D.co.payHolder = ($('#ph').value || '').trim();
  D.co.payIban = ($('#pi').value || '').trim().toUpperCase();
  D.co.payStc = ($('#ps').value || '').trim();
  save(); toast(t('saved')); setView();
}
function collectRows() {
  var rd = (D.co || {}).remindDays, days = (rd === undefined || rd === null || rd === '') ? 30 : n(rd), out = [];
  (D.invoices || []).forEach(function (i) {
    if (i.type !== 'S') return;
    var rem = remOf(i);
    if (rem <= 0.01) return;
    var d = bDateMs(i.date);
    if (d === null) return;
    var age = Math.floor((Date.now() - d) / 86400000);
    if (age < days) return;
    out.push({ id: i.id, no: i.no, date: i.date, age: age, rem: rem, party: partyName('clients', i.party), fx: fxOf(i) });
  });
  out.sort(function (a, b) { return b.age - a.age; });
  return out;
}
function collectCard() {
  if (!(D.co || {}).collectRemind) return '';
  var rows = collectRows(), ar = lang === 'ar';
  if (!rows.length) return '';
  var totAmt = n(rows.reduce(function (a, r) { return a + n(r.rem * r.fx); }, 0));
  return '<div class="card"><div class="row between"><div><b>' + (ar ? 'تذكير تحصيل' : 'Collection reminder') + '</b>' +
    '<div class="hint">' + (ar ? 'فواتير عدّى عليها ' + ((D.co.remindDays === 0) ? 0 : n(D.co.remindDays || 30)) + ' يوم ولسه عليها متبقي — الإجمالي ' : 'Invoices older than ' + ((D.co.remindDays === 0) ? 0 : n(D.co.remindDays || 30)) + ' days with a balance — total ') + f(totAmt) + ' ' + esc(baseCur()) + '</div></div></div>' +
    '<div class="tw"><table><tr><th>' + t('no') + '</th><th>' + t('date') + '</th><th>' + t('customer') + '</th><th>' + t('remaining') + '</th><th></th></tr>' +
    rows.slice(0, 12).map(function (r) {
      var wa = 'https://wa.me/?text=' + encodeURIComponent((ar ? 'تذكير ودّي بخصوص فاتورة ' : 'Friendly reminder about invoice ') + (r.no || '') + ' — ' + f(n(r.rem * r.fx)) + ' ' + baseCur());
      return '<tr><td>' + esc(r.no || '') + '</td><td>' + esc(r.date) + '</td><td>' + esc(r.party) + '</td><td class="amt">' + f(n(r.rem * r.fx)) + '</td>' +
        '<td><a class="btn s sm" href="' + wa + '" target="_blank" rel="noopener">' + (ar ? 'واتساب' : 'WhatsApp') + '</a></td></tr>';
    }).join('') + '</table></div>' +
    '<div class="hint">' + (ar ? 'الرسالة بتتفتح في واتساب وانت اللي بتبعت — مفيش إرسال تلقائي.' : 'Opens WhatsApp with the text; you send it. Nothing is automatic.') + '</div></div>';
}
function chartMonthly() {
  var ar = lang === 'ar', months = [], now = new Date(), i;
  for (i = 5; i >= 0; i--) {
    var d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ key: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'), label: (d.getMonth() + 1) + '/' + String(d.getFullYear()).slice(2), s: 0, p: 0 });
  }
  var idx = {};
  months.forEach(function (m) { idx[m.key] = m; });
  (D.invoices || []).forEach(function (inv) {
    var m = idx[String(inv.date || '').slice(0, 7)];
    if (!m) return;
    var v = n(n(tot(inv).sub) * ((typeof fxOf === 'function' ? fxOf(inv) : 1) || 1));
    if (inv.type === 'S') m.s = n(m.s + v); else if (inv.type === 'P') m.p = n(m.p + v);
  });
  var max = 1;
  months.forEach(function (m) { max = Math.max(max, m.s, m.p); });
  var W = 320, H = 120, bw = W / (months.length * 2.6), gap = W / months.length;
  var bars = '';
  months.forEach(function (m, k) {
    var x = k * gap + gap / 2 - bw, hs = Math.round(H * (m.s / max)), hp = Math.round(H * (m.p / max));
    bars += '<rect x="' + n(x) + '" y="' + (H - hs) + '" width="' + n(bw) + '" height="' + hs + '" fill="#0f766e"></rect>';
    bars += '<rect x="' + n(x + bw + 2) + '" y="' + (H - hp) + '" width="' + n(bw) + '" height="' + hp + '" fill="#f59e0b"></rect>';
    bars += '<text x="' + n(x + bw) + '" y="' + (H + 12) + '" font-size="8" text-anchor="middle" fill="#64748b">' + esc(m.label) + '</text>';
  });
  return '<div class="card"><h3>' + (ar ? 'المبيعات والمشتريات آخر ٦ شهور' : 'Sales and purchases, last 6 months') + '</h3>' +
    '<svg viewBox="0 0 ' + W + ' ' + (H + 18) + '" width="100%" height="' + (H + 18) + '" role="img">' + bars + '</svg>' +
    '<div class="row" style="gap:14px;font-size:12px"><span><b style="color:#0f766e">■</b> ' + (ar ? 'مبيعات' : 'Sales') + '</span><span><b style="color:#f59e0b">■</b> ' + (ar ? 'مشتريات' : 'Purchases') + '</span>' +
    '<span class="hint">' + (ar ? 'بالصافي قبل الضريبة وبعملة الشركة' : 'Net of VAT, in base currency') + '</span></div></div>';
}
function chartExpenses(P) {
  var ar = lang === 'ar', by = {}, tot0 = 0;
  (D.expenses || []).forEach(function (e) {
    if (!inPer(P, e.date)) return;
    var v = n(n(e.amt) * (e.vat ? 1 + vatR() : 1));
    by[e.cat || '—'] = n((by[e.cat || '—'] || 0) + v);
    tot0 = n(tot0 + v);
  });
  var rows = Object.keys(by).map(function (k) { return { k: k, v: by[k] }; }).sort(function (a, b) { return b.v - a.v; });
  if (!rows.length) return '';
  var max = rows[0].v || 1;
  var bars = rows.slice(0, 8).map(function (r, i) {
    var w = Math.max(2, Math.round(180 * (r.v / max)));
    return '<div style="display:flex;align-items:center;gap:8px;margin:4px 0">' +
      '<span style="flex:0 0 110px;font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(r.k) + '</span>' +
      '<svg width="' + w + '" height="14" viewBox="0 0 ' + w + ' 14"><rect width="' + w + '" height="14" fill="#ef4444" rx="3"></rect></svg>' +
      '<span style="font-size:12px">' + f(r.v) + '</span></div>';
  }).join('');
  return '<div class="card"><h3>' + (ar ? 'المصروفات حسب البند' : 'Expenses by category') + '</h3>' + bars +
    '<div class="hint">' + (ar ? 'الإجمالي ' : 'Total ') + f(tot0) + ' ' + esc(baseCur()) + '</div></div>';
}
/* ---------- settings ---------- */
async function toggleApprovals(on) {
  if (MYROLE !== 'owner') return toast(lang === 'ar' ? 'الإعداد ده للمالك بس' : 'Owner only');
  D.co.approvals = !!on;
  if (window.Roles) Roles.log(lang === 'ar' ? 'إعدادات' : 'Settings', (lang === 'ar' ? 'اعتماد العمليات: ' : 'Approvals: ') + (on ? 'ON' : 'OFF'));
  save();
  toast(lang === 'ar' ? (on ? 'اعتماد العمليات اتفعّل' : 'اعتماد العمليات اتقفل') : (on ? 'Approvals on' : 'Approvals off'));
}
function setView() {
  var c = D.co;
  $('#app').innerHTML = head(t('settings')) +
    '<div class="card"><h3>' + t('coName') + '</h3>' +
    '<div class="grid"><div><label>' + t('coName') + '</label><input id="cn" value="' + esc(c.name || '') + '"></div>' +
    '<div><label>' + t('coVat') + '</label><input id="cv" value="' + esc(c.vat || '') + '" inputmode="numeric"></div></div>' +
    '<div class="grid"><div><label>' + t('coCr') + '</label><input id="cc" value="' + esc(c.cr || '') + '"></div>' +
    '<div><label>' + t('coPhone') + '</label><input id="cp" value="' + esc(c.phone || '') + '" inputmode="tel"></div></div>' +
    '<label>' + t('coAddr') + '</label><input id="ca" value="' + esc(c.addr || '') + '">' +
    (MYROLE === 'owner' ? '<label style="margin-top:10px">' + (lang === 'ar' ? 'كود الشركة (الموظف بيدخل بيه)' : 'Company code (staff use it to sign in)') + '</label>' +
      '<div class="row"><input id="cocode" dir="ltr" inputmode="numeric" maxlength="4" value="' + esc(coCode()) + '" style="flex:1;margin:0">' +
      '<button class="btn s sm" type="button" onclick="coCopy()">' + (lang === 'ar' ? 'نسخ' : 'Copy') + '</button>' +
      '<button class="btn s sm" type="button" onclick="coCodeSet(document.getElementById(\'cocode\').value)">' + (lang === 'ar' ? 'حفظ الكود' : 'Save code') + '</button></div>' : '') +
    (MYROLE === 'owner' ? '<label style="margin-top:10px"><input type="checkbox" id="appr"' + (c.approvals ? ' checked' : '') + ' onchange="toggleApprovals(this.checked)"> ' +
      (lang === 'ar' ? 'اعتماد العمليات — فواتير ومصروفات الموظفين تستنى موافقتك قبل ما تتحسب في التقارير' : 'Approvals — staff invoices and expenses wait for your approval') + '</label>' : '') +
    '<div class="grid"><div><label>' + t('currency') + '</label><input id="cu" value="' + esc(c.cur || 'SAR') + '"></div>' +
    '<div><label>' + t('defaultVat') + ' %</label><input id="cr" type="number" step="any" value="' + n((c.vatRate || VATD) * 100) + '"></div></div>' +
    '<label>' + t('cashOpen') + '</label><input id="ck" type="number" step="any" inputmode="decimal" value="' + n(c.cashOpen) + '">' +
    '<label>' + t('supportPhone') + '</label><input id="cs" inputmode="tel" value="' + esc(c.support || SUPPORT_WA) + '">' +
    '<div class="row"><button class="btn" onclick="saveCo()">' + t('save') + '</button></div></div>' +
    '<div class="card"><h3>' + t('logoUp') + '</h3>' +
    (c.logo ? '<img src="' + c.logo + '" style="max-height:70px;max-width:100%;display:block;margin-bottom:8px">' : '') +
    '<label class="btn s sm" style="margin:0">' + t('logoUp') + '<input type="file" accept="image/*" style="display:none" onchange="upLogo(this.files[0])"></label>' +
    (c.logo ? ' <button class="btn d" onclick="D.co.logo=\'\';save();setView()">' + t('removeLogo') + '</button>' : '') + '</div>' +
    '<div class="card"><div class="row between"><div><b>' + (lang === 'ar' ? 'نسخة احتياطية كاملة' : 'Full backup') + '</b><div class="hint">' + (lang === 'ar' ? 'ملف واحد فيه كل بيانات الشركة — والاستيراد بيرجّع كل حاجة.' : 'One file with all company data — import restores everything.') + '</div></div><button class="btn s sm" onclick="exportBackup()">' + (lang === 'ar' ? 'تنزيل' : 'Download') + '</button></div></div>' +
    '<div class="card"><div class="row between"><div><b>' + t('sub') + '</b><div class="hint">' + subLabel(subState()) + (subState().end ? ' · ' + t('endsOn') + ': ' + esc(subState().end) : '') + '</div></div>' +
      '<div class="row" style="gap:6px"><button class="btn sm" onclick="go(\'subscribe\')">' + (lang === 'ar' ? 'اشترك' : 'Subscribe') + '</button>' +
      '<button class="btn s sm" onclick="go(\'sub\')">' + t('subStatus') + '</button></div></div></div>' +
    '<div class="card"><h3>' + t('branches') + '</h3>' +
    D.branches.map(function (b) {
      return '<div class="row between" style="margin-bottom:6px"><input style="flex:1;margin:0" value="' + esc(b.name) + '" onchange="renBranch(\'' + b.id + '\',this.value)">' +
        '<span class="pill">' + whList(b.id).length + ' ' + t('warehouses') + '</span>' +
        (D.branches.length > 1 ? '<button class="btn d" onclick="delBranch(\'' + b.id + '\')">×</button>' : '') + '</div>';
    }).join('') +
    '<div class="row"><button class="btn s sm" onclick="addBranch()">' + t('addBranch') + '</button></div></div>' +
    '<div class="card"><h3>' + t('warehouses') + '</h3>' +
    D.warehouses.map(function (w) {
      return '<div class="row between" style="margin-bottom:6px"><input style="flex:1;margin:0" value="' + esc(w.name) + '" onchange="renWh(\'' + w.id + '\',this.value)">' +
        '<select style="width:auto;margin:0" onchange="moveWh(\'' + w.id + '\',this.value)">' + D.branches.map(function (b) { return '<option value="' + b.id + '"' + (b.id === w.branch ? ' selected' : '') + '>' + esc(lang === 'ar' ? b.name : (b.nameEn || b.name)) + '</option>'; }).join('') + '</select>' +
        (D.warehouses.length > 1 ? '<button class="btn d" onclick="delWh(\'' + w.id + '\')">×</button>' : '') + '</div>';
    }).join('') +
    '<div class="row"><button class="btn s sm" onclick="addWh()">' + t('addWh') + '</button></div></div>' +
    cuCardHTML() +
    (window.Roles && Roles.can('team') ? '<div class="card"><div class="row between"><div><b>' + Roles.T('team') + '</b><div class="hint">' + Roles.T('who') + ': ' + esc(Roles.who()) + '</div></div><button class="btn s sm" onclick="go(\'team\')">' + Roles.T('team') + '</button></div></div>' : '') +
    '<div class="card"><h3>' + t('taxMode') + '</h3>' +
    '<label style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="pinc"' + (D.co.pricesInc ? ' checked' : '') + ' onchange="D.co.pricesInc=this.checked;save();setView()"> ' + t('pricesInc') + '</label>' +
    '<div class="hint" style="margin-top:6px">' + t('pricesIncHint') + '</div></div>' +
    '<div class="card"><h3>' + t('payMethods') + '</h3>' +
    (D.co.payMethods || []).map(function (m, k) {
      return '<div class="row between" style="margin-bottom:6px"><input style="flex:1;margin:0" value="' + esc(m) + '" onchange="renPM(' + k + ',this.value)">' +
        (D.co.payMethods.length > 1 ? '<button class="btn d" onclick="delPM(' + k + ')">×</button>' : '') + '</div>';
    }).join('') +
    '<div class="row"><button class="btn s sm" onclick="addPM()">' + t('addPM') + '</button></div></div>' +
    '<div class="card"><h3>' + (lang === 'ar' ? 'حدود الخطة' : 'Plan limits') + '</h3>' +
    '<div class="hint">' + (trialOn()
      ? (lang === 'ar' ? 'التجربة: ' + TRIAL_USERS + ' مستخدمين و' + TRIAL_INV_MONTH + ' فاتورة شهريًا. استخدمت ' + (MEMCACHE || []).length + ' مستخدم و' + monthInvCount() + ' فاتورة الشهر ده.'
                       : 'Trial: ' + TRIAL_USERS + ' users and ' + TRIAL_INV_MONTH + ' invoices per month. You used ' + (MEMCACHE || []).length + ' users and ' + monthInvCount() + ' invoices this month.')
      : (lang === 'ar' ? 'اشتراكك مفتوح — مفيش حدود على عدد المستخدمين أو الفواتير.' : 'Your subscription is open — no limits on users or invoices.')) + '</div></div>' +
    '<div class="card"><h3>' + (lang === 'ar' ? 'بيانات التحصيل (بتظهر كـ QR على الفاتورة)' : 'Payment details (shown as a QR on the invoice)') + '</h3>' +
    '<div class="grid"><div><label>' + (lang === 'ar' ? 'البنك' : 'Bank') + '</label><input id="pb" value="' + esc(c.payBank || '') + '"></div>' +
    '<div><label>' + (lang === 'ar' ? 'صاحب الحساب' : 'Account holder') + '</label><input id="ph" value="' + esc(c.payHolder || '') + '"></div></div>' +
    '<label>' + (lang === 'ar' ? 'الآيبان' : 'IBAN') + '</label><input id="pi" dir="ltr" value="' + esc(c.payIban || '') + '">' +
    '<label>' + (lang === 'ar' ? 'رقم STC Pay (اختياري)' : 'STC Pay number (optional)') + '</label><input id="ps" dir="ltr" inputmode="tel" value="' + esc(c.payStc || '') + '">' +
    '<div class="row"><button class="btn" onclick="savePayCo()">' + t('save') + '</button></div></div>' +
    '<div class="card"><h3>' + (lang === 'ar' ? 'تذكير التحصيل' : 'Collection reminder') + '</h3>' +
    '<label style="display:flex;align-items:center;gap:8px"><input type="checkbox" id="cremind"' + (c.collectRemind ? ' checked' : '') + ' onchange="D.co.collectRemind=this.checked;save();setView()"> ' + (lang === 'ar' ? 'فعّل تذكير التحصيل في الرئيسية' : 'Show collection reminder on home') + '</label>' +
    '<div class="grid"><div><label>' + (lang === 'ar' ? 'بعد كام يوم من تاريخ الفاتورة يعتبر متأخر' : 'Days after invoice date to consider overdue') + '</label><input id="crdays" type="number" step="1" value="' + n(c.remindDays || 30) + '" onchange="D.co.remindDays=n(this.value)||30;save()"></div></div>' +
    '<div class="hint">' + (lang === 'ar' ? 'التذكير بيظهر لك في البرنامج بس، وانت اللي بتقرر تبعت واتساب للعميل بنفسك.' : 'The reminder appears in the app only; you decide whether to message the customer.') + '</div></div>' +
    '<div class="card"><h3>' + t('backup') + '</h3><div class="hint">' + t('backupHint') + '</div>' +
    '<div class="row" style="margin-top:6px"><button class="btn s sm" onclick="exportBackup()">' + t('dlBackup') + '</button>' +
    '<label class="btn s sm" style="margin:0">' + t('restore') + '<input type="file" accept=".json" style="display:none" onchange="restoreFile(this.files[0])"></label>' +
    '<button class="btn s sm" onclick="go(\'about\')">' + (lang === 'ar' ? 'حول ومساعدة' : 'About and help') + '</button></div></div>' +
    '<div class="card"><h3>' + t('langL') + '</h3><div class="row"><button class="chip ' + (lang === 'ar' ? 'on' : '') + '" onclick="setLang(\'ar\')">العربية</button><button class="chip ' + (lang === 'en' ? 'on' : '') + '" onclick="setLang(\'en\')">English</button></div>' +
    '<div class="hint" style="margin-top:8px">' + t('installHint') + '</div></div>' +
    '<div class="card"><h3>' + (lang === 'ar' ? 'استيراد بيانات' : 'Import data') + '</h3>' +
    '<div class="hint">' + (lang === 'ar' ? 'استورد الأصناف أو العملاء أو الموردين من ملف Excel محفوظ CSV.' : 'Import items, customers or suppliers from an Excel file saved as CSV.') + '</div>' +
    '<button class="btn s" style="margin-top:8px" onclick="Importer.view()">' + (lang === 'ar' ? 'استيراد من Excel' : 'Import from Excel') + '</button></div>';
}
function saveCo() {
  D.co = Object.assign(D.co, {
    name: $('#cn').value, vat: $('#cv').value, cr: $('#cc').value, phone: $('#cp').value, addr: $('#ca').value,
    cur: ($('#cu').value || 'SAR').trim(), vatRate: n(($('#cr').value || 15)) / 100, cashOpen: n($('#ck').value), support: ($('#cs').value || '').trim()
  });
  save(); setView(); alert(t('saved'));
}
async function addPM() {
  var nm = await uiPrompt(t('payM'), t('payM'));
  if (!nm) return;
  D.co.payMethods = D.co.payMethods || [];
  D.co.payMethods.push(nm); save(); setView();
}
function renPM(k, v) {
  if (!D.co.payMethods || !D.co.payMethods[k]) return;
  D.co.payMethods[k] = v; save(); toast(t('saved'));
}
function delPM(k) {
  if (!D.co.payMethods || D.co.payMethods.length < 2) return;
  D.co.payMethods.splice(k, 1); save(); setView();
}
async function addBranch() {
  var nm = await uiPrompt(t('brName'), t('brName'));
  if (!nm) return;
  var id = 'br' + Math.random().toString(36).slice(2, 6);
  D.branches.push({ id: id, name: nm, nameEn: nm }); save(); setView();
}
function renBranch(id, v) {
  var b = D.branches.filter(function (x) { return x.id === id; })[0]; if (!b) return;
  b.name = v; b.nameEn = v; save(); toast(t('saved'));
}
function delBranch(id) {
  if (D.branches.length < 2) return;
  if (whList(id).length) { alert(t('delRef')); return; }
  if (D.invoices.some(function (i) { return i.branch === id; })) { alert(t('delRef')); return; }
  D.branches = D.branches.filter(function (x) { return x.id !== id; });
  if (D.co.branch === id) D.co.branch = D.branches[0].id;
  save(); setView();
}
async function addWh() {
  var nm = await uiPrompt(t('whName'), t('whName'));
  if (!nm) return;
  var id = 'wh' + Math.random().toString(36).slice(2, 6);
  D.warehouses.push({ id: id, name: nm, nameEn: nm, branch: D.co.branch || D.branches[0].id }); save(); setView();
}
function renWh(id, v) { var w = D.warehouses.filter(function (x) { return x.id === id; })[0]; if (!w) return; w.name = v; w.nameEn = v; save(); toast(t('saved')); }
function moveWh(id, br) { var w = D.warehouses.filter(function (x) { return x.id === id; })[0]; if (!w) return; w.branch = br; save(); toast(t('saved')); }
function delWh(id) {
  if (D.warehouses.length < 2) return;
  var used = D.invoices.some(function (i) { return (i.items || []).some(function (it) { return it.wh === id; }); }) ||
    (D.transfers || []).some(function (t0) { return t0.from === id || t0.to === id; });
  if (used) { alert(t('delRef')); return; }
  D.warehouses = D.warehouses.filter(function (x) { return x.id !== id; }); save(); setView();
}
function setLang(l) { lang = l; D.lang = l; save(); setLangUI(); if (window.SanadFaq) SanadFaq.setLang(l); render(); }
function upLogo(file) {
  if (!file) return;
  var r = new FileReader();
  r.onload = function () { D.co.logo = r.result; save(); setView(); };
  r.readAsDataURL(file);
}
function appVer() {
  var s = [].slice.call(document.scripts).map(function (x) { return x.src; }).filter(function (x) { return x.indexOf('app.js') >= 0; })[0] || '';
  var m = String(s).match(/[?&]v=(\d+)/);
  return m ? ('v' + m[1]) : '';
}
function backupCounts(d) {
  var c = {};
  ['invoices', 'expenses', 'products', 'clients', 'suppliers', 'journals', 'vouchers', 'returns', 'quotes', 'docs', 'rents', 'employees', 'payrolls', 'payments', 'assets', 'bank'].forEach(function (k) { c[k] = (d && Array.isArray(d[k])) ? d[k].length : 0; });
  c.settings = (d && d.co) ? 1 : 0;
  return c;
}
function exportBackup() {
  try { localStorage.setItem('sanad_last_backup', today()); } catch (e) {}
  var payload = { app: 'sanad', appVersion: appVer(), exportedAt: new Date().toISOString(), company: CID, email: MYEMAIL, counts: backupCounts(D), data: D };
  dlJson(payload, 'sanad-backup-' + safeName((D.co && D.co.name) || MYEMAIL || 'company') + '-' + today() + '.json');
  if (window.Roles) Roles.log(lang === 'ar' ? 'نسخة احتياطية' : 'Backup', 'export');
}
function parseBackup(text) {
  var x = JSON.parse(text);
  var d = (x && x.data && Array.isArray(x.data.invoices)) ? x.data : x;
  if (!d || typeof d !== 'object' || !Array.isArray(d.invoices)) throw new Error('bad');
  return { data: d, counts: backupCounts(d), exportedAt: (x && x.exportedAt) || '', appVersion: (x && x.appVersion) || '' };
}
function applyBackup(d) {
  D = normalize(d);
  save(); render();
}
async function restoreFile(file) {
  if (!file) return;
  var r = new FileReader();
  r.onload = async function () {
    var p;
    try { p = parseBackup(r.result); } catch (e) { alert(t('badFile')); return; }
    var ar = lang === 'ar';
    var lines = [
      (ar ? 'الملف فيه:' : 'The file contains:'),
      (ar ? 'فواتير: ' : 'Invoices: ') + p.counts.invoices + ' · ' + (ar ? 'مشتريات/مصروفات: ' : 'Expenses: ') + p.counts.expenses,
      (ar ? 'أصناف: ' : 'Items: ') + p.counts.products + ' · ' + (ar ? 'عملاء: ' : 'Customers: ') + p.counts.clients + ' · ' + (ar ? 'موردين: ' : 'Suppliers: ') + p.counts.suppliers,
      (ar ? 'قيود: ' : 'Journals: ') + p.counts.journals + ' · ' + (ar ? 'سندات: ' : 'Vouchers: ') + p.counts.vouchers,
      (ar ? 'مستندات: ' : 'Documents: ') + p.counts.docs + ' · ' + (ar ? 'إيجارات: ' : 'Rentals: ') + p.counts.rents,
      p.exportedAt ? ((ar ? 'تاريخ النسخة: ' : 'Backup date: ') + String(p.exportedAt).slice(0, 10)) : '',
      '',
      (ar ? 'الاستيراد هيمسح بيانات الشركة الحالية ويحط مكانها بيانات الملف. متأكد؟' : 'Import replaces the current company data with the file. Continue?')
    ].filter(Boolean).join('\n');
    if (!(await uiConfirm(lines))) return;
    try { applyBackup(p.data); alert(ar ? 'تم استرجاع النسخة' : 'Backup restored'); }
    catch (e) { alert(t('badFile')); }
  };
  r.readAsText(file);
}
function aboutView() {
  var ar = lang === 'ar', lastB = '';
  try { lastB = localStorage.getItem('sanad_last_backup') || ''; } catch (e) {}
  $('#app').innerHTML = head(ar ? 'حول ومساعدة' : 'About and help', '<button class="btn s sm" onclick="go(\'home\')">‹ ' + t('home') + '</button>') +
    '<div class="card"><h3>' + (ar ? 'نسخة احتياطية' : 'Backup') + '</h3>' +
    '<div class="hint">' + (ar ? 'النسخة بتنزّل ملف واحد فيه كل بيانات الشركة: فواتير، مشتريات، مصروفات، قيود، أصناف، عملاء، موردين، مستندات، إيجارات، وإعدادات. احتفظ بالملف على جهازك أو في بريدك.' : 'The backup downloads one file with all company data: invoices, purchases, expenses, journals, items, customers, suppliers, documents, rentals and settings. Keep it on your device or email it to yourself.') + '</div>' +
    '<div class="row" style="margin-top:8px"><button class="btn" onclick="exportBackup()">' + (ar ? 'تنزيل نسخة كاملة' : 'Download full backup') + '</button>' +
    '<label class="btn s" style="margin:0">' + (ar ? 'استيراد نسخة' : 'Import backup') + '<input type="file" accept=".json,application/json" style="display:none" onchange="restoreFile(this.files[0])"></label></div>' +
    '<div class="hint" style="margin-top:6px">' + (ar ? 'آخر نسخة اتنزلت: ' : 'Last backup downloaded: ') + (lastB ? esc(lastB) : (ar ? 'لسه مفيش' : 'none yet')) + '</div></div>' +
    '<div class="card"><h3>' + (ar ? 'تثبيت البرنامج على الموبايل' : 'Install on your phone') + '</h3>' +
    '<div class="hint">' + (ar ? 'أندرويد (كروم): افتح الموقع ← قائمة النقاط الثلاث ← «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».' : 'Android (Chrome): open the site, tap the three dots, then "Install app" or "Add to Home screen".') + '</div>' +
    '<div class="hint">' + (ar ? 'آيفون (سفاري): زر المشاركة ← «إضافة إلى الشاشة الرئيسية».' : 'iPhone (Safari): share button, then "Add to Home Screen".') + '</div>' +
    '<div class="hint">' + (ar ? 'بعد التثبيت بيفتح زي أي تطبيق، ويشتغل أوفلاين في القراءة.' : 'After installing it opens like any app, and reads work offline.') + '</div></div>' +
    '<div class="card"><h3>' + (ar ? 'النسخة والدعم' : 'Version and support') + '</h3>' +
    '<div class="hint">' + (ar ? 'الإصدار: ' : 'Version: ') + esc(appVer() || '—') + '</div>' +
    (D.co && D.co.support ? '<div class="hint">' + (ar ? 'واتساب الدعم: ' : 'Support WhatsApp: ') + '<a dir="ltr" href="https://wa.me/' + esc(String(D.co.support).replace(/\D/g, '')) + '" target="_blank" rel="noopener">' + esc(D.co.support) + '</a></div>' : '') +
    '<div class="hint">' + (ar ? 'سند برنامج محاسبة سعودي — مش منظومة فوترة إلكترونية معتمدة من الهيئة، والفاتورة المطبوعة مبسطة.' : 'SANAD is accounting software — not a ZATCA-certified e-invoicing system.') + '</div></div>';
}


/* ================= المحاسبة: قيود، أستاذ، ميزان، قوائم ================= */
var ACC = {
  '1000': { ar: 'الصندوق', en: 'Cash', t: 'asset' },
  '1010': { ar: 'البنك', en: 'Bank', t: 'asset' },
  '1100': { ar: 'العملاء', en: 'Accounts receivable', t: 'asset' },
  '1200': { ar: 'المخزون', en: 'Inventory', t: 'asset' },
  '1120': { ar: 'سلف الموظفين', en: 'Employee advances', t: 'asset' },
  '2110': { ar: 'ضريبة المدخلات', en: 'Input VAT', t: 'asset' },
  '2000': { ar: 'الموردون', en: 'Accounts payable', t: 'liab' },
  '2100': { ar: 'ضريبة المخرجات', en: 'Output VAT', t: 'liab' },
  '2130': { ar: 'تأمينات اجتماعية مستحقة', en: 'GOSI payable', t: 'liab' },
  '2140': { ar: 'رواتب مستحقة', en: 'Salaries payable', t: 'liab' },
  '3000': { ar: 'رأس المال / أرصدة افتتاحية', en: 'Capital / opening', t: 'eq' },
  '3100': { ar: 'الأرباح المحتجزة', en: 'Retained earnings', t: 'eq' },
  '4000': { ar: 'المبيعات', en: 'Sales', t: 'rev' },
  '5000': { ar: 'تكلفة المبيعات', en: 'Cost of sales', t: 'exp' },
  '5900': { ar: 'فروق جرد المخزون', en: 'Inventory adjustments', t: 'exp' },
  '1300': { ar: 'الأصول الثابتة', en: 'Fixed assets', t: 'asset' },
  '1310': { ar: 'مجمع إهلاك الأصول', en: 'Accumulated depreciation', t: 'asset' },
  '6100': { ar: 'الرواتب والأجور', en: 'Salaries and wages', t: 'exp' },
  '6200': { ar: 'مصروف الإهلاك', en: 'Depreciation expense', t: 'exp' },
  '6300': { ar: 'خسائر استبعاد أصول', en: 'Loss on asset disposal', t: 'exp' },
  '4900': { ar: 'أرباح بيع أصول', en: 'Gain on asset disposal', t: 'rev' },
  '6150': { ar: 'تأمينات صاحب العمل', en: 'Employer GOSI', t: 'exp' }
};
function expAcc(cat) {
  var cats = catsList(), i = cats.indexOf(cat);
  if (i < 0) i = 8;
  var code = '61' + String(i + 1).padStart(2, '0');
  ACC[code] = ACC[code] || { ar: cat, en: (I.en.cats[i] || cat), t: 'exp' };
  return code;
}
function ccName(id) { var c = (D.costCenters || []).filter(function (x) { return x.id === id; })[0]; return c ? c.name : ''; }
function ccOptions(sel) {
  return '<option value="">' + t('ccNone') + '</option>' + (D.costCenters || []).map(function (c) {
    return '<option value="' + c.id + '"' + (c.id === sel ? ' selected' : '') + '>' + esc(c.name) + '</option>';
  }).join('');
}
function addCC() {
  var el = $('#ccn'), v = el ? (el.value || '').trim() : '';
  if (!v) return;
  D.costCenters.push({ id: uid(), name: v });
  save(); accView('cc');
}
async function delCC(id) {
  if (!confirm(t('confirmDel'))) return;
  D.costCenters = D.costCenters.filter(function (c) { return c.id !== id; });
  save(); accView('cc');
}
function ccReport(from, to) {
  var E = entries(from, to), m = {};
  function row(k) { if (!m[k]) m[k] = { id: k, rev: 0, exp: 0 }; return m[k]; }
  E.forEach(function (e) {
    var k = e.cc || '';
    e.lines.forEach(function (l) {
      var tp = (ACC[l.acc] || {}).t;
      if (tp === 'rev') row(k).rev = n(row(k).rev + n(l.cr) - n(l.dr));
      else if (tp === 'exp') row(k).exp = n(row(k).exp + n(l.dr) - n(l.cr));
    });
  });
  return Object.keys(m).map(function (k) {
    var r = m[k]; r.name = k ? (ccName(k) || k) : t('ccNone'); r.net = n(r.rev - r.exp); return r;
  }).sort(function (a, b) { return b.net - a.net; });
}
function accName(code) { var a = ACC[code]; return a ? (lang === 'ar' ? a.ar : a.en) : code; }
function cashAcc(method) {
  var m = String(method || '');
  if (m === t('cash') || /نقد|cash/i.test(m)) return '1000';
  return '1010';
}
function isCredit(method) { return /آجل|اجل|credit|on account/i.test(String(method || '')); }
function hasForeignOpen() {
  return (D.invoices || []).some(function (i) { return fxOf(i) !== 1 && remOf(i) > 0.004; });
}
function baseCur() { return (D.co && D.co.cur) || 'SAR'; }
function fxOf(i) {
  var c = i && i.cur;
  if (!c || c === baseCur()) return 1;
  var r = n(i.fx);
  return r > 0 ? r : 1;
}
function curLabel(i) { return (i && i.cur && i.cur !== baseCur()) ? i.cur : baseCur(); }
function entries(from, to) {
  var out = [], calc = stockCalc();
  function push(date, ref, desc, lines, cc) {
    var L = lines.filter(function (l) { return n(l.dr) || n(l.cr); });
    if (!L.length) return;
    out.push({ date: date, ref: ref, desc: desc, lines: L, cc: cc || '' });
  }
  var cashOpen = n(D.co.cashOpen);
  if (cashOpen) push('2000-01-01', '', t('openingM') + ' — ' + t('cashOpen'), [{ acc: '1000', dr: cashOpen }, { acc: '3000', cr: cashOpen }]);
  D.products.forEach(function (p) {
    var val = n(n(p.open) * n(p.openCost || p.buy));
    if (val) push(p.openDate || '2000-01-01', '', t('openingM') + ': ' + p.name, [{ acc: '1200', dr: val }, { acc: '3000', cr: val }]);
  });
  D.invoices.forEach(function (i) {
    var T = tot(i), key = i.type === 'S' ? 'clients' : 'suppliers', who = partyName(key, i.party);
    var X = fxOf(i);                      /* العملة الأجنبية بتترحّل بالعملة الوظيفية بسعر يوم الفاتورة (IAS 21) */
    if (i.type === 'S') {
      push(i.date, i.no, t('saleInv') + ' — ' + who, [{ acc: '1100', dr: n(T.total * X) }, { acc: '4000', cr: n(T.sub * X) }, { acc: '2100', cr: n(T.vat * X) }], i.cc);
      var cost = 0;
      (i.items || []).forEach(function (it, idx) { cost += n(calc.cost[i.id + '|' + idx] || 0); });
      cost = n(cost);
      if (cost) push(i.date, i.no, t('cost') + ' — ' + i.no, [{ acc: '5000', dr: cost }, { acc: '1200', cr: cost }], i.cc);
    } else {
      push(i.date, i.no, t('purchInv') + ' — ' + who, [{ acc: '1200', dr: n(T.sub * X) }, { acc: '2110', dr: n(T.vat * X) }, { acc: '2000', cr: n(T.total * X) }], i.cc);
    }
    // المدفوع على الفاتورة نفسها: بينزل على الخزنة/البنك حسب طريقة الدفع
    var pd = n(n(i.paid || 0) * X);
    if (pd > 0) {
      var ca = cashAcc(i.pm);
      if (i.type === 'S') push(i.date, i.no, t('paid') + ' — ' + (i.pm || '') + ' — ' + who, [{ acc: ca, dr: pd }, { acc: '1100', cr: pd }], i.cc);
      else push(i.date, i.no, t('paid') + ' — ' + (i.pm || '') + ' — ' + who, [{ acc: '2000', dr: pd }, { acc: ca, cr: pd }], i.cc);
    }
  });
  D.expenses.forEach(function (e) {
    var a = n(e.amt), v = e.vat ? n(a * vatR()) : 0;
    push(e.date, '', t('expL') + ' — ' + e.cat + (e.desc ? ' ' + e.desc : ''), [{ acc: expAcc(e.cat), dr: a }, { acc: '2110', dr: v }, { acc: '1000', cr: n(a + v) }], e.cc);
  });
  D.payments.forEach(function (pm) {
    var inv = D.invoices.find(function (x) { return x.id == pm.invId; }); if (!inv) return;
    var ca = cashAcc(pm.method);
    if (inv.type === 'S') push(pm.date, inv.no, t('collect') + ' — ' + partyName('clients', inv.party), [{ acc: ca, dr: n(pm.amt) }, { acc: '1100', cr: n(pm.amt) }]);
    else push(pm.date, inv.no, t('pay') + ' — ' + partyName('suppliers', inv.party), [{ acc: '2000', dr: n(pm.amt) }, { acc: ca, cr: n(pm.amt) }]);
  });
  D.adj.forEach(function (a) {
    var p = D.products.find(function (x) { return x.id == a.pid; }); if (!p) return;
    var val = n(calc.cost['adj|' + a.id] || 0);
    if (!val) return;
    if (a.qty > 0) push(a.date, '', t('adjustM') + ': ' + p.name, [{ acc: '1200', dr: val }, { acc: '5900', cr: val }]);
    else push(a.date, '', t('adjustM') + ': ' + p.name, [{ acc: '5900', dr: -val }, { acc: '1200', cr: -val }]);
  });
  (D.notes || []).forEach(function (nt) {
    var NT = noteTot(nt), whoN = partyName(nt.type === 'CN' ? 'clients' : 'suppliers', nt.party);
    if (nt.type === 'CN') push(nt.date, nt.no, noteLabel(nt.type) + ' - ' + whoN, [{ acc: '4000', dr: NT.sub }, { acc: '2100', dr: NT.vat }, { acc: '1100', cr: NT.total }], nt.cc);
    else push(nt.date, nt.no, noteLabel(nt.type) + ' - ' + whoN, [{ acc: '2000', dr: NT.total }, { acc: '1200', cr: NT.sub }, { acc: '2110', cr: NT.vat }], nt.cc);
  });
  (D.returns || []).forEach(function (r) {
    var T = retTot(r), who = partyName(r.type === 'SR' ? 'clients' : 'suppliers', r.party);
    var cost = 0;
    (r.items || []).forEach(function (it, idx) { cost = n(cost + n(calc.cost['ret|' + r.id + '|' + idx] || 0)); });
    if (r.type === 'SR') {
      push(r.date, r.no, t('srL') + ' - ' + who, [{ acc: '4000', dr: T.sub }, { acc: '2100', dr: T.vat }, { acc: '1100', cr: T.total }], r.cc);
      if (cost) push(r.date, r.no, t('cost') + ' - ' + r.no, [{ acc: '1200', dr: cost }, { acc: '5000', cr: cost }], r.cc);
    } else {
      push(r.date, r.no, t('prL') + ' - ' + who, [{ acc: '2000', dr: T.total }, { acc: '1200', cr: T.sub }, { acc: '2110', cr: T.vat }], r.cc);
    }
  });
  (D.vouchers || []).forEach(function (v) {
    var a = n(v.amt); if (!a) return;
    var ca = cashAcc(v.pm), acc2 = v.acc || (v.type === 'RV' ? '1100' : '2000');
    if (v.type === 'RV') push(v.date, v.no, t('rv') + ' - ' + (v.desc || accName(acc2)), [{ acc: ca, dr: a }, { acc: acc2, cr: a }], v.cc);
    else push(v.date, v.no, t('pv') + ' - ' + (v.desc || accName(acc2)), [{ acc: acc2, dr: a }, { acc: ca, cr: a }], v.cc);
  });
  (D.journals || []).forEach(function (j) {
    var jcc = (j.lines || []).map(function (l) { return l.cc || ''; }).filter(Boolean);
    var jone = (jcc.length && jcc.every(function (x) { return x === jcc[0]; })) ? jcc[0] : '';
    push(j.date, j.no, j.desc || t('jvManual'), (j.lines || []).map(function (l) { return { acc: l.acc, dr: n(l.dr), cr: n(l.cr) }; }), jone);
  });
  if (window.Payroll) out = out.concat(Payroll.entries());
  out.sort(function (a, b) { return a.date.localeCompare(b.date); });
  return out.filter(function (e) { return (!from || e.date >= from) && (!to || e.date <= to); });
}
function tb(to) {
  var bal = {}, E = entries(null, to);
  E.forEach(function (e) {
    e.lines.forEach(function (l) {
      bal[l.acc] = bal[l.acc] || { dr: 0, cr: 0 };
      bal[l.acc].dr = n(bal[l.acc].dr + n(l.dr));
      bal[l.acc].cr = n(bal[l.acc].cr + n(l.cr));
    });
  });
  var rows = Object.keys(bal).sort().map(function (k) {
    return { code: k, name: accName(k), type: (ACC[k] || {}).t || 'exp', dr: bal[k].dr, cr: bal[k].cr, bal: n(bal[k].dr - bal[k].cr) };
  });
  return { rows: rows, dr: n(rows.reduce(function (a, r) { return a + r.dr; }, 0)), cr: n(rows.reduce(function (a, r) { return a + r.cr; }, 0)) };
}
function pl(from, to) {
  var rev = [], exp = [], E = entries(from, to);
  var m = {};
  E.forEach(function (e) {
    e.lines.forEach(function (l) {
      var t2 = (ACC[l.acc] || {}).t;
      if (t2 !== 'rev' && t2 !== 'exp') return;
      m[l.acc] = m[l.acc] || { dr: 0, cr: 0 };
      m[l.acc].dr = n(m[l.acc].dr + n(l.dr)); m[l.acc].cr = n(m[l.acc].cr + n(l.cr));
    });
  });
  Object.keys(m).forEach(function (k) {
    var r = { code: k, name: accName(k), amt: n(m[k].cr - m[k].dr) };
    if ((ACC[k] || {}).t === 'rev') rev.push(r); else exp.push({ code: k, name: accName(k), amt: n(m[k].dr - m[k].cr) });
  });
  var R = n(rev.reduce(function (a, r) { return a + r.amt; }, 0));
  var C = n(exp.filter(function (x) { return x.code === '5000'; }).reduce(function (a, r) { return a + r.amt; }, 0));
  var X = n(exp.filter(function (x) { return x.code !== '5000'; }).reduce(function (a, r) { return a + r.amt; }, 0));
  return { rev: rev, exp: exp, R: R, C: C, X: X, gross: n(R - C), net: n(R - C - X) };
}
function bs(to) {
  var T = tb(to), a = 0, l = 0, eq = 0, rows = [];
  T.rows.forEach(function (r) {
    if (r.type === 'asset') a = n(a + r.bal);
    else if (r.type === 'liab') l = n(l - r.bal);
    else if (r.type === 'eq') eq = n(eq - r.bal);
  });
  var p = pl(null, to);
  eq = n(eq + p.net);
  return { assets: a, liab: l, equity: eq, profit: p.net, rows: T.rows, diff: n(a - l - eq) };
}
function cashFlow(from, to) {
  var E = entries(from, to), inC = 0, outC = 0, rows = [];
  E.forEach(function (e) {
    var cashLines = e.lines.filter(function (l) { return l.acc === '1000' || l.acc === '1010'; });
    if (!cashLines.length) return;
    var net = n(cashLines.reduce(function (a, l) { return a + n(l.dr) - n(l.cr); }, 0));
    if (net > 0) inC = n(inC + net); else outC = n(outC - net);
    rows.push({ date: e.date, desc: e.desc, amt: net });
  });
  return { rows: rows, inC: inC, outC: outC, net: n(inC - outC) };
}
function vatReturn(month) {
  var from = month + '-01', to = month + '-31';
  var out = 0, inp = 0, outBase = 0, inpBase = 0, exVat = 0, exBase = 0;
  D.invoices.forEach(function (i) {
    if (i.date < from || i.date > to) return;
    var T = tot(i);
    if (i.type === 'S') { out = n(out + T.vat); outBase = n(outBase + T.sub); }
    else { inp = n(inp + T.vat); inpBase = n(inpBase + T.sub); }
  });
  D.expenses.forEach(function (e) {
    if (e.date < from || e.date > to) return;
    if (e.vat) { var v = n(n(e.amt) * vatR()); exVat = n(exVat + v); exBase = n(exBase + n(e.amt)); }
  });
  return { from: from, to: to, out: out, outBase: outBase, inp: n(inp + exVat), inpBase: n(inpBase + exBase), net: n(out - inp - exVat) };
}

function plCash(from, to) {
  var rec = 0, sup = 0;
  D.payments.forEach(function (pm) {
    var inv = D.invoices.find(function (x) { return x.id == pm.invId; }); if (!inv) return;
    if (pm.date < from || pm.date > to) return;
    if (inv.type === 'S') rec = n(rec + n(pm.amt)); else sup = n(sup + n(pm.amt));
  });
  D.invoices.forEach(function (i) {
    if (!n(i.paid) || i.date < from || i.date > to) return;
    if (i.type === 'S') rec = n(rec + n(i.paid)); else sup = n(sup + n(i.paid));
  });
  var ex = 0;
  D.expenses.forEach(function (e) { if (e.date >= from && e.date <= to) ex = n(ex + n(e.amt) * (e.vat ? 1 + vatR() : 1)); });
  return { rec: rec, sup: sup, ex: ex, net: n(rec - sup - ex) };
}

/* ---------- accounting UI ---------- */
var accSub = 'tb';
var FXR = {};                       /* أسعار الإقفال اللي بيدخلها المستخدم لكل عملة */
function fxGroups() {
  var g = {};
  (D.invoices || []).forEach(function (i) {
    var X = fxOf(i);
    if (X === 1) return;
    var rem = remOf(i);
    if (!(rem > 0.004)) return;
    var k = i.cur + '|' + i.type + '|' + i.party;
    if (!g[k]) g[k] = { cur: i.cur, type: i.type, party: i.party, f: 0, b: 0, X: X };
    g[k].f = n(g[k].f + rem);
    g[k].b = n(g[k].b + rem * X);
  });
  return Object.keys(g).map(function (k) { return g[k]; }).sort(function (a, b) { return b.b - a.b; });
}
function fxPostAsk() {
  if (!confirm(lang === 'ar' ? 'تسجيل قيد فروق العملة؟' : 'Post the FX entry?')) return;
  fxRevalue(true);
}
function fxRevalue(apply) {
  var G = fxGroups(), lines = [], byCur = {};
  G.forEach(function (x) {
    var R = n(FXR[x.cur]);
    if (!(R > 0)) return;
    var nb = n(x.f * R), diff = n(nb - x.b);
    if (Math.abs(diff) < 0.01) return;
    var isRecv = x.type === 'S';
    if (isRecv) {
      if (diff > 0) { lines.push({ acc: '1100', dr: diff }); lines.push({ acc: '4950', cr: diff }); }
      else { lines.push({ acc: '6900', dr: -diff }); lines.push({ acc: '1100', cr: -diff }); }
    } else {
      if (diff > 0) { lines.push({ acc: '6900', dr: diff }); lines.push({ acc: '2000', cr: diff }); }
      else { lines.push({ acc: '2000', dr: -diff }); lines.push({ acc: '4950', cr: -diff }); }
    }
    byCur[x.cur] = n((byCur[x.cur] || 0) + diff);
  });
  if (!apply || !lines.length) return { lines: lines, byCur: byCur };
  ACC['6900'] = ACC['6900'] || { ar: 'خسائر فروق عملة', en: 'FX loss', t: 'exp' };
  ACC['4950'] = ACC['4950'] || { ar: 'أرباح فروق عملة', en: 'FX gain', t: 'rev' };
  D.seq.JV = (D.seq.JV || 0) + 1;
  D.journals.push({
    id: uid(), no: 'JV-' + String(D.seq.JV).padStart(4, '0'), date: today(), ts: nowISO(),
    desc: (lang === 'ar' ? 'إعادة تقييم أرصدة عملات: ' : 'FX revaluation: ') + Object.keys(byCur).join(', '),
    lines: lines
  });
  save();
  if (window.Roles) Roles.log(lang === 'ar' ? 'فروق عملة' : 'FX revaluation', Object.keys(byCur).join(', '));
  accView('fx');
  toast(lang === 'ar' ? 'اتسجل قيد فروق العملة' : 'FX revaluation posted');
}
function accView(sub) {
  if (sub) accSub = sub;
  var P = per();
  var tabsHtml = [['tb', t('trialBal')], ['is', t('income')], ['bs', t('balanceSheet')], ['cf', t('cashFlow')], ['jv', t('journal')], ['led', t('ledger')], ['cc', t('costCenters')], ['vat', t('vatMonth')], ['fx', lang === 'ar' ? 'فروق العملة' : 'FX revaluation']]
    .map(function (x) { return '<button class="chip ' + (accSub === x[0] ? 'on' : '') + '" onclick="accView(\'' + x[0] + '\')">' + x[1] + '</button>'; }).join(' ');
  var body = '';
  if (accSub === 'tb') {
    var T = tb(P.to);
    body = '<div class="card"><div class="tw"><table><tr><th>' + t('code') + '</th><th>' + t('account') + '</th><th>' + t('debit') + '</th><th>' + t('credit') + '</th></tr>' +
      T.rows.map(function (r) { return '<tr><td>' + r.code + '</td><td>' + esc(r.name) + '</td><td class="amt">' + (r.dr ? f(r.dr) : '') + '</td><td class="amt">' + (r.cr ? f(r.cr) : '') + '</td></tr>'; }).join('') +
      '<tr><td></td><td><b>' + t('total') + '</b></td><td class="amt"><b>' + f(T.dr) + '</b></td><td class="amt"><b>' + f(T.cr) + '</b></td></tr></table></div>' +
      '<div class="hint">' + (Math.abs(T.dr - T.cr) < 0.01 ? '✓ ' + t('balanced') : '✗ ' + t('notBalanced') + ' ' + f(T.dr - T.cr)) + '</div></div>';
  } else if (accSub === 'is') {
    var p = pl(P.from, P.to), cash = ui.cashBasis;
    var accHtml = '<div class="card"><div class="row"><button class="chip ' + (!cash ? 'on' : '') + '" onclick="ui.cashBasis=0;accView()">' + t('accrualBasis') + '</button>' +
      '<button class="chip ' + (cash ? 'on' : '') + '" onclick="ui.cashBasis=1;accView()">' + t('cashBasis') + '</button></div></div>';
    if (cash) {
      var c = plCash(P.from, P.to);
      body = accHtml + '<div class="card"><h3>' + t('income') + ' · ' + t('cashBasis') + ' · ' + P.from + ' → ' + P.to + '</h3><table>' +
        '<tr><td>' + t('recvCash') + '</td><td class="amt">' + f(c.rec) + '</td></tr>' +
        '<tr><td>' + t('paidSup') + '</td><td class="amt">(' + f(c.sup) + ')</td></tr>' +
        '<tr><td>' + t('expPaid') + '</td><td class="amt">(' + f(c.ex) + ')</td></tr>' +
        '<tr><td><b>' + t('cashProfit') + '</b></td><td class="amt"><b class="' + (c.net >= 0 ? 'pos' : 'neg') + '">' + f(c.net) + '</b></td></tr></table>' +
        '<div class="hint">' + t('cashNote') + '</div></div>';
    } else {
      var cogsRows = p.exp.filter(function (r) { return r.code === '5000'; });
      var othRows = p.exp.filter(function (r) { return r.code !== '5000'; });
      body = accHtml + '<div class="card"><h3>' + t('income') + ' · ' + P.from + ' → ' + P.to + '</h3><table>' +
      p.rev.map(function (r) { return '<tr><td>' + esc(r.name) + '</td><td class="amt">' + f(r.amt) + '</td></tr>'; }).join('') +
      cogsRows.map(function (r) { return '<tr><td>' + esc(r.name) + '</td><td class="amt">(' + f(r.amt) + ')</td></tr>'; }).join('') +
      '<tr><td><b>' + t('gross') + '</b></td><td class="amt"><b>' + f(p.gross) + '</b></td></tr>' +
      othRows.map(function (r) { return '<tr><td>' + esc(r.name) + '</td><td class="amt">(' + f(r.amt) + ')</td></tr>'; }).join('') +
      '<tr><td><b>' + t('profit') + '</b></td><td class="amt"><b class="' + (p.net >= 0 ? 'pos' : 'neg') + '">' + f(p.net) + '</b></td></tr></table></div>';
    }
  } else if (accSub === 'bs') {
    var b = bs(P.to);
    body = '<div class="card"><h3>' + t('balanceSheet') + ' · ' + P.to + '</h3><table>' +
      '<tr><td><b>' + t('assets') + '</b></td><td class="amt"><b>' + f(b.assets) + '</b></td></tr>' +
      b.rows.filter(function (r) { return r.type === 'asset'; }).map(function (r) { return '<tr><td>&nbsp;&nbsp;' + esc(r.name) + '</td><td class="amt">' + f(r.bal) + '</td></tr>'; }).join('') +
      '<tr><td><b>' + t('liab') + '</b></td><td class="amt"><b>' + f(b.liab) + '</b></td></tr>' +
      b.rows.filter(function (r) { return r.type === 'liab'; }).map(function (r) { return '<tr><td>&nbsp;&nbsp;' + esc(r.name) + '</td><td class="amt">' + f(-r.bal) + '</td></tr>'; }).join('') +
      '<tr><td><b>' + t('equity') + '</b></td><td class="amt"><b>' + f(b.equity) + '</b></td></tr>' +
      '<tr><td>&nbsp;&nbsp;' + t('retained') + '</td><td class="amt">' + f(b.profit) + '</td></tr>' +
      '<tr><td><b>' + t('liabEq') + '</b></td><td class="amt"><b>' + f(n(b.liab + b.equity)) + '</b></td></tr></table>' +
      '<div class="hint">' + (Math.abs(b.diff) < 0.02 ? '✓ ' + t('balanced') : '✗ ' + t('notBalanced') + ' ' + f(b.diff)) + '</div></div>';
  } else if (accSub === 'cf') {
    var c = cashFlow(P.from, P.to);
    body = '<div class="card"><h3>' + t('cashFlow') + ' · ' + P.from + ' → ' + P.to + '</h3><table>' +
      '<tr><td>' + t('cashIn') + '</td><td class="amt pos">' + f(c.inC) + '</td></tr>' +
      '<tr><td>' + t('cashOut') + '</td><td class="amt neg">(' + f(c.outC) + ')</td></tr>' +
      '<tr><td><b>' + t('cashNet') + '</b></td><td class="amt"><b>' + f(c.net) + '</b></td></tr></table>' +
      '<div class="tw" style="margin-top:8px"><table><tr><th>' + t('date') + '</th><th>' + t('desc') + '</th><th>' + t('amount') + '</th></tr>' +
      c.rows.map(function (r) { return '<tr><td>' + esc(r.date) + '</td><td>' + esc(r.desc) + '</td><td class="amt ' + (r.amt >= 0 ? 'pos' : 'neg') + '">' + f(r.amt) + '</td></tr>'; }).join('') + '</table></div></div>';
  } else if (accSub === 'jv') {
    var E = entries(P.from, P.to);
    body = '<div class="card">' + (E.map(function (e) {
      return '<div style="border-bottom:1px solid #eef2f6;padding:8px 0"><div class="row between"><b>' + esc(e.date) + ' · ' + esc(e.ref) + '</b><small>' + esc(e.desc) + '</small></div>' +
        '<table class="jv" style="margin-top:4px"><tr><th>' + t('account') + '</th><th>' + t('debit') + '</th><th>' + t('credit') + '</th></tr>' + e.lines.map(function (l) {
          return '<tr><td>' + esc(accName(l.acc)) + '</td><td class="amt dr">' + (n(l.dr) ? f(l.dr) : '') + '</td><td class="amt cr">' + (n(l.cr) ? f(l.cr) : '') + '</td></tr>';
        }).join('') + '</table></div>';
    }).join('') || '<div class="empty">' + t('noData') + '</div>') + '</div>';
  } else if (accSub === 'led') {
    var codes = Object.keys(ACC).sort();
    var sel = ui.acc || '1100';
    var E2 = entries(null, P.to), rows = [], bal = 0;
    E2.forEach(function (e) {
      e.lines.forEach(function (l) {
        if (l.acc !== sel) return;
        bal = n(bal + n(l.dr) - n(l.cr));
        rows.push({ date: e.date, ref: e.ref, desc: e.desc, dr: n(l.dr), cr: n(l.cr), bal: bal });
      });
    });
    body = '<div class="card"><label>' + t('account') + '</label><select onchange="ui.acc=this.value;accView()">' +
      codes.map(function (c) { return '<option value="' + c + '"' + (c === sel ? ' selected' : '') + '>' + c + ' — ' + esc(accName(c)) + '</option>'; }).join('') + '</select>' +
      '<div class="tw"><table><tr><th>' + t('date') + '</th><th>' + t('ref') + '</th><th>' + t('desc') + '</th><th>' + t('debit') + '</th><th>' + t('credit') + '</th><th>' + t('balance') + '</th></tr>' +
      rows.map(function (r) { return '<tr><td>' + esc(r.date) + '</td><td>' + esc(r.ref) + '</td><td>' + esc(r.desc) + '</td><td class="amt">' + (r.dr ? f(r.dr) : '') + '</td><td class="amt">' + (r.cr ? f(r.cr) : '') + '</td><td class="amt">' + f(r.bal) + '</td></tr>'; }).join('') +
      '</table></div></div>';
  } else if (accSub === 'cc') {
    var cr = ccReport(P.from, P.to);
    body = '<div class="card">' + secT(t('costCenters')) +
      '<div class="row"><input id="ccn" placeholder="' + t('ccName') + '"><button class="btn sm" onclick="addCC()">' + t('addExp') + '</button></div>' +
      '<div class="row" style="flex-wrap:wrap;gap:6px;margin-top:8px">' +
        ((D.costCenters || []).map(function (c) { return '<span class="pill">' + esc(c.name) + ' <b style="cursor:pointer" onclick="delCC(\'' + c.id + '\')">×</b></span>'; }).join('') || '<span class="hint">' + t('noData') + '</span>') +
      '</div></div>' +
      '<div class="card"><div class="tw"><table><tr><th>' + t('costCenters') + '</th><th>' + t('ccRev') + '</th><th>' + t('ccExp') + '</th><th>' + t('ccNet') + '</th></tr>' +
        (cr.map(function (r) {
          return '<tr><td>' + esc(r.name) + '</td><td class="amt">' + (r.rev ? f(r.rev) : '') + '</td><td class="amt">' + (r.exp ? f(r.exp) : '') + '</td><td class="amt ' + (r.net >= 0 ? 'pos' : 'neg') + '">' + f(r.net) + '</td></tr>';
        }).join('') || '<tr><td colspan="4" class="empty">' + t('noData') + '</td></tr>') +
      '</table></div><div class="hint">' + t('ccHint') + '</div></div>';
  } else if (accSub === 'fx') {
    ACC['6900'] = ACC['6900'] || { ar: 'خسائر فروق عملة', en: 'FX loss', t: 'exp' };
    ACC['4950'] = ACC['4950'] || { ar: 'أرباح فروق عملة', en: 'FX gain', t: 'rev' };
    var G = fxGroups();
    if (!G.length) {
      body = '<div class="card"><div class="empty">' + (lang === 'ar'
        ? 'مفيش أرصدة مفتوحة بعملة أجنبية. سوّ فاتورة بعملة غير ' + baseCur() + ' الأول.'
        : 'No open foreign currency balances yet.') + '</div></div>';
    } else {
      var curs = [];
      G.forEach(function (x) { if (curs.indexOf(x.cur) < 0) curs.push(x.cur); });
      var prev = fxRevalue(false);
      body = '<div class="card"><h3>' + (lang === 'ar' ? 'إعادة تقييم أرصدة العملات' : 'FX revaluation') + '</h3>' +
        '<div class="hint">' + (lang === 'ar'
          ? 'الأرصدة المفتوحة بالعملة الأجنبية بتتقاس بسعر الإقفال في نهاية الفترة (IAS 21)، والفرق بيروح ربح أو خسارة فروق عملة.'
          : 'Open foreign balances are retranslated at the closing rate (IAS 21); the difference goes to FX gain or loss.') + '</div>' +
        '<div class="grid" style="margin-top:8px">' + curs.map(function (c) {
          return '<div><label>' + esc(c) + ' — ' + (lang === 'ar' ? 'سعر الإقفال' : 'Closing rate') + '</label>' +
            '<input type="number" step="any" inputmode="decimal" value="' + (FXR[c] || '') + '" onchange="FXR[\'' + c + '\']=this.value;accView(\'fx\')"></div>';
        }).join('') + '</div>' +
        '<div class="tw" style="margin-top:10px"><table><tr><th>' + (lang === 'ar' ? 'الطرف' : 'Party') + '</th><th>' + (lang === 'ar' ? 'النوع' : 'Type') + '</th><th>' + (lang === 'ar' ? 'العملة' : 'Cur') + '</th><th>' + (lang === 'ar' ? 'المفتوح' : 'Open') + '</th><th>' + (lang === 'ar' ? 'بالعملة الأساسية' : 'In base') + '</th><th>' + (lang === 'ar' ? 'الفرق' : 'Diff') + '</th></tr>' +
        G.map(function (x) {
          var R = n(FXR[x.cur]), nb = R > 0 ? n(x.f * R) : null, df = nb === null ? null : n(nb - x.b);
          return '<tr><td>' + esc(partyName(x.type === 'S' ? 'clients' : 'suppliers', x.party)) + '</td>' +
            '<td>' + (x.type === 'S' ? (lang === 'ar' ? 'لنا' : 'Recv') : (lang === 'ar' ? 'علينا' : 'Pay')) + '</td>' +
            '<td>' + esc(x.cur) + '</td><td class="amt">' + f(x.f) + '</td><td class="amt">' + f(x.b) + '</td>' +
            '<td class="amt" style="color:' + (df === null ? '' : (df >= 0 ? '#0b7a4b' : '#b00020')) + '">' + (df === null ? '—' : f(df)) + '</td></tr>';
        }).join('') + '</table></div>' +
        (prev.lines.length ? '<button class="btn" style="margin-top:10px" onclick="fxPostAsk()">' + (lang === 'ar' ? 'تسجيل قيد فروق العملة' : 'Post FX entry') + '</button>'
          : '<div class="hint" style="margin-top:8px">' + (lang === 'ar' ? 'أدخل سعر الإقفال لكل عملة عشان يظهر الفرق.' : 'Enter a closing rate to see the difference.') + '</div>') +
        '</div>';
    }
  } else if (accSub === 'vat') {
    var mo = ui.month || today().slice(0, 7);
    body = vatFormHTML(mo);
  }
  $('#app').innerHTML = head(t('accounting')) + (accSub === 'jv' ? journalsAnalytics() : '') +
    '<div class="card noprint"><div class="row"><div><label>' + t('from') + '</label><input type="date" value="' + P.from + '" onchange="per().from=this.value;accView()"></div>' +
    '<div><label>' + t('to') + '</label><input type="date" value="' + P.to + '" onchange="per().to=this.value;accView()"></div></div></div>' +
    '<div class="row" style="margin-bottom:8px;overflow-x:auto;flex-wrap:nowrap">' + tabsHtml + '</div>' +
    '<div class="row" style="margin-bottom:8px"><button class="btn sm" onclick="vouchersView(\'RV\')">' + t('vouchers') + '</button>' +
    '<button class="btn s sm" onclick="newJournal()">' + t('jvNew') + '</button>' +
    '<button class="btn s sm" onclick="go(\'assets\')">' + (lang === 'ar' ? 'الأصول الثابتة' : 'Fixed assets') + '</button>' + '</div>' + body +
    (accSub === 'tb' ? fyCard() : '');
  setTimeout(function () { var on = document.querySelector('#app .chip.on'); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'center' }); }, 30);
}



/* ---------- إقرار ضريبة القيمة المضافة بالشكل الرسمي ---------- */
function vatMan(month) {
  D.vatMan = D.vatMan || {};
  var m = D.vatMan[month] || {};
  return { exports: n(m.exports), exemptSales: n(m.exemptSales), exemptPurch: n(m.exemptPurch), importVat: n(m.importVat), adj: n(m.adj) };
}
function vatManSet(k, v) {
  var month = ui.month || today().slice(0, 7);
  D.vatMan = D.vatMan || {};
  D.vatMan[month] = D.vatMan[month] || {};
  D.vatMan[month][k] = n(v);
  save(); accView('vat');
}
function vatReturnFull(month) {
  var from = month + '-01', to = month + '-31';
  var r = { stdBase: 0, stdVat: 0, zeroBase: 0, expBase: 0, exmBase: 0,
            pStdBase: 0, pStdVat: 0, pZeroBase: 0, pImpVat: 0, pExmBase: 0, adj: 0 };
  function addSale(sub, vat, isReturn) {
    var s = isReturn ? -1 : 1;
    if (n(vat) > 0) { r.stdBase = n(r.stdBase + s * n(sub)); r.stdVat = n(r.stdVat + s * n(vat)); }
    else r.zeroBase = n(r.zeroBase + s * n(sub));
  }
  D.invoices.forEach(function (i) {
    if (i.date < from || i.date > to) return;
    var T = tot(i);
    if (i.type === 'S') addSale(T.sub, T.vat, false);
    else { if (n(T.vat) > 0) { r.pStdBase = n(r.pStdBase + T.sub); r.pStdVat = n(r.pStdVat + T.vat); } else r.pZeroBase = n(r.pZeroBase + T.sub); }
  });
  (D.returns || []).forEach(function (x) {
    if (x.date < from || x.date > to) return;
    var T = retTot(x);
    if (x.type === 'SR') addSale(T.sub, T.vat, true);
    else { r.pStdBase = n(r.pStdBase - T.sub); r.pStdVat = n(r.pStdVat - T.vat); }
  });
  (D.notes || []).forEach(function (x) {
    if (x.date < from || x.date > to) return;
    var T = noteTot(x);
    if (x.type === 'CN') addSale(T.sub, T.vat, true);
    else { r.pStdBase = n(r.pStdBase - T.sub); r.pStdVat = n(r.pStdVat - T.vat); }
  });
  D.expenses.forEach(function (e) {
    if (e.date < from || e.date > to) return;
    if (e.vat) { r.pStdBase = n(r.pStdBase + n(e.amt)); r.pStdVat = n(r.pStdVat + n(n(e.amt) * vatR())); }
  });
  var man = vatMan(month);
  r.expBase = man.exports; r.exmBase = man.exemptSales; r.pExmBase = man.exemptPurch;
  r.pImpVat = man.importVat; r.adj = man.adj;
  r.totalSales = n(r.stdBase + r.zeroBase + r.expBase + r.exmBase);
  r.totalPurch = n(r.pStdBase + r.pZeroBase + r.pExmBase);
  r.outVat = n(r.stdVat);
  r.inpVat = n(r.pStdVat + r.pImpVat);
  r.net = n(r.outVat - r.inpVat + r.adj);
  return r;
}
function vatFormHTML(month) {
  var ar = lang === 'ar', v = vatReturnFull(month), man = vatMan(month);
  var row = function (label, base, vat, opts) {
    opts = opts || {};
    return '<tr><td' + (opts.ind ? ' style="padding-inline-start:22px"' : '') + '>' + label + '</td>' +
      '<td class="amt">' + (base === null ? '' : f(base)) + '</td>' +
      '<td class="amt">' + (vat === null ? '' : f(vat)) + '</td></tr>';
  };
  var inp = function (k, val) {
    return '<input type="number" step="any" style="width:110px;margin:0;text-align:end" value="' + n(val) + '" onchange="vatManSet(\'' + k + '\',this.value)">';
  };
  return '<div class="card"><label>' + t('monthL') + '</label><input type="month" value="' + month + '" onchange="ui.month=this.value;accView(\'vat\')">' +
    '<div class="tw"><table><tr><th>' + (ar ? 'البيان' : 'Item') + '</th><th>' + (ar ? 'المبلغ' : 'Amount') + '</th><th>' + (ar ? 'الضريبة' : 'VAT') + '</th></tr>' +
    '<tr><td colspan="3" style="background:#f4f7fa"><b>' + (ar ? '١ — المبيعات' : '1 — Sales') + '</b></td></tr>' +
    row((ar ? 'مبيعات بالسعر الأساسي ١٥٪' : 'Standard rated sales'), v.stdBase, v.stdVat, { ind: 1 }) +
    row((ar ? 'مبيعات بالسعر الصفري' : 'Zero-rated sales'), v.zeroBase, null, { ind: 1 }) +
    '<tr><td style="padding-inline-start:22px">' + (ar ? 'الصادرات' : 'Exports') + '</td><td class="amt">' + inp('exports', man.exports) + '</td><td></td></tr>' +
    '<tr><td style="padding-inline-start:22px">' + (ar ? 'مبيعات معفاة' : 'Exempt sales') + '</td><td class="amt">' + inp('exemptSales', man.exemptSales) + '</td><td></td></tr>' +
    row((ar ? 'إجمالي المبيعات' : 'Total sales'), v.totalSales, v.outVat) +
    '<tr><td colspan="3" style="background:#f4f7fa"><b>' + (ar ? '٢ — المشتريات والمصروفات' : '2 — Purchases and expenses') + '</b></td></tr>' +
    row((ar ? 'مشتريات بالسعر الأساسي' : 'Standard rated purchases'), v.pStdBase, v.pStdVat, { ind: 1 }) +
    row((ar ? 'مشتريات بالسعر الصفري' : 'Zero-rated purchases'), v.pZeroBase, null, { ind: 1 }) +
    '<tr><td style="padding-inline-start:22px">' + (ar ? 'ضريبة الاستيراد المدفوعة' : 'Import VAT paid') + '</td><td class="amt"></td><td class="amt">' + inp('importVat', man.importVat) + '</td></tr>' +
    '<tr><td style="padding-inline-start:22px">' + (ar ? 'مشتريات معفاة' : 'Exempt purchases') + '</td><td class="amt">' + inp('exemptPurch', man.exemptPurch) + '</td><td></td></tr>' +
    row((ar ? 'إجمالي المشتريات' : 'Total purchases'), v.totalPurch, v.inpVat) +
    '<tr><td colspan="3" style="background:#f4f7fa"><b>' + (ar ? '٣ — الصافي' : '3 — Net') + '</b></td></tr>' +
    '<tr><td style="padding-inline-start:22px">' + (ar ? 'تعديلات (+/-)' : 'Adjustments (+/-)') + '</td><td class="amt">' + inp('adj', man.adj) + '</td><td></td></tr>' +
    '<tr><td><b>' + (ar ? 'صافي الضريبة المستحقة' : 'Net VAT due') + '</b></td><td></td><td class="amt"><b class="' + (v.net >= 0 ? 'neg' : 'pos') + '">' + f(v.net) + '</b></td></tr>' +
    '</table></div>' +
    '<div class="hint">' + (v.net >= 0 ? (ar ? 'مستحق للمصلحة' : 'Payable') : (ar ? 'مسترد أو رصيد دائن' : 'Refundable')) +
    ' · ' + (ar ? 'المبيعات والمشتريات الصفرية والمعفاة بتتقرأ من الفواتير، والخانات اللي بتتكتب يدوي بتتحفظ لكل شهر.' : 'Zero-rated and exempt come from invoices; manual boxes are saved per month.') + '</div>' +
    '<div class="row" style="margin-top:8px"><button class="btn s sm" onclick="printVat()">' + t('printRep') + '</button></div></div>';
}

/* ---------- إشعارات دائن ومدين (مستندات مستقلة بترقيمها) ---------- */
var NOTE = null;
function noteTot(nn) {
  var sub = n(nn.sub), vat = n(nn.vat);
  return { sub: sub, vat: vat, total: n(sub + vat) };
}
function noteLabel(type) { return type === 'CN' ? (lang === 'ar' ? 'إشعار دائن' : 'Credit note') : (lang === 'ar' ? 'إشعار مدين' : 'Debit note'); }
function notesView(type) {
  type = type || 'CN';
  var ar = lang === 'ar';
  var L = (D.notes || []).filter(function (x) { return x.type === type; })
    .sort(function (a, b) { return String(b.date + (b.ts || '')).localeCompare(String(a.date + (a.ts || ''))); });
  var tot = L.reduce(function (s, x) { return n(s + noteTot(x).total); }, 0);
  $('#app').innerHTML = head(ar ? 'الإشعارات' : 'Notes',
    '<button class="btn s sm" onclick="go(\'sales\')">‹ ' + t('back') + '</button>') +
    '<div class="row" style="margin-bottom:8px"><button class="chip ' + (type === 'CN' ? 'on' : '') + '" onclick="notesView(\'CN\')">' + (ar ? 'إشعار دائن (عميل)' : 'Credit note') + '</button>' +
    '<button class="chip ' + (type === 'DN' ? 'on' : '') + '" onclick="notesView(\'DN\')">' + (ar ? 'إشعار مدين (مورد)' : 'Debit note') + '</button></div>' +
    '<div class="card"><div class="row between"><b>' + noteLabel(type) + '</b>' +
    '<button class="btn sm" onclick="newNote(\'' + type + '\')">+ ' + (ar ? 'إشعار جديد' : 'New note') + '</button></div>' +
    '<div class="hint" style="margin-top:6px">' + (ar ? 'عدد ' : 'Count ') + L.length + ' · ' + (ar ? 'الإجمالي ' : 'Total ') + f(tot) + '</div></div>' +
    (L.length ? '<div class="card" style="padding:0"><div class="mlist">' + L.map(function (x) {
      var T = noteTot(x);
      return '<div class="mrow"><div class="mrow-main"><b>' + esc(x.no) + '</b>' +
        '<div class="hint">' + esc(x.date) + ' · ' + esc(partyName(x.type === 'CN' ? 'clients' : 'suppliers', x.party)) + (x.invNo ? (' · ' + (ar ? 'فاتورة ' : 'invoice ') + esc(x.invNo)) : '') + '</div></div>' +
        '<span class="amt">' + f(T.total) + '</span>' +
        '<div class="row" style="gap:6px"><button class="btn s sm" onclick="editNote(\'' + x.id + '\')">' + t('edit') + '</button>' +
        '<button class="btn s sm" onclick="printNote(\'' + x.id + '\')">' + (ar ? 'طباعة' : 'Print') + '</button>' +
        '<button class="btn d sm" onclick="delNote(\'' + x.id + '\')">×</button></div></div>';
    }).join('') + '</div></div>' : '<div class="card"><div class="empty">' + (ar ? 'مفيش إشعارات' : 'No notes yet') + '</div></div>');
}
function newNote(type) {
  NOTE = { id: uid(), type: type || 'CN', no: '', date: today(), party: '', reason: '', sub: 0, vat: 0, invNo: '', cc: '', ts: '' };
  noteForm();
}
function editNote(id) {
  var x = (D.notes || []).filter(function (n2) { return n2.id === id; })[0]; if (!x) return;
  NOTE = JSON.parse(JSON.stringify(x)); noteForm();
}
function noteForm() {
  var ar = lang === 'ar', d = NOTE, T = noteTot(d);
  var parties = d.type === 'CN' ? (D.clients || []) : (D.suppliers || []);
  var vatRate = n((D.co && D.co.vatRate) || VATD) * 100;
  $('#app').innerHTML = head(noteLabel(d.type) + (d.no ? ' · ' + d.no : ''), '<button class="btn s sm" onclick="notesView(\'' + d.type + '\')">‹ ' + t('back') + '</button>') +
    '<div class="card"><div class="grid"><div><label>' + (ar ? 'التاريخ' : 'Date') + '</label><input type="date" value="' + esc(d.date) + '" onchange="NOTE.date=this.value"></div>' +
    '<div><label>' + (d.type === 'CN' ? (ar ? 'العميل' : 'Customer') : (ar ? 'المورد' : 'Supplier')) + '</label><select onchange="NOTE.party=this.value">' +
    '<option value="">—</option>' + parties.map(function (p) { return '<option value="' + p.id + '"' + (p.id === d.party ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select></div></div>' +
    '<label>' + (ar ? 'السبب' : 'Reason') + '</label><input value="' + esc(d.reason) + '" onchange="NOTE.reason=this.value">' +
    '<div class="grid"><div><label>' + (ar ? 'رقم الفاتورة المرتبطة (اختياري)' : 'Linked invoice (optional)') + '</label><input value="' + esc(d.invNo || '') + '" onchange="NOTE.invNo=this.value"></div>' +
    '<div><label>' + (ar ? 'مركز التكلفة' : 'Cost center') + '</label><select onchange="NOTE.cc=this.value">' + ccOptions(d.cc) + '</select></div></div>' +
    '<div class="grid"><div><label>' + (ar ? 'المبلغ قبل الضريبة' : 'Amount before VAT') + '</label><input type="number" step="any" value="' + n(d.sub) + '" onchange="NOTE.sub=this.value;NOTE.vat=n(this.value*' + (vatRate / 100) + ');noteForm()"></div>' +
    '<div><label>' + (ar ? 'الضريبة' : 'VAT') + '</label><input type="number" step="any" value="' + n(d.vat) + '" onchange="NOTE.vat=this.value;noteForm()"></div></div>' +
    '<div class="hint" style="margin-top:8px">' + (ar ? 'الإجمالي: ' : 'Total: ') + '<b>' + f(T.total) + '</b></div></div>' +
    '<div class="card" style="position:sticky;bottom:0;border-top:2px solid #0b2d5a"><button class="btn" style="width:100%" onclick="saveNote()">' + t('save') + '</button></div>';
}
function saveNote() {
  if (window.Roles && !Roles.guard('write')) return;
  var ar = lang === 'ar', d = NOTE, T = noteTot(d);
  if (!d.party) return toast(ar ? 'اختار الطرف' : 'Pick the party');
  if (T.sub <= 0) return toast(ar ? 'اكتب مبلغ صحيح' : 'Enter a valid amount');
  if (!d.no) {
    D.seq = D.seq || {};
    D.seq[d.type] = n(D.seq[d.type]) + 1;
    d.no = d.type + '-' + String(D.seq[d.type]).padStart(4, '0');
  }
  if (!d.ts) d.ts = nowISO();
  var o = JSON.parse(JSON.stringify(d));
  var i = (D.notes || []).findIndex(function (x) { return x.id === d.id; });
  D.notes = D.notes || [];
  if (i >= 0) D.notes[i] = o; else D.notes.push(o);
  if (window.Roles) Roles.log(noteLabel(o.type), o.no + ' — ' + f(T.total));
  save(); var tp = o.type; NOTE = null; notesView(tp);
  toast(ar ? 'اتحفظ ' + o.no : 'Saved ' + o.no);
}
async function delNote(id) {
  if (!(await uiConfirm(t('confirmDel')))) return;
  var x = (D.notes || []).filter(function (n2) { return n2.id === id; })[0];
  D.notes = (D.notes || []).filter(function (n2) { return n2.id !== id; });
  if (window.Roles && x) Roles.log(t('del'), x.no);
  save(); notesView(x ? x.type : 'CN');
}
function printNote(id) {
  var x = (D.notes || []).filter(function (n2) { return n2.id === id; })[0]; if (!x) return;
  var ar = lang === 'ar', T = noteTot(x), c = D.co || {};
  var who = partyName(x.type === 'CN' ? 'clients' : 'suppliers', x.party);
  var pa = document.getElementById('printArea');
  if (!pa) return;
  pa.innerHTML = '<div style="padding:18px;font-family:inherit" dir="' + (ar ? 'rtl' : 'ltr') + '">' +
    '<div style="display:flex;justify-content:space-between;align-items:flex-start">' +
    '<div><b style="font-size:18px">' + esc(c.name || '') + '</b><div style="font-size:12px">' + esc(c.addr || '') + '</div>' +
    (c.vat ? '<div style="font-size:12px">' + (ar ? 'الرقم الضريبي: ' : 'VAT no: ') + esc(c.vat) + '</div>' : '') + '</div>' +
    '<div style="text-align:end"><b>' + noteLabel(x.type) + '</b><div dir="ltr">' + esc(x.no) + '</div><div>' + esc(x.date) + '</div></div></div>' +
    '<hr><div style="margin:8px 0"><b>' + (ar ? 'الطرف: ' : 'Party: ') + '</b>' + esc(who) + '</div>' +
    (x.reason ? '<div style="margin:4px 0"><b>' + (ar ? 'السبب: ' : 'Reason: ') + '</b>' + esc(x.reason) + '</div>' : '') +
    (x.invNo ? '<div style="margin:4px 0"><b>' + (ar ? 'الفاتورة: ' : 'Invoice: ') + '</b>' + esc(x.invNo) + '</div>' : '') +
    '<table style="width:100%;border-collapse:collapse;margin-top:10px"><tr><th style="border:1px solid #ccc;padding:6px;text-align:start">' + (ar ? 'البيان' : 'Description') + '</th><th style="border:1px solid #ccc;padding:6px">' + (ar ? 'المبلغ' : 'Amount') + '</th></tr>' +
    '<tr><td style="border:1px solid #ccc;padding:6px">' + (ar ? 'قيمة الإشعار قبل الضريبة' : 'Amount before VAT') + '</td><td style="border:1px solid #ccc;padding:6px;text-align:end">' + f(T.sub) + '</td></tr>' +
    '<tr><td style="border:1px solid #ccc;padding:6px">' + (ar ? 'ضريبة القيمة المضافة' : 'VAT') + '</td><td style="border:1px solid #ccc;padding:6px;text-align:end">' + f(T.vat) + '</td></tr>' +
    '<tr><td style="border:1px solid #ccc;padding:6px"><b>' + (ar ? 'الإجمالي' : 'Total') + '</b></td><td style="border:1px solid #ccc;padding:6px;text-align:end"><b>' + f(T.total) + '</b></td></tr></table></div>';
  window.print();
}

/* ---------- إقفال السنة المالية وترحيل أرصدة الافتتاح ---------- */
function fyClosedTo() { return (D.fy && D.fy.closedTo) ? String(D.fy.closedTo) : ''; }
function fyBalances(fromExclusive, to) {
  var bal = {};
  entries(null, to).forEach(function (e) {
    if (fromExclusive && String(e.date) <= fromExclusive) return;
    e.lines.forEach(function (l) {
      var t = (ACC[l.acc] || {}).t;
      if (t !== 'rev' && t !== 'exp') return;
      bal[l.acc] = n((bal[l.acc] || 0) + n(l.dr) - n(l.cr));
    });
  });
  return bal;
}
function fyPreview(to) {
  var b = fyBalances(fyClosedTo(), to), net = 0, cnt = 0;
  Object.keys(b).forEach(function (k) { net = n(net - b[k]); if (Math.abs(b[k]) > 0.005) cnt++; });
  return { net: net, accounts: cnt };
}
function fyCard() {
  var ar = lang === 'ar';
  var def = (today().slice(0, 4)) + '-12-31';
  var pv = fyPreview(def);
  return '<div class="card"><h3>' + (ar ? 'إقفال السنة المالية' : 'Close the financial year') + '</h3>' +
    '<div class="hint">' + (ar
      ? 'بيقفل حسابات الإيرادات والمصروفات ويحوّل صافي الربح لحساب الأرباح المحتجزة (3100). أرصدة الأصول والالتزامات بتترحّل تلقائي كأرصدة افتتاحية للسنة الجديدة.'
      : 'Closes revenue and expense accounts and moves the net result to retained earnings (3100). Assets and liabilities carry forward automatically as opening balances.') + '</div>' +
    (fyClosedTo() ? '<div class="hint">' + (ar ? 'آخر إقفال: ' : 'Last closed: ') + '<b>' + esc(fyClosedTo()) + '</b></div>' : '') +
    '<label>' + (ar ? 'تاريخ نهاية السنة' : 'Year end date') + '</label>' +
    '<input id="fy_to" type="date" value="' + def + '" onchange="fyShowPreview(this.value)">' +
    '<div id="fy_prev" class="hint" style="margin-top:6px"></div>' +
    '<div class="row" style="margin-top:8px"><button class="btn" onclick="fyClose()">' + (ar ? 'إقفال السنة' : 'Close the year') + '</button></div></div>';
}
function fyShowPreview(to) {
  var el = document.getElementById('fy_prev'); if (!el) return;
  var pv = fyPreview(to);
  var ar = lang === 'ar';
  el.innerHTML = (ar ? 'هيتقفل ' : 'Will close ') + pv.accounts + (ar ? ' حساب، وصافي ' : ' accounts, net ') +
    '<b>' + f(pv.net) + '</b> ' + (ar ? (pv.net >= 0 ? '(ربح → دائن الأرباح المحتجزة)' : '(خسارة → مدين الأرباح المحتجزة)') : (pv.net >= 0 ? '(profit → retained earnings)' : '(loss → retained earnings)'));
}
async function fyClose() {
  if (window.Roles && !Roles.guard('write')) return;
  var ar = lang === 'ar';
  var to = ((document.getElementById('fy_to') || {}).value || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(to)) return toast(ar ? 'اختار تاريخ صحيح' : 'Pick a valid date');
  var from = fyClosedTo();
  if (from && to <= from) return toast(ar ? 'التاريخ لازم يكون بعد آخر إقفال (' + from + ')' : 'Date must be after the last close');
  var b = fyBalances(from, to), lines = [], net = 0;
  Object.keys(b).sort().forEach(function (k) {
    var v = n(b[k]);
    if (Math.abs(v) < 0.005) return;
    net = n(net - v);
    if (v < 0) lines.push({ acc: k, dr: n(-v), cr: 0 });   /* إيراد: نقفله بالمدين */
    else lines.push({ acc: k, dr: 0, cr: v });             /* مصروف: نقفله بالدائن */
  });
  if (!lines.length) return toast(ar ? 'مفيش أرصدة إيرادات أو مصروفات للإقفال' : 'Nothing to close');
  lines.push({ acc: '3100', dr: net < 0 ? n(-net) : 0, cr: net > 0 ? net : 0 });
  if (!(await uiConfirm(ar ? 'إقفال السنة حتى ' + to + '؟ هيتعمل قيد إقفال ومش هيتعدل.' : 'Close the year up to ' + to + '?'))) return;
  D.seq = D.seq || {}; D.seq.JV = n(D.seq.JV) + 1;
  D.journals.push({ id: uid(), no: 'JV-' + String(D.seq.JV).padStart(4, '0'), date: to, ts: nowISO(),
    desc: (ar ? 'قيد إقفال السنة المالية ' : 'Year-end closing ') + to, lines: lines });
  D.fy = D.fy || {};
  D.fy.closedTo = to;
  D.fy.closes = (D.fy.closes || []).concat([{ to: to, at: nowISO(), net: net }]);
  if (window.Roles) Roles.log(ar ? 'إقفال سنة' : 'Year closed', to + ' — ' + f(net));
  save(); accView('tb');
  toast(ar ? 'اتقفلت السنة حتى ' + to : 'Year closed up to ' + to);
}

function printVat() {
  var mo = ui.month || today().slice(0, 7), v = vatReturnFull(mo), ar = lang === 'ar';
  var rw = function (a, b, c, b2) { return '<tr><td>' + a + '</td><td>' + (b === null ? '' : f(b)) + '</td><td>' + (c === null ? '' : f(c)) + '</td></tr>'; };
  $('#printArea').innerHTML = '<div class="doc" dir="' + (ar ? 'rtl' : 'ltr') + '"><h2>' + esc(D.co.name || '') + ' — ' + (ar ? 'إقرار ضريبة القيمة المضافة' : 'VAT return') + '</h2>' +
    '<div class="small">' + (ar ? 'الفترة' : 'Period') + ': ' + mo + (D.co.vat ? ' · ' + (ar ? 'الرقم الضريبي' : 'VAT no') + ': ' + esc(D.co.vat) : '') + (D.co.cr ? ' · ' + (ar ? 'السجل التجاري' : 'CR') + ': ' + esc(D.co.cr) : '') + '</div>' +
    '<table><tr><th>' + (ar ? 'البيان' : 'Item') + '</th><th>' + (ar ? 'المبلغ' : 'Amount') + '</th><th>' + (ar ? 'الضريبة' : 'VAT') + '</th></tr>' +
    '<tr><td colspan="3"><b>' + (ar ? '١ — المبيعات' : '1 — Sales') + '</b></td></tr>' +
    rw((ar ? 'مبيعات بالسعر الأساسي' : 'Standard rated sales'), v.stdBase, v.stdVat) +
    rw((ar ? 'مبيعات بالسعر الصفري' : 'Zero-rated sales'), v.zeroBase, null) +
    rw((ar ? 'الصادرات' : 'Exports'), v.expBase, null) +
    rw((ar ? 'مبيعات معفاة' : 'Exempt sales'), v.exmBase, null) +
    rw('<b>' + (ar ? 'إجمالي المبيعات' : 'Total sales') + '</b>', v.totalSales, v.outVat) +
    '<tr><td colspan="3"><b>' + (ar ? '٢ — المشتريات والمصروفات' : '2 — Purchases') + '</b></td></tr>' +
    rw((ar ? 'مشتريات بالسعر الأساسي' : 'Standard rated purchases'), v.pStdBase, v.pStdVat) +
    rw((ar ? 'مشتريات بالسعر الصفري' : 'Zero-rated purchases'), v.pZeroBase, null) +
    rw((ar ? 'ضريبة الاستيراد المدفوعة' : 'Import VAT paid'), null, v.pImpVat) +
    rw((ar ? 'مشتريات معفاة' : 'Exempt purchases'), v.pExmBase, null) +
    rw('<b>' + (ar ? 'إجمالي المشتريات' : 'Total purchases') + '</b>', v.totalPurch, v.inpVat) +
    rw((ar ? 'تعديلات' : 'Adjustments'), null, v.adj) +
    rw('<b>' + (ar ? 'صافي الضريبة المستحقة' : 'Net VAT due') + '</b>', null, v.net) +
    '</table><div class="small" style="margin-top:10px">' + (ar ? 'طُبع من سند — ' : 'Printed from Sanad — ') + today() + '</div></div>';
  window.print();
}
/* ================= السندات (قبض/صرف) + قيود اليومية اليدوية ================= */
function tafqeet(num) {
  var x = Math.floor(Math.abs(n(num)));
  if (!x) return lang === 'ar' ? 'صفر' : '0';
  var ones = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة', 'عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];
  var tens = ['', '', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
  var hund = ['', 'مائة', 'مائتان', 'ثلاثمائة', 'أربعمائة', 'خمسمائة', 'ستمائة', 'سبعمائة', 'ثمانمائة', 'تسعمائة'];
  function g3(v) {
    var out = [], h = Math.floor(v / 100), r = v % 100;
    if (h) out.push(hund[h]);
    if (r) {
      if (r < 20) out.push(ones[r]);
      else { var u = r % 10, tt = Math.floor(r / 10); if (u) out.push(ones[u]); out.push(tens[tt]); }
    }
    return out.join(' و');
  }
  var parts = [], rest = x;
  [[1000000000, 'مليار', 'ملياران', 'مليارات'], [1000000, 'مليون', 'مليونان', 'ملايين'], [1000, 'ألف', 'ألفان', 'آلاف']].forEach(function (g) {
    var c = Math.floor(rest / g[0]); rest = rest % g[0];
    if (!c) return;
    if (c === 1) parts.push(g[1]);
    else if (c === 2) parts.push(g[2]);
    else if (c <= 10) parts.push(g3(c) + ' ' + g[3]);
    else parts.push(g3(c) + ' ' + g[1]);
  });
  if (rest) parts.push(g3(rest));
  return parts.join(' و');
}
function curWords() {
  var c = String(cur() || '').toUpperCase();
  var m = { SAR: 'ريال', EGP: 'جنيه', AED: 'درهم', KWD: 'دينار', QAR: 'ريال قطري', BHD: 'دينار بحريني', OMR: 'ريال عماني', JOD: 'دينار أردني', USD: 'دولار', EUR: 'يورو' };
  return m[c] || cur();
}
function amtWords(v) {
  var a = n(v), int = Math.floor(Math.abs(a)), cents = Math.round((Math.abs(a) - int) * 100);
  if (lang !== 'ar') return f(a) + ' ' + cur();
  var s = tafqeet(int) + ' ' + curWords();
  if (cents) s += ' و' + tafqeet(cents) + ' هللة';
  return s;
}
function voucherAcc(type, partyId) {
  if (type === 'RV') return '1100';
  return partyId ? '2000' : '2000';
}
function vouchersView(type) {
  type = type === 'PV' ? 'PV' : 'RV';
  var L = (D.vouchers || []).filter(function (v) { return v.type === type; }).sort(function (a, b) { return (b.date + (b.ts || '')).localeCompare(a.date + (a.ts || '')); });
  var tot2 = L.reduce(function (a, v) { return n(a + n(v.amt)); }, 0);
  var rows = L.map(function (v) {
    var who = v.party ? partyName(v.type === 'RV' ? 'clients' : 'suppliers', v.party) : (v.desc || accName(v.acc));
    return '<div class="li" onclick="editVoucher(\'' + v.id + '\')"><div class="t"><b>' + esc(v.no) + ' · ' + esc(who) + '</b>' +
      '<small><span dir="ltr">' + esc(v.date) + '</span> · ' + esc(v.pm || '') + ' · ' + esc(accName(v.acc)) + '</small></div>' +
      '<div class="amt">' + f(v.amt) + '</div></div>';
  }).join('');
  $('#app').innerHTML = vouchersAnalytics(type) + head(t('vouchers'),
    '<button class="btn sm" onclick="newVoucher(\'' + type + '\')">' + t(type === 'RV' ? 'newRV' : 'newPV') + '</button>' +
    '<button class="btn s sm" onclick="accView(\'jv\')">‹ ' + t('back') + '</button>') +
    '<div class="row" style="margin-bottom:8px"><button class="chip ' + (type === 'RV' ? 'on' : '') + '" onclick="vouchersView(\'RV\')">' + t('rv') + '</button>' +
    '<button class="chip ' + (type === 'PV' ? 'on' : '') + '" onclick="vouchersView(\'PV\')">' + t('pv') + '</button></div>' +
    '<div class="card">' + (rows || '<div class="empty">' + t('noData') + '</div>') +
    (L.length ? '<div class="row between" style="margin-top:8px"><b>' + t('total') + '</b><b>' + f(tot2) + ' ' + esc(cur()) + '</b></div>' : '') + '</div>';
}
function newVoucher(type) {
  draft = { id: uid(), type: type === 'PV' ? 'PV' : 'RV', no: '', date: today(), ts: nowISO(), amt: '', pm: (D.co.payMethods || ['نقدي'])[0], party: '', acc: type === 'PV' ? '2000' : '1100', desc: '', ref: '' };
  voucherForm();
}
function editVoucher(id) {
  var v = (D.vouchers || []).filter(function (x) { return x.id == id; })[0]; if (!v) return;
  draft = JSON.parse(JSON.stringify(v)); draft.edit = 1; voucherForm();
}
function voucherForm() {
  var d = draft, isRV = d.type === 'RV';
  var methods = (D.co.payMethods || ['نقدي']).filter(function (m) { return !isCredit(m); });
  if (!methods.length) methods = ['نقدي'];
  var parties = isRV ? D.clients : D.suppliers;
  var codes = Object.keys(ACC).sort();
  $('#app').innerHTML = head((d.edit ? t('edit') : t('newI')) + ' · ' + t(isRV ? 'rv' : 'pv'),
    '<button class="btn s sm" onclick="vouchersView(\'' + d.type + '\')">‹ ' + t('back') + '</button>') +
    '<div class="card">' + secT(t(isRV ? 'rv' : 'pv')) +
      '<div class="grid"><div><label>' + t('voucherNo') + '</label><input value="' + esc(d.no) + '" placeholder="' + t('noAuto') + '" onchange="draft.no=this.value"></div>' +
      '<div><label>' + t('date') + '</label><input type="date" value="' + esc(d.date) + '" onchange="draft.date=this.value"></div></div>' +
      ((D.costCenters || []).length ? '<label>' + t('cc') + '</label><select onchange="draft.cc=this.value">' + ccOptions(d.cc) + '</select>' : '') +
      '<div class="grid"><div><label>' + t('amount') + '</label><input type="number" step="any" inputmode="decimal" value="' + (d.amt === '' ? '' : n(d.amt)) + '" oninput="draft.amt=this.value;voucherCalc()"></div>' +
      '<div><label>' + t('payM') + '</label><select onchange="draft.pm=this.value">' + methods.map(function (m) { return '<option' + (m === d.pm ? ' selected' : '') + '>' + esc(m) + '</option>'; }).join('') + '</select></div></div>' +
      '<div id="vwords" class="hint" style="margin:6px 0 10px"></div>' +
      '<label>' + t(isRV ? 'receivedFrom' : 'paidTo') + '</label><select onchange="draft.party=this.value;draft.acc=voucherAcc(draft.type,this.value);voucherForm()"><option value="">—</option>' +
        parties.map(function (p) { return '<option value="' + p.id + '"' + (p.id === d.party ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select>' +
      '<label>' + t('account') + '</label><select onchange="draft.acc=this.value">' +
        codes.map(function (c) { return '<option value="' + c + '"' + (c === d.acc ? ' selected' : '') + '>' + c + ' — ' + esc(accName(c)) + '</option>'; }).join('') + '</select>' +
      '<label>' + t('desc') + '</label><input value="' + esc(d.desc) + '" onchange="draft.desc=this.value">' +
      '<label>' + t('ref') + '</label><input value="' + esc(d.ref) + '" onchange="draft.ref=this.value">' +
    '</div>' +
    '<div class="card">' + secT(t('actions3')) +
      '<button class="btn" onclick="saveVoucher()">' + t('save') + '</button>' +
      (d.edit ? '<div class="row" style="margin-top:8px"><button class="btn s sm" onclick="printVoucher(\'' + d.id + '\',\'A4\')">' + t('print') + ' A4</button>' +
        '<button class="btn s sm" onclick="printVoucher(\'' + d.id + '\',\'A5\')">' + t('print') + ' A5</button>' +
        '<button class="btn d sm" onclick="delVoucher()">' + t('del') + '</button></div>' : '') +
    '</div>';
  voucherCalc();
}
function voucherCalc() {
  var el = $('#vwords'); if (!el) return;
  var a = n(draft.amt);
  el.textContent = a > 0 ? (t('only') + ' ' + amtWords(a) + ' ' + t('noOther')) : '';
}
function saveVoucher() {
  if (window.Roles && !Roles.guard('write')) return;
  var d = draft, a = n(d.amt);
  if (!a || a <= 0) return alert(t('needAmount'));
  if (!d.no) d.no = (d.type === 'RV' ? 'RV-' : 'PV-') + String(++D.seq[d.type]).padStart(4, '0');
  if (!d.ts) d.ts = nowISO();
  var o = JSON.parse(JSON.stringify(d)); delete o.edit;
  o.amt = a;
  var i = D.vouchers.findIndex(function (x) { return x.id == d.id; });
  if (i >= 0) D.vouchers[i] = o; else D.vouchers.push(o);
  if (window.Roles) Roles.log(Roles.T('actions').save, o.no);
  save(); var tp = o.type; draft = null; vouchersView(tp);
}
async function delVoucher() {
  if (!confirm(t('confirmDel'))) return;
  var tp = draft.type;
  D.vouchers = D.vouchers.filter(function (v) { return v.id != draft.id; });
  save(); draft = null; vouchersView(tp);
}
function voucherDoc(v, size) {
  size = (size || 'A4').toUpperCase();
  var isRV = v.type === 'RV';
  var who = v.party ? partyName(isRV ? 'clients' : 'suppliers', v.party) : '';
  var brand = D.co.logo ? '<img src="' + D.co.logo + '" alt="">' : '<div class="coname">' + esc(D.co.name || 'سند') + '</div>';
  var meta = [];
  if (D.co.vat) meta.push(t('coVat') + ': ' + esc(D.co.vat));
  if (D.co.cr) meta.push(t('coCr') + ': ' + esc(D.co.cr));
  if (D.co.phone) meta.push(esc(D.co.phone));
  if (D.co.addr) meta.push(esc(D.co.addr));
  return '<div class="doc ' + (size === 'A5' ? 'a5' : 'a4') + '" dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '">' +
    '<div class="dh"><div>' + brand + '<div class="small" style="margin-top:6px">' + meta.join('<br>') + '</div></div>' +
    '<div style="text-align:end"><h2>' + t(isRV ? 'rv' : 'pv') + '</h2><div class="small">' + t('voucherNo') + ': <b>' + esc(v.no) + '</b><br>' +
    t('date') + ': <span dir="ltr">' + esc(v.date) + '</span></div></div></div>' +
    '<table class="items"><tbody>' +
      '<tr><td style="width:34%"><b>' + t(isRV ? 'receivedFrom' : 'paidTo') + '</b></td><td>' + esc(who || '—') + '</td></tr>' +
      '<tr><td><b>' + t('amount') + '</b></td><td style="font-size:15px"><b>' + f(v.amt) + ' ' + esc(cur()) + '</b></td></tr>' +
      '<tr><td><b>' + t('amountWords') + '</b></td><td>' + esc(t('only') + ' ' + amtWords(v.amt) + ' ' + t('noOther')) + '</td></tr>' +
      '<tr><td><b>' + t('payM') + '</b></td><td>' + esc(v.pm || '') + '</td></tr>' +
      '<tr><td><b>' + t('account') + '</b></td><td>' + esc(v.acc ? (v.acc + ' — ' + accName(v.acc)) : '') + '</td></tr>' +
      (v.ref ? '<tr><td><b>' + t('ref') + '</b></td><td>' + esc(v.ref) + '</td></tr>' : '') +
      '<tr><td><b>' + t('desc') + '</b></td><td>' + esc(v.desc || '') + '</td></tr>' +
    '</tbody></table>' +
    '<div class="row between" style="margin-top:26px;gap:10px">' +
      '<div class="small" style="text-align:center;flex:1">' + t('preparedBy') + '<div style="margin-top:22px;border-top:1px solid #999">&nbsp;</div></div>' +
      '<div class="small" style="text-align:center;flex:1">' + t('receivedBy') + '<div style="margin-top:22px;border-top:1px solid #999">&nbsp;</div></div>' +
      '<div class="small" style="text-align:center;flex:1">' + t('approvedBy') + '<div style="margin-top:22px;border-top:1px solid #999">&nbsp;</div></div>' +
    '</div>' +
    '<div class="thanks">' + t('genBy') + '</div></div>';
}
function printVoucher(id, size) {
  var v = (D.vouchers || []).filter(function (x) { return x.id == id; })[0]; if (!v) return;
  size = (size || 'A4').toUpperCase();
  setPrintSize(size);
  $('#printArea').innerHTML = voucherDoc(v, size);
  window.print();
}

/* ---------- قيود اليومية اليدوية ---------- */
function journalsView() { accView('jv'); }
function newJournal() {
  draft = { id: uid(), no: '', date: today(), ts: nowISO(), desc: '', lines: [{ acc: '1000', dr: '', cr: '' }, { acc: '', dr: '', cr: '' }] };
  journalForm();
}
function editJournal(id) {
  var j = (D.journals || []).filter(function (x) { return x.id == id; })[0]; if (!j) return;
  draft = JSON.parse(JSON.stringify(j)); draft.edit = 1; journalForm();
}
function journalForm() {
  var d = draft, codes = Object.keys(ACC).sort();
  function opts(sel) { return '<option value="">—</option>' + codes.map(function (c) { return '<option value="' + c + '"' + (c === sel ? ' selected' : '') + '>' + c + ' — ' + esc(accName(c)) + '</option>'; }).join(''); }
  var rows = d.lines.map(function (l, i) {
    return '<div class="li" style="display:block"><div class="grid" style="grid-template-columns:1fr"><div><label>' + t('account') + '</label><select onchange="draft.lines[' + i + '].acc=this.value">' + opts(l.acc) + '</select></div></div>' +
      '<div class="grid"><div><label>' + t('debit') + '</label><input type="number" step="any" inputmode="decimal" value="' + (l.dr === '' ? '' : n(l.dr)) + '" oninput="draft.lines[' + i + '].dr=this.value;jvTotals()"></div>' +
      '<div><label>' + t('credit') + '</label><input type="number" step="any" inputmode="decimal" value="' + (l.cr === '' ? '' : n(l.cr)) + '" oninput="draft.lines[' + i + '].cr=this.value;jvTotals()"></div></div>' +
      ((D.costCenters || []).length ? '<label>' + t('cc') + '</label><select onchange="draft.lines[' + i + '].cc=this.value">' + ccOptions(l.cc) + '</select>' : '') +
      '<div class="row" style="justify-content:flex-end"><button class="btn d sm" onclick="jvDelLine(' + i + ')">' + t('del') + '</button></div></div>';
  }).join('');
  $('#app').innerHTML = head((d.edit ? t('edit') : t('newI')) + ' · ' + t('jvManual'),
    '<button class="btn s sm" onclick="accView(\'jv\')">‹ ' + t('back') + '</button>') +
    '<div class="card">' + secT(t('jvManual')) +
      '<div class="grid"><div><label>' + t('jvNo') + '</label><input value="' + esc(d.no) + '" placeholder="' + t('noAuto') + '" onchange="draft.no=this.value"></div>' +
      '<div><label>' + t('date') + '</label><input type="date" value="' + esc(d.date) + '" onchange="draft.date=this.value"></div></div>' +
      '<label>' + t('desc') + '</label><input value="' + esc(d.desc) + '" onchange="draft.desc=this.value">' +
    '</div>' +
    '<div class="card">' + secT(t('lines')) + rows +
      '<div class="row" style="margin-top:6px"><button class="btn s sm" onclick="jvAddLine()">+ ' + t('line') + '</button></div>' +
      '<div id="jvtot" class="hint" style="margin-top:8px"></div>' +
    '</div>' +
    '<div class="card"><button class="btn" onclick="saveJournal()">' + t('save') + '</button>' +
      (d.edit ? '<div class="row" style="margin-top:8px"><button class="btn s sm" onclick="printJournal(\'' + d.id + '\',\'A4\')">' + t('print') + ' A4</button>' +
        '<button class="btn s sm" onclick="printJournal(\'' + d.id + '\',\'A5\')">' + t('print') + ' A5</button>' +
        '<button class="btn d sm" onclick="delJournal()">' + t('del') + '</button></div>' : '') + '</div>';
  jvTotals();
}
function jvAddLine() { draft.lines.push({ acc: '', dr: '', cr: '' }); journalForm(); }
function jvDelLine(i) { if (draft.lines.length <= 2) return; draft.lines.splice(i, 1); journalForm(); }
function jvTotals() {
  var el = $('#jvtot'); if (!el) return;
  var dr = 0, cr = 0;
  draft.lines.forEach(function (l) { dr = n(dr + n(l.dr)); cr = n(cr + n(l.cr)); });
  var ok2 = Math.abs(dr - cr) < 0.005 && dr > 0;
  el.innerHTML = t('debit') + ': <b>' + f(dr) + '</b> · ' + t('credit') + ': <b>' + f(cr) + '</b> · ' +
    (ok2 ? '✓ ' + t('balanced') : '✗ ' + t('notBalanced') + ' ' + f(n(dr - cr)));
}
function saveJournal() {
  if (window.Roles && !Roles.guard('write')) return;
  var d = draft, dr = 0, cr = 0, lines = [];
  d.lines.forEach(function (l) {
    var a = n(l.dr), b = n(l.cr);
    if (!l.acc || (!a && !b)) return;
    lines.push({ acc: l.acc, dr: a, cr: b, cc: l.cc || '' }); dr = n(dr + a); cr = n(cr + b);
  });
  if (lines.length < 2) return alert(t('needLines'));
  if (Math.abs(dr - cr) > 0.005) return alert(t('needBalanced'));
  if (!d.no) d.no = 'JV-' + String(++D.seq.JV).padStart(4, '0');
  if (!d.ts) d.ts = nowISO();
  var o = { id: d.id, no: d.no, date: d.date, ts: d.ts, desc: d.desc || '', lines: lines };
  var i = D.journals.findIndex(function (x) { return x.id == d.id; });
  if (i >= 0) D.journals[i] = o; else D.journals.push(o);
  if (window.Roles) Roles.log(Roles.T('actions').save, o.no);
  save(); draft = null; accView('jv');
}
function journalDoc(j, size) {
  size = (size || 'A4').toUpperCase();
  var brand = D.co.logo ? '<img src="' + D.co.logo + '" alt="">' : '<div class="coname">' + esc(D.co.name || 'سند') + '</div>';
  var dr = 0, cr = 0;
  var rows = (j.lines || []).map(function (l) {
    dr = n(dr + n(l.dr)); cr = n(cr + n(l.cr));
    return '<tr><td>' + esc(accName(l.acc)) + ' <small>(' + esc(l.acc) + ')</small></td><td class="amt">' + (n(l.dr) ? f(l.dr) : '') + '</td><td class="amt">' + (n(l.cr) ? f(l.cr) : '') + '</td></tr>';
  }).join('');
  return '<div class="doc ' + (size === 'A5' ? 'a5' : 'a4') + '" dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '">' +
    '<div class="dh"><div>' + brand + '</div><div style="text-align:end"><h2>' + t('jvManual') + '</h2><div class="small">' +
    t('jvNo') + ': <b>' + esc(j.no) + '</b><br>' + t('date') + ': <span dir="ltr">' + esc(j.date) + '</span></div></div></div>' +
    (j.desc ? '<div class="small" style="margin:2px 0 6px"><b>' + t('desc') + ':</b> ' + esc(j.desc) + '</div>' : '') +
    '<table class="items"><thead><tr><th>' + t('account') + '</th><th>' + t('debit') + '</th><th>' + t('credit') + '</th></tr></thead><tbody>' + rows +
    '<tr><td><b>' + t('total') + '</b></td><td class="amt"><b>' + f(dr) + '</b></td><td class="amt"><b>' + f(cr) + '</b></td></tr></tbody></table>' +
    '<div class="row between" style="margin-top:26px;gap:10px">' +
      '<div class="small" style="text-align:center;flex:1">' + t('preparedBy') + '<div style="margin-top:22px;border-top:1px solid #999">&nbsp;</div></div>' +
      '<div class="small" style="text-align:center;flex:1">' + t('approvedBy') + '<div style="margin-top:22px;border-top:1px solid #999">&nbsp;</div></div>' +
    '</div>' +
    '<div class="thanks">' + t('genBy') + '</div></div>';
}
function printJournal(id, size) {
  var j = (D.journals || []).filter(function (x) { return x.id == id; })[0]; if (!j) return;
  size = (size || 'A4').toUpperCase();
  setPrintSize(size);
  $('#printArea').innerHTML = journalDoc(j, size);
  window.print();
}
async function delJournal() {
  if (!confirm(t('confirmDel'))) return;
  D.journals = D.journals.filter(function (j) { return j.id != draft.id; });
  save(); draft = null; accView('jv');
}

/* ================= المرتجعات (بيع / شراء) ================= */
function retTot(r) {
  var s = 0, v = 0;
  (r.items || []).forEach(function (it) {
    var a = n(it.q) * n(it.p), vr = it.vat == null ? vatR() : n(it.vat);
    s = n(s + a); v = n(v + a * vr);
  });
  return { sub: s, vat: v, total: n(s + v) };
}
function returnsView(type) {
  type = type === 'PR' ? 'PR' : 'SR';
  var L = (D.returns || []).filter(function (r) { return r.type === type; }).sort(function (a, b) { return (b.date + (b.ts || '')).localeCompare(a.date + (a.ts || '')); });
  var sum = L.reduce(function (a, r) { return n(a + retTot(r).total); }, 0);
  var key = type === 'SR' ? 'clients' : 'suppliers';
  var rows = L.map(function (r) {
    var T = retTot(r);
    return '<div class="li" onclick="editReturn(\'' + r.id + '\')"><div class="t"><b>' + esc(r.no) + ' · ' + esc(partyName(key, r.party)) + '</b>' +
      '<small><span dir="ltr">' + esc(r.date) + '</span> · ' + (r.items || []).length + ' ' + t('lines') + (r.invNo ? ' · ' + esc(r.invNo) : '') + '</small></div>' +
      '<div class="amt">' + f(T.total) + '</div></div>';
  }).join('');
  $('#app').innerHTML = returnsAnalytics(type) + head(t('returns'),
    '<button class="btn sm" onclick="newReturn(\'' + type + '\')">' + t(type === 'SR' ? 'newSR' : 'newPR') + '</button>' +
    '<button class="btn s sm" onclick="go(\'' + (type === 'SR' ? 'sales' : 'purch') + '\')">‹ ' + t('back') + '</button>') +
    '<div class="row" style="margin-bottom:8px"><button class="chip ' + (type === 'SR' ? 'on' : '') + '" onclick="returnsView(\'SR\')">' + t('srL') + '</button>' +
    '<button class="chip ' + (type === 'PR' ? 'on' : '') + '" onclick="returnsView(\'PR\')">' + t('prL') + '</button></div>' +
    '<div class="card">' + (rows || '<div class="empty">' + t('noData') + '</div>') +
    (L.length ? '<div class="row between" style="margin-top:8px"><b>' + t('total') + '</b><b>' + f(sum) + ' ' + esc(cur()) + '</b></div>' : '') + '</div>';
}
function newReturn(type) {
  type = type === 'PR' ? 'PR' : 'SR';
  draft = { id: uid(), type: type, no: '', date: today(), ts: nowISO(), party: '', wh: defWh(), reason: '', pm: (D.co.payMethods || ['نقدي'])[0],
    invId: '', invNo: '', items: [{ d: '', pid: '', q: 1, p: 0, vat: vatR(), f: 1, u: '' }] };
  returnForm();
}
function retFromInv(invId) {
  var inv = D.invoices.filter(function (x) { return x.id == invId; })[0]; if (!inv) return;
  if (!(inv.items || []).length) { alert(t('noData')); return; }
  var type = inv.type === 'S' ? 'SR' : 'PR';
  newReturn(type);
  draft.party = inv.party; draft.invId = inv.id; draft.invNo = inv.no; draft.wh = inv.wh || defWh();
  draft.items = JSON.parse(JSON.stringify(inv.items)).map(function (it) { it.q = it.q; return it; });
  returnForm();
}
function editReturn(id) {
  var r = (D.returns || []).filter(function (x) { return x.id == id; })[0]; if (!r) return;
  draft = JSON.parse(JSON.stringify(r)); draft.edit = 1; returnForm();
}
function retLine(i, k, v) {
  var it = draft.items[i];
  it[k] = v;
  if (k === 'pid') {
    var p = D.products.filter(function (x) { return x.id == v; })[0];
    if (p) { it.d = p.name; it.p = n(p.sell); it.u = p.unit || ''; it.vat = n(p.vatr == null ? vatR() : p.vatr); }
  }
  returnForm();
}
function retAddLine() { draft.items.push({ d: '', pid: '', q: 1, p: 0, vat: vatR(), f: 1, u: '' }); returnForm(); }
function retDelLine(i) { if (draft.items.length <= 1) return; draft.items.splice(i, 1); returnForm(); }
function returnForm() {
  var d = draft, isSR = d.type === 'SR';
  var parties = isSR ? D.clients : D.suppliers;
  var methods = (D.co.payMethods || ['نقدي']).filter(function (m) { return !isCredit(m); });
  if (!methods.length) methods = ['نقدي'];
  var whs = whList(d.branch);
  var prods = D.products.filter(function (p) { return !p.svc; });
  var T = retTot(d);
  var lines = d.items.map(function (it, i) {
    return '<div class="li" style="display:block"><div class="row between"><b>' + t('line') + ' ' + (i + 1) + '</b>' +
      '<button class="btn d sm" onclick="retDelLine(' + i + ')">' + t('del') + '</button></div>' +
      '<label>' + t('item') + '</label><select onchange="retLine(' + i + ',\'pid\',this.value)"><option value="">—</option>' +
        prods.map(function (p) { return '<option value="' + p.id + '"' + (p.id === it.pid ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select>' +
      '<label>' + t('desc') + '</label><input value="' + esc(it.d) + '" onchange="retLine(' + i + ',\'d\',this.value)">' +
      '<div class="grid"><div><label>' + t('qty') + '</label><input type="number" step="any" inputmode="decimal" value="' + n(it.q) + '" oninput="retLine(' + i + ',\'q\',this.value)"></div>' +
      '<div><label>' + t('price') + '</label><input type="number" step="any" inputmode="decimal" value="' + n(it.p) + '" oninput="retLine(' + i + ',\'p\',this.value)"></div></div>' +
      '<div class="grid"><div><label>' + t('vatRate') + '</label><input type="number" step="any" inputmode="decimal" value="' + n(it.vat) * 100 + '" oninput="retLine(' + i + ',\'vat\',n(this.value)/100)"></div>' +
      '<div><label>' + t('total') + '</label><div class="amt" style="padding-top:8px">' + f(n(it.q) * n(it.p) * (1 + n(it.vat))) + '</div></div></div></div>';
  }).join('');
  $('#app').innerHTML = head((d.edit ? t('edit') : t('newI')) + ' · ' + t(isSR ? 'srL' : 'prL'),
    '<button class="btn s sm" onclick="returnsView(\'' + d.type + '\')">‹ ' + t('back') + '</button>') +
    '<div class="card">' + secT(t(isSR ? 'srL' : 'prL')) +
      '<div class="grid"><div><label>' + t('returnNo') + '</label><input value="' + esc(d.no) + '" placeholder="' + t('noAuto') + '" onchange="draft.no=this.value"></div>' +
      '<div><label>' + t('date') + '</label><input type="date" value="' + esc(d.date) + '" onchange="draft.date=this.value"></div></div>' +
      ((D.costCenters || []).length ? '<label>' + t('cc') + '</label><select onchange="draft.cc=this.value">' + ccOptions(d.cc) + '</select>' : '') +
      '<label>' + t(isSR ? 'customer' : 'supplier') + '</label><select onchange="draft.party=this.value"><option value="">—</option>' +
        parties.map(function (p) { return '<option value="' + p.id + '"' + (p.id === d.party ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select>' +
      (whs.length > 1 ? '<label>' + t('warehouse') + '</label><select onchange="draft.wh=this.value">' + whs.map(function (w) { return '<option value="' + w.id + '"' + (w.id === d.wh ? ' selected' : '') + '>' + esc(whName(w.id)) + '</option>'; }).join('') + '</select>' : '') +
      '<label>' + t('reason') + '</label><input value="' + esc(d.reason) + '" onchange="draft.reason=this.value">' +
      (d.invNo ? '<div class="hint">' + t('fromInv') + ': <b>' + esc(d.invNo) + '</b></div>' : '') +
      '<label>' + t(isSR ? 'refundM' : 'refundTo') + '</label><select onchange="draft.pm=this.value">' + methods.map(function (m) { return '<option' + (m === d.pm ? ' selected' : '') + '>' + esc(m) + '</option>'; }).join('') + '</select>' +
    '</div>' +
    '<div class="card">' + secT(t('lines')) + lines +
      '<button class="btn s sm" style="margin-top:6px" onclick="retAddLine()">+ ' + t('line') + '</button>' +
      '<table class="tot" style="margin-top:10px"><tr><td>' + t('subtotal') + '</td><td class="amt">' + f(T.sub) + '</td></tr>' +
      '<tr><td>' + t('vat') + '</td><td class="amt">' + f(T.vat) + '</td></tr>' +
      '<tr class="grand"><td>' + t('total') + '</td><td class="amt">' + f(T.total) + ' ' + esc(cur()) + '</td></tr></table>' +
    '</div>' +
    '<div class="card">' + secT(t('actions3')) + '<button class="btn" onclick="saveReturn()">' + t('save') + '</button>' +
      (d.edit ? '<div class="row" style="margin-top:8px"><button class="btn s sm" onclick="printReturn(\'' + d.id + '\',\'A4\')">' + t('print') + ' A4</button>' +
        '<button class="btn s sm" onclick="printReturn(\'' + d.id + '\',\'A5\')">' + t('print') + ' A5</button>' +
        '<button class="btn d sm" onclick="delReturn()">' + t('del') + '</button></div>' : '') + '</div>';
}
function saveReturn() {
  if (window.Roles && !Roles.guard('write')) return;
  var d = draft;
  if (!d.party) return alert(t('needParty'));
  var items = (d.items || []).filter(function (it) { return (it.pid || it.d) && n(it.q) > 0; });
  if (!items.length) return alert(t('needItems'));
  if (!d.no) d.no = (d.type === 'SR' ? 'SR-' : 'PR-') + String(++D.seq[d.type]).padStart(4, '0');
  if (!d.ts) d.ts = nowISO();
  var o = JSON.parse(JSON.stringify(d)); delete o.edit; o.items = items;
  var i = D.returns.findIndex(function (x) { return x.id == d.id; });
  if (i >= 0) D.returns[i] = o; else D.returns.push(o);
  if (window.Roles) Roles.log(Roles.T('actions').save, o.no);
  save(); var tp = o.type; draft = null; returnsView(tp);
}
async function delReturn() {
  if (!confirm(t('confirmDel'))) return;
  var tp = draft.type;
  D.returns = D.returns.filter(function (r) { return r.id != draft.id; });
  save(); draft = null; returnsView(tp);
}
function returnDoc(r, size) {
  size = (size || 'A4').toUpperCase();
  var isSR = r.type === 'SR', T = retTot(r);
  var key = isSR ? 'clients' : 'suppliers';
  var p = (D[key] || []).filter(function (x) { return x.id == r.party; })[0] || {};
  var brand = D.co.logo ? '<img src="' + D.co.logo + '" alt="">' : '<div class="coname">' + esc(D.co.name || 'سند') + '</div>';
  var meta = [];
  if (D.co.vat) meta.push(t('coVat') + ': ' + esc(D.co.vat));
  if (D.co.cr) meta.push(t('coCr') + ': ' + esc(D.co.cr));
  if (D.co.phone) meta.push(esc(D.co.phone));
  if (D.co.addr) meta.push(esc(D.co.addr));
  var rows = (r.items || []).map(function (x, i) {
    var a = n(x.q) * n(x.p), vr = x.vat == null ? vatR() : n(x.vat);
    return '<tr><td>' + (i + 1) + '</td><td>' + esc(x.d) + (x.u ? ' <small>(' + esc(x.u) + ')</small>' : '') + '</td><td>' + f(x.q) + '</td><td>' + f(x.p) + '</td><td>' + f(vr * 100) + '%</td><td>' + f(a + a * vr) + '</td></tr>';
  }).join('');
  return '<div class="doc ' + (size === 'A5' ? 'a5' : 'a4') + '" dir="' + (lang === 'ar' ? 'rtl' : 'ltr') + '">' +
    '<div class="dh"><div>' + brand + '<div class="small" style="margin-top:6px">' + meta.join('<br>') + '</div></div>' +
    '<div style="text-align:end"><h2>' + t(isSR ? 'srL' : 'prL') + '</h2><div class="small">' + t('returnNo') + ': <b>' + esc(r.no) + '</b><br>' +
    t('date') + ': <span dir="ltr">' + esc(r.date) + '</span>' + (r.invNo ? '<br>' + t('fromInv') + ': <span dir="ltr">' + esc(r.invNo) + '</span>' : '') + '</div></div></div>' +
    '<div class="buyer"><b>' + t(isSR ? 'customer' : 'supplier') + ':</b> ' + esc(p.name || '') +
      (p.vat ? ' &nbsp;|&nbsp; ' + t('vatNo') + ': ' + esc(p.vat) : '') + (p.phone ? ' &nbsp;|&nbsp; ' + esc(p.phone) : '') + '</div>' +
    '<table class="items"><thead><tr><th>#</th><th>' + t('desc') + '</th><th>' + t('qty') + '</th><th>' + t('price') + '</th><th>' + t('vatRate') + '</th><th>' + t('total') + '</th></tr></thead><tbody>' + rows + '</tbody></table>' +
    '<div class="foot"><table class="tot">' +
      '<tr><td>' + t('subtotal') + '</td><td>' + f(T.sub) + '</td></tr>' +
      '<tr><td>' + t('vat') + '</td><td>' + f(T.vat) + '</td></tr>' +
      '<tr class="grand"><td>' + t('total') + '</td><td>' + f(T.total) + ' ' + esc(cur()) + '</td></tr>' +
    '</table></div>' +
    (r.reason ? '<div class="small" style="margin-top:8px"><b>' + t('reason') + ':</b> ' + esc(r.reason) + '</div>' : '') +
    '<div class="thanks">' + t('thanks') + ' · ' + t('genBy') + '</div></div>';
}
function printReturn(id, size) {
  var r = (D.returns || []).filter(function (x) { return x.id == id; })[0]; if (!r) return;
  size = (size || 'A4').toUpperCase();
  setPrintSize(size);
  $('#printArea').innerHTML = returnDoc(r, size);
  window.print();
}

/* ================= الفواتير المتكررة ================= */
function recEveryList() { return ['day', 'week', 'month', 'year']; }
function recEveryLabel(k) {
  return t({ day: 'evDay', week: 'evWeek', month: 'evMonth', year: 'evYear' }[k] || 'evMonth');
}
function addPeriod(dateStr, every) {
  var p = String(dateStr).split('-'), d = new Date(+p[0], (+p[1]) - 1, +p[2]);
  if (every === 'day') d.setDate(d.getDate() + 1);
  else if (every === 'week') d.setDate(d.getDate() + 7);
  else if (every === 'year') { d.setFullYear(d.getFullYear() + 1); }
  else {
    var day = d.getDate();
    d.setDate(1); d.setMonth(d.getMonth() + 1);
    var last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    d.setDate(Math.min(day, last));
  }
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function recDue(r) { return r.active !== false && r.next && r.next <= today() && (!r.end || r.next <= r.end); }
function runRecurring(force) {
  if (window.Roles && Roles.guard && !Roles.canTab('sales')) return 0;
  var made = 0, guard = 0;
  (D.recurring || []).forEach(function (r) {
    if (!force && !recDue(r)) return;
    while ((force || recDue(r)) && guard < 60) {
      guard++;
      var type = r.type === 'P' ? 'P' : 'S';
      var inv = {
        id: uid(), type: type, no: (type === 'S' ? 'INV-' : 'BILL-') + String(++D.seq[type]).padStart(4, '0'),
        date: r.next, ts: nowISO(), party: r.party, branch: r.branch || D.co.branch, wh: r.wh || defWh(),
        items: JSON.parse(JSON.stringify(r.items || [])), paid: 0, pm: r.pm || (D.co.payMethods || ['نقدي'])[0],
        note: r.note || '', cc: r.cc || '', recId: r.id
      };
      D.invoices.push(inv);
      made++;
      r.last = r.next;
      r.next = addPeriod(r.next, r.every || 'month');
      if (!force && !recDue(r)) break;
      if (force && made >= 1) break;
    }
  });
  if (made) { save(); if (!force) toast(t('recMade') + ': ' + made); }
  return made;
}
function recurringView(type) {
  type = type === 'P' ? 'P' : 'S';
  var L = (D.recurring || []).filter(function (r) { return (r.type === 'P' ? 'P' : 'S') === type; });
  var key = type === 'S' ? 'clients' : 'suppliers';
  var rows = L.map(function (r) {
    var T = tot(r), due = recDue(r);
    return '<div class="li" onclick="editRecurring(\'' + r.id + '\')"><div class="t"><b>' + esc(r.title || t('recurring')) + ' · ' + esc(partyName(key, r.party)) + '</b>' +
      '<small>' + recEveryLabel(r.every) + ' · ' + t('nextRun') + ' <span dir="ltr">' + esc(r.next) + '</span>' +
      (r.end ? ' · ' + t('until') + ' <span dir="ltr">' + esc(r.end) + '</span>' : '') +
      (r.active === false ? ' · ' + t('paused') : (due ? ' · <b>' + t('dueNow') + '</b>' : '')) + '</small></div>' +
      '<div style="text-align:end"><div class="amt">' + f(T.total) + '</div>' +
      '<span class="pill ' + (r.active === false ? 'no' : (due ? 'warn' : 'ok')) + '">' + (r.active === false ? t('paused') : (due ? t('dueNow') : t('recActive'))) + '</span></div></div>';
  }).join('');
  $('#app').innerHTML = head(t('recurring'),
    '<button class="btn sm" onclick="newRecurring(\'' + type + '\')">' + t('newRec') + '</button>' +
    '<button class="btn s sm" onclick="go(\'' + (type === 'S' ? 'sales' : 'purch') + '\')">‹ ' + t('back') + '</button>') +
    '<div class="row" style="margin-bottom:8px"><button class="chip ' + (type === 'S' ? 'on' : '') + '" onclick="recurringView(\'S\')">' + t('saleInv') + '</button>' +
    '<button class="chip ' + (type === 'P' ? 'on' : '') + '" onclick="recurringView(\'P\')">' + t('purchInv') + '</button></div>' +
    '<div class="hint" style="margin-bottom:8px">' + t('recNote') + '</div>' +
    '<div class="card">' + (rows || '<div class="empty">' + t('noData') + '</div>') + '</div>';
}
function newRecurring(type) {
  type = type === 'P' ? 'P' : 'S';
  draft = { id: uid(), type: type, title: '', party: '', every: 'month', next: addDaysStr(today(), 1), end: '', active: true,
    pm: (D.co.payMethods || ['نقدي'])[0], cc: '', wh: defWh(), note: '', items: [{ d: '', pid: '', q: 1, p: 0, vat: vatR(), f: 1, u: '' }] };
  recurringForm();
}
function editRecurring(id) {
  var r = (D.recurring || []).filter(function (x) { return x.id == id; })[0]; if (!r) return;
  draft = JSON.parse(JSON.stringify(r)); draft.edit = 1; recurringForm();
}
function recLine(i, k, v) {
  var it = draft.items[i]; it[k] = v;
  if (k === 'pid') {
    var p = D.products.filter(function (x) { return x.id == v; })[0];
    if (p) { it.d = p.name; it.p = n(p.sell); it.u = p.unit || ''; it.vat = n(p.vatr == null ? vatR() : p.vatr); }
  }
  recurringForm();
}
function recurringForm() {
  var d = draft, isS = d.type !== 'P';
  var parties = isS ? D.clients : D.suppliers;
  var prods = D.products.filter(function (p) { return !p.svc; });
  var T = tot(d);
  var lines = d.items.map(function (it, i) {
    return '<div class="li" style="display:block"><div class="row between"><b>' + t('line') + ' ' + (i + 1) + '</b>' +
      '<button class="btn d sm" onclick="draft.items.splice(' + i + ',1);recurringForm()">' + t('del') + '</button></div>' +
      '<label>' + t('item') + '</label><select onchange="recLine(' + i + ',\'pid\',this.value)"><option value="">—</option>' +
        prods.map(function (p) { return '<option value="' + p.id + '"' + (p.id === it.pid ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select>' +
      '<label>' + t('desc') + '</label><input value="' + esc(it.d) + '" onchange="recLine(' + i + ',\'d\',this.value)">' +
      '<div class="grid"><div><label>' + t('qty') + '</label><input type="number" step="any" inputmode="decimal" value="' + n(it.q) + '" oninput="recLine(' + i + ',\'q\',this.value)"></div>' +
      '<div><label>' + t('price') + '</label><input type="number" step="any" inputmode="decimal" value="' + n(it.p) + '" oninput="recLine(' + i + ',\'p\',this.value)"></div></div></div>';
  }).join('');
  $('#app').innerHTML = head((d.edit ? t('edit') : t('newI')) + ' · ' + t('recurring'),
    '<button class="btn s sm" onclick="recurringView(\'' + d.type + '\')">‹ ' + t('back') + '</button>') +
    '<div class="card">' + secT(t('recurring')) +
      '<label>' + t('recTitle') + '</label><input value="' + esc(d.title) + '" onchange="draft.title=this.value">' +
      '<label>' + t(isS ? 'customer' : 'supplier') + '</label><select onchange="draft.party=this.value"><option value="">—</option>' +
        parties.map(function (p) { return '<option value="' + p.id + '"' + (p.id === d.party ? ' selected' : '') + '>' + esc(p.name) + '</option>'; }).join('') + '</select>' +
      '<div class="grid"><div><label>' + t('everyL') + '</label><select onchange="draft.every=this.value">' +
        recEveryList().map(function (k) { return '<option value="' + k + '"' + (k === d.every ? ' selected' : '') + '>' + recEveryLabel(k) + '</option>'; }).join('') + '</select></div>' +
      '<div><label>' + t('nextRun') + '</label><input type="date" value="' + esc(d.next) + '" onchange="draft.next=this.value"></div></div>' +
      '<div class="grid"><div><label>' + t('until') + '</label><input type="date" value="' + esc(d.end || '') + '" onchange="draft.end=this.value"></div>' +
      '<div><label>' + t('payM') + '</label><select onchange="draft.pm=this.value">' + (D.co.payMethods || ['نقدي']).filter(function (m) { return !isCredit(m); }).map(function (m) { return '<option' + (m === d.pm ? ' selected' : '') + '>' + esc(m) + '</option>'; }).join('') + '</select></div></div>' +
      ((D.costCenters || []).length ? '<label>' + t('cc') + '</label><select onchange="draft.cc=this.value">' + ccOptions(d.cc) + '</select>' : '') +
      '<label><input type="checkbox" ' + (d.active === false ? '' : 'checked') + ' onchange="draft.active=this.checked"> ' + t('recActive') + '</label>' +
    '</div>' +
    '<div class="card">' + secT(t('lines')) + lines +
      '<button class="btn s sm" style="margin-top:6px" onclick="draft.items.push({d:\'\',pid:\'\',q:1,p:0,vat:vatR(),f:1,u:\'\'});recurringForm()">+ ' + t('line') + '</button>' +
      '<table class="tot" style="margin-top:10px"><tr class="grand"><td>' + t('total') + '</td><td class="amt">' + f(T.total) + ' ' + esc(cur()) + '</td></tr></table>' +
    '</div>' +
    '<div class="card">' + secT(t('actions3')) + '<button class="btn" onclick="saveRecurring()">' + t('save') + '</button>' +
      (d.edit ? '<div class="row" style="margin-top:8px"><button class="btn s sm" onclick="runRecurringOne(\'' + d.id + '\')">' + t('genNow') + '</button>' +
        '<button class="btn d sm" onclick="delRecurring()">' + t('del') + '</button></div>' : '') + '</div>';
}
function saveRecurring() {
  if (window.Roles && !Roles.guard('write')) return;
  var d = draft;
  if (!d.party) return alert(t('needParty'));
  var items = (d.items || []).filter(function (it) { return (it.pid || it.d) && n(it.q) > 0; });
  if (!items.length) return alert(t('needItems'));
  if (!d.next) return alert(t('needDate'));
  var o = JSON.parse(JSON.stringify(d)); delete o.edit; o.items = items;
  var i = D.recurring.findIndex(function (x) { return x.id == d.id; });
  if (i >= 0) D.recurring[i] = o; else D.recurring.push(o);
  save(); var tp = o.type; draft = null; recurringView(tp);
}
async function delRecurring() {
  if (!confirm(t('confirmDel'))) return;
  var tp = draft.type;
  D.recurring = D.recurring.filter(function (r) { return r.id != draft.id; });
  save(); draft = null; recurringView(tp);
}
function runRecurringOne(id) {
  var r = (D.recurring || []).filter(function (x) { return x.id == id; })[0]; if (!r) return;
  var saveNext = r.next;
  r.next = today(); r.active = true;
  var made = runRecurring(true);
  if (!made) { r.next = saveNext; alert(t('noData')); return; }
  var inv = D.invoices[D.invoices.length - 1];
  draft = JSON.parse(JSON.stringify(inv)); draft.edit = 1; invForm();
}

/* ================= نقطة البيع + الرسوم + التنبيهات ================= */
var pos = { cart: {}, party: '', wh: null };
function walkinClient() {
  var name = t('walkin');
  var c = D.clients.find(function (x) { return x.name === name || x.name === 'عميل نقدي' || x.name === 'Walk-in customer'; });
  if (!c) { c = { id: uid(), name: name, phone: '', vat: '' }; D.clients.push(c); save(); }
  return c;
}
function posView() {
  var q = (ui.posq || '').toLowerCase();
  var L = D.products.filter(function (p) { return !q || (p.name + ' ' + (p.code || '') + ' ' + (p.barcode || '')).toLowerCase().indexOf(q) >= 0; });
  var sm = stockMap(), total = 0, lines = '';
  Object.keys(pos.cart).forEach(function (pid) {
    var p = D.products.find(function (x) { return x.id == pid; }); if (!p) return;
    var qty = pos.cart[pid], line = n(qty * n(p.sell) * (1 + n(p.vatr == null ? vatR() : p.vatr)));
    total = n(total + line);
    lines += '<div class="li"><div class="t"><b>' + esc(p.name) + '</b><small>' + f(p.sell) + ' × ' + qty + '</small></div>' +
      '<div class="row"><button class="btn s sm" onclick="posAdd(\'' + pid + '\',-1)">−</button><b>' + qty + '</b><button class="btn s sm" onclick="posAdd(\'' + pid + '\',1)">+</button><span class="amt">' + f(line) + '</span></div></div>';
  });
  $('#app').innerHTML = posAnalytics() + '<div class="row between"><h2>' + t('pos') + '</h2><button class="btn s sm" onclick="go(\'home\')">' + t('back') + '</button></div>' +
    '<div class="card"><input placeholder="' + t('search') + '" value="' + esc(ui.posq || '') + '" oninput="ui.posq=this.value;posView()">' +
    '<div class="row" style="margin-top:6px"><input id="posbc" dir="ltr" inputmode="numeric" placeholder="' + t('scanHint') + '" style="flex:1;margin:0" onkeydown="if(event.key===\'Enter\'){event.preventDefault();posBarcode(this.value);this.value=\'\';}">' +
    '<button class="btn s sm" type="button" onclick="scanBarcode(function(c){posBarcode(c);})">' + t('scan') + '</button></div>' +
    (D.warehouses.length > 1 ? '<label style="margin-top:8px">' + t('posWh') + '</label><select onchange="pos.wh=this.value">' + D.warehouses.map(function (w) { return '<option value="' + w.id + '"' + (w.id === (pos.wh || defWh()) ? ' selected' : '') + '>' + esc(lang === 'ar' ? w.name : (w.nameEn || w.name)) + '</option>'; }).join('') + '</select>' : '') +
    '</div>' +
    '<div class="card">' + (L.slice(0, 24).map(function (p) {
      var s = sm[p.id] || { qty: 0 };
      return '<div class="li" onclick="posAdd(\'' + p.id + '\',1)"><div class="t"><b>' + esc(p.name) + '</b><small>' + f(p.sell) + ' ' + esc(cur()) + ' · ' + (p.svc ? t('service') : t('onHand') + ' ' + f(s.qty)) + '</small></div><button class="btn sm">+</button></div>';
    }).join('') || '<div class="empty">' + t('noProds') + '</div>') + '</div>' +
    '<div class="card"><h3>' + t('cart') + '</h3>' + (lines || '<div class="empty">' + t('cartEmpty') + '</div>') +
    '<div class="row between" style="margin-top:8px"><b>' + t('total') + '</b><b class="amt">' + f(total) + ' ' + esc(cur()) + '</b></div>' +
    (navigator.onLine === false ? '<div class="hint" style="margin-top:4px;color:#8a5a00">' + (lang === 'ar' ? 'أوفلاين — الفاتورة هتتحفظ على الجهاز وتتزامن لما النت يرجع' : 'Offline — the invoice is saved on this device and syncs when you are back online') + '</div>' : '') +
    '<div class="row" style="margin-top:8px"><select id="posm" style="flex:1;margin:0" aria-label="' + t('payM') + '"><option>' + t('cash') + '</option><option>' + t('card') + '</option></select>' +
    '<button class="btn" onclick="posCheckout()">' + t('checkout') + '</button></div></div>';
}
function posBarcode(code) {
  var c = String(code || '').trim();
  if (!c) return;
  var p = D.products.filter(function (x) { return (x.barcode && x.barcode === c) || (x.code && x.code.toLowerCase() === c.toLowerCase()); })[0];
  if (!p) { toast(t('notFound') + ': ' + c); return; }
  posAdd(p.id, 1);
}
function scanBarcode(cb) {
  /* مسح بالكاميرا عبر BarcodeDetector (Chrome على أندرويد/كروم بوك). المتصفحات اللي مش بتدعمه
     بتشوف رسالة تكتب الباركود — مفيش مكتبة خارجية ومفيش رفع صور لأي جهة. */
  if (!('BarcodeDetector' in window) || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { alert(t('noScanner')); return; }
  var det;
  try { det = new window.BarcodeDetector(); } catch (e) { alert(t('noScanner')); return; }
  navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(function (stream) {
    var box = document.createElement('div');
    box.id = 'scanbox';
    box.style.cssText = 'position:fixed;inset:0;background:#000c;z-index:99;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:14px';
    box.innerHTML = '<div style="color:#fff;font:600 13px system-ui">' + esc(t('scanning')) + '</div>' +
      '<video id="scanvid" autoplay playsinline muted style="width:100%;max-width:420px;border-radius:12px;background:#000"></video>' +
      '<button id="scanx" style="background:#fff;color:#0b2d5a;border:0;border-radius:10px;padding:10px 16px;font:inherit;font-weight:700">' + esc(t('back')) + '</button>';
    document.body.appendChild(box);
    var v = document.getElementById('scanvid');
    v.srcObject = stream;
    var stop = function () {
      try { stream.getTracks().forEach(function (tr) { tr.stop(); }); } catch (e) {}
      if (box.parentNode) box.parentNode.removeChild(box);
    };
    document.getElementById('scanx').onclick = stop;
    var done = false;
    var tick = function () {
      if (done) return;
      det.detect(v).then(function (codes) {
        if (codes && codes.length && codes[0].rawValue) { done = true; stop(); try { cb(codes[0].rawValue); } catch (e) {} return; }
        requestAnimationFrame(tick);
      }).catch(function () { requestAnimationFrame(tick); });
    };
    v.onloadedmetadata = function () { tick(); };
  }).catch(function () { alert(t('camDenied')); });
}
function posAdd(pid, d) {
  pos.cart[pid] = (pos.cart[pid] || 0) + d;
  if (pos.cart[pid] <= 0) delete pos.cart[pid];
  posView();
}
async function posCheckout() {
  if (window.Roles && !Roles.guard('pos')) return;
  if (limitBlockInv()) return;
  var ids = Object.keys(pos.cart);
  if (!ids.length) return;
  var calc0 = stockCalc(), wh0 = pos.wh || defWh(), short = [];
  ids.forEach(function (pid) {
    var p = D.products.find(function (x) { return x.id == pid; });
    if (!p || p.svc) return;
    var avail = n((calc0.byWh[pid + '|' + wh0] || { qty: 0 }).qty);
    if (n(pos.cart[pid]) > avail) short.push(p.name + ': ' + t('onHand') + ' ' + f(avail));
  });
  if (short.length && !(await uiConfirm(t('negStockAsk') + '\n' + short.join('\n')))) return;
  var c = walkinClient();
  var items = ids.map(function (pid) {
    var p = D.products.find(function (x) { return x.id == pid; });
    return { d: p.name, pid: pid, q: pos.cart[pid], p: n(p.sell), vat: n(p.vatr == null ? vatR() : p.vatr), wh: pos.wh || defWh() };
  });
  var inv = { id: uid(), type: 'S', no: '', date: today(), ts: nowISO(), party: c.id, branch: D.co.branch, items: items, paid: 0, note: t('pos') };
  inv.no = 'INV-' + String(++D.seq.S).padStart(4, '0');
  D.invoices.push(inv);
  var T = tot(inv);
  D.payments.push({ id: uid(), invId: inv.id, date: today(), ts: nowISO(), amt: T.total, method: $('#posm').value, note: t('pos') });
  save();
  if (window.Roles) Roles.log(Roles.T('actions').save, inv.no + ' — POS');
  pos = { cart: {}, party: '', wh: pos.wh };
  if (navigator.onLine === false) toast(lang === 'ar' ? (inv.no + ' اتحفظت على الجهاز — هتتزامن لما النت يرجع') : (inv.no + ' saved on device — syncs when back online'));
  $('#printArea').innerHTML = invDoc(inv);
  window.print();
  go('home');
}
function last6() {
  var out = [], d = new Date();
  for (var i = 5; i >= 0; i--) {
    var dt = new Date(d.getFullYear(), d.getMonth() - i, 1);
    var ym = dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0');
    var lastDay = new Date(dt.getFullYear(), dt.getMonth() + 1, 0).getDate();
    var from = ym + '-01', to = ym + '-' + String(lastDay).padStart(2, '0');
    var m = sums(from, to);
    out.push({ ym: ym, s: m.s.sub, e: n(m.es), p: m.net });
  }
  return out;
}
function fShort(v) {
  var x = n(v);
  if (Math.abs(x) >= 1000000) return (x / 1000000).toFixed(x % 1000000 === 0 ? 0 : 1) + 'M';
  if (Math.abs(x) >= 1000) return (x / 1000).toFixed(x % 1000 === 0 ? 0 : 1) + 'k';
  return String(Math.round(x));
}
function chartHTML() {
  var data = last6();
  var max = 0;
  data.forEach(function (x) { max = Math.max(max, n(x.s), n(x.e)); });
  if (!max) max = 100;
  var W = 640, H = 240, padL = 54, padR = 14, padT = 16, padB = 34;
  var plotW = W - padL - padR, plotH = H - padT - padB;
  var slot = plotW / data.length, bw = Math.max(10, Math.min(30, slot * 0.28));
  var g = '';
  for (var k = 0; k <= 4; k++) {
    var val = max * k / 4, y = padT + plotH - (val / max) * plotH;
    g += '<line x1="' + padL + '" y1="' + y + '" x2="' + (W - padR) + '" y2="' + y + '" stroke="#e8eef4" stroke-width="1"/>';
    g += '<text x="' + (padL - 8) + '" y="' + (y + 4) + '" font-size="11" text-anchor="end" fill="#7c8fa1">' + fShort(val) + '</text>';
  }
  data.forEach(function (x, i) {
    var cx = padL + slot * i + slot / 2;
    var hs = Math.max(0, Math.min(plotH, (n(x.s) / max) * plotH));
    var he = Math.max(0, Math.min(plotH, (n(x.e) / max) * plotH));
    if (hs > 0) g += '<rect x="' + (cx - bw - 1) + '" y="' + (padT + plotH - hs) + '" width="' + bw + '" height="' + hs + '" fill="#00a3a8" rx="3"/>';
    if (he > 0) g += '<rect x="' + (cx + 1) + '" y="' + (padT + plotH - he) + '" width="' + bw + '" height="' + he + '" fill="#b3261e" rx="3"/>';
    g += '<text x="' + cx + '" y="' + (H - 12) + '" font-size="11" text-anchor="middle" fill="#5b7186">' + x.ym.slice(2) + '</text>';
  });
  g += '<line x1="' + padL + '" y1="' + (padT + plotH) + '" x2="' + (W - padR) + '" y2="' + (padT + plotH) + '" stroke="#cfdae5" stroke-width="1"/>';
  return '<div class="card chartcard">' + secT(t('last6')) +
    '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid meet" style="display:block;width:100%;height:auto;max-height:260px;direction:ltr">' + g + '</svg>' +
    '<div class="row" style="gap:14px;font-size:12px;color:#5b7186;margin-top:4px"><span><b style="color:#00a3a8">■</b> ' + t('salesL') + '</span><span><b style="color:#b3261e">■</b> ' + t('expL') + '</span></div></div>';
}
function chartTable() {
  var data = last6();
  var rows = data.map(function (x) {
    return '<tr><td dir="ltr" style="text-align:start">' + x.ym + '</td><td class="amt">' + f(x.s) + '</td><td class="amt">' + f(x.e) + '</td><td class="amt ' + (x.p >= 0 ? 'pos' : 'neg') + '">' + f(x.p) + '</td></tr>';
  }).join('');
  return '<div class="card"><div class="tw"><table><tr><th>' + t('monthCol') + '</th><th>' + t('salesL') + '</th><th>' + t('expL') + '</th><th>' + t('profit') + '</th></tr>' + rows + '</table></div></div>';
}

/* ---------- الحساب ---------- */
function unverAt() {
  try {
    var k = 'sanad_unver_at_' + ((USER && USER.uid) || '');
    var v = localStorage.getItem(k);
    if (!v) { localStorage.setItem(k, String(Date.now())); return Date.now(); }
    return Number(v) || Date.now();
  } catch (e) { return Date.now(); }
}
function unverifiedBlocked() {
  if (MODE !== 'account' || !USER || USER.verified !== false) return false;
  if (IS_OWNER) return false;
  return (Date.now() - unverAt()) > 14 * 86400000;
}
async function resendVerify() {
  try {
    await SanadAuth.resend();
    toast(lang === 'ar' ? 'بعتنالك رابط التوثيق على إيميلك' : 'Verification link sent to your email');
  } catch (e) {
    toast(lang === 'ar' ? 'مش قادر أبعت الرابط دلوقتي — جرّب تاني' : 'Could not send the link — try again');
  }
}
/* ---------- حدود خطة التجربة (٣ مستخدمين + ٣٠٠ فاتورة شهريًا) ---------- */
var TRIAL_USERS = 3, TRIAL_INV_MONTH = 300;
function trialOn() { try { return subState().code === 'trial'; } catch (e) { return false; } }
function monthInvCount() {
  var m = String(today()).slice(0, 7), c = 0;
  (D.invoices || []).forEach(function (i) { if (String(i.date || '').slice(0, 7) === m) c++; });
  return c;
}
function limitBlockInv() {
  if (!trialOn()) return false;
  if (monthInvCount() < TRIAL_INV_MONTH) return false;
  alert(lang === 'ar'
    ? 'خطة التجربة بتسمح بـ' + TRIAL_INV_MONTH + ' فاتورة في الشهر، وانت وصلت للحد ده. بياناتك محفوظة زي ما هي — تقدر تكمل بالاشتراك، أو تستنى الشهر الجاي.'
    : 'The trial plan allows ' + TRIAL_INV_MONTH + ' invoices per month and you have reached it. Your data is safe — subscribe to continue, or wait for next month.');
  return true;
}
function limitBlockUser() {
  if (!trialOn()) return false;
  var n0 = (MEMCACHE || []).length;
  if (n0 < TRIAL_USERS) return false;
  alert(lang === 'ar'
    ? 'خطة التجربة بتسمح بـ' + TRIAL_USERS + ' مستخدمين (منهم المالك)، وانت عند الحد. بياناتك محفوظة — تقدر تكمّل بالاشتراك.'
    : 'The trial plan allows ' + TRIAL_USERS + ' users (including the owner) and you are at the limit. Your data is safe — subscribe to continue.');
  return true;
}
function bannerHTML() {
  if (readOnly()) return '<div class="alert" style="cursor:pointer" onclick="go(\'sub\')"><b>' + t('readOnlyTitle') + '</b><br>' + t('readOnlyBody') + '</div>';
  if (MODE === 'guest-demo') return '<div class="alert warn" style="cursor:default">' + t('demoBanner') + ' <button class="btn sm" onclick="go(\'account\')">' + t('createToSave') + '</button></div>';
  if (MODE === 'guest-local') return '<div class="alert warn" style="cursor:default">' + t('localBanner') + ' <button class="btn sm" onclick="go(\'account\')">' + t('migrateTo') + '</button></div>';
  if (MODE === 'account' && USER && USER.verified === false) return '<div class="alert warn" style="cursor:default"><b>' + t('verifyTitle') + '</b> ' + t('verifyBody') + ' <button class="btn sm" onclick="resendVerify()">' + t('verifySend') + '</button></div>';
  if (MODE === 'account' && LASTSYNC === 'err') return '<div class="alert" style="cursor:default">' + t('syncErr') + '</div>';
  return '';
}
function syncChip() {
  var sc = document.getElementById('subchip');
  if (sc) {
    var st = subState();
    if (MODE === 'account' && st.code !== 'none') {
      sc.style.display = '';
      sc.textContent = st.code === 'owner' ? (lang === 'ar' ? 'مالك' : 'Owner')
        : st.code === 'expired' ? t('expired')
        : (st.code === 'legacy' ? '✓' : (st.code === 'trial' ? (lang === 'ar' ? 'تجريبي · ' : 'Trial · ') : '') + ((st.left === null || st.left === undefined) ? '' : st.left + ' ' + t('daysLeft')));
      sc.className = 'pill ' + (st.code === 'expired' ? 'no' : ((st.left !== null && st.left <= 3) && st.code !== 'legacy' && st.code !== 'owner' ? 'warn' : 'ok'));
      sc.onclick = function () { go('sub'); };
    } else { sc.style.display = 'none'; }
  }
  var b = document.getElementById('acctbtn'); if (!b) return;
  if (USER) { b.textContent = (USER.email || 'حسابي').split('@')[0].slice(0, 12); b.title = USER.email || ''; }
  else b.textContent = t('signIn');
}
async function trialSignup() {
  var mail = ($('#au_mail') || {}).value || '', pw = ($('#au_pw') || {}).value || '';
  if (!mail || !pw) { alert(lang === 'ar' ? 'اكتب إيميلك وكلمة سر أول (٦ حروف على الأقل)' : 'Enter your email and a password (6+ chars) first'); return; }
  var b = document.getElementById('au_trial'); if (b) { b.disabled = true; b.textContent = t('syncing'); }
  try {
    await SanadAuth.signUp(mail.trim(), pw);
    try { localStorage.setItem('sanad_unver_at_' + ((SanadAuth.user || {}).uid || ''), String(Date.now())); } catch (e) {}
    var u = SanadAuth.user;
    if (u) {
      var inv0 = null;
      try { inv0 = await SanadAuth.fs('GET', 'sanad_invites/' + encodeURIComponent(mail.trim().toLowerCase())); } catch (e) {}
      if (fsStr(inv0, 'company')) {
        if (b) { b.disabled = false; b.textContent = lang === 'ar' ? 'جرّب مجانًا ١٤ يوم' : 'Try free for 14 days'; }
        return startSession(u);
      }
      D = demoSeed();
      D.co.name = (lang === 'ar' ? 'شركة تجريبية — ' : 'Trial company — ') + mail.split('@')[0];
      D.sub = { plan: 'trial', start: today(), end: Sub.addDays(today(), (window.Sub && Sub.TRIAL_DAYS) || 14) };
      await SanadAuth.push(D, true);
      try {
        await SanadAuth.fs('PATCH', 'sanad_trials/' + u.uid, { fields: {
          email: Sub.fsVal(mail.trim()), company: Sub.fsVal(D.co.name), status: Sub.fsVal('trial'),
          start: Sub.fsVal(today()), end: Sub.fsVal(D.sub.end), created: Sub.fsVal(new Date().toISOString())
        } });
      } catch (e) {}
      MODE = 'account';
      await loadLic();
      alert(lang === 'ar' ? 'حسابك التجريبي جاهز — ١٤ يوم بكل المزايا بدون بطاقة. (لو الإيميل محتاج تأكيد، أكّده من الرسالة اللي هتوصلك.)' : 'Your trial is ready — 14 days, all features, no card.');
      go('home');
      return;
    }
  } catch (e) {
    alert(SanadAuth.msg ? SanadAuth.msg(e.message) : e.message);
  }
  if (b) { b.disabled = false; b.textContent = (lang === 'ar' ? 'ابدأ تجربة ١٤ يوم' : 'Start 14-day trial'); }
}
function accountView() {
  if (USER) {
    $('#app').innerHTML = head(t('account')) +
      '<div class="card"><div class="hint">' + t('signedInAs') + '</div><div style="font-weight:700;direction:ltr;text-align:start;margin:4px 0 8px">' + esc(shownId(USER.email)) + '</div>' +
      (isStaffEmail(USER.email) ? '<span class="pill ok">' + (lang === 'ar' ? 'موظف' : 'Staff') + '</span>' :
        (USER.verified ? '<span class="pill ok">✓ ' + t('email') + '</span>' : '<div class="warnbox">' + t('verifyNote') + '</div>')) +
      '<div class="row" style="margin-top:10px"><button class="btn s sm" onclick="doSync()">' + t('syncNow') + '</button>' +
      '<button class="btn d sm" onclick="doSignOut()">' + t('signOut') + '</button></div>' +
      '<div class="hint" style="margin-top:8px">' + t('savedOnAccount') + '</div></div>' +
      '<div class="card"><div class="hint">' + t('acctHint') + '</div></div>';
    return;
  }
  var up = ui.amode === 'up';
  $('#app').innerHTML = head(t('account')) +
    '<div class="authbrand"><img src="assets/icon-512.png" alt="سند SANAD" width="512" height="512"><b>' + (lang === 'ar' ? 'سند' : 'SANAD') + '</b><small>' + t('tagline') + '</small></div>' +
    '<div class="card"><div class="row"><button class="chip ' + (!up ? 'on' : '') + '" onclick="ui.amode=\'in\';accountView()">' + t('signIn') + '</button>' +
    '<button class="chip ' + (up ? 'on' : '') + '" onclick="ui.amode=\'up\';accountView()">' + t('signUp') + '</button></div>' +
    '<label style="margin-top:8px">' + t('email') + '</label><input id="au_mail" type="email" dir="ltr" autocomplete="email">' +
    '<label>' + t('password') + '</label><input id="au_pw" type="password" dir="ltr" autocomplete="' + (up ? 'new-password' : 'current-password') + '">' +
    '<div id="au_msg" class="hint" style="min-height:18px"></div>' +
    '<div class="row"><button class="btn" id="au_go">' + t(up ? 'signUp' : 'signIn') + '</button>' +
    (up ? '' : '<button class="btn s sm" id="au_forgot">' + t('forgot') + '</button>') + '</div>' +
    '<div class="pick2">' +
      '<button class="pick" id="au_trial" onclick="trialSignup()"><b>' + (lang === 'ar' ? 'جرّب مجانًا ١٤ يوم' : 'Try free for 14 days') + '</b>' +
        '<small>' + (lang === 'ar' ? 'كل المميزات · بدون بطاقة' : 'All features · no card') + '</small></button>' +
      '<button class="pick" onclick="go(\'subscribe\')"><b>' + (lang === 'ar' ? 'اشترك على طول' : 'Subscribe now') + '</b>' +
        '<small>' + (lang === 'ar' ? '٩٩ ريال / شهر' : '99 SAR / month') + '</small></button>' +
    '</div>' +
    '<div style="margin-top:10px"><button class="btn s" id="au_google" style="width:100%">' + t('googleBtn') + '</button></div>' +
    '<div style="margin-top:8px"><button class="btn s" style="width:100%" onclick="go(\'home\')">' + t('guest') + '</button></div></div>' +
    '<div class="card"><b>' + (lang === 'ar' ? 'دخول الموظف' : 'Staff sign-in') + '</b>' +
      '<div class="hint">' + (lang === 'ar' ? 'باسم المستخدم وكلمة السر اللي صاحب العمل اداهم لك — مفيش إيميل.' : 'Use the username and password your employer gave you.') + '</div>' +
      '<label>' + (lang === 'ar' ? 'اسم المستخدم' : 'Username') + '</label><input id="su_user" dir="ltr" autocomplete="username" style="margin-bottom:6px">' +
      '<label>' + (lang === 'ar' ? 'كود الشركة' : 'Company code') + '</label><input id="su_code" dir="ltr" placeholder="0000" inputmode="numeric" maxlength="4" autocomplete="off" style="margin-bottom:6px">' +
      '<label>' + (lang === 'ar' ? 'كلمة السر' : 'Password') + '</label><input id="su_pw" type="password" dir="ltr" autocomplete="current-password">' +
      '<div class="row" style="margin-top:8px"><button class="btn" onclick="staffSignIn()">' + (lang === 'ar' ? 'دخول' : 'Sign in') + '</button></div></div>' +
    '<div class="card"><div class="hint">' + t('acctHint') + '</div></div>';
  var msg = function (x) { var e = $('#au_msg'); if (e) e.textContent = x; };
  var busy = function (b, x) { b.disabled = x; b.textContent = x ? t('syncing') : t(up ? 'signUp' : 'signIn'); };
  $('#au_go').onclick = async function () {
    var mail = ($('#au_mail').value || '').trim(), pw = ($('#au_pw').value || '');
    if (!mail) return msg(t('needEmail'));
    if (pw.length < 6) return msg(t('passMin'));
    busy(this, 1);
    try {
      if (up) await SanadAuth.signUp(mail, pw); else await SanadAuth.signIn(mail, pw);
      go('home');
    } catch (e) { msg(SanadAuth.msg(e.message)); busy(this, 0); }
  };
  var f = $('#au_forgot');
  if (f) f.onclick = async function () {
    var mail = ($('#au_mail').value || '').trim();
    if (!mail) return msg(t('needEmail'));
    try { await SanadAuth.reset(mail); msg(lang === 'ar' ? 'اتبعت لينك تغيير كلمة السر على الإيميل' : 'Password reset link sent'); }
    catch (e) { msg(SanadAuth.msg(e.message)); }
  };
  $('#au_google').onclick = function () { try { SanadAuth.google(); } catch (e) { msg(t('syncErr')); } };
}
async function doSync() {
  try { await SanadAuth.push(D, true); LASTSYNC = 'ok'; alert(t('synced')); }
  catch (e) { LASTSYNC = 'err'; alert(t('syncErr')); }
  accountView();
}
async function doSignOut() {
  if (!(await uiConfirm(t('signOut') + '؟'))) return;
  SanadAuth.signOut();
  USER = null; MODE = 'guest-demo'; D = demoSeed();
  try {
    if (window.Roles) { Roles.setServerRole('owner'); if (Roles.setPerms) Roles.setPerms(null); }
    window.PERM_GRID_ON = false;
    sessionStorage.removeItem('sanad-cur');
  } catch (e) {}
  go('home');
}


/* ---------- الاشتراك ---------- */
function localStamp(iso) {          /* توقيت محلي مقروء */
  try {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso || '').slice(0, 16);
    var p = function (x) { return (x < 10 ? '0' : '') + x; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  } catch (e) { return String(iso || '').slice(0, 16); }
}
function subState() {
  if (!D) return { code: 'none', left: null, plan: '' };
  if (IS_OWNER) return { code: 'owner', plan: 'owner' };
  if (LIC) {
    var left = licDays();
    if (LIC.status === 'locked') return { code: 'expired', plan: LIC.plan, end: LIC.end, left: 0, locked: true };
    if (left === null) return { code: LIC.status === 'trial' ? 'trial' : 'active', plan: LIC.plan, start: LIC.start, end: LIC.end, left: null };
    return { code: left < 0 ? 'expired' : (LIC.status === 'trial' ? 'trial' : 'active'), plan: LIC.plan, start: LIC.start, end: LIC.end, left: Math.max(0, left) };
  }
  return window.Sub ? Sub.state(D.sub) : { code: 'none' };
}
function readOnly() { return MODE === 'account' && subState().code === 'expired'; }
function subLabel(st) {
  if (st.code === 'owner') return (lang === 'ar' ? 'حساب المالك — مفعّل' : 'Owner account — active');
  if (st.code === 'trial') return t('trial') + (st.left === null || st.left === undefined ? '' : ' — ' + st.left + ' ' + t('daysLeft'));
  if (st.code === 'active') return t('active') + (st.left === null || st.left === undefined ? '' : ' — ' + st.left + ' ' + t('daysLeft'));
  if (st.code === 'expired') return t('expired');
  if (st.code === 'legacy') return t('legacy');
  return t('sub');
}
function subscribeView() {
  var AR = lang === 'ar';
  var st = subState();
  var price = 99;
  var status = st.code === 'trial' ? (AR ? 'تجربة مجانية — باقي ' + st.left + ' يوم' : 'Free trial — ' + st.left + ' days left')
    : st.code === 'active' ? (AR ? 'مشترك — ينتهي ' + (st.end || '') : 'Active — ends ' + (st.end || ''))
    : st.code === 'expired' ? (AR ? 'التجربة خلصت — قراءة فقط' : 'Trial ended — read-only')
    : (AR ? 'مفيش اشتراك' : 'No subscription');
  document.getElementById('app').innerHTML = head(AR ? 'الاشتراك' : 'Subscription', '<button class="btn s sm" onclick="go(\'set\')">‹ ' + t('back') + '</button>') +
    '<div class="card"><div class="row between"><div><b>' + esc(status) + '</b>' +
    (st.end ? '<div class="hint">' + (AR ? 'ينتهي في ' : 'Ends ') + esc(st.end) + '</div>' : '') + '</div>' +
    (function () {
      var b = st.code === 'expired' ? ['no', AR ? 'قراءة فقط' : 'Read only']
        : st.code === 'trial' ? ['mid', AR ? 'تجربة' : 'Trial']
        : st.code === 'active' ? ['ok', AR ? 'مشترك' : 'Active']
        : st.code === 'owner' ? ['ok', AR ? 'مالك' : 'Owner']
        : ['', AR ? 'بدون اشتراك' : 'No plan'];
      return '<span class="badge ' + b[0] + '">' + esc(b[1]) + '</span>';
    })() + '</div></div>' +
    '<div class="card"><div class="row between"><b>' + (AR ? 'الخطة الشهرية' : 'Monthly plan') + '</b>' +
    '<span class="amt">' + price + ' ' + t('sar') + ' <small style="opacity:.7">/ ' + (AR ? 'شهر' : 'month') + '</small></span></div>' +
    '<ul class="hint" style="margin:8px 0 0;padding-inline-start:18px">' +
    (AR ? ['شركة كاملة على حسابك', 'حفظ ومزامنة على كل الأجهزة', 'فواتير ومخزون وتقارير وضريبة', 'دعم على واتساب'] : ['Full company on your account', 'Saved and synced on all devices', 'Invoices, inventory, reports, VAT', 'WhatsApp support']).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') +
    '</ul><div class="row" style="margin-top:10px"><button class="btn" onclick="payPlaceholder()">' + (AR ? 'اشترك الآن' : 'Subscribe now') + '</button>' +
    '<button class="btn s" onclick="go(\'sub\')">' + (AR ? 'أكواد التفعيل' : 'Activation codes') + '</button></div></div>' +
    '<div id="paybox"></div>' +
    '<div class="card"><div class="hint">' + (AR ? 'بياناتك مش هتتقفل في أي حالة — لو الاشتراك وقف، الحساب بيفضل قراءة فقط وتقدر تشوف كل حاجة.' : 'Your data is never locked — if a subscription lapses the account is read-only and you can still see everything.') + '</div></div>';
}
function payPlaceholder() {
  var AR = lang === 'ar';
  var box = document.getElementById('paybox');
  if (!box) return;
  box.innerHTML = '<div class="card" style="border-color:#cfe6ee;background:#f7fcfd"><b>' + (AR ? 'الدفع هيتفتح قريب' : 'Payments open soon') + '</b>' +
    '<div class="hint" style="margin-top:6px">' + (AR ? 'بنربط بوابة الدفع دلوقتي. لحد ما تفتح، تقدر تفعّل حسابك بكود تفعيل أو تكلّمنا على واتساب.' : 'We are connecting the payment gateway. Until then you can activate with a code or message us.') + '</div>' +
    '<div class="row" style="margin-top:8px"><button class="btn s sm" onclick="go(\'sub\')">' + (AR ? 'عندي كود تفعيل' : 'I have a code') + '</button>' +
    (supportWa() ? '<a class="btn wa sm" target="_blank" rel="noopener" href="https://wa.me/' + supportWa() + '?text=' + encodeURIComponent(AR ? 'عايز أشترك في سند' : 'I want to subscribe to Sanad') + '">' + (AR ? 'كلّمنا على واتساب' : 'WhatsApp us') + '</a>' : '') + '</div></div>';
}
function subscriptionView() {
  var st = subState(), plans = window.Sub ? Sub.PLANS : [];
  var statusCard = '<div class="card"><h3>' + t('subStatus') + '</h3>' +
    '<div class="row between"><b>' + subLabel(st) + '</b>' +
      (st.code === 'expired' ? '<span class="pill no">' + t('expired') + '</span>' :
        (st.code === 'none' ? '<span class="pill">' + t('guest') + '</span>' :
          '<span class="pill ok">' + (st.code === 'trial' ? t('trial') : (st.code === 'legacy' ? '✓' : t('active'))) + '</span>')) + '</div>' +
    (st.end ? '<div class="hint" style="margin-top:6px">' + t('startedOn') + ': ' + esc(st.start || '—') + ' · ' + t('endsOn') + ': ' + esc(st.end) + '</div>' : '') +
    '<div id="actline" class="hint"></div>' +
    (st.code === 'expired' ? '<div class="warnbox" style="margin-top:8px"><b>' + t('readOnlyTitle') + '</b><br>' + t('readOnlyBody') + '</div>' : '') +
    '</div>' + (st.code === 'trial' ? licCountdownHTML() : '');
  var redeem = MODE === 'account'
    ? '<div class="card"><h3>' + t('redeem') + '</h3><div class="row"><input id="rdc" placeholder="SANAD-XX-XXXX-XXXX-XXXX" style="flex:1;margin:0;direction:ltr" autocapitalize="characters"><button class="btn" onclick="redeemCode()">' + t('redeemBtn') + '</button></div></div>'
    : '<div class="card"><div class="hint">' + t('needLogin') + ' <button class="btn sm" onclick="go(\'account\')">' + t('signUp') + '</button></div></div>';
  var sl = (window.Sub && window.__stats !== undefined) ? Sub.seatsLeft(window.__stats) : null;
  var founding = sl === null || sl > 0;
  var cards = plans.map(function (p) {
    var f = (lang === 'ar' ? p.arF : p.enF) || [];
    var pr = founding ? (p.priceF || p.price) : p.price;
    var foundingNote = '';
    return '<div class="card"><div class="row between"><b>' + esc(lang === 'ar' ? p.ar : p.en) + '</b>' +
      (p.price ? '<span class="amt">' + pr + ' ' + t('sar') + ' <small style="opacity:.7">/ ' + (p.days > 100 ? t('perYear') : t('perMonth')) + '</small></span>' : '<span class="pill">' + (lang === 'ar' ? 'مجاني' : 'Free') + '</span>') + '</div>' + foundingNote +
      '<ul class="hint" style="margin:8px 0 0;padding-inline-start:18px">' + f.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      (p.id !== 'free' ? '<div class="row" style="margin-top:8px"><button class="btn s sm" onclick="payInfo(\'' + p.id + '\')">' + t('payBtn') + '</button></div>' : '') + '</div>';
  }).join('');
  if (window.Sub && window.__stats === undefined) {
    Sub.getStats().then(function (st) { window.__stats = st || {}; if (tab === 'sub') subscriptionView(); });
  }
  setTimeout(function () {
    var el = document.getElementById('actline');
    if (!el) return;
    if (LIC && LIC.upd && LIC.status && LIC.status !== 'trial' && LIC.status !== 'locked') {
      el.innerHTML = (lang === 'ar' ? 'آخر تفعيل: ' : 'Last activation: ') + esc(localStamp(LIC.upd));
      return;
    }
    myReq().then(function (r) {
      if (r) el.innerHTML = (lang === 'ar' ? 'آخر تفعيل: ' : 'Last activation: ') + esc(localStamp(r.activatedAt));
    });
  }, 120);
  $('#app').innerHTML = head(t('sub')) + statusCard + redeem +
    '<h3>' + t('plans') + '</h3>' + cards +
    '<div id="paybox"></div>' +
    '<div class="card"><div class="row between"><span class="hint">' + t('admin') + '</span><button class="btn s sm" onclick="go(\'admin\')">' + t('admin') + '</button></div></div>';
}
async function redeemCode() {
  var code = ($('#rdc').value || '').trim().toUpperCase();
  if (!code) return;
  try {
    var rec = await Sub.getCode(code);
    if (!rec) return toast(t('redeemBad'));
    if (rec.usedBy) return toast(t('redeemUsed'));
    await SanadAuth.fs('PATCH', 'sanad_codes/' + encodeURIComponent(code), {
      fields: { usedBy: Sub.fsVal(USER.uid), usedEmail: Sub.fsVal(USER.email || ''), usedAt: Sub.fsVal(new Date().toISOString()) }
    });
    var cur = D.sub && D.sub.end && new Date(D.sub.end + 'T23:59:59').getTime() > Date.now() ? D.sub.end : today();
    var forever = (+rec.days === 0);
    D.sub = { plan: rec.plan || 'month', start: (D.sub && D.sub.start) || today(), end: forever ? '' : Sub.addDays(cur, +rec.days || 30), code: code };
    save();
    if (window.Sub && USER) Sub.writeIndex(USER.uid, USER.email, D.co, D.sub).catch(function () {});
    if (window.Sub) Sub.bumpActivated().then(function (n) { if (n) window.__stats = { activated: n }; });
    toast(t('redeemOk'));
    subscriptionView();
  } catch (e) { toast(t('redeemBad') + ' (' + e.message + ')'); }
}
function adminView() {
  var hasKey = !!(D.admin && D.admin.hash);
  var unlocked = sessionStorage.getItem('sanad-admin') === '1';
  if (!hasKey) {
    $('#app').innerHTML = head(t('admin')) +
      '<div class="card"><h3>' + t('setKeyTitle') + '</h3><div class="hint">' + t('setKeyBody') + '</div>' +
      '<label style="margin-top:8px">' + t('adminKey') + '</label><input id="adk1" type="password" dir="ltr" autocomplete="new-password">' +
      '<label>' + t('adminKeyAgain') + '</label><input id="adk2" type="password" dir="ltr" autocomplete="new-password">' +
      '<div class="row" style="margin-top:6px"><button class="btn" onclick="adminSetKey()">' + t('saveKey') + '</button>' +
      '<button class="btn s sm" onclick="go(\'sub\')">' + t('back') + '</button></div></div>';
    return;
  }
  if (!unlocked) {
    $('#app').innerHTML = head(t('admin')) +
      '<div class="card"><label>' + t('adminKey') + '</label><input id="adk" type="password" dir="ltr" autocomplete="current-password">' +
      '<div class="row"><button class="btn" onclick="adminUnlock()">' + t('unlock') + '</button><button class="btn s sm" onclick="go(\'sub\')">' + t('back') + '</button></div>' +
      '<div class="hint" style="margin-top:8px"><a href="#" onclick="adminResetKey();return false">' + t('resetKey') + '</a></div></div>';
    return;
  }
  $('#app').innerHTML = head(t('admin')) +
    '<div class="card"><h3>' + t('genCode') + '</h3><div class="grid"><div><label>' + t('plans') + '</label><select id="adp"><option value="month">' + t('perMonth') + '</option><option value="year">' + t('perYear') + '</option></select></div>' +
    '<div><label>' + t('notes') + '</label><input id="adn"></div></div>' +
    '<div class="row"><button class="btn" onclick="adminGen()">' + t('genCode') + '</button><button class="btn s sm" onclick="go(\'sub\')">' + t('back') + '</button></div>' +
    '<div id="adout" class="hint" style="margin-top:8px"></div></div>' +
    '<div class="card"><h3>' + t('codes') + '</h3><div id="adcodes" class="hint">…</div></div>' +
    '<div class="card"><h3>' + (lang === 'ar' ? 'الحسابات التجريبية والترخيص' : 'Trial accounts & licensing') + '</h3>' +
    '<div class="hint">' + (lang === 'ar' ? 'كل حساب تجريبي: مين لسه في التجربة ومين خلص — وتقدر تفعّل أو تمدّد أو تقفل.' : 'Every trial account: who is still in trial and who finished — activate, extend or lock.') + '</div>' +
    '<div class="row" style="margin-top:6px"><button class="btn s sm" onclick="trialsLoad()">' + (lang === 'ar' ? 'تحديث' : 'Refresh') + '</button></div>' +
    '<div id="trialbox" class="hint" style="margin-top:8px">…</div></div>' +
    '<div class="card"><h3>' + t('companies') + '</h3><div id="adcos" class="hint">…</div></div>';
  adminLoad();
  trialsLoad();
}
async function adminSetKey() {
  var k1 = ($('#adk1').value || '').trim(), k2 = ($('#adk2').value || '').trim();
  if (k1.length < 8) return toast(t('keyShort'));
  if (k1 !== k2) return toast(t('keyMismatch'));
  D.admin = { hash: await Sub.hash(k1), set: new Date().toISOString().slice(0, 10) };
  save();
  sessionStorage.setItem('sanad-admin', '1');
  toast(t('keySaved'));
  adminView();
}
/* ---------- الفريق والصلاحيات (أعضاء حقيقيون على Firestore) ---------- */
var MEMCACHE = null, MEMBUSY = false;
function roleLabel(r) {
  var m = { owner: ['مالك / مدير', 'Owner'], accountant: ['محاسب', 'Accountant'], cashier: ['كاشير', 'Cashier'], store: ['أمين مخزن', 'Storekeeper'], viewer: ['مشاهدة فقط', 'Read only'] };
  var v = m[r] || [r, r];
  return lang === 'ar' ? v[0] : v[1];
}
function roleOptions(sel) {
  return ['owner', 'accountant', 'cashier', 'store', 'viewer'].map(function (r) {
    return '<option value="' + r + '"' + (r === sel ? ' selected' : '') + '>' + esc(roleLabel(r)) + '</option>';
  }).join('');
}
function teamView() {
  if (MODE !== 'account') {
    var ap0 = document.getElementById('app');
    ap0.innerHTML = head(t('team') || 'المستخدمون والصلاحيات', '') +
      '<div class="card"><div class="hint">' + (lang === 'ar'
        ? 'المستخدمون والصلاحيات بيتظبطوا بعد ما تدخل بحساب. سجّل دخول الأول.'
        : 'Users and permissions work after you sign in.') + '</div>' +
      '<div class="row" style="margin-top:8px"><button class="btn" onclick="go(\'account\')">' + t('signIn') + '</button></div></div>';
    return;
  }
  var ap = document.getElementById('app');
  var canManage = MYROLE === 'owner';
  ap.innerHTML = head(lang === 'ar' ? 'المستخدمون والصلاحيات' : 'Users & permissions', '<button class="btn s sm" onclick="go(\'set\')">‹ ' + t('back') + '</button>') +
    '<div class="card"><div class="row between"><div><b>' + esc((D.co && D.co.name) || (lang === 'ar' ? 'شركتي' : 'My company')) + '</b>' +
    '<div class="hint">' + (lang === 'ar' ? 'دورك: ' : 'Your role: ') + '<b>' + esc(roleLabel(MYROLE)) + '</b> · ' + esc(MYEMAIL) + '</div></div>' +
    '<span class="badge ok">' + (lang === 'ar' ? 'معزولة' : 'Isolated') + '</span></div></div>' +
    (canManage ? '<div class="card"><div class="row" style="gap:8px;flex-wrap:wrap">' +
      '<div class="grid"><div><label>' + (lang === 'ar' ? 'اسم المستخدم' : 'Username') + '</label><input id="muser" dir="ltr" placeholder="Sayed Ismail" style="margin:0" oninput="staffPreview()">' +
      '<div id="muser_err" class="hint" style="color:#b00020;display:none;margin-top:4px"></div>' +
      '<div id="muser_ok" class="hint" style="margin-top:4px"></div></div>' +
      '<div><label>' + (lang === 'ar' ? 'كلمة السر' : 'Password') + '</label><div class="row" style="margin:0"><input id="mpw" dir="ltr" value="' + staffPwGen() + '" style="flex:1;margin:0">' +
      '<button class="btn s sm" type="button" onclick="document.getElementById(\'mpw\').value=staffPwGen()">' + (lang === 'ar' ? 'اقتراح' : 'Suggest') + '</button></div></div></div>' +
      '<div class="row" style="margin-top:6px"><select id="mrole" style="width:auto">' + roleOptions('accountant') + '</select>' +
      '<button class="btn" onclick="staffAdd()">+ ' + (lang === 'ar' ? 'إضافة موظف' : 'Add staff') + '</button></div>' +
      '<div class="hint" style="margin-top:6px">' + (lang === 'ar'
        ? 'الموظف يدخل من «دخول الموظف» باسم المستخدم وكلمة السر — مفيش إيميل. تقدر تغيّر كلمة السر أو توقف الحساب في أي وقت.'
        : 'Staff sign in with the username and password — no email. You can change the password or disable the account anytime.') + '</div>' +
      '<details style="margin-top:8px"><summary class="hint">' + (lang === 'ar' ? 'إضافة عضو بالإيميل (اختياري)' : 'Add a member by email (optional)') + '</summary>' +
      '<input id="mmail" type="email" placeholder="' + (lang === 'ar' ? 'إيميل الموظف' : 'Member email') + '" style="margin-top:6px">' +
      '<div class="row" style="margin-top:6px"><button class="btn s" onclick="memberAdd()">+ ' + (lang === 'ar' ? 'إضافة بالإيميل' : 'Add by email') + '</button></div></details></div>' : '') +
    '<div id="memlist">' + '<div class="card"><div class="hint">…</div></div>' + '</div>' +
    '<div class="card"><h3 style="margin-top:0">' + (lang === 'ar' ? 'سجل العمليات' : 'Activity log') + '</h3>' +
      ((D.log || []).length ? '<div class="hint">' + (lang === 'ar' ? 'آخر ' + Math.min(60, D.log.length) + ' عملية — مين عملها وإمتى' : 'Last operations') + '</div>' +
        (D.log || []).slice(0, 60).map(function (x) {
          return '<div class="row between" style="border-top:1px solid #eef2f7;padding:5px 0;font-size:12.5px">' +
            '<span><b>' + esc(x.u || '—') + '</b> <span class="hint">' + esc(roleLabel(x.r) || x.r || '') + '</span> · ' + esc(x.a || '') + (x.ref ? ' — ' + esc(x.ref) : '') + '</span>' +
            '<span class="hint" dir="ltr" style="white-space:nowrap">' + esc((x.ts || '').slice(5, 16)) + '</span></div>';
        }).join('')
      : '<div class="empty">' + (lang === 'ar' ? 'مفيش عمليات مسجلة بعد' : 'No activity yet') + '</div>') + '</div>';
  memberLoad();
}
function permEditor(id) {
  var m = (MEMCACHE || []).filter(function (x) { return x.id === id; })[0];
  if (!m || !window.Roles) return;
  var cur = m.perms || Roles.permsFor(m.role);
  var box = document.getElementById('memlist'); if (!box) return;
  var head2 = '<div class="card"><div class="row between"><b>' + (lang === 'ar' ? 'صلاحيات ' : 'Permissions: ') + esc(String(m.email).split('@')[0]) + '</b>' +
    '<button class="btn s sm" onclick="MEMBUSY=false;memberLoad()">' + (lang === 'ar' ? 'رجوع' : 'Back') + '</button></div>' +
    '<div class="hint">' + (lang === 'ar' ? 'علّم اللي الموظف يقدر يعمله في كل قسم. «مالك» دايمًا كل الصلاحيات.' : 'Tick what this member may do in each section.') + '</div>' +
    '<div class="row" style="margin:6px 0;align-items:flex-end"><div><label>' + (lang === 'ar' ? 'أقصى خصم %' : 'Max discount %') + '</label>' +
      '<input id="pmmax" type="number" min="0" max="100" step="any" inputmode="decimal" value="' + (m.maxDisc === undefined || m.maxDisc === null ? 0 : n(m.maxDisc)) + '" style="width:96px;margin:0"></div>' +
      '<select id="pmtpl" style="width:auto">' + roleOptions(m.role) + '</select>' +
    '<button class="btn s sm" onclick="permTemplate(\'' + esc(id).replace(/'/g, "\\'") + '\')">' + (lang === 'ar' ? 'تعبئة من القالب' : 'Fill from role') + '</button></div>';
  var rows = Roles.SECT.map(function (sec) {
    var flags = cur[sec.id] || '';
    return '<div class="row between" style="border-top:1px solid #eef2f7;padding:6px 0"><b style="font-size:13px">' + esc(lang === 'ar' ? sec.ar : sec.en) + '</b><span>' +
      Roles.OPS.map(function (op) {
        return '<label style="display:inline-block;margin-inline-start:8px;font-size:12px"><input type="checkbox" data-sec="' + sec.id + '" data-op="' + op[0] + '"' + (flags.indexOf(op[0]) >= 0 ? ' checked' : '') + '> ' + esc(lang === 'ar' ? op[1] : op[2]) + '</label>';
      }).join('') + '</span></div>';
  }).join('');
  box.innerHTML = head2 + rows + '<div class="row" style="margin-top:8px"><button class="btn" onclick="permSave(\'' + esc(id).replace(/'/g, "\\'") + '\')">' + (window.Roles && Roles.T ? Roles.T('saveUser') : (lang === 'ar' ? 'حفظ' : 'Save')) + '</button></div></div>';
}
function permTemplate(id) {
  var m = (MEMCACHE || []).filter(function (x) { return x.id === id; })[0]; if (!m || !window.Roles) return;
  var sel = document.getElementById('pmtpl'), role = sel ? sel.value : m.role;
  var tpl = Roles.permsFor(role);
  Array.prototype.forEach.call(document.querySelectorAll('#memlist input[data-sec]'), function (cb) {
    var f = tpl[cb.getAttribute('data-sec')] || '';
    cb.checked = f.indexOf(cb.getAttribute('data-op')) >= 0;
  });
}
async function permSave(id) {
  var out = {};
  Array.prototype.forEach.call(document.querySelectorAll('#memlist input[data-sec]'), function (cb) {
    var sec = cb.getAttribute('data-sec'), op = cb.getAttribute('data-op');
    out[sec] = out[sec] || '';
    if (cb.checked && out[sec].indexOf(op) < 0) out[sec] += op;
  });
  var mf = {};
  Object.keys(out).forEach(function (k) { mf[k] = { stringValue: out[k] }; });
  try {
    var mx = n((document.getElementById('pmmax') || {}).value);
    await SanadAuth.fs('PATCH', 'sanad/' + CID + '/members/' + encodeURIComponent(id), { fields: { perms: { mapValue: { fields: mf } }, permsOn: { booleanValue: true }, maxDisc: { doubleValue: Math.max(0, Math.min(100, mx)) } } });
    toast(lang === 'ar' ? 'اتحفظت الصلاحيات' : 'Permissions saved');
    MEMBUSY = false; memberLoad();
  } catch (e) { toast('ERR ' + e.message); }
}
function staffPwGen() {
  var c = 'abcdefghjkmnpqrstuvwxyz23456789', s = '';
  for (var i = 0; i < 8; i++) s += c[Math.floor(Math.random() * c.length)];
  return s;
}
function staffErr(msg) {
  var e = document.getElementById('muser_err'), ok = document.getElementById('muser_ok');
  if (e) { e.textContent = msg || ''; e.style.display = msg ? 'block' : 'none'; }
  if (ok && msg) ok.textContent = '';
}
function staffPreview() {
  var raw = (document.getElementById('muser') || {}).value || '';
  var disp = SanadAuth.staffDisplay(raw), key = SanadAuth.staffKey(raw), ok = document.getElementById('muser_ok');
  staffErr('');
  if (!key) { if (ok) ok.textContent = ''; return; }
  if (/[^a-z0-9._\- ]/i.test(disp)) { staffErr(lang === 'ar' ? 'استخدم حروف إنجليزي وأرقام ومسافة بس' : 'Use English letters, digits and spaces only'); return; }
  if (ok) ok.textContent = (lang === 'ar' ? 'هيدخل باسم: ' : 'Signs in as: ') + disp + '  (' + key + ')';
}
async function staffAdd() {
  if (window.Roles && !Roles.guard('write')) return;
  if (MYROLE !== 'owner') return toast(lang === 'ar' ? 'الإضافة لصاحب الحساب بس' : 'Only the owner can add staff');
  var raw = (document.getElementById('muser').value || '');
  var disp = SanadAuth.staffDisplay(raw), un = SanadAuth.staffKey(raw);
  var pw = (document.getElementById('mpw').value || '').trim();
  var rl = document.getElementById('mrole').value;
  if (/[^a-z0-9._\- ]/i.test(disp)) return staffErr(lang === 'ar' ? 'استخدم حروف إنجليزي وأرقام ومسافة بس' : 'Use English letters, digits and spaces only');
  if (un.length < 3 || un.length > 24) return staffErr(lang === 'ar' ? 'اسم المستخدم ٣ حروف على الأقل' : 'Username: at least 3 characters');
  if (pw.length < 6) return staffErr(lang === 'ar' ? 'كلمة السر ٦ حروف على الأقل' : 'Password: 6+ characters');
  staffErr('');
  try {
    var r = await SanadAuth.createStaff(un, pw, CID);
    var em = String(r.email).toLowerCase();
    await SanadAuth.fs('PATCH', 'sanad/' + CID + '/members/' + encodeURIComponent(em), { fields: {
      role: { stringValue: rl }, email: { stringValue: em }, username: { stringValue: disp }, staffKey: { stringValue: un },
      uid: { stringValue: r.uid }, active: { booleanValue: true }, addedAt: { stringValue: nowISO() } } });
    try { await SanadAuth.fs('PATCH', 'sanad_invites/' + encodeURIComponent(em), { fields: {
      company: { stringValue: CID }, role: { stringValue: rl }, by: { stringValue: MYEMAIL || '' } } }); } catch (e) {}
    toast(lang === 'ar' ? 'اتضاف الموظف — اسم المستخدم: ' + disp : 'Staff added: ' + disp);
    document.getElementById('muser').value = '';
    var okEl = document.getElementById('muser_ok'); if (okEl) okEl.textContent = '';
    document.getElementById('mpw').value = staffPwGen();
    MEMBUSY = false; memberLoad();
  } catch (e) {
    var m = String(e.message || '');
    staffErr(/EMAIL_EXISTS/.test(m) ? (lang === 'ar' ? 'الاسم ده محجوز — جرّب اسم تاني' : 'That username is taken')
      : (lang === 'ar' ? 'مش قادر أضيف: ' : 'Failed: ') + m);
  }
}
async function staffPwChange(id) {
  var un = String(id).split('@')[0];
  var oldP = await uiPrompt(lang === 'ar' ? 'كلمة السر الحالية للموظف ' + un : 'Current password');
  if (!oldP) return;
  var newP = await uiPrompt(lang === 'ar' ? 'كلمة السر الجديدة (٦ حروف على الأقل)' : 'New password (6+)');
  if (!newP || newP.length < 6) return toast(lang === 'ar' ? 'كلمة السر قصيرة' : 'Too short');
  try { await SanadAuth.setStaffPassword(un, oldP, newP, CID); toast(lang === 'ar' ? 'اتغيرت كلمة السر' : 'Password changed'); }
  catch (e) { toast(lang === 'ar' ? 'كلمة السر الحالية غلط' : 'Wrong current password'); }
}
async function staffToggle(id, on) {
  try {
    await SanadAuth.fs('PATCH', 'sanad/' + CID + '/members/' + encodeURIComponent(id), { fields: { active: { booleanValue: !!on } } });
    toast(on ? (lang === 'ar' ? 'اتفتح الحساب' : 'Enabled') : (lang === 'ar' ? 'اتوقف الحساب' : 'Disabled'));
    MEMBUSY = false; memberLoad();
  } catch (e) { toast('ERR ' + e.message); }
}
async function staffSignIn() {
  var un = SanadAuth.staffKey((document.getElementById('su_user') || {}).value || '');
  var code = SanadAuth.codeKey((document.getElementById('su_code') || {}).value || '');
  var pw = ((document.getElementById('su_pw') || {}).value || '').trim();
  var msg = lang === 'ar' ? 'بيانات الدخول غلط' : 'Invalid sign-in details';
  if (!un || !pw || !code) return toast(msg);
  try {
    await SanadAuth.signInStaff(un, code, pw);
    try { sessionStorage.setItem('su_code', code); } catch (e) {}
  } catch (e) { toast(msg); }
}
async function memberLoad() {
  var box = document.getElementById('memlist'); if (!box || MEMBUSY) return;
  MEMBUSY = true;
  try {
    var j = await SanadAuth.fs('GET', 'sanad/' + CID + '/members?pageSize=100');
    var docs = (j && j.documents) || [];
    MEMCACHE = docs.map(function (d) {
      var f = d.fields || {}, g = function (k) { return f[k] ? (f[k].stringValue !== undefined ? f[k].stringValue : (f[k].booleanValue !== undefined ? f[k].booleanValue : f[k].integerValue)) : ''; };
      var pr = null;
      try {
        var pf = f.perms && f.perms.mapValue && f.perms.mapValue.fields;
        if (pf) { pr = {}; Object.keys(pf).forEach(function (k) { pr[k] = (pf[k] && pf[k].stringValue) || ''; }); }
        else if (f.perms && f.perms.stringValue) { pr = JSON.parse(f.perms.stringValue); }
      } catch (e) { pr = null; }
      return { id: d.name.split('/').pop(), name: g('name'), email: g('email') || d.name.split('/').pop(), role: g('role') || 'viewer', active: g('active') !== false, username: g('username'), perms: pr, maxDisc: (f.maxDisc && (f.maxDisc.doubleValue !== undefined ? f.maxDisc.doubleValue : f.maxDisc.integerValue)) };
    });
    /* صف المالك القديم (مفتاحه uid) بيتشال لما يبقى فيه صف بنفس الإيميل — عشان مايظهرش مرتين */
    try {
      var byMail = {};
      MEMCACHE.forEach(function (m) { var e2 = String(m.email || '').toLowerCase(); if (e2.indexOf('@') > 0) byMail[e2] = 1; });
      var dup = MEMCACHE.filter(function (m) { return m.id === CID && byMail[String(m.email || '').toLowerCase()]; });
      if (MYROLE === 'owner' && dup.length) {
        dup.forEach(function (d) { SanadAuth.fs('DELETE', 'sanad/' + CID + '/members/' + encodeURIComponent(d.id)).catch(function () {}); });
        MEMCACHE = MEMCACHE.filter(function (m) { return m.id !== CID; });
      }
    } catch (e) {}
    if (MYROLE === 'owner') {
      MEMCACHE.forEach(function (m) {
        var em = String(m.email || '').toLowerCase();
        if (!em || em === MYEMAIL || em.indexOf('@') < 0) return;
        SanadAuth.fs('PATCH', 'sanad_invites/' + encodeURIComponent(em), { fields: {
          company: { stringValue: CID }, role: { stringValue: m.role || 'accountant' },
          by: { stringValue: MYEMAIL || '' }, addedAt: { stringValue: nowISO() } } }).catch(function () {});
      });
    }
    if (!MEMCACHE.length) {
      box.innerHTML = '<div class="card"><div class="empty-state"><div class="es-ico">👥</div><b>' + (lang === 'ar' ? 'لسه مفيش أعضاء' : 'No members yet') + '</b><div class="hint">' + (lang === 'ar' ? 'ضيف أول موظف من الفورم فوق.' : 'Add your first member above.') + '</div></div></div>';
      return;
    }
    box.innerHTML = '<div class="card" style="padding:0"><div class="mlist">' + MEMCACHE.map(function (m) {
      var isStaff = String(m.email).indexOf('@staff.sanad.local') > 0;
      var shown = isStaff ? (m.username || String(m.email).split('@')[0]) : m.email;
      return '<div class="mrow"><div class="mrow-main"><b>' + esc(m.name || shown) + '</b><div class="hint">' + esc(shown) + (isStaff ? (m.active ? '' : ' · ' + (lang === 'ar' ? 'موقوف' : 'disabled')) : '') + '</div></div>' +
        '<span class="badge ' + (m.role === 'owner' ? 'mid' : (m.active ? 'ok' : 'no')) + '">' + esc(roleLabel(m.role)) + '</span>' +
        (MYROLE === 'owner' && m.role !== 'owner' ? '<button class="btn s sm" onclick="permEditor(\'' + esc(m.id).replace(/'/g, "\\'") + '\')">' + (lang === 'ar' ? 'الصلاحيات' : 'Permissions') + '</button>' : '') +
        (MYROLE === 'owner' && m.role !== 'owner' && isStaff ? '<button class="btn s sm" onclick="staffPwChange(\'' + esc(m.id).replace(/'/g, "\\'") + '\')">' + (lang === 'ar' ? 'كلمة السر' : 'Password') + '</button>' +
          '<button class="btn s sm" onclick="staffToggle(\'' + esc(m.id).replace(/'/g, "\\'") + '\',' + (m.active ? 'false' : 'true') + ')">' + (m.active ? (lang === 'ar' ? 'إيقاف' : 'Disable') : (lang === 'ar' ? 'تشغيل' : 'Enable')) + '</button>' : '') +
        (MYROLE === 'owner' && m.role !== 'owner' ? '<button class="btn d sm" onclick="memberDel(\'' + esc(m.id).replace(/'/g, "\\'") + '\')">' + t('del') + '</button>' : '') +
        '</div>';
    }).join('') + '</div></div>';
  } catch (e) {
    box.innerHTML = '<div class="card"><div class="hint">' + (lang === 'ar'
      ? 'مش قادر أقرا الأعضاء دلوقتي — الصلاحيات محتاجة قواعد Firestore الجديدة تتشر.'
      : 'Cannot read members — needs the new Firestore rules published.') + '</div></div>';
  } finally { MEMBUSY = false; }
}
async function memberAdd() {
  var em = (document.getElementById('mmail').value || '').trim().toLowerCase();
  var rl = document.getElementById('mrole').value;
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { toast(lang === 'ar' ? 'اكتب إيميل صحيح' : 'Enter a valid email'); return; }
  if (limitBlockUser()) return;
  try {
    await SanadAuth.fs('PATCH', 'sanad/' + CID + '/members/' + encodeURIComponent(em), { fields: {
      role: { stringValue: rl }, email: { stringValue: em }, name: { stringValue: '' },
      active: { booleanValue: true }, addedAt: { stringValue: nowISO() } } });
    try {
      await SanadAuth.fs('PATCH', 'sanad_invites/' + encodeURIComponent(em), { fields: {
        company: { stringValue: CID }, role: { stringValue: rl },
        by: { stringValue: MYEMAIL || '' }, addedAt: { stringValue: nowISO() } } });
    } catch (e) {}
    document.getElementById('mmail').value = '';
    toast(lang === 'ar' ? 'اتضاف' : 'Added');
    MEMBUSY = false; memberLoad();
  } catch (e) {
    alert(lang === 'ar' ? 'الإضافة محتاجة قواعد Firestore الجديدة تتشر.' : 'Adding needs the new Firestore rules published.');
  }
}
async function memberDel(id) {
  if (!confirm(lang === 'ar' ? 'أشيل العضو ده؟' : 'Remove this member?')) return;
  try {
    await SanadAuth.fs('DELETE', 'sanad/' + CID + '/members/' + encodeURIComponent(id));
    try { await SanadAuth.fs('DELETE', 'sanad_invites/' + encodeURIComponent(id)); } catch (e) {}
    toast(lang === 'ar' ? 'اتشال' : 'Removed');
    MEMBUSY = false; memberLoad();
  } catch (e) { alert('ERR ' + e.message); }
}

/* ---------- نسخة احتياطية: تصدير JSON ---------- */
function dlJson(obj, fn) {
  try {
    var b = new Blob([JSON.stringify(obj, null, 1)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(b); a.download = fn;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); if (a.parentNode) a.parentNode.removeChild(a); }, 1500);
    toast(lang === 'ar' ? 'اتنزّل الملف' : 'File downloaded');
  } catch (e) { alert('ERR ' + e.message); }
}
function safeName(x) { return String(x || 'company').replace(/[^\w\u0600-\u06FF-]+/g, '-').slice(0, 40); }
function exportMine() {
  dlJson({ app: 'sanad', exportedAt: new Date().toISOString(), company: CID, email: MYEMAIL, data: D },
    'sanad-' + safeName((D.co && D.co.name) || MYEMAIL) + '-' + today() + '.json');
}
/* ---------- لوحة الشركات (أدمن المنصة) ---------- */
/* ---------- سياسة الاحتفاظ: تنظيف فعلي من لوحة المنصة ---------- */
function daysSince(d) {
  var t = bDateMs(d); if (t === null) return null;
  return Math.floor((Date.now() - t) / 86400000);
}
function retentionRows() {
  var rows = [];
  (CU || []).forEach(function (c) {
    var dEnd = c.end ? daysSince(c.end) : null, dUpd = c.updated ? daysSince(c.updated) : null;
    var plan = String(c.plan || '');
    if (dEnd !== null && dEnd > 90) rows.push({ id: c.id, name: c.name || c.email || c.id.slice(0, 8), why: (lang === 'ar' ? 'اشتراك انتهى من ' : 'ended ') + dEnd + (lang === 'ar' ? ' يوم' : 'd ago'), kind: 'closed' });
    else if (plan === 'trial' && dUpd !== null && dUpd > 180) rows.push({ id: c.id, name: c.name || c.email || c.id.slice(0, 8), why: (lang === 'ar' ? 'تجربة غير مستخدمة من ' : 'unused trial ') + dUpd + (lang === 'ar' ? ' يوم' : 'd'), kind: 'trial' });
  });
  return rows;
}
async function purgeCompany(uid) {
  if (!IS_OWNER) return;
  var subs = ['members', 'files', 'invoices', 'payments', 'expenses'];
  var n0 = 0;
  for (var i = 0; i < subs.length; i++) {
    try {
      var j = await SanadAuth.fs('GET', 'sanad/' + uid + '/' + subs[i] + '?pageSize=300');
      var docs = (j && j.documents) || [];
      for (var k = 0; k < docs.length; k++) {
        var id = docs[k].name.split('/').pop();
        try { await SanadAuth.fs('DELETE', 'sanad/' + uid + '/' + subs[i] + '/' + id); n0++; } catch (e) {}
      }
    } catch (e) {}
  }
  var tops = ['sanad/' + uid, 'sanad_index/' + uid, 'sanad_customers/' + uid, 'sanad_lic/' + uid, 'sanad_trials/' + uid];
  for (var m = 0; m < tops.length; m++) { try { await SanadAuth.fs('DELETE', tops[m]); n0++; } catch (e) {} }
  return n0;
}
async function retentionPurge(uid, name) {
  if (!IS_OWNER) return;
  var msg = lang === 'ar'
    ? 'حذف نهائي لبيانات «' + name + '»؟ ده بيمسح كل بيانات الشركة ومستنداتها ولا يمكن الرجوع فيه.'
    : 'Permanently delete all data for "' + name + '"? This removes every record and cannot be undone.';
  if (!(await uiConfirm(msg))) return;
  try {
    var n0 = await purgeCompany(uid);
    toast(lang === 'ar' ? 'اتمسح نهائيًا (' + n0 + ' وثيقة)' : 'Purged (' + n0 + ' docs)');
    cuLoad();
  } catch (e) { toast('ERR ' + e.message); }
}
function retentionCard() {
  if (!IS_OWNER) return '';
  var rows = retentionRows(), ar = lang === 'ar';
  return '<div class="card"><div class="row between"><div><b>' + (ar ? 'الاحتفاظ والتنظيف' : 'Retention and cleanup') + '</b>' +
    '<div class="hint">' + (ar ? 'حسب السياسة: ٩٠ يوم بعد انتهاء الاشتراك، و١٨٠ يوم للتجربة غير المستخدمة.' : 'Policy: 90 days after subscription ends, 180 days for unused trials.') + '</div></div></div>' +
    (rows.length ? '<div class="tw"><table><tr><th>' + (ar ? 'الشركة' : 'Company') + '</th><th>' + (ar ? 'السبب' : 'Reason') + '</th><th></th></tr>' +
      rows.map(function (r) {
        return '<tr><td>' + esc(r.name) + '</td><td>' + esc(r.why) + '</td><td><button class="btn d sm" onclick="retentionPurge(\'' + r.id + '\',\'' + String(r.name).replace(/'/g, '') + '\')">' + (ar ? 'حذف نهائي' : 'Purge') + '</button></td></tr>';
      }).join('') + '</table></div>' : '<div class="hint">' + (ar ? 'مفيش حسابات عدّت مدة الاحتفاظ دلوقتي.' : 'No accounts past the retention window.') + '</div>') + '</div>';
}
function companiesView() {
  var ap = document.getElementById('app');
  ap.innerHTML = head(lang === 'ar' ? 'الشركات على سند' : 'Companies on SANAD', '<button class="btn s sm" onclick="go(\'home\')">‹ ' + t('home') + '</button>') +
    retentionCard() +
    '<div class="card"><div class="row between"><div><b>' + (lang === 'ar' ? 'لوحة المنصة' : 'Platform panel') + '</b><div class="hint">' +
    (lang === 'ar' ? 'كل شركة بياناتها معزولة — من هنا توقف أو تفعّل أي شركة.' : 'Each company is isolated — suspend or activate here.') +
    '</div></div><button class="btn s sm" onclick="companiesLoad()">' + (lang === 'ar' ? 'تحديث' : 'Refresh') + '</button></div></div>' +
    '<div id="colist"><div class="card"><div class="hint">…</div></div></div>';
  companiesLoad();
}
async function companiesLoad() {
  var box = document.getElementById('colist'); if (!box) return;
  box.innerHTML = '<div class="card"><div class="hint">…</div></div>';
  try {
    var j = await SanadAuth.fs('GET', 'sanad_index?pageSize=300');
    var docs = (j && j.documents) || [];
    if (!docs.length) { box.innerHTML = '<div class="card"><div class="empty-state"><div class="es-ico">🏢</div><b>' + (lang === 'ar' ? 'مفيش شركات مسجلة' : 'No companies yet') + '</b></div></div>'; return; }
    box.innerHTML = '<div class="card" style="padding:0"><div class="mlist">' + docs.map(function (d) {
      var uid = d.name.split('/').pop(), f = d.fields || {};
      var g = function (k) { return f[k] ? (f[k].stringValue !== undefined ? f[k].stringValue : f[k].integerValue) : ''; };
      var end = g('end'), plan = g('plan') || 'trial';
      var left = end ? Math.round((new Date(end + 'T00:00:00').getTime() - new Date().setHours(0, 0, 0, 0)) / 86400000) : null;
      var st = left === null ? plan : (left < 0 ? (lang === 'ar' ? 'منتهية' : 'expired') : (lang === 'ar' ? 'باقي ' + left + ' يوم' : left + 'd left'));
      var mem = g('members') || 1, upd = String(g('updated') || '').slice(0, 10);
      return '<div class="mrow"><div class="mrow-main"><b>' + esc(g('name') || g('email') || uid.slice(0, 8)) + '</b>' +
        '<div class="hint">' + esc(g('email')) + ' · ' + esc(end || '—') + ' · ' + mem + (lang === 'ar' ? ' عضو' : ' members') + (upd ? (' · ' + (lang === 'ar' ? 'آخر نشاط ' : 'last ') + esc(upd)) : '') + '</div></div>' +
        '<span class="badge ' + (left !== null && left < 0 ? 'no' : 'ok') + '">' + esc(st) + '</span>' +
        '<div class="row" style="gap:6px"><button class="btn g sm" onclick="licSet(\'' + uid + '\',\'active\',30)">' + (lang === 'ar' ? 'تفعيل ٣٠ يوم' : '+30d') + '</button>' +
        '<button class="btn d sm" onclick="licSet(\'' + uid + '\',\'locked\',0)">' + (lang === 'ar' ? 'إيقاف' : 'Suspend') + '</button></div></div>';
    }).join('') + '</div></div>';
  } catch (e) {
    box.innerHTML = '<div class="card"><div class="hint">' + (lang === 'ar' ? 'مش قادر أقرا الشركات — محتاجة القواعد الجديدة.' : 'Cannot read companies — needs the new rules.') + '</div></div>';
  }
}

async function adminResetKey() {
  if (!(await uiConfirm(t('resetKeyAsk')))) return;
  D.admin = null; save(); sessionStorage.removeItem('sanad-admin'); adminView();
}
async function adminUnlock() {
  var k = $('#adk').value;
  if (await Sub.checkAdmin(k, D.admin && D.admin.hash)) { sessionStorage.setItem('sanad-admin', '1'); adminView(); }
  else toast(t('wrongKey'));
}
async function trialsLoad() {
  var box = document.getElementById('trialbox'); if (!box) return;
  box.innerHTML = '…';
  try {
    var j = await SanadAuth.fs('GET', 'sanad_trials?pageSize=100');
    var docs = (j && j.documents) || [];
    if (!docs.length) { box.innerHTML = (lang === 'ar' ? 'مفيش حسابات تجريبية لسه.' : 'No trial accounts yet.'); return; }
    box.innerHTML = docs.map(function (d) {
      var uid = d.name.split('/').pop(), f = d.fields || {};
      var g = function (k) { return f[k] ? (f[k].stringValue !== undefined ? f[k].stringValue : f[k].integerValue) : ''; };
      var end = g('end'), left = end ? Math.round((new Date(end + 'T00:00:00').getTime() - new Date().setHours(0, 0, 0, 0)) / 86400000) : null;
      var st = left === null ? g('status') : (left < 0 ? (lang === 'ar' ? 'خلصت' : 'ended') : (lang === 'ar' ? 'باقي ' + left + ' يوم' : left + ' days left'));
      return '<div style="border-top:1px solid #eef2f6;padding:8px 0">' +
        '<div class="row between"><b>' + esc(g('company') || g('email') || uid.slice(0, 8)) + '</b><span class="pill ' + (left !== null && left < 0 ? 'no' : 'ok') + '">' + esc(st) + '</span></div>' +
        '<div class="hint">' + esc(g('email')) + ' · ' + esc(end) + '</div>' +
        '<div class="row" style="margin-top:6px">' +
        '<button class="btn g sm" onclick="licSet(\'' + uid + '\',\'active\',30)">' + (lang === 'ar' ? 'تفعيل ٣٠ يوم' : 'Activate 30d') + '</button>' +
        '<button class="btn s sm" onclick="licSet(\'' + uid + '\',\'trial\',7)">' + (lang === 'ar' ? 'تمديد ٧ أيام' : 'Extend 7d') + '</button>' +
        '<button class="btn d sm" onclick="licSet(\'' + uid + '\',\'locked\',0)">' + (lang === 'ar' ? 'قفل' : 'Lock') + '</button></div></div>';
    }).join('');
  } catch (e) {
    box.innerHTML = (lang === 'ar' ? 'مش قادر أقرا الحسابات التجريبية — الصلاحية محتاجة القواعد الجديدة تتنشر.' : 'Cannot read trial accounts — needs the new rules published.');
  }
}
async function licSet(uid, status, days) {
  try {
    var end = days ? Sub.addDays(today(), days) : today();
    await SanadAuth.fs('PATCH', 'sanad_lic/' + uid, { fields: {
      status: Sub.fsVal(status), plan: Sub.fsVal(status === 'trial' ? 'trial' : 'paid'),
      start: Sub.fsVal(today()), end: Sub.fsVal(end), updated: Sub.fsVal(new Date().toISOString())
    } });
    try { await SanadAuth.fs('PATCH', 'sanad_trials/' + uid, { fields: { status: Sub.fsVal(status === 'active' ? 'active' : (status === 'locked' ? 'locked' : 'trial')), end: Sub.fsVal(end) } }); } catch (e) {}
    toast(lang === 'ar' ? 'اتحدث' : 'Updated'); trialsLoad();
  } catch (e) {
    alert(lang === 'ar' ? 'الكتابة على الترخيص محتاجة قواعد Firestore الجديدة تتشر (sanad_lic للأدمن بس).' : 'Writing the license needs the new Firestore rules (admin-only sanad_lic).');
  }
}
async function adminGen() {
  try {
    var code = await Sub.createCode($('#adp').value, $('#adn').value, D.admin && D.admin.hash);
    $('#adout').innerHTML = '<b style="direction:ltr;display:inline-block;font-size:15px">' + esc(code) + '</b>';
    adminLoad();
  } catch (e) { $('#adout').textContent = 'ERR ' + e.message; }
}
async function adminLoad() {
  try {
    var codes = await Sub.listCodes(), cos = await Sub.listCompanies();
    var rev = 0;
    codes.forEach(function (c) { if (c.usedBy) rev += (Sub.planById(c.plan) || { price: 0 }).price; });
    $('#adcodes').innerHTML = '<div class="hint">' + t('revenue') + ': <b>' + rev + ' ' + t('sar') + '</b></div>' +
      '<div class="tw"><table><tr><th>' + t('code') + '</th><th>' + t('plans') + '</th><th>' + t('usedBy') + '</th></tr>' +
      (codes.map(function (c) {
        return '<tr><td style="direction:ltr">' + esc(c.code) + '</td><td>' + esc(c.plan) + '</td><td>' + (c.usedBy ? esc(c.usedEmail || c.usedBy) + '<br><small>' + esc((c.usedAt || '').slice(0, 10)) + '</small>' : '<span class="pill">' + t('notUsed') + '</span>') + '</td></tr>';
      }).join('') || '<tr><td colspan="3">—</td></tr>') + '</table></div>';
    $('#adcos').innerHTML = '<div class="tw"><table><tr><th>' + t('name') + '</th><th>' + t('email') + '</th><th>' + t('plans') + '</th><th>' + t('endsOn') + '</th></tr>' +
      (cos.map(function (c) { return '<tr><td>' + esc(c.name || '—') + '</td><td style="direction:ltr">' + esc(c.email || '') + '</td><td>' + esc(c.plan || '') + '</td><td>' + esc(c.end || '—') + '</td></tr>'; }).join('') || '<tr><td colspan="4">—</td></tr>') + '</table></div>';
  } catch (e) { $('#adcodes').textContent = 'ERR ' + e.message; $('#adcos').textContent = ''; }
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
  if (h && (TABS.indexOf(h) >= 0 || h === 'account' || h === 'pos' || h === 'sub' || h === 'admin')) tab = h;
  return false;
}

/* ---------- go ---------- */
if ('serviceWorker' in navigator) { navigator.serviceWorker.register('sw.js').catch(function () { }); }
boot();

/* ---------- الموازنة التقديرية مقابل الفعلي ---------- */
function budgetMonth() {
  var m = (($('#bdMonth') || {}).value || '');
  if (/^[0-9]{4}-[0-9]{2}$/.test(m)) return m;
  var d = new Date();
  return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2);
}
function budgetOf(month) { D.budget = D.budget || {}; return D.budget[month] || {}; }
function budgetSet(month, cat, val) {
  D.budget = D.budget || {};
  var b = D.budget[month] || {};
  if (val === null) delete b[cat]; else b[cat] = n(val);
  if (Object.keys(b).length) D.budget[month] = b; else delete D.budget[month];
  save();
}
function budgetActual(month, cat) {
  var t = 0;
  (D.expenses || []).forEach(function (e) {
    if (e.st === 'pending') return;
    if (String(e.cat || '') !== cat) return;
    if (String(e.date || '').slice(0, 7) !== month) return;
    t = n(t + n(e.amt) * (e.vat ? 1 + vatR() : 1));
  });
  return n(t);
}
function budgetRows(month) {
  var b = budgetOf(month), out = [];
  Object.keys(b).forEach(function (cat) {
    var bud = n(b[cat]), act = budgetActual(month, cat);
    out.push({ cat: cat, bud: bud, act: act, dif: n(bud - act), pct: bud > 0 ? n((act - bud) / bud * 100) : null });
  });
  out.sort(function (x, y) { return y.act - x.act; });
  return out;
}
function budgetView() {
  var ar = lang === 'ar';
  var month = budgetMonth();
  var rows = budgetRows(month);
  var tB = 0, tA = 0;
  rows.forEach(function (r) { tB = n(tB + r.bud); tA = n(tA + r.act); });
  var over = rows.filter(function (r) { return r.bud > 0 && r.pct !== null && r.pct >= 10; });
  var cats = catsList();
  var used = {};
  rows.forEach(function (r) { used[r.cat] = 1; });
  var free = cats.filter(function (c) { return !used[c]; });
  var body = rows.map(function (r) {
    var cls = r.dif >= 0 ? 'style="color:#0a7d43;font-weight:700"' : 'style="color:#b3261e;font-weight:700"';
    var pctTxt = r.pct === null ? '—' : (r.pct > 0 ? '+' : '') + f(r.pct) + '%';
    return '<tr>' +
      '<td>' + esc(r.cat) + '</td>' +
      '<td class="num">' + f(r.bud) + '</td>' +
      '<td class="num">' + f(r.act) + '</td>' +
      '<td class="num"' + cls + '>' + (r.dif >= 0 ? '+' : '') + f(r.dif) + '</td>' +
      '<td class="num"' + cls + '>' + pctTxt + '</td>' +
      '<td><button class="ico" title="' + (ar ? 'تعديل' : 'Edit') + '" onclick="budgetEdit(\'' + esc(r.cat) + '\')">✎</button>' +
      '<button class="ico" title="' + (ar ? 'حذف' : 'Delete') + '" onclick="budgetDel(\'' + esc(r.cat) + '\')">🗑</button></td></tr>';
  }).join('');
  var banner = '';
  if (over.length) {
    banner = '<div class="card" style="border-color:#f0b4ae;background:#fff7f6;margin-bottom:8px"><b style="color:#b3261e">' +
      (ar ? '⚠️ تجاوز الموازنة: ' : '⚠️ Over budget: ') + '</b>' +
      over.map(function (r) { return esc(r.cat) + ' (+' + f(r.pct) + '%)'; }).join(' · ') + '</div>';
  }
  $('#app').innerHTML =
    '<div class="pg-hd"><div class="pg-hd-t"><h1>' + (ar ? 'الموازنة التقديرية مقابل الفعلي' : 'Budget vs actual') + '</h1>' +
      '<div class="pg-stats"><span>' + (ar ? 'الموازنة' : 'Budget') + ' <b>' + f(tB) + '</b></span>' +
      '<span>' + (ar ? 'الفعلي' : 'Actual') + ' <b>' + f(tA) + '</b></span>' +
      '<span>' + (ar ? 'الفرق' : 'Variance') + ' <b>' + (tB - tA >= 0 ? '+' : '') + f(n(tB - tA)) + '</b></span></div></div>' +
      '<div class="row pg-acts"><input type="month" id="bdMonth" value="' + month + '" onchange="budgetView()" style="max-width:180px">' +
      '<button class="btn s sm" onclick="budgetCopyPrev()">' + (ar ? 'انسخ موازنة الشهر السابق' : 'Copy last month\'s budget') + '</button>' +
      '<button class="btn s sm" onclick="printReport()">' + t('printRep') + '</button></div></div>' +
    banner +
    '<div class="card"><div class="grid"><div><label>' + (ar ? 'بند المصروف' : 'Expense item') + '</label><select id="bdCat">' +
      (free.length ? free : cats).map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('') + '</select></div>' +
      '<div><label>' + (ar ? 'مبلغ الموازنة' : 'Budget amount') + '</label><input id="bdAmt" type="number" step="any" inputmode="decimal"></div>' +
      '<button class="btn" onclick="budgetAdd()">' + (ar ? 'أضف بند' : 'Add item') + '</button></div>' +
      '<div class="hint">' + (ar ? 'الفعلي = مصروفات الشهر لنفس البند شاملة الضريبة، وبدون العمليات المعلّقة.' : 'Actual = this month\'s expenses for the same item, including VAT and excluding pending items.') + '</div></div>' +
    '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
      '<th>' + (ar ? 'البند' : 'Item') + '</th><th class="num">' + (ar ? 'الموازنة' : 'Budget') + '</th>' +
      '<th class="num">' + (ar ? 'الفعلي' : 'Actual') + '</th><th class="num">' + (ar ? 'الفرق' : 'Variance') + '</th>' +
      '<th class="num">' + (ar ? 'النسبة' : '%') + '</th><th></th></tr></thead><tbody>' +
      (body || '<tr><td colspan="6" class="hint">' + (ar ? 'مفيش بنود موازنة لهذا الشهر — أضف أول بند من فوق.' : 'No budget items for this month — add the first one above.') + '</td></tr>') +
      (rows.length ? '<tr class="tot"><td><b>' + (ar ? 'الإجمالي' : 'Total') + '</b></td><td class="num"><b>' + f(tB) + '</b></td><td class="num"><b>' + f(tA) + '</b></td>' +
        '<td class="num"><b>' + (tB - tA >= 0 ? '+' : '') + f(n(tB - tA)) + '</b></td><td class="num"><b>' + (tB > 0 ? f(n((tA - tB) / tB * 100)) + '%' : '—') + '</b></td><td></td></tr>' : '') +
      '</tbody></table></div>';
}
function budgetAdd() {
  if (window.Roles && !Roles.guard('write')) return;
  var ar = lang === 'ar';
  var cat = (($('#bdCat') || {}).value || '').trim();
  var amt = n((($('#bdAmt') || {}).value || ''));
  if (!cat) return toast(ar ? 'اختر بندًا' : 'Choose an item');
  if (!(amt > 0)) return toast(ar ? 'اكتب مبلغ الموازنة' : 'Enter the budget amount');
  budgetSet(budgetMonth(), cat, amt);
  budgetView();
}
function budgetEdit(cat) {
  if (window.Roles && !Roles.guard('write')) return;
  var ar = lang === 'ar', month = budgetMonth();
  var cur = n(budgetOf(month)[cat]);
  var v = prompt((ar ? 'مبلغ موازنة «' : 'Budget for «') + cat + (ar ? '» لشهر ' : '» in ') + month, cur);
  if (v === null) return;
  var amt = n(v);
  if (!(amt > 0)) return toast(ar ? 'المبلغ لازم يكون أكبر من صفر' : 'The amount must be greater than zero');
  budgetSet(month, cat, amt);
  budgetView();
}
function budgetDel(cat) {
  if (window.Roles && !Roles.guard('del')) return;
  if (!confirm(t('confirmDel'))) return;
  budgetSet(budgetMonth(), cat, null);
  budgetView();
}
function budgetCopyPrev() {
  if (window.Roles && !Roles.guard('write')) return;
  var ar = lang === 'ar', month = budgetMonth();
  var d = new Date(month + '-01T00:00:00');
  d.setMonth(d.getMonth() - 1);
  var prev = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2);
  var src = budgetOf(prev);
  if (!Object.keys(src).length) return toast(ar ? 'مفيش موازنة في الشهر السابق' : 'There is no budget in the previous month');
  D.budget = D.budget || {};
  var dst = D.budget[month] || {};
  Object.keys(src).forEach(function (k) { if (!(k in dst)) dst[k] = n(src[k]); });
  D.budget[month] = dst;
  save();
  budgetView();
  toast(ar ? 'اتنسخت موازنة ' + prev : 'Copied the budget of ' + prev);
}
