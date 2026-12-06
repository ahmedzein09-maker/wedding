/* ==========================================================
   Wedding invitation — Ahmed & Eman
   Edit the CONFIG block below; nothing else needs changing.
   ========================================================== */
const CONFIG = {
  // Start of the celebration in Muscat time (UTC+4): 24 Dec 2026, 8:00 PM
  eventStart: '2026-12-24T20:00:00+04:00',
  // End: midnight (start of 25 Dec)
  eventEnd: '2026-12-25T00:00:00+04:00',

  // WhatsApp RSVP number in international format, digits only, no "+" or spaces.
  // Example: '96891234567'. Leave empty ('') to hide the RSVP section.
  whatsappNumber: '971566109021',
  rsvpMessage: {
    ar: 'سأحضر حفل زفاف أحمد وإيمان بإذن الله',
    en: "I'll be attending Ahmed & Eman's wedding, God willing",
  },

  // Background music (YouTube IFrame API, never downloaded)
  youtubeId: 'CsZiPWPwgv0',
  volume: 70,
  // Optional fallback, used only if the YouTube video can't play.
  localMusic: 'assets/music.mp3',
};

(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  const fmt = (n, pad = 2) => {
    const v = String(n).padStart(pad, '0');
    return lang === 'ar' ? v.replace(/\d/g, d => AR_DIGITS[d]) : v;
  };

  /* ---------------- Languages ---------------- */
  // Arabic text is read from the page itself; English lives here.
  const EN = {
    opening: 'With love and joy,<br>we invite you to celebrate our wedding',
    groom: 'Ahmed', bride: 'Eman', and: 'and', couple: 'The bride and groom',
    heroDate: 'Thursday, 24 December 2026',
    dateTitle: 'The Celebration', month: 'December', weekday: 'Thursday', day: '24', year: '2026',
    time: 'From 8:00 PM<br>until midnight',
    days: 'Days', hours: 'Hours', minutes: 'Minutes', seconds: 'Seconds',
    programTitle: 'Programme of the Day', programSub: 'What we have planned for you',
    t1time: '8:00 PM', t1title: 'The Celebration Begins', t1desc: 'We begin our evening celebrating in your company.',
    t4time: '9:00 PM', t4title: 'Dinner', t4desc: 'We gather together for dinner.',
    t2time: '11:00 PM', t2title: 'Jirtig', t2desc: 'The traditional Sudanese Jirtig ceremony.',
    t3time: '12:00 Midnight', t3title: 'Farewell', t3desc: 'We close the night with congratulations and warm wishes.',
    venueKicker: 'Venue', venueName: 'Sadaf Hall', venueAlt: 'قاعة صدف', venueArea: 'Seeb Beach, Muscat',
    mapBtn: 'View location on the map',
    notes: 'Notes', noKids: 'Kindly, no children', thanks: 'Thank you for your understanding',
    closing: 'Your presence completes our joy',
    rsvpTitle: 'RSVP', rsvpText: 'We would be delighted if you could confirm your attendance', rsvpBtn: 'Confirm via WhatsApp',
    shortDate: '24 · 12 · 2026',
  };
  const UI = {
    ar: { title: 'دعوة زفاف أحمد وإيمان', started: 'بدأ الحفل .. حيّاكم الله', ended: 'تمّ الحفل بحمد الله .. شكراً لمشاركتكم فرحتنا',
          musicOn: 'إيقاف الموسيقى', musicOff: 'تشغيل الموسيقى', toggle: 'English' },
    en: { title: "Ahmed & Eman's Wedding Invitation", started: 'The celebration has begun, welcome!', ended: 'Thank you for sharing our joy',
          musicOn: 'Pause music', musicOff: 'Play music', toggle: 'العربية' },
  };
  const AR = {};
  document.querySelectorAll('[data-i18n]').forEach(el => { AR[el.dataset.i18n] = el.innerHTML; });
  document.querySelectorAll('[data-i18n-label]').forEach(el => { AR[el.dataset.i18nLabel] = el.getAttribute('aria-label'); });
  document.querySelectorAll('[data-i18n-alt]').forEach(el => { AR[el.dataset.i18nAlt] = el.alt; });

  let lang = 'ar';
  const t = key => UI[lang][key];
  function setLang(next) {
    lang = next === 'en' ? 'en' : 'ar';
    const dict = lang === 'en' ? EN : AR;
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === 'en' ? 'ltr' : 'rtl';
    document.title = t('title');
    document.querySelectorAll('[data-i18n]').forEach(el => { el.innerHTML = dict[el.dataset.i18n]; });
    document.querySelectorAll('[data-i18n-label]').forEach(el => el.setAttribute('aria-label', dict[el.dataset.i18nLabel]));
    document.querySelectorAll('[data-i18n-alt]').forEach(el => { el.alt = dict[el.dataset.i18nAlt]; });
    const toggle = $('#lang-toggle');
    toggle.textContent = t('toggle');
    toggle.lang = lang === 'en' ? 'ar' : 'en';
    const num = String(CONFIG.whatsappNumber || '').replace(/\D/g, '');
    if (num) $('#rsvp-link').href = `https://wa.me/${num}?text=${encodeURIComponent(CONFIG.rsvpMessage[lang])}`;
    if (typeof tick === 'function') tick();
    Music.relabel();
    try { localStorage.setItem('lang', lang); } catch (_) {}
  }

  /* ---------------- Intro / envelope ---------------- */
  const intro = $('#intro');
  const envelope = $('#envelope');
  document.body.classList.add('is-locked');

  const langPick = $('#lang-pick');
  let opened = false, chosen = false;
  function openInvitation() {
    if (opened) return;
    opened = true;
    Music.start();                         // must run inside the tap handler (autoplay rules)
    intro.classList.add('is-opening');
    // Once the card is out, ask which language to show.
    setTimeout(() => {
      langPick.hidden = false;
      const prev = (() => { try { return localStorage.getItem('lang'); } catch (_) { return null; } })();
      langPick.querySelector(`[data-lang="${prev === 'en' ? 'en' : 'ar'}"]`).focus({ preventScroll: true });
    }, reduceMotion ? 50 : 2100);
  }
  envelope.addEventListener('click', openInvitation);
  langPick.addEventListener('click', e => {
    const b = e.target.closest('[data-lang]');
    if (b) chooseLanguage(b.dataset.lang);
  });
  $('#lang-toggle').addEventListener('click', () => setLang(lang === 'ar' ? 'en' : 'ar'));

  function chooseLanguage(choice) {
    if (chosen) return;
    chosen = true;
    setLang(choice);
    const fadeAt = reduceMotion ? 50 : 300;
    setTimeout(() => {
      $('#lang-toggle').hidden = false;
      intro.classList.add('is-gone');
      document.body.classList.remove('is-locked');
      window.scrollTo(0, 0);
      $('#main').focus({ preventScroll: true });
      revealHero();
      Petals.start();
    }, fadeAt);
    setTimeout(() => intro.remove(), fadeAt + 1000);
  }

  /* ---------------- Scroll reveal ---------------- */
  const reveals = [...document.querySelectorAll('.reveal')];
  const heroReveals = reveals.filter(el => el.closest('.hero'));
  function revealHero() { heroReveals.forEach(el => el.classList.add('is-visible')); }

  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    reveals.filter(el => !heroReveals.includes(el)).forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-visible'));
  }

  /* ---------------- Countdown ---------------- */
  const start = new Date(CONFIG.eventStart).getTime();
  const end = new Date(CONFIG.eventEnd).getTime();
  const cd = $('#countdown');
  const cdDone = $('#countdown-done');
  const units = { d: $('[data-unit="d"]', cd), h: $('[data-unit="h"]', cd), m: $('[data-unit="m"]', cd), s: $('[data-unit="s"]', cd) };
  let cdTimer;
  function tick() {
    const now = Date.now();
    const diff = start - now;
    if (diff <= 0) {
      cd.hidden = true;
      cdDone.hidden = false;
      cdDone.textContent = now < end ? t('started') : t('ended');
      clearInterval(cdTimer);
      return;
    }
    const s = Math.floor(diff / 1000);
    units.d.textContent = fmt(Math.floor(s / 86400));
    units.h.textContent = fmt(Math.floor((s % 86400) / 3600));
    units.m.textContent = fmt(Math.floor((s % 3600) / 60));
    units.s.textContent = fmt(s % 60);
  }
  tick();
  cdTimer = setInterval(tick, 1000);

  /* ---------------- RSVP ---------------- */
  if (String(CONFIG.whatsappNumber || '').replace(/\D/g, '')) $('#rsvp').hidden = false;

  /* ---------------- Falling rose petals (canvas) ---------------- */
  const Petals = (() => {
    const canvas = $('#petals');
    const hero = $('#hero');
    if (!canvas || reduceMotion || !canvas.getContext) return { start() {} };
    const ctx = canvas.getContext('2d');
    const colors = [['#8E1424', '#C33447'], ['#6E0A17', '#A51F31'], ['#A32A3A', '#D4505F']];
    let w = 0, h = 0, dpr = 1, petals = [], raf = 0, running = false, visible = true, last = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = hero.clientWidth; h = hero.clientHeight;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    function make(initial) {
      const size = 9 + Math.random() * 10;
      const c = colors[(Math.random() * colors.length) | 0];
      return {
        x: Math.random() * w,
        y: initial ? Math.random() * h : -20 - Math.random() * 60,
        size, c,
        vy: 22 + Math.random() * 28,          // px per second
        sway: 18 + Math.random() * 30,
        phase: Math.random() * Math.PI * 2,
        spin: (Math.random() - .5) * 1.6,
        rot: Math.random() * Math.PI * 2,
        flip: Math.random() * Math.PI * 2,
        flipSpeed: 1 + Math.random() * 2,
      };
    }
    function drawPetal(p) {
      ctx.save();
      ctx.translate(p.x + Math.sin(p.phase) * p.sway, p.y);
      ctx.rotate(p.rot);
      ctx.scale(1, Math.max(.2, Math.abs(Math.cos(p.flip))));
      const s = p.size;
      const g = ctx.createLinearGradient(0, -s, 0, s);
      g.addColorStop(0, p.c[1]); g.addColorStop(1, p.c[0]);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(0, s);
      ctx.bezierCurveTo(-s * 1.1, s * .2, -s * .7, -s * .9, 0, -s * .7);
      ctx.bezierCurveTo(s * .7, -s * .9, s * 1.1, s * .2, 0, s);
      ctx.fill();
      ctx.restore();
    }
    function frame(t) {
      if (!running) return;
      const dt = Math.min((t - (last || t)) / 1000, .05); last = t;
      ctx.clearRect(0, 0, w, h);
      for (const p of petals) {
        p.y += p.vy * dt; p.phase += dt * .9; p.rot += p.spin * dt; p.flip += p.flipSpeed * dt;
        if (p.y > h + 30) Object.assign(p, make(false));
        drawPetal(p);
      }
      raf = requestAnimationFrame(frame);
    }
    function play() { if (!running && visible && !document.hidden) { running = true; last = 0; raf = requestAnimationFrame(frame); } }
    function pause() { running = false; cancelAnimationFrame(raf); }

    return {
      start() {
        resize();
        const count = w < 500 ? 18 : 30;
        petals = Array.from({ length: count }, () => make(true));
        window.addEventListener('resize', resize, { passive: true });
        document.addEventListener('visibilitychange', () => (document.hidden ? pause() : play()));
        if ('IntersectionObserver' in window) {
          new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? play() : pause(); }).observe(hero);
        }
        play();
      },
    };
  })();

  /* ---------------- Background music ---------------- */
  const Music = (() => {
    const btn = $('#music-btn');
    let source = null;            // 'yt' | 'mp3' | null
    let player = null;
    let ytReady = false, ytFailed = false;
    let wantPlay = false, playing = false, pausedByHidden = false;
    let audio = null, mp3Ok = null, watchdog = 0;

    // Is the optional local mp3 present? (404 on GitHub Pages / Netlify if not)
    const mp3Check = fetch(CONFIG.localMusic, { method: 'HEAD', cache: 'no-store' })
      .then(r => { mp3Ok = r.ok && !/text\/html/i.test(r.headers.get('content-type') || ''); return mp3Ok; })
      .catch(() => (mp3Ok = false));

    function setUI(isPlaying) {
      playing = isPlaying;
      btn.hidden = false;
      btn.classList.toggle('is-off', !isPlaying);
      btn.setAttribute('aria-pressed', String(isPlaying));
      btn.setAttribute('aria-label', isPlaying ? t('musicOn') : t('musicOff'));
    }
    function hideUI() { btn.hidden = true; playing = false; }

    // --- YouTube ---
    function loadYT() {
      if (!/^https?:/.test(location.protocol)) { ytFailed = true; return; } // file:// can't embed
      window.onYouTubeIframeAPIReady = () => {
        try {
          player = new YT.Player('yt-player', {
            width: 1, height: 1, videoId: CONFIG.youtubeId,
            playerVars: { autoplay: 0, controls: 0, disablekb: 1, fs: 0, loop: 1, playlist: CONFIG.youtubeId,
                          playsinline: 1, rel: 0, iv_load_policy: 3, origin: location.origin },
            events: {
              onReady() { ytReady = true; if (wantPlay && source !== 'mp3') playYT(); },
              onError() { failYT(); },
              onStateChange(e) {
                if (source !== 'yt' && source !== null) return;
                if (e.data === YT.PlayerState.PLAYING) { clearTimeout(watchdog); source = 'yt'; setUI(true); }
                else if (e.data === YT.PlayerState.ENDED) { player.seekTo(0); player.playVideo(); }
              },
            },
          });
        } catch (_) { failYT(); }
      };
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.async = true;
      s.onerror = failYT;
      document.head.appendChild(s);
    }
    function playYT() {
      source = 'yt';
      try { player.unMute(); player.setVolume(CONFIG.volume); player.playVideo(); } catch (_) { return failYT(); }
      clearTimeout(watchdog);
      // If the browser blocked playback, show the button as "off" so one more tap starts it.
      watchdog = setTimeout(() => { if (!playing && !ytFailed) setUI(false); }, 4000);
    }
    function failYT() {
      if (ytFailed) return;
      ytFailed = true; clearTimeout(watchdog);
      try { player && player.stopVideo(); } catch (_) {}
      if (source === 'yt') source = null;
      if (wantPlay) playMp3();
    }

    // --- Local mp3 fallback ---
    function playMp3() {
      mp3Check.then(ok => {
        if (!ok) { hideUI(); return; }     // fail silently
        source = 'mp3';
        if (!audio) { audio = new Audio(CONFIG.localMusic); audio.loop = true; audio.volume = CONFIG.volume / 100; }
        audio.play().then(() => setUI(true)).catch(() => setUI(false));
      });
    }

    function pause() {
      if (source === 'yt' && player) { try { player.pauseVideo(); } catch (_) {} }
      if (source === 'mp3' && audio) audio.pause();
      setUI(false);
    }
    function resume() {
      if (source === 'yt' && !ytFailed && ytReady) playYT();
      else if (source === 'mp3' || ytFailed) playMp3();
      else if (!ytReady) { wantPlay = true; }
    }

    btn.addEventListener('click', () => (playing ? pause() : resume()));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && playing) { pausedByHidden = true; pause(); }
      else if (!document.hidden && pausedByHidden) { pausedByHidden = false; resume(); }
    });

    loadYT();

    return {
      relabel() { if (!btn.hidden) setUI(playing); },
      start() {
        wantPlay = true;
        if (!ytFailed && ytReady) playYT();
        else if (ytFailed) playMp3();
        else {
          // API still loading: onReady will play. Give up on YouTube after 8 s.
          setTimeout(() => { if (!ytReady && !ytFailed) failYT(); }, 8000);
        }
      },
    };
  })();
})();
