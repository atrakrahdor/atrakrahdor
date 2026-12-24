(function(){
 'use strict';
 if(window.__atrakV27MobileRuntime) return;
 window.__atrakV27MobileRuntime=true;
 var mobileQuery=window.matchMedia ? window.matchMedia('(max-width:700px)') : {matches:false};
 var root=document.documentElement, body=document.body;
 var previousOverflow=null, previousBodyOverflow=null, raf=0, pageLocked=false;
 function isMobile(){return !!(mobileQuery&&mobileQuery.matches);}
 function el(id){return document.getElementById(id);}
 function syncViewport(){
  var vv=window.visualViewport;
  var h=vv&&vv.height?vv.height:window.innerHeight;
  var t=vv&&typeof vv.offsetTop==='number'?vv.offsetTop:0;
  if(!h||!isFinite(h))h=window.innerHeight||innerHeight;
  root.style.setProperty('--atrak-visual-height',Math.max(240,Math.round(h))+'px');
  root.style.setProperty('--atrak-visual-top',Math.max(0,Math.round(t))+'px');
  if(body) body.classList.toggle('atrak-keyboard-visible',!!(vv&&window.innerHeight-vv.height>110));
 }
 function scheduleViewport(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;syncViewport();});}
 syncViewport();
 window.addEventListener('resize',scheduleViewport,{passive:true});
 window.addEventListener('orientationchange',function(){setTimeout(scheduleViewport,100);},{passive:true});
 if(window.visualViewport){visualViewport.addEventListener('resize',scheduleViewport,{passive:true});visualViewport.addEventListener('scroll',scheduleViewport,{passive:true});}

 function aiPanel(){return el('atrakAiPanel');}
 function aiIsOpen(){var p=aiPanel();return !!(p&&p.classList.contains('is-open'));}
 function supportIsOpen(){var p=el('chatModal');return !!(p&&(p.classList.contains('atrak-mobile-fullscreen-active')||p.style.display==='flex'));}
 function advisorIsOpen(){var p=el('consultationModal');return !!(p&&p.classList.contains('active'));}
 function anyOpen(){return isMobile()&&(aiIsOpen()||supportIsOpen()||advisorIsOpen());}
 function lockPage(yes){
  if(!body || yes===pageLocked)return;
  pageLocked=!!yes;
  if(pageLocked){
   previousOverflow=root.style.overflow||'';previousBodyOverflow=body.style.overflow||'';
   root.classList.add('atrak-mobile-chat-open');body.classList.add('atrak-mobile-chat-open');
   root.style.overflow='hidden';body.style.overflow='hidden';
  }else{
   root.classList.remove('atrak-mobile-chat-open');body.classList.remove('atrak-mobile-chat-open','atrak-keyboard-visible');
   root.style.overflow=previousOverflow||'';body.style.overflow=previousBodyOverflow||'';
  }
 }
 function syncAria(){
  var ai=aiPanel(), chat=el('chatModal'), consult=el('consultationModal');
  if(ai){var a=aiIsOpen();ai.setAttribute('aria-hidden',a?'false':'true');ai.setAttribute('aria-modal',a&&isMobile()?'true':'false');}
  if(chat){var c=supportIsOpen();chat.setAttribute('aria-hidden',c?'false':'true');chat.setAttribute('aria-modal',c&&isMobile()?'true':'false');}
  if(consult){var q=advisorIsOpen();consult.setAttribute('aria-hidden',q?'false':'true');consult.setAttribute('aria-modal',q&&isMobile()?'true':'false');}
 }
 function syncPanels(){
  if(!body)return;
  var opened=anyOpen();lockPage(opened);syncAria();
  if(opened) syncViewport();
 }
 function closeAI(){var x=el('atrakAiClose');if(aiIsOpen()&&x)x.click();}
 function closeSupport(){var p=el('chatModal');if(p){p.style.display='none';p.classList.remove('atrak-mobile-fullscreen-active');}}
 function closeAdvisor(){var p=el('consultationModal');if(p)p.classList.remove('active','atrak-mobile-fullscreen-active');}
 function closeOtherPanels(keep){if(keep!=='ai')closeAI();if(keep!=='support')closeSupport();if(keep!=='advisor')closeAdvisor();syncPanels();}

 // Keep original desktop popup behavior; phone widths receive full-screen app shells.
 var oldToggleChat=window.toggleChatModal;
 window.toggleChatModal=function(){
  var p=el('chatModal');if(!p){if(typeof oldToggleChat==='function')oldToggleChat();return;}
  if(!isMobile()){if(typeof oldToggleChat==='function')oldToggleChat();return;}
  var open=!(p.style.display==='flex'||p.classList.contains('atrak-mobile-fullscreen-active'));
  if(open){closeOtherPanels('support');p.style.display='flex';p.classList.add('atrak-mobile-fullscreen-active');p.scrollTop=0;}
  else{p.style.display='none';p.classList.remove('atrak-mobile-fullscreen-active');}
  syncPanels();
 };
 var oldToggleAdvisor=window.toggleConsultationModal;
 window.toggleConsultationModal=function(){
  var p=el('consultationModal');if(!p){if(typeof oldToggleAdvisor==='function')oldToggleAdvisor();return;}
  if(!isMobile()){if(typeof oldToggleAdvisor==='function')oldToggleAdvisor();return;}
  var open=!p.classList.contains('active');
  if(open){closeOtherPanels('advisor');p.classList.add('active','atrak-mobile-fullscreen-active');}
  else p.classList.remove('active','atrak-mobile-fullscreen-active');
  syncPanels();
 };

 // Before the original click handlers run, close the other chat app so only one page is ever open.
 document.addEventListener('click',function(event){
  if(!isMobile())return;
  var t=event.target&&event.target.closest?event.target.closest('#atrakAiLauncher,.chat-toggle-floating,.consultation-toggle-floating,#atrakAiClose'):null;
  if(!t)return;
  if(t.id==='atrakAiLauncher'){closeSupport();closeAdvisor();}
  else if(t.classList && t.classList.contains('chat-toggle-floating')){closeAI();closeAdvisor();}
  else if(t.classList && t.classList.contains('consultation-toggle-floating')){closeAI();closeSupport();}
  requestAnimationFrame(function(){setTimeout(syncPanels,0);});
 },true);

 // Theme synchronization is deliberately scoped to html/body theme attributes only.
 // Do not observe the whole body subtree: chat message mutations must not trigger global rescans.
 function siteTheme(){
  var v=(body&&body.getAttribute('data-theme'))||(root&&root.getAttribute('data-theme'))||'light';
  return String(v).toLowerCase()==='dark'?'dark':'light';
 }
 function syncAITheme(){
  var aiRoot=el('atrakAiRoot');if(!aiRoot)return;
  var theme=siteTheme();
  aiRoot.setAttribute('data-theme',theme);aiRoot.style.colorScheme=theme;
  aiRoot.querySelectorAll('input,textarea,select').forEach(function(n){n.style.colorScheme=theme;});
 }
 var themeObserver=new MutationObserver(function(){syncAITheme();});
 themeObserver.observe(root,{attributes:true,attributeFilter:['data-theme','class']});
 if(body)themeObserver.observe(body,{attributes:true,attributeFilter:['data-theme','class']});
 document.addEventListener('click',function(e){if(e.target&&e.target.closest&&e.target.closest('#themeToggleBtn,.compact-theme-toggle,[data-theme-toggle]'))requestAnimationFrame(syncAITheme);},true);
 window.addEventListener('storage',syncAITheme);

 // Observe only the three panel shells (class/style), never message children or the whole body.
 var panelStateObserver=null,stateRaf=0;
 function queuePanelSync(){if(stateRaf)return;stateRaf=requestAnimationFrame(function(){stateRaf=0;syncPanels();});}
 function attachPanelStateObservers(){
  var aiRoot=el('atrakAiRoot'), ai=aiPanel(), support=el('chatModal'), advisor=el('consultationModal');
  if(aiRoot)syncAITheme();
  if(!panelStateObserver)panelStateObserver=new MutationObserver(queuePanelSync);
  [ai,support,advisor].forEach(function(panel){
   if(panel && panel.dataset.atrakPanelObserver!=='1'){
    panel.dataset.atrakPanelObserver='1';
    panelStateObserver.observe(panel,{attributes:true,attributeFilter:['class','style']});
   }
  });
  return !!(aiRoot&&ai);
 }
 if(!attachPanelStateObservers()&&body){
  var mountObserver=new MutationObserver(function(){if(attachPanelStateObservers())mountObserver.disconnect();});
  mountObserver.observe(body,{childList:true});
 }

 // No chat-history drawer is shown: each tool opens its own conversation surface only.
 // Support Enter sends; Shift+Enter inserts a newline, like a modern chat composer.
 window.handleChatEnter=function(event){
  if(event&&event.key==='Enter'&&!event.shiftKey){event.preventDefault();if(typeof window.sendChatMessage==='function')window.sendChatMessage();}
 };
 function resizeSupportComposer(){
  var input=el('chatInput');if(!input||input.tagName!=='TEXTAREA')return;
  input.style.height='auto';input.style.height=Math.min(140,Math.max(50,input.scrollHeight))+'px';
 }
 var chatInput=el('chatInput');
 if(chatInput&&chatInput.tagName==='TEXTAREA'){
  chatInput.addEventListener('input',resizeSupportComposer);
  chatInput.addEventListener('focus',function(){setTimeout(function(){scheduleViewport();resizeSupportComposer();},120);});
 }
 if(typeof window.sendChatMessage==='function'&&!window.__atrakV27SendWrapped){
  var originalSend=window.sendChatMessage;
  window.sendChatMessage=async function(){var result=await originalSend.apply(this,arguments);resizeSupportComposer();return result;};
  window.__atrakV27SendWrapped=true;
 }
 var aiInput=el('atrakAiInput');
 if(aiInput){
  aiInput.setAttribute('inputmode','text');aiInput.setAttribute('enterkeyhint','send');aiInput.setAttribute('autocapitalize','sentences');
  aiInput.addEventListener('focus',function(){setTimeout(scheduleViewport,120);});
 }
 document.addEventListener('focusin',function(e){
  if(!isMobile()||!e.target)return;
  if(e.target.matches('#chatModal input,#chatModal textarea,#consultationModal input,#consultationModal textarea,#consultationModal select,#atrakAiRoot textarea,#atrakAiRoot input')){
   setTimeout(function(){scheduleViewport();},100);
  }
 },true);
 document.addEventListener('keydown',function(e){
  if(e.key!=='Escape'||!isMobile()||!anyOpen())return;
  e.preventDefault();
  if(aiIsOpen())closeAI();else if(supportIsOpen())window.toggleChatModal();else if(advisorIsOpen())window.toggleConsultationModal();
  syncPanels();
 },true);

 // Ensure dynamic AI widget receives theme and viewport behavior after it is mounted.
 syncAITheme();syncPanels();
 setTimeout(function(){syncAITheme();syncPanels();resizeSupportComposer();},500);
 window.addEventListener('resize',function(){if(!isMobile()){lockPage(false);closeSupport();closeAdvisor();}else syncPanels();},{passive:true});
 window.addEventListener('orientationchange',function(){setTimeout(function(){syncViewport();syncPanels();},180);},{passive:true});
})();
