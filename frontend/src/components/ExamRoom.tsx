import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  BookmarkPlus,
  Check,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Flag,
  Grid2X2,
  HelpCircle,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Type,
  X,
  XCircle,
} from 'lucide-react';
import type {
  ExamAttemptState,
  ExamData,
  ExamQuestion,
  MistakeItem,
  OptionId,
  SectionCode,
} from '../types/exam';
import { PixelDinoMascot } from './PixelArtwork';
import { RichText } from './RichText';

interface ExamRoomProps {
  exam: ExamData;
  initialSection?: SectionCode;
  attempt: ExamAttemptState;
  mistakes: MistakeItem[];
  onSelectAnswer: (questionId: number, optionId: OptionId) => void;
  onToggleFlag: (questionId: number) => void;
  onTickTimer: () => void;
  onDemoAutoFill: () => void;
  onSubmitExam: () => void;
  onResetExam: () => void;
  onToggleMistake: (questionId: number) => void;
  onBackToPortal: () => void;
}

type ReviewFilter = 'all' | 'wrong' | 'correct' | 'unanswered';
type FontScale = 'sm' | 'md' | 'lg';

function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const ExamRoom: React.FC<ExamRoomProps> = ({
  exam,
  initialSection = 'A',
  attempt,
  mistakes,
  onSelectAnswer,
  onToggleFlag,
  onTickTimer,
  onDemoAutoFill,
  onSubmitExam,
  onResetExam,
  onToggleMistake,
  onBackToPortal,
}) => {
  const [activeSectionCode, setActiveSectionCode] = useState<SectionCode>(initialSection);
  const [activeQuestionId, setActiveQuestionId] = useState<number>(
    exam.sections.find((s) => s.code === initialSection)?.questionIds[0] ?? 1
  );
  const [timerPaused, setTimerPaused] = useState(false);
  const [fontScale, setFontScale] = useState<FontScale>('md');
  const [showNavDrawer, setShowNavDrawer] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');
  const [saveToast, setSaveToast] = useState(false);

  const questionRefs = useRef<Record<number, HTMLDivElement | null>>({});

  // Sync if caller launches directly into a specific section
  useEffect(() => {
    setActiveSectionCode(initialSection);
    const sec = exam.sections.find((s) => s.code === initialSection);
    if (sec && sec.questionIds.length > 0) {
      setActiveQuestionId(sec.questionIds[0]);
    }
  }, [initialSection, exam.sections]);

  // Countdown timer tick
  useEffect(() => {
    if (attempt.submitted || timerPaused) return;
    const id = window.setInterval(() => {
      onTickTimer();
    }, 1000);
    return () => window.clearInterval(id);
  }, [attempt.submitted, timerPaused, onTickTimer]);

  // Brief autosave indicator flash on answer changes
  const answeredCount = Object.keys(attempt.answers).length;
  useEffect(() => {
    if (answeredCount === 0 || attempt.submitted) return;
    setSaveToast(true);
    const t = window.setTimeout(() => setSaveToast(false), 1600);
    return () => window.clearTimeout(t);
  }, [answeredCount, attempt.submitted]);

  // Esc key closes modals/drawers; A/B/C/D or 1/2/3/4 selects option on active question
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowSubmitModal(false);
        setShowNavDrawer(false);
        return;
      }
      if (attempt.submitted || showSubmitModal) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const keyMap: Record<string, OptionId> = {
        a: 'A',
        b: 'B',
        c: 'C',
        d: 'D',
        '1': 'A',
        '2': 'B',
        '3': 'C',
        '4': 'D',
      };
      const mapped = keyMap[e.key.toLowerCase()];
      if (mapped && activeQuestionId) {
        onSelectAnswer(activeQuestionId, mapped);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [attempt.submitted, showSubmitModal, activeQuestionId, onSelectAnswer]);

  const questionsById = useMemo(() => {
    const map = new Map<number, ExamQuestion>();
    exam.questions.forEach((q) => map.set(q.id, q));
    return map;
  }, [exam.questions]);

  const mistakeIdSet = useMemo(() => new Set(mistakes.map((m) => m.questionId)), [mistakes]);

  const activeSection = useMemo(
    () => exam.sections.find((s) => s.code === activeSectionCode) ?? exam.sections[0],
    [exam.sections, activeSectionCode]
  );

  const activeSectionIndex = exam.sections.findIndex((s) => s.code === activeSection.code);

  const sectionQuestions = useMemo(() => {
    const all = activeSection.questionIds
      .map((id) => questionsById.get(id))
      .filter((q): q is ExamQuestion => Boolean(q));

    if (!attempt.submitted || reviewFilter === 'all') return all;
    return all.filter((q) => {
      const chosen = attempt.answers[q.id];
      if (reviewFilter === 'unanswered') return !chosen;
      if (reviewFilter === 'correct') return chosen === q.correctOptionId;
      return Boolean(chosen) && chosen !== q.correctOptionId;
    });
  }, [activeSection, questionsById, attempt.submitted, attempt.answers, reviewFilter]);

  // Grading analytics
  const stats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let unanswered = 0;
    exam.questions.forEach((q) => {
      const chosen = attempt.answers[q.id];
      if (!chosen) unanswered++;
      else if (chosen === q.correctOptionId) correct++;
      else wrong++;
    });
    const score10 = ((correct / exam.totalQuestions) * 10).toFixed(2);
    const pct = Math.round((correct / exam.totalQuestions) * 100);
    return { correct, wrong, unanswered, score10, pct };
  }, [exam.questions, exam.totalQuestions, attempt.answers]);

  const jumpToQuestion = (qId: number) => {
    const q = questionsById.get(qId);
    if (!q) return;
    setActiveSectionCode(q.sectionId);
    setActiveQuestionId(qId);
    setShowNavDrawer(false);
    window.setTimeout(() => {
      const el = questionRefs.current[qId];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
  };

  const goToSection = (code: SectionCode) => {
    setActiveSectionCode(code);
    const sec = exam.sections.find((s) => s.code === code);
    if (sec && sec.questionIds[0]) {
      setActiveQuestionId(sec.questionIds[0]);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const passageFontClass =
    fontScale === 'sm'
      ? 'text-[14.5px] leading-[1.75]'
      : fontScale === 'lg'
        ? 'text-[18px] leading-[1.85]'
        : 'text-[16px] leading-[1.8]';

  const cycleFontScale = () => {
    setFontScale((prev) => (prev === 'sm' ? 'md' : prev === 'md' ? 'lg' : 'sm'));
  };

  const isLowTime = !attempt.submitted && attempt.remainingSeconds <= 300;
  const hasPassage = Boolean(activeSection.passage);

  return (
    <div className="min-h-screen bg-[#FFF9ED] pb-16">
      {/* ==================== STICKY EXAM TOOLBAR ==================== */}
      <div className="sticky top-[72px] z-[80] bg-white border-b-2 border-[#141414]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Back + Exam Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToPortal}
              aria-label="Quay về cổng học sinh"
              className="w-9 h-9 flex items-center justify-center bg-[#FFF9ED] border-2 border-[#141414] hover:bg-[#FFE566] transition-colors nb-focus shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-mono-num text-[11px] font-bold px-1.5 py-0.5 bg-[#141414] text-white shrink-0">
                  {exam.code}
                </span>
                <h1 className="font-display font-black text-sm sm:text-base text-[#141414] truncate">
                  {exam.title}
                </h1>
              </div>
              <div className="flex items-center gap-3 text-xs font-bold text-[#4A443B] mt-0.5">
                <span className="font-mono-num">
                  Đã làm: <strong className="text-[#141414]">{answeredCount}</strong>/{exam.totalQuestions}
                </span>
                {attempt.flagged.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-[#9A5B00] font-mono-num">
                    <Flag className="w-3 h-3 fill-[#FF9F1C] text-[#141414]" />
                    {attempt.flagged.length} đánh dấu
                  </span>
                )}
                {!attempt.submitted && (
                  <span
                    aria-live="polite"
                    className={`hidden sm:inline-flex items-center gap-1 text-[11px] font-mono-num transition-opacity ${
                      saveToast ? 'text-[#15803D] opacity-100' : 'text-[#6B655B] opacity-80'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                    {saveToast ? 'Vừa lưu tự động' : 'Tự động lưu'}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right Controls: Timer + Font + Demo Fill + Map + Submit */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Timer Pill */}
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 border-2 font-mono-num text-sm font-bold ${
                attempt.submitted
                  ? 'bg-[#ECFDF5] border-[#15803D] text-[#15803D]'
                  : isLowTime
                    ? 'bg-[#FEF2F2] border-[#C81E1E] text-[#C81E1E]'
                    : 'bg-[#FFF9ED] border-[#141414] text-[#141414]'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>
                {attempt.submitted
                  ? `Hoàn thành (${formatTime(attempt.timeSpentSeconds)})`
                  : formatTime(attempt.remainingSeconds)}
              </span>
              {!attempt.submitted && (
                <button
                  type="button"
                  onClick={() => setTimerPaused((p) => !p)}
                  aria-label={timerPaused ? 'Tiếp tục đếm giờ' : 'Tạm dừng đếm giờ'}
                  title={timerPaused ? 'Tiếp tục đếm giờ' : 'Tạm dừng đếm giờ'}
                  className="ml-1 p-0.5 hover:bg-black/10 rounded nb-focus"
                >
                  {timerPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                </button>
              )}
            </div>

            {/* Font Size Toggle */}
            <button
              type="button"
              onClick={cycleFontScale}
              title="Thay đổi cỡ chữ đoạn đọc"
              aria-label="Thay đổi cỡ chữ đoạn đọc"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white border-2 border-[#141414] hover:bg-[#FFF9ED] font-mono-num text-xs font-bold nb-focus"
            >
              <Type className="w-3.5 h-3.5" />
              <span>{fontScale === 'sm' ? 'A-' : fontScale === 'lg' ? 'A+' : 'A'}</span>
            </button>

            {/* Quick Demo Fill (Client Pitch Helper) */}
            {!attempt.submitted && (
              <button
                type="button"
                onClick={onDemoAutoFill}
                title="Tự động điền mẫu 40 câu (34 đúng, 6 sai) để demo chấm điểm nhanh"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#EFF6FF] text-[#1D4ED8] border-2 border-[#141414] hover:bg-[#DBEAFE] font-display font-bold text-xs nb-focus"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Điền mẫu demo</span>
                <span className="md:hidden">Demo</span>
              </button>
            )}

            {/* Question Palette Button */}
            <button
              type="button"
              onClick={() => setShowNavDrawer((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 border-2 border-[#141414] font-display font-bold text-xs nb-focus ${
                showNavDrawer ? 'bg-[#FFE566] text-[#141414]' : 'bg-white hover:bg-[#FFF9ED]'
              }`}
            >
              <Grid2X2 className="w-3.5 h-3.5" />
              <span>Bảng câu (40)</span>
            </button>

            {/* Submit or Retake CTA */}
            {!attempt.submitted ? (
              <button
                type="button"
                onClick={() => setShowSubmitModal(true)}
                className="inline-flex items-stretch nb-btn nb-focus bg-[#141414] text-white"
              >
                <span className="w-8 flex items-center justify-center bg-[#FF9F1C] text-[#141414] border-r-2 border-[#141414]">
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </span>
                <span className="px-3.5 py-1.5 font-display font-extrabold text-xs sm:text-sm">
                  Nộp bài
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setReviewFilter('all');
                  onResetExam();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#536632] text-white nb-btn nb-focus font-display font-extrabold text-xs sm:text-sm"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Làm lại đề</span>
              </button>
            )}
          </div>
        </div>

        {/* ==================== 6 SECTION TABS BAR ==================== */}
        <div className="bg-[#FFF9ED] border-t-2 border-[#141414]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center gap-2 overflow-x-auto">
            {exam.sections.map((sec) => {
              const isCurrent = sec.code === activeSection.code;
              const secAnswered = sec.questionIds.filter((id) => attempt.answers[id]).length;
              const secCorrect = sec.questionIds.filter(
                (id) => attempt.answers[id] === questionsById.get(id)?.correctOptionId
              ).length;
              const isComplete = !attempt.submitted && secAnswered === sec.questionIds.length;

              return (
                <button
                  key={sec.code}
                  type="button"
                  onClick={() => goToSection(sec.code)}
                  className={`shrink-0 inline-flex items-center gap-2 px-3 py-1.5 border-2 border-[#141414] font-display font-bold text-xs transition-all nb-focus ${
                    isCurrent
                      ? 'bg-[#141414] text-white shadow-[2px_2px_0_#FF9F1C]'
                      : isComplete
                        ? 'bg-[#ECFDF5] text-[#15803D] hover:bg-[#D1FAE5]'
                        : 'bg-white text-[#141414] hover:bg-[#FFE566]'
                  }`}
                >
                  <span
                    className="font-mono-num text-[11px] font-bold px-1.5 py-0.2 border border-[#141414]"
                    style={{
                      backgroundColor: sec.accentHex,
                      color: sec.accentTextHex,
                    }}
                  >
                    {sec.code}
                  </span>
                  <span>{sec.shortTitle}</span>
                  <span
                    className={`font-mono-num text-[11px] px-1.5 py-0.2 ${
                      isCurrent
                        ? 'bg-white/20 text-white'
                        : attempt.submitted
                          ? 'bg-[#FFF9ED] text-[#141414] border border-[#141414]'
                          : 'text-[#4A443B]'
                    }`}
                  >
                    {attempt.submitted
                      ? `${secCorrect}/${sec.questionIds.length}`
                      : `${secAnswered}/${sec.questionIds.length}`}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ==================== MAIN CONTENT CONTAINER ==================== */}
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* ==================== RESULT SUMMARY DASHBOARD (When Submitted) ==================== */}
        {attempt.submitted && (
          <section
            aria-label="Kết quả chấm bài tự động"
            className="bg-white nb-card p-6 md:p-7 space-y-6"
          >
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b-2 border-[#141414]">
              <div className="flex items-start sm:items-center gap-4">
                <div className="p-2.5 bg-[#FFE566] border-2 border-[#141414] shadow-[4px_4px_0_#141414] shrink-0">
                  <PixelDinoMascot className="w-16 h-16" mood="celebrate" />
                </div>
                <div>
                  <div className="inline-flex items-center gap-2 mb-1">
                    <span className="font-mono-num text-xs font-bold px-2 py-0.5 bg-[#15803D] text-white">
                      ĐÃ CHẤM ĐIỂM TỰ ĐỘNG
                    </span>
                    <span className="font-mono-num text-xs font-bold text-[#4A443B]">
                      {exam.sourceFile}
                    </span>
                  </div>
                  <h2 className="font-display font-black text-2xl md:text-3xl text-[#141414]">
                    {stats.pct >= 80
                      ? 'Xuất sắc! Bạn nắm rất vững Unit 4'
                      : stats.pct >= 60
                        ? 'Khá tốt! Hãy xem lại các câu sai bên dưới'
                        : 'Cố lên! Ôn kỹ giải thích từng câu bên dưới nhé'}
                  </h2>
                  <p className="text-sm font-semibold text-[#4A443B] mt-1">
                    Thời gian làm bài: <strong>{formatTime(attempt.timeSpentSeconds)}</strong> ·
                    Tất cả {stats.wrong} câu làm sai đã được đánh dấu để đưa vào Sổ tay lỗi sai.
                  </p>
                </div>
              </div>

              {/* Big Score Box */}
              <div className="flex items-center gap-3 shrink-0">
                <div className="bg-[#536632] text-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] px-5 py-3 text-center">
                  <div className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#FFE566]">
                    ĐIỂM THANG 10
                  </div>
                  <div className="font-mono-num font-black text-4xl leading-none mt-1">
                    {stats.score10}
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-[#ECFDF5] border-2 border-[#15803D] px-3 py-2 text-center">
                    <div className="font-mono-num font-black text-xl text-[#15803D]">
                      {stats.correct}
                    </div>
                    <div className="text-[11px] font-bold text-[#15803D]">Đúng</div>
                  </div>
                  <div className="bg-[#FEF2F2] border-2 border-[#C81E1E] px-3 py-2 text-center">
                    <div className="font-mono-num font-black text-xl text-[#C81E1E]">
                      {stats.wrong}
                    </div>
                    <div className="text-[11px] font-bold text-[#C81E1E]">Sai</div>
                  </div>
                  <div className="bg-[#FFF9ED] border-2 border-[#141414] px-3 py-2 text-center">
                    <div className="font-mono-num font-black text-xl text-[#4A443B]">
                      {stats.unanswered}
                    </div>
                    <div className="text-[11px] font-bold text-[#4A443B]">Bỏ trống</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Per-Section Accuracy Bars (A -> F) */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="font-display font-extrabold text-sm uppercase tracking-wide text-[#141414]">
                  Phân tích độ chính xác theo 6 phần bài tập
                </h3>
                <span className="text-xs font-bold text-[#4A443B]">
                  Bấm vào từng phần để xem chi tiết lời giải
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                {exam.sections.map((sec) => {
                  const secCorrect = sec.questionIds.filter(
                    (id) => attempt.answers[id] === questionsById.get(id)?.correctOptionId
                  ).length;
                  const secPct = Math.round((secCorrect / sec.questionIds.length) * 100);
                  return (
                    <button
                      key={sec.code}
                      type="button"
                      onClick={() => goToSection(sec.code)}
                      className={`text-left p-3 border-2 border-[#141414] transition-colors nb-focus ${
                        sec.code === activeSection.code
                          ? 'bg-[#FFE566] shadow-[3px_3px_0_#141414]'
                          : 'bg-[#FFF9ED] hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="font-mono-num text-[11px] font-bold px-1.5 py-0.5 border border-[#141414]"
                          style={{
                            backgroundColor: sec.accentHex,
                            color: sec.accentTextHex,
                          }}
                        >
                          {sec.code}
                        </span>
                        <span className="font-mono-num text-xs font-black text-[#141414]">
                          {secCorrect}/{sec.questionIds.length}
                        </span>
                      </div>
                      <div className="font-display font-bold text-xs text-[#141414] mt-1.5 truncate">
                        {sec.shortTitle}
                      </div>
                      <div className="w-full h-2.5 bg-white border border-[#141414] mt-2 overflow-hidden">
                        <div
                          className="h-full"
                          style={{
                            width: `${secPct}%`,
                            backgroundColor:
                              secPct >= 75 ? '#15803D' : secPct >= 50 ? '#ED7A13' : '#C81E1E',
                          }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Review Filter Bar */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t-2 border-dashed border-[#D6D1C7]">
              <span className="inline-flex items-center gap-1.5 text-xs font-display font-extrabold uppercase text-[#4A443B] mr-1">
                <Eye className="w-4 h-4" />
                Lọc xem lại phần {activeSection.code}:
              </span>
              {(
                [
                  { id: 'all', label: `Tất cả (${activeSection.questionIds.length})` },
                  { id: 'wrong', label: 'Chỉ câu sai' },
                  { id: 'correct', label: 'Chỉ câu đúng' },
                  { id: 'unanswered', label: 'Chưa làm' },
                ] as { id: ReviewFilter; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReviewFilter(tab.id)}
                  className={`px-3 py-1.5 border-2 border-[#141414] font-display font-bold text-xs nb-focus ${
                    reviewFilter === tab.id
                      ? 'bg-[#141414] text-white'
                      : 'bg-white text-[#141414] hover:bg-[#FFF9ED]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* ==================== SECTION HEADER BANNER ==================== */}
        <div className="bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-2 mb-1">
              <span
                className="font-mono-num text-xs font-bold px-2 py-0.5 border-2 border-[#141414]"
                style={{
                  backgroundColor: activeSection.accentHex,
                  color: activeSection.accentTextHex,
                }}
              >
                PHẦN {activeSection.code}
              </span>
              <span className="font-mono-num text-xs font-bold text-[#4A443B]">
                CÂU {activeSection.questionIds[0]} –{' '}
                {activeSection.questionIds[activeSection.questionIds.length - 1]}
              </span>
            </div>
            <h2 className="font-display font-black text-lg sm:text-xl text-[#141414]">
              {activeSection.title}
            </h2>
            <p className="text-sm font-semibold italic text-[#4A443B] mt-1">
              {activeSection.instruction}
            </p>
          </div>
          {!attempt.submitted && (
            <div className="text-xs font-mono-num font-bold text-[#4A443B] bg-[#FFF9ED] border-2 border-[#141414] px-3 py-2 shrink-0">
              Mẹo: Nhấn phím <kbd className="px-1 bg-white border border-[#141414]">A</kbd>{' '}
              <kbd className="px-1 bg-white border border-[#141414]">B</kbd>{' '}
              <kbd className="px-1 bg-white border border-[#141414]">C</kbd>{' '}
              <kbd className="px-1 bg-white border border-[#141414]">D</kbd> để chọn nhanh
            </div>
          )}
        </div>

        {/* ==================== EXAM BODY (SPLIT-PANE FOR PASSAGES / CENTERED FOR C) ==================== */}
        <div
          className={
            hasPassage
              ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-start'
              : 'max-w-4xl mx-auto space-y-5'
          }
        >
          {/* LEFT PANE: STICKY SCROLLABLE PASSAGE (Sections A, B, D, E, F) */}
          {activeSection.passage && (
            <article
              aria-label="Đoạn văn bài đọc"
              className="lg:col-span-6 lg:sticky lg:top-[196px] bg-white nb-card flex flex-col max-h-none lg:max-h-[calc(100vh-220px)]"
            >
              {/* Passage Header */}
              <div
                className="px-5 py-4 border-b-[3px] border-[#141414] flex items-start justify-between gap-3"
                style={{
                  backgroundColor:
                    activeSection.passage.style === 'advertisement'
                      ? '#EFF6FF'
                      : activeSection.passage.style === 'leaflet'
                        ? '#ECFDF5'
                        : '#FFF9E3',
                }}
              >
                <div>
                  {activeSection.passage.tagline && (
                    <div className="font-mono-num text-[11px] font-bold uppercase tracking-widest text-[#4A443B]">
                      {activeSection.passage.tagline}
                    </div>
                  )}
                  {activeSection.passage.title && (
                    <h3 className="font-display font-black text-lg sm:text-xl text-[#141414] mt-1 leading-snug">
                      {activeSection.passage.title}
                    </h3>
                  )}
                </div>
                <span className="shrink-0 w-9 h-9 bg-white border-2 border-[#141414] flex items-center justify-center">
                  <FileText className="w-4 h-4 text-[#141414]" />
                </span>
              </div>

              {/* Scrollable Passage Paragraphs */}
              <div className={`p-5 sm:p-6 overflow-y-auto space-y-4 font-body font-semibold text-[#1F1D1A] ${passageFontClass}`}>
                {activeSection.passage.paragraphs.map((para, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    {activeSection.passage?.style === 'academic' && (
                      <span className="shrink-0 mt-1 font-mono-num text-[11px] font-bold px-1.5 py-0.5 bg-[#FFF9ED] border border-[#141414] text-[#4A443B]">
                        P{idx + 1}
                      </span>
                    )}
                    <p className="flex-1">
                      <RichText
                        text={para}
                        answers={attempt.answers}
                        questionsById={questionsById}
                        activeQuestionId={activeQuestionId}
                        submitted={attempt.submitted}
                        onSelectBlank={jumpToQuestion}
                      />
                    </p>
                  </div>
                ))}

                {activeSection.passage.callout && (
                  <div className="mt-4 p-4 bg-[#FFE566] border-2 border-[#141414] shadow-[3px_3px_0_#141414] font-display font-bold text-[#141414] flex items-start gap-2.5">
                    <ArrowRight className="w-5 h-5 shrink-0 mt-0.5 stroke-[2.5]" />
                    <span>
                      <RichText
                        text={activeSection.passage.callout}
                        answers={attempt.answers}
                        questionsById={questionsById}
                        activeQuestionId={activeQuestionId}
                        submitted={attempt.submitted}
                        onSelectBlank={jumpToQuestion}
                      />
                    </span>
                  </div>
                )}

                {activeSection.passage.source && (
                  <div className="pt-3 border-t border-dashed border-[#D6D1C7] font-mono-num text-xs font-bold text-[#4A443B] text-right">
                    [{activeSection.passage.source}]
                  </div>
                )}
              </div>
            </article>
          )}

          {/* RIGHT PANE (OR CENTERED FOR SECTION C): QUESTION CARDS */}
          <div className={hasPassage ? 'lg:col-span-6 space-y-5' : 'space-y-5'}>
            {sectionQuestions.length === 0 ? (
              <div className="bg-white nb-card-sm p-8 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-[#15803D] mx-auto" />
                <div className="font-display font-extrabold text-lg text-[#141414]">
                  Không có câu hỏi nào thuộc bộ lọc này ở Phần {activeSection.code}!
                </div>
                <button
                  type="button"
                  onClick={() => setReviewFilter('all')}
                  className="px-4 py-2 bg-[#FFE566] nb-btn font-display font-bold text-sm"
                >
                  Hiển thị tất cả câu phần {activeSection.code}
                </button>
              </div>
            ) : (
              sectionQuestions.map((q) => {
                const chosen = attempt.answers[q.id];
                const isFlagged = attempt.flagged.includes(q.id);
                const isActive = activeQuestionId === q.id;
                const isCorrect = attempt.submitted && chosen === q.correctOptionId;
                const isWrong = attempt.submitted && Boolean(chosen) && chosen !== q.correctOptionId;
                const isSavedMistake = mistakeIdSet.has(q.id);

                return (
                  <div
                    key={q.id}
                    ref={(el) => {
                      questionRefs.current[q.id] = el;
                    }}
                    onClick={() => setActiveQuestionId(q.id)}
                    className={`bg-white border-[3px] p-5 transition-all ${
                      attempt.submitted
                        ? isCorrect
                          ? 'border-[#15803D] shadow-[5px_5px_0_#15803D]'
                          : 'border-[#C81E1E] shadow-[5px_5px_0_#C81E1E]'
                        : isActive
                          ? 'border-[#141414] shadow-[6px_6px_0_#141414] ring-2 ring-[#2F63E0]'
                          : 'border-[#141414] shadow-[4px_4px_0_#141414]'
                    }`}
                  >
                    {/* Card Header Row */}
                    <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b-2 border-[#FFF9ED]">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono-num text-sm font-black px-2.5 py-0.5 bg-[#141414] text-white">
                          {String(q.id).padStart(2, '0')}
                        </span>
                        <span className="font-mono-num text-[11px] font-bold uppercase px-2 py-0.5 bg-[#FFF9ED] border border-[#141414] text-[#4A443B]">
                          {q.tag}
                        </span>
                        {attempt.submitted && (
                          <span
                            className={`inline-flex items-center gap-1 font-mono-num text-[11px] font-bold px-2 py-0.5 border ${
                              isCorrect
                                ? 'bg-[#ECFDF5] border-[#15803D] text-[#15803D]'
                                : isWrong
                                  ? 'bg-[#FEF2F2] border-[#C81E1E] text-[#C81E1E]'
                                  : 'bg-[#FFFBEB] border-[#9A5B00] text-[#9A5B00]'
                            }`}
                          >
                            {isCorrect ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" /> Đúng (+1đ)
                              </>
                            ) : isWrong ? (
                              <>
                                <XCircle className="w-3.5 h-3.5" /> Sai (Đáp án: {q.correctOptionId})
                              </>
                            ) : (
                              <>
                                <HelpCircle className="w-3.5 h-3.5" /> Chưa chọn (Đáp án:{' '}
                                {q.correctOptionId})
                              </>
                            )}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5">
                        {!attempt.submitted ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleFlag(q.id);
                            }}
                            aria-pressed={isFlagged}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 border-2 font-display font-bold text-xs transition-colors nb-focus ${
                              isFlagged
                                ? 'bg-[#FF9F1C] text-[#141414] border-[#141414]'
                                : 'bg-white text-[#4A443B] border-[#D6D1C7] hover:border-[#141414]'
                            }`}
                          >
                            <Flag
                              className={`w-3.5 h-3.5 ${isFlagged ? 'fill-[#141414]' : ''}`}
                            />
                            <span className="hidden sm:inline">
                              {isFlagged ? 'Đã đánh dấu' : 'Xem lại'}
                            </span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleMistake(q.id);
                            }}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 border-2 font-display font-bold text-xs nb-focus ${
                              isSavedMistake
                                ? 'bg-[#FFE566] text-[#141414] border-[#141414]'
                                : 'bg-white text-[#4A443B] border-[#141414] hover:bg-[#FFF9ED]'
                            }`}
                          >
                            {isSavedMistake ? (
                              <>
                                <BookmarkCheck className="w-3.5 h-3.5" /> Đã lưu sổ tay
                              </>
                            ) : (
                              <>
                                <BookmarkPlus className="w-3.5 h-3.5" /> Lưu sổ tay
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Question Prompt */}
                    <p className="font-body font-bold text-[15.5px] text-[#141414] leading-relaxed mb-3.5">
                      <RichText text={q.prompt} />
                    </p>

                    {/* Sentence Arrangement Context Block (Section C) */}
                    {q.arrangementContext && (
                      <div className="mb-4 p-4 bg-[#FFF9ED] border-2 border-[#141414] space-y-2.5">
                        {q.arrangementContext.header && (
                          <div className="font-display font-extrabold text-sm text-[#141414]">
                            {q.arrangementContext.header}
                          </div>
                        )}
                        {q.arrangementContext.intro && (
                          <p className="text-sm font-semibold text-[#1F1D1A] pb-1">
                            {q.arrangementContext.intro}
                          </p>
                        )}
                        <div className="space-y-2">
                          {q.arrangementContext.lines.map((line) => (
                            <div
                              key={line.label}
                              className="flex items-start gap-2.5 bg-white p-2.5 border border-[#141414]"
                            >
                              <span className="shrink-0 w-6 h-6 flex items-center justify-center bg-[#FFE566] border border-[#141414] font-mono-num text-xs font-black text-[#141414]">
                                {line.label}
                              </span>
                              <div className="text-sm font-semibold text-[#1F1D1A] leading-relaxed">
                                {line.speaker && (
                                  <strong className="font-display font-extrabold text-[#536632] mr-1.5">
                                    {line.speaker}:
                                  </strong>
                                )}
                                {line.text}
                              </div>
                            </div>
                          ))}
                        </div>
                        {q.arrangementContext.closing && (
                          <p className="text-sm font-semibold text-[#1F1D1A] pt-1">
                            {q.arrangementContext.closing}
                          </p>
                        )}
                        {q.arrangementContext.signature && (
                          <div className="font-display font-extrabold text-sm text-[#141414]">
                            {q.arrangementContext.signature}
                          </div>
                        )}
                        {q.arrangementContext.source && (
                          <div className="font-mono-num text-[11px] font-bold text-[#4A443B] text-right">
                            [{q.arrangementContext.source}]
                          </div>
                        )}
                      </div>
                    )}

                    {/* Answer Options A / B / C / D */}
                    <div
                      role="radiogroup"
                      aria-label={`Đáp án câu ${q.id}`}
                      className={
                        q.options.every((o) => o.text.length <= 26)
                          ? 'grid grid-cols-1 sm:grid-cols-2 gap-2.5'
                          : 'space-y-2.5'
                      }
                    >
                      {q.options.map((opt) => {
                        const isSelected = chosen === opt.id;
                        const isThisCorrect = opt.id === q.correctOptionId;

                        let optClass =
                          'bg-white text-[#141414] border-[#141414] hover:bg-[#FFF9ED]';
                        let badgeClass = 'bg-[#FFF9ED] text-[#141414] border-[#141414]';

                        if (attempt.submitted) {
                          if (isThisCorrect) {
                            optClass = 'bg-[#ECFDF5] text-[#141414] border-[#15803D] ring-1 ring-[#15803D]';
                            badgeClass = 'bg-[#15803D] text-white border-[#15803D]';
                          } else if (isSelected && !isThisCorrect) {
                            optClass = 'bg-[#FEF2F2] text-[#141414] border-[#C81E1E]';
                            badgeClass = 'bg-[#C81E1E] text-white border-[#C81E1E]';
                          } else {
                            optClass = 'bg-white/70 text-[#4A443B] border-[#D6D1C7]';
                            badgeClass = 'bg-[#F4F1EA] text-[#4A443B] border-[#D6D1C7]';
                          }
                        } else if (isSelected) {
                          optClass =
                            'bg-[#FFE566] text-[#141414] border-[#141414] shadow-[3px_3px_0_#141414]';
                          badgeClass = 'bg-[#141414] text-white border-[#141414]';
                        }

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            disabled={attempt.submitted}
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveQuestionId(q.id);
                              onSelectAnswer(q.id, opt.id);
                            }}
                            className={`w-full text-left flex items-start gap-3 p-3 border-2 transition-all duration-150 nb-focus ${optClass}`}
                          >
                            <span
                              className={`shrink-0 w-7 h-7 flex items-center justify-center border-2 font-mono-num text-xs font-black ${badgeClass}`}
                            >
                              {opt.id}
                            </span>
                            <span className="font-body font-bold text-[15px] leading-snug pt-0.5 flex-1">
                              {opt.text}
                            </span>
                            {attempt.submitted && isThisCorrect && (
                              <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
                            )}
                            {attempt.submitted && isSelected && !isThisCorrect && (
                              <XCircle className="w-5 h-5 text-[#C81E1E] shrink-0 mt-0.5" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Vietnamese Detailed Explanation (Visible After Submission) */}
                    {attempt.submitted && (
                      <div className="mt-4 p-4 bg-[#EFF6FF] border-2 border-[#1D4ED8] text-[#141414]">
                        <div className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] mb-1">
                          Giải thích chi tiết · Đáp án đúng: {q.correctOptionId}
                        </div>
                        <p className="text-sm font-semibold leading-relaxed text-[#1F1D1A]">
                          {q.explanation}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })
            )}

            {/* Section Prev / Next Footer Navigation */}
            <div className="flex items-center justify-between gap-3 pt-4">
              <button
                type="button"
                disabled={activeSectionIndex <= 0}
                onClick={() => goToSection(exam.sections[activeSectionIndex - 1].code)}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white text-[#141414] nb-btn nb-focus font-display font-extrabold text-sm disabled:opacity-45 disabled:shadow-none"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>
                  {activeSectionIndex > 0
                    ? `Phần ${exam.sections[activeSectionIndex - 1].code}`
                    : 'Đầu đề'}
                </span>
              </button>

              {activeSectionIndex < exam.sections.length - 1 ? (
                <button
                  type="button"
                  onClick={() => goToSection(exam.sections[activeSectionIndex + 1].code)}
                  className="inline-flex items-stretch nb-btn nb-focus bg-[#141414] text-white"
                >
                  <span className="px-5 py-2.5 font-display font-extrabold text-sm">
                    Sang Phần {exam.sections[activeSectionIndex + 1].code}:{' '}
                    {exam.sections[activeSectionIndex + 1].shortTitle}
                  </span>
                  <span className="w-10 flex items-center justify-center bg-[#FF9F1C] text-[#141414] border-l-2 border-[#141414]">
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </span>
                </button>
              ) : !attempt.submitted ? (
                <button
                  type="button"
                  onClick={() => setShowSubmitModal(true)}
                  className="inline-flex items-stretch nb-btn nb-focus bg-[#536632] text-white"
                >
                  <span className="w-10 flex items-center justify-center bg-[#FFE566] text-[#141414] border-r-2 border-[#141414]">
                    <CheckCircle2 className="w-4 h-4 stroke-[2.5]" />
                  </span>
                  <span className="px-5 py-2.5 font-display font-extrabold text-sm">
                    Hoàn thành & Nộp bài ({answeredCount}/{exam.totalQuestions})
                  </span>
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      {/* ==================== QUESTION NAVIGATOR DRAWER (1–40) ==================== */}
      {showNavDrawer && (
        <div
          className="fixed inset-0 z-[200] bg-black/50 flex justify-end"
          onClick={() => setShowNavDrawer(false)}
        >
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Bảng điều hướng 40 câu hỏi"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#FFF9ED] border-l-[3px] border-[#141414] h-full flex flex-col shadow-[-6px_0_0_#141414]"
          >
            <div className="p-5 bg-white border-b-2 border-[#141414] flex items-center justify-between">
              <div>
                <h2 className="font-display font-black text-lg text-[#141414]">
                  Bảng điều hướng 40 câu
                </h2>
                <p className="text-xs font-bold text-[#4A443B] mt-0.5">
                  Đã chọn {answeredCount}/{exam.totalQuestions} câu · {attempt.flagged.length} đánh
                  dấu
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNavDrawer(false)}
                aria-label="Đóng bảng câu hỏi"
                className="w-10 h-10 flex items-center justify-center bg-white border-2 border-[#141414] hover:bg-[#FFE566] nb-focus"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Legend */}
            <div className="px-5 py-3 bg-white/80 border-b border-[#D6D1C7] flex flex-wrap gap-3 text-xs font-bold text-[#4A443B]">
              {!attempt.submitted ? (
                <>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 bg-[#536632] border border-[#141414]" /> Đã làm
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 bg-[#FF9F1C] border border-[#141414]" /> Đánh dấu
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 bg-white border border-[#141414]" /> Chưa làm
                  </span>
                </>
              ) : (
                <>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 bg-[#15803D] border border-[#141414]" /> Đúng
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 bg-[#C81E1E] border border-[#141414]" /> Sai
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-3.5 h-3.5 bg-[#FFF9ED] border border-[#141414]" /> Bỏ trống
                  </span>
                </>
              )}
            </div>

            {/* Grouped 6 Sections Grid */}
            <div className="p-5 overflow-y-auto flex-1 space-y-5">
              {exam.sections.map((sec) => (
                <div key={sec.code}>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-display font-extrabold text-xs uppercase text-[#141414]">
                      Phần {sec.code} · {sec.shortTitle}
                    </span>
                    <span className="font-mono-num text-[11px] font-bold text-[#4A443B]">
                      {sec.questionIds[0]}–{sec.questionIds[sec.questionIds.length - 1]}
                    </span>
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {sec.questionIds.map((qId) => {
                      const chosen = attempt.answers[qId];
                      const q = questionsById.get(qId);
                      const isFlagged = attempt.flagged.includes(qId);
                      const isCurrent = activeQuestionId === qId;

                      let tileStyle = 'bg-white text-[#141414] hover:bg-[#FFE566]';
                      if (attempt.submitted && q) {
                        if (!chosen) tileStyle = 'bg-[#FFF9ED] text-[#4A443B]';
                        else if (chosen === q.correctOptionId)
                          tileStyle = 'bg-[#15803D] text-white';
                        else tileStyle = 'bg-[#C81E1E] text-white';
                      } else if (isFlagged) {
                        tileStyle = 'bg-[#FF9F1C] text-[#141414]';
                      } else if (chosen) {
                        tileStyle = 'bg-[#536632] text-white';
                      }

                      return (
                        <button
                          key={qId}
                          type="button"
                          onClick={() => jumpToQuestion(qId)}
                          className={`h-10 border-2 border-[#141414] font-mono-num text-xs font-bold flex items-center justify-center relative nb-focus ${tileStyle} ${
                            isCurrent ? 'ring-2 ring-[#2F63E0] ring-offset-1' : ''
                          }`}
                        >
                          {qId}
                          {chosen && !attempt.submitted && (
                            <span className="absolute -top-1.5 -right-1.5 text-[9px] px-1 bg-[#141414] text-[#FFE566]">
                              {chosen}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {!attempt.submitted && (
              <div className="p-4 bg-white border-t-2 border-[#141414]">
                <button
                  type="button"
                  onClick={() => {
                    setShowNavDrawer(false);
                    setShowSubmitModal(true);
                  }}
                  className="w-full py-3 bg-[#141414] text-white nb-btn font-display font-extrabold text-sm"
                >
                  Nộp bài ngay ({answeredCount}/{exam.totalQuestions})
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* ==================== SUBMIT CONFIRMATION MODAL ==================== */}
      {showSubmitModal && (
        <div
          className="fixed inset-0 z-[900] bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowSubmitModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="submit-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white border-[3px] border-[#141414] shadow-[8px_8px_0_#141414] p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 bg-[#FFE566] border-2 border-[#141414] flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5 text-[#141414]" />
                </span>
                <div>
                  <h2 id="submit-modal-title" className="font-display font-black text-xl text-[#141414]">
                    Xác nhận nộp bài?
                  </h2>
                  <p className="text-xs font-mono-num font-bold text-[#4A443B]">
                    Thời gian còn lại: {formatTime(attempt.remainingSeconds)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                aria-label="Đóng hộp thoại"
                className="w-9 h-9 flex items-center justify-center border-2 border-[#141414] hover:bg-[#FFF9ED] nb-focus"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 bg-[#FFF9ED] border-2 border-[#141414] space-y-2 text-sm font-bold text-[#141414]">
              <div className="flex justify-between">
                <span>Số câu đã chọn đáp án:</span>
                <span className="font-mono-num text-[#15803D]">
                  {answeredCount} / {exam.totalQuestions}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Số câu bỏ trống:</span>
                <span
                  className={`font-mono-num ${
                    exam.totalQuestions - answeredCount > 0 ? 'text-[#C81E1E]' : 'text-[#15803D]'
                  }`}
                >
                  {exam.totalQuestions - answeredCount}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Câu đang đánh dấu xem lại:</span>
                <span className="font-mono-num text-[#9A5B00]">{attempt.flagged.length}</span>
              </div>
            </div>

            {exam.totalQuestions - answeredCount > 0 && (
              <p className="text-xs font-bold text-[#9A5B00] bg-[#FFFBEB] border border-[#9A5B00] px-3 py-2">
                Bạn vẫn còn {exam.totalQuestions - answeredCount} câu chưa trả lời. Sau khi nộp, hệ
                thống sẽ chấm điểm tự động và hiển thị lời giải chi tiết.
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="px-4 py-2.5 bg-white text-[#141414] nb-btn nb-focus font-display font-bold text-sm"
              >
                Quay lại kiểm tra
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSubmitModal(false);
                  onSubmitExam();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="px-5 py-2.5 bg-[#536632] text-white nb-btn nb-focus font-display font-extrabold text-sm"
              >
                Nộp bài & Chấm điểm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
