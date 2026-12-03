/* Persisted light/dark theme toggle. */
(function(){
  'use strict';
  var root=document.documentElement,button=document.getElementById('themeToggle');
  if(!button)return;
  var saved='';try{saved=localStorage.getItem('quotation-theme')||'';}catch(e){}
  var systemDark=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;
  var theme=saved==='light'||saved==='dark'?saved:(systemDark?'dark':'light');
  function apply(value){
    theme=value;root.setAttribute('data-theme',theme);
    var target=theme==='dark'?'light':'dark',label='Switch to '+target+' theme';
    button.setAttribute('aria-label',label);button.title=label;
    button.innerHTML=theme==='dark'?'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg><span>Light theme</span>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.4 15.1A8.5 8.5 0 0 1 8.9 3.6 8.7 8.7 0 1 0 20.4 15.1Z"/></svg><span>Dark theme</span>';
    try{localStorage.setItem('quotation-theme',theme);}catch(e){}
  }
  apply(theme);
  button.addEventListener('click',function(){apply(theme==='dark'?'light':'dark');});
})();
