(function () {
  'use strict';
  var btn = document.createElement('button');
  btn.className = 'fs-btn';
  btn.type = 'button';
  btn.setAttribute('aria-label', '全屏');
  btn.title = '全屏';
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"></path></svg>';
  document.body.appendChild(btn);
  function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement; }
  function update() {
    var on = !!fsEl();
    btn.setAttribute('aria-label', on ? '退出全屏' : '全屏');
    btn.title = on ? '退出全屏' : '全屏';
    btn.innerHTML = on
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"></path></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"></path></svg>';
  }
  var root = document.documentElement;
  if (!root.requestFullscreen && !root.webkitRequestFullscreen) { btn.style.display = 'none'; }
  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    try {
      if (fsEl()) {
        if (document.exitFullscreen) document.exitFullscreen().catch(function () {});
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      } else if (root.requestFullscreen) {
        root.requestFullscreen().catch(function () {});
      } else if (root.webkitRequestFullscreen) {
        root.webkitRequestFullscreen();
      }
    } catch (err) {}
  });
  document.addEventListener('fullscreenchange', update);
  document.addEventListener('webkitfullscreenchange', update);
  update();
})();
