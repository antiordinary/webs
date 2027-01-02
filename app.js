(() => {
  const tr = (s, vars) => (window.websT ? window.websT(s, vars) : s);
  // webs-v30: client-facing support routing. Change the number or email here only.
  const WEBS_SUPPORT_CONFIG = {
    whatsappNumber: '971567347347',
    whatsappDisplay: '+971 56 734 7347',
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
    obsidian: '#F5F5F7',
    navy: '#F5F5F7',
    ivory: '#F5F5F7',
    crimson: '#F5F5F7',
  };

  const CLIENT_THEME = { bd: 'obsidian', awtar: 'crimson', ceo: 'ivory' };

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

  let CLIENTS = {};
  let PORTAL_EDIT_REQUESTS = [];
  let PORTAL_AGREEMENTS = [];
  let PORTAL_SIGNUPS = [];

  // Brand palette follows the client view; the only user choice is Light / Dark (webs_mode).
  let currentTheme = 'crimson';
  let currentMode = 'light';
  try { currentMode = localStorage.getItem('webs_mode') === 'dark' ? 'dark' : 'light'; } catch (e) {}
  let currentClient = localStorage.getItem('webs_client') || 'awtar';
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
    const c = CLIENTS[currentClient] || {};
    const pages = c.editPages || [];
    const active = document.querySelector('#page-pills .choice-pill.active');
    const i = active ? Number(active.dataset.idx) : 0;
    return pages[i] || pages[0] || { label: 'Home', url: 'https://' + (c.domain || '') + '/' };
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
      ? (currentMode === 'dark' ? '#0E1014' : (THEME_COLORS[currentTheme] || '#F5F5F7'))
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


  // ===================== webs-v41: metrics come from authenticated bootstrap only =====================
  let LIVE_METRICS = { updatedAt: '', timezone: '', clients: {} };
  let LIVE_METRICS_SOURCE = 'bootstrap';
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function fmtDubai(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    const t = new Date(d.getTime() + 4 * 3600 * 1000); // Asia/Dubai = UTC+4
    let h = t.getUTCHours();
    const ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return t.getUTCDate() + ' ' + MONTHS[t.getUTCMonth()] + ' ' + t.getUTCFullYear() + ', ' + h + ':' + String(t.getUTCMinutes()).padStart(2, '0') + ' ' + ap + ' UTC+4';
  }
  function fmtShortDate(iso) {
    if (!iso) return '';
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
    const cl = CLIENTS[key] || {};
    const host = cl.domain || '';
    const lookup = key === 'ceo' ? (CLIENTS.bd ? 'bd' : (Object.keys((LIVE_METRICS && LIVE_METRICS.clients) || {})[0] || key)) : key;
    const c = (LIVE_METRICS && LIVE_METRICS.clients && (LIVE_METRICS.clients[lookup] || LIVE_METRICS.clients[key])) || {};
    let live = c.live || null;
    if (live && typeof live === 'object' && live.httpStatus == null && live.reachable == null) {
      live = (host && live[host]) || live[Object.keys(live)[0]] || null;
    }
    return { gsc: c.gsc || { connected: false }, live: live, host: host || (c.domainsChecked && c.domainsChecked[0]) || '', all: (c.live && typeof c.live === 'object' ? c.live : {}) };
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

  function showWidget(id, on) {
    const el = $(id);
    if (el) el.hidden = !on;
  }
  function speedScoreOf(live, client) {
    const bag = [live, client];
    for (let i = 0; i < bag.length; i++) {
      const src = bag[i];
      if (!src || typeof src !== 'object') continue;
      const keys = ['speedScore', 'lighthouseScore', 'performanceScore', 'speedAudit'];
      for (let k = 0; k < keys.length; k++) {
        const v = src[keys[k]];
        if (typeof v === 'number' && isFinite(v)) return v;
        if (v && typeof v === 'object' && typeof v.score === 'number' && isFinite(v.score)) return v.score;
      }
    }
    return null;
  }
  function sslLife(ssl) {
    if (!ssl) return 0.92;
    const start = ssl.notBeforeGMT || ssl.expiresAtUTC;
    const end = ssl.expiresAtUTC || ssl.notAfterGMT;
    if (ssl.notBeforeGMT && (ssl.expiresAtUTC || ssl.notAfterGMT)) {
      const a = new Date(ssl.notBeforeGMT).getTime();
      const b = new Date(ssl.expiresAtUTC || ssl.notAfterGMT).getTime();
      const now = Date.now();
      if (isFinite(a) && isFinite(b) && b > a) return Math.max(0, Math.min(1, (b - now) / (b - a)));
    }
    if (ssl.daysRemaining != null) return Math.max(0, Math.min(1, Number(ssl.daysRemaining) / 90));
    return 0.92;
  }
  function paintDelta(id, value, lowerIsBetter) {
    const el = $(id);
    if (!el) return;
    if (typeof value !== 'number' || !isFinite(value)) { el.hidden = true; el.textContent = ''; return; }
    const improved = lowerIsBetter ? value < 0 : value > 0;
    const flat = value === 0;
    el.hidden = false;
    el.textContent = (value > 0 ? '↑ ' : value < 0 ? '↓ ' : '') + Math.abs(value).toFixed(1) + (lowerIsBetter ? '' : '%');
    el.classList.toggle('is-good', flat || improved);
    el.classList.toggle('is-bad', !flat && !improved);
  }
  function drawHomeChart(series, bad) {
    const line = $('hw-chart-line'), area = $('hw-chart-area');
    if (!line || !area) return;
    const tone = bad ? '#C8102E' : '#10B981';
    line.setAttribute('stroke', tone);
    const stops = document.querySelectorAll('#hwSparkGrad stop');
    if (stops[0]) stops[0].setAttribute('stop-color', tone);
    if (stops[1]) stops[1].setAttribute('stop-color', tone);
    const W = 320, H = 88, inset = 8, base = 74, top = 12;
    let pts = [];
    if (series && series.length) {
      const max = Math.max.apply(null, series.map((d) => d.impressions)) || 1;
      const inner = W - inset * 2;
      pts = series.map((d, i) => {
        const x = series.length === 1 ? W / 2 : inset + (i / (series.length - 1)) * inner;
        return [x, base - (d.impressions / max) * (base - top)];
      });
    }
    if (!pts.length) { line.setAttribute('d', ''); area.setAttribute('d', ''); return; }
    const path = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    line.setAttribute('d', path);
    area.setAttribute('d', path + ' L' + (W - inset) + ' ' + H + ' L' + inset + ' ' + H + ' Z');
  }
  function replayHomeMotion() {
    const home = $('screen-home');
    if (!home) return;
    const bits = home.querySelectorAll('.hw-hello, .hw, .hw-act, .home-ceo');
    bits.forEach((el, i) => {
      el.classList.remove('hw-rise');
      el.style.setProperty('--d', (0.04 + i * 0.05) + 's');
      void el.offsetWidth;
      el.classList.add('hw-rise');
    });
  }
  function renderHomeWidgets(key) {
    const m = metricsFor(key);
    const g = m.gsc, live = m.live;
    const client = CLIENTS[key] || {};
    const connected = !!g.connected && !!g.last28Days;
    const checked = $('home-checked');
    const day = fmtShortDate(LIVE_METRICS.updatedAt);
    if (checked) {
      checked.hidden = !day;
      if ($('home-checked-day')) $('home-checked-day').textContent = day;
    }

    const siteUp = !!(live && live.reachable && live.httpStatus === 200);
    const slowMs = 800;
    const responseSlow = !!(live && live.ttfbMsMedian != null && Number(live.ttfbMsMedian) > slowMs);
    const sslDays = live && live.ssl && live.ssl.daysRemaining != null ? Number(live.ssl.daysRemaining) : null;
    const sslSoon = sslDays != null && sslDays < 30;
    const clicksPct = connected && g.changeVsPrevious28Days && typeof g.changeVsPrevious28Days.clicksPct === 'number' ? g.changeVsPrevious28Days.clicksPct : null;
    const clicksDown = clicksPct != null && clicksPct < 0;
    const planPaused = client.subscribed === false || /paused/i.test(String(client.status || ''));
    // Greeting dot follows site health and the care plan. Search declines stay on the Search Console widget.
    const greetingBad = key !== 'ceo' && (!siteUp || responseSlow || sslSoon || planPaused);
    if ($('status-dot')) {
      $('status-dot').classList.toggle('is-bad', greetingBad);
      $('status-dot').classList.toggle('is-good', !greetingBad);
      $('status-dot').classList.toggle('warn', greetingBad);
    }
    if ($('status-text') && key !== 'ceo') {
      if (!siteUp) $('status-text').textContent = tr(live && live.reachable ? 'Needs attention' : 'Not reachable');
      else if (planPaused) $('status-text').textContent = tr(client.status || 'Care Plan Paused');
      else if (responseSlow || sslSoon) $('status-text').textContent = tr('Needs attention');
      else $('status-text').textContent = tr(client.status || 'All systems running smoothly');
    }

    const liveOk = !!(live && (live.httpStatus != null || live.reachable != null));
    showWidget('hw-live', liveOk);
    if (liveOk) {
      if ($('home-domain')) $('home-domain').textContent = m.host || '';
      const up = siteUp;
      if ($('hw-http')) $('hw-http').textContent = live.httpStatus != null ? ('HTTP ' + live.httpStatus) : tr('Not reachable');
      if ($('hw-live-sub')) $('hw-live-sub').textContent = tr(up ? 'All checks passed' : (live.reachable ? 'Needs attention' : 'Not reachable'));
      if ($('hw-live-word')) $('hw-live-word').textContent = tr(up ? 'Live' : (live.reachable ? 'Watch' : 'Down'));
      if ($('hw-live')) {
        $('hw-live').classList.toggle('is-down', !up);
        $('hw-live').classList.toggle('is-good', up);
      }
    }

    const samples = (live && Array.isArray(live.samples) ? live.samples : []).map((s) => s && s.ttfbMs).filter((n) => typeof n === 'number' && isFinite(n));
    const hasTtfb = !!(live && live.ttfbMsMedian != null);
    showWidget('hw-response', hasTtfb);
    if (hasTtfb) {
      if ($('hw-ttfb')) $('hw-ttfb').textContent = num(live.ttfbMsMedian);
      if ($('hw-response')) {
        $('hw-response').classList.toggle('is-bad', responseSlow);
        $('hw-response').classList.toggle('is-good', !responseSlow);
      }
      const bars = samples.length ? samples.slice(0, 3) : [live.ttfbMsMedian];
      const max = Math.max.apply(null, bars) || 1;
      if ($('hw-bars')) {
        $('hw-bars').innerHTML = bars.map((v, i) =>
          '<div class="' + (v > slowMs ? 'is-bad' : 'is-good') + '"><i style="height:' + Math.max(18, Math.round((v / max) * 100)) + '%;animation-delay:' + (0.42 + i * 0.1) + 's"></i></div>'
        ).join('');
      }
      if ($('hw-bar-lbl')) $('hw-bar-lbl').innerHTML = bars.map((v) => '<span class="' + (v > slowMs ? 'is-bad' : 'is-good') + '">' + num(v) + '</span>').join('');
    }

    const ssl = live && live.ssl;
    const hasSsl = !!(ssl && (ssl.daysRemaining != null || ssl.expiresAtDubai));
    showWidget('hw-ssl', hasSsl);
    if (hasSsl) {
      if ($('hw-ssl')) {
        $('hw-ssl').classList.toggle('is-bad', sslSoon);
        $('hw-ssl').classList.toggle('is-good', !sslSoon);
      }
      if ($('hw-ssl-days')) $('hw-ssl-days').textContent = ssl.daysRemaining != null ? String(ssl.daysRemaining) : '—';
      if ($('hw-ssl-left')) $('hw-ssl-left').textContent = ssl.daysRemaining != null ? daysLeftPhrase(ssl.daysRemaining) : '';
      if ($('hw-ssl-until')) $('hw-ssl-until').textContent = ssl.expiresAtDubai ? (tr('Until') + ' ' + fmtShortDate(ssl.expiresAtDubai)) : '';
      const ring = $('hw-ssl-ring');
      if (ring) {
        const c = 2 * Math.PI * 29;
        const frac = sslLife(ssl);
        ring.style.strokeDasharray = c + ' ' + c;
        ring.style.strokeDashoffset = String(c);
        ring.style.transition = 'stroke-dashoffset 1.4s cubic-bezier(.2,.8,.2,1) .35s';
        requestAnimationFrame(() => requestAnimationFrame(() => { ring.style.strokeDashoffset = String(c * (1 - frac)); }));
      }
    }

    showWidget('hw-gsc', connected);
    if (connected) {
      const last = g.last28Days;
      const ch = g.changeVsPrevious28Days || {};
      if ($('hw-gsc-window')) $('hw-gsc-window').textContent = fmtShortDate(last.startDate) + ' – ' + fmtShortDate(last.endDate);
      if ($('hw-gsc-clicks')) $('hw-gsc-clicks').textContent = num(last.clicks);
      if ($('hw-gsc-impr')) $('hw-gsc-impr').textContent = num(last.impressions);
      if ($('hw-gsc-ctr')) $('hw-gsc-ctr').textContent = (Number(last.ctr) * 100).toFixed(1) + '%';
      if ($('hw-gsc-pos')) $('hw-gsc-pos').textContent = Number(last.position).toFixed(1);
      paintDelta('hw-gsc-clicks-d', ch.clicksPct, false);
      paintDelta('hw-gsc-impr-d', ch.impressionsPct, false);
      paintDelta('hw-gsc-ctr-d', ch.ctrPct, false);
      paintDelta('hw-gsc-pos-d', ch.positionChange, true);
      const imprDown = typeof ch.impressionsPct === 'number' && ch.impressionsPct < 0;
      if ($('hw-gsc')) {
        $('hw-gsc').classList.toggle('is-bad', clicksDown || imprDown);
        $('hw-gsc').classList.toggle('is-good', !(clicksDown || imprDown));
      }
      drawHomeChart(g.dailySeriesComplete28 || [], clicksDown || imprDown);
    }

    const updates = realUpdates(key).slice(0, 4).map((u) => {
      if (u.title === tr('Live HTTP & SSL check verified') || u.title === 'Live HTTP & SSL check verified') {
        return { title: tr('Site check verified'), sub: m.host, time: u.time };
      }
      if (u.title === 'Google Search Console synced') {
        return { title: tr('Search Console synced'), sub: m.host, time: u.time };
      }
      if (u.title === 'Google Search Console not connected yet') {
        return { title: tr('Search Console pending'), sub: m.host, time: u.time };
      }
      return { title: u.title, sub: u.sub || '', time: u.time };
    });
    showWidget('hw-updates', updates.length > 0);
    const hu = $('home-updates');
    if (hu) {
      const icons = [
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8.5-7 10-4-1.5-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg>',
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/></svg>',
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>'
      ];
      hu.innerHTML = updates.map((u, i) => {
        const bad = /paused|pending|not reachable|attention|down/i.test(String(u.title || '') + ' ' + String(u.sub || ''));
        return '<div class="hw-row">' +
          '<span class="hw-ic ' + (bad ? 'is-bad' : 'is-good') + '">' + icons[i % icons.length] + '</span>' +
          '<div class="hw-tx"><b>' + esc(u.title || '') + '</b><span>' + esc(u.sub || u.title || '') + '</span></div>' +
          '<time class="num">' + esc(u.time || '') + '</time>' +
        '</div>';
      }).join('');
    }

    const score = speedScoreOf(live, client);
    showWidget('hw-speed', score != null);
    if (score != null) {
      if ($('hw-speed-score')) $('hw-speed-score').textContent = String(Math.round(score));
      if ($('hw-speed')) {
        $('hw-speed').classList.toggle('is-bad', score < 90);
        $('hw-speed').classList.toggle('is-good', score >= 90);
      }
      if ($('hw-speed-note')) $('hw-speed-note').textContent = tr(score >= 90 ? 'Weekly check passed' : 'Needs attention');
      const fill = $('hw-speed-fill');
      if (fill) fill.style.setProperty('--hw-fill', String(Math.max(0, Math.min(1, score / 100))));
    }

    const pages = Array.isArray(client.editPages) ? client.editPages.filter((p) => p && p.label) : [];
    showWidget('hw-pages', pages.length > 0);
    if (pages.length) {
      if ($('hw-pages-count')) $('hw-pages-count').textContent = String(pages.length);
      const chips = pages.slice(0, 3).map((p, i) => '<span style="animation-delay:' + (0.55 + i * 0.08) + 's">' + esc(p.label) + '</span>');
      if (pages.length > 3) chips.push('<span style="animation-delay:.8s">+' + (pages.length - 3) + '</span>');
      if ($('hw-page-chips')) $('hw-page-chips').innerHTML = chips.join('');
    }

    const speedOn = score != null;
    const pagesOn = pages.length > 0;
    if ($('hw-pages')) $('hw-pages').classList.toggle('hw-span2', pagesOn && !speedOn);
    if ($('hw-speed')) $('hw-speed').classList.toggle('hw-span2', speedOn && !pagesOn);
    if ($('hw-response')) $('hw-response').classList.toggle('hw-span2', hasTtfb && !hasSsl);
    if ($('hw-ssl')) $('hw-ssl').classList.toggle('hw-span2', hasSsl && !hasTtfb);

    replayHomeMotion();
  }

  function renderRealMetrics(key) {
    const m = metricsFor(key);
    const live = m.live;
    const stamp = fmtDubai(LIVE_METRICS.updatedAt);
    renderHomeWidgets(key);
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
    if ($('ceo-live-summary')) {
      const parts = Object.keys(CLIENTS).filter((k) => k !== 'ceo').map((k) => { const mm = metricsFor(k); return mm.host + ' ' + (mm.live ? 'HTTP ' + mm.live.httpStatus + (mm.live.reachable ? ' live' : ' not reachable') : 'not checked'); });
      $('ceo-live-summary').textContent = 'Live check ' + stamp + ' · ' + parts.join(' · ');
    }

  }

  function localEvents(key) {
    const out = [];
    const ck = key === 'ceo' ? null : key;
    const keys = ck ? [ck] : Object.keys(CLIENTS).filter((k) => k !== 'ceo');
    const names = {};
    keys.forEach((k) => { names[k] = (CLIENTS[k] && (CLIENTS[k].name || CLIENTS[k].domain)) || k; });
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
        items.push({ title: 'Sitemap read by Google', sub: (g.sitemap.path || ((m.host || '') + '/sitemap.xml')) + ' · ' + g.sitemap.submittedUrls + ' URLs submitted · ' + g.sitemap.errors + ' errors', time: fmtShortDate(g.sitemap.lastDownloaded), kind: 'info' });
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
    renderRealMetrics(currentClient);
  }

  // Current Plan badge: placed dynamically on each client's actual active plan (never hardcoded).
  const CURRENT_PLAN = { awtar: 'addup', bd: null, ceo: null };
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
    if (!CLIENTS[key]) {
      const fallback = Object.keys(CLIENTS).filter((k) => k !== 'ceo')[0] || Object.keys(CLIENTS)[0];
      if (!fallback) return;
      key = fallback;
    }
    currentClient = key;
    if (!LOCKED) localStorage.setItem('webs_client', key);
    const c = CLIENTS[key] || {};

    updateGreeting();
    updateSiteLinks();
    socialEditing = null; customAdding = false;
    renderAccountButtons();
    renderSocial();
    if ($('topnav-client')) $('topnav-client').textContent = (c.name || ({ bd: 'Black Diamond', awtar: 'Awtar Music Institute', ceo: 'CEO Mode' }[key] || '')) + ' · ' + c.domain;
    if ($('status-text')) $('status-text').textContent = tr(c.status || '');
    if ($('status-dot')) $('status-dot').classList.toggle('warn', key === 'ceo');

    const logo = $('client-logo');
    const logoLink = $('client-logo-link');
    if (!logo) return;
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
    logo.classList.toggle('bd-logo', key === 'bd' || key === 'ceo');
    logo.alt = c.name || 'Client logo';
    const pillName = $('client-pill-name');
    if (pillName) pillName.textContent = clientShortName(key, c);
    const trial = getTrialState(c);
    const locked = isTrialLocked();
    if ($('care-plan-name')) $('care-plan-name').innerHTML = c.careName || '01 Standard · <span class="num">AED 975</span>/mo';
    if ($('invoice-plan')) {
      $('invoice-plan').textContent = c.invoicePlan || 'Standard Care Plan · Monthly';
      $('invoice-amount').textContent = c.invoiceAmount || 'AED 975';
      if (document.body.getAttribute('data-screen') === 'pay') lifeCount($('invoice-amount'));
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
        } else if (key === 'ceo') {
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
          : (key === 'ceo' ? PLAN_DELIVERABLES.flagship : PLAN_DELIVERABLES.standard));
        const chkSvg = '<svg class="chk" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
        $('invoice-included-list').innerHTML = items.map((it) => '<li>' + chkSvg + '<span>' + esc(it) + '</span></li>').join('');
      }
    }
    if ($('care-plan-desc')) {
      if (trial) {
        $('care-plan-desc').innerHTML = locked
          ? '7-Day Care Trial completed · Live website, Vault &amp; Billing remain open. Choose a monthly plan to resume edits.'
          : '7-Day Complimentary Care Trial · <span class="num">' + esc(trial.label) + '</span>.';
      } else {
        $('care-plan-desc').innerHTML = c.careDesc || 'Next invoice due <span class="num">1 Jan 2027</span> · Friday support, <span class="num">9 AM – 5 PM</span>.';
      }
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
    if (target) lifeEnter(target);
  }

  function lifeEnter(root) {
    if (!root) return;
    const items = root.querySelectorAll('.page-title, .page-sub, .hero-top, .card, .studio-card, .social-card, .social-vault, .studio-wrap, .pkg-group-label');
    items.forEach((el, i) => {
      el.classList.remove('life-rise');
      el.style.setProperty('--life-d', (Math.min(i, 14) * 0.04) + 's');
      void el.offsetWidth;
      el.classList.add('life-rise');
    });
    if (root.id === 'screen-pay') lifeCount($('invoice-amount'));
  }

  function lifeCount(el) {
    if (!el) return;
    const raw = String(el.textContent || '');
    const match = raw.match(/(\d[\d,]*)/);
    if (!match) return;
    const target = parseInt(match[1].replace(/,/g, ''), 10);
    if (!isFinite(target) || target <= 0) return;
    const prefix = raw.slice(0, match.index);
    const suffix = raw.slice(match.index + match[1].length);
    const started = performance.now();
    const dur = 720;
    const tick = (now) => {
      const t = Math.min(1, (now - started) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = prefix + Math.round(target * eased).toLocaleString('en-US') + suffix;
      if (t < 1) requestAnimationFrame(tick);
      else el.textContent = raw;
    };
    requestAnimationFrame(tick);
  }

  function openSheet(id) {
    const el = $(id);
    if (el) {
      el.classList.add('open');
      const sheet = el.querySelector('.sheet');
      if (sheet) {
        sheet.classList.remove('life-rise');
        void sheet.offsetWidth;
        sheet.classList.add('life-rise');
      }
    }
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
  const GREET_NAMES = {};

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
    if (c.name) return c.name;
    if (key === 'awtar') return 'Awtar';
    if (key === 'bd' || key === 'ceo') return 'Black Diamond';
    return c.domain || 'Client';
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
    if (lockedClient) {
      const aliWalker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const aliHits = [];
      while (aliWalker.nextNode()) {
        if (/\bAli\b/.test(aliWalker.currentNode.nodeValue)) aliHits.push(aliWalker.currentNode);
      }
      aliHits.forEach((n) => {
        const host = n.parentElement;
        if (host && host.closest && host.closest('#greeting, #arrival-hello, .greeting, .arrival-hello')) return;
        n.nodeValue = n.nodeValue.replace(/\bAli\b/g, 'Webs');
      });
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
    el.addEventListener('click', (e) => { if (e.target.closest('.pkg-example')) return; openSheet('sheet-' + el.dataset.openSheet); });
    if (el.classList.contains('pkg-card')) {
      el.addEventListener('keydown', (e) => {
        if (e.target.closest('.pkg-example')) return;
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

  $('send-edit-btn').addEventListener('click', async () => {
    const p = selectedEditPage();
    const page = p.label;
    const c = CLIENTS[currentClient] || {};
    const clientName = c.name || ({ bd: 'Black Diamond', awtar: 'Awtar Music Institute', ceo: 'CEO Mode' }[currentClient] || c.domain);
    const note = $('edit-note').value.trim() || 'Requested standard update';
    const photo = $('photo-input').files && $('photo-input').files.length > 0;
    const category = photo ? 'media' : 'content';
    const btn = $('send-edit-btn');
    if (btn) btn.disabled = true;
    const body = { page: page, category: category, details: note };
    if (activeSession && (activeSession.role === 'staff' || activeSession.role === 'ceo') && currentClient && currentClient !== 'ceo') {
      body.clientSlug = currentClient;
    }
    const res = await websApi('/api/portal/edits', { method: 'POST', body: body, auth: true });
    if (btn) btn.disabled = false;
    if (!res.ok) {
      showToast(apiErrorMessage(res.data, res.network ? 'Could not reach Webs. Check your connection and try again.' : 'Could not save this edit request.'));
      return;
    }
    if (res.data && res.data.editRequest) PORTAL_EDIT_REQUESTS.unshift(res.data.editRequest);
    renderSavedEditRequests();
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
      navigator.serviceWorker.register('./sw.js?v=52').catch(() => {});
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

  // ===================== webs-v47: widget home motion always plays =====================
  (function homeAnimation() {
    const play = () => { try { replayHomeMotion(); } catch (e) {} };
    document.querySelectorAll('[data-tab="home"], [data-go-tab="home"], #topnav-home').forEach((b) => {
      b.addEventListener('click', () => setTimeout(play, 0));
    });
    window.websPlayHomeAnimation = play;
  })();

  // ===================== webs-v20: Free Up · Preview & IP Protection gate =====================
  (function ipGate() {
    const TERMS_VERSION = 'Webs-IP-v1';
    const gate = $('ip-gate'), preview = $('ip-preview'), receipt = $('ip-receipt');
    if (!gate || !$('ip-launch-btn')) return;
    const CLIENT_LABEL = { bd: 'Black Diamond', awtar: 'Awtar Music Institute', ceo: 'CEO Mode' };
    const key = () => 'webs_ip_agreements_' + currentClient;
    const load = () => {
      const local = (() => { try { return JSON.parse(localStorage.getItem(key()) || '[]') || []; } catch (e) { return []; } })();
      const remote = (PORTAL_AGREEMENTS || []).filter((a) => a && (a.agreementType === 'ip' || a.agreementType === 'ip-preview' || a.agreementType === 'free-up'));
      if (!remote.length) return local;
      const last = remote[remote.length - 1];
      const merged = local.slice();
      if (!merged.length) {
        merged.push({
          name: (activeSession && activeSession.displayName) || 'Client',
          company: ((CLIENTS[currentClient] || {}).name) || 'Company',
          client: currentClient,
          timestampISO: last.acceptedAt,
          userAgent: '',
          termsVersion: 'Webs-IP-v1'
        });
      }
      return merged;
    };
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
    $('ip-accept-btn').addEventListener('click', async () => {
      if (!valid()) { $('ip-error').textContent = 'Please enter your full name and company, and accept the terms.'; $('ip-error').hidden = false; return; }
      $('ip-accept-btn').disabled = true;
      const res = await postAgreement('ip-preview');
      $('ip-accept-btn').disabled = false;
      if (!res.ok) {
        $('ip-error').textContent = apiErrorMessage(res.data, res.network ? 'Could not reach Webs. Check your connection and try again.' : 'Could not record this acceptance.');
        $('ip-error').hidden = false;
        return;
      }
      const acceptedAt = (res.data && res.data.agreement && res.data.agreement.acceptedAt) || new Date().toISOString();
      if (res.data && res.data.agreement) PORTAL_AGREEMENTS.push(res.data.agreement);
      const rec = {
        name: $('ip-name').value.trim(),
        company: $('ip-company').value.trim(),
        client: currentClient,
        timestampISO: acceptedAt,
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
      const agrRes = await postAgreement('service');
      if (!agrRes.ok) {
        err(apiErrorMessage(agrRes.data, agrRes.network ? 'Could not reach Webs. Check your connection and try again.' : 'Could not record this agreement.'));
        return;
      }
      if (agrRes.data && agrRes.data.agreement) PORTAL_AGREEMENTS.push(agrRes.data.agreement);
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

  // ===================== webs-v41: live API session (api.bywebs.co) =====================
  const WEBS_API_BASE = 'https://api.bywebs.co';
  const TOKEN_KEY = 'webs_api_token';
  const LEGACY_AUTH_KEYS = [
    'webs_session', 'webs_auth_session', 'webs_accounts', 'webs_custom_accounts',
    'webs_password_overrides', 'webs_pass_overrides'
  ];

  let portalBooting = false;

  function apiToken() {
    try { return localStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; }
  }
  function setApiToken(token) {
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token);
      else localStorage.removeItem(TOKEN_KEY);
    } catch (e) {}
  }
  function clearLegacyAuthStores() {
    LEGACY_AUTH_KEYS.forEach((k) => {
      try { localStorage.removeItem(k); } catch (e) {}
      try { sessionStorage.removeItem(k); } catch (e) {}
    });
  }
  function clearPortalMemory() {
    CLIENTS = {};
    activeSession = null;
    PORTAL_EDIT_REQUESTS = [];
    PORTAL_AGREEMENTS = [];
    PORTAL_SIGNUPS = [];
    LIVE_METRICS = { updatedAt: '', timezone: '', clients: {} };
    LIVE_METRICS_SOURCE = 'bootstrap';
  }
  function clearAuthState() {
    setApiToken('');
    clearLegacyAuthStores();
    clearPortalMemory();
  }

  function apiErrorMessage(data, fallback) {
    if (data && typeof data.message === 'string' && data.message.trim()) return data.message.trim();
    if (data && typeof data.error === 'string' && data.error.trim()) return data.error.trim();
    return fallback;
  }

  async function websApi(path, opts) {
    const options = opts || {};
    const headers = { Accept: 'application/json' };
    if (options.body != null) headers['Content-Type'] = 'application/json';
    if (options.auth !== false) {
      const token = apiToken();
      if (token) headers.Authorization = 'Bearer ' + token;
    }
    let res;
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 12000) : null;
    try {
      res = await fetch(WEBS_API_BASE + path, {
        method: options.method || 'GET',
        headers: headers,
        body: options.body != null ? JSON.stringify(options.body) : undefined,
        cache: 'no-store',
        mode: 'cors',
        signal: ctrl ? ctrl.signal : undefined
      });
    } catch (e) {
      if (timer) clearTimeout(timer);
      return { ok: false, status: 0, data: null, network: true };
    }
    if (timer) clearTimeout(timer);
    let data = null;
    try { data = await res.json(); } catch (e) { data = null; }
    if (res.status === 401 && options.auth !== false && options.logoutOn401 !== false) {
      clearAuthState();
      showAuthScreen('signin');
    }
    return { ok: res.ok, status: res.status, data: data, network: false };
  }

  function stripClientRecord(rec) {
    if (!rec || typeof rec !== 'object') return {};
    const copy = Object.assign({}, rec);
    delete copy.pass;
    delete copy.password;
    delete copy.passwords;
    return copy;
  }

  function themeForUser(user) {
    return user && user.clientSlug === 'awtar' ? 'crimson' : 'obsidian';
  }

  function sessionFromUser(user) {
    const role = (user && user.role) || 'client';
    const slug = user && user.clientSlug;
    const clientKeys = Object.keys(CLIENTS).filter((k) => k !== 'ceo');
    return {
      role: role,
      client: slug || (role === 'ceo' ? 'ceo' : (clientKeys[0] || 'awtar')),
      locked: role === 'client',
      theme: themeForUser(user),
      email: (user && user.email) || '',
      displayName: (user && user.displayName) || ''
    };
  }

  function wrapMetrics(raw, slug) {
    if (!raw) return null;
    if (raw.gsc || raw.live || raw.updatedAt || raw.domainsChecked) return raw;
    if (slug && raw[slug]) return raw[slug];
    return raw;
  }

  function applyBootstrapMetrics(data) {
    const next = { updatedAt: '', timezone: '', clients: {} };
    if (!data || !data.metrics) {
      LIVE_METRICS = next;
      LIVE_METRICS_SOURCE = 'bootstrap';
      return;
    }
    if (data.role === 'client') {
      const block = wrapMetrics(data.metrics, data.clientSlug) || {};
      next.updatedAt = block.updatedAt || data.metrics.updatedAt || '';
      next.timezone = block.timezone || data.metrics.timezone || '';
      if (data.clientSlug) next.clients[data.clientSlug] = block;
    } else {
      const metrics = data.metrics || {};
      Object.keys(metrics).forEach((k) => {
        const block = wrapMetrics(metrics[k], k) || {};
        next.clients[k] = block;
        if (!next.updatedAt && block.updatedAt) next.updatedAt = block.updatedAt;
        if (!next.timezone && block.timezone) next.timezone = block.timezone;
      });
      if (metrics.updatedAt) next.updatedAt = metrics.updatedAt;
      if (metrics.timezone) next.timezone = metrics.timezone;
    }
    LIVE_METRICS = next;
    LIVE_METRICS_SOURCE = 'bootstrap';
  }

  function hydrateBootstrap(data) {
    clearPortalMemory();
    if (!data || !data.user) return null;
    if (data.role === 'client' || data.user.role === 'client') {
      const slug = data.clientSlug || data.user.clientSlug;
      if (slug && data.client) CLIENTS[slug] = stripClientRecord(data.client);
    } else {
      const incoming = data.clients && typeof data.clients === 'object' ? data.clients : {};
      Object.keys(incoming).forEach((k) => { CLIENTS[k] = stripClientRecord(incoming[k]); });
      if (data.overview) CLIENTS.ceo = stripClientRecord(data.overview);
    }
    applyBootstrapMetrics(data);
    PORTAL_EDIT_REQUESTS = Array.isArray(data.editRequests) ? data.editRequests.slice() : [];
    PORTAL_AGREEMENTS = Array.isArray(data.agreements) ? data.agreements.slice() : [];
    PORTAL_SIGNUPS = Array.isArray(data.signups) ? data.signups.slice() : [];
    Object.keys(CLIENTS).forEach((k) => {
      const c = CLIENTS[k] || {};
      CLIENT_THEME[k] = k === 'awtar' ? 'crimson' : (k === 'ceo' ? 'ivory' : 'obsidian');
      CURRENT_PLAN[k] = c.planKey || (c.subscribed === false ? null : CURRENT_PLAN[k] || null);
      if (c.liveUrl || c.website || c.domain) LIVE_SITES[k] = liveSiteUrl(c);
      const first = String(c.greeting || c.name || '').replace(/^Hello\s+/i, '').trim();
      if (first) GREET_NAMES[k] = first.split(/\s+/)[0];
    });
    if (data.user.displayName) {
      const first = String(data.user.displayName).trim().split(/\s+/)[0];
      if (first && data.user.clientSlug) GREET_NAMES[data.user.clientSlug] = first;
      if (data.user.role === 'ceo') GREET_NAMES.ceo = first;
    }
    rebuildClientSwitcher();
    renderSavedEditRequests();
    if (typeof window.websRefreshIpProof === 'function') window.websRefreshIpProof();
    return sessionFromUser(data.user);
  }

  function rebuildClientSwitcher() {
    const row = $('client-switcher-pills');
    if (!row) return;
    const keys = Object.keys(CLIENTS).filter((k) => k !== 'ceo');
    const pills = keys.map((k) => {
      const c = CLIENTS[k] || {};
      const label = c.name || clientShortName(k, c) || k;
      return '<button class="choice-pill" type="button" data-set-client="' + esc(k) + '">' + esc(label) + '</button>';
    });
    if (CLIENTS.ceo || (activeSession && activeSession.role === 'ceo')) {
      pills.push('<button class="choice-pill" type="button" data-set-client="ceo">CEO Mode</button>');
    }
    row.innerHTML = pills.join('');
    row.querySelectorAll('[data-set-client]').forEach((btn) => {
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
  }

  function renderSavedEditRequests() {
    const box = $('edit-request-history');
    if (!box) return;
    const list = PORTAL_EDIT_REQUESTS.filter((r) => {
      if (!r) return false;
      if (!activeSession || activeSession.role === 'client') return true;
      return !r.clientSlug || r.clientSlug === currentClient || currentClient === 'ceo';
    });
    if (!list.length) {
      box.innerHTML = '';
      box.hidden = true;
      return;
    }
    box.hidden = false;
    box.innerHTML = list.map((r) => {
      const when = r.createdAt || r.updatedAt || '';
      return '<div class="kv-row"><span class="kv-key">' + esc(r.page || 'Edit') + '</span><span class="kv-val">' + esc(r.details || r.category || '') + (when ? ' · <span class="num">' + esc(fmtShortDate(when)) + '</span>' : '') + '</span></div>';
    }).join('');
  }

  function agreementAccepted(type) {
    return PORTAL_AGREEMENTS.some((a) => a && String(a.agreementType || '') === type);
  }

  async function postAgreement(agreementType) {
    const body = { agreementType: agreementType };
    if (activeSession && (activeSession.role === 'staff' || activeSession.role === 'ceo') && currentClient && currentClient !== 'ceo') {
      body.clientSlug = currentClient;
    }
    return websApi('/api/portal/agreements', { method: 'POST', body: body, auth: true });
  }

  function setAuthBusy(busy) {
    const btn = $('signin-submit');
    if (!btn) return;
    btn.disabled = !!busy;
    btn.textContent = busy ? tr('Signing in…') : tr('Sign In');
  }

  function authCodeErrorMessage(res) {
    if (res.network) return tr('Could not reach Webs. Check your connection and try again.');
    const code = res.data && res.data.error;
    if (code === 'missing_code') return tr('Enter your access code.');
    if (code === 'invalid_code') return tr('That access code is not correct. Check it and try again.');
    if (code === 'too_many_attempts') return tr('Too many attempts. Wait a moment and try again.');
    return tr(apiErrorMessage(res.data, 'That access code is not correct. Check it and try again.'));
  }

  function changeCodeErrorMessage(res) {
    if (res.network) return tr('Could not reach Webs. Check your connection and try again.');
    const code = res.data && res.data.error;
    if (code === 'wrong_password') return tr('Current access code is not correct.');
    if (code === 'code_in_use') return tr('That access code is already in use. Choose a different one.');
    if (code === 'weak_password') return tr('New access code must be at least 4 characters.');
    if (code === 'missing_fields') return tr('Enter your current access code and a new access code.');
    return tr(apiErrorMessage(res.data, 'Could not update the access code.'));
  }

  async function enterFromToken(toastMsg, opts) {
    const boot = await websApi('/api/portal/bootstrap', { method: 'GET', auth: true, logoutOn401: false });
    if (boot.status === 401 || !boot.ok || !boot.data) {
      clearAuthState();
      showAuthScreen('signin');
      return false;
    }
    const session = hydrateBootstrap(boot.data);
    if (!session) {
      clearAuthState();
      showAuthScreen('signin');
      return false;
    }
    beginPortalTransition(session, toastMsg, opts);
    return true;
  }

  const AUTH_SESSION_KEY = 'webs_auth_session';
  const AUTH_ACCOUNTS_KEY = 'webs_accounts';
  const SESSION_KEY = 'webs_session';

  function loadStoredSession() {
    return null;
  }

  function saveSession(session, remember) {
    activeSession = session;
    clearLegacyAuthStores();
  }

  function cleanWebsite(raw) {
    return String(raw || '').trim().replace(/^https?:\/\//i, '').replace(/\/+$/, '');
  }

  function showAuthScreen(defaultTab) {
    const authEl = $('auth-screen');
    if (authEl) authEl.hidden = false;
    document.body.classList.add('auth-active');
    document.body.classList.remove('client-locked');
    applyMode(currentMode);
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
    document.querySelectorAll('[data-set-client]').forEach((btn) => {
      if (!btn.dataset.defaultLabel) btn.dataset.defaultLabel = btn.textContent.trim();
      const key = btn.dataset.setClient;
      if (key === 'ceo') {
        btn.hidden = staff || (isCeoMaster() && ceoPreviewView !== 'ceo');
        return;
      }
      const c = CLIENTS[key];
      if (c && (c.name || c.domain)) btn.textContent = c.name || c.domain;
    });
  }

  function enterPortalForSession(session) {
    activeSession = session;
    hideAuthScreen();

    let targetClient = session.client || Object.keys(CLIENTS).filter((k) => k !== 'ceo')[0] || 'awtar';
    if (session.role === 'ceo' || session.role === 'staff') {
      const saved = localStorage.getItem('webs_client');
      if (session.role === 'staff') {
        if (saved && CLIENTS[saved] && saved !== 'ceo') targetClient = saved;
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
    renderSavedEditRequests();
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
      btn.setAttribute('aria-label', show ? 'Hide access code' : 'Show access code');
    });
  });

  const APPROVED_TEAM = [];
  const RECOVERY_KEY = 'webs_recovery_emails';
  const FACE_KEY = 'webs_faceid';
  let teamFullAccess = false;

  function canonicalAccountId() {
    return ((activeSession && activeSession.email) || '').toLowerCase();
  }
  function clientLabel(key) {
    const k = key || currentClient;
    const c = CLIENTS[k];
    if (!c) return k || '';
    return c.name || ({ bd: 'Black Diamond', awtar: 'Awtar Music Institute', ceo: 'CEO Mode' }[k] || c.domain || k);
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
      if (!apiToken()) {
        showToast('Sign in with your access code first');
        return;
      }
      await enterFromToken('Signed in');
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
    if ($('recover-user')) $('recover-user').value = '';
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
    $('password-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const current = $('pw-current').value || '';
      const next = $('pw-new').value || '';
      const confirm = $('pw-confirm').value || '';
      if (!current || !next || !confirm) { showPwError(tr('Enter your current access code, a new access code, and the confirmation.')); return; }
      if (next.length < 4) { showPwError(tr('New access code must be at least 4 characters.')); return; }
      if (next !== confirm) { showPwError(tr('New access code and confirmation do not match.')); return; }
      if (next === current) { showPwError(tr('Choose a different access code.')); return; }
      const saveBtn = $('pw-save');
      if (saveBtn) saveBtn.disabled = true;
      const res = await websApi('/api/auth/change-code', {
        method: 'POST',
        auth: true,
        body: { currentCode: current, newCode: next }
      });
      if (saveBtn) saveBtn.disabled = false;
      if (!res.ok) {
        showPwError(changeCodeErrorMessage(res));
        return;
      }
      showPwError('');
      $('password-form').hidden = true;
      $('password-toggle').setAttribute('aria-expanded', 'false');
      ['pw-current', 'pw-new', 'pw-confirm'].forEach((fid) => { $(fid).value = ''; });
      showToast('Access code updated');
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
    $('auth-form-signin').addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = $('signin-error');
      const code = (($('signin-code') && $('signin-code').value) || '').trim();

      if (!code) {
        err.textContent = tr('Enter your access code.');
        err.hidden = false;
        return;
      }

      err.hidden = true;
      setAuthBusy(true);
      const res = await websApi('/api/auth/code', {
        method: 'POST',
        auth: false,
        body: { code: code }
      });
      if (!res.ok || !res.data || !res.data.token) {
        setAuthBusy(false);
        err.textContent = authCodeErrorMessage(res);
        err.hidden = false;
        return;
      }
      setApiToken(res.data.token);
      const entered = await enterFromToken('Signed in', { offerFaceId: true });
      setAuthBusy(false);
      if (!entered) {
        err.textContent = tr('Could not open the portal. Please sign in again.');
        err.hidden = false;
      }
    });
  }

  if ($('acct-signout')) {
    $('acct-signout').addEventListener('click', async () => {
      closeAllSheets();
      try { await websApi('/api/auth/logout', { method: 'POST', auth: true, logoutOn401: false }); } catch (e) {}
      clearAuthState();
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
      if ($('signin-code')) $('signin-code').value = '';
      showAuthScreen('signin');
      applyRoleChrome();
      showToast('Signed out');
      window.location.reload();
    });
  }

  // Init
  document.body.setAttribute('data-screen', 'home');
  applyMode(currentMode);
  clearLegacyAuthStores();
  applySupportLinks();
  window.websRerender = function () {
    try {
      if (!document.body.classList.contains('auth-active')) applyClient(currentClient);
      applyRoleChrome();
      if (window.websLocalize) window.websLocalize(document.body);
    } catch (e) {}
  };

  async function bootPortal() {
    if (portalBooting) return;
    portalBooting = true;
    const token = apiToken();
    if (!token) {
      showAuthScreen('signin');
      applyTheme('crimson');
      portalBooting = false;
      return;
    }
    const boot = await websApi('/api/portal/bootstrap', { method: 'GET', auth: true, logoutOn401: false });
    if (boot.status === 401 || !boot.ok || !boot.data) {
      clearAuthState();
      showAuthScreen('signin');
      applyTheme('crimson');
      portalBooting = false;
      return;
    }
    const session = hydrateBootstrap(boot.data);
    if (!session) {
      clearAuthState();
      showAuthScreen('signin');
      applyTheme('crimson');
      portalBooting = false;
      return;
    }
    enterPortalForSession(session);
    portalBooting = false;
  }

  bootPortal();
  if (document.documentElement.classList.contains('arrival-boot') && apiToken()) runArrival();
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
