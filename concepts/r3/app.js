(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  // Mobile menu
  var btn = $('.menu-btn');
  var nav = document.getElementById('site-nav');
  function closeMenu() { btn.setAttribute('aria-expanded', 'false'); nav.classList.remove('is-open'); }
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!open));
      nav.classList.toggle('is-open', !open);
    });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { closeMenu(); btn.focus(); }
    });
  }

  // Header shadow once the page scrolls
  var header = $('.site-header');
  function onScroll() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 10); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Waffle chart: 100 squares, 93 filled
  var waffle = $('.waffle');
  if (waffle) {
    for (var i = 0; i < 100; i++) {
      var sq = document.createElement('i');
      if (i >= 93) sq.className = 'off';
      sq.style.transitionDelay = (i * 8) + 'ms';
      waffle.appendChild(sq);
    }
  }

  // Count-up numbers
  function countUp(el) {
    var target = Number(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    var prefix = el.getAttribute('data-prefix') || '';
    if (reduce || !target) { el.textContent = prefix + target + suffix; return; }
    var start = null, dur = 1400;
    function tick(t) {
      if (!start) start = t;
      var p = Math.min((t - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    }
    el.textContent = prefix + '0' + suffix;
    requestAnimationFrame(tick);
  }

  // Scroll reveal + count-up trigger
  var revealEls = $$('.reveal');
  var counters = $$('[data-count]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });

    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        countUp(en.target);
        co.unobserve(en.target);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { co.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  // Scroll spy: highlight the nav link for the section in view
  var links = $$('.nav a[href^="#"]');
  var spyTargets = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean);
  if ('IntersectionObserver' in window && spyTargets.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle('is-current', a.getAttribute('href') === '#' + en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    spyTargets.forEach(function (s) { spy.observe(s); });
  }

  // Therapy tabs
  var tabs = $$('.tabs [role="tab"]');
  function selectTab(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function (t, idx) {
    t.addEventListener('click', function () { selectTab(t); });
    t.addEventListener('keydown', function (e) {
      var n = null;
      if (e.key === 'ArrowRight') n = tabs[(idx + 1) % tabs.length];
      if (e.key === 'ArrowLeft') n = tabs[(idx - 1 + tabs.length) % tabs.length];
      if (e.key === 'Home') n = tabs[0];
      if (e.key === 'End') n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); selectTab(n); n.focus(); }
    });
  });

  // Program stages: hover, focus or click switches the photo
  var stages = $$('.stage');
  var figs = $$('.stage-photo__fig');
  function setStage(i) {
    stages.forEach(function (s, k) {
      var on = k === i;
      s.classList.toggle('is-active', on);
      var b = $('button', s);
      if (b) b.setAttribute('aria-pressed', String(on));
    });
    figs.forEach(function (f, k) { f.classList.toggle('is-on', k === i); });
  }
  var hashStage = stages.map(function (s) { return '#' + s.id; }).indexOf(location.hash);
  if (hashStage > 0) setStage(hashStage);
  stages.forEach(function (s, i) {
    var b = $('button', s);
    s.addEventListener('mouseenter', function () { setStage(i); });
    s.addEventListener('click', function () { setStage(i); });
    if (b) b.addEventListener('focus', function () { setStage(i); });
  });

  // Grounds: pin and legend light up together
  $$('[data-spot]').forEach(function (el) {
    var key = el.getAttribute('data-spot');
    function hot(on) { $$('[data-spot="' + key + '"]').forEach(function (x) { x.classList.toggle('is-hot', on); }); }
    el.addEventListener('mouseenter', function () { hot(true); });
    el.addEventListener('mouseleave', function () { hot(false); });
  });

  // Filmstrip controls + progress bar
  var film = $('.film');
  var bar = $('.film-progress span');
  $$('[data-film]').forEach(function (b) {
    b.addEventListener('click', function () {
      if (!film) return;
      var item = $('.film__item', film);
      var step = item ? item.getBoundingClientRect().width + 16 : 360;
      film.scrollBy({ left: step * Number(b.getAttribute('data-film')), behavior: reduce ? 'auto' : 'smooth' });
    });
  });
  function filmProgress() {
    if (!film || !bar) return;
    var max = film.scrollWidth - film.clientWidth;
    var view = film.clientWidth / film.scrollWidth;
    var p = max > 0 ? film.scrollLeft / max : 0;
    bar.style.width = (view * 100) + '%';
    bar.style.transform = 'translateX(' + (p * (1 / view - 1) * 100) + '%)';
  }
  if (film) { film.addEventListener('scroll', filmProgress, { passive: true }); window.addEventListener('resize', filmProgress); filmProgress(); }

  // Reviews glide: JS auto-scroll on a real scroll box, so it moves on phones,
  // can be swiped, and has arrows. Pauses on mouse hover (desktop only), while
  // focused, for a few seconds after the visitor touches it, and off screen.
  var glide = $('.glide');
  var track = $('.glide__track');
  if (glide && track) {
    var items = $$('.vq', track);
    if (!reduce) {
      items.forEach(function (li) {
        var c = li.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        track.appendChild(c);
      });
    }
    var canHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;
    var speed = 0.045;
    var pos = 0, last = 0, hold = 0, hovering = false, focused = false, visible = true, paused = false;
    var loopWidth = function () {
      var clone = track.children[items.length];
      return clone ? clone.offsetLeft - items[0].offsetLeft : 0;
    };
    var frame = function (t) {
      var dt = last ? Math.min(t - last, 64) : 0;
      last = t;
      var w = loopWidth();
      if (!reduce && !paused && visible && !hovering && !focused && t > hold) {
        pos += dt * speed;
        if (w > 0 && pos >= w) { pos -= w; }
        glide.scrollLeft = pos;
      } else {
        if (w > 0 && glide.scrollLeft >= w) { glide.scrollLeft -= w; }
        pos = glide.scrollLeft;
      }
      requestAnimationFrame(frame);
    };
    var nudge = function () { hold = performance.now() + 3500; };
    if (canHover) {
      glide.addEventListener('mouseenter', function () { hovering = true; });
      glide.addEventListener('mouseleave', function () { hovering = false; });
    }
    glide.addEventListener('focusin', function () { focused = true; });
    glide.addEventListener('focusout', function () { focused = false; });
    ['touchstart', 'pointerdown', 'wheel'].forEach(function (ev) { glide.addEventListener(ev, nudge, { passive: true }); });
    $$('[data-glide]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        nudge();
        var step = items[0] ? items[0].getBoundingClientRect().width + 18 : 340;
        var dir = Number(btn.getAttribute('data-glide'));
        if (dir < 0 && glide.scrollLeft < step && loopWidth() > 0) { glide.scrollLeft += loopWidth(); }
        glide.scrollBy({ left: step * dir, behavior: reduce ? 'auto' : 'smooth' });
      });
    });
    var pauseBtn = $('.glide-pause');
    if (pauseBtn) {
      if (reduce) { pauseBtn.hidden = true; }
      pauseBtn.addEventListener('click', function () {
        paused = !paused;
        pauseBtn.setAttribute('aria-pressed', String(paused));
        pauseBtn.setAttribute('aria-label', paused ? 'Play reviews' : 'Pause reviews');
      });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(glide);
    }
    requestAnimationFrame(frame);
  }

  // Verify form: "who is this for" relabels the fields; inline errors; inert demo send
  $$('form').forEach(function (form) {
    $$('input[name="who"]', form).forEach(function (r) {
      r.addEventListener('change', function () {
        var who = r.value;
        $$('label[data-me]', form).forEach(function (l) { l.textContent = l.getAttribute(who === 'loved' ? 'data-loved' : 'data-me'); });
      });
    });
    function setErr(input, msg) {
      var err = document.getElementById(input.id + '-err');
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err) err.textContent = msg;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = $('[role="status"]', form);
      var name = $('input[name="name"]', form), phone = $('input[name="phone"]', form);
      var bad = null;
      if (name) { var nOk = name.value.trim().length > 1; setErr(name, nOk ? '' : 'Please add a name so admissions knows who to ask for.'); if (!nOk) bad = bad || name; }
      if (phone) { var pOk = phone.value.replace(/\D/g, '').length >= 10; setErr(phone, pOk ? '' : 'Please add a phone number with area code, so admissions can call back.'); if (!pOk) bad = bad || phone; }
      if (status) { status.classList.remove('is-ok'); status.textContent = ''; }
      if (bad) { bad.focus(); return; }
      if (status) { status.classList.add('is-ok'); status.textContent = 'Thanks. This is a demo, so nothing was sent. On the live site, admissions would call you back about your coverage.'; }
    });
  });
})();
