(() => {
  const THEME_COLORS = {
    obsidian: '#050507',
    navy: '#0B1324',
    ivory: '#F8F8F6',
    crimson: '#0D0A0B'
  };

  const CLIENTS = {
    bd: {
      greeting: 'Hello Hassan',
      status: 'All systems running smoothly',
      domain: 'blackdiamond.ae',
      email: 'info@blackdiamond.ae',
      pass: 'Unlocked after private client login',
      logo: './assets/black-diamond-logo.svg',
      invertOnLight: true,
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
      email: 'info@awtarmusic.com',
      pass: 'Unlocked after private client login',
      logo: './assets/awtar-emblem.png',
      invertOnLight: false,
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
    ceo: {
      greeting: 'Hello Ali',
      status: '2 previews ready to publish',
      domain: 'blackdiamond.ae',
      email: 'admin@webs.ae',
      pass: 'Unlocked after private client login',
      logo: './assets/black-diamond-logo.svg',
      invertOnLight: true,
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

  let currentTheme = localStorage.getItem('webs_theme') || 'obsidian';
  let currentClient = localStorage.getItem('webs_client') || 'bd';
  let passVisible = false;
  let loaderTimer = null;

  const $ = (id) => document.getElementById(id);

  function showToast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2400);
  }

  function applyTheme(theme) {
    if (!THEME_COLORS[theme]) theme = 'obsidian';
    currentTheme = theme;
    document.documentElement.setAttribute('data-theme', theme);
    $('meta-theme-color').setAttribute('content', THEME_COLORS[theme]);
    localStorage.setItem('webs_theme', theme);
    document.querySelectorAll('[data-set-theme]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.setTheme === theme);
    });
  }

  function applyClient(key) {
    if (!CLIENTS[key]) key = 'bd';
    currentClient = key;
    localStorage.setItem('webs_client', key);
    const c = CLIENTS[key];

    $('greeting').textContent = c.greeting;
    $('status-text').textContent = c.status;
    $('status-dot').classList.toggle('warn', key === 'ceo');

    const logo = $('client-logo');
    logo.src = c.logo;
    logo.classList.toggle('invert-light', c.invertOnLight);

    $('home-domain').textContent = c.domain;
    $('home-growth').textContent = c.growth;
    $('m-leads').textContent = c.leads;
    $('m-visits').textContent = c.visits;
    $('m-uptime').textContent = c.uptime;
    $('edits-domain-sub').textContent = c.domain;
    $('preview-title').textContent = c.previewTitle;
    $('win-wa').textContent = c.wa;
    $('win-calls').textContent = c.calls;
    $('win-visits').textContent = c.visits;
    $('vault-domain').textContent = c.domain;
    $('vault-email').textContent = c.email;
    passVisible = false;
    $('vault-pass').textContent = '••••••••••••';
    $('toggle-pass-btn').textContent = 'Reveal Password';

    $('ceo-home-banner').style.display = key === 'ceo' ? 'block' : 'none';
    $('ceo-queue-section').style.display = key === 'ceo' ? 'block' : 'none';
    $('vault-tab-label').textContent = key === 'ceo' ? 'CEO GO' : 'Vault';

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

  // Unified 3.5s Loading Screen
  function runLoader() {
    const loader = $('loader');
    const fill = $('loader-fill');
    const pct = $('loader-pct');
    clearInterval(loaderTimer);
    loader.classList.remove('hidden', 'fade-out');
    const start = performance.now();
    const duration = 3500;

    function finish() {
      clearInterval(loaderTimer);
      fill.style.width = '100%';
      pct.textContent = '100%';
      loader.classList.add('fade-out');
      setTimeout(() => loader.classList.add('hidden'), 460);
    }

    loader.onclick = finish;
    loaderTimer = setInterval(() => {
      const p = Math.min(1, (performance.now() - start) / duration);
      const val = Math.round(p * 100);
      fill.style.width = val + '%';
      pct.textContent = val + '%';
      if (p >= 1) finish();
    }, 50);
  }

  // Wire Navigation
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  document.querySelectorAll('[data-go-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.goTab));
  });

  // Switcher & Drawers
  $('open-switcher').addEventListener('click', () => openSheet('switcher-sheet'));
  document.querySelectorAll('[data-open-sheet]').forEach((btn) => {
    btn.addEventListener('click', () => openSheet('sheet-' + btn.dataset.openSheet));
  });
  document.querySelectorAll('[data-close-sheet]').forEach((btn) => {
    btn.addEventListener('click', closeAllSheets);
  });
  document.querySelectorAll('.sheet-backdrop').forEach((bd) => {
    bd.addEventListener('click', (e) => {
      if (e.target === bd) closeAllSheets();
    });
  });

  document.querySelectorAll('[data-set-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyTheme(btn.dataset.setTheme);
      showToast('Theme updated');
    });
  });

  document.querySelectorAll('[data-set-client]').forEach((btn) => {
    btn.addEventListener('click', () => {
      applyClient(btn.dataset.setClient);
      showToast('Switched view');
    });
  });

  $('replay-intro-btn').addEventListener('click', () => {
    closeAllSheets();
    runLoader();
  });

  // Edits & Approvals segmented control
  document.querySelectorAll('[data-edit-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.editTab;
      document.querySelectorAll('[data-edit-tab]').forEach((b) => b.classList.toggle('active', b === btn));
      $('edit-panel-request').style.display = mode === 'request' ? 'block' : 'none';
      $('edit-panel-approve').style.display = mode === 'approve' ? 'block' : 'none';
    });
  });

  document.querySelectorAll('#page-pills .choice-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('#page-pills .choice-pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
    });
  });

  $('photo-input').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    $('photo-label').textContent = f ? 'Photo attached ✓' : 'Add photo';
    if (f) showToast('Photo attached');
  });

  $('voice-btn').addEventListener('click', () => {
    showToast('Voice note ready — send via WhatsApp');
  });

  $('send-edit-btn').addEventListener('click', () => {
    const page = document.querySelector('#page-pills .choice-pill.active')?.dataset.page || 'Homepage';
    const note = $('edit-note').value.trim() || 'Requested standard update';
    $('req-status-badge').textContent = 'Sent · Working on it';
    showToast('Edit request sent for ' + page);
    const msg = encodeURIComponent('Website Edit (' + CLIENTS[currentClient].domain + ' · ' + page + '): ' + note);
    // Keep in-app status updated without forcing popup away on first test
    $('send-edit-btn').dataset.waUrl = 'https://wa.me/971542779840?text=' + msg;
  });

  $('approve-live-btn').addEventListener('click', () => {
    $('approve-status-badge').textContent = 'Approved ✓';
    $('approve-status-badge').classList.add('ok');
    showToast('Approved — queued to publish live');
  });

  $('tweak-btn').addEventListener('click', () => {
    document.querySelector('[data-edit-tab="request"]').click();
    $('edit-note').focus();
    showToast('Describe your tweak below');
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

  $('copy-all-bank-btn').addEventListener('click', () => {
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
      $('ceo-pending-count').textContent = String(pendingCeo);
      if (currentClient === 'ceo') {
        $('status-text').textContent = pendingCeo === 0 ? 'All sites published & live' : pendingCeo + ' preview ready to publish';
      }
      showToast('Published live ✓');
    });
  });

  // Register Service Worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }

  // Init
  applyTheme(currentTheme);
  applyClient(currentClient);
  runLoader();
})();
