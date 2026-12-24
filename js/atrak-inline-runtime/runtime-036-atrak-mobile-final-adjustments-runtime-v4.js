/* Apply the three phone-only refinements after the legacy layout scripts have
   finished their initial pass, and again if the routed home view is rebuilt. */
(function () {
  'use strict';
  var query = window.matchMedia ? window.matchMedia('(max-width: 760px)') : null;
  function isMobile() { return query ? query.matches : window.innerWidth <= 760; }
  function syncAtrakMobileRefinements() {
    var mobile = isMobile();
    var brandSub = document.querySelector('header.top-navbar > .brand-container > .brand-sub');
    if (brandSub) {
      if (mobile) brandSub.style.setProperty('display', 'none', 'important');
      else brandSub.style.removeProperty('display');
    }

    var hero = document.querySelector('main#mainAppContent #atrakHero');
    if (hero) {
      if (mobile) {
        hero.style.setProperty('padding-top', '24px', 'important');
        hero.style.setProperty('padding-bottom', '18px', 'important');
      } else {
        hero.style.removeProperty('padding-top');
        hero.style.removeProperty('padding-bottom');
      }
    }

    var announcements = document.querySelector('main#mainAppContent section.atrak-announcements-shell');
    var announcementsHeading = announcements && announcements.firstElementChild;
    if (announcementsHeading) {
      if (mobile) announcementsHeading.style.setProperty('display', 'none', 'important');
      else announcementsHeading.style.removeProperty('display');
    }
  }

  syncAtrakMobileRefinements();
  window.addEventListener('resize', syncAtrakMobileRefinements, { passive: true });
  if (query && query.addEventListener) query.addEventListener('change', syncAtrakMobileRefinements);
  if (document.body && window.MutationObserver) {
    var observer = new MutationObserver(syncAtrakMobileRefinements);
    observer.observe(document.body, { childList: true, subtree: true });
  }
  document.addEventListener('DOMContentLoaded', syncAtrakMobileRefinements, { once: true });
})();
