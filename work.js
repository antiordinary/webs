(function () {
  var metaTheme = document.getElementById('meta-theme-color');
  var currentMode = 'light';
  try { currentMode = localStorage.getItem('webs_mode') === 'dark' ? 'dark' : 'light'; } catch (e) {}

  function applyMode(mode) {
    currentMode = mode === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-mode', currentMode);
    if (metaTheme) metaTheme.setAttribute('content', currentMode === 'dark' ? '#0E1014' : '#F5F5F7');
    try { localStorage.setItem('webs_mode', currentMode); } catch (e) {}
    document.querySelectorAll('[data-set-mode]').forEach(function (btn) {
      var on = btn.getAttribute('data-set-mode') === currentMode;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  applyMode(currentMode);

  document.querySelectorAll('[data-set-mode]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (btn.getAttribute('data-set-mode') === currentMode) return;
      applyMode(btn.getAttribute('data-set-mode'));
    });
  });

  window.addEventListener('storage', function (e) {
    if (e.key === 'webs_mode') applyMode(e.newValue);
  });

  var reveals = document.querySelectorAll('.work-reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(function (el) { io.observe(el); });
    window.setTimeout(function () {
      reveals.forEach(function (el) { el.classList.add('is-in'); });
    }, 1400);
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js?v=49').catch(function () {});
    });
  }
})();
