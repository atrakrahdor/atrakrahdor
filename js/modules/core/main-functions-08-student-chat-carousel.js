/* js/main-functions-08-student-chat-carousel.js */
/*
 * Automatically split from js/main.js.
 * Top-level function declarations are preloaded to preserve classic-script hoisting.
 * Keep these files in the order defined by index.html.
 */

/*
 * حساب اختصاصی دانش‌آموزان اترک
 * هویت و نام هر دانش‌آموز در Supabase Auth (user_metadata) ذخیره می‌شود؛
 * localStorage صرفاً یک snapshot برای نمایش سریع نام حساب فعال است.
 */
function getStudentAuthClient() {
    if (window.__atrakStudentAuthClient) return window.__atrakStudentAuthClient;

    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
        throw new Error('کتابخانهٔ احراز هویت بارگذاری نشده است.');
    }

    const projectUrl = (typeof SUPABASE_URL !== 'undefined') ? SUPABASE_URL : '';
    const publishableKey = (typeof SUPABASE_ANON_KEY !== 'undefined') ? SUPABASE_ANON_KEY : '';
    if (!projectUrl || !publishableKey) {
        throw new Error('تنظیمات اتصال حساب‌های دانش‌آموزی کامل نیست.');
    }

    window.__atrakStudentAuthClient = window.supabase.createClient(
        projectUrl,
        publishableKey,
        {
            auth: {
                storageKey: 'atrak-student-auth-v1',
                persistSession: true,
                autoRefreshToken: true,
                detectSessionInUrl: false
            }
        }
    );
    return window.__atrakStudentAuthClient;
}

function normalizeStudentUsername(value) {
    return String(value || '')
        .normalize('NFKC')
        .replace(/[\u064A]/g, '\u06cc')
        .replace(/[\u0643]/g, '\u06a9')
        .trim()
        .replace(/\s+/g, ' ')
        .toLowerCase();
}

async function getStudentAuthEmail(username) {
    // الگوریتم هش عمداً مستقل از Web Crypto است تا نام کاربری در file:// و HTTPS
    // دقیقاً به یک شناسه تبدیل شود و کاربر بعداً حساب خودش را از دست ندهد.
    const normalized = normalizeStudentUsername(username);
    const seeds = [2166136261, 2246822519, 3266489917, 668265263];
    const hashes = seeds.map(function (seed, index) {
        let h = seed >>> 0;
        for (let i = 0; i < normalized.length; i++) {
            h ^= normalized.charCodeAt(i) + index * 17;
            h = Math.imul(h, 16777619) >>> 0;
            h ^= h >>> 13;
        }
        return h.toString(16).padStart(8, '0');
    });
    const digest = hashes.join('');
    // آدرس مصنوعی فقط برای شناسهٔ داخلی Supabase Auth است و ایمیل واقعی نیست.
    return 'student-' + digest + '@accounts.atrak.invalid';
}

function atrakIsNationalIdLike(value) {
    const digits = String(value == null ? '' : value)
        .replace(/[۰-۹]/g, d => String(d.charCodeAt(0) - 0x06f0))
        .replace(/[٠-٩]/g, d => String(d.charCodeAt(0) - 0x0660))
        .replace(/[^0-9]/g, '');
    return /^\d{10}$/.test(digits);
}

function getStudentSession() {
    try {
        const raw = localStorage.getItem(STUDENT_LOGIN_STORAGE_KEY);
        if (!raw) return null;
        const data = JSON.parse(raw);
        if (!data || !data.userId || typeof data.username !== 'string' || !data.username.trim()) {
            return null;
        }

        // مهاجرت خودکار snapshotهای قدیمی: اگر username کد ملی بوده،
        // آن را از حافظهٔ محلی حذف و فقط نام نمایشی را نگه می‌داریم.
        const storedName = String(data.fullName || '').trim();
        const rawUsername = String(data.username || '').trim();
        const fullName = (storedName && !atrakIsNationalIdLike(storedName))
            ? storedName
            : (!atrakIsNationalIdLike(rawUsername) ? rawUsername : 'دانش‌آموز');
        const safeName = fullName || 'دانش‌آموز';
        const profile = {
            userId: String(data.userId),
            username: safeName,
            fullName: safeName,
            savedAt: Number(data.savedAt) || Date.now()
        };

        if (rawUsername !== safeName || storedName !== safeName) {
            localStorage.setItem(STUDENT_LOGIN_STORAGE_KEY, JSON.stringify(profile));
        }
        return profile;
    } catch (e) {
        return null;
    }
}

