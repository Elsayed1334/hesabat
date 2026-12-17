/* سند — قسم «رفيق المحاسب»: حاسبات محاسبية جاهزة
   المعادلات منقولة كما هي من كود رفيق المحاسب (rafiq.itqan-ifrs.com/app.js) بدون تغيير في الرياضيات. */
(function () {
  var cur = null;
  var res = {};              // نتائج آخر حساب لكل حاسبة (للطباعة)

  function L(a, e) { return (window.lang === 'en') ? e : a; }
  function num(id) { var el = document.getElementById(id); var v = el ? parseFloat(String(el.value).replace(/[^\d.\-]/g, '')) : 0; return isFinite(v) ? v : 0; }
  function fm(x) { try { return (typeof f === 'function') ? f(x) : Number(x || 0).toFixed(2); } catch (e) { return Number(x || 0).toFixed(2); } }
  function esc2(s) { return (typeof esc === 'function') ? esc(String(s)) : String(s); }
  function row(l, v) { return '<div class="row between" style="border-top:1px solid var(--line);padding:7px 0"><span>' + esc2(l) + '</span><b>' + v + '</b></div>'; }
  function box(inner) { return '<div class="card" style="margin-top:10px">' + inner + '</div>'; }
  function note(s) { return '<div class="hint" style="margin-top:8px;line-height:1.9">' + s + '</div>'; }

  /* ================= الحاسبات ================= */
  var CALCS = [
    {
      id: 'be', cat: 'dec', ar: 'نقطة التعادل والتسعير', en: 'Break-even & pricing',
      d_ar: 'كم وحدة لازم تبيعها لتغطية التكاليف، وبأي سعر تبيع.', d_en: 'Units needed to cover costs, and how to price.',
      fields: [
        { k: 'F', ar: 'التكاليف الثابتة', en: 'Fixed costs', n: 1 },
        { k: 'V', ar: 'التكلفة المتغيرة للوحدة', en: 'Variable cost / unit', n: 1 },
        { k: 'P', ar: 'سعر البيع للوحدة', en: 'Selling price / unit', n: 1 },
        { k: 'T', ar: 'ربح مستهدف (اختياري)', en: 'Target profit (optional)', n: 1 }
      ],
      run: function (v) {
        if (v.P <= v.V || v.F <= 0) return { err: L('أدخل تكاليف صحيحة، وسعرًا أكبر من التكلفة المتغيرة', 'Enter valid costs and a price above variable cost') };
        var cm = v.P - v.V, be = v.F / cm, beAmt = be * v.P;
        var h = row(L('هامش المساهمة للوحدة', 'Contribution margin / unit'), fm(cm)) +
          row(L('نقطة التعادل (وحدات)', 'Break-even (units)'), Math.ceil(be)) +
          row(L('نقطة التعادل (مبيعات)', 'Break-even (sales)'), fm(beAmt));
        if (v.T > 0) h += row(L('لتحقيق ربح ', 'To earn profit ') + fm(v.T), Math.ceil((v.F + v.T) / cm) + L(' وحدة', ' units'));
        return { html: h };
      }
    },
    {
      id: 'price', cat: 'dec', ar: 'تسعير من التكلفة', en: 'Price from cost',
      d_ar: 'سعر بيع من التكلفة بنسبة إضافة أو هامش ربح.', d_en: 'Selling price from cost by markup or margin.',
      fields: [
        { k: 'C', ar: 'التكلفة', en: 'Cost', n: 1 },
        { k: 'M', ar: 'النسبة ٪', en: 'Percent %', n: 1 },
        { k: 'mode', ar: 'طريقة النسبة', en: 'Percent type', sel: [[ 'mk', 'إضافة على التكلفة', 'Markup on cost'], ['mg', 'هامش من السعر', 'Margin on price']] }
      ],
      run: function (v) {
        var c = v.C, p = v.M / 100;
        if (c <= 0 || p <= 0) return { err: L('أدخل التكلفة والنسبة', 'Enter cost and percent') };
        if (v.mode === 'mg' && p >= 1) return { err: L('الهامش يجب أن يكون أقل من ١٠٠٪', 'Margin must be below 100%') };
        var price = (v.mode === 'mk') ? c * (1 + p) : c / (1 - p);
        return {
          html: row(L('سعر البيع المقترح', 'Suggested price'), fm(price)) +
            row(L('ربح الوحدة', 'Profit / unit'), fm(price - c)) +
            row(L('هامش الربح من السعر', 'Margin on price'), (((price - c) / price) * 100).toFixed(1) + '٪')
        };
      }
    },
    {
      id: 'loan', cat: 'fin', ar: 'قرض وجدول سداد', en: 'Loan amortization',
      d_ar: 'القسط الشهري وجدول سداد كامل بالفائدة والأصل.', d_en: 'Monthly instalment and full amortization schedule.',
      fields: [
        { k: 'P', ar: 'مبلغ القرض', en: 'Loan amount', n: 1 },
        { k: 'R', ar: 'الفائدة السنوية ٪', en: 'Annual rate %', n: 1 },
        { k: 'N', ar: 'عدد الأشهر', en: 'Months', n: 1 }
      ],
      run: function (v) {
        var P = v.P, r = v.R / 100 / 12, n = Math.round(v.N);
        if (P <= 0 || n <= 0) return { err: L('أدخل مبلغ القرض والمدة', 'Enter loan amount and term') };
        var pmt = r > 0 ? P * r / (1 - Math.pow(1 + r, -n)) : P / n;
        var bal = P, totInt = 0, rows = '';
        for (var i = 1; i <= n; i++) {
          var intr = bal * r, pr = pmt - intr; bal -= pr; totInt += intr;
          if (i <= 60) rows += '<tr><td>' + i + '</td><td class="amt">' + fm(pmt) + '</td><td class="amt">' + fm(intr) + '</td><td class="amt">' + fm(pr) + '</td><td class="amt">' + fm(Math.max(0, bal)) + '</td></tr>';
        }
        var h = row(L('القسط الشهري', 'Monthly instalment'), fm(pmt)) +
          row(L('إجمالي الفوائد طوال المدة', 'Total interest'), fm(totInt)) +
          row(L('إجمالي المسدد', 'Total paid'), fm(pmt * n)) +
          '<div class="tw" style="margin-top:10px"><table><tr><th>' + L('الشهر', 'Month') + '</th><th>' + L('القسط', 'Instalment') + '</th><th>' + L('الفائدة', 'Interest') + '</th><th>' + L('الأصل', 'Principal') + '</th><th>' + L('الرصيد', 'Balance') + '</th></tr>' + rows + '</table></div>' +
          (n > 60 ? note(L('الجدول يعرض أول ٦٠ شهرًا.', 'Table shows the first 60 months.')) : '');
        return { html: h, table: 1 };
      }
    },
    {
      id: 'tvm', cat: 'fin', ar: 'القيمة الزمنية للنقود', en: 'Time value of money',
      d_ar: 'معاملات القيمة الحالية والمستقبلية لمبلغ واحد أو دفعة دورية.', d_en: 'PV/FV factors for a single amount or an annuity.',
      fields: [
        { k: 'R', ar: 'المعدل للفترة ٪', en: 'Rate per period %', n: 1 },
        { k: 'N', ar: 'عدد الفترات', en: 'Periods', n: 1 },
        { k: 'A', ar: 'المبلغ (اختياري)', en: 'Amount (optional)', n: 1 }
      ],
      run: function (v) {
        var r = v.R / 100, n = Math.round(v.N);
        if (r <= 0 || n <= 0) return { err: L('أدخل المعدل وعدد الفترات', 'Enter rate and periods') };
        var fv = Math.pow(1 + r, n), pv = 1 / fv, fva = (fv - 1) / r, pva = (1 - pv) / r;
        var rr = function (l, x) { return row(l, x.toFixed(4) + (v.A > 0 ? ' — ' + fm(x * v.A) : '')); };
        return {
          html: rr(L('معامل القيمة المستقبلية لمبلغ واحد (1+r)ⁿ', 'FV factor, single amount (1+r)^n'), fv) +
            rr(L('معامل القيمة الحالية لمبلغ واحد 1/(1+r)ⁿ', 'PV factor, single amount 1/(1+r)^n'), pv) +
            rr(L('معامل القيمة المستقبلية لدفعة دورية', 'FV factor, annuity'), fva) +
            rr(L('معامل القيمة الحالية لدفعة دورية', 'PV factor, annuity'), pva) +
            (v.A > 0 ? note(L('القيم بالريال مبنية على مبلغ ' + fm(v.A) + ' لكل دفعة.', 'Amounts in riyals based on ' + fm(v.A) + ' per payment.')) : '')
        };
      }
    },
    {
      id: 'zakat', cat: 'tax', ar: 'زكاة الشركات (وعاء غير مباشر)', en: 'Corporate zakat (indirect method)',
      d_ar: 'الوعاء الزكوي بعناصر الإضافة والحسم وفق اللائحة التنفيذية.', d_en: 'Zakat base by additions and deductions.',
      prefill: 'zakat',
      fields: [
        { k: 'eq', ar: 'حقوق الملكية', en: 'Equity', n: 1 },
        { k: 'profit', ar: 'صافي الربح المعدل', en: 'Adjusted net profit', n: 1 },
        { k: 'prov', ar: 'المخصصات', en: 'Provisions', n: 1 },
        { k: 'loans', ar: 'التزامات ممولة لأصول محسومة', en: 'Liabilities funding deducted assets', n: 1 },
        { k: 'fa', ar: 'الأصول الثابتة', en: 'Fixed assets', n: 1 },
        { k: 'ia', ar: 'الأصول غير الملموسة', en: 'Intangibles', n: 1 },
        { k: 'inv', ar: 'استثمارات طويلة الأجل مستوفية الشروط', en: 'Qualifying long-term investments', n: 1 },
        { k: 'loss', ar: 'خسائر معدلة مرحلة', en: 'Adjusted carried losses', n: 1 },
        { k: 'days', ar: 'أيام السنة المالية (افتراضي 354)', en: 'Financial year days (default 354)', n: 1 }
      ],
      run: function (v) {
        var add = v.eq + v.profit + v.prov + v.loans;
        var ded = v.fa + v.ia + v.inv + v.loss;
        var days = v.days > 0 ? v.days : 354;
        var base = add - ded, rate = 0.025 * days / 354, zakat = base > 0 ? base * rate : 0;
        return {
          html: row(L('إجمالي عناصر الإضافة', 'Total additions'), fm(add)) +
            row(L('− إجمالي عناصر الحسم', '− Total deductions'), fm(ded)) +
            row(L('الوعاء الزكوي', 'Zakat base'), fm(Math.max(base, 0))) +
            row(L('النسبة المطبقة (2.5٪ × ' + days + '/354)', 'Applied rate (2.5% × ' + days + '/354)'), (rate * 100).toFixed(3) + '٪') +
            row(L('الزكاة المستحقة', 'Zakat due'), fm(zakat)) +
            note(L('القيد: من ح/ مصروف الزكاة ' + fm(zakat) + ' إلى ح/ مخصص الزكاة المستحقة ' + fm(zakat) + '.', 'Entry: Dr Zakat expense ' + fm(zakat) + ' / Cr Zakat provision ' + fm(zakat) + '.')) +
            note(L('حساب استرشادي مبسط وفق اللائحة التنفيذية لجباية الزكاة 1445هـ؛ الإقرار المعتمد يقدم عبر منصة زاتكا وقد تختلف المعالجات التفصيلية.', 'Simplified indicative computation; the official return is filed on the ZATCA portal and detailed treatments may differ.'))
        };
      }
    },
    {
      id: 'ias2', cat: 'std', ar: 'تخفيض المخزون (IAS 2)', en: 'Inventory write-down (IAS 2)',
      d_ar: 'الأقل بين التكلفة وصافي القيمة البيعية والقيد المطلوب.', d_en: 'Lower of cost and NRV, with the entry.',
      fields: [
        { k: 'cost', ar: 'التكلفة', en: 'Cost', n: 1 },
        { k: 'sp', ar: 'سعر البيع المتوقع', en: 'Expected selling price', n: 1 },
        { k: 'ct', ar: 'تكاليف البيع', en: 'Costs to sell', n: 1 }
      ],
      run: function (v) {
        if (v.cost <= 0) return { err: L('أدخل تكلفة المخزون', 'Enter inventory cost') };
        var nrv = v.sp - v.ct, meas = Math.min(v.cost, nrv), wd = v.cost - meas;
        return {
          html: row(L('صافي القيمة البيعية', 'Net realisable value'), fm(nrv)) +
            row(L('القيمة المعترف بها (الأقل)', 'Carrying amount (lower)'), fm(meas)) +
            (wd > 0 ? row(L('خسارة تخفيض المخزون', 'Write-down loss'), fm(wd)) : row(L('لا تخفيض — التكلفة أدنى', 'No write-down — cost is lower'), '—')) +
            note(wd > 0
              ? L('القيد: من ح/ خسارة تخفيض المخزون ' + fm(wd) + ' إلى ح/ المخزون ' + fm(wd) + '.', 'Entry: Dr inventory write-down ' + fm(wd) + ' / Cr inventory ' + fm(wd) + '.')
              : L('لا قيد؛ يبقى المخزون بالتكلفة لأنها الأقل.', 'No entry; inventory stays at cost.'))
        };
      }
    },
    {
      id: 'ias8', cat: 'std', ar: 'سياسات وأخطاء وتقديرات (IAS 8)', en: 'Policies, errors, estimates (IAS 8)',
      d_ar: 'أثر رجعي لتغيير السياسة وتصحيح الخطأ، ومستقبلي لتغيير التقدير.', d_en: 'Retrospective for policy change and errors, prospective for estimates.',
      fields: [
        { k: 'kind', ar: 'نوع التغيير', en: 'Type', sel: [['policy', 'تغيير سياسة محاسبية', 'Accounting policy change'], ['error', 'تصحيح خطأ في فترة سابقة', 'Prior period error'], ['est', 'تغيير تقدير محاسبي', 'Change in estimate']] },
        { k: 'eff', ar: 'الأثر التراكمي قبل الضريبة', en: 'Cumulative effect before tax', n: 1 },
        { k: 'tax', ar: 'نسبة الضريبة ٪', en: 'Tax rate %', n: 1 },
        { k: 're', ar: 'الأرباح المبقاة الافتتاحية', en: 'Opening retained earnings', n: 1 }
      ],
      run: function (v) {
        var tax = v.tax / 100, afterTax = v.eff * (1 - tax);
        if (v.kind === 'est') {
          return {
            html: row(L('المعالجة', 'Treatment'), L('بأثر مستقبلي — لا تعديل للافتتاحي', 'Prospective — no opening adjustment')) +
              note(L('يُعترف بالأثر في قائمة دخل الفترة الحالية (وفترات مستقبلية إن كان يؤثر فيها) دون إعادة عرض المقارنات، ويُفصح عن طبيعة التغيير ومقدار أثره.', 'Recognised in current period profit or loss, no restatement; disclose the nature and amount of the effect.'))
          };
        }
        return {
          html: row(L('الأثر التراكمي قبل الضريبة', 'Cumulative effect before tax'), fm(v.eff)) +
            row(L('الأثر الضريبي', 'Tax effect'), fm(v.eff * tax)) +
            row(L('الأثر بعد الضريبة', 'Effect after tax'), fm(afterTax)) +
            row(L('الأرباح المبقاة الافتتاحية بعد إعادة العرض', 'Restated opening retained earnings'), fm(v.re + afterTax)) +
            note(L('تُعاد عرض الأرقام المقارنة لأقدم فترة معروضة عمليًا، ويُعرض مركز مالي افتتاحي ثالث إذا كان للأثر تأثير جوهري عليه.', 'Comparative figures are restated for the earliest period presented, with a third opening statement of financial position if material.'))
        };
      }
    },
    {
      id: 'lease', cat: 'std', ar: 'إيجارات IFRS 16', en: 'Leases (IFRS 16)',
      d_ar: 'أصل حق الاستخدام والالتزام وجدول الإطفاء.', d_en: 'Right-of-use asset, lease liability and amortization.',
      fields: [
        { k: 'pmt', ar: 'قيمة الدفعة', en: 'Payment amount', n: 1 },
        { k: 'n', ar: 'عدد الدفعات', en: 'Number of payments', n: 1 },
        { k: 'freq', ar: 'عدد الدفعات في السنة', en: 'Payments per year', sel: [['12', 'شهري', 'Monthly'], ['4', 'ربع سنوي', 'Quarterly'], ['1', 'سنوي', 'Annual']] },
        { k: 'ra', ar: 'معدل الخصم السنوي ٪', en: 'Annual discount rate %', n: 1 },
        { k: 'idc', ar: 'مصاريف مباشرة أولية', en: 'Initial direct costs', n: 1 }
      ],
      run: function (v) {
        var n = Math.round(v.n), freq = parseInt(v.freq || '12', 10), ra = v.ra / 100;
        if (v.pmt <= 0 || n <= 0 || ra <= 0) return { err: L('أدخل الدفعة وعددها والمعدل', 'Enter payment, count and rate') };
        if (n > 360) return { err: L('الحد الأقصى ٣٦٠ فترة', 'Maximum 360 periods') };
        var r = ra / freq, pv = v.pmt * (1 - Math.pow(1 + r, -n)) / r, rou = pv + v.idc, dep = rou / n;
        var bal = pv, nbv = rou, rows = '';
        for (var i = 1; i <= n; i++) {
          var intr = bal * r, princ = v.pmt - intr; bal -= princ; nbv -= dep;
          rows += '<tr><td>' + i + '</td><td class="amt">' + fm(v.pmt) + '</td><td class="amt">' + fm(intr) + '</td><td class="amt">' + fm(princ) + '</td><td class="amt">' + fm(Math.max(bal, 0)) + '</td><td class="amt">' + fm(dep) + '</td><td class="amt">' + fm(Math.max(nbv, 0)) + '</td></tr>';
        }
        return {
          html: row(L('القيمة الحالية = الالتزام المبدئي', 'Present value = initial liability'), fm(pv)) +
            row(L('أصل حق الاستخدام', 'Right-of-use asset'), fm(rou)) +
            row(L('إهلاك أصل حق الاستخدام لكل فترة', 'RoU depreciation per period'), fm(dep)) +
            row(L('إجمالي فائدة الإيجار', 'Total lease interest'), fm(v.pmt * n - pv)) +
            '<div class="tw" style="margin-top:10px;max-height:360px;overflow:auto"><table><tr><th>' + L('الفترة', 'Period') + '</th><th>' + L('الدفعة', 'Payment') + '</th><th>' + L('الفائدة', 'Interest') + '</th><th>' + L('أصل الدين', 'Principal') + '</th><th>' + L('رصيد الالتزام', 'Liability') + '</th><th>' + L('إهلاك الأصل', 'Depreciation') + '</th><th>' + L('صافي الأصل', 'Net asset') + '</th></tr>' + rows + '</table></div>',
          table: 1
        };
      }
    },
    {
      id: 'ratios', cat: 'an', ar: 'النسب المالية من بيانات سند', en: 'Financial ratios from Sanad data',
      d_ar: 'تُحسب مباشرة من ميزان المراجعة والقوائم داخل سند.', d_en: 'Computed directly from Sanad trial balance and statements.',
      auto: 'ratios',
      fields: [],
      run: function () {
        if (typeof tb !== 'function' || typeof bs !== 'function' || typeof pl !== 'function') return { err: L('بيانات المحاسبة غير متاحة', 'Accounting data unavailable') };
        var T = tb(today());
        var B = bs(today());
        var p = pl(null, today());
        var curA = 0, ncA = 0, curL = 0, ncL = 0;
        T.rows.forEach(function (r) {
          var code = String(r.code);
          if (r.type === 'asset') { if (code < '1300') curA += r.bal; else ncA += r.bal; }
          else if (r.type === 'liab') { curL += -r.bal; }
        });
        var inv = 0; T.rows.forEach(function (r) { if (String(r.code) === '1200') inv += r.bal; });
        var cash = 0; T.rows.forEach(function (r) { if (String(r.code) === '1000' || String(r.code) === '1010') cash += r.bal; });
        var rev = 0; p.rev.forEach(function (r) { rev += r.amt; });
        var ni = p.net, eq = B.equity, assets = B.assets, liab = B.liab;
        var d = function (a, b) { return b > 0 ? a / b : null; };
        var pct = pc;
        var mx = function (x) { return x === null ? '—' : x.toFixed(2) + '×'; };
        var pc = function (x) { return x === null ? '—' : (x * 100).toFixed(1) + '٪'; };
        if (!assets && !rev) return { err: L('مفيش أرصدة في ميزان سند لحد دلوقتي — سجّل فواتير أو قيود أولًا.', 'No balances in Sanad yet — record invoices or entries first.') };
        return {
          html: row(L('نسبة التداول (متداولة ÷ خصوم متداولة)', 'Current ratio'), mx(d(curA, curL))) +
            row(L('النسبة السريعة', 'Quick ratio'), mx(d(curA - inv, curL))) +
            row(L('نسبة النقدية', 'Cash ratio'), mx(d(cash, curL))) +
            row(L('هامش مجمل الربح', 'Gross margin'), pct(d(p.gross, rev))) +
            row(L('هامش صافي الربح', 'Net margin'), pct(d(ni, rev))) +
            row(L('العائد على الأصول ROA', 'ROA'), pct(d(ni, assets))) +
            row(L('العائد على حقوق الملكية ROE', 'ROE'), pct(d(ni, eq))) +
            row(L('نسبة المديونية (خصوم ÷ أصول)', 'Debt ratio'), pct(d(liab, assets))) +
            row(L('الخصوم إلى حقوق الملكية', 'Debt to equity'), mx(d(liab, eq))) +
            note(L('محسوبة من أرصدة سند حتى ' + today() + '. الأصول المتداولة تشمل النقد والعملاء والمخزون وسلف الموظفين وضريبة المدخلات.', 'Computed from Sanad balances up to ' + today() + '.'))
        };
      }
    }
,
    { id: 'interest', cat: 'fin', ar: 'الفائدة البسيطة والمركبة', en: 'Simple & compound interest',
      d_ar: 'فائدة على مبلغ لمدة، بسيطة أو مركبة بعدة تكرارات في السنة.', d_en: 'Interest on an amount, simple or compounded.',
      fields: [
        { k: 'P', ar: 'أصل المبلغ', en: 'Principal', n: 1 },
        { k: 'R', ar: 'المعدل السنوي ٪', en: 'Annual rate %', n: 1 },
        { k: 'T', ar: 'المدة بالسنوات', en: 'Term in years', n: 1 },
        { k: 'mode', ar: 'النوع', en: 'Type', sel: [['simple', 'فائدة بسيطة', 'Simple'], ['comp', 'فائدة مركبة', 'Compound']] },
        { k: 'M', ar: 'مرات التركيب في السنة', en: 'Compounds per year', sel: [['1', 'سنوي', 'Annual'], ['2', 'نصف سنوي', 'Half-yearly'], ['4', 'ربع سنوي', 'Quarterly'], ['12', 'شهري', 'Monthly']] }
      ],
      run: function (v) {
        if (v.P <= 0 || v.R <= 0 || v.T <= 0) return { err: L('أدخل المبلغ والمعدل والمدة', 'Enter principal, rate and term') };
        var r = v.R / 100;
        if (v.mode === 'simple') {
          var I = v.P * r * v.T;
          return { html: row(L('الفائدة البسيطة', 'Simple interest'), fm(I)) + row(L('الإجمالي بعد ' + v.T + ' سنة', 'Total after ' + v.T + ' years'), fm(v.P + I)) };
        }
        var m = parseInt(v.M || '1', 10), A = v.P * Math.pow(1 + r / m, m * v.T);
        return {
          html: row(L('القيمة المستقبلية (تركيب ' + m + ' مرة سنويًا)', 'Future value (compounded ' + m + 'x a year)'), fm(A)) +
            row(L('إجمالي الفائدة المركبة', 'Total compound interest'), fm(A - v.P)) +
            row(L('المعدل الفعلي السنوي', 'Effective annual rate'), (((Math.pow(1 + r / m, m) - 1) * 100).toFixed(2)) + '٪')
        };
      }
    },
    { id: 'fx', cat: 'fin', ar: 'تحويل العملات وفرق العملة', en: 'Currency conversion & FX difference',
      d_ar: 'تحويل مبلغ بسعر تدخله، وحساب فرق العملة عند تغيّر السعر.', d_en: 'Convert an amount at a rate you enter, and compute the FX difference when the rate moves.',
      fields: [
        { k: 'amt', ar: 'المبلغ بالعملة الأجنبية', en: 'Amount in foreign currency', n: 1 },
        { k: 'r1', ar: 'السعر عند التسجيل', en: 'Rate when recorded', n: 1 },
        { k: 'r2', ar: 'السعر الحالي (اختياري)', en: 'Current rate (optional)', n: 1 }
      ],
      run: function (v) {
        if (v.amt <= 0 || v.r1 <= 0) return { err: L('أدخل المبلغ وسعر الصرف', 'Enter the amount and the rate') };
        var base = v.amt * v.r1, h = row(L('القيمة بالعملة المحلية عند التسجيل', 'Local value when recorded'), fm(base));
        if (v.r2 > 0) {
          var now = v.amt * v.r2, diff = now - base;
          h += row(L('القيمة بالسعر الحالي', 'Value at the current rate'), fm(now)) +
            row(L('فرق العملة', 'Exchange difference'), fm(diff) + ' ' + (diff >= 0 ? L('(ربح)', '(gain)') : L('(خسارة)', '(loss)')));
          h += note(diff >= 0
            ? L('القيد: من ح/ البند النقدي/الذمم ' + fm(diff) + ' إلى ح/ أرباح فروق عملة ' + fm(diff) + '.', 'Entry: Dr the monetary item ' + fm(diff) + ' / Cr FX gain ' + fm(diff) + '.')
            : L('القيد: من ح/ خسائر فروق عملة ' + fm(-diff) + ' إلى ح/ البند النقدي/الذمم ' + fm(-diff) + '.', 'Entry: Dr FX loss ' + fm(-diff) + ' / Cr the monetary item ' + fm(-diff) + '.'));
        }
        return { html: h + note(L('السعر بيتكتب يدوي من كشف البنك — سند مابيسحبش أسعار من الإنترنت.', 'The rate is entered manually from your bank statement — Sanad does not pull live rates.')) };
      }
    },
    { id: 'go_dep', cat: 'san', link: "go('assets')", ar: 'الإهلاك والأصول الثابتة', en: 'Depreciation & fixed assets',
      d_ar: 'شاشة الأصول في سند بتحسب الإهلاك بالقسط الثابت وتعمل القيد والقوائم — مش حاسبة معزولة.', d_en: 'Sanad’s assets screen computes straight-line depreciation and posts the entry.' },
    { id: 'go_inv', cat: 'san', link: "go('stock')", ar: 'المخزون والتقييم', en: 'Inventory & valuation',
      d_ar: 'المخزون الحقيقي بأرصدته وتكلفته من فواتيرك، مع جرد وتسويات.', d_en: 'Your real inventory with quantities and cost from your own invoices.' },
    { id: 'go_vat', cat: 'san', link: "go('acc');accView('vat')", ar: 'الإقرار الضريبي', en: 'VAT return',
      d_ar: 'إقرار القيمة المضافة من فواتيرك الفعلية بصندوقاته الرسمية.', d_en: 'VAT return computed from your actual invoices.' },
    { id: 'go_pay', cat: 'san', link: "go('pay')", ar: 'الرواتب ومكافأة نهاية الخدمة', en: 'Payroll & end of service',
      d_ar: 'مسير رواتب موظفينك الحقيقيين + مكافأة نهاية الخدمة + التأمينات + ملف حماية الأجور.', d_en: 'Real payroll, end-of-service, GOSI and the WPS file.' },
    { id: 'go_bank', cat: 'san', link: "go('bank')", ar: 'المطابقة البنكية', en: 'Bank reconciliation',
      d_ar: 'مطابقة كشف البنك مع حركة سند وإظهار الفروق.', d_en: 'Match the bank statement against Sanad movements.' },
    { id: 'go_qr', cat: 'san', link: "go('sales');newInv('S')", ar: 'فاتورة ضريبية بـQR', en: 'Tax invoice with QR',
      d_ar: 'فاتورة ضريبية مبسطة بباركود QR جاهزة للطباعة.', d_en: 'Simplified tax invoice with a QR code, ready to print.' }
  ];


  /* ===== شرح المعايير: مراجَع من ملخصات IFRS الرسمية ولائحة الزكاة، مش من الذاكرة ===== */
  var EXP = {
    be: {
      ref_ar: 'مفيش معيار IFRS بيحكمها — أداة محاسبة إدارية (تحليل التعادل وهامش المساهمة)', ref_en: 'No IFRS applies — a management accounting tool',
      url: '',
      idea_ar: 'الفكرة إن كل وحدة بتبيعها بتسيب مبلغ ثابت فوق تكلفتها المتغيرة (هامش المساهمة). أول ما مجموع الهوامش يغطي التكاليف الثابتة تبقى وصلت لنقطة التعادل، وكل وحدة بعد كده ربح.',
      idea_en: 'Each unit sold contributes a fixed amount above its variable cost. Break-even is the volume where total contribution equals fixed costs; every unit beyond that is profit.',
      scope_ar: 'تُستخدم في التسعير وقرارات الإنتاج والموازنة. مالهاش علاقة بالقوائم المنشورة: التقسيم بين ثابت ومتغير تقدير إداري ومش بينشر في القوائم.',
      scope_en: 'Used for pricing, production and budgeting decisions. It does not change the published statements; the fixed/variable split is a management estimate.',
      how_ar: 'هامش المساهمة = سعر البيع − التكلفة المتغيرة. نقطة التعادل بالوحدات = التكاليف الثابتة ÷ هامش المساهمة. ولتحقيق ربح مستهدف: (الثابتة + الربح المستهدف) ÷ هامش المساهمة.',
      how_en: 'Contribution margin = price − variable cost. Break-even units = fixed costs ÷ contribution margin. For a target profit: (fixed costs + target) ÷ contribution margin.',
      mis_ar: 'أشهر غلطة: تحميل التكاليف الثابتة على الوحدة كأنها متغيرة، أو إدخال مصروف إهلاك في التكلفة المتغيرة وهو ثابت. وكمان استخدام متوسط سعر بيع لو عندك أكثر من منتج — لازم هامش مساهمة مرجّح.',
      mis_en: 'Common errors: treating fixed costs as variable per unit, putting depreciation into variable cost, or using one average price when you sell several products — you need a weighted contribution margin.'
    },
    price: {
      ref_ar: 'مفيش معيار IFRS — سياسة تسعير إدارية', ref_en: 'No IFRS applies — pricing policy',
      url: '',
      idea_ar: 'فرق مهم: الإضافة على التكلفة (markup) بتحسب على التكلفة، والهامش (margin) بيتحسب على سعر البيع. نفس الرقم ٪ بيدي سعرين مختلفين.',
      idea_en: 'Markup is applied to cost; margin is measured on the selling price. The same percentage gives two different prices.',
      scope_ar: 'قرار تسعير داخلي. لو عندك عقود مع أطراف ذات علاقة أو إيرادات بموجب IFRS 15، السعر المعروض لازم يكون سعر المعاملة في العقد مش حساب داخلي.',
      scope_en: 'An internal pricing decision. For contracts, the recognised revenue is the IFRS 15 transaction price, not an internal cost-plus figure.',
      how_ar: 'markup: السعر = التكلفة × (1 + النسبة). margin: السعر = التكلفة ÷ (1 − النسبة). الهامش لازم يكون أقل من ١٠٠٪.',
      how_en: 'Markup: price = cost × (1 + rate). Margin: price = cost ÷ (1 − rate). Margin must stay below 100%.',
      mis_ar: 'غلطة شائعة: تخلط بين الاتنين فيسعّر أقل من التكلفة، أو تنسى إن التكلفة لازم تشمل الشحن والاستلام مش سعر الشراء بس.',
      mis_en: 'Mixing the two and pricing below cost, or forgetting that cost must include freight and landing, not just the purchase price.'
    },
    loan: {
      ref_ar: 'IFRS 9 — الأدوات المالية (الالتزامات بالتكلفة المطفأة وطريقة الفائدة الفعلية)', ref_en: 'IFRS 9 — Financial Instruments (amortised cost, effective interest)',
      url: 'https://www.ifrs.org/issued-standards/list-of-standards/ifrs-9-financial-instruments/',
      idea_ar: 'القرض بيتسجل أول مرة بالقيمة العادلة ناقص تكاليف المعاملة، وبعدها بالتكلفة المطفأة بمعدل الفائدة الفعلية. يعني الفائدة مش بتتوزع على الأشهر بالتساوي، لكن على الرصيد المتبقي.',
      idea_en: 'A loan is measured initially at fair value less transaction costs, then at amortised cost using the effective interest method — interest follows the outstanding balance, not an equal split.',
      scope_ar: 'كل قرض أو تسهيل مالي. الاستثناء المهم: القروض بدون فائدة لأجل غير محدد بين الأطراف ذات العلاقة بتتقاس بالقيمة الحالية (IAS 20/IAS 24 disclosures).',
      scope_en: 'All borrowings. A notable exception: interest-free loans with no fixed repayment are discounted to present value.',
      how_ar: 'القسط = المبلغ × المعدل الشهري ÷ (1 − (1+المعدل)^-عدد الأشهر). الفائدة = الرصيد × المعدل، والأصل = القسط − الفائدة. القيد: من ح/ القرض (الأصل) ومن ح/ مصروف الفائدة إلى ح/ النقدية.',
      how_en: 'Instalment = P × r ÷ (1 − (1+r)^-n). Interest = balance × r; principal = instalment − interest. Entry: Dr loan principal and Dr interest expense / Cr cash.',
      mis_ar: 'أخطاء بتتكرر: إثبات القرض بالمبلغ الاسمي وإهمال رسوم الترتيب (لازم تُطرح من الالتزام وتُطفأ على المدة)، أو تحميل الفائدة كلها في سنة واحدة، أو تجاهل القسط الأخير اللي بيرجع الرصيد صفر.',
      mis_en: 'Recurring errors: recording the gross amount and expensing arrangement fees instead of netting them against the liability, dumping all interest in one year, or ignoring the final instalment that clears the balance.'
    },
    tvm: {
      ref_ar: 'مفيش معيار مستقل — المعاملات دي هي أساس الخصم في IFRS 16 وIAS 36 وIFRS 9', ref_en: 'No standalone standard — these factors underlie discounting in IFRS 16, IAS 36 and IFRS 9',
      url: 'https://www.ifrs.org/issued-standards/list-of-standards/ifrs-16-leases/',
      idea_ar: 'جنيه النهارده أغلى من جنيه بكرة. المعاملات بتحوّل مبلغ في تاريخ لمبلغ في تاريخ تاني بنفس المعدل، فتقدر تقارن.',
      idea_en: 'Money today is worth more than money later. The factors convert an amount between dates at one rate so amounts become comparable.',
      scope_ar: 'تُستخدم جوه معايير تانية: خصم التزامات الإيجار (IFRS 16)، اختبار الاضمحلال (IAS 36)، والقيمة الحالية للالتزامات (IFRS 9 / IAS 37). المعامل لوحده مش قيد.',
      scope_en: 'Used inside other standards: lease liabilities (IFRS 16), impairment testing (IAS 36), present value of liabilities (IFRS 9 / IAS 37). The factor alone is not an entry.',
      how_ar: 'FV = (1+r)ⁿ و PV = 1/(1+r)ⁿ. الدفعة الدورية: FVA = ((1+r)ⁿ−1)/r و PVA = (1−(1+r)^-n)/r. خلي المعدل لكل فترة (سنوي مع سنة، شهري مع شهر).',
      how_en: 'FV = (1+r)^n, PV = 1/(1+r)^n. Annuities: FVA = ((1+r)^n−1)/r, PVA = (1−(1+r)^-n)/r. Keep the rate per period matched to the period.',
      mis_ar: 'أشهر غلطة: معدل سنوي مع فترات شهرية بدون تحويل (لازم ÷١٢)، أو خلط معدل الخصم بمعدل الفائدة الاسمي، أو استخدام معدل قبل الضريبة مع تدفقات بعد الضريبة.',
      mis_en: 'Most common: an annual rate applied to monthly periods without dividing by 12, mixing discount rate with nominal interest, or pairing a pre-tax rate with post-tax cash flows.'
    },
    zakat: {
      ref_ar: 'اللائحة التنفيذية لجباية الزكاة 1445هـ — هيئة الزكاة والضريبة والجمارك (الطريقة غير المباشرة لمكلفي الحسابات)', ref_en: 'ZATCA Zakat Collection Regulations 1445H — indirect method for accounting taxpayers',
      url: 'https://www.zatca.gov.sa/ar/RulesRegulations/Taxes/Documents/ZakatRegulation_1445.pdf',
      idea_ar: 'الوعاء مش الربح المحاسبي. هو حقوق الملكية + صافي الربح المعدل + المخصصات + الالتزامات اللي بتموّل أصول محسومة، ناقص الأصول الثابتة وغير الملموسة والاستثمارات المستوفية للشروط والخسائر المرحلة.',
      idea_en: 'The base is not accounting profit. It is equity + adjusted profit + provisions + liabilities funding deducted assets, less fixed and intangible assets, qualifying long-term investments and carried losses.',
      scope_ar: 'على المنشآت السعودية المملوكة لسعوديين وخليجيين (مكلفي الحسابات). الشركات المملوكة لغير الخليجيين بتخضع لضريبة الدخل مش الزكاة. النسبة ٢٫٥٪ للسنة الهجرية، وبتتحول بالنسبة الفعلية لو السنة المالية ميلادية (٢٫٥٧٨٪ تقريبًا).',
      scope_en: 'Saudi and GCC-owned entities (accounting taxpayers). Non-GCC owned companies fall under income tax, not zakat. Rate is 2.5% for a Hijri year, scaled for a Gregorian year (about 2.578%).',
      how_ar: 'احسب عناصر الإضافة والحسم من الميزان، الوعاء = الإضافة − الحسم (لو سالب يبقى صفر)، الزكاة = الوعاء × ٢٫٥٪ × (أيام السنة ÷ ٣٥٤). القيد: من ح/ مصروف الزكاة إلى ح/ مخصص الزكاة المستحقة.',
      how_en: 'Additions less deductions gives the base (floored at zero); zakat = base × 2.5% × (days ÷ 354). Entry: Dr zakat expense / Cr zakat provision.',
      mis_ar: 'أخطاء بتوقع اعتراضات: استخدام صافي الربح المحاسبي كوعاء، عدم إضافة المخصصات، خصم أصول مش مستوفية للشروط، أو تجاهل الالتزامات اللي بتموّل أصولًا محسومة (لازم تُضاف). والحساب هنا استرشادي؛ الإقرار المعتمد على منصة زاتكا.',
      mis_en: 'Errors that draw ZATCA objections: using accounting profit as the base, omitting provisions, deducting non-qualifying assets, or ignoring liabilities that fund deducted assets (they must be added back). This computation is indicative; the return is filed on ZATCA.'
    },
    ias2: {
      ref_ar: 'IAS 2 — المخزون', ref_en: 'IAS 2 — Inventories',
      url: 'https://www.ifrs.org/issued-standards/list-of-standards/ias-2-inventories/',
      idea_ar: 'المخزون بيتقاس بالأقل بين التكلفة وصافي القيمة البيعية. التكلفة تشمل الشراء والتحويل (عمالة مباشرة وتكاليف صناعية غير مباشرة) وأي تكاليف لوصول المخزون لمكانه وحالته.',
      idea_en: 'Inventory is measured at the lower of cost and net realisable value. Cost includes purchase, conversion (direct labour and production overhead) and other costs of bringing inventory to its present location and condition.',
      scope_ar: 'كل المخزون. الاستثناءات: الأدوات المالية، الأصول البيولوجية المرتبطة بالنشاط الزراعي (IAS 41)، ومخزون المنتجين الزراعي والغابات والمعادن اللي بيتقاس بصافي القيمة البيعية حسب عرف الصناعة.',
      scope_en: 'All inventories. Exclusions: financial instruments, biological assets related to agricultural activity (IAS 41), and producers\u2019 agricultural, forest and mineral inventories measured at NRV under industry practice.',
      how_ar: 'صافي القيمة البيعية = سعر البيع المتوقع − تكاليف الإتمام − تكاليف البيع. لو التكلفة أعلى: من ح/ خسارة تخفيض المخزون إلى ح/ المخزون. ولما تزول الأسباب يُعكس التخفيض بحد أقصى مقداره الأصلي.',
      how_en: 'NRV = estimated selling price less costs of completion and costs to sell. If cost is higher: Dr write-down loss / Cr inventory. Reversal is allowed up to the original write-down when the reason disappears.',
      mis_ar: 'أخطاء شائعة: تقييم المخزون بالتكلفة دائمًا، عدم عكس التخفيض بعد ارتفاع السعر، تحميل مصاريف إدارية أو تكاليف تخزين غير طبيعية على التكلفة، وتجاهل التالف والمشطوب.',
      mis_en: 'Common errors: always carrying at cost, never reversing a write-down after prices recover, loading abnormal storage or admin costs into cost, and ignoring damaged or obsolete stock.'
    },
    ias8: {
      ref_ar: 'IAS 8 — السياسات المحاسبية وتغييرات التقديرات والأخطاء', ref_en: 'IAS 8 — Accounting Policies, Changes in Estimates and Errors',
      url: 'https://www.ifrs.org/issued-standards/list-of-standards/ias-8-accounting-policies-changes-in-accounting-estimates-and-errors/',
      idea_ar: 'ثلاث حالات مختلفة بثلاث معالجات: تغيير سياسة محاسبية أو تصحيح خطأ جوهري بيتعالج بأثر رجعي (تعديل الافتتاحي وإعادة عرض المقارنات)، وتغيير تقدير بيتعالج بأثر مستقبلي بدون إعادة عرض.',
      idea_en: 'Three cases, three treatments: a policy change or a material prior-period error is retrospective (restate opening balances and comparatives); a change in estimate is prospective, with no restatement.',
      scope_ar: 'اختيار وتغيير السياسات، تصحيح أخطاء الفترات السابقة، وتغييرات التقديرات (العمر الإنتاجي، القيم المتبقية، نسب التحصيل). التغيير الإلزامي بمعيار جديد بيتطبّق حسب أحكامه الانتقالية.',
      scope_en: 'Selecting and changing policies, correcting prior-period errors, and changes in estimates (useful lives, residuals, collectability). A mandatory change from a new standard follows its own transition rules.',
      how_ar: 'الأثر بعد الضريبة = الأثر التراكمي × (1 − نسبة الضريبة). الأرباح المبقاة الافتتاحية المعدّلة = الرصيد + الأثر بعد الضريبة. وتُعرض قائمة مركز مالي افتتاحية تالتة لو الأثر جوهري.',
      how_en: 'After-tax effect = cumulative effect × (1 − tax). Restated opening retained earnings = balance + after-tax effect. A third opening statement of financial position is presented if material.',
      mis_ar: 'أشهر غلطة: معالجة تغيير التقدير (زي عمر الأصل) بأثر رجعي، أو تمرير تصحيح خطأ في فترة لاحقة كبند غير عادي بدل تعديل المقارنات، أو نسيان الإفصاح عن الأثر المستقبلي.',
      mis_en: 'Commonest: treating a change in estimate retrospectively, burying an error correction in a later period as an unusual item instead of restating, or omitting disclosure of the future effect.'
    },
    lease: {
      ref_ar: 'IFRS 16 — الإيجارات', ref_en: 'IFRS 16 — Leases',
      url: 'https://www.ifrs.org/issued-standards/list-of-standards/ifrs-16-leases/',
      idea_ar: 'المستأجر بيعترف بأصل حق استخدام والتزام إيجار لكل عقد مدته أكثر من ١٢ شهرًا (إلا لو الأصل منخفض القيمة). الالتزام = القيمة الحالية للدفعات، والأصل = الالتزام + المصاريف المباشرة الأولية.',
      idea_en: 'A lessee recognises a right-of-use asset and a lease liability for every lease over 12 months unless the asset is of low value. Liability = present value of payments; asset = liability plus initial direct costs.',
      scope_ar: 'سارية للفترات اللي بتبدأ من ١ يناير ٢٠١٩. الاستثناءان المهمان: الإيجارات قصيرة الأجل (≤١٢ شهرًا) والأصول منخفضة القيمة — بيتصرفوا على الأساس الزمني. وفي استثناء تسهيلات كوفيد اللي انتهى.',
      scope_en: 'Effective for periods beginning on or after 1 January 2019. Two exemptions: short-term leases (≤12 months) and low-value assets, expensed on a straight-line basis.',
      how_ar: 'الالتزام = الدفعة × (1 − (1+معدل الفترة)^-عدد الدفعات) ÷ معدل الفترة. كل فترة: مصروف فائدة على الرصيد + إهلاك الأصل على مدة الإيجار. القيد المبدئي: من ح/ أصل حق الاستخدام إلى ح/ التزام الإيجار.',
      how_en: 'Liability = payment × (1 − (1+r)^-n) ÷ r. Each period: interest on the balance plus depreciation of the asset. Initial entry: Dr right-of-use asset / Cr lease liability.',
      mis_ar: 'أخطاء شائعة: استخدام معدل فايدة القرض بدل معدل الاقتراض الإضافي المعلن، إغفال خيارات التجديد في مدة الإيجار، صرف المصاريف المباشرة الأولية بدل رسملتها، وإغفال إعادة القياس عند تغير الدفعات.',
      mis_en: 'Common errors: using a borrowing rate instead of the incremental borrowing rate, ignoring renewal options in the lease term, expensing initial direct costs instead of capitalising them, and missing remeasurement when payments change.'
    },
    ratios: {
      ref_ar: 'IAS 1 — عرض القوائم المالية (أساس أرقام القوائم) — مفيش معيار بيحدد النسب نفسها', ref_en: 'IAS 1 — Presentation of Financial Statements (source of the figures); no standard prescribes the ratios',
      url: 'https://www.ifrs.org/issued-standards/list-of-standards/ias-1-presentation-of-financial-statements/',
      idea_ar: 'النسب بتحوّل أرقام القوائم لعلاقات: هل تقدر تسدد التزاماتك قصيرة الأجل، هل بتحقق ربح من البيع، وهل مموّل بأموالك ولا بالدين.',
      idea_en: 'Ratios turn statement figures into relationships: short-term solvency, profitability, and how much is funded by debt versus equity.',
      scope_ar: 'أداة تحليل. مهم تفهم إن أرقام سند هنا مبنية على أرصدة الميزان لحد تاريخ معيّن، مش قوائم مُعتمدة، وأن المقارنة مفيدة أكتر عبر فترات متتالية.',
      scope_en: 'An analysis tool. Sanad figures come from trial balances up to a date, not audited statements; the trend across periods matters more than one number.',
      how_ar: 'التداول = متداولة ÷ خصوم متداولة. السريعة = (متداولة − مخزون) ÷ خصوم متداولة. مجمل الربح = مجمل الربح ÷ الإيرادات. المديونية = الخصوم ÷ الأصول.',
      how_en: 'Current = current assets ÷ current liabilities. Quick = (current assets − inventory) ÷ current liabilities. Gross margin = gross profit ÷ revenue. Debt ratio = liabilities ÷ assets.',
      mis_ar: 'أخطاء شائعة: مقارنة نسب شركات من قطاعات مختلفة، حساب النسب على أرصدة نص السنة، وتفسير نسبة سيولة سالبة (خصوم متداولة بالسالب) كأنها جيدة — لازم تتأكد من طبيعة الأرصدة الأول.',
      mis_en: 'Common errors: comparing across unrelated industries, computing on mid-year balances, and reading a negative current ratio as good — check the underlying balances first.'
    }
,
    interest: {
      ref_ar: 'IFRS 9 — الأدوات المالية (طريقة الفائدة الفعلية)', ref_en: 'IFRS 9 — Financial Instruments (effective interest method)',
      url: 'https://www.ifrs.org/issued-standards/list-of-standards/ifrs-9-financial-instruments/',
      idea_ar: 'الفائدة البسيطة بتتحسب على الأصل بس، والمركبة بتتحسب على الأصل + الفوايد المتراكمة. المعدل الفعلي السنوي هو اللي بيظهر أثر التركيب.',
      idea_en: 'Simple interest accrues on principal only; compound interest accrues on principal plus accumulated interest. The effective annual rate shows the effect of compounding.',
      scope_ar: 'تُستخدم في حساب فائدة القروض والودائع وتقييم العروض. لكن الاعتراف المحاسبي للفوائد في القوائم يتبع طريقة الفائدة الفعلية (IFRS 9) مش معدل الكوبون.',
      scope_en: 'Used to compare loans and deposits. Accounting recognition of interest in the statements follows the effective interest method under IFRS 9, not the nominal coupon.',
      how_ar: 'بسيطة: الفائدة = الأصل × المعدل × المدة. مركبة: القيمة المستقبلية = الأصل × (1 + المعدل÷مرات التركيب)^(مرات التركيب × المدة)، والمعدل الفعلي = (1+المعدل÷م)^م − 1.',
      how_en: 'Simple: I = P × r × t. Compound: FV = P × (1 + r/m)^(m×t), effective rate = (1+r/m)^m − 1.',
      mis_ar: 'أخطاء شائعة: استخدام المعدل الاسمي كمعدل فعلي، مقارنة قرضين بمرات تركيب مختلفة من غير المعدل الفعلي، وتحميل الفائدة كلها في آخر سنة.',
      mis_en: 'Common errors: treating the nominal rate as effective, comparing loans with different compounding without the effective rate, and recognising all interest in the final year.'
    },
    fx: {
      ref_ar: 'IAS 21 — آثار التغيرات في أسعار صرف العملات الأجنبية', ref_en: 'IAS 21 — The Effects of Changes in Foreign Exchange Rates',
      url: 'https://www.ifrs.org/issued-standards/list-of-standards/ias-21-the-effects-of-changes-in-foreign-exchange-rates/',
      idea_ar: 'كل معاملة بعملة أجنبية بتتسجل بسعر الصرف يوم المعاملة، والعملة الوظيفية هي عملة البيئة الاقتصادية الأساسية اللي بتشتغل فيها المنشأة.',
      idea_en: 'Each foreign currency transaction is recorded at the spot rate on the transaction date; the functional currency is that of the primary economic environment.',
      scope_ar: 'المعاملات بالعملة الأجنبية، ترجمة أعمال خارجية، والتحويل لعملة عرض. البنود النقدية (نقد وذمم) بتُعاد ترجمتها في نهاية الفترة بفروق تروح لقائمة الدخل؛ البنود غير النقدية المقاسة بالتكلفة التاريخية ماتُعادش ترجمتها.',
      scope_en: 'Foreign currency transactions, translating foreign operations, and presentation currency. Monetary items are retranslated at closing rates with differences in profit or loss; non-monetary items at historical cost are not retranslated.',
      how_ar: 'القيمة بالعملة الوظيفية = المبلغ الأجنبي × سعر الصرف. فرق العملة = المبلغ × (السعر الجديد − السعر القديم). ربح/خسارة فروق العملة تُعترف في قائمة الدخل.',
      how_en: 'Functional amount = foreign amount × rate. FX difference = amount × (new rate − old rate), recognised in profit or loss.',
      mis_ar: 'أخطاء شائعة: إعادة ترجمة الأصول الثابتة كل سنة، تثبيت سعر قديم لذمة مفتوحة، وتحميل فروق العملة على المخزون بدل قائمة الدخل.',
      mis_en: 'Common errors: retranslating fixed assets each year, keeping an old rate on an open receivable, and capitalising FX differences into inventory instead of profit or loss.'
    },
    go_dep: {
      ref_ar: 'IAS 16 — الممتلكات والآلات والمعدات', ref_en: 'IAS 16 — Property, Plant and Equipment',
      url: 'https://www.ifrs.org/issued-standards/list-of-standards/ias-16-property-plant-and-equipment/',
      idea_ar: 'الأصل بيتسجل بالتكلفة ويُستهلك على عمره الإنتاجي، والاستهلاك توزيع للتكلفة مش تقييم للسوق.', idea_en: 'An asset is carried at cost and depreciated over its useful life; depreciation allocates cost, it does not value the asset.',
      scope_ar: 'الأصول الملموسة المستخدمة أكثر من فترة. مش في نطاقه: الأصول البيولوجية والمخزون والأصول المالية.', scope_en: 'Tangible items used for more than one period. Out of scope: biological assets, inventory and financial assets.',
      how_ar: 'قسط ثابت = (التكلفة − القيمة التخريدية) ÷ العمر. القيد: من ح/ مصروف الإهلاك إلى ح/ مجمع الإهلاك.', how_en: 'Straight line = (cost − residual) ÷ life. Entry: Dr depreciation expense / Cr accumulated depreciation.',
      mis_ar: 'أخطاء شائعة: إهلاك الأرض، إغفال القيمة التخريدية، وتغيير العمر بدون معالجة كتغيير تقدير (IAS 8).', mis_en: 'Common errors: depreciating land, ignoring residual value, and changing the life without IAS 8 treatment.'
    },
    go_inv: {
      ref_ar: 'IAS 2 — المخزون', ref_en: 'IAS 2 — Inventories',
      url: 'https://www.ifrs.org/issued-standards/list-of-standards/ias-2-inventories/',
      idea_ar: 'المخزون بالأقل بين التكلفة وصافي القيمة البيعية، والتكلفة تشمل الشراء والتحويل.', idea_en: 'Inventory at the lower of cost and NRV; cost includes purchase and conversion.',
      scope_ar: 'كل المخزون ما عدا الأدوات المالية والأصول البيولوجية.', scope_en: 'All inventories except financial instruments and biological assets.',
      how_ar: 'الجرد والتسويات بتعمل قيود تلقائي في سند على حساب فروق الجرد 5900.', how_en: 'Stock counts and adjustments post automatically to the inventory adjustment account 5900.',
      mis_ar: 'أخطاء شائعة: تجاهل التالف، وعدم عكس التخفيض عند زوال السبب.', mis_en: 'Common errors: ignoring damaged stock and not reversing a write-down when the reason disappears.'
    },
    go_vat: {
      ref_ar: 'ضريبة القيمة المضافة — اللائحة التنفيذية لهيئة الزكاة والضريبة والجمارك', ref_en: 'VAT — ZATCA Implementing Regulations',
      url: 'https://zatca.gov.sa/ar/RulesRegulations/Taxes/Pages/VAT.aspx',
      idea_ar: 'ضريبة على الفرق: مخرجات على المبيعات ناقص مدخلات على المشتريات والمصروفات المؤهلة.', idea_en: 'A net tax: output VAT on sales less input VAT on qualifying purchases and expenses.',
      scope_ar: 'المنشآت المسجلة. الإقرار الشهري/الربع سنوي حسب حجم الإيرادات.', scope_en: 'Registered businesses; monthly or quarterly depending on turnover.',
      how_ar: 'صافي الضريبة = المخرجات − المدخلات، وتُسجل في صندوق الإقرار الرسمي.', how_en: 'Net VAT = output − input, reported in the official return boxes.',
      mis_ar: 'أخطاء شائعة: عدم ربط الفواتير بالفترة الصحيحة، وإغفال الإشعارات الدائنة/المدينة.', mis_en: 'Common errors: putting invoices in the wrong period and omitting credit/debit notes.'
    },
    go_pay: {
      ref_ar: 'نظام العمل السعودي والتأمينات الاجتماعية (وملف حماية الأجور)', ref_en: 'Saudi Labour Law, GOSI and the Wage Protection System',
      url: 'https://www.hrsd.gov.sa/',
      idea_ar: 'الأجر والاستقطاعات ومكافأة نهاية الخدمة والتأمينات بتحسب من بيانات الموظف نفسه.', idea_en: 'Pay, deductions, end-of-service and GOSI come from each employee’s own data.',
      scope_ar: 'الموظفين المسجلين في سند. مكافأة نهاية الخدمة حسب سبب انتهاء العلاقة ومدة الخدمة.', scope_en: 'Employees recorded in Sanad; end-of-service depends on the reason for termination and length of service.',
      how_ar: 'المسير بينتج قيود الرواتب وملف SIF لحماية الأجور وتقرير التأمينات الشهري.', how_en: 'A payroll run posts the entries and produces the WPS SIF file and the monthly GOSI report.',
      mis_ar: 'أخطاء شائعة: تجاهل بدلات ثابتة في وعاء التأمينات، وعدم مراجعة قالب البنك قبل رفع SIF.', mis_en: 'Common errors: leaving fixed allowances out of the GOSI base and not checking your bank template before uploading the SIF.'
    },
    go_bank: {
      ref_ar: 'أداة مطابقة — مفيش معيار IFRS بيحدد إجراء المطابقة (الأرصدة نفسها وفق IFRS 9)', ref_en: 'A reconciliation tool — no IFRS prescribes the procedure (balances fall under IFRS 9)',
      url: 'https://www.ifrs.org/issued-standards/list-of-standards/ifrs-9-financial-instruments/',
      idea_ar: 'الفرق بين رصيد البنك ورصيد سند لازم يتفسر: شيكات معلقة، إيداعات في الطريق، عمولات أو أخطاء.', idea_en: 'The gap between the bank balance and the book balance must be explained: outstanding cheques, deposits in transit, fees or errors.',
      scope_ar: 'كل حسابات البنك. المطابقة إجراء رقابي داخلي.', scope_en: 'Every bank account; reconciliation is an internal control procedure.',
      how_ar: 'الرصيد المعدل للبنك = رصيد الكشف + إيداعات في الطريق − شيكات معلقة، ولازم يساوي الرصيد المعدل للدفاتر.', how_en: 'Adjusted bank balance = statement + deposits in transit − outstanding cheques, which must equal the adjusted book balance.',
      mis_ar: 'أخطاء شائعة: تسوية الفرق بقيد «فروق غير معروفة» بدل البحث عن السبب.', mis_en: 'Common error: plugging the difference with an unexplained entry instead of finding the cause.'
    },
    go_qr: {
      ref_ar: 'فاتورة ضريبية إلكترونية — متطلبات هيئة الزكاة والضريبة والجمارك', ref_en: 'E-invoicing — ZATCA requirements',
      url: 'https://zatca.gov.sa/ar/E-Invoicing/Pages/default.aspx',
      idea_ar: 'الفاتورة المبسطة لازم تحمل باركود QR فيه اسم البائع والرقم الضريبي والتاريخ والإجمالي والضريبة.', idea_en: 'A simplified invoice must carry a QR code with the seller name, VAT number, date, total and VAT.',
      scope_ar: 'المنشآت المسجلة في ضريبة القيمة المضافة. سند بيطبع الفاتورة بالـQR؛ الربط المباشر بمنصة فاتورة (المرحلة الثانية) محتاج تسجيل المنشأة أولًا.', scope_en: 'VAT-registered businesses. Sanad prints the invoice with its QR; Phase-2 integration requires the establishment to be registered first.',
      how_ar: 'الفاتورة بتتسجل في سند وبتنزل قيودها تلقائي على 1100 و4000 و2100.', how_en: 'The invoice is saved in Sanad and posts to 1100, 4000 and 2100 automatically.',
      mis_ar: 'أخطاء شائعة: طباعة فاتورة بدون QR، أو بدون الرقم الضريبي، أو بتاريخ مخالف لتاريخ التسجيل.', mis_en: 'Common errors: printing without a QR or VAT number, or with a date that differs from the recorded one.'
    }
  };

  var CATS = { san: ['حاسبات سند الجاهزة', 'Built into Sanad'], dec: ['قرارات التسعير', 'Pricing decisions'], fin: ['تمويل واستثمار', 'Finance'], tax: ['زكاة وضريبة', 'Zakat & tax'], std: ['معايير محاسبية', 'Accounting standards'], an: ['تحليل مالي', 'Analysis'] };

  function expHtml(c) {
    var e = EXP[c.id]; if (!e) return '';
    var b = function (t, v) { return '<div style="margin-top:8px"><b style="font-size:12.5px;color:var(--navy)">' + esc2(t) + '</b><div class="hint" style="line-height:1.9">' + v + '</div></div>'; };
    return '<details style="margin-top:12px;border-top:1px solid var(--line);padding-top:8px"><summary style="cursor:pointer;font-weight:700;font-size:13px">' + L('شرح المعيار', 'Standard explainer') + ' — ' + esc2(L(e.ref_ar, e.ref_en)) + '</summary>' +
      b(L('الفكرة', 'The idea'), esc2(L(e.idea_ar, e.idea_en))) +
      b(L('متى يُطبق ومتى لا', 'When it applies and when it does not'), esc2(L(e.scope_ar, e.scope_en))) +
      b(L('المعالجة والقيد', 'Treatment and entry'), esc2(L(e.how_ar, e.how_en))) +
      b(L('أخطاء شائعة', 'Common mistakes'), esc2(L(e.mis_ar, e.mis_en))) +
      '<div class="hint" style="margin-top:8px">' + L('المصدر: ', 'Source: ') + esc2(L(e.ref_ar, e.ref_en)) +
      (e.url ? ' — <a href="' + e.url + '" target="_blank" rel="noopener" style="word-break:break-all">' + esc2(e.url) + '</a>' : '') + '</div></details>';
  }

  function fieldHtml(c) {
    if (!c.fields.length) return '';
    return '<div class="row" style="flex-wrap:wrap;gap:8px">' + c.fields.map(function (fl) {
      var id = 'calc_' + c.id + '_' + fl.k;
      var lab = L(fl.ar, fl.en);
      if (fl.sel) {
        return '<label style="flex:1 1 44%;min-width:140px;font-size:12.5px;color:var(--muted)">' + esc2(lab) +
          '<select id="' + id + '" class="inp" style="width:100%;margin-top:4px">' +
          fl.sel.map(function (o) { return '<option value="' + o[0] + '">' + esc2(L(o[1], o[2])) + '</option>'; }).join('') + '</select></label>';
      }
      return '<label style="flex:1 1 44%;min-width:140px;font-size:12.5px;color:var(--muted)">' + esc2(lab) +
        '<input id="' + id + '" class="inp" inputmode="decimal" style="width:100%;margin-top:4px" value="">' + '</label>';
    }).join('') + '</div>';
  }

  function listHtml() {
    var h = '<div class="card"><h3 style="margin:0 0 4px">' + L('رفيق المحاسب', 'Accountant tools') + '</h3>' +
      '<div class="hint">' + L('حاسبات جاهزة بنفس معادلات رفيق المحاسب. الحاسبات اللي سند بيعملها أصلًا (الإهلاك، المخزون، المطابقة البنكية، الإقرار الضريبي، مكافأة نهاية الخدمة) موجودة في شاشاتها وبتقرأ بيانات شركتك الحقيقية.', 'Ready calculators using Rafiq\u2019s own formulas. Anything Sanad already does (depreciation, inventory, bank reconciliation, VAT return, end of service) lives in its own screen and reads your real data.') + '</div></div>';
    var order = ['san', 'an', 'dec', 'std', 'tax', 'fin'];
    order.forEach(function (k) {
      var items = CALCS.filter(function (c) { return c.cat === k; });
      if (!items.length) return;
      h += '<div class="card" style="margin-top:10px"><b>' + esc2(L(CATS[k][0], CATS[k][1])) + '</b>' +
        items.map(function (c) {
          var act = c.link ? (c.link) : ('Calc.open(\'' + c.id + '\')');
          return '<div class="row between" style="border-top:1px solid var(--line);padding:9px 0;cursor:pointer" onclick="' + act + '">' +
            '<span><b style="font-size:13.5px">' + esc2(L(c.ar, c.en)) + '</b><div class="hint">' + esc2(L(c.d_ar, c.d_en)) + '</div></span>' +
            '<span class="hint">‹</span></div>';
        }).join('') + '</div>';
    });
    h += '<div class="card" style="margin-top:10px"><div class="hint">' + L('١١ حاسبة + ٦ مداخل لشاشات سند اللي بتقرأ بيانات شركتك الحقيقية. باقي حاسبات رفيق بتنزل على دفعات.', '11 calculators + 6 entries into Sanad screens that read your real data. The rest of Rafiq\u2019s calculators land in batches.') + '</div></div>';
    return h;
  }

  function calcHtml(c) {
    var h = '<div class="row between" style="margin-bottom:8px"><b>' + esc2(L(c.ar, c.en)) + '</b>' +
      '<button class="btn sm" onclick="Calc.back()">' + L('‹ رجوع', '‹ Back') + '</button></div>' +
      '<div class="card"><div class="hint" style="margin-bottom:8px">' + esc2(L(c.d_ar, c.d_en)) + '</div>' + fieldHtml(c) +
      (c.prefill ? '<button class="btn sm" style="margin-top:8px" onclick="Calc.prefill(\'' + c.id + '\')">' + L('املأ من بيانات سند', 'Fill from Sanad data') + '</button>' : '') +
      expHtml(c) +
      '<button class="btn" style="margin-top:10px" onclick="Calc.run(\'' + c.id + '\')">' + L('احسب', 'Calculate') + '</button>' +
      '</div><div id="calcOut"></div>';
    return h;
  }

  function view() {
    var el = document.getElementById('app'); if (!el) return;
    el.innerHTML = cur ? calcHtml(cur) : listHtml();
  }

  function open(id) {
    cur = CALCS.filter(function (c) { return c.id === id; })[0] || null;
    view();
    if (cur && cur.auto) run(id);
  }
  function back() { cur = null; view(); }

  function vals(c) {
    var v = {};
    c.fields.forEach(function (fl) {
      var el = document.getElementById('calc_' + c.id + '_' + fl.k);
      v[fl.k] = fl.sel ? String(el ? el.value : '') : num('calc_' + c.id + '_' + fl.k);
    });
    return v;
  }

  function run(id) {
    var c = CALCS.filter(function (x) { return x.id === id; })[0]; if (!c) return;
    var out = document.getElementById('calcOut'); if (!out) return;
    var r;
    try { r = c.run(vals(c)); } catch (e) { r = { err: L('مشكلة في الأرقام المدخلة', 'Check the inputs') }; }
    if (r.err) { out.innerHTML = '<div class="card" style="margin-top:10px;color:var(--bad)">' + esc2(r.err) + '</div>'; return; }
    res[c.id] = r.html;
    out.innerHTML = box(r.html) + '<div class="row" style="margin-top:10px"><button class="btn sm" onclick="Calc.print(\'' + c.id + '\')">' + L('طباعة A4', 'Print A4') + '</button></div>';
  }

  function prefill(id) {
    if (id !== 'zakat') return;
    try {
      var B = bs(today()), p = pl(null, today());
      var set = function (k, v) { var el = document.getElementById('calc_zakat_' + k); if (el) el.value = String(Math.round(v * 100) / 100); };
      set('eq', B.equity - B.profit);
      set('profit', B.profit);
      var fa = 0; (B.rows || []).forEach(function (r) { if (String(r.code) === '1300') fa += r.bal; if (String(r.code) === '1310') fa += r.bal; });
      set('fa', fa);
      toast(L('اتملأت من أرصدة سند — راجع الأرقام قبل الحساب', 'Filled from Sanad balances — review before calculating'));
    } catch (e) { toast(L('مش قادر أقرأ البيانات دلوقتي', 'Could not read the data now')); }
  }

  function print(id) {
    var c = CALCS.filter(function (x) { return x.id === id; })[0]; if (!c) return;
    var body = res[id] || '';
    var w = window.open('', '_blank');
    if (!w) return toast(L('المتصفح منع نافذة الطباعة', 'The browser blocked the print window'));
    var co = (window.D && D.co) ? (D.co.name || '') : '';
    w.document.write('<!doctype html><html dir="' + (window.lang === 'en' ? 'ltr' : 'rtl') + '"><head><meta charset="utf-8"><title>' +
      esc2(L(c.ar, c.en)) + '</title><style>body{font:14px/1.8 system-ui,Tahoma,Arial;padding:24px;color:#111}h1{font-size:18px;margin:0 0 4px}h2{font-size:13px;color:#555;font-weight:400;margin:0 0 18px}.row{display:flex;justify-content:space-between;border-bottom:1px solid #ddd;padding:7px 0}.hint{color:#555;font-size:12px;margin-top:10px;line-height:1.9}table{width:100%;border-collapse:collapse;margin-top:10px;font-size:12px}th,td{border:1px solid #ccc;padding:5px;text-align:right}.amt{white-space:nowrap}@media print{@page{size:A4;margin:14mm}}</style></head><body><h1>' +
      esc2(L(c.ar, c.en)) + '</h1><h2>' + esc2(co) + ' · ' + today() + '</h2>' + body +
      '<div class="hint">' + L('صادر من سند — حاسبة استرشادية، راجع الأرقام قبل الاستخدام الرسمي.', 'Generated by Sanad — indicative calculator, review before official use.') + '</div></body></html>');
    w.document.close();
    setTimeout(function () { try { w.focus(); w.print(); } catch (e) {} }, 350);
  }

  window.Calc = { view: view, open: open, back: back, run: run, print: print, prefill: prefill, list: CALCS };
})();
