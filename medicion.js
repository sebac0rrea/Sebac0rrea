(() => {
  'use strict';
  if (location.origin !== 'https://tumejorversion.org' || window.tmvMeasurement) return;
  window.tmvMeasurement = true;
  const gaId = 'G-65DYP74Y9R';
  const page = new URL(document.querySelector('link[rel="canonical"]').href).pathname;
  const products = ['/eboost/', '/liv/', '/24burn/', '/24burn-plus/', '/renova-plus/'];
  const type = page === '/' ? 'portada' : page === '/blog/' ? 'blog' :
    products.includes(page) ? 'producto' : 'articulo';
  function load(src) {
    const script = document.createElement('script');
    script.async = true;
    script.src = src;
    document.head.append(script);
  }
  function google(...args) {
    if (gaId) window.gtag(...args);
  }
  function campaignConfig() {
    const landing = new URL(page, location.origin);
    const query = new URLSearchParams(location.search);
    const fields = {};
    // Only forward campaign labels, never the full query string or fragment.
    for (const name of ['source', 'medium', 'campaign', 'content', 'term']) {
      const key = 'utm_' + name;
      const values = query.getAll(key);
      if (values.length !== 1 || !/^[a-z0-9][a-z0-9_-]{0,79}$/i.test(values[0]) ||
          /\d{8,}/.test(values[0])) continue;
      landing.searchParams.set(key, values[0]);
      fields[name === 'campaign' ? 'campaign_name' : 'campaign_' + name] = values[0];
    }
    return {page_location: landing.href, ...fields};
  }
  if (gaId) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    google('js', new Date());
    const campaign = campaignConfig();
    // GA4 may read the browser URL directly before processing the config.
    // Clean mixed UTM links before loading tags, without adding a history entry.
    if (Array.from(new URLSearchParams(location.search).keys()).some(k => /^utm_/i.test(k))) {
      const search = new URL(campaign.page_location).search;
      if (search !== location.search) {
        const clean = new URL(location.href);
        clean.search = search;
        history.replaceState(history.state, '', clean.href);
      }
    }
    google('config', gaId, {...campaign, allow_google_signals: false,
      allow_ad_personalization_signals: false});
    load('https://www.googletagmanager.com/gtag/js?id=' + gaId);
  }
  if (!window.fbq) {
    const fbq = window.fbq = window._fbq = function () {
      if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments);
      else fbq.queue.push(arguments);
    };
    Object.assign(fbq, {push: fbq, loaded: true, version: '2.0', queue: []});
    load('https://connect.facebook.net/en_US/fbevents.js');
  }
  window.fbq('set', 'autoConfig', false, '841830128182783');
  window.fbq('init', '841830128182783');
  window.fbq('track', 'PageView');
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    const data = {page_type: type, source_path: page};
    if (link.hostname === 'wa.me') {
      const legacy = link.dataset.metaEvent;
      const order = type === 'producto' && !!legacy;
      data.intent = link.closest('#packs') || /\bpacks?\b/i.test(link.textContent) ? 'packs' :
        legacy === 'click_whatsapp_oportunidad' ? 'oportunidad' : order ? 'pedido' : 'consulta';
      data.placement = type === 'articulo' ? (link.matches('.ask-link') ? 'ficha' : 'texto') :
        type === 'portada' ? (legacy?.replace('click_whatsapp_', '') || 'inicio') :
        order && !link.closest('#pedido') ? 'barra_movil' : link.closest('#packs') ? 'packs' : 'precio';
      google('event', 'whatsapp_click', data);
      window.fbq('track', 'Contact', {intent: data.intent, placement: data.placement, page_type: type});
      if (legacy) window.fbq('trackCustom', legacy);
    } else if (link.origin === location.origin && link.pathname !== page &&
        (products.includes(link.pathname) || link.pathname.startsWith('/blog/'))) {
      data.destination_path = link.pathname;
      data.placement = link.closest('#relacionados') ? 'relacionados' :
        link.closest('#guias') ? 'guias' : link.closest('.guide-card') ? 'ficha' : 'contenido';
      google('event', 'internal_link_click', data);
    }
  }, true);
})();
