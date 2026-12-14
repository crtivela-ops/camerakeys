/**
 * "What are you shooting?" picker on the homepage.
 * Each situation has a pre-rendered panel (with its own Add to cart button that
 * js/cart.js already wires up). This script only shows the matching panel.
 */
(function () {
  'use strict';
  var section = document.getElementById('picker');
  if (!section) return;
  var hint = section.querySelector('.picker-hint');
  var panels = section.querySelectorAll('.pick-panel');
  section.addEventListener('change', function (e) {
    var input = e.target;
    if (!input || input.name !== 'shoot') return;
    if (hint) hint.hidden = true;
    panels.forEach(function (panel) {
      panel.hidden = panel.getAttribute('data-for') !== input.value;
    });
  });
})();