function saveStudentProfileSnapshot(user, fallbackUsername, fallbackFullName) {
    if (!user || !user.id) throw new Error('هویت حساب از سامانه دریافت نشد.');
    const metadata = user.user_metadata || {};

    // هرگز national_id / username دریافتی از فرم ورود را ذخیره نکن.
    // snapshot فقط برای نمایش نام کاربر است؛ اعتبار ورود از Supabase Auth می‌آید.
    const candidateName = String(metadata.full_name || fallbackFullName || '').trim();
    const fullName = candidateName && !atrakIsNationalIdLike(candidateName)
        ? candidateName
        : 'دانش‌آموز';

    const profile = {
        userId: String(user.id),
        username: fullName,
        fullName: fullName,
        savedAt: Date.now()
    };
    localStorage.setItem(STUDENT_LOGIN_STORAGE_KEY, JSON.stringify(profile));
    return profile;
}

function clearStudentProfileSnapshot() {
    try { localStorage.removeItem(STUDENT_LOGIN_STORAGE_KEY); } catch (e) {}
    try { sessionStorage.removeItem('atrak_student_login_v3'); } catch (e) {}
    try { sessionStorage.removeItem('atrak_student_login_v1'); } catch (e) {}
    updateStudentLoginButton();
}

function updateStudentLoginButton() {
    const btn = document.getElementById('studentLoginBtn');
    const label = document.getElementById('studentLoginLabel');
    if (!btn || !label) return;

    const session = getStudentSession();
    if (session) {
        label.textContent = session.fullName || session.username;
        btn.title = 'حساب دانش‌آموز: ' + (session.fullName || session.username) + ' · برای تغییر حساب کلیک کنید';
        btn.dataset.studentName = session.fullName || session.username;
        btn.dataset.studentUsername = session.username;
        btn.classList.add('student-logged-in');
    } else {
        label.textContent = 'ورود';
        btn.title = 'ورود یا ثبت‌نام دانش‌آموز';
        delete btn.dataset.studentName;
        delete btn.dataset.studentUsername;
        btn.classList.remove('student-logged-in');
    }
}

function showStudentAuthError(message) {
    const error = document.getElementById('studentLoginError');
    if (!error) return;
    error.classList.remove('lms-login-success');
    error.textContent = message;
    error.style.display = 'block';
}

function clearStudentAuthError() {
    const error = document.getElementById('studentLoginError');
    if (error) {
        error.textContent = '';
        error.style.display = 'none';
        error.classList.remove('lms-login-success');
    }
}

function setStudentAuthBusy(isBusy, label) {
    const button = document.getElementById('studentLoginSubmit');
    if (!button) return;
    button.disabled = !!isBusy;
    button.setAttribute('aria-busy', isBusy ? 'true' : 'false');
    const span = button.querySelector('span');
    if (span) span.textContent = isBusy ? 'لطفاً صبر کنید…' : (label || (window.__atrakStudentAuthMode === 'register' ? 'ساخت حساب و ورود' : 'ورود به سامانه محتوا'));
}

function setStudentAuthMode(mode) {
    const safeMode = mode === 'register' ? 'register' : 'login';
    window.__atrakStudentAuthMode = safeMode;
    const registerMode = safeMode === 'register';
    const fullNameGroup = document.getElementById('studentFullNameGroup');
    const fullNameInput = document.getElementById('studentFullNameInput');
    const submit = document.getElementById('studentLoginSubmit');
    const heading = document.getElementById('lmsLoginTitle');
    const description = document.querySelector('#studentLoginModal .lms-form-heading p');
    const toggle = document.getElementById('studentAuthModeToggle');
    const usernameLabel = document.querySelector('label[for="studentUsernameInput"]');
    const usernameInput = document.getElementById('studentUsernameInput');

    if (fullNameGroup) fullNameGroup.hidden = !registerMode;
    if (fullNameInput) fullNameInput.required = registerMode;
    if (heading) heading.textContent = registerMode ? 'حساب خودت را بساز' : 'خوش آمدی 👋';
    if (description) description.textContent = registerMode
        ? 'نام و نام کاربری خود را ثبت کن تا پروفایل تو جداگانه نگهداری شود.'
        : 'با نام کاربری حساب خود وارد سامانه محتوا شو.';
    if (usernameLabel) usernameLabel.textContent = 'کد ملی دانش‌آموز';
    if (usernameInput) { usernameInput.type = 'text'; usernameInput.inputMode = 'numeric'; usernameInput.maxLength = 10; usernameInput.placeholder = 'کد ملی ۱۰ رقمی'; usernameInput.autocomplete = 'off'; }
    const passwordInput = document.getElementById('studentPasswordInput');
    if (passwordInput) passwordInput.autocomplete = registerMode ? 'new-password' : 'current-password';
    if (submit) {
        const span = submit.querySelector('span');
        if (span) span.textContent = registerMode ? 'ساخت حساب و ورود' : 'ورود به سامانه محتوا';
        submit.disabled = false;
        submit.setAttribute('aria-busy', 'false');
    }
    if (toggle) toggle.textContent = registerMode ? 'قبلاً حساب ساخته‌ای؟ ورود' : 'حساب نداری؟ ثبت‌نام کن';
    clearStudentAuthError();
}

