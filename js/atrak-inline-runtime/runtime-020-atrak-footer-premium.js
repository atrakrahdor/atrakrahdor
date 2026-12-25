/* ATRAK premium footer interactions */
(function () {
  'use strict';
  window.scrollToPageTop = function () {
    window.scrollTo({ top: 0, behavior: window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
})();


/* Always open the existing standalone contact page (with its phone numbers and address).
   Keep SPA navigation when it succeeds; fall back to the public query route when stale
   client-side routing or an older cached bundle redirects to another page. */
window.atrakOpenContactPage = function (event) {
  if (event) {
    event.preventDefault();
    event.stopPropagation();
  }

  function loadCanonicalContactRoute() {
    try {
      var target = new URL(window.location.href);
      target.searchParams.set('page', 'contact-us');
      target.searchParams.delete('news');
      window.location.assign(target.toString());
    } catch (error) {
      window.location.href = '?page=contact-us';
    }
  }

  try {
    if (typeof window.navigateTo === 'function') {
      window.navigateTo('contact-us');
      window.setTimeout(function () {
        var root = document.getElementById('mainAppContent');
        var contactPage = root && root.querySelector('.atrak-contact-page');
        if (!contactPage) loadCanonicalContactRoute();
      }, 420);
    } else {
      loadCanonicalContactRoute();
    }
  } catch (error) {
    loadCanonicalContactRoute();
  }
  return false;
};
