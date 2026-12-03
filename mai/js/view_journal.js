/* 每日记录：一分钟内填完（三个选择 + 三个短句），能翻历史、看一段时间的变化。 */
(function () {
  'use strict';
  var App = window.App;
  var h = App.util.h;
  var SCALES = App.journalChart.SCALES;

  function textField(id, label, value, ph) {
    var inp = h('input', { id: id, type: 'text', maxlength: '60', placeholder: ph, value: value || '' });
    return { el: h('label', { class: 'field', for: id }, [h('span', { class: 'lbl', text: label }), inp]),
             get: function () { return inp.value.trim(); } };
  }

  function renderForm(root, date) {
    var rec = App.store.get('journal', date) || { id: date, date: date };
    var isToday = date === App.util.dateStr();
    root.appendChild(h('div', { class: 'row between' }, [
      h('h2', { text: isToday ? '今天的记录' : date + ' 的记录' }),
      h('a', { class: 'btn', href: '#/journal/history', id: 'to-history', text: '历史与变化' })
    ]));
    root.appendChild(h('p', { class: 'muted', text: '点选三项，再写几个字就行。' }));
    root.appendChild(h('label', { class: 'field inline', for: 'j-date' }, [
      h('span', { class: 'lbl', text: '日期' }),
      h('input', { id: 'j-date', type: 'date', value: date, max: App.util.dateStr(), onchange: function (e) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)) location.hash = '#/journal/' + e.target.value;
      } })
    ]));

    var segs = {};
    Object.keys(SCALES).forEach(function (k) {
      segs[k] = App.util.segmented('j-' + k, SCALES[k].levels.map(function (v) { return { v: v, t: v }; }), rec[k]);
      segs[k].el.id = 'j-' + k;
      root.appendChild(h('div', { class: 'field' }, [h('span', { class: 'lbl', text: SCALES[k].label }), segs[k].el]));
    });

    var bpm = h('input', { id: 'j-bpm', type: 'number', inputmode: 'numeric', min: '20', max: '220',
      placeholder: '可空', value: rec.bpm ? String(rec.bpm) : '' });
    root.appendChild(h('label', { class: 'field', for: 'j-bpm' }, [h('span', { class: 'lbl', text: '脉率（次/分）' }), bpm]));

    var sleep = textField('j-sleep', '睡眠', rec.sleep, '如：11点睡，醒一次');
    var diet = textField('j-diet', '饮食', rec.diet, '如：晚饭偏咸');
    var body = textField('j-body', '身体感受', rec.body, '如：下午犯困');
    [sleep, diet, body].forEach(function (f) { root.appendChild(f.el); });

    root.appendChild(h('button', { class: 'btn primary', id: 'j-save', type: 'button', text: '保存', onclick: function () {
      var n = parseInt(bpm.value, 10);
      Object.keys(segs).forEach(function (k) { rec[k] = segs[k].get(); });
      rec.bpm = n >= 20 && n <= 220 ? n : null;
      rec.sleep = sleep.get(); rec.diet = diet.get(); rec.body = body.get();
      if (App.store.save('journal', rec)) App.util.toast('已保存到本机。');
      else App.util.toast('保存失败，手机存储可能已满。');
    } }));
    if (!isToday) root.appendChild(h('a', { class: 'btn', href: '#/journal', text: '回到今天' }));
    if (!App.store.persistent) {
      root.appendChild(h('p', { class: 'warn-text small', text: '浏览器禁止本地存储，关掉页面记录会丢。' }));
    }
  }

  function renderHistory(root) {
    var all = App.store.list('journal');
    root.appendChild(h('a', { class: 'back', href: '#/journal', text: '‹ 返回今天的记录' }));
    root.appendChild(h('h2', { text: '历史与变化' }));
    var chartBox = h('div', { class: 'chart-box', id: 'j-chart' });
    var days = 30;
    var pick = App.util.segmented('j-range', [{ v: '7', t: '7 天' }, { v: '30', t: '30 天' }, { v: '90', t: '90 天' }], '30');
    pick.el.id = 'j-range';
    function draw() {
      App.util.clear(chartBox);
      chartBox.appendChild(App.journalChart.chart(all, days));
    }
    pick.el.addEventListener('click', function () {
      var v = pick.get();
      if (!v) { pick.set(String(days)); return; }
      days = parseInt(v, 10);
      draw();
    });
    root.appendChild(pick.el);
    root.appendChild(chartBox);
    draw();
    root.appendChild(h('p', { class: 'small muted', text: '只看自己的变化，不作判断。' }));

    var list = h('div', { class: 'jlist', id: 'j-list' });
    if (!all.length) list.appendChild(h('p', { class: 'muted', text: '还没有记录。' }));
    all.forEach(function (r) {
      var tags = Object.keys(SCALES).map(function (k) { return r[k] ? SCALES[k].label + r[k] : null; }).filter(Boolean);
      if (r.bpm) tags.push(r.bpm + ' 次/分');
      list.appendChild(h('a', { class: 'jitem', href: '#/journal/' + r.date, 'data-date': r.date }, [
        h('div', { class: 'jdate', text: r.date }),
        h('div', { class: 'small', text: tags.join(' · ') || '未选' }),
        h('div', { class: 'small muted', text: [r.sleep, r.diet, r.body].filter(Boolean).join('；') })
      ]));
    });
    root.appendChild(list);
  }

  function render(root, params) {
    var id = params && params.id;
    if (id === 'history') renderHistory(root);
    else renderForm(root, /^\d{4}-\d{2}-\d{2}$/.test(id || '') ? id : App.util.dateStr());
  }

  App.views.journal = { render: render };
})();
