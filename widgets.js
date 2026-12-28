/* 风雨兰主界面的小挂件：时钟 / 相册 */
(function () {
  'use strict';

  /* ---------- 时钟 ---------- */
  var clock = document.createElement('div');
  clock.className = 'star-widget w-clock';
  clock.setAttribute('aria-label', '当前时间');
  clock.innerHTML = '<div class="w-time">--:--</div><div class="w-date"></div><div class="w-greet"></div>';
  document.body.appendChild(clock);
  var timeEl = clock.querySelector('.w-time');
  var dateEl = clock.querySelector('.w-date');
  var greetEl = clock.querySelector('.w-greet');
  var WEEK = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  function tick() {
    var d = new Date();
    var p2 = function (n) { return String(n).padStart(2, '0'); };
    timeEl.textContent = p2(d.getHours()) + ':' + p2(d.getMinutes());
    dateEl.textContent = (d.getMonth() + 1) + '月' + d.getDate() + '日 · ' + WEEK[d.getDay()];
    var h = d.getHours();
    greetEl.textContent = h < 5 ? '夜深了' : h < 11 ? '早安' : h < 14 ? '午安' : h < 18 ? '下午好' : '晚上好';
  }
  tick();
  setInterval(tick, 15000);

  /* ---------- 相册 ---------- */
  var album = document.createElement('button');
  album.className = 'star-widget w-album';
  album.type = 'button';
  album.setAttribute('aria-label', '打开记忆相册');
  album.innerHTML = '<span class="w-stack">' +
    '<span class="w-photo"><img alt=""><span class="w-cap">星 河</span></span>' +
    '<span class="w-photo"><img alt=""><span class="w-cap">风 雨</span></span>' +
    '<span class="w-photo"><img alt=""><span class="w-cap">花 期</span></span>' +
    '</span><span class="w-label">记忆相册</span>';
  document.body.appendChild(album);

  var photos = [];
  var slots = album.querySelectorAll('.w-photo img');
  var caps = album.querySelectorAll('.w-cap');
  var fallback = ['assets/sky-bg.jpg', 'assets/horizon-glow.jpg', 'assets/fg-alpha.webp'];
  var fallbackCaps = ['星 河', '风 雨', '花 期'];
  var realCount = 0;

  function setSlot(i, src, cap) {
    var img = slots[i];
    if (!img) return;
    img.onerror = function () { img.style.display = 'none'; };
    img.onload = function () { img.style.display = 'block'; };
    img.src = src;
    if (caps[i]) caps[i].textContent = cap;
  }

  // 优先读取 photos/01.jpg ~ photos/03.jpg；没有就用三张现有素材占位
  for (var i = 0; i < 3; i++) {
    setSlot(i, fallback[i], fallbackCaps[i]);
    photos.push({ src: fallback[i], real: false });
  }
  (function loadReal() {
    var idx = 0;
    function next() {
      if (idx >= 3) return;
      var i = idx++;
      var src = 'photos/' + String(i + 1).padStart(2, '0') + '.jpg';
      var probe = new Image();
      probe.onload = function () {
        setSlot(i, src, ['一', '二', '三'][i] || '照 片');
        photos[i] = { src: src, real: true };
        realCount++;
      };
      probe.onerror = next;
      probe.src = src;
    }
    next();
  })();

  /* ---------- 相册查看层 ---------- */
  var veil = document.createElement('div');
  veil.id = 'wAlbumVeil';
  veil.setAttribute('aria-hidden', 'true');
  veil.innerHTML = '<div class="w-veil-card"><button class="w-close" type="button" aria-label="关闭相册">×</button><img alt=""><div class="w-veil-note"></div></div>';
  document.body.appendChild(veil);
  var veilImg = veil.querySelector('img');
  var veilNote = veil.querySelector('.w-veil-note');
  var current = 0;
  var realPhotos = [];

  function openAlbum(i) {
    realPhotos = photos.filter(function (p) { return p.real; }).map(function (p) { return p.src; });
    var src = realPhotos.length ? realPhotos[i % realPhotos.length] : photos[0].src;
    veilImg.src = src;
    veilNote.textContent = realPhotos.length
      ? (realPhotos.length > 1 ? '记忆相册 · 轻触照片看下一张' : '记忆相册')
      : '相册还在等照片：把照片放进 photos/01.jpg–05.jpg 就会出现在这里。';
    veil.classList.add('on');
    veil.setAttribute('aria-hidden', 'false');
  }
  function closeAlbum() {
    veil.classList.remove('on');
    veil.setAttribute('aria-hidden', 'true');
  }
  album.addEventListener('click', function (e) { e.stopPropagation(); openAlbum(0); });
  veil.addEventListener('click', function (e) {
    e.stopPropagation();
    if (e.target === veil || e.target.closest('.w-close')) closeAlbum();
    else if (e.target === veilImg && realPhotos.length > 1) {
      current = (current + 1) % realPhotos.length;
      veilImg.src = realPhotos[current];
    }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && veil.classList.contains('on')) closeAlbum(); });

  /* ---------- 展开主菜单时收起挂件，避免遮挡 ---------- */
  var drawer = document.getElementById('drawer');
  if (drawer) {
    var sync = function () { document.body.classList.toggle('widgets-hidden', drawer.classList.contains('open')); };
    sync();
    if (window.MutationObserver) new MutationObserver(sync).observe(drawer, { attributes: true, attributeFilter: ['class'] });
  }
})();
