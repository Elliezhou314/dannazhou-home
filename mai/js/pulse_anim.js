/* 原创的指下示意动画：轻按、中按、重按三行，各画一条随时间走动的搏动曲线。
   参数（三层力度、至数、波形、粗细、节律、长短）来自内容库每条的 anim，
   每个参数都对应原文字句（anim.basis）。这是示意，不是实测脉图。 */
(function () {
  'use strict';
  var App = window.App;
  var h = App.util.h;

  var BREATH_SEC = 4;      // 画图时一息按约 4 秒
  var WINDOW_SEC = 4;      // 每行显示最近 4 秒（约一息）
  var LOOP_SEC = 48;       // 节律序列循环长度
  var ROWS = ['轻按', '中按', '重按'];

  /* 固定种子的伪随机，保证同一脉每次画出来一样 */
  function rng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function seedOf(str) {
    var s = 7;
    for (var i = 0; i < str.length; i++) s = (s * 31 + str.charCodeAt(i)) >>> 0;
    return s;
  }

  /* 按节律生成一个循环里的搏动时刻与幅度 */
  function schedule(a, name) {
    var r = rng(seedOf(name));
    var T = BREATH_SEC / (a.zhi || 4);
    var beats = [], t = 0, k = 0, nextStop = 3 + Math.floor(r() * 5);
    while (t < LOOP_SEC) {
      var amp = 1;
      if (a.shape === 'scatter') amp = 0.35 + r() * 0.65;
      if (a.shape === 'faint') amp = 0.55 + r() * 0.45;
      if (a.shape === 'rough') amp = 0.6 + r() * 0.4; // 參伍不調：力度参差
      var skip = false;
      if (a.rhythm === 'stop-irregular' && k === nextStop) { skip = true; nextStop = k + 3 + Math.floor(r() * 5); }
      if (a.rhythm === 'hesitant' && k === nextStop) { skip = true; nextStop = k + 7 + Math.floor(r() * 4); }
      if (a.rhythm === 'stop-regular' && k % 7 >= 4) skip = true; // 跳四下停三拍，停得久而有规律（良久方來）
      if (!skip) beats.push({ t: t, amp: amp });
      var step = T;
      if (a.rhythm === 'irregular') step = T * (0.6 + r() * 0.8);
      if (a.rhythm === 'hesitant') step = T * (0.8 + r() * 0.45); // 往來難、不勻，与结脉的匀速漏拍区分
      t += step;
      k++;
    }
    return { beats: beats, T: T };
  }

  /* 单次搏动的形状，x 为归一化时间 */
  function shape(kind, x) {
    if (x < 0 || x > 1.6) return 0;
    var rise, g;
    switch (kind) {
      case 'round': return Math.exp(-Math.pow((x - 0.3) / 0.15, 2));
      case 'bead': return Math.exp(-Math.pow((x - 0.15) / 0.07, 2));
      case 'soft':
      case 'scatter': return 0.9 * Math.exp(-Math.pow((x - 0.4) / 0.3, 2));
      case 'gentle': return x < 1 ? Math.pow(Math.sin(Math.PI * x), 2) : 0;
      case 'taut':
        if (x < 0.12) return Math.sin(x / 0.12 * Math.PI / 2);
        if (x < 0.55) return 0.95;
        return 0.95 * Math.exp(-(x - 0.55) * 9);
      case 'surge':
        if (x < 0.1) return Math.sin(x / 0.1 * Math.PI / 2);
        return Math.exp(-(x - 0.1) * 1.8);
      case 'rough':
        rise = x < 0.35 ? Math.sin(x / 0.35 * Math.PI / 2) : Math.exp(-(x - 0.35) * 3.5);
        return rise * (1 + 0.28 * Math.sin(x * 47) * Math.sin(x * 13));
      case 'twist':
        g = x < 0.2 ? Math.sin(x / 0.2 * Math.PI / 2) : Math.exp(-(x - 0.2) * 4);
        return g * (1 + 0.3 * Math.sin(x * 34));
      default:
        return x < 0.2 ? Math.sin(x / 0.2 * Math.PI / 2) : Math.exp(-(x - 0.2) * 4);
    }
  }

  function signalAt(sch, kind, t) {
    var tt = ((t % LOOP_SEC) + LOOP_SEC) % LOOP_SEC;
    var d = Math.min(sch.T * 0.85, 0.75);
    var v = 0, i, b, beats = sch.beats;
    for (i = 0; i < beats.length; i++) {
      b = beats[i];
      if (b.t > tt) break;
      if (tt - b.t < 2) v += b.amp * shape(kind, (tt - b.t) / d);
    }
    // 循环接缝：开头两秒也算上一轮末尾的搏动
    if (tt < 2) {
      for (i = beats.length - 1; i >= 0 && beats[i].t > LOOP_SEC - 2; i--) {
        v += beats[i].amp * shape(kind, (tt + LOOP_SEC - beats[i].t) / d);
      }
    }
    return Math.min(v, 1.3);
  }

  function draw(ctx, W, H, a, sch, now, colors) {
    ctx.clearRect(0, 0, W, H);
    var rowH = H / 3, left = 56, plotW = W - left - 8;
    for (var r = 0; r < 3; r++) {
      var y0 = rowH * r, base = y0 + rowH * 0.82, amp = rowH * 0.62 * a.levels[r];
      ctx.fillStyle = colors.muted;
      ctx.font = '13px system-ui, sans-serif';
      ctx.textBaseline = 'middle';
      ctx.fillText(ROWS[r], 6, y0 + rowH / 2);
      ctx.strokeStyle = colors.line;
      ctx.lineWidth = 1;
      ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.moveTo(left, base); ctx.lineTo(left + plotW, base); ctx.stroke();
      ctx.setLineDash([]);
      if (a.levels[r] <= 0) {
        ctx.fillStyle = colors.muted;
        ctx.fillText('摸不到', left + plotW / 2 - 20, base - rowH * 0.3);
        continue;
      }
      ctx.strokeStyle = colors.accent;
      ctx.lineWidth = 1.2 + a.width * 4;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (var px = 0; px <= plotW; px += 2) {
        var t = now - WINDOW_SEC + (px / plotW) * WINDOW_SEC;
        var y = base - amp * signalAt(sch, a.shape, t);
        if (px === 0) ctx.moveTo(left + px, y); else ctx.lineTo(left + px, y);
      }
      ctx.stroke();
    }
  }

  /* 寸关尺长短示意条 */
  function lengthBar(len) {
    var cells = [['', 'ext'], ['寸', 'cun'], ['关', 'guan'], ['尺', 'chi'], ['', 'ext']];
    var lit = {
      normal: { cun: 1, guan: 1, chi: 1 },
      long: { ext: 1, cun: 1, guan: 1, chi: 1 },
      short: { cun: 'half', guan: 1, chi: 'half' },
      guan: { guan: 'dot' }
    }[len] || { cun: 1, guan: 1, chi: 1 };
    var bar = h('div', { class: 'lenbar', 'aria-label': '指下长度示意' });
    cells.forEach(function (c) {
      var v = lit[c[1]];
      var cls = v === 1 ? ' lit' : v ? ' lit ' + v : '';
      bar.appendChild(h('span', { class: 'lencell ' + c[1] + cls, text: c[0] }));
    });
    var cap = { normal: '长度如常。', long: '超出本位，示意为过寸过尺。', short: '不满本位，示意为寸、尺两头缩。', guan: '见于关部前后，无头无尾，如豆。' }[len];
    return h('div', { class: 'lenwrap' }, [bar, h('p', { class: 'small muted', text: cap })]);
  }

  function readColors(el) {
    var cs = getComputedStyle(el);
    return {
      accent: cs.getPropertyValue('--accent').trim() || '#8a4b24',
      muted: cs.getPropertyValue('--muted').trim() || '#777',
      line: cs.getPropertyValue('--line').trim() || '#ccc'
    };
  }

  /* 挂到容器里，返回 {stop} */
  function mount(container, pulse) {
    var a = pulse.anim;
    var sch = schedule(a, pulse.name);
    var canvas = h('canvas', { class: 'pulse-canvas', role: 'img',
      'aria-label': pulse.simp + '脉三层按力示意动画' });
    var box = h('figure', { class: 'anim' }, [
      h('div', { class: 'anim-tag', text: '示意，非实测脉图' }),
      canvas,
      lengthBar(a.length),
      h('figcaption', { class: 'small muted' }, [
        '按原文这几句画：' + a.basis.map(function (b) { return '「' + b + '」'; }).join(''),
        h('br'),
        a.zhiNote ? a.zhiNote + '一呼一吸按约 4 秒画。'
          : a.zhi ? '按一呼一吸约 4 秒、跳 ' + a.zhi + ' 下画。' : '原文没写跳几下，按一呼一吸约 4 秒、跳 4 下画。',
        a.note ? h('br') : null,
        a.note ? h('span', { class: 'anim-note', lang: 'zh-Hant', text: a.note }) : null
      ])
    ]);
    container.appendChild(box);

    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, raf = 0, stopped = false;
    var colors = readColors(container);
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function size() {
      var dpr = window.devicePixelRatio || 1;
      W = Math.max(240, canvas.clientWidth || container.clientWidth || 320);
      H = 210;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function frame(ms) {
      if (stopped) return;
      if (!document.hidden) draw(ctx, W, H, a, sch, ms / 1000, colors);
      if (!reduce) raf = requestAnimationFrame(frame);
    }
    function onResize() { size(); if (reduce) frame(WINDOW_SEC * 1000); }
    size();
    window.addEventListener('resize', onResize);
    if (reduce) frame(WINDOW_SEC * 1000); else raf = requestAnimationFrame(frame);

    return {
      stop: function () {
        stopped = true;
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', onResize);
      }
    };
  }

  App.anim = { mount: mount, lengthBar: lengthBar, BREATH_SEC: BREATH_SEC, _signalAt: signalAt, _schedule: schedule };
})();
