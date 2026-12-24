/* Atrak v96 — accessible, per-section study mode for LMS reading and questions. */
(function () {
  'use strict';

  if (window.AtrakStudyMode) return;

  var ROOT_ID = 'mainAppContent';
  var BUTTON_CLASS = 'atrak-study-toggle';
  var TOOLBAR_CLASS = 'atrak-study-toolbar';
  var READY_ATTR = 'data-atrak-study-ready';
  var observer = null;
  var scheduled = false;

  function makeToolbar(targets, beforeNode) {
    targets = (Array.isArray(targets) ? targets : [targets]).filter(Boolean);
    if (!targets.length || !beforeNode || !beforeNode.parentNode) return null;
    if (beforeNode.previousElementSibling && beforeNode.previousElementSibling.classList.contains(TOOLBAR_CLASS)) {
      return beforeNode.previousElementSibling;
    }
    if (targets.some(function (target) { return target.getAttribute(READY_ATTR) === '1'; })) return null;

    targets.forEach(function (target) {
      target.setAttribute(READY_ATTR, '1');
      target.classList.add('atrak-study-surface');
    });

    var toolbar = document.createElement('div');
    toolbar.className = TOOLBAR_CLASS;
    toolbar.setAttribute('data-lms-control', '1');

    var button = document.createElement('button');
    button.type = 'button';
    button.className = BUTTON_CLASS;
    button.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-label', 'فعال کردن حالت مطالعه برای این بخش');
    button.innerHTML =
      '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"></path>' +
      '<path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h8M8 10h6"></path></svg>' +
      '<span class="atrak-study-label">حالت مطالعه</span>' +
      '<span class="atrak-study-status">خاموش</span>';

    button.addEventListener('click', function () {
      var active = button.getAttribute('aria-pressed') !== 'true';
      targets.forEach(function (target) {
        target.classList.toggle('is-study-mode', active);
      });
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
      button.setAttribute('aria-label', active
        ? 'خاموش کردن حالت مطالعه برای این بخش'
        : 'فعال کردن حالت مطالعه برای این بخش');
      var label = button.querySelector('.atrak-study-label');
      var status = button.querySelector('.atrak-study-status');
      if (label) label.textContent = active ? 'خروج از حالت مطالعه' : 'حالت مطالعه';
      if (status) status.textContent = active ? 'روشن' : 'خاموش';
    });

    toolbar.appendChild(button);
    beforeNode.parentNode.insertBefore(toolbar, beforeNode);
    return toolbar;
  }

  function directChildWithStyle(section, token) {
    if (!section) return null;
    return Array.prototype.find.call(section.children, function (child) {
      return (child.getAttribute('style') || '').indexOf(token) !== -1;
    }) || null;
  }

  function attachQuestionChapter(root) {
    var back = root.querySelector('#lmsBackBtn');
    if (!back) return;
    var section = back.closest('section');
    if (!section) return;
    var target = directChildWithStyle(section, 'min-height');
    if (target) makeToolbar(target, target);
  }

  function attachM1QuestionList(root) {
    var back = root.querySelector('#m1-student-question-back');
    if (!back) return;
    var section = back.closest('section');
    if (!section) return;
    var target = directChildWithStyle(section, 'max-width:900px') ||
      Array.prototype.find.call(section.children, function (child) {
        return child.querySelector && child.querySelector('.glass-card');
      });
    if (target) makeToolbar(target, target);
  }

  function attachLegacyQuestionList(root) {
    var surfaces = root.querySelectorAll('.question-content-box, .atrak-lesson-text-content, .lesson-text-content, .lesson-reading-content, .lms-reading-content, [data-lms-reading]');
    surfaces.forEach(function (target) {
      if (target.getAttribute(READY_ATTR) === '1') return;
      makeToolbar(target, target);
    });
  }

  function attachNoteList(root) {
    if (!root.querySelector('.g7-note-row')) return;
    var first = root.querySelector('.g7-note-row');
    var section = first.closest('section');
    if (!section || section.querySelector('.' + TOOLBAR_CLASS)) return;
    var rows = Array.prototype.slice.call(section.querySelectorAll('.g7-note-row'));
    if (!rows.length) return;
    var group = document.createElement('div');
    group.className = 'atrak-study-notes-group';
    group.setAttribute('data-atrak-study-notes', '1');
    first.parentNode.insertBefore(group, first);
    rows.forEach(function (row) { group.appendChild(row); });
    makeToolbar(group, group);
  }

  function scan() {
    scheduled = false;
    var root = document.getElementById(ROOT_ID);
    if (!root) return;

    attachQuestionChapter(root);
    attachM1QuestionList(root);
    attachLegacyQuestionList(root);

    var view = '';
    try { view = window.state && window.state.currentView || ''; } catch (e) {}
    if (view === 'lesson-notes' || root.querySelector('.g7-note-row')) {
      attachNoteList(root);
    }
  }

  function scheduleScan() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(scan);
  }

  function init() {
    var root = document.getElementById(ROOT_ID);
    if (!root) return;
    scan();
    if (window.MutationObserver) {
      observer = new MutationObserver(scheduleScan);
      observer.observe(root, { childList: true, subtree: true });
    }
  }

  window.AtrakStudyMode = {
    refresh: scheduleScan,
    version: '96'
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
