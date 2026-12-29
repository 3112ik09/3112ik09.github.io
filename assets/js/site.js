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

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function each(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
  function icon(name) { return '<svg class="icon" aria-hidden="true"><use href="#i-' + name + '"/></svg>'; }
  function watch(fn, margin) {
    return new IntersectionObserver(function (entries) { entries.forEach(fn); }, { rootMargin: margin || '0px' });
  }

  // Reveal on entry. Classes are dropped afterwards so hover movement works.
  var reveals = watch(function (e) {
    if (!e.isIntersecting) return;
    var el = e.target;
    reveals.unobserve(el);
    el.classList.add('in');
    if (!reduced) setTimeout(function () { el.classList.remove('reveal', 'in'); }, 1700);
  }, '0px 0px -8% 0px');
  each('.reveal', function (el) {
    var i = Array.prototype.indexOf.call(el.parentNode.children, el);
    if (el.matches('.card-grid > li')) el.style.setProperty('--d', (i % 3) * 0.07 + 's');
    reveals.observe(el);
  });

  // Count up once. The real number is already in the HTML and is restored at the end.
  function countUp(el) {
    var finalText = el.textContent, to = +el.dataset.count, from = +(el.dataset.from || 0);
    var prefix = el.dataset.prefix || '', suffix = finalText.replace(prefix, '').replace(/[\d.,]/g, '');
    var decimals = (el.dataset.count.split('.')[1] || '').length, comma = finalText.indexOf(',') > 0, t0;
    function frame(t) {
      t0 = t0 || t;
      var p = Math.min((t - t0) / 900, 1);
      if (p === 1) { el.textContent = finalText; return; }
      var v = (from + (to - from) * (1 - Math.pow(1 - p, 3))).toFixed(decimals);
      el.textContent = prefix + (comma ? (+v).toLocaleString('en-US') : v) + suffix;
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if (!reduced) {
    var counts = watch(function (e) { if (e.isIntersecting) { counts.unobserve(e.target); countUp(e.target); } });
    each('[data-count]', function (el) { counts.observe(el); });
  }

  // Current section in the nav
  var links = {};
  each('.site-nav a[href^="#"]', function (a) { links[a.hash.slice(1)] = a; });
  var sections = watch(function (e) {
    var a = links[e.target.id];
    if (e.isIntersecting) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
  }, '-45% 0px -54% 0px');
  Object.keys(links).forEach(function (id) { sections.observe(document.getElementById(id)); });

  // Clips load and play only while on screen, and never by themselves under reduced motion
  var clips = watch(function (e) {
    var v = e.target;
    if (!e.isIntersecting) v.pause(); else if (!v.dataset.stopped) v.play().catch(function () {});
  });
  each('.card-media video', function (v) {
    var b = document.createElement('button');
    var name = v.closest('.card').querySelector('h3').textContent;
    b.type = 'button'; b.className = 'video-btn';
    function sync() {
      b.innerHTML = icon(v.paused ? 'play' : 'pause');
      b.setAttribute('aria-label', (v.paused ? 'Play' : 'Pause') + ' ' + name + ' clip');
    }
    b.addEventListener('click', function () {
      if (v.paused) { delete v.dataset.stopped; v.play().catch(function () {}); } else { v.dataset.stopped = '1'; v.pause(); }
    });
    v.addEventListener('play', sync); v.addEventListener('pause', sync);
    v.parentNode.appendChild(b); sync();
    if (reduced) v.dataset.stopped = '1';
    clips.observe(v);
  });

  // Experience tabs. Without JavaScript all three groups simply show in full.
  var box = document.getElementById('exp-panels'), tablist = document.createElement('div'), tabs = [];
  var panels = Array.prototype.slice.call(box.querySelectorAll('.exp-panel'));
  tablist.className = 'tabs';
  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-label', 'Work at InspektLabs');
  function selectTab(i, focus) {
    tabs.forEach(function (t, n) {
      t.setAttribute('aria-selected', String(n === i));
      t.tabIndex = n === i ? 0 : -1;
      panels[n].hidden = n !== i;
    });
    if (focus) tabs[i].focus();
  }
  panels.forEach(function (p, i) {
    var t = document.createElement('button');
    t.type = 'button'; t.id = 'tab-' + p.id;
    t.textContent = p.querySelector('h4').textContent;
    t.setAttribute('role', 'tab'); t.setAttribute('aria-controls', p.id);
    p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', t.id); p.tabIndex = 0;
    t.addEventListener('click', function () { selectTab(i); });
    t.addEventListener('keydown', function (e) {
      var n = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: panels.length - 1 }[e.key];
      if (n === undefined) return;
      e.preventDefault();
      selectTab((n + panels.length) % panels.length, true);
    });
    tabs.push(t); tablist.appendChild(t);
  });
  box.insertBefore(tablist, box.firstChild);
  box.classList.add('tabbed');
  selectTab(0);

  // Skills marquee: rests off screen, on hover, on focus, or with its button
  var marquee = document.getElementById('marquee');
  if (!reduced) {
    var wrap = document.createElement('div'), mBtn = document.createElement('button'), row = document.createElement('div');
    wrap.className = 'marquee-wrap'; row.className = 'container';
    mBtn.type = 'button'; mBtn.className = 'marquee-btn';
    marquee.parentNode.insertBefore(wrap, marquee);
    wrap.appendChild(marquee); wrap.appendChild(row); row.appendChild(mBtn);
    var setM = function (p) { marquee.classList.toggle('paused', p); mBtn.innerHTML = icon(p ? 'play' : 'pause') + (p ? 'Resume motion' : 'Pause motion'); };
    mBtn.addEventListener('click', function () { setM(!marquee.classList.contains('paused')); mBtn.blur(); });
    setM(false);
    watch(function (e) { marquee.classList.toggle('offscreen', !e.isIntersecting); }).observe(marquee);
  }

  // Copy email
  var copy = document.querySelector('.copy');
  if (navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener('click', function () {
      var label = copy.querySelector('span');
      navigator.clipboard.writeText(copy.dataset.copy).then(function () { label.textContent = 'Copied'; }, function () { label.textContent = 'Could not copy'; })
        .then(function () { setTimeout(function () { label.textContent = 'Copy email'; }, 2000); });
    });
  }

  // Lofi player: YouTube loads only after a click
  var lofiBtn = document.querySelector('.lofi-btn'), lofi = document.getElementById('lofi');
  lofiBtn.hidden = false;
  lofiBtn.addEventListener('click', function () {
    var open = lofi.hidden;
    lofi.hidden = !open;
    lofi.innerHTML = open ? '<iframe src="https://www.youtube-nocookie.com/embed/jfKfPfyJRdk?autoplay=1" title="Lofi music player" allow="autoplay; encrypted-media" allowfullscreen></iframe>' : '';
    lofiBtn.setAttribute('aria-expanded', String(open));
    lofiBtn.querySelector('span').textContent = open ? 'Stop lofi' : 'Play lofi';
  });
})();
