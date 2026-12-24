/* Atrak v1069 - student session recovery and administrator approval queue. */

// The original v1069 bundle referenced these two functions but did not include
// their implementations. The snapshot is only a fast UI hint; the Edge Function
// re-checks the real Supabase session and approval status on every restoration.
function isStudentLoggedIn() {
    // A localStorage profile is only a display snapshot, never proof of access.
    // The true flag is set only after Supabase Auth + school approval verification.
    try {
        const profile = typeof getStudentSession === 'function' ? getStudentSession() : null;
        return window.__atrakStudentAuthVerified === true && !!(profile && profile.userId && profile.username);
    } catch (error) {
        return false;
    }
}

async function restoreStudentAuthSession() {
    window.__atrakStudentAuthVerified = false;
    let client;
    try {
        client = getStudentAuthClient();
        const { data, error } = await client.auth.getSession();
        if (error) throw error;
        const session = data && data.session;
        if (!session || !session.access_token || !session.user) {
            window.__atrakStudentAuthVerified = false;
            clearStudentProfileSnapshot();
            return false;
        }

        const { data: verification, error: verifyError } = await client.functions.invoke(
            'student-national-id-auth',
            { body: { action: 'session_status' } }
        );

        if (verifyError) {
            const status = Number(verifyError.context && verifyError.context.status) || 0;
            // Do not erase a valid local display snapshot on a temporary network
            // or deployment failure. Explicit authorization failures do clear it.
            if (status === 401 || status === 403) {
                window.__atrakStudentAuthVerified = false;
                await client.auth.signOut().catch(() => {});
                clearStudentProfileSnapshot();
            }
            console.warn('Student session verification could not complete:', verifyError);
            return false;
        }

        if (!verification || verification.ok !== true || verification.status !== 'approved') {
            window.__atrakStudentAuthVerified = false;
            await client.auth.signOut().catch(() => {});
            clearStudentProfileSnapshot();
            return false;
        }

        const profile = verification.profile || {};
        saveStudentProfileSnapshot(
            session.user,
            profile.national_id || (session.user.user_metadata || {}).national_id || '',
            profile.full_name || (session.user.user_metadata || {}).full_name || 'دانش‌آموز'
        );
        updateStudentLoginButton();
        window.__atrakStudentAuthVerified = true;
        return true;
    } catch (error) {
        window.__atrakStudentAuthVerified = false;
        console.warn('Student session restore failed:', error);
        // Do not let a missing CDN/network connection destroy an existing local
        // name snapshot. The protected action still requires the stored session.
        updateStudentLoginButton();
        return false;
    }
}

function atrakStudentApprovalEscape(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
        return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
    });
}

function ensureAtrakStudentApprovalPanel() {
    let panel = document.getElementById('atrakStudentApprovalModal');
    if (panel) return panel;

    panel = document.createElement('div');
    panel.id = 'atrakStudentApprovalModal';
    panel.className = 'atrak-student-approval-overlay';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', 'atrakStudentApprovalTitle');
    panel.setAttribute('aria-hidden', 'true');
    panel.innerHTML = `
      <section class="atrak-student-approval-card">
        <header class="atrak-student-approval-header">
          <div><h2 id="atrakStudentApprovalTitle">تأیید ثبت‌نام دانش‌آموزان</h2><p>درخواست‌ها را بررسی و دسترسی سامانه محتوا را مدیریت کنید.</p></div>
          <button type="button" class="atrak-student-approval-close" data-approval-close aria-label="بستن پنجره">×</button>
        </header>
        <div class="atrak-student-approval-toolbar">
          <span id="atrakStudentApprovalCount">در حال دریافت درخواست‌ها…</span>
          <button type="button" class="atrak-student-approval-refresh" data-approval-refresh>بازخوانی فهرست</button>
        </div>
        <div id="atrakStudentApprovalMessage" class="atrak-student-approval-message" role="status" aria-live="polite"></div>
        <div id="atrakStudentApprovalList" class="atrak-student-approval-list"><div class="atrak-student-approval-empty">در حال دریافت…</div></div>
        <footer class="atrak-student-approval-footer"><span>تأیید هر حساب بلافاصله امکان ورود به سامانه محتوا را فعال می‌کند.</span><button type="button" data-approval-close>بستن</button></footer>
      </section>`;
    document.body.appendChild(panel);

    panel.addEventListener('click', function (event) {
        if (event.target === panel || event.target.closest('[data-approval-close]')) {
            closeStudentApprovalPanel();
            return;
        }
        if (event.target.closest('[data-approval-refresh]')) {
            loadStudentApprovalRequests();
            return;
        }
        const actionButton = event.target.closest('[data-approval-user]');
        if (actionButton) {
            setStudentApprovalStatus(actionButton.dataset.approvalUser, actionButton.dataset.approvalStatus);
        }
    });

    panel.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') closeStudentApprovalPanel();
    });
    return panel;
}

