#!/usr/bin/env node
'use strict';

// Dependency-free release checks for the Atrak static website.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const vm = require('node:vm');
const os = require('node:os');

const ROOT = path.resolve(__dirname, '..');
const errors = [];
const notes = [];

function readText(relativePath) {
  const absolutePath = path.join(ROOT, relativePath);
  return fs.readFileSync(absolutePath, 'utf8');
}

function exists(relativePath) {
  return fs.existsSync(path.join(ROOT, relativePath));
}

function addError(message) {
  errors.push(message);
}

function checkRelativeFile(reference, baseDirectory, label) {
  const cleanReference = reference.split('#', 1)[0].split('?', 1)[0].trim();
  if (cleanReference.includes('__ATRAK_SITE_URL__')) return;
  if (!cleanReference || cleanReference.startsWith('#')) return;
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(cleanReference)) return;
  if (cleanReference.startsWith('/')) {
    addError(`${label}: مسیر ریشه‌ای با هاست GitHub Pages پروژه‌ای ممکن است ناسازگار باشد: ${reference}`);
    return;
  }

  let decoded;
  try {
    decoded = decodeURIComponent(cleanReference);
  } catch {
    addError(`${label}: مسیر URL-encoded نامعتبر است: ${reference}`);
    return;
  }

  const absolutePath = path.resolve(ROOT, baseDirectory, decoded);
  const relativeToRoot = path.relative(ROOT, absolutePath);
  if (relativeToRoot.startsWith('..') || path.isAbsolute(relativeToRoot)) {
    addError(`${label}: مسیر از ریشهٔ مخزن خارج می‌شود: ${reference}`);
    return;
  }
  if (!fs.existsSync(absolutePath)) addError(`${label}: فایل پیدا نشد: ${reference}`);
}

function walkJavaScript(directory) {
  const found = [];
  const visit = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const fullPath = path.join(current, entry.name);
      if (entry.isSymbolicLink()) {
        addError(`لینک نمادین در بسته مجاز نیست: ${path.relative(ROOT, fullPath)}`);
      } else if (entry.isDirectory()) {
        visit(fullPath);
      } else if (entry.isFile() && entry.name.endsWith('.js')) {
        found.push(fullPath);
      }
    }
  };
  visit(directory);
  return found;
}

function validateManifest() {
  const manifest = JSON.parse(readText('MANIFEST.json'));
  const entries = [
    manifest.css,
    ...(manifest.runtime_scripts || []),
    manifest.virtual_lab_engine,
    manifest.post_runtime_script,
    ...(manifest.added_visual_assets || [])
  ].filter(Boolean);

  for (const [relativePath, metadata] of Object.entries(
    manifest.performance_optimization?.additional_files || {}
  )) {
    entries.push({ path: relativePath, ...metadata });
  }

  let checked = 0;
  for (const entry of entries) {
    if (!entry.path || !entry.sha256) continue;
    const absolutePath = path.join(ROOT, entry.path);
    if (!fs.existsSync(absolutePath)) {
      addError(`MANIFEST.json به فایل ناموجود اشاره می‌کند: ${entry.path}`);
      continue;
    }
    const digest = crypto.createHash('sha256').update(fs.readFileSync(absolutePath)).digest('hex');
    if (digest !== entry.sha256) addError(`هش فایل با MANIFEST.json هم‌خوان نیست: ${entry.path}`);
    else checked += 1;
  }
  notes.push(`هش ${checked} منبع ثبت‌شده در MANIFEST.json تأیید شد.`);
}

