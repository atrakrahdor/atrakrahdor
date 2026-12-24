/*
 * Atrak modular runtime loader.
 * Intentionally parser-blocking: preserves the legacy single-file bootstrap order.
 * Do not add async/defer here unless the runtime is migrated to an explicit init lifecycle.
 */
(function () {
  'use strict';
  var mainBundleFiles = ["js/modules/core/fixes.js", "js/modules/core/icons.js", "js/modules/core/navbar.js", "js/modules/core/main-functions-01-news-and-materials.js", "js/modules/core/main-functions-02-site-search.js", "js/modules/core/main-functions-03-dynamic-elements.js", "js/modules/core/main-functions-04-theme-navigation.js", "js/modules/core/main-functions-05-lesson-pages.js", "js/modules/core/main-functions-08-student-chat-carousel.js", "js/modules/core/main-flow-01-foundation-and-news.js", "js/modules/core/main-views-01-intro-public-school-faq.js", "js/modules/core/main-views-02-news-history-services.js", "js/modules/core/main-views-03-home-page.js", "js/modules/core/main-views-04-virtual-and-lms.js", "js/modules/core/main-views-05-middle-school-and-lesson-pages.js", "js/modules/core/main-views-06-upper-grades-and-theory.js", "js/modules/core/main-views-07-support-resources-and-certificates.js", "js/modules/core/main-views-bootstrap.js", "js/modules/core/main-flow-02-search-and-dynamic-init.js", "js/modules/core/main-flow-03-course-and-admin-init.js", "js/modules/core/main-flow-04-student-lms-chat-init.js", "js/modules/questions/questions-functions-01-question-bank-admin-core.js", "js/modules/questions/questions-functions-02-category-and-chapter-functions.js", "js/modules/questions/questions-functions-03-legacy-question-utilities.js", "js/modules/questions/questions-functions-04-video-and-navigation.js", "js/modules/questions/questions-flow-01-storage-and-admin-init.js", "js/modules/questions/questions-flow-02-cloud-and-sync.js", "js/modules/questions/questions-flow-03-question-runtime-overrides.js", "js/modules/questions/questions-flow-04-video-and-navigation-init.js", "js/modules/content/news.js", "js/modules/content/comments.js", "js/modules/content/honors.js", "js/modules/integrations/supabase.js", "js/modules/lms/lms-fix.js", "js/modules/ui/floating-icons.js", "js/modules/ui/hero-polish.js", "js/modules/ui/nav-fix.js", "js/modules/ui/header-theme-repair.js", "js/modules/ui/responsive-header-final.js", "js/modules/ui/smooth-wheel-lenis-inspired-v45.js", "js/modules/ui/zz-enhancements-v46.js"];
  var holders = Array.prototype.slice.call(
    document.querySelectorAll('script[type=\"application/x-atrak-inline\"][data-standalone-source]')
  );
  function escapeAttribute(value) {
    return String(value).replace(/&/g, '&amp;').replace(/\"/g, '&quot;').replace(/</g, '&lt;');
  }
  var tags = [];
  holders.forEach(function (holder) {
    var src = holder.getAttribute('data-standalone-source');
    if (!src || src.indexOf('..') !== -1 || src.charAt(0) === '/') {
      console.error('Atrak runtime module path rejected:', src);
      return;
    }
    var moduleFiles = holder.getAttribute('data-module-group') === 'main-core' ? mainBundleFiles : [src];
    moduleFiles.forEach(function (moduleSrc, index) {
      var attributes = [];
      if (index === 0 && holder.id) attributes.push('id=\"' + escapeAttribute(holder.id) + '\"');
      if (index === 0) {
        Array.prototype.slice.call(holder.attributes).forEach(function (attr) {
          if (attr.name.indexOf('data-') === 0 && attr.name !== 'data-standalone-source' && attr.name !== 'data-module-group') {
            attributes.push(attr.name + '=\"' + escapeAttribute(attr.value) + '\"');
          }
        });
      }
      tags.push('<script src=\"./' + escapeAttribute(moduleSrc) + '\" ' + attributes.join(' ') + '><\/script>');
    });
    holder.remove();
  });
  tags.push('<script id=\"atrak-standalone-virtual-lab-engine\" src=\"./js/virtual-lab-engine.js\"><\/script>');
  document.write(tags.join(''));
})();
