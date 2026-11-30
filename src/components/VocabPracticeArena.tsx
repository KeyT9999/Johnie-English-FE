import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  CheckCircle2,
  Flame,
  Gamepad2,
  Gauge,
  HelpCircle,
  Keyboard,
  Layers,
  ListChecks,
  Rocket,
  RotateCcw,
  Sparkles,
  Swords,
  Timer,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import type { SrsRating, VocabProgressItemDto, VocabWord } from '../types/vocab';
import { recordVocabReviewApi, savePersonalWordApi } from '../services/api';
import { retroSfx } from '../utils/retroSfx';
import { speakEnglish, type AccentCode } from '../utils/speech';
import { AstroMeteorGame } from './AstroMeteorGame';
import { PixelAstroCarrotDuo } from './PixelArtwork';
import { SpaceBossBattleGame } from './SpaceBossBattleGame';

export type VocabPracticeMode = 'flashcard' | 'spelling' | 'match' | 'quiz' | 'meteor' | 'boss';

interface VocabPracticeArenaProps {
  setId: string | null; // null = Personal Wordbook mode
  title: string;
  subtitle?: string;
  gradeLabel?: string;
  unitTitle?: string;
  words: VocabWord[];
  initialProgress?: Record<string, VocabProgressItemDto>;
  initialMode?: VocabPracticeMode;
  onExit: () => void;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildLetterMask(term: string, revealCount: number): string {
  let revealed = 0;
  return term
    .split('')
    .map((ch, idx) => {
      if (ch === ' ' || ch === '-' || ch === "'") return ch;
      if (idx === 0 || revealed < revealCount) {
        if (idx !== 0) revealed++;
        return ch;
      }
      return '_';
    })
    .join(' ');
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderHighlightedExample(example: string, term: string): React.ReactNode {
  if (!example) return null;
  const cleanTerm = term.trim();
  if (!cleanTerm) return example;
  try {
    const regex = new RegExp(`(${escapeRegExp(cleanTerm)}[a-z]*)`, 'gi');
    const parts = example.split(regex);
    return parts.map((p, i) =>
      i % 2 === 1 ? (
        <mark
          key={i}
          className="bg-[#FFE566] text-[#141414] px-1 font-black border-b-2 border-[#141414]"
        >
          {p}
        </mark>
      ) : (
        <React.Fragment key={i}>{p}</React.Fragment>
      )
    );
  } catch {
    return example;
  }
}

function blankTermInExample(example: string, term: string): string | null {
  if (!example || !term.trim()) return null;
  try {
    const regex = new RegExp(`\\b${escapeRegExp(term.trim())}[a-z]*\\b`, 'i');
    if (!regex.test(example)) return null;
    return example.replace(regex, '________');
  } catch {
    return null;
  }
}

const CEFR_BADGE_STYLES: Record<string, string> = {
  A1: 'bg-[#ECFDF5] text-[#15803D] border-[#15803D]',
  A2: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#1D4ED8]',
  B1: 'bg-[#FFE566] text-[#141414] border-[#141414]',
  B2: 'bg-[#FED7AA] text-[#9A3412] border-[#9A3412]',
  C1: 'bg-[#F3E8FF] text-[#7B3FD1] border-[#7B3FD1]',
};

interface QuizQuestion {
  word: VocabWord;
  kind: 'cloze' | 'en_to_vi' | 'vi_to_en';
  prompt: string;
  subPrompt?: string;
  options: { id: string; text: string; isCorrect: boolean }[];
}

interface MatchTile {
  uid: string;
  wordId: string;
  side: 'term' | 'meaning';
  label: string;
  subLabel?: string;
}

export const VocabPracticeArena: React.FC<VocabPracticeArenaProps> = ({
  setId,
  title,
  subtitle,
  gradeLabel,
  unitTitle,
  words,
  initialProgress = {},
  initialMode = 'flashcard',
  onExit,
}) => {
  const [mode, setMode] = useState<VocabPracticeMode>(initialMode);
  const [accent, setAccent] = useState<AccentCode>('US');
  const [slowMode, setSlowMode] = useState(false);
  const [sfxMuted, setSfxMuted] = useState(() => retroSfx.isMuted());
  const [progressMap, setProgressMap] = useState<Record<string, VocabProgressItemDto>>(initialProgress);
  const [sessionXp, setSessionXp] = useState(0);
  const [savedTerms, setSavedTerms] = useState<Set<string>>(new Set());
  const [savingBookmark, setSavingBookmark] = useState<string | null>(null);

  const speechRate = slowMode ? 0.72 : 0.96;

  const speak = useCallback(
    (text: string) => {
      speakEnglish(text, accent, speechRate);
    },
    [accent, speechRate]
  );

  const submitSrsRating = useCallback(
    async (wordId: string, rating: SrsRating) => {
      const xpMap: Record<SrsRating, number> = { AGAIN: 2, HARD: 5, GOOD: 10, EASY: 15 };
      setSessionXp((p) => p + xpMap[rating]);
      if (!setId) return;
      try {
        const res = await recordVocabReviewApi(setId, [{ wordId, rating }]);
        setProgressMap((prev) => ({ ...prev, ...res.updated }));
      } catch {
        // Non-blocking sync
      }
    },
    [setId]
  );

  const handleBookmarkWord = async (word: VocabWord) => {
    setSavingBookmark(word.id);
    try {
      await savePersonalWordApi({ ...word, sourceLabel: title });
      setSavedTerms((prev) => new Set(prev).add(word.term.toLowerCase()));
    } finally {
      setSavingBookmark(null);
    }
  };

  // ==================== MODE 1: FLASHCARD 3D + SRS ====================
  const [onlyDue, setOnlyDue] = useState(false);
  const dueWords = useMemo(
    () =>
      words.filter((w) => {
        const p = progressMap[w.id];
        return !p || p.isDue;
      }),
    [words, progressMap]
  );
  const flashcardDeck = useMemo(
    () => (onlyDue && dueWords.length > 0 ? dueWords : words),
    [onlyDue, dueWords, words]
  );
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [showWordTable, setShowWordTable] = useState(false);

  const activeCard = flashcardDeck[Math.min(cardIdx, Math.max(0, flashcardDeck.length - 1))];

  useEffect(() => {
    setCardIdx(0);
    setFlipped(false);
  }, [onlyDue, words.length]);

  const handleRateFlashcard = useCallback(
    (rating: SrsRating) => {
      if (!activeCard) return;
      void submitSrsRating(activeCard.id, rating);
      setFlipped(false);
      setCardIdx((prev) => (prev + 1 < flashcardDeck.length ? prev + 1 : 0));
    },
    [activeCard, flashcardDeck.length, submitSrsRating]
  );

  // Keyboard shortcuts in Flashcard mode (Space = Flip, R = Speak, 1/2/3/4 = SRS Rate, Left/Right = Nav)
  useEffect(() => {
    if (mode !== 'flashcard' || !activeCard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setFlipped((p) => !p);
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        speak(activeCard.term);
      } else if (e.key === 'ArrowRight') {
        setFlipped(false);
        setCardIdx((p) => (p + 1) % flashcardDeck.length);
      } else if (e.key === 'ArrowLeft') {
        setFlipped(false);
        setCardIdx((p) => (p - 1 + flashcardDeck.length) % flashcardDeck.length);
      } else if (flipped && ['1', '2', '3', '4'].includes(e.key)) {
        const ratings: SrsRating[] = ['AGAIN', 'HARD', 'GOOD', 'EASY'];
        handleRateFlashcard(ratings[Number(e.key) - 1]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, activeCard, flipped, flashcardDeck.length, handleRateFlashcard, speak]);

  // ==================== MODE 2: SPELLING / LISTENING DICTATION ====================
  const [spellingQueue, setSpellingQueue] = useState<VocabWord[]>(() => shuffleArray(words));
  const [spellIdx, setSpellIdx] = useState(0);
  const [spellInput, setSpellInput] = useState('');
  const [spellHintLevel, setSpellHintLevel] = useState(0);
  const [spellResult, setSpellResult] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [spellStats, setSpellStats] = useState({ correct: 0, wrong: 0 });
  const spellInputRef = useRef<HTMLInputElement | null>(null);

  const activeSpellWord = spellingQueue[spellIdx];

  useEffect(() => {
    if (mode === 'spelling' && activeSpellWord && spellResult === 'idle') {
      const t = window.setTimeout(() => {
        speak(activeSpellWord.term);
        spellInputRef.current?.focus();
      }, 150);
      return () => window.clearTimeout(t);
    }
  }, [mode, spellIdx, activeSpellWord, spellResult, speak]);

  const handleCheckSpelling = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSpellWord) return;
    if (spellResult !== 'idle') {
      // Advance to next word
      setSpellIdx((p) => p + 1);
      setSpellInput('');
      setSpellHintLevel(0);
      setSpellResult('idle');
      return;
    }

    const userAns = spellInput.trim().toLowerCase().replace(/\s+/g, ' ');
    const expected = activeSpellWord.term.trim().toLowerCase().replace(/\s+/g, ' ');
    const ok = userAns === expected;
    setSpellResult(ok ? 'correct' : 'wrong');
    setSpellStats((p) => ({
      correct: p.correct + (ok ? 1 : 0),
      wrong: p.wrong + (ok ? 0 : 1),
    }));
    speak(activeSpellWord.term);
    void submitSrsRating(
      activeSpellWord.id,
      ok ? (spellHintLevel > 0 ? 'HARD' : 'GOOD') : 'AGAIN'
    );
  };

  const resetSpelling = () => {
    setSpellingQueue(shuffleArray(words));
    setSpellIdx(0);
    setSpellInput('');
    setSpellHintLevel(0);
    setSpellResult('idle');
    setSpellStats({ correct: 0, wrong: 0 });
  };

  // ==================== MODE 3: SPEED MATCH GAME ====================
  const [matchRound, setMatchRound] = useState(1);
  const [matchTiles, setMatchTiles] = useState<MatchTile[]>([]);
  const [matchedIds, setMatchedIds] = useState<Set<string>>(new Set());
  const [selectedTile, setSelectedTile] = useState<MatchTile | null>(null);
  const [wrongPair, setWrongPair] = useState<[string, string] | null>(null);
  const [matchElapsedMs, setMatchElapsedMs] = useState(0);
  const [matchBestMs, setMatchBestMs] = useState<number | null>(null);
  const [matchCombo, setMatchCombo] = useState(0);
  const [matchMistakes, setMatchMistakes] = useState(0);
  const [matchRunning, setMatchRunning] = useState(false);
  const matchStartRef = useRef<number>(0);

  const startNewMatchRound = useCallback(
    (roundNum = 1) => {
      const sample = shuffleArray(words).slice(0, Math.min(6, words.length));
      const tiles: MatchTile[] = [];
      sample.forEach((w) => {
        tiles.push({
          uid: `t_${w.id}`,
          wordId: w.id,
          side: 'term',
          label: w.term,
          subLabel: w.ipa || `(${w.partOfSpeech})`,
        });
        tiles.push({
          uid: `m_${w.id}`,
          wordId: w.id,
          side: 'meaning',
          label: w.meaningVi,
        });
      });
      setMatchRound(roundNum);
      setMatchTiles(shuffleArray(tiles));
      setMatchedIds(new Set());
      setSelectedTile(null);
      setWrongPair(null);
      setMatchCombo(0);
      setMatchMistakes(0);
      setMatchElapsedMs(0);
      matchStartRef.current = Date.now();
      setMatchRunning(true);
    },
    [words]
  );

  useEffect(() => {
    if (mode === 'match' && matchTiles.length === 0 && words.length > 0) {
      startNewMatchRound(1);
    }
  }, [mode, matchTiles.length, words.length, startNewMatchRound]);

  useEffect(() => {
    if (mode !== 'match' || !matchRunning) return;
    const id = window.setInterval(() => {
      setMatchElapsedMs(Date.now() - matchStartRef.current);
    }, 100);
    return () => window.clearInterval(id);
  }, [mode, matchRunning]);

  const matchTotalPairs = matchTiles.length / 2;
  const matchCompleted = matchTotalPairs > 0 && matchedIds.size === matchTotalPairs;

  const handleSelectTile = (tile: MatchTile) => {
    if (matchedIds.has(tile.wordId) || wrongPair) return;
    if (tile.side === 'term') speak(tile.label);

    if (!selectedTile) {
      setSelectedTile(tile);
      return;
    }
    if (selectedTile.uid === tile.uid) {
      setSelectedTile(null);
      return;
    }
    if (selectedTile.side === tile.side) {
      setSelectedTile(tile);
      return;
    }

    if (selectedTile.wordId === tile.wordId) {
      const nextMatched = new Set(matchedIds);
      nextMatched.add(tile.wordId);
      setMatchedIds(nextMatched);
      setSelectedTile(null);
      setMatchCombo((c) => c + 1);
      void submitSrsRating(tile.wordId, 'GOOD');

      if (nextMatched.size === matchTotalPairs) {
        const finalMs = Date.now() - matchStartRef.current;
        setMatchElapsedMs(finalMs);
        setMatchRunning(false);
        setMatchBestMs((prev) => (prev === null || finalMs < prev ? finalMs : prev));
      }
    } else {
      setWrongPair([selectedTile.uid, tile.uid]);
      setMatchCombo(0);
      setMatchMistakes((m) => m + 1);
      matchStartRef.current -= 1500; // +1.5s penalty
      window.setTimeout(() => {
        setWrongPair(null);
        setSelectedTile(null);
      }, 450);
    }
  };

  // ==================== MODE 4: CONTEXTUAL SMART QUIZ ====================
  const buildQuizQuestions = useCallback(
    (sourceWords: VocabWord[]): QuizQuestion[] => {
      return shuffleArray(sourceWords).map((target, idx) => {
        const distractors = shuffleArray(words.filter((w) => w.id !== target.id)).slice(0, 3);
        const clozeSentence = blankTermInExample(target.example, target.term);

        if (clozeSentence && idx % 3 === 0) {
          return {
            word: target,
            kind: 'cloze',
            prompt: clozeSentence,
            subPrompt: target.exampleVi || 'Chọn từ thích hợp điền vào chỗ trống',
            options: shuffleArray([
              { id: target.id, text: target.term, isCorrect: true },
              ...distractors.map((d) => ({ id: d.id, text: d.term, isCorrect: false })),
            ]),
          };
        }

        if (idx % 2 === 0) {
          return {
            word: target,
            kind: 'en_to_vi',
            prompt: target.term,
            subPrompt: `${target.ipa ? `${target.ipa} · ` : ''}(${target.partOfSpeech}) — Chọn nghĩa tiếng Việt đúng`,
            options: shuffleArray([
              { id: target.id, text: target.meaningVi, isCorrect: true },
              ...distractors.map((d) => ({ id: d.id, text: d.meaningVi, isCorrect: false })),
            ]),
          };
        }

        return {
          word: target,
          kind: 'vi_to_en',
          prompt: target.meaningVi,
          subPrompt: `(${target.partOfSpeech}) — Chọn từ tiếng Anh tương ứng`,
          options: shuffleArray([
            { id: target.id, text: target.term, isCorrect: true },
            ...distractors.map((d) => ({ id: d.id, text: d.term, isCorrect: false })),
          ]),
        };
      });
    },
    [words]
  );

  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>(() => buildQuizQuestions(words));
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizPickedId, setQuizPickedId] = useState<string | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizWrongWords, setQuizWrongWords] = useState<VocabWord[]>([]);

