/* ==========================================================================
   Murad Sultan — Graphic Design
   Motion: GSAP + ScrollTrigger (vendored). Degrades to a readable page when
   GSAP is missing or the visitor prefers reduced motion.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var doc = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var params = new URLSearchParams(location.search);
  var hasGSAP = typeof window.gsap !== 'undefined';
  var hasST = hasGSAP && typeof window.ScrollTrigger !== 'undefined';
  if (hasST) gsap.registerPlugin(ScrollTrigger);

  var noIntro = params.has('nointro') || params.has('y') || reduce;
  if (params.has('y')) doc.classList.add('no-smooth');

  /* ---------------------------------------------------------------- toast */
  var toastEl = $('#toast'), toastTimer;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 3600);
  }

  /* -------------------------------------------------------------- nav/progress */
  var nav = $('#nav'), progressBar = $('#progressBar'), waBtn = $('#waButton');
  var WA_NUMBER = '201120687756'; /* international form, digits only */
  var WA_TEXT = 'السلام عليكم مراد، شفت البورتفوليو وعايز أتكلم معاك في شغل تصميم.';

  function onScroll() {
    if (nav) nav.classList.toggle('is-stuck', window.scrollY > 20);
    if (progressBar) {
      var h = doc.scrollHeight - window.innerHeight;
      var p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
      progressBar.style.width = (p * 100).toFixed(2) + '%';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ------------------------------------------------------------- whatsapp */
  function openWhatsApp() {
    if (!WA_NUMBER) {
      toast('رقم الواتساب لسه ما وصلش — بيتحط هنا أول ما يبعته.');
      return;
    }
    window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(WA_TEXT), '_blank', 'noopener');
  }
  if (waBtn) {
    waBtn.addEventListener('click', function (e) { e.preventDefault(); openWhatsApp(); });
    if (!WA_NUMBER) waBtn.classList.add('is-pending');
  }

  /* ---------------------------------------------------------------- intro */
  var intro = $('#intro');
  var bubbleEn = $('#bubbleEn');
  var started = false;

  if (bubbleEn) {
    var txt = bubbleEn.textContent;
    bubbleEn.textContent = '';
    txt.split(' ').forEach(function (word, wi, all) {
      var wrap = document.createElement('span');
      wrap.className = 'word-ch';
      for (var i = 0; i < word.length; i++) {
        var ch = document.createElement('span');
        ch.className = 'ch';
        ch.textContent = word[i];
        wrap.appendChild(ch);
      }
      bubbleEn.appendChild(wrap);
      if (wi < all.length - 1) bubbleEn.appendChild(document.createTextNode(' '));
    });
  }

  function heroIn() {
    if (!hasGSAP) return;
    gsap.set('.hero-name, .hero-role, .hero-tag, .portrait, .cta', { opacity: 1 });
    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.hero-name .word', { yPercent: 116, duration: 1.2, ease: 'expo.out', stagger: 0.09 }, 0)
      .from('.hero-role', { opacity: 0, y: 16, duration: 0.8 }, 0.16)
      .from('.hero-tag', { opacity: 0, y: 16, duration: 0.8 }, 0.24)
      .from('.portrait', { opacity: 0, scale: 0.86, duration: 1, ease: 'power3.out' }, 0.22)
      .from('.cta', { opacity: 0, y: 18, duration: 0.8 }, 0.34);
    return tl;
  }

  function finishIntro(instant) {
    if (started) return;
    started = true;
    document.body.classList.remove('is-locked');
    if (!intro) { heroIn(); return; }
    if (instant || !hasGSAP) {
      intro.style.display = 'none';
      if (hasGSAP) gsap.set('.hero-name, .hero-role, .hero-tag, .portrait, .cta', { opacity: 1 });
      else $$('.hero-name, .hero-role, .hero-tag, .portrait, .cta').forEach(function (el) { el.style.opacity = 1; });
      return;
    }
    var out = gsap.timeline({
      defaults: { ease: 'power2.inOut' },
      onComplete: function () { intro.style.display = 'none'; }
    });
    out.to('.bubble', { y: -22, opacity: 0, duration: 0.45 }, 0)
      .to('.intro-foot', { opacity: 0, y: 10, duration: 0.35 }, 0)
      .to('.intro-photo', { scale: 0.72, opacity: 0, duration: 0.9 }, 0.08)
      .to('.intro-backdrop img', { opacity: 0, duration: 0.8 }, 0.2)
      .to('.intro', { opacity: 0, duration: 0.6 }, 0.4)
      .add(heroIn(), 0.42);
  }

  /* -------- opening sequence: photo+bubble -> fade -> montage -> page ------- */
  var montage = $('#introMontage'), montageScreen = $('#introScreen');
  var introTiles = [];
  if (montageScreen) {
    var mgrads = [
      'linear-gradient(150deg,#3a2c75,#5a45a6)',
      'linear-gradient(150deg,#1c78bf,#22b6e8)',
      'linear-gradient(150deg,#402b75,#2f6fc4)',
      'linear-gradient(150deg,#22b6e8,#5fe3f5)',
      'linear-gradient(140deg,#5a45a6,#1c78bf)',
      'linear-gradient(160deg,#8f74ff,#22b6e8)'
    ];
    for (var t = 0; t < 15; t++) {
      var tile = document.createElement('span');
      tile.className = 'tile';
      tile.style.background = mgrads[t % mgrads.length];
      montageScreen.appendChild(tile);
      introTiles.push(tile);
    }
  }

  var introTL = null;
  var skipAllBtn = $('#skipAll');

  function startOpening() {
    document.body.classList.add('is-locked');
    introTL = gsap.timeline({ delay: 0.1 });
    introTL
      .from('.intro-photo', { opacity: 0, scale: 1.03, duration: 0.95, ease: 'power2.out' }, 0)
      .to('.bubble', { opacity: 1, duration: 0.28 }, 0.3)
      .to('.bubble-en .ch', { opacity: 1, y: 0, duration: 0.26, stagger: 0.02, ease: 'power1.out' }, 0.38)
      .to('.bubble-ar', { opacity: 1, duration: 0.5 }, '-=0.14')
      .to('.arrow-path', { strokeDashoffset: 0, duration: 0.72, ease: 'power2.inOut' }, '-=0.3')
      .to('.arrow-head', { strokeDashoffset: 0, duration: 0.3 }, '-=0.24')
      .to('.intro-foot', { opacity: 1, duration: 0.4 }, 0.42)
      .to('.intro-skipall', { opacity: 1, duration: 0.4 }, 0.42)
      .to(['.bubble', '.intro-foot'], { opacity: 0, y: -18, duration: 0.45, ease: 'power2.in' }, 1.95)
      .to('.intro-photo', { opacity: 0, scale: 0.94, filter: 'blur(7px)', duration: 1, ease: 'power2.inOut' }, 2.1)
      .to('.bubble-arrow', { opacity: 0, duration: 0.6 }, 2.1)
      .to('.intro-backdrop img', { opacity: 0.3, duration: 0.9 }, 2.15)
      .to('.intro-skipall', { opacity: 0.35, duration: 0.4 }, 2.1)
      .to(montage, { opacity: 1, duration: 0.3 }, 2.55)
      .fromTo(introTiles,
        {
          opacity: 0, scale: 0.7,
          x: function () { return (Math.random() * 2 - 1) * 190; },
          y: function () { return (Math.random() * 2 - 1) * 140; },
          rotate: function () { return (Math.random() * 2 - 1) * 40; }
        },
        { opacity: 1, scale: 1, x: 0, y: 0, rotate: 0, duration: 0.62, stagger: 0.022, ease: 'power3.out' }, 2.62)
      .to('.intro-chips', { opacity: 1, duration: 0.4 }, 3.15)
      .to('.intro-screen', { scale: 1.05, duration: 0.5, ease: 'power2.inOut' }, 3.3)
      .to('.intro-chips', { opacity: 0, duration: 0.3 }, 3.7)
      .to(introTiles, { opacity: 0, scale: 0.55, y: -26, duration: 0.5, stagger: 0.014, ease: 'power2.in' }, 3.72)
      .to(montage, { opacity: 0, duration: 0.35 }, 3.82)
      .to('.intro', { opacity: 0, duration: 0.55, ease: 'power2.inOut' }, 3.95)
      .add(heroIn(), 4.05)
      .call(function () { intro.style.display = 'none'; });
  }

  function skipOpening() {
    if (started) return;
    started = true;
    if (introTL) introTL.kill();
    document.body.classList.remove('is-locked');
    if (!hasGSAP) { if (intro) intro.style.display = 'none'; return; }
    gsap.to(intro, {
      opacity: 0, duration: 0.4, ease: 'power2.out',
      onComplete: function () { intro.style.display = 'none'; }
    });
    heroIn();
  }

  if (intro && noIntro) {
    finishIntro(true);
  } else if (intro) {
    if (hasGSAP && !reduce) {
      gsap.set('.bubble', { opacity: 0 });
      gsap.set('.intro-foot', { opacity: 0 });
      gsap.set('.intro-skipall', { opacity: 0 });
      startOpening();
      if (skipAllBtn) skipAllBtn.addEventListener('click', function (e) { e.stopPropagation(); skipOpening(); });
      intro.addEventListener('pointerdown', function (e) {
        if (e.target.closest && e.target.closest('.intro-skipall')) return;
        skipOpening();
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') skipOpening();
      });
    } else {
      finishIntro(true);
    }
  } else {
    heroIn();
  }

  /* ------------------------------------------------------------ active nav */
  var navLinks = $$('.nav-links a');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle('is-active', a.dataset.nav === en.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['home', 'morph', 'work'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) io.observe(el);
    });
  }

  /* --------------------------------------------------------------- reveals */
  if (hasST && !reduce) {
    $$('[data-reveal]').forEach(function (el) {
      gsap.to(el, {
        opacity: 1, y: 0, duration: 0.9, ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true }
      });
    });
  } else {
    $$('[data-reveal]').forEach(function (el) { el.style.opacity = 1; el.style.transform = 'none'; });
  }

  /* -------------------------------------------------------------- parallax */
  if (hasST && !reduce) {
    gsap.to('.g1', { yPercent: 18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.g2', { yPercent: -14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('#portrait', {
      y: -26, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.7 }
    });
  }

  /* ------------------------------------------------------------- work grid */
  var grid = $('#workGrid');
  var cards = grid ? $$('.work-card', grid) : [];
  var filters = $$('.filter');

  if (hasST && !reduce && cards.length) {
    ScrollTrigger.create({
      trigger: grid, start: 'top 92%', once: true,
      onEnter: function () { gsap.from(cards, { opacity: 0, y: 28, duration: 0.85, stagger: 0.055, ease: 'power3.out' }); }
    });
  }

  function applyFilter(key) {
    if (!cards.length) return;
    var before = new Map();
    cards.forEach(function (c) {
      if (!c.classList.contains('is-hidden')) before.set(c, c.getBoundingClientRect());
    });
    cards.forEach(function (c) {
      c.classList.toggle('is-hidden', !(key === 'all' || c.dataset.cat === key));
    });
    if (hasGSAP && !reduce) {
      cards.forEach(function (c) {
        if (c.classList.contains('is-hidden')) return;
        var last = c.getBoundingClientRect();
        var first = before.get(c);
        if (first) {
          var dx = first.left - last.left, dy = first.top - last.top;
          if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
            gsap.fromTo(c, { x: dx, y: dy }, { x: 0, y: 0, duration: 0.55, ease: 'power3.out', overwrite: true, clearProps: 'transform' });
          }
        } else {
          gsap.fromTo(c, { opacity: 0, y: 16, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.5, ease: 'power3.out', overwrite: true, clearProps: 'transform,opacity' });
        }
      });
    }
    if (hasST) ScrollTrigger.refresh();
  }

  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (btn.classList.contains('is-active')) return;
      filters.forEach(function (b) { b.classList.remove('is-active'); });
      btn.classList.add('is-active');
      applyFilter(btn.dataset.filter);
    });
  });

  /* --------------------------------------------------------------- lightbox */
  var lb = $('#lightbox'), lbCat = $('#lbCat'), lbTitle = $('#lbTitle'), lbNote = $('#lbNote'), lbClose = $('#lbClose'), lbGhost = $('#lbGhost');
  var lastFocus = null;

  function openLightbox(cat, short, slot) {
    if (!lb) return;
    lastFocus = document.activeElement;
    lbCat.textContent = cat;
    if (lbGhost) lbGhost.textContent = short || cat;
    lbTitle.textContent = 'شغل رقم ' + slot;
    lbNote.textContent = 'الإطار ده مستني شغل من نوع ' + cat + '. أول ما الصورة توصل بتظهر هنا بالحجم الكامل.';
    lb.hidden = false;
    document.body.classList.add('is-locked');
    if (hasGSAP && !reduce) {
      gsap.fromTo('.lightbox-panel', { opacity: 0, y: 22, scale: 0.985 }, { opacity: 1, y: 0, scale: 1, duration: 0.42, ease: 'power3.out' });
      gsap.fromTo('.lightbox-backdrop', { opacity: 0 }, { opacity: 1, duration: 0.32 });
    }
    if (lbClose) lbClose.focus();
  }
  function closeLightbox() {
    if (!lb || lb.hidden) return;
    lb.hidden = true;
    document.body.classList.remove('is-locked');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $$('.work-btn').forEach(function (btn) {
    btn.addEventListener('click', function () { openLightbox(btn.dataset.cat, btn.dataset.short, btn.dataset.slot); });
  });
  if (lb) {
    $$('[data-lb-close]', lb).forEach(function (el) { el.addEventListener('click', closeLightbox); });
    if (lbClose) lbClose.addEventListener('click', closeLightbox);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLightbox(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var f = $$('button, [href], input, [tabindex]:not([tabindex="-1"])', lb).filter(function (el) { return el.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }

  /* ----------------------------------------------------------------- cursor */
  var cursor = $('#cursor');
  if (cursor && hasGSAP && !reduce && window.matchMedia('(pointer:fine)').matches) {
    var cx = gsap.quickTo(cursor, 'x', { duration: 0.16, ease: 'power3' });
    var cy = gsap.quickTo(cursor, 'y', { duration: 0.16, ease: 'power3' });
    window.addEventListener('mousemove', function (e) {
      cursor.classList.add('is-on');
      cx(e.clientX); cy(e.clientY);
    }, { passive: true });
    document.addEventListener('mouseover', function (e) {
      var t = e.target.closest ? e.target.closest('.work-btn, a, button') : null;
      cursor.classList.toggle('is-hover', !!t);
      cursor.classList.toggle('is-view', !!(e.target.closest && e.target.closest('.work-btn')));
    });
    document.addEventListener('mouseleave', function () { cursor.classList.remove('is-on'); });
  }

  /* ---------------------------------------------------------------- magnets */
  if (hasGSAP && !reduce && window.matchMedia('(pointer:fine)').matches) {
    $$('[data-magnet]').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        gsap.to(el, {
          x: (e.clientX - r.left - r.width / 2) * 0.16,
          y: (e.clientY - r.top - r.height / 2) * 0.2,
          duration: 0.4, ease: 'power3.out'
        });
      });
      el.addEventListener('mouseleave', function () {
        gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: 'elastic.out(1, 0.5)' });
      });
    });
  }

  /* ============================================================== MORPH ==== */
  (function initMorph() {
    var screenEl = $('#laptopScreen');
    if (!screenEl) return;

    var grads = [
      'linear-gradient(150deg,#3a2c75,#5a45a6)',
      'linear-gradient(150deg,#1c78bf,#22b6e8)',
      'linear-gradient(150deg,#402b75,#2f6fc4)',
      'linear-gradient(150deg,#22b6e8,#5fe3f5)',
      'linear-gradient(140deg,#5a45a6,#1c78bf)',
      'linear-gradient(160deg,#8f74ff,#22b6e8)'
    ];    var tiles = [];
    for (var i = 0; i < 15; i++) {
      var t = document.createElement('span');
      t.className = 'tile';
      t.style.background = grads[i % grads.length];
      screenEl.appendChild(t);
      tiles.push(t);
    }

    if (!hasST || reduce) {
      $$('.tag').forEach(function (el) { el.style.opacity = 1; });
      return;
    }

    var tags = $$('.tag');
    var tlFill = $('#tlFill'), tlMarker = $('#tlMarker'), tlStage = $('#tlStage'), cue = $('#cue');
    var stages = ['٠١ — التجميع', '٠٢ — التفكيك', '٠٣ — التسمية', '٠٤ — إعادة البناء'];
    var narrow = window.matchMedia('(max-width: 760px)').matches;

    var tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '.morph',
        start: 'top top',
        end: narrow ? '+=170%' : '+=240%',
        pin: '.morph-pin',
        scrub: 0.7,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: function (self) {
          var p = self.progress;
          if (tlFill) tlFill.style.width = (p * 100).toFixed(2) + '%';
          if (tlMarker) tlMarker.style.left = (p * 100).toFixed(2) + '%';
          if (tlStage) {
            var idx = p < 0.18 ? 0 : p < 0.52 ? 1 : p < 0.78 ? 2 : 3;
            if (tlStage.textContent !== stages[idx]) tlStage.textContent = stages[idx];
          }
        }
      }
    });

    tl.fromTo('#laptop',
      { rotateX: 15, rotateY: -11, scale: 0.9, y: 26 },
      { rotateX: 0, rotateY: 0, scale: 1, y: 0, duration: 0.16, ease: 'power1.out' }, 0)
      .to(cue, { opacity: 0, duration: 0.08 }, 0.05);

    tiles.forEach(function (tile, k) {
      var col = k % 5, row = Math.floor(k / 5);
      tl.to(tile, {
        x: (col - 2) * (narrow ? 32 : 60) + (Math.random() * 22 - 11),
        y: (row - 1) * (narrow ? 24 : 44) + (Math.random() * 18 - 9),
        z: 90 + Math.random() * 180,
        rotate: (Math.random() * 2 - 1) * 24,
        scale: 0.92,
        duration: 0.3, ease: 'power1.inOut'
      }, 0.14 + k * 0.006);
    });

    tl.to('.laptop-chrome', { opacity: 0, duration: 0.16 }, 0.2)
      .to('.laptop-cam', { opacity: 0, scale: 0.4, duration: 0.1 }, 0.18)
      .to('#laptopBase', { y: narrow ? 24 : 40, opacity: 0, rotateX: -16, duration: 0.2 }, 0.2)
      .to('#laptopShadow', { opacity: 0, scaleX: 0.7, duration: 0.2 }, 0.2)
      .to('.laptop-bezel', { backgroundColor: 'rgba(0,0,0,0)', borderColor: 'rgba(255,255,255,0)', duration: 0.18 }, 0.24);

    tags.forEach(function (tag, k) {
      tl.to(tag, { opacity: 1, duration: 0.06 }, 0.34 + k * 0.055);
    });

    tiles.forEach(function (tile, k) {
      tl.to(tile, { x: 0, y: 0, z: 0, rotate: 0, scale: 1, duration: 0.26, ease: 'power2.inOut' }, 0.72 + (k % 5) * 0.008);
    });
    tl.to('#laptopScreen', { scale: narrow ? 1.06 : 1.14, duration: 0.2 }, 0.74)
      .to('.tag', { opacity: 0, duration: 0.1 }, 0.72)
      .to('.laptop-bezel', { boxShadow: '0 0 60px rgba(34,182,232,.35)', duration: 0.2 }, 0.78);
  })();

  /* ------------------------------------------------------------- debug hook */
  if (params.has('y')) {
    var y = parseFloat(params.get('y')) || 0;
    var settle = function () {
      window.scrollTo(0, y);
      if (hasST) ScrollTrigger.update();
      onScroll();
    };
    if (document.readyState === 'complete') setTimeout(settle, 60);
    else window.addEventListener('load', function () { setTimeout(settle, 60); });
  }

  window.addEventListener('load', function () { if (hasST) ScrollTrigger.refresh(); });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { if (hasST) ScrollTrigger.refresh(); });
  }
})();
