/* 入口：按地址栏 # 后面的路径切换页面。 #/intro  #/lib  #/compare/p01/p15  #/lib/p01  #/timer  #/practice  #/practice/rate
   #/journal  #/journal/2026-12-03  #/journal/history  #/backup */
(function () {
  'use strict';
  var App = window.App;
  var current = null;

  function parse() {
    var parts = (location.hash || '#/lib').replace(/^#\/?/, '').split('/');
    var name = parts[0] || 'lib';
    var id = parts[1] ? decodeURIComponent(parts[1]) : null;
    if (name === 'lib' && id) return { view: 'pulse', tab: 'lib', params: { id: id } };
    if (name === 'compare') return { view: 'compare', tab: 'lib', params: { a: id, b: parts[2] || null } };
    if (!App.views[name]) return { view: 'lib', tab: 'lib', params: {} };
    return { view: name, tab: name, params: { id: id } };
  }

  function route() {
    var r = parse();
    if (current && App.views[current].leave) App.views[current].leave();
    var root = document.getElementById('view');
    App.util.clear(root);
    current = r.view;
    App.views[r.view].render(root, r.params);
    document.body.setAttribute('data-view', r.view);
    Array.prototype.forEach.call(document.querySelectorAll('.tabs a'), function (a) {
      var on = a.getAttribute('data-tab') === r.tab;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', route);
  document.addEventListener('DOMContentLoaded', route);

  // 用 http(s) 打开时注册离线缓存；直接双击打开本地文件时不需要也不支持
  if (/^https?:$/.test(location.protocol)) {
    var link = document.createElement('link');
    link.rel = 'manifest';
    link.href = 'manifest.webmanifest';
    document.head.appendChild(link);
  }
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () { /* 离线缓存失败不影响使用 */ });
    });
  }

  App.route = route;
})();
