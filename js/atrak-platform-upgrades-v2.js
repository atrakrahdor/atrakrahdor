/* Atrak platform upgrade v1 — desktop tools, polished grade/track selection, and exam studio.
   Static-first: no new Supabase dependency. Student state and local question data stay in this browser. */
(function () {
  'use strict';
  if (window.__AtrakPlatformUpgradeV1) return;
  window.__AtrakPlatformUpgradeV1 = true;

  const hasStudentSession = () => {
    try { return typeof window.isStudentLoggedIn === 'function' && window.isStudentLoggedIn() === true; }
    catch (_) { return false; }
  };
  const escapeHtml = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const faNum = value => String(value).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
  const svg = (name) => {
    const paths = {
      school: '<path d="m3 10 9-6 9 6v10H3z"/><path d="M8 20v-6h8v6M2 10h20"/>',
      book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 5.5V22M8 7h8M8 11h8"/>',
      atom: '<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="9" ry="4"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(120 12 12)"/>',
      cap: '<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 3 9 3 12 0v-5M22 9v7"/>',
      math: '<path d="M4 6h7M7.5 2.5v7M14 5l6 6M20 5l-6 6M14 17h6M17 14v6"/>',
      test: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h2l1 2 3-4M9 18h6"/>',
      trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4"/>',
      arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
      external: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13v6H4V5h6"/>',
      chevron: '<path d="m9 18 6-6-6-6"/>'
    };
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[name] || paths.file) + '</svg>';
  };

  /* ─────────────────────────── Grade / track navigation ─────────────────────────── */
  const selectionHero = (eyebrow, title, lead, step) => `
    <header class="atrak-selection-hero">
      <div class="atrak-selection-hero-copy">
        <span class="atrak-selection-eyebrow">${escapeHtml(eyebrow)}</span>
        <h1>${escapeHtml(title)}</h1>
        <p>${escapeHtml(lead)}</p>
      </div>
      <div class="atrak-selection-step" aria-label="مرحله انتخاب"><span>${escapeHtml(step)}</span><small>مسیر آموزشی اترک</small></div>
    </header>`;
  const selectionCard = (icon, kicker, title, description, route, meta) => `
    <article class="atrak-selection-card">
      <div class="atrak-selection-card-top"><span class="atrak-selection-card-icon">${svg(icon)}</span><span class="atrak-selection-kicker">${escapeHtml(kicker)}</span></div>
      <h2>${escapeHtml(title)}</h2><p>${escapeHtml(description)}</p>
      <div class="atrak-selection-meta">${escapeHtml(meta || 'مسیر آموزشی و محتوای اختصاصی')}</div>
      <button type="button" class="atrak-selection-action" onclick="navigateTo('${escapeHtml(route)}')"><span>ورود به این بخش</span>${svg('arrow')}</button>
    </article>`;
  const backAction = (route, label) => `<button type="button" class="atrak-selection-back" onclick="navigateTo('${route}')">${svg('arrow')}<span>${escapeHtml(label)}</span></button>`;

  if (typeof views === 'object' && views) {
    views['maghta'] = `<section class="atrak-selection-page" dir="rtl">
      ${selectionHero('ATRAK LEARNING PATH','مسیر تحصیلی خود را انتخاب کنید','با انتخاب مقطع، پایه و در صورت نیاز رشته، مستقیم به فضای آموزشی مرتبط می‌روید.','۰۱ / ۰۳')}
      <div class="atrak-selection-section-heading"><div><span>مرحلهٔ اول</span><h2>انتخاب مقطع تحصیلی</h2></div><p>برای مشاهدهٔ پایه‌ها و مسیرهای هر مقطع، یکی از گزینه‌ها را انتخاب کنید.</p></div>
      <div class="atrak-selection-grid">
        ${selectionCard('book','پایه‌های ۷ تا ۹','متوسطهٔ اول','دورهٔ پایه‌سازی، تقویت مهارت‌های اصلی و آمادگی برای انتخاب مسیر تحصیلی.','maghta-m1','سه پایه · هفتم، هشتم و نهم')}
        ${selectionCard('cap','پایه‌های ۱۰ تا ۱۲','متوسطهٔ دوم','انتخاب رشته و ورود به دروس تخصصی متناسب با مسیر تحصیلی.','maghta-m2','سه پایه · دهم، یازدهم و دوازدهم')}
        ${selectionCard('trophy','مسیر مهارتی','کاردانش','آشنایی با مسیرهای مهارتی و آموزش‌های کاربردی.','maghta-kardanesh','مسیر مهارت‌آموزی')}
      </div>
      <section class="atrak-exam-stage-access" aria-label="دسترسی به آزمون‌های مقاطع"><div class="atrak-exam-stage-access-copy"><span>ATRAK EXAM STUDIO</span><h2>آزمون‌های درس‌های مدرسه</h2><p>مقطع موردنظر را انتخاب کن؛ سپس پایه، رشته، کتاب و محدودهٔ آزمون را خودت تعیین کن.</p></div><div class="atrak-exam-stage-access-actions"><button type="button" data-atrak-exam-stage="middle">آزمون‌های متوسطهٔ اول ${svg('arrow')}</button><button type="button" data-atrak-exam-stage="high">آزمون‌های متوسطهٔ دوم ${svg('arrow')}</button></div></section>
      <div class="atrak-selection-footnote">${svg('file')}<span>پس از انتخاب مقطع، پایه یا رشتهٔ موردنظر را مشخص کنید تا مسیر مناسب نمایش داده شود.</span></div>
    </section>`;

    views['maghta-m1'] = `<section class="atrak-selection-page" dir="rtl">
      ${backAction('maghta','بازگشت به مقاطع')}
      ${selectionHero('MIDDLE SCHOOL','متوسطهٔ اول','پایهٔ مناسب را انتخاب کنید. صفحهٔ هر پایه شما را به درس‌ها و کتابخانهٔ همان پایه هدایت می‌کند.','۰۲ / ۰۳')}
      <div class="atrak-selection-section-heading"><div><span>پایه‌های تحصیلی</span><h2>کدام پایه؟</h2></div><p>پایهٔ هفتم تا نهم</p></div>
      <div class="atrak-selection-grid atrak-selection-grid-three">
        ${selectionCard('book','Grade 07','پایهٔ هفتم','ورود به درس‌ها، منابع، کتابخانه و محتوای آموزشی پایه هفتم.','m1-p7','۸ درس اصلی')}
        ${selectionCard('book','Grade 08','پایهٔ هشتم','دسترسی به درس‌ها و منابع آموزشی پایه هشتم.','m1-p8','۸ درس اصلی')}
        ${selectionCard('book','Grade 09','پایهٔ نهم','درس‌ها و منابع جمع‌بندی پایه نهم.','m1-p9','۸ درس اصلی')}
      </div>
    </section>`;

    views['maghta-m2'] = `<section class="atrak-selection-page" dir="rtl">
      ${backAction('maghta','بازگشت به مقاطع')}
      ${selectionHero('HIGH SCHOOL','متوسطهٔ دوم','ابتدا رشتهٔ تحصیلی و سپس پایه را انتخاب کنید تا درس‌های اختصاصی همان مسیر نمایش داده شوند.','۰۲ / ۰۳')}
      <div class="atrak-selection-section-heading"><div><span>انتخاب رشته</span><h2>رشتهٔ تحصیلی</h2></div><p>سه مسیر اصلی متوسطهٔ دوم</p></div>
      <div class="atrak-selection-grid atrak-selection-grid-three">
        ${selectionCard('math','Mathematics','ریاضی و فیزیک','تمرکز بر ریاضی، فیزیک، هندسه و دروس محاسباتی.','m2-riazi','پایه‌های دهم تا دوازدهم')}
        ${selectionCard('atom','Experimental','علوم تجربی','مسیر دروس علوم تجربی، زیست‌شناسی، شیمی و فیزیک.','m2-tajrobi','پایه‌های دهم تا دوازدهم')}
        ${selectionCard('book','Humanities','علوم انسانی','مسیر علوم انسانی، ادبیات، تاریخ، جغرافیا و علوم اجتماعی.','m2-ensani','پایه‌های دهم تا دوازدهم')}
      </div>
    </section>`;

    const gradePage = (track, label, trackSlug, subjects) => `<section class="atrak-selection-page" dir="rtl">
      ${backAction('maghta-m2','بازگشت به انتخاب رشته')}
      ${selectionHero('HIGH SCHOOL · '+track,label,'پایهٔ موردنظر را انتخاب کنید. عنوان رشته در همهٔ مراحل حفظ می‌شود.','۰۳ / ۰۳')}
      <div class="atrak-selection-section-heading"><div><span>انتخاب پایه</span><h2>کدام پایهٔ ${escapeHtml(label)}؟</h2></div><p>${escapeHtml(subjects)}</p></div>
      <div class="atrak-selection-grid atrak-selection-grid-three">
        ${selectionCard('book','Grade 10','پایهٔ دهم','ورود به درس‌های تخصصی و عمومی پایه دهم.','m2-p10-'+trackSlug,'شروع متوسطهٔ دوم')}
        ${selectionCard('book','Grade 11','پایهٔ یازدهم','ادامهٔ مسیر آموزشی و منابع پایه یازدهم.','m2-p11-'+trackSlug,'پایهٔ یازدهم')}
        ${selectionCard('cap','Grade 12','پایهٔ دوازدهم','درس‌ها و منابع پایه دوازدهم و آمادگی آزمون‌ها.','m2-p12-'+trackSlug,'پایهٔ دوازدهم')}
      </div>
    </section>`;
    views['m2-riazi'] = gradePage('MATHEMATICS','ریاضی و فیزیک','riazi','ریاضی، فیزیک، هندسه و حسابان');
    views['m2-tajrobi'] = gradePage('EXPERIMENTAL','علوم تجربی','tajrobi','زیست‌شناسی، شیمی، فیزیک و ریاضی');
    views['m2-ensani'] = gradePage('HUMANITIES','علوم انسانی','ensani','ادبیات، علوم اجتماعی، تاریخ و جغرافیا');

    views['lms-theory'] = `<section class="atrak-selection-page" dir="rtl">
      ${selectionHero('ATRAK STUDENT CAMPUS','فضای آموزشی دانش‌آموزی','از اینجا وارد مسیر دروس نظری شوید. انتخاب‌های شما مرحله‌به‌مرحله نمایش داده می‌شوند.','۰۱ / ۰۳')}
      <div class="atrak-selection-grid atrak-selection-grid-two">
        ${selectionCard('book','Middle School','متوسطهٔ اول','پایه‌های هفتم، هشتم و نهم.','lms-theory-m1','۳ پایه · مسیر عمومی')}
        ${selectionCard('cap','High School','متوسطهٔ دوم','انتخاب رشته و سپس پایهٔ تحصیلی.','lms-theory-m2','۳ رشته · ۳ پایه')}
      </div>
      <section class="atrak-exam-stage-access is-student" aria-label="آزمون‌های متوسطهٔ اول و دوم"><div class="atrak-exam-stage-access-copy"><span>ATRAK EXAM STUDIO</span><h2>برای کدام مقطع آزمون می‌دهی؟</h2><p>به آزمون‌های کتاب‌های هر مقطع برو و تنظیمات دلخواهت را انتخاب کن.</p></div><div class="atrak-exam-stage-access-actions"><button type="button" data-atrak-exam-stage="middle">متوسطهٔ اول ${svg('arrow')}</button><button type="button" data-atrak-exam-stage="high">متوسطهٔ دوم ${svg('arrow')}</button></div></section>
    </section>`;

    views['lms-theory-m1'] = `<section class="atrak-selection-page" dir="rtl">
      ${backAction('lms-theory','بازگشت به انتخاب مقطع')}
      ${selectionHero('MIDDLE SCHOOL','انتخاب پایهٔ متوسطهٔ اول','پایهٔ خود را انتخاب کنید تا به فهرست درس‌ها و محتوای همان پایه بروید.','۰۲ / ۰۳')}
      <div class="atrak-selection-grid atrak-selection-grid-three">
        ${selectionCard('book','Grade 07','پایهٔ هفتم','فهرست درس‌ها، منابع و کتابخانهٔ پایه هفتم.','m1-p7','پایهٔ هفتم')}
        ${selectionCard('book','Grade 08','پایهٔ هشتم','فهرست درس‌ها، منابع و کتابخانهٔ پایه هشتم.','m1-p8','پایهٔ هشتم')}
        ${selectionCard('book','Grade 09','پایهٔ نهم','فهرست درس‌ها، منابع و کتابخانهٔ پایه نهم.','m1-p9','پایهٔ نهم')}
      </div>
    </section>`;

    views['lms-theory-m2'] = `<section class="atrak-selection-page" dir="rtl">
      ${backAction('lms-theory','بازگشت به انتخاب مقطع')}
      ${selectionHero('HIGH SCHOOL','انتخاب رشتهٔ متوسطهٔ دوم','رشته را انتخاب کنید تا فقط پایه‌ها و درس‌های متناسب با همان مسیر را ببینید.','۰۲ / ۰۳')}
      <div class="atrak-selection-grid atrak-selection-grid-three">
        ${selectionCard('math','Mathematics','ریاضی و فیزیک','دروس عمومی و تخصصی رشتهٔ ریاضی و فیزیک.','m2-riazi','دهم · یازدهم · دوازدهم')}
        ${selectionCard('atom','Experimental','علوم تجربی','دروس عمومی و تخصصی رشتهٔ علوم تجربی.','m2-tajrobi','دهم · یازدهم · دوازدهم')}
        ${selectionCard('book','Humanities','علوم انسانی','دروس عمومی و تخصصی رشتهٔ علوم انسانی.','m2-ensani','دهم · یازدهم · دوازدهم')}
      </div>
    </section>`;
  }

  /* ─────────────────────────── Exam studio UI ─────────────────────────── */
  const EXAM_BANK_KEY = 'atrak_exam_bank_v1';
  const EXAM_LINKS_KEY = 'atrak_gama_exam_links_v1';
  const EXAM_HISTORY_KEY = 'atrak_exam_history_v1';
  const EXAM_DELETED_KEY = 'atrak_exam_deleted_ids_v2';
  let STATIC_EXAM_BANK = [];
  let STATIC_EXAM_COURSES = [];
  let STATIC_GAMA_LINKS = [];
  let STATIC_EXAM_BANK_READY = false;
  let STATIC_EXAM_BANK_PROMISE = null;
  let STATIC_EXAM_BANK_ERROR = '';
  let STATIC_EXAM_BANK_LOADING = false;
  const SCHOOL_GRADES = [7, 8, 9, 10, 11, 12];
  const SCHOOL_GRADE_OPTIONS = SCHOOL_GRADES.map(grade => `<option value="${grade}" ${grade===7?'selected':''}>پایه ${faNum(grade)}</option>`).join('');
  const GAMA_BY_GRADE = {
    7: { url:'https://gama.ir/exams?base=4&section=2', label:'آزمون‌های پایه هفتم' },
    8: { url:'https://gama.ir/exams?base=9&section=2', label:'آزمون‌های پایه هشتم' },
    9: { url:'https://gama.ir/exams?base=5&section=2', label:'آزمون‌های پایه نهم' },
    10:{ url:'https://gama.ir/exams?base=1168&section=67', label:'آزمون‌های پایه دهم' },
    11:{ url:'https://gama.ir/exams?base=1169&section=67', label:'آزمون‌های پایه یازدهم' },
    12:{ url:'https://gama.ir/exams?base=1170&section=67', label:'آزمون‌های پایه دوازدهم' }
  };
  const FEATURED_GAMA = []; // آزمون قرآن هفتم اکنون کاملاً از بانک داخلی اترک اجرا می‌شود.
  const SUBJECTS = {
    middle:['قرآن','پیام‌های آسمانی','فارسی','ریاضی','علوم','مطالعات اجتماعی','عربی','انگلیسی'],
    math:['فارسی','دین و زندگی','عربی','زبان انگلیسی','ریاضی','فیزیک','هندسه','شیمی','آمار و احتمال','حسابان','گسسته'],
    experimental:['فارسی','دین و زندگی','عربی','زبان انگلیسی','ریاضی','زیست‌شناسی','فیزیک','شیمی','آزمایشگاه علوم تجربی'],
    humanities:['فارسی','علوم و فنون ادبی','دین و زندگی','عربی','زبان انگلیسی','ریاضی و آمار','جغرافیا','تاریخ','جامعه‌شناسی','فلسفه','منطق','اقتصاد'],
    common:['فارسی','نگارش','دین و زندگی','عربی','زبان انگلیسی'],
  };
  const QURAN7_LESSONS = [
    'درس ۱ · ابر و باد و مه و خورشید و فلک در کارند',
    'درس ۲ · هرچه کنی به خود کنی',
    'درس ۳ · با توکل زانوی اشتر ببند',
    'درس ۴ · تو نیکی می‌کن و در دجله انداز که ایزد در بیابانت دهد باز',
    'درس ۵ · ای نماز هم تو، راز و نیاز همه تو',
    'درس ۶ · همه از بهر تو سرگشته و فرمانبردار',
    'درس ۷ · قرآن که پیام آسمانی است، روشنگر راه زندگانی است',
    'درس ۸ · ندایی در زمین و آسمان است که این دنیا برای امتحان است',
    'درس ۹ · اگر مشتاق دیدار خدایی، عمل، شایسته‌تر تا می‌توانی',
    'درس ۱۰ · این خانه با نماز و دعا خو گرفته است',
    'درس ۱۱ · چو یونس از خدا باید طلب کرد',
    'درس ۱۲ · ولایت خدا بود تو را نصیر و رهنما'
  ];
  function gradeOptionsForStage(stage) {
    const grades=stage==='high'?SCHOOL_GRADES.filter(g=>g>=10):SCHOOL_GRADES.filter(g=>g<=9);
    return grades.map(g=>`<option value="${g}">پایه ${faNum(g)}</option>`).join('');
  }
  function updateExamStageOptions() {
    const stage=document.getElementById('examStage')?.value||'middle';
    const grade=document.getElementById('examGrade');
    if(!grade)return;
    const allowed=stage==='high'?[10,11,12]:[7,8,9];
    const previous=Number(grade.value||7);
    grade.innerHTML=gradeOptionsForStage(stage);
    grade.value=String(allowed.includes(previous)?previous:allowed[0]);
  }
  function syncExamModeControls() {
    const mode = document.getElementById('examMode')?.value || 'practice';
    const feedback = document.getElementById('examInstantFeedback');
    const feedbackLabel = feedback && feedback.closest('label');
    const hint = document.getElementById('examModeHint');
    const navigation = document.getElementById('examNavigationMode')?.value || 'free';
    if (feedback) {
      feedback.disabled = mode !== 'practice';
      if (mode !== 'practice') feedback.checked = false;
    }
    if (feedbackLabel) feedbackLabel.classList.toggle('is-disabled', mode !== 'practice');
    if (hint) hint.textContent = mode === 'formal'
      ? (navigation === 'step' ? 'شبیه‌ساز امتحان فعال است: پاسخ‌ها تا پایان نمایش داده نمی‌شوند و پیمایش مرحله‌ای است.' : 'شبیه‌ساز امتحان فعال است: پاسخ درست و توضیح فقط پس از ثبت نهایی نمایش داده می‌شود.')
      : (navigation === 'step' ? 'حالت تمرینی فعال است؛ بازخورد فوری در صورت فعال‌بودن نمایش داده می‌شود، اما امکان پرش و بازگشت بین سؤال‌ها وجود ندارد.' : 'در حالت تمرینی می‌توانی بازخورد بگیری و آزادانه بین سؤال‌ها جابه‌جا شوی.');
  }
  function subjectsForGrade(grade, track) {
    if (Array.isArray(STATIC_EXAM_COURSES) && STATIC_EXAM_COURSES.length) {
      const effectiveTrack = grade <= 9 ? 'general' : (track || 'general');
      const fromCatalog = STATIC_EXAM_COURSES
        .filter(course => Number(course.grade) === Number(grade) && (course.track === 'general' || course.track === effectiveTrack))
        .map(course => String(course.subject).trim());
      const unique = [...new Set(fromCatalog)];
      if (unique.length) return unique;
    }
    if (grade <= 9) return SUBJECTS.middle;
    if (track === 'general') return SUBJECTS.common;
    return SUBJECTS[track] || SUBJECTS.common;
  }
  function questionsForCourse(grade, track, subject) {
    return getBank().filter(q => Number(q.grade) === Number(grade) &&
      (Number(grade) < 10 || !q.track || q.track === 'general' || q.track === track) &&
      normalized(q.subject) === normalized(subject));
  }
  function readJson(key, fallback) {
    try { const parsed = JSON.parse(localStorage.getItem(key) || 'null'); return parsed == null ? fallback : parsed; }
    catch (_) { return fallback; }
  }
  function writeJson(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch (_) { return false; } }
  function getAllBank() {
    const local=readJson(EXAM_BANK_KEY,[]), deleted=new Set(readJson(EXAM_DELETED_KEY,[]));
    const map=new Map();
    // Keep locally authored additions, but let the published school bank remain authoritative
    // when an older local copy happens to reuse the same question id.
    (Array.isArray(local)?local:[]).forEach(q=>{if(q&&q.id&&!deleted.has(q.id))map.set(String(q.id),q);});
    (Array.isArray(STATIC_EXAM_BANK)?STATIC_EXAM_BANK:[]).forEach(q=>{if(q&&q.id&&!deleted.has(q.id))map.set(String(q.id),q);});
    return [...map.values()].filter(q=>q&&String(q.text||'').trim()&&Number(q.grade)>=7&&Number(q.grade)<=12&&String(q.subject||'').trim()&&Array.isArray(q.options)&&q.options.length===4&&Number.isInteger(Number(q.correct))&&Number(q.correct)>=0&&Number(q.correct)<=3);
  }
  function isQuestionApprovedForStudents(question) {
    return !!question && question.verificationStatus === 'approved' &&
      question.publicationStatus === 'published' &&
      String(question.sourceReference || '').trim().length >= 5;
  }
  function getBank() {
    return getAllBank().filter(isQuestionApprovedForStudents);
  }
  function getProjectAssetBases() {
    const bases=[];
    const add=(value)=>{try{const url=new URL(value,location.href);url.search='';url.hash='';if(!url.pathname.endsWith('/'))url.pathname+='/';if(!bases.some(item=>item.href===url.href))bases.push(url);}catch(_){}};
    // Derive the project root from this script, not from the current ?page= route.
    const script=Array.from(document.scripts||[]).find(node=>/atrak-platform-upgrades-v2\.js(?:[?#]|$)/i.test(node.src||''));
    if(script&&script.src){try{add(new URL('../',new URL(script.src,location.href)).href);}catch(_){}}
    const baseTag=document.querySelector('base[href]');if(baseTag)add(baseTag.href);
    add(new URL('./',document.baseURI||location.href).href);
    // GitHub Pages project-site fallback; harmless on custom domains if it does not exist.
    add(new URL('/atrakrahdor/',location.origin).href);
    add(new URL('/',location.origin).href);
    return bases;
  }
  async function fetchProjectJson(relativePath) {
    const candidates=[];
    const seen=new Set();
    const addCandidate=(url)=>{
      try{
        const parsed=new URL(url,location.href);
        parsed.hash='';
        if(!seen.has(parsed.href)){seen.add(parsed.href);candidates.push(parsed);}
      }catch(_){}
    };
    for(const base of getProjectAssetBases()){
      addCandidate(new URL(relativePath,base).href);
      // Compatibility fallback for the earlier ZIP that accidentally wrapped
      // the site files inside an extra atrak_exam_work/ directory.
      if(!String(relativePath).startsWith('atrak_exam_work/')){
        addCandidate(new URL('atrak_exam_work/'+relativePath,base).href);
      }
    }
    const errors=[];
    for(const url of candidates){
      try{
        const response=await fetch(url.href,{cache:'no-store',credentials:'same-origin'});
        if(!response.ok)throw new Error('HTTP '+response.status+' · '+url.pathname);
        const data=await response.json();
        return {data,url:url.href};
      }catch(error){errors.push(String(error&&error.message||error));}
    }
    throw new Error('فایل '+relativePath+' دریافت نشد. مسیرهای بررسی‌شده: '+errors.slice(0,6).join(' | '));
  }
  async function loadStaticQuestionBank() {
    if(STATIC_EXAM_BANK_READY&&STATIC_EXAM_BANK.length)return true;
    if(STATIC_EXAM_BANK_PROMISE)return STATIC_EXAM_BANK_PROMISE;
    STATIC_EXAM_BANK_PROMISE=(async()=>{
      STATIC_EXAM_BANK_ERROR='';
      try{
        // Local-file mode: browsers block fetch('data/*.json') from file:// pages.
        // Prefer the JSON payload embedded in index.html; hosted sites keep the fetch fallback.
        const embeddedBank=document.getElementById('atrakExamBankEmbedded');
        let data;
        if(embeddedBank && embeddedBank.textContent.trim()){
          data=JSON.parse(embeddedBank.textContent);
        }else{
          const loaded=await fetchProjectJson('data/atrak-exam-bank.json');
          data=loaded.data;
        }
        const list=Array.isArray(data)?data:data?.questions;
        const courses=Array.isArray(data?.courses)?data.courses:[];
        if(!Array.isArray(list))throw new Error('ساختار فایل بانک سؤال معتبر نیست.');
        const valid=list.filter(q=>q&&String(q.text||'').trim()&&Number(q.grade)>=7&&Number(q.grade)<=12&&String(q.subject||'').trim()&&Array.isArray(q.options)&&q.options.length===4&&Number.isInteger(Number(q.correct))&&Number(q.correct)>=0&&Number(q.correct)<=3).map((q,i)=>({...q,id:q.id||'static_'+i}));
        if(!valid.length)throw new Error('فایل بانک بارگذاری شد اما سؤال معتبر نداشت.');
        STATIC_EXAM_COURSES=courses.filter(c=>c&&Number(c.grade)>=7&&Number(c.grade)<=12&&String(c.subject||'').trim()&&['general','math','experimental','humanities'].includes(c.track||'general'));
        STATIC_EXAM_BANK=valid;
        STATIC_EXAM_BANK_READY=true;
      }catch(error){
        STATIC_EXAM_BANK=[];
        STATIC_EXAM_COURSES=[];
        STATIC_EXAM_BANK_READY=false;
        STATIC_EXAM_BANK_ERROR=String(error&&error.message||error||'خطای نامشخص');
        return false;
      }
      try{
        const embeddedLinks=document.getElementById('atrakGamaLinksEmbedded');
        let data;
        if(embeddedLinks && embeddedLinks.textContent.trim()){
          data=JSON.parse(embeddedLinks.textContent);
        }else{
          const loaded=await fetchProjectJson('data/atrak-gama-exam-links.json');
          data=loaded.data;
        }
        const list=Array.isArray(data)?data:data?.links;
        if(Array.isArray(list))STATIC_GAMA_LINKS=list.filter(x=>x&&x.title&&x.subject&&x.url&&Number(x.grade)>=7&&Number(x.grade)<=12&&/^https:\/\/(?:[a-z0-9-]+\.)?gama\.ir\//i.test(String(x.url)));
      }catch(_){STATIC_GAMA_LINKS=[];}
      return true;
    })();
    try{return await STATIC_EXAM_BANK_PROMISE;}
    finally{STATIC_EXAM_BANK_PROMISE=null;}
  }
  function setExamBankLoading(loading,message) {
    STATIC_EXAM_BANK_LOADING=!!loading;
    const button=document.querySelector('[data-exam-action="start"]');
    const status=document.getElementById('examBuildStatus');
    if(button){button.disabled=!!loading;button.setAttribute('aria-busy',String(!!loading));}
    if(status&&message)status.textContent=message;
  }
  function currentGrade() { const el=document.getElementById('examGrade'); return el ? Number(el.value || 7) : 7; }
  function renderGama() {
    const target=document.getElementById('examGamaResults'); if(!target) return;
    const grade=Number(document.getElementById('gamaGradeFilter')?.value || 7);
    const base=GAMA_BY_GRADE[grade] || GAMA_BY_GRADE[7];
    const selectedSubject=document.getElementById('gamaSubjectFilter')?.value||'';
    const search=normalized(document.getElementById('gamaSearchInput')?.value||'');
    const custom=[...STATIC_GAMA_LINKS,...readJson(EXAM_LINKS_KEY,[])].filter(x=>Number(x.grade)===grade && (!selectedSubject || String(x.subject).toLowerCase()===selectedSubject.toLowerCase()));
    const featured=FEATURED_GAMA.filter(x=>x.grade===grade && (!selectedSubject || String(x.subject).toLowerCase()===selectedSubject.toLowerCase()));
    const items=[...featured,...custom].filter(x=>!search || normalized(x.title+' '+x.subject+' '+(x.difficulty||'')).includes(search));
    const count=document.getElementById('examGamaCount'); if(count) count.textContent=faNum(items.length);
    const sub=document.getElementById('examGamaFilteredCaption'); if(sub) sub.textContent=`${faNum(grade)} · ${selectedSubject||'همهٔ درس‌ها'}${search?' · نتیجهٔ جست‌وجو':''}`;
    target.innerHTML=`<div class="atrak-exam-gama-main">
      <div class="atrak-exam-gama-card"><div class="atrak-exam-gama-brand"><span class="atrak-exam-gama-mark">G</span><div><strong>بانک آزمون‌های گاما</strong><small>آزمون‌های پایهٔ ${faNum(grade)} · ورود مستقیم به فهرست رسمی</small></div></div><p>آزمون‌ها در گاما میزبانی می‌شوند. با انتخاب پایه و جست‌وجوی درس، آزمون منتخب را پیدا کنید یا همهٔ آزمون‌های همین پایه را در گاما ببینید.</p><a class="atrak-exam-button is-primary" href="${escapeHtml(base.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(base.label)} ${svg('external')}</a></div>
      <div class="atrak-exam-gama-note"><strong>راهنمای دسترسی</strong><p>پیوندهای منتخب مدرسه در همین صفحه نمایش داده می‌شوند؛ محتوای اصلی آزمون در گاما باقی می‌ماند. برای اضافه‌کردن پیوند جدید، مدیر یا دبیر می‌تواند از بخش مدیریت استفاده کند.</p><div class="atrak-exam-gama-note-stat"><b>${faNum(items.length)}</b><span>آزمون منتخب با فیلتر فعلی</span></div></div>
    </div>
    ${items.length ? `<div class="atrak-exam-gama-list"><div class="atrak-exam-list-heading"><h3>آزمون‌های منتخب این پایه</h3><span>${faNum(items.length)} مورد</span></div>${items.map((item,index)=>`<article class="atrak-external-exam"><div class="atrak-external-exam-index">${faNum(index+1)}</div><div class="atrak-external-exam-copy"><span class="atrak-exam-pill">${escapeHtml(item.subject)}</span><h4>${escapeHtml(item.title)}</h4><p>${item.questions ? faNum(item.questions)+' سؤال · '+faNum(item.minutes)+' دقیقه · '+escapeHtml(item.difficulty) : 'پیوند ثبت‌شده برای این پایه'}</p><small>${escapeHtml(item.date || '')}</small>${item.note?`<small class="atrak-external-exam-note">${escapeHtml(item.note)}</small>`:''}</div><a href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" aria-label="باز کردن آزمون در گاما">${svg('external')}</a></article>`).join('')}</div>` : `<div class="atrak-exam-empty"><strong>${search?'آزمونی با این عبارت پیدا نشد.':'برای این فیلتر هنوز آزمون منتخب ثبت نشده است.'}</strong><p>عبارت جست‌وجو یا درس را تغییر دهید، یا فهرست رسمی همین پایه را در گاما باز کنید.</p></div>`}`;
  }
  function renderHistory() {
    const root=document.getElementById('examHistoryList'); if(!root) return;
    const items=readJson(EXAM_HISTORY_KEY,[]);
    const completed=items.filter(x=>x.percent!=null && Number.isFinite(Number(x.percent)));
    const average=completed.length?completed.reduce((sum,x)=>sum+Number(x.percent),0)/completed.length:null;
    const avg=document.getElementById('examHistoryAverage'); if(avg) avg.textContent=average==null?'—':faNum(Math.round(average))+'٪';
    const best=document.getElementById('examHistoryBest'); if(best) best.textContent=completed.length?faNum(Math.round(Math.max(...completed.map(x=>Number(x.percent)))))+'٪':'—';
    const count=document.getElementById('examHistoryCount'); if(count) count.textContent=faNum(items.length);
    root.innerHTML=items.length ? items.slice(0,12).map(x=>`<article class="atrak-exam-history-item"><div class="atrak-exam-history-icon">${svg('trophy')}</div><div class="atrak-exam-history-copy"><strong>${escapeHtml(x.title)}</strong><small>${escapeHtml(x.date)} · پایه ${faNum(x.grade)} · ${escapeHtml(x.subject)}</small></div><b>${x.percent==null?'در انتظار بررسی':faNum(Math.round(x.percent))+'٪'}</b></article>`).join('') : '<div class="atrak-exam-empty"><strong>هنوز کارنامه‌ای ثبت نشده است.</strong><p>پس از تکمیل اولین آزمون داخلی، نتیجه و روند عملکرد شما در همین بخش نمایش داده می‌شود.</p></div>';
  }
  function updateExamOverview() {
    const bank=getBank();
    const bankCount=bank.length;
    const courseKeys=new Set(bank.map(q=>[q.grade,q.track||'general',q.subject].join('|')));
    const history=readJson(EXAM_HISTORY_KEY,[]);
    const values={examMetricBank:bankCount,examMetricGama:courseKeys.size,examMetricHistory:history.length};
    Object.entries(values).forEach(([id,value])=>{const el=document.getElementById(id);if(el)el.textContent=faNum(value);});
    const status=document.getElementById('examMetricBankStatus');if(status)status.textContent=bankCount?'پرسش تأییدشده برای دانش‌آموزان':(STATIC_EXAM_BANK_READY && getAllBank().length?'در انتظار تطبیق با کتاب درسی':'بانک تأییدشده هنوز خالی است');
    const courseStatus=document.getElementById('examMetricCourseStatus');if(courseStatus)courseStatus.textContent=`از ${faNum(STATIC_EXAM_COURSES.length||100)} عنوان درسی`;
    const historyNote=document.getElementById('examMetricHistoryStatus');if(historyNote)historyNote.textContent=history.length?'نتایج ذخیره‌شده در این مرورگر':'پس از اولین آزمون فعال می‌شود';
  }
  function getBuilderFilters() {
    const grade=Number(document.getElementById('examGrade')?.value||7);
    const track=document.getElementById('examTrack')?.value||'general';
    const subject=(document.getElementById('examSubject')?.value||'').trim();
    const chapter=(document.getElementById('examChapter')?.value||'').trim();
    const term=document.getElementById('examTerm')?.value||'practice';
    const difficulty=document.getElementById('examDifficulty')?.value||'all';
    const questionType=document.getElementById('examQuestionType')?.value||'all';
    return {grade,track,subject,chapter,term,difficulty,questionType};
  }
  function getMatchingBank(filters,relax) {
    const f=filters||getBuilderFilters();const opts=relax||{};
    return getBank().filter(q=>{
      const sameGrade=Number(q.grade)===Number(f.grade);
      const sameTrack=Number(f.grade)<10 || !q.track || q.track==='general' || q.track===f.track;
      const sameSubject=!f.subject || normalized(q.subject)===normalized(f.subject);
      const sameChapter=opts.ignoreChapter || !f.chapter || normalized(q.chapter||'مرور کل کتاب')===normalized(f.chapter);
      const sameTerm=!f.term || !q.term || normalized(q.term)===normalized(f.term);
      const sameDifficulty=opts.ignoreDifficulty || f.difficulty==='all' || q.difficulty===f.difficulty;
      const isChoice=Array.isArray(q.options)&&q.options.length===4;
      const isWritten=!Array.isArray(q.options)||q.options.length===0;
      const sameType=f.questionType==='all' || (f.questionType==='choice'&&isChoice) || (f.questionType==='written'&&isWritten);
      return sameGrade&&sameTrack&&sameSubject&&sameChapter&&sameTerm&&sameDifficulty&&sameType;
    });
  }
  function getBestMatchingBank(filters) {
    const f=filters||getBuilderFilters();
    const exact=getMatchingBank(f);
    if(exact.length)return {questions:exact,relaxed:[]};
    if(f.difficulty!=='all'){
      const anyDifficulty=getMatchingBank(f,{ignoreDifficulty:true});
      if(anyDifficulty.length)return {questions:anyDifficulty,relaxed:['difficulty']};
    }
    if(f.chapter){
      const anyChapter=getMatchingBank(f,{ignoreChapter:true});
      if(anyChapter.length)return {questions:anyChapter,relaxed:['chapter']};
    }
    if(f.chapter&&f.difficulty!=='all'){
      const wholeCourse=getMatchingBank(f,{ignoreChapter:true,ignoreDifficulty:true});
      if(wholeCourse.length)return {questions:wholeCourse,relaxed:['chapter','difficulty']};
    }
    return {questions:[],relaxed:[]};
  }
  function updateExamBuilderPreview() {
    if(!document.getElementById('atrakExamStudio'))return;
    const f=getBuilderFilters();
    const result=STATIC_EXAM_BANK_READY?getBestMatchingBank(f):{questions:[],relaxed:[]};
    const matches=result.questions;
    const exactMatches=STATIC_EXAM_BANK_READY?getMatchingBank(f):[];
    const countSelect=document.getElementById('examCount');
    if(countSelect){
      const previous=Number(countSelect.value||10);
      const available=matches.length;
      const candidates=[5,10,15,20,25,30,35,40].filter(value=>value<=available);
      if(available>0&&!candidates.includes(available))candidates.push(available);
      const supported=candidates.length?candidates:[5,10];
      countSelect.innerHTML=supported.map(value=>`<option value="${value}">${faNum(value)} سؤال</option>`).join('');
      countSelect.value=String(supported.includes(previous)?previous:(supported.includes(10)?10:supported[supported.length-1]));
    }
    const requested=Math.max(1,Math.min(40,Number(countSelect?.value||10)));
    const rawMinutes=Number(document.getElementById('examMinutes')?.value||0);const minutes=Math.max(0,Math.min(180,Number.isFinite(rawMinutes)?rawMinutes:20));
    const labels={general:'دروس عمومی / مشترک',math:'ریاضی و فیزیک',experimental:'علوم تجربی',humanities:'علوم انسانی'};
    const put=(id,value)=>{const el=document.getElementById(id);if(el)el.textContent=value;};
    put('examPreviewGrade','پایه '+faNum(f.grade)+(f.grade>=10?' · '+(labels[f.track]||'رشته انتخاب نشده'):''));
    put('examPreviewSubject',f.subject||'همهٔ درس‌ها');
    put('examPreviewChapter',f.chapter||'تمام محدوده‌ها');
    put('examPreviewCount',STATIC_EXAM_BANK_READY?faNum(Math.min(requested,matches.length))+' / '+faNum(requested):'— / '+faNum(requested));
    put('examPreviewTime',minutes?faNum(minutes)+' دقیقه':'بدون محدودیت');
    put('examPreviewMode',(document.getElementById('examMode')?.value||'practice')==='formal'?'شبیه‌ساز امتحان':'تمرینی');
    put('examPreviewNavigation',(document.getElementById('examNavigationMode')?.value||'free')==='step'?'مرحله‌ای':'آزاد');
    put('examCoverageCount',STATIC_EXAM_BANK_READY?faNum(matches.length):'…');
    put('examCoverageRequested',faNum(requested));
    const bar=document.getElementById('examCoverageBar');if(bar)bar.style.width=STATIC_EXAM_BANK_READY?Math.min(100,matches.length/requested*100)+'%':'12%';
    const note=document.getElementById('examPreviewNote');
    if(note){
      if(!STATIC_EXAM_BANK_READY)note.textContent=STATIC_EXAM_BANK_ERROR?'بارگذاری بانک سؤال ناموفق بود؛ مسیر انتشار فایل بانک را بررسی کنید.':'بانک سؤال در حال بارگذاری است…';
      else if(!matches.length && getAllBank().length && getBank().length===0)note.textContent='محتوای اولیهٔ بانک هنوز با فایل کتاب‌های درسی تطبیق و تأیید نهایی نشده است؛ برای جلوگیری از نمایش پرسش حدسی، آزمون تا تأیید منبع کتاب فعال نمی‌شود.';
      else if(!matches.length)note.textContent='برای این پایه، رشته و درس هنوز سؤال تأییدشده‌ای پیدا نشد. ابتدا پایه، رشته و نام درس را بررسی کنید.';
      else if(result.relaxed.includes('difficulty'))note.textContent=`در سطح دشواری انتخابی سؤال کافی نبود؛ ${faNum(matches.length)} سؤال از همین درس و محدوده با همهٔ سطح‌ها در دسترس است.`;
      else if(result.relaxed.includes('chapter'))note.textContent=`در محدودهٔ انتخابی سؤال ثبت نشده؛ ${faNum(matches.length)} سؤال از کل کتاب همین درس در دسترس است.`;
      else if(matches.length<requested)note.textContent=`در این محدوده ${faNum(matches.length)} سؤال موجود است؛ آزمون با همین تعداد سؤال ساخته می‌شود.`;
      else note.textContent='سؤال‌های آماده برای این محدوده پیدا شد. با زدن دکمهٔ «شروع آزمون» آزمون ساخته می‌شود؛ تا آن زمان در صفحهٔ انتخاب باقی می‌مانید.';
    }
    const start=document.querySelector('[data-exam-action="start"]');
    if(start){start.classList.toggle('is-ready',matches.length>0);start.setAttribute('aria-describedby','examBuildStatus');start.disabled=STATIC_EXAM_BANK_LOADING;start.setAttribute('aria-busy',String(STATIC_EXAM_BANK_LOADING));}
    return matches;
  }
  function renderBankAdmin() {
    const root=document.getElementById('examBankOverview'); if(!root) return;
    const all=getAllBank();
    const bank=all.filter(isQuestionApprovedForStudents);
    const pending=all.filter(q=>!isQuestionApprovedForStudents(q));
    const courses=new Set(bank.map(q=>[q.grade,q.track||'general',q.subject].join('|')));
    const rows=[...pending.slice(-4).reverse().map(q=>`<div class="atrak-exam-bank-row is-pending"><span>${escapeHtml(q.subject)} · پایه ${faNum(q.grade)} · در انتظار بررسی</span><strong>${escapeHtml(q.text.slice(0,90))}${q.text.length>90?'…':''}</strong><button type="button" data-exam-action="delete-question" data-question-id="${escapeHtml(q.id)}" aria-label="حذف پیش‌نویس سؤال">حذف</button></div>`),...bank.slice(-2).reverse().map(q=>`<div class="atrak-exam-bank-row"><span>${escapeHtml(q.subject)} · پایه ${faNum(q.grade)} · منتشرشده</span><strong>${escapeHtml(q.text.slice(0,90))}${q.text.length>90?'…':''}</strong><button type="button" data-exam-action="delete-question" data-question-id="${escapeHtml(q.id)}" aria-label="حذف سؤال">حذف</button></div>`)];
    root.innerHTML=`<div class="atrak-exam-bank-stats"><strong>${faNum(bank.length)} سؤال تأییدشده</strong><span>${faNum(pending.length)} پرسش در انتظار تطبیق با منبع کتاب · ${faNum(courses.size)} عنوان درسی منتشرشده</span></div><div class="atrak-exam-bank-list">${rows.join('') || '<p class="atrak-exam-empty">هنوز پرسشی ثبت نشده است. ابتدا کتاب درسی منبع را بررسی کنید و سپس پرسش را همراه با مرجع دقیق ثبت کنید.</p>'}</div>`;
  }
  function isAdminSession(){try{return typeof state!=='undefined' && !!state && state.isAdmin===true;}catch(_){return false;}}
  function syncExamAdminTools(){const allowed=isAdminSession();document.querySelectorAll('[data-exam-admin-only]').forEach(el=>{el.hidden=!allowed;});}
  function initExamCenter() {
    const root=document.getElementById('atrakExamStudio'); if(!root || root.dataset.initialized==='true') {syncExamAdminTools();return;}
    root.dataset.initialized='true';
    syncExamAdminTools();updateExamStageOptions();updateSubjectHints();syncExamModeControls();
    renderGama(); renderHistory(); renderBankAdmin(); updateExamOverview();
    setExamBankLoading(true,'بانک سؤال در حال بارگذاری است؛ دکمهٔ شروع تا آماده‌شدن بانک غیرفعال می‌ماند.');
    updateExamBuilderPreview();
    loadStaticQuestionBank().then(loaded=>{
      setExamBankLoading(false,loaded?'بانک سؤال با موفقیت بارگذاری شد؛ درس و محدودهٔ موردنظر را انتخاب کنید.':'بارگذاری بانک سؤال انجام نشد. '+(STATIC_EXAM_BANK_ERROR||'فایل data/atrak-exam-bank.json در دسترس نیست.')+' برای تلاش دوباره دکمهٔ شروع را بزنید.');
      updateExamStageOptions();updateSubjectHints();renderGama();renderBankAdmin();renderHistory();updateExamOverview();applyPendingExamContext();updateExamBuilderPreview();
      const count=document.getElementById('examBankCount');if(count)count.textContent=faNum(getBank().length);
    });
  }

  const examTemplate = `<section id="atrakExamStudio" class="atrak-exam-studio" dir="rtl">
    <header class="atrak-exam-hero">
      <div class="atrak-exam-hero-copy">
        <span class="atrak-exam-eyebrow">ATRAK · ASSESSMENT & LEARNING ANALYTICS</span>
        <h1>مرکز سنجش و آزمون اترک</h1>
        <p>آزمون را هوشمندانه انتخاب کنید، با شرایط استاندارد پاسخ دهید و نتیجه را با گزارش دقیق بررسی کنید.</p>
        <div class="atrak-exam-hero-tags"><span>${svg('test')} بانک سؤال اختصاصی اترک</span><span>${svg('file')} آزمون‌ساز داخلی</span><span>${svg('trophy')} کارنامه و تحلیل</span></div>
      </div>
      <div class="atrak-exam-hero-art" aria-hidden="true"><div class="atrak-exam-orbit orbit-one"></div><div class="atrak-exam-orbit orbit-two"></div><div class="atrak-exam-art-card"><span>ATRAK</span><strong>EX</strong><small>ASSESSMENT STUDIO</small></div><i class="atrak-exam-art-dot dot-one"></i><i class="atrak-exam-art-dot dot-two"></i></div>
    </header>
    <div class="atrak-exam-metrics" aria-label="نمای کلی مرکز آزمون">
      <article class="atrak-exam-metric"><span class="atrak-exam-metric-icon is-bank">${svg('file')}</span><div><small>بانک سؤال مدرسه</small><strong id="examMetricBank">${faNum(getBank().length)}</strong><em id="examMetricBankStatus">سؤال ثبت‌شده</em></div></article>
      <article class="atrak-exam-metric"><span class="atrak-exam-metric-icon is-gama">${svg('external')}</span><div><small>درس‌های دارای بانک</small><strong id="examMetricGama">۰</strong><em id="examMetricCourseStatus">عنوان درسی فعال</em></div></article>
      <article class="atrak-exam-metric"><span class="atrak-exam-metric-icon is-history">${svg('clock')}</span><div><small>آزمون‌های انجام‌شده</small><strong id="examMetricHistory">${faNum(readJson(EXAM_HISTORY_KEY,[]).length)}</strong><em id="examMetricHistoryStatus">در همین مرورگر</em></div></article>
      <article class="atrak-exam-metric"><span class="atrak-exam-metric-icon is-grades">${svg('school')}</span><div><small>پوشش تحصیلی</small><strong>۶</strong><em>پایه‌های ۷ تا ۱۲</em></div></article>
    </div>
    <nav class="atrak-exam-tabs" role="tablist" aria-label="بخش‌های مرکز آزمون">
      <button type="button" data-exam-tab="gama" role="tab" aria-selected="false">${svg('external')} منابع بیرونی (اختیاری)</button>
      <button type="button" class="is-active" data-exam-tab="builder" role="tab" aria-selected="true">${svg('file')} آزمون‌های اترک</button>
      <button type="button" data-exam-tab="history" role="tab" aria-selected="false">${svg('trophy')} کارنامه‌های من</button>
    </nav>
    <section class="atrak-exam-panel" data-exam-panel="gama" role="tabpanel" hidden>
      <div class="atrak-exam-panel-heading"><div><span>CURATED EXTERNAL EXAMS</span><h2>منابع آزمون بیرونی (اختیاری)</h2><p>این بخش فقط برای منابع تکمیلی است؛ همهٔ آزمون‌های داخلی از بانک سؤال خود اترک ساخته می‌شوند و برای شرکت در آزمون نیازی به خروج از سایت نیست. متن و کلید سؤال‌های گاما در صفحهٔ عمومی قابل مشاهده نیست و پیوند آزمون در همان منبع باز می‌شود.</p></div><div class="atrak-exam-source-mark"><b>G</b><span>GAMA<br><small>منبع بیرونی</small></span></div></div>
      <div class="atrak-exam-gama-toolbar">
        <label class="atrak-exam-filter">پایهٔ تحصیلی<select id="gamaGradeFilter">${SCHOOL_GRADE_OPTIONS}</select></label>
        <label class="atrak-exam-filter">درس<select id="gamaSubjectFilter"><option value="">همهٔ درس‌های اترک</option>${[...new Set([...SUBJECTS.middle,...SUBJECTS.math,...SUBJECTS.experimental,...SUBJECTS.humanities,...SUBJECTS.common])].map(x=>`<option value="${escapeHtml(x)}">${escapeHtml(x)}</option>`).join('')}</select></label>
        <label class="atrak-exam-filter atrak-exam-search">جست‌وجوی آزمون<div>${svg('file')}<input id="gamaSearchInput" type="search" placeholder="نام درس یا آزمون…" autocomplete="off"></div></label>
        <div class="atrak-exam-gama-count"><strong id="examGamaCount">${faNum(FEATURED_GAMA.length)}</strong><span>آزمون منتخب</span><small id="examGamaFilteredCaption">پایه هفتم · همهٔ درس‌ها</small></div>
      </div>
      <div id="examGamaResults" aria-live="polite"></div>
      <details class="atrak-exam-manager" data-exam-admin-only hidden><summary>مدیریت لینک‌های آزمون مجاز</summary><div class="atrak-exam-manager-grid"><label>عنوان آزمون<input id="gamaCustomTitle" type="text" placeholder="مثلاً آزمون نوبت اول ریاضی هفتم"></label><label>پایه<select id="gamaCustomGrade">${SCHOOL_GRADES.map(grade=>`<option value="${grade}">پایه ${faNum(grade)}</option>`).join('')}</select></label><label>نام درس<input id="gamaCustomSubject" type="text" placeholder="ریاضی"></label><label class="span-2">پیوند آزمون در گاما<input id="gamaCustomUrl" type="url" inputmode="url" placeholder="https://gama.ir/exams/…"></label><button type="button" class="atrak-exam-button is-primary" data-exam-action="add-gama-link">ثبت پیوند ${svg('arrow')}</button></div><p class="atrak-exam-manager-note">فقط لینک آزمون‌هایی را وارد کنید که دبیر یا مدیر اجازهٔ اشتراک‌گذاری آن را دارد. سؤال‌ها و اجرای آزمون در گاما باقی می‌مانند.</p></details>
    </section>
    <section class="atrak-exam-panel is-active" data-exam-panel="builder" role="tabpanel">
      <div class="atrak-exam-panel-heading"><div><span>BUILD YOUR OWN ASSESSMENT</span><h2>انتخاب مسیر آزمون</h2><p>ابتدا مقطع و پایه را مشخص کنید؛ سپس رشته، درس و محدودهٔ کتاب را انتخاب کنید. هیچ آزمونی خودکار باز نمی‌شود و شروع آزمون فقط پس از انتخاب شما انجام خواهد شد.</p></div><span class="atrak-exam-local-badge">${svg('school')} بانک محلی اترک</span></div>
      <div class="atrak-exam-builder-grid">
        <div class="atrak-exam-form-card">
          <div class="atrak-exam-form-section-title"><b>۰۱</b><div><strong>محدودهٔ آموزشی</strong><small>مقطع ← پایه ← رشته (در متوسطهٔ دوم) ← درس ← محدودهٔ کتاب</small></div></div>
          <div class="atrak-exam-fields">
            <label>مقطع تحصیلی<select id="examStage"><option value="middle" selected>متوسطهٔ اول</option><option value="high">متوسطهٔ دوم</option></select></label>
            <label>پایهٔ تحصیلی<select id="examGrade">${gradeOptionsForStage('middle')}</select></label>
            <label id="examTrackLabel" hidden>رشتهٔ تحصیلی<select id="examTrack"><option value="general">دروس عمومی / مشترک</option><option value="math">ریاضی و فیزیک</option><option value="experimental">علوم تجربی</option><option value="humanities">علوم انسانی</option></select></label>
            <label class="span-2">درس<select id="examSubject"><option value="قرآن" selected>قرآن</option></select></label>
            <label class="span-2">درس یا فصل کتاب<select id="examChapter"><option value="">همهٔ درس‌ها</option></select></label>
            <p class="atrak-exam-selection-hint span-2" id="examSelectionHint" aria-live="polite">پایه، رشته و درس را انتخاب کنید؛ تعداد سؤال‌های موجود در بانک داخلی همان درس به‌صورت زنده نمایش داده می‌شود.</p><p class="atrak-exam-source-note span-2">فهرست درس‌ها مسیر سازمان‌دهی بانک آموزشی اترک را نشان می‌دهد. هر پرسش فقط پس از تطبیق صورت سؤال، گزینه‌ها و پاسخ با نسخهٔ مشخص کتاب درسی و ثبت مرجع دقیق منتشر می‌شود؛ پرسش‌های در انتظار بررسی برای دانش‌آموزان فعال نیستند.</p>
            <label>نوع آزمون<select id="examTerm"><option value="practice">تمرینی / متن کتاب</option></select></label>
            <label>سطح دشواری<select id="examDifficulty"><option value="all">همهٔ سطح‌ها</option><option value="easy">آسان</option><option value="medium">متوسط</option><option value="hard">دشوار</option></select></label>
            <label>نوع سؤال<select id="examQuestionType"><option value="choice">چهارگزینه‌ای</option></select></label>
            <label>الگوی اجرا<select id="examMode"><option value="practice" selected>تمرینی · بازخورد هنگام پاسخ</option><option value="formal">شبیه‌ساز امتحان · نتیجه در پایان</option></select></label>
            <label>شیوهٔ پیمایش<select id="examNavigationMode"><option value="free" selected>آزاد · رفت‌وآمد بین سؤال‌ها</option><option value="step">مرحله‌ای · بدون پرش و بازگشت</option></select></label>
            <label>تعداد سؤال<select id="examCount"><option value="5">۵ سؤال</option><option value="10" selected>۱۰ سؤال</option></select></label>
            <label>مدت آزمون (دقیقه؛ صفر = بدون محدودیت)<input id="examMinutes" type="number" min="0" max="180" value="20" inputmode="numeric"></label>
          </div>
          <div class="atrak-exam-form-section-title"><b>۰۲</b><div><strong>الگوی سریع آزمون</strong><small>تنظیم یک‌مرحله‌ای تعداد و زمان</small></div></div>
          <div class="atrak-exam-presets"><button type="button" data-exam-preset="quick">مرور سریع <b>۵ سؤال · ۱۰ دقیقه</b></button><button type="button" data-exam-preset="standard">استاندارد <b>۱۰ سؤال · ۲۰ دقیقه</b></button><button type="button" data-exam-preset="deep">جمع‌بندی <b>۱۵ سؤال · ۳۰ دقیقه</b></button></div>
          <div class="atrak-exam-form-section-title"><b>۰۳</b><div><strong>قواعد اجرا و تصحیح</strong><small>کنترل تجربهٔ آزمون</small></div></div>
          <div class="atrak-exam-switches"><label><input id="examShuffle" type="checkbox" checked><span>ترتیب تصادفی سؤال‌ها</span></label><label><input id="examInstantFeedback" type="checkbox"><span>بازخورد پس از هر پاسخ</span></label><label><input id="examReview" type="checkbox" checked><span>نمایش پاسخ تشریحی در پایان</span></label><label><input id="examNegative" type="checkbox"><span>نمرهٔ منفی یک‌چهارم</span></label></div><p id="examModeHint" class="atrak-exam-mode-hint" aria-live="polite">در حالت تمرینی می‌توانی بازخورد بگیری و آزادانه بین سؤال‌ها جابه‌جا شوی.</p>
          <button class="atrak-exam-button is-primary atrak-exam-start" type="button" data-exam-action="start">بررسی بانک و شروع آزمون ${svg('arrow')}</button><p id="examBuildStatus" class="atrak-exam-status" role="status">ابتدا محدودهٔ آموزشی را انتخاب کنید؛ تعداد سؤال‌های موجود در کنار فرم محاسبه می‌شود.</p>
        </div>
        <aside class="atrak-exam-side-card atrak-exam-preview-card"><div class="atrak-exam-preview-head"><span class="atrak-exam-side-icon">${svg('test')}</span><div><small>LIVE EXAM PREVIEW</small><h3>پیش‌نمایش آزمون</h3></div></div><strong class="atrak-exam-preview-grade" id="examPreviewGrade">پایه هفتم</strong><div class="atrak-exam-preview-subject" id="examPreviewSubject">همهٔ درس‌ها</div><dl class="atrak-exam-preview-details"><div><dt>محدوده</dt><dd id="examPreviewChapter">تمام محدوده‌ها</dd></div><div><dt>تعداد / زمان</dt><dd><span id="examPreviewCount">۰ / ۱۰</span> · <span id="examPreviewTime">۲۰ دقیقه</span></dd></div><div><dt>الگوی اجرا</dt><dd id="examPreviewMode">تمرینی</dd></div><div><dt>پیمایش</dt><dd id="examPreviewNavigation">آزاد</dd></div></dl><div class="atrak-exam-coverage"><div><span>سؤال‌های قابل استفاده با فیلتر</span><strong><b id="examCoverageCount">۰</b> از <i id="examCoverageRequested">۱۰</i></strong></div><div class="atrak-exam-coverage-track"><span id="examCoverageBar"></span></div></div><p id="examPreviewNote" class="atrak-exam-preview-note">بانک سؤال هنوز بررسی نشده است.</p><div class="atrak-exam-preview-bank"><span>کل سؤال‌های بانک مدرسه</span><strong id="examBankCount">${faNum(getBank().length)}</strong></div></aside>
      </div>
      <details class="atrak-exam-manager" data-exam-admin-only hidden><summary>مدیریت بانک سؤال مدرسه</summary><div class="atrak-exam-manager-grid"><label>پایه<select id="bankGrade">${SCHOOL_GRADE_OPTIONS}</select></label><label>درس<input id="bankSubject" type="text" placeholder="مثلاً قرآن"></label><label>رشته (برای پایه‌های ۱۰ تا ۱۲)<select id="bankTrack"><option value="general">عمومی / مشترک</option><option value="math">ریاضی و فیزیک</option><option value="experimental">علوم تجربی</option><option value="humanities">علوم انسانی</option></select></label><label>فصل / درس<input id="bankChapter" type="text" placeholder="مثلاً درس ۲"></label><label>نوبت<select id="bankTerm"><option value="practice">تمرینی / متن کتاب</option><option value="first">نوبت اول</option><option value="second">نوبت دوم</option><option value="final">جامع</option></select></label><label>سطح<select id="bankDifficulty"><option value="easy">آسان</option><option value="medium" selected>متوسط</option><option value="hard">دشوار</option></select></label><label class="span-2">صورت سؤال<textarea id="bankQuestionText" rows="3" placeholder="متن کامل سؤال را وارد کنید…"></textarea></label><label class="span-2">گزینه‌ها (هر گزینه را در یک خط وارد کنید)<textarea id="bankOptions" rows="4" placeholder="گزینه اول&#10;گزینه دوم&#10;گزینه سوم&#10;گزینه چهارم"></textarea></label><label>پاسخ صحیح<input id="bankCorrect" type="text" placeholder="شماره گزینهٔ صحیح (۱ تا ۴)"></label><label>بارم<input id="bankPoints" type="number" min="0.25" max="20" step="0.25" value="1"></label><label class="span-2">توضیح پاسخ<textarea id="bankExplanation" rows="2" placeholder="توضیح کوتاه برای پاسخ صحیح (اختیاری)"></textarea></label><label class="span-2">مرجع دقیق کتاب<input id="bankSourceReference" type="text" placeholder="نام کتاب، سال چاپ، شماره صفحه یا درس"></label><label class="span-2"><input id="bankQuestionVerified" type="checkbox"> متن سؤال و پاسخ را با کتاب درسی مرجع تطبیق داده‌ام و انتشار آن را تأیید می‌کنم.</label><button type="button" class="atrak-exam-button is-primary" data-exam-action="add-question">افزودن سؤال به بانک</button></div><div class="atrak-exam-manager-tools"><label class="atrak-exam-file-button">ورود بانک سؤال JSON<input id="examBankImport" type="file" accept="application/json,.json" hidden></label><button type="button" class="atrak-exam-button is-quiet" data-exam-action="export-bank">خروجی گرفتن از بانک سؤال</button><button type="button" class="atrak-exam-button is-quiet" data-exam-action="export-gama">خروجی پیوندهای گاما</button></div><div id="examBankOverview"></div><p class="atrak-exam-manager-note">پرسش‌ها فقط زمانی برای دانش‌آموزان منتشر می‌شوند که مرجع دقیق کتاب ثبت شده و وضعیت تأیید منبع و انتشار در دادهٔ JSON مشخص باشد. پرسش‌های قدیمی این بسته تا زمان تطبیق با کتاب‌ها پیش‌نویس هستند. تغییرات دستی در همین مرورگر ذخیره می‌شوند؛ برای انتشار عمومی، خروجی پرسش‌های تأییدشده را دریافت و فایل data/atrak-exam-bank.json را در مخزن به‌روزرسانی کنید.</p></details>
    </section>
    <section class="atrak-exam-panel" data-exam-panel="history" role="tabpanel" hidden><div class="atrak-exam-panel-heading"><div><span>PERSONAL RESULTS</span><h2>کارنامه و روند عملکرد</h2><p>نتایج آزمون‌های داخلی که در همین مرورگر انجام داده‌اید.</p></div></div><div class="atrak-exam-history-metrics"><article><small>آزمون‌های ثبت‌شده</small><strong id="examHistoryCount">۰</strong></article><article><small>میانگین درصد</small><strong id="examHistoryAverage">—</strong></article><article><small>بهترین نتیجه</small><strong id="examHistoryBest">—</strong></article></div><div id="examHistoryList"></div><p class="atrak-exam-manager-note">کارنامه‌ها فقط روی همین مرورگر ذخیره می‌شوند و برای دبیر یا دستگاه دیگر ارسال نمی‌شوند.</p></section>
    <section id="examRunnerHost" class="atrak-exam-runner-host" hidden></section>
  </section>`;
  if (typeof views === 'object' && views) views['exam-center'] = examTemplate;

  let attempt = null;
  let timerId = null;

  function openExamWithContext(context) {
    window.__AtrakPendingExamContext = context || {};
    // The public stage selector can be used before login. Preserve the chosen
    // exam context and continue to the Exam Studio immediately after approval.
    window.__AtrakContinueToExamAfterLogin = !hasStudentSession();
    if (typeof window.navigateTo === 'function') window.navigateTo('exam-center');
  }
  window.atrakOpenExamForStage = function(stage) {
    const value = stage === 'high' ? 'high' : 'middle';
    openExamWithContext({ stage:value, grade:value === 'high' ? 10 : 7, source:'stage-selector' });
  };
  window.atrakOpenExamForBook = function(lessonId, lessonName, chapter) {
    const id = String(lessonId || '');
    const name = String(lessonName || '');
    const middle = id.match(/^m1-p([789])-lesson([1-8])$/);
    const high = id.match(/^m2-p(10|11|12)-(riazi|tajrobi|ensani)-(.+)$/);
    const subjectByMiddleLesson = {1:'قرآن',2:'پیام‌های آسمانی',3:'فارسی',4:'ریاضی',5:'علوم',6:'مطالعات اجتماعی',7:'عربی',8:'انگلیسی'};
    const trackMap = {riazi:'math',tajrobi:'experimental',ensani:'humanities'};
    let context = { source:'subject-book', lessonId:id, lessonName:name, chapter:String(chapter || '') };
    if (middle) { context.stage='middle'; context.grade=Number(middle[1]); context.track='general'; context.subject=subjectByMiddleLesson[Number(middle[2])] || ''; }
    else if (high) {
      context.stage='high'; context.grade=Number(high[1]); context.track=trackMap[high[2]] || 'general';
      const n = normalized(name + ' ' + high[3]);
      const rules = [
        [/آزمایشگاه/,'آزمایشگاه علوم تجربی'],[/سلامت\s*و\s*بهداشت/,'سلامت و بهداشت'],[/هویت\s*اجتماعی/,'هویت اجتماعی'],[/انسان\s*و\s*محیط\s*زیست|محیط\s*زیست/,'محیط زیست'],[/زمین\s*شناسی/,'زمین‌شناسی'],[/تعلیمات\s*ادیان|ادیان\s*الهی/,'تعلیمات ادیان الهی'],[/علوم\s*و\s*فنون|فنون\s*ادبی/,'علوم و فنون ادبی'],[/دین\s*و\s*زندگی/,'دین و زندگی'],[/زبان\s*انگلیسی|انگلیسی/,'زبان انگلیسی'],[/نگارش/,'نگارش'],[/ریاضی\s*و\s*آمار/,'ریاضی و آمار'],[/جامعه.?شناسی/,'جامعه‌شناسی'],[/روان.?شناسی/,'روان‌شناسی'],[/زیست.?شناسی|زیست/,'زیست‌شناسی'],[/آمار\s*و\s*احتمال/,'آمار و احتمال'],[/ریاضیات\s*گسسته|گسسته/,'ریاضیات گسسته'],[/حسابان/,'حسابان'],[/هندسه/,'هندسه'],[/فیزیک/,'فیزیک'],[/شیمی/,'شیمی'],[/جغرافیا/,'جغرافیا'],[/تاریخ/,'تاریخ'],[/فلسفه/,'فلسفه'],[/منطق/,'منطق'],[/اقتصاد/,'اقتصاد'],[/عربی/,'عربی'],[/فارسی/,'فارسی'],[/ریاضی/,'ریاضی']
      ];
      for (const [pattern, subject] of rules) { if (pattern.test(n)) { context.subject=subject; break; } }
    }
    if (!context.stage) {
      const gradeMatch = id.match(/p(7|8|9|10|11|12)/);
      context.grade = gradeMatch ? Number(gradeMatch[1]) : 7;
      context.stage = context.grade >= 10 ? 'high' : 'middle';
    }
    openExamWithContext(context);
  };

  function applyPendingExamContext() {
    const context = window.__AtrakPendingExamContext;
    if (!context || !document.getElementById('atrakExamStudio')) return;
    const stage = document.getElementById('examStage');
    const grade = document.getElementById('examGrade');
    const track = document.getElementById('examTrack');
    const subject = document.getElementById('examSubject');
    const chapter = document.getElementById('examChapter');
    if (stage) stage.value = context.stage === 'high' ? 'high' : 'middle';
    updateExamStageOptions();
    if (grade && context.grade) grade.value = String(context.grade);
    if (track && context.track) track.value = context.track;
    updateSubjectHints();
    if (subject && context.subject) {
      const option = Array.from(subject.options).find(item => normalized(item.value) === normalized(context.subject));
      if (option) subject.value = option.value; else subject.value = '';
    } else if (subject) { subject.value = ''; }
    updateChapterOptions();
    if (chapter && context.chapter) {
      const needle = normalized(context.chapter);
      const option = Array.from(chapter.options).find(item => normalized(item.value) === needle || normalized(item.textContent).includes(needle));
      if (option) chapter.value = option.value;
    }
    updateExamBuilderPreview();
    switchTab('builder');
    const status = document.getElementById('examBuildStatus');
    if (status) status.textContent = context.subject ? `کتاب «${context.lessonName || context.subject}» انتخاب شد؛ محدوده، تعداد سؤال و شیوهٔ اجرای آزمون را بررسی کن.` : 'مقطع و پایه انتخاب شد؛ اکنون رشته و درس موردنظر را مشخص کن.';
    window.__AtrakPendingExamContext = null;
  }

  function switchTab(name) {
    const root=document.getElementById('atrakExamStudio'); if(!root) return;
    root.querySelectorAll('[data-exam-tab]').forEach(btn=>{const active=btn.dataset.examTab===name;btn.classList.toggle('is-active',active);btn.setAttribute('aria-selected',String(active));});
    root.querySelectorAll('[data-exam-panel]').forEach(panel=>{const active=panel.dataset.examPanel===name;panel.classList.toggle('is-active',active);panel.hidden=!active;});
    if(name==='builder'){updateSubjectHints();updateExamBuilderPreview();}
    if(name==='history')renderHistory();
  }
  function updateChapterOptions() {
    const grade=Number(document.getElementById('examGrade')?.value||7);
    const track=document.getElementById('examTrack')?.value||'general';
    const subject=(document.getElementById('examSubject')?.value||'').trim();
    const chapter=document.getElementById('examChapter');
    if(!chapter)return;
    const previous=chapter.value;
    const courseQuestions=subject?questionsForCourse(grade,grade<10?'general':track,subject):[];
    const choices=[...new Set(courseQuestions.map(q=>String(q.chapter||'مرور کل کتاب').trim()).filter(Boolean))];
    chapter.innerHTML='<option value="">'+(choices.length?'کل کتاب / همهٔ محدوده‌ها':'ابتدا درس را انتخاب کنید')+'</option>'+choices.map(x=>`<option value="${escapeHtml(x)}">${escapeHtml(x)}</option>`).join('');
    chapter.disabled=!choices.length;
    chapter.value=choices.includes(previous)?previous:'';
    const hint=document.getElementById('examSelectionHint');
    if(hint){
      if(!subject) hint.textContent='پایه، رشته و درس را انتخاب کنید تا بانک سؤال همان کتاب نمایش داده شود.';
      else if(courseQuestions.length){
        const lessonCount=choices.length>1?` در ${faNum(choices.length)} محدودهٔ ثبت‌شده`:'';
        hint.textContent=`بانک داخلی اترک برای ${subject} پایه ${faNum(grade)} آماده است: ${faNum(courseQuestions.length)} سؤال چهارگزینه‌ای همراه با پاسخ صحیح و توضیح${lessonCount}.`;
      } else hint.textContent='برای این درس هنوز سؤال ثبت نشده است. می‌توانید درس دیگری انتخاب کنید یا دبیر از بخش مدیریت بانک سؤال اضافه کند.';
    }
    const sourceBox=document.getElementById('examChapterGamaSource');
    if(sourceBox)sourceBox.hidden=true;
  }
  function updateSubjectHints() {
    const grade=Number(document.getElementById('examGrade')?.value||7);
    const track=document.getElementById('examTrack')?.value||'general';
    const select=document.getElementById('examSubject');
    const trackLabel=document.getElementById('examTrackLabel')||document.getElementById('examTrack')?.closest('label');
    if(trackLabel)trackLabel.hidden=grade<10;
    if(grade<10 && document.getElementById('examTrack'))document.getElementById('examTrack').value='general';
    if(select){
      const subjects=[...new Set(subjectsForGrade(grade,grade<10?'general':track))];
      const previous=select.value;
      select.innerHTML='<option value="">انتخاب درس</option>'+subjects.map(name=>`<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join('');
      select.value=subjects.includes(previous)?previous:(grade===7 && subjects.includes('قرآن')?'قرآن':'');
    }
    updateChapterOptions();
    updateExamBuilderPreview();
  }
  async function startExam() {
    const root=document.getElementById('atrakExamStudio'); if(!root) return;
    if(!STATIC_EXAM_BANK_READY||!STATIC_EXAM_BANK.length){
      setExamBankLoading(true,'بانک سؤال در حال بارگذاری یا بازیابی است…');
      const loaded=await loadStaticQuestionBank();
      setExamBankLoading(false,loaded?'بانک سؤال بارگذاری شد؛ آزمون در حال آماده‌سازی است.':'بانک سؤال از فایل سایت دریافت نشد. '+(STATIC_EXAM_BANK_ERROR||'مسیر data/atrak-exam-bank.json در دسترس نیست.'));
      updateExamStageOptions();updateSubjectHints();updateExamOverview();updateExamBuilderPreview();
      if(!loaded)return;
    }
    const filters=getBuilderFilters();
    const {grade,track,subject,chapter,term,difficulty}=filters;
    const count=Math.max(1,Math.min(40,Number(document.getElementById('examCount')?.value||10)));
    const rawMinutes=Number(document.getElementById('examMinutes')?.value||0);const minutes=Math.max(0,Math.min(180,Number.isFinite(rawMinutes)?rawMinutes:20));
    const shuffle=!!document.getElementById('examShuffle')?.checked;
    const matching=getBestMatchingBank(filters);
    const bank=matching.questions;
    if(!subject){const status=document.getElementById('examBuildStatus');if(status)status.textContent='ابتدا یک درس را انتخاب کنید.';return;}
    if(bank.length===0){const status=document.getElementById('examBuildStatus');const hasPending=getAllBank().some(q=>Number(q.grade)===Number(grade)&&normalized(q.subject)===normalized(subject));if(status)status.textContent=hasPending?'پرسش‌های این درس در بانک اترک ثبت شده‌اند، اما هنوز با نسخهٔ مشخص کتاب درسی تطبیق و تأیید نشده‌اند؛ تا تکمیل بررسی منبع، آزمون برای دانش‌آموزان فعال نیست.':'برای این پایه، رشته و درس هنوز پرسش تأییدشده‌ای در بانک اترک وجود ندارد. لطفاً نام درس و رشته را بررسی کنید.';updateExamBuilderPreview();return;}
    let picked=bank.slice();
    if(shuffle){for(let i=picked.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[picked[i],picked[j]]=[picked[j],picked[i]];}}
    picked=picked.slice(0,count);
    const mode=document.getElementById('examMode')?.value||'practice';
    const navigation=document.getElementById('examNavigationMode')?.value||'free';
    attempt={title:`آزمون ${subject||'ترکیبی'}${chapter?' · '+chapter:''} · پایه ${grade}${grade>=10?' · '+({math:'ریاضی و فیزیک',experimental:'علوم تجربی',humanities:'علوم انسانی',general:'دروس عمومی'}[track]||''):''}`,grade,track,subject:subject||'ترکیبی',chapter,term,questions:picked,answers:{},marked:[],index:0,startAt:Date.now(),deadline:minutes?Date.now()+minutes*60000:null,minutes,settings:{mode,navigation,instant:mode==='practice'&&!!document.getElementById('examInstantFeedback')?.checked,review:!!document.getElementById('examReview')?.checked,negative:!!document.getElementById('examNegative')?.checked}};
    renderAttempt();
    if(timerId) clearInterval(timerId); timerId=attempt.deadline?setInterval(updateTimer,1000):null; updateTimer();
    if(bank.length<count){const status=document.getElementById('examBuildStatus');if(status)status.textContent=`در این فیلتر ${faNum(bank.length)} سؤال موجود بود؛ آزمون با همین تعداد آغاز شد.`;}
  }
  function applyExamPreset(name) {
    const presets={quick:{count:5,minutes:10,difficulty:'all',mode:'practice',navigation:'free'},standard:{count:10,minutes:20,difficulty:'all',mode:'formal',navigation:'free'},deep:{count:15,minutes:30,difficulty:'medium',mode:'formal',navigation:'step'}};
    const preset=presets[name];if(!preset)return;
    const count=document.getElementById('examCount'),minutes=document.getElementById('examMinutes'),difficulty=document.getElementById('examDifficulty'),mode=document.getElementById('examMode'),navigation=document.getElementById('examNavigationMode');
    if(count)count.value=String(preset.count);if(minutes)minutes.value=String(preset.minutes);if(difficulty)difficulty.value=preset.difficulty;if(mode)mode.value=preset.mode;if(navigation)navigation.value=preset.navigation;
    syncExamModeControls();updateExamBuilderPreview();
  }
  function currentQuestion(){return attempt && attempt.questions[attempt.index];}
  function formatTime(ms){const secs=Math.max(0,Math.floor(ms/1000));return faNum(Math.floor(secs/60).toString().padStart(2,'0')+':'+(secs%60).toString().padStart(2,'0'));}
  function updateTimer(){const el=document.getElementById('examTimer'); if(!attempt||!el){if(timerId)clearInterval(timerId);timerId=null;return;}if(!attempt.deadline){el.textContent='بدون محدودیت';el.classList.remove('is-warning');return;}const left=attempt.deadline-Date.now();el.textContent=formatTime(left);el.classList.toggle('is-warning',left<60000);if(left<=0){clearInterval(timerId);timerId=null;submitExam(true);}}
  function answerDisplay(q) {
    const value=attempt.answers[q.id];
    const options=Array.isArray(q.options)?q.options:[];
    if(options.length) return `<div class="atrak-exam-answer-options">${options.map((opt,i)=>`<label class="atrak-exam-answer-option ${String(value)===String(i)?'is-selected':''}"><input type="radio" name="exam-answer-${escapeHtml(q.id)}" data-exam-answer="${escapeHtml(q.id)}" value="${i}" ${String(value)===String(i)?'checked':''}><span class="atrak-exam-option-index">${faNum(i+1)}</span><span>${escapeHtml(opt)}</span></label>`).join('')}</div>`;
    return `<label class="atrak-exam-short-answer"><span>پاسخ خود را بنویسید</span><textarea rows="4" data-exam-short="${escapeHtml(q.id)}" placeholder="پاسخ شما…">${escapeHtml(value||'')}</textarea></label>`;
  }
  function renderAttempt() {
    const host=document.getElementById('examRunnerHost'); if(!host||!attempt) return;
    host.hidden=false;
    const q=currentQuestion();
    const answered=Object.keys(attempt.answers).filter(k=>String(attempt.answers[k]||'').trim()!=='').length;
    const stepMode=attempt.settings.navigation==='step';
    const navPanel=stepMode?'':`<aside class="atrak-exam-question-nav"><strong>سؤال‌ها</strong><div>${attempt.questions.map((item,i)=>`<button type="button" data-exam-jump="${i}" class="${i===attempt.index?'is-current':''} ${attempt.answers[item.id]!=null&&String(attempt.answers[item.id]).trim()!==''?'is-answered':''} ${attempt.marked.includes(item.id)?'is-marked':''}">${faNum(i+1)}</button>`).join('')}</div><small>${faNum(answered)} پاسخ از ${faNum(attempt.questions.length)}</small></aside>`;
    host.innerHTML=`<div class="atrak-exam-runner ${attempt.settings.mode==='formal'?'is-formal':''}"><header class="atrak-exam-runner-head"><div><span>${attempt.settings.mode==='formal'?'شبیه‌ساز امتحان':'آزمون تمرینی'} · ${stepMode?'پیمایش مرحله‌ای':'پیمایش آزاد'}</span><h2>${escapeHtml(attempt.title)}</h2><small>پایه ${faNum(attempt.grade)} · ${escapeHtml(attempt.subject)} · ${faNum(attempt.questions.length)} سؤال</small></div><div class="atrak-exam-timer-box"><small>زمان باقی‌مانده</small><strong id="examTimer">${attempt.deadline?formatTime(attempt.deadline-Date.now()):'بدون محدودیت'}</strong></div></header><div class="atrak-exam-runner-progress"><span style="width:${((attempt.index+1)/attempt.questions.length)*100}%"></span></div><div class="atrak-exam-runner-body ${stepMode?'is-linear':''}">${navPanel}<main class="atrak-exam-question-card"><div class="atrak-exam-question-meta"><span>سؤال ${faNum(attempt.index+1)} از ${faNum(attempt.questions.length)}</span><span>${escapeHtml(q.difficulty==='easy'?'آسان':q.difficulty==='hard'?'دشوار':'متوسط')} · ${faNum(q.points||1)} نمره</span></div><h3>${escapeHtml(q.text)}</h3>${answerDisplay(q)}${attempt.settings.instant && attempt.answers[q.id]!=null && String(attempt.answers[q.id]).trim()!=='' && q.correct!=null?`<div class="atrak-exam-inline-feedback ${isAnswerCorrect(q,attempt.answers[q.id])?'is-correct':'is-incorrect'}"><strong>${isAnswerCorrect(q,attempt.answers[q.id])?'پاسخ درست است.':'پاسخ درست نیست.'}</strong>${q.explanation?`<span>${escapeHtml(q.explanation)}</span>`:''}</div>`:''}<div class="atrak-exam-question-actions">${stepMode?'':`<button type="button" data-exam-action="mark" class="atrak-exam-button is-quiet">${attempt.marked.includes(q.id)?'برداشتن نشان':'نشان برای بازبینی'}</button>`}<div><button type="button" data-exam-action="prev" class="atrak-exam-button is-quiet" ${attempt.index===0||stepMode?'disabled':''}>قبلی</button><button type="button" data-exam-action="next" class="atrak-exam-button is-primary">${attempt.index===attempt.questions.length-1?'پایان سؤال‌ها':'سؤال بعدی'}</button></div></div></main></div><footer class="atrak-exam-runner-foot"><span>${faNum(answered)} پاسخ ثبت‌شده · ${faNum(attempt.marked.length)} نشان‌دار</span><button type="button" data-exam-action="submit" class="atrak-exam-button is-primary">ثبت نهایی آزمون</button></footer></div>`;
  }
  function updateAnswerFromControl(target) {
    if(!attempt||!target) return;
    const id=target.dataset.examAnswer||target.dataset.examShort;
    if(!id) return;
    if(target.type==='radio') attempt.answers[id]=target.value;
    else attempt.answers[id]=target.value;
    if(target.closest('.atrak-exam-answer-option')){
      target.closest('.atrak-exam-answer-options').querySelectorAll('.atrak-exam-answer-option').forEach(el=>el.classList.toggle('is-selected',el.contains(target)));
    }
  }
  function normalized(s){
    return String(s==null?'':s).normalize('NFC').trim()
      .replace(/[\u200c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,'')
      .replace(/[يى]/g,'ی').replace(/[ك]/g,'ک').replace(/[ۀة]/g,'ه')
      .replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
      .replace(/\s+/g,' ').toLowerCase();
  }
  function isAnswerCorrect(q,user){if(user==null||q.correct==null||q.correct==='')return false;const accepted=Array.isArray(q.acceptedAnswers)?q.acceptedAnswers:[q.correct];return accepted.some(a=>normalized(a)===normalized(user)||String(a)===String(user));}
  function gradeAttempt() {
    let correct=0,wrong=0,blank=0,pending=0,total=0,gradedTotal=0,earned=0;
    for(const q of attempt.questions){const points=Number(q.points||1);total+=points;const user=attempt.answers[q.id];if(user==null||String(user).trim()===''){blank++;gradedTotal+=points;continue;}if(q.correct==null||q.correct===''){pending++;continue;}gradedTotal+=points;if(isAnswerCorrect(q,user)){correct++;earned+=points;}else{wrong++;if(attempt.settings.negative)earned-=points*.25;}}
    const percent=gradedTotal>0?Math.max(0,earned/gradedTotal*100):null;return {correct,wrong,blank,pending,total,gradedTotal,earned:Math.max(0,earned),percent};
  }
  function submitExam(auto) {
    if(!attempt)return;
    if(!auto&&!window.confirm('آزمون ثبت نهایی شود؟ پس از ثبت، امکان تغییر پاسخ‌ها وجود ندارد.'))return;
    if(timerId)clearInterval(timerId);timerId=null;
    const result=gradeAttempt();
    const history=readJson(EXAM_HISTORY_KEY,[]);history.unshift({title:attempt.title,grade:attempt.grade,subject:attempt.subject,date:new Date().toLocaleDateString('fa-IR'),percent:result.percent,correct:result.correct,wrong:result.wrong,blank:result.blank});writeJson(EXAM_HISTORY_KEY,history.slice(0,50));
    const host=document.getElementById('examRunnerHost');if(!host)return;
    host.innerHTML=`<section class="atrak-exam-result"><div class="atrak-exam-result-icon">${svg('trophy')}</div><span>آزمون ثبت شد</span><h2>گزارش عملکرد شما</h2><div class="atrak-exam-result-score">${result.percent==null?'—':faNum(Math.round(result.percent))+'٪'}</div><div class="atrak-exam-result-grid"><div><strong>${faNum(result.correct)}</strong><span>درست</span></div><div><strong>${faNum(result.wrong)}</strong><span>نادرست</span></div><div><strong>${faNum(result.blank)}</strong><span>بی‌پاسخ</span></div><div><strong>${faNum(result.pending)}</strong><span>نیازمند بررسی</span></div></div><p>${result.pending?'برخی پاسخ‌ها تشریحی هستند و برای نمره‌گذاری دقیق به بررسی دبیر نیاز دارند.':'نتیجه بر اساس کلید پاسخ‌های ثبت‌شده در بانک سؤال محاسبه شده است.'}${auto?' زمان آزمون به پایان رسید و پاسخ‌های ثبت‌شده ارسال شدند.':''}</p><div class="atrak-exam-result-actions"><button type="button" data-exam-action="review-result" class="atrak-exam-button is-quiet">مشاهده پاسخ‌ها</button><button type="button" data-exam-action="retry" class="atrak-exam-button is-primary">آزمون دوباره</button><button type="button" data-exam-action="close-result" class="atrak-exam-button is-quiet">بازگشت به مرکز آزمون</button></div><div id="examDetailedReview" hidden></div></section>`;
    renderHistory();updateExamOverview();attempt.finished=true;attempt.result=result;
  }
  function showDetailedReview() {
    if(!attempt)return;const box=document.getElementById('examDetailedReview');if(!box)return;
    box.hidden=false;box.innerHTML=attempt.questions.map((q,i)=>{const a=attempt.answers[q.id];const answer=q.options && q.options[Number(a)]!=null?q.options[Number(a)]:a;const correct=q.options && q.options[Number(q.correct)]!=null?q.options[Number(q.correct)]:q.correct;const showKey=attempt.settings.review;return `<article class="atrak-exam-review-item"><strong>سؤال ${faNum(i+1)}: ${escapeHtml(q.text)}</strong><p>پاسخ شما: ${escapeHtml(answer==null?'بدون پاسخ':answer)}</p>${showKey&&q.correct!=null?`<p>پاسخ صحیح: ${escapeHtml(correct)}</p>`:''}${showKey&&q.explanation?`<p class="explanation">توضیح: ${escapeHtml(q.explanation)}</p>`:''}</article>`;}).join('');
  }
  function addQuestion() {
    const text=(document.getElementById('bankQuestionText')?.value||'').trim();const subject=(document.getElementById('bankSubject')?.value||'').trim();
    if(!text||!subject){alert('صورت سؤال و نام درس را وارد کنید.');return;}
    const options=(document.getElementById('bankOptions')?.value||'').split('\n').map(s=>s.trim()).filter(Boolean);
    const sourceReference=(document.getElementById('bankSourceReference')?.value||'').trim();
    const verified=!!document.getElementById('bankQuestionVerified')?.checked;
    if(options.length!==4){alert('برای سؤال چهارگزینه‌ای، دقیقاً چهار گزینه وارد کنید.');return;}
    let correct=(document.getElementById('bankCorrect')?.value||'').trim().replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
    if(!/^[1-4]$/.test(correct)){alert('شمارهٔ پاسخ صحیح باید یکی از اعداد ۱ تا ۴ باشد.');return;}
    if(verified && sourceReference.length<5){alert('برای انتشار سؤال تأییدشده، مرجع دقیق کتاب (عنوان، چاپ و صفحه یا درس) را وارد کنید.');return;}
    correct=String(Number(correct)-1);
    const num = v => Number(String(v==null?'':v).replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))));
    const question={id:'q_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,7),grade:num(document.getElementById('bankGrade')?.value||7),track:document.getElementById('bankTrack')?.value||'general',subject,chapter:(document.getElementById('bankChapter')?.value||'').trim(),term:document.getElementById('bankTerm')?.value||'practice',difficulty:document.getElementById('bankDifficulty')?.value||'medium',text,options,correct:correct===''?null:correct,points:num(document.getElementById('bankPoints')?.value||1),explanation:(document.getElementById('bankExplanation')?.value||'').trim(),sourceReference,verificationStatus:verified?'approved':'pending',publicationStatus:verified?'published':'draft'};
    const localBank=readJson(EXAM_BANK_KEY,[]);const bank=Array.isArray(localBank)?localBank:[];bank.push(question);if(!writeJson(EXAM_BANK_KEY,bank)){alert('فضای ذخیره‌سازی مرورگر کافی نیست.');return;}
    ['bankQuestionText','bankOptions','bankCorrect','bankExplanation','bankChapter','bankSourceReference'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});const verifiedToggle=document.getElementById('bankQuestionVerified');if(verifiedToggle)verifiedToggle.checked=false;renderBankAdmin();updateExamOverview();updateChapterOptions();updateExamBuilderPreview();const count=document.getElementById('examBankCount');if(count)count.textContent=faNum(getBank().length);alert(verified?'سؤال با مرجع کتاب و وضعیت انتشار در این مرورگر ثبت شد. برای انتشار عمومی، خروجی بانک تأییدشده را در مخزن جایگزین کنید.':'سؤال به‌صورت پیش‌نویس ذخیره شد و تا ثبت مرجع و تأیید کتاب برای دانش‌آموزان نمایش داده نمی‌شود.');
  }
  function addGamaLink() {
    const title=(document.getElementById('gamaCustomTitle')?.value||'').trim();const subject=(document.getElementById('gamaCustomSubject')?.value||'').trim();const raw=(document.getElementById('gamaCustomUrl')?.value||'').trim();const grade=Number(document.getElementById('gamaCustomGrade')?.value||7);
    try{const u=new URL(raw);if(u.hostname!=='gama.ir'&&!u.hostname.endsWith('.gama.ir'))throw new Error('host');if(!title||!subject)throw new Error('missing');const links=readJson(EXAM_LINKS_KEY,[]);links.push({title,subject,url:u.href,grade,createdAt:Date.now()});writeJson(EXAM_LINKS_KEY,links);['gamaCustomTitle','gamaCustomSubject','gamaCustomUrl'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});renderGama();updateExamOverview();alert('پیوند آزمون گاما ثبت شد.');}catch(e){alert('عنوان، درس و یک لینک معتبر از دامنه gama.ir وارد کنید.');}
  }
  function downloadJson(name, data) { const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200); }

  document.addEventListener('click', function(event) {
    const stageExam=event.target.closest('[data-atrak-exam-stage]');if(stageExam){event.preventDefault();window.atrakOpenExamForStage(stageExam.dataset.atrakExamStage);return;}
    const tab=event.target.closest('[data-exam-tab]');if(tab){switchTab(tab.dataset.examTab);return;}
    const jump=event.target.closest('[data-exam-jump]');if(jump&&attempt&&!attempt.finished&&attempt.settings.navigation!=='step'){attempt.index=Number(jump.dataset.examJump);renderAttempt();updateTimer();return;}
    const preset=event.target.closest('[data-exam-preset]');if(preset){applyExamPreset(preset.dataset.examPreset);return;}
    const action=event.target.closest('[data-exam-action]');if(!action)return;
    const kind=action.dataset.examAction;
    if(kind==='start'){startExam();return;}
    if(kind==='add-question'){addQuestion();return;}
    if(kind==='add-gama-link'){addGamaLink();return;}
    if(kind==='export-bank'){downloadJson('atrak-exam-bank.json',{schemaVersion:3,courses:STATIC_EXAM_COURSES,questions:getBank()});return;}
    if(kind==='export-gama'){downloadJson('atrak-gama-exam-links.json',{version:1,links:[...STATIC_GAMA_LINKS,...readJson(EXAM_LINKS_KEY,[])]});return;}
    if(kind==='prev'&&attempt&&!attempt.finished&&attempt.settings.navigation!=='step'){attempt.index=Math.max(0,attempt.index-1);renderAttempt();return;}
    if(kind==='next'&&attempt&&!attempt.finished){if(attempt.index>=attempt.questions.length-1){submitExam(false);return;}attempt.index=Math.min(attempt.questions.length-1,attempt.index+1);renderAttempt();return;}
    if(kind==='mark'&&attempt&&!attempt.finished){const id=currentQuestion().id;attempt.marked=attempt.marked.includes(id)?attempt.marked.filter(x=>x!==id):[...attempt.marked,id];renderAttempt();return;}
    if(kind==='submit'){submitExam(false);return;}
    if(kind==='review-result'){showDetailedReview();return;}
    if(kind==='retry'&&attempt){const old=attempt;attempt=null;document.getElementById('examRunnerHost').hidden=true;document.getElementById('examBuildStatus').textContent='برای اجرای دوباره، تنظیمات را بررسی و آزمون را شروع کنید.';document.getElementById('examRunnerHost').innerHTML='';switchTab('builder');return;}
    if(kind==='close-result'){attempt=null;const host=document.getElementById('examRunnerHost');if(host){host.hidden=true;host.innerHTML='';}switchTab('builder');return;}
    if(kind==='delete-question'){const id=String(action.dataset.questionId||'');const deleted=readJson(EXAM_DELETED_KEY,[]);if(id&&!deleted.includes(id))deleted.push(id);writeJson(EXAM_DELETED_KEY,deleted);const bank=getAllBank().filter(q=>String(q.id)!==id);writeJson(EXAM_BANK_KEY,bank.filter(q=>!Array.isArray(STATIC_EXAM_BANK)||!STATIC_EXAM_BANK.some(s=>String(s.id)===String(q.id))));renderBankAdmin();updateExamOverview();updateSubjectHints();updateExamBuilderPreview();const count=document.getElementById('examBankCount');if(count)count.textContent=faNum(getBank().length);return;}
  });
  document.addEventListener('change', function(event){
    if(event.target.id==='gamaGradeFilter'||event.target.id==='gamaSubjectFilter'){renderGama();return;}
    if(event.target.id==='examStage'){updateExamStageOptions();updateSubjectHints();return;}
    if(['examGrade','examTrack'].includes(event.target.id)){updateSubjectHints();return;}
    if(event.target.id==='examSubject'){updateChapterOptions();updateExamBuilderPreview();return;}
    if(event.target.id==='examChapter'){updateChapterOptions();updateExamBuilderPreview();return;}
    if(['examTerm','examDifficulty','examQuestionType','examCount','examMinutes'].includes(event.target.id)){updateExamBuilderPreview();return;}
    if(['examMode','examNavigationMode'].includes(event.target.id)){syncExamModeControls();updateExamBuilderPreview();return;}
    if(event.target.matches('#examBankImport')){
      const file=event.target.files&&event.target.files[0];if(!file)return;
      if(file.size>5*1024*1024){alert('حجم فایل بانک سؤال باید کمتر از ۵ مگابایت باشد.');event.target.value='';return;}
      const reader=new FileReader();reader.onload=()=>{try{const data=JSON.parse(String(reader.result||''));const questions=Array.isArray(data)?data:data.questions;if(!Array.isArray(questions))throw new Error('schema');const valid=questions.filter(q=>q&&String(q.text||'').trim()&&Number(q.grade)>=7&&Number(q.grade)<=12&&String(q.subject||'').trim()&&Array.isArray(q.options)&&q.options.length===4&&Number.isInteger(Number(q.correct))&&Number(q.correct)>=0&&Number(q.correct)<=3).map(q=>({...q,track:q.track||'general',verificationStatus:q.verificationStatus==='approved'?'approved':'pending',publicationStatus:q.publicationStatus==='published'?'published':'draft',sourceReference:String(q.sourceReference||''),id:q.id||'qi_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,7)}));const localBank=readJson(EXAM_BANK_KEY,[]);const merged=(Array.isArray(localBank)?localBank:[]).concat(valid);if(!writeJson(EXAM_BANK_KEY,merged))throw new Error('storage');renderBankAdmin();updateExamOverview();updateExamBuilderPreview();const count=document.getElementById('examBankCount');if(count)count.textContent=faNum(getBank().length);alert(faNum(valid.length)+' سؤال چهارگزینه‌ای وارد شد؛ موارد بدون مرجع و تأیید به‌صورت پیش‌نویس می‌مانند.');}catch(e){alert('ساختار فایل معتبر نیست. فایل باید شامل آرایه questions باشد.');}};reader.readAsText(file);event.target.value='';
    }
  });
  document.addEventListener('input',function(event){
    if(event.target.matches('[data-exam-short]')){updateAnswerFromControl(event.target);return;}
    if(event.target.id==='gamaSearchInput'){renderGama();return;}
    if(['examChapter','examMinutes'].includes(event.target.id)){updateExamBuilderPreview();return;}
  });
  document.addEventListener('change',function(event){if(event.target.matches('[data-exam-answer]'))updateAnswerFromControl(event.target);});
  document.addEventListener('click',function(event){const option=event.target.closest('[data-exam-answer]');if(option)updateAnswerFromControl(option);});
  /* Initialize once when the route inserts the studio. Do not rewrite text nodes
     on every mutation: that used to retrigger this observer and cause render loops. */
  const examObserver = new MutationObserver(()=>{
    const root=document.getElementById('atrakExamStudio');
    if(root && root.dataset.initialized!=='true') initExamCenter();
  });
  const contentRoot=document.getElementById('mainAppContent');if(contentRoot)examObserver.observe(contentRoot,{childList:true,subtree:true});
  document.addEventListener('DOMContentLoaded',()=>{initExamCenter();});

  /* Auth-aware utility launchers. Verified auth flag is the only access condition. */
  /* Remove the former decorative trays completely. The launchers remain independent
     controls; no empty glass panel is created behind either side of the screen. */
  function removeLegacyToolFrames() {
    ['atrakServicesToolFrame','atrakUtilitiesToolFrame','atrakStudentToolFrame'].forEach(id=>{
      const frame=document.getElementById(id);
      if(frame)frame.remove();
    });
  }
  function isStudentWorkspaceRoute() {
    try {
      const route = typeof state !== 'undefined' && state ? String(state.currentView || '') : '';
      return route === 'lms-portal' || route === 'lms-theory' || route === 'lms-theory-m1' || route === 'lms-theory-m2' || route === 'subject-library' || route === 'exam-center' || route === 'lesson-videos' || route === 'lesson-video-chapter' || route === 'content' || /^m1-p[789]/.test(route) || /^m2-/.test(route);
    } catch (_) { return false; }
  }
  function syncAuthTools() {
    if(!document.body)return;
    const visible=hasStudentSession() && isStudentWorkspaceRoute();
    window.__atrakStudentToolsVisible = visible;
    document.body.classList.toggle('atrak-student-auth-ready',visible);
    removeLegacyToolFrames();
    document.querySelectorAll('#atrakEngineeringCalculatorLauncher,#atrakMathCenterLauncher,#atrakVirtualLabLauncher').forEach(node=>{
      node.hidden=!visible;
      if(visible) node.style.removeProperty('display'); else node.style.setProperty('display','none','important');
      node.setAttribute('aria-hidden',String(!visible));
      node.tabIndex=visible?0:-1;
    });
    const studentGroup=document.querySelector('#atrakMobileToolsDock .atrak-mobile-tools-group-student');
    if(studentGroup){studentGroup.hidden=!visible;if(!visible)studentGroup.style.setProperty('display','none','important');else studentGroup.style.removeProperty('display');}
    if(typeof window.atrakSyncLauncherDock==='function')window.atrakSyncLauncherDock();
  }
  ['loginStudent','logoutStudent','restoreStudentAuthSession','updateStudentLoginButton'].forEach(name=>{
    const original=window[name];if(typeof original!=='function'||original.__atrakAuthWrapped)return;
    const refresh=()=>setTimeout(syncAuthTools,0);
    const afterLogin=()=>{
      refresh();
      if(name==='loginStudent' && window.__AtrakContinueToExamAfterLogin && window.__AtrakPendingExamContext && hasStudentSession()){
        window.__AtrakContinueToExamAfterLogin=false;
        setTimeout(()=>{if(typeof window.navigateTo==='function')window.navigateTo('exam-center');},40);
      }
    };
    const wrapped=function(){
      const result=original.apply(this,arguments);
      if(result&&typeof result.then==='function')result.then(afterLogin,refresh);
      else afterLogin();
      return result;
    };
    wrapped.__atrakAuthWrapped=true;window[name]=wrapped;
  });
  if(typeof window.toggleAdmin==='function'&&!window.toggleAdmin.__atrakExamAdminWrapped){const originalToggleAdmin=window.toggleAdmin;const wrappedToggleAdmin=function(){const result=originalToggleAdmin.apply(this,arguments);setTimeout(syncExamAdminTools,0);return result;};wrappedToggleAdmin.__atrakExamAdminWrapped=true;window.toggleAdmin=wrappedToggleAdmin;}
  window.addEventListener('storage',syncExamAdminTools);window.addEventListener('pageshow',syncExamAdminTools);
  window.addEventListener('storage',syncAuthTools);window.addEventListener('pageshow',syncAuthTools);window.addEventListener('focus',syncAuthTools);window.addEventListener('atrak:student-auth-changed',syncAuthTools);
  if(typeof window.navigateTo==='function'&&!window.navigateTo.__atrakStudentToolsScope){const originalNavigate=window.navigateTo;const scopedNavigate=function(){window.__atrakStudentToolsVisible=false;const result=originalNavigate.apply(this,arguments);setTimeout(syncAuthTools,0);setTimeout(syncAuthTools,80);return result;};scopedNavigate.__atrakStudentToolsScope=true;window.navigateTo=scopedNavigate;}
  if(contentRoot){const authRouteObserver=new MutationObserver(()=>setTimeout(syncAuthTools,0));authRouteObserver.observe(contentRoot,{childList:true,subtree:true});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',syncAuthTools,{once:true});else syncAuthTools();
  setTimeout(syncAuthTools,400);setTimeout(syncAuthTools,1600);

  /* Do not leave an accidental timer running after a route change. */
  window.addEventListener('pagehide',()=>{if(timerId)clearInterval(timerId);timerId=null;});
})();
