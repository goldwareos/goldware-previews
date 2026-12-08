(function(){
  var d=document, root=d.documentElement;
  root.classList.remove('js-off');

  // Leave quickly: hide the page at once, replace this history entry, go to a neutral site.
  var EXIT='https://www.google.com/search?q=weather+today';
  function leave(e){ if(e) e.preventDefault(); d.body.style.visibility='hidden'; d.title='Google';
    location.replace(EXIT); }
  d.querySelectorAll('[data-exit]').forEach(function(b){ b.addEventListener('click',leave); });
  // Press Shift three times quickly (same pattern as the UK government "Exit this page" button).
  var shifts=[]; d.addEventListener('keyup',function(e){ if(e.key!=='Shift') return; var t=Date.now();
    shifts=shifts.filter(function(x){return t-x<1200}); shifts.push(t); if(shifts.length>=3) leave(); });

  // header height for the phone menu
  var hdr=d.querySelector('.site-header');
  function setH(){ if(hdr) root.style.setProperty('--hdr-h', hdr.getBoundingClientRect().bottom+'px'); }
  setH(); addEventListener('resize',setH); addEventListener('scroll',setH,{passive:true});

  // phone menu
  var mb=d.querySelector('.menu-btn'), mn=d.getElementById('mnav');
  function closeM(){ if(!mn) return; mn.classList.remove('open'); mb.setAttribute('aria-expanded','false'); mn.setAttribute('inert',''); }
  if(mb&&mn){ mn.setAttribute('inert','');
    mb.addEventListener('click',function(){ setH(); var o=!mn.classList.contains('open'); mn.classList.toggle('open',o);
      mb.setAttribute('aria-expanded',String(o)); if(o){ mn.removeAttribute('inert'); } else { mn.setAttribute('inert',''); } });
    d.addEventListener('keydown',function(e){ if(e.key==='Escape'&&mn.classList.contains('open')){ closeM(); mb.focus(); } });
  }

  // About dropdown
  d.querySelectorAll('.dd').forEach(function(dd){
    var b=dd.querySelector('button'), t;
    function set(o){ dd.classList.toggle('open',o); b.setAttribute('aria-expanded',String(o)); }
    b.addEventListener('click',function(){ set(!dd.classList.contains('open')); });
    dd.addEventListener('mouseenter',function(){ clearTimeout(t); set(true); });
    dd.addEventListener('mouseleave',function(){ t=setTimeout(function(){ set(false); },180); });
    dd.addEventListener('focusout',function(e){ if(!dd.contains(e.relatedTarget)) set(false); });
    dd.addEventListener('keydown',function(e){ if(e.key==='Escape'){ set(false); b.focus(); } });
  });

  // FAQ: open the question named in the address
  function openHash(){ if(!location.hash) return; var el=d.getElementById(location.hash.slice(1));
    if(el&&el.tagName==='DETAILS'){ el.open=true; } }
  openHash(); addEventListener('hashchange',openHash);

  // reveal below the first screen only
  var rv=[].slice.call(d.querySelectorAll('.rv'));
  if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }); },{rootMargin:'0px 0px -8% 0px'});
    rv.forEach(function(el){ if(el.getBoundingClientRect().top<innerHeight){ el.classList.add('in'); } else { io.observe(el); } });
  } else { rv.forEach(function(el){ el.classList.add('in'); }); }

  // mockup form: never sends
  var f=d.getElementById('reach-form');
  if(f){ f.addEventListener('submit',function(e){ e.preventDefault();
      if(!f.reportValidity()) return;
      var m=d.getElementById('form-msg'); m.classList.add('show'); m.focus(); });
    var way=f.querySelectorAll('input[name=way]'), lab=d.getElementById('reach-label'), inp=d.getElementById('reach');
    way.forEach(function(r){ r.addEventListener('change',function(){ var em=r.value==='Email';
      lab.textContent= em ? 'Your email address' : 'Your phone number';
      inp.type= em ? 'email' : 'tel'; inp.autocomplete= em ? 'email' : 'tel'; }); });
  }
})();
