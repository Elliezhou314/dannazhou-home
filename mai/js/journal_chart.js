/* 每日记录的变化图：脉率折线 + 快慢、深浅、力度三条点带。纯 SVG，不用外部库。 */
(function () {
  'use strict';
  var App = window.App;
  var NS = 'http://www.w3.org/2000/svg';

  var SCALES = {
    speed: { label: '快慢', levels: ['慢', '平', '快'] },
    depth: { label: '深浅', levels: ['浅', '中', '深'] },
    force: { label: '力度', levels: ['弱', '中', '强'] }
  };

  function s(tag, attrs, text) {
    var el = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    if (text !== undefined) el.textContent = text;
    return el;
  }

  /* records：journal 记录；days：最近几天 */
  function chart(records, days) {
    var end = App.util.dateStr();
    var start = App.util.daysBefore(days - 1);
    var dates = [];
    for (var i = days - 1; i >= 0; i--) dates.push(App.util.daysBefore(i));
    var byDate = {};
    records.forEach(function (r) { if (r.date >= start && r.date <= end) byDate[r.date] = r; });

    var W = 360, left = 40, right = 8, plotW = W - left - right;
    var lineH = 90, bandH = 34, H = lineH + 3 * bandH + 24;
    var svg = s('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'jchart', role: 'img',
      'aria-label': '最近' + days + '天的变化' });
    function x(i) { return left + (dates.length === 1 ? plotW / 2 : (i / (dates.length - 1)) * plotW); }

    // 脉率折线
    var bpms = dates.map(function (d) { return byDate[d] && byDate[d].bpm ? byDate[d].bpm : null; });
    var vals = bpms.filter(function (v) { return v !== null; });
    svg.appendChild(s('text', { x: 2, y: 14, class: 'ax' }, '次/分'));
    if (vals.length) {
      var lo = Math.min.apply(null, vals) - 5, hi = Math.max.apply(null, vals) + 5;
      var y = function (v) { return 20 + (1 - (v - lo) / (hi - lo)) * (lineH - 30); };
      svg.appendChild(s('text', { x: 2, y: y(hi - 5) + 4, class: 'ax' }, String(hi - 5)));
      svg.appendChild(s('text', { x: 2, y: y(lo + 5) + 4, class: 'ax' }, String(lo + 5)));
      var pts = [];
      bpms.forEach(function (v, i) {
        if (v === null) return;
        pts.push(x(i).toFixed(1) + ',' + y(v).toFixed(1));
        svg.appendChild(s('circle', { cx: x(i), cy: y(v), r: 3, class: 'pt' }));
      });
      if (pts.length > 1) svg.appendChild(s('polyline', { points: pts.join(' '), class: 'ln' }));
    } else {
      svg.appendChild(s('text', { x: left, y: 50, class: 'ax' }, '这段时间没有记脉率'));
    }

    // 三条点带
    Object.keys(SCALES).forEach(function (k, bi) {
      var top = lineH + bi * bandH;
      svg.appendChild(s('text', { x: 2, y: top + bandH / 2 + 4, class: 'ax' }, SCALES[k].label));
      SCALES[k].levels.forEach(function (lv, li) {
        var yy = top + 6 + li * ((bandH - 12) / 2);
        svg.appendChild(s('line', { x1: left, x2: left + plotW, y1: yy, y2: yy, class: 'grid' }));
      });
      dates.forEach(function (d, i) {
        var r = byDate[d];
        if (!r || !r[k]) return;
        var li = SCALES[k].levels.indexOf(r[k]);
        if (li < 0) return;
        var yy = top + 6 + li * ((bandH - 12) / 2);
        svg.appendChild(s('circle', { cx: x(i), cy: yy, r: 3.2, class: 'pt' }));
      });
    });

    svg.appendChild(s('text', { x: left, y: H - 4, class: 'ax' }, start.slice(5)));
    svg.appendChild(s('text', { x: W - right - 30, y: H - 4, class: 'ax' }, end.slice(5)));
    return svg;
  }

  App.journalChart = { chart: chart, SCALES: SCALES };
})();
