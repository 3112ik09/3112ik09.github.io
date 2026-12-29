(function () {
  'use strict';

  // Header border after scrolling
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  var menuBtn = document.querySelector('.menu-btn');
  var nav = document.getElementById('site-nav');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }
  menuBtn.addEventListener('click', function () {
    setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });
  document.addEventListener('click', function (e) { if (!header.contains(e.target)) setMenu(false); });

  // Replay the avatar detection on hover or tap, but never mid-run
  var detect = document.getElementById('detect');
  var busyUntil = performance.now() + 1600;
  function replay() {
    if (performance.now() < busyUntil) return;
    busyUntil = performance.now() + 1600;
    detect.classList.remove('run');
    void detect.offsetWidth;
    detect.classList.add('run');
  }
  detect.addEventListener('pointerenter', replay);
  detect.addEventListener('click', replay);
})();