function toggleStudentAuthMode() {
    setStudentAuthMode(window.__atrakStudentAuthMode === 'register' ? 'login' : 'register');
    const focusTarget = window.__atrakStudentAuthMode === 'register'
        ? document.getElementById('studentFullNameInput')
        : document.getElementById('studentUsernameInput');
    if (focusTarget) focusTarget.focus();
}

async function getStudentFunctionInvokeError(error) {
    // تشخیص خطای شبکه باید پیش از خواندن پیام تابع انجام شود؛
    // پاسخ ناقص یا timeout نباید به‌اشتباه «کد ملی ثبت نشده» تلقی شود.
    const response = error && error.context;
    const status = Number(response && response.status) || 0;
    const original = String(error && (error.message || error.name) || '');
    const isNetworkInterruption = /AbortError|timeout|timed?\s*out|Failed to (?:send|fetch)|NetworkError|network request failed|load failed|fetch failed/i.test(original);

    if (isNetworkInterruption || status === 408 || status === 502 || status === 503 || status === 504) {
        return 'پاسخ سرویس ثبت‌نام به‌دلیل کندی یا ناپایداری اینترنت کامل دریافت نشد. وضعیت حساب هنوز مشخص نیست و این خطا به معنی ثبت‌نشدن کد ملی نیست. اتصال اینترنت را بررسی کن و دوباره تلاش کن.';
    }
    if (status === 429 || status >= 500) {
        return 'سرویس ثبت‌نام موقتاً پاسخ‌گو نیست. هنوز درباره وضعیت حساب نمی‌توان نتیجه‌گیری کرد؛ این پیام به معنی ثبت‌نشدن کد ملی نیست. کمی بعد دوباره تلاش کن.';
    }

    // Supabase's FunctionsHttpError keeps the actual Edge Function response in
    // error.context. Read its JSON body for valid application-level responses.
    try {
        if (response && typeof response.clone === 'function') {
            const payload = await response.clone().json();
            if (payload && typeof payload.message === 'string' && payload.message.trim()) {
                return payload.message.trim();
            }
            if (payload && typeof payload.error === 'string' && payload.error.trim()) {
                return payload.error.trim();
            }
        }
    } catch (readError) {
        console.warn('Could not read student auth function response:', readError);
        return 'پاسخ سرویس ثبت‌نام کامل یا قابل‌خواندن دریافت نشد. وضعیت حساب هنوز مشخص نیست و این پیام به معنی ثبت‌نشدن کد ملی نیست. اینترنت را بررسی کن و دوباره تلاش کن.';
    }

    if (status === 404) {
        return 'سرویس ثبت‌نام دانش‌آموزان در Supabase منتشر نشده یا نام آن درست تنظیم نشده است. مدیر فنی باید تابع student-national-id-auth را منتشر کند.';
    }
    if (status === 401 || status === 403) {
        return 'اجازهٔ ارتباط با سرویس ثبت‌نام صادر نشد. تنظیمات احراز هویت تابع Supabase باید بررسی شود.';
    }

    if (/failed to (send|fetch)|network|load failed|aborterror|timeout|timed?\s*out/i.test(original)) {
        return 'ارتباط با سرویس ثبت‌نام پایدار نبود و پاسخ کامل دریافت نشد. وضعیت حساب هنوز مشخص نیست؛ اینترنت را بررسی کن و دوباره تلاش کن.';
    }
    return original || 'پاسخ سرویس ثبت‌نام دریافت نشد. کمی بعد دوباره تلاش کنید.';
}

