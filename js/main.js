/* MTC Group — Corporate Profile · interactions & motion
   Stack: GSAP + ScrollTrigger (motion), Lenis (smooth scroll). Vanilla everywhere else. */
(function () {
  'use strict';

  var D = window.MTC;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduced = root.classList.contains('reduced-motion');
  var hasGSAP = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var lenis = null;

  if (hasGSAP) gsap.registerPlugin(ScrollTrigger);

  /* ---------------------------------------------------------------- helpers */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fmt(n, o) {
    o = o || {};
    var d = o.decimals || 0;
    var v = Number(n).toFixed(d);
    if (o.format === 'in') return Number(v).toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d });
    return v;
  }
  function toast(msg, err) {
    var t = $('#toast');
    t.textContent = msg;
    t.classList.toggle('is-err', !!err);
    t.classList.add('is-on');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('is-on'); }, 2400);
  }
  function scrollToEl(el, opts) {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, Object.assign({ offset: 0, duration: 1.5, easing: function (t) { return 1 - Math.pow(1 - t, 4); } }, opts || {}));
    else el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }

  /* ------------------------------------------------------- smooth scroll */
  function initScroll() {
    if (reduced || typeof window.Lenis === 'undefined') return;
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.95 });
    if (hasGSAP) {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
  }

  /* ------------------------------------------------------------ reveals */
  function initReveals() {
    // eras reveal as they slide in (horizontal) or scroll in (stacked)
    $$('.era').forEach(function (e, i) { e.setAttribute('data-reveal', ''); e.style.setProperty('--d', i % 3); });
    var els = $$('[data-reveal]');
    if (reduced || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('is-in', 'is-done'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('is-in');
        io.unobserve(el);
        var delay = (parseFloat(getComputedStyle(el).getPropertyValue('--d')) || 0) * 90;
        setTimeout(function () { el.classList.add('is-done'); }, 1000 + delay);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ----------------------------------------------------------- counters */
  function initCounters() {
    var els = $$('[data-count]');
    if (reduced || !('IntersectionObserver' in window) || !hasGSAP) return;
    els.forEach(function (el) { el.textContent = fmt(0, { decimals: +el.dataset.decimals || 0, format: el.dataset.format }); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target; io.unobserve(el);
        var o = { v: 0 }, target = parseFloat(el.dataset.count), dec = +el.dataset.decimals || 0, f = el.dataset.format;
        gsap.to(o, { v: target, duration: 2.2, ease: 'power3.out', onUpdate: function () { el.textContent = fmt(o.v, { decimals: dec, format: f }); } });
      });
    }, { threshold: 0.4 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* --------------------------------------------------------------- loader */
  function initLoader(done) {
    var loader = $('#loader');
    if (reduced) { if (loader) loader.remove(); root.classList.add('is-ready'); done(); return; }
    var label = $('#loaderCount'), bar = $('.loader__bar span', loader);
    var start = performance.now(), loaded = document.readyState === 'complete', finished = false;
    window.addEventListener('load', function () { loaded = true; });
    (function tick(now) {
      var t = Math.min(1, (now - start) / 1300);
      var p = loaded ? t : Math.min(t, 0.9);
      var pct = Math.round(p * 100);
      label.textContent = pct;
      bar.style.setProperty('--p', p);
      if (p >= 1 && !finished) {
        finished = true;
        setTimeout(function () {
          loader.classList.add('is-done');
          root.classList.add('is-ready');
          setTimeout(done, 450);
          setTimeout(function () { loader.remove(); }, 1300);
        }, 200);
        return;
      }
      requestAnimationFrame(tick);
    })(performance.now());
    if (lenis) lenis.stop();
  }

  /* ----------------------------------------------------------------- hero */
  function heroPrep() {
    if (reduced || !hasGSAP) return;
    gsap.set('[data-hero="line"]', { yPercent: 115 });
    gsap.set('[data-hero="fade"]', { autoAlpha: 0, y: 28 });
    gsap.set('.hero__collage .tile', { autoAlpha: 0, y: 80, scale: 0.92 });
  }
  function heroIntro() {
    if (lenis) lenis.start();
    if (reduced || !hasGSAP) return;
    var tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.fromTo('.hero__bg img', { scale: 1.3 }, { scale: 1.12, duration: 2.4 }, 0)
      .to('[data-hero="line"]', { yPercent: 0, duration: 1.4, stagger: 0.14 }, 0.1)
      .to('.hero__collage .tile', { autoAlpha: 1, y: 0, scale: 1, duration: 1.4, stagger: { each: 0.07, from: 'start', grid: [3, 3], axis: 'x' } }, 0.25)
      .to('[data-hero="fade"]', { autoAlpha: 1, y: 0, duration: 1.1, stagger: 0.1 }, 0.55);
  }
  function heroScroll() {
    if (reduced || !hasGSAP) return;
    var mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', function () {
      $$('.hero__collage .col').forEach(function (col) {
        gsap.to(col, { y: +col.dataset.speed, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 } });
      });
    });
    gsap.to('.hero__bg', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* ------------------------------------------------------------------ nav */
  function initNav() {
    var toggle = $('#navToggle'), menu = $('#menu'), list = $('#menuList');
    menu.hidden = false; menu.inert = true; menu.setAttribute('data-lenis-prevent', '');
    $$('li a', list).forEach(function (a, i) { a.style.setProperty('--i', i); });
    var lastFocus = null;

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', open);
      toggle.querySelector('.nav__toggle-text').textContent = open ? 'Close' : 'Menu';
      menu.classList.toggle('is-open', open);
      menu.inert = !open;
      if (open) { lastFocus = document.activeElement; if (lenis) lenis.stop(); setTimeout(function () { var a = $('a', list); if (a) a.focus({ preventScroll: true }); }, 350); }
      else { if (lenis) lenis.start(); if (lastFocus) lastFocus.focus({ preventScroll: true }); }
    }
    toggle.addEventListener('click', function () { setOpen(toggle.getAttribute('aria-expanded') !== 'true'); });
    document.addEventListener('keydown', function (e) {
      if (!menu.classList.contains('is-open')) return;
      if (e.key === 'Escape') { setOpen(false); return; }
      if (e.key === 'Tab') { // focus trap between toggle and menu links
        var f = [toggle].concat($$('a', list));
        var i = f.indexOf(document.activeElement);
        if (e.shiftKey && (i <= 0)) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
    });
    $$('a', list).forEach(function (a) {
      a.addEventListener('click', function () { setOpen(false); });
    });

    // anchor links → smooth scroll
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute('href') === '#') return;
      var target = document.getElementById(a.getAttribute('href').slice(1));
      if (!target) return;
      e.preventDefault();
      var go = function () { scrollToEl(target); history.replaceState(null, '', a.getAttribute('href')); };
      if (menu.classList.contains('is-open')) setTimeout(go, 500); else go();
    });

    // chapter indicator
    var idx = $('#navIndex'), lab = $('#navLabel');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { idx.textContent = en.target.dataset.chapter; lab.textContent = en.target.dataset.label; }
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      $$('[data-chapter]').forEach(function (s) { io.observe(s); });
    }
    // progress
    var bar = $('#progressBar');
    if (hasGSAP) ScrollTrigger.create({ start: 0, end: 'max', onUpdate: function (s) { bar.style.transform = 'scaleX(' + s.progress + ')'; } });
    else window.addEventListener('scroll', function () { var h = root.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')'; }, { passive: true });
  }

  /* -------------------------------------------------- cursor + card glow */
  function initPointer() {
    var rafId = null, lastE = null;
    document.addEventListener('pointermove', function (e) {
      lastE = e;
      if (rafId) return;
      rafId = requestAnimationFrame(function () {
        rafId = null;
        var b = lastE.target.closest && lastE.target.closest('.bezel');
        if (b) { var r = b.getBoundingClientRect(); b.style.setProperty('--mx', (lastE.clientX - r.left) + 'px'); b.style.setProperty('--my', (lastE.clientY - r.top) + 'px'); }
      });
    }, { passive: true });

    if (reduced || !canHover || !hasGSAP) return;
    var cur = $('#cursor');
    root.classList.add('has-cursor');
    var dx = gsap.quickTo('.cursor__dot', 'x', { duration: 0.1, ease: 'power3' }), dy = gsap.quickTo('.cursor__dot', 'y', { duration: 0.1, ease: 'power3' });
    var rx = gsap.quickTo('.cursor__ring', 'x', { duration: 0.5, ease: 'power3' }), ry = gsap.quickTo('.cursor__ring', 'y', { duration: 0.5, ease: 'power3' });
    document.addEventListener('pointermove', function (e) { dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY); }, { passive: true });
    document.addEventListener('pointerover', function (e) { cur.classList.toggle('is-link', !!e.target.closest('a, button, [role="tab"], tr[data-country], .pin')); });
  }

  /* --------------------------------------------------------------- journey */
  function initJourney() {
    var track = $('#journeyTrack'), pin = $('.journey__pin'), bar = $('#journeyBar');
    if (!track || reduced || !hasGSAP) return;
    var mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', function () {
      var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth + 48); };
      gsap.to(track, {
        x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: {
          trigger: pin, start: 'top top', end: function () { return '+=' + (dist() * 1.15); }, pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true,
          onUpdate: function (s) { bar.style.setProperty('--p', s.progress); }
        }
      });
    });
  }

  /* ---------------------------------------------------- sticky card stack */
  function initStack() {
    var cards = $$('[data-stack]');
    cards.forEach(function (c, i) { c.style.setProperty('--i', i); });
    if (reduced || !hasGSAP) return;
    var mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', function () {
      cards.forEach(function (c, i) {
        var next = cards[i + 1];
        if (!next) return;
        gsap.to(c, { scale: 0.94, '--dim': 0.6, ease: 'none', scrollTrigger: { trigger: next, start: 'top 88%', end: 'top 18%', scrub: true } });
      });
    });
  }

  /* ----------------------------------------------------------- verticals */
  function initVerticals() {
    var items = $$('.vert__item');
    function set(it, open) {
      it.classList.toggle('is-active', open);
      $('.vert__head', it).setAttribute('aria-expanded', open);
    }
    items.forEach(function (it) {
      var btn = $('.vert__head', it);
      btn.addEventListener('click', function () {
        var wide = window.matchMedia('(min-width: 900px)').matches;
        var open = it.classList.contains('is-active');
        if (wide) { items.forEach(function (o) { set(o, o === it); }); }
        else { items.forEach(function (o) { set(o, o === it ? !open : false); }); }
      });
      if (canHover) it.addEventListener('mouseenter', function () {
        if (!window.matchMedia('(min-width: 900px)').matches) return;
        items.forEach(function (o) { set(o, o === it); });
      });
    });
  }

  /* ------------------------------------------------------------- partners */
  function initPartners() {
    var a = $('#marqueeA'), b = $('#marqueeB');
    if (!a || !b) return;
    function cell(p, hidden) { return '<div class="logo"' + (hidden ? ' aria-hidden="true"' : '') + '><img src="assets/img/p-' + p[1] + '.webp" alt="' + (hidden ? '' : esc(p[0])) + '" loading="lazy" decoding="async"></div>'; }
    function fill(el, list) {
      var html = list.map(function (p) { return cell(p, false); }).join('') + list.map(function (p) { return cell(p, true); }).join('');
      el.innerHTML = html;
    }
    fill(a, D.partners.slice(0, 15)); fill(b, D.partners.slice(15));
  }

  /* ----------------------------------------------------------------- loop */
  function initLoop() {
    var svg = $('#loopSvg'); if (!svg) return;
    var cx = 260, cy = 260, R = 250, r = 148, gap = 2.2, NS = 'http://www.w3.org/2000/svg';
    function pt(rad, deg) { var a = (deg - 90) * Math.PI / 180; return [cx + rad * Math.cos(a), cy + rad * Math.sin(a)]; }
    function arc(a0, a1) {
      var p1 = pt(R, a0), p2 = pt(R, a1), p3 = pt(r, a1), p4 = pt(r, a0);
      return 'M' + p1 + ' A' + R + ' ' + R + ' 0 0 1 ' + p2 + ' L' + p3 + ' A' + r + ' ' + r + ' 0 0 0 ' + p4 + ' Z';
    }
    var segs = [], legend = $('#loopLegend'), step = $('#loopStep'), text = $('#loopText');
    D.loop.forEach(function (s, i) {
      var a0 = i * 60 + gap, a1 = (i + 1) * 60 - gap, mid = i * 60 + 30;
      var g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'seg' + (s.on ? ' seg--on' : ''));
      g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button');
      g.setAttribute('aria-label', s.n + ' ' + s.t + (s.on ? ', MTC Group present' : ''));
      var p = document.createElementNS(NS, 'path'); p.setAttribute('d', arc(a0, a1)); g.appendChild(p);
      var n = pt((R + r) / 2, mid), t = pt((R + r) / 2, mid); n[1] -= 12; t[1] += 14;
      var tn = document.createElementNS(NS, 'text'); tn.setAttribute('class', 'seg__n'); tn.setAttribute('x', n[0]); tn.setAttribute('y', n[1]); tn.setAttribute('text-anchor', 'middle'); tn.textContent = s.n; g.appendChild(tn);
      var tt = document.createElementNS(NS, 'text'); tt.setAttribute('class', 'seg__t'); tt.setAttribute('x', t[0]); tt.setAttribute('y', t[1]); tt.setAttribute('text-anchor', 'middle');
      var words = s.t.replace(' & ', ' &|').split(/[ |]/).filter(Boolean);
      var lines = words.length > 2 ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [s.t];
      lines.forEach(function (ln, li) { var ts = document.createElementNS(NS, 'tspan'); ts.setAttribute('x', t[0]); ts.setAttribute('dy', li ? 13 : 0); ts.textContent = ln; tt.appendChild(ts); });
      g.appendChild(tt);
      svg.appendChild(g); segs.push(g);

      var li = document.createElement('li');
      li.innerHTML = '<button type="button" aria-pressed="false"><span class="n">' + s.n + '</span><span class="t">' + esc(s.t) + '</span><span class="f ' + (s.on ? 'on' : '') + '">' + (s.on ? 'MTC present' : 'Outside scope') + '</span></button>';
      legend.appendChild(li);
      g.addEventListener('click', function () { select(i); });
      g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(i); } });
      g.addEventListener('mouseenter', function () { if (canHover) select(i); });
      $('button', li).addEventListener('click', function () { select(i); });
    });
    var btns = $$('button', legend);
    function select(i) {
      segs.forEach(function (g, k) { g.classList.toggle('is-active', k === i); });
      btns.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); });
      var s = D.loop[i];
      step.textContent = s.n + ' · ' + s.t; text.textContent = s.d;
    }
    select(1);
  }

  /* -------------------------------------------------------------- network */
  function initNetwork() {
    var fWrap = $('#netFilters'), net = $('#net'), count = $('#netCount');
    if (!fWrap) return;
    var total = 0; D.network.forEach(function (r) { total += r.f.length; });
    var filters = [['all', 'All capabilities']].concat(D.capabilities);
    fWrap.innerHTML = filters.map(function (f, i) { return '<button class="chip" type="button" data-f="' + f[0] + '" aria-pressed="' + (i === 0) + '">' + f[1] + '</button>'; }).join('');
    net.innerHTML = D.network.map(function (r) {
      return '<div class="net__row"><h4 class="net__region"><small>Region</small>' + r.r + '</h4><div class="net__pills">' +
        r.f.map(function (f) { return '<span class="fac" data-caps="' + f[1] + '">' + esc(f[0]) + (f[2] ? ' <i>' + f[2] + '</i>' : '') + '</span>'; }).join('') + '</div></div>';
    }).join('');
    var facs = $$('.fac', net);
    function apply(key) {
      var n = 0, label = (filters.filter(function (f) { return f[0] === key; })[0] || [])[1];
      facs.forEach(function (el) {
        var on = key === 'all' || el.dataset.caps.split(' ').indexOf(key) > -1;
        el.classList.toggle('is-match', on && key !== 'all'); el.classList.toggle('is-dim', !on);
        if (on) n++;
      });
      count.innerHTML = key === 'all' ? '<b>' + total + '</b> locations across North, West, East and South India.' : '<b>' + n + '</b> of ' + total + ' locations — ' + esc(label.toLowerCase()) + '.';
    }
    fWrap.addEventListener('click', function (e) {
      var b = e.target.closest('.chip'); if (!b) return;
      $$('.chip', fWrap).forEach(function (c) { c.setAttribute('aria-pressed', c === b); });
      apply(b.dataset.f);
    });
    apply('all');
  }

  /* ---------------------------------------------------------------- intl */
  function initIntl() {
    var rows = $$('#intlTable tr[data-country]'), pins = $$('#worldmap .pin[data-country]');
    function act(c) {
      rows.forEach(function (r) { r.classList.toggle('is-active', r.dataset.country === c); });
      pins.forEach(function (p) { p.classList.toggle('is-active', p.dataset.country === c); });
    }
    rows.forEach(function (r) {
      ['mouseenter', 'focus', 'click'].forEach(function (ev) { r.addEventListener(ev, function () { act(r.dataset.country); }); });
    });
    pins.forEach(function (p) { p.addEventListener('mouseenter', function () { act(p.dataset.country); }); });
    act('india');
  }

  /* ------------------------------------------------------------- carousel */
  function initCarousel() {
    var car = $('#car'), prev = $('#carPrev'), next = $('#carNext');
    if (!car) return;
    car.setAttribute('data-lenis-prevent', '');
    function step() { var c = $('.csr', car); return c ? c.getBoundingClientRect().width + 24 : 300; }
    function update() {
      prev.disabled = car.scrollLeft < 4;
      next.disabled = car.scrollLeft > car.scrollWidth - car.clientWidth - 4;
    }
    prev.addEventListener('click', function () { car.scrollBy({ left: -step(), behavior: reduced ? 'auto' : 'smooth' }); });
    next.addEventListener('click', function () { car.scrollBy({ left: step(), behavior: reduced ? 'auto' : 'smooth' }); });
    car.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    car.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
    });
    // pointer drag (mouse only; touch scrolls natively)
    var down = false, sx = 0, sl = 0, moved = false;
    car.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = car.scrollLeft; });
    window.addEventListener('pointermove', function (e) {
      if (!down) return;
      var dx = e.clientX - sx; if (Math.abs(dx) > 4) { moved = true; car.classList.add('is-drag'); }
      car.scrollLeft = sl - dx;
    });
    window.addEventListener('pointerup', function () { if (!down) return; down = false; car.classList.remove('is-drag'); });
    car.addEventListener('dragstart', function (e) { e.preventDefault(); });
    update();
  }

  /* ----------------------------------------------------------- annexures */
  var annex = { source: null };
  function chips(arr) { return '<ul class="chips">' + arr.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>'; }
  function backLink(key) {
    var map = { portfolio: ['#today', 'Back to MTC Group today'], toyota: ['#circularity', 'Back to 3R partnership'], steel: ['#capabilities', 'Back to capabilities'], tmt: ['#capabilities', 'Back to capabilities'], copper: ['#verticals', 'Back to verticals'] };
    var m = annex.source ? ['#' + annex.source, 'Back to where you were'] : map[key];
    return '<a class="link back" href="' + m[0] + '"><svg><use href="#i-arrow-l"/></svg> ' + m[1] + '</a>';
  }
  var renderers = {
    portfolio: function () {
      return '<div class="pf">' + D.portfolio.map(function (col) {
        return '<div class="pf__col"><h3>' + col.h + '</h3>' + col.g.map(function (g) { return '<div class="pf__grp"><h4>' + g[0] + '</h4>' + chips(g[1]) + '</div>'; }).join('') + '</div>';
      }).join('') + '</div>';
    },
    toyota: function () {
      return '<p class="tl-note">History between Toyota Kirloskar (TKML) and MSMSPL — an MTC Group company</p><ol class="tl">' +
        D.toyota.map(function (t) { return '<li><b>' + t[0] + '</b><p>' + esc(t[1]) + '</p></li>'; }).join('') + '</ol>';
    },
    steel: function () {
      return '<div class="steel">' + D.steel.map(function (s) {
        return '<div class="steel__card"><div><div class="steel__img"><img src="assets/img/' + s.img + '.webp" alt="' + s.n + ' section" loading="lazy"></div><h3>' + s.n + '</h3><p class="steel__note">' + s.head + '</p>' + chips(s.sizes) + '</div></div>';
      }).join('') + '</div>';
    },
    tmt: function () {
      var T = D.tmt;
      function bars(rows) {
        var out = '';
        [['Fe 500', 0], ['Fe 550', 2]].forEach(function (g) {
          out += '<h4>' + g[0] + ' · Standard vs MTC</h4>';
          rows.forEach(function (r) {
            var std = r[1][g[1]], mtc = r[1][g[1] + 1], max = Math.max(std || 0, mtc || 0) * 1.05;
            function bar(v, cls, lab) { return '<div class="cmp__bar ' + cls + '"><span>' + lab + '</span><i><u style="--w:' + (v ? (v / max * 100).toFixed(1) : 0) + '%"></u></i><b>' + (v === null ? '—' : v) + '</b></div>'; }
            out += '<div class="cmp__row"><span class="cmp__name">' + r[0] + '</span><div class="cmp__bars">' + bar(std, '', 'Std.') + bar(mtc, 'cmp__bar--mtc', 'MTC') + '</div></div>';
          });
        });
        return out;
      }
      return '<div class="tmt"><div class="tmt__top"><div class="kv"><span class="label">Grades</span><b>' + T.grades + '</b></div><div class="kv"><span class="label">Diameter</span><b>' + T.dia + '</b></div>' +
        '<div class="green" style="grid-column: span 2"><span class="label">Our green steel advantage</span><p class="bignum bignum--md"><span>0.6–0.8</span><small>tCO₂e / MT steel</small></p><p class="sub"><b>57.89%</b> lower than global average · <b>68%</b> lower than Indian average</p></div></div>' +
        '<div class="cmp"><h4 style="margin-top:0">Chemical composition</h4>' + bars(T.chem).replace(/<h4>/, '<h4 style="margin-top:16px">') + '</div>' +
        '<div class="cmp"><h4 style="margin-top:0">Mechanical properties</h4>' + bars(T.mech) + '</div>' +
        '<div><h4 class="mini-h">Salient properties</h4>' + chips(T.props) + '</div></div>';
    },
    copper: function () {
      return '<div class="tablewrap" data-lenis-prevent><table class="table"><thead><tr><th scope="col">Product</th><th scope="col">Size</th><th scope="col">Length</th><th scope="col">Thickness</th><th scope="col">Temper</th><th scope="col">Type</th></tr></thead><tbody>' +
        D.copper.map(function (r) { return '<tr><th scope="row">' + esc(r[0]) + '</th>' + r.slice(1).map(function (c) { return '<td>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    }
  };
  function renderPanel(p) {
    var key = p.dataset.render;
    p.innerHTML = backLink(key) + renderers[key]();
    p.dataset.rendered = '1';
  }
  function initAnnex() {
    var wrap = $('#annexTabs'); if (!wrap) return;
    var tabs = $$('[role="tab"]', wrap), panels = $$('.tabpanel', wrap);
    function show(key, focus) {
      tabs.forEach(function (t) {
        var on = t.dataset.tab === key;
        t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
      panels.forEach(function (p) {
        var on = p.dataset.render === key;
        p.hidden = !on;
        if (on) { renderPanel(p); p.classList.remove('is-shown'); requestAnimationFrame(function () { requestAnimationFrame(function () { p.classList.add('is-shown'); }); }); }
      });
      $('.tabs__list', wrap).querySelector('[aria-selected="true"]').scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'auto' });
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { annex.source = null; show(t.dataset.tab); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = tabs.length, j = null;
        if (k === 'ArrowRight') j = (i + 1) % n; else if (k === 'ArrowLeft') j = (i - 1 + n) % n; else if (k === 'Home') j = 0; else if (k === 'End') j = n - 1;
        if (j !== null) { e.preventDefault(); annex.source = null; show(tabs[j].dataset.tab, true); }
      });
    });
    panels.forEach(function (p) { p.setAttribute('data-lenis-prevent', ''); });
    $('.tabs__list', wrap).setAttribute('data-lenis-prevent', '');
    show('portfolio');
    // links elsewhere that open a specific annexure
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-open-annex]'); if (!a) return;
      var sec = a.closest('section[id]'); annex.source = sec ? sec.id : null;
      show(a.dataset.openAnnex);
    }, true);
  }

  /* ----------------------------------------------------------------- copy */
  function initCopy() {
    $$('.copy').forEach(function (b) {
      b.addEventListener('click', function () {
        var val = b.dataset.copy, use = $('use', b);
        function ok() { b.classList.add('is-ok'); use.setAttribute('href', '#i-check'); toast('Copied · ' + val); setTimeout(function () { b.classList.remove('is-ok'); use.setAttribute('href', '#i-copy'); }, 1800); }
        function err() { b.classList.add('is-err'); toast('Could not copy — please select the text manually.', true); setTimeout(function () { b.classList.remove('is-err'); }, 2200); }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(val).then(ok, err); else err();
      });
    });
  }

  /* ----------------------------------------------------------------- init */
  function init() {
    initScroll();
    initReveals();
    initCounters();
    initNav();
    initPointer();
    heroPrep();
    initPartners();
    initLoop();
    initNetwork();
    initIntl();
    initCarousel();
    initAnnex();
    initCopy();
    initVerticals();
    heroScroll();
    initJourney();
    initStack();
    initLoader(heroIntro);

    // deep link into an annexure, e.g. #annex-tmt
    if (/^#annex-/.test(location.hash)) {
      var k = location.hash.replace('#annex-', ''), t = $('[data-tab="' + k + '"]');
      if (t) { t.click(); setTimeout(function () { scrollToEl($('#annexures')); }, 1800); }
    }
    if (hasGSAP) window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
