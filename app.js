(() => {
  const tr = (s, vars) => (window.websT ? window.websT(s, vars) : s);
  // webs-v30: client-facing support routing. Change the number or email here only.
  const WEBS_SUPPORT_CONFIG = {
    whatsappNumber: '971508850506',
    whatsappDisplay: '+971 50 885 0506',
    // FormSubmit inbox. Visible address is displayEmail.
    email: 'info@bywebs.co',
    displayEmail: 'info@bywebs.co',
    staffEmail: 'farah@bywebs.co',
    label: 'Webs Customer Service'
  };

  function supportWaUrl(message) {
    const text = message || ('Hello ' + WEBS_SUPPORT_CONFIG.label + ', I need support for my website.');
    return 'https://wa.me/' + WEBS_SUPPORT_CONFIG.whatsappNumber + '?text=' + encodeURIComponent(text);
  }

  function applySupportLinks() {
    const cfg = WEBS_SUPPORT_CONFIG;
    document.querySelectorAll('a[href*="wa.me/"]').forEach((a) => {
      const raw = a.getAttribute('href') || '';
      let msg = '';
      const q = raw.split('?')[1] || '';
      q.split('&').forEach((part) => {
        const eq = part.indexOf('=');
        if (eq < 0) return;
        if (part.slice(0, eq) !== 'text') return;
        try { msg = decodeURIComponent(part.slice(eq + 1).replace(/\+/g, ' ')); } catch (e) { msg = ''; }
      });
      if (/\bAli\b/.test(msg)) msg = msg.replace(/\bAli\b/g, cfg.label);
      if (!msg) msg = 'Hello ' + cfg.label + ', I need support for my website.';
      a.href = supportWaUrl(msg);
    });
    document.querySelectorAll('[data-support-phone]').forEach((el) => { el.textContent = cfg.whatsappDisplay; });
    document.querySelectorAll('[data-support-email]').forEach((el) => { el.textContent = cfg.displayEmail; });
    document.querySelectorAll('[data-support-label]').forEach((el) => { el.textContent = cfg.label; });
  }

  function notifySupport(subject, fields) {
    try {
      const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), 8000) : null;
      return fetch('https://formsubmit.co/ajax/' + encodeURIComponent(WEBS_SUPPORT_CONFIG.email), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        signal: ctrl ? ctrl.signal : undefined,
        body: JSON.stringify(Object.assign({
          _subject: subject,
          _template: 'table',
          _captcha: 'false'
        }, fields || {}))
      }).then((r) => {
        if (timer) clearTimeout(timer);
        return !!(r && r.ok);
      }).catch(() => {
        if (timer) clearTimeout(timer);
        return false;
      });
    } catch (e) {
      return Promise.resolve(false);
    }
  }

  const THEME_COLORS = {
    obsidian: '#F6F5F2',
    navy: '#F6F5F2',
    ivory: '#F6F5F2',
    crimson: '#F6F5F2',
    'navy-gold': '#F6F5F2'
  };

  const CLIENT_THEME = { bd: 'obsidian', awtar: 'crimson', gb: 'navy-gold', ceo: 'ivory' };

  // Client portals always require a real signed-in session. URL query params never unlock access.
  const LOCKED = null;
  let activeSession = null;
  function isClientLocked() {
    return Boolean(activeSession && activeSession.locked);
  }
  function isStaffSession() {
    return !!(activeSession && activeSession.role === 'staff');
  }
  function isCeoMaster() {
    return !!(activeSession && activeSession.role === 'ceo' && !activeSession.locked);
  }
  let ceoPreviewView = 'ceo';
  function isEmployeeSession() {
    if (activeSession && activeSession.role === 'employee') return true;
    return isCeoMaster() && ceoPreviewView === 'employee';
  }
  function isTeamLimited() {
    if (isCeoMaster()) return false;
    return isEmployeeSession() && activeSession && !activeSession.allowBilling;
  }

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
      pass: '',
      logo: './assets/black-diamond-logo.svg',
      invertOnLight: false,
      subscribed: false,
      careName: 'Paused',
      careDesc: 'Care Plan Paused · Direct Support is available once the plan is active again.',
      invoicePlan: 'Care Plan Paused',
      previewTitle: 'Services showcase photo swap',
      updates: [
        { title: 'SSL & edge CDN verified', sub: 'Automated weekly speed audit passed (98/100)', date: 'Today' },
        { title: 'Services showcase updated', sub: 'High-resolution mobile images optimized', date: '15 Dec' },
        { title: 'Google Business synced', sub: 'Holiday working hours published', date: '11 Dec' }
      ]
    },
    awtar: {
      greeting: 'Hello Amir',
      status: 'All systems running smoothly',
      domain: 'awtarmusic.ae',
      editPages: [
        { label: 'Home', url: 'https://awtarmusic.ae/' },
        { label: 'Instruments', url: 'https://awtarmusic.ae/instruments' },
        { label: 'Classes', url: 'https://awtarmusic.ae/classes' },
        { label: 'Our Teachers', url: 'https://awtarmusic.ae/teachers' },
        { label: 'About Us', url: 'https://awtarmusic.ae/about' },
        { label: 'Contact Us', url: 'https://awtarmusic.ae/contact' }
      ],
      email: 'info@awtarmusic.ae',
      pass: '',
      name: 'Awtar Music Institute',
      logo: './assets/awtar-emblem.png?v=40',
      invertOnLight: false,
      subscribed: true,
      planKey: 'addup',
      trialStart: '2026-12-18',
      trialEnd: '2026-12-25',
      careName: 'Add Up · <span class="num">AED 3,000</span>',
      invoicePlan: 'Add Up · AED 3,000',
      invoiceAmount: 'AED 3,000',
      invoiceStatus: 'Active',
      previewTitle: 'Piano class fees & homepage banner',
      updates: [
        { title: 'Piano courses page preview ready', sub: 'Waiting for your one-tap approval in Edits', date: 'Today' },
        { title: 'WhatsApp inquiry button speed', sub: 'Instant tap-to-chat verified on iOS & Android', date: '14 Dec' },
        { title: 'Monthly bug & error scan', sub: '0 broken links · 0 console errors', date: '10 Dec' }
      ]
    },
    gb: {
      greeting: 'Hello Golden Balloon',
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
      pass: '',
      logo: './assets/gb-logo.png',
      invertOnLight: false,
      subscribed: true,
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
      email: 'info@bywebs.co',
      pass: '',
      logo: './assets/black-diamond-logo.svg',
      invertOnLight: false,
      subscribed: true,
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
  let passVisible = false;
  let ceoSupportPreviewLocked = false;
  let ceoTrialPreviewLocked = false;

  const PLAN_DELIVERABLES = {
    addup: [
      'Existing website redesign & mobile/desktop layout polish',
      'Full IT setup: domain, DNS, business email & SSL security',
      'Managed cloud hosting & daily automated site backups',
      '7-Day Complimentary Care & Edits Trial (Dec 18 – Dec 25, 2026)',
      'Priority Direct Support via WhatsApp & Webs Portal'
    ],
    paused: [
      'Live website uptime & SSL certificate monitoring',
      'Full Ownership Vault & downloadable site backup access',
      'Resume Monthly Care anytime to unlock Edits & Direct Support'
    ],
    flagship: [
      'Managed website, cloud hosting, SSL & daily automated backups',
      'Unlimited edits, staging previews & one-tap CEO GO publishing',
      'Google Business sync, lead tracking & multi-client portal control'
    ],
    standard: [
      'Managed hosting, SSL renewal & daily automated backups',
      'Essential technical care, uptime & security monitoring',
      'Dedicated Friday support (9 AM – 5 PM)'
    ]
  };

  function getTrialState(c) {
    if (!c || !c.trialEnd) return null;
    const end = new Date(c.trialEnd + 'T23:59:59+04:00');
    const now = new Date();
    const hoursLeft = (end.getTime() - now.getTime()) / (3600 * 1000);
    const expired = hoursLeft <= 0;
    const daysLeft = expired ? 0 : Math.max(1, Math.ceil(hoursLeft / 24));
    return {
      expired: expired,
      daysLeft: daysLeft,
      label: expired ? 'Care Trial Ended · Dec 25, 2026' : (daysLeft + ' ' + (daysLeft === 1 ? 'day' : 'days') + ' left · Ends Dec 25, 2026')
    };
  }

  function isTrialLocked() {
    if (currentClient === 'ceo' && ceoTrialPreviewLocked) return true;
    const c = CLIENTS[currentClient];
    if (!c || !c.trialEnd) return false;
    if (ceoTrialPreviewLocked) return true;
    const ts = getTrialState(c);
    return !!(ts && ts.expired);
  }
  const SUPPORT_WA = supportWaUrl('Hello ' + WEBS_SUPPORT_CONFIG.label + ', I need support for my website.');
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
    const c = CLIENTS[currentClient] || {};
    if (c.isOnboarding) return true;
    if (isTrialLocked()) return false;
    return c.subscribed !== false;
  }

  function renderSupport() {
    const a = $('home-wa-support');
    const c = CLIENTS[currentClient] || {};
    const open = supportUnlocked();
    a.classList.toggle('locked', !open);
    a.querySelector('svg').outerHTML = open ? CHAT_ICON : LOCK_ICON;
    $('support-sub').textContent = tr(c.isOnboarding ? 'Onboarding · Direct WhatsApp' : (open ? 'Subscribers · Active Plan' : 'Care Plan Required'));
    if (open) {
      a.setAttribute('href', SUPPORT_WA);
      a.setAttribute('target', '_blank');
    } else {
      a.setAttribute('href', '#');
      a.removeAttribute('target');
    }
    const locked = isClientLocked();
    const staff = isStaffSession();
    const prev = $('ceo-support-preview');
    if (prev) prev.style.display = (!locked && !staff && currentClient === 'ceo') ? 'block' : 'none';
    const tPrev = $('ceo-trial-preview');
    if (tPrev) tPrev.style.display = (!locked && !staff && (currentClient === 'ceo' || currentClient === 'awtar')) ? 'block' : 'none';
  }

  const $ = (id) => document.getElementById(id);
  CHAT_ICON = $('home-wa-support').querySelector('svg').outerHTML;

  function showToast(msg) {
    const t = $('toast');
    t.textContent = tr(msg);
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2500);
  }
  if ($('toast')) {
    $('toast').addEventListener('click', () => {
      const t = $('toast');
      clearTimeout(t._timer);
      t.classList.remove('show');
    });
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
    const authOn = document.body && document.body.classList.contains('auth-active');
    $('meta-theme-color').setAttribute('content', authOn
      ? (currentMode === 'dark' ? '#0E1014' : (THEME_COLORS[currentTheme] || '#F7F5F0'))
      : (currentMode === 'dark' ? '#1C1C1E' : '#F5F5F7'));
    try { localStorage.setItem('webs_mode', currentMode); } catch (e) {}
    if (window.websPaintSplashMarks) window.websPaintSplashMarks(currentMode);
    const bdLogo = $('client-logo');
    if (bdLogo && CLIENTS[currentClient] && !authOn && bdLogo.getAttribute('src')) {
      bdLogo.src = bdLogoSrc(CLIENTS[currentClient].logo);
    }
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
  document.querySelectorAll('[data-toggle-mode]').forEach((btn) => {
    btn.addEventListener('click', () => applyMode(currentMode === 'dark' ? 'light' : 'dark'));
  });
  if ($('brand-home')) $('brand-home').addEventListener('click', () => switchTab('home'));
  window.addEventListener('storage', (e) => {
    if (e.key === 'webs_mode') applyMode(e.newValue);
  });

  function bdLogoSrc(src) {
    if (src && src.indexOf('black-diamond-logo') !== -1) return './assets/black-diamond-logo-dark.svg';
    return src;
  }


  // ===================== webs-v25: 100% real organic analytics + live HTTP/SSL =====================
  // Verified snapshot (Google Search Console + live HTTP/SSL checks, 18 Dec 2026, 6:00 PM UTC+4).
  // Used only if ./data/live-metrics.json cannot be loaded, so offline opens still show the same real data.
  const LIVE_METRICS_SNAPSHOT = {"updatedAt":"2026-12-18T18:00:45+04:00","timezone":"Asia/Dubai (UTC+4)","source":{"searchConsole":"Google Search Console API via connected account, dataState=all","uptime":"curl from the production box, 3 samples per host, median TTFB","ssl":"openssl s_client"},"gscPropertiesFound":[{"siteUrl":"sc-domain:goldenballoon.ae","permissionLevel":"siteOwner"},{"siteUrl":"https://goldenballoon.ae/","permissionLevel":"siteOwner"}],"gscDateNote":"Search Console dates are Pacific Time. Data through 2026-12-16 is complete; metadata.firstIncompleteDate is 2026-12-17, so 17 and 18 Dec are partial and excluded from the 28-day comparison. Primary window = last 28 complete days (19 Nov-16 Dec 2026) vs previous 28 days (22 Oct-18 Nov 2026).","clients":{"awtarmusic":{"client":"Awtar","domainsChecked":["awtarmusic.ae"],"gsc":{"connected":false,"note":"awtarmusic.ae is not a property in the connected Search Console account. No search numbers are reported."},"live":{"awtarmusic.ae":{"url":"https://awtarmusic.ae/","httpStatus":200,"finalUrl":"https://awtarmusic.ae/","reachable":true,"ttfbMsMedian":184,"totalMsMedian":185,"samples":[{"exit":0,"status":200,"finalUrl":"https://awtarmusic.ae/","ttfbMs":192,"totalMs":192,"error":null},{"exit":0,"status":200,"finalUrl":"https://awtarmusic.ae/","ttfbMs":176,"totalMs":176,"error":null},{"exit":0,"status":200,"finalUrl":"https://awtarmusic.ae/","ttfbMs":184,"totalMs":185,"error":null}],"ssl":{"raw_ok":true,"notAfterGMT":"Feb 15 20:04:24 2027 GMT","notBeforeGMT":"Dec 17 21:04:25 2026 GMT","issuer":"C=US, O=Google Trust Services, CN=WE1","subject":"CN=awtarmusic.ae","san":["awtarmusic.ae"],"expiresAtUTC":"2027-02-15T20:04:24Z","expiresAtDubai":"2027-02-16T00:04:24+04:00","daysRemaining":59,"coversHostname":true},"sslValidForHost":true}}},"blackdiamond":{"client":"Black Diamond","domainsChecked":["blackdiamond.ae"],"gsc":{"connected":false,"note":"blackdiamond.ae is not a property in the connected Search Console account. No search numbers are reported."},"live":{"blackdiamond.ae":{"url":"https://blackdiamond.ae/","httpStatus":200,"finalUrl":"https://blackdiamond.ae/","reachable":true,"ttfbMsMedian":1590,"totalMsMedian":2053,"samples":[{"exit":0,"status":200,"finalUrl":"https://blackdiamond.ae/","ttfbMs":2125,"totalMs":2865,"error":null},{"exit":0,"status":200,"finalUrl":"https://blackdiamond.ae/","ttfbMs":1590,"totalMs":2053,"error":null},{"exit":0,"status":200,"finalUrl":"https://blackdiamond.ae/","ttfbMs":1089,"totalMs":1497,"error":null}],"ssl":{"raw_ok":true,"notAfterGMT":"Jan 31 12:56:16 2027 GMT","notBeforeGMT":"Nov  2 12:56:17 2026 GMT","issuer":"C=US, O=Let's Encrypt, CN=YE2","subject":"CN=blackdiamond.ae","san":["blackdiamond.ae","www.blackdiamond.ae"],"expiresAtUTC":"2027-01-31T12:56:16Z","expiresAtDubai":"2027-01-31T16:56:16+04:00","daysRemaining":43,"coversHostname":true},"sslValidForHost":true}}},"goldenballoon":{"client":"Golden Balloon","domainsChecked":["goldenballoon.ae"],"gsc":{"connected":true,"primaryProperty":"sc-domain:goldenballoon.ae","alsoPresent":"https://goldenballoon.ae/","last28Days":{"startDate":"2026-11-19","endDate":"2026-12-16","clicks":101,"impressions":4739,"ctr":0.021313,"position":18.69},"previous28DaysDomainProperty":{"startDate":"2026-10-22","endDate":"2026-11-18","clicks":61,"impressions":1255,"ctr":0.048606,"position":18.38},"previous28DaysUrlPrefixProperty":{"startDate":"2026-10-22","endDate":"2026-11-18","clicks":42,"impressions":1245,"ctr":0.033735,"position":18.51},"changeVsPrevious28Days":{"basis":"sc-domain:goldenballoon.ae","clicksPct":65.6,"impressionsPct":277.6,"ctrPct":-56.2,"positionChange":0.31},"changeVsPrevious28DaysUrlPrefixNote":{"basis":"https://goldenballoon.ae/ previous period had 42 clicks (domain property previous period had 61). Current period is identical (101 clicks, 4739 impressions) on both properties.","clicksPctIfUrlPrefixPrevious":140.5},"includingPartialRecentDays":{"last28CalendarDays":{"startDate":"2026-11-21","endDate":"2026-12-18","clicks":87,"impressions":5007,"ctr":0.017376,"position":18.1,"includesIncomplete":true},"previous28CalendarDays":{"startDate":"2026-10-24","endDate":"2026-11-20","clicks":77,"impressions":1437}},"dailySeriesComplete28":[{"date":"2026-11-19","clicks":6,"impressions":71,"ctr":0.084507,"position":27.3},{"date":"2026-11-20","clicks":10,"impressions":111,"ctr":0.09009,"position":25.1},{"date":"2026-11-21","clicks":6,"impressions":70,"ctr":0.085714,"position":19.39},{"date":"2026-11-22","clicks":6,"impressions":57,"ctr":0.105263,"position":23.35},{"date":"2026-11-23","clicks":4,"impressions":111,"ctr":0.036036,"position":17.09},{"date":"2026-11-24","clicks":5,"impressions":132,"ctr":0.037879,"position":21.18},{"date":"2026-11-25","clicks":4,"impressions":97,"ctr":0.041237,"position":19.05},{"date":"2026-11-26","clicks":7,"impressions":150,"ctr":0.046667,"position":17.86},{"date":"2026-11-27","clicks":0,"impressions":100,"ctr":0,"position":22.98},{"date":"2026-11-28","clicks":2,"impressions":87,"ctr":0.022989,"position":18.9},{"date":"2026-11-29","clicks":5,"impressions":117,"ctr":0.042735,"position":18.07},{"date":"2026-11-30","clicks":2,"impressions":132,"ctr":0.015152,"position":19.1},{"date":"2026-12-01","clicks":6,"impressions":142,"ctr":0.042254,"position":21.73},{"date":"2026-12-02","clicks":7,"impressions":122,"ctr":0.057377,"position":20.08},{"date":"2026-12-03","clicks":2,"impressions":178,"ctr":0.011236,"position":23.97},{"date":"2026-12-04","clicks":2,"impressions":188,"ctr":0.010638,"position":19.9},{"date":"2026-12-05","clicks":2,"impressions":181,"ctr":0.01105,"position":21.77},{"date":"2026-12-06","clicks":0,"impressions":143,"ctr":0,"position":21.83},{"date":"2026-12-07","clicks":1,"impressions":170,"ctr":0.005882,"position":14.9},{"date":"2026-12-08","clicks":4,"impressions":164,"ctr":0.02439,"position":16.49},{"date":"2026-12-09","clicks":2,"impressions":139,"ctr":0.014388,"position":14.58},{"date":"2026-12-10","clicks":2,"impressions":229,"ctr":0.008734,"position":21.45},{"date":"2026-12-11","clicks":2,"impressions":249,"ctr":0.008032,"position":17.61},{"date":"2026-12-12","clicks":1,"impressions":238,"ctr":0.004202,"position":20.39},{"date":"2026-12-13","clicks":2,"impressions":276,"ctr":0.007246,"position":17.39},{"date":"2026-12-14","clicks":5,"impressions":298,"ctr":0.016779,"position":16.2},{"date":"2026-12-15","clicks":4,"impressions":294,"ctr":0.013605,"position":13.57},{"date":"2026-12-16","clicks":2,"impressions":493,"ctr":0.004057,"position":15.64}],"dailySeriesAllAvailable":[{"date":"2026-10-24","clicks":2,"impressions":24,"ctr":0.083333,"position":4.33},{"date":"2026-10-25","clicks":1,"impressions":11,"ctr":0.090909,"position":29.73},{"date":"2026-10-26","clicks":0,"impressions":26,"ctr":0,"position":12},{"date":"2026-10-27","clicks":0,"impressions":35,"ctr":0,"position":17.74},{"date":"2026-10-28","clicks":0,"impressions":48,"ctr":0,"position":13.31},{"date":"2026-10-29","clicks":3,"impressions":42,"ctr":0.071429,"position":20.55},{"date":"2026-10-30","clicks":6,"impressions":46,"ctr":0.130435,"position":20.28},{"date":"2026-10-31","clicks":6,"impressions":51,"ctr":0.117647,"position":16.08},{"date":"2026-11-01","clicks":1,"impressions":52,"ctr":0.019231,"position":18.96},{"date":"2026-11-02","clicks":0,"impressions":32,"ctr":0,"position":10.94},{"date":"2026-11-03","clicks":0,"impressions":52,"ctr":0,"position":22.19},{"date":"2026-11-04","clicks":1,"impressions":62,"ctr":0.016129,"position":13.45},{"date":"2026-11-05","clicks":1,"impressions":47,"ctr":0.021277,"position":11.21},{"date":"2026-11-06","clicks":3,"impressions":31,"ctr":0.096774,"position":38.19},{"date":"2026-11-07","clicks":3,"impressions":44,"ctr":0.068182,"position":23.02},{"date":"2026-11-08","clicks":11,"impressions":47,"ctr":0.234043,"position":14.23},{"date":"2026-11-09","clicks":5,"impressions":54,"ctr":0.092593,"position":16.33},{"date":"2026-11-10","clicks":1,"impressions":47,"ctr":0.021277,"position":16.87},{"date":"2026-11-11","clicks":6,"impressions":33,"ctr":0.181818,"position":16.21},{"date":"2026-11-12","clicks":2,"impressions":61,"ctr":0.032787,"position":19.64},{"date":"2026-11-13","clicks":0,"impressions":62,"ctr":0,"position":30},{"date":"2026-11-14","clicks":4,"impressions":58,"ctr":0.068966,"position":20.4},{"date":"2026-11-15","clicks":1,"impressions":61,"ctr":0.016393,"position":20.43},{"date":"2026-11-16","clicks":0,"impressions":87,"ctr":0,"position":16.76},{"date":"2026-11-17","clicks":1,"impressions":73,"ctr":0.013699,"position":18.6},{"date":"2026-11-18","clicks":3,"impressions":69,"ctr":0.043478,"position":17.58},{"date":"2026-11-19","clicks":6,"impressions":71,"ctr":0.084507,"position":27.3},{"date":"2026-11-20","clicks":10,"impressions":111,"ctr":0.09009,"position":25.1},{"date":"2026-11-21","clicks":6,"impressions":70,"ctr":0.085714,"position":19.39},{"date":"2026-11-22","clicks":6,"impressions":57,"ctr":0.105263,"position":23.35},{"date":"2026-11-23","clicks":4,"impressions":111,"ctr":0.036036,"position":17.09},{"date":"2026-11-24","clicks":5,"impressions":132,"ctr":0.037879,"position":21.18},{"date":"2026-11-25","clicks":4,"impressions":97,"ctr":0.041237,"position":19.05},{"date":"2026-11-26","clicks":7,"impressions":150,"ctr":0.046667,"position":17.86},{"date":"2026-11-27","clicks":0,"impressions":100,"ctr":0,"position":22.98},{"date":"2026-11-28","clicks":2,"impressions":87,"ctr":0.022989,"position":18.9},{"date":"2026-11-29","clicks":5,"impressions":117,"ctr":0.042735,"position":18.07},{"date":"2026-11-30","clicks":2,"impressions":132,"ctr":0.015152,"position":19.1},{"date":"2026-12-01","clicks":6,"impressions":142,"ctr":0.042254,"position":21.73},{"date":"2026-12-02","clicks":7,"impressions":122,"ctr":0.057377,"position":20.08},{"date":"2026-12-03","clicks":2,"impressions":178,"ctr":0.011236,"position":23.97},{"date":"2026-12-04","clicks":2,"impressions":188,"ctr":0.010638,"position":19.9},{"date":"2026-12-05","clicks":2,"impressions":181,"ctr":0.01105,"position":21.77},{"date":"2026-12-06","clicks":0,"impressions":143,"ctr":0,"position":21.83},{"date":"2026-12-07","clicks":1,"impressions":170,"ctr":0.005882,"position":14.9},{"date":"2026-12-08","clicks":4,"impressions":164,"ctr":0.02439,"position":16.49},{"date":"2026-12-09","clicks":2,"impressions":139,"ctr":0.014388,"position":14.58},{"date":"2026-12-10","clicks":2,"impressions":229,"ctr":0.008734,"position":21.45},{"date":"2026-12-11","clicks":2,"impressions":249,"ctr":0.008032,"position":17.61},{"date":"2026-12-12","clicks":1,"impressions":238,"ctr":0.004202,"position":20.39},{"date":"2026-12-13","clicks":2,"impressions":276,"ctr":0.007246,"position":17.39},{"date":"2026-12-14","clicks":5,"impressions":298,"ctr":0.016779,"position":16.2},{"date":"2026-12-15","clicks":4,"impressions":294,"ctr":0.013605,"position":13.57},{"date":"2026-12-16","clicks":2,"impressions":493,"ctr":0.004057,"position":15.64},{"date":"2026-12-17","clicks":2,"impressions":435,"ctr":0.004598,"position":14.67},{"date":"2026-12-18","clicks":0,"impressions":15,"ctr":0,"position":27.07}],"topQueriesByClicks":[{"query":"golden balloon","clicks":4,"impressions":24,"ctr":0.166667,"position":11.75},{"query":"advertising balloon near me","clicks":1,"impressions":2,"ctr":0.5,"position":1.5},{"query":"event booths","clicks":1,"impressions":2,"ctr":0.5,"position":2.5},{"query":"golden ballon","clicks":1,"impressions":5,"ctr":0.2,"position":3.4},{"query":"promotion kiosk","clicks":1,"impressions":1,"ctr":1,"position":2}],"sitemap":{"path":"https://goldenballoon.ae/sitemap.xml","submittedUrls":25,"indexedReported":0,"warnings":0,"errors":0,"lastDownloaded":"2026-12-17T16:28:33+04:00"}},"live":{"goldenballoon.ae":{"url":"https://goldenballoon.ae/","httpStatus":200,"finalUrl":"https://goldenballoon.ae/","reachable":true,"ttfbMsMedian":879,"totalMsMedian":1193,"samples":[{"exit":0,"status":200,"finalUrl":"https://goldenballoon.ae/","ttfbMs":879,"totalMs":1193,"error":null},{"exit":0,"status":200,"finalUrl":"https://goldenballoon.ae/","ttfbMs":354,"totalMs":411,"error":null},{"exit":0,"status":200,"finalUrl":"https://goldenballoon.ae/","ttfbMs":1064,"totalMs":1381,"error":null}],"ssl":{"raw_ok":true,"notAfterGMT":"Mar  8 11:23:49 2027 GMT","notBeforeGMT":"Dec  8 11:23:50 2026 GMT","issuer":"C=US, O=Let's Encrypt, CN=YE1","subject":"CN=goldenballoon.ae","san":["goldenballoon.ae","www.goldenballoon.ae"],"expiresAtUTC":"2027-03-08T11:23:49Z","expiresAtDubai":"2027-03-08T15:23:49+04:00","daysRemaining":79,"coversHostname":true},"sslValidForHost":true}}}},"notInSearchConsole":["awtarmusic.ae","blackdiamond.ae"]};
  let LIVE_METRICS = LIVE_METRICS_SNAPSHOT;
  let LIVE_METRICS_SOURCE = 'snapshot';
  const METRICS_KEY = { awtar: 'awtarmusic', bd: 'blackdiamond', gb: 'goldenballoon', ceo: 'blackdiamond' };
  const METRICS_HOST = { awtar: 'awtarmusic.ae', bd: 'blackdiamond.ae', gb: 'goldenballoon.ae', ceo: 'blackdiamond.ae' };
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function fmtDubai(iso) {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    const t = new Date(d.getTime() + 4 * 3600 * 1000); // Asia/Dubai = UTC+4
    let h = t.getUTCHours();
    const ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return t.getUTCDate() + ' ' + MONTHS[t.getUTCMonth()] + ' ' + t.getUTCFullYear() + ', ' + h + ':' + String(t.getUTCMinutes()).padStart(2, '0') + ' ' + ap + ' UTC+4';
  }
  function fmtShortDate(iso) {
    const d = new Date(iso.length === 10 ? iso + 'T00:00:00Z' : iso);
    if (iso.length === 10) return d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()];
    const t = new Date(d.getTime() + 4 * 3600 * 1000);
    return t.getUTCDate() + ' ' + MONTHS[t.getUTCMonth()];
  }
  function fmtDayYear(iso) {
    const t = new Date(new Date(iso).getTime() + 4 * 3600 * 1000);
    return t.getUTCDate() + ' ' + MONTHS[t.getUTCMonth()] + ' ' + t.getUTCFullYear();
  }
  function num(n) { return Number(n).toLocaleString('en-US'); }
  function pct(n) { return (n > 0 ? '+' : '') + Number(n).toFixed(1) + '%'; }

  function metricsFor(key) {
    const mk = METRICS_KEY[key];
    if (!mk) {
      const cl = CLIENTS[key] || {};
      return { gsc: { connected: false }, live: null, host: cl.domain || 'Onboarding', all: {} };
    }
    const c = (LIVE_METRICS && LIVE_METRICS.clients && LIVE_METRICS.clients[mk]) || {};
    const host = METRICS_HOST[key] || 'blackdiamond.ae';
    const live = (c.live && c.live[host]) || null;
    return { gsc: c.gsc || { connected: false }, live: live, host: host, all: c.live || {} };
  }

  function daysLeftPhrase(n) {
    const v = Math.abs(Number(n));
    if (!window.websLang || window.websLang() !== 'ar') return 'days left';
    if (v === 1) return 'يوم متبقٍ';
    if (v === 2) return 'يومان متبقيان';
    if (v >= 3 && v <= 10) return 'أيام متبقية';
    return 'يوماً متبقياً';
  }
  function daysLeftHtml(n) {
    const words = (window.websLang && window.websLang() === 'ar')
      ? '<span class="ar-run">' + daysLeftPhrase(n) + '</span>'
      : daysLeftPhrase(n);
    return '<span class="num">' + n + '</span> ' + words;
  }
  function updateTitleHtml(it) {
    return esc(it.title || '') + (it.titleNum ? ' — <span class="num">' + esc(it.titleNum) + '</span>' : '');
  }
  function updateSubHtml(it) {
    return it.subHtml != null ? it.subHtml : esc(it.sub || '');
  }

  // SVG elements have no offsetLeft/offsetTop — reading them yields NaN and the
  // inline position is dropped, leaving the dot on the CSS fallback.
  function pinChartDot() {
    const wrap = $('chart-wrap');
    const dot = $('chart-dot');
    if (!wrap || !dot) return false;
    const svg = wrap.querySelector('svg');
    if (!svg || !svg.getBoundingClientRect) return false;
    const wr = wrap.getBoundingClientRect();
    const sr = svg.getBoundingClientRect();
    if (!(sr.width > 0) || !(sr.height > 0)) return false;
    const vb = svg.viewBox && svg.viewBox.baseVal;
    const vw = vb && vb.width ? vb.width : 320;
    const vh = vb && vb.height ? vb.height : 88;
    const x = parseFloat(dot.dataset.x);
    const y = parseFloat(dot.dataset.y);
    if (!isFinite(x) || !isFinite(y)) return false;
    const left = (sr.left - wr.left) + (x / vw) * sr.width;
    const top = (sr.top - wr.top) + (y / vh) * sr.height;
    if (!isFinite(left) || !isFinite(top)) return false;
    dot.style.left = left + 'px';
    dot.style.top = top + 'px';
    return true;
  }

  function drawRealChart(series) {
    const line = $('chart-line'), area = $('chart-area'), dot = $('chart-dot');
    if (!line || !area) return;
    const W = 320, H = 88, inset = 18, base = 66, top = 18;
    let pts = [];
    if (series && series.length) {
      const max = Math.max.apply(null, series.map((d) => d.impressions)) || 1;
      const inner = W - inset * 2;
      pts = series.map((d, i) => {
        const x = series.length === 1 ? W / 2 : inset + (i / (series.length - 1)) * inner;
        return [x, base - (d.impressions / max) * (base - top)];
      });
    } else {
      pts = [[inset, base], [W - inset, base]];
    }
    const path = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    line.setAttribute('d', path);
    area.setAttribute('d', path + ' L' + (W - inset) + ' ' + H + ' L' + inset + ' ' + H + ' Z');
    if (dot) {
      dot.dataset.x = pts[pts.length - 1][0].toFixed(1);
      dot.dataset.y = pts[pts.length - 1][1].toFixed(1);
      let tries = 0;
      const tick = () => {
        if (!pinChartDot() && tries++ < 30) requestAnimationFrame(tick);
      };
      tick();
    }
  }

  function renderRealMetrics(key) {
    const m = metricsFor(key);
    const g = m.gsc, live = m.live;
    const connected = !!g.connected && !!g.last28Days;
    const stamp = fmtDubai(LIVE_METRICS.updatedAt);

    // Hero domain + live badge
    $('home-domain').textContent = m.host;
    const badge = $('home-live-badge');
    if (badge) {
      if (live && live.reachable && live.httpStatus === 200) { badge.textContent = tr('HTTP 200 · Live'); badge.classList.add('ok'); badge.classList.remove('warn'); }
      else if (live) { badge.textContent = live.httpStatus ? ('HTTP ' + live.httpStatus) : tr('Not reachable'); badge.classList.remove('ok'); badge.classList.add('warn'); }
      else badge.textContent = tr('Status not checked');
    }

    // Traffic label + growth
    const tl = $('home-traffic-label'), gr = $('home-growth');
    if (connected) {
      tl.innerHTML = 'Organic impressions · <span class="num">28</span> days · <span class="num">' + esc(fmtShortDate(g.last28Days.startDate)) + ' – ' + esc(fmtShortDate(g.last28Days.endDate)) + '</span>';
      const ch = g.changeVsPrevious28Days || {};
      gr.textContent = typeof ch.impressionsPct === 'number' ? pct(ch.impressionsPct) : '—';
      gr.style.color = (ch.impressionsPct || 0) >= 0 ? 'var(--ok)' : 'var(--warn)';
      gr.title = 'Impressions vs previous 28 days';
    } else {
      tl.textContent = tr('Organic search · Google Search Console');
      gr.textContent = tr('Search Console not connected yet');
      gr.style.color = 'var(--text-3)';
      gr.style.fontSize = '12px';
    }
    if (connected) gr.style.fontSize = '14px';

    // Chart
    drawRealChart(connected ? g.dailySeriesComplete28 : null);
    const cap = $('chart-caption');
    if (cap) {
      cap.textContent = connected
        ? tr('Daily impressions from Google Search Console · clicks {n} ({d} vs previous 28 days)', { n: num(g.last28Days.clicks), d: pct((g.changeVsPrevious28Days || {}).clicksPct || 0) })
        : tr('Connect Google Search Console to stream daily organic visits');
      cap.hidden = false;
    }

    // Metric cells
    $('m-leads').textContent = connected ? num(g.last28Days.clicks) : '0';
    $('m-visits').textContent = connected ? num(g.last28Days.impressions) : '0';
    $('m-uptime').textContent = live && live.ttfbMsMedian != null ? num(live.ttfbMsMedian) + ' ms' : '—';
    if ($('m-leads-lbl')) $('m-leads-lbl').textContent = tr(connected ? 'Organic clicks · 28 days' : 'Organic clicks · not connected');
    if ($('m-visits-lbl')) $('m-visits-lbl').textContent = tr(connected ? 'Impressions · 28 days' : 'Impressions · not connected');
    if ($('m-uptime-lbl')) $('m-uptime-lbl').textContent = tr('Server response');

    // Live strip: HTTP, speed, SSL
    const strip = $('live-strip');
    if (strip) {
      let html = '';
      if (live) {
        const ssl = live.ssl || {};
        html += '<span class="live-chip"><span class="live-chip-dot"></span>' + esc(m.host) + ' · HTTP ' + esc(live.httpStatus) + (live.reachable ? ' · Live' : '') + '</span>';
        if (live.ttfbMsMedian != null) html += '<span class="live-chip">' + tr('Response') + ' <span class="num">' + num(live.ttfbMsMedian) + ' ms</span></span>';
        if (ssl.expiresAtDubai) html += '<span class="live-chip">' + tr('SSL valid until') + ' <span class="num">' + esc(fmtDayYear(ssl.expiresAtDubai)) + '</span>' + (ssl.daysRemaining != null ? ' · ' + daysLeftHtml(ssl.daysRemaining) : '') + '</span>';
      }
      strip.innerHTML = html;
    }

    // Verified summary (replaces Monthly Win Summary fake rows)
    const wp = $('win-period');
    if (wp) wp.innerHTML = connected ? '<span class="num">' + esc(fmtShortDate(g.last28Days.startDate)) + ' – ' + esc(fmtShortDate(g.last28Days.endDate)) + '</span>' : 'Verified <span class="num">' + esc(fmtShortDate(LIVE_METRICS.updatedAt)) + '</span>';
    const rows = $('win-rows');
    if (rows) {
      const r = [];
      if (connected) {
        const ch = g.changeVsPrevious28Days || {};
        r.push(['Organic clicks · 28 days', num(g.last28Days.clicks) + ' <span class="win-delta">(' + pct(ch.clicksPct) + ')</span>']);
        r.push(['Search impressions · 28 days', num(g.last28Days.impressions) + ' <span class="win-delta">(' + pct(ch.impressionsPct) + ')</span>']);
        r.push(['Previous 28 days', num(g.previous28DaysDomainProperty.clicks) + ' clicks · ' + num(g.previous28DaysDomainProperty.impressions) + ' impressions']);
        r.push(['Average Google position', Number(g.last28Days.position).toFixed(1)]);
      } else {
        r.push(['Organic clicks · 28 days', '0']);
        r.push(['Search impressions · 28 days', '0']);
        r.push(['Google Search Console', '<span class="win-note">Not connected yet</span>']);
      }
      if (live) {
        r.push(['Live status', live.reachable ? 'HTTP ' + live.httpStatus + ' · Live' : 'Not reachable over HTTPS']);
        if (live.ttfbMsMedian != null) r.push(['Server response time', num(live.ttfbMsMedian) + ' ms']);
        if (live.ssl && live.ssl.expiresAtDubai) {
          const until = (window.websLang && window.websLang() === 'ar') ? '<span class="ar-run">' + tr('Valid until') + '</span>' : tr('Valid until');
          r.push(['SSL certificate', until + ' <span class="num">' + esc(fmtDayYear(live.ssl.expiresAtDubai)) + '</span>' + (live.ssl.daysRemaining != null ? '<br><span class="win-note">' + daysLeftHtml(live.ssl.daysRemaining) + '</span>' : '')]);
        }
      }
      r.push(['Last verified check', stamp]);
      rows.innerHTML = r.map((x) => '<div class="kv-row"><span class="kv-key">' + esc(x[0]) + '</span><span class="num kv-val">' + x[1] + '</span></div>').join('');
    }
    // Vault: real SSL + live status (replaces unverified renewal/backup text)
    $('vault-domain').textContent = m.host;
    if ($('vault-ssl-status')) {
      const ok = live && live.sslValidForHost && live.ssl && live.ssl.daysRemaining > 0;
      $('vault-ssl-status').textContent = live ? (ok ? 'Valid · HTTPS secured' : 'Needs attention') : '—';
      $('vault-ssl-status').style.color = ok ? 'var(--ok)' : 'var(--warn)';
    }
    if ($('vault-ssl-expiry')) {
      if (live && live.ssl && live.ssl.expiresAtDubai) {
        let expiry = '<span class="num">' + esc(fmtDayYear(live.ssl.expiresAtDubai)) + '</span>';
        if (live.ssl.daysRemaining != null) expiry += ' · ' + daysLeftHtml(live.ssl.daysRemaining);
        $('vault-ssl-expiry').innerHTML = expiry;
      } else $('vault-ssl-expiry').textContent = '—';
    }
    if ($('vault-live-status')) $('vault-live-status').textContent = live ? ('HTTP ' + live.httpStatus + (live.reachable ? ' · Live' : ' · Not reachable') + (live.ttfbMsMedian != null ? ' · ' + num(live.ttfbMsMedian) + ' ms' : '')) : '—';
    if ($('vault-live-check')) $('vault-live-check').textContent = stamp;
    const liveLog = document.querySelector('.home-updates-head .section-label');
    if (liveLog) {
      const day = fmtShortDate(LIVE_METRICS.updatedAt);
      liveLog.innerHTML = '<span class="live-log-dot" aria-hidden="true"></span>' + tr('Last verified') + ' · <span class="num">' + esc(day) + '</span>';
    }
    if ($('ceo-live-summary')) {
      const parts = ['awtar', 'bd', 'gb'].map((k) => { const mm = metricsFor(k); return mm.host + ' ' + (mm.live ? 'HTTP ' + mm.live.httpStatus + (mm.live.reachable ? ' live' : ' not reachable') : 'not checked'); });
      $('ceo-live-summary').textContent = 'Live check ' + stamp + ' · ' + parts.join(' · ');
    }

    const head = document.querySelector('.home-win .section-heading');
    if (head) head.textContent = 'Verified Site Summary';

    // Recent updates (Home)
    const hu = $('home-updates');
    if (hu) {
      hu.innerHTML = realUpdates(key).slice(0, 4).map((u) =>
        '<div class="timeline-item">' +
          '<div><div class="timeline-title">' + updateTitleHtml(u) + '</div><div class="timeline-sub">' + updateSubHtml(u) + '</div></div>' +
          '<span class="num timeline-date">' + esc(u.time) + '</span>' +
        '</div>'
      ).join('');
    }
  }

  function localEvents(key) {
    const out = [];
    const ck = key === 'ceo' ? null : key;
    const keys = ck ? [ck] : ['awtar', 'bd', 'gb'];
    const names = { awtar: 'Awtar', bd: 'Black Diamond', gb: 'Golden Balloon' };
    keys.forEach((k) => {
      try {
        (JSON.parse(localStorage.getItem('webs_signed_agreements_' + k) || '[]') || []).forEach((a) => {
          const at = a.signedAt || a.at || a.timestamp || a.date;
          out.push({ title: 'Agreement signed' + (ck ? '' : ' · ' + names[k]), sub: (a.id || a.agreementId || 'Webs agreement') + ' saved on this device', time: at ? fmtShortDate(at) : '', sort: at ? new Date(at).getTime() : 0, kind: 'ok' });
        });
      } catch (e) {}
      try {
        (JSON.parse(localStorage.getItem('webs_ip_agreements_' + k) || '[]') || []).forEach((a) => {
          const at = a.acceptedAt || a.at || a.timestamp;
          out.push({ title: 'Preview & IP terms accepted' + (ck ? '' : ' · ' + names[k]), sub: 'Recorded on this device', time: at ? fmtShortDate(at) : '', sort: at ? new Date(at).getTime() : 0, kind: 'info' });
        });
      } catch (e) {}
    });
    return out.sort((a, b) => b.sort - a.sort);
  }

  function realUpdates(key) {
    const cl = CLIENTS[key];
    if (cl && cl.isOnboarding) {
      return localEvents(key).concat([
        { title: 'Account created — ' + (cl.name || 'New Client'), sub: 'Package interest: ' + (cl.packageInterest || 'Not sure yet') + ' · Direct Support & Free Up preview ready', time: 'Today', kind: 'ok' },
        { title: 'Google Search Console not connected yet', sub: (cl.domain || 'Your website') + ' · organic clicks and impressions will stream here once connected', time: 'Today', kind: 'info' }
      ]);
    }
    const m = metricsFor(key);
    const g = m.gsc, live = m.live;
    const stamp = fmtDubai(LIVE_METRICS.updatedAt);
    const short = fmtShortDate(LIVE_METRICS.updatedAt);
    const items = [];
    if (live) {
      const ssl = live.ssl || {};
      items.push({
        title: tr('Live HTTP & SSL check verified'),
        titleNum: stamp,
        subHtml: esc(m.host) + ' · HTTP <span class="num">' + esc(String(live.httpStatus)) + '</span>' + (live.reachable ? ' · Live' : ' · Not reachable') + (live.ttfbMsMedian != null ? ' · <span class="num">' + num(live.ttfbMsMedian) + ' ms</span>' + ((window.websLang && window.websLang() === 'ar') ? '' : ' response') : '') + (ssl.expiresAtDubai ? ' · ' + tr('SSL valid until') + ' <span class="num">' + esc(fmtDayYear(ssl.expiresAtDubai)) + '</span>' : ''),
        time: short, kind: live.reachable ? 'ok' : 'info'
      });
    }
    if (g.connected && g.last28Days) {
      const ch = g.changeVsPrevious28Days || {};
      items.push({
        title: 'Google Search Console synced',
        sub: num(g.last28Days.clicks) + ' organic clicks (' + pct(ch.clicksPct) + ') · ' + num(g.last28Days.impressions) + ' impressions (' + pct(ch.impressionsPct) + ') · ' + fmtShortDate(g.last28Days.startDate) + ' – ' + fmtShortDate(g.last28Days.endDate) + ', complete days',
        time: short, kind: 'ok'
      });
      if (g.sitemap && g.sitemap.lastDownloaded) {
        items.push({ title: 'Sitemap read by Google', sub: 'goldenballoon.ae/sitemap.xml · ' + g.sitemap.submittedUrls + ' URLs submitted · ' + g.sitemap.errors + ' errors', time: fmtShortDate(g.sitemap.lastDownloaded), kind: 'info' });
      }
    } else {
      items.push({ title: 'Google Search Console not connected yet', sub: m.host + ' · organic clicks and impressions will appear here once connected (shown as 0 until then)', time: short, kind: 'info' });
    }
    if (key === 'awtar') {
      const ts = getTrialState(CLIENTS.awtar);
      items.push({ title: 'Add Up · AED 3,000 plan active', sub: ts ? '7-Day Complimentary Care Trial · ' + ts.label : '7-Day Complimentary Care Trial · Ends 25 Dec 2026', time: '18 Dec', kind: 'info' });
    }
    if (key === 'bd') items.push({ title: 'Care Plan Paused', sub: 'Direct Support is available once the plan is active again', time: '', kind: 'info' });
    return localEvents(key).concat(items);
  }

  function loadLiveMetrics() {
    if (!window.fetch) return;
    fetch('./data/live-metrics.json?v=40', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('HTTP ' + r.status))))
      .then((d) => {
        if (d && d.clients && d.updatedAt) {
          LIVE_METRICS = d;
          LIVE_METRICS_SOURCE = 'file';
          renderRealMetrics(currentClient);
          const feed = $('updates-feed');
          if (feed && $('sheet-updates') && $('sheet-updates').classList.contains('open')) refreshUpdatesFeed();
        }
      })
      .catch(() => { LIVE_METRICS_SOURCE = 'snapshot'; });
  }

  // Current Plan badge: placed dynamically on each client's actual active plan (never hardcoded).
  const CURRENT_PLAN = { awtar: 'addup', gb: 'titanium', bd: null, ceo: null };
  function renderCurrentPlanBadge(key) {
    document.querySelectorAll('#screen-packages .pkg-card[data-open-sheet]').forEach((card) => {
      const row = card.querySelector('.pkg-row');
      if (!row) return;
      if (card.dataset.origBadgeDone !== '1') {
        const b = row.querySelector('.badge:not(.current-plan-badge)');
        card.dataset.origBadge = b ? b.outerHTML : '';
        card.dataset.origBadgeDone = '1';
      }
      row.querySelectorAll('.badge').forEach((b) => b.remove());
      if (CURRENT_PLAN[key] === card.dataset.openSheet) {
        row.insertAdjacentHTML('beforeend', '<span class="badge current-plan-badge">Current Plan</span>');
      } else if (card.dataset.origBadge) {
        row.insertAdjacentHTML('beforeend', card.dataset.origBadge);
      }
    });
  }

  function applyClient(key) {
    if (isEmployeeSession() && !isCeoMaster()) key = activeSession.client;
    else if (isStaffSession() && key === 'ceo') key = 'awtar';
    else if (isCeoMaster() && ceoPreviewView !== 'ceo' && key === 'ceo') key = 'awtar';
    if (!CLIENTS[key]) key = 'awtar';
    currentClient = key;
    if (!LOCKED) localStorage.setItem('webs_client', key);
    const c = CLIENTS[key];

    updateGreeting();
    updateSiteLinks();
    socialEditing = null; customAdding = false;
    renderAccountButtons();
    renderSocial();
    if ($('topnav-client')) $('topnav-client').textContent = (c.name || ({ bd: 'Black Diamond', awtar: 'Awtar Music Institute', ceo: 'CEO Mode' }[key] || '')) + ' · ' + c.domain;
    $('status-text').textContent = tr(c.status);
    $('status-dot').classList.toggle('warn', key === 'ceo');

    const logo = $('client-logo');
    const logoLink = $('client-logo-link');
    const authOn = document.body.classList.contains('auth-active');
    if (c.logo && !authOn) {
      logo.src = bdLogoSrc(c.logo);
      logo.style.display = '';
      if (logoLink) logoLink.style.display = '';
    } else if (!c.logo) {
      logo.removeAttribute('src');
      logo.style.display = 'none';
      if (logoLink) logoLink.style.display = 'none';
    } else {
      logo.removeAttribute('src');
    }
    updateSiteLinks();
    logo.classList.toggle('invert-light', Boolean(c.invertOnLight));
    logo.classList.toggle('gb-logo', key === 'gb');
    logo.classList.toggle('bd-logo', key === 'bd' || key === 'ceo');
    logo.alt = c.name || 'Client logo';
    const pillName = $('client-pill-name');
    if (pillName) pillName.textContent = clientShortName(key, c);
    const trial = getTrialState(c);
    const locked = isTrialLocked();
    $('care-plan-name').innerHTML = c.careName || '01 Standard · <span class="num">AED 975</span>/mo';
    if ($('invoice-plan')) {
      $('invoice-plan').textContent = c.invoicePlan || 'Standard Care Plan · Monthly';
      $('invoice-amount').textContent = c.invoiceAmount || 'AED 975';
      if ($('invoice-status')) {
        $('invoice-status').textContent = trial
          ? (locked ? 'Ended' : 'Active')
          : (c.invoiceStatus || (c.subscribed === false ? 'Paused' : 'Paid'));
      }
      if ($('invoice-due-label') && $('invoice-due-val')) {
        if (trial) {
          $('invoice-due-label').textContent = 'Care Trial';
          $('invoice-due-val').innerHTML = '<span class="num">' + esc(locked ? 'Care Trial Ended · Dec 25, 2026' : trial.label) + '</span>';
        } else if (c.subscribed === false) {
          $('invoice-due-label').textContent = 'Status';
          $('invoice-due-val').textContent = 'Paused · Resume anytime';
        } else if (key === 'gb' || key === 'ceo') {
          $('invoice-due-label').textContent = 'Billing';
          $('invoice-due-val').textContent = 'Internal · CEO Managed';
        } else {
          $('invoice-due-label').textContent = 'Due date';
          $('invoice-due-val').innerHTML = '<span class="num">1st</span> of each month';
        }
      }
      if ($('invoice-included-list')) {
        const items = c.planKey === 'addup' ? PLAN_DELIVERABLES.addup
          : (c.subscribed === false ? PLAN_DELIVERABLES.paused
          : ((key === 'gb' || key === 'ceo') ? PLAN_DELIVERABLES.flagship : PLAN_DELIVERABLES.standard));
        const chkSvg = '<svg class="chk" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
        $('invoice-included-list').innerHTML = items.map((it) => '<li>' + chkSvg + '<span>' + esc(it) + '</span></li>').join('');
      }
    }
    if (trial) {
      $('care-plan-desc').innerHTML = locked
        ? '7-Day Care Trial completed · Live website, Vault &amp; Billing remain open. Choose a monthly plan to resume edits.'
        : '7-Day Complimentary Care Trial · <span class="num">' + esc(trial.label) + '</span>.';
    } else {
      $('care-plan-desc').innerHTML = c.careDesc || 'Next invoice due <span class="num">1 Jan 2027</span> · Friday support, <span class="num">9 AM – 5 PM</span>.';
    }
    if ($('edits-trial-lock') && $('edit-panel-request')) {
      $('edits-trial-lock').hidden = !locked;
      $('edit-panel-request').hidden = locked;
      $('edit-panel-request').style.display = locked ? 'none' : '';
      if ($('screen-edits')) $('screen-edits').classList.toggle('is-locked', locked);
    }
    if (typeof updateUpdatesDot === 'function') updateUpdatesDot();
    if (typeof renderBillingArchive === 'function') renderBillingArchive();

    renderRealMetrics(key);
    renderCurrentPlanBadge(key);
    $('edits-domain-sub').textContent = c.domain;
    renderEditPages(c);
    if ($('preview-title')) $('preview-title').textContent = c.previewTitle;
    $('vault-email').textContent = c.email;
    passVisible = false;
    $('vault-pass').textContent = tr('Issued via support');
    if ($('toggle-pass-btn')) $('toggle-pass-btn').textContent = tr('Request Credentials via Support');
    if ($('copy-pass-btn')) $('copy-pass-btn').textContent = tr('Request Credentials via Support');
    if ($('download-backup-btn')) $('download-backup-btn').textContent = tr('Request Latest Backup');

    const showCeoChrome = key === 'ceo' && (!isCeoMaster() || ceoPreviewView === 'ceo');
    if ($('ceo-home-banner')) $('ceo-home-banner').style.display = showCeoChrome ? 'block' : 'none';
    if ($('ceo-queue-section')) $('ceo-queue-section').style.display = showCeoChrome ? '' : 'none';
    $('vault-tab-label').textContent = tr(key === 'ceo' ? 'CEO GO' : 'Vault');
    document.querySelectorAll('.topnav-vault-label').forEach((el) => { el.textContent = tr(key === 'ceo' ? 'CEO GO' : 'Vault'); });
    renderSupport();

    document.querySelectorAll('[data-set-client]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.setClient === key);
    });
    applyAccessChrome();
    if (typeof renderTeamList === 'function') renderTeamList();
  }

  function switchTab(tab) {
    if (isTeamLimited() && (tab === 'pay' || tab === 'packages')) tab = 'home';
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    const target = $('screen-' + tab);
    if (target) target.classList.add('active');
    document.querySelectorAll('.tab-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tab);
    });
    const shell = document.querySelector('.app-shell');
    if (shell && shell.scrollTo) shell.scrollTo({ top: 0, behavior: 'instant' });
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.body.setAttribute('data-screen', target ? tab : 'home');
  }

  function openSheet(id) {
    const el = $(id);
    if (el) el.classList.add('open');
  }

  function closeAllSheets() {
    document.querySelectorAll('.sheet-backdrop').forEach((s) => s.classList.remove('open'));
    const menuBtn = $('header-menu-btn');
    if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
  }

  // Webs curved W Loading Screen
  // Boot: brief hold after hydrate, then a clean fade into Sign In.
  // Tap anywhere to skip. The reveal is always the same cross-fade, with no fade-in flash.
  let loaderTimers = [];

  function loaderClearTimers() {
    loaderTimers.forEach((t) => clearTimeout(t));
    loaderTimers = [];
  }

  function runLoader(holdMs, opts) {
    const loader = $('loader');
    if (!loader) return;
    const hold = typeof holdMs === 'number' ? holdMs : 200;
    const brief = !!(opts && opts.brief);
    loaderClearTimers();
    // Snap to full opacity before the swap underneath, so the dashboard never flashes through a fade-in.
    loader.style.transition = 'none';
    loader.classList.toggle('loader-brief', brief);
    loader.classList.remove('hidden', 'fade-out', 'play');
    void loader.offsetWidth;
    loader.classList.add('play');
    void loader.offsetWidth;
    loader.style.transition = '';

    let done = false;
    function fadeOut() {
      if (done) return;
      done = true;
      loaderClearTimers();
      loader.classList.add('fade-out');
      loaderTimers.push(setTimeout(() => {
        loader.classList.add('hidden');
        loader.classList.remove('play');
        if (opts && typeof opts.onDone === 'function') opts.onDone();
      }, 200));
    }

    // Click / tap anywhere skips with the same smooth cross-fade
    loader.onclick = fadeOut;
    loaderTimers.push(setTimeout(fadeOut, hold));
  }

  // Live time-of-day greeting (user's local clock)
  const GREET_NAMES = { bd: 'Hassan', awtar: 'Amir', gb: 'Golden Balloon', ceo: 'Ali' };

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
    const name = window.websName ? window.websName(displayName()) : displayName();
    const text = tr('Welcome back, {name}', { name: name });
    if (el.textContent !== text) el.textContent = text;
  }

  setInterval(updateGreeting, 60000);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') updateGreeting();
  });
  window.addEventListener('focus', updateGreeting);

  // Client logo opens the active client's own live website
  const LIVE_SITES = {};

  function clientShortName(key, client) {
    const c = client || CLIENTS[key] || {};
    if (key === 'awtar') return 'Awtar';
    if (key === 'bd' || key === 'ceo') return 'Black Diamond';
    if (key === 'gb') return 'Golden Balloon';
    return c.name || c.domain || 'Client';
  }

  function liveSiteHost(client) {
    const c = client || CLIENTS[currentClient] || {};
    const raw = String(c.liveUrl || c.website || c.domain || '').trim();
    if (!raw || raw === '#' || /starting from scratch/i.test(raw)) return '';
    return raw.replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  }

  function liveSiteUrl(client) {
    const host = liveSiteHost(client);
    if (!host || host.indexOf('.') === -1) return '';
    return 'https://' + host;
  }

  function visitSiteLabel(client) {
    const host = liveSiteHost(client);
    const ar = window.websLang && window.websLang() === 'ar';
    if (ar) return 'زيارة الموقع';
    return host ? ('Visit ' + host) : 'Visit website';
  }

  function updateSiteLinks() {
    const c = CLIENTS[currentClient] || {};
    const url = liveSiteUrl(c);
    const label = visitSiteLabel(c);
    ['client-logo-link'].forEach((id) => {
      const a = $(id);
      if (!a) return;
      if (url) a.href = url;
      else a.removeAttribute('href');
      a.setAttribute('title', label);
      a.setAttribute('aria-label', label);
      a.setAttribute('rel', 'noopener noreferrer');
      a.setAttribute('target', '_blank');
    });
  }

  // Wire Navigation
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  document.querySelectorAll('[data-go-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.goTab));
  });

  function scrubClientFacingDom(session) {
    if (!session || session.role === 'ceo') return;
    const clientKey = session.client;
    const lockedClient = Boolean(session.locked) || session.role === 'client' || session.role === 'custom' || session.role === 'employee';
    if (lockedClient) {
      const pill = $('open-switcher');
      if (pill) pill.remove();
      const sheet = $('switcher-sheet');
      if (sheet) sheet.remove();
      const q = $('ceo-queue-section');
      if (q) q.remove();
      const banner = $('ceo-home-banner');
      if (banner) banner.remove();
      const switchBar = $('ceo-switch-bar');
      if (switchBar) switchBar.remove();
      ['ceo-support-preview', 'ceo-trial-preview'].forEach((id) => { const el = $(id); if (el) el.remove(); });
    } else if (session.role === 'staff') {
      const q = $('ceo-queue-section');
      if (q) q.remove();
      const banner = $('ceo-home-banner');
      if (banner) banner.remove();
    }
    if (lockedClient && clientKey !== 'gb') {
      document.querySelectorAll('[data-ceo-item="gb"], [data-set-client="gb"]').forEach((el) => el.remove());
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const hits = [];
      while (walker.nextNode()) {
        if (/golden\s*balloon|goldenballoon/i.test(walker.currentNode.nodeValue)) hits.push(walker.currentNode);
      }
      hits.forEach((n) => { const el = n.parentElement; if (el) el.remove(); });
      document.querySelectorAll('img[src*="gb-logo"], img[alt*="Golden Balloon"]').forEach((el) => el.remove());
    }
    if (lockedClient) {
      const aliWalker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const aliHits = [];
      while (aliWalker.nextNode()) {
        if (/\bAli\b/.test(aliWalker.currentNode.nodeValue)) aliHits.push(aliWalker.currentNode);
      }
      aliHits.forEach((n) => { n.nodeValue = n.nodeValue.replace(/\bAli\b/g, 'Webs'); });
    }
  }

  // Switcher & Drawers
  if ($('open-switcher')) {
    $('open-switcher').addEventListener('click', () => {
      closeAllSheets();
      openSheet('switcher-sheet');
    });
  }
  if ($('ceo-switch-btn')) {
    $('ceo-switch-btn').addEventListener('click', () => {
      if (!isCeoMaster()) return;
      closeAllSheets();
      openSheet('switcher-sheet');
    });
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
      if (isClientLocked()) return;
      if (isStaffSession() && btn.dataset.setClient === 'ceo') return;
      if (isCeoMaster() && ceoPreviewView !== 'ceo' && btn.dataset.setClient === 'ceo') return;
      applyClient(btn.dataset.setClient);
      const t = CLIENT_THEME[btn.dataset.setClient];
      if (t) applyTheme(t);
      syncCeoSwitchBar();
      showToast('Switched view');
    });
  });

  document.querySelectorAll('[data-set-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!isCeoMaster()) return;
      const view = btn.dataset.setView;
      if (view !== 'ceo' && view !== 'client' && view !== 'employee') return;
      ceoPreviewView = view;
      if (view !== 'ceo' && currentClient === 'ceo') applyClient('awtar');
      else applyClient(currentClient);
      applyRoleChrome();
      showToast('Switched view');
    });
  });

  async function hardRefreshApp(btn) {
    if (btn) btn.classList.add('spinning');
    showToast('Refreshing Webs...');
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister().catch(() => {})));
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } catch (e) {}
    const u = new URL(location.href);
    u.searchParams.set('_r', String(Date.now()));
    window.location.replace(u.toString());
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
    if (f) { showToast('Photo attached'); openMarkup(f); } else closeMarkup();
  });

  $('send-edit-btn').addEventListener('click', () => {
    const p = selectedEditPage();
    const page = p.label;
    const c = CLIENTS[currentClient];
    const clientName = c.name || ({ bd: 'Black Diamond', awtar: 'Awtar Music Institute', ceo: 'CEO Mode' }[currentClient] || c.domain);
    const note = $('edit-note').value.trim() || 'Requested standard update';
    const photo = $('photo-input').files && $('photo-input').files.length > 0;
    let text = 'Webs — Edit Request\nClient: ' + clientName + '\nPage: ' + page + '\nLink: ' + p.url + '\nRequest: ' + note;
    if (photo) text += markupSaved ? '\n(Photo with my mark-up ready to attach in WhatsApp)' : '\n(Photo ready to attach in WhatsApp)';
    const waUrl = supportWaUrl(text);
    $('send-edit-btn').dataset.waUrl = waUrl;
    $('req-status-badge').textContent = 'Sent · Working on it';
    if ($('edit-sent-summary')) $('edit-sent-summary').textContent = 'Request: ' + page + ' · ' + prettyUrl(p.url);
    window.open(waUrl, '_blank', 'noopener');
    showConfirm();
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

  function openSupportRequest(message) {
    window.open(supportWaUrl(message), '_blank', 'noopener');
  }

  if ($('request-bank-btn')) {
    $('request-bank-btn').addEventListener('click', () => {
      const c = CLIENTS[currentClient] || {};
      openSupportRequest('Hello Webs Customer Service, please send the invoice and official bank details for ' + (c.name || c.domain || 'my website') + '.');
    });
  }

  if ($('copy-all-bank-btn')) $('copy-all-bank-btn').addEventListener('click', () => {
    const c = CLIENTS[currentClient] || {};
    openSupportRequest('Hello Webs Customer Service, please send the invoice and official bank details for ' + (c.name || c.domain || 'my website') + '.');
  });

  // Vault buttons — credentials and backups are issued by support until a private backend is wired.
  function requestVaultCredentials() {
    const c = CLIENTS[currentClient] || {};
    openSupportRequest('Hello Webs Customer Service, please send the mailbox credentials for ' + (c.email || c.domain || 'my website') + '.');
  }
  if ($('toggle-pass-btn')) $('toggle-pass-btn').addEventListener('click', requestVaultCredentials);
  if ($('copy-pass-btn')) $('copy-pass-btn').addEventListener('click', requestVaultCredentials);

  if ($('download-backup-btn')) {
    $('download-backup-btn').addEventListener('click', () => {
      const c = CLIENTS[currentClient] || {};
      openSupportRequest('Hello Webs Customer Service, please send the latest full site backup for ' + (c.domain || 'my website') + '.');
    });
  }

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

  // Keep pinch-zoom available for accessibility. Only ignore accidental double-tap zoom on non-editable chrome.
  document.addEventListener('dblclick', (e) => {
    const t = e.target;
    const editable = t && t.closest && t.closest('input, textarea, select, [contenteditable="true"]');
    if (!editable) e.preventDefault();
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
      if (isClientLocked()) return;
      ceoSupportPreviewLocked = btn.dataset.supportPreview === 'off';
      document.querySelectorAll('[data-support-preview]').forEach((b) => b.classList.toggle('active', b === btn));
      renderSupport();
      showToast(ceoSupportPreviewLocked ? 'Preview: not subscribed' : 'Preview: subscribed client');
    });
  });

  // Register Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js?v=40').catch(() => {});
    });
  }

  // Desktop top navigation (>= 900px): mirror the bottom tab bar into the sleek top bar; move the header controls into it.
  (function setupTopNav() {
    const tabs = $('topnav-tabs');
    const tabbar = document.querySelector('.tabbar');
    if (tabs && tabbar) {
      tabbar.querySelectorAll('.tab-btn').forEach((btn) => {
        const clone = btn.cloneNode(true);
        clone.classList.add('topnav-link');
        const lbl = clone.querySelector('#vault-tab-label');
        if (lbl) { lbl.removeAttribute('id'); lbl.classList.add('topnav-vault-label'); }
        tabs.appendChild(clone);
      });
      tabs.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => switchTab(btn.dataset.tab));
      });
    }
    const mq = window.matchMedia('(min-width: 900px)');
    const place = () => {
      const right = document.querySelector('.topbar-right');
      const slot = $('topnav-controls');
      if (!right || !slot) return;
      if (mq.matches) { if (right.parentElement !== slot) slot.appendChild(right); }
      else { const tb = document.querySelector('.topbar'); if (right.parentElement !== tb && tb) tb.appendChild(right); }
    };
    place();
    if (mq.addEventListener) mq.addEventListener('change', place); else mq.addListener(place);
  })();

  // ===================== webs-v19: Account (name, age, photo / character) =====================

