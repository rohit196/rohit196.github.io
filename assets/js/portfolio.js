(() => {
  'use strict';

  const baseurl = document.body?.dataset.baseurl || '';

  // Toast notifications
  function showToast(message) {
    const el = document.getElementById('portfolio-toast');
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => { el.hidden = true; }, 2400);
  }

  // Copy email buttons
  function copyEmail(email = 'rohitkarmudi1996@gmail.com') {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).catch(() => {});
    }
    showToast(`Copied ${email}`);
  }

  document.querySelectorAll('[data-copy-email]').forEach(btn => {
    btn.addEventListener('click', () => {
      closeConnectMenu();
      copyEmail(btn.dataset.copyEmail || 'rohitkarmudi1996@gmail.com');
    });
  });

  // Connect Dropdown
  const connectBtn = document.getElementById('connect-btn');
  const connectMenu = document.getElementById('connect-dropdown');
  const connectWrap = document.getElementById('connect-menu-wrap');

  function closeConnectMenu() {
    if (!connectMenu || !connectBtn) return;
    connectMenu.hidden = true;
    connectBtn.setAttribute('aria-expanded', 'false');
  }

  if (connectBtn && connectMenu) {
    connectBtn.addEventListener('click', () => {
      const opening = connectMenu.hidden;
      connectMenu.hidden = !opening;
      connectBtn.setAttribute('aria-expanded', String(opening));
    });
    document.addEventListener('click', e => {
      if (connectWrap && !connectWrap.contains(e.target)) closeConnectMenu();
    });
  }

  // Reactive Handwritten Signature
  const sigBtn = document.getElementById('sig-btn');
  function replaySignature() {
    if (!sigBtn) return;
    sigBtn.classList.remove('sig-replay');
    void sigBtn.offsetWidth;
    sigBtn.classList.add('sig-replay');
  }
  if (sigBtn) {
    sigBtn.addEventListener('click', replaySignature);
    sigBtn.addEventListener('mouseenter', replaySignature);
  }

  // Live Toronto Clock
  const clockEl = document.getElementById('toronto-clock');
  function updateClock() {
    if (!clockEl) return;
    try {
      clockEl.textContent = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'America/Toronto',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
        timeZoneName: 'short'
      }).format(new Date());
    } catch {
      clockEl.textContent = 'Toronto, EST';
    }
  }
  if (clockEl) {
    updateClock();
    setInterval(updateClock, 30000);
  }

  // Interactive SQL Project Filter
  const projectRows = Array.from(document.querySelectorAll('[data-project-row]'));
  const sqlPills = Array.from(document.querySelectorAll('[data-sql-tag]'));
  const sqlTagVal = document.getElementById('sql-query-tag');
  const sqlMeta = document.getElementById('sql-meta');

  function filterProjects(tag) {
    if (!projectRows.length) return;
    const t0 = performance.now();
    let count = 0;
    projectRows.forEach(row => {
      const tags = (row.dataset.tags || '').split(/\s+/).filter(Boolean);
      const match = tag === 'all' || tags.includes(tag);
      row.hidden = !match;
      if (match) count += 1;
    });
    const elapsed = Math.max(0.2, performance.now() - t0).toFixed(1);
    if (sqlTagVal) sqlTagVal.textContent = `'${tag}'`;
    if (sqlMeta) sqlMeta.textContent = `${count} ${count === 1 ? 'row' : 'rows'} · ${elapsed}ms`;
    sqlPills.forEach(pill => pill.classList.toggle('is-active', pill.dataset.sqlTag === tag));
  }

  sqlPills.forEach(pill => {
    pill.addEventListener('click', () => filterProjects(pill.dataset.sqlTag));
  });

  // Live Sentiment Micro-Demo
  const demoEl = document.getElementById('sentiment-demo');
  const toggleDemoBtn = document.getElementById('toggle-sentiment-demo');
  const closeDemoBtn = document.getElementById('close-sentiment-demo');
  const reviewInput = document.getElementById('review-input');
  const posWords = ['spotless', 'clean', 'helpful', 'great', 'amazing', 'wonderful', 'wonderfully', 'friendly', 'comfortable', 'loved', 'love', 'excellent', 'best', 'quiet', 'perfect', 'nice', 'good', 'fantastic', 'cozy', 'fast'];
  const negWords = ['slow', 'dirty', 'rude', 'terrible', 'bad', 'worst', 'noisy', 'broken', 'small', 'cold', 'overpriced', 'disappointing', 'awful', 'poor', 'horrible', 'wait', 'delayed', 'unhelpful'];
  const intensifiers = ['very', 'extremely', 'wonderfully', 'incredibly', 'super', 'really', 'absolutely'];

  function analyzeSentiment() {
    if (!reviewInput) return;
    const text = reviewInput.value.toLowerCase();
    const words = text.match(/[a-z']+/g) || [];
    let pos = 0, neg = 0, boost = 0;
    words.forEach((w, i) => {
      const prev = words[i - 1] || '';
      const mult = intensifiers.includes(prev) ? 1.45 : 1;
      if (posWords.includes(w)) { pos += mult; if (mult > 1) boost++; }
      if (negWords.includes(w)) { neg += mult; if (mult > 1) boost++; }
    });
    const total = Math.max(1, pos + neg);
    const vader = Math.max(-1, Math.min(1, ((pos - neg) / (total + 0.6)) + (text.includes('!') ? 0.08 : 0)));
    const blob = Math.max(-1, Math.min(1, (pos - neg) / (total + 1.8)));
    const fmt = v => (v >= 0 ? '+' : '') + v.toFixed(2);
    const pct = v => Math.round(((v + 1) / 2) * 100) + '%';
    const label = v => v > 0.25 ? 'Positive' : v < -0.25 ? 'Negative' : 'Neutral / Mixed';

    const vs = document.getElementById('vader-score');
    const vb = document.getElementById('vader-bar');
    const vl = document.getElementById('vader-label');
    const bs = document.getElementById('blob-score');
    const bb = document.getElementById('blob-bar');
    const bl = document.getElementById('blob-label');
    if (vs) vs.textContent = fmt(vader);
    if (vb) vb.style.width = pct(vader);
    if (vl) vl.textContent = `${label(vader)} · ${boost > 0 ? 'boosted by intensifiers' : 'lexicon compound estimate'}`;
    if (bs) bs.textContent = fmt(blob);
    if (bb) bb.style.width = pct(blob);
    if (bl) bl.textContent = `${label(blob)} · averaged word polarity`;
  }

  if (toggleDemoBtn && demoEl) {
    toggleDemoBtn.addEventListener('click', () => {
      demoEl.hidden = !demoEl.hidden;
      if (!demoEl.hidden) {
        analyzeSentiment();
        reviewInput?.focus();
      }
    });
  }
  if (closeDemoBtn && demoEl) {
    closeDemoBtn.addEventListener('click', () => { demoEl.hidden = true; });
  }
  if (reviewInput) reviewInput.addEventListener('input', analyzeSentiment);

  // Command Palette (Cmd+K / Ctrl+K)
  const cmdModal = document.getElementById('cmd-modal');
  const cmdInput = document.getElementById('cmd-input');
  const cmdList = document.getElementById('cmd-list');
  const commands = [
    { label: 'Go to Index (Home)', hint: 'Page', run: () => { window.location.href = `${baseurl}/`; } },
    { label: 'Go to Writing (Blog)', hint: 'Page', run: () => { window.location.href = `${baseurl}/blog/`; } },
    { label: 'Go to Bookshelf', hint: 'Page', run: () => { window.location.href = `${baseurl}/books/`; } },
    { label: 'Download Résumé (PDF)', hint: 'PDF', run: () => { window.open(`${baseurl}/assets/files/Rohit-Karmudi-Resume.pdf`, '_blank', 'noopener'); } },
    { label: 'View /llms.txt', hint: 'AI', run: () => { window.location.href = `${baseurl}/llms.txt`; } },
    { label: 'Toggle light / dark mode', hint: 'Theme', run: () => window.__togglePortfolioTheme?.() },
    { label: 'Copy email address', hint: 'Action', run: () => copyEmail() },
    { label: 'Open GitHub (@rohit196)', hint: 'Link', run: () => window.open('https://github.com/rohit196', '_blank', 'noopener') },
    { label: 'Open LinkedIn', hint: 'Link', run: () => window.open('https://www.linkedin.com/in/rohit-karmudi/', '_blank', 'noopener') }
  ];

  if (projectRows.length) {
    commands.splice(4, 0,
      { label: 'Filter work: SQL', hint: 'SQL', run: () => { filterProjects('sql'); document.getElementById('selected-projects')?.scrollIntoView({ behavior: 'smooth' }); } },
      { label: 'Filter work: Python', hint: 'SQL', run: () => { filterProjects('python'); document.getElementById('selected-projects')?.scrollIntoView({ behavior: 'smooth' }); } }
    );
  }

  function renderCmdList() {
    if (!cmdList || !cmdInput) return;
    const q = cmdInput.value.toLowerCase().trim();
    const matches = commands.filter(c => c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q));
    cmdList.innerHTML = '';
    if (!matches.length) {
      const p = document.createElement('p');
      p.className = 'cmd-empty';
      p.textContent = 'No matching commands.';
      cmdList.appendChild(p);
      return;
    }
    matches.forEach(cmd => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cmd-item';
      btn.innerHTML = `<span>${cmd.label}</span><span class="cmd-item-hint">${cmd.hint}</span>`;
      btn.addEventListener('click', () => { closeCmd(); cmd.run(); });
      cmdList.appendChild(btn);
    });
  }

  function openCmd() {
    if (!cmdModal || !cmdInput) return;
    closeConnectMenu();
    cmdModal.hidden = false;
    cmdInput.value = '';
    renderCmdList();
    setTimeout(() => cmdInput.focus(), 10);
  }

  function closeCmd() {
    if (cmdModal) cmdModal.hidden = true;
  }

  document.getElementById('cmd-open-btn')?.addEventListener('click', openCmd);
  document.querySelectorAll('[data-open-cmd]').forEach(el => el.addEventListener('click', openCmd));
  document.querySelectorAll('[data-close-cmd]').forEach(el => el.addEventListener('click', closeCmd));
  cmdInput?.addEventListener('input', renderCmdList);
  cmdModal?.addEventListener('click', e => { if (e.target === cmdModal) closeCmd(); });

  window.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openCmd();
    } else if (e.key === 'Escape') {
      closeCmd();
      closeConnectMenu();
    }
  });

  // 3-Lens Spring-Physics Constellation Canvas
  const canvas = document.getElementById('constellation-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    const lensBtns = Array.from(document.querySelectorAll('[data-lens]'));
    const stackEl = document.getElementById('lens-stack');
    const headlineEl = document.getElementById('lens-headline');
    const bioEl = document.getElementById('lens-bio');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const COUNT = 64;
    let currentLens = 'analyst';
    let W = 720, H = 184;
    const mouse = { x: -999, y: -999, active: false };
    let ripples = [];

    const prand = i => {
      const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
      return x - Math.floor(x);
    };

    function getTargets(mode) {
      const pts = [];
      const padX = Math.min(64, W * 0.1);
      const padY = 28;
      const uw = W - padX * 2;
      const uh = H - padY * 2;

      if (mode === 'analyst') {
        for (let i = 0; i < COUNT; i++) {
          const t = i / (COUNT - 1);
          const jitter = (prand(i) - 0.5) * 0.42 + (prand(i + 99) - 0.5) * 0.22;
          const yNorm = Math.max(0.06, Math.min(0.94, 0.85 - t * 0.68 + jitter));
          pts.push({ x: padX + t * uw, y: padY + yNorm * uh, r: i % 7 === 0 ? 3.2 : 2.1, accent: i % 7 === 0 });
        }
      } else if (mode === 'builder') {
        const cols = 16, rows = 4;
        for (let i = 0; i < COUNT; i++) {
          const c = i % cols;
          const r = Math.floor(i / cols);
          const x = padX + (c / (cols - 1)) * uw;
          const y = padY + 6 + (r / (rows - 1)) * (uh - 12);
          const isHub = (c === 2 || c === 7 || c === 13) && (r === 1 || r === 2);
          pts.push({ x, y, r: isHub ? 3.5 : 1.9, accent: isHub });
        }
      } else {
        const cx = W / 2, cy = H / 2 + 2;
        const maxR = Math.min(W * 0.34, H * 0.42);
        const golden = Math.PI * (3 - Math.sqrt(5));
        for (let i = 0; i < COUNT; i++) {
          const rad = Math.sqrt((i + 0.5) / COUNT) * maxR;
          const theta = i * golden;
          pts.push({
            x: cx + Math.cos(theta) * rad * 1.65,
            y: cy + Math.sin(theta) * rad,
            r: i % 8 === 0 ? 3.1 : 2.0,
            accent: i % 8 === 0
          });
        }
      }
      return pts;
    }

    const particles = Array.from({ length: COUNT }, () => ({ x: 360, y: 92, vx: 0, vy: 0, tx: 360, ty: 92, r: 2.2, accent: false }));

    function applyTargets() {
      const targets = getTargets(currentLens);
      particles.forEach((p, i) => {
        p.tx = targets[i].x;
        p.ty = targets[i].y;
        p.r = targets[i].r;
        p.accent = targets[i].accent;
      });
    }

    function getColors() {
      const s = getComputedStyle(document.documentElement);
      return {
        primary: s.getPropertyValue('--blue').trim() || '#1d4ed8',
        border: s.getPropertyValue('--line').trim() || '#e4e4e7',
        fg: s.getPropertyValue('--ink').trim() || '#18181b'
      };
    }
    let colors = getColors();
    window.addEventListener('themechange', () => { colors = getColors(); if (reducedMotion) drawFrame(); });

    function resize() {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      W = Math.max(100, rect.width);
      H = Math.max(100, rect.height);
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      applyTargets();
      if (reducedMotion) {
        particles.forEach(p => { p.x = p.tx; p.y = p.ty; });
        drawFrame();
      }
    }

    function selectLens(btn) {
      currentLens = btn.dataset.lens || 'analyst';
      if (stackEl) stackEl.textContent = btn.dataset.stack || '';
      if (headlineEl) headlineEl.textContent = btn.dataset.headline || '';
      if (bioEl) bioEl.textContent = btn.dataset.bio || '';
      lensBtns.forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      applyTargets();
      if (reducedMotion) {
        particles.forEach(p => { p.x = p.tx; p.y = p.ty; });
        drawFrame();
      }
    }

    lensBtns.forEach(btn => btn.addEventListener('click', () => selectLens(btn)));

    resize();
    particles.forEach(p => { p.x = p.tx; p.y = p.ty; });
    window.addEventListener('resize', resize);

    function triggerRipple(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const cx = clientX - rect.left;
      const cy = clientY - rect.top;
      ripples.push({ x: cx, y: cy, r: 4, alpha: 0.45 });
      particles.forEach(p => {
        const dx = p.x - cx, dy = p.y - cy;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < 140) {
          const push = (1 - dist / 140) * 6.5;
          p.vx += (dx / dist) * push;
          p.vy += (dy / dist) * push;
        }
      });
    }

    canvas.addEventListener('mousemove', e => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active = true;
    });
    canvas.addEventListener('mouseleave', () => { mouse.active = false; });
    canvas.addEventListener('click', e => triggerRipple(e.clientX, e.clientY));

    canvas.addEventListener('touchstart', e => {
      const t = e.touches[0];
      if (!t) return;
      const rect = canvas.getBoundingClientRect();
      mouse.x = t.clientX - rect.left;
      mouse.y = t.clientY - rect.top;
      mouse.active = true;
      triggerRipple(t.clientX, t.clientY);
    }, { passive: true });
    canvas.addEventListener('touchmove', e => {
      const t = e.touches[0];
      if (!t) return;
      const rect = canvas.getBoundingClientRect();
      mouse.x = t.clientX - rect.left;
      mouse.y = t.clientY - rect.top;
      mouse.active = true;
    }, { passive: true });
    canvas.addEventListener('touchend', () => { mouse.active = false; });

    function drawFrame() {
      ctx.clearRect(0, 0, W, H);
      ctx.save();
      ctx.strokeStyle = colors.border;
      ctx.lineWidth = 1;
      if (currentLens === 'analyst') {
        const padX = Math.min(64, W * 0.1), padY = 28;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(padX, H - padY - 12);
        ctx.lineTo(W - padX, padY + 12);
        ctx.stroke();
      } else if (currentLens === 'builder') {
        ctx.globalAlpha = 0.6;
        for (let r = 0; r < 4; r++) {
          const y = 34 + (r / 3) * (H - 68);
          ctx.beginPath();
          ctx.moveTo(Math.min(64, W * 0.1), y);
          ctx.lineTo(W - Math.min(64, W * 0.1), y);
          ctx.stroke();
        }
      }
      ctx.restore();

      ripples = ripples.filter(rp => rp.alpha > 0.01);
      ripples.forEach(rp => {
        rp.r += 3.2;
        rp.alpha *= 0.92;
        ctx.save();
        ctx.strokeStyle = colors.primary;
        ctx.globalAlpha = rp.alpha;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      });

      particles.forEach(p => {
        if (!reducedMotion) {
          p.vx += (p.tx - p.x) * 0.085;
          p.vy += (p.ty - p.y) * 0.085;
          if (mouse.active) {
            const dx = p.x - mouse.x, dy = p.y - mouse.y;
            const d = Math.hypot(dx, dy) || 1;
            if (d < 72) {
              const f = (1 - d / 72) * 2.2;
              p.vx += (dx / d) * f;
              p.vy += (dy / d) * f;
            }
          }
          p.vx *= 0.78;
          p.vy *= 0.78;
          p.x += p.vx;
          p.y += p.vy;
        }

        ctx.beginPath();
        ctx.fillStyle = p.accent ? colors.primary : colors.fg;
        ctx.globalAlpha = p.accent ? 0.95 : 0.36;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;
    }

    if (reducedMotion) {
      drawFrame();
    } else {
      const loop = () => { drawFrame(); requestAnimationFrame(loop); };
      requestAnimationFrame(loop);
    }
  }
})();
