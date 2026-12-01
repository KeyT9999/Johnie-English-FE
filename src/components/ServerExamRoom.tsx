import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  FileText,
  Flag,
  Grid2X2,
  Loader2,
  Lock,
  Maximize2,
  MessageSquare,
  Save,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Type,
  X,
  XCircle,
} from 'lucide-react';
import type { QuestionType } from '../types/exam';
import {
  PROCTORING_VIOLATION_LABELS,
  RELAXED_ANTI_CHEAT_CONFIG,
  resolveAntiCheatConfig,
  type ActiveAttemptSession,
  type AttemptResultPayload,
  type ProctoringLogEntry,
  type StudentAnswerPayload,
  type TrustLevel,
} from '../types/lms';
import {
  ApiClientError,
  autosaveAttemptApi,
  manualGradeAttemptApi,
  submitAttemptApi,
} from '../services/api';
import { exitExamFullscreen, useExamProctor } from '../hooks/useExamProctor';
import { ExamWatermark } from './ExamWatermark';
import { PixelAstroCarrotDuo } from './PixelArtwork';
import { RichText, type BlankStatus } from './RichText';

interface ServerExamRoomProps {
  session?: ActiveAttemptSession | null;
  initialResult?: AttemptResultPayload | null;
  studentEmail?: string | null;
  hasGlobalNavbar?: boolean;
  disableProctoring?: boolean;
  isTeacherGrading?: boolean;
  onExit: () => void;
  onSubmitted?: (graded: AttemptResultPayload) => void;
  onGradedUpdate?: (updated: AttemptResultPayload) => void;
}

type FontScale = 'sm' | 'md' | 'lg';
type ReviewFilter = 'all' | 'wrong' | 'correct';

const SHUFFLEABLE_OPTION_TYPES = new Set<QuestionType>([
  'MULTIPLE_CHOICE',
  'CLOZE_CHOICE',
  'PASSAGE_COMPLETION',
  'READING_COMPREHENSION',
  'MULTIPLE_SELECT',
]);

const VISUAL_OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function hashSeed(input: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getOrderedOptions<T extends { id: string; text: string }>(
  attemptId: string | undefined,
  questionId: number,
  questionType: QuestionType,
  options: T[],
  shouldShuffle: boolean
): { option: T; displayLetter: string }[] {
  if (
    !shouldShuffle ||
    !attemptId ||
    options.length < 2 ||
    !SHUFFLEABLE_OPTION_TYPES.has(questionType)
  ) {
    return options.map((option) => ({ option, displayLetter: option.id }));
  }

  const arr = [...options];
  const rng = mulberry32(hashSeed(`${attemptId}:${questionId}`));
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }

  return arr.map((option, idx) => ({
    option,
    displayLetter: VISUAL_OPTION_LETTERS[idx] ?? option.id,
  }));
}

