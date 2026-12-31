/* Hope and Healing (a program of the 7B Care Clinic) · design A "Haven".
   Safety layer, quiet mode, menus, reveal, schedule form + lock-screen preview, Set It Down.
   No network calls and no storage of any kind (no cookies, localStorage or sessionStorage). */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.remove('no-js');
  doc.classList.add('js');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EXIT = 'https://www.weather.gov/';
  function $(id) { return document.getElementById(id); }
  function each(sel, fn) { var l = document.querySelectorAll(sel); for (var i = 0; i < l.length; i++) fn(l[i], i); }

  /* ---------- Leave now ---------- */
  function clearAll() {
    each('form', function (f) { try { f.reset(); } catch (e) {} });
    each('textarea, input', function (i) { if (i.type !== 'radio' && i.type !== 'checkbox') i.value = ''; });
  }
  function leave(e) {
    if (e) e.preventDefault();
    clearAll();
    try { document.title = 'Weather'; document.body.style.visibility = 'hidden'; } catch (x) {}
    window.location.replace(EXIT);
  }
  var leaves = document.querySelectorAll('[data-leave]');
  for (var i = 0; i < leaves.length; i++) leaves[i].addEventListener('click', leave);

  // Shift x3: bare Shift taps only, never while typing in a field
  var count = 0, last = 0, otherKey = false;
  function typing(el) {
    if (!el) return false;
    var t = (el.tagName || '').toLowerCase();
    return t === 'input' || t === 'textarea' || t === 'select' || el.isContentEditable;
  }
  function setDots(n) { for (var j = 0; j < leaves.length; j++) { if (n) leaves[j].setAttribute('data-count', n); else leaves[j].removeAttribute('data-count'); } }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Shift') { otherKey = true; count = 0; setDots(0); return; }
    if (!e.repeat) otherKey = false;
  }, true);
  document.addEventListener('keyup', function (e) {
    if (e.key !== 'Shift') return;
    if (otherKey || typing(document.activeElement)) { otherKey = false; count = 0; setDots(0); return; }
    var now = Date.now();
    count = (now - last < 1600) ? count + 1 : 1;
    last = now;
    setDots(count < 3 ? count : 0);
    if (count >= 3) { count = 0; leave(); }
  }, true);

  /* ---------- Quiet mode (carried page to page in the link, never stored) ---------- */
  var realTitle = document.title;
  var quiet = /(?:^|[?&])quiet=1(?:&|$)/.test(location.search.slice(1));
  function internal(a) {
    var h = a.getAttribute('href') || '';
    return h && !/^(https?:|tel:|mailto:|#|data:)/i.test(h);
  }
  function withQuiet(h, on) {
    var hash = '', k = h.indexOf('#');
    if (k > -1) { hash = h.slice(k); h = h.slice(0, k); }
    h = h.replace(/([?&])quiet=1(&|$)/, function (m, a, b) { return b ? a : ''; }).replace(/[?&]$/, '');
    if (on) h += (h.indexOf('?') > -1 ? '&' : '?') + 'quiet=1';
    return h + hash;
  }
  function applyQuiet() {
    doc.classList.toggle('quiet', quiet);
    if (!quiet) doc.classList.remove('away');
    document.title = quiet ? 'Notes' : realTitle;
    each('[data-quiet]', function (b) { b.setAttribute('aria-pressed', quiet ? 'true' : 'false'); });
    each('a[href]', function (a) { if (internal(a)) a.setAttribute('href', withQuiet(a.getAttribute('href'), quiet)); });
    try { history.replaceState(null, '', withQuiet(location.pathname.split('/').pop() + location.search, quiet) + location.hash); } catch (e) {}
  }
  each('[data-quiet]', function (b) { b.addEventListener('click', function () { quiet = !quiet; applyQuiet(); if (quiet && window.__showAll) window.__showAll(); }); });
  if (quiet) applyQuiet();
  function away(on) { if (quiet) doc.classList.toggle('away', on); }
  document.addEventListener('visibilitychange', function () { away(document.visibilityState === 'hidden'); });
  window.addEventListener('blur', function () { away(true); });
  window.addEventListener('focus', function () { away(false); });

  /* ---------- menus (details elements; work without JS too) ---------- */
  var menus = document.querySelectorAll('[data-dd], [data-menu]');
  each('[data-dd], [data-menu]', function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) for (var k = 0; k < menus.length; k++) if (menus[k] !== d) menus[k].open = false;
    });
  });
  document.addEventListener('click', function (e) {
    for (var k = 0; k < menus.length; k++) if (menus[k].open && !menus[k].contains(e.target)) menus[k].open = false;
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    for (var k = 0; k < menus.length; k++) if (menus[k].open) { menus[k].open = false; menus[k].querySelector('summary').focus(); }
  });

  /* ---------- header shadow + soft reveal ---------- */
  var hdr = document.querySelector('.hdr');
  function onScroll() { if (hdr) hdr.classList.toggle('is-stuck', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  // headings arrive word by word (mask reveal); words keep their own text, nothing is hidden from screen readers
  each('h1.rv, h2.rv', function (h) {
    var n = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/([ \t\n]+)/).forEach(function (pt) {
            if (!pt) return;
            if (/^[ \t\n]+$/.test(pt)) { frag.appendChild(document.createTextNode(pt)); return; }
            var w = document.createElement('span'), wi = document.createElement('span');
            w.className = 'hw'; wi.className = 'hwi'; wi.style.setProperty('--w', n++); wi.textContent = pt;
            w.appendChild(wi); frag.appendChild(w);
          });
          c.parentNode.replaceChild(frag, c);
        } else if (c.nodeType === 1 && c.tagName !== 'BR') walk(c);
      });
    })(h);
    h.classList.add('split');
  });
  var els = document.querySelectorAll('.rv, .rv-img, .sprig, .rvx, .phone.wake');
  function showAll() { for (var q = 0; q < els.length; q++) els[q].classList.add('in'); }
  if (!('IntersectionObserver' in window) || reduce || quiet) {
    for (var r = 0; r < els.length; r++) els[r].classList.add('in');
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    for (var m = 0; m < els.length; m++) {
      var el = els[m], p = el.parentElement, idx = 0;
      if (p) { var sib = p.querySelectorAll(':scope > .rv'); for (var s = 0; s < sib.length; s++) if (sib[s] === el) idx = s; }
      el.style.transitionDelay = Math.min(idx, 5) * 70 + 'ms';
      io.observe(el);
    }
  }
  window.__showAll = showAll;

  /* ---------- slow parallax on big spreads (desktop pointer only) ---------- */
  var pars = Array.prototype.slice.call(document.querySelectorAll('.par img'));
  if (pars.length && !reduce && window.matchMedia('(min-width: 900px) and (pointer: fine)').matches) {
    var ticking = false;
    var upd = function () {
      ticking = false;
      var vh = window.innerHeight;
      pars.forEach(function (img) {
        if (quiet) { img.style.translate = ''; return; }
        var rc = img.parentElement.getBoundingClientRect();
        if (rc.bottom < 0 || rc.top > vh) return;
        img.style.translate = '0 ' + (((rc.top + rc.height / 2 - vh / 2) / vh) * -5).toFixed(2) + '%';
      });
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
  }

  /* ---------- FAQ: chapter navigator + live search (nothing stored or sent) ---------- */
  var fqs = $('fq-s');
  if (document.querySelector('.fq-grid')) (function () {
    var secs = Array.prototype.slice.call(document.querySelectorAll('[data-sec]'));
    var links = {};
    each('[data-nav]', function (a) { links[a.getAttribute('data-nav')] = a; });
    var navScroller = document.querySelector('.fq-nav nav');
    function setCur(id) {
      for (var k in links) { if (k === id) links[k].setAttribute('aria-current', 'true'); else links[k].removeAttribute('aria-current'); }
      var a = links[id];
      if (a && navScroller && navScroller.scrollWidth > navScroller.clientWidth + 4) {
        var x = a.offsetLeft - 16;
        try { navScroller.scrollTo({ left: x, behavior: reduce ? 'auto' : 'smooth' }); } catch (e) { navScroller.scrollLeft = x; }
      }
    }
    if ('IntersectionObserver' in window) {
      var vis = {};
      var sio = new IntersectionObserver(function (es) {
        es.forEach(function (en) { vis[en.target.id] = en.isIntersecting; });
        for (var i = 0; i < secs.length; i++) if (vis[secs[i].id] && !secs[i].hidden) { setCur(secs[i].id); return; }
      }, { rootMargin: '-25% 0px -55% 0px' });
      secs.forEach(function (s) { sio.observe(s); });
    }
    setCur(secs[0].id);
    // links that point at a question open it
    function openTarget(id) {
      var t = document.getElementById(id);
      if (!t) return;
      if (t.tagName === 'DETAILS') { t.open = true; t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash'); }
    }
    each('[data-open]', function (a) { a.addEventListener('click', function () { openTarget(a.getAttribute('href').slice(1)); }); });
    if (location.hash) openTarget(location.hash.slice(1));
    if (!fqs) return;
    var items = Array.prototype.slice.call(document.querySelectorAll('.fq-item'));
    var count = $('fq-count'), clr = $('fq-clear'), empty = $('fq-empty'), grid = document.querySelector('.fq-grid');
    var hint = count.textContent;
    function norm(t) { return (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'").replace(/[“”]/g, '"'); }
    var texts = items.map(function (it) { return norm(it.textContent); });
    var timer;
    function run() {
      var q = norm(fqs.value).trim(), terms = q ? q.split(/\s+/) : [], total = 0;
      clr.hidden = !q;
      grid.classList.toggle('is-filtering', !!q);
      items.forEach(function (it, i) {
        var ok = terms.every(function (t) { return (' ' + texts[i]).indexOf(' ' + t) > -1 || new RegExp('[^a-z0-9]' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(' ' + texts[i]); });
        it.hidden = !ok;
      });
      secs.forEach(function (s) {
        var n = 0;
        each('#' + s.id + ' .fq-item', function (it) { if (!it.hidden) n += +(it.getAttribute('data-n') || 1); });
        s.hidden = n === 0;
        total += n;
        each('[data-count="' + s.id + '"]', function (c) {
          var all = 0; each('#' + s.id + ' .fq-item', function (it) { all += +(it.getAttribute('data-n') || 1); });
          var v = q ? n : all;
          c.textContent = c.classList.contains('fq-ch-c') ? v + (v === 1 ? ' question' : ' questions') : v;
        });
        if (links[s.id]) links[s.id].parentElement.classList.toggle('is-none', n === 0);
      });
      empty.hidden = !q || total > 0;
      count.textContent = q ? (total === 0 ? 'No questions match.' : (total === 1 ? '1 question matches.' : total + ' of ' + (empty.getAttribute('data-total') || items.length) + ' questions match.')) : hint;
    }
    fqs.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 90); });
    fqs.addEventListener('keydown', function (e) { if (e.key === 'Escape' && fqs.value) { e.stopPropagation(); fqs.value = ''; run(); } });
    clr.addEventListener('click', function () { fqs.value = ''; run(); fqs.focus(); });
    window.addEventListener('pagehide', function () { fqs.value = ''; });
    window.addEventListener('pageshow', function () { if (fqs.value) { fqs.value = ''; run(); } });
  })();

  /* ---------- Schedule form (never sends) ---------- */
  var form = $('reach');
  if (form) (function () {
    var fname = $('fname'), contact = $('contact'), ok = $('ok'), plain = $('plain');
    var lkShow = $('lk-show'), lkHide = $('lk-hide'), done = $('done'), note = $('send-note');
    var MODES = {
      text: { t: 'tel', im: 'tel', e: 'Please add a number we can text.' },
      call: { t: 'tel', im: 'tel', e: 'Please add a number we can call.' },
      email: { t: 'email', im: 'email', e: 'Please add an email address.' }
    };
    function via() { var x = form.querySelector('input[name=via]:checked'); return x ? x.value : 'text'; }
    function sync() {
      var md = MODES[via()];
      contact.type = md.t; contact.setAttribute('inputmode', md.im);
      $('contact-err').textContent = md.e;
    }
    var phone = document.querySelector('.phone');
    function lit() { if (!phone || quiet || reduce) return; phone.classList.remove('lit'); void phone.offsetWidth; phone.classList.add('lit'); }
    each('#reach input[type=radio], #reach input[type=checkbox], .lk-seg input', function (x) { x.addEventListener('change', lit); });
    function setErr(input, on) {
      var err = $(input.id + '-err');
      if (on) { input.setAttribute('aria-invalid', 'true'); err.hidden = false; }
      else { input.removeAttribute('aria-invalid'); err.hidden = true; }
    }
    each('input[name=via]', function (x) { x.addEventListener('change', function () { sync(); setErr(contact, false); }); });
    // lock-screen: "keep plain" and Shown/Hidden always agree
    plain.addEventListener('change', function () { (plain.checked ? lkHide : lkShow).checked = true; });
    lkShow.addEventListener('change', function () { if (lkShow.checked) plain.checked = false; });
    lkHide.addEventListener('change', function () { if (lkHide.checked) plain.checked = true; });
    function showName() {
      var v = fname.value.trim().split(/\s+/)[0] || 'there';
      if (v.length > 16) v = v.slice(0, 16) + '…';
      each('[data-name]', function (n) { n.textContent = v; });
    }
    fname.addEventListener('input', function () { showName(); if (fname.value.trim()) setErr(fname, false); });
    fname.addEventListener('change', lit);
    contact.addEventListener('input', function () { if (contact.value.trim()) setErr(contact, false); });
    ok.addEventListener('change', function () { if (ok.checked) setErr(ok, false); });
    function clock() {
      var d = new Date();
      var dd = document.querySelector('[data-date]'), tt = document.querySelector('[data-time]');
      try { dd.textContent = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }); } catch (e) {}
      tt.textContent = ((d.getHours() % 12) || 12) + ':' + ('0' + d.getMinutes()).slice(-2);
    }
    if (document.querySelector('[data-time]')) { clock(); setInterval(clock, 20000); }
    function validContact() {
      var v = contact.value.trim();
      if (!v) return false;
      if (via() === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      return v.replace(/\D/g, '').length >= 7;
    }
    function wipe() {
      form.reset();
      [fname, contact, ok].forEach(function (x) { x.removeAttribute('aria-invalid'); });
      ['fname-err', 'contact-err', 'ok-err'].forEach(function (id) { $(id).hidden = true; });
      lkShow.checked = true; sync(); showName();
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = [];
      if (!fname.value.trim()) bad.push(fname);
      if (!validContact()) bad.push(contact);
      if (!ok.checked) bad.push(ok);
      setErr(fname, bad.indexOf(fname) > -1); setErr(contact, bad.indexOf(contact) > -1); setErr(ok, bad.indexOf(ok) > -1);
      if (bad.length) { bad[0].focus(); return; }
      wipe();
      each('#reach .field, #reach .check, #reach .checks, #reach .send, #reach .nostory, #reach .sc-fine', function (f) { f.hidden = true; });
      note.hidden = true; done.hidden = false;
      var y = done.getBoundingClientRect().top + window.scrollY - (hdr ? hdr.offsetHeight : 0) - 24;
      window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
      done.focus({ preventScroll: true });
    });
    $('again').addEventListener('click', function () {
      each('#reach .field, #reach .check, #reach .checks, #reach .send, #reach .nostory, #reach .sc-fine', function (f) { f.hidden = false; });
      note.hidden = false; done.hidden = true; wipe(); fname.focus();
    });
    window.addEventListener('pagehide', wipe);
    window.addEventListener('pageshow', function (e) { if (e.persisted) wipe(); });
    sync(); showName();
  })();

  /* ---------- Set It Down (nothing stored, nothing sent) ---------- */
  var card = $('setdown');
  if (card) (function () {
    var ta = $('never'), drift = $('drift'), after = $('after'), breath = $('breath');
    var say = $('b-say'), cnt = $('b-count'), orb = breath.querySelector('.b-orb');
    function orbSet(open, dur) { orb.style.setProperty('--dur', dur + 's'); orb.classList.toggle('open', open); }
    var timers = [];
    function clearTimers() { timers.forEach(clearTimeout); timers = []; }
    function wipe() { ta.value = ''; drift.textContent = ''; }
    card.addEventListener('submit', function (e) { e.preventDefault(); });
    card.addEventListener('reset', function (e) {
      e.preventDefault();
      var text = ta.value;
      if (!text.trim()) { wipe(); ta.focus(); return; }
      ta.value = '';
      var parts = text.slice(0, 4000).split(/(\s+)/), delay = 0, leaves = 0;
      var LC = ['#6BA292', '#B9A9CF', '#F49A62', '#A9CFC2'];
      var rnd = function (a, b) { return Math.round(a + Math.random() * (b - a)); };
      drift.textContent = '';
      if (!reduce) {
        for (var k = 0; k < parts.length; k++) {
          if (!parts[k]) continue;
          if (/^\s+$/.test(parts[k])) { drift.appendChild(document.createTextNode(parts[k])); continue; }
          var sp = document.createElement('span');
          sp.className = 'wd';
          sp.textContent = parts[k];
          sp.style.animationDelay = delay + 'ms';
          if (leaves < 70 && !quiet) {
            var lf = document.createElement('i');
            lf.className = 'leaf';
            lf.style.cssText = '--x:' + rnd(-70, 70) + 'px;--y:' + rnd(-160, -70) + 'px;--r:' + rnd(-220, 220) + 'deg;--lc:' + LC[leaves % 4] + ';animation-delay:' + (delay + 250) + 'ms';
            sp.appendChild(lf); leaves++;
          }
          delay = Math.min(delay + 38, 1500);
          drift.appendChild(sp);
        }
      }
      card.classList.add('is-going');
      timers.push(setTimeout(function () {
        drift.textContent = '';
        card.classList.remove('is-going');
        card.classList.add('is-after');
        after.hidden = false;
        after.focus({ preventScroll: true });
      }, reduce ? 300 : delay + 2700));
    });
    $('write-again').addEventListener('click', function () {
      card.classList.remove('is-after'); after.hidden = true; wipe(); ta.focus();
    });
    var PH = [['Breathe in', 4, 'in'], ['Hold', 4, 'hold'], ['Breathe out', 6, 'out']];
    function stopBreath() {
      clearTimers();
      card.classList.remove('is-breathing'); breath.hidden = true;
      orbSet(false, 0);
      ta.focus();
    }
    function run(cycle, ph) {
      if (cycle >= 3) { say.textContent = 'Whenever you’re ready.'; cnt.textContent = ''; if (!reduce) orbSet(false, 1.5); return; }
      var p = PH[ph], secs = p[1];
      say.textContent = p[0];
      if (!reduce && !quiet && p[2] !== 'hold') orbSet(p[2] === 'in', secs);
      for (var s = 0; s < secs; s++) (function (left) { timers.push(setTimeout(function () { cnt.textContent = left; }, (secs - left) * 1000)); })(secs - s);
      timers.push(setTimeout(function () { run(ph === 2 ? cycle + 1 : cycle, (ph + 1) % 3); }, secs * 1000));
    }
    $('breathe').addEventListener('click', function () {
      clearTimers();
      card.classList.add('is-breathing'); breath.hidden = false;
      orbSet(false, 0);
      void orb.offsetWidth;
      run(0, 0);
      $('b-stop').focus({ preventScroll: true });
    });
    $('b-stop').addEventListener('click', stopBreath);
    window.addEventListener('pagehide', wipe);
    window.addEventListener('pageshow', function (e) { if (e.persisted) wipe(); });
  })();
})();
