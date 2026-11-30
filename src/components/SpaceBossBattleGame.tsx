import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Flame,
  Heart,
  HelpCircle,
  Keyboard,
  RotateCcw,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Volume2,
  Zap,
} from 'lucide-react';
import type { SrsRating, VocabWord } from '../types/vocab';
import { retroSfx } from '../utils/retroSfx';
import { PixelAstroCarrotDuo, PixelAstronaut, PixelCarrot } from './PixelArtwork';
import { PixelCarrotRocket, PixelSpaceBoss, type BossMood } from './PixelGameSprites';

interface SpaceBossBattleGameProps {
  words: VocabWord[];
  speak: (text: string) => void;
  onRecordSrs: (wordId: string, rating: SrsRating) => void;
}

type BattlePhase = 'ready' | 'fighting' | 'victory' | 'defeat';
type TurnKind = 'listen_pick' | 'cloze' | 'meaning_pick' | 'typing_strike';

interface BattleTurn {
  id: number;
  word: VocabWord;
  kind: TurnKind;
  prompt: string;
  subPrompt: string;
  options: { id: string; text: string; isCorrect: boolean }[];
}

interface DamagePopup {
  id: number;
  side: 'hero' | 'boss';
  text: string;
  color: string;
}

const CRIT_WINDOW_MS = 3800;
const HERO_MAX_HP = 100;

function shuffle<T>(arr: T[]): T[] {
  const c = [...arr];
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [c[i], c[j]] = [c[j], c[i]];
  }
  return c;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function makeCloze(example: string, term: string): string | null {
  if (!example || !term.trim()) return null;
  try {
    const re = new RegExp(`\\b${escapeRegExp(term.trim())}[a-z]*\\b`, 'i');
    if (!re.test(example)) return null;
    return example.replace(re, '________');
  } catch {
    return null;
  }
}

