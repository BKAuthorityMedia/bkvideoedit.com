/* Page behaviour: loader safety, header, headline scan, cursor, video facades, tilt, sound. */
(function () {
  var root = document.documentElement, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches, fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Never leave a visitor behind the loader: a slow or broken 3D load falls back to the plain page.
  setTimeout(function () { if (!root.classList.contains('hero-ready')) root.classList.add('hero-fallback'); }, 12000);

  function onScroll() { root.classList.toggle('scrolled', scrollY > innerHeight * .8); }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  $$('[data-top]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); }); });

  // One full scan per headline hover; moving between letters or lines does not restart it.
  if (fine && !calm) $$('.scan').forEach(function (h) {
    h.addEventListener('pointerenter', function () {
      if (h.classList.contains('scanning')) return;
      h.classList.add('scanning'); setTimeout(function () { h.classList.remove('scanning'); }, 1450);
    });
  });

  $$('.yt').forEach(function (b) {
    b.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube.com/embed/' + b.dataset.yt + '?autoplay=1&rel=0&playsinline=1';
      f.title = b.getAttribute('aria-label'); f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
      b.replaceWith(f); f.focus();
    });
  });

  if (fine && !calm) $$('.tilt').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--ry', ((e.clientX - r.left) / r.width - .5) * 5 + 'deg');
      c.style.setProperty('--rx', (.5 - (e.clientY - r.top) / r.height) * 4 + 'deg');
    });
    c.addEventListener('pointerleave', function () { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  });

  // Viewfinder cursor, hero only.
  var cur = document.getElementById('cursor'), hero = document.getElementById('hero');
  if (fine && cur && hero) {
    var x = 0, y = 0, cx = 0, cy = 0, raf = 0;
    var step = function () {
      cx += (x - cx) * (calm ? 1 : .35); cy += (y - cy) * (calm ? 1 : .35);
      cur.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)';
      raf = Math.abs(x - cx) + Math.abs(y - cy) > .1 ? requestAnimationFrame(step) : 0;
    };
    hero.addEventListener('pointermove', function (e) {
      x = e.clientX; y = e.clientY;
      if (!root.classList.contains('has-cursor')) { cx = x; cy = y; root.classList.add('has-cursor'); }
      cur.classList.toggle('on-link', !!e.target.closest('a,button'));
      if (!raf) raf = requestAnimationFrame(step);
    });
    hero.addEventListener('pointerleave', function () { root.classList.remove('has-cursor'); });
    addEventListener('bk:hover', function (e) { cur.classList.toggle('on-part', !!(e.detail && e.detail.part)); });
  }

  // Sound: made live in the browser, so there is nothing to download. Off until the visitor asks.
  var ac, master, noise, on = false, lastTick = 0, btns = $$('[data-sound]');
  function setup() {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * 6, ac.sampleRate);
    var d = noise.getChannelData(0), b = 0, i, n = d.length, fade = ac.sampleRate / 2;
    for (i = 0; i < n; i++) { b = (b + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = b * 3.2; }
    for (i = 0; i < fade; i++) { var k = i / fade; d[n - fade + i] = d[n - fade + i] * (1 - k) + d[i] * k; }
    var room = ac.createBufferSource(); room.buffer = noise; room.loop = true; room.loopStart = .5;
    var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420;
    var rg = ac.createGain(); rg.gain.value = .22; room.connect(lp).connect(rg).connect(master); room.start();
    [[98, .020], [146.83, .014], [220, .008], [277.18, .005]].forEach(function (v, j) {
      var o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain();
      o.frequency.value = v[0]; o.detune.value = j * 3 - 4; g.gain.value = v[1]; l.frequency.value = .05 + j * .023; lg.gain.value = v[1] * .6;
      l.connect(lg).connect(g.gain); o.connect(g).connect(master); o.start(); l.start();
    });
  }
  function whoosh(dir) {
    if (!on) return; var t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; f.type = 'bandpass'; f.Q.value = .8;
    f.frequency.setValueAtTime(dir > 0 ? 260 : 700, t); f.frequency.exponentialRampToValueAtTime(1300, t + .55); f.frequency.exponentialRampToValueAtTime(dir > 0 ? 420 : 220, t + 1.3);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.5, t + .5); g.gain.exponentialRampToValueAtTime(.0001, t + 1.35);
    s.connect(f).connect(g).connect(master); s.start(t, Math.random() * 3); s.stop(t + 1.4);
  }
  function tick() {
    if (!on || performance.now() - lastTick < 220) return; lastTick = performance.now();
    var t = ac.currentTime; [[1318.5, .05], [1975.5, .022]].forEach(function (v) {
      var o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = v[0];
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v[1], t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + .28);
      o.connect(g).connect(master); o.start(t); o.stop(t + .3);
    });
  }
  function level() { if (ac) { ac.resume(); master.gain.setTargetAtTime(on && !document.hidden ? .8 : 0, ac.currentTime, .35); } }
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      try { if (!ac) setup(); } catch (e) { return; }
      on = !on; level();
      btns.forEach(function (q) { q.setAttribute('aria-pressed', on); q.querySelector('.sound-t').textContent = on ? 'Sound on' : 'Sound off'; });
    });
  });
  document.addEventListener('visibilitychange', level);
  addEventListener('bk:view', function (e) { whoosh(e.detail.to - e.detail.from); });
  addEventListener('bk:hover', function (e) { if (e.detail && e.detail.part) tick(); });
  addEventListener('bk:inspect', tick);
  $$('.btn-main').forEach(function (b) { b.addEventListener('pointerenter', tick); });
})();
