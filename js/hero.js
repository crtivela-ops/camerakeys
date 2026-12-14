/**
 * Fanned keyring hero on the homepage.
 * Hover (mouse), keyboard focus, the "Flip the keys" button or a tap fans the
 * cards out. While the fan is closed a tap/click only opens it; once open, each
 * card is a normal link to its product page. Pure CSS transforms do the motion.
 */
(function () {
  'use strict';
  var fan = document.getElementById('keyfan');
  if (!fan) return;
  var btn = fan.querySelector('.kf-flip');
  var open = false;
  var pinned = false; // opened by tap/click/button, so hover-out does not close it

  function set(v) {
    open = v;
    fan.setAttribute('data-open', v ? 'true' : 'false');
    if (btn) btn.setAttribute('aria-pressed', v ? 'true' : 'false');
  }

  if (btn) {
    btn.addEventListener('click', function () {
      if (open) { pinned = false; set(false); } else { pinned = true; set(true); }
    });
  }

  var stage = fan.querySelector('.keyfan-stage');
  stage.addEventListener('pointerenter', function (e) {
    if (e.pointerType === 'mouse') set(true);
  });
  stage.addEventListener('pointerleave', function (e) {
    if (e.pointerType === 'mouse' && !pinned) set(false);
  });

  // Closed fan: the first tap/click fans the cards instead of following a link.
  stage.addEventListener('click', function (e) {
    var link = e.target.closest ? e.target.closest('.kf-link') : null;
    if (!link) return;
    if (!open) {
      e.preventDefault();
      pinned = true;
      set(true);
    }
  });

  fan.addEventListener('focusin', function (e) {
    var t = e.target;
    if (!t.closest || !t.closest('.kf-link')) return;
    var kb = true; // only keyboard focus fans the cards; a tap's focus must not
    try { kb = t.matches(':focus-visible'); } catch (err) { /* old browser */ }
    if (kb) set(true);
  });
  fan.addEventListener('focusout', function (e) {
    if (pinned) return;
    if (!e.relatedTarget || !fan.contains(e.relatedTarget)) set(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && open) { pinned = false; set(false); }
  });
  // Tap outside the hero closes a fan that was opened by tap.
  document.addEventListener('click', function (e) {
    if (open && pinned && !fan.contains(e.target)) { pinned = false; set(false); }
  });
})();
