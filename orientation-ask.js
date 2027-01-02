/* 横屏确认提示（仅 App 内生效）
   App 的 Activity 固定竖屏；手机横过来（deviceorientation 的 gamma 侧倾）后，
   底部弹出小提示「手机横过来了，要横屏查看吗？」，点「横屏查看」才调用原生 setOrientation('landscape')，
   点「保持竖屏」则这次不转（手机回正后再横过来会重新询问）。
   在横屏状态把手机转回竖直 → 自动恢复竖屏。网页浏览器里不生效（浏览器自己会转屏）。 */
(function () {
  'use strict';
  var shown = false, accepted = false, declined = false, timer = null;
  var wrap = null, btnOk = null, btnNo = null;

  function isNative() {
    try {
      var C = window.Capacitor;
      return !!(C && typeof C.isNativePlatform === 'function' && C.isNativePlatform());
    } catch (e) { return false; }
  }
  function nativePlugin() {
    try {
      var C = window.Capacitor;
      if (!C || !C.registerPlugin) return null;
      return C.registerPlugin('AlbumNative');
    } catch (e) { return null; }
  }
  function setOrientation(mode) {
    try {
      var p = nativePlugin();
      if (p && p.setOrientation) p.setOrientation({ mode: mode });
    } catch (e) {}
  }

  function build() {
    if (wrap) return;
    var st = document.createElement('style');
    st.textContent =
      '.yl-ori{position:fixed;left:0;right:0;bottom:0;z-index:9999;display:flex;justify-content:center;padding:10px 12px calc(env(safe-area-inset-bottom,0px) + 12px);pointer-events:none;background:linear-gradient(180deg,rgba(3,6,12,0),rgba(3,6,12,.72) 40%,rgba(3,6,12,.92));transform:translateY(110%);opacity:0;transition:transform .28s ease,opacity .28s ease}' +
      '.yl-ori.on{transform:translateY(0);opacity:1;pointer-events:auto}' +
      '.yl-ori .yl-ori-card{width:min(94vw,430px);display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:16px;border:1px solid rgba(190,215,255,.2);background:linear-gradient(155deg,rgba(16,26,48,.97),rgba(6,10,20,.97));box-shadow:0 12px 40px rgba(0,0,0,.5)}' +
      '.yl-ori .yl-ori-t{flex:1;min-width:0;font-size:12px;line-height:1.6;letter-spacing:.03em;color:rgba(238,245,255,.92)}' +
      '.yl-ori button{border:1px solid rgba(190,215,255,.2);background:rgba(8,14,28,.55);color:rgba(232,240,255,.88);font:11.5px/1 "LXGW WenKai","Songti SC",serif;letter-spacing:.06em;padding:8px 10px;border-radius:999px;cursor:pointer;white-space:nowrap}' +
      '.yl-ori button.ok{border-color:rgba(255,214,160,.55);background:rgba(255,214,160,.16);color:#fff2dc}';
    document.head.appendChild(st);
    wrap = document.createElement('div');
    wrap.className = 'yl-ori';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-label', '横屏确认');
    wrap.setAttribute('aria-hidden', 'true');
    var card = document.createElement('div'); card.className = 'yl-ori-card';
    var t = document.createElement('div'); t.className = 'yl-ori-t'; t.textContent = '手机横过来了，要横屏查看吗？';
    btnNo = document.createElement('button'); btnNo.type = 'button'; btnNo.textContent = '保持竖屏';
    btnOk = document.createElement('button'); btnOk.type = 'button'; btnOk.className = 'ok'; btnOk.textContent = '横屏查看';
    card.appendChild(t); card.appendChild(btnNo); card.appendChild(btnOk);
    wrap.appendChild(card);
    document.body.appendChild(wrap);
    btnOk.addEventListener('click', function () { hide(); accepted = true; declined = false; setOrientation('landscape'); });
    btnNo.addEventListener('click', function () { hide(); declined = true; });
  }
  function show() {
    if (accepted || declined || shown || !isNative()) return;
    build();
    shown = true; wrap.classList.add('on'); wrap.setAttribute('aria-hidden', 'false');
  }
  function hide() {
    if (!wrap) return;
    wrap.classList.remove('on'); wrap.setAttribute('aria-hidden', 'true'); shown = false;
  }
  function onOrientation(e) {
    if (!isNative()) return;
    var g = Math.abs(Number(e && e.gamma) || 0);
    if (g > 50) {                       // 侧倾明显：手机横过来了
      if (accepted || declined || shown) return;
      if (timer) return;
      timer = setTimeout(function () { timer = null; show(); }, 600);
    } else if (g < 28) {                // 手机回到竖直
      if (timer) { clearTimeout(timer); timer = null; }
      if (accepted) { accepted = false; setOrientation('portrait'); }
      declined = false;
      if (shown) hide();
    }
  }
  window.addEventListener('deviceorientation', onOrientation, true);
})();
