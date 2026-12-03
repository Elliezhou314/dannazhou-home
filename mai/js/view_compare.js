/* 两脉对比：选两种脉，静态示意图按同一时间尺度上下排开，配指感原文和原书的辨别句。
   地址 #/compare/p01/p15。示意图是示意，不是实测脉图。 */
(function () {
  'use strict';
  var App = window.App;
  var h = App.util.h;
  var RHYTHM = { regular: '均匀', irregular: '快慢不匀', hesitant: '往来艰涩，偶有一停',
    'stop-irregular': '时有一止，止无定数', 'stop-regular': '止有定数，停得久' };

  function zhiText(a) {
    if (a.zhiNote) return '按 ' + a.zhi + ' 下画（原文只说“慢”）';
    return a.zhi ? a.zhi + ' 下' : '原文没写，按 4 下画';
  }

  function picker(id, cur) {
    return h('select', { id: id, 'aria-label': id === 'cmp-a' ? '第一种脉' : '第二种脉' },
      App.db.ordered().map(function (p) {
        return h('option', { value: p.id, text: p.simp + '脉', selected: p.id === cur ? 'selected' : null });
      }));
  }

  function card(p) {
    var a = p.anim;
    return h('section', { class: 'cmp-card', 'data-id': p.id }, [
      h('h3', {}, [h('a', { href: '#/lib/' + p.id, text: p.simp + '脉' }),
        h('span', { class: 'small muted', text: '　' + p.plain })]),
      App.figure.figure(p),
      App.anim.lengthBar(a.length),
      h('dl', { class: 'cmp-params small' }, [
        h('dt', { text: '一呼一吸跳几下' }), h('dd', { text: zhiText(a) }),
        h('dt', { text: '跳得匀不匀' }), h('dd', { text: RHYTHM[a.rhythm] || a.rhythm }),
        h('dt', { text: '按原文哪几句画' }), h('dd', { class: 'classic', lang: 'zh-Hant',
          text: a.basis.map(function (b) { return '「' + b + '」'; }).join('') })
      ]),
      h('div', { class: 'orig-head' }, [h('h4', { text: '摸起来什么样' }), App.ui.statusBadge(p.feel.status)]),
      h('p', { class: 'plainline' }, [h('span', { class: 'plabel', text: '白话' }), p.feel.plain]),
      h('div', { class: 'origbox' }, [h('span', { class: 'plabel muted', text: '原文' }),
        h('p', { class: 'classic', lang: 'zh-Hant', text: p.feel.text })])
    ]);
  }

  /* 原书里直接比较这两脉的句子（两个方向都找） */
  function between(pa, pb) {
    var out = [];
    [[pa, pb], [pb, pa]].forEach(function (x) {
      x[0].similarQuotes.forEach(function (q) {
        if (q.name !== x[1].name) return;
        if (out.some(function (o) { return o.quote === q.quote; })) return;
        out.push(q);
      });
    });
    return out;
  }

  function render(root, params) {
    var pa = App.db.byId[params.a] || App.db.byId.p01;
    var pb = App.db.byId[params.b] || App.db.byName[pa.similar[0]] || App.db.byId.p02;
    root.appendChild(h('a', { class: 'back', href: '#/lib', text: '‹ 返回脉象列表' }));
    root.appendChild(h('h2', { text: '两脉对比' }));
    root.appendChild(h('p', { class: 'muted', text: '两张示意图时间尺度相同，可以上下对着看。' }));

    var selA = picker('cmp-a', pa.id), selB = picker('cmp-b', pb.id);
    function go() { location.hash = '#/compare/' + selA.value + '/' + selB.value; }
    selA.addEventListener('change', go);
    selB.addEventListener('change', go);
    root.appendChild(h('div', { class: 'row cmp-pick' }, [selA, h('span', { text: '对' }), selB,
      h('button', { class: 'btn', id: 'cmp-swap', type: 'button', text: '换位', onclick: function () {
        location.hash = '#/compare/' + pb.id + '/' + pa.id;
      } })]));
    if (pa.similar.length) {
      root.appendChild(h('div', { class: 'chips', id: 'cmp-presets' }, [h('span', { class: 'small muted', text: '原书说' + pa.simp + '脉易混的：' })]
        .concat(pa.similar.map(function (n) {
          var q = App.db.byName[n];
          return h('a', { class: 'chip' + (q.id === pb.id ? ' on' : ''), href: '#/compare/' + pa.id + '/' + q.id, text: q.simp + '脉' });
        }))));
    }

    var qs = between(pa, pb);
    root.appendChild(h('section', { class: 'rule', id: 'cmp-quotes' }, [
      h('h4', { text: '原书怎么分' }),
      qs.length ? h('ul', { class: 'quotes' }, qs.map(function (x) {
        var src = App.db.byName[x.src];
        return h('li', {}, [h('span', { class: 'classic', lang: 'zh-Hant', text: '「' + x.quote + '」' }),
          h('span', { class: 'small muted', text: '——' + src.simp + '脉·' + x.title })]);
      })) : h('p', { class: 'small muted', text: '原书相类诗没有直接比较这两种脉。' })
    ]));

    root.appendChild(h('div', { class: 'anim-tag', text: '示意，非实测脉图' }));
    root.appendChild(card(pa));
    root.appendChild(card(pb));
    root.appendChild(h('p', { class: 'small muted', text: '示意图按原文字句画，一呼一吸按约 4 秒；真正的手感要老师当面带。' }));
  }

  App.views.compare = { render: render };
})();
