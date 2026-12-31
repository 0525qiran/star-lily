/* YL 启动过场（App 内冷启动时显示一次；?launch=1 可预览）
   星轨弧缓缓旋转 + 风雨兰轻轻摆一下 + YL 字样淡入，约 2.1 秒后淡出。
   点一下可提前结束；结束后派发 window 事件 'yl-launch-done'（星河页等它再开始“星系诞生”）。 */
(function () {
  'use strict';
  var KEY = 'yl-launch-shown';
  var state = { pending: false, show: false };
  window.YL_LAUNCH = state;

  var debug = false;
  try { debug = new URLSearchParams(location.search).get('launch') === '1'; } catch (e) {}
  var native = false;
  try { native = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform()); } catch (e) {}
  if (!native) { try { native = /; wv\)/.test(navigator.userAgent || '') && location.hostname === 'localhost'; } catch (e) {} }
  var want = debug || native;
  if (want) { try { if (sessionStorage.getItem(KEY) === '1') want = false; } catch (e) {} }
  if (!want) return;

  try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
  state.pending = true; state.show = true;

  var rootEl = null, done = false, tFade = 0, tRemove = 0;
  var reduce = false;
  try { reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) {}

  function build() {
    if (rootEl) return;
    rootEl = document.createElement('div');
    rootEl.id = 'ylLaunch';
    rootEl.setAttribute('aria-hidden', 'true');
    rootEl.innerHTML =
      '<div class="yl-stage">' +
        '<img class="yl-arcs" alt="" draggable="false" src="launch-arcs.png">' +
        '<img class="yl-lily" alt="" draggable="false" src="launch-lily.png">' +
      '</div>' +
      '<div class="yl-word">' +
        '<div class="yl-name">YL</div>' +
        '<div class="yl-sub">星轨下的风雨兰 · STARLILY</div>' +
      '</div>' +
      '<div class="yl-skip">轻触跳过</div>';
    var parent = document.body || document.documentElement;
    if (parent) parent.appendChild(rootEl);
  }

  function finish(fast) {
    if (done) return;
    done = true;
    clearTimeout(tFade); clearTimeout(tRemove);
    if (!rootEl) build();
    if (rootEl) rootEl.classList.add('out');
    if (fast && rootEl) rootEl.classList.add('fast');
    var wait = reduce ? 160 : (fast ? 200 : 460);
    tRemove = setTimeout(function () {
      if (rootEl && rootEl.parentNode) rootEl.parentNode.removeChild(rootEl);
      rootEl = null;
      state.pending = false;
      try { window.dispatchEvent(new Event('yl-launch-done')); } catch (e) {}
    }, wait);
  }

  function start() {
    if (done) return;
    build();
    if (rootEl) {
      rootEl.addEventListener('pointerdown', function () { finish(true); }, { passive: true });
      rootEl.addEventListener('keydown', function () { finish(true); });
    }
    // 文字与花摆完、星轨转起来后开始淡出
    tFade = setTimeout(function () { finish(false); }, reduce ? 420 : 1820);
    // 兜底：万一动画被系统暂停，也保证 3.4 秒后收场
    tRemove = setTimeout(function () { finish(true); }, reduce ? 900 : 3600);
  }

  state.skip = function () { finish(true); };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
