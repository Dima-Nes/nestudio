/* «Найди пару»: настенный ящик с шестнадцатью дверцами, за ними восемь пар игрушек */
(function () {
  'use strict';
  const NY = window.NY, el = NY.el;
  const N = 16, COLS = 4, WAIT = 800;

  // имя (именительный падеж), что говорит Коза, когда пара нашлась, группа для похожих вещей
  const THINGS = {
    q_sparkler: ['Sparkler', 'A sparkler. The curtain asks it to keep its distance'],
    q_phone: ['Telephone', 'Two telephones. They keep calling each other, and the line is busy'],
    q_olivier: ['Olivier salad', 'Olivier salad. Still there when the door opened, a rare case'],
    q_clapper: ['Clapperboard', 'A clapperboard. Take two, and cut'],
    q_mittens: ['Pair of mittens', 'Mittens on a string. Mum was right', 'mit'],
    q_guitar: ['Guitar', 'Two guitars. The neighbours are already looking for earplugs'],
    q_cat: ['Cat', 'A cat and another cat. Deciding who’s in charge'],
    q_compass: ['Compass', 'A compass. Both point to the kitchen'],
    q_yarn: ['Ball of yarn', 'A ball of yarn. If it goes missing, ask the cat'],
    q_train: ['Toy train', 'The toy train has arrived. Tea is on its way'],
    q_suitcase: ['Suitcase', 'A suitcase. Inside: a smaller suitcase and hopes of the sea'],
    q_gingerhouse: ['Gingerbread house', 'A gingerbread house. The mortgage is two bites'],
    q_lights: ['String lights', 'The lights untangled themselves. Happens once a year'],
    q_laptop: ['Laptop', 'A laptop. Close it till the holidays end, it won’t mind'],
    q_candle: ['Candle', 'A candle. With one of these, even dumplings are a candlelit dinner'],
    q_pillow: ['Pillow', 'A pillow. The most reliable plan for 1 January'],
    q_kite: ['Kite', 'A kite. It wants to go out, but not without a hat'],
    q_notebook: ['Notebook', 'A notebook for plans. The first page is beautiful, as always'],
    q_glasses: ['Nose glasses', 'Glasses with a nose. Absolutely no one recognised you'],
    q_cocoa: ['Cocoa', 'Cocoa. Marshmallows count as breakfast'],
    i_mandarin: ['Mandarin', 'A mandarin. The twelfth today, but who’s counting'],
    i_ginger: ['Gingerbread man', 'A gingerbread man. Smiling, hasn’t heard about the tea yet'],
    i_candy: ['Candy cane', 'A candy cane. Sticks to mittens forever, tested'],
    i_bell: ['Sleigh bell', 'A sleigh bell. The Horse has been looking for it all year'],
    i_mitten: ['Mitten', 'The mitten found its partner. You don’t get that lucky in March', 'mit'],
    ball_copper: ['Copper bauble', 'A copper bauble. You can see yourself smiling in it', 'ball'],
    ball_cream: ['Cream bauble', 'A cream bauble. Best not to taste it', 'ball'],
    ball_green: ['Green bauble', 'A green bauble. The best at hide-and-seek on the tree', 'ball'],
    ball_terra: ['Striped bauble', 'A striped bauble. The stripes are slimming, and it knows', 'ball'],
    gift_red: ['Red present', 'A red present. Shaking is allowed, peeking isn’t', 'gift'],
    gift_green: ['Green present', 'A green present. By the sound of it, not socks', 'gift'],
    gift_cream: ['Present with a ginger bow', 'It took three of us to tie this bow', 'gift'],
    gift_paper: ['Parcel', 'A parcel. Sent last winter, but it got here', 'gift'],
    gift_round: ['Round box', 'A round box. Whoever wrapped it is a hero', 'gift']
  };
  const MISS = [
    '{a} and {b}. Friends, but not a pair', '{a} and {b}. They met by chance', '{a} and {b}. Pretty, but no',
    '{a} and {b}. They only meet on holidays', '{a} and {b}. Just neighbours', '{a} and {b}. Let’s try again'
  ];
  const CHAT = [
    'I know where everything is. But I’m an honest goat', 'That tickles! I’m trying to count here', 'The doors creak because they enjoy it',
    'Hint: everything here has a pair', 'Holding on to the snow. The snow isn’t helping', 'If you find a mandarin, save me one'
  ];
  const RANKS = [
    [8, 'X-ray Mittens', 'Eight moves, it doesn’t get any lower. The Goat checked the cabinet for mirrors. No mirrors.'],
    [12, 'Memory of an Elephant', 'The elephants asked us to say they’re impressed.'],
    [16, 'Master of the Little Doors', 'People like you know where the scissors are.'],
    [21, 'Sharp-Eyed Guest', 'You remembered almost everything. The rest is under the sofa.'],
    [28, 'Cabinet Explorer', 'You opened some doors three times. Those hinges haven’t had such a workout in ages.'],
    [Infinity, 'Lover of Surprises', 'Every door is like the first time. With a gift like that, any party is a success.']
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
  const steps = function (n) { return n + '\u00a0' + NY.plural(n, 'move', 'moves', 'moves'); };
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
    title: 'Matching Pairs',
    open: function (root) {
      let deck = [], found = [], up = [], moves = 0, secs = 0, on = false, over = false, focus = 0, fin = null, games = 0, chat = 0, chats = NY.shuffle(CHAT);
      const timers = new Set();
      const later = function (ms, f) { const t = setTimeout(function () { timers.delete(t); f(); }, ms); timers.add(t); return t; };
      const drop = function (t) { clearTimeout(t); timers.delete(t); };
      let closing = 0, moodT = 0;

      /* ---------- разметка ---------- */
      const bMoves = el('b', { text: '0' }), bTime = el('b', { text: '0:00' });
      const say = el('p.pary-say', { 'aria-live': 'polite' }), live = el('div.sr', { 'aria-live': 'polite' });
      const goat = el('button.pary-goat', { type: 'button', 'aria-label': 'The Goat', onclick: function () { NY.audio.play('pop'); mood('joy', 700); tell(chats[chat++ % chats.length]); } },
        NY.pic('goat_sit', { class: 'pary-g pary-g--sit' }), NY.pic('goat_think', { class: 'pary-g pary-g--think' }), NY.pic('goat_joy', { class: 'pary-g pary-g--joy' }));
      const grid = el('div.pary-grid', { role: 'group', 'aria-label': 'A cabinet of little doors, four by four. Move with the arrow keys, open with Enter', onkeydown: keys });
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
        el('h2.pary-title', { text: 'Matching Pairs' }),
        el('div.pary-huds', null,
          el('div.hud', null, NY.pic('i_mitten'), el('div', null, el('small', { text: 'Moves' }), bMoves)),
          el('div.hud', null, NY.pic('q_compass'), el('div', null, el('small', { text: 'Time' }), bTime))),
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
        const n = THINGS[deck[i]][0].toLowerCase(), d = 'Door ' + (i + 1);
        cells[i].setAttribute('aria-label', found[i] ? d + ', ' + n + ', pair found' : up.indexOf(i) > -1 ? d + ', inside: ' + n : d + ', closed');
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
        if (up[0] === i) { NY.audio.play('pop'); replay(cells[i], 'is-hop'); tell('That one’s already open. Now the second'); return; }
        on = true; NY.audio.play('flip');
        up.push(i); cells[i].classList.add('is-open'); label(i);
        const me = THINGS[deck[i]][0];
        live.textContent = 'Inside: ' + me.toLowerCase();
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
        tell(best == null ? 'Open two doors. A pair will stay lit' : (games++ ? 'All shuffled. Your best: ' : 'Welcome back. Your best: ') + steps(-best) + '. Shall we beat it?');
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
            kicker: old == null ? 'All eight pairs found' : rec ? 'New record, the old one was ' + steps(-old) : 'Your best: ' + steps(-Math.max(old, -n)),
            title: rank[1], score: steps(n), text: 'Time: ' + t + '. ' + rank[2],
            buttons: [
              { text: 'Play again', main: true, on: function () { NY.audio.play('page'); fin.remove(); fin = null; box.inert = false; cells.forEach(function (c) { c.classList.remove('is-open', 'is-found'); }); later(NY.motion ? 380 : 0, function () { deal(); cells[0].focus({ preventScroll: true }); }); } },
              { text: 'Share', on: function () { NY.share({ title: 'Matching Pairs', text: 'Eight New Year pairs in ' + steps(n) + ' and ' + t + '. My title is “' + rank[1].replace(/\u00a0/g, ' ') + '”. What’s yours?', url: NY.link('#/pary') }); } },
              { text: 'Back to town', on: function () { NY.audio.play('page'); NY.home(); } }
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
