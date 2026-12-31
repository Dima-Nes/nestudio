/* Новогодний городок nestudio – «Правда или выдумка?»
   Стопка листов из книги Лошади: лист вправо – правда, влево – выдумка.

   ИСТОЧНИКИ ФАКТОВ (проверено 27.12.2026, у каждого не меньше двух)
   1. Правда. Восточный Новый год Козы – 6 февраля 2027 года:
      https://www.rmg.co.uk/stories/time/lunar-new-year-dates-animals-zodiac (Королевские музеи Гринвича)
      https://en.wikipedia.org/wiki/Goat_(zodiac) (таблица: 6 февраля 2027 – 25 января 2028)
      https://www.hko.gov.hk/en/gts/time/calendar/text/files/T2027e.txt (Гонконгская обсерватория: 6 февраля – первый день первого месяца;
      в Корее из-за часового пояса праздник 7 февраля, поэтому в тексте сказано «по китайскому календарю»)
   2. Правда. Прямоугольные горизонтальные зрачки козы, широкий обзор, глаза доворачиваются при наклоне головы:
      https://news.berkeley.edu/2015/08/07/pupil-shape-and-ecological-niche/ (Калифорнийский университет, статья Banks и др., Science Advances, 2015)
      https://www.mentalfloss.com/animals/why-do-goats-have-such-weird-eyes
   3. Правда. Рябчики и раковые шейки в рецептах оливье 1890-х годов (журнал «Наша пища», 1894; П. Александрова-Игнатьева, 1897):
      https://mel.fm/zhizn/razvlecheniya/3912075-olivier_salad
      https://en.wikipedia.org/wiki/Olivier_salad
   4. Правда. Фермы отдают ёлки козам, но без украшений и без химической обработки:
      https://www.pbs.org/newshour/show/this-farm-has-a-novel-way-to-dispose-of-christmas-trees
      https://www.nhpr.org/nhpr-news-partner/2025-01-06/that-dying-christmas-tree-can-be-a-feast-for-local-animals
      https://ask.extension.org/kb/faq.php?id=159811 и https://www.cbsnews.com/boston/news/bolton-pet-goats-sick-after-eating-christmas-tree
      (почему «понемногу» и «без химии»: много хвои и обработанные ёлки козам вредны)
   5. Выдумка. Новый год наступает с началом перезвона курантов, а не с двенадцатым ударом:
      https://www.rbc.ru/rbcfreenews/5fe0475e9a794762dea3ba8f (звонарь курантов)
      https://www.vokrugsveta.ru/articles/novyi-god-proshel-a-voprosy-ostalis-5-vechnozelenykh-voprosov-o-prazdnike-na-kotorye-redko-znayut-otvety-id926924/
   6. Выдумка. Восьми лучей у снежинок не бывает: шесть, изредка три или двенадцать:
      https://www.its.caltech.edu/~atomic/snowcrystals/faqs/faqs.htm (К. Либбрехт, Калтех: откуда шесть лучей)
      http://www.snowcrystals.com/guide/guide.html (он же: как срастаются двенадцатилучевые)
      https://www.scientificamerican.com/blog/observations/accept-no-imitations-chemist-protests-appearance-of-fake-snowflakes/ (восьмилучевые бывают только на открытках)
      https://www.nbcnews.com/news/amp/wbna34576934
   7. Выдумка. Год Козы и год Овцы – один и тот же, 羊 (ян) значит и козу, и овцу:
      https://languagelog.ldc.upenn.edu/nll/?p=17761 (Пенсильванский университет)
      https://en.wikipedia.org/wiki/Goat_(zodiac)
   8. Выдумка. Лошади дремлют стоя, а для глубокого сна с видениями ложатся, минимум 25–30 минут в сутки:
      https://www.scientificamerican.com/article/horses-stand-up-to-sleep-but-lie-down-perchance-to-dream/
      https://www.petmd.com/horse/do-horses-sleep-standing (ветеринарный справочник)
      https://pmc.ncbi.nlm.nih.gov/articles/PMC8614510 (статья: 80 % сна стоя, минимум 30 минут лёжа в сутки)
*/
(function () {
  'use strict';
  const ID = 'viktorina', el = NY.el, TOTAL = 8;

  const FACTS = [
    { id: 'god', truth: true, art: 'goat_lantern', then: 'horse_wave',
      say: 'In the Chinese calendar, the Year of the Goat only begins on 6 February',
      note: 'Checked with the moon',
      why: 'Chinese New Year arrives with the new moon, so the date moves every time. In 2027 it’s 6 February. Which means that I, the Horse, am still on duty until then.' },
    { id: 'glaza', truth: true, art: 'q_glasses', then: 'goat_sit',
      say: 'A goat’s pupils are rectangular, like the slot in a piggy bank',
      note: 'Looked the Goat in the eye',
      why: 'Eyes on the sides, pupils stretched along the horizon, and almost everything is in view. When a goat bends to the grass, her eyes rotate and the view stays the same. No sneaking up on her with a clapperboard.' },
    { id: 'olivie', truth: true, art: 'q_olivier', then: 'q_olivier',
      say: 'Olivier salad, the star of our New Year table, was once made with grouse and crayfish tails',
      note: 'Read it in an old book',
      why: 'That’s how cookbooks described it at the end of the 19th\u00a0century: hazel grouse, crayfish tails, Provençal sauce. The sausage and peas moved into the bowl much later.' },
    { id: 'elka', truth: true, art: 'tree_2', then: 'goat_joy',
      say: 'After Christmas you can give your tree to goats, and they’ll eat it',
      note: 'Heard it on a farm',
      why: 'Farms really do collect Christmas trees as a treat for goats. Just no tinsel, hooks or chemicals, a little at a time, and only if the farmer agrees. The Goat asks to keep the lights.' },
    { id: 'kuranty', truth: false, art: 'i_bell', then: 'q_sparkler',
      say: 'The New Year begins on the twelfth and last stroke of the clock',
      note: 'Counted with a hoof',
      why: 'The new hour begins with the first stroke and doesn’t wait for the last. By the time the clock has counted to twelve, the New Year is already under way. On the bright side, no need to rush your wish.' },
    { id: 'snezhinka', truth: false, art: 'i_mitten', then: 'snowflake',
      say: 'The prettiest snowflakes have eight arms',
      note: 'Studied them on a mitten',
      why: 'Ice builds itself in hexagons, so a snowflake has six arms, occasionally three or twelve. Only paper ones have eight: napkins are easier to fold that way.' },
    { id: 'ovca', truth: false, art: 'q_yarn', then: 'goat_wave',
      say: 'In Chinese, the Year of the Goat and the Year of the Sheep are two different years',
      note: 'Looked it up in a dictionary',
      why: 'It’s one and the same year: the Chinese word “yang” means both goat and sheep. That’s why some cards show horns and others show curls. Our Goat doesn’t argue, she has both.' },
    { id: 'son', truth: false, art: 'q_pillow', then: 'horse_stand',
      say: 'Horses only sleep lying down, they can’t doze off standing',
      note: 'I should know',
      why: 'Standing up is exactly how we doze: tendons and ligaments hold our legs by themselves. To dream, though, we do lie down, for at least half an hour a day. The pillow is just for show.' }
  ];

  const RANKS = [
    { from: 8, name: 'Fib Detector', art: 'goat_joy', text: 'Not a single fib got past you. The Horse took off her glasses, wiped them and put them back on.' },
    { from: 6, name: 'New Year Sleuth', art: 'horse_bow', text: 'You’re almost impossible to fool. The Horse takes a bow and goes off to write trickier stories.' },
    { from: 3, name: 'Trusting Soul', art: 'horse_wave', text: 'The Horse fooled you a few times and is now a little embarrassed. She owes you a mandarin.' },
    { from: 0, name: 'Free-Range Storyteller', art: 'goat_wave', text: 'Your versions are more fun than the real ones. The Horse asks permission to write them down.' }
  ];
  const CHEER = ['Hooray!', 'Keep it up', 'Caught it', 'What a nose', 'Exactly!'];
  const TEASE = ['Hee-hee', 'Gotcha', 'Surprised me too', 'It happens', 'Sneaky, huh?'];

  // огоньки гирлянды на картинке: проценты от её ширины и высоты
  const LIGHTS = [[5.8, 8.7], [13.9, 12.7], [24.2, 12.9], [34.6, 12], [43.8, 3.4], [60.1, 6.8], [69.7, 12.3], [80, 14.8], [91.2, 11.2], [99.4, 5.4]];

  // неразрывный пробел после коротких слов и перед тире, «бы», «же», «ли» держатся за слово слева, «когда-то» не рвётся по дефису
  function nb(s) {
    return s.replace(/ (бы|же|ли)(?=[\s,.?!])/g, '\u00a0$1').replace(/(^|[ «(])([а-яёА-ЯЁ]{1,2}) (?=\S)/g, '$1$2\u00a0').replace(/(^|[ «(]|[ «(][а-яёА-ЯЁ]{1,2}\u00a0)([а-яёА-ЯЁ]{1,2}) (?=\S)/g, '$1$2\u00a0').replace(/ –/g, '\u00a0–').replace(/(\d) (?=[а-яё])/g, '$1\u00a0').replace(/([а-яё])-(?=[а-яё])/gi, '$1-\u2060');
  }
  function order() {                         // вперемешку, но без трёх одинаковых ответов подряд
    let a, n = 0;
    do { a = NY.shuffle(FACTS); n++; } while (n < 60 && a.some(function (f, i) { return i > 1 && f.truth === a[i - 1].truth && f.truth === a[i - 2].truth; }));
    return a;
  }

  /* ---------- бумага и сургуч ---------- */
  function tornEdge() {                      // левый край вырван из книги, остальные чуть неровные
    const p = [], r = NY.rand;
    for (let i = 0; i <= 10; i++) p.push(i * 10 + '% ' + r(0, 1.6).toFixed(1) + 'px');
    for (let i = 1; i <= 8; i++) p.push('calc(100% - ' + r(0, 1.8).toFixed(1) + 'px) ' + (i * 12.5) + '%');
    for (let i = 9; i >= 1; i--) p.push(i * 10 + '% calc(100% - ' + r(0, 1.8).toFixed(1) + 'px)');
    let d = 4;
    for (let i = 46; i >= 0; i--) { d = NY.clamp(d + r(-3.4, 3.4), 0, 9); p.push(d.toFixed(1) + 'px ' + (i / 46 * 100).toFixed(1) + '%'); }
    return 'polygon(' + p.join(',') + ')';
  }
  let grainUrl = '';
  function grain() {                         // зерно и пятна старой бумаги: рисуются один раз, дальше это обычная картинка
    if (grainUrl) return grainUrl;
    const n = 256, cv = el('canvas', { width: n, height: n }), c = cv.getContext('2d');
    for (let i = 0; i < 26; i++) {
      const x = NY.rand(0, n), y = NY.rand(0, n), q = NY.rand(18, 74), a = NY.rand(0.03, 0.1);
      [-n, 0, n].forEach(function (dx) { [-n, 0, n].forEach(function (dy) {
        const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, q);
        g.addColorStop(0, 'rgba(178,122,54,' + a.toFixed(3) + ')'); g.addColorStop(1, 'rgba(178,122,54,0)');
        c.fillStyle = g; c.fillRect(0, 0, n, n);
      }); });
    }
    const d = c.getImageData(0, 0, n, n), p = d.data;
    for (let i = 0; i < p.length; i += 4) { const v = Math.random() < 0.012 ? 46 : Math.random() * 26; if (v > p[i + 3] * 0.6) { p[i] = 112; p[i + 1] = 74; p[i + 2] = 32; } p[i + 3] = Math.min(255, p[i + 3] + v * 0.62); }
    c.putImageData(d, 0, 0); return grainUrl = 'url(' + cv.toDataURL() + ')';
  }
  let uid = 0;
  const WAX = { ok: ['#6cc79a', '#23805a', '#0c4730', '#b9edd0'], no: ['#f0a07a', '#c9532d', '#7f2c10', '#ffd9c2'], gold: ['#f8e3ab', '#d29b3e', '#84551a', '#fff6d8', '#4d2c05'] };   // пятый цвет – надпись, если светлая не читается
  function seal(kind, main, sub) {
    const c = WAX[kind], id = 'vkw' + (++uid), n = 15, pts = [];
    for (let i = 0; i < n; i++) { const a = i / n * 6.2832, q = 86 + NY.rand(-5, 9); pts.push([100 + Math.cos(a) * q, 100 + Math.sin(a) * q]); }
    let d = '';
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      if (!i) d += 'M' + p1[0].toFixed(1) + ' ' + p1[1].toFixed(1);
      d += 'C' + [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]].map(function (v) { return v.toFixed(1); }).join(' ');
    }
    const shoe = 'M100 36c-20 0-31 14-31 30 0 6 1.500 11 4 16l-3 2 3 5 11-6-2-4c-2-4-3-8-3-12 0-11 7.500-19 21-19s21 8 21 19c0 4-1 8-3 12l-2 4 11 6 3-5-3-2c2.500-5 4-10 4-16 0-16-11-30-31-30z';
    const star = 'M100 36l6.8 14.6 16 2-11.8 11 3.1 15.8L100 71.6l-14.1 7.8L89 63.6l-11.8-11 16-2z';
    const sign = kind === 'no' ? shoe : star;
    function text(dx, dy, fill, op) {
      return '<g transform="translate(' + dx + ' ' + dy + ')" fill="' + fill + '" opacity="' + op + '"><path d="' + sign + '"/>' +
        '<text x="100" y="' + (sub ? 122 : 118) + '" font-size="' + (sub ? 50 : 39) + '">' + main + '</text>' + (sub ? '<text x="100" y="147" font-size="25">' + sub + '</text>' : '') + '</g>';
    }
    return '<svg viewBox="0 0 200 200" aria-hidden="true"><defs>' +
      '<radialGradient id="' + id + 'a" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="' + c[0] + '"/><stop offset=".45" stop-color="' + c[1] + '"/><stop offset="1" stop-color="' + c[2] + '"/></radialGradient>' +
      '<linearGradient id="' + id + 'b" x1=".15" y1=".05" x2=".85" y2=".95"><stop offset="0" stop-color="' + c[2] + '"/><stop offset=".4" stop-color="' + c[1] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient>' +
      '<filter id="' + id + 'f" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.2"/></filter></defs>' +
      '<path d="' + d + 'Z" fill="url(#' + id + 'a)" stroke="' + c[2] + '" stroke-opacity=".55" stroke-width="2"/>' +
      '<path d="M38 74c10-24 32-40 58-43" fill="none" stroke="' + c[3] + '" stroke-width="8" stroke-linecap="round" opacity=".75" filter="url(#' + id + 'f)"/>' +
      '<circle cx="100" cy="100" r="67" fill="url(#' + id + 'b)"/>' +
      '<circle cx="100" cy="100" r="67" fill="none" stroke="' + c[2] + '" stroke-width="3" opacity=".6"/>' +
      '<path d="M147 148a67 67 0 0 1-72 14" fill="none" stroke="' + c[3] + '" stroke-width="3" stroke-linecap="round" opacity=".6"/>' +
      text(-1.3, -1.5, c[2], 0.75) + text(1.3, 1.6, c[0], 0.6) + text(0, 0, c[4] || c[3], 0.96) + '</svg>';
  }
  const ARROW = '<svg viewBox="0 0 34 24" aria-hidden="true"><path d="M3 12h27M21 4l9 8-9 8"/></svg>';

  /* ---------- плавность ---------- */
  const E = {
    out: function (t) { return 1 - Math.pow(1 - t, 3); },
    in: function (t) { return t * t; },
    both: function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; },
    back: function (t) { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
  };
  const REST = [{ x: 0, y: 0, r: 0, s: 1 }, { x: 7, y: 7, r: 2, s: 0.985 }, { x: -8, y: 11, r: -2.6, s: 0.975 }, { x: 5, y: 16, r: 3.4, s: 0.965 }];

  NY.scene(ID, {
    title: 'Fact or fib?',
    open: function (root) {
      let mode = 'title', facts = order(), step = -1, right = 0, dead = false, raf = null, nudged = false, lastDir = 1;
      let top = null, under = [], drag = null;
      const moving = new Set(), timers = new Set();

      function later(ms, fn) { const t = setTimeout(function () { timers.delete(t); if (!dead) fn(); }, ms); timers.add(t); return t; }
      function buzz(ms) { if (NY.motion && navigator.vibrate) { try { navigator.vibrate(ms); } catch (e) { /* не везде есть */ } } }

      /* ----- разметка ----- */
      const glow = LIGHTS.map(function (p, i) { return el('i', { style: { left: p[0] + '%', top: p[1] + '%', animationDelay: -(i * 0.73 % 3.4) + 's' } }); });
      const bubble = el('div.viktorina-bubble', { 'aria-hidden': 'true' });
      const room = el('div.viktorina-room', { 'aria-hidden': 'true' },
        el('div.viktorina-pic', null, NY.pic('sc_trivia', { width: 1080, height: 810 }), el('div.viktorina-lights', null, glow), bubble));

      const beads = [], beadBox = el('div.viktorina-beads', { role: 'img' });
      beadBox.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2Q50 84 100 2" vector-effect="non-scaling-stroke"/></svg>';
      for (let i = 0; i < TOTAL; i++) {
        const t = (i + 0.5) / TOTAL, b = el('span.viktorina-bead', { style: { left: t * 100 + '%', top: (2 + 164 * t * (1 - t)) + '%', '--i': i } }, NY.pic('ball_cream'));
        beads.push(b); beadBox.append(b);
      }

      const stack = el('div.viktorina-stack');
      const bNo = el('button.viktorina-key.viktorina-key--no', { type: 'button', html: ARROW + '<span>Fib</span>', onclick: function () { answer(-1); } });
      const bYes = el('button.viktorina-key.viktorina-key--yes', { type: 'button', html: '<span>Fact</span>' + ARROW, onclick: function () { answer(1); } });
      const bNext = el('button.btn.btn--main.viktorina-next', { type: 'button', onclick: function () { next(lastDir); } });
      const bShare = el('button.btn.btn--main', { type: 'button', text: 'Share', onclick: share });
      const bAgain = el('button.btn.btn--light', { type: 'button', text: 'Play again', onclick: again });
      const choice = el('div.viktorina-choice', { role: 'group', tabindex: '-1', 'aria-label': 'Fact or fib' }, bNo, bYes);
      const last = el('div.viktorina-last', null, bShare, bAgain);
      const acts = el('div.viktorina-acts', null, choice, bNext, last);
      const live = el('div.sr', { role: 'status' });
      stack.style.setProperty('--grain', grain());
      root.append(room, beadBox, stack, acts, live);

      function show(what, focus) {
        [choice, bNext, last].forEach(function (n) { n.hidden = n !== what; });
        const f = what === choice ? null : what === last ? bShare : bNext;
        if (focus && f) f.focus({ preventScroll: true });
        else if (focus) choice.focus({ preventScroll: true });
      }

      /* ----- лист ----- */
      function sheet() {
        const paper = el('div.viktorina-paper', { style: { clipPath: tornEdge() } });
        const body = el('div.viktorina-body');
        const yes = el('div.viktorina-ink.viktorina-ink--yes', { 'aria-hidden': 'true', text: 'Fact' });
        const no = el('div.viktorina-ink.viktorina-ink--no', { 'aria-hidden': 'true', text: 'Fib' });
        const node = el('div.viktorina-sheet', null, el('div.viktorina-shade', null, paper), body, yes, no);
        const s = { el: node, body: body, yes: yes, no: no, x: 0, y: 0, r: 0, f: 0, s: 1, o: 1, ink: null, tw: null };
        return s;
      }
      function draw(s) {
        s.el.style.transform = 'perspective(1500px) translate3d(' + s.x.toFixed(2) + 'px,' + s.y.toFixed(2) + 'px,0) rotate(' + s.r.toFixed(3) + 'deg) rotateY(' + s.f.toFixed(2) + 'deg) scale(' + s.s.toFixed(4) + ')';
        s.el.style.opacity = s.o >= 1 ? '' : s.o.toFixed(3);
        if (s !== top) return;
        const k = mode === 'ask' ? NY.clamp(s.x / edge(), -1, 1) : 0, a = s.ink != null ? s.ink : k;
        s.yes.style.opacity = a > 0.12 ? Math.min(1, (a - 0.12) * 1.25).toFixed(3) : 0;
        s.no.style.opacity = a < -0.12 ? Math.min(1, (-a - 0.12) * 1.25).toFixed(3) : 0;
        s.yes.style.scale = s.no.style.scale = (1.35 - 0.35 * Math.min(1, Math.abs(a))).toFixed(3);
        bYes.style.setProperty('--k', Math.max(0, a).toFixed(3)); bNo.style.setProperty('--k', Math.max(0, -a).toFixed(3));
      }
      function edge() { return Math.min(120, stack.clientWidth * 0.27); }   // дальше этого лист считается смахнутым

      // to(лист, поза, мс, кривая, потом): из текущего положения; новая поза отменяет прежнюю
      function to(s, pose, ms, ease, done) {
        if (!NY.motion) { Object.assign(s, pose); draw(s); s.tw = null; moving.delete(s); if (done) later(0, done); return; }
        const from = {}; for (const k in pose) from[k] = s[k];
        s.tw = { from: from, pose: pose, t0: 0, d: ms, ease: ease || E.out, done: done }; moving.add(s);
        if (!raf) raf = NY.loop(tick);
      }
      function tick() {                                // по часам, а не по кадрам: на слабом телефоне лист не «вязнет»
        const now = performance.now();
        moving.forEach(function (s) {
          const w = s.tw; if (!w) { moving.delete(s); return; }
          if (!w.t0) w.t0 = now - 16; const q = Math.min(1, (now - w.t0) / w.d), e = w.ease(q);
          for (const k in w.pose) s[k] = NY.lerp(w.from[k], w.pose[k], k === 'o' && w.pose.o === 0 ? Math.pow(q, 5) : e);   // уходящий лист тает только в самом конце
          draw(s);
          if (q >= 1) { s.tw = null; moving.delete(s); if (w.done) w.done(); }
        });
        if (!moving.size && raf) { raf(); raf = null; }
      }
      function halt(s) { s.tw = null; moving.delete(s); }

      /* ----- что написано на листе ----- */
      function fill(s, kids, cls) { s.body.className = 'viktorina-body ' + cls; s.body.replaceChildren.apply(s.body, kids); fit(s); }
      function fit(s) {                        // длинный текст на маленьком экране чуть уменьшается, но не обрезается
        const b = s.body; let k = 1; b.style.setProperty('--fit', 1); b.classList.remove('is-tight', 'is-tiny');
        if (!b.clientHeight) return;
        const min = Math.min(1, Math.max(0.72, 14.7 / parseFloat(getComputedStyle(b).fontSize)));      // мельче 14px не уменьшаем
        const shrink = function () { while (k > min && over(b)) { k = Math.max(min, k - 0.04); b.style.setProperty('--fit', k.toFixed(3)); } };
        shrink(); if (over(b)) b.classList.add('is-tight'); if (over(b)) b.classList.add('is-tiny');
      }
      function over(b) {                       // задел ли текст рисунок, подпись или край листа
        if (b.classList.contains('is-title')) return b.scrollHeight > b.clientHeight + 1;
        const lines = b.querySelectorAll('.viktorina-say,.viktorina-why,.viktorina-record'), t = lines[lines.length - 1];
        const foot = b.querySelector('.viktorina-foot'), pic = b.querySelector('.viktorina-art'), beside = stack.clientWidth / stack.clientHeight >= 1.4;
        let limit = b.clientHeight - 12;
        if (foot) limit = Math.min(limit, foot.offsetTop - 4);
        if (pic && !beside) limit = Math.min(limit, pic.offsetTop + (foot ? -3 : 4));
        return t.offsetTop + t.offsetHeight > limit;
      }
      function art(name) { return el('div.viktorina-art', null, NY.pic(name, { decoding: 'sync' })); }

      function titlePage(s) {
        fill(s, [
          el('h1.viktorina-title', { text: nb('Fact or fib?') }),
          el('p.viktorina-lead', { text: nb('Eight stories from the Horse’s book. She made some of them up and is very proud of it.') }),
          el('div.viktorina-how', null,
            el('span', { html: ARROW + '<b>Fib</b>' }), el('span', { html: '<b>Fact</b>' + ARROW })),
          el('p.viktorina-hint', { text: nb(NY.touch ? 'Swipe the page either way or tap the buttons' : 'Drag the page, click the buttons or use the arrow keys') })
        ], 'is-title');
      }
      function storyPage(s, i) {
        const f = facts[i];
        fill(s, [
          el('p.viktorina-say', { text: nb(f.say) }),
          el('div.viktorina-foot', null, el('p.viktorina-note', { text: nb(f.note) }), el('p.viktorina-num', { text: 'Page ' + (i + 1) + ' of ' + TOTAL })),
          art(f.art)
        ], 'is-front');
      }
      function answerPage(s, i, ok) {
        const f = facts[i];
        const wax = el('div.viktorina-seal', { html: seal(ok ? 'ok' : 'no', ok ? 'Right' : 'Missed') });
        s.wax = wax;
        fill(s, [
          el('h2.viktorina-say', { text: nb(ok ? (f.truth ? 'Yes, it’s a fact' : 'Yes, it’s a fib') : (f.truth ? 'It’s actually true' : 'That one’s a fib')) }),
          el('p.viktorina-why', { text: nb(f.why) }), art(f.then), wax
        ], 'is-back');
      }
      function finalPage(s) {
        const rank = RANKS.find(function (r) { return right >= r.from; }), old = NY.store.get('best_' + ID, null), beat = NY.best(ID, right);
        s.rank = rank;
        fill(s, [
          el('h2.viktorina-say', { text: nb(rank.name) }),
          el('p.viktorina-why', { text: nb(rank.text) }),
          el('p.viktorina-record', { text: beat ? 'That’s your new record' : old != null && old > right ? 'Your best: ' + old + ' of ' + TOTAL : 'A real wax seal, by the way' }),
          el('div.viktorina-seal.viktorina-seal--big', { html: seal('gold', right, 'of ' + TOTAL) }),
          art(rank.art)
        ], 'is-final');
        s.wax = s.body.querySelector('.viktorina-seal');
      }

      /* ----- стопка ----- */
      function left() { return TOTAL - step; }        // сколько листов ещё под верхним, вместе с грамотой
      function place(s, depth, snap) {
        s.el.style.zIndex = 10 - depth; s.el.inert = depth > 0; s.el.setAttribute('aria-hidden', depth > 0);
        const p = REST[depth]; if (snap) { Object.assign(s, p, { f: 0, o: 1 }); draw(s); } else to(s, Object.assign({ f: 0, o: 1 }, p), 460, depth ? E.out : E.back);
      }
      function deal() {                                // разложить стопку заново
        [top].concat(under).forEach(function (s) { if (s) { halt(s); s.el.remove(); } });
        under = []; top = sheet(); stack.append(top.el); place(top, 0, true);
        while (under.length < Math.min(3, left())) addUnder(true);
      }
      function addUnder() {
        const s = sheet(); under.push(s); stack.prepend(s.el); place(s, under.length, true);
        if (under.length === 1) peek();
      }
      function peek() { if (under[0] && step + 1 < TOTAL) storyPage(under[0], step + 1); }   // под верхним листом уже виден следующий

      function next(dir) {
        if (mode !== 'title' && mode !== 'told') return;
        const from = mode; mode = 'leave'; lastDir = -dir; drop(); bubble.classList.remove('is-on');
        const old = top, w = stack.clientWidth; step++;
        if (step === TOTAL) finalPage(under[0]);
        NY.audio.play('page');
        old.el.style.zIndex = 20; old.el.inert = true; old.el.setAttribute('aria-hidden', 'true');
        to(old, { x: dir * (w * 1.15 + 60), y: old.y - 34, r: dir * 24, o: 0 }, 430, E.in, function () { old.el.remove(); });
        if (!NY.motion) old.el.remove();
        top = under.shift();
        place(top, 0); under.forEach(function (s, i) { place(s, i + 1); });
        if (under.length < Math.min(3, left())) addUnder(); peek();
        paintBeads();
        if (step === TOTAL) return finale();
        const keep = document.activeElement === bNext || from === 'title';
        later(NY.motion ? 170 : 0, function () {
          mode = 'ask'; show(choice, keep);
          live.textContent = 'Story ' + (step + 1) + ' of ' + TOTAL + '. ' + facts[step].say + '. Fact or fib?';
          if (!nudged && NY.motion) { nudged = true; later(1500, nudge); }
        });
      }
      function nudge() {                               // один раз лист сам показывает, что его можно качнуть
        if (mode !== 'ask' || step !== 0 || drag || top.tw) return;
        const s = top, k = edge() * 0.5, calm = function (n) { return function () { if (mode === 'ask' && !drag && s === top) n(); }; };
        to(s, { x: k, r: 4 }, 380, E.both, calm(function () { to(s, { x: -k, r: -4 }, 560, E.both, calm(function () { to(s, { x: 0, r: 0 }, 460, E.back); })); }));
      }

      function answer(dir) {
        if (mode !== 'ask') return;
        mode = 'turn'; lastDir = dir; drop();
        const s = top, i = step, f = facts[i], ok = (dir > 0) === f.truth, w = stack.clientWidth, byKey = choice.contains(document.activeElement) || acts.dataset.keys;
        if (ok) right++;
        s.ink = dir; choice.classList.add('is-off');
        const far = Math.min(w * 0.34, 170) * dir;
        NY.audio.play('flip');
        to(s, { x: far, y: -12, r: dir * 8 }, Math.abs(s.x) > 40 ? 130 : 260, E.out, function () {
          to(s, { x: far * 0.72, f: dir * 90, r: dir * 4, y: -26 }, 170, E.in, function () {
            s.ink = 0; s.f = -dir * 90; s.el.classList.add('is-turned'); answerPage(s, i, ok); draw(s);
            to(s, { x: 0, y: 0, r: 0, f: 0 }, 430, E.back, function () { stamp(s, i, ok, byKey); });
          });
        });
      }
      function stamp(s, i, ok, byKey) {
        const wait = NY.motion ? 190 : 0;
        s.wax.classList.add('is-in');
        bNext.textContent = i === TOTAL - 1 ? 'See the result' : 'Next';
        choice.classList.remove('is-off'); show(bNext, byKey); mode = 'told';
        live.textContent = (ok ? 'Right. ' : 'Missed. ') + (facts[i].truth ? 'It’s a fact. ' : 'It’s a fib. ') + facts[i].why;
        later(wait, function () {
          NY.audio.play(ok ? 'right' : 'wrong'); buzz(ok ? [14, 40, 14] : 20);
          beads[i].classList.add(ok ? 'is-ok' : 'is-no'); beads[i].firstChild.src = NY.img(ok ? 'star' : 'ball_copper'); label();
          if (s === top && mode === 'told' && !drag) to(s, { y: 5, s: 0.982 }, 60, E.out, function () { if (!drag && s === top) to(s, { y: 0, s: 1 }, 320, E.back); });
          if (ok && s === top) { const r = s.wax.getBoundingClientRect(); NY.confetti(r.left + r.width / 2, r.top + r.height / 2, 34); }
          say(ok);
        });
      }
      let bubbleTimer = 0;
      function say(ok) {
        bubble.textContent = NY.pick(ok ? CHEER : TEASE); bubble.className = 'viktorina-bubble ' + (ok ? 'is-goat' : 'is-horse');
        void bubble.offsetWidth; bubble.classList.add('is-on'); clearTimeout(bubbleTimer);
        bubbleTimer = later(1900, function () { bubble.classList.remove('is-on'); });
      }

      function label() { beadBox.setAttribute('aria-label', step < 0 ? 'Eight stories ahead' : step < TOTAL ? 'Story ' + (step + 1) + ' of ' + TOTAL + ', guessed right: ' + right : 'Guessed right: ' + right + ' of ' + TOTAL); }
      function paintBeads() { beads.forEach(function (b, i) { b.classList.toggle('is-now', i === step); }); label(); }

      function finale() {
        const s = top, rank = s.rank;
        choice.hidden = true; bNext.hidden = true;
        later(NY.motion ? 380 : 0, function () {
          mode = 'final'; show(last, true); s.wax.classList.add('is-in');
          live.textContent = 'Your title: ' + rank.name + '. Guessed right: ' + right + ' of ' + TOTAL + '. ' + rank.text;
          later(NY.motion ? 190 : 0, function () {
            NY.audio.play('win'); buzz(30);
            const r = s.wax.getBoundingClientRect(); NY.confetti(r.left + r.width / 2, r.top, right >= 6 ? 130 : 60);
          });
          later(NY.motion ? 1100 : 0, function () { NY.progress.done(ID); });
        });
      }
      function share() {
        const rank = RANKS.find(function (r) { return right >= r.from; });
        NY.share({ title: 'Fact or fib?', text: 'The Horse’s stories I got right: ' + right + ' of ' + TOTAL + '. ' + 'My title: ' + rank.name + '. Can the Horse fool you?', url: NY.link('#/' + ID) });
      }
      function again() {
        if (mode !== 'final') return;
        mode = 'leave'; NY.audio.play('whoosh');
        const old = top; top = null; old.el.style.zIndex = 20;
        to(old, { x: -stack.clientWidth * 1.2, y: -40, r: -24, o: 0 }, 420, E.in, function () { old.el.remove(); });
        facts = order(); right = 0; step = 0;
        beads.forEach(function (b, i) { b.className = 'viktorina-bead'; b.firstChild.src = NY.img('ball_cream'); });
        under = []; top = sheet(); stack.append(top.el); place(top, 0, true); storyPage(top, 0);
        while (under.length < 3) addUnder();
        if (NY.motion) [top].concat(under).forEach(function (s, i) { s.y = 60 + i * 14; s.o = 0; draw(s); to(s, Object.assign({ o: 1 }, REST[i]), 420 + i * 70, E.out); });
        paintBeads(); mode = 'ask'; show(choice, true);
        live.textContent = 'Story 1 of ' + TOTAL + '. ' + facts[0].say + '. Fact or fib?';
      }

      /* ----- палец и мышь ----- */
      function down(e) {
        if (drag || e.button || !top || !top.el.contains(e.target) || (mode !== 'ask' && mode !== 'told' && mode !== 'title')) return;
        const r = top.el.getBoundingClientRect(); halt(top);
        drag = { id: e.pointerId, x0: e.clientX - top.x, y0: e.clientY - top.y, up: e.clientY < r.top + r.height * 0.62 ? 1 : -1, vx: 0, px: e.clientX, pt: e.timeStamp, past: false };
        try { stack.setPointerCapture(e.pointerId); } catch (err) { /* указатель уже ушёл */ }
        stack.classList.add('is-held');
      }
      function drop() { drag = null; stack.classList.remove('is-held'); }
      function move(e) {
        if (!drag || e.pointerId !== drag.id) return;
        const dt = Math.max(1, e.timeStamp - drag.pt); drag.vx = drag.vx * 0.6 + (e.clientX - drag.px) / dt * 0.4; drag.px = e.clientX; drag.pt = e.timeStamp;
        const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0, w = stack.clientWidth;
        top.x = dx; top.y = dy * 0.35; top.r = NY.clamp(dx / w * 17 * drag.up, -16, 16); top.s = 1.012; draw(top);
        const past = Math.abs(dx) > edge();
        if (past !== drag.past) { drag.past = past; if (past) { NY.audio.play('tick'); buzz(8); } }
      }
      function up(e) {
        if (!drag || e.pointerId !== drag.id) return;
        const d = drag, dx = top.x; drop();
        const flick = Math.abs(d.vx) > 0.45 && Math.abs(dx) > 22 && d.vx * dx > 0 && e.timeStamp - d.pt < 90;
        if (e.type === 'pointerup' && (Math.abs(dx) > edge() || flick)) { top.s = 1; if (mode === 'ask') answer(dx > 0 ? 1 : -1); else next(dx > 0 ? 1 : -1); } else to(top, REST[0], 480, E.back);
      }
      stack.addEventListener('pointerdown', down); stack.addEventListener('pointermove', move);
      stack.addEventListener('pointerup', up); stack.addEventListener('pointercancel', up);
      stack.addEventListener('dragstart', function (e) { e.preventDefault(); });

      /* ----- клавиатура ----- */
      function key(e) {
        if (e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
        acts.dataset.keys = '1';                       // рамка фокуса нужна клавиатуре, пальцу она мешает
        const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (dir) { e.preventDefault(); if (mode === 'ask') answer(dir); else next(dir); return; }
        if ((e.key === 'Enter' || e.key === ' ') && !(document.activeElement && document.activeElement.closest('button,a')) && (mode === 'told' || mode === 'title')) { e.preventDefault(); next(lastDir); }
      }
      function finger() { delete acts.dataset.keys; }
      addEventListener('keydown', key); addEventListener('pointerdown', finger, true);

      /* ----- размер окна ----- */
      const ro = new ResizeObserver(function () { [top].concat(under).forEach(function (s) { if (s && s.body.firstChild) fit(s); }); });
      ro.observe(stack);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!dead && top) { fit(top); if (under[0]) fit(under[0]); } });

      /* ----- начало ----- */
      deal(); titlePage(top); peek(); paintBeads(); bNext.textContent = 'Open the book'; show(bNext);
      NY.load(FACTS.reduce(function (a, f) { return a.concat(f.art, f.then); }, []).concat(RANKS.map(function (r) { return r.art; }), ['star', 'ball_copper', 'ball_cream']));
      requestAnimationFrame(function () { if (!dead) bNext.focus({ preventScroll: true }); });

      return function () {
        dead = true; if (raf) raf(); moving.clear(); timers.forEach(clearTimeout); timers.clear();
        removeEventListener('keydown', key); removeEventListener('pointerdown', finger, true); ro.disconnect();
      };
    }
  });
})();
