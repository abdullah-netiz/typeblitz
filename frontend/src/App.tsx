import { useCallback, useEffect, useState, useRef } from 'react';
import './App.css';
import Stats from './components/Stats';
import Profile from './components/Profile';
import Leaderboard from './components/Leaderboard';
import ThemeSelector from './components/ThemeSelector';
import SoundSelector from './components/SoundSelector';
import KeyHeatmap, { type HeatmapAnalytics } from './components/KeyHeatmap';
import { ContentRoute, HomeContent } from './components/content/ContentPages';
import Link from './components/content/Link';
import { navigate, useLocation } from './router';
import { getRouteMeta, fullTitle, SITE } from './content/routes';
import { getDrill, generateDrillWords } from './content/drills';
import { publishAuth } from './authStore';
import GtaViceAnimation from './components/GtaViceAnimation';
import './components/SkeletonLoader.css';
import { useAuth } from './context/AuthContext';
import { generateWords } from './utils/wordGenerator';
import { calculateWPM } from './utils/wpmCalculator';
import { getRandomCodeWords, type TypingMode } from './utils/codeSnippets';
import { applyTheme, DEFAULT_THEME, THEMES } from './theme/themes';
import { soundEngine } from './audio/soundEngine';
import { CadenceTracker, savePersonalBest } from './utils/cadenceTracker';

const TIME_OPTIONS = [15, 30, 60, 120] as const;
const WORDS_PER_SECOND = 3;

type TestStatus = 'idle' | 'typing' | 'finished';
type View = 'test' | 'leaderboard' | 'account' | 'content';

function viewForPath(path: string): View {
  if (path === '/') return 'test';
  if (path === '/leaderboard') return 'leaderboard';
  if (path === '/account') return 'account';
  return 'content';
}

