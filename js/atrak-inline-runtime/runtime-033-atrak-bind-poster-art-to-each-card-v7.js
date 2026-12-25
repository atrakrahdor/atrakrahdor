(function(){
  'use strict';
  var busy=false;
  var mo=null;
  function escUrl(value){return String(value).replace(/\\/g,'\\\\').replace(/"/g,'\\"').replace(/[\r\n]/g,'');}
  function slides(){
    var t=document.getElementById('carouselTrack');
    return t?Array.prototype.slice.call(t.querySelectorAll(':scope > .carousel-slide')):[];
  }
  function mediaFor(slide,id){return slide.querySelector('#'+id)||document.getElementById(id);}
  function run(){
    if(!window.matchMedia || !window.matchMedia('(max-width:760px)').matches)return;
    if(busy)return;
    busy=true;
    try{
      var saved={};
      try{saved=JSON.parse(localStorage.getItem('atrak_saved_images')||'{}')||{};}catch(e){saved={};}
      slides().forEach(function(slide,index){
        var id='img-slide-'+(index+1);
        var media=mediaFor(slide,id);
        var savedSrc=saved[id]?String(saved[id]):'';
        if(savedSrc && media && (media.getAttribute('src')||'')!==savedSrc){
          if(typeof window.atrakApplyMedia==='function'){
            try{window.atrakApplyMedia(id,savedSrc);}catch(e){media.setAttribute('src',savedSrc);}
          }else media.setAttribute('src',savedSrc);
          media=mediaFor(slide,id);
        }
        if(!media)return;
        var src=savedSrc || media.getAttribute('src') || media.currentSrc || '';
        var front=media.closest('.deck-card-face--front') || slide.querySelector('.deck-card-face--front');
        [slide,front].forEach(function(node){
          if(!node)return;
          node.style.setProperty('opacity','1','important');
          node.style.setProperty('visibility','visible','important');
          node.style.setProperty('background-color','transparent','important');
          if(media.tagName==='IMG' && src){
            node.style.setProperty('background-image','url("'+escUrl(src)+'")','important');
            node.style.setProperty('background-size','cover','important');
            node.style.setProperty('background-position','center center','important');
            node.style.setProperty('background-repeat','no-repeat','important');
          }
        });
        media.style.setProperty('display','block','important');
        media.style.setProperty('position','absolute','important');
        media.style.setProperty('inset','0','important');
        media.style.setProperty('width','100%','important');
        media.style.setProperty('height','100%','important');
        media.style.setProperty('min-width','100%','important');
        media.style.setProperty('min-height','100%','important');
        media.style.setProperty('max-width','100%','important');
        media.style.setProperty('max-height','100%','important');
        media.style.setProperty('z-index','5','important');
        media.style.setProperty('opacity','1','important');
        media.style.setProperty('visibility','visible','important');
        media.style.setProperty('object-fit','cover','important');
        media.style.setProperty('object-position','center center','important');
        if(media.tagName==='IMG'){
          media.loading='eager';
          media.decoding='async';
          try{media.fetchPriority='high';}catch(e){}
        }else if(media.tagName==='VIDEO'){
          media.preload='auto';
          media.playsInline=true;
        }
        slide.style.setProperty('background','transparent','important');
        slide.style.setProperty('pointer-events',slide.classList.contains('is-active')?'auto':'none','important');
      });
    }finally{busy=false;}
  }
  var scheduled=false;
  function schedule(){
    if(scheduled)return;
    scheduled=true;
    (window.requestAnimationFrame||function(fn){window.setTimeout(fn,0);})(function(){scheduled=false;run();});
  }
  function init(){
    schedule();
    var root=document.getElementById('announcementsCarousel');
    if(root && window.MutationObserver && !mo){
      mo=new MutationObserver(function(list){
        if(list.some(function(r){return r.type==='childList';}))schedule();
      });
      mo.observe(root,{childList:true,subtree:true});
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
  window.addEventListener('load',schedule,{once:true});
  window.addEventListener('pageshow',schedule);
  window.addEventListener('storage',function(e){if(e.key==='atrak_saved_images')schedule();});
  document.addEventListener('visibilitychange',function(){if(!document.hidden)schedule();});
  [250,900,1800,3500,6000].forEach(function(ms){window.setTimeout(schedule,ms);});
})();
