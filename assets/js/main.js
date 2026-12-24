/* Small enhancements. Everything on the page works without this file. */
(function () {
  'use strict';

  var root = document.documentElement;
  var STORE = 'ab-lang';

  /* ---------- Language ---------- */
  function apply(lang) {
    var ar = lang === 'ar';
    root.setAttribute('data-lang', ar ? 'ar' : 'en');
    root.setAttribute('lang', ar ? 'ar' : 'en');
    root.setAttribute('dir', ar ? 'rtl' : 'ltr');
    var btn = document.getElementById('lang');
    if (btn) btn.setAttribute('aria-label', ar ? 'Switch to English' : 'التبديل إلى العربية');
    try { localStorage.setItem(STORE, ar ? 'ar' : 'en'); } catch (e) {}
  }

  var saved = null;
  try { saved = localStorage.getItem(STORE); } catch (e) {}
  if (saved === 'ar') apply('ar');

  /* ---------- Language flip ---------- */
  var calm = window.matchMedia('(prefers-reduced-motion: reduce)');
  var MOVERS = '.site-head, .brand, .nav a, .head-tools, .hero__meta > span, .portrait, ' +
    '.hero__role, .hero__actions, .hero__lede, .hero__bottom > div, .record__cell, .about__fig, .about__txt, ' +
    '.section__title-wrap, .section__note, .rail-head, .rail, .index__row, .way, ' +
    '.stack__col, .job, .contact__big, .contact__mail, .contact__actions, .contact__grid > *';
  var named = [];
  var flips = 0;

  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function onScreen(el) {
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
  }
  function setName(el, name) {
    el.style.viewTransitionName = name;
    named.push(el);
  }
  function clearNames() {
    named.forEach(function (el) { el.style.viewTransitionName = ''; });
    named = [];
  }
  function nameLines() {
    each(document.querySelectorAll('.name > .' + root.getAttribute('data-lang')), function (el, i) {
      if (onScreen(el)) setName(el, 'line-' + (i + 1));
    });
  }

  /* The two languages run to different lengths: keep the section being read in place. */
  function applyInPlace(lang) {
    var anchor = null, top = 0, focus = railFocus();
    if (window.scrollY > 0) {
      Array.prototype.some.call(document.querySelectorAll('main > section'), function (s) {
        var r = s.getBoundingClientRect();
        if (r.bottom <= window.innerHeight * 0.35) return false;
        anchor = s; top = r.top;
        return true;
      });
    }
    apply(lang);
    measureRail();
    if (window.abMotion) window.abMotion.rebuild();
    if (anchor) window.scrollBy(0, anchor.getBoundingClientRect().top - top);
    if (pinned) followPage(); else railTo(focus);
  }

  /* ---------- Menu on small screens ---------- */
  var menu = document.getElementById('menu');
  var nav = document.getElementById('nav');
  if (menu && nav) {
    var setMenu = function (open) {
      menu.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    };
    menu.addEventListener('click', function () { setMenu(menu.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('click', function (e) { if (!e.target.closest('.site-head')) setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); menu.focus(); }
    });
  }

  var toggle = document.getElementById('lang');
  if (toggle) {
    toggle.addEventListener('click', function () {
      var next = root.getAttribute('data-lang') === 'ar' ? 'en' : 'ar';
      root.classList.remove('intro');
      if (!document.startViewTransition || calm.matches) { applyInPlace(next); return; }

      var id = ++flips;
      clearNames();
      nameLines();
      each(document.querySelectorAll(MOVERS), function (el, i) {
        if (onScreen(el)) setName(el, 'mv-' + i);
      });
      var vt = document.startViewTransition(function () {
        applyInPlace(next);
        /* the English lines hand their names to the Arabic ones, and back */
        each(document.querySelectorAll('.name > span'), function (el) { el.style.viewTransitionName = ''; });
        nameLines();
      });
      vt.ready.catch(function () { /* skipped: the language has still changed */ });
      vt.finished.then(function () { if (id === flips) clearNames(); });
    });
  }

  /* The entrance plays once; drop its class so a flip never replays it. */
  if (root.classList.contains('intro')) {
    setTimeout(function () { root.classList.remove('intro'); }, 2000);
  }

  /* ---------- Work rail: arrows + drag ---------- */
  var rail = document.getElementById('rail');
  var cards = rail ? rail.querySelectorAll('.card') : [];
  var work = document.getElementById('work');
  var pinned = false;   /* true while page scroll drives the rail */
  var lastSet = 0;      /* last rail position written by the page */

  function railMax() { return rail ? Math.max(0, rail.scrollWidth - rail.clientWidth) : 0; }
  function railSign() { return root.getAttribute('dir') === 'rtl' ? -1 : 1; }
  /* Which card is in focus, as a fraction: 0 is the first card. */
  function railFocus() {
    var max = railMax();
    return max ? Math.abs(rail.scrollLeft) / max * (cards.length - 1) : 0;
  }
  function railDepth() {
    if (calm.matches) return;
    var focus = railFocus();
    each(cards, function (card, i) { card.style.setProperty('--d', (i - focus).toFixed(3)); });
  }
  function railTo(focus) {
    if (!rail) return;
    rail.scrollLeft = focus / (cards.length - 1) * railMax() * railSign();
    railDepth();
  }

  /* Pin the section when it fits: one pixel of page scroll is one pixel of rail. */
  function measureRail() {
    if (!rail) return;
    var head = document.querySelector('.site-head').offsetHeight;
    root.style.setProperty('--head', head + 'px');
    work.style.height = '';
    pinned = false;
    work.classList.remove('is-pinned');
    if (calm.matches || window.innerWidth <= 900) return;
    work.classList.add('is-pinned');
    var pin = work.querySelector('.work__pin');
    pin.style.height = 'auto';
    var fits = pin.offsetHeight + 16 <= window.innerHeight - head;
    pin.style.height = '';
    if (!fits) { work.classList.remove('is-pinned'); return; }
    work.style.height = pin.offsetHeight + railMax() + 'px';
    pinned = true;
  }
  function pinTop() { return document.querySelector('.site-head').offsetHeight; }
  function followPage() {
    if (!pinned) return;
    var want = Math.min(railMax(), Math.max(0, pinTop() - work.getBoundingClientRect().top));
    if (Math.abs(Math.abs(rail.scrollLeft) - want) > 1.5) {
      lastSet = want;
      rail.scrollLeft = want * railSign();
    }
  }

  if (rail) {
    var queued = false;
    var tick = function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; followPage(); railDepth(); });
    };
    window.addEventListener('scroll', tick, { passive: true });
    rail.addEventListener('scroll', function () {
      var pos = Math.abs(rail.scrollLeft);
      /* moved by arrows, drag, trackpad or focus: bring the page along */
      if (pinned && Math.abs(pos - lastSet) > 2) {
        lastSet = pos;
        window.scrollTo(0, work.getBoundingClientRect().top + window.scrollY - pinTop() + pos);
      }
      tick();
    }, { passive: true });
    window.addEventListener('resize', function () { measureRail(); tick(); });
    if (document.fonts) document.fonts.ready.then(function () {
      measureRail(); tick();
      if (window.ScrollTrigger) window.ScrollTrigger.refresh();
    });
    measureRail();
    railDepth();
    /* dragging an image or link should move the rail, not lift a ghost copy */
    rail.addEventListener('dragstart', function (e) { e.preventDefault(); });

    var step = function () {
      var card = rail.querySelector('.card');
      return card ? card.getBoundingClientRect().width + 24 : 360;
    };
    /* pinned: the page is what scrolls, and the rail follows it */
    var slide = function (left) {
      if (pinned) window.scrollBy({ top: left * railSign(), behavior: 'smooth' });
      else rail.scrollBy({ left: left, behavior: 'smooth' });
    };
    var dirSign = function () {
      return root.getAttribute('dir') === 'rtl' ? -1 : 1;
    };

    Array.prototype.forEach.call(document.querySelectorAll('[data-rail]'), function (btn) {
      btn.addEventListener('click', function () {
        var amount = step() * (btn.getAttribute('data-rail') === 'next' ? 1 : -1) * dirSign();
        slide(amount);
      });
    });

    var sync = function () {
      var max = rail.scrollWidth - rail.clientWidth - 2;
      var pos = Math.abs(rail.scrollLeft);
      var prev = document.querySelector('[data-rail="prev"]');
      var next = document.querySelector('[data-rail="next"]');
      if (prev) prev.disabled = pos <= 2;
      if (next) next.disabled = pos >= max;
    };
    rail.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    sync();

    /* drag to scroll (mouse only; touch already scrolls) */
    var down = false, startX = 0, startLeft = 0, moved = false;
    rail.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false;
      startX = e.clientX; startLeft = rail.scrollLeft;
      rail.classList.add('is-dragging');
    });
    rail.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      if (Math.abs(dx) > 4) moved = true;
      rail.scrollLeft = startLeft - dx;
    });
    var end = function () {
      if (!down) return;
      down = false;
      rail.classList.remove('is-dragging');
      sync();
    };
    rail.addEventListener('pointerup', end);
    rail.addEventListener('pointerleave', end);
    rail.addEventListener('pointercancel', end);
    /* a drag should not follow the card link */
    rail.addEventListener('click', function (e) {
      if (moved) { e.preventDefault(); moved = false; }
    }, true);
    /* keyboard */
    rail.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        slide((e.key === 'ArrowRight' ? 1 : -1) * step());
      }
    });
  }
})();
