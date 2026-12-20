/* DigiCre GA4 – visitor-controlled analytics; no advertising features. */
(() => {
  'use strict';
  const ID = 'G-ZDMF3HT0WM';
  const STORAGE_KEY = 'digicre_analytics_consent_v1';
  const disableKey = 'ga-disable-' + ID;
  const rakutenHosts = new Set(['a.r10.to', 'hb.afl.rakuten.co.jp']);
  let started = false;
  let consent;
  try { consent = localStorage.getItem(STORAGE_KEY); } catch (_) {}
  const privacy = document.querySelector('[data-digicre-privacy]');
  if (!privacy) return;
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.textContent = 'アクセス解析の設定';
  settings.style.cssText = 'font:inherit;color:inherit;text-decoration:underline;background:none;border:0;cursor:pointer;padding:4px 8px;';
  privacy.appendChild(settings);

  const panel = document.createElement('aside');
  panel.setAttribute('aria-label', 'アクセス解析の設定');
  panel.hidden = true;
  panel.style.cssText = 'display:none;position:fixed;bottom:12px;left:50%;transform:translateX(-50%);width:min(calc(100% - 24px),560px);box-sizing:border-box;z-index:1000;background:#fff;color:#222;border:1px solid #ccc;border-radius:10px;box-shadow:0 2px 14px #0002;padding:16px;font:14px/1.6 system-ui,sans-serif;';
  const message = document.createElement('p');
  message.style.margin = '0 0 8px';
  message.textContent = 'DigiCreは記事の改善のためGoogleアナリティクスを使用します。アクセス解析用のCookieを許可しますか？拒否しても記事は閲覧できます。';
  const details = document.createElement('a');
  details.href = '/privacy/';
  details.textContent = 'プライバシーポリシー';
  details.style.cssText = 'color:#333;text-decoration:underline;';
  const buttons = document.createElement('div');
  buttons.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;';
  function makeButton(label, handler) {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.textContent = label;
    btn.style.cssText = 'flex:1;min-width:110px;padding:8px 12px;background:#fff;color:#222;border:1px solid #777;border-radius:6px;font:inherit;cursor:pointer;';
    btn.addEventListener('click', handler);
    return btn;
  }
  buttons.append(makeButton('許可する', () => choose('granted')), makeButton('許可しない', () => choose('denied')));
  panel.append(message, details, buttons);
  document.body.appendChild(panel);
  function display(open) { panel.hidden = !open; panel.style.display = open ? 'block' : 'none'; }
  settings.addEventListener('click', () => display(panel.hidden));

  function safePageLocation() {
    const url = new URL(location.href);
    const safe = new URL(url.origin + url.pathname);
    for (const key of ['utm_source','utm_medium','utm_campaign','utm_id','utm_source_platform','utm_content','utm_term']) {
      const value = url.searchParams.get(key);
      if (value && /^[A-Za-z0-9_.-]{1,100}$/.test(value)) safe.searchParams.set(key, value);
    }
    return safe.href;
  }
  function safeReferrer() {
    try { const ref = new URL(document.referrer); return ref.origin + ref.pathname; }
    catch (_) { return ''; }
  }
  function start() {
    if (started || consent !== 'granted') return;
    started = true;
    window[disableKey] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function(){ window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage:'denied', ad_storage:'denied', ad_user_data:'denied', ad_personalization:'denied'
    });
    window.gtag('consent', 'update', {analytics_storage:'granted'});
    window.gtag('js', new Date());
    window.gtag('config', ID, {
      allow_google_signals:false,
      allow_ad_personalization_signals:false,
      page_location:safePageLocation(),
      page_referrer:safeReferrer()
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID);
    document.head.appendChild(tag);
  }
  function choose(value) {
    consent = value;
    try { localStorage.setItem(STORAGE_KEY, value); } catch (_) {}
    display(false);
    if (value === 'granted') { start(); return; }
    window[disableKey] = true;
    if (started) {
      if (typeof window.gtag === 'function') window.gtag('consent','update',{analytics_storage:'denied'});
      for (const part of document.cookie.split(';')) {
        const name = part.split('=')[0].trim();
        if (name === '_ga' || name === '_ga_' + ID.slice(2)) {
          document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax';
          document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname + '; SameSite=Lax';
        }
      }
      location.reload();
    }
  }
  function measureRakuten(event) {
    if (!started || consent !== 'granted' || typeof window.gtag !== 'function') return;
    if (event.type === 'auxclick' && event.button !== 1) return;
    const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
    if (!link) return;
    let destination;
    try { destination = new URL(link.href, location.href); } catch (_) { return; }
    if (!rakutenHosts.has(destination.hostname) || !location.pathname.startsWith('/articles/')) return;
    window.gtag('event', 'rakuten_click', {link_domain: destination.hostname, page_location:safePageLocation(), transport_type:'beacon'});
  }
  document.addEventListener('click', measureRakuten, {capture:true});
  document.addEventListener('auxclick', measureRakuten, {capture:true});
  if (consent === 'granted') start();
  else if (consent !== 'denied') display(true);
})();
