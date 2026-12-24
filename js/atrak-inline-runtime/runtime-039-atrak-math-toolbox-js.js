/* ATRAK Math Toolbox v1 — calculator hub, exact fractions, Persian number words, offline unit converter. */
(function(){
  'use strict';
  if(window.__atrakMathToolboxInstalled) return;
  window.__atrakMathToolboxInstalled=true;

  var ICONS={lab:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 9 5-9 5-9-5 9-5Z"/><path d="m3 7 9 5 9-5M3 7v10l9 5 9-5V7M12 12v10"/><path d="M7 5.2 16 10"/></svg>',
    calculator:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2.5" width="14" height="19" rx="2.2"/><path d="M8 6.5h8M8 11h2m4 0h2M8 15h2m4 0h2M8 18.5h2m4 0h2"/></svg>',
    fraction:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 18.5 19 5.5"/><path d="M7 6.5h3v4H7zM14 13.5h3v4h-3z"/><path d="M3 21h18" opacity=".4"/></svg>',
    words:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5h16M4 10h10M4 14.5h16M4 19h8"/><path d="M17 8v4m-2-2h4"/></svg>',
    convert:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h15l-3-3m3 3-3 3M20 17H5l3 3m-3-3 3-3"/></svg>',
    percent:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="7" r="3"/><circle cx="17" cy="17" r="3"/><path d="m19 5-14 14"/></svg>',
    exam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h2m4 0h2M8 16h2m4 0h2"/></svg>',
    simple:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2.5" width="16" height="19" rx="2.5"/><path d="M7 6.5h10M7.5 11h2m4 0h2m-8 4h2m4 0h2m-8 3h7"/></svg>' ,
    close:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m6 6 12 12M18 6 6 18"/></svg>',
    back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5m7 7-7-7 7-7"/></svg>',
    arrow:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>'
  };
  var root,overlay,panel,previousOverflow='',activeView='home',numberMode='toWords',selectedOp='add',unitPickerKind='',simpleLastAnswer=0;
  var $=function(sel){return root.querySelector(sel);};
  function normalizeDigits(value){
    return String(value==null?'':value).replace(/[۰-۹]/g,function(c){return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c));})
      .replace(/[٠-٩]/g,function(c){return String('٠١٢٣٤٥٦٧٨٩'.indexOf(c));})
      .replace(/[٬،,]/g,'').replace(/[٫]/g,'.').replace(/[−–]/g,'-').replace(/\u066B/g,'.').trim();
  }
  function faDigits(value){return String(value).replace(/[0-9]/g,function(c){return '۰۱۲۳۴۵۶۷۸۹'[Number(c)];});}
  function setText(el,text){if(el)el.textContent=String(text);}
  function setResult(el,text,error,note){
    if(!el)return;var value=el.querySelector('.amh-result-value'),n=el.querySelector('.amh-result-note');
    el.hidden=false;el.classList.toggle('amh-error',!!error);if(value)value.textContent=text;if(n)n.textContent=note||'';
  }
  function themeSync(){
    if(!root)return;
    var d=document.documentElement,b=document.body;
    var v=(d.getAttribute('data-theme')||(b&&b.getAttribute('data-theme'))||(b&&b.classList.contains('dark-mode')?'dark':'light')||'light').toLowerCase();
    root.setAttribute('data-theme',v==='dark'?'dark':'light');root.style.colorScheme=v==='dark'?'dark':'light';
  }
  function openHub(viewName){
    if(!overlay)return;activeView=viewName||'home';showView(activeView);overlay.classList.add('is-open');overlay.setAttribute('aria-hidden','false');
    previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';themeSync();
    var closeBtn=$('#amhClose');if(closeBtn)setTimeout(function(){closeBtn.focus();},20);
  }
  function closeHub(){
    if(!overlay||!overlay.classList.contains('is-open'))return;overlay.classList.remove('is-open');overlay.setAttribute('aria-hidden','true');document.body.classList.remove('atrak-virtual-lab-open');document.body.style.overflow=previousOverflow;
    var launcher=document.getElementById('atrakEngineeringCalculatorLauncher');if(launcher)launcher.focus();
  }
  function showView(name){
    activeView=name;root.querySelectorAll('.amh-view').forEach(function(v){v.classList.toggle('is-active',v.getAttribute('data-view')===name);});
    var titles={home:'ابزارهای محاسباتی اترک',calculatorModes:'انتخاب حالت ماشین‌حساب',simpleCalculator:'ماشین‌حساب ساده',fraction:'محاسبه با کسرها',numbers:'عدد به حروف و برعکس',units:'تبدیل واحد اترک',percentage:'محاسبه‌گر درصد',exam:'درصدگیری آزمون'};
    setText($('#amhHeaderTitle'),titles[name]||titles.home);
    var back=$('#amhBack');if(back)back.hidden=name==='home';
    var intro=$('#amhHeaderSubtitle');if(intro)intro.textContent=name==='home'?'ابزارهای کاربردی و دقیق، هماهنگ با فضای اترک':name==='calculatorModes'?'حالت ساده برای محاسبات روزمره یا حالت مهندسی برای محاسبات پیشرفته':'محاسبات محلی اترک؛ بدون ارسال اطلاعات';
    var scroll=$('#amhScroll');if(scroll)scroll.scrollTop=0;
  }
  function openEngineering(){
    closeHub();
    if(window.AtrakEngineeringCalculator&&typeof window.AtrakEngineeringCalculator.open==='function')window.AtrakEngineeringCalculator.open();
  }
  function markup(){
    root=document.createElement('div');root.id='atrakMathHubRoot';
    root.innerHTML='<div id="atrakMathHubOverlay" aria-hidden="true"><section id="atrakMathHubPanel" role="dialog" aria-modal="true" aria-labelledby="amhHeaderTitle">'+
      '<header class="amh-head"><div class="amh-brand-mark">'+ICONS.calculator+'</div><div class="amh-head-copy"><strong id="amhHeaderTitle">ابزارهای محاسباتی اترک</strong><small id="amhHeaderSubtitle">ابزارهای کاربردی و دقیق، هماهنگ با فضای اترک</small></div><div class="amh-head-actions"><button class="amh-icon-btn" id="amhBack" type="button" aria-label="بازگشت" hidden>'+ICONS.back+'</button><button class="amh-icon-btn" id="amhClose" type="button" aria-label="بستن ابزارها">'+ICONS.close+'</button></div></header>'+
      '<div class="amh-scroll" id="amhScroll">'+
        '<section class="amh-view is-active" data-view="home"><p class="amh-intro">ابزار موردنظرت را انتخاب کن. محاسبات این بخش روی دستگاه انجام می‌شوند.</p><button class="amh-featured" type="button" data-tool="calculatorModes"><span class="amh-featured-icon">'+ICONS.calculator+'</span><span class="amh-featured-copy"><strong>ماشین‌حساب اترک</strong><span>انتخاب بین حالت ساده و مهندسی پیشرفته؛ متناسب با نوع محاسبه</span></span><span class="amh-featured-arrow">‹</span></button><div class="amh-section-label">ابزارهای تکمیلی</div><div class="amh-tool-grid">'+
          '<button class="amh-tool-card" type="button" data-tool="fraction"><span class="amh-tool-icon">'+ICONS.fraction+'</span><span class="amh-tool-copy"><strong>محاسبه با کسرها</strong><small>جمع، تفریق، ضرب و تقسیم دقیق</small></span></button>'+
          '<button class="amh-tool-card" type="button" data-tool="numbers"><span class="amh-tool-icon">'+ICONS.words+'</span><span class="amh-tool-copy"><strong>عدد به حروف و برعکس</strong><small>تبدیل عدد و عبارت فارسی</small></span></button>'+
          '<button class="amh-tool-card" type="button" data-tool="units"><span class="amh-tool-icon">'+ICONS.convert+'</span><span class="amh-tool-copy"><strong>تبدیل واحد اترک</strong><small>۲۱ گروه کمیت و واحدهای کاربردی</small></span></button>'+
        '</div><p class="amh-footnote">همهٔ محاسبات داخل دستگاه انجام می‌شوند. کسرها با اعداد صحیح دقیق محاسبه می‌شوند و برای تبدیل واحد به اینترنت نیاز نیست.</p></section>'+
        '<section class="amh-view" data-view="calculatorModes"><div class="amh-view-title"><h3>انتخاب نوع ماشین‌حساب</h3></div><div class="amh-mode-grid">'+
          '<button class="amh-mode-card" type="button" data-calculator-mode="simple"><span class="amh-mode-card-icon">'+ICONS.simple+'</span><span><strong>ماشین‌حساب ساده</strong><small>چهار عمل اصلی، درصد، پرانتز و محاسبات روزمره با صفحه‌کلید خلوت</small></span></button>'+
          '<button class="amh-mode-card is-featured" type="button" data-calculator-mode="engineering"><span class="amh-mode-card-icon">'+ICONS.calculator+'</span><span><strong>ماشین‌حساب مهندسی</strong><small>توابع علمی، مثلثاتی، لگاریتمی، توان، حافظه و تاریخچه</small></span></button>'+
          '<button class="amh-mode-card" type="button" data-calculator-mode="percentage"><span class="amh-mode-card-icon">'+ICONS.percent+'</span><span><strong>محاسبه‌گر درصد</strong><small>درصد از عدد، افزایش، کاهش، تغییر و مقدار اولیه</small></span></button>'+
          '<button class="amh-mode-card" type="button" data-calculator-mode="exam"><span class="amh-mode-card-icon">'+ICONS.exam+'</span><span><strong>درصدگیری آزمون</strong><small>سه ورودی صحیح، نزده و غلط با نمرهٔ منفی</small></span></button>'+
        '</div><p class="amh-footnote">هر زمان می‌توانی از دکمهٔ بازگشت به این انتخاب برگردی. ابزار درصد و درصد آزمون نیز در همین مجموعه قرار دارند.</p></section>'+
        '<section class="amh-view" data-view="simpleCalculator"><div class="amh-panel-card"><div class="amh-simple-display"><input id="amhSimpleExpression" class="amh-simple-expression" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="مثلاً ۱۲۵ × ۴" aria-label="عبارت ماشین‌حساب ساده"><div class="amh-result-label">نتیجه</div><div class="amh-simple-answer" id="amhSimpleAnswer" aria-live="polite">۰</div></div><div class="amh-simple-keys">'+
          '<button class="amh-simple-key is-clear" data-simple-action="clear" type="button">AC</button><button class="amh-simple-key is-op" data-simple-action="delete" type="button">⌫</button><button class="amh-simple-key is-op" data-simple-insert="(" type="button">(</button><button class="amh-simple-key is-op" data-simple-insert=")" type="button">)</button>'+
          '<button class="amh-simple-key" data-simple-insert="7" type="button">۷</button><button class="amh-simple-key" data-simple-insert="8" type="button">۸</button><button class="amh-simple-key" data-simple-insert="9" type="button">۹</button><button class="amh-simple-key is-op" data-simple-insert="/" type="button">÷</button>'+
          '<button class="amh-simple-key" data-simple-insert="4" type="button">۴</button><button class="amh-simple-key" data-simple-insert="5" type="button">۵</button><button class="amh-simple-key" data-simple-insert="6" type="button">۶</button><button class="amh-simple-key is-op" data-simple-insert="*" type="button">×</button>'+
          '<button class="amh-simple-key" data-simple-insert="1" type="button">۱</button><button class="amh-simple-key" data-simple-insert="2" type="button">۲</button><button class="amh-simple-key" data-simple-insert="3" type="button">۳</button><button class="amh-simple-key is-op" data-simple-insert="-" type="button">−</button>'+
          '<button class="amh-simple-key" data-simple-insert="0" type="button">۰</button><button class="amh-simple-key" data-simple-insert="." type="button">٫</button><button class="amh-simple-key is-op" data-simple-insert="%" type="button">٪</button><button class="amh-simple-key is-op" data-simple-insert="+" type="button">+</button>'+
          '<button class="amh-simple-key is-equal" data-simple-action="equals" type="button">=</button>'+
        '</div><p class="amh-footnote">برای محاسبه از دکمهٔ مساوی یا کلید Enter استفاده کن. ترتیب عملیات و پرانتزها رعایت می‌شود.</p></div></section>'+
        '<section class="amh-view" data-view="percentage"><div class="amh-panel-card"><div class="amh-field amh-percent-mode"><label class="amh-field-label" for="amhPercentMode">نوع محاسبهٔ درصد</label><select class="amh-select" id="amhPercentMode"><option value="of">درصد از عدد</option><option value="what">تبدیل عدد به درصد</option><option value="increase">افزایش درصدی</option><option value="decrease">کاهش درصدی</option><option value="change">درصد تغییر بین دو عدد</option><option value="original">یافتن مقدار اولیه</option></select></div><div class="amh-field-grid"><div class="amh-field"><label class="amh-field-label" id="amhPercentLabel1" for="amhPercentValue1">درصد</label><input class="amh-input" id="amhPercentValue1" type="text" inputmode="decimal" autocomplete="off" placeholder="مثلاً ۲۵"></div><div class="amh-field"><label class="amh-field-label" id="amhPercentLabel2" for="amhPercentValue2">عدد</label><input class="amh-input" id="amhPercentValue2" type="text" inputmode="decimal" autocomplete="off" placeholder="مثلاً ۸۰"></div></div><div class="amh-field" id="amhPercentDirectionWrap" hidden style="margin-top:12px"><label class="amh-field-label" for="amhPercentDirection">نوع درصد اعمال‌شده</label><select class="amh-select" id="amhPercentDirection"><option value="increase">افزایش</option><option value="decrease">کاهش</option></select></div><div class="amh-actions"><button class="amh-primary-btn" id="amhPercentCalculate" type="button">محاسبهٔ درصد</button><button class="amh-secondary-btn" id="amhPercentClear" type="button">پاک‌کردن</button></div><div class="amh-result" id="amhPercentResult" hidden><span class="amh-result-label">نتیجهٔ محاسبه</span><strong class="amh-result-value" id="amhPercentResultValue"></strong><span class="amh-result-note" id="amhPercentResultNote"></span></div><div class="amh-percent-hint" id="amhPercentHint">فرمول: (درصد × عدد) ÷ ۱۰۰</div></div></section>'+
        '<section class="amh-view" data-view="exam"><div class="amh-panel-card"><div class="amh-view-title"><h3>درصدگیری آزمون چهارگزینه‌ای</h3></div><div class="amh-exam-grid"><div class="amh-exam-field"><label for="amhExamCorrect">سؤالات صحیح</label><input id="amhExamCorrect" type="text" inputmode="numeric" placeholder="۰" autocomplete="off"></div><div class="amh-exam-field"><label for="amhExamBlank">سؤالات نزده</label><input id="amhExamBlank" type="text" inputmode="numeric" placeholder="۰" autocomplete="off"></div><div class="amh-exam-field"><label for="amhExamWrong">سؤالات غلط</label><input id="amhExamWrong" type="text" inputmode="numeric" placeholder="۰" autocomplete="off"></div></div><div class="amh-actions"><button class="amh-primary-btn" id="amhExamCalculate" type="button">محاسبهٔ درصد آزمون</button><button class="amh-secondary-btn" id="amhExamClear" type="button">پاک‌کردن</button></div><div class="amh-exam-result" id="amhExamResult" hidden><small>درصد نهایی آزمون</small><strong id="amhExamPercent">—</strong><span id="amhExamSummary"></span></div><div class="amh-percent-hint">فرمول آزمون چهارگزینه‌ای با نمرهٔ منفی یک‌سوم: (صحیح − غلط ÷ ۳) ÷ مجموع سؤال‌ها × ۱۰۰. سؤال نزده نمرهٔ مثبت یا منفی ندارد، اما در مجموع سؤال‌ها حساب می‌شود.</div></div></section>'+
        '<section class="amh-view" data-view="fraction"><div class="amh-view-title"><h3>عملیات روی دو کسر</h3></div><div class="amh-panel-card"><div class="amh-fraction-layout">'+
          '<div class="amh-fraction-box"><strong>کسر اول</strong><div class="amh-fraction-line"><input id="amhN1" type="text" inputmode="numeric" autocomplete="off" placeholder="صورت" aria-label="صورت کسر اول"><i></i><input id="amhD1" type="text" inputmode="numeric" autocomplete="off" placeholder="مخرج" aria-label="مخرج کسر اول"></div></div>'+
          '<div class="amh-fraction-op" role="group" aria-label="عملیات کسرها"><button type="button" class="amh-op-btn is-selected" data-op="add" aria-label="جمع">+</button><button type="button" class="amh-op-btn" data-op="subtract" aria-label="تفریق">−</button><button type="button" class="amh-op-btn" data-op="multiply" aria-label="ضرب">×</button><button type="button" class="amh-op-btn" data-op="divide" aria-label="تقسیم">÷</button></div>'+
          '<div class="amh-fraction-box"><strong>کسر دوم</strong><div class="amh-fraction-line"><input id="amhN2" type="text" inputmode="numeric" autocomplete="off" placeholder="صورت" aria-label="صورت کسر دوم"><i></i><input id="amhD2" type="text" inputmode="numeric" autocomplete="off" placeholder="مخرج" aria-label="مخرج کسر دوم"></div></div></div>'+
          '<div class="amh-actions"><button class="amh-primary-btn" id="amhFractionCalculate" type="button">محاسبهٔ دقیق</button><button class="amh-secondary-btn" id="amhFractionClear" type="button">پاک‌کردن</button></div>'+
          '<div class="amh-result" id="amhFractionResult" hidden><span class="amh-result-label">نتیجهٔ ساده‌شده</span><strong class="amh-result-value" id="amhFractionMain"></strong><span class="amh-result-note" id="amhFractionNote"></span><div class="amh-fraction-result-grid"><div class="amh-mini-result"><small>عدد مخلوط</small><strong id="amhFractionMixed">—</strong></div><div class="amh-mini-result"><small>اعشاری (تا ۱۲ رقم)</small><strong id="amhFractionDecimal">—</strong></div><div class="amh-mini-result"><small>کسر معادل</small><strong id="amhFractionExact">—</strong></div></div><div class="amh-actions"><button class="amh-secondary-btn" id="amhFractionCopy" type="button">کپی نتیجه</button></div></div>'+
          '<p class="amh-footnote">صورت و مخرج باید عدد صحیح باشند. مخرج صفر پذیرفته نیست؛ نتیجه با اعداد صحیح بزرگ محاسبه و ساده می‌شود.</p></div></section>'+
        '<section class="amh-view" data-view="numbers"><div class="amh-panel-card"><div class="amh-mode-switch" role="tablist" aria-label="نوع تبدیل"><button class="amh-mode-btn is-selected" type="button" data-number-mode="toWords" role="tab" aria-selected="true">عدد به حروف</button><button class="amh-mode-btn" type="button" data-number-mode="toDigits" role="tab" aria-selected="false">حروف به عدد</button></div><label class="amh-field-label" id="amhNumberInputLabel" for="amhNumberInput">عدد را وارد کن</label><textarea class="amh-textarea" id="amhNumberInput" spellcheck="false" placeholder="مثلاً ۱۲۳۴۵۶۷۸۹"></textarea><div class="amh-actions"><button class="amh-primary-btn" id="amhNumberConvert" type="button">تبدیل</button><button class="amh-secondary-btn" id="amhNumberClear" type="button">پاک‌کردن</button></div><div class="amh-result" id="amhNumberResult" hidden><span class="amh-result-label" id="amhNumberResultLabel">نتیجه به حروف</span><strong class="amh-result-value" id="amhNumberResultValue"></strong><div class="amh-actions"><button class="amh-secondary-btn" id="amhNumberCopy" type="button">کپی نتیجه</button></div></div><p class="amh-footnote" id="amhNumberNote">عدد صحیح و اعشاری، منفی و مثبت، با رقم فارسی، عربی یا انگلیسی پذیرفته می‌شود. برای اعداد صحیح تا ۶۹ رقم پشتیبانی شده است.</p></div></section>'+
        '<section class="amh-view" data-view="units"><div class="amh-panel-card"><div class="amh-unit-grid"><div class="amh-field"><label class="amh-field-label" for="amhUnitCategoryButton">کمیت</label><button class="amh-select-trigger" id="amhUnitCategoryButton" type="button" data-unit-picker="category" aria-haspopup="dialog"><span id="amhUnitCategoryText">انتخاب کمیت</span><span class="amh-picker-chevron">⌄</span></button><select class="amh-select amh-native-select" id="amhUnitCategory" hidden aria-hidden="true" tabindex="-1"></select></div><div class="amh-field"><label class="amh-field-label" for="amhUnitValue">مقدار</label><input class="amh-input" id="amhUnitValue" type="text" inputmode="decimal" placeholder="مثلاً ۷۵" autocomplete="off"></div></div><div class="amh-field-grid" style="margin-top:13px"><div class="amh-field"><label class="amh-field-label" for="amhUnitFromButton">تبدیل از</label><button class="amh-select-trigger" id="amhUnitFromButton" type="button" data-unit-picker="from" aria-haspopup="dialog"><span id="amhUnitFromText">انتخاب واحد مبدأ</span><span class="amh-picker-chevron">⌄</span></button><select class="amh-select amh-native-select" id="amhUnitFrom" hidden aria-hidden="true" tabindex="-1"></select></div><div class="amh-field"><label class="amh-field-label" for="amhUnitToButton">تبدیل به</label><button class="amh-select-trigger" id="amhUnitToButton" type="button" data-unit-picker="to" aria-haspopup="dialog"><span id="amhUnitToText">انتخاب واحد مقصد</span><span class="amh-picker-chevron">⌄</span></button><select class="amh-select amh-native-select" id="amhUnitTo" hidden aria-hidden="true" tabindex="-1"></select></div></div><div class="amh-swap"><button type="button" id="amhUnitSwap" aria-label="جابه‌جایی واحدها">⇄</button></div><div class="amh-actions"><button class="amh-primary-btn" id="amhUnitConvert" type="button">تبدیل واحد</button><button class="amh-secondary-btn" id="amhUnitClear" type="button">پاک‌کردن</button></div><div class="amh-unit-result" id="amhUnitResult" hidden><small id="amhUnitResultTop">نتیجهٔ تبدیل</small><strong id="amhUnitResultValue"></strong><span id="amhUnitResultBottom"></span></div><p class="amh-footnote">مبدل اختصاصی اترک با فهرست قابل جست‌وجوی واحدها کار می‌کند. تمام تبدیل‌ها به‌صورت محلی انجام می‌شوند و نیازی به اینترنت یا سرویس خارجی نیست.</p></div></section>'+
      '</div></section></div><div id="amhUnitPickerOverlay" aria-hidden="true"><section class="amh-unit-picker-panel" role="dialog" aria-modal="true" aria-labelledby="amhUnitPickerTitle"><div class="amh-unit-picker-head"><strong id="amhUnitPickerTitle">انتخاب واحد</strong><button type="button" id="amhUnitPickerClose" aria-label="بستن فهرست واحدها">×</button></div><div class="amh-unit-picker-search"><input id="amhUnitPickerSearch" type="search" autocomplete="off" placeholder="جست‌وجوی نام یا نماد واحد…" aria-label="جست‌وجوی واحد"></div><div class="amh-unit-picker-list" id="amhUnitPickerList" role="listbox"></div></section></div>';
    document.body.appendChild(root);overlay=$('#atrakMathHubOverlay');panel=$('#atrakMathHubPanel');
    root.addEventListener('click',function(e){
      var btn=e.target.closest('button');if(!btn)return;
      if(btn.id==='amhClose'){closeHub();return;}
      if(btn.id==='amhBack'){showView(['simpleCalculator','percentage','exam'].indexOf(activeView)!==-1?'calculatorModes':'home');return;}
      if(btn.id==='amhUnitPickerClose'){closeUnitPicker();return;}
      if(btn.hasAttribute('data-unit-picker')){openUnitPicker(btn.getAttribute('data-unit-picker'));return;}
      if(btn.hasAttribute('data-unit-option')){chooseUnitOption(btn.getAttribute('data-unit-option'));return;}
      if(btn.hasAttribute('data-calculator-mode')){var mode=btn.getAttribute('data-calculator-mode');if(mode==='engineering'){openEngineering();return;}if(mode==='percentage'||mode==='exam'){showView(mode);return;}showView('simpleCalculator');return;}
      if(btn.hasAttribute('data-simple-insert')){insertSimple(btn.getAttribute('data-simple-insert'));return;}
      if(btn.hasAttribute('data-simple-action')){var action=btn.getAttribute('data-simple-action');if(action==='clear')clearSimple();else if(action==='delete')deleteSimple();else if(action==='equals')calculateSimple();return;}
      if(btn.hasAttribute('data-tool')){var tool=btn.getAttribute('data-tool');if(tool==='calculatorModes'){showView('calculatorModes');return;}showView(tool);return;}
      if(btn.hasAttribute('data-op')){selectedOp=btn.getAttribute('data-op');root.querySelectorAll('[data-op]').forEach(function(b){b.classList.toggle('is-selected',b===btn);});return;}
      if(btn.hasAttribute('data-number-mode')){setNumberMode(btn.getAttribute('data-number-mode'));return;}
      switch(btn.id){
        case 'amhFractionCalculate':calculateFraction();break;
        case 'amhFractionClear':clearFraction();break;
        case 'amhFractionCopy':copyText($('#amhFractionMain').textContent+' | '+$('#amhFractionMixed').textContent);break;
        case 'amhNumberConvert':convertNumber();break;
        case 'amhNumberClear':$('#amhNumberInput').value='';$('#amhNumberResult').hidden=true;break;
        case 'amhNumberCopy':copyText($('#amhNumberResultValue').textContent);break;
        case 'amhUnitConvert':convertUnit();break;
        case 'amhUnitClear':$('#amhUnitValue').value='';$('#amhUnitResult').hidden=true;break;
        case 'amhUnitSwap':swapUnits();break;
        case 'amhPercentCalculate':calculatePercent();break;
        case 'amhPercentClear':clearPercent();break;
        case 'amhExamCalculate':calculateExam();break;
        case 'amhExamClear':clearExam();break;
      }
    });
    overlay.addEventListener('click',function(e){if(e.target===overlay)closeHub();});
    $('#amhUnitCategory').addEventListener('change',populateUnitOptions);
    $('#amhUnitValue').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();convertUnit();}});
    $('#amhUnitPickerSearch').addEventListener('input',renderUnitPickerOptions);
    $('#amhUnitPickerOverlay').addEventListener('click',function(e){if(e.target.id==='amhUnitPickerOverlay')closeUnitPicker();});
    $('#amhPercentMode').addEventListener('change',configurePercentMode);
    ['#amhPercentValue1','#amhPercentValue2'].forEach(function(id){$(id).addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();calculatePercent();}});});
    ['#amhExamCorrect','#amhExamBlank','#amhExamWrong'].forEach(function(id){$(id).addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();calculateExam();}});});
    $('#amhSimpleExpression').addEventListener('input',previewSimple);
    $('#amhSimpleExpression').addEventListener('keydown',function(e){if(e.key==='Enter'||e.key==='='){e.preventDefault();calculateSimple();}});
    $('#amhNumberInput').addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();convertNumber();}});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'){var picker=$('#amhUnitPickerOverlay');if(picker&&picker.classList.contains('is-open')){closeUnitPicker();return;}if(overlay&&overlay.classList.contains('is-open'))closeHub();}});
    themeSync();
    var mo=new MutationObserver(themeSync);mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});if(document.body)mo.observe(document.body,{attributes:true,attributeFilter:['data-theme','class']});
    buildUnitCategories();
  }


  /* Simple four-operation calculator shares the audited parser with the engineering mode. */
  function simpleCore(){var core=window.AtrakEngineeringCalculatorCore;if(!core||typeof core.evaluate!=='function')throw Error('موتور محاسباتی در دسترس نیست؛ صفحه را دوباره بارگذاری کن.');return core;}
  function formatToolNumber(value){if(!Number.isFinite(value))throw Error('نتیجهٔ محاسبه خارج از محدوده است.');if(Object.is(value,-0))value=0;return new Intl.NumberFormat('fa-IR',{maximumSignificantDigits:12,useGrouping:true}).format(value);}
  function previewSimple(){var input=$('#amhSimpleExpression'),out=$('#amhSimpleAnswer');if(!input||!out)return;var text=input.value.trim();if(!text){out.classList.remove('is-error');out.textContent='۰';return;}try{var v=simpleCore().evaluate(normalizeDigits(text).replace(/×/g,'*').replace(/÷/g,'/'),'DEG',simpleLastAnswer,0);out.classList.remove('is-error');out.textContent=formatToolNumber(v);}catch(e){/* Keep the last clear display while a user is typing an incomplete expression. */}}
  function calculateSimple(){var input=$('#amhSimpleExpression'),out=$('#amhSimpleAnswer');if(!input||!out)return;var text=input.value.trim();if(!text)return;try{var v=simpleCore().evaluate(normalizeDigits(text).replace(/×/g,'*').replace(/÷/g,'/'),'DEG',simpleLastAnswer,0);simpleLastAnswer=v;out.classList.remove('is-error');out.textContent=formatToolNumber(v);out.dataset.value=String(v);}catch(e){out.classList.add('is-error');out.textContent=(e&&e.message)||'عبارت قابل محاسبه نیست.';}}
  function insertSimple(value){var input=$('#amhSimpleExpression');if(!input)return;var a=input.selectionStart==null?input.value.length:input.selectionStart,b=input.selectionEnd==null?input.value.length:input.selectionEnd;input.value=input.value.slice(0,a)+value+input.value.slice(b);var pos=a+value.length;input.focus();input.setSelectionRange(pos,pos);previewSimple();}
  function deleteSimple(){var input=$('#amhSimpleExpression');if(!input)return;var a=input.selectionStart==null?input.value.length:input.selectionStart,b=input.selectionEnd==null?input.value.length:input.selectionEnd;if(a===b&&a>0)a--;input.value=input.value.slice(0,a)+input.value.slice(b);input.focus();input.setSelectionRange(a,a);previewSimple();}
  function clearSimple(){var input=$('#amhSimpleExpression'),out=$('#amhSimpleAnswer');if(input)input.value='';if(out){out.classList.remove('is-error');out.textContent='۰';delete out.dataset.value;}simpleLastAnswer=0;}

  /* Percentage calculator: six common percentage operations, computed locally. */
  function parseFiniteField(id,label){var raw=normalizeDigits($(id).value).replace(/\s/g,'');if(!raw)throw Error(label+' را وارد کن.');if(!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(raw))throw Error(label+' باید یک عدد معتبر باشد.');var n=Number(raw);if(!Number.isFinite(n))throw Error(label+' خارج از محدودهٔ عددی است.');return n;}
  function configurePercentMode(){var mode=$('#amhPercentMode').value,labels={of:['درصد','عدد'],what:['بخش / مقدار','کل / مقدار مبنا'],increase:['عدد اولیه','درصد افزایش'],decrease:['عدد اولیه','درصد کاهش'],change:['مقدار اولیه','مقدار نهایی'],original:['مقدار نهایی','درصد اعمال‌شده']},placeholders={of:['مثلاً ۲۵','مثلاً ۸۰'],what:['مثلاً ۲۰','مثلاً ۸۰'],increase:['مثلاً ۸۰','مثلاً ۱۵'],decrease:['مثلاً ۸۰','مثلاً ۱۵'],change:['مثلاً ۸۰','مثلاً ۹۲'],original:['مثلاً ۹۲','مثلاً ۱۵']};var pair=labels[mode]||labels.of,ph=placeholders[mode]||placeholders.of;setText($('#amhPercentLabel1'),pair[0]);setText($('#amhPercentLabel2'),pair[1]);$('#amhPercentValue1').placeholder=ph[0];$('#amhPercentValue2').placeholder=ph[1];$('#amhPercentDirectionWrap').hidden=mode!=='original';var hints={of:'فرمول: (درصد × عدد) ÷ ۱۰۰',what:'فرمول: (بخش ÷ کل) × ۱۰۰؛ مقدار کل نباید صفر باشد.',increase:'فرمول: عدد اولیه × (۱ + درصد ÷ ۱۰۰)',decrease:'فرمول: عدد اولیه × (۱ − درصد ÷ ۱۰۰)',change:'فرمول: ((مقدار نهایی − مقدار اولیه) ÷ مقدار اولیه) × ۱۰۰',original:'مقدار اولیه با معکوس‌کردن درصد افزایش یا کاهش به دست می‌آید.'};setText($('#amhPercentHint'),hints[mode]||hints.of);$('#amhPercentResult').hidden=true;}
  function calculatePercent(){var mode=$('#amhPercentMode').value,result,note,label='';try{var a=parseFiniteField('#amhPercentValue1',$('#amhPercentLabel1').textContent),b=parseFiniteField('#amhPercentValue2',$('#amhPercentLabel2').textContent);if(mode==='of'){result=a*b/100;note=formatToolNumber(a)+' درصد از '+formatToolNumber(b)+' محاسبه شد.';label='مقدار درصد';}else if(mode==='what'){if(b===0)throw Error('مقدار کل نمی‌تواند صفر باشد.');result=a/b*100;note=formatToolNumber(a)+' چند درصد از '+formatToolNumber(b)+' است.';label='درصد';}else if(mode==='increase'){if(b<0)throw Error('درصد افزایش باید نامنفی باشد؛ برای کاهش، حالت کاهش درصدی را انتخاب کن.');result=a*(1+b/100);note=formatToolNumber(a)+' با افزایش '+formatToolNumber(b)+' درصد';label='مقدار پس از افزایش';}else if(mode==='decrease'){if(b<0||b>100)throw Error('درصد کاهش باید بین صفر تا ۱۰۰ باشد.');result=a*(1-b/100);note=formatToolNumber(a)+' با کاهش '+formatToolNumber(b)+' درصد';label='مقدار پس از کاهش';}else if(mode==='change'){if(a===0)throw Error('برای محاسبهٔ درصد تغییر، مقدار اولیه نباید صفر باشد.');result=(b-a)/a*100;note=result>0?'افزایش نسبت به مقدار اولیه':result<0?'کاهش نسبت به مقدار اولیه':'بدون تغییر';label='درصد تغییر';}else if(mode==='original'){var direction=$('#amhPercentDirection').value;if(b<0||(direction==='decrease'&&b>100))throw Error('درصد باید نامنفی باشد و درصد کاهش از ۱۰۰ بیشتر نشود.');var ratio=direction==='increase'?1+b/100:1-b/100;if(ratio===0)throw Error('با کاهش ۱۰۰ درصد، مقدار اولیه از این مقدار نهایی قابل بازیابی نیست.');result=a/ratio;note='مقدار اولیه پیش از '+(direction==='increase'?'افزایش':'کاهش')+' '+formatToolNumber(b)+' درصد';label='مقدار اولیه';}else throw Error('نوع محاسبه را انتخاب کن.');if(!Number.isFinite(result))throw Error('نتیجه از محدودهٔ قابل محاسبه خارج است.');var el=$('#amhPercentResult');el.hidden=false;el.classList.remove('amh-error');setText($('#amhPercentResultValue'),formatToolNumber(result)+(mode==='what'||mode==='change'?'٪':''));setText($('#amhPercentResultNote'),label+' · '+note);}catch(err){var el=$('#amhPercentResult');el.hidden=false;el.classList.add('amh-error');setText($('#amhPercentResultValue'),err.message||'محاسبه انجام نشد.');setText($('#amhPercentResultNote'),'ورودی‌ها را بررسی کن و دوباره محاسبه کن.');}}
  function clearPercent(){['#amhPercentValue1','#amhPercentValue2'].forEach(function(id){$(id).value='';});$('#amhPercentResult').hidden=true;}

  /* Four-choice exam percentage: unanswered questions count in total; wrong answers lose one third. */
  function parseCount(id,label){var raw=normalizeDigits($(id).value).replace(/[\s,]/g,'');if(raw==='')return 0;if(!/^\d+$/.test(raw))throw Error(label+' باید عدد صحیحِ صفر یا بزرگ‌تر باشد.');var n=Number(raw);if(!Number.isSafeInteger(n))throw Error(label+' بیش از محدودهٔ مجاز است.');return n;}
  function calculateExam(){try{var correct=parseCount('#amhExamCorrect','تعداد پاسخ صحیح'),blank=parseCount('#amhExamBlank','تعداد سؤال نزده'),wrong=parseCount('#amhExamWrong','تعداد پاسخ غلط');var total=correct+blank+wrong;if(!Number.isSafeInteger(total)||total===0)throw Error('حداقل تعداد یکی از پاسخ‌ها را وارد کن.');var net=correct-wrong/3,pct=net/total*100;var el=$('#amhExamResult');el.hidden=false;el.classList.remove('amh-error');setText($('#amhExamPercent'),formatToolNumber(pct)+'٪');setText($('#amhExamSummary'),'از '+formatToolNumber(total)+' سؤال: '+formatToolNumber(correct)+' صحیح، '+formatToolNumber(blank)+' نزده و '+formatToolNumber(wrong)+' غلط · نمرهٔ خام پس از کسر نمرهٔ منفی: '+formatToolNumber(net));}catch(err){var el=$('#amhExamResult');el.hidden=false;el.classList.add('amh-error');setText($('#amhExamPercent'),err.message||'ورودی‌ها معتبر نیستند.');setText($('#amhExamSummary'),'تعدادها باید عدد صحیح و نامنفی باشند.');}}
  function clearExam(){['#amhExamCorrect','#amhExamBlank','#amhExamWrong'].forEach(function(id){$(id).value='';});$('#amhExamResult').hidden=true;}

  /* A branded searchable picker replaces browser-native unit dropdown panels. */
  function unitPickerData(){if(unitPickerKind==='category')return CATEGORY_ORDER.map(function(k){return {value:k,label:UNIT_DATA[k].label};});var cat=$('#amhUnitCategory').value,data=UNIT_DATA[cat];return data?data.units.map(function(u,i){return {value:String(i),label:u.label};}):[];}
  function updateUnitPickerLabels(){var c=$('#amhUnitCategory'),f=$('#amhUnitFrom'),t=$('#amhUnitTo');if(c&&c.selectedOptions.length)setText($('#amhUnitCategoryText'),c.selectedOptions[0].textContent);if(f&&f.selectedOptions.length)setText($('#amhUnitFromText'),f.selectedOptions[0].textContent);if(t&&t.selectedOptions.length)setText($('#amhUnitToText'),t.selectedOptions[0].textContent);}
  function openUnitPicker(kind){unitPickerKind=kind;var titles={category:'انتخاب کمیت فیزیکی',from:'انتخاب واحد مبدأ',to:'انتخاب واحد مقصد'};setText($('#amhUnitPickerTitle'),titles[kind]||'انتخاب واحد');$('#amhUnitPickerSearch').value='';renderUnitPickerOptions();var p=$('#amhUnitPickerOverlay');p.classList.add('is-open');p.setAttribute('aria-hidden','false');setTimeout(function(){$('#amhUnitPickerSearch').focus();},30);}
  function closeUnitPicker(){var p=$('#amhUnitPickerOverlay');if(!p)return;p.classList.remove('is-open');p.setAttribute('aria-hidden','true');unitPickerKind='';}
  function renderUnitPickerOptions(){var list=$('#amhUnitPickerList');if(!list)return;var query=normalizePersianWords($('#amhUnitPickerSearch').value||'').toLowerCase(),selected=unitPickerKind==='category'?$('#amhUnitCategory').value:unitPickerKind==='from'?$('#amhUnitFrom').value:$('#amhUnitTo').value;list.textContent='';var items=unitPickerData().filter(function(item){return !query||normalizePersianWords(item.label).toLowerCase().indexOf(query)!==-1;});if(!items.length){var empty=document.createElement('div');empty.className='amh-unit-empty';empty.textContent='موردی با این عبارت پیدا نشد.';list.appendChild(empty);return;}items.forEach(function(item){var b=document.createElement('button');b.type='button';b.className='amh-unit-option'+(item.value===selected?' is-selected':'');b.setAttribute('role','option');b.setAttribute('aria-selected',item.value===selected?'true':'false');b.setAttribute('data-unit-option',item.value);var label=document.createElement('span');label.textContent=item.label;b.appendChild(label);if(item.value===selected){var tick=document.createElement('small');tick.textContent='انتخاب‌شده ✓';b.appendChild(tick);}list.appendChild(b);});}
  function chooseUnitOption(value){if(unitPickerKind==='category'){$('#amhUnitCategory').value=value;populateUnitOptions();}else if(unitPickerKind==='from')$('#amhUnitFrom').value=value;else if(unitPickerKind==='to')$('#amhUnitTo').value=value;updateUnitPickerLabels();$('#amhUnitResult').hidden=true;var shouldConvert=!!$('#amhUnitValue').value;closeUnitPicker();if(shouldConvert)convertUnit();}

  /* Exact rational arithmetic — BigInt keeps numerator/denominator exact. */
  function gcdBig(a,b){a=a<0n?-a:a;b=b<0n?-b:b;while(b!==0n){var t=a%b;a=b;b=t;}return a||1n;}
  function readInteger(id,label){var s=normalizeDigits($(id).value).replace(/\s/g,'');if(!/^[+-]?\d+$/.test(s))throw Error(label+' را به‌صورت عدد صحیح وارد کن.');return BigInt(s);}
  function normalizeFraction(n,d){if(d===0n)throw Error('مخرج کسر نمی‌تواند صفر باشد.');if(d<0n){n=-n;d=-d;}var g=gcdBig(n,d);return {n:n/g,d:d/g};}
  function bigDecimal(n,d,places){places=places||12;var neg=(n<0n)!==(d<0n);if(n<0n)n=-n;if(d<0n)d=-d;var scale=10n**BigInt(places),q=(n*scale)/d,r=(n*scale)%d;if(r*2n>=d)q++;var whole=q/scale,frac=(q%scale).toString().padStart(places,'0').replace(/0+$/,'');return (neg&&q!==0n?'-':'')+whole.toString()+(frac?'.'+frac:'');}
  function mixedFraction(n,d){var neg=n<0n?-1n:1n,a=n<0n?-n:n,w=a/d,r=a%d;if(r===0n)return (neg<0n?'-':'')+w.toString();if(w===0n)return (neg<0n?'-':'')+r.toString()+'/'+d.toString();return (neg<0n?'-':'')+w.toString()+' و '+r.toString()+'/'+d.toString();}
  function calculateFraction(){
    try{
      var a=normalizeFraction(readInteger('#amhN1','صورت کسر اول'),readInteger('#amhD1','مخرج کسر اول'));
      var b=normalizeFraction(readInteger('#amhN2','صورت کسر دوم'),readInteger('#amhD2','مخرج کسر دوم'));
      var n,d;
      if(selectedOp==='add'){n=a.n*b.d+b.n*a.d;d=a.d*b.d;}
      else if(selectedOp==='subtract'){n=a.n*b.d-b.n*a.d;d=a.d*b.d;}
      else if(selectedOp==='multiply'){n=a.n*b.n;d=a.d*b.d;}
      else {if(b.n===0n)throw Error('تقسیم بر کسر صفر امکان‌پذیر نیست.');n=a.n*b.d;d=a.d*b.n;}
      var r=normalizeFraction(n,d),sign=r.n<0n?'-':'',abs=r.n<0n?-r.n:r.n;
      setText($('#amhFractionMain'),sign+abs.toString()+' / '+r.d.toString());
      setText($('#amhFractionMixed'),mixedFraction(r.n,r.d));
      setText($('#amhFractionDecimal'),bigDecimal(r.n,r.d,12));
      setText($('#amhFractionExact'),sign+abs.toString()+'/'+r.d.toString());
      setText($('#amhFractionNote'),'عملیات '+({add:'جمع',subtract:'تفریق',multiply:'ضرب',divide:'تقسیم'}[selectedOp])+' با ساده‌سازی کامل انجام شد.');
      $('#amhFractionResult').hidden=false;$('#amhFractionResult').classList.remove('amh-error');
    }catch(err){$('#amhFractionResult').hidden=false;$('#amhFractionResult').classList.add('amh-error');setText($('#amhFractionMain'),err.message);setText($('#amhFractionNote'),'مقادیر صورت و مخرج را بررسی کن.');$('#amhFractionMixed').textContent='—';$('#amhFractionDecimal').textContent='—';$('#amhFractionExact').textContent='—';}
  }
  function clearFraction(){['#amhN1','#amhD1','#amhN2','#amhD2'].forEach(function(id){$(id).value='';});$('#amhFractionResult').hidden=true;}

  /* Persian number <-> words. Integer arithmetic is exact up to 66 digits. */
  var SMALL=['صفر','یک','دو','سه','چهار','پنج','شش','هفت','هشت','نه','ده','یازده','دوازده','سیزده','چهارده','پانزده','شانزده','هفده','هجده','نوزده'];
  var TENS={20:'بیست',30:'سی',40:'چهل',50:'پنجاه',60:'شصت',70:'هفتاد',80:'هشتاد',90:'نود'};
  var HUNDREDS={100:'صد',200:'دویست',300:'سیصد',400:'چهارصد',500:'پانصد',600:'ششصد',700:'هفتصد',800:'هشتصد',900:'نهصد'};
  var SCALES=['','هزار','میلیون','میلیارد','تریلیون','کوادریلیون','کوینتیلیون','سکستیلیون','سپتیلیون','اکتیلیون','نانیلیون','دسیلیون','آندسیلیون','دودسیلیون','تریدسیلیون','کوادردسیلیون','کواندسیلیون','سکدسیلیون','سپتدسیلیون','اکتدسیلیون','نان‌دسیلیون','ویجینتیلیون','سنتیلیون'];
  function groupToWords(n){if(n===0)return '';var out=[],h=Math.floor(n/100)*100,r=n%100;if(h)out.push(HUNDREDS[h]);if(r){if(r<20)out.push(SMALL[r]);else{var t=Math.floor(r/10)*10,u=r%10;out.push(TENS[t]);if(u)out.push(SMALL[u]);}}return out.join(' و ');}
  function integerToPersianWords(value){
    var n=BigInt(value);if(n===0n)return 'صفر';var neg=n<0n;if(neg)n=-n;var groups=[],idx=0;
    while(n>0n){var part=Number(n%1000n);if(part){if(idx>=SCALES.length)throw Error('این عدد از محدودهٔ نام‌گذاری پشتیبانی‌شده (۶۹ رقم) بزرگ‌تر است.');var phrase=groupToWords(part);if(idx>0)phrase+=' '+SCALES[idx];groups.unshift(phrase);}n/=1000n;idx++;}
    return (neg?'منفی ':'')+groups.join(' و ');
  }
  function expandScientific(s){
    var m=s.match(/^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/);if(!m||(!m[2]&&!m[3]))throw Error('عدد واردشده معتبر نیست.');
    var sign=m[1],whole=m[2]||'0',frac=m[3]||'',exp=Number(m[4]||0);if(!Number.isInteger(exp)||Math.abs(exp)>200)throw Error('توان عددی بیش از محدودهٔ پشتیبانی است.');
    var digits=whole+frac,pos=whole.length+exp;
    if(pos<=0){frac='0'.repeat(-pos)+digits;whole='0';}
    else if(pos>=digits.length){whole=digits+'0'.repeat(pos-digits.length);frac='';}
    else{whole=digits.slice(0,pos);frac=digits.slice(pos);}
    whole=whole.replace(/^0+(?=\d)/,'')||'0';frac=frac.replace(/0+$/,'');return {sign:sign,whole:whole,frac:frac};
  }
  function numberToWords(input){
    var s=normalizeDigits(input).replace(/[\s\u200c]/g,'').replace(/٫/g,'.');if(!s)throw Error('یک عدد وارد کن.');
    var parts=expandScientific(s);if(parts.whole.length>69)throw Error('برای تبدیل دقیق، بخش صحیح عدد حداکثر ۶۹ رقم باشد.');
    var words=integerToPersianWords(BigInt(parts.whole));if(parts.sign==='-'&&(BigInt(parts.whole)!==0n||/[1-9]/.test(parts.frac)))words='منفی '+words;
    if(parts.frac){if(parts.frac.length>100)throw Error('تعداد رقم‌های اعشار بیش از حد مجاز است.');words+=' ممیز '+parts.frac.split('').map(function(d){return SMALL[Number(d)];}).join(' ');}
    return words;
  }
  var WORD_VALUES={};SMALL.forEach(function(w,i){WORD_VALUES[w]=i;});
  Object.keys(TENS).forEach(function(k){WORD_VALUES[TENS[k]]=Number(k);});
  Object.keys(HUNDREDS).forEach(function(k){WORD_VALUES[HUNDREDS[k]]=Number(k);});
  WORD_VALUES['يك']=1;WORD_VALUES['یك']=1;WORD_VALUES['یه']=1;WORD_VALUES['دويست']=200;WORD_VALUES['پانصد']=500;
  var SCALE_VALUES={};SCALES.forEach(function(name,index){if(index>0)SCALE_VALUES[name]=10n**BigInt(index*3);});
  SCALE_VALUES['بیلیون']=1000000000n;SCALE_VALUES['بیلیارد']=1000000000000n;SCALE_VALUES['تریلیارد']=1000000000000000n;
  function normalizePersianWords(s){return String(s).replace(/[يى]/g,'ی').replace(/ك/g,'ک').replace(/[‌​]/g,' ').replace(/[ًٌٍَُِّْـ]/g,'').replace(/[،,؛;.!؟?]/g,' ').replace(/\s+/g,' ').trim();}
  function parseWordInteger(text){
    var tokens=normalizePersianWords(text).split(' ').filter(Boolean),total=0n,group=0n,lastScale=null,seen=false;
    tokens.forEach(function(token){if(token==='و'||token==='عدد')return;if(Object.prototype.hasOwnProperty.call(WORD_VALUES,token)){group+=BigInt(WORD_VALUES[token]);seen=true;return;}if(Object.prototype.hasOwnProperty.call(SCALE_VALUES,token)){var scale=SCALE_VALUES[token];if(lastScale!==null&&scale>=lastScale)throw Error('ترتیب واحدهای بزرگ عدد درست نیست.');total+=(group===0n?1n:group)*scale;group=0n;lastScale=scale;seen=true;return;}throw Error('واژهٔ عددی «'+token+'» شناخته نشد.');});
    if(!seen)throw Error('عبارت عددی قابل تشخیص نیست.');return total+group;
  }
  function wordsToNumber(input){
    var s=normalizePersianWords(normalizeDigits(input));if(!s)throw Error('عبارت عددی را وارد کن.');
    if(/^[+-]?\d+(?:\.\d+)?$/.test(s))return s;
    var neg=false;if(/^منفی\s+/.test(s)){neg=true;s=s.replace(/^منفی\s+/,'');}else if(/^مثبت\s+/.test(s)){s=s.replace(/^مثبت\s+/,'');}
    var split=s.split(/\s+ممیز\s+/);if(split.length>2)throw Error('عبارت ممیز بیش از یک بار تکرار شده است.');
    var whole=parseWordInteger(split[0]),decimal='';if(split.length===2){var decimalPhrase=split[1],tokens=decimalPhrase.split(' ').filter(function(t){return t!=='و';});if(!tokens.length)throw Error('بعد از ممیز رقم وارد نشده است.');var digitsOnly=tokens.every(function(t){return Object.prototype.hasOwnProperty.call(WORD_VALUES,t)&&WORD_VALUES[t]>=0&&WORD_VALUES[t]<=9;});decimal=digitsOnly?tokens.map(function(t){return String(WORD_VALUES[t]);}).join(''):parseWordInteger(decimalPhrase).toString();if(decimal.length>100)throw Error('بخش اعشاری بیش از ۱۰۰ رقم است.');}
    var hasValue=whole!==0n||/[1-9]/.test(decimal);var out=(neg&&hasValue?'-':'')+whole.toString();if(split.length===2)out+='.'+decimal;return out;
  }
  function setNumberMode(mode){numberMode=mode;root.querySelectorAll('[data-number-mode]').forEach(function(b){var yes=b.getAttribute('data-number-mode')===mode;b.classList.toggle('is-selected',yes);b.setAttribute('aria-selected',yes?'true':'false');});
    setText($('#amhNumberInputLabel'),mode==='toWords'?'عدد را وارد کن':'عدد را با حروف فارسی بنویس');$('#amhNumberInput').placeholder=mode==='toWords'?'مثلاً ۱۲۳۴۵۶۷۸۹':'مثلاً یک میلیون و دویست و سی و چهار هزار';$('#amhNumberResultLabel').textContent=mode==='toWords'?'نتیجه به حروف':'نتیجه به رقم';$('#amhNumberNote').textContent=mode==='toWords'?'عدد صحیح و اعشاری، منفی و مثبت، با رقم فارسی، عربی یا انگلیسی پذیرفته می‌شود. برای اعداد صحیح تا ۶۹ رقم پشتیبانی شده است.':'عبارت‌های عددی فارسی مانند هزار، میلیون و میلیارد پشتیبانی می‌شوند. برای اعشار از واژهٔ «ممیز» استفاده کن.';$('#amhNumberResult').hidden=true;}
  function convertNumber(){try{var input=$('#amhNumberInput').value,result=numberMode==='toWords'?numberToWords(input):wordsToNumber(input);setText($('#amhNumberResultValue'),numberMode==='toWords'?result:faDigits(result));$('#amhNumberResultLabel').textContent=numberMode==='toWords'?'عدد به حروف':'حروف به عدد';$('#amhNumberResult').hidden=false;$('#amhNumberResult').classList.remove('amh-error');}catch(err){$('#amhNumberResult').hidden=false;$('#amhNumberResult').classList.add('amh-error');setText($('#amhNumberResultValue'),err.message);}}

  /* Offline unit conversion definitions. Factors map each unit to its SI base. */
  function U(label,factor){return {label:label,factor:factor};}
  var UNIT_DATA={
    length:{label:'طول (Length)',units:[U('متر (m)',1),U('سانتی‌متر (cm)',.01),U('میلی‌متر (mm)',.001),U('دسی‌متر (dm)',.1),U('کیلومتر (km)',1000),U('اینچ (in)',.0254),U('فوت (ft)',.3048),U('یارد (yd)',.9144),U('مایل (mi)',1609.344),U('مایل دریایی (nmi)',1852),U('میکرومتر (µm)',1e-6),U('نانومتر (nm)',1e-9),U('آنگستروم (Å)',1e-10),U('پیکومتر (pm)',1e-12),U('فمتومتر (fm)',1e-15),U('فاتوم (fathom)',1.8288),U('زنجیر (chain)',20.1168),U('فرلانگ (furlong)',201.168),U('سال نوری (ly)',9.4607304725808e15),U('واحد نجومی (AU)',149597870700),U('پارسک (pc)',3.085677581491367e16)]},
    Weight:{label:'وزن و جرم (Weight / Mass)',units:[U('کیلوگرم (kg)',1),U('گرم (g)',.001),U('میلی‌گرم (mg)',1e-6),U('میکروگرم (µg)',1e-9),U('تن متریک (t)',1000),U('قنطار متریک (100 kg)',100),U('پوند (lb)',.45359237),U('اونس (oz)',.028349523125),U('استون (st)',6.35029318),U('قیراط (ct)',.0002),U('تن آمریکایی (short ton)',907.18474),U('تن بریتانیایی (long ton)',1016.0469088),U('مثقال صیرفی (تقریبی)',.0046083)]},
    pressure:{label:'فشار (Pressure)',units:[U('پاسکال (Pa)',1),U('کیلوپاسکال (kPa)',1000),U('مگاپاسکال (MPa)',1e6),U('گیگاپاسکال (GPa)',1e9),U('بار (bar)',100000),U('میلی‌بار (mbar)',100),U('اتمسفر (atm)',101325),U('تور (Torr)',101325/760),U('میلی‌متر جیوه (mmHg)',133.322387415),U('پوند بر اینچ مربع (psi)',6894.757293168),U('پوند بر فوت مربع (psf)',47.88025898),U('اینچ جیوه (inHg)',3386.389)]},
    volume:{label:'حجم (Volume)',units:[U('متر مکعب (m³)',1000),U('لیتر (L)',1),U('میلی‌لیتر (mL)',.001),U('میکرولیتر (µL)',1e-6),U('سانتی‌متر مکعب (cm³ / cc)',.001),U('اینچ مکعب (in³)',.016387064),U('فوت مکعب (ft³)',28.316846592),U('گالن آمریکایی (US gal)',3.785411784),U('گالن بریتانیایی (Imp gal)',4.54609),U('کوارت آمریکایی (US qt)',.946352946),U('پینت آمریکایی (US pt)',.473176473),U('اونس مایع آمریکایی (US fl oz)',.0295735295625),U('فنجان آمریکایی (cup)',.2365882365),U('قاشق غذاخوری آمریکایی (tbsp)',.01478676478125),U('قاشق چای‌خوری آمریکایی (tsp)',.00492892159375)]},
    temperature:{label:'دما (Temperature)',units:[{label:'سلسیوس (°C)',factor:1,offset:273.15},{label:'فارنهایت (°F)',factor:5/9,offset:255.3722222222222},{label:'کلوین (K)',factor:1,offset:0},{label:'رانکین (°R)',factor:5/9,offset:0}]},
    area:{label:'مساحت (Area)',units:[U('متر مربع (m²)',1),U('کیلومتر مربع (km²)',1e6),U('سانتی‌متر مربع (cm²)',1e-4),U('میلی‌متر مربع (mm²)',1e-6),U('هکتار (ha)',10000),U('آکر (acre)',4046.8564224),U('فوت مربع (ft²)',.09290304),U('اینچ مربع (in²)',.00064516),U('یارد مربع (yd²)',.83612736),U('مایل مربع (mi²)',2589988.110336)]},
    speed:{label:'سرعت (Speed)',units:[U('متر بر ثانیه (m/s)',1),U('کیلومتر بر ساعت (km/h)',1/3.6),U('مایل بر ساعت (mph)',.44704),U('فوت بر ثانیه (ft/s)',.3048),U('گره دریایی (kn)',.5144444444444445),U('سانتی‌متر بر ثانیه (cm/s)',.01)]},
    force:{label:'نیرو (Force)',units:[U('نیوتن (N)',1),U('کیلونیوتن (kN)',1000),U('مگانیوتن (MN)',1e6),U('کیلوگرم‌نیرو (kgf)',9.80665),U('گرم‌نیرو (gf)',.00980665),U('پوندنیرو (lbf)',4.4482216152605),U('دایْن (dyn)',1e-5)]},
    energy:{label:'انرژی (Energy)',units:[U('ژول (J)',1),U('کیلوژول (kJ)',1000),U('مگاژول (MJ)',1e6),U('کالری (cal)',4.184),U('کیلوکالری (kcal)',4184),U('وات‌ساعت (Wh)',3600),U('کیلووات‌ساعت (kWh)',3600000),U('الکترون‌ولت (eV)',1.602176634e-19),U('بی‌تی‌یو (BTU)',1055.05585262),U('ارگ (erg)',1e-7)]},
    power:{label:'توان (Power)',units:[U('وات (W)',1),U('کیلووات (kW)',1000),U('مگاوات (MW)',1e6),U('گیگاوات (GW)',1e9),U('اسب بخار مکانیکی (hp)',745.6998715822702),U('اسب بخار متریک (PS)',735.49875),U('بی‌تی‌یو بر ساعت (BTU/h)',.29307107)]},
    torque:{label:'گشتاور (Torque)',units:[U('نیوتن‌متر (N·m)',1),U('نیوتن‌سانتی‌متر (N·cm)',.01),U('پوند-فوت (lbf·ft)',1.3558179483314),U('پوند-اینچ (lbf·in)',.1129848290276),U('کیلوگرم‌نیرو متر (kgf·m)',9.80665),U('دایْن‌سانتی‌متر (dyn·cm)',1e-7)]},
    time:{label:'زمان (Time)',units:[U('ثانیه (s)',1),U('میلی‌ثانیه (ms)',.001),U('میکروثانیه (µs)',1e-6),U('دقیقه (min)',60),U('ساعت (h)',3600),U('روز (day)',86400),U('هفته (week)',604800),U('ماه استاندارد (30 روز)',2592000),U('سال متوسط (365.25 روز)',31557600)]},
    density:{label:'چگالی (Density)',units:[U('کیلوگرم بر متر مکعب (kg/m³)',1),U('گرم بر سانتی‌متر مکعب (g/cm³)',1000),U('گرم بر لیتر (g/L)',1),U('کیلوگرم بر لیتر (kg/L)',1000),U('پوند بر فوت مکعب (lb/ft³)',16.01846337),U('پوند بر گالن آمریکایی (lb/US gal)',119.826427)]},
    frequency:{label:'فرکانس (Frequency)',units:[U('هرتز (Hz)',1),U('کیلوهرتز (kHz)',1000),U('مگاهرتز (MHz)',1e6),U('گیگاهرتز (GHz)',1e9),U('دور بر دقیقه (rpm)',1/60),U('رادیان بر ثانیه (rad/s)',1/(2*Math.PI))]},
    degree:{label:'زاویه (Angle)',units:[U('رادیان (rad)',1),U('درجه (°)',Math.PI/180),U('گراد (gon)',Math.PI/200),U('دور کامل (turn)',2*Math.PI),U('دقیقه قوسی (′)',Math.PI/10800),U('ثانیه قوسی (″)',Math.PI/648000)]},
    shetab:{label:'شتاب (Acceleration)',units:[U('متر بر مجذور ثانیه (m/s²)',1),U('سانتی‌متر بر مجذور ثانیه (Gal)',.01),U('شتاب گرانش استاندارد (g)',9.80665),U('فوت بر مجذور ثانیه (ft/s²)',.3048)]},
    debi:{label:'شارش جرمی (Mass Flow)',units:[U('کیلوگرم بر ثانیه (kg/s)',1),U('گرم بر ثانیه (g/s)',.001),U('کیلوگرم بر دقیقه (kg/min)',1/60),U('کیلوگرم بر ساعت (kg/h)',1/3600),U('تن بر ساعت (t/h)',1000/3600),U('پوند بر دقیقه (lb/min)',.45359237/60)]},
    'debi-v':{label:'شارش حجمی (Volumetric Flow)',units:[U('متر مکعب بر ثانیه (m³/s)',1),U('متر مکعب بر دقیقه (m³/min)',1/60),U('متر مکعب بر ساعت (m³/h)',1/3600),U('لیتر بر ثانیه (L/s)',.001),U('لیتر بر دقیقه (L/min)',.001/60),U('لیتر بر ساعت (L/h)',.001/3600),U('گالن آمریکایی بر دقیقه (US gpm)',.003785411784/60)]},
    'data-storage':{label:'ذخیرهٔ دیجیتال (Digital Storage)',units:[U('بیت (bit)',1),U('بایت (B)',8),U('کیلوبایت ده‌دهی (kB)',8000),U('مگابایت ده‌دهی (MB)',8e6),U('گیگابایت ده‌دهی (GB)',8e9),U('ترابایت ده‌دهی (TB)',8e12),U('کیبی‌بایت (KiB)',8192),U('مبی‌بایت (MiB)',8388608),U('گیبی‌بایت (GiB)',8589934592),U('تبی‌بایت (TiB)',8796093022208)]},
    'data-transfer':{label:'سرعت انتقال داده (Data Transfer)',units:[U('بیت بر ثانیه (bit/s)',1),U('کیلوبیت بر ثانیه (kbit/s)',1000),U('مگابیت بر ثانیه (Mbit/s)',1e6),U('گیگابیت بر ثانیه (Gbit/s)',1e9),U('بایت بر ثانیه (B/s)',8),U('کیلوبایت بر ثانیه (kB/s)',8000),U('مگابایت بر ثانیه (MB/s)',8e6),U('کیبی‌بایت بر ثانیه (KiB/s)',8192),U('مبی‌بایت بر ثانیه (MiB/s)',8388608)]},
    pishvand:{label:'پیشوندهای SI (SI Prefixes)',units:[U('بدون پیشوند',1),U('دکا (da)',1e1),U('هکتو (h)',1e2),U('کیلو (k)',1e3),U('مگا (M)',1e6),U('گیگا (G)',1e9),U('ترا (T)',1e12),U('پتا (P)',1e15),U('اگزا (E)',1e18),U('زتا (Z)',1e21),U('یوتا (Y)',1e24),U('رونا (R)',1e27),U('کوتا (Q)',1e30),U('دسی (d)',1e-1),U('سانتی (c)',1e-2),U('میلی (m)',1e-3),U('میکرو (µ)',1e-6),U('نانو (n)',1e-9),U('پیکو (p)',1e-12),U('فمتو (f)',1e-15),U('اتو (a)',1e-18),U('زپتو (z)',1e-21),U('یوکتو (y)',1e-24),U('رونتو (r)',1e-27),U('کوئکتو (q)',1e-30)]}
  };
  var CATEGORY_ORDER=['length','Weight','pressure','volume','temperature','area','speed','force','energy','power','torque','time','density','frequency','degree','shetab','debi','debi-v','data-storage','data-transfer','pishvand'];
  function buildUnitCategories(){var sel=$('#amhUnitCategory');if(!sel)return;CATEGORY_ORDER.forEach(function(key){var o=document.createElement('option');o.value=key;o.textContent=UNIT_DATA[key].label;sel.appendChild(o);});populateUnitOptions();updateUnitPickerLabels();}
  function populateUnitOptions(){var cat=$('#amhUnitCategory').value,data=UNIT_DATA[cat];if(!data)return;['#amhUnitFrom','#amhUnitTo'].forEach(function(id){var sel=$(id);sel.innerHTML='';data.units.forEach(function(u,i){var o=document.createElement('option');o.value=String(i);o.textContent=u.label;sel.appendChild(o);});});$('#amhUnitFrom').value='0';$('#amhUnitTo').value=data.units.length>1?'1':'0';$('#amhUnitResult').hidden=true;updateUnitPickerLabels();}
  function formatUnitNumber(n){if(!Number.isFinite(n))throw Error('نتیجه در محدودهٔ محاسبه نیست.');if(n===0)return '۰';var abs=Math.abs(n),s;if(abs>=1e12||abs<1e-7)s=n.toExponential(8).replace(/\.?0+e/,'e').replace('e',' × ۱۰^');else s=new Intl.NumberFormat('fa-IR',{maximumSignificantDigits:12,useGrouping:true}).format(n);return s;}
  function convertUnit(){
    try{
      var raw=normalizeDigits($('#amhUnitValue').value).replace(/\s/g,'');if(!raw||!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i.test(raw))throw Error('مقدار را به‌صورت عدد معتبر وارد کن.');
      var value=Number(raw);if(!Number.isFinite(value))throw Error('عدد واردشده خارج از محدوده است.');
      var cat=$('#amhUnitCategory').value,data=UNIT_DATA[cat],from=data.units[Number($('#amhUnitFrom').value)],to=data.units[Number($('#amhUnitTo').value)];if(!from||!to)throw Error('واحد مبدأ یا مقصد را انتخاب کن.');
      var base=value*from.factor+(from.offset||0);if(cat==='temperature'&&base<0)throw Error('دما نمی‌تواند از صفر مطلق (۰ کلوین) کمتر باشد.');var result=(base-(to.offset||0))/to.factor;if(!Number.isFinite(result))throw Error('نتیجهٔ تبدیل خارج از محدودهٔ عددی است.');
      $('#amhUnitResult').hidden=false;$('#amhUnitResult').classList.remove('amh-error');setText($('#amhUnitResultTop'),formatUnitNumber(value)+' '+from.label+' برابر است با');setText($('#amhUnitResultValue'),formatUnitNumber(result));setText($('#amhUnitResultBottom'),to.label);
    }catch(err){$('#amhUnitResult').hidden=false;$('#amhUnitResult').classList.add('amh-error');setText($('#amhUnitResultTop'),'خطا در تبدیل');setText($('#amhUnitResultValue'),err.message);setText($('#amhUnitResultBottom'),'مقدار و واحدهای انتخاب‌شده را بررسی کن.');}
  }
  function swapUnits(){var a=$('#amhUnitFrom'),b=$('#amhUnitTo'),v=a.value;a.value=b.value;b.value=v;updateUnitPickerLabels();if($('#amhUnitValue').value)convertUnit();}
  function copyText(text){
    if(!text)return;var done=function(){var b=activeView==='fraction'?$('#amhFractionCopy'):activeView==='numbers'?$('#amhNumberCopy'):null;if(b){var old=b.textContent;b.textContent='کپی شد';setTimeout(function(){b.textContent=old;},1100);}};
    if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(done).catch(function(){fallbackCopy(text);});}else fallbackCopy(text);
    function fallbackCopy(v){var t=document.createElement('textarea');t.value=v;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();try{document.execCommand('copy');done();}catch(e){}t.remove();}
  }
  function installLauncherIntercept(){
    document.addEventListener('click',function(e){var target=e.target&&e.target.closest?e.target.closest('#atrakEngineeringCalculatorLauncher'):null;if(!target)return;e.preventDefault();e.stopImmediatePropagation();openHub();},true);
  }
  function init(){markup();installLauncherIntercept();}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
  window.AtrakMathToolbox={open:openHub,openCalculatorModes:function(){openHub('calculatorModes');},close:closeHub,numberToWords:numberToWords,wordsToNumber:wordsToNumber,unitCategories:CATEGORY_ORDER.slice()};
})();
