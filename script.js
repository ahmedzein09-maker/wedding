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
  rsvpMessage: 'سأحضر حفل زفاف أحمد وإيمان بإذن الله',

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
  const toArabic = (n, pad = 2) => String(n).padStart(pad, '0').replace(/\d/g, d => AR_DIGITS[d]);

  /* ---------------- Intro / envelope ---------------- */
  const intro = $('#intro');
  const envelope = $('#envelope');
  document.body.classList.add('is-locked');

  let opened = false;
  function openInvitation() {
    if (opened) return;
    opened = true;
    Music.start();                         // must run inside the tap handler (autoplay rules)
    intro.classList.add('is-opening');
    const fadeAt = reduceMotion ? 50 : 2500;
    setTimeout(() => {
      intro.classList.add('is-gone');
      document.body.classList.remove('is-locked');
      window.scrollTo(0, 0);
      $('#main').focus({ preventScroll: true });
      revealHero();
      Petals.start();
    }, fadeAt);
    setTimeout(() => intro.remove(), fadeAt + 1000);
  }
  envelope.addEventListener('click', openInvitation);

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
      cdDone.textContent = now < end ? 'بدأ الحفل .. حيّاكم الله' : 'تمّ الحفل بحمد الله .. شكراً لمشاركتكم فرحتنا';
      clearInterval(cdTimer);
      return;
    }
    const s = Math.floor(diff / 1000);
    units.d.textContent = toArabic(Math.floor(s / 86400));
    units.h.textContent = toArabic(Math.floor((s % 86400) / 3600));
    units.m.textContent = toArabic(Math.floor((s % 3600) / 60));
    units.s.textContent = toArabic(s % 60);
  }
  tick();
  cdTimer = setInterval(tick, 1000);

  /* ---------------- RSVP ---------------- */
  const num = String(CONFIG.whatsappNumber || '').replace(/\D/g, '');
  if (num) {
    $('#rsvp-link').href = `https://wa.me/${num}?text=${encodeURIComponent(CONFIG.rsvpMessage)}`;
    $('#rsvp').hidden = false;
  }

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
      btn.setAttribute('aria-label', isPlaying ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى');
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
