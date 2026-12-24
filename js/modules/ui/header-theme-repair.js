/* js/header-theme-repair.js */
/* Atrak header/theme/menu reliability patch */
(function(){
  'use strict';
  function dark(){ return document.body.getAttribute('data-theme') === 'dark'; }
  function applyHeaderTheme(){
    var isDark=dark();
    var bar=document.getElementById('pageNavigationBar');
    if(bar){
      bar.style.background=isDark?'rgba(24, 20, 43, .78)':'rgba(255,255,255,.52)';
      bar.style.color=isDark?'#f8eaf7':'#3e1745';
      bar.querySelectorAll('button,a').forEach(function(el){
        el.style.color=isDark?'#f8eaf7':'#3e1745';
      });
    }
    document.querySelectorAll('.theme-toggle-btn,.admin-quick-btn,.student-login-btn,.nav-social-link,#compactThemeToggleBtn,#compactThemeToggle').forEach(function(el){
      el.style.color=isDark?'#fff0fa':'#98265f';
      el.style.background=isDark?'rgba(255,255,255,.09)':'rgba(255,255,255,.82)';
      el.style.borderColor=isDark?'rgba(255,220,245,.2)':'rgba(219,39,119,.16)';
    });
    var second=document.getElementById('atrakSecondNavbar');
    if(second){
      second.style.background=isDark?'rgba(35,25,48,.94)':'rgba(255,246,251,.94)';
      second.querySelectorAll('button').forEach(function(el){el.style.color=isDark?'#fff0fa':'#75204f';});
    }
  }
  function refreshTheme(){
    applyHeaderTheme();
    [0,80,250].forEach(function(ms){setTimeout(applyHeaderTheme,ms);});
  }
  document.addEventListener('DOMContentLoaded',function(){
    refreshTheme();
    var themeBtn=document.getElementById('themeToggleBtn');
    if(themeBtn) themeBtn.addEventListener('click',function(){setTimeout(refreshTheme,0);});
    document.addEventListener('click',function(e){
      var t=e.target.closest('#compactThemeToggleBtn,#compactThemeToggle,[data-action="toggle-theme"]');
      if(t && typeof window.toggleTheme==='function') setTimeout(refreshTheme,0);
    });
    /* Robust click behavior for the nested grade menus */
    document.querySelectorAll('.atrak-maghta-title').forEach(function(btn){
      btn.setAttribute('aria-haspopup','true');
      btn.setAttribute('aria-expanded','false');
      btn.addEventListener('click',function(e){
        e.preventDefault(); e.stopPropagation();
        var item=btn.closest('.atrak-maghta-item');
        if(!item) return;
        var was=item.classList.contains('submenu-open');
        item.parentElement.querySelectorAll('.atrak-maghta-item').forEach(function(other){
          other.classList.remove('submenu-open');
          var b=other.querySelector('.atrak-maghta-title'); if(b)b.setAttribute('aria-expanded','false');
        });
        if(!was){item.classList.add('submenu-open');btn.setAttribute('aria-expanded','true');}
      });
    });
    document.addEventListener('click',function(e){
      if(!e.target.closest('.atrak-second-dropdown')){
        document.querySelectorAll('.atrak-second-dropdown.open').forEach(function(d){d.classList.remove('open');});
        document.querySelectorAll('.atrak-maghta-item.submenu-open').forEach(function(d){d.classList.remove('submenu-open');});
      }
    });
    /* Atrak v72: keep all three header rows in normal document flow.
       The browser therefore scrolls them out naturally in visual order:
       brand header, main navigation, then page navigation. */
    var topNav=document.querySelector('.top-navbar');
    var secondNav=document.getElementById('atrakSecondNavbar');
    if(topNav) topNav.classList.remove('atrak-header-away');
    if(secondNav) secondNav.classList.remove('atrak-header-away', 'second-nav-scrolled');
  });
  document.addEventListener('click',function(e){
    if(e.target.closest('#themeToggleBtn,.theme-toggle-btn')){
      setTimeout(refreshTheme,0);
    }
  });
  var observer=new MutationObserver(function(){refreshTheme();});
  function watch(){if(document.body)observer.observe(document.body,{attributes:true,attributeFilter:['data-theme']});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch();
})();
;
