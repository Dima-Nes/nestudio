/* «Найди пару»: настенный ящик с шестнадцатью дверцами, за ними восемь пар игрушек */
(function () {
  'use strict';
  const NY = window.NY, el = NY.el;
  const N = 16, COLS = 4, WAIT = 800;

  // имя (именительный падеж), что говорит Коза, когда пара нашлась, группа для похожих вещей
  const THINGS = {
    q_sparkler: ['Бенгальский огонь', 'Бенгальский огонь. Штора просит держаться подальше'],
    q_phone: ['Телефон', 'Два телефона. Звонят друг другу, а там занято'],
    q_olivier: ['Оливье', 'Оливье. Дожило до открытия дверцы, редкий случай'],
    q_clapper: ['Хлопушка', 'Хлопушка. Дубль второй, снято'],
    q_mittens: ['Пара варежек', 'Варежки на верёвочке. Мама была права', 'mit'],
    q_guitar: ['Гитара', 'Две гитары. Соседи уже ищут беруши'],
    q_cat: ['Кот', 'Кот и ещё один кот. Решают, кто тут главный'],
    q_compass: ['Компас', 'Компас. Оба показывают на кухню'],
    q_yarn: ['Клубок', 'Клубок. Если его нет на месте, спросите кота'],
    q_train: ['Паровозик', 'Паровозик прибыл. Чай в подстаканниках уже несут'],
    q_suitcase: ['Чемодан', 'Чемодан. Внутри чемодан поменьше и надежда на море'],
    q_gingerhouse: ['Пряничный домик', 'Пряничный домик. Ипотека на два укуса'],
    q_lights: ['Гирлянда', 'Гирлянда распуталась сама. Такое бывает раз в год'],
    q_laptop: ['Ноутбук', 'Ноутбук. Закройте его до января, он не обидится'],
    q_candle: ['Свеча', 'Свеча. С ней и пельмени – ужин при свечах'],
    q_pillow: ['Подушка', 'Подушка. Самый надёжный план на первое января'],
    q_kite: ['Воздушный змей', 'Воздушный змей. Просится гулять, но без шапки не пустят'],
    q_notebook: ['Блокнот', 'Блокнот для планов. Первая страница, как всегда, красивая'],
    q_glasses: ['Очки с носом', 'Очки с носом. Вас совершенно никто не узнал'],
    q_cocoa: ['Какао', 'Какао. Зефирки считаются завтраком'],
    i_mandarin: ['Мандарин', 'Мандарин. Двенадцатый за сегодня, но кто считает'],
    i_ginger: ['Пряничный человечек', 'Пряничный человечек. Улыбается, про чай ещё не знает'],
    i_candy: ['Леденец', 'Леденец. К варежке прилипает навсегда, проверено'],
    i_bell: ['Бубенчик', 'Бубенчик. Лошадь искала его весь год'],
    i_mitten: ['Варежка', 'Варежка нашла вторую. В марте так не везёт', 'mit'],
    ball_copper: ['Медный шар', 'Медный шар. В нём видно, как вы улыбаетесь', 'ball'],
    ball_cream: ['Сливочный шар', 'Сливочный шар. На вкус лучше не проверять', 'ball'],
    ball_green: ['Зелёный шар', 'Зелёный шар. На ёлке прячется лучше всех', 'ball'],
    ball_terra: ['Полосатый шар', 'Полосатый шар. Полоски его стройнят, он в курсе', 'ball'],
    gift_red: ['Красный подарок', 'Красный подарок. Трясти можно, подглядывать нельзя', 'gift'],
    gift_green: ['Зелёный подарок', 'Зелёный подарок. Судя по звуку, не носки', 'gift'],
    gift_cream: ['Подарок с рыжим бантом', 'Этот бант завязывали втроём', 'gift'],
    gift_paper: ['Посылка', 'Посылка. Вышла прошлой зимой, но ведь дошла', 'gift'],
    gift_round: ['Круглая коробка', 'Круглая коробка. Кто её упаковал, тот герой', 'gift']
  };
  const MISS = [
    '{a} и {b}. Дружат, но не пара', '{a} и {b}. Встретились случайно', '{a} и {b}. Красиво, но нет',
    '{a} и {b}. Видятся только по праздникам', '{a} и {b}. Просто соседи', '{a} и {b}. Попробуем ещё'
  ];
  const CHAT = [
    'Я знаю, где что лежит. Но я коза честная', 'Щекотно! Я тут вообще-то считаю', 'Дверцы скрипят, потому что им приятно',
    'Подсказка: пара есть у каждого предмета', 'Держусь за снег. Держится плохо', 'Мандарин, если найдёте, один мне'
  ];
  const RANKS = [
    [8, 'Рентген в\u00a0варежках', 'Восемь ходов, меньше не бывает. Коза проверила ящик на зеркала. Зеркал нет.'],
    [12, 'Слоновья память', 'Слоны просили передать, что впечатлены.'],
    [16, 'Главный по\u00a0дверцам', 'Такие люди помнят, где в\u00a0доме лежат ножницы.'],
    [21, 'Зоркий гость', 'Вы запомнили почти всё. Остальное лежит под диваном.'],
    [28, 'Исследователь ящиков', 'Некоторые дверцы вы открыли по\u00a0три раза. Петли давно так не\u00a0разминались.'],
    [Infinity, 'Любитель сюрпризов', 'Каждая дверца как в\u00a0первый раз. С\u00a0таким талантом любой праздник удаётся.']
  ];
  // узоры на дверцах: веточка, снежинка, звезда, ромбик
  const ART = [
    '<path d="M20 34V10M20 16l-6-5M20 16l6-5M20 22l-8-6M20 22l8-6M20 28l-9-6M20 28l9-6"/>',
    '<path d="M20 8v24M9.6 14l20.8 12M30.4 14L9.6 26M16.5 10.5L20 14l3.5-3.5M16.5 29.5L20 26l3.5 3.5"/>',
    '<path d="M20 8l3.3 8.3 8.9.6-6.9 5.7 2.2 8.7L20 26.5l-7.5 4.8 2.2-8.7-6.9-5.7 8.9-.6z"/>',
    '<path d="M20 9l8 11-8 11-8-11zM20 15l3.6 5-3.6 5-3.6-5z"/>'
  ];
  const time = function (s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  // короткие слова не остаются в конце строки
  const tie = function (s) { return s.replace(/(^|[\s«(])([А-Яа-яЁё]{1,2}|\d+) /g, '$1$2\u00a0').replace(/(^|[\s\u00a0«(])([А-Яа-яЁё]{1,2}) /g, '$1$2\u00a0').replace(/ –/g, '\u00a0–'); };
  const steps = function (n) { return n + '\u00a0' + NY.plural(n, 'ход', 'хода', 'ходов'); };
  let last = [];                                  // что лежало в прошлой партии: в следующей будет другое

  function choose() {
    const keys = NY.shuffle(Object.keys(THINGS)), lim = { mit: 1, ball: 2, gift: 2 }, out = [];
    keys.sort(function (a, b) { return (last.indexOf(a) > -1) - (last.indexOf(b) > -1); });
    keys.forEach(function (k) {
      const g = THINGS[k][2];
      if (out.length >= N / 2 || (g && lim[g]-- <= 0)) return;
      out.push(k);
    });
    return (last = out);
  }

  NY.scene('pary', {
    title: 'Найди пару',
    open: function (root) {
      let deck = [], found = [], up = [], moves = 0, secs = 0, on = false, over = false, focus = 0, fin = null, games = 0, chat = 0, chats = NY.shuffle(CHAT);
      const timers = new Set();
      const later = function (ms, f) { const t = setTimeout(function () { timers.delete(t); f(); }, ms); timers.add(t); return t; };
      const drop = function (t) { clearTimeout(t); timers.delete(t); };
      let closing = 0, moodT = 0;

      /* ---------- разметка ---------- */
      const bMoves = el('b', { text: '0' }), bTime = el('b', { text: '0:00' });
      const say = el('p.pary-say', { 'aria-live': 'polite' }), live = el('div.sr', { 'aria-live': 'polite' });
      const goat = el('button.pary-goat', { type: 'button', 'aria-label': 'Коза', onclick: function () { NY.audio.play('pop'); mood('joy', 700); tell(chats[chat++ % chats.length]); } },
        NY.pic('goat_sit', { class: 'pary-g pary-g--sit' }), NY.pic('goat_think', { class: 'pary-g pary-g--think' }), NY.pic('goat_joy', { class: 'pary-g pary-g--joy' }));
      const grid = el('div.pary-grid', { role: 'group', 'aria-label': 'Ящик с дверцами, четыре на четыре. Ходите стрелками, открывайте клавишей Enter', onkeydown: keys });
      const cells = [];
      for (let i = 0; i < N; i++) {
        const item = el('img.pary-item', { alt: '', draggable: 'false' });
        const c = el('button.pary-cell', { type: 'button', style: { '--i': (i % COLS) + Math.floor(i / COLS), '--tint': (i * 7 % 5) / 5 }, onclick: function () { touch(i); }, onfocus: function () { rove(i); } },
          el('span.pary-in', null, item),
          el('span.pary-door', null,
            el('span.pary-front', { html: '<svg class="pary-art" viewBox="0 0 40 40" aria-hidden="true">' + ART[(i + Math.floor(i / COLS)) % ART.length] + '</svg>' }, el('b.pary-num', { text: i + 1 }), el('i.pary-knob')),
            el('span.pary-back')));
        c._item = item; cells.push(c); grid.append(c);
      }
      const cab = el('div.pary-cab', null, NY.pic('shelf', { class: 'pary-top', width: 2400, height: 561 }), el('div.pary-body', null, grid), el('div.pary-base'));
      const box = el('div.pary', null, el('div.pary-wrap', null,
        el('h2.pary-title', { text: 'Найди пару' }),
        el('div.pary-huds', null,
          el('div.hud', null, NY.pic('i_mitten'), el('div', null, el('small', { text: 'Ходы' }), bMoves)),
          el('div.hud', null, NY.pic('q_compass'), el('div', null, el('small', { text: 'Время' }), bTime))),
        el('div.pary-talk', null, say, goat,
          el('div.pary-ledge', { 'aria-hidden': 'true' }, NY.pic('shelf'), NY.pic('tree_4', { class: 'pary-p1' }), NY.pic('gift_cream', { class: 'pary-p2' }), NY.pic('gift_green', { class: 'pary-p3' }))),
        cab), live);
      root.append(box);

      /* ---------- Коза ---------- */
      function tell(t) { say.textContent = tie(t); if (NY.motion) { say.classList.remove('is-new'); void say.offsetWidth; say.classList.add('is-new'); } }
      function mood(m, ms) { goat.dataset.mood = m; drop(moodT); if (ms) moodT = later(ms, function () { goat.dataset.mood = ''; }); }

      /* ---------- дверцы ---------- */
      function rove(i) { if (cells[focus]) cells[focus].tabIndex = -1; focus = i; cells[i].tabIndex = 0; }
      function label(i) {
        const n = THINGS[deck[i]][0].toLowerCase(), d = 'Дверца ' + (i + 1);
        cells[i].setAttribute('aria-label', found[i] ? d + ', ' + n + ', пара найдена' : up.indexOf(i) > -1 ? d + ', внутри ' + n : d + ', закрыта');
      }
      function shut() {
        drop(closing); closing = 0;
        const a = up; up = [];
        a.forEach(function (i) { cells[i].classList.remove('is-open', 'is-miss'); label(i); });
      }
      function replay(node, cls) { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); }
      function burst(c) {
        if (!NY.motion) return;
        for (let k = 0; k < 9; k++) {
          const s = el('i.pary-spark'); c.append(s);
          const a = k / 9 * 6.283 + NY.rand(-0.3, 0.3), r = NY.rand(5.5, 9);
          s.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: 'translate(calc(-50% + ' + (Math.cos(a) * r).toFixed(1) + 'em),calc(-50% + ' + (Math.sin(a) * r).toFixed(1) + 'em)) rotate(160deg) scale(1)', opacity: 1, offset: 0.6 }, { transform: 'translate(calc(-50% + ' + (Math.cos(a) * r * 1.2).toFixed(1) + 'em),calc(-50% + ' + (Math.sin(a) * r * 1.2 + 1.5).toFixed(1) + 'em)) rotate(240deg) scale(0)', opacity: 0 }],
            { duration: NY.rand(620, 900), easing: 'cubic-bezier(.16,.8,.4,1)' }).onfinish = function () { s.remove(); };
        }
      }
      function touch(i) {
        if (over) return;
        if (found[i]) {                                        // уже найдено: предмет просто радуется
          NY.audio.play('pop'); replay(cells[i], 'is-hop'); tell(THINGS[deck[i]][1]); return;
        }
        if (up.length === 2) { const same = up.indexOf(i) > -1; shut(); if (same) { NY.audio.play('flip'); return; } }
        if (up[0] === i) { NY.audio.play('pop'); replay(cells[i], 'is-hop'); tell('Эта уже открыта. Теперь вторую'); return; }
        on = true; NY.audio.play('flip');
        up.push(i); cells[i].classList.add('is-open'); label(i);
        const me = THINGS[deck[i]][0];
        live.textContent = 'Внутри ' + me.toLowerCase();
        if (up.length < 2) return;
        moves++; bMoves.textContent = moves;
        const a = up[0], b = up[1];
        if (deck[a] === deck[b]) {
          up = []; found[a] = found[b] = true; label(a); label(b);
          const won = found.filter(Boolean).length === N;
          if (won) { on = false; over = true; }
          later(NY.motion ? 300 : 0, function () {
            NY.audio.play('match'); mood('joy', won ? 0 : 1500); tell(THINGS[deck[a]][1]);
            [a, b].forEach(function (k) { cells[k].classList.add('is-found'); replay(cells[k], 'is-hop'); burst(cells[k]); });
          });
          if (won) win();
        } else {
          // 0,8 с на то, чтобы рассмотреть: считаем с момента, когда дверца распахнулась
          later(NY.motion ? 280 : 0, function () {
            if (up[0] !== a || up[1] !== b) return;
            NY.audio.play('wrong'); [a, b].forEach(function (k) { cells[k].classList.add('is-miss'); });
            tell(NY.pick(MISS).replace('{a}', THINGS[deck[a]][0]).replace('{b}', me.toLowerCase()));
          });
          closing = later(WAIT + (NY.motion ? 280 : 200), function () { NY.audio.play('flip'); shut(); });
        }
      }
      function keys(e) {
        const r = Math.floor(focus / COLS), c = focus % COLS;
        const to = { ArrowLeft: [r, c - 1], ArrowRight: [r, c + 1], ArrowUp: [r - 1, c], ArrowDown: [r + 1, c], Home: [r, 0], End: [r, COLS - 1] }[e.key];
        if (!to) return;
        e.preventDefault();
        if (to[0] < 0 || to[1] < 0 || to[0] >= N / COLS || to[1] >= COLS) return;
        cells[to[0] * COLS + to[1]].focus({ preventScroll: true });
      }

      /* ---------- партия ---------- */
      function deal() {
        const eight = choose(); deck = NY.shuffle(eight.concat(eight)); found = []; up = []; moves = 0; secs = 0; on = false; over = false;
        bMoves.textContent = '0'; bTime.textContent = '0:00'; mood('');
        NY.load(eight);
        cells.forEach(function (c, i) {
          c.classList.remove('is-open', 'is-found', 'is-miss', 'is-hop', 'is-wave');
          c._item.src = NY.img(deck[i]); c._item.dataset.n = deck[i]; label(i); c.tabIndex = i ? -1 : 0;
        });
        focus = 0;
        const best = NY.store.get('best_pary', null);
        if (best == null) games++;
        tell(best == null ? 'Откройте две дверцы. Пара останется светиться' : (games++ ? 'Перемешали. Ваш рекорд – ' : 'С возвращением. Ваш рекорд – ') + steps(-best) + '. Побьём?');
        if (NY.motion) { cab.classList.remove('is-hello'); void cab.offsetWidth; cab.classList.add('is-hello'); }
      }
      function win() {
        const old = NY.store.get('best_pary', null), rec = NY.best('pary', -moves), n = moves, t = time(secs);
        const rank = RANKS.filter(function (r) { return n <= r[0]; })[0];
        const lit = NY.progress.done('pary'), small = Math.min(innerWidth, innerHeight) < 640;      // на телефоне ждём, пока погаснет подсказка о лампочке: она ложится на кнопки итога
        later(700, function () {
          NY.audio.play('win'); const r = cab.getBoundingClientRect(); NY.confetti(r.left + r.width / 2, r.top + r.height * 0.4, 110);
          if (NY.motion) cells.forEach(function (c) { replay(c, 'is-wave'); });
        });
        later(lit && small ? 3400 : NY.motion ? 2300 : 900, function () {
          box.inert = true;
          fin = NY.finish(root, {
            art: 'goat_joy',
            kicker: old == null ? 'Все восемь пар нашлись' : rec ? 'Новый рекорд, прежний был ' + steps(-old) : 'Ваш рекорд – ' + steps(-Math.max(old, -n)),
            title: rank[1], score: steps(n), text: 'Время ' + t + '. ' + rank[2],
            buttons: [
              { text: 'Ещё раз', main: true, on: function () { NY.audio.play('page'); fin.remove(); fin = null; box.inert = false; cells.forEach(function (c) { c.classList.remove('is-open', 'is-found'); }); later(NY.motion ? 380 : 0, function () { deal(); cells[0].focus({ preventScroll: true }); }); } },
              { text: 'Поделиться', on: function () { NY.share({ title: 'Найди пару', text: 'Восемь новогодних пар за ' + steps(n) + ' и ' + t + '. Мне дали звание «' + rank[1].replace(/\u00a0/g, ' ') + '». А вам?', url: NY.link('#/pary') }); } },
              { text: 'В городок', on: function () { NY.audio.play('page'); NY.home(); } }
            ]
          });
          fin.classList.add('pary-fin');
        });
      }
      const clock = setInterval(function () { if (on && !document.hidden) { secs += 0.25; bTime.textContent = time(secs); } }, 250);
      deal();

      return function () { clearInterval(clock); timers.forEach(clearTimeout); timers.clear(); };
    }
  });
})();
