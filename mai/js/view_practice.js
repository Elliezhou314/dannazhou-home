/* 对比练习：四个引导任务。每次记下两组（按力练习为三组）感受，与书上条目并排显示。 */
(function () {
  'use strict';
  var App = window.App;
  var h = App.util.h;
  var TASKS = window.PRACTICE_TASKS;

  function taskById(id) {
    return TASKS.filter(function (t) { return t.id === id; })[0];
  }

  /* 书上条目列表（原文引用 + 链接到卡片） */
  function bookList(task) {
    return h('ul', { class: 'quotes' }, task.book.map(function (b) {
      var q = App.db.findQuote(b.pulse, b.part, b.quote);
      var p = App.db.byName[b.pulse];
      var where = b.part === 'feel' ? '摸起来什么样' : b.part;
      return h('li', { class: q ? '' : 'missing' }, [
        h('a', { href: '#/lib/' + p.id, text: p.simp + '脉·' + where }),
        '：', h('span', { class: 'classic', lang: 'zh-Hant', text: q ? '「' + b.quote + '」' : '（引文未找到）' }),
        b.plain ? h('span', { class: 'small muted', text: '（' + b.plain + '）' }) : null
      ]);
    }));
  }

  function renderList(root) {
    root.appendChild(h('h2', { text: '对比练习' }));
    root.appendChild(h('p', { class: 'muted', text: '每次记下两组感受，和书上的说法放在一起看。' }));
    var counts = {};
    App.store.list('practice').forEach(function (r) { counts[r.task] = (counts[r.task] || 0) + 1; });
    TASKS.forEach(function (t, i) {
      root.appendChild(h('a', { class: 'task', href: '#/practice/' + t.id, 'data-task': t.id }, [
        h('div', { class: 'task-title', text: (i + 1) + '. ' + t.title }),
        h('div', { class: 'small muted', text: t.intro }),
        h('span', { class: 'badge', text: '已练 ' + (counts[t.id] || 0) + ' 次' })
      ]));
    });
  }

  /* 建表单，返回 {el, read()} */
  function buildForm(task) {
    var readers = [];
    var el = h('div', { class: 'pform' });
    task.groups.forEach(function (g, gi) {
      var fs = h('fieldset', { class: 'group-box' }, [h('legend', { text: g.name })]);
      var getters = {};
      g.fields.forEach(function (f) {
        var id = 'pf-' + gi + '-' + f.k;
        if (f.type === 'choice') {
          var seg = App.util.segmented(id, f.options.map(function (o) { return { v: o, t: o }; }));
          seg.el.id = id;
          fs.appendChild(h('div', { class: 'field' }, [h('span', { class: 'lbl', text: f.label }), seg.el]));
          getters[f.k] = seg.get;
        } else {
          var inp = h('input', { id: id, type: f.type === 'number' ? 'number' : 'text',
            inputmode: f.type === 'number' ? 'numeric' : null, maxlength: f.type === 'text' ? '40' : null,
            min: f.type === 'number' ? '0' : null });
          fs.appendChild(h('label', { class: 'field', for: id }, [h('span', { class: 'lbl', text: f.label }), inp]));
          getters[f.k] = function () {
            if (f.type === 'number') { var n = parseInt(inp.value, 10); return isNaN(n) ? null : n; }
            return inp.value.trim();
          };
        }
      });
      el.appendChild(fs);
      readers.push({ name: g.name, getters: getters });
    });
    return {
      el: el,
      read: function () {
        return readers.map(function (r) {
          var v = {};
          Object.keys(r.getters).forEach(function (k) { v[k] = r.getters[k](); });
          return { name: r.name, values: v };
        });
      }
    };
  }

  function groupSummary(task, g) {
    var spec = task.groups.filter(function (x) { return x.name === g.name; })[0] || { fields: [] };
    var lines = [h('div', { class: 'gname', text: g.name })];
    spec.fields.forEach(function (f) {
      var v = g.values[f.k];
      if (v === null || v === undefined || v === '') return;
      var txt = f.label + '：' + v;
      if (f.k === 'count30') txt += '（约 ' + v * 2 + ' 次/分）';
      lines.push(h('div', { class: 'small', text: txt }));
    });
    if (lines.length === 1) lines.push(h('div', { class: 'small muted', text: '未填' }));
    return h('div', { class: 'gsum' }, lines);
  }

  function historyItem(task, r, refresh) {
    return h('article', { class: 'hist', 'data-id': r.id }, [
      h('div', { class: 'hist-head' }, [
        h('span', { text: r.date + ' ' + (r.time || '') }),
        h('button', { class: 'link', type: 'button', text: '删除', onclick: function () {
          App.store.remove('practice', r.id); refresh();
        } })
      ]),
      h('div', { class: 'side' }, [
        h('div', { class: 'mine' }, [h('h5', { text: '我的记录' })].concat(
          r.groups.map(function (g) { return groupSummary(task, g); }))),
        h('div', { class: 'book' }, [h('h5', { text: '书上的说法' }), bookList(task),
          h('p', { class: 'small muted', text: task.bookNote })])
      ])
    ]);
  }

  function renderTask(root, task) {
    root.appendChild(h('a', { class: 'back', href: '#/practice', text: '‹ 返回练习列表' }));
    root.appendChild(h('h2', { text: task.title }));
    root.appendChild(h('p', { class: 'muted', text: task.intro }));
    if (task.safety) {
      root.appendChild(h('ul', { class: 'caution', id: 'practice-safety' },
        task.safety.map(function (s) { return h('li', { text: s }); })));
    }
    root.appendChild(h('ol', { class: 'steps' }, task.steps.map(function (s) { return h('li', { text: s }); })));
    if (task.id !== 'pressure') {
      root.appendChild(h('a', { class: 'btn', href: '#/timer', text: '去计时页数 30 秒' }));
    }

    var form = buildForm(task);
    root.appendChild(form.el);
    var hist = h('div', { class: 'hist-list', id: 'practice-history' });

    function refresh() {
      App.util.clear(hist);
      var rows = App.store.list('practice').filter(function (r) { return r.task === task.id; }).slice(0, 20);
      hist.appendChild(h('h3', { text: '练习记录（' + rows.length + '）' }));
      if (!rows.length) hist.appendChild(h('p', { class: 'muted', text: '还没有记录。' }));
      rows.forEach(function (r) { hist.appendChild(historyItem(task, r, refresh)); });
    }

    root.appendChild(h('button', { class: 'btn primary', id: 'practice-save', type: 'button', text: '保存这次练习',
      onclick: function () {
        var groups = form.read();
        var any = groups.some(function (g) {
          return Object.keys(g.values).some(function (k) { var v = g.values[k]; return v !== null && v !== ''; });
        });
        if (!any) { App.util.toast('至少填一项再保存。'); return; }
        var now = new Date();
        App.store.save('practice', { id: App.util.uid('p'), task: task.id,
          date: App.util.dateStr(now), time: App.util.timeStr(now), groups: groups });
        App.util.clear(root);
        renderTask(root, task);
        App.util.toast('已保存。');
      } }));

    root.appendChild(h('section', { class: 'rule' }, [h('h4', { text: '书上的说法' }), bookList(task),
      h('p', { class: 'small muted', text: task.bookNote })]));
    root.appendChild(hist);
    refresh();
  }

  function render(root, params) {
    var task = params && params.id ? taskById(params.id) : null;
    if (task) renderTask(root, task); else renderList(root);
  }

  App.views.practice = { render: render };
})();
