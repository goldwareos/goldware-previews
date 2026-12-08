/* One-G: The Light Across the Water. No network, no storage of anything typed. */
(function () {
  var d = document, root = d.documentElement, body = d.body;
  root.classList.remove('no-js'); root.classList.add('js');
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EXIT = 'https://www.weather.gov/';

  /* ---------- Leave now: instant blank, wipe, replace history entry ---------- */
  var veil = d.getElementById('veil');
  function wipe() { d.querySelectorAll('form').forEach(function (f) { try { f.reset(); } catch (_) {} }); }
  function leave(e) {
    if (e) e.preventDefault();
    if (veil) veil.classList.add('on');
    d.title = 'Weather'; wipe();
    try { sessionStorage.clear(); } catch (_) {}
    location.replace(EXIT);
  }
  window.gbLeave = leave;
  d.querySelectorAll('[data-leave]').forEach(function (a) { a.addEventListener('click', leave); });
  var presses = [];
  function dots(n) { d.querySelectorAll('.leave .dots i').forEach(function (i, k) { i.classList.toggle('on', (k % 3) < n); }); }
  d.addEventListener('keyup', function (e) {
    if (e.key !== 'Shift') return;
    var t = Date.now(); presses = presses.filter(function (x) { return t - x < 5000; }); presses.push(t); dots(presses.length);
    if (presses.length >= 3) leave();
    else setTimeout(function () { var n = Date.now(); presses = presses.filter(function (x) { return n - x < 5000; }); dots(presses.length); }, 5100);
  });
  addEventListener('pagehide', wipe);

  /* ---------- Quiet mode ---------- */
  var realTitle = d.title, icon = d.querySelector('link[rel=icon]'), realIcon = icon ? icon.href : '';
  var CLOUD = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Cpath d='M9 24h15a5 5 0 0 0 0-10 7 7 0 0 0-13.4-1.5A5.5 5.5 0 0 0 9 24z' fill='%2390A4B8'/%3E%3C/svg%3E";
  function setQuiet(on) {
    body.classList.toggle('is-quiet', on);
    d.querySelectorAll('[data-quiet]').forEach(function (b) { b.setAttribute('aria-pressed', String(on)); });
    d.title = on ? 'Weather forecast' : realTitle; if (icon) icon.href = on ? CLOUD : realIcon;
    try { on ? sessionStorage.setItem('gbq', '1') : sessionStorage.removeItem('gbq'); } catch (_) {}
  }
  d.querySelectorAll('[data-quiet]').forEach(function (b) { b.addEventListener('click', function () { setQuiet(!body.classList.contains('is-quiet')); }); });
  try { if (sessionStorage.getItem('gbq')) setQuiet(true); } catch (_) {}
  addEventListener('blur', function () { if (body.classList.contains('is-quiet')) body.classList.add('away'); });
  addEventListener('focus', function () { body.classList.remove('away'); });

  /* ---------- Header turns solid after the first screen ---------- */
  var top = d.querySelector('[data-top]');
  function hdr() { if (top) top.classList.toggle('solid', scrollY > (body.classList.contains('inside') ? 30 : innerHeight * 0.55)); }
  addEventListener('scroll', hdr, { passive: true }); hdr();

  /* ---------- Honest hours (Pacific time) ---------- */
  var q = new URLSearchParams(location.search), nightQ = q.get('night');
  var pt = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Los_Angeles' })), h = pt.getHours(), wd = pt.getDay();
  var after = nightQ === '1' || (nightQ !== '0' && (h < 8 || h >= 17 || wd === 0 || wd === 6));
  if (after) body.classList.add('night');
  d.querySelectorAll('[data-hours]').forEach(function (p) {
    if (!after && p.hasAttribute('data-night-only')) { p.innerHTML = ''; return; }
    p.innerHTML = after
      ? '<b>It&rsquo;s after hours in Sandpoint.</b> No one is reading in real time right now. Leave a message and a real person will reply on the next business day. In danger? Call or text 988.'
      : '<b>Our office is open.</b> A real person reads every message during business hours and replies within one business day.';
  });

  /* ---------- Reveal on scroll ---------- */
  var rv = [].slice.call(d.querySelectorAll('.rv'));
  if ('IntersectionObserver' in window && !RM) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  /* ---------- Doorway: the light opens into the reach-out page ---------- */
  function doorway(e) {
    var el = e.currentTarget, href = el.getAttribute('data-href') || el.getAttribute('href');
    if (!href || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button > 0) return;
    e.preventDefault();
    if (RM) { location.href = href; return; }
    var r = el.getBoundingClientRect(), dv = d.createElement('div');
    dv.className = 'door';
    dv.style.setProperty('--x', (r.left + r.width / 2) + 'px'); dv.style.setProperty('--y', (r.top + r.height / 2) + 'px');
    body.appendChild(dv);
    requestAnimationFrame(function () { requestAnimationFrame(function () { dv.classList.add('open'); }); });
    setTimeout(function () { location.href = href; }, 720);
  }
  d.querySelectorAll('[data-door]').forEach(function (el) { el.addEventListener('click', doorway); });
  addEventListener('pageshow', function (e) { if (e.persisted) d.querySelectorAll('.door').forEach(function (x) { x.remove(); }); });

  /* ---------- The scene: a light across the water ---------- */
  function rnd(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function rgba(c, a) { return 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a.toFixed(3) + ')'; }
  var LEMON = [246, 238, 195], ORANGE = [218, 98, 32], LAV = [225, 220, 235];

  function Scene(sec) {
    var near = sec.getAttribute('data-scene') === 'near';
    var cv = sec.querySelector('canvas'), cx = cv.getContext('2d'), gl = d.createElement('canvas'), gx = gl.getContext('2d'), canF = 'filter' in cx, lamp = sec.querySelector('.lamp');
    var shield = null, home = 0, W = 0, H = 0, dpr = 1, phone = false, hz = 0, lx = 0, ly = 0, vx = 0, tvx = 0, ridge = [], ripples = [], dashes = [];
    var start = performance.now(), visible = false, hot = false, moved = false, raf = 0, lastDraw = 0;
    var R = rnd(near ? 777 : 4242);
    function layout() {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight; phone = innerWidth <= 820;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); gl.width = cv.width; gl.height = cv.height;
      hz = H * (near ? (phone ? 0.36 : 0.34) : (phone ? 0.50 : 0.57));
      lx = W * (near ? (phone ? 0.62 : 0.72) : (phone ? 0.78 : 0.70));
      ly = hz - (near ? 3 : 2);
      home = W * (phone ? (near ? 0.5 : 0.56) : 0.74); if (!moved) { tvx = home; vx = tvx; }
      // two ridges: far range (paler, smoother) and the near shore (darker, rougher)
      var r2 = rnd(near ? 91 : 17); ridge = [[], []];
      var amps = [H * (near ? 0.15 : 0.17), H * (near ? 0.075 : 0.085)];
      for (var L = 0; L < 2; L++) {
        var ph = [r2() * 6, r2() * 6, r2() * 6, r2() * 6], f = L ? 1.6 : 1;
        for (var x = 0; x <= W + 6; x += 6) {
          var u = x / Math.max(W, 700) * (phone ? 1.6 : 1);
          var y = Math.sin(u * 2.3 * f + ph[0]) * 0.42 + Math.sin(u * 5.9 * f + ph[1]) * 0.26 + Math.abs(Math.sin(u * 13.7 * f + ph[2])) * 0.16 + Math.sin(u * 31 + ph[3]) * 0.04;
          y = Math.max(0, (y + 0.7) / 1.6); ridge[L].push([x, hz - amps[L] * (0.18 + 0.82 * y)]);
        }
      }
      // ripples
      var r3 = rnd(5); ripples = [];
      for (var i = 0; i < 46; i++) { var s = Math.pow(r3(), 1.4); ripples.push({ s: s, x: r3(), w: 0.08 + r3() * 0.3, p: r3() * 6.28 }); }
      // glints on the path
      var r4 = rnd(near ? 303 : 808); dashes = [];
      var rows = near ? 82 : 72;
      for (var k = 0; k < rows; k++) {
        var s = Math.pow((k + 1) / rows, 1.7), n = 1 + Math.floor(r4() * (1 + s * 3));
        for (var j = 0; j < n; j++) dashes.push({ s: s, u: r4() * 2 - 1, p: r4() * 6.28, sp: 0.5 + r4() * 1.3, l: 0.6 + r4() * 0.8 });
      }
      shield = null;
      var tc = sec.querySelector('.hero-low, .close-copy');
      if (tc && !phone) { var cr = cv.getBoundingClientRect(), tr = tc.getBoundingClientRect(); shield = { x0: tr.left - cr.left - 20, x1: tr.right - cr.left + 30, y0: tr.top - cr.top - 30, y1: tr.bottom - cr.top + 10 }; }
      if (lamp) { lamp.style.left = lx + 'px'; lamp.style.top = (ly + cv.offsetTop) + 'px'; }
      draw(performance.now());
    }
    function draw(now) {
      var t = RM ? 40 : (now - start) / 1000;
      var fade = RM ? 1 : Math.min(1, Math.max(0, (t - 0.25) / 1.6));
      var reveal = RM ? 1 : Math.min(1, Math.max(0, (t - 1.2) / 1.5));
      reveal = 1 - Math.pow(1 - reveal, 3);
      if (!RM && !moved && t > 1.4 && t < 5.2) { tvx = home + Math.sin((t - 1.4) / 3.8 * Math.PI * 2) * W * (phone ? 0.28 : 0.2); }
      vx += (tvx - vx) * (RM ? 1 : 0.07);
      var c = cx; c.setTransform(dpr, 0, 0, dpr, 0, 0);
      // sky
      var g = c.createLinearGradient(0, 0, 0, hz);
      if (near) { g.addColorStop(0, '#49326B'); g.addColorStop(1, '#6A4370'); }
      else { g.addColorStop(0, '#0B0713'); g.addColorStop(0.65, '#1C1330'); g.addColorStop(1, '#32223F'); }
      c.fillStyle = g; c.fillRect(0, 0, W, hz + 1);
      // haze around the light in the sky
      var glowR = (near ? (phone ? 340 : 700) : (phone ? 150 : 260)) * (hot ? 1.15 : 1);
      var hg = c.createRadialGradient(lx, ly, 0, lx, ly, glowR);
      hg.addColorStop(0, rgba(ORANGE, (near ? 0.42 : 0.30) * fade)); hg.addColorStop(1, rgba(ORANGE, 0));
      c.fillStyle = hg; c.fillRect(0, 0, W, hz);
      // ridges
      var cols = near ? ['#5A3C6E', '#2E1F42'] : ['#2A1D3B', '#130C1C'];
      for (var L2 = 0; L2 < 2; L2++) {
        c.beginPath(); c.moveTo(0, hz);
        for (var i = 0; i < ridge[L2].length; i++) c.lineTo(ridge[L2][i][0], ridge[L2][i][1]);
        c.lineTo(W, hz); c.closePath(); c.fillStyle = cols[L2]; c.fill();
        if (L2 === 0) { // light catches the far range a little
          var rg = c.createRadialGradient(lx, ly, 0, lx, ly, glowR * 1.1);
          rg.addColorStop(0, rgba(ORANGE, 0.22 * fade)); rg.addColorStop(1, rgba(ORANGE, 0));
          c.fillStyle = rg; c.fill();
        }
      }
      // tree fringe along the shore
      c.fillStyle = near ? '#2A1C3D' : '#0F0917';
      var rt = rnd(near ? 61 : 29);
      for (var x = 0; x < W; x += 3 + rt() * 6) {
        var grove = 0.5 + 0.5 * Math.sin(x * 0.011 + (near ? 2 : 0.7)) * Math.sin(x * 0.0047 + 1.3);
        if (grove < 0.18 && rt() < 0.7) continue;
        var th = (near ? 9 : 5) + (near ? 24 : 13) * grove * (0.45 + 0.55 * Math.pow(rt(), 1.4));
        if (Math.abs(x - lx) < 22) th *= 0.35;
        c.beginPath(); c.moveTo(x - th * 0.17, hz + 1); c.lineTo(x, hz - th); c.lineTo(x + th * 0.17, hz + 1); c.fill();
      }
      // water
      var wg = c.createLinearGradient(0, hz, 0, H);
      if (near) { wg.addColorStop(0, '#3A2750'); wg.addColorStop(1, '#120B1D'); }
      else { wg.addColorStop(0, '#1E1430'); wg.addColorStop(1, '#120B1D'); }
      c.fillStyle = wg; c.fillRect(0, hz, W, H - hz);
      // ridge reflection, faint
      c.save(); c.globalAlpha = 0.35; c.beginPath(); c.moveTo(0, hz);
      for (var m = 0; m < ridge[1].length; m++) c.lineTo(ridge[1][m][0], hz + (hz - ridge[1][m][1]) * 0.6);
      c.lineTo(W, hz); c.closePath(); c.fillStyle = near ? '#2A1C3D' : '#0F0918'; c.fill(); c.restore();
      // ripples
      c.lineCap = 'round';
      for (var k = 0; k < ripples.length; k++) {
        var rp = ripples[k], y = hz + (H - hz) * rp.s, dx = RM ? 0 : Math.sin(t * 0.15 + rp.p) * 18;
        c.strokeStyle = rgba(LAV, 0.035 + rp.s * 0.04); c.lineWidth = 0.6 + rp.s * 1.2;
        c.beginPath(); c.moveTo(rp.x * W + dx, y); c.lineTo(rp.x * W + dx + rp.w * W * (0.3 + rp.s), y); c.stroke();
      }
      // the path of light: runs from the light straight to the viewer
      var spread = (near ? (phone ? 260 : 520) : (phone ? 130 : 260)) * (hot ? 1.12 : 1);
      var g2 = gx; g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, gl.width, gl.height); g2.setTransform(dpr, 0, 0, dpr, 0, 0); g2.lineCap = 'round';
      for (var n = 0; n < dashes.length; n++) {
        var ds = dashes[n]; if (ds.s > reveal) continue;
        var yy = hz + 2 + (H - hz - 2) * ds.s, cxp = lx + (vx - lx) * ds.s;
        var w = 3 + ds.s * spread, drift = RM ? 0 : Math.sin(t * 0.35 + ds.p) * w * 0.07;
        var px = cxp + ds.u * w * 0.5 * (0.55 + 0.45 * Math.abs(ds.u)) + drift;
        var tw = RM ? 0.8 : 0.5 + 0.5 * Math.sin(t * ds.sp + ds.p);
        var a = (0.95 - ds.s * 0.45) * (0.3 + 0.7 * tw) * fade * (1 - Math.abs(ds.u) * 0.55);
        if (shield && px > shield.x0 && px < shield.x1 && yy > shield.y0 && yy < shield.y1) a *= 0.18;
        var len = (2 + ds.s * (near ? 54 : 30)) * ds.l;
        var col = mix(LEMON, ORANGE, Math.min(1, ds.s * 1.25)), lw = Math.max(0.9, ds.s * (near ? 3.4 : 2.6) * (0.55 + ds.l * 0.6));
        g2.strokeStyle = rgba(col, a * 0.22); g2.lineWidth = lw * 3.2;
        g2.beginPath(); g2.moveTo(px - len * 0.6, yy); g2.lineTo(px + len * 0.6, yy); g2.stroke();
        g2.strokeStyle = rgba(col, a); g2.lineWidth = lw;
        g2.beginPath(); g2.moveTo(px - len / 2, yy); g2.lineTo(px + len / 2, yy); g2.stroke();
      }
      // composite the glints: wide bloom, then a softened core
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
      if (canF) { c.globalAlpha = 0.85; c.filter = 'blur(' + Math.round(7 * dpr) + 'px)'; c.globalCompositeOperation = 'lighter'; c.drawImage(gl, 0, 0);
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.filter = 'blur(' + (0.7 * dpr).toFixed(1) + 'px)'; c.drawImage(gl, 0, 0); c.filter = 'none'; }
      else c.drawImage(gl, 0, 0);
      c.restore();
      var bf = c.createLinearGradient(0, H * 0.8, 0, H); bf.addColorStop(0, 'rgba(18,11,29,0)'); bf.addColorStop(1, 'rgba(18,11,29,1)');
      c.fillStyle = bf; c.fillRect(0, H * 0.8, W, H * 0.2 + 1);
      // a soft vertical smear of light just under the source
      var smH = (H - hz) * (near ? 0.5 : 0.38) * reveal, sm = c.createLinearGradient(0, hz, 0, hz + smH);
      sm.addColorStop(0, rgba(LEMON, (near ? 0.3 : 0.2) * fade)); sm.addColorStop(1, rgba(ORANGE, 0));
      c.save(); c.translate(lx, hz); c.transform(1, 0, (vx - lx) / (H - hz), 1, 0, 0); c.translate(-lx, -hz);
      c.fillStyle = sm; var smW = near ? 30 : 10; if ('filter' in c) c.filter = 'blur(' + (near ? 9 : 5) + 'px)'; else c.globalAlpha = 0.5;
      c.fillRect(lx - smW / 2, hz, smW, smH); c.restore(); if ('filter' in c) c.filter = 'none';
      // where the path reaches you: a faint warm pool
      var pool = c.createRadialGradient(vx, H, 0, vx, H, spread * 0.9);
      pool.addColorStop(0, rgba(ORANGE, 0.16 * reveal * fade)); pool.addColorStop(1, rgba(ORANGE, 0));
      c.fillStyle = pool; c.fillRect(vx - spread, H - spread, spread * 2, spread);
      // the light itself
      var core = (near ? (phone ? 9 : 15) : (phone ? 3 : 3.6)) * (hot ? 1.25 : 1);
      var lg = c.createRadialGradient(lx, ly, 0, lx, ly, core * 9);
      lg.addColorStop(0, rgba(LEMON, fade)); lg.addColorStop(0.12, rgba(LEMON, 0.95 * fade));
      lg.addColorStop(0.35, rgba(ORANGE, 0.45 * fade)); lg.addColorStop(1, rgba(ORANGE, 0));
      c.fillStyle = lg; c.beginPath(); c.arc(lx, ly, core * 9, 0, 6.2832); c.fill();
      c.fillStyle = rgba(LEMON, fade); c.beginPath(); c.arc(lx, ly, core, 0, 6.2832); c.fill();
      // a bright line where the light meets the water
      c.strokeStyle = rgba(LEMON, 0.55 * fade); c.lineWidth = 1;
      c.beginPath(); c.moveTo(lx - core * 4, hz + 1); c.lineTo(lx + core * 4, hz + 1); c.stroke();
      lastDraw = now;
    }
    function loop(now) {
      raf = 0;
      if (!visible || d.hidden) return;
      if (now - lastDraw > 30) draw(now);
      var settling = Math.abs(tvx - vx) > 0.5 || (!moved && (now - start) < 5600);
      if (!RM || settling) raf = requestAnimationFrame(loop);
    }
    function kick() { if (!raf && visible && !d.hidden) raf = requestAnimationFrame(loop); }
    function aim(clientX) { var r = cv.getBoundingClientRect(); var px = (clientX - r.left) / W; tvx = lx + (px * W - lx) * 1.35; if (!phone && shield) { var lim = shield.x1 + 40; if (tvx < lim) tvx = lim - (lim - tvx) * 0.1; } moved = true; kick(); }
    sec.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.pointerType === 'pen') aim(e.clientX); });
    sec.addEventListener('pointerdown', function (e) { if (!e.target.closest('a,button,input,label')) aim(e.clientX); });
    sec.addEventListener('touchmove', function (e) { if (e.touches[0]) aim(e.touches[0].clientX); }, { passive: true });
    if (lamp) {
      lamp.addEventListener('pointerenter', function () { hot = true; kick(); }); lamp.addEventListener('pointerleave', function () { hot = false; kick(); });
      lamp.addEventListener('focus', function () { hot = true; kick(); }); lamp.addEventListener('blur', function () { hot = false; kick(); });
    }
    if ('IntersectionObserver' in window) {
      var seen = false;
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible && near && !seen) { seen = true; start = performance.now() - 600; } kick(); }, { threshold: 0.15 }).observe(sec);
    } else { visible = true; }
    d.addEventListener('visibilitychange', kick);
    var rt = 0; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { layout(); kick(); }, 120); });
    layout(); kick();
    sec.gbScene = { aim: function (x) { aim(x); }, state: function () { return { lx: lx, ly: ly, vx: vx, tvx: tvx, W: W, H: H, hz: hz }; } };
  }
  d.querySelectorAll('[data-scene]').forEach(function (s) { try { Scene(s); } catch (err) { /* scene is decorative */ } });
  var capDo = d.querySelector('[data-cap-do]');
  if (capDo && (matchMedia('(hover: none)').matches || innerWidth <= 820)) capDo.textContent = 'Touch the water. The path will find you.';

  /* ---------- Reach-out form (preview: never sends) ---------- */
  d.querySelectorAll('form[data-preview]').forEach(function (f) {
    var reach = f.querySelector('[name=reach]'), lab = f.querySelector('[data-reach-label]'), first = f.querySelector('[data-first]'),
        vmRow = f.querySelector('[data-vm]'), ok = f.querySelector('[data-ok]');
    function esc(s) { var x = d.createElement('div'); x.textContent = s; return x.innerHTML; }
    function upd() {
      var way = (f.querySelector('input[name=way]:checked') || {}).value || 'Text';
      var em = way === 'Email'; lab.textContent = em ? 'Your email' : 'Your phone number'; reach.type = em ? 'email' : 'tel';
      vmRow.hidden = way !== 'Call';
      var n = f.fname.value.trim().slice(0, 40), hi = 'Hi' + (n ? ' ' + n : '') + ', ', plain = f.plain.checked, msg;
      if (way === 'Text') msg = '<span class="label">Our first text, from a local 208 number</span>&ldquo;' + esc(hi + (plain ? 'replying to your message. Is now a good time?' : 'this is Grace Beyond, replying to your message.')) + '&rdquo;';
      else if (way === 'Call') msg = '<span class="label">Our first call, from a local 208 number</span>' + (f.vm.checked ? '&ldquo;' + esc(plain ? 'Hi, returning your call. No need to call back if now isn\u2019t good.' : 'Hi, it\u2019s Grace Beyond returning your message.') + '&rdquo;' : 'If you don&rsquo;t pick up, we won&rsquo;t leave a voicemail.');
      else msg = '<span class="label">Our first email</span>Subject: &ldquo;' + (plain ? 'Following up' : 'Grace Beyond: your message') + '&rdquo;';
      first.innerHTML = msg;
    }
    f.addEventListener('input', upd); f.addEventListener('change', upd); f.addEventListener('reset', function () { setTimeout(upd, 0); if (ok) ok.hidden = true; }); upd();
    f.addEventListener('submit', function (e) {
      e.preventDefault(); if (!f.reportValidity()) return;
      var n = f.fname.value.trim().slice(0, 40); ok.querySelector('[data-ok-name]').textContent = n ? ', ' + n : '';
      ok.hidden = false; ok.focus();
    });
  });
})();
