/* 离线缓存：用 http(s) 打开过一次后，断网也能用。只缓存本站文件，不发任何数据出去。 */
var CACHE = 'tcm-pulse-b5031e8e6e35';  // 发布脚本会换成按文件内容算的版本号，手机据此更新
var FILES = [
  './', 'index.html', 'manifest.webmanifest', 'icon.svg', 'icon-180.png', 'icon-512.png',
  'css/base.css', 'css/views.css', 'css/pulse.css',
  'data/pulses/index.js', 'data/practice.js', 'data/intro.js',
  'js/util.js', 'js/store.js', 'js/pulse_db.js', 'js/pulse_anim.js', 'js/pulse_figure.js', 'js/view_library.js',
  'js/view_pulse.js', 'js/view_intro.js', 'js/view_compare.js', 'js/signal.js', 'js/view_timer.js', 'js/view_practice.js',
  'js/journal_chart.js', 'js/view_journal.js', 'js/view_backup.js', 'js/app.js'
];
for (var i = 1; i <= 28; i++) FILES.push('data/pulses/p' + (i < 10 ? '0' : '') + i + '.js');

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }));
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(function (hit) { return hit || fetch(e.request); }));
});