// ---------- Refined minimalist character portraits (viewBox 0 0 100 100) ----------
const AV_LINE = '#2B2420';
function avFace(skin, shade) {
  return '<ellipse cx="29.5" cy="53" rx="3.6" ry="4.6" fill="' + skin + '"/>' +
    '<ellipse cx="70.5" cy="53" rx="3.6" ry="4.6" fill="' + skin + '"/>' +
    '<path d="M44 60h12v9c0 3-2.6 5-6 5s-6-2-6-5z" fill="' + shade + '"/>' +
    '<path d="M30 50c0-13 8.5-21 20-21s20 8 20 21c0 12-8 22-20 22s-20-10-20-22z" fill="' + skin + '"/>';
}
function avFeatures(o) {
  o = o || {};
  const brow = o.brow || '#3A2A20';
  const lip = o.lip || '#A9605A';
  let s = '';
  // brows
  if (o.thickBrows) s += '<path d="M37 45.2c2.2-1.6 6.4-1.6 8.6-.4M54.4 44.8c2.2-1.2 6.4-1.2 8.6.4" stroke="' + brow + '" stroke-width="1.9" stroke-linecap="round" fill="none"/>';
  else s += '<path d="M37.4 45.4c2-1.3 6-1.3 8.2-.2M54.4 45.2c2.2-1.1 6.2-1.1 8.2.2" stroke="' + brow + '" stroke-width="1.3" stroke-linecap="round" fill="none"/>';
  // eyes
  if (o.lashes) {
    s += '<path d="M37.8 50.4c1.6-2.2 5.4-2.2 7 0" stroke="' + AV_LINE + '" stroke-width="1.5" stroke-linecap="round" fill="none"/>' +
         '<path d="M55.2 50.4c1.6-2.2 5.4-2.2 7 0" stroke="' + AV_LINE + '" stroke-width="1.5" stroke-linecap="round" fill="none"/>' +
         '<path d="M44.8 49.6l1.3-1.2M37.8 50.4l-1.2-.9" stroke="' + AV_LINE + '" stroke-width="1" stroke-linecap="round"/>' +
         '<path d="M62.2 49.6l-1.3-1.2M62.2 50.4l1.2-.9" stroke="' + AV_LINE + '" stroke-width="1" stroke-linecap="round"/>';
  } else {
    s += '<ellipse cx="41.3" cy="50.4" rx="1.55" ry="1.9" fill="' + AV_LINE + '"/><ellipse cx="58.7" cy="50.4" rx="1.55" ry="1.9" fill="' + AV_LINE + '"/>';
  }
  // nose
  s += '<path d="M50 52.5c-.4 2.4-1.4 4-1.8 4.8.8.7 2.6.7 3.5 0" stroke="' + (o.noseShade || 'rgba(90,50,30,.38)') + '" stroke-width="1.1" stroke-linecap="round" fill="none"/>';
  // mouth
  if (o.smile) s += '<path d="M45.6 62.2c2.6 2.4 6.2 2.4 8.8 0" stroke="' + lip + '" stroke-width="1.6" stroke-linecap="round" fill="none"/>';
  else s += '<path d="M46 62.6c2.4 1.2 5.6 1.2 8 0" stroke="' + lip + '" stroke-width="1.5" stroke-linecap="round" fill="none"/>';
  if (o.blush) s += '<ellipse cx="37.5" cy="57.5" rx="3.4" ry="1.9" fill="#E58A7A" opacity=".28"/><ellipse cx="62.5" cy="57.5" rx="3.4" ry="1.9" fill="#E58A7A" opacity=".28"/>';
  return s;
}
function avBody(shirt, collar) {
  let s = '<path d="M17 100c0-14.5 13.5-23 33-23s33 8.5 33 23z" fill="' + shirt + '"/>';
  if (collar === 'shirt') s += '<path d="M43.5 76.5 50 84l6.5-7.5 3 1.6L50 90l-9.5-11.9z" fill="#F4F1EA"/>';
  else if (collar === 'crew') s += '<path d="M43 77.2c1.6 3.6 4 5.4 7 5.4s5.4-1.8 7-5.4" stroke="rgba(255,255,255,.35)" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
  else if (collar === 'v') s += '<path d="M44 77.5 50 86l6-8.5" stroke="rgba(255,255,255,.4)" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  return s;
}
function avGlasses(kind) {
  const c = kind === 'round' ? '#3B3330' : '#2A2624';
  if (kind === 'round') return '<g fill="rgba(255,255,255,.18)" stroke="' + c + '" stroke-width="1.3"><circle cx="41.3" cy="50.6" r="6"/><circle cx="58.7" cy="50.6" r="6"/></g><path d="M47.3 50.2c1.6-1.2 3.8-1.2 5.4 0M35.3 50l-5-1.2M64.7 50l5-1.2" stroke="' + c + '" stroke-width="1.2" fill="none"/>';
  return '<g fill="rgba(255,255,255,.16)" stroke="' + c + '" stroke-width="1.3"><rect x="34.6" y="46" width="13" height="9" rx="2.4"/><rect x="52.4" y="46" width="13" height="9" rx="2.4"/></g><path d="M47.6 49.6h4.8M34.6 49l-4.6-1M65.4 49l4.6-1" stroke="' + c + '" stroke-width="1.2" fill="none"/>';
}
const AVATARS = {
  // ---- Boys ----
  'boy-1': { group: 'boys', label: 'Boy 1', svg: () => {
    const skin = '#E8BE9B', sh = '#D9A882';
    return '<circle cx="50" cy="50" r="50" fill="#E9E2D6"/>' + avBody('#2F3A4A', 'shirt') + avFace(skin, sh) +
      '<path d="M29 49c-1-14 8-22 21-22 13 0 21 8 21 20-2-3-4-6-8-7-5 4-14 5-22 3-4 1-8 3-12 6z" fill="#2A211C"/>' +
      '<path d="M29.5 50c-.5-4 0-7 1.5-9M70.5 50c.5-3.5 0-6-1-8" stroke="#2A211C" stroke-width="2.4" stroke-linecap="round"/>' +
      avFeatures({ thickBrows: true, smile: true });
  } },
  'boy-2': { group: 'boys', label: 'Boy 2', svg: () => {
    const skin = '#F1CFB0', sh = '#E0B592';
    return '<circle cx="50" cy="50" r="50" fill="#E3E7EA"/>' + avBody('#6B7A6A', 'crew') + avFace(skin, sh) +
      '<path d="M29.5 48c-1.5-12 7-21 20.5-21 13 0 20.5 9 20.5 21-1.5-4-3-7-5-9-6 2-17 1-24-3-4 3-8 7-12 12z" fill="#8A5A34"/>' +
      '<path d="M41 32c5-3 12-3 17-1" stroke="#A8744A" stroke-width="1.2" fill="none" stroke-linecap="round"/>' +
      avFeatures({ brow: '#6E4526' }) + avGlasses('rect');
  } },
  'boy-3': { group: 'boys', label: 'Boy 3', svg: () => {
    const skin = '#B9825A', sh = '#A56F49';
    let curls = '';
    const pts = [[31,44],[30,38],[34,32],[40,27.5],[46,25.5],[52,25.5],[58,27],[63.5,30.5],[68,36],[70,42],[70.5,47]];
    curls = pts.map((p) => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" fill="#1E1714"/>').join('');
    return '<circle cx="50" cy="50" r="50" fill="#EFE0D2"/>' + avBody('#8C5A3C', 'crew') + avFace(skin, sh) +
      curls + '<path d="M30 47c0-12 8-19 20-19s20 7 20 18c-4-4-9-6-14-5.5-6 .5-12 2-17 4.5-3 1-6 2-9 2z" fill="#1E1714"/>' +
      '<path d="M31 54c0 12 8 21.5 19 21.5s19-9.5 19-21.5c0 4-.5 7-1.5 9.5-2 7-9 11-17.5 11s-15.5-4-17.5-11C31.5 61 31 58 31 54z" fill="#241B17"/>' +
      '<path d="M44.5 59.5c3.5-1.4 7.5-1.4 11 0" stroke="#241B17" stroke-width="2.2" stroke-linecap="round" fill="none"/>' +
      avFeatures({ thickBrows: true, brow: '#1E1714', smile: true, lip: '#8E4E45', noseShade: 'rgba(50,25,15,.45)' });
  } },
  'boy-4': { group: 'boys', label: 'Boy 4', svg: () => {
    const skin = '#D9A377', sh = '#C68E62';
    return '<circle cx="50" cy="50" r="50" fill="#E6E4DA"/>' + avBody('#3E4C63', 'v') + avFace(skin, sh) +
      '<path d="M29.5 47c0-12 8-20 20.5-20s20.5 8 20.5 20c-3-5-7-8-12-8.5-4 2.5-14 4-21 2.5-3 1.5-6 3.5-8 6z" fill="#3B2A22"/>' +
      '<path d="M36 36c3-4 8-6.5 13-6.5" stroke="#5A4337" stroke-width="1.2" fill="none" stroke-linecap="round"/>' +
      '<path d="M32 56c1 10 8 17.5 18 17.5S67 66 68 56c-1 3-2 5.5-3.5 7.5-3 4-8 6.5-14.5 6.5s-11.5-2.5-14.5-6.5C34 61.5 33 59 32 56z" fill="#4A362B" opacity=".55"/>' +
      avFeatures({ brow: '#3B2A22' }) + avGlasses('round');
  } },
  'boy-5': { group: 'boys', label: 'Boy 5', svg: () => {
    const skin = '#7E5238', sh = '#6C4430';
    return '<circle cx="50" cy="50" r="50" fill="#E7DDD0"/>' + avBody('#C9B79C', 'shirt') + avFace(skin, sh) +
      '<path d="M30 48c0-11 8.5-19 20-19s20 8 20 19c-1-2-2-3.5-3-4.5-10 1.5-24 1.5-34 0-1 1-2 2.5-3 4.5z" fill="#16110F"/>' +
      avFeatures({ thickBrows: true, brow: '#16110F', smile: true, lip: '#7A443C', noseShade: 'rgba(30,15,8,.5)' });
  } },
  // ---- Girls ----
  'girl-1': { group: 'girls', label: 'Girl 1', svg: () => {
    const skin = '#F0CDB2', sh = '#DFB495';
    return '<circle cx="50" cy="50" r="50" fill="#F1E3DE"/>' +
      '<path d="M25 78c0-30 4-52 25-52s25 22 25 52c0 10-4 16-8 18H33c-4-2-8-8-8-18z" fill="#4A2E22"/>' +
      avBody('#B98A8E', 'crew') + avFace(skin, sh) +
      '<path d="M29 52c-1-15 8-24 21-24s22 9 21 24c-1-6-4-10-8-12-5 4-15 6-24 3-4 2-8 5-10 9z" fill="#4A2E22"/>' +
      '<path d="M27 54c-1 10 0 18 2 24M73 54c1 10 0 18-2 24" stroke="#4A2E22" stroke-width="5" stroke-linecap="round" fill="none"/>' +
      avFeatures({ lashes: true, brow: '#4A2E22', lip: '#B5645E', blush: true, smile: true });
  } },
  'girl-2': { group: 'girls', label: 'Girl 2', svg: () => {
    const skin = '#DDAE8A', sh = '#C9976F';
    return '<circle cx="50" cy="50" r="50" fill="#E4E6DE"/>' +
      '<path d="M22 100c0-16 4-26 12-32h32c8 6 12 16 12 32z" fill="#7C8471"/>' +
      '<path d="M24 60c0-22 10-36 26-36s26 14 26 36c0 14-4 22-9 28-5 3-11 4-17 4s-12-1-17-4c-5-6-9-14-9-28z" fill="#5E6B5A"/>' +
      avFace(skin, sh) +
      '<path d="M24 60c0-22 10-36 26-36s26 14 26 36c0 14-4 22-9 28-5 3-11 4-17 4s-12-1-17-4c-5-6-9-14-9-28zM30.5 50c0-12 8-20 19.5-20s19.5 8 19.5 20c0 12.5-8 23-19.5 23S30.5 62.5 30.5 50z" fill="#6E7B68" fill-rule="evenodd"/>' +
      '<path d="M30.5 50c0-12 8-20 19.5-20s19.5 8 19.5 20" stroke="#8A9683" stroke-width="1" fill="none"/>' +
      avFeatures({ lashes: true, brow: '#3A2A20', lip: '#A9605A', blush: true });
  } },
  'girl-3': { group: 'girls', label: 'Girl 3', svg: () => {
    const skin = '#C68F68', sh = '#B27B55';
    return '<circle cx="50" cy="50" r="50" fill="#EDE4D6"/>' +
      '<path d="M26 66c-2-26 5-40 24-40s26 14 24 40c0 6-2 9-4 10H30c-2-1-4-4-4-10z" fill="#1F1A18"/>' +
      avBody('#2B2F3A', 'v') + avFace(skin, sh) +
      '<path d="M29 50c-1-14 8-23 21-23s22 9 21 23c-2-5-4-9-7-11-4 5-9 7-17 7-4 0-7-1-10-3-3 2-6 4-8 7z" fill="#1F1A18"/>' +
      avFeatures({ lashes: true, brow: '#1F1A18', lip: '#9C5049', noseShade: 'rgba(50,25,15,.45)' }) + avGlasses('round') +
      '<circle cx="29.8" cy="59" r="1.6" fill="#D9BC72"/><circle cx="70.2" cy="59" r="1.6" fill="#D9BC72"/>';
  } },
  'girl-4': { group: 'girls', label: 'Girl 4', svg: () => {
    const skin = '#8A5A3E', sh = '#764A32';
    let curls = '';
    for (let a = 200; a <= 340; a += 14) { const r = a * Math.PI / 180; curls += '<circle cx="' + (50 + 27 * Math.cos(r)).toFixed(1) + '" cy="' + (50 + 27 * Math.sin(r)).toFixed(1) + '" r="7.5" fill="#221915"/>'; }
    [[24,52],[76,52],[23,60],[77,60],[26,67],[74,67]].forEach((p) => { curls += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="#221915"/>'; });
    return '<circle cx="50" cy="50" r="50" fill="#EFE1D6"/>' + curls +
      avBody('#A8684A', 'crew') + avFace(skin, sh) +
      '<path d="M30 49c0-13 8.5-21 20-21s20 8 20 21c-3-4-6-7-10-8-6 3-14 3-20 0-4 1-7 4-10 8z" fill="#221915"/>' +
      avFeatures({ lashes: true, brow: '#221915', lip: '#8B4640', blush: false, smile: true, noseShade: 'rgba(30,15,8,.5)' }) +
      '<circle cx="70" cy="59.5" r="2" fill="none" stroke="#D9BC72" stroke-width="1.2"/>';
  } },
  'girl-5': { group: 'girls', label: 'Girl 5', svg: () => {
    const skin = '#E9BE9E', sh = '#D6A484';
    return '<circle cx="50" cy="50" r="50" fill="#E6E3EC"/>' +
      '<circle cx="71" cy="30" r="9" fill="#7A5638"/>' +
      '<path d="M28 56c-1-20 8-30 22-30s23 10 22 30c-2-4-3-8-3-12H31c0 4-1 8-3 12z" fill="#7A5638"/>' +
      avBody('#5B6E86', 'crew') + avFace(skin, sh) +
      '<path d="M29.5 49c0-12 8.5-21 20.5-21s20.5 9 20.5 21c-3-6-7-9-12-10-6 3-17 4-23 2-3 2-5 5-6 8z" fill="#7A5638"/>' +
      avFeatures({ lashes: true, brow: '#5A3E28', lip: '#B0645C', blush: true }) +
      '<path d="M43 77.5c2 3 4.5 4.5 7 4.5s5-1.5 7-4.5" stroke="#D9BC72" stroke-width="1.2" fill="none"/>';
  } }
};
function avatarSvg(id) {
  const a = AVATARS[id];
  if (!a) return '';
  return '<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' + a.svg() + '</svg>';
}


  const ACCT_DEFAULT_ICON = '<svg class="acct-default" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.8 20.2c1.2-3.6 3.9-5.4 7.2-5.4s6 1.8 7.2 5.4"/></svg>';

  function profileKey(client) {
    if (isStaffSession()) return 'webs_profile_staff';
    if (isEmployeeSession()) return 'webs_profile_employee_' + ((activeSession.email || 'member').toLowerCase());
    return 'webs_profile_' + (client || currentClient);
  }
  function defaultAccountName() {
    if (isStaffSession()) return (activeSession && activeSession.displayName) || 'Farah';
    if (isEmployeeSession()) return ((activeSession.displayName || '').trim().split(/\s+/)[0]) || '';
    return GREET_NAMES[currentClient] || '';
  }
  function loadProfile(client) {
    try {
      const raw = localStorage.getItem(profileKey(client));
      const p = raw ? JSON.parse(raw) : {};
      return { name: typeof p.name === 'string' ? p.name : '', age: p.age || '', avatar: p.avatar || null };
    } catch (e) { return { name: '', age: '', avatar: null }; }
  }
  function displayName() {
    if (isStaffSession() || isEmployeeSession()) {
      const p = loadProfile();
      return (p.name && p.name.trim()) || defaultAccountName() || 'there';
    }
    const p = loadProfile();
    return (p.name && p.name.trim()) || GREET_NAMES[currentClient] || 'there';
  }
  function avatarMarkup(av) {
    if (av && av.type === 'photo' && typeof av.data === 'string' && av.data.indexOf('data:image/') === 0) return '<img src="' + av.data + '" alt="">';
    if (av && av.type === 'character' && AVATARS[av.id]) return avatarSvg(av.id);
    return ACCT_DEFAULT_ICON;
  }

  let acctDraft = null;

  function renderAccountButtons() {
    const p = loadProfile();
    const html = avatarMarkup(p.avatar);
    document.querySelectorAll('[data-account-avatar]').forEach((el) => { el.innerHTML = html; });
    const nm = $('side-account-name');
    if (nm) nm.textContent = displayName();
  }

  function renderAccountPreview() {
    if (!acctDraft) return;
    $('acct-preview-avatar').innerHTML = avatarMarkup(acctDraft.avatar);
    const typed = $('acct-name').value.trim();
    $('acct-preview-name').textContent = typed || defaultAccountName() || 'Your name';
    const age = $('acct-age').value.trim();
    $('acct-preview-age').innerHTML = age ? 'Age <span class="num">' + esc(age) + '</span>' : 'Age not added yet';
    const sel = acctDraft.avatar && acctDraft.avatar.type === 'character' ? acctDraft.avatar.id : '';
    document.querySelectorAll('.acct-pick').forEach((b) => {
      const on = b.dataset.avatar === sel;
      b.classList.toggle('selected', on);
      b.setAttribute('aria-checked', on ? 'true' : 'false');
    });
    const hasPhoto = !!(acctDraft.avatar && acctDraft.avatar.type === 'photo');
    $('acct-remove-photo').hidden = !hasPhoto;
    $('acct-preview-avatar').classList.toggle('is-photo', hasPhoto);
  }

  function buildAvatarPickers() {
    ['boys', 'girls'].forEach((g) => {
      const box = $('acct-' + g);
      if (!box || box.children.length) return;
      Object.keys(AVATARS).filter((k) => AVATARS[k].group === g).forEach((k, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'acct-pick';
        b.dataset.avatar = k;
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-checked', 'false');
        b.setAttribute('aria-label', (g === 'boys' ? 'Boy' : 'Girl') + ' character ' + (i + 1));
        b.innerHTML = avatarSvg(k);
        b.addEventListener('click', () => {
          if (!acctDraft) return;
          acctDraft.avatar = (acctDraft.avatar && acctDraft.avatar.type === 'character' && acctDraft.avatar.id === k) ? null : { type: 'character', id: k };
          renderAccountPreview();
        });
        box.appendChild(b);
      });
    });
  }

  function openAccount() {
    closeAllSheets();
    buildAvatarPickers();
    const p = loadProfile();
    acctDraft = { avatar: p.avatar };
    $('acct-name').value = (p.name && p.name.trim()) || defaultAccountName() || '';
    $('acct-age').value = p.age || '';
    $('acct-photo-input').value = '';
    renderAccountPreview();
    if (typeof renderTeamAccess === 'function') renderTeamAccess();
    if (typeof renderSecurity === 'function') renderSecurity();
    if (typeof refreshFaceIdUi === 'function') refreshFaceIdUi();
    openSheet('sheet-account');
  }

  function saveAccount() {
    if (!acctDraft) return;
    const name = $('acct-name').value.trim().slice(0, 40);
    let age = $('acct-age').value.trim();
    if (age) {
      const n = parseInt(age, 10);
      if (!isFinite(n) || n < 10 || n > 100) { showToast('Please enter an age between 10 and 100'); $('acct-age').focus(); return; }
      age = String(n);
    }
    const def = defaultAccountName() || '';
    const data = { name: name === def ? '' : name, age: age, avatar: acctDraft.avatar };
    try { localStorage.setItem(profileKey(), JSON.stringify(data)); } catch (e) { showToast('Could not save — storage is full'); return; }
    updateGreeting();
    renderAccountButtons();
    closeAllSheets();
    showToast('Account saved ✓');
  }

  function resizePhoto(file, cb) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 160;
        const cv = document.createElement('canvas');
        cv.width = size; cv.height = size;
        const ctx = cv.getContext('2d');
        const s = Math.min(img.naturalWidth, img.naturalHeight);
        const sx = (img.naturalWidth - s) / 2, sy = (img.naturalHeight - s) / 2;
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, sx, sy, s, s, 0, 0, size, size);
        let out;
        try { out = cv.toDataURL('image/webp', 0.86); } catch (e) { out = ''; }
        if (!out || out.indexOf('data:image/webp') !== 0) out = cv.toDataURL('image/jpeg', 0.86);
        cb(out);
      };
      img.onerror = () => showToast('Could not read that image');
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  document.querySelectorAll('[data-account-open]').forEach((b) => b.addEventListener('click', openAccount));
  $('acct-save').addEventListener('click', saveAccount);
  $('acct-name').addEventListener('input', renderAccountPreview);
  $('acct-age').addEventListener('input', renderAccountPreview);
  $('acct-photo-input').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    resizePhoto(f, (data) => { if (acctDraft) { acctDraft.avatar = { type: 'photo', data: data }; renderAccountPreview(); } });
  });
  $('acct-remove-photo').addEventListener('click', () => { if (acctDraft) { acctDraft.avatar = null; renderAccountPreview(); } });
  $('sheet-account').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target && e.target.classList.contains('acct-input')) {
      if (e.target.closest && e.target.closest('#team-request-form, #recovery-form, #password-form')) return;
      e.preventDefault();
      saveAccount();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && $('sheet-account').classList.contains('open')) closeAllSheets();
  });

  // ===================== webs-v19 / v21: Vault · Social & Account Logins =====================
  const SV = (inner) => '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + inner + '</svg>';
  const SOCIAL_SLOTS = [
    { id: 'instagram', name: 'Instagram', userLabel: 'Username', placeholder: '@username',
      icon: SV('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6" fill="currentColor"/>') },
    { id: 'tiktok', name: 'TikTok', userLabel: 'Username', placeholder: '@username',
      icon: SV('<path d="M14 3v11.2a3.8 3.8 0 1 1-3.8-3.8"/><path d="M14 3c.4 2.8 2.2 4.6 5 5"/>') },
    { id: 'snapchat', name: 'Snapchat', userLabel: 'Username', placeholder: 'username',
      icon: SV('<path d="M12 3c3 0 5 2.2 5 5.2v2.1c.6.2 1.2 0 1.7-.2.6-.2 1.1.5.6.9-.8.6-1.8.9-2.3 1.4.5 1.6 2 2.8 3.6 3.2.5.1.5.7 0 .9-.8.3-1.6.4-2 .8-.2.2-.1.7-.4.9-.5.3-1.4-.1-2.3-.1-1 0-1.8 1.2-3.9 1.2s-2.9-1.2-3.9-1.2c-.9 0-1.8.4-2.3.1-.3-.2-.2-.7-.4-.9-.4-.4-1.2-.5-2-.8-.5-.2-.5-.8 0-.9 1.6-.4 3.1-1.6 3.6-3.2-.5-.5-1.5-.8-2.3-1.4-.5-.4 0-1.1.6-.9.5.2 1.1.4 1.7.2V8.2C7 5.2 9 3 12 3z"/>') },
    { id: 'youtube', name: 'YouTube', userLabel: 'Email or channel', placeholder: 'email or channel',
      icon: SV('<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10.2 9.2v5.6l4.6-2.8z"/>') },
    { id: 'facebook', name: 'Facebook', userLabel: 'Username or email', placeholder: 'username or email',
      icon: SV('<path d="M14.5 8.5H17V5h-2.5A3.5 3.5 0 0 0 11 8.5V11H8.5v3.5H11V21h3.5v-6.5H17l.5-3.5h-3V9a.5.5 0 0 1 .5-.5z"/>') },
    { id: 'x', name: 'X (Twitter)', userLabel: 'Username or email', placeholder: '@username or email',
      icon: SV('<path d="M4 4l16 16"/><path d="M20 4 4 20"/>') },
    { id: 'linkedin', name: 'LinkedIn', userLabel: 'Email', placeholder: 'email',
      icon: SV('<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M7.5 10.5V17"/><circle cx="7.5" cy="7.3" r=".7" fill="currentColor"/><path d="M11 17v-6.5M11 13.5c0-1.8 1-3 2.6-3s2.4 1.2 2.4 3V17"/>') },
    { id: 'whatsapp', name: 'WhatsApp Business', userLabel: 'Phone number', placeholder: 'Include country code',
      icon: SV('<path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3z"/><path d="M9 8.5c.3 2.8 3.7 6.2 6.5 6.5l1-1.5-2-1-1 .8a5 5 0 0 1-2.8-2.8l.8-1-1-2z"/>') },
    { id: 'google', name: 'Google Account Manager', userLabel: 'Google email', placeholder: 'name@company.com',
      icon: SV('<path d="M20.5 12.2c0 4.8-3.3 8-8.5 8a8.2 8.2 0 1 1 5.6-14.2"/><path d="M20.5 12.2H12.3"/>') }
  ];
  const CUSTOM_ICON = SV('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>');
  const socialShown = {};
  let socialEditing = null;
  let customAdding = false;

  function socialKey() { return 'webs_vault_social_' + currentClient; }
  function loadSocial() {
    try { const v = JSON.parse(localStorage.getItem(socialKey()) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; }
  }
  function saveSocial(data) {
    try { localStorage.setItem(socialKey(), JSON.stringify(data)); return true; } catch (e) { showToast('Could not save — storage is full'); return false; }
  }
  function allSlots(data) {
    const custom = Array.isArray(data.__custom) ? data.__custom : [];
    return SOCIAL_SLOTS.concat(custom.map((c) => ({ id: c.id, name: c.name || 'Custom Account', userLabel: 'Username or email', placeholder: 'username or email', icon: CUSTOM_ICON, custom: true })));
  }

  function renderSocial() {
    const grid = $('social-grid');
    if (!grid) return;
    const data = loadSocial();
    let html = allSlots(data).map((s) => {
      const v = data[s.id];
      const filled = !!(v && (v.user || v.pass));
      const head = '<div class="social-card-top"><div class="social-id"><span class="social-ico">' + s.icon + '</span><div><div class="social-name">' + esc(s.name) + '</div>' +
        (filled ? '' : '<div class="social-empty">Not added yet</div>') + '</div></div>';
      if (socialEditing === s.id) {
        return '<div class="social-card" data-social="' + s.id + '">' + head + '</div>' +
          '<div class="social-form">' +
            '<label class="acct-field"><span class="acct-label">' + s.userLabel + '</span><input class="acct-input" type="text" autocomplete="off" data-social-user placeholder="' + esc(s.placeholder) + '" value="' + esc((v && v.user) || '') + '"></label>' +
            '<label class="acct-field"><span class="acct-label">Password</span><input class="acct-input" type="password" autocomplete="new-password" data-social-pass placeholder="Password" value="' + esc((v && v.pass) || '') + '"></label>' +
            '<div class="social-form-actions"><button class="btn sm" type="button" data-social-cancel>Cancel</button><button class="btn sm primary" type="button" data-social-save>Save</button></div>' +
            (s.custom ? '<button class="acct-link social-remove" type="button" data-social-delete>Delete this account slot</button>' : (filled ? '<button class="acct-link social-remove" type="button" data-social-remove>Remove</button>' : '')) +
          '</div></div>';
      }
      if (!filled) {
        return '<div class="social-card" data-social="' + s.id + '">' + head + '<div class="social-top-actions"><button class="btn sm" type="button" data-social-edit>Add</button>' +
          (s.custom ? '<button class="btn sm" type="button" data-social-delete aria-label="Delete ' + esc(s.name) + '">Delete</button>' : '') + '</div></div></div>';
      }
      const shown = !!socialShown[s.id];
      return '<div class="social-card" data-social="' + s.id + '">' + head + '<button class="btn sm" type="button" data-social-edit>Edit</button></div>' +
        '<div class="social-rows">' +
          '<div class="kv-row"><span class="kv-key">' + s.userLabel + '</span><span class="kv-val">' + esc(v.user || '—') + '</span></div>' +
          '<div class="kv-row"><span class="kv-key">Password</span><span class="kv-val mono">' + (v.pass ? (shown ? esc(v.pass) : '••••••••••') : '—') + '</span></div>' +
        '</div>' +
        '<div class="social-actions">' +
          (v.pass ? '<button class="btn sm" type="button" data-social-show>' + (shown ? 'Hide' : 'Show') + '</button>' : '') +
          '<button class="btn sm accent-outline" type="button" data-social-copy>Copy</button>' +
        '</div></div>';
    }).join('');
    if (customAdding) {
      html += '<div class="social-card social-custom-new" data-social="__new">' +
        '<div class="social-card-top"><div class="social-id"><span class="social-ico">' + CUSTOM_ICON + '</span><div><div class="social-name">New Custom Account</div><div class="social-empty">e.g. Pinterest, Shopify, Mailchimp</div></div></div></div>' +
        '<div class="social-form">' +
          '<label class="acct-field"><span class="acct-label">Platform name</span><input class="acct-input" type="text" autocomplete="off" data-custom-name placeholder="Platform name"></label>' +
          '<label class="acct-field"><span class="acct-label">Username or email</span><input class="acct-input" type="text" autocomplete="off" data-social-user placeholder="username or email"></label>' +
          '<label class="acct-field"><span class="acct-label">Password</span><input class="acct-input" type="password" autocomplete="new-password" data-social-pass placeholder="Password"></label>' +
          '<div class="social-form-actions"><button class="btn sm" type="button" data-custom-cancel>Cancel</button><button class="btn sm primary" type="button" data-custom-save>Save</button></div>' +
        '</div></div>';
    } else {
      html += '<button class="social-card social-add-tile" type="button" data-social-add-tile><span class="social-add-plus" aria-hidden="true">+</span><span>Add Custom Account</span></button>';
    }
    grid.innerHTML = html;
  }

  (function bindSocial() {
    const grid = $('social-grid');
    if (!grid) return;
    grid.addEventListener('click', (e) => {
      if (e.target.closest('[data-social-add-tile]')) {
        customAdding = true; socialEditing = null; renderSocial();
        const inp = grid.querySelector('[data-custom-name]');
        if (inp) { inp.focus(); inp.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
        return;
      }
      const card = e.target.closest('[data-social]');
      if (!card) return;
      const id = card.dataset.social;
      const data = loadSocial();
      if (id === '__new') {
        if (e.target.closest('[data-custom-cancel]')) { customAdding = false; renderSocial(); }
        else if (e.target.closest('[data-custom-save]')) {
          const name = card.querySelector('[data-custom-name]').value.trim();
          const user = card.querySelector('[data-social-user]').value.trim();
          const pass = card.querySelector('[data-social-pass]').value;
          if (!name) { showToast('Enter the platform name'); return; }
          const cid = 'custom-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
          if (!Array.isArray(data.__custom)) data.__custom = [];
          data.__custom.push({ id: cid, name: name });
          if (user || pass) data[cid] = { user: user, pass: pass };
          if (saveSocial(data)) { customAdding = false; renderSocial(); showToast(name + ' added ✓'); }
        }
        return;
      }
      const slot = allSlots(data).find((s) => s.id === id);
      if (!slot) return;
      if (e.target.closest('[data-social-edit]')) {
        socialEditing = id; customAdding = false; renderSocial();
        const inp = grid.querySelector('[data-social="' + id + '"] [data-social-user]');
        if (inp) inp.focus();
      } else if (e.target.closest('[data-social-cancel]')) {
        socialEditing = null; renderSocial();
      } else if (e.target.closest('[data-social-save]')) {
        const user = card.querySelector('[data-social-user]').value.trim();
        const pass = card.querySelector('[data-social-pass]').value;
        if (!user && !pass) { showToast('Enter a username or password'); return; }
        data[id] = { user: user, pass: pass };
        if (saveSocial(data)) { socialEditing = null; renderSocial(); showToast(slot.name + ' saved ✓');
        }
      } else if (e.target.closest('[data-social-remove]')) {
        delete data[id];
        if (saveSocial(data)) { socialEditing = null; delete socialShown[id]; renderSocial(); showToast(slot.name + ' removed'); }
      } else if (e.target.closest('[data-social-delete]')) {
        data.__custom = (Array.isArray(data.__custom) ? data.__custom : []).filter((c) => c.id !== id);
        delete data[id];
        if (saveSocial(data)) { socialEditing = null; delete socialShown[id]; renderSocial(); showToast(slot.name + ' deleted'); }
      } else if (e.target.closest('[data-social-show]')) {
        socialShown[id] = !socialShown[id]; renderSocial();
      } else if (e.target.closest('[data-social-copy]')) {
        const v = data[id] || {};
        copyText(slot.name + ' — ' + slot.userLabel + ': ' + (v.user || '') + ' | Password: ' + (v.pass || ''), slot.name + ' login copied ✓');
      }
    });
  })();


  // ===================== webs-v19: photo Draw / Mark up =====================
  let markupSaved = false;
  const mk = { img: null, strokes: [], color: '#E5484D', size: 6, drawing: null };

  function mkCanvas() { return $('markup-canvas'); }

  function mkRedraw() {
    const cv = mkCanvas();
    if (!cv || !mk.img) return;
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(mk.img, 0, 0, cv.width, cv.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    mk.strokes.forEach((st) => {
      if (!st.pts.length) return;
      ctx.strokeStyle = st.color;
      ctx.fillStyle = st.color;
      ctx.lineWidth = st.size;
      if (st.pts.length === 1) {
        ctx.beginPath(); ctx.arc(st.pts[0].x, st.pts[0].y, st.size / 2, 0, Math.PI * 2); ctx.fill();
        return;
      }
      ctx.beginPath();
      ctx.moveTo(st.pts[0].x, st.pts[0].y);
      for (let i = 1; i < st.pts.length; i++) ctx.lineTo(st.pts[i].x, st.pts[i].y);
      ctx.stroke();
    });
  }

  function openMarkup(file) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        mk.img = img;
        mk.strokes = [];
        markupSaved = false;
        const cv = mkCanvas();
        const maxSide = 1400;
        const k = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
        cv.width = Math.round(img.naturalWidth * k);
        cv.height = Math.round(img.naturalHeight * k);
        $('markup').hidden = false;
        $('markup-hint').textContent = 'Draw on the photo to circle or mark what should change, then tap Save.';
        $('markup-hint').classList.remove('saved');
        mkRedraw();
      };
      img.onerror = () => showToast('Could not read that image');
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function closeMarkup() {
    mk.img = null; mk.strokes = []; markupSaved = false;
    if ($('markup')) $('markup').hidden = true;
  }

  (function bindMarkup() {
    const cv = mkCanvas();
    if (!cv) return;
    const pt = (e) => {
      const r = cv.getBoundingClientRect();
      return { x: (e.clientX - r.left) * (cv.width / r.width), y: (e.clientY - r.top) * (cv.height / r.height) };
    };
    cv.addEventListener('pointerdown', (e) => {
      if (!mk.img) return;
      e.preventDefault();
      try { cv.setPointerCapture(e.pointerId); } catch (err) {}
      const r = cv.getBoundingClientRect();
      mk.drawing = { color: mk.color, size: mk.size * (cv.width / r.width), pts: [pt(e)] };
      mk.strokes.push(mk.drawing);
      mkRedraw();
    });
    cv.addEventListener('pointermove', (e) => {
      if (!mk.drawing) return;
      e.preventDefault();
      mk.drawing.pts.push(pt(e));
      mkRedraw();
    });
    const end = () => {
      if (!mk.drawing) return;
      mk.drawing = null;
      markupSaved = false;
      $('markup-hint').classList.remove('saved');
    };
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);

    document.querySelectorAll('[data-mk-color]').forEach((b) => b.addEventListener('click', () => {
      mk.color = b.dataset.mkColor;
      document.querySelectorAll('[data-mk-color]').forEach((o) => {
        o.classList.toggle('active', o === b);
        o.setAttribute('aria-checked', o === b ? 'true' : 'false');
      });
    }));
    $('markup-size').addEventListener('input', (e) => { mk.size = Number(e.target.value) || 6; });
    $('markup-undo').addEventListener('click', () => { mk.strokes.pop(); mkRedraw(); markupSaved = false; });
    $('markup-clear').addEventListener('click', () => { mk.strokes = []; mkRedraw(); markupSaved = false; $('markup-hint').classList.remove('saved'); });
    $('markup-remove').addEventListener('click', () => {
      $('photo-input').value = '';
      $('photo-label').textContent = 'Add photo';
      closeMarkup();
    });
    $('markup-save').addEventListener('click', () => {
      if (!mk.img) return;
      mkRedraw();
      markupSaved = true;
      $('photo-label').textContent = mk.strokes.length ? 'Photo + mark-up attached ✓' : 'Photo attached ✓';
      $('markup-hint').textContent = mk.strokes.length ? 'Mark-up saved ✓ — it will go with your photo.' : 'Photo saved ✓';
      $('markup-hint').classList.add('saved');
      showToast('Mark-up saved ✓');
    });
  })();

  // ===================== webs-v19: Send Request confirmation =====================
  function showConfirm() {
    const ov = $('confirm-overlay');
    ov.hidden = false;
    ov.classList.remove('play');
    void ov.offsetWidth;
    requestAnimationFrame(() => { ov.classList.add('show', 'play'); });
    setTimeout(() => { const d = $('confirm-done'); if (d) d.focus({ preventScroll: true }); }, 400);
  }
  function hideConfirm() {
    const ov = $('confirm-overlay');
    ov.classList.remove('show');
    setTimeout(() => { ov.hidden = true; ov.classList.remove('play'); }, 350);
  }
  $('confirm-done').addEventListener('click', hideConfirm);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('confirm-overlay').hidden) hideConfirm(); });


  // ===================== webs-v20: Webs wordmark in top nav -> Home (never an external site) =====================
  if ($('topnav-home')) $('topnav-home').addEventListener('click', () => switchTab('home'));

  // ===================== webs-v20: Home screen animation (CEO-approved preview motion) =====================
  (function homeAnimation() {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const seg = (t, s, e) => clamp((t - s) / (e - s));
    const easeOut = (x) => 1 - Math.pow(1 - x, 3);
    const easeInOut = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    const home = $('screen-home');
    if (!home) return;
    let raf = 0;
    const counters = ['m-leads', 'm-visits', 'm-uptime', 'home-growth'].map((id) => $(id)).filter(Boolean);
    const targets = new Map();
    function parseNum(txt) {
      const m = String(txt).match(/^([^\d-]*)(-?[\d,]*\.?\d+)(.*)$/);
      if (!m) return null;
      const raw = m[2].replace(/,/g, '');
      const dec = raw.indexOf('.') >= 0 ? raw.split('.')[1].length : 0;
      return { pre: m[1], val: parseFloat(raw), post: m[3], dec: dec, comma: m[2].indexOf(',') >= 0 };
    }
    function fmtNum(p, k) {
      const v = p.val * k;
      let s = p.dec ? v.toFixed(p.dec) : String(Math.round(v));
      if (p.comma) s = Number(s).toLocaleString('en-US', { minimumFractionDigits: p.dec, maximumFractionDigits: p.dec });
      return p.pre + s + p.post;
    }
    function items() {
      const list = [];
      const greet = document.querySelector('.home-hello');
      if (greet) list.push([greet, 0.0]);
      const blocks = [home.querySelector('.home-hero'), ...home.querySelectorAll('.action-card'),
        home.querySelector('.home-updates-head'), home.querySelector('.home-updates'),
        home.querySelector('.home-win'), home.querySelector('.home-care')].filter(Boolean);
      blocks.forEach((el, i) => list.push([el, 0.28 + i * 0.075]));
      const ceo = $('ceo-home-banner');
      if (ceo) list.push([ceo, 0.2]);
      return list;
    }
    function clearStyles(list) {
      list.forEach(([el]) => { el.style.opacity = ''; el.style.transform = ''; });
    }
    function placeDot() { pinChartDot(); }
    function finish() {
      cancelAnimationFrame(raf);
      clearStyles(items());
      counters.forEach((el) => { if (targets.has(el)) el.textContent = targets.get(el).text; });
      const line = $('chart-line'), area = $('chart-area'), rect = $('area-rect'), dot = $('chart-dot');
      if (line) { line.style.strokeDasharray = ''; line.style.strokeDashoffset = ''; }
      if (area) area.style.opacity = '';
      if (rect) rect.setAttribute('width', '320');
      if (dot) { dot.style.opacity = ''; dot.style.transform = ''; placeDot(); }
    }
    function play() {
      cancelAnimationFrame(raf);
      if (reduce) { finish(); return; }
      counters.forEach((el) => {
        const cur = targets.get(el);
        const txt = (cur && el.dataset.animating === '1') ? cur.text : el.textContent;
        const p = parseNum(txt);
        if (p) targets.set(el, { text: txt, p: p });
        el.dataset.animating = '1';
      });
      const list = items();
      const line = $('chart-line'), area = $('chart-area'), rect = $('area-rect'), dot = $('chart-dot');
      const t0 = performance.now();
      const DUR = 2.6;
      function frame(now) {
        const t = (now - t0) / 1000;
        list.forEach(([el, s]) => {
          const p = easeOut(seg(t, s, s + 0.6));
          el.style.opacity = String(p);
          el.style.transform = 'translateY(' + ((1 - p) * (s === 0 ? 8 : 10)) + 'px)';
        });
        counters.forEach((el, i) => {
          const tg = targets.get(el);
          if (tg) el.textContent = fmtNum(tg.p, easeOut(seg(t, 0.42 + i * 0.07, 1.27 + i * 0.07)));
        });
        const dp = easeInOut(seg(t, 0.85, 2.2));
        if (line) { line.style.strokeDasharray = '1'; line.style.strokeDashoffset = String(1 - dp); }
        if (rect) rect.setAttribute('width', String(320 * dp));
        if (area) area.style.opacity = String(easeOut(seg(t, 1.1, 2.4)));
        if (dot) {
          placeDot();
          const dIn = easeOut(seg(t, 2.1, 2.5));
          dot.style.opacity = String(dIn);
          dot.style.transform = 'scale(' + (0.6 + 0.4 * dIn) + ')';
        }
        if (t < DUR) raf = requestAnimationFrame(frame);
        else { counters.forEach((el) => { el.dataset.animating = ''; }); finish(); }
      }
      raf = requestAnimationFrame(frame);
    }
    window.addEventListener('resize', placeDot);
    // Play when Home opens (tab switch) and on first load once the globe loader has faded.
    document.querySelectorAll('[data-tab="home"], [data-go-tab="home"], #topnav-home').forEach((b) => {
      b.addEventListener('click', () => setTimeout(play, 0));
    });
    const loader = $('loader');
    let started = false;
    const start = () => { if (started) return; started = true; finish(); placeDot(); };
    if (window.ResizeObserver) {
      const svg = $('chart-wrap') && $('chart-wrap').querySelector('svg');
      if (svg) new ResizeObserver(() => placeDot()).observe(svg);
    }
    if (loader && !loader.classList.contains('hidden')) {
      const mo = new MutationObserver(() => { if (loader.classList.contains('hidden')) { mo.disconnect(); start(); } });
      mo.observe(loader, { attributes: true, attributeFilter: ['class'] });
      setTimeout(start, 9000);
    } else start();
    window.websPlayHomeAnimation = play;
  })();

  // ===================== webs-v20: Free Up · Preview & IP Protection gate =====================
  (function ipGate() {
    const TERMS_VERSION = 'Webs-IP-v1';
    const gate = $('ip-gate'), preview = $('ip-preview'), receipt = $('ip-receipt');
    if (!gate || !$('ip-launch-btn')) return;
    const CLIENT_LABEL = { bd: 'Black Diamond', awtar: 'Awtar Music Institute', gb: 'Golden Balloon', ceo: 'CEO Mode' };
    const key = () => 'webs_ip_agreements_' + currentClient;
    const load = () => { try { return JSON.parse(localStorage.getItem(key()) || '[]') || []; } catch (e) { return []; } };
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    let lastRecord = null;
    function fmtTime(iso) {
      const d = new Date(iso);
      if (isNaN(d)) return iso;
      return d.toLocaleString('en-GB', { timeZone: 'Asia/Dubai', day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' UTC+4';
    }
    function refreshProof() {
      const list = load();
      const box = $('ip-proof');
      if (!box) return;
      if (!list.length) { box.hidden = true; return; }
      const r = list[list.length - 1];
      box.hidden = false;
      $('ip-proof-name').textContent = r.name;
      $('ip-proof-time').textContent = fmtTime(r.timestampISO);
    }
    function valid() {
      return $('ip-name').value.trim().length >= 2 && $('ip-company').value.trim().length >= 2 && $('ip-agree').checked;
    }
    function syncBtn() { $('ip-accept-btn').disabled = !valid(); }
    function openGate() {
      closeAllSheets();
      const list = load();
      $('ip-error').hidden = true;
      if (list.length) {
        const r = list[list.length - 1];
        if (!$('ip-name').value) $('ip-name').value = r.name || '';
        if (!$('ip-company').value) $('ip-company').value = r.company || '';
      }
      syncBtn();
      gate.hidden = false;
      setTimeout(() => $('ip-name').focus(), 60);
    }
    function closeGate() { gate.hidden = true; }
    function receiptRows(r) {
      return [
        ['Full name', r.name], ['Company', r.company], ['Client portal', CLIENT_LABEL[r.client] || r.client],
        ['Accepted at', fmtTime(r.timestampISO)], ['Timestamp (ISO)', r.timestampISO],
        ['Terms version', r.termsVersion], ['Device', r.userAgent]
      ];
    }
    function showReceipt(r) {
      if (!r) return;
      lastRecord = r;
      $('ip-receipt-rows').innerHTML = receiptRows(r).map(([k, v]) => '<div><dt>' + esc(k) + '</dt><dd' + (k.indexOf('Timestamp') >= 0 || k.indexOf('Accepted') >= 0 ? ' class="num"' : '') + '>' + esc(v) + '</dd></div>').join('');
      receipt.hidden = false;
    }
    function receiptText(r) {
      return ['WEBS — ACCEPTANCE PROOF RECEIPT', 'Webs Preview & IP Protection Agreement', ''].concat(
        receiptRows(r).map(([k, v]) => (k + ': ' + v)),
        ['', 'Accepted terms:',
          '- All preview designs, layouts, copy, structure and code remain the exclusive intellectual property of Webs until paid in full.',
          '- Copying, screenshotting for AI recreation, cloning or rebuilding any part of the preview without payment is prohibited.',
          '- Unauthorised use is subject to applicable copyright law and DMCA enforcement, including Google Search copyright delisting and web-host suspension/takedown.',
          '- Trial preview links auto-expire after 7 days and carry a "Webs PREVIEW · UNLICENSED" watermark.']
      ).join('\n');
    }
    function download(r) {
      if (!r) return;
      const blob = new Blob([receiptText(r)], { type: 'text/plain;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'Webs_IP_Acceptance_' + String(r.client) + '_' + String(r.timestampISO).replace(/[:.]/g, '-') + '.txt';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    }
    function buildWatermark() {
      const wm = $('ip-watermark');
      if (wm.childElementCount) return;
      let html = '';
      for (let i = 0; i < 90; i++) html += '<span>Webs PREVIEW · UNLICENSED</span>';
      wm.innerHTML = html;
    }
    function openPreview(r) {
      const c = CLIENTS[currentClient] || {};
      const name = CLIENT_LABEL[currentClient] || c.name || 'Your Business';
      const exp = new Date(new Date(r.timestampISO).getTime() + 7 * 86400000);
      $('ip-preview-site').innerHTML =
        '<div class="pv-frame">' +
          '<div class="pv-nav"><span class="pv-brand">' + esc(name) + '</span><span class="pv-links"><span>Home</span><span>About</span><span>Services</span><span>Contact</span></span></div>' +
          '<div class="pv-hero"><div class="pv-kicker">Website preview concept</div><div class="pv-title">A refined home for ' + esc(name) + '</div>' +
          '<p class="pv-sub">A clean, elegant layout prepared by Webs — structure, copy and design shown here are part of your Free Up trial preview.</p><span class="pv-cta">Get in touch</span></div>' +
          '<div class="pv-cards"><div class="pv-card"><h4>Our Services</h4><p>Clear presentation of what you offer, designed to convert visitors.</p></div>' +
          '<div class="pv-card"><h4>Why Choose Us</h4><p>Trust signals, reviews and a polished brand story.</p></div>' +
          '<div class="pv-card"><h4>Contact</h4><p>One-tap WhatsApp, call and location for every visitor.</p></div></div>' +
          '<div class="pv-foot">' + esc(c.domain || '') + ' · Preview by Webs</div>' +
        '</div>' +
        '<div class="pv-expire num">Trial preview expires ' + esc(fmtTime(exp.toISOString())) + '</div>';
      buildWatermark();
      lastRecord = r;
      preview.hidden = false;
    }
    function closePreview() { preview.hidden = true; }

    $('ip-launch-btn').addEventListener('click', openGate);
    $('ip-gate-close').addEventListener('click', closeGate);
    gate.addEventListener('click', (e) => { if (e.target === gate) closeGate(); });
    ['ip-name', 'ip-company'].forEach((id) => $(id).addEventListener('input', syncBtn));
    $('ip-agree').addEventListener('change', syncBtn);
    $('ip-accept-btn').addEventListener('click', () => {
      if (!valid()) { $('ip-error').textContent = 'Please enter your full name and company, and accept the terms.'; $('ip-error').hidden = false; return; }
      const rec = {
        name: $('ip-name').value.trim(),
        company: $('ip-company').value.trim(),
        client: currentClient,
        timestampISO: new Date().toISOString(),
        userAgent: navigator.userAgent,
        termsVersion: TERMS_VERSION
      };
      const list = load();
      list.push(rec);
      try { localStorage.setItem(key(), JSON.stringify(list)); } catch (e) {}
      lastRecord = rec;
      closeGate();
      refreshProof();
      openPreview(rec);
    });
    $('ip-proof-view').addEventListener('click', () => { const l = load(); showReceipt(l[l.length - 1]); });
    $('ip-proof-download').addEventListener('click', () => { const l = load(); download(l[l.length - 1]); });
    $('ip-preview-proof').addEventListener('click', () => showReceipt(lastRecord || load().slice(-1)[0]));
    $('ip-preview-close').addEventListener('click', closePreview);
    $('ip-receipt-close').addEventListener('click', () => { receipt.hidden = true; });
    $('ip-receipt-download').addEventListener('click', () => download(lastRecord));
    $('ip-receipt-print').addEventListener('click', () => window.print());
    receipt.addEventListener('click', (e) => { if (e.target === receipt) receipt.hidden = true; });
    // Preview protection: no context menu / copying inside the preview
    const stage = $('ip-preview-stage');
    ['contextmenu', 'copy', 'cut', 'dragstart', 'selectstart'].forEach((ev) => stage.addEventListener(ev, (e) => e.preventDefault()));
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (!receipt.hidden) receipt.hidden = true;
      else if (!preview.hidden) closePreview();
      else if (!gate.hidden) closeGate();
    });
    // Refresh proof when the client view changes
    document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-open-sheet="trial"], [data-client]')) setTimeout(refreshProof, 0); });
    refreshProof();
    window.websRefreshIpProof = refreshProof;
  })();


  // ===================== webs-v21: Sign & Save Agreement PDF =====================
  (function agreementModule() {
    const modal = $('agr-modal');
    if (!modal) return;
    const PACKAGES = {
      startup: { label: 'Start Up — AED 5,000 (3 milestones)', terms: 'One-time AED 5,000, paid in 3 milestones: AED 2,000 · AED 2,000 · AED 1,000.' },
      addup: { label: 'Add Up — AED 3,000 (one-time)', terms: 'One-time AED 3,000 for existing website redesign, redirect and full IT setup.' },
      standard: { label: 'Standard — AED 975/mo', terms: 'Monthly plan, AED 975 per month, due on the 1st of each month.' },
      premium: { label: 'Premium — AED 1,750/mo', terms: 'Monthly plan, AED 1,750 per month, due on the 1st of each month.' },
      premiumplus: { label: 'Premium Plus — AED 4,000/mo', terms: 'Monthly plan, AED 4,000 per month, due on the 1st of each month.' },
      titanium: { label: 'Titanium — From AED 10,000 down · AED 3,000/mo', terms: 'Down payment from AED 10,000 plus AED 3,000 per month, due on the 1st of each month.' }
    };
    const CLAUSES = [
      ['Selected Package & Cleared-Funds Rule', 'This Agreement covers the package selected above. Payments count only once the funds are cleared in the Webs bank account; transfer screenshots alone do not release files, domains or handover. Deposits and completed milestones are non-refundable once design or development work has started.'],
      ['Intellectual Property & Anti-Theft / Anti-AI-Cloning Lock', 'Every preview, layout, visual, copy and line of code created by Webs remains the exclusive property of Webs until paid in full. The Client shall not copy, scrape, screenshot for AI website builders, or hand any Webs preview, layout or material to any third party or other developer. Any breach authorises Webs to file an immediate Google Search DMCA delisting, to request hosting, registrar or Cloudflare suspension and takedown, and to claim liquidated damages of 2× the full package value (minimum AED 10,000) plus legal recovery costs.'],
      ['Custody, Handover & Non-Payment Suspension', 'Full admin credentials, source files and unwatermarked deliverables transfer to the Client only upon 100% final payment. For monthly plans, if any invoice remains unpaid 7 days past its due date, Webs may suspend managed hosting, portal access and edits until the balance is settled; client data is kept intact.'],
      ['Scope Protection & Monthly Term', 'Any pages, features, integrations or redesigns outside the selected package require a separate written quote approved before work begins. Monthly packages carry a 90-day minimum commitment and require 30 days\' written notice to cancel.'],
      ['Tamper-Proof Signature & Governing Law', 'This Agreement is executed electronically. The drawn signature, signer details, Agreement ID and UTC+4 timestamp form the proof record of acceptance. This Agreement is governed by the laws that apply to the parties.']
    ];
    const pad = $('agr-pad');
    let strokes = [], cur = null, draftId = null, draftTime = null, signed = false, attachedLicenceName = '';
    const loadScript = (src) => new Promise((res, rej) => {
      if (document.querySelector('script[src="' + src + '"]')) return res();
      const s = document.createElement('script'); s.src = src; s.async = true;
      s.onload = () => res(); s.onerror = () => rej(new Error('load failed'));
      document.head.appendChild(s);
    });

    function parseUaeLicence(raw) {
      const text = String(raw || '').replace(/\r/g, '\n');
      const flat = text.replace(/\s+/g, ' ').trim();
      const out = {};
      const licMatch = flat.match(/(?:Licen[cs]e\s*(?:No\.?|Number)|Registration\s*No\.?|DED\s*No\.?|SEDD\s*No\.?)\s*[:#\-]?\s*([A-Z]{0,4}[-\/]?\d{5,12})/i)
        || flat.match(/\b(CN-\d{5,10}|DED-\d{5,10}|SEDD-\d{5,10})\b/i);
      if (licMatch) out.licence = licMatch[1].trim();
      const compMatch = text.match(/(?:Trade\s*Name|Commercial\s*Name|Company\s*Name|Establishment\s*Name)\s*[:\-]?\s*([^\n]{3,90})/i);
      if (compMatch) out.company = compMatch[1].replace(/\s{2,}.*/, '').trim();
      const nameMatch = text.match(/(?:Manager\s*Name|Owner\s*Name|Authorized\s*Signatory|Managing\s*Director|Partner\s*Name|Manager)\s*[:\-]?\s*([A-Za-z][A-Za-z .'-]{2,55})/i);
      if (nameMatch) out.name = nameMatch[1].trim();
      const emailMatch = flat.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
      if (emailMatch) out.email = emailMatch[0].toLowerCase();
      const phoneMatch = flat.match(/(?:\+971|00971|0)(?:\s*[-.]?\s*)(?:5[024568]\d|4\d|6\d|2\d)(?:\s*[-.]?\s*)\d{3}(?:\s*[-.]?\s*)\d{3,4}/);
      if (phoneMatch) out.whatsapp = phoneMatch[0].replace(/\s+/g, ' ').trim();
      const domMatch = flat.match(/\b(?:https?:\/\/)?(?:www\.)?([a-z0-9-]+\.(?:ae|com|net|org|co))\b/i);
      if (domMatch && !/@/.test(domMatch[0])) out.domain = domMatch[1].toLowerCase();
      return out;
    }

    async function handleLicenceFile(file) {
      if (!file) return;
      attachedLicenceName = file.name;
      const zone = $('agr-licence-drop');
      const status = $('agr-upload-status');
      if (zone) zone.classList.add('filled');
      if (/\.pdf$/i.test(file.name) || file.type === 'application/pdf') {
        if (status) status.textContent = 'Reading ' + file.name + '...';
        try {
          await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js');
          if (window.pdfjsLib) {
            window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
            const buf = await file.arrayBuffer();
            const pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
            let fullText = '';
            const maxPages = Math.min(pdf.numPages, 4);
            for (let p = 1; p <= maxPages; p++) {
              const page = await pdf.getPage(p);
              const tc = await page.getTextContent();
              fullText += tc.items.map((it) => it.str).join(' ') + '\n';
            }
            const parsed = parseUaeLicence(fullText);
            let filled = 0;
            if (parsed.company) { $('agr-company').value = parsed.company; filled++; }
            if (parsed.licence) { $('agr-licence').value = parsed.licence; filled++; }
            if (parsed.name) { $('agr-name').value = parsed.name; filled++; }
            if (parsed.email) { $('agr-email').value = parsed.email; filled++; }
            if (parsed.whatsapp) { $('agr-whatsapp').value = parsed.whatsapp; filled++; }
            if (parsed.domain) { $('agr-domain').value = parsed.domain; filled++; }
            if (status) status.textContent = filled > 0
              ? 'Auto-filled ' + filled + ' field' + (filled === 1 ? '' : 's') + ' from ' + file.name + ' — please review below.'
              : 'Attached ' + file.name + ' (scanned PDF) — please verify details below.';
            showToast(filled > 0 ? 'Auto-filled ' + filled + ' fields from Trade Licence ✓' : 'Trade Licence attached ✓');
            return;
          }
        } catch (e) {}
      }
      if (status) status.textContent = 'Attached ' + file.name + ' — please verify details below.';
      showToast('Trade Licence attached ✓');
    }

    const licInput = $('agr-licence-file');
    const licDrop = $('agr-licence-drop');
    if (licInput) licInput.addEventListener('change', (e) => handleLicenceFile(e.target.files && e.target.files[0]));
    if (licDrop) {
      licDrop.addEventListener('dragover', (e) => { e.preventDefault(); licDrop.classList.add('dragover'); });
      licDrop.addEventListener('dragleave', () => licDrop.classList.remove('dragover'));
      licDrop.addEventListener('drop', (e) => {
        e.preventDefault(); licDrop.classList.remove('dragover');
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) handleLicenceFile(e.dataTransfer.files[0]);
      });
    }

    async function downloadRealPdf(rec) {
      try {
        await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
        if (window.jspdf && window.jspdf.jsPDF) {
          const { jsPDF } = window.jspdf;
          const doc = new jsPDF({ unit: 'mm', format: 'a4' });
          const pk = PACKAGES[rec.package] || { label: rec.packageLabel || '', terms: '' };
          let y = 18;
          doc.setFont('helvetica', 'bold'); doc.setFontSize(20); doc.text('Webs', 15, y);
          doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(100);
          doc.text('Your empire. Our wire.', 15, y + 5);
          doc.text('Agreement ID: ' + rec.id, 195, y - 1, { align: 'right' });
          doc.text('Signed: ' + rec.signedAt, 195, y + 4, { align: 'right' });
          y += 10; doc.setDrawColor(30); doc.setLineWidth(0.4); doc.line(15, y, 195, y);
          y += 9; doc.setTextColor(20); doc.setFont('helvetica', 'bold'); doc.setFontSize(13);
          doc.text('Service, Payment & IP Protection Agreement', 105, y, { align: 'center' });
          y += 8; doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5);
          const rows = [
            ['Full Name', rec.name],
            ['Company Name', rec.company],
            ['Trade Licence / ID', rec.licence || '—'],
            ['Attached Licence File', rec.licenceFile || '—'],
            ['Email', rec.email || '—'],
            ['WhatsApp', rec.whatsapp || '—'],
            ['Domain', rec.domain || '—'],
            ['Package', pk.label],
            ['Payment Terms', pk.terms]
          ];
          rows.forEach(([k, v]) => {
            doc.setFont('helvetica', 'bold'); doc.text(k + ':', 15, y);
            doc.setFont('helvetica', 'normal');
            const wrapped = doc.splitTextToSize(String(v || '—'), 130);
            doc.text(wrapped, 62, y);
            y += Math.max(5.5, wrapped.length * 4.6);
          });
          y += 4; doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.text('Terms & Conditions', 15, y); y += 5;
          doc.setFont('helvetica', 'normal'); doc.setFontSize(8.2);
          CLAUSES.forEach((c, idx) => {
            const block = (idx + 1) + '. ' + c[0] + ': ' + c[1];
            const lines = doc.splitTextToSize(block, 180);
            if (y + lines.length * 3.8 > 250) { doc.addPage(); y = 18; }
            doc.text(lines, 15, y);
            y += lines.length * 3.8 + 2.5;
          });
          if (y > 238) { doc.addPage(); y = 20; }
          y += 4;
          doc.setFont('helvetica', 'bold'); doc.setFontSize(9);
          doc.text('Client Signature', 15, y);
          doc.text('For Webs (Provider)', 115, y);
          if (rec.signature && rec.signature.startsWith('data:image/')) {
            try { doc.addImage(rec.signature, 'PNG', 15, y + 2, 70, 22); } catch (e) {}
          }
          doc.setFont('helvetica', 'bold'); doc.setFontSize(14); doc.text('Webs™', 115, y + 18);
          doc.setDrawColor(60); doc.line(15, y + 25, 90, y + 25); doc.line(115, y + 25, 190, y + 25);
          doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5);
          doc.text(rec.name + ' · ' + rec.company, 15, y + 30);
          doc.text('Authorised Signatory · Your empire. Our wire.', 115, y + 30);
          doc.setFontSize(7.5); doc.setTextColor(110);
          doc.text('Executed electronically · ' + rec.id + ' · ' + rec.signedAt, 105, 287, { align: 'center' });
          doc.save('Webs-Agreement-' + rec.id + '.pdf');
          return true;
        }
      } catch (e) {}
      printRecord(rec);
      return false;
    }

    function sendAgreementCopyToCeo(rec) {
      const payload = {
        _subject: 'Webs Signed Agreement: ' + rec.id + ' — ' + rec.company,
        agreement_id: rec.id,
        signed_at_uae: rec.signedAt,
        client_name: rec.name,
        company_name: rec.company,
        trade_licence_no: rec.licence || 'Not provided',
        attached_licence_file: rec.licenceFile || 'None',
        email: rec.email || 'Not provided',
        whatsapp: rec.whatsapp || 'Not provided',
        domain: rec.domain || 'Not provided',
        package: rec.packageLabel
      };
      return fetch('https://formsubmit.co/ajax/' + encodeURIComponent(WEBS_SUPPORT_CONFIG.email), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      }).then((r) => r.ok).catch(() => false);
    }

    function uaeNow(d) {
      d = d || new Date();
      const t = new Date(d.getTime() + 4 * 3600 * 1000);
      const p = (n) => String(n).padStart(2, '0');
      const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      let h = t.getUTCHours(); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12;
      return {
        ymd: '' + t.getUTCFullYear() + p(t.getUTCMonth() + 1) + p(t.getUTCDate()),
        label: t.getUTCDate() + ' ' + months[t.getUTCMonth()] + ' ' + t.getUTCFullYear() + ', ' + p(h) + ':' + p(t.getUTCMinutes()) + ' ' + ap + ' (UTC+4)'
      };
    }
    function newId() {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let x = '';
      const rnd = new Uint32Array(4); crypto.getRandomValues(rnd);
      for (let i = 0; i < 4; i++) x += chars[rnd[i] % chars.length];
      return 'WEBS-AGR-' + uaeNow().ymd + '-' + x;
    }
    function agrKey() { return 'webs_signed_agreements_' + currentClient; }
    function loadAgr() { try { const v = JSON.parse(localStorage.getItem(agrKey()) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
    function saveAgr(list) { try { localStorage.setItem(agrKey(), JSON.stringify(list)); return true; } catch (e) { showToast('Could not save — storage is full'); return false; } }

    function renderClauses() {
      $('agr-clauses').innerHTML = CLAUSES.map((c, i) => '<p><span class="agr-n num">' + (i + 1) + '</span><span><strong>' + c[0] + '.</strong> ' + c[1] + '</span></p>').join('');
    }

    function fitPad() {
      const r = pad.getBoundingClientRect();
      if (!r.width) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      pad.width = Math.round(r.width * dpr); pad.height = Math.round(r.height * dpr);
      redraw();
    }
    function redraw() {
      const ctx = pad.getContext('2d');
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, pad.width, pad.height);
      ctx.strokeStyle = '#14213D'; ctx.fillStyle = '#14213D'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      strokes.forEach((st) => {
        if (!st.length) return;
        if (st.length === 1) { ctx.beginPath(); ctx.arc(st[0].x, st[0].y, 1.2, 0, Math.PI * 2); ctx.fill(); return; }
        ctx.beginPath(); ctx.moveTo(st[0].x, st[0].y);
        for (let i = 1; i < st.length; i++) ctx.lineTo(st[i].x, st[i].y);
        ctx.stroke();
      });
      $('agr-pad-hint').hidden = signed;
    }
    function pt(e) { const r = pad.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    pad.addEventListener('pointerdown', (e) => {
      e.preventDefault(); pad.setPointerCapture && pad.setPointerCapture(e.pointerId);
      cur = [pt(e)]; strokes.push(cur); signed = true; redraw();
    });
    pad.addEventListener('pointermove', (e) => { if (!cur) return; e.preventDefault(); cur.push(pt(e)); redraw(); });
    const end = () => { cur = null; };
    pad.addEventListener('pointerup', end); pad.addEventListener('pointercancel', end); pad.addEventListener('pointerleave', end);
    $('agr-clear').addEventListener('click', () => { strokes = []; signed = false; redraw(); });

    function signatureImage() {
      // Export on white, trimmed-free full pad at 2x
      const c = document.createElement('canvas');
      const r = pad.getBoundingClientRect();
      c.width = Math.round(r.width * 2); c.height = Math.round(r.height * 2);
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.scale(2, 2);
      ctx.strokeStyle = '#14213D'; ctx.fillStyle = '#14213D'; ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      strokes.forEach((st) => {
        if (!st.length) return;
        if (st.length === 1) { ctx.beginPath(); ctx.arc(st[0].x, st[0].y, 1.2, 0, Math.PI * 2); ctx.fill(); return; }
        ctx.beginPath(); ctx.moveTo(st[0].x, st[0].y);
        for (let i = 1; i < st.length; i++) ctx.lineTo(st[i].x, st[i].y);
        ctx.stroke();
      });
      return c.toDataURL('image/png');
    }

    function clientInfo() { return CLIENTS[currentClient] || {}; }

    function openAgreement(pkg) {
      document.querySelectorAll('.sheet-backdrop.open').forEach((s) => s.classList.remove('open'));
      const now = uaeNow();
      draftId = newId(); draftTime = now.label;
      $('agr-id').textContent = draftId;
      $('agr-time').textContent = draftTime;
      const c = clientInfo();
      if (!$('agr-company').value && c.name && currentClient !== 'ceo') $('agr-company').value = c.name;
      if (!$('agr-domain').value && c.domain && currentClient !== 'ceo') $('agr-domain').value = c.domain;
      if (pkg && PACKAGES[pkg]) $('agr-package').value = pkg;
      $('agr-agree').checked = false;
      $('agr-error').hidden = true;
      strokes = []; signed = false;
      renderClauses();
      renderHistory();
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(fitPad);
    }
    function closeAgreement() { modal.hidden = true; document.body.style.overflow = ''; }

    document.addEventListener('click', (e) => {
      const b = e.target.closest && e.target.closest('[data-open-agreement]');
      if (b) { e.preventDefault(); openAgreement(b.dataset.agrPkg); }
    });
    $('agr-close').addEventListener('click', closeAgreement);
    modal.addEventListener('click', (e) => { if (e.target === modal) closeAgreement(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) closeAgreement(); });
    window.addEventListener('resize', () => { if (!modal.hidden) fitPad(); });

    function err(msg) { const el = $('agr-error'); el.textContent = msg; el.hidden = false; }

    function buildPrint(rec) {
      const pk = PACKAGES[rec.package] || { label: rec.packageLabel || '', terms: '' };
      const row = (k, v) => '<tr><th>' + k + '</th><td>' + esc(v || '—') + '</td></tr>';
      $('agr-print').innerHTML =
        '<div class="agr-doc">' +
          '<div class="agr-doc-head"><div><div class="agr-doc-brand">Webs</div><div class="agr-doc-tag">Private Website &amp; Digital Care</div></div>' +
            '<div class="agr-doc-meta"><div>Agreement ID <b>' + esc(rec.id) + '</b></div><div>Signed ' + esc(rec.signedAt) + '</div></div></div>' +
          '<h1 class="agr-doc-title">Service, Payment &amp; IP Protection Agreement</h1>' +
          '<div class="agr-doc-parties">Between <b>Webs</b> ("Provider") and <b>' + esc(rec.company) + '</b>, represented by <b>' + esc(rec.name) + '</b> ("Client").</div>' +
          '<h2>Client Details</h2><table class="agr-doc-table">' +
            row('Full Name', rec.name) + row('Company Name', rec.company) + row('Trade Licence / Emirates ID', rec.licence) +
            row('Email', rec.email) + row('WhatsApp', rec.whatsapp) + row('Domain', rec.domain) + '</table>' +
          '<h2>Selected Package &amp; Payment Terms</h2><table class="agr-doc-table">' + row('Package', pk.label) + row('Payment Terms', pk.terms) + '</table>' +
          '<h2>Terms &amp; Conditions</h2><ol class="agr-doc-clauses">' + CLAUSES.map((c) => '<li><b>' + c[0] + '.</b> ' + c[1] + '</li>').join('') + '</ol>' +
          '<div class="agr-doc-sign"><div><div class="agr-doc-sign-label">Client Signature</div><img src="' + rec.signature + '" alt="Client signature"><div class="agr-doc-sign-name">' + esc(rec.name) + ' · ' + esc(rec.company) + '</div></div>' +
            '<div><div class="agr-doc-sign-label">For Webs (Provider)</div><div class="agr-doc-sign-provider">Webs</div><div class="agr-doc-sign-name">Authorised signatory</div></div></div>' +
          '<div class="agr-doc-foot">The Client confirmed: "I agree to all terms above". Executed electronically · Agreement ID ' + esc(rec.id) + ' · ' + esc(rec.signedAt) + '</div>' +
        '</div>';
    }
    function printRecord(rec) {
      buildPrint(rec);
      document.body.classList.add('printing-agreement');
      const cleanup = () => { document.body.classList.remove('printing-agreement'); window.removeEventListener('afterprint', cleanup); };
      window.addEventListener('afterprint', cleanup);
      setTimeout(() => { try { window.print(); } catch (e) {} setTimeout(cleanup, 1500); }, 120);
    }

    $('agr-save').addEventListener('click', async () => {
      const name = $('agr-name').value.trim();
      const company = $('agr-company').value.trim();
      if (!name) return err('Please enter your full name.');
      if (!company) return err('Please enter your company name.');
      if (!signed) return err('Please sign in the signature box.');
      if (!$('agr-agree').checked) return err('Please tick "I agree to all terms above".');
      $('agr-error').hidden = true;
      const pkg = $('agr-package').value;
      const rec = {
        id: draftId, signedAt: draftTime, iso: new Date().toISOString(), client: currentClient,
        name: name, company: company, licence: $('agr-licence').value.trim(), licenceFile: attachedLicenceName || '',
        email: $('agr-email').value.trim(), whatsapp: $('agr-whatsapp').value.trim(), domain: $('agr-domain').value.trim(),
        package: pkg, packageLabel: (PACKAGES[pkg] || {}).label || pkg, agreed: true, signature: signatureImage()
      };
      const list = loadAgr(); list.unshift(rec);
      if (!saveAgr(list)) return;
      renderHistory();
      renderBillingArchive();
      showToast('Agreement ' + rec.id + ' signed & downloading PDF ✓');
      downloadRealPdf(rec);
      const waSummary = 'Webs Signed Agreement\nID: ' + rec.id + '\nClient: ' + rec.name + ' (' + rec.company + ')\nLicence: ' + (rec.licence || '—') + '\nPackage: ' + rec.packageLabel + '\nSigned: ' + rec.signedAt;
      if ($('agr-wa-copy')) $('agr-wa-copy').href = supportWaUrl(waSummary);
      if ($('agr-delivery') && $('agr-delivery-text')) {
        $('agr-delivery').hidden = false;
        $('agr-delivery-text').textContent = 'PDF downloaded & sending official copy to Webs CEO...';
        const ok = await sendAgreementCopyToCeo(rec);
        $('agr-delivery-text').textContent = ok
          ? 'PDF downloaded & timestamped copy emailed to Webs CEO ✓'
          : 'PDF downloaded & saved locally. Tap WhatsApp to send a copy directly.';
      }
    });

    function renderHistory() {
      const list = loadAgr();
      const box = $('agr-history');
      if (!list.length) { box.innerHTML = '<div class="agr-history-empty">No signed agreements yet.</div>'; return; }
      box.innerHTML = list.map((r, i) => '<div class="agr-history-item"><div><div class="agr-history-id num">' + esc(r.id) + '</div><div class="agr-history-sub">' + esc(r.packageLabel) + (r.licenceFile ? ' · ' + esc(r.licenceFile) : '') + ' · <span class="num">' + esc(r.signedAt) + '</span></div></div><button class="btn sm" type="button" data-agr-reprint="' + i + '">Download PDF</button></div>').join('');
    }
    window.renderBillingArchive = function renderBillingArchive() {
      const wrap = $('billing-agr-archive');
      const box = $('billing-agr-list');
      const cnt = $('billing-agr-count');
      if (!wrap || !box) return;
      const list = loadAgr();
      wrap.hidden = !(currentClient === 'ceo' || list.length > 0);
      if (cnt) cnt.textContent = String(list.length);
      if (!list.length) {
        box.innerHTML = '<div class="agr-history-empty">Signed client agreements appear here automatically with timestamp, Trade Licence reference, and 1-tap PDF download.</div>';
        return;
      }
      box.innerHTML = list.map((r, i) => '<div class="agr-history-item"><div><div class="agr-history-id num">' + esc(r.id) + ' · ' + esc(r.company) + '</div><div class="agr-history-sub">' + esc(r.packageLabel) + (r.licenceFile ? ' · ' + esc(r.licenceFile) : '') + ' · <span class="num">' + esc(r.signedAt) + '</span></div></div><button class="btn sm" type="button" data-billing-reprint="' + i + '">Download PDF</button></div>').join('');
    };
    $('agr-history').addEventListener('click', (e) => {
      const b = e.target.closest('[data-agr-reprint]');
      if (!b) return;
      const rec = loadAgr()[+b.dataset.agrReprint];
      if (rec) downloadRealPdf(rec);
    });
    if ($('billing-agr-list')) {
      $('billing-agr-list').addEventListener('click', (e) => {
        const b = e.target.closest('[data-billing-reprint]');
        if (!b) return;
        const rec = loadAgr()[+b.dataset.billingReprint];
        if (rec) downloadRealPdf(rec);
      });
    }
    // Refresh history if the client view changes while open
    document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-set-client]')) setTimeout(() => { if (!modal.hidden) renderHistory(); }, 0); });
  })();

  // ===================== webs-v22: Recent Updates Drawer & CEO Trial Preview =====================
  const UPDATES_CADENCE = {
    awtar: 'Monitored automatically under your Add Up + 7-Day Complimentary Care Trial.',
    bd: 'Live uptime & SSL monitored automatically. Resume Monthly Care for weekly edits & lead follow-ups.',
    gb: 'Monitored automatically under CEO Flagship — daily backups, lead tracking & instant staging.',
    ceo: 'CEO Overview — tracking all active client sites, inquiries, edits & automated backups.'
  };

  function getClientUpdatesFeed(key) {
    return realUpdates(key);
  }

  function refreshUpdatesFeed() {
    const feed = $('updates-feed');
    const cad = $('updates-cadence');
    if (cad) cad.textContent = UPDATES_CADENCE[currentClient] || UPDATES_CADENCE.awtar;
    if (feed) {
      const items = getClientUpdatesFeed(currentClient);
      feed.innerHTML = items.map((it) =>
        '<div class="updates-item">' +
          '<div class="updates-item-left"><span class="updates-item-dot ' + (it.kind === 'info' ? 'info' : '') + '"></span>' +
          '<div><div class="updates-item-title">' + updateTitleHtml(it) + '</div><div class="updates-item-sub">' + updateSubHtml(it) + '</div></div></div>' +
          '<span class="num updates-item-time">' + esc(it.time) + '</span>' +
        '</div>'
      ).join('');
    }
  }

  function updateUpdatesDot() {
    const dot = $('updates-dot');
    let seen = false;
    try { seen = localStorage.getItem('webs_updates_read_' + currentClient) === 'v22'; } catch (e) {}
    if (dot) dot.hidden = seen;
    const menuDot = $('header-menu-dot');
    if (menuDot) menuDot.hidden = seen;
  }

  function openUpdatesDrawer() {
    refreshUpdatesFeed();
    try { localStorage.setItem('webs_updates_read_' + currentClient, 'v22'); } catch (e) {}
    updateUpdatesDot();
    closeAllSheets();
    openSheet('sheet-updates');
  }

  if ($('updates-btn')) $('updates-btn').addEventListener('click', openUpdatesDrawer);

  if ($('header-menu-btn')) {
    $('header-menu-btn').addEventListener('click', () => {
      const open = $('sheet-header-menu') && $('sheet-header-menu').classList.contains('open');
      closeAllSheets();
      if (!open) {
        openSheet('sheet-header-menu');
        $('header-menu-btn').setAttribute('aria-expanded', 'true');
      }
    });
  }
  if ($('header-signout')) {
    $('header-signout').addEventListener('click', () => {
      if ($('acct-signout')) $('acct-signout').click();
    });
  }

  document.querySelectorAll('[data-trial-preview]').forEach((btn) => {
    btn.addEventListener('click', () => {
      ceoTrialPreviewLocked = btn.dataset.trialPreview === 'locked';
      document.querySelectorAll('[data-trial-preview]').forEach((b) => b.classList.toggle('active', b === btn));
      applyClient(currentClient);
      showToast(ceoTrialPreviewLocked ? 'Previewing Day-7 Post-Trial Lock' : 'Trial active preview restored');
    });
  });

  // ===================== webs-v26: Sign In, Create Account & Onboarding Portal =====================
  const AUTH_SESSION_KEY = 'webs_auth_session';
  const AUTH_ACCOUNTS_KEY = 'webs_accounts';

  const BUILTIN_ACCOUNTS = [
    { ids: ['ceo@webs.ae', 'ali@webs.ae', 'ali', 'ceo@bywebs.co', 'info@bywebs.co'], passwords: ['webs2026', 'ceo2026'], role: 'ceo', client: 'awtar', locked: false, theme: 'crimson', displayName: 'Ali', email: 'ceo@webs.ae' },
    { ids: ['support@webs.ae', 'ops@webs.ae', 'staff', 'farah', 'farah@webs.ae', 'farah@bywebs.co', 'byfarah@bywebs.co', 'support@bywebs.co'], passwords: ['ops2026'], role: 'staff', client: 'awtar', locked: false, theme: 'crimson', displayName: 'Farah', email: 'support@webs.ae' },
    { ids: ['amir@awtarmusic.ae', 'awtar'], passwords: ['awtar2026'], role: 'client', client: 'awtar', locked: true, theme: 'crimson', displayName: 'Amir', email: 'amir@awtarmusic.ae' },
    { ids: ['client@blackdiamond.ae', 'blackdiamond'], passwords: ['diamond2026'], role: 'client', client: 'bd', locked: true, theme: 'obsidian', displayName: 'Hassan', email: 'client@blackdiamond.ae' },
    { ids: ['info@goldenballoon.ae', 'goldenballoon'], passwords: ['gb2026'], role: 'client', client: 'gb', locked: true, theme: 'navy-gold', displayName: 'Golden Balloon', email: 'info@goldenballoon.ae' }
  ];

  function loadCustomAccounts() {
    try {
      const arr = JSON.parse(localStorage.getItem(AUTH_ACCOUNTS_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function saveCustomAccounts(list) {
    try { localStorage.setItem(AUTH_ACCOUNTS_KEY, JSON.stringify(list)); } catch (e) {}
  }

  const SESSION_KEY = 'webs_session';

  function loadStoredSession() {
    try {
      let raw = localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY);
      if (!raw) {
        raw = localStorage.getItem(AUTH_SESSION_KEY) || sessionStorage.getItem(AUTH_SESSION_KEY);
        if (raw) {
          try { localStorage.setItem(SESSION_KEY, raw); } catch (e) {}
        }
      }
      if (!raw) return null;
      const session = JSON.parse(raw);
      return session && typeof session === 'object' ? session : null;
    } catch (e) { return null; }
  }

  function saveSession(session, remember) {
    activeSession = session;
    const keep = remember !== false;
    try {
      sessionStorage.removeItem(SESSION_KEY);
      sessionStorage.removeItem(AUTH_SESSION_KEY);
      localStorage.removeItem(AUTH_SESSION_KEY);
      if (!session) {
        localStorage.removeItem(SESSION_KEY);
        return;
      }
      const payload = Object.assign({}, session, { rememberMe: keep });
      const json = JSON.stringify(payload);
      if (keep) localStorage.setItem(SESSION_KEY, json);
      else {
        localStorage.removeItem(SESSION_KEY);
        sessionStorage.setItem(SESSION_KEY, json);
      }
    } catch (e) {}
  }

  function cleanWebsite(raw) {
    return String(raw || '').trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  }

  function registerCustomClient(acc) {
    const key = 'custom_' + acc.id;
    const firstName = (acc.fullName || 'Client').trim().split(/\s+/)[0] || 'Client';
    const domain = cleanWebsite(acc.website) || 'New website · Starting from scratch';
    const fullUrl = cleanWebsite(acc.website) ? 'https://' + cleanWebsite(acc.website) + '/' : '#';
    CLIENTS[key] = {
      isOnboarding: true,
      greeting: 'Hello ' + firstName,
      status: 'Onboarding · Account Active',
      name: acc.businessName || 'Your Business',
      domain: domain,
      email: acc.email || '',
      pass: 'Your private account password',
      logo: '',
      invertOnLight: false,
      subscribed: false,
      packageInterest: acc.packageInterest || 'Not sure yet — advise me',
      careName: 'Onboarding · ' + esc(acc.packageInterest || 'Package Selection'),
      careDesc: 'Explore Packages, start your 7-day Free Up preview, or message Direct Support anytime.',
      invoicePlan: 'Onboarding · ' + (acc.packageInterest || 'No active plan yet'),
      invoiceAmount: 'AED 0',
      invoiceStatus: 'Onboarding',
      previewTitle: 'Your website preview will appear here',
      editPages: [
        { label: 'Home', url: fullUrl }
      ],
      updates: []
    };
    GREET_NAMES[key] = firstName;
    CLIENT_THEME[key] = 'obsidian';
    LIVE_SITES[key] = fullUrl;
    CLIENTS[key].liveUrl = fullUrl === '#' ? '' : fullUrl;
    CURRENT_PLAN[key] = null;
    return key;
  }

  function showAuthScreen(defaultTab) {
    const authEl = $('auth-screen');
    if (authEl) authEl.hidden = false;
    document.body.classList.add('auth-active');
    document.body.classList.remove('client-locked');
    applyMode(currentMode);
    setAuthTab(defaultTab || 'signin');
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (typeof refreshFaceIdUi === 'function') refreshFaceIdUi();
  }

  function hideAuthScreen() {
    const authEl = $('auth-screen');
    if (authEl) authEl.hidden = true;
    document.body.classList.remove('auth-active');
    applyMode(currentMode);
  }

  function ceoViewLabel() {
    if (ceoPreviewView === 'client') return tr('Client');
    if (ceoPreviewView === 'employee') return tr('Employee');
    return tr('CEO');
  }

  function syncCeoSwitchBar() {
    const master = isCeoMaster();
    document.body.classList.toggle('ceo-master', master);
    const bar = $('ceo-switch-bar');
    if (bar) bar.hidden = !master;
    if (!master) return;
    const c = CLIENTS[currentClient] || {};
    const clientLabel = currentClient === 'ceo' ? 'CEO Mode' : (typeof clientShortName === 'function' ? clientShortName(currentClient, c) : (c.name || 'Awtar'));
    if ($('ceo-switch-client')) $('ceo-switch-client').textContent = clientLabel;
    if ($('ceo-switch-role')) $('ceo-switch-role').textContent = ceoViewLabel();
    document.querySelectorAll('[data-set-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.setView === ceoPreviewView);
    });
    const ceoPill = document.querySelector('[data-set-client="ceo"]');
    if (ceoPill) ceoPill.hidden = ceoPreviewView !== 'ceo';
  }

  function applyRoleChrome() {
    const staff = isStaffSession();
    document.body.classList.toggle('staff-session', staff);
    const title = $('switcher-title');
    if (title) title.textContent = staff ? 'Support View' : 'Client View';
    const pill = $('switcher-pill-label');
    if (pill) pill.textContent = staff ? 'Support View' : 'View switcher';
    const pillBtn = $('open-switcher');
    if (pillBtn) pillBtn.setAttribute('aria-label', staff ? 'Support View — switch client portal' : 'Switch client view');
    syncCeoSwitchBar();
    const kicker = $('acct-kicker');
    if (kicker) kicker.textContent = staff ? 'Support View' : 'Your Profile';
    const roleLine = $('acct-role-label');
    if (roleLine) {
      if (isEmployeeSession()) {
        roleLine.hidden = false;
        roleLine.textContent = 'Team Member';
      } else if (staff) {
        roleLine.hidden = false;
        roleLine.textContent = WEBS_SUPPORT_CONFIG.label;
      } else {
        roleLine.hidden = true;
      }
    }
    const emailLine = $('acct-email-label');
    if (emailLine) {
      emailLine.hidden = !staff;
      emailLine.textContent = staff ? WEBS_SUPPORT_CONFIG.staffEmail : '';
    }
    const section = $('switcher-section-label');
    if (section) section.textContent = staff ? 'Client Portals' : 'Switch Client / Role';
    const staffLabels = { bd: 'Black Diamond', awtar: 'Awtar', gb: 'Golden Balloon' };
    document.querySelectorAll('[data-set-client]').forEach((btn) => {
      if (!btn.dataset.defaultLabel) btn.dataset.defaultLabel = btn.textContent.trim();
      const key = btn.dataset.setClient;
      if (key === 'ceo') {
        btn.hidden = staff || (isCeoMaster() && ceoPreviewView !== 'ceo');
        return;
      }
      btn.textContent = (staff && staffLabels[key]) ? staffLabels[key] : btn.dataset.defaultLabel;
    });
  }

  function enterPortalForSession(session) {
    activeSession = session;
    hideAuthScreen();

    let targetClient = session.client || 'awtar';
    if (session.role === 'custom' && session.customAccount) {
      targetClient = registerCustomClient(session.customAccount);
    } else if (session.role === 'ceo' || session.role === 'staff') {
      const saved = localStorage.getItem('webs_client');
      if (session.role === 'staff') {
        if (saved === 'bd' || saved === 'awtar' || saved === 'gb') targetClient = saved;
      } else if (saved && CLIENTS[saved] && !CLIENTS[saved].isOnboarding) {
        targetClient = saved;
      }
    }

    const locked = Boolean(session.locked);
    document.body.classList.toggle('client-locked', locked);
    scrubClientFacingDom(session);

    switchTab('home');
    applyClient(targetClient);
    const theme = session.role === 'staff'
      ? (CLIENT_THEME[targetClient] || 'obsidian')
      : (session.theme || CLIENT_THEME[targetClient] || 'obsidian');
    applyTheme(theme);
    applyMode(currentMode);
    if (session.role !== 'ceo') ceoPreviewView = 'ceo';
    applyRoleChrome();
    applyAccessChrome();
  }

  // Cover the screen first, then build the portal underneath so the dashboard never flashes.
  function runArrival(opts) {
    const el = $('arrival');
    if (!el) return;
    const loader = $('loader');
    if (loader) { loader.classList.add('hidden'); loader.classList.remove('play'); }
    const name = window.websName ? window.websName(displayName()) : displayName();
    if ($('arrival-hello')) $('arrival-hello').textContent = name ? tr('Welcome back, {name}', { name: name }) : tr('Welcome back');
    el.hidden = false;
    el.classList.remove('fade-out');
    const fill = $('arrival-fill');
    if (fill) fill.style.width = '0%';
    void el.offsetWidth;
    const t0 = performance.now();
    const DUR = 220;
    let skipped = false;
    function finish() {
      if (skipped) return;
      skipped = true;
      el.classList.add('fade-out');
      setTimeout(() => {
        el.hidden = true;
        el.classList.remove('fade-out');
        document.documentElement.classList.remove('arrival-boot');
        if (opts && typeof opts.onDone === 'function') opts.onDone();
      }, 160);
    }
    function frame(now) {
      if (skipped) return;
      const p = Math.min(1, (now - t0) / DUR);
      const eased = 1 - Math.pow(1 - p, 3);
      const n = Math.round(eased * 100);
      if (fill) fill.style.width = n + '%';
      if (p < 1) requestAnimationFrame(frame);
      else setTimeout(finish, 80);
    }
    requestAnimationFrame(frame);
    el.onclick = finish;
  }

  function beginPortalTransition(session, toastMsg, opts) {
    enterPortalForSession(session);
    runArrival({
      onDone: function () {
        if (toastMsg) showToast(toastMsg);
        if (opts && opts.offerFaceId && typeof maybeOfferFaceId === 'function') maybeOfferFaceId();
      }
    });
  }

  function setAuthTab(tab) {
    const isSignup = tab === 'signup';
    if ($('auth-tab-signin')) {
      $('auth-tab-signin').classList.toggle('active', !isSignup);
      $('auth-tab-signin').setAttribute('aria-selected', !isSignup ? 'true' : 'false');
    }
    if ($('auth-tab-signup')) {
      $('auth-tab-signup').classList.toggle('active', isSignup);
      $('auth-tab-signup').setAttribute('aria-selected', isSignup ? 'true' : 'false');
    }
    if ($('auth-form-signin')) $('auth-form-signin').hidden = isSignup;
    if ($('auth-form-signup')) $('auth-form-signup').hidden = !isSignup;
    if ($('signin-error')) $('signin-error').hidden = true;
    if ($('signup-error')) $('signup-error').hidden = true;
  }

  document.querySelectorAll('[data-auth-tab]').forEach((btn) => {
    btn.addEventListener('click', () => setAuthTab(btn.dataset.authTab));
  });

  document.querySelectorAll('[data-toggle-pass]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = $(btn.dataset.togglePass);
      if (!input) return;
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      const openSvg = btn.querySelector('.eye-open');
      const closedSvg = btn.querySelector('.eye-closed');
      if (openSvg) openSvg.hidden = show;
      if (closedSvg) closedSvg.hidden = !show;
      btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    });
  });

  // Approved employees are added here by Webs after the owner confirms.
  // A pending request in the portal is not a login.
  const APPROVED_TEAM = [
    // { clientId: 'awtar', name: 'Sara', role: 'Website Manager', username: 'sara@awtarmusic.ae', password: 'replace-me', allowBilling: false }
  ];
  const PASSWORD_KEY = 'webs_password_overrides';
  const RECOVERY_KEY = 'webs_recovery_emails';
  const FACE_KEY = 'webs_faceid';
  let teamFullAccess = false;

  function loadPasswordOverrides() {
    try {
      const v = JSON.parse(localStorage.getItem(PASSWORD_KEY) || '{}');
      return v && typeof v === 'object' ? v : {};
    } catch (e) { return {}; }
  }
  function overridePassword(keys) {
    const map = loadPasswordOverrides();
    for (let i = 0; i < keys.length; i++) {
      const rec = map[keys[i]];
      if (rec && typeof rec.password === 'string') return rec.password;
    }
    return null;
  }
  function setPasswordOverride(keys, password) {
    const map = loadPasswordOverrides();
    const rec = { password: password, updatedAt: new Date().toISOString() };
    keys.forEach((k) => { if (k) map[k] = rec; });
    try { localStorage.setItem(PASSWORD_KEY, JSON.stringify(map)); return true; } catch (e) { return false; }
  }
  function accountPasswordOk(builtin, pass) {
    const keys = builtin.ids.concat([builtin.email]).map((k) => String(k || '').toLowerCase());
    const ov = overridePassword(keys);
    if (ov !== null) return ov === pass;
    return builtin.passwords.indexOf(pass) !== -1;
  }
  function customPasswordOk(acc, pass) {
    const ov = overridePassword([(acc.email || '').toLowerCase()]);
    if (ov !== null) return ov === pass;
    return acc.password === pass;
  }
  function employeePasswordOk(emp, pass) {
    const ov = overridePassword([(emp.username || '').toLowerCase()]);
    if (ov !== null) return ov === pass;
    return emp.password === pass;
  }
  function keysForActiveSession() {
    if (!activeSession) return [];
    const email = (activeSession.email || '').toLowerCase();
    const builtin = BUILTIN_ACCOUNTS.find((a) => a.ids.indexOf(email) !== -1 || (a.email || '').toLowerCase() === email);
    if (builtin) return builtin.ids.concat([builtin.email]).map((k) => String(k).toLowerCase());
    if (activeSession.role === 'client') {
      const byClient = BUILTIN_ACCOUNTS.find((a) => a.role === 'client' && a.client === activeSession.client);
      if (byClient) return byClient.ids.concat([byClient.email]).map((k) => String(k).toLowerCase());
    }
    if (activeSession.role === 'employee') {
      const u = (activeSession.employee && activeSession.employee.username) || email;
      return [String(u || '').toLowerCase()].filter(Boolean);
    }
    return email ? [email] : [];
  }
  function canonicalAccountId() {
    const keys = keysForActiveSession();
    const builtin = BUILTIN_ACCOUNTS.find((a) => keys.indexOf((a.email || '').toLowerCase()) !== -1 || a.ids.some((id) => keys.indexOf(String(id).toLowerCase()) !== -1));
    if (builtin && builtin.email) return builtin.email.toLowerCase();
    return keys[0] || '';
  }
  function activePasswordOk(pass) {
    const keys = keysForActiveSession();
    const ov = overridePassword(keys);
    if (ov !== null) return ov === pass;
    const email = (activeSession && activeSession.email || '').toLowerCase();
    const builtin = BUILTIN_ACCOUNTS.find((a) => a.ids.indexOf(email) !== -1 || a.ids.some((id) => keys.indexOf(String(id).toLowerCase()) !== -1));
    if (builtin) return builtin.passwords.indexOf(pass) !== -1;
    if (activeSession && activeSession.role === 'custom') {
      const acc = activeSession.customAccount || loadCustomAccounts().find((a) => (a.email || '').toLowerCase() === email);
      return !!(acc && acc.password === pass);
    }
    if (activeSession && activeSession.role === 'employee') {
      const emp = APPROVED_TEAM.find((e) => (e.username || '').toLowerCase() === email);
      return !!(emp && emp.password === pass);
    }
    return false;
  }
  function clientLabel(key) {
    const k = key || currentClient;
    const c = CLIENTS[k];
    if (!c) return k || '';
    return c.name || ({ bd: 'Black Diamond', awtar: 'Awtar Music Institute', gb: 'Golden Balloon', ceo: 'CEO Mode' }[k] || c.domain || k);
  }
  function accessDetail(full) {
    return full ? 'Full Access (includes Billing & Packages)' : 'Website Only (Home, Edits, Vault)';
  }

  function isWebsBrandOnly() {
    const role = activeSession && activeSession.role;
    return role === 'ceo' || role === 'staff' || role === 'employee';
  }

  function applyAccessChrome() {
    const employee = isEmployeeSession();
    const limited = isTeamLimited();
    const brandOnly = isWebsBrandOnly();
    document.body.classList.toggle('ceo-master', isCeoMaster());
    document.body.classList.toggle('ceo-preview-client', isCeoMaster() && ceoPreviewView === 'client');
    document.body.classList.toggle('ceo-preview-employee', isCeoMaster() && ceoPreviewView === 'employee');
    document.body.classList.toggle('employee-session', employee);
    const switchBar = $('ceo-switch-bar');
    if (switchBar) switchBar.hidden = !isCeoMaster();
    document.body.classList.toggle('team-website-only', limited);
    document.body.classList.toggle('webs-brand-only', brandOnly);
    const pill = $('team-pill');
    if (pill) pill.hidden = !employee;
    const bank = $('bank-holder-row');
    if (bank) bank.hidden = employee;
    const mark = $('webs-mark');
    if (mark) mark.hidden = !brandOnly;
    if (limited) {
      const screen = document.body.getAttribute('data-screen');
      if (screen === 'pay' || screen === 'packages') switchTab('home');
    }
  }

  function teamStorageKey(clientId) { return 'webs_team_requests_' + (clientId || currentClient); }
  function loadTeamRequests(clientId) {
    try {
      const arr = JSON.parse(localStorage.getItem(teamStorageKey(clientId)) || '[]');
      if (!Array.isArray(arr)) return [];
      let scrubbed = false;
      const clean = arr.map((r) => {
        if (!r || typeof r !== 'object') return r;
        if (Object.prototype.hasOwnProperty.call(r, 'password')) {
          scrubbed = true;
          const copy = Object.assign({}, r);
          delete copy.password;
          return copy;
        }
        return r;
      });
      if (scrubbed) {
        try { localStorage.setItem(teamStorageKey(clientId), JSON.stringify(clean)); } catch (e) {}
      }
      return clean;
    } catch (e) { return []; }
  }
  function saveTeamRequests(clientId, list) {
    try { localStorage.setItem(teamStorageKey(clientId), JSON.stringify(list)); return true; }
    catch (e) { showToast('Could not save — storage is full'); return false; }
  }
  function usernameTaken(username) {
    const id = String(username || '').trim().toLowerCase();
    if (!id) return true;
    if (BUILTIN_ACCOUNTS.some((a) => a.ids.indexOf(id) !== -1)) return true;
    if (loadCustomAccounts().some((a) => (a.email || '').toLowerCase() === id)) return true;
    if (APPROVED_TEAM.some((e) => (e.username || '').toLowerCase() === id)) return true;
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i) || '';
        if (k.indexOf('webs_team_requests_') !== 0) continue;
        const list = JSON.parse(localStorage.getItem(k) || '[]');
        if (Array.isArray(list) && list.some((r) => r && (r.username || '').toLowerCase() === id)) return true;
      }
    } catch (e) {}
    return false;
  }
  function teamMode() {
    if (!activeSession || isEmployeeSession()) return 'hidden';
    if (!currentClient || currentClient === 'ceo' || !CLIENTS[currentClient]) return 'hidden';
    if (activeSession.role === 'staff') return 'readonly';
    if (activeSession.role === 'client' || activeSession.role === 'custom' || activeSession.role === 'ceo') return 'manage';
    return 'hidden';
  }
  function resetTeamForm() {
    teamFullAccess = false;
    ['team-name', 'team-role', 'team-user', 'team-pass'].forEach((id) => { if ($(id)) $(id).value = ''; });
    const err = $('team-form-error');
    if (err) { err.hidden = true; err.textContent = ''; }
    document.querySelectorAll('[data-team-access]').forEach((b) => {
      const on = b.dataset.teamAccess === 'website';
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function renderTeamList() {
    const box = $('team-access');
    const list = $('team-list');
    const form = $('team-request-form');
    if (!box || !list) return;
    const mode = teamMode();
    const pending = loadTeamRequests(currentClient);
    const approved = APPROVED_TEAM.filter((e) => e.clientId === currentClient);
    if (mode === 'hidden' || (mode === 'readonly' && !pending.length && !approved.length)) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    if (form) form.hidden = mode !== 'manage';
    const lead = $('team-access-lead');
    if (lead) lead.textContent = mode === 'manage' ? 'Add an employee to manage your website' : 'People on this website';
    const cards = pending.map((r) => {
      const full = !!r.allowBilling;
      const wa = supportWaUrl('Hello Webs Customer Service, please confirm an employee account for my website.\nClient: ' + clientLabel(r.clientId || currentClient) + '\nEmployee: ' + r.name + '\nUsername: ' + r.username + '\nAccess: ' + (full ? 'Full Access' : 'Website Only'));
      const actions = mode === 'manage'
        ? '<a class="btn full" href="' + wa + '" target="_blank" rel="noopener">Confirm via WhatsApp</a><button class="btn full" type="button" data-team-cancel="' + esc(r.id) + '">Cancel Request</button>'
        : '';
      return '<article class="team-card"><div class="team-card-name">' + esc(r.name) + '</div><div class="team-card-meta">' + esc(r.role || 'Website Manager') + ' · ' + esc(r.username) + '</div><div class="team-badges"><span class="team-badge">' + (full ? 'Full Access' : 'Website Only') + '</span><span class="team-badge pending">Pending Approval</span></div><p class="team-note">Submitted to Webs Customer Service. We will confirm directly with the account owner before activating this login.</p>' + actions + '</article>';
    }).concat(approved.map((e) => {
      return '<article class="team-card"><div class="team-card-name">' + esc(e.name) + '</div><div class="team-card-meta">' + esc(e.role || 'Website Manager') + ' · ' + esc(e.username) + '</div><div class="team-badges"><span class="team-badge">' + (e.allowBilling ? 'Full Access' : 'Website Only') + '</span><span class="team-badge active">Active</span></div></article>';
    }));
    list.innerHTML = cards.join('');
  }
  function renderTeamAccess() {
    resetTeamForm();
    renderTeamList();
  }
  function showTeamError(msg) {
    const err = $('team-form-error');
    if (!err) return;
    err.textContent = msg;
    err.hidden = !msg;
  }

  function loadRecoveryMap() {
    try {
      const v = JSON.parse(localStorage.getItem(RECOVERY_KEY) || '{}');
      return v && typeof v === 'object' ? v : {};
    } catch (e) { return {}; }
  }
  function renderSecurity() {
    const id = canonicalAccountId();
    const saved = id ? (loadRecoveryMap()[id] || '') : '';
    const input = $('recovery-email');
    const badge = $('recovery-saved');
    if (input) input.value = saved || '';
    if (badge) {
      badge.hidden = !saved;
      badge.textContent = saved ? ('Saved: ' + saved) : '';
    }
    const pw = $('password-form');
    if (pw) pw.hidden = true;
    const toggle = $('password-toggle');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
    const err = $('pw-error');
    if (err) { err.hidden = true; err.textContent = ''; }
    ['pw-current', 'pw-new', 'pw-confirm'].forEach((fid) => { if ($(fid)) $(fid).value = ''; });
  }
  function showPwError(msg) {
    const err = $('pw-error');
    if (!err) return;
    err.textContent = msg;
    err.hidden = !msg;
  }

  function loadFaceRecords() {
    try {
      const arr = JSON.parse(localStorage.getItem(FACE_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }
  function saveFaceRecords(list) {
    try { localStorage.setItem(FACE_KEY, JSON.stringify(list)); return true; } catch (e) { return false; }
  }
  let faceIdAvailability = null;
  function platformBiometricAvailable() {
    if (faceIdAvailability) return faceIdAvailability;
    faceIdAvailability = (async () => {
      try {
        if (!window.PublicKeyCredential || typeof PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable !== 'function') return false;
        return !!(await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable());
      } catch (e) { return false; }
    })();
    return faceIdAvailability;
  }
  function randomChallenge() {
    const bytes = new Uint8Array(32);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(bytes);
    return bytes;
  }
  function bytesToB64url(buf) {
    const bytes = new Uint8Array(buf);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }
  function b64urlToBytes(str) {
    const pad = str.length % 4 === 0 ? '' : '===='.slice(str.length % 4);
    const b64 = String(str || '').replace(/-/g, '+').replace(/_/g, '/') + pad;
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function sessionSnapshot(session) {
    if (!session) return null;
    const snap = {
      role: session.role,
      client: session.client,
      locked: !!session.locked,
      theme: session.theme,
      email: session.email,
      displayName: session.displayName || '',
      allowBilling: !!session.allowBilling,
      rememberMe: true
    };
    if (session.employee) {
      snap.employee = {
        name: session.employee.name,
        role: session.employee.role,
        username: session.employee.username,
        allowBilling: !!session.employee.allowBilling
      };
    }
    if (session.role === 'custom' && session.customAccount) {
      const a = session.customAccount;
      snap.customAccount = {
        id: a.id, fullName: a.fullName, businessName: a.businessName, website: a.website,
        email: a.email, whatsapp: a.whatsapp, packageInterest: a.packageInterest, createdAt: a.createdAt
      };
    }
    return snap;
  }
  function faceCancel(err) {
    const name = err && err.name;
    return name === 'NotAllowedError' || name === 'AbortError' || name === 'NotSupportedError' || name === 'SecurityError';
  }
  async function refreshFaceIdUi() {
    let ok = false;
    try { ok = await platformBiometricAvailable(); } catch (e) { ok = false; }
    const records = loadFaceRecords();
    const signBtn = $('faceid-signin');
    if (signBtn) signBtn.hidden = !(ok && records.length);
    const handle = canonicalAccountId();
    const enrolled = !!(handle && records.some((r) => r.userHandle === handle));
    const enable = $('faceid-enable');
    const status = $('faceid-status');
    if (enable) enable.hidden = !(ok && activeSession && !enrolled);
    if (status) status.hidden = !(ok && enrolled);
  }
  async function enableFaceId() {
    try {
      const ok = await platformBiometricAvailable();
      if (!ok || !activeSession) return false;
      const handle = canonicalAccountId() || (activeSession.email || 'webs-user').toLowerCase();
      const handleBytes = new TextEncoder().encode(handle).slice(0, 64);
      const cred = await navigator.credentials.create({
        publicKey: {
          challenge: randomChallenge(),
          rp: { name: 'Webs' },
          user: { id: handleBytes, name: handle, displayName: activeSession.displayName || handle },
          pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
          authenticatorSelection: { authenticatorAttachment: 'platform', userVerification: 'required', residentKey: 'preferred' },
          timeout: 60000,
          attestation: 'none'
        }
      });
      if (!cred) return false;
      const record = { id: bytesToB64url(cred.rawId), userHandle: handle, account: sessionSnapshot(activeSession) };
      const next = loadFaceRecords().filter((r) => r.userHandle !== handle);
      next.push(record);
      saveFaceRecords(next);
      if ($('faceid-prompt')) $('faceid-prompt').hidden = true;
      await refreshFaceIdUi();
      showToast('Face ID Sign-In enabled');
      return true;
    } catch (err) {
      if (!faceCancel(err)) showToast('Face ID could not be enabled on this device');
      return false;
    }
  }
  async function signInWithFaceId() {
    try {
      const records = loadFaceRecords();
      if (!records.length) return;
      const assertion = await navigator.credentials.get({
        publicKey: {
          challenge: randomChallenge(),
          timeout: 60000,
          userVerification: 'required',
          allowCredentials: records.map((r) => ({ type: 'public-key', id: b64urlToBytes(r.id) }))
        }
      });
      if (!assertion) return;
      const id = bytesToB64url(assertion.rawId);
      const match = records.find((r) => r.id === id) || records[0];
      if (!match || !match.account) return;
      const sess = Object.assign({}, match.account, { rememberMe: true });
      saveSession(sess, true);
      beginPortalTransition(sess, 'Signed in');
    } catch (err) {
      if (!faceCancel(err)) showToast('Face ID sign-in is unavailable on this device');
    }
  }
  async function maybeOfferFaceId() {
    try {
      const ok = await platformBiometricAvailable();
      if (!ok || !activeSession) return;
      const id = canonicalAccountId();
      if (!id) return;
      if (loadFaceRecords().some((r) => r.userHandle === id)) return;
      if (localStorage.getItem('webs_faceid_dismissed_' + id) === '1') return;
      const box = $('faceid-prompt');
      if (box) box.hidden = false;
    } catch (e) {}
  }

  function openLegal(which) {
    const privacy = $('legal-privacy');
    const terms = $('legal-terms');
    const title = $('legal-title');
    const modal = $('legal-modal');
    if (!modal || !privacy || !terms) return;
    const isPrivacy = which !== 'terms';
    privacy.hidden = !isPrivacy;
    terms.hidden = isPrivacy;
    if (title) title.textContent = isPrivacy ? 'Privacy Policy' : 'Terms of Service';
    modal.hidden = false;
  }
  function closeLegal() {
    if ($('legal-modal')) $('legal-modal').hidden = true;
  }
  function openRecovery() {
    const modal = $('recover-modal');
    if (!modal) return;
    if ($('recover-pane-form')) $('recover-pane-form').hidden = false;
    if ($('recover-pane-done')) $('recover-pane-done').hidden = true;
    const err = $('recover-error');
    if (err) { err.hidden = true; err.textContent = ''; }
    if ($('recover-user') && $('signin-id')) $('recover-user').value = $('signin-id').value || '';
    if ($('recover-email-input')) $('recover-email-input').value = '';
    const submit = $('recover-submit');
    if (submit) submit.disabled = false;
    modal.hidden = false;
  }
  function closeRecovery() {
    if ($('recover-modal')) $('recover-modal').hidden = true;
  }

  document.querySelectorAll('[data-team-access]').forEach((btn) => {
    btn.addEventListener('click', () => {
      teamFullAccess = btn.dataset.teamAccess === 'full';
      document.querySelectorAll('[data-team-access]').forEach((b) => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    });
  });
  if ($('team-generate')) {
    $('team-generate').addEventListener('click', () => {
      const words = ['Cedar', 'Maple', 'Amber', 'Harbor', 'Lumen', 'North', 'Silver', 'Coral', 'Meadow', 'Quartz', 'Willow', 'Juniper'];
      const word = words[Math.floor(Math.random() * words.length)];
      const num = Math.floor(1000 + Math.random() * 9000);
      if ($('team-pass')) $('team-pass').value = word + '-' + num;
      showToast('Password generated');
    });
  }
  if ($('team-request-form')) {
    $('team-request-form').addEventListener('submit', (e) => {
      e.preventDefault();
      if (teamMode() !== 'manage') return;
      const name = ($('team-name').value || '').trim();
      const role = ($('team-role').value || '').trim() || 'Website Manager';
      const username = ($('team-user').value || '').trim();
      if (!name) { showTeamError('Enter the employee’s name.'); $('team-name').focus(); return; }
      if (!username) { showTeamError('Enter a requested username.'); $('team-user').focus(); return; }
      if (usernameTaken(username)) { showTeamError('That username is already in use. Choose a different one.'); $('team-user').focus(); return; }
      const req = {
        id: 'r' + Date.now().toString(36),
        name: name,
        role: role,
        username: username,
        allowBilling: teamFullAccess,
        status: 'pending',
        clientId: currentClient,
        clientName: clientLabel(),
        createdAt: new Date().toISOString()
      };
      const list = loadTeamRequests(currentClient);
      list.push(req);
      if (!saveTeamRequests(currentClient, list)) return;
      notifySupport('Employee Account Request — ' + clientLabel(), {
        client_name: clientLabel(),
        client_id: currentClient,
        employee_name: name,
        role: role,
        requested_username: username,
        access_level: accessDetail(teamFullAccess),
        requested_at: req.createdAt
      });
      resetTeamForm();
      renderTeamList();
      showToast('Request sent');
    });
  }
  if ($('team-list')) {
    $('team-list').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-team-cancel]');
      if (!btn || teamMode() !== 'manage') return;
      const id = btn.getAttribute('data-team-cancel');
      const next = loadTeamRequests(currentClient).filter((r) => r.id !== id);
      saveTeamRequests(currentClient, next);
      renderTeamList();
      showToast('Request cancelled');
    });
  }
  if ($('recovery-form')) {
    $('recovery-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = ($('recovery-email').value || '').trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showToast('Enter a valid recovery email');
        $('recovery-email').focus();
        return;
      }
      const id = canonicalAccountId();
      if (!id) { showToast('Sign in before saving a recovery email'); return; }
      const map = loadRecoveryMap();
      map[id] = email;
      try { localStorage.setItem(RECOVERY_KEY, JSON.stringify(map)); }
      catch (err) { showToast('Could not save — storage is full'); return; }
      const badge = $('recovery-saved');
      if (badge) { badge.hidden = false; badge.textContent = 'Saved: ' + email; }
      notifySupport('Recovery Email Saved — ' + id, {
        account: id,
        client_name: clientLabel(),
        recovery_email: email,
        saved_at: new Date().toISOString()
      });
      showToast('Recovery email saved');
    });
  }
  if ($('password-toggle') && $('password-form')) {
    $('password-toggle').addEventListener('click', () => {
      const open = $('password-form').hidden;
      $('password-form').hidden = !open;
      $('password-toggle').setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && $('pw-current')) $('pw-current').focus();
    });
  }
  if ($('password-form')) {
    $('password-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const current = $('pw-current').value || '';
      const next = $('pw-new').value || '';
      const confirm = $('pw-confirm').value || '';
      if (!current || !next || !confirm) { showPwError('Enter your current password, a new password, and the confirmation.'); return; }
      if (next.length < 6) { showPwError('New password must be at least 6 characters.'); return; }
      if (next !== confirm) { showPwError('New password and confirmation do not match.'); return; }
      if (next === current) { showPwError('Choose a different password.'); return; }
      if (!activePasswordOk(current)) { showPwError('Current password is not correct.'); return; }
      const keys = keysForActiveSession();
      if (!keys.length || !setPasswordOverride(keys, next)) { showPwError('Could not save the new password on this device.'); return; }
      if (activeSession && activeSession.role === 'custom') {
        const email = (activeSession.email || '').toLowerCase();
        const accounts = loadCustomAccounts();
        const acc = accounts.find((a) => (a.email || '').toLowerCase() === email);
        if (acc) { acc.password = next; saveCustomAccounts(accounts); }
      }
      showPwError('');
      $('password-form').hidden = true;
      $('password-toggle').setAttribute('aria-expanded', 'false');
      ['pw-current', 'pw-new', 'pw-confirm'].forEach((fid) => { $(fid).value = ''; });
      notifySupport('Password Updated — ' + (canonicalAccountId() || 'account'), {
        account: canonicalAccountId(),
        client_name: clientLabel(),
        password_updated: 'yes',
        updated_at: new Date().toISOString()
      });
      showToast('Password updated');
    });
  }
  if ($('faceid-enable')) $('faceid-enable').addEventListener('click', () => { enableFaceId(); });
  if ($('faceid-prompt-enable')) $('faceid-prompt-enable').addEventListener('click', () => { enableFaceId(); });
  if ($('faceid-prompt-dismiss')) {
    $('faceid-prompt-dismiss').addEventListener('click', () => {
      const id = canonicalAccountId();
      if (id) { try { localStorage.setItem('webs_faceid_dismissed_' + id, '1'); } catch (e) {} }
      if ($('faceid-prompt')) $('faceid-prompt').hidden = true;
    });
  }
  if ($('faceid-signin')) $('faceid-signin').addEventListener('click', () => { signInWithFaceId(); });
  if ($('forgot-pass')) $('forgot-pass').addEventListener('click', openRecovery);
  if ($('recover-close')) $('recover-close').addEventListener('click', closeRecovery);
  if ($('recover-back')) $('recover-back').addEventListener('click', closeRecovery);
  if ($('recover-modal')) {
    $('recover-modal').addEventListener('click', (e) => { if (e.target === $('recover-modal')) closeRecovery(); });
  }
  if ($('recover-form')) {
    $('recover-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const user = ($('recover-user').value || '').trim();
      const email = ($('recover-email-input').value || '').trim().toLowerCase();
      const err = $('recover-error');
      const fail = (msg) => { if (err) { err.textContent = msg; err.hidden = false; } };
      if (!user) { fail('Enter the username you use to sign in.'); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { fail('Enter the trusted recovery email on the account.'); return; }
      if (err) err.hidden = true;
      const waText = 'Hello Webs Customer Service, I need help resetting my Webs password.\nUsername: ' + user + '\nRecovery email: ' + email;
      if ($('recover-wa')) $('recover-wa').href = supportWaUrl(waText);
      const submit = $('recover-submit');
      if (submit) submit.disabled = true;
      const ok = await notifySupport('Webs Password Recovery Request — ' + user, {
        username: user,
        recovery_email: email,
        requested_at: new Date().toISOString()
      });
      if (submit) submit.disabled = false;
      if (!ok) {
        fail('We couldn\'t reach Webs Customer Service just now. Message Webs on WhatsApp and we will verify your recovery email from there.');
        return;
      }
      if ($('recover-pane-form')) $('recover-pane-form').hidden = true;
      if ($('recover-done-text')) $('recover-done-text').textContent = 'Recovery request sent. Once verified against your trusted recovery email, Webs Customer Service will send your reset details.';
      if ($('recover-pane-done')) $('recover-pane-done').hidden = false;
    });
  }
  document.querySelectorAll('[data-legal]').forEach((btn) => {
    btn.addEventListener('click', () => openLegal(btn.getAttribute('data-legal')));
  });
  if ($('legal-close')) $('legal-close').addEventListener('click', closeLegal);
  if ($('legal-x')) $('legal-x').addEventListener('click', closeLegal);
  if ($('legal-modal')) {
    $('legal-modal').addEventListener('click', (e) => { if (e.target === $('legal-modal')) closeLegal(); });
  }

  if ($('auth-form-signin')) {
    $('auth-form-signin').addEventListener('submit', (e) => {
      e.preventDefault();
      const err = $('signin-error');
      const id = ($('signin-id').value || '').trim().toLowerCase();
      const pass = $('signin-pass').value || '';
      const remember = $('signin-remember') ? $('signin-remember').checked : true;

      if (!id || !pass) {
        err.textContent = 'Please enter your email or username and password.';
        err.hidden = false;
        return;
      }

      const builtin = BUILTIN_ACCOUNTS.find((a) => a.ids.includes(id));
      if (builtin && accountPasswordOk(builtin, pass)) {
        err.hidden = true;
        const sess = { role: builtin.role, client: builtin.client, locked: builtin.locked, theme: builtin.theme, email: builtin.email, displayName: builtin.displayName || '' };
        saveSession(sess, remember);
        beginPortalTransition(sess, 'Signed in', { offerFaceId: true });
        return;
      }

      const custom = loadCustomAccounts().find((a) => (a.email || '').toLowerCase() === id);
      if (custom && customPasswordOk(custom, pass)) {
        err.hidden = true;
        const sess = { role: 'custom', client: 'custom_' + custom.id, locked: true, theme: 'obsidian', email: custom.email, customAccount: custom };
        saveSession(sess, remember);
        beginPortalTransition(sess, 'Welcome back, ' + custom.fullName.split(/\s+/)[0], { offerFaceId: true });
        return;
      }

      const emp = APPROVED_TEAM.find((e) => (e.username || '').toLowerCase() === id);
      if (emp && employeePasswordOk(emp, pass) && CLIENTS[emp.clientId]) {
        err.hidden = true;
        const first = (emp.name || '').trim().split(/\s+/)[0] || 'there';
        const sess = {
          role: 'employee',
          client: emp.clientId,
          locked: true,
          theme: CLIENT_THEME[emp.clientId] || 'obsidian',
          email: (emp.username || '').toLowerCase(),
          displayName: first,
          allowBilling: !!emp.allowBilling,
          employee: {
            name: emp.name,
            role: emp.role || 'Website Manager',
            username: emp.username,
            allowBilling: !!emp.allowBilling
          }
        };
        saveSession(sess, remember);
        beginPortalTransition(sess, 'Welcome back, ' + first, { offerFaceId: true });
        return;
      }

      err.textContent = 'Invalid email/username or password. Please check your credentials and try again.';
      err.hidden = false;
    });
  }

  if ($('auth-form-signup')) {
    $('auth-form-signup').addEventListener('submit', (e) => {
      e.preventDefault();
      const err = $('signup-error');
      const fullName = ($('signup-name').value || '').trim();
      const businessName = ($('signup-business').value || '').trim();
      const website = ($('signup-website').value || '').trim();
      const email = ($('signup-email').value || '').trim().toLowerCase();
      const whatsapp = ($('signup-whatsapp').value || '').trim();
      const password = $('signup-pass').value || '';
      const packageInterest = ($('signup-package').value || 'Not sure yet — advise me').trim();

      if (!fullName || !businessName || !email || !whatsapp || !password) {
        err.textContent = 'Please complete all required fields.';
        err.hidden = false;
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        err.textContent = 'Please enter a valid email address.';
        err.hidden = false;
        return;
      }
      if (password.length < 6) {
        err.textContent = 'Password must be at least 6 characters.';
        err.hidden = false;
        return;
      }

      err.hidden = true;

      const acc = {
        id: 'u' + Date.now().toString(36),
        fullName,
        businessName,
        website,
        email,
        whatsapp,
        password,
        packageInterest,
        createdAt: new Date().toISOString()
      };

      const existing = loadCustomAccounts().filter((a) => (a.email || '').toLowerCase() !== email);
      existing.push(acc);
      saveCustomAccounts(existing);

      // Route the new-account lead to the centralized support inbox.
      // Fired before the portal transition and aborted after 3s so a slow inbox never blocks sign-in.
      try {
        const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
        if (ctrl) setTimeout(() => ctrl.abort(), 3000);
        fetch('https://formsubmit.co/ajax/' + encodeURIComponent(WEBS_SUPPORT_CONFIG.email), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          signal: ctrl ? ctrl.signal : undefined,
          body: JSON.stringify({
            _subject: 'New Webs Account Signup — ' + businessName,
            _template: 'table',
            _captcha: 'false',
            full_name: fullName,
            business_name: businessName,
            website_url: website || 'Starting from scratch',
            email: email,
            whatsapp: whatsapp,
            package_interest: packageInterest,
            signed_up_at: new Date().toISOString()
          })
        }).catch(() => {});
      } catch (ex) {}

      const sess = { role: 'custom', client: 'custom_' + acc.id, locked: true, theme: 'obsidian', email: acc.email, customAccount: acc };
      saveSession(sess, true);
      beginPortalTransition(sess, 'Account created — welcome to Webs', { offerFaceId: true });
    });
  }

  if ($('acct-signout')) {
    $('acct-signout').addEventListener('click', () => {
      closeAllSheets();
      saveSession(null, false);
      ceoPreviewView = 'ceo';
      applyAccessChrome();
      if ($('faceid-prompt')) $('faceid-prompt').hidden = true;
      if ($('legal-modal')) $('legal-modal').hidden = true;
      if ($('recover-modal')) $('recover-modal').hidden = true;
      if (window.location.search && window.history && window.history.replaceState) {
        const params = new URLSearchParams(window.location.search);
        if (params.has('portal')) {
          params.delete('portal');
          const q = params.toString();
          window.history.replaceState({}, '', window.location.pathname + (q ? '?' + q : '') + window.location.hash);
        }
      }
      if ($('signin-pass')) $('signin-pass').value = '';
      showAuthScreen('signin');
      applyRoleChrome();
      showToast('Signed out');
      window.location.reload();
    });
  }

  // Init
  document.body.setAttribute('data-screen', 'home');
  applyMode(currentMode);
  loadLiveMetrics();

  const savedSess = loadStoredSession();
  if (savedSess) {
    enterPortalForSession(savedSess);
  } else {
    showAuthScreen('signin');
    applyClient(currentClient);
    applyTheme(CLIENT_THEME[currentClient] || 'crimson');
  }
  applySupportLinks();
  window.websRerender = function () {
    try {
      if (!document.body.classList.contains('auth-active')) applyClient(currentClient);
      applyRoleChrome();
      if (window.websLocalize) window.websLocalize(document.body);
    } catch (e) {}
  };
  if (document.documentElement.classList.contains('arrival-boot') && !document.body.classList.contains('auth-active')) runArrival();
  else {
    document.documentElement.classList.remove('arrival-boot');
    let repeatOpen = false;
    try { repeatOpen = localStorage.getItem('webs_opened') === '1'; } catch (e) {}
    if (repeatOpen) {
      const loader = $('loader');
      if (loader) {
        loader.classList.add('hidden');
        loader.classList.remove('play', 'fade-out');
      }
    } else {
      runLoader(200);
    }
  }
  try { localStorage.setItem('webs_opened', '1'); } catch (e) {}
})();
