/* Кинозал: мультфильм «Звезда» на холсте. Каждый кадр – чистая функция времени, поэтому ленту можно мотать.
   Часть 1 – плёнка (фигуры, сцены, кадр). Часть 2 – зал (экран, свет, зрители, управление). */
(function () {
  'use strict';
  const NY = window.NY, el = NY.el, clamp = NY.clamp, lerp = NY.lerp;
  const FW = 1280, FH = 742, DUR = 38, LEAD = -2.7, PRE = -4.7;       // LEAD – счётчик 3-2-1, PRE – занавес
  const CHAPTERS = [0, 5, 12, 19, 26, 33];
  const TAU = Math.PI * 2;

  /* ================= часть 1: плёнка ================= */

  /* ---------- движение ---------- */
  const seg = function (t, a, b) { return clamp((t - a) / (b - a), 0, 1); };
  const io = function (x) { return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const sm = function (x) { return x * x * (3 - 2 * x); };
  const out = function (x) { return 1 - Math.pow(1 - x, 3); };
  const back = function (x) { const c = 1.9; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const arc = function (x) { return 4 * x * (1 - x); };
  const rnd = function (i) { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const live = function () { return NY.motion; };
  // смена позы: сжатие перед сменой, вытяжка и затухающее качание после
  function pop(t, t0, a) {
    const u = t - t0; a = a || 0.16;
    if (u < -0.14) return 1;
    return u < 0 ? 1 - a * sm((u + 0.14) / 0.14) : 1 - a * Math.exp(-7 * u) * Math.cos(19 * u);
  }
  const breath = function (t, s) { return 1 + 0.011 * Math.sin(t * 3.1 + (s || 0)); };
  function blink(t, s) { const p = (t + s) % 2.9; return p < 0.17 ? Math.sin(p / 0.17 * Math.PI) : 0; }

  /* ---------- фигуры: готовим под размер экрана, режем на подвижные части ---------- */
  const IMGS = ['horse_run', 'horse_stand', 'horse_bow', 'horse_lantern', 'horse_sit', 'horse_wave', 'sleigh_empty', 'goat_think', 'goat_joy', 'goat_lantern', 'goat_wave', 'run_jump',
    'b_house', 'b_tower', 'b_cinema', 'roof_1', 'roof_2', 'roof_3', 'tree_1', 'tree_2', 'tree_3', 'p_lamp', 'p_snowman', 'star', 'sc_friends'];
  const EYES = {                                         // глаза: x, y, полуоси и цвет меха рядом
    horse_run: [[587, 157, 15, 15, '#ad6844']], horse_stand: [[149, 168, 15, 17, '#a3603f']], horse_wave: [[158, 162, 12, 15, '#ca8357'], [274, 161, 12, 15, '#8c4f32']],
    horse_sit: [[146, 172, 13, 17, '#c37c52'], [271, 173, 13, 17, '#8c4c2f']], horse_lantern: [[240, 185, 17, 18, '#8c4a2c'], [137, 160, 8, 14, '#ca875f']],
    goat_think: [[179, 190, 15, 16, '#e4d6c7'], [291, 165, 10, 16, '#c9b8aa']], goat_lantern: [[240, 169, 14, 16, '#ede2d4'], [363, 179, 14, 16, '#beab98']], goat_wave: [[152, 187, 14, 16, '#e9ded1'], [275, 174, 14, 16, '#c2b19e']],
    sc_friends: [[802, 514, 17, 19, '#e5d7c6'], [918, 487, 13, 18, '#cbb39e'], [1100, 485, 17, 19, '#884c2d'], [989, 458, 8, 14, '#b8794f']]
  };
  // окна: многоугольники в точках исходной картинки
  const box = function (x, y, x2, y2) { return [[x, y], [x2, y], [x2, y2], [x, y2]]; };
  const WIN = {
    b_house: [box(243, 210, 298, 284), box(178, 443, 229, 509), box(312, 428, 406, 536), [[555, 424], [628, 414], [628, 512], [555, 524]]],
    b_tower: [box(203, 410, 262, 504), box(78, 652, 131, 738), box(409, 674, 466, 762), box(559, 668, 592, 756)],
    b_cinema: [box(505, 20, 576, 224), box(246, 286, 800, 440), box(370, 496, 602, 634)],
    roof_1: [box(155, 143, 209, 200), box(146, 322, 216, 422)], roof_2: [box(303, 143, 354, 200), box(127, 322, 204, 420), box(294, 322, 368, 420)],
    roof_3: [box(163, 143, 218, 200), box(432, 143, 488, 200), box(117, 322, 196, 386), box(286, 322, 356, 420), box(452, 322, 524, 420)],
    p_lamp: [box(12, 98, 146, 206)]
  };
  const RUN = {                                          // Лошадь на скаку: [вырезать, стереть с тела, ось]
    tail: [[[0, 195], [228, 195], [246, 236], [226, 292], [200, 366], [0, 366]], [[0, 195], [216, 195], [226, 238], [203, 292], [186, 366], [0, 366]], [232, 252]],
    bn: [[[176, 366], [240, 344], [292, 384], [284, 436], [214, 474], [168, 552], [80, 552], [80, 462], [146, 400]], [[80, 400], [150, 380], [190, 392], [272, 430], [262, 446], [210, 474], [168, 552], [80, 552]], [232, 396]],
    bf: [[[262, 392], [350, 396], [354, 446], [340, 474], [392, 530], [392, 576], [304, 576], [252, 470]], [[256, 430], [276, 424], [346, 445], [340, 474], [392, 530], [392, 576], [304, 576], [252, 470]], [308, 424]],
    fn: [[[404, 380], [470, 356], [522, 404], [536, 474], [512, 548], [440, 577], [404, 562], [406, 496], [456, 478], [452, 458], [418, 442]], [[424, 449], [440, 428], [502, 410], [524, 424], [538, 474], [512, 548], [440, 577], [404, 562], [406, 496], [456, 478]], [470, 408]],
    ff: [[[506, 386], [560, 356], [626, 402], [672, 520], [672, 552], [592, 552], [576, 504], [552, 460], [500, 430]], [[560, 374], [628, 402], [672, 520], [672, 552], [592, 552], [576, 504], [552, 460], [506, 436], [534, 404]], [546, 396]],
    head: [[[356, 0], [721, 0], [721, 300], [598, 298], [586, 276], [548, 276], [486, 262], [446, 226], [424, 200], [386, 194], [356, 160]], [[356, 0], [721, 0], [721, 300], [598, 298], [586, 256], [548, 256], [494, 243], [464, 220], [440, 186], [388, 182], [356, 160]], [500, 240]],
    scarf: [[[246, 106], [326, 106], [402, 172], [412, 226], [352, 236], [246, 200]], [[246, 106], [326, 106], [384, 176], [386, 226], [352, 236], [246, 200]], [398, 206]]
  };
  const SLEIGH_FRONT = [[0, 10], [52, 22], [80, 42], [112, 82], [152, 107], [202, 119], [228, 146], [248, 192], [278, 226], [320, 241], [360, 239], [394, 216], [409, 182], [411, 150], [428, 118], [452, 110], [484, 126], [684, 60], [684, 430], [0, 430]];

  function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }
  function path(c, p) { c.beginPath(); p.forEach(function (q, i) { if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.closePath(); }

  // набор спрайтов под плотность q (точек холста на единицу плёнки)
  function Bank(img, q) {
    const b = {}, bases = {};
    // уменьшаем ступенями: иначе мех рябит при движении
    function base(name, k, tint) {
      const key = name + '|' + k.toFixed(3) + '|' + (tint || ''); if (bases[key]) return bases[key];
      const im = img[name], W = im.naturalWidth || 1, H = im.naturalHeight || 1; let src = im, w = W, h = H;
      while (w * 0.5 > W * k) { const n = mk(w / 2, h / 2), x = n.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, n.width, n.height); src = n; w /= 2; h /= 2; }
      const o = mk(W * k, H * k), c = o.getContext('2d'); c.imageSmoothingQuality = 'high'; c.drawImage(src, 0, 0, o.width, o.height);
      if (tint) { const m = mk(o.width, o.height); m.getContext('2d').drawImage(o, 0, 0); c.globalCompositeOperation = 'multiply'; c.fillStyle = tint; c.fillRect(0, 0, o.width, o.height); c.globalCompositeOperation = 'destination-in'; c.drawImage(m, 0, 0); }
      return bases[key] = o;
    }
    const kOf = function (name, h) { return Math.min(1, h * q / (img[name].naturalHeight || 1)); };
    // мягкая маска многоугольника через тень: работает и там, где у холста нет filter
    function mask(c, p, k, dx, dy, f, op) {
      c.save(); c.globalCompositeOperation = op; c.shadowColor = '#000'; c.shadowBlur = f * k * 2; c.shadowOffsetX = 20000; c.setTransform(k, 0, 0, k, -dx - 20000, -dy); path(c, p); c.fillStyle = '#000'; c.fill(); c.restore();
    }
    function cut(src, k, p, f) {
      const xs = p.map(function (a) { return a[0]; }), ys = p.map(function (a) { return a[1]; }), pad = f + 2;
      const x0 = Math.max(0, Math.floor((Math.min.apply(0, xs) - pad) * k)), y0 = Math.max(0, Math.floor((Math.min.apply(0, ys) - pad) * k));
      const x1 = Math.min(src.width, Math.ceil((Math.max.apply(0, xs) + pad) * k)), y1 = Math.min(src.height, Math.ceil((Math.max.apply(0, ys) + pad) * k));
      const o = mk(x1 - x0, y1 - y0), c = o.getContext('2d'); c.drawImage(src, -x0, -y0);
      const m = mk(o.width, o.height); mask(m.getContext('2d'), p, k, x0, y0, f, 'source-over'); c.globalCompositeOperation = 'destination-in'; c.drawImage(m, 0, 0);
      return { c: o, x: x0 / k, y: y0 / k, w: o.width / k, h: o.height / k };
    }
    function whole(src, k) { return { c: src, x: 0, y: 0, w: src.width / k, h: src.height / k }; }
    function minus(src, k, list, f) { const o = mk(src.width, src.height), c = o.getContext('2d'); c.drawImage(src, 0, 0); list.forEach(function (p) { mask(c, p, k, 0, 0, f, 'destination-out'); }); return whole(o, k); }
    const dim = function (name) { return [img[name].naturalWidth || 1, img[name].naturalHeight || 1]; };
    function add(key, name, h, tint) { const k = kOf(name, h), s = base(name, k, tint), d = dim(name); return b[key] = { w: d[0], h: d[1], eyes: EYES[name], tint: tint, body: whole(s, k), k: k, src: s }; }

    const DUSK = '#c3d6d6', NIGHT = '#4f7480', FAR = '#2c5a5c';
    // актёры
    const r = add('run', 'horse_run', 330, DUSK); r.parts = {};
    for (const n in RUN) r.parts[n] = Object.assign(cut(r.src, r.k, RUN[n][0], 5), { px: RUN[n][2][0], py: RUN[n][2][1] });
    r.body = minus(r.src, r.k, Object.keys(RUN).map(function (n) { return RUN[n][1]; }), 2.5);
    add('stand', 'horse_stand', 330, DUSK); add('think', 'goat_think', 400, DUSK); add('joyD', 'goat_joy', 330, DUSK);
    const sl = add('sleigh', 'sleigh_empty', 230, DUSK); sl.front = cut(sl.src, sl.k, SLEIGH_FRONT, 1);
    add('hlan', 'horse_lantern', 470); add('bow', 'horse_bow', 440); add('sit', 'horse_sit', 410); add('hwave', 'horse_wave', 230);
    add('gwave', 'goat_wave', 430); add('joy', 'goat_joy', 190); add('jump', 'run_jump', 260);
    const gl = add('glan', 'goat_lantern', 430), LAN = [[84, 313], [107, 313], [112, 330], [119, 345], [135, 374], [188, 384], [188, 402], [170, 430], [170, 500], [0, 500], [0, 378], [58, 372], [79, 330]];   // звезда без лапы: кольцо остаётся в копытце
    gl.lan = Object.assign(cut(gl.src, gl.k, LAN, 1), { px: 95, py: 317 }); gl.body = minus(gl.src, gl.k, [LAN], 1);
    const ks = Math.min(1, 300 * q / 659), st = base('goat_lantern', Math.max(ks, 0.3)); // звезда-фонарь, та же, что потом в руке у Козы
    b.star = { w: 190, h: 190, body: cut(st, Math.max(ks, 0.3), [[95, 326], [126, 376], [187, 388], [146, 432], [154, 500], [96, 474], [38, 500], [46, 432], [5, 388], [66, 376]], 1.2) };
    // городок: ночной вариант и светлый, окна отдельно
    [['b_house', 470], ['b_tower', 860], ['b_cinema', 330], ['roof_1', 170], ['roof_2', 170], ['roof_3', 170], ['p_lamp', 210]].forEach(function (a) {
      const far = a[0].slice(0, 4) === 'roof', n = add(a[0], a[0], a[1], far ? '#355f68' : NIGHT), lit = base(a[0], n.k);
      const o = mk(n.src.width, n.src.height), c = o.getContext('2d'); c.drawImage(n.src, 0, 0); c.setTransform(n.k, 0, 0, n.k, 0, 0); c.globalCompositeOperation = 'source-atop';
      WIN[a[0]].forEach(function (p) { c.save(); c.globalCompositeOperation = 'multiply'; path(c, p); c.clip(); c.fillStyle = '#3b5f7e'; c.fillRect(0, 0, 2000, 2000); c.restore(); });
      // multiply красит и прозрачное – вернуть исходный контур
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-in'; c.drawImage(n.src, 0, 0);
      n.body = whole(o, n.k); n.lit = whole(lit, n.k); n.win = WIN[a[0]].map(function (p) { const w = cut(lit, n.k, p, 2); w.cx = w.x + w.w / 2; w.cy = w.y + w.h / 2; return w; });
    });
    ['tree_1', 'tree_2', 'tree_3'].forEach(function (n) { const s = add(n, n, 290, '#5b8488'); s.lit = whole(base(n, s.k), s.k); const f = add(n + 'f', n, 170, FAR); f.k = f.k; });
    add('treeB', 'tree_3', 700, '#0b2f2d'); add('snowman', 'p_snowman', 230, '#a9c4c8'); add('gold', 'star', 34);
    const fr = img.sc_friends, fk = Math.min(1, 1.16 * 742 * q / (fr.naturalHeight || 1)); b.friends = whole(base('sc_friends', fk), fk);
    // мелочи: свечение, снежинка, искра, зерно, виньетка
    b.glow = (function () { const o = mk(128, 128), c = o.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); [[0, '255,222,150,1'], [0.16, '255,186,96,.55'], [0.42, '255,140,60,.2'], [0.7, '255,120,45,.06'], [1, '255,110,40,0']].forEach(function (a) { g.addColorStop(a[0], 'rgba(' + a[1] + ')'); }); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return o; })();
    function glow(rgb, hard) { const o = mk(128, 128), c = o.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(' + rgb + ',1)'); g.addColorStop(hard ? 0.3 : 0.18, 'rgba(' + rgb + ',' + (hard ? 0.9 : 0.5) + ')'); g.addColorStop(hard ? 0.62 : 0.5, 'rgba(' + rgb + ',' + (hard ? 0.35 : 0.13) + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return o; }
    b.teal = glow('120,205,190'); b.flake = glow('255,255,255', true); b.smoke = glow('214,232,228');
    const sp = mk(48, 48), sc = sp.getContext('2d'); sc.translate(24, 24); sc.fillStyle = '#ffe9b0'; sc.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, R = i % 2 ? 3.4 : 22; sc.lineTo(Math.cos(a) * R, Math.sin(a) * R); } sc.closePath(); sc.fill(); b.spark = sp;
    b.grain = [0, 1, 2].map(function () { const o = mk(160, 160), c = o.getContext('2d'); for (let i = 0; i < 5200; i++) { c.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,' + (Math.random() * 0.5) + ')' : 'rgba(0,0,0,' + (Math.random() * 0.6) + ')'; c.fillRect(Math.random() * 160 | 0, Math.random() * 160 | 0, 1, 1); } return o; });
    const vg = mk(160, 93), vc = vg.getContext('2d'), v = vc.createRadialGradient(80, 44, 34, 80, 46, 100); v.addColorStop(0, 'rgba(1,14,13,0)'); v.addColorStop(0.55, 'rgba(1,14,13,.1)'); v.addColorStop(1, 'rgba(1,14,13,.72)'); vc.fillStyle = v; vc.fillRect(0, 0, 160, 93); b.vig = vg;
    b.q = q;
    return b;
  }

  /* ---------- общие кисти ---------- */
  let B = null, X = null, LOGO = null, few = 1;                         // B – спрайты, X – контекст кадра, few – доля мелочей на слабых телефонах
  const F = '#fbf3e4';
  // фигура: x, y – точка опоры в кадре, h – высота в единицах плёнки
  function place(k, x, y, h, o) { const s = B[k], z = h / s.h; return Object.assign({ s: s, x: x, y: y, z: z, rot: 0, sx: 1, sy: 1, flip: 1, ax: s.w / 2, ay: s.h - 4 }, o); }
  function enter(p) { X.save(); X.translate(p.x, p.y); if (p.rot) X.rotate(p.rot); X.scale(p.z * p.sx * p.flip, p.z * p.sy); X.translate(-p.ax, -p.ay); }
  const part = function (a) { X.drawImage(a.c, a.x, a.y, a.w, a.h); };
  function turn(a, r, sy) { X.save(); X.translate(a.px, a.py); X.rotate(r); if (sy) X.scale(1, sy); X.translate(-a.px, -a.py); part(a); X.restore(); }
  function at(p, sx, sy) { const x = (sx - p.ax) * p.z * p.sx * p.flip, y = (sy - p.ay) * p.z * p.sy, c = Math.cos(p.rot), s = Math.sin(p.rot); return [p.x + x * c - y * s, p.y + x * s + y * c]; }
  function lids(s, q) {                                                 // веко цвета меха с мягким краем и ресницы дугой
    if (!s.eyes || q < 0.06) return;
    s.eyes.forEach(function (e) {
      const rx = e[2] + 6, ry = e[3] + 6, c = hex(e[4]).map(function (v, i) { return s.tint ? Math.round(v * hex(s.tint)[i] / 255) : v; }).join(',');
      X.save(); X.beginPath(); X.rect(e[0] - rx, e[1] - ry, rx * 2, ry * 2 * q); X.clip(); X.translate(e[0], e[1]); X.scale(rx, ry);
      const g = X.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0.72, 'rgba(' + c + ',1)'); g.addColorStop(1, 'rgba(' + c + ',0)'); X.fillStyle = g; X.fillRect(-1, -1, 2, 2); X.restore();
      X.strokeStyle = '#3d2418'; X.lineWidth = 3.6; X.lineCap = 'round'; X.beginPath(); X.ellipse(e[0], e[1] - ry + ry * 2 * q - 9, e[2], 7, 0, 0.3, Math.PI - 0.3); X.stroke();
    });
  }
  function shade(x, y, w, a) { X.save(); X.globalAlpha *= a; X.fillStyle = '#0d3f42'; X.beginPath(); X.ellipse(x, y, w, w * 0.16, 0, 0, TAU); X.fill(); X.restore(); }
  function fig(k, x, y, h, o) {
    o = o || {}; const p = place(k, x, y, h, o);
    if (o.shade !== 0) shade(x, (o.gy == null ? y : o.gy) - 1, p.s.w * p.z * 0.36 * (o.gy == null ? 1 : clamp(1 - (o.gy - y) / 260, 0.35, 1)), 0.3);
    X.save(); if (o.alpha != null) X.globalAlpha *= o.alpha; enter(p);
    if (o.swing != null) turn(p.s.lan, o.swing);
    part(p.s.body); if (o.lit) { X.globalAlpha *= o.lit; part(p.s.lit); X.globalAlpha /= o.lit; }
    if (o.blink) lids(p.s, o.blink);
    X.restore(); X.restore(); return p;
  }
  function light(x, y, r, a, s) { if (a <= 0) return; X.save(); X.globalCompositeOperation = 'lighter'; X.globalAlpha = clamp(a, 0, 1); X.drawImage(B[s || 'glow'], x - r, y - r, r * 2, r * 2); X.restore(); }
  function starAt(x, y, d, rot, t, g) {                                 // светящаяся звезда размером d
    const a = (g == null ? 1 : g) * (live() ? 0.94 + 0.06 * Math.sin(t * 9) : 1);
    light(x, y, d * 2.4, 0.55 * a); X.save(); X.translate(x, y); X.rotate(rot || 0); X.scale(d / 186, d / 186); X.translate(-96, -418); part(B.star.body); X.restore(); light(x, y, d * 0.75, 0.5 * a);
  }
  const dot = function (x, y, r, s) { X.drawImage(B[s || 'flake'], x - r, y - r, r * 2, r * 2); };
  function sparkle(x, y, r, rot) { X.save(); X.translate(x, y); X.rotate(rot || 0); X.drawImage(B.spark, -r, -r, r * 2, r * 2); X.restore(); }

  function sky(a, b, c, y) { const g = X.createLinearGradient(0, 0, 0, y || 560); g.addColorStop(0, a); g.addColorStop(0.55, b); g.addColorStop(1, c); X.fillStyle = g; X.fillRect(-900, -900, 3200, 2400); }
  function stars(t, dx, dy, n) {
    for (let i = 0; i < n; i++) {
      const x = rnd(i) * 1500 - 100 - dx, y = rnd(i + 90) * 470 - dy, tw = 0.55 + 0.45 * Math.sin(t * (1 + rnd(i + 7) * 2.2) + i * 2);
      if (i % 5 === 0) { X.save(); X.globalAlpha = 0.6 + 0.4 * tw; X.translate(x, y); X.rotate(rnd(i) - 0.5); const s = 13 + rnd(i + 3) * 13, a = B.gold.body; X.drawImage(a.c, -s / 2, -s / 2, s, s); X.restore(); }
      else { X.save(); X.globalAlpha = tw * 0.75; dot(x, y, 2.4 + rnd(i + 5) * 2.4); X.restore(); }
    }
  }
  function moon(x, y, r) { light(x, y, r * 4.2, 0.5, 'teal'); const g = X.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#e6dcc0'); X.fillStyle = g; X.beginPath(); X.arc(x, y, r, 0, TAU); X.fill(); X.fillStyle = 'rgba(170,158,128,.22)'; [[-0.3, 0.1, 0.2], [0.25, -0.3, 0.13], [0.3, 0.35, 0.17], [-0.1, -0.5, 0.09]].forEach(function (m) { X.beginPath(); X.arc(x + m[0] * r, y + m[1] * r, m[2] * r, 0, TAU); X.fill(); }); }
  // снежный склон: f(x) → высота линии
  function slope(f, a, b, depth, dx) {
    X.beginPath(); X.moveTo(-240, FH + 400); for (let x = -240; x <= FW + 240; x += 20) X.lineTo(x, f(x + (dx || 0))); X.lineTo(FW + 240, FH + 400); X.closePath();
    const y = f(640 + (dx || 0)), g = X.createLinearGradient(0, y - 40, 0, y + (depth || 260)); g.addColorStop(0, a); g.addColorStop(1, b); X.fillStyle = g; X.fill();
  }
  function snow(t, dx, dy, wind, k) {
    const n = Math.round(130 * few * (k || 1));
    X.fillStyle = '#fff';
    for (let i = 0; i < n; i++) {
      const z = 0.35 + rnd(i) * 0.95, w = FW + 80, h = FH + 40;
      let x = rnd(i + 200) * w + (wind + Math.sin(t * 0.9 + i) * 10) * z - dx * z + t * 14 * z, y = rnd(i + 400) * h + t * (34 + 62 * z) - dy * z;
      x = ((x % w) + w) % w - 40; y = ((y % h) + h) % h - 20;
      X.globalAlpha = 0.35 + 0.5 * z * 0.7; dot(x, y, 2 + 4.4 * z * z);
    }
    X.globalAlpha = 1;
  }
  function puff(t, t0, x, y, n, side, up, seed, z) {                       // комья снега: разлёт и падение
    const u = t - t0; if (u < 0 || u > 0.95) return;
    z = z || 1; for (let i = 0; i < n * few; i++) { const q = rnd(seed + i) - 0.5, vx = q * side, vy = -up * (0.35 + 0.75 * rnd(seed + i + 50)), py = y + vy * u + 620 * z * u * u; if (py > y + 14 * z) continue; X.globalAlpha = clamp(1.25 - u * 1.3, 0, 0.92); dot(x + q * 46 * z + vx * u, py, (4 + 11 * rnd(seed + i + 99)) * z * (1 - u * 0.5) * Math.min(1, 0.5 + u * 6)); }
    X.globalAlpha = 1;
  }
  function trail(t, pos, a, b, sz) {                                    // искры за звездой: pos(t) – где она была
    const st = 0.034 / few; X.save(); X.globalCompositeOperation = 'lighter';
    for (let n = Math.ceil(Math.max(a, t - 1.15) / st); n * st <= Math.min(t, b); n++) {
      const te = n * st, u = t - te, p = pos(te), r = rnd(n), q = 1 - u / 1.15; X.globalAlpha = q * (0.5 + 0.5 * Math.sin(u * 22 + n));
      sparkle(p[0] + (r - 0.5) * 34 * sz + u * 12 * (r - 0.5), p[1] + (rnd(n + 31) - 0.5) * 34 * sz + u * u * 60, (4 + 10 * rnd(n + 77)) * sz * (0.4 + 0.6 * q), u * 2 + r * 3);
    }
    X.restore();
  }
  const cam = function (x, y, z) { X.translate(FW / 2, FH / 2); X.scale(z, z); X.translate(-x, -y); };

  /* ---------- Лошадь на скаку ---------- */
  // ph – фаза скачка, e – собранность: 1 бежит, 0 тормозит
  function gallop(x, y, h, ph, e, o) {
    const s = B.run, S = Math.sin, p = place('run', x, y, h, Object.assign({ ax: 372, ay: 566 }, o)), a = s.parts;
    enter(p);
    turn(a.tail, 0.17 * S(ph - 0.9) + (1 - e) * 0.35, 1);
    turn(a.bf, e * (-0.12 + 0.52 * S(ph + 0.55)) - (1 - e) * 0.42); turn(a.ff, e * (0.22 - 0.5 * S(ph + 0.35)) - (1 - e) * 0.3);
    turn(a.head, e * 0.055 * S(ph + 2.1) - (1 - e) * 0.1);
    X.save(); X.translate(a.head.px, a.head.py); X.rotate(e * 0.055 * S(ph + 2.1) - (1 - e) * 0.1); X.translate(-a.head.px, -a.head.py); lids(s, o && o.blink || 0); X.restore();
    part(s.body);
    // упряжь: ремень и постромка
    X.lineCap = 'round'; X.lineJoin = 'round'; [['#3f2413', 13], ['#8d5a31', 8]].forEach(function (l) { X.strokeStyle = l[0]; X.lineWidth = l[1]; X.beginPath(); X.moveTo(500, 330); X.quadraticCurveTo(360, 372, 206, 330); X.moveTo(352, 306); X.quadraticCurveTo(330, 370, 352, 436); X.stroke(); });
    X.fillStyle = '#e2b25a'; X.beginPath(); X.arc(338, 362, 10, 0, TAU); X.fill();
    turn(a.bn, e * (-0.3 + 0.5 * S(ph)) - (1 - e) * 0.62); turn(a.fn, e * (-0.32 - 0.52 * S(ph - 0.2)) - (1 - e) * 0.95);
    turn(a.scarf, 0.16 * S(ph * 1.5 + 1) - 0.05 + (1 - e) * 0.3, 1 + 0.08 * S(ph * 1.5));
    X.restore(); return p;
  }
  function sledge(x, y, rot, sy, starOff, starRot, t, h) {              // сани со звездой: дальний борт, звезда, ближний борт
    const p = place('sleigh', x, y, h, { ax: 340, ay: 412, rot: rot, sy: sy, sx: 2 - sy }), st = at(p, 296, 128 - (starOff || 0) / p.z);
    shade(x, y + 3, h * 0.72, 0.28); enter(p); part(p.s.body); X.restore();
    starAt(st[0], st[1], h * 0.6, starRot || 0, t); enter(p); part(p.s.front); X.restore();
    light(st[0], st[1] + 20, h * 1.1, 0.16); p.star = st; return p;
  }
  function rope(a, b, sag) { [['#3f2413', 6.4], ['#b98a52', 3.6]].forEach(function (l) { X.strokeStyle = l[0]; X.lineWidth = l[1]; X.lineCap = 'round'; X.beginPath(); X.moveTo(a[0], a[1]); X.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag, b[0], b[1]); X.stroke(); }); }

  /* ---------- городок ---------- */
  const TOWN = [ // [фигура, x, y, высота, зеркально]
    ['roof_3', 130, 566, 138], ['roof_1', 330, 560, 140], ['roof_2', 860, 562, 140], ['roof_3', 1130, 566, 150, 1], ['tree_3f', 238, 566, 120], ['tree_1f', 985, 566, 130], ['tree_3f', 1240, 572, 140], ['tree_1f', 20, 572, 130],
    ['tree_1', 226, 606, 220], ['b_tower', 640, 604, 420], ['p_lamp', 802, 622, 176], ['b_house', 398, 616, 250], ['b_cinema', 984, 612, 290], ['tree_2', 1196, 622, 262], ['tree_3', 92, 626, 210]
  ];
  const TOP = [621, 172], RIDGE = [360, 386];                           // вершина башни и конёк домика
  let WINS = null;                                                     // все окна по порядку от звезды: [строка, окно, x, y]
  function windows() {
    WINS = []; TOWN.forEach(function (a, i) { const s = B[a[0]]; if (s.win) s.win.forEach(function (w, k) { const z = a[3] / s.h, f = a[4] ? -1 : 1; WINS.push([i, k, a[1] + (w.cx - s.w / 2) * z * f, a[2] + (w.cy - s.h + 4) * z]); }); });
    WINS.sort(function (p, q) { return Math.hypot(p[2] - TOP[0], p[3] - TOP[1]) - Math.hypot(q[2] - TOP[0], q[3] - TOP[1]); });
  }
  const WIN0 = 29.2, WIN1 = 0.095;                                      // первое окно и шаг между окнами
  const LINES = [[[528, 372], [470, 330], 6, [398, 372]], [[770, 330], [812, 420], 9, [872, 352]], [[1100, 372], [1140, 440], 6, [1190, 372]], [[250, 424], [180, 500], 7, [96, 430]]];
  function town(t, on) {                                               // on – включён ли свет (сцена 5)
    const lev = function (n) { const u = on ? t - WIN0 - n * WIN1 : -1; if (u <= 0) return 0; if (u < 0.3 && live()) return Math.sin(u * 62) > -0.2 ? 0.55 + u : 0.18; return live() ? 0.96 + 0.04 * Math.sin(t * 5 + n) : 1; };
    const warm = on ? sm(seg(t, 29.6, 31.4)) : 0, by = {}; if (!WINS) windows(); WINS.forEach(function (w, n) { (by[w[0]] = by[w[0]] || []).push([w[1], lev(n), w[2], w[3]]); });
    TOWN.forEach(function (a, i) {
      if (i === 8) slope(function (x) { return 578 + 9 * Math.sin(x / 170) + 5 * Math.sin(x / 61); }, mix('#8fb5b1', '#d9d4bd', warm), mix('#4f827f', '#a7b6a2', warm), 160);
      const s = B[a[0]], tr = a[0].slice(0, 4) === 'tree', far = i < 8, sway = tr && live() ? 0.008 * Math.sin(t * 1.3 + i) : 0;
      fig(a[0], a[1], a[2], a[3], { flip: a[4] ? -1 : 1, rot: sway, shade: far ? 0 : 1, lit: s.lit ? warm * (far ? 0.42 : tr ? 0.95 : 0.72) : 0 });
      (by[i] || []).forEach(function (w) {
        if (!w[1]) return; const p = place(a[0], a[1], a[2], a[3], { flip: a[4] ? -1 : 1 }), q = s.win[w[0]];
        X.save(); enter(p); X.globalAlpha = Math.min(1, w[1]); part(q); X.restore(); X.restore(); light(w[2], w[3], Math.max(26, (q.w + q.h) * p.z * 0.95), 0.42 * w[1]);
      });
    });
    // гирлянды между крышами
    LINES.forEach(function (g, i) {
      const a = g[0], m = g[1], b = g[3], n = g[2], L = on ? seg(t, 30.1 + i * 0.22, 30.7 + i * 0.22) : 0, q = function (k) { const u = 1 - k; return [u * u * a[0] + 2 * u * k * m[0] + k * k * b[0], u * u * a[1] + 2 * u * k * m[1] + k * k * b[1]]; };
      X.strokeStyle = '#0a2b28'; X.lineWidth = 2.4; X.beginPath(); X.moveTo(a[0], a[1]); X.quadraticCurveTo(m[0], m[1], b[0], b[1]); X.stroke();
      for (let k = 1; k < n; k++) { const p = q(k / n), l = clamp(L * n - k + 1, 0, 1), c = [['#ffd98c'], ['#f0855c'], ['#8fd6a8']][k % 3][0]; X.fillStyle = l > 0.1 ? c : '#33575a'; X.beginPath(); X.ellipse(p[0], p[1] + 6, 4.4, 6.2, 0, 0, TAU); X.fill(); if (l) light(p[0], p[1] + 6, 24, l * (live() ? 0.5 + 0.18 * Math.sin(t * 6 + k * 2 + i) : 0.6)); }
    });
    // снежный намёт поверх оснований
    slope(function (x) { return 614 + 12 * Math.sin(x / 210 + 0.7) + 5 * Math.sin(x / 71); }, mix('#c9dedb', '#fbf0d8', warm * 0.85), mix('#6f9f9b', '#b9bda2', warm * 0.85), 150);
    if (warm) [[398, 640], [640, 634], [984, 640], [802, 646]].forEach(function (p, i) { X.save(); X.translate(p[0], p[1]); X.scale(1, 0.24); light(0, 0, i === 3 ? 120 : 210, 0.3 * warm); X.restore(); });
  }
  function hex(a) { return [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)]; }
  function mix(a, b, k) { const x = hex(a), y = hex(b); return 'rgb(' + x.map(function (v, i) { return Math.round(lerp(v, y[i], k)); }).join(',') + ')'; }

  /* ---------- текст в кадре ---------- */
  let unit = 1;                                                        // сколько точек экрана в единице плёнки
  const px = function (size, min) { return Math.max(size, min / unit); };
  function say(s, x, y, size, o) {
    o = o || {}; X.save(); X.globalAlpha *= o.a == null ? 1 : o.a; X.font = (o.w || 400) + ' ' + size + 'px ' + (o.f || 'Oranienbaum, Playfair, Georgia, serif'); X.textAlign = 'center'; X.textBaseline = 'alphabetic';
    X.shadowColor = 'rgba(2,20,18,.7)'; X.shadowBlur = size * 0.22 * B.q; X.shadowOffsetY = size * 0.04 * B.q; X.fillStyle = o.c || F; X.fillText(s, x, y); X.restore();
  }
  function wrap(s, font, max) { X.font = font; const w = s.split(' '), r = ['']; w.forEach(function (a) { const n = r[r.length - 1] ? r[r.length - 1] + ' ' + a : a; if (X.measureText(n).width > max && r[r.length - 1]) r.push(a); else r[r.length - 1] = n; }); return r; }
  function even(s, font, max) { let L = wrap(s, font, max); for (let m = max - 40; L.length > 1 && m > 300; m -= 40) { const l = wrap(s, font, m); if (l.length > L.length) break; L = l; } return L; }   // строки поровну, без одинокого слова
  const CAPS = [
    [5.7, 11.5, 'All year long the Horse carried a star'],
    [12.7, 16.75, 'And the Goat waited and never once looked at the clock.', 'Well, almost', 15.55],
    [19.7, 25.5, '“Shine for them,” said the Horse. “It’s your turn now”'],
    [29.3, 32.7, 'And a light came on in every window']
  ];
  const capAt = function (t) { for (let i = 0; i < CAPS.length; i++) if (t >= CAPS[i][0] && t < CAPS[i][1]) return CAPS[i]; return null; };
  let lift = 0;                                                        // на весь экран подпись приподнимается над пультом
  function caption(t) {
    const c = capAt(t); if (!c) return;
    const a = Math.min(seg(t, c[0], c[0] + 0.35), 1 - seg(t, c[1] - 0.3, c[1])), s = px(39, 17), font = '600 ' + s + 'px Playfair, Georgia, serif', L = even(c[2], font, 1216); if (c[3]) L.push(c[3]);
    const h = L.length * s * 1.28 + lift, g = X.createLinearGradient(0, FH - h - 110, 0, FH); g.addColorStop(0, 'rgba(2,22,20,0)'); g.addColorStop(0.55, 'rgba(2,22,20,.62)'); g.addColorStop(1, 'rgba(2,22,20,.82)');
    X.save(); X.globalAlpha = a; X.fillStyle = g; X.fillRect(0, FH - h - 110, FW, h + 110); X.restore();
    L.forEach(function (s2, i) { const late = c[3] && i === L.length - 1, u = late ? seg(t, c[4], c[4] + 0.3) : 1; if (late && t < c[4]) return; say(s2, FW / 2, FH - 34 - lift - (L.length - 1 - i) * s * 1.28, s * (late ? 0.7 + 0.3 * back(u) : 1), { a: a * u, w: 600, f: 'Playfair, Georgia, serif', c: late ? '#f6dfa6' : F }); });
  }

  /* ---------- сцена 1: ночь, городок спит ---------- */
  function sc1(t) {
    const k = io(seg(t, 1.5, 4.3)), y = lerp(-250, 371, k);
    X.save(); cam(640, y, lerp(1, 1.06, seg(t, 0, 5)));
    sky('#04211f', '#0a3c38', '#22655d', 600); X.save(); X.translate(0, -560); stars(t, 0, 0, 46); X.restore(); stars(t + 4, 40, -20, 26); moon(1050, -40, 62);
    town(t, false);
    // из трубы вместо дыма идёт храп
    for (let i = 0; i < 4; i++) { const u = ((t * 0.42 + i / 4) % 1), x = 462 + 46 * u + 12 * Math.sin(u * 7 + i), zy = 372 - 150 * u; X.save(); X.globalAlpha = Math.sin(u * Math.PI) * 0.9; X.translate(x, zy); X.rotate(-0.2 + 0.3 * Math.sin(u * 5)); X.fillStyle = '#d9ebe6'; X.font = '400 ' + (20 + 30 * u) + 'px Oranienbaum, Georgia, serif'; X.fillText('z', 0, 0); X.restore(); }
    X.restore(); snow(t, 0, y * 0.5, 0);
    const a = Math.min(seg(t, 0.35, 0.9), 1 - seg(t, 1.75, 2.1)), lw = px(330, 105);
    if (a > 0) { X.save(); X.globalAlpha = a; logo(FW / 2 - lw / 2, 262 - lw * 0.13 + 14 * (1 - out(seg(t, 0.35, 1.1))), lw); X.restore(); say('presents', FW / 2, 262 + lw * 0.13 + px(46, 17) * 1.35, px(46, 17), { a: a * seg(t, 0.6, 1.1) }); }
    const u = seg(t, 2.2, 2.75), b = Math.min(u, 1 - seg(t, 4.3, 4.6));
    if (b > 0) { say('The Star', FW / 2, 306 - 138 * k + 26 * (1 - out(u)), 188 * (0.92 + 0.08 * back(u)), { a: b }); const f = seg(t, 2.5, 3.5); sparkle(FW / 2 - 262 + 520 * f, 186 - 138 * k - 60 * Math.sin(f * Math.PI), 34 * Math.sin(f * Math.PI), t * 2); }
  }
  function logo(x, y, w) { const h = w * 1290 / 4758; if (LOGO) X.drawImage(LOGO, x, y, w, h); else say('nestudio', x + w / 2, y + h * 0.8, h * 0.9, { f: 'Golos, sans-serif', w: 600 }); }

  /* ---------- сцена 2: Лошадь везёт звезду ---------- */
  const V2 = 640, BUMP = 2650, FR = 2.15;
  const G2 = function (x) { const b = (x - BUMP) / 74; return 598 + 20 * Math.sin(x / 310) + 9 * Math.sin(x / 137 + 1) - 50 * Math.exp(-b * b); };
  const hx2 = function (t) { return (t - 5) * V2; };
  const sx2 = function (t) { const u = t - 5; return 858 + 34 * Math.sin(u * 0.9) + (u > 6.05 ? 1500 * (u - 6.05) * (u - 6.05) : 0); };
  function sled2(t) {                                                  // где сани и звезда в мире
    const ph = (t - 5) * FR * TAU, x = hx2(t) - 384 - 9 * Math.sin(ph), fly = seg(t, 9.74, 10.06), air = 34 * arc(fly) * (fly < 1 ? 1 : 0), rot = Math.atan2(G2(x + 85) - G2(x - 85), 170) * (fly > 0 && fly < 1 ? 0.35 : 1) + 0.022 * Math.sin(ph * 0.5);
    const f = seg(t, 9.8, 10.72);
    return { x: x, y: G2(x) + 4 - air - 3 * Math.abs(Math.sin(ph * 0.5)), rot: rot, sy: pop(t, 10.72, 0.1) * pop(t, 10.06, 0.08), off: 190 * arc(f) + 4 * Math.abs(Math.sin(ph * 0.5 + 0.6)), sr: 0.1 * Math.sin(ph * 0.5) + TAU * io(f) };
  }
  function sc2(t) {
    const u = t - 5, X0 = hx2(t), cx = X0 - sx2(Math.min(t, 11.05)), z = lerp(2.15, 1.15, io(seg(t, 5.35, 7))), ph = u * FR * TAU, s = sled2(t);
    X.save(); cam(lerp(s.x - cx + 60, 625, io(seg(t, 5.35, 7))), lerp(500, 402, io(seg(t, 5.35, 7))), z);
    sky('#052826', '#0f4a45', '#3b8278', 540); stars(t, cx * 0.02, 0, 34); moon(980 - cx * 0.03, 150, 66);
    slope(function (x) { return 452 - 62 * Math.sin(x / 330) - 34 * Math.sin(x / 141 + 2); }, '#2c6f69', '#1f5a56', 170, cx * 0.08);
    const h2 = function (x) { return 505 - 34 * Math.sin(x / 260 + 1) - 14 * Math.sin(x / 97); }; slope(h2, '#4d8a84', '#2f6b67', 150, cx * 0.2);
    for (let i = Math.floor(cx * 0.2 / 120) - 1; i < cx * 0.2 / 120 + 12; i++) { const x = i * 120 + rnd(i) * 70; fig('tree_' + (1 + (i & 1) * 2) + 'f', x - cx * 0.2, h2(x) + 8, 74 + 50 * rnd(i + 9), { shade: 0 }); }
    const h3 = function (x) { return 556 - 22 * Math.sin(x / 300 + 2) - 9 * Math.sin(x / 111); }; slope(h3, '#86b2ac', '#558c86', 130, cx * 0.46);
    for (let i = Math.floor(cx * 0.46 / 250) - 1; i < cx * 0.46 / 250 + 7; i++) { const x = i * 250 + rnd(i + 40) * 130; fig('tree_' + [1, 3, 2][((i % 3) + 3) % 3], x - cx * 0.46, h3(x) + 14, 170 + 90 * rnd(i + 5), { shade: 0, rot: live() ? 0.01 * Math.sin(t * 2 + i) : 0 }); }
    slope(G2, '#eaf3ee', '#8db3ae', 170, cx);
    // колея
    X.strokeStyle = 'rgba(70,122,122,.4)'; X.lineWidth = 4; [10, 24].forEach(function (d) { X.beginPath(); for (let x = -60; x <= s.x - cx - 60; x += 24) X.lineTo(x, G2(x + cx) + d); X.stroke(); });
    // снеговик смотрит вслед
    const nx = 1960, near = t - (5 + nx / V2), nh = near > 0.75 ? hopN(near - 0.75) : 0;
    if (nx - cx > -200 && nx - cx < 1500) { fig('snowman', nx - cx, G2(nx) - 14 - nh, 176, { flip: near > 0.5 ? -1 : 1, gy: G2(nx) - 14, rot: (near > 0 ? 0.24 * Math.exp(-2.4 * near) * Math.sin(near * 9) : 0), sy: pop(near, 0.5, 0.12) }); puff(near, 0.05, nx - cx + 10, G2(nx) - 120, 10, 260, 150, 700); }
    // постромки, сани, Лошадь
    const leap = arc(seg(t, 8.93, 9.42)), hy = G2(X0) + 3 - 27 * Math.max(0, Math.sin(ph - 0.5)) - 84 * leap, hs = sx2(t), slopeR = Math.atan2(G2(X0 + 70) - G2(X0 - 70), 140) * (1 - leap), st = 0.045 * Math.sin(ph - 0.5);
    const hp = { rot: slopeR * 0.7 + 0.062 * Math.sin(ph + 0.8) - 0.16 * leap * Math.cos(seg(t, 8.93, 9.42) * Math.PI), sx: 1 + st + 0.05 * leap, sy: 1 - st, blink: blink(t, 0.4) }, q = Object.assign({ ax: 372, ay: 566 }, hp), base = place('run', hs, hy, 262, q);
    const off = hs - sx2(Math.min(t, 11.05)), sl = sledge(s.x - cx + off, s.y, s.rot, s.sy, s.off, s.sr, t, 172);
    shade(hs, G2(X0) + 2, 130 * (1 - 0.4 * leap), 0.28);
    trail(t, function (e) { const w = sled2(e), k = 172 / 430, r = w.rot; return [w.x - cx + off + (296 - 340) * k + 0 * r, w.y + (128 - 412) * k - w.off]; }, 5, 12, 1.05);
    const h1 = at(base, 206, 330); rope(at(sl, 610, 236), h1, 10 + 9 * Math.sin(ph)); gallop(hs, hy, 262, ph, 1, hp); rope(at(sl, 520, 262), h1, 16 + 10 * Math.sin(ph + 0.4));
    light(sl.star[0], sl.star[1], 300, 0.2);
    // снег из-под копыт и полозьев
    for (let n = Math.floor(u * FR) - 2; n <= u * FR; n++) { if (n < 0) continue; const tl = 5 + (n + 0.06) / FR; puff(t, tl, hx2(tl) - 70 - cx + off, G2(hx2(tl)) + 6, 9, 330, 190, n * 31); puff(t, tl + 0.23, hx2(tl + 0.23) + 60 - cx + off, G2(hx2(tl)) + 6, 7, 260, 160, n * 47); }
    puff(t, 10.06, hx2(10.06) - 384 - cx, G2(hx2(10.06) - 384) + 6, 22, 520, 260, 900);
    X.restore(); snow(t, cx * 0.75, 0, 0);
    // ели у самой камеры
    [1990, 8760].forEach(function (x) { const sx = x - cx * 2.6; if (sx > -500 && sx < 1800) fig('treeB', sx, 960, 1000, { shade: 0 }); });
  }
  const hopN = function (u) { const p = u % 0.42; return u > 1.26 ? 0 : 30 * arc(p / 0.42); };

  /* ---------- сцена 3: Коза ждёт ---------- */
  function goat3(t) {                                                  // путь Козы: выглянула, спряталась, вышла
    const a = back(seg(t, 12.75, 13.15)), b = io(seg(t, 14.05, 14.28)), c = sm(seg(t, 14.7, 15.35)), startle = seg(t, 16.12, 16.42);
    const x = 905 - 118 * a + 118 * b - 232 * c, walk = c > 0 && c < 1 ? Math.abs(Math.sin(c * Math.PI * 3)) * 16 : 0;
    return { x: x, y: 636 - 24 * (1 - c) - walk - 34 * arc(startle), c: c, hid: a <= 0 || (b >= 1 && c <= 0), rot: -0.17 * a * (1 - b) + (c > 0 && c < 1 ? 0.06 * Math.sin(c * Math.PI * 3) : 0) + 0.02 * Math.sin(t * 1.7) * (c >= 1 ? 1 : 0), sy: pop(t, 16.12, 0.13) * pop(t, 16.42, 0.1) };
  }
  function sc3(t) {
    const g = goat3(t), z = lerp(1.42, 1, io(seg(t, 15.75, 16.7))), k = io(seg(t, 15.75, 16.7)), shake = live() && t > 17 && t < 17.35 ? Math.sin(t * 90) * 4 * (17.35 - t) / 0.35 : 0;
    X.save(); const n = io(seg(t, 17.3, 18.5)); cam(lerp(lerp(792, 640, k), 508, n), lerp(lerp(488, 371, k), 428, n) + shake, z * lerp(1, 1.27, n));
    sky('#052826', '#0f4a45', '#3b8278', 560); stars(t, 30, 0, 34); moon(250, 130, 58);
    slope(function (x) { return 500 - 40 * Math.sin(x / 300 + 0.6) - 16 * Math.sin(x / 120); }, '#4d8a84', '#2f6b67', 150);
    [[60, 505, 110], [170, 512, 90], [430, 500, 120], [520, 506, 84]].forEach(function (a, i) { fig('tree_' + (i & 1 ? 3 : 1) + 'f', a[0], a[1], a[2], { shade: 0 }); });
    fig('roof_2', 690, 562, 130, { shade: 0 }); slope(function (x) { return 552 - 14 * Math.sin(x / 260 + 1); }, '#86b2ac', '#558c86', 120);
    fig('tree_3', 548, 588, 236); fig('tree_1', 1262, 604, 290);
    slope(function (x) { return 596 + 9 * Math.sin(x / 240); }, '#e6f0eb', '#86aea9', 170);
    // Коза за углом: до выхода её закрывает дом
    const joy = t >= 17.62, far = t < 15.05;
    const goat = function () {
      if (!joy) { fig('think', g.x, g.y, 300, { flip: -1, rot: g.rot, sy: g.sy * breath(t, 1) * pop(t, 17.62, 0.2), sx: 2 - g.sy * pop(t, 17.62, 0.2), gy: 636 - 24 * (1 - g.c), shade: g.hid ? 0 : 1, blink: Math.max(blink(t, 0.9), t > 13.5 && t < 13.64 ? 1 : 0) }); return; }
      const v = t - 17.62, p = (v % 0.48) / 0.48, h = 78 * arc(p) * (v < 1.44 ? 1 : 0), q = v < 1.44 ? 1 - 0.2 * Math.exp(-p * 14) - 0.12 * Math.exp(-(1 - p) * 16) + 0.07 * arc(p) : pop(v, 1.44, 0.14);
      fig('joyD', g.x - 12, 636 - h, 300, { flip: -1, gy: 636, sy: q, sx: 2 - q, rot: 0.07 * Math.sin(v * 6.5) }); for (let n = 1; n < 4; n++) puff(v, n * 0.48, g.x - 12, 634, 12, 260, 150, 300 + n * 20);
    };
    if (far) goat(); fig('b_house', 1020, 628, 452); if (!far) goat();
    slope(function (x) { return 651 + 7 * Math.sin(x / 190 + 1); }, '#d9e8e3', '#7ba6a2', 150);
    puff(t, 16.42, g.x, 636, 9, 200, 110, 50);
    // пузырь с часами
    const w = seg(t, 15.5, 15.8), e = seg(t, 16.12, 16.2);
    if (w > 0 && e < 1) {
      const bx = g.x - 172, by = 356, r = 78 * back(w) * (1 + e * 0.25); X.save(); X.globalAlpha = 1 - e; X.fillStyle = F; [[g.x - 88, 404, 8], [g.x - 106, 392, 12]].forEach(function (c) { X.beginPath(); X.arc(c[0], c[1], c[2] * w, 0, TAU); X.fill(); });
      X.beginPath(); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.05 * Math.sin(t * 3); X.moveTo(bx + Math.cos(a) * r * 0.72 + r * 0.42, by + Math.sin(a) * r * 0.72); X.arc(bx + Math.cos(a) * r * 0.72, by + Math.sin(a) * r * 0.72, r * 0.42, 0, TAU); } X.fill(); X.beginPath(); X.arc(bx, by, r * 0.85, 0, TAU); X.fill();
      const c = r * 0.74; X.lineWidth = c * 0.13; X.strokeStyle = '#c98a5a'; X.beginPath(); X.arc(bx, by, c, 0, TAU); X.stroke(); X.strokeStyle = '#14372a'; X.lineCap = 'round';
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; X.lineWidth = c * (i % 3 ? 0.04 : 0.08); X.beginPath(); X.moveTo(bx + Math.cos(a) * c * 0.8, by + Math.sin(a) * c * 0.8); X.lineTo(bx + Math.cos(a) * c * 0.68, by + Math.sin(a) * c * 0.68); X.stroke(); }
      const m = (t - 15.5) * 17; [[m, 0.62, 0.075, '#14372a'], [m / 12 - 1, 0.4, 0.11, '#c9532d']].forEach(function (l) { X.strokeStyle = l[3]; X.lineWidth = c * l[2]; X.beginPath(); X.moveTo(bx, by); X.lineTo(bx + Math.sin(l[0]) * c * l[1], by - Math.cos(l[0]) * c * l[1]); X.stroke(); }); X.restore();
    }
    // Лошадь: влетает, тормозит всеми копытами
    if (t > 16.1) {
      const p = out(seg(t, 16.15, 17.2)), hx = lerp(-620, 372, p), brake = sm(seg(t, 16.55, 16.8)), stop = t >= 17.36, ph = (t - 16.1) * FR * 1.15 * TAU * (1 - brake * 0.3), sq = pop(t, 17.36, 0.15);
      const sx = hx - lerp(384, 322, sm(seg(t, 16.95, 17.2))) - 40 * sm(seg(t, 17.2, 17.8)), hop = seg(t, 17.02, 17.5);
      const sl = sledge(sx, 640 - 10 * arc(seg(t, 17.05, 17.25)), 0.05 * Math.sin(seg(t, 17.05, 17.5) * Math.PI), pop(t, 17.5, 0.08), 96 * arc(hop) + 0, 0.5 * Math.sin(hop * TAU), t, 190), a = { ax: 372, ay: 566, rot: -0.2 * brake * (1 - seg(t, 17.12, 17.36)) + 0.05 * Math.sin(ph) * (1 - brake), sx: 1 - 0.05 * brake, sy: 1 + 0.02 * brake };
      if (!stop) { const hp = place('run', hx, 640, 292, a); shade(hx, 640, 140, 0.28); rope(at(sl, 610, 236), at(hp, 206, 330), 12 + 26 * brake); gallop(hx, 640 - 20 * Math.max(0, Math.sin(ph)) * (1 - brake), 292, ph, 1 - brake, a); rope(at(sl, 520, 262), at(hp, 206, 330), 18 + 30 * brake); }
      else {
        const hp = fig('stand', hx, 640, 300, { flip: -1, sy: sq * breath(t * 2.6, 0), sx: 2 - sq, blink: blink(t, 1.9), rot: 0.012 * Math.sin(t * 8) * Math.exp(-(t - 17.36)) }), b = at(hp, 470, 330); rope(at(sl, 610, 236), b, 40); rope(at(sl, 520, 262), b, 46);
        [17.62, 18.22, 18.8].forEach(function (s0) { const u = seg(t, s0, s0 + 0.62); if (u > 0 && u < 1) { const n = at(hp, 40, 262); X.globalAlpha = 0.6 * (1 - u); dot(n[0] + 14 + 54 * u, n[1] - 8 * u, 13 + 30 * u, 'smoke'); X.globalAlpha = 1; } });
      }
      for (let n = 0; n < 13; n++) { const tl = 16.55 + n * 0.05, q2 = lerp(-620, 372, out(seg(tl, 16.15, 17.2))); puff(t, tl, q2 + 112, 642, 8, 170, 230 - n * 9, 400 + n * 13); puff(t, tl, q2 + 150 + n * 3, 642, 6, 340, 330 - n * 14, 800 + n * 17); }
    }
    X.restore(); snow(t, 200, 0, 0);
  }

  /* ---------- сцена 4: звезда переходит к Козе ---------- */
  const H4 = [392, 632, 430], G4 = [890, 634, 388];
  let P4 = null;
  function star4(t) {
    if (!P4) P4 = [at(place('hlan', H4[0], H4[1], H4[2], { flip: -1 }), 100, 408), at(place('glan', G4[0], G4[1], G4[2]), 96, 418)];
    const a = P4[0], b = P4[1], p = io(seg(t, 20.85, 22.95)), u = 1 - p, lift = 40 * sm(seg(t, 20.55, 20.85)) * u, th = p * TAU, r = 58 * Math.sin(p * Math.PI);
    return [u * u * u * a[0] + 3 * u * u * p * 700 + 3 * u * p * p * 520 + p * p * p * b[0] + Math.sin(th) * r, u * u * u * a[1] + 3 * u * u * p * 420 - 3 * u * p * p * 120 + p * p * p * b[1] - lift + (1 - Math.cos(th)) * r * 0.5];
  }
  function sc4(t) {
    const s = star4(t), given = t >= 22.97, left = t >= 20.62, z = lerp(1.0, 1.09, sm(seg(t, 19, 23.4)));
    X.save(); cam(lerp(640, 670, seg(t, 21, 23.4)), 371 - 8 * seg(t, 19, 23), z);
    sky('#042422', '#0c433e', '#2f746b', 560); stars(t, -40, 0, 38);
    slope(function (x) { return 520 - 26 * Math.sin(x / 280 + 2) - 10 * Math.sin(x / 110); }, '#417d77', '#2a625e', 140);
    [['tree_1f', 170, 560, 150], ['roof_3', 520, 606, 150], ['roof_1', 668, 602, 160], ['tree_3f', 765, 582, 160], ['roof_2', 1130, 604, 150], ['tree_1f', 1020, 580, 140], ['tree_3f', 1230, 580, 150]].forEach(function (a) { fig(a[0], a[1], a[2], a[3], { shade: 0 }); });
    slope(function (x) { return 590 + 12 * Math.sin(x / 300); }, '#cfe2dc', '#6f9e99', 190);
    X.save(); X.translate(s[0], 640); X.scale(1, 0.22); light(0, 0, 420, 0.4); X.restore();
    // Лошадь: держит, кланяется, садится
    const bow = pop(t, 20.62, 0.14), sit = t >= 24.42, drop = seg(t, 24.42, 24.6);
    if (!left) fig('hlan', H4[0], H4[1], H4[2], { flip: -1, sy: breath(t) * bow, sx: 2 - bow, blink: blink(t, 0.2), rot: 0.012 * Math.sin(t * 2) - 0.05 * sm(seg(t, 20.3, 20.6)) });
    else if (!sit) { const l = out(seg(t, 20.62, 21.3)) - sm(seg(t, 23.6, 24.2)); fig('bow', H4[0], H4[1], 403, { flip: -1, rot: 0.1 * l, sy: bow * pop(t, 24.42, 0.1) * (1 - 0.02 * l) * breath(t), sx: 2 - bow }); }
    else { const q = 1 + (1 - out(drop)) * 0.12 - 0.2 * Math.exp(-(t - 24.6) * 6) * Math.cos((t - 24.6) * 17) * (t > 24.6 ? 1 : 0); fig('sit', H4[0] + 4, H4[1] + 6 - 74 * (1 - drop * drop), 378, { flip: -1, gy: H4[1] + 6, sy: q * breath(t), sx: 2 - q, blink: t > 25.05 ? Math.max(0, Math.sin(seg(t, 25.05, 25.75) * Math.PI)) : 0 }); }
    puff(t, 24.6, H4[0] - 60, H4[1] + 6, 20, 520, 250, 210); puff(t, 24.6, H4[0] + 70, H4[1] + 6, 20, 520, 250, 260);
    // Коза: машет, провожает звезду взглядом, берёт фонарь
    const gp = pop(t, 22.97, 0.19), look = seg(t, 20.8, 22.9), rt = given ? 0.03 * Math.sin((t - 22.97) * 5) * Math.exp(-(t - 22.97)) : lerp(-0.045, 0.02, sm(look)) + 0.02 * Math.sin(t * 2.2) * (1 - look);
    if (!given) fig('gwave', G4[0], G4[1] - 30 * arc(seg(t, 19.55, 19.85)), 392, { gy: G4[1], rot: rt, sy: breath(t, 2) * gp * pop(t, 19.85, 0.08), sx: 2 - gp, blink: blink(t, 1.1) });
    else {
      const u = t - 22.97, sw = 0.42 * Math.exp(-1.15 * u) * Math.cos(6.2 * u) + 0.03 * Math.sin(t * 2.4), hop = 34 * arc(seg(t, 23.75, 24.05)), g = fig('glan', G4[0], G4[1] - hop, G4[2], { gy: G4[1], rot: rt, sy: gp * breath(t, 2) * pop(t, 24.05, 0.09), sx: 2 - gp, swing: sw, blink: blink(t, 0.1) }), c = at(g, 95, 317), r = (418 - 317) * g.z;
      s[0] = c[0] - Math.sin(sw) * r; s[1] = c[1] + Math.cos(sw) * r; light(s[0], s[1], 250, 0.55); light(s[0], s[1], 90, 0.4);
    }
    if (!left) { light(s[0], s[1], 260, 0.42); light(s[0], s[1], 90, 0.3 + 0.3 * seg(t, 20.2, 20.6)); }
    else if (!given) { trail(t, star4, 20.7, 23, 1.7); starAt(s[0], s[1], lerp(120, 100, seg(t, 20.8, 22.9)), 0.35 * Math.sin((t - 20.7) * 3.2) * (1 - seg(t, 22.3, 22.95)), t); }
    if (given) { trail(t, star4, 21.8, 22.97, 1.7); const f = seg(t, 22.97, 23.6); if (f < 1) { light(s[0], s[1], 220 + 420 * f, 0.9 * (1 - f)); X.save(); X.strokeStyle = 'rgba(255,226,160,' + (0.8 * (1 - f)) + ')'; X.lineWidth = 7 * (1 - f); X.beginPath(); X.arc(s[0], s[1], 60 + 330 * out(f), 0, TAU); X.stroke(); X.restore(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.3, d = 50 + 210 * out(f); X.globalAlpha = 1 - f; sparkle(s[0] + Math.cos(a) * d, s[1] + Math.sin(a) * d, 16, a); } X.globalAlpha = 1; } }
    // вокруг темно, светит только звезда
    const d = X.createRadialGradient(s[0], s[1], 90, s[0], s[1], 780); d.addColorStop(0, 'rgba(2,22,24,0)'); d.addColorStop(0.45, 'rgba(2,22,24,.2)'); d.addColorStop(1, 'rgba(2,22,24,.74)'); X.fillStyle = d; X.fillRect(-200, -200, 1700, 1200);
    X.restore(); snow(t, 90, 0, 0); return s;
  }

  /* ---------- сцена 5: звезда на башне, загораются окна ---------- */
  const SPOT = [[204, 656], [RIDGE[0], RIDGE[1]], [592, 312]];
  function goat5(t) {                                                  // прыжки: земля → конёк дома → шпиль → обратно на конёк
    const a = seg(t, 26.95, 27.5), b = seg(t, 27.82, 28.42), c = seg(t, 29.45, 29.98), A = SPOT;
    if (c > 0) return [lerp(A[2][0], A[1][0], c), lerp(A[2][1], A[1][1], c) - 84 * arc(c), 3, c];
    if (b > 0) return [lerp(A[1][0], A[2][0], b), lerp(A[1][1], A[2][1], b) - 96 * arc(b), 2, b];
    return [lerp(A[0][0], A[1][0], a), lerp(A[0][1], A[1][1], a) - 110 * arc(a), a > 0 ? 1 : 0, a];
  }
  const GH = 128;
  function star5(t) {
    if (t < 26.95) return null; const g = goat5(Math.min(t, 28.62) - 0.05), h = [g[0] + 76, g[1] - 92], k = seg(t, 28.5, 28.85);
    return k ? [lerp(h[0], TOP[0], sm(k)), lerp(h[1], TOP[1], sm(k)) - 40 * arc(k)] : h;
  }
  const FIRE = [[30.25, 300, 150, 1], [30.75, 930, 120, 0], [31.15, 480, 90, 2], [31.55, 1110, 190, 1], [31.95, 170, 110, 0], [32.25, 760, 70, 2]];
  function fire(t) {
    FIRE.forEach(function (f, n) {
      const u = t - f[0]; if (u < 0 || u > 2.2) return; const col = ['255,206,96', '255,122,72', '140,240,178'][f[3]];
      X.save(); X.lineCap = 'round';
      if (u < 0.55) { const p = out(u / 0.55), x = f[1] + (1 - p) * 60, y = lerp(620, f[2], p); X.strokeStyle = 'rgba(255,226,170,.8)'; X.lineWidth = 4; X.beginPath(); X.moveTo(x + 8, y + 46 * (1 - p) + 6); X.lineTo(x, y); X.stroke(); dot(x, y, 7); }
      else {
        const v = u - 0.55, a = clamp(1.25 - v / 1.25, 0, 1), N = Math.round(34 * Math.max(0.6, few)); if (v < 0.35) { X.save(); X.globalCompositeOperation = 'lighter'; X.globalAlpha = 0.8 * (1 - v / 0.35); X.drawImage(B.glow, f[1] - 300, f[2] - 300, 600, 600); X.restore(); }
        const P = function (i, w) { const an = i / N * TAU + rnd(n), R = (160 + 70 * rnd(i + n * 40)) * (i % 2 ? 1 : 0.6) * (1 - Math.exp(-3.1 * w)); return [f[1] + Math.cos(an) * R, f[2] + Math.sin(an) * R + 62 * w * w]; };
        for (let i = 0; i < N; i++) { const p = P(i, v), q = P(i, Math.max(0, v - 0.05 - 0.13 * Math.min(1, v * 2))), tw = v > 0.7 ? 0.45 + 0.55 * Math.sin(t * 40 + i * 5) : 1; X.globalAlpha = Math.max(0, a * tw); X.strokeStyle = 'rgba(' + (i % 4 ? col : '255,250,235') + ',1)'; X.lineWidth = 5.4 - 2.6 * Math.min(1, v); X.beginPath(); X.moveTo(q[0], q[1]); X.lineTo(p[0], p[1]); X.stroke(); if (i % 3 === 0) sparkle(p[0], p[1], 9, i + v * 3); }
      }
      X.restore();
    });
  }
  function sc5(t) {
    const g = goat5(t), k = io(seg(t, 28.95, 30.7)), follow = goat5(t - 0.12), fx = lerp(follow[0] + 40, 640, k), fy = lerp(follow[1] - 104, 371, k), lit = seg(t, 28.85, 29.2);
    X.save(); cam(fx, fy, lerp(lerp(2.05, 1.85, seg(t, 26.9, 28.4)), 1, k));
    sky(mix('#042422', '#0a3f38', lit), mix('#0c433e', '#17665a', lit), mix('#2f746b', '#6fa288', lit), 600); X.save(); X.translate(0, -470); stars(t, 0, 0, 30); X.restore(); stars(t, -40, 0, 38); fire(t);
    // лучи от звезды на башне
    if (lit) { X.save(); X.translate(TOP[0], TOP[1]); X.rotate(live() ? t * 0.05 : 0); X.globalAlpha = 0.13 * lit; X.fillStyle = '#ffc77e'; for (let i = 0; i < 12; i++) { X.rotate(TAU / 12); X.beginPath(); X.moveTo(-5, 0); X.lineTo(-46, -760); X.lineTo(46, -760); X.lineTo(5, 0); X.fill(); } X.restore(); light(TOP[0], TOP[1], 460, 0.5 * lit); }
    town(t, true);
    const s = star5(t);
    if (t >= 28.85) { const p = pop(t, 28.9, 0.3); starAt(TOP[0], TOP[1], 74 * p, 0.12 * Math.exp(-3 * (t - 28.9)) * Math.sin((t - 28.9) * 14), t, 1); light(TOP[0], TOP[1], 130, 0.5); const f = seg(t, 28.88, 29.9); if (f < 1) { X.strokeStyle = 'rgba(255,230,170,' + 0.75 * (1 - f) + ')'; X.lineWidth = 9 * (1 - f) + 1; X.beginPath(); X.arc(TOP[0], TOP[1], 40 + 820 * out(f), 0, TAU); X.stroke(); light(TOP[0], TOP[1], 120 + 500 * f, 0.9 * (1 - f)); } }
    // Коза
    const m = g[2], u = g[3], crouch = m === 0 ? 1 - 0.24 * sm(seg(t, 26.55, 26.9)) + 0.24 * seg(t, 26.9, 26.95) : 1;
    if (m === 0) { const gl = fig('glan', g[0], g[1], GH, { sy: crouch * breath(t), sx: 2 - crouch, rot: 0.07 * seg(t, 26.3, 26.6), swing: 0.12 * Math.sin(t * 5), blink: blink(t, 2.1) }), c = at(gl, 95, 418); light(c[0], c[1], 90, 0.55); }
    else if (m < 3 && t < 29.3) {
      const land1 = m === 1 && u >= 1, land2 = m === 2 && u >= 1, sq = land1 ? pop(t, 27.5, 0.26) * (1 - 0.2 * sm(seg(t, 27.66, 27.8))) : land2 ? pop(t, 28.42, 0.2) : 1 + 0.1 * arc(u), r = land1 ? 0.06 : land2 ? -0.42 : lerp(-0.42, 0.26, u);
      fig('jump', g[0], g[1] + (land1 ? 4 : 0), GH, { rot: r, sy: sq, sx: 2 - sq, shade: 0 });
    } else { const v = t - 29.98, p = v > 0 ? (v % 0.5) / 0.5 : u, h = v > 0 ? 34 * arc(p) : 0, q = v > 0 ? 1 - 0.2 * Math.exp(-p * 13) + 0.08 * arc(p) - 0.1 * Math.exp(-(1 - p) * 15) : 1 + 0.08 * arc(u); fig('joy', g[0], g[1] - h, GH, { sy: q * pop(t, 29.3, 0.12), sx: 2 - q, rot: v > 0 ? 0.09 * Math.sin(v * TAU) : -0.1 + 0.3 * u, shade: 0 }); }
    if (s && t < 28.85) { trail(t, star5, 26.95, 28.85, 0.6); starAt(s[0], s[1], lerp(38, 74, seg(t, 28.5, 28.85)), 0.2 * Math.sin(t * 7), t); }
    puff(t, 26.97, SPOT[0][0], SPOT[0][1], 14, 200, 100, 20, 0.5); puff(t, 27.5, RIDGE[0], RIDGE[1] + 2, 18, 240, 110, 60, 0.55); puff(t, 27.84, RIDGE[0], RIDGE[1] + 2, 10, 200, 80, 90, 0.5); puff(t, 28.42, SPOT[2][0] + 10, SPOT[2][1], 12, 190, 70, 130, 0.5); puff(t, 29.98, RIDGE[0], RIDGE[1] + 2, 16, 240, 100, 160, 0.55);
    // Лошадь машет снизу
    const w = live() ? 0.07 * Math.sin(t * 7) : 0; fig('hwave', 1128, 706, 208, { flip: -1, rot: w, sy: breath(t * 2), blink: blink(t, 0.7) });
    X.restore(); snow(t, fx * 0.4, fy * 0.4, 0);
  }

  /* ---------- сцена 6: вместе ---------- */
  function sc6(t) {
    const u = sm(seg(t, 33, 38)), z = lerp(1.0, 1.1, u) * 0.697, fr = B.friends, cx = 960, cy = lerp(536, 516, u);
    X.save(); X.translate(FW / 2, FH / 2); X.scale(z, z); X.translate(-cx, -cy); X.drawImage(fr.c, 0, 0, 1920, 1080);
    [0, 2].forEach(function (i) { lids({ eyes: EYES.sc_friends.slice(i, i + 2) }, blink(t, i ? 2.6 : 1.2)); });
    light(962, 724, 330, live() ? 0.36 + 0.09 * Math.sin(t * 2.6) : 0.4); light(962, 724, 130, 0.3); X.restore();
    snow(t, 0, 0, 0, 0.75);
    const a = seg(t, 33.7, 34.5), s = 75; say('Happy Holidays and Happy New Year 2027!', FW / 2, 128 + 24 * (1 - out(a)), s * 0.84, { a: a });
    const f = seg(t, 34.4, 35.7); if (f > 0 && f < 1) for (let i = 0; i < 3; i++) sparkle(110 + 1060 * f - i * 36, 104 - 34 * Math.sin(f * Math.PI) + i * 12, (30 - i * 8) * Math.sin(f * Math.PI), t * 2 + i);
    // табличка студии на снегу
    const p = seg(t, 35, 35.6); if (p > 0) { const w = px(268, 92), h = w * 0.36, y = FH - 26 - lift - h / 2 + (1 - back(p)) * 160; X.save(); X.translate(FW - 34 - w / 2, y); X.rotate(0.035 * Math.exp(-3 * (t - 35.6)) * Math.sin((t - 35.6) * 12) * (p >= 1 ? 1 : 0)); X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 16 * B.q; X.shadowOffsetY = 6 * B.q; round(-w / 2, -h / 2, w, h, h * 0.2); X.fillStyle = '#e2b25a'; X.fill(); X.shadowColor = 'transparent'; const b = Math.max(4, w * 0.018); round(-w / 2 + b, -h / 2 + b, w - b * 2, h - b * 2, h * 0.16); X.fillStyle = '#0f3d2c'; X.fill(); logo(-w * 0.4, -w * 0.4 * 1290 / 4758, w * 0.8); X.restore(); }
  }
  function round(x, y, w, h, r) { X.beginPath(); X.moveTo(x + r, y); X.arcTo(x + w, y, x + w, y + h, r); X.arcTo(x + w, y + h, x, y + h, r); X.arcTo(x, y + h, x, y, r); X.arcTo(x, y, x + w, y, r); X.closePath(); }

  /* ---------- склейки ---------- */
  function iris(x, y, k) {                                             // шторка-звезда: k = 1 открыта
    if (k >= 1) return; const r = 1900 * k * k; X.save(); X.fillStyle = '#021311'; X.beginPath(); X.rect(-10, -10, FW + 20, FH + 20);
    if (r > 1) { for (let i = 9; i >= 0; i--) { const a = -Math.PI / 2 + i * Math.PI / 5 + (1 - k) * 0.5, q = i % 2 ? r * 0.52 : r, px1 = x + Math.cos(a) * q, py = y + Math.sin(a) * q; if (i === 9) X.moveTo(px1, py); else X.lineTo(px1, py); } X.closePath(); }
    X.fill('evenodd'); X.restore();
  }
  function firs(t, t0, d) {                                            // стена елей пролетает перед камерой
    const p = (t - t0) / d; if (p < 0 || p > 1) return; const x = lerp(1500, -3300, p); X.save(); X.fillStyle = '#062522'; X.fillRect(x + 330, -10, 2100, FH + 20); X.restore();
    [[180, 1], [420, 1.1], [2360, 1], [2560, 0.92], [900, 1.05], [1400, 1], [1900, 1.1]].forEach(function (a) { fig('treeB', x + a[0], 900, 1080 * a[1], { shade: 0 }); });
  }
  function fade(k, c) { if (k <= 0) return; X.save(); X.globalAlpha = Math.min(1, k); X.fillStyle = c; X.fillRect(-10, -10, FW + 20, FH + 20); X.restore(); }

  /* ---------- перед фильмом: занавес и счётчик ---------- */
  function leader(t) {                                                 // −2.7 … 0: ракорд 3-2-1
    const u = t - LEAD, n = 3 - Math.floor(u / 0.9), k = (u % 0.9) / 0.9, cx = FW / 2, cy = FH / 2, R = 262;
    X.fillStyle = '#d9c9a3'; X.fillRect(0, 0, FW, FH); X.fillStyle = 'rgba(78,56,30,.28)'; X.beginPath(); X.moveTo(cx, cy); X.arc(cx, cy, 900, -Math.PI / 2, -Math.PI / 2 + k * TAU); X.closePath(); X.fill();
    X.strokeStyle = '#3a2a1a'; X.lineWidth = 4; X.beginPath(); X.moveTo(0, cy); X.lineTo(FW, cy); X.moveTo(cx, 0); X.lineTo(cx, FH); X.stroke(); X.lineWidth = 7; [R, R - 34].forEach(function (r) { X.beginPath(); X.arc(cx, cy, r, 0, TAU); X.stroke(); });
    X.lineWidth = 6; X.beginPath(); X.moveTo(cx, cy); X.lineTo(cx + Math.sin(k * TAU) * 900, cy - Math.cos(k * TAU) * 900); X.stroke();
    X.save(); X.translate(cx, cy); const z = 1.12 - 0.12 * out(Math.min(1, k * 5)); X.scale(z, z); X.fillStyle = '#2a1c10'; X.font = '400 380px Oranienbaum, Georgia, serif'; X.textAlign = 'center'; X.textBaseline = 'alphabetic'; X.fillText(String(clamp(n, 1, 3)), 0, 124); X.restore();
  }
  function curtain(t) {                                                // занавес расходится: складки сжимаются к краям
    const k = io(seg(t, PRE + 0.3, LEAD - 0.1)), W = FW / 2 * (1 - k * 0.98) + 8, N = 9; if (k >= 1) return;
    for (let side = 0; side < 2; side++) {
      X.save(); if (side) { X.translate(FW, 0); X.scale(-1, 1); }
      const wave = live() ? Math.sin(k * Math.PI) * 26 : 0;
      for (let i = 0; i < N; i++) {
        const x0 = W * i / N, x1 = W * (i + 1) / N + 1, g = X.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#6d2410'); g.addColorStop(0.28, '#b9492a'); g.addColorStop(0.5, '#d2603b'); g.addColorStop(0.74, '#a83f22'); g.addColorStop(1, '#5e1d0d');
        const y0 = FH - 13 + Math.sin(i * 1.7 + k * 9) * wave * 0.5, dx = wave * Math.sin(i + k * 6); X.fillStyle = g; X.beginPath(); X.moveTo(x0, -5); X.lineTo(x1, -5); X.quadraticCurveTo(x1 + dx, FH * 0.6, x1, y0); X.quadraticCurveTo((x0 + x1) / 2, y0 + 16, x0, y0); X.quadraticCurveTo(x0 + dx, FH * 0.6, x0, -5); X.fill();
        X.strokeStyle = '#e2b25a'; X.lineWidth = 9; X.beginPath(); X.moveTo(x0, y0 - 3); X.quadraticCurveTo((x0 + x1) / 2, y0 + 13, x1, y0 - 3); X.stroke();
      }
      X.restore();
    }
    const g = X.createLinearGradient(0, 0, 0, FH); g.addColorStop(0, 'rgba(20,4,0,.5)'); g.addColorStop(0.3, 'rgba(20,4,0,0)'); g.addColorStop(1, 'rgba(20,4,0,.35)'); X.fillStyle = g; X.fillRect(0, 0, FW, FH);
  }

  /* ---------- кадр целиком ---------- */
  function frame(ctx, t, o) {
    X = ctx; const age = live() ? 1 : 0, f12 = Math.floor(t * 12);
    X.save(); X.beginPath(); X.rect(0, 0, FW, FH); X.clip();
    if (t < LEAD) { X.fillStyle = '#0a0f0d'; X.fillRect(0, 0, FW, FH); curtain(t); X.restore(); return; }
    X.save(); if (age) X.translate((rnd(f12) - 0.5) * 1.5, (rnd(f12 + 5) - 0.5) * 1.8);      // плёнка чуть дрожит в рамке
    if (t < 0) leader(t);
    else if (t < 5) { sc1(t); iris(462, 372, 1 - io(seg(t, 4.55, 4.98)) ); fade(1 - seg(t, 0, 0.5), '#021311'); }
    else if (t < 12) { sc2(t); if (t < 5.6) iris(640, 330, out(seg(t, 5.02, 5.6))); firs(t, 11.62, 0.76); }
    else if (t < 19) { sc3(t); firs(t, 11.62, 0.76); fade(seg(t, 18.75, 19), '#042422'); }
    else if (t < 26) { const s = sc4(t); fade(1 - seg(t, 19, 19.35), '#042422'); if (t > 25.5) iris(640 + (s[0] - 670) * 1.09, 371 + (s[1] - 363) * 1.09, 1 - io(seg(t, 25.55, 25.98))); }
    else if (t < 33) { sc5(t); if (t < 26.6) iris(520, 380, out(seg(t, 26.02, 26.6))); fade(sm(seg(t, 32.72, 33)), '#fff1cf'); }
    else { sc6(t); fade(1 - sm(seg(t, 33, 33.7)), '#fff1cf'); }
    if (t >= 0 && o.caps) caption(t);
    X.restore();
    X.drawImage(B.vig, 0, 0, FW, FH);
    if (age) {                                                         // зерно, царапина, дыхание лампы проектора
      X.save(); X.globalAlpha = t < 0 ? 0.16 : 0.075; const g = B.grain[f12 % 3 < 0 ? 0 : f12 % 3], ox = -rnd(f12) * 200, oy = -rnd(f12 + 9) * 200; for (let x = ox; x < FW; x += 320) for (let y = oy; y < FH; y += 320) X.drawImage(g, x, y, 320, 320);
      if (rnd(f12 + 77) > 0.86) { X.globalAlpha = 0.14; X.fillStyle = '#fff'; X.fillRect(rnd(f12 + 3) * FW, 0, 1.4, FH); }
      X.globalAlpha = 0.025 * rnd(f12 + 21); X.fillStyle = '#000'; X.fillRect(0, 0, FW, FH); X.restore();
    }
    X.restore();
  }

  // звуковая дорожка: [секунда, эффект]
  const CUES = [[PRE + 0.35, 'whoosh'], [LEAD, 'tick'], [LEAD + 0.9, 'tick'], [LEAD + 1.8, 'tick'], [0.05, 'shutter'], [2.4, 'star'], [4.6, 'whoosh'], [5.1, 'bell'], [6.6, 'bell'], [7.95, 'whoosh'], [8.93, 'jump'], [9.45, 'land'], [9.8, 'jump'], [10.72, 'catch'], [11.3, 'bell'], [11.75, 'whoosh'],
    [12.8, 'pop'], [14.1, 'whoosh'], [14.75, 'pop'], [15.55, 'tick'], [15.7, 'tick'], [15.85, 'tick'], [16.0, 'tick'], [16.13, 'bell'], [16.6, 'whoosh'], [17.2, 'land'], [17.64, 'jump'], [18.1, 'jump'], [18.6, 'jump'],
    [20.62, 'star'], [21.3, 'star'], [21.95, 'star'], [22.97, 'match'], [24.6, 'land'], [26.95, 'jump'], [27.5, 'land'], [27.82, 'jump'], [28.42, 'land'], [28.88, 'open']]
    .concat([0, 2, 4, 6, 8, 10, 12, 14].map(function (n) { return [WIN0 + n * WIN1 + 0.02, 'star']; }), FIRE.map(function (f) { return [f[0] + 0.55, 'pop']; }), [[33.1, 'win'], [35.05, 'land']]).sort(function (a, b) { return a[0] - b[0]; });
  const TUNE = [[-9, 'silent'], [5, 'jingle'], [19, 'silent'], [26, 'shchedryk'], [33, 'silent']];
  const tuneAt = function (t) { let n = TUNE[0][1]; TUNE.forEach(function (a) { if (t >= a[0]) n = a[1]; }); return n; };

  /* ================= часть 2: зал ================= */
  const ICON = {
    play: '<path d="M8 5.2v13.6c0 .8.9 1.3 1.6.9l10.6-6.8c.6-.4.6-1.3 0-1.7L9.6 4.3c-.7-.4-1.6.1-1.6.9z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M8 5v14M16 5v14" stroke-width="3.4"/>', again: '<path d="M5 12a7 7 0 1 0 2.2-5.1M4.6 4.2v3.6h3.6"/>',
    full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>', small: '<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>',
    on: '<path d="M4 9.5v5h3.4L12 18.6V5.4L7.4 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>', off: '<path d="M4 9.5v5h3.4L12 18.6V5.4L7.4 9.5zM16 9.8l4.4 4.4M20.400 9.8L16 14.2"/>'
  };
  const svg = function (n) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[n] + '</svg>'; };
  const mmss = function (t) { t = clamp(Math.floor(t), 0, DUR); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); };
  const HALL = { l: 0.2831, t: 0.2209, w: 0.4338, h: 0.4471, frameTop: 0.139 };     // экран внутри картинки зала

  function open(root) {
    let T = PRE, playing = false, started = false, ended = false, dead = false, dirty = true, ready = false, imgs = null, q0 = 0, full = false, native = false, turned = false, hideAt = 0, cue = 0, film = null, dolly = 0, slow = 0, capKey = '', chKey = -1, autoT = 0;
    const films = (NY.config.films || []).filter(function (f) { return f && f.src; }).map(function (f) { return Object.assign({ poster: f.img ? NY.img(f.img) : '' }, f); }), off = [], timers = [];
    const later = function (f, ms) { const id = setTimeout(function () { if (!dead) f(); }, ms); timers.push(id); return id; };
    const on = function (o, n, f, c) { o.addEventListener(n, f, c); off.push(function () { o.removeEventListener(n, f, c); }); };
    const btn = function (cls, icon, label, fn) { return el('button.kino-b', { type: 'button', class: cls, 'aria-label': label, title: label, html: svg(icon), onclick: fn }); };

    /* ---------- разметка ---------- */
    const cv = el('canvas.kino-cv', { 'aria-hidden': 'true' });
    const tap = el('button.kino-tap', { type: 'button', 'aria-label': 'Start the show', onclick: function () { if (started) toggle(); else start(); } });
    const startB = el('button.btn.btn--main.kino-start', { type: 'button', text: 'Start the screening', onclick: start }); startB.hidden = true;
    const flash = el('span.kino-flash', { 'aria-hidden': 'true', html: svg('play') });
    const screen = el('div.kino-screen', null, cv, tap, flash, startB);
    const lamps = el('div.kino-lamps', { 'aria-hidden': 'true' }, ['t', 'b', 'l', 'r'].map(function (s) { return el('i', { class: 'kino-l' + s }); }));
    const guest = function (cls, pic, name, says) { const b = el('button.kino-guest', { type: 'button', class: cls, 'aria-label': name, onclick: function () { NY.audio.play('pop'); b.classList.remove('is-hop'); void b.offsetWidth; b.classList.add('is-hop'); tell(b, NY.pick(says)); } }, NY.pic(pic)); return b; };
    // реплика гостя – пузырём над головой: общая подсказка внизу закрыла бы пульт
    const say = el('p.kino-say', { role: 'status' }); let sayT = 0;
    function tell(b, text) {
      guests.querySelectorAll('.is-say').forEach(function (g) { g.classList.remove('is-say'); }); b.classList.add('is-say');
      say.textContent = text.replace(/(^|[\s«])([а-яё]{1,2})\s/gi, '$1$2\u00a0'); const R = room.getBoundingClientRect(), g = b.getBoundingClientRect(), w = Math.min(250, R.width - 20), cx = g.left - R.left + g.width / 2, x = clamp(cx - w / 2, 10, R.width - w - 10);
      say.style.width = w + 'px'; say.style.left = x + 'px'; say.style.bottom = R.bottom - g.top + 10 + 'px'; say.style.setProperty('--tail', clamp(cx - x, 22, w - 22) + 'px');
      // телефон на боку: титры идут по низу кадра, поэтому реплика встаёт выше них
      if (room.classList.contains('is-low')) { const S = screen.getBoundingClientRect(); say.style.bottom = R.bottom - (S.top + S.height * 0.64) + 'px'; }
      say.classList.remove('is-on'); void say.offsetWidth; say.classList.add('is-on'); clearTimeout(sayT); sayT = later(function () { say.classList.remove('is-on'); b.classList.remove('is-say'); }, 3000);
    }
    const guests = el('div.kino-guests', null,
      guest('kino-g1', 'horse_sit', 'The Horse in the front row', ['No poking, please, says the Horse: seeing herself on screen makes her nervous.', 'The Horse whispers: “Watch this, here comes my stylish stop”.', 'The Horse has never seen herself on screen before.']),
      guest('kino-g2', 'goat_sit', 'The Goat in the front row', ['The Goat is sure the film is about her. She’s right.', 'The Goat whispers: “I really didn’t look at the clock”.', 'The Goat asks you not to spoil the ending.']),
      guest('kino-g3', 'q_cat', 'The Cat by the popcorn', ['The Cat is pretending the popcorn isn’t his.', 'The Cat came for the popcorn. And stayed for the popcorn.', 'The Cat is purring in time with the projector.']));
    const corn = el('button.kino-corn', { type: 'button', 'aria-label': 'Popcorn', onclick: popcorn });
    const hall = el('div.kino-hall', null, NY.pic('sc_hall', { class: 'kino-bg', alt: '', fetchpriority: 'high' }), guests, el('div.kino-dark'), el('div.kino-spill'), lamps, corn, screen);
    const cap = el('p.kino-cap', { role: 'status', 'aria-live': 'polite' }), cap1 = el('span'), cap2 = el('b'); cap.append(cap1, cap2);
    const end = el('div.kino-end', null, films.length ? el('button.btn.btn--main', { type: 'button', text: 'Second showing', onclick: function () { root.querySelectorAll('.kino-bill')[1].click(); } }) : el('button.btn.btn--main', { type: 'button', text: 'Again', onclick: again }), el('button.btn.btn--light', { type: 'button', text: 'Sign a card', onclick: function () { NY.audio.play('page'); NY.go('#/otkrytka'); } })); end.hidden = true;
    const playB = btn('kino-play', 'play', 'Watch', function () { if (started) toggle(); else start(); });
    const range = el('input.kino-range', { type: 'range', min: 0, max: DUR, step: 0.1, value: 0, 'aria-label': 'Seek' });
    const bulbs = CHAPTERS.map(function (c) { return el('i', { style: { left: c / DUR * 100 + '%' } }); });
    const fill = el('span.kino-fill'), knob = el('span.kino-knob'), track = el('div.kino-track', { 'aria-hidden': 'true' }, fill, bulbs, knob), bar = el('div.kino-line', null, track, range);
    const time = el('span.kino-time', { text: '0:00 / ' + mmss(DUR) });
    const sndB = btn('kino-snd', 'off', 'Turn sound on', function () { NY.audio.toggle(); });
    const fullB = el('button.kino-b.kino-full', { type: 'button', onclick: function () { NY.audio.play('pop'); setFull(!full); } });
    const plank = el('div.kino-plank', { role: 'group', 'aria-label': 'Playback controls' }, playB, bar, time, btn('kino-again', 'again', 'Again', again), sndB, fullB);
    const sign = el('p.kino-sign', null, el('span', { text: 'Now showing: “The Star”' }));
    const upright = el('div.kino-upright', { hidden: true });       // вертикальный экран: выезжает перед залом
    const ui = el('div.kino-ui', null, end, plank), room = el('div.kino-room', null, sign, hall, cap, say, ui, upright);
    room.classList.toggle('has-films', !!films.length); room.classList.toggle('has-three', films.length > 1); root.append(room);
    if (films.length) root.append(bills());

    /* ---------- размеры: где экран и какой величины зал ---------- */
    function layout() {
      const W = room.clientWidth, H = room.clientHeight; if (!W || !H) return;
      const tall = W / H < 0.95; room.classList.toggle('is-tall', tall); room.classList.toggle('is-low', !tall && H < 480); let hw, x, y, wide = 1, dx = 0, dy = 0;
      if (tall) { hw = Math.min(W * (W < 600 ? 0.97 : 0.94), (H - 190) * FW / FH) / HALL.w; const free = H - hw * 0.5625 - 150; y = free > 92 ? 80 + (free - 92) * 0.35 : 0; room.classList.toggle('has-sign', y > 0); }
      else if (H < 480) { hw = Math.max(W, (H - Math.max(72, plank.offsetHeight + 16 + parseFloat(getComputedStyle(ui).paddingBottom))) * FW / FH / HALL.w); y = 6 - HALL.t * hw * 0.5625; }
      else { hw = Math.max(W, H * 1.31 * 16 / 9); y = 8 - HALL.frameTop * hw * 0.5625; }
      const hh = hw * 0.5625, ph = plank.offsetHeight + 14; x = (W - hw) / 2;
      if (tall && y === 0) y = clamp(H - ph - (W < 381 ? 88 : 96) - hh * 0.735, -0.17 * hh, 0);     // титрам нужны три строки между экраном и пультом: зал приподнимается
      room.style.setProperty('--ph', ph + 'px');
      if (!tall && H >= 480) { const cw = Math.max(W, H * 16 / 9), k = cw / hw; wide = k; dx = (W - cw) / 2 - x; dy = (H - cw * 0.5625) * 0.25 - y; }
      const s = room.style; s.setProperty('--hw', hw + 'px'); s.setProperty('--hh', hh + 'px'); s.setProperty('--hx', x + 'px'); s.setProperty('--hy', y + 'px');
      s.setProperty('--wide', 'translate(' + dx + 'px,' + dy + 'px) scale(' + wide + ')'); s.setProperty('--u', hw / 1920 + 'px');
      room.classList.toggle('is-tall', tall); room.classList.toggle('is-low', !tall && H < 480); say.classList.remove('is-on'); dirty = true;
    }
    const ro = new ResizeObserver(layout); ro.observe(room); layout();

    /* ---------- холст ---------- */
    let view = null, geo = { k: 1, x: 0, y: 0, rot: false, unit: 1 };
    function fit(w, h) {
      const rot = full && h > w * 1.05; const fw = rot ? h : w, fh = rot ? w : h, k = Math.min(fw / FW, fh / FH);
      geo = { k: k, x: (fw - FW * k) / 2, y: (fh - FH * k) / 2, rot: rot, unit: k }; unit = k;
      if (rot !== turned) { turned = rot; ui.classList.toggle('is-turned', rot); screen.classList.toggle('is-side', rot); }
      const q = k * Math.min(2, window.devicePixelRatio || 1), st = [0.35, 0.5, 0.7, 1, 1.4, 1.9, 2.6].filter(function (v) { return v >= q * 0.92; })[0] || 2.6;
      if (imgs && st !== q0) { q0 = st; B = Bank(imgs, st); WINS = null; P4 = null; }
      dirty = true; if (view) draw();                                  // размер сменился – холст чист: рисуем сразу, без чёрного кадра
    }
    function remake() { if (view) view.stop(); view = null; view = NY.canvas(cv, fit); draw(); }
    function draw() {
      if (!view || !view.w || !B) return; const c = view.ctx; unit = geo.unit;
      c.save(); c.fillStyle = '#060908'; c.fillRect(0, 0, view.w, view.h);
      if (geo.rot) { c.translate(view.w, 0); c.rotate(Math.PI / 2); }
      c.translate(geo.x, geo.y); c.scale(geo.k, geo.k); frame(c, T, { caps: full || geo.k * FW >= 455 || !room.classList.contains('is-tall') }); c.restore();
    }

    /* ---------- показ ---------- */
    function start() {
      if (started || film) return; if (!ready) { autoT = 1; return; }
      const onB = document.activeElement === startB; started = true; startB.hidden = true; clearTimeout(autoT); T = PRE; cue = 0; room.classList.add('is-on', 'is-dark'); play();
      if (onB) playB.focus({ preventScroll: true });
      later(remake, 1950);                                             // зал подъехал – холст в полную чёткость
    }
    function play() { if (ended) { again(); return; } playing = true; sync(); NY.audio.music(tuneAt(T)); }
    function pause() { playing = false; sync(); NY.audio.music('off'); }
    function toggle() { if (film) return; NY.audio.play('pop'); if (playing) pause(); else play(); flash.classList.remove('is-on'); void flash.offsetWidth; flash.classList.add('is-on'); wakeUi(); }
    function again() { if (film) showFilm(null); if (!ready) return; if (!started) { start(); return; } NY.audio.play('flip'); ended = false; ui.classList.remove('is-ended'); T = LEAD; cue = 0; while (CUES[cue] && CUES[cue][0] < T - 0.01) cue++; end.hidden = true; room.classList.add('is-dark'); play(); wakeUi(); }
    function seek(t) {
      if (!ready) return; if (!started) { started = true; startB.hidden = true; room.classList.add('is-on', 'is-dark'); later(remake, 1950); }
      T = clamp(t, 0, DUR - 0.02); ended = false; ui.classList.remove('is-ended'); end.hidden = true; cue = 0; while (CUES[cue] && CUES[cue][0] < T) cue++; dirty = true; room.classList.add('is-dark'); wakeUi(); hud(true);
    }
    function finish() { ended = true; ui.classList.add('is-ended'); playing = false; end.hidden = false; room.classList.remove('is-dark'); sync(); wakeUi(); NY.audio.music('auto'); }
    function sync() {
      const n = playing ? 'pause' : 'play'; playB.innerHTML = svg(n); const l = playing ? 'Pause' : ended ? 'Watch again' : 'Watch'; playB.setAttribute('aria-label', l); playB.title = l; tap.setAttribute('aria-label', l);
      room.classList.toggle('is-playing', playing); screen.classList.toggle('is-paused', started && !playing && !ended); hud(true);
    }
    let shown = -1;
    function hud(force) {
      const t = clamp(T, 0, DUR), s = Math.floor(t); if (force || Math.abs(t - shown) > 0.12) { shown = t; const p = t / DUR * 100 + '%'; fill.style.width = p; knob.style.left = p; if (!drag) range.value = t.toFixed(1); bulbs.forEach(function (b, i) { b.classList.toggle('is-lit', started && T >= CHAPTERS[i]); }); }
      if (force || time.dataset.s !== String(s)) { time.dataset.s = s; time.textContent = mmss(t) + ' / ' + mmss(DUR); range.setAttribute('aria-valuetext', s + ' ' + NY.plural(s, 'second', 'seconds', 'seconds') + ' of ' + DUR); }
      let ch = -1; CHAPTERS.forEach(function (c, i) { if (T >= c) ch = i; }); if (ch !== chKey) { chKey = ch; room.dataset.ch = ch; }
      const c = started ? capAt(T) : null, key = !ready ? 'load' : !started ? 'idle' : c ? c[0] + (c[3] && T >= c[4] ? '+' : '') : ended ? 'end' : '';
      if (key !== capKey) {
        capKey = key; cap1.textContent = c ? c[2] : key === 'load' ? 'The projectionist is threading the film' : key === 'idle' ? 'Cartoon “The Star”, ' + DUR + '\u00a0seconds' : key === 'end' ? 'Happy Holidays and Happy New Year 2027!' : '';
        cap2.textContent = c && c[3] && T >= c[4] ? c[3] : ''; cap.classList.toggle('is-empty', !key || key === 'end');
      }
    }
    let clock = 0;
    const stop = NY.loop(function () {
      const now = performance.now(), dt = clamp((now - clock) / 1000, 0, 0.25); clock = now;     // фильм идёт по настоящим часам и на медленном телефоне
      if (!view || !B || film) return;
      const up = full && !screen.classList.contains('is-quiet') ? Math.max(0, (plank.offsetHeight + 16 - geo.y) / geo.k) : 0;
      if (Math.abs(lift - up) > 0.5) { lift = NY.motion ? lerp(lift, up, Math.min(1, dt * 9)) : up; dirty = true; } else lift = up;
      if (playing) {
        const was = T; T += dt; slow = lerp(slow, dt, 0.04); few = slow > 0.03 ? 0.55 : slow < 0.02 ? 1 : few;
        while (CUES[cue] && CUES[cue][0] <= T) { NY.audio.play(CUES[cue][1]); cue++; }
        TUNE.forEach(function (a) { if (was < a[0] && T >= a[0]) NY.audio.music(a[1]); });
        if (was < DUR * 0.9 && T >= DUR * 0.9) NY.progress.done('kino');
        if (T >= DUR) finish();
      } else if (ended && live()) { T += dt; if (T > DUR + 60) T = DUR; }      // последний кадр живёт: снег идёт, звезда дышит
      else if (!dirty) return;
      dirty = false; draw(); hud();
      if (full && playing && hideAt && performance.now() > hideAt) { hideAt = 0; screen.classList.add('is-quiet'); }
    });

    /* ---------- перемотка: своя обработка пальца, чтобы работала и на повёрнутом экране ---------- */
    let drag = false, was = false;
    function pick(e) { const r = track.getBoundingClientRect(), k = turned ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width; seek(clamp(k, 0, 1) * DUR); }
    range.addEventListener('pointerdown', function (e) { if (film || !ready) return; e.preventDefault(); range.focus({ preventScroll: true }); drag = true; was = playing; playing = false; try { range.setPointerCapture(e.pointerId); } catch (x) { /* нет захвата */ } bar.classList.add('is-drag'); pick(e); });
    range.addEventListener('pointermove', function (e) { if (drag) pick(e); });
    const drop = function () { if (!drag) return; drag = false; bar.classList.remove('is-drag'); if (was) play(); else sync(); };
    range.addEventListener('pointerup', drop); range.addEventListener('pointercancel', drop); range.addEventListener('lostpointercapture', drop);
    range.addEventListener('touchstart', function (e) { if (e.cancelable) e.preventDefault(); }, { passive: false });
    range.addEventListener('input', function () { if (!drag) seek(+range.value); });
    range.addEventListener('keydown', function (e) { const d = { ArrowLeft: -2, ArrowDown: -2, ArrowRight: 2, ArrowUp: 2, PageDown: -6, PageUp: 6 }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); seek(clamp(T, 0, DUR) + d); } });
    on(window, 'keydown', function (e) {
      if (e.key === 'Escape' && full) { e.preventDefault(); e.stopImmediatePropagation(); setFull(false); return; }
      if (e.ctrlKey || e.metaKey || e.altKey || film) return;
      const b = e.target && e.target.closest ? e.target.closest('button,a,input,video') : null;
      if (e.code === 'Space' && (!b || b === tap)) { e.preventDefault(); if (!e.repeat) { if (started) toggle(); else start(); } }
      else if (e.code === 'KeyF' && !e.repeat) setFull(!full);
      else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && started && b !== range) { e.preventDefault(); seek(clamp(T, 0, DUR) + (e.key === 'ArrowLeft' ? -3 : 3)); }
    }, true);
    on(window, 'keyup', function (e) { if (e.code === 'Space' && e.target === tap) e.preventDefault(); }, true);

    /* ---------- на весь экран ---------- */
    function setFull(v) {
      if (v === full) return;
      if (v) {
        const f = screen.requestFullscreen || screen.webkitRequestFullscreen; let p = null;
        if (f && !film) { try { p = f.call(screen, { navigationUI: 'hide' }); } catch (e) { p = null; } }
        apply(true);
        if (p && p.then) p.then(function () { native = true; if (dead || !full) { exit(); return; } const o = window.screen.orientation; if (NY.touch && o && o.lock) { const l = o.lock('landscape'); if (l && l.catch) l.catch(function () { /* положим фильм на бок сами */ }); } }, function () { native = false; });
      } else { exit(); apply(false); }
    }
    function exit() { native = false; const d = document; if (d.fullscreenElement || d.webkitFullscreenElement) { const p = (d.exitFullscreen || d.webkitExitFullscreen).call(d); if (p && p.catch) p.catch(function () {}); } }
    function apply(v) {
      const f = document.activeElement, keep = f && ui.contains(f); full = v; room.classList.toggle('is-full', v); screen.classList.toggle('is-full', v); screen.classList.remove('is-quiet'); (v ? screen : room).append(ui); if (keep) f.focus({ preventScroll: true });
      fullB.innerHTML = svg(v ? 'small' : 'full') + '<span>' + (v ? 'Exit' : 'Full\u00a0screen') + '</span>'; fullB.setAttribute('aria-label', v ? 'Exit full screen' : 'Full screen'); fullB.title = v ? 'Exit full screen' : 'Full screen';
      if (!v) { turned = false; ui.classList.remove('is-turned'); screen.classList.remove('is-side'); } remake(); wakeUi();
    }
    const fsOut = function () { if (native && full && !(document.fullscreenElement || document.webkitFullscreenElement)) { native = false; apply(false); } };
    on(document, 'fullscreenchange', fsOut); on(document, 'webkitfullscreenchange', fsOut);
    function wakeUi() { screen.classList.remove('is-quiet'); hideAt = full ? performance.now() + 2600 : 0; }
    screen.addEventListener('pointermove', wakeUi); screen.addEventListener('focusin', wakeUi);

    /* ---------- зал отвечает на касания ---------- */
    function popcorn() {
      NY.audio.play('pop'); later(function () { NY.audio.play('pop'); }, 90); if (!NY.motion || !corn.animate) { NY.toast('Caramel popcorn. Cat-approved.'); return; }
      const w = corn.offsetWidth;
      for (let i = 0; i < 9; i++) { const k = el('i.kino-kernel'), x = NY.rand(-1.5, 1.5) * w, h = NY.rand(1.1, 2.6) * w; corn.append(k); k.animate([{ transform: 'translate(-50%,0) scale(.4)', opacity: 1 }, { transform: 'translate(calc(-50% + ' + x * 0.6 + 'px),' + -h + 'px) scale(1.1) rotate(200deg)', opacity: 1, offset: 0.45, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: 'translate(calc(-50% + ' + x + 'px),' + w * 0.9 + 'px) scale(1) rotate(420deg)', opacity: 0 }], { duration: NY.rand(700, 1100), delay: i * 26, easing: 'cubic-bezier(.1,.6,.4,1)', fill: 'both' }).onfinish = function () { k.remove(); }; }
    }

    /* ---------- афиши: наш мультфильм и ролики из настроек ---------- */
    function bills() {
      const list = [{ title: 'The Star', poster: NY.img('sc_friends'), time: mmss(DUR) }].concat(films);
      return el('div.kino-bills', { class: list.length > 2 ? 'is-three' : '' }, el('h2', { text: 'Now showing' }), el('div.kino-row', null, list.map(function (f, i) {
        const b = el('button.kino-bill', { type: 'button', 'aria-pressed': String(!i) }, el('span.kino-poster', null, f.poster ? el('img', { src: f.poster, alt: '', loading: 'lazy' }) : NY.pic('q_clapper', { class: 'kino-noposter' }), el('b.kino-title', { text: f.title || 'Untitled' })), el('span.kino-name', null, el('span', { text: (['First', 'Second', 'Third'][i] || 'Another') + ' showing' }), f.time ? el('i', { text: ', ' }) : null, f.time ? el('span', { text: f.time }) : null));
        b.addEventListener('click', function () { NY.audio.play('page'); root.querySelectorAll('.kino-bill').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); showFilm(i ? f : null); root.parentNode.scrollTo({ top: 0, behavior: NY.motion ? 'smooth' : 'auto' }); });
        return b;
      })));
    }
    function showFilm(f) {
      room.querySelectorAll('.kino-unmute,.kino-next').forEach(function (b) { b.remove(); }); const old = room.querySelector('.kino-video'); if (old) { old.pause(); old.removeAttribute('src'); old.load(); old.remove(); }
      const back = film && !f, tall = !!(f && f.tall); film = f; room.classList.toggle('is-film', !!f); room.classList.toggle('is-upright', tall); upright.hidden = !tall;
      if (!f) { if (back) { sign.firstChild.textContent = 'Now showing: “The Star”'; root.querySelectorAll('.kino-bill').forEach(function (x, i) { x.setAttribute('aria-pressed', String(!i)); }); dirty = true; if (!started) { startB.hidden = NY.motion; if (NY.motion) start(); } else play(); } return; }
      if (playing) pause(); if (full) setFull(false); sign.firstChild.textContent = 'Now showing: “' + (f.title || 'Untitled') + '”'; startB.hidden = true; end.hidden = true; room.classList.add('is-on', 'is-dark'); NY.audio.music('off');
      const hear = el('button.btn.btn--main.kino-unmute', { type: 'button', text: 'Turn sound on', onclick: function () { v.muted = false; if (!NY.audio.on) NY.audio.toggle(); if (v.paused) v.play(); } });
      const v = el('video.kino-video', { src: f.src, poster: (f.still ? NY.img(f.still) : f.poster) || null, controls: true, playsinline: true, preload: 'metadata', 'aria-label': f.title || 'Film' });
      v.addEventListener('timeupdate', function () { if (v.duration && v.currentTime / v.duration >= 0.9) NY.progress.done('kino'); });
      // после титров зовём на следующий сеанс, после последнего – к открытке
      const nx = films.indexOf(f) + 1, more = nx < films.length;
      const next = el('button.btn.btn--main.kino-next', { type: 'button', hidden: true, text: more ? ['Second', 'Third'][nx] ? ['Second', 'Third'][nx] + ' showing' : 'Next showing' : 'Sign a card', onclick: function () { if (more) root.querySelectorAll('.kino-bill')[nx + 1].click(); else { NY.audio.play('page'); NY.go('#/otkrytka'); } } });
      v.addEventListener('ended', function () { room.classList.remove('is-dark'); next.hidden = false; hear.hidden = true; }); v.addEventListener('play', function () { room.classList.add('is-dark'); next.hidden = true; });
      v.addEventListener('error', function () { if (film === f) NY.toast('The film didn’t load. The cartoon is always here, though.'); });
      // звук ролика следует за общей кнопкой звука
      v.muted = !NY.audio.soon(); hear.hidden = !v.muted; v.addEventListener('volumechange', function () { hear.hidden = !v.muted; });
      (tall ? upright : screen).append(v, hear, next); const p = v.play(); if (p && p.catch) p.catch(function () { /* браузер ждёт касания: кнопки уже на экране */ });
    }

    /* ---------- старт ---------- */
    const snd = function () { const v = !!NY.audio.on, clip = room.querySelector('.kino-video'); if (clip) clip.muted = !v; sndB.innerHTML = svg(v ? 'on' : 'off'); sndB.setAttribute('aria-pressed', String(v)); const l = v ? 'Turn sound off' : 'Turn sound on'; sndB.setAttribute('aria-label', l); sndB.title = l; if (v && !dead) NY.audio.music(playing ? tuneAt(T) : film || started && !ended ? 'off' : 'auto'); };
    if (!NY._kinoSnd) { NY._kinoSnd = {}; NY.on('audio', function () { if (NY._kinoSnd.f) NY._kinoSnd.f(); }); }   // у NY.on нет отписки: один слушатель на всё время
    NY._kinoSnd.f = snd; snd(); apply(false); hud(true);
    const lg = new Image(); lg.onload = function () { if (!lg.naturalWidth) return; const c = mk(952, 258); c.getContext('2d').drawImage(lg, 0, 0, 952, 258); LOGO = c; }; lg.src = '../assets/logo.svg?v=202612311221';
    const fonts = document.fonts && document.fonts.load ? Promise.all(['400 60px Oranienbaum', '600 40px Playfair'].map(function (f) { return document.fonts.load(f, 'The Star 2027').catch(function () {}); })) : Promise.resolve();
    Promise.all([NY.load(IMGS), Promise.race([fonts, new Promise(function (ok) { setTimeout(ok, 2500); })])]).then(function (r) {
      if (dead) return; imgs = r[0]; ready = true; remake(); draw(); hud(true); room.classList.add('is-ready');
      if (film) return; if (autoT === 1) { autoT = 0; start(); } else if (NY.motion) autoT = later(start, 1500); else { startB.hidden = false; }
    });

    // ядро ставит фокус на крестик: переносим на «Смотреть», чтобы пробел включал паузу, а не выводил из зала
    requestAnimationFrame(function () { const a = document.activeElement; if (!dead && a && (a.id === 'scene-close' || a.id === 'scene')) playB.focus({ preventScroll: true }); });

    return function () {
      dead = true; lift = 0; stop(); ro.disconnect(); if (view) view.stop(); timers.forEach(clearTimeout); off.forEach(function (f) { f(); }); NY._kinoSnd.f = null;
      const v = room.querySelector('.kino-video'); if (v) { v.pause(); v.removeAttribute('src'); v.load(); } exit(); B = null; X = null; WINS = null; P4 = null; NY.audio.music('auto');
    };
  }

  NY.scene('kino', { title: 'Cinema', open: open });
  // для проверки: нарисовать любой кадр
  NY._kino = { DUR: DUR, frame: function (ctx, t) { frame(ctx, t, { caps: true }); }, cues: CUES };
})();
