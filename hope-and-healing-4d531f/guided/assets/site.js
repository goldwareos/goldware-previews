/* Hope and Healing, a program of the 7B Care Clinic · design C "Guided".
   Runs locally only: no storage (no cookies, localStorage, sessionStorage), no network requests. */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.remove('no-js');
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var hdr = document.querySelector('.hdr');

  /* ---------- Leave now ---------- */
  var EXIT = 'https://www.weather.gov/';
  function wipe() {
    Array.prototype.forEach.call(document.forms, function (f) { try { f.reset(); } catch (e) {} });
    document.querySelectorAll('textarea').forEach(function (t) { t.value = ''; });
  }
  function leave() {
    wipe();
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
  function inField(el) { return el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)); }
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

  /* ---------- Quiet mode (carried page to page in the URL, never stored) ---------- */
  var realTitle = document.title;
  var quiet = /(?:^|[?&])quiet=1(?:&|$)/.test(location.search.slice(1));
  function internal(a) {
    var h = a.getAttribute('href') || '';
    return h && !/^(?:[a-z]+:|#|\/\/)/i.test(h);
  }
  function retag(a) {
    var h = a.getAttribute('href'), hash = '', i = h.indexOf('#');
    if (i >= 0) { hash = h.slice(i); h = h.slice(0, i); }
    h = h.replace(/[?&]quiet=1/, '');
    if (quiet) h += (h.indexOf('?') >= 0 ? '&' : '?') + 'quiet=1';
    a.setAttribute('href', h + hash);
  }
  function motionOK() { return !reduce.matches && !quiet; }
  function applyQuiet() {
    root.classList.toggle('quiet', quiet);
    root.classList.toggle('motion', motionOK());
    document.title = quiet ? 'Notes' : realTitle;
    document.querySelectorAll('.qbtn').forEach(function (b) {
      b.setAttribute('aria-pressed', quiet ? 'true' : 'false');
      var t = b.querySelector('.q-t');
      if (t) t.textContent = quiet ? 'Quiet mode on' : (b.classList.contains('qbtn-try') ? 'Try Quiet mode' : 'Quiet mode');
    });
    document.querySelectorAll('a[href]').forEach(function (a) { if (internal(a) && !a.hasAttribute('data-href-all')) retag(a); });
    document.querySelectorAll('a[data-href-all]').forEach(function (a) { retag(a); });
    try {
      var u = location.pathname + (quiet ? '?quiet=1' : '') + location.hash;
      history.replaceState(history.state, '', u);
    } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.qbtn');
    if (!b) return;
    quiet = !quiet;
    applyQuiet();
  });
  function away(on) { document.body.classList.toggle('away', on && quiet); }
  window.addEventListener('blur', function () { away(true); });
  window.addEventListener('focus', function () { away(false); });
  document.addEventListener('visibilitychange', function () { away(document.hidden); });
  applyQuiet();
  if (reduce.addEventListener) reduce.addEventListener('change', function () { root.classList.toggle('motion', motionOK()); });

  /* ---------- motion: logo draw-on (home, once per load) ---------- */
  if (motionOK() && document.body.classList.contains('pg-home')) root.classList.add('mk-draw');

  /* ---------- motion: headings arrive word by word (below the fold only) ---------- */
  function splitWords(el) {
    var i = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var frag = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(w)); return; }
            var o = document.createElement('span'); o.className = 'w';
            var n = document.createElement('span'); n.textContent = w; n.style.setProperty('--i', i++);
            o.appendChild(n); frag.appendChild(o);
          });
          node.replaceChild(frag, c);
        } else if (c.nodeType === 1 && !c.classList.contains('sr')) walk(c);
      });
    })(el);
    el.classList.add('is-split');
  }
  var splits = document.querySelectorAll('[data-split]');
  if (splits.length && motionOK() && 'IntersectionObserver' in window) {
    var wio = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('w-in'); wio.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.2 });
    splits.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight) return;           // already on screen: leave it alone (no flash)
      splitWords(el); wio.observe(el);
    });
  }

  /* ---------- motion: photos settle in, sprigs draw, stems grow (once each) ---------- */
  var FRAMES = '.panel-art,.c-one .ph,.c-grp .ph,.c-men .ph,.faith-art,.close-art,.gh-art,.ob-art,.qh-art,.pvh-art,.ed-art,.ro-band-art,.split-art';
  var onceSel = '.sprig,.path,.st,.jr,.shelf,.ls-card,.as,' + FRAMES;
  if ('IntersectionObserver' in window) {
    var oio = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('seen'); oio.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.12 });
    document.querySelectorAll(FRAMES).forEach(function (f) { f.classList.add('pi'); });
    document.querySelectorAll(onceSel).forEach(function (el) { oio.observe(el); });
  } else {
    document.querySelectorAll(onceSel).forEach(function (el) { el.classList.add('seen'); });
  }

  /* ---------- motion: slow parallax on the big spreads ---------- */
  var para = document.querySelectorAll('.spread-art img,.room-art img');
  if (para.length) {
    var ticking = false;
    var drift = function () {
      ticking = false;
      if (!root.classList.contains('motion')) { para.forEach(function (im) { im.style.transform = ''; }); return; }
      para.forEach(function (im) {
        var r = im.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        im.style.transform = 'translate3d(0,' + Math.round(-r.top * 0.18) + 'px,0) scale(1.08)';
      });
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(drift); } }, { passive: true });
    drift();
  }

  /* ---------- menus (details-based, so they work without JS too) ---------- */
  var dds = document.querySelectorAll('.nav5 details, .mnav');
  function closeAll(except) { dds.forEach(function (d) { if (d !== except) d.open = false; }); }
  dds.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) closeAll(d);
      if (d.classList.contains('mnav')) root.classList.toggle('menu-open', d.open);
    });
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.nav5 details, .mnav')) closeAll(null);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = document.querySelector('.nav5 details[open], .mnav[open]');
    if (open) { open.open = false; var s = open.querySelector('summary'); if (s) s.focus(); }
  });

  /* ---------- header shadow ---------- */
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

  /* ---------- reading index (healing resources): highlight the topic in view ---------- */
  var ix = document.querySelectorAll('.ix a');
  if (ix.length && 'IntersectionObserver' in window) {
    var map = {};
    ix.forEach(function (a) { map[a.getAttribute('href').split('#')[1]] = a; });
    var sio = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        ix.forEach(function (a) { a.removeAttribute('aria-current'); });
        var a = map[en.target.id]; if (a) a.setAttribute('aria-current', 'true');
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    document.querySelectorAll('.rd-row').forEach(function (r) { sio.observe(r); });
  }

  /* ---------- FAQ: open the question named in the URL ---------- */
  function openHash() {
    var id = (location.hash || '').slice(1);
    if (!id) return;
    var d = document.getElementById(id);
    if (d && d.tagName === 'DETAILS') d.open = true;
  }
  window.addEventListener('hashchange', openHash);
  openHash();

  /* ---------- the chooser (home) ---------- */
  var PATHS = ['recent', 'years', 'dad', 'love'];
  var pathSec = document.getElementById('your-path');
  function setPath(p, opts) {
    opts = opts || {};
    if (PATHS.indexOf(p) < 0) p = 'all';
    root.setAttribute('data-path', p);
    document.querySelectorAll('.panel[data-panel]').forEach(function (el) {
      var on = el.getAttribute('data-panel') === p;
      el.hidden = !on;
      el.classList.remove('is-in');
      if (on && opts.animate) { void el.offsetWidth; el.classList.add('is-in'); }
    });
    document.querySelectorAll('a[data-choose]').forEach(function (a) {
      if (a.getAttribute('data-choose') === p) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
    var segA = document.querySelector('.seg a[aria-current="true"]');
    if (segA) {
      var row = segA.parentNode, l = segA.offsetLeft, r = l + segA.offsetWidth;
      if (l < row.scrollLeft + 16) row.scrollLeft = Math.max(0, l - 24);
      else if (r > row.scrollLeft + row.clientWidth - 16) row.scrollLeft = r - row.clientWidth + 24;
    }
    document.querySelectorAll('[data-vary]').forEach(function (el) {
      var v = el.getAttribute('data-v-' + p);
      if (v == null) v = el.getAttribute('data-v-all');
      if (v != null && el.textContent !== v) el.textContent = v;
    });
    document.querySelectorAll('a[data-href-all]').forEach(function (a) {
      a.setAttribute('href', a.getAttribute('data-href-' + p) || a.getAttribute('data-href-all'));
      retag(a);
    });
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
    setPath('all');
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[data-choose]');
      if (!a) return;
      e.preventDefault();
      var p = a.getAttribute('data-choose');
      setPath(p, { animate: !reduce.matches, announce: true });
      if (a.closest('.chooser')) {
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
    var state = new Map();
    var bio = new IntersectionObserver(function (es) {
      es.forEach(function (en) { state.set(en.target, en.isIntersecting); });
      var any = false; state.forEach(function (v) { if (v) any = true; });
      bar.classList.toggle('is-off', any);
    }, { threshold: 0 });
    document.querySelectorAll('[data-hide-bar]').forEach(function (h) { bio.observe(h); });
  }

  /* ---------- Set it down ---------- */
  var sid = document.getElementById('sid');
  if (sid) setDown();
  function setDown() {
    var ta = document.getElementById('sid-t');
    var ghost = document.getElementById('sid-ghost');
    var after = document.getElementById('sid-after');
    var br = document.getElementById('br');
    var timers = [];
    function clearText() { ta.value = ''; sid.reset(); }
    window.addEventListener('pagehide', clearText);
    window.addEventListener('pageshow', function (e) { if (e.persisted) clearText(); });
    clearText();
    sid.addEventListener('submit', function (e) { e.preventDefault(); });
    sid.addEventListener('reset', function (e) {
      if (!sid._letting) return;          // a plain reset (pagehide etc.)
    });
    document.getElementById('letgo').addEventListener('click', function (e) {
      e.preventDefault();
      var text = ta.value;
      if (!text.trim()) { ta.focus(); return; }
      // build drifting words from the text, then erase the real value immediately
      ghost.textContent = '';
      var words = text.split(/(\s+)/);
      var n = 0;
      words.forEach(function (w) {
        if (/^\s+$/.test(w)) { ghost.appendChild(document.createTextNode(w)); return; }
        var s = document.createElement('span');
        s.textContent = w;
        s.style.setProperty('--d', (Math.min(n, 60) * 28) + 'ms');
        s.style.setProperty('--x', ((n * 37) % 23 - 11) + 'px');
        ghost.appendChild(s); n++;
      });
      ghost.scrollTop = ta.scrollTop;
      if (root.classList.contains('motion')) {
        var spans = ghost.querySelectorAll('span'), box = ghost.getBoundingClientRect();
        for (var k = 0; k < spans.length && k < 36; k += (spans.length > 18 ? 2 : 1)) {
          var r = spans[k].getBoundingClientRect(), lf = document.createElement('i');
          lf.className = 'petal p' + (k % 3);
          lf.style.left = (r.left - box.left + r.width / 2) + 'px';
          lf.style.top = (r.top - box.top) + 'px';
          lf.style.setProperty('--d', (Math.min(k, 60) * 28 + 200) + 'ms');
          lf.style.setProperty('--x', ((k * 53) % 90 - 45) + 'px');
          lf.style.setProperty('--r', ((k * 71) % 240 - 120) + 'deg');
          ghost.appendChild(lf);
        }
      }
      clearText();
      sid.classList.add('letting');
      var dur = reduce.matches ? 500 : Math.min(n, 60) * 28 + 2200;
      requestAnimationFrame(function () { ghost.classList.add('go'); });
      timers.push(setTimeout(function () {
        ghost.classList.remove('go'); ghost.textContent = '';
        sid.classList.remove('letting');
        sid.hidden = true; after.hidden = false;
        var h = after.querySelector('h2'); h.focus({ preventScroll: true });
      }, dur));
    });
    document.getElementById('sid-again').addEventListener('click', function () {
      after.hidden = true; sid.hidden = false; clearText(); ta.focus();
    });
    // Breathe first: in 4, hold 4, out 6
    var orb = document.getElementById('br-c'), word = document.getElementById('br-w'), num = document.getElementById('br-n');
    var PH = [['Breathe in', 4, 'in'], ['Hold', 4, 'hold'], ['Breathe out', 6, 'out']];
    var running = false, cycles = 0;
    function stopBreath() {
      running = false; timers.forEach(clearTimeout); timers = [];
      br.hidden = true; sid.hidden = false; br.className = 'br';
      ta.focus();
    }
    function phase(i) {
      if (!running) return;
      if (i === 0 && cycles >= 4) { word.textContent = 'Ready when you are.'; num.textContent = ''; br.className = 'br is-done'; return; }
      var p = PH[i], left = p[1];
      word.textContent = p[0]; num.textContent = left;
      br.className = 'br is-' + p[2];
      orb.style.transitionDuration = reduce.matches ? '0s' : p[1] + 's';
      function tick() {
        if (!running) return;
        left -= 1;
        if (left > 0) { num.textContent = left; timers.push(setTimeout(tick, 1000)); }
        else { if (i === 2) cycles++; phase((i + 1) % 3); }
      }
      timers.push(setTimeout(tick, 1000));
    }
    document.getElementById('breathe').addEventListener('click', function () {
      sid.hidden = true; br.hidden = false; running = true; cycles = 0;
      document.getElementById('br-done').focus({ preventScroll: true });
      br.className = 'br is-start';
      timers.push(setTimeout(function () { phase(0); }, 60));
    });
    document.getElementById('br-done').addEventListener('click', stopBreath);
  }

  /* ---------- schedule form + lock-screen preview ---------- */
  var form = document.getElementById('reach');
  if (!form) return;
  form.noValidate = true;
  var CH = {
    text:  { label: 'Phone number', type: 'tel', im: 'tel', ac: 'tel', ph: '(208) 555-0123', hint: 'A mobile number that can receive texts.' },
    call:  { label: 'Phone number', type: 'tel', im: 'tel', ac: 'tel', ph: '(208) 555-0123', hint: 'Please include the area code.' },
    email: { label: 'Email address', type: 'email', im: 'email', ac: 'email', ph: 'name@example.com', hint: 'An address you check privately.' }
  };
  var dest = form.querySelector('#dest');
  var destLab = form.querySelector('label[for="dest"]');
  var destHint = form.querySelector('#dest-hint');
  var novmRow = form.querySelector('#novm-row');
  var plain = form.querySelector('#plain');
  var novm = form.querySelector('#novm');
  var fname = form.querySelector('#fname');
  var done = document.getElementById('done');
  var card = document.getElementById('fcard');
  function chan() { var r = form.querySelector('input[name="via"]:checked'); return r ? r.value : 'text'; }
  function applyChan() {
    var c = CH[chan()];
    destLab.textContent = c.label;
    dest.type = c.type; dest.inputMode = c.im; dest.autocomplete = c.ac; dest.placeholder = c.ph;
    destHint.textContent = c.hint;
    novmRow.hidden = chan() !== 'call';
    setErr(dest, '');
  }
  // lock screen
  var lsName = document.querySelectorAll('input[name="lsname"]');
  var ICONS = {
    text: document.querySelector('.nt-ic').innerHTML,
    call: document.querySelector('.nt2 .nt-ic').innerHTML
  };
  var MAIL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4.5 7 7.5 6 7.5-6"/></svg>';
  function shown() { var r = document.querySelector('input[name="lsname"]:checked'); return !r || r.value === 'shown'; }
  function setShown(v) { lsName.forEach(function (r) { r.checked = (r.value === (v ? 'shown' : 'hidden')); }); }
  function paint() {
    var c = chan(), s = shown(), nm = fname.value.trim().split(/\s+/)[0] || 'there';
    nm = nm.slice(0, 18);
    var app = document.getElementById('nt-app'), t = document.getElementById('nt-t'), x = document.getElementById('nt-x');
    var ic = document.getElementById('nt-ic'), n2 = document.getElementById('nt2'), cap = document.getElementById('ls-cap');
    var phone = document.querySelector('.phone');
    phone.classList.toggle('is-plain', !s);
    var key = c + s + novm.checked;
    if (phone._k !== undefined && phone._k !== key && root.classList.contains('motion')) {
      var n1 = document.getElementById('nt1');
      n1.classList.remove('pop'); void n1.offsetWidth; n1.classList.add('pop');
      phone.classList.remove('wake'); void phone.offsetWidth; phone.classList.add('wake');
    }
    phone._k = key;
    if (c === 'text') {
      ic.innerHTML = ICONS.text; app.textContent = 'Messages';
      t.textContent = '(208) \u00b7\u00b7\u00b7 \u00b7\u00b7\u00b7\u00b7';
      x.textContent = (s ? 'Hope and Healing: ' : '') + 'Hi ' + nm + ', [first words of our message]';
      n2.hidden = true;
      cap.textContent = 'Your lock screen would show a text, with the first words of our message' + (s ? ', including our name.' : ', with no ministry name.');
    } else if (c === 'call') {
      ic.innerHTML = ICONS.call; app.textContent = 'Phone';
      t.textContent = 'Missed call';
      x.textContent = s ? 'Hope and Healing \u00b7 (208) \u00b7\u00b7\u00b7 \u00b7\u00b7\u00b7\u00b7' : '(208) \u00b7\u00b7\u00b7 \u00b7\u00b7\u00b7\u00b7';
      n2.hidden = novm.checked;
      cap.textContent = 'Your lock screen would show a missed call' + (novm.checked ? ', and no voicemail.' : ', and a voicemail.');
    } else {
      ic.innerHTML = MAIL; app.textContent = 'Mail';
      t.textContent = s ? 'Hope and Healing' : '[plain sender name]';
      x.textContent = s ? 'Your request \u00b7 Hi ' + nm + ', [first words]' : 'Hi ' + nm + ', [first words of our message]';
      n2.hidden = true;
      cap.textContent = 'Your lock screen would show an email preview' + (s ? ', including our name.' : ', with no ministry name.');
    }
  }
  function clock() {
    var d = new Date();
    var days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    var months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    document.getElementById('ph-date').textContent = days[d.getDay()] + ', ' + months[d.getMonth()] + ' ' + d.getDate();
    var h = d.getHours() % 12 || 12, m = d.getMinutes();
    document.getElementById('ph-time').textContent = h + ':' + (m < 10 ? '0' : '') + m;
  }
  clock(); setInterval(clock, 30000);
  lsName.forEach(function (r) { r.addEventListener('change', paint); });
  form.addEventListener('change', function (e) {
    if (e.target.name === 'via') applyChan();
    if (e.target === plain) setShown(!plain.checked);
    paint();
  });
  form.addEventListener('input', function (e) { if (e.target === fname) paint(); });
  function setErr(el, msg) {
    var box = document.getElementById(el.getAttribute('data-err'));
    if (box) box.textContent = msg;
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
  }
  ['input', 'change'].forEach(function (ev) {
    form.addEventListener(ev, function (e) { if (e.target.getAttribute && e.target.getAttribute('aria-invalid')) setErr(e.target, ''); });
  });
  function clearAll() {
    form.reset();
    form.querySelectorAll('[aria-invalid]').forEach(function (el) { setErr(el, ''); });
    setShown(true);
    applyChan(); paint();
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var first = null, ok = true;
    if (!fname.value.trim()) { setErr(fname, 'Please add a first name, or any name you\u2019d like us to use.'); ok = false; first = first || fname; }
    else setErr(fname, '');
    var v = dest.value.trim(), c = chan();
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
    card.hidden = true; done.hidden = false;
    var h = done.querySelector('h2'); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true });
    var y = done.getBoundingClientRect().top + window.scrollY - (hdr ? hdr.offsetHeight : 0) - 16;
    window.scrollTo({ top: Math.max(0, y), behavior: reduce.matches ? 'auto' : 'smooth' });
  });
  document.getElementById('again').addEventListener('click', function () {
    clearAll(); done.hidden = true; card.hidden = false; fname.focus();
  });
  window.addEventListener('pagehide', clearAll);
  window.addEventListener('pageshow', function (e) { if (e.persisted) clearAll(); });
  var TOK = ['recent', 'years', 'dad', 'love'];
  var p = (location.hash || '').slice(1);
  if (TOK.indexOf(p) >= 0) {
    document.querySelectorAll('[data-vary]').forEach(function (el) {
      var v = el.getAttribute('data-v-' + p); if (v != null) el.textContent = v;
    });
  }
  applyChan(); paint();
})();
