(function(){
  var d=document, root=d.documentElement, body=d.body;
  root.classList.remove('no-js');
  var RM=matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- safety layer ---------- */
  var EXIT='https://www.weather.gov/';
  var veil=d.createElement('div'); veil.id='veil'; body.appendChild(veil);
  function wipe(){ d.querySelectorAll('form').forEach(function(f){ try{f.reset();}catch(_){} }); }
  function leave(e){ if(e) e.preventDefault(); veil.classList.add('on'); d.title='Weather'; wipe();
    try{ sessionStorage.clear(); }catch(_){}
    location.replace(EXIT); }
  window.gbLeave=leave;
  d.querySelectorAll('[data-leave]').forEach(function(b){ b.addEventListener('click',leave); });
  var presses=[];
  function dots(n){ d.querySelectorAll('.tool-leave .dots').forEach(function(g){ [].forEach.call(g.children,function(i,k){ i.classList.toggle('on',k<n); }); }); }
  d.addEventListener('keyup',function(e){ if(e.key!=='Shift') return; var t=Date.now();
    presses=presses.filter(function(x){return t-x<5000}); presses.push(t); dots(presses.length);
    if(presses.length>=3) leave(); else setTimeout(function(){ var n=Date.now(); presses=presses.filter(function(x){return n-x<5000}); dots(presses.length); },5100); });
  addEventListener('pagehide',wipe);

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

  /* honest after-hours (Pacific time); ?night=1 / ?night=0 to preview */
  var q=new URLSearchParams(location.search), night=q.get('night');
  var pt=new Date(new Date().toLocaleString('en-US',{timeZone:'America/Los_Angeles'})), h=pt.getHours(), wd=pt.getDay();
  if(night==='1' || (night!=='0' && (h<8 || h>=17 || wd===0 || wd===6))) body.classList.add('night');

  /* header over the hero turns solid after the first screen */
  var strip=d.querySelector('.strip'), hdr=d.querySelector('[data-hdr]');
  function stripH(){ if(strip) root.style.setProperty('--strip-h',strip.offsetHeight+'px'); }
  stripH(); addEventListener('resize',stripH);
  if(hdr && hdr.classList.contains('over')){
    var onS=function(){ hdr.classList.toggle('solid',scrollY>(strip?strip.offsetHeight:0)+8); };
    onS(); addEventListener('scroll',onS,{passive:true});
  }
  /* phone bar waits while the hero buttons show */
  var ha=d.querySelector('[data-hero-actions]');
  if(ha && 'IntersectionObserver' in window){ new IntersectionObserver(function(es){ root.classList.toggle('bar-wait',es[0].isIntersecting); }).observe(ha); }

  /* phone bar steps aside while the thaw is on screen */
  var quietZones=[].slice.call(d.querySelectorAll('#thaw,.comein,.foot'));
  if(quietZones.length && 'IntersectionObserver' in window){ var qv=new Set();
    var qio=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting) qv.add(e.target); else qv.delete(e.target); }); root.classList.toggle('bar-thaw',qv.size>0); },{threshold:0.02});
    quietZones.forEach(function(z){ qio.observe(z); }); }

  /* season rail: the page goes from winter to spring as you read */
  var rail=d.querySelector('.rail');
  if(rail){ var secs=[].slice.call(d.querySelectorAll('[data-season]')), ss=rail.querySelectorAll('.rail-s'), hero=d.querySelector('.hero');
    var LIGHT=['surf','who','qs'];
    var rs=function(){ var max=d.documentElement.scrollHeight-innerHeight, pr=max>0?scrollY/max:0; rail.style.setProperty('--rp',(pr*100).toFixed(1)+'%');
      rail.classList.toggle('show', hero ? hero.getBoundingClientRect().bottom<innerHeight*0.5 : true);
      var cur=0, light=false, mid=innerHeight/2;
      secs.forEach(function(sct){ var r=sct.getBoundingClientRect(); if(r.top<mid){ cur=+sct.dataset.season; light=LIGHT.some(function(c){return sct.classList.contains(c);}) && r.bottom>mid; } });
      [].forEach.call(ss,function(e,i){ e.classList.toggle('on',i===cur); }); rail.classList.toggle('light',light); };
    rs(); addEventListener('scroll',function(){ requestAnimationFrame(rs); },{passive:true}); addEventListener('resize',rs); }

  /* reveal: frost clearing */
  var rv=[].slice.call(d.querySelectorAll('.rv'));
  if('IntersectionObserver' in window && !RM.matches){
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); },{rootMargin:'0px 0px -8% 0px'});
    rv.forEach(function(el){ if(el.getBoundingClientRect().top<innerHeight*0.95) el.classList.add('in'); else io.observe(el); });
  } else rv.forEach(function(el){ el.classList.add('in'); });

  /* panorama drifts with scroll (winter -> spring) */
  var pano=d.querySelector('.pano img');
  if(pano && !RM.matches){
    var pr=function(){ var r=pano.parentNode.getBoundingClientRect(), t=1-Math.min(1,Math.max(0,(r.top+r.height)/(innerHeight+r.height)));
      var wide=innerWidth>860, a=wide?-1:-4, b=wide?-13:-52; pano.style.setProperty('--px',(a+(b-a)*t).toFixed(2)+'%'); };
    pr(); addEventListener('scroll',function(){ requestAnimationFrame(pr); },{passive:true}); addEventListener('resize',pr);
  }

  /* hero snowfall: few, slow flakes; stops off-screen and for reduced motion */
  var fc=d.querySelector('.flakes');
  if(fc && !RM.matches){
    var fx=fc.getContext('2d'), fl=[], vis=true, dpr=Math.min(2,devicePixelRatio||1), W=0, H=0, last=0;
    function fsz(){ W=fc.clientWidth; H=fc.clientHeight; fc.width=W*dpr; fc.height=H*dpr; fx.setTransform(dpr,0,0,dpr,0,0);
      var n=Math.round(Math.min(70,W*H/22000)); fl=[]; for(var i=0;i<n;i++) fl.push(mk(true)); }
    function mk(any){ return {x:Math.random()*W,y:any?Math.random()*H:-10,r:.6+Math.random()*1.9,s:8+Math.random()*18,w:Math.random()*6.28,a:.25+Math.random()*.5}; }
    function tick(t){ if(!vis){ last=0; return; } var dt=last?Math.min(.05,(t-last)/1000):0; last=t;
      fx.clearRect(0,0,W,H);
      for(var i=0;i<fl.length;i++){ var f=fl[i]; f.y+=f.s*dt; f.w+=dt*.6; f.x+=Math.sin(f.w)*f.s*.25*dt;
        if(f.y>H+10){ fl[i]=mk(false); continue; }
        fx.globalAlpha=f.a; fx.beginPath(); fx.arc(f.x,f.y,f.r,0,6.283); fx.fillStyle='#FBF8FF'; fx.fill(); }
      requestAnimationFrame(tick); }
    fsz(); addEventListener('resize',fsz);
    new IntersectionObserver(function(es){ var was=vis; vis=es[0].isIntersecting; if(vis&&!was) requestAnimationFrame(tick); }).observe(fc);
    requestAnimationFrame(tick);
  }

  /* ---------- THE THAW: hold for one slow breath, the snow melts, the lily is there ---------- */
  var tw=d.getElementById('thaw-win');
  if(tw){
    var sec=d.getElementById('thaw'), cv=tw.querySelector('canvas'), cx=cv.getContext('2d'), hold=d.getElementById('thaw-hold'),
        cue=d.getElementById('thaw-cue'), st=d.getElementById('thaw-status'), done=d.getElementById('thaw-done'),
        prog=tw.querySelector('.r-prog'), auto=d.getElementById('thaw-auto'), again=d.getElementById('thaw-again');
    var N=96, heat=new Float32Array(N*N), nz=new Float32Array(N*N), mc=d.createElement('canvas'); mc.width=mc.height=N;
    var mx=mc.getContext('2d'), md=mx.createImageData(N,N), snow=new Image(), ready=false;
    var IN=4, OUT=6, GOAL=IN+OUT; // one slow breath
    var holding=false, warmed=0, px=N/2, py=N/2, finished=false, finishing=0, raf=0, lastT=0, phase='', autoRun=false;
    snow.onload=function(){ ready=true; size(); draw(); }; snow.src=cv.dataset.snow;
    // value noise for organic melt edges
    (function(){ var G=9, g=[]; for(var i=0;i<(G+1)*(G+1);i++) g.push(Math.random());
      for(var y=0;y<N;y++) for(var x=0;x<N;x++){ var fx_=x/N*G, fy=y/N*G, ix=Math.floor(fx_), iy=Math.floor(fy), tx=fx_-ix, ty=fy-iy;
        var a=g[iy*(G+1)+ix], b=g[iy*(G+1)+ix+1], c=g[(iy+1)*(G+1)+ix], e=g[(iy+1)*(G+1)+ix+1];
        tx=tx*tx*(3-2*tx); ty=ty*ty*(3-2*ty);
        nz[y*N+x]=((a*(1-tx)+b*tx)*(1-ty)+(c*(1-tx)+e*tx)*ty-.5)*.38; } })();
    function size(){ var r=tw.getBoundingClientRect(), dpr=Math.min(2,devicePixelRatio||1); cv.width=Math.round(r.width*dpr); cv.height=Math.round(r.height*dpr); }
    function draw(){ if(!ready) return; var W=cv.width, H=cv.height;
      cx.globalCompositeOperation='source-over'; cx.clearRect(0,0,W,H);
      var s=Math.max(W/snow.width,H/snow.height);
      // cool the carved print toward real snow: paler, bluer, less saturated
      try{ cx.filter='saturate(.35) brightness(1.32) contrast(.92)'; }catch(_){}
      cx.drawImage(snow,(W-snow.width*s)/2,(H-snow.height*s)/2,snow.width*s,snow.height*s);
      try{ cx.filter='none'; }catch(_){}
      cx.fillStyle='rgba(236,240,250,.28)'; cx.fillRect(0,0,W,H);
      var p=md.data;
      for(var i=0;i<N*N;i++){ var v=(heat[i]+nz[i]-.42)/.26; v=v<0?0:v>1?1:v; p[i*4]=0;p[i*4+1]=0;p[i*4+2]=0;p[i*4+3]=v*255; }
      mx.putImageData(md,0,0);
      cx.globalCompositeOperation='destination-out'; cx.imageSmoothingEnabled=true; cx.imageSmoothingQuality='high';
      cx.drawImage(mc,0,0,W,H); cx.globalCompositeOperation='source-over'; }
    function addHeat(gx,gy,amt,sig){ var R=Math.ceil(sig*2.6), s2=2*sig*sig;
      for(var y=Math.max(1,Math.floor(gy-R));y<Math.min(N-1,gy+R);y++) for(var x=Math.max(1,Math.floor(gx-R));x<Math.min(N-1,gx+R);x++){
        var dx=x-gx, dy=y-gy, k=Math.exp(-(dx*dx+dy*dy)/s2); heat[y*N+x]=Math.min(1.6,heat[y*N+x]+amt*k); } }
    var tmp=new Float32Array(N*N);
    function diffuse(k){ tmp.set(heat); for(var y=1;y<N-1;y++) for(var x=1;x<N-1;x++){ var i=y*N+x;
      heat[i]=tmp[i]+k*(tmp[i-1]+tmp[i+1]+tmp[i-N]+tmp[i+N]-4*tmp[i]); } }
    function setPhase(p,dur){ if(p===phase) return; phase=p; tw.style.setProperty('--bdur',dur+'s');
      tw.classList.toggle('inhale',p==='in'); tw.classList.toggle('exhale',p==='out');
      if(p==='in'){ cue.textContent='Breathe in'; st.textContent='Breathe in\u2026'; }
      else if(p==='out'){ cue.textContent='and out'; st.textContent='\u2026and slowly out.'; } }
    function loop(t){ var dt=lastT?Math.min(.05,(t-lastT)/1000):0; lastT=t;
      if(holding && !finished){ warmed+=dt; var c=warmed%GOAL; setPhase(c<IN?'in':'out',c<IN?IN:OUT);
        // warmth from the touch, plus a gentle pull toward the lily so the flower always surfaces
        addHeat(px,py,1.15*dt,5.5); addHeat(N/2+(px-N/2)*.3,N*.48+(py-N*.48)*.3,.55*dt*Math.min(1,warmed/3),9);
        prog.style.strokeDasharray=Math.min(100,warmed/GOAL*100).toFixed(1)+' 100';
        if(warmed>=GOAL) finish(); }
      if(finishing){ finishing=Math.min(1,finishing+dt/ (RM.matches?.05:2.6)); var R=N*(.08+.38*finishing);
        for(var y=0;y<N;y++) for(var x=0;x<N;x++){ var dx=x-N/2, dy=y-N*.48, dd=Math.sqrt(dx*dx+dy*dy);
          if(dd<R) heat[y*N+x]=Math.max(heat[y*N+x],Math.min(1.4,(R-dd)/8)); }
        if(finishing>=1) finishing=0; }
      diffuse(.11);
      draw();
      if(holding || finishing || autoRun){ raf=requestAnimationFrame(loop); } else { raf=0; lastT=0; } }
    function kick(){ if(!raf){ lastT=0; raf=requestAnimationFrame(loop); } }
    function start(x,y){ if(finished) return; holding=true; tw.classList.add('holding'); if(x!=null){ px=x; py=y; } kick(); }
    function stop(){ if(!holding) return; holding=false; tw.classList.remove('holding','inhale','exhale'); phase='';
      if(!finished){ if(warmed<1.2){ addHeat(px,py,.9,4.5); kick(); cue.textContent='Keep holding'; st.textContent='Keep your thumb there. It takes one slow breath.'; }
        else { cue.textContent='Hold again'; st.textContent='That\u2019s okay. The warmth stays. Hold again whenever you like.'; } } }
    function finish(){ finished=true; holding=false; autoRun=false; finishing=0.0001; phase='';
      tw.classList.remove('holding','inhale','exhale'); tw.classList.add('bloom'); prog.style.strokeDasharray='100 100';
      st.textContent= innerWidth<=900 ? 'The snow has given way. Your next step is just below.' : 'The snow has given way.'; sec.classList.add('done'); kick();
      setTimeout(function(){ done.classList.remove('pending'); done.removeAttribute('aria-hidden'); done.classList.add('in'); done.focus({preventScroll:true});
        }, RM.matches?50:1600); }
    function local(e){ var r=tw.getBoundingClientRect(); return [(e.clientX-r.left)/r.width*N,(e.clientY-r.top)/r.height*N]; }
    hold.addEventListener('pointerdown',function(e){ if(e.button>0) return; var p=local(e); try{hold.setPointerCapture(e.pointerId);}catch(_){} start(p[0],p[1]); });
    hold.addEventListener('pointermove',function(e){ if(!holding) return; var p=local(e); px=px*.7+p[0]*.3; py=py*.7+p[1]*.3; });
    ['pointerup','pointercancel','lostpointercapture'].forEach(function(n){ hold.addEventListener(n,stop); });
    hold.addEventListener('contextmenu',function(e){ e.preventDefault(); });
    hold.addEventListener('keydown',function(e){ if((e.key===' '||e.key==='Enter')){ e.preventDefault(); if(!e.repeat) start(N/2,N*.5); } });
    hold.addEventListener('keyup',function(e){ if(e.key===' '||e.key==='Enter'){ e.preventDefault(); stop(); } });
    hold.addEventListener('blur',stop);
    hold.addEventListener('click',function(e){ e.preventDefault(); });
    auto.addEventListener('click',function(){ if(finished) return; autoRun=true; px=N/2; py=N*.5; start(); });
    again.addEventListener('click',function(){ heat.fill(0); warmed=0; finished=false; finishing=0; autoRun=false; holding=false;
      tw.classList.remove('bloom'); sec.classList.remove('done'); done.classList.add('pending'); done.setAttribute('aria-hidden','true'); done.classList.remove('in');
      prog.style.strokeDasharray='0 100'; cue.textContent='Hold here'; st.textContent=''; draw(); hold.focus(); });
    addEventListener('resize',function(){ size(); draw(); });
  }

  /* ---------- reach-out page ---------- */
  var it=d.querySelector('[data-r-it]');
  if(it){ if(location.hash==='#thawed') it.textContent='You\u2019ve already taken the first step. This one is just as small.';
    else if(location.hash==='#for-someone') it.textContent='Reaching out for someone you love is welcome here too.'; }
  d.querySelectorAll('form[data-preview]').forEach(function(f){
    var inp=f.querySelector('[name=reach]'), lab=f.querySelector('[data-reach-label]'), fm=f.querySelector('[data-firstmsg]');
    function msg(){ var w=(f.querySelector('input[name=way]:checked')||{}).value||'Text', plain=f.plain.checked, n=f.fname.value.trim(), hi='Hi'+(n?' '+n:'')+', ';
      var s;
      if(w==='Text') s='A text from a local 208 number: \u201c'+hi+(plain?'replying to your message. Is now a good time?':'this is the Grace Beyond team replying to your request.')+'\u201d';
      else if(w==='Call') s='A call from a local 208 number. '+(f.novm.checked?'No voicemail.':(plain?'If we miss you, a short voicemail: \u201cHi, returning your call. No need to call back if now isn\u2019t good.\u201d':'If we miss you, a voicemail from the Grace Beyond team.'));
      else s='An email with the subject \u201c'+(plain?'Following up':'Grace Beyond: your request')+'\u201d.';
      fm.textContent=s; }
    f.querySelectorAll('input[name=way]').forEach(function(r){ r.addEventListener('change',function(){ var em=r.value==='Email'; lab.textContent=em?'Your email':'Your phone number'; inp.type=em?'email':'tel'; }); });
    f.addEventListener('input',msg); f.addEventListener('change',msg); f.addEventListener('reset',function(){ setTimeout(msg,0); }); msg();
    f.addEventListener('submit',function(e){ e.preventDefault(); if(!f.reportValidity()) return; var m=f.querySelector('.form-ok'); m.classList.add('show'); m.focus(); });
  });
})();
