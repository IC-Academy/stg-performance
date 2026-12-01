/* Prototipo — barra de cumplimiento (presentación pura).
 * No lee ni escribe datos; recibe el Overall Rating (1–5) ya calculado por el backend.
 * Compliance (solo visual) = 100 + ((rating − 3) × 10). Escala 0–120 %.
 * Valores < 3 estrellas son PROVISIONALES hasta confirmación de RH. */
(function (global) {
  'use strict';
  var MAX = 120, EXPECTED = 100;
  var TXT = {
    es: { expected: 'Expected Performance', pct: 'Cumplimiento visual', stars: 'Calificación original', of: 'de 5',
          prov: 'Provisional: pendiente de confirmación de RH', formula: 'Cumplimiento = 100 + ((calificación − 3) × 10)',
          below: 'Por debajo del desempeño esperado', meets: 'Cumple lo esperado', above: 'Supera lo esperado', high: 'Supera ampliamente lo esperado', max: 'Máximo de la escala',
          aria: function (c, r) { return 'Cumplimiento ' + c + ' por ciento, calificación ' + r + ' de 5. Desempeño esperado: 100 por ciento.'; } },
    en: { expected: 'Expected Performance', pct: 'Visual compliance', stars: 'Original rating', of: 'of 5',
          prov: 'Provisional: pending HR confirmation', formula: 'Compliance = 100 + ((rating − 3) × 10)',
          below: 'Below expected performance', meets: 'Meets expectations', above: 'Above expectations', high: 'Well above expectations', max: 'Top of the scale',
          aria: function (c, r) { return 'Compliance ' + c + ' percent, rating ' + r + ' out of 5. Expected performance: 100 percent.'; } }
  };
  function clamp(n, a, b) { return Math.min(b, Math.max(a, n)); }
  function compliance(rating) { return Math.round((100 + (Number(rating) - 3) * 10) * 10) / 10; }
  function fmt(n) { return (Math.round(n * 10) / 10).toFixed(1); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  // Color progresivo: <100 ámbar (provisional); 100 verde suave; 120 verde intenso.
  function color(c, dark) {
    if (c < EXPECTED) { var t0 = clamp((c - 60) / 40, 0, 1); return 'hsl(' + lerp(22, 42, t0) + ',' + (dark ? 75 : 80) + '%,' + (dark ? 58 : 52) + '%)'; }
    var t = clamp((c - EXPECTED) / (MAX - EXPECTED), 0, 1);
    return dark ? 'hsl(145,' + lerp(40, 68, t) + '%,' + lerp(58, 40, t) + '%)' : 'hsl(145,' + lerp(42, 75, t) + '%,' + lerp(66, 30, t) + '%)';
  }
  function level(c, r, tx) {
    if (c < EXPECTED) return tx.below; if (c < 104) return tx.meets; if (c < 110) return tx.above; if (c < 120) return tx.high; return tx.max;
  }
  function star(fillPct, id) {
    var p = 'M10 1.8l2.5 5.3 5.7.7-4.2 4 1.1 5.7L10 14.7 4.9 17.5 6 11.8 1.8 7.8l5.7-.7z';
    return '<span class="ccb-star"><svg viewBox="0 0 20 20" aria-hidden="true"><defs><clipPath id="' + id + '"><rect x="0" y="0" width="' + (fillPct / 100 * 20) + '" height="20"/></clipPath></defs>' +
      '<path d="' + p + '" fill="none" stroke="#c98f00" stroke-width="1.4"/><path d="' + p + '" fill="#e0a800" clip-path="url(#' + id + ')"/></svg></span>';
  }
  var uid = 0;
  function render(container, opts) {
    opts = opts || {};
    var lang = opts.lang === 'en' ? 'en' : 'es', tx = TXT[lang], dark = opts.theme === 'dark';
    var r = clamp(Number(opts.rating), 1, 5), c = compliance(r), prov = r < 3, id = 'ccb' + (++uid);
    var stars = ''; for (var i = 0; i < 5; i++) stars += star(clamp((r - i) * 100, 0, 100), id + '-' + i);
    var col = color(c, dark);
    container.className = 'ccb'; container.setAttribute('data-theme', dark ? 'dark' : 'light');
    container.innerHTML =
      '<div class="ccb-head"><div><div class="ccb-pct">' + fmt(c) + '<small> %</small></div></div><span class="ccb-level">' + level(c, r, tx) + '</span></div>' +
      (prov ? '<div class="ccb-prov">&#9888; ' + tx.prov + '</div>' : '') +
      '<div class="ccb-scale" role="meter" aria-valuemin="0" aria-valuemax="120" aria-valuenow="' + fmt(c) + '" aria-label="' + tx.aria(fmt(c), r.toFixed(2)) + '">' +
        '<div class="ccb-marker-label">' + tx.expected + ' · 100 %</div><div class="ccb-track"><div class="ccb-fill' + (prov ? ' prov' : '') + '" style="background-color:' + col + '"></div></div>' +
        '<div class="ccb-marker"></div><div class="ccb-pointer"></div>' +
        '<div class="ccb-ticks">' + [0,20,40,60,80,100,120].map(function (v) { return '<span style="left:' + (v / MAX * 100) + '%">' + v + (v === 120 ? ' %' : '') + '</span>'; }).join('') + '</div></div>' +
      '<div class="ccb-foot"><span class="ccb-stars">' + stars + '<span>' + tx.stars + ': <b>' + r.toFixed(2) + '</b> ' + tx.of + '</span></span><span class="ccb-formula">' + tx.formula + '</span></div>';
    var fill = container.querySelector('.ccb-fill'), ptr = container.querySelector('.ccb-pointer'), w = (clamp(c, 0, MAX) / MAX * 100) + '%';
    requestAnimationFrame(function () { requestAnimationFrame(function () { fill.style.width = w; ptr.style.left = w; }); });
  }
  global.EDDComplianceBar = { render: render, compliance: compliance, color: color };
})(window);
