/* 静态示意图（SVG）：和动画同一套参数与曲线，定格两息（约 8 秒），轻 / 中 / 重三行。
   两张图时间尺度相同，可以上下对齐比较。是示意，不是实测脉图。 */
(function () {
  'use strict';
  var App = window.App;
  var NS = 'http://www.w3.org/2000/svg';
  var ROWS = ['轻按', '中按', '重按'];
  var BREATHS = 2;
  var T0 = 2;  // 从第 2 秒起截取，避开序列开头

  function el(tag, attrs, text) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text) e.textContent = text;
    return e;
  }

  /* 一行曲线的 path 数据 */
  function wavePath(a, sch, x0, w, base, amp) {
    var span = BREATHS * App.anim.BREATH_SEC, n = Math.round(w / 1.5), d = '';
    for (var i = 0; i <= n; i++) {
      var t = T0 + span * i / n;
      var y = base - amp * App.anim._signalAt(sch, a.shape, t);
      d += (i ? 'L' : 'M') + (x0 + w * i / n).toFixed(1) + ' ' + y.toFixed(1);
    }
    return d;
  }

  /* opts.mini：列表缩略图，不带文字和刻度 */
  function figure(p, opts) {
    var mini = !!(opts && opts.mini);
    var a = p.anim, sch = App.anim._schedule(a, p.name);
    var W = mini ? 160 : 340, rowH = mini ? 17 : 46, left = mini ? 2 : 40, axis = mini ? 0 : 20;
    var H = rowH * 3 + axis, plotW = W - left - 4;
    var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'pfig' + (mini ? ' mini' : ''),
      role: 'img', 'aria-label': p.simp + '脉三层按力示意图，示意，非实测脉图', 'data-id': p.id });
    for (var r = 0; r < 3; r++) {
      var y0 = rowH * r, base = y0 + rowH * 0.86, amp = rowH * 0.7 * a.levels[r];
      svg.appendChild(el('line', { x1: left, x2: left + plotW, y1: base, y2: base, class: 'base' }));
      if (!mini) svg.appendChild(el('text', { x: 2, y: y0 + rowH * 0.6, class: 'lbl' }, ROWS[r]));
      if (a.levels[r] <= 0) {
        if (!mini) svg.appendChild(el('text', { x: left + plotW / 2, y: base - 8, class: 'lbl mid' }, '摸不到'));
        continue;
      }
      svg.appendChild(el('path', { d: wavePath(a, sch, left, plotW, base, amp), class: 'wave',
        'stroke-width': ((mini ? 0.8 : 1.2) + a.width * (mini ? 2 : 4)).toFixed(2) }));
    }
    if (!mini) {
      var y = rowH * 3 + 2;
      for (var b = 0; b <= BREATHS; b++) {
        var x = left + plotW * b / BREATHS;
        svg.appendChild(el('line', { x1: x, x2: x, y1: 0, y2: y + 4, class: 'tick' }));
        if (b < BREATHS) {
          svg.appendChild(el('text', { x: x + plotW / BREATHS / 2, y: y + 14, class: 'lbl mid' },
            '一呼一吸（约 4 秒）'));
        }
      }
    }
    return svg;
  }

  App.figure = { figure: figure };
})();