  const activeQuizQ = quizQuestions[quizIdx];

  const handleAnswerQuiz = (opt: { id: string; isCorrect: boolean }) => {
    if (quizPickedId || !activeQuizQ) return;
    setQuizPickedId(opt.id);
    speak(activeQuizQ.word.term);
    if (opt.isCorrect) {
      setQuizScore((s) => s + 1);
      void submitSrsRating(activeQuizQ.word.id, 'GOOD');
    } else {
      setQuizWrongWords((prev) =>
        prev.some((w) => w.id === activeQuizQ.word.id) ? prev : [...prev, activeQuizQ.word]
      );
      void submitSrsRating(activeQuizQ.word.id, 'AGAIN');
    }
  };

  const restartQuiz = (subset?: VocabWord[]) => {
    setQuizQuestions(buildQuizQuestions(subset && subset.length > 0 ? subset : words));
    setQuizIdx(0);
    setQuizPickedId(null);
    setQuizScore(0);
    setQuizWrongWords([]);
  };

  const masteredTotal = useMemo(
    () => words.filter((w) => progressMap[w.id]?.mastery === 'MASTERED').length,
    [words, progressMap]
  );

  return (
    <div className="min-h-[calc(100vh-68px)] bg-[#FFF9ED] pb-16">
      {/* Sticky Arena Top Bar */}
      <div className="sticky top-[68px] z-[60] bg-white border-b-[3px] border-[#141414]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onExit}
              aria-label="Quay lại"
              className="w-9 h-9 bg-[#FFF9ED] border-2 border-[#141414] flex items-center justify-center hover:bg-[#FFE566] nb-focus shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                {gradeLabel && (
                  <span className="font-mono-num text-[10px] font-black px-1.5 py-0.5 bg-[#7B3FD1] text-white">
                    {gradeLabel}
                  </span>
                )}
                {unitTitle && (
                  <span className="font-mono-num text-[10px] font-bold text-[#4A443B] truncate">
                    {unitTitle}
                  </span>
                )}
              </div>
              <h1 className="font-display font-black text-sm sm:text-base text-[#141414] truncate">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Accent & Speed Controls */}
            <div className="inline-flex border-2 border-[#141414] overflow-hidden">
              {(['US', 'UK'] as AccentCode[]).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setAccent(a)}
                  className={`px-2.5 py-1 font-mono-num text-xs font-black transition-colors ${
                    accent === a ? 'bg-[#141414] text-[#FFE566]' : 'bg-white text-[#141414] hover:bg-[#FFF9ED]'
                  }`}
                >
                  {a}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSlowMode((p) => !p)}
              title="Chuyển tốc độ phát âm (Chậm 0.72x / Chuẩn 1.0x)"
              className={`inline-flex items-center gap-1 px-2.5 py-1 border-2 border-[#141414] font-mono-num text-xs font-bold ${
                slowMode ? 'bg-[#FFE566] text-[#141414]' : 'bg-white text-[#4A443B] hover:bg-[#FFF9ED]'
              }`}
            >
              <Gauge className="w-3.5 h-3.5" />
              <span>{slowMode ? '0.7x' : '1.0x'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSfxMuted((prev) => {
                  const next = !prev;
                  retroSfx.setMuted(next);
                  return next;
                });
              }}
              title={sfxMuted ? 'Bật âm thanh game 8-bit' : 'Tắt âm thanh game 8-bit'}
              className={`inline-flex items-center gap-1 px-2.5 py-1 border-2 border-[#141414] font-mono-num text-xs font-bold ${
                sfxMuted ? 'bg-[#FEF2F2] text-[#C81E1E]' : 'bg-white text-[#141414] hover:bg-[#FFF9ED]'
              }`}
            >
              {sfxMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{sfxMuted ? 'SFX Tắt' : 'SFX 8-bit'}</span>
            </button>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#ECFDF5] border-2 border-[#15803D] font-mono-num text-xs font-black text-[#15803D]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>+{sessionXp} XP</span>
            </div>

            {setId && (
              <div className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 bg-[#FFF9ED] border-2 border-[#141414] font-mono-num text-xs font-bold text-[#141414]">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                <span>
                  {masteredTotal}/{words.length} thuộc
                </span>
              </div>
            )}
          </div>
        </div>

        {/* 6 Practice & Arcade Game Mode Tabs */}
        <div className="bg-[#FFF9ED] border-t-2 border-[#141414]">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center gap-2 overflow-x-auto">
            {(
              [
                {
                  id: 'flashcard',
                  label: 'Flashcard 3D · SRS',
                  icon: <Layers className="w-4 h-4" />,
                  activeBg: 'bg-[#7B3FD1] text-white',
                },
                {
                  id: 'spelling',
                  label: 'Nghe & Gõ',
                  icon: <Keyboard className="w-4 h-4" />,
                  activeBg: 'bg-[#2F63E0] text-white',
                },
                {
                  id: 'match',
                  label: 'Ghép cặp',
                  icon: <Gamepad2 className="w-4 h-4" />,
                  activeBg: 'bg-[#FFE566] text-[#141414]',
                },
                {
                  id: 'quiz',
                  label: 'Trắc nghiệm',
                  icon: <ListChecks className="w-4 h-4" />,
                  activeBg: 'bg-[#118259] text-white',
                },
                {
                  id: 'meteor',
                  label: 'Bắn Thiên Thạch',
                  icon: <Rocket className="w-4 h-4" />,
                  activeBg: 'bg-[#ED7A13] text-[#141414]',
                },
                {
                  id: 'boss',
                  label: 'Đấu Trùm Boss',
                  icon: <Swords className="w-4 h-4" />,
                  activeBg: 'bg-[#C81E1E] text-white',
                },
              ] as const
            ).map((tab) => {
              const active = mode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMode(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 border-2 font-display font-extrabold text-xs whitespace-nowrap transition-all nb-focus ${
                    active
                      ? `${tab.activeBg} border-[#141414] shadow-[3px_3px_0_#141414]`
                      : 'bg-white text-[#141414] border-[#141414] hover:bg-[#FFE566]'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Arena Stage */}
      <div className="max-w-[960px] mx-auto px-4 sm:px-6 pt-7 space-y-6">
        {/* ==================== MODE 1: 3D FLASHCARD + SRS ==================== */}
        {mode === 'flashcard' && activeCard && (
          <div className="space-y-5">
            {/* Deck Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="font-mono-num text-xs font-black px-2.5 py-1 bg-[#141414] text-[#FFE566]">
                  THẺ {cardIdx + 1} / {flashcardDeck.length}
                </span>
                {setId && dueWords.length > 0 && dueWords.length < words.length && (
                  <button
                    type="button"
                    onClick={() => setOnlyDue((p) => !p)}
                    className={`px-3 py-1 border-2 border-[#141414] font-display font-bold text-xs ${
                      onlyDue ? 'bg-[#FFE566] text-[#141414]' : 'bg-white text-[#4A443B]'
                    }`}
                  >
                    {onlyDue ? `Đang ôn từ đến hạn (${dueWords.length})` : `Chỉ ôn từ cần nhớ (${dueWords.length})`}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs font-mono-num font-bold text-[#4A443B]">
                <span className="hidden sm:inline">Phím tắt: Space (lật) · R (nghe) · 1–4 (đánh giá)</span>
                <button
                  type="button"
                  onClick={() => setShowWordTable((p) => !p)}
                  className="px-3 py-1 bg-white border-2 border-[#141414] font-display font-bold text-xs text-[#141414] hover:bg-[#FFE566]"
                >
                  {showWordTable ? 'Ẩn bảng từ' : `Xem tất cả ${words.length} từ`}
                </button>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="h-3 bg-white border-2 border-[#141414] overflow-hidden">
              <div
                className="h-full bg-[#7B3FD1] transition-all duration-300"
                style={{ width: `${((cardIdx + 1) / flashcardDeck.length) * 100}%` }}
              />
            </div>

            {/* 3D Flip Card */}
            <div className="vocab-perspective">
              <div
                onClick={() => setFlipped((p) => !p)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') setFlipped((p) => !p);
                }}
                aria-label="Lật thẻ từ vựng"
                className={`vocab-card-3d cursor-pointer min-h-[380px] sm:min-h-[410px] ${
                  flipped ? 'is-flipped' : ''
                }`}
              >
                {/* FRONT FACE */}
                <div className="vocab-card-face absolute inset-0 bg-white border-[3px] border-[#141414] shadow-[8px_8px_0_#141414] p-6 sm:p-8 flex flex-col justify-between">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-mono-num text-xs font-black px-2 py-0.5 border-2 ${
                          CEFR_BADGE_STYLES[activeCard.level] ?? CEFR_BADGE_STYLES.B1
                        }`}
                      >
                        {activeCard.level}
                      </span>
                      <span className="font-mono-num text-xs font-bold px-2 py-0.5 bg-[#FFF9ED] border-2 border-[#141414] text-[#141414]">
                        ({activeCard.partOfSpeech})
                      </span>
                      {progressMap[activeCard.id] && (
                        <span
                          className={`font-mono-num text-[11px] font-bold px-2 py-0.5 border ${
                            progressMap[activeCard.id].mastery === 'MASTERED'
                              ? 'bg-[#ECFDF5] border-[#15803D] text-[#15803D]'
                              : 'bg-[#FFFBEB] border-[#9A5B00] text-[#9A5B00]'
                          }`}
                        >
                          {progressMap[activeCard.id].mastery === 'MASTERED'
                            ? 'ĐÃ THUỘC'
                            : 'ĐANG ÔN'}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleBookmarkWord(activeCard);
                      }}
                      disabled={savingBookmark === activeCard.id}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 border-2 border-[#141414] font-display font-bold text-xs ${
                        savedTerms.has(activeCard.term.toLowerCase())
                          ? 'bg-[#FFE566] text-[#141414]'
                          : 'bg-white text-[#4A443B] hover:bg-[#FFF9ED]'
                      }`}
                    >
                      {savedTerms.has(activeCard.term.toLowerCase()) ? (
                        <BookmarkCheck className="w-3.5 h-3.5" />
                      ) : (
                        <Bookmark className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {savedTerms.has(activeCard.term.toLowerCase()) ? 'Đã lưu Sổ từ' : 'Lưu Sổ từ'}
                      </span>
                    </button>
                  </div>

                  {/* Center Term + IPA + Big Speaker Buttons */}
                  <div className="text-center space-y-4 my-auto py-4">
                    <h2 className="font-display font-black text-3xl sm:text-5xl text-[#141414] tracking-tight break-words">
                      {activeCard.term}
                    </h2>
                    {activeCard.ipa && (
                      <div className="font-mono-num text-base sm:text-lg font-bold text-[#7B3FD1]">
                        {activeCard.ipa}
                      </div>
                    )}

                    <div className="flex items-center justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakEnglish(activeCard.term, 'US', speechRate);
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-[#EFF6FF] text-[#1D4ED8] border-2 border-[#141414] shadow-[3px_3px_0_#141414] font-display font-extrabold text-xs hover:bg-[#DBEAFE] nb-focus"
                      >
                        <Volume2 className="w-4 h-4" />
                        <span>Nghe giọng Mỹ (US)</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speakEnglish(activeCard.term, 'UK', speechRate);
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-[#ECFDF5] text-[#15803D] border-2 border-[#141414] shadow-[3px_3px_0_#141414] font-display font-extrabold text-xs hover:bg-[#D1FAE5] nb-focus"
                      >
                        <Volume2 className="w-4 h-4" />
                        <span>Nghe giọng Anh (UK)</span>
                      </button>
                    </div>
                  </div>

                  <div className="text-center font-mono-num text-xs font-bold text-[#6B655B] pt-2 border-t-2 border-dashed border-[#D6D1C7]">
                    Bấm vào thẻ (hoặc nhấn phím Space) để lật xem nghĩa, ví dụ & Collocations →
                  </div>
                </div>

                {/* BACK FACE */}
                <div className="vocab-card-face vocab-card-back absolute inset-0 bg-[#FFF9E3] border-[3px] border-[#141414] shadow-[8px_8px_0_#141414] p-6 sm:p-7 flex flex-col justify-between overflow-y-auto">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3 pb-3 border-b-2 border-[#141414]">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-display font-black text-xl text-[#141414]">
                            {activeCard.term}
                          </span>
                          <span className="font-mono-num text-xs font-bold text-[#7B3FD1]">
                            {activeCard.ipa}
                          </span>
                          <span className="font-mono-num text-[11px] font-bold px-1.5 py-0.5 bg-white border border-[#141414]">
                            ({activeCard.partOfSpeech})
                          </span>
                        </div>
                        <div className="font-display font-black text-2xl sm:text-3xl text-[#15803D] mt-1">
                          {activeCard.meaningVi}
                        </div>
                        {activeCard.definitionEn && (
                          <p className="text-xs sm:text-sm font-semibold text-[#4A443B] mt-1">
                            {activeCard.definitionEn}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          speak(activeCard.term);
                        }}
                        aria-label="Nghe lại phát âm"
                        className="w-10 h-10 bg-white border-2 border-[#141414] shadow-[2px_2px_0_#141414] flex items-center justify-center hover:bg-[#FFE566] shrink-0"
                      >
                        <Volume2 className="w-5 h-5 text-[#141414]" />
                      </button>
                    </div>

                    {activeCard.example && (
                      <div className="p-3.5 bg-white border-2 border-[#141414] space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm sm:text-base font-bold text-[#141414] leading-relaxed">
                            “{renderHighlightedExample(activeCard.example, activeCard.term)}”
                          </p>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              speak(activeCard.example);
                            }}
                            title="Nghe cả câu ví dụ"
                            className="p-1.5 bg-[#FFF9ED] border border-[#141414] hover:bg-[#FFE566] shrink-0"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        {activeCard.exampleVi && (
                          <p className="text-xs font-semibold text-[#4A443B]">
                            → {activeCard.exampleVi}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Collocations, Word Family, Synonyms */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {activeCard.collocations.length > 0 && (
                        <div className="p-2.5 bg-white border-2 border-[#141414]">
                          <div className="font-mono-num text-[10px] font-black uppercase text-[#7B3FD1] mb-1.5">
                            Collocations (bấm để nghe)
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {activeCard.collocations.map((col) => (
                              <button
                                key={col}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  speak(col);
                                }}
                                className="text-[11px] font-bold px-1.5 py-0.5 bg-[#F3E8FF] border border-[#141414] hover:bg-[#FFE566] text-left"
                              >
                                {col}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {activeCard.wordFamily.length > 0 && (
                        <div className="p-2.5 bg-white border-2 border-[#141414]">
                          <div className="font-mono-num text-[10px] font-black uppercase text-[#536632] mb-1.5">
                            Word Family
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {activeCard.wordFamily.map((wf) => (
                              <span
                                key={wf}
                                className="text-[11px] font-bold px-1.5 py-0.5 bg-[#ECFDF5] border border-[#15803D] text-[#141414]"
                              >
                                {wf}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {activeCard.synonyms.length > 0 && (
                        <div className="p-2.5 bg-white border-2 border-[#141414]">
                          <div className="font-mono-num text-[10px] font-black uppercase text-[#B85600] mb-1.5">
                            Đồng nghĩa (Synonyms)
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {activeCard.synonyms.map((syn) => (
                              <span
                                key={syn}
                                className="text-[11px] font-bold px-1.5 py-0.5 bg-[#FFF9ED] border border-[#141414] text-[#141414]"
                              >
                                {syn}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-center font-mono-num text-[11px] font-bold text-[#4A443B] pt-3">
                    Đánh giá mức độ ghi nhớ của bạn bên dưới để SRS tự hẹn lịch ôn ↓
                  </div>
                </div>
              </div>
            </div>

            {/* SRS 4-Button Rating Bar + Prev/Next */}
            <div className="space-y-3">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <button
                  type="button"
                  onClick={() => handleRateFlashcard('AGAIN')}
                  className="p-3 bg-[#FEF2F2] border-2 border-[#141414] shadow-[4px_4px_0_#141414] hover:bg-[#FEE2E2] text-left nb-interactive nb-focus"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display font-black text-sm text-[#C81E1E]">Quên rồi</span>
                    <span className="font-mono-num text-[10px] font-black px-1.5 py-0.5 bg-white border border-[#141414]">
                      1
                    </span>
                  </div>
                  <div className="font-mono-num text-[11px] font-bold text-[#4A443B] mt-0.5">
                    Ôn lại sau 10 phút
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleRateFlashcard('HARD')}
                  className="p-3 bg-[#FFFBEB] border-2 border-[#141414] shadow-[4px_4px_0_#141414] hover:bg-[#FEF3C7] text-left nb-interactive nb-focus"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display font-black text-sm text-[#9A5B00]">Mơ hồ</span>
                    <span className="font-mono-num text-[10px] font-black px-1.5 py-0.5 bg-white border border-[#141414]">
                      2
                    </span>
                  </div>
                  <div className="font-mono-num text-[11px] font-bold text-[#4A443B] mt-0.5">
                    Nhắc lại sau 1 ngày
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleRateFlashcard('GOOD')}
                  className="p-3 bg-[#EFF6FF] border-2 border-[#141414] shadow-[4px_4px_0_#141414] hover:bg-[#DBEAFE] text-left nb-interactive nb-focus"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display font-black text-sm text-[#1D4ED8]">Nhớ tốt</span>
                    <span className="font-mono-num text-[10px] font-black px-1.5 py-0.5 bg-white border border-[#141414]">
                      3
                    </span>
                  </div>
                  <div className="font-mono-num text-[11px] font-bold text-[#4A443B] mt-0.5">
                    Nhắc lại sau 3 ngày
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleRateFlashcard('EASY')}
                  className="p-3 bg-[#ECFDF5] border-2 border-[#141414] shadow-[4px_4px_0_#141414] hover:bg-[#D1FAE5] text-left nb-interactive nb-focus"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display font-black text-sm text-[#15803D]">Thuộc lòng</span>
                    <span className="font-mono-num text-[10px] font-black px-1.5 py-0.5 bg-white border border-[#141414]">
                      4
                    </span>
                  </div>
                  <div className="font-mono-num text-[11px] font-bold text-[#4A443B] mt-0.5">
                    Nhắc lại sau 7+ ngày
                  </div>
                </button>
              </div>

              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    setFlipped(false);
                    setCardIdx((p) => (p - 1 + flashcardDeck.length) % flashcardDeck.length);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border-2 border-[#141414] font-display font-bold text-xs hover:bg-[#FFE566]"
                >
                  <ArrowLeft className="w-4 h-4" /> Thẻ trước
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFlipped(false);
                    setCardIdx((p) => (p + 1) % flashcardDeck.length);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border-2 border-[#141414] font-display font-bold text-xs hover:bg-[#FFE566]"
                >
                  Thẻ tiếp <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Expandable Full Word List Reference */}
            {showWordTable && (
              <div className="bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] overflow-hidden">
                <div className="px-4 py-3 bg-[#FFF9E3] border-b-2 border-[#141414] font-display font-black text-sm uppercase">
                  Bảng toàn bộ {words.length} từ trong bộ ({subtitle || title})
                </div>
                <div className="divide-y divide-[#E5E0D5]">
                  {words.map((w, i) => (
                    <div
                      key={w.id}
                      className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#FFF9ED]"
                    >
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="font-mono-num text-xs font-bold text-[#6B655B] w-6">
                          {i + 1}.
                        </span>
                        <button
                          type="button"
                          onClick={() => speak(w.term)}
                          className="p-1.5 bg-[#EFF6FF] border border-[#141414] hover:bg-[#FFE566]"
                          aria-label={`Nghe ${w.term}`}
                        >
                          <Volume2 className="w-3.5 h-3.5 text-[#1D4ED8]" />
                        </button>
                        <span className="font-display font-black text-sm text-[#141414]">
                          {w.term}
                        </span>
                        <span className="font-mono-num text-xs text-[#7B3FD1]">{w.ipa}</span>
                        <span className="font-mono-num text-[11px] text-[#4A443B]">
                          ({w.partOfSpeech})
                        </span>
                      </div>
                      <span className="text-sm font-bold text-[#15803D] sm:text-right">
                        {w.meaningVi}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== MODE 2: LISTENING DICTATION & SPELLING ==================== */}
        {mode === 'spelling' && (
          <div>
            {!activeSpellWord ? (
              <div className="bg-white border-[3px] border-[#141414] shadow-[8px_8px_0_#141414] p-8 text-center space-y-5">
                <div className="flex justify-center">
                  <PixelAstroCarrotDuo mood="celebrate" />
                </div>
                <h2 className="font-display font-black text-2xl sm:text-3xl text-[#141414]">
                  Hoàn thành luyện Nghe & Gõ chính tả!
                </h2>
                <div className="inline-flex items-center gap-4 px-5 py-3 bg-[#FFF9ED] border-2 border-[#141414] font-mono-num text-sm font-black">
                  <span className="text-[#15803D]">Đúng: {spellStats.correct}</span>
                  <span>·</span>
                  <span className="text-[#C81E1E]">Sai: {spellStats.wrong}</span>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={resetSpelling}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#141414] text-white nb-btn font-display font-extrabold text-sm uppercase"
                  >
                    <RotateCcw className="w-4 h-4 text-[#FFE566]" /> Luyện lại vòng mới
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleCheckSpelling}
                className="bg-white border-[3px] border-[#141414] shadow-[8px_8px_0_#141414] overflow-hidden"
              >
                <div className="px-6 py-4 bg-[#2F63E0] text-white border-b-[3px] border-[#141414] flex items-center justify-between">
                  <span className="font-display font-black text-sm uppercase">
                    Nghe phát âm & gõ đúng chính tả tiếng Anh
                  </span>
                  <span className="font-mono-num text-xs font-black px-2 py-0.5 bg-[#141414] text-[#FFE566]">
                    {spellIdx + 1} / {spellingQueue.length}
                  </span>
                </div>

                <div className="p-6 sm:p-8 space-y-6">
                  <div className="text-center space-y-3">
                    <div className="flex items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={() => speak(activeSpellWord.term)}
                        className="inline-flex items-center gap-2 px-5 py-3 bg-[#FFE566] text-[#141414] nb-btn nb-focus font-display font-black text-sm uppercase"
                      >
                        <Volume2 className="w-5 h-5" /> Nghe phát âm ({accent})
                      </button>
                      <button
                        type="button"
                        onClick={() => speakEnglish(activeSpellWord.term, accent, 0.68)}
                        className="px-3.5 py-3 bg-[#FFF9ED] border-2 border-[#141414] font-mono-num text-xs font-bold hover:bg-[#FFE566]"
                      >
                        Nghe chậm
                      </button>
                    </div>

                    <div className="pt-2">
                      <span className="font-mono-num text-xs font-bold px-2 py-0.5 bg-[#FFF9ED] border border-[#141414]">
                        ({activeSpellWord.partOfSpeech}) · {activeSpellWord.level}
                      </span>
                      <div className="font-display font-black text-2xl sm:text-3xl text-[#141414] mt-2">
                        {activeSpellWord.meaningVi}
                      </div>
                      {activeSpellWord.definitionEn && (
                        <p className="text-xs font-semibold text-[#4A443B] mt-1">
                          {activeSpellWord.definitionEn}
                        </p>
                      )}
                    </div>

                    <div className="font-mono-num text-base sm:text-lg font-black tracking-widest text-[#7B3FD1] bg-[#F3E8FF] inline-block px-4 py-1.5 border-2 border-[#141414]">
                      {buildLetterMask(activeSpellWord.term, spellHintLevel)}
                    </div>
                  </div>

                  <div className="max-w-lg mx-auto space-y-3">
                    <input
                      ref={spellInputRef}
                      type="text"
                      autoComplete="off"
                      spellCheck={false}
                      disabled={spellResult !== 'idle'}
                      value={spellInput}
                      onChange={(e) => setSpellInput(e.target.value)}
                      placeholder="Gõ từ tiếng Anh bạn nghe được..."
                      className={`w-full px-4 py-3.5 text-center font-mono-num text-lg font-black border-[3px] border-[#141414] nb-focus ${
                        spellResult === 'correct'
                          ? 'bg-[#ECFDF5] text-[#15803D]'
                          : spellResult === 'wrong'
                            ? 'bg-[#FEF2F2] text-[#C81E1E]'
                            : 'bg-white text-[#141414]'
                      }`}
                    />

                    {spellResult !== 'idle' && (
                      <div
                        className={`p-4 border-2 space-y-1.5 ${
                          spellResult === 'correct'
                            ? 'bg-[#ECFDF5] border-[#15803D]'
                            : 'bg-[#FEF2F2] border-[#C81E1E]'
                        }`}
                      >
                        <div className="flex items-center gap-2 font-display font-black text-sm">
                          {spellResult === 'correct' ? (
                            <>
                              <CheckCircle2 className="w-5 h-5 text-[#15803D]" />
                              <span className="text-[#15803D]">Chính xác tuyệt đối!</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-5 h-5 text-[#C81E1E]" />
                              <span className="text-[#C81E1E]">
                                Đáp án đúng:{' '}
                                <span className="underline text-[#141414]">
                                  {activeSpellWord.term}
                                </span>{' '}
                                {activeSpellWord.ipa}
                              </span>
                            </>
                          )}
                        </div>
                        {activeSpellWord.example && (
                          <p className="text-xs font-semibold text-[#141414]">
                            VD: {renderHighlightedExample(activeSpellWord.example, activeSpellWord.term)}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between gap-3 pt-1">
                      {spellResult === 'idle' ? (
                        <button
                          type="button"
                          onClick={() => setSpellHintLevel((h) => h + 1)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#FFF9ED] border-2 border-[#141414] font-display font-bold text-xs hover:bg-[#FFE566]"
                        >
                          <HelpCircle className="w-4 h-4" /> Gợi ý thêm 1 chữ
                        </button>
                      ) : (
                        <span className="font-mono-num text-xs font-bold text-[#4A443B]">
                          Nhấn Enter để sang từ tiếp
                        </span>
                      )}

                      <button
                        type="submit"
                        disabled={spellResult === 'idle' && !spellInput.trim()}
                        className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#141414] text-white nb-btn nb-focus font-display font-extrabold text-xs uppercase disabled:opacity-45"
                      >
                        <span>{spellResult === 'idle' ? 'Kiểm tra' : 'Từ tiếp theo'}</span>
                        <ArrowRight className="w-4 h-4 text-[#FFE566]" />
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            )}
          </div>
        )}

        {/* ==================== MODE 3: SPEED MATCH GAME ==================== */}
        {mode === 'match' && (
          <div className="space-y-4">
            <div className="bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#141414] text-[#FFE566] font-mono-num text-sm font-black">
                  <Timer className="w-4 h-4" />
                  {(matchElapsedMs / 1000).toFixed(1)}s
                </span>
                {matchCombo >= 2 && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#FFE566] border-2 border-[#141414] font-mono-num text-xs font-black">
                    <Flame className="w-3.5 h-3.5 text-[#D13D22]" /> COMBO ×{matchCombo}
                  </span>
                )}
                {matchBestMs !== null && (
                  <span className="font-mono-num text-xs font-bold text-[#15803D]">
                    Kỷ lục: {(matchBestMs / 1000).toFixed(1)}s
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="font-mono-num text-xs font-bold text-[#4A443B]">
                  Vòng {matchRound} · Đã ghép {matchedIds.size}/{matchTotalPairs}
                </span>
                <button
                  type="button"
                  onClick={() => startNewMatchRound(matchRound + 1)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#FFF9ED] border-2 border-[#141414] font-display font-bold text-xs hover:bg-[#FFE566]"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Đổi bộ mới
                </button>
              </div>
            </div>

            {matchCompleted ? (
              <div className="bg-[#FFE566] border-[3px] border-[#141414] shadow-[8px_8px_0_#141414] p-8 text-center space-y-4">
                <div className="flex justify-center">
                  <PixelAstroCarrotDuo mood="celebrate" />
                </div>
                <div className="inline-flex items-center gap-1.5 font-mono-num text-xs font-black px-3 py-1 bg-[#141414] text-[#FFE566]">
                  <Trophy className="w-4 h-4" /> HOÀN THÀNH VÒNG {matchRound}!
                </div>
                <h2 className="font-display font-black text-3xl text-[#141414]">
                  {(matchElapsedMs / 1000).toFixed(1)} giây
                </h2>
                <p className="text-sm font-bold text-[#141414]">
                  Ghép đúng {matchTotalPairs}/{matchTotalPairs} cặp từ · Lỗi nhầm: {matchMistakes}
                </p>
                <button
                  type="button"
                  onClick={() => startNewMatchRound(matchRound + 1)}
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#141414] text-white nb-btn font-display font-extrabold text-sm uppercase"
                >
                  <Gamepad2 className="w-4 h-4 text-[#FFE566]" /> Chơi vòng tiếp theo
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {matchTiles.map((tile) => {
                  const isMatched = matchedIds.has(tile.wordId);
                  const isSelected = selectedTile?.uid === tile.uid;
                  const isWrong = wrongPair?.includes(tile.uid);

                  return (
                    <button
                      key={tile.uid}
                      type="button"
                      disabled={isMatched}
                      onClick={() => handleSelectTile(tile)}
                      className={`min-h-[104px] p-3.5 border-[3px] border-[#141414] text-center flex flex-col items-center justify-center gap-1 transition-all nb-focus ${
                        isMatched
                          ? 'bg-[#ECFDF5] border-[#15803D] opacity-35 scale-95 shadow-none'
                          : isWrong
                            ? 'bg-[#FEF2F2] border-[#C81E1E] text-[#C81E1E] shadow-[4px_4px_0_#C81E1E]'
                            : isSelected
                              ? 'bg-[#FFE566] shadow-[2px_2px_0_#141414] translate-x-[2px] translate-y-[2px]'
                              : tile.side === 'term'
                                ? 'bg-white shadow-[4px_4px_0_#141414] hover:bg-[#EFF6FF]'
                                : 'bg-[#FFF9E3] shadow-[4px_4px_0_#141414] hover:bg-[#FEF3C7]'
                      }`}
                    >
                      <span
                        className={`font-mono-num text-[9px] font-black uppercase px-1.5 py-0.5 border border-[#141414] ${
                          tile.side === 'term' ? 'bg-[#141414] text-white' : 'bg-white text-[#536632]'
                        }`}
                      >
                        {tile.side === 'term' ? 'EN' : 'VI'}
                      </span>
                      <span className="font-display font-black text-sm sm:text-base text-[#141414] leading-snug break-words">
                        {tile.label}
                      </span>
                      {tile.subLabel && (
                        <span className="font-mono-num text-[11px] font-semibold text-[#7B3FD1]">
                          {tile.subLabel}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ==================== MODE 4: CONTEXTUAL SMART QUIZ ==================== */}
        {mode === 'quiz' && (
          <div>
            {!activeQuizQ ? (
              <div className="bg-white border-[3px] border-[#141414] shadow-[8px_8px_0_#141414] p-8 text-center space-y-5">
                <div className="flex justify-center">
                  <PixelAstroCarrotDuo mood="celebrate" />
                </div>
                <h2 className="font-display font-black text-2xl sm:text-3xl text-[#141414]">
                  Kết quả Trắc nghiệm: {quizScore}/{quizQuestions.length} câu đúng!
                </h2>
                <div className="font-mono-num text-lg font-black text-[#15803D]">
                  Độ chính xác: {Math.round((quizScore / Math.max(1, quizQuestions.length)) * 100)}%
                </div>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  {quizWrongWords.length > 0 && (
                    <button
                      type="button"
                      onClick={() => restartQuiz(quizWrongWords)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#FFE566] text-[#141414] nb-btn font-display font-extrabold text-sm uppercase"
                    >
                      <RotateCcw className="w-4 h-4" /> Ôn lại {quizWrongWords.length} từ vừa sai
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => restartQuiz()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#141414] text-white nb-btn font-display font-extrabold text-sm uppercase"
                  >
                    <RotateCcw className="w-4 h-4 text-[#FFE566]" /> Làm vòng mới ({words.length} câu)
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white border-[3px] border-[#141414] shadow-[8px_8px_0_#141414] overflow-hidden">
                <div className="px-6 py-4 bg-[#118259] text-white border-b-[3px] border-[#141414] flex items-center justify-between gap-2">
                  <span className="font-display font-black text-xs sm:text-sm uppercase">
                    {activeQuizQ.kind === 'cloze'
                      ? 'Điền từ vào ngữ cảnh câu'
                      : activeQuizQ.kind === 'en_to_vi'
                        ? 'Chọn nghĩa tiếng Việt đúng'
                        : 'Chọn từ tiếng Anh tương ứng'}
                  </span>
                  <span className="font-mono-num text-xs font-black px-2 py-0.5 bg-[#141414] text-[#FFE566]">
                    CÂU {quizIdx + 1} / {quizQuestions.length} · ĐÚNG {quizScore}
                  </span>
                </div>

                <div className="p-6 sm:p-8 space-y-6">
                  <div className="text-center space-y-2">
                    <h2 className="font-display font-black text-2xl sm:text-3xl text-[#141414] leading-snug">
                      {activeQuizQ.prompt}
                    </h2>
                    {activeQuizQ.subPrompt && (
                      <p className="text-xs sm:text-sm font-bold text-[#4A443B]">
                        {activeQuizQ.subPrompt}
                      </p>
                    )}
                    {activeQuizQ.kind === 'en_to_vi' && (
                      <button
                        type="button"
                        onClick={() => speak(activeQuizQ.word.term)}
                        className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EFF6FF] border-2 border-[#141414] font-mono-num text-xs font-bold text-[#1D4ED8] mt-1"
                      >
                        <Volume2 className="w-3.5 h-3.5" /> Nghe phát âm
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeQuizQ.options.map((opt, idx) => {
                      const picked = quizPickedId === opt.id;
                      const letter = String.fromCharCode(65 + idx);
                      let style = 'bg-white border-[#141414] hover:bg-[#FFF9ED]';
                      if (quizPickedId) {
                        if (opt.isCorrect) style = 'bg-[#ECFDF5] border-[#15803D] text-[#15803D]';
                        else if (picked) style = 'bg-[#FEF2F2] border-[#C81E1E] text-[#C81E1E]';
                        else style = 'bg-white/60 border-[#D6D1C7] text-[#6B655B]';
                      }

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={Boolean(quizPickedId)}
                          onClick={() => handleAnswerQuiz(opt)}
                          className={`p-4 border-[3px] text-left flex items-center gap-3 font-display font-bold text-sm sm:text-base transition-colors nb-focus ${style}`}
                        >
                          <span className="w-8 h-8 shrink-0 border-2 border-current flex items-center justify-center font-mono-num text-xs font-black">
                            {quizPickedId && opt.isCorrect ? (
                              <Check className="w-4 h-4" />
                            ) : (
                              letter
                            )}
                          </span>
                          <span className="leading-snug">{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>

                  {quizPickedId && (
                    <div className="p-4 bg-[#FFF9ED] border-2 border-[#141414] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1 text-xs sm:text-sm">
                        <div className="font-display font-black text-[#141414]">
                          {activeQuizQ.word.term}{' '}
                          <span className="font-mono-num text-[#7B3FD1]">
                            {activeQuizQ.word.ipa}
                          </span>{' '}
                          ({activeQuizQ.word.partOfSpeech}) ={' '}
                          <span className="text-[#15803D]">{activeQuizQ.word.meaningVi}</span>
                        </div>
                        {activeQuizQ.word.example && (
                          <p className="font-semibold text-[#4A443B]">
                            VD: {renderHighlightedExample(activeQuizQ.word.example, activeQuizQ.word.term)}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setQuizIdx((p) => p + 1);
                          setQuizPickedId(null);
                        }}
                        className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#141414] text-white nb-btn font-display font-extrabold text-xs uppercase shrink-0"
                      >
                        <span>Câu tiếp</span>
                        <ArrowRight className="w-4 h-4 text-[#FFE566]" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ==================== MODE 5: ASTRO METEOR 60 FPS ARCADE ==================== */}
        {mode === 'meteor' && (
          <AstroMeteorGame words={words} speak={speak} onRecordSrs={submitSrsRating} />
        )}

        {/* ==================== MODE 6: SPACE BOSS BATTLE RPG ==================== */}
        {mode === 'boss' && (
          <SpaceBossBattleGame words={words} speak={speak} onRecordSrs={submitSrsRating} />
        )}
      </div>
    </div>
  );
};
