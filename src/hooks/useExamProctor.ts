import { useCallback, useEffect, useRef, useState } from 'react';
import {
  PROCTORING_VIOLATION_LABELS,
  type AntiCheatConfig,
  type AttemptResultPayload,
  type ProctoringLogEntry,
  type ProctoringSummary,
  type ProctoringViolationType,
  type StudentAnswerPayload,
  type TrustLevel,
} from '../types/lms';
import { ApiClientError, reportAttemptViolationApi } from '../services/api';

interface FullscreenDocument extends Document {
  webkitFullscreenElement?: Element | null;
  webkitFullscreenEnabled?: boolean;
  webkitExitFullscreen?: () => Promise<void> | void;
}

interface FullscreenElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

/**
 * Detects whether the current browser supports the Fullscreen API.
 * Returns false on iOS Safari / embedded WebViews so mobile students get Focus Mode gracefully.
 */
export function isFullscreenSupported(): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as FullscreenDocument;
  const el = document.documentElement as FullscreenElement;
  const hasMethod =
    typeof el.requestFullscreen === 'function' ||
    typeof el.webkitRequestFullscreen === 'function';
  if (!hasMethod) return false;
  if (typeof doc.fullscreenEnabled === 'boolean') return doc.fullscreenEnabled;
  if (typeof doc.webkitFullscreenEnabled === 'boolean') return doc.webkitFullscreenEnabled;
  return true;
}

export function getIsInFullscreen(): boolean {
  if (typeof document === 'undefined') return false;
  const doc = document as FullscreenDocument;
  return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
}

/**
 * Triggers fullscreen immediately. Must be invoked synchronously within a user gesture handler
 * (e.g. button click or form submit) so browsers grant activation without gesture-expiry errors.
 */
export function requestExamFullscreen(): Promise<boolean> {
  if (!isFullscreenSupported()) return Promise.resolve(false);
  const el = document.documentElement as FullscreenElement;
  try {
    const req =
      typeof el.requestFullscreen === 'function'
        ? el.requestFullscreen()
        : el.webkitRequestFullscreen?.();
    if (req && typeof (req as Promise<void>).then === 'function') {
      return (req as Promise<void>)
        .then(() => true)
        .catch(() => getIsInFullscreen());
    }
    return Promise.resolve(getIsInFullscreen());
  } catch {
    return Promise.resolve(false);
  }
}

export async function exitExamFullscreen(): Promise<void> {
  if (typeof document === 'undefined') return;
  const doc = document as FullscreenDocument;
  if (!doc.fullscreenElement && !doc.webkitFullscreenElement) return;
  try {
    if (typeof doc.exitFullscreen === 'function') {
      await doc.exitFullscreen();
    } else if (typeof doc.webkitExitFullscreen === 'function') {
      await doc.webkitExitFullscreen();
    }
  } catch {
    // Ignore browser fullscreen exit errors
  }
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || target.isContentEditable;
}

export interface ProctorToast {
  id: number;
  tone: 'warning' | 'danger' | 'info';
  title: string;
  message: string;
}

export interface UseExamProctorOptions {
  attemptId?: string | null;
  sessionToken?: string;
  antiCheatConfig: AntiCheatConfig;
  initialProctoring?: ProctoringSummary | null;
  isReviewMode: boolean;
  isTeacherGrading: boolean;
  activeQuestionId: number;
  getAnswers: () => StudentAnswerPayload[];
  getFlagged: () => number[];
  onAutoSubmitted?: (result: AttemptResultPayload) => void;
}

export interface UseExamProctorResult {
  isActive: boolean;
  fullscreenSupported: boolean;
  isFullscreen: boolean;
  needsInitialFullscreen: boolean;
  isLockedOut: boolean;
  lockoutReason: string | null;
  lockoutType: ProctoringViolationType | null;
  violationCount: number;
  maxViolations: number;
  totalAwaySeconds: number;
  trustLevel: TrustLevel;
  logs: ProctoringLogEntry[];
  toast: ProctorToast | null;
  sessionConflict: boolean;
  sessionConflictMessage: string | null;
  dismissToast: () => void;
  enterFullscreen: () => Promise<boolean>;
  resumeFromLockout: () => Promise<void>;
  notifySessionConflict: (message?: string) => void;
  prepareForIntentionalExit: () => void;
}