async function atrakStudentApprovalApi(payload) {
    const token = sessionStorage.getItem('atrak_admin_access_token') || '';
    if (!token) throw new Error('نشست مدیریت پیدا نشد. دوباره با حساب مدیر وارد شوید.');

    const result = await atrakFetchJsonWithTimeout(
        SUPABASE_URL + '/functions/v1/student-national-id-auth',
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'apikey': SUPABASE_ANON_KEY,
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify(payload)
        },
        18000,
        'دریافت درخواست‌های دانش‌آموزان'
    );

    if (!result.response.ok || !result.data || result.data.ok !== true) {
        throw new Error(result.data && result.data.message
            ? result.data.message
            : 'پاسخ سرویس مدیریت درخواست‌ها کامل دریافت نشد. وضعیت درخواست‌ها هنوز مشخص نیست؛ اتصال اینترنت را بررسی کن و دوباره تلاش کن.');
    }
    return result.data;
}

function openStudentApprovalPanel() {
    if (!document.body.classList.contains('admin-mode')) {
        alert('برای تأیید ثبت‌نام‌ها ابتدا وارد پنل مدیریت شوید.');
        return;
    }
    const panel = ensureAtrakStudentApprovalPanel();
    panel.style.display = 'flex';
    panel.setAttribute('aria-hidden', 'false');
    document.body.classList.add('atrak-student-approval-open');
    loadStudentApprovalRequests();
    const closeButton = panel.querySelector('[data-approval-close]');
    if (closeButton) closeButton.focus();
}

function closeStudentApprovalPanel() {
    const panel = document.getElementById('atrakStudentApprovalModal');
    if (!panel) return;
    panel.style.display = 'none';
    panel.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('atrak-student-approval-open');
}

