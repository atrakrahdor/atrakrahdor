(function(){
  'use strict';
  if(window.__atrakV24MobileDockInstalled) return;
  window.__atrakV24MobileDockInstalled=true;
  var dock=document.createElement('div');dock.id='atrakMobileToolsDock';dock.setAttribute('role','group');dock.setAttribute('aria-label','ابزارهای سریع اترک');
  function makeGroup(cls,label){var g=document.createElement('div');g.className='atrak-mobile-tools-group '+cls;g.setAttribute('role','group');g.setAttribute('aria-label',label);return g;}
  var contact=makeGroup('atrak-mobile-tools-group-primary','هوش مصنوعی، مشاوره و پشتیبانی');
  var personal=makeGroup('atrak-mobile-tools-group-utilities','تقویم و محاسبه سن');
  var academic=makeGroup('atrak-mobile-tools-group-student','ابزارهای دانش‌آموزی');academic.hidden=true;
  dock.append(contact,personal,academic);
  var records=[],markers=new WeakMap();
  function mobile(){return !!(matchMedia&&matchMedia('(max-width:760px)').matches);}
  function verified(){try{return typeof window.isStudentLoggedIn==='function'&&window.isStudentLoggedIn()===true;}catch(e){return false;}}
  function candidates(){return [
    [document.getElementById('atrakAiLauncher'),contact],[document.querySelector('.chat-toggle-floating'),contact],[document.querySelector('.consultation-toggle-floating'),contact],
    [document.getElementById('atrakCalendarLauncher'),personal],[document.getElementById('atrakAgeLauncher'),personal],
    [document.getElementById('atrakEngineeringCalculatorLauncher'),academic],[document.getElementById('atrakMathCenterLauncher'),academic],[document.getElementById('atrakVirtualLabLauncher'),academic]
  ];}
  function move(node,target){if(!node||!target)return;if(!markers.has(node)){var m=document.createComment('atrak-launcher-original-position');if(node.parentNode)node.parentNode.insertBefore(m,node);markers.set(node,m);records.push({node:node,marker:m});}if(node.parentNode!==target)target.appendChild(node);}
  function restore(rec){if(!rec||!rec.node||!rec.marker)return;var m=rec.marker;if(m.parentNode){m.parentNode.insertBefore(rec.node,m);m.parentNode.removeChild(m);}markers.delete(rec.node);}
  function sync(){if(!document.body)return;var ok=verified()&&window.__atrakStudentToolsVisible===true;academic.hidden=!ok;
    var frame=document.getElementById('atrakStudentToolFrame');if(frame)frame.hidden=!ok;
    ['atrakEngineeringCalculatorLauncher','atrakMathCenterLauncher','atrakVirtualLabLauncher'].forEach(function(id){var n=document.getElementById(id);if(n){n.hidden=!ok;n.setAttribute('aria-hidden',String(!ok));}});
    if(mobile()){if(!dock.isConnected)document.body.appendChild(dock);candidates().forEach(function(pair){move(pair[0],pair[1]);});}
    else{records.slice().forEach(restore);records=[];if(dock.isConnected)dock.remove();}
  }
  window.atrakSyncLauncherDock=sync;
  if(document.body)sync();
  window.addEventListener('resize',sync,{passive:true});window.addEventListener('orientationchange',function(){setTimeout(sync,80);},{passive:true});
  window.addEventListener('pageshow',sync);window.addEventListener('focus',sync);window.addEventListener('storage',sync);window.addEventListener('atrak:student-auth-changed',sync);
  document.addEventListener('DOMContentLoaded',sync,{once:true});window.addEventListener('load',sync,{once:true});
  var observer=new MutationObserver(function(){sync();});if(document.body)observer.observe(document.body,{childList:true,subtree:true});
})();
