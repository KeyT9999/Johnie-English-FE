import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Flame,
  HelpCircle,
  Keyboard,
  Pause,
  Play,
  Rocket,
  RotateCcw,
  ShieldAlert,
  Snowflake,
  Sparkles,
  Trophy,
  Volume2,
  Zap,
} from 'lucide-react';
import type { SrsRating, VocabWord } from '../types/vocab';
import { retroSfx } from '../utils/retroSfx';
import { PixelAstroCarrotDuo, PixelAstronaut, PixelCarrot } from './PixelArtwork';
import { PixelCarrotRocket, PixelHeart } from './PixelGameSprites';

interface AstroMeteorGameProps {
  words: VocabWord[];
  speak: (text: string) => void;
  onRecordSrs: (wordId: string, rating: SrsRating) => void;
}

type MeteorControlMode = 'reflex' | 'typing';
type MeteorSpeed = 'easy' | 'normal' | 'hard';
type GamePhase = 'ready' | 'playing' | 'paused' | 'ended';

interface ActiveMeteor {
  uid: string;
  word: VocabWord;
  x: number;
  y: number;
  vy: number;
  vx: number;
  wobblePhase: number;
}

interface LaserEffect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  life: number;
  maxLife: number;
}

interface PixelParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

interface CanvasPopup {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface StarDot {
  x: number;
  y: number;
  size: number;
  speed: number;
  alpha: number;
}

const SPEED_CONFIG: Record<
  MeteorSpeed,
  { label: string; baseVy: number; spawnMs: number; maxActive: number }
> = {
  easy: { label: 'Dễ · Chậm', baseVy: 28, spawnMs: 3100, maxActive: 3 },
  normal: { label: 'Vừa · Chuẩn', baseVy: 44, spawnMs: 2450, maxActive: 4 },
  hard: { label: 'Khó · Vũ trụ', baseVy: 64, spawnMs: 1900, maxActive: 5 },
};

function shuffle<T>(arr: T[]): T[] {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const w of words) {
    const test = current ? `${current} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = w;
      if (lines.length === 2) break;
    } else {
      current = test;
    }
  }
  if (current && lines.length < 2) lines.push(current);
  if (lines.length === 2 && lines.join(' ').length < text.length) {
    lines[1] = `${lines[1].slice(0, Math.max(4, lines[1].length - 2))}…`;
  }
  return lines;
}

export const AstroMeteorGame: React.FC<AstroMeteorGameProps> = ({
  words,
  speak,
  onRecordSrs,
}) => {
  const [controlMode, setControlMode] = useState<MeteorControlMode>('reflex');
  const [speed, setSpeed] = useState<MeteorSpeed>('normal');
  const [phase, setPhase] = useState<GamePhase>('ready');

  // HUD state (only updated on discrete game events, NOT 60fps!)
  const [lives, setLives] = useState(3);
  const [score, setScore] = useState(0);
  const [destroyedCount, setDestroyedCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [wrongClicks, setWrongClicks] = useState(0);
  const [freezeRemainingSec, setFreezeRemainingSec] = useState(0);
  const [showCarrotBeam, setShowCarrotBeam] = useState(false);
  const [shieldBanner, setShieldBanner] = useState<VocabWord | null>(null);
  const [missedWords, setMissedWords] = useState<VocabWord[]>([]);
  const [turretMood, setTurretMood] = useState<'happy' | 'focused' | 'celebrate' | 'curious'>('focused');
  const [shakeStage, setShakeStage] = useState(false);

  // Reflex mode locked target & choices
  const [lockedTarget, setLockedTarget] = useState<{ uid: string; word: VocabWord } | null>(null);
  const [wrongOptId, setWrongOptId] = useState<string | null>(null);

  // Typing mode state
  const [typedInput, setTypedInput] = useState('');
  const [typingHint, setTypingHint] = useState<string | null>(null);
  const typingInputRef = useRef<HTMLInputElement | null>(null);

  // Mutable 60fps canvas engine refs
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const meteorsRef = useRef<ActiveMeteor[]>([]);
  const lasersRef = useRef<LaserEffect[]>([]);
  const particlesRef = useRef<PixelParticle[]>([]);
  const popupsRef = useRef<CanvasPopup[]>([]);
  const starsRef = useRef<StarDot[]>([]);
  const wordQueueRef = useRef<VocabWord[]>([]);
  const lastSpawnAtRef = useRef<number>(0);
  const freezeUntilRef = useRef<number>(0);
  const shieldPauseUntilRef = useRef<number>(0);
  const livesRef = useRef<number>(3);
  const comboRef = useRef<number>(0);
  const scoreRef = useRef<number>(0);
  const destroyedRef = useRef<number>(0);
  const typedRef = useRef<string>('');
  const lockedUidRef = useRef<string | null>(null);
  const timersRef = useRef<number[]>([]);
  const speakRef = useRef(speak);
  const recordSrsRef = useRef(onRecordSrs);

  useEffect(() => {
    speakRef.current = speak;
  }, [speak]);

  useEffect(() => {
    recordSrsRef.current = onRecordSrs;
  }, [onRecordSrs]);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => clearAllTimers, [clearAllTimers]);

  useEffect(() => {
    typedRef.current = typedInput;
  }, [typedInput]);

  // Refill word queue with shuffled deck
  const pullNextWord = useCallback((): VocabWord => {
    if (wordQueueRef.current.length === 0) {
      wordQueueRef.current = shuffle(words);
    }
    return wordQueueRef.current.shift()!;
  }, [words]);

  const syncLockedTarget = useCallback(() => {
    const active = meteorsRef.current;
    if (active.length === 0) {
      if (lockedUidRef.current !== null) {
        lockedUidRef.current = null;
        setLockedTarget(null);
      }
      return;
    }
    // Lock onto the lowest meteor (highest y = most urgent!)
    let lowest = active[0];
    for (let i = 1; i < active.length; i++) {
      if (active[i].y > lowest.y) lowest = active[i];
    }
    if (lockedUidRef.current !== lowest.uid) {
      lockedUidRef.current = lowest.uid;
      setLockedTarget({ uid: lowest.uid, word: lowest.word });
      setWrongOptId(null);
      setTypingHint(null);
    }
  }, []);

  const spawnMeteor = useCallback(
    (canvasWidth: number) => {
      const cfg = SPEED_CONFIG[speed];
      if (meteorsRef.current.length >= cfg.maxActive) return;

      const word = pullNextWord();
      const pad = Math.min(115, canvasWidth * 0.2);
      // Try picking an x coordinate not overlapping current top meteors
      let chosenX = pad + Math.random() * Math.max(40, canvasWidth - pad * 2);
      for (let attempt = 0; attempt < 6; attempt++) {
        const candidate = pad + Math.random() * Math.max(40, canvasWidth - pad * 2);
        const tooClose = meteorsRef.current.some(
          (m) => m.y < 130 && Math.abs(m.x - candidate) < 150
        );
        if (!tooClose) {
          chosenX = candidate;
          break;
        }
      }

      const waveBoost = 1 + Math.min(0.65, destroyedRef.current * 0.025);
      meteorsRef.current.push({
        uid: `m_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        word,
        x: chosenX,
        y: -26,
        vy: cfg.baseVy * waveBoost * (0.9 + Math.random() * 0.2),
        vx: (Math.random() - 0.5) * 14,
        wobblePhase: Math.random() * Math.PI * 2,
      });

      syncLockedTarget();
    },
    [speed, pullNextWord, syncLockedTarget]
  );

  const destroyMeteor = useCallback(
    (target: ActiveMeteor, usedHint = false) => {
      const canvas = canvasRef.current;
      const w = canvas ? canvas.clientWidth : 800;
      const h = canvas ? canvas.clientHeight : 420;

      // Remove meteor
      meteorsRef.current = meteorsRef.current.filter((m) => m.uid !== target.uid);

      // Spawn laser from Astronaut turret to meteor
      const isFrozen = Date.now() < freezeUntilRef.current;
      lasersRef.current.push({
        x1: w / 2,
        y1: h - 54,
        x2: target.x,
        y2: target.y,
        color: isFrozen ? '#38BDF8' : '#FFE566',
        life: 0.24,
        maxLife: 0.24,
      });

      // Spawn 18 crisp pixel explosion particles
      const palette = ['#FFE566', '#FF9F1C', '#FB7185', '#38BDF8', '#FFFFFF'];
      for (let i = 0; i < 18; i++) {
        const angle = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.3;
        const spd = 65 + Math.random() * 140;
        particlesRef.current.push({
          x: target.x,
          y: target.y,
          vx: Math.cos(angle) * spd,
          vy: Math.sin(angle) * spd,
          size: Math.random() > 0.4 ? 6 : 4,
          color: palette[i % palette.length],
          life: 0.55 + Math.random() * 0.25,
          maxLife: 0.8,
        });
      }

      const nextCombo = comboRef.current + 1;
      comboRef.current = nextCombo;
      setCombo(nextCombo);
      setMaxCombo((prev) => Math.max(prev, nextCombo));

      const multiplier = isFrozen ? 2 : 1;
      const pts = (10 + Math.min(20, nextCombo * 2)) * multiplier;
      scoreRef.current += pts;
      destroyedRef.current += 1;
      setScore(scoreRef.current);
      setDestroyedCount(destroyedRef.current);

      popupsRef.current.push({
        x: target.x,
        y: target.y - 12,
        text:
          nextCombo >= 3
            ? `+${pts} · COMBO ×${nextCombo}!`
            : `${target.word.term.toUpperCase()} +${pts}`,
        color: nextCombo >= 5 ? '#38BDF8' : '#FFE566',
        life: 0.95,
        maxLife: 0.95,
      });

      retroSfx.playLaser();
      scheduleTimeout(() => retroSfx.playExplosion(), 50);
      if (nextCombo >= 3) retroSfx.playCombo(nextCombo);

      // Speak the destroyed word cleanly
      speakRef.current(target.word.term);
      recordSrsRef.current(target.word.id, usedHint ? 'HARD' : 'GOOD');

      setTurretMood('celebrate');
      scheduleTimeout(() => setTurretMood('focused'), 450);

      // Every Combo x5 -> Activate Carrot Freeze Beam (5 seconds!)
      if (nextCombo > 0 && nextCombo % 5 === 0) {
        freezeUntilRef.current = Date.now() + 5000;
        setFreezeRemainingSec(5);
        setShowCarrotBeam(true);
        retroSfx.playFreeze();
        scheduleTimeout(() => setShowCarrotBeam(false), 750);
      }

      // Immediately spawn a replacement if sky is empty so pace stays snappy!
      if (meteorsRef.current.length === 0 && canvas) {
        lastSpawnAtRef.current = Date.now() - SPEED_CONFIG[speed].spawnMs + 450;
      }

      syncLockedTarget();
    },
    [scheduleTimeout, speed, syncLockedTarget]
  );

  const startGame = useCallback(() => {
    if (words.length === 0) return;
    clearAllTimers();
    meteorsRef.current = [];
    lasersRef.current = [];
    particlesRef.current = [];
    popupsRef.current = [];
    wordQueueRef.current = shuffle(words);
    livesRef.current = 3;
    comboRef.current = 0;
    scoreRef.current = 0;
    destroyedRef.current = 0;
    freezeUntilRef.current = 0;
    shieldPauseUntilRef.current = 0;
    lockedUidRef.current = null;
    lastSpawnAtRef.current = 0;

    setLives(3);
    setScore(0);
    setDestroyedCount(0);
    setCombo(0);
    setMaxCombo(0);
    setWrongClicks(0);
    setFreezeRemainingSec(0);
    setShowCarrotBeam(false);
    setShakeStage(false);
    setShieldBanner(null);
    setMissedWords([]);
    setLockedTarget(null);
    setTypedInput('');
    setTypingHint(null);
    setWrongOptId(null);
    setTurretMood('happy');
    setPhase('playing');

    retroSfx.playCombo(2);
    scheduleTimeout(() => {
      if (controlMode === 'typing') typingInputRef.current?.focus();
    }, 80);
  }, [words, controlMode, clearAllTimers, scheduleTimeout]);

  // Build up to 4 distinct reflex choices for the currently locked meteor
  const reflexChoices = useMemo(() => {
    if (!lockedTarget) return [];
    const targetWord = lockedTarget.word;
    const seen = new Set<string>([targetWord.term.trim().toLowerCase()]);
    const distractors: VocabWord[] = [];
    for (const candidate of shuffle(words)) {
      if (candidate.id === targetWord.id) continue;
      const key = candidate.term.trim().toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      distractors.push(candidate);
      if (distractors.length === 3) break;
    }
    return shuffle([targetWord, ...distractors]);
  }, [lockedTarget, words]);

  const handlePickReflex = useCallback(
    (chosen: VocabWord) => {
      if (phase !== 'playing' || !lockedTarget) return;
      const targetMeteor = meteorsRef.current.find((m) => m.uid === lockedTarget.uid);
      if (!targetMeteor) return;

      if (chosen.id === targetMeteor.word.id) {
        destroyMeteor(targetMeteor, false);
      } else {
        setWrongOptId(chosen.id);
        setWrongClicks((p) => p + 1);
        comboRef.current = 0;
        setCombo(0);
        retroSfx.playDamage();
        setShakeStage(true);
        scheduleTimeout(() => {
          setShakeStage(false);
          setWrongOptId(null);
        }, 380);
      }
    },
    [phase, lockedTarget, destroyMeteor, scheduleTimeout]
  );

  // Keyboard shortcuts 1/2/3/4 in Reflex mode
  useEffect(() => {
    if (phase !== 'playing' || controlMode !== 'reflex') return;
    const onKey = (e: KeyboardEvent) => {
      if (['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (reflexChoices[idx]) {
          e.preventDefault();
          handlePickReflex(reflexChoices[idx]);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, controlMode, reflexChoices, handlePickReflex]);

  // Typing mode auto-match & Enter handler
  const handleTypingChange = (val: string) => {
    setTypedInput(val);
    if (phase !== 'playing') return;
    const normalized = val.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!normalized) return;

    // Auto-fire the instant the student finishes typing any active meteor's exact English word!
    const exactMatch = meteorsRef.current.find(
      (m) => m.word.term.trim().toLowerCase().replace(/\s+/g, ' ') === normalized
    );
    if (exactMatch) {
      const usedHint = Boolean(typingHint);
      setTypedInput('');
      setTypingHint(null);
      destroyMeteor(exactMatch, usedHint);
    }
  };

  const handleTypingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phase !== 'playing') return;
    const normalized = typedInput.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!normalized) return;

    const exactMatch = meteorsRef.current.find(
      (m) => m.word.term.trim().toLowerCase().replace(/\s+/g, ' ') === normalized
    );
    if (exactMatch) {
      const usedHint = Boolean(typingHint);
      setTypedInput('');
      setTypingHint(null);
      destroyMeteor(exactMatch, usedHint);
    } else {
      setWrongClicks((p) => p + 1);
      comboRef.current = 0;
      setCombo(0);
      retroSfx.playDamage();
      setShakeStage(true);
      scheduleTimeout(() => setShakeStage(false), 340);
    }
  };

  const triggerTypingHint = () => {
    if (!lockedTarget) return;
    const t = lockedTarget.word.term;
    const reveal = Math.min(t.length, Math.max(2, Math.ceil(t.length * 0.35)));
    setTypingHint(`${t.slice(0, reveal)}${'•'.repeat(Math.max(0, t.length - reveal))}`);
    speak(t);
    typingInputRef.current?.focus();
  };

  // ==================== 60 FPS CANVAS GAME LOOP ====================
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      canvas.width = Math.max(320, Math.floor(rect.width * dpr));
      canvas.height = Math.max(320, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (starsRef.current.length === 0) {
        for (let i = 0; i < 60; i++) {
          starsRef.current.push({
            x: Math.random() * rect.width,
            y: Math.random() * rect.height,
            size: i % 5 === 0 ? 3 : 2,
            speed: 8 + (i % 4) * 9,
            alpha: 0.35 + (i % 5) * 0.15,
          });
        }
      }
    };

    resize();
    window.addEventListener('resize', resize);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const W = canvas.clientWidth;
      const H = canvas.clientHeight;
      const shieldY = H - 64;
      const wallNow = Date.now();
      const isFrozen = wallNow < freezeUntilRef.current;
      const isShieldPaused = wallNow < shieldPauseUntilRef.current;

      // Update freeze countdown display softly
      if (phase === 'playing') {
        const rem = isFrozen ? Math.ceil((freezeUntilRef.current - wallNow) / 1000) : 0;
        setFreezeRemainingSec((prev) => (prev !== rem ? rem : prev));
      }

      // Update stars
      for (const s of starsRef.current) {
        s.y += s.speed * dt * (isFrozen ? 0.18 : 1);
        if (s.y > H) {
          s.y = -4;
          s.x = Math.random() * W;
        }
      }

      // Game simulation step
      if (phase === 'playing' && !isShieldPaused) {
        const cfg = SPEED_CONFIG[speed];
        if (
          !isFrozen &&
          (meteorsRef.current.length === 0 || wallNow - lastSpawnAtRef.current >= cfg.spawnMs)
        ) {
          spawnMeteor(W);
          lastSpawnAtRef.current = wallNow;
        }

        const hitBottom: ActiveMeteor[] = [];
        for (const m of meteorsRef.current) {
          if (!isFrozen) {
            m.y += m.vy * dt;
            m.wobblePhase += dt * 2.2;
            m.x += Math.sin(m.wobblePhase) * m.vx * dt;
            m.x = Math.max(92, Math.min(W - 92, m.x));
          }
          if (m.y >= shieldY - 14) {
            hitBottom.push(m);
          }
        }

        if (hitBottom.length > 0) {
          const missed = hitBottom[0];
          meteorsRef.current = meteorsRef.current.filter((m) => m.uid !== missed.uid);
          // Re-queue missed word 3 slots ahead for active recall!
          wordQueueRef.current.splice(Math.min(2, wordQueueRef.current.length), 0, missed.word);

          const nextLives = livesRef.current - 1;
          livesRef.current = nextLives;
          comboRef.current = 0;
          setLives(nextLives);
          setCombo(0);
          setMissedWords((prev) =>
            prev.some((w) => w.id === missed.word.id) ? prev : [...prev, missed.word]
          );
          recordSrsRef.current(missed.word.id, 'AGAIN');
          speakRef.current(missed.word.term);

          if (nextLives <= 0) {
            retroSfx.playGameOver();
            setPhase('ended');
          } else {
            retroSfx.playDamage();
            setShieldBanner(missed.word);
            setTurretMood('curious');
            setShakeStage(true);
            shieldPauseUntilRef.current = wallNow + 2300;
            scheduleTimeout(() => {
              setShakeStage(false);
            }, 380);
            scheduleTimeout(() => {
              setShieldBanner(null);
              setTurretMood('focused');
            }, 2250);
          }
          syncLockedTarget();
        } else {
          syncLockedTarget();
        }
      }

      // Update visual effects
      lasersRef.current = lasersRef.current
        .map((l) => ({ ...l, life: l.life - dt }))
        .filter((l) => l.life > 0);

      particlesRef.current = particlesRef.current
        .map((p) => ({
          ...p,
          x: p.x + p.vx * dt,
          y: p.y + p.vy * dt,
          vy: p.vy + 140 * dt,
          life: p.life - dt,
        }))
        .filter((p) => p.life > 0);

      popupsRef.current = popupsRef.current
        .map((p) => ({ ...p, y: p.y - 38 * dt, life: p.life - dt }))
        .filter((p) => p.life > 0);

      // ==================== RENDER FRAME ====================
      // 1. Deep Cosmic Pixel Gradient Background
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, isFrozen ? '#0C2D48' : '#0F172A');
      grad.addColorStop(0.65, isFrozen ? '#164E63' : '#1E1B4B');
      grad.addColorStop(1, isFrozen ? '#155E75' : '#312E81');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Subtle retro pixel grid lines
      ctx.strokeStyle = 'rgba(255,255,255,0.04)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 36) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 0; gy < H; gy += 36) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      // Distant pixel ringed planet decoration
      ctx.fillStyle = 'rgba(139, 92, 246, 0.25)';
      ctx.fillRect(W - 110, 34, 44, 44);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.22)';
      ctx.fillRect(W - 126, 52, 76, 8);

      // 2. Twinkling Pixel Stars
      for (const s of starsRef.current) {
        ctx.fillStyle = isFrozen
          ? `rgba(186, 230, 253, ${s.alpha})`
          : `rgba(255, 249, 237, ${s.alpha})`;
        ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
      }

      // 3. Space Shield Horizon Line
      ctx.fillStyle = isFrozen ? 'rgba(56, 189, 248, 0.22)' : 'rgba(95, 178, 234, 0.14)';
      ctx.fillRect(0, shieldY, W, H - shieldY);
      ctx.fillStyle = isFrozen ? '#38BDF8' : '#FFE566';
      ctx.fillRect(0, shieldY, W, 3);

      // 4. Laser Beams
      for (const l of lasersRef.current) {
        const ratio = l.life / l.maxLife;
        ctx.save();
        ctx.globalAlpha = ratio;
        ctx.strokeStyle = l.color;
        ctx.lineWidth = 7 * ratio;
        ctx.beginPath();
        ctx.moveTo(l.x1, l.y1);
        ctx.lineTo(l.x2, l.y2);
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.5 * ratio;
        ctx.beginPath();
        ctx.moveTo(l.x1, l.y1);
        ctx.lineTo(l.x2, l.y2);
        ctx.stroke();
        ctx.restore();
      }

      // 5. Falling Pixel Meteors + Neo-Brutalist Word Cards
      const normTyped = typedRef.current.trim().toLowerCase();
      for (const m of meteorsRef.current) {
        const isLocked = lockedUidRef.current === m.uid;
        const isDanger = m.y > shieldY - 120;
        const prefixMatch =
          controlMode === 'typing' &&
          normTyped.length > 0 &&
          m.word.term.toLowerCase().startsWith(normTyped);

        // Fiery pixel tail above meteor
        ctx.fillStyle = isFrozen ? '#38BDF8' : '#FF9F1C';
        ctx.fillRect(m.x - 10, m.y - 44, 20, 14);
        ctx.fillStyle = isFrozen ? '#BAE6FD' : '#FFE566';
        ctx.fillRect(m.x - 5, m.y - 54, 10, 12);

        // Pixel asteroid rock silhouette
        ctx.fillStyle = '#141414';
        ctx.fillRect(m.x - 20, m.y - 32, 40, 26);
        ctx.fillStyle = isFrozen ? '#0284C7' : isDanger ? '#DC2626' : '#78350F';
        ctx.fillRect(m.x - 17, m.y - 29, 34, 20);
        ctx.fillStyle = isFrozen ? '#7DD3FC' : isDanger ? '#F87171' : '#B45309';
        ctx.fillRect(m.x - 14, m.y - 26, 12, 8);

        // Label Card below rock
        ctx.font = '800 13px "Be Vietnam Pro", system-ui, sans-serif';
        const lines = wrapLines(ctx, m.word.meaningVi, 168);
        const cardW = Math.min(188, Math.max(122, Math.max(...lines.map((ln) => ctx.measureText(ln).width)) + 26));
        const cardH = lines.length * 17 + 16;
        const cx = Math.round(m.x - cardW / 2);
        const cy = Math.round(m.y - 10);

        // Hard offset shadow
        ctx.fillStyle = '#141414';
        ctx.fillRect(cx + 4, cy + 4, cardW, cardH);

        // Card fill & border
        ctx.fillStyle = prefixMatch
          ? '#ECFDF5'
          : isLocked
            ? '#FFF9E3'
            : '#FFFFFF';
        ctx.fillRect(cx, cy, cardW, cardH);
        ctx.lineWidth = prefixMatch || isLocked || isDanger ? 3 : 2;
        ctx.strokeStyle = prefixMatch
          ? '#15803D'
          : isDanger
            ? '#EF4444'
            : isLocked
              ? '#FF9F1C'
              : '#141414';
        ctx.strokeRect(cx, cy, cardW, cardH);

        // Corner crosshair brackets on locked or matching meteor
        if (isLocked || prefixMatch) {
          ctx.fillStyle = prefixMatch ? '#15803D' : '#FFE566';
          ctx.fillRect(cx - 5, cy - 5, 10, 4);
          ctx.fillRect(cx - 5, cy - 5, 4, 10);
          ctx.fillRect(cx + cardW - 5, cy - 5, 10, 4);
          ctx.fillRect(cx + cardW + 1, cy - 5, 4, 10);
        }

        // Meaning text
        ctx.fillStyle = '#141414';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        lines.forEach((ln, idx) => {
          ctx.fillText(ln, m.x, cy + 15 + idx * 17);
        });
      }

      // 6. Pixel Explosion Particles
      for (const p of particlesRef.current) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x - p.size / 2), Math.round(p.y - p.size / 2), p.size, p.size);
        ctx.restore();
      }

      // 7. Floating Score / Combo Popups
      ctx.font = '900 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      for (const pop of popupsRef.current) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, pop.life / pop.maxLife);
        ctx.fillStyle = '#141414';
        ctx.fillText(pop.text, pop.x + 2, pop.y + 2);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      ro?.disconnect();
    };
  }, [phase, speed, controlMode, spawnMeteor, syncLockedTarget, scheduleTimeout]);

  const accuracy =
    destroyedCount + wrongClicks > 0
      ? Math.round((destroyedCount / (destroyedCount + wrongClicks)) * 100)
      : 100;

  return (
    <div className="space-y-4">
      {/* Arcade HUD Header */}
      <div className="bg-[#141414] text-white border-[3px] border-[#141414] shadow-[6px_6px_0_#FF9F1C] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div
            className="flex items-center gap-1 px-2 py-1 bg-white/5 border border-white/15"
            aria-label={`Còn ${lives} mạng`}
          >
            {[0, 1, 2].map((i) => (
              <PixelHeart key={i} filled={i < lives} className="w-5 h-5" />
            ))}
          </div>

          <div className="font-mono-num text-xs sm:text-sm font-black px-3 py-1 bg-[#FFE566] text-[#141414] border-2 border-[#141414] shadow-[2px_2px_0_#FF9F1C]">
            ĐIỂM: {score}
          </div>

          <div className="font-mono-num text-xs font-bold text-[#BFE2F8]">
            Bắn hạ: <strong className="text-white">{destroyedCount}</strong>
          </div>

          {combo >= 2 && (
            <div className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#ED7A13] text-[#141414] font-mono-num text-xs font-black">
              <Flame className="w-3.5 h-3.5" /> COMBO ×{combo}
            </div>
          )}

          {freezeRemainingSec > 0 && (
            <div className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#38BDF8] text-[#141414] font-mono-num text-xs font-black">
              <Snowflake className="w-3.5 h-3.5" /> ĐÓNG BĂNG {freezeRemainingSec}s · ×2 ĐIỂM
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* Combo-to-Freeze Energy Gauge */}
          <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 bg-white/5 border border-white/15 text-[11px] font-mono-num font-bold text-[#FFE566]">
            <span className="inline-flex items-center gap-1">
              <Snowflake className="w-3.5 h-3.5 text-[#38BDF8]" />
              Tia Cà Rốt
            </span>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => {
                const lit = combo % 5 >= n || (combo > 0 && combo % 5 === 0);
                return (
                  <span
                    key={n}
                    className={`w-3 h-3 border transition-colors ${
                      lit
                        ? 'bg-[#38BDF8] border-[#BAE6FD] shadow-[0_0_6px_#38BDF8]'
                        : 'bg-[#1F2937] border-white/40'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {phase === 'playing' || phase === 'paused' ? (
            <button
              type="button"
              onClick={() => setPhase((p) => (p === 'playing' ? 'paused' : 'playing'))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-[#141414] border-2 border-[#141414] font-display font-extrabold text-xs hover:bg-[#FFE566]"
            >
              {phase === 'playing' ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{phase === 'playing' ? 'Tạm dừng' : 'Tiếp tục'}</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* Main 60 FPS Cosmic Canvas Stage */}
      <div
        className={`relative bg-[#0F172A] border-[3px] border-[#141414] shadow-[8px_8px_0_#141414] overflow-hidden ${
          phase === 'playing' || phase === 'paused'
            ? 'h-[440px] sm:h-[480px]'
            : 'min-h-[440px] sm:min-h-[480px]'
        } ${shakeStage ? 'anim-je-shake' : ''}`}
      >
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

        {/* Astronaut & Carrot Defense Station at Bottom Center (Active Gameplay) */}
        {(phase === 'playing' || phase === 'paused') && (
          <div className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 flex items-end -space-x-2 z-10">
            <PixelAstronaut className="w-14 h-14 sm:w-16 sm:h-16" mood={turretMood} />
            <PixelCarrot className="w-11 h-11 sm:w-12 sm:h-12" mood={turretMood === 'celebrate' ? 'celebrate' : 'happy'} />
          </div>
        )}

        {/* Flying Carrot Freeze Rocket Effect */}
        {showCarrotBeam && (
          <div className="pointer-events-none absolute top-1/3 left-4 z-20 anim-je-rocket">
            <PixelCarrotRocket className="w-24 h-12" />
          </div>
        )}

        {/* Active Recall Emergency Shield Popup */}
        {shieldBanner && phase === 'playing' && (
          <div className="absolute inset-x-4 top-6 z-20 flex justify-center pointer-events-none">
            <div className="bg-[#FEF2F2] border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] px-5 py-3 text-center max-w-md">
              <div className="inline-flex items-center gap-1.5 font-mono-num text-[11px] font-black uppercase text-[#C81E1E]">
                <ShieldAlert className="w-4 h-4" /> KHIÊN KHẨN CẤP · GHI NHỚ NGAY!
              </div>
              <div className="font-display font-black text-xl text-[#141414] mt-0.5">
                {shieldBanner.term}{' '}
                <span className="font-mono-num text-sm text-[#7B3FD1]">{shieldBanner.ipa}</span>
              </div>
              <div className="text-xs font-bold text-[#15803D]">{shieldBanner.meaningVi}</div>
            </div>
          </div>
        )}

        {/* START SCREEN (In-flow so nothing EVER clips top or bottom!) */}
        {phase === 'ready' && (
          <div className="relative z-30 min-h-[440px] sm:min-h-[480px] bg-[#0F172A]/62 backdrop-blur-[1.5px] flex items-center justify-center p-5 sm:p-8">
            <div className="w-full max-w-3xl bg-[#FFF9ED] border-[3px] border-[#141414] shadow-[8px_8px_0_#FF9F1C] grid grid-cols-1 md:grid-cols-12 overflow-hidden">
              {/* Left Cosmic Mascot Briefing */}
              <div className="md:col-span-5 bg-gradient-to-b from-[#1E1B4B] via-[#272061] to-[#14183A] text-white border-b-[3px] md:border-b-0 md:border-r-[3px] border-[#141414] p-6 flex flex-col items-center justify-center text-center gap-3.5 relative">
                <span className="font-mono-num text-[10px] font-black tracking-wider px-2.5 py-1 bg-[#FFE566] text-[#141414] border-2 border-[#141414] uppercase">
                  ASTRO METEOR · 60 FPS
                </span>

                <div className="py-1 anim-je-float">
                  <PixelAstroCarrotDuo mood="happy" />
                </div>

                <div className="space-y-1.5">
                  <h2 className="font-display font-black text-xl sm:text-2xl leading-tight text-white">
                    Phi Hành Gia Bắn Thiên Thạch
                  </h2>
                  <p className="text-xs font-medium text-[#CBD5E1] leading-relaxed">
                    Bắn hạ thiên thạch mang nghĩa tiếng Việt trước khi chạm khiên trạm vũ trụ.
                  </p>
                </div>

                <div className="w-full px-3 py-2 bg-[#0F172A]/85 border-2 border-[#38BDF8]/60 text-[11px] font-bold text-[#BAE6FD] flex items-center justify-center gap-1.5">
                  <Snowflake className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                  <span>Combo ×5 phóng Tia Cà Rốt đóng băng 5s</span>
                </div>

                <div className="flex items-center gap-2 text-[11px] font-mono-num font-bold text-[#FFE566]">
                  <span className="px-2 py-0.5 bg-white/10 border border-white/20">
                    {words.length} từ vựng
                  </span>
                  <span className="px-2 py-0.5 bg-white/10 border border-white/20">
                    3 Tim bảo vệ
                  </span>
                </div>
              </div>

              {/* Right Mission Control Options */}
              <div className="md:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-5 text-left">
                <div className="space-y-4">
                  {/* Step 1: Control Mode */}
                  <div className="space-y-2">
                    <div className="font-mono-num text-[11px] font-black uppercase tracking-wider text-[#4A443B]">
                      1. Chọn cách chơi
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setControlMode('reflex')}
                        className={`p-3.5 border-2 border-[#141414] text-left transition-all cursor-pointer ${
                          controlMode === 'reflex'
                            ? 'bg-[#FFE566] shadow-[4px_4px_0_#141414] -translate-x-0.5 -translate-y-0.5'
                            : 'bg-white hover:bg-[#FFF9E3]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="inline-flex items-center gap-1.5 font-display font-black text-xs uppercase text-[#141414]">
                            <Zap className="w-4 h-4 text-[#B85600]" /> 4 Nút Phản Xạ
                          </span>
                          {controlMode === 'reflex' && (
                            <span className="w-2.5 h-2.5 bg-[#141414] shrink-0" />
                          )}
                        </div>
                        <p className="text-[11px] font-semibold text-[#4A443B] mt-1.5 leading-snug">
                          Chọn nhanh phím 1–4 hoặc chạm nút. Phù hợp mọi thiết bị.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setControlMode('typing')}
                        className={`p-3.5 border-2 border-[#141414] text-left transition-all cursor-pointer ${
                          controlMode === 'typing'
                            ? 'bg-[#FFE566] shadow-[4px_4px_0_#141414] -translate-x-0.5 -translate-y-0.5'
                            : 'bg-white hover:bg-[#FFF9E3]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5">
                          <span className="inline-flex items-center gap-1.5 font-display font-black text-xs uppercase text-[#141414]">
                            <Keyboard className="w-4 h-4 text-[#7B3FD1]" /> Gõ Tốc Độ
                          </span>
                          {controlMode === 'typing' && (
                            <span className="w-2.5 h-2.5 bg-[#141414] shrink-0" />
                          )}
                        </div>
                        <p className="text-[11px] font-semibold text-[#4A443B] mt-1.5 leading-snug">
                          Gõ đúng từ tiếng Anh để tự động khai hỏa laser.
                        </p>
                      </button>
                    </div>
                  </div>

                  {/* Step 2: Speed */}
                  <div className="space-y-2">
                    <div className="font-mono-num text-[11px] font-black uppercase tracking-wider text-[#4A443B]">
                      2. Tốc độ thiên thạch
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {(['easy', 'normal', 'hard'] as MeteorSpeed[]).map((sp) => (
                        <button
                          key={sp}
                          type="button"
                          onClick={() => setSpeed(sp)}
                          className={`py-2 px-2.5 border-2 border-[#141414] font-display font-extrabold text-xs transition-all cursor-pointer ${
                            speed === sp
                              ? 'bg-[#141414] text-[#FFE566] shadow-[3px_3px_0_#FF9F1C]'
                              : 'bg-white text-[#141414] hover:bg-[#FFF9E3]'
                          }`}
                        >
                          {SPEED_CONFIG[sp].label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Launch CTA */}
                <button
                  type="button"
                  onClick={startGame}
                  className="w-full flex items-stretch nb-btn nb-focus bg-[#141414] text-white cursor-pointer"
                >
                  <span className="w-12 flex items-center justify-center bg-[#FF9F1C] text-[#141414] border-r-2 border-[#141414] shrink-0">
                    <Rocket className="w-5 h-5" />
                  </span>
                  <span className="flex-1 px-5 py-3.5 font-display font-black text-sm uppercase tracking-wide text-center">
                    Phóng tàu bắt đầu
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* PAUSE OVERLAY */}
        {phase === 'paused' && (
          <div className="absolute inset-0 z-30 bg-[#0F172A]/80 backdrop-blur-[2px] flex items-center justify-center p-4">
            <div className="bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#FFE566] p-6 text-center space-y-4 max-w-xs w-full">
              <h3 className="font-display font-black text-xl text-[#141414]">Đang tạm dừng</h3>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => setPhase('playing')}
                  className="w-full py-2.5 bg-[#141414] text-white nb-btn font-display font-extrabold text-xs uppercase"
                >
                  Tiếp tục bắn thiên thạch
                </button>
                <button
                  type="button"
                  onClick={startGame}
                  className="w-full py-2.5 bg-[#FFE566] text-[#141414] border-2 border-[#141414] font-display font-extrabold text-xs uppercase"
                >
                  Chơi lại từ đầu
                </button>
              </div>
            </div>
          </div>
        )}

        {/* GAME OVER SUMMARY OVERLAY (In-flow so nothing EVER clips!) */}
        {phase === 'ended' && (
          <div className="relative z-30 min-h-[440px] sm:min-h-[480px] bg-[#0F172A]/82 backdrop-blur-[2px] flex items-center justify-center p-5 sm:p-8">
            <div className="w-full max-w-xl bg-[#FFF9ED] border-[3px] border-[#141414] shadow-[8px_8px_0_#FFE566] p-6 space-y-4">
              <div className="text-center space-y-2">
                <div className="flex justify-center">
                  <PixelAstroCarrotDuo mood={destroyedCount >= 8 ? 'celebrate' : 'proud'} />
                </div>
                <div className="inline-flex items-center gap-1.5 font-mono-num text-xs font-black px-2.5 py-0.5 bg-[#141414] text-[#FFE566]">
                  <Trophy className="w-3.5 h-3.5" /> KẾT THÚC NHIỆM VỤ VŨ TRỤ
                </div>
                <h2 className="font-display font-black text-2xl sm:text-3xl text-[#141414]">
                  {score} điểm · Bắn hạ {destroyedCount} thiên thạch!
                </h2>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="p-2.5 bg-white border-2 border-[#141414]">
                  <div className="font-mono-num font-black text-xl text-[#7B3FD1]">×{maxCombo}</div>
                  <div className="text-[11px] font-bold text-[#4A443B]">Combo cao nhất</div>
                </div>
                <div className="p-2.5 bg-white border-2 border-[#141414]">
                  <div className="font-mono-num font-black text-xl text-[#15803D]">{accuracy}%</div>
                  <div className="text-[11px] font-bold text-[#4A443B]">Chính xác</div>
                </div>
                <div className="p-2.5 bg-[#ECFDF5] border-2 border-[#15803D]">
                  <div className="font-mono-num font-black text-xl text-[#15803D]">
                    +{destroyedCount * 10}
                  </div>
                  <div className="text-[11px] font-bold text-[#15803D]">XP SRS đã lưu</div>
                </div>
              </div>

              {missedWords.length > 0 && (
                <div className="bg-white border-2 border-[#141414] p-3 space-y-1.5 max-h-36 overflow-y-auto">
                  <div className="font-mono-num text-[10px] font-black uppercase text-[#C81E1E]">
                    Từ rơi chạm khiên (cần ôn thêm):
                  </div>
                  {missedWords.map((mw) => (
                    <div
                      key={mw.id}
                      className="flex items-center justify-between gap-2 text-xs font-bold"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => speak(mw.term)}
                          className="p-1 bg-[#EFF6FF] border border-[#141414]"
                        >
                          <Volume2 className="w-3 h-3 text-[#1D4ED8]" />
                        </button>
                        <strong className="text-[#141414]">{mw.term}</strong>
                        <span className="font-mono-num text-[#7B3FD1]">{mw.ipa}</span>
                      </span>
                      <span className="text-[#15803D] truncate">{mw.meaningVi}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={startGame}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#141414] text-white nb-btn font-display font-extrabold text-xs uppercase cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-[#FFE566]" /> Chơi ván mới
                </button>
                <button
                  type="button"
                  onClick={() => setPhase('ready')}
                  className="px-4 py-2.5 bg-white border-2 border-[#141414] font-display font-bold text-xs uppercase hover:bg-[#FFE566] cursor-pointer"
                >
                  Đổi chế độ / tốc độ
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Interactive Weapons Control Deck */}
      {phase === 'playing' && (
        <div className="bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-4">
          {controlMode === 'reflex' ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap text-xs font-bold">
                <span className="inline-flex items-center gap-1.5 text-[#141414]">
                  <Sparkles className="w-4 h-4 text-[#FF9F1C]" />
                  {lockedTarget ? (
                    <>
                      Mục tiêu khóa:{' '}
                      <span className="px-2 py-0.5 bg-[#FFE566] border border-[#141414] font-black">
                        {lockedTarget.word.meaningVi}
                      </span>
                    </>
                  ) : (
                    <span>Đang quét radar vũ trụ...</span>
                  )}
                </span>
                <span className="font-mono-num text-[11px] text-[#4A443B]">
                  Phím nhanh: 1 · 2 · 3 · 4
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {reflexChoices.map((choice, idx) => {
                  const isWrong = wrongOptId === choice.id;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => handlePickReflex(choice)}
                      className={`p-3 border-2 border-[#141414] shadow-[3px_3px_0_#141414] text-left flex items-center gap-2.5 transition-all nb-interactive nb-focus ${
                        isWrong
                          ? 'bg-[#FEF2F2] border-[#C81E1E] text-[#C81E1E]'
                          : 'bg-[#FFF9ED] hover:bg-[#FFE566] text-[#141414]'
                      }`}
                    >
                      <span className="w-6 h-6 shrink-0 bg-[#141414] text-[#FFE566] font-mono-num text-xs font-black flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="font-display font-black text-sm leading-tight break-words">
                        {choice.term}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <form onSubmit={handleTypingSubmit} className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap text-xs font-bold text-[#4A443B]">
                <span>
                  Gõ chính xác từ tiếng Anh của <strong>bất kỳ thiên thạch nào</strong> — tự động
                  bắn laser khi gõ đúng!
                </span>
                {typingHint && (
                  <span className="font-mono-num px-2 py-0.5 bg-[#F3E8FF] border border-[#141414] text-[#7B3FD1]">
                    Gợi ý: {typingHint}
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  ref={typingInputRef}
                  type="text"
                  autoComplete="off"
                  spellCheck={false}
                  value={typedInput}
                  onChange={(e) => handleTypingChange(e.target.value)}
                  placeholder="Gõ từ tiếng Anh để khai hỏa tia laser..."
                  className="flex-1 bg-[#FFF9ED] border-[3px] border-[#141414] px-4 py-3 font-mono-num text-base font-black text-[#141414] placeholder:text-[#6B655B] placeholder:font-semibold nb-focus"
                />
                <button
                  type="button"
                  onClick={triggerTypingHint}
                  title="Gợi ý chữ cái đầu của thiên thạch gần nhất"
                  className="inline-flex items-center gap-1.5 px-3.5 py-3 bg-[#FFE566] border-2 border-[#141414] font-display font-extrabold text-xs uppercase shrink-0 hover:bg-[#FDE047]"
                >
                  <HelpCircle className="w-4 h-4" /> Gợi ý
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-3 bg-[#141414] text-white nb-btn font-display font-extrabold text-xs uppercase shrink-0"
                >
                  <Zap className="w-4 h-4 text-[#FFE566]" /> Bắn
                </button>
              </div>
            </form>
          )}
        </div>
      )}
    </div>
  );
};
