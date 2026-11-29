/* Dämmer – Einschlafen mit kognitivem Mischen */
(() => {
  'use strict';

  const $ = (s) => document.querySelector(s);
  const DATA = window.DAEMMER_DATA;

  /* ---------- Speicher (immer defensiv) ---------- */
  const store = {
    get(k, d) {
      try { const v = localStorage.getItem('daemmer:' + k); return v == null ? d : JSON.parse(v); }
      catch { return d; }
    },
    set(k, v) { try { localStorage.setItem('daemmer:' + k, JSON.stringify(v)); } catch { /* egal */ } }
  };

  const DEFAULTS = {
    mode: 'mixed', duration: 30, sound: 'brown', tempo: 1.35,
    voiceURI: '', breathe: true, showText: true, allNight: false
  };
  const settings = Object.assign({}, DEFAULTS, store.get('settings', {}));
  const saveSettings = () => store.set('settings', settings);

  /* ---------- Wortmaterial ---------- */
  const NOUNS = [];
  const BY_LETTER = {};
  for (const [L, s] of Object.entries(DATA.words)) {
    BY_LETTER[L] = s.split('|').map((e) => {
      const [w, g] = e.trim().split(/\s+/);
      const n = { w, g };
      NOUNS.push(n);
      return n;
    });
  }
  const LETTERS = Object.keys(BY_LETTER).filter((L) => BY_LETTER[L].length >= 10);

  const rand = (n) => Math.floor(Math.random() * n);
  const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const deck = (arr) => { let pool = []; return () => { if (!pool.length) pool = shuffle(arr.slice()); return pool.pop(); }; };
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  const REL = { m: 'der', f: 'die', n: 'das' };
  function article(g, adj) {
    const art = g === 'f' ? 'eine' : 'ein';
    if (!adj) return art;
    const stem = adj.endsWith('e') ? adj.slice(0, -1) : adj;
    return `${art} ${stem}${g === 'm' ? 'er' : g === 'f' ? 'e' : 'es'}`;
  }

  function makeGenerator(mode) {
    const nouns = deck(NOUNS), adjs = deck(DATA.adjectives), places = deck(DATA.places), verbs = deck(DATA.verbs);
    let queue = [], letter = '', count = 0;

    const word = () => { const n = nouns(); return { kind: 'word', text: n.w, say: n.w }; };
    const dream = () => {
      const n = nouns(), r = Math.random();
      let s;
      if (r < 0.45) s = `${article(n.g, adjs())} ${n.w} ${places()}`;
      else if (r < 0.8) s = `${article(n.g, Math.random() < 0.5 ? adjs() : '')} ${n.w}, ${REL[n.g]} ${verbs()}`;
      else s = `${article(n.g)} ${n.w} ${places()}, ${REL[n.g]} ${verbs()}`;
      s = cap(s);
      return { kind: 'dream', text: s, say: s };
    };
    const letters = () => {
      if (!queue.length) {
        let L;
        do { L = LETTERS[rand(LETTERS.length)]; } while (L === letter && LETTERS.length > 1);
        letter = L;
        queue = shuffle(BY_LETTER[L].slice()).slice(0, 7);
        return { kind: 'letter', text: L, say: `Buchstabe ${L}.`, label: '' };
      }
      const n = queue.shift();
      return { kind: 'word', text: n.w, say: n.w, label: letter };
    };

    return () => {
      count++;
      if (mode === 'letters') return letters();
      if (mode === 'dreams') return dream();
      if (mode === 'words') return word();
      return count % 5 === 0 ? dream() : word(); // gemischt
    };
  }

  /* ---------- Stimme ---------- */
  const hasSpeech = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  let voices = [];

  function scoreVoice(v) {
    let s = 0;
    if (/premium|enhanced|natural|neural|online/i.test(v.name)) s += 4;
    if (/google/i.test(v.name)) s += 2;
    if (/anna|petra|helena|katja|marlene|vicki|amala|seraphina|katharina/i.test(v.name)) s += 1;
    if (/de-DE/i.test(v.lang)) s += 1;
    return s;
  }
  function loadVoices() {
    if (!hasSpeech) return;
    voices = speechSynthesis.getVoices().filter((v) => /^de/i.test(v.lang))
      .sort((a, b) => scoreVoice(b) - scoreVoice(a));
    renderVoices();
  }
  function currentVoice() {
    return voices.find((v) => v.voiceURI === settings.voiceURI) || voices[0] || null;
  }
  function speak(text, volume = 1) {
    return new Promise((resolve) => {
      if (!hasSpeech || settings.voiceURI === 'none') return resolve();
      let done = false;
      const finish = () => { if (!done) { done = true; resolve(); } };
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'de-DE';
      const v = currentVoice();
      if (v) u.voice = v;
      u.rate = 0.78;
      u.pitch = 0.92;
      u.volume = Math.max(0.05, Math.min(1, volume));
      u.onend = finish;
      u.onerror = finish;
      speechSynthesis.speak(u);
      setTimeout(finish, 2500 + text.length * 160); // falls onend nie kommt
    });
  }

  /* ---------- Klänge (Web Audio, alles generiert) ---------- */
  const audio = (() => {
    let ctx = null, master = null, nodes = [], current = 'off';

    function ensure() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = 0;
        master.connect(ctx.destination);
      }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }

    const buffers = {};
    function noise(kind) {
      if (buffers[kind]) return buffers[kind];
      const sr = ctx.sampleRate, len = sr * 12, fade = sr * 1;
      const buf = ctx.createBuffer(2, len, sr);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        let last = 0, b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < len; i++) {
          const w = Math.random() * 2 - 1;
          if (kind === 'brown') {
            last = (last + 0.02 * w) / 1.02;
            d[i] = last * 3.5;
          } else { // pink (Paul Kellet)
            b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759;
            b2 = 0.96900 * b2 + w * 0.1538520; b3 = 0.86650 * b3 + w * 0.3104856;
            b4 = 0.55000 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.0168980;
            d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
            b6 = w * 0.115926;
          }
        }
        // nahtlose Schleife: Anfang mit dem Ende überblenden
        for (let i = 0; i < fade; i++) {
          const t = i / fade;
          d[i] = d[i] * t + d[len - fade + i] * (1 - t);
        }
      }
      buffers[kind] = { buf, loopEnd: (len - fade) / sr };
      return buffers[kind];
    }

    function source(kind) {
      const { buf, loopEnd } = noise(kind);
      const s = ctx.createBufferSource();
      s.buffer = buf; s.loop = true; s.loopStart = 0; s.loopEnd = loopEnd;
      nodes.push(s);
      return s;
    }
    const make = (fn) => { const n = fn(); nodes.push(n); return n; };
    function filter(type, freq, q = 0.7) {
      return make(() => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; return f; });
    }
    function gain(v) { return make(() => { const g = ctx.createGain(); g.gain.value = v; return g; }); }
    function lfo(freq, depth, target) {
      const o = make(() => ctx.createOscillator());
      o.frequency.value = freq;
      const g = gain(depth);
      o.connect(g); g.connect(target);
      o.start();
    }

    function build(kind) {
      if (kind === 'brown') {
        const s = source('brown'), f = filter('lowpass', 900), g = gain(0.55);
        s.connect(f); f.connect(g); g.connect(master); s.start();
      } else if (kind === 'rain') {
        const s = source('pink'), hp = filter('highpass', 350), lp = filter('lowpass', 7000), g = gain(0.32);
        s.connect(hp); hp.connect(lp); lp.connect(g); g.connect(master); s.start();
        const r = source('brown'), rl = filter('lowpass', 300), rg = gain(0.35);
        r.connect(rl); rl.connect(rg); rg.connect(master); r.start(0, 3);
        lfo(0.11, 0.06, g.gain);
      } else if (kind === 'ocean') {
        const s = source('brown'), f = filter('lowpass', 520), g = gain(0.45);
        s.connect(f); f.connect(g); g.connect(master); s.start();
        lfo(0.075, 320, f.frequency); // Wellen: Filter öffnet sich …
        lfo(0.075, 0.32, g.gain);     // … und wird lauter
        const foam = source('pink'), fh = filter('bandpass', 2400, 0.4), fg = gain(0.0);
        foam.connect(fh); fh.connect(fg); fg.connect(master); foam.start(0, 5);
        lfo(0.075, 0.07, fg.gain);
      }
    }

    function clear() {
      for (const n of nodes) { try { n.stop && n.stop(); } catch { /* schon gestoppt */ } try { n.disconnect(); } catch { /* egal */ } }
      nodes = [];
    }

    return {
      start(kind, { fadeIn = 4, level = 1 } = {}) {
        if (!ensure()) return;
        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(0, now);
        clear();
        current = kind;
        if (kind === 'off') return;
        build(kind);
        master.gain.linearRampToValueAtTime(level, now + fadeIn);
      },
      fadeOut(sec, then) {
        if (!ctx || current === 'off') { then && then(); return; }
        const now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setValueAtTime(master.gain.value, now);
        master.gain.linearRampToValueAtTime(0, now + sec);
        const kind = current;
        setTimeout(() => { if (current === kind) { clear(); current = 'off'; } then && then(); }, sec * 1000 + 100);
      },
      stop() { if (ctx) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.value = 0; } clear(); current = 'off'; },
      get playing() { return current !== 'off'; },
      unlock() { ensure(); }
    };
  })();

  /* ---------- Bildschirm wach halten ---------- */
  let wakeLock = null;
  async function holdScreen() {
    try { if ('wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen'); } catch { wakeLock = null; }
  }
  function releaseScreen() { try { wakeLock && wakeLock.release(); } catch { /* egal */ } wakeLock = null; }

  /* ---------- Sitzung ---------- */
  const S = { active: false, ended: false, paused: false, elapsed: 0, duration: 0, token: 0, last: 0, fading: false, tick: null };
  const alive = (t) => t === S.token && S.active;

  function wait(ms, token) {
    const target = S.elapsed + ms;
    return new Promise((res) => {
      const f = () => { if (token !== S.token || !S.active || S.elapsed >= target) return res(); setTimeout(f, 150); };
      f();
    });
  }

  function startTicker() {
    clearInterval(S.tick);
    S.last = performance.now();
    S.tick = setInterval(() => {
      const now = performance.now();
      const dt = Math.min(now - S.last, 2000);
      S.last = now;
      if (!S.paused) S.elapsed += dt;
      const remaining = S.duration - S.elapsed;
      if (Number.isFinite(S.duration) && !settings.allNight && !S.fading && remaining < 180000 && audio.playing) {
        S.fading = true;
        audio.fadeOut(Math.max(5, remaining / 1000));
      }
      renderRemaining();
    }, 250);
  }

  const INTRO = 'Mach es dir bequem. Stell dir jedes Bild nur kurz vor. Du musst nichts festhalten.';
  const INTRO_SHORT = 'Noch eine Runde. Ganz ohne Eile.';

  async function runSession(minutes, { extension = false } = {}) {
    const token = ++S.token;
    Object.assign(S, { active: true, ended: false, paused: false, elapsed: 0, fading: false });
    S.duration = minutes ? minutes * 60000 : Infinity;

    openSessionView();
    if (!extension || !audio.playing) audio.start(settings.sound, { fadeIn: extension ? 2 : 5 });
    holdScreen();
    startTicker();
    store.set('lastSession', Date.now());

    if (settings.breathe && !extension) await breathe(token);
    if (!alive(token)) return;

    await speak(extension ? INTRO_SHORT : INTRO, 0.9);
    if (!alive(token)) return;
    await wait(2500, token);

    const next = makeGenerator(settings.mode);
    const ramp = Number.isFinite(S.duration) ? S.duration : 30 * 60000;

    while (alive(token)) {
      const progress = Math.min(S.elapsed / ramp, 1);
      if (Number.isFinite(S.duration) && S.elapsed >= S.duration) break;
      const item = next();
      showItem(item, progress);
      const volume = progress < 0.6 ? 1 : 1 - ((progress - 0.6) / 0.4) * 0.65;
      await speak(item.say, volume);
      if (!alive(token)) return;
      const base = item.kind === 'dream' ? 11000 : item.kind === 'letter' ? 3500 : 7000;
      await wait(base * Number(settings.tempo) * (1 + 0.7 * progress), token);
    }
    if (alive(token)) finishSession();
  }

  async function breathe(token) {
    const b = $('#breath'), t = $('#breath-text');
    b.hidden = false;
    $('#s-word').textContent = '';
    for (let i = 0; i < 5 && alive(token); i++) {
      b.dataset.phase = 'in'; t.textContent = 'Einatmen';
      if (i < 2) speak('Einatmen', 0.8);
      await wait(4000, token);
      if (!alive(token)) break;
      b.dataset.phase = 'out'; t.textContent = 'Ausatmen';
      if (i < 2) speak('Ausatmen', 0.8);
      await wait(6000, token);
    }
    b.hidden = true;
    delete b.dataset.phase;
  }

  let outTimer = null;
  function showItem(item, progress) {
    const w = $('#s-word'), l = $('#s-letter');
    w.classList.remove('in', 'out');
    clearTimeout(outTimer);
    setTimeout(() => {
      w.textContent = item.text;
      w.className = 's-word ' + item.kind;
      w.style.setProperty('--dim', String(0.9 - progress * 0.55));
      l.textContent = item.label || '';
      void w.offsetWidth;
      w.classList.add('in');
      outTimer = setTimeout(() => w.classList.add('out'), item.kind === 'dream' ? 6500 : 4200);
    }, 700);
  }

  function finishSession() {
    S.ended = true;
    clearInterval(S.tick);
    const w = $('#s-word');
    w.classList.remove('in'); w.classList.add('out');
    $('#s-letter').textContent = '';
    releaseScreen();
    if (!settings.allNight) audio.fadeOut(3);
  }

  function stopSession() {
    S.active = false; S.ended = false; S.token++;
    clearInterval(S.tick);
    clearTimeout(outTimer);
    if (hasSpeech) speechSynthesis.cancel();
    audio.fadeOut(1.2);
    releaseScreen();
    closeSessionView();
  }

  function togglePause() {
    S.paused = !S.paused;
    $('#btn-pause').textContent = S.paused ? 'Weiter' : 'Pause';
    if (S.paused) {
      if (hasSpeech) speechSynthesis.cancel();
      audio.fadeOut(1.5);
    } else {
      S.fading = false;
      audio.start(settings.sound, { fadeIn: 2 });
    }
    renderRemaining();
  }

  /* ---------- Sitzungsansicht ---------- */
  const session = $('#session');
  let uiTimer = null;

  function openSessionView() {
    session.hidden = false;
    session.classList.toggle('no-text', !settings.showText);
    $('#s-after').hidden = true;
    $('#s-controls').hidden = true;
    $('#btn-pause').textContent = 'Pause';
    $('#s-word').className = 's-word';
    $('#s-word').textContent = '';
    $('#s-letter').textContent = '';
    document.body.classList.add('locked');
    try { document.documentElement.requestFullscreen && document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); } catch { /* optional */ }
  }
  function closeSessionView() {
    session.hidden = true;
    session.classList.remove('show-ui');
    document.body.classList.remove('locked');
    try { document.fullscreenElement && document.exitFullscreen().catch(() => {}); } catch { /* optional */ }
  }

  function revealControls() {
    if (S.ended) {
      $('#s-controls').hidden = true;
      $('#s-after').hidden = false;
      session.classList.add('show-ui');
      return;
    }
    $('#s-controls').hidden = false;
    session.classList.add('show-ui');
    renderRemaining();
    clearTimeout(uiTimer);
    uiTimer = setTimeout(() => {
      if (!S.paused) { $('#s-controls').hidden = true; session.classList.remove('show-ui'); }
    }, 5000);
  }

  function renderRemaining() {
    const el = $('#s-remaining');
    if (session.hidden || $('#s-controls').hidden) return;
    if (S.paused) { el.textContent = 'Pausiert'; return; }
    if (!Number.isFinite(S.duration)) { el.textContent = 'Läuft ohne Ende'; return; }
    const m = Math.max(0, Math.ceil((S.duration - S.elapsed) / 60000));
    el.textContent = m <= 1 ? 'Noch etwa eine Minute' : `Noch ${m} Minuten`;
  }

  session.addEventListener('click', (e) => {
    if (e.target.closest('button')) return;
    revealControls();
  });

  /* ---------- Startseite ---------- */
  const MODE_HINTS = {
    mixed: 'Vor allem einzelne Wörter, ab und zu eine kleine Traumszene.',
    letters: 'Die Originalmethode: sieben Dinge mit demselben Anfangsbuchstaben, dann ein neuer.',
    words: 'Ein Ding nach dem anderen, ohne jeden Zusammenhang.',
    dreams: 'Kleine absurde Szenen. Gut, wenn einzelne Wörter dich nicht festhalten.'
  };
  const MODE_NAMES = { mixed: 'Gemischt', letters: 'Buchstabenreise', words: 'Nur Wörter', dreams: 'Traumbilder' };

  function renderSettings() {
    document.querySelectorAll('.chips').forEach((group) => {
      const key = group.dataset.setting;
      group.querySelectorAll('button').forEach((b) => {
        b.setAttribute('aria-pressed', String(String(settings[key]) === b.dataset.value));
      });
    });
    $('#mode-hint').textContent = MODE_HINTS[settings.mode] || '';
    $('#opt-breathe').checked = !!settings.breathe;
    $('#opt-text').checked = !!settings.showText;
    $('#opt-allnight').checked = !!settings.allNight;
    const d = Number(settings.duration);
    $('#orb-sub').textContent = `${d ? d + ' Min.' : 'Ohne Ende'} · ${MODE_NAMES[settings.mode]}`;
  }

  function renderVoices() {
    const sel = $('#voice-select');
    const hint = $('#voice-hint');
    sel.innerHTML = '';
    const addOpt = (value, label) => { const o = document.createElement('option'); o.value = value; o.textContent = label; sel.appendChild(o); };
    if (!hasSpeech) {
      addOpt('none', 'Keine Sprachausgabe verfügbar');
      sel.disabled = true;
      $('#btn-voice-test').disabled = true;
      hint.textContent = 'Dein Browser kann nicht vorlesen. Dämmer zeigt die Wörter dann nur an.';
      return;
    }
    voices.forEach((v) => addOpt(v.voiceURI, v.name.replace(/\s*\(.*?\)\s*/g, ' ').trim() + (v.localService ? '' : ' · online')));
    if (!voices.length) addOpt('', 'Standardstimme');
    addOpt('none', 'Keine Stimme, nur anzeigen');
    sel.value = settings.voiceURI && [...sel.options].some((o) => o.value === settings.voiceURI) ? settings.voiceURI : sel.options[0].value;
    hint.textContent = voices.length
      ? 'Tipp: Auf dem iPhone klingen die Stimmen „Erweitert“ oder „Premium“ am ruhigsten (Einstellungen › Bedienungshilfen › Gesprochene Inhalte › Stimmen).'
      : 'Keine deutsche Stimme gefunden. Dämmer nutzt die Standardstimme deines Geräts.';
  }

  document.querySelectorAll('.chips').forEach((group) => {
    group.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const key = group.dataset.setting;
      const raw = b.dataset.value;
      settings[key] = key === 'mode' || key === 'sound' ? raw : Number(raw);
      saveSettings();
      renderSettings();
      if (key === 'sound') previewSound(raw);
      if (key === 'mode') restartPreview();
    });
  });

  let previewTimer = null;
  function previewSound(kind) {
    clearTimeout(previewTimer);
    if (session.hidden === false) return;
    if (kind === 'off') { audio.fadeOut(0.6); return; }
    audio.start(kind, { fadeIn: 0.8, level: 0.8 });
    previewTimer = setTimeout(() => audio.fadeOut(1.5), 3500);
  }

  $('#voice-select').addEventListener('change', (e) => { settings.voiceURI = e.target.value; saveSettings(); });
  $('#btn-voice-test').addEventListener('click', () => {
    if (hasSpeech) speechSynthesis.cancel();
    const g = makeGenerator('dreams');
    speak('Leuchtturm.').then(() => speak('Kirsche.')).then(() => speak(g().say));
  });
  $('#opt-breathe').addEventListener('change', (e) => { settings.breathe = e.target.checked; saveSettings(); });
  $('#opt-text').addEventListener('change', (e) => { settings.showText = e.target.checked; saveSettings(); });
  $('#opt-allnight').addEventListener('change', (e) => { settings.allNight = e.target.checked; saveSettings(); });

  $('#btn-start').addEventListener('click', () => {
    clearTimeout(previewTimer);
    audio.unlock();
    if (hasSpeech) {
      speechSynthesis.cancel();
      // iOS gibt die Sprachausgabe erst nach einer Äußerung im Tipp-Ereignis frei
      const u = new SpeechSynthesisUtterance(' ');
      u.volume = 0; speechSynthesis.speak(u);
    }
    runSession(Number(settings.duration));
  });
  $('#btn-stop').addEventListener('click', stopSession);
  $('#btn-pause').addEventListener('click', togglePause);
  $('#btn-close').addEventListener('click', stopSession);
  $('#btn-more').addEventListener('click', () => {
    $('#s-after').hidden = true;
    session.classList.remove('show-ui');
    runSession(15, { extension: true });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!session.hidden) stopSession();
      else document.querySelectorAll('.sheet:not([hidden])').forEach(closeSheet);
    } else if (e.key === ' ' && !session.hidden && !S.ended) { e.preventDefault(); togglePause(); }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && S.active && !S.ended) holdScreen();
  });

  /* Uhr + Schlafzyklen */
  const fmt = (d) => d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  function renderClock() {
    const now = new Date();
    const h = now.getHours();
    const part = h < 5 ? 'Mitten in der Nacht' : h < 11 ? 'Morgens' : h < 17 ? 'Tagsüber' : h < 22 ? 'Abends' : 'Spät abends';
    $('#clock').textContent = `${part} · ${fmt(now)} Uhr`;
    const asleep = now.getTime() + 15 * 60000;
    const times = [4, 5, 6].map((c) => fmt(new Date(asleep + c * 90 * 60000)));
    $('#cycles').innerHTML = `Wenn du in etwa 15 Minuten einschläfst, wachst du am leichtesten gegen <strong>${times[0]}</strong>, <strong>${times[1]}</strong> oder <strong>${times[2]}</strong> auf – nach 4, 5 oder 6 Schlafzyklen.`;
  }

  /* Vorschau der Bilder */
  let previewGen = makeGenerator(settings.mode), previewLoop = null;
  function restartPreview() {
    previewGen = makeGenerator(settings.mode);
    clearInterval(previewLoop);
    stepPreview();
    previewLoop = setInterval(stepPreview, 3200);
  }
  function stepPreview() {
    const el = $('#preview-word');
    let item = previewGen();
    if (item.kind === 'letter') item = previewGen();
    $('#preview-label').textContent = item.label ? `Buchstabe ${item.label}` : item.kind === 'dream' ? 'Traumbild' : 'Zum Beispiel';
    el.classList.add('fade');
    setTimeout(() => { el.textContent = item.text; el.classList.remove('fade'); }, 450);
  }

  /* ---------- Sheets ---------- */
  function openSheet(el) {
    el.hidden = false;
    document.body.classList.add('locked');
    const focusable = el.querySelector('textarea, .primary, .sheet-x');
    focusable && setTimeout(() => focusable.focus(), 50);
  }
  function closeSheet(el) {
    el.hidden = true;
    if (document.querySelectorAll('.sheet:not([hidden])').length === 0 && session.hidden) document.body.classList.remove('locked');
  }
  document.querySelectorAll('.sheet').forEach((sh) => {
    sh.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) closeSheet(sh); });
  });
  $('#btn-about').addEventListener('click', () => openSheet($('#sheet-about')));

  /* ---------- Gedanken-Parkplatz ---------- */
  const getParked = () => store.get('parked', []);
  const setParked = (list) => { store.set('parked', list); renderParkCount(); };

  function renderParkCount() {
    const n = getParked().length;
    const badge = $('#park-count');
    badge.hidden = n === 0;
    badge.textContent = n === 1 ? '1 Gedanke' : `${n} Gedanken`;
  }

  function when(ts) {
    const d = new Date(ts);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const day = d >= today ? 'heute' : d >= new Date(today.getTime() - 86400000) ? 'gestern' : d.toLocaleDateString('de-DE', { day: 'numeric', month: 'short' });
    return `${day}, ${fmt(d)} Uhr`;
  }

  function renderList(ul, items, { onDone }) {
    ul.innerHTML = '';
    for (const it of items) {
      const li = document.createElement('li');
      const span = document.createElement('span');
      span.textContent = it.text;
      const small = document.createElement('small');
      small.textContent = 'Geparkt ' + when(it.at);
      span.appendChild(small);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = 'Erledigt';
      btn.addEventListener('click', () => onDone(it.id));
      li.append(span, btn);
      ul.appendChild(li);
    }
  }

  function renderParkSheet() {
    const items = getParked();
    $('#park-list-wrap').hidden = items.length === 0;
    renderList($('#park-list'), items, {
      onDone: (id) => { setParked(getParked().filter((x) => x.id !== id)); renderParkSheet(); }
    });
  }

  $('#btn-park').addEventListener('click', () => { renderParkSheet(); openSheet($('#sheet-park')); });

  $('#park-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = $('#park-input');
    const lines = input.value.split('\n').map((s) => s.trim()).filter(Boolean);
    if (!lines.length) { input.focus(); return; }
    const now = Date.now();
    const list = getParked();
    lines.forEach((text, i) => list.push({ id: `${now}-${i}`, text, at: now }));
    setParked(list);
    input.value = '';

    // kleine Animation: die Gedanken fallen nach unten weg
    const fly = $('#park-fly');
    lines.slice(0, 6).forEach((text, i) => {
      const chip = document.createElement('span');
      chip.className = 'fly-chip';
      chip.textContent = text;
      chip.style.left = `${(i % 3) * 28}%`;
      chip.style.animationDelay = `${i * 0.08}s`;
      fly.appendChild(chip);
      setTimeout(() => chip.remove(), 1400 + i * 80);
    });
    const btn = $('#btn-park-save');
    btn.textContent = lines.length === 1 ? 'Geparkt. Bis morgen.' : `${lines.length} Gedanken geparkt. Bis morgen.`;
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = 'Parken bis morgen';
      btn.disabled = false;
      renderParkSheet();
    }, 1600);
  });

  /* Morgens: geparkte Gedanken zeigen */
  function maybeMorning() {
    const items = getParked();
    if (!items.length) return;
    const h = new Date().getHours();
    if (h < 5 || h >= 14) return;
    const todayKey = new Date().toDateString();
    if (store.get('morningShown', '') === todayKey) return;
    const newestNightly = Math.max(...items.map((i) => i.at));
    if (Date.now() - newestNightly < 3 * 3600000) return; // eben erst geparkt
    store.set('morningShown', todayKey);
    const render = () => renderList($('#morning-list'), getParked(), {
      onDone: (id) => { setParked(getParked().filter((x) => x.id !== id)); if (!getParked().length) closeSheet($('#sheet-morning')); else render(); }
    });
    render();
    openSheet($('#sheet-morning'));
  }

  /* ---------- Start ---------- */
  renderSettings();
  renderVoices();
  if (hasSpeech) {
    loadVoices();
    speechSynthesis.addEventListener ? speechSynthesis.addEventListener('voiceschanged', loadVoices) : (speechSynthesis.onvoiceschanged = loadVoices);
  }
  renderClock();
  setInterval(renderClock, 30000);
  renderParkCount();
  restartPreview();
  maybeMorning();
})();
