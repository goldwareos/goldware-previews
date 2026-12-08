/* One-B site.js (round 2): safety layer + "Borrow our words" + reach-out form. Nothing typed is stored or sent. */
(function(){
  var d=document, root=d.documentElement, body=d.body;
  root.classList.remove('no-js');
  var EXIT='https://www.weather.gov/';
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var CMK='<svg class="cmk" viewBox="66 -466 538 788" aria-hidden="true" focusable="false"><path transform="scale(1,-1)" d="M76 -312V-238Q164 -238 243.5 -215.5Q323 -193 385 -146Q447 -99 483 -26Q519 47 519 148H542Q542 113 510 74Q478 35 426.5 7.5Q375 -20 316 -20Q207 -20 143.5 52Q80 124 80 218Q80 281 115 335.5Q150 390 208 423Q266 456 334 456Q403 456 462.5 417.5Q522 379 558 310Q594 241 594 148Q594 13 529 -91Q464 -195 347.5 -253.5Q231 -312 76 -312Z"/></svg><span class="sr">,</span>';

  /* Leave now: instant veil, wipe, replace this page in history, go to a neutral site */
  var veil=d.createElement('div'); veil.id='gb-veil'; body.appendChild(veil);
  function wipe(){ d.querySelectorAll('form').forEach(function(f){ try{f.reset();}catch(_){} }); }
  function leave(e){ if(e) e.preventDefault(); veil.classList.add('on'); d.title='Weather'; wipe();
    try{ sessionStorage.clear(); }catch(_){}
    location.replace(EXIT); }
  window.gbLeave=leave;
  d.querySelectorAll('[data-leave]').forEach(function(b){ b.addEventListener('click',leave); });
  var presses=[], dirty=false;
  d.addEventListener('mousedown',function(){ dirty=true; presses=[]; dots(0); },true);
  d.addEventListener('keydown',function(e){ if(e.key==='Shift'){ dirty=false; } else { dirty=true; presses=[]; dots(0); } },true);
  function dots(n){ d.querySelectorAll('.hbtn-leave').forEach(function(b){ b.classList.toggle('counting',n>0);
    [].forEach.call(b.querySelectorAll('.dots i'),function(i,k){ i.classList.toggle('on',k<n); }); }); }
  d.addEventListener('keyup',function(e){ if(e.key!=='Shift') return; if(dirty){ dirty=false; return; } var t=Date.now();
    presses=presses.filter(function(x){return t-x<2000}); presses.push(t); dots(presses.length);
    if(presses.length>=3) leave(); else setTimeout(function(){ var n=Date.now(); presses=presses.filter(function(x){return n-x<2000}); dots(presses.length); },2100); });
  addEventListener('pagehide',wipe);

  /* Quiet mode: neutral title + icon, prints hidden, blur when you look away */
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

  /* Honest after-hours note (Pacific time; ?night=1 / ?night=0 to preview) */
  var q=new URLSearchParams(location.search), night=q.get('night');
  var pt=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Los_Angeles'})), h=pt.getHours(), wd=pt.getDay();
  if(night==='1' || (night!=='0' && (h<8 || h>=17 || wd===0 || wd===6))) body.classList.add('night');

  /* Contents menu (phones, tablets) */
  var mb=d.querySelector('.menu-btn'), mp=d.getElementById('mpanel');
  function menu(open){ if(!mb) return; var hd=d.querySelector('.hdr'); if(hd) root.style.setProperty('--mp-top',hd.getBoundingClientRect().bottom+'px');
    mp.classList.toggle('open',open); mb.setAttribute('aria-expanded',String(open)); }
  if(mb){ mb.addEventListener('click',function(){ menu(mb.getAttribute('aria-expanded')!=='true'); });
    mp.querySelectorAll('a').forEach(function(a){ a.addEventListener('click',function(){ menu(false); }); });
    d.addEventListener('keydown',function(e){ if(e.key==='Escape' && mb.getAttribute('aria-expanded')==='true'){ menu(false); mb.focus(); } });
    addEventListener('scroll',function(){ if(mb.getAttribute('aria-expanded')==='true'){ var hd=d.querySelector('.hdr'); root.style.setProperty('--mp-top',hd.getBoundingClientRect().bottom+'px'); } },{passive:true}); }

  /* Reveal on scroll */
  var rv=[].slice.call(d.querySelectorAll('.rv'));
  if('IntersectionObserver' in window && !reduce){
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); },{rootMargin:'0px 0px -8% 0px'});
    rv.forEach(function(el){ if(el.getBoundingClientRect().top<innerHeight) el.classList.add('in'); else io.observe(el); });
  } else rv.forEach(function(el){ el.classList.add('in'); });

  /* ---------- Borrow our words ---------- */
  var W={
    who:{label:'About whom?',opts:[['self','my own abortion'],['partner','my partner\u2019s abortion'],['love','someone I love']]},
    when:{label:'When?',opts:[['recent','It was this year'],['years','It was some years ago'],['long','It was a long time ago'],['skip','I\u2019d rather not say when']]},
    want:{label:'What would help right now?',opts:[['talk','to talk with someone'],['group','to hear about a group'],['read','to read for a while']]},
    way:{label:'How should we reach you?',opts:[['Call','a call'],['Text','a text'],['Email','an email']]}
  };
  var HINT={who:'(whom)',when:'(when it was)',want:'(what would help)',way:'(how)'};
  function txt(k,v){ var o=W[k].opts.filter(function(x){return x[0]===v})[0]; return o?o[1]:''; }
  function order(st){ return st && st.want==='read' ? ['who','when','want'] : ['who','when','want','way']; }
  function complete(st){ return !!st && order(st).every(function(k){ return st[k]; }); }

  var bw=d.getElementById('borrow-ui');
  if(bw){
    var state={}, step=0;
    try{ var saved=JSON.parse(sessionStorage.getItem('gbw')||'null'); if(saved) state=saved; }catch(_){}
    var sent=d.getElementById('sentence'), leg=d.getElementById('tray-leg'), opts=d.getElementById('opts'), tray=d.getElementById('tray');
    var back=d.getElementById('tray-back'), res=d.getElementById('result'), resGo=d.getElementById('res-go'), resRead=d.getElementById('res-read');
    var clWay=d.getElementById('cl-way'), clDot=d.getElementById('cl-way-dot');
    var slots={}; sent.querySelectorAll('.slot').forEach(function(s){ slots[s.dataset.k]=s;
      s.addEventListener('click',function(){ step=order(state).indexOf(s.dataset.k); render(); opts.querySelector('.opt').focus(); }); });
    function firstEmpty(){ var o=order(state); for(var i=0;i<o.length;i++) if(!state[o[i]]) return i; return -1; }
    function render(changed){
      var o=order(state), readOnly=state.want==='read';
      if(step>=o.length) step=o.length-1;
      clWay.hidden=readOnly; clDot.hidden=readOnly; d.getElementById('end-read').hidden=!readOnly;
      Object.keys(slots).forEach(function(k){ var s=slots[k], v=state[k];
        s.textContent= v ? txt(k,v) : HINT[k];
        s.classList.toggle('empty',!v);
        s.setAttribute('aria-label',W[k].label+' '+(v?txt(k,v):'not chosen yet')+'. Change');
        if(o[step]===k) s.setAttribute('aria-current','step'); else s.removeAttribute('aria-current');
        if(changed===k && !reduce){ s.classList.remove('ink-in'); void s.offsetWidth; s.classList.add('ink-in'); } });
      var k=o[step];
      leg.textContent=(step+1)+' of '+o.length+' \u00b7 '+W[k].label;
      opts.innerHTML='';
      W[k].opts.forEach(function(op){ var b=d.createElement('button'); b.type='button'; b.className='opt'; b.setAttribute('role','radio');
        b.setAttribute('aria-checked',String(state[k]===op[0])); b.textContent=op[1]; b.dataset.v=op[0];
        b.addEventListener('click',function(){ choose(k,op[0]); }); opts.appendChild(b); });
      back.hidden= step===0;
      var done=complete(state);
      sent.classList.toggle('done',done);
      res.hidden=!done;
      if(done){ resGo.hidden=readOnly; resRead.hidden=!readOnly; }
      d.querySelectorAll('[data-for]').forEach(function(n){ n.hidden = !done || n.dataset.for!==state.who; });
      try{ if(Object.keys(state).length) sessionStorage.setItem('gbw',JSON.stringify(state)); else sessionStorage.removeItem('gbw'); }catch(_){}
    }
    function choose(k,v){ state[k]=v; if(k==='want' && v==='read') delete state.way;
      var nx=firstEmpty(), done=(nx===-1);
      if(!done) step=nx; render(k);
      if(!done){ var f=opts.querySelector('.opt'); if(f) f.focus({preventScroll:true}); }
      else { var t=state.want==='read'?resRead.querySelector('a'):resGo.querySelector('a'); setTimeout(function(){ t.focus({preventScroll:true}); },reduce?0:350); } }
    opts.addEventListener('keydown',function(e){ var bs=[].slice.call(opts.querySelectorAll('.opt')), i=bs.indexOf(d.activeElement);
      if(i<0) return; if(e.key==='ArrowRight'||e.key==='ArrowDown'){ e.preventDefault(); bs[(i+1)%bs.length].focus(); }
      if(e.key==='ArrowLeft'||e.key==='ArrowUp'){ e.preventDefault(); bs[(i-1+bs.length)%bs.length].focus(); } });
    back.addEventListener('click',function(){ if(step>0){ step--; render(); opts.querySelector('.opt').focus(); } });
    d.querySelectorAll('[data-restart]').forEach(function(b){ b.addEventListener('click',function(){ state={}; step=0; render(); slots.who.focus(); }); });
    var fe=firstEmpty(); step= fe===-1 ? order(state).length-1 : fe; render();
  }

  d.querySelectorAll('a[href="#f-h"]').forEach(function(a){ a.addEventListener('click',function(e){ e.preventDefault(); var t=d.getElementById('fname'); t.scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'}); setTimeout(function(){ t.focus({preventScroll:true}); },reduce?0:500); }); });
  /* ---------- Reach-out page: show the borrowed sentence, carry the way, live first-message preview ---------- */
  var epi=d.getElementById('epi');
  var st=null; try{ st=JSON.parse(sessionStorage.getItem('gbw')||'null'); }catch(_){}
  if(epi && complete(st) && st.want!=='read'){
    var e=function(k){ return '<span class="nw"><em>'+txt(k,st[k])+'</em>'; };
    epi.innerHTML='I\u2019m reaching out about '+e('who')+'.</span> '+e('when')+'.</span> Right now I\u2019d like '+e('want')+'.</span> The easiest way to reach me is '+e('way')+CMK+'</span> <span class="after">and the rest can wait.</span>';
    d.getElementById('epi-cap-default').hidden=true; d.getElementById('epi-cap-yours').hidden=false; epi.classList.add('long');
    if(st.who==='love') d.getElementById('for-love').hidden=false;
  }
  var f=d.querySelector('form[data-preview]');
  if(f){
    if(st && st.way){ var r=f.querySelector('input[name=way][value='+st.way+']'); if(r) r.checked=true; }
    var inp=f.querySelector('[name=reach]'), lab=f.querySelector('[data-reach-label]');
    var mq=d.getElementById('fm-q'), mf=d.getElementById('fm-from'), mc=d.getElementById('fm-cap');
    function sync(){ var w=(f.querySelector('input[name=way]:checked')||{}).value||'Text', em=w==='Email';
      lab.firstChild.nodeValue= em?'Your email ':'Your phone number '; inp.type=em?'email':'tel'; inp.autocomplete=em?'email':'tel';
      var n=f.fname.value.trim(), hi='Hi'+(n?' '+n:'')+', ', plain=f.plain.checked, novm=f.novm.checked, m;
      if(w==='Text'){ m=plain?hi+'replying to your message. Is now a good time?':hi+'this is the Grace Beyond team, replying to your request.'; mf.textContent='A text from a local 208 number'; }
      else if(w==='Call'){ m=novm?'(No voicemail. We\u2019ll try again at a time you chose.)':(plain?'Hi, replying to your message. No need to call back if now isn\u2019t good.':'Hi, it\u2019s the Grace Beyond team returning your request.'); mf.textContent=novm?'A call from a local 208 number':'If we miss you, a voicemail that says'; }
      else { m=plain?hi+'thanks for your message. When is a good time to talk?':hi+'this is the Grace Beyond team, replying to your request.'; mf.textContent='An email with the subject \u201c'+(plain?'Following up':'Grace Beyond')+'\u201d'; }
      mq.textContent=m;
      mc.textContent= plain ? 'Our name stays out of it, because \u201cKeep it plain\u201d is ticked.' : 'Tick \u201cKeep it plain\u201d to leave our name out.'; }
    f.addEventListener('change',sync); f.addEventListener('input',sync); f.addEventListener('reset',function(){ setTimeout(sync,0); }); sync();
    function send(ev){ if(ev) ev.preventDefault(); if(!f.reportValidity()) return; var ok=d.getElementById('form-ok'); ok.classList.add('show'); ok.focus(); }
    f.addEventListener('submit',send); f.querySelector('[data-send]').addEventListener('click',send);
  }
})();
