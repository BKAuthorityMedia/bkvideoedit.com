/* Story sections: scroll progress drives transform, opacity and clip-path. Nothing here blocks scrolling.
   The markup already shows the finished state, so with no script or reduced motion the page is complete. */
(() => {
  const A = document.getElementById('raw-to-finished'), B = document.getElementById('inside-the-edit');
  if (!A || !B) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), tall = matchMedia('(min-height: 560px)'), narrow = matchMedia('(max-width: 899px)'), fine = matchMedia('(hover: hover) and (pointer: fine)');
  const $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const span = (p, a, b) => clamp((p - a) / (b - a));
  const io = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out = t => 1 - Math.pow(1 - t, 3);
  const touched = new Set();
  const put = (el, k, v) => { if (el['_' + k] !== v) { el['_' + k] = v; el.style[k] = v; touched.add(el); } };
  const flag = (el, c, on) => { if (el['_' + c] !== on) { el['_' + c] = on; el.classList.toggle(c, on); } };

  /* ---- From raw to finished ---- */
  const frame = $('.rtf-frame', A), stick = $('.rtf-stick', A), move = $('.rtf-move', A), arts = $$('article', A);
  const layers = [$('.rtf-l2', A), $('.rtf-l3', A), $('.rtf-l4', A)], edges = [$('.rtf-e1', A), $('.rtf-e2', A), $('.rtf-e3', A)];
  const LAG = .34;
  let mx = 0, my = 0, px = 0, py = 0;
  const targetA = () => {
    if (narrow.matches) { // frame is pinned at the top while the copy moves up beneath it
      const s = A.getBoundingClientRect(), last = arts[2].getBoundingClientRect();
      return clamp(-s.top / Math.max(1, last.top - s.top - stick.offsetHeight + 8));
    }
    const s = stick.getBoundingClientRect(); return clamp(-s.top / Math.max(1, s.height - innerHeight));
  };
  const drawA = p => {
    const lead = span(p, .03, .95) * (1 + 2 * LAG);
    for (let i = 0; i < 3; i++) {
      const y = clamp(lead - i * LAG), hide = ((1 - y) * 100).toFixed(2);
      put(layers[i], 'clipPath', y >= 1 ? 'none' : `inset(0 0 ${hide}% 0)`);
      put(edges[i], 'transform', `translateY(-${hide}%)`);
      put(edges[i], 'opacity', String(Math.min(span(y, 0, .025), 1 - span(y, .975, 1)).toFixed(2)));
    }
    const mid = innerHeight * (narrow.matches ? .8 : .55);
    let on = -1; arts.forEach((a, i) => { const r = a.getBoundingClientRect(); if (r.top < mid && r.bottom > mid - innerHeight * .25) on = i; });
    arts.forEach((a, i) => flag(a, 'is-on', i === on));
  };
  const drift = () => { put(move, 'transform', `translate(${(px * -6).toFixed(2)}px,${(py * -6).toFixed(2)}px)`); put(layers[2], 'transform', `translate(${(px * 5).toFixed(2)}px,${(py * 5).toFixed(2)}px)`); };
  frame.addEventListener('pointermove', e => { if (!fine.matches) return; const r = frame.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width * 2 - 1; my = (e.clientY - r.top) / r.height * 2 - 1; });
  frame.addEventListener('pointerleave', () => { mx = my = 0; });

  /* ---- Inside the edit ---- */
  const CUT = [2, 2, 3, 2, 2, 3], KEEP = [4, 3, 5, 4, 3, 5], N = 6;
  const START = KEEP.map((_, i) => KEEP.slice(0, i).reduce((a, b) => a + b, 0)), FIN = 24, GONE = 14;
  const T = { cut: [.215, .475], cap: [.475, .61], sound: [.61, .745], colour: [.745, 1.01] }, REST = { cut: .465, cap: .6, sound: .735, colour: .85 };
  const tls = $$('.tl', B).map(svg => ({
    s: +svg.dataset.s, v: svg.dataset.axis === 'y', cuts: $$('.tl-cut', svg), keeps: $$('.tl-keep', svg), caps: $$('.tl-cap', svg), bars: $$('.tl-bar', svg), gr: $$('.tl-gr', svg),
    graded: $$('.tl-graded', svg), blades: $$('.tl-blade', svg), gone: $('.tl-gone', svg), beats: $('.tl-beats', svg), end: $('.tl-end', svg), len: $('.tl-len', svg), head: $('.tl-head', svg)
  }));
  const steps = $$('.ite-steps li', B), marks = $$('.tl-mark', B), view = $('.ite-view', B), pics = $('.ite-pics', B), vg = $('.ite-graded', B), run = $('.ite-run i', B), label = $('figcaption', B), says = $$('.ite-say span', B);
  const frames = view.dataset.frames.split(';').map(f => { const [x, y, z] = f.split(',').map(Number); return `translate(${x}%,${y}%) scale(${z})`; });
  const targetB = () => { const r = B.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };

  const drawB = p => {
    const t = tls[narrow.matches ? 1 : 0], tr = (a, c = 0) => t.v ? `translate(${c.toFixed(2)}px,${a.toFixed(2)}px)` : `translate(${a.toFixed(2)}px,${c.toFixed(2)}px)`;
    // each removed piece closes in turn; everything after it moves up
    const shut = CUT.map((_, i) => io(span(p, .285 + i * .024, .285 + i * .024 + .042)));
    let before = 0;
    for (let i = 0; i < N; i++) {
      const d = out(span(p, .015 + i * .024, .015 + i * .024 + .05)), fall = (1 - d) * (t.v ? 60 : -90), show = span(d, 0, .6);
      const blade = out(span(p, .225 + i * .008, .225 + i * .008 + .02));
      put(t.cuts[i], 'transform', tr(before * t.s, fall)); put(t.cuts[i], 'opacity', (show * (1 - span(shut[i], .55, .98))).toFixed(3));
      put(t.blades[i], 'opacity', blade.toFixed(3));
      before += CUT[i] * (1 - shut[i]);
      put(t.keeps[i], 'transform', tr(before * t.s, fall)); put(t.keeps[i], 'opacity', show.toFixed(3));
      const c = out(span(p, .49 + i * .016, .49 + i * .016 + .03));
      put(t.caps[i], 'opacity', c.toFixed(3)); put(t.caps[i], 'transform', t.v ? `translate(${((1 - c) * 22).toFixed(2)}px,0px)` : `translate(0px,${((1 - c) * 16).toFixed(2)}px)`);
      const g = span(p, .76 + i * .013, .76 + i * .013 + .028);
      put(t.graded[i], 'opacity', g.toFixed(3)); put(t.gr[i], 'opacity', g.toFixed(3));
    }
    put(t.end, 'transform', tr(before * t.s)); const len = '0:' + String(Math.round(FIN + before)).padStart(2, '0'); if (t.len.textContent !== len) t.len.textContent = len;
    put(t.gone, 'opacity', span(p, .425, .465).toFixed(3));
    t.bars.forEach((b, i) => { const k = out(span(p, .625 + i * .007, .625 + i * .007 + .025)); put(b, 'opacity', k.toFixed(3)); put(b, 'transform', t.v ? `scaleX(${k.toFixed(3)})` : `scaleY(${k.toFixed(3)})`); });
    put(t.beats, 'opacity', span(p, .71, .735).toFixed(3));
    // playhead
    const q = span(p, .875, .985), now = q * FIN; let clip = N - 1; while (clip && START[clip] > now) clip--;
    const play = p >= .87;
    put(t.head, 'opacity', span(p, .862, .872).toFixed(3)); put(t.head, 'transform', tr(now * t.s));
    // preview
    let i = 5, say = -1, name = 'Rough';
    if (p < .215) { i = -1; }
    else if (p < .285) { i = clamp(Math.floor((p - .225) / .008), 0, 5); name = 'Finding the good parts'; }
    else if (p < T.cut[1]) { i = clamp(Math.floor((p - .285) / .024), 0, 5); name = 'Trimmed'; }
    else if (p < T.cap[1]) { i = say = clamp(Math.floor((p - .49) / .016), 0, 5); name = 'Captioned'; }
    else if (p < T.sound[1]) { say = 5; name = 'With music'; }
    else if (!play) { say = 5; name = 'Graded'; }
    else { i = say = clip; name = q >= 1 ? 'Ready to post' : 'Playing'; }
    put(pics, 'transform', i < 0 ? 'translate(4%,3%) rotate(-3deg) scale(1.2)' : frames[i]);
    says.forEach((s, k) => flag(s, 'is-on', k === say)); t.caps.forEach((c, k) => flag(c, 'is-on', play && k === clip));
    const g = span(p, .757, .845); put(vg, 'clipPath', g >= 1 ? 'none' : `inset(0 ${((1 - g) * 100).toFixed(2)}% 0 0)`);
    put(run, 'transform', `scaleX(${q.toFixed(4)})`);
    if (label.textContent !== name) label.textContent = name;
    flag(B, 'is-intro', p < T.cut[0]);
    steps.forEach(li => { const [a, b] = T[li.dataset.step]; flag(li, 'is-on', p >= a && p < b); flag(li, 'is-done', p >= b); });
    marks.forEach(m => { const inn = p >= REST[m.dataset.mark] - .008; flag(m, 'is-in', inn); if (!inn) m.classList.remove('is-open'); });
  };

  /* ---- one loop, only while a section is on screen ---- */
  const seen = new Set(), state = new Map([[A, { target: targetA, draw: drawA, p: -1 }], [B, { target: targetB, draw: drawB, p: -1 }]]);
  let raf = 0, last = 0, live = false, dirty = true;
  const tick = now => {
    raf = 0; if (!live || !seen.size || document.hidden) return;
    const k = 1 - Math.exp(-Math.min(200, now - last) / 85); last = now;
    for (const el of seen) {
      const s = state.get(el), to = s.target(); let p = s.p < 0 ? to : s.p + (to - s.p) * k; if (Math.abs(to - p) < .0004) p = to;
      if (p !== s.p || dirty) { s.p = p; s.draw(p); }
    }
    if (seen.has(A)) { const e = k * .6; px += (mx - px) * e; py += (my - py) * e; drift(); }
    dirty = false; raf = requestAnimationFrame(tick);
  };
  const wake = () => { if (!raf && live && seen.size && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const eye = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) seen.add(e.target); else if (seen.delete(e.target) && live) { const s = state.get(e.target); s.p = s.target(); s.draw(s.p); } }); wake(); });
  eye.observe(A); eye.observe(B);
  document.addEventListener('visibilitychange', wake);
  addEventListener('resize', () => { dirty = true; wake(); });
  const wipe = () => { for (const el of touched) { for (const k of ['transform', 'opacity', 'clipPath']) { el.style[k] = ''; delete el['_' + k]; } } touched.clear(); };
  narrow.addEventListener('change', () => { wipe(); dirty = true; wake(); });
  const mode = () => {
    live = !calm.matches && tall.matches; A.classList.toggle('is-live', live); B.classList.toggle('is-live', live);
    if (!live) { // finished state
      wipe(); label.textContent = 'Graded'; tls.forEach(t => { t.len.textContent = '0:24'; });
      says.forEach((s, k) => { delete s['_is-on']; s.classList.toggle('is-on', k === 5); }); $$('.tl-cap', B).forEach(c => { delete c['_is-on']; c.classList.remove('is-on'); });
    }
    dirty = true; wake();
  };
  calm.addEventListener('change', mode); tall.addEventListener('change', mode); mode();

  /* ---- step buttons and notes ---- */
  const open = m => marks.forEach(x => x.classList.toggle('is-open', x === m));
  steps.forEach(li => $('button', li).addEventListener('click', () => {
    if (!live) return open(marks.find(m => m.dataset.mark === li.dataset.step));
    const r = B.getBoundingClientRect(); open(null);
    scrollTo({ top: scrollY + r.top + REST[li.dataset.step] * (r.height - innerHeight), behavior: 'smooth' });
  }));
  marks.forEach(m => $('button', m).addEventListener('click', () => open(m.classList.contains('is-open') ? null : m)));
  addEventListener('keydown', e => { if (e.key === 'Escape') { const m = marks.find(x => x.contains(document.activeElement)); open(null); if (m) document.activeElement.blur(); } });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('#inside-the-edit .tl-mark')) open(null); });
})();
