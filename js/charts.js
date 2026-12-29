/* =====================================================================
 * charts.js — Visualisasi Grafik SVG Interaktif (Line, Radar, Bar)
 * Offline-ready, responsif, mendukung tooltip hover & Light/Dark mode
 * ===================================================================== */
(function (global) {
  'use strict';

  const U = global.RoadmapUtils;

  function showTip(evt, html) {
    const tip = document.getElementById('chart-tooltip');
    if (!tip) return;
    tip.innerHTML = html;
    tip.classList.remove('hidden');
    const pad = 12;
    let x = evt.clientX + 14;
    let y = evt.clientY - 10;
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
    const rect = tip.getBoundingClientRect();
    if (x + rect.width > window.innerWidth - pad) x = evt.clientX - rect.width - 14;
    if (y + rect.height > window.innerHeight - pad) y = window.innerHeight - rect.height - pad;
    if (y < pad) y = pad;
    tip.style.left = x + 'px';
    tip.style.top = y + 'px';
  }

  function hideTip() {
    const tip = document.getElementById('chart-tooltip');
    if (tip) tip.classList.add('hidden');
  }

  function bindTooltips(container) {
    if (!container) return;
    container.querySelectorAll('[data-tip]').forEach((el) => {
      el.addEventListener('mouseenter', (e) => showTip(e, el.getAttribute('data-tip')));
      el.addEventListener('mousemove', (e) => showTip(e, el.getAttribute('data-tip')));
      el.addEventListener('mouseleave', hideTip);
      el.addEventListener('focus', (e) => {
        const r = el.getBoundingClientRect();
        showTip({ clientX: r.left + r.width / 2, clientY: r.top }, el.getAttribute('data-tip'));
      });
      el.addEventListener('blur', hideTip);
    });
  }

  /* 1. Line Chart: Tren Skor Rata-rata TO vs Garis Target PTN */
  function renderTrendLineChart(container, tryouts, targetAvg, targetLabel) {
    if (!container) return;
    if (!tryouts || tryouts.length === 0) {
      container.innerHTML = '<div class="empty-state" style="padding:24px"><p class="text-muted">Belum ada data Tryout. Tambahkan Tryout pertama untuk melihat grafik tren.</p></div>';
      return;
    }

    const W = 620, H = 260;
    const padL = 46, padR = 24, padT = 22, padB = 46;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const points = tryouts.map((to, i) => ({
      idx: i,
      label: 'TO ' + (i + 1),
      fullLabel: to.name,
      date: to.date,
      avg: U.calcSubtestAverage(to.scores)
    }));

    const vals = points.map((p) => p.avg).concat([targetAvg || 0]);
    const minVal = Math.max(0, Math.floor((Math.min.apply(null, vals) - 60) / 50) * 50);
    const maxVal = Math.min(1000, Math.ceil((Math.max.apply(null, vals) + 60) / 50) * 50);
    const span = Math.max(100, maxVal - minVal);

    const xOf = (i) => points.length === 1 ? padL + plotW / 2 : padL + (i / (points.length - 1)) * plotW;
    const yOf = (v) => padT + plotH - ((v - minVal) / span) * plotH;

    let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Grafik tren skor Tryout terhadap target PTN">';
    svg += '<defs><linearGradient id="trendAreaGrad" x1="0" y1="0" x2="0" y2="1">' +
           '<stop offset="0%" stop-color="#3b82f6" stop-opacity="0.32"/>' +
           '<stop offset="100%" stop-color="#3b82f6" stop-opacity="0.02"/>' +
           '</linearGradient></defs>';

    // Horizontal grid & Y labels
    const ticks = 4;
    for (let t = 0; t <= ticks; t++) {
      const val = minVal + (span / ticks) * t;
      const y = yOf(val);
      svg += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="var(--chart-grid)" stroke-width="1"/>';
      svg += '<text x="' + (padL - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="var(--chart-axis)">' + Math.round(val) + '</text>';
    }

    // Target dashed line
    if (targetAvg > 0) {
      const ty = yOf(targetAvg);
      svg += '<line x1="' + padL + '" y1="' + ty.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + ty.toFixed(1) + '" stroke="#f59e0b" stroke-width="2" stroke-dasharray="6 5"/>';
      svg += '<text x="' + (W - padR) + '" y="' + (ty - 6).toFixed(1) + '" text-anchor="end" font-size="10.5" font-weight="700" fill="#f59e0b">Target ' + U.formatScore(targetAvg, 0) + '</text>';
    }

    // Area + line
    const lineCoords = points.map((p, i) => xOf(i).toFixed(1) + ',' + yOf(p.avg).toFixed(1));
    if (points.length >= 2) {
      const areaD = 'M' + xOf(0).toFixed(1) + ',' + (padT + plotH) + ' L' + lineCoords.join(' L') + ' L' + xOf(points.length - 1).toFixed(1) + ',' + (padT + plotH) + ' Z';
      svg += '<path d="' + areaD + '" fill="url(#trendAreaGrad)"/>';
      svg += '<polyline points="' + lineCoords.join(' ') + '" fill="none" stroke="#3b82f6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    }

    // Data nodes
    points.forEach((p, i) => {
      const x = xOf(i);
      const y = yOf(p.avg);
      const gap = targetAvg > 0 ? p.avg - targetAvg : 0;
      const gapStr = targetAvg > 0 ? ('<br>Gap vs Target: <b>' + (gap >= 0 ? '+' : '') + U.formatScore(gap, 1) + '</b>') : '';
      const tip = U.esc(p.fullLabel) + '<br>' + U.esc(U.formatDateID(p.date, true)) + '<br>Rata-rata: <b>' + U.formatScore(p.avg, 1) + '</b>' + gapStr;

      svg += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="14" fill="transparent" tabindex="0" data-tip="' + U.esc(tip) + '" style="cursor:pointer"/>';
      svg += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="5.5" fill="#3b82f6" stroke="var(--surface)" stroke-width="2.5" pointer-events="none"/>';
      svg += '<text x="' + x.toFixed(1) + '" y="' + (y - 11).toFixed(1) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text)">' + U.formatScore(p.avg, 0) + '</text>';
      svg += '<text x="' + x.toFixed(1) + '" y="' + (H - 22) + '" text-anchor="middle" font-size="11" font-weight="600" fill="var(--chart-axis)">' + p.label + '</text>';
      svg += '<text x="' + x.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="9.5" fill="var(--text-faint)">' + U.esc(p.date.slice(5)) + '</text>';
    });

    svg += '</svg>';
    container.innerHTML = svg +
      '<div class="chart-legend">' +
      '  <span class="legend-item"><span class="legend-dot" style="background:#3b82f6"></span> Rata-rata Tryout</span>' +
      (targetAvg > 0 ? '  <span class="legend-item"><span class="legend-dash"></span> Target ' + U.esc(targetLabel || 'PTN') + ' (' + U.formatScore(targetAvg, 0) + ')</span>' : '') +
      '</div>';
    bindTooltips(container);
  }

  /* 2. Radar Chart: Perbandingan 7 Subtes (Skor TO vs Target) */
  function renderRadarChart(container, gaps) {
    if (!container) return;
    if (!gaps || gaps.length === 0) {
      container.innerHTML = '<div class="empty-state" style="padding:24px"><p class="text-muted">Belum ada data subtes untuk ditampilkan.</p></div>';
      return;
    }

    const W = 380, H = 310;
    const cx = W / 2, cy = H / 2 + 4, R = 104;
    const n = gaps.length;
    const angle = (i) => (Math.PI * 2 * i) / n - Math.PI / 2;
    const pt = (val, i) => {
      const r = (Math.max(0, Math.min(1000, val)) / 1000) * R;
      const a = angle(i);
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    };

    let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Radar chart perbandingan 7 subtes">';

    // Rings (200, 400, 600, 800, 1000)
    [200, 400, 600, 800, 1000].forEach((lvl) => {
      const pts = gaps.map((_, i) => pt(lvl, i).map((v) => v.toFixed(1)).join(',')).join(' ');
      svg += '<polygon points="' + pts + '" fill="none" stroke="var(--chart-grid)" stroke-width="1"/>';
    });

    // Spokes & Labels
    gaps.forEach((g, i) => {
      const [ox, oy] = pt(1000, i);
      const [lx, ly] = pt(1210, i);
      svg += '<line x1="' + cx + '" y1="' + cy + '" x2="' + ox.toFixed(1) + '" y2="' + oy.toFixed(1) + '" stroke="var(--chart-grid)" stroke-width="1"/>';
      svg += '<text x="' + lx.toFixed(1) + '" y="' + (ly + 4).toFixed(1) + '" text-anchor="middle" font-size="11.5" font-weight="800" fill="var(--text)">' + U.esc(g.code) + '</text>';
    });

    // Target polygon
    const tPts = gaps.map((g, i) => pt(g.target, i).map((v) => v.toFixed(1)).join(',')).join(' ');
    svg += '<polygon points="' + tPts + '" fill="rgba(245,158,11,0.12)" stroke="#f59e0b" stroke-width="2" stroke-dasharray="5 4"/>';

    // Actual polygon
    const aPts = gaps.map((g, i) => pt(g.actual, i).map((v) => v.toFixed(1)).join(',')).join(' ');
    svg += '<polygon points="' + aPts + '" fill="rgba(59,130,246,0.28)" stroke="#3b82f6" stroke-width="2.5"/>';

    // Interactive vertex dots
    gaps.forEach((g, i) => {
      const [ax, ay] = pt(g.actual, i);
      const sign = g.gap >= 0 ? '+' : '';
      const tip = '<b>' + U.esc(g.code) + ' — ' + U.esc(g.name) + '</b><br>Skor TO: <b>' + g.actual + '</b><br>Target: <b>' + g.target + '</b><br>Gap: <b>' + sign + g.gap + '</b>';
      svg += '<circle cx="' + ax.toFixed(1) + '" cy="' + ay.toFixed(1) + '" r="13" fill="transparent" tabindex="0" data-tip="' + U.esc(tip) + '" style="cursor:pointer"/>';
      svg += '<circle cx="' + ax.toFixed(1) + '" cy="' + ay.toFixed(1) + '" r="4.2" fill="#3b82f6" stroke="var(--surface)" stroke-width="2" pointer-events="none"/>';
    });

    // Center scale hint
    svg += '<text x="' + (cx + 4) + '" y="' + (cy - R * 0.6 + 3) + '" font-size="9" fill="var(--text-faint)">600</text>';
    svg += '<text x="' + (cx + 4) + '" y="' + (cy - R * 0.8 + 3) + '" font-size="9" fill="var(--text-faint)">800</text>';
    svg += '</svg>';

    container.innerHTML = svg +
      '<div class="chart-legend" style="justify-content:center">' +
      '  <span class="legend-item"><span class="legend-dot" style="background:#3b82f6"></span> Skor TO</span>' +
      '  <span class="legend-item"><span class="legend-dash"></span> Target PTN</span>' +
      '</div>';
    bindTooltips(container);
  }

  /* 3. Grouped Bar Chart: 7 Subtes (Skor TO vs Target) */
  function renderSubtestBarChart(container, gaps) {
    if (!container) return;
    if (!gaps || gaps.length === 0) {
      container.innerHTML = '<div class="empty-state" style="padding:24px"><p class="text-muted">Belum ada data subtes.</p></div>';
      return;
    }

    const W = 540, H = 290;
    const padL = 42, padR = 16, padT = 18, padB = 40;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const yOf = (v) => padT + plotH - (Math.max(0, Math.min(1000, v)) / 1000) * plotH;

    let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Diagram batang perbandingan 7 subtes">';
    [0, 250, 500, 750, 1000].forEach((val) => {
      const y = yOf(val);
      svg += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="var(--chart-grid)" stroke-width="1"/>';
      svg += '<text x="' + (padL - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="10.5" fill="var(--chart-axis)">' + val + '</text>';
    });

    const groupW = plotW / gaps.length;
    const barW = Math.min(22, groupW * 0.3);

    gaps.forEach((g, i) => {
      const gx = padL + i * groupW + groupW / 2;
      const ay = yOf(g.actual);
      const ah = Math.max(2, padT + plotH - ay);
      const ty = yOf(g.target);
      const th = Math.max(2, padT + plotH - ty);
      const sign = g.gap >= 0 ? '+' : '';
      const tip = '<b>' + U.esc(g.code) + ' — ' + U.esc(g.name) + '</b><br>Skor TO: <b>' + g.actual + '</b><br>Target: <b>' + g.target + '</b><br>Gap: <b>' + sign + g.gap + '</b>';

      svg += '<rect x="' + (gx - barW - 2).toFixed(1) + '" y="' + ay.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + ah.toFixed(1) + '" rx="4" fill="' + (g.gap >= 0 ? '#10b981' : '#3b82f6') + '" data-tip="' + U.esc(tip) + '" tabindex="0" style="cursor:pointer"/>';
      svg += '<rect x="' + (gx + 2).toFixed(1) + '" y="' + ty.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + th.toFixed(1) + '" rx="4" fill="#f59e0b" opacity="0.65" data-tip="' + U.esc(tip) + '" style="cursor:pointer"/>';
      svg += '<text x="' + (gx - barW / 2 - 2).toFixed(1) + '" y="' + (ay - 5).toFixed(1) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--text)">' + g.actual + '</text>';
      svg += '<text x="' + gx.toFixed(1) + '" y="' + (H - 18) + '" text-anchor="middle" font-size="11" font-weight="800" fill="var(--text)">' + U.esc(g.code) + '</text>';
    });
    svg += '</svg>';

    container.innerHTML = svg +
      '<div class="chart-legend" style="justify-content:center">' +
      '  <span class="legend-item"><span class="legend-dot" style="background:#3b82f6"></span> Skor TO (belum capai target)</span>' +
      '  <span class="legend-item"><span class="legend-dot" style="background:#10b981"></span> Skor TO (capai target)</span>' +
      '  <span class="legend-item"><span class="legend-dot" style="background:#f59e0b;opacity:0.75"></span> Target PTN</span>' +
      '</div>';
    bindTooltips(container);
  }

  /* 4. Bar Chart Mingguan Durasi Belajar (7 hari terakhir) */
  function renderStudyWeekChart(container, logs) {
    if (!container) return;
    const days = [];
    const today = new Date();
    const map = {};
    (logs || []).forEach((l) => {
      map[l.date] = (map[l.date] || 0) + (Number(l.minutes) || 0);
    });
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today.getTime() - i * 86400000);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const iso = y + '-' + m + '-' + day;
      days.push({
        iso,
        label: U.DAYS_SHORT_ID[d.getDay()],
        shortDate: d.getDate() + '/' + (d.getMonth() + 1),
        mins: map[iso] || 0
      });
    }

    const maxM = Math.max(60, Math.ceil(Math.max.apply(null, days.map((d) => d.mins)) / 30) * 30);
    const W = 480, H = 195;
    const padL = 38, padR = 14, padT = 18, padB = 38;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const yOf = (v) => padT + plotH - (v / maxM) * plotH;

    let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Grafik durasi belajar 7 hari terakhir">';
    [0, maxM / 2, maxM].forEach((val) => {
      const y = yOf(val);
      svg += '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="var(--chart-grid)" stroke-width="1"/>';
      svg += '<text x="' + (padL - 6) + '" y="' + (y + 3.5).toFixed(1) + '" text-anchor="end" font-size="10" fill="var(--chart-axis)">' + Math.round(val) + 'm</text>';
    });

    const slotW = plotW / 7;
    const barW = Math.min(34, slotW * 0.56);
    days.forEach((d, i) => {
      const cx = padL + i * slotW + slotW / 2;
      const y = yOf(d.mins);
      const h = Math.max(d.mins > 0 ? 4 : 2, padT + plotH - y);
      const fill = d.mins > 0 ? '#10b981' : 'var(--border)';
      const tip = '<b>' + d.label + ', ' + U.esc(U.formatDateID(d.iso, true)) + '</b><br>Durasi: <b>' + U.formatMinutesHuman(d.mins) + '</b>';
      svg += '<rect x="' + (cx - barW / 2).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="6" fill="' + fill + '" data-tip="' + U.esc(tip) + '" tabindex="0" style="cursor:pointer"/>';
      if (d.mins > 0) {
        svg += '<text x="' + cx.toFixed(1) + '" y="' + (y - 5).toFixed(1) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="var(--text)">' + d.mins + '</text>';
      }
      svg += '<text x="' + cx.toFixed(1) + '" y="' + (H - 18) + '" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--text-2)">' + d.label + '</text>';
      svg += '<text x="' + cx.toFixed(1) + '" y="' + (H - 5) + '" text-anchor="middle" font-size="9" fill="var(--text-faint)">' + d.shortDate + '</text>';
    });
    svg += '</svg>';
    container.innerHTML = svg;
    bindTooltips(container);
  }

  global.RoadmapCharts = {
    renderTrendLineChart,
    renderRadarChart,
    renderSubtestBarChart,
    renderStudyWeekChart
  };
})(window);
