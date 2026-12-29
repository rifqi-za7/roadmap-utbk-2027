/* =====================================================================
 * views-study.js — Checklist Dinamis, Materi 7 Subtes, Timer & Kalender
 * ===================================================================== */
(function (global) {
  'use strict';

  const D = global.RoadmapData;
  const U = global.RoadmapUtils;
  const I = global.RoadmapIcons.icon;
  const C = global.RoadmapCharts;

  // State lokal Kalender
  const today = new Date();
  let calYear = today.getFullYear();
  let calMonth = today.getMonth(); // 0-indexed
  let calSelectedDate = U.todayISO();
  const calFilters = { snpmb: true, mandiri: true, study: true, tryout: true };

  // State lokal filter Materi
  let materiCategoryFilter = 'ALL'; // 'ALL' | 'TPS' | 'Literasi'

  /* -------------------------------------------------------------------
   * 1. CHECKLIST PERSIAPAN (DINAMIS: PRA-UTBK → KULIAH)
   * ------------------------------------------------------------------- */
  function renderChecklist(container, ctx) {
    const state = ctx.state;
    const phases = [
      { key: 'A', title: 'Fase A: Pra-Seleksi & Administrasi Awal', desc: 'Cek eligible, rapor mapel pendukung PTN target, akun SNPMB, dokumen identitas, & KIP Kuliah.' },
      { key: 'B', title: 'Fase B: Hari-H UTBK & Pasca-Ujian', desc: 'Pembayaran, cetak kartu peserta, survei lokasi H-1, dokumen fisik wajib, & sertifikat UTBK.' },
      { key: 'C', title: 'Fase C: Daftar Ulang PTN', desc: 'Template dinamis menyesuaikan PTN terpilih: portal PMB, pra-registrasi, UKT/IPI, akun kampus & syarat khusus.' },
      { key: 'D', title: 'Fase D: Transisi Mahasiswa Baru', desc: 'Review akademik dasar rumpun jurusan, finansial/tempat tinggal, & PKKMB/orientasi kampus.' }
    ];

    const selectedPTNs = state.targetSlots.map((id) => state.ptns.find((p) => p.id === id)).filter(Boolean);
    const total = state.checklist.length;
    const done = state.checklist.filter((c) => c.done).length;
    const overallPct = total ? Math.round((done / total) * 100) : 0;

    function buildDynamicNote(type) {
      if (!selectedPTNs.length) return 'Pilih target PTN di menu Eksplorasi Multi-PTN agar informasi di sini menyesuaikan otomatis.';
      if (type === 'mapel') {
        return '<strong>Mapel pendukung dari target Anda:</strong> ' + selectedPTNs.map((p) => U.esc(p.ptn) + ' (' + U.esc(p.mapelPendukung || 'cek portal') + ')').join(' &middot; ');
      }
      if (type === 'portal') {
        return '<strong>Portal PMB target Anda:</strong> ' + selectedPTNs.map((p) => {
          const href = U.safeUrl(p.portalPMB);
          return href ? '<a href="' + U.esc(href) + '" target="_blank" rel="noopener noreferrer">' + U.esc(p.ptn) + '</a>' : U.esc(p.ptn);
        }).join(' &middot; ');
      }
      if (type === 'syarat') {
        const list = selectedPTNs.map((p) => U.esc(p.ptn + ' ' + p.prodi) + ': ' + U.esc(p.syaratKhusus || 'cek pengumuman resmi')).join('<br>');
        return '<strong>Cek syarat khusus prodi target:</strong><br>' + list;
      }
      return '';
    }

    container.innerHTML = [
      '<div class="view-header">',
      '  <div>',
      '    <h1 class="view-title">Checklist Persiapan (Pra-UTBK &rarr; Kuliah)</h1>',
      '    <p class="view-desc">Daftar persiapan lengkap 4 fase yang otomatis menyesuaikan target PTN pilihan Anda.</p>',
      '  </div>',
      '  <button type="button" class="btn btn-primary" id="btn-add-chk">' + I('plus', 16) + ' Tambah Item Checklist</button>',
      '</div>',

      '<section class="card">',
      '  <div class="flex items-center justify-between flex-wrap gap-2 mb-2">',
      '    <div><div class="font-bold">Progres Keseluruhan</div><div class="text-xs text-muted">' + done + ' dari ' + total + ' langkah selesai &middot; ' + selectedPTNs.length + ' target PTN terhubung</div></div>',
      '    <span class="badge badge-primary" style="font-size:0.9rem;padding:6px 12px">' + overallPct + '%</span>',
      '  </div>',
      '  <div class="progress lg"><div class="progress-fill green" style="width:' + overallPct + '%"></div></div>',
      '</section>',

      '<div class="grid grid-2">',
      phases.map((ph) => {
        const items = state.checklist.filter((c) => c.phase === ph.key);
        const phDone = items.filter((c) => c.done).length;
        const phPct = items.length ? Math.round((phDone / items.length) * 100) : 0;
        return '<section class="card checklist-phase-card">' +
          '<div class="section-header" style="margin-bottom:4px">' +
            '<div><h2 class="section-title">' + U.esc(ph.title) + '</h2><p class="section-sub">' + U.esc(ph.desc) + '</p></div>' +
            '<span class="badge ' + (phPct === 100 ? 'badge-success' : 'badge-muted') + '">' + phDone + '/' + items.length + '</span>' +
          '</div>' +
          '<div class="progress sm"><div class="progress-fill" style="width:' + phPct + '%"></div></div>' +
          '<div class="checklist-items">' +
            items.map((c) => {
              const dyn = c.dynamicType ? buildDynamicNote(c.dynamicType) : '';
              return '<div class="chk-row' + (c.done ? ' checked' : '') + '">' +
                '<input type="checkbox" class="chk-box" data-chk-id="' + c.id + '"' + (c.done ? ' checked' : '') + ' aria-label="' + U.esc(c.title) + '">' +
                '<div class="chk-content">' +
                  '<div class="flex items-center gap-2 flex-wrap"><span class="chk-title">' + U.esc(c.title) + '</span>' + (c.tag ? '<span class="badge badge-muted">' + U.esc(c.tag) + '</span>' : '') + '</div>' +
                  (dyn ? '<div class="chk-dynamic-note">' + dyn + '</div>' : '') +
                '</div>' +
                '<button type="button" class="btn-icon" style="width:28px;height:28px;color:var(--danger-text)" data-del-chk="' + c.id + '" title="Hapus item" aria-label="Hapus">' + I('trash', 13) + '</button>' +
              '</div>';
            }).join('') +
          '</div>' +
          '<button type="button" class="btn btn-ghost btn-xs" style="align-self:flex-start" data-quick-add-chk="' + ph.key + '">' + I('plus', 13) + ' Tambah di Fase ' + ph.key + '</button>' +
        '</section>';
      }).join(''),
      '</div>'
    ].join('');

    container.querySelectorAll('[data-chk-id]').forEach((box) => {
      box.addEventListener('change', () => {
        const item = state.checklist.find((c) => c.id === box.getAttribute('data-chk-id'));
        if (item) {
          item.done = box.checked;
          ctx.persist();
          ctx.rerender();
        }
      });
    });
    container.querySelectorAll('[data-del-chk]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-del-chk');
        state.checklist = state.checklist.filter((c) => c.id !== id);
        ctx.persist();
        U.toast('Item checklist dihapus.', 'info');
        ctx.rerender();
      });
    });
    container.querySelector('#btn-add-chk').addEventListener('click', () => openChecklistModal('A', ctx));
    container.querySelectorAll('[data-quick-add-chk]').forEach((btn) => {
      btn.addEventListener('click', () => openChecklistModal(btn.getAttribute('data-quick-add-chk'), ctx));
    });
  }

  function openChecklistModal(defaultPhase, ctx) {
    U.openModal({
      title: 'Tambah Item Checklist',
      size: 'sm',
      body: [
        '<form id="chk-form" class="flex" style="flex-direction:column;gap:12px">',
        '  <div class="field"><label for="c-phase">Fase Persiapan</label><select class="select" id="c-phase">' +
           [['A', 'Fase A — Pra-Seleksi'], ['B', 'Fase B — Hari-H UTBK & Pasca'], ['C', 'Fase C — Daftar Ulang PTN'], ['D', 'Fase D — Transisi Maba']].map((p) => '<option value="' + p[0] + '"' + (defaultPhase === p[0] ? ' selected' : '') + '>' + p[1] + '</option>').join('') +
        '  </select></div>',
        '  <div class="field"><label for="c-title">Nama Tugas *</label><input class="input" id="c-title" required placeholder="cth: Legalisir surat keterangan lulus"></div>',
        '  <div class="field"><label for="c-tag">Label (opsional)</label><input class="input" id="c-tag" placeholder="cth: Wajib, Dokumen, Kampus"></div>',
        '</form>'
      ].join(''),
      footer: '<button type="button" class="btn btn-ghost" id="m-cancel">Batal</button><button type="submit" form="chk-form" class="btn btn-primary">' + I('plus', 15) + ' Tambah</button>',
      onMount: (el, close) => {
        el.querySelector('#m-cancel').addEventListener('click', close);
        el.querySelector('#chk-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const title = el.querySelector('#c-title').value.trim();
          if (!title) return;
          ctx.state.checklist.push({
            id: U.uid('chk'),
            phase: el.querySelector('#c-phase').value,
            title,
            tag: el.querySelector('#c-tag').value.trim() || 'Pribadi',
            done: false
          });
          ctx.persist();
          close();
          U.toast('Item checklist ditambahkan!', 'success');
          ctx.rerender();
        });
      }
    });
  }

  /* -------------------------------------------------------------------
   * 2. MATERI 7 SUBTES UTBK-SNBT 2027 (160 SOAL | 195 MENIT)
   * ------------------------------------------------------------------- */
  function renderMateri(container, ctx) {
    const state = ctx.state;
    const sortedTO = U.getSortedTryouts(state.tryouts);
    const latestTO = sortedTO.length ? sortedTO[sortedTO.length - 1] : null;
    const targetMap = U.getTargetScoreMap(state, state.activeTargetPtnId);
    const gapMap = {};
    if (latestTO) {
      U.computeSubtestGaps(latestTO.scores, targetMap).forEach((g) => { gapMap[g.code] = g; });
    }
    const priorityCodes = U.getPrioritySubtests(state, 2).map((g) => g.code);

    const visibleSubtests = D.SUBTEST_META.filter((m) => materiCategoryFilter === 'ALL' || m.category === materiCategoryFilter);

    container.innerHTML = [
      '<div class="view-header">',
      '  <div>',
      '    <h1 class="view-title">Materi 7 Subtes UTBK-SNBT 2027</h1>',
      '    <p class="view-desc">Total resmi <strong>160 soal | 195 menit</strong> (TPS: 90 soal &middot; Tes Literasi: 70 soal). Subtes prioritas otomatis ditandai dari gap skor Tryout terbesar.</p>',
      '  </div>',
      '  <div class="tabs">',
      '    <button type="button" class="tab-btn' + (materiCategoryFilter === 'ALL' ? ' active' : '') + '" data-mcat="ALL">Semua (7)</button>',
      '    <button type="button" class="tab-btn' + (materiCategoryFilter === 'TPS' ? ' active' : '') + '" data-mcat="TPS">TPS (90 Soal)</button>',
      '    <button type="button" class="tab-btn' + (materiCategoryFilter === 'Literasi' ? ' active' : '') + '" data-mcat="Literasi">Literasi (70 Soal)</button>',
      '  </div>',
      '</div>',

      '<div class="grid grid-auto" style="grid-template-columns:repeat(auto-fill,minmax(340px,1fr))">',
      visibleSubtests.map((m) => {
        const entry = state.materi[m.code] || { formulas: '', topics: [] };
        const total = entry.topics.length;
        const paham = entry.topics.filter((t) => t.status === 'Paham').length;
        const proses = entry.topics.filter((t) => t.status === 'Proses').length;
        const pct = total ? Math.round(((paham + proses * 0.5) / total) * 100) : 0;
        const gapInfo = gapMap[m.code];
        const isPriority = priorityCodes.indexOf(m.code) >= 0 && gapInfo && gapInfo.gap < 0;

        return '<section class="card subtest-card" style="border-left-color:' + m.color + '">' +
          '<div class="subtest-head">' +
            '<div class="flex items-center gap-2">' +
              '<span class="subtest-code" style="background:' + m.color + '">' + m.code + '</span>' +
              '<div>' +
                '<div class="font-bold">' + U.esc(m.name) + '</div>' +
                '<div class="text-xs text-muted">' + m.category + ' &middot; ' + m.questions + ' soal &middot; ' + m.minutes + ' menit' + (m.note ? ' &middot; <strong>' + U.esc(m.note) + '</strong>' : '') + '</div>' +
              '</div>' +
            '</div>' +
            (isPriority ? '<span class="badge badge-danger">' + I('flame', 12) + ' Prioritas (' + gapInfo.gap + ')</span>' :
              (gapInfo ? '<span class="badge ' + (gapInfo.gap >= 0 ? 'badge-success' : 'badge-warning') + '">Gap ' + (gapInfo.gap >= 0 ? '+' : '') + gapInfo.gap + '</span>' : '')) +
          '</div>' +
          '<p class="text-xs text-muted" style="margin:0">' + U.esc(m.desc) + '</p>' +
          '<div>' +
            '<div class="flex justify-between text-xs mb-2"><span>Progres Penguasaan</span><span class="font-bold">' + pct + '% (' + paham + ' paham / ' + total + ' topik)</span></div>' +
            '<div class="progress sm"><div class="progress-fill ' + (pct >= 80 ? 'green' : pct >= 40 ? '' : 'amber') + '" style="width:' + pct + '%"></div></div>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:7px">' +
            entry.topics.map((t) =>
              '<div class="topic-row">' +
                '<span class="topic-title">' + U.esc(t.title) + '</span>' +
                '<div class="topic-controls">' +
                  '<select class="mini-select" data-topic-status="' + m.code + ':' + t.id + '" aria-label="Status">' +
                    ['Belum', 'Proses', 'Paham'].map((s) => '<option value="' + s + '"' + (t.status === s ? ' selected' : '') + '>' + s + '</option>').join('') +
                  '</select>' +
                  '<select class="mini-select" data-topic-prio="' + m.code + ':' + t.id + '" aria-label="Prioritas">' +
                    ['Mudah', 'Sedang', 'Sulit'].map((p) => '<option value="' + p + '"' + (t.priority === p ? ' selected' : '') + '>' + p + '</option>').join('') +
                  '</select>' +
                  '<button type="button" class="btn-icon" style="width:26px;height:26px;color:var(--danger-text)" data-del-topic="' + m.code + ':' + t.id + '" title="Hapus topik">' + I('trash', 12) + '</button>' +
                '</div>' +
              '</div>'
            ).join('') +
          '</div>' +
          '<div class="flex gap-2">' +
            '<button type="button" class="btn btn-ghost btn-xs" data-add-topic="' + m.code + '">' + I('plus', 13) + ' Tambah Topik</button>' +
            '<button type="button" class="btn btn-secondary btn-xs" data-start-subtimer="' + m.code + '">' + I('timer', 13) + ' Latih ' + m.code + '</button>' +
          '</div>' +
          '<div class="field">' +
            '<div class="flex items-center justify-between"><label for="note-' + m.code + '">Catatan Rumus Penting / Ringkasan</label><button type="button" class="btn btn-ghost btn-xs" data-save-formula="' + m.code + '">' + I('save', 12) + ' Simpan</button></div>' +
            '<textarea class="textarea" style="min-height:74px;font-size:0.8rem" id="note-' + m.code + '">' + U.esc(entry.formulas || '') + '</textarea>' +
          '</div>' +
        '</section>';
      }).join(''),
      '</div>'
    ].join('');

    container.querySelectorAll('[data-mcat]').forEach((b) => {
      b.addEventListener('click', () => { materiCategoryFilter = b.getAttribute('data-mcat'); ctx.rerender(); });
    });
    container.querySelectorAll('[data-topic-status]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const [code, id] = sel.getAttribute('data-topic-status').split(':');
        const t = state.materi[code].topics.find((x) => x.id === id);
        if (t) { t.status = sel.value; ctx.persist(); ctx.rerender(); }
      });
    });
    container.querySelectorAll('[data-topic-prio]').forEach((sel) => {
      sel.addEventListener('change', () => {
        const [code, id] = sel.getAttribute('data-topic-prio').split(':');
        const t = state.materi[code].topics.find((x) => x.id === id);
        if (t) { t.priority = sel.value; ctx.persist(); }
      });
    });
    container.querySelectorAll('[data-del-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [code, id] = btn.getAttribute('data-del-topic').split(':');
        state.materi[code].topics = state.materi[code].topics.filter((x) => x.id !== id);
        ctx.persist();
        U.toast('Topik materi dihapus.', 'info');
        ctx.rerender();
      });
    });
    container.querySelectorAll('[data-add-topic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.getAttribute('data-add-topic');
        U.openModal({
          title: 'Tambah Topik — ' + code,
          size: 'sm',
          body: '<form id="t-form" class="flex" style="flex-direction:column;gap:12px">' +
            '<div class="field"><label for="t-title">Judul Topik *</label><input class="input" id="t-title" required placeholder="cth: Matriks & Transformasi"></div>' +
            '<div class="field"><label for="t-prio">Tingkat Kesulitan / Prioritas</label><select class="select" id="t-prio"><option>Mudah</option><option selected>Sedang</option><option>Sulit</option></select></div>' +
          '</form>',
          footer: '<button type="button" class="btn btn-ghost" id="m-cancel">Batal</button><button type="submit" form="t-form" class="btn btn-primary">Simpan</button>',
          onMount: (el, close) => {
            el.querySelector('#m-cancel').addEventListener('click', close);
            el.querySelector('#t-form').addEventListener('submit', (e) => {
              e.preventDefault();
              const title = el.querySelector('#t-title').value.trim();
              if (!title) return;
              state.materi[code].topics.push({
                id: U.uid('top'),
                title,
                status: 'Belum',
                priority: el.querySelector('#t-prio').value
              });
              ctx.persist();
              close();
              U.toast('Topik ditambahkan ke ' + code + '.', 'success');
              ctx.rerender();
            });
          }
        });
      });
    });
    container.querySelectorAll('[data-save-formula]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.getAttribute('data-save-formula');
        state.materi[code].formulas = container.querySelector('#note-' + code).value;
        ctx.persist();
        U.toast('Catatan rumus ' + code + ' tersimpan!', 'success');
      });
    });
    container.querySelectorAll('[data-start-subtimer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.getAttribute('data-start-subtimer');
        ctx.timer.configure({ mode: 'stopwatch', subtest: code, technique: 'Latihan ' + code });
        ctx.navigate('timer');
        U.toast('Timer disiapkan dalam mode Stopwatch untuk subtes ' + code + '.', 'info');
      });
    });
  }

  /* -------------------------------------------------------------------
   * 3. TEKNIK BELAJAR & TIMER FOKUS + STATISTIK DURASI
   * ------------------------------------------------------------------- */
  function renderTimerStudy(container, ctx) {
    const state = ctx.state;
    const t = ctx.timer.getState();

    // Hitung statistik harian & mingguan
    const todayIso = U.todayISO();
    const weekCut = Date.now() - 7 * 86400000;
    let todayMins = 0, weekMins = 0, totalMins = 0;
    (state.studyLogs || []).forEach((l) => {
      const m = Number(l.minutes) || 0;
      totalMins += m;
      if (l.date === todayIso) todayMins += m;
      const d = U.parseLocalDate(l.date);
      if (d && d.getTime() >= weekCut) weekMins += m;
    });

    // Hitung streak
    const daySet = new Set((state.studyLogs || []).filter((l) => (Number(l.minutes) || 0) > 0).map((l) => l.date));
    let streak = 0;
    for (let i = 0; i < 60; i++) {
      const iso = U.addDaysISO(todayIso, -i);
      if (daySet.has(iso)) streak += 1;
      else if (i > 0) break;
    }

    const modeTitle = t.mode === 'pomodoro'
      ? (t.phase === 'break' ? 'Istirahat Pomodoro' : 'Fokus Pomodoro (' + t.workMin + '/' + t.breakMin + ')')
      : (t.mode === 'utbk' ? 'Simulasi UTBK Penuh (195 Menit)' : 'Stopwatch Latihan Subtes');

    const ringCirc = 2 * Math.PI * 92;
    const progressRatio = ctx.timer.getProgress();
    const dashOffset = ringCirc * (1 - progressRatio);
    const ringColor = t.phase === 'break' ? '#10b981' : (t.mode === 'utbk' ? '#8b5cf6' : '#3b82f6');

    container.innerHTML = [
      '<div class="view-header">',
      '  <div>',
      '    <h1 class="view-title">Teknik Belajar &amp; Timer Fokus</h1>',
      '    <p class="view-desc">Pilih metode belajar terbukti efektif, jalankan Timer multi-mode (tetap aktif saat pindah tab), dan pantau statistik mingguan.</p>',
      '  </div>',
      '  <button type="button" class="btn btn-secondary" id="btn-manual-studylog">' + I('plus', 16) + ' Catat Sesi Manual</button>',
      '</div>',

      // Timer Multi-Mode + Statistik
      '<section class="timer-shell">',
      '  <div class="card timer-display-card">',
      '    <div class="tabs">',
      '      <button type="button" class="tab-btn' + (t.mode === 'pomodoro' ? ' active' : '') + '" data-tmode="pomodoro">Pomodoro</button>',
      '      <button type="button" class="tab-btn' + (t.mode === 'utbk' ? ' active' : '') + '" data-tmode="utbk">Simulasi 195 mnt</button>',
      '      <button type="button" class="tab-btn' + (t.mode === 'stopwatch' ? ' active' : '') + '" data-tmode="stopwatch">Stopwatch</button>',
      '    </div>',

      t.mode === 'pomodoro' ? (
        '<div class="flex gap-2 flex-wrap justify-content">' +
          '<button type="button" class="btn ' + (t.workMin === 25 ? 'btn-primary' : 'btn-ghost') + ' btn-xs" data-pomo="25:5">25 / 5 Menit</button>' +
          '<button type="button" class="btn ' + (t.workMin === 50 ? 'btn-primary' : 'btn-ghost') + ' btn-xs" data-pomo="50:10">50 / 10 Menit</button>' +
          '<span class="badge badge-muted">Siklus #' + t.cycles + '</span>' +
        '</div>'
      ) : '',

      '    <div class="flex items-center gap-2">' +
      '      <label class="text-xs text-muted" for="timer-subtest-sel">Subtes:</label>' +
      '      <select class="mini-select" id="timer-subtest-sel">' +
             D.SUBTEST_META.map((m) => '<option value="' + m.code + '"' + (t.subtest === m.code ? ' selected' : '') + '>' + m.code + ' — ' + m.name + '</option>').join('') +
      '      </select>' +
      '    </div>',

      '    <div class="timer-ring-wrap">',
      '      <svg width="210" height="210" viewBox="0 0 210 210">',
      '        <circle cx="105" cy="105" r="92" fill="none" stroke="var(--surface-2)" stroke-width="11"/>',
      '        <circle id="timer-ring-arc" cx="105" cy="105" r="92" fill="none" stroke="' + ringColor + '" stroke-width="11" stroke-linecap="round" stroke-dasharray="' + ringCirc.toFixed(2) + '" stroke-dashoffset="' + dashOffset.toFixed(2) + '"/>',
      '      </svg>',
      '      <div>',
      '        <div class="timer-time" id="timer-big-display">' + ctx.timer.getFormattedTime() + '</div>',
      '        <div class="timer-phase" id="timer-phase-label">' + U.esc(modeTitle) + '</div>',
      '        <div class="text-xs text-muted mt-2">' + U.esc(t.technique || '') + '</div>',
      '      </div>',
      '    </div>',

      '    <div class="timer-controls">',
      '      <button type="button" class="btn btn-primary btn-lg" id="btn-timer-toggle">' + (t.running ? I('pause', 18) + ' Jeda' : I('play', 18) + ' Mulai') + '</button>',
      '      <button type="button" class="btn btn-secondary" id="btn-timer-reset">' + I('rotateCcw', 16) + ' Reset</button>',
      '      <button type="button" class="btn btn-success" id="btn-timer-save">' + I('save', 16) + ' Simpan Log</button>',
      '    </div>',
      '    <p class="text-xs text-muted" style="margin:0">' + (t.mode === 'utbk' ? 'Simulasi UTBK: 90 soal TPS (90 mnt) + 70 soal Tes Literasi (105 mnt) = 195 menit.' : 'Notifikasi suara otomatis aktif saat sesi selesai.') + '</p>',
      '  </div>',

      // Statistik Belajar Harian / Mingguan
      '  <div class="card" style="display:flex;flex-direction:column;gap:14px">',
      '    <div class="section-header" style="margin-bottom:0">',
      '      <div><h2 class="section-title">' + I('flame', 18) + ' Statistik Durasi Belajar</h2><p class="section-sub">Tersimpan otomatis di browser (localStorage)</p></div>',
      '    </div>',
      '    <div class="grid grid-3" style="gap:10px">',
      '      <div class="card card-compact" style="background:var(--surface-2)"><div class="text-xs text-muted">Hari Ini</div><div class="font-bold" style="font-size:1.25rem">' + U.formatMinutesHuman(todayMins) + '</div></div>',
      '      <div class="card card-compact" style="background:var(--surface-2)"><div class="text-xs text-muted">7 Hari Terakhir</div><div class="font-bold" style="font-size:1.25rem">' + U.formatMinutesHuman(weekMins) + '</div></div>',
      '      <div class="card card-compact" style="background:var(--surface-2)"><div class="text-xs text-muted">Streak Aktif</div><div class="font-bold" style="font-size:1.25rem">' + streak + ' hari</div></div>',
      '    </div>',
      '    <div class="chart-box" id="study-week-chart" style="min-height:190px"></div>',
      '    <div class="text-xs text-muted">Total akumulasi semua sesi: <strong>' + U.formatMinutesHuman(totalMins) + '</strong></div>',
      '  </div>',
      '</section>',

      // Kartu Teknik Belajar
      '<section>',
      '  <div class="section-header">',
      '    <div><h2 class="section-title">' + I('sparkles', 18) + ' Kartu Teknik Belajar Efektif</h2><p class="section-sub">Klik "Mulai dengan Timer" untuk langsung menerapkan teknik pilihanmu.</p></div>',
      '  </div>',
      '  <div class="grid grid-auto">',
      D.STUDY_TECHNIQUES.map((tech) =>
        '<article class="card tech-card" style="border-top-color:' + tech.color + '">' +
          '<div class="flex items-center justify-between gap-2">' +
            '<h3 class="card-title" style="margin:0">' + U.esc(tech.title) + '</h3>' +
            '<span class="badge badge-muted">' + U.esc(tech.badge) + '</span>' +
          '</div>' +
          '<p class="text-sm text-muted" style="margin:0">' + U.esc(tech.summary) + '</p>' +
          '<ol class="tech-steps">' + tech.steps.map((s) => '<li>' + U.esc(s) + '</li>').join('') + '</ol>' +
          '<div class="text-xs text-muted"><strong>Cocok untuk:</strong> ' + U.esc(tech.bestFor) + '</div>' +
          '<div class="flex gap-2 flex-wrap" style="margin-top:auto">' +
            '<button type="button" class="btn btn-primary btn-xs" data-launch-tech="' + tech.id + '">' + I('play', 12) + ' Mulai dengan Timer</button>' +
            (tech.id === 'spaced-repetition' ? '<button type="button" class="btn btn-secondary btn-xs" id="btn-gen-sr">' + I('calendar', 12) + ' Jadwalkan H+1/3/7/14</button>' : '') +
          '</div>' +
        '</article>'
      ).join(''),
      '  </div>',
      '</section>',

      // Riwayat Sesi Belajar
      '<section class="card">',
      '  <div class="section-header">',
      '    <div><h2 class="section-title">Riwayat Sesi Belajar Terbaru</h2></div>',
      '  </div>',
      state.studyLogs.length ? (
        '<div class="table-wrap"><table><thead><tr><th>Tanggal</th><th>Subtes</th><th>Teknik / Mode</th><th>Durasi</th><th>Catatan</th><th></th></tr></thead><tbody>' +
        state.studyLogs.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 12).map((l) =>
          '<tr>' +
            '<td class="text-xs">' + U.formatDateID(l.date, true) + '</td>' +
            '<td><span class="badge badge-primary">' + U.esc(l.subtest || 'Umum') + '</span></td>' +
            '<td class="text-xs">' + U.esc(l.technique || l.mode) + '</td>' +
            '<td class="font-bold tabular">' + U.formatMinutesHuman(l.minutes) + '</td>' +
            '<td class="text-xs text-muted">' + U.esc(l.note || '-') + '</td>' +
            '<td><button type="button" class="btn-icon" style="width:26px;height:26px;color:var(--danger-text)" data-del-slog="' + l.id + '" title="Hapus">' + I('trash', 12) + '</button></td>' +
          '</tr>'
        ).join('') +
        '</tbody></table></div>'
      ) : '<div class="empty-state" style="padding:18px"><p>Belum ada riwayat sesi belajar.</p></div>',
      '</section>'
    ].join('');

    C.renderStudyWeekChart(container.querySelector('#study-week-chart'), state.studyLogs);

    // Handlers Timer
    container.querySelectorAll('[data-tmode]').forEach((b) => {
      b.addEventListener('click', () => {
        ctx.timer.configure({ mode: b.getAttribute('data-tmode') });
        ctx.rerender();
      });
    });
    container.querySelectorAll('[data-pomo]').forEach((b) => {
      b.addEventListener('click', () => {
        const [w, br] = b.getAttribute('data-pomo').split(':').map(Number);
        ctx.timer.configure({ mode: 'pomodoro', workMin: w, breakMin: br, technique: 'Pomodoro ' + w + ' / ' + br });
        ctx.rerender();
      });
    });
    container.querySelector('#timer-subtest-sel').addEventListener('change', (e) => {
      ctx.timer.configure({ subtest: e.target.value }, true);
    });
    container.querySelector('#btn-timer-toggle').addEventListener('click', () => {
      ctx.timer.toggle();
      ctx.rerender();
    });
    container.querySelector('#btn-timer-reset').addEventListener('click', () => {
      ctx.timer.reset();
      ctx.rerender();
    });
    container.querySelector('#btn-timer-save').addEventListener('click', () => {
      const mins = ctx.timer.saveCurrentSession();
      if (mins === null) return;
      ctx.rerender();
    });
    container.querySelectorAll('[data-launch-tech]').forEach((b) => {
      b.addEventListener('click', () => {
        const tech = D.STUDY_TECHNIQUES.find((x) => x.id === b.getAttribute('data-launch-tech'));
        if (!tech) return;
        ctx.timer.configure({
          mode: tech.mode,
          workMin: tech.workMin,
          breakMin: tech.breakMin,
          technique: tech.title
        });
        ctx.rerender();
        const toggleBtn = container.querySelector('#btn-timer-toggle');
        if (toggleBtn) {
          toggleBtn.scrollIntoView({ behavior: 'auto', block: 'center' });
          toggleBtn.focus();
        }
        U.toast('Timer siap untuk ' + tech.title + '. Klik Mulai!', 'success');
      });
    });

    const genSR = container.querySelector('#btn-gen-sr');
    if (genSR) genSR.addEventListener('click', () => openSpacedRepetitionModal(ctx));

    container.querySelector('#btn-manual-studylog').addEventListener('click', () => {
      U.openModal({
        title: 'Catat Sesi Belajar Manual',
        size: 'sm',
        body: [
          '<form id="sl-form" class="flex" style="flex-direction:column;gap:12px">',
          '  <div class="field"><label for="sl-date">Tanggal</label><input class="input" type="date" id="sl-date" required value="' + U.todayISO() + '"></div>',
          '  <div class="field"><label for="sl-sub">Subtes</label><select class="select" id="sl-sub">' + D.SUBTEST_META.map((m) => '<option value="' + m.code + '">' + m.code + ' — ' + m.name + '</option>').join('') + '</select></div>',
          '  <div class="field"><label for="sl-min">Durasi (menit) *</label><input class="input tabular" type="number" min="1" max="600" required id="sl-min" value="30"></div>',
          '  <div class="field"><label for="sl-tech">Teknik</label><input class="input" id="sl-tech" value="Latihan Mandiri"></div>',
          '  <div class="field"><label for="sl-note">Catatan</label><input class="input" id="sl-note" placeholder="Materi yang dipelajari"></div>',
          '</form>'
        ].join(''),
        footer: '<button type="button" class="btn btn-ghost" id="m-cancel">Batal</button><button type="submit" form="sl-form" class="btn btn-primary">Simpan</button>',
        onMount: (el, close) => {
          el.querySelector('#m-cancel').addEventListener('click', close);
          el.querySelector('#sl-form').addEventListener('submit', (e) => {
            e.preventDefault();
            ctx.state.studyLogs.unshift({
              id: U.uid('slog'),
              date: el.querySelector('#sl-date').value,
              subtest: el.querySelector('#sl-sub').value,
              mode: 'manual',
              technique: el.querySelector('#sl-tech').value.trim() || 'Manual',
              minutes: Math.max(1, Number(el.querySelector('#sl-min').value) || 1),
              note: el.querySelector('#sl-note').value.trim()
            });
            ctx.persist();
            close();
            U.toast('Sesi belajar ditambahkan!', 'success');
            ctx.rerender();
          });
        }
      });
    });

    container.querySelectorAll('[data-del-slog]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-del-slog');
        state.studyLogs = state.studyLogs.filter((l) => l.id !== id);
        ctx.persist();
        ctx.rerender();
      });
    });
  }

  function openSpacedRepetitionModal(ctx) {
    U.openModal({
      title: 'Buat Jadwal Spaced Repetition',
      subtitle: 'Otomatis menambahkan agenda review H+1, H+3, H+7, dan H+14 ke Kalender Terpadu (Hijau).',
      size: 'sm',
      body: '<form id="sr-form" class="flex" style="flex-direction:column;gap:12px">' +
        '<div class="field"><label for="sr-topic">Topik yang Dipelajari Hari Ini *</label><input class="input" id="sr-topic" required placeholder="cth: Silogisme Deduktif PU"></div>' +
        '<div class="field"><label for="sr-date">Tanggal Mulai (Hari H)</label><input class="input" type="date" id="sr-date" required value="' + U.todayISO() + '"></div>' +
      '</form>',
      footer: '<button type="button" class="btn btn-ghost" id="m-cancel">Batal</button><button type="submit" form="sr-form" class="btn btn-primary">Tambahkan ke Kalender</button>',
      onMount: (el, close) => {
        el.querySelector('#m-cancel').addEventListener('click', close);
        el.querySelector('#sr-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const topic = el.querySelector('#sr-topic').value.trim();
          const base = el.querySelector('#sr-date').value;
          if (!topic) return;
          [1, 3, 7, 14].forEach((offset) => {
            const d = U.addDaysISO(base, offset);
            ctx.state.customEvents.push({
              id: U.uid('ev'),
              title: 'Review H+' + offset + ': ' + topic,
              date: d,
              endDate: d,
              category: 'study',
              time: '19.00 WIB',
              desc: 'Sesi Spaced Repetition otomatis dari materi yang dipelajari pada ' + U.formatDateID(base, true) + '.'
            });
          });
          ctx.persist();
          close();
          U.toast('4 jadwal review (H+1, H+3, H+7, H+14) ditambahkan ke Kalender!', 'success');
        });
      }
    });
  }

  /* -------------------------------------------------------------------
   * 4. KALENDER TERPADU
   * ------------------------------------------------------------------- */
  function collectAllCalendarEvents(state) {
    const events = [];
    // Biru: Resmi SNPMB (SNBP & SNBT)
    D.OFFICIAL_SNBP_2027.concat(D.OFFICIAL_SNBT_2027).forEach((ev) => {
      events.push({
        id: ev.id,
        title: '[' + ev.category + '] ' + ev.title,
        date: ev.start,
        endDate: ev.end,
        category: 'snpmb',
        time: ev.cutoff,
        desc: ev.desc,
        source: 'official'
      });
    });
    // Ungu: Jalur Mandiri PTN (otomatis dari tab Linimasa)
    (state.mandiri || []).forEach((m) => {
      events.push({
        id: m.id + '-reg',
        title: m.ptn + ' — Daftar ' + m.namaJalur,
        date: m.pendaftaranMulai,
        endDate: m.pendaftaranSelesai,
        category: 'mandiri',
        time: 'Portal PMB',
        desc: m.catatan || 'Periode pendaftaran jalur mandiri.',
        source: 'mandiri'
      });
      if (m.ujianTanggal) {
        events.push({
          id: m.id + '-exam',
          title: m.ptn + ' — Ujian ' + m.namaJalur,
          date: m.ujianTanggal,
          endDate: m.ujianTanggal,
          category: 'mandiri',
          time: 'Sesuai kartu',
          desc: 'Pelaksanaan ujian jalur mandiri.',
          source: 'mandiri'
        });
      }
      if (m.pengumumanTanggal) {
        events.push({
          id: m.id + '-res',
          title: m.ptn + ' — Pengumuman ' + m.namaJalur,
          date: m.pengumumanTanggal,
          endDate: m.pengumumanTanggal,
          category: 'mandiri',
          time: 'Portal PMB',
          desc: 'Pengumuman hasil seleksi jalur mandiri.',
          source: 'mandiri'
        });
      }
    });
    // Hijau & Oranye: Custom Agenda (Belajar/Review, Tryout & Deadline)
    (state.customEvents || []).forEach((ev) => {
      events.push(Object.assign({}, ev, { endDate: ev.endDate || ev.date, source: 'custom' }));
    });
    return events;
  }

  function renderCalendar(container, ctx) {
    const state = ctx.state;
    const allEvents = collectAllCalendarEvents(state).filter((ev) => calFilters[ev.category]);

    const firstDay = new Date(calYear, calMonth, 1);
    const startOffset = firstDay.getDay(); // 0=Sun
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const prevMonthDays = new Date(calYear, calMonth, 0).getDate();
    const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;
    const todayStr = U.todayISO();

    const pad2 = (n) => String(n).padStart(2, '0');
    const makeIso = (y, m0, d) => {
      const dt = new Date(y, m0, d);
      return dt.getFullYear() + '-' + pad2(dt.getMonth() + 1) + '-' + pad2(dt.getDate());
    };

    const eventsOnDate = (iso) => allEvents.filter((ev) => iso >= ev.date && iso <= ev.endDate);

    const cells = [];
    for (let i = 0; i < totalCells; i++) {
      let iso, dayNum, isOther = false;
      if (i < startOffset) {
        dayNum = prevMonthDays - startOffset + i + 1;
        iso = makeIso(calYear, calMonth - 1, dayNum);
        isOther = true;
      } else if (i >= startOffset + daysInMonth) {
        dayNum = i - startOffset - daysInMonth + 1;
        iso = makeIso(calYear, calMonth + 1, dayNum);
        isOther = true;
      } else {
        dayNum = i - startOffset + 1;
        iso = makeIso(calYear, calMonth, dayNum);
      }
      const dayEvents = eventsOnDate(iso);
      const cls = 'cal-cell' + (isOther ? ' other-month' : '') + (iso === todayStr ? ' today' : '') + (iso === calSelectedDate ? ' selected' : '');
      cells.push(
        '<button type="button" class="' + cls + '" data-cal-day="' + iso + '">' +
          '<span class="cal-day-num">' + dayNum + '</span>' +
          '<span class="cal-dots">' +
            dayEvents.slice(0, 2).map((ev) => '<span class="cal-chip ' + ev.category + '">' + U.esc(ev.title) + '</span>').join('') +
            (dayEvents.length > 2 ? '<span class="cal-more">+' + (dayEvents.length - 2) + ' lagi</span>' : '') +
          '</span>' +
        '</button>'
      );
    }

    const selectedEvents = eventsOnDate(calSelectedDate);
    const catLabel = {
      snpmb: 'Resmi SNPMB',
      mandiri: 'Jalur Mandiri PTN',
      study: 'Belajar / Review',
      tryout: 'Tryout & Deadline'
    };

    container.innerHTML = [
      '<div class="view-header">',
      '  <div>',
      '    <h1 class="view-title">Kalender Terpadu</h1>',
      '    <p class="view-desc">Semua jadwal SNPMB, Jalur Mandiri, sesi belajar/review, serta jadwal Tryout &amp; deadline pribadi dalam satu tampilan.</p>',
      '  </div>',
      '  <button type="button" class="btn btn-primary" id="btn-add-event">' + I('plus', 16) + ' Tambah Agenda</button>',
      '</div>',

      // Filter Kategori
      '<div class="flex flex-wrap gap-2 items-center">',
      Object.keys(catLabel).map((k) =>
        '<button type="button" class="filter-pill' + (calFilters[k] ? ' active' : '') + '" data-cfilter="' + k + '">' +
          '<span class="dot ' + k + '"></span>' + catLabel[k] +
        '</button>'
      ).join(''),
      '</div>',

      '<section class="cal-layout">',
      '  <div class="card">',
      '    <div class="cal-head">',
      '      <div class="cal-month-title">' + U.MONTHS_ID[calMonth] + ' ' + calYear + '</div>',
      '      <div class="flex gap-2 flex-wrap">',
      '        <button type="button" class="btn btn-ghost btn-xs" id="cal-jump-today">Hari Ini</button>',
      '        <button type="button" class="btn btn-secondary btn-xs" id="cal-jump-utbk">Apr 2027 (UTBK)</button>',
      '        <button type="button" class="btn-icon" style="width:32px;height:32px" id="cal-prev" aria-label="Bulan Sebelumnya">' + I('chevronLeft', 16) + '</button>',
      '        <button type="button" class="btn-icon" style="width:32px;height:32px" id="cal-next" aria-label="Bulan Berikutnya">' + I('chevronRight', 16) + '</button>',
      '      </div>',
      '    </div>',
      '    <div class="cal-weekdays">' + U.DAYS_SHORT_ID.map((d) => '<div class="cal-wd">' + d + '</div>').join('') + '</div>',
      '    <div class="cal-grid">' + cells.join('') + '</div>',
      '  </div>',

      '  <div class="card">',
      '    <div class="section-header">',
      '      <div><h2 class="section-title">' + I('calendar', 18) + ' ' + U.formatDateID(calSelectedDate, false) + '</h2><p class="section-sub">' + selectedEvents.length + ' agenda terdaftar</p></div>',
      '      <button type="button" class="btn btn-ghost btn-xs" id="btn-add-event-day">' + I('plus', 13) + ' Agenda</button>',
      '    </div>',
      selectedEvents.length ? (
        '<div style="display:flex;flex-direction:column;gap:9px">' +
        selectedEvents.map((ev) =>
          '<div class="agenda-item ' + ev.category + '">' +
            '<div class="flex items-center justify-between gap-2">' +
              '<span class="badge ' + (ev.category === 'snpmb' ? 'badge-primary' : ev.category === 'mandiri' ? 'badge-purple' : ev.category === 'study' ? 'badge-success' : 'badge-warning') + '">' + catLabel[ev.category] + '</span>' +
              '<span class="text-xs text-muted">' + U.esc(ev.time || '') + '</span>' +
            '</div>' +
            '<div class="font-bold text-sm">' + U.esc(ev.title) + '</div>' +
            '<div class="text-xs text-muted">' + U.formatDateRangeID(ev.date, ev.endDate) + '</div>' +
            (ev.desc ? '<div class="text-xs" style="color:var(--text-2)">' + U.esc(ev.desc) + '</div>' : '') +
            (ev.source === 'custom' ? (
              '<div class="flex gap-2 mt-2">' +
                '<button type="button" class="btn btn-ghost btn-xs" data-edit-ev="' + ev.id + '">' + I('edit', 12) + ' Edit</button>' +
                '<button type="button" class="btn btn-danger btn-xs" data-del-ev="' + ev.id + '">' + I('trash', 12) + ' Hapus</button>' +
              '</div>'
            ) : '<div class="text-xs text-muted mt-2"><em>' + (ev.source === 'official' ? 'Jadwal Resmi SNPMB (otomatis)' : 'Tersinkron dari tab Linimasa Mandiri') + '</em></div>') +
          '</div>'
        ).join('') +
        '</div>'
      ) : '<div class="empty-state" style="padding:22px"><p>Tidak ada agenda pada tanggal ini.</p><button type="button" class="btn btn-primary btn-xs" id="btn-empty-add-ev">' + I('plus', 13) + ' Tambah Agenda di Tanggal Ini</button></div>',
      '  </div>',
      '</section>'
    ].join('');

    container.querySelectorAll('[data-cfilter]').forEach((b) => {
      b.addEventListener('click', () => {
        const k = b.getAttribute('data-cfilter');
        calFilters[k] = !calFilters[k];
        ctx.rerender();
      });
    });
    container.querySelector('#cal-prev').addEventListener('click', () => {
      calMonth -= 1;
      if (calMonth < 0) { calMonth = 11; calYear -= 1; }
      ctx.rerender();
    });
    container.querySelector('#cal-next').addEventListener('click', () => {
      calMonth += 1;
      if (calMonth > 11) { calMonth = 0; calYear += 1; }
      ctx.rerender();
    });
    container.querySelector('#cal-jump-today').addEventListener('click', () => {
      const now = new Date();
      calYear = now.getFullYear(); calMonth = now.getMonth(); calSelectedDate = U.todayISO();
      ctx.rerender();
    });
    container.querySelector('#cal-jump-utbk').addEventListener('click', () => {
      calYear = 2027; calMonth = 3; calSelectedDate = '2027-04-20';
      ctx.rerender();
    });
    container.querySelectorAll('[data-cal-day]').forEach((cell) => {
      cell.addEventListener('click', () => {
        const iso = cell.getAttribute('data-cal-day');
        calSelectedDate = iso;
        const d = U.parseLocalDate(iso);
        if (d) { calYear = d.getFullYear(); calMonth = d.getMonth(); }
        ctx.rerender();
      });
    });

    const addHandler = () => openEventModal(null, calSelectedDate, ctx);
    container.querySelector('#btn-add-event').addEventListener('click', addHandler);
    container.querySelector('#btn-add-event-day').addEventListener('click', addHandler);
    const emptyAdd = container.querySelector('#btn-empty-add-ev');
    if (emptyAdd) emptyAdd.addEventListener('click', addHandler);

    container.querySelectorAll('[data-edit-ev]').forEach((b) => {
      b.addEventListener('click', () => {
        const ev = state.customEvents.find((x) => x.id === b.getAttribute('data-edit-ev'));
        if (ev) openEventModal(ev, ev.date, ctx);
      });
    });
    container.querySelectorAll('[data-del-ev]').forEach((b) => {
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-del-ev');
        state.customEvents = state.customEvents.filter((x) => x.id !== id);
        ctx.persist();
        U.toast('Agenda dihapus dari kalender.', 'info');
        ctx.rerender();
      });
    });
  }

  function openEventModal(existing, defaultDate, ctx) {
    const ev = existing || {
      title: '',
      date: defaultDate || U.todayISO(),
      endDate: defaultDate || U.todayISO(),
      category: 'study',
      time: '19.00 WIB',
      desc: ''
    };
    U.openModal({
      title: existing ? 'Edit Agenda' : 'Tambah Agenda Baru',
      subtitle: 'Agenda pribadi tampil berwarna Hijau (Belajar/Review) atau Oranye (Tryout & Deadline).',
      size: 'sm',
      body: [
        '<form id="ev-form" class="flex" style="flex-direction:column;gap:12px">',
        '  <div class="field"><label for="ev-title">Judul Agenda *</label><input class="input" id="ev-title" required placeholder="cth: Tryout Nasional #4" value="' + U.esc(ev.title) + '"></div>',
        '  <div class="field"><label for="ev-cat">Kategori *</label><select class="select" id="ev-cat">' +
           '<option value="study"' + (ev.category === 'study' ? ' selected' : '') + '>Hijau — Jadwal Belajar / Review</option>' +
           '<option value="tryout"' + (ev.category === 'tryout' ? ' selected' : '') + '>Oranye — Jadwal Tryout &amp; Deadline Pribadi</option>' +
        '  </select></div>',
        '  <div class="form-grid">',
        '    <div class="field"><label for="ev-start">Tanggal Mulai *</label><input class="input" type="date" id="ev-start" required value="' + U.esc(ev.date) + '"></div>',
        '    <div class="field"><label for="ev-end">Tanggal Selesai</label><input class="input" type="date" id="ev-end" value="' + U.esc(ev.endDate || ev.date) + '"></div>',
        '  </div>',
        '  <div class="field"><label for="ev-time">Waktu</label><input class="input" id="ev-time" placeholder="cth: 08.00 WIB" value="' + U.esc(ev.time || '') + '"></div>',
        '  <div class="field"><label for="ev-desc">Catatan</label><textarea class="textarea" id="ev-desc" placeholder="Detail agenda atau target yang ingin dicapai">' + U.esc(ev.desc || '') + '</textarea></div>',
        '</form>'
      ].join(''),
      footer: '<button type="button" class="btn btn-ghost" id="m-cancel">Batal</button><button type="submit" form="ev-form" class="btn btn-primary">' + I('save', 15) + ' Simpan</button>',
      onMount: (el, close) => {
        el.querySelector('#m-cancel').addEventListener('click', close);
        el.querySelector('#ev-form').addEventListener('submit', (e) => {
          e.preventDefault();
          const start = el.querySelector('#ev-start').value;
          const end = el.querySelector('#ev-end').value || start;
          if (end < start) {
            U.toast('Tanggal selesai tidak boleh lebih awal dari tanggal mulai.', 'warning');
            return;
          }
          const item = {
            id: existing ? existing.id : U.uid('ev'),
            title: el.querySelector('#ev-title').value.trim(),
            category: el.querySelector('#ev-cat').value,
            date: start,
            endDate: end,
            time: el.querySelector('#ev-time').value.trim(),
            desc: el.querySelector('#ev-desc').value.trim()
          };
          if (existing) {
            const idx = ctx.state.customEvents.findIndex((x) => x.id === existing.id);
            if (idx >= 0) ctx.state.customEvents[idx] = item;
            U.toast('Agenda diperbarui.', 'success');
          } else {
            ctx.state.customEvents.push(item);
            calSelectedDate = start;
            const d = U.parseLocalDate(start);
            if (d) { calYear = d.getFullYear(); calMonth = d.getMonth(); }
            U.toast('Agenda baru ditambahkan!', 'success');
          }
          ctx.persist();
          close();
          ctx.rerender();
        });
      }
    });
  }

  global.RoadmapViewsStudy = {
    renderChecklist,
    renderMateri,
    renderTimerStudy,
    renderCalendar
  };
})(window);
