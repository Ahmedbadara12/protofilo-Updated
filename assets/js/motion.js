/* Scroll scenes. Content is complete and readable without this file. */
(function () {
  'use strict';
  var root = document.documentElement;
  if (!window.gsap || !window.ScrollTrigger || !root.classList.contains('motion')) {
    root.classList.remove('motion');
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  /* Words, never letters: Arabic letters have to stay joined. */
  document.querySelectorAll('.about__lede > span').forEach(function (block) {
    var words = block.textContent.trim().split(/\s+/);
    block.textContent = '';
    words.forEach(function (word, i) {
      var span = document.createElement('span');
      span.className = 'w';
      span.textContent = word;
      if (i) block.append(' ');
      block.append(span);
    });
  });

  function scrub(trigger, start, end) {
    return { trigger: trigger, start: start, end: end, scrub: 0.5 };
  }

  function build() {
    var lang = '.' + root.getAttribute('data-lang');
    var dir = root.getAttribute('dir') === 'rtl' ? -1 : 1;
    var vw = function (n) { return function () { return window.innerWidth * n / 100 * dir; }; };

    /* Hero: the name parts around the portrait as it leaves.
       Start values are explicit because the CSS entrance may still be running. */
    var hero = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: Object.assign(scrub('.hero', 'top top+=110', 'bottom top'), { invalidateOnRefresh: true })
    });
    gsap.utils.toArray('.name > ' + lang).forEach(function (line, i) {
      hero.fromTo(line, { x: 0, y: 0 }, { x: vw([30, -34, 44][i]) }, 0);
    });
    hero.fromTo('.portrait__cut', { y: 0, yPercent: 0, scale: 1 }, { yPercent: 14, scale: 1.08, transformOrigin: '50% 100%' }, 0);
    hero.fromTo('.stamp', { rotation: 0, y: 0, scale: 1 }, { rotation: 200, y: -60 }, 0);

    /* Record: the figures swell to size one after another */
    gsap.from('.record__num', { scale: 0.3, transformOrigin: dir === 1 ? '0% 100%' : '100% 100%', stagger: 0.15, ease: 'none', scrollTrigger: scrub('.record', 'top bottom', 'top 55%') });

    /* About: light the words up as they are read */
    var words = document.querySelectorAll('.about__lede > ' + lang + ' .w');
    var light = function (st) {
      var n = Math.ceil(st.progress * words.length);
      words.forEach(function (w, i) { w.classList.toggle('is-lit', i < n); });
    };
    ScrollTrigger.create({ trigger: '.about__lede', start: 'top 82%', end: 'bottom 52%', onUpdate: light, onRefresh: light });
    if (document.querySelector('.about__fig img')) {
      gsap.fromTo('.about__fig img', { rotation: -7 * dir, scale: 0.86 }, { rotation: 2 * dir, scale: 1, ease: 'none', scrollTrigger: scrub('.about', 'top bottom', 'center center') });
    }

    /* Flip: the interface comes apart into layers, turns around, and closes in the other language */
    var from = dir === 1 ? 0 : 180;
    var steps = gsap.utils.toArray('.flip__steps p');
    var flip = gsap.timeline({ defaults: { ease: 'power1.inOut' }, scrollTrigger: Object.assign(scrub('.flip', 'top 60%', 'bottom bottom'), { invalidateOnRefresh: true }) });
    var apart = function (n) { return function () { return document.querySelector('.flip__obj').offsetWidth * n; }; };
    flip
      .fromTo('.flip__obj', { '--rx': '34deg', '--rz': 0 + 'deg', '--ry': from + 'deg', '--gap': 0, '--x': 0 },
        { '--rx': '6deg', '--rz': '0deg', '--ry': from + 'deg', '--gap': 0, '--x': 0, duration: 1.2 })
      .to('.flip__obj', { '--rx': '54deg', '--rz': -32 * dir + 'deg', '--gap': apart(0.13), '--x': 1, duration: 2 })
      .to({}, { duration: 0.5 })
      .to('.flip__obj', { '--rx': '14deg', '--rz': '0deg', '--ry': from + 90 + 'deg', '--gap': apart(0.15), '--x': 0.5, duration: 1.6, ease: 'power1.in' })
      .to('.flip__obj', { '--rx': '0deg', '--ry': from + 180 + 'deg', '--gap': 0, '--x': 0, duration: 1.8, ease: 'power2.out' })
      .to({}, { duration: 0.7 })
      .to(steps[0], { autoAlpha: 0, y: -14, duration: 0.3 }, 3.6)
      .fromTo(steps[1], { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 3.9)
      .to(steps[1], { autoAlpha: 0, y: -14, duration: 0.3 }, 5.7)
      .fromTo(steps[2], { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.3 }, 6);

    /* Section titles drive in from the reading edge */
    gsap.utils.toArray('.section__title').forEach(function (title) {
      gsap.from(title, {
        x: vw(-26), ease: 'none',
        scrollTrigger: Object.assign(scrub(title.closest('.section'), 'top 95%', 'top 35%'), { invalidateOnRefresh: true })
      });
    });

    /* Index and jobs: names slide to their column */
    gsap.utils.toArray('.index__name, .job__role').forEach(function (name) {
      gsap.from(name, { x: function () { return Math.min(90, window.innerWidth * 0.04) * dir; }, ease: 'none', scrollTrigger: scrub(name.parentNode, 'top 100%', 'top 80%') });
    });

    /* Deck: a card settles back as the next one covers it */
    var ways = gsap.utils.toArray('.way');
    ways.slice(0, -1).forEach(function (way, i) {
      gsap.to(way, { scale: 0.9 + i * 0.025, ease: 'none', scrollTrigger: scrub(ways[i + 1], 'top bottom', 'top 20%') });
    });

    /* Stack: scattered chips fall into their groups */
    gsap.utils.toArray('.stack__col').forEach(function (col) {
      gsap.from(col.querySelectorAll('li'), {
        y: function (i) { return 110 + (i * 67) % 130; },
        x: function (i) { return ((i * 53) % 90) - 45; },
        rotation: function (i) { return ((i * 41) % 50) - 25; },
        stagger: 0.04, ease: 'power1.out',
        scrollTrigger: scrub(col, 'top 105%', 'top 60%')
      });
    });

    /* Contact: the headline grows to the width of the page */
    gsap.from('.contact__big', {
      scale: 0.35, transformOrigin: dir === 1 ? '0% 100%' : '100% 100%', ease: 'none',
      scrollTrigger: scrub('.contact', 'top 90%', 'top 15%')
    });
  }

  /* Project cards lean with the mouse; a drag lays them flat again */
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.card').forEach(function (card) {
      var flat = function () {
        card.classList.remove('is-lifted');
        card.style.setProperty('--lean-x', '0deg');
        card.style.setProperty('--lean-y', '0deg');
      };
      card.addEventListener('pointermove', function (e) {
        if (e.buttons) { flat(); return; }
        var r = card.getBoundingClientRect();
        var x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
        var y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
        card.classList.add('is-lifted');
        card.style.setProperty('--lean-x', ((0.5 - y) * 9).toFixed(2) + 'deg');
        card.style.setProperty('--lean-y', ((x - 0.5) * 14).toFixed(2) + 'deg');
        card.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        card.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      });
      card.addEventListener('pointerleave', flat);
    });
  }

  /* The object leans towards the mouse */
  var stage = document.querySelector('.flip__pin');
  if (stage && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var leanY = gsap.quickTo('.flip__tilt', 'rotationY', { duration: 0.6, ease: 'power2.out' });
    var leanX = gsap.quickTo('.flip__tilt', 'rotationX', { duration: 0.6, ease: 'power2.out' });
    stage.addEventListener('pointermove', function (e) {
      leanY((e.clientX / window.innerWidth - 0.5) * 16);
      leanX((0.5 - e.clientY / window.innerHeight) * 12);
    });
    stage.addEventListener('pointerleave', function () { leanY(0); leanX(0); });
  }

  var scenes = gsap.context(build);
  window.abMotion = {
    /* after a language change the page mirrors, so every direction is recomputed */
    rebuild: function () {
      scenes.revert();
      scenes = gsap.context(build);
      ScrollTrigger.refresh();
    }
  };
})();
