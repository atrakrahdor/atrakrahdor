/* Atrak Age Calculator — private, local-only Jalali / Gregorian / Hijri age tools. */
(function () {
  'use strict';
  if (window.__atrakAgeCalculatorInstalled) return;
  window.__atrakAgeCalculatorInstalled = true;

  var ROOT_ID = 'atrakAgeRoot';
  var TEHRAN_TZ = 'Asia/Tehran';
  var MONTHS = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
  var WEEKDAYS = ['یکشنبه','دوشنبه','سه‌شنبه','چهارشنبه','پنجشنبه','جمعه','شنبه'];
  var HIJRI_MONTHS = ['محرم','صفر','ربیع‌الاول','ربیع‌الثانی','جمادی‌الاول','جمادی‌الثانی','رجب','شعبان','رمضان','شوال','ذی‌القعده','ذی‌الحجه'];
  var ZODIAC = ['بره','گاو','دوپیکر','خرچنگ','شیر','خوشه','ترازو','کژدم','کماندار','بز','آبریز','ماهی'];
  var ANIMALS = ['موش','گاو','ببر','خرگوش','اژدها','مار','اسب','بز','میمون','خروس','سگ','خوک'];
  var nf = new Intl.NumberFormat('fa-IR-u-nu-arabext', {useGrouping:false, maximumFractionDigits:0});
  var overlay, launcher, panel, state = {open:false,mode:'solar',lastFocus:null,bodyOverflow:'',birthTimestamp:null,timer:null};

  function digitsToLatin(value) {
    return String(value == null ? '' : value)
      .replace(/[۰-۹]/g, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); })
      .replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); })
      .replace(/[٬,\s]/g, '');
  }
  function fa(value) { return nf.format(Number(value) || 0); }
  function pad2(value) { return String(value).padStart(2,'0'); }
  function utcDate(date) { return new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate(),12)); }
  function addDays(date, days) { return new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate()+days,12)); }
  function dayDiff(a,b) { return Math.round((utcDate(b).getTime()-utcDate(a).getTime())/86400000); }
  function partsFor(date, calendar, zone) {
    var f = new Intl.DateTimeFormat('en-US-u-ca-'+calendar+'-nu-latn', {
      timeZone:zone || 'UTC', year:'numeric', month:'numeric', day:'numeric'
    });
    var out = {};
    f.formatToParts(date).forEach(function (p) {
      if (p.type === 'year' || p.type === 'month' || p.type === 'day') out[p.type] = parseInt(p.value,10);
    });
    if (!out.year || !out.month || !out.day) throw new Error('تقویم در این مرورگر پشتیبانی نمی‌شود.');
    return out;
  }
  function jalaliYearStart(year) {
    var guess = new Date(Date.UTC(year+621,2,20,12));
    for (var i=-3;i<=4;i++) {
      var probe = addDays(guess,i), p = partsFor(probe,'persian','UTC');
      if (p.year===year && p.month===1 && p.day===1) return probe;
    }
    throw new Error('تبدیل تقویم شمسی در این مرورگر در دسترس نیست.');
  }
  function jalaliMonthStart(year,month) {
    var offset = month<=6 ? (month-1)*31 : month<=11 ? 186+(month-7)*30 : 336;
    return addDays(jalaliYearStart(year),offset);
  }
  function jalaliMonthLength(year,month) {
    if (month<=6) return 31;
    if (month<=11) return 30;
    return dayDiff(jalaliYearStart(year),jalaliYearStart(year+1))-336;
  }
  function jalaliToDate(year,month,day) { return addDays(jalaliMonthStart(year,month),day-1); }
  function jalaliParts(date) { return partsFor(date,'persian','UTC'); }
  function tehranToday() { return partsFor(new Date(),'persian',TEHRAN_TZ); }
  var HIJRI_ANCHORS_1405 = [
    {iso:'2026-03-21',day:1,month:10,year:1447}, {iso:'2026-04-19',day:1,month:11,year:1447},
    {iso:'2026-05-18',day:1,month:12,year:1447}, {iso:'2026-06-16',day:1,month:1,year:1448},
    {iso:'2026-07-16',day:1,month:2,year:1448}, {iso:'2026-08-14',day:1,month:3,year:1448},
    {iso:'2026-09-13',day:1,month:4,year:1448}, {iso:'2026-10-12',day:1,month:5,year:1448},
    {iso:'2026-11-11',day:1,month:6,year:1448}, {iso:'2026-12-11',day:1,month:7,year:1448},
    {iso:'2027-01-10',day:1,month:8,year:1448}, {iso:'2027-02-08',day:1,month:9,year:1448},
    {iso:'2027-03-10',day:1,month:10,year:1448}
  ];
  function dateIso(date) { return date.getUTCFullYear()+'-'+pad2(date.getUTCMonth()+1)+'-'+pad2(date.getUTCDate()); }
  function hijriParts(date) {
    var iso=dateIso(date), anchor=null;
    for (var i=0;i<HIJRI_ANCHORS_1405.length;i++) {
      if (HIJRI_ANCHORS_1405[i].iso<=iso) anchor=HIJRI_ANCHORS_1405[i]; else break;
    }
    if (anchor && iso>='2026-03-21' && iso<'2027-03-21') {
      var delta=dayDiff(new Date(anchor.iso+'T12:00:00Z'),date);
      return {day:anchor.day+delta,month:anchor.month,year:anchor.year,official:true};
    }
    try { return partsFor(date,'islamic-umalqura','UTC'); }
    catch (e) { return partsFor(date,'islamic','UTC'); }
  }
  function hijriMonthLengthAt(date) {
    var current=hijriParts(date), firstCurrent=addDays(date,1-current.day), length=1;
    while(length<31){var next=addDays(firstCurrent,length),p=hijriParts(next);if(p.year!==current.year||p.month!==current.month)break;length++;}
    return length;
  }
  function hijriMonthLengthBefore(date) {
    var current = hijriParts(date);
    var firstCurrent = addDays(date,1-current.day);
    var previousLast = addDays(firstCurrent,-1);
    var previous = hijriParts(previousLast);
    var firstPrevious = addDays(previousLast,1-previous.day);
    return dayDiff(firstPrevious,previousLast)+1;
  }
  function ageInJalali(birthDate,endDate) {
    var b=jalaliParts(birthDate), e=jalaliParts(endDate);
    // A 30 Esfand birthday is observed on 29 Esfand in a non-leap year.
    if(b.month===12&&b.day===30&&e.month===12&&e.day===29&&jalaliMonthLength(e.year,12)===29)e.day=30;
    var years=e.year-b.year, months=e.month-b.month, days=e.day-b.day;
    if (days<0) {
      var pm=e.month-1, py=e.year;
      if (pm===0) { pm=12; py--; }
      days += jalaliMonthLength(py,pm); months--;
    }
    if (months<0) { months+=12; years--; }
    return {years:years,months:months,days:days};
  }
  function ageInHijri(birthDate,endDate) {
    var b=hijriParts(birthDate), e=hijriParts(endDate);
    // Match the common calendar convention for a 30th day when the current lunar month has 29 days.
    if(b.month===e.month&&b.day===30&&e.day===29&&hijriMonthLengthAt(endDate)===29)e.day=30;
    var totalMonths=(e.year-b.year)*12+(e.month-b.month), days=e.day-b.day;
    if (days<0) { days+=hijriMonthLengthBefore(endDate); totalMonths--; }
    var years=Math.floor(totalMonths/12), months=totalMonths-years*12;
    return {years:years,months:months,days:days,calendar:'قمری'};
  }
  function getInputDate(prefix) {
    var dayEl=document.getElementById(prefix+'Day');
    var monthEl=document.getElementById(prefix+'Month');
    var yearEl=document.getElementById(prefix+'Year');
    var day=Number(dayEl.value), month=Number(monthEl.value), year=Number(digitsToLatin(yearEl.value));
    if (!Number.isInteger(year) || year<1200 || year>tehranToday().year) throw new Error('سال تولد را به‌درستی وارد کن.');
    if (!Number.isInteger(month) || month<1 || month>12) throw new Error('ماه تولد را انتخاب کن.');
    if (!Number.isInteger(day) || day<1 || day>31) throw new Error('روز تولد را انتخاب کن.');
    var len=jalaliMonthLength(year,month);
    if (day>len) throw new Error('این ماه در سال انتخاب‌شده '+fa(len)+' روز دارد.');
    var date=jalaliToDate(year,month,day), today=tehranToday(), nowDate=jalaliToDate(today.year,today.month,today.day);
    if (dayDiff(date,nowDate)<0) throw new Error('تاریخ تولد نمی‌تواند در آینده باشد.');
    return {date:date,year:year,month:month,day:day};
  }
  function formatJalali(date) {
    var p=jalaliParts(date);
    return fa(p.day)+' '+MONTHS[p.month-1]+' '+fa(p.year);
  }
  function formatGregorian(date) {
    return new Intl.DateTimeFormat('fa-IR-u-ca-gregory',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(date);
  }
  function formatHijri(date) {
    var p=hijriParts(date);
    return fa(p.day)+' '+(HIJRI_MONTHS[p.month-1]||'ماه قمری')+' '+fa(p.year);
  }
  function nextBirthday(birth,end) {
    var b=jalaliParts(birth), e=jalaliParts(end), y=e.year;
    var d=Math.min(b.day,jalaliMonthLength(y,b.month));
    var next=jalaliToDate(y,b.month,d);
    if (dayDiff(end,next)<0) { y++; d=Math.min(b.day,jalaliMonthLength(y,b.month)); next=jalaliToDate(y,b.month,d); }
    return {date:next,days:Math.max(0,dayDiff(end,next))};
  }
  function jalaliAnniversary(birth,years) {
    var b=jalaliParts(birth), y=b.year+years, d=Math.min(b.day,jalaliMonthLength(y,b.month));
    return jalaliToDate(y,b.month,d);
  }
  function hijriAnniversary(birth,years) {
    var b=hijriParts(birth), targetYear=b.year+years;
    var estimate=addDays(birth,Math.round(years*354.367));
    for (var shift=-40;shift<=40;shift++) {
      var candidate=addDays(estimate,shift), p=hijriParts(candidate);
      if (p.year===targetYear && p.month===b.month && p.day===1) {
        var length=1;
        while (length<31) {
          var next=addDays(candidate,length), np=hijriParts(next);
          if (np.year!==targetYear || np.month!==b.month) break;
          length++;
        }
        return addDays(candidate,Math.min(b.day,length)-1);
      }
    }
    return null;
  }
  function zodiacForMonth(month) { return ZODIAC[month-1]; }
  function animalForYear(year) { return ANIMALS[((year-1400+1)%12+12)%12]; }
  function birthTimestampTehran(birthDate) {
    return Date.UTC(birthDate.getUTCFullYear(),birthDate.getUTCMonth(),birthDate.getUTCDate(),0,0,0)-210*60000;
  }
  function dayWord(value,word) { return fa(value)+' '+word; }
  function elapsedHuman(seconds) {
    var totalHours=Math.floor(seconds/3600), mins=Math.floor(seconds/60), secs=seconds;
    return {hours:totalHours,minutes:mins,seconds:secs};
  }
  function escapeText(text) {
    return String(text).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});
  }

  var Core = {
    jalaliToDate:jalaliToDate, jalaliParts:jalaliParts, jalaliMonthLength:jalaliMonthLength,
    ageInJalali:ageInJalali, ageInHijri:ageInHijri, hijriParts:hijriParts,
    formatJalali:formatJalali, formatGregorian:formatGregorian, formatHijri:formatHijri,
    nextBirthday:nextBirthday, jalaliAnniversary:jalaliAnniversary, hijriAnniversary:hijriAnniversary,
    animalForYear:animalForYear, zodiacForMonth:zodiacForMonth, dayDiff:dayDiff
  };
  window.AtrakAgeCalculatorCore = Core;

  function dateFields(prefix, title) {
    return '<fieldset class="atrak-age-date-group"><legend>'+title+'</legend>'+ 
      '<div class="atrak-age-date-fields">'+
      '<label class="atrak-age-field"><span>روز</span><select id="'+prefix+'Day" aria-label="روز تولد"><option value="">روز</option>'+Array.from({length:31},function(_,i){return '<option value="'+(i+1)+'">'+fa(i+1)+'</option>';}).join('')+'</select></label>'+
      '<label class="atrak-age-field"><span>ماه</span><select id="'+prefix+'Month" aria-label="ماه تولد"><option value="">ماه</option>'+MONTHS.map(function(m,i){return '<option value="'+(i+1)+'">'+m+'</option>';}).join('')+'</select></label>'+
      '<label class="atrak-age-field year-field"><span>سال</span><input id="'+prefix+'Year" type="text" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="مثلاً ۱۳۸۵" aria-label="سال تولد"></label>'+
      '</div></fieldset>';
  }
  function ensureUi() {
    if (document.getElementById(ROOT_ID)) return;
    var root=document.createElement('div'); root.id=ROOT_ID;
    root.innerHTML = `
      <button type="button" class="atrak-age-launcher" id="atrakAgeLauncher" title="محاسبه سن دقیق" aria-label="باز کردن محاسبه سن دقیق" aria-haspopup="dialog" aria-expanded="false">
        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.8" y="4.8" width="19.4" height="22" rx="3.4"></rect><path d="M9 3.5v4M18 3.5v4M4.3 10.2h18.4"></path><path d="M8.2 14.3h2.3m3.3 0h2.3M8.2 18.2h2.3m3.3 0h1.2"></path><circle cx="22.2" cy="21.8" r="7" fill="currentColor" fill-opacity=".12"></circle><path d="M22.2 17.8v4.3l2.8 1.6"></path><path d="M19.5 3.5h1.8"></path></svg>
      </button>
      <div class="atrak-age-overlay" id="atrakAgeOverlay" aria-hidden="true">
        <section class="atrak-age-panel" role="dialog" aria-modal="true" aria-labelledby="atrakAgeTitle" tabindex="-1">
          <header class="atrak-age-head">
            <div class="atrak-age-brand"><span class="atrak-age-brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="18.5" height="21" rx="3.2"></rect><path d="M9 3.7v4M17.5 3.7v4M4.5 10.2H22M8.5 14.3h2.1m3.2 0h2.1M8.5 18h2.1"></path><circle cx="22.2" cy="22" r="6.4" fill="currentColor" fill-opacity=".13"></circle><path d="M22.2 18.5V22l2.4 1.4"></path></svg></span><div><h2 id="atrakAgeTitle">محاسبه سن دقیق</h2><p>محاسبه خصوصی و دقیق بر اساس تقویم شمسی و قمری</p></div></div>
            <button type="button" class="atrak-age-close" id="atrakAgeClose" aria-label="بستن محاسبه سن">×</button>
          </header>
          <div class="atrak-age-content">
            <div class="atrak-age-privacy"><span aria-hidden="true">◆</span><span>تاریخ تولد فقط در همین مرورگر محاسبه می‌شود و ذخیره یا ارسال نمی‌شود.</span></div>
            <div class="atrak-age-tabs" role="tablist" aria-label="نوع محاسبه سن">
              <button type="button" class="is-active" role="tab" aria-selected="true" data-age-mode="solar">سن دقیق</button>
              <button type="button" role="tab" aria-selected="false" data-age-mode="difference">اختلاف سن دو نفر</button>
              <button type="button" role="tab" aria-selected="false" data-age-mode="lunar">سن قمری</button>
            </div>
            <div class="atrak-age-today-line"><span class="atrak-age-today-pulse"></span><span>مبنای محاسبه: امروز در ایران</span><strong id="atrakAgeToday">—</strong></div>
            <section id="atrakAgeSingleForm" class="atrak-age-form-section">
              <div class="atrak-age-form-intro"><span class="atrak-age-step">۱</span><div><h3 id="atrakAgeFormTitle">تاریخ تولد را وارد کن</h3><p>تاریخ را به شمسی و مطابق شناسنامه وارد کن.</p></div></div>
              ${dateFields('atrakAgeBirth','تاریخ تولد شمسی')}
              <button type="button" class="atrak-age-calculate" id="atrakAgeCalculate"><span>محاسبه سن</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></button>
            </section>
            <section id="atrakAgeDiffForm" class="atrak-age-form-section" hidden>
              <div class="atrak-age-form-intro"><span class="atrak-age-step">۱</span><div><h3>تاریخ تولد هر دو نفر را وارد کن</h3><p>سامانه اختلاف دقیق را به سال، ماه، روز و هفته محاسبه می‌کند.</p></div></div>
              <div class="atrak-age-two-persons">${dateFields('atrakAgePerson1','تاریخ تولد نفر اول')}${dateFields('atrakAgePerson2','تاریخ تولد نفر دوم')}</div>
              <button type="button" class="atrak-age-calculate" id="atrakAgeCalculateDiff"><span>محاسبه اختلاف سن</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg></button>
            </section>
            <p class="atrak-age-error" id="atrakAgeError" role="alert" hidden></p>
            <section class="atrak-age-results" id="atrakAgeResults" aria-live="polite" aria-atomic="false" hidden>
              <div class="atrak-age-result-heading"><div><span class="atrak-age-result-kicker">نتیجه محاسبه</span><h3 id="atrakAgeResultTitle">سن شما</h3></div><button type="button" class="atrak-age-reset" id="atrakAgeReset">محاسبه جدید</button></div>
              <div id="atrakAgeSingleResult" hidden>
                <article class="atrak-age-hero"><span class="atrak-age-hero-label" id="atrakAgeHeroLabel">سن دقیق شما</span><div class="atrak-age-big-units"><div><strong id="atrakAgeYears">—</strong><span>سال</span></div><div><strong id="atrakAgeMonths">—</strong><span>ماه</span></div><div><strong id="atrakAgeDays">—</strong><span>روز</span></div></div><p id="atrakAgeSentence">—</p></article>
                <div class="atrak-age-stats"><article><span class="stat-icon">◷</span><strong id="atrakAgeTotalDays">—</strong><small>روز زندگی‌شده</small></article><article><span class="stat-icon">▦</span><strong id="atrakAgeWeeks">—</strong><small>هفته کامل</small></article><article><span class="stat-icon">🎂</span><strong id="atrakAgeNextBirthday">—</strong><small>روز تا تولد بعدی</small></article></div>
                <div class="atrak-age-detail-grid">
                  <article class="atrak-age-info-card"><h4>تاریخ تولد در سه گاه‌شماری</h4><div class="info-row"><span>شمسی</span><strong id="atrakAgeBornSolar">—</strong></div><div class="info-row"><span>میلادی</span><strong id="atrakAgeBornGregorian">—</strong></div><div class="info-row"><span>قمری</span><strong id="atrakAgeBornHijri">—</strong></div><div class="info-row"><span>روز هفته</span><strong id="atrakAgeBornWeekday">—</strong></div></article>
                  <article class="atrak-age-info-card"><h4>اطلاعات تولد</h4><div class="info-row"><span>عدد شمع تولد</span><strong id="atrakAgeCandle">—</strong></div><div class="info-row"><span>برج فلکی</span><strong id="atrakAgeZodiac">—</strong></div><div class="info-row"><span>نماد سال</span><strong id="atrakAgeAnimal">—</strong></div><div class="info-row"><span>تولد بعدی</span><strong id="atrakAgeNextDate">—</strong></div></article>
                </div>
                <article class="atrak-age-milestones"><h4>نقاط مهم سنی</h4><div class="atrak-age-milestone-grid"><div><span id="atrakAgeMilestoneLabel15">۱۵ سال تمام</span><strong id="atrakAge15">—</strong></div><div><span id="atrakAgeMilestoneLabel16">۱۶ سال تمام</span><strong id="atrakAge16">—</strong></div><div><span id="atrakAgeMilestoneLabel18">۱۸ سال تمام</span><strong id="atrakAge18">—</strong></div></div></article>
                <article class="atrak-age-live-time"><div><span class="live-dot"></span><strong>زمان سپری‌شده از تولد</strong><small>برآورد از ابتدای روز تولد به وقت ایران</small></div><div class="live-time-numbers"><span><b id="atrakAgeLiveHours">—</b><small>ساعت</small></span><span><b id="atrakAgeLiveMinutes">—</b><small>دقیقه</small></span><span><b id="atrakAgeLiveSeconds">—</b><small>ثانیه</small></span></div></article>
              </div>
              <div id="atrakAgeDiffResult" hidden>
                <article class="atrak-age-hero diff-hero"><span class="atrak-age-hero-label">اختلاف دقیق سن</span><div class="atrak-age-big-units"><div><strong id="atrakAgeDiffYears">—</strong><span>سال</span></div><div><strong id="atrakAgeDiffMonths">—</strong><span>ماه</span></div><div><strong id="atrakAgeDiffDays">—</strong><span>روز</span></div></div><p id="atrakAgeDiffSentence">—</p></article>
                <div class="atrak-age-stats"><article><span class="stat-icon">◷</span><strong id="atrakAgeDiffTotalDays">—</strong><small>روز اختلاف</small></article><article><span class="stat-icon">▦</span><strong id="atrakAgeDiffWeeks">—</strong><small>هفته کامل</small></article><article><span class="stat-icon">↔</span><strong id="atrakAgeDiffRemainder">—</strong><small>روز اضافه</small></article></div>
                <div class="atrak-age-detail-grid"><article class="atrak-age-info-card"><h4>تاریخ تولد نفر اول</h4><div class="info-row"><span>شمسی</span><strong id="atrakAgeP1Solar">—</strong></div><div class="info-row"><span>میلادی</span><strong id="atrakAgeP1Greg">—</strong></div></article><article class="atrak-age-info-card"><h4>تاریخ تولد نفر دوم</h4><div class="info-row"><span>شمسی</span><strong id="atrakAgeP2Solar">—</strong></div><div class="info-row"><span>میلادی</span><strong id="atrakAgeP2Greg">—</strong></div></article></div>
              </div>
              <p class="atrak-age-result-note" id="atrakAgeResultNote">محاسبات بر مبنای تاریخ امروز ایران انجام شده‌اند.</p>
            </section>
          </div>
        </section>
      </div>`;
    document.body.appendChild(root);
    launcher=root.querySelector('#atrakAgeLauncher'); overlay=root.querySelector('#atrakAgeOverlay'); panel=root.querySelector('.atrak-age-panel');
    launcher.addEventListener('click',open);
    root.querySelector('#atrakAgeClose').addEventListener('click',close);
    overlay.addEventListener('click',function(e){if(e.target===overlay)close();});
    root.querySelectorAll('[data-age-mode]').forEach(function(btn){btn.addEventListener('click',function(){setMode(btn.getAttribute('data-age-mode'));});});
    root.querySelector('#atrakAgeCalculate').addEventListener('click',calculateSingle);
    root.querySelector('#atrakAgeCalculateDiff').addEventListener('click',calculateDifference);
    root.querySelector('#atrakAgeReset').addEventListener('click',resetResults);
    root.querySelectorAll('.atrak-age-date-group select').forEach(function(el){el.addEventListener('change',function(){clearError();resetResults();});});
    root.querySelectorAll('.atrak-age-date-group input').forEach(function(el){el.addEventListener('input',function(){clearError();resetResults();});el.addEventListener('change',function(){clearError();resetResults();});});
    document.addEventListener('keydown',handleKeys);
    renderToday();
  }
  function renderToday() {
    var t=tehranToday();
    var date=jalaliToDate(t.year,t.month,t.day);
    var node=document.getElementById('atrakAgeToday');
    if(node)node.textContent=formatJalali(date)+' · '+new Intl.DateTimeFormat('fa-IR-u-ca-persian',{timeZone:TEHRAN_TZ,weekday:'long'}).format(new Date());
  }
  function setMode(mode) {
    state.mode=mode;
    document.querySelectorAll('#atrakAgeRoot [data-age-mode]').forEach(function(btn){var active=btn.getAttribute('data-age-mode')===mode;btn.classList.toggle('is-active',active);btn.setAttribute('aria-selected',active?'true':'false');});
    document.getElementById('atrakAgeSingleForm').hidden=mode==='difference';
    document.getElementById('atrakAgeDiffForm').hidden=mode!=='difference';
    document.getElementById('atrakAgeFormTitle').textContent=mode==='lunar'?'تاریخ تولد را برای محاسبه سن قمری وارد کن':'تاریخ تولد را وارد کن';
    document.getElementById('atrakAgeCalculate').querySelector('span').textContent=mode==='lunar'?'محاسبه سن قمری':'محاسبه سن';
    resetResults(); clearError();
  }
  function showError(message) {
    var box=document.getElementById('atrakAgeError');box.textContent=message;box.hidden=false;
    box.scrollIntoView({behavior:prefersReducedMotion()?'auto':'smooth',block:'nearest'});
  }
  function clearError() { var e=document.getElementById('atrakAgeError');if(e){e.textContent='';e.hidden=true;} }
  function resetResults() {
    var res=document.getElementById('atrakAgeResults'); if(res)res.hidden=true;
    stopLiveTimer();state.birthTimestamp=null;
  }
  function setText(id,value) { var el=document.getElementById(id);if(el)el.textContent=String(value==null?'—':value); }
  function setHidden(id,hidden) { var el=document.getElementById(id);if(el)el.hidden=!!hidden; }
  function getNowJalaliDate() { var t=tehranToday();return jalaliToDate(t.year,t.month,t.day); }
  function calculateSingle() {
    clearError();resetResults();
    try {
      var birth=getInputDate('atrakAgeBirth'), end=getNowJalaliDate();
      var isLunar=state.mode==='lunar', age=isLunar?ageInHijri(birth.date,end):ageInJalali(birth.date,end);
      var totalDays=dayDiff(birth.date,end), next=nextBirthday(birth.date,end), birthParts=jalaliParts(birth.date);
      var resultBox=document.getElementById('atrakAgeResults');
      setHidden('atrakAgeSingleResult',false);setHidden('atrakAgeDiffResult',true);
      setText('atrakAgeResultTitle',isLunar?'سن قمری شما':'سن دقیق شما');
      setText('atrakAgeHeroLabel',isLunar?'سن شما مطابق تقویم قمری':'سن دقیق شما مطابق تقویم شمسی');
      setText('atrakAgeYears',fa(age.years));setText('atrakAgeMonths',fa(age.months));setText('atrakAgeDays',fa(age.days));
      setText('atrakAgeSentence',fa(age.years)+' سال و '+fa(age.months)+' ماه و '+fa(age.days)+' روز از تولد شما گذشته است.');
      setText('atrakAgeTotalDays',fa(totalDays));setText('atrakAgeWeeks',fa(Math.floor(totalDays/7)));
      setText('atrakAgeNextBirthday',next.days===0?'امروز':fa(next.days));
      setText('atrakAgeBornSolar',formatJalali(birth.date));setText('atrakAgeBornGregorian',formatGregorian(birth.date));setText('atrakAgeBornHijri',formatHijri(birth.date));
      setText('atrakAgeBornWeekday',new Intl.DateTimeFormat('fa-IR',{timeZone:'UTC',weekday:'long'}).format(birth.date));
      setText('atrakAgeCandle',fa(ageInJalali(birth.date,end).years));setText('atrakAgeZodiac',zodiacForMonth(birth.month));setText('atrakAgeAnimal',animalForYear(birth.year));
      setText('atrakAgeNextDate',next.days===0?'امروز · تولدتان مبارک':formatJalali(next.date));
      var thresholdDates=[15,16,18];
      thresholdDates.forEach(function(n){var date=jalaliAnniversary(birth.date,n), id='atrakAge'+n;setText(id,dayDiff(end,date)>=0?'گذشته · '+formatJalali(date):formatJalali(date));});
      if(isLunar){
        var nine=hijriAnniversary(birth.date,9), fifteen=hijriAnniversary(birth.date,15);
        setText('atrakAgeMilestoneLabel15','۹ سال قمری');
        setText('atrakAgeMilestoneLabel16','۱۵ سال قمری');
        setText('atrakAgeMilestoneLabel18','تقویم ام‌القری');
        setText('atrakAge15',nine?formatGregorian(nine):'—');
        setText('atrakAge16',fifteen?formatGregorian(fifteen):'—');
        setText('atrakAge18','محاسبه قمری');
        setText('atrakAgeResultNote','سن قمری برای روزهای سال ۱۴۰۵ با تاریخ‌های رسمی تقویم اترک و برای سایر تاریخ‌ها با تقویم ام‌القری محاسبه شده است؛ ممکن است با رؤیت هلال یک روز اختلاف داشته باشد. تاریخ‌های رسیدن به ۹ و ۱۵ سال قمری به میلادی نمایش داده شده‌اند.');
      } else {
        setText('atrakAgeMilestoneLabel15','۱۵ سال تمام');
        setText('atrakAgeMilestoneLabel16','۱۶ سال تمام');
        setText('atrakAgeMilestoneLabel18','۱۸ سال تمام');
        setText('atrakAgeResultNote','سن شمسی بر اساس تاریخ ایران و با رعایت طول ماه‌ها و سال کبیسه محاسبه شده است. تاریخ‌های ۱۵، ۱۶ و ۱۸ سال تمام نیز در همین تقویم نمایش داده شده‌اند.');
      }
      state.birthTimestamp=birthTimestampTehran(birth.date);
      updateLiveTime();startLiveTimer();
      resultBox.hidden=false;
      resultBox.scrollIntoView({behavior:prefersReducedMotion()?'auto':'smooth',block:'start'});
    } catch (e) { showError(e && e.message ? e.message : 'اطلاعات واردشده معتبر نیست.'); }
  }
  function calculateDifference() {
    clearError();resetResults();
    try {
      var one=getInputDate('atrakAgePerson1'),two=getInputDate('atrakAgePerson2');
      var firstOlder=dayDiff(one.date,two.date)>=0, older=firstOlder?one:two, younger=firstOlder?two:one;
      var gap=ageInJalali(older.date,younger.date), total=dayDiff(older.date,younger.date), weeks=Math.floor(total/7), remainder=total%7;
      setHidden('atrakAgeSingleResult',true);setHidden('atrakAgeDiffResult',false);
      setText('atrakAgeResultTitle','اختلاف سن دو نفر');
      setText('atrakAgeDiffYears',fa(gap.years));setText('atrakAgeDiffMonths',fa(gap.months));setText('atrakAgeDiffDays',fa(gap.days));
      setText('atrakAgeDiffSentence',total===0?'هر دو نفر هم‌سن هستند.':(firstOlder?'نفر اول':'نفر دوم')+' بزرگ‌تر است.');
      setText('atrakAgeDiffTotalDays',fa(total));setText('atrakAgeDiffWeeks',fa(weeks));setText('atrakAgeDiffRemainder',fa(remainder));
      setText('atrakAgeP1Solar',formatJalali(one.date));setText('atrakAgeP1Greg',formatGregorian(one.date));
      setText('atrakAgeP2Solar',formatJalali(two.date));setText('atrakAgeP2Greg',formatGregorian(two.date));
      setText('atrakAgeResultNote','اختلاف روزها از تفاضل دو تاریخ تقویمی به دست آمده؛ روز تولد نفر اول به‌عنوان روز سپری‌شده دوباره شمرده نشده است.');
      setHidden('atrakAgeResults',false);
      var resultBox=document.getElementById('atrakAgeResults');resultBox.hidden=false;
      resultBox.scrollIntoView({behavior:prefersReducedMotion()?'auto':'smooth',block:'start'});
    } catch(e) { showError(e && e.message ? e.message : 'تاریخ‌های واردشده معتبر نیستند.'); }
  }
  function updateLiveTime() {
    if(!state.birthTimestamp)return;
    var seconds=Math.max(0,Math.floor((Date.now()-state.birthTimestamp)/1000)),elapsed=elapsedHuman(seconds);
    setText('atrakAgeLiveHours',fa(elapsed.hours));setText('atrakAgeLiveMinutes',fa(elapsed.minutes));setText('atrakAgeLiveSeconds',fa(elapsed.seconds));
  }
  function startLiveTimer() { stopLiveTimer();state.timer=window.setInterval(updateLiveTime,1000); }
  function stopLiveTimer() { if(state.timer!==null){window.clearInterval(state.timer);state.timer=null;} }
  function prefersReducedMotion(){return window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;}
  function open() {
    if(!overlay)return;state.lastFocus=document.activeElement;state.bodyOverflow=document.body.style.overflow;state.open=true;
    overlay.classList.add('is-open');overlay.setAttribute('aria-hidden','false');launcher.setAttribute('aria-expanded','true');
    document.documentElement.classList.add('atrak-age-open');document.body.style.overflow='hidden';renderToday();panel.focus();
  }
  function close() {
    if(!overlay||!state.open)return;state.open=false;stopLiveTimer();
    overlay.classList.remove('is-open');overlay.setAttribute('aria-hidden','true');launcher.setAttribute('aria-expanded','false');
    document.documentElement.classList.remove('atrak-age-open');document.body.style.overflow=state.bodyOverflow;
    if(state.lastFocus&&typeof state.lastFocus.focus==='function')state.lastFocus.focus();
  }
  function handleKeys(e) {
    if(!state.open)return;
    if(e.key==='Escape'){e.preventDefault();close();return;}
    if(e.key==='Tab'){
      var focusables=Array.prototype.slice.call(panel.querySelectorAll('button:not([disabled]),input:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])')).filter(function(el){return !el.closest('[hidden]')&&el.offsetParent!==null;});
      if(focusables.length){var first=focusables[0],last=focusables[focusables.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}
    }
  }
  function init() { ensureUi(); }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
  window.AtrakAgeCalculator = {open:open,close:close};
})();
