(function(){
  var d=document, root=d.documentElement, body=d.body;
  root.classList.remove('no-js');
  var EXIT='https://www.weather.gov/';
  // Leave now: instant white veil, wipe what was typed, replace this page in history, go to a neutral site
  var veil=d.createElement('div'); veil.id='gb-veil'; body.appendChild(veil);
  function wipe(){ d.querySelectorAll('form').forEach(function(f){ try{f.reset();}catch(_){} }); }
  function leave(e){ if(e) e.preventDefault(); veil.classList.add('on'); d.title='Weather'; wipe();
    try{ sessionStorage.clear(); }catch(_){}
    location.replace(EXIT); }
  window.gbLeave=leave;
  d.querySelectorAll('[data-leave]').forEach(function(b){ b.addEventListener('click',leave); });
  var presses=[];
  function dots(n){ d.querySelectorAll('.pill-leave .dots').forEach(function(g){ [].forEach.call(g.children,function(i,k){ i.classList.toggle('on',k<n); }); }); }
  d.addEventListener('keyup',function(e){ if(e.key!=='Shift') return; var t=Date.now();
    presses=presses.filter(function(x){return t-x<5000}); presses.push(t); dots(presses.length);
    if(presses.length>=3) leave(); else setTimeout(function(){ var n=Date.now(); presses=presses.filter(function(x){return n-x<5000}); dots(presses.length); },5100); });
  addEventListener('pagehide',wipe);
  // Quiet mode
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
  // Honest after-hours note (Pacific time)
  var q=new URLSearchParams(location.search), night=q.get('night');
  var pt=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Los_Angeles'})), h=pt.getHours(), wd=pt.getDay();
  if(night==='1' || (night!=='0' && (h<8 || h>=18 || wd===0 || wd===6))) body.classList.add('night');
  // phone bar waits while the hero buttons show
  var ha=d.querySelector('[data-hero-actions]');
  if(ha && 'IntersectionObserver' in window){ new IntersectionObserver(function(es){ root.classList.toggle('bar-wait',es[0].isIntersecting); }).observe(ha); }
  // reveal below the first screen
  var rv=[].slice.call(d.querySelectorAll('.rv'));
  if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); },{rootMargin:'0px 0px -8% 0px'});
    rv.forEach(function(el){ if(el.getBoundingClientRect().top<innerHeight) el.classList.add('in'); else io.observe(el); });
  } else rv.forEach(function(el){ el.classList.add('in'); });
  // preview forms never send; lock-screen preview follows the form
  function esc(s){var x=d.createElement('div');x.textContent=s;return x.innerHTML;}
  var AP={msg:'<span class="ap"><svg viewBox="0 0 24 24" fill="#fff"><path d="M12 4C7 4 3 7.4 3 11.5c0 2.3 1.2 4.3 3.2 5.7L5.5 20l3.4-1.8c1 .3 2 .4 3.1.4 5 0 9-3.4 9-7.5S17 4 12 4Z"/></svg></span>',
    call:'<span class="ap"><svg viewBox="0 0 24 24" fill="#fff"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z"/></svg></span>',
    mail:'<span class="ap m"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6 8.5 7 8.5-7"/></svg></span>'};
  function nt(ic,t,m){return '<div class="ntf">'+AP[ic]+'<div><b>'+esc(t)+'</b><span>'+esc(m)+'</span></div></div>';}
  d.querySelectorAll('form[data-preview]').forEach(function(f){
    f.addEventListener('submit',function(e){ e.preventDefault(); if(!f.reportValidity()) return; var m=f.querySelector('.form-ok'); m.classList.add('show'); m.focus(); });
    var way=f.querySelectorAll('input[name=way]'), inp=f.querySelector('[name=reach]'), lab=f.querySelector('[data-reach-label]');
    var sec=f.closest('section'), lp=sec&&sec.querySelector('[data-lock]');
    function lock(){ if(!lp) return; var w=(f.querySelector('input[name=way]:checked')||{}).value||'Text', plain=f.plain.checked, novm=f.novm.checked,
        n=f.fname.value.trim(), hi='Hi'+(n?' '+n:'')+', ', h='', say='';
      if(w==='Text'){ var m=plain?hi+'replying to your message. Is now a good time?':hi+'this is the Grace Beyond team replying to your request.';
        h=nt('msg','(208) local number',m); say='A text from a local 208 number: \u201c'+m+'\u201d'; }
      else if(w==='Call'){ h=nt('call','Missed call','(208) local number'); say='A missed call from a local 208 number';
        if(!novm){ var v=plain?'Hi, returning your call. No need to call back if now isn\u2019t good.':'Hi, it\u2019s the Grace Beyond team returning your request.'; h=nt('call','Voicemail',v)+h; say+=', and a short voicemail: \u201c'+v+'\u201d'; }
        else say+=', and no voicemail'; }
      else { var s=plain?'Following up':'Grace Beyond: your request'; h=nt('mail',s,hi+'thanks for your message.'); say='An email with the subject \u201c'+s+'\u201d'; }
      lp.querySelector('[data-lp-n]').innerHTML=h; lp.querySelector('[data-lp-cap]').textContent=say+(/[\u201d.]$/.test(say)?'':'.')+(plain?'':' (Turn on \u201cplain\u201d below the form to hide the ministry name.)'); }
    way.forEach(function(r){ r.addEventListener('change',function(){ var em=r.value==='Email'; lab.textContent=em?'Your email':'Your phone number'; inp.type=em?'email':'tel'; }); });
    f.addEventListener('change',lock); f.addEventListener('input',lock); f.addEventListener('reset',function(){ setTimeout(lock,0); }); f.gbLock=lock; lock();
  });
  function clock(){ var now=new Date(); d.querySelectorAll('[data-lp-time]').forEach(function(e){ e.textContent=now.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'}).replace(/\s?[AP]M/i,''); });
    d.querySelectorAll('[data-lp-date]').forEach(function(e){ e.textContent=now.toLocaleDateString([], {weekday:'long',month:'long',day:'numeric'}); }); }
  clock(); setInterval(clock,30000);
  // carry choices into the form (used by the interactions)
  window.gbCarry=function(opts){ var f=d.querySelector('#reach form'); if(!f) return;
    if(opts.way){ var r=f.querySelector('input[name=way][value='+opts.way+']'); if(r){ r.checked=true; r.dispatchEvent(new Event('change',{bubbles:true})); } }
    var det=f.querySelector('details.discreet'); det.open=true; f.plain.checked=true; if(opts.novm!=null) f.novm.checked=!!opts.novm;
    var c=d.getElementById('carried'); if(c){ c.textContent=opts.note; c.classList.add('show'); }
    if(f.gbLock) f.gbLock();
    d.getElementById('reach').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    setTimeout(function(){ f.fname.focus({preventScroll:true}); },600); };
})();
