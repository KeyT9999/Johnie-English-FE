import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Ban,
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardList,
  Clock,
  Download,
  Eye,
  Filter,
  Fingerprint,
  History,
  Loader2,
  Lock,
  Maximize2,
  Minus,
  Plus,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Shuffle,
  Trash2,
  Unlock,
  Users,
  X,
} from 'lucide-react';
import type { ClassroomDto } from '../types/classroom';
import type { ExamSummaryDto } from '../types/exam';
import {
  ANTI_CHEAT_PRESETS,
  PROCTORING_VIOLATION_LABELS,
  resolveAntiCheatConfig,
  type AntiCheatConfig,
  type AntiCheatMode,
  type AssignmentReportDto,
  type ProctoringLogEntry,
  type ProctoringSummary,
  type ProctoringViolationType,
  type TeacherAssignmentDto,
  type TrustLevel,
} from '../types/lms';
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

const ANTI_CHEAT_PRESET_CARDS: {
  mode: AntiCheatMode;
  title: string;
  badge?: string;
  description: string;
}[] = [
  {
    mode: 'RELAXED',
    title: 'Tự do (Luyện tập)',
    description: 'Không khóa màn hình, phù hợp ôn tập nhẹ.',
  },
  {
    mode: 'MONITORED',
    title: 'Giám sát',
    badge: 'Khuyên dùng',
    description: 'Toàn màn hình + Chặn copy/paste + Watermark + Ghi log vi phạm (không tự nộp).',
  },
  {
    mode: 'STRICT',
    title: 'Thi nghiêm ngặt',
    description: 'Toàn màn hình + Tự động thu bài ngay khi vượt số lần vi phạm.',
  },
];

const VIOLATION_META: Record<
  ProctoringViolationType,
  { label: string; badgeClass: string }
> = {
  FULLSCREEN_EXIT: {
    label: 'Thoát toàn màn hình',
    badgeClass: 'bg-[#FEF2F2] border-[#C81E1E] text-[#C81E1E]',
  },
  TAB_SWITCH: {
    label: 'Chuyển tab',
    badgeClass: 'bg-[#FEF2F2] border-[#C81E1E] text-[#C81E1E]',
  },
  WINDOW_BLUR: {
    label: 'Rời cửa sổ',
    badgeClass: 'bg-[#FEF3C7] border-[#B85600] text-[#B85600]',
  },
  SPLIT_SCREEN: {
    label: 'Chia đôi màn hình',
    badgeClass: 'bg-[#FEF3C7] border-[#B85600] text-[#B85600]',
  },
  COPY_ATTEMPT: {
    label: 'Cố sao chép (Copy)',
    badgeClass: 'bg-[#FEF3C7] border-[#B85600] text-[#B85600]',
  },
  PASTE_ATTEMPT: {
    label: 'Cố dán (Paste)',
    badgeClass: 'bg-[#FEF2F2] border-[#C81E1E] text-[#C81E1E]',
  },
  DEVTOOLS_SHORTCUT: {
    label: 'Phím tắt DevTools',
    badgeClass: 'bg-[#F3E8FF] border-[#7B3FD1] text-[#7B3FD1]',
  },
  MULTI_SESSION: {
    label: 'Trùng phiên thi',
    badgeClass: 'bg-[#FEF2F2] border-[#C81E1E] text-[#C81E1E]',
  },
  SPEED_ANOMALY: {
    label: 'Tốc độ bất thường',
    badgeClass: 'bg-[#F3E8FF] border-[#7B3FD1] text-[#7B3FD1]',
  },
};

function normalizeProctoring(raw?: ProctoringSummary | null): ProctoringSummary {
  const logs: ProctoringLogEntry[] = Array.isArray(raw?.logs) ? raw.logs : [];
  const violationCount =
    typeof raw?.violationCount === 'number' && Number.isFinite(raw.violationCount)
      ? Math.max(0, Math.round(raw.violationCount))
      : 0;
  const totalAwaySeconds =
    typeof raw?.totalAwaySeconds === 'number' && Number.isFinite(raw.totalAwaySeconds)
      ? Math.max(0, Math.round(raw.totalAwaySeconds))
      : 0;
  const autoSubmittedByViolation = Boolean(raw?.autoSubmittedByViolation);
  const trustLevel: TrustLevel =
    raw?.trustLevel === 'HIGH' || raw?.trustLevel === 'MEDIUM' || raw?.trustLevel === 'LOW'
      ? raw.trustLevel
      : autoSubmittedByViolation || violationCount >= 3
        ? 'LOW'
        : violationCount >= 1
          ? 'MEDIUM'
          : 'HIGH';

  return {
    violationCount,
    totalAwaySeconds,
    trustLevel,
    autoSubmittedByViolation,
    logs,
  };
}