function renderStudentApprovalRequests(students) {
    const list = document.getElementById('atrakStudentApprovalList');
    const count = document.getElementById('atrakStudentApprovalCount');
    const message = document.getElementById('atrakStudentApprovalMessage');
    if (!list || !count) return;

    const rows = Array.isArray(students) ? students.slice() : [];
    rows.sort(function (a, b) {
        const weight = { pending: 0, approved: 1, revoked: 2 };
        return (weight[a.status] ?? 3) - (weight[b.status] ?? 3) || String(a.full_name || '').localeCompare(String(b.full_name || ''), 'fa');
    });
    const pending = rows.filter(row => row.status === 'pending').length;
    count.textContent = rows.length + ' حساب · ' + pending + ' درخواست در انتظار بررسی';
    if (message) { message.textContent = ''; message.className = 'atrak-student-approval-message'; }

    if (!rows.length) {
        list.innerHTML = '<div class="atrak-student-approval-empty">هنوز درخواستی ثبت نشده است.</div>';
        return;
    }

    list.innerHTML = rows.map(function (student) {
        const userId = atrakStudentApprovalEscape(student.user_id);
        const name = atrakStudentApprovalEscape(student.full_name || 'بدون نام');
        const nationalId = atrakStudentApprovalEscape(student.national_id || '—');
        const status = String(student.status || 'unknown');
        const statusText = status === 'approved' ? 'تأیید شده' : status === 'pending' ? 'در انتظار تأیید' : status === 'revoked' ? 'لغو دسترسی' : 'نامشخص';
        let controls = '';
        if (status === 'pending') {
            controls = `<button type="button" class="approval-action approval-accept" data-approval-user="${userId}" data-approval-status="approved">تأیید و فعال‌سازی</button><button type="button" class="approval-action approval-reject" data-approval-user="${userId}" data-approval-status="revoked">رد درخواست</button>`;
        } else if (status === 'approved') {
            controls = `<button type="button" class="approval-action approval-reject" data-approval-user="${userId}" data-approval-status="revoked">لغو دسترسی</button>`;
        } else {
            controls = `<button type="button" class="approval-action approval-accept" data-approval-user="${userId}" data-approval-status="approved">فعال‌سازی مجدد</button>`;
        }
        return `<article class="atrak-student-approval-row">
          <div class="atrak-student-approval-student"><strong>${name}</strong><span>کد ملی: <bdi>${nationalId}</bdi></span><small>شناسه حساب: <bdi>${userId}</bdi></small></div>
          <div class="atrak-student-approval-state status-${atrakStudentApprovalEscape(status)}">${statusText}</div>
          <div class="atrak-student-approval-actions">${controls}</div>
        </article>`;
    }).join('');
}

async function loadStudentApprovalRequests() {
    const list = document.getElementById('atrakStudentApprovalList');
    const message = document.getElementById('atrakStudentApprovalMessage');
    const count = document.getElementById('atrakStudentApprovalCount');
    if (list) list.innerHTML = '<div class="atrak-student-approval-empty">در حال دریافت درخواست‌ها…</div>';
    if (message) { message.textContent = ''; message.className = 'atrak-student-approval-message'; }
    if (count) count.textContent = 'در حال دریافت…';

    try {
        const result = await atrakStudentApprovalApi({ action: 'admin_list' });
        renderStudentApprovalRequests(result.students || []);
    } catch (error) {
        if (list) list.innerHTML = '<div class="atrak-student-approval-empty">' + atrakStudentApprovalEscape(error.message) + '</div>';
        if (count) count.textContent = 'دریافت فهرست ناموفق بود';
        if (message) { message.textContent = 'اگر تابع به‌تازگی منتشر شده، پنجره را ببندید و دوباره باز کنید.'; message.className = 'atrak-student-approval-message is-error'; }
    }
}

async function setStudentApprovalStatus(userId, status) {
    const label = status === 'approved' ? 'تأیید و فعال‌سازی' : status === 'revoked' ? 'لغو دسترسی' : 'بازگردانی به انتظار';
    if (!confirm('آیا از انجام «' + label + '» برای این دانش‌آموز مطمئن هستید؟')) return;

    const buttons = Array.from(document.querySelectorAll('[data-approval-user]')).filter(button => button.dataset.approvalUser === userId);
    buttons.forEach(button => { button.disabled = true; button.textContent = 'در حال ذخیره…'; });
    try {
        const result = await atrakStudentApprovalApi({ action: 'admin_set_status', user_id: userId, status: status });
        const message = document.getElementById('atrakStudentApprovalMessage');
        if (message) { message.textContent = result.message || 'تغییر وضعیت ذخیره شد.'; message.className = 'atrak-student-approval-message is-success'; }
        await loadStudentApprovalRequests();
        if (message && result.message) { message.textContent = result.message; message.className = 'atrak-student-approval-message is-success'; }
    } catch (error) {
        const message = document.getElementById('atrakStudentApprovalMessage');
        if (message) { message.textContent = error.message || 'ذخیرهٔ تصمیم انجام نشد.'; message.className = 'atrak-student-approval-message is-error'; }
        buttons.forEach(button => { button.disabled = false; });
    }
}

window.openStudentApprovalPanel = openStudentApprovalPanel;
window.closeStudentApprovalPanel = closeStudentApprovalPanel;