function promptStudentLogin() {
    setStudentAuthMode('login');
    const session = getStudentSession();
    const usernameInput = document.getElementById('studentUsernameInput');
    const passwordInput = document.getElementById('studentPasswordInput');
    const logoutBtn = document.getElementById('studentLogoutBtn');

    clearStudentAuthError();
    // کد ملی برای حفظ حریم خصوصی در localStorage نگهداری یا از آن بازیابی نمی‌شود.
    if (usernameInput) usernameInput.value = '';
    if (passwordInput) passwordInput.value = '';
    if (logoutBtn) logoutBtn.style.display = session ? 'inline-flex' : 'none';
    openModal('studentLoginModal');

    setTimeout(function () {
        // چون شناسه ورود دیگر ذخیره نمی‌شود، همیشه ورودی شناسه را برای ورود دستی متمرکز کن.
        if (usernameInput) usernameInput.focus();
    }, 60);
}

async function loginStudent() {
    const usernameInput = document.getElementById('studentUsernameInput');
    const passwordInput = document.getElementById('studentPasswordInput');
    const fullNameInput = document.getElementById('studentFullNameInput');
    const nationalId = String(usernameInput ? usernameInput.value : '').replace(/[\u06f0-\u06f9]/g, d => String(d.charCodeAt(0) - 0x06f0)).replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660)).replace(/\D/g, '');
    const password = passwordInput ? passwordInput.value : '';
    const isRegister = window.__atrakStudentAuthMode === 'register';
    const fullName = String(fullNameInput ? fullNameInput.value : '').trim().replace(/\s+/g, ' ');

    clearStudentAuthError();
    if (!/^\d{10}$/.test(nationalId)) {
        showStudentAuthError('کد ملی باید دقیقاً ۱۰ رقم باشد.');
        if (usernameInput) usernameInput.focus();
        return;
    }
    if (password.length < 8 || password.length > 128) {
        showStudentAuthError('رمز عبور باید حداقل ۸ نویسه داشته باشد.');
        if (passwordInput) passwordInput.focus();
        return;
    }
    if (isRegister && (fullName.length < 3 || fullName.length > 80)) {
        showStudentAuthError('برای ثبت‌نام، نام و نام خانوادگی خود را کامل وارد کنید.');
        if (fullNameInput) fullNameInput.focus();
        return;
    }

    setStudentAuthBusy(true);
    try {
        const client = getStudentAuthClient();
        const { data: result, error } = await client.functions.invoke('student-national-id-auth', {
            body: { action: isRegister ? 'register' : 'login', national_id: nationalId, password, full_name: fullName, company_website: (document.getElementById('studentWebsiteTrap') || {}).value || '' }
        });
        if (error) throw new Error(await getStudentFunctionInvokeError(error));
        if (!result || !result.ok) throw new Error((result && result.message) || 'پاسخ سرویس ثبت‌نام کامل نبود؛ دوباره تلاش کنید.');

        if (isRegister) {
            const successMessage = document.getElementById('studentLoginError');
            if (successMessage) {
                successMessage.classList.add('lms-login-success');
                successMessage.textContent = (result && result.message) || 'درخواست شما دریافت شد. وضعیت حساب را از مسیر ورود یا مدیریت مدرسه پیگیری کنید.';
                successMessage.style.display = 'block';
            }
            if (passwordInput) passwordInput.value = '';
            return;
        }

        const session = result.session;
        if (!session || !session.access_token || !session.refresh_token) {
            throw new Error('نشست ورود دریافت نشد. با مدیریت سایت تماس بگیرید.');
        }
        const { data: sessionData, error: sessionError } = await client.auth.setSession({
            access_token: session.access_token,
            refresh_token: session.refresh_token
        });
        if (sessionError) throw sessionError;
        const user = sessionData && sessionData.user;
        if (!user) throw new Error('اطلاعات حساب دریافت نشد؛ دوباره تلاش کنید.');

        // Edge Function already verified that this student's access status is
        // approved before it returned the session. Do not repeat the lookup from
        // the browser: student_access may intentionally deny direct table reads.

        saveStudentProfileSnapshot(user, nationalId, user.user_metadata && user.user_metadata.full_name || fullName || 'دانش‌آموز');
        // The login Edge Function has just issued a session only after approval.
        // Mark this page session verified before opening the protected LMS route.
        window.__atrakStudentAuthVerified = true;
        updateStudentLoginButton();
        const finalError = document.getElementById('studentLoginError');
        if (finalError) { finalError.textContent = ''; finalError.style.display = 'none'; }
        const fullNameGroup = document.getElementById('studentFullNameGroup');
        if (fullNameGroup) fullNameGroup.hidden = true;
        const registerToggle = document.getElementById('studentAuthModeToggle');
        if (registerToggle) registerToggle.textContent = 'تغییر حساب کاربری';
        if (typeof closeModal === 'function') closeModal('studentLoginModal');
        if (typeof navigateTo === 'function') navigateTo('lms-portal');
        // نام دانش‌آموز پس از تأیید موفق حساب با صدای فارسی خوشامد گفته می‌شود.
        if (typeof window.speakAtrakStudentWelcome === 'function') {
            window.speakAtrakStudentWelcome();
        }
    } catch (e) {
        console.error('Student national ID auth failed:', e);
        showStudentAuthError(e && e.message ? e.message : 'خطا در ورود. دوباره تلاش کنید.');
    } finally {
        setStudentAuthBusy(false);
    }
}

