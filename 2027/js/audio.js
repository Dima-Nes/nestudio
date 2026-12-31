/* Звук городка: тихая музыкальная шкатулка и мягкие эффекты. Всё синтезируется в браузере, файлов нет.
   Правило звука: чистые синусы, плавное начало, один голос мелодии и редкий бас, без звона выше 3 кГц.
   NY.audio = { on, toggle(), play(name, step), music(name) }
   music: 'auto' – мелодии по очереди, 'jingle' | 'silent' | 'shchedryk' – одна по кругу, 'off' – пауза.
   Звук включён по умолчанию: пробуем сразу, как готова страница, при возврате на вкладку и при первом касании.
   Большинство браузеров разрешает звук только после касания (прокрутка им не считается), до этого on = false
   и значок показывает «выключено». Выбор гостя хранится в ny27_state: sound = false – сам звук больше не включается. */
(function () {
  'use strict';
  const NY = window.NY;
  const AC = window.AudioContext || window.webkitAudioContext;
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
  const hz = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };

  /* ---------- тембры ----------
     part: [множитель частоты, громкость, доля длительности]; damp – как быстро гаснет прошлая нота, когда звучит новая */
  const TONES = {
    a: { tempo: 1, gain: 0.10, atk: 0.02, dur: 2.2, part: [[1, 1, 1], [2, 0.09, 0.5], [3, 0.018, 0.3]], bass: 0.42, cut: 1900, wet: 0.5, damp: 0.16 },                            // шкатулка
    b: { tempo: 1, gain: 0.095, atk: 0.008, dur: 3, part: [[1, 0.8, 1], [1.0017, 0.3, 1], [2, 0.15, 0.6], [2.756, 0.05, 0.26]], bass: 0.36, cut: 2600, wet: 0.6, damp: 0.3 },     // колокольчики
    c: { tempo: 1.24, gain: 0.05, atk: 0.07, dur: 3.4, part: [[1, 1, 1], [2, 0.05, 0.6]], bass: 0.5, cut: 1300, wet: 0.85, damp: 0.34 }                                          // почти фон
  };
  const TONE = 'a';

  /* ---------- ноты ----------
     Записаны в соль мажоре и ми миноре, звучат на семь полутонов ниже (до мажор, ля минор), чтобы не звенели.
     Эффекты взяты из до-мажорной гаммы без резких соседних нот, поэтому всегда в ладу с музыкой.
     Запись: 'нота:доли', октава цифрой. Сверено с нотами из открытых источников. */
  const KEY = -7;
  const STEP = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midi(s) { const m = s.match(/^([A-G])(#?)(\d)$/); return STEP[m[1]] + (m[2] ? 1 : 0) + 12 * (+m[3] + 1); }
  function line(s) { return s.trim().split(/[\s|]+/).map(function (x) { const p = x.split(':'); return [p[0] === 'R' ? 0 : midi(p[0]), +p[1]]; }); }
  const rep = function (s, n) { return new Array(n).fill(s).join(' | '); };

  // Jingle Bells, припев (Дж. Пьерпонт, 1857; нынешний напев припева – с конца XIX века). Доля – четверть
  const JB = 'B5:1 B5:1 B5:2 | B5:1 B5:1 B5:2 | B5:1 D6:1 G5:1.5 A5:.5 | B5:4 | C6:1 C6:1 C6:1.5 C6:.5 | C6:1 B5:1 B5:1 B5:.5 B5:.5 | ';
  // «Тихая ночь» (Ф. Грубер, 1818). Доля – восьмая
  // «Щедрик» (Н. Леонтович, 1916). Доля – четверть
  const OST = 'G5:1 F#5:.5 G5:.5 E5:1';
  const SONGS = {
    jingle: {
      beat: 0.5, bar: 4, gain: 1,
      tune: line(JB + 'B5:1 A5:1 A5:1 B5:1 | A5:2 D6:2 | ' + JB + 'D6:1 D6:1 C6:1 A5:1 | G5:4'),
      chords: 'G G G G C G A D G G G G C G D G'.split(' ')
    },
    silent: {
      beat: 0.52, bar: 6, gain: 0.88,
      tune: line('D5:1.5 E5:.5 D5:1 B4:3 | D5:1.5 E5:.5 D5:1 B4:3 | A5:2 A5:1 F#5:3 | G5:2 G5:1 D5:3 | ' +
        'E5:2 E5:1 G5:1.5 F#5:.5 E5:1 | D5:1.5 E5:.5 D5:1 B4:3 | E5:2 E5:1 G5:1.5 F#5:.5 E5:1 | D5:1.5 E5:.5 D5:1 B4:3 | ' +
        'A5:2 A5:1 C6:1.5 A5:.5 F#5:1 | G5:3 B5:3 | G5:1.5 D5:.5 B4:1 D5:1.5 C5:.5 A4:1 | G4:6'),
      chords: 'G G D G C G C G D G G/D G'.split(' ')
    },
    shchedryk: {
      beat: 0.46, bar: 3, gain: 0.85,
      tune: line([rep(OST, 8), rep('B5:1 A5:.5 B5:.5 G5:1', 4),
        'E6:1 E6:.5 E6:.5 D6:.5 C6:.5 | B5:1 B5:.5 B5:.5 A5:.5 G5:.5 | A5:1 A5:.5 A5:.5 B5:.5 A5:.5 | E5:1 E5:.5 E5:.5 E5:1',
        rep('B4:.5 C#5:.5 D#5:.5 E5:.5 F#5:.5 G5:.5 | A5:.5 B5:.5 A5:1 G5:1', 2), rep(OST, 4), 'E5:3'].join(' | ')),
      // нисходящий бас хора: ми – ре – до – си, дальше опорные звуки партий
      bass: line('R:12 | E4:3 D4:3 C4:3 B3:3 | A3:3 B3:3 C4:3 B3:3 | G4:3 G4:3 F#4:3 E4:3 | B3:3 C#4:1 D#4:1 E4:1 | B3:3 C#4:1 D#4:1 E4:1 | E4:3 D4:3 C4:3 B3:3 | E4:3')
    }
  };
  const ROOT = { G: 55, C: 60, D: 62, A: 57 };                       // бас: соль малой октавы и рядом

  // мелодия → события {t, m, v, end, lead}: одна линия мелодии и бас раз в такт; end – когда ноту пора погасить
  function compile(name, tone) {
    const s = SONGS[name], T = TONES[tone], id = name + tone; if (made[id]) return made[id];
    const beat = s.beat * T.tempo, ev = [], put = function (at, m, len, v, lead) { ev.push({ t: at * beat, m: m + KEY, v: v * s.gain, end: (at + len) * beat, lead: lead }); };
    let b = 0;
    s.tune.forEach(function (n) { if (n[0]) put(b, n[0], n[1], b % s.bar === 0 ? 1 : 0.88, true); b += n[1]; });
    if (s.chords) s.chords.forEach(function (c, i) { const p = c.split('/'); p.forEach(function (x, k) { put((i + k / p.length) * s.bar, ROOT[x], s.bar / p.length, T.bass); }); });
    if (s.bass) { let q = 0; s.bass.forEach(function (n) { if (n[0]) put(q, n[0], n[1], T.bass); q += n[1]; }); }
    ev.sort(function (x, y) { return x.t - y.t; });
    return made[id] = { ev: ev, len: b * beat };
  }
  const made = {};

  /* ---------- пульт: музыка и эффекты через срез верхов, общий отзвук комнаты, страховочный ограничитель ---------- */
  function room(ctx, sec) {                            // отзвук: затухающий шум со срезанными верхами
    const n = Math.floor(ctx.sampleRate * sec), b = ctx.createBuffer(2, n, ctx.sampleRate), k = 1 - Math.exp(-2 * Math.PI * 1500 / ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const a = b.getChannelData(c); let y = 0;
      for (let i = 0; i < n; i++) { const x = i / n; y += ((Math.random() * 2 - 1) - y) * k; a[i] = y * Math.min(1, i / (ctx.sampleRate * 0.03)) * Math.pow(1 - x, 2) * Math.exp(-4.2 * x); }
    }
    return b;
  }
  function desk(ctx, tone) {
    const T = TONES[tone || TONE], d = { ctx: ctx, T: T }, g = function (v) { const n = ctx.createGain(); n.gain.value = v; return n; };
    const low = function (f) { const n = ctx.createBiquadFilter(); n.type = 'lowpass'; n.frequency.value = f; n.Q.value = 0.5; return n; };
    d.master = g(1); d.sfx = g(0.36); d.mus = g(T.gain); d.echo = g(1);
    const lim = ctx.createWaveShaper(), N = 2049, cv = new Float32Array(N), fs = low(2600), fm = low(T.cut), rv = ctx.createConvolver(), wet = g(T.wet);
    for (let i = 0; i < N; i++) { const x = i / (N - 1) * 2 - 1, a = Math.abs(x); cv[i] = (x < 0 ? -1 : 1) * (a < 0.6 ? a : 0.6 + 0.3 * Math.tanh((a - 0.6) / 0.3)); }
    lim.curve = cv;                                     // до 0,6 звук не меняется, выше 0,9 не уйдёт ни при каком нагромождении
    d.sfx.connect(fs); fs.connect(d.master); d.mus.connect(fm); fm.connect(d.master);
    rv.buffer = room(ctx, 1.9); d.echo.connect(rv); rv.connect(wet); wet.connect(d.master);
    const es = g(0.35), em = g(1); fs.connect(es); es.connect(d.echo); fm.connect(em); em.connect(d.echo);
    d.master.connect(lim); lim.connect(ctx.destination);
    const len = Math.floor(ctx.sampleRate * 0.7), nb = ctx.createBuffer(1, len, ctx.sampleRate), ch = nb.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    d.noise = nb;
    return d;
  }

  /* ---------- кирпичики ---------- */
  function env(p, t, a, v, dur) { p.setValueAtTime(0.0001, t); p.linearRampToValueAtTime(v, t + a); p.exponentialRampToValueAtTime(0.0001, t + dur); }
  // o: {f, to, v, a, dur, stop}
  function tone(d, out, t, o) {
    const s = d.ctx.createOscillator(), g = d.ctx.createGain(), e = t + o.dur;
    s.frequency.setValueAtTime(o.f, t);
    if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || o.dur));
    env(g.gain, t, o.a || 0.012, o.v, o.dur); s.connect(g); g.connect(out);
    s.start(t); s.stop(Math.min(e, o.stop || e) + 0.02);
  }
  // o: {f, to, q, type, v, a, dur}
  function hiss(d, out, t, o) {
    const s = d.ctx.createBufferSource(), b = d.ctx.createBiquadFilter(), g = d.ctx.createGain();
    s.buffer = d.noise; s.loop = true; b.type = o.type || 'bandpass'; b.Q.value = o.q || 0.8;
    b.frequency.setValueAtTime(o.f, t); if (o.to) b.frequency.exponentialRampToValueAtTime(o.to, t + o.dur * (o.at || 1)); if (o.back) b.frequency.exponentialRampToValueAtTime(o.back, t + o.dur);
    env(g.gain, t, o.a || 0.02, o.v, o.dur); s.connect(b); b.connect(g); g.connect(out);
    s.start(t, Math.random() * 0.3); s.stop(t + o.dur + 0.02);
  }
  // нота шкатулки: синус с тихими обертонами; к моменту end плавно гаснет, чтобы ноты не наслаивались
  function tine(d, out, t, m, v, dur, end) {
    const T = d.T, f = hz(m), D = (dur || T.dur) * Math.min(1.2, Math.max(0.7, 1.45 - (m - 55) / 60));     // низкие звучат дольше
    const r = d.ctx.createGain(); r.connect(out);
    if (end) { r.gain.setValueAtTime(1, end); r.gain.setTargetAtTime(0, end, T.damp); }
    T.part.forEach(function (p) { tone(d, r, t, { f: f * p[0], v: v * p[1], a: T.atk, dur: D * p[2], stop: end && end + T.damp * 7 }); });
  }

  /* ---------- эффекты: негромкие, без звона и щелчков ---------- */
  const LADDER = ['G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5', 'C6'].map(midi);
  const notes = function (d, o, t, list, v, dur) { list.forEach(function (n) { tine(d, o, t + n[1], midi(n[0]), v * (n[2] || 1), dur); }); };
  const FX = {
    pop: function (d, o, t) { tone(d, o, t, { f: 247, to: 392, glide: 0.08, v: 0.42, a: 0.014, dur: 0.17 }); },
    page: function (d, o, t) { hiss(d, o, t, { f: 700, to: 1500, q: 0.6, v: 0.48, a: 0.07, dur: 0.22 }); hiss(d, o, t + 0.13, { f: 1300, to: 600, q: 0.7, v: 0.36, a: 0.05, dur: 0.2 }); },
    bell: function (d, o, t) { notes(d, o, t, [['E5', 0], ['G5', 0.11, 0.8], ['E5', 0.26, 0.5]], 0.4, 1); },
    open: function (d, o, t) { hiss(d, o, t, { f: 400, to: 1200, q: 0.6, v: 0.1, a: 0.16, dur: 0.45 }); notes(d, o, t, [['G4', 0.05], ['C5', 0.16], ['E5', 0.27], ['G5', 0.4, 0.8]], 0.4, 1.2); },
    shutter: function (d, o, t) { hiss(d, o, t, { f: 1300, q: 0.9, v: 0.6, a: 0.008, dur: 0.07 }); hiss(d, o, t + 0.1, { f: 900, q: 0.9, v: 0.56, a: 0.01, dur: 0.09 }); },
    star: function (d, o, t, s) { tine(d, o, t, LADDER[s % LADDER.length], 0.42, 0.95); },
    jump: function (d, o, t) { tone(d, o, t, { f: 220, to: 392, glide: 0.16, v: 0.36, a: 0.025, dur: 0.24 }); },
    land: function (d, o, t) { tone(d, o, t, { f: 150, to: 88, glide: 0.1, v: 0.55, a: 0.01, dur: 0.18 }); hiss(d, o, t, { f: 420, to: 240, type: 'lowpass', v: 0.3, a: 0.015, dur: 0.16 }); },
    hit: function (d, o, t) { tone(d, o, t, { f: 196, to: 104, glide: 0.1, v: 0.5, a: 0.01, dur: 0.22 }); hiss(d, o, t, { f: 500, type: 'lowpass', v: 0.2, a: 0.01, dur: 0.1 }); },
    catch: function (d, o, t, s) { tine(d, o, t, LADDER[s % LADDER.length], 0.36, 0.5); },
    bad: function (d, o, t) { tone(d, o, t, { f: 220, to: 196, v: 0.36, a: 0.03, dur: 0.28 }); tone(d, o, t + 0.22, { f: 185, to: 139, v: 0.38, a: 0.03, dur: 0.44 }); },
    right: function (d, o, t) { notes(d, o, t, [['G4', 0], ['C5', 0.11], ['E5', 0.22]], 0.42, 1); },
    wrong: function (d, o, t) { [['D4', 0], ['B3', 0.18]].forEach(function (n) { const f = hz(midi(n[0])); tone(d, o, t + n[1], { f: f, v: 0.4, a: 0.02, dur: 0.34 }); tone(d, o, t + n[1], { f: f * 2, v: 0.08, a: 0.02, dur: 0.26 }); }); },
    flip: function (d, o, t) { hiss(d, o, t, { f: 700, to: 1500, q: 0.8, v: 0.28, a: 0.035, dur: 0.14 }); tone(d, o, t + 0.09, { f: 392, to: 330, v: 0.24, a: 0.012, dur: 0.1 }); },
    match: function (d, o, t) { notes(d, o, t, [['E5', 0], ['G5', 0.15, 0.85]], 0.4, 1.2); },
    win: function (d, o, t) { notes(d, o, t, [['G4', 0], ['C5', 0.15], ['E5', 0.3], ['G5', 0.45, 0.85], ['A5', 0.68, 0.8], ['G5', 0.9, 0.8]], 0.4, 1.3); notes(d, o, t, [['C5', 1.2], ['E5', 1.24, 0.7], ['G5', 1.28, 0.6]], 0.36, 2.4); },
    tick: function (d, o, t, s) { tone(d, o, t, { f: s % 2 ? 392 : 523, v: 0.26, a: 0.006, dur: 0.08 }); },
    whoosh: function (d, o, t) { hiss(d, o, t, { f: 260, to: 900, at: 0.45, back: 280, q: 0.7, v: 0.62, a: 0.2, dur: 0.52 }); }
  };
  const TAIL = { win: 5, open: 3, bell: 2.8, right: 2.8, match: 2.8, star: 2.6, catch: 2 };

  /* ---------- шкатулка: ноты ставятся в расписание с небольшим запасом ---------- */
  const ORDER = ['silent', 'jingle', 'shchedryk'];              // первой – самая тихая
  let ctx = null, auto = NY.store.get('sound', null) !== false;    // auto – ждём первого касания, чтобы включиться
  let D = null, want = 'auto', now = null, timer = 0, order = 0, ready = false, sleep = 0;
  const running = function () { return D && A.on && ready && !document.hidden; };
  function startSong(name, delay) {
    const g = D.ctx.createGain(); g.gain.value = 1; g.connect(D.mus);
    now = { name: name, s: compile(name, TONE), i: 0, t0: D.ctx.currentTime + (delay == null ? 0.25 : delay), g: g };
  }
  function stopSong() {
    if (!now) return;
    const g = now.g, t = D.ctx.currentTime; g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.7);
    setTimeout(function () { try { g.disconnect(); } catch (e) { /* уже снят */ } }, 1500);
    now = null;
  }
  function pump() {
    if (!running() || want === 'off') return;
    const t = D.ctx.currentTime;
    if (!now) startSong(want === 'auto' ? ORDER[order % ORDER.length] : want);
    const ev = now.s.ev;
    while (now.i < ev.length && now.t0 + ev[now.i].t < t + 0.45) {
      const e = ev[now.i++], at = now.t0 + e.t;
      if (at > t - 0.02) tine(D, now.g, Math.max(at, t), e.m, e.v, 0, now.t0 + e.end);
    }
    if (now.i >= ev.length && t > now.t0 + now.s.len + 1.6) {
      if (want === 'auto') order++;
      now.g.disconnect(); now = null; startSong(want === 'auto' ? ORDER[order % ORDER.length] : want, want === 'auto' ? 2.2 : 0.4);
    }
  }
  function fade(to, sec) {
    const p = D.master.gain, t = D.ctx.currentTime;
    if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(t); else { const v = p.value; p.cancelScheduledValues(t); p.setValueAtTime(v, t); }
    p.linearRampToValueAtTime(to, t + sec);
  }
  function wake(sec) {                                 // разбудить контекст и плавно поднять громкость
    clearTimeout(sleep); ready = true;
    const go = function () { if (!A.on || document.hidden) return; fade(1, sec || 1.4); clearInterval(timer); timer = setInterval(pump, 110); pump(); };
    const r = D.ctx.state !== 'running' && D.ctx.resume ? D.ctx.resume() : null;
    if (r && r.then) r.then(go, function () { /* дождёмся следующего касания */ }); else go();
  }
  function hush(sec) {                                 // плавно убрать громкость и усыпить контекст
    clearInterval(timer); clearTimeout(sleep); fade(0, sec); stopSong();
    sleep = setTimeout(function () { ready = false; if (D.ctx.suspend) { const p = D.ctx.suspend(); if (p && p.catch) p.catch(function () {}); } }, sec * 1000 + 120);
  }

  /* ---------- включение ---------- */
  function begin() {
    if (!D) { D = desk(ctx || (ctx = new AC())); D.master.gain.value = 0; }
    auto = false; A.on = true; unhook(); wake(0.5); NY.emit('audio', true);
  }
  const OWN = '.js-sound,.js-sound-text,.kino-snd';             // кнопки звука включают его сами
  const HOOKS = ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'], ROLL = ['wheel', 'touchmove', 'scroll'], HOW = { passive: true, capture: true };
  const roll = function () {                           // прокрутка: пробуем, только если браузер уже засчитал касание, иначе он лишь пишет замечание
    const u = navigator.userActivation; if (u && u.hasBeenActive) tryAuto();
  };
  function unhook() { HOOKS.forEach(function (n) { removeEventListener(n, tryAuto, HOW); }); ROLL.forEach(function (n) { removeEventListener(n, roll, HOW); }); }
  let own = 0;
  function tryAuto(ev) {
    if (!auto || A.on || document.hidden) return;
    if (ev && ev.target && ev.target.closest && ev.target.closest(OWN)) { own = Date.now(); return; }
    const ok = function () { if (auto && !A.on && Date.now() - own > 700 && ctx.state === 'running' && !document.hidden) { try { begin(); } catch (e) { auto = false; } } };
    try {
      if (!ctx) ctx = new AC();
      if (ctx.state === 'running') { ok(); return; }
      const p = ctx.resume(); if (p && p.then) p.then(ok, function () { /* ещё рано: ждём следующего касания */ });
    } catch (e) { auto = false; }
  }

  /* ---------- то, что видит сайт ---------- */
  const last = {}, run = {};
  function stepOf(name, step) {                        // частые повторы поднимаются по гамме, пауза – снова снизу
    const t = Date.now(), r = run[name] || (run[name] = { n: -1, t: 0 });
    if (step != null && isFinite(step)) r.n = Math.max(0, step | 0); else r.n = t - r.t < 1500 ? r.n + 1 : 0;
    r.t = t;
    return r.n < 8 ? r.n : 5 + (r.n - 8) % 3;          // наверху гаммы не пищим дальше, а играем три верхние ступени
  }
  const A = NY.audio = {
    on: false,
    soon: function () { return A.on || auto; },         // звук включён или включится этим же касанием
    toggle: function () {
      if (!AC) return A.on;
      try {
        if (!A.on) begin(); else { auto = false; A.on = false; hush(0.35); NY.emit('audio', false); }
        NY.store.set('sound', A.on);
      } catch (e) { A.on = false; NY.emit('audio', false); }
      return A.on;
    },
    play: function (name, step) {
      if (!running() || !FX[name]) return;
      const t = Date.now(); if (t - (last[name] || 0) < 40) return; last[name] = t;
      try { FX[name](D, D.sfx, D.ctx.currentTime + 0.005, name === 'star' || name === 'catch' || name === 'tick' ? stepOf(name, step) : 0); } catch (e) { /* звук не должен ронять игру */ }
    },
    music: function (name) {
      const n = name === 'off' || name === false ? 'off' : SONGS[name] ? name : 'auto';
      if (n === want) return;
      const keep = now && (n === now.name || n === 'auto'); want = n;
      if (n === 'auto' && now) order = Math.max(0, ORDER.indexOf(now.name));
      if (!D || keep) return;
      stopSong(); if (running()) pump();
    },
    // для проверки: отрисовать звук или мелодию без динамиков → Promise<AudioBuffer>
    _names: Object.keys(FX), _songs: SONGS, _tones: TONES, _compile: compile,
    _render: function (what, opt) {                    // opt: {tone, sec, over: [[эффект, секунда, ступень]], lead}
      opt = opt || {};
      const id = opt.tone || TONE, song = SONGS[what] && compile(what, id), sec = opt.sec || (song ? song.len + 3 : TAIL[what] || 1.4), ctx = new OAC(2, Math.ceil(sec * 44100), 44100), d = desk(ctx, id);
      if (song) song.ev.forEach(function (e) { if (e.t < (opt.till || 1e9) && (!opt.lead || e.lead)) tine(d, d.mus, e.t + 0.05, e.m, e.v, 0, e.end + 0.05); });
      (song || what === 'mix' ? opt.over || [] : [[what, 0.02, opt.step || 0]]).forEach(function (x) { FX[x[0]](d, d.sfx, x[1], x[2] || 0); });
      return ctx.startRendering();
    }
  };
  if (!AC) { auto = false; return; }
  // где браузер разрешает – сразу, не дожидаясь картинок, иначе при первом касании, щелчке или клавише в любом месте; после старта обработчики сняты
  HOOKS.forEach(function (n) { addEventListener(n, tryAuto, HOW); }); ROLL.forEach(function (n) { addEventListener(n, roll, HOW); });
  const first = function () { setTimeout(function () { tryAuto(); }, 60); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', first); else first();
  addEventListener('load', function () { setTimeout(function () { tryAuto(); }, 400); });
  document.addEventListener('visibilitychange', function () { if (auto && !A.on) { tryAuto(); return; } if (D && A.on) { if (document.hidden) hush(0.12); else wake(); } });
  addEventListener('pagehide', function () { if (D && A.on) hush(0.05); });
  addEventListener('pageshow', function (e) { if (e.persisted && D && A.on) wake(); });
  // телефон мог усыпить звук (звонок, блокировка): следующее касание его вернёт
  addEventListener('pointerdown', function () { if (D && A.on && !document.hidden && D.ctx.state !== 'running') wake(); }, { passive: true, capture: true });
})();
