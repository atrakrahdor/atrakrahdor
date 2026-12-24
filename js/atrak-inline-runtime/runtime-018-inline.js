/*
 * ATRAK Instant Persian Assistant v3.0
 * Offline-first, zero-model assistant.
 * It combines a curated Persian school knowledge base, safe arithmetic,
 * context-aware follow-ups, and semantic-ish search over public Atrak pages.
 * It is NOT a general-purpose generative LLM; it never tells the user to switch
 * to a separate local model as a default response.
 */
(function (global) {
  'use strict';

  var VERSION = '3.0.0-site-aware-conversation';
  var lastTopic = null;

  function normalizeDigits(value) {
    return String(value == null ? '' : value)
      .replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); })
      .replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); })
      .replace(/[٫٬]/g, function (d) { return d === '٫' ? '.' : ''; });
  }

  function normalizeText(value) {
    return String(value == null ? '' : value)
      .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک')
      .replace(/[ۀة]/g, 'ه')
      .replace(/[ؤ]/g, 'و').replace(/[إأ]/g, 'ا')
      .replace(/[\u064B-\u065F\u0670]/g, '')
      .replace(/[\u200c\u200f\u200e]/g, ' ')
      .replace(/[؟?!.،,:;؛()[\]{}"'«»]/g, ' ')
      .replace(/\s+/g, ' ').trim().toLowerCase();
  }

  var STOP_WORDS = new Set(('از به با برای که را در و یا یک این آن چه چی چیست چیه هست است هستند بود شده شود می شود میشه میشود ' +
    'چگونه چطور چرا کدام چند آیا لطفا لطفاً من تو شما درباره مورد روی داخل قسمت بخش سایت اترک مدرسه آموزش ' +
    'بگو بگید بکن کن بده دارم دارن میخوام میخواهم میشه میشه که تا هم اگر پس یعنی').split(/\s+/));

  function tokenize(value) {
    return normalizeText(value).split(/[^\u0600-\u06FFa-z0-9]+/i)
      .map(function (s) { return s.trim(); })
      .filter(function (s) { return s.length > 1 && !STOP_WORDS.has(s); });
  }

  var SYNONYMS = [
    [['ثبت نام', 'نام نویسی', 'پذیرش', 'ثبت‌نام'], 'ثبتنام'],
    [['کتاب', 'جزوه', 'فایل درسی', 'منبع', 'منابع', 'محتوای آموزشی'], 'منابع'],
    [['خبر', 'اخبار', 'اطلاعیه', 'اطلاعیه ها', 'اعلان'], 'اخبار'],
    [['تماس', 'شماره', 'تلفن', 'آدرس', 'نشانی', 'راه ارتباطی'], 'تماس'],
    [['مشاور', 'مشاوره', 'پشتیبان', 'پشتیبانی'], 'پشتیبانی'],
    [['مدرک', 'گواهی', 'دیپلم'], 'مدرک'],
    [['مجازی', 'آنلاین', 'غیرحضوری', 'از راه دور'], 'آموزش'],
    [['ورود', 'لاگین', 'حساب', 'حساب کاربری'], 'ورود'],
    [['پایه', 'مقطع', 'رشته', 'متوسطه'], 'مقاطع']
  ];

  function expandTerms(tokens) {
    var result = tokens.slice();
    var joined = tokens.join(' ');
    SYNONYMS.forEach(function (group) {
      var terms = group[0];
      if (terms.some(function (term) { return joined.indexOf(normalizeText(term)) !== -1; })) {
        result.push(group[1]);
      }
    });
    return Array.from(new Set(result));
  }

  // Safe recursive-descent arithmetic parser. No eval/Function is used.
  function calculate(source) {
    var rawSource = withSpokenNumbers(String(source == null ? '' : source));
    var input = normalizeDigits(rawSource).replace(/×/g, '*').replace(/[÷]/g, '/')
      .replace(/[−–]/g, '-').replace(/[،,]/g, ' ')
      .replace(/(\d)\s*[xX]\s*(?=\d)/g, '$1*');
    var wordOps = [
      [/(^|\s)(?:به علاوه|بعلاوه|جمع با|جمعِ)(?=\s|$)/g, '$1+'],
      [/(^|\s)(?:منهای|منها|تفریق)(?=\s|$)/g, '$1-'],
      [/(^|\s)(?:ضربدر|ضرب در|ضربِ|ضرب)(?=\s|$)/g, '$1*'],
      [/(^|\s)(?:تقسیم بر|تقسیم به|تقسیمِ)(?=\s|$)/g, '$1/']
    ];
    wordOps.forEach(function (pair) { input = input.replace(pair[0], pair[1]); });
    input = input.replace(/(?:حاصل|محاسبه|حساب کن|چقدر میشه|چقدر میشود|چند میشه|چند میشود|برابر است با|برابر با|اگر|عدد|را|است|میشود)/g, ' ');
    input = input.replace(/[؟?!=؛:]/g, ' ').replace(/\s+/g, ' ').trim();
    var hasOperator = /[+*\/%()−–]/.test(input) || /\d\s*-\s*\d/.test(input);
    if (!hasOperator || !input || input.length > 100 || !/^[\d\s.+*/()%-]+$/.test(input)) return null;
    var compact = input.replace(/\s+/g, '');
    var tokens = compact.match(/\d+(?:\.\d+)?|[()+*/%-]/g) || [];
    if (!tokens.length || tokens.join('') !== compact) return null;
    var i = 0;
    function expr() {
      var v = term();
      while (tokens[i] === '+' || tokens[i] === '-') {
        var op = tokens[i++], rhs = term(); v = op === '+' ? v + rhs : v - rhs;
      }
      return v;
    }
    function term() {
      var v = factor();
      while (tokens[i] === '*' || tokens[i] === '/' || tokens[i] === '%') {
        var op = tokens[i++], rhs = factor();
        if ((op === '/' || op === '%') && rhs === 0) throw new Error('تقسیم بر صفر ممکن نیست.');
        v = op === '*' ? v * rhs : op === '/' ? v / rhs : v % rhs;
      }
      return v;
    }
    function factor() {
      if (tokens[i] === '+') { i++; return factor(); }
      if (tokens[i] === '-') { i++; return -factor(); }
      if (tokens[i] === '(') {
        i++; var value = expr();
        if (tokens[i++] !== ')') throw new Error('پرانتزها کامل نیستند.');
        return value;
      }
      var token = tokens[i++];
      if (!token || !/^\d/.test(token)) throw new Error('عبارت ریاضی کامل نیست.');
      return Number(token);
    }
    try {
      var result = expr();
      if (i !== tokens.length || !Number.isFinite(result)) return null;
      return { value: result, text: Number(result.toFixed(8)).toLocaleString('fa-IR') };
    } catch (error) { return { error: error.message || 'عبارت قابل محاسبه نیست.' }; }
  }

  function solveWordProblem(source) {
    var text = normalizeDigits(source).replace(/[،,]/g, ' ');
    var q = normalizeText(text);
    var percent = text.match(/(\d+(?:\.\d+)?)\s*درصد(?:ی)?\s*(?:از\s*)?(\d+(?:\.\d+)?)/);
    if (percent) {
      var part = Number(percent[1]) * Number(percent[2]) / 100;
      return `نتیجه: ${Number(part.toFixed(8)).toLocaleString('fa-IR')}\n\n${percent[1]} درصدِ ${percent[2]} برابر است با (${percent[1]} × ${percent[2]}) ÷ ۱۰۰.`;
    }
    if (/میانگین/.test(q)) {
      var values = (text.match(/\d+(?:\.\d+)?/g) || []).map(Number).filter(Number.isFinite);
      if (values.length >= 2 && values.length <= 20) {
        var avg = values.reduce(function (a, b) { return a + b; }, 0) / values.length;
        return `میانگین حسابی برابر است با مجموع عددها تقسیم بر تعداد آن‌ها.\n\nنتیجه: ${Number(avg.toFixed(8)).toLocaleString('fa-IR')}`;
      }
    }
    if (/(سرعت متوسط|تندی متوسط|سرعت)/.test(q)) {
      var speedMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:متر\s*بر\s*ثانیه|کیلومتر\s*بر\s*ساعت)/);
      var timeMatch = text.match(/(\d+(?:\.\d+)?)\s*(ثانیه|دقیقه|ساعت)/);
      var distanceMatch = text.match(/(\d+(?:\.\d+)?)\s*(متر|کیلومتر)(?=\s|$|[،.,؟])/);
      if (/مسافت|طول مسیر/.test(q) && speedMatch && timeMatch) {
        var speed = Number(speedMatch[1]);
        var duration = Number(timeMatch[1]);
        if (/دقیقه/.test(timeMatch[2])) duration *= 60;
        if (/ساعت/.test(timeMatch[2])) duration *= 3600;
        var distance = speed * duration;
        var unit = /کیلومتر\s*بر\s*ساعت/.test(text) ? 'کیلومتر' : 'متر';
        if (unit === 'متر' && /کیلومتر\s*بر\s*ساعت/.test(text)) distance = distance * 1000 / 3600;
        if (unit === 'کیلومتر' && /متر\s*بر\s*ثانیه/.test(text)) distance = distance / 1000;
        return `از رابطهٔ مسافت = سرعت × زمان استفاده می‌کنیم.\n\nمسافت = ${speed} × ${duration} = ${Number(distance.toFixed(6)).toLocaleString('fa-IR')} ${unit}.`;
      }
      if (distanceMatch && timeMatch) {
        var d = Number(distanceMatch[1]);
        var t = Number(timeMatch[1]);
        if (/دقیقه/.test(timeMatch[2])) t *= 60;
        if (/ساعت/.test(timeMatch[2])) t *= 3600;
        var speedValue = d / t;
        var distanceUnit = distanceMatch[2];
        var speedUnit = distanceUnit === 'کیلومتر' ? 'کیلومتر بر ساعت' : 'متر بر ثانیه';
        if (distanceUnit === 'کیلومتر' && /ثانیه/.test(timeMatch[2])) speedUnit = 'کیلومتر بر ثانیه';
        if (distanceUnit === 'متر' && /ساعت/.test(timeMatch[2])) speedUnit = 'متر بر ساعت';
        return `سرعت متوسط = مسافت کل ÷ زمان کل.\n\n${d} ÷ ${t} = ${Number(speedValue.toFixed(8)).toLocaleString('fa-IR')} ${speedUnit}.`;
      }
    }
    return null;
  }

  var ATRAK_CONTACT = {
    phones: [
      { number: '۰۹۹۰۵۱۱۷۰۱۷', uri: '+989905117017', label: 'تماس با مدرسه' },
      { number: '۰۹۳۹۷۰۶۹۰۸۹', uri: '+989397069089', label: 'شماره تماس دوم' }
    ],
    address: 'بجنورد، صد متر بالاتر از میدان شهید به سمت هفده شهریور، سمت راست حاشیهٔ اصلی خیابان، پنج متر مانده به کوچهٔ جاجرمی، طبقهٔ دوم.',
    map: 'https://www.google.com/maps/place/%D8%A2%D9%85%D9%88%D8%B2%D8%B4+%D8%A7%D8%B2+%D8%B1%D8%A7%D9%87+%D8%AF%D9%88%D8%B1+%D8%A7%D8%AA%D8%B1%DA%A9/@37.47547164046012,57.333713283678286,18z/data=!4m2!3m1!1s0x3f709714254524e3:0xdf500f898eebd808'
  };

  function isPhoneRequest(text) {
    var t = normalizeText(text);
    return /(شماره تماس|شماره تلفن|تلفن|راه ارتباطی|تماس بگیر|تماس گرفتن|زنگ بزن|زنگ بزنم|شماره بده|تلفن بده|با مدرسه تماس)/.test(t) || (/(شماره)/.test(t) && /(مدرسه|اترک|مشاور|مشاوره|تماس)/.test(t));
  }

  function contactAnswer(text) {
    var t = normalizeText(text);
    if (/(آدرس|نشانی|موقعیت|لوکیشن|کجاست)/.test(t)) {
      return 'نشانی درج‌شده در سایت اترک:\n' + ATRAK_CONTACT.address + '\n\nبرای دیدن موقعیت روی نقشه، از دکمهٔ «نمایش موقعیت مدرسه» استفاده کن.';
    }
    if (/(مشاور|مشاوره)/.test(t)) {
      return 'برای مشاورهٔ آموزشی، از بخش «مشاوره و پشتیبانی» یا گزینهٔ «درخواست مشاوره» در سایت استفاده کن. شماره‌های تماس درج‌شده برای ارتباط با مدرسه هم این‌ها هستند:\n\n۱. ' + ATRAK_CONTACT.phones[0].number + '\n۲. ' + ATRAK_CONTACT.phones[1].number + '\n\nاین دو شماره در سربرگ و صفحهٔ تماس با ما درج شده‌اند؛ سایت مشخص نکرده کدام شماره مستقیماً خط اختصاصی مشاور است.';
    }
    return 'شماره‌های تماس درج‌شده در سایت رسمی اترک:\n\n۱. ' + ATRAK_CONTACT.phones[0].number + ' (' + ATRAK_CONTACT.phones[0].label + ')\n۲. ' + ATRAK_CONTACT.phones[1].number + ' (' + ATRAK_CONTACT.phones[1].label + ')';
  }

  var NUMBER_WORDS = {
    'صفر': '0', 'یک': '1', 'یه': '1', 'دو': '2', 'سه': '3', 'چهار': '4', 'چار': '4',
    'پنج': '5', 'شش': '6', 'شیش': '6', 'هفت': '7', 'هشت': '8', 'نه': '9', 'نُه': '9', 'ده': '10',
    'یازده': '11', 'دوازده': '12', 'سیزده': '13', 'چهارده': '14', 'پانزده': '15', 'شانزده': '16',
    'هفده': '17', 'هجده': '18', 'نوزده': '19', 'بیست': '20'
  };

  function withSpokenNumbers(source) {
    var original = String(source == null ? '' : source);
    if (!/(ضرب|تقسیم|جمع|منها|منهای|بعلاوه|به علاوه|چند برابر|×|\*|÷|\/)/.test(normalizeText(original))) return original;
    return normalizeText(original).split(/\s+/).map(function (word) { return NUMBER_WORDS[word] || word; }).join(' ');
  }

  function explainArithmetic(source, value) {
    var original = normalizeDigits(source).replace(/[،,؟?!.]/g, ' ');
    var parsed = withSpokenNumbers(original);
    var match = parsed.match(/(-?\d+(?:\.\d+)?)\s*(ضربدر|ضرب در|ضرب|\*|×|x|X|تقسیم بر|تقسیم به|÷|\/|به علاوه|بعلاوه|\+|منهای|منها|-)\s*(-?\d+(?:\.\d+)?)/);
    var result = Number(value).toLocaleString('fa-IR');
    if (!match) return 'عبارت را طبق تقدم عمل‌های ریاضی محاسبه کردم و نتیجه ' + result + ' شد. اگر بخواهی، خود عبارت را هم مرحله‌به‌مرحله می‌توانم باز کنم.';
    var a = Number(match[1]), b = Number(match[3]), op = match[2];
    if (/ضرب|\*|×|x|X/.test(op)) {
      var repeated = Math.abs(b) <= 12 && Number.isInteger(b) ? Array.from({ length: Math.abs(b) }, function () { return Math.abs(a); }).join(' + ') : '';
      return 'ضرب یعنی چند گروه مساوی را با هم جمع کنیم.\n\n' + a.toLocaleString('fa-IR') + ' × ' + b.toLocaleString('fa-IR') + ' یعنی ' + a.toLocaleString('fa-IR') + ' گروهِ ' + b.toLocaleString('fa-IR') + ' تایی.\n' + (repeated ? 'پس می‌توانیم آن را این‌طور ببینیم: ' + repeated + ' = ' + result + '.\n\n' : '') + 'بنابراین حاصل برابر ' + result + ' است.';
    }
    if (/تقسیم|÷|\//.test(op)) return 'تقسیم یعنی یک مقدار را به قسمت‌های مساوی تقسیم کنیم.\n\n' + a.toLocaleString('fa-IR') + ' ÷ ' + b.toLocaleString('fa-IR') + ' = ' + result + '.\nپس اگر ' + a.toLocaleString('fa-IR') + ' را به ' + b.toLocaleString('fa-IR') + ' قسمت مساوی تقسیم کنیم، سهم هر قسمت ' + result + ' می‌شود.';
    if (/منها|-/.test(op)) return 'برای تفریق، عدد دوم را از عدد اول کم می‌کنیم: ' + a.toLocaleString('fa-IR') + ' − ' + b.toLocaleString('fa-IR') + ' = ' + result + '.';
    return 'برای جمع، دو عدد را با هم ترکیب می‌کنیم: ' + a.toLocaleString('fa-IR') + ' + ' + b.toLocaleString('fa-IR') + ' = ' + result + '.';
  }

  function inferAction(text, mode) {
    var t = normalizeText(text);
    var wantsContact = isPhoneRequest(text);
    if (wantsContact) {
      return {
        type: 'group',
        actions: [
          { type: 'page', key: 'contact-us', label: 'صفحهٔ تماس با ما' },
          { type: 'phone', phone: ATRAK_CONTACT.phones[0].uri, label: 'تماس با ' + ATRAK_CONTACT.phones[0].number },
          { type: 'phone', phone: ATRAK_CONTACT.phones[1].uri, label: 'تماس با ' + ATRAK_CONTACT.phones[1].number }
        ]
      };
    }
    if (/(آدرس|نشانی|موقعیت|لوکیشن)/.test(t) && /(مدرسه|اترک|ما|کجاست|بده)/.test(t)) {
      return { type: 'group', actions: [
        { type: 'page', key: 'contact-us', label: 'صفحهٔ تماس با ما' },
        { type: 'url', url: ATRAK_CONTACT.map, label: 'نمایش موقعیت مدرسه روی نقشه' }
      ] };
    }
    var asksConsultation = /(مشاور|مشاوره|درخواست مشاوره)/.test(t) && (hasNavigationIntent(text) || /(میخوام|میخواهم|درخواست|صحبت|ارتباط|ثبت)/.test(t) || mode === 'navigator');
    if (asksConsultation) {
      return { type: 'group', actions: [
        { type: 'page', key: 'support', label: 'رفتن به صفحهٔ «مشاوره و پشتیبانی»' },
        { type: 'consultation', label: 'باز کردن فرم درخواست مشاوره' }
      ] };
    }
    var match = findPage(text);
    if (match && (mode === 'navigator' || hasNavigationIntent(text))) {
      return { type: 'page', key: match.key, label: match.label, requiresLogin: match.requiresLogin };
    }
    if (mode === 'navigator' && match) return { type: 'page', key: match.key, label: match.label, requiresLogin: match.requiresLogin };
    return null;
  }

  var ROUTES = [
    { key: 'home', label: 'صفحهٔ اصلی', aliases: ['صفحه اصلی', 'خانه', 'شروع سایت', 'برگشت به خانه'] },
    { key: 'school', label: 'معرفی مدرسه', aliases: ['معرفی مدرسه', 'درباره مدرسه', 'درباره اترک', 'اطلاعات مدرسه'] },
    { key: 'services', label: 'خدمات آموزشی اترک', aliases: ['خدمات ما', 'خدمات مدرسه', 'خدمات اترک', 'امکانات مدرسه'] },
    { key: 'online-school', label: 'مدرسه آنلاین', aliases: ['مدرسه آنلاین', 'مدرسه اینترنتی'] },
    { key: 'virtual-edu', label: 'آموزش مجازی', aliases: ['آموزش مجازی', 'کلاس مجازی', 'کلاس آنلاین'] },
    { key: 'monitoring', label: 'نظارت مستمر', aliases: ['نظارت مستمر', 'ارزشیابی', 'پیگیری درسی'] },
    { key: 'support', label: 'مشاوره و پشتیبانی و پشتیبانی آموزشی', aliases: ['مشاوره و پشتیبانی', 'مشاور تحصیلی', 'مرکز مشاوره', 'بخش مشاوره', 'مشاوره', 'پشتیبانی آموزشی', 'پشتیبان'] },
    { key: 'resources', label: 'منابع آموزشی', aliases: ['منابع آموزشی', 'منابع درسی', 'کتاب', 'جزوه', 'فایل درسی', 'محتوای آموزشی'] },
    { key: 'certificate', label: 'صدور مدرک', aliases: ['صدور مدرک', 'مدرک تحصیلی', 'گواهی', 'دیپلم'] },
    { key: 'contact-us', label: 'تماس با ما', aliases: ['تماس با ما', 'اطلاعات تماس', 'شماره تماس', 'شماره تلفن', 'تلفن مدرسه', 'راه ارتباطی', 'آدرس مدرسه', 'نشانی مدرسه'] },
    { key: 'faq', label: 'سؤالات متداول', aliases: ['سوالات متداول', 'سؤالات متداول', 'پرسش های متداول', 'سوالات رایج', 'راهنمای سایت'] },
    { key: 'news-archive', label: 'آرشیو اخبار و اطلاعیه‌ها', aliases: ['آرشیو اخبار', 'اخبار', 'خبرها', 'اطلاعیه', 'اطلاعیه ها'] },
    { key: 'report-problem', label: 'گزارش مشکل فنی', aliases: ['گزارش مشکل فنی', 'گزارش خطا', 'مشکل سایت', 'خرابی سایت', 'پشتیبانی فنی'] },
    { key: 'maghta', label: 'مقاطع و رشته‌های تحصیلی', aliases: ['مقاطع تحصیلی', 'پایه های تحصیلی', 'رشته ها', 'انتخاب رشته', 'پایه نهم', 'پایه دهم'] },
    { key: 'maghta-m1', label: 'متوسطهٔ اول', aliases: ['متوسطه اول', 'دوره اول متوسطه'] },
    { key: 'maghta-m2', label: 'متوسطهٔ دوم', aliases: ['متوسطه دوم', 'دوره دوم متوسطه'] },
    { key: 'maghta-kardanesh', label: 'شاخهٔ کاردانش', aliases: ['کاردانش', 'رشته کاردانش'] },
    { key: 'maghta-m1-p7', label: 'پایهٔ هفتم', aliases: ['پایه هفتم', 'کلاس هفتم', 'هفتم'] },
    { key: 'maghta-m1-p8', label: 'پایهٔ هشتم', aliases: ['پایه هشتم', 'کلاس هشتم', 'هشتم'] },
    { key: 'maghta-m1-p9', label: 'پایهٔ نهم', aliases: ['پایه نهم', 'کلاس نهم', 'نهم'] },
    { key: 'maghta-m2-p10', label: 'پایهٔ دهم', aliases: ['پایه دهم', 'کلاس دهم', 'دهم'] },
    { key: 'maghta-m2-p11', label: 'پایهٔ یازدهم', aliases: ['پایه یازدهم', 'کلاس یازدهم', 'یازدهم'] },
    { key: 'maghta-m2-p12', label: 'پایهٔ دوازدهم', aliases: ['پایه دوازدهم', 'کلاس دوازدهم', 'دوازدهم'] },
    { key: 'lms-portal', label: 'سامانهٔ محتوای دانش‌آموزی', aliases: ['سامانه دانش آموزی', 'سامانه دانش‌آموزی', 'سامانه lms', 'ورود به lms', 'ورود به سامانه', 'سامانه آموزشی', 'محتوای درسی'] },
    { key: 'lms-theory', label: 'دروس نظری سامانه', aliases: ['دروس نظری', 'درس های نظری'] },
    { key: 'lms-theory-m1', label: 'دروس نظری متوسطهٔ اول', aliases: ['دروس متوسطه اول', 'درس های پایه هفتم هشتم نهم'] },
    { key: 'lms-theory-m2', label: 'دروس نظری متوسطهٔ دوم', aliases: ['دروس متوسطه دوم'] },
    { key: 'lms-kardanesh', label: 'محتوای آموزشی کاردانش', aliases: ['محتوای کاردانش', 'درس های کاردانش'] },
    { key: 'm1-p7', label: 'درس‌های پایهٔ هفتم', aliases: ['درس های هفتم', 'پایه هفتم سامانه'] },
    { key: 'm1-p8', label: 'درس‌های پایهٔ هشتم', aliases: ['درس های هشتم', 'پایه هشتم سامانه'] },
    { key: 'm1-p9', label: 'درس‌های پایهٔ نهم', aliases: ['درس های نهم', 'پایه نهم سامانه'] },
    { key: 'm2-riazi', label: 'رشتهٔ ریاضی', aliases: ['رشته ریاضی', 'ریاضی فیزیک'] },
    { key: 'm2-tajrobi', label: 'رشتهٔ علوم تجربی', aliases: ['رشته تجربی', 'علوم تجربی'] },
    { key: 'm2-ensani', label: 'رشتهٔ علوم انسانی', aliases: ['رشته انسانی', 'علوم انسانی'] },
    { key: 'footer-registration', label: 'راهنمای ثبت‌نام', aliases: ['ثبت نام', 'ثبت‌نام', 'نام نویسی', 'شرایط ثبت نام', 'مدارک ثبت نام'] },
    { key: 'footer-privacy', label: 'حریم خصوصی', aliases: ['حریم خصوصی', 'حفظ اطلاعات', 'اطلاعات شخصی'] },
    { key: 'footer-terms', label: 'شرایط استفاده', aliases: ['شرایط استفاده', 'قوانین سایت', 'قوانین و مقررات'] },
    { key: 'footer-content-rights', label: 'حقوق محتوای آموزشی', aliases: ['حقوق محتوا', 'حق نشر', 'حقوق آموزشی'] },
    { key: 'footer-trust', label: 'اعتبار و نظارت', aliases: ['اعتبار مدرسه', 'مجوز مدرسه', 'نظارت بر مدرسه'] },
    { key: 'honors', label: 'افتخارآفرینان اترک', aliases: ['افتخارآفرینان', 'افتخارات', 'موفقیت ها', 'رتبه ها'] },
    { key: 'distance-history', label: 'تاریخچهٔ آموزش از راه دور', aliases: ['تاریخچه آموزش از راه دور', 'تاریخچه مدرسه مجازی'] }
  ];

  function hasNavigationIntent(text) {
    var t = normalizeText(text);
    return /(کجا|پیدا کنم|پیداش کنم|پیدا کردن|ببر|برو به|برم به|باز کن|بازش کن|وارد بشم|وارد شوم|دسترسی|لینک|صفحه|بخش|مسیر|چطور برم|چجوری برم|چطوری برم|چگونه برم|چطور وارد|چجوری وارد|چطوری وارد|نشون بده|نشان بده|راهنمایی کن|چکار کنم|چیکار کنم|چگونه ثبت نام|چطوری ثبت نام|میخوام ثبت نام|میخوام برم|میخوام وارد|درخواست مشاوره)/.test(t);
  }

  function scoreRoute(query, route) {
    var q = normalizeText(query);
    var score = 0;
    route.aliases.forEach(function (alias) {
      var a = normalizeText(alias);
      if (q.indexOf(a) !== -1) score += a.length > 8 ? 8 : 5;
      var parts = tokenize(a);
      parts.forEach(function (part) { if (q.indexOf(part) !== -1) score += part.length > 4 ? 1.8 : 0.7; });
    });
    return score;
  }

  function isStudentAuthenticated() {
    try { return typeof global.isStudentLoggedIn === 'function' && global.isStudentLoggedIn() === true; }
    catch (error) { return false; }
  }

  function isProtectedPage(page) {
    if (!page) return false;
    if (page.requiresLogin === true) return true;
    var key = String(page.key || '');
    return key === 'lms-portal' || key === 'lms-theory' || key === 'lms-theory-m1' ||
      key === 'lms-theory-m2' || key === 'lms-kardanesh' || key === 'lesson-videos' ||
      key === 'lesson-video-chapter' || key === 'content' || /^m1-p[789]/.test(key) || /^m2-/.test(key);
  }

  function getIndexedPages() {
    var pages = Array.isArray(global.AtrakPublicPages) ? global.AtrakPublicPages.slice() : [];
    // Capture the active rendered page as well: news, announcements and admin-edited
    // public content can be dynamic and may not exist in the static page templates.
    try {
      var main = global.document && global.document.getElementById('mainAppContent');
      var key = typeof global.getAtrakCurrentViewKey === 'function' ? String(global.getAtrakCurrentViewKey() || 'home') : 'home';
      if (main) {
        var liveText = extractText(main.innerHTML || main.textContent || '').slice(0, 18000);
        if (liveText.length > 40) {
          var known = ROUTES.find(function (route) { return route.key === key; });
          var existing = pages.findIndex(function (page) { return page.key === key; });
          var liveEntry = { key: key, label: known ? known.label : key, title: known ? known.label : key, text: liveText, faqs: [], requiresLogin: isProtectedPage({ key: key }) };
          if (existing >= 0) pages[existing] = liveEntry;
          else pages.push(liveEntry);
        }
      }
    } catch (error) {}
    return pages;
  }

  function findPage(query) {
    var candidates = ROUTES.map(function (route) {
      return { key: route.key, label: route.label, score: scoreRoute(query, route), requiresLogin: isProtectedPage({ key: route.key }) };
    }).filter(function (item) { return item.score >= 4; });

    var pages = getIndexedPages();
    var queryTokens = expandTerms(tokenize(query));
    pages.forEach(function (page) {
      if (!page || !page.key) return;
      var titleTokens = expandTerms(tokenize((page.label || '') + ' ' + (page.title || '')));
      var canReadBody = !isProtectedPage(page) || isStudentAuthenticated();
      var bodyTokens = canReadBody ? expandTerms(tokenize(page.text || '')).slice(0, 2500) : [];
      var score = 0;
      queryTokens.forEach(function (token) {
        if (titleTokens.indexOf(token) !== -1) score += 3.5;
        if (bodyTokens.indexOf(token) !== -1) score += 0.7;
      });
      var route = ROUTES.find(function (r) { return r.key === page.key; });
      if (route) score += scoreRoute(query, route) * 0.6;
      if (score >= 3.5) candidates.push({ key: page.key, label: page.label || page.title || page.key, score: score, requiresLogin: isProtectedPage(page) });
    });
    candidates.sort(function (a, b) { return b.score - a.score; });
    var unique = [];
    candidates.forEach(function (candidate) {
      if (!unique.some(function (item) { return item.key === candidate.key; })) unique.push(candidate);
    });
    return unique.length ? unique[0] : null;
  }

  function navigationAnswer(text) {
    var match = findPage(text);
    if (match && match.requiresLogin) return 'بخش «' + match.label + '» را پیدا کردم. برای بازشدن محتوای این قسمت، ابتدا با حساب دانش‌آموزی وارد سایت شو؛ سپس دکمهٔ زیر را بزن.';
    if (match) return 'بخش مرتبط با درخواستت را پیدا کردم: «' + match.label + '». دکمهٔ زیر را بزن تا مستقیم وارد همان صفحه شوی.';
    return 'بخش موردنظرت را در صفحات اترک پیدا نکردم. نام دقیق‌تر، پایه، رشته یا کاری را که می‌خواهی انجام بدهی بنویس تا مسیر درست را پیدا کنم.';
  }

  // Curated offline knowledge: short, dependable explanations for common school questions.
  var KNOWLEDGE = [
    { id: 'ozone', phrases: ['لایه اوزون', 'گاز اوزون', 'پرتو فرابنفش', 'اشعه فرابنفش', 'فرابنفش خورشید', 'پرتوهای مضر خورشید'], answer: 'پاسخ: لایهٔ اوزون در بخش استراتوسفر جو قرار دارد و بخش زیادی از پرتوهای فرابنفش زیان‌آور خورشید را جذب می‌کند.', detail: 'اوزون مولکولی با سه اتم اکسیژن (O₃) است. بیشترین مقدار اوزون جو در لایهٔ استراتوسفر متمرکز است و از جانداران در برابر بخش زیادی از پرتوهای فرابنفش خورشید محافظت می‌کند.' },
    { id: 'sulfuric', phrases: ['سولفوریک اسید', 'اسید سولفوریک', 'جوهر گوگرد'], answer: 'اسید سولفوریک فرمول شیمیایی H₂SO₄ دارد و از سه عنصر هیدروژن، گوگرد و اکسیژن تشکیل شده است.', detail: 'در فرمول H₂SO₄ دو اتم هیدروژن، یک اتم گوگرد و چهار اتم اکسیژن وجود دارد.' },
    { id: 'water', phrases: ['مولکول آب', 'فرمول آب', 'آب از چه عناصری', 'آب از چه ساخته', 'فرمول شیمیایی آب'], answer: 'فرمول شیمیایی آب H₂O است؛ هر مولکول آب از دو اتم هیدروژن و یک اتم اکسیژن تشکیل می‌شود.', detail: 'عدد کوچک ۲ در کنار H نشان می‌دهد که در هر مولکول آب دو اتم هیدروژن وجود دارد.' },
    { id: 'oxygen', phrases: ['گاز اکسیژن', 'اکسیژن چیست', 'فرمول اکسیژن', 'تنفس جانداران'], answer: 'اکسیژن یکی از گازهای موجود در هواست و بیشتر جانداران برای تنفس سلولی به آن نیاز دارند. نماد شیمیایی آن O و فرمول گاز اکسیژن در هوا O₂ است.', detail: 'هر مولکول گاز اکسیژن معمولی از دو اتم اکسیژن تشکیل شده است.' },
    { id: 'carbon-dioxide', phrases: ['دی اکسید کربن', 'کربن دی اکسید', 'گاز گلخانه ای', 'فرمول کربن دی اکسید'], answer: 'دی‌اکسید کربن فرمول CO₂ دارد؛ یعنی از یک اتم کربن و دو اتم اکسیژن تشکیل شده است. این گاز در فتوسنتز گیاهان مصرف می‌شود و در اثر سوختن مواد کربن‌دار نیز تولید می‌شود.', detail: 'دی‌اکسید کربن یکی از گازهای گلخانه‌ای جو زمین است.' },
    { id: 'photosynthesis', phrases: ['فتوسنتز', 'نورساخت', 'غذاسازی گیاهان', 'گیاهان چگونه غذا', 'کلروفیل'], answer: 'فتوسنتز یا نورساخت فرایندی است که گیاهان سبز با کمک نور خورشید، آب و دی‌اکسید کربن را به مواد قندی تبدیل می‌کنند و اکسیژن آزاد می‌شود.', detail: 'کلروفیل یا سبزینه رنگ‌دانه‌ای است که انرژی نور را جذب می‌کند. فتوسنتز عمدتاً در کلروپلاست سلول‌های گیاهی انجام می‌شود.' },
    { id: 'mitochondria', phrases: ['میتوکندری', 'تولید atp', 'انرژی سلول', 'نیروگاه سلول'], answer: 'میتوکندری اندامکی در سلول‌های یوکاریوتی است که بخش بزرگی از ATP موردنیاز سلول را از راه تنفس سلولی تولید می‌کند؛ به همین دلیل گاهی آن را نیروگاه سلول می‌نامند.', detail: 'ATP مولکولی است که انرژی قابل استفاده برای بسیاری از فعالیت‌های سلول را فراهم می‌کند.' },
    { id: 'cell', phrases: ['یاخته چیست', 'سلول چیست', 'کوچکترین واحد زنده', 'واحد ساختار و عملکرد جانداران'], answer: 'سلول یاخته، کوچک‌ترین واحد زنده و واحد بنیادی ساختار و عملکرد جانداران است. بدن بسیاری از جانداران از تعداد زیادی سلول تشکیل شده است.', detail: 'بیشتر سلول‌ها غشای سلولی، سیتوپلاسم و مادهٔ ژنتیکی دارند؛ سلول‌های یوکاریوتی هستهٔ مشخص نیز دارند.' },
    { id: 'nucleus', phrases: ['هسته سلول', 'هسته یاخته', 'وظیفه هسته'], answer: 'هسته در سلول‌های یوکاریوتی محل نگهداری بیشتر DNA است و در کنترل بسیاری از فعالیت‌های سلول نقش دارد.', detail: 'اطلاعات وراثتی موجود در DNA دستور ساخت بسیاری از پروتئین‌ها و تنظیم فعالیت سلول را فراهم می‌کند.' },
    { id: 'atom', phrases: ['اتم چیست', 'ساختار اتم', 'ذرات سازنده اتم'], answer: 'اتم واحد بسیار کوچکی از ماده است که ویژگی‌های شیمیایی یک عنصر را حفظ می‌کند. اتم از هسته‌ای شامل پروتون و نوترون و الکترون‌هایی پیرامون هسته تشکیل شده است.', detail: 'پروتون بار مثبت، الکترون بار منفی و نوترون بار الکتریکی ندارد.' },
    { id: 'molecule', phrases: ['مولکول چیست', 'مولکول از چه تشکیل'], answer: 'مولکول از پیوند شیمیایی دو یا چند اتم تشکیل می‌شود. اتم‌ها می‌توانند از یک عنصر یا از چند عنصر متفاوت باشند؛ مثل O₂ و H₂O.', detail: 'O₂ مولکولی از دو اتم یکسان اکسیژن است؛ H₂O مولکولی از دو عنصر هیدروژن و اکسیژن است.' },
    { id: 'element', phrases: ['عنصر شیمیایی چیست', 'عنصر چیست', 'اتم های یکسان'], answer: 'عنصر شیمیایی ماده‌ای خالص است که اتم‌های آن تعداد پروتون یکسانی در هسته دارند؛ مانند آهن، اکسیژن و طلا.', detail: 'تعداد پروتون‌ها عدد اتمی عنصر را تعیین می‌کند.' },
    { id: 'mixture', phrases: ['مخلوط چیست', 'مخلوط همگن', 'مخلوط ناهمگن'], answer: 'مخلوط از کنار هم قرار گرفتن دو یا چند ماده بدون تشکیل مادهٔ جدید به وجود می‌آید. در مخلوط همگن، اجزا یکنواخت‌اند؛ در مخلوط ناهمگن، ترکیب در همه‌جا یکسان نیست.', detail: 'آب‌نمک نمونه‌ای از مخلوط همگن و آب و روغن نمونه‌ای از مخلوط ناهمگن است.' },
    { id: 'acid', phrases: ['اسید چیست', 'خاصیت اسیدی', 'ph کمتر از هفت'], answer: 'در تعریف سادهٔ مدرسه‌ای، محلول‌های اسیدی معمولاً pH کمتر از ۷ دارند و در آب یون هیدروژن (به‌صورت H₃O⁺) ایجاد می‌کنند.', detail: 'عدد pH معیار سنجش اسیدی یا بازی بودن محلول آبی است؛ pH برابر ۷ در دمای معمول، خنثی و pH بالاتر از ۷ بازی است.' },
    { id: 'base', phrases: ['باز چیست', 'خاصیت بازی', 'ph بیشتر از هفت'], answer: 'در تعریف سادهٔ مدرسه‌ای، محلول‌های بازی معمولاً pH بیشتر از ۷ دارند. بازها می‌توانند یون هیدروکسید تولید کنند یا یون هیدروژن را بپذیرند.', detail: 'در دمای معمول، pH حدود ۷ خنثی است؛ pH کمتر از ۷ اسیدی و بیشتر از ۷ بازی است.' },
    { id: 'speed', phrases: ['سرعت متوسط', 'تندی متوسط', 'مسافت تقسیم بر زمان', 'مسافت طی شده نسبت به زمان', 'نسبت مسافت به زمان'], answer: 'سرعت متوسط در حرکت روی مسیر، از تقسیم مسافت کل بر زمان کل به دست می‌آید: \n\nسرعت متوسط = مسافت کل ÷ زمان کل', detail: 'اگر دونده‌ای ۱۰۰ متر را در ۲۰ ثانیه طی کند، سرعت متوسط او ۱۰۰ ÷ ۲۰ = ۵ متر بر ثانیه است. در فیزیک، «سرعت برداری متوسط» با جابه‌جایی تقسیم بر زمان تعریف می‌شود.' },
    { id: 'velocity', phrases: ['تندی و سرعت', 'سرعت برداری', 'تفاوت تندی و سرعت'], answer: 'تندی کمیتی نرده‌ای است و فقط مقدار حرکت را بیان می‌کند؛ سرعت برداری علاوه بر مقدار، جهت حرکت را هم مشخص می‌کند.', detail: 'تندی متوسط = مسافت کل ÷ زمان کل؛ سرعت برداری متوسط = جابه‌جایی ÷ زمان کل.' },
    { id: 'distance', phrases: ['مسافت چیست', 'جابه جایی چیست', 'تفاوت مسافت و جابه جایی'], answer: 'مسافت، طول کل مسیری است که جسم طی می‌کند و کمیتی نرده‌ای است. جابه‌جایی تغییر مکان مستقیم از نقطهٔ شروع تا پایان همراه با جهت است و کمیتی برداری است.', detail: 'اگر کسی یک دور کامل دور زمین ورزش بدود و به نقطهٔ شروع برگردد، مسافت او صفر نیست اما جابه‌جایی‌اش صفر است.' },
    { id: 'force', phrases: ['نیرو چیست', 'قانون دوم نیوتون', 'شتاب و نیرو'], answer: 'نیرو کنشی است که می‌تواند حرکت یا شکل جسم را تغییر دهد. طبق قانون دوم نیوتون، برآیند نیرو برابر جرم ضربدر شتاب است: F = ma.', detail: 'واحد نیرو نیوتون (N) است. اگر جرم بر حسب کیلوگرم و شتاب بر حسب متر بر مجذور ثانیه باشد، نیرو بر حسب نیوتون به دست می‌آید.' },
    { id: 'gravity', phrases: ['گرانش چیست', 'جاذبه زمین', 'نیروی گرانشی'], answer: 'گرانش نیروی جاذبه میان جرم‌هاست. گرانش زمین اجسام را به سوی خود می‌کشد و باعث می‌شود اجسام نزدیک سطح زمین وزن داشته باشند.', detail: 'وزن نیروی گرانشی وارد بر جسم است و نزدیک سطح زمین تقریباً از رابطهٔ وزن = جرم × شتاب گرانش به دست می‌آید.' },
    { id: 'density', phrases: ['چگالی چیست', 'جرم حجمی', 'فرمول چگالی'], answer: 'چگالی یا جرم حجمی برابر جرم تقسیم بر حجم است: چگالی = جرم ÷ حجم. واحد رایج آن kg/m³ یا g/cm³ است.', detail: 'برای مثال اگر جرم جسمی ۲۰ گرم و حجم آن ۱۰ سانتی‌متر مکعب باشد، چگالی آن ۲ گرم بر سانتی‌متر مکعب است.' },
    { id: 'pythagoras', phrases: ['قضیه فیثاغورس', 'فیثاغورس چیست', 'وتر مثلث قائم الزاویه'], answer: 'در مثلث قائم‌الزاویه، مربع طول وتر برابر مجموع مربع طول دو ضلع دیگر است: c² = a² + b².', detail: 'مثلاً اگر دو ضلع قائم ۳ و ۴ باشند، وتر برابر √(۹ + ۱۶) = ۵ می‌شود.' },
    { id: 'mean', phrases: ['میانگین حسابی', 'میانگین چیست', 'معدل چند عدد'], answer: 'برای محاسبهٔ میانگین حسابی، همهٔ عددها را با هم جمع می‌کنیم و حاصل را بر تعداد عددها تقسیم می‌کنیم.', detail: 'مثلاً میانگین ۱۲، ۱۵ و ۱۸ برابر (۱۲ + ۱۵ + ۱۸) ÷ ۳ = ۱۵ است.' },
    { id: 'prime', phrases: ['عدد اول چیست', 'اعداد اول', 'عدد مرکب'], answer: 'عدد اول، عدد طبیعی بزرگ‌تر از ۱ است که دقیقاً دو شمارندهٔ مثبت دارد: ۱ و خودش. مثلاً ۲، ۳، ۵ و ۷ عدد اول‌اند.', detail: 'عدد ۱ نه اول است و نه مرکب. عدد ۲ تنها عدد اول زوج است.' },
    { id: 'fraction', phrases: ['کسر چیست', 'صورت و مخرج', 'جمع کسرها'], answer: 'کسر راهی برای نشان دادن بخشی از یک کل یا نسبت دو مقدار است. عدد بالای خط «صورت» و عدد پایین خط «مخرج» نام دارد؛ مخرج نباید صفر باشد.', detail: 'برای جمع دو کسر با مخرج‌های برابر، صورت‌ها را جمع می‌کنیم و مخرج را ثابت نگه می‌داریم. برای مخرج‌های متفاوت ابتدا مخرج مشترک می‌گیریم.' },
    { id: 'percentage', phrases: ['درصد چیست', 'محاسبه درصد', 'درصد یک عدد'], answer: 'درصد یعنی «از هر صد». برای به‌دست‌آوردن x درصدِ یک عدد، عدد را در x ضرب و بر ۱۰۰ تقسیم می‌کنیم.', detail: 'مثلاً ۲۰ درصدِ ۱۵۰ برابر ۱۵۰ × ۲۰ ÷ ۱۰۰ = ۳۰ است.' },
    { id: 'water-boil', phrases: ['آب در چند درجه می جوشد', 'نقطه جوش آب', 'دمای جوش آب'], answer: 'آب خالص در فشار معمول هوا (حدود یک اتمسفر) در دمای ۱۰۰ درجهٔ سلسیوس می‌جوشد. با تغییر فشار، دمای جوش نیز تغییر می‌کند.', detail: 'در ارتفاعات بالا فشار هوا کمتر است و آب در دمای پایین‌تری می‌جوشد.' },
    { id: 'sky-blue', phrases: ['چرا آسمان آبی است', 'علت آبی بودن آسمان', 'پراکندگی نور'], answer: 'آسمان در روز معمولاً آبی دیده می‌شود چون مولکول‌های هوا نور آبی خورشید را بیشتر از نورهای با طول موج بلندتر پراکنده می‌کنند. به این پدیده پراکندگی رایلی می‌گویند.', detail: 'هنگام طلوع و غروب، نور خورشید مسیر طولانی‌تری در جو طی می‌کند و بخش بیشتری از نور آبی پراکنده می‌شود؛ به همین دلیل رنگ‌های سرخ و نارنجی بیشتر به چشم می‌آیند.' },
    { id: 'moon', phrases: ['زمین چند قمر دارد', 'قمر طبیعی زمین', 'ماه قمر زمین'], answer: 'زمین یک قمر طبیعی شناخته‌شده دارد: ماه.', detail: 'ماه با بازتاب نور خورشید دیده می‌شود و خودش منبع نور مرئی نیست.' },
    { id: 'planets', phrases: ['سیاره های منظومه شمسی', 'چند سیاره در منظومه شمسی', 'منظومه شمسی چند سیاره دارد', 'ترتیب سیاره ها'], answer: 'منظومهٔ شمسی هشت سیاره دارد: عطارد، زهره، زمین، مریخ، مشتری، زحل، اورانوس و نپتون.', detail: 'پلوتو در دستهٔ سیاره‌های کوتوله قرار می‌گیرد و در شمار هشت سیارهٔ اصلی نیست.' },
    { id: 'continents', phrases: ['چند قاره داریم', 'نام قاره ها', 'قاره های جهان'], answer: 'در تقسیم‌بندی رایج آموزشی، هفت قاره نام برده می‌شود: آسیا، آفریقا، اروپا، آمریکای شمالی، آمریکای جنوبی، اقیانوسیه و جنوبگان.', detail: 'در برخی نظام‌های جغرافیایی، تعداد قاره‌ها به شکل دیگری دسته‌بندی می‌شود.' },
    { id: 'iran-capital', phrases: ['پایتخت ایران', 'مرکز ایران کجاست'], answer: 'پایتخت ایران تهران است.' },
    { id: 'persian-metaphor', phrases: ['استعاره چیست', 'تشبیه چیست', 'آرایه ادبی تشبیه'], answer: 'تشبیه مانندکردن یک چیز به چیز دیگر به دلیل داشتن ویژگی مشترک است؛ مثلاً «صورتش مثل ماه است». استعاره نوعی تشبیه فشرده است که یکی از دو طرف تشبیه در آن حذف می‌شود.', detail: 'در تشبیه معمولاً ادات تشبیه مانند «مثل» یا «چون» دیده می‌شود؛ در استعاره معمولاً این ادات وجود ندارد.' },
    { id: 'grammar-subject', phrases: ['نهاد چیست', 'گزاره چیست', 'نهاد و گزاره'], answer: 'در دستور زبان فارسی، نهاد بخشی از جمله است که دربارهٔ آن خبری می‌دهیم؛ گزاره خبری است که دربارهٔ نهاد بیان می‌شود. در جملهٔ «علی کتاب خواند»، «علی» نهاد و «کتاب خواند» گزاره است.' },
    { id: 'verb', phrases: ['فعل چیست', 'زمان فعل', 'فعل در فارسی'], answer: 'فعل کلمه‌ای است که انجام کار، روی‌دادن حالت یا رخ‌دادن رویداد را همراه با زمان یا وجه نشان می‌دهد؛ مانند «رفت»، «می‌خواند» و «خواهد آمد».' },
    { id: 'english-hello', phrases: ['hello یعنی چه', 'معنی hello', 'سلام به انگلیسی'], answer: 'Hello در انگلیسی یعنی «سلام» و برای شروع گفت‌وگو یا احوال‌پرسی به کار می‌رود.' },
    { id: 'english-thanks', phrases: ['thank you یعنی چه', 'معنی thank you', 'تشکر به انگلیسی'], answer: 'Thank you یعنی «متشکرم» یا «ممنونم».' },
    { id: 'english-school', phrases: ['school یعنی چه', 'معنی school', 'مدرسه به انگلیسی'], answer: 'School یعنی «مدرسه».' },
    { id: 'ai-definition', phrases: ['هوش مصنوعی چیست', 'ai چیست', 'هوش مصنوعی یعنی چه'], answer: 'هوش مصنوعی شاخه‌ای از علوم رایانه است که سیستم‌ها را قادر می‌کند کارهایی مانند تشخیص الگو، فهم زبان، پیش‌بینی و تولید محتوا را انجام دهند. همهٔ سیستم‌های هوش مصنوعی یکسان نیستند؛ بعضی قانون‌محورند و بعضی از مدل‌های یادگیری ماشین و شبکه‌های عصبی استفاده می‌کنند.', detail: 'دستیار فوری اترک از دانش‌نامهٔ آفلاین و جست‌وجوی متن سایت استفاده می‌کند؛ برای گفت‌وگوی آزادتر، موتور آنلاین اترک از مدل ابری بهره می‌برد.' },
    { id: 'atrak-contact', phrases: ['شماره تماس مدرسه اترک', 'شماره تلفن اترک', 'شماره مدرسه اترک', 'آدرس مدرسه اترک', 'نشانی مدرسه اترک', 'مدرسه اترک کجاست'], answer: 'طبق صفحهٔ تماس با ما در سایت اترک:\n\nشمارهٔ اول: ۰۹۹۰۵۱۱۷۰۱۷\nشمارهٔ دوم: ۰۹۳۹۷۰۶۹۰۸۹\nنشانی درج‌شده: بجنورد، صد متر بالاتر از میدان شهید به سمت هفده شهریور، سمت راست خیابان، طبقهٔ دوم.' },
    { id: 'atrak-registration', phrases: ['ثبت نام در مدرسه اترک', 'چگونه در اترک ثبت نام کنم', 'شرایط ثبت نام اترک', 'مدارک ثبت نام مدرسه'], answer: 'برای آگاهی از شرایط ثبت‌نام، مقاطع تحصیلی و مدارک موردنیاز، با مدرسه اترک تماس بگیر یا از بخش مشاوره درخواست راهنمایی ثبت کن. شرایط پذیرش ممکن است با توجه به پایه، رشته و وضعیت تحصیلی متفاوت باشد؛ ارسال پیام یا فرم به‌تنهایی به معنی ثبت‌نام قطعی نیست.' },
    { id: 'lms-definition', phrases: ['سامانه lms چیست', 'lms یعنی چه', 'سامانه مدیریت یادگیری', 'سامانه محتوای دانش آموزی'], answer: 'LMS کوتاه‌شدهٔ Learning Management System و به معنی «سامانهٔ مدیریت یادگیری» است. مدرسه‌ها از چنین سامانه‌ای برای ارائهٔ محتوای درسی، مدیریت دوره‌ها، پیگیری فعالیت‌ها و دسترسی دانش‌آموزان به منابع آموزشی استفاده می‌کنند.' },
    { id: 'atrak-description', phrases: ['مدرسه اترک چیست', 'مدرسه آموزش از راه دور اترک', 'اترک چه مدرسه ای است'], answer: 'اترک در وب‌سایت خود به‌عنوان مدرسهٔ آموزش از راه دور و مهارت‌آموزی معرفی شده است. سایت آن بخش‌هایی برای معرفی مدرسه، آموزش مجازی، نظارت آموزشی، مشاوره و پشتیبانی، منابع آموزشی، مقاطع تحصیلی و اخبار دارد.' },
    { id: 'internet', phrases: ['اینترنت چیست', 'شبکه جهانی اینترنت', 'وب چیست'], answer: 'اینترنت شبکه‌ای جهانی از شبکه‌های به‌هم‌پیوسته است که دستگاه‌ها با استفاده از مجموعه‌ای از قراردادهای ارتباطی مانند TCP/IP از طریق آن داده ردوبدل می‌کنند. وب (WWW) یکی از خدماتی است که روی اینترنت کار می‌کند.' },
    { id: 'climate-weather', phrases: ['تفاوت آب و هوا و اقلیم', 'اقلیم چیست', 'آب و هوا چیست'], answer: 'آب‌وهوا وضعیت کوتاه‌مدت جو در یک زمان و مکان مشخص است؛ اقلیم الگوی معمول شرایط آب‌وهوایی یک منطقه در دوره‌های طولانی را توصیف می‌کند.' }
  ];

  function matchKnowledge(text) {
    var q = normalizeText(text);
    var best = null;
    var bestScore = 0;
    KNOWLEDGE.forEach(function (entry) {
      var score = 0;
      entry.phrases.forEach(function (phrase) {
        var p = normalizeText(phrase);
        if (q.indexOf(p) !== -1) score += p.length >= 13 ? 9 : p.length >= 8 ? 6 : 3.5;
      });
      if (score > bestScore) { bestScore = score; best = entry; }
    });
    return bestScore >= 3.5 ? best : null;
  }

  function extractText(html) {
    if (!html) return '';
    if (typeof document !== 'undefined') {
      var holder = document.createElement('div');
      holder.innerHTML = String(html);
      holder.querySelectorAll('script,style,noscript,svg,button').forEach(function (node) { node.remove(); });
      return (holder.innerText || holder.textContent || '').replace(/\s+/g, ' ').trim();
    }
    return String(html).replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function splitSentences(text) {
    return String(text || '').replace(/\r/g, '\n')
      .split(/(?<=[.!؟?؛])\s+|\n+/)
      .map(function (s) { return s.replace(/^\s*[-•\d۰-۹.)]+\s*/, '').trim(); })
      .filter(function (s) { return s.length >= 18; });
  }

  function searchSiteContent(query) {
    var pages = getIndexedPages().filter(function (page) { return !isProtectedPage(page) || isStudentAuthenticated(); });
    var queryTokens = expandTerms(tokenize(query));
    if (!pages.length || !queryTokens.length) return null;
    var scored = pages.map(function (page) {
      var body = String(page.text || '');
      var titleTokens = expandTerms(tokenize(page.label || page.title || ''));
      var bodyTokens = expandTerms(tokenize(body));
      var score = 0;
      queryTokens.forEach(function (token) {
        if (titleTokens.indexOf(token) !== -1) score += 3.2;
        if (bodyTokens.indexOf(token) !== -1) score += 1.15;
      });
      var bestSentence = '';
      var sentenceScore = 0;
      splitSentences(body).forEach(function (sentence) {
        var st = expandTerms(tokenize(sentence));
        var s = 0;
        queryTokens.forEach(function (token) { if (st.indexOf(token) !== -1) s += 1; });
        if (s > sentenceScore) { sentenceScore = s; bestSentence = sentence; }
      });
      var bestFaq = null;
      var faqScore = 0;
      (Array.isArray(page.faqs) ? page.faqs : []).forEach(function (faq) {
        var questionTokens = expandTerms(tokenize(faq.question || ''));
        var answerTokens = expandTerms(tokenize(faq.answer || ''));
        var current = 0;
        queryTokens.forEach(function (token) {
          if (questionTokens.indexOf(token) !== -1) current += 3.5;
          if (answerTokens.indexOf(token) !== -1) current += 0.7;
        });
        if (current > faqScore) { faqScore = current; bestFaq = faq; }
      });
      return { page: page, score: score, bestSentence: bestSentence, sentenceScore: sentenceScore, bestFaq: bestFaq, faqScore: faqScore };
    }).sort(function (a, b) { return (b.faqScore * 1.2 + b.score + b.sentenceScore * 1.3) - (a.faqScore * 1.2 + a.score + a.sentenceScore * 1.3); });
    if (!scored.length) return null;
    if (scored[0].bestFaq && scored[0].faqScore >= 3.2) return scored[0];
    if (scored[0].score < 3.2 || scored[0].sentenceScore < 1) return null;
    return scored[0];
  }


  function buildExpandedSiteDetail(query, siteResult) {
    if (!siteResult || !siteResult.page) return '';
    var page = siteResult.page;
    var sentences = splitSentences(page.text || '');
    var tokens = expandTerms(tokenize(query));
    var scored = sentences.map(function (sentence, index) {
      var parts = expandTerms(tokenize(sentence));
      var score = 0;
      tokens.forEach(function (token) { if (parts.indexOf(token) !== -1) score += 1; });
      return { sentence: sentence, score: score, index: index };
    }).filter(function (item) { return item.score > 0 && item.sentence.length > 24; });
    scored.sort(function (a, b) { return b.score - a.score || a.index - b.index; });
    var picked = scored.slice(0, 4).sort(function (a, b) { return a.index - b.index; }).map(function (item) { return item.sentence; });
    if (!picked.length && siteResult.bestSentence) picked.push(siteResult.bestSentence);
    if (!picked.length) return 'برای جزئیات بیشتر، صفحهٔ «' + (page.label || page.key) + '» را باز کن.';
    return 'توضیح تکمیلی از محتوای صفحهٔ «' + (page.label || page.key) + '»:\n\n' + picked.join('\n\n');
  }


  function summarize(text) {
    var sentences = splitSentences(text);
    if (sentences.length < 2) return 'برای خلاصه‌سازی، متن درس یا مطلب را در پیام بفرست. آن را به نکته‌های کوتاه و منظم تبدیل می‌کنم.';
    var max = Math.min(5, Math.max(2, Math.ceil(sentences.length * 0.32)));
    var selected = sentences.length <= max ? sentences : [sentences[0]].concat(sentences.slice(1).sort(function (a, b) { return b.length - a.length; }).slice(0, max - 1));
    return 'چکیدهٔ متن ارسالی:\n\n' + selected.map(function (s, i) { return (i + 1) + '. ' + s; }).join('\n\n') + '\n\nاین خلاصه بر اساس جمله‌های موجود در متن ساخته شده است؛ برای برداشت دقیق، آن را با متن اصلی تطبیق بده.';
  }

  function quiz(text) {
    var sentences = splitSentences(text);
    if (!sentences.length) return 'موضوع درس یا متن آن را بفرست تا از همان محتوا سؤال تمرینی بسازم. اگر فقط نام مبحث را بنویسی، از دانش‌نامهٔ داخلی چند سؤال پایه طراحی می‌کنم.';
    return 'آزمون کوتاه از متن ارسالی:\n\n' + sentences.slice(0, 4).map(function (s, i) {
      return 'سؤال ' + (i + 1) + ': ' + (i % 2 === 0 ? 'مفهوم اصلی این جمله چیست؟ ' : 'این جمله چه نکته‌ای را بیان می‌کند؟ ') + '«' + s + '»';
    }).join('\n\n') + '\n\nپاسخ‌هایت را بفرست تا بر اساس همین متن بررسی کنم.';
  }

  function planner(text) {
    return 'برای تنظیم یک برنامهٔ قابل اجرا، این الگو را شروع کن:\n\n۱. درس دشوارتر را در زمانی بگذار که تمرکز بیشتری داری.\n۲. هر نوبت مطالعه را به یک مبحث کوچک و مشخص اختصاص بده.\n۳. پس از هر نوبت، چند تمرین یا پرسش از خودت حل کن.\n۴. بین نوبت‌ها استراحت کوتاه داشته باش.\n۵. پایان روز، مطالبی را که هنوز بلد نیستی علامت بزن و در برنامهٔ بعدی برگرد به آن‌ها.\n\n' + (text ? 'برای شخصی‌سازی برنامه، نام درس‌ها و زمان‌های آزاد را در همین گفت‌وگو بنویس.' : 'نام درس‌ها و زمان‌های آزاد روزانه‌ات را بنویس تا برنامه را دقیق‌تر تنظیم کنم.');
  }

  function isGreeting(text) {
    return /^(سلام|درود|hi|hello|وقت بخیر|صبح بخیر|عصر بخیر|شب بخیر|خسته نباشی)[!؟.\s]*$/.test(normalizeText(text));
  }

  function isThanks(text) { return /(ممنون|مرسی|سپاس|متشکرم|دمت گرم)/.test(normalizeText(text)); }
  function isExpand(text) { return /(بیشتر توضیح|توضیح بیشتری|بیشتر بگو|یه کم بیشتر|کمی بیشتر|با جزئیات|جزئیات بیشتر|مثال بزن|مثال بیشتر|ساده تر بگو|واضح تر|متوجه نشدم|باز کن توضیح|ادامه بده|ادامه اش|شرح بده|بیشتر بازش کن)/.test(normalizeText(text)); }

  function recoverPreviousTopic(messages) {
    if (!Array.isArray(messages)) return null;
    var previousAssistant = -1;
    for (var i = messages.length - 1; i >= 0; i--) {
      if (messages[i] && messages[i].role === 'assistant' && messages[i].content) { previousAssistant = i; break; }
    }
    if (previousAssistant < 0) return null;
    var previousUser = '';
    for (var j = previousAssistant - 1; j >= 0; j--) {
      if (messages[j] && messages[j].role === 'user') { previousUser = String(messages[j].content || ''); break; }
    }
    if (!previousUser) return { answer: String(messages[previousAssistant].content), detail: String(messages[previousAssistant].content) + '\n\nبرای توضیح بیشتر، همان پاسخ را به زبان ساده‌تر باز می‌کنم: نکتهٔ اصلی را به چند بخش کوچک تقسیم کن و هر بخش را جداگانه بررسی کن.' };
    var math = calculate(previousUser);
    if (math && !math.error) return { answer: String(messages[previousAssistant].content), detail: explainArithmetic(previousUser, math.value) };
    var known = matchKnowledge(previousUser);
    if (known) return { answer: known.answer, detail: known.detail || known.answer };
    var site = searchSiteContent(previousUser);
    if (site && site.bestSentence) return { answer: String(messages[previousAssistant].content), detail: String(messages[previousAssistant].content) + '\n\nتوضیح بیشتر: این جمله از صفحهٔ «' + (site.page.label || site.page.key) + '» گرفته شده است. در همان صفحه می‌توانی جزئیات و توضیحات تکمیلی را ببینی.' };
    return { answer: String(messages[previousAssistant].content), detail: String(messages[previousAssistant].content) + '\n\nاگر بخواهی دقیق‌تر بازش کنم، می‌توانم آن را به زبان ساده‌تر، مرحله‌به‌مرحله یا همراه با مثال توضیح بدهم.' };
  }

  async function respond(options) {
    options = options || {};
    var text = String(options.text || '').trim();
    var mode = String(options.mode || 'tutor');
    if (!text) return 'پیامت را بنویس تا پاسخ بدهم.';
    var normalized = normalizeText(text);

    var wordProblem = solveWordProblem(text);
    if (wordProblem) {
      lastTopic = { answer: wordProblem, detail: wordProblem + '\n\nروش حل را از رابطه یا داده‌های مسئله شروع می‌کنیم، واحدها را یکسان می‌کنیم و سپس عددها را جای‌گذاری می‌کنیم.' };
      return wordProblem;
    }
    var arithmetic = calculate(text);
    if (arithmetic) {
      if (arithmetic.error) return arithmetic.error;
      var arithmeticAnswer = 'نتیجه: ' + arithmetic.text + '\n\nمحاسبه انجام شد.';
      lastTopic = { answer: arithmeticAnswer, detail: explainArithmetic(text, arithmetic.value), question: text };
      return arithmeticAnswer;
    }

    if (isGreeting(text)) return 'سلام! خوش آمدی. من دستیار اترک هستم؛ می‌توانم به پرسش‌های رایج پاسخ بدهم، محاسبات را انجام بدهم، صفحه‌ها و امکانات سایت را پیدا کنم، شماره‌های تماس و نشانی درج‌شده در سایت را بدهم و از متن تو خلاصه یا آزمون بسازم. پرسشت را مستقیم بنویس.';
    if (isThanks(text)) return 'خواهش می‌کنم! هر سؤال دیگری داری بپرس؛ سعی می‌کنم روشن و مرحله‌به‌مرحله پاسخ بدهم.';
    if (/(اسم تو چیه|تو کی هستی|چی کار میکنی|چه کار میکنی|قابلیت هات|چه قابلیت هایی)/.test(normalized)) {
      return 'من دستیار هوشمند آموزش از راه دور اترک هستم. دانش‌نامهٔ فارسی، محاسبات، توضیح تکمیلی، جست‌وجوی صفحات و محتوای عمومی سایت، راهنمای سامانه، شماره‌های تماس، نشانی مدرسه، خلاصه‌سازی و ساخت پرسش تمرینی دارم. برای بخش‌های مخصوص دانش‌آموزان، ورود به حساب لازم است.';
    }

    if (isExpand(text)) {
      var topic = lastTopic || recoverPreviousTopic(options.messages);
      if (topic && topic.detail) return topic.detail;
      return 'حتماً؛ فقط بگو کدام موضوع یا کدام پاسخ را می‌خواهی بیشتر توضیح بدهم. می‌توانم با مثال ساده یا مرحله‌به‌مرحله توضیح بدهم.';
    }

    if (isPhoneRequest(text) || (/(آدرس|نشانی|موقعیت|لوکیشن)/.test(normalized) && /(مدرسه|اترک|ما|کجاست|بده)/.test(normalized))) {
      var contact = contactAnswer(text);
      lastTopic = { answer: contact, detail: contact + '\n\nاین اطلاعات از سربرگ و بخش تماس با ما در نسخهٔ فعلی سایت اترک خوانده شده است.' };
      return contact;
    }

    var action = inferAction(text, mode);
    if (action) {
      if (action.actions && action.actions.some(function (a) { return a.type === 'consultation'; })) {
        var consultationText = 'برای مشاوره، دو راه در سایت داری: از صفحهٔ «مشاوره و پشتیبانی» اطلاعات پشتیبانی آموزشی را ببین یا فرم «درخواست مشاوره» را باز کن. یکی از دکمه‌های زیر را انتخاب کن.';
        lastTopic = { answer: consultationText, detail: consultationText + '\n\nصفحهٔ «مشاوره و پشتیبانی» دربارهٔ همراهی مشاور تحصیلی، برنامه‌ریزی فردی و پشتیبانی آموزشی توضیح می‌دهد.' };
        return consultationText;
      }
      if (action.actions && action.actions.some(function (a) { return a.type === 'phone'; })) {
        var phoneText = contactAnswer(text);
        lastTopic = { answer: phoneText, detail: phoneText + '\n\nهر دو شماره در بخش تماس با ما و سربرگ سایت درج شده‌اند.' };
        return phoneText;
      }
      var actionPage = action.actions ? action.actions.find(function (a) { return a.type === 'page'; }) : action;
      var routeText = actionPage && actionPage.requiresLogin
        ? 'مسیر «' + actionPage.label + '» را پیدا کردم. برای ورود به این بخش از سامانه، ابتدا با حساب دانش‌آموزی وارد شو و سپس دکمه را بزن.'
        : 'بخش «' + (actionPage ? actionPage.label : 'موردنظر') + '» را در سایت پیدا کردم. دکمهٔ زیر تو را مستقیم به همان قسمت می‌برد.';
      lastTopic = { answer: routeText, detail: routeText + '\n\nمسیر بر اساس ساختار صفحات فعلی سایت اترک تشخیص داده شده است.' };
      return routeText;
    }

    if (mode === 'navigator') return navigationAnswer(text);
    if (mode === 'summary') { var summaryAnswer = summarize(text); lastTopic = { answer: summaryAnswer, detail: summaryAnswer + '\n\nبرای توضیح بیشتر، هر بخش از متن را جداگانه بفرست تا بازش کنم.' }; return summaryAnswer; }
    if (mode === 'quiz') { var quizAnswer = quiz(text); lastTopic = { answer: quizAnswer, detail: quizAnswer + '\n\nمی‌توانم دلیل درست یا نادرست بودن هر پاسخ را هم جداگانه توضیح بدهم.' }; return quizAnswer; }
    if (mode === 'planner') { var plannerAnswer = planner(text); lastTopic = { answer: plannerAnswer, detail: plannerAnswer + '\n\nبرای دقیق‌ترشدن برنامه، می‌توانیم هر درس و زمان آن را جداگانه تنظیم کنیم.' }; return plannerAnswer; }

    var knowledge = matchKnowledge(text);
    if (knowledge) {
      lastTopic = knowledge;
      if (knowledge.id === 'sulfuric' && /(کدام|چه) عنصر/.test(normalized) && /(نیست|نمی شود|نمیشود|وجود ندارد|مشاهده نمی)/.test(normalized)) {
        return 'فرمول اسید سولفوریک H₂SO₄ است و فقط عناصر هیدروژن (H)، گوگرد (S) و اکسیژن (O) را دارد. بنابراین از بین گزینه‌ها، هر عنصری غیر از این سه مورد در فرمول آن مشاهده نمی‌شود.';
      }
      return knowledge.answer;
    }

    var siteResult = searchSiteContent(text);
    if (siteResult) {
      var page = siteResult.page;
      if (siteResult.bestFaq && siteResult.faqScore >= 3.2) {
        var faqAnswer = siteResult.bestFaq.answer;
        lastTopic = { answer: faqAnswer, detail: faqAnswer + '\n\n' + buildExpandedSiteDetail(text, siteResult) };
        return faqAnswer + '\n\nاین پاسخ از بخش سؤالات متداول سایت اترک استخراج شد.';
      }
      var sentence = siteResult.bestSentence;
      if (sentence) {
        lastTopic = { answer: sentence, detail: buildExpandedSiteDetail(text, siteResult) };
        return 'طبق محتوای سایت اترک، در بخش «' + (page.label || page.key) + '» آمده است:\n\n' + sentence + '\n\nبرای دیدن توضیحات کامل، صفحهٔ مرتبط را باز کن.';
      }
    }

    var pageMatch = findPage(text);
    if (pageMatch && /(اترک|مدرسه|ثبت نام|ثبت‌نام|منابع|اخبار|اطلاعیه|پشتیبانی|مشاور|مدرک|ورود|سامانه|پایه|رشته)/.test(normalized)) {
      var fallbackPageText = pageMatch.requiresLogin
        ? 'بخش «' + pageMatch.label + '» در سامانه وجود دارد؛ ابتدا باید با حساب دانش‌آموزی وارد شوی.'
        : 'بخش مرتبط «' + pageMatch.label + '» را پیدا کردم. برای بازکردن آن از دکمهٔ زیر استفاده کن.';
      lastTopic = { answer: fallbackPageText, detail: fallbackPageText };
      return fallbackPageText;
    }

    if (/^(چرا|چگونه|چطور|چیست|چی هست|یعنی چه)/.test(normalized) || /\b(چیست|چیه|چطور|چگونه|چرا)\b/.test(normalized)) {
      return 'این پرسش در دانش‌نامهٔ آفلاین من به‌طور مستقیم پیدا نشد و نمی‌خواهم پاسخ ساختگی بدهم. نام درس، مبحث یا یک جمله از متن کتاب را بفرست؛ همچنین می‌توانی حالت «مدل آنلاین» را برای پرسش‌های آزادتر انتخاب کنی.';
    }

    return 'هنوز پاسخ مطمئنی برای این پرسش در دانش‌نامه یا محتوای قابل‌دسترسی سایت پیدا نکردم. می‌توانی موضوع را کمی دقیق‌تر بنویسی، یا حالت «معلم خصوصی» و «راهنمای سایت» را انتخاب کنی تا با مسیر مناسب راهنمایی‌ات کنم.';
  }


  global.AtrakQuickAI = {
    respond: respond,
    calculate: calculate,
    solveWordProblem: solveWordProblem,
    findPage: findPage,
    hasNavigationIntent: hasNavigationIntent,
    searchSiteContent: searchSiteContent,
    inferAction: inferAction,
    contactAnswer: contactAnswer,
    version: VERSION,
    knowledgeCount: KNOWLEDGE.length
  };
})(window);
