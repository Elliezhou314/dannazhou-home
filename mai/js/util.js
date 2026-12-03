/* 通用小工具：建 DOM、日期、编号。所有模块挂在 window.App 下。 */
(function () {
  'use strict';
  var App = (window.App = window.App || {});
  App.views = App.views || {};

  /* h('div', {class: 'x', onclick: fn}, [子节点或文字]) —— 用户文字一律走 textContent，不拼 HTML */
  function h(tag, attrs, children) {
    var el = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === null || v === undefined || v === false) return;
      if (k.indexOf('on') === 0 && typeof v === 'function') {
        el.addEventListener(k.slice(2), v);
      } else if (k === 'class') {
        el.className = v;
      } else if (k === 'text') {
        el.textContent = v;
      } else if (k === 'value') {
        el.value = v;
      } else if (v === true) {
        el.setAttribute(k, '');
      } else {
        el.setAttribute(k, v);
      }
    });
    (Array.isArray(children) ? children : children === undefined ? [] : [children]).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
    });
    return el;
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function dateStr(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }

  function timeStr(d) {
    d = d || new Date();
    return pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  /* 'YYYY-MM-DD' 往前推 n 天 */
  function daysBefore(n, from) {
    var d = from ? new Date(from + 'T00:00:00') : new Date();
    d.setDate(d.getDate() - n);
    return dateStr(d);
  }

  function uid(prefix) {
    return (prefix || 'r') + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }

  /* 页面上方的短提示，2.5 秒后消失 */
  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) {
      t = h('div', { id: 'toast', class: 'toast', role: 'status' });
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('show'); }, 2500);
  }

  /* 一组单选按钮（分段选择），返回 {el, get, set} */
  function segmented(name, options, value) {
    var wrap = h('div', { class: 'seg', role: 'radiogroup', 'data-name': name });
    var cur = value || null;
    function paint() {
      Array.prototype.forEach.call(wrap.children, function (b) {
        var on = b.getAttribute('data-v') === cur;
        b.classList.toggle('on', on);
        b.setAttribute('aria-checked', on ? 'true' : 'false');
      });
    }
    options.forEach(function (o) {
      wrap.appendChild(h('button', {
        type: 'button', role: 'radio', 'data-v': o.v, text: o.t,
        onclick: function () { cur = cur === o.v ? null : o.v; paint(); }
      }));
    });
    paint();
    return { el: wrap, get: function () { return cur; }, set: function (v) { cur = v; paint(); } };
  }

  App.util = {
    h: h, dateStr: dateStr, timeStr: timeStr, daysBefore: daysBefore, uid: uid,
    clear: clear, toast: toast, segmented: segmented
  };
})();
