/* =====================================================================
 * app.js — Router Utama, Theme, Countdown Live, Global Timer & Backup
 * ===================================================================== */
(function (global) {
  'use strict';

  const D = global.RoadmapData;
  const U = global.RoadmapUtils;
  const I = global.RoadmapIcons.icon;

  const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', short: 'Home', icon: 'home', sub: 'Ringkasan persiapan & countdown UTBK 2027' },
    { id: 'ptn', label: 'Multi-PTN & Pilihan', short: 'Multi-PTN', icon: 'compass', sub: 'Filter prodi, 4 slot SNBT & perbandingan' },
    { id: 'timeline', label: 'Linimasa & SNPMB', short: 'Jadwal', icon: 'calendarClock', sub: 'Countdown, SNBP, SNBT & Jalur Mandiri' },
    { id: 'tryout', label: 'Target & Tryout', short: 'Tryout', icon: 'target', sub: 'Analisis skor, grafik tren & error log' },
    { id: 'checklist', label: 'Checklist Persiapan', short: 'Checklist', icon: 'checkSquare', sub: 'Fase A–D dinamis pra-UTBK hingga kuliah' },
    { id: 'materi', label: 'Materi 7 Subtes', short: 'Materi', icon: 'bookOpen', sub: '160 soal | 195 menit & tracker rumus' },
    { id: 'timer', label: 'Teknik & Timer', short: 'Timer', icon: 'timer', sub: 'Pomodoro, simulasi 195 mnt & statistik' },
    { id: 'calendar', label: 'Kalender Terpadu', short: 'Kalender', icon: 'calendar', sub: 'SNPMB, mandiri, review & tryout' }
  ];

  // Primary 4 items on mobile bottom bar + "Lainnya" drawer
  const MOBILE_PRIMARY = ['dashboard', 'ptn', 'tryout', 'timer'];

  let state = D.loadState();

  /* -------------------------------------------------------------------
   * Theme (Light / Dark Mode)
   * ------------------------------------------------------------------- */
  function resolveInitialTheme() {
    if (state.theme === 'light' || state.theme === 'dark') return state.theme;
    return (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) ? 'light' : 'dark';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const isDark = theme === 'dark';
    const dIcon = document.getElementById('theme-icon-desktop');
    const dLbl = document.getElementById('theme-label-desktop');
    const mBtn = document.getElementById('btn-theme-toggle-mobile');
    if (dIcon) dIcon.innerHTML = I(isDark ? 'sun' : 'moon', 15);
    if (dLbl) dLbl.textContent = isDark ? 'Terang' : 'Gelap';
    if (mBtn) mBtn.innerHTML = I(isDark ? 'sun' : 'moon', 18);
  }

  function toggleTheme() {
    const cur = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = cur === 'dark' ? 'light' : 'dark';
    state.theme = next;
    D.saveState(state);
    applyTheme(next);
  }

  /* -------------------------------------------------------------------
   * Global Focus Timer Engine (berjalan di latar belakang lintas tab!)
   * ------------------------------------------------------------------- */
  const timerState = {
    mode: 'pomodoro', // 'pomodoro' | 'utbk' | 'stopwatch'
    phase: 'focus',   // 'focus' | 'break'
    workMin: 25,
    breakMin: 5,
    remainingSec: 25 * 60,
    totalSec: 25 * 60,
    elapsedSec: 0,
    running: false,
    cycles: 1,
    subtest: 'PM',
    technique: 'Pomodoro 25 / 5'
  };

  let timerInterval = null;

  const timer = {
    getState: () => Object.assign({}, timerState),
    getFormattedTime: () => {
      if (timerState.mode === 'stopwatch') return U.formatDuration(timerState.elapsedSec, true);
      return U.formatDuration(timerState.remainingSec, timerState.mode === 'utbk');
    },
    getProgress: () => {
      if (timerState.mode === 'stopwatch') return (timerState.elapsedSec % 3600) / 3600;
      return timerState.totalSec > 0 ? Math.min(1, Math.max(0, 1 - timerState.remainingSec / timerState.totalSec)) : 0;
    },
    configure: (opts, silentKeepTime) => {
      if (opts.subtest) timerState.subtest = opts.subtest;
      if (opts.technique) timerState.technique = opts.technique;
      if (silentKeepTime) { updateTimerVisuals(); return; }

      timer.pause();
      if (opts.mode) timerState.mode = opts.mode;
      if (opts.workMin) timerState.workMin = opts.workMin;
      if (opts.breakMin) timerState.breakMin = opts.breakMin;

      timerState.phase = 'focus';
      timerState.elapsedSec = 0;
      if (timerState.mode === 'pomodoro') {
        timerState.totalSec = timerState.workMin * 60;
        timerState.remainingSec = timerState.totalSec;
        if (!opts.technique) timerState.technique = 'Pomodoro ' + timerState.workMin + ' / ' + timerState.breakMin;
      } else if (timerState.mode === 'utbk') {
        timerState.totalSec = 195 * 60;
        timerState.remainingSec = timerState.totalSec;
        timerState.technique = 'Simulasi UTBK Penuh';
      } else {
        timerState.totalSec = 0;
        timerState.remainingSec = 0;
        if (!opts.technique) timerState.technique = 'Stopwatch ' + timerState.subtest;
      }
      updateTimerVisuals();
    },
    start: () => {
      if (timerState.running) return;
      timerState.running = true;
      timerInterval = setInterval(onTimerTick, 1000);
      updateTimerVisuals();
    },
    pause: () => {
      timerState.running = false;
      if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
      updateTimerVisuals();
    },
    toggle: () => {
      if (timerState.running) timer.pause();
      else timer.start();
    },
    reset: () => {
      timer.configure({ mode: timerState.mode, workMin: timerState.workMin, breakMin: timerState.breakMin, technique: timerState.technique });
    },
    saveCurrentSession: () => {
      const secs = timerState.mode === 'stopwatch' ? timerState.elapsedSec : (timerState.totalSec - timerState.remainingSec);
      const mins = Math.max(1, Math.round(secs / 60));
      if (secs < 15) {
        U.toast('Timer masih berjalan kurang dari 15 detik. Gunakan "Catat Sesi Manual" jika perlu.', 'warning');
        return null;
      }
      state.studyLogs.unshift({
        id: U.uid('slog'),
        date: U.todayISO(),
        subtest: timerState.subtest,
        mode: timerState.mode,
        technique: timerState.technique,
        minutes: mins,
        note: 'Disimpan dari Timer Fokus (' + timerState.mode + ')'
      });
      persist();
      U.toast('Sesi belajar ' + mins + ' menit (' + timerState.subtest + ') tersimpan!', 'success');
      timer.reset();
      return mins;
    }
  };

  function onTimerTick() {
    if (timerState.mode === 'stopwatch') {
      timerState.elapsedSec += 1;
    } else {
      timerState.remainingSec -= 1;
      if (timerState.remainingSec <= 0) {
        U.playChime();
        if (timerState.mode === 'pomodoro') {
          if (timerState.phase === 'focus') {
            // Auto log focus session!
            state.studyLogs.unshift({
              id: U.uid('slog'),
              date: U.todayISO(),
              subtest: timerState.subtest,
              mode: 'pomodoro',
              technique: 'Pomodoro ' + timerState.workMin + ' / ' + timerState.breakMin,
              minutes: timerState.workMin,
              note: 'Sesi fokus otomatis tercatat (Siklus #' + timerState.cycles + ')'
            });
            persist();
            timerState.phase = 'break';
            timerState.totalSec = timerState.breakMin * 60;
            timerState.remainingSec = timerState.totalSec;
            U.toast('Fokus selesai! Waktunya istirahat ' + timerState.breakMin + ' menit.', 'success');
          } else {
            timerState.phase = 'focus';
            timerState.cycles += 1;
            timerState.totalSec = timerState.workMin * 60;
            timerState.remainingSec = timerState.totalSec;
            U.toast('Istirahat selesai! Kembali fokus siklus #' + timerState.cycles + '.', 'info');
          }
          if (state.ui.activeView === 'timer') rerender();
        } else {
          // UTBK 195 menit selesai
          timerState.remainingSec = 0;
          timer.pause();
          state.studyLogs.unshift({
            id: U.uid('slog'),
            date: U.todayISO(),
            subtest: 'PM',
            mode: 'utbk',
            technique: 'Simulasi UTBK Penuh',
            minutes: 195,
            note: 'Simulasi UTBK 195 menit selesai!'
          });
          persist();
          U.toast('Simulasi UTBK 195 menit selesai! Skor waktu tersimpan.', 'success');
          if (state.ui.activeView === 'timer') rerender();
        }
      }
    }
    updateTimerVisuals();
  }

  function updateTimerVisuals() {
    const big = document.getElementById('timer-big-display');
    if (big) big.textContent = timer.getFormattedTime();

    const arc = document.getElementById('timer-ring-arc');
    if (arc) {
      const circ = 2 * Math.PI * 92;
      arc.setAttribute('stroke-dashoffset', (circ * (1 - timer.getProgress())).toFixed(2));
    }

    const pill = document.getElementById('topbar-timer-pill');
    const pillTxt = document.getElementById('topbar-timer-text');
    if (pill && pillTxt) {
      if (timerState.running) {
        pill.classList.remove('hidden');
        pillTxt.textContent = timer.getFormattedTime();
      } else {
        pill.classList.add('hidden');
      }
    }
  }

  /* -------------------------------------------------------------------
   * Live Countdown Ticker (UTBK 20 April 2027)
   * ------------------------------------------------------------------- */
  function updateCountdowns() {
    const cd = U.calcCountdown('2027-04-20T00:00:00+07:00');
    const pad = (n) => String(n).padStart(2, '0');

    const sb = document.getElementById('sidebar-cd-days');
    if (sb) sb.textContent = cd.done ? 'Berlangsung!' : cd.days + ' hari';

    ['dash', 'tl'].forEach((prefix) => {
      const d = document.getElementById(prefix + '-cd-d');
      const h = document.getElementById(prefix + '-cd-h');
      const m = document.getElementById(prefix + '-cd-m');
      const s = document.getElementById(prefix + '-cd-s');
      if (d) d.textContent = cd.days;
      if (h) h.textContent = pad(cd.hours);
      if (m) m.textContent = pad(cd.minutes);
      if (s) s.textContent = pad(cd.seconds);
    });
  }

  /* -------------------------------------------------------------------
   * Backup, Export, Import & Reset Data Modal
   * ------------------------------------------------------------------- */
  function openDataManager() {
    U.openModal({
      title: 'Kelola Data & Backup',
      subtitle: 'Semua data tersimpan aman di browser Anda (localStorage).',
      size: 'sm',
      body: [
        '<div class="flex" style="flex-direction:column;gap:10px">',
        '  <div class="alert alert-info"><span class="alert-icon">' + I('database', 16) + '</span><div>Anda saat ini menyimpan <strong>' + state.ptns.length + ' PTN/prodi</strong>, <strong>' + state.tryouts.length + ' Tryout</strong>, <strong>' + state.errorLogs.length + ' Error Log</strong>, dan <strong>' + state.studyLogs.length + ' sesi belajar</strong>.</div></div>',
        '  <button type="button" class="btn btn-primary" id="dm-export">' + I('download', 16) + ' Export Backup (.JSON)</button>',
        '  <label class="btn btn-secondary" style="cursor:pointer">' + I('upload', 16) + ' Import Backup (.JSON)<input type="file" id="dm-import" accept=".json,application/json" class="sr-only"></label>',
        '  <div class="divider"></div>',
        '  <button type="button" class="btn btn-danger" id="dm-reset">' + I('rotateCcw', 16) + ' Reset ke Data Contoh Awal</button>',
        '</div>'
      ].join(''),
      onMount: (el, close) => {
        el.querySelector('#dm-export').addEventListener('click', () => {
          const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = 'backup-roadmap-utbk-2027-' + U.todayISO() + '.json';
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          U.toast('File backup JSON berhasil diunduh.', 'success');
        });
        el.querySelector('#dm-import').addEventListener('change', (e) => {
          const file = e.target.files[0];
          if (!file) return;
          const reader = new FileReader();
          reader.onload = () => {
            try {
              const parsed = JSON.parse(String(reader.result));
              if (!parsed || !Array.isArray(parsed.ptns)) throw new Error('Format tidak valid');
              D.saveState(parsed);
              state = D.loadState();
              applyTheme(resolveInitialTheme());
              close();
              U.toast('Data backup berhasil diimpor!', 'success');
              renderNavigation();
              rerender();
            } catch (_) {
              U.toast('File JSON tidak valid. Pastikan file berasal dari Export aplikasi ini.', 'danger');
            }
          };
          reader.readAsText(file);
        });
        el.querySelector('#dm-reset').addEventListener('click', () => {
          state = D.resetState();
          applyTheme(resolveInitialTheme());
          close();
          U.toast('Data dikembalikan ke pengaturan awal.', 'info');
          renderNavigation();
          rerender();
        });
      }
    });
  }

  /* -------------------------------------------------------------------
   * Navigation & Rendering
   * ------------------------------------------------------------------- */
  function persist() {
    D.saveState(state);
    renderNavBadges();
  }

  function renderNavBadges() {
    const chkRem = state.checklist.filter((c) => !c.done).length;
    const badgeEl = document.querySelector('[data-nav-badge="checklist"]');
    if (badgeEl) badgeEl.textContent = chkRem;
    const slotCnt = state.targetSlots.filter(Boolean).length;
    const ptnBadge = document.querySelector('[data-nav-badge="ptn"]');
    if (ptnBadge) ptnBadge.textContent = slotCnt + '/4';
  }

  function renderNavigation() {
    const active = state.ui.activeView || 'dashboard';
    const sb = document.getElementById('sidebar-nav');
    sb.innerHTML = NAV_ITEMS.map((item) => {
      let badge = '';
      if (item.id === 'ptn') badge = '<span class="nav-badge" data-nav-badge="ptn">' + state.targetSlots.filter(Boolean).length + '/4</span>';
      if (item.id === 'checklist') badge = '<span class="nav-badge" data-nav-badge="checklist">' + state.checklist.filter((c) => !c.done).length + '</span>';
      return '<button type="button" class="nav-item' + (active === item.id ? ' active' : '') + '" data-goto="' + item.id + '">' +
        I(item.icon, 18) + '<span>' + item.label + '</span>' + badge +
      '</button>';
    }).join('');

    const bn = document.getElementById('bottom-nav');
    const isSecondaryActive = MOBILE_PRIMARY.indexOf(active) === -1;
    bn.innerHTML = MOBILE_PRIMARY.map((id) => {
      const item = NAV_ITEMS.find((x) => x.id === id);
      return '<button type="button" class="bnav-btn' + (active === id ? ' active' : '') + '" data-goto="' + id + '">' +
        I(item.icon, 20) + '<span>' + item.short + '</span>' +
      '</button>';
    }).join('') +
      '<button type="button" class="bnav-btn' + (isSecondaryActive ? ' active' : '') + '" id="btn-open-drawer">' +
        I('menu', 20) + '<span>Lainnya</span>' +
      '</button>';

    const dg = document.getElementById('mobile-drawer-grid');
    dg.innerHTML = NAV_ITEMS.map((item) =>
      '<button type="button" class="drawer-item' + (active === item.id ? ' active' : '') + '" data-goto="' + item.id + '">' +
        I(item.icon, 18) + '<span>' + item.label + '</span>' +
      '</button>'
    ).join('');

    // Bind navigation clicks
    document.querySelectorAll('[data-goto]').forEach((btn) => {
      btn.addEventListener('click', () => {
        closeDrawer();
        navigate(btn.getAttribute('data-goto'));
      });
    });
    const openD = document.getElementById('btn-open-drawer');
    if (openD) openD.addEventListener('click', () => {
      document.getElementById('mobile-drawer-backdrop').classList.remove('hidden');
    });
  }

  function closeDrawer() {
    document.getElementById('mobile-drawer-backdrop').classList.add('hidden');
  }

  function navigate(viewId) {
    if (!NAV_ITEMS.find((x) => x.id === viewId)) viewId = 'dashboard';
    state.ui.activeView = viewId;
    D.saveState(state);
    renderNavigation();
    rerender();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function rerender() {
    const viewId = state.ui.activeView || 'dashboard';
    const meta = NAV_ITEMS.find((x) => x.id === viewId) || NAV_ITEMS[0];
    document.getElementById('topbar-title').textContent = meta.label;
    document.getElementById('topbar-sub').textContent = meta.sub;

    const container = document.getElementById('main-content');
    const ctx = { state, persist, rerender, navigate, timer };

    switch (viewId) {
      case 'dashboard': global.RoadmapViewsCore.renderDashboard(container, ctx); break;
      case 'ptn': global.RoadmapViewsCore.renderPTNExplorer(container, ctx); break;
      case 'timeline': global.RoadmapViewsScore.renderTimeline(container, ctx); break;
      case 'tryout': global.RoadmapViewsScore.renderTryoutTracker(container, ctx); break;
      case 'checklist': global.RoadmapViewsStudy.renderChecklist(container, ctx); break;
      case 'materi': global.RoadmapViewsStudy.renderMateri(container, ctx); break;
      case 'timer': global.RoadmapViewsStudy.renderTimerStudy(container, ctx); break;
      case 'calendar': global.RoadmapViewsStudy.renderCalendar(container, ctx); break;
      default: global.RoadmapViewsCore.renderDashboard(container, ctx);
    }
    updateCountdowns();
    updateTimerVisuals();
  }

  function init() {
    // Icon static header/sidebar buttons
    document.getElementById('data-icon-desktop').innerHTML = I('database', 15);
    document.getElementById('btn-data-manager-mobile').innerHTML = I('database', 18);
    document.getElementById('btn-close-drawer').innerHTML = I('x', 18);

    applyTheme(resolveInitialTheme());

    document.getElementById('btn-theme-toggle-desktop').addEventListener('click', toggleTheme);
    document.getElementById('btn-theme-toggle-mobile').addEventListener('click', toggleTheme);
    document.getElementById('btn-data-manager').addEventListener('click', openDataManager);
    document.getElementById('btn-data-manager-mobile').addEventListener('click', openDataManager);
    document.getElementById('btn-close-drawer').addEventListener('click', closeDrawer);
    document.getElementById('mobile-drawer-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'mobile-drawer-backdrop') closeDrawer();
    });
    document.getElementById('topbar-timer-pill').addEventListener('click', () => navigate('timer'));

    renderNavigation();
    rerender();
    setInterval(updateCountdowns, 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
