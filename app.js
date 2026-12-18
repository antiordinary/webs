(() => {
  const THEME_COLORS = {
    obsidian: '#F6F7F9',
    navy: '#F4F7FB',
    ivory: '#F8F8F6',
    crimson: '#FAF8F5',
    'navy-gold': '#F6F8F7'
  };

  const CLIENT_THEME = { bd: 'obsidian', awtar: 'crimson', gb: 'navy-gold', ceo: 'ivory' };

  // Locked single-client portals (?portal=...)
  const PORTALS = {
    awtar: { client: 'awtar', theme: 'crimson' },
    blackdiamond: { client: 'bd', theme: 'obsidian' },
    goldenballoon: { client: 'gb', theme: 'navy-gold' }
  };
  const portalParam = (new URLSearchParams(window.location.search).get('portal') || '').toLowerCase();
  const LOCKED = PORTALS[portalParam] || null;

  const CLIENTS = {
    bd: {
      greeting: 'Hello Hassan',
      status: 'Care Plan Paused',
      domain: 'blackdiamond.ae',
      email: 'info@blackdiamond.ae',
      editPages: [
        { label: 'Home', url: 'https://blackdiamond.ae/#home' },
        { label: 'About Us', url: 'https://blackdiamond.ae/#about-us' },
        { label: 'Services', url: 'https://blackdiamond.ae/#services' },
        { label: 'Vision', url: 'https://blackdiamond.ae/#vision-and-mission' },
        { label: 'Gallery', url: 'https://blackdiamond.ae/#gallery' },
        { label: 'Blog', url: 'https://blackdiamond.ae/#blog' },
        { label: 'Contact Us', url: 'https://blackdiamond.ae/#contact-us' }
      ],
      pass: 'Unlocked after private client login',
      logo: './assets/black-diamond-logo.svg',
      invertOnLight: false,
      subscribed: false,
      careName: 'Paused',
      careDesc: 'Care Plan Paused · Direct Support is available once the plan is active again.',
      invoicePlan: 'Care Plan Paused',
      leads: '29',
      visits: '1,290',
      uptime: '99.9%',
      growth: '+14.2%',
      wa: '21',
      calls: '8',
      previewTitle: 'Services showcase photo swap',
      updates: [
        { title: 'SSL & edge CDN verified', sub: 'Automated weekly speed audit passed (98/100)', date: 'Today' },
        { title: 'Services showcase updated', sub: 'High-resolution mobile images optimized', date: '15 Dec' },
        { title: 'Google Business synced', sub: 'Holiday working hours published', date: '11 Dec' }
      ]
    },
    awtar: {
      greeting: 'Hello Ameer',
      status: 'All systems running smoothly',
      domain: 'awtarmusic.com',
      editPages: [
        { label: 'Home', url: 'https://awtarmusic.ae/' },
        { label: 'Instruments', url: 'https://awtarmusic.ae/instruments' },
        { label: 'Classes', url: 'https://awtarmusic.ae/classes' },
        { label: 'Our Teachers', url: 'https://awtarmusic.ae/teachers' },
        { label: 'About Us', url: 'https://awtarmusic.ae/about' },
        { label: 'Contact Us', url: 'https://awtarmusic.ae/contact' }
      ],
      email: 'info@awtarmusic.com',
      pass: 'Unlocked after private client login',
      logo: './assets/awtar-emblem.png',
      invertOnLight: false,
      subscribed: true,
      leads: '38',
      visits: '1,840',
      uptime: '99.9%',
      growth: '+18.6%',
      wa: '27',
      calls: '11',
      previewTitle: 'Piano class fees & homepage banner',
      updates: [
        { title: 'Piano courses page preview ready', sub: 'Waiting for your one-tap approval in Edits', date: 'Today' },
        { title: 'WhatsApp inquiry button speed', sub: 'Instant tap-to-chat verified on iOS & Android', date: '14 Dec' },
        { title: 'Monthly bug & error scan', sub: '0 broken links · 0 console errors', date: '10 Dec' }
      ]
    },
    gb: {
      greeting: 'Hello Ali',
      status: 'All systems running smoothly',
      name: 'Golden Balloon',
      domain: 'goldenballoon.ae',
      editPages: [
        { label: 'Home', url: 'https://goldenballoon.ae/' },
        { label: 'Portfolio', url: 'https://goldenballoon.ae/portfolio/' },
        { label: 'Services', url: 'https://goldenballoon.ae/our-services/' },
        { label: 'Our Expertise', url: 'https://goldenballoon.ae/capabilities/' },
        { label: 'About Us', url: 'https://goldenballoon.ae/about-us/' },
        { label: 'Contact Us', url: 'https://goldenballoon.ae/contact-us/' }
      ],
      email: 'info@goldenballoon.ae',
      pass: 'Unlocked after private client login',
      logo: './assets/gb-logo.png',
      invertOnLight: false,
      subscribed: true,
      leads: '42',
      visits: '1,840',
      uptime: '99.98%',
      growth: '+21.3%',
      wa: '31',
      calls: '11',
      previewTitle: 'Homepage refresh & portfolio update',
      careName: 'CEO Managed · Flagship',
      careDesc: 'Managed directly by you.',
      invoicePlan: 'CEO Managed · Flagship',
      invoiceAmount: '—',
      updates: [
        { title: 'Portfolio gallery refreshed', sub: 'New project photos optimized for mobile', date: 'Today' },
        { title: 'Google Business synced', sub: 'Latest projects & hours published', date: '15 Dec' },
        { title: 'Monthly bug & error scan', sub: '0 broken links · 0 console errors', date: '10 Dec' }
      ]
    },
    ceo: {
      greeting: 'Hello Ali',
      status: '2 previews ready to publish',
      domain: 'blackdiamond.ae',
      editPages: [
        { label: 'Home', url: 'https://blackdiamond.ae/#home' },
        { label: 'About Us', url: 'https://blackdiamond.ae/#about-us' },
        { label: 'Services', url: 'https://blackdiamond.ae/#services' },
        { label: 'Vision', url: 'https://blackdiamond.ae/#vision-and-mission' },
        { label: 'Gallery', url: 'https://blackdiamond.ae/#gallery' },
        { label: 'Blog', url: 'https://blackdiamond.ae/#blog' },
        { label: 'Contact Us', url: 'https://blackdiamond.ae/#contact-us' }
      ],
      email: 'admin@webs.ae',
      pass: 'Unlocked after private client login',
      logo: './assets/black-diamond-logo.svg',
      invertOnLight: false,
      subscribed: true,
      leads: '67',
      visits: '3,130',
      uptime: '99.9%',
      growth: '+16.4%',
      wa: '48',
      calls: '19',
      previewTitle: 'Awtar & Black Diamond staging queue',
      updates: [
        { title: 'Awtar Music Institute approved', sub: 'Client approved · ready for your GO', date: 'Today' },
        { title: 'Black Diamond showcase staged', sub: 'Photo swap built · awaiting your GO', date: 'Today' },
        { title: 'All 3 client backups verified', sub: 'Daily snapshots stored safely', date: '04:00 AM' }
      ]
    }
  };

  // Brand palette follows the client view; the only user choice is Light / Dark (webs_mode).
  let currentTheme = 'crimson';
  let currentMode = 'light';
  try { currentMode = localStorage.getItem('webs_mode') === 'dark' ? 'dark' : 'light'; } catch (e) {}
  let currentClient = localStorage.getItem('webs_client') || 'awtar';
  if (!CLIENTS[currentClient]) currentClient = 'awtar';
  if (LOCKED) {
    currentClient = LOCKED.client;
    currentTheme = LOCKED.theme;
  }
  let passVisible = false;
  let ceoSupportPreviewLocked = false;
  const SUPPORT_WA = 'https://wa.me/971542779840?text=Hello%20Ali%2C%20I%20need%20support%20for%20my%20website.';
  const LOCK_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-3)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  let CHAT_ICON = '';

  function esc(t) { return String(t).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])); }
  function prettyUrl(u) { return u.replace(/^https?:\/\//, '').replace(/\/$/, ''); }
  function selectedEditPage() {
    const pages = CLIENTS[currentClient].editPages || [];
    const active = document.querySelector('#page-pills .choice-pill.active');
    const i = active ? Number(active.dataset.idx) : 0;
    return pages[i] || pages[0] || { label: 'Home', url: 'https://' + CLIENTS[currentClient].domain + '/' };
  }
  function updateEditTarget() {
    const t = $('edit-target');
    if (!t) return;
    const p = selectedEditPage();
    t.innerHTML = 'Target: <a href="' + esc(p.url) + '" target="_blank" rel="noopener" style="color:var(--accent-strong);text-decoration:underline;text-underline-offset:3px">' + esc(prettyUrl(p.url)) + ' ↗</a>';
  }
  function renderEditPages(c) {
    const row = $('page-pills');
    if (!row) return;
    const pages = c.editPages || [];
    row.innerHTML = pages.map((p, i) =>
      '<button class="choice-pill' + (i === 0 ? ' active' : '') + '" type="button" data-idx="' + i + '" data-page="' + esc(p.label) + '" data-url="' + esc(p.url) + '">' + esc(p.label) + '</button>'
    ).join('');
    updateEditTarget();
  }

  function supportUnlocked() {
    if (currentClient === 'ceo' && ceoSupportPreviewLocked) return false;
    return CLIENTS[currentClient].subscribed !== false;
  }

  function renderSupport() {
    const a = $('home-wa-support');
    const open = supportUnlocked();
    a.classList.toggle('locked', !open);
    a.querySelector('svg').outerHTML = open ? CHAT_ICON : LOCK_ICON;
    $('support-sub').textContent = open ? 'Subscribers · Active Plan' : 'Care Plan Required';
    if (open) {
      a.setAttribute('href', SUPPORT_WA);
      a.setAttribute('target', '_blank');
    } else {
      a.setAttribute('href', '#');
      a.removeAttribute('target');
    }
    const prev = $('ceo-support-preview');
    if (prev) prev.style.display = (!LOCKED && currentClient === 'ceo') ? 'block' : 'none';
  }
  let loaderTimer = null;

  const $ = (id) => document.getElementById(id);
  CHAT_ICON = $('home-wa-support').querySelector('svg').outerHTML;

  function showToast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2400);
  }

  function applyTheme(theme) {
    if (!THEME_COLORS[theme]) theme = 'crimson';
    currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    applyMode(currentMode);
  }

  function applyMode(mode) {
    currentMode = mode === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-mode', currentMode);
    $('meta-theme-color').setAttribute('content', currentMode === 'dark' ? '#0E1014' : (THEME_COLORS[currentTheme] || '#F6F7F9'));
    try { localStorage.setItem('webs_mode', currentMode); } catch (e) {}
    document.querySelectorAll('[data-set-mode]').forEach((btn) => {
      const on = btn.dataset.setMode === currentMode;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  document.querySelectorAll('[data-set-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.setMode === currentMode) return;
      applyMode(btn.dataset.setMode);
    });
  });
  window.addEventListener('storage', (e) => {
    if (e.key === 'webs_mode') applyMode(e.newValue);
  });

  function applyClient(key) {
    if (!CLIENTS[key]) key = 'awtar';
    currentClient = key;
    if (!LOCKED) localStorage.setItem('webs_client', key);
    const c = CLIENTS[key];

    updateGreeting();
    updateSiteLinks();
    if ($('side-client-name')) $('side-client-name').textContent = (c.name || ({ bd: 'Black Diamond', awtar: 'Awtar Music Institute', ceo: 'CEO Mode' }[key] || '')) + ' · ' + c.domain;
    $('status-text').textContent = c.status;
    $('status-dot').classList.toggle('warn', key === 'ceo');

    const logo = $('client-logo');
    logo.src = c.logo;
    logo.classList.toggle('invert-light', c.invertOnLight);
    logo.classList.toggle('gb-logo', key === 'gb');
    logo.classList.toggle('bd-logo', key === 'bd' || key === 'ceo');
    logo.alt = c.name || 'Client logo';
    $('care-plan-name').innerHTML = c.careName || '01 Standard · <span class="num">AED 975</span>/mo';
    if ($('invoice-plan')) {
      $('invoice-plan').textContent = c.invoicePlan || 'Standard Care Plan · Monthly';
      $('invoice-amount').textContent = c.invoiceAmount || 'AED 975';
    }
    $('care-plan-desc').innerHTML = c.careDesc || 'Next invoice due <span class="num">1 Jan 2027</span> · Friday support, <span class="num">9 AM – 5 PM</span>.';

    $('home-domain').textContent = c.domain;
    $('home-growth').textContent = c.growth;
    $('m-leads').textContent = c.leads;
    $('m-visits').textContent = c.visits;
    $('m-uptime').textContent = c.uptime;
    $('edits-domain-sub').textContent = c.domain;
    renderEditPages(c);
    if ($('preview-title')) $('preview-title').textContent = c.previewTitle;
    $('win-wa').textContent = c.wa;
    $('win-calls').textContent = c.calls;
    $('win-visits').textContent = c.visits;
    $('vault-domain').textContent = c.domain;
    $('vault-email').textContent = c.email;
    passVisible = false;
    $('vault-pass').textContent = '••••••••••••';
    $('toggle-pass-btn').textContent = 'Reveal Password';

    if ($('ceo-home-banner')) $('ceo-home-banner').style.display = key === 'ceo' ? 'block' : 'none';
    if ($('ceo-queue-section')) $('ceo-queue-section').style.display = key === 'ceo' ? '' : 'none';
    $('vault-tab-label').textContent = key === 'ceo' ? 'CEO GO' : 'Vault';
    document.querySelectorAll('.side-vault-label').forEach((el) => { el.textContent = key === 'ceo' ? 'CEO GO' : 'Vault'; });
    renderSupport();

    $('home-updates').innerHTML = c.updates.map((u) =>
      '<div class="timeline-item">' +
        '<div><div class="timeline-title">' + u.title + '</div><div class="timeline-sub">' + u.sub + '</div></div>' +
        '<span class="num timeline-date">' + u.date + '</span>' +
      '</div>'
    ).join('');

    document.querySelectorAll('[data-set-client]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.setClient === key);
    });
  }

  function switchTab(tab) {
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    const target = $('screen-' + tab);
    if (target) target.classList.add('active');
    document.querySelectorAll('.tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tab);
    });
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function openSheet(id) {
    const el = $(id);
    if (el) el.classList.add('open');
  }

  function closeAllSheets() {
    document.querySelectorAll('.sheet-backdrop').forEach((s) => s.classList.remove('open'));
  }

  // Unified Loading Screen: live typing (~2.6s) -> "Welcome" hold 2s -> smooth fade
  let loaderTimers = [];
  const loaderCard = document.querySelector('#loader .code-card');
  const loaderSource = loaderCard ? loaderCard.cloneNode(true) : null;

  function loaderClearTimers() {
    loaderTimers.forEach((t) => { clearTimeout(t); clearInterval(t); });
    loaderTimers = [];
  }

  function loaderFlatten(root) {
    const chars = [];
    (function walk(node, cls) {
      node.childNodes.forEach((n) => {
        if (n.nodeType === 3) {
          Array.from(n.nodeValue).forEach((ch) => chars.push({ ch, cls }));
        } else if (n.nodeType === 1) {
          walk(n, n.className || cls);
        }
      });
    })(root, '');
    return chars;
  }

  function loaderRender(chars, n, caret) {
    loaderCard.textContent = '';
    let i = 0;
    while (i < n) {
      const cls = chars[i].cls;
      let s = '';
      while (i < n && chars[i].cls === cls) { s += chars[i].ch; i++; }
      if (cls) {
        const sp = document.createElement('span');
        sp.className = cls;
        sp.textContent = s;
        loaderCard.appendChild(sp);
      } else {
        loaderCard.appendChild(document.createTextNode(s));
      }
    }
    if (caret) loaderCard.appendChild(caret);
  }

  function runLoader() {
    const loader = $('loader');
    const fill = $('loader-fill');
    const welcome = $('loader-welcome');
    loaderClearTimers();
    loader.classList.remove('hidden', 'fade-out', 'typing-done');
    welcome.classList.remove('show');
    fill.style.width = '0%';

    const chars = loaderFlatten(loaderSource);
    const caret = document.createElement('span');
    caret.className = 'loader-caret';
    caret.setAttribute('aria-hidden', 'true');
    const typeDuration = 2600;
    const start = performance.now();
    let done = false;

    function fadeOut() {
      if (done) return;
      done = true;
      loaderClearTimers();
      loader.classList.add('fade-out');
      loaderTimers.push(setTimeout(() => loader.classList.add('hidden'), 580));
    }

    // Click / tap anywhere skips immediately
    loader.onclick = fadeOut;

    loaderRender(chars, 0, caret);
    const typer = setInterval(() => {
      const p = Math.min(1, (performance.now() - start) / typeDuration);
      const n = Math.round(p * chars.length);
      loaderRender(chars, n, caret);
      fill.style.width = Math.round(p * 100) + '%';
      if (p >= 1) {
        clearInterval(typer);
        loader.classList.add('typing-done');
        welcome.classList.add('show');
        loaderTimers.push(setTimeout(fadeOut, 2000));
      }
    }, 24);
    loaderTimers.push(typer);
  }

  // Live time-of-day greeting (user's local clock)
  const GREET_NAMES = { bd: 'Hassan', awtar: 'Ameer', gb: 'Ali', ceo: 'Ali' };

  function timeGreeting(date) {
    const h = (date || new Date()).getHours();
    if (h >= 5 && h < 12) return 'Good morning';
    if (h >= 12 && h < 17) return 'Good afternoon';
    if (h >= 17 && h < 22) return 'Good evening';
    return 'Welcome back';
  }

  function updateGreeting() {
    const el = $('greeting');
    if (!el) return;
    const name = GREET_NAMES[currentClient] || 'there';
    const text = timeGreeting() + ', ' + name;
    if (el.textContent !== text) el.textContent = text;
  }

  setInterval(updateGreeting, 60000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') updateGreeting();
  });
  window.addEventListener('focus', updateGreeting);

  // Client logo opens the client's live website
  const LIVE_SITES = {
    awtar: 'https://awtarmusic.ae/',
    bd: 'https://blackdiamond.ae/',
    gb: 'https://goldenballoon.ae/',
    ceo: 'https://blackdiamond.ae/'
  };

  function updateSiteLinks() {
    const url = LIVE_SITES[currentClient] || LIVE_SITES.awtar;
    ['client-logo-link', 'side-logo-link'].forEach((id) => {
      const a = $(id);
      if (a) a.href = url;
    });
  }

  // Wire Navigation
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  document.querySelectorAll('[data-go-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.goTab));
  });

  // Switcher & Drawers
  if (LOCKED) {
    // Client portal: no switcher pill, no switcher sheet, no CEO queue.
    const pill = $('open-switcher');
    if (pill) { pill.style.display = 'none'; pill.disabled = true; pill.remove(); }
    const sheet = $('switcher-sheet');
    if (sheet) sheet.remove();
    const q = $('ceo-queue-section');
    if (q) q.remove();
    const banner = $('ceo-home-banner');
    if (banner) banner.remove();
    if (LOCKED.client !== 'gb') {
      // Golden Balloon must not appear anywhere for Awtar / Black Diamond.
      document.querySelectorAll('[data-ceo-item="gb"], [data-set-client="gb"]').forEach((el) => el.remove());
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const hits = [];
      while (walker.nextNode()) {
        if (/golden\s*balloon|goldenballoon/i.test(walker.currentNode.nodeValue)) hits.push(walker.currentNode);
      }
      hits.forEach((n) => { const el = n.parentElement; if (el) el.remove(); });
      document.querySelectorAll('img[src*="gb-logo"], img[alt*="Golden Balloon"]').forEach((el) => el.remove());
    }
    document.documentElement.setAttribute('data-portal', portalParam);
  } else {
    $('open-switcher').addEventListener('click', () => openSheet('switcher-sheet'));
  }

  document.querySelectorAll('[data-open-sheet]').forEach((el) => {
    el.addEventListener('click', () => openSheet('sheet-' + el.dataset.openSheet));
    if (el.classList.contains('pkg-card')) {
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSheet('sheet-' + el.dataset.openSheet); }
      });
    }
  });
  document.querySelectorAll('[data-close-sheet]').forEach((btn) => {
    btn.addEventListener('click', closeAllSheets);
  });
  document.querySelectorAll('.sheet-backdrop').forEach((bd) => {
    bd.addEventListener('click', (e) => {
      if (e.target === bd) closeAllSheets();
    });
  });

  document.querySelectorAll('[data-set-client]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (LOCKED) return;
      applyClient(btn.dataset.setClient);
      const t = CLIENT_THEME[btn.dataset.setClient];
      if (t) applyTheme(t);
      showToast('Switched view');
    });
  });

  async function hardRefreshApp(btn) {
    if (btn) btn.classList.add('spinning');
    showToast('Refreshing Webs...');
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update().catch(() => {})));
      }
    } catch (e) {}
    const u = new URL(location.href);
    u.searchParams.set('_r', Date.now().toString(36));
    location.replace(u.toString());
  }
  if ($('refresh-app-btn')) $('refresh-app-btn').addEventListener('click', () => hardRefreshApp($('refresh-app-btn')));
  if ($('drawer-refresh-btn')) $('drawer-refresh-btn').addEventListener('click', () => hardRefreshApp($('drawer-refresh-btn')));

  // Edits & Approvals segmented control

  $('page-pills').addEventListener('click', (e) => {
    const pill = e.target.closest('.choice-pill');
    if (!pill) return;
    document.querySelectorAll('#page-pills .choice-pill').forEach((p) => p.classList.toggle('active', p === pill));
    updateEditTarget();
  });

  $('photo-input').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    $('photo-label').textContent = f ? 'Photo attached ✓' : 'Add photo';
    if (f) showToast('Photo attached');
  });

  $('send-edit-btn').addEventListener('click', () => {
    const p = selectedEditPage();
    const page = p.label;
    const c = CLIENTS[currentClient];
    const clientName = c.name || ({ bd: 'Black Diamond', awtar: 'Awtar Music Institute', ceo: 'CEO Mode' }[currentClient] || c.domain);
    const note = $('edit-note').value.trim() || 'Requested standard update';
    const photo = $('photo-input').files && $('photo-input').files.length > 0;
    let text = 'Webs — Edit Request\nClient: ' + clientName + '\nPage: ' + page + '\nLink: ' + p.url + '\nRequest: ' + note;
    if (photo) text += '\n(Photo ready to attach in WhatsApp)';
    const waUrl = 'https://wa.me/971542779840?text=' + encodeURIComponent(text);
    $('send-edit-btn').dataset.waUrl = waUrl;
    $('req-status-badge').textContent = 'Sent · Working on it';
    if ($('edit-sent-summary')) $('edit-sent-summary').textContent = 'Request: ' + page + ' · ' + prettyUrl(p.url);
    showToast('Opening WhatsApp to send your request');
    window.open(waUrl, '_blank', 'noopener');
  });



  // Payment Copy buttons
  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast(label);
  }

  $('copy-iban-btn').addEventListener('click', () => {
    copyText('AE96 •••• •••• •••• 66001', 'IBAN copied ✓');
  });

  if ($('copy-all-bank-btn')) $('copy-all-bank-btn').addEventListener('click', () => {
    const all = [
      'Bank: Sharjah Islamic Bank',
      'Account Name: ALI FAHED M B',
      'Account Number: •••••••66001',
      'IBAN: AE96 •••• •••• •••• 66001',
      'SWIFT: NBSHAEASXXX',
      'Currency: AED'
    ].join('\n');
    copyText(all, 'All bank details copied ✓');
  });

  // Vault buttons
  $('toggle-pass-btn').addEventListener('click', () => {
    passVisible = !passVisible;
    $('vault-pass').textContent = passVisible ? CLIENTS[currentClient].pass : '••••••••••••';
    $('toggle-pass-btn').textContent = passVisible ? 'Hide Password' : 'Reveal Password';
  });

  $('copy-pass-btn').addEventListener('click', () => {
    const c = CLIENTS[currentClient];
    copyText('Email: ' + c.email + ' | Password: ' + c.pass, 'Email login copied ✓');
  });

  $('download-backup-btn').addEventListener('click', () => {
    showToast('Backup snapshot prepared ✓');
  });

  // CEO GO Queue buttons
  let pendingCeo = 2;
  document.querySelectorAll('[data-preview-site]').forEach((btn) => {
    btn.addEventListener('click', () => showToast('Opening staging preview: ' + btn.dataset.previewSite));
  });

  document.querySelectorAll('[data-publish-site]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.publishSite;
      const badge = $('ceo-badge-' + id);
      if (btn.disabled) return;
      btn.disabled = true;
      btn.textContent = 'Published Live ✓';
      if (badge) {
        badge.textContent = 'Live now';
        badge.classList.add('ok');
      }
      pendingCeo = Math.max(0, pendingCeo - 1);
      if ($('ceo-pending-count')) $('ceo-pending-count').textContent = String(pendingCeo);
      if (currentClient === 'ceo') {
        $('status-text').textContent = pendingCeo === 0 ? 'All sites published & live' : pendingCeo + ' preview ready to publish';
      }
      showToast('Published live ✓');
    });
  });

  // Disable double-tap, pinch and gesture zoom (native-app feel) without blocking taps or scrolling
  ['gesturestart', 'gesturechange', 'gestureend'].forEach((evt) => {
    document.addEventListener(evt, (e) => e.preventDefault(), { passive: false });
  });
  document.addEventListener('dblclick', (e) => e.preventDefault(), { passive: false });
  let lastTouchEnd = 0;
  document.addEventListener('touchend', (e) => {
    const now = Date.now();
    if (now - lastTouchEnd <= 300 && e.cancelable) {
      const t = e.target;
      const editable = t && t.closest && t.closest('input, textarea, select, [contenteditable="true"]');
      if (!editable) e.preventDefault();
    }
    lastTouchEnd = now;
  }, { passive: false });
  document.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches.length > 1 && e.cancelable) e.preventDefault();
  }, { passive: false });

  $('home-wa-support').addEventListener('click', (e) => {
    if (!supportUnlocked()) {
      e.preventDefault();
      openSheet('sheet-support-locked');
    }
  });
  $('support-view-plans').addEventListener('click', () => {
    closeAllSheets();
    switchTab('packages');
  });
  document.querySelectorAll('[data-support-preview]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (LOCKED) return;
      ceoSupportPreviewLocked = btn.dataset.supportPreview === 'off';
      document.querySelectorAll('[data-support-preview]').forEach((b) => b.classList.toggle('active', b === btn));
      renderSupport();
      showToast(ceoSupportPreviewLocked ? 'Preview: not subscribed' : 'Preview: subscribed client');
    });
  });

  // Register Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // Desktop sidebar (>= 900px): mirror the bottom tab bar; move Light/Dark toggle + CEO View switcher into the sidebar.
  (function setupDesktopSidebar() {
    const sideNav = $('side-nav');
    const tabbar = document.querySelector('.tabbar');
    if (sideNav && tabbar) {
      tabbar.querySelectorAll('.tab-btn').forEach((btn) => {
        const clone = btn.cloneNode(true);
        clone.classList.add('side-link');
        const lbl = clone.querySelector('#vault-tab-label');
        if (lbl) { lbl.removeAttribute('id'); lbl.classList.add('side-vault-label'); }
        sideNav.appendChild(clone);
      });
      sideNav.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
      });
    }
    const mq = window.matchMedia('(min-width: 900px)');
    const place = () => {
      const toggle = $('mode-toggle');
      const pill = $('open-switcher');
      const right = document.querySelector('.topbar-right');
      const slot = $('side-controls');
      if (mq.matches) {
        if (toggle && slot) slot.appendChild(toggle);
        if (pill && slot) slot.appendChild(pill);
      } else if (right) {
        if (toggle) right.insertBefore(toggle, pill && pill.parentElement === right ? pill : null);
        if (pill) right.appendChild(pill);
      }
    };
    place();
    if (mq.addEventListener) mq.addEventListener('change', place); else mq.addListener(place);
  })();

  // Init
  applyClient(currentClient);
  applyTheme(LOCKED ? LOCKED.theme : (CLIENT_THEME[currentClient] || 'crimson'));
  applyMode(currentMode);
  runLoader();
})();
