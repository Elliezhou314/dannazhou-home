/* 入门页：怎么摸、平脉、相兼脉、术语小表。每条一句白话，下面列原文依据。
   《四言舉要》引文带三本互校结果；内容库引文链接到对应脉，找不到就标红（自查会报错）。 */
(function () {
  'use strict';
  var App = window.App;
  var h = App.util.h;
  var INTRO = window.INTRO;
  var PART_NAME = { feel: '指感描述', zhubing: '主病原注', heading: '原书标题' };

  /* 内容库引文：heading 查标题，其余交给 findQuote */
  function libHit(name, part, quote) {
    var p = App.db.byName[name];
    if (!p) return null;
    if (part === 'heading') return p.heading.indexOf(quote) >= 0 ? p : null;
    return App.db.findQuote(name, part, quote) ? p : null;
  }

  function refItem(ref) {
    if (ref.id) {
      var s = INTRO.passages[ref.id];
      return h('li', { class: 'siyan', 'data-ref': ref.id }, [
        h('span', { class: 'classic', lang: 'zh-Hant', text: '「' + s.text + '」' }),
        h('span', { class: 'small muted', text: '——《四言舉要》 ' }),
        App.ui.statusBadge(s.status),
        App.ui.RISKY.test(s.text) ? h('p', { class: 'risk-hint small', text: App.ui.HINT }) : null,
        App.ui.diffList(s)
      ]);
    }
    var name = ref.lib[0], part = ref.lib[1], quote = ref.lib[2];
    var p = libHit(name, part, quote);
    var label = (p ? p.simp : name) + '脉·' + (PART_NAME[part] || part);
    return h('li', { class: p ? 'lib' : 'lib missing' }, [
      p ? h('a', { href: '#/lib/' + p.id, text: label }) : h('span', { text: label }),
      '：', h('span', { class: 'classic', lang: 'zh-Hant', text: p ? '「' + quote + '」' : '（引文未找到）' })
    ]);
  }

  function item(it) {
    if (it.own) {
      return h('div', { class: 'iitem own', id: 'intro-own' }, [
        h('span', { class: 'badge', text: '本工具说明' }), ' ', h('span', { text: it.own })
      ]);
    }
    return h('div', { class: 'iitem' }, [
      it.term ? h('div', { class: 'iterm', text: it.term }) : null,
      h('p', { class: 'iplain', text: it.plain }),
      h('ul', { class: 'quotes irefs' }, it.refs.map(refItem))
    ]);
  }

  function render(root) {
    root.appendChild(h('h2', { text: '入门' }));
    root.appendChild(h('p', { class: 'muted', text: '先看怎么摸、什么是平脉，再去看 28 种脉。' }));
    var jump = h('div', { class: 'chips' });
    INTRO.sections.forEach(function (sec) {
      jump.appendChild(h('a', { class: 'chip', href: '#/intro', text: sec.title, onclick: function (e) {
        e.preventDefault();
        var t = document.getElementById('i-' + sec.id);
        if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } }));
    });
    root.appendChild(jump);
    INTRO.sections.forEach(function (sec) {
      root.appendChild(h('section', { class: 'rule isec', id: 'i-' + sec.id },
        [h('h3', { text: sec.title })].concat(sec.items.map(item))));
    });
    root.appendChild(h('p', { class: 'small muted', id: 'intro-source',
      text: '引文出自' + INTRO.source + '和本工具的脉象原文，标点为本工具所加。' }));
  }

  App.views.intro = { render: render };
})();
