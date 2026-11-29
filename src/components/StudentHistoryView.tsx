import React, { useCallback, useEffect, useState } from 'react';
import {
  BookMarked,
  CheckCircle2,
  Clock,
  Eye,
  History,
  Loader2,
  MessageSquare,
  Trash2,
  Trophy,
} from 'lucide-react';
import type { StudentDashboardDto } from '../types/lms';
import {
  deleteMistakeNoteApi,
  fetchStudentDashboardApi,
  toggleMistakeMasteredApi,
} from '../services/api';

interface StudentHistoryViewProps {
  onReviewAttempt: (attemptId: string) => void;
}

function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const StudentHistoryView: React.FC<StudentHistoryViewProps> = ({ onReviewAttempt }) => {
  const [data, setData] = useState<StudentDashboardDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'history' | 'mistakes' | 'leaderboard'>('history');
  const [mistakeFilter, setMistakeFilter] = useState<'active' | 'mastered'>('active');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchStudentDashboardApi();
      setData(res);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleToggleMastered = async (id: string) => {
    const res = await toggleMistakeMasteredApi(id);
    setData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        mistakes: prev.mistakes.map((m) => (m.id === id ? { ...m, mastered: res.mastered } : m)),
      };
    });
  };

  const handleDeleteMistake = async (id: string) => {
    await deleteMistakeNoteApi(id);
    setData((prev) =>
      prev ? { ...prev, mistakes: prev.mistakes.filter((m) => m.id !== id) } : prev
    );
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-68px)] bg-[#FFF9ED] flex items-center justify-center gap-2 font-display font-bold text-sm text-[#4A443B]">
        <Loader2 className="w-5 h-5 animate-spin text-[#536632]" />
        <span>Đang tải dữ liệu học tập từ MongoDB...</span>
      </div>
    );
  }

  const mistakes = (data?.mistakes ?? []).filter((m) =>
    mistakeFilter === 'active' ? !m.mastered : m.mastered
  );

  return (
    <div className="min-h-[calc(100vh-68px)] bg-[#FFF9ED] py-6 pb-16">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        {/* Compact Tabs */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setTab('history')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 border-[3px] border-[#141414] font-display font-extrabold text-sm nb-focus ${
              tab === 'history'
                ? 'bg-[#FFE566] text-[#141414] shadow-[4px_4px_0_#141414]'
                : 'bg-white text-[#4A443B] hover:bg-[#FFF9ED]'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Lịch sử bài làm ({data?.history.length ?? 0})</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('mistakes')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 border-[3px] border-[#141414] font-display font-extrabold text-sm nb-focus ${
              tab === 'mistakes'
                ? 'bg-[#FFE566] text-[#141414] shadow-[4px_4px_0_#141414]'
                : 'bg-white text-[#4A443B] hover:bg-[#FFF9ED]'
            }`}
          >
            <BookMarked className="w-4 h-4" />
            <span>
              Sổ tay lỗi sai ({data?.mistakes.filter((m) => !m.mastered).length ?? 0})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTab('leaderboard')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 border-[3px] border-[#141414] font-display font-extrabold text-sm nb-focus ${
              tab === 'leaderboard'
                ? 'bg-[#FFE566] text-[#141414] shadow-[4px_4px_0_#141414]'
                : 'bg-white text-[#4A443B] hover:bg-[#FFF9ED]'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>Bảng xếp hạng lớp</span>
          </button>
        </div>

        {/* TAB 1: MY RESULTS */}
        {tab === 'history' && (
          <div className="bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] overflow-hidden">
            {!data || data.history.length === 0 ? (
              <div className="p-10 text-center font-display font-bold text-sm text-[#4A443B]">
                Bạn chưa nộp bài làm nào. Hãy bắt đầu làm bài từ Trang chủ hoặc Kho Đề nhé!
              </div>
            ) : (
              <div className="divide-y-2 divide-[#E5E0D5]">
                {data.history.map((item) => (
                  <div
                    key={item.attemptId}
                    className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FFF9ED]/60"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#141414] text-white">
                          Lượt #{item.attemptNumber}
                        </span>
                        <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#FFF9ED] border border-[#141414]">
                          {item.assignmentId ? 'BÀI TẬP GIAO' : 'LUYỆN TẬP'}
                        </span>
                        {item.needsManualGrading && (
                          <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#FFFBEB] border border-[#9A5B00] text-[#9A5B00]">
                            CHỜ GV CHẤM TỰ LUẬN
                          </span>
                        )}
                      </div>
                      <h3 className="font-display font-black text-base text-[#141414]">
                        {item.examTitle}
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 text-xs font-mono-num font-bold text-[#4A443B]">
                        <span>
                          Đúng {item.correctCount}/{item.totalQuestions} câu
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {Math.floor(item.timeSpentSeconds / 60)}p{' '}
                          {item.timeSpentSeconds % 60}s
                        </span>
                        <span>Nộp lúc: {formatDateTime(item.submittedAt)}</span>
                      </div>
                      {item.teacherFeedback && (
                        <div className="mt-2 p-2.5 bg-[#EFF6FF] border border-[#1D4ED8] text-xs font-semibold text-[#141414] flex items-start gap-1.5">
                          <MessageSquare className="w-3.5 h-3.5 text-[#1D4ED8] shrink-0 mt-0.5" />
                          <span>
                            <strong>Nhận xét GV:</strong> {item.teacherFeedback}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="px-3.5 py-2 bg-[#536632] text-white border-2 border-[#141414] text-center">
                        <div className="font-mono-num font-black text-xl leading-none">
                          {item.score10.toFixed(2)}
                        </div>
                        <div className="font-mono-num text-[10px] text-[#FFE566]">/ 10 ĐIỂM</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onReviewAttempt(item.attemptId)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-[#FFE566] text-[#141414] nb-btn nb-focus font-display font-extrabold text-xs"
                      >
                        <Eye className="w-4 h-4" />
                        <span>Xem chi tiết</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: MISTAKE NOTEBOOK */}
        {tab === 'mistakes' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMistakeFilter('active')}
                className={`px-3.5 py-1.5 border-2 border-[#141414] font-display font-bold text-xs ${
                  mistakeFilter === 'active' ? 'bg-[#141414] text-white' : 'bg-white'
                }`}
              >
                Cần ôn lại ({data?.mistakes.filter((m) => !m.mastered).length ?? 0})
              </button>
              <button
                type="button"
                onClick={() => setMistakeFilter('mastered')}
                className={`px-3.5 py-1.5 border-2 border-[#141414] font-display font-bold text-xs ${
                  mistakeFilter === 'mastered' ? 'bg-[#15803D] text-white' : 'bg-white'
                }`}
              >
                Đã nắm vững ({data?.mistakes.filter((m) => m.mastered).length ?? 0})
              </button>
            </div>

            {mistakes.length === 0 ? (
              <div className="bg-white border-[3px] border-[#141414] p-10 text-center font-display font-bold text-sm text-[#4A443B]">
                {mistakeFilter === 'active'
                  ? 'Tuyệt vời! Bạn không còn câu sai nào cần ôn.'
                  : 'Chưa có câu nào được đánh dấu đã nắm vững.'}
              </div>
            ) : (
              <div className="space-y-3">
                {mistakes.map((m) => (
                  <div
                    key={m.id}
                    className="bg-white border-[3px] border-[#141414] shadow-[4px_4px_0_#141414] p-5 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono-num text-xs font-black px-2 py-0.5 bg-[#141414] text-white">
                          Câu {m.questionId}
                        </span>
                        <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#FFF9ED] border border-[#141414]">
                          {m.tag}
                        </span>
                        <span className="text-xs font-bold text-[#4A443B]">{m.examTitle}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleToggleMastered(m.id)}
                          className={`inline-flex items-center gap-1 px-3 py-1 border-2 font-display font-bold text-xs nb-focus ${
                            m.mastered
                              ? 'bg-[#ECFDF5] border-[#15803D] text-[#15803D]'
                              : 'bg-[#FFE566] border-[#141414] text-[#141414]'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{m.mastered ? 'Đã nắm vững' : 'Đánh dấu đã thuộc'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteMistake(m.id)}
                          aria-label="Xóa khỏi sổ tay"
                          className="p-1.5 border-2 border-[#141414] text-[#C81E1E] hover:bg-[#FEF2F2]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="font-body font-bold text-sm text-[#141414]">{m.prompt}</p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-bold">
                      <div className="p-2.5 bg-[#FEF2F2] border border-[#C81E1E] text-[#C81E1E]">
                        Bạn chọn: {m.studentAnswer}
                      </div>
                      <div className="p-2.5 bg-[#ECFDF5] border border-[#15803D] text-[#15803D]">
                        Đáp án đúng: {m.correctAnswer}
                      </div>
                    </div>

                    {m.explanation && (
                      <p className="text-xs font-semibold text-[#1F1D1A] bg-[#EFF6FF] border border-[#1D4ED8] p-3">
                        <strong className="text-[#1D4ED8]">Giải thích:</strong> {m.explanation}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: REAL MONGODB LEADERBOARD */}
        {tab === 'leaderboard' && (
          <div className="bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] overflow-hidden">
            <div className="px-5 py-4 bg-[#F6C948] border-b-2 border-[#141414] flex items-center justify-between">
              <div className="font-display font-black text-lg text-[#141414] flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                <span>Bảng xếp hạng điểm tích lũy</span>
              </div>
              <span className="font-mono-num text-xs font-bold text-[#141414]">
                Tính từ bài làm thật trên hệ thống
              </span>
            </div>

            {!data || data.leaderboard.length === 0 ? (
              <div className="p-10 text-center font-display font-bold text-sm text-[#4A443B]">
                Chưa có dữ liệu xếp hạng. Hãy hoàn thành bài làm đầu tiên để lên bảng!
              </div>
            ) : (
              <div className="divide-y-2 divide-[#E5E0D5]">
                {data.leaderboard.map((row) => (
                  <div
                    key={row.studentId}
                    className={`px-5 py-3.5 flex items-center justify-between gap-3 ${
                      row.isCurrentUser ? 'bg-[#FFF9E3]' : 'bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-8 h-8 border-2 border-[#141414] font-mono-num text-sm font-black flex items-center justify-center shrink-0 ${
                          row.rank === 1
                            ? 'bg-[#FDE047]'
                            : row.rank === 2
                              ? 'bg-[#E5E7EB]'
                              : row.rank === 3
                                ? 'bg-[#FDBA74]'
                                : 'bg-white'
                        }`}
                      >
                        {row.rank}
                      </span>
                      {row.avatar ? (
                        <img
                          src={row.avatar}
                          alt={row.fullName}
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 rounded-full border-2 border-[#141414] object-cover shrink-0"
                        />
                      ) : (
                        <span className="w-9 h-9 rounded-full bg-[#536632] text-white border-2 border-[#141414] flex items-center justify-center font-mono-num text-xs font-bold shrink-0">
                          {row.fullName.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                      <div className="min-w-0">
                        <div className="font-display font-extrabold text-sm text-[#141414] truncate">
                          {row.fullName} {row.isCurrentUser && '(Bạn)'}
                        </div>
                        <div className="font-mono-num text-[11px] font-bold text-[#4A443B]">
                          {row.completedCount} bài · TB {row.avgScore10.toFixed(2)}/10
                        </div>
                      </div>
                    </div>

                    <div className="font-mono-num font-black text-base text-[#536632] shrink-0">
                      {row.totalPoints} XP
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