function showStudentLmsAccessNotice() {

    const notice =
        document.getElementById(
            'studentLmsAccessNotice'
        );

    if (!notice) {
        return;
    }


    notice.classList.remove('show');

    void notice.offsetWidth;

    notice.classList.add('show');


    clearTimeout(
        window.__studentLmsNoticeTimer
    );


    window.__studentLmsNoticeTimer =
        setTimeout(function () {

            notice.classList.remove('show');

        }, 6000);
}

async function logoutStudent() {
    window.__atrakStudentAuthVerified = false;
    try {
        const client = getStudentAuthClient();
        // اول نام فعال را پاک می‌کنیم تا هیچ اطلاعاتی از حساب قبلی نمایش داده نشود.
        clearStudentProfileSnapshot();
        await client.auth.signOut();
    } catch (e) {
        clearStudentProfileSnapshot();
        console.warn('Student sign-out:', e);
    }

    const usernameInput = document.getElementById('studentUsernameInput');
    const fullNameInput = document.getElementById('studentFullNameInput');
    const passwordInput = document.getElementById('studentPasswordInput');
    const logoutBtn = document.getElementById('studentLogoutBtn');
    if (usernameInput) usernameInput.value = '';
    if (fullNameInput) fullNameInput.value = '';
    if (passwordInput) passwordInput.value = '';
    if (logoutBtn) logoutBtn.style.display = 'none';
    setStudentAuthMode('login');
    clearStudentAuthError();
    updateStudentLoginButton();
    closeModal('studentLoginModal');
}

function isStudentProtectedView(viewKey) {
            if (!viewKey) return false;
            return viewKey === 'lms-portal' ||
                   viewKey === 'lms-theory' ||
                   viewKey === 'lms-theory-m1' ||
                   viewKey === 'lms-theory-m2' ||
                   viewKey === 'lms-kardanesh' ||
                   viewKey === 'exam-center' ||
                   viewKey === 'lesson-videos' ||
                   viewKey === 'lesson-video-chapter' ||
                   viewKey === 'content' ||
                   /^m1-p[789]/.test(viewKey) ||
                   /^m2-/.test(viewKey);
        }

function openLmsFromVirtualEdu(event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    // مسیر مستقل برای دکمهٔ ورود داخل صفحهٔ آموزش مجازی
    if (typeof isStudentLoggedIn === 'function' && isStudentLoggedIn()) {
        if (typeof navigateTo === 'function') navigateTo('lms-portal');
        return;
    }
    if (typeof promptStudentLogin === 'function') {
        promptStudentLogin();
        const error = document.getElementById('studentLoginError');
        if (error) {
            error.textContent = 'برای ورود به سامانه محتوا، ابتدا با حساب دانش‌آموزی وارد شوید.';
            error.style.display = 'block';
        }
        return;
    }
    if (typeof navigateTo === 'function') navigateTo('lms-portal');
}
window.openLmsFromVirtualEdu = openLmsFromVirtualEdu;

function openLmsModal() {
            if (isStudentLoggedIn()) {
                navigateTo('lms-portal');
                return;
            }

            const error = document.getElementById('studentLoginError');
            if (error) {
                error.textContent = 'ابتدا از بخش «ورود» در هدر بالای صفحه وارد حساب دانش آموز شوید.';
                error.style.display = 'block';
            }
            promptStudentLogin();
        }

