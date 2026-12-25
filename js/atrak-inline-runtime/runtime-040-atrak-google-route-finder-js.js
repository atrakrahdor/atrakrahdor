(function(){
  'use strict';
  var overlay=document.getElementById('atrakRouteOverlay');
  var openBtn=document.getElementById('atrakRouteOpen');
  var closeBtn=document.getElementById('atrakRouteClose');
  var startBtn=document.getElementById('atrakRouteStart');
  var statusEl=document.getElementById('atrakRouteStatus');
  if(!overlay||!openBtn||!startBtn||overlay.dataset.ready==='1') return;
  overlay.dataset.ready='1';
  var selectedMode='driving';
  var SCHOOL={lat:37.47547164046012,lng:57.333713283678286};
  var routeTab=null;
  var previousFocus=null;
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
  function setBusy(busy){startBtn.disabled=busy;startBtn.querySelector('span').textContent=busy?'در حال دریافت موقعیت مکانی…':'فعال‌سازی موقعیت و شروع مسیریابی';}
  function openModal(){previousFocus=document.activeElement;syncTheme();overlay.classList.add('is-open');overlay.setAttribute('aria-hidden','false');document.body.classList.add('atrak-route-lock');clearStatus();setBusy(false);closeBtn.focus();}
  function closeModal(){overlay.classList.remove('is-open');overlay.setAttribute('aria-hidden','true');document.body.classList.remove('atrak-route-lock');if(routeTab&&!routeTab.closed){try{routeTab.close();}catch(e){}}routeTab=null;if(previousFocus&&typeof previousFocus.focus==='function')previousFocus.focus();}
  function googleMapsUrl(position){
    var p=position.coords;
    var url=new URL('https://www.google.com/maps/dir/');
    url.searchParams.set('api','1');
    url.searchParams.set('origin',p.latitude.toFixed(7)+','+p.longitude.toFixed(7));
    url.searchParams.set('destination',SCHOOL.lat.toFixed(7)+','+SCHOOL.lng.toFixed(7));
    url.searchParams.set('travelmode',selectedMode);
    url.searchParams.set('dir_action','navigate');
    return url.toString();
  }
  function handlePosition(position){
    var url=googleMapsUrl(position);
    setBusy(false);
    showStatus('موقعیت با موفقیت دریافت شد. در حال باز کردن مسیر مدرسه در Google Maps…','success');
    if(routeTab&&!routeTab.closed){
      try{routeTab.location.replace(url);routeTab=null;return;}catch(e){try{routeTab.close();}catch(_e){}routeTab=null;}
    }
    showStatus('موقعیت دریافت شد، اما مرورگر بازکردن پنجرهٔ جدید را مسدود کرد. از دکمهٔ زیر برای ادامه استفاده کن.','success',url);
  }
  function handleGeoError(error){
    setBusy(false);
    if(routeTab&&!routeTab.closed){try{routeTab.close();}catch(e){}routeTab=null;}
    var message='دریافت موقعیت انجام نشد. دوباره تلاش کن.';
    if(error&&error.code===1) message='دسترسی موقعیت مکانی مجاز نشد. در تنظیمات مرورگر، اجازهٔ Location را برای سایت اترک فعال کن و دوباره امتحان کن.';
    else if(error&&error.code===2) message='موقعیت در دسترس نیست. GPS یا Location گوشی را روشن کن، حالت مکان‌یابی را فعال کن و دوباره تلاش کن.';
    else if(error&&error.code===3) message='دریافت موقعیت بیش از حد طول کشید. روشن‌بودن GPS و اتصال اینترنت را بررسی کن و دوباره تلاش کن.';
    showStatus(message,'error');
  }
  openBtn.addEventListener('click',openModal);
  closeBtn.addEventListener('click',closeModal);
  overlay.addEventListener('click',function(e){if(e.target===overlay)closeModal();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&overlay.classList.contains('is-open'))closeModal();});
  overlay.querySelectorAll('[data-route-mode]').forEach(function(btn){
    btn.addEventListener('click',function(){selectedMode=btn.getAttribute('data-route-mode');overlay.querySelectorAll('[data-route-mode]').forEach(function(other){other.setAttribute('aria-pressed',other===btn?'true':'false');});clearStatus();});
  });
  startBtn.addEventListener('click',function(){
    clearStatus();
    if(!window.isSecureContext||!(location.protocol==='https:'||location.hostname==='localhost'||location.hostname==='127.0.0.1')){
      showStatus('برای امنیت کاربران، مرورگر فقط روی نسخهٔ امن HTTPS اجازهٔ دریافت GPS می‌دهد. نسخهٔ آنلاین سایت اترک را باز کن و از آنجا مسیریابی را شروع کن.','error','https://atrakrahdor.github.io/atrakrahdor/');
      return;
    }
    if(!navigator.geolocation||typeof navigator.geolocation.getCurrentPosition!=='function'){
      showStatus('این مرورگر از مکان‌یابی پشتیبانی نمی‌کند. با مرورگر به‌روز گوشی یا Google Maps ادامه بده.','error');
      return;
    }
    // Open a blank tab synchronously in the user gesture to avoid popup blocking after GPS resolves.
    routeTab=window.open('about:blank','_blank');
    if(routeTab){try{routeTab.opener=null;routeTab.document.title='در حال آماده‌سازی مسیر اترک…';}catch(e){}}
    setBusy(true);
    showStatus('درخواست موقعیت ارسال شد. اگر مرورگر اجازه خواست، دسترسی موقعیت مکانی را تأیید کن.','');
    navigator.geolocation.getCurrentPosition(handlePosition,handleGeoError,{enableHighAccuracy:true,timeout:20000,maximumAge:0});
  });
  if(window.MutationObserver){
    var themeObserver=new MutationObserver(syncTheme);
    themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});
    themeObserver.observe(document.body,{attributes:true,attributeFilter:['data-theme','class']});
  }
  window.atrakOpenRouteFinder=openModal;
})();
