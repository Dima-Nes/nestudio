(() => {
  const body = document.body;
  // the portfolio itself, or the page of one video (/v/<slug>/), where the video's own card sits above the grid
  const HOME = body.dataset.page === 'works';
  const caseCard = document.querySelector('.case-media .card');
  // theme
  const tt = document.getElementById('themeToggle'), ti = document.getElementById('themeIcon');
  // SVG, not text glyphs: ◐ and ☀ came out tiny or large depending on the phone's fonts
  const MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg>';
  const SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></svg>';
  const store = { get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } }, set(k,v){ try { localStorage.setItem(k,v); } catch(e){} } };
  function applyTheme(t){ body.classList.toggle('dark', t==='dark'); ti.innerHTML = t==='dark' ? SUN : MOON; store.set('theme', t); }
  applyTheme(store.get('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  tt.addEventListener('click', () => applyTheme(body.classList.contains('dark') ? 'light' : 'dark'));
  // header and phone bar: highlight the line of work this page belongs to (links carry data-match, a regexp of addresses)
  document.querySelectorAll('.dir-nav a[data-match], .bottom-nav a[data-match]').forEach(a => {
    if (new RegExp(a.dataset.match).test(location.pathname)) { a.setAttribute('aria-current', 'page'); a.classList.add('current'); }
  });
  // expandable answers open and close smoothly instead of jumping
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll('details').forEach(d => {
    const s = d.querySelector('summary'); if (!s) return;
    s.addEventListener('click', ev => {
      if (still.matches || !d.animate) return;
      ev.preventDefault();
      if (d._anim) return;
      const closing = d.open, from = d.offsetHeight;
      d.open = false; const shut = d.offsetHeight; d.open = true; const full = d.offsetHeight;
      d.style.overflow = 'hidden';
      d.classList.toggle('is-opening', !closing);
      d._anim = d.animate({ height: [from + 'px', (closing ? shut : full) + 'px'] }, { duration: closing ? 260 : 340, easing: 'cubic-bezier(.2,.7,.2,1)' });
      d._anim.onfinish = d._anim.oncancel = () => { d.open = !closing; d.style.overflow = ''; d.classList.remove('is-opening'); d._anim = null; };
    });
  });
  document.querySelectorAll('[data-current-year]').forEach(e => e.textContent = new Date().getFullYear());

  // image fallbacks (YouTube maxres/oar -> hq; failed -> gradient placeholder)
  document.querySelectorAll('.cardimage img').forEach(img => {
    const fail = () => {
      const fb = img.dataset.fallback;
      if (img.hasAttribute('srcset')) { img.removeAttribute('srcset'); return; }   // the light copy failed: try the full src first
      if (fb && img.src !== fb) { img.src = fb; img.dataset.fallback = ''; return; }
      img.classList.add('broken');
    };
    img.addEventListener('error', fail);
    // YouTube returns a tiny 120x90 grey image instead of 404 for some missing sizes
    img.addEventListener('load', () => { if (img.naturalWidth && img.naturalWidth <= 120) fail(); });
  });

  // masonry
  const works = document.getElementById('works') || document.createElement('section');   // pages without a grid (/uslugi/, /sayty/)
  const cards = Array.from(works.querySelectorAll('.card'));
  let filter = 'all', lastCols = 0;
  const colsFor = () => innerWidth <= 330 ? 1 : innerWidth <= 760 ? 2 : innerWidth <= 1100 ? 3 : 4;
  function visible(){ return cards.filter(c => filter === 'all' || c.dataset.cats.split(' ').includes(filter)); }
  function render(animate){
    const n = colsFor(); lastCols = n;
    works.style.setProperty('--cols', n);
    works.innerHTML = '';
    const cols = Array.from({length:n}, () => { const d = document.createElement('div'); d.className = 'masonry-col'; works.appendChild(d); return d; });
    const h = new Array(n).fill(0);
    const w = cols[0].clientWidth || 300;   // the columns are equal (minmax(0,1fr)): one measurement instead of a layout after every card
    visible().forEach((c, i) => {
      let k = 0; for (let j = 1; j < n; j++) if (h[j] < h[k] - 1) k = j;
      cols[k].appendChild(c);
      const ar = getComputedStyle(c.querySelector('.cardimage')).aspectRatio.split('/').map(Number);
      h[k] += w * (ar[1] || 1) / (ar[0] || 1) + 60;
      c.classList.remove('is-visible');
      if (animate) { c.style.transitionDelay = (Math.min(i, 12) * 0.03) + 's'; requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add('is-visible'))); }
      else c.classList.add('is-visible');
    });
  }
  const fbox = document.getElementById('filters');
  if (fbox) fbox.addEventListener('click', e => {
    const b = e.target.closest('.filter-btn'); if (!b || b.tagName === 'A') return;
    fbox.querySelectorAll('button.filter-btn').forEach(x => { x.classList.toggle('active', x === b); x.setAttribute('aria-pressed', x === b); });
    filter = b.dataset.filter; render(true);
    const top = works.getBoundingClientRect().top + scrollY - 140;
    if (scrollY > top) scrollTo({ top, behavior: 'smooth' });
  });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (colsFor() !== lastCols) render(false); }, 120); });
  render(false);

  // ---------- modal + minimal player ----------
  const modal = document.getElementById('vmodal'), frame = document.getElementById('vframe'), box = modal.querySelector('.vbox'), info = modal.querySelector('.vinfo');
  const mt = document.getElementById('vtitle'), md = document.getElementById('vdesc'), mm = document.getElementById('vmeta');
  let current = null, player = null, ratio = 16 / 9, tick = null;
  const PLAY = '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg>';
  const ONLINE = location.protocol !== 'file:';

  function fit(){
    const mobile = innerWidth <= 760, short = innerHeight < 520;
    const W = innerWidth - (mobile ? 24 : 160);
    const room = innerHeight - (short ? 66 : 72);   // the modal's top and bottom padding
    // the caption (title, description, share) keeps its real height and the video gets the rest, so nothing scrolls;
    // its height depends on its width, so measure twice
    let w = Math.min(W, room * ratio);
    for (let i = 0; i < 2; i++) {
      info.style.width = Math.round(Math.max(w, Math.min(W, 520))) + 'px';
      w = Math.min(W, (room - (short ? 0 : info.offsetHeight + 14)) * ratio); if (w < 160) w = Math.min(W, 160);
    }
    frame.style.width = Math.round(w) + 'px'; frame.style.height = Math.round(w / ratio) + 'px';
    info.style.width = Math.round(Math.max(w, Math.min(W, 520))) + 'px';
    frame.style.setProperty('--pfs-w', innerWidth + 'px'); frame.style.setProperty('--pfs-h', innerHeight + 'px');
  }
  addEventListener('resize', () => { if (current) fit(); });

  // state: 'loading' (spinner) | 'playing' | 'paused' (play button); 'started' hides the cover once the first frame is shown
  let counted = null;
  function setState(s){
    frame.dataset.state = s;
    if (s !== 'playing') return;
    frame.classList.add('started');
    if (current && counted !== current) { counted = current; if (window.nsTrack) nsTrack('video_play', { video: current.dataset.slug || '' }); }
  }

  function ui(poster){
    frame.innerHTML = (poster ? '<img class="pl-cover" src="' + poster + '" alt="">' : '') +
      '<div class="pl-tap"></div><span class="pl-spin"></span><button class="pl-play" type="button" aria-label="Воспроизвести">' + PLAY + '</button>' +
      '<div class="pl-bar"><div class="pl-track"><div class="pl-fill"></div></div></div>' +
      '<button class="pl-fs" type="button" aria-label="Во весь экран">' +
        '<svg class="fs-on" viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>' +
        '<svg class="fs-off" viewBox="0 0 24 24"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg></button>';
    frame.querySelector('.pl-fs').onclick = toggleFs;
    const bar = frame.querySelector('.pl-bar'), fill = frame.querySelector('.pl-fill');
    frame.querySelector('.pl-tap').onclick = () => { if (!player) return; const s = frame.dataset.state; if (s === 'playing') player.pause(); else if (s === 'paused') player.play(); };
    frame.querySelector('.pl-play').onclick = () => player && player.play();
    const seek = e => { if (!player) return; const r = bar.getBoundingClientRect(); const turned = frame.classList.contains('pfs-land') && innerHeight > innerWidth; const x = Math.min(1, Math.max(0, turned ? (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width)); const d = player.dur(); if (d) { player.seek(x * d); fill.style.width = (x * 100) + '%'; } };
    bar.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); bar.classList.add('drag'); try { bar.setPointerCapture(e.pointerId); } catch(_){} seek(e); });
    bar.addEventListener('pointermove', e => { if (bar.classList.contains('drag')) seek(e); });
    const up = () => bar.classList.remove('drag');
    bar.addEventListener('pointerup', up); bar.addEventListener('pointercancel', up);
    clearInterval(tick);
    tick = setInterval(() => { if (!player || bar.classList.contains('drag')) return; const d = player.dur(); fill.style.width = d ? Math.min(100, player.time() / d * 100) + '%' : '0'; }, 250);
    setState('loading');
  }
  function setRatio(w, h){ if (w && h && Math.abs(w / h - ratio) > 0.02) { ratio = w / h; fit(); } frame.classList.toggle('pfs-land', frame.classList.contains('pfs') && ratio > 1); }

  // ---- fullscreen: the whole frame with our controls where the browser allows it, iPhone's own player for our <video> ----
  const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
  const fsApi = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  // Android browsers cover the screen with a "full screen" banner for the real Fullscreen API, and a page cannot turn it off.
  // So phones get the frame stretched over the whole page instead; a horizontal video lies sideways while the phone is held upright.
  let pfs = false;
  function phoneFs(on, fromHistory){
    if (on === pfs) return;
    pfs = on;
    frame.classList.toggle('pfs', on); frame.classList.toggle('pfs-land', on && ratio > 1); fit();
    const b = frame.querySelector('.pl-fs'); if (b) b.setAttribute('aria-label', on ? 'Свернуть' : 'Во весь экран');
    if (fromHistory) return;
    // the phone's back button leaves fullscreen instead of the page
    if (on) history.pushState({ pfs: 1 }, ''); else if (history.state && history.state.pfs) history.back();
  }
  addEventListener('popstate', () => { if (pfs) phoneFs(false, true); });
  function toggleFs(){
    if (isPhone() && fsApi()) { phoneFs(!pfs); return; }
    if (fsEl()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    const req = frame.requestFullscreen || frame.webkitRequestFullscreen;
    if (req && fsApi()) {
      // phones: a horizontal video turns sideways by itself
      Promise.resolve(req.call(frame)).then(() => { if (ratio > 1 && screen.orientation && screen.orientation.lock) return screen.orientation.lock('landscape'); }).catch(() => {});
      return;
    }
    const v = frame.querySelector('video');
    if (v && v.webkitEnterFullscreen) { try { v.webkitEnterFullscreen(); } catch(_){} }
  }
  const fsChange = () => {
    const b = frame.querySelector('.pl-fs'); if (b) b.setAttribute('aria-label', fsEl() ? 'Свернуть' : 'Во весь экран');
    if (!fsEl() && screen.orientation && screen.orientation.unlock) try { screen.orientation.unlock(); } catch(_){}
  };
  document.addEventListener('fullscreenchange', fsChange); document.addEventListener('webkitfullscreenchange', fsChange);

  // phones and slow or data-saving connections get the lighter 720p copy when a video has one
  function fileFor(card){
    const c = navigator.connection || {};
    const light = isPhone() || c.saveData || /(^|-)[23]g$/.test(c.effectiveType || '');
    return (light && card.dataset.fileM) || card.dataset.file;
  }

  // ---- own <video>: Google Drive stream or local file ----
  function htmlVideo(src, onFail){
    const v = document.createElement('video');
    v.playsInline = true; v.preload = 'auto'; v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    let wantPlay = true, failed = false;
    v.addEventListener('loadedmetadata', () => setRatio(v.videoWidth, v.videoHeight));
    v.addEventListener('playing', () => setState('playing'));
    v.addEventListener('waiting', () => { if (wantPlay) setState('loading'); });
    v.addEventListener('pause', () => { if (!v.ended && !wantPlay) setState('paused'); });
    v.addEventListener('ended', () => { wantPlay = false; setState('paused'); });
    v.addEventListener('error', () => { if (failed) return; failed = true; clearTimeout(stall); onFail('error', v.error ? v.error.code : 0); });
    // a host that answers but never delivers (throttled networks) gets the same fallback; a slow one that keeps sending data is left alone
    let stall = null;
    const watch = () => { clearTimeout(stall); stall = setTimeout(() => { if (!failed && v.readyState < 2) { failed = true; onFail('stall', 0); } }, isPhone() ? 15000 : 10000); };
    watch();
    v.addEventListener('progress', () => { if (v.readyState < 2) watch(); });
    v.addEventListener('loadedmetadata', () => { if (v.readyState < 2) watch(); });
    v.addEventListener('loadeddata', () => clearTimeout(stall));
    v.src = src;
    frame.prepend(v);
    const p = {
      play(){ wantPlay = true; if (v.ended) v.currentTime = 0; setState('loading');
        const r = v.play(); if (r && r.catch) r.catch(err => { if (err && err.name === 'AbortError') return; wantPlay = false; setState('paused'); }); },
      pause(){ wantPlay = false; v.pause(); setState('paused'); },
      time(){ return v.currentTime || 0; }, dur(){ return isFinite(v.duration) ? v.duration : 0; },
      seek(t){ v.currentTime = t; },
      destroy(){ wantPlay = false; failed = true; clearTimeout(stall); v.pause(); v.removeAttribute('src'); try { v.load(); } catch(_){} } };
    return p;
  }

  // ---- YouTube through the IFrame API, our controls on top ----
  let ytReady = null;
  function loadYT(){
    if (ytReady) return ytReady;
    ytReady = new Promise(res => {
      if (window.YT && YT.Player) return res();
      const prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { prev && prev(); res(); };
      const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s);
    });
    return ytReady;
  }
  // warm up before the first click, so it starts playback at once – but after the page itself has loaded:
  // when the browser is idle, or as soon as the pointer or a finger reaches a YouTube card
  if (ONLINE && document.querySelector('.card[data-src="yt"]')) {
    const warm = e => { if (!e || (e.target.closest && e.target.closest('.card[data-src="yt"]'))) loadYT(); };
    ['pointerover', 'touchstart', 'focusin'].forEach(t => addEventListener(t, warm, { passive: true }));
    const idle = () => (window.requestIdleCallback || (f => setTimeout(f, 1500)))(() => loadYT(), { timeout: 4000 });
    if (document.readyState === 'complete') idle(); else addEventListener('load', idle, { once: true });
  }

  function ytVideo(id, start){
    const host = document.createElement('div'); host.className = 'yt-host'; const inner = document.createElement('div'); host.appendChild(inner); frame.prepend(host);
    let yp = null, alive = true, wantPlay = true, guard = null;
    const create = () => {
      if (!alive) return;
      yp = new YT.Player(inner, { videoId: id, width: '100%', height: '100%', host: 'https://www.youtube-nocookie.com',   // privacy-enhanced mode: no YouTube cookies before a play
        playerVars: { autoplay: 1, start: Math.floor(start || 0), controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3, modestbranding: 1, rel: 0, playsinline: 1, origin: location.origin },
        events: {
          onReady: e => { if (wantPlay) e.target.playVideo(); armGuard(); },
          onStateChange: e => { const st = e.data;
            if (st === 1) { frame.classList.remove('passthru'); setState('playing'); }
            else if (st === 3) { if (wantPlay) setState('loading'); }
            else if (st === 2 || st === 0) { if (st === 0) wantPlay = false; if (!wantPlay || st === 0) setState('paused'); }
          } } });
    };
    // browser refused to start with sound (mostly iPhone): let the next tap reach YouTube itself, it always starts from a real tap
    const armGuard = () => { clearTimeout(guard); guard = setTimeout(() => { if (alive && yp && yp.getPlayerState && yp.getPlayerState() !== 1) { frame.classList.add('passthru'); setState('paused'); } }, 2500); };
    if (window.YT && YT.Player) create(); else loadYT().then(create);
    const p = {
      play(){ wantPlay = true; setState('loading'); if (yp && yp.playVideo) { yp.playVideo(); armGuard(); } },
      pause(){ wantPlay = false; if (yp && yp.pauseVideo) yp.pauseVideo(); setState('paused'); },
      time(){ return yp && yp.getCurrentTime ? yp.getCurrentTime() : 0; }, dur(){ return yp && yp.getDuration ? yp.getDuration() : 0; },
      seek(t){ if (yp && yp.seekTo) yp.seekTo(t, true); },
      destroy(){ alive = false; clearTimeout(guard); try { yp && yp.destroy(); } catch(_){} } };
    return p;
  }

  function stop(){ if (pfs) phoneFs(false); if (player) { player.destroy(); player = null; } clearInterval(tick); frame.innerHTML = ''; frame.className = 'vframe'; delete frame.dataset.state; }

  function coverOf(card, big){
    const img = card.querySelector('img');
    if (!img || img.classList.contains('broken')) return '';
    let s = img.getAttribute('src') || '';
    if (big && s.endsWith('-card.webp')) s = s.slice(0, -10) + '.webp';
    if (big && s.includes('drive.google.com/thumbnail')) s = s.replace(/sz=w\d+/, 'sz=w1280');
    return s;
  }

  // start: seconds to play from (a frame of the case study, or ?t= in a link)
  function open(card, start){
    stop();
    current = card; counted = null;
    const id = card.dataset.id, src = card.dataset.src, vert = card.dataset.vertical === '1';
    ratio = vert ? 9 / 16 : 16 / 9;
    mt.textContent = card.dataset.title;
    md.textContent = card.dataset.long;
    mm.textContent = card.dataset.tag + ' · ' + card.dataset.date;
    if (HOME && card.dataset.slug) history.replaceState(null, '', '?v=' + card.dataset.slug);
    if (!modal.classList.contains('open')) { modal.classList.add('open'); document.documentElement.style.overflow = 'hidden'; }
    fit();
    const poster = coverOf(card, true);
    if (src === 'yt' && !ONLINE) {
      frame.innerHTML = '<a class="vlocal" href="https://www.youtube.com/watch?v=' + id + '" target="_blank" rel="noopener">' +
        (poster ? '<img src="' + poster + '" alt="">' : '') + '<span class="play">' + PLAY + '</span><span class="vlocal-note">Смотреть на YouTube ↗</span></a>';
      return;
    }
    if (src !== 'gd') ui(poster);
    if (src === 'yt') { player = ytVideo(id, start); frame.classList.toggle('can-fs', fsApi()); return; }
    // Google Drive does not let other sites stream its files directly, so its own player is used here
    // (on phones only a shared link gets here, the grid opens Drive in a new tab)
    if (src === 'gd') { driveFallback(id, poster); return; }
    // 'cdn': our copy on media.nestudio.by, the Drive original (data-id) is the fallback
    // a file the phone cannot play: the other quality first, then Google Drive, then a message with the error code
    const first = fileFor(card), other = first === card.dataset.file ? card.dataset.fileM : card.dataset.file;
    const load = (file, retry) => {
      player = htmlVideo(file + (start ? '#t=' + start : ''), (kind, code) => {
        if (current !== card) return;
        if (kind === 'error' && retry) { player.destroy(); frame.querySelector('video').remove(); load(retry); return; }
        if (src === 'cdn') { driveFallback(id, poster); return; }
        fail(card, kind === 'stall' ? 'сеть' : code);
      });
      frame.classList.add('can-fs');
      player.play();   // called inside the click, so the browser allows sound
    };
    load(first, other && other !== first ? other : null);
  }
  function fail(card, code){
    setState('paused'); frame.classList.add('failed');
    const m = document.createElement('div'); m.className = 'pl-msg';
    m.innerHTML = '<p>Видео не загрузилось</p><button type="button">Повторить</button><small>код: ' + code + '</small>';
    m.querySelector('button').onclick = () => open(card);
    frame.appendChild(m);
  }
  function driveFallback(id, poster){
    stop();
    if (isPhone()) {   // no click here any more, so a new tab can only be opened by the viewer's own tap
      frame.innerHTML = '<a class="vlocal" href="https://drive.google.com/file/d/' + id + '/view" target="_blank" rel="noopener">' +
        (poster ? '<img src="' + poster + '" alt="">' : '') + '<span class="play">' + PLAY + '</span><span class="vlocal-note">Смотреть на Google Диске ↗</span></a>';
      return;
    }
    frame.innerHTML = '<iframe src="https://drive.google.com/file/d/' + id + '/preview" allow="autoplay; fullscreen" allowfullscreen></iframe>';
  }
  function close(){ if (fsEl()) toggleFs(); stop(); modal.classList.remove('open'); document.documentElement.style.overflow = ''; current = null; if (HOME) history.replaceState(null, '', location.pathname); }

  // ---- links to one video: nestudio.by/v/<slug>/, the video's own page (search engines, messenger previews) ----
  const shareBtn = document.getElementById('vshare'), shareLabel = shareBtn.querySelector('span');
  shareBtn.onclick = async () => {
    if (!current) return;
    const url = location.origin + '/v/' + current.dataset.slug + '/';
    if (navigator.share && isPhone()) { try { await navigator.share({ title: current.dataset.title, url }); } catch(_){} return; }
    let ok = false;
    try { await navigator.clipboard.writeText(url); ok = true; } catch(_) {
      const t = document.createElement('textarea'); t.value = url; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select();
      try { ok = document.execCommand('copy'); } catch(_){} t.remove();
    }
    shareLabel.textContent = ok ? 'Ссылка скопирована' : url;
    clearTimeout(shareBtn.t); shareBtn.t = setTimeout(() => { shareLabel.textContent = 'Поделиться'; }, 2500);
  };
  function step(d){ const v = (caseCard ? [caseCard] : []).concat(visible()).filter(c => !(c.dataset.src === 'gd' && isPhone())); const i = v.indexOf(current); if (i < 0) return; open(v[(i + d + v.length) % v.length]); }
  // phones and tablets: Drive's in-page player is unreliable there, so Drive videos open in a new tab; computers keep the modal
  const isPhone = () => matchMedia('(hover: none) and (pointer: coarse)').matches || innerWidth <= 760;
  // cards are real links to /v/<slug>/ (search engines follow them); a plain click plays the video here instead,
  // ctrl/cmd/shift/middle click still opens the page
  document.addEventListener('click', e => {
    const a = e.target.closest('.card .cardlink'); if (!a) return;
    if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const c = a.closest('.card');
    if (c.dataset.src === 'gd' && isPhone()) {
      // Google Drive videos open straight in Drive's own player (new tab), our modal is only for YouTube and local files
      window.open('https://drive.google.com/file/d/' + c.dataset.id + '/view', '_blank', 'noopener');
      return;
    }
    open(c);
  });
  modal.addEventListener('click', e => { if (e.target === modal || e.target === box) close(); });
  document.getElementById('vclose').onclick = close;
  document.getElementById('vprev').onclick = () => step(-1);
  document.getElementById('vnext').onclick = () => step(1);
  addEventListener('keydown', e => { if (!current) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1);
    if (/^[fFаА]$/.test(e.key) && frame.classList.contains('can-fs')) toggleFs();
    if (e.key === ' ' && player) { e.preventDefault(); frame.dataset.state === 'playing' ? player.pause() : player.play(); } });
  // old links /?v=<slug> still open their video on the portfolio; a video's own page opens it right away
  const linked = HOME && new URLSearchParams(location.search).get('v');
  const linkedCard = linked && [...works.querySelectorAll('.card')].find(c => c.dataset.slug === linked);
  if (linkedCard) { linkedCard.scrollIntoView({ block: 'center' }); open(linkedCard); }
  else if (linked) history.replaceState(null, '', location.pathname);
  else if (caseCard && (body.dataset.page !== 'case' || /[?&]t=\d/.test(location.search)))
    open(caseCard, +new URLSearchParams(location.search).get('t') || 0);   // a case study is read first, its video opens on a click
  // frames of a case study: a click plays the video from that moment
  document.querySelectorAll('.case-frame-play').forEach(b => b.parentElement.addEventListener('click', () => caseCard && open(caseCard, +b.dataset.t)));
  // bottom bar «Работы» on the portfolio itself: back to the top instead of reloading
  document.querySelectorAll('[data-nav="works"]').forEach(a => a.addEventListener('click', e => { if (HOME) { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); } }));
  document.querySelectorAll('[data-play]').forEach(b => b.addEventListener('click', () => caseCard && open(caseCard)));
  requestAnimationFrame(() => { body.classList.remove('is-loading'); body.classList.add('is-ready'); });

  // Tiles of the lines of work: the strip of works scrolls sideways (swipe, drag with the mouse, arrows) and drifts slowly
  // on its own while it is on screen. It is endless: a copy of the first frames follows the last one.
  // A frame opens its work; on the portfolio a video plays right here, in the player.
  document.querySelectorAll('.dir-strip').forEach(s => {
    const wrap = s.parentNode, own = s.children.length;
    if (own < 2) return;
    const need = Math.max(s.clientWidth, 1600);
    for (let i = 0, w = 0; i < own && w < need; i++) {
      const k = s.children[i].cloneNode(true);
      k.setAttribute('aria-hidden', 'true');
      s.appendChild(k);
      w += s.children[i].offsetWidth + 8;
    }
    const lap = () => s.children[own].offsetLeft - s.children[0].offsetLeft;     // the width of one full round
    const loops = () => { const h = lap(); return h > 0 && s.scrollWidth - s.clientWidth >= h; };
    const norm = x => { const h = lap(); return h > 0 ? ((x % h) + h) % h || h : x; };
    s.addEventListener('scroll', () => {
      if (!loops()) return;
      const h = lap();
      if (s.scrollLeft > h) s.scrollLeft -= h; else if (s.scrollLeft <= 0) s.scrollLeft += h;
    }, { passive: true });
    if (loops()) s.scrollLeft = lap();    // start a round in: the strip can be pulled back at once

    // slow drift: only on screen, not under the player, never with data saver; rests 5 s after any touch
    // the drift is slow and stops on hover or touch, so it runs even with «reduce motion» (Windows often sets it by itself)
    const calm = !!(navigator.connection && navigator.connection.saveData);
    let seen = false, over = false, hold = 0, acc = 0, raf = 0, last = 0;
    const rest = () => { hold = performance.now() + 5000; };
    const tick = t => {
      raf = 0;
      if (!seen || document.hidden) return;
      const dt = Math.min(64, t - (last || t)); last = t;
      if (!over && t > hold && document.documentElement.style.overflow !== 'hidden' && loops()) {
        acc += dt * .022;
        if (acc >= 1) { const d = acc | 0; acc -= d; s.scrollLeft += d; }
      }
      raf = requestAnimationFrame(tick);
    };
    const run = () => { if (!calm && !raf && seen && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } };
    if ('IntersectionObserver' in window) new IntersectionObserver(en => { seen = en[0].isIntersecting; run(); }).observe(s);
    document.addEventListener('visibilitychange', run);
    wrap.addEventListener('mouseenter', () => { over = true; });
    wrap.addEventListener('mouseleave', () => { over = false; });
    ['touchstart', 'touchmove', 'touchend', 'wheel'].forEach(ev => s.addEventListener(ev, rest, { passive: true }));

    // drag with the mouse; after a drag the click on a frame is not a click
    let down = false, moved = false, sx = 0, sl = 0;
    s.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button !== 0) return; down = true; moved = false; sx = e.clientX; sl = s.scrollLeft; });
    addEventListener('pointermove', e => {
      if (!down) return;
      const d = e.clientX - sx;
      if (!moved && Math.abs(d) > 4) { moved = true; s.classList.add('is-drag'); }
      if (moved) s.scrollLeft = loops() ? norm(sl - d) : sl - d;
    });
    const up = () => { if (!down) return; down = false; s.classList.remove('is-drag'); rest(); };
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    s.addEventListener('dragstart', e => e.preventDefault());
    s.addEventListener('click', e => {
      if (moved) { moved = false; e.preventDefault(); e.stopPropagation(); return; }
      const a = e.target.closest('a[data-v]');
      if (!a || !HOME || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      const card = [...works.querySelectorAll('.card')].find(c => c.dataset.slug === a.dataset.v);
      const link = card && card.querySelector('.cardlink');
      if (link) { e.preventDefault(); link.click(); }     // the same as a click on the card in the grid
    }, true);

    // arrows (computers): about two thirds of the strip at a time
    const go = dir => {
      rest();
      const from = s.scrollLeft, dx = dir * Math.max(160, Math.round(s.clientWidth * .66)), t0 = performance.now(), lp = loops();
      const step = t => {
        const p = Math.min(1, (t - t0) / 380), x = from + dx * (1 - Math.pow(1 - p, 3));
        s.scrollLeft = lp ? norm(x) : x;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    wrap.querySelector('.ds-prev').addEventListener('click', () => go(-1));
    wrap.querySelector('.ds-next').addEventListener('click', () => go(1));
  });
})();

