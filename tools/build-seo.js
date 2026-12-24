#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const baseInput = process.argv[2];
const outputDir = path.resolve(process.argv[3] || path.join(ROOT, '_site'));

if (!baseInput) {
  console.error('Usage: node tools/build-seo.js https://owner.github.io/repository [output-directory]');
  process.exit(2);
}

let parsed;
try { parsed = new URL(baseInput); }
catch { console.error('Base URL معتبر نیست.'); process.exit(2); }
if (parsed.protocol !== 'https:' || parsed.search || parsed.hash) {
  console.error('نشانی پایه باید HTTPS و بدون query یا hash باشد.');
  process.exit(2);
}
const baseUrl = parsed.toString().replace(/\/+$/, '') + '/';
fs.mkdirSync(outputDir, { recursive: true });

const sourceIndex = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const builtIndex = sourceIndex.replaceAll('__ATRAK_SITE_URL__', baseUrl);
if (builtIndex.includes('__ATRAK_SITE_URL__')) {
  console.error('جای‌نگهدار دامنه در HTML جایگزین نشده است.');
  process.exit(1);
}
fs.writeFileSync(path.join(outputDir, 'index.html'), builtIndex, 'utf8');

// Only routes declared as public in the site's route-aware SEO_DATA are listed.
// Protected student/LMS routes and ephemeral news-detail query URLs are omitted.
const publicRoutes = [
  'school', 'online-school', 'faq', 'news-archive', 'honors', 'distance-history',
  'services', 'virtual-edu', 'monitoring', 'support', 'support-center',
  'contact-us', 'footer-registration', 'footer-trust', 'resources', 'certificate',
  'maghta', 'maghta-m1', 'maghta-m2', 'maghta-kardanesh'
];
const locations = [baseUrl, ...publicRoutes.map((route) => `${baseUrl}?page=${encodeURIComponent(route)}`)];
const xmlEscape = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&apos;');
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  locations.map((url) => `  <url><loc>${xmlEscape(url)}</loc></url>`).join('\n') +
  `\n</urlset>\n`;
fs.writeFileSync(path.join(outputDir, 'sitemap.xml'), sitemap, 'utf8');

const robots = `User-agent: *\nAllow: /\n\nSitemap: ${baseUrl}sitemap.xml\n`;
fs.writeFileSync(path.join(outputDir, 'robots.txt'), robots, 'utf8');

console.log(`SEO build successful: ${locations.length} public URLs, base ${baseUrl}`);
