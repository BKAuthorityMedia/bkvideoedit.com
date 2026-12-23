/* BK Automate page: language, header, WhatsApp form. */
(function () {
  var root = document.documentElement, WA = 'https://wa.me/94767794670?text=';
  var si = function () { return root.dataset.lang === 'si'; };
  window.bkContext = window.bkContext || {};
  setTimeout(function () { if (!root.classList.contains('hero-ready')) root.classList.add('hero-fallback'); }, 15000);

  document.getElementById('langBtn').addEventListener('click', function () {
    var l = si() ? 'en' : 'si'; root.lang = root.dataset.lang = l;
    try { localStorage.setItem('bk-lang', l); } catch (e) {}
    window.dispatchEvent(new CustomEvent('bk:lang', { detail: { lang: l } })); context();
  });

  var hero = document.getElementById('hero'), talk = document.getElementById('talk');
  function onScroll() {
    var past = hero.getBoundingClientRect().bottom < 70, r = talk.getBoundingClientRect();
    root.classList.toggle('scrolled', past);
    root.classList.toggle('show-bar', past && !(r.top < innerHeight * .8 && r.bottom > 0));
  }
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); onScroll();

  var ctx = document.getElementById('ctx');
  function parts() { var c = window.bkContext; return [c.pack, c.industry, c.cost].filter(Boolean); }
  function context() { var p = parts(); ctx.hidden = !p.length; ctx.textContent = p.length ? (si() ? 'මේකත් යනවා: ' : 'Also sending: ') + p.join(', ') : ''; }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pack]'); if (b) window.bkContext.pack = b.dataset.pack;
    if (e.target.closest('a[href="#talk"]')) setTimeout(context, 0);
    if (e.target.closest('a[href*="wa.me/"]')) lead('WhatsApp click');
  });
  new IntersectionObserver(function (x) { if (x[0].isIntersecting) context(); }).observe(talk);
  function lead(n) { try { fbq('track', 'Lead', { content_name: 'BK Automate: ' + n }); } catch (e) {} }

  document.getElementById('talkForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target.elements, err = document.getElementById('talkErr'), miss = !f.name.value.trim() ? f.name : !f.biz.value.trim() ? f.biz : null;
    if (miss) { err.textContent = si() ? (miss === f.name ? 'නම දාන්න.' : 'Business එකේ නම දාන්න.') : (miss === f.name ? 'Please add your name.' : 'Please add your business.'); miss.focus(); return; }
    err.textContent = '';
    // The farm recognises these leads by the first two words: keep "BK Automate".
    var m = 'BK Automate: ' + (si() ? 'විනාඩි 15 free call එකට' : 'free 15-minute call') + '\n' + (si() ? 'නම: ' : 'Name: ') + f.name.value.trim() + '\nBusiness: ' + f.biz.value.trim();
    if (f.job.value.trim()) m += '\n' + (si() ? 'වෙලාව යන වැඩේ: ' : 'Job that takes the most time: ') + f.job.value.trim();
    parts().forEach(function (p) { m += '\n' + p; });
    lead('Form'); var u = WA + encodeURIComponent(m), w = window.open(u, '_blank'); if (w) w.opener = null; else location.href = u;
  });
})();
