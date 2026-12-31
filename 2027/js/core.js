/* Новогодний городок nestudio – ядро: общие помощники, маршруты, гирлянда успехов.
   Обычный скрипт без модулей и библиотек: сайт открывается и с диска, и с любого хостинга. */
(function () {
  'use strict';
  const NY = window.NY = {};
  const $ = (s, r) => (r || document).querySelector(s);
  NY.$ = $;
  NY.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));

  /* ---------- настройки ---------- */
  NY.config = {
    site: 'https://nestudio.by/',
    // сеансы после «Звезды»; ролик загружается только по нажатию на афишу. tall – ролик вертикальный, still – его первый кадр
    films: [
      { title: 'Снеговик в бане', src: 'assets/video/snegovik.mp4?v=202612311221', img: 'film_snegovik', time: '0:42' },
      { title: 'Кота оставьте', src: 'assets/video/kot.mp4?v=202612311221', img: 'film_kot', still: 'film_kot_kadr', time: '1:01', tall: true }
    ],
    giftAt: 3             // сколько лампочек открывают главный подарок
  };

  /* ---------- разметка ---------- */
  NY.el = function (tag, attrs) {
    const m = tag.split('.'), e = document.createElement(m[0] || 'div');
    if (m.length > 1) e.className = m.slice(1).join(' ');
    for (const k in attrs || {}) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === 'html') e.innerHTML = v;
      else if (k === 'text') e.textContent = v;
      else if (k === 'class') e.className += (e.className ? ' ' : '') + v;
      else if (k === 'style' && typeof v === 'object') { for (const p in v) p.startsWith('--') ? e.style.setProperty(p, v[p]) : e.style[p] = v[p]; }
      else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (let i = 2; i < arguments.length; i++) {
      const c = arguments[i];
      (Array.isArray(c) ? c : [c]).forEach(function (n) { if (n != null && n !== false) e.append(n.nodeType ? n : String(n)); });
    }
    return e;
  };
  NY.img = function (name) { return 'assets/img/' + name + '.webp?v=202612311221'; };
  NY.pic = function (name, attrs) {
    return NY.el('img', Object.assign({ loading: null, src: NY.img(name), alt: '', draggable: 'false', decoding: 'async' }, attrs || {}));
  };
  const cache = {};
  NY.load = function (names) {               // Promise<{имя: HTMLImageElement}>
    return Promise.all(names.map(function (n) {
      return cache[n] || (cache[n] = new Promise(function (ok) {
        const i = new Image(); i.decoding = 'async';
        i.onload = function () { ok(i); };
        i.onerror = function () { console.error('нет картинки', n); ok(i); };
        i.src = NY.img(n);
      }));
    })).then(function (a) { const o = {}; names.forEach(function (n, k) { o[n] = a[k]; }); return o; });
  };

  /* ---------- мелочи ---------- */
  NY.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  NY.lerp = function (a, b, t) { return a + (b - a) * t; };
  NY.rand = function (a, b) { return a + Math.random() * (b - a); };
  NY.pick = function (arr) { return arr[Math.floor(Math.random() * arr.length)]; };
  NY.shuffle = function (arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  NY.plural = function (n, one, few, many) { const a = Math.abs(n) % 100, b = a % 10; return a > 10 && a < 20 ? many : b === 1 ? one : b > 1 && b < 5 ? few : many; };

  /* ---------- память в браузере гостя (никуда не отправляется) ---------- */
  const KEY = 'ny27_state';
  let mem = {};
  try { mem = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { mem = {}; }
  NY.store = {
    get: function (k, d) { return k in mem ? mem[k] : d; },
    set: function (k, v) { mem[k] = v; try { localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* приватный режим */ } return v; }
  };
  // лучший результат: вернёт true, если рекорд побит
  NY.best = function (id, score) { const old = NY.store.get('best_' + id, null); if (old == null || score > old) { NY.store.set('best_' + id, score); return old != null; } return false; };

  /* ---------- гирлянда успехов ---------- */
  NY.TASKS = ['kviz', 'viktorina', 'kryshi', 'sani', 'pary', 'kino', 'otkrytka'];
  NY.progress = {
    list: function () { return NY.store.get('done', []).filter(function (x) { return NY.TASKS.indexOf(x) > -1; }); },
    has: function (id) { return this.list().indexOf(id) > -1; },
    done: function (id) {
      const l = this.list(); if (l.indexOf(id) > -1) return false;
      l.push(id); NY.store.set('done', l); NY.emit('progress', { id: id, count: l.length });
      if (l.length === NY.config.giftAt) NY.toast('Загорелись три лампочки\u00a0– главный подарок открыт!');
      else NY.toast('На\u00a0гирлянде загорелась лампочка: ' + l.length + '\u00a0из\u00a0' + NY.TASKS.length);
      return true;
    }
  };

  /* ---------- события ---------- */
  const subs = {};
  NY.on = function (n, f) { (subs[n] = subs[n] || []).push(f); return function () { subs[n] = subs[n].filter(function (x) { return x !== f; }); }; };   // вернёт отписку
  NY.emit = function (n, d) { (subs[n] || []).forEach(function (f) { try { f(d); } catch (e) { console.error(e); } }); };

  /* ---------- звук: заглушка, настоящий – в audio.js ---------- */
  NY.audio = { on: false, play: function () {}, toggle: function () {}, soon: function () { return false; }, music: function () {} };

  /* ---------- движение ---------- */
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  NY.motion = NY.store.get('motion', !calm);
  NY.setMotion = function (v) { NY.motion = !!v; NY.store.set('motion', NY.motion); document.documentElement.classList.toggle('calm', !NY.motion); NY.emit('motion', NY.motion); };
  document.documentElement.classList.toggle('calm', !NY.motion);
  NY.touch = window.matchMedia && matchMedia('(pointer: coarse)').matches;

  // покадровый цикл: fn(dt секунд, t секунд); сам встаёт на паузу в скрытой вкладке; возвращает stop()
  NY.loop = function (fn) {
    let id = 0, last = 0, t = 0, dead = false;
    function tick(now) {
      if (dead) return;
      id = requestAnimationFrame(tick);
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016; last = now; t += dt;
      fn(dt, t);
    }
    function vis() { last = 0; if (document.hidden) cancelAnimationFrame(id); else if (!dead) { cancelAnimationFrame(id); id = requestAnimationFrame(tick); } }
    document.addEventListener('visibilitychange', vis);
    id = requestAnimationFrame(tick);
    return function () { dead = true; cancelAnimationFrame(id); document.removeEventListener('visibilitychange', vis); };
  };
  // холст под размер блока: {ctx, w, h, dpr, stop}; resize вызывает onsize(w, h)
  NY.canvas = function (cv, onsize) {
    const o = { cv: cv, ctx: cv.getContext('2d'), w: 0, h: 0, dpr: 1 };
    function fit() {
      const w = cv.clientWidth, h = cv.clientHeight; if (!w) return;      // без учёта анимации входа
      o.dpr = Math.min(2, window.devicePixelRatio || 1); o.w = w; o.h = h;
      cv.width = Math.round(w * o.dpr); cv.height = Math.round(h * o.dpr);
      o.ctx.setTransform(o.dpr, 0, 0, o.dpr, 0, 0); if (onsize) onsize(o.w, o.h);
    }
    const ro = new ResizeObserver(fit); ro.observe(cv); fit();
    o.stop = function () { ro.disconnect(); };
    return o;
  };

  /* ---------- подсказка внизу экрана ---------- */
  let toastTimer = 0, toastAt = 0, toastNext = [];
  // на телефоне и планшете подсказка сама ищет полосу экрана, где она не закроет надписи и кнопки
  function placeToast(t) {                 // свободная полоса; дверцы без номеров не считаются, шапка – запасное место
    t.style.top = t.style.bottom = '';
    const W = document.documentElement.clientWidth, H = innerHeight; if (W > 1100 && !NY.touch) return;
    const w = t.offsetWidth, h = t.offsetHeight, x0 = (W - w) / 2 - 4, x1 = x0 + w + 8, inScene = document.body.classList.contains('in-scene');
    const root = $('.otk-keep') || (inScene ? $('#scene') : $('#home')), box = [];
    NY.$$('h1,h2,h3,p,b,small,span,label,a,button,input,textarea,.otk-card', root).forEach(function (e) {
      const ctl = /^(A|BUTTON|INPUT|TEXTAREA)$/.test(e.tagName), own = Array.prototype.some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); }) || !!e.value;
      if (!own && !(ctl && !e.classList.contains('it')) && !e.classList.contains('otk-card')) return;
      const r = e.getBoundingClientRect(); if (e.closest('.pary-cell.is-open,.pary-cell.is-found') || r.width < 3 || r.bottom < 0 || r.top > H || r.right < x0 || r.left > x1) return;
      const s = getComputedStyle(e); if (s.visibility === 'hidden' || +s.opacity < 0.2) return;
      box.push([r.top - 4, r.bottom + 4, Math.min(x1, r.right) - Math.max(x0, r.left), e.closest('.scene-bar') ? 1 : own ? 4 : 2]);
    });
    const tip = inScene ? null : $('.tip.is-on');            // табличка предмета ещё только проявляется, поэтому считаем её отдельно
    if (tip) { const r = tip.getBoundingClientRect(); box.push([r.top - 14, r.bottom + 14, w, 8]); }
    const bar = inScene ? $('.scene-bar').offsetHeight : 0, low = H - h - 24, want = inScene ? bar + 10 : low; let best = want, cost = Infinity;
    for (let y = 6; y <= low; y += 6) {
      let c = Math.abs(y - want) * w * 0.02;
      box.forEach(function (b) { const v = Math.min(y + h, b[1]) - Math.max(y, b[0]); if (v > 0) c += v * b[2] * b[3]; });
      if (c < cost) { cost = c; best = y; }
    }
    t.style.top = Math.round(best) + 'px'; t.style.bottom = 'auto';
  }
  function showToast(text) {
    const t = $('#toast'); if (!t) return;
    t.textContent = text; placeToast(t); t.classList.add('is-on'); toastAt = Date.now(); clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      if (toastNext.length) { showToast(toastNext.shift()); return; }
      t.classList.remove('is-on'); toastAt = 0;
    }, toastNext.length ? 1800 : 3200);
  }
  // две подсказки подряд не затирают друг друга: вторая ждёт, пока первую прочитают
  NY.toast = function (text) {
    const age = Date.now() - toastAt;
    if (!toastAt || age > 1800) { showToast(text); return; }
    toastNext = [text]; clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { if (toastNext.length) showToast(toastNext.shift()); }, 1800 - age);
  };

  /* ---------- праздничный залп: звёзды и бумажки ---------- */
  NY.confetti = function (x, y, n) {
    const cv = $('#fx'); if (!cv) return;
    const c = cv.getContext('2d'), W = cv.width = innerWidth, H = cv.height = innerHeight;
    x = x == null ? W / 2 : x; y = y == null ? H * 0.45 : y; n = NY.motion ? (n || 90) : 24;
    const cols = ['#e2b25a', '#f6dfa6', '#c9532d', '#fbf3e4', '#c98a5a', '#2f8a63'], ps = [];
    for (let i = 0; i < n; i++) { const a = NY.rand(0, 6.283), v = NY.rand(120, 620); ps.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 260, r: NY.rand(4, 10), a: NY.rand(0, 6), w: NY.rand(-8, 8), c: NY.pick(cols), s: Math.random() < 0.45, l: NY.rand(1.1, 2.3) }); }
    cv.style.display = 'block'; if (NY._cf) NY._cf();
    NY._cf = NY.loop(function (dt) {
      c.clearRect(0, 0, W, H); let live = 0;
      ps.forEach(function (p) {
        if (p.l <= 0) return; live++;
        p.l -= dt; p.vx *= 1 - 1.4 * dt; p.vy += 520 * dt; p.vy *= 1 - 0.9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt;
        c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.globalAlpha = Math.min(1, p.l * 2); c.fillStyle = p.c;
        if (p.s) { NY.starPath(c, 0, 0, p.r); c.fill(); } else c.fillRect(-p.r * 0.7, -p.r * 0.35 * Math.abs(Math.cos(p.a)), p.r * 1.4, p.r * 0.7);
        c.restore();
      });
      if (!live) { NY._cf(); NY._cf = null; cv.style.display = 'none'; }
    });
  };
  NY.starPath = function (c, x, y, r) {
    c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
    c.closePath();
  };

  /* ---------- поделиться ---------- */
  // адрес страницы без чужих меток (fbclid и прочих) плюс наш раздел
  NY.link = function (hash) { return location.href.split(/[?#]/)[0] + (hash || ''); };
  NY.copy = function (text) {
    function old() { const t = NY.el('textarea', { style: 'position:fixed;opacity:0' }); t.value = text; document.body.append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} t.remove(); return ok; }
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(function () { return true; }, old);
    return Promise.resolve(old());
  };
  // {title, text, url, file} → системное меню «Поделиться», иначе ссылка в буфер обмена
  NY.share = function (d) {
    const data = { title: d.title, text: d.text }; if (d.url) data.url = d.url;
    if (d.file && navigator.canShare && navigator.canShare({ files: [d.file] })) data.files = [d.file];
    if (navigator.share && NY.touch) return navigator.share(data).then(function () { return true; }, function (e) { return e && e.name === 'AbortError' ? false : fallback(); });
    return fallback();
    function fallback() {
      return NY.copy((d.text ? d.text + ' ' : '') + (d.url || '')).then(function (ok) { NY.toast(ok ? 'Ссылка скопирована\u00a0– вставьте её в\u00a0любой чат' : 'Скопируйте ссылку из адресной строки'); return ok; });
    }
  };

  /* ---------- экраны ----------
     NY.scene('kviz', { title, open(root, params) { … return () => {уборка} } }) */
  const scenes = {};
  let cleanup = null, current = null, lastFocus = null;
  NY.scene = function (id, def) { scenes[id] = def; };
  NY.go = function (hash) { if (location.hash === hash) route(); else location.hash = hash; };
  NY.home = function (anchor) { NY.go(anchor ? '#' + anchor : '#/'); };
  function parse() {
    const m = location.hash.match(/^#\/([a-z]+)(?:\?(.*))?$/); if (!m) return null;
    const p = {}; new URLSearchParams(m[2] || '').forEach(function (v, k) { p[k] = v; });
    return { id: m[1], params: p };
  }
  function close() {
    if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
    if (NY._cf) { NY._cf(); NY._cf = null; $('#fx').style.display = 'none'; }
    current = null;
  }
  function route() {
    const r = parse(), host = $('#scene'), home = $('#home'), body = $('#scene-body');
    close(); body.replaceChildren();
    if (r && scenes[r.id]) {
      if (host.hidden) lastFocus = document.activeElement;
      current = r.id; host.hidden = false; home.inert = true; document.body.classList.add('in-scene');
      host.dataset.scene = r.id; host.setAttribute('aria-label', scenes[r.id].title || '');
      document.title = (scenes[r.id].title ? scenes[r.id].title + ' – ' : '') + 'Новогодний городок nestudio';
      host.scrollTop = 0; body.className = 'scene-body scene-' + r.id;
      NY.emit('scene', r.id);
      try { cleanup = scenes[r.id].open(body, r.params) || null; } catch (e) { console.error(e); NY.toast('Что-то пошло не так. Вернитесь в городок и попробуйте ещё раз.'); }
      if (!body.contains(document.activeElement)) host.focus({ preventScroll: true });   // не на крестик: пробел не должен закрывать игру
    } else {
      host.hidden = true; home.inert = false; document.body.classList.remove('in-scene');
      document.title = NY.homeTitle; NY.emit('scene', null);
      const a = location.hash.match(/^#([a-z-]+)$/), t = a && document.getElementById(a[1]);
      if (t) t.scrollIntoView({ behavior: NY.motion ? 'smooth' : 'auto' });
      else if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
      lastFocus = null;
    }
  }
  NY.current = function () { return current; };
  NY.replay = function () { route(); };

  // итог занятия: общая карточка. {art, kicker, title, score, text, buttons:[{text, main, on}]}
  NY.finish = function (root, d) {
    const box = NY.el('div.finish', { role: 'status', tabindex: '-1' },
      d.art && NY.pic(d.art, { class: 'finish-art' }),
      d.kicker && NY.el('p.finish-kicker', { text: d.kicker }),
      NY.el('h2.finish-title', { text: d.title }),
      d.score != null && NY.el('p.finish-score', { text: d.score }),
      d.text && NY.el('p.finish-text', { text: d.text }),
      NY.el('div.btn-row', null, (d.buttons || []).map(function (b) { return NY.el('button.btn', { type: 'button', class: b.main ? 'btn--main' : 'btn--light', text: b.text, onclick: b.on }); })));
    const wrap = NY.el('div.finish-wrap', null, box); root.append(wrap);
    requestAnimationFrame(function () { wrap.classList.add('is-on'); box.focus({ preventScroll: true }); });
    return wrap;
  };

  NY.start = function () {
    NY.homeTitle = document.title;
    // язык: русская страница – здесь, английская – в en/. Переходим в тот же раздел и запоминаем выбор; без записи в историю, чтобы «Назад» не возвращал к прежнему языку
    NY.$$('.lang').forEach(function (a) {
      a.addEventListener('click', function (e) {
        NY.store.set('lang', a.dataset.lang);
        a.href = a.getAttribute('href').split('#')[0].replace(/\/$/, location.protocol === 'file:' ? '/index.html' : '/') + location.hash;
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
        e.preventDefault(); location.replace(a.href);
      });
    });
    addEventListener('hashchange', route);
    $('#scene-close').addEventListener('click', function () { NY.audio.play('page'); NY.home(); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && current) NY.home(); });
    route();
  };
})();
