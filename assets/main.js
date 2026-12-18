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


  /* ------------------------------------------------------------------ sound */
  var sound = (function () {
    var ctx = null, bedGain = null, tickBuf = null, whooshBuf = null, started = false, failed = false, lastTick = 0, acc = 0;
    var KEY = 'ms-sound';
    var muted = false;
    try { muted = localStorage.getItem(KEY) === '0'; } catch (e) {}
    var btn = $('#soundToggle');

    function supported() { return !!(window.AudioContext || window.webkitAudioContext); }
    function paint() {
      if (!btn) return;
      btn.setAttribute('aria-pressed', muted ? 'true' : 'false');
      btn.setAttribute('aria-label', muted ? 'تشغيل الصوت' : 'كتم الصوت');
    }
    function level() { return muted ? 0 : 0.055; }
    function load(url) {
      return fetch(url).then(function (r) { return r.arrayBuffer(); }).then(function (b) {
        return new Promise(function (res, rej) { ctx.decodeAudioData(b, res, rej); });
      });
    }
    function start() {
      if (started || failed || reduce || !supported()) return;
      started = true;
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        bedGain = ctx.createGain();
        bedGain.gain.value = level();
        bedGain.connect(ctx.destination);
        load('assets/tick.mp3').then(function (buf) { tickBuf = buf; }).catch(function () {});
        load('assets/whoosh.mp3').then(function (buf) { whooshBuf = buf; }).catch(function () {});
        if (ctx.state === 'suspended') ctx.resume().catch(function () {});
      } catch (e) { failed = true; }
    }
    function tick(rate) {
      if (!ctx || !tickBuf || failed || muted) return;
      var now = ctx.currentTime;
      if (now - lastTick < 0.055) return;
      lastTick = now;
      try {
        var s2 = ctx.createBufferSource(); s2.buffer = tickBuf;
        s2.playbackRate.value = 0.94 + Math.random() * 0.14;
        var g = ctx.createGain(); g.gain.value = (typeof rate === 'number' ? rate : 0.055);
        s2.connect(g); g.connect(ctx.destination); s2.start(0);
      } catch (e) {}
    }
    function whoosh(v) {
      if (!ctx || !whooshBuf || muted || failed) return;
      try {
        var s = ctx.createBufferSource(); s.buffer = whooshBuf;
        var g = ctx.createGain(); g.gain.value = (typeof v === 'number' ? v : 0.28);
        s.connect(g); g.connect(ctx.destination); s.start(0);
      } catch (e) {}
    }
    function toggle() {
      muted = !muted;
      try { localStorage.setItem(KEY, muted ? '0' : '1'); } catch (e) {}
      if (bedGain && ctx) {
        try { bedGain.gain.setTargetAtTime(level(), ctx.currentTime, 0.25); } catch (e) {}
      }
      if (!muted) start();
      paint();
    }
    if (btn) {
      btn.addEventListener('click', function (e) { e.stopPropagation(); toggle(); });
      paint();
      if (reduce) btn.style.display = 'none';
    }
    var kick = function () {
      start();
      document.removeEventListener('pointerdown', kick);
      document.removeEventListener('keydown', kick);
    };
    document.addEventListener('pointerdown', kick);
    document.addEventListener('keydown', kick);
    return { start: start, whoosh: whoosh, tick: tick };
  })();


  /* ------------------------------------------------------------------- i18n */
  var I18N = {
    ar: {
      'brand': 'مراد سلطان', 'nav.work': 'شغلي', 'nav.motion': 'الحركة', 'nav.cta': 'شوف شغلي',
      'hero.role': 'Graphic Design', 'hero.tag': 'Design That Stops The Scroll', 'hero.cta': 'شوف شغلي',
      'work.kicker': 'Portfolio', 'work.title': 'شغلي', 'work.sub': 'اختار نوع الشغل اللي تحب تشوفه',
      'morph.chip': 'اسحب لتفكيك الشاشة', 'morph.line': 'كل تصميم بيتفكّك لطبقات',
      'tl.start': 'البداية', 'tl.end': 'النهاية', 'intro.enter': 'دخول', 'intro.skip': 'تخطي',
      'intro.name': 'مراد سلطان', 'intro.sub': 'Murad Sultan · Graphic Design',
      'wa.label': 'كلّمني واتساب', 'footer.name': 'مراد سلطان — Murad Sultan', 'footer.role': 'Graphic Design',
      'f.all': 'الكل', 'f.logo': 'لوجوهات', 'f.thumbnails': 'صور مصغرة يوتيوب', 'f.posters': 'بوسترات',
      'f.social': 'سوشيال ميديا', 'f.books': 'أغلفة كتب', 'f.stories': 'ستوريز', 'f.video': 'فيديوهات',
      'pending': 'الصورة في الطريق', 'note': 'كل إطار هنا فاضي ومستني شغل حقيقي. أول ما الصور توصل بتتحط مكانه واحدة واحدة.',
      'slot': 'شغل رقم ', 'open': 'فتح',
      'hstrip.kicker': 'الفهرس', 'hstrip.title': 'سبعة أبواب للشغل', 'hstrip.hint': 'اتفرج على الأبواب بالعرض', 'hstrip.meta': '٢ شغل',
      'testi.kicker': 'كلام عن الشغل', 'testi.title': 'كلام العملاء',
      'testi.q1': '«طلبت لوجو لمقهى وكان عندي اسم بس. قعدنا نلف حواليه مرتين، وفي التانية جاب حاجة أبسط من اللي كنت متخيلها وطلعت هي الصح. الملفات وصلت قبل الافتتاح بيوم، فيكتور وجاهزة للوحة المحل والبروفايل.»',
      'testi.n1': 'أحمد', 'testi.r1': 'صاحب مقهى، القاهرة',
      'testi.q2': '«بيشتغل على الصور المصغرة بتاعة القناة. بيبعتلي نسختين كل مرة، واحدة زي ما طلبت وواحدة بفكرة تانية، وأنا بختار. التسليم في ٢٤ ساعة.»',
      'testi.n2': 'نور', 'testi.r2': 'صاحبة قناة يوتيوب',
      'testi.q3': '«كنت محتاج غلاف كتاب قبل معرض، والمطبعة عندها مواصفات معينة للكعب والهامش. هو اللي سأل عن المواصفات دي قبل ما يبدأ، فالملف راح للمطبعة من أول مرة من غير تعديل.»',
      'testi.n3': 'يوسف', 'testi.r3': 'ناشر صغير',
      'testi.q4': '«بعتهوله الشغل الساعة ١١ بالليل أطلب تعديل، رد عليّا الصبح بملف جديد ومنظم في فولدرات، مش صور مبعترة على الواتساب.»',
      'testi.n4': 'سلمى', 'testi.r4': 'براند ملابس'
    },
    en: {
      'brand': 'Murad Sultan', 'nav.work': 'Work', 'nav.motion': 'Motion', 'nav.cta': 'See my work',
      'hero.role': 'Graphic Design', 'hero.tag': 'Design That Stops The Scroll', 'hero.cta': 'See my work',
      'work.kicker': 'Portfolio', 'work.title': 'My work', 'work.sub': 'Pick a category to look at',
      'morph.chip': 'Scroll to take the screen apart', 'morph.line': 'Every design comes apart into layers',
      'tl.start': 'Start', 'tl.end': 'End', 'intro.enter': 'Enter', 'intro.skip': 'Skip',
      'intro.name': 'Murad Sultan', 'intro.sub': 'Murad Sultan · Graphic Design',
      'wa.label': 'WhatsApp me', 'footer.name': 'Murad Sultan — Graphic Design', 'footer.role': 'Graphic Design',
      'f.all': 'All', 'f.logo': 'Logos', 'f.thumbnails': 'YouTube thumbnails', 'f.posters': 'Posters',
      'f.social': 'Social media', 'f.books': 'Book covers', 'f.stories': 'Stories', 'f.video': 'Videos',
      'pending': 'Image on the way', 'note': 'Every frame here is an empty slot waiting for a real piece. They fill in one by one.',
      'slot': 'Work no. ', 'open': 'Open',
      'hstrip.kicker': 'Index', 'hstrip.title': 'Seven doors into the work', 'hstrip.hint': 'Scroll sideways through them', 'hstrip.meta': '2 pieces',
      'testi.kicker': 'What clients say', 'testi.title': 'Client words',
      'testi.q1': '«I needed a logo for a cafe and I only had a name. We went around it twice, and on the second round he brought something simpler than I had in mind, and it turned out to be the right one. The files arrived a day before we opened, vector, ready for the shop sign and the profile.»',
      'testi.n1': 'Ahmed', 'testi.r1': 'Cafe owner, Cairo',
      'testi.q2': '«He does the thumbnails for the channel. Every time he sends two versions, one exactly as asked and one with a different idea, and I pick. Delivered within 24 hours.»',
      'testi.n2': 'Nour', 'testi.r2': 'YouTube channel owner',
      'testi.q3': '«I needed a book cover before a fair, and the printer had specific spine and margin requirements. He asked for those specs before starting, so the file went to the printer first time with no corrections.»',
      'testi.n3': 'Youssef', 'testi.r3': 'Small publisher',
      'testi.q4': '«I sent him the work at 11pm asking for a change, and by morning he had sent a new file, organised in folders, not loose images scattered over WhatsApp.»',
      'testi.n4': 'Salma', 'testi.r4': 'Clothing brand'
    }
  };
  var CATS = {
    logo: { ar: 'لوجوهات', en: 'Logos', short: { ar: 'لوجو', en: 'Logo' } },
    thumbnails: { ar: 'صور مصغرة يوتيوب', en: 'YouTube thumbnails', short: { ar: 'يوتيوب', en: 'YouTube' } },
    posters: { ar: 'بوسترات', en: 'Posters', short: { ar: 'بوستر', en: 'Poster' } },
    social: { ar: 'سوشيال ميديا', en: 'Social media', short: { ar: 'سوشيال', en: 'Social' } },
    books: { ar: 'أغلفة كتب', en: 'Book covers', short: { ar: 'غلاف', en: 'Book' } },
    stories: { ar: 'ستوريز', en: 'Stories', short: { ar: 'ستوري', en: 'Story' } },
    video: { ar: 'فيديوهات', en: 'Videos', short: { ar: 'فيديو', en: 'Video' } }
  };
  var STAGES = {
    ar: ['٠١ — التجميع', '٠٢ — التفكيك', '٠٣ — التسمية', '٠٤ — إعادة البناء'],
    en: ['01 — Assemble', '02 — Separate', '03 — Label', '04 — Rebuild']
  };
  var lang = 'ar';
  try { lang = localStorage.getItem('ms-lang') || 'ar'; } catch (e) {}
  var stageLabels = STAGES[lang];

  function tx(key) { return (I18N[lang] && I18N[lang][key]) || key; }

  function applyLang(next) {
    lang = next;
    try { localStorage.setItem('ms-lang', lang); } catch (e) {}
    doc.lang = lang;
    doc.dir = lang === 'ar' ? 'rtl' : 'ltr';
    stageLabels = STAGES[lang];
    $$('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n');
      if (I18N[lang][k]) el.textContent = I18N[lang][k];
    });
    $$('.work-card').forEach(function (card) {
      var key = card.getAttribute('data-cat');
      var c = CATS[key]; if (!c) return;
      var btn = $('.work-btn', card);
      var catEl = $('.work-cat', card);
      var ghost = $('.work-ghost', card);
      var tag = $('.ph-tag', card);
      if (catEl) catEl.textContent = c[lang];
      if (ghost) ghost.textContent = c.short[lang];
      if (tag) tag.textContent = tx('pending');
      if (btn) { btn.setAttribute('data-cat', c[lang]); btn.setAttribute('data-short', c.short[lang]); }
    });
    var note = $('.grid-note');
    if (note) {
      var tag2 = $('.ph-tag', note);
      if (tag2) tag2.textContent = tx('pending');
      $$('span, p', note).forEach(function () {});
      var txt = note.lastChild;
      if (txt && txt.nodeType === 3) txt.textContent = ' ' + tx('note');
    }
    if (waBtn) waBtn.setAttribute('aria-label', tx('wa.label'));
    $$('.langswitch button').forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-lang') === lang); });
    if (hasST) ScrollTrigger.refresh();
  }

  var langSwitch = $('#langSwitch');
  if (langSwitch) {
    $$('button', langSwitch).forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('data-lang') === lang) return;
        applyLang(b.getAttribute('data-lang'));
        sound.whoosh(0.12);
      });
    });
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
  var lastY = window.pageYOffset || 0, tickAcc = 0;
  window.addEventListener('scroll', function () {
    var y = window.pageYOffset || 0;
    tickAcc += Math.abs(y - lastY); lastY = y;
    if (tickAcc > 110) { tickAcc = 0; sound.tick(0.05); }
  }, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  applyLang(lang);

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
    sound.start();
    sound.whoosh(0.3);
    setTimeout(function () { sound.whoosh(0.2); }, 820);
    gsap.set('.hero-name, .hero-role, .hero-tag, .portrait, .cta-wrap', { opacity: 1 });
    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    tl.from('.hero-name .word', { yPercent: 116, duration: 1.2, ease: 'expo.out', stagger: 0.09 }, 0)
      .from('.hero-role', { opacity: 0, y: 16, duration: 0.8 }, 0.16)
      .from('.hero-tag', { opacity: 0, y: 16, duration: 0.8 }, 0.24)
      .from('.portrait', { opacity: 0, scale: 0.86, duration: 1, ease: 'power3.out' }, 0.22)
      .from('.cta-wrap', { opacity: 0, y: 18, duration: 0.8 }, 0.34);
    return tl;
  }

  function finishIntro(instant) {
    if (started) return;
    started = true;
    document.body.classList.remove('is-locked');
    if (!intro) { heroIn(); return; }
    if (instant || !hasGSAP) {
      intro.style.display = 'none';
      if (hasGSAP) gsap.set('.hero-name, .hero-role, .hero-tag, .portrait, .cta-wrap', { opacity: 1 });
      else $$('.hero-name, .hero-role, .hero-tag, .portrait, .cta-wrap').forEach(function (el) { el.style.opacity = 1; });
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
    for (var ti = 0; ti < 9; ti++) {
      var tile = document.createElement('span');
      tile.className = 'tile';
      tile.style.background = mgrads[ti % mgrads.length];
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
      .to('.intro-photo', { opacity: 0, scale: 1.04, duration: 1, ease: 'power2.inOut' }, 2.1)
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
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function () { sound.whoosh(0.12); });
  });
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
      sound.whoosh(0.14);
    });
  });

  /* --------------------------------------------------------------- lightbox */
  var lb = $('#lightbox'), lbCat = $('#lbCat'), lbTitle = $('#lbTitle'), lbNote = $('#lbNote'), lbClose = $('#lbClose'), lbGhost = $('#lbGhost');
  var lastFocus = null;

  function openLightbox(cat, short, slot, src) {
    if (!lb) return;
    lastFocus = document.activeElement;
    lbCat.textContent = cat;
    if (lbGhost) lbGhost.textContent = short || cat;
    lbTitle.textContent = tx('slot') + slot;
    lbNote.textContent = (lang === 'ar' ? 'الإطار ده مستني شغل من نوع ' : 'This frame is waiting for a ') + cat + (lang === 'ar' ? '. أول ما الصورة توصل بتظهر هنا بالحجم الكامل.' : ' piece. It opens here at full size once the file is in.');
    lb.hidden = false;
    document.body.classList.add('is-locked');
    if (hasGSAP && !reduce) {
      var panel = $('.lightbox-panel');
      var from = null;
      if (panel && src && src.getBoundingClientRect) {
        var r = src.getBoundingClientRect(), pr = panel.getBoundingClientRect();
        if (r.width > 0 && pr.width > 0) {
          from = {
            x: (r.left + r.width / 2) - (pr.left + pr.width / 2),
            y: (r.top + r.height / 2) - (pr.top + pr.height / 2),
            scaleX: Math.max(0.08, r.width / pr.width),
            scaleY: Math.max(0.08, r.height / pr.height),
            opacity: 0.25
          };
        }
      }
      if (from) gsap.fromTo(panel, from, { x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1, duration: 0.62, ease: 'power3.out' });
      else gsap.fromTo('.lightbox-panel', { opacity: 0, y: 22, scale: 0.985 }, { opacity: 1, y: 0, scale: 1, duration: 0.42, ease: 'power3.out' });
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
    btn.addEventListener('click', function () { openLightbox(btn.dataset.cat, btn.dataset.short, btn.dataset.slot, btn); });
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



  /* ------------------------- horizontal index passage (sticky, no pin) */
  (function initHStrip() {
    var sec = $('.hstrip'), track = $('#hstripTrack');
    if (!sec || !track || !hasGSAP || !hasST || reduce) return;
    if (window.matchMedia('(max-width: 999px)').matches) return;
    var dist = 0;
    function measure() {
      dist = Math.max(0, track.scrollWidth - window.innerWidth + 40);
      sec.style.height = (window.innerHeight + dist) + 'px';
    }
    measure();
    gsap.to(track, {
      x: function () { return -dist; },
      ease: 'none',
      scrollTrigger: {
        trigger: sec, start: 'top top', end: function () { return '+=' + dist; },
        scrub: 0.6, invalidateOnRefresh: true, onRefresh: measure
      }
    });
    window.addEventListener('resize', function () { measure(); if (hasST) ScrollTrigger.refresh(); });
  })();

  /* ------------------------------------------- hero motif + cta mechanism */
  (function initHeroMotif() {
    var hm = $('#heroMotif'), scr = $('#hmScreen'), cm = $('#ctaMotif');
    if (!hasGSAP || reduce) return;
    var grads = [
      'linear-gradient(150deg,#3a2c75,#5a45a6)',
      'linear-gradient(150deg,#1c78bf,#22b6e8)',
      'linear-gradient(150deg,#402b75,#2f6fc4)',
      'linear-gradient(150deg,#22b6e8,#5fe3f5)',
      'linear-gradient(140deg,#5a45a6,#1c78bf)',
      'linear-gradient(160deg,#8f74ff,#22b6e8)'
    ];
    var timelines = [];
    var build = function () {
      if (hm && scr && !scr.childElementCount) {
        var tiles = [];
        for (var i = 0; i < 9; i++) {
          var el = document.createElement('span');
          el.className = 'tile';
          el.style.background = grads[i % grads.length];
          scr.appendChild(el);
          tiles.push(el);
        }
        var chips = $$('.hm-chip', hm);
        var tl = gsap.timeline({ repeat: -1, repeatDelay: 0.8, defaults: { ease: 'power2.inOut' } });
        tl.to(tiles, {
            duration: 1.5, stagger: { each: 0.03, from: 'random' },
            x: function () { return (Math.random() * 2 - 1) * 44; },
            y: function () { return (Math.random() * 2 - 1) * 32; },
            z: function () { return Math.random() * 90; },
            rotate: function () { return (Math.random() * 2 - 1) * 15; },
            scale: 0.84
          }, 0.6)
          .to(chips, { opacity: 1, duration: 0.4, stagger: 0.15 }, 1.0)
          .to(tiles, { x: 0, y: 0, z: 0, rotate: 0, scale: 1, duration: 1.4, stagger: { each: 0.025, from: 'center' } }, 3.0)
          .to(chips, { opacity: 0, duration: 0.3 }, 3.2)
          .to(scr, { rotate: 7, scale: 1.05, duration: 1.8, ease: 'power2.inOut' }, 4.9)
          .to(scr, { rotate: 0, scale: 1, duration: 1.8, ease: 'power2.inOut' }, 7.0);
        timelines.push(tl);
      }
      if (false && cm && !cm.childElementCount) {
        var n = 7, pieces = [];
        for (var k = 0; k < n; k++) {
          var piece = document.createElement('span');
          piece.style.left = (k * (100 / n)) + '%';
          piece.style.width = 'calc(' + (100 / n) + '% - 8px)';
          cm.appendChild(piece);
          pieces.push(piece);
        }
        var tl2 = gsap.timeline({ repeat: -1, repeatDelay: 0.9, defaults: { ease: 'power2.inOut' } });
        tl2.to(pieces, {
            duration: 1.4, stagger: { each: 0.05, from: 'center' },
            x: function (i) { return (i - 3) * 10; },
            y: function (i) { return Math.sin(i * 1.7) * 14; },
            rotate: function (i) { return (i % 2 ? 1 : -1) * 9; },
            scaleY: 0.7
          }, 0.9)
          .to(pieces, { x: 0, y: 0, rotate: 0, scaleY: 1, duration: 1.3, stagger: { each: 0.04, from: 'edges' } }, 2.8);
        timelines.push(tl2);
      }
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            timelines.forEach(function (t) { if (e.isIntersecting) t.play(); else t.pause(); });
          });
        }, { threshold: 0.05 }).observe($('.hero'));
      }
    };
    if (window.requestIdleCallback) requestIdleCallback(build, { timeout: 1500 });
    else setTimeout(build, 350);
  })();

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
    for (var i = 0; i < 9; i++) {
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
    var narrow = window.matchMedia('(max-width: 760px)').matches;

    var tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: '.morph',
        start: 'top top',
        end: narrow ? '+=170%' : '+=240%',
        pin: false,
        scrub: 0.7,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: function (self) {
          var p = self.progress;
          if (tlFill) tlFill.style.width = (p * 100).toFixed(2) + '%';
          if (tlMarker) tlMarker.style.left = (p * 100).toFixed(2) + '%';
          if (tlStage) {
            var idx = p < 0.18 ? 0 : p < 0.52 ? 1 : p < 0.78 ? 2 : 3;
            if (tlStage.textContent !== stageLabels[idx]) tlStage.textContent = stageLabels[idx];
          }
        }
      }
    });

    if (hasST) {
      ScrollTrigger.create({ trigger: '.morph', start: 'top 60%', once: true, onEnter: function () { sound.whoosh(0.2); } });
      ScrollTrigger.create({ trigger: '#work', start: 'top 70%', once: true, onEnter: function () { sound.whoosh(0.18); } });
    }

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
