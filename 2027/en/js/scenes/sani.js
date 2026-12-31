/* Сани Лошади: упряжка ловит подарки с неба.
   Части: расписание падений (plan) → мир без рисования (World) → картинка на холсте (View в open). */
(function () {
  'use strict';
  const el = NY.el, clamp = NY.clamp, lerp = NY.lerp, TAU = Math.PI * 2;

  /* ---------- правила ---------- */
  const TIME = 50, LEVELS = [0, 6, 15], GOLD = 5, BELLS = 3;
  const GIFTS = ['gift_red', 'gift_green', 'gift_cream', 'gift_round', 'gift_paper'];
  const SMALL = ['i_mandarin', 'i_ginger', 'i_candy', 'i_bell', 'i_mitten'];
  const BAD = ['bad_icicle', 'bad_coal', 'bad_broken'];
  // ширина в долях U, темп падения, вращение
  const LOOK = {
    gift_red: { w: 0.122 }, gift_green: { w: 0.136 }, gift_cream: { w: 0.126 }, gift_round: { w: 0.126 }, gift_paper: { w: 0.136 },
    i_mandarin: { w: 0.105 }, i_ginger: { w: 0.1 }, i_candy: { w: 0.084 }, i_bell: { w: 0.098 }, i_mitten: { w: 0.102 },
    star: { w: 0.13 }, bad_icicle: { w: 0.07 }, bad_coal: { w: 0.115 }, bad_broken: { w: 0.138 }
  };
  const pts = function (k) { return k[0] === 'g' ? 2 : k[0] === 'i' ? 1 : 0; };
  const isBad = function (k) { return k[0] === 'b'; };

  function rng(seed) { let s = (seed >>> 0) || 1; return function () { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* ---------- размеры поля ----------
     U – «ширина телефона»: от неё считаются упряжка, предметы и скорости на любом экране */
  function measure(w, h) {
    const R = Math.min(w * 0.58, h * 0.62, 470), U = R / 0.58;
    const Sw = R * 0.53, Hw = R * 0.6, field = Math.min(w, U * 1.55);
    const below = clamp(h * 0.2, 54, 168), yG = h - below;
    const G = { w: w, h: h, R: R, U: U, Sw: Sw, Sh: Sw * 430 / 684, Hw: Hw, Hh: Hw * 578 / 721, yG: yG };
    G.D = 0.554 * Sw + 0.255 * Hw;                          // от середины саней до середины Лошади
    G.nose = G.D + Hw * 0.5;
    G.rim = yG - G.Sh * 0.66;                              // линия ловли: борт саней
    G.half = Sw * 0.47; G.bad = Sw * 0.335;                // полуширина ловли: хорошее щедро, опасное строго
    G.x0 = Sw * 0.4; G.x1 = w - Sw * 0.4;                  // куда доезжают сани
    G.lo = Math.max(G.x0, (w - field) / 2 + Sw * 0.4); G.hi = w - G.lo; // где падают предметы
    G.vmax = U * 1.8; G.amax = U * 11;
    return G;
  }

  /* ---------- расписание ----------
     p – где стоят сани идеального возницы в момент ловли. Хорошее падает рядом с p,
     опасное – не ближе clear к любому пути между соседними p: всё можно поймать или обойти. */
  function plan(G, rnd, t0, p0) {
    const good = [], out = [], range = G.hi - G.lo, clear = G.bad + G.half * 0.62;
    const R = function (a, b) { return a + (b - a) * rnd(); };
    let t = t0, p = clamp(p0, G.lo, G.hi), dir = rnd() < 0.5 ? -1 : 1, last = '', stars = [14.5, 33].filter(function (s) { return s > t0 + 1; });
    for (;;) {
      const g = clamp(t / TIME, 0, 1), dt = lerp(1.14, 0.6, Math.pow(g, 0.9));
      t += dt; if (t > TIME - 0.35) break;
      const far = Math.min(G.vmax * (dt - 0.2) * lerp(0.42, 0.82, g), range * lerp(0.38, 0.74, g));
      if (rnd() < 0.42) dir = -dir;
      const step = rnd() < 0.2 ? R(0, 0.25) * far : R(0.35, 1) * far;
      let n = p + dir * step; if (n < G.lo || n > G.hi) { dir = -dir; n = p + dir * step; }
      p = clamp(n, G.lo, G.hi);
      let k; do { k = rnd() < 0.42 ? GIFTS[Math.floor(rnd() * 5)] : SMALL[Math.floor(rnd() * 5)]; } while (k === last);
      last = k;
      if (stars.length && t > stars[0]) { stars.shift(); k = 'star'; }
      const T = lerp(3.1, 1.95, g), para = k !== 'star' && rnd() < 0.5;
      good.push({ k: k, t: t, p: p, x: clamp(p + R(-0.4, 0.4) * G.half, G.lo - G.half * 0.3, G.hi + G.half * 0.3), T: para ? T * 1.18 : T, para: para });
    }
    // пара рядом: два предмета в одни сани
    good.slice().forEach(function (a, i) {
      out.push(a);
      if (a.k !== 'star' && i > 5 && rnd() < 0.16) { const s = a.x > a.p ? -1 : 1; const x = a.p + s * G.half * 0.62; if (Math.abs(x - a.x) > G.U * 0.12) out.push({ k: SMALL[Math.floor(rnd() * 5)], t: a.t + 0.05, p: a.p, x: x, T: a.T * 0.94, para: false }); }
    });
    // опасное
    good.forEach(function (a, i) {
      const b = good[i + 1] || a, g = a.t / TIME; if (a.t < 5) return;
      const many = rnd() < lerp(0.3, 0.72, g) ? (g > 0.55 && rnd() < 0.3 ? 2 : 1) : 0;
      let side = rnd() < 0.5 ? -1 : 1;
      for (let j = 0; j < many; j++, side = -side) {
        const mid = many === 1 && rnd() < 0.45, t = mid ? (a.t + b.t) / 2 : a.t;
        const l = (mid ? Math.min(a.p, b.p) : a.p) - clear, r = (mid ? Math.max(a.p, b.p) : a.p) + clear;
        const near = rnd() < 0.62 ? R(0, 0.45) * G.half : R(0, 1) * range;
        let x = side < 0 ? l - near : r + near;
        if (x < G.lo - 6 || x > G.hi + 6) x = side < 0 ? Math.max(G.lo - 6, Math.min(l, x)) : Math.min(G.hi + 6, Math.max(r, x));
        if (x > l + 0.5 && x < r - 0.5) { side = -side; x = side < 0 ? l - R(0, 0.3) * G.half : r + R(0, 0.3) * G.half; if (x < G.lo - 6 || x > G.hi + 6) continue; }
        if (out.some(function (o) { return Math.abs(o.t - t) < 0.3 && Math.abs(o.x - x) < G.U * 0.13; })) continue;
        const k = BAD[Math.floor(rnd() * 3)], T = lerp(3.0, 1.95, g) * (k === 'bad_icicle' ? 0.8 : 1);
        out.push({ k: k, t: t, p: null, x: x, T: T, para: false });
      }
    });
    out.sort(function (a, b) { return (a.t - a.T) - (b.t - b.T); });
    out.path = good;
    return out;
  }

  /* ---------- мир: только числа ---------- */
  function World(G, seed, on) {
    const rnd = rng(seed), W = {
      G: G, t: 0, x: G.w / 2, v: 0, a: 0, tx: G.w / 2, key: 0, items: [], score: 0, caught: 0, missed: 0, hits: 0, stars: 0,
      streak: 0, best: 0, mult: 1, bells: BELLS, gold: 0, inv: 0, over: false, why: ''
    };
    on = on || function () {};
    let list = plan(G, rnd, 1.5, W.x), i = 0; W.plan = list;
    function level() { return W.streak >= LEVELS[2] ? 3 : W.streak >= LEVELS[1] ? 2 : 1; }
    function add(o) { W.items.push({ k: o.k, x: o.x, t: o.t, T: o.T, para: o.para, bonus: !!o.bonus, ph: rnd() * TAU, sp: rnd() < 0.5 ? -1 : 1, st: 0 }); }
    W.to = function (x) { W.tx = clamp(x, G.x0, G.x1); };
    // сани на пружине тянутся к пальцу
    W.move = function (dt) {
      const n = Math.max(1, Math.ceil(dt * 120)), d = dt / n; let a = 0;
      for (let q = 0; q < n; q++) {
        if (W.key) W.tx = clamp(W.x + W.key * G.U * 0.42, G.x0, G.x1);
        a = clamp((W.tx - W.x) * 115 - W.v * 17.5, -G.amax, G.amax);
        W.v = clamp(W.v + a * d, -G.vmax, G.vmax); W.x += W.v * d;
        if (W.x < G.x0) { W.x = G.x0; W.v = Math.max(0, W.v); } else if (W.x > G.x1) { W.x = G.x1; W.v = Math.min(0, W.v); }
      }
      W.a = a;
    };
    W.fall = function (dt) {
      if (W.over) return;
      W.t += dt; W.inv = Math.max(0, W.inv - dt);
      if (W.gold > 0) { W.gold -= dt; if (W.gold <= 0) { W.gold = 0; on('goldend'); } }
      while (i < list.length && list[i].t - list[i].T <= W.t) {
        const o = list[i++]; add(o); const it = W.items[W.items.length - 1];
        if (W.gold > 0 && o.k !== 'star') gild(it);
      }
      for (let q = 0; q < W.items.length; q++) {
        const o = W.items[q], late = W.t - o.t; if (o.st) continue;
        const dx = Math.abs(o.x - W.x);
        if (isBad(o.k)) {
          if (late >= 0 && late < 0.07 && dx < G.bad && !W.inv) { o.st = 1; hit(o); if (W.over) return; }
          else if (late >= 0.07) { o.st = 2; on('pass', o); }
        } else if (late >= -0.03 && dx < G.half) { o.st = 1; take(o); }
        else if (late > 0.17) { o.st = 2; if (!o.bonus && !W.gold) { const had = W.mult; W.missed++; W.streak = 0; W.mult = 1; on('miss', o, had); } else on('pass', o); }
      }
      W.items = W.items.filter(function (o) { return !o.st; });
      if (W.t >= TIME) { W.t = TIME; W.over = true; W.why = 'time'; on('over'); }
    };
    function gild(o) { if (isBad(o.k)) o.bonus = true; if (o.k[0] !== 'g') { o.k = GIFTS[Math.floor(rnd() * 5)]; o.turned = 1; } }
    function take(o) {
      W.caught++; W.streak++; if (W.streak > W.best) W.best = W.streak;
      const m = level(), up = m > W.mult; W.mult = m;
      const p = pts(o.k) * m; W.score += p; on('take', o, p);
      if (up) on('level', m);
      if (o.k === 'i_bell' && W.bells < BELLS) { W.bells++; on('bell', o); }      // пойманный бубенец возвращает потерянный
      if (o.k === 'star') {
        W.stars++; W.gold = GOLD;
        W.items.forEach(function (q) { if (!q.st && q.k !== 'star') { const was = q.k; gild(q); if (was !== q.k) on('gild', q); } });
        // сам дождь: подарки вдоль безопасного пути
        const path = list.path; let j = 0;
        for (let tt = W.t + 0.9; tt < Math.min(W.t + GOLD, TIME - 0.4); tt += 0.3) {
          while (j < path.length - 1 && path[j + 1].t < tt) j++;
          const a = path[j], b = path[j + 1] || a, f = b === a ? 0 : clamp((tt - a.t) / (b.t - a.t), 0, 1);
          const T = Math.min(1.7, tt - W.t), n = { k: GIFTS[Math.floor(rnd() * 5)], x: clamp(lerp(a.p, b.p, f) + (rnd() * 2 - 1) * G.half * 1.5, G.lo, G.hi), t: tt, T: T, bonus: true, late: tt - T };
          let q = i; while (q < list.length && list[q].t - list[q].T < n.late) q++;
          list.splice(q, 0, n);
        }
        on('gold');
      }
    }
    function hit(o) {
      W.hits++; W.bells--; W.streak = 0; const had = W.mult; W.mult = 1; W.inv = 0.9; on('hit', o, had);
      if (W.bells <= 0) { W.over = true; W.why = 'bells'; on('over'); }
    }
    // поворот экрана: всё переезжает на новое поле, расписание строится заново с этого места
    W.resize = function (N) {
      const f = function (x) { return N.lo + (x - G.lo) / Math.max(1, G.hi - G.lo) * (N.hi - N.lo); };
      W.items.forEach(function (o) { o.x = clamp(f(o.x), N.lo - 6, N.hi + 6); o.bonus = true; });
      W.x = clamp(f(W.x), N.x0, N.x1); W.tx = W.x; W.v = 0;
      const far = W.items.reduce(function (m, o) { return Math.max(m, o.t); }, W.t);
      G = W.G = N; list = W.plan = plan(G, rnd, W.t ? far : 1.5, W.x); i = 0;
      if (W.t) while (i < list.length && list[i].t - list[i].T < W.t) { list[i].T = Math.max(1.2, list[i].t - W.t); if (list[i].t - W.t < 1.2) list.splice(i, 1); else i++; }
      i = 0; list.sort(function (a, b) { return (a.t - a.T) - (b.t - b.T); });
    };
    return W;
  }

  /* ---------- звания ---------- */
  const RANKS = [
    { from: 0, art: 'horse_bow', title: 'Trainee Driver', text: 'The presents fell by themselves, and you tried not to get in their way. The Horse says she started out the same.' },
    { from: 80, art: 'horse_wave', title: 'Trusty Coachman', text: 'The sleigh is in one piece and almost all the presents are there. As for the missing mandarin, nobody was counting.' },
    { from: 190, art: 'goat_joy', title: 'Terror of the Snowdrifts', text: 'The Goat watched that ride from her window and now wants a sleigh too. You’ll have to share.' },
    { from: 330, art: 'sleigh_full', title: 'Santa’s Right Hand', text: 'His left one is busy with the sack, so you’re right on time. Don’t tell the reindeer just yet.' }
  ];

  /* ---------- фигуры ---------- */
  // контур горки и внутренний край борта на картинке sleigh_full (685×497); у пустых саней всё ниже на 67
  const HEAP = [[66, 98], [71, 97], [95, 77], [88, 53], [106, 40], [136, 51], [145, 31], [167, 27], [175, 36], [176, 46], [201, 51], [208, 43], [230, 39], [230, 22], [244, 8], [257, 11], [269, 29], [283, 29], [296, 14], [312, 12], [322, 27], [321, 46], [343, 52], [344, 79], [358, 80], [369, 91], [393, 84], [401, 90], [403, 101], [435, 95], [453, 118], [462, 118], [475, 108], [494, 109], [500, 119], [497, 138], [515, 147], [513, 173], [452, 184], [424, 196], [412, 222], [405, 262], [388, 290], [368, 304], [320, 308], [290, 298], [262, 274], [246, 246], [238, 218], [214, 190], [160, 176], [118, 158], [88, 126]];
  const RIM = [[30, 100], [62, 100], [88, 126], [118, 158], [160, 176], [214, 190], [238, 218], [246, 246], [262, 274], [290, 298], [320, 308], [368, 304], [388, 290], [405, 262], [412, 222], [424, 196], [440, 184], [462, 180], [530, 168]];
  const SLOTS = [[300, 252, 14], [352, 262, -10], [250, 214, -18], [385, 206, 16], [205, 168, 10], [318, 214, -4], [150, 142, -12], [270, 184, 8]]; // где лежат последние пойманные, пока сани пусты
  const RISE = [[300, 4, 0], [362, 66, 0], [245, 10, 0], [440, 92, 0], [160, 22, 0], [330, 26, 0], [205, 34, 0], [275, -34, 0]];             // и где – на полной горке

  const mk = function (w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const g2 = function (cv) { const c = cv.getContext('2d'); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; return c; };
  // заранее уменьшенная фигура с ореолом
  function sprite(img, w, dpr, halo, blur) {
    const h = w * img.naturalHeight / img.naturalWidth, p = halo ? blur * 1.7 : 1, cv = mk((w + p * 2) * dpr, (h + p * 2) * dpr), c = g2(cv);
    if (halo) { c.shadowColor = halo; c.shadowBlur = blur * dpr; c.drawImage(img, p * dpr, p * dpr, w * dpr, h * dpr); c.drawImage(img, p * dpr, p * dpr, w * dpr, h * dpr); c.shadowColor = 'transparent'; }
    c.drawImage(img, p * dpr, p * dpr, w * dpr, h * dpr);
    return { cv: cv, w: w, h: h, W: w + p * 2, H: h + p * 2 };
  }
  // подпруга с кольцом: к нему привязаны постромки
  function girth(c, x0, y0, x1, y1, bend) {
    const mx = (x0 + x1) / 2 + bend, my = (y0 + y1) / 2, path = function () { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx, my, x1, y1); };
    c.lineCap = 'butt'; c.strokeStyle = 'rgba(40,16,6,.35)'; c.lineWidth = 30; path(); c.stroke(); c.strokeStyle = '#5d3720'; c.lineWidth = 23; path(); c.stroke(); c.strokeStyle = '#85522f'; c.lineWidth = 15; path(); c.stroke();
    c.strokeStyle = 'rgba(246,223,166,.75)'; c.lineWidth = 2; c.setLineDash([7, 6]); c.save(); c.translate(-8, 0); path(); c.stroke(); c.translate(16, 0); path(); c.stroke(); c.restore(); c.setLineDash([]);
    const rx = (x0 + 2 * mx + x1) / 4, ry = (y0 + 2 * my + y1) / 4; c.strokeStyle = '#7d551c'; c.lineWidth = 11; c.beginPath(); c.arc(rx, ry, 15, 0, TAU); c.stroke(); c.strokeStyle = '#e2b25a'; c.lineWidth = 7; c.beginPath(); c.arc(rx, ry, 15, 0, TAU); c.stroke();
    return [rx, ry];
  }
  // скачка из одной фигуры (721×578): ноги, хвост и конец шарфа качаются отдельно, корпус целый
  const HW = 721, HH = 578, HOOF = 564;
  function gallop(img, w, dpr, n) {
    const P = 90, Y = 438, t = mk(HW + P * 2, HH + P * 2), c = g2(t), k = w / HW * dpr, out = [];
    function part(x, y, pw, ph, a, b, s, d, e, f) { c.setTransform(a, b, s, d, e + P, f + P); c.drawImage(img, x, y, pw, ph, x, y, pw, ph); }
    function leg(x0, x1, s, q) { part(x0, Y - 2, x1 - x0, HH - Y + 2, 1, 0, s, q, -s * Y, Y * (1 - q)); }
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU, kt = 0.17 * Math.sin(a + 0.6) + 0.03, ks = 0.2 * Math.sin(a * 2 + 1) - 0.04;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, t.width, t.height);
      leg(266, 402, -0.12 + 0.36 * Math.sin(a + 0.8), 0.94 + 0.07 * Math.cos(a + 0.8));
      leg(533, HW, -0.16 + 0.36 * Math.sin(a + 3.8), 0.94 + 0.08 * Math.cos(a + 3.8));
      leg(0, 266, 0.2 + 0.4 * Math.sin(a), 0.94 + 0.07 * Math.cos(a));
      leg(402, 533, 0.1 + 0.38 * Math.sin(a + 3.1), 0.94 + 0.08 * Math.cos(a + 3.1));
      part(0, 0, 208, 374, 1, -kt, 0, 1, 0, kt * 207);
      part(0, 372, 208, Y - 372 + 3, 1, 0, 0, 1, 0, 0);
      part(205, 0, 48, Y + 3, 1, 0, 0, 1, 0, 0);
      part(250, 224, 138, Y - 224 + 3, 1, 0, 0, 1, 0, 0);
      part(250, 0, 138, 226, 1, -ks, 0, 1, 0, ks * 387);
      part(386, 0, HW - 386, Y + 3, 1, 0, 0, 1, 0, 0);
      c.setTransform(1, 0, 0, 1, P, P); girth(c, 374, 316, 384, 447, 14);
      const f = mk((HW + P * 2) * k, (HH + P * 2) * k); g2(f).drawImage(t, 0, 0, f.width, f.height); out.push(f);
    }
    out.W = (HW + P * 2) * w / HW; out.H = (HH + P * 2) * w / HW; out.p = P * w / HW;
    return out;
  }
  // стоящая Лошадь (581×642, смотрит влево) с той же подпругой
  function standing(img, w, dpr) { const t = mk(581, 642), c = g2(t); c.drawImage(img, 0, 0); girth(c, 392, 266, 388, 456, -16); const h = w * 642 / 581, cv = mk((w + 2) * dpr, (h + 2) * dpr); g2(cv).drawImage(t, dpr, dpr, w * dpr, h * dpr); return { cv: cv, w: w, h: h, W: w + 2, H: h + 2 }; }
  // салфетка-парашют: купол из ткани с каймой и четырьмя нитками
  function napkin(w, dpr, kind) {
    const h = w * 0.62, H = h + w * 0.5, cv = mk((w + 8) * dpr, (H + 6) * dpr), c = g2(cv); c.scale(dpr, dpr); c.translate(4, 4);
    const pal = [['#fbf3e4', '#c9532d', '#e9d6b4'], ['#f7e3cf', '#b8432a', '#e2b48f'], ['#e9f0e6', '#2f7a58', '#bcd0bf']][kind];
    c.strokeStyle = 'rgba(251,243,228,.8)'; c.lineWidth = Math.max(0.8, w * 0.012);
    [0.03, 0.34, 0.66, 0.97].forEach(function (q) { c.beginPath(); c.moveTo(w * q, h * (q < 0.1 || q > 0.9 ? 0.86 : 0.98)); c.quadraticCurveTo(w * (q * 0.7 + 0.15), H * 0.84, w * 0.5, H); c.stroke(); });
    const dome = function () { c.beginPath(); c.moveTo(0, h * 0.86); c.bezierCurveTo(w * 0.04, h * 0.2, w * 0.28, 0, w * 0.5, 0); c.bezierCurveTo(w * 0.72, 0, w * 0.96, h * 0.2, w, h * 0.86); c.quadraticCurveTo(w * 0.83, h * 0.74, w * 0.67, h * 0.98); c.quadraticCurveTo(w * 0.5, h * 0.8, w * 0.33, h * 0.98); c.quadraticCurveTo(w * 0.17, h * 0.74, 0, h * 0.86); c.closePath(); };
    dome(); c.fillStyle = pal[0]; c.fill(); c.save(); dome(); c.clip();
    c.fillStyle = pal[1];
    if (kind === 1) { c.globalAlpha = 0.34; for (let i = 0; i < 9; i += 2) { c.fillRect(w * i / 9, 0, w / 9, h); c.fillRect(0, h * i / 7, w, h / 7); } c.globalAlpha = 1; }
    else for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(w * (0.12 + i * 0.19 + (j % 2) * 0.095), h * (0.14 + j * 0.19), w * 0.021, 0, TAU); c.fill(); }
    c.strokeStyle = pal[1]; c.lineWidth = w * 0.1; dome(); c.globalAlpha = 0.9; c.beginPath(); c.moveTo(0, h * 0.86); c.quadraticCurveTo(w * 0.17, h * 0.74, w * 0.33, h * 0.98); c.quadraticCurveTo(w * 0.5, h * 0.8, w * 0.67, h * 0.98); c.quadraticCurveTo(w * 0.83, h * 0.74, w, h * 0.86); c.stroke(); c.globalAlpha = 1;
    // складки
    const s = c.createLinearGradient(0, 0, w, 0); s.addColorStop(0, 'rgba(60,30,10,.34)'); s.addColorStop(0.2, 'rgba(255,255,255,.12)'); s.addColorStop(0.34, 'rgba(60,30,10,.16)'); s.addColorStop(0.5, 'rgba(255,255,255,.32)'); s.addColorStop(0.67, 'rgba(60,30,10,.16)'); s.addColorStop(0.82, 'rgba(255,255,255,.08)'); s.addColorStop(1, 'rgba(60,30,10,.4)');
    c.fillStyle = s; c.fillRect(0, 0, w, h); c.restore();
    return { cv: cv, w: w + 8, h: H + 6, H: H };
  }
  function dot(r, dpr, stops) { const cv = mk(r * 2 * dpr, r * 2 * dpr), c = g2(cv), g = c.createRadialGradient(r * dpr, r * dpr, 0, r * dpr, r * dpr, r * dpr); stops.forEach(function (s) { g.addColorStop(s[0], s[1]); }); c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height); return cv; }

  /* ---------- задник: стена, дальние огни, городок, снежная полка ---------- */
  function backdrop(cv, I, G, dpr) {
    const w = G.w, h = G.h, U = G.U, yG = G.yG; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const c = g2(cv); c.scale(dpr, dpr);
    const wall = c.createRadialGradient(w / 2, h * 0.42, 0, w / 2, h * 0.42, Math.max(w, h) * 0.78);
    wall.addColorStop(0, '#1d6349'); wall.addColorStop(0.5, '#114431'); wall.addColorStop(1, '#08251a'); c.fillStyle = wall; c.fillRect(0, 0, w, h);
    // ворс стены
    const tile = mk(180, 180), tc = tile.getContext('2d'), rr = rng(7);
    for (let i = 0; i < 900; i++) { const a = rr() * TAU, l = 3 + rr() * 9, x = rr() * 180, y = rr() * 180; tc.strokeStyle = rr() < 0.5 ? 'rgba(255,255,255,.028)' : 'rgba(0,0,0,.06)'; tc.lineWidth = 0.8; tc.beginPath(); tc.moveTo(x, y); tc.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); tc.stroke(); }
    c.fillStyle = c.createPattern(tile, 'repeat'); c.fillRect(0, 0, w, h);

    const sh = Math.max(w * 1.22, U * 2.2) / 2400, yT = yG - U * 0.165, yF = yT - U * 0.09;
    G.yT = yT; G.sh = sh;
    // снежный холм из той же полки: берём только снег, без доски
    function hill(y, k, flip, tint, off, to) {
      const ww = 2060 * k, hh = Math.max(172 * k, (to || 0) - y + 58 * k), o = mk(ww * dpr, hh * dpr), oc = g2(o);
      if (flip) { oc.translate(o.width, 0); oc.scale(-1, 1); }
      oc.drawImage(I.shelf, 170, 0, 2060, 172, 0, 0, o.width, o.height);
      if (tint) { oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-atop'; oc.fillStyle = tint; oc.fillRect(0, 0, o.width, o.height); }
      c.drawImage(o, (w - ww) / 2 + off, y - 58 * k, ww, hh);
    }
    const glow = dot(40, 1, [[0, 'rgba(255,214,130,.95)'], [0.18, 'rgba(255,190,95,.55)'], [1, 'rgba(255,170,70,0)']]);
    const small = Math.max(w * 1.34, U * 1.7) / 2060;
    hill(yF - U * 0.05, small, true, 'rgba(24,82,62,.62)', w * 0.06, yT + U * 0.02);
    const n = Math.round(9 + w / U * 9);
    // дальняя деревня – огоньки и крошечные крыши
    const far = ['b_house', 'b_tower', 'b_cinema', 'tree_1', 'tree_3'];
    for (let i = 0; i < n; i++) {
      const x = w * (i + 0.2 + rr() * 0.6) / n, name = far[i % 5], im = I[name], fw = U * (name[0] === 't' ? 0.045 : 0.07) * (0.8 + rr() * 0.4), fh = fw * im.naturalHeight / im.naturalWidth;
      const o = mk(fw * 1.4, fh * 1.4), oc = g2(o); oc.drawImage(im, 0, 0, o.width, o.height); oc.globalCompositeOperation = 'source-atop'; oc.fillStyle = 'rgba(16,66,49,.42)'; oc.fillRect(0, 0, o.width, o.height);
      const y = yF - U * 0.028 + rr() * U * 0.02; c.drawImage(o, x - fw / 2, y - fh, fw, fh);
    }
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < n * 2; i++) { const s = U * (0.018 + rr() * 0.04); c.globalAlpha = 0.35 + rr() * 0.5; c.drawImage(glow, w * rr() - s / 2, yF - U * (0.02 + rr() * 0.075) - s / 2, s, s); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    const mist = c.createLinearGradient(0, yF - U * 0.16, 0, yT); mist.addColorStop(0, 'rgba(120,190,160,0)'); mist.addColorStop(1, 'rgba(120,190,160,.2)'); c.fillStyle = mist; c.fillRect(0, yF - U * 0.16, w, yT - yF + U * 0.16);

    hill(yT - U * 0.03, small * 1.1, false, 'rgba(120,160,150,.22)', -w * 0.03, yG - 20 * sh);
    // городок
    const wide = w / U > 1.35, T = [];
    const put = function (name, x, wu, dy, tint) { T.push({ n: name, x: x * w, w: wu * U, y: yT + (dy || 0) * U, tint: tint == null ? 0.16 : tint }); };
    if (wide) { put('tree_1', 0.03, 0.15, -0.012); put('tree_3', 0.1, 0.12, 0.004); put('tree_2', 0.335, 0.14, -0.01); put('tree_1', 0.4, 0.115, 0.004); put('tree_3', 0.605, 0.12, 0); put('tree_2', 0.665, 0.145, -0.008); put('tree_3', 0.91, 0.12, 0.002); put('tree_1', 0.975, 0.16, -0.01); put('b_house', 0.215, 0.29, 0.012); put('b_tower', 0.5, 0.25, 0.008); put('b_cinema', 0.79, 0.31, 0.012); put('p_lamp', 0.375, 0.045, 0.03); put('p_lamp', 0.645, 0.045, 0.03); }
    else { put('tree_1', 0.0, 0.14, -0.01); put('tree_2', 0.345, 0.125, -0.012); put('tree_3', 0.665, 0.12, -0.01); put('tree_1', 1.0, 0.14, -0.008); put('b_tower', 0.5, 0.235, -0.002); put('b_house', 0.185, 0.275, 0.012); put('b_cinema', 0.82, 0.29, 0.012); }
    T.forEach(function (t) {
      const im = I[t.n], th = t.w * im.naturalHeight / im.naturalWidth, o = mk(t.w * dpr, th * dpr), oc = g2(o);
      oc.drawImage(im, 0, 0, o.width, o.height); oc.globalCompositeOperation = 'source-atop'; const sg = oc.createLinearGradient(0, 0, 0, o.height); sg.addColorStop(0, 'rgba(15,61,44,' + t.tint * 0.6 + ')'); sg.addColorStop(1, 'rgba(15,61,44,' + t.tint * 1.5 + ')'); oc.fillStyle = sg; oc.fillRect(0, 0, o.width, o.height);
      c.save(); c.translate(t.x, t.y - U * 0.006); c.scale(1, 0.16); const s = c.createRadialGradient(0, 0, 0, 0, 0, t.w * 0.62); s.addColorStop(0, 'rgba(20,52,44,.5)'); s.addColorStop(1, 'rgba(20,52,44,0)'); c.fillStyle = s; c.fillRect(-t.w, -t.w, t.w * 2, t.w * 2); c.restore();
      c.drawImage(o, t.x - t.w / 2, t.y - th, t.w, th);
      if (t.n[0] === 'b') { c.save(); c.globalCompositeOperation = 'soft-light'; c.translate(t.x, t.y + U * 0.02); c.scale(1, 0.24); const g = c.createRadialGradient(0, 0, 0, 0, 0, t.w * 0.75); g.addColorStop(0, 'rgba(255,180,80,.95)'); g.addColorStop(1, 'rgba(255,180,80,0)'); c.fillStyle = g; c.fillRect(-t.w, -t.w, t.w * 2, t.w * 2); c.restore(); }
      if (t.n === 'b_house') G.smoke = { x: t.x + t.w * 0.155, y: t.y - th * 0.97 };
    });
    G.goat = { x: wide ? w * 0.318 : w * 0.348, y: yT + U * 0.022 };

    // полка: на ней едет упряжка
    const sw = 2400 * sh, sy = yG - 122 * sh, sx = (w - sw) / 2;
    c.save(); c.shadowColor = 'rgba(3,18,12,.55)'; c.shadowBlur = 30 * dpr; c.shadowOffsetY = 14 * dpr;
    if (sx + 282 * sh < -20) [0.1, 0.9].forEach(function (q, i) { const kb = U * 0.2 / 185; c.drawImage(I.shelf, i ? 1935 : 280, 284, 185, 276, w * q - 92 * kb, sy + 268 * sh, 185 * kb, 276 * kb); });
    c.drawImage(I.shelf, sx, sy, sw, 561 * sh); c.restore();
    // мягкая тень городка на снегу полки
    const sg = c.createLinearGradient(0, sy + 10 * sh, 0, yG); sg.addColorStop(0, 'rgba(70,110,104,.2)'); sg.addColorStop(1, 'rgba(70,110,104,0)');
    const o = mk(w * dpr, 190 * sh * dpr), oc = g2(o); oc.drawImage(I.shelf, sx * dpr, 0, sw * dpr, 561 * sh * dpr); oc.globalCompositeOperation = 'source-in'; oc.translate(0, 0); const sg2 = oc.createLinearGradient(0, 0, 0, 122 * sh * dpr); sg2.addColorStop(0, 'rgba(52,96,88,.26)'); sg2.addColorStop(1, 'rgba(52,96,88,0)'); oc.fillStyle = sg2; oc.fillRect(0, 0, o.width, o.height); c.drawImage(o, 0, sy, w, 190 * sh);

    // гирлянда под потолком
    G.bulbs = [];
    if (h > 430) {
      const span = w > 700 ? 3 : 2, y0 = w > 700 ? 26 : 74, sag = w > 700 ? 62 : 26; c.strokeStyle = '#06180f'; c.lineWidth = 2;
      for (let s = 0; s < span; s++) {
        const a = w * s / span, b = w * (s + 1) / span; c.beginPath(); c.moveTo(a, y0); c.quadraticCurveTo((a + b) / 2, y0 + sag * 2, b, y0); c.stroke();
        const m = Math.max(4, Math.round((b - a) / 62)); for (let i = 0; i < m; i++) { const f = (i + 0.5) / m, x = lerp(a, b, f), y = y0 + sag * 2 * 2 * f * (1 - f); G.bulbs.push({ x: x, y: y + 9, p: rr() * TAU }); }
      }
      G.bulbs.forEach(function (b) { c.fillStyle = '#06180f'; c.fillRect(b.x - 2.6, b.y - 9, 5.2, 6); c.fillStyle = '#ffd98a'; c.beginPath(); c.ellipse(b.x, b.y + 2, 4.2, 6.4, 0, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(b.x - 1.3, b.y, 1.1, 2.2, 0.3, 0, TAU); c.fill(); });
    }
    return cv;
  }

  /* ---------- занятие ---------- */
  const WATCH = '<svg class="sani-watch" viewBox="0 0 40 40" aria-hidden="true"><path d="M17 3h6v3h-6z" fill="#a8683a"/><circle cx="20" cy="22" r="15" fill="#fffaf0" stroke="#e6d3ad" stroke-width="4"/><circle class="sani-arc" cx="20" cy="22" r="15" fill="none" stroke="#c9532d" stroke-width="4" stroke-linecap="round" pathLength="100" stroke-dasharray="100 100" transform="rotate(-90 20 22)"/><path class="sani-hand" d="M20 22V13" stroke="#14372a" stroke-width="2.6" stroke-linecap="round"/><circle cx="20" cy="22" r="2.4" fill="#14372a"/></svg>';
  const NAMES = GIFTS.concat(SMALL, BAD, ['star', 'horse_run', 'horse_stand', 'sleigh_empty', 'sleigh_full', 'shelf', 'b_house', 'b_tower', 'b_cinema', 'tree_1', 'tree_2', 'tree_3', 'p_lamp', 'goat_wave', 'goat_joy']);

  NY.scene('sani', {
    title: 'The Horse’s Sleigh',
    open: function (root) {
      let dead = false, state = 'load', W = null, G = null, I = null, C = null, stop = null, S = null, sizeKey = '';
      const lite = document.documentElement.classList.contains('lite');

      /* разметка */
      const bg = el('canvas.sani-cv', { 'aria-hidden': 'true' }), glow = el('div.sani-glow', { 'aria-hidden': 'true' });
      const cv = el('canvas.sani-cv', { role: 'img', 'aria-label': 'The Horse pulls a sleigh along a snowy shelf while presents fall from above. Controls: finger, mouse or left and right arrows' });
      const field = el('div.sani-field', { tabindex: '-1' }, bg, glow, cv);
      const bScore = el('b', { text: '0' }), bTime = el('b', { text: '0:50' }), mult = el('span.sani-mult', { text: '×2', 'aria-hidden': 'true' });
      const ring = el('span.sani-ring', null, NY.pic('gift_red'), mult);
      const hudScore = el('div.hud.sani-score', null, ring, el('span', null, el('small', { text: 'Score' }), bScore));
      const hudTime = el('div.hud.sani-time', { html: WATCH }, el('span', null, el('small', { text: 'Time' }), bTime));
      const bells = [0, 1, 2].map(function () { return el('span.sani-bell', null, NY.pic('i_bell')); });
      const hudBells = el('div.hud.sani-bells', { role: 'img', 'aria-label': 'Bells: 3 of 3' }, bells);
      const hud = el('div.sani-hud', null, hudScore, hudTime, hudBells);
      const say = el('div.sani-say', { 'aria-hidden': 'true' }), count = el('div.sani-count', { 'aria-hidden': 'true' }), live = el('div.sr', { 'aria-live': 'polite' });
      const HAND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11.5V5.2a1.7 1.7 0 0 1 3.4 0v5m0-.7a1.6 1.6 0 0 1 3.2 0v1.2m0-.2a1.5 1.5 0 0 1 3 0v4.2c0 3.6-2.2 6-5.7 6-2.6 0-4-1-5.3-3.1l-2.4-4c-.9-1.6 1.1-2.9 2.3-1.6l1.5 1.7"/></svg>';
      const hint = el('div.pill.sani-hint', { html: (NY.touch ? HAND : '<kbd>←</kbd><kbd>→</kbd>') + '<span>' + (NY.touch ? 'Slide your finger left and right' : 'Arrow keys or mouse') + '</span>' });
      field.append(hint); root.append(field, hud, say, count, live);

      /* ---------- картинка ---------- */
      const V = { th: 0, thTo: 0, flipT: 9, run: 0, still: 9, tilt: 0, fill: 0, fillV: 0, shake: 0, jolt: 0, joltV: 0, goat: 0, goatV: 0, beam: 0, puff: 0, breath: 2, track: new Float32Array(90) };
      let stack = 0, lastT = -1, ps = [], hops = [], heap = [], stuck = [], flakes = [], cloths = [], smoke = [];

      function sizes() {
        const w = C.w, h = C.h, key = Math.round(w) + 'x' + Math.round(h) + '@' + C.dpr; if (!w || !h || key === sizeKey) return;
        const old = G; sizeKey = key; G = measure(w, h);
        const d = C.dpr, U = G.U; backdrop(bg, I, G, d);
        S = { item: {}, mini: {} };
        Object.keys(LOOK).forEach(function (n) {
          const wd = LOOK[n].w * U, bad = isBad(n);
          S.item[n] = sprite(I[n], wd, d, n === 'star' ? 'rgba(255,205,100,.95)' : bad ? 'rgba(240,96,52,.75)' : 'rgba(255,226,160,.5)', U * (n === 'star' ? 0.05 : 0.026));
          if (!bad && n !== 'star') S.mini[n] = sprite(I[n], wd * 0.62, d);
        });
        S.star = sprite(I.star, LOOK.star.w * U * 0.62, d); S.mini.star = S.star;
        S.run = gallop(I.horse_run, G.Hw, d, 14);
        S.stand = standing(I.horse_stand, G.Hw * 581 / HW * 0.92, d);
        S.empty = sprite(I.sleigh_empty, G.Sw, d);
        // горка подарков, вырезанная из полных саней
        const k = G.Sw / 684, hv = mk(685 * k * d, 320 * k * d), hc = g2(hv); hc.scale(k * d, k * d); poly(hc, HEAP, 0, 0); hc.clip(); hc.drawImage(I.sleigh_full, 0, 0); S.heap = hv; S.k = k;
        S.cloth = [0, 1, 2].map(function (q) { return napkin(U * 0.2, d, q); });
        S.goatA = sprite(I.goat_wave, U * 0.1, d); S.goatB = sprite(I.goat_joy, U * 0.103, d);
        S.soft = dot(24, 2, [[0, 'rgba(255,255,255,.95)'], [0.5, 'rgba(255,255,255,.55)'], [1, 'rgba(255,255,255,0)']]);
        S.smoke = dot(30, 1, [[0, 'rgba(226,238,232,.5)'], [0.5, 'rgba(226,238,232,.2)'], [1, 'rgba(226,238,232,0)']]);
        S.warm = dot(30, 1, [[0, 'rgba(255,222,150,.9)'], [0.25, 'rgba(255,196,100,.4)'], [1, 'rgba(255,180,80,0)']]);
        // луч над санями: ширина зоны ловли
        const bw = G.half * 2.5, bh = U * 0.95, bc = mk(bw * d, bh * d), q = g2(bc); q.scale(d, d);
        const l1 = q.createLinearGradient(0, bh, 0, 0); l1.addColorStop(0, 'rgba(255,232,176,.42)'); l1.addColorStop(0.45, 'rgba(255,232,176,.13)'); l1.addColorStop(1, 'rgba(255,232,176,0)');
        q.fillStyle = l1; q.beginPath(); q.moveTo(bw / 2 - G.half * 0.86, bh); q.lineTo(bw / 2 - G.half * 1.14, 0); q.lineTo(bw / 2 + G.half * 1.14, 0); q.lineTo(bw / 2 + G.half * 0.86, bh); q.fill(); const m1 = q.createLinearGradient(bw / 2 - G.half * 1.16, 0, bw / 2 + G.half * 1.16, 0); m1.addColorStop(0, 'rgba(0,0,0,0)'); m1.addColorStop(0.26, 'rgba(0,0,0,.8)'); m1.addColorStop(0.5, 'rgba(0,0,0,1)'); m1.addColorStop(0.74, 'rgba(0,0,0,.8)'); m1.addColorStop(1, 'rgba(0,0,0,0)'); q.globalCompositeOperation = 'destination-in'; q.fillStyle = m1; q.fillRect(0, 0, bw, bh); S.beam = { cv: bc, w: bw, h: bh };
        flakes = []; const nf = Math.round((lite ? 14 : 30) * clamp(w / 420, 1, 2.2)); for (let i = 0; i < nf; i++) flakes.push({ x: Math.random() * w, y: Math.random() * h, r: NY.rand(1, 2.6), v: NY.rand(18, 46), p: Math.random() * TAU });
        hint.style.top = Math.min(h - 52, G.yG + (G.yT ? 175 * G.sh - 122 * G.sh : 20) + 95 * G.sh * 0.5 - 20 + (h - G.yG > 120 ? 26 : 0)) + 'px';
        if (!W) W = World(G, (Math.random() * 1e9) | 0, event); else { W.resize(G); hops = []; stuck = []; ps = []; }
        if (old && Math.abs(old.w - G.w) > 40 && (state === 'play' || state === 'count')) pause('The screen turned');
      }
      function poly(c, a, dx, dy) { c.beginPath(); a.forEach(function (p, i) { i ? c.lineTo(p[0] + dx, p[1] + dy) : c.moveTo(p[0] + dx, p[1] + dy); }); c.closePath(); }

      function P(o) { if (ps.length > (lite ? 90 : 220)) ps.shift(); o.l0 = o.l; ps.push(o); }
      function snow(x, y, n, pow, dir) { const U = G.U; for (let i = 0; i < n; i++) P({ k: 0, x: x + NY.rand(-0.03, 0.03) * U, y: y, vx: (dir || 0) * NY.rand(0.1, 0.8) * U * pow + NY.rand(-0.35, 0.35) * U * pow, vy: -NY.rand(0.25, 1.05) * U * pow, g: 2.6 * U, r: (Math.random() < 0.18 ? NY.rand(0.009, 0.015) : NY.rand(0.003, 0.008)) * U, l: NY.rand(0.35, 0.75) }); }
      function sparks(x, y, n, pow, col) { const U = G.U; for (let i = 0; i < n; i++) { const a = NY.rand(0, TAU), v = NY.rand(0.25, 1) * U * pow; P({ k: 1, x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.35 * U * pow, g: 1.1 * U, r: NY.rand(0.009, 0.021) * U, a: a, w: NY.rand(-7, 7), l: NY.rand(0.4, 0.85), c: col || NY.pick(['#f6dfa6', '#e2b25a', '#fff3d0']) }); } }
      function chips(x, y, n, cols, tri) { const U = G.U; for (let i = 0; i < n; i++) { const a = NY.rand(-Math.PI, 0), v = NY.rand(0.3, 1.1) * U; P({ k: tri ? 2 : 3, x: x, y: y, vx: Math.cos(a) * v * 0.8, vy: Math.sin(a) * v, g: 2.8 * U, r: NY.rand(0.01, 0.028) * U, a: a, w: NY.rand(-12, 12), l: NY.rand(0.5, 0.9), c: NY.pick(cols) }); } }
      function text(x, y, t, big, col) { P({ k: 4, x: clamp(x, 34, G.w - 34), y: y, vx: 0, vy: -0.42 * G.U, g: 0.35 * G.U, r: Math.min(big ? 46 : 38, (big ? 0.082 : 0.066) * G.U), l: 0.95, t: t, c: col || '#fff1c9' }); }
      function announce(t, cls) { say.className = 'sani-say'; say.textContent = t; void say.offsetWidth; say.className = 'sani-say is-on' + (cls ? ' ' + cls : ''); }

      /* события мира → отклик */
      function event(n, o, p) {
        const U = G.U, y = o && o.k ? yOf(o) : 0;
        if (n === 'take') {
          NY.audio.play(o.k === 'star' ? 'star' : 'catch');
          const t0 = W.t, s = o.k[0] === 'g' ? 12 : 7; sparks(o.x, G.rim, NY.motion ? s : 4, 0.8);
          if (o.k !== 'star') { stack = t0 - lastT < 0.45 ? (stack + 1) % 4 : 0; lastT = t0; text(o.x, G.rim - U * (0.13 + stack * 0.075), '+' + p, p > 3); }
          if (o.para) cloths.push({ x: o.x, y: y, q: o.sp > 0 ? 0 : o.ph > 3 ? 1 : 2, l: 1.1, l0: 1.1, d: o.sp, a: 0 });
          const face = Math.cos(V.th) >= 0 ? 1 : -1;
          hops.push({ k: o.k, x: (o.x - W.x) * face, y: y - G.yG, t: 0, a: rot(o), s: W.caught });
          V.joltV += U * 0.5; hudBump(hudScore); V.goatV = Math.max(V.goatV, o.k[0] === 'g' ? 0.5 * U : 0);
        } else if (n === 'level') { announce('Combo ×' + o, 'is-gold'); NY.audio.play('match'); mult.textContent = '×' + o; sparks(W.x, G.rim, NY.motion ? 18 : 6, 1.1); V.goatV = 0.9 * U; hudBump(mult); live.textContent = 'Combo, points multiplied by ' + o; }
        else if (n === 'gold') { announce('Star hour', 'is-gold'); glow.classList.add('is-on'); root.classList.add('is-gold'); V.goatV = 1.1 * U; live.textContent = 'Star hour: everything falls as presents'; }
        else if (n === 'goldend') { glow.classList.remove('is-on'); root.classList.remove('is-gold'); }
        else if (n === 'gild') { sparks(o.x, yOf(o), 9, 0.7); }
        else if (n === 'miss') { if (p > 1) { NY.audio.play('land'); text(o.x, G.yG - U * 0.12, 'combo reset', false, '#fbf3e4'); } fallen(o); }
        else if (n === 'pass') fallen(o);
        else if (n === 'hit') {
          NY.audio.play('bad'); if (NY.touch && navigator.vibrate) try { navigator.vibrate(45); } catch (e) { /* не везде есть */ }
          const yy = G.rim - U * 0.02;
          if (o.k === 'bad_icicle') chips(o.x, yy, 16, ['#e8f6ff', '#bfe0f2', '#ffffff', '#9cc7df'], true); else if (o.k === 'bad_coal') { chips(o.x, yy, 9, ['#1d1f22', '#33363b', '#0e0f11']); for (let i = 0; i < 9; i++) P({ k: 5, x: o.x, y: yy, vx: NY.rand(-0.35, 0.35) * U, vy: -NY.rand(0.1, 0.45) * U, g: -0.1 * U, r: NY.rand(0.03, 0.07) * U, l: NY.rand(0.5, 1), c: 'rgba(24,26,28,1)' }); } else chips(o.x, yy, 16, ['#c97a52', '#e9a37d', '#8d4b2c', '#f3c7a6'], true);
          V.shake = 1; V.joltV += U * 1.1; hint.classList.remove('is-on');
          // бубенец отваливается от плашки, пара подарков подпрыгивает
          const b = bells[W.bells]; if (b) b.classList.add('is-off'); hudBump(hudBells); hudBells.setAttribute('aria-label', 'Bells: ' + W.bells + ' of 3');
          if (W.bells) text(W.x, G.rim - U * 0.16, W.bells > 1 ? '−1 bell' : 'one left', false, '#ffd2bd');
          live.textContent = 'Lost a bell, left: ' + W.bells;
        } else if (n === 'bell') {
          const b = bells[W.bells - 1]; if (b) b.classList.remove('is-off'); hudBump(hudBells); hudBells.setAttribute('aria-label', 'Bells: ' + W.bells + ' of 3');
          text(W.x, G.rim - U * 0.3, '+1 bell', false, '#f6dfa6'); NY.audio.play('bell'); live.textContent = 'A bell is back, now you have ' + W.bells;
        } else if (n === 'over') ending();
      }
      function fallen(o) { stuck.push({ k: o.k, x: o.x, y: yOf(o), v: vy(o), a: rot(o), l: 1.5, para: o.para, q: o, down: false }); }
      function hudBump(e) { e.classList.remove('is-bump'); void e.offsetWidth; e.classList.add('is-bump'); }
      function vy(o) { return (G.rim + S.item[o.k].h) / o.T; }
      function yOf(o) { return G.rim - (o.t - W.t) * vy(o) - S.item[o.k].h * 0.25; }
      function xOf(o) { const left = o.t - W.t; return o.para ? o.x + Math.sin(o.ph + W.t * 2.1) * G.U * 0.028 * clamp(left * 1.4, 0, 1) : o.x; }
      function rot(o) {
        const t = W.t; if (o.para) return Math.sin(o.ph + t * 2.1 + 0.7) * 0.13;
        if (o.k === 'bad_icicle') return 0; if (o.k === 'star') return Math.sin(t * 2 + o.ph) * 0.35;
        if (o.k === 'bad_coal') return o.ph + t * 2.4 * o.sp; if (o.k === 'bad_broken') return Math.sin(o.ph + t * 3) * 0.5; if (o.k[0] === 'i') return o.sp * 0.25 + Math.sin(o.ph + t * 2.6) * 0.45;
        return Math.sin(o.ph + t * 2) * 0.22;
      }

      /* ---------- кадр ---------- */
      function tick(dt, t) {
        if (dead || !W || !G) return;
        if (state === 'count') { cT -= dt; if (cT <= 0) nextCount(); }
        if (state !== 'pause' && state !== 'load') W.move(dt);
        if (state === 'play') { W.fall(dt); if (state === 'play') hudTick(); }
        if (state !== 'pause') physics(dt, t);
        draw(t, state === 'pause' ? 0 : dt);
      }
      function physics(dt, t) {
        const U = G.U, v = W.v, sp = Math.abs(v), dir = Math.sign(v);
        // куда смотрит Лошадь: по ходу, а у края разворачивается и тянет сани обратно
        V.flipT += dt; const right = V.thTo === 0, lim = G.w + G.Hw * 0.1, go = W.x + v * 0.12;
        const okR = Math.max(W.x, go) + G.nose <= lim, okL = Math.min(W.x, go) - G.nose >= G.w - lim;
        let want = right;
        if (right && W.x + Math.max(0, v * 0.15) + G.nose > lim) want = false; else if (!right && W.x + Math.min(0, v * 0.15) - G.nose < G.w - lim) want = true;
        else if (V.flipT > 0.42 && sp > U * 0.3) { if (right && dir < 0 && okL) want = false; else if (!right && dir > 0 && okR) want = true; }
        if (want !== right && (V.flipT > 0.2)) { V.thTo = want ? 0 : Math.PI; V.flipT = 0; if (state === 'play' && sp > U * 0.8) snow(W.x, G.yG, NY.motion ? 22 : 4, 0.7, dir); }
        const k = clamp(dt / 0.34, 0, 1) * Math.PI; V.th = V.th < V.thTo ? Math.min(V.thTo, V.th + k) : Math.max(V.thTo, V.th - k);
        // шаг
        V.run += (sp / (U * 0.42) + (sp > U * 0.1 ? 0.7 : 0)) * dt * TAU; V.still = sp > U * 0.1 ? 0 : V.still + dt;
        const face = Math.cos(V.th) >= 0 ? 1 : -1;
        V.tilt = lerp(V.tilt, clamp(W.a * face / G.amax, -1, 1) * (NY.motion ? 0.13 : 0.05), 1 - Math.exp(-dt * 11));
        // подпрыгивание горки: пружина
        V.joltV += (-V.jolt * 420 - V.joltV * 15) * dt; V.jolt += V.joltV * dt; V.jolt = clamp(V.jolt, -0.05 * U, 0.12 * U);
        V.fill = lerp(V.fill, clamp((W.caught - 3) / 24, 0, 1), 1 - Math.exp(-dt * 4)); V.shake = Math.max(0, V.shake - dt * 2.6);
        // Коза на пригорке
        V.goatV -= 4.2 * U * dt; V.goat += V.goatV * dt; if (V.goat < 0) { V.goat = 0; V.goatV = 0; }
        // снег из-под полозьев и копыт
        if (sp > U * 0.22) {
          V.puff += dt * (NY.motion ? sp / U * 46 : sp / U * 9) * (lite ? 0.5 : 1);
          while (V.puff > 1) { V.puff--; const back = -dir, near = Math.random(); if (near < 0.7) snow(W.x + back * G.Sw * NY.rand(0.25, 0.45), G.yG + U * 0.006, 1, 0.34 + sp / G.vmax * 0.42, back); else snow(W.x + face * (G.D + NY.rand(-0.3, 0.35) * G.Hw), G.yG, 1, 0.34, back); }
          const i = Math.floor(W.x / G.w * 90); for (let q = -4; q <= 4; q++) if (V.track[i + q] != null) V.track[i + q] = Math.min(1, V.track[i + q] + dt * 5);
        }
        for (let i = 0; i < 90; i++) V.track[i] *= 1 - 0.28 * dt;
        // пар из ноздрей, когда стоит
        if (V.still > 0.5 && NY.motion) { V.breath -= dt; if (V.breath < 0) { V.breath = 2.4; const nx = W.x + face * (G.D + G.Hw * 0.44), ny = G.yG - G.Hw * 0.46; for (let i = 0; i < 5; i++) P({ k: 5, x: nx, y: ny, vx: face * NY.rand(0.05, 0.16) * U, vy: -NY.rand(0.01, 0.07) * U, g: -0.03 * U, r: NY.rand(0.012, 0.028) * U, l: NY.rand(0.6, 1.1), c: 'rgba(240,248,245,.55)' }); } }
        ps.forEach(function (p) { p.l -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.w) p.a += p.w * dt; if ((p.k === 2 || p.k === 3) && p.y > G.yG + U * 0.02) { p.y = G.yG + U * 0.02; p.vy *= -0.25; p.vx *= 0.6; } });
        ps = ps.filter(function (p) { return p.l > 0 && !(p.k === 0 && p.y > G.yG + U * 0.07); });
        hops.forEach(function (h) { h.t += dt / 0.3; if (h.t >= 1 && !h.done) { h.done = true; V.joltV += U * 0.35; heap.push({ k: h.k, s: h.s, y: 0, v: -U * 0.5, l: 1 }); if (heap.length > SLOTS.length) heap.shift(); } });
        hops = hops.filter(function (h) { return !h.done; });
        heap.forEach(function (h) { h.v += 5 * U * dt; h.y += h.v * dt; if (h.y > 0) { h.y = 0; h.v = h.v > U * 0.25 ? -h.v * 0.38 : 0; } });
        stuck.forEach(function (s) {
          if (!s.down) { s.y += s.v * dt; const gy = G.yG + U * 0.03 - S.item[s.k].h * (s.k === 'bad_icicle' ? 0.3 : 0.34); if (s.y >= gy) { s.y = gy; s.down = true; snow(s.x, G.yG + U * 0.02, NY.motion ? 16 : 4, 0.55); if (s.para) cloths.push({ x: s.x, y: s.y, q: s.q.sp > 0 ? 0 : s.q.ph > 3 ? 1 : 2, l: 1.1, l0: 1.1, d: s.q.sp, a: 0 }); } } else s.l -= dt;
        }); stuck = stuck.filter(function (s) { return s.l > 0; });
        cloths.forEach(function (c) { c.l -= dt; c.y -= U * 0.16 * dt; c.x += c.d * U * (0.16 + 0.1 * Math.sin(c.l * 9)) * dt; c.a += c.d * dt * 0.9; }); cloths = cloths.filter(function (c) { return c.l > 0; });
        if (NY.motion) {
          flakes.forEach(function (f) { f.y += f.v * dt; f.x += Math.sin(t * 0.7 + f.p) * 9 * dt; if (f.y > G.yG + 20) { f.y = -6; f.x = Math.random() * G.w; } });
          if (W.gold > 0 && state === 'play' && Math.random() < dt * (lite ? 14 : 34)) P({ k: 6, x: Math.random() * G.w, y: -10, vx: 0, vy: NY.rand(1.2, 2) * U, g: 0, r: NY.rand(0.006, 0.013) * U, l: 1.6, c: '#ffe09a' });
          W.items.forEach(function (o) { if (o.k === 'star' && Math.random() < dt * 26) P({ k: 1, x: o.x + NY.rand(-0.03, 0.03) * U, y: yOf(o) - U * 0.04, vx: NY.rand(-0.06, 0.06) * U, vy: -NY.rand(0, 0.1) * U, g: 0, r: NY.rand(0.006, 0.014) * U, a: 0, w: 4, l: 0.7, c: '#ffe09a' }); });
        }
      }

      function img(c, s, x, y, a, sx, sy) { c.save(); c.translate(x, y); if (a) c.rotate(a); if (sx != null) c.scale(sx, sy == null ? sx : sy); c.drawImage(s.cv, -s.W / 2, -s.H / 2, s.W, s.H); c.restore(); }
      function shade(c, x, y, rx, ry, a, col) { c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(rx, ry); c.fillStyle = col || shadeG; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); }
      let shadeG = null, badG = null;

      function draw(t, dt) {
        const c = C.ctx, U = G.U, yG = G.yG; c.setTransform(C.dpr, 0, 0, C.dpr, 0, 0); c.clearRect(0, 0, C.w, C.h); c.imageSmoothingQuality = 'high';
        if (!shadeG) { shadeG = c.createRadialGradient(0, 0, 0, 0, 0, 1); shadeG.addColorStop(0, 'rgba(22,48,44,.85)'); shadeG.addColorStop(0.55, 'rgba(22,48,44,.5)'); shadeG.addColorStop(1, 'rgba(22,48,44,0)'); badG = c.createRadialGradient(0, 0, 0, 0, 0, 1); badG.addColorStop(0, 'rgba(150,36,10,.95)'); badG.addColorStop(0.6, 'rgba(168,48,18,.55)'); badG.addColorStop(1, 'rgba(168,48,18,0)'); }
        c.save();
        if (V.shake > 0 && NY.motion) c.translate(Math.sin(t * 71) * V.shake * U * 0.012, Math.cos(t * 63) * V.shake * U * 0.008);
        // лампочки и дым
        c.globalCompositeOperation = 'lighter';
        (G.bulbs || []).forEach(function (b) { const a = NY.motion ? 0.55 + 0.35 * Math.sin(t * 1.7 + b.p) : 0.7, s = W.gold > 0 ? 52 : 38; c.globalAlpha = a; c.drawImage(S.warm, b.x - s / 2, b.y - s / 2, s, s); });
        c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
        if (G.smoke && NY.motion) for (let i = 0; i < 5; i++) { const f = (t * 0.16 + i / 5) % 1, s = U * (0.03 + f * 0.09); c.globalAlpha = Math.sin(f * Math.PI) * 0.75; c.drawImage(S.smoke, G.smoke.x + Math.sin(f * 5 + 1) * U * 0.02 + f * U * 0.03 - s / 2, G.smoke.y - f * U * 0.19 - s / 2, s, s); }
        c.globalAlpha = 1;
        // Коза
        const gs = V.goat > U * 0.004 ? S.goatB : S.goatA; shade(c, G.goat.x, G.goat.y, U * 0.045, U * 0.011, 0.4);
        img(c, gs, G.goat.x, G.goat.y - gs.h / 2 - V.goat, V.goat ? Math.sin(t * 14) * 0.05 : NY.motion ? Math.sin(t * 2.2) * 0.025 : 0);
        if (NY.motion) { c.fillStyle = '#f4faf6'; flakes.forEach(function (f) { c.globalAlpha = 0.28 + f.r * 0.16; c.beginPath(); c.arc(f.x, f.y, f.r, 0, TAU); c.fill(); }); c.globalAlpha = 1; }
        // колея
        const bw = G.w / 90; c.fillStyle = '#7fa1a8';
        for (let i = 0; i < 90; i++) { const a = V.track[i]; if (a > 0.03) { const x0 = Math.round(i * bw * C.dpr) / C.dpr, x1 = Math.round((i + 1) * bw * C.dpr) / C.dpr; c.globalAlpha = a * 0.34; c.fillRect(x0, yG + U * 0.004, x1 - x0, U * 0.007); c.globalAlpha = a * 0.2; c.fillRect(x0, yG + U * 0.021, x1 - x0, U * 0.005); } } c.globalAlpha = 1;
        // тень падающего показывает место
        W.items.forEach(function (o) {
          const left = o.t - W.t, f = clamp(1 - left / o.T, 0, 1), bad = isBad(o.k); if (f < 0.12) return; const r = U * lerp(0.03, 0.078, f);
          shade(c, o.x, yG + U * 0.03, r, r * 0.3, lerp(0.16, 0.62, f), bad ? badG : shadeG);
          c.globalAlpha = f * f * 0.9; c.strokeStyle = bad ? '#c9532d' : '#e2b25a'; c.lineWidth = Math.max(1.4, U * 0.005); c.setLineDash(bad ? [U * 0.014, U * 0.012] : []); const q = lerp(2.1, 1.12, f); c.beginPath(); c.ellipse(o.x, yG + U * 0.03, r * q, r * 0.32 * q, 0, 0, TAU); c.stroke(); c.setLineDash([]); c.globalAlpha = 1;
        });
        const behind = stuck.filter(function (s) { return !s.down; }), inSnow = stuck.filter(function (s) { return s.down; });
        if (state === 'play' || state === 'count' || state === 'ready') { V.beam = lerp(V.beam, state === 'ready' ? 0.5 : W.t < 6 ? 1 : 0.62, 0.06); } else V.beam *= 0.94;
        c.globalAlpha = V.beam; c.drawImage(S.beam.cv, W.x - S.beam.w / 2, G.rim - S.beam.h + G.Sh * 0.1, S.beam.w, S.beam.h); c.globalAlpha = 1;
        rig(c, t);
        // застрявшее в снегу
        inSnow.forEach(function (s) { const p = S.item[s.k], a = clamp(s.l * 1.6, 0, 1), gy = yG + U * 0.034; c.save(); c.globalAlpha = a; shade(c, s.x, gy, U * 0.062, U * 0.016, 0.5 * a); c.globalAlpha = a; c.beginPath(); c.rect(s.x - U * 0.2, s.y - U * 0.3, U * 0.4, gy - s.y + U * 0.3); c.clip(); img(c, p, s.x, s.y, s.a); c.restore(); c.globalAlpha = a; [-0.03, 0, 0.032].forEach(function (q, i) { const r = U * (0.05 + i * 0.008); c.drawImage(S.soft, s.x + q * U - r / 2, gy - r * 0.42, r, r * 0.72); }); c.globalAlpha = 1; });
        W.items.forEach(function (o) { item(c, o, xOf(o), yOf(o), rot(o), t); });
        behind.forEach(function (s) { img(c, S.item[s.k], s.x, s.y, s.a); if (s.para) cloth(c, s.x, s.y, s.a, s.q, S.item[s.k]); });
        cloths.forEach(function (q) { const n = S.cloth[q.q]; c.save(); c.globalAlpha = clamp(q.l / q.l0 * 1.4, 0, 1) * 0.95; c.translate(q.x, q.y - U * 0.1); c.rotate(q.a); c.scale(1, 0.82 + 0.18 * Math.sin(q.l * 13)); c.drawImage(n.cv, -n.w / 2, -n.h * 0.6, n.w, n.h); c.restore(); });
        parts(c);
        c.restore();
      }
      function cloth(c, x, y, a, o, s) { const n = S.cloth[o.sp > 0 ? 0 : o.ph > 3 ? 1 : 2]; c.save(); c.translate(x, y); c.rotate(a * 0.8); const b = 1 + (NY.motion ? 0.03 * Math.sin(o.ph + W.t * 5) : 0); c.scale(b, 2 - b); c.drawImage(n.cv, -n.w / 2, -s.h * 0.42 - n.H, n.w, n.h); c.restore(); }
      function item(c, o, x, y, a, t) {
        const s = S.item[o.k], U = G.U;
        if (o.para) cloth(c, x, y, a, o, s);
        if (o.k === 'bad_icicle') { c.strokeStyle = 'rgba(214,238,250,.5)'; c.lineCap = 'round'; [-0.017, 0, 0.017].forEach(function (q, i) { c.lineWidth = U * 0.004; c.beginPath(); c.moveTo(x + q * U, y - s.h * 0.56 - U * 0.01); c.lineTo(x + q * U, y - s.h * 0.56 - U * (i === 1 ? 0.085 : 0.05)); c.stroke(); }); }
        if (o.k === 'star') { const g = U * (0.34 + (NY.motion ? 0.03 * Math.sin(t * 6) : 0)); c.globalCompositeOperation = 'lighter'; c.drawImage(S.warm, x - g / 2, y - g / 2, g, g); c.globalCompositeOperation = 'source-over'; }
        img(c, s, x, y, a);
      }
      function parts(c) {
        ps.forEach(function (p) {
          const f = p.l / p.l0; c.globalAlpha = Math.min(1, f * 2);
          if (p.k === 0) { const r = p.r * 2.1; c.drawImage(S.soft, p.x - r, p.y - r, r * 2, r * 2); }
          else if (p.k === 1) { c.save(); c.translate(p.x, p.y); c.rotate(p.a || 0); c.fillStyle = p.c; const r = p.r * (0.4 + f * 0.7); c.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * 0.36 : r * 1.35, a = i * Math.PI / 4; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fill(); c.restore(); }
          else if (p.k === 2) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c; c.beginPath(); c.moveTo(-p.r * 0.5, p.r); c.lineTo(0, -p.r * 1.2); c.lineTo(p.r * 0.6, p.r * 0.7); c.closePath(); c.fill(); c.restore(); }
          else if (p.k === 3) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c; c.fillRect(-p.r * 0.6, -p.r * 0.5, p.r * 1.2, p.r); c.restore(); }
          else if (p.k === 5) { c.globalAlpha = Math.min(1, f * 1.4) * 0.5; c.fillStyle = p.c; c.beginPath(); c.arc(p.x, p.y, p.r * (1.6 - f * 0.7), 0, TAU); c.fill(); }
          else if (p.k === 6) { c.globalAlpha = 0.55; c.fillStyle = p.c; c.fillRect(p.x, p.y - p.r * 7, p.r * 0.5, p.r * 7); }
          else if (p.k === 4) { const z = f > 0.86 ? lerp(1.25, 0.6, (f - 0.86) / 0.14) : 1; c.save(); c.translate(p.x, p.y); c.scale(z, z); c.font = '700 ' + Math.round(p.r) + 'px Golos, sans-serif'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = p.r * 0.16; c.strokeStyle = 'rgba(8,37,26,.7)'; const hw = c.measureText(p.t).width / 2 + 8, sx = clamp(p.x, hw, G.w - hw) - p.x; c.strokeText(p.t, sx, 0); c.fillStyle = p.c; c.fillText(p.t, sx, 0); c.restore(); }
        }); c.globalAlpha = 1;
      }

      /* упряжка: сани – опора, Лошадь обходит их вокруг при развороте */
      function rig(c, t) {
        const U = G.U, cs = Math.cos(V.th), face = cs >= 0 ? 1 : -1, sq = face * Math.max(0.3, Math.abs(cs)), near = Math.sin(V.th), yG = G.yG;
        const run = V.still < 0.28 || state === 'load', ph = V.run, hx = G.D * cs;
        shade(c, W.x + U * 0.01 * face, yG + U * 0.004, G.Sw * 0.56, U * 0.026, 0.62);
        shade(c, W.x + hx, yG + U * 0.006 + near * U * 0.02, G.Hw * (run ? 0.42 : 0.33) * Math.max(0.45, Math.abs(cs)), U * 0.022, 0.55);
        const k = S.k, sl = -0.446 * G.Sw, stp = -G.Sh + G.Sh * 0.035, bump = run && NY.motion ? Math.sin(ph * 1.0) * U * 0.0035 : 0;
        // сани
        c.save(); c.translate(W.x, yG + bump); c.scale(sq, 1); c.rotate(-V.tilt * 0.55);
        c.drawImage(S.empty.cv, sl - 1, stp - 1, S.empty.W, S.empty.H);
        c.save(); c.translate(sl, stp - 67 * k); c.scale(k, k);
        poly(c, [[30, -900]].concat(RIM, [[530, -900]]), 0, 0); c.clip();
        const jy = -V.jolt / k, drop = (1 - V.fill) * 300;
        if (V.fill > 0.01) c.drawImage(S.heap, 0, drop + jy * 0.6, 685, 320);
        heap.forEach(function (h, i) { const q = h.s % SLOTS.length, a = SLOTS[q], b = RISE[q], m = S.mini[h.k], y = Math.min(a[1], b[1] + drop), old = heap.length - i > SLOTS.length - 1 ? 0.0 : 0; c.save(); c.translate(lerp(a[0], b[0], V.fill), y + jy * (0.8 + (q % 3) * 0.25) + h.y / k + old); c.rotate(a[2] * Math.PI / 180); c.drawImage(m.cv, -m.W / 2 / k, -m.H / 2 / k, m.W / k, m.H / k); c.restore(); });
        c.restore();
        if (W.mult > 1 && state === 'play') { const n = 7; c.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const f = i / (n - 1), x = lerp(0.03, 0.62, f) * G.Sw + sl, y = stp + G.Sh * (0.1 + 0.52 * Math.pow(f, 0.8)), a = NY.motion ? 0.5 + 0.5 * Math.sin(t * 5 + i * 1.7) : 0.8, s = U * (W.mult > 2 ? 0.062 : 0.044); c.globalAlpha = a; c.drawImage(S.warm, x - s / 2, y - s / 2, s, s); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
        c.restore();
        // постромки и Лошадь
        const z = 1 + near * 0.06, hop = run ? -Math.abs(Math.sin(ph * 0.5)) * U * 0.012 * (NY.motion ? 1 : 0.4) : 0, pitch = (run ? Math.sin(ph) * 0.035 * (NY.motion ? 1 : 0.3) : 0) - V.tilt * 0.6, hy = yG + near * U * 0.02 + hop;
        const Hk = G.Hw / HW, sag = run ? 0.012 * U : 0.03 * U;
        const x1 = W.x + (sl + 0.735 * G.Sw) * sq, y1 = yG + bump - G.Sh * 0.36;                     // передок саней
        const gx = run ? (386 - HW / 2) * Hk : (290.5 - 382) * Hk * 0.92, gy = run ? (382 - HOOF) * Hk : (361 - 624) * Hk * 0.92;                  // подпруга
        const x2 = W.x + hx + gx * sq * z, y2 = hy + gy * z;
        const line = function (ax, ay, dy, w, col) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(ax, ay + dy); c.quadraticCurveTo((ax + x2) / 2, (ay + y2) / 2 + sag + dy, x2, y2 + dy); c.stroke(); };
        line(W.x + (sl + 0.925 * G.Sw) * sq, yG + bump - G.Sh * 0.485, 0, U * 0.007, '#2e1a10');  // дальняя – от завитка полоза
        c.save(); c.translate(W.x + hx, hy); c.scale(sq * z, z); c.rotate(-pitch);
        if (run) { const n = S.run.length, f = S.run[((Math.floor(ph / TAU * n) % n) + n) % n]; c.drawImage(f, -G.Hw / 2 - S.run.p, -HOOF * Hk - S.run.p, S.run.W, S.run.H); }
        else { const s = S.stand, br = NY.motion ? 1 + 0.008 * Math.sin(t * 2.4) : 1, pop = V.still < 0.42 ? 1 - 0.07 * Math.sin((V.still - 0.28) / 0.14 * Math.PI) : 1; c.scale(-1, br * pop); c.drawImage(s.cv, -s.W / 2, -s.H * 0.972, s.W, s.H); }
        c.restore();
        if (Math.abs(cs) > 0.3) { line(x1, y1, 0, U * 0.0085, '#3a2013'); line(x1, y1, -U * 0.0018, U * 0.003, '#8a5a35'); }
        // пойманное летит в сани
        hops.forEach(function (h) { const q = h.s % SLOTS.length, a = SLOTS[q], b = RISE[q], tx = sl + lerp(a[0], b[0], V.fill) * k, ty = stp - 67 * k + Math.min(a[1], b[1] + drop) * k, f = clamp(h.t, 0, 1), e = f * f * (3 - 2 * f), x = lerp(h.x, tx, e), y = lerp(h.y, ty, f) - Math.sin(f * Math.PI) * U * 0.075, s = S.item[h.k]; img(c, s, W.x + x * sq, yG + y, lerp(h.a, a[2] * Math.PI / 180, e) * face, lerp(1, 0.62, e) * (face < 0 ? 1 : 1)); });
      }

      /* ---------- плашки ---------- */
      let shown = {};
      function hudTick() {
        const left = Math.max(0, TIME - W.t), s = Math.ceil(left);
        if (shown.s !== s) {
          shown.s = s; bTime.textContent = '0:' + (s < 10 ? '0' : '') + s; hudTime.classList.toggle('is-low', s <= 10);
          if (s === 10) { announce('Last 10 seconds'); live.textContent = 'Ten seconds left'; } if (s <= 5 && s > 0) { NY.audio.play('tick'); hudBump(hudTime); }
        }
        const arc = Math.round(left / TIME * 200) / 2; if (shown.arc !== arc) { shown.arc = arc; const a = NY.$('.sani-arc', hudTime); a.setAttribute('stroke-dasharray', arc + ' 100'); a.style.opacity = arc < 0.6 ? 0 : 1; NY.$('.sani-hand', hudTime).setAttribute('transform', 'rotate(' + (360 - arc * 3.6) + ' 20 22)'); }
        if (shown.p !== W.score) { shown.p = W.score; bScore.textContent = W.score; }
        const m = W.mult, a = LEVELS[m - 1], b = LEVELS[m], q = m === 3 ? 100 : Math.round((W.streak - a) / (b - a) * 100); if (shown.q !== q + '/' + m) { shown.q = q + '/' + m; ring.style.setProperty('--q', q); root.dataset.mult = m; }
      }
      function hudReset() { shown = {}; bells.forEach(function (b) { b.classList.remove('is-off'); }); hudBells.setAttribute('aria-label', 'Bells: 3 of 3'); hudTick(); glow.classList.remove('is-on'); root.classList.remove('is-gold'); }

      /* ---------- ход занятия ---------- */
      let card = null, cN = 0, cT = 0, fin = null, timers = [];
      const later = function (f, ms) { const id = setTimeout(function () { if (!dead) f(); }, ms); timers.push(id); };
      function mode(s) { state = s; root.dataset.state = s; }
      function drop() { if (card) { const c = card; card = null; c.classList.add('is-out'); c.inert = true; setTimeout(function () { c.remove(); }, 260); } }
      const set = function (names, cls) { return el('span.sani-set' + (cls ? '.' + cls : ''), null, names.map(function (n) { return NY.pic(n); })); };
      function ready() {
        mode('ready'); W.to(G.w / 2 - G.D * 0.5); W.x = W.tx; const rec = NY.store.get('best_sani', null);
        const go = el('button.btn.btn--main', { type: 'button', text: 'Let’s go', onclick: function () { NY.audio.play('pop'); begin(); } });
        card = el('div.sani-card.sani-start', null,
          el('h2', { text: 'The Horse’s Sleigh' }),
          el('p.sani-lead', { text: 'The Horse pulls, you steer. The sleigh follows your ' + (NY.touch ? 'finger.' : 'mouse or arrow keys.') }),
          el('div.sani-rules', null,
            el('div.sani-rule', null, set(['gift_red', 'i_mandarin', 'i_ginger', 'star']), el('span', { text: 'Catch' })),
            el('div.sani-rule.is-bad', null, set(['bad_icicle', 'bad_coal', 'bad_broken']), el('span', { text: 'Dodge' }))),
          el('p.sani-note', { text: rec == null ? 'Catch without a miss and your points double, then triple' : 'Your best: ' + rec + ' ' + NY.plural(rec, 'point', 'points', 'points') }),
          go);
        root.append(card); requestAnimationFrame(function () { requestAnimationFrame(function () { if (card) { card.classList.add('is-on'); go.focus({ preventScroll: true }); } }); });
      }
      function begin() {
        if (fin) { fin.remove(); fin = null; } drop(); ps = []; hops = []; heap = []; stuck = []; cloths = []; V.fill = 0;
        const x = W.x, face = W.v; W = World(G, (Math.random() * 1e9) | 0, event); W.x = W.tx = x; W.v = face; api.world = W;
        hudReset(); countdown();
      }
      function countdown() { mode('count'); cN = 4; cT = 0.25; hint.classList.add('is-on'); field.focus({ preventScroll: true }); }
      function nextCount() {
        cN--; count.className = 'sani-count'; void count.offsetWidth;
        if (cN > 0) { count.textContent = cN; count.className = 'sani-count is-on'; NY.audio.play('tick'); cT = 0.68; }
        else { mode('play'); NY.audio.play('bell'); announce(W.t ? 'Off again' : 'Let’s go'); later(function () { hint.classList.remove('is-on'); }, 3600); }
      }
      function pause(why) {
        if (state !== 'play' && state !== 'count') return; mode('pause'); W.key = 0; keys = {}; count.className = 'sani-count'; hint.classList.remove('is-on'); drop();
        const go = el('button.btn.btn--main', { type: 'button', text: 'Off again', onclick: function () { NY.audio.play('pop'); drop(); countdown(); } });
        card = el('div.sani-card.sani-pause', null, el('h2', { text: why || 'Rest stop' }), el('p.sani-lead', { text: 'The Horse is standing still, the presents are hanging in the air. Nothing will fall without you.' }), go);
        root.append(card); const c = card; setTimeout(function () { if (!dead && card === c) { c.classList.add('is-on'); go.focus({ preventScroll: true }); } }, 30);
      }
      function ending() {
        mode('ending'); hudTick(); glow.classList.remove('is-on'); root.classList.remove('is-gold'); hint.classList.remove('is-on'); W.key = 0;
        const lost = W.why === 'bells'; announce(lost ? 'Out of bells' : 'We’re there', lost ? '' : 'is-gold');
        W.items.forEach(function (o) { sparks(o.x, yOf(o), 5, 0.6); }); W.items = [];
        W.to(G.w / 2 - (Math.cos(V.thTo) > 0 ? 1 : -1) * G.D * 0.5);
        if (!lost) { NY.confetti(null, null, 70); V.goatV = 1.1 * G.U; }
        live.textContent = lost ? 'Out of bells' : 'Ride over';
        const lit = W.score >= 10 && NY.progress.done('sani'); later(result, lit && (G.h < 640 || G.w < 640) ? 3400 : 1700);
      }
      function result() {
        mode('end'); const s = W.score, lost = W.why === 'bells', word = NY.plural(s, 'point', 'points', 'points');
        let r = RANKS[0]; RANKS.forEach(function (q) { if (s >= q.from) r = q; });
        const prev = NY.store.get('best_sani', null), rec = NY.best('sani', s);
        NY.audio.play(s >= RANKS[1].from ? 'win' : 'page'); if (rec) NY.confetti();
        const sec = Math.max(1, Math.round(W.t)), facts = 'Caught: ' + W.caught + ', best combo: ' + W.best + '. ';
        fin = NY.finish(root, {
          art: r.art, kicker: rec ? 'New record' : prev != null && prev > s ? 'Your best: ' + prev : lost ? 'Your bells lasted ' + sec + ' ' + NY.plural(sec, 'second', 'seconds', 'seconds') : 'Ride over',
          title: r.title, score: s + ' ' + word, text: facts + r.text,
          buttons: [
            { text: 'Ride again', main: true, on: function () { NY.audio.play('pop'); begin(); } },
            { text: 'Share', on: function () { NY.audio.play('pop'); NY.share({ title: 'The Horse’s Sleigh', text: 'My sleigh brought home ' + s + ' ' + word + ', and my title is “' + r.title + '”. Can you do better?', url: NY.link('#/sani') }); } },
            { text: 'Back to town', on: function () { NY.audio.play('page'); NY.home('igry'); } }
          ]
        });
      }

      /* ---------- управление ---------- */
      let keys = {};
      const can = function () { return W && (state === 'play' || state === 'count' || state === 'ready'); };
      function point(e) { if (!can()) return; const r = cv.getBoundingClientRect(); W.key = 0; W.to((e.clientX - r.left) / r.width * G.w); }
      function down(e) {
        point(e); if (state !== 'ready' || !W) return;                       // до старта Лошадь отзывается на касание
        const r = cv.getBoundingClientRect(), y = (e.clientY - r.top) / r.height * G.h; if (y > G.yG - G.Hh * 1.3) { V.joltV += G.U; snow(W.x, G.yG, 8, 0.6); NY.audio.play('bell'); }
      }
      function keydir() { const d = (keys.r ? 1 : 0) - (keys.l ? 1 : 0); if (!W) return; if (!d && W.key) W.to(W.x + W.v * 0.09); W.key = d; }
      const KEYS = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r' };
      function kd(e) {
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        if (KEYS[e.code] && can()) { keys[KEYS[e.code]] = 1; keydir(); e.preventDefault(); }
        else if (e.code === 'KeyP' && state === 'play') pause();
        else if ((e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'ArrowDown') && (state === 'play' || state === 'count') && !(e.target.closest && e.target.closest('button,a'))) e.preventDefault();
      }
      function ku(e) { if (KEYS[e.code]) { delete keys[KEYS[e.code]]; keydir(); } }
      function vis() { if (document.hidden) pause('Rest stop'); }
      function blur() { keys = {}; keydir(); }
      const no = function (e) { e.preventDefault(); };
      field.addEventListener('pointerdown', down); field.addEventListener('pointermove', point); field.addEventListener('contextmenu', no);
      addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', blur); document.addEventListener('visibilitychange', vis);

      const api = root._game = { World: World, plan: plan, measure: measure, TIME: TIME, world: null, state: function () { return state; }, start: begin, pause: pause, view: V };
      mode('load');
      // экран занятия въезжает чуть увеличенным: поле меряем, когда он встал на место
      const still = new Promise(function (ok) { setTimeout(ok, NY.motion ? 520 : 0); });
      Promise.all([NY.load(NAMES), still]).then(function (r) {
        if (dead) return; I = r[0]; C = NY.canvas(cv, function () { if (C) sizes(); }); sizes(); if (!W) return;
        api.world = W; root.classList.add('is-ready'); stop = NY.loop(tick); ready();
      });

      return function () {
        dead = true; if (stop) stop(); if (C) C.stop(); timers.forEach(clearTimeout);
        removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', blur); document.removeEventListener('visibilitychange', vis);
        root.classList.remove('is-gold', 'is-ready'); delete root.dataset.state; delete root.dataset.mult; delete root._game; bg.width = cv.width = 1; S = I = null;
      };
    }
  });
})();
