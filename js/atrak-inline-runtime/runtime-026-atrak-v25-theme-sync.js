(()=>{
 const root=document.getElementById('atrakAiRoot');
 const sync=()=>{
   const theme=(document.documentElement.getAttribute('data-theme')||document.body?.getAttribute('data-theme')||(document.body?.classList.contains('dark-mode')?'dark':'light')).toLowerCase();
   if(root){root.setAttribute('data-theme',theme==='dark'?'dark':'light');root.style.colorScheme=theme==='dark'?'dark':'light';}
   document.querySelectorAll('#atrakAiRoot input,#atrakAiRoot textarea').forEach(el=>{el.style.colorScheme=theme==='dark'?'dark':'light'});
 };
 sync();
 const mo=new MutationObserver(sync);
 mo.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','class']});
 if(document.body)mo.observe(document.body,{attributes:true,attributeFilter:['data-theme','class']});
 document.addEventListener('click',e=>{if(e.target.closest('#themeToggleBtn,.compact-theme-toggle,[data-theme-toggle]'))requestAnimationFrame(sync)},true);
 window.addEventListener('storage',sync);
})();
