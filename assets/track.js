/* nestudio.by – counters, goals and the source of every request.
   Settings come from the attributes of this <script> tag, written by tools/site_config.py:
   data-ym (Яндекс Метрика), data-ga (GA4), data-aw + data-aw-lead / data-aw-contact (Google Ads), data-fb (Meta pixel),
   data-vk (VK Реклама / Top.Mail.Ru), data-consent ("off" | "notice" | "opt-in"), data-policy (privacy page).

   Goals (create them in Метрика as «JavaScript-событие» with exactly these ids):
     lead – form sent · chat – message sent from the on-site chat
     call – tap on the phone · telegram · whatsapp · viber · email – tap on a messenger or mail
     contact – any of the above (one goal for ad strategies) · contacts_open – the round contact button opened
     video_play – a video started
     form_error – the form was pressed but not sent; parameter why: phone (no number or too short) · network · timeout · server
     bar_form – «Оставить заявку» in the bottom bar on phones (leads to a form; not a contact and not a lead)
   lead and form_error carry the parameter place: top (first screen) · price (under the prices) · bottom (closing block)
   GA4 gets generate_lead (lead, chat), contact (with method) and the rest under the same names.

   Source: the ad marks (utm_*, yclid, gclid, fbclid) or the site the visitor came from are remembered for 90 days;
   the chat and the form send them along (window.nsSource), so every request in Telegram says where it came from. */