function validateExamBank() {
  const bank = JSON.parse(readText('data/atrak-exam-bank.json'));
  if (!bank || !Array.isArray(bank.questions) || !Array.isArray(bank.courses)) {
    addError('ساختار بانک آزمون معتبر نیست؛ آرایه‌های questions و courses لازم هستند.');
    return;
  }
  if (bank.questions.length === 0 || bank.courses.length === 0) {
    addError('بانک آزمون خالی است.');
    return;
  }

  const wrapper = readText('data/atrak-exam-bank.js');
  const sandbox = { window: {} };
  try {
    vm.runInNewContext(wrapper, sandbox, { timeout: 5000, filename: 'atrak-exam-bank.js' });
    const fallback = sandbox.window.__ATRAK_EXAM_BANK;
    if (!fallback || JSON.stringify(fallback) !== JSON.stringify(bank)) {
      addError('نسخهٔ JavaScript بانک آزمون با فایل JSON همگام نیست؛ دستور node tools/build-exam-bank.js را اجرا کنید.');
    }
  } catch (error) {
    addError(`اجرای کنترل‌شدهٔ نسخهٔ JavaScript بانک آزمون ناموفق بود: ${error.message}`);
  }
  notes.push(`بانک آزمون: ${bank.questions.length} سؤال و ${bank.courses.length} عنوان درسی.`);
}

