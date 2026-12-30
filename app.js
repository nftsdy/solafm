/* ==========================================================================
   SOLA FM — Cozy Lo-Fi Radio & Second-Monitor Focus Studio
   YouTube IFrame Radio Engine + Animated Sky Canvas + Procedural Web Audio
   Ambient Soundscape Mixer + Pomodoro Focus Timer + Zen Mode
   ========================================================================== */
(function () {
  "use strict";

  const URL_PARAMS = new URLSearchParams(window.location.search);
  const FORCE_MUTE = URL_PARAMS.get("mute") === "1";
  const URL_THEME = URL_PARAMS.get("theme");
  const FAV_KEY = "sola_favs_v1";
  const THEME_KEY = "sola_theme_v1";
  const POMO_CIRC = 226.2; // 2 * PI * 36

  // Bilingual search aliases so typing English OR Russian activity words finds stations
  const SEARCH_ALIASES = {
    "учеба": "study",
    "учёба": "study",
    "экзамен": "study",
    "уборка": "cleaning",
    "убираться": "cleaning",
    "дом": "cleaning",
    "кодинг": "coding",
    "работа": "coding",
    "программирование": "coding",
    "сон": "sleep",
    "спать": "sleep",
    "дождь": "sleep",
    "чтение": "reading",
    "книга": "reading",
    "кафе": "reading",
    "джаз": "reading",
    "ночь": "drive",
    "машина": "drive",
    "поездка": "drive",
    "синтвейв": "drive",
    "игры": "gaming",
    "чилл": "gaming",
    "утро": "morning",
    "кофе": "morning",
  };

  // Inline dead-center SVGs (no Unicode baseline drift)
  const SVG = {
    play: '<svg viewBox="0 0 24 24" width="19" height="19"><path d="M7.5 5.2L19.2 12 7.5 18.8V5.2z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24" width="18" height="18"><rect x="6.2" y="5" width="4.2" height="14" rx="1.2" fill="currentColor"/><rect x="13.6" y="5" width="4.2" height="14" rx="1.2" fill="currentColor"/></svg>',
    volOn: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none"><path d="M4 9.5h4.2L13.5 5v14l-5.3-4.5H4a1 1 0 01-1-1v-3a1 1 0 011-1z" fill="currentColor"/><path d="M16.4 8.6a4.8 4.8 0 010 6.8M18.9 6.2a8.2 8.2 0 010 11.6" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>',
    volMute: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none"><path d="M4 9.5h4.2L13.5 5v14l-5.3-4.5H4a1 1 0 01-1-1v-3a1 1 0 011-1z" fill="currentColor"/><path d="M16.2 9.2l5.2 5.6M21.4 9.2l-5.2 5.6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    heart: '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>',
    sun: '<svg viewBox="0 0 24 24" width="16" height="16"><circle cx="12" cy="12" r="4.8" fill="currentColor"/><g stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 2.5v2.2M12 19.3v2.2M4.8 4.8l1.6 1.6M17.6 17.6l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.8 19.2l1.6-1.6M17.6 6.4l1.6-1.6"/></g></svg>',
    moon: '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M20.2 14.9A8.6 8.6 0 019.1 3.8a8.8 8.8 0 1011.1 11.1z" fill="currentColor"/></svg>',
  };

  const AMBIENT_CHANNELS = [
    { id: "rain", label: "Window Rain", icon: '<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M5.5 11.5a3.5 3.5 0 01.7-6.9 4.5 4.5 0 018.6 1.4 2.8 2.8 0 01-.3 5.5H5.5z"/><path d="M7 14.5l-1 2.2M10.5 14.5l-1 2.2M14 14.5l-1 2.2"/></svg>' },
    { id: "vinyl", label: "Vinyl Crackle", icon: '<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10" cy="10" r="7.2"/><circle cx="10" cy="10" r="2.2"/></svg>' },
    { id: "fire", label: "Fireplace", icon: '<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10.2 2.8c.5 2.7-2.2 3.8-2.2 6.2 0 1.4.9 2.3 2 2.3 1.4 0 2.3-1.1 2.3-2.5 1.8 1.2 2.9 3 2.9 5a5.2 5.2 0 01-10.4 0c0-3.1 2.4-6.2 5.4-11z"/></svg>' },
    { id: "wind", label: "Night Breeze", icon: '<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M3 8h9.5a2 2 0 10-1.6-3.2M3 12h12a2 2 0 11-1.6 3.2M3 15.5h5.5"/></svg>' },
    { id: "waves", label: "Ocean Waves", icon: '<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M2.5 9c1.8-1.8 3.2-1.8 5 0s3.2 1.8 5 0 3.2-1.8 5 0M2.5 13.5c1.8-1.8 3.2-1.8 5 0s3.2 1.8 5 0 3.2-1.8 5 0"/></svg>' },
  ];

  const MIXER_PRESETS = {
    rainyCafe: { label: "Rainy Study", levels: { rain: 48, vinyl: 26, fire: 0, wind: 14, waves: 0 } },
    fireplace: { label: "Vinyl Hearth", levels: { rain: 16, vinyl: 34, fire: 52, wind: 0, waves: 0 } },
    coastal: { label: "Night Coast", levels: { rain: 0, vinyl: 12, fire: 0, wind: 28, waves: 56 } },
  };

  // ==================== APP STATE ====================
  const STATIONS = Array.isArray(window.SOLA_STATIONS) ? window.SOLA_STATIONS : [];
  const MOODS = Array.isArray(window.SOLA_MOODS) ? window.SOLA_MOODS : [];

  const state = {
    theme: loadInitialTheme(),
    view: "listen",
    activeMood: "all",
    gridQuery: "",
    railQuery: "",
    currentId: STATIONS[0] ? STATIONS[0].id : null,
    playing: false,
    userStarted: false,
    muted: FORCE_MUTE ? true : true, // starts silently until user starts/unmutes (never shocks speakers)
    volume: FORCE_MUTE ? 0 : 38,
    favorites: loadFavorites(),
    zenOpen: false,
    // Pomodoro
    pomoMinutes: 25,
    pomoRemaining: 25 * 60,
    pomoRunning: false,
    pomoTimer: null,
    // Ambient mixer levels (0..100)
    mixLevels: { rain: 0, vinyl: 0, fire: 0, wind: 0, waves: 0 },
    activePreset: null,
  };

  let ytPlayer = null;
  let ytReady = false;
  let ytApiLoaded = false;
  let pendingPlay = false;
  let toastTimer = null;

  // ==================== DOM CACHE ====================
  const $ = (id) => document.getElementById(id);
  const el = {
    skyCanvas: $("ambientSkyCanvas"),
    skyWash: $("skyWash"),
    brandBtn: $("brandBtn"),
    favCountBadge: $("favCountBadge"),
    hdrSearchWrap: $("hdrSearchWrap"),
    hdrSearchInput: $("hdrSearchInput"),
    hdrSearchDrop: $("hdrSearchDrop"),
    celestialToggle: $("celestialToggle"),
    zenOpenBtn: $("zenOpenBtn"),
    stageViewport: $("stageViewport"),
    stagePoster: $("stagePoster"),
    stageYtMount: $("stageYtMount"),
    stageLiveTxt: $("stageLiveTxt"),
    stagePurposeChip: $("stagePurposeChip"),
    stageFavBtn: $("stageFavBtn"),
    stageZenBtn: $("stageZenBtn"),
    stageCenterPlay: $("stageCenterPlay"),
    miniVinyl: $("miniVinyl"),
    miniVinylImg: $("miniVinylImg"),
    deckTitle: $("deckTitle"),
    deckEq: $("deckEq"),
    deckSub: $("deckSub"),
    btnPrevStation: $("btnPrevStation"),
    btnPlayPause: $("btnPlayPause"),
    btnNextStation: $("btnNextStation"),
    btnShuffle: $("btnShuffle"),
    btnMute: $("btnMute"),
    volSlider: $("volSlider"),
    gridSearchInput: $("gridSearchInput"),
    moodPills: $("moodPills"),
    stationsGrid: $("stationsGrid"),
    clockGreeting: $("clockGreeting"),
    clockReadout: $("clockReadout"),
    clockDate: $("clockDate"),
    pomoRing: $("pomoRing"),
    pomoDisplay: $("pomoDisplay"),
    pomoPresets: $("pomoPresets"),
    pomoStartBtn: $("pomoStartBtn"),
    pomoResetBtn: $("pomoResetBtn"),
    mixerMuteAllBtn: $("mixerMuteAllBtn"),
    mixerPresets: $("mixerPresets"),
    mixerSliders: $("mixerSliders"),
    queueCount: $("queueCount"),
    railSearchInput: $("railSearchInput"),
    queueList: $("queueList"),
    activityRoomsGrid: $("activityRoomsGrid"),
    favoritesGrid: $("favoritesGrid"),
    zenOverlay: $("zenOverlay"),
    zenBgImg: $("zenBgImg"),
    zenClock: $("zenClock"),
    zenSub: $("zenSub"),
    zenCloseBtn: $("zenCloseBtn"),
    zenMoodTag: $("zenMoodTag"),
    zenTitle: $("zenTitle"),
    zenChannel: $("zenChannel"),
    zenPrevBtn: $("zenPrevBtn"),
    zenPlayBtn: $("zenPlayBtn"),
    zenNextBtn: $("zenNextBtn"),
    zenThemeBtn: $("zenThemeBtn"),
    toast: $("solaToast"),
  };

  // ==================== STORAGE HELPERS ====================
  function loadInitialTheme() {
    if (URL_THEME === "day" || URL_THEME === "night") return URL_THEME;
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === "day" || saved === "night") return saved;
    } catch (_) {}
    return "night";
  }

  function loadFavorites() {
    try {
      const raw = JSON.parse(localStorage.getItem(FAV_KEY) || "[]");
      if (Array.isArray(raw)) return new Set(raw);
    } catch (_) {}
    return new Set();
  }

  function saveFavorites() {
    try {
      localStorage.setItem(FAV_KEY, JSON.stringify(Array.from(state.favorites)));
    } catch (_) {}
  }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg) {
    if (!el.toast) return;
    el.toast.textContent = msg;
    el.toast.classList.remove("is-hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.add("is-hidden"), 2500);
  }

  function getStation(id) {
    return STATIONS.find((s) => s.id === id) || STATIONS[0] || null;
  }

  function getMood(id) {
    return MOODS.find((m) => m.id === id) || null;
  }

  function normalizeQuery(raw) {
    const q = String(raw || "").trim().toLowerCase();
    if (!q) return "";
    return SEARCH_ALIASES[q] || q;
  }

  function matchesStation(station, rawQuery) {
    const q = normalizeQuery(rawQuery);
    if (!q) return true;
    const hay = `${station.title} ${station.channel} ${station.category} ${station.categoryLabel} ${station.vibe || ""} ${(station.tags || []).join(" ")}`.toLowerCase();
    return q.split(/\s+/).every((tok) => {
      const mapped = SEARCH_ALIASES[tok] || tok;
      return hay.includes(mapped) || hay.includes(tok);
    });
  }

  // ==================== CELESTIAL SUN <-> MOON THEME ENGINE ====================
  const skyEngine = {
    nightFactor: state.theme === "night" ? 1 : 0,
    targetFactor: state.theme === "night" ? 1 : 0,
    particles: [],
    raf: null,
    lastTs: 0,
  };

  function setTheme(next, animate) {
    const mode = next === "day" ? "day" : "night";
    const changed = state.theme !== mode;
    state.theme = mode;
    document.documentElement.dataset.theme = mode;
    document.body.dataset.theme = mode;
    skyEngine.targetFactor = mode === "night" ? 1 : 0;

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", mode === "day" ? "#F5EFE4" : "#0B0D14");

    if (el.celestialToggle) {
      el.celestialToggle.setAttribute("aria-pressed", mode === "night" ? "true" : "false");
      el.celestialToggle.title = mode === "night" ? "Switch to Sunlit Day Atmosphere (Press D)" : "Switch to Cozy Night Atmosphere (Press D)";
    }
    if (el.zenThemeBtn) {
      el.zenThemeBtn.innerHTML = mode === "night" ? SVG.sun : SVG.moon;
      el.zenThemeBtn.title = mode === "night" ? "Switch to Day Mode" : "Switch to Night Mode";
    }

    if (animate && changed && el.skyWash) {
      el.skyWash.classList.remove("to-day", "to-night");
      void el.skyWash.offsetWidth;
      el.skyWash.classList.add(mode === "day" ? "to-day" : "to-night");
    }

    try {
      localStorage.setItem(THEME_KEY, mode);
    } catch (_) {}
    updateClock();
  }

  function initAmbientSkyCanvas() {
    const canvas = el.skyCanvas;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const count = 48;
    skyEngine.particles = Array.from({ length: count }, (_, i) => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 0.9 + Math.random() * 1.9,
      phase: Math.random() * Math.PI * 2,
      speed: 0.4 + Math.random() * 0.9,
      vx: (Math.random() - 0.5) * 0.14,
      vy: -0.05 - Math.random() * 0.14,
      warm: i % 3 === 0,
    }));

    const tick = (ts) => {
      skyEngine.raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      if (ts - skyEngine.lastTs < 38) return; // gentle ~26fps, ultra light CPU for 2nd monitor
      const dt = Math.min(0.08, (ts - skyEngine.lastTs) / 1000 || 0.04);
      skyEngine.lastTs = ts;

      // Smoothly crossfade particle sky atmosphere between Night (1) and Day (0)
      skyEngine.nightFactor += (skyEngine.targetFactor - skyEngine.nightFactor) * Math.min(1, dt * 3.8);
      const nf = skyEngine.nightFactor;
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      for (const p of skyEngine.particles) {
        p.phase += dt * p.speed;
        p.x += p.vx * (1.2 - nf * 0.6);
        p.y += p.vy * (1.15 - nf * 0.55);
        if (p.y < -12) p.y = h + 12;
        if (p.x < -12) p.x = w + 12;
        if (p.x > w + 12) p.x = -12;

        const twinkle = 0.42 + 0.58 * Math.sin(p.phase);
        if (nf > 0.04) {
          // Night: soft starlight + warm tungsten firefly motes
          const alpha = (p.warm ? 0.28 : 0.24) * twinkle * nf;
          ctx.fillStyle = p.warm ? `rgba(246, 188, 114, ${alpha.toFixed(3)})` : `rgba(232, 238, 255, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * (p.warm ? 1.15 : 0.9), 0, Math.PI * 2);
          ctx.fill();
        }
        if (nf < 0.96) {
          // Day: sunlit golden dust motes drifting softly upward
          const df = 1 - nf;
          const alpha = 0.22 * twinkle * df;
          ctx.fillStyle = `rgba(218, 134, 48, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 1.45, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };
    skyEngine.raf = requestAnimationFrame(tick);
  }

  // ==================== PROCEDURAL WEB AUDIO AMBIENT MIXER ====================
  const ambientAudio = {
    ctx: null,
    master: null,
    nodes: {},
    initialized: false,
  };

  function createNoiseBuffer(ctx, type, seconds) {
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const out = buf.getChannelData(ch);
      if (type === "pink") {
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + w * 0.0555179;
          b1 = 0.99332 * b1 + w * 0.0750759;
          b2 = 0.96900 * b2 + w * 0.1538520;
          b3 = 0.86650 * b3 + w * 0.3104856;
          b4 = 0.55000 * b4 + w * 0.5329522;
          b5 = -0.7616 * b5 - w * 0.0168980;
          out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.05;
          b6 = w * 0.115926;
        }
      } else if (type === "brown") {
        let last = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          last = (last + 0.02 * w) / 1.02;
          out[i] = last * 1.9;
        }
      } else if (type === "vinyl") {
        // Gentle analog tape hiss + warm sparse lo-fi needle pops
        for (let i = 0; i < len; i++) {
          let s = (Math.random() * 2 - 1) * 0.018;
          const r = Math.random();
          if (r > 0.99965) s += (Math.random() * 2 - 1) * 0.72;
          else if (r > 0.9988) s += (Math.random() * 2 - 1) * 0.22;
          out[i] = s;
        }
      } else if (type === "fire") {
        // Deep hearth warmth + organic soft ember crackles
        let last = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          last = (last + 0.025 * w) / 1.025;
          let s = last * 1.45;
          if (Math.random() > 0.9992) s += (Math.random() * 2 - 1) * 0.58;
          out[i] = s;
        }
      }
    }
    return buf;
  }

  function ensureAmbientAudio() {
    if (FORCE_MUTE) return false;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    if (!ambientAudio.ctx) {
      const ctx = new AC();
      const master = ctx.createGain();
      master.gain.value = 0.85;
      master.connect(ctx.destination);
      ambientAudio.ctx = ctx;
      ambientAudio.master = master;

      // 1. Window Rain (soft pink noise through warm lowpass + gentle mid shimmer)
      const rainSrc = ctx.createBufferSource();
      rainSrc.buffer = createNoiseBuffer(ctx, "pink", 4);
      rainSrc.loop = true;
      const rainLp = ctx.createBiquadFilter();
      rainLp.type = "lowpass";
      rainLp.frequency.value = 1850;
      const rainHp = ctx.createBiquadFilter();
      rainHp.type = "highpass";
      rainHp.frequency.value = 260;
      const rainGain = ctx.createGain();
      rainGain.gain.value = 0;
      rainSrc.connect(rainHp);
      rainHp.connect(rainLp);
      rainLp.connect(rainGain);
      rainGain.connect(master);
      rainSrc.start();
      ambientAudio.nodes.rain = rainGain;

      // 2. Vinyl Crackle
      const vinylSrc = ctx.createBufferSource();
      vinylSrc.buffer = createNoiseBuffer(ctx, "vinyl", 5);
      vinylSrc.loop = true;
      const vinylBp = ctx.createBiquadFilter();
      vinylBp.type = "bandpass";
      vinylBp.frequency.value = 2400;
      vinylBp.Q.value = 0.7;
      const vinylGain = ctx.createGain();
      vinylGain.gain.value = 0;
      vinylSrc.connect(vinylBp);
      vinylBp.connect(vinylGain);
      vinylGain.connect(master);
      vinylSrc.start();
      ambientAudio.nodes.vinyl = vinylGain;

      // 3. Cozy Fireplace
      const fireSrc = ctx.createBufferSource();
      fireSrc.buffer = createNoiseBuffer(ctx, "fire", 5);
      fireSrc.loop = true;
      const fireLp = ctx.createBiquadFilter();
      fireLp.type = "lowpass";
      fireLp.frequency.value = 950;
      const fireGain = ctx.createGain();
      fireGain.gain.value = 0;
      fireSrc.connect(fireLp);
      fireLp.connect(fireGain);
      fireGain.connect(master);
      fireSrc.start();
      ambientAudio.nodes.fire = fireGain;

      // 4. Night Breeze (LFO breathing bandpass)
      const windSrc = ctx.createBufferSource();
      windSrc.buffer = createNoiseBuffer(ctx, "brown", 4);
      windSrc.loop = true;
      const windBp = ctx.createBiquadFilter();
      windBp.type = "bandpass";
      windBp.frequency.value = 340;
      windBp.Q.value = 2.4;
      const windLfo = ctx.createOscillator();
      windLfo.frequency.value = 0.11;
      const windLfoGain = ctx.createGain();
      windLfoGain.gain.value = 140;
      windLfo.connect(windLfoGain);
      windLfoGain.connect(windBp.frequency);
      windLfo.start();
      const windGain = ctx.createGain();
      windGain.gain.value = 0;
      windSrc.connect(windBp);
      windBp.connect(windGain);
      windGain.connect(master);
      windSrc.start();
      ambientAudio.nodes.wind = windGain;

      // 5. Ocean Waves (rhythmic swell LFO)
      const waveSrc = ctx.createBufferSource();
      waveSrc.buffer = createNoiseBuffer(ctx, "brown", 5);
      waveSrc.loop = true;
      const waveLp = ctx.createBiquadFilter();
      waveLp.type = "lowpass";
      waveLp.frequency.value = 460;
      const waveLfo = ctx.createOscillator();
      waveLfo.frequency.value = 0.09;
      const waveLfoGain = ctx.createGain();
      waveLfoGain.gain.value = 260;
      waveLfo.connect(waveLfoGain);
      waveLfoGain.connect(waveLp.frequency);
      waveLfo.start();
      const waveGain = ctx.createGain();
      waveGain.gain.value = 0;
      waveSrc.connect(waveLp);
      waveLp.connect(waveGain);
      waveGain.connect(master);
      waveSrc.start();
      ambientAudio.nodes.waves = waveGain;

      ambientAudio.initialized = true;
    }
    if (ambientAudio.ctx.state === "suspended") {
      ambientAudio.ctx.resume().catch(() => {});
    }
    return true;
  }

  function setAmbientLevel(id, value) {
    const clamped = Math.max(0, Math.min(100, Number(value) || 0));
    state.mixLevels[id] = clamped;
    const input = document.querySelector(`.mix-range[data-amb="${id}"]`);
    const label = document.querySelector(`.mix-val[data-amb="${id}"]`);
    if (input) input.value = String(clamped);
    if (label) label.textContent = `${clamped}%`;

    if (clamped > 0 && !FORCE_MUTE) {
      ensureAmbientAudio();
    }
    if (ambientAudio.initialized && ambientAudio.nodes[id]) {
      const scaled = (clamped / 100) * (id === "vinyl" ? 0.38 : id === "rain" ? 0.34 : 0.42);
      ambientAudio.nodes[id].gain.setTargetAtTime(FORCE_MUTE ? 0 : scaled, ambientAudio.ctx.currentTime, 0.12);
    }
  }

  function applyMixerPreset(presetKey) {
    const preset = MIXER_PRESETS[presetKey];
    if (!preset) return;
    state.activePreset = presetKey;
    Object.entries(preset.levels).forEach(([k, v]) => setAmbientLevel(k, v));
    document.querySelectorAll(".mix-preset").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.preset === presetKey);
    });
    showToast(`Soundscape: ${preset.label}`);
  }

  function muteAllAmbient() {
    state.activePreset = null;
    AMBIENT_CHANNELS.forEach((ch) => setAmbientLevel(ch.id, 0));
    document.querySelectorAll(".mix-preset").forEach((btn) => btn.classList.remove("is-active"));
  }

  function playWarmChime() {
    if (FORCE_MUTE) return;
    if (!ensureAmbientAudio()) return;
    const ctx = ambientAudio.ctx;
    const now = ctx.currentTime;
    [523.25, 659.25].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, now + idx * 0.24);
      g.gain.exponentialRampToValueAtTime(0.08, now + idx * 0.24 + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.24 + 1.4);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + idx * 0.24);
      osc.stop(now + idx * 0.24 + 1.45);
    });
  }

  // ==================== YOUTUBE IFRAME RADIO ENGINE ====================
  function stripYouTubeCaptions() {
    if (!ytPlayer) return;
    try {
      if (typeof ytPlayer.unloadModule === "function") {
        ytPlayer.unloadModule("captions");
        ytPlayer.unloadModule("cc");
      }
      if (typeof ytPlayer.setOption === "function") {
        ytPlayer.setOption("captions", "track", {});
      }
    } catch (_) {}
  }

  function syncPlayerVolume() {
    if (!ytPlayer || !ytReady) return;
    try {
      if (FORCE_MUTE || state.muted || state.volume <= 0) {
        ytPlayer.mute();
      } else {
        ytPlayer.unMute();
        ytPlayer.setVolume(state.volume);
      }
    } catch (_) {}
  }

  // True object-fit: cover sizing for YouTube 16:9 iframe (fills banner AND fullscreen Zen Mode with zero black bars & zero YT UI chrome!)
  function fitCoverIframe() {
    if (!el.stageYtMount) return;
    const iframe = el.stageYtMount.querySelector("iframe");
    if (!iframe) return;
    let cw, ch;
    if (state.zenOpen) {
      cw = window.innerWidth;
      ch = window.innerHeight;
    } else if (el.stageViewport) {
      const r = el.stageViewport.getBoundingClientRect();
      cw = r.width;
      ch = r.height;
    } else {
      return;
    }
    if (!cw || !ch) return;
    // 14% clean overscan removes YouTube top title bar & bottom logo/recommendations cleanly on all aspect ratios
    const overscan = 1.14;
    let w, h;
    if (cw / ch > 16 / 9) {
      w = cw * overscan;
      h = w * (9 / 16);
    } else {
      h = ch * overscan;
      w = h * (16 / 9);
    }
    iframe.style.width = `${Math.ceil(w)}px`;
    iframe.style.height = `${Math.ceil(h)}px`;
  }

  function mountYouTubePlayer(station) {
    if (!station || !el.stageYtMount) return;
    if (!window.YT || !window.YT.Player) return;

    if (ytPlayer && ytReady) {
      try {
        ytPlayer.loadVideoById({ videoId: station.ytId });
        syncPlayerVolume();
        stripYouTubeCaptions();
        fitCoverIframe();
      } catch (_) {}
      return;
    }

    el.stageYtMount.innerHTML = '<div id="solaYtFrame"></div>';
    ytPlayer = new window.YT.Player("solaYtFrame", {
      videoId: station.ytId,
      width: "1280",
      height: "720",
      playerVars: {
        autoplay: pendingPlay ? 1 : 0,
        mute: 1,
        controls: 0,
        disablekb: 1,
        fs: 0,
        iv_load_policy: 3,
        cc_load_policy: 0,
        modestbranding: 1,
        rel: 0,
        playsinline: 1,
      },
      events: {
        onReady: () => {
          ytReady = true;
          fitCoverIframe();
          stripYouTubeCaptions();
          syncPlayerVolume();
          if (pendingPlay) {
            try {
              ytPlayer.playVideo();
            } catch (_) {}
          }
        },
        onStateChange: (ev) => {
          stripYouTubeCaptions();
          if (ev.data === window.YT.PlayerState.PLAYING) {
            state.playing = true;
            document.body.classList.add("is-playing");
            if (el.stageYtMount) el.stageYtMount.classList.add("is-active");
            if (el.stagePoster) el.stagePoster.style.opacity = "0";
            fitCoverIframe();
            updatePlaybackUI();
          } else if (ev.data === window.YT.PlayerState.PAUSED) {
            state.playing = false;
            document.body.classList.remove("is-playing");
            if (el.stageYtMount) el.stageYtMount.classList.remove("is-active");
            if (el.stagePoster) el.stagePoster.style.opacity = "1";
            updatePlaybackUI();
          } else if (ev.data === window.YT.PlayerState.ENDED) {
            // Seamlessly flow to next cozy channel when a long mix finishes
            stepStation(1, true);
          }
        },
        onError: () => {
          if (state.userStarted) {
            showToast("Stream temporarily offline — tuning next room...");
            setTimeout(() => stepStation(1, true), 700);
          }
        },
      },
    });
    setTimeout(fitCoverIframe, 60);
  }

  window.onYouTubeIframeAPIReady = function () {
    ytApiLoaded = true;
    // Lazy-mount YouTube iframe only after user starts playback so initial HD poster stays crisp & unoccluded
    if (state.userStarted) {
      const st = getStation(state.currentId);
      if (st) mountYouTubePlayer(st);
    }
  };

  function tuneStation(id, autoPlay = true) {
    const st = getStation(id);
    if (!st) return;
    state.currentId = st.id;

    if (autoPlay) {
      state.userStarted = true;
      pendingPlay = true;
      if (!FORCE_MUTE) state.muted = false;
      // Show crisp poster while new stream buffers so YouTube spinner never flashes in banner or Zen Mode
      document.body.classList.remove("is-playing");
      if (el.stageYtMount) el.stageYtMount.classList.remove("is-active");
    }

    if (el.stagePoster) {
      el.stagePoster.src = st.thumb;
      el.stagePoster.alt = st.title;
      el.stagePoster.style.opacity = "1";
    }
    if (el.miniVinylImg) {
      el.miniVinylImg.src = st.thumb;
      el.miniVinylImg.alt = st.title;
    }
    if (el.deckTitle) el.deckTitle.textContent = st.title;
    if (el.deckSub) el.deckSub.textContent = `${st.channel} · ${st.vibe || st.categoryLabel}`;
    if (el.stageLiveTxt) el.stageLiveTxt.textContent = st.isLive ? "LIVE 24/7" : `${st.runtime} MIX`;
    if (el.stagePurposeChip) el.stagePurposeChip.textContent = (st.categoryLabel || st.category).toUpperCase();

    // Sync Zen Mode Overlay
    if (el.zenBgImg) {
      el.zenBgImg.src = st.thumb;
      el.zenBgImg.alt = st.title;
    }
    if (el.zenTitle) el.zenTitle.textContent = st.title;
    if (el.zenChannel) el.zenChannel.textContent = st.channel;
    if (el.zenMoodTag) el.zenMoodTag.textContent = (st.categoryLabel || st.category).toUpperCase();

    syncStageFavButton();
    updateActiveCardHighlight();

    if (autoPlay && (ytApiLoaded || (window.YT && window.YT.Player))) {
      mountYouTubePlayer(st);
      if (ytPlayer && ytReady) {
        try {
          ytPlayer.playVideo();
          syncPlayerVolume();
        } catch (_) {}
      }
    }

    updatePlaybackUI();
  }

  function togglePlayPause() {
    const st = getStation(state.currentId);
    if (!st) return;
    state.userStarted = true;
    if (!FORCE_MUTE && state.muted && !state.playing) {
      state.muted = false;
    }

    if (!ytPlayer || !ytReady) {
      pendingPlay = !state.playing;
      state.playing = pendingPlay;
      mountYouTubePlayer(st);
      updatePlaybackUI();
      return;
    }

    if (state.playing) {
      try { ytPlayer.pauseVideo(); } catch (_) {}
      state.playing = false;
      document.body.classList.remove("is-playing");
      if (el.stageYtMount) el.stageYtMount.classList.remove("is-active");
      if (el.stagePoster) el.stagePoster.style.opacity = "1";
    } else {
      pendingPlay = true;
      try {
        syncPlayerVolume();
        ytPlayer.playVideo();
      } catch (_) {}
      state.playing = true;
    }
    updatePlaybackUI();
  }

  function getActivePool() {
    if (state.activeMood === "all") return STATIONS;
    const filtered = STATIONS.filter((s) => s.category === state.activeMood);
    return filtered.length ? filtered : STATIONS;
  }

  function stepStation(delta, autoPlay = true) {
    const pool = getActivePool();
    if (!pool.length) return;
    const idx = pool.findIndex((s) => s.id === state.currentId);
    const nextIdx = idx < 0 ? 0 : (idx + delta + pool.length) % pool.length;
    tuneStation(pool[nextIdx].id, autoPlay);
  }

  function shuffleStation() {
    const pool = getActivePool().filter((s) => s.id !== state.currentId);
    if (!pool.length) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    tuneStation(pick.id, true);
    showToast(`Tuned to ${pick.title}`);
  }

  function updatePlaybackUI() {
    const playIcon = state.playing ? SVG.pause : SVG.play;
    if (el.btnPlayPause) el.btnPlayPause.innerHTML = playIcon;
    if (el.zenPlayBtn) el.zenPlayBtn.innerHTML = playIcon;
    if (el.miniVinyl) el.miniVinyl.classList.toggle("is-spinning", state.playing);
    if (el.deckEq) el.deckEq.classList.toggle("is-playing", state.playing);
    if (el.stageCenterPlay) el.stageCenterPlay.classList.toggle("is-hidden", state.playing);

    const isMutedNow = FORCE_MUTE || state.muted || state.volume === 0;
    if (el.btnMute) el.btnMute.innerHTML = isMutedNow ? SVG.volMute : SVG.volOn;
    if (el.volSlider) el.volSlider.value = String(isMutedNow ? 0 : state.volume);
  }

  // ==================== FAVORITES ====================
  function toggleFavorite(id) {
    const st = getStation(id);
    if (!st) return;
    if (state.favorites.has(id)) {
      state.favorites.delete(id);
      showToast(`Removed from Favorites`);
    } else {
      state.favorites.add(id);
      showToast(`Saved "${st.title}" to Favorites`);
    }
    saveFavorites();
    updateFavCount();
    syncStageFavButton();
    document.querySelectorAll(`.st-heart-btn[data-id="${CSS.escape(id)}"]`).forEach((btn) => {
      btn.classList.toggle("is-fav", state.favorites.has(id));
      btn.setAttribute("aria-pressed", state.favorites.has(id) ? "true" : "false");
    });
    if (state.view === "favorites") renderFavorites();
  }

  function updateFavCount() {
    if (el.favCountBadge) el.favCountBadge.textContent = String(state.favorites.size);
  }

  function syncStageFavButton() {
    if (!el.stageFavBtn) return;
    const isFav = state.favorites.has(state.currentId);
    el.stageFavBtn.classList.toggle("is-fav", isFav);
    el.stageFavBtn.setAttribute("aria-pressed", isFav ? "true" : "false");
  }

  // ==================== RENDERING ====================
  function renderMoodPills() {
    if (!el.moodPills) return;
    const allCount = STATIONS.length;
    const pills = [
      { id: "all", label: "All Rooms", count: allCount },
      ...MOODS.map((m) => ({
        id: m.id,
        label: m.shortLabel || m.label,
        count: STATIONS.filter((s) => s.category === m.id).length,
      })),
    ];

    el.moodPills.innerHTML = pills
      .map(
        (p) =>
          `<button class="mood-pill ${state.activeMood === p.id ? "is-active" : ""}" data-mood="${esc(p.id)}" role="tab" aria-selected="${state.activeMood === p.id}" type="button">
            <span>${esc(p.label)}</span>
            <span class="mp-cnt">${p.count}</span>
          </button>`
      )
      .join("");
  }

  function buildStationCardHTML(st) {
    const isPlaying = st.id === state.currentId;
    const isFav = state.favorites.has(st.id);
    const badge = st.isLive
      ? `<span class="st-badge-live"><i></i>LIVE 24/7</span>`
      : `<span class="st-badge-live">${esc(st.runtime)}</span>`;

    return `<article class="station-card ${isPlaying ? "is-playing" : ""}" data-station-id="${esc(st.id)}" tabindex="0">
      <div class="st-thumb">
        <img src="${esc(st.thumb)}" alt="${esc(st.title)}" loading="lazy" />
        ${badge}
        <span class="st-badge-cat">${esc(st.categoryLabel)}</span>
        <button class="st-heart-btn ${isFav ? "is-fav" : ""}" data-id="${esc(st.id)}" type="button" title="Save to Favorites" aria-label="Favorite ${esc(st.title)}" aria-pressed="${isFav}">
          ${SVG.heart}
        </button>
      </div>
      <div class="st-body">
        <h3 class="st-title">${esc(st.title)}</h3>
        <div class="st-channel">${esc(st.channel)}</div>
        <div class="st-foot">
          <span>${esc(st.vibe || st.categoryLabel)}</span>
          <span class="${isPlaying ? "st-playing-lbl" : ""}">${isPlaying ? "ON AIR ●" : "Tune in →"}</span>
        </div>
      </div>
    </article>`;
  }

  function renderStationsGrid() {
    if (!el.stationsGrid) return;
    const items = STATIONS.filter((st) => {
      if (state.activeMood !== "all" && st.category !== state.activeMood) return false;
      return matchesStation(st, state.gridQuery);
    });

    if (!items.length) {
      el.stationsGrid.innerHTML = `<div class="rail-card" style="grid-column:1/-1;text-align:center;padding:42px 24px;">
        <h3 class="rail-title" style="margin-bottom:6px;">No stations match "${esc(state.gridQuery)}"</h3>
        <p style="margin:0;color:var(--muted);font-size:13.5px;">Try searching for Study, Cleaning, Rain, Jazz, City Pop, Ghibli, Zelda, or Sleep.</p>
      </div>`;
      return;
    }

    el.stationsGrid.innerHTML = items.map(buildStationCardHTML).join("");
  }

  function renderQuickQueue() {
    if (!el.queueList) return;
    const items = STATIONS.filter((st) => matchesStation(st, state.railQuery));
    if (el.queueCount) el.queueCount.textContent = String(items.length);

    if (!items.length) {
      el.queueList.innerHTML = `<div style="padding:18px 8px;text-align:center;color:var(--muted);font-size:12.5px;">No matching channels</div>`;
      return;
    }

    el.queueList.innerHTML = items
      .map(
        (st) => `<button class="q-row ${st.id === state.currentId ? "is-active" : ""}" data-station-id="${esc(st.id)}" type="button">
          <img src="${esc(st.thumb)}" alt="" loading="lazy" />
          <span class="q-meta">
            <strong>${esc(st.title)}</strong>
            <span>${esc(st.categoryLabel)} · ${esc(st.channel)}</span>
          </span>
        </button>`
      )
      .join("");
  }

  function updateActiveCardHighlight() {
    document.querySelectorAll(".station-card").forEach((card) => {
      const active = card.dataset.stationId === state.currentId;
      card.classList.toggle("is-playing", active);
      const footLbl = card.querySelector(".st-foot span:last-child");
      if (footLbl) {
        footLbl.textContent = active ? "ON AIR ●" : "Tune in →";
        footLbl.classList.toggle("st-playing-lbl", active);
      }
    });
    document.querySelectorAll(".q-row").forEach((row) => {
      row.classList.toggle("is-active", row.dataset.stationId === state.currentId);
    });
  }

  function renderActivityRooms() {
    if (!el.activityRoomsGrid) return;
    el.activityRoomsGrid.innerHTML = MOODS.map((m) => {
      const pool = STATIONS.filter((s) => s.category === m.id);
      const cover = m.coverYtId
        ? `https://i.ytimg.com/vi/${m.coverYtId}/maxresdefault.jpg`
        : (pool[0] ? pool[0].thumb : "");
      return `<button class="activity-card" data-open-mood="${esc(m.id)}" type="button">
        <img src="${esc(cover)}" alt="${esc(m.label)}" loading="lazy" />
        <span class="act-cnt">${pool.length} CHANNELS · ${esc(m.bpmTag || "CURATED")}</span>
        <h3>${esc(m.label)}</h3>
        <p>${esc(m.description)}</p>
      </button>`;
    }).join("");
  }

  function renderFavorites() {
    if (!el.favoritesGrid) return;
    const saved = STATIONS.filter((s) => state.favorites.has(s.id));
    if (!saved.length) {
      el.favoritesGrid.innerHTML = `<div class="rail-card" style="grid-column:1/-1;text-align:center;padding:52px 24px;">
        <h3 class="rail-title" style="font-size:28px;margin-bottom:8px;">Your Listening Shelf is Empty</h3>
        <p style="margin:0 0 18px;color:var(--muted);font-size:14px;">Hover over any station card and tap the heart to save your favorite lo-fi rooms here.</p>
        <button class="pomo-btn pomo-start" id="emptyExploreBtn" type="button">Explore All ${STATIONS.length} Channels</button>
      </div>`;
      const btn = $("emptyExploreBtn");
      if (btn) btn.addEventListener("click", () => switchView("listen"));
      return;
    }
    el.favoritesGrid.innerHTML = saved.map(buildStationCardHTML).join("");
  }

  function renderMixerSliders() {
    if (!el.mixerSliders) return;
    el.mixerSliders.innerHTML = AMBIENT_CHANNELS.map(
      (ch) => `<div class="mix-row">
        <label class="mix-lbl" for="amb_${ch.id}">${ch.icon}<span>${esc(ch.label)}</span></label>
        <input id="amb_${ch.id}" class="sola-range mix-range" data-amb="${ch.id}" type="range" min="0" max="100" value="${state.mixLevels[ch.id] || 0}" aria-label="${esc(ch.label)} volume" />
        <span class="mix-val" data-amb="${ch.id}">${state.mixLevels[ch.id] || 0}%</span>
      </div>`
    ).join("");
  }

  function renderHeaderDropdown(query) {
    if (!el.hdrSearchDrop) return;
    const trimmed = String(query || "").trim();
    if (!trimmed) {
      el.hdrSearchDrop.classList.add("is-hidden");
      el.hdrSearchDrop.innerHTML = "";
      return;
    }
    const matches = STATIONS.filter((s) => matchesStation(s, trimmed)).slice(0, 9);
    if (!matches.length) {
      el.hdrSearchDrop.innerHTML = `<div style="padding:14px;text-align:center;color:var(--muted);font-size:12.5px;">No stations found for "${esc(trimmed)}"</div>`;
      el.hdrSearchDrop.classList.remove("is-hidden");
      return;
    }
    el.hdrSearchDrop.innerHTML = matches
      .map(
        (st) => `<button class="hs-row" data-pick-station="${esc(st.id)}" type="button">
          <img src="${esc(st.thumb)}" alt="" />
          <span class="hs-meta">
            <strong>${esc(st.title)}</strong>
            <span>${esc(st.categoryLabel)} · ${esc(st.channel)}</span>
          </span>
        </button>`
      )
      .join("");
    el.hdrSearchDrop.classList.remove("is-hidden");
  }

  // ==================== VIEWS & ZEN MODE ====================
  function switchView(viewName) {
    state.view = viewName;
    document.querySelectorAll(".nav-tab").forEach((tab) => {
      const on = tab.dataset.view === viewName;
      tab.classList.toggle("is-active", on);
      tab.setAttribute("aria-selected", on ? "true" : "false");
    });
    document.querySelectorAll(".sola-pane").forEach((pane) => {
      pane.classList.toggle("is-active", pane.dataset.pane === viewName);
    });
    if (viewName === "favorites") renderFavorites();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function setZenMode(open) {
    state.zenOpen = Boolean(open);
    if (!el.zenOverlay) return;
    if (state.zenOpen && state.view !== "listen") {
      switchView("listen");
    }
    document.body.classList.toggle("is-zen", state.zenOpen);
    el.zenOverlay.classList.toggle("is-hidden", !state.zenOpen);
    el.zenOverlay.setAttribute("aria-hidden", state.zenOpen ? "false" : "true");
    document.body.style.overflow = state.zenOpen ? "hidden" : "";

    // If entering Zen Mode while paused/unstarted, automatically launch the live animated stream!
    if (state.zenOpen && !state.playing) {
      const st = getStation(state.currentId);
      if (st) {
        state.userStarted = true;
        pendingPlay = true;
        if (!FORCE_MUTE) state.muted = false;
        if (ytPlayer && ytReady) {
          try {
            syncPlayerVolume();
            ytPlayer.playVideo();
          } catch (_) {}
        } else {
          mountYouTubePlayer(st);
        }
      }
    }

    requestAnimationFrame(() => {
      fitCoverIframe();
      setTimeout(fitCoverIframe, 120);
    });
    updateClock();
  }

  // ==================== CLOCK & POMODORO ====================
  function formatMMSS(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function updateClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const hr = now.getHours();
    const greeting =
      hr >= 5 && hr < 11 ? "MORNING COFFEE SESSION"
      : hr >= 11 && hr < 17 ? "SUNLIT FOCUS SESSION"
      : hr >= 17 && hr < 22 ? "WARM EVENING FLOW"
      : "LATE NIGHT SESSION";
    const dayStr = now.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });
    const atmo = state.theme === "day" ? "Sunlit Day Room" : "Warm Night Room";

    if (el.clockReadout) el.clockReadout.textContent = `${hh}:${mm}`;
    if (el.clockGreeting) el.clockGreeting.textContent = greeting;
    if (el.clockDate) el.clockDate.textContent = `${dayStr} · ${atmo}`;

    if (el.zenClock) el.zenClock.textContent = `${hh}:${mm}`;
    if (el.zenSub) {
      const pomoStatus = state.pomoRunning ? `${formatMMSS(state.pomoRemaining)} FOCUS ACTIVE` : `${formatMMSS(state.pomoRemaining)} FOCUS READY`;
      el.zenSub.textContent = `${greeting} · ${pomoStatus}`;
    }
  }

  function updatePomoUI() {
    if (el.pomoDisplay) el.pomoDisplay.textContent = formatMMSS(state.pomoRemaining);
    if (el.pomoRing) {
      const total = state.pomoMinutes * 60;
      const frac = total > 0 ? (total - state.pomoRemaining) / total : 0;
      el.pomoRing.style.strokeDashoffset = String((POMO_CIRC * frac).toFixed(2));
    }
    if (el.pomoStartBtn) {
      el.pomoStartBtn.textContent = state.pomoRunning ? "Pause Session" : "Start Session";
    }
    updateClock();
  }

  function setPomoPreset(mins) {
    clearInterval(state.pomoTimer);
    state.pomoRunning = false;
    state.pomoMinutes = mins;
    state.pomoRemaining = mins * 60;
    document.querySelectorAll(".pomo-chip").forEach((c) => {
      c.classList.toggle("is-active", Number(c.dataset.mins) === mins);
    });
    updatePomoUI();
  }

  function togglePomo() {
    if (state.pomoRunning) {
      clearInterval(state.pomoTimer);
      state.pomoRunning = false;
      updatePomoUI();
      return;
    }
    state.pomoRunning = true;
    updatePomoUI();
    state.pomoTimer = setInterval(() => {
      state.pomoRemaining -= 1;
      if (state.pomoRemaining <= 0) {
        clearInterval(state.pomoTimer);
        state.pomoRunning = false;
        state.pomoRemaining = 0;
        updatePomoUI();
        playWarmChime();
        showToast("Focus session complete — time to stretch & breathe.");
        return;
      }
      updatePomoUI();
    }, 1000);
  }

  // ==================== EVENTS ====================
  function bindEvents() {
    // Brand home reset
    if (el.brandBtn) {
      el.brandBtn.addEventListener("click", () => {
        state.activeMood = "all";
        state.gridQuery = "";
        if (el.gridSearchInput) el.gridSearchInput.value = "";
        renderMoodPills();
        renderStationsGrid();
        switchView("listen");
      });
    }

    // Main nav tabs
    document.querySelectorAll(".nav-tab").forEach((tab) => {
      tab.addEventListener("click", () => switchView(tab.dataset.view));
    });

    // Animated Sun <-> Moon Celestial Toggle
    if (el.celestialToggle) {
      el.celestialToggle.addEventListener("click", () => {
        setTheme(state.theme === "night" ? "day" : "night", true);
      });
    }
    if (el.zenThemeBtn) {
      el.zenThemeBtn.addEventListener("click", () => {
        setTheme(state.theme === "night" ? "day" : "night", true);
      });
    }

    // Zen Mode open/close
    if (el.zenOpenBtn) el.zenOpenBtn.addEventListener("click", () => setZenMode(true));
    if (el.stageZenBtn) el.stageZenBtn.addEventListener("click", () => setZenMode(true));
    if (el.zenCloseBtn) el.zenCloseBtn.addEventListener("click", () => setZenMode(false));

    // Player Deck Controls
    if (el.btnPlayPause) el.btnPlayPause.addEventListener("click", togglePlayPause);
    if (el.stageCenterPlay) el.stageCenterPlay.addEventListener("click", (e) => {
      e.stopPropagation();
      togglePlayPause();
    });
    if (el.stageViewport) {
      el.stageViewport.addEventListener("click", (e) => {
        if (e.target.closest(".stage-top-bar") || e.target.closest("button")) return;
        togglePlayPause();
      });
    }
    window.addEventListener("resize", fitCoverIframe);
    if (window.ResizeObserver && el.stageViewport) {
      new ResizeObserver(() => fitCoverIframe()).observe(el.stageViewport);
    }
    if (el.zenPlayBtn) el.zenPlayBtn.addEventListener("click", togglePlayPause);
    if (el.btnPrevStation) el.btnPrevStation.addEventListener("click", () => stepStation(-1, true));
    if (el.zenPrevBtn) el.zenPrevBtn.addEventListener("click", () => stepStation(-1, true));
    if (el.btnNextStation) el.btnNextStation.addEventListener("click", () => stepStation(1, true));
    if (el.zenNextBtn) el.zenNextBtn.addEventListener("click", () => stepStation(1, true));
    if (el.btnShuffle) el.btnShuffle.addEventListener("click", shuffleStation);
    if (el.stageFavBtn) el.stageFavBtn.addEventListener("click", () => toggleFavorite(state.currentId));

    if (el.btnMute) {
      el.btnMute.addEventListener("click", () => {
        if (FORCE_MUTE) return;
        state.muted = !state.muted;
        if (!state.muted && state.volume === 0) state.volume = 38;
        syncPlayerVolume();
        updatePlaybackUI();
      });
    }
    if (el.volSlider) {
      el.volSlider.addEventListener("input", () => {
        if (FORCE_MUTE) return;
        const val = Number(el.volSlider.value) || 0;
        state.volume = val;
        state.muted = val === 0;
        syncPlayerVolume();
        updatePlaybackUI();
      });
    }

    // Purpose / Activity Pills
    if (el.moodPills) {
      el.moodPills.addEventListener("click", (e) => {
        const pill = e.target.closest(".mood-pill");
        if (!pill) return;
        state.activeMood = pill.dataset.mood || "all";
        renderMoodPills();
        renderStationsGrid();
      });
    }

    // Station Cards & Heart Buttons (Listen grid + Favorites grid)
    const handleGridClick = (e) => {
      const heart = e.target.closest(".st-heart-btn");
      if (heart) {
        e.stopPropagation();
        toggleFavorite(heart.dataset.id);
        return;
      }
      const card = e.target.closest(".station-card");
      if (card) {
        tuneStation(card.dataset.stationId, true);
        if (state.view !== "listen") switchView("listen");
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };
    if (el.stationsGrid) el.stationsGrid.addEventListener("click", handleGridClick);
    if (el.favoritesGrid) el.favoritesGrid.addEventListener("click", handleGridClick);

    // Quick Tuner Queue
    if (el.queueList) {
      el.queueList.addEventListener("click", (e) => {
        const row = e.target.closest(".q-row");
        if (!row) return;
        tuneStation(row.dataset.stationId, true);
      });
    }

    // For Every Activity Room Cards
    if (el.activityRoomsGrid) {
      el.activityRoomsGrid.addEventListener("click", (e) => {
        const card = e.target.closest(".activity-card");
        if (!card) return;
        const moodId = card.dataset.openMood;
        state.activeMood = moodId;
        state.gridQuery = "";
        if (el.gridSearchInput) el.gridSearchInput.value = "";
        renderMoodPills();
        renderStationsGrid();
        switchView("listen");
        const firstInMood = STATIONS.find((s) => s.category === moodId);
        if (firstInMood) tuneStation(firstInMood.id, true);
        const moodObj = getMood(moodId);
        if (moodObj) showToast(`Entered ${moodObj.label} room`);
      });
    }

    // Searches (Top-right Header + Grid Inline + Right Sidebar Quick Tuner)
    if (el.hdrSearchInput) {
      el.hdrSearchInput.addEventListener("input", () => renderHeaderDropdown(el.hdrSearchInput.value));
      el.hdrSearchInput.addEventListener("focus", () => {
        if (el.hdrSearchInput.value.trim()) renderHeaderDropdown(el.hdrSearchInput.value);
      });
      el.hdrSearchInput.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          el.hdrSearchDrop.classList.add("is-hidden");
          el.hdrSearchInput.blur();
        }
      });
    }
    if (el.hdrSearchDrop) {
      el.hdrSearchDrop.addEventListener("click", (e) => {
        const row = e.target.closest(".hs-row");
        if (!row) return;
        const sid = row.dataset.pickStation;
        el.hdrSearchDrop.classList.add("is-hidden");
        el.hdrSearchInput.value = "";
        switchView("listen");
        tuneStation(sid, true);
      });
    }
    document.addEventListener("click", (e) => {
      if (el.hdrSearchWrap && !el.hdrSearchWrap.contains(e.target) && el.hdrSearchDrop) {
        el.hdrSearchDrop.classList.add("is-hidden");
      }
    });

    if (el.gridSearchInput) {
      el.gridSearchInput.addEventListener("input", () => {
        state.gridQuery = el.gridSearchInput.value;
        renderStationsGrid();
      });
    }
    if (el.railSearchInput) {
      el.railSearchInput.addEventListener("input", () => {
        state.railQuery = el.railSearchInput.value;
        renderQuickQueue();
      });
    }

    // Pomodoro Controls
    if (el.pomoPresets) {
      el.pomoPresets.addEventListener("click", (e) => {
        const chip = e.target.closest(".pomo-chip");
        if (!chip) return;
        setPomoPreset(Number(chip.dataset.mins) || 25);
      });
    }
    if (el.pomoStartBtn) el.pomoStartBtn.addEventListener("click", togglePomo);
    if (el.pomoResetBtn) el.pomoResetBtn.addEventListener("click", () => setPomoPreset(state.pomoMinutes));

    // Ambient Soundscape Mixer
    if (el.mixerSliders) {
      el.mixerSliders.addEventListener("input", (e) => {
        const range = e.target.closest(".mix-range");
        if (!range) return;
        state.activePreset = null;
        document.querySelectorAll(".mix-preset").forEach((b) => b.classList.remove("is-active"));
        setAmbientLevel(range.dataset.amb, Number(range.value));
      });
    }
    if (el.mixerPresets) {
      el.mixerPresets.addEventListener("click", (e) => {
        const btn = e.target.closest(".mix-preset");
        if (!btn) return;
        applyMixerPreset(btn.dataset.preset);
      });
    }
    if (el.mixerMuteAllBtn) el.mixerMuteAllBtn.addEventListener("click", muteAllAmbient);

    // Keyboard Shortcuts
    document.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === "Space") {
        e.preventDefault();
        togglePlayPause();
      } else if (e.key === "z" || e.key === "Z") {
        setZenMode(!state.zenOpen);
      } else if (e.key === "Escape" && state.zenOpen) {
        setZenMode(false);
      } else if (e.key === "d" || e.key === "D") {
        setTheme(state.theme === "night" ? "day" : "night", true);
      } else if (e.key === "m" || e.key === "M") {
        if (!FORCE_MUTE) {
          state.muted = !state.muted;
          syncPlayerVolume();
          updatePlaybackUI();
        }
      }
    });
  }

  // ==================== BOOT ====================
  function boot() {
    setTheme(state.theme, false);
    initAmbientSkyCanvas();
    renderMoodPills();
    renderStationsGrid();
    renderQuickQueue();
    renderActivityRooms();
    renderMixerSliders();
    updateFavCount();
    updatePomoUI();
    updateClock();
    setInterval(updateClock, 1000);
    bindEvents();

    if (STATIONS.length) {
      tuneStation(STATIONS[0].id, false);
    }

    // Only mount YouTube iframe once user starts listening (keeps initial HD poster crisp)
    if (window.YT && window.YT.Player) {
      ytApiLoaded = true;
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
