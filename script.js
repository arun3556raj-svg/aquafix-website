/* ═══════════════════════════════════════
   AQUAFIX PLUMBING — SCRIPT (visual-first)
═══════════════════════════════════════ */
(function () {
  'use strict';

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    initNavbar();
    initMobileMenu();
    initSmoothScroll();
    initReveal();
    initCounters();
    initCarousel();
    initFaq();
    initForm();
    initMagneticBtns();
  });

  /* ── Navbar scroll ── */
  function initNavbar() {
    var nav = document.getElementById('navbar');
    if (!nav) return;
    function upd() { nav.classList.toggle('scrolled', window.scrollY > 70); }
    window.addEventListener('scroll', upd, { passive: true });
    upd();
  }

  /* ── Mobile menu ── */
  function initMobileMenu() {
    var btn     = document.getElementById('hamburgerBtn');
    var menu    = document.getElementById('navMenu');
    var overlay = document.getElementById('navOverlay');
    if (!btn || !menu || !overlay) return;

    function open()  {
      menu.classList.add('open');
      overlay.classList.add('active');
      overlay.removeAttribute('aria-hidden');
      btn.setAttribute('aria-expanded','true');
      document.body.style.overflow = 'hidden';
    }
    function close() {
      menu.classList.remove('open');
      overlay.classList.remove('active');
      overlay.setAttribute('aria-hidden','true');
      btn.setAttribute('aria-expanded','false');
      document.body.style.overflow = '';
    }

    btn.addEventListener('click', function () {
      btn.getAttribute('aria-expanded') === 'true' ? close() : open();
    });
    overlay.addEventListener('click', close);
    menu.querySelectorAll('.navbar__link').forEach(function (l) { l.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { close(); btn.focus(); }
    });
  }

  /* ── Smooth scroll ── */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = this.getAttribute('href');
        if (id === '#') return;
        var target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        var navH = (document.getElementById('navbar') || {}).offsetHeight || 0;
        window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - navH - 4, behavior: 'smooth' });
      });
    });
  }

  /* ── Scroll reveal (Intersection Observer) ── */
  function initReveal() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal,.reveal-card').forEach(function (el) { el.classList.add('visible'); });
      return;
    }

    /* Assign stagger delays per parent group */
    var groups = new Map();
    document.querySelectorAll('.reveal-card').forEach(function (el) {
      var p = el.parentElement;
      if (!groups.has(p)) groups.set(p, []);
      groups.get(p).push(el);
    });
    groups.forEach(function (els) {
      els.forEach(function (el, i) { el.style.transitionDelay = (i * 110) + 'ms'; });
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -36px 0px' });

    document.querySelectorAll('.reveal,.reveal-card').forEach(function (el) { io.observe(el); });
  }

  /* ── Counter animation ── */
  function initCounters() {
    var triggered = new Set();

    function animate(el) {
      if (triggered.has(el)) return;
      triggered.add(el);
      var target = parseInt(el.getAttribute('data-target'), 10);
      var dur    = 2000;
      var start  = null;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1);
        var e = 1 - Math.pow(1 - p, 3); /* ease-out cubic */
        el.textContent = Math.floor(e * target);
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target;
      }
      requestAnimationFrame(step);
    }

    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.counter[data-target]').forEach(animate);
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { animate(en.target); io.unobserve(en.target); }
      });
    }, { threshold: 0.6 });

    document.querySelectorAll('.counter[data-target]').forEach(function (el) { io.observe(el); });
  }

  /* ── Testimonial carousel ── */
  function initCarousel() {
    var track  = document.getElementById('testiTrack');
    var dotsEl = document.getElementById('testiDots');
    var prev   = document.getElementById('testiPrev');
    var next   = document.getElementById('testiNext');
    if (!track || !dotsEl) return;

    var slides  = Array.from(track.children);
    var total   = slides.length;
    var cur     = 0;
    var paused  = false;
    var timer   = null;

    /* Build dots */
    slides.forEach(function (_, i) {
      var d = document.createElement('button');
      d.className = 'testi__dot' + (i === 0 ? ' active' : '');
      d.setAttribute('role', 'tab');
      d.setAttribute('aria-label', 'Testimonial ' + (i + 1));
      d.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
      d.addEventListener('click', function () { goTo(i); });
      dotsEl.appendChild(d);
    });

    function goTo(idx) {
      cur = (idx + total) % total;
      track.style.transform = 'translateX(-' + (cur * 100) + '%)';
      dotsEl.querySelectorAll('.testi__dot').forEach(function (d, i) {
        d.classList.toggle('active', i === cur);
        d.setAttribute('aria-selected', i === cur ? 'true' : 'false');
      });
      slides.forEach(function (s, i) { s.setAttribute('aria-hidden', i !== cur ? 'true' : 'false'); });
    }

    if (prev) prev.addEventListener('click', function () { goTo(cur - 1); });
    if (next) next.addEventListener('click', function () { goTo(cur + 1); });

    /* Auto-advance */
    function startTimer() { timer = setInterval(function () { if (!paused) goTo(cur + 1); }, 5000); }
    function stopTimer()  { clearInterval(timer); }

    var wrap = track.closest('.testi__carousel');
    if (wrap) {
      wrap.addEventListener('mouseenter', function () { paused = true; });
      wrap.addEventListener('mouseleave', function () { paused = false; });
      wrap.addEventListener('focusin',    function () { paused = true; });
      wrap.addEventListener('focusout',   function () { paused = false; });
    }

    /* Touch swipe */
    var sx = 0;
    track.addEventListener('touchstart', function (e) { sx = e.changedTouches[0].screenX; stopTimer(); }, { passive: true });
    track.addEventListener('touchend',   function (e) {
      var dx = sx - e.changedTouches[0].screenX;
      if (Math.abs(dx) > 40) goTo(cur + (dx > 0 ? 1 : -1));
      startTimer();
    }, { passive: true });

    goTo(0);
    startTimer();
  }

  /* ── FAQ accordion ── */
  function initFaq() {
    document.querySelectorAll('.faq-item').forEach(function (item) {
      var btn = item.querySelector('.faq-q');
      var ans = item.querySelector('.faq-a');
      if (!btn || !ans) return;

      btn.addEventListener('click', function () {
        var open = btn.getAttribute('aria-expanded') === 'true';

        /* Close all */
        document.querySelectorAll('.faq-q[aria-expanded="true"]').forEach(function (b) {
          b.setAttribute('aria-expanded', 'false');
          var a = b.closest('.faq-item').querySelector('.faq-a');
          if (a) a.style.maxHeight = '0';
        });

        /* Toggle current */
        if (!open) {
          btn.setAttribute('aria-expanded', 'true');
          ans.style.maxHeight = ans.scrollHeight + 'px';
        }
      });
    });
  }

  /* ── Contact form ── */
  function initForm() {
    var form = document.getElementById('contactForm');
    var ok   = document.getElementById('formOk');
    if (!form || !ok) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;
      form.querySelectorAll('[required]').forEach(function (f) {
        f.style.borderColor = '';
        if (!f.value.trim()) { f.style.borderColor = '#e05252'; valid = false; }
      });
      if (!valid) return;

      var sub = form.querySelector('[type="submit"]');
      sub.disabled = true;
      sub.textContent = 'Sending…';

      setTimeout(function () {
        form.reset();
        sub.disabled = false;
        sub.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg> Send Message';
        ok.removeAttribute('hidden');
        ok.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        setTimeout(function () { ok.setAttribute('hidden', ''); }, 6000);
      }, 900);
    });
  }

  /* ── Subtle magnetic effect on primary buttons ── */
  function initMagneticBtns() {
    /* Only on non-touch devices */
    if (window.matchMedia('(pointer: coarse)').matches) return;

    document.querySelectorAll('.btn--accent, .btn--glow').forEach(function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var r  = btn.getBoundingClientRect();
        var dx = (e.clientX - r.left - r.width  / 2) * 0.22;
        var dy = (e.clientY - r.top  - r.height / 2) * 0.22;
        btn.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(1.04)';
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.transform = '';
      });
    });
  }

})();
