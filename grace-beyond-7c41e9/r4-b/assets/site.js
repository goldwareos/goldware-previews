/* Grace Beyond r4-b: safety layer, gentle reveals, preview-only form. No storage, no network, no analytics. */
(function () {
  'use strict';
  var doc = document.documentElement;
  doc.classList.add('js');

  /* ---------- Leave now ---------- */
  var EXIT = 'https://www.weather.gov/';
  function clearForms() {
    Array.prototype.forEach.call(document.querySelectorAll('form'), function (f) { f.reset(); });
  }
  function leave() {
    clearForms();
    document.title = 'Weather';
    try { window.location.replace(EXIT); } catch (e) { window.location.href = EXIT; }
  }
  Array.prototype.forEach.call(document.querySelectorAll('a.leave'), function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); leave(); });
  });

  /* Shift x3: only bare Shift taps, never while typing in a field. */
  var taps = 0, last = 0, otherKey = false, timer = null;
  var pill = document.querySelector('.hdr .leave');
  function typing(el) {
    if (!el) return false;
    var t = (el.tagName || '').toLowerCase();
    return t === 'input' || t === 'textarea' || t === 'select' || el.isContentEditable;
  }
  function show(n) {
    if (!pill) return;
    pill.classList.toggle('counting', n > 0);
    Array.prototype.forEach.call(pill.querySelectorAll('.dots i'), function (d, i) { d.classList.toggle('on', i < n); });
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
    last = now;
    show(taps);
    clearTimeout(timer);
    timer = setTimeout(reset, 1600);
    if (taps >= 3) { reset(); leave(); }
  }, true);

  /* ---------- reveal on scroll ---------- */
  var rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(rv, function (el) { io.observe(el); });
  } else {
    Array.prototype.forEach.call(rv, function (el) { el.classList.add('in'); });
  }

  /* open a <details> when its hash is targeted */
  function openHash() {
    if (!location.hash) return;
    var t = document.getElementById(location.hash.slice(1));
    if (t && t.tagName === 'DETAILS') t.open = true;
  }
  window.addEventListener('hashchange', openHash);
  openHash();

  /* ---------- reach-out form (preview: never sends) ---------- */
  var form = document.getElementById('reach');
  if (!form) return;
  var done = document.getElementById('done');
  var body = document.getElementById('formbody');
  var phone = form.querySelector('#phone'), email = form.querySelector('#email'), first = form.querySelector('#first'), ok = form.querySelector('#ok');

  function via() { var c = form.querySelector('input[name=via]:checked'); return c ? c.value : 'call'; }
  function setErr(input, id, msg) {
    var el = document.getElementById(id);
    if (msg) {
      input.setAttribute('aria-invalid', 'true');
      el.textContent = msg; el.hidden = false;
    } else {
      input.removeAttribute('aria-invalid');
      el.textContent = ''; el.hidden = true;
    }
    return !msg;
  }
  function validate() {
    var bad = [];
    if (!setErr(first, 'e-first', first.value.trim() ? '' : 'Please add a first name, or any name you would like us to use.')) bad.push(first);
    var v = via();
    if (v === 'email') {
      setErr(phone, 'e-phone', '');
      if (!setErr(email, 'e-email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) ? '' : 'Please check the email address.')) bad.push(email);
    } else {
      setErr(email, 'e-email', '');
      var digits = phone.value.replace(/\D/g, '');
      if (!setErr(phone, 'e-phone', digits.length >= 10 ? '' : 'Please add a phone number with area code.')) bad.push(phone);
    }
    if (!setErr(ok, 'e-ok', ok.checked ? '' : 'Please tick this so the team may contact you.')) bad.push(ok);
    return bad;
  }
  function wipe() {
    form.reset();
    ['e-first', 'e-phone', 'e-email', 'e-ok'].forEach(function (id) { var el = document.getElementById(id); if (el) { el.hidden = true; el.textContent = ''; } });
    [first, phone, email, ok].forEach(function (i) { i.removeAttribute('aria-invalid'); });
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var bad = validate();
    if (bad.length) { bad[0].focus(); return; }
    var how = { call: 'a phone call', text: 'a text message', email: 'an email' }[via()];
    document.getElementById('done-how').textContent = how;
    wipe();
    body.hidden = true; done.hidden = false;
    var h = done.querySelector('h2'); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    var y = form.getBoundingClientRect().top + window.scrollY - (document.querySelector('.hdr').offsetHeight + 16);
    if (y < window.scrollY) window.scrollTo({ top: y, behavior: 'smooth' });
  });
  document.getElementById('again').addEventListener('click', function () {
    wipe(); done.hidden = true; body.hidden = false; first.focus();
  });
  ['input', 'change'].forEach(function (ev) {
    form.addEventListener(ev, function (e) { if (e.target.getAttribute('aria-invalid') === 'true') validate(); });
  });
  window.addEventListener('pagehide', wipe);
  window.addEventListener('pageshow', function (e) { if (e.persisted) { wipe(); done.hidden = true; body.hidden = false; } });
})();
