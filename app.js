(() => {
  'use strict';

  /* =====================================================================
     Exact measured D1 dataset from PFC_LLC_毕设实验记录表(1).xlsx
     ===================================================================== */
  const D1_DATA = [
    { load: 0,   uac: 219.35, iac: 0.006, pin: 0.58,   pf: 0.5680, thdi: 6.20,  ubus: 393.70, pbus: 0.16,   uo: 24.140, io: 0.000,  po: 0.00,   fsw: 218.00, etaPfc: 27.38, etaLlc: 0.00,  etaSys: 0.00,  loss: 0.58,  note: '空载 Burst' },
    { load: 10,  uac: 220.23, iac: 0.173, pin: 34.73,  pf: 0.9069, thdi: 14.87, ubus: 387.70, pbus: 32.87,  uo: 24.140, io: 1.247,  po: 30.10,  fsw: 131.80, etaPfc: 94.64, etaLlc: 91.58, etaSys: 86.68, loss: 4.63 },
    { load: 20,  uac: 220.62, iac: 0.311, pin: 66.32,  pf: 0.9887, thdi: 10.41, ubus: 387.20, pbus: 63.15,  uo: 24.130, io: 2.497,  po: 60.25,  fsw: 131.80, etaPfc: 95.22, etaLlc: 95.41, etaSys: 90.85, loss: 6.07 },
    { load: 30,  uac: 220.93, iac: 0.449, pin: 97.63,  pf: 0.9835, thdi: 6.69,  ubus: 386.90, pbus: 93.55,  uo: 24.120, io: 3.747,  po: 90.38,  fsw: 131.20, etaPfc: 95.82, etaLlc: 96.61, etaSys: 92.57, loss: 7.25 },
    { load: 40,  uac: 220.81, iac: 0.588, pin: 128.73, pf: 0.9919, thdi: 4.48,  ubus: 386.70, pbus: 124.13, uo: 24.120, io: 4.997,  po: 120.53, fsw: 130.40, etaPfc: 96.43, etaLlc: 97.10, etaSys: 93.63, loss: 8.20 },
    { load: 50,  uac: 220.67, iac: 0.730, pin: 160.25, pf: 0.9939, thdi: 6.27,  ubus: 386.60, pbus: 154.40, uo: 24.120, io: 6.247,  po: 150.68, fsw: 129.80, etaPfc: 96.35, etaLlc: 97.59, etaSys: 94.03, loss: 9.57 },
    { load: 60,  uac: 220.86, iac: 0.872, pin: 191.48, pf: 0.9951, thdi: 7.20,  ubus: 386.40, pbus: 184.69, uo: 24.100, io: 7.497,  po: 180.68, fsw: 129.80, etaPfc: 96.45, etaLlc: 97.83, etaSys: 94.36, loss: 10.80 },
    { load: 75,  uac: 220.52, iac: 1.086, pin: 238.70, pf: 0.9963, thdi: 6.68,  ubus: 386.20, pbus: 230.56, uo: 24.110, io: 9.378,  po: 226.10, fsw: 129.20, etaPfc: 96.59, etaLlc: 98.07, etaSys: 94.72, loss: 12.60 },
    { load: 90,  uac: 220.54, iac: 1.299, pin: 286.06, pf: 0.9970, thdi: 7.00,  ubus: 386.00, pbus: 276.76, uo: 24.100, io: 11.248, po: 271.08, fsw: 128.80, etaPfc: 96.75, etaLlc: 97.95, etaSys: 94.76, loss: 14.98, peak: true },
    { load: 100, uac: 220.17, iac: 1.424, pin: 313.60, pf: 0.9973, thdi: 6.56,  ubus: 385.90, pbus: 302.93, uo: 24.100, io: 12.297, po: 296.36, fsw: 127.90, etaPfc: 96.60, etaLlc: 97.83, etaSys: 94.50, loss: 17.24 }
  ];

  const D1_PLOT = D1_DATA.slice(1); // 10% to 100%

  /* =====================================================================
     Theme Toggle (persisted)
     ===================================================================== */
  const root = document.documentElement;
  const themeBtn = document.getElementById('theme-toggle');
  const themeLabel = document.getElementById('theme-label');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeLabel) themeLabel.textContent = theme === 'dark' ? '浅色' : '暗色';
    try { localStorage.setItem('spc-green-theme', theme); } catch (_) {}
    renderPfcLlcChart(currentChartMode);
  }

  let savedTheme = 'light';
  try {
    const stored = localStorage.getItem('spc-green-theme');
    if (stored === 'light' || stored === 'dark') savedTheme = stored;
  } catch (_) {}

  /* =====================================================================
     Mobile Menu
     ===================================================================== */
  const menuBtn = document.getElementById('menu-toggle');
  const siteNav = document.getElementById('site-nav');

  if (menuBtn && siteNav) {
    menuBtn.addEventListener('click', () => {
      const open = siteNav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    siteNav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        siteNav.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* =====================================================================
     Toast & Copy Buttons
     ===================================================================== */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2200);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text)
        .then(() => showToast(`已复制：${text}`))
        .catch(() => fallbackCopy(text));
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(`已复制：${text}`);
    } catch (_) {
      showToast(`请手动复制：${text}`);
    }
    document.body.removeChild(ta);
  }

  document.querySelectorAll('[data-copy]').forEach(btn => {
    btn.addEventListener('click', () => copyText(btn.getAttribute('data-copy')));
  });

  /* =====================================================================
     Interactive Lab Oscilloscope Canvas
     ===================================================================== */
  const scopeCanvas = document.getElementById('scope-canvas');
  const scopeCtx = scopeCanvas ? scopeCanvas.getContext('2d') : null;
  const scopeTrig = document.getElementById('scope-trig');
  const scopeCaption = document.getElementById('scope-caption');
  const r1Label = document.getElementById('r1-label');
  const r1Val = document.getElementById('r1-val');
  const r2Label = document.getElementById('r2-label');
  const r2Val = document.getElementById('r2-val');
  const r3Label = document.getElementById('r3-label');
  const r3Val = document.getElementById('r3-val');

  const SCOPE_MODES = {
    pfc: {
      trig: "TRIG'D · AUTO · 50Hz",
      caption: '输入电压与电流同相正弦波形示意（对应青智功率分析仪实测）',
      r1: ['Uac RMS', '220.2 V'],
      r2: ['Iac RMS', '1.424 A'],
      r3: ['PF / η_PFC', '0.9973 / 96.60%']
    },
    llc: {
      trig: "TRIG'D · HRTIM · 127.9kHz",
      caption: '半桥开关节点 Vsw（250ns 死区）与谐振腔正弦电流 Ir（ZVS 软开关）',
      r1: ['fsw / fr', '127.9 / 127.8 kHz'],
      r2: ['Ubus / Uo', '385.9 V / 24.10 V'],
      r3: ['η_LLC 峰值', '98.07% @ 75% Load']
    },
    buck: {
      trig: "TRIG'D · DFT · 33.8kHz",
      caption: 'Type-II 补偿前后阶跃响应对比：欠阻尼振铃（黄）vs 稳定收敛（青）',
      r1: ['补偿前 PM', '35.0° (欠阻尼)'],
      r2: ['补偿后 PM', '54.3° (稳定区)'],
      r3: ['增益裕度 GM', '7.9 → 17.3 dB']
    }
  };

  let scopeMode = 'pfc';
  let scopePhase = 0;

  function drawScopeFrame() {
    if (!scopeCtx || !scopeCanvas) return;
    const W = scopeCanvas.width;
    const H = scopeCanvas.height;
    const midY = H * 0.48;

    // Background
    scopeCtx.fillStyle = '#071014';
    scopeCtx.fillRect(0, 0, W, H);

    // Subtle phosphor vignette
    const grad = scopeCtx.createRadialGradient(W / 2, midY, 30, W / 2, midY, W * 0.65);
    grad.addColorStop(0, 'rgba(34, 211, 238, 0.06)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0.25)');
    scopeCtx.fillStyle = grad;
    scopeCtx.fillRect(0, 0, W, H);

    // Graticule grid (10 x 6)
    const cols = 10;
    const rows = 6;
    scopeCtx.lineWidth = 1;
    for (let i = 1; i < cols; i++) {
      const x = (W / cols) * i;
      scopeCtx.strokeStyle = i === cols / 2 ? 'rgba(34, 211, 238, 0.28)' : 'rgba(34, 211, 238, 0.1)';
      scopeCtx.beginPath();
      scopeCtx.moveTo(x, 0);
      scopeCtx.lineTo(x, H);
      scopeCtx.stroke();
    }
    for (let j = 1; j < rows; j++) {
      const y = (H / rows) * j;
      scopeCtx.strokeStyle = j === rows / 2 ? 'rgba(34, 211, 238, 0.28)' : 'rgba(34, 211, 238, 0.1)';
      scopeCtx.beginPath();
      scopeCtx.moveTo(0, y);
      scopeCtx.lineTo(W, y);
      scopeCtx.stroke();
    }

    // Center tick marks
    scopeCtx.strokeStyle = 'rgba(34, 211, 238, 0.34)';
    for (let x = 0; x <= W; x += W / 50) {
      scopeCtx.beginPath();
      scopeCtx.moveTo(x, H / 2 - 3);
      scopeCtx.lineTo(x, H / 2 + 3);
      scopeCtx.stroke();
    }

    if (scopeMode === 'pfc') {
      // CH1: 220VAC Voltage sine (amber)
      scopeCtx.save();
      scopeCtx.strokeStyle = '#f59e0b';
      scopeCtx.shadowColor = 'rgba(245, 158, 11, 0.7)';
      scopeCtx.shadowBlur = 7;
      scopeCtx.lineWidth = 2.4;
      scopeCtx.beginPath();
      for (let x = 0; x <= W; x += 2) {
        const t = (x / W) * Math.PI * 4 + scopePhase;
        const y = midY - Math.sin(t) * (H * 0.31);
        if (x === 0) scopeCtx.moveTo(x, y);
        else scopeCtx.lineTo(x, y);
      }
      scopeCtx.stroke();
      scopeCtx.restore();

      // CH2: In-phase current with tiny harmonic ripple (cyan)
      scopeCtx.save();
      scopeCtx.strokeStyle = '#22d3ee';
      scopeCtx.shadowColor = 'rgba(34, 211, 238, 0.75)';
      scopeCtx.shadowBlur = 7;
      scopeCtx.lineWidth = 2.2;
      scopeCtx.beginPath();
      for (let x = 0; x <= W; x += 2) {
        const t = (x / W) * Math.PI * 4 + scopePhase;
        const ripple = 0.045 * Math.sin(3 * t) + 0.018 * Math.sin(5 * t);
        const y = midY - (Math.sin(t) + ripple) * (H * 0.23);
        if (x === 0) scopeCtx.moveTo(x, y);
        else scopeCtx.lineTo(x, y);
      }
      scopeCtx.stroke();
      scopeCtx.restore();
    } else if (scopeMode === 'llc') {
      // CH1: Half-bridge SW square wave with gentle slew (amber)
      scopeCtx.save();
      scopeCtx.strokeStyle = '#f59e0b';
      scopeCtx.shadowColor = 'rgba(245, 158, 11, 0.65)';
      scopeCtx.shadowBlur = 6;
      scopeCtx.lineWidth = 2.1;
      scopeCtx.beginPath();
      for (let x = 0; x <= W; x += 2) {
        const t = (x / W) * Math.PI * 6 + scopePhase * 1.4;
        const sq = Math.tanh(Math.sin(t) * 14);
        const y = midY - sq * (H * 0.29);
        if (x === 0) scopeCtx.moveTo(x, y);
        else scopeCtx.lineTo(x, y);
      }
      scopeCtx.stroke();
      scopeCtx.restore();

      // CH2: Lagging sinusoidal resonant current Ir (cyan)
      scopeCtx.save();
      scopeCtx.strokeStyle = '#22d3ee';
      scopeCtx.shadowColor = 'rgba(34, 211, 238, 0.75)';
      scopeCtx.shadowBlur = 8;
      scopeCtx.lineWidth = 2.5;
      scopeCtx.beginPath();
      for (let x = 0; x <= W; x += 2) {
        const t = (x / W) * Math.PI * 6 + scopePhase * 1.4 - 0.38;
        const y = midY - Math.sin(t) * (H * 0.26);
        if (x === 0) scopeCtx.moveTo(x, y);
        else scopeCtx.lineTo(x, y);
      }
      scopeCtx.stroke();
      scopeCtx.restore();
    } else if (scopeMode === 'buck') {
      // Step baseline reference
      const baseLow = H * 0.68;
      const baseHigh = H * 0.30;
      const stepX = W * 0.16;
      const amp = baseLow - baseHigh;

      scopeCtx.save();
      scopeCtx.setLineDash([4, 4]);
      scopeCtx.strokeStyle = 'rgba(148, 163, 184, 0.38)';
      scopeCtx.beginPath();
      scopeCtx.moveTo(0, baseHigh);
      scopeCtx.lineTo(W, baseHigh);
      scopeCtx.stroke();
      scopeCtx.restore();

      // Before compensation: underdamped ringing (amber)
      scopeCtx.save();
      scopeCtx.strokeStyle = '#f59e0b';
      scopeCtx.shadowColor = 'rgba(245, 158, 11, 0.65)';
      scopeCtx.shadowBlur = 6;
      scopeCtx.lineWidth = 2.1;
      scopeCtx.beginPath();
      for (let x = 0; x <= W; x += 2) {
        let y = baseLow;
        if (x >= stepX) {
          const tau = (x - stepX) / (W * 0.12);
          const resp = 1 - Math.exp(-0.55 * tau) * (Math.cos(4.2 * tau) + 0.13 * Math.sin(4.2 * tau));
          y = baseLow - resp * amp;
        }
        if (x === 0) scopeCtx.moveTo(x, y);
        else scopeCtx.lineTo(x, y);
      }
      scopeCtx.stroke();
      scopeCtx.restore();

      // After compensation: smooth critically damped (cyan)
      scopeCtx.save();
      scopeCtx.strokeStyle = '#22d3ee';
      scopeCtx.shadowColor = 'rgba(34, 211, 238, 0.78)';
      scopeCtx.shadowBlur = 8;
      scopeCtx.lineWidth = 2.5;
      scopeCtx.beginPath();
      for (let x = 0; x <= W; x += 2) {
        let y = baseLow;
        if (x >= stepX) {
          const tau = (x - stepX) / (W * 0.105);
          const resp = 1 - Math.exp(-1.55 * tau) * (Math.cos(1.35 * tau) + 0.52 * Math.sin(1.35 * tau));
          y = baseLow - resp * amp;
        }
        if (x === 0) scopeCtx.moveTo(x, y);
        else scopeCtx.lineTo(x, y);
      }
      scopeCtx.stroke();
      scopeCtx.restore();

      // Moving sweep cursor
      const cursorX = ((scopePhase * 55) % W + W) % W;
      scopeCtx.strokeStyle = 'rgba(16, 185, 129, 0.35)';
      scopeCtx.lineWidth = 1;
      scopeCtx.beginPath();
      scopeCtx.moveTo(cursorX, 0);
      scopeCtx.lineTo(cursorX, H);
      scopeCtx.stroke();
    }

    // Channel tags inside screen
    scopeCtx.font = 'bold 11px monospace';
    scopeCtx.fillStyle = '#f59e0b';
    scopeCtx.fillText(scopeMode === 'buck' ? 'BEFORE: PM 35.0°' : scopeMode === 'llc' ? 'CH1: Vsw (half-bridge)' : 'CH1: Uac (220Vrms)', 12, 18);
    scopeCtx.fillStyle = '#22d3ee';
    scopeCtx.fillText(scopeMode === 'buck' ? 'AFTER: PM 54.3°' : scopeMode === 'llc' ? 'CH2: Ir (resonant)' : 'CH2: Iac (in-phase)', 12, 34);
  }

  function setScopeMode(mode) {
    if (!SCOPE_MODES[mode]) return;
    scopeMode = mode;
    const cfg = SCOPE_MODES[mode];
    if (scopeTrig) scopeTrig.textContent = cfg.trig;
    if (scopeCaption) scopeCaption.textContent = cfg.caption;
    if (r1Label) r1Label.textContent = cfg.r1[0];
    if (r1Val) r1Val.textContent = cfg.r1[1];
    if (r2Label) r2Label.textContent = cfg.r2[0];
    if (r2Val) r2Val.textContent = cfg.r2[1];
    if (r3Label) r3Label.textContent = cfg.r3[0];
    if (r3Val) r3Val.textContent = cfg.r3[1];
    document.querySelectorAll('.scope-mode-btn').forEach(btn => {
      const active = btn.getAttribute('data-mode') === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    drawScopeFrame();
  }

  document.querySelectorAll('.scope-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => setScopeMode(btn.getAttribute('data-mode')));
  });

  let scopeRaf = null;
  function animateScope() {
    scopePhase += 0.024;
    drawScopeFrame();
    scopeRaf = requestAnimationFrame(animateScope);
  }

  if (scopeCanvas && scopeCtx) {
    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    drawScopeFrame();
    if (!prefersReduced) {
      animateScope();
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          cancelAnimationFrame(scopeRaf);
          scopeRaf = null;
        } else if (!scopeRaf) {
          animateScope();
        }
      });
    }
  }

  /* =====================================================================
     Project Evidence Tabs (PFC+LLC)
     ===================================================================== */
  function activateEvidenceTab(container, tabName) {
    if (!container) return;
    container.querySelectorAll('.tab-btn').forEach(btn => {
      const active = btn.getAttribute('data-tab') === tabName;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    container.querySelectorAll('.tab-pane').forEach(pane => {
      pane.classList.toggle('is-active', pane.getAttribute('data-pane') === tabName);
    });
    if (tabName === 'telemetry') {
      renderPfcLlcChart(currentChartMode);
    }
  }

  document.querySelectorAll('[data-tabs]').forEach(container => {
    container.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => activateEvidenceTab(container, btn.getAttribute('data-tab')));
    });
  });

  // Nav link "#telemetry" switches directly to telemetry tab and scrolls
  document.querySelectorAll('a[href="#telemetry"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const evidence = document.querySelector('[data-tabs="pfc-llc"]');
      if (evidence) {
        e.preventDefault();
        activateEvidenceTab(evidence, 'telemetry');
        const target = document.getElementById('telemetry');
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  });

  /* =====================================================================
     Interactive SVG Chart (PFC+LLC Full-Load Measured Telemetry)
     ===================================================================== */
  const chartBox = document.getElementById('pfc-llc-chart');
  const chartReadout = document.getElementById('chart-readout');
  let currentChartMode = 'eff';

  function getCssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  }

  function formatReadout(pt) {
    return `<strong>负载 ${pt.load}%</strong> ｜ Pin <strong>${pt.pin.toFixed(2)}W</strong> → Pbus <strong>${pt.pbus.toFixed(2)}W</strong> → Po <strong>${pt.po.toFixed(2)}W</strong> ｜ Uo <strong>${pt.uo.toFixed(2)}V</strong> / Io <strong>${pt.io.toFixed(3)}A</strong> ｜ η_PFC <strong>${pt.etaPfc.toFixed(2)}%</strong> · η_LLC <strong>${pt.etaLlc.toFixed(2)}%</strong> · η_sys <strong>${pt.etaSys.toFixed(2)}%</strong> ｜ PF <strong>${pt.pf.toFixed(4)}</strong> · THDi <strong>${pt.thdi.toFixed(2)}%</strong> · fsw <strong>${pt.fsw.toFixed(1)}kHz</strong> · 总损 <strong>${pt.loss.toFixed(2)}W</strong>`;
  }

  function renderPfcLlcChart(mode) {
    if (!chartBox) return;
    currentChartMode = mode;

    const W = 820;
    const H = 310;
    const padL = 56;
    const padR = mode === 'pf-fsw' ? 64 : 28;
    const padT = 34;
    const padB = 46;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;

    const xOf = (load) => padL + ((load - 10) / 90) * innerW;

    const textCol = getCssVar('--text-muted') || '#98a8bc';
    const textMain = getCssVar('--text') || '#e6edf5';
    const gridCol = getCssVar('--border') || 'rgba(148,163,184,0.18)';
    const emerald = getCssVar('--emerald') || '#10b981';
    const cyan = getCssVar('--chart-blue') || '#22d3ee';
    const amber = getCssVar('--chart-amber') || '#f59e0b';
    const surfaceBg = getCssVar('--surface') || '#121923';

    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', mode === 'eff' ? '300W PFC+LLC 效率曲线' : '300W PFC+LLC 功率因数与开关频率曲线');

    const el = (tag, attrs = {}, parent = svg) => {
      const node = document.createElementNS(ns, tag);
      Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
      parent.appendChild(node);
      return node;
    };

    // Grid & Y axes
    if (mode === 'eff') {
      const yMin = 85;
      const yMax = 100;
      const yOf = (val) => padT + ((yMax - val) / (yMax - yMin)) * innerH;

      [85, 88, 91, 94, 97, 100].forEach(v => {
        const y = yOf(v);
        el('line', { x1: padL, y1: y, x2: W - padR, y2: y, stroke: gridCol, 'stroke-dasharray': v === 94 || v === 97 ? '3 3' : '' });
        const t = el('text', { x: padL - 9, y: y + 4, fill: textCol, 'font-size': 11, 'text-anchor': 'end', 'font-family': 'monospace' });
        t.textContent = `${v}%`;
      });

      const series = [
        { key: 'etaLlc', label: 'η_LLC (最高 98.07%)', color: cyan },
        { key: 'etaPfc', label: 'η_PFC (最高 96.75%)', color: amber },
        { key: 'etaSys', label: 'η_sys 整机 (峰值 94.76%)', color: emerald }
      ];

      // X ticks
      D1_PLOT.forEach(pt => {
        const x = xOf(pt.load);
        el('line', { x1: x, y1: padT, x2: x, y2: padT + innerH, stroke: gridCol, 'stroke-opacity': '0.45' });
        const t = el('text', { x, y: padT + innerH + 20, fill: textCol, 'font-size': 11, 'text-anchor': 'middle', 'font-family': 'monospace' });
        t.textContent = `${pt.load}%`;
      });

      // Legend
      series.forEach((s, idx) => {
        const lx = padL + idx * 212;
        el('line', { x1: lx, y1: 15, x2: lx + 20, y2: 15, stroke: s.color, 'stroke-width': 2.8, 'stroke-linecap': 'round' });
        el('circle', { cx: lx + 10, cy: 15, r: 3.5, fill: s.color });
        const t = el('text', { x: lx + 26, y: 19, fill: textMain, 'font-size': 11.5, 'font-family': 'sans-serif', 'font-weight': 600 });
        t.textContent = s.label;
      });

      // Lines
      series.forEach(s => {
        const d = D1_PLOT.map((pt, i) => `${i === 0 ? 'M' : 'L'}${xOf(pt.load).toFixed(1)},${yOf(pt[s.key]).toFixed(1)}`).join(' ');
        el('path', { d, fill: 'none', stroke: s.color, 'stroke-width': 2.6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
      });

      // Peak marker label
      const peakPt = D1_PLOT.find(p => p.peak);
      if (peakPt) {
        const px = xOf(peakPt.load);
        const py = yOf(peakPt.etaSys);
        el('text', { x: px - 6, y: py + 18, fill: emerald, 'font-size': 10.5, 'font-weight': 700, 'text-anchor': 'end', 'font-family': 'monospace' }).textContent = '峰值 94.76%';
      }

      // Hover crosshair
      const crosshair = el('line', { x1: 0, y1: padT, x2: 0, y2: padT + innerH, stroke: textMain, 'stroke-width': 1, 'stroke-dasharray': '4 3', opacity: 0 });

      // Points & invisible hover bands
      D1_PLOT.forEach(pt => {
        const x = xOf(pt.load);
        series.forEach(s => {
          el('circle', { cx: x, cy: yOf(pt[s.key]), r: 4, fill: surfaceBg, stroke: s.color, 'stroke-width': 2.2 });
        });
        const hit = el('rect', { x: x - 26, y: padT, width: 52, height: innerH, fill: 'transparent', style: 'cursor:crosshair' });
        hit.addEventListener('mouseenter', () => {
          crosshair.setAttribute('x1', x);
          crosshair.setAttribute('x2', x);
          crosshair.setAttribute('opacity', '0.55');
          if (chartReadout) chartReadout.innerHTML = formatReadout(pt);
        });
        hit.addEventListener('click', () => {
          if (chartReadout) chartReadout.innerHTML = formatReadout(pt);
        });
      });

      svg.addEventListener('mouseleave', () => crosshair.setAttribute('opacity', '0'));
    } else {
      // PF (left axis 0.88–1.01) & fsw (right axis 126–134 kHz)
      const pfMin = 0.88, pfMax = 1.01;
      const fMin = 126, fMax = 134;
      const yPf = (v) => padT + ((pfMax - v) / (pfMax - pfMin)) * innerH;
      const yF = (v) => padT + ((fMax - v) / (fMax - fMin)) * innerH;

      [0.88, 0.91, 0.94, 0.97, 1.00].forEach(v => {
        const y = yPf(v);
        el('line', { x1: padL, y1: y, x2: W - padR, y2: y, stroke: gridCol });
        el('text', { x: padL - 9, y: y + 4, fill: amber, 'font-size': 11, 'text-anchor': 'end', 'font-family': 'monospace' }).textContent = v.toFixed(2);
      });

      [126, 128, 130, 132, 134].forEach(v => {
        const y = yF(v);
        el('text', { x: W - padR + 9, y: y + 4, fill: cyan, 'font-size': 11, 'text-anchor': 'start', 'font-family': 'monospace' }).textContent = `${v}k`;
      });

      D1_PLOT.forEach(pt => {
        const x = xOf(pt.load);
        el('line', { x1: x, y1: padT, x2: x, y2: padT + innerH, stroke: gridCol, 'stroke-opacity': '0.45' });
        el('text', { x, y: padT + innerH + 20, fill: textCol, 'font-size': 11, 'text-anchor': 'middle', 'font-family': 'monospace' }).textContent = `${pt.load}%`;
      });

      // Legend
      [
        { label: '功率因数 PF（左轴，满载 0.9973）', color: amber, x: padL },
        { label: 'LLC 开关频率 fsw kHz（右轴，满载 127.9 kHz）', color: cyan, x: padL + 270 }
      ].forEach(s => {
        el('line', { x1: s.x, y1: 15, x2: s.x + 20, y2: 15, stroke: s.color, 'stroke-width': 2.8, 'stroke-linecap': 'round' });
        el('circle', { cx: s.x + 10, cy: 15, r: 3.5, fill: s.color });
        el('text', { x: s.x + 26, y: 19, fill: textMain, 'font-size': 11.5, 'font-weight': 600, 'font-family': 'sans-serif' }).textContent = s.label;
      });

      const dPf = D1_PLOT.map((pt, i) => `${i === 0 ? 'M' : 'L'}${xOf(pt.load).toFixed(1)},${yPf(pt.pf).toFixed(1)}`).join(' ');
      const dF = D1_PLOT.map((pt, i) => `${i === 0 ? 'M' : 'L'}${xOf(pt.load).toFixed(1)},${yF(pt.fsw).toFixed(1)}`).join(' ');
      el('path', { d: dPf, fill: 'none', stroke: amber, 'stroke-width': 2.6, 'stroke-linejoin': 'round' });
      el('path', { d: dF, fill: 'none', stroke: cyan, 'stroke-width': 2.6, 'stroke-linejoin': 'round', 'stroke-dasharray': '6 3' });

      const crosshair = el('line', { x1: 0, y1: padT, x2: 0, y2: padT + innerH, stroke: textMain, 'stroke-width': 1, 'stroke-dasharray': '4 3', opacity: 0 });

      D1_PLOT.forEach(pt => {
        const x = xOf(pt.load);
        el('circle', { cx: x, cy: yPf(pt.pf), r: 4, fill: surfaceBg, stroke: amber, 'stroke-width': 2.2 });
        el('circle', { cx: x, cy: yF(pt.fsw), r: 4, fill: surfaceBg, stroke: cyan, 'stroke-width': 2.2 });
        const hit = el('rect', { x: x - 26, y: padT, width: 52, height: innerH, fill: 'transparent', style: 'cursor:crosshair' });
        hit.addEventListener('mouseenter', () => {
          crosshair.setAttribute('x1', x);
          crosshair.setAttribute('x2', x);
          crosshair.setAttribute('opacity', '0.55');
          if (chartReadout) chartReadout.innerHTML = formatReadout(pt);
        });
        hit.addEventListener('click', () => {
          if (chartReadout) chartReadout.innerHTML = formatReadout(pt);
        });
      });

      svg.addEventListener('mouseleave', () => crosshair.setAttribute('opacity', '0'));
    }

    // X axis title
    el('text', { x: padL + innerW / 2, y: H - 6, fill: textCol, 'font-size': 11, 'text-anchor': 'middle', 'font-family': 'sans-serif' }).textContent = '负载率 Load (%) · 220 VAC / 50 Hz 输入';

    chartBox.innerHTML = '';
    chartBox.appendChild(svg);
  }

  document.querySelectorAll('[data-chart]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('[data-chart]').forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      renderPfcLlcChart(btn.getAttribute('data-chart'));
    });
  });

  // Populate 10-row D1 data table
  const d1Tbody = document.querySelector('#d1-data-table tbody');
  if (d1Tbody) {
    D1_DATA.forEach(pt => {
      const tr = document.createElement('tr');
      if (pt.peak) tr.className = 'row-peak';
      tr.innerHTML = `
        <td>${pt.load}%${pt.peak ? ' ★' : pt.note ? ' (空载)' : ''}</td>
        <td>${pt.uac.toFixed(2)}</td>
        <td>${pt.iac.toFixed(3)}</td>
        <td>${pt.pin.toFixed(2)}</td>
        <td>${pt.pf.toFixed(4)}</td>
        <td>${pt.thdi.toFixed(2)}</td>
        <td>${pt.ubus.toFixed(2)}</td>
        <td>${pt.pbus.toFixed(2)}</td>
        <td>${pt.uo.toFixed(3)}</td>
        <td>${pt.io.toFixed(3)}</td>
        <td>${pt.po.toFixed(2)}</td>
        <td>${pt.fsw.toFixed(2)}</td>
        <td>${pt.etaPfc.toFixed(2)}%</td>
        <td>${pt.etaLlc.toFixed(2)}%</td>
        <td>${pt.etaSys.toFixed(2)}%</td>
        <td>${pt.loss.toFixed(2)}</td>
      `;
      d1Tbody.appendChild(tr);
    });
  }

  // Collapsible table toggle
  const toggleD1Btn = document.getElementById('toggle-d1-table');
  const d1Panel = document.getElementById('d1-table-panel');
  const toggleD1Text = document.getElementById('toggle-d1-text');
  if (toggleD1Btn && d1Panel && toggleD1Text) {
    toggleD1Btn.addEventListener('click', () => {
      const isHidden = d1Panel.hidden;
      d1Panel.hidden = !isHidden;
      toggleD1Btn.setAttribute('aria-expanded', String(isHidden));
      toggleD1Text.textContent = isHidden
        ? '收起 10 组全负载原始实测数据表'
        : '展开 10 组全负载原始实测数据表 (0% – 100%)';
    });
  }

  /* =====================================================================
     Bode Before / After / Side-by-Side Switcher
     ===================================================================== */
  const bodeStage = document.getElementById('bode-stage');
  document.querySelectorAll('[data-bode]').forEach(btn => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-bode');
      if (bodeStage) {
        bodeStage.classList.remove('mode-after', 'mode-before', 'mode-side');
        bodeStage.classList.add(`mode-${mode}`);
      }
      document.querySelectorAll('[data-bode]').forEach(b => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
    });
  });

  /* =====================================================================
     Global Lightbox Modal
     ===================================================================== */
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbCaption = document.getElementById('lightbox-caption');
  const lbCounter = document.getElementById('lightbox-counter');
  const lbPrev = document.getElementById('lightbox-prev');
  const lbNext = document.getElementById('lightbox-next');
  const lbClose = document.getElementById('lightbox-close');

  let lbItems = [];
  let lbIndex = 0;

  function renderLightbox() {
    if (!lbItems.length || !lbImg) return;
    const item = lbItems[lbIndex];
    lbImg.src = item.src;
    lbImg.alt = item.caption || '';
    if (lbCaption) lbCaption.textContent = item.caption || '';
    if (lbCounter) lbCounter.textContent = `${lbIndex + 1} / ${lbItems.length}`;
    if (lbPrev) lbPrev.style.display = lbItems.length > 1 ? 'grid' : 'none';
    if (lbNext) lbNext.style.display = lbItems.length > 1 ? 'grid' : 'none';
  }

  function openLightbox(src, group, caption) {
    const cards = Array.from(document.querySelectorAll(`[data-lightbox-group="${group}"]`));
    lbItems = cards.map(c => ({
      src: c.getAttribute('data-lightbox-src'),
      caption: c.getAttribute('data-lightbox-caption') || ''
    }));
    const idx = lbItems.findIndex(item => item.src === src);
    lbIndex = idx >= 0 ? idx : 0;
    if (!lbItems.length) {
      lbItems = [{ src, caption }];
      lbIndex = 0;
    }
    renderLightbox();
    if (lightbox) {
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
    }
  }

  function closeLightbox() {
    if (lightbox) {
      lightbox.hidden = true;
      document.body.style.overflow = '';
    }
    if (lbImg) lbImg.src = '';
  }

  document.querySelectorAll('[data-lightbox-src]').forEach(card => {
    card.addEventListener('click', () => {
      openLightbox(
        card.getAttribute('data-lightbox-src'),
        card.getAttribute('data-lightbox-group') || 'default',
        card.getAttribute('data-lightbox-caption') || ''
      );
    });
  });

  document.querySelectorAll('[data-open-cert]').forEach(btn => {
    btn.addEventListener('click', () => {
      openLightbox(
        './assets/images/ti-cup-cert.jpg?v=public2',
        'acac',
        '2026 年全国大学生电子设计竞赛模拟电子系统设计专题赛（TI杯）全国三等奖获奖证书'
      );
    });
  });

  if (lbPrev) {
    lbPrev.addEventListener('click', () => {
      if (!lbItems.length) return;
      lbIndex = (lbIndex - 1 + lbItems.length) % lbItems.length;
      renderLightbox();
    });
  }
  if (lbNext) {
    lbNext.addEventListener('click', () => {
      if (!lbItems.length) return;
      lbIndex = (lbIndex + 1) % lbItems.length;
      renderLightbox();
    });
  }
  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  document.querySelectorAll('[data-close-lightbox]').forEach(el => {
    el.addEventListener('click', closeLightbox);
  });

  document.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft' && lbPrev) lbPrev.click();
    if (e.key === 'ArrowRight' && lbNext) lbNext.click();
  });

  // Theme button click & initial render
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });
  }

  applyTheme(savedTheme);
})();