export const SpaceBossBattleGame: React.FC<SpaceBossBattleGameProps> = ({
  words,
  speak,
  onRecordSrs,
}) => {
  const bossMaxHp = Math.max(100, Math.min(200, words.length * 16));

  const [phase, setPhase] = useState<BattlePhase>('ready');
  const [heroHp, setHeroHp] = useState(HERO_MAX_HP);
  const [bossHp, setBossHp] = useState(bossMaxHp);
  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [critCount, setCritCount] = useState(0);
  const [hitsLanded, setHitsLanded] = useState(0);
  const [misses, setMisses] = useState(0);
  const [totalDamage, setTotalDamage] = useState(0);
  const [missedWords, setMissedWords] = useState<VocabWord[]>([]);

  // Live visual VFX state
  const [heroMood, setHeroMood] = useState<'happy' | 'focused' | 'celebrate' | 'curious'>('focused');
  const [bossMood, setBossMood] = useState<BossMood>('idle');
  const [shakeStage, setShakeStage] = useState(false);
  const [showLaser, setShowLaser] = useState(false);
  const [showRocket, setShowRocket] = useState(false);
  const [battleLog, setBattleLog] = useState('Sẵn sàng khai hỏa!');
  const [popups, setPopups] = useState<DamagePopup[]>([]);

  // Turn state
  const [turn, setTurn] = useState<BattleTurn | null>(null);
  const [turnLocked, setTurnLocked] = useState(false);
  const [pickedOptId, setPickedOptId] = useState<string | null>(null);
  const [wrongStudyCard, setWrongStudyCard] = useState<VocabWord | null>(null);
  const [typedStrike, setTypedStrike] = useState('');
  const [typingHint, setTypingHint] = useState<string | null>(null);
  const [critPercent, setCritPercent] = useState(100);

  const deckRef = useRef<VocabWord[]>([]);
  const turnCounterRef = useRef(0);
  const turnStartedAtRef = useRef(0);
  const popupIdRef = useRef(0);
  const typingInputRef = useRef<HTMLInputElement | null>(null);
  const timersRef = useRef<number[]>([]);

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

  const pushPopup = useCallback(
    (side: 'hero' | 'boss', text: string, color: string) => {
      const id = ++popupIdRef.current;
      setPopups((prev) => [...prev, { id, side, text, color }]);
      scheduleTimeout(() => {
        setPopups((prev) => prev.filter((p) => p.id !== id));
      }, 880);
    },
    [scheduleTimeout]
  );

  const pickDistinctDistractors = useCallback(
    (target: VocabWord, field: 'term' | 'meaningVi'): VocabWord[] => {
      const seen = new Set<string>([target[field].trim().toLowerCase()]);
      const out: VocabWord[] = [];
      for (const candidate of shuffle(words)) {
        if (candidate.id === target.id) continue;
        const key = candidate[field].trim().toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(candidate);
        if (out.length === 3) break;
      }
      return out;
    },
    [words]
  );

  const buildNextTurn = useCallback((): BattleTurn => {
    if (deckRef.current.length === 0) {
      deckRef.current = shuffle(words);
    }
    const target = deckRef.current.shift()!;
    const turnIdx = ++turnCounterRef.current;

    // If word list has < 2 distinct words OR every 4th turn: Typing Strike (bonus damage!)
    if (words.length < 2 || turnIdx % 4 === 0) {
      return {
        id: turnIdx,
        word: target,
        kind: 'typing_strike',
        prompt: target.meaningVi,
        subPrompt: `(${target.partOfSpeech}) · Đòn dứt điểm Gõ chính tả (+8 sát thương cộng thêm!)`,
        options: [],
      };
    }

    // Try Cloze attack on turn % 3 === 1
    const cloze = makeCloze(target.example, target.term);
    if (cloze && turnIdx % 3 === 1) {
      const termDistractors = pickDistinctDistractors(target, 'term');
      return {
        id: turnIdx,
        word: target,
        kind: 'cloze',
        prompt: cloze,
        subPrompt: target.exampleVi || 'Chọn từ thích hợp điền vào chỗ trống để tấn công Boss!',
        options: shuffle([
          { id: target.id, text: target.term, isCorrect: true },
          ...termDistractors.map((d) => ({ id: d.id, text: d.term, isCorrect: false })),
        ]),
      };
    }

    const meaningDistractors = pickDistinctDistractors(target, 'meaningVi');

    // Listening attack on turn % 3 === 2
    if (turnIdx % 3 === 2) {
      return {
        id: turnIdx,
        word: target,
        kind: 'listen_pick',
        prompt: 'Nghe phát âm & chọn nghĩa đúng để khai hỏa!',
        subPrompt: `${target.ipa ? `${target.ipa} · ` : ''}(${target.partOfSpeech})`,
        options: shuffle([
          { id: target.id, text: target.meaningVi, isCorrect: true },
          ...meaningDistractors.map((d) => ({ id: d.id, text: d.meaningVi, isCorrect: false })),
        ]),
      };
    }

    // Fast meaning <-> term strike
    return {
      id: turnIdx,
      word: target,
      kind: 'meaning_pick',
      prompt: target.term,
      subPrompt: `${target.ipa ? `${target.ipa} · ` : ''}(${target.partOfSpeech}) — Chọn nghĩa tiếng Việt đúng!`,
      options: shuffle([
        { id: target.id, text: target.meaningVi, isCorrect: true },
        ...meaningDistractors.map((d) => ({ id: d.id, text: d.meaningVi, isCorrect: false })),
      ]),
    };
  }, [words, pickDistinctDistractors]);

  const advanceToNextTurn = useCallback(() => {
    const next = buildNextTurn();
    setTurn(next);
    setTurnLocked(false);
    setPickedOptId(null);
    setWrongStudyCard(null);
    setTypedStrike('');
    setTypingHint(null);
    setCritPercent(100);
    turnStartedAtRef.current = Date.now();

    if (next.kind === 'listen_pick' || next.kind === 'typing_strike') {
      scheduleTimeout(() => speak(next.word.term), 140);
    }
    if (next.kind === 'typing_strike') {
      scheduleTimeout(() => typingInputRef.current?.focus(), 100);
    }
  }, [buildNextTurn, scheduleTimeout, speak]);

  // Smooth CRIT window countdown bar
  useEffect(() => {
    if (phase !== 'fighting' || turnLocked || !turn) return;
    const id = window.setInterval(() => {
      const elapsed = Date.now() - turnStartedAtRef.current;
      const pct = Math.max(0, 100 - (elapsed / CRIT_WINDOW_MS) * 100);
      setCritPercent(pct);
    }, 50);
    return () => window.clearInterval(id);
  }, [phase, turnLocked, turn]);

  const startBattle = () => {
    if (words.length === 0) return;
    clearAllTimers();
    deckRef.current = shuffle(words);
    turnCounterRef.current = 0;
    setHeroHp(HERO_MAX_HP);
    setBossHp(bossMaxHp);
    setCombo(0);
    setMaxCombo(0);
    setCritCount(0);
    setHitsLanded(0);
    setMisses(0);
    setTotalDamage(0);
    setMissedWords([]);
    setPopups([]);
    setShowLaser(false);
    setShowRocket(false);
    setShakeStage(false);
    setHeroMood('focused');
    setBossMood('idle');
    setBattleLog('Quái Vật Quên Từ xuất hiện! Khai hỏa!');
    setPhase('fighting');
    retroSfx.playCombo(3);
    advanceToNextTurn();
  };

  const resolveTurn = useCallback(
    (isCorrect: boolean, usedHint = false) => {
      if (!turn || turnLocked || phase !== 'fighting') return;
      setTurnLocked(true);

      const elapsed = Date.now() - turnStartedAtRef.current;
      const isCrit = isCorrect && elapsed <= CRIT_WINDOW_MS && !usedHint;

      if (isCorrect) {
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        setMaxCombo((prev) => Math.max(prev, nextCombo));
        setHitsLanded((h) => h + 1);

        const isSuperRocket = nextCombo > 0 && nextCombo % 4 === 0;
        const baseDmg = turn.kind === 'typing_strike' ? 22 : 15;
        let dmg = isCrit ? Math.round(baseDmg * 1.75) : baseDmg;
        if (isSuperRocket) dmg += 18;
        if (isCrit) setCritCount((c) => c + 1);

        const nextBossHp = Math.max(0, bossHp - dmg);
        setBossHp(nextBossHp);
        setTotalDamage((t) => t + dmg);

        // Visual & audio juice
        setBossMood('hit');
        setHeroMood('celebrate');
        setShakeStage(true);

        if (isSuperRocket) {
          setShowRocket(true);
          retroSfx.playRocket();
          setHeroHp((hp) => Math.min(HERO_MAX_HP, hp + 12));
          pushPopup('boss', `-${dmg} TÊN LỬA!`, '#FFE566');
          pushPopup('hero', '+12 HP', '#4ADE80');
          setBattleLog(`SIÊU ĐÒN TÊN LỬA CÀ RỐT! Gây ${dmg} sát thương + hồi 12 HP!`);
          scheduleTimeout(() => setShowRocket(false), 680);
        } else if (isCrit) {
          setShowLaser(true);
          retroSfx.playCrit();
          pushPopup('boss', `-${dmg} CRIT ×2!`, '#FFE566');
          setBattleLog(`CHÍ MẠNG! Trả lời trong ${(elapsed / 1000).toFixed(1)}s (-${dmg} HP Boss)!`);
          scheduleTimeout(() => setShowLaser(false), 350);
        } else {
          setShowLaser(true);
          retroSfx.playLaser();
          scheduleTimeout(() => retroSfx.playExplosion(), 60);
          pushPopup('boss', `-${dmg}`, '#FFFFFF');
          setBattleLog(`Đánh trúng "${turn.word.term}" (-${dmg} HP Boss)!`);
          scheduleTimeout(() => setShowLaser(false), 350);
        }

        speak(turn.word.term);
        onRecordSrs(turn.word.id, isCrit ? 'EASY' : usedHint ? 'HARD' : 'GOOD');

        scheduleTimeout(() => setShakeStage(false), 350);

        if (nextBossHp <= 0) {
          scheduleTimeout(() => {
            setBossMood('defeated');
            setHeroMood('celebrate');
            retroSfx.playVictory();
            setPhase('victory');
          }, 620);
        } else {
          scheduleTimeout(() => {
            setBossMood(nextBossHp <= bossMaxHp * 0.4 ? 'angry' : 'idle');
            setHeroMood('focused');
            advanceToNextTurn();
          }, 760);
        }
      } else {
        // Boss counterattacks!
        setCombo(0);
        setMisses((m) => m + 1);
        const bossDmg = bossHp <= bossMaxHp * 0.4 ? 25 : 20;
        const nextHeroHp = Math.max(0, heroHp - bossDmg);
        setHeroHp(nextHeroHp);
        setMissedWords((prev) =>
          prev.some((w) => w.id === turn.word.id) ? prev : [...prev, turn.word]
        );
        // Push missed word back into deck 2 turns ahead for immediate re-testing!
        deckRef.current.splice(Math.min(1, deckRef.current.length), 0, turn.word);

        setHeroMood('curious');
        setBossMood('angry');
        setShakeStage(true);
        retroSfx.playDamage();
        pushPopup('hero', `-${bossDmg} HP`, '#EF4444');
        setBattleLog(`Boss phản đòn (-${bossDmg} HP)! Xem nhanh đáp án đúng để phục thù!`);
        setWrongStudyCard(turn.word);
        speak(turn.word.term);
        onRecordSrs(turn.word.id, 'AGAIN');

        scheduleTimeout(() => setShakeStage(false), 380);

        if (nextHeroHp <= 0) {
          scheduleTimeout(() => {
            retroSfx.playGameOver();
            setPhase('defeat');
          }, 1250);
        }
      }
    },
    [
      turn,
      turnLocked,
      phase,
      combo,
      bossHp,
      bossMaxHp,
      heroHp,
      pushPopup,
      scheduleTimeout,
      speak,
      onRecordSrs,
      advanceToNextTurn,
    ]
  );

  const bossEnraged = bossHp > 0 && bossHp <= bossMaxHp * 0.4;

  // Keyboard shortcuts: 1/2/3/4 for choice turns, Enter/Space to continue after miss
  useEffect(() => {
    if (phase !== 'fighting' || !turn) return;
    const onKey = (e: KeyboardEvent) => {
      if (wrongStudyCard && heroHp > 0 && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        setBossMood(bossEnraged ? 'angry' : 'idle');
        setHeroMood('focused');
        advanceToNextTurn();
        return;
      }
      if (!turnLocked && turn.kind !== 'typing_strike' && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        const opt = turn.options[idx];
        if (opt) {
          e.preventDefault();
          setPickedOptId(opt.id);
          resolveTurn(opt.isCorrect, false);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, turnLocked, turn, wrongStudyCard, heroHp, bossEnraged, resolveTurn, advanceToNextTurn]);

  const handleTypingStrikeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!turn || turnLocked) return;
    const userAns = typedStrike.trim().toLowerCase().replace(/\s+/g, ' ');
    const expected = turn.word.term.trim().toLowerCase().replace(/\s+/g, ' ');
    resolveTurn(userAns === expected, Boolean(typingHint));
  };

  const accuracy =
    hitsLanded + misses > 0 ? Math.round((hitsLanded / (hitsLanded + misses)) * 100) : 100;

  return (
    <div className="space-y-4">
      {/* ==================== COSMIC BATTLE STAGE ==================== */}
      <div
        className={`relative border-[3px] border-[#141414] shadow-[8px_8px_0_#141414] overflow-hidden transition-colors duration-500 ${
          bossEnraged
            ? 'bg-gradient-to-b from-[#2A0812] via-[#450A0A] to-[#1F1228]'
            : 'bg-gradient-to-b from-[#0F172A] via-[#1E1B4B] to-[#312E81]'
        } ${shakeStage ? 'anim-je-shake' : ''}`}
      >
        {/* Top Battle HUD Bar */}
        <div className="px-4 sm:px-6 py-3 bg-[#141414]/80 border-b-2 border-[#141414] grid grid-cols-1 sm:grid-cols-11 gap-3 items-center">
          {/* Hero HP + Charge */}
          <div className="sm:col-span-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono-num font-black text-white">
              <span className="inline-flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5 text-[#4ADE80] fill-current" />
                PHI HÀNH GIA & CÀ RỐT
              </span>
              <span className={heroHp <= 30 ? 'text-[#FCA5A5]' : 'text-[#4ADE80]'}>
                {heroHp}/{HERO_MAX_HP} HP
              </span>
            </div>
            <div className="h-3.5 bg-[#1F2937] border-2 border-white overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  heroHp <= 30 ? 'bg-[#EF4444]' : 'bg-[#22C55E]'
                }`}
                style={{ width: `${(heroHp / HERO_MAX_HP) * 100}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono-num font-bold text-[#FFE566]">
              <span>Nạp Tên Lửa Cà Rốt (×4):</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4].map((n) => (
                  <span
                    key={n}
                    className={`w-4 h-2 border border-white ${
                      combo % 4 >= n || (combo > 0 && combo % 4 === 0) ? 'bg-[#FF9F1C]' : 'bg-white/15'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Center VS Badge */}
          <div className="sm:col-span-1 flex justify-center">
            <span className="font-mono-num text-xs font-black px-2 py-1 bg-[#FFE566] text-[#141414] border-2 border-[#141414]">
              VS
            </span>
          </div>

          {/* Boss HP */}
          <div className="sm:col-span-5 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-mono-num font-black text-white">
              <span className="inline-flex items-center gap-1.5">
                <Swords className="w-3.5 h-3.5 text-[#F87171]" />
                QUÁI VẬT QUÊN TỪ
                {bossEnraged && (
                  <span className="px-1.5 py-0.2 bg-[#EF4444] text-white text-[9px]">NỔI GIẬN!</span>
                )}
              </span>
              <span className="text-[#FCA5A5]">
                {bossHp}/{bossMaxHp} HP
              </span>
            </div>
            <div className="h-3.5 bg-[#1F2937] border-2 border-white overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  bossEnraged ? 'bg-[#EF4444]' : 'bg-[#A855F7]'
                }`}
                style={{ width: `${(bossHp / bossMaxHp) * 100}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] font-mono-num font-bold text-[#D8B4FE]">
              <span>Combo: ×{combo}</span>
              <span>Chí mạng: {critCount}</span>
            </div>
          </div>
        </div>

        {/* Visual Combat Arena */}
        <div className="relative h-[200px] sm:h-[220px] px-6 sm:px-14 flex items-center justify-between overflow-hidden">
          {/* Decorative Pixel Stars */}
          <div className="pointer-events-none absolute inset-0 opacity-65" aria-hidden="true">
            {[
              { left: '8%', top: '18%' },
              { left: '24%', top: '12%' },
              { left: '46%', top: '22%' },
              { left: '62%', top: '14%' },
              { left: '82%', top: '20%' },
              { left: '35%', top: '70%' },
              { left: '72%', top: '66%' },
            ].map((pos, i) => (
              <span
                key={i}
                className="absolute w-1.5 h-1.5 bg-[#FFF9ED]"
                style={{ left: pos.left, top: pos.top }}
              />
            ))}
          </div>

          {/* Ground Strip */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-[#1E1B4B]/70 border-t-2 border-[#FFE566]/40" />

          {/* Laser Beam Animation */}
          {showLaser && (
            <div
              className="pointer-events-none absolute left-[24%] right-[24%] top-1/2 -translate-y-1/2 h-3 bg-[#FFE566] border-y-2 border-white origin-left anim-je-laser z-20"
              aria-hidden="true"
            />
          )}

          {/* Carrot Rocket Super Attack */}
          {showRocket && (
            <div
              className="pointer-events-none absolute left-[18%] top-1/2 -translate-y-1/2 anim-je-rocket z-20"
              aria-hidden="true"
            >
              <PixelCarrotRocket className="w-28 h-14" />
            </div>
          )}

          {/* Left: Hero Squad */}
          <div className="relative z-10 flex items-end -space-x-2 anim-je-float">
            <PixelAstronaut className="w-20 h-20 sm:w-24 sm:h-24" mood={heroMood} />
            <PixelCarrot className="w-14 h-14 sm:w-16 sm:h-16" mood={heroMood === 'celebrate' ? 'celebrate' : 'happy'} />
            {popups
              .filter((p) => p.side === 'hero')
              .map((p) => (
                <div
                  key={p.id}
                  className="pointer-events-none absolute -top-6 left-1/2 font-mono-num font-black text-lg whitespace-nowrap drop-shadow-[2px_2px_0_#141414] anim-je-damage"
                  style={{ color: p.color }}
                >
                  {p.text}
                </div>
              ))}
          </div>

          {/* Right: Space Boss */}
          <div className="relative z-10 anim-je-float">
            <PixelSpaceBoss className="w-24 h-24 sm:w-32 sm:h-32" mood={bossMood} />
            {popups
              .filter((p) => p.side === 'boss')
              .map((p) => (
                <div
                  key={p.id}
                  className="pointer-events-none absolute -top-6 left-1/2 font-mono-num font-black text-lg sm:text-xl whitespace-nowrap drop-shadow-[2px_2px_0_#141414] anim-je-damage"
                  style={{ color: p.color }}
                >
                  {p.text}
                </div>
              ))}
          </div>
        </div>

        {/* Live Combat Ticker */}
        <div className="px-4 py-2 bg-[#141414] text-[#FFE566] font-mono-num text-xs font-bold text-center border-t-2 border-[#141414]">
          {battleLog}
        </div>
      </div>

      {/* ==================== START SCREEN ==================== */}
      {phase === 'ready' && (
        <div className="bg-white border-[3px] border-[#141414] shadow-[8px_8px_0_#141414] p-6 sm:p-8 text-center space-y-5">
          <span className="inline-flex items-center gap-1.5 font-mono-num text-xs font-black px-3 py-1 bg-[#7B3FD1] text-white border-2 border-[#141414]">
            <Swords className="w-3.5 h-3.5 text-[#FFE566]" /> SPACE BOSS BATTLE · ĐẤU TRÙM UNIT
          </span>

          <h2 className="font-display font-black text-2xl sm:text-3xl text-[#141414]">
            Hạ gục Quái Vật Quên Từ ({bossMaxHp} HP)!
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left max-w-2xl mx-auto">
            <div className="p-3.5 bg-[#FFF9ED] border-2 border-[#141414]">
              <div className="inline-flex items-center gap-1.5 font-display font-black text-xs uppercase text-[#B85600]">
                <Zap className="w-4 h-4" /> Chí Mạng ×2
              </div>
              <p className="text-xs font-semibold text-[#4A443B] mt-1">
                Trả lời đúng trước khi thanh tốc độ 3.8 giây hết giờ để gây sát thương gấp đôi!
              </p>
            </div>
            <div className="p-3.5 bg-[#FFF9ED] border-2 border-[#141414]">
              <div className="inline-flex items-center gap-1.5 font-display font-black text-xs uppercase text-[#7B3FD1]">
                <Flame className="w-4 h-4" /> Tên Lửa Cà Rốt
              </div>
              <p className="text-xs font-semibold text-[#4A443B] mt-1">
                Chuỗi 4 câu đúng liên tiếp phóng Tên lửa Cà rốt siêu mạnh + hồi 12 HP!
              </p>
            </div>
            <div className="p-3.5 bg-[#FFF9ED] border-2 border-[#141414]">
              <div className="inline-flex items-center gap-1.5 font-display font-black text-xs uppercase text-[#15803D]">
                <Shield className="w-4 h-4" /> Trộn 4 Kỹ Năng
              </div>
              <p className="text-xs font-semibold text-[#4A443B] mt-1">
                Nghe chọn nghĩa, đục lỗ câu ví dụ, phản xạ từ & đòn gõ chính tả dứt điểm!
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={startBattle}
            className="inline-flex items-stretch nb-btn nb-focus bg-[#141414] text-white"
          >
            <span className="w-12 flex items-center justify-center bg-[#FF9F1C] text-[#141414] border-r-2 border-[#141414]">
              <Swords className="w-5 h-5" />
            </span>
            <span className="px-6 py-3 font-display font-black text-sm uppercase tracking-wide">
              Vào trận đấu Boss ngay
            </span>
          </button>
        </div>
      )}

      {/* ==================== ACTIVE FIGHT TURN CARD ==================== */}
      {phase === 'fighting' && turn && (
        <div className="bg-white border-[3px] border-[#141414] shadow-[8px_8px_0_#141414] overflow-hidden">
          {/* Speed CRIT Timer Bar */}
          <div className="h-2.5 bg-[#141414] overflow-hidden">
            <div
              className={`h-full transition-[width] duration-75 ${
                critPercent > 35 ? 'bg-[#FFE566]' : 'bg-[#FF9F1C]'
              }`}
              style={{ width: `${critPercent}%` }}
            />
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 font-mono-num text-[11px] font-black px-2.5 py-0.5 bg-[#141414] text-[#FFE566] uppercase">
                {turn.kind === 'listen_pick'
                  ? 'ĐÒN NGHE PHÁT ÂM'
                  : turn.kind === 'cloze'
                    ? 'ĐÒN ĐỤC LỖ NGỮ CẢNH'
                    : turn.kind === 'typing_strike'
                      ? 'ĐÒN GÕ CHÍNH TẢ (+8 DMG)'
                      : 'ĐÒN PHẢN XẠ TỪ VỰNG'}
              </span>

              {critPercent > 0 && !turnLocked ? (
                <span className="inline-flex items-center gap-1 font-mono-num text-xs font-black text-[#B85600]">
                  <Zap className="w-3.5 h-3.5 fill-current" /> Đang trong khung CRIT ×2!
                </span>
              ) : (
                <span className="font-mono-num text-xs font-bold text-[#4A443B]">
                  Lượt #{turn.id}
                </span>
              )}
            </div>

            {/* Prompt Display */}
            <div className="text-center space-y-2.5 py-1">
              {(turn.kind === 'listen_pick' || turn.kind === 'typing_strike') && (
                <div>
                  <button
                    type="button"
                    onClick={() => speak(turn.word.term)}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#FFE566] text-[#141414] nb-btn nb-focus font-display font-black text-xs uppercase"
                  >
                    <Volume2 className="w-4 h-4" /> Nghe lại phát âm
                  </button>
                </div>
              )}

              <h3 className="font-display font-black text-2xl sm:text-3xl text-[#141414] leading-snug">
                {turn.prompt}
              </h3>
              <p className="text-xs sm:text-sm font-bold text-[#4A443B]">{turn.subPrompt}</p>
            </div>

            {/* Choices OR Typing Input */}
            {turn.kind === 'typing_strike' ? (
              <form onSubmit={handleTypingStrikeSubmit} className="max-w-lg mx-auto space-y-3">
                {typingHint && (
                  <div className="text-center font-mono-num text-sm font-black text-[#7B3FD1]">
                    Gợi ý: {typingHint}
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    ref={typingInputRef}
                    type="text"
                    autoComplete="off"
                    spellCheck={false}
                    disabled={turnLocked}
                    value={typedStrike}
                    onChange={(e) => setTypedStrike(e.target.value)}
                    placeholder="Gõ đúng từ tiếng Anh để tung đòn..."
                    className="flex-1 bg-[#FFF9ED] border-[3px] border-[#141414] px-4 py-3 font-mono-num text-base font-black text-center nb-focus"
                  />
                  {!turnLocked && (
                    <button
                      type="button"
                      onClick={() => {
                        const t = turn.word.term;
                        const rev = Math.max(2, Math.ceil(t.length * 0.35));
                        setTypingHint(`${t.slice(0, rev)}${'_'.repeat(Math.max(0, t.length - rev))}`);
                        speak(t);
                        typingInputRef.current?.focus();
                      }}
                      className="px-3 py-3 bg-[#FFF9ED] border-2 border-[#141414] font-display font-bold text-xs"
                    >
                      <HelpCircle className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={turnLocked || !typedStrike.trim()}
                    className="inline-flex items-center gap-1.5 px-5 py-3 bg-[#141414] text-white nb-btn font-display font-extrabold text-xs uppercase disabled:opacity-45"
                  >
                    <Keyboard className="w-4 h-4 text-[#FFE566]" /> Đánh!
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {turn.options.map((opt, idx) => {
                  const picked = pickedOptId === opt.id;
                  let style = 'bg-[#FFF9ED] border-[#141414] hover:bg-[#FFE566]';
                  if (turnLocked) {
                    if (opt.isCorrect) style = 'bg-[#ECFDF5] border-[#15803D] text-[#15803D]';
                    else if (picked) style = 'bg-[#FEF2F2] border-[#C81E1E] text-[#C81E1E]';
                    else style = 'bg-white/60 border-[#D6D1C7] text-[#6B655B]';
                  }

                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={turnLocked}
                      onClick={() => {
                        setPickedOptId(opt.id);
                        resolveTurn(opt.isCorrect, false);
                      }}
                      className={`p-3.5 border-[3px] text-left flex items-center gap-3 font-display font-extrabold text-sm sm:text-base transition-colors nb-focus ${style}`}
                    >
                      <span className="w-7 h-7 shrink-0 bg-[#141414] text-[#FFE566] font-mono-num text-xs font-black flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="leading-snug">{opt.text}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Instant Study Flash Card when student misses */}
            {wrongStudyCard && heroHp > 0 && (
              <div className="p-4 bg-[#FEF2F2] border-2 border-[#C81E1E] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1 text-xs sm:text-sm">
                  <div className="font-display font-black text-[#141414]">
                    Đáp án đúng:{' '}
                    <span className="text-[#C81E1E] underline">{wrongStudyCard.term}</span>{' '}
                    <span className="font-mono-num text-[#7B3FD1]">{wrongStudyCard.ipa}</span> ={' '}
                    <span className="text-[#15803D]">{wrongStudyCard.meaningVi}</span>
                  </div>
                  {wrongStudyCard.example && (
                    <p className="font-semibold text-[#4A443B]">VD: “{wrongStudyCard.example}”</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setBossMood(bossEnraged ? 'angry' : 'idle');
                    setHeroMood('focused');
                    advanceToNextTurn();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#141414] text-white nb-btn font-display font-extrabold text-xs uppercase shrink-0"
                >
                  <span>Đánh lượt tiếp</span>
                  <ArrowRight className="w-4 h-4 text-[#FFE566]" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== VICTORY / DEFEAT RESULT SCREEN ==================== */}
      {(phase === 'victory' || phase === 'defeat') && (
        <div
          className={`border-[3px] border-[#141414] shadow-[8px_8px_0_#141414] p-6 sm:p-8 space-y-5 ${
            phase === 'victory' ? 'bg-[#FFE566]' : 'bg-white'
          }`}
        >
          <div className="text-center space-y-2">
            <div className="flex justify-center">
              <PixelAstroCarrotDuo mood={phase === 'victory' ? 'celebrate' : 'focused'} />
            </div>
            <div className="inline-flex items-center gap-1.5 font-mono-num text-xs font-black px-3 py-1 bg-[#141414] text-[#FFE566]">
              {phase === 'victory' ? (
                <>
                  <Trophy className="w-4 h-4" /> CHIẾN THẮNG! QUÁI VẬT ĐÃ BỊ HẠ GỤC!
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" /> THẤT BẠI TẠM THỜI · PHỤC THÙ NGAY!
                </>
              )}
            </div>
            <h2 className="font-display font-black text-2xl sm:text-3xl text-[#141414]">
              {phase === 'victory'
                ? `Tổng sát thương: ${totalDamage} DMG · ${critCount} đòn Chí mạng!`
                : `Boss còn ${bossHp} HP — Bạn đã gây ${totalDamage} sát thương!`}
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center max-w-2xl mx-auto">
            <div className="p-3 bg-white border-2 border-[#141414]">
              <div className="font-mono-num font-black text-xl text-[#141414]">{hitsLanded}</div>
              <div className="text-[11px] font-bold text-[#4A443B]">Đòn đánh trúng</div>
            </div>
            <div className="p-3 bg-white border-2 border-[#141414]">
              <div className="font-mono-num font-black text-xl text-[#B85600]">{critCount}</div>
              <div className="text-[11px] font-bold text-[#4A443B]">Đòn CRIT ×2</div>
            </div>
            <div className="p-3 bg-white border-2 border-[#141414]">
              <div className="font-mono-num font-black text-xl text-[#7B3FD1]">×{maxCombo}</div>
              <div className="text-[11px] font-bold text-[#4A443B]">Combo cao nhất</div>
            </div>
            <div className="p-3 bg-[#ECFDF5] border-2 border-[#15803D]">
              <div className="font-mono-num font-black text-xl text-[#15803D]">{accuracy}%</div>
              <div className="text-[11px] font-bold text-[#15803D]">Độ chính xác</div>
            </div>
          </div>

          {missedWords.length > 0 && (
            <div className="max-w-2xl mx-auto bg-white border-2 border-[#141414] p-4 space-y-2">
              <div className="font-mono-num text-[11px] font-black uppercase text-[#C81E1E]">
                Các từ Boss đã khai thác lỗ hổng (đã lưu SRS để ôn lại):
              </div>
              <div className="divide-y divide-[#E5E0D5]">
                {missedWords.map((mw) => (
                  <div
                    key={mw.id}
                    className="py-1.5 flex items-center justify-between gap-2 text-xs sm:text-sm font-bold"
                  >
                    <span className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => speak(mw.term)}
                        className="p-1 bg-[#EFF6FF] border border-[#141414]"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-[#1D4ED8]" />
                      </button>
                      <strong>{mw.term}</strong>
                      <span className="font-mono-num text-xs text-[#7B3FD1]">{mw.ipa}</span>
                    </span>
                    <span className="text-[#15803D]">{mw.meaningVi}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="text-center pt-1">
            <button
              type="button"
              onClick={startBattle}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#141414] text-white nb-btn font-display font-black text-sm uppercase"
            >
              <RotateCcw className="w-4 h-4 text-[#FFE566]" />
              <span>{phase === 'victory' ? 'Đấu trận mới' : 'Phục thù Boss ngay'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
