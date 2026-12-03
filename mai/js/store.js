/* 本机存储：只用浏览器 localStorage，不联网、不上传。
   journal：每日记录，一天一条（id 就是日期）。practice：对比练习，每次一条。 */
(function () {
  'use strict';
  var App = window.App;
  var NS = 'tcm-pulse.v1.';
  var KINDS = ['journal', 'practice'];
  var APP_ID = 'tcm-pulse-study';
  var memory = {}; // localStorage 不可用（如隐私模式）时退回内存，页面照常能用

  function ok() {
    try {
      localStorage.setItem(NS + '_t', '1');
      localStorage.removeItem(NS + '_t');
      return true;
    } catch (e) { return false; }
  }
  var persistent = ok();

  function read(kind) {
    if (!persistent) return (memory[kind] || []).slice();
    try {
      var s = localStorage.getItem(NS + kind);
      var v = s ? JSON.parse(s) : [];
      return Array.isArray(v) ? v : [];
    } catch (e) { return []; }
  }

  function write(kind, list) {
    if (!persistent) { memory[kind] = list.slice(); return true; }
    try {
      localStorage.setItem(NS + kind, JSON.stringify(list));
      return true;
    } catch (e) { return false; }
  }

  function list(kind) {
    return read(kind).sort(function (a, b) {
      return (b.date || '').localeCompare(a.date || '') || (b.updatedAt || '').localeCompare(a.updatedAt || '');
    });
  }

  function get(kind, id) {
    return read(kind).filter(function (r) { return r.id === id; })[0] || null;
  }

  /* 有同 id 就覆盖，没有就新增 */
  function save(kind, rec) {
    var all = read(kind);
    var now = new Date().toISOString();
    rec.updatedAt = now;
    if (!rec.createdAt) rec.createdAt = now;
    var i = -1;
    all.forEach(function (r, k) { if (r.id === rec.id) i = k; });
    if (i >= 0) all[i] = rec; else all.push(rec);
    return write(kind, all);
  }

  function remove(kind, id) {
    return write(kind, read(kind).filter(function (r) { return r.id !== id; }));
  }

  function exportAll() {
    var out = { app: APP_ID, version: 1, exportedAt: new Date().toISOString() };
    KINDS.forEach(function (k) { out[k] = read(k); });
    return out;
  }

  /* 校验备份文件，返回 {ok, msg, counts} */
  function check(obj) {
    if (!obj || typeof obj !== 'object') return { ok: false, msg: '文件不是本工具的备份。' };
    if (obj.app !== APP_ID) return { ok: false, msg: '文件不是本工具的备份。' };
    if (obj.version !== 1) return { ok: false, msg: '备份版本不认识。' };
    var counts = {};
    for (var i = 0; i < KINDS.length; i++) {
      var arr = obj[KINDS[i]];
      if (!Array.isArray(arr)) return { ok: false, msg: '备份里缺少记录列表。' };
      for (var j = 0; j < arr.length; j++) {
        if (!arr[j] || typeof arr[j].id !== 'string') return { ok: false, msg: '备份里有损坏的记录。' };
      }
      counts[KINDS[i]] = arr.length;
    }
    return { ok: true, msg: '', counts: counts };
  }

  /* 用备份整体覆盖本机记录 */
  function importAll(obj) {
    var c = check(obj);
    if (!c.ok) return c;
    var done = KINDS.every(function (k) { return write(k, obj[k]); });
    return done ? c : { ok: false, msg: '写入失败，手机存储可能已满。' };
  }

  App.store = {
    persistent: persistent, list: list, get: get, save: save, remove: remove,
    exportAll: exportAll, check: check, importAll: importAll, KINDS: KINDS
  };
})();
