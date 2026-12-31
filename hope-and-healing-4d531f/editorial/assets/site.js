/* Hope and Healing r5-B: safety layer (Leave now, Shift x3, Quiet mode), menu, reveals, the never-sending schedule form,
   the lock-screen preview, and the Set It Down page. No storage, no network, no analytics. */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var startQuiet = /[?&]quiet=1/.test(location.search);
  var motion = !reduce && !startQuiet && 'IntersectionObserver' in window;
  if (motion) doc.classList.add('motion');

  /* ---------- Leave now: blank screen, then a weather site in this tab ---------- */
  var EXIT = 'https://www.weather.gov/';
  function wipeAll() {
    $$('form').forEach(function (f) { f.reset(); });
    $$('textarea').forEach(function (t) { t.value = ''; });
  }
  function leave() {
    wipeAll();
    var b = document.createElement('div'); b.className = 'blank'; document.body.appendChild(b);
    document.title = 'Weather';
    try { window.location.replace(EXIT); } catch (e) { window.location.href = EXIT; }
  }
  $$('a.leave, a.leave-inline').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); leave(); }); });

  /* Shift x3: only bare Shift taps, never while typing in a field. */
  var taps = 0, last = 0, otherKey = false, timer = null;
  var pill = $('.hdr .leave');
  function typing(el) {
    if (!el) return false;
    var t = (el.tagName || '').toLowerCase();
    return t === 'input' || t === 'textarea' || t === 'select' || el.isContentEditable;
  }
  function show(n) {
    if (!pill) return;
    pill.classList.toggle('counting', n > 0);
    $$('.dots i', pill).forEach(function (d, i) { d.classList.toggle('on', i < n); });
  }
  function reset() { taps = 0; show(0); }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Shift') { otherKey = true; reset(); return; }
    if (!e.repeat) otherKey = false;
  }, true);
  document.addEventListener('keyup', function (e) {
    if (e.key !== 'Shift') return;
    if (otherKey || typing(document.activeElement)) { otherKey = false; reset(); return; }
    var now = Date.now();
    taps = (now - last < 1500) ? taps + 1 : 1;
    last = now; show(taps);
    clearTimeout(timer); timer = setTimeout(reset, 1600);
    if (taps >= 3) { reset(); leave(); }
  }, true);

  /* ---------- Quiet mode: plain tab name, no pictures, blur when you switch away. Carried in the URL (?quiet=1), never stored. ---------- */
  var realTitle = document.title, quiet = false, veil = null;
  function setQuiet(on, push) {
    quiet = on;
    doc.classList.toggle('quiet-on', on);
    if (on) { doc.classList.remove('motion'); motion = false; }
    document.title = on ? 'Notes' : realTitle;
    $$('button.quiet').forEach(function (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    if (push !== false) {
      try {
        var u = new URL(location.href);
        if (on) u.searchParams.set('quiet', '1'); else u.searchParams.delete('quiet');
        history.replaceState(null, '', u.pathname + u.search + u.hash);
      } catch (e) { /* ignore */ }
    }
    if (!on) unveil();
  }
  function veilOn() {
    if (!quiet || veil) return;
    veil = document.createElement('div'); veil.className = 'veil'; veil.setAttribute('role', 'button'); veil.tabIndex = 0;
    veil.textContent = 'Tap or press any key to show the page';
    veil.addEventListener('click', unveil);
    document.body.appendChild(veil);
  }
  function unveil() { if (veil) { veil.remove(); veil = null; } }
  document.addEventListener('visibilitychange', function () { if (document.hidden) veilOn(); });
  window.addEventListener('blur', veilOn);
  document.addEventListener('keydown', function (e) { if (veil && e.key !== 'Shift') unveil(); });
  $$('button.quiet').forEach(function (b) { b.addEventListener('click', function () { setQuiet(!quiet); }); });
  if (/[?&]quiet=1/.test(location.search)) setQuiet(true, false);
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || !quiet) return;
    var h = a.getAttribute('href');
    if (!/^[a-z-]+\.html(#.*)?$/.test(h)) return;
    var parts = h.split('#');
    a.setAttribute('href', parts[0] + '?quiet=1' + (parts[1] ? '#' + parts[1] : ''));
  }, true);

  /* ---------- menu: Escape / outside click closes ---------- */
  var menu = $('details.menu');
  if (menu) {
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.open) { menu.open = false; $('summary', menu).focus(); } });
    document.addEventListener('click', function (e) { if (menu.open && !menu.contains(e.target)) menu.open = false; });
    $$('.panel a', menu).forEach(function (a) { a.addEventListener('click', function () { menu.open = false; }); });
  }

  /* ---------- reveal on scroll ---------- */
  var rv = $$('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });


  /* ---------- MOTION: ink that writes itself, words that arrive, photos that settle (once each) ---------- */
  function splitWords(el, cls) {
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), nodes = [], n, w = 0;
    while ((n = walker.nextNode())) { if (!n.parentNode.closest('.sr, svg')) nodes.push(n); }
    nodes.forEach(function (t) {
      var frag = document.createDocumentFragment();
      t.nodeValue.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var s = document.createElement('span'); s.className = 'wd'; s.style.setProperty('--w', w++); s.textContent = part; frag.appendChild(s);
      });
      t.parentNode.replaceChild(frag, t);
    });
    if (cls) el.classList.add(cls);
  }
  if (motion) {
    $$('main h1, main .h2').forEach(function (h) { splitWords(h, 'split'); });
    $$('blockquote.write').forEach(function (q) { splitWords(q); });
    $$('main .ph').forEach(function (ph) { if (!ph.classList.contains('rv')) ph.setAttribute('data-reveal', ''); });
    // the logo draws itself once per visit (arriving from outside this site); otherwise it is simply there
    var mark = $('.brand .mark'), inside = false;
    try { inside = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch (e) { }
    if (mark) mark.classList.add(inside ? 'done' : 'drawn');
    var mo = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var t = en.target;
        if (t.classList.contains('ink')) t.classList.add('drawn');
        else if (t.classList.contains('ph')) t.classList.add('seen');
        else t.classList.add('lit');
        mo.unobserve(t);
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.15 });
    $$('main .ink, .split, blockquote.write, .ph[data-reveal]').forEach(function (el) { mo.observe(el); });
    // slow parallax on the big spreads
    var px = $$('.spread .ph, .men > .ph, .mn-hero .ph, .ab-band .ph, .r-band .ph, .sd-bg');
    px.forEach(function (el) { el.classList.add('px'); });
    var ticking = false;
    var paint = function () {
      ticking = false;
      if (!doc.classList.contains('motion')) { px.forEach(function (el) { var i = el.querySelector('img'); if (i) i.style.translate = ''; }); return; }
      var vh = window.innerHeight;
      px.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
        var i = el.querySelector('img'); if (i) i.style.translate = '0 ' + (-p * 40).toFixed(1) + 'px';
      });
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, { passive: true });
    paint();
  }

  /* open a <details> when its hash is targeted */
  function openHash() {
    if (!location.hash) return;
    var t = document.getElementById(location.hash.slice(1));
    if (t && t.tagName === 'DETAILS') t.open = true;
  }
  window.addEventListener('hashchange', openHash); openHash();

  /* FAQ side index: mark the part in view */
  var side = $$('.fq-side li a');
  if (side.length && 'IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        side.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    $$('.fq-part').forEach(function (p) { so.observe(p); });
  }

  /* ---------- Schedule form (draft: never sends) + lock-screen preview ---------- */
  var form = document.getElementById('reach');
  if (form) (function () {
    var done = $('#done'), body = $('#formbody');
    var phone = $('#phone'), email = $('#email'), first = $('#first'), ok = $('#ok'), plain = $('#plain');
    var lkS = $('#lk-shown'), lkH = $('#lk-hidden');
    function via() { var c = $('input[name=via]:checked', form); return c ? c.value : 'text'; }
    function setErr(input, id, msg) {
      var el = document.getElementById(id);
      if (msg) { input.setAttribute('aria-invalid', 'true'); el.textContent = msg; el.hidden = false; }
      else { input.removeAttribute('aria-invalid'); el.textContent = ''; el.hidden = true; }
      return !msg;
    }
    function validate() {
      var bad = [];
      if (!setErr(first, 'e-first', first.value.trim() ? '' : 'Please add a first name, or any name you’d like us to use.')) bad.push(first);
      if (via() === 'email') {
        setErr(phone, 'e-phone', '');
        if (!setErr(email, 'e-email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? '' : 'Please check the email address.')) bad.push(email);
      } else {
        setErr(email, 'e-email', '');
        if (!setErr(phone, 'e-phone', phone.value.replace(/\D/g, '').length >= 10 ? '' : 'Please add a phone number with area code.')) bad.push(phone);
      }
      if (!setErr(ok, 'e-ok', ok.checked ? '' : 'Please tick this so our team may contact you.')) bad.push(ok);
      return bad;
    }
    function names() {
      var n = first.value.trim().split(/\s+/)[0] || 'there';
      if (n.length > 14) n = n.slice(0, 14) + '…';
      $$('[data-name]').forEach(function (s) { s.textContent = n; });
    }
    function syncLock() { /* ADDED 6: the plain box only changes the message body (CSS :has(#plain:checked)); previews are their own choice */ }
    function wipe() {
      form.reset();
      ['e-first', 'e-phone', 'e-email', 'e-ok'].forEach(function (id) { var el = document.getElementById(id); el.hidden = true; el.textContent = ''; });
      [first, phone, email, ok].forEach(function (i) { i.removeAttribute('aria-invalid'); });
      names(); syncLock();
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = validate();
      if (bad.length) { bad[0].focus(); return; }
      $('#done-how').textContent = { call: 'a phone call', text: 'a text message', email: 'an email' }[via()];
      wipe();
      body.hidden = true; done.hidden = false;
      var h = $('h2', done); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
      var y = form.getBoundingClientRect().top + window.scrollY - ($('.hdr').offsetHeight + 16);
      if (y < window.scrollY) window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
    });
    $('#again').addEventListener('click', function () { wipe(); done.hidden = true; body.hidden = false; first.focus(); });
    ['input', 'change'].forEach(function (ev) {
      form.addEventListener(ev, function (e) { if (e.target.getAttribute('aria-invalid') === 'true') validate(); });
    });
    first.addEventListener('input', names);
    plain.addEventListener('change', syncLock);
    var ph = $('.phone');
    function wake() { if (!ph || !doc.classList.contains('motion')) return; ph.classList.remove('wake'); void ph.offsetWidth; ph.classList.add('wake'); }
    $$('input[name=via], #plain, #novm, input[name=lk]').forEach(function (i) { i.addEventListener('change', wake); });
    window.addEventListener('pagehide', wipe);
    window.addEventListener('pageshow', function (e) { if (e.persisted) { wipe(); done.hidden = true; body.hidden = false; } });
    function clock() {
      var d = new Date(), t = $('[data-time]'), dd = $('[data-date]');
      var h = d.getHours() % 12 || 12;
      if (t) t.textContent = h + ':' + ('0' + d.getMinutes()).slice(-2);
      if (dd) dd.textContent = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    }
    clock(); setInterval(clock, 30000);
    syncLock(); names();
  })();

  /* ---------- Set It Down ---------- */
  var sd = document.getElementById('sd');
  if (sd) (function () {
    var ta = $('#words'), drift = $('.drift', sd), hint = $('#sd-hint'), after = $('#sd-after'), breath = $('#breath');
    var busy = false;
    $('#letgo').addEventListener('click', function (e) {
      e.preventDefault();
      if (busy) return;
      var text = ta.value;
      if (!text.trim()) { hint.textContent = 'There’s nothing here yet. Take your time.'; ta.focus(); return; }
      busy = true; hint.textContent = '';
      drift.style.top = ta.offsetTop + 'px'; drift.style.height = ta.offsetHeight + 'px';
      var spans = [];
      drift.textContent = '';
      text.split(/(\s+)/).forEach(function (p) {
        if (!p) return;
        if (/^\s+$/.test(p)) { drift.appendChild(document.createTextNode(p)); return; }
        var s = document.createElement('span'); s.textContent = p; drift.appendChild(s); spans.push(s);
        s.style.setProperty('--dx', (Math.random() * 36 - 18).toFixed(1) + 'px');
        s.style.setProperty('--rot', (Math.random() * 14 - 7).toFixed(1) + 'deg');
      });
      drift.scrollTop = ta.scrollTop;
      ta.value = ''; ta.blur();
      var total = reduce ? 0 : Math.min(2600, 60 * spans.length);
      if (!reduce && doc.classList.contains('motion')) spans.forEach(function (s, i) {
        if (i % 3) return;
        var f = document.createElement('i'); f.className = 'fleck';
        f.style.left = (s.offsetLeft + s.offsetWidth / 2) + 'px'; f.style.top = (s.offsetTop - drift.scrollTop) + 'px';
        f.style.setProperty('--dx', (Math.random() * 60 - 30).toFixed(0) + 'px');
        f.style.setProperty('--fd', (total * i / Math.max(1, spans.length) / 1000 + .3).toFixed(2) + 's');
        drift.appendChild(f);
      });
      if (reduce) spans.forEach(function (s) { s.style.transition = 'opacity .6s ease'; });
      requestAnimationFrame(function () {
        spans.forEach(function (s, i) {
          setTimeout(function () { s.classList.add('go'); }, Math.round(total * (i / Math.max(1, spans.length))));
        });
      });
      setTimeout(function () {
        drift.textContent = '';
        sd.hidden = true; after.hidden = false; after.focus({ preventScroll: true });
        after.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
        busy = false;
      }, total + (reduce ? 700 : 2300));
    });
    $('#sd-again').addEventListener('click', function () { after.hidden = true; sd.hidden = false; ta.value = ''; ta.focus(); });

    // Breathe first: 4 in, 4 hold, 6 out, four rounds
    var ring = $('.ring', breath);
    var orb = $('.orb span', breath), word = $('#b-word'), count = $('#b-count'), timers = [];
    var PH = [['Breathe in', 4, 1], ['Hold', 4, 1], ['Breathe out', 6, .55]];
    function stop() { timers.forEach(clearTimeout); timers = []; breath.hidden = true; sd.hidden = false; ta.focus(); }
    function phase(start, name, secs, scale) {
      timers.push(setTimeout(function () {
        word.textContent = name;
        if (!reduce) {
          orb.style.transitionDuration = (name === 'Hold' ? 0 : secs) + 's'; orb.style.transform = 'scale(' + scale + ')';
          if (ring) { ring.style.transitionDuration = (name === 'Hold' ? 0 : secs) + 's'; ring.style.transform = scale === 1 ? 'scale(1) rotate(30deg)' : 'scale(.62) rotate(0deg)'; ring.style.opacity = scale === 1 ? '.75' : '.35'; }
        }
        for (var k = 0; k < secs; k++) (function (k) { timers.push(setTimeout(function () { count.textContent = String(secs - k); }, k * 1000)); })(k);
      }, start * 1000));
    }
    function run() {
      var t = 0;
      for (var r = 0; r < 4; r++) PH.forEach(function (ph) { phase(t, ph[0], ph[1], ph[2]); t += ph[1]; });
      timers.push(setTimeout(function () {
        word.textContent = 'Whenever you’re ready.'; count.textContent = '';
        if (!reduce) { orb.style.transitionDuration = '2s'; orb.style.transform = 'scale(.7)'; }
      }, t * 1000));
    }
    $('#breathe').addEventListener('click', function () {
      sd.hidden = true; breath.hidden = false;
      if (!reduce) { orb.style.transitionDuration = '0s'; orb.style.transform = 'scale(.55)'; }
      word.textContent = 'Breathe in'; count.textContent = '4';
      setTimeout(run, 60);
      breath.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
      $('#b-stop').focus({ preventScroll: true });
    });
    $('#b-stop').addEventListener('click', stop);
    window.addEventListener('pagehide', function () { ta.value = ''; drift.textContent = ''; });
    window.addEventListener('pageshow', function (e) { if (e.persisted) ta.value = ''; });
  })();
})();
