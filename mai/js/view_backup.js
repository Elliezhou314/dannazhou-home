/* 备份：把本机记录导出为文件，或从文件导入恢复（覆盖本机现有记录）。 */
(function () {
  'use strict';
  var App = window.App;
  var h = App.util.h;

  function fileName() {
    return '脉诊自学备份_' + App.util.dateStr().replace(/-/g, '') + '.json';
  }

  function doExport() {
    var data = App.store.exportAll();
    var blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = h('a', { href: url, download: fileName() });
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1000);
    return data;
  }

  function render(root) {
    var counts = { journal: App.store.list('journal').length, practice: App.store.list('practice').length };
    root.appendChild(h('h2', { text: '备份与恢复' }));
    root.appendChild(h('p', { class: 'muted', text: '记录只存在这台手机的浏览器里，换手机或清缓存前先导出。' }));
    root.appendChild(h('p', { id: 'b-counts', text: '本机现有：每日记录 ' + counts.journal + ' 条，练习 ' + counts.practice + ' 条。' }));

    root.appendChild(h('section', { class: 'rule' }, [
      h('h4', { text: '导出' }),
      h('button', { class: 'btn primary', id: 'b-export', type: 'button', text: '导出备份文件', onclick: function () {
        doExport();
        App.util.toast('已生成备份文件。');
      } }),
      h('p', { class: 'small muted', text: '文件保存在手机的下载位置。' })
    ]));

    var status = h('div', { id: 'b-status' });
    var pending = null;
    var input = h('input', { id: 'b-file', type: 'file', accept: '.json,application/json' });
    var confirmBtn = h('button', { class: 'btn danger', id: 'b-confirm', type: 'button', text: '确认导入并覆盖', hidden: true });

    input.addEventListener('change', function () {
      var f = input.files && input.files[0];
      App.util.clear(status);
      confirmBtn.hidden = true;
      pending = null;
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        var obj = null;
        try { obj = JSON.parse(reader.result); } catch (e) { obj = null; }
        var c = App.store.check(obj);
        if (!c.ok) { status.appendChild(h('p', { class: 'warn-text', text: c.msg })); return; }
        pending = obj;
        status.appendChild(h('p', { text: '文件里有：每日记录 ' + c.counts.journal + ' 条，练习 ' + c.counts.practice + ' 条。' }));
        status.appendChild(h('p', { class: 'warn-text small', text: '导入会覆盖本机现有记录。' }));
        confirmBtn.hidden = false;
      };
      reader.onerror = function () { status.appendChild(h('p', { class: 'warn-text', text: '文件读不出来。' })); };
      reader.readAsText(f);
    });

    confirmBtn.addEventListener('click', function () {
      if (!pending) return;
      var r = App.store.importAll(pending);
      App.util.clear(status);
      confirmBtn.hidden = true;
      status.appendChild(h('p', { class: r.ok ? 'ok-text' : 'warn-text', id: 'b-result',
        text: r.ok ? '导入完成。' : r.msg }));
      pending = null;
    });

    root.appendChild(h('section', { class: 'rule' }, [
      h('h4', { text: '导入恢复' }),
      input, status, confirmBtn
    ]));
  }

  App.views.backup = { render: render, doExport: doExport };
})();
