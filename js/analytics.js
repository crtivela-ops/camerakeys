/*
  Google Analytics (GA4) / Google Tag Manager — INERT until a real ID is set.

  HOW TO ENABLE
  1. Get the Measurement ID from the GA4 property (Admin > Data streams > web),
     which looks like G-XXXXXXXXXX, or a Google Tag Manager container ID like GTM-XXXXXXX.
  2. Put that ID between the quotes in CAMKEYS_ANALYTICS_ID below, in place of the placeholder.
  3. Commit and push to main. GitHub Pages redeploys the site.

  SAFETY
  The loader only runs when the ID matches a real GA4 ID (/^G-[A-Z0-9]+$/) or a real
  GTM container ID (/^GTM-[A-Z0-9]+$/). The placeholder below contains characters that
  fail both patterns, so while it is in place this file makes no network requests and
  adds no Google scripts to the page.
*/
(function () {
  'use strict';

  // ===== SET THE GOOGLE ANALYTICS ID HERE =====
  var CAMKEYS_ANALYTICS_ID = 'PASTE_GA4_OR_GTM_ID_HERE';
  // ===========================================

  var id = String(CAMKEYS_ANALYTICS_ID || '').trim();
  var isGA4 = /^G-[A-Z0-9]+$/.test(id);
  var isGTM = /^GTM-[A-Z0-9]+$/.test(id);
  if (!isGA4 && !isGTM) return; // placeholder or invalid ID: stay inert

  window.dataLayer = window.dataLayer || [];

  if (isGA4) {
    var g = document.createElement('script');
    g.async = true;
    g.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(g);
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = window.gtag || gtag;
    window.gtag('js', new Date());
    window.gtag('config', id);
  } else if (isGTM) {
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var t = document.createElement('script');
    t.async = true;
    t.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(id);
    document.head.appendChild(t);
  }
})();
