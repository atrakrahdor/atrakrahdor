/* Atrak v97 — deterministic anchor fallback for second-header navigation. */
(function(){
  'use strict';
  var nav=document.getElementById('atrakSecondNavbar');
  if(!nav) return;
  // Preserve semantic buttons used only to expand a dropdown; all route controls are links.
  nav.querySelectorAll('a[href]').forEach(function(a){
    if(!a.hasAttribute('aria-label') && !a.getAttribute('title')) a.setAttribute('data-atrak-nav-link','true');
    a.setAttribute('rel', a.target==='_blank' ? 'noopener noreferrer' : (a.getAttribute('rel')||''));
  });
})();
