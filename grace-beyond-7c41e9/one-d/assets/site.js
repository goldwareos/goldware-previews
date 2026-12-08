/* One-D "First Light": projector, timecode, safety layer, and "Say the first line". Nothing leaves the page. */
(function(){
  var d=document, root=d.documentElement, body=d.body;
  root.classList.remove('no-js'); root.classList.add('js');
  var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EXIT='https://www.weather.gov/';

  /* ---------- Leave now: blank at once, wipe inputs, replace this page in history ---------- */
  var veil=d.createElement('div'); veil.id='veil'; body.appendChild(veil);
  function wipe(){ d.querySelectorAll('form').forEach(function(f){ try{f.reset();}catch(_){} });
    d.querySelectorAll('input[type=text]').forEach(function(i){ i.value=''; }); }
  function leave(e){ if(e) e.preventDefault(); veil.classList.add('on'); d.title='Weather'; wipe();
    try{ sessionStorage.clear(); }catch(_){}
    location.replace(EXIT); }
  window.gbLeave=leave;
  d.querySelectorAll('[data-leave]').forEach(function(b){ b.addEventListener('click',leave); });
  var presses=[], shiftUsed=false;
  function dots(n){ d.querySelectorAll('.pill-leave .dots').forEach(function(g){ [].forEach.call(g.children,function(i,k){ i.classList.toggle('on',k<n); }); }); }
  function typing(el){ return el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)); }
  d.addEventListener('keydown',function(e){ if(e.key==='Shift'){ shiftUsed=false; return; }
    shiftUsed=true; if(presses.length){ presses=[]; dots(0); } });
  d.addEventListener('keyup',function(e){ if(e.key!=='Shift') return;
    if(shiftUsed || typing(e.target) || typing(d.activeElement)){ shiftUsed=false; return; }
    var t=Date.now(); presses=presses.filter(function(x){return t-x<2000}); presses.push(t); dots(presses.length);
    if(presses.length>=3) leave(); else setTimeout(function(){ var n=Date.now(); presses=presses.filter(function(x){return n-x<2000}); dots(presses.length); },2100); });
  addEventListener('pagehide',wipe);

  /* ---------- Quiet mode: neutral tab, no pictures, blur when you look away ---------- */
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

  /* ---------- Honest after-hours note (Pacific time; ?night=1 / ?night=0 to preview) ---------- */
  var q=new URLSearchParams(location.search), night=q.get('night');
  var pt=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Los_Angeles'})), h=pt.getHours(), wd=pt.getDay();
  if(night==='1' || (night!=='0' && (h<8 || h>=18 || wd===0 || wd===6))) body.classList.add('night');

  /* ---------- Projector: each shot cross-dissolves in; timecode runs forward ---------- */
  var frames={}; d.querySelectorAll('.frame').forEach(function(f){ frames[f.dataset.f]=f; });
  function loadFrame(f){ if(!f) return; f.querySelectorAll('[data-srcset]').forEach(function(s){ s.srcset=s.dataset.srcset; s.removeAttribute('data-srcset'); });
    var im=f.querySelector('img[data-src]'); if(im){ im.src=im.dataset.src; im.removeAttribute('data-src'); } }
  function loadAll(){ Object.keys(frames).forEach(function(k){ loadFrame(frames[k]); }); }
  if(d.readyState==='complete') setTimeout(loadAll,400); else addEventListener('load',function(){ setTimeout(loadAll,400); });
  var cur=null;
  function show(name){ if(!name||name===cur||!frames[name]) return; loadFrame(frames[name]);
    Object.keys(frames).forEach(function(k){ frames[k].classList.toggle('on',k===name); }); cur=name; }
  var hudT=d.querySelector('[data-hud-t]'), hudS=d.querySelector('[data-hud-s]'), hudL=d.querySelector('[data-hud-l]');
  var rail=[].slice.call(d.querySelectorAll('.rail i'));
  var base=null, t0=Date.now();
  function fmt(m,s){ var hh=Math.floor(m/60), mm=m%60; return (hh<10?'0':'')+hh+':'+(mm<10?'0':'')+mm+':'+(s<10?'0':'')+s+' AM'; }
  function tick(){ if(!base||!hudT) return; var el=RM?0:Math.floor((Date.now()-t0)/1000); var s=el%60, m=base+Math.floor(el/60); hudT.textContent=fmt(m,s); }
  setInterval(tick,1000);
  function setScene(sec){ var tc=sec.dataset.tc; if(tc){ var p=tc.split(':'); base=(+p[0])*60+(+p[1]); t0=Date.now(); tick(); }
    if(hudS&&sec.dataset.sc) hudS.textContent='SC '+sec.dataset.sc; if(hudL&&sec.dataset.loc) hudL.textContent=sec.dataset.loc;
    if(sec.dataset.frame) show(sec.dataset.frame);
    var i=+sec.dataset.i; rail.forEach(function(r,k){ r.classList.toggle('on',k<=i); });
    var on=sec.classList.contains('shot')||sec.classList.contains('fl'); var hd=d.querySelector('.hud'), rl=d.querySelector('.rail');
    if(hd) hd.classList.toggle('off',!on); if(rl) rl.classList.toggle('off',!on); }
  var hdr=d.querySelector('.hdr'), pq=false;
  function prog(){ pq=false; var H=root.scrollHeight-innerHeight; if(hdr) hdr.style.setProperty('--p',H>0?Math.min(1,scrollY/H).toFixed(4):0); }
  addEventListener('scroll',function(){ if(!pq){ pq=true; requestAnimationFrame(prog); } },{passive:true}); prog();
  var scenes=[].slice.call(d.querySelectorAll('[data-tc]'));
  scenes.forEach(function(s,k){ s.dataset.i=k; });
  if(scenes.length){ setScene(scenes[0]);
    if('IntersectionObserver' in window){
      var flp=d.getElementById('first-line');
      var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(!e.isIntersecting) return;
        if(flp && e.target!==flp && flp.classList.contains('said')){ var fr=flp.getBoundingClientRect(); if(fr.top<innerHeight*.6 && fr.bottom>innerHeight*.4) return; }
        setScene(e.target); }); },{rootMargin:'-48% 0px -48% 0px'});
      scenes.forEach(function(s){ io.observe(s); });
    } }

  /* ---------- subtitles fade up as each shot arrives ---------- */
  var rv=[].slice.call(d.querySelectorAll('.rv'));
  if('IntersectionObserver' in window && !RM){
    var io2=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io2.unobserve(e.target); } }); },{rootMargin:'0px 0px -6% 0px'});
    rv.forEach(function(el){ if(el.getBoundingClientRect().top<innerHeight) el.classList.add('in'); else io2.observe(el); });
  } else rv.forEach(function(el){ el.classList.add('in'); });

  /* phone quick bar waits while the hero buttons are on screen */
  var ha=d.querySelector('[data-hero-actions]');
  if(ha && 'IntersectionObserver' in window){ new IntersectionObserver(function(es){ root.classList.toggle('bar-wait',es[0].isIntersecting); }).observe(ha); }

  /* ---------- Say the first line: the whole screen brightens when you say it ---------- */
  var fl=d.getElementById('first-line');
  if(fl){
    var out=fl.querySelector('[data-subs]'), next=fl.querySelector('.fl-next'), lines=[].slice.call(fl.querySelectorAll('.line')),
        own=fl.querySelector('#own-line'), sayOwn=fl.querySelector('[data-say-own]'), links=[].slice.call(fl.querySelectorAll('[data-carry]')),
        notToday=fl.querySelector('[data-not-today]'), clear=fl.querySelector('[data-clear]');
    var typer=null, timers=[], live=fl.querySelector('[data-live]');
    function esc(s){ var x=d.createElement('div'); x.textContent=s; return x.innerHTML; }
    function stop(){ clearInterval(typer); typer=null; timers.forEach(clearTimeout); timers=[]; }
    function later(fn,ms){ timers.push(setTimeout(fn,RM?0:ms)); }
    function subLine(cls){ var p=d.createElement('span'); p.className='sub'+(cls?' '+cls:''); p.innerHTML='<span></span>'; out.appendChild(p); return p.firstChild; }
    function typeInto(el,text,done){ if(RM){ el.textContent=text; if(done) done(); return; }
      var i=0; clearInterval(typer); el.innerHTML='<i class="caret"></i>';
      typer=setInterval(function(){ i++; el.innerHTML=esc(text.slice(0,i))+(i<text.length?'<i class="caret"></i>':'');
        if(i>=text.length){ clearInterval(typer); typer=null; if(done) later(done,650); } },34); }
    function setLinks(idx){ links.forEach(function(a){ var u=a.getAttribute('data-base'); a.href=u+(idx!=null?'?l='+idx:'')+(a.dataset.hash||''); }); }
    function light(on){ fl.classList.toggle('lit',on); fl.dataset.frame=on?'firstlight':'night'; setScene(fl); }
    function toTop(){ var r=fl.getBoundingClientRect(); if(Math.abs(r.top)>4) scrollTo({top:scrollY+r.top,behavior:'auto'}); setScene(fl); }
    function scene(text,idx){ stop(); out.innerHTML=''; fl.classList.add('said'); fl.classList.remove('today'); next.hidden=true; setLinks(idx); toTop();
      var a=subLine(); typeInto(a,'\u201C'+text+'\u201D',function(){ light(true);
        later(function(){ var b=subLine(); typeInto(b,'That\u2019s all you\u2019d need to say. One line is enough to start.',function(){ next.hidden=false;
          var f=next.querySelector('[data-carry]'); if(f) f.focus({preventScroll:true}); }); },900); });
      if(live) live.textContent='You said: \u201C'+text+'\u201D. That\u2019s all you\u2019d need to say. One line is enough to start. Ways to send it follow.'; }
    lines.forEach(function(b,k){ b.addEventListener('click',function(){ if(own) own.value=''; scene(b.dataset.say,k); }); });
    function ownSay(){ var v=(own.value||'').trim(); if(!v){ own.focus(); return; } scene(v,null); }
    if(sayOwn) sayOwn.addEventListener('click',ownSay);
    if(own) own.addEventListener('keydown',function(e){ if(e.key==='Enter'){ e.preventDefault(); ownSay(); } });
    function reset(){ stop(); out.innerHTML=''; if(live) live.textContent=''; fl.classList.remove('said','today'); next.hidden=true; light(false); setLinks(null); if(own) own.value=''; }
    if(clear) clear.addEventListener('click',function(){ reset(); toTop(); var f=lines[0]; if(f) f.focus({preventScroll:true}); });
    if(notToday) notToday.addEventListener('click',function(){ stop(); out.innerHTML=''; fl.classList.add('today'); light(false); if(own) own.value='';
      var a=subLine('ghost'); typeInto(a,'That\u2019s okay. Not today is an answer too.',function(){ var b=subLine('ghost'); typeInto(b,'It will still be here. So will we.',function(){ if(clear) clear.focus({preventScroll:true}); }); });
      if(live) live.textContent='That\u2019s okay. Not today is an answer too. It will still be here. So will we.'; });
    setLinks(null);
    addEventListener('pagehide',function(){ if(own) own.value=''; });
  }

  /* ---------- Reach-out page: carry the chosen line; preview form never sends ---------- */
  var said=d.querySelector('[data-said]');
  if(said){ var LINES=JSON.parse(d.getElementById('lines-json').textContent), l=parseInt(q.get('l'),10);
    var wrap=d.querySelector('[data-carry-wrap]'), pick=d.querySelector('[data-pick]'), copy=d.querySelector('[data-copy]'), cstat=d.querySelector('[data-copy-status]');
    function sms(t){ d.querySelectorAll('[data-sms]').forEach(function(a){ var u=a.getAttribute('href').split('?')[0]; a.href=t?u+'?&body='+encodeURIComponent(t):u; }); }
    function put(i){ said.textContent=LINES[i]; wrap.hidden=false; pick.hidden=true; sms(LINES[i]); }
    if(!isNaN(l) && LINES[l]){ put(l); var land=function(){ var y=wrap.getBoundingClientRect().top+scrollY-(d.querySelector('.hdr').offsetHeight+24); scrollTo(0,Math.max(0,y)); };
      if(location.hash){ setTimeout(land,30); addEventListener('load',function(){ setTimeout(land,30); }); } }
    else { wrap.hidden=true; pick.hidden=false; }
    d.querySelectorAll('[data-pick] button').forEach(function(b){ b.addEventListener('click',function(){ put(+b.dataset.i); said.focus(); }); });
    var chg=d.querySelector('[data-change]'); if(chg) chg.addEventListener('click',function(){ wrap.hidden=true; pick.hidden=false; pick.querySelector('button').focus(); });
    if(copy) copy.addEventListener('click',function(){ var t=said.textContent;
      (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(function(){ cstat.textContent='Copied. It\u2019s only on your clipboard, nowhere else.'; },
        function(){ cstat.textContent='Copy didn\u2019t work here. You can type it, or just say hi.'; }); });
  }
  var chat=d.querySelector('[data-chat]'); if(chat) chat.addEventListener('click',function(){ d.querySelector('[data-chat-note]').textContent='Preview: on the live site a private chat opens here. It doesn\u2019t counsel or diagnose; it connects you with a real person.'; });
  d.querySelectorAll('form[data-preview]').forEach(function(f){
    var inp=f.querySelector('[name=reach]'), lab=f.querySelector('[data-reach-label]'), fm=d.querySelector('[data-firstmsg]');
    function msg(){ if(!fm) return; var w=(f.querySelector('input[name=way]:checked')||{}).value||'Text', n=f.fname.value.trim(), hi='Hi'+(n?' '+n:'')+', ';
      var plain=f.plain.checked, novm=f.novm.checked, s;
      if(w==='Text') s='A text from a local 208 number: \u201C'+hi+(plain?'replying to your message. Is now a good time?':'this is the Grace Beyond team replying to your request.')+'\u201D';
      else if(w==='Call') s='A call from a local 208 number'+(novm?', and no voicemail.':(plain?', and if you miss it, a short voicemail: \u201CHi, returning your call. No need to call back if now isn\u2019t good.\u201D':', and a short voicemail from the Grace Beyond team.'));
      else s='An email with the subject \u201C'+(plain?'Following up':'Grace Beyond: your request')+'\u201D.';
      fm.textContent=s; }
    f.querySelectorAll('input[name=way]').forEach(function(r){ r.addEventListener('change',function(){ var em=r.value==='Email'; lab.textContent=em?'Your email':'Your phone number'; inp.type=em?'email':'tel'; inp.autocomplete='off'; }); });
    f.addEventListener('input',msg); f.addEventListener('change',msg); f.addEventListener('reset',function(){ setTimeout(msg,0); }); msg();
    var fe=f.querySelector('[data-form-err]');
    f.addEventListener('submit',function(e){ e.preventDefault(); if(!f.checkValidity()){ if(fe) fe.hidden=false; var bad=f.querySelector(':invalid'); if(bad) bad.focus(); return; }
      if(fe) fe.hidden=true; var m=f.querySelector('.form-ok'); m.classList.add('show'); m.focus(); });
  });
})();
