import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  Gamepad2,
  Keyboard,
  Layers,
  ListChecks,
  Loader2,
  Play,
  Rocket,
  Search,
  Sparkles,
  Swords,
  Trash2,
  Volume2,
} from 'lucide-react';
import { GRADE_LEVELS, type GradeLevelCode } from '../types/exam';
import type {
  PersonalWordDto,
  VocabSetDetailDto,
  VocabSetSummaryDto,
  VocabTreeData,
  VocabWord,
} from '../types/vocab';
import {
  aiLookupWordApi,
  ApiClientError,
  deletePersonalWordApi,
  fetchPersonalWordsApi,
  fetchVocabSetByIdApi,
  fetchVocabTreeApi,
  savePersonalWordApi,
  togglePersonalWordMasteredApi,
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import { speakEnglish } from '../utils/speech';
import { PixelAstroCarrotDuo } from '../components/PixelArtwork';
import { VocabPracticeArena, type VocabPracticeMode } from '../components/VocabPracticeArena';

export const StudentVocabPortal: React.FC = () => {
  const { setId } = useParams<{ setId?: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const initialMode =
    ((location.state as { mode?: VocabPracticeMode } | null)?.mode as VocabPracticeMode) ||
    'flashcard';

  // Arena Mode State (when URL is /student/vocab/:setId or /vocab/:setId)
  const [activeSet, setActiveSet] = useState<VocabSetDetailDto | null>(null);
  const [arenaLoading, setArenaLoading] = useState(Boolean(setId));
  const [arenaError, setArenaError] = useState<string | null>(null);

  // Hub Mode State
  const [tree, setTree] = useState<VocabTreeData | null>(null);
  const [personalWords, setPersonalWords] = useState<PersonalWordDto[]>([]);
  const [hubLoading, setHubLoading] = useState(!setId);
  const [activeTab, setActiveTab] = useState<'units' | 'personal'>('units');
  const [selectedGrade, setSelectedGrade] = useState<'ALL' | GradeLevelCode>('ALL');

  // AI Quick Dictionary Lookup State
  const [lookupTerm, setLookupTerm] = useState('');
  const [lookingUp, setLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [lookupResult, setLookupResult] = useState<{ word: VocabWord; providerLabel: string } | null>(
    null
  );
  const [savingLookup, setSavingLookup] = useState(false);

  const loadHub = useCallback(async () => {
    setHubLoading(true);
    try {
      const [treeRes, personalRes] = await Promise.all([
        fetchVocabTreeApi(),
        fetchPersonalWordsApi(),
      ]);
      setTree(treeRes);
      setPersonalWords(personalRes.words);
    } finally {
      setHubLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!setId) {
      setActiveSet(null);
      setArenaError(null);
      void loadHub();
      return;
    }

    let active = true;
    setArenaLoading(true);
    setArenaError(null);

    if (setId === 'personal') {
      fetchPersonalWordsApi()
        .then((res) => {
          if (!active) return;
          setPersonalWords(res.words);
          if (res.words.length === 0) {
            setArenaError('Sổ từ cá nhân của bạn chưa có từ nào. Hãy tra từ hoặc lưu từ mới trước.');
          }
        })
        .catch((err) => {
          if (!active) return;
          setArenaError(err instanceof ApiClientError ? err.message : 'Không thể tải Sổ từ cá nhân.');
        })
        .finally(() => {
          if (active) setArenaLoading(false);
        });
    } else {
      fetchVocabSetByIdApi(setId)
        .then((res) => {
          if (!active) return;
          setActiveSet(res.set);
        })
        .catch((err) => {
          if (!active) return;
          setArenaError(err instanceof ApiClientError ? err.message : 'Không thể tải bộ từ vựng.');
        })
        .finally(() => {
          if (active) setArenaLoading(false);
        });
    }

    return () => {
      active = false;
    };
  }, [setId, loadHub]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = lookupTerm.trim();
    if (!cleaned) return;
    setLookingUp(true);
    setLookupError(null);
    setLookupResult(null);
    try {
      const res = await aiLookupWordApi(cleaned);
      setLookupResult(res);
      speakEnglish(res.word.term, 'US');
    } catch (err) {
      setLookupError(err instanceof ApiClientError ? err.message : 'Không thể tra từ lúc này.');
    } finally {
      setLookingUp(false);
    }
  };

  const handleSaveLookupWord = async () => {
    if (!lookupResult) return;
    setSavingLookup(true);
    try {
      const { word } = await savePersonalWordApi({
        ...lookupResult.word,
        sourceLabel: 'Tra từ điển AI',
      });
      setPersonalWords((prev) => [word, ...prev.filter((w) => w.id !== word.id)]);
      setLookupTerm('');
    } finally {
      setSavingLookup(false);
    }
  };

  const handleTogglePersonalMastered = async (id: string) => {
    const { word } = await togglePersonalWordMasteredApi(id);
    setPersonalWords((prev) => prev.map((w) => (w.id === id ? word : w)));
  };

  const handleDeletePersonalWord = async (id: string) => {
    await deletePersonalWordApi(id);
    setPersonalWords((prev) => prev.filter((w) => w.id !== id));
  };

  const backHref = user?.role === 'TEACHER' ? '/teacher/vocab' : '/student/vocab';

  // ==================== ARENA VIEW (/student/vocab/:setId) ====================
  if (setId) {
    if (arenaLoading) {
      return (
        <div className="min-h-[calc(100vh-68px)] bg-[#FFF9ED] flex items-center justify-center p-4">
          <div className="bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] px-6 py-5 flex items-center gap-3 font-display font-extrabold text-sm">
            <Loader2 className="w-5 h-5 animate-spin text-[#7B3FD1]" />
            <span>Đang mở phòng luyện Từ vựng...</span>
          </div>
        </div>
      );
    }

    if (arenaError) {
      return (
        <div className="min-h-[calc(100vh-68px)] bg-[#FFF9ED] flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] p-6 space-y-4">
            <div className="flex items-start gap-2 text-[#C81E1E]">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <p className="text-sm font-bold">{arenaError}</p>
            </div>
            <button
              type="button"
              onClick={() => navigate(backHref)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#141414] text-white nb-btn font-display font-extrabold text-xs uppercase"
            >
              <ArrowLeft className="w-4 h-4" /> Quay lại
            </button>
          </div>
        </div>
      );
    }

    if (setId === 'personal') {
      return (
        <VocabPracticeArena
          setId={null}
          title="Sổ từ vựng cá nhân"
          subtitle={`${personalWords.length} từ bạn đã lưu`}
          gradeLabel="SỔ TỪ CÁ NHÂN"
          words={personalWords}
          initialMode={initialMode}
          onExit={() => navigate(backHref)}
        />
      );
    }

    if (activeSet) {
      return (
        <VocabPracticeArena
          setId={activeSet.id}
          title={activeSet.title}
          subtitle={activeSet.description}
          gradeLabel={activeSet.gradeLabel}
          unitTitle={activeSet.unitTitle}
          words={activeSet.words}
          initialProgress={activeSet.wordProgress}
          initialMode={initialMode}
          onExit={() => navigate(backHref)}
        />
      );
    }
  }

  // ==================== HUB VIEW (/student/vocab) ====================
  const sets = tree?.sets ?? [];
  const units = tree?.units ?? [];
  const stats = tree?.studentStats;

  const gradesWithSets = useMemo(() => {
    const s = new Set(sets.map((item) => item.gradeCode));
    return GRADE_LEVELS.filter((g) => s.has(g.code));
  }, [sets]);

  const filteredUnits = useMemo(
    () =>
      units
        .filter((u) => {
          const hasSets = sets.some((s) => s.unitId === u.id);
          if (!hasSets) return false;
          return selectedGrade === 'ALL' || u.gradeCode === selectedGrade;
        })
        .sort((a, b) => a.unitNumber - b.unitNumber),
    [units, sets, selectedGrade]
  );

  const launchSet = (s: VocabSetSummaryDto, mode: VocabPracticeMode) => {
    navigate(`/student/vocab/${s.id}`, { state: { mode } });
  };

  return (
    <div className="min-h-[calc(100vh-68px)] bg-[#FFF9ED] py-6 pb-16">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Hero KPI Banner */}
        <div className="bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <PixelAstroCarrotDuo className="scale-90 shrink-0" mood="proud" />
            <div>
              <div className="font-mono-num text-[11px] font-black uppercase text-[#7B3FD1]">
                VOCABULARY STUDIO · FLASHCARD 3D · SRS · GAME
              </div>
              <h1 className="font-display font-black text-2xl sm:text-3xl text-[#141414] mt-0.5">
                Phòng luyện Từ vựng thông minh
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-[#4A443B] mt-0.5">
                Học từ vựng theo từng Unit của giáo viên với phát âm Anh – Mỹ, Spaced Repetition,
                Nghe gõ chính tả, Ghép cặp tốc độ và Sổ từ điển AI.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
            <div className="bg-[#ECFDF5] border-2 border-[#15803D] px-3.5 py-2 text-center">
              <div className="font-mono-num font-black text-xl text-[#15803D]">
                {stats?.masteredCount ?? 0}
              </div>
              <div className="text-[11px] font-bold text-[#15803D]">Từ đã thuộc</div>
            </div>
            <div className="bg-[#FFE566] border-2 border-[#141414] px-3.5 py-2 text-center">
              <div className="font-mono-num font-black text-xl text-[#141414]">
                {stats?.dueCount ?? 0}
              </div>
              <div className="text-[11px] font-bold text-[#141414]">Cần ôn hôm nay</div>
            </div>
            <div className="bg-[#EFF6FF] border-2 border-[#1D4ED8] px-3.5 py-2 text-center">
              <div className="font-mono-num font-black text-xl text-[#1D4ED8]">
                {stats?.learningCount ?? 0}
              </div>
              <div className="text-[11px] font-bold text-[#1D4ED8]">Đang học</div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('personal')}
              className="bg-[#F3E8FF] border-2 border-[#7B3FD1] px-3.5 py-2 text-center hover:bg-[#E9D5FF] nb-focus"
            >
              <div className="font-mono-num font-black text-xl text-[#7B3FD1]">
                {personalWords.length}
              </div>
              <div className="text-[11px] font-bold text-[#7B3FD1]">Sổ từ cá nhân</div>
            </button>
          </div>
        </div>

        {/* Main Section Switch Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('units')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 border-2 border-[#141414] font-display font-extrabold text-xs sm:text-sm transition-all nb-focus ${
                activeTab === 'units'
                  ? 'bg-[#7B3FD1] text-white shadow-[3px_3px_0_#141414]'
                  : 'bg-white text-[#141414] hover:bg-[#FFE566]'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Bộ từ vựng theo Unit ({sets.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('personal')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 border-2 border-[#141414] font-display font-extrabold text-xs sm:text-sm transition-all nb-focus ${
                activeTab === 'personal'
                  ? 'bg-[#7B3FD1] text-white shadow-[3px_3px_0_#141414]'
                  : 'bg-white text-[#141414] hover:bg-[#FFE566]'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              <span>Sổ từ cá nhân & Từ điển AI ({personalWords.length})</span>
            </button>
          </div>

          {activeTab === 'units' && gradesWithSets.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedGrade('ALL')}
                className={`px-3 py-1.5 border-2 border-[#141414] font-display font-bold text-xs ${
                  selectedGrade === 'ALL' ? 'bg-[#141414] text-white' : 'bg-white hover:bg-[#FFE566]'
                }`}
              >
                Tất cả
              </button>
              {gradesWithSets.map((g) => (
                <button
                  key={g.code}
                  type="button"
                  onClick={() => setSelectedGrade(g.code)}
                  className={`px-3 py-1.5 border-2 border-[#141414] font-display font-bold text-xs ${
                    selectedGrade === g.code
                      ? 'bg-[#141414] text-white'
                      : 'bg-white hover:bg-[#FFE566]'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* ==================== TAB 1: TEACHER VOCAB SETS BY UNIT ==================== */}
        {activeTab === 'units' && (
          <>
            {hubLoading ? (
              <div className="bg-white border-[3px] border-[#141414] p-12 flex items-center justify-center gap-2 font-display font-bold text-sm text-[#4A443B]">
                <Loader2 className="w-5 h-5 animate-spin text-[#7B3FD1]" />
                <span>Đang tải bộ từ vựng...</span>
              </div>
            ) : filteredUnits.length === 0 ? (
              <div className="bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-10 text-center space-y-3">
                <BookOpen className="w-10 h-10 text-[#7B3FD1] mx-auto" />
                <div className="font-display font-black text-lg text-[#141414]">
                  Chưa có bộ từ vựng nào từ giáo viên của bạn
                </div>
                <p className="text-xs sm:text-sm font-semibold text-[#4A443B] max-w-md mx-auto">
                  Hãy tham gia lớp học bằng mã lớp 6 ký tự từ giáo viên, hoặc chuyển sang tab{' '}
                  <strong>Sổ từ cá nhân & Từ điển AI</strong> để tự tra và học từ vựng ngay!
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <Link
                    to="/student"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FFE566] text-[#141414] nb-btn font-display font-extrabold text-xs uppercase"
                  >
                    <span>Nhập mã lớp</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setActiveTab('personal')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#7B3FD1] text-white nb-btn font-display font-extrabold text-xs uppercase"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#FFE566]" />
                    <span>Mở Từ điển AI</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {filteredUnits.map((unit) => {
                  const unitSets = sets.filter((s) => s.unitId === unit.id);
                  return (
                    <div key={unit.id} className="bg-white nb-card overflow-hidden">
                      <div className="px-5 py-3.5 bg-[#FFF9E3] border-b-2 border-[#141414] flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono-num text-xs font-black px-2 py-0.5 bg-[#7B3FD1] text-white">
                            {unit.gradeLabel}
                          </span>
                          <span className="font-mono-num text-xs font-black px-2 py-0.5 bg-[#141414] text-[#FFE566]">
                            UNIT {unit.unitNumber}
                          </span>
                          <h2 className="font-display font-black text-base text-[#141414]">
                            {unit.title}
                          </h2>
                          {unit.teacherName && (
                            <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-white border border-[#141414] text-[#4A443B]">
                              GV: {unit.teacherName}
                            </span>
                          )}
                        </div>
                        <span className="font-mono-num text-xs font-bold text-[#4A443B]">
                          {unitSets.length} bộ từ
                        </span>
                      </div>

                      <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {unitSets.map((s) => {
                          const prog = s.progress;
                          return (
                            <div
                              key={s.id}
                              className="p-5 bg-[#FFF9ED] border-2 border-[#141414] shadow-[4px_4px_0_#141414] flex flex-col justify-between gap-4"
                            >
                              <div className="space-y-2.5">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono-num text-[11px] font-black px-2 py-0.5 bg-white border border-[#141414] text-[#7B3FD1]">
                                    {s.wordCount} TỪ VỰNG
                                  </span>
                                  {prog && prog.dueCount > 0 && (
                                    <span className="font-mono-num text-[11px] font-black px-2 py-0.5 bg-[#FFE566] border border-[#141414] text-[#141414]">
                                      {prog.dueCount} từ cần ôn
                                    </span>
                                  )}
                                </div>

                                <h3 className="font-display font-black text-lg text-[#141414] leading-snug">
                                  {s.title}
                                </h3>
                                {s.description && (
                                  <p className="text-xs font-semibold text-[#4A443B]">
                                    {s.description}
                                  </p>
                                )}

                                {/* Preview Terms */}
                                <div className="flex flex-wrap gap-1.5">
                                  {s.previewTerms.map((term) => (
                                    <span
                                      key={term}
                                      className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-white border border-[#141414]"
                                    >
                                      {term}
                                    </span>
                                  ))}
                                </div>

                                {/* SRS Progress Bar */}
                                {prog && (
                                  <div className="space-y-1 pt-1">
                                    <div className="flex items-center justify-between font-mono-num text-[11px] font-bold text-[#4A443B]">
                                      <span>
                                        Đã thuộc {prog.masteredCount}/{s.wordCount}
                                      </span>
                                      <span className="text-[#15803D]">{prog.percentMastered}%</span>
                                    </div>
                                    <div className="h-2.5 bg-white border border-[#141414] overflow-hidden">
                                      <div
                                        className="h-full bg-[#15803D]"
                                        style={{ width: `${prog.percentMastered}%` }}
                                      />
                                    </div>
                                  </div>
                                )}
                              </div>

                              {/* 6 Quick Mode Launch Buttons (4 Study Modes + 2 Astronaut Arcade Games) */}
                              <div className="space-y-2 pt-2 border-t-2 border-dashed border-[#141414]/40">
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                  <button
                                    type="button"
                                    onClick={() => launchSet(s, 'flashcard')}
                                    className="inline-flex items-center justify-center gap-1 px-2.5 py-2 bg-[#7B3FD1] text-white border-2 border-[#141414] font-display font-extrabold text-[11px] hover:bg-[#6D28D9] nb-focus"
                                  >
                                    <Layers className="w-3.5 h-3.5" /> Flashcard
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => launchSet(s, 'spelling')}
                                    className="inline-flex items-center justify-center gap-1 px-2.5 py-2 bg-[#2F63E0] text-white border-2 border-[#141414] font-display font-extrabold text-[11px] hover:bg-[#1D4ED8] nb-focus"
                                  >
                                    <Keyboard className="w-3.5 h-3.5" /> Nghe gõ
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => launchSet(s, 'match')}
                                    className="inline-flex items-center justify-center gap-1 px-2.5 py-2 bg-[#FFE566] text-[#141414] border-2 border-[#141414] font-display font-extrabold text-[11px] hover:bg-[#FDE047] nb-focus"
                                  >
                                    <Gamepad2 className="w-3.5 h-3.5" /> Ghép cặp
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => launchSet(s, 'quiz')}
                                    className="inline-flex items-center justify-center gap-1 px-2.5 py-2 bg-[#118259] text-white border-2 border-[#141414] font-display font-extrabold text-[11px] hover:bg-[#0D6E4B] nb-focus"
                                  >
                                    <ListChecks className="w-3.5 h-3.5" /> Quiz
                                  </button>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                  <button
                                    type="button"
                                    onClick={() => launchSet(s, 'meteor')}
                                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#ED7A13] text-[#141414] border-2 border-[#141414] shadow-[2px_2px_0_#141414] font-display font-black text-xs uppercase hover:bg-[#FF9F1C] nb-focus"
                                  >
                                    <Rocket className="w-3.5 h-3.5" /> Bắn Thiên Thạch
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => launchSet(s, 'boss')}
                                    className="inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#C81E1E] text-white border-2 border-[#141414] shadow-[2px_2px_0_#141414] font-display font-black text-xs uppercase hover:bg-[#B91C1C] nb-focus"
                                  >
                                    <Swords className="w-3.5 h-3.5 text-[#FFE566]" /> Đấu Trùm Boss
                                  </button>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* ==================== TAB 2: PERSONAL WORDBOOK + AI DICTIONARY ==================== */}
        {activeTab === 'personal' && (
          <div className="space-y-6">
            {/* AI Instant Dictionary Card */}
            <div className="bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] overflow-hidden">
              <div className="px-5 py-3.5 bg-[#141414] text-white flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 font-display font-black text-sm uppercase">
                  <Sparkles className="w-4 h-4 text-[#FFE566]" />
                  Tra từ điển AI siêu tốc (IPA · Ví dụ · Collocations · Word Family)
                </span>
              </div>

              <div className="p-5 bg-[#FFF9E3] space-y-4">
                <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-[#4A443B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={lookupTerm}
                      onChange={(e) => setLookupTerm(e.target.value)}
                      placeholder="Nhập từ hoặc cụm từ tiếng Anh cần tra (VD: sustainable, take into account)..."
                      className="w-full bg-white border-2 border-[#141414] pl-10 pr-4 py-3 text-sm font-bold nb-focus"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={lookingUp || !lookupTerm.trim()}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#7B3FD1] text-white nb-btn nb-focus font-display font-extrabold text-xs uppercase shrink-0 disabled:opacity-50"
                  >
                    {lookingUp ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Search className="w-4 h-4" />
                    )}
                    <span>{lookingUp ? 'Đang tra AI...' : 'Tra từ ngay'}</span>
                  </button>
                </form>

                {lookupError && (
                  <div className="p-3 bg-[#FEF2F2] border-2 border-[#C81E1E] text-[#C81E1E] text-xs font-bold">
                    {lookupError}
                  </div>
                )}

                {lookupResult && (
                  <div className="bg-white border-[3px] border-[#141414] shadow-[4px_4px_0_#141414] p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-display font-black text-2xl text-[#141414]">
                            {lookupResult.word.term}
                          </h3>
                          <span className="font-mono-num text-sm font-bold text-[#7B3FD1]">
                            {lookupResult.word.ipa}
                          </span>
                          <span className="font-mono-num text-xs font-bold px-2 py-0.5 bg-[#FFF9ED] border border-[#141414]">
                            ({lookupResult.word.partOfSpeech}) · {lookupResult.word.level}
                          </span>
                          <button
                            type="button"
                            onClick={() => speakEnglish(lookupResult.word.term, 'US')}
                            className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#EFF6FF] border border-[#141414] text-xs font-bold text-[#1D4ED8]"
                          >
                            <Volume2 className="w-3.5 h-3.5" /> US
                          </button>
                          <button
                            type="button"
                            onClick={() => speakEnglish(lookupResult.word.term, 'UK')}
                            className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#ECFDF5] border border-[#141414] text-xs font-bold text-[#15803D]"
                          >
                            <Volume2 className="w-3.5 h-3.5" /> UK
                          </button>
                        </div>
                        <div className="font-display font-black text-xl text-[#15803D] mt-1">
                          {lookupResult.word.meaningVi}
                        </div>
                        {lookupResult.word.definitionEn && (
                          <p className="text-xs font-semibold text-[#4A443B] mt-0.5">
                            {lookupResult.word.definitionEn}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={savingLookup}
                        onClick={handleSaveLookupWord}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FFE566] text-[#141414] nb-btn font-display font-extrabold text-xs uppercase shrink-0"
                      >
                        <BookmarkCheck className="w-4 h-4" />
                        <span>{savingLookup ? 'Đang lưu...' : 'Lưu vào Sổ từ'}</span>
                      </button>
                    </div>

                    {lookupResult.word.example && (
                      <div className="p-3 bg-[#FFF9ED] border border-[#141414] text-xs sm:text-sm space-y-0.5">
                        <p className="font-bold text-[#141414]">“{lookupResult.word.example}”</p>
                        {lookupResult.word.exampleVi && (
                          <p className="font-semibold text-[#4A443B]">→ {lookupResult.word.exampleVi}</p>
                        )}
                      </div>
                    )}

                    {(lookupResult.word.collocations.length > 0 ||
                      lookupResult.word.wordFamily.length > 0 ||
                      lookupResult.word.synonyms.length > 0) && (
                      <div className="flex flex-wrap gap-2 text-xs">
                        {lookupResult.word.collocations.map((c) => (
                          <span
                            key={c}
                            className="px-2 py-0.5 bg-[#F3E8FF] border border-[#141414] font-bold"
                          >
                            Collocation: {c}
                          </span>
                        ))}
                        {lookupResult.word.wordFamily.map((wf) => (
                          <span
                            key={wf}
                            className="px-2 py-0.5 bg-[#ECFDF5] border border-[#15803D] font-bold"
                          >
                            {wf}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Saved Personal Words List */}
            <div className="bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] overflow-hidden">
              <div className="px-5 py-4 bg-[#FFF9E3] border-b-2 border-[#141414] flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display font-black text-base uppercase text-[#141414]">
                  Sổ từ vựng cá nhân của bạn ({personalWords.length} từ)
                </h2>
                {personalWords.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => navigate('/student/vocab/personal', { state: { mode: 'flashcard' } })}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#141414] text-white nb-btn font-display font-extrabold text-xs uppercase"
                    >
                      <Play className="w-3.5 h-3.5 text-[#FFE566]" />
                      <span>Luyện Flashcard</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/student/vocab/personal', { state: { mode: 'meteor' } })}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#ED7A13] text-[#141414] nb-btn font-display font-black text-xs uppercase"
                    >
                      <Rocket className="w-3.5 h-3.5" />
                      <span>Bắn Thiên Thạch</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/student/vocab/personal', { state: { mode: 'boss' } })}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#C81E1E] text-white nb-btn font-display font-black text-xs uppercase"
                    >
                      <Swords className="w-3.5 h-3.5 text-[#FFE566]" />
                      <span>Đấu Boss</span>
                    </button>
                  </div>
                )}
              </div>

              {personalWords.length === 0 ? (
                <div className="p-10 text-center text-sm font-bold text-[#4A443B]">
                  Chưa có từ nào trong Sổ từ cá nhân. Hãy tra từ ở ô bên trên hoặc bấm nút &ldquo;Lưu
                  Sổ từ&rdquo; khi học Flashcard!
                </div>
              ) : (
                <div className="divide-y-2 divide-[#E5E0D5]">
                  {personalWords.map((w) => (
                    <div
                      key={w.id}
                      className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FFF9ED]/60"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => speakEnglish(w.term, 'US')}
                            className="p-1.5 bg-[#EFF6FF] border border-[#141414] hover:bg-[#FFE566]"
                            aria-label={`Nghe ${w.term}`}
                          >
                            <Volume2 className="w-3.5 h-3.5 text-[#1D4ED8]" />
                          </button>
                          <span className="font-display font-black text-base text-[#141414]">
                            {w.term}
                          </span>
                          <span className="font-mono-num text-xs font-bold text-[#7B3FD1]">
                            {w.ipa}
                          </span>
                          <span className="font-mono-num text-[11px] font-bold px-1.5 py-0.5 bg-[#FFF9ED] border border-[#141414]">
                            ({w.partOfSpeech}) · {w.level}
                          </span>
                          {w.mastered && (
                            <span className="font-mono-num text-[10px] font-bold px-1.5 py-0.5 bg-[#ECFDF5] border border-[#15803D] text-[#15803D]">
                              ĐÃ THUỘC
                            </span>
                          )}
                        </div>
                        <div className="font-display font-bold text-sm text-[#15803D]">
                          {w.meaningVi}
                        </div>
                        {w.example && (
                          <p className="text-xs font-semibold text-[#4A443B]">“{w.example}”</p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleTogglePersonalMastered(w.id)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 border-2 border-[#141414] font-display font-bold text-xs ${
                            w.mastered
                              ? 'bg-[#ECFDF5] text-[#15803D]'
                              : 'bg-white text-[#141414] hover:bg-[#FFE566]'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{w.mastered ? 'Đã thuộc' : 'Đánh dấu thuộc'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeletePersonalWord(w.id)}
                          aria-label={`Xóa ${w.term}`}
                          className="p-2 bg-white border-2 border-[#141414] text-[#C81E1E] hover:bg-[#FEF2F2]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
