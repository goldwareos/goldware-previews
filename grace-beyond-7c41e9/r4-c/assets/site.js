/* Grace Beyond r4 · C "Guided". Runs locally only: no storage, no network. */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Leave now ---------- */
  var EXIT = 'https://www.weather.gov/';
  function wipeForms() {
    Array.prototype.forEach.call(document.forms, function (f) { try { f.reset(); } catch (e) {} });
  }
  function leave() {
    wipeForms();
    var v = document.createElement('div');
    v.className = 'veil';
    document.body.appendChild(v);
    document.title = 'Weather';
    window.location.replace(EXIT);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a.leave');
    if (!a) return;
    e.preventDefault();
    leave();
  });
  // Shift x3: bare Shift taps only, never while typing in a field
  var taps = [], other = false;
  function inField(el) {
    return el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
  }
  function showDots(n) {
    document.querySelectorAll('.leave .dots').forEach(function (d) {
      d.classList.toggle('counting', n > 0);
      d.querySelectorAll('i').forEach(function (i, k) { i.classList.toggle('on', k < n); });
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Shift') { other = true; taps = []; showDots(0); }
    else if (e.repeat) { other = true; }
    else { other = false; }
  }, true);
  document.addEventListener('keyup', function (e) {
    if (e.key !== 'Shift') return;
    if (other || inField(document.activeElement)) { other = false; taps = []; showDots(0); return; }
    var now = Date.now();
    taps = taps.filter(function (t) { return now - t < 2000; });
    taps.push(now);
    showDots(taps.length);
    if (taps.length >= 3) { taps = []; leave(); }
    else {
      clearTimeout(showDots._t);
      showDots._t = setTimeout(function () { taps = []; showDots(0); }, 2000);
    }
  }, true);

  /* ---------- header shadow ---------- */
  var hdr = document.querySelector('.hdr');
  function onScroll() { if (hdr) hdr.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- reveal ---------- */
  var rvs = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce.matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    rvs.forEach(function (el) { io.observe(el); });
  } else {
    rvs.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- the chooser (home) ---------- */
  var PATHS = ['her', 'him', 'love', 'look'];
  var pathSec = document.getElementById('your-path');
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function setPath(p, opts) {
    opts = opts || {};
    if (PATHS.indexOf(p) < 0) p = 'all';
    root.setAttribute('data-path', p);
    // panels
    document.querySelectorAll('.panel[data-panel]').forEach(function (el) {
      var on = el.getAttribute('data-panel') === p;
      el.hidden = !on;
      el.classList.remove('is-in');
      if (on && opts.animate) { void el.offsetWidth; el.classList.add('is-in'); }
    });
    // selected state on every chooser control
    document.querySelectorAll('a[data-choose]').forEach(function (a) {
      if (a.getAttribute('data-choose') === p) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    // keep the selected tab visible in the phone's scrolling "Showing" row
    var segA = document.querySelector('.seg a[aria-current="true"]');
    if (segA) {
      var row = segA.parentNode, l = segA.offsetLeft, r = l + segA.offsetWidth;
      if (l < row.scrollLeft + 16) row.scrollLeft = Math.max(0, l - 24);
      else if (r > row.scrollLeft + row.clientWidth - 16) row.scrollLeft = r - row.clientWidth + 24;
    }
    // tailored copy
    document.querySelectorAll('[data-vary]').forEach(function (el) {
      var v = el.getAttribute('data-v-' + p);
      if (v == null) v = el.getAttribute('data-v-all');
      if (v != null && el.textContent !== v) el.textContent = v;
    });
    document.querySelectorAll('a[data-href-all]').forEach(function (a) {
      var h = a.getAttribute('data-href-' + p) || a.getAttribute('data-href-all');
      a.setAttribute('href', h);
    });
    // suggested support card
    document.querySelectorAll('.card[data-fit]').forEach(function (c) {
      c.classList.toggle('is-fit', c.getAttribute('data-fit').split(' ').indexOf(p) >= 0);
    });
    var live = document.getElementById('path-live');
    if (live && opts.announce) {
      var lab = document.querySelector('.choice[data-choose="' + p + '"] .t b');
      live.textContent = lab ? 'Showing support for: ' + lab.textContent + '.' : 'Showing everyone.';
    }
  }
  if (pathSec) {
    // JS mode: one panel at a time, start with the neutral "everyone" panel
    setPath('all');
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-choose]');
      if (!a) return;
      e.preventDefault();
      var p = a.getAttribute('data-choose');
      setPath(p, { animate: !reduce.matches, announce: true });
      var inHero = !!a.closest('.chooser');
      if (inHero) {
        var tgt = pathSec.querySelector('.seg') || pathSec;
        var y = tgt.getBoundingClientRect().top + window.scrollY - (hdr ? hdr.offsetHeight : 0) - 20;
        window.scrollTo({ top: y, behavior: reduce.matches ? 'auto' : 'smooth' });
        var h = pathSec.querySelector('.panel:not([hidden]) h2');
        if (h && e.detail === 0) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
      }
    });
  }

  /* ---------- phone sticky bar ---------- */
  var bar = document.querySelector('.bar');
  if (bar && 'IntersectionObserver' in window) {
    var hiders = document.querySelectorAll('[data-hide-bar]');
    var state = new Map();
    var bio = new IntersectionObserver(function (es) {
      es.forEach(function (en) { state.set(en.target, en.isIntersecting); });
      var any = false; state.forEach(function (v) { if (v) any = true; });
      bar.classList.toggle('is-off', any);
    }, { threshold: 0 });
    hiders.forEach(function (h) { bio.observe(h); });
  }

  /* ---------- reach-out form ---------- */
  var form = document.getElementById('reach');
  if (!form) return;
  form.noValidate = true;
  var CH = {
    call:  { label: 'Your phone number', type: 'tel', im: 'tel', ac: 'tel', ph: '(208) 555-0123', hint: 'Please include the area code.' },
    text:  { label: 'Your mobile number', type: 'tel', im: 'tel', ac: 'tel', ph: '(208) 555-0123', hint: 'A mobile number that can receive texts.' },
    email: { label: 'Your email address', type: 'email', im: 'email', ac: 'email', ph: 'name@example.com', hint: 'An address you check privately.' }
  };
  var dest = form.querySelector('#dest');
  var destLab = form.querySelector('label[for="dest"]');
  var destHint = form.querySelector('#dest-hint');
  var discreet = form.querySelector('#discreet-row');
  var done = document.getElementById('done');
  var card = document.getElementById('fcard');
  function chan() { var r = form.querySelector('input[name="via"]:checked'); return r ? r.value : 'call'; }
  function applyChan() {
    var c = CH[chan()];
    destLab.textContent = c.label;
    dest.type = c.type; dest.inputMode = c.im; dest.autocomplete = c.ac; dest.placeholder = c.ph;
    destHint.textContent = c.hint;
    discreet.hidden = chan() === 'email';
    setErr(dest, '');
  }
  form.addEventListener('change', function (e) { if (e.target.name === 'via') applyChan(); });
  function setErr(el, msg) {
    var id = el.getAttribute('data-err');
    var box = document.getElementById(id);
    if (box) box.textContent = msg;
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
  }
  ['input', 'change'].forEach(function (ev) {
    form.addEventListener(ev, function (e) { if (e.target.getAttribute && e.target.getAttribute('aria-invalid')) setErr(e.target, ''); });
  });
  function clearAll() {
    form.reset();
    form.querySelectorAll('[aria-invalid]').forEach(function (el) { setErr(el, ''); });
    applyChan();
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var first = null;
    var name = form.querySelector('#fname');
    var ok = true;
    if (!name.value.trim()) { setErr(name, 'Please add a first name, or any name you\u2019d like us to use.'); ok = false; first = first || name; }
    else setErr(name, '');
    var v = dest.value.trim();
    var c = chan();
    if (!v) { setErr(dest, c === 'email' ? 'Please add an email address.' : 'Please add a phone number.'); ok = false; first = first || dest; }
    else if (c === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { setErr(dest, 'That email address doesn\u2019t look complete.'); ok = false; first = first || dest; }
    else if (c !== 'email' && v.replace(/\D/g, '').length < 10) { setErr(dest, 'Please include the area code (10 digits).'); ok = false; first = first || dest; }
    else setErr(dest, '');
    var perm = form.querySelector('#perm');
    if (!perm.checked) { setErr(perm, 'We can only contact you with your permission.'); ok = false; first = first || perm; }
    else setErr(perm, '');
    if (!ok) { first.focus(); return; }
    // Preview: nothing is sent or stored. Launch: post to the ministry's private form endpoint here.
    clearAll();
    card.hidden = true;
    done.hidden = false;
    var h = done.querySelector('h2');
    h.setAttribute('tabindex', '-1');
    h.focus({ preventScroll: true });
    var y = done.getBoundingClientRect().top + window.scrollY - (hdr ? hdr.offsetHeight : 0) - 16;
    window.scrollTo({ top: Math.max(0, y), behavior: reduce.matches ? 'auto' : 'smooth' });
  });
  document.getElementById('again').addEventListener('click', function () {
    clearAll(); done.hidden = true; card.hidden = false; form.querySelector('#fname').focus();
  });
  window.addEventListener('pagehide', clearAll);
  window.addEventListener('pageshow', function (e) { if (e.persisted) clearAll(); });

  // tailor intro by a neutral fragment token from the home page chooser
  var TOK = { 'for-you': 'her', 'for-men': 'him', 'for-someone': 'love', 'just-looking': 'look' };
  var p = TOK[(location.hash || '').slice(1)] || 'all';
  document.querySelectorAll('[data-vary]').forEach(function (el) {
    var v = el.getAttribute('data-v-' + p);
    if (v != null) el.textContent = v;
  });
  applyChan();
})();
