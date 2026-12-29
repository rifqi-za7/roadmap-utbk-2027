/* =====================================================================
 * views-score.js — Linimasa SNPMB 2027 + Target Nilai, Tryout & Error Log
 * ===================================================================== */
(function (global) {
  'use strict';

  const D = global.RoadmapData;
  const U = global.RoadmapUtils;
  const I = global.RoadmapIcons.icon;
  const C = global.RoadmapCharts;

  let timelineTab = 'snbp'; // 'snbp' | 'snbt' | 'mandiri'
  let subtestChartMode = 'radar'; // 'radar' | 'bar'
  let selectedTryoutId = null;

  /* -------------------------------------------------------------------
   * 1. LINIMASA, COUNTDOWN & EVENT PENTING
   * ------------------------------------------------------------------- */
  function renderTimeline(container, ctx) {
    const state = ctx.state;
    const cd = U.calcCountdown('2027-04-20T00:00:00+07:00');
    const pad = (n) => String(n).padStart(2, '0');

    const secondary = [
      { label: 'Pengumuman Kuota Sekolah', iso: '2026-12-29T00:00:00+07:00', dateText: '29 Des 2026', badge: 'SNBP' },
      { label: 'Pendaftaran SNBP Dibuka', iso: '2027-02-02T00:00:00+07:00', dateText: '2 Feb 2027', badge: 'SNBP' },
      { label: 'Pengumuman Hasil SNBT', iso: '2027-06-01T15:00:00+07:00', dateText: '1 Jun 2027', badge: 'SNBT' }
    ];

    container.innerHTML = [
      '<div class="view-header">',
      '  <div>',
      '    <h1 class="view-title">Linimasa, Countdown &amp; Event Penting</h1>',
      '    <p class="view-desc">Seluruh jadwal resmi SNBP &amp; UTBK-SNBT 2027 (batas harian pukul 15.00 WIB) serta jadwal Jalur Mandiri PTN.</p>',
      '  </div>',
      '  <button type="button" class="btn btn-primary" id="btn-add-mandiri">' + I('plus', 16) + ' Tambah Jadwal Mandiri</button>',
      '</div>',

      // Countdown Utama + 3 Sekunder
      '<section class="hero-card">',
      '  <div>',
      '    <div class="hero-eyebrow">' + I('clock', 14) + ' Hitung Mundur Real-Time</div>',
      '    <h2 class="hero-title">Pelaksanaan UTBK-SNBT 2027</h2>',
      '    <p class="hero-desc">20 &ndash; 29 April 2027 (1 gelombang, 10 hari pelaksanaan, 2 sesi per hari). Total 160 soal dalam 195 menit.</p>',
      '  </div>',
      '  <div class="countdown-grid">',
      '    <div class="cd-box"><div class="cd-num" id="tl-cd-d">' + cd.days + '</div><div class="cd-lbl">Hari</div></div>',
      '    <div class="cd-box"><div class="cd-num" id="tl-cd-h">' + pad(cd.hours) + '</div><div class="cd-lbl">Jam</div></div>',
      '    <div class="cd-box"><div class="cd-num" id="tl-cd-m">' + pad(cd.minutes) + '</div><div class="cd-lbl">Menit</div></div>',
      '    <div class="cd-box"><div class="cd-num" id="tl-cd-s">' + pad(cd.seconds) + '</div><div class="cd-lbl">Detik</div></div>',
      '  </div>',
      '</section>',

      '<section class="grid grid-3">',
      secondary.map((s) => {
        const scd = U.calcCountdown(s.iso);
        return '<div class="stat-card">' +
          '<div><div class="stat-label">' + U.esc(s.label) + '</div><div class="stat-value">' + (scd.done ? 'Hari Ini / Lewat' : scd.days + ' hari') + '</div><div class="stat-foot">' + U.esc(s.dateText) + '</div></div>' +
          '<span class="badge ' + (s.badge === 'SNBT' ? 'badge-info' : 'badge-primary') + '">' + s.badge + '</span>' +
        '</div>';
      }).join(''),
      '</section>',

      // Warning Lulus SNBP
      '<div class="alert alert-warning">',
      '  <span class="alert-icon">' + I('alertTriangle', 18) + '</span>',
      '  <div><div class="alert-title">Peringatan Sistem: Aturan Penguncian SNBP</div>Siswa yang dinyatakan <strong>lulus SNBP 2027</strong> (pengumuman 30 Maret 2027) otomatis terkunci dan tidak dapat mendaftar UTBK-SNBT maupun jalur mandiri PTN mana pun. Pastikan pilihan SNBP benar-benar yang terbaik.</div>',
      '</div>',

      // Tabs Jadwal
      '<section class="card">',
      '  <div class="section-header">',
      '    <div class="tabs" role="tablist">',
      '      <button type="button" class="tab-btn' + (timelineTab === 'snbp' ? ' active' : '') + '" data-tltab="snbp">SNBP 2027 (' + D.OFFICIAL_SNBP_2027.length + ')</button>',
      '      <button type="button" class="tab-btn' + (timelineTab === 'snbt' ? ' active' : '') + '" data-tltab="snbt">UTBK-SNBT 2027 (' + D.OFFICIAL_SNBT_2027.length + ')</button>',
      '      <button type="button" class="tab-btn' + (timelineTab === 'mandiri' ? ' active' : '') + '" data-tltab="mandiri">Jalur Mandiri PTN (' + state.mandiri.length + ')</button>',
      '    </div>',
      '    <span class="text-xs text-muted">' + I('info', 13) + ' Semua jadwal resmi otomatis tersinkron ke Kalender Terpadu</span>',
      '  </div>',
      renderTimelineTabContent(state),
      '</section>'
    ].join('');

    container.querySelectorAll('[data-tltab]').forEach((b) => {
      b.addEventListener('click', () => {
        timelineTab = b.getAttribute('data-tltab');
        ctx.rerender();
      });
    });

    container.querySelector('#btn-add-mandiri').addEventListener('click', () => openMandiriModal(null, ctx));

    container.querySelectorAll('[data-edit-mandiri]').forEach((b) => {
      b.addEventListener('click', () => {
        const m = state.mandiri.find((x) => x.id === b.getAttribute('data-edit-mandiri'));
        if (m) openMandiriModal(m, ctx);
      });
    });
    container.querySelectorAll('[data-del-mandiri]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-del-mandiri');
        state.mandiri = state.mandiri.filter((x) => x.id !== id);
        ctx.persist();
        U.toast('Jadwal jalur mandiri dihapus.', 'info');
        ctx.rerender();
      });
    });
  }

  function renderTimelineTabContent(state) {
    if (timelineTab === 'snbp' || timelineTab === 'snbt') {
      const list = timelineTab === 'snbp' ? D.OFFICIAL_SNBP_2027 : D.OFFICIAL_SNBT_2027;
      return '<div class="timeline-list">' + list.map((ev) => {
        const st = U.eventStatus(ev.start, ev.end);
        const badgeCls = st.key === 'done' ? 'badge-muted' : st.key === 'active' ? 'badge-success' : 'badge-primary';
        return '<div class="timeline-item ' + (timelineTab === 'snbt' ? 'snbt ' : '') + st.key + '">' +
          '<div><div class="tl-date">' + U.formatDateRangeID(ev.start, ev.end) + '</div><div class="tl-cutoff">Batas: ' + U.esc(ev.cutoff) + '</div></div>' +
          '<div><div class="tl-title">' + U.esc(ev.title) + '</div><div class="tl-desc">' + U.esc(ev.desc) + '</div></div>' +
          '<span class="badge ' + badgeCls + '">' + st.label + '</span>' +
        '</div>';
      }).join('') + '</div>';
    }

    if (!state.mandiri.length) {
      return '<div class="empty-state"><h4>Belum ada jadwal Jalur Mandiri</h4><p>Tambahkan jadwal SIMAK UI, UM UGM, SM ITB, SM-IPB, atau kampus incaran lainnya.</p></div>';
    }
    return '<div class="timeline-list">' + state.mandiri.map((m) => {
      const href = U.safeUrl(m.portal);
      return '<div class="timeline-item mandiri">' +
        '<div><div class="tl-date">' + U.formatDateRangeID(m.pendaftaranMulai, m.pendaftaranSelesai) + '</div><div class="tl-cutoff">Ujian: ' + U.formatDateID(m.ujianTanggal, true) + ' &middot; Hasil: ' + U.formatDateID(m.pengumumanTanggal, true) + '</div></div>' +
        '<div>' +
          '<div class="flex items-center gap-2 flex-wrap"><span class="badge badge-purple">' + U.esc(m.ptn) + '</span><span class="tl-title">' + U.esc(m.namaJalur) + '</span><span class="badge badge-warning">' + U.esc(m.status || 'Estimasi') + '</span></div>' +
          '<div class="tl-desc">' + U.esc(m.catatan || '') + (href ? ' &middot; <a href="' + U.esc(href) + '" target="_blank" rel="noopener noreferrer">Portal PMB ' + I('externalLink', 11) + '</a>' : '') + '</div>' +
        '</div>' +
        '<div class="flex gap-2">' +
          '<button type="button" class="btn-icon" style="width:32px;height:32px" data-edit-mandiri="' + m.id + '" title="Edit">' + I('edit', 14) + '</button>' +
          '<button type="button" class="btn-icon" style="width:32px;height:32px;color:var(--danger-text)" data-del-mandiri="' + m.id + '" title="Hapus">' + I('trash', 14) + '</button>' +
        '</div>' +
      '</div>';
    }).join('') + '</div>';
  }

  function openMandiriModal(existing, ctx) {
    const m = existing || {
      ptn: '', namaJalur: '', pendaftaranMulai: '2027-05-10', pendaftaranSelesai: '2027-06-15',
      ujianTanggal: '2027-06-20', pengumumanTanggal: '2027-07-05', portal: '', status: 'Estimasi', catatan: ''
    };
    U.openModal({
      title: existing ? 'Edit Jadwal Jalur Mandiri' : 'Tambah Jadwal Jalur Mandiri PTN',
      subtitle: 'Jadwal ini otomatis muncul dengan warna Ungu di Kalender Terpadu.',
      body: [
        '<form id="mandiri-form" class="form-grid">',
        '  <div class="field"><label for="m-ptn">Nama PTN *</label><input class="input" id="m-ptn" required placeholder="cth: UI, UGM, ITB, IPB" value="' + U.esc(m.ptn) + '"></div>',
        '  <div class="field"><label for="m-nama">Nama Jalur *</label><input class="input" id="m-nama" required placeholder="cth: SIMAK UI / UM UGM" value="' + U.esc(m.namaJalur) + '"></div>',
        '  <div class="field"><label for="m-start">Mulai Pendaftaran *</label><input class="input" type="date" id="m-start" required value="' + U.esc(m.pendaftaranMulai) + '"></div>',
        '  <div class="field"><label for="m-end">Tutup Pendaftaran *</label><input class="input" type="date" id="m-end" required value="' + U.esc(m.pendaftaranSelesai) + '"></div>',
        '  <div class="field"><label for="m-ujian">Tanggal Ujian</label><input class="input" type="date" id="m-ujian" value="' + U.esc(m.ujianTanggal) + '"></div>',
        '  <div class="field"><label for="m-hasil">Tanggal Pengumuman</label><input class="input" type="date" id="m-hasil" value="' + U.esc(m.pengumumanTanggal) + '"></div>',
        '  <div class="field"><label for="m-status">Status Jadwal</label><select class="select" id="m-status">' + ['Estimasi', 'Resmi', 'Sudah Daftar'].map((s) => '<option value="' + s + '"' + (m.status === s ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></div>',
        '  <div class="field"><label for="m-portal">Portal PMB</label><input class="input" id="m-portal" placeholder="https://..." value="' + U.esc(m.portal) + '"></div>',
        '  <div class="field span-2"><label for="m-note">Catatan</label><textarea class="textarea" id="m-note" placeholder="Biaya pendaftaran, syarat skor UTBK, dll.">' + U.esc(m.catatan) + '</textarea></div>',
        '</form>'
      ].join(''),
      footer: '<button type="button" class="btn btn-ghost" id="m-cancel">Batal</button><button type="submit" form="mandiri-form" class="btn btn-primary">' + I('save', 15) + ' Simpan</button>',
      onMount: (el, close) => {
        el.querySelector('#m-cancel').addEventListener('click', close);
        el.querySelector('#mandiri-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const item = {
            id: existing ? existing.id : U.uid('man'),
            ptn: el.querySelector('#m-ptn').value.trim(),
            namaJalur: el.querySelector('#m-nama').value.trim(),
            pendaftaranMulai: el.querySelector('#m-start').value,
            pendaftaranSelesai: el.querySelector('#m-end').value,
            ujianTanggal: el.querySelector('#m-ujian').value,
            pengumumanTanggal: el.querySelector('#m-hasil').value,
            status: el.querySelector('#m-status').value,
            portal: el.querySelector('#m-portal').value.trim(),
            catatan: el.querySelector('#m-note').value.trim()
          };
          if (item.pendaftaranSelesai < item.pendaftaranMulai) {
            U.toast('Tanggal tutup pendaftaran tidak boleh lebih awal dari tanggal mulai.', 'warning');
            return;
          }
          if (existing) {
            const idx = ctx.state.mandiri.findIndex((x) => x.id === existing.id);
            if (idx >= 0) ctx.state.mandiri[idx] = item;
            U.toast('Jadwal mandiri diperbarui.', 'success');
          } else {
            ctx.state.mandiri.push(item);
            U.toast('Jadwal mandiri ditambahkan & disinkronkan ke Kalender!', 'success');
          }
          timelineTab = 'mandiri';
          ctx.persist();
          close();
          ctx.rerender();
        });
      }
    });
  }

  /* -------------------------------------------------------------------
   * 2. TARGET NILAI & TRACKER TRYOUT + ERROR LOG
   * ------------------------------------------------------------------- */
  function renderTryoutTracker(container, ctx) {
    const state = ctx.state;
    const ptns = state.ptns;
    const sortedTO = U.getSortedTryouts(state.tryouts);

    // Pastikan activeTargetPtnId valid
    if (!ptns.find((p) => p.id === state.activeTargetPtnId)) {
      state.activeTargetPtnId = ptns[0] ? ptns[0].id : null;
    }
    const activePtn = ptns.find((p) => p.id === state.activeTargetPtnId) || null;
    const targetMap = U.getTargetScoreMap(state, state.activeTargetPtnId);
    const targetAvg = U.calcSubtestAverage(targetMap);

    // Pilih TO yang dibandingkan (default: terbaru)
    let focusTO = sortedTO.find((t) => t.id === selectedTryoutId) || (sortedTO.length ? sortedTO[sortedTO.length - 1] : null);
    if (focusTO) selectedTryoutId = focusTO.id;
    const gaps = focusTO ? U.computeSubtestGaps(focusTO.scores, targetMap) : [];
    const focusAvg = focusTO ? U.calcSubtestAverage(focusTO.scores) : 0;

    // Ringkasan Error Log
    const causeCounts = { 'Belum Paham Konsep': 0, 'Kurang Teliti': 0, 'Kehabisan Waktu': 0 };
    const subtestWrong = {};
    state.errorLogs.forEach((e) => {
      const w = Number(e.wrongCount) || 0;
      causeCounts[e.cause] = (causeCounts[e.cause] || 0) + w;
      subtestWrong[e.subtest] = (subtestWrong[e.subtest] || 0) + w;
    });
    const totalWrong = Object.values(causeCounts).reduce((a, b) => a + b, 0);

    container.innerHTML = [
      '<div class="view-header">',
      '  <div>',
      '    <h1 class="view-title">Target Nilai &amp; Tracker Tryout</h1>',
      '    <p class="view-desc">Tentukan target per pilihan PTN, catat hasil Tryout 7 subtes, pantau tren grafik, dan evaluasi Error Log.</p>',
      '  </div>',
      '  <div class="flex gap-2 flex-wrap">',
      '    <button type="button" class="btn btn-secondary" id="btn-add-error">' + I('alertCircle', 16) + ' Catat Error Log</button>',
      '    <button type="button" class="btn btn-primary" id="btn-add-to">' + I('plus', 16) + ' Input Tryout Baru</button>',
      '  </div>',
      '</div>',

      // Disclaimer wajib
      '<div class="alert alert-info">',
      '  <span class="alert-icon">' + I('info', 18) + '</span>',
      '  <div><strong>Catatan Penting:</strong> Target skor/estimasi bukan <em>passing grade</em> resmi karena SNPMB tidak merilis skor batas lulus. Gunakan sebagai kompas latihan pribadi.</div>',
      '</div>',

      // Kalkulator Target Nilai per Pilihan PTN
      '<section class="card">',
      '  <div class="section-header">',
      '    <div>',
      '      <h2 class="section-title">' + I('target', 18) + ' Kalkulator &amp; Target Nilai per Pilihan PTN</h2>',
      '      <p class="section-sub">Skala 0&ndash;1000 per subtes. Rata-rata target dihitung otomatis dan dipakai sebagai garis acuan di semua grafik.</p>',
      '    </div>',
      '    <div class="flex items-center gap-2 flex-wrap">',
      '      <select class="select" id="target-ptn-select" style="width:auto;min-width:230px" aria-label="Pilih PTN Target">' +
             ptns.map((p) => {
               const slotIdx = state.targetSlots.indexOf(p.id);
               const prefix = slotIdx >= 0 ? '[Pilihan ' + (slotIdx + 1) + '] ' : '';
               return '<option value="' + p.id + '"' + (p.id === state.activeTargetPtnId ? ' selected' : '') + '>' + U.esc(prefix + p.ptn + ' — ' + p.prodi) + '</option>';
             }).join('') +
      '      </select>',
      '      <span class="badge badge-warning" id="live-target-avg-badge" style="font-size:0.82rem;padding:6px 12px">Target Rata-rata: ' + U.formatScore(targetAvg, 1) + '</span>',
      '    </div>',
      '  </div>',
      '  <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:10px">',
      D.SUBTEST_META.map((m) =>
        '<div class="field">' +
          '<label for="tgt-' + m.code + '" style="display:flex;align-items:center;gap:6px"><span class="legend-dot" style="background:' + m.color + '"></span>' + m.code + '</label>' +
          '<input type="number" min="0" max="1000" step="5" class="input tabular" id="tgt-' + m.code + '" data-target-sub="' + m.code + '" value="' + (targetMap[m.code] ?? 700) + '">' +
        '</div>'
      ).join(''),
      '  </div>',
      '  <div class="flex items-center justify-between flex-wrap gap-2 mt-3">',
      '    <div class="flex items-center gap-2 flex-wrap">',
      '      <span class="text-xs text-muted">Atur cepat rata-rata:</span>',
      [600, 650, 700, 750, 800].map((v) => '<button type="button" class="btn btn-ghost btn-xs" data-preset-target="' + v + '">' + v + '</button>').join(''),
      '    </div>',
      '    <button type="button" class="btn btn-primary btn-sm" id="btn-save-targets">' + I('save', 14) + ' Simpan Target ' + U.esc(activePtn ? activePtn.ptn : '') + '</button>',
      '  </div>',
      '</section>',

      // Visualisasi Grafik Interaktif
      '<section class="grid grid-2">',
      '  <div class="card">',
      '    <div class="section-header">',
      '      <div><h2 class="section-title">' + I('trendingUp', 18) + ' Grafik Tren Skor Rata-rata</h2><p class="section-sub">Dari TO 1 hingga terbaru vs target ' + U.esc(activePtn ? activePtn.ptn : 'PTN') + '</p></div>',
      '    </div>',
      '    <div class="chart-box" id="score-trend-chart"></div>',
      '  </div>',

      '  <div class="card">',
      '    <div class="section-header">',
      '      <div><h2 class="section-title">' + I('target', 18) + ' Perbandingan 7 Subtes</h2><p class="section-sub">' + (focusTO ? U.esc(focusTO.name) : 'Belum ada TO') + '</p></div>',
      '      <div class="tabs">',
      '        <button type="button" class="tab-btn' + (subtestChartMode === 'radar' ? ' active' : '') + '" data-cmode="radar">Radar</button>',
      '        <button type="button" class="tab-btn' + (subtestChartMode === 'bar' ? ' active' : '') + '" data-cmode="bar">Bar</button>',
      '      </div>',
      '    </div>',
      '    <div class="chart-box" id="score-subtest-chart"></div>',
      '  </div>',
      '</section>',

      // Panel Analisis Gap per Subtes (TO terpilih vs Target)
      focusTO ? (
        '<section class="card">' +
        '  <div class="section-header">' +
        '    <div><h2 class="section-title">Analisis Gap: ' + U.esc(focusTO.name) + ' vs Target ' + U.esc(activePtn ? activePtn.ptn : '') + '</h2><p class="section-sub">Rata-rata TO: <strong>' + U.formatScore(focusAvg, 1) + '</strong> &middot; Target: <strong>' + U.formatScore(targetAvg, 1) + '</strong> &middot; Selisih: <strong class="' + (focusAvg - targetAvg >= 0 ? 'text-success' : 'text-danger') + '">' + (focusAvg - targetAvg >= 0 ? '+' : '') + U.formatScore(focusAvg - targetAvg, 1) + '</strong></p></div>' +
        '    <select class="select" id="select-focus-to" style="width:auto;min-width:210px" aria-label="Pilih Tryout untuk dibandingkan">' +
               sortedTO.map((t, i) => '<option value="' + t.id + '"' + (t.id === focusTO.id ? ' selected' : '') + '>TO ' + (i + 1) + ': ' + U.esc(t.name) + '</option>').join('') +
        '    </select>' +
        '  </div>' +
        '  <div class="table-wrap"><table><thead><tr><th>Subtes</th><th>Kategori</th><th>Skor TO</th><th>Target</th><th>Gap (+/-)</th><th>Status</th></tr></thead><tbody>' +
        gaps.slice().sort((a, b) => a.gap - b.gap).map((g) =>
          '<tr>' +
            '<td><span class="badge" style="background:' + g.color + ';color:#fff">' + g.code + '</span> <span class="font-bold">' + U.esc(g.name) + '</span></td>' +
            '<td>' + g.category + '</td>' +
            '<td class="tabular font-bold">' + g.actual + '</td>' +
            '<td class="tabular text-muted">' + g.target + '</td>' +
            '<td class="tabular font-bold ' + (g.gap >= 0 ? 'text-success' : 'text-danger') + '">' + (g.gap >= 0 ? '+' : '') + g.gap + '</td>' +
            '<td><span class="badge ' + (g.gap >= 0 ? 'badge-success' : g.gap > -80 ? 'badge-warning' : 'badge-danger') + '">' + (g.gap >= 0 ? 'Tercapai' : g.gap > -80 ? 'Mendekati' : 'Prioritas') + '</span></td>' +
          '</tr>'
        ).join('') +
        '  </tbody></table></div>' +
        '</section>'
      ) : '',

      // Riwayat Tryout Table (CRUD)
      '<section class="card">',
      '  <div class="section-header">',
      '    <div><h2 class="section-title">' + I('database', 18) + ' Riwayat Tryout (' + sortedTO.length + ')</h2><p class="section-sub">Klik "Bandingkan ke Target" pada sesi mana pun untuk melihat analisis gap detail.</p></div>',
      '  </div>',
      sortedTO.length ? (
        '<div class="table-wrap"><table><thead><tr><th>#</th><th>Nama TO &amp; Penyelenggara</th><th>Tanggal</th><th>PU</th><th>PPU</th><th>PBM</th><th>PK</th><th>LIP</th><th>LBE</th><th>PM</th><th>Rata-rata</th><th>Aksi</th></tr></thead><tbody>' +
        sortedTO.slice().reverse().map((to, idx) => {
          const avg = U.calcSubtestAverage(to.scores);
          const isFocus = focusTO && focusTO.id === to.id;
          return '<tr' + (isFocus ? ' style="background:var(--brand-soft)"' : '') + '>' +
            '<td>' + (sortedTO.length - idx) + '</td>' +
            '<td><div class="font-bold">' + U.esc(to.name) + '</div><div class="text-xs text-muted">' + U.esc(to.organizer || '-') + '</div></td>' +
            '<td class="text-xs">' + U.formatDateID(to.date, true) + '</td>' +
            D.SUBTEST_META.map((m) => '<td class="tabular">' + (to.scores[m.code] ?? '-') + '</td>').join('') +
            '<td class="tabular font-bold">' + U.formatScore(avg, 1) + '</td>' +
            '<td><div class="flex gap-2">' +
              '<button type="button" class="btn ' + (isFocus ? 'btn-primary' : 'btn-secondary') + ' btn-xs" data-compare-to="' + to.id + '">Bandingkan</button>' +
              '<button type="button" class="btn-icon" style="width:28px;height:28px" data-edit-to="' + to.id + '" title="Edit">' + I('edit', 13) + '</button>' +
              '<button type="button" class="btn-icon" style="width:28px;height:28px;color:var(--danger-text)" data-del-to="' + to.id + '" title="Hapus">' + I('trash', 13) + '</button>' +
            '</div></td>' +
          '</tr>';
        }).join('') +
        '</tbody></table></div>'
      ) : '<div class="empty-state"><h4>Belum ada riwayat Tryout</h4><p>Klik tombol "Input Tryout Baru" untuk mencatat skor pertama Anda.</p></div>',
      '</section>',

      // Error Log / Evaluasi Tryout
      '<section class="card">',
      '  <div class="section-header">',
      '    <div><h2 class="section-title">' + I('alertTriangle', 18) + ' Error Log &amp; Evaluasi Kesalahan Tryout</h2><p class="section-sub">Total tercatat: ' + totalWrong + ' nomor salah. Ketahui akar masalah agar tidak terulang di Tryout berikutnya.</p></div>',
      '    <button type="button" class="btn btn-secondary btn-sm" id="btn-add-error-2">' + I('plus', 14) + ' Tambah Error Log</button>',
      '  </div>',
      '  <div class="grid grid-3 mb-3">',
      Object.keys(causeCounts).map((cause) => {
        const cnt = causeCounts[cause];
        const pct = totalWrong ? Math.round((cnt / totalWrong) * 100) : 0;
        const color = cause === 'Belum Paham Konsep' ? 'rose' : cause === 'Kehabisan Waktu' ? 'amber' : '';
        return '<div class="card card-compact" style="background:var(--surface-2)">' +
          '<div class="flex items-center justify-between"><span class="text-xs font-bold">' + U.esc(cause) + '</span><span class="badge badge-muted">' + cnt + ' soal (' + pct + '%)</span></div>' +
          '<div class="progress sm mt-2"><div class="progress-fill ' + color + '" style="width:' + pct + '%"></div></div>' +
        '</div>';
      }).join(''),
      '  </div>',
      state.errorLogs.length ? (
        '<div class="table-wrap"><table><thead><tr><th>Status</th><th>Tryout</th><th>Subtes</th><th>Salah</th><th>Penyebab</th><th>Topik &amp; Catatan Perbaikan</th><th>Aksi</th></tr></thead><tbody>' +
        state.errorLogs.map((e) => {
          const to = state.tryouts.find((t) => t.id === e.tryoutId);
          return '<tr>' +
            '<td><input type="checkbox" class="chk-box" data-toggle-err="' + e.id + '"' + (e.resolved ? ' checked' : '') + ' title="Tandai sudah dievaluasi"></td>' +
            '<td class="text-xs">' + U.esc(to ? to.name : 'Umum') + '</td>' +
            '<td><span class="badge badge-primary">' + U.esc(e.subtest) + '</span></td>' +
            '<td class="tabular font-bold">' + e.wrongCount + '</td>' +
            '<td><span class="badge ' + (e.cause === 'Belum Paham Konsep' ? 'badge-danger' : e.cause === 'Kehabisan Waktu' ? 'badge-warning' : 'badge-info') + '">' + U.esc(e.cause) + '</span></td>' +
            '<td><div class="font-bold text-sm">' + U.esc(e.topic || '-') + '</div><div class="text-xs text-muted">' + U.esc(e.note || '') + '</div></td>' +
            '<td><div class="flex gap-2">' +
              '<button type="button" class="btn-icon" style="width:28px;height:28px" data-edit-err="' + e.id + '" title="Edit">' + I('edit', 13) + '</button>' +
              '<button type="button" class="btn-icon" style="width:28px;height:28px;color:var(--danger-text)" data-del-err="' + e.id + '" title="Hapus">' + I('trash', 13) + '</button>' +
            '</div></td>' +
          '</tr>';
        }).join('') +
        '</tbody></table></div>'
      ) : '<div class="empty-state" style="padding:20px"><p>Belum ada catatan Error Log. Catat soal yang salah setelah Tryout agar evaluasi lebih tajam.</p></div>',
      '</section>'
    ].join('');

    // Render charts
    C.renderTrendLineChart(
      container.querySelector('#score-trend-chart'),
      sortedTO,
      targetAvg,
      activePtn ? activePtn.ptn : 'PTN'
    );
    const subChartEl = container.querySelector('#score-subtest-chart');
    if (subtestChartMode === 'radar') C.renderRadarChart(subChartEl, gaps);
    else C.renderSubtestBarChart(subChartEl, gaps);

    // Handlers
    container.querySelector('#target-ptn-select').addEventListener('change', (e) => {
      state.activeTargetPtnId = e.target.value;
      ctx.persist();
      ctx.rerender();
    });

    const updateLiveTargetBadge = () => {
      const obj = {};
      container.querySelectorAll('[data-target-sub]').forEach((inp) => {
        obj[inp.getAttribute('data-target-sub')] = inp.value;
      });
      const badge = container.querySelector('#live-target-avg-badge');
      if (badge) badge.textContent = 'Target Rata-rata: ' + U.formatScore(U.calcSubtestAverage(obj), 1);
    };
    container.querySelectorAll('[data-target-sub]').forEach((inp) => {
      inp.addEventListener('input', updateLiveTargetBadge);
    });

    container.querySelectorAll('[data-preset-target]').forEach((b) => {
      b.addEventListener('click', () => {
        const val = Number(b.getAttribute('data-preset-target'));
        container.querySelectorAll('[data-target-sub]').forEach((inp) => { inp.value = val; });
        updateLiveTargetBadge();
      });
    });

    container.querySelector('#btn-save-targets').addEventListener('click', () => {
      const id = state.activeTargetPtnId;
      if (!id) return;
      const obj = {};
      container.querySelectorAll('[data-target-sub]').forEach((inp) => {
        let v = Number(inp.value);
        if (isNaN(v)) v = 0;
        obj[inp.getAttribute('data-target-sub')] = Math.max(0, Math.min(1000, Math.round(v)));
      });
      state.targetScores[id] = obj;
      ctx.persist();
      U.toast('Target nilai berhasil disimpan!', 'success');
      ctx.rerender();
    });

    container.querySelectorAll('[data-cmode]').forEach((b) => {
      b.addEventListener('click', () => {
        subtestChartMode = b.getAttribute('data-cmode');
        ctx.rerender();
      });
    });

    const focusSel = container.querySelector('#select-focus-to');
    if (focusSel) focusSel.addEventListener('change', () => {
      selectedTryoutId = focusSel.value;
      ctx.rerender();
    });

    container.querySelector('#btn-add-to').addEventListener('click', () => openTryoutModal(null, ctx));
    container.querySelector('#btn-add-error').addEventListener('click', () => openErrorModal(null, ctx));
    container.querySelector('#btn-add-error-2').addEventListener('click', () => openErrorModal(null, ctx));

    container.querySelectorAll('[data-compare-to]').forEach((b) => {
      b.addEventListener('click', () => {
        selectedTryoutId = b.getAttribute('data-compare-to');
        ctx.rerender();
        const tbl = container.querySelector('#select-focus-to');
        if (tbl) tbl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });
    container.querySelectorAll('[data-edit-to]').forEach((b) => {
      b.addEventListener('click', () => {
        const to = state.tryouts.find((t) => t.id === b.getAttribute('data-edit-to'));
        if (to) openTryoutModal(to, ctx);
      });
    });
    container.querySelectorAll('[data-del-to]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-del-to');
        state.tryouts = state.tryouts.filter((t) => t.id !== id);
        if (selectedTryoutId === id) selectedTryoutId = null;
        ctx.persist();
        U.toast('Data Tryout dihapus.', 'info');
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-toggle-err]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const e = state.errorLogs.find((x) => x.id === chk.getAttribute('data-toggle-err'));
        if (e) { e.resolved = chk.checked; ctx.persist(); }
      });
    });
    container.querySelectorAll('[data-edit-err]').forEach((b) => {
      b.addEventListener('click', () => {
        const e = state.errorLogs.find((x) => x.id === b.getAttribute('data-edit-err'));
        if (e) openErrorModal(e, ctx);
      });
    });
    container.querySelectorAll('[data-del-err]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-del-err');
        state.errorLogs = state.errorLogs.filter((x) => x.id !== id);
        ctx.persist();
        U.toast('Error log dihapus.', 'info');
        ctx.rerender();
      });
    });
  }

  function openTryoutModal(existing, ctx) {
    const to = existing || {
      name: '', organizer: '', date: U.todayISO(),
      scores: { PU: 600, PPU: 600, PBM: 600, PK: 600, LIP: 600, LBE: 600, PM: 600 },
      notes: ''
    };
    U.openModal({
      title: existing ? 'Edit Hasil Tryout' : 'Input Hasil Tryout Baru',
      subtitle: 'Masukkan skor tiap subtes (0–1000). Rata-rata akan dihitung otomatis.',
      size: 'lg',
      body: [
        '<form id="to-form" class="form-grid">',
        '  <div class="field span-2"><label for="to-name">Nama Tryout *</label><input class="input" id="to-name" required placeholder="cth: Tryout Nasional #3" value="' + U.esc(to.name) + '"></div>',
        '  <div class="field"><label for="to-org">Penyelenggara</label><input class="input" id="to-org" placeholder="cth: Platform Belajar / Sekolah" value="' + U.esc(to.organizer) + '"></div>',
        '  <div class="field"><label for="to-date">Tanggal *</label><input class="input" type="date" id="to-date" required value="' + U.esc(to.date) + '"></div>',
        '  <div class="span-2"><div class="flex items-center justify-between mb-2"><span class="text-sm font-bold">Skor 7 Subtes (0&ndash;1000)</span><span class="badge badge-primary" id="to-live-avg">Rata-rata: ' + U.formatScore(U.calcSubtestAverage(to.scores), 1) + '</span></div>',
        '    <div class="form-grid-3">',
        D.SUBTEST_META.map((m) =>
          '<div class="field"><label for="to-s-' + m.code + '">' + m.code + ' <span class="text-muted">(' + m.category + ')</span></label><input class="input tabular" type="number" min="0" max="1000" required id="to-s-' + m.code + '" data-to-sub="' + m.code + '" value="' + (to.scores[m.code] ?? 0) + '"></div>'
        ).join(''),
        '    </div></div>',
        '  <div class="field span-2"><label for="to-notes">Catatan Evaluasi</label><textarea class="textarea" id="to-notes" placeholder="Kendala waktu, subtes yang paling terasa sulit, dll.">' + U.esc(to.notes) + '</textarea></div>',
        '</form>'
      ].join(''),
      footer: '<button type="button" class="btn btn-ghost" id="m-cancel">Batal</button><button type="submit" form="to-form" class="btn btn-primary">' + I('save', 15) + ' Simpan Tryout</button>',
      onMount: (el, close) => {
        el.querySelector('#m-cancel').addEventListener('click', close);
        const updateAvg = () => {
          const obj = {};
          el.querySelectorAll('[data-to-sub]').forEach((inp) => { obj[inp.getAttribute('data-to-sub')] = inp.value; });
          el.querySelector('#to-live-avg').textContent = 'Rata-rata: ' + U.formatScore(U.calcSubtestAverage(obj), 1);
        };
        el.querySelectorAll('[data-to-sub]').forEach((inp) => inp.addEventListener('input', updateAvg));

        el.querySelector('#to-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const scores = {};
          D.SUBTEST_META.forEach((m) => {
            const v = Number(el.querySelector('#to-s-' + m.code).value);
            scores[m.code] = Math.max(0, Math.min(1000, isNaN(v) ? 0 : Math.round(v)));
          });
          const item = {
            id: existing ? existing.id : U.uid('to'),
            name: el.querySelector('#to-name').value.trim(),
            organizer: el.querySelector('#to-org').value.trim(),
            date: el.querySelector('#to-date').value,
            scores,
            notes: el.querySelector('#to-notes').value.trim()
          };
          if (existing) {
            const idx = ctx.state.tryouts.findIndex((t) => t.id === existing.id);
            if (idx >= 0) ctx.state.tryouts[idx] = item;
            U.toast('Hasil Tryout diperbarui.', 'success');
          } else {
            ctx.state.tryouts.push(item);
            selectedTryoutId = item.id;
            U.toast('Tryout baru tersimpan! Analisis gap diperbarui.', 'success');
          }
          ctx.persist();
          close();
          ctx.rerender();
        });
      }
    });
  }

  function openErrorModal(existing, ctx) {
    const sorted = U.getSortedTryouts(ctx.state.tryouts);
    const e = existing || {
      tryoutId: sorted.length ? sorted[sorted.length - 1].id : '',
      subtest: 'PM',
      wrongCount: 1,
      cause: 'Belum Paham Konsep',
      topic: '',
      note: '',
      resolved: false
    };
    U.openModal({
      title: existing ? 'Edit Error Log' : 'Catat Error Log / Evaluasi Tryout',
      subtitle: 'Identifikasi jumlah salah & akar masalah agar latihan berikutnya tepat sasaran.',
      body: [
        '<form id="err-form" class="form-grid">',
        '  <div class="field span-2"><label for="e-to">Sesi Tryout</label><select class="select" id="e-to"><option value="">Umum / Latihan Mandiri</option>' +
           sorted.map((t) => '<option value="' + t.id + '"' + (e.tryoutId === t.id ? ' selected' : '') + '>' + U.esc(t.name) + ' (' + U.formatDateID(t.date, true) + ')</option>').join('') +
        '  </select></div>',
        '  <div class="field"><label for="e-sub">Subtes *</label><select class="select" id="e-sub">' + D.SUBTEST_META.map((m) => '<option value="' + m.code + '"' + (e.subtest === m.code ? ' selected' : '') + '>' + m.code + ' — ' + m.name + '</option>').join('') + '</select></div>',
        '  <div class="field"><label for="e-cnt">Jumlah Salah *</label><input class="input tabular" type="number" min="1" max="40" required id="e-cnt" value="' + e.wrongCount + '"></div>',
        '  <div class="field span-2"><label for="e-cause">Penyebab Utama *</label><select class="select" id="e-cause">' + ['Belum Paham Konsep', 'Kurang Teliti', 'Kehabisan Waktu'].map((c) => '<option value="' + c + '"' + (e.cause === c ? ' selected' : '') + '>' + c + '</option>').join('') + '</select></div>',
        '  <div class="field span-2"><label for="e-topic">Topik / Materi Soal *</label><input class="input" id="e-topic" required placeholder="cth: Kecukupan data peluang, kalimat efektif" value="' + U.esc(e.topic) + '"></div>',
        '  <div class="field span-2"><label for="e-note">Catatan Perbaikan</label><textarea class="textarea" id="e-note" placeholder="Apa yang perlu diperbaiki saat menghadapi tipe soal ini lagi?">' + U.esc(e.note) + '</textarea></div>',
        '</form>'
      ].join(''),
      footer: '<button type="button" class="btn btn-ghost" id="m-cancel">Batal</button><button type="submit" form="err-form" class="btn btn-primary">' + I('save', 15) + ' Simpan Error Log</button>',
      onMount: (el, close) => {
        el.querySelector('#m-cancel').addEventListener('click', close);
        el.querySelector('#err-form').addEventListener('submit', (ev) => {
          ev.preventDefault();
          const item = {
            id: existing ? existing.id : U.uid('err'),
            tryoutId: el.querySelector('#e-to').value,
            subtest: el.querySelector('#e-sub').value,
            wrongCount: Math.max(1, Number(el.querySelector('#e-cnt').value) || 1),
            cause: el.querySelector('#e-cause').value,
            topic: el.querySelector('#e-topic').value.trim(),
            note: el.querySelector('#e-note').value.trim(),
            resolved: existing ? existing.resolved : false
          };
          if (existing) {
            const idx = ctx.state.errorLogs.findIndex((x) => x.id === existing.id);
            if (idx >= 0) ctx.state.errorLogs[idx] = item;
            U.toast('Error log diperbarui.', 'success');
          } else {
            ctx.state.errorLogs.unshift(item);
            U.toast('Error log ditambahkan!', 'success');
          }
          ctx.persist();
          close();
          ctx.rerender();
        });
      }
    });
  }

  global.RoadmapViewsScore = { renderTimeline, renderTryoutTracker };
})(window);
