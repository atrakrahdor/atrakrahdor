(function(){
 'use strict';
 if(window.__atrakV28ChatErgonomics)return;
 window.__atrakV28ChatErgonomics=true;
 var mobile=window.matchMedia?window.matchMedia('(max-width:700px)'):{matches:false};
 function byId(id){return document.getElementById(id);}
 function resizeTextArea(el,max){if(!el||el.tagName!=='TEXTAREA')return;el.style.height='auto';el.style.height=Math.min(max||140,Math.max(50,el.scrollHeight))+'px';}
 function scrollToLatest(container){if(!container)return;requestAnimationFrame(function(){container.scrollTop=container.scrollHeight;});}
 function prepareInput(el,kind){
  if(!el)return;
  el.setAttribute('inputmode','text');el.setAttribute('enterkeyhint','send');el.setAttribute('autocapitalize','sentences');
  el.addEventListener('focus',function(){
   setTimeout(function(){
    if(window.visualViewport){document.documentElement.style.setProperty('--atrak-visual-height',Math.max(240,Math.round(visualViewport.height))+'px');document.documentElement.style.setProperty('--atrak-visual-top',Math.max(0,Math.round(visualViewport.offsetTop||0))+'px');}
    resizeTextArea(el,140);
    var panel=kind==='ai'?byId('atrakAiMessages'):byId('chatMessages');scrollToLatest(panel);
   },140);
  });
 }
 prepareInput(byId('atrakAiInput'),'ai');
 prepareInput(byId('chatInput'),'support');
 document.addEventListener('focusin',function(e){
  if(!mobile.matches||!e.target)return;
  var t=e.target;
  if(t.closest&&t.closest('#consultationModal #form-chat-controls')){
   setTimeout(function(){
    var box=byId('form-chat-controls');if(box&&t.scrollIntoView)t.scrollIntoView({block:'nearest',behavior:'smooth'});
    if(window.visualViewport){document.documentElement.style.setProperty('--atrak-visual-height',Math.max(240,Math.round(visualViewport.height))+'px');document.documentElement.style.setProperty('--atrak-visual-top',Math.max(0,Math.round(visualViewport.offsetTop||0))+'px');}
   },160);
  }
 },true);
 document.addEventListener('click',function(e){
  if(!mobile.matches||!e.target||!e.target.closest)return;
  if(e.target.closest('#atrakAiSend,.chat-send-btn')){
   setTimeout(function(){scrollToLatest(byId(e.target.closest('#atrakAiRoot')?'atrakAiMessages':'chatMessages'));},80);
  }
 },true);
 // The site theme is the only theme authority for all three chat workspaces.
 function applySiteTheme(){
  var t=(document.body&&document.body.getAttribute('data-theme'))||(document.documentElement.getAttribute('data-theme'))||'light';
  t=String(t).toLowerCase()==='dark'?'dark':'light';
  var r=byId('atrakAiRoot');if(r){r.setAttribute('data-theme',t);r.style.colorScheme=t;}
  ['chatModal','consultationModal'].forEach(function(id){var p=byId(id);if(p){p.style.colorScheme=t;p.dataset.siteTheme=t;}});
 }
 applySiteTheme();
 var themeObserver=new MutationObserver(applySiteTheme);
 themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 if(document.body)themeObserver.observe(document.body,{attributes:true,attributeFilter:['data-theme']});
})();
