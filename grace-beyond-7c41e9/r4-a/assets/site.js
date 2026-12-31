/* Grace Beyond r4 · A "Haven" — safety layer, reveal, reach-out form. No network, no storage. */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.remove('no-js');
  doc.classList.add('js');

  var EXIT = 'https://www.weather.gov/';

  function clearForms() {
    var forms = document.querySelectorAll('form');
    for (var i = 0; i < forms.length; i++) { try { forms[i].reset(); } catch (e) {} }
  }

  function leave(e) {
    if (e) e.preventDefault();
    clearForms();
    try { document.title = 'Weather'; document.body.style.visibility = 'hidden'; } catch (x) {}
    window.location.replace(EXIT);
  }

  // Leave now: real link, upgraded to location.replace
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

  // Header shadow once scrolled
  var hdr = document.querySelector('.hdr');
  function onScroll() { if (hdr) hdr.classList.toggle('is-stuck', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Soft reveal
  var els = document.querySelectorAll('.rv, .rv-img');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!('IntersectionObserver' in window) || reduce) {
    for (var k = 0; k < els.length; k++) els[k].classList.add('in');
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    // stagger siblings a little
    for (var m = 0; m < els.length; m++) {
      var el = els[m], p = el.parentElement, idx = 0;
      if (p) { var sib = p.querySelectorAll(':scope > .rv'); for (var s = 0; s < sib.length; s++) if (sib[s] === el) idx = s; }
      el.style.transitionDelay = Math.min(idx, 5) * 70 + 'ms';
      io.observe(el);
    }
  }

  // ---------- Reach-out form (never sends) ----------
  var form = document.getElementById('reach');
  if (!form) return;
  var fname = document.getElementById('fname');
  var contact = document.getElementById('contact');
  var label = document.getElementById('contact-l');
  var ok = document.getElementById('ok');
  var discreetRow = document.getElementById('discreet-row');
  var discreet = document.getElementById('discreet');
  var done = document.getElementById('done');
  var note = document.getElementById('send-note');
  var MODES = {
    call: { l: 'Your phone number', t: 'tel', im: 'tel', e: 'Please add a number we can call.' },
    text: { l: 'Your mobile number', t: 'tel', im: 'tel', e: 'Please add a number we can text.' },
    email: { l: 'Your email address', t: 'email', im: 'email', e: 'Please add an email address.' }
  };
  function via() { var r = form.querySelector('input[name=via]:checked'); return r ? r.value : 'call'; }
  function sync() {
    var m = MODES[via()];
    label.textContent = m.l; contact.type = m.t; contact.setAttribute('inputmode', m.im);
    document.getElementById('contact-err').textContent = m.e;
    discreetRow.hidden = via() === 'email';
  }
  var radios = form.querySelectorAll('input[name=via]');
  for (var r = 0; r < radios.length; r++) radios[r].addEventListener('change', function () { sync(); setErr(contact, false); });

  function setErr(input, on) {
    var err = document.getElementById(input.id + '-err');
    if (on) { input.setAttribute('aria-invalid', 'true'); err.hidden = false; }
    else { input.removeAttribute('aria-invalid'); err.hidden = true; }
  }
  [fname, contact].forEach(function (inp) { inp.addEventListener('input', function () { if (inp.value.trim()) setErr(inp, false); }); });
  ok.addEventListener('change', function () { if (ok.checked) setErr(ok, false); });

  function validContact() {
    var v = contact.value.trim();
    if (!v) return false;
    if (via() === 'email') return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    return v.replace(/\D/g, '').length >= 7;
  }
  function wipe() {
    form.reset();
    [fname, contact, ok].forEach(function (i) { i.removeAttribute('aria-invalid'); });
    ['fname-err', 'contact-err', 'ok-err'].forEach(function (id) { document.getElementById(id).hidden = true; });
    sync();
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = [];
    if (!fname.value.trim()) bad.push(fname);
    if (!validContact()) bad.push(contact);
    if (!ok.checked) bad.push(ok);
    setErr(fname, bad.indexOf(fname) > -1);
    setErr(contact, bad.indexOf(contact) > -1);
    setErr(ok, bad.indexOf(ok) > -1);
    if (bad.length) { bad[0].focus(); return; }
    wipe();
    var fields = form.querySelectorAll('.field, .check, .send');
    for (var i = 0; i < fields.length; i++) fields[i].hidden = true;
    note.hidden = true;
    done.hidden = false;
    var y = done.getBoundingClientRect().top + window.scrollY - (hdr ? hdr.offsetHeight : 0) - 24;
    window.scrollTo({ top: Math.max(0, y), behavior: reduce ? 'auto' : 'smooth' });
    done.focus({ preventScroll: true });
  });
  document.getElementById('again').addEventListener('click', function () {
    var fields = form.querySelectorAll('.field, .check, .send');
    for (var i = 0; i < fields.length; i++) fields[i].hidden = false;
    note.hidden = false; done.hidden = true; wipe(); fname.focus();
  });
  window.addEventListener('pagehide', wipe);
  window.addEventListener('pageshow', function (e) { if (e.persisted) wipe(); });
  sync();
})();
