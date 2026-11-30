import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  ClipboardList,
  Eye,
  FolderKanban,
  Layers,
  Loader2,
  PenTool,
  UserPlus,
  Users,
} from 'lucide-react';
import type { AuthUser } from '../types/auth';
import type { TeacherDashboardDto } from '../types/lms';
import { fetchTeacherDashboardApi } from '../services/api';
import type { TeacherTab } from './Navbar';

interface TeacherDashboardProps {
  user: AuthUser;
  onNavigateTab: (tab: TeacherTab) => void;
  onGradeAttempt: (attemptId: string) => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  user,
  onNavigateTab,
  onGradeAttempt,
}) => {
  const [data, setData] = useState<TeacherDashboardDto | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchTeacherDashboardApi()
      .then((res) => {
        if (active) setData(res);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = data?.stats;

  return (
    <div className="space-y-6">
      {/* Compact Teacher Greeting + Quick Actions */}
      <div className="bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="font-mono-num text-[11px] font-bold uppercase text-[#536632]">
            TEACHER WORKSPACE · {user.email}
          </div>
          <h1 className="font-display font-black text-2xl text-[#141414] mt-0.5">
            Chào mừng trở lại, {user.fullName}
          </h1>
          <p className="text-xs sm:text-sm font-semibold text-[#4A443B]">
            Quản lý lớp học, kho đề phân cấp theo khối, giao bài và chấm điểm học sinh tập trung.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onNavigateTab('classes')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#FFF9ED] border-2 border-[#141414] font-display font-bold text-xs hover:bg-[#FFE566] nb-focus"
          >
            <Users className="w-4 h-4" /> Lớp học
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('exams')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#FFE566] border-2 border-[#141414] font-display font-extrabold text-xs hover:bg-[#FDE047] nb-focus"
          >
            <FolderKanban className="w-4 h-4" /> Kho Đề
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('vocab')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#F3E8FF] border-2 border-[#141414] font-display font-extrabold text-xs text-[#7B3FD1] hover:bg-[#E9D5FF] nb-focus"
          >
            <Layers className="w-4 h-4" /> Từ vựng AI
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('teachers')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#FFF9ED] border-2 border-[#141414] font-display font-bold text-xs hover:bg-[#FFE566] nb-focus"
          >
            <UserPlus className="w-4 h-4" /> Thêm giáo viên
          </button>
          <button
            type="button"
            onClick={() => onNavigateTab('assignments')}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#141414] text-white nb-btn nb-focus font-display font-extrabold text-xs"
          >
            <ClipboardList className="w-4 h-4 text-[#FFE566]" /> Giao bài ngay
          </button>
        </div>
      </div>

      {loading ? (
        <div className="bg-white border-[3px] border-[#141414] p-12 flex items-center justify-center gap-2 font-display font-bold text-sm text-[#4A443B]">
          <Loader2 className="w-5 h-5 animate-spin text-[#536632]" />
          <span>Đang tải tổng quan hệ thống...</span>
        </div>
      ) : (
        <>
          {/* 6 Real MongoDB KPIs */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
            <button
              type="button"
              onClick={() => onNavigateTab('classes')}
              className="bg-[#FFF9ED] nb-card-sm p-4 text-left hover:bg-[#FFE566] transition-colors nb-focus"
            >
              <Users className="w-4 h-4 text-[#536632] mb-1.5" />
              <div className="font-mono-num font-black text-2xl text-[#141414]">
                {stats?.classCount ?? 0}
              </div>
              <div className="text-xs font-bold text-[#4A443B]">Lớp đang dạy</div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('classes')}
              className="bg-[#FFF9ED] nb-card-sm p-4 text-left hover:bg-[#FFE566] transition-colors nb-focus"
            >
              <Users className="w-4 h-4 text-[#2F63E0] mb-1.5" />
              <div className="font-mono-num font-black text-2xl text-[#141414]">
                {stats?.studentCount ?? 0}
              </div>
              <div className="text-xs font-bold text-[#4A443B]">Học sinh</div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('exams')}
              className="bg-[#FFF9ED] nb-card-sm p-4 text-left hover:bg-[#FFE566] transition-colors nb-focus"
            >
              <BookOpen className="w-4 h-4 text-[#7B3FD1] mb-1.5" />
              <div className="font-mono-num font-black text-2xl text-[#141414]">
                {stats?.examCount ?? 0}
              </div>
              <div className="text-xs font-bold text-[#4A443B]">Đề trong kho</div>
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('assignments')}
              className="bg-[#FFF9ED] nb-card-sm p-4 text-left hover:bg-[#FFE566] transition-colors nb-focus"
            >
              <ClipboardList className="w-4 h-4 text-[#B85600] mb-1.5" />
              <div className="font-mono-num font-black text-2xl text-[#141414]">
                {stats?.assignmentCount ?? 0}
              </div>
              <div className="text-xs font-bold text-[#4A443B]">Bài đã giao</div>
            </button>

            <div className="bg-[#ECFDF5] border-2 border-[#15803D] shadow-[3px_3px_0_#141414] p-4">
              <ClipboardCheck className="w-4 h-4 text-[#15803D] mb-1.5" />
              <div className="font-mono-num font-black text-2xl text-[#15803D]">
                {stats?.submissionCount ?? 0}
              </div>
              <div className="text-xs font-bold text-[#15803D]">
                Lượt nộp (TB {stats?.averageScore10 !== null && stats?.averageScore10 !== undefined ? stats.averageScore10.toFixed(1) : '—'})
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('assignments')}
              className={`border-2 shadow-[3px_3px_0_#141414] p-4 text-left nb-focus ${
                (stats?.pendingManualCount ?? 0) > 0
                  ? 'bg-[#FFFBEB] border-[#9A5B00]'
                  : 'bg-white border-[#141414]'
              }`}
            >
              <PenTool className="w-4 h-4 text-[#9A5B00] mb-1.5" />
              <div className="font-mono-num font-black text-2xl text-[#9A5B00]">
                {stats?.pendingManualCount ?? 0}
              </div>
              <div className="text-xs font-bold text-[#4A443B]">Chờ chấm tự luận</div>
            </button>
          </div>

          {/* Recent Submissions Table */}
          <div className="bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] overflow-hidden">
            <div className="px-5 py-3.5 bg-[#FFF9ED] border-b-2 border-[#141414] flex items-center justify-between">
              <h2 className="font-display font-black text-base uppercase text-[#141414]">
                Bài học sinh nộp gần đây
              </h2>
              <button
                type="button"
                onClick={() => onNavigateTab('assignments')}
                className="inline-flex items-center gap-1 text-xs font-display font-extrabold text-[#536632] hover:underline"
              >
                Xem toàn bộ bảng điểm <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {!data || data.recentSubmissions.length === 0 ? (
              <div className="p-8 text-center text-sm font-bold text-[#4A443B]">
                Chưa có học sinh nào nộp bài tập được giao. Hãy tạo lớp & giao đề để theo dõi kết
                quả tại đây.
              </div>
            ) : (
              <div className="divide-y-2 divide-[#E5E0D5]">
                {data.recentSubmissions.map((sub) => (
                  <div
                    key={sub.attemptId}
                    className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FFF9ED]/60"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {sub.studentAvatar ? (
                        <img
                          src={sub.studentAvatar}
                          alt={sub.studentName}
                          referrerPolicy="no-referrer"
                          className="w-9 h-9 rounded-full border-2 border-[#141414] object-cover shrink-0"
                        />
                      ) : (
                        <span className="w-9 h-9 rounded-full bg-[#536632] text-white border-2 border-[#141414] flex items-center justify-center font-mono-num text-xs font-bold shrink-0">
                          {sub.studentName.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                      <div className="min-w-0">
                        <div className="font-display font-extrabold text-sm text-[#141414] truncate">
                          {sub.studentName}{' '}
                          <span className="font-mono-num text-xs font-bold text-[#536632]">
                            · {sub.className}
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-[#4A443B] truncate">
                          {sub.examTitle} ·{' '}
                          {new Date(sub.submittedAt).toLocaleString('vi-VN', {
                            day: '2-digit',
                            month: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      {sub.needsManualGrading && (
                        <span className="font-mono-num text-[10px] font-bold px-2 py-0.5 bg-[#FFFBEB] border border-[#9A5B00] text-[#9A5B00]">
                          CẦN CHẤM TỰ LUẬN
                        </span>
                      )}
                      <span className="font-mono-num font-black text-sm px-2.5 py-1 bg-[#ECFDF5] text-[#15803D] border border-[#15803D]">
                        {sub.score10.toFixed(2)}/10
                      </span>
                      <button
                        type="button"
                        onClick={() => onGradeAttempt(sub.attemptId)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#FFE566] text-[#141414] border-2 border-[#141414] font-display font-bold text-xs hover:bg-[#FDE047] nb-focus"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{sub.needsManualGrading ? 'Chấm bài' : 'Xem bài'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