(() => {
  const me = document.currentScript || document.querySelector('script[src*="/assets/track.js"]');
  const cfg = (me && me.dataset) || {};
  const ls = {
    get(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };

  // ---------- where the visitor came from ----------
  const KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'yclid', 'gclid', 'fbclid', 'ysclid', '_openstat'];
  const DAYS90 = 90 * 864e5;
  try {
    const q = new URLSearchParams(location.search), rec = {};
    KEYS.forEach(k => { const v = q.get(k); if (v) rec[k] = v.slice(0, 150); });
    let ref = '';
    try { const r = new URL(document.referrer); if (r.host && r.host !== location.host) ref = /^https?:$/.test(r.protocol) ? r.origin + r.pathname : r.protocol + '//' + r.host + '/'; } catch (e) {}
    if (ref) rec.ref = ref.slice(0, 200);
    if (Object.keys(rec).length) {
      rec.page = location.pathname.slice(0, 120); rec.t = Date.now();
      ls.set('ns_src', rec);                                   // last visit with a source
      const first = ls.get('ns_src1');
      if (!first || Date.now() - first.t > DAYS90) ls.set('ns_src1', rec);
    }
  } catch (e) {}
  const describe = r => {
    if (!r) return '';
    const src = r.utm_source || (r.yclid ? 'yandex' : r.gclid ? 'google' : r.fbclid ? 'facebook' : r._openstat ? 'openstat' : (r.utm_medium || r.utm_campaign || r.utm_content || r.utm_term) ? '(utm)' : '');
    const out = [];
    if (src) out.push([src, r.utm_medium || (r.yclid || r.gclid ? 'cpc' : ''), r.utm_campaign, r.utm_content, r.utm_term].filter(Boolean).join(' / '));
    if (r.ref) { try { out.push('переход с ' + new URL(r.ref).host.replace(/^www\./, '')); } catch (e) {} }
    if (!src && r.ysclid && !r.ref) out.push('из сервисов Яндекса');
    if (r.page) out.push('вход: ' + r.page);
    return out.join('; ');
  };
  window.nsSource = () => {
    const fresh = r => r && Date.now() - r.t < DAYS90 ? r : null;
    const last = fresh(ls.get('ns_src')), first = fresh(ls.get('ns_src1'));
    let s = describe(last) || 'без метки (прямой заход или ссылка без источника)';
    if (first && last && first.t !== last.t) s += ' · первый визит: ' + describe(first);
    return s.slice(0, 300);
  };

  // ---------- consent ----------
  const mode = cfg.consent || 'off';
  const choice = ls.get('ns_consent');                         // 1 – accepted, 0 – refused, null – not asked yet
  const allowed = () => mode === 'off' || (mode === 'notice' ? ls.get('ns_consent') !== 0 : ls.get('ns_consent') === 1);
  const any = cfg.ym || cfg.ga || cfg.aw || cfg.fb || cfg.vk;

  // ---------- counters ----------
  let started = false;
  // counters start once the page is parsed and the browser has a free moment (at most 1 s later): the first screen
  // is not slowed, and a visitor who leaves after a few seconds is still counted (ad clicks and visits match)
  const later = f => {
    const go = () => (window.requestIdleCallback || (g => setTimeout(g, 200)))(f, { timeout: 1000 });
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go, { once: true }); else go();
  };
  const load = (src, attrs) => later(() => { if (!allowed()) return; const s = document.createElement('script'); s.async = true; s.src = src; Object.assign(s, attrs || {}); document.head.appendChild(s); });
  const dropCookies = () => {   // a refusal after the counters started: remove their cookies on this site
    document.cookie.split(';').map(c => c.split('=')[0].trim()).filter(n => /^(_ym|_ga|_gid|_gcl|_fbp|_fbc|tmr_)/.test(n)).forEach(n => {
      ['', location.hostname, '.' + location.hostname.replace(/^www\./, '')].forEach(d =>
        document.cookie = n + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/' + (d ? '; domain=' + d : ''));
    });
  };
  function start() {
    if (started || !any) return; started = true;
    if (cfg.ym) {
      window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); }; window.ym.l = +new Date();
      load('https://mc.yandex.ru/metrika/tag.js');
      window.ym(+cfg.ym, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true });
    }
    if (cfg.ga || cfg.aw) {
      window.dataLayer = window.dataLayer || []; window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      if (cfg.ga) window.gtag('config', cfg.ga);
      // Ads tag only counts the requests that came after an ad (the purpose in the privacy policy): no remarketing lists
      if (cfg.aw) window.gtag('config', cfg.aw, { allow_ad_personalization_signals: false });
      load('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(cfg.ga || cfg.aw));
    }
    if (cfg.fb && !window.fbq) {
      const f = window.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); };
      window._fbq = f; f.push = f; f.loaded = true; f.version = '2.0'; f.queue = [];
      load('https://connect.facebook.net/en_US/fbevents.js');
      window.fbq('init', cfg.fb); window.fbq('track', 'PageView');
    }
    if (cfg.vk) {
      const t = window._tmr = window._tmr || [];
      t.push({ id: cfg.vk, type: 'pageView', start: Date.now() });
      load('https://top-fwz1.mail.ru/js/code.js', { id: 'tmr-code' });
    }
  }

  // ---------- goals ----------
  const CONTACTS = ['call', 'telegram', 'whatsapp', 'viber', 'email'];
  const recent = {};
  function track(goal, params) {
    if (!goal || !started || !allowed()) return;
    const now = Date.now(); if (recent[goal] && now - recent[goal] < 1500) return; recent[goal] = now;   // double taps
    const hard = goal === 'lead' || goal === 'chat', soft = CONTACTS.includes(goal);
    try {
      if (cfg.ym && window.ym) { window.ym(+cfg.ym, 'reachGoal', goal, params || {}); if (hard || soft) window.ym(+cfg.ym, 'reachGoal', 'contact', { via: goal }); }
      if (window.gtag && (cfg.ga || cfg.aw)) {
        if (hard) window.gtag('event', 'generate_lead', Object.assign({ method: goal === 'lead' ? 'form' : 'chat' }, params && params.place ? { place: params.place } : null));
        else if (soft) window.gtag('event', 'contact', { method: goal });
        else window.gtag('event', goal, params || {});
        const label = hard ? cfg.awLead : soft ? cfg.awContact : '';
        if (cfg.aw && label) window.gtag('event', 'conversion', { send_to: cfg.aw + '/' + label });
      }
      if (cfg.fb && window.fbq && (hard || soft)) window.fbq('track', hard ? 'Lead' : 'Contact');
      if (cfg.vk && window._tmr) window._tmr.push({ type: 'reachGoal', id: cfg.vk, goal });
    } catch (e) {}
  }
  window.nsTrack = track;

  // taps on the phone, messengers and mail anywhere on the site
  const which = h => /^tel:/i.test(h) ? 'call'
    : /^tg:|\/\/(t\.me|telegram\.me)\//i.test(h) ? 'telegram'
    : /\/\/(wa\.me|api\.whatsapp\.com|web\.whatsapp\.com)\//i.test(h) ? 'whatsapp'
    : /^viber:/i.test(h) ? 'viber'
    : /^mailto:|\/\/mail\.google\.com\/mail/i.test(h) ? 'email' : '';
  const onTap = e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (a) { if (a.dataset.chatCta && e.type === 'click' && !(e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) return; const g = which(a.getAttribute('href') || ''); if (g) track(g, { page: location.pathname }); return; }
    if (e.target.closest && e.target.closest('[data-mail-copy]')) track('email', { page: location.pathname });
  };
  document.addEventListener('click', onTap, true);
  document.addEventListener('auxclick', e => { if (e.button === 1) onTap(e); }, true);   // middle click only

  // ---------- cookie notice (only when consent is "notice" or "opt-in") ----------
  function notice() {
    if (document.querySelector('.ns-consent')) return;
    const box = document.createElement('div');
    box.className = 'ns-consent'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Cookie и аналитика');
    const p = document.createElement('p');
    const names = [cfg.ym && 'Яндекс Метрика', cfg.ga && 'Google Analytics', cfg.aw && 'Google Ads', cfg.fb && 'пиксель Meta', cfg.vk && 'VK Реклама'].filter(Boolean).join(', ');
    const ads = cfg.aw || cfg.fb || cfg.vk, kind = ads ? 'аналитики и рекламы' : 'аналитики';
    const why = ads ? 'какая реклама и какие страницы полезны' : 'какие работы и страницы полезны';
    // who receives the data (law No. 99-З: the visitor is told before consenting); a counter abroad means a cross-border transfer
    const to = [...new Set([(cfg.ga || cfg.aw) && 'Google LLC (США)', cfg.fb && 'Meta Platforms, Inc. (США)', cfg.ym && 'ООО «Яндекс» (Россия)', cfg.vk && 'ООО «ВК» (Россия)'].filter(Boolean))].join(', ');
    p.textContent = (mode === 'opt-in' ? 'Мы используем' : 'Сайт использует') + ' cookie и сервисы ' + kind + ' (' + names + '), чтобы понимать, ' + why + '.'
      + (to ? ' Данные ' + (to.includes('), ') ? 'получат ' : 'получит ') + to + '.' : '') + (mode === 'opt-in' ? ' Включить?' : '');
    if (cfg.policy) { const a = document.createElement('a'); a.href = cfg.policy; a.textContent = 'Подробнее'; p.append(' ', a); }
    const row = document.createElement('div'); row.className = 'ns-consent-b';
    const btn = (text, val, ghost) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'header-cta' + (ghost ? ' ghost' : ''); b.textContent = text;
      b.addEventListener('click', () => {
        ls.set('ns_consent', val); box.remove();
        if (val === 1) start();
        else if (started) { if (cfg.ga) window['ga-disable-' + cfg.ga] = true; dropCookies(); location.reload(); }   // refused after the counters started: reload, so no counter keeps running on this page
      });
      return b;
    };
    row.append(btn(mode === 'opt-in' ? 'Принять' : 'Понятно', 1), btn('Отказаться', 0, true));
    box.append(p, row); document.body.appendChild(box);
  }

  if (allowed()) start();
  const ready = f => { if (document.body) f(); else document.addEventListener('DOMContentLoaded', f); };
  if (any && mode !== 'off') {
    if (choice === null) ready(notice);
    window.nsConsentOpen = notice;
    ready(() => document.querySelectorAll('[data-consent-open]').forEach(b => { b.hidden = false; b.addEventListener('click', notice); }));
  }
})();
