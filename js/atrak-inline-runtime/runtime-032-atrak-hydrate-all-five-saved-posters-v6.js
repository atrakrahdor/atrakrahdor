/* Rehydrate all five independently saved announcement images after the deck
   creates its physical front faces, and again after admin/cloud media updates. */
(function(){
  'use strict';
  var rootId='announcementsCarousel';
  var observer=null;
  var queued=false;
  var originalApply=null;
  var originalLoad=null;

  function getSlides(){
    var track=document.getElementById('carouselTrack');
    return track?Array.prototype.slice.call(track.querySelectorAll(':scope > .carousel-slide')):[];
  }
  function getSaved(){
    try{
      var value=JSON.parse(localStorage.getItem('atrak_saved_images')||'{}');
      return value&&typeof value==='object'?value:{};
    }catch(e){return {};}
  }
  function findMedia(slide,id){
    return slide.querySelector('#'+id) || document.getElementById(id);
  }
  function styleMedia(slide,media){
    if(!media)return;
    var front=media.closest('.deck-card-face--front');
    if(front){
      front.style.setProperty('display','block','important');
      front.style.setProperty('position','absolute','important');
      front.style.setProperty('inset','0','important');
      front.style.setProperty('width','100%','important');
      front.style.setProperty('height','100%','important');
      front.style.setProperty('background','transparent','important');
      front.style.setProperty('opacity','1','important');
      front.style.setProperty('visibility','visible','important');
    }
    slide.style.setProperty('background','transparent','important');
    slide.style.setProperty('opacity','1','important');
    slide.style.setProperty('visibility','visible','important');
    media.style.setProperty('display','block','important');
    media.style.setProperty('position','absolute','important');
    media.style.setProperty('inset','0','important');
    media.style.setProperty('width','100%','important');
    media.style.setProperty('height','100%','important');
    media.style.setProperty('min-width','100%','important');
    media.style.setProperty('min-height','100%','important');
    media.style.setProperty('max-width','100%','important');
    media.style.setProperty('max-height','100%','important');
    media.style.setProperty('z-index','4','important');
    media.style.setProperty('opacity','1','important');
    media.style.setProperty('visibility','visible','important');
    media.style.setProperty('object-fit','cover','important');
    media.style.setProperty('object-position','center center','important');
    media.style.setProperty('background','transparent','important');
    if(media.tagName==='IMG'){
      media.loading='eager';
      media.decoding='async';
      try{media.fetchPriority='high';}catch(e){}
    }else if(media.tagName==='VIDEO'){
      media.preload='auto';
      media.playsInline=true;
    }
  }
  function hydrate(){
    queued=false;
    if(!window.matchMedia || !window.matchMedia('(max-width:760px)').matches) return;
    var slides=getSlides();
    if(!slides.length)return;
    var saved=getSaved();
    slides.forEach(function(slide,index){
      var id='img-slide-'+(index+1);
      var media=findMedia(slide,id);
      var src=saved[id];
      /* Each card reads only its own storage key; never copy the front card's image. */
      if(src && media){
        var current=media.getAttribute('src')||'';
        if(current!==String(src)){
          try{
            if(typeof originalApply==='function') originalApply.call(window,id,String(src));
            else if(typeof window.atrakApplyMedia==='function') window.atrakApplyMedia(id,String(src));
            else media.setAttribute('src',String(src));
          }catch(e){media.setAttribute('src',String(src));}
          media=findMedia(slide,id);
        }
      }
      if(media){
        /* Keep its real saved src if present; promote lazy rear posters to eager loading. */
        if(src && media.getAttribute('src')!==String(src)) media.setAttribute('src',String(src));
        styleMedia(slide,media);
        if(media.tagName==='IMG' && !media.complete){
          media.addEventListener('load',function(){styleMedia(slide,media);},{once:true});
          media.addEventListener('error',function(){
            media.dataset.atrakPosterLoadError='true';
            console.warn('بارگذاری تصویر اطلاعیه ناموفق بود:',id);
          },{once:true});
        }
      }
      /* Force the actual card face to remain visible, not the white reverse side. */
      var front=slide.querySelector('.deck-card-face--front');
      if(front){
        front.style.setProperty('opacity','1','important');
        front.style.setProperty('visibility','visible','important');
        front.style.setProperty('background','transparent','important');
      }
    });
  }
  function schedule(){
    if(queued)return;
    queued=true;
    (window.requestAnimationFrame||function(fn){return window.setTimeout(fn,0);})(hydrate);
  }
  if(typeof window.atrakApplyMedia==='function' && !window.atrakApplyMedia.__atrakV6Wrapped){
    originalApply=window.atrakApplyMedia;
    var wrappedApply=function(id,src){
      var result=originalApply.apply(this,arguments);
      schedule();
      return result;
    };
    wrappedApply.__atrakV6Wrapped=true;
    window.atrakApplyMedia=wrappedApply;
  }
  if(typeof window.loadSavedImages==='function' && !window.loadSavedImages.__atrakV6Wrapped){
    originalLoad=window.loadSavedImages;
    var wrappedLoad=function(){
      var result=originalLoad.apply(this,arguments);
      schedule();
      return result;
    };
    wrappedLoad.__atrakV6Wrapped=true;
    window.loadSavedImages=wrappedLoad;
  }
  function init(){
    schedule();
    var root=document.getElementById(rootId);
    if(root && window.MutationObserver && !observer){
      observer=new MutationObserver(function(records){
        if(records.some(function(record){return record.type==='childList';}))schedule();
      });
      observer.observe(root,{childList:true,subtree:true});
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
  window.addEventListener('load',schedule,{once:true});
  window.addEventListener('pageshow',schedule);
  window.addEventListener('storage',function(e){if(e.key==='atrak_saved_images')schedule();});
  /* Re-run after the site's asynchronous image restore/cloud sync phase. */
  window.setTimeout(schedule,350);
  window.setTimeout(schedule,1200);
})();
