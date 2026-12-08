/* One-C "The Thaw": safety layer + Hold the light. Nothing typed is stored or sent. */
(function(){
  var d=document, root=d.documentElement, body=d.body;
  root.classList.remove('no-js');
  var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Leave now: instant veil, wipe forms, replace history entry, neutral site ---------- */
  var EXIT='https://www.weather.gov/';
  var veil=d.createElement('div'); veil.id='veil'; body.appendChild(veil);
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

  /* ---------- Quiet mode ---------- */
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

  /* ---------- phone bar waits while the hero actions show ---------- */
  var has=d.querySelectorAll('[data-hero-actions]'), seen=new Map();
  if(has.length && 'IntersectionObserver' in window){ var hio=new IntersectionObserver(function(es){ es.forEach(function(e){ seen.set(e.target,e.isIntersecting && e.target.offsetParent!==null); });
      var any=false; seen.forEach(function(v){ if(v) any=true; }); root.classList.toggle('bar-wait',any); });
    has.forEach(function(h){ hio.observe(h); }); }

  /* ---------- reveal ---------- */
  var rv=[].slice.call(d.querySelectorAll('.rv'));
  if('IntersectionObserver' in window && !RM){
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); },{rootMargin:'0px 0px -6% 0px'});
    rv.forEach(function(el){ if(el.getBoundingClientRect().top<innerHeight) el.classList.add('in'); else io.observe(el); });
  } else rv.forEach(function(el){ el.classList.add('in'); });

  /* ---------- HOLD THE LIGHT: winter thaws outward from one lit window ---------- */
  var hero=d.getElementById('hero');
  if(hero) (function(){
    var sceneEl=hero.querySelector('.scene'), cv=d.getElementById('scene-cv'), ctx=cv.getContext('2d');
    var btn=d.getElementById('hold'), hint=d.getElementById('hold-hint'), fg=btn.querySelector('.fg');
    var first=d.getElementById('first'), live=d.getElementById('thaw-live'), copy=hero.querySelector('.hero-copy .inner');
    var SETS={wide:{w:'assets/img/winter-wide-1536.webp',s:'assets/img/spring-wide-1536.webp',fx:.809,fy:.688,ox:.62},
              tall:{w:'assets/img/winter-tall-1024.webp',s:'assets/img/spring-tall-1024.webp',fx:.499,fy:.846,ox:.5}};
    var cur=null, imgs={}, p=0, holding=false, auto=false, pressT=0, lastT=0, done=false, raf=0, dpr=1, geo=null, holdMs=0;
    var HOLD=7000, AUTO=4200;
    function pick(){ return (innerWidth/Math.max(1,hero.clientHeight))>0.85 ? 'wide':'tall'; }
    function load(k,cb){ if(imgs[k]) return cb(); var a=new Image(), b=new Image(), n=0;
      function ok(){ if(++n===2){ imgs[k]={w:a,s:b}; cb(); } }
      a.onload=b.onload=ok; a.decoding=b.decoding='async'; a.src=SETS[k].w; b.src=SETS[k].s; }
    function layout(){
      var k=pick(); dpr=Math.min(devicePixelRatio||1,2);
      var W=hero.clientWidth, H=hero.clientHeight; cv.width=Math.round(W*dpr); cv.height=Math.round(H*dpr);
      load(k,function(){ cur=k; var S=SETS[k], im=imgs[k].w, iw=im.naturalWidth, ih=im.naturalHeight;
        var s=Math.max(W/iw,H/ih), dw=iw*s, dh=ih*s;
        var dx=Math.min(0,Math.max(W-dw, W*S.ox - S.fx*dw)), dy=Math.min(0,Math.max(H-dh, H*0.62 - S.fy*dh));
        if(k==='tall') dy=Math.min(0,Math.max(H-dh,(H-dh)));
        geo={dx:dx,dy:dy,dw:dw,dh:dh,wx:dx+S.fx*dw,wy:dy+S.fy*dh,W:W,H:H};
        var far=0; [[0,0],[W,0],[0,H],[W,H]].forEach(function(c){ far=Math.max(far,Math.hypot(c[0]-geo.wx,c[1]-geo.wy)); });
        geo.R=far*1.08;
        var r=copy.getBoundingClientRect(), hr=hero.getBoundingClientRect();
        geo.tx=r.left-hr.left+Math.min(r.width,520)*0.5; geo.ty=r.top-hr.top+140;
        geo.tR=Math.hypot(geo.tx-geo.wx,geo.ty-geo.wy)+90;
        sceneEl.classList.add('ready'); draw(performance.now()); });
    }
    function ease(t){ return t<.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2; }
    function path(R,t){ ctx.beginPath(); var N=90;
      for(var i=0;i<=N;i++){ var a=i/N*Math.PI*2;
        var n=1+0.07*Math.sin(3*a+1.3+t*0.0003)+0.045*Math.sin(7*a+0.4-t*0.0005)+0.025*Math.sin(17*a+2.1)+0.012*Math.sin(41*a);
        var x=geo.wx+Math.cos(a)*R*n, y=geo.wy+Math.sin(a)*R*n*0.86; i?ctx.lineTo(x,y):ctx.moveTo(x,y); }
      ctx.closePath(); }
    function draw(t){
      if(!geo||!cur) return; var I=imgs[cur]; ctx.setTransform(dpr,0,0,dpr,0,0);
      var e=ease(Math.min(1,p)), R=e*geo.R;
      if(p>=1){ ctx.drawImage(I.s,geo.dx,geo.dy,geo.dw,geo.dh); }
      else {
        ctx.drawImage(I.w,geo.dx,geo.dy,geo.dw,geo.dh);
        var r0=Math.max(R, p>0 ? 10+p*400 : 0);
        if(r0>0){ ctx.save(); path(r0,t); ctx.clip(); ctx.drawImage(I.s,geo.dx,geo.dy,geo.dw,geo.dh); ctx.restore();
          ctx.save(); path(r0,t); ctx.lineWidth=2.5; ctx.strokeStyle='rgba(251,246,221,.75)'; ctx.shadowColor='rgba(240,161,95,.95)'; ctx.shadowBlur=22; ctx.stroke(); ctx.restore(); }
        if(holding || p>0){ var g=ctx.createRadialGradient(geo.wx,geo.wy,0,geo.wx,geo.wy,46+p*60);
          g.addColorStop(0,'rgba(255,196,120,'+(0.55*(1-p))+')'); g.addColorStop(1,'rgba(255,196,120,0)'); ctx.fillStyle=g; ctx.fillRect(0,0,geo.W,geo.H); }
      }
      var lit = p>=1 || (R>geo.tR);
      hero.classList.toggle('lit',lit);
      hero.style.backgroundColor = lit ? '#E4DAE6' : '';
    }
    function setRing(){ fg.style.strokeDashoffset=String(440*(1-Math.min(1,p))); }
    var breathT=0, phase='';
    function breath(dt){ breathT+=dt; var c=breathT%8000, ph=c<4000?'in':'out';
      if(ph!==phase){ phase=ph; btn.classList.toggle('breathe-in',ph==='in'); btn.classList.toggle('breathe-out',ph==='out');
        if(!auto) hint.textContent= ph==='in' ? 'Breathe in, slowly\u2026' : '\u2026and let it out.'; } }
    function loop(t){
      var dt=lastT? Math.min(64,t-lastT):16; lastT=t;
      if(!done){
        if(holding){ p+=dt/HOLD; holdMs+=dt; breath(dt); }
        else if(auto){ p+=dt/AUTO; breath(dt); }
        if(p>=1){ p=1; finish(); }
      }
      setRing(); draw(t);
      if(holding||auto||(p>0&&p<1)) raf=requestAnimationFrame(loop); else { raf=0; lastT=0; }
    }
    function kick(){ if(!raf){ lastT=0; raf=requestAnimationFrame(loop); } }
    function start(){ if(done) return; if(!geo){ layout(); }
      if(RM){ p=1; finish(); setRing(); draw(0); return; }
      holding=true; pressT=performance.now(); btn.classList.add('on'); hero.classList.add('thawing'); kick(); }
    function release(){ if(!holding) return; holding=false; btn.classList.remove('breathe-in');
      var dur=performance.now()-pressT;
      if(dur<350 || auto){ auto=true; hint.textContent='Watch. It comes on its own.'; kick(); }
      else if(!done){ hint.textContent='Take your time. It waits for you. Hold again, or tap.'; btn.classList.remove('breathe-out'); phase=''; }
    }
    function finish(){ if(done) return; done=true; holding=false; auto=false;
      btn.classList.remove('breathe-in','breathe-out'); hero.classList.add('done','lit'); hero.classList.remove('thawing');
      hint.textContent='The light is on.'; btn.setAttribute('aria-pressed','true');
      first.hidden=false; first.setAttribute('data-show','');
      live.textContent='Spring has come. Can I really heal? Spring comes, not all at once. Three ways to take a first step are below.';
      setTimeout(function(){ var h=d.getElementById('first-h'); if(h && (kbd || d.activeElement===btn)) h.focus({preventScroll:true}); },400);
    }
    function reset(){ done=false; p=0; auto=false; holding=false; holdMs=0; breathT=0; phase='';
      hero.classList.remove('done','lit','thawing'); hero.style.backgroundColor=''; btn.classList.remove('on'); btn.setAttribute('aria-pressed','false');
      first.hidden=true; first.removeAttribute('data-show'); hint.textContent='Press and hold, and breathe slowly. Or just tap.'; setRing(); draw(0); btn.focus({preventScroll:true}); }
    var kbd=false, recent=0;
    btn.addEventListener('pointerdown',function(e){ if(e.button>0) return; recent=Date.now(); kbd=false; try{btn.setPointerCapture(e.pointerId);}catch(_){} e.preventDefault(); start(); });
    btn.addEventListener('pointerup',function(){ recent=Date.now(); release(); });
    btn.addEventListener('pointercancel',function(){ release(); });
    btn.addEventListener('lostpointercapture',function(){ release(); });
    btn.addEventListener('contextmenu',function(e){ e.preventDefault(); });
    btn.addEventListener('keydown',function(e){ if(e.key===' '||e.key==='Enter'){ e.preventDefault(); if(e.repeat) return; recent=Date.now(); kbd=true; start(); } });
    btn.addEventListener('keyup',function(e){ if(e.key===' '||e.key==='Enter'){ e.preventDefault(); recent=Date.now(); release(); } });
    btn.addEventListener('blur',function(){ release(); });
    // assistive tech "click" without pointer/key events: let it come on its own
    btn.addEventListener('click',function(e){ if(Date.now()-recent<600) return; kbd=true; if(!done){ start(); release(); auto=true; kick(); } });
    var again=d.getElementById('again'); if(again) again.addEventListener('click',reset);
    var rt=0, lastH=0, lastW=0; function relayout(){ if(hero.clientHeight===lastH && hero.clientWidth===lastW) return; lastH=hero.clientHeight; lastW=hero.clientWidth; clearTimeout(rt); rt=setTimeout(layout,60); }
    if('ResizeObserver' in window) new ResizeObserver(relayout).observe(hero); else addEventListener('resize',relayout);
    // wait for the visible winter image, then build the canvas
    var still=sceneEl.querySelector('img'); if(still.complete) layout(); else still.addEventListener('load',layout);
    window.gbThaw={finish:function(){ p=1; finish(); setRing(); draw(0); }, state:function(){ return {p:p,done:done,lit:hero.classList.contains('lit'),set:cur}; }};
  })();

  /* ---------- reach-out form (preview: never sends) ---------- */
  var form=d.querySelector('form[data-preview]');
  if(form) (function(){
    var reach=form.querySelector('[name=reach]'), lab=form.querySelector('[data-reach-label]'), hintR=form.querySelector('#rh');
    var MAP={Text:['Your mobile number','tel','We\u2019ll text from a local number.'],Call:['Your phone number','tel','We\u2019ll call during office hours, unless you pick a time below.'],Email:['Your email address','email','We\u2019ll write from a plain address.']};
    function sync(){ var v=(form.querySelector('[name=way]:checked')||{}).value||'Text'; var m=MAP[v]; lab.textContent=m[0]; reach.type=m[1]; reach.setAttribute('autocomplete','off'); hintR.textContent=m[2]; }
    form.querySelectorAll('[name=way]').forEach(function(r){ r.addEventListener('change',sync); });
    var want=q.get('way'); if(want && MAP[want]){ var r=form.querySelector('[name=way][value='+want+']'); if(r){ r.checked=true; } }
    sync();
    var ok=form.querySelector('.form-ok'), side=d.querySelector('.side');
    form.addEventListener('submit',function(e){ e.preventDefault();
      var bad=null; form.querySelectorAll('.err').forEach(function(x){ x.classList.remove('show'); });
      [['fname','e-n'],['reach','e-r'],['ok','e-ok']].forEach(function(f){ var el=form.querySelector('[name='+f[0]+']'); var empty= el.type==='checkbox' ? !el.checked : !el.value.trim();
        el.setAttribute('aria-invalid',String(empty)); if(empty){ d.getElementById(f[1]).classList.add('show'); if(!bad) bad=el; } });
      if(bad){ bad.focus(); return; }
      ok.classList.add('show'); ok.focus(); if(side) side.classList.add('lit-up');
      form.querySelectorAll('input[type=text],input[type=tel],input[type=email]').forEach(function(i){ i.value=''; });
    });
  })();
})();