function formatTime(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function formatClockTimestamp(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '--:--:--';
  return date.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function countWords(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function getTrustBadgeMeta(level: TrustLevel): {
  label: string;
  badgeClass: string;
  cardBg: string;
} {
  if (level === 'HIGH') {
    return {
      label: 'Tin cậy cao',
      badgeClass: 'bg-[#ECFDF5] border-[#15803D] text-[#15803D]',
      cardBg: 'bg-[#ECFDF5]/60 border-[#15803D]',
    };
  }
  if (level === 'MEDIUM') {
    return {
      label: 'Cần chú ý',
      badgeClass: 'bg-[#FEF3C7] border-[#B85600] text-[#B85600]',
      cardBg: 'bg-[#FFFBEB] border-[#B85600]',
    };
  }
  return {
    label: 'Cảnh báo gian lận',
    badgeClass: 'bg-[#FEF2F2] border-[#C81E1E] text-[#C81E1E]',
    cardBg: 'bg-[#FEF2F2] border-[#C81E1E]',
  };
}

export const ServerExamRoom: React.FC<ServerExamRoomProps> = ({
  session,
  initialResult = null,
  studentEmail = null,
  hasGlobalNavbar,
  disableProctoring = false,
  isTeacherGrading = false,
  onExit,
  onSubmitted,
  onGradedUpdate,
}) => {
  const [result, setResult] = useState<AttemptResultPayload | null>(initialResult);
  const isReviewMode = Boolean(result);
  const showGlobalNavbarOffset = hasGlobalNavbar ?? isReviewMode;

  const examData = result ? result.exam : session!.exam;
  const sessionAttemptId = session?.attempt.id;
  const sessionToken = session?.attempt.sessionToken;

  // Resolve effective 3-tier anti-cheat configuration safely (handles legacy payloads)
  const activeAntiCheatConfig = useMemo(() => {
    if (session?.antiCheatConfig) {
      return resolveAntiCheatConfig(session.antiCheatConfig);
    }
    if (session && !session.attempt.assignmentId) {
      return RELAXED_ANTI_CHEAT_CONFIG;
    }
    return resolveAntiCheatConfig(result?.antiCheatConfig);
  }, [session, result?.antiCheatConfig]);

  const [activeSectionCode, setActiveSectionCode] = useState<string>(
    examData.sections[0]?.code ?? 'A'
  );
  const [activeQuestionId, setActiveQuestionId] = useState<number>(
    examData.sections[0]?.questionIds[0] ?? examData.questions[0]?.id ?? 1
  );

  // Active attempt state
  const [answersMap, setAnswersMap] = useState<Record<number, StudentAnswerPayload>>(() => {
    const map: Record<number, StudentAnswerPayload> = {};
    const sourceAnswers = initialResult
      ? initialResult.attempt.answers
      : session?.attempt.answers ?? [];
    sourceAnswers.forEach((a) => {
      map[a.questionId] = a;
    });
    return map;
  });
  const [flagged, setFlagged] = useState<number[]>(session?.attempt.flaggedQuestionIds ?? []);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    session?.attempt.remainingSeconds ?? 0
  );
  const [savingStatus, setSavingStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [fontScale, setFontScale] = useState<FontScale>('md');
  const [showNavDrawer, setShowNavDrawer] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');
  const [timelineExpanded, setTimelineExpanded] = useState<boolean>(() =>
    Boolean(
      initialResult?.attempt.proctoring?.autoSubmittedByViolation ||
        (isTeacherGrading && (initialResult?.attempt.proctoring?.logs.length ?? 0) > 0)
    )
  );

  // Teacher manual grading state
  const [manualScores, setManualScores] = useState<Record<number, number>>(() => {
    const m: Record<number, number> = {};
    initialResult?.attempt.grading.forEach((g) => {
      if (g.needsManualGrading) m[g.questionId] = g.earnedPoints;
    });
    return m;
  });
  const [manualComments, setManualComments] = useState<Record<number, string>>(() => {
    const m: Record<number, string> = {};
    initialResult?.attempt.grading.forEach((g) => {
      if (g.teacherComment) m[g.questionId] = g.teacherComment;
    });
    return m;
  });
  const [overallFeedback, setOverallFeedback] = useState<string>(
    initialResult?.attempt.teacherFeedback ?? ''
  );
  const [savingGrade, setSavingGrade] = useState(false);
  const [gradeSavedMsg, setGradeSavedMsg] = useState<string | null>(null);

  const questionRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const autosaveTimerRef = useRef<number | null>(null);
  const answersArrayRef = useRef<StudentAnswerPayload[]>([]);
  const flaggedRef = useRef<number[]>(flagged);

  const answersArray = useMemo(() => Object.values(answersMap), [answersMap]);
  useEffect(() => {
    answersArrayRef.current = answersArray;
    flaggedRef.current = flagged;
  }, [answersArray, flagged]);

  const handleAutoSubmitted = useCallback(
    (graded: AttemptResultPayload) => {
      if (autosaveTimerRef.current) window.clearTimeout(autosaveTimerRef.current);
      setShowSubmitModal(false);
      setResult(graded);
      setTimelineExpanded(true);
      onSubmitted?.(graded);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [onSubmitted]
  );

  // 3-Tier Student Exam Proctoring Hook
  const proctor = useExamProctor({
    attemptId: session?.attempt.id,
    sessionToken,
    antiCheatConfig: activeAntiCheatConfig,
    initialProctoring: session?.attempt.proctoring,
    isReviewMode,
    isTeacherGrading: isTeacherGrading || disableProctoring,
    activeQuestionId,
    getAnswers: () => answersArrayRef.current,
    getFlagged: () => flaggedRef.current,
    onAutoSubmitted: handleAutoSubmitted,
  });

  const {
    sessionConflict,
    notifySessionConflict,
    prepareForIntentionalExit,
  } = proctor;

  const shouldProtectSelection =
    proctor.isActive && activeAntiCheatConfig.blockCopyPaste;
  const shouldShuffleOptions =
    !isReviewMode &&
    !isTeacherGrading &&
    !disableProctoring &&
    activeAntiCheatConfig.shuffleOptions &&
    Boolean(session?.attempt.id);
  const shouldShuffleQuestions =
    !isReviewMode &&
    !isTeacherGrading &&
    !disableProctoring &&
    activeAntiCheatConfig.shuffleQuestions &&
    Boolean(session?.attempt.id);
  const isContentObscured =
    !isReviewMode &&
    (proctor.isLockedOut || proctor.needsInitialFullscreen || sessionConflict);

  const answeredCount = useMemo(
    () =>
      answersArray.filter(
        (a) =>
          (a.selectedOptionIds && a.selectedOptionIds.length > 0) ||
          (a.textAnswer && a.textAnswer.trim().length > 0)
      ).length,
    [answersArray]
  );

  // Debounced server autosave to MongoDB (with single-session token verification)
  const scheduleAutosave = useCallback(() => {
    if (!session || isReviewMode || sessionConflict) return;
    setSavingStatus('saving');
    if (autosaveTimerRef.current) window.clearTimeout(autosaveTimerRef.current);
    autosaveTimerRef.current = window.setTimeout(async () => {
      try {
        await autosaveAttemptApi(
          session.attempt.id,
          answersArrayRef.current,
          flaggedRef.current,
          sessionToken
        );
        setSavingStatus('saved');
      } catch (err) {
        if (err instanceof ApiClientError && (err.status === 409 || err.code === 'EXAM_SESSION_CONFLICT')) {
          notifySessionConflict(err.message);
        }
        setSavingStatus('error');
      }
    }, 900);
  }, [session, isReviewMode, sessionToken, sessionConflict, notifySessionConflict]);

  useEffect(() => {
    return () => {
      if (autosaveTimerRef.current) window.clearTimeout(autosaveTimerRef.current);
    };
  }, []);

  const handleExitClick = useCallback(() => {
    prepareForIntentionalExit();
    void exitExamFullscreen();
    onExit();
  }, [prepareForIntentionalExit, onExit]);

  const handleSubmit = useCallback(async () => {
    if (!session || submitting || isReviewMode || sessionConflict) return;
    if (autosaveTimerRef.current) window.clearTimeout(autosaveTimerRef.current);
    setSubmitting(true);
    setSubmitError(null);
    try {
      const graded = await submitAttemptApi(
        session.attempt.id,
        answersArrayRef.current,
        flaggedRef.current,
        sessionToken
      );
      prepareForIntentionalExit();
      void exitExamFullscreen();
      setResult(graded);
      setShowSubmitModal(false);
      onSubmitted?.(graded);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (err instanceof ApiClientError && (err.status === 409 || err.code === 'EXAM_SESSION_CONFLICT')) {
        setShowSubmitModal(false);
        notifySessionConflict(err.message);
        return;
      }
      setSubmitError(err instanceof ApiClientError ? err.message : 'Không thể nộp bài lúc này.');
    } finally {
      setSubmitting(false);
    }
  }, [
    session,
    submitting,
    isReviewMode,
    sessionToken,
    sessionConflict,
    prepareForIntentionalExit,
    notifySessionConflict,
    onSubmitted,
  ]);

  // Countdown timer synced to server expiresAt
  useEffect(() => {
    if (!session || isReviewMode || sessionConflict) return;
    const id = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          void handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [session, isReviewMode, sessionConflict, handleSubmit]);

  const selectSingleOption = (questionId: number, optId: string) => {
    if (isReviewMode || proctor.sessionConflict) return;
    setAnswersMap((prev) => ({
      ...prev,
      [questionId]: { questionId, selectedOptionIds: [optId] },
    }));
    scheduleAutosave();
  };

  const toggleMultiOption = (questionId: number, optId: string) => {
    if (isReviewMode || proctor.sessionConflict) return;
    setAnswersMap((prev) => {
      const curr = prev[questionId]?.selectedOptionIds ?? [];
      const next = curr.includes(optId) ? curr.filter((x) => x !== optId) : [...curr, optId];
      return {
        ...prev,
        [questionId]: { questionId, selectedOptionIds: next },
      };
    });
    scheduleAutosave();
  };

  const updateTextAnswer = (questionId: number, text: string) => {
    if (isReviewMode || proctor.sessionConflict) return;
    setAnswersMap((prev) => ({
      ...prev,
      [questionId]: { questionId, textAnswer: text },
    }));
    scheduleAutosave();
  };

  const toggleFlag = (questionId: number) => {
    if (isReviewMode || proctor.sessionConflict) return;
    setFlagged((prev) =>
      prev.includes(questionId) ? prev.filter((id) => id !== questionId) : [...prev, questionId]
    );
    scheduleAutosave();
  };

  const questionsById = useMemo(() => {
    const m = new Map<number, (typeof examData.questions)[number]>();
    examData.questions.forEach((q) => m.set(q.id, q));
    return m;
  }, [examData.questions]);

  const gradeByQId = useMemo(() => {
    const m = new Map<number, AttemptResultPayload['attempt']['grading'][number]>();
    result?.attempt.grading.forEach((g) => m.set(g.questionId, g));
    return m;
  }, [result]);

  const blankStatuses = useMemo(() => {
    const map: Record<number, BlankStatus> = {};
    examData.questions.forEach((q) => {
      const ans = answersMap[q.id];
      const g = gradeByQId.get(q.id);
      let label = '';
      if (q.type === 'FILL_IN_BLANK') {
        label = ans?.textAnswer?.trim() ?? '';
      } else {
        const chosenId = ans?.selectedOptionIds?.[0];
        const opt = q.options.find((o) => o.id === chosenId);
        label = opt ? opt.text : chosenId ?? '';
      }
      let state: BlankStatus['state'] = label ? 'answered' : 'empty';
      if (result) {
        if (g?.isCorrect === true) state = 'correct';
        else if (g?.isCorrect === false) state = 'wrong';
      }
      map[q.id] = { label, state };
    });
    return map;
  }, [examData.questions, answersMap, gradeByQId, result]);

  const activeSection = useMemo(
    () => examData.sections.find((s) => s.code === activeSectionCode) ?? examData.sections[0],
    [examData.sections, activeSectionCode]
  );
  const activeSecIndex = examData.sections.findIndex((s) => s.code === activeSection.code);

  const sectionQuestions = useMemo(() => {
    const list = activeSection.questionIds
      .map((id) => questionsById.get(id))
      .filter((q): q is NonNullable<typeof q> => Boolean(q));

    if (!result) {
      if (shouldShuffleQuestions && !activeSection.passage && sessionAttemptId && list.length > 1) {
        const arr = [...list];
        const rng = mulberry32(hashSeed(`${sessionAttemptId}:section:${activeSection.code}`));
        for (let i = arr.length - 1; i > 0; i--) {
          const j = Math.floor(rng() * (i + 1));
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        return arr;
      }
      return list;
    }

    if (reviewFilter === 'all') return list;
    return list.filter((q) => {
      const g = gradeByQId.get(q.id);
      if (reviewFilter === 'correct') return g?.isCorrect === true;
      return g?.isCorrect === false || g?.needsManualGrading;
    });
  }, [activeSection, questionsById, result, reviewFilter, gradeByQId, shouldShuffleQuestions, sessionAttemptId]);

  const jumpToQuestion = (qId: number) => {
    const q = questionsById.get(qId);
    if (!q) return;
    setActiveSectionCode(q.sectionId);
    setActiveQuestionId(qId);
    setShowNavDrawer(false);
    window.setTimeout(() => {
      questionRefs.current[qId]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const handleSaveManualGrade = async () => {
    if (!result) return;
    setSavingGrade(true);
    setGradeSavedMsg(null);
    try {
      const questionGrades = Object.entries(manualScores).map(([qId, pts]) => ({
        questionId: Number(qId),
        earnedPoints: pts,
        teacherComment: manualComments[Number(qId)] ?? '',
      }));
      const updated = await manualGradeAttemptApi(result.attempt.id, {
        questionGrades,
        teacherFeedback: overallFeedback,
      });
      setResult(updated);
      onGradedUpdate?.(updated);
      setGradeSavedMsg('Đã lưu điểm chấm & gửi thông báo cho học sinh!');
    } finally {
      setSavingGrade(false);
    }
  };

  const passageFontClass =
    fontScale === 'sm'
      ? 'text-[14.5px] leading-[1.75]'
      : fontScale === 'lg'
        ? 'text-[18px] leading-[1.85]'
        : 'text-[16px] leading-[1.8]';

  const hasPassage = Boolean(activeSection.passage);
  const isLowTime = !isReviewMode && remainingSeconds <= 300;

  // Proctor HUD badge color tier
  const proctorPillClass =
    proctor.violationCount === 0
      ? 'bg-[#ECFDF5] border-[#15803D] text-[#15803D]'
      : proctor.violationCount <= 2 &&
          !(activeAntiCheatConfig.mode === 'STRICT' && proctor.violationCount >= proctor.maxViolations - 1)
        ? 'bg-[#FEF3C7] border-[#B85600] text-[#B85600]'
        : 'bg-[#FEF2F2] border-[#C81E1E] text-[#C81E1E]';

  const reviewProctoring = result?.attempt.proctoring ?? null;
  const reviewTrustMeta = reviewProctoring ? getTrustBadgeMeta(reviewProctoring.trustLevel) : null;

  return (
    <div className="min-h-screen bg-[#FFF9ED] pb-16 relative">
      {/* Subtle Diagonal Student Identity Watermark during Live Proctored Exam */}
      <ExamWatermark
        enabled={Boolean(proctor.isActive && activeAntiCheatConfig.enableWatermark)}
        studentFullName={session?.attempt.studentFullName}
        studentEmail={studentEmail}
        examCode={examData.code}
      />

      {/* Main Exam Chrome + Content (blurred & inert while lockdown / conflict overlay is open) */}
      <div
        inert={isContentObscured || undefined}
        aria-hidden={isContentObscured || undefined}
        className={isContentObscured ? 'blur-md pointer-events-none select-none' : ''}
      >
        {/* Sticky Exam Toolbar */}
        <div
          className={`sticky ${
            showGlobalNavbarOffset ? 'top-[68px]' : 'top-0'
          } z-[80] bg-white border-b-2 border-[#141414]`}
        >
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={handleExitClick}
                aria-label="Thoát phòng thi"
                className="w-9 h-9 flex items-center justify-center bg-[#FFF9ED] border-2 border-[#141414] hover:bg-[#FFE566] nb-focus shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono-num text-[11px] font-bold px-1.5 py-0.5 bg-[#141414] text-white shrink-0">
                    {examData.code}
                  </span>
                  <h1 className="font-display font-black text-sm sm:text-base text-[#141414] truncate">
                    {examData.title}
                  </h1>
                </div>
                <div className="flex items-center gap-3 text-xs font-bold text-[#4A443B] mt-0.5 flex-wrap">
                  {(isReviewMode
                    ? result!.attempt.student?.fullName
                    : session?.attempt.studentFullName) && (
                    <span className="px-1.5 py-0.5 bg-[#FFF9ED] border border-[#141414] text-[#141414]">
                      Thí sinh:{' '}
                      {isReviewMode
                        ? result!.attempt.student?.fullName
                        : session?.attempt.studentFullName}
                    </span>
                  )}
                  <span className="font-mono-num">
                    {isReviewMode
                      ? `${result!.attempt.correctCount}/${result!.attempt.totalQuestions} đúng`
                      : `Đã làm: ${answeredCount}/${examData.questions.length}`}
                  </span>
                  {!isReviewMode && (
                    <span className="font-mono-num text-[11px] inline-flex items-center gap-1">
                      {savingStatus === 'saving' ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" /> Đang lưu...
                        </>
                      ) : savingStatus === 'saved' ? (
                        <span className="text-[#15803D] inline-flex items-center gap-1">
                          <Check className="w-3 h-3" /> Đã lưu lên máy chủ
                        </span>
                      ) : savingStatus === 'error' ? (
                        <span className="text-[#C81E1E]">Lỗi lưu tự động</span>
                      ) : (
                        <span>Tự động lưu MongoDB</span>
                      )}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Proctor Shield HUD Pill (Active Student Proctored Attempt) */}
              {proctor.isActive && (
                <div
                  data-testid="proctor-shield-pill"
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 border-2 font-mono-num text-xs font-bold shadow-[2px_2px_0_#141414] ${proctorPillClass}`}
                  title={
                    activeAntiCheatConfig.mode === 'STRICT'
                      ? `Thi nghiêm ngặt — tự động nộp khi đạt ${proctor.maxViolations} lỗi`
                      : 'Chế độ giám sát phòng thi'
                  }
                >
                  {proctor.violationCount === 0 ? (
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                  ) : (
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                  )}
                  <span>
                    {activeAntiCheatConfig.mode === 'STRICT'
                      ? `${proctor.violationCount}/${proctor.maxViolations} vi phạm`
                      : `${proctor.violationCount} vi phạm`}
                  </span>
                  <span className="hidden sm:inline opacity-50">·</span>
                  <span className="hidden sm:inline text-[11px]">
                    {!proctor.fullscreenSupported
                      ? 'Focus'
                      : proctor.isFullscreen
                        ? 'Toàn màn hình'
                        : 'Cửa sổ'}
                  </span>
                </div>
              )}

              {/* Manual Fullscreen Trigger when not in Fullscreen */}
              {proctor.isActive && proctor.fullscreenSupported && !proctor.isFullscreen && (
                <button
                  type="button"
                  onClick={() => void proctor.enterFullscreen()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[#FFE566] border-2 border-[#141414] shadow-[2px_2px_0_#141414] hover:bg-[#FDE047] font-display font-extrabold text-xs text-[#141414] nb-focus"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">Toàn màn hình</span>
                </button>
              )}

              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 border-2 font-mono-num text-sm font-bold ${
                  isReviewMode
                    ? 'bg-[#ECFDF5] border-[#15803D] text-[#15803D]'
                    : isLowTime
                      ? 'bg-[#FEF2F2] border-[#C81E1E] text-[#C81E1E]'
                      : 'bg-[#FFF9ED] border-[#141414] text-[#141414]'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>
                  {isReviewMode
                    ? formatTime(result!.attempt.timeSpentSeconds)
                    : formatTime(remainingSeconds)}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setFontScale((p) => (p === 'sm' ? 'md' : p === 'md' ? 'lg' : 'sm'))}
                aria-label="Đổi cỡ chữ"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white border-2 border-[#141414] hover:bg-[#FFF9ED] font-mono-num text-xs font-bold nb-focus"
              >
                <Type className="w-3.5 h-3.5" />
                <span>{fontScale === 'sm' ? 'A-' : fontScale === 'lg' ? 'A+' : 'A'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowNavDrawer(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border-2 border-[#141414] hover:bg-[#FFE566] font-display font-bold text-xs nb-focus"
              >
                <Grid2X2 className="w-3.5 h-3.5" />
                <span>Bảng câu ({examData.questions.length})</span>
              </button>

              {!isReviewMode && (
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
              )}
            </div>
          </div>

          {/* Section Tabs */}
          <div className="bg-[#FFF9ED] border-t-2 border-[#141414]">
            <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-2 flex items-center gap-2 overflow-x-auto">
              {examData.sections.map((sec) => {
                const current = sec.code === activeSection.code;
                const secDone = sec.questionIds.filter((id) => {
                  const a = answersMap[id];
                  return Boolean(a?.selectedOptionIds?.length || a?.textAnswer?.trim());
                }).length;
                return (
                  <button
                    key={sec.code}
                    type="button"
                    onClick={() => {
                      setActiveSectionCode(sec.code);
                      if (sec.questionIds[0]) setActiveQuestionId(sec.questionIds[0]);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`shrink-0 inline-flex items-center gap-2 px-3 py-1.5 border-2 border-[#141414] font-display font-bold text-xs nb-focus ${
                      current
                        ? 'bg-[#141414] text-white shadow-[2px_2px_0_#FF9F1C]'
                        : 'bg-white text-[#141414] hover:bg-[#FFE566]'
                    }`}
                  >
                    <span
                      className="font-mono-num text-[11px] font-bold px-1.5 border border-[#141414]"
                      style={{ backgroundColor: sec.accentHex, color: sec.accentTextHex }}
                    >
                      {sec.code}
                    </span>
                    <span>{sec.shortTitle}</span>
                    <span className="font-mono-num text-[11px] opacity-80">
                      {secDone}/{sec.questionIds.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
          {/* Result Summary Dashboard (Review / Teacher Grading Mode) */}
          {result && (
            <section className="bg-white nb-card p-5 sm:p-6 space-y-5">
              {/* Auto-Submit Violation Banner if triggered */}
              {reviewProctoring?.autoSubmittedByViolation && (
                <div
                  role="alert"
                  className="p-4 bg-[#FEF2F2] border-[3px] border-[#C81E1E] shadow-[4px_4px_0_#C81E1E] flex items-start gap-3"
                >
                  <span className="w-10 h-10 bg-[#C81E1E] text-white border-2 border-[#141414] flex items-center justify-center shrink-0">
                    <ShieldAlert className="w-5 h-5" />
                  </span>
                  <div className="space-y-1">
                    <div className="font-display font-black text-sm sm:text-base uppercase text-[#C81E1E]">
                      Bài thi đã tự động nộp do vi phạm quy chế phòng thi
                    </div>
                    <p className="text-xs sm:text-sm font-bold text-[#141414]">
                      Hệ thống ghi nhận{' '}
                      <strong className="font-mono-num text-[#C81E1E]">
                        {reviewProctoring.violationCount} vi phạm
                      </strong>
                      {reviewProctoring.totalAwaySeconds > 0
                        ? ` (tổng ${reviewProctoring.totalAwaySeconds} giây rời màn hình)`
                        : ''}{' '}
                      ở chế độ Thi nghiêm ngặt và đã tự động thu bài, chấm điểm các câu đã lưu.
                    </p>
                  </div>
                </div>
              )}

              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-5 border-b-2 border-[#141414]">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-[#FFE566] border-2 border-[#141414] shadow-[3px_3px_0_#141414] shrink-0">
                    <PixelAstroCarrotDuo mood="celebrate" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <span
                        className={`font-mono-num text-xs font-bold px-2 py-0.5 ${
                          result.attempt.needsManualGrading
                            ? 'bg-[#9A5B00] text-white'
                            : 'bg-[#15803D] text-white'
                        }`}
                      >
                        {result.attempt.needsManualGrading
                          ? 'ĐÃ NỘP · CHỜ GV CHẤM TỰ LUẬN'
                          : 'ĐÃ CHẤM ĐIỂM'}
                      </span>
                      {result.attempt.student && (
                        <span className="font-mono-num text-xs font-bold text-[#4A443B]">
                          Học sinh: {result.attempt.student.fullName} ({result.attempt.student.email})
                        </span>
                      )}
                    </div>
                    <h2 className="font-display font-black text-2xl text-[#141414]">
                      {result.attempt.examTitle}
                    </h2>
                    <p className="text-xs sm:text-sm font-semibold text-[#4A443B] mt-0.5">
                      Điểm quy đổi:{' '}
                      <strong>
                        {result.attempt.earnedPoints}/{result.attempt.maxPoints}
                      </strong>{' '}
                      điểm · Thời gian: <strong>{formatTime(result.attempt.timeSpentSeconds)}</strong>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="bg-[#536632] text-white border-[3px] border-[#141414] shadow-[4px_4px_0_#141414] px-5 py-2.5 text-center">
                    <div className="font-mono-num text-[10px] font-bold uppercase text-[#FFE566]">
                      THANG 10
                    </div>
                    <div className="font-mono-num font-black text-3xl leading-none mt-1">
                      {result.attempt.score10.toFixed(2)}
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-[#ECFDF5] border-2 border-[#15803D] px-3 py-1.5">
                      <div className="font-mono-num font-black text-lg text-[#15803D]">
                        {result.attempt.correctCount}
                      </div>
                      <div className="text-[10px] font-bold text-[#15803D]">Đúng</div>
                    </div>
                    <div className="bg-[#FEF2F2] border-2 border-[#C81E1E] px-3 py-1.5">
                      <div className="font-mono-num font-black text-lg text-[#C81E1E]">
                        {result.attempt.wrongCount}
                      </div>
                      <div className="text-[10px] font-bold text-[#C81E1E]">Sai</div>
                    </div>
                    <div className="bg-[#FFF9ED] border-2 border-[#141414] px-3 py-1.5">
                      <div className="font-mono-num font-black text-lg text-[#4A443B]">
                        {result.attempt.unansweredCount}
                      </div>
                      <div className="text-[10px] font-bold text-[#4A443B]">Trống</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Proctoring Integrity Report Card */}
              {reviewProctoring && reviewTrustMeta && (
                <div
                  data-testid="proctoring-integrity-card"
                  className={`border-2 p-4 space-y-3 ${reviewTrustMeta.cardBg}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 border-2 font-display font-black text-xs uppercase ${reviewTrustMeta.badgeClass}`}
                      >
                        {reviewProctoring.trustLevel === 'HIGH' ? (
                          <ShieldCheck className="w-4 h-4" />
                        ) : (
                          <ShieldAlert className="w-4 h-4" />
                        )}
                        <span>Độ tin cậy: {reviewTrustMeta.label}</span>
                      </span>

                      <span className="font-mono-num text-xs font-bold px-2.5 py-1 bg-white border-2 border-[#141414] text-[#141414]">
                        {reviewProctoring.violationCount} vi phạm
                      </span>

                      <span className="font-mono-num text-xs font-bold px-2.5 py-1 bg-white border-2 border-[#141414] text-[#4A443B]">
                        Rời trang: {reviewProctoring.totalAwaySeconds}s
                      </span>

                      {result.antiCheatConfig && (
                        <span className="font-mono-num text-[11px] font-bold px-2 py-1 bg-[#141414] text-[#FFE566] inline-flex items-center gap-1">
                          <Shield className="w-3 h-3" />
                          <span>
                            {result.antiCheatConfig.mode === 'STRICT'
                              ? 'Thi nghiêm ngặt'
                              : result.antiCheatConfig.mode === 'MONITORED'
                                ? 'Giám sát'
                                : 'Tự do'}
                          </span>
                        </span>
                      )}
                    </div>

                    {reviewProctoring.logs.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setTimelineExpanded((p) => !p)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border-2 border-[#141414] font-display font-extrabold text-xs text-[#141414] hover:bg-[#FFE566] nb-focus"
                      >
                        <span>
                          {timelineExpanded
                            ? 'Ẩn nhật ký giám sát'
                            : `Nhật ký giám sát (${reviewProctoring.logs.length})`}
                        </span>
                        {timelineExpanded ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    )}
                  </div>

                  {reviewProctoring.logs.length === 0 ? (
                    <p className="text-xs font-bold text-[#15803D]">
                      Không ghi nhận hành vi bất thường nào trong suốt phiên làm bài.
                    </p>
                  ) : (
                    timelineExpanded && (
                      <div className="bg-white border-2 border-[#141414] divide-y divide-[#E5E0D5] max-h-64 overflow-y-auto">
                        {reviewProctoring.logs.map((entry: ProctoringLogEntry, idx: number) => (
                          <div
                            key={`${entry.timestamp}-${entry.type}-${idx}`}
                            className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                          >
                            <div className="flex items-center gap-2 flex-wrap min-w-0">
                              <span className="font-mono-num font-bold text-[#4A443B] shrink-0">
                                {formatClockTimestamp(entry.timestamp)}
                              </span>
                              <span className="font-mono-num text-[11px] font-black px-1.5 py-0.5 bg-[#FEF2F2] border border-[#C81E1E] text-[#C81E1E] shrink-0">
                                {PROCTORING_VIOLATION_LABELS[entry.type] ?? entry.type}
                              </span>
                              <span className="font-semibold text-[#141414]">{entry.message}</span>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0 font-mono-num text-[11px] font-bold">
                              {typeof entry.durationSeconds === 'number' && entry.durationSeconds > 0 && (
                                <span className="px-1.5 py-0.5 bg-[#FEF3C7] border border-[#B85600] text-[#B85600]">
                                  +{entry.durationSeconds}s
                                </span>
                              )}
                              {typeof entry.questionId === 'number' && (
                                <span className="px-1.5 py-0.5 bg-[#FFF9ED] border border-[#141414] text-[#141414]">
                                  Câu {entry.questionId}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )
                  )}
                </div>
              )}

              {/* Teacher Feedback Box (Read-only for Student, Editable for Teacher) */}
              {isTeacherGrading ? (
                <div className="p-4 bg-[#FFF9E3] border-2 border-[#141414] space-y-3">
                  <label
                    htmlFor="teacher-overall-fb"
                    className="block font-display font-extrabold text-xs uppercase text-[#141414]"
                  >
                    Nhận xét tổng thể của Giáo viên & Lưu điểm chấm
                  </label>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      id="teacher-overall-fb"
                      type="text"
                      value={overallFeedback}
                      onChange={(e) => setOverallFeedback(e.target.value)}
                      placeholder="Ví dụ: Em làm phần đọc hiểu rất tốt, cần chú ý thêm thì động từ..."
                      className="flex-1 bg-white border-2 border-[#141414] px-3 py-2 text-sm font-semibold nb-focus"
                    />
                    <button
                      type="button"
                      disabled={savingGrade}
                      onClick={handleSaveManualGrade}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2 bg-[#536632] text-white nb-btn nb-focus font-display font-extrabold text-sm shrink-0"
                    >
                      {savingGrade ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Save className="w-4 h-4" />
                      )}
                      <span>Lưu điểm & Gửi HS</span>
                    </button>
                  </div>
                  {gradeSavedMsg && (
                    <div className="text-xs font-bold text-[#15803D]">{gradeSavedMsg}</div>
                  )}
                </div>
              ) : result.attempt.teacherFeedback ? (
                <div className="p-4 bg-[#EFF6FF] border-2 border-[#1D4ED8] flex items-start gap-2.5 text-sm font-semibold text-[#141414]">
                  <MessageSquare className="w-5 h-5 text-[#1D4ED8] shrink-0 mt-0.5" />
                  <div>
                    <strong className="font-display text-[#1D4ED8]">Nhận xét của Giáo viên:</strong>{' '}
                    {result.attempt.teacherFeedback}
                  </div>
                </div>
              ) : null}

              {/* Filter Review Tabs */}
              <div className="flex flex-wrap items-center gap-2">
                {(['all', 'wrong', 'correct'] as ReviewFilter[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setReviewFilter(f)}
                    className={`px-3 py-1.5 border-2 border-[#141414] font-display font-bold text-xs nb-focus ${
                      reviewFilter === f ? 'bg-[#141414] text-white' : 'bg-white hover:bg-[#FFF9ED]'
                    }`}
                  >
                    {f === 'all' ? 'Tất cả câu' : f === 'wrong' ? 'Câu sai / Chờ chấm' : 'Câu đúng'}
                  </button>
                ))}
                {!result.showAnswers && (
                  <span className="ml-auto font-mono-num text-xs font-bold text-[#9A5B00] bg-[#FFFBEB] px-3 py-1 border border-[#9A5B00]">
                    Giáo viên đang ẩn đáp án chi tiết cho bài tập này
                  </span>
                )}
              </div>
            </section>
          )}

          {/* Section Banner */}
          <div
            className={`bg-white border-[3px] border-[#141414] shadow-[4px_4px_0_#141414] p-4 sm:p-5 ${
              shouldProtectSelection ? 'select-none' : ''
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span
                className="font-mono-num text-xs font-bold px-2 py-0.5 border-2 border-[#141414]"
                style={{ backgroundColor: activeSection.accentHex, color: activeSection.accentTextHex }}
              >
                PHẦN {activeSection.code}
              </span>
              <h2 className="font-display font-black text-lg text-[#141414]">{activeSection.title}</h2>
            </div>
            {activeSection.instruction && (
              <p className="text-sm font-semibold italic text-[#4A443B]">{activeSection.instruction}</p>
            )}
          </div>

          {/* Body: Split-Pane for Passages / Centered for non-passage */}
          <div
            className={
              hasPassage
                ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-start'
                : 'max-w-4xl mx-auto space-y-5'
            }
          >
            {activeSection.passage && (
              <article
                className={`lg:col-span-6 lg:sticky ${
                  showGlobalNavbarOffset
                    ? 'lg:top-[192px] lg:max-h-[calc(100vh-215px)]'
                    : 'lg:top-[126px] lg:max-h-[calc(100vh-146px)]'
                } bg-white nb-card flex flex-col max-h-none ${
                  shouldProtectSelection ? 'select-none' : ''
                }`}
              >
                <div className="px-5 py-3.5 bg-[#FFF9E3] border-b-[3px] border-[#141414] flex items-center justify-between gap-2">
                  <div>
                    {activeSection.passage.tagline && (
                      <div className="font-mono-num text-[10px] font-bold uppercase text-[#4A443B]">
                        {activeSection.passage.tagline}
                      </div>
                    )}
                    <h3 className="font-display font-black text-lg text-[#141414]">
                      {activeSection.passage.title || `Đoạn văn Phần ${activeSection.code}`}
                    </h3>
                  </div>
                  <FileText className="w-5 h-5 text-[#141414] shrink-0" />
                </div>

                <div
                  className={`p-5 overflow-y-auto space-y-4 font-body font-semibold text-[#1F1D1A] ${passageFontClass}`}
                >
                  {activeSection.passage.paragraphs.map((para, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      {activeSection.passage?.style === 'academic' && (
                        <span className="shrink-0 mt-1 font-mono-num text-[11px] font-bold px-1.5 py-0.5 bg-[#FFF9ED] border border-[#141414]">
                          P{idx + 1}
                        </span>
                      )}
                      <p className="flex-1">
                        <RichText
                          text={para}
                          blanks={blankStatuses}
                          activeQuestionId={activeQuestionId}
                          onSelectBlank={jumpToQuestion}
                        />
                      </p>
                    </div>
                  ))}
                  {activeSection.passage.callout && (
                    <div className="p-3.5 bg-[#FFE566] border-2 border-[#141414] font-display font-bold text-[#141414]">
                      <RichText
                        text={activeSection.passage.callout}
                        blanks={blankStatuses}
                        activeQuestionId={activeQuestionId}
                        onSelectBlank={jumpToQuestion}
                      />
                    </div>
                  )}
                </div>
              </article>
            )}

            {/* Question Cards */}
            <div className={hasPassage ? 'lg:col-span-6 space-y-4' : 'space-y-4'}>
              {sectionQuestions.map((q) => {
                const ans = answersMap[q.id];
                const g = gradeByQId.get(q.id);
                const isFlagged = flagged.includes(q.id);
                const isActive = activeQuestionId === q.id;
                const orderedOptions = getOrderedOptions(
                  session?.attempt.id,
                  q.id,
                  q.type,
                  q.options,
                  shouldShuffleOptions
                );

                return (
                  <div
                    key={q.id}
                    ref={(el) => {
                      questionRefs.current[q.id] = el;
                    }}
                    onClick={() => setActiveQuestionId(q.id)}
                    className={`bg-white border-[3px] p-5 space-y-3.5 ${
                      isReviewMode
                        ? g?.needsManualGrading
                          ? 'border-[#9A5B00] shadow-[4px_4px_0_#9A5B00]'
                          : g?.isCorrect
                            ? 'border-[#15803D] shadow-[4px_4px_0_#15803D]'
                            : 'border-[#C81E1E] shadow-[4px_4px_0_#C81E1E]'
                        : isActive
                          ? 'border-[#141414] shadow-[5px_5px_0_#141414] ring-2 ring-[#2F63E0]'
                          : 'border-[#141414] shadow-[4px_4px_0_#141414]'
                    }`}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#E5E0D5]">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono-num text-xs font-black px-2.5 py-0.5 bg-[#141414] text-white">
                          {String(q.id).padStart(2, '0')}
                        </span>
                        <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#FFF9ED] border border-[#141414]">
                          {q.tag}
                        </span>
                        {q.type === 'MULTIPLE_SELECT' && (
                          <span className="font-mono-num text-[10px] font-bold px-1.5 py-0.5 bg-[#EFF6FF] text-[#1D4ED8] border border-[#1D4ED8]">
                            CHỌN NHIỀU ĐÁP ÁN
                          </span>
                        )}
                        {q.type === 'ESSAY_WRITING' && (
                          <span className="font-mono-num text-[10px] font-bold px-1.5 py-0.5 bg-[#FFFBEB] text-[#9A5B00] border border-[#9A5B00]">
                            TỰ LUẬN · {q.points} ĐIỂM
                          </span>
                        )}
                        {isReviewMode && g && (
                          <span
                            className={`font-mono-num text-[11px] font-bold px-2 py-0.5 border ${
                              g.needsManualGrading
                                ? 'bg-[#FFFBEB] border-[#9A5B00] text-[#9A5B00]'
                                : g.isCorrect
                                  ? 'bg-[#ECFDF5] border-[#15803D] text-[#15803D]'
                                  : 'bg-[#FEF2F2] border-[#C81E1E] text-[#C81E1E]'
                            }`}
                          >
                            {g.needsManualGrading
                              ? 'Chờ GV chấm'
                              : `${g.earnedPoints}/${g.maxPoints}đ`}
                          </span>
                        )}
                      </div>

                      {!isReviewMode && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFlag(q.id);
                          }}
                          className={`inline-flex items-center gap-1 px-2 py-1 border-2 font-display font-bold text-xs nb-focus ${
                            isFlagged
                              ? 'bg-[#FF9F1C] border-[#141414] text-[#141414]'
                              : 'bg-white border-[#D6D1C7] text-[#4A443B] hover:border-[#141414]'
                          }`}
                        >
                          <Flag className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">
                            {isFlagged ? 'Đã đánh dấu' : 'Xem lại'}
                          </span>
                        </button>
                      )}
                    </div>

                    {/* Prompt */}
                    <p
                      className={`font-body font-bold text-[15.5px] text-[#141414] leading-relaxed ${
                        shouldProtectSelection ? 'select-none' : ''
                      }`}
                    >
                      <RichText text={q.prompt} />
                    </p>

                    {/* Arrangement Lines if present */}
                    {q.arrangementContext && (
                      <div
                        className={`p-3.5 bg-[#FFF9ED] border-2 border-[#141414] space-y-2 ${
                          shouldProtectSelection ? 'select-none' : ''
                        }`}
                      >
                        {q.arrangementContext.header && (
                          <div className="font-display font-extrabold text-sm">
                            {q.arrangementContext.header}
                          </div>
                        )}
                        {q.arrangementContext.intro && (
                          <p className="text-sm font-semibold">{q.arrangementContext.intro}</p>
                        )}
                        {q.arrangementContext.lines.map((line) => (
                          <div
                            key={line.label}
                            className="flex items-start gap-2 bg-white p-2 border border-[#141414] text-sm font-semibold"
                          >
                            <span className="w-6 h-6 shrink-0 bg-[#FFE566] border border-[#141414] font-mono-num text-xs font-black flex items-center justify-center">
                              {line.label}
                            </span>
                            <div>
                              {line.speaker && (
                                <strong className="text-[#536632] mr-1">{line.speaker}:</strong>
                              )}
                              {line.text}
                            </div>
                          </div>
                        ))}
                        {q.arrangementContext.closing && (
                          <p className="text-sm font-semibold">{q.arrangementContext.closing}</p>
                        )}
                        {q.arrangementContext.signature && (
                          <div className="font-display font-extrabold text-sm">
                            {q.arrangementContext.signature}
                          </div>
                        )}
                      </div>
                    )}

                    {/* QUESTION INPUT BY TYPE */}
                    {q.type === 'FILL_IN_BLANK' ? (
                      <div className="space-y-2">
                        <label htmlFor={`fib-${q.id}`} className="sr-only">
                          Nhập câu trả lời câu {q.id}
                        </label>
                        <input
                          id={`fib-${q.id}`}
                          type="text"
                          disabled={isReviewMode}
                          value={ans?.textAnswer ?? ''}
                          onChange={(e) => updateTextAnswer(q.id, e.target.value)}
                          placeholder="Nhập từ / cụm từ cần điền..."
                          className="w-full select-text bg-white border-2 border-[#141414] px-3.5 py-2.5 font-body font-bold text-sm text-[#141414] placeholder:text-[#6B655B] disabled:bg-[#F4F1EA] nb-focus"
                        />
                        {result?.showAnswers && 'acceptedAnswers' in q && q.acceptedAnswers && (
                          <div className="text-xs font-bold text-[#15803D]">
                            Đáp án chấp nhận: {q.acceptedAnswers.join(' / ')}
                          </div>
                        )}
                      </div>
                    ) : q.type === 'ESSAY_WRITING' ? (
                      <div className="space-y-2">
                        <textarea
                          rows={6}
                          disabled={isReviewMode}
                          value={ans?.textAnswer ?? ''}
                          onChange={(e) => updateTextAnswer(q.id, e.target.value)}
                          placeholder="Viết bài trả lời của bạn tại đây..."
                          className="w-full select-text bg-white border-2 border-[#141414] p-3.5 font-body font-semibold text-sm text-[#141414] placeholder:text-[#6B655B] disabled:bg-[#F4F1EA] nb-focus"
                        />
                        <div className="text-right font-mono-num text-xs font-bold text-[#4A443B]">
                          Số từ: {countWords(ans?.textAnswer ?? '')} words
                        </div>

                        {/* Teacher Inline Manual Grading Box */}
                        {isTeacherGrading && g && (
                          <div className="p-3.5 bg-[#FFF9E3] border-2 border-[#141414] grid grid-cols-1 sm:grid-cols-12 gap-3">
                            <div className="sm:col-span-3">
                              <label className="block font-mono-num text-[11px] font-bold uppercase mb-1">
                                Điểm (/{g.maxPoints})
                              </label>
                              <input
                                type="number"
                                step="0.25"
                                min={0}
                                max={g.maxPoints}
                                value={manualScores[q.id] ?? g.earnedPoints}
                                onChange={(e) =>
                                  setManualScores((prev) => ({
                                    ...prev,
                                    [q.id]: Number(e.target.value),
                                  }))
                                }
                                className="w-full bg-white border-2 border-[#141414] px-2.5 py-1.5 font-mono-num text-sm font-bold"
                              />
                            </div>
                            <div className="sm:col-span-9">
                              <label className="block font-mono-num text-[11px] font-bold uppercase mb-1">
                                Nhận xét riêng câu này
                              </label>
                              <input
                                type="text"
                                value={manualComments[q.id] ?? ''}
                                onChange={(e) =>
                                  setManualComments((prev) => ({
                                    ...prev,
                                    [q.id]: e.target.value,
                                  }))
                                }
                                placeholder="Nhận xét về ngữ pháp, từ vựng, ý tưởng..."
                                className="w-full bg-white border-2 border-[#141414] px-2.5 py-1.5 text-sm font-semibold"
                              />
                            </div>
                          </div>
                        )}
                        {!isTeacherGrading && g?.teacherComment && (
                          <div className="p-3 bg-[#EFF6FF] border border-[#1D4ED8] text-xs font-bold text-[#141414]">
                            <strong className="text-[#1D4ED8]">Nhận xét GV:</strong> {g.teacherComment}
                          </div>
                        )}
                      </div>
                    ) : (
                      /* Single Choice, True/False, Multiple Select (deterministically shuffled per attempt when enabled) */
                      <div
                        className={
                          orderedOptions.every(({ option }) => option.text.length <= 26)
                            ? 'grid grid-cols-1 sm:grid-cols-2 gap-2.5'
                            : 'space-y-2.5'
                        }
                      >
                        {orderedOptions.map(({ option: opt, displayLetter }) => {
                          const chosenList = ans?.selectedOptionIds ?? [];
                          const isSelected = chosenList.includes(opt.id);
                          const correctList =
                            q.type === 'MULTIPLE_SELECT'
                              ? 'correctOptionIds' in q
                                ? q.correctOptionIds ?? []
                                : []
                              : 'correctOptionId' in q && q.correctOptionId
                                ? [q.correctOptionId]
                                : [];
                          const isThisCorrect =
                            Boolean(result?.showAnswers) && correctList.includes(opt.id);

                          let optClass = 'bg-white text-[#141414] border-[#141414] hover:bg-[#FFF9ED]';
                          let badgeClass = 'bg-[#FFF9ED] text-[#141414] border-[#141414]';

                          if (isReviewMode) {
                            if (isThisCorrect) {
                              optClass = 'bg-[#ECFDF5] border-[#15803D] text-[#141414]';
                              badgeClass = 'bg-[#15803D] text-white border-[#15803D]';
                            } else if (isSelected && result?.showAnswers && !isThisCorrect) {
                              optClass = 'bg-[#FEF2F2] border-[#C81E1E] text-[#141414]';
                              badgeClass = 'bg-[#C81E1E] text-white border-[#C81E1E]';
                            } else if (isSelected) {
                              optClass = 'bg-[#FFE566] border-[#141414] text-[#141414]';
                              badgeClass = 'bg-[#141414] text-white border-[#141414]';
                            } else {
                              optClass = 'bg-white/70 border-[#D6D1C7] text-[#4A443B]';
                              badgeClass = 'bg-[#F4F1EA] border-[#D6D1C7] text-[#4A443B]';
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
                              disabled={isReviewMode}
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveQuestionId(q.id);
                                if (q.type === 'MULTIPLE_SELECT') toggleMultiOption(q.id, opt.id);
                                else selectSingleOption(q.id, opt.id);
                              }}
                              className={`w-full text-left flex items-start gap-3 p-3 border-2 transition-all nb-focus ${
                                shouldProtectSelection ? 'select-none' : ''
                              } ${optClass}`}
                            >
                              <span
                                className={`shrink-0 w-7 h-7 flex items-center justify-center border-2 font-mono-num text-xs font-black ${badgeClass}`}
                              >
                                {displayLetter}
                              </span>
                              <span className="font-body font-bold text-[15px] leading-snug pt-0.5 flex-1">
                                {opt.text}
                              </span>
                              {isThisCorrect && (
                                <CheckCircle2 className="w-5 h-5 text-[#15803D] shrink-0 mt-0.5" />
                              )}
                              {isReviewMode && result?.showAnswers && isSelected && !isThisCorrect && (
                                <XCircle className="w-5 h-5 text-[#C81E1E] shrink-0 mt-0.5" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Explanation (only shown when server grants showAnswers === true) */}
                    {result?.showAnswers && 'explanation' in q && q.explanation && (
                      <div className="p-3.5 bg-[#EFF6FF] border-2 border-[#1D4ED8] text-xs sm:text-sm font-semibold text-[#1F1D1A]">
                        <strong className="font-mono-num text-xs uppercase text-[#1D4ED8] block mb-0.5">
                          Giải thích chi tiết
                        </strong>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Section Prev / Next */}
              <div className="flex items-center justify-between pt-3">
                <button
                  type="button"
                  disabled={activeSecIndex <= 0}
                  onClick={() => {
                    const prevSec = examData.sections[activeSecIndex - 1];
                    setActiveSectionCode(prevSec.code);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-white text-[#141414] nb-btn font-display font-bold text-xs disabled:opacity-40"
                >
                  <ArrowLeft className="w-4 h-4" /> Phần trước
                </button>

                {activeSecIndex < examData.sections.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => {
                      const nextSec = examData.sections[activeSecIndex + 1];
                      setActiveSectionCode(nextSec.code);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#141414] text-white nb-btn font-display font-bold text-xs"
                  >
                    Phần tiếp theo <ArrowRight className="w-4 h-4 text-[#FFE566]" />
                  </button>
                ) : !isReviewMode ? (
                  <button
                    type="button"
                    onClick={() => setShowSubmitModal(true)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#536632] text-white nb-btn font-display font-extrabold text-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Nộp bài ngay
                  </button>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Live Proctoring Warning Toast (non-blocking) */}
      {proctor.toast && !isReviewMode && !proctor.isLockedOut && !proctor.sessionConflict && (
        <div
          role="status"
          aria-live="assertive"
          className={`fixed bottom-5 right-5 z-[850] w-[calc(100vw-2.5rem)] max-w-sm border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] p-4 flex items-start gap-3 ${
            proctor.toast.tone === 'danger'
              ? 'bg-[#FEF2F2] text-[#141414]'
              : proctor.toast.tone === 'warning'
                ? 'bg-[#FFE566] text-[#141414]'
                : 'bg-[#FFF9ED] text-[#141414]'
          }`}
        >
          <span
            className={`w-8 h-8 border-2 border-[#141414] flex items-center justify-center shrink-0 ${
              proctor.toast.tone === 'danger'
                ? 'bg-[#C81E1E] text-white'
                : proctor.toast.tone === 'warning'
                  ? 'bg-[#FF9F1C] text-[#141414]'
                  : 'bg-[#141414] text-[#FFE566]'
            }`}
          >
            {proctor.toast.tone === 'danger' ? (
              <ShieldAlert className="w-4 h-4" />
            ) : proctor.toast.tone === 'warning' ? (
              <AlertTriangle className="w-4 h-4" />
            ) : (
              <Lock className="w-4 h-4" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <div className="font-display font-black text-xs uppercase text-[#141414]">
              {proctor.toast.title}
            </div>
            <p className="text-xs font-bold text-[#1F1D1A] mt-0.5 leading-snug">
              {proctor.toast.message}
            </p>
          </div>
          <button
            type="button"
            onClick={proctor.dismissToast}
            aria-label="Đóng cảnh báo"
            className="w-6 h-6 bg-white border-2 border-[#141414] flex items-center justify-center shrink-0 hover:bg-[#FFF9ED]"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Initial Fullscreen Entry Gate (0 violations, shown if browser blocked or user reloaded outside FS) */}
      {!isReviewMode &&
        proctor.needsInitialFullscreen &&
        !proctor.isLockedOut &&
        !proctor.sessionConflict && (
          <div className="fixed inset-0 z-[940] bg-[#141414]/80 backdrop-blur-md flex items-center justify-center p-4">
            <div
              role="dialog"
              aria-modal="true"
              className="w-full max-w-md bg-white border-[3px] border-[#141414] shadow-[8px_8px_0_#FFE566] overflow-hidden"
            >
              <div className="px-5 py-4 bg-[#FFE566] border-b-[3px] border-[#141414] flex items-center gap-3">
                <span className="w-10 h-10 bg-[#141414] text-[#FFE566] border-2 border-[#141414] flex items-center justify-center shrink-0">
                  <Maximize2 className="w-5 h-5" />
                </span>
                <div>
                  <div className="font-mono-num text-[10px] font-black uppercase text-[#141414]">
                    {activeAntiCheatConfig.mode === 'STRICT'
                      ? 'THI NGHIÊM NGẶT'
                      : 'PHÒNG THI GIÁM SÁT'}
                  </div>
                  <h2 className="font-display font-black text-base text-[#141414]">
                    Bật Toàn màn hình để làm bài
                  </h2>
                </div>
              </div>
              <div className="p-5 space-y-4">
                <p className="text-sm font-bold text-[#1F1D1A] leading-relaxed">
                  Bài thi yêu cầu làm bài ở chế độ Toàn màn hình để đảm bảo tập trung và công bằng.
                  Bấm nút bên dưới để mở khóa đề thi ngay.
                </p>
                <button
                  type="button"
                  autoFocus
                  onClick={() => void proctor.enterFullscreen()}
                  className="w-full py-3.5 px-5 bg-[#141414] text-white nb-btn nb-focus font-display font-black text-sm uppercase flex items-center justify-center gap-2"
                >
                  <Maximize2 className="w-4 h-4 text-[#FFE566]" />
                  <span>Vào toàn màn hình & Bắt đầu</span>
                </button>
              </div>
            </div>
          </div>
        )}

      {/* Blurred Lockdown Warning Overlay (ESC Fullscreen Exit / Tab Switch / Window Blur) */}
      {!isReviewMode && proctor.isLockedOut && !proctor.sessionConflict && (
        <div
          data-testid="exam-lockdown-overlay"
          className="fixed inset-0 z-[950] bg-[#141414]/80 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="proctor-lockdown-title"
            className="w-full max-w-lg bg-white border-[3px] border-[#141414] shadow-[8px_8px_0_#C81E1E] overflow-hidden"
          >
            {/* Alert Header */}
            <div className="px-6 py-4 bg-[#C81E1E] text-white border-b-[3px] border-[#141414] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 bg-[#FFE566] text-[#141414] border-2 border-[#141414] flex items-center justify-center shrink-0">
                  <ShieldAlert className="w-6 h-6" />
                </span>
                <div>
                  <div className="font-mono-num text-[10px] font-black uppercase text-[#FFE566]">
                    HỆ THỐNG GIÁM SÁT PHÒNG THI
                  </div>
                  <h2
                    id="proctor-lockdown-title"
                    className="font-display font-black text-base sm:text-lg leading-tight"
                  >
                    Cảnh báo vi phạm quy chế!
                  </h2>
                </div>
              </div>
              <span className="font-mono-num text-xs font-black px-2.5 py-1 bg-[#141414] text-[#FFE566] border-2 border-white shrink-0">
                {activeAntiCheatConfig.mode === 'STRICT'
                  ? `${proctor.violationCount}/${proctor.maxViolations}`
                  : `${proctor.violationCount} lỗi`}
              </span>
            </div>

            {/* Alert Body */}
            <div className="p-6 space-y-4">
              <div className="p-3.5 bg-[#FEF2F2] border-2 border-[#C81E1E] space-y-1">
                <div className="font-mono-num text-[11px] font-black uppercase text-[#C81E1E]">
                  {proctor.lockoutType
                    ? PROCTORING_VIOLATION_LABELS[proctor.lockoutType]
                    : 'Vi phạm quy chế phòng thi'}
                </div>
                <p className="text-sm font-bold text-[#141414]">
                  {proctor.lockoutReason ||
                    'Hệ thống phát hiện bạn vừa rời khỏi không gian phòng thi. Sự kiện này đã được ghi nhận.'}
                </p>
              </div>

              {/* Strike Meter */}
              <div className="p-3.5 bg-[#FFF9ED] border-2 border-[#141414] space-y-2">
                <div className="flex items-center justify-between text-xs font-mono-num font-bold text-[#141414]">
                  <span>
                    Tổng số lần vi phạm:{' '}
                    <strong className="text-[#C81E1E]">
                      {proctor.violationCount}
                      {activeAntiCheatConfig.mode === 'STRICT'
                        ? ` / ${proctor.maxViolations}`
                        : ''}
                    </strong>
                  </span>
                  {proctor.totalAwaySeconds > 0 && (
                    <span className="text-[#B85600]">Rời trang: {proctor.totalAwaySeconds}s</span>
                  )}
                </div>

                {activeAntiCheatConfig.mode === 'STRICT' && (
                  <>
                    <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${Math.min(10, proctor.maxViolations)}, minmax(0, 1fr))` }}>
                      {Array.from({ length: Math.min(10, proctor.maxViolations) }).map((_, i) => (
                        <div
                          key={i}
                          className={`h-2.5 border-2 border-[#141414] ${
                            i < proctor.violationCount ? 'bg-[#C81E1E]' : 'bg-white'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs font-extrabold text-[#C81E1E]">
                      {proctor.maxViolations - proctor.violationCount > 0
                        ? `Còn ${proctor.maxViolations - proctor.violationCount} lần cảnh báo trước khi hệ thống TỰ ĐỘNG NỘP BÀI!`
                        : 'Bạn đã chạm ngưỡng giới hạn vi phạm tối đa!'}
                    </p>
                  </>
                )}
              </div>

              <button
                type="button"
                autoFocus
                onClick={() => void proctor.resumeFromLockout()}
                className="w-full py-3.5 px-5 bg-[#FFE566] hover:bg-[#FDE047] text-[#141414] nb-btn nb-focus font-display font-black text-sm uppercase tracking-wide flex items-center justify-center gap-2"
              >
                <Maximize2 className="w-4 h-4 stroke-[2.5]" />
                <span>
                  {activeAntiCheatConfig.requireFullscreen && proctor.fullscreenSupported
                    ? 'Quay lại toàn màn hình & Tiếp tục'
                    : 'Tôi đã hiểu & Tiếp tục làm bài'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Single-Session 409 Conflict Lockout Modal */}
      {!isReviewMode && proctor.sessionConflict && (
        <div
          data-testid="session-conflict-modal"
          className="fixed inset-0 z-[960] bg-[#141414]/85 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            role="alertdialog"
            aria-modal="true"
            className="w-full max-w-md bg-white border-[3px] border-[#141414] shadow-[8px_8px_0_#C81E1E] overflow-hidden"
          >
            <div className="px-6 py-4 bg-[#141414] text-white border-b-[3px] border-[#141414] flex items-center gap-3">
              <span className="w-10 h-10 bg-[#C81E1E] text-white border-2 border-white flex items-center justify-center shrink-0">
                <Lock className="w-5 h-5" />
              </span>
              <div>
                <div className="font-mono-num text-[10px] font-black uppercase text-[#FFE566]">
                  409 · SINGLE-SESSION LOCK
                </div>
                <h2 className="font-display font-black text-base leading-tight">
                  Phiên thi đang mở ở tab/thiết bị khác
                </h2>
              </div>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-sm font-bold text-[#141414] leading-relaxed">
                {proctor.sessionConflictMessage ||
                  'Phiên thi này đang mở ở tab hoặc thiết bị khác. Vui lòng chỉ làm bài trên 1 màn hình duy nhất.'}
              </p>
              <div className="p-3 bg-[#FFF9ED] border-2 border-[#141414] text-xs font-bold text-[#4A443B]">
                Các đáp án trước đó đã được lưu an toàn trên máy chủ. Hãy đóng các tab dư thừa và mở
                lại bài làm trên duy nhất 1 cửa sổ.
              </div>
              <button
                type="button"
                autoFocus
                onClick={handleExitClick}
                className="w-full py-3 px-4 bg-[#141414] text-white nb-btn nb-focus font-display font-extrabold text-sm uppercase flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-4 h-4 text-[#FFE566]" />
                <span>Thoát phòng thi</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Question Navigator Drawer */}
      {showNavDrawer && (
        <div
          className="fixed inset-0 z-[200] bg-black/50 flex justify-end"
          onClick={() => setShowNavDrawer(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#FFF9ED] border-l-[3px] border-[#141414] h-full flex flex-col"
          >
            <div className="p-4 bg-white border-b-2 border-[#141414] flex items-center justify-between">
              <h2 className="font-display font-black text-base text-[#141414]">
                Bảng câu hỏi ({answeredCount}/{examData.questions.length})
              </h2>
              <button
                type="button"
                onClick={() => setShowNavDrawer(false)}
                aria-label="Đóng bảng câu"
                className="w-9 h-9 border-2 border-[#141414] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 overflow-y-auto flex-1 space-y-4">
              {examData.sections.map((sec) => (
                <div key={sec.code}>
                  <div className="font-display font-extrabold text-xs uppercase mb-2">
                    Phần {sec.code} · {sec.shortTitle}
                  </div>
                  <div className="grid grid-cols-5 gap-2">
                    {sec.questionIds.map((qId) => {
                      const a = answersMap[qId];
                      const hasAns = Boolean(a?.selectedOptionIds?.length || a?.textAnswer?.trim());
                      const g = gradeByQId.get(qId);
                      const isFlag = flagged.includes(qId);
                      let cls = 'bg-white text-[#141414]';
                      if (isReviewMode && g) {
                        cls = g.needsManualGrading
                          ? 'bg-[#FFE566] text-[#141414]'
                          : g.isCorrect
                            ? 'bg-[#15803D] text-white'
                            : 'bg-[#C81E1E] text-white';
                      } else if (isFlag) cls = 'bg-[#FF9F1C] text-[#141414]';
                      else if (hasAns) cls = 'bg-[#536632] text-white';

                      return (
                        <button
                          key={qId}
                          type="button"
                          onClick={() => jumpToQuestion(qId)}
                          className={`h-9 border-2 border-[#141414] font-mono-num text-xs font-bold ${cls}`}
                        >
                          {qId}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* Submit Confirm Modal */}
      {showSubmitModal && !isReviewMode && (
        <div
          className="fixed inset-0 z-[900] bg-black/60 flex items-center justify-center p-4"
          onClick={() => setShowSubmitModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white border-[3px] border-[#141414] shadow-[8px_8px_0_#141414] p-6 space-y-4"
          >
            <div className="flex items-center gap-3">
              <span className="w-10 h-10 bg-[#FFE566] border-2 border-[#141414] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </span>
              <div>
                <h2 className="font-display font-black text-lg text-[#141414]">
                  Xác nhận nộp bài?
                </h2>
                <p className="text-xs font-mono-num font-bold text-[#4A443B]">
                  Đã trả lời {answeredCount}/{examData.questions.length} câu · Còn{' '}
                  {formatTime(remainingSeconds)}
                </p>
              </div>
            </div>

            {submitError && (
              <div className="p-3 bg-[#FEF2F2] border border-[#C81E1E] text-xs font-bold text-[#C81E1E]">
                {submitError}
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="px-4 py-2 bg-white border-2 border-[#141414] font-display font-bold text-sm"
              >
                Làm tiếp
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleSubmit()}
                className="inline-flex items-center gap-2 px-5 py-2 bg-[#536632] text-white nb-btn font-display font-extrabold text-sm"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Nộp bài & Chấm điểm</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