function isRowFlagged(row: AssignmentReportDto['rows'][number]): boolean {
  if (row.status === 'NOT_STARTED') return false;
  const p = normalizeProctoring(row.proctoring);
  return p.trustLevel !== 'HIGH' || p.violationCount > 0 || p.autoSubmittedByViolation;
}

function formatLogTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    day: '2-digit',
    month: '2-digit',
  });
}

function renderAssignmentAntiCheatBadge(cfgInput?: Partial<AntiCheatConfig> | null) {
  const cfg = resolveAntiCheatConfig(cfgInput);
  if (cfg.mode === 'STRICT') {
    return (
      <span
        title="Chế độ Thi nghiêm ngặt — Tự động thu bài khi vượt giới hạn vi phạm"
        className="inline-flex items-center gap-1 font-mono-num text-[11px] font-extrabold px-2 py-0.5 bg-[#FEF2F2] border-2 border-[#C81E1E] text-[#C81E1E]"
      >
        <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
        <span>Thi nghiêm ngặt · Tối đa {cfg.maxViolations} lỗi</span>
      </span>
    );
  }
  if (cfg.mode === 'MONITORED') {
    return (
      <span
        title="Chế độ Giám sát — Toàn màn hình, Watermark, Chặn copy/paste & Ghi log vi phạm"
        className="inline-flex items-center gap-1 font-mono-num text-[11px] font-extrabold px-2 py-0.5 bg-[#EFF6FF] border-2 border-[#1D4ED8] text-[#1D4ED8]"
      >
        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
        <span>Giám sát</span>
      </span>
    );
  }
  return (
    <span
      title="Chế độ Tự do — Luyện tập không khóa màn hình"
      className="inline-flex items-center gap-1 font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#F4F1EA] border border-[#141414] text-[#4A443B]"
    >
      <Shield className="w-3.5 h-3.5 shrink-0" />
      <span>Tự do</span>
    </span>
  );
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
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});
  const [onlyFlagged, setOnlyFlagged] = useState(false);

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
  const [antiCheatConfig, setAntiCheatConfig] = useState<AntiCheatConfig>(() => ({
    ...ANTI_CHEAT_PRESETS.MONITORED,
  }));
  const [creating, setCreating] = useState(false);
  const [createErr, setCreateErr] = useState<string | null>(null);
  const hasInitializedSelectionRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [assignRes, clsRes, treeRes] = await Promise.all([
          fetchTeacherAssignments(),
          fetchMyClasses(),
          fetchExamTree(),
        ]);
        if (cancelled) return;
        setAssignments(assignRes.assignments);
        setClasses(clsRes.classes);
        setExams(treeRes.exams);
        if (!hasInitializedSelectionRef.current) {
          hasInitializedSelectionRef.current = true;
          if (clsRes.classes[0]) {
            setClassId((prev) => prev || clsRes.classes[0].id);
          }
          if (treeRes.exams[0]) {
            setExamId((prev) => prev || treeRes.exams[0].id);
            setDurationMinutes(treeRes.exams[0].durationMinutes);
          }
        }
      } catch (err) {
        if (cancelled) return;
        setError(err instanceof ApiClientError ? err.message : 'Không thể tải danh sách bài giao.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const openReport = async (assignmentId: string) => {
    setLoadingReport(true);
    setError(null);
    setExpandedRows({});
    setOnlyFlagged(false);
    try {
      const data = await fetchAssignmentReportApi(assignmentId);
      setReport(data);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Không thể tải bảng điểm lớp.');
    } finally {
      setLoadingReport(false);
    }
  };

  const applyAntiCheatPreset = (mode: AntiCheatMode) => {
    const preset = ANTI_CHEAT_PRESETS[mode];
    setAntiCheatConfig((prev) => ({
      ...preset,
      maxViolations:
        mode === 'STRICT'
          ? Math.max(2, Math.min(10, prev.maxViolations || preset.maxViolations))
          : preset.maxViolations,
    }));
  };

  const updateMaxViolations = (next: number) => {
    const clamped = Math.max(2, Math.min(10, Math.round(next || 3)));
    setAntiCheatConfig((prev) => ({ ...prev, maxViolations: clamped }));
  };

  const handleMaxViolationsInputChange = (rawValue: string) => {
    const parsed = Number.parseInt(rawValue, 10);
    if (Number.isNaN(parsed)) return;
    setAntiCheatConfig((prev) => ({
      ...prev,
      maxViolations: Math.max(1, Math.min(10, parsed)),
    }));
  };

  const toggleAntiCheatOption = (
    key: 'requireFullscreen' | 'shuffleOptions' | 'blockCopyPaste' | 'enableWatermark'
  ) => {
    setAntiCheatConfig((prev) => {
      const nextValue = !prev[key];
      const requiresProctoringMode =
        key === 'requireFullscreen' || key === 'blockCopyPaste' || key === 'enableWatermark';
      const nextMode: AntiCheatMode =
        prev.mode === 'RELAXED' && nextValue && requiresProctoringMode
          ? 'MONITORED'
          : prev.mode;
      return {
        ...prev,
        mode: nextMode,
        [key]: nextValue,
      };
    });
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
      const normalizedAntiCheat: AntiCheatConfig = {
        ...antiCheatConfig,
        maxViolations: Math.max(2, Math.min(10, Math.round(antiCheatConfig.maxViolations || 3))),
      };
      const { assignment } = await createAssignmentApi({
        classId,
        examId,
        title: title.trim() || undefined,
        instructions: instructions.trim(),
        durationMinutes,
        dueAt: dueAt ? new Date(dueAt).toISOString() : null,
        maxAttempts,
        showAnswersAfterSubmit,
        antiCheatConfig: normalizedAntiCheat,
      });
      setAssignments((prev) => [assignment, ...prev]);
      setCreateOpen(false);
      setTitle('');
      setInstructions('');
      setDueAt('');
      setAntiCheatConfig({ ...ANTI_CHEAT_PRESETS.MONITORED });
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

  const toggleRowExpanded = (studentId: string) => {
    setExpandedRows((prev) => ({ ...prev, [studentId]: !prev[studentId] }));
  };

  // ==================== GRADEBOOK REPORT VIEW ====================
  if (report) {
    const computedFlaggedCount = report.rows.filter(isRowFlagged).length;
    const flaggedCount =
      typeof report.summary.flaggedCount === 'number'
        ? Math.max(report.summary.flaggedCount, computedFlaggedCount)
        : computedFlaggedCount;
    const visibleRows = onlyFlagged ? report.rows.filter(isRowFlagged) : report.rows;

    return (
      <div className="space-y-5">
        <div className="bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                setReport(null);
                setExpandedRows({});
                setOnlyFlagged(false);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#FFF9ED] border-2 border-[#141414] font-display font-bold text-xs hover:bg-[#FFE566] nb-focus shrink-0"
            >
              <ArrowLeft className="w-4 h-4" /> Danh sách bài giao
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono-num text-[11px] font-bold uppercase text-[#536632]">
                  BẢNG ĐIỂM LỚP · {report.assignment.className}
                </span>
                {renderAssignmentAntiCheatBadge(report.assignment.antiCheatConfig)}
              </div>
              <h2 className="font-display font-black text-xl text-[#141414] mt-0.5 truncate">
                {report.assignment.title}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-2 border-2 font-mono-num text-xs font-extrabold ${
                flaggedCount > 0
                  ? 'bg-[#FEF2F2] border-[#C81E1E] text-[#C81E1E] shadow-[3px_3px_0_#141414]'
                  : 'bg-[#ECFDF5] border-[#15803D] text-[#15803D] shadow-[3px_3px_0_#141414]'
              }`}
            >
              {flaggedCount > 0 ? (
                <ShieldAlert className="w-4 h-4 shrink-0" />
              ) : (
                <ShieldCheck className="w-4 h-4 shrink-0" />
              )}
              <span>
                {flaggedCount > 0
                  ? `${flaggedCount} bài cần xem xét`
                  : '0 bài có cảnh báo'}
              </span>
            </span>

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
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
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
          <button
            type="button"
            onClick={() => flaggedCount > 0 && setOnlyFlagged((prev) => !prev)}
            disabled={flaggedCount === 0}
            className={`text-left p-4 border-2 shadow-[3px_3px_0_#141414] transition-transform nb-focus disabled:cursor-default ${
              flaggedCount > 0
                ? onlyFlagged
                  ? 'bg-[#C81E1E] border-[#141414] text-white'
                  : 'bg-[#FEF2F2] border-[#C81E1E] text-[#C81E1E] hover:translate-x-[1px] hover:translate-y-[1px]'
                : 'bg-[#ECFDF5] border-[#15803D] text-[#15803D]'
            }`}
          >
            <div className="font-mono-num text-[11px] font-bold uppercase flex items-center justify-between gap-1">
              <span>CẦN XEM XÉT</span>
              {flaggedCount > 0 && <Filter className="w-3.5 h-3.5 shrink-0" />}
            </div>
            <div className="font-mono-num font-black text-2xl">
              {flaggedCount}
              <span className="text-xs font-bold ml-1">bài</span>
            </div>
          </button>
        </div>

        {/* Optional quick filter banner when there are flagged submissions */}
        {flaggedCount > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#FFF9ED] border-2 border-[#141414]">
            <div className="flex items-center gap-2 text-xs font-bold text-[#141414]">
              <ShieldAlert className="w-4 h-4 text-[#C81E1E] shrink-0" />
              <span>
                Phát hiện <strong className="text-[#C81E1E]">{flaggedCount} bài cần xem xét</strong> có
                dấu hiệu vi phạm quy chế thi. Nhấn <strong>Nhật ký</strong> ở từng học sinh để xem chi
                tiết từng mốc thời gian.
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setOnlyFlagged(false)}
                className={`px-2.5 py-1 border-2 border-[#141414] font-mono-num text-[11px] font-bold nb-focus ${
                  !onlyFlagged ? 'bg-[#141414] text-[#FFE566]' : 'bg-white text-[#141414] hover:bg-[#FFE566]/40'
                }`}
              >
                Tất cả ({report.rows.length})
              </button>
              <button
                type="button"
                onClick={() => setOnlyFlagged(true)}
                className={`px-2.5 py-1 border-2 border-[#141414] font-mono-num text-[11px] font-bold nb-focus ${
                  onlyFlagged ? 'bg-[#C81E1E] text-white' : 'bg-white text-[#C81E1E] hover:bg-[#FEF2F2]'
                }`}
              >
                Cần xem xét ({flaggedCount})
              </button>
            </div>
          </div>
        )}

        {/* Student Gradebook Table */}
        <div className="bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FFF9ED] border-b-2 border-[#141414] font-mono-num text-xs uppercase text-[#4A443B]">
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Học sinh</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4">Độ tin cậy</th>
                <th className="py-3 px-4">Điểm / 10</th>
                <th className="py-3 px-4">Câu đúng</th>
                <th className="py-3 px-4">Nộp lúc</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-[#E5E0D5] text-sm font-bold">
              {visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-[#4A443B]">
                    {onlyFlagged
                      ? 'Không có bài nộp nào bị cảnh báo vi phạm.'
                      : 'Lớp này chưa có học sinh nào tham gia.'}
                  </td>
                </tr>
              ) : (
                visibleRows.map((row, idx) => {
                  const hasAttempt = row.status !== 'NOT_STARTED';
                  const proctoring = hasAttempt ? normalizeProctoring(row.proctoring) : null;
                  const hasViolations =
                    proctoring !== null &&
                    (proctoring.violationCount > 0 ||
                      proctoring.logs.length > 0 ||
                      proctoring.autoSubmittedByViolation);
                  const isExpanded = Boolean(expandedRows[row.studentId]);

                  return (
                    <React.Fragment key={row.studentId}>
                      <tr className={`hover:bg-[#FFF9ED]/60 ${isExpanded ? 'bg-[#FFF9ED]/80' : ''}`}>
                        <td className="py-3 px-4 font-mono-num text-xs text-[#4A443B]">{idx + 1}</td>
                        <td className="py-3 px-4">
                          <div className="font-display font-extrabold text-[#141414]">{row.fullName}</div>
                          <div className="font-mono-num text-[11px] text-[#4A443B]">{row.email}</div>
                        </td>
                        <td className="py-3 px-4">
                          {row.status === 'GRADED' ? (
                            <span className="font-mono-num text-[11px] px-2 py-0.5 bg-[#ECFDF5] border border-[#15803D] text-[#15803D] whitespace-nowrap">
                              ĐÃ CHẤM
                            </span>
                          ) : row.status === 'SUBMITTED' ? (
                            <span className="font-mono-num text-[11px] px-2 py-0.5 bg-[#FFFBEB] border border-[#9A5B00] text-[#9A5B00] whitespace-nowrap">
                              CHỜ CHẤM TỰ LUẬN
                            </span>
                          ) : row.status === 'IN_PROGRESS' ? (
                            <span className="font-mono-num text-[11px] px-2 py-0.5 bg-[#FFE566] border border-[#141414] whitespace-nowrap">
                              ĐANG LÀM
                            </span>
                          ) : (
                            <span className="font-mono-num text-[11px] px-2 py-0.5 bg-[#F4F1EA] border border-[#D6D1C7] text-[#4A443B] whitespace-nowrap">
                              CHƯA LÀM
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          {!proctoring ? (
                            <span className="font-mono-num text-xs text-[#6B655B]">—</span>
                          ) : (
                            <div className="flex flex-col items-start gap-1.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                {proctoring.trustLevel === 'HIGH' ? (
                                  <span className="inline-flex items-center gap-1 font-mono-num text-[11px] font-extrabold px-2 py-0.5 bg-[#ECFDF5] border-2 border-[#15803D] text-[#15803D] whitespace-nowrap">
                                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                                    <span>Tin cậy cao · {proctoring.violationCount} lỗi</span>
                                  </span>
                                ) : proctoring.trustLevel === 'MEDIUM' ? (
                                  <span className="inline-flex items-center gap-1 font-mono-num text-[11px] font-extrabold px-2 py-0.5 bg-[#FEF3C7] border-2 border-[#B85600] text-[#B85600] whitespace-nowrap">
                                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                                    <span>
                                      Cần chú ý · {proctoring.violationCount} lỗi ({proctoring.totalAwaySeconds}s rời trang)
                                    </span>
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 font-mono-num text-[11px] font-extrabold px-2 py-0.5 bg-[#FEF2F2] border-2 border-[#C81E1E] text-[#C81E1E] whitespace-nowrap">
                                    <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
                                    <span>
                                      Cảnh báo · {proctoring.violationCount} lỗi ({proctoring.totalAwaySeconds}s rời trang)
                                    </span>
                                  </span>
                                )}

                                {proctoring.autoSubmittedByViolation && (
                                  <span className="inline-flex items-center font-mono-num text-[10px] font-black uppercase px-1.5 py-0.5 bg-[#C81E1E] text-white border border-[#141414] whitespace-nowrap">
                                    Tự thu bài
                                  </span>
                                )}
                              </div>

                              {hasViolations && (
                                <button
                                  type="button"
                                  aria-expanded={isExpanded}
                                  onClick={() => toggleRowExpanded(row.studentId)}
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 border border-[#141414] font-mono-num text-[11px] font-bold transition-colors nb-focus ${
                                    isExpanded
                                      ? 'bg-[#141414] text-[#FFE566]'
                                      : 'bg-[#FFF9ED] text-[#141414] hover:bg-[#FFE566]'
                                  }`}
                                >
                                  <History className="w-3 h-3 shrink-0" />
                                  <span>
                                    Nhật ký giám sát ({proctoring.logs.length || proctoring.violationCount})
                                  </span>
                                  {isExpanded ? (
                                    <ChevronUp className="w-3 h-3 shrink-0" />
                                  ) : (
                                    <ChevronDown className="w-3 h-3 shrink-0" />
                                  )}
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="py-3 px-4 font-mono-num text-base font-black text-[#141414]">
                          {row.score10 !== null ? row.score10.toFixed(2) : '—'}
                        </td>
                        <td className="py-3 px-4 font-mono-num text-xs text-[#4A443B]">
                          {row.score10 !== null ? `${row.correctCount}/${row.totalQuestions}` : '—'}
                        </td>
                        <td className="py-3 px-4 font-mono-num text-xs text-[#4A443B] whitespace-nowrap">
                          {row.submittedAt
                            ? new Date(row.submittedAt).toLocaleString('vi-VN', {
                                day: '2-digit',
                                month: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : '—'}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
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

                      {/* Expandable Proctoring Timeline Drawer */}
                      {isExpanded && proctoring && (
                        <tr className="bg-[#FFF9ED]">
                          <td colSpan={8} className="p-0">
                            <div
                              className={`px-5 py-4 border-y-2 border-[#141414] border-l-[6px] ${
                                proctoring.trustLevel === 'LOW'
                                  ? 'border-l-[#C81E1E]'
                                  : 'border-l-[#B85600]'
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b-2 border-dashed border-[#D6D1C7]">
                                <div className="flex items-center gap-2">
                                  <History className="w-4 h-4 text-[#141414]" />
                                  <span className="font-display font-black text-xs uppercase text-[#141414]">
                                    Nhật ký giám sát (Timeline vi phạm) · {row.fullName}
                                  </span>
                                </div>
                                <div className="flex flex-wrap items-center gap-2 font-mono-num text-[11px] font-bold">
                                  <span className="px-2 py-0.5 bg-white border border-[#141414]">
                                    Tổng lỗi: {proctoring.violationCount}
                                  </span>
                                  <span className="px-2 py-0.5 bg-white border border-[#141414]">
                                    Tổng rời trang: {proctoring.totalAwaySeconds}s
                                  </span>
                                  {proctoring.autoSubmittedByViolation && (
                                    <span className="px-2 py-0.5 bg-[#C81E1E] text-white border border-[#141414]">
                                      Hệ thống đã tự động thu bài
                                    </span>
                                  )}
                                </div>
                              </div>

                              {proctoring.logs.length === 0 ? (
                                <p className="text-xs font-semibold text-[#4A443B]">
                                  Đã ghi nhận {proctoring.violationCount} vi phạm (không có chi tiết từng mốc).
                                </p>
                              ) : (
                                <ol className="space-y-2">
                                  {proctoring.logs.map((entry, logIdx) => {
                                    const meta = VIOLATION_META[entry.type] ?? {
                                      label: PROCTORING_VIOLATION_LABELS[entry.type] ?? entry.type,
                                      badgeClass: 'bg-[#F4F1EA] border-[#141414] text-[#141414]',
                                    };
                                    return (
                                      <li
                                        key={`${entry.timestamp}-${entry.type}-${logIdx}`}
                                        className="flex flex-wrap items-center gap-2 sm:gap-3 bg-white border-2 border-[#141414] px-3 py-2 text-xs shadow-[2px_2px_0_#141414]"
                                      >
                                        <span className="font-mono-num text-[11px] font-black text-[#6B655B] w-6 shrink-0">
                                          #{logIdx + 1}
                                        </span>
                                        <span className="inline-flex items-center gap-1 font-mono-num text-[11px] font-bold text-[#4A443B] shrink-0">
                                          <Clock className="w-3 h-3" />
                                          {formatLogTimestamp(entry.timestamp)}
                                        </span>
                                        <span
                                          className={`font-mono-num text-[11px] font-extrabold px-2 py-0.5 border ${meta.badgeClass}`}
                                        >
                                          {meta.label}
                                        </span>
                                        {typeof entry.durationSeconds === 'number' &&
                                          entry.durationSeconds > 0 && (
                                            <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#FEF3C7] border border-[#B85600] text-[#B85600]">
                                              Rời {Math.round(entry.durationSeconds)}s
                                            </span>
                                          )}
                                        {typeof entry.questionId === 'number' && (
                                          <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#EFF6FF] border border-[#1D4ED8] text-[#1D4ED8]">
                                            Câu #{entry.questionId}
                                          </span>
                                        )}
                                        {entry.message &&
                                          entry.message.trim().toLowerCase() !==
                                            meta.label.trim().toLowerCase() && (
                                            <span className="text-xs font-semibold text-[#1F1D1A]">
                                              {entry.message}
                                            </span>
                                          )}
                                      </li>
                                    );
                                  })}
                                </ol>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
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
            setAntiCheatConfig({ ...ANTI_CHEAT_PRESETS.MONITORED });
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
                  {renderAssignmentAntiCheatBadge(a.antiCheatConfig)}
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
            aria-labelledby="create-assignment-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[92vh] flex flex-col bg-white border-[3px] border-[#141414] shadow-[8px_8px_0_#141414] overflow-hidden"
          >
            <div className="px-6 py-4 bg-[#FFE566] border-b-[3px] border-[#141414] flex items-center justify-between shrink-0">
              <h2
                id="create-assignment-modal-title"
                className="font-display font-black text-lg text-[#141414]"
              >
                Giao bài tập cho Lớp
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="Đóng"
                className="w-9 h-9 bg-white border-2 border-[#141414] flex items-center justify-center hover:bg-[#FFF9ED] nb-focus"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAssignment} className="flex flex-col flex-1 min-h-0">
              <div className="p-6 space-y-4 overflow-y-auto flex-1">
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

                    {/* ==================== 3-TIER ANTI-CHEAT SECTION ==================== */}
                    <div className="bg-[#FFF9ED] border-[3px] border-[#141414] shadow-[4px_4px_0_#141414] p-4 space-y-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 font-display font-black text-xs uppercase text-[#141414]">
                          <ShieldCheck className="w-4 h-4 text-[#536632]" />
                          <span>Chế độ chống gian lận (3 tầng)</span>
                        </div>
                        {renderAssignmentAntiCheatBadge(antiCheatConfig)}
                      </div>

                      {/* 3 Preset Cards */}
                      <div
                        role="radiogroup"
                        aria-label="Chế độ chống gian lận"
                        className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
                      >
                        {ANTI_CHEAT_PRESET_CARDS.map((preset) => {
                          const selected = antiCheatConfig.mode === preset.mode;
                          const activeStyles =
                            preset.mode === 'STRICT'
                              ? 'bg-[#FEF2F2] border-[3px] border-[#C81E1E] shadow-[3px_3px_0_#141414]'
                              : preset.mode === 'MONITORED'
                                ? 'bg-[#EFF6FF] border-[3px] border-[#1D4ED8] shadow-[3px_3px_0_#141414]'
                                : 'bg-[#F4F1EA] border-[3px] border-[#141414] shadow-[3px_3px_0_#141414]';

                          const IconComp =
                            preset.mode === 'STRICT'
                              ? ShieldAlert
                              : preset.mode === 'MONITORED'
                                ? ShieldCheck
                                : ShieldOff;

                          const iconColor =
                            preset.mode === 'STRICT'
                              ? 'text-[#C81E1E]'
                              : preset.mode === 'MONITORED'
                                ? 'text-[#1D4ED8]'
                                : 'text-[#4A443B]';

                          return (
                            <button
                              key={preset.mode}
                              type="button"
                              role="radio"
                              aria-checked={selected}
                              onClick={() => applyAntiCheatPreset(preset.mode)}
                              className={`text-left p-3 transition-transform nb-focus flex flex-col justify-between gap-2 ${
                                selected
                                  ? activeStyles
                                  : 'bg-white border-2 border-[#141414] hover:bg-[#FFF9E3]'
                              }`}
                            >
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between gap-1">
                                  <IconComp className={`w-4 h-4 shrink-0 ${iconColor}`} />
                                  {preset.badge ? (
                                    <span className="font-mono-num text-[10px] font-black uppercase px-1.5 py-0.5 bg-[#FFE566] border border-[#141414] text-[#141414]">
                                      {preset.badge}
                                    </span>
                                  ) : selected ? (
                                    <span className="w-4 h-4 bg-[#141414] text-[#FFE566] flex items-center justify-center">
                                      <Check className="w-3 h-3" />
                                    </span>
                                  ) : null}
                                </div>
                                <div className="font-display font-black text-xs text-[#141414] leading-snug">
                                  {preset.title}
                                </div>
                                <p className="text-[11px] font-semibold text-[#4A443B] leading-relaxed">
                                  {preset.description}
                                </p>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Strict Mode Max Violations Stepper */}
                      {antiCheatConfig.mode === 'STRICT' && (
                        <div className="bg-[#FEF2F2] border-2 border-[#C81E1E] shadow-[3px_3px_0_#141414] p-3 flex flex-wrap items-center justify-between gap-3">
                          <div className="space-y-0.5">
                            <div className="font-display font-black text-xs text-[#C81E1E] flex items-center gap-1.5">
                              <ShieldAlert className="w-4 h-4 shrink-0" />
                              <span>Số lỗi tối đa trước khi tự động thu bài</span>
                            </div>
                            <p className="text-[11px] font-bold text-[#4A443B]">
                              Vượt mốc <strong>{antiCheatConfig.maxViolations} lỗi</strong> (thoát
                              toàn màn hình, chuyển tab, dán văn bản...) → hệ thống tự chấm &amp; thu
                              bài ngay.
                            </p>
                          </div>

                          <div className="inline-flex items-center bg-white border-2 border-[#141414] shrink-0">
                            <button
                              type="button"
                              aria-label="Giảm số lỗi tối đa"
                              disabled={antiCheatConfig.maxViolations <= 2}
                              onClick={() => updateMaxViolations(antiCheatConfig.maxViolations - 1)}
                              className="w-8 h-8 flex items-center justify-center border-r-2 border-[#141414] hover:bg-[#FFE566] disabled:opacity-40 nb-focus"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <input
                              type="number"
                              min={2}
                              max={10}
                              aria-label="Số lần vi phạm tối đa"
                              value={antiCheatConfig.maxViolations}
                              onChange={(e) => handleMaxViolationsInputChange(e.target.value)}
                              onBlur={() => updateMaxViolations(antiCheatConfig.maxViolations)}
                              className="w-12 h-8 text-center font-mono-num text-sm font-black text-[#C81E1E] focus:outline-none"
                            />
                            <button
                              type="button"
                              aria-label="Tăng số lỗi tối đa"
                              disabled={antiCheatConfig.maxViolations >= 10}
                              onClick={() => updateMaxViolations(antiCheatConfig.maxViolations + 1)}
                              className="w-8 h-8 flex items-center justify-center border-l-2 border-[#141414] hover:bg-[#FFE566] disabled:opacity-40 nb-focus"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Customizable Toggle Pills */}
                      <div className="space-y-2 pt-1">
                        <div className="font-mono-num text-[11px] font-bold uppercase text-[#4A443B]">
                          Tùy chỉnh lớp bảo vệ
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {(
                            [
                              {
                                key: 'requireFullscreen',
                                label: 'Toàn màn hình',
                                icon: Maximize2,
                              },
                              {
                                key: 'shuffleOptions',
                                label: 'Đảo đáp án A/B/C/D',
                                icon: Shuffle,
                              },
                              {
                                key: 'blockCopyPaste',
                                label: 'Chặn Copy/Paste',
                                icon: Ban,
                              },
                              {
                                key: 'enableWatermark',
                                label: 'Watermark danh tính',
                                icon: Fingerprint,
                              },
                            ] as const
                          ).map(({ key, label, icon: PillIcon }) => {
                            const active = antiCheatConfig[key];
                            return (
                              <button
                                key={key}
                                type="button"
                                role="switch"
                                aria-checked={active}
                                onClick={() => toggleAntiCheatOption(key)}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 border-2 border-[#141414] font-display font-extrabold text-xs transition-all nb-focus ${
                                  active
                                    ? 'bg-[#141414] text-[#FFE566] shadow-[2px_2px_0_#536632]'
                                    : 'bg-white text-[#4A443B] hover:bg-[#F4F1EA]'
                                }`}
                              >
                                <PillIcon className="w-3.5 h-3.5 shrink-0" />
                                <span>{label}</span>
                                <span
                                  className={`ml-0.5 inline-flex items-center justify-center w-4 h-4 border ${
                                    active
                                      ? 'bg-[#FFE566] border-[#FFE566] text-[#141414]'
                                      : 'bg-white border-[#141414]/40 text-transparent'
                                  }`}
                                >
                                  <Check className="w-3 h-3" />
                                </span>
                              </button>
                            );
                          })}
                        </div>
                        {antiCheatConfig.mode === 'RELAXED' && (
                          <p className="text-[11px] font-semibold text-[#4A443B]">
                            Chế độ <strong>Tự do</strong> chỉ áp dụng Đảo đáp án — bật Toàn màn
                            hình, Chặn Copy/Paste hoặc Watermark sẽ tự động chuyển sang chế độ{' '}
                            <strong>Giám sát</strong>.
                          </p>
                        )}
                      </div>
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
              </div>

              <div className="px-6 py-4 bg-[#FFF9ED] border-t-[3px] border-[#141414] flex justify-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 bg-white border-2 border-[#141414] font-display font-bold text-sm hover:bg-[#F4F1EA] nb-focus"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={creating || classes.length === 0 || exams.length === 0}
                  className="inline-flex items-center gap-2 px-5 py-2 bg-[#536632] text-white nb-btn nb-focus font-display font-extrabold text-sm disabled:opacity-50"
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
