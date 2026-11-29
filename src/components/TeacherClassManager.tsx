import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Loader2,
  Plus,
  RefreshCw,
  Trash2,
  UserMinus,
  Users,
  X,
} from 'lucide-react';
import type { ClassroomDto, ClassStudentDto } from '../types/classroom';
import {
  ApiClientError,
  createClassroomApi,
  deleteClassroomApi,
  fetchClassStudents,
  fetchMyClasses,
  regenerateJoinCodeApi,
  removeClassStudentApi,
} from '../services/api';

const GRADE_OPTIONS = [
  'Lớp 11',
  'Lớp 12',
  'Lớp 10',
  'Lớp 9',
  'Lớp 8',
  'Lớp 7',
  'Lớp 6',
  'Tiểu học',
  'Cambridge',
  'IELTS 6.0+',
  'IELTS 7.0+',
];

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

export const TeacherClassManager: React.FC = () => {
  const [classes, setClasses] = useState<ClassroomDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Selected class & its student roster
  const [selectedClassId, setSelectedClassId] = useState<string | null>(null);
  const [students, setStudents] = useState<ClassStudentDto[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);

  // Create class modal
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [gradeLabel, setGradeLabel] = useState('Lớp 11');
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // UX helpers
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [busyActionId, setBusyActionId] = useState<string | null>(null);

  const loadClasses = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { classes: list } = await fetchMyClasses();
      setClasses(list);
      setSelectedClassId((prev) => {
        if (prev && list.some((c) => c.id === prev)) return prev;
        return list[0]?.id ?? null;
      });
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : 'Không thể tải danh sách lớp từ MongoDB.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClasses();
  }, [loadClasses]);

  const loadStudents = useCallback(async (classId: string) => {
    setLoadingStudents(true);
    try {
      const res = await fetchClassStudents(classId);
      setStudents(res.students);
      setClasses((prev) =>
        prev.map((c) => (c.id === classId ? { ...c, studentCount: res.students.length } : c))
      );
    } catch {
      setStudents([]);
    } finally {
      setLoadingStudents(false);
    }
  }, []);

  useEffect(() => {
    if (selectedClassId) {
      loadStudents(selectedClassId);
    } else {
      setStudents([]);
    }
  }, [selectedClassId, loadStudents]);

  const selectedClass = classes.find((c) => c.id === selectedClassId) ?? null;

  const handleCopyCode = async (cls: ClassroomDto) => {
    try {
      await navigator.clipboard.writeText(cls.joinCode);
    } catch {
      // fallback ignore
    }
    setCopiedId(cls.id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setCreateError('Vui lòng nhập tên lớp học.');
      return;
    }
    setCreating(true);
    setCreateError(null);
    try {
      const { classroom } = await createClassroomApi({
        name: name.trim(),
        gradeLabel,
        description: description.trim(),
      });
      setClasses((prev) => [classroom, ...prev]);
      setSelectedClassId(classroom.id);
      setName('');
      setDescription('');
      setCreateOpen(false);
    } catch (err) {
      setCreateError(err instanceof ApiClientError ? err.message : 'Không thể tạo lớp mới.');
    } finally {
      setCreating(false);
    }
  };

  const handleRegenerateCode = async (cls: ClassroomDto) => {
    setBusyActionId(`regen-${cls.id}`);
    try {
      const { classroom } = await regenerateJoinCodeApi(cls.id);
      setClasses((prev) => prev.map((c) => (c.id === cls.id ? classroom : c)));
    } finally {
      setBusyActionId(null);
    }
  };

  const handleDeleteClass = async (cls: ClassroomDto) => {
    const confirmed = window.confirm(
      `Bạn có chắc muốn xóa lớp "${cls.name}" (mã ${cls.joinCode})? Danh sách học sinh tham gia lớp này cũng sẽ bị gỡ.`
    );
    if (!confirmed) return;

    setBusyActionId(`del-${cls.id}`);
    try {
      await deleteClassroomApi(cls.id);
      setClasses((prev) => {
        const next = prev.filter((c) => c.id !== cls.id);
        if (selectedClassId === cls.id) {
          setSelectedClassId(next[0]?.id ?? null);
        }
        return next;
      });
    } finally {
      setBusyActionId(null);
    }
  };

  const handleRemoveStudent = async (student: ClassStudentDto) => {
    if (!selectedClass) return;
    const confirmed = window.confirm(
      `Gỡ học sinh "${student.fullName}" (${student.email}) khỏi lớp "${selectedClass.name}"?`
    );
    if (!confirmed) return;

    setBusyActionId(`rm-${student.id}`);
    try {
      await removeClassStudentApi(selectedClass.id, student.id);
      setStudents((prev) => prev.filter((s) => s.id !== student.id));
      setClasses((prev) =>
        prev.map((c) =>
          c.id === selectedClass.id
            ? { ...c, studentCount: Math.max(0, c.studentCount - 1) }
            : c
        )
      );
    } finally {
      setBusyActionId(null);
    }
  };

  const totalStudents = classes.reduce((sum, c) => sum + c.studentCount, 0);

  return (
    <div className="space-y-6">
      {/* Top Action Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-[#FFF9ED] nb-card-sm p-4">
          <div className="font-mono-num text-xs font-bold uppercase text-[#4A443B]">
            SỐ LỚP ĐANG DẠY
          </div>
          <div className="font-mono-num font-black text-3xl text-[#141414] mt-1">
            {classes.length}
          </div>
          <div className="text-xs font-bold text-[#4A443B] mt-0.5">Lưu trực tiếp trên MongoDB</div>
        </div>

        <div className="bg-[#FFF9ED] nb-card-sm p-4">
          <div className="font-mono-num text-xs font-bold uppercase text-[#4A443B]">
            TỔNG LƯỢT HỌC SINH
          </div>
          <div className="font-mono-num font-black text-3xl text-[#15803D] mt-1">
            {totalStudents}
          </div>
          <div className="text-xs font-bold text-[#4A443B] mt-0.5">
            Học sinh đăng nhập Google & nhập mã lớp
          </div>
        </div>

        <div className="bg-[#FFE566] nb-card-sm p-4 flex flex-col justify-between gap-2">
          <div className="font-mono-num text-xs font-bold uppercase text-[#141414]">
            TẠO LỚP HỌC MỚI
          </div>
          <button
            type="button"
            onClick={() => {
              setCreateError(null);
              setCreateOpen(true);
            }}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#141414] text-white nb-btn nb-focus font-display font-extrabold text-sm"
          >
            <Plus className="w-4 h-4 text-[#FFE566]" />
            <span>Tạo lớp & Sinh mã mời</span>
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 bg-[#FEF2F2] border-2 border-[#C81E1E] text-[#C81E1E] text-sm font-bold flex items-center justify-between gap-3"
        >
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </span>
          <button
            type="button"
            onClick={loadClasses}
            className="px-3 py-1 bg-white border-2 border-[#C81E1E] text-xs font-bold"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* Main Split: Left Class List / Right Selected Class Roster */}
      {loading ? (
        <div className="bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-12 flex items-center justify-center gap-2.5 font-display font-bold text-sm text-[#4A443B]">
          <Loader2 className="w-5 h-5 animate-spin text-[#536632]" />
          <span>Đang tải danh sách lớp học từ MongoDB...</span>
        </div>
      ) : classes.length === 0 ? (
        <div className="bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] p-10 text-center space-y-4">
          <div className="w-14 h-14 mx-auto bg-[#FFF9ED] border-2 border-[#141414] shadow-[3px_3px_0_#141414] flex items-center justify-center">
            <Users className="w-7 h-7 text-[#536632]" />
          </div>
          <div>
            <h2 className="font-display font-black text-xl text-[#141414]">
              Bạn chưa tạo lớp học nào
            </h2>
            <p className="text-sm font-semibold text-[#4A443B] mt-1 max-w-md mx-auto">
              Tạo lớp học đầu tiên để hệ thống tự sinh <strong>mã tham gia 6 ký tự</strong> gửi cho
              học sinh vào lớp ngay.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-3 bg-[#536632] text-white nb-btn nb-focus font-display font-extrabold text-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Tạo lớp học đầu tiên</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Class Cards */}
          <div className="lg:col-span-5 space-y-4">
            {classes.map((cls) => {
              const isSelected = cls.id === selectedClassId;
              return (
                <div
                  key={cls.id}
                  onClick={() => setSelectedClassId(cls.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedClassId(cls.id);
                    }
                  }}
                  className={`p-5 border-[3px] border-[#141414] transition-all cursor-pointer nb-focus ${
                    isSelected
                      ? 'bg-[#FFF9E3] shadow-[6px_6px_0_#141414] ring-2 ring-[#536632]'
                      : 'bg-white shadow-[4px_4px_0_#141414] hover:bg-[#FFF9ED]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#141414] text-[#FFE566]">
                        {cls.gradeLabel}
                      </span>
                      <h3 className="font-display font-black text-lg text-[#141414] mt-1.5 leading-snug">
                        {cls.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteClass(cls);
                      }}
                      disabled={busyActionId === `del-${cls.id}`}
                      aria-label={`Xóa lớp ${cls.name}`}
                      title="Xóa lớp học"
                      className="p-2 bg-white border-2 border-[#141414] text-[#C81E1E] hover:bg-[#FEF2F2] nb-focus shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {cls.description && (
                    <p className="text-xs font-semibold text-[#4A443B] mt-1.5 leading-relaxed">
                      {cls.description}
                    </p>
                  )}

                  {/* Join Code Box */}
                  <div className="mt-4 pt-3 border-t-2 border-dashed border-[#D6D1C7] flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono-num text-[11px] font-bold uppercase text-[#4A443B]">
                        MÃ LỚP:
                      </span>
                      <span className="font-mono-num text-base font-black tracking-widest px-2.5 py-0.5 bg-white border-2 border-[#141414] text-[#141414]">
                        {cls.joinCode}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopyCode(cls);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#FFE566] text-[#141414] border-2 border-[#141414] font-display font-bold text-xs hover:bg-[#FDE047] nb-focus"
                      >
                        {copiedId === cls.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#15803D]" /> Đã chép
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" /> Chép mã
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRegenerateCode(cls);
                        }}
                        disabled={busyActionId === `regen-${cls.id}`}
                        aria-label={`Đổi mã mời mới cho lớp ${cls.name}`}
                        title="Sinh mã mời mới"
                        className="p-1.5 bg-white border-2 border-[#141414] hover:bg-[#FFF9ED] nb-focus"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${
                            busyActionId === `regen-${cls.id}` ? 'animate-spin' : ''
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs font-mono-num font-bold text-[#4A443B]">
                    <span className="inline-flex items-center gap-1.5 text-[#15803D]">
                      <Users className="w-3.5 h-3.5" />
                      {cls.studentCount} học sinh
                    </span>
                    <span>Tạo ngày {formatDate(cls.createdAt)}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Selected Class Student Roster */}
          <div className="lg:col-span-7 bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414]">
            {selectedClass && (
              <>
                <div className="p-5 bg-[#FFF9ED] border-b-2 border-[#141414] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-mono-num text-[11px] font-bold uppercase text-[#536632]">
                      DANH SÁCH HỌC SINH · {selectedClass.gradeLabel}
                    </div>
                    <h2 className="font-display font-black text-xl text-[#141414] mt-0.5">
                      {selectedClass.name}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-mono-num text-xs font-bold px-3 py-1.5 bg-white border-2 border-[#141414]">
                      Mã tham gia: <strong className="text-[#B85600]">{selectedClass.joinCode}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => loadStudents(selectedClass.id)}
                      aria-label="Tải lại danh sách học sinh"
                      className="p-2 bg-white border-2 border-[#141414] hover:bg-[#FFE566] nb-focus"
                    >
                      <RefreshCw className={`w-4 h-4 ${loadingStudents ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>

                {loadingStudents ? (
                  <div className="p-10 flex items-center justify-center gap-2 font-display font-bold text-sm text-[#4A443B]">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang tải danh sách học sinh...</span>
                  </div>
                ) : students.length === 0 ? (
                  <div className="p-10 text-center space-y-3">
                    <Users className="w-10 h-10 text-[#6B655B] mx-auto" />
                    <div className="font-display font-extrabold text-base text-[#141414]">
                      Chưa có học sinh nào tham gia lớp này
                    </div>
                    <p className="text-xs font-semibold text-[#4A443B] max-w-md mx-auto leading-relaxed">
                      Gửi mã{' '}
                      <strong className="font-mono-num bg-[#FFE566] px-1.5 py-0.5 border border-[#141414] text-[#141414]">
                        {selectedClass.joinCode}
                      </strong>{' '}
                      cho học sinh. Học sinh đăng nhập Google tại Cổng Học sinh và nhập mã này sẽ
                      xuất hiện ngay tại đây.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y-2 divide-[#E5E0D5]">
                    {students.map((st, idx) => (
                      <div
                        key={st.id}
                        className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#FFF9ED]/60"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-mono-num text-xs font-bold text-[#4A443B] w-6">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          {st.avatar ? (
                            <img
                              src={st.avatar}
                              alt={st.fullName}
                              referrerPolicy="no-referrer"
                              className="w-9 h-9 rounded-full border-2 border-[#141414] object-cover shrink-0"
                            />
                          ) : (
                            <span className="w-9 h-9 rounded-full bg-[#536632] text-white border-2 border-[#141414] flex items-center justify-center font-mono-num text-xs font-bold shrink-0">
                              {st.fullName.slice(0, 2).toUpperCase()}
                            </span>
                          )}
                          <div className="min-w-0">
                            <div className="font-display font-extrabold text-sm text-[#141414] truncate">
                              {st.fullName}
                            </div>
                            <div className="font-mono-num text-xs text-[#4A443B] truncate">
                              {st.email}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span className="hidden sm:inline font-mono-num text-[11px] font-bold text-[#4A443B]">
                            Vào lớp: {formatDate(st.joinedAt)}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveStudent(st)}
                            disabled={busyActionId === `rm-${st.id}`}
                            aria-label={`Gỡ ${st.fullName} khỏi lớp`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white border-2 border-[#141414] text-xs font-bold text-[#C81E1E] hover:bg-[#FEF2F2] nb-focus"
                          >
                            <UserMinus className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Gỡ</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* ==================== CREATE CLASS MODAL ==================== */}
      {createOpen && (
        <div
          className="fixed inset-0 z-[900] bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setCreateOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-class-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white border-[3px] border-[#141414] shadow-[8px_8px_0_#141414] overflow-hidden"
          >
            <div className="px-6 py-4 bg-[#FFE566] border-b-[3px] border-[#141414] flex items-center justify-between">
              <h2 id="create-class-title" className="font-display font-black text-lg text-[#141414]">
                Tạo lớp học mới
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="Đóng hộp thoại tạo lớp"
                className="w-9 h-9 bg-white border-2 border-[#141414] flex items-center justify-center hover:bg-[#FFF9ED] nb-focus"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateClass} className="p-6 space-y-4">
              <div>
                <label
                  htmlFor="class-name"
                  className="block font-display font-extrabold text-xs uppercase text-[#141414] mb-1.5"
                >
                  Tên lớp học *
                </label>
                <input
                  id="class-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ví dụ: Tiếng Anh 11A · Global Success"
                  className="w-full bg-white border-2 border-[#141414] px-3 py-2.5 text-sm font-semibold text-[#141414] placeholder:text-[#6B655B] nb-focus"
                />
              </div>

              <div>
                <label
                  htmlFor="class-grade"
                  className="block font-display font-extrabold text-xs uppercase text-[#141414] mb-1.5"
                >
                  Khối / Trình độ *
                </label>
                <select
                  id="class-grade"
                  value={gradeLabel}
                  onChange={(e) => setGradeLabel(e.target.value)}
                  className="w-full bg-white border-2 border-[#141414] px-3 py-2.5 text-sm font-bold text-[#141414] nb-focus"
                >
                  {GRADE_OPTIONS.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="class-desc"
                  className="block font-display font-extrabold text-xs uppercase text-[#141414] mb-1.5"
                >
                  Mô tả ngắn (không bắt buộc)
                </label>
                <textarea
                  id="class-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ví dụ: Luyện đề Unit 4–6, lịch học tối thứ 3 & thứ 5"
                  className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-sm font-semibold text-[#141414] placeholder:text-[#6B655B] nb-focus"
                />
              </div>

              {createError && (
                <div
                  role="alert"
                  className="p-3 bg-[#FEF2F2] border-2 border-[#C81E1E] text-[#C81E1E] text-xs font-bold"
                >
                  {createError}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2.5 bg-white text-[#141414] nb-btn nb-focus font-display font-bold text-sm"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#536632] text-white nb-btn nb-focus font-display font-extrabold text-sm"
                >
                  {creating ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Đang tạo...
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" /> Tạo lớp ngay
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
