/* 脉率计时：倒数 30 秒，用户默数，填次数后换算每分钟次数和“一息几至”。 */
(function () {
  'use strict';
  var App = window.App;
  var h = App.util.h;
  var DURATION = 30;      // 秒
  var BREATH_SEC = 4;     // 一息约 4 秒的常用折算
  var timer = null;

  /* 30 秒次数 → {bpm, zhi}；breaths 为每分钟呼吸次数，默认 15（一息约 4 秒）。一息至数取到 0.5。 */
  function convert(count, breaths) {
    var b = breaths > 0 ? breaths : 60 / BREATH_SEC;
    var bpm = Math.round(count * (60 / DURATION));
    var zhi = Math.round((bpm / b) * 2) / 2;
    return { bpm: bpm, zhi: zhi, breaths: b };
  }

  function stopTimer() {
    if (timer) { clearInterval(timer); timer = null; }
  }

  function render(root) {
    var big = h('div', { class: 'countdown', id: 'countdown', text: String(DURATION) });
    var status = h('p', { class: 'muted', id: 'timer-status', text: '把手指放好，再点开始。' });
    var startBtn = h('button', { class: 'btn primary big', id: 'timer-start', type: 'button', text: '开始 30 秒' });
    var input = h('input', { id: 'timer-count', type: 'number', inputmode: 'numeric', min: '0', max: '200',
      placeholder: '默数到几下', 'aria-label': '30 秒内的次数' });
    var breathIn = h('input', { id: 'timer-breath', type: 'number', inputmode: 'numeric', min: '6', max: '40',
      value: '15', 'aria-label': '每分钟呼吸次数' });
    var calcBtn = h('button', { class: 'btn', id: 'timer-calc', type: 'button', text: '换算' });
    var result = h('div', { class: 'result', id: 'timer-result' });
    var saveBtn = h('button', { class: 'btn', id: 'timer-save', type: 'button', text: '存入今天的记录', hidden: true });
    var last = null;

    startBtn.addEventListener('click', function () {
      App.signal.unlockAudio();
      stopTimer();
      var t0 = Date.now();
      var used = App.signal.cue('start');
      startBtn.disabled = true;
      big.classList.add('running');
      status.textContent = '开始默数，提示方式：' + used.join('、') + '。';
      timer = setInterval(function () {
        var left = Math.max(0, DURATION - Math.floor((Date.now() - t0) / 1000));
        big.textContent = String(left);
        if (left <= 0) {
          stopTimer();
          var u = App.signal.cue('end');
          big.classList.remove('running');
          startBtn.disabled = false;
          startBtn.textContent = '再测一次';
          status.textContent = '时间到（' + u.join('、') + '），填入你数到的次数。';
          input.focus();
        }
      }, 200);
    });

    calcBtn.addEventListener('click', function () {
      var n = parseInt(input.value, 10);
      App.util.clear(result);
      if (!(n >= 0 && n <= 200)) {
        result.appendChild(h('p', { class: 'warn-text', text: '请填 0 到 200 之间的整数。' }));
        saveBtn.hidden = true;
        return;
      }
      var b = parseInt(breathIn.value, 10);
      if (!(b >= 6 && b <= 40)) b = 15;
      breathIn.value = String(b);
      last = convert(n, b);
      result.appendChild(h('p', { class: 'res-line' }, [
        h('b', { id: 'res-bpm', text: String(last.bpm) }), ' 次/分钟　·　一呼一吸约跳 ',
        h('b', { id: 'res-zhi', text: String(last.zhi) }), ' 下（每分钟呼吸 ' + last.breaths + ' 次）'
      ]));
      result.appendChild(h('p', { class: 'small muted', text: '书上的对照见下方，只作对照，不作判断。' }));
      saveBtn.hidden = false;
    });

    saveBtn.addEventListener('click', function () {
      if (!last) return;
      var id = App.util.dateStr();
      var rec = App.store.get('journal', id) || { id: id, date: id };
      rec.bpm = last.bpm;
      App.store.save('journal', rec);
      App.util.toast('已存入今天的记录。');
    });

    root.appendChild(h('h2', { text: '脉率计时' }));
    root.appendChild(h('div', { class: 'timer-box' }, [big, status, startBtn]));
    root.appendChild(h('div', { class: 'row' }, [input, calcBtn]));
    root.appendChild(h('label', { class: 'field inline', for: 'timer-breath' }, [
      h('span', { class: 'lbl', text: '每分钟呼吸几次' }), breathIn]));
    root.appendChild(result);
    root.appendChild(saveBtn);

    root.appendChild(h('section', { class: 'rule' }, [
      h('h4', { text: '折算口径' }),
      h('p', { text: '每分钟次数 = 30 秒次数 × 2。' }),
      h('p', { text: '一呼一吸跳几下（古书叫“一息几至”）= 每分钟次数 ÷ 每分钟呼吸次数，取到半下（0.5 至）。' }),
      h('p', { text: '不填呼吸次数时，按每分钟呼吸 15 次、一呼一吸约 4 秒算。' }),
      h('p', { class: 'small muted', text: '一息长短因人而异，这只是粗略折算。' }),
      h('p', { class: 'small', id: 'timer-selfbreath' }, ['书上讲先调匀自己的呼吸再数，见', h('a', { href: '#/intro', text: '入门' }), '。'])
    ]));

    var refs = [['數', '相類詩', '數比平人多一至', '比常人多跳一下'], ['遲', 'feel', '一息三至', '一呼一吸跳三下'],
      ['緩', 'feel', '一息四至', '一呼一吸跳四下'], ['數', 'feel', '一息六至', '一呼一吸跳六下'],
      ['疾', 'feel', '七至八至', '一呼一吸跳七八下']];
    root.appendChild(h('section', { class: 'rule', id: 'timer-refs' }, [
      h('h4', { text: '书上说一呼一吸跳几下' }),
      h('ul', { class: 'quotes' }, refs.map(function (r) {
        var q = App.db.findQuote(r[0], r[1], r[2]);
        var where = r[1] === 'feel' ? '' : '·' + r[1];
        return h('li', { class: q ? '' : 'missing' }, [
          h('a', { href: '#/lib/' + App.db.byName[r[0]].id, text: App.db.byName[r[0]].simp + '脉' + where }),
          '：', h('span', { class: 'classic', lang: 'zh-Hant', text: q ? '「' + q.quote + '」' : '（引文未找到）' }),
          r[3] ? h('span', { class: 'small muted', text: '（' + r[3] + '）' }) : null
        ]);
      })),
      h('p', { class: 'small', id: 'timer-normal', text: '数脉跳六下、比常人多一下，可以推出书上的常人约跳五下。' }),
      h('p', { class: 'small muted', text: '跳四下不等于就是缓脉，缓脉还要摸着平和、来去均匀。' })
    ]));

    if (!App.signal.canVibrate()) {
      root.appendChild(h('p', { class: 'small muted', text: '这台设备的网页不能震动，改用声音和闪屏提示。' }));
    }
  }

  App.views.timer = { render: render, leave: stopTimer, convert: convert };
})();
