/* Barra de cumplimiento — SOLO PRESENTACIÓN.
 * Recibe el Overall Rating (1–5) ya calculado por el backend y lo transforma para mostrarlo.
 * Compliance (visual) = 100 + ((rating − 3) × 10). Escala 0–120 %. Nunca se persiste ni se envía.
 * Valores < 3 estrellas son PROVISIONALES hasta confirmación de RH. */
(function (global) {
  'use strict';
  var MAX = 120, EXPECTED = 100, uid = 0;
  var TXT = {
    es: { expShort: 'Esperado', expected: 'Expected Performance', stars: 'Calificación original', of: 'de 5', prov: 'Provisional: pendiente de confirmación de RH',
          formula: 'Cumplimiento = 100 + ((calificación − 3) × 10)', below: 'Por debajo del desempeño esperado', meets: 'Cumple lo esperado', above: 'Supera lo esperado',
          high: 'Supera ampliamente lo esperado', max: 'Máximo de la escala', pending: 'Pendiente de conciliación',
          pendingNote: 'Autoevaluación histórica guardada con un cálculo anterior; no se muestra como resultado definitivo.', none: 'Sin resultado' },
    en: { expShort: 'Expected', expected: 'Expected Performance', stars: 'Original rating', of: 'of 5', prov: 'Provisional: pending HR confirmation',
          formula: 'Compliance = 100 + ((rating − 3) × 10)', below: 'Below expected performance', meets: 'Meets expectations', above: 'Above expectations',
          high: 'Well above expectations', max: 'Top of the scale', pending: 'Pending reconciliation',
          pendingNote: 'Historical self-assessment stored with a previous calculation; not shown as a final result.', none: 'No result' }
  };
  function clamp(n, a, b) { return Math.min(b, Math.max(a, n)); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function fmt(n) { return (Math.round(n * 10) / 10).toFixed(1); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function compliance(rating) { return Math.round((100 + (Number(rating) - 3) * 10) * 10) / 10; }
  // Acepta 1–5 o 0–100 (misma convención que scoreOn100 de la app) y devuelve rating 1–5.
  function toRating(v) { var n = Number(v); if (v === null || v === undefined || v === '' || !isFinite(n)) return null; return n <= 5 ? n : n / 20; }
  function color(c, dark) {
    if (c < EXPECTED) { var t0 = clamp((c - 60) / 40, 0, 1); return 'hsl(' + lerp(22, 42, t0) + ',' + (dark ? 75 : 80) + '%,' + (dark ? 58 : 52) + '%)'; }
    var t = clamp((c - EXPECTED) / (MAX - EXPECTED), 0, 1);
    return dark ? 'hsl(145,' + lerp(40, 68, t) + '%,' + lerp(58, 40, t) + '%)' : 'hsl(145,' + lerp(42, 75, t) + '%,' + lerp(66, 30, t) + '%)';
  }
  function levelText(c, tx) { return c < EXPECTED ? tx.below : c < 104 ? tx.meets : c < 110 ? tx.above : c < 120 ? tx.high : tx.max; }
  function star(fill, id) {
    var p = 'M10 1.8l2.5 5.3 5.7.7-4.2 4 1.1 5.7L10 14.7 4.9 17.5 6 11.8 1.8 7.8l5.7-.7z';
    return '<span class="ccb-star"><svg viewBox="0 0 20 20" aria-hidden="true"><defs><clipPath id="' + id + '"><rect width="' + (fill / 100 * 20) + '" height="20"/></clipPath></defs>' +
      '<path d="' + p + '" fill="none" stroke="#c98f00" stroke-width="1.4"/><path d="' + p + '" fill="#e0a800" clip-path="url(#' + id + ')"/></svg></span>';
  }
  /* opts: rating (1–5) | score (1–5 o 0–100), lang, theme ('light'|'dark'|undefined=auto), variant ('full'|'compact'), label, pending (bool) */
  function html(opts) {
    opts = opts || {};
    var tx = TXT[opts.lang === 'es' ? 'es' : 'en'];
    var r = toRating(opts.rating != null ? opts.rating : opts.score);
    var compact = opts.variant === 'compact';
    var th = opts.theme ? ' data-theme="' + esc(opts.theme) + '"' : '';
    var label = opts.label ? '<div class="ccb-label">' + esc(opts.label) + '</div>' : '';
    var ticks = '';
    if (!compact) { ticks = '<div class="ccb-ticks">' + [0, 20, 40, 60, 80, 100, 120].map(function (v) { return '<span style="left:' + (v / MAX * 100) + '%">' + v + (v === 120 ? ' %' : '') + '</span>'; }).join('') + '</div>'; }
    var marker = '<div class="ccb-marker-label">' + (compact ? tx.expShort : tx.expected) + ' · 100 %</div><div class="ccb-marker"></div>';
    if (opts.pending || r === null) {
      return '<div class="ccb ccb-pending' + (compact ? ' ccb-compact' : '') + '"' + th + '>' + label +
        '<div class="ccb-head"><span class="ccb-level ccb-level-pending">' + (r === null && !opts.pending ? tx.none : tx.pending) + '</span></div>' +
        '<div class="ccb-scale"><div class="ccb-track ccb-track-pending"></div>' + marker + ticks + '</div>' +
        (compact ? '' : '<div class="ccb-note">' + tx.pendingNote + '</div>') + '</div>';
    }
    r = clamp(r, 1, 5);
    var c = compliance(r), prov = r < 3, id = 'ccb' + (++uid), w = clamp(c, 0, MAX) / MAX * 100;
    var stars = ''; for (var i = 0; i < 5; i++) stars += star(clamp((r - i) * 100, 0, 100), id + '-' + i);
    return '<div class="ccb' + (compact ? ' ccb-compact' : '') + (prov ? ' ccb-prov-on' : '') + '"' + th + ' style="--ccb-w:' + w.toFixed(3) + '%;--ccb-fill-l:' + color(c, false) + ';--ccb-fill-d:' + color(c, true) + '">' + label +
      '<div class="ccb-head"><div class="ccb-pct">' + fmt(c) + '<small> %</small></div><span class="ccb-level">' + levelText(c, tx) + '</span></div>' +
      (prov ? '<div class="ccb-prov">&#9888; ' + tx.prov + '</div>' : '') +
      '<div class="ccb-scale" role="meter" aria-valuemin="0" aria-valuemax="120" aria-valuenow="' + fmt(c) + '" aria-label="' + esc(tx.expected) + ' 100%. ' + fmt(c) + '% / ' + r.toFixed(2) + ' ' + tx.of + '">' +
        '<div class="ccb-track"><div class="ccb-fill"></div></div>' + marker + '<div class="ccb-pointer"></div>' + ticks + '</div>' +
      '<div class="ccb-foot"><span class="ccb-stars">' + stars + '<span>' + tx.stars + ': <b>' + r.toFixed(2) + '</b> ' + tx.of + '</span></span>' + (compact ? '' : '<span class="ccb-formula">' + tx.formula + '</span>') + '</div></div>';
  }
  function render(container, opts) { container.innerHTML = html(opts); }
  global.EDDComplianceBar = { html: html, render: render, compliance: compliance, toRating: toRating, color: color };
})(window);
