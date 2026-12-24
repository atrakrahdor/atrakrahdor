/* js/honors.js */
/* =========================================================
   افتخارآفرینان اترک  —  نسخه اصلاح‌شده
   این فایل را به‌طور کامل جایگزین honors.js قبلی کنید.
   ========================================================= */
 
const ATRAK_HONORS_KEY = 'atrak_honors_v1';
const ATRAK_HONORS_HOME_LIMIT_DESKTOP = 4; // چهار افتخارآفرین در پیش‌نمایش دسکتاپ
let ATRAK_HONORS_HOME_START = 0;
let ATRAK_HONORS_HOME_ROTATOR = null;
const ATRAK_HONORS_HOME_ROTATION_MS = 4600; // چرخش خودکار، مانند اسلایدر اخبار
const ATRAK_HONORS_HOME_SLIDE_MS = 720;
 
 
/* ---------- ابزارهای کمکی ---------- */
 
function atrakHonorEscape(value) {
    return String(value == null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function atrakHonorSafePhotoURL(value) {
    const raw = String(value || '').trim();
    if (!raw) return '';
    // New uploads are canvas-compressed JPEG data URLs; retain those and safe HTTPS/local images.
    if (/^data:image\/(?:jpeg|png|webp);base64,/i.test(raw)) return raw;
    try {
        const url = new URL(raw, document.baseURI);
        if (url.protocol === 'https:' || (url.protocol === 'http:' && url.origin === location.origin)) return url.href;
    } catch (error) {}
    return '';
}
 
function atrakHonorIsAdmin() {
    return (typeof state !== 'undefined' && state && state.isAdmin === true);
}
 
/* عکس را کوچک و فشرده می‌کند تا حافظه مرورگر پر نشود */
function atrakHonorCompressImage(file, maxSize, quality) {
    return new Promise(function (resolve, reject) {
        const reader = new FileReader();
 
        reader.onerror = function () { reject(new Error('خواندن فایل ناموفق بود.')); };
 
        reader.onload = function (e) {
            const img = new Image();
 
            img.onerror = function () { reject(new Error('فایل انتخاب‌شده عکس معتبر نیست.')); };
 
            img.onload = function () {
                /* برش مربعی از وسط عکس (برای قاب دایره‌ای) */
                const side = Math.min(img.width, img.height);
                const sx = (img.width - side) / 2;
                const sy = (img.height - side) / 2;
                const out = Math.min(maxSize, side);
 
                const canvas = document.createElement('canvas');
                canvas.width = out;
                canvas.height = out;
 
                const ctx = canvas.getContext('2d');
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, out, out);
                ctx.drawImage(img, sx, sy, side, side, 0, 0, out, out);
 
                resolve(canvas.toDataURL('image/jpeg', quality));
            };
 
            img.src = e.target.result;
        };
 
        reader.readAsDataURL(file);
    });
}
 
 
/* ---------- خواندن / ذخیره ---------- */
 
function getAtrakHonors() {
    try {
        const list = JSON.parse(localStorage.getItem(ATRAK_HONORS_KEY) || '[]');
        return Array.isArray(list) ? list : [];
    } catch (error) {
        return [];
    }
}
 
async function saveAtrakHonors(list) {
    /* اگر حافظه پر باشد خطا می‌دهد؛ در saveAtrakHonor مدیریت می‌شود */
    localStorage.setItem(ATRAK_HONORS_KEY, JSON.stringify(list));
 
    if (typeof syncStateToCloud === 'function') {
        await syncStateToCloud();
    }
}
 
 
/* ---------- نمایش کارت‌ها ---------- */
 
function getAtrakHomeVisibleCount() {
    const width = (typeof window !== 'undefined' && window.innerWidth) ? window.innerWidth : 1200;
    if (width <= 560) return 1;
    if (width <= 900) return 2;
    return ATRAK_HONORS_HOME_LIMIT_DESKTOP;
}

function getAtrakHonorsHomeWindow(all) {
    if (!Array.isArray(all) || !all.length) return [];
    const visibleCount = getAtrakHomeVisibleCount();
    if (all.length <= visibleCount) {
        ATRAK_HONORS_HOME_START = 0;
        return all.slice();
    }
    ATRAK_HONORS_HOME_START = ((ATRAK_HONORS_HOME_START % all.length) + all.length) % all.length;
    // One extra item waits just outside the visible window, ready to slide in.
    const count = Math.min(all.length, visibleCount + 1);
    const result = [];
    for (let i = 0; i < count; i++) result.push(all[(ATRAK_HONORS_HOME_START + i) % all.length]);
    return result;
}

function atrakHonorCardMarkup(student, i, decorative = false) {
    const fullName = (atrakHonorEscape(student.firstName) + ' ' + atrakHonorEscape(student.lastName)).trim();
    const university = atrakHonorEscape(student.university || 'افتخارآفرین مدرسه اترک');
    const deleteMarkup = (!decorative && atrakHonorIsAdmin()) ? `
        <button type="button" class="atrak-honor-delete"
                onclick="deleteAtrakHonor(${Number(student.id)})" aria-label="حذف ${fullName}">×</button>` : '';
    return `
        <article class="atrak-honor-card atrak-honor-ribbon-profile" style="--i:${i}" ${decorative ? 'aria-hidden="true"' : ''}>
            <div class="atrak-honor-photo-wrap">
                <img src="${atrakHonorEscape(atrakHonorSafePhotoURL(student.photo || ''))}"
                     alt="${decorative ? '' : fullName}"
                     class="atrak-honor-photo"
                     loading="lazy" decoding="async">
            </div>
            <div class="atrak-honor-info">
                <div class="atrak-honor-name">${fullName}</div>
                <div class="atrak-honor-university">${university}</div>
                ${deleteMarkup}
            </div>
        </article>`;
}

function atrakSizeHonorsTrack(container) {
    const track = container && container.querySelector('.atrak-honors-track:not(.is-static)');
    if (!track) return;
    const visibleCount = getAtrakHomeVisibleCount();
    const computed = window.getComputedStyle(track);
    const gapValue = parseFloat(computed.columnGap || computed.gap);
    const gap = Number.isFinite(gapValue) ? gapValue : 0;
    const style = window.getComputedStyle(container);
    const width = Math.max(0, container.clientWidth - (parseFloat(style.paddingLeft) || 0) - (parseFloat(style.paddingRight) || 0));
    if (!width) return;
    const cardWidth = Math.max(0, (width - gap * (visibleCount - 1)) / visibleCount);
    track.style.setProperty('--atrak-honor-slide-card-width', cardWidth + 'px');
    track.style.width = 'max-content';
    track.style.maxWidth = 'none';
}

function renderAtrakHonors(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const isHome = (containerId === 'atrakHonorsHomeGrid');
    const all = getAtrakHonors();

    if (isHome) {
        const countEl = document.getElementById('atrakHonorsTotalCount');
        if (countEl) countEl.textContent = all.length.toLocaleString('fa-IR');
        container.classList.remove('atrak-honors-carousel-viewport');
        container.dataset.honorCount = String(all.length);

        if (!all.length) {
            container.innerHTML = `
                <div class="atrak-honors-ribbon-empty" role="status">
                    <span aria-hidden="true">✦</span>
                    هنوز افتخارآفرینی ثبت نشده است؛ به‌زودی نام‌های درخشان اترک اینجا نمایش داده می‌شوند.
                </div>`;
            return;
        }

        const firstItems = all.map((student, i) => atrakHonorCardMarkup(student, i, false)).join('');
        const repeatItems = all.map((student, i) => atrakHonorCardMarkup(student, i, true)).join('');
        container.innerHTML = `
            <div class="atrak-honors-marquee is-moving" role="region" aria-label="گردش پیوسته افتخارآفرینان">
                <div class="atrak-honors-marquee-track">
                    <div class="atrak-honors-marquee-group" data-honors-cycle role="list" aria-label="افتخارآفرینان ثبت‌شده">${firstItems}</div>
                    <div class="atrak-honors-marquee-group" data-honors-cycle role="presentation" aria-hidden="true">${repeatItems}</div>
                </div>
            </div>`;

        const marquee = container.querySelector('.atrak-honors-marquee');
        const track = container.querySelector('.atrak-honors-marquee-track');
        const groups = container.querySelectorAll('[data-honors-cycle]');
        if (!marquee || !track || groups.length !== 2) return;

        const firstGroup = groups[0];
        const secondGroup = groups[1];
        const viewportWidth = Math.max(320, marquee.clientWidth || container.clientWidth || window.innerWidth || 1200);
        const filler = repeatItems;
        let safety = 0;

        // Each cycle must be at least as wide as the viewport. This prevents a blank gap
        // when there are only one or two honors, while keeping the source data untouched.
        while (firstGroup.scrollWidth < viewportWidth * 1.18 && safety < 18) {
            firstGroup.insertAdjacentHTML('beforeend', filler);
            secondGroup.insertAdjacentHTML('beforeend', filler);
            safety++;
        }

        const cycleWidth = Math.ceil(firstGroup.getBoundingClientRect().width);
        const speed = 44; // px/sec; calm, continuous movement
        const duration = Math.max(24, Math.min(150, cycleWidth / speed));
        track.style.setProperty('--atrak-honors-shift', '-' + cycleWidth + 'px');
        track.style.setProperty('--atrak-honors-duration', duration + 's');
        marquee.classList.toggle('is-moving', all.length > 0);
        return;
    }

    if (!all.length) {
        container.innerHTML = '<div class="atrak-honors-empty">هنوز افتخارآفرینی ثبت نشده است.</div>';
        return;
    }

    container.classList.remove('atrak-honors-carousel-viewport');
    container.innerHTML = all.map((student, i) => atrakHonorCardMarkup(student, i, false)).join('');
}
function atrakHonorsRerenderAll() {
    if (document.getElementById('atrakHonorsHomeGrid')) renderAtrakHonors('atrakHonorsHomeGrid');
    if (document.getElementById('atrakHonorsPageGrid')) renderAtrakHonors('atrakHonorsPageGrid');
}
 
 
/* ---------- پنجره افزودن (فقط مدیر) ---------- */
 
function openAtrakHonorAdmin() {
    if (!atrakHonorIsAdmin()) return;
 
    const old = document.getElementById('atrakHonorModal');
    if (old) old.remove();
 
    const modal = document.createElement('div');
    modal.id = 'atrakHonorModal';
    modal.className = 'atrak-honor-modal-overlay';
 
    modal.innerHTML = `
        <div class="atrak-honor-modal">
 
            <button type="button" class="atrak-honor-modal-close"
                    onclick="document.getElementById('atrakHonorModal').remove()">×</button>
 
            <h2>افزودن افتخارآفرین</h2>
 
            <div class="atrak-honor-form">
 
                <div class="atrak-honor-preview" id="atrakHonorPreview">عکس</div>
 
                <label>
                    عکس دانش‌آموز
                    <input type="file" id="atrakHonorPhoto" accept="image/*">
                </label>
 
                <label>
                    نام
                    <input type="text" id="atrakHonorFirstName" placeholder="نام">
                </label>
 
                <label>
                    نام خانوادگی
                    <input type="text" id="atrakHonorLastName" placeholder="نام خانوادگی">
                </label>
 
                <label>
                    دانشگاه / رتبه
                    <input type="text" id="atrakHonorUniversity" placeholder="مثلاً: دانشگاه تهران">
                </label>
 
                <button type="button" class="atrak-honors-save-btn" id="atrakHonorSaveBtn"
                        onclick="saveAtrakHonor()">
                    ذخیره
                </button>
            </div>
        </div>
    `;
 
    /* کلیک روی بیرون پنجره = بستن */
    modal.addEventListener('mousedown', function (e) {
        if (e.target === modal) modal.remove();
    });
 
    document.body.appendChild(modal);
 
    /* پیش‌نمایش دایره‌ای عکس */
    const fileInput = document.getElementById('atrakHonorPhoto');
    fileInput.addEventListener('change', function () {
        const f = fileInput.files[0];
        const box = document.getElementById('atrakHonorPreview');
        if (!f || !box) return;
        const url = URL.createObjectURL(f);
        box.innerHTML = '<img src="' + url + '" alt="" loading="lazy" decoding="async" fetchpriority="low">';
    });
}
 
 
async function saveAtrakHonor() {
    if (!atrakHonorIsAdmin()) return;
 
    const photoInput = document.getElementById('atrakHonorPhoto');
    const firstName  = document.getElementById('atrakHonorFirstName').value.trim();
    const lastName   = document.getElementById('atrakHonorLastName').value.trim();
    const university = document.getElementById('atrakHonorUniversity').value.trim();
    const btn        = document.getElementById('atrakHonorSaveBtn');
 
    if (!photoInput.files[0] || !firstName || !lastName || !university) {
        alert('لطفاً همه اطلاعات (عکس، نام، نام خانوادگی، دانشگاه) را کامل وارد کنید.');
        return;
    }
 
    if (btn) { btn.disabled = true; btn.textContent = 'در حال ذخیره...'; }
 
    try {
        const photo = await atrakHonorCompressImage(photoInput.files[0], 500, 0.82);
 
        const students = getAtrakHonors();
        students.push({
            id: Date.now(),
            photo: photo,
            firstName: firstName,
            lastName: lastName,
            university: university
        });
 
        await saveAtrakHonors(students);
 
        const modal = document.getElementById('atrakHonorModal');
        if (modal) modal.remove();
 
        atrakHonorsRerenderAll();
 
    } catch (error) {
        console.error('خطا در ذخیره افتخارآفرین:', error);
        alert('ذخیره انجام نشد: ' + (error && error.message ? error.message : 'حافظه مرورگر پر است یا عکس مشکل دارد.'));
        if (btn) { btn.disabled = false; btn.textContent = 'ذخیره'; }
    }
}
 
 
async function deleteAtrakHonor(id) {
    if (!atrakHonorIsAdmin()) return;
    if (!confirm('این افتخارآفرین حذف شود؟')) return;
 
    const students = getAtrakHonors().filter(function (s) {
        return Number(s.id) !== Number(id);
    });
 
    await saveAtrakHonors(students);
    atrakHonorsRerenderAll();
}
 
 
/* ---------- اجرای بعد از آماده شدن سایت ---------- */
 
function refreshAtrakHonors() {
    atrakHonorsRerenderAll();
 
    const adminBox = document.getElementById('atrakHonorsAdminBox');
    if (adminBox) {
        adminBox.style.display = atrakHonorIsAdmin() ? 'flex' : 'none';
    }
    startAtrakHonorsHomeRotator();
}

/* نوار پیوستهٔ افتخارآفرینان در صفحهٔ اصلی با حرکت روان CSS اجرا می‌شود. */
function atrakSlideHonorsHomeOnce() {
    /* The home honors area now uses a continuous CSS marquee; no interval is needed. */
}

function startAtrakHonorsHomeRotator() {
    if (ATRAK_HONORS_HOME_ROTATOR !== null) {
        window.clearInterval(ATRAK_HONORS_HOME_ROTATOR);
        ATRAK_HONORS_HOME_ROTATOR = null;
    }
}
window.addEventListener('load', function () {
    setTimeout(refreshAtrakHonors, 300);
});
let atrakHonorsResizeTimer = null;
window.addEventListener('resize', function () {
    if (atrakHonorsResizeTimer !== null) window.clearTimeout(atrakHonorsResizeTimer);
    atrakHonorsResizeTimer = window.setTimeout(function () {
        const homeGrid = document.getElementById('atrakHonorsHomeGrid');
        if (homeGrid && typeof renderAtrakHonors === 'function') renderAtrakHonors('atrakHonorsHomeGrid');
        atrakHonorsResizeTimer = null;
    }, 220);
});

/* نوار افتخارآفرینان با CSS واکنش‌گراست و هنگام resize نیازی به بازسازی ندارد. */
 
;
