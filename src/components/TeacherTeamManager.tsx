import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Clock,
  FolderKanban,
  Loader2,
  Mail,
  School,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import type { TeacherEntryDto } from '../types/lms';
import {
  addTeacherByEmailApi,
  ApiClientError,
  fetchTeachersApi,
  removeTeacherByEmailApi,
} from '../services/api';

export const TeacherTeamManager: React.FC = () => {
  const [teachers, setTeachers] = useState<TeacherEntryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [emailInput, setEmailInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [removingEmail, setRemovingEmail] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const loadTeachers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchTeachersApi();
      setTeachers(res.teachers);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof ApiClientError ? err.message : 'Không thể tải danh sách giáo viên.',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTeachers();
  }, [loadTeachers]);

  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = emailInput.trim().toLowerCase();
    if (!cleaned || !cleaned.includes('@')) {
      setFeedback({ type: 'error', text: 'Vui lòng nhập đúng định dạng email Google hợp lệ.' });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await addTeacherByEmailApi(cleaned);
      setEmailInput('');
      setFeedback({
        type: 'success',
        text: res.upgradedExistingUser
          ? `Đã cấp quyền Giáo viên cho "${cleaned}". Tài khoản này đã được nâng lên Giáo viên ngay lập tức.`
          : `Đã thêm "${cleaned}". Khi người này đăng nhập Google bằng email trên sẽ tự động vào giao diện Giáo viên với Kho Unit & Đề riêng.`,
      });
      await loadTeachers();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof ApiClientError ? err.message : 'Không thể thêm giáo viên lúc này.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveTeacher = async (teacher: TeacherEntryDto) => {
    const confirmed = window.confirm(
      `Gỡ quyền Giáo viên của "${teacher.email}"? Người này sẽ trở về vai trò Học sinh ở lần đăng nhập tiếp theo.`
    );
    if (!confirmed) return;

    setRemovingEmail(teacher.email);
    setFeedback(null);
    try {
      await removeTeacherByEmailApi(teacher.email);
      setTeachers((prev) => prev.filter((t) => t.email !== teacher.email));
      setFeedback({ type: 'success', text: `Đã gỡ quyền Giáo viên của "${teacher.email}".` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof ApiClientError ? err.message : 'Không thể gỡ quyền giáo viên.',
      });
    } finally {
      setRemovingEmail(null);
    }
  };

  const activeCount = teachers.filter((t) => t.status === 'ACTIVE').length;
  const pendingCount = teachers.filter((t) => t.status === 'PENDING').length;

  return (
    <div className="space-y-6">
      {/* Add Teacher By Email Card */}
      <div className="bg-[#FFF9ED] border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="font-mono-num text-[11px] font-bold uppercase text-[#536632]">
              ĐỘI NGŨ GIÁO VIÊN · KHÔNG GIAN RIÊNG BIỆT
            </div>
            <h1 className="font-display font-black text-xl sm:text-2xl text-[#141414] mt-0.5">
              Thêm Giáo viên bằng Email Google
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-[#4A443B] mt-1">
              Chỉ cần nhập email Google — khi đăng nhập, giáo viên mới tự động có vai trò Giáo viên
              với <strong>Lớp học, Unit và Bộ đề hoàn toàn riêng biệt</strong>.
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono-num text-xs font-bold shrink-0">
            <span className="px-2.5 py-1 bg-[#ECFDF5] border-2 border-[#15803D] text-[#15803D]">
              {activeCount} đang hoạt động
            </span>
            {pendingCount > 0 && (
              <span className="px-2.5 py-1 bg-[#FFE566] border-2 border-[#141414] text-[#141414]">
                {pendingCount} chờ đăng nhập
              </span>
            )}
          </div>
        </div>

        <form onSubmit={handleAddTeacher} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <label htmlFor="add-teacher-email" className="sr-only">
              Email Google của giáo viên mới
            </label>
            <Mail className="w-4 h-4 text-[#4A443B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="add-teacher-email"
              type="email"
              required
              disabled={submitting}
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="Nhập email Google của giáo viên (VD: cohuyen.english@gmail.com)"
              className="w-full bg-white border-2 border-[#141414] pl-10 pr-4 py-3 text-sm font-bold text-[#141414] placeholder:text-[#6B655B] placeholder:font-semibold nb-focus"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || !emailInput.trim()}
            className="inline-flex items-stretch justify-center nb-btn nb-focus bg-[#141414] text-white shrink-0 disabled:opacity-50"
          >
            <span className="w-11 flex items-center justify-center bg-[#FF9F1C] text-[#141414] border-r-2 border-[#141414]">
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <UserPlus className="w-4 h-4 stroke-[2.5]" />
              )}
            </span>
            <span className="px-5 py-3 font-display font-extrabold text-xs sm:text-sm uppercase">
              {submitting ? 'Đang thêm...' : 'Thêm giáo viên'}
            </span>
          </button>
        </form>

        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className={`p-3.5 border-2 text-xs sm:text-sm font-bold flex items-start gap-2 ${
              feedback.type === 'success'
                ? 'bg-[#ECFDF5] border-[#15803D] text-[#15803D]'
                : 'bg-[#FEF2F2] border-[#C81E1E] text-[#C81E1E]'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}
      </div>

      {/* Teachers List */}
      <div className="bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] overflow-hidden">
        <div className="px-5 py-3.5 bg-[#FFF9E3] border-b-2 border-[#141414] flex items-center justify-between gap-2">
          <h2 className="font-display font-black text-base uppercase text-[#141414] inline-flex items-center gap-2">
            <Users className="w-4 h-4 text-[#536632]" />
            <span>Danh sách Giáo viên ({teachers.length})</span>
          </h2>
          <span className="font-mono-num text-[11px] font-bold text-[#4A443B]">
            Unit & Bộ đề được tách riêng theo từng tài khoản
          </span>
        </div>

        {loading ? (
          <div className="p-10 flex items-center justify-center gap-2 font-display font-bold text-sm text-[#4A443B]">
            <Loader2 className="w-5 h-5 animate-spin text-[#536632]" />
            <span>Đang tải danh sách giáo viên...</span>
          </div>
        ) : teachers.length === 0 ? (
          <div className="p-10 text-center text-sm font-bold text-[#4A443B]">
            Chưa có giáo viên nào trong danh sách.
          </div>
        ) : (
          <div className="divide-y-2 divide-[#E5E0D5]">
            {teachers.map((t) => {
              const initials = (t.fullName || t.email)
                .split(/[\s@._-]+/)
                .filter(Boolean)
                .slice(0, 2)
                .map((w) => w[0])
                .join('')
                .toUpperCase();

              return (
                <div
                  key={t.email}
                  className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#FFF9ED]/60"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {t.avatar ? (
                      <img
                        src={t.avatar}
                        alt={t.fullName || t.email}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-full border-2 border-[#141414] object-cover shrink-0"
                      />
                    ) : (
                      <div
                        className={`w-11 h-11 rounded-full border-2 border-[#141414] flex items-center justify-center font-mono-num text-xs font-black shrink-0 ${
                          t.status === 'ACTIVE'
                            ? 'bg-[#536632] text-white'
                            : 'bg-[#FFE566] text-[#141414]'
                        }`}
                      >
                        {initials}
                      </div>
                    )}

                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-display font-black text-sm sm:text-base text-[#141414] truncate">
                          {t.fullName || 'Chờ đăng nhập Google'}
                        </span>
                        {t.isSelf && (
                          <span className="font-mono-num text-[10px] font-bold px-1.5 py-0.5 bg-[#141414] text-[#FFE566]">
                            BẠN
                          </span>
                        )}
                        {t.isRoot && (
                          <span className="inline-flex items-center gap-1 font-mono-num text-[10px] font-bold px-1.5 py-0.5 bg-[#536632] text-white">
                            <ShieldCheck className="w-3 h-3" /> QUẢN TRỊ GỐC
                          </span>
                        )}
                        {t.status === 'PENDING' ? (
                          <span className="inline-flex items-center gap-1 font-mono-num text-[10px] font-bold px-1.5 py-0.5 bg-[#FFFBEB] border border-[#9A5B00] text-[#9A5B00]">
                            <Clock className="w-3 h-3" /> CHỜ ĐĂNG NHẬP GOOGLE
                          </span>
                        ) : (
                          <span className="font-mono-num text-[10px] font-bold px-1.5 py-0.5 bg-[#ECFDF5] border border-[#15803D] text-[#15803D]">
                            ĐANG HOẠT ĐỘNG
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-[#4A443B]">
                        <span className="font-mono-num font-bold text-[#141414]">{t.email}</span>
                        {t.addedByEmail && (
                          <span className="text-[11px]">Thêm bởi: {t.addedByEmail}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <div className="flex items-center gap-2 font-mono-num text-[11px] font-bold text-[#4A443B]">
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-[#FFF9ED] border border-[#141414]">
                        <School className="w-3 h-3 text-[#536632]" />
                        {t.classCount} lớp
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-[#FFF9ED] border border-[#141414]">
                        <FolderKanban className="w-3 h-3 text-[#B85600]" />
                        {t.unitCount} Unit
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-1 bg-[#FFF9ED] border border-[#141414]">
                        <BookOpen className="w-3 h-3 text-[#2F63E0]" />
                        {t.examCount} đề
                      </span>
                    </div>

                    {!t.isSelf && !t.isRoot && (
                      <button
                        type="button"
                        disabled={removingEmail === t.email}
                        onClick={() => handleRemoveTeacher(t)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-white border-2 border-[#141414] text-[#C81E1E] hover:bg-[#FEF2F2] font-display font-bold text-xs nb-focus disabled:opacity-50"
                      >
                        {removingEmail === t.email ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                        <span>Gỡ quyền</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
