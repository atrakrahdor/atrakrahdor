(function () {
  'use strict';
  var ORIGINAL_INTRO_PHOTO = 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80';
  function restorePhotoSource(img) {
    if (!img) return;
    var current = (img.getAttribute('src') || '').trim();
    if (!current || /atrak-logo|logo\.(?:png|webp)/i.test(current) || /^data:image\//i.test(current)) {
      img.setAttribute('src', ORIGINAL_INTRO_PHOTO);
    }
    img.setAttribute('alt', 'تصویر کتاب‌های آموزشی برای معرفی مدرسه اترک');
    img.setAttribute('fetchpriority', 'high');
    img.setAttribute('decoding', 'async');
    img.addEventListener('error', function () {
      var frame = img.closest('#frame-intro');
      if (frame) frame.classList.add('atrak-intro-photo-unavailable');
      img.classList.add('atrak-intro-photo-failed');
    }, { once: true });
  }
  function scan(root) {
    if (!root || !root.querySelectorAll) return;
    if (root.id === 'img-intro') restorePhotoSource(root);
    root.querySelectorAll('#img-intro').forEach(restorePhotoSource);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { scan(document); }, { once: true });
  } else { scan(document); }
  var observer = new MutationObserver(function (records) {
    for (var i = 0; i < records.length; i++) {
      records[i].addedNodes.forEach(function (node) { if (node.nodeType === 1) scan(node); });
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