/* Scroll videos of the websites: play only while on screen; not with reduced motion or data saver */
(() => {
  const vids = document.querySelectorAll('video[data-vis]');
  if (!vids.length) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData);
  if (calm || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: .35 });
  vids.forEach(v => io.observe(v));
})();

/* Contact button and on-site chat. Messages go to the relay in #chat[data-endpoint] (tools/chat-worker), which
   forwards them to the studio's Telegram; replies written there come back here. Without a relay the message is
   copied and Telegram opens, so nothing is lost. */
(() => {
  const fab = document.getElementById('contactFab'), btn = document.getElementById('fabBtn'), menu = document.getElementById('fabMenu');
  const chat = document.getElementById('chat');
  if (!fab || !btn || !chat) return;
  const store = { get(k){ try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch(e){ return null; } }, set(k,v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} } };
  const KEY = 'ns_chat';
  const S = store.get(KEY) || { sid: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2)), name: '', contact: '', msgs: [], last: 0 };
  const save = () => store.set(KEY, S);
  const endpoint = (chat.dataset.endpoint || '').trim();
  const log = document.getElementById('chatLog'), form = document.getElementById('chatForm'), who = document.getElementById('chatWho'), me = document.getElementById('chatMe'), err = document.getElementById('chatErr');
  const send = form.querySelector('.chat-send');
  const fName = form.elements.namedItem('name');   // form.name is the form's own attribute
  const time = t => new Date(t).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });

  function setMenu(open) {
    if (open && typeof hideToast === 'function') hideToast();
    fab.classList.toggle('open', open); btn.setAttribute('aria-expanded', open);
    if (open) { menu.hidden = false; } else { menu.hidden = true; }
  }
  const mail = document.getElementById('mailbox');
  btn.addEventListener('click', () => {
    if (!chat.hidden) { closeChat(); return; } if (mail && !mail.hidden) { closeMail(); return; }
    const opening = !fab.classList.contains('open');
    if (opening && window.nsTrack) nsTrack('contacts_open');
    setMenu(opening);
  });
  // a click outside the menu (or on the dimmed backdrop, which belongs to the button block) closes it
  document.addEventListener('click', e => { if (fab.classList.contains('open') && (!fab.contains(e.target) || e.target === fab)) setMenu(false); });
  menu.addEventListener('click', e => { if (e.target.closest('a.fab-item')) setTimeout(() => setMenu(false), 150); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (!chat.hidden) closeChat(); else if (mail && !mail.hidden) closeMail(); else setMenu(false); } });

  // mail: works without a mail app – copy the address or write through Gmail
  function openMail() { setMenu(false); if (!chat.hidden) closeChat(); mail.hidden = false; void mail.offsetWidth; mail.classList.add('open'); mail.querySelector('[data-mail-copy]').focus({ preventScroll: true }); }
  function closeMail() { mail.classList.remove('open'); setTimeout(() => { mail.hidden = true; }, 300); btn.focus({ preventScroll: true }); }
  if (mail) {
    document.querySelectorAll('[data-mail-open]').forEach(b => b.addEventListener('click', openMail));
    mail.querySelector('[data-mail-close]').addEventListener('click', closeMail);
    mail.querySelector('[data-mail-copy]').addEventListener('click', () => {
      const a = document.getElementById('mailAddr').textContent.trim(), ok = document.getElementById('mailOk');
      const done = () => { ok.textContent = 'Адрес скопирован: ' + a; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(a).then(done, () => { selectAddr(); ok.textContent = 'Адрес выделен – нажмите «Копировать».'; });
      else { selectAddr(); ok.textContent = 'Адрес выделен – нажмите «Копировать».'; }
    });
  }
  function selectAddr() { const r = document.createRange(); r.selectNodeContents(document.getElementById('mailAddr')); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); }

  // Starter phrases under the greeting: a tap puts the phrase into the field (the visitor adds details and sends),
  // so nobody has to begin from an empty line. Shown until the first message is sent.
  const chips = document.createElement('div'); chips.className = 'chat-chips';
  (/^\/sayty\//.test(location.pathname) ? ['Сколько стоит сайт?', 'Какие сроки?']
    : /^\/3d-makety\//.test(location.pathname) ? ['Сколько стоит 3D-макет?', 'Какие сроки?']
    : /^\/uslugi\//.test(location.pathname) ? ['Сколько стоит ролик?', 'Какие сроки?']
    : ['Сколько стоит ролик?', 'Сколько стоит сайт?']).concat(['Перезвоните мне']).forEach(t => {
    const c = document.createElement('button'); c.type = 'button'; c.textContent = t; chips.appendChild(c);
    c.addEventListener('click', () => {
      form.text.value = t === 'Перезвоните мне' ? 'Перезвоните мне, мой номер: +375 ' : t;
      form.text.dispatchEvent(new Event('input')); form.text.focus(); form.text.setSelectionRange(form.text.value.length, form.text.value.length);
    });
  });
  function render() {
    log.querySelectorAll('.msg.me, .msg.us.reply, .msg.sys').forEach(n => n.remove());
    S.msgs.forEach(m => {
      const d = document.createElement('div'); d.className = 'msg ' + (m.from === 'me' ? 'me' : m.from === 'sys' ? 'us sys' : 'us reply');
      const p = document.createElement('p'); p.textContent = m.text;
      if (m.acts) { const a = document.createElement('span'); a.className = 'acts';
        a.innerHTML = '<a href="https://t.me/nestudio_official" target="_blank" rel="noopener" style="background:#2aabee">Открыть Telegram</a><a href="tel:+375299958789" style="background:#2fb553">Позвонить</a>';
        if (typeof m.acts === 'string') {   // the visitor's text goes into WhatsApp ready to send
          const w = document.createElement('a'); w.href = 'https://wa.me/375299958789?text=' + (() => { try { return encodeURIComponent(m.acts); } catch (_) { return encodeURIComponent(m.acts.replace(/[\uD800-\uDFFF]/g, '')); } })(); w.target = '_blank'; w.rel = 'noopener';
          w.style.background = '#128c7e'; w.textContent = 'Отправить в WhatsApp'; a.appendChild(w);
        }
        p.appendChild(a); }
      d.appendChild(p);
      const s = document.createElement('small'); s.textContent = (m.from === 'us' ? 'nestudio · ' : '') + time(m.t); d.appendChild(s);
      log.appendChild(d);
    });
    chips.hidden = S.msgs.some(m => m.from === 'me'); if (!chips.hidden) log.appendChild(chips);
    log.scrollTop = log.scrollHeight;
    who.hidden = true; me.hidden = true;   // no name or contact asked: one message is enough (21.12.2026)
  }
  // Phones: one full-screen window (not a panel that grows and shrinks with the keyboard – that looked like two windows,
  // closed one after the other). The page behind does not scroll, and the browser's «Назад» closes the chat.
  const phone = matchMedia('(max-width:640px)'), coarse = matchMedia('(pointer:coarse)');
  let pushed = false;
  function openChat() {
    setMenu(false); if (mail && !mail.hidden) closeMail();
    if (!chat.hidden && chat.classList.contains('open')) { markRead(); return; }   // already open: no second layer
    chat.hidden = false; void chat.offsetWidth; chat.classList.add('open');
    if (phone.matches) { document.documentElement.classList.add('chat-lock'); if (!pushed) { history.pushState({ nsChat: 1 }, ''); pushed = true; } fitKeyboard(); }
    render(); markRead(); hideToast();
    if (!coarse.matches) form.text.focus({ preventScroll: true });   // on touch screens the keyboard opens on the visitor's own tap
    idle = 0; poll();
    if (window.nsTrack) nsTrack('chat_open');   // opened the chat (from «Обсудить проект», the menu or a link) – counted even if nothing is sent
  }
  addEventListener('popstate', () => { if (pushed) { pushed = false; if (!chat.hidden) closeChat(true); } });
  // on-screen keyboard: keep the chat above it. --kb = keyboard height, --vvh = visible height (visualViewport)
  const vv = window.visualViewport;
  function fitKeyboard() {
    if (!vv) return;
    const root = document.documentElement, kb = Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop));
    root.style.setProperty('--kb', kb + 'px'); root.style.setProperty('--vvh', Math.round(vv.height) + 'px'); root.style.setProperty('--vvt', Math.round(vv.offsetTop) + 'px');
    root.classList.toggle('kb-open', kb > 80);
    if (kb > 80 && chat.contains(document.activeElement)) document.activeElement.scrollIntoView({ block: 'nearest' });
  }
  if (vv) { vv.addEventListener('resize', fitKeyboard); vv.addEventListener('scroll', fitKeyboard); }
  // moving between fields re-lays the window: keep the header and the latest messages in view
  chat.addEventListener('focusin', () => requestAnimationFrame(() => {
    if (chat.scrollHeight <= chat.clientHeight + 1) chat.scrollTop = 0;
    log.scrollTop = log.scrollHeight;
  }));
  function closeChat(fromHistory) {
    if (chat.hidden) return;
    if (document.activeElement && chat.contains(document.activeElement)) document.activeElement.blur();
    chat.classList.remove('open'); setTimeout(() => { if (!chat.classList.contains('open')) chat.hidden = true; }, 300);
    document.documentElement.classList.remove('chat-lock'); setMenu(false);
    if (pushed && fromHistory !== true) { pushed = false; history.back(); }
    stopPoll(); btn.focus({ preventScroll: true }); idle = 0; timer = setTimeout(poll, 20000);   // keep listening for replies in the background
  }
  document.querySelectorAll('[data-chat-open]').forEach(b => b.addEventListener('click', openChat));
  // «Обсудить проект» and similar buttons open this chat once the relay works (the visitor stays on the site);
  // «Написать в Telegram» and @nestudio_official stay Telegram. Without the relay, or with Ctrl/middle click, they lead to Telegram.
  if (endpoint) document.querySelectorAll('a[href="https://t.me/nestudio_official"]').forEach(a => {
    if (!/^(Обсудить|Хочу похож)/.test(a.textContent.trim())) return;
    a.dataset.chatCta = '1';
    a.addEventListener('click', e => { if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; e.preventDefault(); openChat(); });
  });
  chat.querySelector('[data-chat-close]').addEventListener('click', closeChat);
  form.text.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
  form.text.addEventListener('input', () => { form.text.style.height = 'auto'; form.text.style.height = Math.min(form.text.scrollHeight, 140) + 'px'; });

  form.addEventListener('submit', async e => {
    e.preventDefault(); err.textContent = '';
    if (!who.hidden) { S.name = fName.value.trim(); S.contact = form.contact.value.trim(); }
    const text = form.text.value.trim();
    if (!text) { err.textContent = 'Напишите сообщение.'; form.text.focus(); return; }
    const msg = { from: 'me', text, t: Date.now() };
    if (!endpoint) { fallback(text); return; }
    send.disabled = true;
    try {
      const r = await fetch(endpoint.replace(/\/$/, '') + '/msg', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sid: S.sid, name: S.name, contact: S.contact || 'не указан – ответить в чате сайта', text, page: location.href, website: form.website.value,
          src: window.nsSource ? nsSource() : '' }) });   // where the visitor came from: ad marks or the referring site (assets/track.js)
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(j.error || r.status);
      if (window.nsTrack && !S.lead) { S.lead = 1; nsTrack('chat'); }   // one conversation = one lead
      S.msgs.push(msg); if (S.msgs.filter(m => m.from === 'me').length === 1) S.msgs.push({ from: 'sys', text: 'Сообщение у нас. Ответим здесь, обычно в течение 15 минут. Если уходите с сайта – напишите телефон или Telegram, ответим туда.', t: Date.now() });
      save(); form.text.value = ''; form.text.style.height = ''; render(); idle = 0; poll();
    } catch (x) {
      err.textContent = 'Не получилось отправить. Ваш текст скопирован – отправьте его в Telegram, WhatsApp или позвоните.'; fallback(text, true);
    } finally { send.disabled = false; }
  });
  // Short call-back form «имя + телефон» on /sayty/, /uslugi/… and /3d-makety/: on the first screen under the buttons, under the
  // prices and in the closing block. Goes to the same relay as the chat; success = goal «lead» (Метрика lead + contact,
  // GA4 generate_lead, Google Ads lead). One sent request answers every form on the page.
  (() => {
    const p = location.pathname;
    if (!/^\/(sayty|3d-makety)\/$|^\/uslugi\//.test(p)) return;
    // «+375 80291234567», «+375 +375 29…», «8 029…», «29 123-45-67» → «+375 29 123-45-67»; null – digits are missing
    const tidy = raw => {
      const by = /^\+?\s*375/.test(raw); let d = raw.replace(/\D/g, ''); const all = d;
      if (by) d = d.slice(3);
      if (/^375\d{9}$/.test(d)) d = d.slice(3); else if (/^80\d{9}$/.test(d)) d = d.slice(2); else if (/^0\d{9}$/.test(d)) d = d.slice(1);
      if (d.length === 9) return '+375 ' + d.slice(0, 2) + ' ' + d.slice(2, 5) + '-' + d.slice(5, 7) + '-' + d.slice(7);
      if (/^[78]\d{10}$/.test(d)) return '+7 ' + d.slice(1, 4) + ' ' + d.slice(4, 7) + '-' + d.slice(7, 9) + '-' + d.slice(9);
      if (by ? d.length < 9 : all.length < 7) return null;
      return raw.slice(0, 40);
    };
    const goal = (g, o) => { if (window.nsTrack) nsTrack(g, Object.assign({ page: p }, o)); };
    const WHERE = { top: '', price: ' (форма у цены)', bottom: ' (форма внизу страницы)' };   // the studio sees which form was used
    const forms = [];
    let bar = null, busy = false;
    const lock = on => forms.forEach(x => { const q = x.querySelector('button'); if (q) q.disabled = on; });   // one request at a time, on every form
    // a scroll without animation in every browser (html has scroll-behavior: smooth)
    const jump = fn => { const st = document.documentElement.style, was = st.scrollBehavior; st.scrollBehavior = 'auto'; try { fn(); } finally { st.scrollBehavior = was; } };
    const done = (phone, f) => {
      const ok = '<p class="cb-ok"><b>Заявка у нас.</b> Перезвоним на ' + phone.replace(/[^\d+ ()-]/g, '').slice(0, 24)
        + ' – обычно в течение 15 минут, ежедневно с 9:00 до 21:00. Срочно: <a href="tel:+375299958789">+375 29 995-87-89</a>.</p>';
      const a = document.activeElement, free = !a || a === document.body || forms.some(x => x.contains(a));   // not typing elsewhere (the chat)
      const above = forms.filter(x => x.getBoundingClientRect().bottom <= 0), was = above.map(x => x.offsetHeight);
      forms.forEach(x => { x.innerHTML = ok; });
      // the forms above the screen got shorter and scroll anchoring is off on this site: keep what the visitor sees in place
      const dy = above.reduce((n, x, i) => n + x.offsetHeight - was[i], 0); if (dy) jump(() => scrollBy(0, dy));
      const msg = f.querySelector('.cb-ok'); msg.setAttribute('role', 'status'); msg.tabIndex = -1;
      if (free) msg.focus({ preventScroll: true });   // screen readers read the answer
      try { sessionStorage.setItem('ns_lead', '1'); } catch (e) {}
      if (bar) { bar.remove(); bar = null; }
    };
    function mount(anchor, where, place) {
      const f = document.createElement('form');
      f.className = 'cb-form'; f.noValidate = true; f.dataset.place = place;
      f.innerHTML = '<p class="cb-title">Перезвоним и сориентируем по срокам и цене</p>'
        + '<div class="cb-row"><input class="ym-disable-keys" name="name" autocomplete="name" placeholder="Имя" maxlength="80" aria-label="Имя">'
        + '<input class="ym-disable-keys" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="Телефон" maxlength="40" aria-label="Телефон">'
        + '<button type="submit" class="header-cta">Перезвоните мне</button></div>'
        + '<input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">'
        + '<p class="cb-err" role="alert"></p>'
        + '<p class="cb-note">Вы принимаете <a href="/politika-konfidentsialnosti/">политику конфиденциальности</a></p>';
      anchor[where](f); forms.push(f);
      const err = f.querySelector('.cb-err'), b = f.querySelector('button'), ph = f.elements.phone;
      ph.addEventListener('focus', () => { if (ph.value) return; ph.value = '+375 '; setTimeout(() => { try { ph.setSelectionRange(5, 5); } catch (e) {} }, 0); });   // the caret goes after the code
      ph.addEventListener('blur', () => { if (ph.value.trim() === '+375') ph.value = ''; });
      const fail = (text, why) => { err.innerHTML = text; ph.setAttribute('aria-invalid', why === 'phone' ? 'true' : 'false'); goal('form_error', { why, place }); };
      ph.addEventListener('input', () => { ph.removeAttribute('aria-invalid'); err.textContent = ''; });
      const label = b.textContent;
      f.addEventListener('submit', async e => {
        e.preventDefault(); if (busy) return; err.textContent = '';
        const name = f.elements.name.value.trim(), raw = ph.value.trim(), phone = tidy(raw);
        if (!phone) { ph.focus(); fail(raw.replace(/\D/g, '').replace(/^375/, '') ? 'Проверьте номер: не хватает цифр.' : 'Укажите телефон, чтобы мы перезвонили.', 'phone'); return; }
        const body = JSON.stringify({ sid: S.sid, name, contact: phone, text: 'Заявка с формы: перезвоните мне' + WHERE[place], page: location.href,
          website: f.elements.website.value, src: window.nsSource ? nsSource() : '' });
        // 12 s for an answer; keepalive – the request survives leaving the page
        const post = async () => {
          const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
          try {
            const r = await fetch(endpoint.replace(/\/$/, '') + '/msg', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true, signal: c.signal });
            const j = await r.json().catch(() => ({}));
            if (!r.ok || !j.ok) throw new Error(j.error || r.status);
          } finally { clearTimeout(t); }
        };
        busy = true; lock(true); b.textContent = 'Отправляем…';
        try {
          if (!endpoint) throw new Error('no endpoint');
          try { await post(); } catch (x) { if (!(x instanceof TypeError)) throw x; await new Promise(r => setTimeout(r, 1500)); await post(); }   // the connection dropped: once more
          goal('lead', { place });
          if (!S.contact) { S.name = name; S.contact = phone; save(); }
          done(phone, f);
        } catch (x) {   // the form and the number stay: the visitor can press again
          lock(false); b.textContent = label;
          fail('Не получилось отправить. Нажмите ещё раз или позвоните: <a href="tel:+375299958789">+375 29 995-87-89</a>.', x.name === 'AbortError' ? 'timeout' : x instanceof TypeError ? 'network' : 'server');
        } finally { busy = false; }
      });
    }
    [['.case-intro .case-actions', 'after', 'top'], ['.case-body .price-actions', 'after', 'price'], ['.case-cta .case-actions', 'before', 'bottom']]
      .forEach(([sel, where, place]) => { const a = document.querySelector(sel); if (a) mount(a, where, place); });
    if (!forms.length) return;

    // Phones: once the first screen is scrolled away, a bar with «Позвонить» and «Оставить заявку» stays at the bottom, left of the
    // round contact button (styles: .cta-bar, up to 640 px). It steps aside while any call-back form is on screen and is
    // gone for the rest of the visit once a request is sent.
    let had = false; try { had = sessionStorage.getItem('ns_lead') === '1'; } catch (e) {}
    if (had || !('IntersectionObserver' in window)) return;
    bar = document.createElement('div');
    bar.className = 'cta-bar'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Быстрая связь');
    bar.innerHTML = '<a class="cta-bar-b" href="tel:+375299958789">Позвонить</a><button type="button" class="cta-bar-b cta-bar-main">Оставить заявку</button>';
    const ic = menu.querySelector('.fi-call svg'); if (ic) bar.firstChild.prepend(ic.cloneNode(true));
    fab.before(bar);
    const inView = new Set();
    const io = new IntersectionObserver(es => {
      es.forEach(x => { if (x.isIntersecting) inView.add(x.target); else inView.delete(x.target); });
      if (bar) bar.classList.toggle('on', !inView.size);
    });
    forms.forEach(f => io.observe(f));
    bar.querySelector('button').addEventListener('click', () => {
      const mid = innerHeight / 2; let best = forms[0], dist = Infinity;   // the form closest to what is on screen now
      forms.forEach(f => { const r = f.getBoundingClientRect(), d = Math.abs((r.top + r.bottom) / 2 - mid); if (d < dist) { dist = d; best = f; } });
      goal('bar_form');
      // first the jump (no animation to race with the keyboard), then the focus – inside the tap, so the phone opens its keyboard.
      // The form lands right under the header (scroll-padding-top of html) and stays above the keyboard.
      jump(() => best.scrollIntoView(true));
      const ph = best.elements.phone; if (ph) ph.focus({ preventScroll: true });
    });
    // «Назад» to a page kept in memory by the browser: a request sent on another page takes the bar away here too
    addEventListener('pageshow', e => {
      if (!e.persisted || !bar) return;
      let sent = false; try { sent = sessionStorage.getItem('ns_lead') === '1'; } catch (x) {}
      if (sent) { bar.remove(); bar = null; }
    });
  })();
  function fallback(text, quiet) {
    const body = text + (S.contact ? '\n\n' + (S.name ? S.name + ', ' : '') + S.contact : '');
    if (navigator.clipboard) navigator.clipboard.writeText(body).catch(() => {});
    S.msgs.push({ from: 'me', text, t: Date.now() });
    S.msgs.push({ from: 'sys', text: (quiet ? 'Связь с чатом прервалась. ' : 'Онлайн-чат скоро заработает. ')
      + 'Ваш текст скопирован – отправьте его нам в Telegram @nestudio_official или WhatsApp, или позвоните: +375 29 995-87-89.', t: Date.now(), acts: Array.from(body).slice(0, 1500).join('') });
    save(); form.text.value = ''; render();
    if (!quiet) err.textContent = '';
  }

  // replies from Telegram: ask the relay every few seconds while the chat is open
  let timer = null, idle = 0;
  function stopPoll() { clearTimeout(timer); timer = null; }
  async function poll() {
    stopPoll();
    if (!endpoint || !S.msgs.some(m => m.from === 'me')) return;
    if (document.visibilityState === 'hidden' || (chat.hidden && nextDelay() === null)) return;
    try {
      const r = await fetch(endpoint.replace(/\/$/, '') + '/msg?sid=' + encodeURIComponent(S.sid) + '&after=' + (S.last || 0));
      const j = await r.json();
      if (j.ok && j.replies && j.replies.length) {
        j.replies.forEach(x => { S.msgs.push({ from: 'us', text: x.text, t: x.t }); S.last = Math.max(S.last || 0, x.t); });
        if (seen()) S.unread = 0; else { S.unread = (S.unread || 0) + j.replies.length; showToast(j.replies[j.replies.length - 1].text); }
        save(); render(); badges(); idle = 0;
      } else idle++;
    } catch (x) { idle++; }
    const d = nextDelay(); if (d) timer = setTimeout(poll, d);
  }
  // open chat: every 4 s, then 10 s. Closed chat (only for visitors who have written): every 20 s for half an hour
  // after the last message, then once a minute for 12 hours; nothing while the tab is in the background.
  function nextDelay() {
    if (!chat.hidden) return idle < 20 ? 4000 : 10000;
    const since = Date.now() - Math.max(S.last || 0, ...S.msgs.filter(m => m.from === 'me').map(m => m.t));
    return since < 30 * 60e3 ? 20000 : since < 12 * 3600e3 ? 60000 : null;
  }

  // Unread replies: a count on the round contact button, then on «Чат онлайн» in its menu, a short note above the button
  // («nestudio: …», goes away by itself, a tap opens the chat) and «(1) Новое сообщение» in the tab title.
  // Survives moving to another page and reloading (localStorage); cleared once the chat is open and the reply seen.
  const seen = () => !chat.hidden && chat.classList.contains('open') && document.visibilityState === 'visible';
  const chatItem = menu.querySelector('.fi-chat .fab-c');
  const mk = cls => { const b = document.createElement('span'); b.className = 'ns-badge ' + cls; b.setAttribute('aria-hidden', 'true'); b.hidden = true; return b; };
  const bFab = mk('on-fab'), bItem = mk('on-item'); btn.appendChild(bFab); if (chatItem) chatItem.appendChild(bItem);
  const title0 = document.title;
  function badges() {
    const n = S.unread || 0, t = n > 9 ? '9+' : String(n);
    [bFab, bItem].forEach(b => { b.hidden = !n; b.textContent = t; });
    btn.setAttribute('aria-label', n ? `Связаться с нами – новое сообщение в чате (${n})` : 'Связаться с нами');
    document.title = n ? `(${n}) Новое сообщение` : title0;
  }
  function markRead() { if (S.unread) { S.unread = 0; save(); } badges(); }
  const toast = document.createElement('button'); toast.type = 'button'; toast.className = 'chat-toast'; toast.hidden = true;
  toast.setAttribute('aria-live', 'polite'); fab.appendChild(toast);
  let toastTimer = null;
  function showToast(text) {
    const short = Array.from(String(text).replace(/\s+/g, ' ').trim()); 
    toast.innerHTML = '<b>nestudio:</b> ' + short.slice(0, 90).join('').replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])) + (short.length > 90 ? '…' : '');
    toast.hidden = false; void toast.offsetWidth; toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(hideToast, 8000);
  }
  function hideToast() { clearTimeout(toastTimer); toast.classList.remove('show'); setTimeout(() => { if (!toast.classList.contains('show')) toast.hidden = true; }, 300); }
  toast.addEventListener('click', openChat);
  badges();
  // another tab of the site got the reply or read it: show the same state here
  addEventListener('storage', e => {
    if (e.key !== KEY) return; const n = store.get(KEY); if (!n) return;
    Object.assign(S, { msgs: n.msgs || S.msgs, last: n.last || S.last, unread: n.unread || 0, lead: n.lead || S.lead });
    if (!chat.hidden) render(); badges();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (seen()) markRead();
    if (!timer) { idle = 0; poll(); }
  });
  // a visitor who has written keeps getting replies on every page of the site
  if (S.msgs.some(m => m.from === 'me')) setTimeout(poll, 1500);
})();

