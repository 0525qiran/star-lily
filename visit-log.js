/* YL · 设备访问记录
   每次打开网页 / App（或后台超过 30 分钟再回到前台）记一条：
   时间、设备 id（随机，仅存本机）、是谁（starlily-who，未标注则空）、来源（app / web）、页面、UA、屏幕、时区…
   存到 Supabase bag 表的隐藏行 __STARLILY_VISITS__：note = { v:1, visits:[…] }（最多保留最近 300 条；无建表权限也能用）。
   不记录精确位置；写失败静默（不打扰页面）。 */
(function () {
  'use strict';
  var TITLE = '__STARLILY_VISITS__', MAX = 300, RESUME_GAP = 30 * 60 * 1000;
  var C = window.CLOUD2;
  if (!C) return;

  function ssGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function ssDel(k) { try { sessionStorage.removeItem(k); } catch (e) {} }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function deviceId() {
    var id = lsGet('yl-device-id');
    if (!id || !/^[a-z0-9]{8,24}$/.test(id)) {
      id = '';
      try {
        var a = new Uint8Array(8);
        (window.crypto || window.msCrypto).getRandomValues(a);
        for (var i = 0; i < a.length; i++) id += ('0' + a[i].toString(16)).slice(-2);
      } catch (e) {}
      if (!id) id = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
      lsSet('yl-device-id', id);
    }
    return id;
  }
  function isNative() {
    try { if (window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform()) return true; } catch (e) {}
    try { return /; wv\)/.test(navigator.userAgent || '') && location.hostname === 'localhost'; } catch (e) { return false; }
  }
  function who() {
    var w = lsGet('starlily-who');
    return (w === 'me' || w === 'her') ? w : '';
  }
  function label(native) {
    var ua = navigator.userAgent || '';
    var plat = /iPhone|iPad|iPod/.test(ua) ? 'iPhone' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Macintosh|Mac OS X/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : '';
    var br = '';
    if (native) br = 'YL App';
    else if (/MicroMessenger/i.test(ua)) br = '微信';
    else if (/QQBrowser|QQ\//i.test(ua)) br = 'QQ 浏览器';
    else if (/Edg\//.test(ua)) br = 'Edge';
    else if (/OPR\//.test(ua)) br = 'Opera';
    else if (/SamsungBrowser/.test(ua)) br = '三星浏览器';
    else if (/Firefox\//.test(ua)) br = 'Firefox';
    else if (/Chrome\//.test(ua)) br = 'Chrome';
    else if (/Safari\//.test(ua)) br = 'Safari';
    return (plat ? plat + ' · ' : '') + (br || '浏览器');
  }
  function pageName() {
    var p = (location.pathname || '').split('/').pop() || 'index.html';
    if (p === 'star.html' || p === 'index.html' || p === '') return '星河';
    if (p === 'main3.html') return '主界面';
    if (p === 'subpage.html') return '子页';
    if (p === 'memory-write.html') return '记忆写入';
    if (p === 'album.html') return '相册';
    return p;
  }
  function tz() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } }
  function appVer() { try { var inf = window.__STARLILY_APP_INFO__; return inf && inf.versionName ? String(inf.versionName) : ''; } catch (e) { return ''; } }

  function record(ev) {
    var native = isNative();
    return {
      t: new Date().toISOString(), ev: ev,
      did: deviceId(), who: who(), via: native ? 'app' : 'web',
      page: pageName(), app: native ? appVer() : '',
      label: label(native), ua: String(navigator.userAgent || '').slice(0, 240),
      w: window.screen ? screen.width : 0, h: window.screen ? screen.height : 0,
      dpr: window.devicePixelRatio || 1, tz: tz(), lang: navigator.language || ''
    };
  }

  var running = false;
  function push(rec) {
    if (running) return;
    running = true;
    C.list('bag', 100).then(function (rows) {
      var row = (rows || []).filter(function (r) { return r && r.title === TITLE; })[0];
      var data = { v: 1, visits: [] };
      if (row) {
        try {
          data = JSON.parse(row.note || '{}');
          if (!Array.isArray(data.visits)) data.visits = [];
        } catch (e) { data = { v: 1, visits: [] }; }
      }
      data.v = 1;
      data.visits.push(rec);
      if (data.visits.length > MAX) data.visits = data.visits.slice(-MAX);
      var note = JSON.stringify(data);
      if (row) return C.patch('bag', row.id, { note: note });
      return C.add('bag', { kind: 'note', title: TITLE, url: null, note: note, author: 'me' });
    }).then(function () {
      running = false;
      ssSet('yl-visit-at', String(Date.now()));
    }, function () {
      running = false;
      ssDel('yl-visit-logged');   // 失败：下次页面加载再试
    });
  }

  function onLoad() {
    if (ssGet('yl-visit-logged') === '1') return;
    ssSet('yl-visit-logged', '1');
    var rec = record('open');
    setTimeout(function () {
      if (rec.via === 'app') rec.app = appVer();   // app-info.js 由 app-update.js 异步加载，等 900ms 再取版本
      push(rec);
    }, 900);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible') return;
    var last = Number(ssGet('yl-visit-at') || 0);
    if (last && Date.now() - last > RESUME_GAP) push(record('resume'));
  });

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', onLoad);
  else onLoad();
})();