function openModal(id) {
            const el = document.getElementById(id);
            if (el) el.style.display = 'flex';
            if (id === 'studentLoginModal') {
                document.body.classList.add('lms-login-open');
            }
            if (id === 'adminLoginModal') {
                document.body.classList.add('admin-login-open');
            }
        }

function closeModal(id) {
            const el = document.getElementById(id);
            if (el) el.style.display = 'none';
            if (id === 'studentLoginModal') {
                document.body.classList.remove('lms-login-open');
            }
            if (id === 'adminLoginModal') {
                document.body.classList.remove('admin-login-open');
            }
        }

function toggleChatModal() {
    const chat = document.getElementById('chatModal');
    if (!chat) return;
    const isOpen = window.getComputedStyle(chat).display !== 'none';
    chat.style.display = isOpen ? 'none' : 'flex';
    if (!isOpen && document.visibilityState === 'visible') {
        pollForBaleReplies();
    }
}

function getAtrakChatClient() {
    if (atrakChatSupabaseClient) return atrakChatSupabaseClient;
    if (!window.supabase || typeof window.supabase.createClient !== 'function') {
        console.error('❌ کتابخانه Supabase هنوز لود نشده است.');
        return null;
    }
    atrakChatSupabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    return atrakChatSupabaseClient;
}

function handleChatEnter(event) {
    if (event.key === 'Enter') {
        event.preventDefault();
        sendChatMessage();
    }
}

async function sendChatMessage() {
    const chatInput = document.getElementById('chatInput');
    const messageText = chatInput ? chatInput.value.trim() : '';

    if (!messageText) return;

    // ۱. نمایش پیام در چت سایت
    appendChatMessage(messageText, 'msg-user');
    chatInput.value = '';

    // ۲. ذخیره پیام در Supabase
    try {
        const client = getAtrakChatClient();
        if (!client) throw new Error('Supabase client not ready');

        const { data, error } = await client
            .from('site_comments')
            .insert([
                {
                    page_key: 'live_chat',
                    commenter_name: currentSessionId,
                    content: messageText,
                    status: 'pending'
                }
            ]);

        if (error) {
            console.error('❌ خطا در ذخیره پیام:', error.message);
        } else {
            console.log('✅ پیام با موفقیت در Supabase ثبت شد.');
        }
    } catch (err) {
        console.error('❌ خطای غیرمنتظره:', err);
    }

    // ۳. ارسال پیام به بله از طریق Edge Function امن (توکن اینجا وجود ندارد)
    try {
        const res = await fetch(BALE_EDGE_FUNCTION_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': 'Bearer ' + SUPABASE_ANON_KEY
            },
            body: JSON.stringify({
                session_id: currentSessionId,
                message: messageText
            })
        });
        const result = await res.json();
        if (!result.ok) {
            console.error('❌ خطا در ارسال به بله:', result);
        } else {
            console.log('✅ پیام به بله ارسال شد.');
        }
    } catch (err) {
        console.error('❌ خطای ارسال به بله:', err);
    }
}

function appendChatMessage(text, typeClass) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;

    const msgDiv = document.createElement('div');
    msgDiv.className = `msg-bubble ${typeClass}`;
    msgDiv.textContent = text;
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function pollForBaleReplies() {
    const chat = document.getElementById('chatModal');
    if (!chat || document.visibilityState !== 'visible' || window.getComputedStyle(chat).display === 'none') return;
    if (atrakChatPollInFlight) return;
    atrakChatPollInFlight = true;
    try {
        const client = getAtrakChatClient();
        if (!client) return;

        const { data, error } = await client
            .from('site_comments')
            .select('id, content')
            .eq('page_key', 'live_chat_reply')
            .eq('commenter_name', currentSessionId)
            .gt('id', atrakLastSeenReplyId)
            .order('id', { ascending: true });

        if (error) {
            console.error('❌ خطا در دریافت پاسخ‌ها:', error.message);
            return;
        }

        if (data && data.length) {
            data.forEach(function (row) {
                appendChatMessage(row.content, 'msg-bot');
                if (row.id > atrakLastSeenReplyId) {
                    atrakLastSeenReplyId = row.id;
                }
            });
        }
    } catch (err) {
        console.error('❌ خطای غیرمنتظره در دریافت پاسخ:', err);
    } finally {
        atrakChatPollInFlight = false;
    }
}