const GRACE_MS = 1200;
const SPLIT_SCREEN_DEBOUNCE_MS = 15000;
const COPY_PASTE_DEBOUNCE_MS = 5000;
const DEVTOOLS_DEBOUNCE_MS = 8000;
const TAB_BLUR_DEDUPE_MS = 2000;

export function useExamProctor({
  attemptId,
  sessionToken,
  antiCheatConfig,
  initialProctoring,
  isReviewMode,
  isTeacherGrading,
  activeQuestionId,
  getAnswers,
  getFlagged,
  onAutoSubmitted,
}: UseExamProctorOptions): UseExamProctorResult {
  const isActive = Boolean(
    attemptId && !isReviewMode && !isTeacherGrading && antiCheatConfig.mode !== 'RELAXED'
  );

  const [fullscreenSupported] = useState<boolean>(() => isFullscreenSupported());
  const [isFullscreen, setIsFullscreen] = useState<boolean>(() => getIsInFullscreen());
  const [needsInitialFullscreen, setNeedsInitialFullscreen] = useState<boolean>(() =>
    Boolean(isActive && antiCheatConfig.requireFullscreen && isFullscreenSupported() && !getIsInFullscreen())
  );
  const [isLockedOut, setIsLockedOut] = useState<boolean>(false);
  const [lockoutReason, setLockoutReason] = useState<string | null>(null);
  const [lockoutType, setLockoutType] = useState<ProctoringViolationType | null>(null);

  const [violationCount, setViolationCount] = useState<number>(
    initialProctoring?.violationCount ?? 0
  );
  const [totalAwaySeconds, setTotalAwaySeconds] = useState<number>(
    initialProctoring?.totalAwaySeconds ?? 0
  );
  const [trustLevel, setTrustLevel] = useState<TrustLevel>(
    initialProctoring?.trustLevel ?? 'HIGH'
  );
  const [logs, setLogs] = useState<ProctoringLogEntry[]>(initialProctoring?.logs ?? []);

  const [toast, setToast] = useState<ProctorToast | null>(null);
  const [sessionConflict, setSessionConflict] = useState<boolean>(false);
  const [sessionConflictMessage, setSessionConflictMessage] = useState<string | null>(null);

  // Refs to prevent stale closures inside long-lived window/document listeners
  const activeQuestionIdRef = useRef(activeQuestionId);
  const getAnswersRef = useRef(getAnswers);
  const getFlaggedRef = useRef(getFlagged);
  const onAutoSubmittedRef = useRef(onAutoSubmitted);
  const sessionTokenRef = useRef(sessionToken);

  useEffect(() => {
    activeQuestionIdRef.current = activeQuestionId;
    getAnswersRef.current = getAnswers;
    getFlaggedRef.current = getFlagged;
    onAutoSubmittedRef.current = onAutoSubmitted;
    sessionTokenRef.current = sessionToken;
  });

  const hasEnteredFullscreenRef = useRef<boolean>(getIsInFullscreen());
  const intentionalExitRef = useRef<boolean>(false);
  const autoSubmittedRef = useRef<boolean>(false);
  const sessionConflictRef = useRef<boolean>(false);

  const hiddenAtRef = useRef<number | null>(null);
  const blurredAtRef = useRef<number | null>(null);
  const lastTabSwitchAtRef = useRef<number>(0);
  const lastViolationByTypeRef = useRef<Partial<Record<ProctoringViolationType, number>>>({});

  const blurGraceTimerRef = useRef<number | null>(null);
  const fsExitCheckTimerRef = useRef<number | null>(null);
  const resizeDebounceTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastCounterRef = useRef<number>(0);

  const showToast = useCallback(
    (tone: ProctorToast['tone'], title: string, message: string) => {
      toastCounterRef.current += 1;
      setToast({ id: toastCounterRef.current, tone, title, message });
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 5200);
    },
    []
  );

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  const notifySessionConflict = useCallback((message?: string) => {
    if (sessionConflictRef.current) return;
    sessionConflictRef.current = true;
    intentionalExitRef.current = true;
    setSessionConflict(true);
    setSessionConflictMessage(
      message ||
        'Phiên thi này đang mở ở tab hoặc thiết bị khác. Vui lòng chỉ làm bài trên 1 màn hình duy nhất.'
    );
    setIsLockedOut(false);
    setNeedsInitialFullscreen(false);
    void exitExamFullscreen();
  }, []);

  const prepareForIntentionalExit = useCallback(() => {
    intentionalExitRef.current = true;
    setIsLockedOut(false);
    setNeedsInitialFullscreen(false);
  }, []);

  const reportViolation = useCallback(
    async (
      type: ProctoringViolationType,
      message: string,
      options?: { durationSeconds?: number; debounceMs?: number; triggerLockout?: boolean }
    ) => {
      if (!isActive || !attemptId || autoSubmittedRef.current || sessionConflictRef.current) {
        return;
      }

      const now = Date.now();
      const debounceMs = options?.debounceMs ?? 0;
      if (debounceMs > 0) {
        const prevAt = lastViolationByTypeRef.current[type] ?? 0;
        if (now - prevAt < debounceMs) return;
      }
      lastViolationByTypeRef.current[type] = now;

      if (options?.triggerLockout) {
        setIsLockedOut(true);
        setLockoutType(type);
        setLockoutReason(message);
      }

      // Optimistic local log entry so UI responds instantaneously
      const optimisticEntry: ProctoringLogEntry = {
        type,
        message,
        durationSeconds: options?.durationSeconds,
        questionId: activeQuestionIdRef.current,
        timestamp: new Date().toISOString(),
      };
      setLogs((prev) => [...prev.slice(-99), optimisticEntry]);
      setViolationCount((prev) => prev + 1);
      if (options?.durationSeconds) {
        setTotalAwaySeconds((prev) => prev + options.durationSeconds!);
      }

      showToast(
        antiCheatConfig.mode === 'STRICT' ? 'danger' : 'warning',
        PROCTORING_VIOLATION_LABELS[type],
        message
      );

      try {
        const res = await reportAttemptViolationApi(attemptId, {
          type,
          message,
          durationSeconds: options?.durationSeconds,
          questionId: activeQuestionIdRef.current,
          sessionToken: sessionTokenRef.current,
          answers: getAnswersRef.current(),
          flaggedQuestionIds: getFlaggedRef.current(),
        });

        setViolationCount(res.violationCount);
        setTotalAwaySeconds(res.totalAwaySeconds);
        setTrustLevel(res.trustLevel);

        if (res.autoSubmitted && res.result) {
          autoSubmittedRef.current = true;
          intentionalExitRef.current = true;
          setIsLockedOut(false);
          setNeedsInitialFullscreen(false);
          await exitExamFullscreen();
          onAutoSubmittedRef.current?.(res.result);
        }
      } catch (err) {
        if (err instanceof ApiClientError && (err.status === 409 || err.code === 'EXAM_SESSION_CONFLICT')) {
          notifySessionConflict(err.message);
        }
      }
    },
    [isActive, attemptId, antiCheatConfig.mode, notifySessionConflict, showToast]
  );

  const enterFullscreen = useCallback(async () => {
    const ok = await requestExamFullscreen();
    if (ok) {
      hasEnteredFullscreenRef.current = true;
      setIsFullscreen(true);
      setNeedsInitialFullscreen(false);
    }
    return ok;
  }, []);

  const resumeFromLockout = useCallback(async () => {
    if (antiCheatConfig.requireFullscreen && fullscreenSupported && !getIsInFullscreen()) {
      const ok = await requestExamFullscreen();
      if (ok) {
        hasEnteredFullscreenRef.current = true;
        setIsFullscreen(true);
        setNeedsInitialFullscreen(false);
        setIsLockedOut(false);
        setLockoutReason(null);
        setLockoutType(null);
      } else {
        showToast(
          'warning',
          'Chưa vào được toàn màn hình',
          'Trình duyệt chặn tự động mở toàn màn hình. Vui lòng bấm lại nút hoặc nhấn F11.'
        );
      }
      return;
    }

    setNeedsInitialFullscreen(false);
    setIsLockedOut(false);
    setLockoutReason(null);
    setLockoutType(null);
  }, [antiCheatConfig.requireFullscreen, fullscreenSupported, showToast]);

  // Safely exit fullscreen when entering review mode
  useEffect(() => {
    if (isReviewMode) {
      intentionalExitRef.current = true;
      void exitExamFullscreen();
    }
  }, [isReviewMode]);

  // Attach all proctoring listeners only while live student exam is active in MONITORED/STRICT mode
  useEffect(() => {
    if (!isActive) return;

    if (getIsInFullscreen()) {
      hasEnteredFullscreenRef.current = true;
    }

    const handleFullscreenChange = () => {
      const nowFs = getIsInFullscreen();
      setIsFullscreen(nowFs);

      if (fsExitCheckTimerRef.current) {
        window.clearTimeout(fsExitCheckTimerRef.current);
        fsExitCheckTimerRef.current = null;
      }

      if (nowFs) {
        hasEnteredFullscreenRef.current = true;
        setNeedsInitialFullscreen(false);
        return;
      }

      if (
        intentionalExitRef.current ||
        autoSubmittedRef.current ||
        sessionConflictRef.current
      ) {
        return;
      }

      if (antiCheatConfig.requireFullscreen && fullscreenSupported && hasEnteredFullscreenRef.current) {
        // Brief 180ms delay prevents double-counting BOTH FULLSCREEN_EXIT + TAB_SWITCH
        // when the OS exits fullscreen automatically during Alt+Tab / tab switch.
        fsExitCheckTimerRef.current = window.setTimeout(() => {
          fsExitCheckTimerRef.current = null;
          if (
            document.hidden ||
            getIsInFullscreen() ||
            intentionalExitRef.current ||
            autoSubmittedRef.current ||
            sessionConflictRef.current
          ) {
            return;
          }
          void reportViolation(
            'FULLSCREEN_EXIT',
            'Bạn đã thoát chế độ toàn màn hình (ESC). Vui lòng quay lại toàn màn hình để tiếp tục làm bài.',
            { debounceMs: 1500, triggerLockout: true }
          );
        }, 180);
      }
    };

    const handleVisibilityChange = () => {
      if (intentionalExitRef.current || autoSubmittedRef.current || sessionConflictRef.current) {
        return;
      }

      if (document.hidden) {
        // Cancel pending blur grace timer so tab switch doesn't also log WINDOW_BLUR
        if (blurGraceTimerRef.current) {
          window.clearTimeout(blurGraceTimerRef.current);
          blurGraceTimerRef.current = null;
        }
        blurredAtRef.current = null;
        hiddenAtRef.current = Date.now();
      } else if (hiddenAtRef.current !== null) {
        const elapsedMs = Date.now() - hiddenAtRef.current;
        hiddenAtRef.current = null;

        if (elapsedMs >= GRACE_MS) {
          const awaySec = Math.max(1, Math.round(elapsedMs / 1000));
          lastTabSwitchAtRef.current = Date.now();
          void reportViolation(
            'TAB_SWITCH',
            `Bạn đã rời khỏi tab phòng thi trong ${awaySec} giây.`,
            { durationSeconds: awaySec, triggerLockout: true }
          );
        } else {
          // Prevent <1.2s Alt+Tab from leaving student outside fullscreen without a re-entry gate
          if (antiCheatConfig.requireFullscreen && fullscreenSupported && !getIsInFullscreen()) {
            setNeedsInitialFullscreen(true);
          }
          showToast(
            'info',
            'Lưu ý tập trung',
            'Hệ thống phát hiện màn hình thi vừa bị che khuất. Vui lòng giữ tab thi luôn mở.'
          );
        }
      }
    };

    const handleWindowBlur = () => {
      if (
        document.hidden ||
        intentionalExitRef.current ||
        autoSubmittedRef.current ||
        sessionConflictRef.current
      ) {
        return;
      }
      // Avoid false positives when focus moves into a same-page iframe
      if (document.activeElement?.tagName === 'IFRAME') return;

      if (blurGraceTimerRef.current) window.clearTimeout(blurGraceTimerRef.current);
      blurGraceTimerRef.current = window.setTimeout(() => {
        blurGraceTimerRef.current = null;
        if (!document.hidden && !document.hasFocus()) {
          blurredAtRef.current = Date.now() - GRACE_MS;
        }
      }, GRACE_MS);
    };

    const handleWindowFocus = () => {
      const hadPendingGrace = blurGraceTimerRef.current !== null;
      if (blurGraceTimerRef.current) {
        window.clearTimeout(blurGraceTimerRef.current);
        blurGraceTimerRef.current = null;
      }

      if (blurredAtRef.current !== null) {
        const elapsedMs = Date.now() - blurredAtRef.current;
        blurredAtRef.current = null;

        // Avoid double-reporting if visibilitychange just logged TAB_SWITCH
        if (Date.now() - lastTabSwitchAtRef.current < TAB_BLUR_DEDUPE_MS) return;
        if (intentionalExitRef.current || autoSubmittedRef.current || sessionConflictRef.current) {
          return;
        }

        const awaySec = Math.max(1, Math.round(elapsedMs / 1000));
        void reportViolation(
          'WINDOW_BLUR',
          `Bạn đã chuyển sang ứng dụng/cửa sổ khác trong ${awaySec} giây.`,
          { durationSeconds: awaySec, triggerLockout: true }
        );
      } else if (
        hadPendingGrace &&
        !intentionalExitRef.current &&
        !autoSubmittedRef.current &&
        !sessionConflictRef.current &&
        antiCheatConfig.requireFullscreen &&
        fullscreenSupported &&
        !getIsInFullscreen()
      ) {
        // Brief <1.2s blur that dropped fullscreen: re-gate into fullscreen without false violation
        setNeedsInitialFullscreen(true);
      }
    };

    const handleResize = () => {
      if (resizeDebounceTimerRef.current) window.clearTimeout(resizeDebounceTimerRef.current);
      resizeDebounceTimerRef.current = window.setTimeout(() => {
        if (
          intentionalExitRef.current ||
          autoSubmittedRef.current ||
          sessionConflictRef.current
        ) {
          return;
        }
        if (getIsInFullscreen()) return;
        if (antiCheatConfig.requireFullscreen && fullscreenSupported && !hasEnteredFullscreenRef.current) {
          return;
        }
        const availWidth = window.screen?.availWidth ?? 0;
        if (availWidth < 900) return; // Desktop-only check
        const ratio = window.innerWidth / availWidth;
        if (ratio < 0.82) {
          const pct = Math.round(ratio * 100);
          void reportViolation(
            'SPLIT_SCREEN',
            `Phát hiện thu nhỏ hoặc chia đôi cửa sổ (${pct}% chiều rộng màn hình). Vui lòng mở rộng toàn màn hình.`,
            { debounceMs: SPLIT_SCREEN_DEBOUNCE_MS, triggerLockout: false }
          );
        }
      }, 500);
    };

    const handleContextMenu = (e: MouseEvent) => {
      if (!antiCheatConfig.blockCopyPaste) return;
      e.preventDefault();
      showToast(
        'info',
        'Chuột phải đã bị khóa',
        'Menu chuột phải bị vô hiệu hóa trong thời gian làm bài.'
      );
    };

    const handleCopy = (e: ClipboardEvent) => {
      if (!antiCheatConfig.blockCopyPaste) return;
      e.preventDefault();
      void reportViolation(
        'COPY_ATTEMPT',
        'Không được phép sao chép nội dung đề thi.',
        { debounceMs: COPY_PASTE_DEBOUNCE_MS, triggerLockout: false }
      );
    };

    const handleCut = (e: ClipboardEvent) => {
      if (!antiCheatConfig.blockCopyPaste) return;
      if (isEditableTarget(e.target)) return;
      e.preventDefault();
      void reportViolation(
        'COPY_ATTEMPT',
        'Không được phép cắt/sao chép nội dung đề thi.',
        { debounceMs: COPY_PASTE_DEBOUNCE_MS, triggerLockout: false }
      );
    };

    const handlePaste = (e: ClipboardEvent) => {
      if (!antiCheatConfig.blockCopyPaste) return;
      e.preventDefault();
      const pastedLen = e.clipboardData?.getData('text')?.length ?? 0;
      const detail =
        pastedLen > 0
          ? `Cố dán (Paste) đoạn văn bản dài ${pastedLen} ký tự vào bài làm.`
          : 'Không được phép dán (Paste) nội dung trong phòng thi.';
      void reportViolation('PASTE_ATTEMPT', detail, {
        debounceMs: COPY_PASTE_DEBOUNCE_MS,
        triggerLockout: false,
      });
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!antiCheatConfig.blockCopyPaste) return;
      const isMod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();
      const editable = isEditableTarget(e.target);

      // Block DevTools & Screen Capture keys
      const isDevToolsCombo =
        e.key === 'F12' ||
        e.key === 'PrintScreen' ||
        (isMod && e.shiftKey && (key === 'i' || key === 'j' || key === 'c'));

      if (isDevToolsCombo) {
        e.preventDefault();
        void reportViolation(
          'DEVTOOLS_SHORTCUT',
          `Phát hiện tổ hợp phím bị cấm (${e.key === 'PrintScreen' ? 'PrintScreen' : 'DevTools'}).`,
          { debounceMs: DEVTOOLS_DEBOUNCE_MS, triggerLockout: false }
        );
        return;
      }

      // Block View Source (Ctrl+U) and Print (Ctrl+P)
      if (isMod && (key === 'u' || key === 'p')) {
        e.preventDefault();
        void reportViolation(
          'DEVTOOLS_SHORTCUT',
          'Chức năng in hoặc xem mã nguồn trang bị vô hiệu hóa trong phòng thi.',
          { debounceMs: DEVTOOLS_DEBOUNCE_MS, triggerLockout: false }
        );
        return;
      }

      // Block Select All (Ctrl+A) outside text inputs/textareas
      if (isMod && key === 'a' && !editable) {
        e.preventDefault();
        return;
      }

      // Block Copy / Cut shortcuts outside text inputs (copy/paste events also enforce)
      if (isMod && (key === 'c' || key === 'x') && !editable) {
        e.preventDefault();
        void reportViolation(
          'COPY_ATTEMPT',
          'Không được phép sử dụng phím tắt sao chép đề thi.',
          { debounceMs: COPY_PASTE_DEBOUNCE_MS, triggerLockout: false }
        );
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);
    window.addEventListener('resize', handleResize);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('copy', handleCopy);
    document.addEventListener('cut', handleCut);
    document.addEventListener('paste', handlePaste);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('cut', handleCut);
      document.removeEventListener('paste', handlePaste);
      document.removeEventListener('keydown', handleKeyDown);

      if (blurGraceTimerRef.current) {
        window.clearTimeout(blurGraceTimerRef.current);
        blurGraceTimerRef.current = null;
      }
      if (fsExitCheckTimerRef.current) {
        window.clearTimeout(fsExitCheckTimerRef.current);
        fsExitCheckTimerRef.current = null;
      }
      if (resizeDebounceTimerRef.current) {
        window.clearTimeout(resizeDebounceTimerRef.current);
        resizeDebounceTimerRef.current = null;
      }
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = null;
      }
    };
  }, [
    isActive,
    attemptId,
    fullscreenSupported,
    antiCheatConfig.requireFullscreen,
    antiCheatConfig.blockCopyPaste,
    reportViolation,
    showToast,
  ]);

  return {
    isActive,
    fullscreenSupported,
    isFullscreen,
    needsInitialFullscreen: isActive && needsInitialFullscreen,
    isLockedOut: isActive && isLockedOut,
    lockoutReason: isActive ? lockoutReason : null,
    lockoutType: isActive ? lockoutType : null,
    violationCount,
    maxViolations: antiCheatConfig.maxViolations,
    totalAwaySeconds,
    trustLevel,
    logs,
    toast: isActive ? toast : null,
    sessionConflict: !isReviewMode && sessionConflict,
    sessionConflictMessage: !isReviewMode ? sessionConflictMessage : null,
    dismissToast,
    enterFullscreen,
    resumeFromLockout,
    notifySessionConflict,
    prepareForIntentionalExit,
  };
}
