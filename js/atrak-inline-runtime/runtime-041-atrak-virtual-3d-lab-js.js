(function(){
  'use strict';
  var proxy = {}, loadPromise = null;
  function showLoadError(){
    var old = document.getElementById('atrakLabLoadError');
    if(old) old.remove();
    var note = document.createElement('div');
    note.id = 'atrakLabLoadError';
    note.setAttribute('role','status');
    note.textContent = 'بارگذاری آزمایشگاه انجام نشد؛ اتصال اینترنت را بررسی کن و دوباره تلاش کن.';
    note.style.cssText = 'position:fixed;z-index:2147483647;right:16px;bottom:18px;max-width:min(420px,calc(100% - 32px));padding:13px 16px;border:1px solid rgba(160,120,190,.45);border-radius:14px;background:#1d2030;color:#fff;font:13px/1.9 Vazirmatn,Tahoma,sans-serif;box-shadow:0 12px 38px rgba(0,0,0,.28);direction:rtl';
    document.body.appendChild(note);
    setTimeout(function(){if(note.parentNode)note.remove();},6500);
  }
  function loadEngine(){
    var current = window.AtrakVirtualLab;
    if(current && current !== proxy && typeof current.open === 'function') return Promise.resolve(current);
    if(loadPromise) return loadPromise;
    loadPromise = new Promise(function(resolve,reject){
      var script = document.createElement('script');
      script.src = new URL('js/virtual-lab-engine.js?v=20261224-lazy-lab-v1', document.baseURI).href;
      script.async = true;
      script.fetchPriority = 'high';
      script.onload = function(){
        var api = window.AtrakVirtualLab;
        if(api && api !== proxy && typeof api.open === 'function') resolve(api);
        else { loadPromise = null; reject(new Error('Atrak lab API was not initialized')); }
      };
      script.onerror = function(){ loadPromise = null; reject(new Error('Atrak lab script failed to load')); };
      document.head.appendChild(script);
    });
    return loadPromise;
  }
  proxy.open = function(){
    return loadEngine().then(function(api){api.open();}).catch(function(error){showLoadError();throw error;});
  };
  proxy.close = function(){
    var api = window.AtrakVirtualLab;
    if(api && api !== proxy && typeof api.close === 'function') api.close();
  };
  proxy.selectStation = function(id){
    loadEngine().then(function(api){if(typeof api.selectStation === 'function') api.selectStation(id);}).catch(showLoadError);
  };
  window.AtrakVirtualLab = proxy;
})();
