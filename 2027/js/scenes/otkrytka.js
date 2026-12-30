/* Открытка с именем: конструктор, картинка на холсте 1080x1350, личная ссылка и конверт с печатью.
   Свои слова гостя в ссылку не попадают: на адресе студии показываем только готовые пожелания и имена из букв. */
(function () {
  'use strict';
  const el = NY.el;

  /* ---------- содержание ----------
     Порядок сцен и пожеланий менять нельзя: их номера записаны в уже отправленных ссылках. Новое – только в конец. */
  const SCENES = [
    { id: 'director', name: 'Коза снимает кино на крыше', fx: 0.5, fy: 0.42, z: 1 },
    { id: 'hearth', name: 'Коза у камина с какао и котом', fx: 0.5, fy: 0.62, z: 1 },
    { id: 'captain', name: 'Коза летит в санях над городком', fx: 0.5, fy: 0.45, z: 1 },
    { id: 'feast', name: 'Коза накрывает праздничный стол', fx: 0.5, fy: 0.42, z: 1 },
    { id: 'lamp', name: 'Коза зажигает звёзды у фонаря', fx: 0.5, fy: 0.3, z: 1 },
    { id: 'master', name: 'Коза в мастерской подарков', fx: 0.5, fy: 0.62, z: 1 },
    { id: 'friends', name: 'Коза и Лошадь держат одну звезду', fx: 0.5, fy: 0.86, z: 1.22 }
  ];
  const WISHES = [
    'Пусть дома пахнет пирогом, окна светятся, а самый нужный человек звонит первым.',
    'Пусть в 2027 году чай не остывает, друзья не опаздывают, а кожура с мандарина снимается одной лентой.',
    'Пусть хватит вечеров без спешки: с пледом, хорошим кино и теми, кто смеётся в тех же местах.',
    'Пусть в каждом месяце будет хотя бы один день, который захочется пересмотреть, как любимый фильм.',
    'Пусть упрямства будет как у Козы, а шишек – только на ёлке.',
    'Пусть Коза съест все лишние дела, а отпуск, премию и последний бутерброд не тронет.',
    'Пусть пароль вспомнится с первого раза, ключи найдутся сами, а носки вернутся из стирки парами.',
    'Пусть будильник проспит хотя бы раз, а оливье закончится позже, чем гости.',
    'Пусть сроки будут честными, правки – короткими, а слово «срочно» звучит только про обед.',
    'Пусть клиенты платят вовремя, идеи приходят до дедлайна, а совещания помещаются в одно письмо.',
    'Пусть смелые проекты согласуют с первого показа, а в пятницу после шести телефон молчит.',
    'Пусть планов будет ровно столько, сколько сил, а результат окажется лучше, чем в презентации.'
  ];
  const TONES = [{ t: 'Тёплое', a: 0 }, { t: 'Смешное', a: 4 }, { t: 'Деловое', a: 8 }];
  const NAME_MAX = 24, OWN_MAX = 140;

  /* ---------- имена и ссылка ---------- */
  // только буквы, пробел, дефис, апостроф; точка внутри слова остаётся лишь у русских инициалов (А.С.), чтобы из имени не вышел адрес сайта
  function letters(s) {
    return String(s == null ? '' : s).normalize('NFC').replace(/[`´‘’ʼ]/g, '\u2019').replace(/[^\p{L} \-'’.]/gu, '')
      .replace(/\.(?=[\p{L}.])/gu, function (d, i, all) { return /(^|[ .\-])(?=[\u0400-\u04ff])\p{Lu}$/u.test(all.slice(0, i)) && /(?=[\u0400-\u04ff])\p{Lu}/u.test(all[i + 1]) ? d : ' '; });
  }
  function cleanName(s) { return Array.from(letters(s).replace(/ {2,}/g, ' ').replace(/^[ \-'’.]+/, '')).slice(0, NAME_MAX).join('').replace(/[ \-'’]+$/, ''); }
  function encode(s, w, t, f) {
    const b = new TextEncoder().encode(JSON.stringify({ s: s, w: w, t: t, f: f })); let q = '';
    b.forEach(function (c) { q += String.fromCharCode(c); });
    return btoa(q).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function decode(k) {
    try {
      if (typeof k !== 'string' || k.length > 600 || !/^[\w-]+$/.test(k)) return null;
      const q = atob(k.replace(/-/g, '+').replace(/_/g, '/')), b = new Uint8Array(q.length);
      for (let i = 0; i < q.length; i++) b[i] = q.charCodeAt(i);
      const o = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(b));
      if (!o || typeof o !== 'object' || !SCENES[o.s] || typeof o.s !== 'number' || !WISHES[o.w] || typeof o.w !== 'number') return null;
      const own = function (v) { return typeof v === 'string' && cleanName(v) === v ? v : ''; };   // имя не из нашего конструктора – ссылку правили руками, имя не показываем
      return { s: o.s, w: o.w, t: own(o.t), f: own(o.f) };
    } catch (e) { return null; }
  }
  // «от Серёжи» → ответить «Серёжа»: только известные имена, остальное не трогаем
  const KNOWN = ' ' + ('аня анна таня татьяна оля ольга маша мария мариша катя екатерина лена елена наташа наталья наталия юля юлия ира ирина света светлана саша даша дарья настя анастасия вика виктория ксюша ксения оксана алёна алена яна полина алина марина галя галина люда людмила надя надежда вера люба женя валя валентина лиза елизавета соня софия софья варя варвара лера валерия кристина диана инна инга жанна зоя нина рита маргарита тоня антонина ульяна ева кира лида лидия тамара рая раиса злата милана мила арина карина регина эля эльвира ася тася стася леся олеся '
    + 'серёжа сережа сергей андрей алексей лёша леша дима дмитрий паша миша михаил коля николай вова владимир володя слава вячеслав ярослав святослав станислав стас костя константин юра юрий гена геннадий толя анатолий витя виктор ваня иван петя илья никита рома роман антон артём артем максим макс денис игорь олег евгений вадим виталий виталя валера валерий кирилл глеб егор тимофей тимур матвей марк лев степан стёпа фёдор федор федя гриша григорий боря борис арсений арсен захар богдан руслан эдуард аркадий леонид лёня леня тихон семён семен савва яша яков '
    + 'мама папа бабушка дедушка тётя тетя дядя сестра брат семья коза лошадь команда студия ') ;
  const SPECIAL = { 'павла': 'павел', 'петра': 'пётр', 'льва': 'лев', 'александра': 'александр', 'александры': 'александра', 'евгения': 'евгений', 'евгении': 'евгения', 'отца': 'отец', 'и': 'и', 'і': 'і' };
  function nominative(name) {
    const has = function (x) { return KNOWN.indexOf(' ' + x + ' ') > -1; }, out = [];
    for (const w of name.split(' ')) {
      const l = w.toLowerCase(), b = l.slice(0, -1), e = l.slice(-1);
      let r = SPECIAL[l] || (has(l) ? l : '');
      if (!r) r = /(овны|евны|ичны)$/.test(l) ? b + 'а' : /(ович|евич|ьич)а$/.test(l) ? b : (e === 'ы' ? [b + 'а'] : e === 'и' ? [b + 'а', b + 'я', b + 'ь'] : e === 'а' ? [b] : e === 'я' ? [b + 'й', b + 'ь'] : []).filter(has)[0];
      if (!r) return name;            // хоть одно слово незнакомо – оставляем подпись как есть
      out.push(r === l ? w : w[0] === w[0].toUpperCase() ? r[0].toUpperCase() + r.slice(1) : r);
    }
    return out.join(' ');
  }

  /* ================= РИСОВАНИЕ ================= */
  const W = 1080, H = 1350;
  const WIN = { l: 46, t: 46, r: 1034, b: 706 };          // вырубное окно
  const FONT = {
    head: function (p) { return p + 'px Oranienbaum,"Playfair Display",Georgia,serif'; },
    wish: function (p) { return '500 ' + p + 'px Playfair,Georgia,serif'; },
    hand: function (p) { return '500 ' + p + 'px OtkItalic,Playfair,Georgia,serif'; }
  };
  const HEAD = ['С Рождеством', 'и\u00a0Новым 2027 годом!'];

  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  // заготовки держим в обычной памяти (willReadFrequently): видеокарта на телефоне может «забыть» холст, а они рисуются один раз
  const RAM = { willReadFrequently: true };
  // то, что рисуется каждый кадр, превращаем в неизменную картинку: браузер держит её на видеокарте и сам восстановит
  function solid(cv, set) { if (window.createImageBitmap) createImageBitmap(cv).then(set, function () {}); return cv; }
  function sheet(s, draw) {
    const c = document.createElement('canvas'); c.width = Math.round(W * s); c.height = Math.round(H * s);
    const x = c.getContext('2d', RAM); x.scale(c.width / W, c.height / H); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
    draw(x, s); return c;
  }
  // тень холста не слушается масштаба – считаем её сами
  function shade(x, s, color, blur, dy, dx) { x.shadowColor = color; x.shadowBlur = blur * s; x.shadowOffsetY = (dy || 0) * s; x.shadowOffsetX = (dx || 0) * s; }
  function flat(x) { x.shadowColor = 'transparent'; x.shadowBlur = 0; x.shadowOffsetY = 0; x.shadowOffsetX = 0; }

  // контур окна: четыре резных угла из дуг с остриями внутрь; d – отступ внутрь
  function contour(d) {
    const l = WIN.l + d, t = WIN.t + d, r = WIN.r - d, b = WIN.b - d, p = new Path2D();
    const X = function (v, right) { return right ? r - v : l + v; }, Y = function (v, low) { return low ? b - v : t + v; };
    // угол: точки от горизонтального края к вертикальному
    const C = [[212, 20], [146, 34, 130, 70], [58, 58, 70, 130], [34, 146, 20, 212]];
    const M = [[34, 146, 70, 130], [58, 58, 130, 70], [146, 34, 212, 20]];
    function edgeIn(right, low) { C.slice(1).forEach(function (q) { p.quadraticCurveTo(X(sw(q[0], q[1]).x, right), Y(sw(q[0], q[1]).y, low), X(q[2], right), Y(q[3], low)); }); }
    function edgeOut(right, low) { M.forEach(function (q) { p.quadraticCurveTo(X(sw(q[0], q[1]).x, right), Y(sw(q[0], q[1]).y, low), X(q[2], right), Y(q[3], low)); }); }
    function sw(a, c) { return a === 58 ? { x: 34, y: 34 } : a > c ? { x: 168, y: 0 } : { x: 0, y: 168 }; }
    p.moveTo(X(212, 0), Y(20, 0));
    p.bezierCurveTo(X(300, 0), Y(-6, 0), X(300, 1), Y(-6, 0), X(212, 1), Y(20, 0));
    edgeIn(1, 0);
    p.bezierCurveTo(X(-6, 1), Y(290, 0), X(-6, 1), Y(290, 1), X(20, 1), Y(212, 1));
    edgeOut(1, 1);
    p.bezierCurveTo(X(300, 1), Y(-6, 1), X(300, 0), Y(-6, 1), X(212, 0), Y(20, 1));
    edgeIn(0, 1);
    p.bezierCurveTo(X(-6, 0), Y(290, 1), X(-6, 0), Y(290, 0), X(20, 0), Y(212, 0));
    edgeOut(0, 0);
    p.closePath(); return p;
  }
  function gold(x, x0, y0, x1, y1) {
    const g = x.createLinearGradient(x0, y0, x1, y1);
    [['0', '#a9742f'], ['.18', '#e9c679'], ['.34', '#b98238'], ['.52', '#f3dca0'], ['.7', '#b57c33'], ['.86', '#e6c071'], ['1', '#a06c2b']].forEach(function (q) { g.addColorStop(+q[0], q[1]); });
    return g;
  }
  let grain = null;
  function noise() {
    if (grain) return grain;
    grain = document.createElement('canvas'); grain.width = grain.height = 160;
    const x = grain.getContext('2d', RAM), d = x.createImageData(160, 160), R = rng(7);
    for (let i = 0; i < d.data.length; i += 4) { const v = R(); const c = v > 0.5 ? 255 : 90; d.data[i] = c; d.data[i + 1] = c * 0.93; d.data[i + 2] = c * 0.82; d.data[i + 3] = Math.abs(v - 0.5) * 30; }
    x.putImageData(d, 0, 0); return grain;
  }

  // бумага с окном, золото, снег, лента с логотипом: рисуется один раз на размер
  function drawFrame(x, s, art) {
    const rect = new Path2D(); rect.rect(-60, -60, W + 120, H + 120);
    function paper(d, color, blur, dy, a) { const p = new Path2D(rect); p.addPath(contour(d)); x.save(); shade(x, s, 'rgba(4,20,13,' + a + ')', blur, dy, 3); x.fillStyle = color; x.fill(p, 'evenodd'); x.restore(); }
    paper(34, '#d9c49c', 34, 14, 0.62);
    paper(18, '#ebdcbd', 16, 8, 0.4);
    x.save(); x.lineWidth = 3; x.strokeStyle = gold(x, 0, 0, W, 760); x.stroke(contour(24)); x.restore();
    const top = new Path2D(rect); top.addPath(contour(0));
    x.save(); shade(x, s, 'rgba(60,32,8,.5)', 14, 7, 2);
    const g = x.createLinearGradient(0, 0, W * 0.6, H); g.addColorStop(0, '#fffaf0'); g.addColorStop(0.55, '#fbf3e4'); g.addColorStop(1, '#f4e7cf');
    x.fillStyle = g; x.fill(top, 'evenodd'); x.restore();
    x.save(); x.clip(top, 'evenodd'); x.globalAlpha = 0.5; x.fillStyle = x.createPattern(noise(), 'repeat'); x.fillRect(0, 0, W, H); x.restore();
    // светлая кромка реза и золотой кант
    x.save(); x.lineWidth = 2.5; x.strokeStyle = 'rgba(255,255,255,.95)'; x.stroke(contour(-1)); x.lineWidth = 4; x.strokeStyle = gold(x, 0, 60, W, 700); x.stroke(contour(-13)); x.restore();
    // золотые точки и звёзды в углах бумаги
    x.save(); x.fillStyle = gold(x, 0, 0, W, 760);
    [0, 1].forEach(function (q) {
      const X = function (v) { return q ? W - v : v; }, Y = function (v) { return v; };
      NY.starPath(x, X(52), Y(52), 19); x.fill();
      [[96, 30, 5], [30, 96, 5], [128, 24, 3.4], [24, 128, 3.4], [76, 76, 3.6]].forEach(function (d) { x.beginPath(); x.arc(X(d[0]), Y(d[1]), d[2], 0, 7); x.fill(); });
    });
    x.restore();
    // золотая рамка по краю открытки
    x.save(); x.strokeStyle = 'rgba(178,124,54,.55)'; x.lineWidth = 2; x.strokeRect(17, 17, W - 34, H - 34); x.restore();
    drawSnowbank(x, s, art.shelf);
    drawHead(x);
    drawRibbon(x, s, art.logo);
    // мандарин и подарок на снегу – немного глубины
    [['gift_red', 74, 600, 118, -5], ['i_mandarin', 176, 664, 62, 8], ['tree_4', 902, 528, 84, 3], ['gift_cream', 962, 634, 84, 6]].forEach(function (d) {
      const i = art[d[0]]; if (!i || !i.naturalWidth) return;
      const w = d[3], h = w * i.naturalHeight / i.naturalWidth;
      x.save(); x.translate(d[1] + w / 2, d[2] + h); x.fillStyle = 'rgba(70,84,100,.3)'; x.beginPath(); x.ellipse(w * 0.06, -w * 0.07, w * 0.52, w * 0.09, 0, 0, 7); x.fill();
      x.rotate(d[4] * Math.PI / 180); shade(x, s, 'rgba(20,20,20,.35)', 12, 7, 3); x.drawImage(i, -w / 2, -h, w, h); x.restore();
    });
  }
  // сугроб на нижней кромке окна: настоящий снег с полки, нижний край вырезан волной
  function drawSnowbank(x, s, shelf) {
    const y = 650, h = 118, R = rng(21), p = new Path2D();
    // язычки снега: [x, глубина]; между ними снег подтянут вверх
    const drip = [[-20, 92], [62, 104], [150, 78], [236, 96], [330, 74], [408, 84], [520, 70], [640, 88], [735, 72], [838, 100], [930, 76], [1012, 108], [1100, 88]];
    p.moveTo(-20, y - 40); p.lineTo(-20, y + drip[0][1]);
    for (let i = 1; i < drip.length; i++) { const a = drip[i - 1], q = drip[i], w = (q[0] - a[0]) * 0.5; p.bezierCurveTo(a[0] + w, y + a[1], q[0] - w, y + q[1], q[0], y + q[1]); }
    p.lineTo(1100, y - 40); p.closePath();
    const c = sheet(s, function (k) {
      k.save(); k.clip(p);
      if (shelf && shelf.naturalWidth) k.drawImage(shelf, 150, 8, 2080, 172, -4, y, W + 8, h);
      k.restore();
      // объём: нижняя кромка темнее, верх светится
      k.globalCompositeOperation = 'source-atop';
      const g = k.createLinearGradient(0, y + 30, 0, y + 112); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(0.5, 'rgba(226,236,240,.05)'); g.addColorStop(0.8, 'rgba(176,196,206,.34)'); g.addColorStop(1, 'rgba(140,164,178,.6)');
      k.fillStyle = g; k.fillRect(0, y - 40, W, 200);
      k.fillStyle = '#fff'; for (let i = 0; i < 150; i++) { k.globalAlpha = 0.3 + R() * 0.7; k.beginPath(); k.arc(R() * W, y + 10 + R() * 90, 0.8 + R() * 1.6, 0, 7); k.fill(); }
    });
    x.save(); shade(x, s, 'rgba(84,62,30,.5)', 12, 6, 1); x.drawImage(c, 0, 0, W, H); x.restore();
  }
  function drawRibbon(x, s, logo) {
    const y = 1254, h = 70, cx = W / 2, a = 232, b = 330;
    function tail(k) {
      x.save(); x.translate(cx, 0); x.scale(k, 1);
      const g = x.createLinearGradient(a - 40, 0, b, 0); g.addColorStop(0, '#07261a'); g.addColorStop(0.45, '#0f4a34'); g.addColorStop(1, '#17644a');
      x.beginPath(); x.moveTo(a - 44, y + 14); x.lineTo(b, y + 14); x.lineTo(b - 28, y + 14 + h / 2); x.lineTo(b, y + 14 + h); x.lineTo(a - 44, y + 14 + h); x.closePath();
      shade(x, s, 'rgba(60,40,10,.4)', 10, 5, 0); x.fillStyle = g; x.fill(); flat(x);
      x.strokeStyle = 'rgba(226,178,90,.8)'; x.lineWidth = 2; x.beginPath(); x.moveTo(a - 44, y + 21); x.lineTo(b - 6, y + 21); x.moveTo(a - 44, y + 7 + h); x.lineTo(b - 6, y + 7 + h); x.stroke();
      x.fillStyle = '#041a11'; x.beginPath(); x.moveTo(a, y + h); x.lineTo(a - 44, y + h + 14); x.lineTo(a - 44, y + h); x.closePath(); x.fill();
      x.restore();
    }
    tail(1); tail(-1);
    const g = x.createLinearGradient(cx - a, 0, cx + a, 0); g.addColorStop(0, '#0d3f2d'); g.addColorStop(0.2, '#17664a'); g.addColorStop(0.5, '#115039'); g.addColorStop(0.8, '#1a6c4f'); g.addColorStop(1, '#0d3f2d');
    x.save(); shade(x, s, 'rgba(50,34,8,.5)', 14, 6, 0); x.fillStyle = g; x.fillRect(cx - a, y, a * 2, h); flat(x);
    x.fillStyle = gold(x, cx - a, 0, cx + a, 0); x.fillRect(cx - a, y + 6, a * 2, 2.4); x.fillRect(cx - a, y + h - 8.4, a * 2, 2.4); x.restore();
    if (logo && logo.width) { const lh = 41, lw = lh * 4758 / 1290; x.drawImage(logo, cx - lw / 2, y + (h - lh) / 2 - 1, lw, lh); }
  }

  /* ---------- текст: перенос, подбор кегля ---------- */
  function tie(t) {   // короткие слова не висят в конце строки, «бы», «же», «ли» держатся за слово слева, тире не начинает строку
    return t.replace(/ –/g, '\u00a0–').replace(/ (бы|же|ли)(?=[\s,.?!])/g, '\u00a0$1').replace(/(^|[ \u00a0(«])([A-Za-zА-Яа-яЁё]{1,2}) /g, '$1$2\u00a0').replace(/(^|[ \u00a0(«])([A-Za-zА-Яа-яЁё]{1,2}) /g, '$1$2\u00a0').replace(/(\d) (?=[а-яё])/g, '$1\u00a0');
  }
  function wrap(x, text, max) {
    const out = [];
    text.split('\n').forEach(function (par) {
      let line = '';
      par.split(' ').forEach(function (w) {
        const next = line ? line + ' ' + w : w;
        if (x.measureText(next).width <= max) { line = next; return; }
        if (line) out.push(line);
        line = '';
        if (x.measureText(w).width > max && w.indexOf('\u00a0') > -1) {        // связка длиннее строки – рвём и её
          w.split('\u00a0').forEach(function (q) { const n = line ? line + ' ' + q : q; if (x.measureText(n).width <= max) line = n; else { if (line) out.push(line); line = q; } });
        } else line = w;
        while (x.measureText(line).width > max) {                               // слово без пробелов – по буквам
          const ch = Array.from(line); let n = ch.length;
          while (n > 1 && x.measureText(ch.slice(0, n).join('')).width > max) n--;
          out.push(ch.slice(0, n).join('')); line = ch.slice(n).join('');
        }
      });
      out.push(line);
    });
    return out;
  }
  function balance(x, text, max) {   // тот же счёт строк, но ровнее по ширине
    const base = wrap(x, text, max), n = base.length; if (n < 2) return base;
    let lo = max * 0.45, hi = max;
    for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (wrap(x, text, m).length <= n) hi = m; else lo = m; }
    return wrap(x, text, hi);
  }
  function nameFont(name) { return /^[\u0400-\u045f\u0490\u0491 \u00a0\-'’.,]+$/.test(name) ? FONT.hand : FONT.wish; }
  function fitName(x, text, max, big, small) {   // имя: сначала крупно в строку, потом в две, потом мельче
    const f = nameFont(text), one = function (p) { x.font = f(p); return x.measureText(text).width <= max; };
    for (let p = big; p >= small; p -= 2) if (one(p)) return { px: p, font: f, lines: [text] };
    if (text.indexOf(' ') > 0) { x.font = f(small); const l = balance(x, text, max); if (l.length <= 2) return { px: small, font: f, lines: l }; }
    let p = small; while (p > 22 && !one(p)) p -= 1;
    x.font = f(p); return { px: p, font: f, lines: one(p) ? [text] : wrap(x, text, max) };
  }
  function composeText(m) {
    const own = (m.own || '').trim();
    let wish = own ? own.replace(/[ \t]+/g, ' ').replace(/ ?\n[\s]*/g, '\n') : WISHES[m.w];
    if (!own && m.t) wish = wish[0].toLowerCase() + wish.slice(1);        // «Маша, пусть…»
    if (own) { const p = wish.split('\n'); if (p.length > 5) wish = p.slice(0, 4).join('\n') + '\n' + p.slice(4).join(' '); }
    return { hi: m.t ? m.t + ',' : '', wish: wish, by: m.f ? 'от\u00a0' + m.f : '' };
  }
  // «С Рождеством…» – тёмная медь с тонким светом по нижней кромке, как тиснение; живёт вместе с рамкой
  function drawHead(x) {
    const cx = W / 2; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    x.font = FONT.head(98); const hp = Math.round(98 * Math.min(1, 880 / x.measureText(HEAD[1]).width)); x.font = FONT.head(hp);
    const g = x.createLinearGradient(cx - 420, 770, cx + 420, 950); g.addColorStop(0, '#8d5522'); g.addColorStop(0.3, '#b27a37'); g.addColorStop(0.5, '#97602a'); g.addColorStop(0.72, '#b98341'); g.addColorStop(1, '#87501f');
    HEAD.forEach(function (t, i) { const y = 842 + i * hp * 0.96; x.fillStyle = '#fffdf6'; x.fillText(t, cx + 1, y + 2.4); x.fillStyle = g; x.fillText(t, cx, y); });
  }
  function drawText(x, s, m) {
    const cx = W / 2, T = composeText(m);
    x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    const top = 962, bottom = 1240, room = bottom - top;
    const hi = T.hi ? fitName(x, T.hi, 880, 54, 42) : null, by = T.by ? fitName(x, T.by, 800, 42, 34) : null;
    const hiH = hi ? hi.lines.length * hi.px * 1.12 + 6 : 0, byH = by ? by.lines.length * by.px * 1.14 + 10 : 0;
    let px = hi || by ? 48 : 56, lines, lh;
    for (; px > 20; px -= 1) { x.font = FONT.wish(px); lh = px * (px > 38 ? 1.24 : 1.27); lines = wrap(x, tie(T.wish), 880); if (hiH + byH + lines.length * lh <= room && (lines.length <= 3 || px <= 36 || T.wish.indexOf('\n') > -1)) break; }
    x.font = FONT.wish(px); lines = balance(x, tie(T.wish), 880);
    let y = top + (room - hiH - byH - lines.length * lh) * 0.5;
    if (hi) { x.font = hi.font(hi.px); x.fillStyle = '#a83e1b'; hi.lines.forEach(function (t) { y += hi.px * 1.12; x.fillText(t, cx, y - hi.px * 0.26); }); y += 6; }
    x.font = FONT.wish(px); x.fillStyle = '#4b2c12'; lines.forEach(function (t) { y += lh; x.fillText(t, cx, y - lh * 0.27); });
    if (by) { y += 10; x.font = by.font(by.px); x.fillStyle = '#a83e1b'; by.lines.forEach(function (t) { y += by.px * 1.14; x.fillText(t, cx, y - by.px * 0.28); }); }
  }

  /* ---------- снег в окне: одинаковый в предпросмотре и в файле ---------- */
  const FLAKES = (function () { const R = rng(2027), a = []; for (let i = 0; i < 58; i++) { const z = R(); a.push({ x: R(), y: R(), r: 1.6 + z * z * 8, v: 0.018 + z * 0.05, a: 0.45 + R() * 0.5, p: R() * 6.28, w: 0.008 + R() * 0.02 }); } return a; })();
  let puff = null;
  function flakeSprite() { if (puff) return puff; puff = document.createElement('canvas'); puff.width = puff.height = 48; const x = puff.getContext('2d', RAM), g = x.createRadialGradient(24, 24, 0, 24, 24, 24); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 48, 48); return solid(puff, function (b) { puff = b; }); }
  function drawFlakes(x, t) {
    const w = WIN.r - WIN.l, h = WIN.b - WIN.t, sp = flakeSprite();
    FLAKES.forEach(function (f) { const y = (f.y + f.v * t) % 1, q = ((f.x + Math.sin(t * 0.5 + f.p) * f.w + t * 0.004) % 1 + 1) % 1; x.globalAlpha = f.a; x.drawImage(sp, WIN.l + q * w - f.r, WIN.t + y * h - f.r, f.r * 2, f.r * 2); });
    x.globalAlpha = 1;
  }
  function drawScene(x, img, sc, dx) {
    if (!img || !img.naturalWidth) return;
    const l = WIN.l + 14, t = WIN.t + 14, w = WIN.r - WIN.l - 28, h = WIN.b - WIN.t - 28, k = Math.max(w / img.naturalWidth, h / img.naturalHeight) * sc.z, iw = img.naturalWidth * k, ih = img.naturalHeight * k;
    x.drawImage(img, l + (w - iw) * sc.fx + (dx || 0), t + (h - ih) * sc.fy, iw, ih);
  }

  /* ---------- заготовки: шрифты, картинки, логотип ---------- */
  let kit = null;
  function loadLogo() {   // у svg нет своих размеров, без них Firefox не рисует его на холсте
    const direct = function () { return new Promise(function (ok) { const i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = 'assets/logo.svg?v=202612300810'; }); };
    if (location.protocol === 'file:') return direct();
    return fetch('assets/logo.svg?v=202612300810').then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) {
      return new Promise(function (ok, no) { const i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(t.replace('<svg ', '<svg width="1190" height="322" ')); });
    }).catch(direct);
  }
  function fonts(text) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([document.fonts.load(FONT.head(60), HEAD.join(' ')), document.fonts.load(FONT.wish(40), text), document.fonts.load(FONT.hand(40), text)]).catch(function () {});
  }
  function prepare() {
    return kit || (kit = Promise.all([loadLogo(), NY.load(['shelf', 'gift_red', 'i_mandarin', 'tree_4', 'gift_cream']), fonts('Маша, от Пусть «2027» Anna – .')]).then(function (a) { return Object.assign({ logo: a[0] }, a[1]); }));
  }
  const frames = new Map();     // готовая рамка на каждый размер холста
  function frameFor(s, art) {
    const key = Math.round(W * s); if (frames.has(key)) return frames.get(key);
    if (frames.size > 3) frames.delete(frames.keys().next().value);
    const c = solid(sheet(s, function (x, q) { drawFrame(x, q, art); }), function (b) { frames.set(key, b); }); frames.set(key, c); return c;
  }

  /* ---------- открытка: одно рисование на любой размер холста ---------- */
  function Card(cv, scale, model, still) {
    const c = { cv: cv, art: null, s: 0, t: 11.5, gust: 0, img: null, sc: SCENES[model.s], old: null, dir: 1, mix: 1, txt: null, txtOld: null, txtMix: 1, sparks: [] };
    const x = cv.getContext('2d', still ? RAM : undefined); let whole = 0;
    cv.addEventListener('contextrestored', function () { c.paint(); });
    c.size = function (s) { s = NY.clamp(s, 0.2, 1); if (Math.abs(s - c.s) < 0.002) return; c.s = s; cv.width = Math.round(W * s); cv.height = Math.round(H * s); c.text(); c.paint(); };
    c.text = function (soft) { if (!c.art) return; const n = sheet(c.s, function (q, s) { drawText(q, s, model); }); if (soft && NY.motion && c.txt) { c.txtOld = c.txt; c.txtMix = 0; } c.txt = n; };
    c.paint = function (part) {     // part – меняется только снег в окне: текст и низ не перерисовываем
      if (!c.art || !c.s) return;
      const frame = frameFor(c.s, c.art);
      x.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.globalAlpha = 1;
      x.save(); if (part) { const k = cv.width / W, q = cv.height / H, l = Math.ceil(WIN.l * k), t = Math.ceil(WIN.t * q); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.beginPath(); x.rect(l, t, Math.floor(WIN.r * k) - l, Math.floor(WIN.b * q) - t); x.restore(); x.clip(); }
      x.save(); x.beginPath(); x.rect(WIN.l, WIN.t, WIN.r - WIN.l, WIN.b - WIN.t); x.clip(); x.fillStyle = '#0f3d2c'; x.fillRect(0, 0, W, H);
      const e = 1 - Math.pow(1 - c.mix, 3), span = WIN.r - WIN.l;
      if (c.mix < 1 && c.old) drawScene(x, c.old.img, c.old.sc, -c.dir * span * e);
      drawScene(x, c.img, c.sc, c.mix < 1 ? c.dir * span * (1 - e) : 0);
      drawFlakes(x, c.t); x.restore();
      x.drawImage(frame, 0, 0, W, H); x.restore(); if (part) return; whole = 0;
      if (c.txtMix < 0.5 && c.txtOld) { x.globalAlpha = 1 - c.txtMix * 2; x.drawImage(c.txtOld, 0, 0, W, H); }
      if (c.txt && c.txtMix > 0.5) { x.globalAlpha = c.txtMix * 2 - 1; x.drawImage(c.txt, 0, 0, W, H); }
      x.globalAlpha = 1;
      c.sparks.forEach(function (p) { x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = NY.clamp(p.l * 2, 0, 1); x.fillStyle = p.c; NY.starPath(x, 0, 0, p.r); x.fill(); x.restore(); });
    };
    c.step = function (dt) {
      const moving = c.txtMix < 1 || c.sparks.length > 0;
      c.gust *= Math.pow(0.18, dt); c.t += dt * (1 + c.gust * 9);
      if (c.mix < 1) { c.mix = Math.min(1, c.mix + dt / 0.55); if (c.mix === 1) c.old = null; }
      if (c.txtMix < 1) { c.txtMix = Math.min(1, c.txtMix + dt / 0.36); if (c.txtMix === 1) c.txtOld = null; }
      c.sparks = c.sparks.filter(function (p) { p.l -= dt; p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt; return p.l > 0; });
      whole += dt; c.paint(!moving && whole < 1);
    };
    c.spark = function (px, py, n) { if (!NY.motion) return; for (let i = 0; i < (n || 14); i++) { const a = NY.rand(0, 6.28), v = NY.rand(120, 520); c.sparks.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 260, r: NY.rand(8, 20), a: NY.rand(0, 6), w: NY.rand(-6, 6), l: NY.rand(0.5, 1.1), c: NY.pick(['#e2b25a', '#f6dfa6', '#fff', '#dd6a40']) }); } };
    c.scene = function (dir) {
      const sc = SCENES[model.s];
      return NY.load(['sc_' + sc.id]).then(function (o) {
        if (SCENES[model.s] !== sc) return;
        if (c.img && NY.motion && dir) { c.old = { img: c.img, sc: c.sc }; c.mix = 0; c.dir = dir; }
        c.img = o['sc_' + sc.id]; c.sc = sc; c.paint();
      });
    };
    c.ready = Promise.all([prepare(), c.scene(0)]).then(function (a) { c.art = a[0]; c.size(scale()); c.text(); c.paint(); return c; });
    return c;
  }
  // файл для отправки: тот же рисунок на полном холсте 1080x1350
  function exportCanvas(model, t) {
    const cv = document.createElement('canvas'), c = Card(cv, function () { return 1; }, Object.assign({}, model), true);
    c.t = t || c.t; return fonts([model.t, model.f, model.own, WISHES[model.w]].join(' ')).then(function () { return c.ready; }).then(function () { return cv; });
  }
  function exportFile(model, t) {
    return exportCanvas(model, t).then(function (cv) { return new Promise(function (ok, no) { try { cv.toBlob(function (b) { b ? ok(new File([b], 'Открытка_2027.jpg', { type: 'image/jpeg' })) : no(new Error('blob')); }, 'image/jpeg', 0.92); } catch (e) { no(e); } }); });
  }

  /* ================= СЦЕНА: стена, залпы, полка ================= */
  let burst = null;
  function burstSprite() {   // золотой залп с пылью – как на эталоне
    if (burst) return burst;
    burst = document.createElement('canvas'); burst.width = burst.height = 520; const x = burst.getContext('2d', RAM), R = rng(99); x.translate(260, 260); x.lineCap = 'round';
    for (let i = 0; i < 58; i++) {
      const a = i / 58 * 6.283 + (R() - 0.5) * 0.12, r1 = (i % 2 ? 140 : 196) + R() * 56, r0 = 16 + R() * 34, n = 44;
      for (let j = 0; j < n; j++) { const q = j / n, r = r0 + (r1 - r0) * q, w = (0.45 + Math.pow(q, 1.6) * 1.9) * (0.6 + R() * 0.6), f = 1.4 + q * 1.6; x.globalAlpha = 0.35 + q * 0.6; x.fillStyle = R() < 0.35 ? '#fbeec4' : '#dba94f'; x.beginPath(); x.arc(Math.cos(a) * r + (R() - 0.5) * f, Math.sin(a) * r + (R() - 0.5) * f, w, 0, 7); x.fill(); }
      x.globalAlpha = 1; x.fillStyle = '#fff3cd'; x.beginPath(); x.arc(Math.cos(a) * r1, Math.sin(a) * r1, 1.8 + R() * 1.6, 0, 7); x.fill();
    }
    x.globalAlpha = 1; const g = x.createRadialGradient(0, 0, 0, 0, 0, 46); g.addColorStop(0, 'rgba(255,248,222,1)'); g.addColorStop(0.14, 'rgba(255,226,150,.85)'); g.addColorStop(0.45, 'rgba(233,176,80,.28)'); g.addColorStop(1, 'rgba(226,160,60,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 46, 0, 7); x.fill();
    return solid(burst, function (b) { burst = b; });
  }
  const SPOTS = [[0.13, 0.2, 1], [0.86, 0.15, 1.12], [0.05, 0.5, 0.72], [0.94, 0.46, 0.8], [0.31, 0.08, 0.62], [0.69, 0.07, 0.66]];
  function Sky(cv) {
    let o = null; const R = rng(5), stars = [];
    for (let i = 0; i < 34; i++) stars.push([R(), R() * 0.8, 1 + R() * 2.4, R() * 6.28, R() < 0.3]);
    const fire = SPOTS.map(function (p, i) { return { p: p, age: i * -0.7, life: 5.5 + i * 0.8, rot: i }; });
    function draw(dt) {
      if (!o || !o.w) return; const x = o.ctx, w = o.w, h = o.h; x.clearRect(0, 0, w, h);
      const U = NY.clamp(Math.min(w, h) * 0.55, 190, 320), sp = burstSprite(); o.time = (o.time || 0) + dt;
      stars.forEach(function (q) { x.globalAlpha = 0.35 + 0.45 * Math.abs(Math.sin((o.time || 0) * 0.8 + q[3])); x.fillStyle = '#e2b25a'; if (q[4]) { NY.starPath(x, q[0] * w, q[1] * h, q[2] * 2.4); x.fill(); } else { x.beginPath(); x.arc(q[0] * w, q[1] * h, q[2] * 0.8, 0, 7); x.fill(); } });
      fire.forEach(function (f) {
        let k = 1, a = 0.8;
        if (NY.motion) { f.age += dt; if (f.age > f.life) { f.age = -NY.rand(0.2, 1.6); f.rot = NY.rand(0, 6); } if (f.age < 0) return; k = 1 - Math.pow(1 - Math.min(1, f.age / 1.1), 4); a = f.age < 1.4 ? 1 : Math.max(0, 1 - (f.age - 1.4) / (f.life - 1.4)); a *= 0.86 + 0.14 * Math.sin(f.age * 17); }
        const r = U * f.p[2] * (0.25 + 0.75 * k + (NY.motion ? f.age * 0.012 : 0)); x.save(); x.translate(f.p[0] * w, f.p[1] * h + (NY.motion ? f.age * 2.4 : 0)); x.rotate(f.rot); x.globalAlpha = a * 0.9; x.drawImage(sp, -r / 2, -r / 2, r, r); x.restore();
      });
      x.globalAlpha = 1;
    }
    o = NY.canvas(cv, function () { draw(0); }); draw(0);
    o.draw = draw; o.volley = function () { fire.forEach(function (f, i) { f.age = -i * 0.12; f.rot = NY.rand(0, 6); }); };
    return o;
  }
  function Stage(extra) {
    const sky = el('canvas.otk-sky', { 'aria-hidden': 'true' }), cv = el('canvas.otk-cv', { role: 'img', 'aria-label': 'Открытка' });
    const card = el('div.otk-card', null, cv, el('i.otk-sheen', { 'aria-hidden': 'true' }));
    const deco = [['tree_4', 'a'], ['gift_red', 'b'], ['gift_green', 'c'], ['gift_cream', 'd'], ['i_mandarin', 'e'], ['tree_4', 'f']].map(function (d) { return NY.pic(d[0], { class: 'otk-deco otk-deco--' + d[1] }); });
    const set = el('div.otk-set', null, NY.pic('shelf', { class: 'otk-shelf' }), deco, extra, card);
    return { root: el('div.otk-stage', null, sky, set), sky: sky, set: set, card: card, cv: cv };
  }
  // наклон открытки за мышью
  function tilt(node, area) {
    function move(e) { if (e.pointerType !== 'mouse' || !NY.motion) return; const r = node.getBoundingClientRect(), x = NY.clamp((e.clientX - r.left - r.width / 2) / r.width, -1, 1), y = NY.clamp((e.clientY - r.top - r.height / 2) / r.height, -1, 1); node.style.setProperty('--rx', (-y * 5).toFixed(2) + 'deg'); node.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg'); node.style.setProperty('--sx', (50 + x * 45).toFixed(1) + '%'); }
    function out() { node.style.setProperty('--rx', '0deg'); node.style.setProperty('--ry', '0deg'); }
    area.addEventListener('pointermove', move); area.addEventListener('pointerleave', out);
  }
  function cardScale(cv) { return function () { const r = cv.clientWidth || 320; return r * Math.min(2, window.devicePixelRatio || 1) / W; }; }

  const IC = {
    send: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 3 10 14M21 3l-6.6 18-4.4-7-7-4.4z"/></svg>',
    down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5v12M7 11l5 5 5-5M4.5 20.5h15"/></svg>',
    link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4.2 4.2 0 0 0 6 0l3.4-3.4a4.2 4.2 0 0 0-6-6L12 6M14 10a4.2 4.2 0 0 0-6 0l-3.4 3.4a4.2 4.2 0 0 0 6 6L12 18"/></svg>',
    ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12.5l5 5 10-11"/></svg>',
    next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a8 8 0 1 0-2.4 6.2M20 4.5v7h-7"/></svg>'
  };

  /* ================= КОНСТРУКТОР ================= */
  let replyTo = '';          // кому отвечаем: передаём внутри страницы, не через адрес
  function builder(root, params) {
    const off = [], timers = [], role = NY.store.get('role'), roleId = role && typeof role === 'object' ? role.id || role.code || role.role : role;
    const on = function (n, ev, f, o) { n.addEventListener(ev, f, o); off.push(function () { n.removeEventListener(ev, f, o); }); };
    const later = function (f, ms) { const t = setTimeout(f, ms); timers.push(t); return t; };
    const find = function (id) { return SCENES.findIndex(function (q) { return q.id === id; }); };
    let s0 = find(params.scene); if (s0 < 0) s0 = find(roleId); if (s0 < 0) s0 = 6;
    const saved = NY.store.get('otk', {}) || {};
    const m = { s: s0, w: WISHES[saved.w] ? saved.w : NY.pick([0, 4, 6]), t: replyTo, f: cleanName(saved.f || ''), own: '' };
    const answered = replyTo; replyTo = '';
    let ownMode = false, ownText = '', dead = false;

    /* разметка */
    const st = Stage();
    st.card.title = 'Листайте вбок – сменится картинка';
    const strip = el('div.otk-film', { role: 'radiogroup', 'aria-label': 'Картинка' }, el('div.otk-reel', null, SCENES.map(function (q, i) {
      return el('button.otk-frame', { type: 'button', role: 'radio', 'aria-label': q.name, title: q.name, onclick: function () { pickScene(i); } }, NY.pic('th_' + q.id));
    })));
    const frameBtns = NY.$$('.otk-frame', strip);
    const inTo = el('input', { id: 'otk-to', type: 'text', maxlength: NAME_MAX, autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false', enterkeyhint: 'next', placeholder: 'Маша' });
    const inBy = el('input', { id: 'otk-by', type: 'text', maxlength: NAME_MAX, autocomplete: 'off', autocapitalize: 'words', spellcheck: 'false', enterkeyhint: 'done', placeholder: 'Серёжи' });
    inTo.value = m.t; inBy.value = m.f;
    const names = el('div.otk-names', null,
      el('div.otk-field', null, el('label', { for: 'otk-to' }, 'Кому ', el('small', { text: 'необязательно' })), el('div.otk-inp', null, inTo)),
      el('div.otk-field', null, el('label', { for: 'otk-by' }, 'От кого ', el('small', { text: 'необязательно' })), el('div.otk-inp', null, el('span', { 'aria-hidden': 'true', text: 'от' }), inBy)));
    const tones = el('div.otk-tones', { role: 'radiogroup', 'aria-label': 'Пожелание' }, TONES.concat({ t: 'Свои слова', own: true }).map(function (q, i) { return el('button.otk-tone', { type: 'button', role: 'radio', text: q.t, onclick: function () { pickTone(i); } }); }));
    const toneBtns = NY.$$('.otk-tone', tones);
    const nextBtn = el('button.btn.btn--ghost.otk-next', { type: 'button', onclick: nextWish }, el('span.otk-ic', { html: IC.next }), 'Другое пожелание');
    const nth = el('span.otk-nth');
    const live = el('p.sr', { 'aria-live': 'polite' });
    const ready = el('div.otk-ready', null, nextBtn, nth);
    const area = el('textarea', { id: 'otk-own', rows: 2, maxlength: OWN_MAX, enterkeyhint: 'enter', 'aria-describedby': 'otk-note', placeholder: 'Спасибо за этот год. Следующий снимем ещё лучше' });
    const count = el('span.otk-count', { 'aria-hidden': 'true' });
    const own = el('div.otk-own', { hidden: true }, el('label.sr', { for: 'otk-own', text: 'Свои слова, до 140 знаков' }), el('div.otk-inp.otk-inp--area', null, area, count), el('p.otk-note', { id: 'otk-note', text: 'Ваши слова попадут только в картинку. По ссылке друг увидит готовое пожелание' }));
    function act(cls, icon, long, short, f) { const b = el('button.btn', { type: 'button', class: cls, 'aria-label': long, onclick: f }, el('span.otk-ic', { html: icon }), el('span.otk-long', { text: long }), el('span.otk-short', { text: short })); b._icon = icon; b._long = long; b._short = short; return b; }
    const bSend = act('btn--main otk-send', IC.send, 'Отправить другу', 'Отправить другу', send);
    const bSave = act('btn--light otk-mini', IC.down, 'Скачать картинку', 'Скачать', save);
    const bLink = act('btn--ghost otk-mini', IC.link, 'Скопировать ссылку', 'Ссылка', copyLink);
    const actions = el('div.otk-actions', null, bSend, bSave, bLink);
    const form = el('div.otk-form', null, el('h1.otk-title', { text: 'Подпишите открытку' }), strip, names, el('div.otk-wish', null, tones, ready, own, live), actions);
    const box = el('div.otk', null, st.root, form); root.append(box);

    /* холсты */
    const card = Card(st.cv, cardScale(st.cv), m), sky = Sky(st.sky);
    card.ready.then(function () { if (dead) return; st.card.classList.add('is-in'); if (NY.motion) card.gust = 0.6; warm(); });
    const ro = new ResizeObserver(function () { if (card.art) card.size(cardScale(st.cv)()); centre(false); }); ro.observe(st.cv); ro.observe(strip);
    let skip = 0; const stop = NY.loop(function (dt) { skip += dt; if (skip < 0.03 || !NY.motion) return; const d = skip, typing = box.classList.contains('is-typing'); skip = 0; if (!typing || card.txtMix < 1) card.step(d); if (!typing) sky.draw(d); });
    tilt(st.card, st.root);

    /* изменения */
    function words() { return ownMode && ownText.trim() ? ownText : ''; }
    function describe() { const T = composeText(m); return 'Открытка. ' + SCENES[m.s].name + '. С Рождеством и Новым 2027 годом! ' + [T.hi, T.wish.replace(/\n/g, ' '), T.by].filter(Boolean).join(' '); }
    let descT = 0;
    function changed(soft) {
      m.own = words(); card.text(soft); if (!NY.motion) card.paint(); fresh = null;
      const text = [m.t, m.f, m.own].join('');
      if (text && document.fonts && document.fonts.check && !(document.fonts.check(FONT.wish(40), text) && document.fonts.check(FONT.hand(40), text))) fonts(text).then(function () { if (!dead) { card.text(); card.paint(); } });
      clearTimeout(descT); descT = later(function () { st.cv.setAttribute('aria-label', describe()); NY.store.set('otk', { w: m.w, f: m.f }); warm(); }, 700);
    }
    function centre(smooth) { const b = frameBtns[m.s]; strip.scrollTo({ left: b.offsetLeft - (strip.clientWidth - b.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'auto' }); }
    function pickScene(i, dir, quiet) {
      i = (i + SCENES.length) % SCENES.length; const d = dir || (i > m.s ? 1 : -1), same = i === m.s; m.s = i;
      frameBtns.forEach(function (b, k) { const y = k === i; b.setAttribute('aria-checked', y); b.tabIndex = y ? 0 : -1; });
      centre(NY.motion && !quiet);
      if (quiet) return; if (same) { gust(); return; }
      NY.audio.play('flip'); card.scene(d); changed();
    }
    function toneOf() { return ownMode ? 3 : Math.floor(m.w / 4); }
    function paintTone() { const k = toneOf(); toneBtns.forEach(function (b, i) { b.setAttribute('aria-checked', i === k); b.tabIndex = i === k ? 0 : -1; }); ready.hidden = ownMode; own.hidden = !ownMode; nth.textContent = (m.w % 4 + 1) + ' из 4'; count.textContent = ownText.length + ' / ' + OWN_MAX; count.classList.toggle('is-full', ownText.length >= OWN_MAX); }
    const seen = [0, 0, 0]; seen[Math.floor(m.w / 4)] = m.w % 4;
    function pickTone(i) {
      if (i === 3) { ownMode = true; paintTone(); changed(true); area.focus(); NY.audio.play('pop'); return; }
      if (!ownMode && toneOf() === i) { nextWish(); return; }
      ownMode = false; m.w = i * 4 + seen[i]; paintTone(); changed(true); say(); NY.audio.play('pop');
    }
    function nextWish() { const g = Math.floor(m.w / 4); seen[g] = (m.w % 4 + 1) % 4; m.w = g * 4 + seen[g]; paintTone(); changed(true); say(); NY.audio.play('page'); nextBtn.classList.remove('is-spin'); void nextBtn.offsetWidth; nextBtn.classList.add('is-spin'); }
    function say() { live.textContent = WISHES[m.w]; }
    function gust(px, py) { card.gust = Math.min(1.4, card.gust + 0.9); card.spark(px == null ? W / 2 : px, py == null ? 360 : py, 16); NY.audio.play('star'); }
    paintTone(); pickScene(m.s, 0, true);

    /* поля: лишние знаки не пускаем, курсор остаётся на месте */
    function bindName(inp, key) {
      let ime = false;
      function apply() { if (!ime) { const v = inp.value, c = letters(v); if (c !== v) { const at = letters(v.slice(0, inp.selectionStart)).length; inp.value = c; try { inp.setSelectionRange(at, at); } catch (e) {} } } m[key] = cleanName(inp.value); changed(); }
      on(inp, 'compositionstart', function () { ime = true; }); on(inp, 'compositionend', function () { ime = false; apply(); }); on(inp, 'input', apply);
    }
    bindName(inTo, 't'); bindName(inBy, 'f');
    on(inTo, 'keydown', function (e) { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); inBy.focus(); } });
    on(inBy, 'keydown', function (e) { if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); inBy.blur(); } });
    on(area, 'input', function () { ownText = area.value.slice(0, OWN_MAX); grow(); paintTone(); changed(); });

    function grow() { area.style.height = 'auto'; area.style.height = Math.max(50, area.scrollHeight) + 'px'; }

    /* стрелки внутри ленты и тонов */
    function arrows(group, list, pick, now) { on(group, 'keydown', function (e) { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = (now() + d + list.length) % list.length; pick(i, d); list[i].focus(); }); }
    arrows(strip, frameBtns, pickScene, function () { return m.s; });
    on(tones, 'keydown', function (e) { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = (toneOf() + d + 4) % 4; if (i === 3) { ownMode = true; paintTone(); changed(true); } else pickTone(i); toneBtns[i].focus(); });
    on(strip, 'wheel', function (e) { if (strip.scrollWidth > strip.clientWidth + 2 && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { strip.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });

    /* сама открытка: свайп меняет картинку, касание поднимает снег */
    let drag = null;
    on(st.card, 'pointerdown', function (e) { if (e.button) return; drag = { x: e.clientX, y: e.clientY, dx: 0, id: e.pointerId }; st.card.classList.add('is-held'); try { st.card.setPointerCapture(e.pointerId); } catch (q) {} });
    on(st.card, 'pointermove', function (e) { if (!drag || e.pointerId !== drag.id) return; drag.dx = e.clientX - drag.x; if (NY.motion) st.card.style.setProperty('--dx', (Math.atan(drag.dx / 120) * 46).toFixed(1) + 'px'); });
    function drop(e) {
      if (!drag) return; const d = drag; drag = null; st.card.classList.remove('is-held'); st.card.style.setProperty('--dx', '0px'); if (e.type === 'pointercancel') return;
      if (Math.abs(d.dx) > 44) pickScene(m.s + (d.dx < 0 ? 1 : -1), d.dx < 0 ? 1 : -1);
      else if (Math.abs(d.dx) < 10 && Math.abs(e.clientY - d.y) < 10) { const r = st.cv.getBoundingClientRect(); gust((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H); }
    }
    on(st.card, 'pointerup', drop); on(st.card, 'pointercancel', drop);

    /* телефон: пока открыта клавиатура, сверху остаётся полоска открытки с текстом */
    const host = root.closest('.scene'), narrow = matchMedia('(max-width:559px),(max-width:899px) and (orientation:portrait)'), fields = [inTo, inBy, area];
    let blurT = 0;
    function place(f) { const bar = host.querySelector('.scene-bar').offsetHeight, wrapTop = (f.closest('.otk-field') || f.closest('.otk-own')).getBoundingClientRect().top; host.scrollTop += wrapTop - bar - st.root.offsetHeight - 12; }
    fields.forEach(function (f) {
      on(f, 'focus', function () { clearTimeout(blurT); if (!(NY.touch && narrow.matches)) return; box.classList.add('is-typing'); place(f); later(function () { if (document.activeElement === f) place(f); }, 380); });
      on(f, 'blur', function () { blurT = later(function () { if (fields.indexOf(document.activeElement) > -1 || !box.classList.contains('is-typing')) return; box.classList.remove('is-typing'); host.scrollTo({ top: 0, behavior: 'auto' }); if (card.art) card.size(cardScale(st.cv)()); }, 140); });
    });
    const vv = window.visualViewport; let low = false;
    if (vv) on(vv, 'resize', function () { if (vv.height < innerHeight * 0.8) low = true; else if (low) { low = false; const a = document.activeElement; if (NY.touch && fields.indexOf(a) > -1 && box.classList.contains('is-typing')) a.blur(); } });

    /* отправка: файл готовим заранее, чтобы меню «Поделиться» открывалось сразу по касанию */
    let fresh = null, warmT = 0;
    function warm() { clearTimeout(warmT); warmT = later(function () { const go = function () { if (!dead && NY.touch && !fresh) file().catch(function () {}); }; window.requestIdleCallback ? requestIdleCallback(go, { timeout: 1500 }) : go(); }, 700); }
    function file() { if (!fresh) { const p = exportFile(m, card.t % 40 + 8); fresh = p; p.catch(function () { if (fresh === p) fresh = null; }); } return fresh; }
    function url() { return NY.link('#/otkrytka?k=' + encode(m.s, m.w, m.t, m.f)); }
    let lampAt = 0;
    function lamp(ms) { if (NY.progress.has('otkrytka') || lampAt) return; lampAt = later(function () { lampAt = 0; NY.progress.done('otkrytka'); }, ms); }
    function note(b, text) { b.querySelector('.otk-ic').innerHTML = IC.ok; b.querySelector('.otk-long').textContent = text; b.querySelector('.otk-short').textContent = 'Готово'; b.classList.add('is-ok'); clearTimeout(b._t); b._t = later(function () { b.querySelector('.otk-ic').innerHTML = b._icon; b.querySelector('.otk-long').textContent = b._long; b.querySelector('.otk-short').textContent = b._short; b.classList.remove('is-ok'); }, 2600); }
    function party() { const r = st.card.getBoundingClientRect(); NY.confetti(r.left + r.width / 2, r.top + r.height * 0.4); if (NY.motion) { sky.volley(); st.card.classList.remove('is-hop'); void st.card.offsetWidth; st.card.classList.add('is-hop'); } }
    const fromDisk = location.protocol === 'file:';
    function send() {
      const text = m.t ? m.t + ', вам письмо от Козы:' : 'Вам письмо от Козы:', share = !!navigator.share && NY.touch;
      bSend.disabled = true;
      (share ? file().catch(function () { return null; }) : Promise.resolve(null)).then(function (f) { return NY.share({ title: 'Открытка 2027', text: text, url: url(), file: f }); }).then(function (ok) {
        if (dead) return; bSend.disabled = false; if (!ok) return;
        NY.audio.play('whoosh'); party(); note(bSend, share ? 'Отправлено' : 'Ссылка скопирована');
        if (!share) NY.toast(fromDisk ? 'Ссылка скопирована, но откроется только на этом компьютере' : m.own ? 'Ссылка скопирована. Свои слова – в картинке, её можно скачать' : 'Ссылка скопирована – вставьте её в любой чат');
        lamp(2600);
      }, function () { if (!dead) bSend.disabled = false; });
    }
    function save() {
      bSave.disabled = true;
      file().then(function (f) {
        const app = inApp();                              // встроенный браузер мессенджера скачивать картинки обычно не умеет и молчит об этом
        if (!app) { const a = el('a', { href: URL.createObjectURL(f), download: f.name, style: 'display:none' }); document.body.append(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 20000); }
        if (dead) return; bSave.disabled = false; NY.audio.play('shutter'); party();
        if (app || NY.touch) { note(bSave, 'Картинка готова'); showKeep(f, app); } else { note(bSave, 'Картинка скачана'); lamp(900); }
      }, function (e) {
        if (dead) return; bSave.disabled = false; NY.audio.play('wrong');
        NY.toast(fromDisk || (e && e.name === 'SecurityError') ? 'Городок открыт прямо с диска, и браузер не даёт сохранить картинку. Откройте его по адресу сайта или сделайте снимок экрана' : 'Картинка не сохранилась. Попробуйте ещё раз');
      });
    }
    // картинка поверх экрана: её можно сохранить долгим касанием, даже если скачивание не сработало
    let closeKeep = null;
    function showKeep(f, app) {
      if (closeKeep) closeKeep();
      const host = root.closest('.scene') || root, pic = el('img', { alt: 'Ваша открытка картинкой' });
      const rd = new FileReader(); rd.onload = function () { pic.src = rd.result; }; rd.readAsDataURL(f);
      let can = false; try { can = !!(navigator.share && navigator.canShare && navigator.canShare({ files: [f] })); } catch (e) { /* меню файлов нет */ }
      const shareB = can && el('button.btn.btn--main', { type: 'button', text: 'Сохранить или отправить', onclick: function () { navigator.share({ files: [f] }).then(function () { if (closeKeep) closeKeep(); }, function (e) { if (e && e.name !== 'AbortError') NY.toast('Меню не открылось. Подержите палец на картинке'); }); } });
      const box = el('div.panel.otk-keep-box', { role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'otk-keep-t', tabindex: '-1' }, pic,
        el('div.otk-keep-side', null, el('h2', { id: 'otk-keep-t', text: 'Открытка готова' }),
          el('p', { text: app ? 'Подержите палец на картинке и выберите «Сохранить». Если такого пункта нет, сделайте снимок экрана.' : 'Картинка отправлена в\u00a0загрузки. Если её там нет, подержите палец на картинке и выберите «Сохранить».' }),
          el('div.btn-row', null, shareB, el('button.btn.btn--light', { type: 'button', text: 'Закрыть', onclick: function () { NY.audio.play('page'); closeKeep(); } }))));
      const wrap = el('div.otk-keep', { onclick: function (e) { if (e.target === wrap) closeKeep(); } }, box);
      const esc = function (e) { if (e.key === 'Escape') { e.stopImmediatePropagation(); closeKeep(); } };
      closeKeep = function () { closeKeep = null; removeEventListener('keydown', esc, true); wrap.remove(); host.inert = false; if (!dead) bSave.focus({ preventScroll: true }); lamp(500); };
      addEventListener('keydown', esc, true); document.body.append(wrap); host.inert = true; box.focus({ preventScroll: true });
    }
    function copyLink() { NY.copy(url()).then(function (ok) { if (dead) return; NY.toast(!ok ? 'Браузер не дал скопировать ссылку. Скачайте картинку и отправьте её' : fromDisk ? 'Ссылка скопирована, но откроется только на этом компьютере' : 'Личная ссылка скопирована – вставьте её в любой чат'); if (!ok) return; NY.audio.play('pop'); note(bLink, 'Ссылка скопирована'); lamp(2600); }); }

    if (answered) later(function () { NY.toast('Кому: ' + answered + '. Имя можно поправить'); }, 700);
    if (params.k) later(function () { NY.toast('Письмо не открылось: ссылка повреждена. Попросите прислать её ещё раз'); }, 700);
    return function () { if (closeKeep) closeKeep(); dead = true; stop(); sky.stop(); ro.disconnect(); timers.forEach(clearTimeout); off.forEach(function (f) { f(); }); if (lampAt) NY.progress.done('otkrytka'); };
  }

  // встроенный браузер внутри мессенджера или соцсети
  function inApp() {
    const u = navigator.userAgent || '';
    return !!window.TelegramWebviewProxy || /; wv\)|Telegram|FBA[NV]|Instagram|Viber|VKAndroid|VKiOS|OKApp/i.test(u) || (/iPhone|iPad|iPod/.test(u) && !/Safari\//.test(u));
  }

  /* ================= ПИСЬМО ПО ЛИЧНОЙ ССЫЛКЕ ================= */
  let sealNo = 0;
  function sealSVG() {   // сургуч с головой Козы: рельеф из трёх сдвинутых слоёв
    const id = 'otk-wax' + (++sealNo);
    const goat = '<g fill="none" stroke-width="8.500" stroke-linecap="round"><path d="M41 33C38 23 31 18.500 22.500 19.500"/><path d="M59 33c3-10 10-14.500 18.500-13.500"/></g><g stroke="none"><ellipse cx="21.500" cy="45" rx="13.500" ry="6.800" transform="rotate(14 21.500 45)"/><ellipse cx="78.500" cy="45" rx="13.500" ry="6.800" transform="rotate(-14 78.500 45)"/><path d="M50 30c15 0 21.500 10 20 23-1.200 11-8 24-20 24S31.200 64 30 53c-1.500-13 5-23 20-23z"/><circle cx="42" cy="32" r="6.500"/><circle cx="50" cy="28.500" r="7"/><circle cx="58" cy="32" r="6.500"/><path d="M44 75c1 6 3.200 10 6 13.500 2.800-3.500 5-7.500 6-13.500z"/></g>';
    const face = '<g fill="#6e220b"><circle cx="40.500" cy="50" r="3.900"/><circle cx="59.500" cy="50" r="3.900"/><path d="M45.300 60.500c2.800-1.800 6.600-1.800 9.400 0-.8 3-2.600 4.700-4.700 4.700s-3.900-1.700-4.700-4.700z"/></g><path d="M43 67.500c4 4.600 10 4.600 14 0" fill="none" stroke="#6e220b" stroke-width="2.200" stroke-linecap="round"/><g fill="#ffd2b4"><circle cx="41.800" cy="48.600" r="1.300"/><circle cx="60.800" cy="48.600" r="1.300"/></g><path d="M41 34c2 3 5 3.400 7.500 1.500M52 35.500c2.500 1.800 5.500 1.200 7-1.500" fill="none" stroke="#a63d18" stroke-width="1.800" stroke-linecap="round"/>';
    return '<svg viewBox="0 0 120 120" aria-hidden="true"><defs><radialGradient id="' + id + '" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="#ee7e50"/><stop offset=".45" stop-color="#c9532d"/><stop offset="1" stop-color="#8a2f13"/></radialGradient></defs>'
      + '<path fill="url(#' + id + ')" d="M60 3c9-2 15 4 23 6s14 5 18 12 10 10 12 19-1 14 1 22-2 16-7 22-7 14-15 18-15 4-22 8-15 6-23 3-14-3-21-7S13 97 9 89 6 74 4 66s2-15 4-23 5-15 12-20S33 12 40 8s12-3 20-5z"/>'
      + '<path fill="none" stroke="rgba(255,205,170,.55)" stroke-width="2" d="M14 45C19 26 35 13 55 10"/><circle cx="60" cy="60" r="43" fill="#b8461f"/><circle cx="60" cy="60" r="43" fill="none" stroke="#7c280e" stroke-width="2.500"/><path d="M20 72a42 42 0 0 0 78 4" fill="none" stroke="#f0946a" stroke-width="2" stroke-linecap="round" opacity=".8"/>'
      + '<g transform="translate(16 12.500) scale(.88)"><g fill="#7a270d" stroke="#7a270d" transform="translate(1.500 2.200)">' + goat + '</g><g fill="#ffbd97" stroke="#ffbd97" transform="translate(-1 -1.200)">' + goat + '</g><g fill="#e0713f" stroke="#e0713f">' + goat + '</g>' + face + '</g></svg>';
  }
  function envBack() { return '<svg viewBox="0 0 600 420" preserveAspectRatio="none" aria-hidden="true"><rect width="600" height="420" rx="12" fill="#0b3021"/></svg>'; }
  function envFront() {
    return '<svg viewBox="0 0 600 420" aria-hidden="true"><defs><linearGradient id="otk-e1" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f6ead2"/><stop offset="1" stop-color="#e6d3ae"/></linearGradient><linearGradient id="otk-e2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#f3e5ca"/></linearGradient><filter id="otk-es" x="-10%" y="-20%" width="120%" height="140%"><feDropShadow dx="0" dy="-3" stdDeviation="5" flood-color="#5a3a12" flood-opacity=".38"/></filter></defs>'
      + '<path fill="url(#otk-e1)" d="M0 12 310 236 0 420z"/><path fill="#ead9b6" d="M600 12 290 236l310 184z"/><path fill="none" stroke="rgba(255,255,255,.7)" stroke-width="2" d="M2 14 300 230 598 14"/>'
      + '<path filter="url(#otk-es)" fill="url(#otk-e2)" d="M4 418 268 214q32-24 64 0l264 204q-4 2-12 2H16q-8 0-12-2z"/><path fill="none" stroke="#c98a5a" stroke-opacity=".6" stroke-width="2" d="M34 404 276 219q24-18 48 0l242 185"/></svg>';
  }
  function envFlap(inside) {
    const p = 'M0 12Q0 0 12 0h576q12 0 12 12L334 246q-34 28-68 0z';
    if (!inside) return '<svg viewBox="0 0 600 270" aria-hidden="true"><defs><linearGradient id="otk-e3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#efdfbf"/></linearGradient></defs><path fill="url(#otk-e3)" d="' + p + '"/><path fill="none" stroke="#c98a5a" stroke-opacity=".6" stroke-width="2" d="M30 12 274 232q26 21 52 0L570 12"/></svg>';
    let st = ''; const R = rng(12); for (let y = 24; y < 230; y += 34) for (let q = 40 + (y / 34 % 2 | 0) * 22; q < 580; q += 46) st += '<circle cx="' + q + '" cy="' + y + '" r="' + (R() < 0.35 ? 4.4 : 2) + '"/>';
    return '<svg viewBox="0 0 600 270" aria-hidden="true"><defs><clipPath id="otk-e4"><path d="' + p + '"/></clipPath></defs><path fill="#f1e4cc" d="' + p + '"/><g clip-path="url(#otk-e4)" transform="translate(300 0) scale(.94) translate(-300 -4)"><path fill="#14553c" d="' + p + '"/><g fill="#e2b25a" opacity=".85">' + st + '</g></g></svg>';
  }

  function letter(root, d) {
    const timers = [], later = function (f, ms) { timers.push(setTimeout(f, ms)); }; let dead = false, opened = false;
    const m = { s: d.s, w: d.w, t: d.t, f: d.f, own: '' };
    const seal = el('span.otk-seal', null, el('span.otk-seal-l', { html: sealSVG() }), el('span.otk-seal-r', { html: sealSVG() }));
    const flap = el('span.otk-flap', null, el('span.otk-flap-out', { html: envFlap(false) }), el('span.otk-flap-in', { html: envFlap(true) }));
    const copy = el('canvas'), copyX = copy.getContext('2d', RAM), slip = el('span.otk-slip', null, copy);
    const env = el('button.otk-env', { type: 'button', 'aria-label': (d.t ? d.t + ', вам' : 'Вам') + ' письмо' + (d.f ? ' от ' + d.f : '') + '. Открыть' },
      el('span.otk-env-in', null, el('span.otk-env-back', { html: envBack() }), el('span.otk-pocket', null, slip), el('span.otk-env-front', { html: envFront() }), flap, seal));
    const goat = NY.pic('goat_wave', { class: 'otk-goat' });
        const head = el('div.otk-head', null, el('h1', { text: d.t ? d.t + ', вам\u00a0письмо' : 'Вам\u00a0письмо' }), el('p', { text: d.f ? 'от ' + d.f : 'Коза принесла его лично' }));
    if (d.t.length > 13) head.classList.add('is-long');
    const hint = el('p.otk-hint', { 'aria-hidden': 'true', text: NY.touch ? 'Коснитесь печати' : 'Нажмите на печать' });
    const st = Stage([env, goat]);
    const btns = el('div.otk-after', { hidden: true },
      el('button.btn.btn--main', { type: 'button', onclick: function () { replyTo = cleanName(nominative(d.f)); NY.audio.play('page'); NY.go('#/otkrytka'); } }, 'Ответить открыткой'),
      el('button.btn.btn--light', { type: 'button', onclick: function () { NY.audio.play('page'); NY.home(); } }, 'Заглянуть в\u00a0городок'));
    const box = el('div.otk-mail', null, st.root, head, hint, btns); root.append(box);

    const card = Card(st.cv, cardScale(st.cv), m), sky = Sky(st.sky);
    const T = composeText(m); st.cv.setAttribute('aria-label', 'Открытка. ' + SCENES[m.s].name + '. С Рождеством и Новым 2027 годом! ' + [T.hi, T.wish, T.by].filter(Boolean).join(' '));
    const ro = new ResizeObserver(function () { if (card.art) card.size(cardScale(st.cv)()); }); ro.observe(st.cv);
    let skip = 0; const stop = NY.loop(function (dt) { skip += dt; if (skip < 0.03 || !NY.motion) return; const q = skip; skip = 0; if (opened) card.step(q); sky.draw(q); });
    const names = d.t + d.f + WISHES[d.w];
    const ready = Promise.all([card.ready, fonts(names), NY.load(['goat_wave'])]).then(function () { if (dead) return; card.text(); card.paint(); copy.width = st.cv.width; copy.height = st.cv.height; copyX.drawImage(st.cv, 0, 0); box.classList.add('is-in'); });
    tilt(env, st.root);
    env.addEventListener('click', open);
    st.card.addEventListener('click', function (e) { if (!opened) return; const r = st.cv.getBoundingClientRect(); card.gust = Math.min(1.4, card.gust + 0.9); card.spark((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H, 16); NY.audio.play('star'); });

    function open() {
      if (opened) return; opened = true; env.disabled = true; box.classList.add('is-open');
      ready.then(function () { card.paint(); copyX.drawImage(st.cv, 0, 0, copy.width, copy.height); if (!dead) NY.motion && env.animate ? play() : show(); });
    }
    // вся последовательность – на одной шкале времени браузера, поэтому на медленном телефоне ничего не разъезжается
    function play() {
      const run = function (n, k, o) { return n.animate(k, Object.assign({ fill: 'both' }, o)); }, fall = 'cubic-bezier(.5,0,.8,.6)';
      NY.audio.play('hit'); if (navigator.vibrate) try { navigator.vibrate(18); } catch (e) {}
      const r = seal.getBoundingClientRect(); NY.confetti(r.left + r.width / 2, r.top + r.height / 2, 16);
      const halves = NY.$$('.otk-seal > span', box);
      run(halves[0], [{ transform: 'none', opacity: 1 }, { transform: 'translate(-9%,-3%) rotate(-7deg)', opacity: 1, offset: 0.28 }, { transform: 'translate(-90%,290%) rotate(-105deg)', opacity: 0 }], { duration: 900, easing: fall });
      run(halves[1], [{ transform: 'none', opacity: 1 }, { transform: 'translate(9%,-2%) rotate(6deg)', opacity: 1, offset: 0.28 }, { transform: 'translate(86%,300%) rotate(120deg)', opacity: 0 }], { duration: 960, easing: fall });
      later(function () { NY.audio.play('open'); }, 330);
      // на середине поворота клапан уходит за открытку
      const turn = { duration: 760, delay: 320, easing: 'cubic-bezier(.45,.05,.4,1)' };
      run(flap, [{ transform: 'rotateX(0deg)' }, { transform: 'rotateX(180deg)' }], turn);
      run(flap, [{ zIndex: 4 }, { zIndex: 4, offset: 0.5 }, { zIndex: 1, offset: 0.5 }, { zIndex: 1 }], turn);
      later(function () { NY.audio.play('whoosh'); }, 980);
      run(slip, [{ transform: 'translateY(0)' }, { transform: 'translateY(-76%)' }], { duration: 900, delay: 960, easing: 'cubic-bezier(.35,.8,.35,1)' }).onfinish = function () { if (!dead) land(run); };
    }
    function land(run) {      // открытка вышла из конверта: конверт падает, она встаёт на полку крупно
      const a = copy.getBoundingClientRect(); st.card.classList.add('is-in'); const b = st.card.getBoundingClientRect();
      slip.style.visibility = 'hidden';
      run(env, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(75%) rotate(-5deg)', opacity: 0 }], { duration: 560, easing: 'cubic-bezier(.5,0,.9,.5)' });
      st.card.animate([{ transform: 'translate(' + (a.left + a.width / 2 - b.left - b.width / 2) + 'px,' + (a.top + a.height - b.top - b.height) + 'px) scale(' + a.width / b.width + ')' }, { transform: 'none' }], { duration: 760, easing: 'cubic-bezier(.34,1.4,.64,1)' }).onfinish = function () { if (!dead) show(); };
      later(function () { NY.audio.play('win'); const q = st.card.getBoundingClientRect(); NY.confetti(q.left + q.width / 2, q.top + q.height * 0.35, 130); sky.volley(); }, 380);
    }
    let shown = false;
    function show() {
      if (shown) return; shown = true; st.card.classList.add('is-in'); box.classList.add('is-read'); env.hidden = true; btns.hidden = false; card.gust = 0.8;
      if (!NY.motion) { NY.audio.play('win'); NY.confetti(); card.paint(); }
      st.card.tabIndex = -1; st.card.focus({ preventScroll: true }); tilt(st.card, st.root);
    }
    return function () { dead = true; stop(); sky.stop(); ro.disconnect(); timers.forEach(clearTimeout); };
  }

  NY.scene('otkrytka', {
    title: 'Открытка с именем',
    open: function (root, params) { const d = params.k ? decode(params.k) : null; return d ? letter(root, d) : builder(root, params); }
  });
  // для проверки без окон
  NY._otk = { encode: encode, decode: decode, clean: cleanName, nominative: nominative, shot: function (m) { return exportCanvas(Object.assign({ s: 6, w: 0, t: '', f: '', own: '' }, m)).then(function (c) { return c.toDataURL('image/jpeg', 0.92); }); }, scenes: SCENES, wishes: WISHES };
})();
