/**
 * Camera Keys shopping cart.
 *
 * WORKER_URL: the Cloudflare Worker's free workers.dev address
 * (https://camerakeys-checkout.<subdomain>.workers.dev). Never camerakeys.com.
 * While it is empty, the cart is hidden.
 *
 * CART_LIVE: true = the cart is on for everyone.
 * The old Stripe Payment Link buttons have been removed. ?cart=off no longer
 * turns the cart off (it used to reveal those buttons); the cart always stays on.
 */
(function () {
  'use strict';

  var WORKER_URL = 'https://camerakeys-checkout.crtivela.workers.dev';
  var CART_LIVE = true;

  var STORAGE_KEY = 'camerakeys-cart';
  var MAX_QTY = 10;
  var CATALOG = {
    sunny16: { name: 'Sunny 16', price: 699 },
    dof: { name: 'Depth of Field', price: 699 },
    action: { name: 'Action', price: 699 },
    brighter: { name: 'Brighter vs Darker', price: 699 },
    lowlight: { name: 'Low Light', price: 699 },
    nighttime: { name: 'Nighttime', price: 699 },
    strobedigital: { name: 'Strobe Digital', price: 699 },
    strobefilm: { name: 'Strobe Film', price: 699 },
    set: { name: 'Full set', price: 4500 },
    // Fun word keychains, $4.99 each (replaced the old $3.99 Fun keychains).
    w_over: { name: 'over', price: 499 },
    w_under: { name: 'under', price: 499 },
    w_cooked: { name: 'cooked', price: 499 },
    w_soft: { name: 'soft', price: 499 },
    w_stacked: { name: 'stacked', price: 499 },
    w_auto: { name: 'auto', price: 499 },
    w_sync: { name: 'sync', price: 499 },
    w_ghost: { name: 'ghost', price: 499 },
    w_rim: { name: 'rim', price: 499 },
    w_hard: { name: 'hard', price: 499 },
    w_reflect: { name: 'reflect', price: 499 },
    w_snoot: { name: 'snoot', price: 499 },
    w_gold: { name: 'gold', price: 499 },
    w_aura: { name: 'aura', price: 499 },
    w_dark: { name: 'dark', price: 499 },
    w_kodak: { name: 'kodak', price: 499 },
    w_fuji: { name: 'fuji', price: 499 },
    w_kentmere: { name: 'kentmere', price: 499 },
    w_ilford: { name: 'ilford', price: 499 },
    w_agfa: { name: 'agfa', price: 499 },
    w_konica: { name: 'konica', price: 499 },
    w_lucky: { name: 'lucky', price: 499 },
    w_svema: { name: 'svema', price: 499 },
    w_orwo: { name: 'orwo', price: 499 },
    w_rollei: { name: 'rollei', price: 499 },
    w_foma: { name: 'foma', price: 499 },
    w_adox: { name: 'adox', price: 499 }
  };

  function resolveWorkerUrl() {
    var url = WORKER_URL;
    if (!url && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
      try {
        var w = new URLSearchParams(location.search).get('worker');
        if (w && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/.*)?$/.test(w)) {
          url = w;
        }
      } catch (e) {}
    }
    return url;
  }

  function cartAllowed() {
    try {
      var flag = new URLSearchParams(location.search).get('cart');
      // ?cart=off is ignored: the Payment Link buttons it used to show are gone.
      sessionStorage.removeItem('camerakeys-cart-off');
      if (flag === 'test') sessionStorage.setItem('camerakeys-cart-test', '1');
    } catch (e) {}
    if (CART_LIVE) return true;
    try {
      return sessionStorage.getItem('camerakeys-cart-test') === '1';
    } catch (e) {
      return false;
    }
  }

  var workerUrl = resolveWorkerUrl();
  if (!workerUrl || !cartAllowed()) return;

  var cart = loadCart();
  var lastFocus = null;

  document.body.classList.add('cart-enabled');

  var toggle = document.querySelector('.cart-toggle');
  var panel = document.getElementById('cart-panel');
  var backdrop = document.querySelector('.cart-backdrop');
  var closeBtn = document.querySelector('.cart-close');
  var itemsEl = document.querySelector('.cart-items');
  var emptyEl = document.querySelector('.cart-empty');
  var countEl = document.querySelector('.cart-count');
  var subtotalEl = document.querySelector('.cart-subtotal-amount');
  var errorEl = document.querySelector('.cart-error');
  var checkoutBtn = document.querySelector('.cart-checkout');

  function comingSoon() { return window.CK_COMING_SOON === true; }

  document.querySelectorAll('.add-to-cart').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (comingSoon()) return;
      addItem(btn.getAttribute('data-id'));
      openCart();
    });
  });

  if (toggle) toggle.addEventListener('click', function () {
    if (document.body.classList.contains('cart-open')) closeCart();
    else openCart();
  });
  if (closeBtn) closeBtn.addEventListener('click', closeCart);
  if (backdrop) backdrop.addEventListener('click', closeCart);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.body.classList.contains('cart-open')) closeCart();
  });
  if (checkoutBtn) checkoutBtn.addEventListener('click', checkout);
  var continueBtn = document.querySelector('.cart-continue');
  if (continueBtn) continueBtn.addEventListener('click', function () {
    lastFocus = null;
    closeCart();
  });

  if (itemsEl) {
    itemsEl.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;
      var row = btn.closest('[data-id]');
      if (!row) return;
      var id = row.getAttribute('data-id');
      if (btn.classList.contains('qty-inc')) changeQty(id, 1);
      else if (btn.classList.contains('qty-dec')) changeQty(id, -1);
      else if (btn.classList.contains('cart-item-remove')) removeItem(id);
    });
  }

  render();

  function loadCart() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var data = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(data)) return [];
      return data
        .map(function (item) {
          if (!item || !CATALOG[item.id]) return null;
          var qty = parseInt(item.qty, 10);
          if (!qty || qty < 1) return null;
          return { id: item.id, qty: Math.min(MAX_QTY, qty) };
        })
        .filter(Boolean);
    } catch (e) {
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch (e) {}
  }

  function addItem(id) {
    if (!CATALOG[id]) return;
    var found = cart.find(function (item) { return item.id === id; });
    if (found) found.qty = Math.min(MAX_QTY, found.qty + 1);
    else cart.push({ id: id, qty: 1 });
    saveCart();
    render();
  }

  function changeQty(id, delta) {
    var found = cart.find(function (item) { return item.id === id; });
    if (!found) return;
    found.qty = Math.min(MAX_QTY, Math.max(0, found.qty + delta));
    if (found.qty < 1) cart = cart.filter(function (item) { return item.id !== id; });
    saveCart();
    render();
  }

  function removeItem(id) {
    cart = cart.filter(function (item) { return item.id !== id; });
    saveCart();
    render();
  }

  function countItems() {
    return cart.reduce(function (sum, item) { return sum + item.qty; }, 0);
  }

  function subtotalCents() {
    return cart.reduce(function (sum, item) {
      return sum + CATALOG[item.id].price * item.qty;
    }, 0);
  }

  function formatMoney(cents) {
    var dollars = cents / 100;
    return Number.isInteger(dollars) ? '$' + dollars : '$' + dollars.toFixed(2);
  }

  function showError(message) {
    if (!errorEl) return;
    errorEl.textContent = message || '';
    errorEl.hidden = !message;
  }

  function render() {
    var totalCount = countItems();
    if (countEl) countEl.textContent = String(totalCount);
    if (toggle) {
      var label = totalCount === 1 ? 'Open cart, 1 item' : 'Open cart, ' + totalCount + ' items';
      toggle.setAttribute('aria-label', label);
    }
    if (subtotalEl) subtotalEl.textContent = formatMoney(subtotalCents());
    if (checkoutBtn) checkoutBtn.disabled = comingSoon() || totalCount === 0;
    if (emptyEl) emptyEl.hidden = totalCount !== 0;
    if (itemsEl) {
      itemsEl.hidden = totalCount === 0;
      itemsEl.innerHTML = cart.map(function (item) {
        var product = CATALOG[item.id];
        var name = escapeHtml(product.name);
        return (
          '<li data-id="' + escapeHtml(item.id) + '">' +
            '<div class="cart-item-info">' +
              '<span class="cart-item-name">' + name + '</span>' +
              '<span class="cart-item-line">' + formatMoney(product.price * item.qty) + '</span>' +
            '</div>' +
            '<div class="cart-item-controls">' +
              '<div class="cart-item-qty">' +
                '<button type="button" class="qty-dec" aria-label="Decrease quantity of ' + name + '">−</button>' +
                '<span class="qty-value" aria-live="polite">' + item.qty + '</span>' +
                '<button type="button" class="qty-inc" aria-label="Increase quantity of ' + name + '">+</button>' +
              '</div>' +
              '<button type="button" class="cart-item-remove" aria-label="Remove ' + name + '">Remove</button>' +
            '</div>' +
          '</li>'
        );
      }).join('');
    }
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function openCart() {
    lastFocus = document.activeElement;
    document.body.classList.add('cart-open');
    if (panel) {
      panel.setAttribute('aria-hidden', 'false');
    }
    if (toggle) toggle.setAttribute('aria-expanded', 'true');
    showError('');
    var focusTarget = closeBtn || panel;
    if (focusTarget && focusTarget.focus) focusTarget.focus();
  }

  function closeCart() {
    document.body.classList.remove('cart-open');
    if (panel) panel.setAttribute('aria-hidden', 'true');
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function checkout() {
    if (comingSoon()) {
      if (checkoutBtn) { checkoutBtn.disabled = true; checkoutBtn.setAttribute('aria-disabled', 'true'); }
      showError('Ordering is paused for now. Please check back soon.');
      return;
    }
    if (!cart.length || !checkoutBtn) return;
    showError('');
    checkoutBtn.disabled = true;
    checkoutBtn.textContent = 'Working…';

    fetch(workerUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        items: cart.map(function (item) { return { id: item.id, qty: item.qty }; })
      })
    })
      .then(function (res) {
        return res.json().then(function (data) {
          return { ok: res.ok, data: data };
        }).catch(function () {
          return { ok: res.ok, data: null };
        });
      })
      .then(function (result) {
        var url = result.data && result.data.url;
        if (result.ok && url) {
          window.location.assign(url);
          return;
        }
        var message = (result.data && result.data.error) || 'Checkout is temporarily unavailable. Please try again.';
        fail(message);
      })
      .catch(function () {
        fail("Couldn't reach checkout. Please try again.");
      });
  }

  function fail(message) {
    showError(message);
    if (checkoutBtn) {
      checkoutBtn.disabled = comingSoon() || cart.length === 0;
      checkoutBtn.textContent = 'Checkout';
    }
  }
})();