// 3D mockups: filter bar, stage gallery tabs, compare slider, and fullscreen lightbox
(() => {
  const showcase = document.querySelector('.m3d-showcase');
  const filterBtns = Array.from(document.querySelectorAll('[data-m3d-filter]'));
  if (showcase && filterBtns.length) {
    const cards = Array.from(showcase.querySelectorAll('.m3d-case'));
    filterBtns.forEach(btn => btn.addEventListener('click', () => {
      const cat = btn.dataset.m3dFilter;
      filterBtns.forEach(b => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      cards.forEach(card => {
        const cats = (card.dataset.cats || '').split(/\s+/);
        card.hidden = cat !== 'all' && !cats.includes(cat);
      });
      // as on the home page: if the visitor is already below, bring the first project of the category under the bar
      const first = cards.find(c => !c.hidden), bar = btn.closest('.filters-sticky');
      if (first && bar) {
        const top = first.getBoundingClientRect().top + scrollY - bar.getBoundingClientRect().bottom - 12;
        if (scrollY > top) scrollTo({ top, behavior: 'smooth' });
      }
    }));
  }

  // Lightbox controller
  const lbox = document.getElementById('lbox');
  let lboxItems = [];
  let lboxIdx = 0;
  let lboxLastFocus = null;
  if (lbox) {
    const lStage = document.getElementById('lboxStage');
    const lBar = lStage ? lStage.querySelector('.lbox-bar') : null;
    let lImg = document.getElementById('lboxImg');
    const lCap = document.getElementById('lboxCap');
    const lCount = document.getElementById('lboxCount');
    const prevBtn = lbox.querySelector('[data-lbox-prev]');
    const nextBtn = lbox.querySelector('[data-lbox-next]');
    const ensureImg = () => {
      if (!lImg && lStage) {
        lImg = document.createElement('img');
        lImg.className = 'lbox-img';
        lImg.id = 'lboxImg';
        lStage.insertBefore(lImg, lBar);
      }
      return lImg;
    };
    const showAt = idx => {
      if (!lboxItems.length) return;
      const imgEl = ensureImg();
      if (!imgEl) return;
      lboxIdx = (idx + lboxItems.length) % lboxItems.length;
      const item = lboxItems[lboxIdx];
      imgEl.src = item.src;
      imgEl.alt = item.alt || item.cap || '';
      imgEl.classList.toggle('is-cad', !!item.cad);
      lCap.textContent = item.cap || '';
      lCount.textContent = (lboxIdx + 1) + ' / ' + lboxItems.length;
      const multi = lboxItems.length > 1;
      prevBtn.hidden = !multi;
      nextBtn.hidden = !multi;
    };
    window.__openLbox = (items, idx, opener) => {
      if (!items || !items.length) return;
      lboxLastFocus = opener || document.activeElement;
      lboxItems = items;
      showAt(idx || 0);
      lbox.hidden = false;
      document.documentElement.style.overflow = 'hidden';
      lbox.querySelector('[data-lbox-close]').focus();
    };
    const closeLbox = () => {
      lbox.hidden = true;
      document.documentElement.style.overflow = '';
      if (lboxLastFocus && typeof lboxLastFocus.focus === 'function') lboxLastFocus.focus();
    };
    lbox.querySelector('[data-lbox-close]').addEventListener('click', closeLbox);
    prevBtn.addEventListener('click', () => showAt(lboxIdx - 1));
    nextBtn.addEventListener('click', () => showAt(lboxIdx + 1));
    lbox.addEventListener('click', e => { if (e.target === lbox) closeLbox(); });
    document.addEventListener('keydown', e => {
      if (lbox.hidden) return;
      if (e.key === 'Escape') closeLbox();
      else if (e.key === 'ArrowLeft') showAt(lboxIdx - 1);
      else if (e.key === 'ArrowRight') showAt(lboxIdx + 1);
    });
  }

  // Detail gallery lightbox triggers & detail tabs
  document.querySelectorAll('[data-lbox-open]').forEach(btn => {
    btn.addEventListener('click', () => {
      const box = btn.closest('[data-lbox]');
      if (!box || !window.__openLbox) return;
      try {
        const items = JSON.parse(box.dataset.lbox || '[]');
        window.__openLbox(items, parseInt(btn.dataset.lboxOpen || '0', 10) || 0, btn);
      } catch (err) {}
    });
  });

  document.querySelectorAll('[data-m3d-panels]').forEach(wrap => {
    const tabs = Array.from(wrap.querySelectorAll('[data-m3d-panel-tab]'));
    const panels = Array.from(wrap.querySelectorAll('[data-m3d-panel]'));
    tabs.forEach(tab => tab.addEventListener('click', () => {
      const id = tab.dataset.m3dPanelTab;
      tabs.forEach(t => {
        const on = t === tab;
        t.classList.toggle('is-active', on);
        t.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      panels.forEach(p => {
        const on = p.dataset.m3dPanel === id;
        p.classList.toggle('is-active', on);
        p.hidden = !on;
      });
    }));
  });

  // Hub card interactive stages (thumbnails + tabs + lightbox hook)
  document.querySelectorAll('[data-m3d-stage]').forEach(stage => {
    const card = stage.closest('[data-lbox]');
    let allItems = [];
    try { allItems = JSON.parse(card ? card.dataset.lbox || '[]' : '[]'); } catch (err) {}
    const wrap = stage.querySelector('.m3d-stage-wrap');
    const img = stage.querySelector('.m3d-main-img');
    const cap = stage.querySelector('.m3d-cap');
    const cnt = stage.querySelector('.m3d-counter');
    const thumbsBox = stage.querySelector('.m3d-thumbs');
    const openBtn = stage.querySelector('[data-m3d-open]');
    const cmpBox = stage.querySelector('[data-ba]');
    const previewPane = stage.querySelector('.m3d-preview-pane');
    const cmpBtn = stage.querySelector('[data-m3d-cmp]');

    let tabShots = allItems;
    let tabOffset = 0;
    let activeLocal = 0;

    const firstTab = stage.querySelector('[data-m3d-tab].is-active');
    if (firstTab) {
      try { tabShots = JSON.parse(firstTab.dataset.shots || '[]'); } catch (err) {}
      tabOffset = parseInt(firstTab.dataset.offset || '0', 10) || 0;
    }

    const applyShot = (idx) => {
      const item = tabShots[idx];
      if (!item || !img) return;
      activeLocal = idx;
      if (cmpBox && previewPane) {
        cmpBox.hidden = true;
        previewPane.hidden = false;
        wrap.classList.remove('has-compare');
        if (cmpBtn) cmpBtn.classList.remove('is-active');
      }
      img.src = item.src;
      img.alt = item.alt || item.cap || '';
      img.width = item.w || 1280;
      img.height = item.h || 854;
      wrap.classList.toggle('is-cad', !!item.cad);
      wrap.classList.toggle('is-port', !item.cad && !!item.port);
      if (cap) cap.textContent = item.cap || '';
      if (cnt) cnt.textContent = (idx + 1) + ' / ' + tabShots.length;
      if (thumbsBox) {
        thumbsBox.querySelectorAll('[data-m3d-thumb]').forEach((b, bi) => {
          b.classList.toggle('is-active', bi === idx);
        });
      }
    };

    if (cmpBtn && cmpBox && previewPane) {
      cmpBtn.addEventListener('click', () => {
        cmpBox.hidden = false;
        previewPane.hidden = true;
        wrap.classList.add('has-compare');
        wrap.classList.remove('is-cad', 'is-port');
        cmpBtn.classList.add('is-active');
        if (thumbsBox) thumbsBox.querySelectorAll('[data-m3d-thumb]').forEach(b => b.classList.remove('is-active'));
        if (cap) cap.textContent = cmpBtn.getAttribute('aria-label') || 'Один ракурс в двух сезонах';
        if (cnt) cnt.textContent = 'Лето ↔ Зима';
      });
    }

    if (thumbsBox) {
      thumbsBox.addEventListener('click', e => {
        const b = e.target.closest('[data-m3d-thumb]');
        if (!b) return;
        applyShot(parseInt(b.dataset.m3dThumb || '0', 10) || 0);
      });
    }

    stage.querySelectorAll('[data-m3d-tab]').forEach(tab => {
      tab.addEventListener('click', () => {
        stage.querySelectorAll('[data-m3d-tab]').forEach(t => {
          const on = t === tab;
          t.classList.toggle('is-active', on);
          t.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        try { tabShots = JSON.parse(tab.dataset.shots || '[]'); } catch (err) { tabShots = []; }
        tabOffset = parseInt(tab.dataset.offset || '0', 10) || 0;
        if (thumbsBox) {
          thumbsBox.innerHTML = '';
          tabShots.forEach((s, si) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'm3d-thumb' + (si === 0 ? ' is-active' : '');
            btn.dataset.m3dThumb = String(si);
            btn.setAttribute('aria-label', 'Кадр ' + (si + 1) + ': ' + (s.cap || ''));
            const ti = document.createElement('img');
            ti.src = s.src;
            ti.alt = '';
            ti.loading = 'lazy';
            ti.decoding = 'async';
            btn.appendChild(ti);
            thumbsBox.appendChild(btn);
          });
        }
        applyShot(0);
      });
    });

    const triggerLbox = opener => {
      if (window.__openLbox && allItems.length) {
        window.__openLbox(allItems, tabOffset + activeLocal, opener);
      }
    };
    if (img) img.addEventListener('click', () => triggerLbox(img));
    if (openBtn) openBtn.addEventListener('click', () => triggerLbox(openBtn));
  });

  // Before / After seasonal comparison slider
  document.querySelectorAll('[data-ba]').forEach(box => {
    const range = box.querySelector('.ba-range');
    const pills = Array.from(box.querySelectorAll('[data-ba-set]'));
    const setVal = v => {
      const num = Math.max(0, Math.min(100, Number(v)));
      box.style.setProperty('--ba', num + '%');
      if (range) range.value = String(num);
      pills.forEach(p => p.classList.toggle('is-on', Number(p.dataset.baSet) === num));
    };
    if (range) range.addEventListener('input', () => setVal(range.value));
    pills.forEach(p => p.addEventListener('click', e => {
      e.stopPropagation();
      setVal(p.dataset.baSet);
    }));
  });
})();

// /sayty/: category bar – hide sites outside the category and group headings left empty, keep the left/right alternation
(() => {
  const btns = Array.from(document.querySelectorAll('[data-site-filter]'));
  const box = document.querySelector('.sites');
  if (!btns.length || !box) return;
  const cards = Array.from(box.querySelectorAll('.site-case'));
  const heads = Array.from(box.querySelectorAll('.sites-group, .sites-note'));
  btns.forEach(btn => btn.addEventListener('click', () => {
    const cat = btn.dataset.siteFilter;
    btns.forEach(b => { const on = b === btn; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    let i = 0;
    cards.forEach(c => {
      const show = cat === 'all' || (c.dataset.cats || '').split(/\s+/).includes(cat);
      c.hidden = !show;
      c.classList.toggle('is-flip', cat === 'all' ? c.dataset.flip === '1' : show && i++ % 2 === 1);
    });
    heads.forEach(h => { h.hidden = !cards.some(c => !c.hidden && c.dataset.group === h.dataset.group); });
    const first = cards.find(c => !c.hidden), bar = btn.closest('.filters-sticky');
    if (first && bar) {
      const el = heads.find(h => !h.hidden) || first;
      const top = el.getBoundingClientRect().top + scrollY - bar.getBoundingClientRect().bottom - 12;
      if (scrollY > top) scrollTo({ top, behavior: 'smooth' });
    }
  }));
})();

// Trust block: client logo strip (moves by itself, pauses on hover/touch/focus; a click opens a client card).
// Like the work strips it moves even with «reduce motion»: Windows turns that on by itself when «Animation effects» is off,
// and then the strip stood still in Chrome and Edge. The drift is slow and stops on hover or touch.
// and /blagodarnosti/ (scan viewer, «Ссылка на письмо»).
(() => {
  document.querySelectorAll('.tr-strip').forEach(sec => {
    const view = sec.querySelector('.tr-view'), track = sec.querySelector('.tr-track'), card = sec.querySelector('.tr-card');
    const data = JSON.parse(sec.querySelector('.tr-data').textContent);
    let paused = false, visible = false, last = 0, pos = 0, opener = null, back = null;
    const half = () => track.scrollWidth / 2;
    const step = t => {
      if (last && visible && !paused && card.hidden) {
        pos += (innerWidth < 760 ? 22 : 30) * Math.min(t - last, 64) / 1000;
        if (pos >= half()) pos -= half();
        view.scrollLeft = pos;
      } else pos = view.scrollLeft;
      last = t; requestAnimationFrame(step);
    };
    new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(sec);
    requestAnimationFrame(step);
    ['mouseenter', 'focusin', 'touchstart', 'pointerdown'].forEach(n => view.addEventListener(n, () => { paused = true; }, { passive: true }));
    view.addEventListener('mouseleave', () => { paused = false; });
    view.addEventListener('focusout', () => { paused = false; });
    view.addEventListener('touchend', () => setTimeout(() => { paused = false; }, 3000), { passive: true });
    view.addEventListener('scroll', () => { if (view.scrollLeft >= half()) view.scrollLeft -= half(); }, { passive: true });
    // the second copy for the endless loop is built here, not in the HTML: hidden from screen readers and the Tab key
    const dupEl = document.createElement('span'); dupEl.className = 'tr-dup'; dupEl.setAttribute('aria-hidden', 'true'); dupEl.inert = true;
    track.querySelectorAll(':scope > .tr-item').forEach(x => { const c = x.cloneNode(true); c.tabIndex = -1; c.querySelectorAll('[id]').forEach(n => n.removeAttribute('id')); dupEl.append(c); });
    track.append(dupEl);
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const close = (focus = true) => {
      if (card.hidden) return;
      card.hidden = true; if (back) { back.remove(); back = null; }
      if (opener) { opener.setAttribute('aria-expanded', 'false'); if (focus) opener.focus({ preventScroll: true }); opener = null; }
    };
    sec.addEventListener('click', ev => {
      const b = ev.target.closest('button.tr-item'); if (!b) return;
      const c = data[b.dataset.k]; if (!c) return;
      const same = opener === b; close(false); if (same) return;
      opener = b; b.setAttribute('aria-expanded', 'true');
      const hid = card.getAttribute('aria-labelledby');
      card.querySelector('.tr-card-body').innerHTML =
        `<h3 id="${hid}">${esc(c.name)}</h3>` + (c.who ? `<p class="tr-who">${esc(c.who)}</p>` : '') +
        (c.did ? `<p class="tr-did">${esc(c.did)}<span> · ${esc(c.year)}</span></p>` : '') +
        `<div class="tr-acts">${c.link ? `<a class="tr-btn" href="${c.link}">Смотреть работу</a>` : ''}${c.letter ? `<a class="tr-btn ghost" href="/blagodarnosti/#${c.letter}">Письмо</a>` : ''}</div>`;
      card.hidden = false;
      if (innerWidth < 760) {
        back = document.createElement('div'); back.className = 'tr-backdrop'; back.addEventListener('click', () => close()); sec.append(back);
      } else {
        const sr = sec.getBoundingClientRect(), br = b.getBoundingClientRect(), w = card.offsetWidth;
        const left = Math.max(12, Math.min(br.left - sr.left + br.width / 2 - w / 2, sr.width - w - 12));
        card.style.left = left + 'px'; card.style.top = (br.bottom - sr.top + 10) + 'px';
        card.style.setProperty('--ax', (br.left - sr.left + br.width / 2 - left - 6) + 'px');
      }
      card.querySelector('.tr-x').focus({ preventScroll: true });
    });
    card.querySelector('.tr-x').addEventListener('click', () => close());
    addEventListener('keydown', ev => { if (ev.key === 'Escape') close(); });
    document.addEventListener('click', ev => { if (!card.hidden && !sec.contains(ev.target)) close(false); });
  });

  const dlg = document.querySelector('.tr-viewer');
  if (dlg) {
    const pages = dlg.querySelector('.tr-viewer-pages');
    let from = null;
    document.querySelectorAll('.tr-scan').forEach(b => b.addEventListener('click', () => {
      from = b;
      pages.innerHTML = b.dataset.scans.split(' ').map((s, i) => `<img src="${s}" alt="Скан письма, страница ${i + 1}" width="1200" height="1698">`).join('');
      dlg.showModal(); dlg.scrollTop = 0;
    }));
    dlg.querySelector('.tr-viewer-x').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', ev => { if (ev.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => { if (from) from.focus({ preventScroll: true }); });
  }
  document.querySelectorAll('[data-copy]').forEach(b => b.addEventListener('click', async () => {
    const t = b.textContent;
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Ссылка скопирована'; }
    catch { history.replaceState(null, '', b.dataset.copy.slice(b.dataset.copy.indexOf('#'))); b.textContent = 'Адрес в строке браузера'; }
    setTimeout(() => { b.textContent = t; }, 2500);
  }));
})();
