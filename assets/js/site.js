(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;
  var track = window.arAnalytics.track;

  /* Section views for analytics */
  window.arAnalytics.trackSections();

  /* Theme toggle */
  var toggle = document.getElementById('theme-toggle');
  function paintToggle() {
    var dark = root.getAttribute('data-theme') !== 'light';
    toggle.textContent = dark ? 'Ink' : 'Paper';
    toggle.setAttribute('aria-label', dark ? 'Ink, switch to Paper' : 'Paper, switch to Ink');
  }
  function applyTheme(next) {
    function write() { root.setAttribute('data-theme', next); }
    if (reduce) {
      write();
    } else if (document.startViewTransition) {
      document.startViewTransition(write);
    } else {
      root.classList.add('theme-fade');
      write();
      setTimeout(function () { root.classList.remove('theme-fade'); }, 400);
    }
    try { localStorage.setItem('arm-theme', next); } catch (e) {}
    paintToggle();
  }
  toggle.addEventListener('click', function () {
    var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    applyTheme(next);
    track('theme_toggled', { theme: next });
  });
  paintToggle();

  /* Mobile menu */
  var menuBtn = document.getElementById('menu-btn');
  var nav = document.getElementById('site-nav');
  menuBtn.addEventListener('click', function () {
    var open = menuBtn.getAttribute('aria-expanded') === 'true';
    menuBtn.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('is-open', !open);
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      menuBtn.setAttribute('aria-expanded', 'false');
      nav.classList.remove('is-open');
    }
  });

  /* Scroll reveal */
  var revealEls = document.querySelectorAll('[data-reveal]');
  if (reduce || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* Hero window: eased follow on pointer move, damped spring back on leave (transform only, rAF) */
  var wrapEl = document.querySelector('.stage-wrap');
  var win = document.getElementById('window');
  var tilt = { rx: 0, ry: 0, vx: 0, vy: 0, tx: 0, ty: 0, spring: false, raf: 0 };
  function stepTilt() {
    tilt.raf = 0;
    if (tilt.spring) {
      tilt.vx = (tilt.vx + (tilt.tx - tilt.rx) * 0.12) * 0.86;
      tilt.vy = (tilt.vy + (tilt.ty - tilt.ry) * 0.12) * 0.86;
      tilt.rx += tilt.vx;
      tilt.ry += tilt.vy;
    } else {
      tilt.rx += (tilt.tx - tilt.rx) * 0.12;
      tilt.ry += (tilt.ty - tilt.ry) * 0.12;
    }
    var settled = Math.abs(tilt.tx - tilt.rx) + Math.abs(tilt.ty - tilt.ry) + Math.abs(tilt.vx) + Math.abs(tilt.vy) < 0.01;
    if (settled) { tilt.rx = tilt.tx; tilt.ry = tilt.ty; tilt.vx = 0; tilt.vy = 0; }
    win.style.transform = 'rotateX(' + tilt.rx.toFixed(2) + 'deg) rotateY(' + tilt.ry.toFixed(2) + 'deg)';
    if (!settled) tilt.raf = requestAnimationFrame(stepTilt);
  }
  function tiltTo(tx, ty, spring) {
    tilt.tx = tx; tilt.ty = ty; tilt.spring = spring;
    if (!tilt.raf) tilt.raf = requestAnimationFrame(stepTilt);
  }
  if (!reduce) {
    wrapEl.addEventListener('pointermove', function (e) {
      var r = wrapEl.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      tiltTo(-y * 20, x * 20, false);
    });
    wrapEl.addEventListener('pointerleave', function () { tiltTo(0, 0, true); });
  }


  /* Magnetic primary buttons (max 6px) */
  if (!reduce) {
    document.querySelectorAll('.btn-primary:not([disabled])').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        b.style.transform = 'translate(' + (dx * 12).toFixed(1) + 'px,' + (dy * 12).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
  }

  /* Hero hotspots */
  var hots = document.querySelectorAll('.hot');
  function closeHots() {
    hots.forEach(function (h) {
      h.setAttribute('aria-expanded', 'false');
      document.getElementById(h.getAttribute('aria-controls')).hidden = true;
    });
  }
  hots.forEach(function (h) {
    h.addEventListener('click', function () {
      var wasOpen = h.getAttribute('aria-expanded') === 'true';
      closeHots();
      if (!wasOpen) {
        h.setAttribute('aria-expanded', 'true');
        document.getElementById(h.getAttribute('aria-controls')).hidden = false;
      }
    });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeHots(); });

  /* Stage explorer: autoplay, progress rail, role filter, keyboard */
  var stageBtns = Array.prototype.slice.call(document.querySelectorAll('.stage-btn'));
  var stageLis = Array.prototype.slice.call(document.querySelectorAll('.stage-list li'));
  var mocks = Array.prototype.slice.call(document.querySelectorAll('.m'));
  var total = stageBtns.length;
  var progress = document.getElementById('progress');
  var segs = [];
  for (var i = 0; i < total; i++) { segs.push(progress.appendChild(document.createElement('span'))); }
  var panel = document.getElementById('panel-body');
  var panelRole = document.getElementById('panel-role');
  var mockBox = document.querySelector('.stage-mock');
  var rail = document.querySelector('.rail');
  var railFill = document.querySelector('.rail-fill');
  var playBtn = document.getElementById('play-btn');
  var playIco = document.getElementById('play-ico');
  var playLabel = document.getElementById('play-label');
  var chips = Array.prototype.slice.call(document.querySelectorAll('.rchip'));
  var active = 1;
  var autoOn = !reduce;
  var inView = false;
  var timer = null;
  var filter = null;

  stageBtns.forEach(function (b) {
    b.querySelector('.idx').insertAdjacentHTML('beforeend', '<svg class="tick" viewBox="0 0 12 12" aria-hidden="true"><polyline points="2.5 6.2 5 8.7 9.5 3.7"/></svg>');
  });
  ['.wave i', '.frames > .tcell', '.grid43 > .cell', '.slots > .slot', '.ck4 > li', '.tl > i', '.sheet > .gr'].forEach(function (sel) {
    var counts = new Map();
    mockBox.querySelectorAll(sel).forEach(function (el) {
      var k = counts.get(el.parentNode) || 0;
      el.style.setProperty('--i', k);
      counts.set(el.parentNode, k + 1);
    });
  });

  function placeBar() {
    var first = stageLis[0], cur = stageLis[active - 1];
    var h = rail.offsetHeight;
    var top = first.offsetTop + first.offsetHeight / 2;
    var y = cur.offsetTop + cur.offsetHeight / 2;
    railFill.style.transform = 'scaleY(' + (h ? Math.max(0, Math.min(1, (y - top) / h)) : 0).toFixed(4) + ')';
  }
  function setActive(n) {
    active = n;
    var btn = stageBtns[n - 1];
    stageBtns.forEach(function (b, k) {
      b.setAttribute('aria-pressed', String(k === n - 1));
      b.classList.toggle('done', k < n - 1);
      stageLis[k].classList.toggle('on', k < n - 1);
    });
    mocks.forEach(function (m) { m.hidden = Number(m.getAttribute('data-n')) !== n; });
    segs.forEach(function (s, k) { s.classList.toggle('on', k < n); s.classList.toggle('cur', k === n - 1); });
    var label = 'Stage ' + (n < 10 ? '0' : '') + n + ' of ' + total;
    document.getElementById('progress-label').textContent = label;
    document.getElementById('panel-idx').textContent = label;
    document.getElementById('panel-title').textContent = btn.querySelector('.name').textContent;
    document.getElementById('panel-what').textContent = btn.getAttribute('data-what');
    panelRole.textContent = btn.getAttribute('data-role');
    panelRole.className = 'role role-' + btn.getAttribute('data-role').toLowerCase();
    placeBar();
    if (!reduce) {
      panel.classList.remove('is-anim');
      void panel.offsetWidth;
      panel.classList.add('is-anim');
      mockBox.classList.remove('is-play');
      void mockBox.offsetWidth;
      mockBox.classList.add('is-play');
    }
  }
  function startAuto() {
    if (reduce || !autoOn || !inView || timer) return;
    timer = setInterval(function () { setActive(active % total + 1); }, 2400);
  }
  function stopAuto() { clearInterval(timer); timer = null; }
  function syncPlay() {
    playLabel.textContent = autoOn ? 'Pause' : 'Play';
    playIco.innerHTML = autoOn ? '<path d="M4 3h3v10H4zM9 3h3v10H9z"/>' : '<path d="M5 3l8 5-8 5z"/>';
  }
  function pauseByUser() {
    if (!autoOn) return;
    autoOn = false;
    stopAuto();
    syncPlay();
  }
  playBtn.addEventListener('click', function () {
    autoOn = !autoOn;
    if (autoOn) startAuto(); else stopAuto();
    syncPlay();
  });
  playBtn.hidden = reduce;

  stageBtns.forEach(function (b, k) {
    b.addEventListener('mouseenter', function () { setActive(k + 1); });
    b.addEventListener('focus', function () { pauseByUser(); setActive(k + 1); });
    b.addEventListener('click', function () { pauseByUser(); setActive(k + 1); });
    b.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowDown') n = Math.min(total, k + 2);
      else if (e.key === 'ArrowUp') n = Math.max(1, k);
      else if (e.key === 'Home') n = 1;
      else if (e.key === 'End') n = total;
      if (n === null) return;
      e.preventDefault();
      pauseByUser();
      stageBtns[n - 1].focus();
      setActive(n);
    });
  });
  chips.forEach(function (c) {
    c.addEventListener('click', function () {
      var role = c.getAttribute('data-role');
      filter = filter === role ? null : role;
      chips.forEach(function (o) { o.setAttribute('aria-pressed', String(o.getAttribute('data-role') === filter)); });
      stageLis.forEach(function (li, k) {
        li.classList.toggle('dim', filter !== null && stageBtns[k].getAttribute('data-role') !== filter);
      });
    });
  });
  if (!reduce && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      inView = entries[0].isIntersecting;
      if (inView) startAuto(); else stopAuto();
    }, { threshold: 0.3 }).observe(document.getElementById('stages'));
  }
  window.addEventListener('resize', placeBar);
  setActive(reduce ? 8 : 1);
  syncPlay();

  /* Bento: routing segmented switch, real mode table from localai/modes.py (code is always local) */
  var segBtns = Array.prototype.slice.call(document.querySelectorAll('.seg-pill'));
  var rmRows = Array.prototype.slice.call(document.querySelectorAll('.rm-row'));
  var MODE_MAP = [
    ['Local', 'Local', 'Local'],
    ['Local', 'Local', 'Cloud'],
    ['Local', 'Cloud', 'Cloud']
  ];
  function setRouting(b) {
    segBtns.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
    var map = MODE_MAP[Number(b.getAttribute('data-map'))];
    rmRows.forEach(function (r, k) {
      r.classList.toggle('is-cloud', map[k] === 'Cloud');
      r.querySelector('.rm-word').textContent = map[k];
    });
  }
  segBtns.forEach(function (b) { b.addEventListener('click', function () { setRouting(b); }); });
  setRouting(segBtns[1]);

  /* Bento: PC check, fixed results */
  var checkBtn = document.getElementById('check-btn');
  var WORDS = { idle: 'Idle', checking: 'Checking', ok: 'Ready' };
  var DELAYS = { gpu: 700, ffmpeg: 900, speech: 1100, vision: 1300 };
  var rows = Array.prototype.slice.call(document.querySelectorAll('.check-row'));
  function setRow(row, state) {
    row.setAttribute('data-state', state);
    row.querySelector('.word').textContent = WORDS[state];
  }
  checkBtn.addEventListener('click', function () {
    checkBtn.disabled = true;
    rows.forEach(function (row) { setRow(row, 'checking'); });
    var pending = rows.length;
    rows.forEach(function (row) {
      setTimeout(function () {
        setRow(row, 'ok');
        pending--;
        if (pending === 0) checkBtn.disabled = false;
      }, reduce ? 0 : DELAYS[row.getAttribute('data-row')]);
    });
  });

  /* Themes compare slider */
  var cmp = document.getElementById('compare');
  var pos = 50;
  function setPos(v) {
    pos = Math.max(0, Math.min(100, Math.round(v)));
    cmp.style.setProperty('--pos', pos + '%');
    cmp.setAttribute('aria-valuenow', String(pos));
    cmp.setAttribute('aria-valuetext', pos + ' percent');
  }
  function dragTo(e) {
    var r = cmp.getBoundingClientRect();
    setPos((e.clientX - r.left) / r.width * 100);
  }
  cmp.addEventListener('pointerdown', function (e) {
    cmp.setPointerCapture(e.pointerId);
    dragTo(e);
  });
  cmp.addEventListener('pointermove', function (e) {
    if (cmp.hasPointerCapture(e.pointerId)) dragTo(e);
  });
  cmp.addEventListener('pointerup', function (e) {
    if (cmp.hasPointerCapture(e.pointerId)) cmp.releasePointerCapture(e.pointerId);
  });
  cmp.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { setPos(pos - 5); e.preventDefault(); }
    else if (e.key === 'ArrowRight') { setPos(pos + 5); e.preventDefault(); }
    else if (e.key === 'Home') { setPos(0); e.preventDefault(); }
    else if (e.key === 'End') { setPos(100); e.preventDefault(); }
  });
  setPos(50);
  if (!reduce && 'IntersectionObserver' in window) {
    var wig = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { cmp.classList.add('is-wiggle'); wig.disconnect(); }
    }, { threshold: 0.6 });
    wig.observe(cmp);
  }

  /* Pipeline band: CSS keyframes do the loop; this only runs them while the band is on screen */
  (function () {
    var fl = document.getElementById('fl');
    if (reduce) return;
    fl.classList.add('is-anim');
    if (!('IntersectionObserver' in window)) { fl.classList.add('is-vis'); return; }
    new IntersectionObserver(function (en) { fl.classList.toggle('is-vis', en[0].isIntersecting); }, { threshold: 0.1 }).observe(fl);
  })();

  /* Checksum copy */
  var copyBtn = document.getElementById('copy-btn');
  var copied = document.getElementById('copied');
  var copyTimer = null;
  copyBtn.addEventListener('click', function () {
    navigator.clipboard.writeText(document.getElementById('hash').textContent).then(function () {
      copied.textContent = 'Copied';
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function () { copied.textContent = ''; }, 1500);
    }).catch(function () {});
  });
  /* Email gate: the installer only starts after a valid email */
  const GATE_APP = 'AnimeRecap';
  const GATE_ENDPOINT = 'https://script.google.com/macros/s/AKfycbx__-hAHHQlaR45myoH3aiaalpye0yVVVR6P9Ulio17tnbLQ48ccUpOGYlZ4m3ZNLwF/exec';
  const GATE_VERSION = '1.9.50';
  const GATE_KEY = 'animerecap-email';
  const GATE_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var gate = document.getElementById('email-gate');
  var gateForm = document.getElementById('gate-form');
  var gateInput = document.getElementById('gate-email');
  var gateError = document.getElementById('gate-error');
  var gateSubmit = document.getElementById('gate-submit');
  var gateUrl = '';
  var gateOpener = null;

  function gateFail(msg) {
    gateError.textContent = msg;
    gateInput.setAttribute('aria-invalid', 'true');
    gateInput.focus();
    track('download_email_invalid');
  }
  async function gateSend(email) {
    /* Apps Script sends no CORS headers: no-cors + text/plain avoids a blocked preflight. Failures never block the download. */
    if (GATE_ENDPOINT.indexOf('<') === 0) return;
    var ctl = new AbortController();
    var timer = setTimeout(function () { ctl.abort(); }, 3000);
    try {
      await fetch(GATE_ENDPOINT, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ app: GATE_APP, email: email, version: GATE_VERSION }), signal: ctl.signal });
    } catch (e) {}
    clearTimeout(timer);
  }
  document.querySelectorAll('[data-download]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var sec = a.closest('section[id]');
      track('download_clicked', { location: sec ? sec.id : 'header' });
      gateUrl = a.getAttribute('data-download');
      gateOpener = a;
      gateError.textContent = '';
      gateInput.removeAttribute('aria-invalid');
      var saved = '';
      try { saved = localStorage.getItem(GATE_KEY) || ''; } catch (err) {}
      gateInput.value = saved;
      gate.showModal();
      gateInput.focus();
    });
  });
  gateForm.addEventListener('submit', async function (e) {
    e.preventDefault();
    var email = gateInput.value.trim();
    gateError.textContent = '';
    gateInput.removeAttribute('aria-invalid');
    if (!email) { gateFail('Email is required to download.'); return; }
    if (!GATE_EMAIL_RE.test(email)) { gateFail('Enter a valid email address, like you@company.com.'); return; }
    gateSubmit.disabled = true;
    try { localStorage.setItem(GATE_KEY, email); } catch (err) {}
    await gateSend(email);
    track('download_started', { version: GATE_VERSION });
    var dl = document.createElement('a');
    dl.href = gateUrl;
    dl.setAttribute('download', '');
    document.body.appendChild(dl);
    dl.click();
    dl.remove();
    gate.close();
    gateSubmit.disabled = false;
  });
  document.getElementById('gate-cancel').addEventListener('click', function () { track('download_gate_dismissed'); gate.close(); });
  /* Esc fires cancel; a successful download closes the dialog in code, which does not */
  gate.addEventListener('cancel', function () { track('download_gate_dismissed'); });
  gate.addEventListener('close', function () { if (gateOpener) gateOpener.focus(); });
})();
