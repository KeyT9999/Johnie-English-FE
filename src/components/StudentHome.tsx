import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookMarked,
  CheckCircle2,
  ClipboardList,
  Clock,
  Eye,
  FileText,
  KeyRound,
  Layers,
  Loader2,
  Play,
  School,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';
import type { AuthUser } from '../types/auth';
import type { ClassroomDto } from '../types/classroom';
import {
  resolveAntiCheatConfig,
  type AntiCheatConfig,
  type StudentAssignmentDto,
  type StudentDashboardDto,
} from '../types/lms';
import {
  ApiClientError,
  fetchMyClasses,
  fetchStudentAssignments,
  fetchStudentDashboardApi,
  joinClassroomApi,
} from '../services/api';
import { PixelAstroCarrotDuo } from './PixelArtwork';

interface StudentHomeProps {
  user: AuthUser;
  onStartAssignment: (assignmentId: string) => void;
  onReviewAttempt: (attemptId: string) => void;
  onOpenVocab: () => void;
  onOpenCatalog: () => void;
  onOpenHistory: () => void;
}

function formatDeadline(iso: string | null): string {
  if (!iso) return 'Không giới hạn hạn nộp';
  return new Date(iso).toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function renderStudentSecurityBadge(cfgInput?: Partial<AntiCheatConfig> | null) {
  const cfg = resolveAntiCheatConfig(cfgInput);
  if (cfg.mode === 'STRICT') {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono-num text-[11px] font-extrabold px-2.5 py-1 bg-[#FEF2F2] border-2 border-[#C81E1E] text-[#C81E1E] shadow-[2px_2px_0_#141414]">
        <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
        <span>
          {cfg.requireFullscreen
            ? `Thi nghiêm ngặt · Toàn màn hình (tối đa ${cfg.maxViolations} lỗi)`
            : `Thi nghiêm ngặt · Tối đa ${cfg.maxViolations} lỗi`}
        </span>
      </span>
    );
  }
  if (cfg.mode === 'MONITORED') {
    return (
      <span className="inline-flex items-center gap-1.5 font-mono-num text-[11px] font-extrabold px-2.5 py-1 bg-[#EEF2FF] border-2 border-[#3730A3] text-[#3730A3] shadow-[2px_2px_0_#141414]">
        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
        <span>
          {cfg.requireFullscreen
            ? 'Phòng thi giám sát · Toàn màn hình'
            : 'Phòng thi giám sát'}
        </span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 font-mono-num text-[11px] font-bold px-2.5 py-0.5 bg-[#F4F1EA] border border-[#141414] text-[#4A443B]">
      <Shield className="w-3.5 h-3.5 shrink-0" />
      <span>Luyện tập tự do</span>
    </span>
  );
}

export const StudentHome: React.FC<StudentHomeProps> = ({
  user,
  onStartAssignment,
  onReviewAttempt,
  onOpenVocab,
  onOpenCatalog,
  onOpenHistory,
}) => {
  const [dashboard, setDashboard] = useState<StudentDashboardDto | null>(null);
  const [assignments, setAssignments] = useState<StudentAssignmentDto[]>([]);
  const [classes, setClasses] = useState<ClassroomDto[]>([]);
  const [loading, setLoading] = useState(true);

  const [joinCode, setJoinCode] = useState('');
  const [joining, setJoining] = useState(false);
  const [joinMsg, setJoinMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [dashRes, assignRes, clsRes] = await Promise.all([
        fetchStudentDashboardApi(),
        fetchStudentAssignments(),
        fetchMyClasses(),
      ]);
      setDashboard(dashRes);
      setAssignments(assignRes.assignments);
      setClasses(clsRes.classes);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleJoinClass = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = joinCode.trim().toUpperCase();
    if (code.length < 4) {
      setJoinMsg({ type: 'error', text: 'Vui lòng nhập đúng mã lớp 6 ký tự.' });
      return;
    }
    setJoining(true);
    setJoinMsg(null);
    try {
      const { classroom } = await joinClassroomApi(code);
      setJoinCode('');
      setJoinMsg({ type: 'success', text: `Đã vào lớp "${classroom.name}" thành công!` });
      await loadAll();
    } catch (err) {
      setJoinMsg({
        type: 'error',
        text: err instanceof ApiClientError ? err.message : 'Không thể tham gia lớp.',
      });
    } finally {
      setJoining(false);
    }
  };

  const pendingAssignments = assignments.filter((a) => a.canStart && !a.latestAttemptId);

  return (
    <div className="min-h-[calc(100vh-68px)] bg-[#FFF9ED] py-6 pb-16">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Compact Student Header & 4 KPI Strip */}
        <div className="bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <PixelAstroCarrotDuo className="scale-90 shrink-0" mood="happy" />
            <div>
              <div className="font-mono-num text-[11px] font-bold uppercase text-[#536632]">
                STUDENT PORTAL · {user.email}
              </div>
              <h1 className="font-display font-black text-2xl text-[#141414] mt-0.5">
                Xin chào, {user.fullName}!
              </h1>
              <p className="text-xs sm:text-sm font-semibold text-[#4A443B]">
                {pendingAssignments.length > 0
                  ? `Bạn đang có ${pendingAssignments.length} bài tập được giao chưa làm.`
                  : 'Mọi bài tập được giao đều đã hoàn thành. Bạn có thể luyện thêm trong Kho Đề.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 shrink-0">
            <div className="bg-[#FFF9ED] border-2 border-[#141414] px-3.5 py-2 text-center">
              <div className="font-mono-num font-black text-xl text-[#141414]">
                {classes.length}
              </div>
              <div className="text-[11px] font-bold text-[#4A443B]">Lớp học</div>
            </div>
            <div className="bg-[#FFE566] border-2 border-[#141414] px-3.5 py-2 text-center">
              <div className="font-mono-num font-black text-xl text-[#141414]">
                {pendingAssignments.length}
              </div>
              <div className="text-[11px] font-bold text-[#141414]">Bài cần làm</div>
            </div>
            <div className="bg-[#ECFDF5] border-2 border-[#15803D] px-3.5 py-2 text-center">
              <div className="font-mono-num font-black text-xl text-[#15803D]">
                {dashboard?.stats.averageScore10 !== null && dashboard?.stats.averageScore10 !== undefined
                  ? dashboard.stats.averageScore10.toFixed(1)
                  : '—'}
              </div>
              <div className="text-[11px] font-bold text-[#15803D]">Điểm TB</div>
            </div>
            <button
              type="button"
              onClick={onOpenHistory}
              className="bg-[#FEF2F2] border-2 border-[#C81E1E] px-3.5 py-2 text-center hover:bg-[#FEE2E2] nb-focus"
            >
              <div className="font-mono-num font-black text-xl text-[#C81E1E]">
                {dashboard?.stats.activeMistakes ?? 0}
              </div>
              <div className="text-[11px] font-bold text-[#C81E1E]">Lỗi cần ôn</div>
            </button>
          </div>
        </div>

        {/* Main 2-Column Compact Layout: Left (Assigned Homework) / Right (Classes & Quick Links) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT 8 COLS: Assigned Homework List */}
          <section className="lg:col-span-8 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display font-black text-lg uppercase text-[#141414] flex items-center gap-2">
                <ClipboardList className="w-5 h-5 text-[#536632]" />
                <span>Bài tập được giao ({assignments.length})</span>
              </h2>
              <button
                type="button"
                onClick={onOpenCatalog}
                className="text-xs font-display font-extrabold text-[#536632] hover:underline"
              >
                Luyện thêm trong Kho Đề →
              </button>
            </div>

            {loading ? (
              <div className="bg-white border-[3px] border-[#141414] p-10 flex items-center justify-center gap-2 font-display font-bold text-sm text-[#4A443B]">
                <Loader2 className="w-5 h-5 animate-spin text-[#536632]" />
                <span>Đang tải bài tập...</span>
              </div>
            ) : assignments.length === 0 ? (
              <div className="bg-white border-[3px] border-[#141414] shadow-[4px_4px_0_#141414] p-8 text-center space-y-3">
                <ClipboardList className="w-10 h-10 text-[#6B655B] mx-auto" />
                <div className="font-display font-extrabold text-base text-[#141414]">
                  {classes.length === 0
                    ? 'Nhập mã lớp bên phải để nhận bài tập từ giáo viên'
                    : 'Chưa có bài tập mới nào được giao trong lớp của bạn'}
                </div>
                <button
                  type="button"
                  onClick={onOpenCatalog}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FFE566] text-[#141414] nb-btn font-display font-extrabold text-xs"
                >
                  <span>Khám phá Kho Đề luyện tập</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="space-y-3.5">
                {assignments.map((a) => {
                  const isDone = a.latestAttemptId !== null && !a.inProgressAttemptId;
                  return (
                    <div
                      key={a.id}
                      className="bg-white border-[3px] border-[#141414] shadow-[4px_4px_0_#141414] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#536632] text-white">
                            {a.className}
                          </span>
                          <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#FFF9ED] border border-[#141414] text-[#141414]">
                            {a.gradeLabel} · {a.unitTitle}
                          </span>
                          {a.inProgressAttemptId ? (
                            <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#FFE566] border border-[#141414]">
                              ĐANG LÀM DỞ
                            </span>
                          ) : a.needsManualGrading ? (
                            <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#FFFBEB] border border-[#9A5B00] text-[#9A5B00]">
                              CHỜ GV CHẤM TỰ LUẬN
                            </span>
                          ) : isDone ? (
                            <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#ECFDF5] border border-[#15803D] text-[#15803D]">
                              ĐÃ NỘP · {a.bestScore10?.toFixed(2)}/10
                            </span>
                          ) : a.isOverdue || a.status === 'CLOSED' ? (
                            <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#FEF2F2] border border-[#C81E1E] text-[#C81E1E]">
                              {a.status === 'CLOSED' ? 'ĐÃ ĐÓNG' : 'QUÁ HẠN'}
                            </span>
                          ) : (
                            <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#EFF6FF] border border-[#1D4ED8] text-[#1D4ED8]">
                              CHƯA LÀM
                            </span>
                          )}
                        </div>

                        <h3 className="font-display font-black text-base sm:text-lg text-[#141414]">
                          {a.title}
                        </h3>
                        {a.instructions && (
                          <p className="text-xs font-semibold text-[#4A443B]">{a.instructions}</p>
                        )}
                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                          {renderStudentSecurityBadge(a.antiCheatConfig)}
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs font-mono-num font-bold text-[#4A443B]">
                          <span className="inline-flex items-center gap-1">
                            <FileText className="w-3.5 h-3.5 text-[#2F63E0]" />
                            {a.questionCount} câu
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-[#B85600]" />
                            {a.durationMinutes} phút · Hạn: {formatDeadline(a.dueAt)}
                          </span>
                          <span>
                            Lượt: {a.myAttemptCount}/{a.maxAttempts}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {a.latestAttemptId && (
                          <button
                            type="button"
                            onClick={() => onReviewAttempt(a.latestAttemptId!)}
                            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white text-[#141414] border-2 border-[#141414] font-display font-bold text-xs hover:bg-[#FFF9ED] nb-focus"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Xem bài</span>
                          </button>
                        )}
                        {a.canStart && (
                          <button
                            type="button"
                            onClick={() => onStartAssignment(a.id)}
                            className="inline-flex items-stretch nb-btn nb-focus bg-[#141414] text-white"
                          >
                            <span className="w-8 flex items-center justify-center bg-[#FF9F1C] text-[#141414] border-r-2 border-[#141414]">
                              <Play className="w-3.5 h-3.5 fill-current" />
                            </span>
                            <span className="px-3.5 py-2 font-display font-extrabold text-xs">
                              {a.inProgressAttemptId
                                ? 'Tiếp tục'
                                : isDone
                                  ? 'Làm lại'
                                  : 'Làm bài'}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* RIGHT 4 COLS: Join Class + My Classes + Quick Links */}
          <aside className="lg:col-span-4 space-y-5">
            {/* Compact Join Class Card */}
            <form
              onSubmit={handleJoinClass}
              className="bg-[#FFF9E3] border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-5 space-y-3"
            >
              <div className="font-display font-black text-sm uppercase text-[#141414] flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#B85600]" />
                <span>Tham gia lớp bằng mã</span>
              </div>
              <div className="flex gap-2">
                <label htmlFor="quick-join-code" className="sr-only">
                  Mã lớp học
                </label>
                <input
                  id="quick-join-code"
                  type="text"
                  maxLength={10}
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  placeholder="NHẬP MÃ LỚP..."
                  className="flex-1 min-w-0 bg-white border-2 border-[#141414] px-3 py-2 font-mono-num text-sm font-black tracking-widest uppercase placeholder:text-[#6B655B] placeholder:font-semibold nb-focus"
                />
                <button
                  type="submit"
                  disabled={joining}
                  className="px-4 py-2 bg-[#141414] text-white nb-btn nb-focus font-display font-extrabold text-xs shrink-0"
                >
                  {joining ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Vào lớp'}
                </button>
              </div>
              {joinMsg && (
                <div
                  aria-live="polite"
                  className={`p-2.5 border-2 text-xs font-bold flex items-center gap-1.5 ${
                    joinMsg.type === 'success'
                      ? 'bg-[#ECFDF5] border-[#15803D] text-[#15803D]'
                      : 'bg-[#FEF2F2] border-[#C81E1E] text-[#C81E1E]'
                  }`}
                >
                  {joinMsg.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{joinMsg.text}</span>
                </div>
              )}
            </form>

            {/* My Joined Classes */}
            <div className="bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-5 space-y-3">
              <div className="font-display font-black text-sm uppercase text-[#141414] flex items-center justify-between">
                <span className="inline-flex items-center gap-2">
                  <School className="w-4 h-4 text-[#536632]" />
                  Lớp đang học ({classes.length})
                </span>
              </div>

              {classes.length === 0 ? (
                <p className="text-xs font-semibold text-[#4A443B]">
                  Chưa tham gia lớp nào. Xin mã 6 ký tự từ giáo viên và nhập ở ô trên.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {classes.map((cls) => (
                    <div
                      key={cls.id}
                      className="p-3 bg-[#FFF9ED] border-2 border-[#141414] flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-display font-extrabold text-sm text-[#141414] truncate">
                          {cls.name}
                        </div>
                        <div className="text-xs font-semibold text-[#4A443B] truncate">
                          GV: {cls.teacher?.fullName ?? 'Giáo viên'} · {cls.gradeLabel}
                        </div>
                      </div>
                      <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-white border border-[#141414] shrink-0 inline-flex items-center gap-1">
                        <Users className="w-3 h-3" /> {cls.studentCount}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Compact Shortcuts */}
            <button
              type="button"
              onClick={onOpenVocab}
              className="w-full p-4 bg-[#7B3FD1] text-white border-[3px] border-[#141414] shadow-[4px_4px_0_#141414] text-left flex items-center justify-between gap-3 hover:translate-x-[1px] hover:translate-y-[1px] transition-transform nb-focus"
            >
              <div>
                <div className="inline-flex items-center gap-1.5 font-mono-num text-[10px] font-black px-1.5 py-0.5 bg-[#FFE566] text-[#141414] mb-1">
                  <Layers className="w-3 h-3" /> FLASHCARD 3D · SRS · GAME
                </div>
                <div className="font-display font-black text-base uppercase">
                  Học Từ vựng & Từ điển AI
                </div>
                <div className="text-xs font-semibold text-white/90 mt-0.5">
                  Lật thẻ, nghe gõ, ghép cặp & sổ từ cá nhân
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-[#FFE566] shrink-0" />
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onOpenHistory}
                className="p-4 bg-[#F6C948] border-2 border-[#141414] shadow-[3px_3px_0_#141414] text-left hover:translate-x-[1px] hover:translate-y-[1px] transition-transform nb-focus"
              >
                <Trophy className="w-5 h-5 text-[#141414] mb-1.5" />
                <div className="font-display font-black text-xs uppercase text-[#141414]">
                  Bảng xếp hạng
                </div>
                <div className="text-[11px] font-bold text-[#4A443B] mt-0.5">Điểm lớp thật</div>
              </button>
              <button
                type="button"
                onClick={onOpenHistory}
                className="p-4 bg-[#476D33] text-white border-2 border-[#141414] shadow-[3px_3px_0_#141414] text-left hover:translate-x-[1px] hover:translate-y-[1px] transition-transform nb-focus"
              >
                <BookMarked className="w-5 h-5 text-[#FFE566] mb-1.5" />
                <div className="font-display font-black text-xs uppercase">Sổ tay lỗi sai</div>
                <div className="text-[11px] font-bold text-white/85 mt-0.5">
                  {dashboard?.stats.activeMistakes ?? 0} câu cần ôn
                </div>
              </button>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
