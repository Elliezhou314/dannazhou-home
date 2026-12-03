/* 单个脉象详情：示意动画、白话转述、原文（含校对状态与差异）、相似脉、出处。 */
(function () {
  'use strict';
  var App = window.App;
  var h = App.util.h;
  var running = null;

  /* 主病类段落、以及讲生死寿命、怀孕、方药的原文，段首加固定提示 */
  var RISKY = /死|亡命|殂|殞|壽|胎|妊|湯|藥|姜附|薑附|灸/;
  var HINT = '以下是古人对病证、预后、治法的归纳，照录供学习，不能拿来判断病情、怀孕、寿命或用药。';
  var CAUTION = '自己摸到停跳、不齐或过快过慢，请去医院检查，不要对照本页下结论。';

  /* 段名换成白话说明（原诗题仍显示） */
  var PART_HINT = {
    '指感描述': '摸起来什么样', '體象': '摸起来什么样', '體狀詩': '讲脉的样子',
    '相類詩': '和哪些脉像、怎么分', '體狀相類詩': '脉的样子，和谁像', '體狀主病詩': '脉的样子和古人说的病证',
    '主病詩': '古人说的病证', '主病原注': '古人说的病证', '主病': '古人说的病证'
  };
  var STATUS = { '已校': '三个版本一致', '待核': '版本有出入' };

  function statusBadge(st) {
    return h('span', { class: 'badge ' + (st === '待核' ? 'warn' : 'ok'), text: STATUS[st] || st });
  }

  function diffList(block) {
    if (!block.diffs || !block.diffs.length) return null;
    var real = block.diffs.filter(function (d) { return d.kind !== '用字'; }).length;
    var usage = block.diffs.length - real;
    var summary = '各版本有 ' + [real ? real + ' 处字不同' : '', usage ? usage + ' 处写法不同' : '']
      .filter(Boolean).join('、') + '，点开看。';
    return h('details', { class: 'diffs' }, [
      h('summary', { text: summary }),
      h('ul', {}, block.diffs.map(function (d) {
        return h('li', { class: d.kind === '用字' ? 'muted' : '' }, [
          h('span', { class: 'kind', text: d.kind === '用字' ? '写法不同' : d.kind === '缺' ? '缺' : '字不同' }),
          ' ' + d.text
        ]);
      }))
    ]);
  }

  function textSection(title, block, extraNote) {
    if (!block) return null;
    var key = title.replace(/（.*）/, '');
    var disease = key.indexOf('主病') >= 0 && key !== '體狀主病詩';
    var risky = key.indexOf('主病') >= 0 || RISKY.test(block.text + (block.note || ''));
    var orig = block.text
      ? [h('p', { class: 'classic', lang: 'zh-Hant', text: block.text }),
        block.note ? h('p', { class: 'classic note', lang: 'zh-Hant', text: '原注：' + block.note }) : null]
      : [h('p', { class: 'muted', text: '底本此处无文字。' })];
    return h('section', { class: 'orig' }, [
      h('div', { class: 'orig-head' }, [
        h('h4', {}, [PART_HINT[key] || key, h('span', { class: 'ptitle', text: key })]),
        statusBadge(block.status)]),
      risky ? h('p', { class: 'risk-hint small', text: HINT }) : null,
      block.plain ? h('p', { class: 'plainline' }, [h('span', { class: 'plabel', text: '白话' }), block.plain]) : null,
      disease ? h('p', { class: 'small muted', text: '这一段不译成白话，免得被当成诊断。' }) : null,
      disease ? h('details', { class: 'fold' }, [h('summary', { text: '点开看原文' })].concat(orig))
        : h('div', { class: block.plain ? 'origbox' : '' },
          [block.plain ? h('span', { class: 'plabel muted', text: '原文' }) : null].concat(orig)),
      extraNote ? h('p', { class: 'small muted', text: extraNote }) : null,
      diffList(block)
    ]);
  }

  function render(root, params) {
    var p = App.db.byId[params.id];
    if (!p) {
      root.appendChild(h('p', { text: '没有这一条。' }));
      return;
    }
    root.appendChild(h('a', { class: 'back', href: '#/lib', text: '‹ 返回脉象列表' }));
    root.appendChild(h('header', { class: 'phead' }, [
      h('h2', {}, [p.simp + '脉', p.name !== p.simp ? h('span', { class: 'trad', text: '（' + p.name + '）' }) : null]),
      h('p', { class: 'muted small', text: App.db.groupLabel(p.group) + ' · 原书标题：' + p.heading })
    ]));

    if (p.caution) root.appendChild(h('p', { class: 'caution', id: 'pulse-caution', text: CAUTION }));

    var animBox = h('div', { class: 'anim-box' });
    root.appendChild(animBox);
    running = App.anim.mount(animBox, p);

    root.appendChild(h('section', { class: 'plain' }, [
      h('h4', { text: '一句话' }),
      h('p', { text: p.plain }),
      h('p', { class: 'small muted', text: '下面每段先给白话，再给原文；白话是本工具的转述，以原文为准。' })
    ]));

    var feelTitle = p.name === '疾' ? '體象' : '指感描述';
    root.appendChild(textSection(feelTitle, p.feel));
    p.poems.forEach(function (x) { root.appendChild(textSection(x.title, x)); });
    if (p.zhubing) root.appendChild(textSection(p.poems.length ? '主病原注' : '主病', p.zhubing));

    if (p.similarQuotes.length) {
      root.appendChild(h('section', { class: 'similar', id: 'similar' }, [
        h('h4', { text: '容易混的脉，原书怎么分' }),
        h('ul', { class: 'simlist' }, p.similarQuotes.map(function (x) {
          var q = App.db.byName[x.name], src = App.db.byName[x.src];
          return h('li', {}, [
            h('a', { class: 'chip', href: '#/lib/' + q.id, text: q.simp + '脉' }),
            h('span', { class: 'classic', lang: 'zh-Hant', text: '「' + x.quote + '」' }),
            h('span', { class: 'small muted', text: '——' + src.simp + '脉·' + x.title }),
            h('a', { class: 'cmp-link small', href: '#/compare/' + p.id + '/' + q.id, text: '对比图' })
          ]);
        })),
        h('p', { class: 'small muted', text: '只列原书相类诗里点到的脉，引号里是原句，白话见上面的相类诗。' })
      ]));
    } else {
      root.appendChild(h('p', { class: 'small muted', text: '原书此脉没有相类诗，不列相似脉。' }));
    }

    var srcInfo = p.name === '疾' ? App.db.meta.sources.zhenjia : App.db.meta.sources.binhu;
    root.appendChild(h('section', { class: 'source small' }, [
      h('h4', { text: '出处' }),
      h('p', { text: p.source }),
      h('p', { class: 'muted', text: '本页用的版本：' + srcInfo.base }),
      h('p', { class: 'muted', text: '对照的版本：' + srcInfo.check.join('；') }),
      h('p', { class: 'muted', text: '怎么对照：' + App.db.meta.rule }),
      p.notes.length ? h('ul', { class: 'muted' }, p.notes.map(function (n) { return h('li', { text: n }); })) : null
    ]));
  }

  function leave() {
    if (running) { running.stop(); running = null; }
  }

  App.views.pulse = { render: render, leave: leave };
  App.ui = { statusBadge: statusBadge, diffList: diffList, RISKY: RISKY, HINT: HINT };
})();
