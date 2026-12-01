import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';
import {
  DEFAULT_ANTI_CHEAT_CONFIG,
  RELAXED_ANTI_CHEAT_CONFIG,
  resolveAntiCheatConfig,
  type ActiveAttemptSession,
  type AntiCheatConfig,
  type AttemptResultPayload,
} from '../types/lms';
import {
  ApiClientError,
  fetchStudentAssignments,
  startAttemptApi,
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getHomePathForRole } from '../components/RouteGuards';
import { ServerExamRoom } from '../components/ServerExamRoom';
import { StudentNameGateModal } from '../components/StudentNameGateModal';
import { exitExamFullscreen } from '../hooks/useExamProctor';

interface ExamRoutePageProps {
  mode: 'assignment' | 'practice';
}

interface ExamLocationState {
  session?: ActiveAttemptSession;
  antiCheatConfig?: AntiCheatConfig;
  examTitle?: string;
  returnTo?: string;
}

export const ExamRoutePage: React.FC<ExamRoutePageProps> = ({ mode }) => {
  const { assignmentId, examId } = useParams<{ assignmentId?: string; examId?: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, syncUserFullName } = useAuth();

  const routeState = (location.state as ExamLocationState | null) ?? null;
  const targetId = mode === 'assignment' ? assignmentId : examId;
  const isStudent = user?.role === 'STUDENT';
  const fallbackExitPath =
    routeState?.returnTo ||
    (user
      ? mode === 'practice' && user.role === 'STUDENT'
        ? '/student/exams'
        : getHomePathForRole(user.role)
      : '/');

  // Mandatory full-name confirmation state for students before opening the exam
  const [confirmedName, setConfirmedName] = useState<string | null>(null);
  const [startingFromGate, setStartingFromGate] = useState(false);
  const [gateError, setGateError] = useState<string | null>(null);

  // Pre-fetched assignment anti-cheat briefing shown inside StudentNameGateModal
  const [gateAntiCheat, setGateAntiCheat] = useState<AntiCheatConfig>(() =>
    routeState?.antiCheatConfig
      ? resolveAntiCheatConfig(routeState.antiCheatConfig)
      : mode === 'practice'
        ? RELAXED_ANTI_CHEAT_CONFIG
        : DEFAULT_ANTI_CHEAT_CONFIG
  );
  const [gateExamTitle, setGateExamTitle] = useState<string | undefined>(routeState?.examTitle);

  const [session, setSession] = useState<ActiveAttemptSession | null>(() => {
    if (isStudent) return null;
    if (!routeState?.session) return null;
    if (mode === 'assignment' && routeState.session.attempt.assignmentId === targetId) {
      return routeState.session;
    }
    if (mode === 'practice' && routeState.session.attempt.examId === targetId) {
      return routeState.session;
    }
    return null;
  });

  const matchesCurrentSession = Boolean(
    session &&
      (mode === 'assignment'
        ? session.attempt.assignmentId === targetId
        : session.attempt.examId === targetId)
  );
  const [loading, setLoading] = useState<boolean>(!isStudent && !matchesCurrentSession);
  const [error, setError] = useState<string | null>(null);

  // Reset confirmation whenever student switches to a different exam / assignment URL
  useEffect(() => {
    setConfirmedName(null);
    setGateError(null);
    setStartingFromGate(false);
    setGateAntiCheat(
      routeState?.antiCheatConfig
        ? resolveAntiCheatConfig(routeState.antiCheatConfig)
        : mode === 'practice'
          ? RELAXED_ANTI_CHEAT_CONFIG
          : DEFAULT_ANTI_CHEAT_CONFIG
    );
    setGateExamTitle(routeState?.examTitle);
    if (isStudent) {
      setSession(null);
      setLoading(false);
      setError(null);
    }
  }, [mode, targetId, isStudent, routeState?.antiCheatConfig, routeState?.examTitle]);

  // Fetch exact assignment anti-cheat rules for the security briefing modal
  useEffect(() => {
    if (!isStudent || mode !== 'assignment' || !targetId) return;
    let active = true;
    fetchStudentAssignments()
      .then((res) => {
        if (!active) return;
        const found = res.assignments.find((a) => a.id === targetId);
        if (found) {
          setGateAntiCheat(resolveAntiCheatConfig(found.antiCheatConfig));
          setGateExamTitle(found.title);
        }
      })
      .catch(() => {
        // Non-blocking fallback: defaults remain valid
      });
    return () => {
      active = false;
    };
  }, [isStudent, mode, targetId]);

  // Teachers previewing an exam load immediately without the student name gate
  useEffect(() => {
    if (isStudent) return;
    if (matchesCurrentSession) return;
    if (!targetId) {
      setSession(null);
      setError('Đường dẫn bài thi không hợp lệ.');
      setLoading(false);
      return;
    }

    let active = true;
    setSession(null);
    setLoading(true);
    setError(null);

    startAttemptApi(mode === 'assignment' ? { assignmentId: targetId } : { examId: targetId })
      .then((res) => {
        if (!active) return;
        setSession(res);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof ApiClientError ? err.message : 'Không thể mở phòng thi lúc này.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isStudent, mode, targetId, matchesCurrentSession]);

  // Ensure fullscreen exits if this route unmounts abruptly
  useEffect(() => {
    return () => {
      void exitExamFullscreen();
    };
  }, []);

  const handleConfirmStudentName = async (fullName: string) => {
    if (!targetId) {
      setGateError('Đường dẫn bài thi không hợp lệ.');
      void exitExamFullscreen();
      return;
    }

    setStartingFromGate(true);
    setGateError(null);
    try {
      const res = await startAttemptApi(
        mode === 'assignment'
          ? { assignmentId: targetId, studentFullName: fullName }
          : { examId: targetId, studentFullName: fullName }
      );
      syncUserFullName(fullName);
      setConfirmedName(fullName);
      setSession(res);
    } catch (err) {
      // Exit fullscreen cleanly if the exam failed to start (e.g. overdue / max attempts)
      void exitExamFullscreen();
      setGateError(err instanceof ApiClientError ? err.message : 'Không thể mở phòng thi lúc này.');
    } finally {
      setStartingFromGate(false);
    }
  };

  const handleExit = () => {
    void exitExamFullscreen();
    navigate(fallbackExitPath);
  };

  const handleSubmitted = (graded: AttemptResultPayload) => {
    void exitExamFullscreen();
    navigate(`/review/${graded.attempt.id}`, {
      replace: true,
      state: { result: graded, returnTo: fallbackExitPath },
    });
  };

  // Students MUST enter their full name & review exam rules in the blurred-backdrop modal before starting
  if (isStudent && (!confirmedName || !matchesCurrentSession)) {
    return (
      <StudentNameGateModal
        suggestedName={user?.fullName}
        examTitle={gateExamTitle}
        antiCheatConfig={gateAntiCheat}
        submitting={startingFromGate}
        externalError={gateError}
        onConfirm={handleConfirmStudentName}
        onCancel={handleExit}
      />
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF9ED] flex items-center justify-center p-4">
        <div className="bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] px-6 py-5 flex items-center gap-3 font-display font-extrabold text-sm text-[#141414]">
          <Loader2 className="w-5 h-5 animate-spin text-[#536632]" />
          <span>Đang chuẩn bị phòng thi...</span>
        </div>
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="min-h-screen bg-[#FFF9ED] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] p-6 space-y-4">
          <div className="flex items-start gap-2.5 text-[#C81E1E]">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <h1 className="font-display font-black text-base text-[#141414]">
                Không thể bắt đầu bài làm
              </h1>
              <p className="text-xs sm:text-sm font-bold text-[#C81E1E] mt-1">
                {error ?? 'Không tìm thấy phiên làm bài.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleExit}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#141414] text-white nb-btn nb-focus font-display font-extrabold text-xs uppercase"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <ServerExamRoom
      key={session.attempt.id}
      session={session}
      studentEmail={user?.email}
      hasGlobalNavbar={false}
      disableProctoring={!isStudent}
      isTeacherGrading={false}
      onExit={handleExit}
      onSubmitted={handleSubmitted}
    />
  );
};
