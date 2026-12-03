/* 起止提示：能震动就震动；不能震动（如 iPhone 网页）就响一声，同时屏幕闪一下。 */
(function () {
  'use strict';
  var App = window.App;
  var audioCtx = null;

  function canVibrate() {
    return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
  }

  /* 必须在用户点按时调用一次，iPhone 才允许之后出声 */
  function unlockAudio() {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
    } catch (e) { audioCtx = null; }
  }

  function beep(freq, ms) {
    if (!audioCtx) return false;
    try {
      var o = audioCtx.createOscillator();
      var g = audioCtx.createGain();
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.25, audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + ms / 1000);
      o.connect(g); g.connect(audioCtx.destination);
      o.start();
      o.stop(audioCtx.currentTime + ms / 1000);
      return true;
    } catch (e) { return false; }
  }

  function flash() {
    var f = document.getElementById('flash');
    if (!f) return;
    f.classList.remove('on');
    void f.offsetWidth; // 重新触发动画
    f.classList.add('on');
  }

  /* kind: 'start' | 'end'；返回实际用了哪些方式，便于页面说明 */
  function cue(kind) {
    var used = [];
    var vibrated = false;
    if (canVibrate()) {
      try { vibrated = navigator.vibrate(kind === 'end' ? [200, 120, 200] : 200); } catch (e) { vibrated = false; }
    }
    if (vibrated) used.push('震动');
    if (!vibrated && beep(kind === 'end' ? 660 : 880, 250)) used.push('声音');
    flash();
    used.push('闪屏');
    return used;
  }

  App.signal = { cue: cue, unlockAudio: unlockAudio, canVibrate: canVibrate };
})();
