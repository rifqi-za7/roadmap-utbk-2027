/* =====================================================================
 * views-core.js — Dashboard Utama & Eksplorasi / Perbandingan Multi-PTN
 * ===================================================================== */
(function (global) {
  'use strict';

  const D = global.RoadmapData;
  const U = global.RoadmapUtils;
  const I = global.RoadmapIcons.icon;
  const C = global.RoadmapCharts;

  // State lokal filter eksplorasi (dipertahankan selama sesi)
  const ptnFilter = {
    search: '',
    ptn: '',
    rumpun: '',
    jenjang: '',
    provinsi: '',
    keketatan: ''
  };

  /* -------------------------------------------------------------------
   * 1. DASHBOARD UTAMA
   * ------------------------------------------------------------------- */
  function renderDashboard(container, ctx) {
    const state = ctx.state;
    const sortedTO = U.getSortedTryouts(state.tryouts);
    const latestTO = sortedTO.length ? sortedTO[sortedTO.length - 1] : null;
    const activePtn = state.ptns.find((p) => p.id === state.activeTargetPtnId) || state.ptns[0] || null;
    const targetMap = U.getTargetScoreMap(state, activePtn ? activePtn.id : null);
    const targetAvg = U.calcSubtestAverage(targetMap);
    const latestAvg = latestTO ? U.calcSubtestAverage(latestTO.scores) : 0;
    const avgGap = latestTO ? latestAvg - targetAvg : 0;

    // Progres Checklist
    const chkTotal = state.checklist.length;
    const chkDone = state.checklist.filter((c) => c.done).length;
    const chkPct = chkTotal ? Math.round((chkDone / chkTotal) * 100) : 0;

    // Progres Materi 7 Subtes
    let topicTotal = 0, topicPaham = 0, topicProses = 0;
    D.SUBTEST_META.forEach((m) => {
      const entry = state.materi[m.code];
      if (entry && Array.isArray(entry.topics)) {
        entry.topics.forEach((t) => {
          topicTotal += 1;
          if (t.status === 'Paham') topicPaham += 1;
          else if (t.status === 'Proses') topicProses += 1;
        });
      }
    });
    const topicPct = topicTotal ? Math.round(((topicPaham + topicProses * 0.5) / topicTotal) * 100) : 0;

    // Durasi belajar 7 hari terakhir
    const cutoff = Date.now() - 7 * 86400000;
    const weekMins = (state.studyLogs || []).reduce((acc, l) => {
      const d = U.parseLocalDate(l.date);
      return d && d.getTime() >= cutoff ? acc + (Number(l.minutes) || 0) : acc;
    }, 0);

    // Validasi 4 slot pilihan
    const validation = U.validateSNBTSlots(state.targetSlots, state.ptns);

    // Subtes prioritas berdasarkan gap TO terakhir
    const priorities = U.getPrioritySubtests(state, 3);

    // Event resmi SNPMB terdekat (3 teratas yang belum selesai)
    const upcomingEvents = D.OFFICIAL_SNBP_2027.concat(D.OFFICIAL_SNBT_2027)
      .filter((ev) => U.eventStatus(ev.start, ev.end).key !== 'done')
      .sort((a, b) => a.start.localeCompare(b.start))
      .slice(0, 4);

    const cd = U.calcCountdown('2027-04-20T00:00:00+07:00');
    const pad = (n) => String(n).padStart(2, '0');

    container.innerHTML = [
      // Hero Countdown
      '<section class="hero-card">',
      '  <div>',
      '    <div class="hero-eyebrow">' + I('sparkles', 14) + ' Persiapan Pra-UTBK &rarr; Masuk Kuliah 2027</div>',
      '    <h1 class="hero-title">Roadmap UTBK &amp; Multi-PTN 2027</h1>',
      '    <p class="hero-desc">Pantau jadwal resmi SNPMB, susun hingga 4 pilihan PTN/prodi sesuai aturan SNBT, analisis tren tryout, dan fokus belajar menuju 20 April 2027.</p>',
      '    <div class="hero-actions">',
      '      <button type="button" class="btn btn-white btn-sm" data-nav="ptn">' + I('compass', 15) + ' Eksplorasi Multi-PTN</button>',
      '      <button type="button" class="btn btn-glass btn-sm" data-nav="tryout">' + I('target', 15) + ' Input &amp; Analisis Tryout</button>',
      '      <button type="button" class="btn btn-glass btn-sm" data-nav="timer">' + I('timer', 15) + ' Mulai Timer Belajar</button>',
      '    </div>',
      '  </div>',
      '  <div class="countdown-grid" aria-label="Hitung mundur menuju UTBK 20 April 2027">',
      '    <div class="cd-box"><div class="cd-num" id="dash-cd-d">' + cd.days + '</div><div class="cd-lbl">Hari</div></div>',
      '    <div class="cd-box"><div class="cd-num" id="dash-cd-h">' + pad(cd.hours) + '</div><div class="cd-lbl">Jam</div></div>',
      '    <div class="cd-box"><div class="cd-num" id="dash-cd-m">' + pad(cd.minutes) + '</div><div class="cd-lbl">Menit</div></div>',
      '    <div class="cd-box"><div class="cd-num" id="dash-cd-s">' + pad(cd.seconds) + '</div><div class="cd-lbl">Detik</div></div>',
      '  </div>',
      '</section>',

      // Warning Lulus SNBP
      '<div class="alert alert-warning">',
      '  <span class="alert-icon">' + I('alertTriangle', 18) + '</span>',
      '  <div><div class="alert-title">Peringatan Sistem SNPMB 2027</div>Peserta yang dinyatakan <strong>lulus SNBP 2027</strong> otomatis terkunci dan tidak dapat mengikuti UTBK-SNBT maupun jalur mandiri PTN mana pun.</div>',
      '</div>',

      // 4 KPI Cards
      '<section class="grid grid-4">',
      '  <div class="stat-card">',
      '    <div><div class="stat-label">Skor TO Terakhir vs Target</div><div class="stat-value">' + (latestTO ? U.formatScore(latestAvg, 1) : '-') + '</div><div class="stat-foot">' + (latestTO ? 'Target ' + U.esc(activePtn ? activePtn.ptn : 'PTN') + ': ' + U.formatScore(targetAvg, 0) + ' (<span class="' + (avgGap >= 0 ? 'text-success' : 'text-danger') + ' font-bold">' + (avgGap >= 0 ? '+' : '') + U.formatScore(avgGap, 1) + '</span>)' : 'Belum ada data Tryout') + '</div></div>',
      '    <div class="stat-icon blue">' + I('trendingUp', 20) + '</div>',
      '  </div>',
      '  <div class="stat-card">',
      '    <div><div class="stat-label">Progres Materi 7 Subtes</div><div class="stat-value">' + topicPct + '%</div><div class="stat-foot">' + topicPaham + ' paham &middot; ' + topicProses + ' proses dari ' + topicTotal + ' topik</div></div>',
      '    <div class="stat-icon green">' + I('bookOpen', 20) + '</div>',
      '  </div>',
      '  <div class="stat-card">',
      '    <div><div class="stat-label">Checklist Pra-UTBK &rarr; Kuliah</div><div class="stat-value">' + chkPct + '%</div><div class="stat-foot">' + chkDone + ' dari ' + chkTotal + ' item selesai</div></div>',
      '    <div class="stat-icon purple">' + I('checkSquare', 20) + '</div>',
      '  </div>',
      '  <div class="stat-card">',
      '    <div><div class="stat-label">Durasi Belajar 7 Hari</div><div class="stat-value">' + U.formatMinutesHuman(weekMins) + '</div><div class="stat-foot">' + (state.studyLogs || []).length + ' total sesi tercatat</div></div>',
      '    <div class="stat-icon amber">' + I('flame', 20) + '</div>',
      '  </div>',
      '</section>',

      // Grafik Tren + Subtes Prioritas
      '<section class="grid grid-2">',
      '  <div class="card">',
      '    <div class="section-header">',
      '      <div><h2 class="section-title">' + I('trendingUp', 18) + ' Tren Skor Tryout</h2><p class="section-sub">Perkembangan rata-rata vs target ' + U.esc(activePtn ? activePtn.ptn + ' — ' + activePtn.prodi : 'PTN') + '</p></div>',
      '      <button type="button" class="btn btn-ghost btn-xs" data-nav="tryout">Detail &rarr;</button>',
      '    </div>',
      '    <div class="chart-box" id="dash-trend-chart"></div>',
      '    <p class="text-xs text-muted mt-2"><em>Catatan: Target skor/estimasi bukan passing grade resmi karena SNPMB tidak merilis skor batas lulus.</em></p>',
      '  </div>',

      '  <div class="card">',
      '    <div class="section-header">',
      '      <div><h2 class="section-title">' + I('alertCircle', 18) + ' Subtes Prioritas (Gap Terbesar)</h2><p class="section-sub">Terdeteksi otomatis dari selisih TO terakhir terhadap target</p></div>',
      '      <button type="button" class="btn btn-ghost btn-xs" data-nav="materi">Buka Materi &rarr;</button>',
      '    </div>',
      priorities.length ? (
        '<div class="flex flex-wrap" style="flex-direction:column;gap:10px">' +
        priorities.map((g, idx) => {
          const pct = g.target > 0 ? Math.min(100, Math.round((g.actual / g.target) * 100)) : 0;
          return '<div class="card card-compact" style="background:var(--surface-2)">' +
            '<div class="flex items-center justify-between gap-2">' +
              '<div class="flex items-center gap-2">' +
                '<span class="subtest-code" style="background:' + g.color + ';min-width:40px;height:30px;font-size:0.78rem">' + g.code + '</span>' +
                '<div><div class="font-bold text-sm">' + U.esc(g.name) + '</div><div class="text-xs text-muted">Skor: ' + g.actual + ' / Target: ' + g.target + '</div></div>' +
              '</div>' +
              '<span class="badge ' + (g.gap < 0 ? 'badge-danger' : 'badge-success') + '">#' + (idx + 1) + ' &middot; ' + (g.gap >= 0 ? '+' : '') + g.gap + '</span>' +
            '</div>' +
            '<div class="progress sm mt-2"><div class="progress-fill ' + (g.gap < -120 ? 'rose' : g.gap < 0 ? 'amber' : 'green') + '" style="width:' + pct + '%"></div></div>' +
          '</div>';
        }).join('') +
        '</div>'
      ) : '<div class="empty-state"><p>Tambahkan hasil Tryout untuk mendeteksi subtes prioritas secara otomatis.</p></div>',
      '  </div>',
      '</section>',

      // Target Pilihan 1-4 + Event Terdekat
      '<section class="grid grid-2">',
      '  <div class="card">',
      '    <div class="section-header">',
      '      <div><h2 class="section-title">' + I('star', 18) + ' Target Pilihan Saya (SNBT)</h2><p class="section-sub">' + validation.count + '/4 slot terisi &middot; ' + U.esc(validation.message) + '</p></div>',
      '      <button type="button" class="btn btn-ghost btn-xs" data-nav="ptn">Kelola &rarr;</button>',
      '    </div>',
      '    <div style="display:flex;flex-direction:column;gap:8px">',
      state.targetSlots.map((id, idx) => {
        const p = id ? state.ptns.find((x) => x.id === id) : null;
        if (!p) {
          return '<div class="chk-row" style="border-style:dashed;opacity:0.75"><span class="badge badge-muted">Pilihan ' + (idx + 1) + '</span><span class="text-sm text-muted">Slot kosong — pilih dari Eksplorasi Multi-PTN</span></div>';
        }
        return '<div class="chk-row">' +
          '<span class="badge badge-primary">Pilihan ' + (idx + 1) + '</span>' +
          '<div class="chk-content"><div class="chk-title">' + U.esc(p.ptn) + ' — ' + U.esc(p.prodi) + '</div><div class="text-xs text-muted">' + U.esc(p.jenjang) + ' &middot; ' + U.esc(p.rumpun) + ' &middot; ' + U.esc(p.provinsi) + '</div></div>' +
          '<span class="badge ' + (p.jenjang === 'S1' ? 'badge-info' : 'badge-purple') + '">' + U.esc(p.jenjang) + '</span>' +
        '</div>';
      }).join(''),
      '    </div>',
      '    <div class="mt-3"><span class="badge ' + (validation.valid ? 'badge-success' : 'badge-danger') + '">' + I(validation.valid ? 'checkCircle' : 'alertTriangle', 13) + ' ' + (validation.valid ? 'Kombinasi Valid' : 'Perlu Penyesuaian') + '</span></div>',
      '  </div>',

      '  <div class="card">',
      '    <div class="section-header">',
      '      <div><h2 class="section-title">' + I('calendarClock', 18) + ' Agenda Resmi Terdekat</h2><p class="section-sub">Batas waktu harian SNPMB pukul 15.00 WIB</p></div>',
      '      <button type="button" class="btn btn-ghost btn-xs" data-nav="timeline">Semua Jadwal &rarr;</button>',
      '    </div>',
      '    <div class="timeline-list">',
      upcomingEvents.map((ev) => {
        const isSNBT = ev.category === 'SNBT';
        return '<div class="timeline-item ' + (isSNBT ? 'snbt' : '') + '" style="grid-template-columns:130px 1fr auto">' +
          '<div><div class="tl-date text-xs">' + U.formatDateRangeID(ev.start, ev.end) + '</div><div class="tl-cutoff">' + U.esc(ev.cutoff) + '</div></div>' +
          '<div><div class="tl-title text-sm">' + U.esc(ev.title) + '</div></div>' +
          '<span class="badge ' + (isSNBT ? 'badge-info' : 'badge-primary') + '">' + ev.category + '</span>' +
        '</div>';
      }).join(''),
      '    </div>',
      '  </div>',
      '</section>'
    ].join('');

    // Render chart
    C.renderTrendLineChart(
      container.querySelector('#dash-trend-chart'),
      sortedTO,
      targetAvg,
      activePtn ? activePtn.ptn : 'PTN'
    );

    // Quick nav buttons
    container.querySelectorAll('[data-nav]').forEach((btn) => {
      btn.addEventListener('click', () => ctx.navigate(btn.getAttribute('data-nav')));
    });
  }

  /* -------------------------------------------------------------------
   * 2. EKSPLORASI & PERBANDINGAN MULTI-PTN
   * ------------------------------------------------------------------- */
  function renderPTNExplorer(container, ctx) {
    const state = ctx.state;
    const ptns = state.ptns;

    // Distinct options untuk dropdown filter
    const unique = (arr) => Array.from(new Set(arr.filter(Boolean))).sort();
    const ptnOptions = unique(ptns.map((p) => p.ptn));
    const provOptions = unique(ptns.map((p) => p.provinsi));

    // Apply filters
    const q = ptnFilter.search.trim().toLowerCase();
    const filtered = ptns.filter((p) => {
      if (q) {
        const hay = [p.ptn, p.ptnFull, p.prodi, p.provinsi, p.mapelPendukung, p.jalurMandiri].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (ptnFilter.ptn && p.ptn !== ptnFilter.ptn) return false;
      if (ptnFilter.rumpun && p.rumpun !== ptnFilter.rumpun) return false;
      if (ptnFilter.jenjang && p.jenjang !== ptnFilter.jenjang) return false;
      if (ptnFilter.provinsi && p.provinsi !== ptnFilter.provinsi) return false;
      if (ptnFilter.keketatan) {
        const lvl = U.getKeketatanLevel(U.getKeketatan(p)).key;
        if (lvl !== ptnFilter.keketatan) return false;
      }
      return true;
    });

    const validation = U.validateSNBTSlots(state.targetSlots, ptns);
    const compareList = state.compareIds.map((id) => ptns.find((p) => p.id === id)).filter(Boolean);

    // Cari keketatan terketat & terlonggar di compare table
    const cmpKeketatan = compareList.map((p) => U.getKeketatan(p)).filter((v) => v !== null);
    const minPct = cmpKeketatan.length >= 2 ? Math.min.apply(null, cmpKeketatan) : null;
    const maxPct = cmpKeketatan.length >= 2 ? Math.max.apply(null, cmpKeketatan) : null;

    container.innerHTML = [
      '<div class="view-header">',
      '  <div>',
      '    <h1 class="view-title">Eksplorasi &amp; Perbandingan Multi-PTN</h1>',
      '    <p class="view-desc">Tambahkan prodi incaran dari PTN mana pun, susun hingga 4 pilihan SNBT, dan bandingkan berdampingan.</p>',
      '  </div>',
      '  <div class="flex flex-wrap gap-2">',
      '    <button type="button" class="btn btn-primary" id="btn-add-ptn">' + I('plus', 16) + ' Tambah PTN / Prodi Baru</button>',
      '  </div>',
      '</div>',

      // Panel Target Pilihan Saya (4 Slot SNBT)
      '<section class="card">',
      '  <div class="section-header">',
      '    <div>',
      '      <h2 class="section-title">' + I('star', 18) + ' Target Pilihan Saya (Maks. 4 Slot SNBT)</h2>',
      '      <p class="section-sub">Urutan Pilihan 1&ndash;4 menentukan prioritas seleksi. Kombinasi S1 dan D3/D4 divalidasi otomatis.</p>',
      '    </div>',
      '    <span class="badge ' + (validation.valid ? 'badge-success' : 'badge-danger') + '">' + I(validation.valid ? 'checkCircle' : 'alertTriangle', 13) + ' ' + validation.akademik + ' S1 &middot; ' + validation.d4 + ' D4 &middot; ' + validation.d3 + ' D3</span>',
      '  </div>',
      '  <div class="alert ' + (validation.valid ? (validation.status === 'empty' ? 'alert-info' : 'alert-success') : 'alert-danger') + ' mb-3">',
      '    <span class="alert-icon">' + I(validation.valid ? 'info' : 'alertTriangle', 17) + '</span>',
      '    <div><strong>' + (validation.valid ? 'Status Kombinasi SNBT:' : 'Peringatan Validasi SNBT:') + '</strong> ' + U.esc(validation.message) + '</div>',
      '  </div>',
      '  <div class="slots-grid">',
      state.targetSlots.map((id, idx) => {
        const p = id ? ptns.find((x) => x.id === id) : null;
        if (!p) {
          return '<div class="slot-card">' +
            '<div class="slot-num"><span>Pilihan ' + (idx + 1) + '</span><span class="badge badge-muted">Kosong</span></div>' +
            '<div class="text-xs text-muted" style="margin:auto 0">Klik tombol "Pilih" pada kartu prodi di bawah untuk mengisi slot ini.</div>' +
          '</div>';
        }
        return '<div class="slot-card filled">' +
          '<div class="slot-num"><span>Pilihan ' + (idx + 1) + '</span><span class="badge ' + (p.jenjang === 'S1' ? 'badge-info' : 'badge-purple') + '">' + U.esc(p.jenjang) + '</span></div>' +
          '<div><div class="slot-ptn">' + U.esc(p.ptn) + '</div><div class="slot-prodi">' + U.esc(p.prodi) + '</div><div class="text-xs text-muted mt-2">' + U.esc(p.rumpun) + ' &middot; ' + U.esc(p.provinsi) + '</div></div>' +
          '<div class="slot-actions">' +
            (idx > 0 ? '<button type="button" class="btn btn-ghost btn-xs" data-slot-move="' + idx + ':-1" title="Naikkan prioritas">' + I('arrowUp', 13) + '</button>' : '') +
            (idx < 3 ? '<button type="button" class="btn btn-ghost btn-xs" data-slot-move="' + idx + ':1" title="Turunkan prioritas">' + I('arrowDown', 13) + '</button>' : '') +
            '<button type="button" class="btn btn-danger btn-xs" data-slot-clear="' + idx + '" title="Kosongkan slot">' + I('x', 13) + ' Hapus</button>' +
          '</div>' +
        '</div>';
      }).join(''),
      '  </div>',
      '</section>',

      // Tabel Perbandingan Side-by-Side
      '<section class="card">',
      '  <div class="section-header">',
      '    <div>',
      '      <h2 class="section-title">' + I('columns', 18) + ' Perbandingan Side-by-Side (' + compareList.length + '/3)</h2>',
      '      <p class="section-sub">Pilih 2&ndash;3 PTN/prodi dari katalog di bawah menggunakan tombol "Bandingkan".</p>',
      '    </div>',
      compareList.length ? '    <button type="button" class="btn btn-ghost btn-xs" id="btn-clear-compare">Bersihkan Pilihan</button>' : '',
      '  </div>',
      compareList.length >= 2 ? (
        '<div class="table-wrap"><table class="compare-table"><thead><tr><th>Aspek Perbandingan</th>' +
        compareList.map((p) => '<th><div class="ptn-tag">' + U.esc(p.ptn) + '</div><div>' + U.esc(p.prodi) + '</div><button type="button" class="btn btn-ghost btn-xs mt-2" data-toggle-compare="' + p.id + '">Keluarkan</button></th>').join('') +
        '</tr></thead><tbody>' +
        compareRow('Jenjang / Rumpun', compareList, (p) => '<span class="badge ' + (p.jenjang === 'S1' ? 'badge-info' : 'badge-purple') + '">' + U.esc(p.jenjang) + '</span> ' + U.esc(p.rumpun)) +
        compareRow('Provinsi', compareList, (p) => U.esc(p.provinsi || '-')) +
        compareRow('Kuota SNBP', compareList, (p) => p.kuotaSNBP ? '<strong>' + p.kuotaSNBP + '</strong>' : '<span class="text-muted">Belum diisi</span>') +
        compareRow('Kuota SNBT', compareList, (p) => p.kuotaSNBT ? '<strong>' + p.kuotaSNBT + '</strong>' : '<span class="text-muted">Belum diisi</span>') +
        compareRow('Peminat', compareList, (p) => p.peminat ? Number(p.peminat).toLocaleString('id-ID') : '<span class="text-muted">Belum diisi</span>') +
        '<tr><td>Keketatan (%)</td>' + compareList.map((p) => {
          const pct = U.getKeketatan(p);
          const lvl = U.getKeketatanLevel(pct);
          const cls = pct !== null && minPct !== null && minPct !== maxPct ? (pct === minPct ? 'tight-cell' : pct === maxPct ? 'best-cell' : '') : '';
          return '<td class="' + cls + '">' + (pct !== null ? '<strong>' + pct.toFixed(2) + '%</strong> <span class="badge ' + lvl.cls + '">' + lvl.label + '</span>' : '<span class="text-muted">Belum diisi</span>') + '</td>';
        }).join('') + '</tr>' +
        compareRow('Mapel Pendukung SNBP', compareList, (p) => U.esc(p.mapelPendukung || '-')) +
        compareRow('Rentang UKT', compareList, (p) => U.esc(p.uktRange || '-')) +
        compareRow('IPI / Jalur Mandiri', compareList, (p) => '<div>' + U.esc(p.jalurMandiri || '-') + '</div><div class="text-xs text-muted">' + U.esc(p.ipiRange || '') + '</div>') +
        compareRow('Syarat Khusus', compareList, (p) => U.esc(p.syaratKhusus || '-')) +
        compareRow('Target Skor (Estimasi)', compareList, (p) => {
          const t = state.targetScores[p.id];
          return t ? '<strong>' + U.formatScore(U.calcSubtestAverage(t), 0) + '</strong> <span class="text-xs text-muted">(non-resmi)</span>' : '<span class="text-muted">Belum diset</span>';
        }) +
        compareRow('Portal Resmi PMB', compareList, (p) => {
          const href = U.safeUrl(p.portalPMB);
          return href ? '<a href="' + U.esc(href) + '" target="_blank" rel="noopener noreferrer">' + U.esc(href.replace(/^https?:\/\//, '')) + ' ' + I('externalLink', 12) + '</a>' : '-';
        }) +
        '</tbody></table></div>'
      ) : '<div class="empty-state" style="padding:20px"><p>Pilih minimal <strong>2 prodi</strong> (maks. 3) dari daftar katalog di bawah untuk menampilkan tabel perbandingan berdampingan.</p></div>',
      '</section>',

      // Search & Filter Bar
      '<section class="card">',
      '  <div class="section-header">',
      '    <div><h2 class="section-title">' + I('filter', 18) + ' Katalog PTN &amp; Program Studi</h2><p class="section-sub">Menampilkan ' + filtered.length + ' dari ' + ptns.length + ' entri. Data template dapat diedit atau dihapus kapan saja.</p></div>',
      '    <button type="button" class="btn btn-ghost btn-xs" id="btn-reset-ptn-filter">Reset Filter</button>',
      '  </div>',
      '  <div class="filter-bar mb-3">',
      '    <div class="input-icon-wrap">' + I('search', 16) + '<input type="search" class="input" id="f-ptn-search" placeholder="Cari PTN, prodi, mapel..." value="' + U.esc(ptnFilter.search) + '"></div>',
      '    <select class="select" id="f-ptn-ptn" aria-label="Filter PTN"><option value="">Semua PTN</option>' + ptnOptions.map((o) => '<option value="' + U.esc(o) + '"' + (ptnFilter.ptn === o ? ' selected' : '') + '>' + U.esc(o) + '</option>').join('') + '</select>',
      '    <select class="select" id="f-ptn-rumpun" aria-label="Filter Rumpun"><option value="">Semua Rumpun</option>' + ['Saintek', 'Soshum', 'Vokasi'].map((o) => '<option value="' + o + '"' + (ptnFilter.rumpun === o ? ' selected' : '') + '>' + o + '</option>').join('') + '</select>',
      '    <select class="select" id="f-ptn-jenjang" aria-label="Filter Jenjang"><option value="">Semua Jenjang</option>' + ['S1', 'D4', 'D3'].map((o) => '<option value="' + o + '"' + (ptnFilter.jenjang === o ? ' selected' : '') + '>' + o + '</option>').join('') + '</select>',
      '    <select class="select" id="f-ptn-prov" aria-label="Filter Provinsi"><option value="">Semua Provinsi</option>' + provOptions.map((o) => '<option value="' + U.esc(o) + '"' + (ptnFilter.provinsi === o ? ' selected' : '') + '>' + U.esc(o) + '</option>').join('') + '</select>',
      '    <select class="select" id="f-ptn-ketat" aria-label="Filter Tingkat Keketatan"><option value="">Semua Keketatan</option>' +
             '<option value="sangat-ketat"' + (ptnFilter.keketatan === 'sangat-ketat' ? ' selected' : '') + '>Sangat Ketat (&lt;5%)</option>' +
             '<option value="ketat"' + (ptnFilter.keketatan === 'ketat' ? ' selected' : '') + '>Ketat (5–10%)</option>' +
             '<option value="sedang"' + (ptnFilter.keketatan === 'sedang' ? ' selected' : '') + '>Sedang (10–20%)</option>' +
             '<option value="moderat"' + (ptnFilter.keketatan === 'moderat' ? ' selected' : '') + '>Moderat (&gt;20%)</option>' +
             '<option value="unknown"' + (ptnFilter.keketatan === 'unknown' ? ' selected' : '') + '>Belum Diisi</option>' +
      '    </select>',
      '  </div>',

      filtered.length ? (
        '<div class="grid grid-auto">' +
        filtered.map((p) => {
          const pct = U.getKeketatan(p);
          const lvl = U.getKeketatanLevel(pct);
          const slotIdx = state.targetSlots.indexOf(p.id);
          const inCompare = state.compareIds.indexOf(p.id) !== -1;
          const href = U.safeUrl(p.portalPMB);

          return '<article class="ptn-card' + (inCompare ? ' selected-compare' : '') + '">' +
            '<div class="ptn-card-head">' +
              '<div><div class="ptn-tag">' + U.esc(p.ptn) + (p.ptnFull ? ' &middot; ' + U.esc(p.ptnFull) : '') + '</div><div class="ptn-prodi">' + U.esc(p.prodi) + '</div></div>' +
              '<span class="badge ' + lvl.cls + '">' + (pct !== null ? pct.toFixed(1) + '%' : lvl.label) + '</span>' +
            '</div>' +
            '<div class="ptn-meta-row">' +
              '<span class="badge ' + (p.jenjang === 'S1' ? 'badge-info' : 'badge-purple') + '">' + U.esc(p.jenjang) + '</span>' +
              '<span class="badge badge-muted">' + U.esc(p.rumpun) + '</span>' +
              '<span class="badge badge-muted">' + U.esc(p.provinsi || '-') + '</span>' +
              (p.isTemplate ? '<span class="badge badge-warning">Template</span>' : '<span class="badge badge-success">Data 2026</span>') +
            '</div>' +
            '<div class="ptn-stats-mini">' +
              '<div class="psm-item"><div class="psm-label">Kuota SNBP</div><div class="psm-val">' + (p.kuotaSNBP || '-') + '</div></div>' +
              '<div class="psm-item"><div class="psm-label">Kuota SNBT</div><div class="psm-val">' + (p.kuotaSNBT || '-') + '</div></div>' +
              '<div class="psm-item"><div class="psm-label">Peminat</div><div class="psm-val">' + (p.peminat ? Number(p.peminat).toLocaleString('id-ID') : '-') + '</div></div>' +
            '</div>' +
            '<div class="ptn-details">' +
              '<div><strong>Mapel SNBP:</strong> ' + U.esc(p.mapelPendukung || '-') + '</div>' +
              '<div><strong>UKT:</strong> ' + U.esc(p.uktRange || '-') + '</div>' +
              '<div><strong>Mandiri:</strong> ' + U.esc(p.jalurMandiri || '-') + '</div>' +
              (href ? '<div><strong>Portal:</strong> <a href="' + U.esc(href) + '" target="_blank" rel="noopener noreferrer">' + U.esc(href.replace(/^https?:\/\//, '')) + ' ' + I('externalLink', 11) + '</a></div>' : '') +
            '</div>' +
            '<div class="ptn-card-foot">' +
              '<div class="flex gap-2 flex-wrap">' +
                '<button type="button" class="btn ' + (slotIdx >= 0 ? 'btn-success' : 'btn-primary') + ' btn-xs" data-assign-slot="' + p.id + '">' + (slotIdx >= 0 ? I('check', 13) + ' Pilihan ' + (slotIdx + 1) : I('star', 13) + ' Pilih') + '</button>' +
                '<button type="button" class="btn ' + (inCompare ? 'btn-secondary' : 'btn-ghost') + ' btn-xs" data-toggle-compare="' + p.id + '">' + I('columns', 13) + (inCompare ? ' Dibandingkan' : ' Bandingkan') + '</button>' +
              '</div>' +
              '<div class="flex gap-2">' +
                '<button type="button" class="btn-icon" style="width:30px;height:30px" data-edit-ptn="' + p.id + '" title="Edit PTN/Prodi" aria-label="Edit">' + I('edit', 14) + '</button>' +
                '<button type="button" class="btn-icon" style="width:30px;height:30px;color:var(--danger-text)" data-del-ptn="' + p.id + '" title="Hapus PTN/Prodi" aria-label="Hapus">' + I('trash', 14) + '</button>' +
              '</div>' +
            '</div>' +
          '</article>';
        }).join('') +
        '</div>'
      ) : '<div class="empty-state"><h4>Tidak ada PTN/prodi yang cocok</h4><p>Coba ubah filter pencarian atau tambahkan jurusan incaran baru.</p><button type="button" class="btn btn-primary btn-sm" id="btn-add-ptn-empty">' + I('plus', 15) + ' Tambah PTN/Prodi Baru</button></div>',
      '</section>'
    ].join('');

    // Events: Add PTN
    const openAdd = () => openPTNModal(null, ctx);
    container.querySelector('#btn-add-ptn').addEventListener('click', openAdd);
    const addEmpty = container.querySelector('#btn-add-ptn-empty');
    if (addEmpty) addEmpty.addEventListener('click', openAdd);

    // Events: Filter controls
    const searchEl = container.querySelector('#f-ptn-search');
    searchEl.addEventListener('input', () => {
      ptnFilter.search = searchEl.value;
      const cursor = searchEl.selectionStart;
      ctx.rerender();
      const ns = container.querySelector('#f-ptn-search');
      if (ns) {
        ns.focus();
        try { ns.setSelectionRange(cursor, cursor); } catch (_) {}
      }
    });
    const bindSel = (sel, key) => {
      container.querySelector(sel).addEventListener('change', (e) => {
        ptnFilter[key] = e.target.value;
        ctx.rerender();
      });
    };
    bindSel('#f-ptn-ptn', 'ptn');
    bindSel('#f-ptn-rumpun', 'rumpun');
    bindSel('#f-ptn-jenjang', 'jenjang');
    bindSel('#f-ptn-prov', 'provinsi');
    bindSel('#f-ptn-ketat', 'keketatan');

    container.querySelector('#btn-reset-ptn-filter').addEventListener('click', () => {
      Object.keys(ptnFilter).forEach((k) => { ptnFilter[k] = ''; });
      ctx.rerender();
    });

    // Clear compare
    const clearCmp = container.querySelector('#btn-clear-compare');
    if (clearCmp) clearCmp.addEventListener('click', () => {
      state.compareIds = [];
      ctx.persist();
      ctx.rerender();
    });

    // Slot move / clear
    container.querySelectorAll('[data-slot-move]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const parts = btn.getAttribute('data-slot-move').split(':').map(Number);
        const i = parts[0], j = i + parts[1];
        if (j < 0 || j > 3) return;
        const tmp = state.targetSlots[i];
        state.targetSlots[i] = state.targetSlots[j];
        state.targetSlots[j] = tmp;
        ctx.persist();
        ctx.rerender();
      });
    });
    container.querySelectorAll('[data-slot-clear]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-slot-clear'));
        state.targetSlots[idx] = null;
        ctx.persist();
        U.toast('Slot Pilihan ' + (idx + 1) + ' dikosongkan.', 'info');
        ctx.rerender();
      });
    });

    // Assign PTN to slot modal
    container.querySelectorAll('[data-assign-slot]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-assign-slot');
        const p = state.ptns.find((x) => x.id === id);
        if (!p) return;
        openSlotAssignModal(p, ctx);
      });
    });

    // Toggle compare
    container.querySelectorAll('[data-toggle-compare]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-toggle-compare');
        const idx = state.compareIds.indexOf(id);
        if (idx >= 0) {
          state.compareIds.splice(idx, 1);
        } else {
          if (state.compareIds.length >= 3) {
            U.toast('Maksimal 3 PTN/prodi untuk perbandingan berdampingan.', 'warning');
            return;
          }
          state.compareIds.push(id);
        }
        ctx.persist();
        ctx.rerender();
      });
    });

    // Edit & delete PTN
    container.querySelectorAll('[data-edit-ptn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = state.ptns.find((x) => x.id === btn.getAttribute('data-edit-ptn'));
        if (p) openPTNModal(p, ctx);
      });
    });
    container.querySelectorAll('[data-del-ptn]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-del-ptn');
        const p = state.ptns.find((x) => x.id === id);
        if (!p) return;
        U.openModal({
          title: 'Hapus PTN / Prodi?',
          size: 'sm',
          body: '<p class="text-sm">Yakin ingin menghapus <strong>' + U.esc(p.ptn) + ' — ' + U.esc(p.prodi) + '</strong> dari daftar? Slot pilihan &amp; perbandingan yang memakai prodi ini akan ikut dikosongkan.</p>',
          footer: '<button type="button" class="btn btn-ghost" id="m-cancel">Batal</button><button type="button" class="btn btn-danger" id="m-confirm">Ya, Hapus</button>',
          onMount: (el, close) => {
            el.querySelector('#m-cancel').addEventListener('click', close);
            el.querySelector('#m-confirm').addEventListener('click', () => {
              state.ptns = state.ptns.filter((x) => x.id !== id);
              state.targetSlots = state.targetSlots.map((sid) => sid === id ? null : sid);
              state.compareIds = state.compareIds.filter((cid) => cid !== id);
              if (state.activeTargetPtnId === id) {
                state.activeTargetPtnId = state.ptns[0] ? state.ptns[0].id : null;
              }
              ctx.persist();
              close();
              U.toast('Data PTN/prodi berhasil dihapus.', 'success');
              ctx.rerender();
            });
          }
        });
      });
    });
  }

  function compareRow(label, list, renderer) {
    return '<tr><td>' + U.esc(label) + '</td>' + list.map((p) => '<td>' + renderer(p) + '</td>').join('') + '</tr>';
  }

  function openSlotAssignModal(ptn, ctx) {
    const state = ctx.state;
    const currentIdx = state.targetSlots.indexOf(ptn.id);
    U.openModal({
      title: 'Pilih Slot Target SNBT',
      subtitle: ptn.ptn + ' — ' + ptn.prodi + ' (' + ptn.jenjang + ')',
      size: 'sm',
      body: '<p class="text-sm text-muted">Pilih posisi prioritas (Pilihan 1&ndash;4). Jika slot sudah terisi, prodi lama akan digantikan.</p>' +
        '<div style="display:flex;flex-direction:column;gap:8px">' +
        state.targetSlots.map((sid, idx) => {
          const cur = sid ? state.ptns.find((x) => x.id === sid) : null;
          return '<button type="button" class="btn ' + (currentIdx === idx ? 'btn-primary' : 'btn-secondary') + '" style="justify-content:space-between" data-pick-slot="' + idx + '">' +
            '<span><strong>Pilihan ' + (idx + 1) + '</strong></span>' +
            '<span class="text-xs" style="opacity:0.85">' + (cur ? U.esc(cur.ptn + ' - ' + cur.prodi.slice(0, 22)) : 'Slot kosong') + '</span>' +
          '</button>';
        }).join('') +
        (currentIdx >= 0 ? '<button type="button" class="btn btn-danger mt-2" id="btn-remove-slot">Keluarkan dari Target Pilihan</button>' : '') +
        '</div>',
      onMount: (el, close) => {
        el.querySelectorAll('[data-pick-slot]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const idx = Number(btn.getAttribute('data-pick-slot'));
            // Remove duplicate if already in another slot
            state.targetSlots = state.targetSlots.map((sid) => sid === ptn.id ? null : sid);
            state.targetSlots[idx] = ptn.id;
            ctx.persist();
            const v = U.validateSNBTSlots(state.targetSlots, state.ptns);
            close();
            U.toast(v.valid ? 'Disimpan di Pilihan ' + (idx + 1) + '. Kombinasi valid!' : 'Disimpan di Pilihan ' + (idx + 1) + '. Cek validasi kombinasi SNBT!', v.valid ? 'success' : 'warning');
            ctx.rerender();
          });
        });
        const rem = el.querySelector('#btn-remove-slot');
        if (rem) rem.addEventListener('click', () => {
          state.targetSlots = state.targetSlots.map((sid) => sid === ptn.id ? null : sid);
          ctx.persist();
          close();
          U.toast('Prodi dikeluarkan dari Target Pilihan.', 'info');
          ctx.rerender();
        });
      }
    });
  }

  function openPTNModal(existing, ctx) {
    const p = existing || {
      ptn: '', ptnFull: '', prodi: '', rumpun: 'Saintek', jenjang: 'S1', provinsi: '',
      kuotaSNBP: '', kuotaSNBT: '', peminat: '', keketatanManual: '',
      mapelPendukung: '', uktRange: '', ipiRange: '', jalurMandiri: '', portalPMB: '', syaratKhusus: ''
    };
    U.openModal({
      title: existing ? 'Edit PTN / Program Studi' : 'Tambah PTN / Program Studi Baru',
      subtitle: 'Masukkan data incaran sendiri. Keketatan (%) dihitung otomatis dari Kuota SNBP ÷ Peminat.',
      size: 'lg',
      body: [
        '<form id="ptn-form" class="form-grid">',
        '  <div class="field"><label for="p-ptn">Singkatan PTN *</label><input class="input" id="p-ptn" required placeholder="cth: UI, ITB, UGM, ITS" value="' + U.esc(p.ptn) + '"></div>',
        '  <div class="field"><label for="p-ptnFull">Nama Lengkap PTN</label><input class="input" id="p-ptnFull" placeholder="cth: Universitas Indonesia" value="' + U.esc(p.ptnFull) + '"></div>',
        '  <div class="field span-2"><label for="p-prodi">Nama Program Studi *</label><input class="input" id="p-prodi" required placeholder="cth: Teknik Informatika / Kedokteran" value="' + U.esc(p.prodi) + '"></div>',
        '  <div class="field"><label for="p-rumpun">Rumpun *</label><select class="select" id="p-rumpun">' + ['Saintek', 'Soshum', 'Vokasi'].map((r) => '<option value="' + r + '"' + (p.rumpun === r ? ' selected' : '') + '>' + r + '</option>').join('') + '</select></div>',
        '  <div class="field"><label for="p-jenjang">Jenjang *</label><select class="select" id="p-jenjang">' + ['S1', 'D4', 'D3'].map((j) => '<option value="' + j + '"' + (p.jenjang === j ? ' selected' : '') + '>' + j + '</option>').join('') + '</select></div>',
        '  <div class="field"><label for="p-prov">Provinsi *</label><input class="input" id="p-prov" required placeholder="cth: Jawa Barat, DKI Jakarta" value="' + U.esc(p.provinsi) + '"></div>',
        '  <div class="field"><label for="p-mapel">Mapel Pendukung SNBP</label><input class="input" id="p-mapel" placeholder="cth: Biologi, Kimia" value="' + U.esc(p.mapelPendukung) + '"></div>',
        '  <div class="field"><label for="p-ksnbp">Kuota SNBP</label><input class="input" type="number" min="0" id="p-ksnbp" placeholder="cth: 60" value="' + (p.kuotaSNBP ?? '') + '"></div>',
        '  <div class="field"><label for="p-ksnbt">Kuota SNBT</label><input class="input" type="number" min="0" id="p-ksnbt" placeholder="cth: 90" value="' + (p.kuotaSNBT ?? '') + '"></div>',
        '  <div class="field"><label for="p-peminat">Jumlah Peminat</label><input class="input" type="number" min="0" id="p-peminat" placeholder="cth: 1943" value="' + (p.peminat ?? '') + '"></div>',
        '  <div class="field"><label for="p-ketat">Keketatan Manual (%) <span class="text-muted">(opsional)</span></label><input class="input" type="number" min="0" max="100" step="0.01" id="p-ketat" placeholder="Otomatis jika dikosongkan" value="' + (p.keketatanManual ?? '') + '"></div>',
        '  <div class="field"><label for="p-ukt">Rentang UKT</label><input class="input" id="p-ukt" placeholder="cth: Rp500rb – Rp20jt/smt" value="' + U.esc(p.uktRange) + '"></div>',
        '  <div class="field"><label for="p-ipi">IPI (Uang Pangkal Mandiri)</label><input class="input" id="p-ipi" placeholder="cth: Rp0 – Rp50jt (cek portal)" value="' + U.esc(p.ipiRange) + '"></div>',
        '  <div class="field"><label for="p-mandiri">Jalur Mandiri PTN</label><input class="input" id="p-mandiri" placeholder="cth: SIMAK UI, UM UGM" value="' + U.esc(p.jalurMandiri) + '"></div>',
        '  <div class="field"><label for="p-portal">Portal Resmi PMB (URL)</label><input class="input" id="p-portal" placeholder="https://penerimaan.ui.ac.id" value="' + U.esc(p.portalPMB) + '"></div>',
        '  <div class="field span-2"><label for="p-syarat">Syarat Khusus Prodi / Catatan</label><textarea class="textarea" id="p-syarat" placeholder="cth: Tidak buta warna, tes kesehatan, portofolio seni/olahraga">' + U.esc(p.syaratKhusus) + '</textarea></div>',
        '</form>'
      ].join(''),
      footer: '<button type="button" class="btn btn-ghost" id="m-cancel">Batal</button><button type="submit" form="ptn-form" class="btn btn-primary">' + I('save', 15) + ' Simpan Data</button>',
      onMount: (el, close) => {
        el.querySelector('#m-cancel').addEventListener('click', close);
        el.querySelector('#ptn-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const numOrNull = (val) => val === '' || val === null ? null : Number(val);
          const item = {
            id: existing ? existing.id : U.uid('ptn'),
            ptn: el.querySelector('#p-ptn').value.trim(),
            ptnFull: el.querySelector('#p-ptnFull').value.trim(),
            prodi: el.querySelector('#p-prodi').value.trim(),
            rumpun: el.querySelector('#p-rumpun').value,
            jenjang: el.querySelector('#p-jenjang').value,
            provinsi: el.querySelector('#p-prov').value.trim(),
            mapelPendukung: el.querySelector('#p-mapel').value.trim(),
            kuotaSNBP: numOrNull(el.querySelector('#p-ksnbp').value),
            kuotaSNBT: numOrNull(el.querySelector('#p-ksnbt').value),
            peminat: numOrNull(el.querySelector('#p-peminat').value),
            keketatanManual: numOrNull(el.querySelector('#p-ketat').value),
            uktRange: el.querySelector('#p-ukt').value.trim(),
            ipiRange: el.querySelector('#p-ipi').value.trim(),
            jalurMandiri: el.querySelector('#p-mandiri').value.trim(),
            portalPMB: el.querySelector('#p-portal').value.trim(),
            syaratKhusus: el.querySelector('#p-syarat').value.trim(),
            isTemplate: false
          };
          if (!item.ptn || !item.prodi || !item.provinsi) {
            U.toast('Singkatan PTN, Prodi, dan Provinsi wajib diisi.', 'warning');
            return;
          }
          if (existing) {
            const idx = ctx.state.ptns.findIndex((x) => x.id === existing.id);
            if (idx >= 0) ctx.state.ptns[idx] = item;
            U.toast('Data PTN/prodi diperbarui.', 'success');
          } else {
            ctx.state.ptns.unshift(item);
            U.toast('PTN/prodi baru ditambahkan!', 'success');
          }
          ctx.persist();
          close();
          ctx.rerender();
        });
      }
    });
  }

  global.RoadmapViewsCore = { renderDashboard, renderPTNExplorer };
})(window);
