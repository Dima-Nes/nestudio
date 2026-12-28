/* «Главный подарок»: коробка на снежной полке. Горят три лампочки – открывается, внутри Коза и предсказание на 2027 год */
(function () {
  'use strict';
  const NY = window.NY, el = NY.el;

  // [главное, что к нему прилагается]
  const FATE = [
    ['В марте найдётся вторая варежка.', 'Она всё это время была в рукаве.'],
    ['Кот соседей признает вас своим.', 'Соседям лучше узнать об этом от кота.'],
    ['14 апреля зонт окажется в сумке как раз под дождь.', 'Запомните этот день, второго такого не будет.'],
    ['В мае вернётся книга, которую вы давно дали почитать.', 'Закладкой послужит чек за мороженое.'],
    ['В октябре в кармане старой куртки найдутся двадцать рублей.', 'Куртка просит не тратить их на новую куртку.'],
    ['Гирлянда в следующем декабре распутается за минуту.', 'Снимите на видео, иначе никто не поверит.'],
    ['Ваш салат попросят повторить.', 'Рецепт придётся вспоминать: в первый раз вы сыпали на глаз.'],
    ['В июне найдётся парковка у самого входа.', 'И ещё раз в четверг. Третьего не просите.'],
    ['Цветок, с которым вы уже попрощались, выпустит новый лист.', 'Назло подоконнику и от любви к вам.'],
    ['Бабушкин пирог получится с первого раза.', 'Секрет был в старой форме. И в том, чтобы не открывать духовку.'],
    ['В августе вы увидите падающую звезду.', 'И успеете загадать желание целиком, вместе с запятыми.'],
    ['Принтер напечатает документ с первой попытки.', 'Случится это во вторник. Коллеги придут посмотреть.'],
    ['Кто-то маленький нарисует ваш портрет.', 'Уши выйдут великоваты, зато улыбка точная.'],
    ['В сентябре вы проснётесь за минуту до будильника.', 'Полностью выспавшись. Будильник обидится, но простит.'],
    ['Летом вырастет кабачок размером с таксу.', 'К нему будут приходить фотографироваться.'],
    ['В июле у костра вы вспомните все слова песни.', 'Гитарист собьётся раньше вас.'],
    ['Попутчик в поезде посоветует вам фильм.', 'Хорошими окажутся оба: и фильм, и попутчик.'],
    ['На важный созвон в ноябре вы наденете носки с оленями.', 'Никто не увидит, а голос станет увереннее.'],
    ['Найдётся крышка от того самого контейнера.', 'Главное, не выбросьте контейнер до пятницы.'],
    ['Вашу причёску похвалят.', 'Без «но». Это случится в мае, сядьте заранее.'],
    ['Вы выучите одну фразу по-итальянски.', 'В отпуске пригодится именно она: «Ещё одно мороженое, пожалуйста».'],
    ['За черникой вы пойдёте с одним ведром, а вернётесь с двумя.', 'Откуда второе, лес не расскажет.'],
    ['Драники в одно из воскресений выйдут хрустящими по краям.', 'Последний достанется вам, и никто не заметит.'],
    ['Лифт приедет раньше, чем вы нажмёте кнопку.', 'И в нём будет пахнуть не чужим ужином, а мандаринами.']
  ];

  const TASKS = {
    kviz: ['goat_think', 'Квиз'], viktorina: ['horse_wave', 'Викторина'], kryshi: ['run_jump', 'По крышам'], sani: ['sleigh_full', 'Сани'],
    pary: ['q_cat', 'Найди пару'], kino: ['q_clapper', 'Кино'], otkrytka: ['p_mailbox', 'Открытка']
  };
  const HOW = ['', 'одна лампочка', 'две лампочки', 'три лампочки', 'четыре лампочки', 'пять лампочек', 'шесть лампочек', 'семь лампочек'];
  const SHY = ['Занято. Сначала лампочки', 'Коза держит крышку изнутри', 'Тише, там репетиция', 'Не щекотно. Ну, почти', 'Подглядывать можно только мне'];
  const KNOCK = ['Коснитесь коробки', 'Внутри кто-то есть. Ещё разок', 'Топает. Кажется, с рогами'];
  const BULB = [['#ffd36a', '#e09a2a'], ['#ff9a6b', '#c9532d'], ['#ffe9b0', '#d9a441'], ['#8fe0a8', '#2f8a63'], ['#ffd36a', '#e09a2a'], ['#ff9a6b', '#c9532d'], ['#ffe9b0', '#d9a441']];

  /* ---------- коробка из одной картинки: крышка и дно разрезаны по нижнему краю крышки (картинка 280×289) ---------- */
  const W = 280, H = 289;
  const seam = function (x) { const k = (x - 139) / 131; return 123.7 + 51.8 * Math.sqrt(Math.max(0, 1 - k * k)); };
  const pt = function (x, y) { return (x / W * 100).toFixed(2) + '% ' + (y / H * 100).toFixed(2) + '%'; };
  function cuts() {
    const lid = [pt(0, 0), pt(W, 0)], low = [];
    for (let x = 270; x >= 8; x -= 6) lid.push(pt(x, seam(x)));
    lid.push(pt(0, 120));
    low.push(pt(0, 152), pt(18.5, 152));
    for (let x = 18.5; x <= 261; x += 6) low.push(pt(x, seam(x) - 1.2));
    low.push(pt(261, 152), pt(W, 152), pt(W, H), pt(0, H));
    return { lid: 'polygon(' + lid.join() + ')', low: 'polygon(' + low.join() + ')' };
  }

  // короткие слова не остаются в конце строки
  const tie = function (s) { return s.replace(/(^|[\s«(])([А-Яа-яЁё]{1,2}|\d+) /g, '$1$2\u00a0').replace(/(^|[\s\u00a0«(])([А-Яа-яЁё]{1,2}) /g, '$1$2\u00a0').replace(/ –/g, '\u00a0–'); };

  // лучи рисуем один раз на холсте и дальше только крутим готовую картинку: так легко даже слабому телефону
  function rays() {
    const cv = el('canvas', { width: 640, height: 640 }), c = cv.getContext('2d'), n = 18;
    c.translate(320, 320);
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.2832, w = i % 2 ? 0.075 : 0.125, g = c.createLinearGradient(0, -320 * w, 0, 320 * w);
      g.addColorStop(0, 'rgba(255,214,130,0)'); g.addColorStop(0.5, 'rgba(255,214,130,' + (i % 2 ? 0.26 : 0.42) + ')'); g.addColorStop(1, 'rgba(255,214,130,0)');
      c.save(); c.rotate(a); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(320, -320 * w); c.lineTo(320, 320 * w); c.closePath(); c.fill(); c.restore();
    }
    const f = c.createRadialGradient(0, 0, 20, 0, 0, 316); f.addColorStop(0, '#000'); f.addColorStop(0.4, 'rgba(0,0,0,.8)'); f.addColorStop(1, 'rgba(0,0,0,0)');
    c.globalCompositeOperation = 'destination-in'; c.fillStyle = f; c.fillRect(-320, -320, 640, 640);
    return cv;
  }

  function garland(lit) {
    const sag = function (t) { return 8 + 26 * (1 - Math.pow(2 * t - 1, 2)); };
    let d = 'M-10,2'; for (let i = 0; i <= 30; i++) d += ' L' + (i / 30 * 100).toFixed(1) + ',' + sag(i / 30).toFixed(1); d += ' L110,2';
    const g = el('div.podarok-garland', { 'aria-hidden': 'true', html: '<svg viewBox="0 0 100 60" preserveAspectRatio="none"><path d="' + d + '"/></svg>' });
    NY.TASKS.forEach(function (id, i) {
      const t = (i + 0.5) / NY.TASKS.length;
      g.append(el('i.podarok-bulb', { class: lit.indexOf(id) > -1 ? 'is-lit' : '', style: { left: t * 100 + '%', top: sag(t) / 60 * 100 + '%', '--c': BULB[i][0], '--c2': BULB[i][1], '--dl': -i * 0.47 + 's' } }));
    });
    return g;
  }

  NY.scene('podarok', {
    title: 'Главный подарок',
    open: function (root) {
      const lit = NY.progress.list(), all = lit.length >= NY.TASKS.length, left = NY.config.giftAt - lit.length;
      const timers = new Set(), stops = [];
      const later = function (ms, f) { const t = setTimeout(function () { timers.delete(t); f(); }, ms); timers.add(t); return t; };
      const cut = cuts();

      /* ---------- полка и коробка: общие для закрытого и открытого вида ---------- */
      const inner = el('span.podarok-inner'), goatPic = NY.pic('goat_joy'), goat = el('span.podarok-goat', null, goatPic);
      const eyes = el('span.podarok-eyes', null, el('i'), el('i'));
      const low = NY.pic('gift_big', { class: 'podarok-low', style: { clipPath: cut.low } });
      const lid = NY.pic('gift_big', { class: 'podarok-lid', style: { clipPath: cut.lid } });
      const leak = el('span.podarok-leak', { html: '<svg viewBox="0 0 280 289" aria-hidden="true"><path d="M19 144.5A131 51.8 0 0 0 261 142.5"/><path d="M19 144.5A131 51.8 0 0 0 261 142.5"/></svg>' });
      const shake = el('span.podarok-shake', null, inner, eyes, goat, low, leak, lid);
      const box = el('button.podarok-box', { type: 'button' }, shake);
      const place = el('div.podarok-place', null, el('span.podarok-shade'), box);
      const deco = function (n, c) { return NY.pic(n, { class: 'podarok-d ' + c }); };
      const stage = el('div.podarok-stage', null,
        el('div.podarok-place', { 'aria-hidden': 'true' }, el('span.podarok-rays', null, rays())),
        el('div.podarok-shelf', { 'aria-hidden': 'true' }, NY.pic('shelf', { width: 2400, height: 561 }), deco('tree_1', 'podarok-d1'), deco('tree_4', 'podarok-d2'), deco('gift_cream', 'podarok-d3'), deco('p_snowman', 'podarok-d4'), deco('gift_green', 'podarok-d5'), deco('i_mandarin', 'podarok-d6')),
        place);
      const wiggle = function (level) {                          // чем выше уровень, тем сильнее трясёт
        if (!NY.motion) return;
        const a = [2.2, 4.6, 8][level - 1], n = [4, 6, 9][level - 1], f = [{ transform: 'none' }];
        for (let i = 0; i < n; i++) { const k = 1 - i / n * 0.6, s = i % 2 ? 1 : -1; f.push({ transform: 'translate(' + (s * a * 0.12).toFixed(2) + 'em,' + (i % 2 ? 0 : -a * 0.1).toFixed(2) + 'em) rotate(' + (s * a * k).toFixed(2) + 'deg) scale(' + (1 + a * 0.004) + ',' + (1 - a * 0.004) + ')' }); }
        f.push({ transform: 'none' });
        shake.animate(f, { duration: 300 + level * 130, easing: 'ease-in-out' });
        const hop = [0.9, 1.8, 3.2][level - 1];
        lid.animate([{ transform: 'none' }, { transform: 'translateY(-' + hop + 'em) rotate(-' + level * 1.4 + 'deg)' }, { transform: 'none', offset: 0.55 }, { transform: 'translateY(-' + hop * 0.5 + 'em) rotate(' + level + 'deg)' }, { transform: 'none' }], { duration: 320 + level * 130, easing: 'ease-in-out' });
      };

      if (left > 0) locked(); else unlocked();
      return function () { timers.forEach(clearTimeout); timers.clear(); stops.forEach(function (f) { f(); }); };

      /* ---------- ещё рано ---------- */
      function locked() {
        let n = 0, back = 0;
        const hint = el('p.pill.podarok-hint', { 'aria-live': 'polite', text: 'Коробка закрыта' });
        box.setAttribute('aria-label', 'Закрытая коробка');
        box.addEventListener('click', function () {
          NY.audio.play('hit'); hint.textContent = SHY[n++ % SHY.length];
          if (NY.motion) wiggle(1);
          place.classList.add('is-peek'); clearTimeout(back); timers.delete(back);
          back = later(1500, function () { place.classList.remove('is-peek'); });
        });
        const todo = NY.TASKS.filter(function (id) { return lit.indexOf(id) < 0; });
        stage.append(hint);
        root.append(el('div.podarok.podarok--locked', null,
          el('div.podarok-head', null, garland(lit),
            el('h2', { html: 'До&nbsp;подарка ' + (HOW[left] || left + ' лампочек') }),
            el('p', { text: 'Каждое занятие зажигает одну' })),
          stage,
          el('nav.podarok-tasks', { 'aria-label': 'Где зажечь лампочку', 'data-n': todo.length }, todo.map(function (id) {
            return el('button.podarok-task', { type: 'button', onclick: function () { NY.audio.play('page'); NY.go('#/' + id); } }, el('span.podarok-ic', null, NY.pic(TASKS[id][0])), el('span', { text: TASKS[id][1] }));
          }))));
      }

      /* ---------- можно открывать ---------- */
      function unlocked() {
        let knocks = 0, busy = false, state = NY.store.get('fate', null);
        if (!state || !Array.isArray(state.order) || state.order.length !== FATE.length) state = null;

        const main = el('b'), extra = el('span'), sign = el('small.podarok-sign');
        const paper = el('div.podarok-paper', null, el('div.podarok-text', { 'aria-live': 'polite' }, el('p', null, main, ' ', extra), sign));
        const scroll = el('section.podarok-scroll', { 'aria-label': 'Предсказание на 2027 год', tabindex: '-1' }, el('i.podarok-rod'), paper, el('i.podarok-rod'));
        const btn = function (t, c, f) { return el('button.btn', { type: 'button', class: c, text: t, onclick: f }); };
        const again = btn('Ещё одно', 'btn--light', next);
        const btns = el('div.podarok-btns', null, btn('Поделиться', 'btn--main', share), again,
          btn('Отправить открытку', 'btn--light', function () { NY.audio.play('page'); NY.go('#/otkrytka'); }), btn('В городок', 'btn--ghost', function () { NY.audio.play('page'); NY.home(); }));
        const hint = el('p.pill.podarok-hint', { 'aria-live': 'polite', text: KNOCK[0] });
        const badge = all && el('button.pill.podarok-badge', { type: 'button', onclick: keeper }, NY.pic('star'), 'Хранитель гирлянды');
        const told = el('div.podarok-told', null, badge, scroll, btns); told.inert = true;
        const fx = el('canvas.podarok-fx', { 'aria-hidden': 'true' });
        const view = el('div.podarok.podarok--open', null,
          el('div.podarok-head', null, garland(lit), el('h2', { html: 'Главный подарок' }), el('p', { text: 'Лампочки горят, коробка готова' }),
            ['ball_copper', 'star', 'ball_terra', 'star'].map(function (n, i) { return NY.pic(n, { class: 'podarok-air podarok-a' + (i + 1) }); })),
          stage, told, fx);
        stage.append(hint); root.append(view);
        box.setAttribute('aria-label', 'Главный подарок. Коснитесь три раза, чтобы открыть');

        /* искры */
        let cv = NY.canvas(fx), sp = [], stopFx = null; stops.push(function () { cv.stop(); if (stopFx) stopFx(); });
        function sparks(n, power) {
          if (!NY.motion) return;
          if (Math.abs(cv.w - fx.clientWidth) > 1) { cv.stop(); cv = NY.canvas(fx); }      // холст измерен, пока экран въезжал увеличенным
          const a = fx.getBoundingClientRect(), b = shake.getBoundingClientRect(), s = b.width / W, bx = b.left - a.left, by = b.top - a.top;
          for (let i = 0; i < n; i++) {
            const x = NY.rand(14, 266), side = (x - 140) / 126, v = NY.rand(130, 380) * power, an = -Math.PI / 2 + side * 1.05 + NY.rand(-0.35, 0.35);
            sp.push({ x: bx + x * s, y: by + seam(x) * s - NY.rand(0, 26) * s, vx: Math.cos(an) * v, vy: Math.sin(an) * v, l: NY.rand(0.45, 1.15), t: NY.rand(0.012, 0.03), r: NY.rand(1.2, 2.6), star: Math.random() < 0.22, a: NY.rand(0, 6), c: NY.pick(['#fff3c4', '#ffd36a', '#f6b04a', '#ffe9b0']) });
          }
          if (!stopFx) stopFx = NY.loop(function (dt) {
            const c = cv.ctx; c.clearRect(0, 0, cv.w, cv.h); c.lineCap = 'round'; c.globalCompositeOperation = 'lighter';
            sp = sp.filter(function (p) { return p.l > 0; });
            sp.forEach(function (p) {
              p.l -= dt; p.vx *= 1 - 1.3 * dt; p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += 5 * dt;
              c.globalAlpha = NY.clamp(p.l * 2.2, 0, 1); c.strokeStyle = c.fillStyle = p.c;
              if (p.star) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); NY.starPath(c, 0, 0, p.r * 3); c.fill(); c.restore(); }
              else { c.lineWidth = p.r; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * p.t * 2, p.y - p.vy * p.t * 2); c.stroke(); }
            });
            c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
            if (!sp.length) { stopFx(); stopFx = null; c.clearRect(0, 0, cv.w, cv.h); }
          });
        }

        /* предсказание */
        function write() {
          const n = state.order[state.i], f = FATE[n];
          main.textContent = tie(f[0]); extra.textContent = tie(f[1]);
          sign.textContent = (all ? 'Хранителю гирлянды, предсказание № ' + (n + 1) : 'Предсказание № ' + (n + 1) + ' на 2027 год');
        }
        function first() {
          if (!state) { const o = []; for (let i = 0; i < FATE.length; i++) o.push(i); state = { order: NY.shuffle(o), i: 0 }; NY.store.set('fate', state); }
          write();
        }
        function hop() {
          if (!NY.motion) return;
          goatPic.animate([{ transform: 'none' }, { transform: 'translateY(6%) scale(1.06,.94)' }, { transform: 'translateY(-15%) scale(.98,1.04) rotate(-3deg)' }, { transform: 'translateY(3%) scale(1.03,.97)' }, { transform: 'none' }], { duration: 640, easing: 'ease-in-out' });
        }
        function next() {
          if (busy) return; busy = true;
          NY.audio.play('page'); scroll.classList.remove('is-out');
          later(NY.motion ? 380 : 120, function () {
            if (state.i + 1 >= FATE.length) {                    // все показаны: тасуем заново, последнее не повторяем первым
              const was = state.order[state.i]; let o = NY.shuffle(state.order); if (o[0] === was) o = o.slice(1).concat(was);
              state = { order: o, i: 0 }; NY.toast('Предсказания кончились. Коза достала вторую стопку');
            } else state.i++;
            NY.store.set('fate', state); write(); scroll.classList.add('is-out');
            NY.audio.play('star'); hop(); if (NY.motion) sparks(14, 0.9); busy = false;
          });
        }
        function share() {
          const f = FATE[state.order[state.i]];
          NY.share({ title: 'Предсказание на 2027 год', text: 'Коза из новогоднего городка предсказала мне: «' + f[0] + ' ' + f[1] + '» А что выпадет вам?', url: NY.link('') });
        }

        /* открытие */
        function show(quick) {
          view.classList.add('is-told'); scroll.classList.add('is-out'); told.inert = false; busy = false;
          box.setAttribute('aria-label', 'Коза в коробке');
          if (!quick) scroll.focus({ preventScroll: true });
        }
        function unbox() {
          busy = true; first(); hint.textContent = 'Отойдите на шаг'; NY.audio.play('open');
          if (!NY.motion) { view.classList.add('is-open'); NY.confetti(); later(500, function () { NY.audio.play('win'); show(); }); return; }
          shake.animate([{ transform: 'none' }, { transform: 'scale(1.07,.88)', offset: 0.7 }, { transform: 'scale(.97,1.05)' }, { transform: 'none' }], { duration: 560, easing: 'ease-in-out' });
          later(380, function () {
            view.classList.add('is-open');
            const b = shake.getBoundingClientRect();
            NY.confetti(b.left + b.width / 2, b.top + b.height * 0.35, 130); sparks(80, 1.9); NY.audio.play('win');
            const rest = getComputedStyle(lid).getPropertyValue('--rest').trim() || 'none';
            lid.animate([
              { transform: 'none', easing: 'cubic-bezier(.1,.7,.3,1)' },
              { transform: 'translate(3em,-46em) rotate(-150deg)', offset: 0.42, easing: 'cubic-bezier(.6,0,.9,.5)' },
              { transform: rest, offset: 0.86, easing: 'ease-out' },
              { transform: rest + ' translateY(-1.5em) rotate(-5deg)', offset: 0.93, easing: 'ease-in' },
              { transform: rest }], { duration: 1500 });
            goatPic.animate([
              { transform: 'translateY(96%)', easing: 'cubic-bezier(.12,.75,.3,1)' },
              { transform: 'translateY(-34%) scale(.97,1.05)', offset: 0.38, easing: 'cubic-bezier(.5,0,.8,.5)' },
              { transform: 'translateY(5%) scale(1.05,.95)', offset: 0.72, easing: 'ease-out' },
              { transform: 'translateY(-5%)', offset: 0.86, easing: 'ease-in' },
              { transform: 'none' }], { duration: 1150 });
          });
          later(1500, function () { NY.audio.play('page'); show(); });
        }
        box.addEventListener('click', function () {
          if (view.classList.contains('is-told')) { NY.audio.play('jump'); hop(); sparks(10, 0.8); return; }
          if (busy) return;
          knocks++; NY.audio.play(knocks < 3 ? 'hit' : 'bell'); view.dataset.knock = knocks;
          if (NY.motion && navigator.vibrate) navigator.vibrate(knocks * 18);
          wiggle(knocks); sparks([0, 14, 30, 54][knocks], [0, 0.8, 1.05, 1.35][knocks]);
          if (knocks < 3) { hint.textContent = KNOCK[knocks]; return; }
          busy = true; hint.textContent = 'Сейчас, сейчас'; later(NY.motion ? 620 : 60, unbox);
        });
        if (state) {                                             // подарок уже открывали: Коза сразу на месте со своим предсказанием
          view.classList.add('is-open', 'is-quick'); first(); hop(); later(NY.motion ? 260 : 0, function () { show(true); });
        }

        /* горят все семь */
        function keeper() {
          NY.audio.play('win'); view.inert = true;
          const wrap = NY.finish(root, {
            art: 'goat_lantern', kicker: 'Семь лампочек из\u00a0семи', title: 'Хранитель гирлянды',
            text: 'Вы обошли весь городок, и\u00a0он светится. Звание действует весь 2027\u00a0год, удостоверение спрашивать не\u00a0будут: по\u00a0глазам видно.',
            buttons: [
              { text: state ? 'К предсказанию' : 'Открыть подарок', main: true, on: function () { NY.audio.play('page'); wrap.remove(); view.inert = false; box.focus({ preventScroll: true }); } },
              { text: 'Поделиться', on: function () { NY.share({ title: 'Хранитель гирлянды', text: 'В новогоднем городке горят все семь лампочек, и мне дали звание «Хранитель гирлянды». Зажжёте свои?', url: NY.link('') }); } }
            ]
          });
          NY.$('.finish', wrap).insertBefore(garland(lit), NY.$('.finish-art', wrap).nextSibling);
          NY.confetti(null, innerHeight * 0.3, 120);
        }
        if (all && !NY.store.get('keeper', false)) { NY.store.set('keeper', true); later(NY.motion ? 500 : 0, keeper); }
      }
    }
  });
})();
