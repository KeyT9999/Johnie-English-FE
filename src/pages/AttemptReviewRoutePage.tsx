import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';
import type { AttemptResultPayload } from '../types/lms';
import { ApiClientError, fetchAttemptResultApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getHomePathForRole } from '../components/RouteGuards';
import { ServerExamRoom } from '../components/ServerExamRoom';

interface AttemptReviewRoutePageProps {
  isTeacherGrading?: boolean;
}

interface ReviewLocationState {
  result?: AttemptResultPayload;
  returnTo?: string;
}

export const AttemptReviewRoutePage: React.FC<AttemptReviewRoutePageProps> = ({
  isTeacherGrading = false,
}) => {
  const { attemptId } = useParams<{ attemptId: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();

  const routeState = (location.state as ReviewLocationState | null) ?? null;
  const fallbackExitPath =
    routeState?.returnTo ||
    (isTeacherGrading
      ? '/teacher/assignments'
      : user
        ? user.role === 'STUDENT'
          ? '/student/history'
          : getHomePathForRole(user.role)
        : '/');

  const [result, setResult] = useState<AttemptResultPayload | null>(() => {
    if (routeState?.result && routeState.result.attempt.id === attemptId) {
      return routeState.result;
    }
    return null;
  });
  const matchesCurrentResult = Boolean(result && result.attempt.id === attemptId);
  const [loading, setLoading] = useState<boolean>(!matchesCurrentResult);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (matchesCurrentResult) return;
    if (!attemptId) {
      setResult(null);
      setError('Đường dẫn bài làm không hợp lệ.');
      setLoading(false);
      return;
    }

    let active = true;
    setResult(null);
    setLoading(true);
    setError(null);

    fetchAttemptResultApi(attemptId)
      .then((res) => {
        if (!active) return;
        setResult(res);
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof ApiClientError ? err.message : 'Không thể mở chi tiết bài làm.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [attemptId, matchesCurrentResult]);

  const handleExit = () => {
    navigate(fallbackExitPath);
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-68px)] bg-[#FFF9ED] flex items-center justify-center p-4">
        <div className="bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] px-6 py-5 flex items-center gap-3 font-display font-extrabold text-sm text-[#141414]">
          <Loader2 className="w-5 h-5 animate-spin text-[#536632]" />
          <span>{isTeacherGrading ? 'Đang mở bài chấm...' : 'Đang tải kết quả bài làm...'}</span>
        </div>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="min-h-[calc(100vh-68px)] bg-[#FFF9ED] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] p-6 space-y-4">
          <div className="flex items-start gap-2.5 text-[#C81E1E]">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <h1 className="font-display font-black text-base text-[#141414]">
                Không thể tải chi tiết bài làm
              </h1>
              <p className="text-xs sm:text-sm font-bold text-[#C81E1E] mt-1">
                {error ?? 'Không tìm thấy dữ liệu bài làm.'}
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
      key={result.attempt.id}
      initialResult={result}
      isTeacherGrading={isTeacherGrading}
      onExit={handleExit}
      onGradedUpdate={(updated) => setResult(updated)}
    />
  );
};
