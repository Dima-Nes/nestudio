/* Квиз «Кто вы в новогоднем городке?»: пять вопросов, шесть ролей, письмо от Козы и открытка с ответом. */
(function () {
  'use strict';
  const NY = window.NY, el = NY.el;

  /* ---------- вопросы: [картинка, подпись, основная роль +2, вторая роль +1, реплика Козы] ---------- */
  const QUESTIONS = [
    { q: ['The first minute of\u00a02027.', 'What are you doing?'], a: [
      ['q_sparkler', 'Making a wish', 'lamp', 'master', 'Whisper it: the Horse writes everything down'],
      ['q_phone', 'Calling Mum', 'hearth', 'feast', 'Say hi from me. And yes, you’re wearing your hat'],
      ['q_olivier', 'Finishing the salad', 'feast', 'master', 'Wise. A year should start with a full bowl'],
      ['q_clapper', 'Filming it all', 'director', 'lamp', 'Film me from the left, that horn is straighter']] },
    { q: ['Your sleigh is here.', 'Who’s coming with\u00a0you?'], a: [
      ['q_mittens', 'The whole family', 'hearth', 'feast', 'Everyone fits. Anyone who doesn’t sits on a lap'],
      ['q_guitar', 'Friends with a\u00a0guitar', 'feast', 'captain', 'Dibs on the chorus. Mine is a loud one'],
      ['q_cat', 'The cat', 'master', 'lamp', 'The cat agrees. He’s already in the best seat'],
      ['q_compass', 'Just me, scouting', 'captain', 'lamp', 'Come back and tell us where the snow is softest']] },
    { q: ['Which present are you hoping for most?'], a: [
      ['q_yarn', 'Something handmade', 'master', 'lamp', 'Socks, right? Socks are love, if they match'],
      ['q_train', 'A childhood dream', 'lamp', 'director', 'About time. The toy train missed you too'],
      ['q_suitcase', 'A ticket somewhere', 'captain', 'director', 'Start packing, the sandwiches are on me'],
      ['q_gingerhouse', 'Something edible', 'feast', 'hearth', 'Leave me the roof. Roofs are my thing']] },
    { q: ['Three in the morning.', 'What’s glowing in\u00a0your window?'], a: [
      ['q_lights', 'String lights', 'lamp', 'feast', 'So that’s why our town is so bright'],
      ['q_laptop', 'A screen: ideas won’t wait', 'director', 'master', 'It can wait till morning. Kidding, it can’t'],
      ['q_candle', 'A candle and good talk', 'hearth', 'lamp', 'Then I’ll pop in for a minute. Till sunrise, that is'],
      ['q_pillow', 'Nothing, all asleep', 'captain', 'master', 'Oops. I’ll whisper the rest, then']] },
    { q: ['What are you taking with\u00a0you into\u00a02027?'], a: [
      ['q_kite', 'Courage', 'captain', 'director', 'Great. We’ll take turns being scared'],
      ['q_notebook', 'A plan', 'master', 'director', 'Step one: feed the Goat. Got that down?'],
      ['q_glasses', 'A sense of humour', 'director', 'feast', 'It suits you. Can I try it on? It’s for my passport'],
      ['q_cocoa', 'Warmth', 'hearth', 'feast', 'Then lose the scarf. Or don’t, it’s lovely']] }
  ];

  /* ---------- роли ---------- */
  const ROLES = {
    director: { face: [424, 236], name: 'Director of Wonders', alt: 'The Goat with a megaphone and a film camera on a snowy rooftop',
      text: 'Where others see a snowdrift, you see a shot. One word from you and the whole yard is in a fairy tale: Grandpa in the lead, the cat doing his own stunts. A party can happen without you, but the editing is worse.',
      year: 'everything will work on the first take. Or the second: the first will be funnier.',
      mate: 'lamp', why: 'will set up your lights' },
    hearth: { face: [588, 246], name: 'Keeper of the Hearth', alt: 'The Goat with a cup of tea in an armchair by the fire, a cat asleep beside her',
      text: 'You always have a spare blanket, hot tea and room on the sofa. Guests drop in for a minute and leave after midnight. Even other people’s cats fall asleep at your place first.',
      year: 'good people and good news will find their own way to your door. Buy a second box of tea.',
      mate: 'captain', why: 'will bring the news and be in time for dinner' },
    captain: { face: [579, 240], name: 'Captain of the Sleigh', alt: 'The Goat with a compass flying a red sleigh over the rooftops',
      text: 'You’re already on the road while everyone else is hunting for the other mitten. You do have a map, but an unknown road is always more interesting. Getting lost with you isn’t scary: it turns into an adventure.',
      year: 'you’ll turn where you’ve never been before and won’t regret it. Take the big thermos.',
      mate: 'hearth', why: 'will keep your seat warm' },
    feast: { face: [517, 262], name: 'Heart of the Table', alt: 'The Goat in a chef’s hat at a holiday table with a big bowl of salad',
      text: 'Where you are, there’s laughter and second helpings. You remember who can’t stand onions and have a toast for every occasion. The salad runs out eventually, the conversation never does.',
      year: 'people at your table will make up, meet and dream up something big. Cook extra.',
      mate: 'master', why: 'will knock together one more stool' },
    lamp: { face: [453, 322], name: 'Lamplighter of Wishes', alt: 'The Goat on a stepladder hanging a glowing star on a street lamp',
      text: 'You notice when someone’s light has gone out and quietly bring a lantern. You believe in omens, shooting stars and the stroke of midnight. Around you, wishes feel awkward not coming true.',
      year: 'the thing you’ve long kept quiet about will come true. Wish in detail: size, colour, date.',
      mate: 'director', why: 'will film it all coming true' },
    master: { face: [546, 295], name: 'Master of Presents', alt: 'The Goat in a workshop tying a bow on a present',
      text: 'You remember what someone let slip back in March. Give you a ball of yarn, a box and one evening, and out comes something people keep for years. And if the house is out of sticky tape, that’s you.',
      year: 'you’ll finally make that thing you’ve been putting off, with your own hands. Start in January to be done by December.',
      mate: 'feast', why: 'will feed you while the glue dries' }
  };

  /* Роль по пяти ответам. При ничьей решает самый поздний ответ, который подыграл одной из равных ролей. */
  function pickRole(picks) {
    const pts = {}, pairs = picks.map(function (i, k) { const a = QUESTIONS[k].a[i]; return [a[2], a[3]]; });
    pairs.forEach(function (p) { pts[p[0]] = (pts[p[0]] || 0) + 2; pts[p[1]] = (pts[p[1]] || 0) + 1; });
    const max = Math.max.apply(null, Object.keys(pts).map(function (k) { return pts[k]; }));
    for (let k = pairs.length - 1; k >= 0; k--) for (let j = 0; j < 2; j++) if (pts[pairs[k][j]] === max) return pairs[k][j];
  }

  /* ---------- картинка с домиком: координаты в точках исходника 1080x1125 ---------- */
  const PW = 1080, PH = 1125;
  const SLOTS = [[306, 886], [408, 878], [510, 870], [736, 852], [834, 842]];            // куда на снег встают выбранные вещи
  const BULBS = [[61, 659], [203, 613], [10, 750], [167, 762], [100, 825], [818, 661], [805, 729], [519, 528]];
  const PANES = [[609, 368, 130], [316, 612, 170], [596, 600, 260]];
  const BALLS = ['ball_copper', 'ball_terra', 'ball_green', 'ball_copper', 'ball_terra'];
  const IDLE = ['That tickles. Back to the question, shall we?', 'Meh-eh. Translation: be bold', 'No hints from me. Well, maybe for a carrot',
    'I drew the question mark myself', 'I live here. The window doesn’t close, though'];
  const REACT = 1350, SVG = 'http://www.w3.org/2000/svg';
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg>';

  // тире и короткие слова не остаются одни на краю строки
  function nb(s) { s = s.replace(/ –/g, '\u00a0–').replace(/ (бы|же|ли)(?=[\s,.?!])/g, '\u00a0$1'); for (let i = 0; i < 2; i++) s = s.replace(/(^|[\s\u00a0])([а-яё]{1,2}) /gi, '$1$2\u00a0'); return s; }
  function at(x, y, w, h) { return { left: x / PW * 100 + '%', top: y / PH * 100 + '%', width: w / PW * 100 + '%', height: h / PH * 100 + '%' }; }
  function cover() {
    return el('span.kviz-cover', { 'aria-hidden': 'true' }, NY.pic('star'), el('b', { text: '2027' }), el('i', { text: 'Your role' }));
  }

  function open(root, params) {
    const timers = new Set(), stops = [];
    let phase = 'intro', step = 0, picks = [], stamp = 0, skip = null, idle = NY.shuffle(IDLE), idleN = 0, sayT = 0, view = null, dead = false;

    function later(ms, fn) { const t = setTimeout(function () { timers.delete(t); fn(); }, ms); timers.add(t); return t; }
    function drop(t) { clearTimeout(t); timers.delete(t); }
    function now() { return performance.now(); }
    function play(n) { NY.audio.play(n); }

    const flyer = el('div.kviz-fly', { 'aria-hidden': 'true' });
    const flakes = el('canvas.kviz-snow', { 'aria-hidden': 'true' });
    const host = el('div.kviz', null, flakes, flyer);
    root.append(host);

    /* ----- левая половина: домик Козы ----- */
    const card = el('div.kviz-bang', { 'aria-hidden': 'true', style: at(588, 668, 108, 124),
      html: '<svg viewBox="588 668 108 124"><path d="M620 671.5L693 692.5 666.5 788 591 767.5 600.5 734Q606 733 612.500 727 620 718 616.500 708 614 701 612 700Z" fill="#dccfb4"/><path d="M620 671.500L693 692.500 689 707 616 686Z" fill="#e8dcc3"/><g transform="rotate(15 642 730)" fill="#8a5f42"><path d="M634 699q8-5 16 0l-3.500 38q-4.500 3-9 0z"/><circle cx="642" cy="753" r="6"/></g></svg>' });
    const head = el('div.kviz-head-puppet', { 'aria-hidden': 'true' }, el('i.kviz-eye'), el('i.kviz-eye.kviz-eye--r'));
    const slots = SLOTS.map(function (s) { return el('span.kviz-slot', { style: at(s[0] - 63, s[1] - 126, 126, 126) }); });
    const smoke = el('div.kviz-smoke', { style: at(385, 146, 1, 1) }); for (let i = 0; i < 4; i++) smoke.append(el('i', { style: { '--i': i } }));
    // растворённая картинка лежит отдельно и не перерисовывается, всё живое – слоем выше
    const still = NY.pic('sc_window', { class: 'kviz-still', alt: 'The Goat peeking out of the window of a snowy house, holding a sheet with a question mark on it' });
    const pic = el('div.kviz-pic', null,
      PANES.map(function (p) { return el('i.kviz-glow', { style: at(p[0] - p[2] / 2, p[1] - p[2] / 2, p[2], p[2]) }); }),
      BULBS.map(function (b, i) { return el('i.kviz-bulb', { style: Object.assign(at(b[0] - 27, b[1] - 27, 54, 54), { '--i': i }) }); }),
      smoke, head, card, slots);
    const goat = el('button.kviz-goat', { type: 'button', 'aria-label': 'Talk to the Goat', onclick: function (e) {
      if (phase !== 'ask') return;
      e.stopPropagation(); play('bell'); glad(); say(idle[idleN++ % idle.length], 3000);
    } });
    const bubble = el('p.kviz-say', { role: 'status' });
    const frame = el('div.kviz-frame', null, still);
    const art = el('div.kviz-art', { onpointerdown: function (e) { puff(e.clientX, e.clientY); } }, frame, el('div.kviz-live', null, pic), goat, bubble);

    function fit() {
      const w = art.clientWidth, h = art.clientHeight; if (!w || !h) return;
      const full = h / w > 0.9 && h > 480;
      const s = full ? Math.max(w / PW, h / PH) * 1.025 : Math.max(w / PW, Math.min((h - 44) / 412, w / (w > 600 ? 860 : 760)));
      const vw = w / s, vh = h / s, notch = full ? 0 : parseFloat(getComputedStyle(art).scrollPaddingLeft) || 0;
      const x = NY.clamp(full ? 548 - vw / 2 : 615 - 0.655 * vw - notch * 0.8 / s, 0, PW - vw), y = full ? (PH - vh) / 2 : Math.max(0, Math.min(478, 912 + 40 / s - vh));
      const box = { width: PW * s + 'px', height: PH * s + 'px', left: -x * s + 'px', top: -y * s + 'px' };
      Object.assign(still.style, box); Object.assign(pic.style, box);
      Object.assign(goat.style, { left: (505 - x) * s + 'px', top: (485 - y) * s + 'px', width: 230 * s + 'px', height: 310 * s + 'px' });
      art.classList.toggle('is-full', full);
      if (full) Object.assign(bubble.style, { left: (712 - x) * s + 'px', right: 'auto', top: 'auto', bottom: h - (512 - y) * s + 'px', maxWidth: '270px' });
      else { const ear = (512 - x) * s; Object.assign(bubble.style, { left: 'auto', right: w - ear + 9 + 'px', bottom: 'auto', top: Math.max(10, (548 - y) * s - 26) + 'px', maxWidth: Math.min(270, ear - 17 - notch) + 'px' }); }
    }

    function say(text, ms) {
      clearTimeout(sayT); bubble.classList.remove('is-on'); void bubble.offsetWidth;
      bubble.textContent = nb(text); bubble.style.width = '';           // облачко садится по тексту, без пустого края
      const g = document.createRange(); g.selectNodeContents(bubble);
      const q = bubble.getBoundingClientRect().width / bubble.offsetWidth || 1, cs = getComputedStyle(bubble);
      bubble.style.width = Math.ceil(g.getBoundingClientRect().width / q + parseFloat(cs.paddingLeft) * 2) + 2 + 'px';
      bubble.classList.add('is-on');
      sayT = setTimeout(hush, ms || 3000);
    }
    function hush() { clearTimeout(sayT); bubble.classList.remove('is-on'); }
    function glad() {
      if (!NY.motion) return;
      head.classList.remove('is-glad'); void head.offsetWidth; head.classList.add('is-glad'); later(900, function () { head.classList.remove('is-glad'); });
    }

    /* снежок под пальцем */
    function puff(cx, cy) {
      if (!NY.motion || !flyer.animate) return;
      const r = host.getBoundingClientRect();
      for (let i = 0; i < 9; i++) {
        const a = NY.rand(0, 6.28), d = NY.rand(18, 54), z = NY.rand(4, 11);
        const p = el('i.kviz-puff', { style: { left: cx - r.left + 'px', top: cy - r.top + 'px', width: z + 'px', height: z + 'px' } });
        flyer.append(p);
        p.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + (Math.sin(a) * d * 0.7 - 10) + 'px)', opacity: 0.9, offset: 0.45 }, { transform: 'translate(' + Math.cos(a) * d * 1.15 + 'px,' + (Math.sin(a) * d * 0.7 + 34) + 'px) scale(.4)', opacity: 0 }],
          { duration: NY.rand(520, 860), easing: 'cubic-bezier(.2,.7,.4,1)' }).onfinish = function () { p.remove(); };
      }
    }

    /* предмет летит дугой: из прямоугольника в прямоугольник */
    function fly(name, from, to, ms, spin, done) {
      const r = host.getBoundingClientRect(), k = Math.min(to.width / from.width, to.height / from.height) || 1;
      const x0 = from.left + from.width / 2 - r.left, y0 = from.top + from.height / 2 - r.top;
      const x1 = to.left + to.width / 2 - r.left, y1 = to.top + to.height / 2 - r.top, lift = 60 + Math.abs(x1 - x0) * 0.16, fr = [];
      for (let i = 0; i <= 14; i++) {
        const t = i / 14, e = t * t * (3 - 2 * t);
        fr.push({ transform: 'translate(' + NY.lerp(x0, x1, e) + 'px,' + (NY.lerp(y0, y1, e) - lift * 4 * e * (1 - e)) + 'px) translate(-50%,-50%) rotate(' + spin * Math.sin(t * Math.PI) + 'deg) scale(' + (NY.lerp(1, k, e) + 0.25 * Math.sin(t * Math.PI)) + ')' });
      }
      const p = NY.pic(name, { class: 'kviz-item', style: { width: from.width + 'px', height: from.height + 'px' } });
      flyer.append(p);
      p.animate(fr, { duration: ms, easing: 'linear', fill: 'both' }).onfinish = function () { p.remove(); if (!dead) done(); };
      return p;
    }

    /* вещи на снегу = ответы до текущего вопроса */
    function shelf(n) {
      slots.forEach(function (s, k) {
        const name = k < n && picks[k] != null ? QUESTIONS[k].a[picks[k]][0] : '';
        if ((s.dataset.n || '') === name) return;
        s.dataset.n = name; s.classList.remove('is-in');
        s.replaceChildren(); if (name) { s.append(NY.pic(name)); s.classList.add('is-in'); }
      });
      pic.style.setProperty('--warm', n / 5);
    }

    /* ----- правая половина: вопрос и ответы ----- */
    const back = el('button.kviz-back', { type: 'button', 'aria-label': 'Back to the previous question', html: ARROW, onclick: function (e) { e.stopPropagation(); goBack(); } });
    const num = el('p.pill.kviz-num');
    const line = document.createElementNS(SVG, 'svg'); line.setAttribute('viewBox', '0 0 100 30'); line.setAttribute('preserveAspectRatio', 'none');
    line.innerHTML = '<path d="M0 2Q50 26 100 2"/>';
    const balls = BALLS.map(function (n, i) {
      const t = 0.1 + i * 0.2;
      return el('span.kviz-ball', { style: { left: t * 100 + '%', '--y': (2 + 48 * t * (1 - t)) / 30, '--i': i }, onpointerdown: function () { play('tick'); swing(balls[i]); } }, NY.pic('ball_cream'), NY.pic(n));
    });
    const row = el('div.kviz-balls', { 'aria-hidden': 'true' }, line, balls);
    const quest = el('h2.kviz-q', { id: 'kviz-q', tabindex: '-1' });
    const answers = el('div.kviz-answers', { role: 'group', 'aria-labelledby': 'kviz-q' });
    const panel = el('div.kviz-panel', null, el('div.kviz-top', null, back, num), quest, row, answers);
    const game = el('section.kviz-play', null, panel, art);

    function swing(b) { if (!NY.motion) return; b.classList.remove('is-swing'); void b.offsetWidth; b.classList.add('is-swing'); }
    function progress(n, lit) {                       // n – текущий вопрос, lit – сколько шаров уже цветные
      balls.forEach(function (b, k) { b.classList.toggle('is-lit', k < lit); b.classList.toggle('is-now', k === n && k >= lit); });
      num.textContent = 'Question ' + (n + 1) + ' of ' + QUESTIONS.length;
      back.classList.toggle('is-off', n === 0 && phase !== 'react'); back.tabIndex = n === 0 && phase !== 'react' ? -1 : 0;
    }

    function ask(n, dir) {
      step = n; phase = 'ask'; stamp = now();
      panel.classList.remove('is-out'); panel.style.setProperty('--dir', dir || 1);
      quest.replaceChildren.apply(quest, QUESTIONS[n].q.reduce(function (a, s, i) { if (i) a.push(' '); a.push(el('span', { text: s })); return a; }, []));
      quest.classList.toggle('is-two', QUESTIONS[n].q.length > 1);
      answers.replaceChildren.apply(answers, QUESTIONS[n].a.map(function (a, i) {
        return el('button.kviz-a', { type: 'button', style: { '--i': i }, 'aria-pressed': picks[n] === i ? 'true' : 'false', onclick: function () { choose(i); } },
          el('span.kviz-a-pic', null, NY.pic(a[0])), el('span.kviz-a-text', { text: a[1] }), el('span.kviz-a-key', { 'aria-hidden': 'true', text: i + 1 }));
      }));
      panel.classList.remove('is-in'); void panel.offsetWidth; panel.classList.add('is-in');
      progress(n, n); shelf(n);
    }

    let turn = 0;
    function choose(i) {
      if (phase !== 'ask' || now() - stamp < 240) return;
      const n = step, a = QUESTIONS[n].a[i], btns = NY.$$('.kviz-a', answers), img = NY.$('img', btns[i]);
      phase = 'react'; stamp = now(); picks[n] = i;
      btns.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); b.classList.toggle('is-rest', k !== i); });
      progress(n, n + 1); swing(balls[n]); play('pop'); say(a[4], 3100); glad(); card.classList.add('is-on');
      if (NY.motion && img.animate) {
        const s = slots[n], mark = ++turn;
        btns[i].classList.add('is-sent');
        fly(a[0], img.getBoundingClientRect(), s.getBoundingClientRect(), 620, n % 2 ? -26 : 26, function () { if (mark !== turn) return; shelf(n + 1); play('catch'); });
      } else shelf(n + 1);
      skip = later(REACT, next);
    }

    function next() {
      if (phase !== 'react') return;
      drop(skip); land(); shelf(step + 1); card.classList.remove('is-on');
      if (step + 1 >= QUESTIONS.length) { phase = 'move'; later(NY.motion ? 120 : 0, letter); return; }
      turnTo(step + 1, 1);
    }
    function land() { turn++; NY.$$('.kviz-item', flyer).forEach(function (x) { x.remove(); }); }   // недолетевшее убираем: вещь уже на снегу
    function goBack() {
      if (phase === 'react') { drop(skip); land(); card.classList.remove('is-on'); hush(); play('flip'); ask(step, -1); quest.focus({ preventScroll: true }); return; }
      if (phase !== 'ask' || !step) return;
      hush(); play('flip'); turnTo(step - 1, -1);
    }
    function turnTo(n, dir) {
      phase = 'move'; panel.style.setProperty('--dir', dir); panel.classList.add('is-out');
      later(NY.motion ? 170 : 0, function () { if (dir > 0) play('page'); ask(n, dir); quest.focus({ preventScroll: true }); });
    }

    /* ----- пауза перед ответом: вещи падают в конверт, Коза советуется с Лошадью ----- */
    function letter() {
      phase = 'letter'; stamp = now(); hush();
      const from = slots.map(function (s) { return s.getBoundingClientRect(); });
      const env = el('div.kviz-env', null, el('span.kviz-env-back'), el('span.kviz-env-letter', null, cover()), el('span.kviz-env-front'),
        el('span.kviz-env-flap', null, el('i'), el('i')), el('span.kviz-env-seal', null, NY.pic('star')));
      const show = el('section.kviz-show', null,
        el('p.kviz-show-text', { role: 'status', text: 'The Goat is consulting the\u00a0Horse' }),
        el('div.kviz-desk', null, NY.pic('shelf', { class: 'kviz-desk-shelf' }), NY.pic('goat_think', { class: 'kviz-desk-goat' }), NY.pic('horse_stand', { class: 'kviz-desk-horse' }), env));
      const cast = picks.slice();
      game.classList.add('is-gone'); host.append(show); view = show; root.closest('.scene').scrollTop = 0;
      const end = function () { if (phase !== 'letter') return; phase = 'move'; timers.forEach(clearTimeout); timers.clear(); flyer.replaceChildren(); show.classList.add('is-gone'); later(NY.motion ? 260 : 0, function () { game.remove(); show.remove(); result(pickRole(cast), cast, true); }); };
      skip = end;
      if (!NY.motion) { env.classList.add('is-shut', 'is-sealed'); later(1200, end); return; }
      play('whoosh');
      const mouth = env.getBoundingClientRect(), goal = { left: mouth.left + mouth.width / 2 - 17, top: mouth.top + 6, width: 34, height: 34 };
      cast.forEach(function (p, k) {
        later(380 + k * 130, function () { slots[k].replaceChildren(); fly(QUESTIONS[k].a[p][0], from[k], goal, 520, 50, function () { play('pop'); env.classList.remove('is-gulp'); void env.offsetWidth; env.classList.add('is-gulp'); }); });
      });
      later(1480, function () { env.classList.add('is-shut'); play('flip'); });
      later(1780, function () { env.classList.add('is-sealed'); play('land'); });
      later(2050, function () { env.classList.add('is-buzz'); play('bell'); });
      later(2700, function () { env.classList.remove('is-shut'); env.classList.add('is-open'); play('open'); });
      later(3080, end);
    }

    /* ----- ответ: складная открытка на полке ----- */
    function result(code, cast, fresh) {
      const r = ROLES[code], m = ROLES[r.mate];
      phase = 'result'; skip = null;
      NY.store.set('role', code); NY.store.set('kviz', cast);
      try { history.replaceState(null, '', '#/kviz?role=' + code); } catch (e) { /* открыто с диска в строгом режиме */ }
      const title = el('h2.kviz-role', { tabindex: '-1' }, 'You are the\u00a0', el('span', { text: r.name.replace(' ', '\u00a0') }));
      const things = el('div.kviz-things', { 'aria-hidden': 'true' }, cast.map(function (p, k) { return el('span', { style: { '--i': k } }, NY.pic(QUESTIONS[k].a[p][0])); }));
      const postcard = el('article.kviz-card', null,
        el('div.kviz-leaf', null, el('div.kviz-leaf-in', null, el('div.kviz-photo', null, NY.pic('sc_' + code, { alt: r.alt }))), el('div.kviz-leaf-out', null, cover())),
        el('div.kviz-note', null, title,
          el('p.kviz-about', { text: nb(r.text) }),
          el('p.kviz-year', null, el('b', { text: 'In\u00a02027: ' }), nb(r.year)),
          el('p.kviz-mate', null, el('i', { 'aria-hidden': 'true', style: { backgroundImage: 'url(' + NY.img('sc_' + r.mate) + ')', backgroundPosition: (m.face[0] - 135) / 8.1 + '% ' + (m.face[1] - 135) / 5.4 + '%' } }), el('span', null, el('b', { text: 'Best sidekick: ' }), nb(m.name + ' – ' + r.why))), things));
      const buttons = el('div.btn-row.kviz-btns', null,
        el('button.btn.btn--main', { type: 'button', text: 'Make a card', onclick: function () { play('page'); NY.go('#/otkrytka?scene=' + code); } }),
        el('button.btn.btn--light', { type: 'button', text: 'Share my result', onclick: function () { play('pop'); NY.share({ title: 'Who are you in New Year Town?', text: 'I’m the ' + r.name + ' in nestudio’s New Year Town. Who are you?', url: NY.link('#/kviz') }); } }),
        el('button.btn.btn--ghost', { type: 'button', text: 'Take it again', onclick: again }));
      const res = el('section.kviz-res', null, el('div.kviz-stand', null,
        NY.pic('shelf', { class: 'kviz-stand-shelf' }), NY.pic('tree_4', { class: 'kviz-stand-tree' }), NY.pic('tree_4', { class: 'kviz-stand-tree kviz-stand-tree--r' }),
        postcard), buttons);
      host.append(res); view = res; root.closest('.scene').scrollTop = 0;
      if (fresh && NY.motion) {
        res.classList.add('is-shut'); play('whoosh');
        later(430, function () {
          res.classList.remove('is-shut'); res.classList.add('is-opening'); play('win'); NY.progress.done('kviz');
          later(330, function () { const b = postcard.getBoundingClientRect(); NY.confetti(b.left + b.width / 2, b.top + Math.min(b.height, innerHeight) * 0.42, 120); });
          later(1100, function () { res.classList.remove('is-opening'); });
        });
      } else if (fresh) { play('win'); NY.confetti(); NY.progress.done('kviz'); }
      later(fresh && NY.motion ? 700 : 60, function () { title.focus({ preventScroll: true }); });
    }

    function again() {
      play('page'); timers.forEach(clearTimeout); timers.clear();
      try { history.replaceState(null, '', '#/kviz'); } catch (e) { /* не страшно */ }
      if (view) view.remove(); view = null; picks = []; start('Five questions. Here we go again'); quest.focus({ preventScroll: true });
    }

    function start(hello) {
      game.classList.remove('is-gone'); host.append(game); game.hidden = false; root.closest('.scene').scrollTop = 0; fit();
      phase = 'ask'; ask(0, 1);
      later(500, function () { if (phase === 'ask' && step === 0) { say(hello, 3600); glad(); } });
    }

    /* ----- касание торопит, клавиши отвечают ----- */
    function hurry(e) {
      if (now() - stamp < 260) return;
      if (phase === 'react') { if (e) e.preventDefault(); next(); } else if (phase === 'letter' && typeof skip === 'function') { if (e) e.preventDefault(); skip(); }
    }
    host.addEventListener('click', hurry);
    function onkey(e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const go = e.key === 'Enter' || e.key === ' ';
      if (go && e.repeat) { e.preventDefault(); return; }
      if (go && (phase === 'react' || phase === 'letter')) { if (!(e.target.closest && e.target.closest('.scene-bar,.kviz-back'))) hurry(e); return; }
      if (phase !== 'ask') return;
      const on = e.target.closest && e.target.closest('.kviz-a');
      if (e.key === 'Enter' && on) { e.preventDefault(); choose(NY.$$('.kviz-a', answers).indexOf(on)); return; }
      if (/^[1-4]$/.test(e.key)) { e.preventDefault(); choose(+e.key - 1); return; }
      if (e.key === 'Backspace') { e.preventDefault(); goBack(); return; }
      const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d) { const b = NY.$$('.kviz-a', answers), k = b.indexOf(document.activeElement); e.preventDefault(); b[k < 0 ? (d > 0 ? 0 : 3) : (k + d + 4) % 4].focus({ preventScroll: true }); }
    }
    document.addEventListener('keydown', onkey);

    /* ----- снег ----- */
    if (NY.motion) {
      const lite = document.documentElement.classList.contains('lite'); let fl = [];
      const o = NY.canvas(flakes, function (w, h) {
        const n = Math.min(lite ? 16 : 70, Math.round(w * h / 15000));
        while (fl.length < n) fl.push({ x: Math.random(), y: Math.random(), r: NY.rand(0.8, 2.8), v: NY.rand(14, 34), p: NY.rand(0, 6) }); fl.length = n;
      });
      stops.push(o.stop, NY.loop(function (dt, t) {
        const c = o.ctx; c.clearRect(0, 0, o.w, o.h); c.fillStyle = '#fff';
        fl.forEach(function (f) {
          f.y += f.v * f.r * 0.5 * dt / o.h; if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
          c.globalAlpha = 0.18 + f.r * 0.17; c.beginPath(); c.arc(f.x * o.w + Math.sin(t * 0.7 + f.p) * 14, f.y * o.h, f.r, 0, 6.29); c.fill();
        });
      }));
    }

    const ro = new ResizeObserver(fit); ro.observe(art);
    // картинки остальных вопросов и ответа – заранее, чтобы ничего не моргало
    NY.load(['sc_window', 'ball_cream', 'ball_copper', 'ball_terra', 'ball_green'].concat(QUESTIONS[0].a.map(function (a) { return a[0]; }))).then(function () {
      if (!dead) later(700, rest);
    });
    function rest() {
      NY.load([].concat.apply([], QUESTIONS.slice(1).map(function (q) { return q.a.map(function (a) { return a[0]; }); }))).then(function () {
        if (!dead) NY.load(['shelf', 'goat_think', 'horse_stand', 'star', 'tree_4'].concat(Object.keys(ROLES).map(function (k) { return 'sc_' + k; })));
      });
    }

    const last = NY.store.get('role', null), was = NY.store.get('kviz', null);
    const ok = Array.isArray(was) && was.length === 5 && was.every(function (i) { return i >= 0 && i < 4 && i % 1 === 0; });
    if (ok && ROLES[params.role] && params.role === last && pickRole(was) === last) result(last, was, false);   // вернулись из мастерской открыток
    else start(ROLES[last] ? 'You again, ' + ROLES[last].name + '? Let’s compare answers' : 'Five questions, and I’ll tell you who you are');

    return function () {
      dead = true; timers.forEach(clearTimeout); timers.clear(); clearTimeout(sayT); ro.disconnect();
      stops.forEach(function (f) { f(); }); document.removeEventListener('keydown', onkey);
    };
  }

  NY.scene('kviz', { title: 'Who are you in New Year Town?', open: open, questions: QUESTIONS, roles: ROLES, pickRole: pickRole });
})();
