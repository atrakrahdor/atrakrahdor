
(function(){
  'use strict';
  function liftStoreArtwork(){
    var root=document.getElementById('mainAppContent');
    if(!root) return;
    var cards=root.querySelectorAll('.atrak-home-store-entry');
    cards.forEach(function(card){
      var art=card.querySelector(':scope > .atrak-home-store-art');
      if(!art || card.dataset.atrakForegroundArt==='1') return;
      var parent=card.parentNode;
      if(!parent) return;
      card.dataset.atrakForegroundArt='1';
      var stage=document.createElement('div');
      stage.className='atrak-home-store-stage';
      stage.setAttribute('data-atrak-store-stage','v52');
      parent.insertBefore(stage,card);
      stage.appendChild(card);
      /* The image is now a sibling of the bordered card, so it can paint above the border. */
      stage.appendChild(art);
    });
  }
  liftStoreArtwork();
  var observer=new MutationObserver(function(){liftStoreArtwork();});
  observer.observe(document.documentElement,{childList:true,subtree:true});
  window.addEventListener('load',liftStoreArtwork,{once:true});
  window.addEventListener('resize',liftStoreArtwork,{passive:true});
  setTimeout(liftStoreArtwork,250);
  setTimeout(liftStoreArtwork,1000);
})();
