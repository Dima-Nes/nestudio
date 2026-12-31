/* По крышам за звёздами – игра-бегун на холсте.
   Мир меряется в «ростах Козы»: рост = 100 единиц, k – сколько точек экрана в единице.
   Всё, что касается прыжка, считает одна функция fly(): её же использует генератор крыш,
   поэтому промежуток, который не перепрыгнуть одним прыжком, появиться не может. */
(function () {
  'use strict';
  const NY = window.NY, TAU = Math.PI * 2, clamp = NY.clamp, lerp = NY.lerp, rand = NY.rand;

  const U = 100 / 560;          // единиц мира в точке исходного рисунка бегущей Козы
  const RS = 0.7;               // единиц мира в точке рисунка дома
  const SNOW = 22;              // линия копыт на рисунке дома, точек от верха
  const RUN = 60, CALM = 8, COUNT = 2.4, STEP = 1 / 120;
  const BELLS = 3, ARC_BONUS = 3, GIFT_BONUS = 5;

  // рисунки Козы: ширина исходника, центр туловища (точки исходника), высота центра над копытами (единицы).
  // Голова во всех исходниках одного размера, поэтому масштаб общий, а рост в игре не скачет.
  const POSE = {
    run_1: { src: 569, cx: 235, cy: 330, up: 38.6 },
    run_2: { src: 690, cx: 357, cy: 330, up: 39 },
    run_3: { src: 673, cx: 335, cy: 292, up: 45 },
    run_jump: { src: 529, cx: 240, cy: 398, up: 43 },
    run_fall: { src: 707, cx: 336, cy: 268, up: 44 },
    run_dizzy: { src: 450, cx: 220, cy: 400, up: 36 },
    goat_joy: { src: 576, cx: 280, cy: 500, up: 57 }      // стоит в полный рост, голова приведена к той же мере
  };
  const GALLOP = ['run_1', 'run_2', 'run_3'];
  const ROOFS = [
    { n: 'roof_1', w: 359, h: 501 }, { n: 'roof_2', w: 496, h: 501 },
    { n: 'roof_3', w: 642, h: 501 }, { n: 'roof_4', w: 869, h: 501 }
  ];
  const GIFTS = ['gift_red', 'gift_green', 'gift_cream', 'gift_round', 'gift_paper'];
  const BALLS = ['ball_copper', 'ball_terra', 'ball_green', 'ball_cream'];
  const ROLL = ['ball_copper', 'ball_terra', 'ball_copper', 'ball_terra', 'ball_cream'];     // катятся те, что хорошо видны на фоне ёлок
  const NAMES = Object.keys(POSE).concat(ROOFS.map(function (r) { return r.n; }), GIFTS, BALLS,
    ['chimney', 'star', 'snowflake', 'b_tower', 'b_house', 'b_cinema', 'tree_1', 'tree_2', 'tree_3', 'tree_4', 'horse_run', 'sleigh_full', 'p_snowman', 'p_lamp']);
  const POPS = { arc: 'Full arc! +3', gift: '+5', warm: 'Toasty!', ding: 'Ding!', oops: 'Oops!' };

  const smooth = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const hash = function (i) { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const stars = function (n) { return n + ' ' + NY.plural(n, 'star', 'stars', 'stars'); };

  NY.scene('kryshi', {
    title: 'Rooftop Star Run',
    open: function (root) {
      let alive = true, ready = false, img = null, stopLoop = null, view = null;

      /* ================= разметка ================= */
      const sky = NY.el('canvas.kryshi-sky', { 'aria-hidden': 'true' });
      const cv = NY.el('canvas.kryshi-cv', { tabindex: '0', role: 'img', 'aria-label': 'The Goat is running across the rooftops. Space or Up arrow to jump, hold longer to go higher. Press again in the air for one more jump. P to pause.' });
      const elStars = NY.el('b', { text: '0' }), elTime = NY.el('b', { text: '1:00' });
      const icStar = NY.pic('star');
      const hudStars = NY.el('div.hud.kryshi-h-stars', null, icStar, NY.el('span', null, NY.el('small', { text: 'Stars' }), elStars));
      const hudTime = NY.el('div.hud.kryshi-h-time', null,
        NY.el('span.kryshi-watch', { html: '<svg viewBox="0 0 40 40" aria-hidden="true"><path class="w-b" d="M17 3h6v5h-6zM30.5 8.2l3.3 3.3-2.6 2.6-3.3-3.3z"/><circle class="w-r" cx="20" cy="23" r="14.5"/><circle class="w-f" cx="20" cy="23" r="10.8"/><path class="w-t" d="M20 13.6v2.4M20 30v2.4M10.6 23H13M27 23h2.4"/><path class="w-h" d="M20 23v-7.4"/><circle class="w-c" cx="20" cy="23" r="1.9"/></svg>' }),
        NY.el('span', null, NY.el('small', { text: 'Time' }), elTime));
      const hand = hudTime.querySelector('.w-h');
      const bells = [0, 1, 2].map(function () { return NY.pic('i_bell'); });
      const hudBells = NY.el('div.hud.kryshi-h-bells', { 'aria-hidden': 'true' }, bells);
      const hud = NY.el('div.kryshi-hud', { 'aria-hidden': 'true' }, hudStars, hudBells, hudTime);
      const elCount = NY.el('div.kryshi-count', { 'aria-hidden': 'true' });
      const elHint = NY.el('div.kryshi-hint.pill', { 'aria-hidden': 'true' });
      const elSay = NY.el('div.sr', { role: 'status' });
      root.append(sky, cv, hud, elCount, elHint, elSay);

      /* ================= размеры и скорость ================= */
      const V = { W: 0, H: 0, k: 1, base: 0, anchor: 0, ahead: 0, vmax: 400, tf: 1 };
      let ph = null, curves = null;

      function measure(W, H) {
        const wide = W > H * 1.05;
        const G = wide ? H * lerp(0.2, 0.18, clamp((H - 340) / 300, 0, 1)) : Math.min(0.15 * H, Math.max(0.13 * H, 0.25 * W));
        V.W = W; V.H = H; V.k = G / 100;
        V.base = H * (wide ? 0.685 : 0.665);
        V.anchor = wide ? Math.max(W * 0.21, 66 * V.k) : 64 * V.k + 5;      // центр Козы от левого края
        V.ahead = (W - V.anchor) / V.k - 60;                                // путь перед носом, единиц
        const vm = Math.min(420, V.ahead / 1.13);                           // край экрана не ближе 1,13 с
        if (!ph || Math.abs(vm / V.vmax - 1) > 0.04) { setSpeed(vm); return true; }
        return false;
      }
      function setSpeed(vm) {
        V.vmax = vm;
        const f = V.tf = 1 + 0.15 * clamp((380 - vm) / 150, 0, 1);          // медленнее мир – чуть дольше полёт
        ph = { v0: 780 / f, v2: 700 / f, up: 2050 / f / f, down: 2500 / f / f, cut: 420 / f, max: 1150 / f, hop: 540 / f };
        curves = { one: curve(0.26 * f, 0), two: curve(9, 0.36 * f), full: curve(9, 0) };
      }
      function speedAt(t) { return V.vmax * (0.72 + 0.28 * smooth(t / 48)); }

      // один шаг полёта – общий для игры и для расчёта крыш
      function fly(o, dt) {
        o.vy -= (o.vy > 0 ? ph.up : ph.down) * dt;
        if (o.vy < -ph.max) o.vy = -ph.max;
        o.y += o.vy * dt;
      }
      function curve(hold, second) {
        const o = { y: 0, vy: ph.v0 }, a = [0]; let t = 0, did = !second;
        while (o.y > -90 && a.length < 400) {
          if (t >= hold && o.vy > ph.cut && !second) o.vy = ph.cut;
          if (!did && t >= second) { o.vy = ph.v2; did = true; }
          fly(o, STEP); t += STEP; a.push(o.y);
        }
        return a;
      }
      // через сколько секунд Коза опустится на высоту dy относительно места толчка
      function airTo(a, dy) { for (let i = a.length - 1; i > 0; i--) if (a[i] >= dy) return i * STEP; return 0; }
      function yAt(a, t) { const i = clamp(t / STEP, 0, a.length - 1.001), j = i | 0; return lerp(a[j], a[j + 1], i - j); }
      // проходим ли промежуток одним прыжком с запасом: край крыши прощает 48 единиц, запас по времени – не меньше 0,2 с
      function slack(v, gap, dy) { return airTo(curves.full, dy) - (gap - 48) / v; }

      /* ================= состояние ================= */
      const g = { x: 0, y: 0, vy: 0, ground: true, plat: null, coy: 0, buf: 0, held: false, jumps: 0, air: 0, mode: 'run', mt: 0, inv: 0, flip: 0, sq: 0, sv: 0, phase: 0, wall: false, sx: 0, sy: 0, tx: 0, ty: 0, th: 0, cut: false, joy: false };
      const S = { mode: 'intro', time: 0, cnt: 0, stars: 0, bells: BELLS, mult: 1, speed: 0, camX: 0, camY: 0, shake: 0, paused: false, t: 0, arcs: 0, slow: 1, calmTo: 0, giftT: 13, n: 0, last: '', fin: 0, finT: 0, tower: null, jumped: 0, falls: 0, hits: 0, lead: 0, resumed: 0 };
      let plats = [], obs = [], sts = [], gifts = [];

      /* ---------- генератор ---------- */
      function addRoof(p, at, r) {
        const left = p.secs.length ? p.end + (-66) * RS : at - 24 * RS;
        p.secs.push({ r: r, x: left, w: r.w * RS, f: Math.random() < 0.5 ? 1 : 0 });
        p.end = left + r.w * RS; p.x1 = p.end - 22 * RS;
      }
      function grow(p, to) {                                               // пристраивать дома, пока крыша не дотянется
        let guard = 0;
        while (p.x1 < to && guard++ < 60) {
          const need = to - p.x1;
          const fit = ROOFS.filter(function (r) { return (r.w - 66) * RS < need + 130 && r.n !== p.lastRoof; });
          const r = fit.length ? NY.pick(fit) : ROOFS[p.lastRoof === 'roof_1' ? 1 : 0];
          addRoof(p, p.x0, r); p.lastRoof = r.n;
        }
      }
      function newPlat(x0, y, len) {
        const p = { x0: x0, x1: x0, end: x0, y: y, secs: [], dip: 0, dv: 0, lastRoof: '' };
        grow(p, x0 + len); plats.push(p); return p;
      }
      function whenAt(x) {                                                 // когда Коза добежит до x, если не споткнётся
        let t = S.mode === 'count' ? S.cnt - COUNT : S.time, d = x - g.x;
        while (d > 0) { const s = speedAt(Math.max(0, t)) * 0.25; if (s >= d) return t + 0.25 * d / s; d -= s; t += 0.25; }
        return t;
      }
      function arc(a, xTake, y0, yLand, v, keep, skip) {                   // звёзды по настоящему пути прыжка
        const T = airTo(a, yLand - y0), pad = 0.13, len = (T + pad * 2) * v;
        const n = clamp(Math.round(len / 40), 4, keep || 8), id = { n: 0, got: 0, dead: false };
        for (let i = 0; i < n; i++) {
          const q = n > 1 ? i / (n - 1) : 0, t = -pad + q * (T + pad * 2);
          if (skip && Math.abs(q - skip) < 0.11) continue;
          const y = t < 0 ? y0 : t > T ? yLand : y0 + yAt(a, t);
          sts.push({ x: xTake + t * v, y: y + 47, arc: id, i: id.n, on: true, s: Math.random() * 6 }); id.n++;
        }
        return id;
      }
      function row(x, y, n) { for (let i = 0; i < n; i++) sts.push({ x: x + i * 44, y: y + 47 + Math.sin(i * 1.1) * 7, arc: null, i: i, on: true, s: i }); }
      function chimney(p, x) { obs.push({ type: 0, x: x, p: p, seed: Math.random() * 9, hit: false, kick: 0 }); }
      function ball(p, xe, v) {
        const lead = 1.3 * v, r = 0.45;
        obs.push({ type: 1, x: Math.min(xe + r * lead, p.x1 - 34), p: p, at: xe - lead, r: r, go: false, y: 0, vy: 0, a: rand(-0.4, 0.4), img: NY.pick(ROLL), hit: false, hop: 0, out: false });
      }
      function spawn() {
        const L = plats[plats.length - 1];
        if (S.mode === 'intro') { grow(L, L.x1 + 500); return; }
        if (S.mode === 'final' || S.mode === 'over') return;
        if (L.x1 < S.calmTo) { grow(L, S.calmTo); return; }
        let t = whenAt(L.x1), v = speedAt(t);
        const p = clamp(t / RUN, 0, 1), n = S.n++;

        // чем занята следующая крыша
        let kind;
        if (n < 4) kind = ['plain', 'chim', 'plain', 'ball'][n];
        else {
          const w = { plain: 0.2, chim: 0.27, ball: 0.27, two: 0.12 + 0.14 * p, mix: 0.08 + 0.16 * p, twin: v > 330 ? 0.12 * p : 0 };
          delete w[S.last]; let sum = 0; for (const q in w) sum += w[q];
          let z = Math.random() * sum; for (const q in w) { kind = q; if ((z -= w[q]) <= 0) break; }
        }
        S.last = kind;

        // подарок раз в 15–20 секунд: висит там, где достанет только второй прыжок
        const gift = t >= S.giftT && t < RUN - 5;
        if (gift) { grow(L, L.x1 + 0.35 * v); t = whenAt(L.x1); v = speedAt(t); S.giftT = t + rand(15, 20); }

        // высота и ширина промежутка: только то, что берётся одним прыжком с запасом
        const amp = 18 + 34 * p;
        const y = clamp(L.y + rand(-amp, amp), -28, 46), dy = y - L.y;
        let gap = v * airTo(curves.full, dy) * (0.46 + 0.1 * p + 0.16 * Math.random() * (0.4 + p));
        gap = Math.max(gap, 74);
        const need = lerp(0.36, 0.27, p);
        while (gap > 60 && slack(v, gap, dy) < need) gap -= 6;

        const x0 = L.x1 + gap, pre = 1.0, post = lerp(0.98, 0.84, p);
        let len = { plain: rand(1.15, 1.6), chim: pre + post, twin: pre + post + 0.12, ball: 1.2 + post, two: pre + 1.36 + post, mix: pre + 1.6 + post }[kind] * v;
        const P = newPlat(x0, y, len), extra = Math.max(0, P.x1 - x0 - len), sh = extra * rand(0.2, 0.6);
        const over = function (x, a) { const T = airTo(a || curves.one, 0); arc(a || curves.one, x - T * v * 0.5, y, y, v); };
        if (kind === 'chim') { chimney(P, x0 + pre * v + sh); over(x0 + pre * v + sh); }
        else if (kind === 'twin') { const c = x0 + (pre + 0.06) * v + sh; chimney(P, c - 27); chimney(P, c + 27); over(c, curves.full); }
        else if (kind === 'ball') { ball(P, x0 + 1.2 * v + sh, v); over(x0 + 1.2 * v + sh); }
        else if (kind === 'two') { const c = x0 + pre * v + sh; chimney(P, c); over(c); chimney(P, c + 1.36 * v); over(c + 1.36 * v); }
        else if (kind === 'mix') { const c = x0 + pre * v + sh; chimney(P, c); if (Math.random() < 0.5) over(c); ball(P, c + 1.6 * v, v); over(c + 1.6 * v); }
        else if (P.x1 - x0 > 1.1 * v) row(x0 + 0.62 * v, y, Math.min(5, Math.floor((P.x1 - x0 - 0.85 * v) / 44)));

        // звёзды и подарок над промежутком
        if (gift) {
          const T = airTo(curves.two, dy), xt = L.x1 + gap / 2 - T * v / 2, top = Math.max.apply(null, curves.two);
          arc(curves.two, xt, L.y, y, v, 9, 0.5);
          gifts.push({ x: L.x1 + gap / 2, y: L.y + top + 42, img: NY.pick(GIFTS), on: true, s: Math.random() * 6, up: 0 });
        } else if (n < 2 || Math.random() < 0.72) {
          const T = airTo(curves.one, dy), xt = L.x1 + gap / 2 - T * v / 2;
          if (xt < L.x1 + 16 && xt + T * v > x0 - 20) arc(curves.one, xt, L.y, y, v);
        }
      }
      function trim() {
        const left = S.camX - 60;
        while (plats.length > 1 && plats[0].end < left) plats.shift();
        while (plats[0].secs.length > 1 && plats[0].secs[0].x + plats[0].secs[0].w < left) plats[0].secs.shift();
        while (obs.length && obs[0].x < left - 60) obs.shift();
        while (sts.length && sts[0].x < left - 260) sts.shift();
        while (gifts.length && gifts[0].x < left - 60) gifts.shift();
      }
      function ensure() {
        const right = S.camX + V.W / V.k + V.vmax * 1.6 + 300; let guard = 0;
        while (plats[plats.length - 1].x1 < right && guard++ < 30) { const b = plats[plats.length - 1].x1; spawn(); if (plats[plats.length - 1].x1 === b) break; }
      }

      /* ---------- начало, перезапуск ---------- */
      function reset() {
        plats = []; obs = []; sts = []; gifts = [];
        Object.assign(g, { x: 0, y: 0, vy: 0, ground: true, coy: 0, buf: 0, held: false, jumps: 0, air: 0, mode: 'run', mt: 0, inv: 0, flip: 0, sq: 0, sv: 0, phase: 0, wall: false, cut: false, joy: false });
        Object.assign(S, { mode: 'intro', time: 0, cnt: 0, stars: 0, bells: BELLS, mult: 1, camY: 0, shake: 0, arcs: 0, slow: 1, giftT: 13, n: 0, last: '', fin: 0, finT: 0, tower: null, jumped: 0, falls: 0, hits: 0, lead: 0 });
        g.plat = newPlat(-V.anchor / V.k - 260, 0, 700);
        S.camX = g.x - V.anchor / V.k; S.speed = speedAt(0) * 0.8;
        for (let i = 0; i < parts.length; i++) parts[i].life = 0;
        hudSync(); ensure();
      }
      function begin() {                                                   // отсчёт 3-2-1 на бегу
        if (S.mode !== 'intro') return;
        S.mode = 'count'; S.cnt = 0; shown = 0;
        const v = speedAt(0), x = g.x + v * COUNT, y = plats[plats.length - 1].y;
        S.calmTo = x + speedAt(4) * CALM;
        // разминка: дорожка, дуга в один прыжок, дуга в два
        row(x + 0.7 * v, y, 4);
        const T1 = airTo(curves.one, 0) * v, T2 = airTo(curves.two, 0) * v;
        arc(curves.one, x + 2.5 * v, y, y, v);
        arc(curves.two, x + 5.1 * v, y, y, v, 9);
        S.warm = [x + 0.2 * v, x + 2.5 * v + T1 * 0.6, x + 5.1 * v + T2 * 0.4];
        ensure();
        root.classList.add('kryshi-on');
        cv.focus({ preventScroll: true });
      }
      function nothing() {}

      /* ---------- нажатия ---------- */
      function press() {
        if (S.paused || (S.mode !== 'play' && S.mode !== 'count')) return;
        g.held = true; g.buf = 0.12; S.jumped++;
      }
      function release() { g.held = false; if (g.cut && g.vy > ph.cut) g.vy = ph.cut; g.cut = false; }
      function near() {                                                    // вот-вот приземлится – нажатие придержать до крыши
        if (g.vy >= 0) return false;
        const p = under(g.x); return !!p && g.y - p.y > 0 && (g.y - p.y) < -g.vy * 0.09;
      }
      function jump(second) {
        g.buf = 0; g.coy = 0; g.ground = false; g.plat = null; g.air = 0;
        g.vy = second ? ph.v2 : ph.v0; g.jumps = second ? 2 : 1; g.cut = true;
        if (!g.held && g.vy > ph.cut) g.vy = ph.cut * 1.12;
        g.sv += second ? 5 : 8;
        if (second) { g.flip = 1; puffs(g.x - 6, g.y + 8, 5, 60, 0.6); NY.audio.play('whoosh'); }
        else { puffs(g.x - 18, g.y + 2, 7, 90, 0.8); crumble(g.x - 10, g.y, 3); NY.audio.play('jump'); }
      }

      /* ---------- шаг мира ---------- */
      function under(x) { for (let i = 0; i < plats.length; i++) { const p = plats[i]; if (x + 26 > p.x0 && x - 22 < p.x1) return p; } return null; }
      function land(p, soft) {
        const hard = clamp(-g.vy / 900, 0.15, 1);
        g.y = p.y; g.ground = true; g.plat = p; g.jumps = 0; g.flip = 0; g.cut = false; g.vy = 0; g.air = 0; g.wall = false;
        if (soft) return;
        g.sv -= 10 * hard + 1; p.dv -= 95 * hard;
        puffs(g.x + 6, g.y + 2, 5 + Math.round(6 * hard), 110 * hard + 40, 0.95); crumble(g.x, g.y, 2 + Math.round(5 * hard));
        NY.audio.play('land');
      }
      function hurt(tx, ty, h, kind) {
        const free = g.inv > 0 || S.mode !== 'play';
        g.mode = 'toss'; g.mt = 0; g.sx = g.x; g.sy = g.y; g.tx = tx; g.ty = ty; g.th = h; g.ground = false; g.vy = 0; g.buf = 0; g.held = false; g.cut = false; g.flip = 0; g.jumps = 0; g.wall = false;
        if (kind === 'fall') S.falls++; else S.hits++;
        NY.audio.play(kind === 'fall' ? 'bad' : 'hit');
        if (NY.motion) S.shake = 1;
        if (NY.touch && navigator.vibrate) { try { navigator.vibrate(35); } catch (e) { nothing(); } }
        if (free) return;
        S.bells--; pop('oops', g.x + 74, Math.max(g.y, ty) + 150); hudSync();
        if (NY.motion && bells[S.bells].animate) bells[S.bells].animate([{ transform: 'rotate(0) scale(1.35)' }, { transform: 'rotate(26deg) scale(1.2)' }, { transform: 'rotate(-20deg)' }, { transform: 'rotate(12deg)' }, { transform: 'none' }], { duration: 620, easing: 'ease-out' });
        elSay.textContent = S.bells ? 'Lost a bell, left: ' + S.bells : 'Out of bells';
      }
      function clearSpot(p, x) {                                           // не сажать Козу на трубу
        for (let i = 0; i < obs.length; i++) { const o = obs[i]; if (o.type === 0 && o.p === p && Math.abs(o.x - x) < 58) x = o.x + 66; }
        return Math.min(x, p.x1 - 24);
      }
      function fell() {
        let p = null; for (let i = 0; i < plats.length; i++) if (plats[i].x1 > g.x + 60) { p = plats[i]; break; }
        if (!p) { spawn(); p = plats[plats.length - 1]; }
        hurt(clearSpot(p, Math.max(p.x0 + 62, Math.min(g.x, p.x1 - 60))), p.y, 170, 'fall');
      }
      function step(dt) {
        S.t += dt;
        if (S.mode === 'count') { S.cnt += dt; if (S.cnt >= COUNT) { S.mode = 'play'; S.time = 0; } }
        else if (S.mode === 'play') { S.time += dt; if (S.time >= RUN) finale(); }
        S.resumed = Math.max(0, S.resumed - dt);
        S.mult = Math.min(1, S.mult + dt / 0.5);
        const want = (S.mode === 'intro' ? speedAt(0) * 0.8 : speedAt(S.time)) * S.mult;
        S.speed += clamp(want - S.speed, -900 * dt, 900 * dt);
        g.inv = Math.max(0, g.inv - dt);

        if (g.mode === 'toss') {
          g.mt += dt / 0.62; const q = Math.min(1, g.mt), e = 1 - (1 - q) * (1 - q);
          g.x = lerp(g.sx, g.tx, e); g.y = lerp(g.sy, g.ty, q) + g.th * 4 * q * (1 - q);
          if (q >= 1) {
            const p = under(g.x) || plats[0]; g.y = p.y; g.vy = -700; land(p); g.mt = 0; g.mode = 'dizzy';
            if (S.bells <= 0 && S.mode === 'play') { S.mode = 'over'; S.finT = lamp() ? -1.9 : 0; }
          }
        } else if (g.mode === 'dizzy') {
          g.mt += dt;
          if (g.mt > 1 && S.mode !== 'over') { g.mode = 'run'; g.inv = 1.5; S.mult = 0.55; S.speed = speedAt(S.time) * 0.55; }
          if (S.mode === 'over') { S.finT += dt; if (S.finT > 1.5 && !S.fin) { S.fin = 1; done(false); } }
        } else run(dt);

        // шары
        for (let i = 0; i < obs.length; i++) {
          const o = obs[i]; if (o.type !== 1) continue;
          if (!o.go && g.x >= o.at) { o.go = true; o.hop = 150; }
          if (!o.go) continue;
          const vb = speedAt(S.time) * o.r; o.x -= vb * dt; o.a -= vb * dt / 26;
          if (o.out || o.x < o.p.x0 - 6) { o.out = true; o.vy -= 1500 * dt; o.y += o.vy * dt; }
          else if (o.y > 0 || o.hop) { if (o.hop) { o.vy = o.hop; o.hop = 0; } o.vy -= 1500 * dt; o.y += o.vy * dt; if (o.y <= 0) { o.y = 0; o.vy = o.vy < -160 ? -o.vy * 0.35 : 0; } }
        }
        collide();
        for (let i = 0; i < plats.length; i++) { const p = plats[i]; if (p.dip || p.dv) { p.dv += (-520 * p.dip - 22 * p.dv) * dt; p.dip += p.dv * dt; if (Math.abs(p.dip) < 0.02 && Math.abs(p.dv) < 0.4) p.dip = p.dv = 0; } }
        // упругость тела
        g.sv += (-420 * g.sq - 21 * g.sv) * dt; g.sq = clamp(g.sq + g.sv * dt, -0.34, 0.3);

        // камера
        const gy = g.plat ? g.plat.y : S.gy || 0; S.gy = gy;
        let lift = Math.max(0, g.y - gy - 105) * 0.62;
        if (S.tower && S.tower.x - g.x < 620) lift = Math.max(lift, (TOWER_H + 14) + (24 - V.base) / V.k + gy * 0.45);      // у башни поднять взгляд, чтобы звезда вошла в кадр
        S.camY += (gy * 0.55 + lift - S.camY) * (1 - Math.exp(-7 * dt));
        S.camX = g.x - V.anchor / V.k + S.lead;
        S.shake = Math.max(0, S.shake - dt * 2.6);
      }
      function run(dt) {
        const autop = S.mode === 'final';
        if (autop) pilot(dt);
        if (S.tower && S.tower.stage > 0) return;
        const v = S.speed, py = g.y;
        g.buf = Math.max(0, g.buf - dt); g.coy = Math.max(0, g.coy - dt); g.air += dt;
        if (g.buf > 0) {
          if (g.ground || g.coy > 0) jump(false);
          else if (g.jumps < 2 && !near()) jump(true);
        }
        g.x += v * dt; g.phase += v * dt / (V.vmax / 3.15);
        if (g.ground) {
          const p = g.plat;
          if (g.x - 22 > p.x1) {
            const q = under(g.x); if (q && Math.abs(q.y - g.y) < 3) { g.plat = q; } else { g.ground = false; g.coy = 0.1; g.vy = 0; g.jumps = 0; g.air = 0; g.plat = null; crumble(p.x1 - 8, p.y, 5); }
          } else g.y = p.y;
          return;
        }
        fly(g, dt);
        if (g.coy <= 0 && g.jumps === 0) g.jumps = 1;                      // сошла с крыши – в запасе ещё один прыжок
        const p = under(g.x);
        if (p) {
          if (g.y <= p.y && g.vy <= 0 && py >= p.y - 36 && !g.wall) land(p);
          else if (g.y < p.y - 30 && g.x < p.x0 + 30 && !(autop)) { g.x = p.x0 - 26; g.wall = true; if (g.vy > -200) g.vy = -200; }
          else if (autop && g.y < p.y) land(p);
        }
        if (g.y < gyLow() - 150) fell();
      }
      function gyLow() { return S.gy || 0; }
      function collide() {
        if (g.mode !== 'run' || S.mode === 'over') return;
        for (let i = 0; i < obs.length; i++) {
          const o = obs[i], dx = o.x - g.x; if (dx > 90) { if (o.type === 0) break; continue; }
          if (dx < -60 || o.hit || o.out) continue;
          const feet = g.y - o.p.y - (o.type ? o.y : 0), hw = o.type ? 34 : 28, top = o.type ? 42 : 46;
          if (Math.abs(dx - 2) > hw || feet > top || feet < -30) continue;
          if (!g.ground && g.vy < 0 && feet > (o.type ? 20 : 27)) {        // почти перепрыгнула: оттолкнулась от верха
            g.vy = ph.hop; g.jumps = 1; g.air = 0; g.flip = 0; g.cut = false; g.sv += 6; o.hit = true; o.kick = 1;
            if (o.type) { pop('ding', o.x, g.y + 70); o.hop = 0; NY.audio.play('bell'); } else { pop('warm', o.x, g.y + 74); soot(o.x, o.p.y + 60); NY.audio.play('pop'); }
            continue;
          }
          if (g.inv > 0 || S.mode !== 'play') continue;
          o.hit = true; o.kick = 1;
          if (o.type) { o.hop = 260; hurt(clearSpot(o.p, clamp(g.x + 34, o.p.x0 + 30, o.p.x1 - 24)), o.p.y, 95, 'ball'); }
          else { soot(o.x, o.p.y + 60); hurt(clearSpot(o.p, o.x + 66), o.p.y, 120, 'chimney'); }
          return;
        }
        for (let i = 0; i < sts.length; i++) {
          const s = sts[i]; if (s.x > g.x + 90) { if (s.x > g.x + 900) break; continue; }
          if (!s.on || s.x < g.x - 60) { if (s.on && s.arc && s.x < g.x - 70) s.arc.dead = true; continue; }
          const cy = g.y + 47; if (Math.abs(s.x - g.x - 6) < 52 && Math.abs(s.y - cy) < 60) take(s);
        }
        for (let i = 0; i < gifts.length; i++) {
          const f = gifts[i]; if (!f.on || Math.abs(f.x - g.x - 6) > 58 || Math.abs(f.y - g.y - 47) > 70) continue;
          f.on = false; S.stars += GIFT_BONUS; pop('gift', f.x + 46, f.y + 10); burst(f.x, f.y, 16); NY.audio.play('catch'); hudSync(true);
        }
      }
      function take(s) {
        s.on = false; S.stars++; let n = s.i;
        spark(s.x, s.y, 4); flyStar(s.x, s.y);
        if (s.arc) { n = s.arc.got++; if (s.arc.got === s.arc.n) { S.stars += ARC_BONUS; S.arcs++; pop('arc', g.x + 40, g.y + 168); burst(s.x, s.y, 12); NY.audio.play('right'); } }
        NY.audio.play('star', n); hudSync(true);
      }

      /* ---------- финал: добежать до башни и повесить звезду ---------- */
      function finale() {
        S.mode = 'final'; S.time = RUN; g.held = false; g.buf = 0; hudSync();
        if (g.mode === 'run') g.inv = 0;
        const edge = S.camX + V.W / V.k + 30;
        obs = obs.filter(function (o) { return o.x < edge; });
        sts = sts.filter(function (o) { return o.x < edge; });
        gifts = gifts.filter(function (o) { return o.x < edge; });
        plats = plats.filter(function (o) { return o.x0 < edge; });
        const L = plats[plats.length - 1];
        // крыша, уходящая за край экрана, становится последней: к ней пристраивается дорога до башни
        const from = Math.max(edge, L.x1), far = Math.max(from + 130, g.x + S.speed * 1.6);
        if (L.x1 >= edge - 30) grow(L, far + 460);
        else newPlat(L.x1 + Math.max(74, S.speed * 0.26), L.y, far + 460 - L.x1);
        const P = plats[plats.length - 1];
        S.tower = { x: far + 150, stop: far, p: P, stage: 0, t: 0, lit: 0, fx: 0, fy: 0 };
        elSay.textContent = 'Time’s up, the Goat is heading for the tower';
      }
      function pilot(dt) {
        const T = S.tower, left = T.stop - g.x;
        if (T.stage === 0) {
          if (g.ground) {
            const e = g.plat.x1 - g.x; let go = e < 14 && g.plat !== T.p;
            for (let i = 0; i < obs.length; i++) { const o = obs[i], d = o.x - g.x; if (!o.out && !o.hit && d > 0 && d < S.speed * (o.type ? 0.46 : 0.32) && o.p === g.plat) go = true; }
            if (go) { g.held = true; g.buf = 0.05; }
          }
          const lim = Math.sqrt(Math.max(0, left) * 2 * 620) + 24; if (S.speed > lim) S.speed = lim;
          S.lead += (clamp(T.x + 128 - (g.x - V.anchor / V.k + V.W / V.k), 0, 60) - S.lead) * (left < 260 ? 1 - Math.exp(-5 * dt) : 0);
          if (left < 5 && g.ground) { T.stage = 1; T.t = 0; lamp(); S.speed = 0; g.joy = true; g.vy = ph.v0 * 0.86; g.ground = false; puffs(g.x, g.y, 7, 90, 0.8); NY.audio.play('jump'); g.sv += 7; }
          return;
        }
        // прыжки радости и полёт звезды
        T.t += dt;
        if (!g.ground) { fly(g, dt); if (g.y <= T.p.y) { g.vy = Math.min(g.vy, -300); land(T.p); } }
        const tip = T.p.y + TOWER_TIP;
        if (T.stage === 1 && T.t > 0.24) { T.stage = 2; T.t = 0; T.sx = g.x + 18; T.sy = g.y + 128; NY.audio.play('whoosh'); }
        else if (T.stage === 2) {
          const q = clamp(T.t / 0.85, 0, 1), e = smooth(q);
          T.fx = lerp(T.sx, T.x + TOWER_DX, e); T.fy = lerp(T.sy, tip, e) + Math.sin(q * Math.PI) * 44;
          if (NY.motion && Math.random() < 0.5) spark(T.fx, T.fy, 1);
          if (q >= 1) {
            T.stage = 3; T.t = 0; T.lit = 0.001; burst(T.fx, T.fy, 22); NY.audio.play('win');
            const b = cv.getBoundingClientRect(); NY.confetti(b.left + X(T.fx), b.top + Y(T.fy), 80);
          }
        } else if (T.stage === 3) {
          T.lit = Math.min(1, T.lit + dt * 2.4);
          if (g.ground && T.t < 1.5) { g.ground = false; g.vy = ph.v0 * 0.52; g.sv += 4; }
          if (T.t > 1.9 && !S.fin) { S.fin = 1; done(true); }
        }
      }

      // лампочку зажигаем до итоговой карточки: подсказка о ней не должна лечь на кнопки
      function lamp() { return S.stars >= 5 && NY.progress.done('kryshi'); }
      function done(reached) {
        const n = S.stars, old = NY.store.get('best_kryshi', null), rec = NY.best('kryshi', n);
        let text;
        if (rec) text = 'New record, the old one was ' + old + '. The rooftops will remember these hooves.';
        else if (old == null) text = n >= 5 ? 'First score on the board. Now there’s someone to beat.' : 'A fine warm-up. Rooftops tend to hold steadier on the second run.';
        else text = n === old ? 'Exactly your record. The Goat suspects foul play.' : 'Your best: ' + stars(old) + '. The rooftops aren’t going anywhere.';
        if (!reached) text = 'The bells ran out at second ' + Math.max(1, Math.round(S.time)) + ', so the Goat didn’t make it to the tower. ' + text;
        root.classList.remove('kryshi-on');
        const wrap = NY.finish(root, {
          art: reached ? 'goat_joy' : 'goat_sit',
          kicker: reached ? 'A star on the tower' : 'The Goat sat down for a breather',
          title: !reached ? (S.time < 35 ? 'A short jog' : 'Almost there') : n >= 160 ? 'Star shower complete' : 'Made it!',
          score: stars(n), text: text,
          buttons: [
            { text: 'Run again', main: true, on: function () { NY.audio.play('page'); wrap.remove(); reset(); begin(); } },
            { text: 'Share', on: function () { NY.share({ title: 'Rooftop Star Run', text: 'The Goat gathered ' + stars(n) + ' on nestudio’s New Year rooftops. Can you beat that?', url: NY.link('#/kryshi') }); } },
            { text: 'Back to town', on: function () { NY.audio.play('page'); NY.home(); } }
          ]
        });
        wrap.classList.add('kryshi-finish');
        lamp();
      }

      /* ================= частицы: один постоянный запас ================= */
      const parts = []; for (let i = 0; i < 170; i++) parts.push({ life: 0, max: 1, k: 0, x: 0, y: 0, vx: 0, vy: 0, r: 1, a: 0, w: 0 });
      let pi = 0;
      function put(kind, x, y, vx, vy, r, life) { const p = parts[pi = (pi + 1) % parts.length]; p.k = kind; p.x = x; p.y = y; p.vx = vx; p.vy = vy; p.r = r; p.life = p.max = life; p.a = Math.random() * 6; p.w = rand(-5, 5); return p; }
      function puffs(x, y, n, v, s) { for (let i = 0; i < n; i++) put(0, x + rand(-14, 14), y + rand(0, 5), S.speed * 0.25 + rand(-v, v), rand(10, v * 0.75), rand(9, 19) * s, rand(0.35, 0.7)); }
      function crumble(x, y, n) { for (let i = 0; i < n; i++) put(1, x + rand(-44, 44), y - rand(8, 22), rand(-26, 26), rand(-30, 20), rand(2.4, 5.6), rand(0.7, 1.15)); }
      function spark(x, y, n) { for (let i = 0; i < n; i++) put(2, x + rand(-8, 8), y + rand(-8, 8), S.speed * 0.4 + rand(-90, 90), rand(-40, 120), rand(6, 12), rand(0.3, 0.6)); }
      function burst(x, y, n) { for (let i = 0; i < n; i++) { const a = i / n * TAU, v = rand(110, 230); put(2, x + Math.cos(a) * 20, y + Math.sin(a) * 20, S.speed * 0.5 + Math.cos(a) * v, Math.sin(a) * v, rand(8, 16), rand(0.45, 0.8)); } }
      function soot(x, y) { for (let i = 0; i < 9; i++) put(4, x + rand(-12, 12), y + rand(0, 10), rand(-60, 60), rand(50, 170), rand(10, 20), rand(0.5, 0.95)); }
      function flyStar(x, y) { if (NY.motion) { const p = put(3, X(x), Y(y), 0, 0, 1, 0.5); p.sx = p.x; p.sy = p.y; } }
      function stepParts(dt) {
        for (let i = 0; i < parts.length; i++) {
          const p = parts[i]; if (p.life <= 0) continue; p.life -= dt;
          if (p.k === 3) { if (p.life <= 0) bump(hudStars); continue; }
          if (p.k === 1) p.vy -= 900 * dt; else if (p.k === 2) p.vy -= 260 * dt; else { p.vx *= 1 - 2.4 * dt; p.vy *= 1 - 2.6 * dt; }
          p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt;
        }
        for (let i = 0; i < pops.length; i++) if (pops[i].life > 0) { pops[i].life -= dt; pops[i].y += (46 + 90 * Math.max(0, pops[i].life - 0.8)) * dt; pops[i].x += S.speed * 0.72 * dt; }
        for (let i = 0; i < rings.length; i++) if (rings[i].life > 0) rings[i].life -= dt * 2.6;
      }
      const pops = [0, 1, 2, 3].map(function () { return { life: 0, x: 0, y: 0, n: '' }; }); let po = 0;
      function pop(n, x, y) { const p = pops[po = (po + 1) % pops.length]; p.n = n; p.x = x; p.y = y; p.life = 1.05; }
      const rings = [0, 1, 2].map(function () { return { life: 0, x: 0, y: 0 }; }); let ri = 0;
      function ring(x, y) { const r = rings[ri = (ri + 1) % rings.length]; r.x = x; r.y = y; r.life = 1; }

      /* ================= плашки ================= */
      let shown = 0, lastSec = -1, bumpAt = 0;
      function bump(el) { if (!NY.motion || !el.animate || S.t - bumpAt < 0.07) return; bumpAt = S.t; el.firstChild.animate([{ transform: 'scale(1.34) rotate(-10deg)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.34,1.56,.64,1)' }); }
      function hudSync() {
        elStars.textContent = S.stars;
        bells.forEach(function (b, i) { b.classList.toggle('is-off', i >= S.bells); });
        const s = Math.max(0, Math.ceil(RUN - S.time)); if (s === lastSec) return;
        lastSec = s; elTime.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
        hand.style.transform = 'rotate(' + (RUN - s) * 6 + 'deg)';
        hudTime.classList.toggle('is-late', s <= 10 && S.mode === 'play');
        if (s <= 5 && s > 0 && S.mode === 'play') NY.audio.play('tick');
      }
      function hints() {
        if (S.mode === 'count') {
          const n = 3 - Math.floor(S.cnt / 0.8);
          if (n !== shown && n > 0) { shown = n; cue(String(n)); NY.audio.play('tick'); }
        } else if (S.mode === 'play' && shown !== -1) { shown = -1; cue('Go!'); NY.audio.play('bell'); }
        let h = '';
        if ((S.mode === 'count' || S.mode === 'play') && S.warm && g.x < S.warm[2]) {
          if (g.x > S.warm[1]) h = 'Press again in the air for another jump';
          else if (g.x > S.warm[0] - V.vmax) h = S.jumped > 1 ? 'Hold longer to jump higher' : 'Press to jump';
        } else if (S.mode === 'final' && S.tower && S.tower.stage === 0) h = 'Time’s up, the Goat will take it from here';
        if (elHint.dataset.t !== h) { elHint.dataset.t = h; if (h) elHint.textContent = h; elHint.classList.toggle('is-on', !!h); }
      }
      function cue(t) {
        elCount.textContent = t; elCount.classList.toggle('is-word', t.length > 1);
        if (elCount.animate) elCount.animate(NY.motion
          ? [{ opacity: 0, transform: 'scale(1.7)' }, { opacity: 1, transform: 'scale(1)', offset: 0.28, easing: 'ease-out' }, { opacity: 1, transform: 'scale(.97)', offset: 0.72 }, { opacity: 0, transform: 'scale(.8)' }]
          : [{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: t.length > 1 ? 900 : 780 });
      }

      /* ================= рисунки, уменьшенные заранее ================= */
      const P = {}; let far = null, hill = null, TOWER_TIP = 0, TOWER_DX = 0, builtK = 0;
      const TOWER_H = 330;
      function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; return { c: c, x: x }; }
      // заготовки уменьшает процессор, в видеопамять уходят только готовые маленькие картинки
      let batch = 0;
      function freeze() {
        if (!window.createImageBitmap) return; const id = ++batch, all = [far, hill].concat(P.dot || []); for (const n in P) if (P[n] && P[n].c) all.push(P[n]);
        all.forEach(function (o) { if (!o || !o.c || !o.c.getContext) return; const src = o.c; createImageBitmap(src).then(function (b) { if (!alive || id !== batch || o.c !== src) { b.close(); return; } o.c = b; src.width = src.height = 0; }, nothing); });
      }
      function thaw() { [far, hill].concat(P.dot || [], Object.keys(P).map(function (n) { return P[n]; })).forEach(function (o) { if (o && o.c && o.c.close) { const c = o.c; o.c = blank; c.close(); } }); }
      const blank = document.createElement('canvas'); blank.width = blank.height = 1;
      function scaled(im, uw, tint, flip, trim) {                                // uw – ширина в единицах мира
        const uh = uw * im.naturalHeight / im.naturalWidth, r = Math.min(1, uw * V.k * view.dpr / im.naturalWidth);
        const o = mk(im.naturalWidth * r, im.naturalHeight * r);
        if (flip) { o.x.translate(o.c.width, 0); o.x.scale(-1, 1); }
        o.x.drawImage(im, 0, 0, o.c.width, o.c.height);
        if (trim) { o.x.setTransform(1, 0, 0, 1, 0, 0); o.x.globalCompositeOperation = 'destination-in'; const e = trim * r; o.x.drawImage(o.c, e, 0); o.x.drawImage(o.c, -e, 0); o.x.globalCompositeOperation = 'source-over'; }   // снять цветную кромку вырезки
        if (tint) { o.x.globalCompositeOperation = 'source-atop'; o.x.fillStyle = tint; o.x.fillRect(0, 0, o.c.width, o.c.height); }
        return { c: o.c, w: uw, h: uh };
      }
      function soft(d, stops) { const o = mk(d, d), q = o.x.createRadialGradient(d / 2, d / 2, 0, d / 2, d / 2, d / 2); stops.forEach(function (s) { q.addColorStop(s[0], s[1]); }); o.x.fillStyle = q; o.x.fillRect(0, 0, d, d); return { c: o.c }; }
      function build() { thaw(); builders.forEach(function (f) { f(); }); }
      // первый раз – по кусочку за кадр, чтобы телефон не замирал перед стартом
      function buildSlow(then) { let i = 0; (function next() { if (!alive) return; if (i < builders.length) { builders[i++](); requestAnimationFrame(next); } else then(); })(); }
      const builders = [buildSky, buildGoat, buildRoofs, buildThings, buildSoft, buildFar, buildHill, seedSnow, freeze];
      function buildGoat() {
        builtK = V.k;
        for (const n in POSE) { const q = POSE[n]; P[n] = scaled(img[n], q.src * U); P[n].ax = q.cx * U; P[n].ay = q.cy * U; P[n].up = q.up; }
      }
      function buildRoofs() {
        ROOFS.forEach(function (r) { P[r.n + 0] = scaled(img[r.n], r.w * RS, null, false, 3); P[r.n + 1] = scaled(img[r.n], r.w * RS, null, true, 3); });
      }
      function buildThings() {
        P.chimney = scaled(img.chimney, 62);
        BALLS.forEach(function (n) { P[n] = scaled(img[n], 62); P[n + '_far'] = scaled(img[n], 50, 'rgba(18,72,52,.34)'); });
        GIFTS.forEach(function (n) { P[n] = scaled(img[n], 58); });
        P.star = scaled(img.star, 31); P.mini = scaled(img.star, 13);
        P.flake = scaled(img.snowflake, 34, 'rgba(18,72,52,.30)');
        const tw = TOWER_H * img.b_tower.naturalWidth / img.b_tower.naturalHeight;
        P.tower = scaled(img.b_tower, tw); TOWER_TIP = TOWER_H - 26; TOWER_DX = -tw * 0.066;
        P.horse = scaled(img.horse_run, 92, 'rgba(24,84,62,.22)'); P.sleigh = scaled(img.sleigh_full, 66, 'rgba(24,84,62,.22)');
      }
      function buildSoft() {
        const k = V.k, d = view.dpr, px = k * d;
        P.glow = soft(96 * px, [[0, 'rgba(255,214,120,.62)'], [0.35, 'rgba(245,190,90,.24)'], [1, 'rgba(245,190,90,0)']]);
        P.puff = soft(48 * px, [[0, 'rgba(255,255,255,.95)'], [0.45, 'rgba(250,250,246,.6)'], [1, 'rgba(240,246,242,0)']]);
        P.smoke = soft(64 * px, [[0, 'rgba(226,236,230,.42)'], [0.5, 'rgba(214,228,220,.2)'], [1, 'rgba(214,228,220,0)']]);
        P.soot = soft(48 * px, [[0, 'rgba(38,30,26,.8)'], [0.5, 'rgba(48,40,34,.42)'], [1, 'rgba(48,40,34,0)']]);
        P.clump = soft(16 * px, [[0, '#ffffff'], [0.6, '#eef3ef'], [0.8, 'rgba(214,226,219,.9)'], [1, 'rgba(214,226,219,0)']]);
        P.shade = soft(64 * px, [[0, 'rgba(28,58,52,.46)'], [0.55, 'rgba(28,58,52,.2)'], [1, 'rgba(28,58,52,0)']]);
        P.dot = [2.6, 4.4, 7.4].map(function (r, i) { return Object.assign(soft(r * 2 * d, [[0, 'rgba(255,255,255,' + [0.55, 0.72, 0.6][i] + ')'], [0.45, 'rgba(255,255,255,' + [0.4, 0.55, 0.36][i] + ')'], [1, 'rgba(255,255,255,0)']]), { r: r }); });
        // искра – четыре луча
        const g0 = mk(24 * px, 24 * px), R = g0.c.width / 2; g0.x.translate(R, R); g0.x.fillStyle = '#ffe9ae'; g0.x.beginPath();
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = i % 2 ? R * 0.16 : R * 0.96; g0.x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g0.x.fill(); P.spark = { c: g0.c };
        // всплывающие слова
        for (const n in POPS) {
          const fs = Math.max(26, (n === 'arc' || n === 'gift' ? 40 : 32) * Math.max(0.8, k)) * d, m = mk(8, 8); const font = '400 ' + fs + 'px Oranienbaum,"Playfair Display",Georgia,serif';
          m.x.font = font; const w = m.x.measureText(POPS[n]).width + fs * 0.6, o = mk(w, fs * 1.5);
          o.x.font = font; o.x.textAlign = 'center'; o.x.textBaseline = 'middle'; o.x.lineJoin = 'round';
          o.x.lineWidth = fs * 0.13; o.x.strokeStyle = 'rgba(8,37,26,.7)'; o.x.strokeText(POPS[n], w / 2, fs * 0.76);
          o.x.fillStyle = n === 'oops' ? '#fbf3e4' : '#f6dfa6'; o.x.fillText(POPS[n], w / 2, fs * 0.76);
          P['pop_' + n] = { c: o.c, w: o.c.width / d, h: o.c.height / d };
        }
      }
      function buildSky() {
        const d = view.dpr, W = V.W, H = V.H; sky.width = Math.round(W * d); sky.height = Math.round(H * d);
        const c = sky.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0);
        let q = c.createLinearGradient(0, 0, 0, H * 0.8);
        q.addColorStop(0, '#08281d'); q.addColorStop(0.4, '#0f4231'); q.addColorStop(0.78, '#1b6248'); q.addColorStop(1, '#2b7a5b'); c.fillStyle = q; c.fillRect(0, 0, W, H);
        // войлочная стена: редкие светлые и тёмные ворсинки
        c.lineWidth = 1; for (let z = 0; z < 2; z++) { c.strokeStyle = z ? 'rgba(190,235,214,.035)' : 'rgba(0,18,10,.045)'; c.beginPath(); for (let i = z, n = Math.min(1800, W * H / 520); i < n; i += 2) { const x = hash(i) * W, y = hash(i + 9999) * H, a = hash(i + 555) * TAU, l = 3 + hash(i + 77) * 7; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); } c.stroke(); }
        // звёзды неба
        for (let i = 0, n = clamp(W * H / 15000, 22, 70); i < n; i++) { const x = hash(i + 31) * W, y = hash(i + 62) * H * 0.52, r = 0.6 + hash(i + 93) * 1.2; c.globalAlpha = 0.35 + hash(i + 124) * 0.5; c.fillStyle = '#f8edcb'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
        c.globalAlpha = 1;
        // луна
        const wide = W > H, R = clamp(Math.min(W, H) * 0.085, 24, 66), x = W * (wide ? 0.79 : 0.76), y = wide ? Math.max(H * 0.25, R + 62) : Math.max(H * 0.185, 76 + R);
        q = c.createRadialGradient(x, y, R * 0.8, x, y, R * 5); q.addColorStop(0, 'rgba(246,226,176,.36)'); q.addColorStop(0.3, 'rgba(226,200,140,.12)'); q.addColorStop(1, 'rgba(226,200,140,0)'); c.fillStyle = q; c.fillRect(0, 0, W, H);
        q = c.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.1, x, y, R * 1.05); q.addColorStop(0, '#fffaf0'); q.addColorStop(0.6, '#f7e9c8'); q.addColorStop(1, '#dcbf87'); c.fillStyle = q; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill();
        c.save(); c.clip(); [[-0.3, 0.1, 0.24], [0.28, -0.3, 0.17], [0.32, 0.38, 0.27], [-0.42, -0.42, 0.12], [-0.05, 0.62, 0.13], [0.02, -0.05, 0.1]].forEach(function (m) { const mx = x + m[0] * R, my = y + m[1] * R, mr = m[2] * R; c.fillStyle = 'rgba(196,160,100,.26)'; c.beginPath(); c.arc(mx, my, mr, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,250,236,.45)'; c.beginPath(); c.arc(mx + mr * 0.18, my + mr * 0.2, mr * 0.82, 0, TAU); c.fill(); }); c.restore();
      }
      // дальний ряд крыш: настоящие домики, утонувшие в изумрудной дымке
      function buildFar() {
        const k = V.k, uw = Math.max(V.W / k * 1.15, 1100), uh = 250, q = Math.min(1, view.dpr * 0.7) * k, o = mk(uw * q, uh * q), c = o.x; c.scale(q, q);
        const set = ['b_house', 'roof_2', 'b_tower', 'roof_1', 'b_cinema', 'roof_3', 'b_house', 'roof_1', 'b_tower', 'roof_4']; let x = 0, i = 0;
        const items = [];
        while (x < uw - 40) { const n = set[i % set.length], im = img[n], h = { b_tower: 214, b_house: 134, b_cinema: 128 }[n] || 150, hh = h * (0.86 + hash(i + 5) * 0.28), w = hh * im.naturalWidth / im.naturalHeight; items.push([im, x, hh, w, hash(i + 40) * 22, i % 3 === 1]); x += w * (0.8 + hash(i + 17) * 0.24); i++; }
        items.forEach(function (t) { [0, -uw, uw].forEach(function (s) { if (t[1] + s > uw || t[1] + s + t[3] < 0) return; c.save(); c.translate(t[1] + s, uh - t[2] + t[4]); if (t[5]) { c.translate(t[3], 0); c.scale(-1, 1); } c.drawImage(t[0], 0, 0, t[3], t[2]); c.restore(); }); });
        c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(17,72,52,.74)'; c.fillRect(0, 0, uw, uh);
        const m = c.createLinearGradient(0, uh * 0.45, 0, uh); m.addColorStop(0, 'rgba(43,122,91,0)'); m.addColorStop(1, 'rgba(43,122,91,.85)'); c.fillStyle = m; c.fillRect(0, 0, uw, uh);
        far = { c: o.c, w: uw, h: uh };
      }
      function crest(x) { const a = x / hill.w * TAU; return 26 * Math.sin(a) + 15 * Math.sin(a * 2 + 1.3) + 9 * Math.sin(a * 3 + 4); }   // высота холма, единиц
      function buildHill() {
        const k = V.k, uw = Math.max(V.W / k * 1.25, 1300), top = 270, uh = top + 330, q = Math.min(1.5, view.dpr) * k, o = mk(uw * q, uh * q), c = o.x; c.scale(q, q);
        hill = { c: o.c, w: uw, h: uh, top: top };
        const kinds = ['tree_1', 'tree_3', 'tree_2', 'tree_3', 'tree_1', 'tree_4', 'tree_3', 'tree_2'], n = Math.round(uw / 122), list = [];
        for (let i = 0; i < n; i++) { const nm = kinds[i % kinds.length], h = (nm === 'tree_4' ? 118 : 150) * (0.72 + hash(i + 3) * 0.55); list.push([nm, (i + 0.15 + hash(i + 50) * 0.7) / n * uw, h, 4 + hash(i + 8) * 20]); }
        list.push(['p_snowman', uw * 0.31, 58, 10], ['p_lamp', uw * 0.655, 128, 8], ['b_house', uw * 0.86, 122, 16]);
        const one = function (t) { const im = img[t[0]], w = t[2] * im.naturalWidth / im.naturalHeight; [0, -uw, uw].forEach(function (s) { const x = t[1] + s; if (x + w / 2 < 0 || x - w / 2 > uw) return; c.drawImage(im, x - w / 2, top - crest(t[1]) + t[3] - t[2], w, t[2]); }); };
        const snow = function (off, c0, c1, c2) { const f = c.createLinearGradient(0, top - 50, 0, uh); f.addColorStop(0, c0); f.addColorStop(0.3, c1); f.addColorStop(1, c2); c.fillStyle = f; c.beginPath(); c.moveTo(0, uh); for (let x = 0; x <= uw + 6; x += 6) c.lineTo(x, top - crest(x) * (off ? 0.7 : 1) + off + (off ? 10 * Math.sin(x / uw * TAU * 4) : 0)); c.lineTo(uw, uh); c.closePath(); c.fill(); };
        snow(0, '#c6d8ce', '#86ad9b', '#2a674e');
        list.sort(function (a, b) { return a[3] - b[3]; }).forEach(one);
        c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(24,84,62,.42)'; c.fillRect(0, 0, uw, uh); c.globalCompositeOperation = 'source-over';
        snow(46, '#b9cfc4', '#7ba592', '#23604a');
      }
      const flakes = [];
      function seedSnow() {
        flakes.length = 0; const n = Math.round(clamp(V.W * V.H / 8200, 34, 120));
        for (let i = 0; i < n; i++) { const z = i % 9 === 0 ? 2 : i % 3 === 0 ? 1 : 0; flakes.push({ x: Math.random() * V.W, y: Math.random() * V.H, z: z, s: Math.random() * 6 }); }
      }

      /* ================= кадр ================= */
      let ctx = null, sx = 0, sy = 0, lite = false, heavy = 0;
      function X(x) { return (x - S.camX) * V.k + sx; }
      function Y(y) { return V.base - (y - S.camY) * V.k + sy; }
      function dr(s, x, y) { ctx.drawImage(s.c, x, y, s.w * V.k, s.h * V.k); }
      function dc(s, x, y, r) { ctx.drawImage(s.c, x - r, y - r, r * 2, r * 2); }

      function draw(dt) {
        const k = V.k, W = V.W, H = V.H, t = S.t, mo = NY.motion;
        ctx.clearRect(0, 0, W, H);
        sx = sy = 0; if (S.shake > 0 && mo) { const a = S.shake * S.shake * 7; sx = Math.sin(t * 83) * a; sy = Math.cos(t * 67) * a * 0.7; }
        // дальние крыши
        tile(far, S.camX * 0.07, V.base - (far.h - 14) * k + S.camY * k * 0.1);
        // подвешенные шары и снежинки
        hang(t, mo);
        // холм с ёлками, по гребню едет Лошадь с санями
        const hy = V.base + 6 * k + S.camY * k * 0.3; horse(t, mo, hy); tile(hill, S.camX * 0.24, hy - hill.top * k);

        // ленты и подарки
        for (let i = 0; i < gifts.length; i++) {
          const f = gifts[i], x = X(f.x); if (x < -80 || x > W + 80) continue; const s = P[f.img], a = mo ? Math.sin(t * 1.7 + f.s) * 0.07 : 0;
          if (!f.on) { f.up += dt * 900; if (f.up > 900) continue; }
          const y = Y(f.y) - (f.on ? 0 : f.up);
          ctx.strokeStyle = 'rgba(231,205,160,.75)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(x, -4); ctx.lineTo(x, y - s.h * k * 0.42); ctx.stroke();
          if (!f.on) continue;
          dc(P.glow, x, y, 66 * k * (mo ? 1 + Math.sin(t * 4 + f.s) * 0.06 : 1));
          ctx.save(); ctx.translate(x, y - s.h * k * 0.45); ctx.rotate(a); ctx.drawImage(s.c, -s.w * k / 2, 0, s.w * k, s.h * k); ctx.restore();
        }
        // башня, трубы и шары стоят за коньком: снег дома прикрывает низ
        if (S.tower) tower(t);
        for (let i = 0; i < obs.length; i++) {
          const o = obs[i], x = X(o.x); if (x < -120 * k || x > W + 120 * k) continue;
          const by = o.p.y + o.p.dip;
          if (o.type === 0) {
            if (mo && !lite) for (let j = 0; j < 4; j++) { const q = (t * 0.3 + j / 4 + o.seed) % 1; ctx.globalAlpha = Math.min(1, q * 5) * (1 - q); dc(P.smoke, x + (Math.sin(q * 5 + o.seed) * 9 - q * 26) * k, Y(by + 66 + q * 92), (10 + q * 24) * k); } ctx.globalAlpha = 1;
            o.kick = Math.max(0, o.kick - dt * 2.4); const s = P.chimney, a = o.kick ? Math.sin(o.kick * 16) * o.kick * 0.09 : 0;
            ctx.save(); ctx.translate(x, Y(by - 5)); if (a) ctx.rotate(a); ctx.drawImage(s.c, -s.w * k / 2, -s.h * k, s.w * k, s.h * k); ctx.restore();
          } else {
            const s = P[o.img], r = s.w * 0.452; ctx.save(); ctx.translate(x, Y(by + o.y + r + 1)); ctx.rotate(o.a); ctx.drawImage(s.c, -s.w * 0.487 * k, -s.h * 0.622 * k, s.w * k, s.h * k); ctx.restore();
          }
        }
        // дома
        for (let i = 0; i < plats.length; i++) {
          const p = plats[i], y = Y(p.y + p.dip) - SNOW * RS * k; if (X(p.x0) > W + 60 * k || X(p.end) < -20) continue;
          for (let j = 0; j < p.secs.length; j++) { const q = p.secs[j], x = X(q.x); if (x > W || x + q.w * k < 0) continue; dr(P[q.r.n + q.f], x, y); }
        }
        // звёзды
        for (let i = 0; i < sts.length; i++) {
          const s = sts[i]; if (!s.on) continue; const x = X(s.x); if (x < -40 || x > W + 40) continue;
          const y = Y(s.y + (mo ? Math.sin(t * 3 + s.s) * 1.6 : 0)), q = P.star;
          dc(P.glow, x, y, 32 * k); ctx.save(); ctx.translate(x, y); if (mo) ctx.rotate(Math.sin(t * 2.2 + s.s) * 0.16); ctx.drawImage(q.c, -q.w * k / 2, -q.h * k / 2, q.w * k, q.h * k); ctx.restore();
          if (mo && !lite) { const w = (t * 0.7 + s.s) % 1.9; if (w < 0.5) dc(P.spark, x + 11 * k, y - 12 * k, Math.sin(w * TAU) * 7 * k); }
        }
        goat(t, mo);
        particles();
        if (mo) snowfall(dt, t);
        // слова и круги от касаний
        for (let i = 0; i < pops.length; i++) { const p = pops[i]; if (p.life <= 0) continue; const s = P['pop_' + p.n], e = mo ? 1 + 0.35 * Math.max(0, (p.life - 0.85) / 0.2) : 1; ctx.globalAlpha = Math.min(1, p.life * 3.4); const x = clamp(X(p.x), s.w / 2 + 6, W - s.w / 2 - 6); ctx.drawImage(s.c, x - s.w * e / 2, Math.max(70, Y(p.y)) - s.h * e / 2, s.w * e, s.h * e); }
        for (let i = 0; i < rings.length; i++) { const r = rings[i]; if (r.life <= 0) continue; ctx.globalAlpha = r.life * 0.6; ctx.strokeStyle = '#f6dfa6'; ctx.lineWidth = 2.5 * r.life + 0.5; ctx.beginPath(); ctx.arc(r.x, r.y, 12 + (1 - r.life) * 34, 0, TAU); ctx.stroke(); }
        ctx.globalAlpha = 1;
      }
      function tile(o, off, y) { const w = o.w * V.k; let x = -((off * V.k) % w); if (x > 0) x -= w; for (; x < V.W; x += w) ctx.drawImage(o.c, x, y, w + 0.6, o.h * V.k); }
      function hang(t, mo) {
        const k = V.k, stepU = clamp(V.W / k / 5.5, 118, 230), off = S.camX * 0.15, i0 = Math.floor(off / stepU) - 1, n = Math.ceil(V.W / k / stepU) + 3;
        ctx.strokeStyle = 'rgba(214,186,140,.42)'; ctx.lineWidth = 1.3;
        for (let j = i0; j < i0 + n; j++) {
          const i = ((j % 997) + 997) % 997, x = (j * stepU + hash(i + 7) * stepU * 0.55 - off) * k, wide = V.W > V.H;
          const len = V.H * (wide ? 0.12 + hash(i + 21) * 0.2 : 0.17 + hash(i + 21) * 0.15), a = mo ? Math.sin(t * 0.8 + i) * 0.035 : 0;
          const flake = hash(i + 60) < 0.32, s = flake ? P.flake : P[BALLS[i % 4] + '_far'], z = 0.8 + hash(i + 90) * 0.4;
          ctx.save(); ctx.translate(x, -6); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, len + 4); ctx.stroke(); ctx.drawImage(s.c, -s.w * k * z / 2, len, s.w * k * z, s.h * k * z); ctx.restore();
        }
      }
      function horse(t, mo, hy) {
        if (!mo || S.mode === 'intro' || S.mode === 'final') return;
        const q = (S.time + 14) % 27 / 9.5; if (q > 1 || S.time < 2) return;                 // раз в полминуты проезжает по гребню
        const k = V.k, span = V.W / k + 340, xs = -170 + q * span, off = S.camX * 0.24, h = P.horse, s = P.sleigh;
        const cr = function (x) { return crest(((x + off) % hill.w + hill.w) % hill.w); };
        const y1 = hy - (cr(xs) - 4) * k, y2 = hy - (cr(xs - 92) - 4) * k, b = Math.abs(Math.sin(t * 7)) * 5 * k;
        ctx.strokeStyle = 'rgba(70,42,22,.8)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo((xs - 66) * k, y2 - 15 * k); ctx.lineTo((xs + 4) * k, y1 - 38 * k - b); ctx.stroke();
        dr(s, (xs - 92 - s.w / 2) * k, y2 - s.h * k); dr(h, (xs - h.w / 2) * k, y1 - h.h * k - b);
      }
      function tower(t) {
        const T = S.tower, k = V.k, s = P.tower, x = X(T.x), y = Y(T.p.y + T.p.dip - 6); if (x - s.w * k > V.W) return;
        if (T.lit) { ctx.globalAlpha = T.lit * 0.9; dc(P.glow, X(T.x + TOWER_DX), Y(T.p.y + TOWER_TIP), (150 + (NY.motion ? Math.sin(t * 5) * 8 : 0)) * k); ctx.globalAlpha = 1; }
        dr(s, x - s.w * k / 2, y - s.h * k);
        if (T.stage < 2) return;
        const z = T.stage === 2 ? 1 + T.t : 1.75 + Math.max(0, 0.5 - T.t) * 1.4, q = P.star, sxx = X(T.stage === 2 ? T.fx : T.x + TOWER_DX), syy = Y(T.stage === 2 ? T.fy : T.p.y + TOWER_TIP);
        T.draw = [sxx, syy, z, q];
      }
      function goat(t, mo) {
        const k = V.k, x = X(g.x); let n, rot = 0, bob = 0;
        if (g.joy) { n = 'goat_joy'; rot = mo ? Math.sin(t * 9) * 0.05 : 0; }
        else if (g.mode === 'dizzy') { n = 'run_dizzy'; rot = mo ? Math.sin(t * 5.2) * 0.055 : 0; }
        else if (g.mode === 'toss') { n = 'run_1'; rot = Math.min(1, g.mt) * TAU; }
        else if (g.ground) {
          const f = g.phase % 1; n = GALLOP[Math.min(2, Math.floor(f * 3))];
          bob = Math.max(0, Math.sin((f - 0.2) * TAU)) * 6.5; rot = Math.sin((f - 0.32) * TAU) * -0.035;
          if (!mo && S.mode === 'intro') { n = 'run_1'; bob = 0; rot = 0; }
        } else if (g.flip > 0) { n = 'run_1'; rot = smooth(1 - g.flip) * TAU; }
        else { const q = g.vy / ph.v0; n = q > 0.2 ? 'run_jump' : q > -0.3 ? 'run_2' : 'run_fall'; rot = q > 0.2 ? 0.1 - q * 0.12 : q > -0.3 ? -q * 0.35 : clamp(-q - 0.3, 0, 1) * 0.1; }
        const s = P[n], yy = 1 + g.sq, xx = 1 - g.sq * 0.72;
        // тень на снегу
        const p = g.plat || under(g.x);
        if (p && g.y > p.y - 4) { const h = clamp((g.y - p.y) / 220, 0, 1), w = (n === 'run_dizzy' || g.joy ? 40 : 52) * (1 - h * 0.45); ctx.globalAlpha = 1 - h * 0.75; ctx.drawImage(P.shade.c, x - w * k, Y(p.y + p.dip) - 6 * k, w * 2 * k, 15 * k); ctx.globalAlpha = 1; }
        if (g.mode === 'dizzy') orbit(x, t, mo, false);
        if (g.inv > 0 && S.mode === 'play') ctx.globalAlpha = 0.76 + 0.24 * Math.cos(g.inv * 22);
        ctx.save(); ctx.translate(x, Y(g.y + s.up * yy + bob + (g.plat ? g.plat.dip : 0))); ctx.rotate(rot); ctx.scale(xx, yy);
        ctx.drawImage(s.c, -s.ax * k, -s.ay * k, s.w * k, s.h * k); ctx.restore(); ctx.globalAlpha = 1;
        if (g.mode === 'dizzy') orbit(x, t, mo, true);
        if (S.tower && S.tower.draw) { const d = S.tower.draw, q = d[3]; dc(P.glow, d[0], d[1], 40 * d[2] * k); ctx.drawImage(q.c, d[0] - q.w * d[2] * k / 2, d[1] - q.h * d[2] * k / 2, q.w * d[2] * k, q.h * d[2] * k); }
      }
      function orbit(x, t, mo, front) {
        for (let i = 0; i < 4; i++) { const a = (mo ? t * 4.4 : 0) + i * TAU / 4, f = Math.sin(a) > 0; if (f !== front) continue; const z = 0.85 + Math.sin(a) * 0.3, q = P.mini; ctx.drawImage(q.c, x + (4 + Math.cos(a) * 40) * V.k - q.w * z * V.k / 2, Y(g.y + 88 - Math.sin(a) * 9) - q.h * z * V.k / 2, q.w * z * V.k, q.h * z * V.k); }
      }
      function particles() {
        const k = V.k;
        for (let i = 0; i < parts.length; i++) {
          const p = parts[i]; if (p.life <= 0) continue; const q = p.life / p.max;
          if (p.k === 3) { const e = 1 - q, b = hudAt, m = e * e, s = P.star, z = lerp(1, 26 / (s.w * k), m); const xx = lerp(p.sx, b[0], m) - Math.sin(e * Math.PI) * 34, yy = lerp(p.sy, b[1], m); ctx.globalAlpha = 1; ctx.drawImage(s.c, xx - s.w * k * z / 2, yy - s.h * k * z / 2, s.w * k * z, s.h * k * z); continue; }
          const x = X(p.x), y = Y(p.y); if (x < -60 || x > V.W + 60 || y > V.H + 40) continue;
          if (p.k === 0) { ctx.globalAlpha = q * 0.85; dc(P.puff, x, y, p.r * k * (1.7 - q * 0.8)); }
          else if (p.k === 1) { ctx.globalAlpha = Math.min(1, q * 2); dc(P.clump, x, y, p.r * k); }
          else if (p.k === 2) { ctx.globalAlpha = Math.min(1, q * 1.8); dc(P.spark, x, y, p.r * k * (0.35 + 0.65 * q)); }
          else { ctx.globalAlpha = q * 0.8; dc(P.soot, x, y, p.r * k * (1.6 - q * 0.8)); }
        }
        ctx.globalAlpha = 1;
      }
      function snowfall(dt, t) {
        const W = V.W, H = V.H, v = S.paused || g.mode === 'dizzy' ? 0 : S.speed * V.k, n = lite ? flakes.length >> 1 : flakes.length, sp = [26, 46, 82], px = [0.1, 0.32, 0.9], d = S.paused ? 0 : dt;
        for (let i = 0; i < n; i++) {
          const f = flakes[i], z = f.z; f.y += sp[z] * d; f.x -= (v * px[z] + 6 + Math.sin(t * 0.9 + f.s) * 12) * d;
          if (f.y > H + 10) { f.y = -10; f.x = Math.random() * W * 1.2; } if (f.x < -12) f.x += W + 24; else if (f.x > W * 1.25) f.x -= W + 20;
          const s = P.dot[z]; ctx.drawImage(s.c, f.x - s.r, f.y - s.r, s.r * 2, s.r * 2);
        }
      }
      let hudAt = [40, 40];
      function hudPlace() { const a = icStar.getBoundingClientRect(), b = cv.getBoundingClientRect(); if (a.width) hudAt = [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2]; }

      /* ================= цикл ================= */
      let acc = 0;
      function advance(dt) {                                               // шаг мира без рисования: им пользуется и проверка
        acc += dt; let n = 0;
        while (acc >= STEP && n++ < 12) { step(STEP); acc -= STEP; }
        if (acc > STEP * 4) acc = 0;
        if (g.flip > 0) g.flip = Math.max(0, g.flip - dt / (0.46 * V.tf));
        stepParts(dt); trim(); ensure();
        if (S.mode === 'play') hudSync();
      }
      function frame(dt) {
        if (!ready) return;
        if (!S.paused) {
          S.slow = Math.min(1, S.slow + dt / 0.9);
          const still = S.mode === 'intro' && !NY.motion;
          if (S.fin) { S.t += dt; stepParts(dt); g.sv += (-420 * g.sq - 21 * g.sv) * dt; g.sq += g.sv * dt; if (g.y > (g.plat ? g.plat.y : g.y)) { fly(g, dt); } if (S.tower && g.y < S.tower.p.y) { g.y = S.tower.p.y; g.vy = 0; } }
          else if (!still) advance(dt * S.slow);
          hints();
          if (dt > 0.024) heavy += dt; else heavy = Math.max(0, heavy - dt * 1.5); if (heavy > 2.2) lite = true;     // слабый телефон – меньше украшений
        }
        draw(S.paused ? 0 : dt);
      }

      /* ---------- пауза ---------- */
      let elPause = null;
      function pause() {
        if (S.paused || (S.mode !== 'play' && S.mode !== 'count' && S.mode !== 'final')) return;
        S.paused = true; g.held = false;
        const b = NY.el('button.btn.btn--main', { type: 'button', text: 'Continue', onclick: resume });
        elPause = NY.el('div.kryshi-over', { role: 'dialog', 'aria-label': 'Paused' }, NY.el('div.panel.kryshi-pause', null, NY.el('h2', { text: 'Paused' }), NY.el('p', { text: 'The Goat froze on the ridge and is pretending it was all planned' }), b));
        root.append(elPause); b.focus({ preventScroll: true });
      }
      function resume() {
        if (!S.paused) return; if (elPause) elPause.remove(); elPause = null;
        S.paused = false; S.slow = 0.2; NY.audio.play('pop'); cv.focus({ preventScroll: true });
      }

      /* ---------- поворот и смена размера ---------- */
      let rebuildT = 0;
      function onsize(W, H) {
        const had = V.W, turned = had && (W > H) !== (had > V.H), changed = measure(W, H);
        if (!ready) return;
        S.camX = g.x - V.anchor / V.k + S.lead; hudPlace();
        if (turned) pause();
        if (changed) reworld();
        clearTimeout(rebuildT);
        if (turned || Math.abs(V.k / builtK - 1) > 0.5) build(); else rebuildT = setTimeout(function () { if (alive) { build(); hudPlace(); if (S.paused) draw(0); } }, 160);
        draw(0);
      }
      // скорость зависит от ширины экрана: после поворота впереди строим крыши заново, под новую скорость
      function reworld() {
        if (S.mode === 'over' || S.mode === 'final' || S.fin) return;
        if (S.mode === 'intro') { ensure(); return; }
        let p = g.plat || under(g.x);
        if (!p) { p = plats.find(function (q) { return q.x0 > g.x; }) || plats[plats.length - 1]; g.x = p.x0 + 60; }
        if (g.mode === 'toss') { g.tx = clamp(g.tx, p.x0 + 40, p.x1 - 24); g.ty = p.y; }
        const i = plats.indexOf(p); plats.length = i + 1;
        const calm = S.mode === 'count' || S.time < CALM - 1;
        const keep = g.x + V.vmax * 0.2; obs = obs.filter(function (o) { return o.x < keep; }); gifts = [];
        sts = calm ? sts.filter(function (s) { return s.x < p.x1; }) : sts.filter(function (s) { return s.x < g.x; });
        if (calm) S.calmTo = Math.max(p.x1, g.x + speedAt(0) * (CALM - S.time));
        grow(p, g.x + V.vmax * 1.5);
        S.speed = Math.min(S.speed, speedAt(S.time)); S.camX = g.x - V.anchor / V.k; ensure();
      }

      /* ================= карточка перед стартом ================= */
      let elCard = null, early = false;
      function card() {
        const best = NY.store.get('best_kryshi', null);
        const go = NY.el('button.btn.btn--main', { type: 'button', text: 'Let’s run' });
        const jumpPic = function (cls, n, label) {
          const q = []; for (let i = 0; i < n; i++) q.push(NY.pic('star', { style: { '--i': i / (n - 1) } }));
          return NY.el('div.kryshi-jump', { class: cls }, NY.el('div.kryshi-arc', { 'aria-hidden': 'true' }, q, NY.pic('run_jump', { class: 'kryshi-g' })), NY.el('p', { html: label }));
        };
        elCard = NY.el('div.kryshi-over.kryshi-intro', null,
          NY.el('div.panel.kryshi-card', null,
            NY.el('h2', { html: 'Rooftop Star&nbsp;Run' }),
            NY.el('div.kryshi-how', null, jumpPic('is-low', 4, 'Press to jump'), jumpPic('is-high', 6, 'Hold longer to jump higher')),
            NY.el('p.kryshi-small', { html: 'You have one minute and&nbsp;three bells. Jump over the chimneys and&nbsp;baubles; to reach the presents, jump again in&nbsp;the&nbsp;air.' }),
            NY.el('div.kryshi-go', null, go, best != null && NY.el('span.kryshi-best', null, NY.pic('star'), 'Your best: ' + best))));
        elCard.addEventListener('click', function (e) { e.preventDefault(); if (S.mode !== 'intro' || !elCard) return; if (!ready) { early = true; go.textContent = 'Sweeping the rooftops'; return; } NY.audio.play('pop'); const c = elCard; elCard = null; c.classList.add('is-off'); setTimeout(function () { c.remove(); }, 320); begin(); });
        root.append(elCard);
        requestAnimationFrame(function () { if (alive && elCard) go.focus({ preventScroll: true }); });
      }

      /* ================= ввод ================= */
      const ids = new Set();
      function pdown(e) { if (e.button > 0) return; e.preventDefault(); ids.add(e.pointerId); if (S.paused || !ready) return; const b = cv.getBoundingClientRect(); if (S.mode === 'play' || S.mode === 'count') { ring(e.clientX - b.left, e.clientY - b.top); press(); } }
      function pup(e) { if (ids.delete(e.pointerId) && !ids.size) release(); }
      function busy() { const a = document.activeElement; return a && a !== cv && a !== document.body && a.matches && a.matches('button,a,input,textarea,select'); }
      function kdown(e) {
        if (e.code === 'KeyP') { S.paused ? resume() : pause(); return; }
        if (e.code !== 'Space' && e.code !== 'ArrowUp' && e.code !== 'KeyW') return;
        if ((e.code === 'Space' && busy()) || S.paused || (S.mode !== 'play' && S.mode !== 'count' && S.mode !== 'final')) return;
        e.preventDefault(); if (!e.repeat) press();
      }
      function kup(e) { if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') release(); }
      function vis() { if (document.hidden) pause(); }
      function blur() { ids.clear(); release(); pause(); }
      function no(e) { e.preventDefault(); }
      cv.addEventListener('pointerdown', pdown); addEventListener('pointerup', pup); addEventListener('pointercancel', pup);
      cv.addEventListener('contextmenu', no); cv.addEventListener('touchstart', no, { passive: false });
      addEventListener('keydown', kdown); addEventListener('keyup', kup); addEventListener('blur', blur);
      document.addEventListener('visibilitychange', vis);

      /* ================= запуск ================= */
      view = NY.canvas(cv, onsize); ctx = view.ctx; if (!V.W) measure(root.clientWidth || innerWidth, root.clientHeight || innerHeight);
      card(); buildSky();
      const font = document.fonts && document.fonts.load ? document.fonts.load('400 40px Oranienbaum', 'Arc').catch(nothing) : null;
      const intro = new Promise(function (ok) { setTimeout(ok, NY.motion ? 540 : 0); });    // экран занятия въезжает увеличенным: размеры меряем после
      Promise.all([NY.load(NAMES), font, intro]).then(function (r) {
        if (!alive) return; img = r[0];
        return Promise.all(NAMES.map(function (n) { return img[n].decode ? img[n].decode().catch(nothing) : null; }));
      }).then(function () { return alive ? refit() : null; }).then(function () {
        if (!alive) return;
        buildSlow(function () { reset(); hudPlace(); ready = true; root.classList.add('kryshi-ready'); stopLoop = NY.loop(frame); if (early && elCard) elCard.click(); });
      });
      // если холст измерен во время въезда, заставить наблюдателя перемерить
      function refit() {
        if (Math.abs(cv.clientWidth - V.W) < 0.6) return null;
        return new Promise(function (ok) { cv.style.width = 'calc(100% - 1px)'; requestAnimationFrame(function () { requestAnimationFrame(function () { cv.style.width = ''; requestAnimationFrame(function () { requestAnimationFrame(ok); }); }); }); });
      }

      // служебный доступ для проверки проходимости (бот в шагах SP/test/kryshi)
      root._game = {
        S: S, g: g, V: V, press: press, release: release, begin: begin, reset: reset, advance: advance, pause: pause, resume: resume, frame: draw, build: build,
        world: function () { return { plats: plats, obs: obs, sts: sts, gifts: gifts }; },
        speedAt: speedAt, slack: slack, stop: function () { if (stopLoop) { stopLoop(); stopLoop = null; } }, play: function () { if (!stopLoop) stopLoop = NY.loop(frame); }
      };

      return function () {
        alive = false; if (stopLoop) stopLoop(); thaw(); if (view) view.stop(); clearTimeout(rebuildT);
        removeEventListener('pointerup', pup); removeEventListener('pointercancel', pup);
        removeEventListener('keydown', kdown); removeEventListener('keyup', kup); removeEventListener('blur', blur);
        document.removeEventListener('visibilitychange', vis);
        for (const n in P) delete P[n]; far = hill = null; sky.width = sky.height = 1; delete root._game;
      };
    }
  });
})();
