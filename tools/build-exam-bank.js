#!/usr/bin/env node
'use strict';

// Keep the file:// fallback in sync with the canonical hosted JSON bank.
const fs = require('node:fs');
const path = require('node:path');

const projectRoot = path.resolve(__dirname, '..');
const sourcePath = path.join(projectRoot, 'data', 'atrak-exam-bank.json');
const targetPath = path.join(projectRoot, 'data', 'atrak-exam-bank.js');

function main() {
  const raw = fs.readFileSync(sourcePath, 'utf8');
  const bank = JSON.parse(raw);

  if (!bank || typeof bank !== 'object' || !Array.isArray(bank.questions) || !Array.isArray(bank.courses)) {
    throw new Error('ساختار بانک آزمون معتبر نیست؛ باید آرایه‌های questions و courses وجود داشته باشند.');
  }

  const output = [
    '/* Generated from atrak-exam-bank.json by tools/build-exam-bank.js. */',
    `window.__ATRAK_EXAM_BANK = ${JSON.stringify(bank)};`,
    ''
  ].join('\n');

  fs.writeFileSync(targetPath, output, 'utf8');
  process.stdout.write(`نسخهٔ file:// بانک آزمون به‌روزرسانی شد: ${bank.questions.length} سؤال و ${bank.courses.length} عنوان درسی.\n`);
}

try {
  main();
} catch (error) {
  console.error(`ساخت فایل بانک آزمون ناموفق بود: ${error.message}`);
  process.exitCode = 1;
}
