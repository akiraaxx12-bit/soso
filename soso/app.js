(() => {
  'use strict';

  /* =========================================================
     QUIZ DATA
     ========================================================= */
  const QUESTIONS = [
    {
      question: 'ما هي الوظيفة الخفية ل iyad؟',
      options: [
        { text: 'باتمان', isCorrect: true },
        { text: 'جاسوس', isCorrect: false },
        { text: 'قمارجي', isCorrect: false },
        { text: 'لا شئ ممن سبق', isCorrect: false },
      ],
    },
    {
      question: 'في ماذا يقضي اغلب وقته؟',
      options: [
        { text: 'في النوم', isCorrect: false },
        { text: 'في اللعب', isCorrect: false },
        { text: 'في مشاهدة الفيديوهات', isCorrect: false },
        { text: 'كل ما سبق', isCorrect: true },
      ],
    },
    {
      question: 'من هو المغني المفضل لديه؟',
      options: [
        { text: 'Didine Canon 16', isCorrect: false, ltr: true },
        { text: 'Cheb Bilal', isCorrect: false, ltr: true },
        { text: 'Billie Eilish', isCorrect: false, ltr: true },
        { text: 'لا شئ ممن سبق', isUnlockSecret: true },
      ],
    },
  ];

  const ARABIC_LETTERS = ['أ', 'ب', 'ج', 'د'];

  const WRONG_MESSAGES = [
    'غلط! حاول مرة ثانية 😂',
    'لا يا بطل، ركّز شوية! 😅',
    'وين رايح؟ جرّب مرة أخرى!',
    'أياد نفسه ما يوافق على هذا الجواب! 🤭',
  ];

  const SECRET_WRONG_MESSAGES = [
    'غلط! حاول مرة ثانية، هذا مش المغني المفضل 😅',
    'قرّبت... لا أمزح، بعيد شوي! 😂',
    'لا يا صاحبي، جرّب تكتب الاسم الصح!',
  ];

  const VALID_SECRET_ANSWERS = ['fleen', 'فلان'];

  /* =========================================================
     DOM REFERENCES
     ========================================================= */
  const nameGate = document.getElementById('name-gate');
  const nameGateForm = document.getElementById('name-gate-form');
  const nameGateCard = nameGateForm;
  const visitorNameInput = document.getElementById('visitor-name-input');
  const gateError = document.getElementById('gate-error');
  const welcomeBadgeText = document.getElementById('welcome-badge-text');
  const letterEyebrowText = document.getElementById('letter-eyebrow-text');
  const giftTag = document.getElementById('gift-tag');

  const viewQuiz = document.getElementById('view-quiz');
  const viewMessage = document.getElementById('view-message');
  const outroFlashLayer = document.getElementById('outro-flash-layer');
  const replyOverlay = document.getElementById('reply-overlay');
  const replyForm = document.getElementById('reply-form');
  const replyCloseBtn = document.getElementById('reply-close-btn');
  const replyTextarea = document.getElementById('reply-textarea');
  const replyCopyBtn = document.getElementById('reply-copy-btn');
  const replyStatus = document.getElementById('reply-status');
  const giftTransition = document.getElementById('gift-transition');

  const catcherGame = document.getElementById('catcher-game');
  const catcherHud = document.getElementById('catcher-hud');
  const catcherScorePill = document.getElementById('catcher-score-pill');
  const catcherScoreEl = document.getElementById('catcher-score');
  const catcherTimerPill = document.getElementById('catcher-timer-pill');
  const catcherTimerEl = document.getElementById('catcher-timer');
  const catcherSkipBtn = document.getElementById('catcher-skip-btn');
  const catcherField = document.getElementById('catcher-field');
  const catcherWinBanner = document.getElementById('catcher-win-banner');
  const catcherResult = document.getElementById('catcher-result');
  const catcherResultText = document.getElementById('catcher-result-text');
  const catcherRetryBtn = document.getElementById('catcher-retry-btn');
  const catcherOpenBtn = document.getElementById('catcher-open-btn');

  const quizCard = document.getElementById('quiz-card');
  const progressDots = document.getElementById('progress-dots');
  const questionCounter = document.getElementById('question-counter');
  const questionStage = document.getElementById('question-stage');
  const questionText = document.getElementById('question-text');
  const optionsList = document.getElementById('options-list');
  const secretForm = document.getElementById('secret-answer-form');
  const secretInput = document.getElementById('secret-answer-input');
  const quizFeedback = document.getElementById('quiz-feedback');

  const xmasAudio = document.getElementById('xmas-audio');
  const xmasAudioToggle = document.getElementById('xmas-audio-toggle');
  const xmasAudioIcon = document.getElementById('xmas-audio-icon');
  const xmasAudioLabel = document.getElementById('xmas-audio-label');
  const wrongAudio = document.getElementById('wrong-audio');
  const musicAudio = document.getElementById('music-audio');

  const vinylDisc = document.getElementById('vinyl-disc');
  const vinylGlow = document.getElementById('vinyl-glow');
  const tonearm = document.getElementById('tonearm');
  const playPauseBtn = document.getElementById('play-pause-btn');
  const progressSlider = document.getElementById('progress-slider');
  const currentTimeEl = document.getElementById('current-time');
  const durationTimeEl = document.getElementById('duration-time');
  const muteBtn = document.getElementById('mute-btn');
  const volumeSlider = document.getElementById('volume-slider');
  const volumePct = document.getElementById('volume-pct');
  const autoplayHint = document.getElementById('autoplay-hint');
  const backToQuizBtn = document.getElementById('back-to-quiz-btn');

  /* =========================================================
     STATE
     ========================================================= */
  let visitorName = '';
  let currentQuestionIndex = 0;
  let wrongAttemptCount = 0;
  let secretWrongCount = 0;
  let isTransitioning = false;
  let isSeeking = false;
  let lastNonZeroVolume = 0.85;
  let xmasMuted = false;
  let usingSynthXmas = false;

  /* =========================================================
     GRACEFUL IMAGE FALLBACKS
     ========================================================= */
  document.querySelectorAll('img').forEach((img) => {
    const handleErr = () => {
      img.style.opacity = '0';
      img.style.visibility = 'hidden';
    };
    img.addEventListener('error', handleErr);
    if (img.complete && img.naturalWidth === 0) {
      handleErr();
    }
  });

  /* =========================================================
     SOFT CHRISTMAS MUSIC (christmas_bg.mp3 + music-box fallback)
     ========================================================= */
  let synthCtx = null;
  let synthTimer = null;
  let synthStep = 0;

  // Delicate music-box melody ("We Wish You a Merry Christmas" phrase)
  const XMAS_MELODY = [
    { f: 392.0, d: 0.45 }, // G4
    { f: 523.25, d: 0.45 }, // C5
    { f: 523.25, d: 0.24 }, // C5
    { f: 587.33, d: 0.24 }, // D5
    { f: 523.25, d: 0.24 }, // C5
    { f: 493.88, d: 0.24 }, // B4
    { f: 440.0, d: 0.45 }, // A4
    { f: 440.0, d: 0.45 }, // A4
    { f: 440.0, d: 0.45 }, // A4
    { f: 587.33, d: 0.45 }, // D5
    { f: 587.33, d: 0.24 }, // D5
    { f: 659.25, d: 0.24 }, // E5
    { f: 587.33, d: 0.24 }, // D5
    { f: 523.25, d: 0.24 }, // C5
    { f: 493.88, d: 0.45 }, // B4
    { f: 392.0, d: 0.45 }, // G4
    { f: 392.0, d: 0.45 }, // G4
    { f: 659.25, d: 0.45 }, // E5
    { f: 659.25, d: 0.24 }, // E5
    { f: 698.46, d: 0.24 }, // F5
    { f: 659.25, d: 0.24 }, // E5
    { f: 587.33, d: 0.24 }, // D5
    { f: 523.25, d: 0.45 }, // C5
    { f: 440.0, d: 0.45 }, // A4
    { f: 392.0, d: 0.24 }, // G4
    { f: 392.0, d: 0.24 }, // G4
    { f: 440.0, d: 0.45 }, // A4
    { f: 587.33, d: 0.45 }, // D5
    { f: 493.88, d: 0.45 }, // B4
    { f: 523.25, d: 0.9 }, // C5
  ];

  function playMusicBoxNote(freq, duration) {
    if (!synthCtx || xmasMuted) return;
    const now = synthCtx.currentTime;
    const osc = synthCtx.createOscillator();
    const overtone = synthCtx.createOscillator();
    const gain = synthCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = synthCtx.createGain();
    overtoneGain.gain.setValueAtTime(0.18, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.55, duration * 1.45));

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(synthCtx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + Math.max(0.6, duration * 1.5));
    overtone.stop(now + Math.max(0.6, duration * 1.5));
  }

  function scheduleSynthStep() {
    if (synthTimer) window.clearTimeout(synthTimer);
    if (!usingSynthXmas || xmasMuted || viewMessage.classList.contains('is-active')) return;

    const note = XMAS_MELODY[synthStep];
    playMusicBoxNote(note.f, note.d);
    synthStep = (synthStep + 1) % XMAS_MELODY.length;

    const pauseMs = note.d * 1000 + (synthStep === 0 ? 700 : 75);
    synthTimer = window.setTimeout(scheduleSynthStep, pauseMs);
  }

  function startSynthChristmas() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!synthCtx) synthCtx = new AudioCtx();
      if (synthCtx.state === 'suspended') synthCtx.resume();
      usingSynthXmas = true;
      scheduleSynthStep();
    } catch {
      // Ignore Web Audio errors gracefully
    }
  }

  function stopChristmasMusic() {
    if (synthTimer) {
      window.clearTimeout(synthTimer);
      synthTimer = null;
    }
    xmasAudio.pause();
  }

  function updateXmasToggleUI() {
    xmasAudioIcon.textContent = xmasMuted ? '🔇' : '🔊';
    xmasAudioLabel.textContent = xmasMuted ? 'مكتوم' : 'موسيقى';
  }

  function startChristmasMusic() {
    if (xmasMuted || viewMessage.classList.contains('is-active')) return;
    xmasAudio.volume = 0.34;
    const playPromise = xmasAudio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          usingSynthXmas = false;
          if (synthTimer) {
            window.clearTimeout(synthTimer);
            synthTimer = null;
          }
        })
        .catch(() => {
          // If christmas_bg.mp3 is missing/unavailable, play soft built-in music box
          startSynthChristmas();
        });
    } else {
      startSynthChristmas();
    }
  }

  xmasAudioToggle.addEventListener('click', () => {
    xmasMuted = !xmasMuted;
    updateXmasToggleUI();
    if (xmasMuted) {
      stopChristmasMusic();
    } else {
      startChristmasMusic();
    }
  });

  /* =========================================================
     NAME GATE (FIRST SCREEN)
     ========================================================= */
  nameGateForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const entered = visitorNameInput.value.trim();

    if (!entered) {
      gateError.textContent = 'Please type your name first';
      nameGateCard.classList.remove('is-shaking');
      void nameGateCard.offsetWidth;
      nameGateCard.classList.add('is-shaking');
      visitorNameInput.focus();
      return;
    }

    visitorName = entered;
    gateError.textContent = '';

    // Personalize greeting pill & gift tag (View 2 header stays locked as FOR SOULEF)
    welcomeBadgeText.textContent = `أهلاً ${visitorName}! اختبار نهاية السنة`;
    giftTag.textContent = `To ${visitorName}`;
    letterEyebrowText.textContent = 'FOR SOULEF';

    // Hide gate and start soft Christmas music directly from user gesture
    nameGate.classList.remove('is-active');
    nameGate.setAttribute('aria-hidden', 'true');
    startChristmasMusic();
  });

  /* =========================================================
     CANVAS: FALLING SNOW (VIEW 1) + SPARKLES (VIEW 2) + CONFETTI
     ========================================================= */
  const canvas = document.getElementById('fx-canvas');
  const ctx = canvas.getContext('2d');
  let snowflakes = [];
  let sparkles = [];
  let confetti = [];
  let rafId = null;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initParticles() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const snowCount = Math.min(95, Math.max(48, Math.floor(w / 14)));

    snowflakes = Array.from({ length: snowCount }, () => {
      const depth = Math.random(); // 0 = distant, 1 = close
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.2 + depth * 3.1,
        vy: 0.45 + depth * 1.15,
        vx: (Math.random() - 0.5) * 0.45,
        drift: Math.random() * Math.PI * 2,
        driftSpeed: 0.008 + Math.random() * 0.015,
        alpha: 0.22 + depth * 0.44,
      };
    });

    sparkles = Array.from({ length: 28 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.9 + 0.6,
      vy: Math.random() * 0.25 + 0.08,
      vx: (Math.random() - 0.5) * 0.16,
      alpha: Math.random() * 0.55 + 0.2,
      phase: Math.random() * Math.PI * 2,
    }));
  }

  function launchConfetti(count = 130) {
    const palette = ['#f6c453', '#ef4444', '#f43f5e', '#fef08a', '#22c55e', '#38bdf8', '#ffffff'];
    const originX = window.innerWidth * 0.5;
    const originY = window.innerHeight * 0.46;

    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 10 + 4.5;
      confetti.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - Math.random() * 4.5,
        size: Math.random() * 7 + 4,
        color: palette[Math.floor(Math.random() * palette.length)],
        rotation: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 14,
        gravity: 0.2,
        life: 1,
        decay: Math.random() * 0.008 + 0.008,
      });
    }
  }

  function animateFx() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    const onMessageView = viewMessage.classList.contains('is-active');

    if (!onMessageView) {
      // Gentle falling snow on name gate, Christmas quiz & gift opening
      ctx.fillStyle = '#ffffff';
      for (const f of snowflakes) {
        f.drift += f.driftSpeed;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.drift) * 0.35;

        if (f.y > h + 8) {
          f.y = -8;
          f.x = Math.random() * w;
        }
        if (f.x < -8) f.x = w + 8;
        if (f.x > w + 8) f.x = -8;

        ctx.globalAlpha = f.alpha;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Soft rose sparkles on View 2
      const now = performance.now() * 0.002;
      ctx.fillStyle = '#fda4af';
      for (const s of sparkles) {
        s.y += s.vy;
        s.x += s.vx;
        if (s.y > h + 6) {
          s.y = -6;
          s.x = Math.random() * w;
        }
        if (s.x < -6) s.x = w + 6;
        if (s.x > w + 6) s.x = -6;
        const twinkle = 0.5 + 0.5 * Math.sin(now + s.phase);
        ctx.globalAlpha = s.alpha * (0.45 + 0.55 * twinkle);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Confetti burst
    for (let i = confetti.length - 1; i >= 0; i -= 1) {
      const p = confetti[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.99;
      p.rotation += p.vRot;
      p.life -= p.decay;

      if (p.life <= 0) {
        confetti.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
      ctx.restore();
    }

    ctx.globalAlpha = 1;
    rafId = window.requestAnimationFrame(animateFx);
  }

  resizeCanvas();
  initParticles();
  if (!rafId) animateFx();
  window.addEventListener('resize', () => {
    resizeCanvas();
    initParticles();
  });

  /* =========================================================
     AUDIO & FEEDBACK HELPERS
     ========================================================= */
  function playWrongSound() {
    if (!wrongAudio) return;
    try {
      wrongAudio.currentTime = 0;
      const playPromise = wrongAudio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {});
      }
    } catch {
      // Ignore missing wrong.mp3 gracefully
    }
  }

  function triggerShake() {
    quizCard.classList.remove('is-shaking');
    void quizCard.offsetWidth;
    quizCard.classList.add('is-shaking');
  }

  function setFeedback(message, type = 'error') {
    quizFeedback.textContent = message;
    quizFeedback.className = `quiz-feedback is-visible is-${type}`;
  }

  function clearFeedback() {
    quizFeedback.textContent = '';
    quizFeedback.className = 'quiz-feedback';
  }

  /* =========================================================
     QUIZ RENDER & LOGIC
     ========================================================= */
  function updateProgressUI() {
    questionCounter.textContent = `السؤال ${currentQuestionIndex + 1} من ${QUESTIONS.length}`;
    const dots = progressDots.querySelectorAll('.dot');
    dots.forEach((dot, i) => {
      dot.classList.toggle('is-done', i < currentQuestionIndex);
      dot.classList.toggle('is-current', i === currentQuestionIndex);
    });
  }

  function renderQuestion(index, withSwapAnim = false) {
    const draw = () => {
      const data = QUESTIONS[index];
      updateProgressUI();
      clearFeedback();

      questionText.textContent = data.question;
      optionsList.innerHTML = '';

      secretForm.hidden = true;
      secretInput.value = '';

      data.options.forEach((opt, optIdx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `option-btn${opt.ltr ? ' is-ltr-text' : ''}`;

        const letter = document.createElement('span');
        letter.className = 'option-letter';
        letter.textContent = ARABIC_LETTERS[optIdx] || String(optIdx + 1);

        const label = document.createElement('span');
        label.className = 'option-label';
        label.textContent = opt.text;

        btn.append(letter, label);
        btn.addEventListener('click', () => handleOptionClick(opt, btn));
        optionsList.appendChild(btn);
      });
    };

    if (!withSwapAnim) {
      draw();
      return;
    }

    questionStage.classList.add('is-swapping');
    window.setTimeout(() => {
      draw();
      questionStage.classList.remove('is-swapping');
    }, 240);
  }

  function handleOptionClick(option, btn) {
    if (isTransitioning) return;

    if (option.isUnlockSecret) {
      btn.classList.add('is-unlocked');
      optionsList.querySelectorAll('.option-btn').forEach((other) => {
        if (other !== btn) other.classList.remove('is-wrong');
      });
      if (secretForm.hidden) {
        secretForm.hidden = false;
        setFeedback('إجابة قريبة من الحقيقة... بس مين هو؟ 👀', 'hint');
      }
      window.setTimeout(() => secretInput.focus(), 100);
      return;
    }

    if (!option.isCorrect) {
      btn.classList.remove('is-wrong');
      void btn.offsetWidth;
      btn.classList.add('is-wrong');
      playWrongSound();
      triggerShake();
      const msg = WRONG_MESSAGES[wrongAttemptCount % WRONG_MESSAGES.length];
      wrongAttemptCount += 1;
      setFeedback(msg, 'error');
      return;
    }

    isTransitioning = true;
    btn.classList.add('is-correct');
    optionsList.querySelectorAll('.option-btn').forEach((b) => {
      b.disabled = true;
    });
    setFeedback('إجابة صحيحة! 👏✨', 'success');

    window.setTimeout(() => {
      currentQuestionIndex += 1;
      isTransitioning = false;
      renderQuestion(currentQuestionIndex, true);
    }, 1200);
  }

  secretForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (isTransitioning) return;

    const normalized = secretInput.value.trim().toLowerCase();
    const isMatch = VALID_SECRET_ANSWERS.includes(normalized);

    if (!isMatch) {
      playWrongSound();
      triggerShake();
      const msg = SECRET_WRONG_MESSAGES[secretWrongCount % SECRET_WRONG_MESSAGES.length];
      secretWrongCount += 1;
      setFeedback(msg, 'error');
      secretInput.select();
      return;
    }

    // Correct final answer -> show L3ziza l9alyaa then launch mini-game
    isTransitioning = true;
    setFeedback('L3ziza l9alyaa', 'success');
    secretInput.blur();
    launchConfetti(80);

    window.setTimeout(() => {
      startCatcherGame();
    }, 1500);
  });

  /* =========================================================
     MINI-GAME: GIFT CATCHER
     ========================================================= */
  const CATCHER_GOAL = 5;
  const CATCHER_DURATION = 20;
  const CATCHER_DECOY_IMAGES = [
    'decoy1.png',
    'decoy2.png',
    'decoy3.png',
    'decoy4.png',
    'decoy5.png',
  ];

  let catcherActive = false;
  let catcherScore = 0;
  let catcherTimeLeft = CATCHER_DURATION;
  let catcherItems = [];
  let catcherSpawnTimer = null;
  let catcherTickTimer = null;
  let catcherWinTimer = null;
  let catcherRafId = null;
  let catcherLastFrame = 0;
  let lastSpawnX = -999;

  function showScorePop(x, y, text, isPlus) {
    const pop = document.createElement('span');
    pop.className = `score-pop ${isPlus ? 'is-plus' : 'is-minus'}`;
    pop.textContent = text;
    pop.style.left = `${x}px`;
    pop.style.top = `${y}px`;
    catcherField.appendChild(pop);
    window.setTimeout(() => pop.remove(), 680);
  }

  function updateCatcherHud() {
    catcherScoreEl.textContent = String(catcherScore);
    catcherTimerEl.textContent = String(catcherTimeLeft);
    catcherTimerPill.classList.toggle('is-low-time', catcherTimeLeft <= 5 && catcherActive);
  }

  function clearCatcherTimers() {
    if (catcherSpawnTimer) {
      window.clearInterval(catcherSpawnTimer);
      catcherSpawnTimer = null;
    }
    if (catcherTickTimer) {
      window.clearInterval(catcherTickTimer);
      catcherTickTimer = null;
    }
    if (catcherWinTimer) {
      window.clearTimeout(catcherWinTimer);
      catcherWinTimer = null;
    }
    if (catcherRafId) {
      window.cancelAnimationFrame(catcherRafId);
      catcherRafId = null;
    }
  }

  function clearCatcherItems() {
    catcherItems = [];
    catcherField.innerHTML = '';
  }

  function stopCatcherGame() {
    catcherActive = false;
    clearCatcherTimers();
    clearCatcherItems();
    catcherWinBanner.hidden = true;
    catcherResult.hidden = true;
    catcherTimerPill.classList.remove('is-low-time');
    catcherGame.classList.remove('is-active');
    catcherGame.setAttribute('aria-hidden', 'true');
    viewQuiz.classList.remove('is-playing-game');
  }

  function spawnCatcherItem() {
    if (!catcherActive) return;

    const fieldW = catcherField.clientWidth || window.innerWidth;
    const fieldH = catcherField.clientHeight || window.innerHeight;
    const isGift = Math.random() < 0.56;
    const itemW = isGift ? 74 : 82;
    const pad = 16;
    const maxLeft = Math.max(pad, fieldW - itemW - pad);

    // Avoid spawning right on top of the previous item horizontally
    let x = pad + Math.random() * Math.max(1, maxLeft - pad);
    for (let attempt = 0; attempt < 4; attempt += 1) {
      if (Math.abs(x - lastSpawnX) >= itemW * 1.15) break;
      x = pad + Math.random() * Math.max(1, maxLeft - pad);
    }
    lastSpawnX = x;

    const el = document.createElement('button');
    el.type = 'button';
    el.className = `falling-item ${isGift ? 'is-gift' : 'is-decoy'}`;

    if (isGift) {
      const em = document.createElement('span');
      em.className = 'item-emoji';
      em.textContent = '🎁';
      el.appendChild(em);
      el.setAttribute('aria-label', 'هدية');
    } else {
      const src = CATCHER_DECOY_IMAGES[Math.floor(Math.random() * CATCHER_DECOY_IMAGES.length)];
      const img = document.createElement('img');
      img.className = 'decoy-img';
      img.src = src;
      img.alt = '';
      img.draggable = false;
      el.appendChild(img);
      el.setAttribute('aria-label', 'خطأ');
    }

    const baseSpeed = Math.max(115, fieldH * 0.2);
    const item = {
      el,
      isGift,
      x,
      y: -86,
      speed: baseSpeed + Math.random() * (fieldH * 0.07),
      swayPhase: Math.random() * Math.PI * 2,
      swayAmp: isGift ? 10 + Math.random() * 10 : 6 + Math.random() * 8,
      hit: false,
    };

    el.style.transform = `translate3d(${item.x}px, ${item.y}px, 0)`;

    el.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (!catcherActive || item.hit) return;
      item.hit = true;

      const tapX = item.x + itemW * 0.5;
      const tapY = Math.max(80, item.y + 30);

      if (item.isGift) {
        catcherScore += 1;
        updateCatcherHud();

        catcherScorePill.classList.remove('is-bump', 'is-penalty');
        void catcherScorePill.offsetWidth;
        catcherScorePill.classList.add('is-bump');
        window.setTimeout(() => catcherScorePill.classList.remove('is-bump'), 220);

        showScorePop(tapX, tapY, '+1 🎁', true);
        el.classList.add('is-popped');
        el.style.transform = `translate3d(${item.x}px, ${item.y}px, 0) scale(1.45)`;
        window.setTimeout(() => el.remove(), 290);

        if (catcherScore >= CATCHER_GOAL) {
          handleCatcherWin();
        }
      } else {
        catcherScore = Math.max(0, catcherScore - 1);
        updateCatcherHud();

        playWrongSound();
        catcherHud.classList.remove('is-hud-shaking');
        void catcherHud.offsetWidth;
        catcherHud.classList.add('is-hud-shaking');

        catcherScorePill.classList.remove('is-bump', 'is-penalty');
        void catcherScorePill.offsetWidth;
        catcherScorePill.classList.add('is-penalty');
        window.setTimeout(() => catcherScorePill.classList.remove('is-penalty'), 240);

        showScorePop(tapX, tapY, '-1 ❌', false);
        el.classList.add('is-wrong-hit');
        window.setTimeout(() => el.remove(), 270);
      }
    });

    catcherField.appendChild(el);
    catcherItems.push(item);
  }

  function stepCatcher(timestamp) {
    if (!catcherActive) return;
    if (!catcherLastFrame) catcherLastFrame = timestamp;
    const dt = Math.min(0.05, (timestamp - catcherLastFrame) / 1000);
    catcherLastFrame = timestamp;

    const fieldH = catcherField.clientHeight || window.innerHeight;

    for (let i = catcherItems.length - 1; i >= 0; i -= 1) {
      const item = catcherItems[i];
      if (item.hit) {
        catcherItems.splice(i, 1);
        continue;
      }

      item.y += item.speed * dt;
      item.swayPhase += dt * 2.1;
      const drawX = item.x + Math.sin(item.swayPhase) * item.swayAmp;
      item.el.style.transform = `translate3d(${drawX}px, ${item.y}px, 0)`;

      if (item.y > fieldH + 90) {
        item.el.remove();
        catcherItems.splice(i, 1);
      }
    }

    catcherRafId = window.requestAnimationFrame(stepCatcher);
  }

  function startCatcherGame() {
    clearCatcherTimers();
    clearCatcherItems();

    catcherScore = 0;
    catcherTimeLeft = CATCHER_DURATION;
    catcherLastFrame = 0;
    lastSpawnX = -999;
    catcherActive = true;
    catcherWinBanner.hidden = true;
    catcherResult.hidden = true;
    updateCatcherHud();

    viewQuiz.classList.add('is-playing-game');
    catcherGame.classList.add('is-active');
    catcherGame.setAttribute('aria-hidden', 'false');

    // Immediately drop first gift so the screen feels alive right away
    spawnCatcherItem();
    catcherSpawnTimer = window.setInterval(spawnCatcherItem, 740);

    catcherTickTimer = window.setInterval(() => {
      if (!catcherActive) return;
      catcherTimeLeft -= 1;
      updateCatcherHud();
      if (catcherTimeLeft <= 0) {
        handleCatcherTimeout();
      }
    }, 1000);

    catcherRafId = window.requestAnimationFrame(stepCatcher);
  }

  function handleCatcherWin() {
    catcherActive = false;
    clearCatcherTimers();
    clearCatcherItems();
    catcherTimerPill.classList.remove('is-low-time');
    catcherWinBanner.hidden = false;
    launchConfetti(120);

    // Start music inside the winning tap gesture so mobile browsers allow autoplay
    stopChristmasMusic();
    startMusicPlayback();

    catcherWinTimer = window.setTimeout(() => {
      catcherWinTimer = null;
      stopCatcherGame();
      openGiftTransition(true);
    }, 1750);
  }

  function handleCatcherTimeout() {
    catcherActive = false;
    clearCatcherTimers();
    clearCatcherItems();
    catcherTimerPill.classList.remove('is-low-time');
    catcherResultText.textContent = `جمعت ${catcherScore} من ${CATCHER_GOAL} هدايا`;
    catcherResult.hidden = false;
  }

  function openGiftTransition(musicAlreadyStarted = false) {
    isTransitioning = true;
    stopChristmasMusic();
    if (!musicAlreadyStarted) {
      startMusicPlayback();
    }

    giftTransition.classList.add('is-visible');
    giftTransition.setAttribute('aria-hidden', 'false');

    // Step 1 -> Pop lid open + confetti burst
    window.setTimeout(() => {
      giftTransition.classList.add('is-opening');
      launchConfetti(140);
    }, 1100);

    // Step 2 -> Zoom straight inside the glowing gift box
    window.setTimeout(() => {
      giftTransition.classList.add('is-zooming');
    }, 2150);

    // Step 3 -> Reveal View 2 message & spinning vinyl player
    window.setTimeout(() => {
      switchToMessageView();
    }, 2900);

    // Step 4 -> Clean up gift overlay classes
    window.setTimeout(() => {
      giftTransition.classList.remove('is-visible', 'is-opening', 'is-zooming');
      giftTransition.setAttribute('aria-hidden', 'true');
      isTransitioning = false;
    }, 3600);
  }

  catcherSkipBtn.addEventListener('click', () => {
    stopCatcherGame();
    openGiftTransition(false);
  });

  catcherRetryBtn.addEventListener('click', () => {
    startCatcherGame();
  });

  catcherOpenBtn.addEventListener('click', () => {
    stopCatcherGame();
    openGiftTransition(false);
  });

  /* =========================================================
     VIEW SWITCHING
     ========================================================= */
  let outroFlashTriggered = false;
  let replyOverlayShown = false;
  const OUTRO_WINDOW_SEC = 24;
  const REPLY_REVEAL_SEC = 10;

  function showReplyOverlay() {
    if (!replyOverlay || replyOverlayShown) return;
    replyOverlayShown = true;
    replyOverlay.classList.add('is-visible');
    replyOverlay.setAttribute('aria-hidden', 'false');
    window.setTimeout(() => replyTextarea.focus(), 420);
  }

  function hideReplyOverlay() {
    if (!replyOverlay) return;
    replyOverlay.classList.remove('is-visible');
    replyOverlay.setAttribute('aria-hidden', 'true');
  }

  function resetOutroEffect() {
    outroFlashTriggered = false;
    replyOverlayShown = false;
    viewMessage.style.setProperty('--outro-dim', '0');
    if (outroFlashLayer) {
      outroFlashLayer.classList.remove('is-flashing');
    }
    hideReplyOverlay();
    replyStatus.textContent = '';
  }

  function updateOutroEffect() {
    if (!viewMessage.classList.contains('is-active')) return;
    const duration = musicAudio.duration || 0;
    const current = musicAudio.currentTime || 0;
    if (!Number.isFinite(duration) || duration <= OUTRO_WINDOW_SEC) {
      return;
    }

    const remaining = duration - current;
    if (remaining <= OUTRO_WINDOW_SEC && remaining >= 0) {
      const progress = Math.min(1, Math.max(0, (OUTRO_WINDOW_SEC - remaining) / OUTRO_WINDOW_SEC));
      viewMessage.style.setProperty('--outro-dim', progress.toFixed(3));

      if (!outroFlashTriggered && outroFlashLayer && !musicAudio.paused) {
        outroFlashTriggered = true;
        outroFlashLayer.classList.remove('is-flashing');
        void outroFlashLayer.offsetWidth;
        outroFlashLayer.classList.add('is-flashing');
      }

      if (remaining <= REPLY_REVEAL_SEC && !replyOverlayShown) {
        showReplyOverlay();
      }
    } else if (!replyOverlayShown && remaining > OUTRO_WINDOW_SEC + 1) {
      // Only reset dimming when seeking back BEFORE the reply box has appeared
      outroFlashTriggered = false;
      viewMessage.style.setProperty('--outro-dim', '0');
      if (outroFlashLayer) outroFlashLayer.classList.remove('is-flashing');
    }
  }

  replyCloseBtn.addEventListener('click', hideReplyOverlay);

  replyForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const msg = replyTextarea.value.trim();
    if (!msg) {
      replyStatus.textContent = 'Write a little message first ❤️';
      replyTextarea.focus();
      return;
    }

    try {
      window.localStorage.setItem('soso_reply_message', msg);
    } catch {
      // Ignore storage quota / privacy mode errors
    }

    replyStatus.textContent = 'Message saved! You can also copy and send it ❤️';
    replyCopyBtn.hidden = false;
  });

  replyCopyBtn.addEventListener('click', () => {
    const msg = replyTextarea.value.trim();
    if (!msg) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard
        .writeText(msg)
        .then(() => {
          replyStatus.textContent = 'Copied! Now paste & send it to me 💌';
        })
        .catch(() => {
          replyTextarea.select();
          replyStatus.textContent = 'Select and copy the message above 💌';
        });
    } else {
      replyTextarea.select();
      replyStatus.textContent = 'Select and copy the message above 💌';
    }
  });

  function switchToMessageView() {
    resetOutroEffect();
    viewQuiz.classList.remove('is-active');
    viewQuiz.setAttribute('aria-hidden', 'true');

    viewMessage.classList.add('is-active');
    viewMessage.setAttribute('aria-hidden', 'false');
    viewMessage.scrollTop = 0;

    document.documentElement.dir = 'ltr';
    document.documentElement.lang = 'en';

    if (musicAudio.paused) {
      startMusicPlayback();
    }
  }

  function switchToQuizView() {
    stopCatcherGame();
    resetOutroEffect();
    pauseMusicPlayback();
    if (musicAudio.readyState > 0) {
      musicAudio.currentTime = 0;
    }
    updateProgressBar();

    viewMessage.classList.remove('is-active');
    viewMessage.setAttribute('aria-hidden', 'true');

    viewQuiz.classList.add('is-active');
    viewQuiz.setAttribute('aria-hidden', 'false');
    viewQuiz.scrollTop = 0;

    document.documentElement.dir = 'rtl';
    document.documentElement.lang = 'ar';

    currentQuestionIndex = 0;
    wrongAttemptCount = 0;
    secretWrongCount = 0;
    isTransitioning = false;
    autoplayHint.hidden = true;
    renderQuestion(0, false);

    startChristmasMusic();
  }

  backToQuizBtn.addEventListener('click', switchToQuizView);

  /* =========================================================
     VINYL MUSIC PLAYER CONTROLS (VIEW 2)
     ========================================================= */
  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${String(secs).padStart(2, '0')}`;
  }

  function setSliderFill(slider, percent) {
    const clamped = Math.max(0, Math.min(100, percent));
    slider.style.setProperty('--fill', `${clamped}%`);
  }

  function syncPlayingUI(isPlaying) {
    vinylDisc.classList.toggle('is-spinning', isPlaying);
    vinylGlow.classList.toggle('is-playing', isPlaying);
    tonearm.classList.toggle('is-playing', isPlaying);
    playPauseBtn.classList.toggle('is-playing', isPlaying);
    playPauseBtn.setAttribute('aria-label', isPlaying ? 'Pause music' : 'Play music');
    if (isPlaying) {
      autoplayHint.hidden = true;
    }
  }

  function startMusicPlayback() {
    musicAudio.volume = parseFloat(volumeSlider.value);
    const playPromise = musicAudio.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          syncPlayingUI(true);
        })
        .catch(() => {
          syncPlayingUI(false);
          autoplayHint.hidden = false;
        });
    } else {
      syncPlayingUI(!musicAudio.paused);
    }
  }

  function pauseMusicPlayback() {
    musicAudio.pause();
    syncPlayingUI(false);
  }

  function togglePlayPause() {
    if (musicAudio.paused) {
      startMusicPlayback();
    } else {
      pauseMusicPlayback();
    }
  }

  function updateProgressBar() {
    const duration = musicAudio.duration || 0;
    const current = musicAudio.currentTime || 0;
    currentTimeEl.textContent = formatTime(current);
    durationTimeEl.textContent = formatTime(duration);

    if (!isSeeking) {
      const pct = duration > 0 ? (current / duration) * 100 : 0;
      progressSlider.value = String(pct);
      setSliderFill(progressSlider, pct);
    }
  }

  function updateVolumeUI(volume) {
    const v = Math.max(0, Math.min(1, volume));
    musicAudio.volume = v;
    volumeSlider.value = String(v);
    volumePct.textContent = `${Math.round(v * 100)}%`;
    setSliderFill(volumeSlider, v * 100);

    if (v === 0) {
      muteBtn.setAttribute('data-vol-state', 'muted');
      muteBtn.setAttribute('aria-label', 'Unmute');
      muteBtn.setAttribute('aria-pressed', 'true');
    } else if (v < 0.5) {
      muteBtn.setAttribute('data-vol-state', 'low');
      muteBtn.setAttribute('aria-label', 'Mute');
      muteBtn.setAttribute('aria-pressed', 'false');
    } else {
      muteBtn.setAttribute('data-vol-state', 'high');
      muteBtn.setAttribute('aria-label', 'Mute');
      muteBtn.setAttribute('aria-pressed', 'false');
    }
  }

  playPauseBtn.addEventListener('click', togglePlayPause);

  progressSlider.addEventListener('input', () => {
    isSeeking = true;
    const pct = parseFloat(progressSlider.value);
    setSliderFill(progressSlider, pct);
    if (Number.isFinite(musicAudio.duration)) {
      currentTimeEl.textContent = formatTime((pct / 100) * musicAudio.duration);
    }
  });

  progressSlider.addEventListener('change', () => {
    const pct = parseFloat(progressSlider.value);
    if (Number.isFinite(musicAudio.duration) && musicAudio.duration > 0) {
      musicAudio.currentTime = (pct / 100) * musicAudio.duration;
    }
    isSeeking = false;
  });

  volumeSlider.addEventListener('input', () => {
    const v = parseFloat(volumeSlider.value);
    if (v > 0) lastNonZeroVolume = v;
    musicAudio.muted = false;
    updateVolumeUI(v);
  });

  muteBtn.addEventListener('click', () => {
    if (musicAudio.volume > 0 && !musicAudio.muted) {
      lastNonZeroVolume = musicAudio.volume;
      musicAudio.muted = true;
      updateVolumeUI(0);
    } else {
      musicAudio.muted = false;
      updateVolumeUI(lastNonZeroVolume || 0.85);
    }
  });

  musicAudio.addEventListener('loadedmetadata', updateProgressBar);
  musicAudio.addEventListener('timeupdate', () => {
    updateProgressBar();
    updateOutroEffect();
  });
  musicAudio.addEventListener('play', () => syncPlayingUI(true));
  musicAudio.addEventListener('pause', () => syncPlayingUI(false));
  musicAudio.addEventListener('ended', () => {
    if (viewMessage.classList.contains('is-active')) {
      viewMessage.style.setProperty('--outro-dim', '1');
      showReplyOverlay();
    }
  });

  /* =========================================================
     INIT
     ========================================================= */
  updateVolumeUI(parseFloat(volumeSlider.value));
  setSliderFill(progressSlider, 0);
  renderQuestion(0, false);
  window.setTimeout(() => visitorNameInput.focus(), 200);
})();
