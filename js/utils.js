/* =====================================================================
 * utils.js — Helper Utilitas, Validasi SNBT, Kalkulasi Gap & UI Modal/Toast
 * ===================================================================== */
(function (global) {
  'use strict';

  const MONTHS_ID = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const MONTHS_SHORT_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const DAYS_SHORT_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

  function esc(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(url) {
    if (!url) return '';
    const trimmed = String(url).trim();
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) return 'https://' + trimmed;
    return '';
  }

  function uid(prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  function parseLocalDate(isoStr) {
    if (!isoStr) return null;
    const parts = String(isoStr).split('-').map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return null;
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function formatDateID(isoStr, shortMonth) {
    const d = parseLocalDate(isoStr);
    if (!d) return isoStr || '-';
    const m = shortMonth ? MONTHS_SHORT_ID[d.getMonth()] : MONTHS_ID[d.getMonth()];
    return d.getDate() + ' ' + m + ' ' + d.getFullYear();
  }

  function formatDateRangeID(startIso, endIso) {
    if (!startIso) return '-';
    if (!endIso || startIso === endIso) return formatDateID(startIso, true);
    const s = parseLocalDate(startIso);
    const e = parseLocalDate(endIso);
    if (!s || !e) return startIso + ' – ' + endIso;
    if (s.getFullYear() === e.getFullYear()) {
      if (s.getMonth() === e.getMonth()) {
        return s.getDate() + ' – ' + e.getDate() + ' ' + MONTHS_SHORT_ID[e.getMonth()] + ' ' + e.getFullYear();
      }
      return s.getDate() + ' ' + MONTHS_SHORT_ID[s.getMonth()] + ' – ' + e.getDate() + ' ' + MONTHS_SHORT_ID[e.getMonth()] + ' ' + e.getFullYear();
    }
    return formatDateID(startIso, true) + ' – ' + formatDateID(endIso, true);
  }

  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function eventStatus(startIso, endIso) {
    const today = todayISO();
    if (today > (endIso || startIso)) return { key: 'done', label: 'Selesai' };
    if (today >= startIso && today <= (endIso || startIso)) return { key: 'active', label: 'Berlangsung' };
    return { key: 'upcoming', label: 'Mendatang' };
  }

  function calcCountdown(targetIsoWithTime) {
    const target = new Date(targetIsoWithTime).getTime();
    const now = Date.now();
    const diff = target - now;
    if (diff <= 0) {
      return { done: true, days: 0, hours: 0, minutes: 0, seconds: 0, totalMs: 0 };
    }
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);
    return { done: false, days, hours, minutes, seconds, totalMs: diff };
  }

  // Keketatan (%) = (Kuota SNBP / Peminat) * 100
  function getKeketatan(ptn) {
    if (ptn.keketatanManual !== null && ptn.keketatanManual !== undefined && ptn.keketatanManual !== '') {
      const val = Number(ptn.keketatanManual);
      return isNaN(val) ? null : val;
    }
    const kuota = Number(ptn.kuotaSNBP);
    const peminat = Number(ptn.peminat);
    if (kuota > 0 && peminat > 0) {
      return (kuota / peminat) * 100;
    }
    return null;
  }

  function getKeketatanLevel(pct) {
    if (pct === null || pct === undefined || isNaN(pct)) {
      return { key: 'unknown', label: 'Belum Diisi', cls: 'badge-muted' };
    }
    if (pct < 5) return { key: 'sangat-ketat', label: 'Sangat Ketat', cls: 'badge-danger' };
    if (pct < 10) return { key: 'ketat', label: 'Ketat', cls: 'badge-warning' };
    if (pct < 20) return { key: 'sedang', label: 'Sedang', cls: 'badge-info' };
    return { key: 'moderat', label: 'Moderat', cls: 'badge-success' };
  }

  // Validasi aturan resmi kombinasi pilihan SNBT (maks. 4 prodi)
  function validateSNBTSlots(slotIds, ptns) {
    const selected = slotIds
      .map((id, idx) => ({ slot: idx + 1, ptn: ptns.find((p) => p.id === id) || null }))
      .filter((item) => item.ptn !== null);

    const count = selected.length;
    if (count === 0) {
      return {
        valid: true,
        status: 'empty',
        count: 0,
        akademik: 0,
        vokasi: 0,
        d4: 0,
        d3: 0,
        message: 'Belum ada prodi dipilih. Anda dapat memilih hingga 4 prodi (Pilihan 1–4).'
      };
    }

    const akademik = selected.filter((x) => x.ptn.jenjang === 'S1').length;
    const d4 = selected.filter((x) => x.ptn.jenjang === 'D4').length;
    const d3 = selected.filter((x) => x.ptn.jenjang === 'D3').length;
    const vokasi = d4 + d3;

    if (count <= 2) {
      return {
        valid: true,
        status: 'valid',
        count, akademik, vokasi, d4, d3,
        message: 'Valid! Untuk ' + count + ' pilihan, kombinasi akademik (S1) dan vokasi (D3/D4) bebas.'
      };
    }

    if (count === 3) {
      const ok = (akademik === 2 && vokasi === 1) ||
                 (akademik === 1 && vokasi === 2) ||
                 (vokasi === 3 && d3 >= 1);
      if (ok) {
        return {
          valid: true,
          status: 'valid',
          count, akademik, vokasi, d4, d3,
          message: 'Valid! Kombinasi 3 pilihan memenuhi aturan SNBT (' + akademik + ' S1 + ' + vokasi + ' Vokasi).'
        };
      }
      return {
        valid: false,
        status: 'invalid',
        count, akademik, vokasi, d4, d3,
        message: akademik === 3
          ? 'Tidak valid: 3 pilihan tidak boleh semuanya S1. Wajib minimal 1 program vokasi (D3/D4).'
          : 'Tidak valid: jika 3 pilihan semuanya vokasi, wajib minimal 1 program D3.'
      };
    }

    // count === 4
    const ok4 = (akademik === 2 && vokasi === 2 && d3 >= 1) ||
                (akademik === 1 && vokasi === 3 && d3 >= 1);
    if (ok4) {
      return {
        valid: true,
        status: 'valid',
        count, akademik, vokasi, d4, d3,
        message: 'Valid! Kombinasi 4 pilihan memenuhi aturan SNBT (' + akademik + ' S1 + ' + d4 + ' D4 + ' + d3 + ' D3).'
      };
    }

    let reason = 'Kombinasi 4 pilihan wajib: 2 akademik (S1) + 2 vokasi (min. 1 D3), ATAU 1 akademik (S1) + 3 vokasi (min. 1 D3).';
    if (akademik >= 3) {
      reason = 'Tidak valid: maksimal hanya 2 program akademik (S1) saat memilih 4 prodi. Saat ini ada ' + akademik + ' S1.';
    } else if (d3 === 0) {
      reason = 'Tidak valid: saat memilih 4 prodi, wajib menyertakan minimal 1 program D3.';
    } else if (akademik === 0) {
      reason = 'Tidak valid: untuk 4 pilihan, harus ada 1–2 program akademik (S1) dipadukan dengan vokasi (min. 1 D3).';
    }
    return {
      valid: false,
      status: 'invalid',
      count, akademik, vokasi, d4, d3,
      message: reason
    };
  }

  function calcSubtestAverage(scoresObj) {
    if (!scoresObj) return 0;
    const codes = global.RoadmapData.SUBTEST_META.map((m) => m.code);
    let sum = 0;
    let cnt = 0;
    codes.forEach((c) => {
      const v = Number(scoresObj[c]);
      if (!isNaN(v) && scoresObj[c] !== '' && scoresObj[c] !== null && scoresObj[c] !== undefined) {
        sum += v;
        cnt += 1;
      }
    });
    return cnt > 0 ? sum / cnt : 0;
  }

  function formatScore(val, digits) {
    if (val === null || val === undefined || isNaN(Number(val))) return '-';
    const d = digits === undefined ? 1 : digits;
    return Number(val).toFixed(d).replace(/\.0$/, '');
  }

  function getSortedTryouts(tryouts) {
    return (tryouts || []).slice().sort((a, b) => {
      if (a.date === b.date) return String(a.id).localeCompare(String(b.id));
      return String(a.date).localeCompare(String(b.date));
    });
  }

  function getTargetScoreMap(state, ptnId) {
    const id = ptnId || state.activeTargetPtnId;
    if (state.targetScores && state.targetScores[id]) {
      return state.targetScores[id];
    }
    return { PU: 700, PPU: 680, PBM: 680, PK: 700, LIP: 700, LBE: 680, PM: 700 };
  }

  // Hitung gap per subtes antara TO tertentu dan target PTN aktif
  function computeSubtestGaps(tryoutScores, targetScores) {
    const meta = global.RoadmapData.SUBTEST_META;
    return meta.map((m) => {
      const actual = Number((tryoutScores && tryoutScores[m.code]) || 0);
      const target = Number((targetScores && targetScores[m.code]) || 0);
      const gap = actual - target;
      return {
        code: m.code,
        name: m.name,
        category: m.category,
        color: m.color,
        actual,
        target,
        gap
      };
    });
  }

  // Deteksi otomatis subtes prioritas berdasarkan gap skor TO terakhir terbesar (paling negatif)
  function getPrioritySubtests(state, topN) {
    const sorted = getSortedTryouts(state.tryouts);
    if (!sorted.length) return [];
    const latest = sorted[sorted.length - 1];
    const target = getTargetScoreMap(state, state.activeTargetPtnId);
    const gaps = computeSubtestGaps(latest.scores, target);
    const negatives = gaps.filter((g) => g.gap < 0).sort((a, b) => a.gap - b.gap);
    if (negatives.length === 0) return gaps.sort((a, b) => a.gap - b.gap).slice(0, topN || 2);
    return negatives.slice(0, topN || 3);
  }

  // Format detik ke HH:MM:SS atau MM:SS
  function formatDuration(totalSeconds, forceHours) {
    const s = Math.max(0, Math.floor(totalSeconds));
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    const pad = (n) => String(n).padStart(2, '0');
    if (forceHours || hrs > 0) return pad(hrs) + ':' + pad(mins) + ':' + pad(secs);
    return pad(mins) + ':' + pad(secs);
  }

  function formatMinutesHuman(totalMinutes) {
    const m = Math.round(Number(totalMinutes) || 0);
    if (m < 60) return m + ' mnt';
    const h = Math.floor(m / 60);
    const rem = m % 60;
    return rem > 0 ? h + 'j ' + rem + 'm' : h + ' jam';
  }

  // Toast notification
  function toast(message, type) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast toast-' + (type || 'info');
    el.setAttribute('role', 'status');
    const iconName = type === 'success' ? 'checkCircle' : type === 'danger' ? 'alertCircle' : type === 'warning' ? 'alertTriangle' : 'info';
    el.innerHTML = global.RoadmapIcons.icon(iconName, 18) + '<span>' + esc(message) + '</span>';
    root.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    setTimeout(() => {
      el.classList.remove('show');
      setTimeout(() => el.remove(), 260);
    }, 3200);
  }

  // Accessible Modal Dialog
  let activeModalClose = null;
  function openModal(options) {
    const root = document.getElementById('modal-root');
    if (!root) return;
    if (activeModalClose) activeModalClose();

    const sizeCls = options.size ? ' modal-' + options.size : '';
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = [
      '<div class="modal-dialog' + sizeCls + '" role="dialog" aria-modal="true" aria-label="' + esc(options.title || 'Dialog') + '">',
      '  <div class="modal-header">',
      '    <div>',
      '      <h3 class="modal-title">' + esc(options.title || '') + '</h3>',
      options.subtitle ? '      <p class="modal-subtitle">' + esc(options.subtitle) + '</p>' : '',
      '    </div>',
      '    <button type="button" class="btn-icon modal-close-btn" aria-label="Tutup">' + global.RoadmapIcons.icon('x', 18) + '</button>',
      '  </div>',
      '  <div class="modal-body">' + (options.body || '') + '</div>',
      options.footer ? '  <div class="modal-footer">' + options.footer + '</div>' : '',
      '</div>'
    ].join('');

    root.innerHTML = '';
    root.appendChild(backdrop);
    document.body.style.overflow = 'hidden';

    const close = () => {
      backdrop.classList.remove('open');
      setTimeout(() => {
        if (backdrop.parentNode === root) root.innerHTML = '';
        if (!root.children.length) document.body.style.overflow = '';
      }, 150);
      document.removeEventListener('keydown', onKey);
      if (activeModalClose === close) activeModalClose = null;
    };

    const onKey = (e) => {
      if (e.key === 'Escape') close();
    };

    activeModalClose = close;
    document.addEventListener('keydown', onKey);
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) close();
    });
    backdrop.querySelector('.modal-close-btn').addEventListener('click', close);

    requestAnimationFrame(() => backdrop.classList.add('open'));
    if (typeof options.onMount === 'function') options.onMount(backdrop, close);
    return close;
  }

  function closeModal() {
    if (activeModalClose) activeModalClose();
  }

  // Bunyi notifikasi timer (Web Audio API - bekerja offline!)
  function playChime() {
    try {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = ctx.currentTime + idx * 0.14;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.14, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.38);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.4);
      });
    } catch (_) {
      // Abaikan jika browser memblokir autoplay audio
    }
  }

  function addDaysISO(isoStr, days) {
    const d = parseLocalDate(isoStr) || new Date();
    d.setDate(d.getDate() + days);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  global.RoadmapUtils = {
    MONTHS_ID,
    MONTHS_SHORT_ID,
    DAYS_SHORT_ID,
    esc,
    safeUrl,
    uid,
    parseLocalDate,
    formatDateID,
    formatDateRangeID,
    todayISO,
    addDaysISO,
    eventStatus,
    calcCountdown,
    getKeketatan,
    getKeketatanLevel,
    validateSNBTSlots,
    calcSubtestAverage,
    formatScore,
    getSortedTryouts,
    getTargetScoreMap,
    computeSubtestGaps,
    getPrioritySubtests,
    formatDuration,
    formatMinutesHuman,
    toast,
    openModal,
    closeModal,
    playChime
  };
})(window);
