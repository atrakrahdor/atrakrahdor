(function(){
  'use strict';
  var overlay=document.getElementById('atrakRouteOverlay');
  var openBtn=document.getElementById('atrakRouteOpen');
  var closeBtn=document.getElementById('atrakRouteClose');
  var startBtn=document.getElementById('atrakRouteStart');
  var manualLink=document.getElementById('atrakRouteManual');
  var statusEl=document.getElementById('atrakRouteStatus');
  if(!overlay||!openBtn||!startBtn||overlay.dataset.ready==='1') return;
  overlay.dataset.ready='1';
  var selectedMode='driving';
  /* مختصات مقصد همان مختصات تثبیت‌شدهٔ نسخهٔ قبلی اترک است. */
  var SCHOOL={lat:37.47547164046012,lng:57.333713283678286};
  var routeTab=null;
  var previousFocus=null;
  function mapsUrl(origin){
    var url=new URL('https://www.google.com/maps/dir/');
    url.searchParams.set('api','1');
    if(origin) url.searchParams.set('origin',origin);
    url.searchParams.set('destination',SCHOOL.lat.toFixed(7)+','+SCHOOL.lng.toFixed(7));
    url.searchParams.set('travelmode',selectedMode);
    url.searchParams.set('dir_action','navigate');
    return url.toString();
  }
  function syncManualLink(){
    if(!manualLink) return;
    manualLink.href=mapsUrl('');
    manualLink.setAttribute('data-route-mode',selectedMode);
  }
  function showStatus(message,type,linkUrl){
    statusEl.className='atrak-route-status is-visible'+(type?' is-'+type:'');
    statusEl.textContent=message;
    if(linkUrl){
      var a=document.createElement('a');a.href=linkUrl;a.target='_blank';a.rel='noopener noreferrer';a.textContent='باز کردن مسیر در Google Maps';statusEl.appendChild(document.createElement('br'));statusEl.appendChild(a);
    }
  }
  function clearStatus(){statusEl.className='atrak-route-status';statusEl.textContent='';}
  function syncTheme(){
    var dark=document.documentElement.getAttribute('data-theme')==='dark'||document.body.getAttribute('data-theme')==='dark'||document.body.classList.contains('dark-mode')||document.documentElement.classList.contains('dark-mode');
    overlay.classList.toggle('atrak-route-dark',dark);
  }
  function setBusy(busy){startBtn.disabled=busy;var label=startBtn.querySelector('span');if(label)label.textContent=busy?'در حال دریافت موقعیت مکانی…':'فعال‌سازی موقعیت و شروع مسیریابی';}
  function openModal(){previousFocus=document.activeElement;syncTheme();syncManualLink();overlay.classList.add('is-open');overlay.setAttribute('aria-hidden','false');document.body.classList.add('atrak-route-lock');clearStatus();setBusy(false);closeBtn.focus();}
  function closeModal(){overlay.classList.remove('is-open');overlay.setAttribute('aria-hidden','true');document.body.classList.remove('atrak-route-lock');if(routeTab&&!routeTab.closed){try{routeTab.close();}catch(e){}}routeTab=null;if(previousFocus&&typeof previousFocus.focus==='function')previousFocus.focus();}
  function handlePosition(position){
    var url=mapsUrl(position.coords.latitude.toFixed(7)+','+position.coords.longitude.toFixed(7));
    setBusy(false);
    showStatus('موقعیت دریافت شد. مسیر از موقعیت فعلی تا مدرسه در Google Maps آماده است.','success',url);
    if(routeTab&&!routeTab.closed){
      try{routeTab.location.replace(url);routeTab=null;return;}catch(e){try{routeTab.close();}catch(_e){}routeTab=null;}
    }
  }
  function handleGeoError(error){
    setBusy(false);
    if(routeTab&&!routeTab.closed){try{routeTab.close();}catch(e){}routeTab=null;}
    var message='دریافت موقعیت انجام نشد. می‌توانی بدون GPS نیز مسیر مدرسه را در Google Maps باز کنی.';
    if(error&&error.code===1) message='دسترسی موقعیت مکانی مجاز نشد. اجازهٔ Location را در مرورگر فعال کن یا از مسیریابی بدون GPS استفاده کن.';
    else if(error&&error.code===2) message='موقعیت در دسترس نیست. Location گوشی را روشن کن یا از مسیریابی بدون GPS استفاده کن.';
    else if(error&&error.code===3) message='دریافت موقعیت بیش از حد طول کشید. دوباره تلاش کن یا از مسیریابی بدون GPS استفاده کن.';
    showStatus(message,'error');
  }
  openBtn.addEventListener('click',openModal);
  closeBtn.addEventListener('click',closeModal);
  overlay.addEventListener('click',function(e){if(e.target===overlay)closeModal();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&overlay.classList.contains('is-open'))closeModal();});
  overlay.querySelectorAll('[data-route-mode]').forEach(function(btn){
    btn.addEventListener('click',function(){
      selectedMode=btn.getAttribute('data-route-mode')||'driving';
      overlay.querySelectorAll('[data-route-mode]').forEach(function(other){if(other.matches('.atrak-route-mode'))other.setAttribute('aria-pressed',other===btn?'true':'false');});
      syncManualLink();clearStatus();
    });
  });
  startBtn.addEventListener('click',function(){
    clearStatus();
    if(!window.isSecureContext||!(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
      showStatus('برای دریافت GPS، نسخهٔ امن HTTPS لازم است. لینک مسیریابی بدون GPS پایین همین پنجره در دسترس است.','error');
      return;
    }
    if(!navigator.geolocation||typeof navigator.geolocation.getCurrentPosition!=='function'){
      showStatus('این مرورگر از مکان‌یابی پشتیبانی نمی‌کند. از لینک مسیریابی بدون GPS پایین پنجره استفاده کن.','error');
      return;
    }
    /* پنجره فقط در رویداد مستقیم کاربر باز می‌شود تا مسدودکنندهٔ popup مانع نشود. */
    routeTab=window.open('about:blank','_blank');
    if(routeTab){try{routeTab.opener=null;routeTab.document.title='در حال آماده‌سازی مسیر اترک…';}catch(e){}}
    setBusy(true);
    showStatus('درخواست موقعیت ارسال شد. در صورت نمایش پیام مرورگر، اجازهٔ دسترسی مکانی را تأیید کن.','');
    navigator.geolocation.getCurrentPosition(handlePosition,handleGeoError,{enableHighAccuracy:true,timeout:20000,maximumAge:60000});
  });
  syncManualLink();
  if(window.MutationObserver){
    var themeObserver=new MutationObserver(syncTheme);
    themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});
    themeObserver.observe(document.body,{attributes:true,attributeFilter:['data-theme','class']});
  }
  window.atrakOpenRouteFinder=openModal;
})();
