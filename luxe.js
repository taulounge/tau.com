/* ==========================================================
   TAU LOUNGE — LUXE LAYER (JS)
   Работает поверх app.js. Ничего не ломает: если Three.js не
   загрузился, сайт остаётся полностью рабочим без 3D.
   ========================================================== */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var ease = function (t) { return t * t * (3 - 2 * t); };
  var reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var isMobile = innerWidth < 760;
  var root = document.documentElement;
  if (/debug3d/.test(location.search)) root.classList.add('debug3d');

  /* ---------------- PRELOADER ---------------- */
  function preloader() {
    var pre = $('#preloader');
    if (!pre) { document.body.classList.add('ready'); root.classList.remove('is-loading'); return; }
    var num = $('.pl-pct', pre), bar = $('.pl-bar i', pre);
    var loaded = document.readyState === 'complete', t0 = performance.now(), p = 0, finished = false;
    addEventListener('load', function () { loaded = true; }, { once: true });
    function finish() {
      if (finished) return; finished = true;
      pre.classList.add('done');
      root.classList.remove('is-loading');
      document.body.classList.add('ready');
      setTimeout(function () { pre.remove(); }, 1400);
    }
    (function tick(now) {
      if (!loaded && now - t0 > 1900) loaded = true;
      var target = loaded ? 100 : Math.min(86, (now - t0) / 14);
      p += (target - p) * 0.09 + (loaded ? 0.6 : 0);
      p = Math.min(100, p);
      if (num) num.textContent = Math.round(p) + '%';
      if (bar) bar.style.transform = 'scaleX(' + (p / 100) + ')';
      if (p >= 99.4 && now - t0 > 650) return finish();
      requestAnimationFrame(tick);
    })(t0);
    setTimeout(finish, 3200); // страховка
  }

  /* ---------------- TOPBAR ---------------- */
  function topbar() {
    var bar = $('#topbar'); if (!bar) return;
    var last = scrollY, ticking = false;
    function upd() {
      ticking = false;
      var y = scrollY;
      bar.classList.toggle('scrolled', y > 40);
      if (y > 400 && y > last + 4) bar.classList.add('hide');
      else if (y < last - 4 || y < 400) bar.classList.remove('hide');
      last = y;
    }
    addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
    upd();
    // корзина и язык — проксируем в уже существующие элементы app.js
    var tbCart = $('#tbCart'), cartOpen = $('#cartOpen'), count = $('#cartCount'), tbCount = $('#tbCount');
    if (tbCart && cartOpen) tbCart.addEventListener('click', function () { cartOpen.click(); });
    var tbLang = $('#tbLang'), lang = $('#languageToggle');
    if (tbLang && lang) {
      tbLang.addEventListener('click', function () { lang.click(); });
      new MutationObserver(function () { tbLang.textContent = lang.textContent; }).observe(lang, { childList: true, characterData: true, subtree: true });
      tbLang.textContent = lang.textContent;
    }
    if (count && tbCount) {
      var sync = function () { var v = count.textContent; if (tbCount.textContent !== v) { tbCount.textContent = v; bar.classList.remove('hide'); tbCount.classList.add('bump'); setTimeout(function () { tbCount.classList.remove('bump'); }, 280); } };
      new MutationObserver(sync).observe(count, { childList: true, characterData: true, subtree: true });
      tbCount.textContent = count.textContent;
    }
    // подсветка активного раздела
    var links = $$('.tb-nav a'), map = {};
    links.forEach(function (a) { map[a.getAttribute('href')] = a; });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { links.forEach(function (a) { a.classList.remove('on'); }); var a = map['#' + e.target.id]; if (a) a.classList.add('on'); }
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      ['menu', 'gallery', 'about', 'reserve', 'contacts'].forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
    }
  }

  /* ---------------- SPLIT HEADINGS ---------------- */
  function splitHeadings() {
    var sel = '.section-heading h2,.gallery-section h2,.contacts-section h2,.about-copy h2,.skillet-copy h2,.intro-section h1,.reserve-copy h2,.menu-experience-copy h3,.support-section h2';
    var idx;
    function wrap(node, inEm) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var parts = n.textContent.split(/(\s+)/), frag = document.createDocumentFragment();
          parts.forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span'); w.className = 'w';
            var s = document.createElement('span'); s.textContent = t; s.style.setProperty('--i', idx++);
            w.appendChild(s); frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') {
          if (n.tagName === 'EM') n.classList.add('in-split');
          wrap(n);
        }
      });
    }
    var els = $$(sel);
    els.forEach(function (el) { idx = 0; wrap(el); el.classList.add('split'); });
    if (!('IntersectionObserver' in window) || reduced) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.3 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------------- COUNTERS ---------------- */
  function counters() {
    var els = $$('[data-count]'); if (!els.length) return;
    function run(el) {
      var to = parseFloat(el.dataset.count), dur = 1600, t0 = performance.now(), suf = el.dataset.suffix || '';
      if (reduced) { el.textContent = to + suf; return; }
      (function f(n) { var k = clamp((n - t0) / dur, 0, 1), v = Math.round(to * (1 - Math.pow(1 - k, 4))); el.textContent = v + suf; if (k < 1) requestAnimationFrame(f); })(t0);
    }
    if (!('IntersectionObserver' in window)) { els.forEach(run); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } }); }, { threshold: 0.5 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------------- TILT / SPOTLIGHT / MAGNETIC / RIPPLE / CURSOR ---------------- */
  function pointerFx() {
    // spotlight на карточках блюд (делегирование — карточки перерисовываются)
    document.addEventListener('pointermove', function (e) {
      var c = e.target.closest && e.target.closest('.dish-card'); if (!c) return;
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });

    if (!fine || reduced) return;
    // 3D-наклон
    $$('[data-tilt]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var b = el.getBoundingClientRect(), u = (e.clientX - b.left) / b.width, v = (e.clientY - b.top) / b.height;
        el.style.setProperty('--mx', (u * 100) + '%'); el.style.setProperty('--my', (v * 100) + '%');
        el.style.transform = 'perspective(800px) rotateY(' + ((u - .5) * 9) + 'deg) rotateX(' + ((.5 - v) * 9) + 'deg) translateY(-4px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
    // магнитные кнопки
    $$('.fx-btn').forEach(function (b) {
      b.addEventListener('pointermove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.translate = ((e.clientX - r.left - r.width / 2) * 0.22) + 'px ' + ((e.clientY - r.top - r.height / 2) * 0.3) + 'px';
      });
      b.addEventListener('pointerleave', function () { b.style.translate = ''; });
    });
    // курсор-кольцо
    var ring = $('.cursor-ring'); if (!ring) return;
    var x = -100, y = -100, rx = -100, ry = -100, run = false;
    function loop() { rx += (x - rx) * 0.2; ry += (y - ry) * 0.2; ring.style.transform = 'translate3d(' + rx + 'px,' + ry + 'px,0)'; if (Math.abs(x - rx) + Math.abs(y - ry) > 0.2) requestAnimationFrame(loop); else run = false; }
    document.addEventListener('pointermove', function (e) {
      x = e.clientX; y = e.clientY; ring.classList.add('on');
      var t = e.target.closest ? e.target : null;
      ring.classList.toggle('hot', !!(t && t.closest('a,button,[role=button],input,select,textarea,.gallery-photo,.dish-card')));
      ring.classList.toggle('drag', !!(t && t.closest('.t3d')));
      if (!run) { run = true; requestAnimationFrame(loop); }
    }, { passive: true });
    document.addEventListener('pointerleave', function () { ring.classList.remove('on'); });
  }
  function ripples() {
    document.addEventListener('pointerdown', function (e) {
      var b = e.target.closest && e.target.closest('.fx-btn,.add-dish,.select-dish,.category-chip,.lx-btn,.chips button');
      if (!b || reduced) return;
      var r = b.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2;
      var d = document.createElement('span'); d.className = 'fx-ripple';
      d.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (e.clientX - r.left - s / 2) + 'px;top:' + (e.clientY - r.top - s / 2) + 'px';
      if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
      b.style.overflow = 'hidden';
      b.appendChild(d); setTimeout(function () { d.remove(); }, 750);
    });
  }

  /* ---------------- TO TOP ---------------- */
  function toTop() {
    var b = $('#toTop'); if (!b) return;
    var t = false;
    addEventListener('scroll', function () { if (t) return; t = true; requestAnimationFrame(function () { t = false; b.classList.toggle('show', scrollY > innerHeight * 0.9); }); }, { passive: true });
    b.addEventListener('click', function () { scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); });
  }

  /* ---------------- RESERVATION → WHATSAPP ---------------- */
  function reservation() {
    var f = $('#reserveForm'); if (!f) return;
    var date = f.elements.date, time = f.elements.time, out = $('#guestCount'), guests = 2, occasion = 'Ужин';
    var today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    var iso = today.toISOString().slice(0, 10); date.min = iso; date.value = iso;
    function setG(v) { guests = clamp(v, 1, 40); out.textContent = guests; }
    $('#guestMinus').addEventListener('click', function () { setG(guests - 1); });
    $('#guestPlus').addEventListener('click', function () { setG(guests + 1); });
    $$('.chips button', f).forEach(function (b) {
      b.addEventListener('click', function () { $$('.chips button', f).forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); occasion = b.dataset.v; });
    });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(f), d = fd.get('date').split('-').reverse().join('.');
      var msg = 'Здравствуйте! Хочу забронировать стол в TAU Lounge.\n\nДата: ' + d + '\nВремя: ' + fd.get('time') + '\nГостей: ' + guests + '\nПовод: ' + occasion +
        '\nИмя: ' + fd.get('name') + '\nТелефон: ' + fd.get('phone') + (fd.get('comment') ? '\nПожелания: ' + fd.get('comment') : '');
      window.open('https://wa.me/77004242607?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
  }

  /* ---------------- 3D STAGE ---------------- */
  function stage3d() {
    var T = window.THREE, canvas = $('#stage3d');
    if (!T || !canvas) { if (canvas) canvas.remove(); return; }
    var anchors = $$('.t3d'); if (!anchors.length) return;

    var LOW = (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;
    var SEGK = LOW ? .55 : (isMobile ? .72 : 1);
    var maxDpr = LOW ? 1.25 : (isMobile ? 1.5 : 2), dprNow = Math.min(devicePixelRatio || 1, maxDpr);
    var renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas: canvas, alpha: true, antialias: !isMobile, powerPreference: 'high-performance' });
    } catch (err) { canvas.remove(); return; }
    renderer.setClearColor(0x000000, 0);
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    var scene = new T.Scene();
    var cam = new T.PerspectiveCamera(30, 1, 10, 9000);
    var W = 1, H = 1, camZ = 1000;
    function size() {
      W = innerWidth; H = innerHeight;
      dprNow = Math.min(dprNow, Math.min(devicePixelRatio || 1, maxDpr));
      renderer.setPixelRatio(dprNow);
      renderer.setSize(W, H, false);
      cam.aspect = W / H;
      camZ = (H / 2) / Math.tan(T.MathUtils.degToRad(cam.fov / 2));
      cam.position.set(0, 0, camZ);
      cam.near = camZ * 0.2; cam.far = camZ * 4;
      cam.updateProjectionMatrix();
    }
    size();

    /* --- окружение для металла и стекла (процедурная «студия») --- */
    try {
      var ec = document.createElement('canvas'); ec.width = 1024; ec.height = 512;
      var g = ec.getContext('2d');
      var gr = g.createLinearGradient(0, 0, 0, 512);
      gr.addColorStop(0, '#4a3322'); gr.addColorStop(0.45, '#20140c'); gr.addColorStop(1, '#0c0705');
      g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
      try { g.filter = 'blur(10px)'; } catch (e0) {}
      [[110, 60, 230, 130, '#fff3de', 1], [560, 30, 320, 90, '#ffe0ac', .95], [840, 190, 110, 210, '#ffd49a', .8], [330, 300, 170, 60, '#e9c9a0', .55], [0, 250, 80, 150, '#c88a4a', .6]]
        .forEach(function (b) { g.globalAlpha = b[5]; g.fillStyle = b[4]; g.fillRect(b[0], b[1], b[2], b[3]); });
      var et = new T.CanvasTexture(ec);
      et.mapping = T.EquirectangularReflectionMapping; et.encoding = T.sRGBEncoding;
      var pm = new T.PMREMGenerator(renderer);
      scene.environment = pm.fromEquirectangular(et).texture;
      et.dispose(); pm.dispose();
    } catch (envErr) { /* без env металл будет темнее, но сцена работает */ }

    scene.add(new T.AmbientLight(0xffe6c8, 0.35));
    var key = new T.DirectionalLight(0xfff0dc, 1.5); key.position.set(-400, 700, 900); scene.add(key);
    var rim = new T.DirectionalLight(0xd9a466, 1.2); rim.position.set(700, 200, -600); scene.add(rim);
    var fill = new T.PointLight(0xffc88a, 0.8, 0); fill.position.set(300, -300, 700); scene.add(fill);

    /* --- материалы --- */
    var M = {
      gold: new T.MeshStandardMaterial({ color: 0xd9ac6a, metalness: 1, roughness: 0.2, envMapIntensity: 1.25 }),
      brass: new T.MeshStandardMaterial({ color: 0xb98350, metalness: 1, roughness: 0.32, envMapIntensity: 1.1 }),
      steel: new T.MeshStandardMaterial({ color: 0xece6da, metalness: 1, roughness: 0.1, envMapIntensity: 1.3 }),
      ceramic: new T.MeshStandardMaterial({ color: 0xf5ecdc, metalness: 0, roughness: 0.28, envMapIntensity: 0.9 }),
      wine: new T.MeshStandardMaterial({ color: 0x5c0d1b, emissive: 0x1d0308, metalness: 0, roughness: 0.12, envMapIntensity: 1 }),
      coffee: new T.MeshStandardMaterial({ color: 0x24110a, metalness: 0, roughness: 0.08, envMapIntensity: 1.2 }),
      bottle: new T.MeshStandardMaterial({ color: 0x0b2218, metalness: 0.3, roughness: 0.07, envMapIntensity: 1.6 }),
      pearl: new T.MeshStandardMaterial({ color: 0xf2e6d0, metalness: 0.6, roughness: 0.18, envMapIntensity: 1.2 })
    };
    var glassMat = new T.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.03, transparent: true, opacity: 0.3, envMapIntensity: 2.4, side: T.DoubleSide, depthWrite: false, clearcoat: 1, clearcoatRoughness: 0.02 });

    /* --- помощники геометрии --- */
    function smooth(arr, n) {
      var pts = arr.map(function (p) { return new T.Vector2(p[0], p[1]); });
      return new T.SplineCurve(pts).getPoints(n).map(function (v) { return new T.Vector2(Math.max(v.x, 0), v.y); });
    }
    function lathe(pts, mat, seg) { return new T.Mesh(new T.LatheGeometry(pts, Math.max(24, Math.round((seg || 72) * SEGK))), mat); }
    function torus(r, tube, mat, y) { var m = new T.Mesh(new T.TorusGeometry(r, tube, 10, Math.max(24, Math.round(72 * SEGK))), mat); m.rotation.x = Math.PI / 2; m.position.y = y; return m; }

    /* --- МОДЕЛИ --- */
    function mkGlass() {
      var g = new T.Group();
      var bowl = lathe(smooth([[0, 0], [.5, 0], [.56, .03], [.5, .07], [.12, .12], [.05, .2], [.04, .55], [.04, 1.0], [.08, 1.12], [.26, 1.28], [.46, 1.5], [.57, 1.82], [.6, 2.1], [.56, 2.45], [.5, 2.72]], 90), glassMat);
      bowl.renderOrder = 2; g.add(bowl);
      var wine = lathe(smooth([[0, 1.27], [.2, 1.31], [.38, 1.45], [.5, 1.66], [.553, 1.86]], 40), M.wine); wine.renderOrder = 1; g.add(wine);
      var top = new T.Mesh(new T.CircleGeometry(.553, 48), M.wine); top.rotation.x = -Math.PI / 2; top.position.y = 1.86; g.add(top);
      g.add(torus(.5, .014, M.gold, 2.72));
      g.add(torus(.047, .018, M.gold, .62));
      g.add(torus(.052, .014, M.gold, .86));
      return g;
    }
    function mkCloche() {
      var g = new T.Group(), lid = new T.Group();
      var plate = lathe([[0, 0], [1.5, 0], [1.62, .05], [1.74, .13], [1.66, .14], [1.5, .08], [0, .07]].map(function (p) { return new T.Vector2(p[0], p[1]); }), M.gold, 80);
      g.add(plate);
      g.add((function () { var m = torus(1.62, .02, M.steel, .1); return m; })());
      var dp = [new T.Vector2(1.32, 0), new T.Vector2(1.32, .06)];
      for (var i = 1; i <= 36; i++) { var a = i / 36 * Math.PI / 2; dp.push(new T.Vector2(1.28 * Math.cos(a) + .001, .06 + .98 * Math.sin(a))); }
      var dome = lathe(dp, M.steel, 80); lid.add(dome);
      lid.add(torus(1.3, .035, M.gold, .05));
      var neck = new T.Mesh(new T.CylinderGeometry(.07, .1, .12, 20), M.gold); neck.position.y = 1.1; lid.add(neck);
      var knob = new T.Mesh(new T.SphereGeometry(.14, 24, 24), M.gold); knob.position.y = 1.2; lid.add(knob);
      lid.name = 'lid'; lid.position.y = .1; g.add(lid);
      var pearl = new T.Mesh(new T.SphereGeometry(.3, 32, 32), M.pearl); pearl.position.y = .4; g.add(pearl);
            return g;
    }
    function forkShape() {
      var s = new T.Shape(), w = .09, gap = (.56 - 4 * w) / 3, x = [0, 1, 2, 3].map(function (i) { return -.28 + i * (w + gap); });
      s.moveTo(-.07, 0); s.lineTo(.07, 0); s.lineTo(.09, 1.6); s.lineTo(.05, 1.95); s.lineTo(.28, 2.22); s.lineTo(.28, 2.95);
      for (var i = 3; i >= 0; i--) {
        if (i < 3) s.lineTo(x[i] + w, 2.95); s.lineTo(x[i], 2.95);
        if (i > 0) { s.lineTo(x[i], 2.42); s.lineTo(x[i - 1] + w, 2.42); }
      }
      s.lineTo(-.28, 2.22); s.lineTo(-.05, 1.95); s.lineTo(-.09, 1.6);
      return s;
    }
    function mkCutlery() {
      var g = new T.Group(), opt = { depth: .05, bevelEnabled: true, bevelSize: .018, bevelThickness: .02, bevelSegments: 3 };
      var fork = new T.Mesh(new T.ExtrudeGeometry(forkShape(), opt), M.gold);
      fork.position.set(-.45, 0, -.03); fork.rotation.z = .16;
      var kg = new T.Group();
      var hs = new T.Shape(); hs.moveTo(-.07, 0); hs.lineTo(.07, 0); hs.lineTo(.1, 1.45); hs.lineTo(-.1, 1.45);
      var handle = new T.Mesh(new T.ExtrudeGeometry(hs, opt), M.gold);
      var bs = new T.Shape(); bs.moveTo(-.1, 1.43); bs.lineTo(.1, 1.43); bs.lineTo(.13, 2.7); bs.bezierCurveTo(.13, 3.1, .06, 3.3, -.02, 3.36); bs.lineTo(-.1, 2.9);
      var blade = new T.Mesh(new T.ExtrudeGeometry(bs, { depth: .035, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2 }), M.steel);
      blade.position.z = .008;
      kg.add(handle, blade); kg.position.set(.45, 0, .03); kg.rotation.z = -.16;
      g.add(fork, kg);
      return g;
    }
    function labelTex() {
      var c = document.createElement('canvas'); c.width = 1024; c.height = 300;
      var x = c.getContext('2d');
      x.fillStyle = '#eee0c6'; x.fillRect(0, 0, 1024, 300);
      x.strokeStyle = '#a8763c'; x.lineWidth = 6; x.strokeRect(372, 14, 280, 272);
      x.lineWidth = 2; x.strokeRect(384, 26, 256, 248);
      x.fillStyle = '#4a2c14'; x.textAlign = 'center';
      x.font = '600 104px "Playfair Display",Georgia,serif'; x.fillText('TAU', 512, 150);
      x.font = '500 22px Montserrat,Arial,sans-serif'; x.fillText('L O U N G E', 512, 196);
      x.fillStyle = '#a8763c'; x.fillRect(452, 214, 120, 2); x.font = '500 17px Montserrat,Arial,sans-serif'; x.fillText('PAVLODAR', 512, 246);
      var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
    }
    function mkBottle() {
      var g = new T.Group();
      var body = lathe(smooth([[0, 0], [.55, 0], [.63, .05], [.65, .25], [.65, 2.0], [.62, 2.4], [.46, 2.8], [.26, 3.05], [.2, 3.35], [.2, 3.95]], 90), M.bottle);
      g.add(body);
      var label = new T.Mesh(new T.CylinderGeometry(.657, .657, 1.15, 72, 1, true), new T.MeshStandardMaterial({ map: labelTex(), roughness: .6, metalness: 0 }));
      label.position.y = 1.15; label.rotation.y = Math.PI; g.add(label);
      g.add(torus(.66, .018, M.gold, .58)); g.add(torus(.66, .018, M.gold, 1.72));
      var cap = new T.Mesh(new T.CylinderGeometry(.235, .245, .72, 36), M.gold); cap.position.y = 3.62; g.add(cap);
      var capTop = new T.Mesh(new T.SphereGeometry(.235, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.gold); capTop.scale.y = .35; capTop.position.y = 3.98; g.add(capTop);
      g.add(torus(.24, .02, M.brass, 3.3));
      return g;
    }
    function mkCup() {
      var g = new T.Group();
      var saucer = lathe([[0, 0], [.7, 0], [.92, .06], [1.02, .16], [.98, .17], [.88, .1], [.62, .07], [0, .07]].map(function (p) { return new T.Vector2(p[0], p[1]); }), M.ceramic, 80);
      g.add(saucer); g.add(torus(.99, .012, M.gold, .165));
      var cup = new T.Group(); cup.position.y = .07;
      cup.add(lathe(smooth([[0, .02], [.26, .02], [.34, .07], [.44, .32], [.53, .68], [.545, .74], [.51, .745], [.43, .36], [.31, .13], [0, .11]], 100), M.ceramic, 72));
      var cof = new T.Mesh(new T.CircleGeometry(.47, 48), M.coffee); cof.rotation.x = -Math.PI / 2; cof.position.y = .6; cup.add(cof);
      cup.add(torus(.53, .012, M.gold, .74));
      var h = new T.Mesh(new T.TorusGeometry(.19, .04, 14, 28, Math.PI * 1.25), M.ceramic); h.position.set(.52, .4, 0); h.rotation.z = -Math.PI * .625; cup.add(h);
      g.add(cup);
      return g;
    }
    var BUILD = { glass: mkGlass, cloche: mkCloche, cutlery: mkCutlery, bottle: mkBottle, cup: mkCup };

    /* --- привязка моделей к HTML-якорям --- */
    var items = [], cache = {};
    anchors.forEach(function (el) {
      var kind = el.dataset.obj, build = BUILD[kind]; if (!build) return;
      var model;
      try { model = cache[kind] ? cache[kind].clone() : (cache[kind] = build()).clone(); } catch (e1) { console.warn('3D model failed:', kind, e1); return; }
      var box = new T.Box3().setFromObject(model), sz = new T.Vector3(), ctr = new T.Vector3();
      box.getSize(sz); box.getCenter(ctr);
      var norm = 1 / Math.max(sz.x, sz.y, .001), ax = sz.x * norm, ay = sz.y * norm;
      model.position.set(-ctr.x, -ctr.y, -ctr.z);
      var inner = new T.Group(); inner.add(model); inner.scale.setScalar(norm);
      var rot = new T.Group(); rot.add(inner);
      var holder = new T.Group(); holder.add(rot); holder.visible = false; scene.add(holder);
      var base = (el.dataset.base || '0,0,0').split(',').map(parseFloat);
      var it = {
        el: el, kind: kind, ax: ax, ay: ay, lid: kind === 'cloche' ? model.getObjectByName('lid') : null, holder: holder, rot: rot, model: model, seed: Math.random() * 10,
        hero: el.hasAttribute('data-hero'), axis: el.dataset.flip || 'y', turns: parseFloat(el.dataset.turns || '1'),
        bx: base[0] || 0, by: base[1] || 0, bz: base[2] || 0,
        sx: 0, sy: 0, vx: 0, vy: 0, tx: 0, ty: 0, hx: 0, hy: 0, drag: false, lx: 0, ly: 0
      };
      var hint = document.createElement('span'); hint.className = 't3d-hint'; hint.textContent = 'ПОТЯНИТЕ'; el.appendChild(hint);
      el.addEventListener('pointerdown', function (e) { it.drag = true; it.lx = e.clientX; it.ly = e.clientY; try { el.setPointerCapture(e.pointerId); } catch (e2) {} wake(); });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        it.tx = ((e.clientX - r.left) / r.width - .5); it.ty = ((e.clientY - r.top) / r.height - .5);
        if (it.drag) { var dx = e.clientX - it.lx, dy = e.clientY - it.ly; it.lx = e.clientX; it.ly = e.clientY; it.sy += dx * .012; it.sx += dy * .012; it.vy = dx * .012; it.vx = dy * .012; }
        wake();
      });
      var end = function () { it.drag = false; it.tx = it.ty = 0; };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('pointerleave', function () { it.tx = it.ty = 0; });
      items.push(it);
    });
    if (!items.length) { renderer.dispose(); canvas.remove(); return; }
    root.classList.add('has3d');

    /* --- цикл --- */
    var raf = 0, hidden = false, lastT = 0, ema = 16, slow = 0;
    function wake() { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); }
    function frame(now) {
      raf = 0; if (document.hidden) return;
      if (lastT) { var dt = now - lastT; if (dt < 200) ema += (dt - ema) * .08; }
      lastT = now;
      if (ema > 24 && dprNow > 1) { if (++slow > 45) { slow = 0; dprNow = Math.max(1, dprNow - .25); renderer.setPixelRatio(dprNow); renderer.setSize(W, H, false); ema = 16; } } else slow = 0;
      var any = false, t = now / 1000, vh = H, sy = scrollY;
      for (var i = 0; i < items.length; i++) {
        var a = items[i], r = a.el.getBoundingClientRect();
        var vis = r.width > 0 && r.bottom > -150 && r.top < vh + 150;
        if (!vis) { a.holder.visible = false; continue; }
        any = true; a.holder.visible = true;
        var p = a.hero ? clamp(sy / (vh * 1.15), 0, 1) : clamp((vh - r.top) / (vh + r.height), 0, 1);
        var e = ease(p), tt = t + a.seed;
        var cx = r.left + r.width / 2 - W / 2, cy = -(r.top + r.height / 2 - H / 2);
        a.holder.position.set(cx + Math.sin(tt * .7) * r.width * .02, cy + Math.sin(tt * .9) * r.height * .025, 0);
        var appear = a.hero ? 1 : ease(clamp(p / .16, 0, 1)) * ease(clamp((1 - p) / .1, 0, 1));
        a.holder.scale.setScalar(Math.max(Math.min(r.width / a.ax, r.height / a.ay) * appear, .0001));
        // импульс от перетаскивания затухает
        if (!a.drag) { a.sy += a.vy; a.sx += a.vx; a.vy *= .93; a.vx *= .93; a.sx *= .985; }
        a.hx += (a.tx * .5 - a.hx) * .08; a.hy += (a.ty * .4 - a.hy) * .08;
        var flip = reduced ? 0 : e * Math.PI * 2 * a.turns, idle = reduced ? 0 : tt * .28;
        a.rot.rotation.set(
          a.bx + (a.axis === 'x' ? flip : 0) + a.sx + a.hy,
          a.by + (a.axis === 'y' ? flip : 0) + idle + a.sy + a.hx,
          a.bz + (a.axis === 'z' ? flip : 0) + Math.sin(tt * .5) * .05
        );
        if (a.kind === 'cloche') {
          var lift = reduced ? .5 : Math.sin(clamp((p - .28) / .44, 0, 1) * Math.PI);
          var lid = a.lid; lid.position.y = .1 + lift * 1.15; lid.position.x = lift * .5; lid.rotation.z = lift * .55;
        }
      }
      renderer.render(scene, cam);
      if (any && !hidden) raf = requestAnimationFrame(frame); else lastT = 0;
    }
    addEventListener('scroll', wake, { passive: true });
    addEventListener('resize', function () { isMobile = innerWidth < 760; size(); wake(); }, { passive: true });
    document.addEventListener('visibilitychange', wake);
    if ('IntersectionObserver' in window) { /* рендер идёт, только пока видны якоря — это проверяется в frame() */ }
    wake();
  }

  /* ---------------- PAUSE OFFSCREEN ANIMATIONS ---------------- */
  function pauseOffscreen() {
    if (!('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('lx-off', !e.isIntersecting); });
    }, { rootMargin: '80px' });
    $$('.lx-marquee,.split,.gold-text,.stat,.lx-btn,.golden-threads-section,.skillet-steam').forEach(function (el) { io.observe(el); });
  }

  /* ---------------- INIT ---------------- */
  function init() {
    preloader();
    topbar();
    splitHeadings();
    counters();
    pointerFx();
    ripples();
    toTop();
    reservation();
    var go = function () { try { stage3d(); } catch (err) { console.warn('3D disabled:', err); var c = $('#stage3d'); if (c) c.remove(); } };
    if ('requestIdleCallback' in window) requestIdleCallback(go, { timeout: 1800 }); else setTimeout(go, 400);
    pauseOffscreen();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
