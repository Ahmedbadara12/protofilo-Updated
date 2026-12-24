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
    gsap.fromTo('.about__fig img', { rotation: -7 * dir, scale: 0.86 }, { rotation: 2 * dir, scale: 1, ease: 'none', scrollTrigger: scrub('.about', 'top bottom', 'center center') });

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
