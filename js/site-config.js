/**
 * Camera Keys site settings — the single place to switch "Coming Soon" mode.
 *
 *   COMING_SOON = true   -> hero shows the "Coming Soon" overlay, every
 *                           "Add to cart" button becomes a grayed-out
 *                           "Coming Soon" pill, and the cart / checkout is off.
 *   COMING_SOON = false  -> the site is back to normal. Nothing else to edit.
 *
 * This file is loaded in <head> on every page, before the page is drawn, so
 * there is no flash of active buttons.
 */
(function () {
  'use strict';

  var COMING_SOON = true;

  window.CK_COMING_SOON = COMING_SOON;
  if (COMING_SOON) document.documentElement.classList.add('coming-soon');

  function applyButtons() {
    if (!COMING_SOON) return;
    document.querySelectorAll('.add-to-cart').forEach(function (btn) {
      if (btn.getAttribute('data-cs-done') === '1') return;
      btn.setAttribute('data-cs-done', '1');
      btn.setAttribute('data-cs-label', btn.textContent);
      var aria = btn.getAttribute('aria-label');
      if (aria) btn.setAttribute('data-cs-aria', aria);
      btn.textContent = 'Coming Soon';
      btn.setAttribute('aria-label', 'Coming Soon');
      btn.disabled = true;
      btn.setAttribute('aria-disabled', 'true');
    });
    var checkout = document.querySelector('.cart-checkout');
    if (checkout) {
      checkout.disabled = true;
      checkout.setAttribute('aria-disabled', 'true');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyButtons);
  } else {
    applyButtons();
  }
})();