function validateHtmlAndCss() {
  const html = readText('index.html');
  const localReferences = [...html.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)];
  for (const match of localReferences) checkRelativeFile(match[1], '', 'index.html');
  notes.push(`${localReferences.length} ارجاع src/href در HTML بررسی شد.`);

  const cssFiles = ['assets/css/atrak-complete.css', 'assets/css/atrak-fonts.css'];
  let cssReferenceCount = 0;
  for (const cssPath of cssFiles) {
    const css = readText(cssPath);
    const cssReferences = [...css.matchAll(/url\(\s*(?:(['"])(.*?)\1|([^)]*))\s*\)/gi)];
    for (const match of cssReferences) {
      const reference = (match[2] ?? match[3] ?? '').trim();
      if (/^(?:data:|https?:|\/\/|#|var\()/i.test(reference)) continue;
      checkRelativeFile(reference, path.dirname(cssPath), cssPath);
    }
    cssReferenceCount += cssReferences.length;
  }

  const fontCss = readText('assets/css/atrak-fonts.css');
  if (!fontCss.includes('"Vazirmatn", "AtrakOfflineArabic"')) addError('فونت محلی باید fallback مستقیم فونت Vazirmatn باشد.');
  if (!fontCss.includes('font-display: swap;')) addError('نمایش بدون انتظار فونت (font-display: swap) تنظیم نشده است.');
  const selectionCss = readText('assets/css/atrak-selection.css');
  if (!html.includes('assets/css/atrak-selection.css?v=exact-pink-selection-ff5789-20261225')) {
    addError('استایل انتخاب متن صورتیِ مطابق نمونه در HTML بارگذاری نشده است.');
  }
  if (!selectionCss.toLowerCase().includes('#ff5789') || !selectionCss.toLowerCase().includes('#ffffff') ||
      !selectionCss.includes('*::selection') || !selectionCss.includes('*::-moz-selection') ||
      !selectionCss.includes('!important')) {
    addError('رنگ انتخاب متن یا اولویت سراسری آن با نمونه هماهنگ نیست.');
  }
  const selectionInline = html.includes('id="atrak-final-global-text-selection"') && html.includes('background-color: #FF5789 !important');
  if (!selectionInline) addError('قانون نهایی انتخاب متن برای جلوگیری از تداخل CSS در HTML وجود ندارد.');
  const introIconCss = readText('assets/css/atrak-intro-heading-icon.css');
  if (!html.includes('assets/css/atrak-intro-heading-icon.css?v=intro-heading-icon-52-20261225') ||
      !introIconCss.includes('width: 52px !important') || !introIconCss.includes('width: 48px !important')) {
    addError('افزایش اندازه آیکون کنار عنوان معرفی در دسکتاپ و موبایل کامل نیست.');
  }
  notes.push('رنگ انتخاب متن مطابق نمونه، اولویت سراسری CSS و اندازه آیکون معرفی بررسی شد.');

  const mainCss = readText('assets/css/atrak-complete.css');
  if (!mainCss.includes('Vazirmatn,AtrakOfflineArabic,Tahoma')) addError('fallback فونت در استایل‌های مستقیم سایت کامل نیست.');
  const labJs = readText('js/atrak-virtual-lab.js');
  if (labJs.includes('Vazirmatn,Tahoma') || labJs.includes('Vazirmatn, Tahoma')) addError('Canvas آزمایشگاه از فونت محلی fallback استفاده نمی‌کند.');
  const honorsMain = readText('js/atrak-inline-runtime/runtime-001-atrak-bundle.js');
  const honorsLoop = readText('js/atrak-inline-runtime/runtime-003-atrak-v1069-47-honors-seamless-loop.js');
  const honorsCopy = 'در اترک، به مسیر یادگیری، تلاش و شکوفایی استعدادهای دانش‌آموزان افتخار می‌کنیم.';
  if (!honorsMain.includes(honorsCopy) || !honorsLoop.includes(honorsCopy)) addError('متن حرفه‌ای بخش افتخارآفرینان در همهٔ مسیرهای رندر ثبت نشده است.');
  if (honorsMain.includes('هنوز افتخارآفرینی ثبت نشده است') || honorsLoop.includes('هنوز افتخارآفرینی ثبت نشده است')) addError('متن قدیمی و نامناسب بخش افتخارآفرینان هنوز در کد وجود دارد.');
  for (const weight of [400, 500, 600, 700]) {
    if (!fontCss.includes(`font-weight: ${weight === 700 ? '700 900' : weight}`)) {
      addError(`فونت آفلاین وزن ${weight} در CSS تعریف نشده است.`);
    }
    const fontFile = `assets/fonts/atrak-offline-arabic-${weight}.woff2`;
    const fontBytes = fs.readFileSync(path.join(ROOT, fontFile));
    if (fontBytes.subarray(0, 4).toString('ascii') !== 'wOF2') {
      addError(`فایل فونت WOFF2 معتبر نیست: ${fontFile}`);
    }
  }
  if (!html.includes('assets/fonts/atrak-offline-arabic-400.woff2?v=fontfallback-20261225')) {
    addError('پیش‌بارگذاری فونت فارسی در HTML وجود ندارد.');
  }
  notes.push(`${cssReferenceCount} ارجاع url() در CSS بررسی شد؛ چهار وزن فونت WOFF2 و پیش‌بارگذاری فونت تأیید شد.`);
}

function validateSEO() {
  const html = readText('index.html');
  const requiredText = [
    'مدرسه آموزش از راه دور اترک',
    'atrakSeoCanonicalBoot',
    'atrakSeoStaticContent',
    'مدرسه آنلاین بجنورد',
    'atrak-social-preview.jpg',
    'atrak-seo.css',
    '__ATRAK_SITE_URL__'
  ];
  for (const token of requiredText) {
    if (!html.includes(token)) addError(`نشانهٔ SEO ضروری در index.html یافت نشد: ${token}`);
  }
  const match = html.match(/<script id="atrakSeoStructuredData" type="application\/ld\+json">([\s\S]*?)<\/script>/);
  if (!match) addError('دادهٔ ساختاریافتهٔ مدرسه در HTML وجود ندارد.');
  else {
    try {
      const schema = JSON.parse(match[1]);
      if (schema['@type'] !== 'School' || !schema.address || !schema.telephone || !schema.sameAs) {
        addError('فیلدهای اصلی دادهٔ ساختاریافتهٔ مدرسه ناقص است.');
      }
    } catch (error) { addError(`JSON-LD مدرسه معتبر نیست: ${error.message}`); }
  }
  const builder = readText('tools/build-seo.js');
  if (!builder.includes('sitemap.xml') || !builder.includes('robots.txt') || !builder.includes('school')) {
    addError('ساخت نقشهٔ سایت یا robots.txt در ابزار انتشار SEO ناقص است.');
  }
  const workflow = readText('.github/workflows/pages.yml');
  if (!workflow.includes('cp index.html .nojekyll _site/')) addError('گردش‌کار GitHub Pages باید index.html را به _site کپی کند.');

  const temporaryOutput = fs.mkdtempSync(path.join(os.tmpdir(), 'atrak-seo-check-'));
  try {
    const build = spawnSync(process.execPath, [path.join(ROOT, 'tools/build-seo.js'), 'https://preview.example/atrak/', temporaryOutput], { encoding: 'utf8' });
    if (build.status !== 0) addError(`ساخت آزمایشی SEO ناموفق بود: ${(build.stderr || build.stdout || '').trim()}`);
    else {
      const builtIndex = fs.readFileSync(path.join(temporaryOutput, 'index.html'), 'utf8');
      const sitemap = fs.readFileSync(path.join(temporaryOutput, 'sitemap.xml'), 'utf8');
      const robots = fs.readFileSync(path.join(temporaryOutput, 'robots.txt'), 'utf8');
      if (builtIndex.includes('__ATRAK_SITE_URL__')) addError('جای‌نگهدار URL در HTML خروجی Build باقی مانده است.');
      if (!builtIndex.includes('https://preview.example/atrak/assets/images/atrak-social-preview.jpg')) addError('URL تصویر اجتماعی در Build کامل نشده است.');
      if (!sitemap.includes('https://preview.example/atrak/?page=school')) addError('URL صفحه معرفی مدرسه در sitemap نیست.');
      if ((sitemap.match(/<loc>/g) || []).length !== 21) addError('تعداد URLهای sitemap با فهرست صفحات عمومی هماهنگ نیست.');
      if (!robots.includes('Sitemap: https://preview.example/atrak/sitemap.xml')) addError('مسیر sitemap در robots.txt صحیح نیست.');
    }
  } finally {
    fs.rmSync(temporaryOutput, { recursive: true, force: true });
  }
  notes.push('متادیتا، JSON-LD مدرسه، محتوای پیش‌رندرشده، تصویر اشتراک‌گذاری و Build آزمایشی sitemap/robots بررسی شد.');
}

function validateJavaScript() {
  const directories = ['js', 'data', 'tools'];
  const files = directories.flatMap((directory) => walkJavaScript(path.join(ROOT, directory)));
  for (const file of files) {
    const result = spawnSync(process.execPath, ['--check', file], { encoding: 'utf8' });
    if (result.status !== 0) {
      const relativePath = path.relative(ROOT, file);
      addError(`خطای نحوی JavaScript در ${relativePath}: ${(result.stderr || result.stdout || '').trim()}`);
    }
  }
  notes.push(`نحو ${files.length} فایل JavaScript بررسی شد.`);
}

function validateRequiredFiles() {
  const required = [
    'index.html',
    '.nojekyll',
    'MANIFEST.json',
    'assets/css/atrak-complete.css',
    'assets/css/atrak-fonts.css',
    'assets/css/atrak-seo.css',
    'assets/css/atrak-selection.css',
    'assets/css/atrak-intro-heading-icon.css',
    'assets/fonts/atrak-offline-arabic-400.woff2',
    'assets/fonts/atrak-offline-arabic-500.woff2',
    'assets/fonts/atrak-offline-arabic-600.woff2',
    'assets/fonts/atrak-offline-arabic-700.woff2',
    'assets/images/atrak-social-preview.jpg',
    'tools/build-seo.js',
    'data/atrak-exam-bank.json',
    'data/atrak-exam-bank.js',
    'js/atrak-virtual-lab.js',
    'js/atrak-virtual-lab-launcher.js'
  ];
  for (const relativePath of required) {
    if (!exists(relativePath)) addError(`فایل ضروری موجود نیست: ${relativePath}`);
  }
}

function main() {
  validateRequiredFiles();
  validateHtmlAndCss();
  validateExamBank();
  validateSEO();
  validateJavaScript();
  validateManifest();

  if (errors.length) {
    process.stderr.write(`\nاعتبارسنجی ناموفق بود؛ ${errors.length} مورد نیازمند اصلاح است:\n`);
    for (const error of errors) process.stderr.write(`- ${error}\n`);
    process.exitCode = 1;
    return;
  }

  process.stdout.write('اعتبارسنجی نسخهٔ انتشار اترک موفق بود.\n');
  for (const note of notes) process.stdout.write(`- ${note}\n`);
}

try {
  main();
} catch (error) {
  console.error(`اجرای اعتبارسنجی ناموفق بود: ${error.stack || error.message}`);
  process.exitCode = 1;
}
