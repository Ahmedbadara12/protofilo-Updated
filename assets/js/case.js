/* Case study demos. Each one is a small working copy of a rule from the project it belongs to. */
(function () {
  'use strict';
  Array.prototype.forEach.call(document.querySelectorAll('.demo[data-demo]'), run);

  function run(root) {
  var $ = function (s) { return root.querySelector(s); };
  var all = function (s) { return Array.prototype.slice.call(root.querySelectorAll(s)); };
  var ar = function () { return document.documentElement.getAttribute('data-lang') === 'ar'; };
  var t = function (en, arabic) { return '<span class="en">' + en + '</span><span class="ar">' + arabic + '</span>'; };
  /* attributes and <option> cannot hold both languages, so those demos redraw on a switch */
  var onLang = function (fn) {
    new MutationObserver(fn).observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] });
  };
  root.addEventListener('submit', function (e) { e.preventDefault(); });

  var demos = {

    /* Employee portal: the fields follow the chosen process. */
    paperwork: function () {
      function apply() {
        var process = root.elements.process.value;
        var required = [];
        all('.demo__field[data-for]').forEach(function (field) {
          var input = field.querySelector('input');
          var on = field.getAttribute('data-for').split(' ').indexOf(process) > -1;
          field.hidden = !on;
          if (on) required.push("'" + input.name + "'");
          else input.value = '';
        });
        $('#rule').textContent = 'required: [' + required.join(', ') + ']';
      }
      root.addEventListener('change', function (e) { if (e.target.name === 'process') apply(); });
      apply();
    },

    /* Certification: a time without a zone is local time to the browser unless we say it is UTC. */
    timezone: function () {
      var WALL = '2026-12-15T09:00:00';
      var show = function (date, zone) {
        return new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: zone }).format(date);
      };
      function apply() {
        var zone = root.elements.zone.value;
        var fixed = root.elements.fix.checked;
        var real = show(new Date(WALL + 'Z'), zone);
        /* what a browser in that city makes of the same text when it has no zone */
        var slot = fixed ? real : '09:00';
        var gap = Math.abs(parseInt(slot, 10) - parseInt(real, 10));
        gap = Math.min(gap, 24 - gap);
        $('#slot').textContent = slot;
        $('#session').textContent = real;
        $('#verdict').className = 'demo__verdict ' + (gap ? 'is-bad' : 'is-good');
        $('#verdict').innerHTML = gap
          ? t('The two screens are ' + gap + (gap === 1 ? ' hour' : ' hours') + ' apart. Which one does the candidate trust?',
              'بين الشاشتين فرق ' + (gap === 1 ? 'ساعة' : gap === 2 ? 'ساعتين' : gap > 10 ? gap + ' ساعة' : gap + ' ساعات') + '. أيّهما يصدّق المرشّح؟')
          : fixed ? t('One exam, one time.', 'اختبار واحد، ووقت واحد.')
            : t('They match, but only because London is on UTC in December. The bug would come back in summer.',
                'متطابقتان، لكن فقط لأن لندن على توقيت UTC في ديسمبر. سيعود الخطأ في الصيف.');
        $('#rule').textContent = fixed ? "new Date('" + WALL + "Z')" : "new Date('" + WALL + "')";
      }
      root.addEventListener('change', apply);
      apply();
    },

    /* Certification platform: one list of pages builds the menu, and the address checks the same access. */
    access: function () {
      var pages = [
        ['candidate', 'dashboard', 0, 'Dashboard', 'لوحة التحكم'], ['candidate', 'qualifications', 0, 'Catalogue', 'الكتالوج'], ['candidate', 'exams', 1, 'My exams', 'اختباراتي'], ['candidate', 'certificates', 1, 'My certificates', 'شهاداتي'],
        ['tutor', 'dashboard', 0, 'Dashboard', 'لوحة التحكم'], ['tutor', 'training-sessions', 1, 'My sessions', 'جلساتي'], ['tutor', 'materials', 1, 'Training materials', 'مواد التدريب'],
        ['operations', 'dashboard', 0, 'Dashboard', 'لوحة التحكم'], ['operations', 'qualifications', 1, 'Qualifications', 'المؤهلات'], ['operations', 'exam-operations/question-banks', 1, 'Question banks', 'بنوك الأسئلة'], ['operations', 'centre-registration', 1, 'Centre registration', 'تسجيل المراكز']
      ].map(function (p) { return { portal: p[0], url: '/' + p[0] + '/' + p[1], locked: p[2], name: t(p[3], p[4]) }; });
      var off = {}, address = $('#p-address');
      address.innerHTML = pages.map(function (p) { return '<option>' + p.url + '</option>'; }).join('');
      address.value = '/candidate/exams';
      var portal = function () { return root.elements.portal.value; };
      var mine = function () { return pages.filter(function (p) { return p.portal === portal(); }); };
      function draw() {
        $('#p-menu').innerHTML = mine().filter(function (p) { return !off[p.url]; }).map(function (p) { return '<li' + (p.url === address.value ? ' class="on"' : '') + '>' + p.name + '</li>'; }).join('');
        var page = pages.filter(function (p) { return p.url === address.value; })[0];
        var stranger = page.portal !== portal(), refused = stranger || off[page.url];
        $('#p-verdict').className = 'demo__verdict ' + (refused ? 'is-bad' : 'is-good');
        $('#p-verdict').innerHTML = (stranger ? t('This page belongs to another portal.', 'هذه الصفحة تخص بوابة أخرى.')
          : refused ? t('No access, and a message says so.', 'لا صلاحية، وتظهر رسالة توضّح ذلك.') : t('The page opens.', 'تُفتح الصفحة.'))
          + (refused ? ' ' + t('You land on', 'وتصل إلى') + ' <bdi dir="ltr">/' + portal() + '/dashboard</bdi>' : '');
      }
      function switches() {
        $('#p-access').innerHTML = mine().filter(function (p) { return p.locked; }).map(function (p) {
          return '<label class="switch"><input type="checkbox" data-url="' + p.url + '"' + (off[p.url] ? '' : ' checked') + '><i aria-hidden="true"></i><span>' + p.name + '</span></label>';
        }).join('');
      }
      root.addEventListener('change', function (e) {
        var url = e.target.getAttribute('data-url');
        if (url) off[url] = !e.target.checked;
        if (e.target.name === 'portal') switches();
        draw();
      });
      switches();
      draw();
    },

    /* Certification exam: a reply only counts for the version of the answer it was sent with. */
    answers: function () {
      var names = { a: ['Check the area is safe', 'أتأكد أن المكان آمن'], b: ['Move them to a chair', 'أنقله إلى كرسي'], c: ['Give them water', 'أعطيه ماءً'] };
      var none = t('No answer yet', 'لا إجابة بعد');
      var label = function (x) { return x.a ? t(names[x.a][0], names[x.a][1]) : none; };
      var mine, server, flight, state, again, timer;
      function reset() {
        clearTimeout(timer);
        mine = { a: '', v: 0 }; server = { a: '', v: 0 }; flight = null; state = ''; again = false;
        draw();
      }
      function send() {
        flight = { a: mine.a, v: mine.v };
        state = 'saving';
        timer = setTimeout(function () {
          var current = flight.v === mine.v;
          server = flight;
          flight = null;
          if (root.elements.versions.checked && !current) { again = true; send(); } else { state = 'saved'; }
          draw();
        }, 3000);
      }
      function draw() {
        all('[data-answer]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-answer') === mine.a)); });
        $('#a-mine').innerHTML = label(mine);
        $('#a-server').innerHTML = label(server);
        $('#a-minev').textContent = 'version: ' + mine.v;
        $('#a-serverv').textContent = 'version: ' + server.v;
        $('#a-state').innerHTML = state === 'saved' ? t('Saved', 'تم الحفظ') : state === 'saving' ? t('Saving', 'جارٍ الحفظ') : state === 'dirty' ? t('Unsaved changes', 'تغييرات غير محفوظة') : t('Not saved', 'لم يتم الحفظ');
        $('#a-flight').hidden = !flight;
        if (flight) $('#a-flight').innerHTML = t('Version ' + flight.v + ' is on its way', 'الإصدار ' + flight.v + ' في الطريق') + '<i></i>';
        var wrong = state === 'saved' && server.v !== mine.v;
        $('#a-verdict').className = 'demo__verdict ' + (wrong ? 'is-bad' : state === 'saved' ? 'is-good' : '');
        $('#a-verdict').innerHTML = !state ? t('Pick an answer.', 'اختر إجابة.')
          : wrong ? t('The page says Saved, but the server has the old answer.', 'الصفحة تقول «تم الحفظ»، لكن لدى الخادم الإجابة القديمة.')
            : state === 'saved' ? t('Saved, and both sides have the same answer.', 'تم الحفظ، والإجابة واحدة عند الطرفين.')
              : state === 'dirty' ? t('You changed it while the first one is still on its way.', 'غيّرتها والأولى ما زالت في الطريق.')
                : again ? t('That reply was for an older version, so the new one is sent too.', 'كان ذلك الرد لإصدار أقدم، فأُرسل الجديد أيضاً.')
                  : t('Saving. Change your mind before it lands.', 'جارٍ الحفظ. غيّر رأيك قبل أن يصل.');
      }
      root.addEventListener('click', function (e) {
        var b = e.target.closest('[data-answer]');
        if (!b || b.getAttribute('data-answer') === mine.a) return;
        mine = { a: b.getAttribute('data-answer'), v: mine.v + 1 };
        again = false;
        if (flight) state = 'dirty'; else send();
        draw();
      });
      root.addEventListener('change', reset);
      reset();
    },

    /* Certification library: a book draws the open page and three on each side, never the whole file. */
    book: function () {
      var PAGES = 240, AHEAD = 3;
      var at = 0, drawn = {}, busy = false;
      var left = $('#b-left'), right = $('#b-right'), leaf = $('#b-leaf'), strip = $('#b-strip');
      strip.innerHTML = new Array(PAGES + 1).join('<i></i>');
      function page(i) {
        if (i < 0 || i >= PAGES) return '';
        if (i === 0) return '<div class="page page--cover"><b>' + t('First aid at work', 'الإسعافات الأولية في العمل') + '</b><span>' + t(PAGES + ' pages', PAGES + ' صفحة') + '</span></div>';
        var lines = '';
        for (var n = 0; n < 9; n++) lines += '<i style="width:' + (n % 4 === 3 ? 48 : 82 + (i * 7 + n * 5) % 18) + '%"></i>';
        return '<div class="page">' + (i % 6 === 1 ? '<b>' + t('Unit ' + (Math.floor(i / 6) + 1), 'الوحدة ' + (Math.floor(i / 6) + 1)) + '</b>' : '') + lines + '<span>' + (i + 1) + '</span></div>';
      }
      var spread = function (i) { return i === 0 ? [-1, 0] : [i, i + 1]; };
      function draw() {
        for (var i = Math.max(0, at - AHEAD); i <= Math.min(PAGES - 1, at + AHEAD); i++) drawn[i] = true;
        var open = spread(at);
        Array.prototype.forEach.call(strip.children, function (c, i) { c.className = open.indexOf(i) > -1 ? 'now' : drawn[i] ? 'on' : ''; });
        $('#b-count').textContent = Object.keys(drawn).length;
        $('#b-prev').disabled = at === 0;
        $('#b-next').disabled = at >= PAGES - 1;
      }
      function turn(step) {
        var to = at === 0 && step > 0 ? 1 : at === 1 && step < 0 ? 0 : at + step * 2;
        if (busy || to < 0 || to >= PAGES) return;
        var from = spread(at), next = spread(to), ahead = step > 0;
        at = to;
        draw();
        var settle = function () { left.innerHTML = page(next[0]); right.innerHTML = page(next[1]); leaf.hidden = true; busy = false; };
        if (matchMedia('(prefers-reduced-motion: reduce)').matches || !leaf.animate) return settle();
        busy = true;
        /* the leaf carries one page on each face; what it uncovers is already in place */
        leaf.children[0].innerHTML = page(ahead ? from[1] : next[1]);
        leaf.children[1].innerHTML = page(ahead ? next[0] : from[0]);
        if (ahead) right.innerHTML = page(next[1]); else left.innerHTML = page(next[0]);
        leaf.hidden = false;
        var flat = 'rotateY(0deg)', over = 'rotateY(-180deg)';
        leaf.animate({ transform: ahead ? [flat, over] : [over, flat] }, { duration: 700, easing: 'cubic-bezier(.45,.05,.3,1)' }).onfinish = settle;
      }
      $('#b-next').addEventListener('click', function () { turn(1); });
      $('#b-prev').addEventListener('click', function () { turn(-1); });
      $('#b-book').addEventListener('keydown', function (e) {
        var step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (step) { e.preventDefault(); turn(step); }
      });
      right.innerHTML = page(0);
      draw();
    },

    /* Learning platform: one brand colour from the server paints the whole product. */
    theme: function () {
      var rgb = function (hex) { return [1, 3, 5].map(function (i) { return parseInt(hex.slice(i, i + 2), 16); }); };
      var light = function (c) {
        var v = c.map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); });
        return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
      };
      function apply(hex) {
        var c = rgb(hex), l = light(c);
        var white = 1.05 / (l + 0.05), dark = (l + 0.05) / (light(rgb('#130B3B')) + 0.05);
        var ui = $('.lms');
        ui.style.setProperty('--primary', hex);
        ui.style.setProperty('--primary-rgb', c.join(', '));
        ui.style.setProperty('--btn-text', white >= 4.5 || white >= dark ? '#ffffff' : '#130B3B');
        ui.style.setProperty('--on-white', white >= 4.5 ? hex : '#130B3B');
        $('#rule').textContent = '--primary: ' + hex + ';  --primary-rgb: ' + c.join(', ') + ';';
      }
      root.addEventListener('input', function (e) {
        if (e.target.name === 'brand') apply(e.target.value);
        if (e.target.type === 'color') {
          all('[name=brand]').forEach(function (r) { r.checked = false; });
          apply(e.target.value);
        }
      });
      apply(root.elements.brand.value);
    },

    /* Admin console: the server sends one row per plan and feature; the form needs each feature once. */
    plans: function () {
      var names = { courses: ['Courses', 'الدورات'], exams: ['Question banks', 'بنوك الأسئلة'], live: ['Live sessions', 'الجلسات المباشرة'], certs: ['Certificates', 'الشهادات'], sso: ['Single sign-on', 'الدخول الموحّد'] };
      var plans = { starter: ['Starter', 'courses certs'], professional: ['Professional', 'courses exams live certs'], 'professional-copy': ['Professional (Copy)', 'courses exams certs'] };
      var rows = [];
      Object.keys(plans).forEach(function (p) { Object.keys(names).forEach(function (f) { rows.push({ plan: p, feature: f, on: plans[p][1].split(' ').indexOf(f) > -1 }); }); });
      function apply() {
        var id = root.elements.plan.value;
        var base = id.replace(/-copy(-[0-9]+)?$/, '');
        root.elements.planname.value = base + '-copy';
        root.elements.display.value = plans[id][0] + ' (Copy)';
        var seen = {};
        rows.forEach(function (r) { seen[r.feature] = seen[r.feature] || r.plan === id && r.on; });
        $('#features').innerHTML = Object.keys(seen).map(function (f) {
          return '<label class="switch"><input type="checkbox"' + (seen[f] ? ' checked' : '') + '><i aria-hidden="true"></i>' + t(names[f][0], names[f][1]) + '</label>';
        }).join('');
        $('#rule').textContent = rows.length + ' rows → ' + Object.keys(seen).length + ' switches,  isDefault: false';
      }
      root.addEventListener('change', function (e) { if (e.target.name === 'plan') apply(); });
      apply();
    },

    /* School system: a specialisation taken in one choice leaves the other lists. */
    choices: function () {
      var spec = { prog: ['Programming', 'البرمجة'], elec: ['Electronics', 'الإلكترونيات'], mecha: ['Mechatronics', 'الميكاترونكس'], nets: ['Networks', 'الشبكات'], solar: ['Renewable energy', 'الطاقة المتجددة'], acc: ['Accounting', 'المحاسبة'], logi: ['Logistics', 'اللوجستيات'], hotel: ['Hospitality', 'الضيافة'] };
      var schools = { north: ['prog', 'elec', 'mecha', 'nets', 'solar', 'acc', 'logi'], south: ['nets', 'solar', 'acc', 'logi', 'hotel', 'prog'] };
      var picks = ['prog', 'nets', '', '', ''];
      var selects = all('select');
      function draw() {
        var open = schools[root.elements.school.value];
        selects.forEach(function (s, i) {
          var free = open.filter(function (id) { return picks.indexOf(id) < 0 || picks[i] === id; });
          s.innerHTML = '<option value="">' + (ar() ? 'اختر' : 'Choose') + '</option>' + free.map(function (id) {
            return '<option value="' + id + '">' + spec[id][ar() ? 1 : 0] + '</option>';
          }).join('');
          s.value = picks[i];
        });
        var n = picks.filter(Boolean).length;
        $('#verdict').className = 'demo__verdict ' + (n === 5 ? 'is-good' : '');
        $('#verdict').innerHTML = n === 5
          ? t('Five different choices, ready to send.', 'خمس رغبات مختلفة، جاهزة للإرسال.')
          : t((5 - n) + (n === 4 ? ' choice' : ' choices') + ' to go, ' + (open.length - n) + ' specialisations still open.',
              'المتبقي من الرغبات: ' + (5 - n) + '، والتخصصات المتاحة: ' + (open.length - n) + '.');
      }
      root.addEventListener('change', function (e) {
        if (e.target.name === 'school') picks = ['', '', '', '', ''];
        else picks[selects.indexOf(e.target)] = e.target.value;
        draw();
      });
      onLang(draw);
      draw();
    },

    /* Sanad: a claim must equal the sum of its lines. */
    claim: function () {
      var money = function (n) { return n.toLocaleString('en-US', { maximumFractionDigits: 2 }); };
      var num = function (el) { return Math.max(0, Number(el.value) || 0); };
      function apply() {
        var total = 0;
        all('.claim__line').forEach(function (line) {
          var i = line.querySelectorAll('input');
          var sum = num(i[0]) * num(i[1]);
          line.querySelector('output').textContent = money(sum);
          total += sum;
        });
        var amount = num(root.elements.amount);
        var off = amount - total;
        var bad = total <= 0 || (amount > 0 && Math.abs(off) > 0.5);
        $('#total').textContent = money(total);
        $('#send').disabled = bad;
        $('#verdict').className = 'demo__verdict ' + (bad ? 'is-bad' : 'is-good');
        $('#verdict').innerHTML = total <= 0 ? t('Add at least one line with a price.', 'أضف بنداً واحداً على الأقل بسعر.')
          : bad ? t('The claim is ' + money(Math.abs(off)) + (off > 0 ? ' more' : ' less') + ' than its lines.', 'المبلغ المطلوب ' + (off > 0 ? 'أكثر' : 'أقل') + ' من مجموع البنود بـ ' + money(Math.abs(off)) + '.')
            : t('The claim matches its lines.', 'المبلغ يطابق البنود.');
        $('#sent').hidden = true;
      }
      root.addEventListener('input', apply);
      $('#send').addEventListener('click', function () { $('#sent').hidden = false; });
      apply();
    },

    /* FX Lens: rates of very different sizes share one axis once each starts at 100. */
    rebase: function () {
      var days = ['2026-09-24', '2026-09-30', '2026-10-06', '2026-10-12', '2026-10-16', '2026-10-22', '2026-10-28', '2026-11-03', '2026-11-09', '2026-11-13', '2026-11-19', '2026-11-25', '2026-12-01', '2026-12-07', '2026-12-11', '2026-12-17', '2026-12-23'];
      var data = {
        USD: [1.1367, 1.1355, 1.1269, 1.1181, 1.1253, 1.1205, 1.1133, 1.1179, 1.1193, 1.1052, 1.0992, 1.0935, 1.0907, 1.0865, 1.082, 1.0711, 1.0678],
        GBP: [0.85986, 0.85463, 0.8488, 0.84478, 0.84385, 0.8377, 0.83785, 0.83358, 0.8343, 0.83559, 0.83581, 0.8373, 0.83543, 0.8367, 0.83505, 0.83848, 0.8367],
        JPY: [180.57, 178.27, 178.15, 177.33, 177.82, 175.97, 175.86, 176.95, 176.79, 176.83, 175.84, 174.22, 174.37, 174.31, 174.42, 172.65, 172.73]
      };
      var colour = { USD: '#3B2BFF', GBP: '#E8590C', JPY: '#00998A' };
      var codes = Object.keys(data);
      var W, H = 340, L = 44, R = 50, T = 14, B = 34, at = days.length - 1, rows, lo, hi;
      var box = $('#plot');
      var x = function (i) { return L + i / (days.length - 1) * (W - L - R); };
      var y = function (v) { return T + (hi - v) / (hi - lo) * (H - T - B); };
      var day = function (d) { return new Date(d + 'T00:00Z').toLocaleDateString(ar() ? 'ar-EG-u-nu-latn' : 'en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' }); };
      function draw() {
        var raw = root.elements.mode.value === 'raw';
        W = Math.max(280, box.clientWidth);
        rows = {};
        codes.forEach(function (c) { rows[c] = data[c].map(function (v) { return raw ? v : v / data[c][0] * 100; }); });
        lo = raw ? 0 : 93; hi = raw ? 200 : 101;
        var ticks = raw ? [0, 50, 100, 150, 200] : [94, 96, 98, 100];
        /* keep the end labels readable when lines end close together */
        var ends = codes.map(function (c) { return { c: c, y: y(rows[c][at0()]) }; }).sort(function (a, b) { return a.y - b.y; });
        for (var i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 17) ends[i].y = ends[i - 1].y + 17;
        var spill = ends[ends.length - 1].y - (H - B);
        if (spill > 0) ends.forEach(function (e) { e.y -= spill; });
        box.innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + (ar() ? 'سعر اليورو مقابل ثلاث عملات من سبتمبر إلى ديسمبر ٢٠٢٦. القيم في الجدول بالأسفل.' : 'The euro against three currencies, September to December 2026. The values are in the table below.') + '">'
          + ticks.map(function (v) { return '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="rgba(19,11,59,.12)"/><text x="' + (L - 10) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + v + '</text>'; }).join('')
          + [0, 8, 16].map(function (i) { return '<text x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="' + (i === 0 ? 'start' : i === 16 ? 'end' : 'middle') + '">\u2068' + (ar() ? '\u200F' : '') + day(days[i]) + '\u2069</text>'; }).join('')
          + '<line id="cross" y1="' + T + '" y2="' + (H - B) + '" stroke="#5A5384"/>'
          + codes.map(function (c) { return '<path fill="none" stroke="' + colour[c] + '" stroke-width="2" stroke-linejoin="round" d="' + rows[c].map(function (v, i) { return (i ? 'L' : 'M') + x(i).toFixed(1) + ',' + y(v).toFixed(1); }).join('') + '"/><circle data-c="' + c + '" r="4.5" fill="' + colour[c] + '" stroke="#fff" stroke-width="2"/>'; }).join('')
          + ends.map(function (e) { return '<text class="end" x="' + (W - R + 10) + '" y="' + (e.y + 5) + '">' + e.c + '</text>'; }).join('') + '</svg>';
        point(at);
        $('#rule').textContent = raw ? 'row[code] = value' : 'row[code] = value / first * 100';
        $('#table').innerHTML = '<thead><tr><th>' + (ar() ? 'التاريخ' : 'Date') + '</th>' + codes.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody>' + days.map(function (d, i) { return '<tr><td>' + day(d) + '</td>' + codes.map(function (c) { return '<td>' + rows[c][i].toFixed(raw ? (c === 'JPY' ? 2 : 4) : 1) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
      }
      function at0() { return days.length - 1; }
      function point(i) {
        at = i;
        var raw = root.elements.mode.value === 'raw';
        var line = $('#cross');
        line.setAttribute('x1', x(i)); line.setAttribute('x2', x(i));
        codes.forEach(function (c) { var dot = box.querySelector('[data-c=' + c + ']'); dot.setAttribute('cx', x(i)); dot.setAttribute('cy', y(rows[c][i])); });
        $('#read').innerHTML = '<b>' + day(days[i]) + '</b>' + codes.map(function (c) { return '<span><i style="background:' + colour[c] + '"></i>' + c + ' <bdi>' + rows[c][i].toFixed(raw ? (c === 'JPY' ? 2 : 4) : 1) + '</bdi></span>'; }).join('');
      }
      box.addEventListener('pointermove', function (e) {
        var r = box.getBoundingClientRect();
        point(Math.max(0, Math.min(days.length - 1, Math.round((e.clientX - r.left - L) / (W - L - R) * (days.length - 1)))));
      });
      box.addEventListener('pointerleave', function () { point(days.length - 1); });
      box.addEventListener('keydown', function (e) {
        var step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (step) { e.preventDefault(); point(Math.max(0, Math.min(days.length - 1, at + step))); }
      });
      root.addEventListener('change', draw);
      var width = box.clientWidth;
      new ResizeObserver(function () { if (box.clientWidth !== width) { width = box.clientWidth; draw(); } }).observe(box);
      onLang(draw);
      draw();
    },

    /* Fieldnotes: writes land here first, wait in a queue, and never overwrite a newer copy silently. */
    outbox: function () {
      var cols = { backlog: ['Backlog', 'قائمة الانتظار'], today: ['Today', 'اليوم'], done: ['Done', 'منتهية'] };
      var name = function (c) { return t(cols[c][0], cols[c][1]); };
      var online = true, pending = false, clash = false;
      var server = { col: 'backlog', v: 1 }, mine = { col: 'backlog', v: 1 };
      function sync() {
        if (!online || clash) return;
        if (!pending) { mine = { col: server.col, v: server.v }; return; }
        if (server.v > mine.v) { clash = true; return; }
        server = { col: mine.col, v: server.v + 1 };
        mine.v = server.v;
        pending = false;
      }
      function draw() {
        root.elements.net.checked = online;
        all('[data-move]').forEach(function (b) { b.disabled = clash; b.setAttribute('aria-pressed', String(b.getAttribute('data-move') === mine.col)); });
        $('#mine').innerHTML = name(mine.col);
        $('#theirs').innerHTML = name(server.col);
        $('#minev').textContent = 'version: ' + mine.v;
        $('#theirsv').textContent = 'version: ' + server.v;
        $('#clash').hidden = !clash;
        $('#keep').innerHTML = t('Keep mine: ', 'أبقِ نسختي: ') + name(mine.col);
        $('#take').innerHTML = t("Take Sara's: ", 'خذ نسخة سارة: ') + name(server.col);
        $('#verdict').className = 'demo__verdict ' + (clash ? 'is-bad' : pending ? '' : 'is-good');
        $('#verdict').innerHTML = clash ? t('Sara saved first. Nothing is overwritten until you choose.', 'سارة حفظت أولاً. لن يُستبدل شيء حتى تختار.')
          : pending ? t('Saved on this device. One change is waiting for the network.', 'محفوظ على هذا الجهاز. تغيير واحد ينتظر الشبكة.')
            : online ? t('Both copies agree.', 'النسختان متطابقتان.') : t('Offline. The board still works, so move the card.', 'بلا اتصال، واللوحة ما زالت تعمل. حرّك البطاقة.');
      }
      root.addEventListener('change', function (e) { if (e.target.name === 'net') { online = e.target.checked; sync(); draw(); } });
      root.addEventListener('click', function (e) {
        var b = e.target.closest('button');
        if (!b) return;
        var to = b.getAttribute('data-move');
        if (to && to !== mine.col) { mine.col = to; pending = true; sync(); }
        if (b.id === 'sara') { server = { col: server.col === 'today' ? 'done' : 'today', v: server.v + 1 }; sync(); }
        if (b.id === 'keep') { mine.v = server.v; clash = false; sync(); }
        if (b.id === 'take') { pending = false; clash = false; sync(); }
        draw();
      });
      draw();
    }
  };

  demos[root.getAttribute('data-demo')]();
  }
})();
