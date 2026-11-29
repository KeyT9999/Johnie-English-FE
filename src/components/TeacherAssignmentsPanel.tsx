import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  ClipboardList,
  Clock,
  Download,
  Eye,
  Loader2,
  Lock,
  Plus,
  Trash2,
  Unlock,
  Users,
  X,
} from 'lucide-react';
import type { ClassroomDto } from '../types/classroom';
import type { ExamSummaryDto } from '../types/exam';
import type { AssignmentReportDto, TeacherAssignmentDto } from '../types/lms';
import {
  ApiClientError,
  createAssignmentApi,
  deleteAssignmentApi,
  downloadAssignmentCsvApi,
  fetchAssignmentReportApi,
  fetchExamTree,
  fetchMyClasses,
  fetchTeacherAssignments,
  updateAssignmentStatusApi,
} from '../services/api';

interface TeacherAssignmentsPanelProps {
  onInspectAttempt: (attemptId: string) => void;
}

export const TeacherAssignmentsPanel: React.FC<TeacherAssignmentsPanelProps> = ({
  onInspectAttempt,
}) => {
  const [assignments, setAssignments] = useState<TeacherAssignmentDto[]>([]);
  const [classes, setClasses] = useState<ClassroomDto[]>([]);
  const [exams, setExams] = useState<ExamSummaryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Selected Assignment Report (Gradebook)
  const [report, setReport] = useState<AssignmentReportDto | null>(null);
  const [loadingReport, setLoadingReport] = useState(false);

  // Create Assignment Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [classId, setClassId] = useState('');
  const [examId, setExamId] = useState('');
  const [title, setTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [dueAt, setDueAt] = useState('');
  const [maxAttempts, setMaxAttempts] = useState(1);
  const [showAnswersAfterSubmit, setShowAnswersAfterSubmit] = useState(true);
  const [creating, setCreating] = useState(false);
  const [createErr, setCreateErr] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [assignRes, clsRes, treeRes] = await Promise.all([
        fetchTeacherAssignments(),
        fetchMyClasses(),
        fetchExamTree(),
      ]);
      setAssignments(assignRes.assignments);
      setClasses(clsRes.classes);
      setExams(treeRes.exams);
      if (clsRes.classes[0] && !classId) setClassId(clsRes.classes[0].id);
      if (treeRes.exams[0] && !examId) {
        setExamId(treeRes.exams[0].id);
        setDurationMinutes(treeRes.exams[0].durationMinutes);
      }
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Không thể tải danh sách bài giao.');
    } finally {
      setLoading(false);
    }
  }, [classId, examId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openReport = async (assignmentId: string) => {
    setLoadingReport(true);
    try {
      const data = await fetchAssignmentReportApi(assignmentId);
      setReport(data);
    } finally {
      setLoadingReport(false);
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!classId || !examId) {
      setCreateErr('Cần có ít nhất 1 lớp học và 1 đề thi trước khi giao bài.');
      return;
    }
    setCreating(true);
    setCreateErr(null);
    try {
      const { assignment } = await createAssignmentApi({
        classId,
        examId,
        title: title.trim() || undefined,
        instructions: instructions.trim(),
        durationMinutes,
        dueAt: dueAt ? new Date(dueAt).toISOString() : null,
        maxAttempts,
        showAnswersAfterSubmit,
      });
      setAssignments((prev) => [assignment, ...prev]);
      setCreateOpen(false);
      setTitle('');
      setInstructions('');
      setDueAt('');
    } catch (err) {
      setCreateErr(err instanceof ApiClientError ? err.message : 'Không thể giao bài tập.');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleStatus = async (a: TeacherAssignmentDto) => {
    const next = a.status === 'ACTIVE' ? 'CLOSED' : 'ACTIVE';
    await updateAssignmentStatusApi(a.id, next);
    setAssignments((prev) => prev.map((item) => (item.id === a.id ? { ...item, status: next } : item)));
  };

  const handleDelete = async (a: TeacherAssignmentDto) => {
    if (!window.confirm(`Xóa bài giao "${a.title}" và toàn bộ bài nộp của học sinh trong bài giao này?`)) {
      return;
    }
    await deleteAssignmentApi(a.id);
    setAssignments((prev) => prev.filter((item) => item.id !== a.id));
    if (report?.assignment.id === a.id) setReport(null);
  };

  // ==================== GRADEBOOK REPORT VIEW ====================
  if (report) {
    return (
      <div className="space-y-5">
        <div className="bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setReport(null)}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#FFF9ED] border-2 border-[#141414] font-display font-bold text-xs hover:bg-[#FFE566] nb-focus"
            >
              <ArrowLeft className="w-4 h-4" /> Danh sách bài giao
            </button>
            <div>
              <div className="font-mono-num text-[11px] font-bold uppercase text-[#536632]">
                BẢNG ĐIỂM LỚP · {report.assignment.className}
              </div>
              <h2 className="font-display font-black text-xl text-[#141414]">
                {report.assignment.title}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              downloadAssignmentCsvApi(report.assignment.id, `BangDiem_${report.assignment.className}`)
            }
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#536632] text-white nb-btn nb-focus font-display font-extrabold text-xs"
          >
            <Download className="w-4 h-4" />
            <span>Xuất bảng điểm Excel (.csv)</span>
          </button>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          <div className="bg-[#FFF9ED] nb-card-sm p-4">
            <div className="font-mono-num text-[11px] font-bold uppercase text-[#4A443B]">SĨ SỐ LỚP</div>
            <div className="font-mono-num font-black text-2xl">{report.summary.totalStudents}</div>
          </div>
          <div className="bg-[#ECFDF5] border-2 border-[#15803D] shadow-[3px_3px_0_#141414] p-4">
            <div className="font-mono-num text-[11px] font-bold uppercase text-[#15803D]">ĐÃ NỘP BÀI</div>
            <div className="font-mono-num font-black text-2xl text-[#15803D]">
              {report.summary.submittedCount}/{report.summary.totalStudents}
            </div>
          </div>
          <div className="bg-[#FFE566] nb-card-sm p-4">
            <div className="font-mono-num text-[11px] font-bold uppercase">ĐIỂM TRUNG BÌNH</div>
            <div className="font-mono-num font-black text-2xl">
              {report.summary.averageScore10 !== null
                ? `${report.summary.averageScore10.toFixed(2)}/10`
                : '—'}
            </div>
          </div>
          <div className="bg-[#FFFBEB] border-2 border-[#9A5B00] shadow-[3px_3px_0_#141414] p-4">
            <div className="font-mono-num text-[11px] font-bold uppercase text-[#9A5B00]">CHỜ CHẤM TỰ LUẬN</div>
            <div className="font-mono-num font-black text-2xl text-[#9A5B00]">
              {report.summary.pendingManualCount}
            </div>
          </div>
        </div>

        {/* Student Gradebook Table */}
        <div className="bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FFF9ED] border-b-2 border-[#141414] font-mono-num text-xs uppercase text-[#4A443B]">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Học sinh</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4">Điểm / 10</th>
                <th className="py-3 px-4">Câu đúng</th>
                <th className="py-3 px-4">Nộp lúc</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-[#E5E0D5] text-sm font-bold">
              {report.rows.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-[#4A443B]">
                    Lớp này chưa có học sinh nào tham gia.
                  </td>
                </tr>
              ) : (
                report.rows.map((row, idx) => (
                  <tr key={row.studentId} className="hover:bg-[#FFF9ED]/60">
                    <td className="py-3 px-4 font-mono-num text-xs text-[#4A443B]">{idx + 1}</td>
                    <td className="py-3 px-4">
                      <div className="font-display font-extrabold text-[#141414]">{row.fullName}</div>
                      <div className="font-mono-num text-[11px] text-[#4A443B]">{row.email}</div>
                    </td>
                    <td className="py-3 px-4">
                      {row.status === 'GRADED' ? (
                        <span className="font-mono-num text-[11px] px-2 py-0.5 bg-[#ECFDF5] border border-[#15803D] text-[#15803D]">
                          ĐÃ CHẤM
                        </span>
                      ) : row.status === 'SUBMITTED' ? (
                        <span className="font-mono-num text-[11px] px-2 py-0.5 bg-[#FFFBEB] border border-[#9A5B00] text-[#9A5B00]">
                          CHỜ CHẤM TỰ LUẬN
                        </span>
                      ) : row.status === 'IN_PROGRESS' ? (
                        <span className="font-mono-num text-[11px] px-2 py-0.5 bg-[#FFE566] border border-[#141414]">
                          ĐANG LÀM
                        </span>
                      ) : (
                        <span className="font-mono-num text-[11px] px-2 py-0.5 bg-[#F4F1EA] border border-[#D6D1C7] text-[#4A443B]">
                          CHƯA LÀM
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 font-mono-num text-base font-black text-[#141414]">
                      {row.score10 !== null ? row.score10.toFixed(2) : '—'}
                    </td>
                    <td className="py-3 px-4 font-mono-num text-xs text-[#4A443B]">
                      {row.score10 !== null ? `${row.correctCount}/${row.totalQuestions}` : '—'}
                    </td>
                    <td className="py-3 px-4 font-mono-num text-xs text-[#4A443B]">
                      {row.submittedAt
                        ? new Date(row.submittedAt).toLocaleString('vi-VN', {
                            day: '2-digit',
                            month: '2-digit',
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {row.latestAttemptId && row.status !== 'IN_PROGRESS' && (
                        <button
                          type="button"
                          onClick={() => onInspectAttempt(row.latestAttemptId!)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#FFE566] text-[#141414] border-2 border-[#141414] font-display font-extrabold text-xs hover:bg-[#FDE047] nb-focus"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{row.needsManualGrading ? 'Chấm bài' : 'Xem bài'}</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // ==================== ASSIGNMENTS LIST VIEW ====================
  return (
    <div className="space-y-5">
      <div className="bg-[#FFF9ED] border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display font-black text-xl text-[#141414] flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-[#536632]" />
            <span>Giao bài tập cho Lớp & Theo dõi Bảng điểm</span>
          </h2>
          <p className="text-xs font-bold text-[#4A443B] mt-0.5">
            Đề đã giao được lưu phiên bản bất biến — học sinh nhận thông báo ngay và tự động chấm
            điểm ở máy chủ.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setCreateErr(null);
            setCreateOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#536632] text-white nb-btn nb-focus font-display font-extrabold text-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Giao bài tập mới</span>
        </button>
      </div>

      {error && (
        <div className="p-4 bg-[#FEF2F2] border-2 border-[#C81E1E] text-[#C81E1E] text-sm font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}

      {loading || loadingReport ? (
        <div className="bg-white border-[3px] border-[#141414] p-12 flex items-center justify-center gap-2 font-display font-bold text-sm text-[#4A443B]">
          <Loader2 className="w-5 h-5 animate-spin text-[#536632]" />
          <span>Đang tải dữ liệu...</span>
        </div>
      ) : assignments.length === 0 ? (
        <div className="bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-10 text-center space-y-3">
          <ClipboardList className="w-10 h-10 text-[#6B655B] mx-auto" />
          <div className="font-display font-black text-lg text-[#141414]">
            Bạn chưa giao bài tập nào cho lớp
          </div>
          <p className="text-xs font-semibold text-[#4A443B] max-w-md mx-auto">
            Bấm <strong>"Giao bài tập mới"</strong> để chọn lớp học, chọn đề từ Kho Đề, đặt hạn nộp
            và bắt đầu theo dõi kết quả học sinh.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {assignments.map((a) => (
            <div
              key={a.id}
              className="bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`font-mono-num text-[11px] font-bold px-2 py-0.5 border ${
                      a.status === 'ACTIVE'
                        ? 'bg-[#ECFDF5] border-[#15803D] text-[#15803D]'
                        : 'bg-[#F4F1EA] border-[#141414] text-[#4A443B]'
                    }`}
                  >
                    {a.status === 'ACTIVE' ? 'ĐANG MỞ' : 'ĐÃ ĐÓNG'}
                  </span>
                  <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#141414] text-[#FFE566]">
                    {a.className}
                  </span>
                  <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#FFF9ED] border border-[#141414]">
                    {a.gradeLabel} · {a.unitTitle}
                  </span>
                  {a.pendingManualCount > 0 && (
                    <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#FFFBEB] border border-[#9A5B00] text-[#9A5B00]">
                      {a.pendingManualCount} bài chờ chấm tự luận
                    </span>
                  )}
                </div>

                <h3 className="font-display font-black text-lg text-[#141414]">{a.title}</h3>

                <div className="flex flex-wrap items-center gap-4 text-xs font-mono-num font-bold text-[#4A443B]">
                  <span className="inline-flex items-center gap-1 text-[#15803D]">
                    <Users className="w-3.5 h-3.5" />
                    Đã nộp: {a.submittedCount}/{a.totalStudents} HS
                  </span>
                  <span>
                    Điểm TB:{' '}
                    <strong className="text-[#141414]">
                      {a.averageScore10 !== null ? `${a.averageScore10.toFixed(2)}/10` : '—'}
                    </strong>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {a.durationMinutes}p · {a.questionCount} câu
                  </span>
                  {a.dueAt && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" /> Hạn:{' '}
                      {new Date(a.dueAt).toLocaleString('vi-VN', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openReport(a.id)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#FFE566] text-[#141414] border-2 border-[#141414] font-display font-extrabold text-xs hover:bg-[#FDE047] nb-focus"
                >
                  <Eye className="w-4 h-4" />
                  <span>Bảng điểm</span>
                </button>
                <button
                  type="button"
                  onClick={() => downloadAssignmentCsvApi(a.id, `BangDiem_${a.className}`)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 bg-white text-[#141414] border-2 border-[#141414] font-display font-bold text-xs hover:bg-[#FFF9ED] nb-focus"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Excel</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleStatus(a)}
                  title={a.status === 'ACTIVE' ? 'Đóng bài tập' : 'Mở lại bài tập'}
                  className="p-2 bg-white border-2 border-[#141414] hover:bg-[#FFF9ED] nb-focus"
                >
                  {a.status === 'ACTIVE' ? (
                    <Lock className="w-4 h-4 text-[#4A443B]" />
                  ) : (
                    <Unlock className="w-4 h-4 text-[#15803D]" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(a)}
                  aria-label="Xóa bài giao"
                  className="p-2 bg-white border-2 border-[#141414] text-[#C81E1E] hover:bg-[#FEF2F2] nb-focus"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ==================== CREATE ASSIGNMENT MODAL ==================== */}
      {createOpen && (
        <div
          className="fixed inset-0 z-[900] bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setCreateOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white border-[3px] border-[#141414] shadow-[8px_8px_0_#141414] overflow-hidden"
          >
            <div className="px-6 py-4 bg-[#FFE566] border-b-[3px] border-[#141414] flex items-center justify-between">
              <h2 className="font-display font-black text-lg text-[#141414]">Giao bài tập cho Lớp</h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="Đóng"
                className="w-9 h-9 bg-white border-2 border-[#141414] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAssignment} className="p-6 space-y-4">
              {classes.length === 0 || exams.length === 0 ? (
                <div className="p-4 bg-[#FFFBEB] border-2 border-[#9A5B00] text-xs font-bold text-[#9A5B00]">
                  Bạn cần có ít nhất <strong>1 Lớp học</strong> và <strong>1 Đề thi</strong> trong
                  Kho Đề trước khi giao bài.
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-display font-extrabold text-xs uppercase mb-1">
                        Chọn Lớp học *
                      </label>
                      <select
                        required
                        value={classId}
                        onChange={(e) => setClassId(e.target.value)}
                        className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-sm font-bold nb-focus"
                      >
                        {classes.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.studentCount} HS)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-display font-extrabold text-xs uppercase mb-1">
                        Chọn Đề thi *
                      </label>
                      <select
                        required
                        value={examId}
                        onChange={(e) => {
                          setExamId(e.target.value);
                          const found = exams.find((x) => x.id === e.target.value);
                          if (found) setDurationMinutes(found.durationMinutes);
                        }}
                        className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-sm font-bold nb-focus"
                      >
                        {exams.map((ex) => (
                          <option key={ex.id} value={ex.id}>
                            [{ex.gradeLabel}] {ex.title} ({ex.questionCount} câu)
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-display font-extrabold text-xs uppercase mb-1">
                      Tiêu đề bài tập (để trống sẽ lấy tên đề)
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Ví dụ: Bài tập về nhà tuần 4 — Unit 4"
                      className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-sm font-semibold nb-focus"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-display font-extrabold text-xs uppercase mb-1">
                        Thời gian (phút)
                      </label>
                      <input
                        type="number"
                        min={5}
                        max={180}
                        value={durationMinutes}
                        onChange={(e) => setDurationMinutes(Number(e.target.value) || 45)}
                        className="w-full bg-white border-2 border-[#141414] px-3 py-2 font-mono-num text-sm font-bold nb-focus"
                      />
                    </div>
                    <div>
                      <label className="block font-display font-extrabold text-xs uppercase mb-1">
                        Số lượt làm
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={maxAttempts}
                        onChange={(e) => setMaxAttempts(Number(e.target.value) || 1)}
                        className="w-full bg-white border-2 border-[#141414] px-3 py-2 font-mono-num text-sm font-bold nb-focus"
                      />
                    </div>
                    <div>
                      <label className="block font-display font-extrabold text-xs uppercase mb-1">
                        Hạn nộp (tùy chọn)
                      </label>
                      <input
                        type="datetime-local"
                        value={dueAt}
                        onChange={(e) => setDueAt(e.target.value)}
                        className="w-full bg-white border-2 border-[#141414] px-2 py-2 text-xs font-bold nb-focus"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-display font-extrabold text-xs uppercase mb-1">
                      Lời dặn dò học sinh
                    </label>
                    <input
                      type="text"
                      value={instructions}
                      onChange={(e) => setInstructions(e.target.value)}
                      placeholder="Ví dụ: Làm nghiêm túc, nộp trước 21h tối Chủ nhật."
                      className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-sm font-semibold nb-focus"
                    />
                  </div>

                  <label className="flex items-center justify-between p-3 bg-[#FFF9ED] border-2 border-[#141414] cursor-pointer text-xs font-bold">
                    <span>Cho phép học sinh xem đáp án & lời giải ngay sau khi nộp</span>
                    <input
                      type="checkbox"
                      checked={showAnswersAfterSubmit}
                      onChange={(e) => setShowAnswersAfterSubmit(e.target.checked)}
                      className="w-4 h-4 accent-[#536632]"
                    />
                  </label>
                </>
              )}

              {createErr && (
                <div className="p-3 bg-[#FEF2F2] border-2 border-[#C81E1E] text-[#C81E1E] text-xs font-bold">
                  {createErr}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 bg-white border-2 border-[#141414] font-display font-bold text-sm"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={creating || classes.length === 0 || exams.length === 0}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-[#536632] text-white nb-btn font-display font-extrabold text-sm disabled:opacity-50"
                >
                  {creating && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>Giao bài ngay</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
