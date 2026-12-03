/* 内容库查询：按 id / 脉名取条目，按纲领分组，找引文。数据本身在 data/pulses/。 */
(function () {
  'use strict';
  var App = window.App;
  var DB = window.PULSE_DB;

  var GROUP_LABEL = { '浮': '浮脉类', '沉': '沉脉类', '遲': '迟脉类', '數': '数脉类', '虛': '虚脉类', '實': '实脉类' };
  var GROUP_HINT = {
    '浮': '多与轻按就能摸到有关。',
    '沉': '多与重按才摸得到有关。',
    '遲': '多与节律偏慢有关。',
    '數': '多与节律偏快有关。',
    '虛': '多与无力、不足有关。',
    '實': '多与有力、有余有关。'
  };

  var byId = {}, byName = {};
  DB.pulses.forEach(function (p) { byId[p.id] = p; byName[p.name] = p; });

  function ordered() {
    return DB.order.map(function (id) { return byId[id]; }).filter(Boolean);
  }

  function groups() {
    return DB.groupOrder.map(function (g) {
      return { key: g, label: GROUP_LABEL[g], hint: GROUP_HINT[g],
               pulses: DB.groups[g].map(function (n) { return byName[n]; }) };
    });
  }

  /* 一条脉里所有可引用的段落：feel / 各诗 / zhubing */
  function parts(p) {
    var out = [{ key: 'feel', title: '指感描述', block: p.feel }];
    p.poems.forEach(function (x) { out.push({ key: x.title, title: x.title, block: x }); });
    if (p.zhubing) out.push({ key: 'zhubing', title: p.poems.length ? '主病原注' : '主病', block: p.zhubing });
    return out;
  }

  function hasPending(p) {
    return parts(p).some(function (x) { return x.block.status === '待核'; });
  }

  /* 在指定脉的指定段落里找引文；找不到返回 null（自查脚本会把这当错误） */
  function findQuote(name, partKey, quote) {
    var p = byName[name];
    if (!p) return null;
    var hit = parts(p).filter(function (x) { return x.key === partKey; })[0];
    if (!hit) return null;
    var txt = hit.block.text + (hit.block.note || '');
    if (txt.indexOf(quote) < 0) return null;
    return { pulse: p, part: hit, quote: quote };
  }

  App.db = {
    meta: DB, byId: byId, byName: byName, ordered: ordered, groups: groups,
    parts: parts, hasPending: hasPending, findQuote: findQuote,
    groupLabel: function (g) { return GROUP_LABEL[g]; }
  };
})();