function toggleFaq(faqItem) {
            faqItem.classList.toggle('open');
        }

let atrakAnnouncementsAutoplayTimer = null;

function stopAtrakAnnouncementsAutoplay() {
    if (atrakAnnouncementsAutoplayTimer !== null) {
        window.clearInterval(atrakAnnouncementsAutoplayTimer);
        atrakAnnouncementsAutoplayTimer = null;
    }
}

function startAtrakAnnouncementsAutoplay() {
    const carousel = document.getElementById('announcementsCarousel');
    if (!carousel || atrakAnnouncementsAutoplayTimer !== null) return;

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || document.hidden || carousel.matches(':hover') || carousel.contains(document.activeElement)) return;

    atrakAnnouncementsAutoplayTimer = window.setInterval(function () {
        const currentCarousel = document.getElementById('announcementsCarousel');
        if (!currentCarousel || document.hidden || currentCarousel.matches(':hover') || currentCarousel.contains(document.activeElement)) {
            stopAtrakAnnouncementsAutoplay();
            return;
        }
        moveCarousel(1);
    }, 4800);
}

function setupAtrakAnnouncementsAutoplay() {
    const carousel = document.getElementById('announcementsCarousel');
    if (!carousel || carousel.dataset.autoplayBound === 'true') return;
    carousel.dataset.autoplayBound = 'true';

    carousel.addEventListener('mouseenter', stopAtrakAnnouncementsAutoplay);
    carousel.addEventListener('mouseleave', startAtrakAnnouncementsAutoplay);
    carousel.addEventListener('focusin', stopAtrakAnnouncementsAutoplay);
    carousel.addEventListener('focusout', function () {
        window.setTimeout(function () {
            if (!carousel.contains(document.activeElement)) startAtrakAnnouncementsAutoplay();
        }, 120);
    });
    carousel.addEventListener('touchstart', stopAtrakAnnouncementsAutoplay, { passive: true });
    carousel.addEventListener('touchend', function () {
        window.setTimeout(startAtrakAnnouncementsAutoplay, 1600);
    }, { passive: true });
    document.addEventListener('visibilitychange', function () {
        if (document.hidden) stopAtrakAnnouncementsAutoplay();
        else startAtrakAnnouncementsAutoplay();
    });
    startAtrakAnnouncementsAutoplay();
}

function initCarousel() {
            state.carouselIndex = 0;
            updateCarouselPosition();
            setupAtrakAnnouncementsAutoplay();
        }

function moveCarousel(direction) {
            const track = document.getElementById('carouselTrack');
            if (!track) return;
            const totalSlides = track.children.length;
            state.carouselIndex = (state.carouselIndex + direction + totalSlides) % totalSlides;
            updateCarouselPosition();
        }

function setSlide(index) {
            state.carouselIndex = index;
            updateCarouselPosition();
        }

function updateCarouselPosition() {
            const track = document.getElementById('carouselTrack');
            if (!track) return;
            track.style.transform = `translateX(${state.carouselIndex * 100}%)`;

            const dots = document.querySelectorAll('#carouselDots .dot');
            dots.forEach((dot, idx) => {
                dot.classList.toggle('active', idx === state.carouselIndex);
            });
        }


/* نمایش/پنهان‌سازی رمز در صفحه مستقل ورود سامانه محتوا */
function toggleLmsPasswordVisibility() {
    const input = document.getElementById('studentPasswordInput');
    const toggle = document.querySelector('.lms-password-toggle');
    if (!input) return;
    const reveal = input.type === 'password';
    input.type = reveal ? 'text' : 'password';
    if (toggle) {
        toggle.setAttribute('aria-pressed', reveal ? 'true' : 'false');
        toggle.setAttribute('aria-label', reveal ? 'پنهان کردن رمز عبور' : 'نمایش رمز عبور');
    }
    input.focus();
}


/* بستن صفحه ورود با کلید Escape؛ فقط وقتی خود صفحه ورود باز باشد */
if (!window.lmsLoginEscapeHandlerBound) {
    window.lmsLoginEscapeHandlerBound = true;
    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
            const loginScreen = document.getElementById('studentLoginModal');
            if (loginScreen && getComputedStyle(loginScreen).display !== 'none') {
                closeModal('studentLoginModal');
            }
        }
    });
}

;
