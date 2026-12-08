(function(){
  var d=document, root=d.documentElement, body=d.body;
  root.classList.remove('no-js');
  var EXIT='https://www.weather.gov/';

  // ---- Leave quickly: instant white veil, replace this page in history, go to a neutral site ----
  var veil=d.createElement('div'); veil.id='gb-veil'; body.appendChild(veil);
  function leave(e){ if(e) e.preventDefault(); veil.classList.add('on'); d.title='Weather';
    try{ sessionStorage.clear(); }catch(_){}
    location.replace(EXIT); }
  d.querySelectorAll('[data-leave]').forEach(function(b){ b.addEventListener('click',leave); });
  // Shift three times within 5 seconds (GOV.UK pattern) with visible progress dots
  var presses=[];
  function dots(n){ d.querySelectorAll('.pill-leave .dots').forEach(function(g){ [].forEach.call(g.children,function(i,k){ i.classList.toggle('on',k<n); }); }); }
  d.addEventListener('keyup',function(e){ if(e.key!=='Shift') return; var t=Date.now();
    presses=presses.filter(function(x){return t-x<5000}); presses.push(t); dots(presses.length);
    if(presses.length>=3) leave(); else setTimeout(function(){ var n=Date.now(); presses=presses.filter(function(x){return n-x<5000}); dots(presses.length); },5100); });

  // ---- Quiet mode: neutral tab title + icon, no pictures, page blurs when you look away ----
  var realTitle=d.title, icon=d.querySelector('link[rel=icon]'), realIcon=icon?icon.href:'';
  var CLOUD="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M9 24h15a5 5 0 0 0 0-10 7 7 0 0 0-13.4-1.5A5.5 5.5 0 0 0 9 24z' fill='%2390A4B8'/%3E%3C/svg%3E";
  function setQuiet(on){ body.classList.toggle('quiet',on);
    d.querySelectorAll('[data-quiet]').forEach(function(b){ b.setAttribute('aria-pressed',String(on)); });
    d.title= on ? 'Weather forecast' : realTitle; if(icon) icon.href= on ? CLOUD : realIcon;
    try{ on ? sessionStorage.setItem('gbq','1') : sessionStorage.removeItem('gbq'); }catch(_){} }
  d.querySelectorAll('[data-quiet]').forEach(function(b){ b.addEventListener('click',function(){ setQuiet(!body.classList.contains('quiet')); }); });
  try{ if(sessionStorage.getItem('gbq')) setQuiet(true); }catch(_){}
  addEventListener('blur',function(){ body.classList.add('away'); });
  addEventListener('focus',function(){ body.classList.remove('away'); });
  d.addEventListener('visibilitychange',function(){ body.classList.toggle('away',d.hidden); });

  // ---- Honest night light: after hours (Pacific time) say plainly that nobody is reading right now ----
  var q=new URLSearchParams(location.search), night=q.get('night');
  var pt=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Los_Angeles'})), h=pt.getHours(), wd=pt.getDay();
  var after = night==='1' || (night!=='0' && (h<8 || h>=18 || wd===0 || wd===6));
  if(after){ body.classList.add('night'); }

  // ---- phone bar waits while the hero buttons are on screen ----
  var ha=d.querySelector('[data-hero-actions]');
  if(ha && 'IntersectionObserver' in window){ new IntersectionObserver(function(es){ root.classList.toggle('bar-wait',es[0].isIntersecting); }).observe(ha); }

  // ---- reveal below the first screen only ----
  var rv=[].slice.call(d.querySelectorAll('.rv'));
  if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); },{rootMargin:'0px 0px -8% 0px'});
    rv.forEach(function(el){ if(el.getBoundingClientRect().top<innerHeight) el.classList.add('in'); else io.observe(el); });
  } else rv.forEach(function(el){ el.classList.add('in'); });

  // ---- preview form: never sends ----
  d.querySelectorAll('form[data-preview]').forEach(function(f){
    f.addEventListener('submit',function(e){ e.preventDefault(); if(!f.reportValidity()) return; var m=f.querySelector('.form-ok'); m.classList.add('show'); m.focus(); });
    var way=f.querySelectorAll('input[name=way]'), inp=f.querySelector('[name=reach]'), lab=f.querySelector('[data-reach-label]');
    way.forEach(function(r){ r.addEventListener('change',function(){ var em=r.value==='Email'; lab.textContent=em?'Your email':'Your phone number'; inp.type=em?'email':'tel'; inp.autocomplete=em?'email':'tel'; }); });
  });
})();
