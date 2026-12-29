/* 星轨下的风雨兰 · APK 内检查更新（只在 App 里生效，网页上直接跳过）
   本地版本：APK 里打包的 app-info.js（构建时生成，window.__STARLILY_APP_INFO__）
   远端版本：GitHub Pages 的 app-version.js（window.__STARLILY_UPDATE__）
   发现远端 versionCode 更大时，底部弹一条提示；点「更新」用系统浏览器打开 APK 链接，
   下载完点安装即可覆盖旧版本（同一签名，数据保留）。 */
(function () {
  'use strict';
  var native = false;
  try { native = !!(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform()); } catch (e) {}
  if (!native) {
    // 兜底：个别环境下 Capacitor 全局可能没注入；网页浏览器不会命中
    native = /; wv\)/.test(navigator.userAgent || '') && /^https?:$/.test(location.protocol) && location.hostname === 'localhost';
  }
  if (!native) return;

  var REMOTE = 'https://0525qiran.github.io/star-lily/app-version.js';
  var SKIP_KEY = 'starlily-update-skip';

  function loadScript(src, cb) {
    var s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = function () { cb(); };
    s.onerror = function () { cb(); };
    (document.head || document.documentElement).appendChild(s);
  }

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function injectStyle() {
    if (document.getElementById('appUpdateStyle')) return;
    var st = document.createElement('style');
    st.id = 'appUpdateStyle';
    st.textContent =
      '#appUpdate{position:fixed;left:0;right:0;bottom:0;z-index:3000;display:flex;justify-content:center;pointer-events:none;padding:0 12px calc(env(safe-area-inset-bottom,0px) + 12px);}' +
      '#appUpdate .au-in{pointer-events:auto;display:flex;align-items:center;gap:10px;width:100%;max-width:540px;padding:10px 12px;border-radius:16px;' +
        'background:linear-gradient(160deg,rgba(18,28,50,.97),rgba(6,10,20,.97));border:1px solid rgba(255,214,160,.42);' +
        'box-shadow:0 14px 44px rgba(0,0,0,.55),0 0 40px rgba(255,180,90,.14);color:#eef3ff;font-family:var(--zh,"LXGW WenKai","Songti SC",serif);}' +
      '#appUpdate .au-txt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}' +
      '#appUpdate .au-ttl{font-size:13px;letter-spacing:.05em;color:#ffe6c2}' +
      '#appUpdate .au-sub{font-size:10.5px;line-height:1.55;letter-spacing:.03em;color:rgba(214,228,252,.74);word-break:break-word}' +
      '#appUpdate .au-url{display:block;margin-top:4px;font-size:10px;line-height:1.5;color:rgba(190,215,255,.78);word-break:break-all;-webkit-user-select:all;user-select:all}' +
      '#appUpdate button{font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}' +
      '#appUpdate .au-go{flex:0 0 auto;border:1px solid rgba(255,214,160,.58);background:rgba(255,214,160,.16);color:#fff2dc;font-size:12px;letter-spacing:.12em;padding:8px 15px;border-radius:999px}' +
      '#appUpdate .au-go:active{background:rgba(255,214,160,.3)}' +
      '#appUpdate .au-x{flex:0 0 auto;width:26px;height:26px;border:0;border-radius:50%;background:rgba(255,255,255,.06);color:rgba(235,243,255,.72);font-size:15px;line-height:1;padding:0}';
    (document.head || document.documentElement).appendChild(st);
  }

  function dismiss(ver) {
    try { sessionStorage.setItem(SKIP_KEY, String(ver)); } catch (e) {}
    var b = document.getElementById('appUpdate');
    if (b) b.remove();
  }

  function openExternal(url) {
    var opened = false;
    try { var w = window.open(url, '_system'); if (w) opened = true; } catch (e) {}
    if (!opened) {
      try {
        var a = document.createElement('a');
        a.href = url; a.target = '_blank'; a.rel = 'noopener';
        document.body.appendChild(a); a.click(); a.remove();
      } catch (e) {}
    }
  }

  function show(inf, rem) {
    if (document.getElementById('appUpdate')) return;
    var skipped = null;
    try { skipped = sessionStorage.getItem(SKIP_KEY); } catch (e) {}
    if (skipped && Number(skipped) >= Number(rem.versionCode)) return;
    injectStyle();
    var box = el('div'); box.id = 'appUpdate';
    var inner = el('div', 'au-in');
    var txt = el('div', 'au-txt');
    var ttl = el('div', 'au-ttl', '发现新版本 ' + (rem.versionName || ('v' + rem.versionCode)));
    var sub = el('div', 'au-sub', rem.notes ? String(rem.notes) : '点「更新」下载安装包，下载完成后点安装，覆盖旧版本即可');
    txt.appendChild(ttl); txt.appendChild(sub);
    var go = el('button', 'au-go', '更新'); go.type = 'button';
    var x = el('button', 'au-x', '×'); x.type = 'button'; x.setAttribute('aria-label', '稍后再说');
    var url = rem.apk || '';
    go.addEventListener('click', function () {
      if (!url) return;
      openExternal(url);
      ttl.textContent = '已打开浏览器下载 · ' + (rem.versionName || ('v' + rem.versionCode));
      sub.textContent = '下载完成后点「安装」即可直接覆盖旧版本（数据保留）。如果没打开浏览器，复制下面的链接到浏览器打开：';
      if (!sub.querySelector('.au-url')) sub.appendChild(el('span', 'au-url', url));
    });
    x.addEventListener('click', function () { dismiss(rem.versionCode); });
    inner.appendChild(txt); inner.appendChild(go); inner.appendChild(x); box.appendChild(inner);
    document.body.appendChild(box);
  }

  function check() {
    loadScript('app-info.js', function () {
      var inf = window.__STARLILY_APP_INFO__;
      if (!inf || !Number(inf.versionCode)) return;
      if (document.getElementById('appUpdate')) return;
      loadScript(REMOTE + '?t=' + Date.now(), function () {
        var rem = window.__STARLILY_UPDATE__;
        if (!rem || !Number(rem.versionCode)) return;
        if (Number(rem.versionCode) > Number(inf.versionCode)) show(inf, rem);
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check);
  else check();
})();
