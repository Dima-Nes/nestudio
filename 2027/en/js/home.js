/* Городок: диорама первого экрана, снег, счётчик, гирлянда, полки с играми, главный подарок */
(function () {
  'use strict';
  const NY = window.NY, el = NY.el, $ = NY.$, $$ = NY.$$;
  const portrait = matchMedia('(max-width:1100px) and (orientation:portrait)');

  /* ---------- диорама ----------
     d: [x центра, y низа, ширина] в процентах ширины полки; m – то же для телефона (две полки).
     z – глубина: минус дальше от зрителя, плюс ближе. */
  const ITEMS = [
    { n: 'h_tree_1', d: [22.4, 20.4, 9.6], m: [9, 68.4, 15], z: -0.9, zi: 1, dl: 0.25 },
    { n: 'h_tree_3', d: [49.4, 20.8, 8], m: [55, 69.2, 12], z: -1.1, zi: 1, dl: 0.35 },
    { n: 'h_tree_2', d: [79.2, 20.2, 9.6], m: [91.5, 68.4, 15], z: -0.8, zi: 1, dl: 0.45 },
    { n: 'b_cinema', d: [36, 18.6, 20.6], m: [33.5, 66.4, 37], z: -0.35, zi: 2, dl: 0.55, href: '#/kino', tag: 'Cinema', marquee: true },
    { n: 'b_tower', d: [70.4, 18.6, 17.4], m: [73, 66.4, 31], z: -0.45, zi: 2, dl: 0.75, href: '#/kryshi', tag: 'Rooftop run' },
    { n: 'b_house', d: [57.8, 17, 17.4], m: [27, 18, 33], z: 0, zi: 4, dl: 0.65, href: '#/kviz', tag: 'Quiz' },
    { n: 'h_tree_4', d: [66.6, 16.2, 3.5], m: [50, 63.8, 6.4], z: 0.35, zi: 5, dl: 0.9 },
    { n: 'h_camera', d: [46.6, 17.6, 5.4], m: [55.4, 63.6, 11], z: 0.5, zi: 6, dl: 0.95, act: 'camera', tag: 'Take a souvenir photo' },
    { n: 'sleigh_full', d: [25.4, 15.5, 11.6], z: 0.4, zi: 6, dl: 0.85, flip: true, href: '#/sani', tag: 'Catch the presents' },
    { n: 'horse_stand', d: [12, 14.8, 15.4], m: [52.6, 14.8, 28], z: 0.75, zi: 7, dl: 0.8, idle: 'nod', href: '#/viktorina', tag: 'Fact or fib?' },
    { n: 'goat_lantern', d: [88.6, 14.6, 15.4], m: [81, 13.6, 33], z: 0.85, zi: 8, dl: 1, idle: 'sway', href: '#/otkrytka', tag: 'Sign a card' },
    { n: 'h_snowman', m: [8, 16, 15], z: 0.6, zi: 6, dl: 0.9, act: 'snowman', tag: 'Hello!' },
    { n: 'ball_copper', d: [13.6, 36.4, 4], m: [6, 95, 8], z: 2.4, zi: 9, dl: 0.2, air: 1, fl: -1 },
    { n: 'ball_terra', d: [83, 39, 3.8], m: [93.4, 93.6, 8], z: 2, zi: 9, dl: 0.3, air: 1, fl: -3 },
    { n: 'star', d: [24.6, 39.4, 2.5], m: [50, 95.4, 4.6], z: -1.8, zi: 0, dl: 0.4, air: 1, fl: -2 },
    { n: 'star', d: [2.6, 24.6, 2], m: [97, 45.6, 4], z: 1.6, zi: 9, dl: 0.5, air: 1, fl: -4 },
    { n: 'star', d: [99, 27, 2.2], m: [54, 45, 3.6], z: 1.4, zi: 9, dl: 0.6, air: 1, fl: -2.6 }
  ];
  const GLOWS = [
    { d: [84.3, 18.6, 9], m: [71.6, 22.4, 19], z: 0.85, zi: 9, fl: -0.5 },
    { d: [39, 21.4, 11], m: [39, 71.4, 20], z: -0.3, zi: 3, fl: -1.4 },
    { d: [59.6, 19.4, 9], m: [30.4, 22.6, 17], z: 0, zi: 5, fl: -2.2 },
    { d: [41, 15.2, 17], m: [41, 62.4, 30], z: 0, zi: 2, floor: 1 },
    { d: [61, 14.4, 16], m: [31, 14.4, 30], z: 0.2, zi: 3, floor: 1 }
  ];
  const world = el('div.world');
  const nodes = [];

  function place() {
    const k = portrait.matches ? 'm' : 'd';
    nodes.forEach(function (n) {
      const p = n.it[k]; n.e.hidden = !p; if (!p) return;
      n.e.style.setProperty('--x', p[0]); n.e.style.setProperty('--y', p[1]); n.e.style.setProperty('--iw', p[2]);
    });
  }
  // картинки нижних разделов ждут, пока появится городок: иначе они отнимают у него сеть
  function rest() { $$('#home img[data-src]').forEach(function (i) { i.src = i.dataset.src; i.removeAttribute('data-src'); }); }
  function build() {
    world.append(NY.pic('shelf', { class: 'shelf shelf--top', width: 2400, height: 561 }), NY.pic('shelf', { class: 'shelf shelf--low', width: 2400, height: 561 }));
    ITEMS.forEach(function (it) {
      const tag = it.href ? 'a' : it.act ? 'button' : 'div';
      const pic = NY.pic(it.n, it[portrait.matches ? 'm' : 'd'] ? null : { loading: 'lazy' });
      const live = it.idle ? el('span', { class: it.idle }, pic) : it.air ? el('span.floaty', null, pic) : pic;
      const inner = el('span.it-in', null, el('span.hop', null, live));
      if (it.marquee) inner.append(el('span.marquee', { id: 'marquee', 'aria-hidden': 'true' }));
      const e = el(tag, { class: 'it' + (it.flip ? ' it--flip' : '') + (it.air ? ' it--air' : ''), href: it.href, type: it.act ? 'button' : null, 'aria-label': it.tag, 'aria-hidden': it.tag ? null : 'true', draggable: 'false', style: { '--d': it.z, '--zi': it.zi, '--dl': it.dl + 's', '--fl': (it.fl || 0) + 's' } }, inner);
      if (it.tag) e.append(el('span.tag', { text: it.tag, 'aria-hidden': 'true' }));
      if (it.act) e.addEventListener('click', function () { if (tip.finger) tip.show(e, it.tag, true); ACT[it.act](e); });
      if (it.href) e.addEventListener('click', function (ev) { if (tip.finger && tip.at !== e) { ev.preventDefault(); NY.audio.play('pop'); tip.show(e, it.tag); return; } NY.audio.play('bell'); });
      nodes.push({ it: it, e: e }); world.append(e);
    });
    GLOWS.forEach(function (g) {
      const e = el('div', { class: 'it it--glow' + (g.floor ? ' it--floor' : ''), 'aria-hidden': 'true', style: { '--d': g.z, '--zi': g.zi, '--fl': (g.fl || 0) + 's' } });
      nodes.push({ it: g, e: e }); world.append(e);
    });
    // табличка студии: на полке, а на телефоне – подвесная вывеска под верхней полкой
    const sign = el('div.it.it--air.sign', { 'aria-hidden': 'true', style: { '--d': 0, '--zi': 3 } }, el('span.sign-in', null, el('img', { src: '../assets/logo.svg?v=202612311152', alt: '', width: 4758, height: 1290 })));
    nodes.push({ it: { d: [50, 11.5, 14.6], m: [48, 50.6, 31] }, e: sign }); world.append(sign);
    // дым из трубы домика
    const smoke = el('div.it.it--air', { 'aria-hidden': 'true', style: { '--d': 0, '--zi': 3 } });
    for (let i = 0; i < 5; i++) smoke.append(el('i', { style: { '--i': i } }));
    smoke.classList.add('smoke'); nodes.push({ it: { d: [62, 32, 1], m: [35, 47, 1] }, e: smoke }); world.append(smoke);
    $('#stage').append(world);
    // фигуры «вырастают», когда готовы домики, Лошадь и Коза (ёлки и шары догоняют); ждём не дольше четырёх секунд
    const k = portrait.matches ? 'm' : 'd', ready = function () { world.classList.add('is-ready'); rest(); };
    Promise.race([Promise.all(nodes.filter(function (n) { return n.it.n && n.it.href && n.it[k]; }).map(function (n) { const i = $('img', n.e); return i.decode ? i.decode().catch(function () {}) : null; })), new Promise(function (ok) { setTimeout(ok, 4000); })]).then(ready);
    place(); portrait.addEventListener('change', place);
  }
  // табличка для пальца: первое касание называет предмет, второе (по нему или по табличке) ведёт внутрь, касание мимо закрывает
  const tip = (function () {
    const e = el('span.tip', { 'aria-hidden': 'true' }), t = { finger: false, at: null }; let timer = 0;
    t.hide = function () { t.at = null; e.classList.remove('is-on'); clearTimeout(timer); };
    t.show = function (it, text, act) {
      if (!e.parentNode) $('#stage').append(e);
      clearTimeout(timer); e.innerHTML = '<span></span><svg viewBox="0 0 24 24"><path d="M5 12h13M12.500 6l6 6-6 6"/></svg>'; e.firstChild.textContent = text; e.classList.toggle('is-act', !!act); t.at = it;
      const S = $('#stage').getBoundingClientRect(), r = it.getBoundingClientRect(), w = e.offsetWidth, h = e.offsetHeight, wake = $('#wake'), W = document.documentElement.clientWidth;
      const roof = (wake.hidden ? $('#count') : wake).getBoundingClientRect().bottom + 8;                 // не выше счётчика и кнопки «Оживить городок»
      e.style.left = NY.clamp(r.left + r.width / 2 - w / 2, 10, W - w - 10) - S.left + 'px';
      e.style.top = Math.max(r.top - h - 6, roof) - S.top + 'px'; e.classList.add('is-on');
      if (act) timer = setTimeout(t.hide, 3000);
    };
    addEventListener('pointerdown', function (ev) { t.finger = ev.pointerType === 'touch'; if (t.at && !e.contains(ev.target) && !t.at.contains(ev.target)) t.hide(); }, true);
    e.addEventListener('click', function () { const a = t.at; if (a && a.href) a.click(); });
    addEventListener('keydown', function () { t.finger = false; }); addEventListener('resize', t.hide); NY.on('scene', t.hide);
    return t;
  })();
  const ACT = {
    camera: function () {
      NY.audio.play('shutter'); document.body.classList.remove('flash'); void document.body.offsetWidth; document.body.classList.add('flash');
      setTimeout(function () { document.body.classList.remove('flash'); }, 520);
      const r = $('#stage').getBoundingClientRect(); NY.confetti(r.left + r.width * 0.5, r.top + r.height * 0.4, 60);
      NY.toast(NY.pick(['Got it! You and the Goat, side by side.', 'Cut, that’s a wrap! First take.', 'Great shot. Smile approved.']));
    },
    snowman: function (e) { NY.audio.play('pop'); const r = e.getBoundingClientRect(); NY.confetti(r.left + r.width / 2, r.top, 26); NY.toast(NY.pick(['The Snowman wishes you snow. Lots of snow.', 'The Snowman sends his love to the Horse.', 'Please do not touch the carrot.'])); }
  };

  /* ---------- глубина: мышь, наклон телефона, палец ---------- */
  function depth() {
    const st = $('#stage').style; let tx = 0, ty = 0, x = 0, y = 0, on = true;
    addEventListener('pointermove', function (e) { if (e.pointerType === 'touch' && !e.isPrimary) return; tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
    addEventListener('deviceorientation', function (e) { if (e.gamma == null) return; tx = NY.clamp(e.gamma / 24, -1, 1); ty = NY.clamp(((e.beta || 45) - 45) / 30, -1, 1); });
    new IntersectionObserver(function (a) { on = a[0].isIntersecting; }).observe($('#stage'));
    NY.loop(function (dt, t) {
      if (!on || NY.current()) return;
      if (!NY.motion) { if (x || y) { x = y = 0; st.setProperty('--mx', 0); st.setProperty('--my', 0); } return; }
      const k = 1 - Math.pow(0.004, dt), gx = tx + Math.sin(t * 0.5) * 0.12, gy = ty + Math.cos(t * 0.4) * 0.08;
      x += (gx - x) * k; y += (gy - y) * k;
      st.setProperty('--mx', x.toFixed(3)); st.setProperty('--my', y.toFixed(3));
    });
  }

  /* ---------- снег ---------- */
  function snow() {
    let P = [], on = true, o = null;
    o = NY.canvas($('#snow'), function (w, h) {
      const n = Math.round(NY.clamp(w * h / 9500, 40, 130) * (document.documentElement.classList.contains('lite') ? 0.35 : 1)); P = [];
      for (let i = 0; i < n; i++) { const z = Math.pow(Math.random(), 1.7); P.push({ x: Math.random() * w, y: Math.random() * h, r: 0.9 + z * 3, v: 16 + z * 42, a: 0.35 + z * 0.5, p: Math.random() * 6.3, s: 6 + z * 14 }); }
      if (!NY.motion) draw(0, 0);
    });
    const dot = document.createElement('canvas'); dot.width = dot.height = 32;
    const d = dot.getContext('2d'), g = d.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,.75)'); g.addColorStop(1, 'rgba(255,255,255,0)'); d.fillStyle = g; d.fillRect(0, 0, 32, 32);
    function draw(dt, t) {
      if (!o) return; const c = o.ctx; c.clearRect(0, 0, o.w, o.h);
      P.forEach(function (f) {
        f.y += f.v * dt; if (f.y > o.h + 6) { f.y = -6; f.x = Math.random() * o.w; }
        c.globalAlpha = f.a * Math.min(1, (o.h - f.y) / 90); const x = f.x + Math.sin(t * 0.7 + f.p) * f.s, r = f.r * 1.7; if (c.globalAlpha > 0) c.drawImage(dot, x - r, f.y - r, r * 2, r * 2);
      });
      c.globalAlpha = 1;
    }
    draw(0, 0);
    new IntersectionObserver(function (a) { on = a[0].isIntersecting; }).observe($('#snow'));
    NY.loop(function (dt, t) { if (on && NY.motion && !NY.current()) draw(dt, t); });
  }

  /* ---------- счётчик: Новый год, потом Рождество 7 января ---------- */
  function count() {
    const box = $('#count'), mq = $('#marquee');
    const NYT = new Date(2027, 0, 1), XM = NYT, END = new Date(2027, 0, 8);
    function pad(n) { return String(n).padStart(2, '0'); }
    let after = false;
    function tick() {
      const now = new Date();
      if (!after && now >= NYT) {                       // полночь прошла: городок живёт уже в новом году
        after = true; $('.hero-sub').textContent = 'The Horse trotted off, the Goat hopped in'; $('.bye h2').textContent = 'Have a wonderful 2027!';
        if (!NY.current() && now - NYT < 60000) { NY.confetti(null, null, 160); NY.audio.play('win'); }
      }
      const to = now < NYT ? NYT : now < XM ? XM : null;
      if (!to) { box.textContent = now < END ? 'Happy New Year!' : 'Here’s to a kind 2027'; mq.textContent = now < END && !portrait.matches ? 'NEW YEAR' : '2027'; return; }
      const s = Math.floor((to - now) / 1000), d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60;
      box.innerHTML = (to === NYT ? 'New Year in ' : 'The Goat is here. Next holiday in ') + (d ? '<b>' + d + '</b> ' + NY.plural(d, 'day', 'days', 'days') + ' ' : '') + '<b>' + pad(h) + ':' + pad(m) + ':' + pad(s % 60) + '</b>';
      mq.textContent = portrait.matches ? '2027' : d ? d + ' ' + NY.plural(d, 'DAY', 'DAYS', 'DAYS') + ' ' + pad(h) + ':' + pad(m) : pad(h) + ':' + pad(m) + ':' + pad(s % 60);
    }
    tick(); setInterval(tick, 1000);
  }

  /* ---------- гирлянда: семь занятий – семь лампочек ---------- */
  const BULBS = { kviz: 'Quiz', viktorina: 'Fact or fib?', kryshi: 'Rooftop Star Run', sani: 'The Horse’s Sleigh', pary: 'Matching Pairs', kino: 'Cinema', otkrytka: 'Greeting card' };
  const COL = [['#ffd36a', '#e09a2a'], ['#ff9a6b', '#c9532d'], ['#ffe9b0', '#d9a441'], ['#8fe0a8', '#2f8a63'], ['#ffd36a', '#e09a2a'], ['#ff9a6b', '#c9532d'], ['#ffe9b0', '#d9a441']];
  function garland() {
    const box = $('#garland'), n = NY.TASKS.length;
    const sag = function (t) { return 6 + 40 * (1 - Math.pow(2 * ((t * 2) % 1) - 1, 2)); };      // две дуги
    let d = 'M-20,6'; for (let i = 0; i <= 60; i++) d += ' L' + (i / 60 * 1000).toFixed(1) + ',' + sag(Math.min(i / 60, 0.9999)).toFixed(1);
    box.innerHTML = '<svg viewBox="0 0 1000 74" preserveAspectRatio="none" aria-hidden="true"><path d="' + d + '"/></svg>';
    NY.TASKS.forEach(function (id, i) {
      const t = (i + 0.5) / n;
      box.append(el('a.bulb', { href: '#/' + id, 'data-id': id, style: { left: t * 100 + '%', top: sag(t) / 74 * 100 + '%', '--dl': -i * 0.47 + 's', '--c': COL[i][0], '--c2': COL[i][1] } }, el('i')));
    });
  }
  function progress() {
    const l = NY.progress.list(), left = NY.config.giftAt - l.length, open = left <= 0;
    $$('.bulb').forEach(function (b) { const on = l.indexOf(b.dataset.id) > -1; b.classList.toggle('is-lit', on); b.setAttribute('aria-label', BULBS[b.dataset.id] + (on ? ', done' : '')); b.title = BULBS[b.dataset.id] + (on ? '\u00a0– lit' : ''); });
    $('#podarok').classList.toggle('is-open', open);
    $('#prize-text').textContent = open ? 'Bulbs lit: ' + l.length + ' of ' + NY.TASKS.length + '. The box is waiting for you.' : 'Everything you try lights a bulb on the string. ' + (l.length ? 'Lit so far: ' + l.length + ', still to go: ' + left + '.' : 'Light three and the box will open.');
    $('#prize-btn').textContent = open ? 'Open the present' : 'Light a bulb';
    $$('.game').forEach(function (g) { const b = NY.store.get('best_' + g.dataset.id, null), e = $('.game-best', g); e.hidden = b == null; if (b != null) e.textContent = 'Your best: ' + g._fmt(b); });
  }
  function prize() {
    if (NY.progress.list().length >= NY.config.giftAt) { NY.audio.play('open'); NY.go('#/podarok'); return; }
    NY.audio.play('pop'); const next = NY.TASKS.filter(function (x) { return !NY.progress.has(x); })[0]; NY.go('#/' + next);
  }

  /* ---------- полки с играми ---------- */
  const GAMES = [
    { id: 'kryshi', title: 'Rooftop Star Run', text: 'The Goat is off across the rooftops. Jump from roof to roof and gather the stars.', fmt: function (b) { return b + ' ' + NY.plural(b, 'star', 'stars', 'stars'); },
      art: [['roof_2', 30, 16.6, 40], ['roof_1', 79, 16.2, 27], ['run_jump', 53, 62, 30, 4, -5, -6], ['star', 66, 90, 8, 2, -3, 20], ['star', 79, 84, 9, 1, -4, -16], ['star', 53, 96, 6, 0, -3, 14]] },
    { id: 'sani', title: 'The Horse’s Sleigh', text: 'Presents are falling from the sky, and so are icicles and coal. Catch only the good stuff.', fmt: function (b) { return b + ' ' + NY.plural(b, 'point', 'points', 'points'); },
      art: [['sleigh_empty', 50, 15.4, 62, 0, 1, -2], ['gift_red', 40, 62, 17, 0, 8, -10], ['gift_green', 66, 74, 15, 0, 7, 12], ['i_mandarin', 54, 88, 9, 0, 6, 8], ['bad_icicle', 85, 68, 7, 0, 4, 0], ['i_candy', 21, 78, 9, 0, 6, -14]] },
    { id: 'pary', title: 'Matching Pairs', text: 'Sixteen little doors, eight pairs of toys. Open them all in as few moves as you can.', fmt: function (b) { return -b + ' ' + NY.plural(-b, 'move', 'moves', 'moves'); },
      art: [['q_train', 28, 15.6, 32, 1, -2, 0], ['q_cat', 58, 15.4, 27, 0, -3, 0], ['q_compass', 83, 15.6, 20, 0, -3, 10], ['q_gingerhouse', 34, 47, 28, 0, -4, -4], ['ball_green', 62, 58, 17, 0, -3, 8], ['q_cocoa', 82, 41, 21, 0, -4, 6]] }
  ];
  function games() {
    GAMES.forEach(function (g) {
      const art = el('div.game-art', { 'aria-hidden': 'true' }, NY.pic('shelf', { class: 'plank', src: null, 'data-src': NY.img('shelf'), loading: 'lazy', width: 2400, height: 561 }));
      g.art.forEach(function (a) { art.append(el('span.g', { style: { '--x': a[1], '--y': a[2], '--gw': a[3], '--hx': a[4] || 0, '--hy': a[5] == null ? -2 : -(-a[5]), '--hr': a[6] || 0 } }, NY.pic(a[0], { src: null, 'data-src': NY.img(a[0]), loading: 'lazy' }))); });
      const e = el('a.game', { href: '#/' + g.id, 'data-id': g.id }, art, el('div.game-text', null, el('h3', { text: g.title }), el('p', { text: g.text }), el('span.game-best', { hidden: true }), el('span.btn.btn--main', { text: 'Play' })));
      e._fmt = g.fmt; $('#games').append(e);
    });
  }

  /* ---------- звук и движение ---------- */
  const SND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><g class="snd-on"><path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18 6.5a7.8 7.8 0 0 1 0 11"/></g><g class="snd-off"><path d="M16 9.5l5 5M21 9.5l-5 5"/></g></svg>';
  function controls() {
    $$('.js-sound').forEach(function (b) { b.innerHTML = SND; b.addEventListener('click', function () { NY.audio.toggle(); }); });
    $('.js-sound-text').addEventListener('click', function () { NY.audio.toggle(); });
    $('.js-motion').addEventListener('click', function () { NY.setMotion(!NY.motion); });
    function upd() {
      $$('.js-sound').forEach(function (b) { b.setAttribute('aria-pressed', String(!!NY.audio.on)); b.title = NY.audio.on ? 'Turn sound off' : 'Turn sound on'; });
      $('.js-sound-text').textContent = 'Sound: ' + (NY.audio.on ? 'on' : 'off');
      $('.js-motion').textContent = 'Motion: ' + (NY.motion ? 'on' : 'off');
    }
    // анимации выключены в системе: предлагаем включить их здесь, один раз
    const wake = $('#wake'); wake.hidden = NY.motion || NY.store.get('motion', null) === false;
    wake.addEventListener('click', function () { NY.setMotion(true); wake.hidden = true; });
    NY.on('audio', upd); NY.on('motion', upd); upd();
  }

  /* ---------- слабое устройство: если кадров мало, снимаем тяжёлые эффекты ---------- */
  function lite() {
    // меряем, когда картинки уже загружены, дважды подряд; решение живёт до закрытия страницы
    let slow = 0;
    function measure() {
      let n = 0, t0 = 0;
      const stop = NY.loop(function () {
        const now = performance.now(); if (!t0) t0 = now; n++;
        if (now - t0 < 2000) return;
        stop(); if (document.hidden) { setTimeout(measure, 4000); return; }
        const fps = n / ((now - t0) / 1000);
        if (fps < 6) { setTimeout(measure, 4000); return; }      // окно закрыто другим: браузер сам притормозил страницу
        slow = fps < 28 ? slow + 1 : 0;
        if (slow === 2) document.documentElement.classList.add('lite'); else if (slow === 1) setTimeout(measure, 1500);
      });
    }
    const go = function () { setTimeout(measure, 2500); };
    if (document.readyState === 'complete') go(); else addEventListener('load', go);
  }

  lite(); build(); garland(); games(); controls(); count(); depth(); snow(); progress();
  NY.on('progress', progress); NY.on('scene', function (id) { if (!id) progress(); });
  $('#prize-btn').addEventListener('click', prize); $('#prize-box').addEventListener('click', prize);
  NY.start();
})();