function hexToRgb(hex: string) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}`;
}

function setHeadTag(selector: string, create: () => HTMLElement, attr: string, value: string) {
  let el = document.head.querySelector(selector) as HTMLElement | null;
  if (!el) { el = create(); document.head.appendChild(el); }
  el.setAttribute(attr, value);
}

interface Particle {
  x: number; y: number;
  vx: number; vy: number;
  life: number; maxLife: number;
  size: number;
  opacity: number;
}

function App() {
  const [mode, setMode] = useState<TypingMode>('words');
  const [suddenDeath, setSuddenDeath] = useState(false);
  const [suddenDeathFailed, setSuddenDeathFailed] = useState<string | null>(null);

  const [selectedTime, setSelectedTime] = useState<number>(30);
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [zenElapsed, setZenElapsed] = useState<number>(0);

  const [includePunctuation, setIncludePunctuation] = useState(false);
  const [includeNumbers, setIncludeNumbers] = useState(false);

  const [words, setWords] = useState<string[]>(() =>
    generateWords(30 * WORDS_PER_SECOND, { punctuation: false, numbers: false })
  );

  const [history, setHistory] = useState<string[]>([]);
  const [currentWord, setCurrentWord] = useState<string>('');
  const [activeWordIndex, setActiveWordIndex] = useState<number>(0);

  const [status, setStatus] = useState<TestStatus>('idle');
  const [startTime, setStartTime] = useState<number | null>(null);

  const [errors, setErrors] = useState<number>(0);

  const [wpm, setWpm] = useState(0);
  const [rawWpm, setRawWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [consistency, setConsistency] = useState(100);


  // Key burst heatmap & analytics
  const cadenceTrackerRef = useRef(new CadenceTracker());
  const [heatmapAnalytics, setHeatmapAnalytics] = useState<HeatmapAnalytics | null>(null);

  // Themes
  const [currentTheme, setCurrentTheme] = useState<string>(() => {
    try {
      return localStorage.getItem('typeblitz_theme') || DEFAULT_THEME;
    } catch {
      return DEFAULT_THEME;
    }
  });

  // Smooth caret via direct DOM manipulation
  const typingAreaRef = useRef<HTMLDivElement>(null);
  const wordsInnerRef = useRef<HTMLDivElement>(null);
  const caretRef = useRef<HTMLDivElement>(null);
  const scrollOffsetRef = useRef(0);

  // Particle system refs
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animFrameRef = useRef<number>(0);
  const currentWpmRef = useRef(0);
  const lastKeystrokeRef = useRef(0);

  const { user } = useAuth();
  const { path, search } = useLocation();
  const activeView = viewForPath(path);
  const setActiveView = useCallback((v: Exclude<View, 'content'>) => navigate(v === 'test' ? '/' : `/${v}`), []);
  const activeDrill = activeView === 'test' ? getDrill(search.get('drill')) : undefined;

  // Let mode pages (which avoid importing Firebase) see who is signed in
  useEffect(() => {
    publishAuth(user ? { name: user.displayName || 'Typist', getToken: () => user.getIdToken() } : null);
  }, [user]);

  // Keep <title>, description, canonical and robots in step with the URL
  useEffect(() => {
    const meta = getRouteMeta(path);
    document.title = fullTitle(meta);
    setHeadTag('meta[name="description"]', () => Object.assign(document.createElement('meta'), { name: 'description' }), 'content', meta.description);
    setHeadTag('link[rel="canonical"]', () => Object.assign(document.createElement('link'), { rel: 'canonical' }), 'href', `${SITE}${path === '/' ? '/' : path}`);
    setHeadTag('meta[name="robots"]', () => Object.assign(document.createElement('meta'), { name: 'robots' }), 'content', meta.noindex ? 'noindex, follow' : 'index, follow');
  }, [path]);
  const [showNotifications, setShowNotifications] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean | null>(null);
  const [capsLockOn, setCapsLockOn] = useState(false);

  // First-visit onboarding tooltip for theme & sound
  const [showOnboardingTip, setShowOnboardingTip] = useState(() => {
    try {
      return localStorage.getItem('typeblitz_guide_seen') !== 'true';
    } catch {
      return false;
    }
  });

  const dismissOnboardingTip = useCallback(() => {
    setShowOnboardingTip(false);
    try {
      localStorage.setItem('typeblitz_guide_seen', 'true');
    } catch {
      // ignore
    }
  }, []);

  // Initialize theme
  const currentThemeRef = useRef(currentTheme);
  useEffect(() => {
    currentThemeRef.current = currentTheme;
    applyTheme(currentTheme);
  }, [currentTheme]);

  const handleSelectTheme = (themeId: string) => {
    setCurrentTheme(themeId);
    applyTheme(themeId);
    dismissOnboardingTip();
  };



  // --- Start / Reset Test Helper ---
  const startTestWith = useCallback((
    targetMode: TypingMode = mode,
    targetTime: number = selectedTime,
    targetPunct: boolean = includePunctuation,
    targetNums: boolean = includeNumbers
  ) => {
    let newWords: string[] = [];
    if (targetMode === 'words') {
      const wordCount = targetTime * WORDS_PER_SECOND;
      newWords = activeDrill
        ? generateDrillWords(activeDrill, wordCount)
        : generateWords(wordCount, { punctuation: targetPunct, numbers: targetNums });
    } else if (targetMode === 'zen') {
      newWords = generateWords(120, { punctuation: targetPunct, numbers: targetNums });
    } else {
      newWords = getRandomCodeWords(targetMode);
    }

    setWords(newWords);
    setHistory([]);
    setCurrentWord('');
    setActiveWordIndex(0);
    setStatus('idle');
    setStartTime(null);
    setTimeLeft(targetTime);
    setZenElapsed(0);
    setErrors(0);
    setWpm(0);
    setRawWpm(0);
    setAccuracy(100);
    setConsistency(100);
    setSaveSuccess(null);
    setIsSaving(false);
    setSuddenDeathFailed(null);
    setHeatmapAnalytics(null);

    cadenceTrackerRef.current.reset();
    scrollOffsetRef.current = 0;
    currentWpmRef.current = 0;
    particlesRef.current = [];

    if (wordsInnerRef.current) {
      wordsInnerRef.current.style.transform = 'translate3d(0,0,0)';
    }
  }, [mode, selectedTime, includePunctuation, includeNumbers, activeDrill]);

  // Starting or leaving a drill (/?drill=slug) swaps in a fresh word list
  const drillSlug = activeDrill?.slug ?? null;
  const prevDrillSlug = useRef<string | null>(null);
  useEffect(() => {
    if (drillSlug === prevDrillSlug.current) return;
    prevDrillSlug.current = drillSlug;
    setMode('words');
    startTestWith('words', selectedTime, includePunctuation, includeNumbers);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drillSlug, startTestWith]);

  const startNewTest = useCallback(() => {
    startTestWith(mode, selectedTime, includePunctuation, includeNumbers);
  }, [startTestWith, mode, selectedTime, includePunctuation, includeNumbers]);

  // --- Save to API & PB ---
  const saveTypingResult = useCallback(async (finalWpm: number, finalAcc: number, timeTaken: number, wordCount: number) => {
    // Save personal best locally
    savePersonalBest({
      wpm: finalWpm,
      accuracy: finalAcc,
      mode,
      duration: selectedTime,
      date: new Date().toISOString()
    });

    if (!user) return;
    setIsSaving(true);
    setSaveSuccess(null);
    try {
      const token = await user.getIdToken(true);
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/results`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ wpm: finalWpm, accuracy: finalAcc, wordCount, timeTakenMs: timeTaken })
      });
      setSaveSuccess(res.ok);
      if (!res.ok) console.error("Failed to save result", await res.text());
    } catch (err) {
      console.error("Network error saving result", err);
      setSaveSuccess(false);
    } finally {
      setIsSaving(false);
    }
  }, [user, mode, selectedTime]);

  const finishTest = useCallback((currentStartTime: number, finalHist: string[], currentErr: number, failureReason?: string) => {
    setStatus('finished');
    const endTime = Date.now();
    const timeTaken = endTime - currentStartTime;
    const isFailed = Boolean(failureReason);

    let totalTyped = 0;
    finalHist.forEach((word) => {
      totalTyped += word.length + 1;
    });

    const stats = calculateWPM(totalTyped, currentErr, currentStartTime, endTime);
    setWpm(stats.wpm);
    setRawWpm(stats.rawWpm);
    setAccuracy(stats.accuracy);
    const cons = cadenceTrackerRef.current.getConsistency(currentStartTime, endTime);
    setConsistency(cons);

    if (isFailed) {
      setSuddenDeathFailed(failureReason || 'Sudden Death failed');
    } else {
      setSuddenDeathFailed(null);
      saveTypingResult(stats.wpm, stats.accuracy, timeTaken, finalHist.length);
    }

    // Capture post-test keyboard cadence analytics
    const analytics = cadenceTrackerRef.current.getAnalytics();
    setHeatmapAnalytics(analytics);
  }, [saveTypingResult]);

  // --- Smooth caret positioning via rAF ---
  const updateCaretPosition = useCallback(() => {
    if (!wordsInnerRef.current || !caretRef.current) return;

    const inner = wordsInnerRef.current;
    const caret = caretRef.current;
    const activeWordEl = inner.querySelector(`.word[data-index="${activeWordIndex}"]`);
    if (!activeWordEl) return;

    const letterEls = activeWordEl.querySelectorAll('.letter, .space');
    const inputLength = currentWord.length;

    let targetEl: Element | undefined;
    if (letterEls.length > 0) {
      if (inputLength === 0) {
        targetEl = letterEls[0];
      } else if (inputLength < letterEls.length) {
        targetEl = letterEls[inputLength];
      } else {
        targetEl = letterEls[letterEls.length - 1];
      }
    }

    if (targetEl) {
      const innerRect = inner.getBoundingClientRect();
      const rect = targetEl.getBoundingClientRect();
      let left = rect.left - innerRect.left;
      const top = rect.top - innerRect.top;
      if (inputLength >= letterEls.length && inputLength > 0) {
        left += rect.width;
      }
      caret.style.transform = `translate3d(${left}px, ${top}px, 0)`;

      // Line scroll
      const firstWord = inner.querySelector('.word');
      if (firstWord) {
        const lineHeight = firstWord.getBoundingClientRect().height;
        const activeLine = Math.round(top / lineHeight);
        const targetScroll = Math.max(0, activeLine) * lineHeight;
        if (Math.abs(targetScroll - scrollOffsetRef.current) > 1) {
          scrollOffsetRef.current = targetScroll;
          inner.style.transform = `translate3d(0, -${targetScroll}px, 0)`;
        }
      }
    }
  }, [activeWordIndex, currentWord]);

  useEffect(() => {
    requestAnimationFrame(updateCaretPosition);
  }, [updateCaretPosition]);

  // --- Stats helper ---
  const fetchDynamicStats = useCallback((currentStart: number, currentHist: string[], currentInput: string, currentErr: number) => {
    let totalTyped = 0;
    currentHist.forEach((word) => {
      totalTyped += word.length + 1;
    });
    totalTyped += currentInput.length;
    return calculateWPM(totalTyped, currentErr, currentStart, Date.now());
  }, []);

  // --- Countdown timer & Ghost Racer updates ---
  useEffect(() => {
    let interval: number;
    if (status === 'typing' && startTime) {
      interval = setInterval(() => {
        const now = Date.now();
        const elapsed = (now - startTime) / 1000;

        if (mode === 'zen') {
          setZenElapsed(Math.floor(elapsed));
        } else {
          const remaining = selectedTime - Math.floor(elapsed);
          if (remaining <= 0) {
            setTimeLeft(0);
            const finalHist = [...history];
            if (currentWord.length > 0) finalHist.push(currentWord);
            finishTest(startTime, finalHist, errors);
            clearInterval(interval);
            return;
          } else {
            setTimeLeft(remaining);
          }
        }

      }, 100);
    }
    return () => clearInterval(interval);
  }, [status, startTime, selectedTime, history, currentWord, errors, finishTest, mode]);

  // --- Keyboard handler with Tactile Audio & Sudden Death ---
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Detect caps lock
    if (e.getModifierState) {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }

    if (activeView !== 'test') {
      if (e.key === 'Escape' && activeView !== 'content') {
        e.preventDefault();
        setActiveView('test');
      }
      return;
    }
    if (status === 'finished') {
      if (e.key === 'Tab') { e.preventDefault(); startNewTest(); }
      return;
    }
    if (e.key === 'Tab') { e.preventDefault(); startNewTest(); return; }

    // End Zen Mode session early with Shift+Enter
    if (mode === 'zen' && e.key === 'Enter' && e.shiftKey) {
      e.preventDefault();
      if (status === 'typing' && startTime) {
        const finalHist = [...history];
        if (currentWord.length > 0) finalHist.push(currentWord);
        finishTest(startTime, finalHist, errors);
      }
      return;
    }

    if (e.key.length !== 1 && e.key !== 'Backspace') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();

    lastKeystrokeRef.current = Date.now();

    let currentStartTime = startTime;
    if (status === 'idle') {
      setStatus('typing');
      currentStartTime = Date.now();
      setStartTime(currentStartTime);
    }

    // Sudden Death Rule: No backspacing allowed
    if (e.key === 'Backspace') {
      if (suddenDeath) {
        soundEngine.playKey('Backspace', true);
        cadenceTrackerRef.current.recordKeystroke('Backspace', true);
        finishTest(currentStartTime || Date.now(), [...history, currentWord], errors + 1, "Sudden Death failed: Backspacing is prohibited!");
        return;
      }

      soundEngine.playKey('Backspace', false);
      if (currentWord.length > 0) {
        setCurrentWord(prev => prev.slice(0, -1));
      } else if (activeWordIndex > 0) {
        const prevWordIndex = activeWordIndex - 1;
        const previousTypedWord = history[prevWordIndex];
        const newHistory = [...history];
        newHistory.pop();
        setHistory(newHistory);
        setCurrentWord(previousTypedWord);
        setActiveWordIndex(prevWordIndex);
      }
      return;
    }

    let newErrors = errors;

    if (e.key === ' ') {
      if (currentWord.length === 0) return;
      const isWordError = currentWord !== words[activeWordIndex];

      if (isWordError) {
        soundEngine.playKey(' ', true);
        cadenceTrackerRef.current.recordKeystroke(' ', true);
        if (suddenDeath) {
          finishTest(currentStartTime || Date.now(), [...history, currentWord], errors + 1, `Sudden Death failed on word "${currentWord}"`);
          return;
        }
        newErrors++;
        setErrors(newErrors);
      } else {
        soundEngine.playKey(' ', false);
        cadenceTrackerRef.current.recordKeystroke(' ', false);
      }

      setHistory(prev => [...prev, currentWord]);
      setCurrentWord('');
      setActiveWordIndex(prev => prev + 1);

      if (activeWordIndex === words.length - 1) {
        finishTest(currentStartTime || Date.now(), [...history, currentWord], newErrors);
      }
      return;
    }

    // Character keypress
    const expectedChar = words[activeWordIndex]?.[currentWord.length];
    const isCharError = e.key !== expectedChar;

    if (isCharError) {
      soundEngine.playKey(e.key, true);
      cadenceTrackerRef.current.recordKeystroke(e.key, true);

      if (suddenDeath) {
        finishTest(
          currentStartTime || Date.now(),
          [...history, currentWord + e.key],
          errors + 1,
          `Sudden Death failed on key '${e.key}' (expected '${expectedChar || 'space'}')`
        );
        return;
      }
      newErrors++;
      setErrors(newErrors);
    } else {
      soundEngine.playKey(e.key, false);
      cadenceTrackerRef.current.recordKeystroke(e.key, false);
    }

    if (currentWord.length >= (words[activeWordIndex]?.length || 0) + 10) return;
    setCurrentWord(prev => prev + e.key);
  }, [
    status, words, startNewTest, currentWord, history, activeWordIndex, errors,
    startTime, activeView, finishTest, suddenDeath, mode, setActiveView
  ]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // --- Live dynamic WPM updates ---
  useEffect(() => {
    let interval: number;
    if (status === 'typing' && startTime) {
      interval = setInterval(() => {
        const stats = fetchDynamicStats(startTime, history, currentWord, errors);
        setWpm(stats.wpm);
        setAccuracy(stats.accuracy);
        currentWpmRef.current = stats.wpm;
      }, 500);
    }
    return () => clearInterval(interval);
  }, [status, startTime, currentWord, history, errors, fetchDynamicStats]);

  // --- Canvas Particle system ---
  const showCanvas = activeView === 'test' && status !== 'finished';
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      w = canvas.offsetWidth;
      h = canvas.offsetHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const spawnParticle = (side: 'left' | 'right') => {
      const fromRight = side === 'right';
      particlesRef.current.push({
        x: fromRight ? w * 0.95 + Math.random() * w * 0.05 : Math.random() * w * 0.05,
        y: h * 0.2 + Math.random() * h * 0.6,
        vx: fromRight ? -(1.5 + Math.random() * 3) : (1.5 + Math.random() * 3),
        vy: (Math.random() - 0.5) * 0.6,
        life: 0,
        maxLife: 35 + Math.random() * 25,
        size: 1 + Math.random() * 1.5,
        opacity: 0.25 + Math.random() * 0.35,
      });
    };

    let lastSpawn = 0;
    const animate = (time: number) => {
      ctx.clearRect(0, 0, w, h);

      const wpmNow = currentWpmRef.current;
      const timeSinceKey = Date.now() - lastKeystrokeRef.current;
      const activity = timeSinceKey < 500 ? 1 : Math.max(0, 1 - (timeSinceKey - 500) / 800);
      const spawnRate = activity > 0.05 ? Math.min(wpmNow / 12, 10) * activity : 0;

      if (spawnRate > 0 && time - lastSpawn > 1000 / Math.max(spawnRate, 1)) {
        spawnParticle('right');
        spawnParticle('left');
        lastSpawn = time;
      }

      const particles = particlesRef.current;
      const accentRgb = hexToRgb((THEMES[currentThemeRef.current] || THEMES[DEFAULT_THEME]).accent);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life++;
        const speedMult = 1 + wpmNow / 60;
        p.x += p.vx * speedMult;
        p.y += p.vy;

        const lifeRatio = p.life / p.maxLife;
        const fadeIn = Math.min(p.life / 5, 1);
        const fadeOut = 1 - lifeRatio;
        const alpha = p.opacity * fadeIn * fadeOut * activity;

        if (p.life >= p.maxLife || alpha < 0.005 || p.x < -20 || p.x > w + 20) {
          particles.splice(i, 1);
          continue;
        }

        const streakLen = p.size * 4 * speedMult;
        const tailX = p.vx < 0 ? p.x + streakLen : p.x - streakLen;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(tailX, p.y);
        const isGta = currentThemeRef.current === 'gta-6';
        const strokeColor = isGta
          ? (i % 2 === 0 ? `rgba(255, 42, 133, ${alpha})` : `rgba(0, 240, 255, ${alpha})`)
          : `rgba(${accentRgb}, ${alpha})`;
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = p.size;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      animFrameRef.current = requestAnimationFrame(animate);
    };

    animFrameRef.current = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [showCanvas]);

  const handleTimeSelect = (time: number) => {
    if (time === selectedTime) return;
    setSelectedTime(time);
    startTestWith(mode, time, includePunctuation, includeNumbers);
  };

  const handleModeSelect = (newMode: TypingMode) => {
    if (newMode === mode && !activeDrill) return;
    if (activeDrill) navigate('/', { replace: true });
    setMode(newMode);
    startTestWith(newMode, selectedTime, includePunctuation, includeNumbers);
  };

  const selectedTimeIndex = TIME_OPTIONS.indexOf(selectedTime as typeof TIME_OPTIONS[number]);
  const isFocused = status === 'typing';

  // --- Render words ---
  const renderWords = () => {
    return words.map((word, wIdx) => {
      let typedWord = "";
      if (wIdx < activeWordIndex) typedWord = history[wIdx];
      else if (wIdx === activeWordIndex) typedWord = currentWord;

      const isCurrent = wIdx === activeWordIndex;
      const isTyped = wIdx < activeWordIndex;
      const characters = word.split('');
      const lettersToRender = Math.max(characters.length, typedWord.length);
      let wordClass = "word";
      if (isTyped && typedWord !== word) wordClass += " error-underline";

      return (
        <span key={wIdx} data-index={wIdx} className={wordClass}>
          {Array.from({ length: lettersToRender }).map((_, cIdx) => {
            const char = characters[cIdx] || '';
            const typedChar = typedWord[cIdx];
            let charClass = "letter";
            let displayChar = char;
            if (isTyped || isCurrent) {
              if (cIdx >= characters.length) { charClass += " extra"; displayChar = typedChar; }
              else if (typedChar === undefined) { /* untyped */ }
              else if (typedChar === char) { charClass += " correct"; }
              else { charClass += " incorrect"; }
            }
            return (<span key={`${wIdx}-${cIdx}`} className={charClass}>{displayChar}</span>);
          })}
          {wIdx !== words.length - 1 && (
            <span className={`space ${isTyped ? 'correct' : ''}`}>&nbsp;</span>
          )}
        </span>
      );
    });
  };

  return (
    <>
      {/* GTA VI Neon Theme Ambient & Animations (outside transformed container) */}
      <GtaViceAnimation active={currentTheme === 'gta-6'} isTyping={status === 'typing'} />

      <div className={`typeblitz-container fade-in ${isFocused ? 'focused' : ''}`}>
        {/* Header */}
      <header className={`header ${isFocused ? 'header-hidden' : ''}`}>
        <div className="header-left">
          <div className="logo" onClick={() => { setActiveView('test'); startNewTest(); }} style={{ cursor: 'pointer' }}>
            <span>type</span>blitz
            {currentTheme === 'gta-6' && <span className="logo-gta-badge">VI</span>}
          </div>

          <nav className="header-nav-tabs">
            <Link
              href="/"
              className={`nav-tab-btn ${activeView === 'test' ? 'active' : ''}`}
              title="Typing Test"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01M8 16h8" />
              </svg>
              <span>Test</span>
            </Link>
            <Link
              href="/multiplayer"
              className={`nav-tab-btn ${path.startsWith('/multiplayer') ? 'active' : ''}`}
              title="Live races"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 22V4" />
                <path d="M4 4h13l-2 4 2 4H4" />
              </svg>
              <span>Race</span>
            </Link>
            <Link
              href="/guides"
              className={`nav-tab-btn ${path.startsWith('/guides') ? 'active' : ''}`}
              title="Typing guides"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H2z" />
                <path d="M22 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z" />
              </svg>
              <span>Guides</span>
            </Link>
            <Link
              href="/modes"
              className={`nav-tab-btn ${['/modes', '/daily', '/text-practice', '/drills'].some((p) => path.startsWith(p)) || path.startsWith('/games') ? 'active' : ''}`}
              title="All modes"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
              </svg>
              <span>Modes</span>
            </Link>
            <Link
              href="/leaderboard"
              className={`nav-tab-btn ${activeView === 'leaderboard' ? 'active' : ''}`}
              title="Global Leaderboard"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/>
                <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/>
                <path d="M4 22h16"/>
                <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/>
                <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/>
                <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>
              </svg>
              <span>Leaderboard</span>
            </Link>
          </nav>
        </div>

        <div className="header-right">
          {/* First-visit onboarding hover guide */}
          {showOnboardingTip && status !== 'typing' && (
            <div className="onboarding-guide-tip fade-in">
              <div className="guide-tip-arrow" />
              <div className="guide-tip-header">
                <span className="guide-tip-spark">✦</span>
                <span className="guide-tip-title">Style & Audio</span>
                <button className="guide-tip-close" onClick={dismissOnboardingTip} title="Dismiss">✕</button>
              </div>
              <p className="guide-tip-text">
                Customize your color theme and mechanical keyboard sounds here anytime!
              </p>
              <button className="guide-tip-btn" onClick={dismissOnboardingTip}>
                Got it
              </button>
            </div>
          )}

          {/* Theme Selector */}
          <ThemeSelector currentTheme={currentTheme} onSelectTheme={handleSelectTheme} />

          {/* Sound Profile Selector */}
          <SoundSelector />

          {/* Notifications */}
          <div className="notification-nav">
            <button className="icon-btn" onClick={() => setShowNotifications(!showNotifications)} title="Notifications">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
              <span className="dot" />
            </button>
            {showNotifications && (
              <div className="notifications-dropdown fade-in">
                <div className="dropdown-header">Notifications</div>
                <div className="notification-item">Welcome to TypeBlitz! Try mechanical switch audio & dark theme styles.</div>
                <div className="notification-item dimmed">Check the new full-page Leaderboards and Account stats.</div>
              </div>
            )}
          </div>

          {/* Account Tab Button */}
          <div className="auth-controls">
            {user ? (
              <button
                className={`icon-btn user-nav-tab-btn ${activeView === 'account' ? 'active' : ''}`}
                onClick={() => setActiveView(activeView === 'account' ? 'test' : 'account')}
                title="Account & Stats"
              >
                {user.photoURL ? (
                  <img src={user.photoURL} alt="Avatar" className="user-avatar-mini" />
                ) : (
                  <span className="user-initial-mini">{(user.displayName || user.email || 'U').slice(0, 1).toUpperCase()}</span>
                )}
                <span className="user-name-text">{user.displayName || 'Account'}</span>
              </button>
            ) : (
              <button
                className={`auth-btn ${activeView === 'account' ? 'active' : ''}`}
                onClick={() => setActiveView('account')}
              >
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                  <polyline points="10 17 15 12 10 7" />
                  <line x1="15" y1="12" x2="3" y2="12" />
                </svg>
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {activeView === 'test' && (
        <>
          {/* Modes Bar & Sudden Death toggle */}
          <div className={`modes-bar-wrapper ${isFocused ? 'header-hidden' : ''}`}>
            {activeDrill && (
              <div className="drill-banner">
                <span className="drill-banner-label">Drill</span>
                <Link href={`/drills/${activeDrill.slug}`}>{activeDrill.title}</Link>
                <span className="drill-banner-target">{activeDrill.target}</span>
                <Link href="/" className="drill-banner-exit">exit drill ✕</Link>
              </div>
            )}
            <div className="modes-group">
              <button
                className={`mode-btn ${mode === 'words' ? 'active' : ''}`}
                onClick={() => handleModeSelect('words')}
              >
                words
              </button>
              <button
                className={`mode-btn ${mode === 'javascript' ? 'active' : ''}`}
                onClick={() => handleModeSelect('javascript')}
              >
                javascript
              </button>
              <button
                className={`mode-btn ${mode === 'python' ? 'active' : ''}`}
                onClick={() => handleModeSelect('python')}
              >
                python
              </button>
              <button
                className={`mode-btn ${mode === 'json' ? 'active' : ''}`}
                onClick={() => handleModeSelect('json')}
              >
                json
              </button>
              <button
                className={`mode-btn ${mode === 'sql' ? 'active' : ''}`}
                onClick={() => handleModeSelect('sql')}
              >
                sql
              </button>
              <button
                className={`mode-btn ${mode === 'zen' ? 'active' : ''}`}
                onClick={() => handleModeSelect('zen')}
              >
                zen mode
              </button>
              <button
                className={`sudden-death-btn ${suddenDeath ? 'active' : ''}`}
                onClick={() => setSuddenDeath(!suddenDeath)}
                title="Sudden Death: 1 mistake or backspace = instant failure!"
              >
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="15" y1="9" x2="9" y2="15" />
                  <line x1="9" y1="9" x2="15" y2="15" />
                </svg>
                <span>Sudden Death</span>
              </button>
            </div>

            {/* Sub-config bar for punctuation/numbers in word mode */}
            {mode === 'words' && (
              <div className="config-bar">
                <div className="config-group">
                  <button 
                    className={`config-btn ${!includePunctuation && !includeNumbers ? 'active' : ''}`}
                    onClick={() => {
                      setIncludePunctuation(false);
                      setIncludeNumbers(false);
                      startTestWith(mode, selectedTime, false, false);
                    }}
                  >
                    lowercase
                  </button>
                  <button 
                    className={`config-btn ${includePunctuation ? 'active' : ''}`}
                    onClick={() => {
                      const next = !includePunctuation;
                      setIncludePunctuation(next);
                      startTestWith(mode, selectedTime, next, includeNumbers);
                    }}
                  >
                    punctuation
                  </button>
                  <button 
                    className={`config-btn ${includeNumbers ? 'active' : ''}`}
                    onClick={() => {
                      const next = !includeNumbers;
                      setIncludeNumbers(next);
                      startTestWith(mode, selectedTime, includePunctuation, next);
                    }}
                  >
                    numbers
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Time selector / Timer HUD Slot (constant height to ensure ZERO vertical jump) */}
          <div className="test-hud-slot">
            {status === 'idle' && mode !== 'zen' && (
              <div className="time-selector fade-in">
                <div className="time-roller">
                  <div className="time-roller-mask" />
                  <div
                    className="time-roller-track"
                    style={{ transform: `translateY(-${selectedTimeIndex * 2.2}rem)` }}
                  >
                    {TIME_OPTIONS.map(t => (
                      <div key={t} className={`time-roller-item ${selectedTime === t ? 'active' : ''}`}>
                        {t}s
                      </div>
                    ))}
                  </div>
                </div>
                <div className="time-dots">
                  {TIME_OPTIONS.map(t => (
                    <button
                      key={t}
                      className={`time-dot ${selectedTime === t ? 'active' : ''}`}
                      onClick={() => handleTimeSelect(t)}
                      title={`${t} seconds`}
                    />
                  ))}
                </div>
              </div>
            )}

            {status === 'typing' && mode !== 'zen' && (
              <div className="timer-display fade-in">{timeLeft}</div>
            )}

            {status === 'typing' && mode === 'zen' && (
              <div className="zen-hud fade-in">
                <span className="zen-badge">Zen Session: {zenElapsed}s</span>
                <button
                  className="zen-finish-btn"
                  onClick={() => {
                    const finalHist = [...history];
                    if (currentWord.length > 0) finalHist.push(currentWord);
                    finishTest(startTime || Date.now(), finalHist, errors);
                  }}
                >
                  End Session (Shift+Enter)
                </button>
              </div>
            )}
          </div>

          {/* Sudden Death Failure Notice */}
          {status === 'finished' && suddenDeathFailed && (
            <div className="sudden-death-fail-banner fade-in">
              {suddenDeathFailed}
            </div>
          )}

          {/* Main Stats Output */}
          {status === 'finished' && (
            <Stats
              wpm={wpm}
              rawWpm={rawWpm}
              accuracy={accuracy}
              consistency={consistency}
              visible={true}
              isFailed={Boolean(suddenDeathFailed)}
            />
          )}

          {/* Post-Test Key Burst Heatmap */}
          {status === 'finished' && heatmapAnalytics && (
            <KeyHeatmap analytics={heatmapAnalytics} />
          )}

          {/* Typing Area */}
          {status !== 'finished' && (
            <div className="typing-layout">
              <div className="typing-area-wrapper">
                <canvas ref={canvasRef} className="particle-canvas" />
                {capsLockOn && status === 'typing' && (
                  <div className="capslock-indicator">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 2L3 14h6v6h6v-6h6L12 2z" />
                    </svg>
                    CAPS LOCK ACTIVE
                  </div>
                )}
                <div className="typing-area" ref={typingAreaRef}>
                  <div className="words-inner" ref={wordsInnerRef}>
                    <div ref={caretRef} className={`caret ${status === 'typing' ? 'typing' : ''}`} />
                    {renderWords()}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Post-test feedback & restart */}
          {status === 'finished' && (
            <div className="restart-hint fade-in">
              {user && (
                <div className={`save-status ${isSaving ? 'saving' : saveSuccess ? 'success' : 'error'}`}>
                  {isSaving && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                      <span className="server-pulse-dot" style={{ width: '6px', height: '6px' }} />
                      Saving to cloud (connecting to server)...
                    </span>
                  )}
                  {!isSaving && saveSuccess === true && 'Stats saved to your profile!'}
                  {!isSaving && saveSuccess === false && 'Failed to save stats.'}
                </div>
              )}
              {!user && (
                <div className="save-status hint">Sign in to save your typing stats to the global leaderboard.</div>
              )}
            </div>
          )}
        </>
      )}

      {/* Full-page Leaderboard Tab */}
      {activeView === 'leaderboard' && (
        <>
          <Leaderboard onBack={() => setActiveView('test')} />
        </>
      )}

      {/* Full-page Account Tab */}
      {activeView === 'account' && (
        <>
          <Profile onBack={() => setActiveView('test')} />
        </>
      )}

      {activeView === 'content' && <ContentRoute key={path} path={path} />}

      {/* Small subtle restart instruction positioned just above footer links */}
      {activeView === 'test' && (
        <div className={`restart-hint-bottom ${isFocused ? 'hint-dimmed' : ''}`}>
          press <kbd>tab</kbd> to restart at any time
        </div>
      )}

      {activeView === 'test' && (
        <div className={isFocused ? 'header-hidden' : ''}>
          <HomeContent />
        </div>
      )}

      {/* Footer */}
      <footer className={`footer ${isFocused ? 'header-hidden' : ''}`}>
        <div className="footer-links">
          <a href="https://github.com/abdullah-netiz/typeblitz" target="_blank" rel="noopener noreferrer"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg> GitHub</a>
          <a href="https://www.patreon.com/cw/typeblitz" target="_blank" rel="noopener noreferrer" className="patreon"><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M0 .48v23.04h4.22V.48zm15.385 0c-4.764 0-8.641 3.88-8.641 8.65 0 4.755 3.877 8.623 8.641 8.623 4.75 0 8.615-3.868 8.615-8.623 0-4.77-3.865-8.65-8.615-8.65z"/></svg> Support</a>
        </div>
        <div className="footer-info">
          <Link href="/modes">Modes</Link>
          <Link href="/multiplayer">Live races</Link>
          <Link href="/daily">Daily Challenge</Link>
          <Link href="/guides">Guides</Link>
          <Link href="/drills">Drills</Link>
          <Link href="/tools/wpm-calculator">WPM calculator</Link>
          <Link href="/glossary">Glossary</Link>
          <Link href="/faq">FAQ</Link>
          <Link href="/about">About</Link>
          <Link href="/updates">Updates</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/security">Security</Link>
          <Link href="/contact">Contact</Link>
          <span className="version">v2.0.0</span>
        </div>
      </footer>
    </div>
  </>
  );
}

export default App;
