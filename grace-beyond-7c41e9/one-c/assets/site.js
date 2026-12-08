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

  /* ---------- phone bar: only after the reader reaches #help, not near the FAQ / reach band ---------- */
  var helpEl=d.getElementById('help'), qEl=d.getElementById('questions');
  if(helpEl && qEl){ var barTick=function(){ var ht=helpEl.getBoundingClientRect().top, qt=qEl.getBoundingClientRect().top;
      root.classList.toggle('bar-ok', ht<innerHeight*0.6 && qt>innerHeight*0.9); };
    addEventListener('scroll',barTick,{passive:true}); barTick(); }
  else root.classList.add('bar-ok');

  /* ---------- reveal ---------- */
  var rv=[].slice.call(d.querySelectorAll('.rv'));
  if('IntersectionObserver' in window && !RM){
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); },{rootMargin:'0px 0px -6% 0px'});
    rv.forEach(function(el){ if(el.getBoundingClientRect().top<innerHeight) el.classList.add('in'); else io.observe(el); });
  } else rv.forEach(function(el){ el.classList.add('in'); });

  /* ---------- HOLD THE LIGHT: spring spreads from the lit cabin window ---------- */
  var hero=d.getElementById('hero');
  if(hero) (function(){
    var sceneEl=hero.querySelector('.scene'), cv=d.getElementById('scene-cv'), ctx=cv.getContext('2d');
    var off=d.createElement('canvas'), octx=off.getContext('2d');
    var btn=d.getElementById('hold'), hint=d.getElementById('hold-hint'), fg=btn.querySelector('.fg'), holder=d.getElementById('holder');
    var first=d.getElementById('first'), live=d.getElementById('thaw-live'), col=d.getElementById('copycol');
    var SETS={wide:{w:'assets/img/winter-wide-1536.webp',s:'assets/img/spring-wide-1536.webp',fx:.809,fy:.682,ox:.66},
              tall:{w:'assets/img/winter-tall-1024.webp',s:'assets/img/spring-tall-1024.webp',fx:.5,fy:.843,ox:.5}};
    var cur=null, imgs={}, p=0, holding=false, auto=false, pressT=0, lastT=0, done=false, raf=0, dpr=1, geo=null, ex=1;
    var HOLD=8000, AUTO=6000;
    var phone=function(){ return innerWidth<=620; };
    function pick(){ return (hero.clientWidth/Math.max(1,hero.clientHeight))>0.85 ? 'wide':'tall'; }
    function load(k,cb){ if(imgs[k]) return cb(); var a=new Image(), b=new Image(), n=0;
      function ok(){ if(++n===2){ imgs[k]={w:a,s:b}; cb(); } }
      a.onload=b.onload=ok; a.src=SETS[k].w; b.src=SETS[k].s; }
    function layout(){
      var k=pick(); dpr=Math.min(devicePixelRatio||1,2);
      var W=hero.clientWidth, H=hero.clientHeight; cv.width=off.width=Math.round(W*dpr); cv.height=off.height=Math.round(H*dpr);
      load(k,function(){ cur=k; var S=SETS[k], im=imgs[k].w, iw=im.naturalWidth, ih=im.naturalHeight;
        var s=Math.max(W/iw,H/ih), dw=iw*s, dh=ih*s;
        var dx=Math.min(0,Math.max(W-dw, W*S.ox - S.fx*dw)), dy=Math.min(0,Math.max(H-dh, H*0.66 - S.fy*dh));
        if(k==='tall') dy=Math.min(0,H-dh);
        geo={dx:dx,dy:dy,dw:dw,dh:dh,wx:dx+S.fx*dw,wy:dy+S.fy*dh,W:W,H:H};
        var far=0; [[0,0],[W,0],[0,H],[W,H]].forEach(function(c){ far=Math.max(far,Math.hypot(c[0]-geo.wx,c[1]-geo.wy)); });
        geo.R=far*1.1;
        // the copy column keeps its own winter ground until the thaw completes
        var r=col.getBoundingClientRect(), hr=hero.getBoundingClientRect();
        geo.vert = r.width > W*0.7;
        geo.cr = geo.vert ? (r.bottom-hr.top+16) : (r.right-hr.left+40);
        // the button sits beside the window it lights
        var hx, hy;
        if(phone()){ hx=Math.max(70,geo.wx-100); hy=Math.min(H-70,Math.max(geo.cr+70,geo.wy-110)); }
        else { hx=Math.min(W-90,Math.max(geo.cr+90,geo.wx-170)); hy=Math.min(H-110,Math.max(140,geo.wy+10)); }
        hero.style.setProperty('--hx',hx+'px'); hero.style.setProperty('--hy',hy+'px'); holder.classList.add('placed');
        sceneEl.classList.add('ready'); draw(performance.now()); });
    }
    function ease(t){ return t<.5 ? 2*t*t : 1-Math.pow(-2*t+2,2)/2; }
    function blob(c,R,t){ c.beginPath(); var N=160;
      for(var i=0;i<=N;i++){ var a=i/N*Math.PI*2;
        var n=1+0.06*Math.sin(3*a+1.3+t*0.0003)+0.04*Math.sin(7*a+0.4-t*0.0004)+0.02*Math.sin(19*a+2.1)+0.012*Math.sin(53*a)+0.008*Math.sin(97*a+1);
        var x=geo.wx+Math.cos(a)*R*n, y=geo.wy+Math.sin(a)*R*n*0.82; i?c.lineTo(x,y):c.moveTo(x,y); }
      c.closePath(); }
    function draw(t){
      if(!geo||!cur) return; var I=imgs[cur];
      ctx.setTransform(dpr,0,0,dpr,0,0); octx.setTransform(dpr,0,0,dpr,0,0);
      ctx.globalCompositeOperation='source-over';
      ctx.drawImage(I.w,geo.dx,geo.dy,geo.dw,geo.dh);
      var R = p>=1 ? geo.R*1.2 : Math.max(ease(p)*geo.R, p>0 ? 14+p*260 : 0);
      if(R>0){
        octx.globalCompositeOperation='source-over'; octx.clearRect(0,0,geo.W,geo.H);
        octx.save(); blob(octx,R,t); octx.clip(); octx.drawImage(I.s,geo.dx,geo.dy,geo.dw,geo.dh); octx.restore();
        if(p<1){ // deckled paper edge peeling back, with a cast shadow
          octx.save(); blob(octx,R,t); octx.lineWidth=4; octx.strokeStyle='#FBF6DD'; octx.shadowColor='rgba(20,10,30,.55)'; octx.shadowBlur=9; octx.shadowOffsetY=3; octx.stroke(); octx.restore(); }
        if(ex>0){ // keep the copy column in winter
          octx.globalCompositeOperation='destination-out'; var g;
          if(geo.vert){ g=octx.createLinearGradient(0,geo.cr-10,0,geo.cr+110); } else { g=octx.createLinearGradient(geo.cr-30,0,geo.cr+40,0); }
          g.addColorStop(0,'rgba(0,0,0,'+ex+')'); g.addColorStop(1,'rgba(0,0,0,0)'); octx.fillStyle=g; octx.fillRect(0,0,geo.W,geo.H); }
        ctx.setTransform(1,0,0,1,0,0); ctx.drawImage(off,0,0); ctx.setTransform(dpr,0,0,dpr,0,0);
      }
      if(p<1){ // the window: a faint ember in winter, brighter while you hold
        var pulse = holding||auto ? 0.6+0.3*p : 0.28+0.12*Math.sin(t/900);
        var gr=ctx.createRadialGradient(geo.wx,geo.wy,0,geo.wx,geo.wy,phone()?34:44);
        gr.addColorStop(0,'rgba(255,190,110,'+pulse+')'); gr.addColorStop(1,'rgba(255,190,110,0)'); ctx.fillStyle=gr; ctx.fillRect(geo.wx-60,geo.wy-60,120,120); }
    }
    function setRing(){ fg.style.strokeDashoffset=String(440*(1-Math.min(1,p))); }
    var breathT=0, phase='';
    function breath(dt){ breathT+=dt; var c=breathT%8000, ph=c<4000?'in':'out';
      if(ph!==phase){ phase=ph; btn.classList.toggle('breathe-in',ph==='in'); btn.classList.toggle('breathe-out',ph==='out');
        hint.textContent= ph==='in' ? 'Breathe in, slowly' : 'And let it out'; } }
    function loop(t){
      var dt=lastT? Math.min(250,t-lastT):16; lastT=t;
      if(!done){
        if(holding){ p+=dt/HOLD; breath(dt); }
        else if(auto){ p+=dt/AUTO; breath(dt); }
        if(p>=1){ p=1; finish(); }
      } else if(ex>0){ ex=Math.max(0,ex-dt/700); }
      setRing(); draw(t);
      if(holding||auto||(done&&ex>0)||!done) raf=requestAnimationFrame(loop); else { raf=0; lastT=0; }
    }
    function kick(){ if(!raf){ lastT=0; raf=requestAnimationFrame(loop); } }
    function start(){ if(done) return; if(!geo) layout();
      if(RM){ p=1; ex=0; finish(); setRing(); draw(0); return; }
      holding=true; pressT=performance.now(); btn.classList.add('on'); hero.classList.add('thawing'); kick(); }
    function release(){ if(!holding) return; holding=false; btn.classList.remove('breathe-in');
      var dur=performance.now()-pressT;
      if(dur<350 || auto){ auto=true; hint.textContent='Watch. It comes on its own'; kick(); }
      else if(!done){ hint.textContent='It waits for you. Hold again'; btn.classList.remove('breathe-out'); phase=''; }
    }
    function finish(){ if(done) return; done=true; holding=false; auto=false;
      btn.classList.remove('breathe-in','breathe-out'); hint.textContent='The light is on'; btn.setAttribute('aria-pressed','true');
      hero.classList.remove('thawing'); hero.classList.add('turning');
      var wait=RM?0:450;
      setTimeout(function(){ hero.classList.add('done','lit');
        var show=function(){ hero.classList.remove('turning'); first.hidden=false; first.setAttribute('data-show','');
          live.textContent='Spring has come. Spring comes, not all at once. Can I really heal? Yes. Three ways to take a first step follow.';
          setTimeout(function(){ if(kbd) d.getElementById('first-h').focus({preventScroll:true}); },300); };
        // on a phone, let the spring scene and the lit window sit alone for a moment first
        if(phone() && !RM){ setTimeout(show,1500); } else show();
      },wait);
    }
    function reset(){ done=false; p=0; ex=1; auto=false; holding=false; breathT=0; phase='';
      hero.classList.remove('done','lit','thawing','turning'); btn.classList.remove('on'); btn.setAttribute('aria-pressed','false');
      first.hidden=true; first.removeAttribute('data-show'); hint.textContent='Press and hold \u00b7 breathe'; setRing(); kick(); btn.focus({preventScroll:true}); }
    var kbd=false, recent=0;
    btn.addEventListener('pointerdown',function(e){ if(e.button>0) return; recent=Date.now(); kbd=false; try{btn.setPointerCapture(e.pointerId);}catch(_){} e.preventDefault(); start(); });
    btn.addEventListener('pointerup',function(){ recent=Date.now(); release(); });
    btn.addEventListener('pointercancel',function(){ release(); });
    btn.addEventListener('lostpointercapture',function(){ release(); });
    btn.addEventListener('contextmenu',function(e){ e.preventDefault(); });
    btn.addEventListener('keydown',function(e){ if(e.key===' '||e.key==='Enter'){ e.preventDefault(); if(e.repeat) return; recent=Date.now(); kbd=true; start(); } });
    btn.addEventListener('keyup',function(e){ if(e.key===' '||e.key==='Enter'){ e.preventDefault(); recent=Date.now(); release(); } });
    btn.addEventListener('blur',function(){ release(); });
    btn.addEventListener('click',function(){ if(Date.now()-recent<600) return; kbd=true; if(!done){ start(); release(); auto=true; kick(); } });
    var again=d.getElementById('again'); if(again) again.addEventListener('click',reset);
    var rt=0, lastH=0, lastW=0; function relayout(){ if(hero.clientHeight===lastH && hero.clientWidth===lastW) return; lastH=hero.clientHeight; lastW=hero.clientWidth; clearTimeout(rt); rt=setTimeout(layout,60); }
    if('ResizeObserver' in window) new ResizeObserver(relayout).observe(hero); else addEventListener('resize',relayout);
    // pause the ember loop when the hero is off screen
    if('IntersectionObserver' in window) new IntersectionObserver(function(es){ if(es[0].isIntersecting) kick(); else if(raf && !holding && !auto){ cancelAnimationFrame(raf); raf=0; lastT=0; } }).observe(hero);
    var still=sceneEl.querySelector('img'); if(still.complete) layout(); else still.addEventListener('load',layout);
    if(!RM) kick();
    window.gbThaw={finish:function(){ p=1; ex=0; finish(); setRing(); draw(0); }, state:function(){ return {p:p,done:done,lit:hero.classList.contains('lit'),set:cur,hx:hero.style.getPropertyValue('--hx'),hy:hero.style.getPropertyValue('--hy')}; }};
  })();

  /* ---------- the walk: sticky diorama follows the chapter you're reading ---------- */
  var steps=d.querySelectorAll('.step'), fimgs=d.querySelectorAll('.fimg'), chaps=d.querySelectorAll('.chap li');
  if(steps.length && 'IntersectionObserver' in window){
    var sio=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ var i=e.target.getAttribute('data-i');
      fimgs.forEach(function(f){ f.classList.toggle('on',f.getAttribute('data-i')===i); });
      chaps.forEach(function(c){ c.classList.toggle('on',c.getAttribute('data-i')===i); }); } }); },{rootMargin:'-45% 0px -45% 0px'});
    steps.forEach(function(s){ sio.observe(s); });
  }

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
