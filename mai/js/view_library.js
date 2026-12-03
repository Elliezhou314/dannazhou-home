/* 脉象卡片页：按六类纲领归组浏览，每脉一张卡，点开看详情。 */
(function () {
  'use strict';
  var App = window.App;
  var h = App.util.h;

  function card(p) {
    var trad = p.name !== p.simp ? h('span', { class: 'trad', text: p.name }) : null;
    return h('a', { class: 'pcard', href: '#/lib/' + p.id, 'data-id': p.id }, [
      h('div', { class: 'pcard-name' }, [h('span', { text: p.simp }), trad]),
      App.figure.figure(p, { mini: true }),
      h('div', { class: 'pcard-plain', text: p.plain }),
      App.db.hasPending(p) ? h('span', { class: 'badge warn', text: '版本有出入' }) : h('span', { class: 'badge ok', text: '版本一致' }),
      p.name === '疾' ? h('span', { class: 'badge', text: '出自《诊家正眼》' }) : null
    ]);
  }

  function render(root) {
    root.appendChild(h('section', { class: 'intro' }, [
      h('h2', { text: '28 种脉象' }),
      h('p', { class: 'muted', text: '原文取自公版古籍；卡片小图是示意，不是实测脉图。' })
    ]));
    root.appendChild(h('a', { class: 'task', href: '#/intro', id: 'lib-intro-link' }, [
      h('div', { class: 'task-title', text: '第一次看？先读入门' }),
      h('div', { class: 'small muted', text: '怎么摸、什么是平脉、术语小表。' })
    ]));
    root.appendChild(h('a', { class: 'task', href: '#/compare', id: 'lib-compare-link' }, [
      h('div', { class: 'task-title', text: '两脉对比' }),
      h('div', { class: 'small muted', text: '两张示意图并排，配原书的辨别句。' })
    ]));
    var jump = h('div', { class: 'chips', 'aria-label': '跳到分类' });
    App.db.groups().forEach(function (g) {
      jump.appendChild(h('a', { class: 'chip', href: '#/lib', 'data-group': g.key, text: g.label,
        onclick: function (e) {
          e.preventDefault();
          var t = document.getElementById('g-' + g.key);
          if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } }));
    });
    root.appendChild(jump);

    App.db.groups().forEach(function (g) {
      var grid = h('div', { class: 'pgrid' });
      g.pulses.forEach(function (p) { grid.appendChild(card(p)); });
      root.appendChild(h('section', { class: 'group', id: 'g-' + g.key }, [
        h('h3', { text: g.label }),
        h('p', { class: 'small muted', text: g.hint }),
        grid
      ]));
    });

    root.appendChild(h('p', { class: 'small muted foot' }, [
      '六类归组是现代为方便记忆的分法，不是原书分类，组内各脉不一定都有这个特点。'
    ]));
  }

  App.views.lib = { render: render };
})();
