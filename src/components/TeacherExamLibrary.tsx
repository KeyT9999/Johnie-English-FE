import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Edit3,
  Eye,
  EyeOff,
  FileText,
  FolderPlus,
  Layers,
  Loader2,
  Play,
  Plus,
  Save,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  GRADE_LEVELS,
  type ExamDetailDto,
  type ExamQuestion,
  type ExamSection,
  type ExamStatus,
  type ExamSummaryDto,
  type GradeGroupCode,
  type GradeLevelCode,
  type OptionId,
  type QuestionType,
  type SkillCategory,
  type UnitDto,
} from '../types/exam';
import {
  ApiClientError,
  createExamApi,
  createUnitApi,
  deleteExamApi,
  deleteUnitApi,
  fetchExamByIdApi,
  fetchExamTree,
  importExamFileApi,
  updateExamApi,
} from '../services/api';

interface TeacherExamLibraryProps {
  onPlayExamId: (examId: string) => void;
}

const GROUP_META: { code: GradeGroupCode; label: string; badgeBg: string; badgeText: string }[] = [
  { code: 'TIEU_HOC', label: 'Tiểu học (Lớp 1 – 5)', badgeBg: '#FFE566', badgeText: '#141414' },
  { code: 'THCS', label: 'THCS (Lớp 6 – 9)', badgeBg: '#8CE0C0', badgeText: '#141414' },
  { code: 'THPT', label: 'THPT (Lớp 10 – 12)', badgeBg: '#4FADEA', badgeText: '#141414' },
  { code: 'CHUNG_CHI', label: 'Cambridge & IELTS', badgeBg: '#F7A4B6', badgeText: '#141414' },
];

const SECTION_ACCENTS = [
  { hex: '#2F63E0', text: '#FFFFFF' },
  { hex: '#118259', text: '#FFFFFF' },
  { hex: '#FBBD2E', text: '#141414' },
  { hex: '#D13D22', text: '#FFFFFF' },
  { hex: '#7B3FD1', text: '#FFFFFF' },
  { hex: '#1D2355', text: '#FFFFFF' },
];

const SKILL_OPTIONS: { value: SkillCategory; label: string }[] = [
  { value: 'VOCAB_GRAMMAR', label: 'Vocab & Grammar' },
  { value: 'READING', label: 'Reading' },
  { value: 'LISTENING', label: 'Listening' },
  { value: 'WRITING', label: 'Writing' },
  { value: 'SPEAKING', label: 'Speaking' },
];

function makeDefaultQuestion(id: number, sectionCode: string): ExamQuestion {
  return {
    id,
    sectionId: sectionCode,
    type: 'MULTIPLE_CHOICE',
    skill: 'VOCAB_GRAMMAR',
    tag: 'Vocabulary',
    prompt: '',
    options: [
      { id: 'A', text: '' },
      { id: 'B', text: '' },
      { id: 'C', text: '' },
      { id: 'D', text: '' },
    ],
    correctOptionId: 'A',
    explanation: '',
    points: 1,
    verified: true,
  };
}

function makeDefaultSection(index: number): ExamSection {
  const code = String.fromCharCode(65 + index);
  const accent = SECTION_ACCENTS[index % SECTION_ACCENTS.length];
  return {
    id: code,
    code,
    shortTitle: `Phần ${code}`,
    title: `Section ${code} · Multiple Choice`,
    instruction: 'Mark the letter A, B, C, or D to indicate the correct answer to each question.',
    accentHex: accent.hex,
    accentTextHex: accent.text,
    questionIds: [],
  };
}

interface BuilderDraft {
  editingExamId: string | null;
  gradeCode: GradeLevelCode;
  unitId: string;
  title: string;
  subtitle: string;
  sourceFile?: string;
  durationMinutes: number;
  status: ExamStatus;
  sections: ExamSection[];
  questions: ExamQuestion[];
}

const QUESTION_TYPE_OPTIONS: { value: QuestionType; label: string }[] = [
  { value: 'MULTIPLE_CHOICE', label: 'Trắc nghiệm (1 đáp án)' },
  { value: 'MULTIPLE_SELECT', label: 'Chọn nhiều đáp án' },
  { value: 'TRUE_FALSE', label: 'Đúng / Sai (True/False)' },
  { value: 'FILL_IN_BLANK', label: 'Điền từ (Tự chấm)' },
  { value: 'ESSAY_WRITING', label: 'Viết luận (GV chấm tay)' },
];

export const TeacherExamLibrary: React.FC<TeacherExamLibraryProps> = ({ onPlayExamId }) => {
  const [units, setUnits] = useState<UnitDto[]>([]);
  const [exams, setExams] = useState<ExamSummaryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Selected Grade & Unit in 3-tier hierarchy
  const [selectedGrade, setSelectedGrade] = useState<GradeLevelCode>('LOP_11');

  // Create Unit Modal
  const [unitModalOpen, setUnitModalOpen] = useState(false);
  const [unitNumberInput, setUnitNumberInput] = useState<string>('');
  const [unitTitleInput, setUnitTitleInput] = useState('');
  const [unitDescInput, setUnitDescInput] = useState('');
  const [savingUnit, setSavingUnit] = useState(false);
  const [unitError, setUnitError] = useState<string | null>(null);

  // Visual Exam Builder state (null = browse tree, non-null = create/edit exam)
  const [builder, setBuilder] = useState<BuilderDraft | null>(null);
  const [activeBuilderSec, setActiveBuilderSec] = useState<string>('A');
  const [savingExam, setSavingExam] = useState(false);
  const [importingFile, setImportingFile] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [builderError, setBuilderError] = useState<string | null>(null);
  const [builderSavedMsg, setBuilderSavedMsg] = useState<string | null>(null);
  const examFileInputRef = React.useRef<HTMLInputElement | null>(null);

  const loadTree = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchExamTree();
      setUnits(data.units);
      setExams(data.exams);
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : 'Không thể tải kho đề từ MongoDB.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTree();
  }, [loadTree]);

  // Derived counts per Grade
  const countsByGrade = useMemo(() => {
    const map = new Map<GradeLevelCode, { units: number; exams: number }>();
    GRADE_LEVELS.forEach((g) => map.set(g.code, { units: 0, exams: 0 }));
    units.forEach((u) => {
      const entry = map.get(u.gradeCode);
      if (entry) entry.units += 1;
    });
    exams.forEach((ex) => {
      const entry = map.get(ex.gradeCode);
      if (entry) entry.exams += 1;
    });
    return map;
  }, [units, exams]);

  const gradeMeta = GRADE_LEVELS.find((g) => g.code === selectedGrade) ?? GRADE_LEVELS[10];

  const unitsInGrade = useMemo(
    () =>
      units
        .filter((u) => u.gradeCode === selectedGrade)
        .sort((a, b) => a.unitNumber - b.unitNumber),
    [units, selectedGrade]
  );

  const examsByUnit = useMemo(() => {
    const map = new Map<string, ExamSummaryDto[]>();
    exams.forEach((ex) => {
      const list = map.get(ex.unitId) ?? [];
      list.push(ex);
      map.set(ex.unitId, list);
    });
    return map;
  }, [exams]);

  const openAddUnitModal = () => {
    const nextNum =
      unitsInGrade.length > 0
        ? Math.max(...unitsInGrade.map((u) => u.unitNumber)) + 1
        : 1;
    setUnitNumberInput(String(nextNum));
    setUnitTitleInput('');
    setUnitDescInput('');
    setUnitError(null);
    setUnitModalOpen(true);
  };

  const handleCreateUnit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!unitTitleInput.trim()) {
      setUnitError('Vui lòng nhập tên Unit.');
      return;
    }
    setSavingUnit(true);
    setUnitError(null);
    try {
      const { unit } = await createUnitApi({
        gradeCode: selectedGrade,
        unitNumber: unitNumberInput ? Number(unitNumberInput) : undefined,
        title: unitTitleInput.trim(),
        description: unitDescInput.trim(),
      });
      setUnits((prev) => [...prev, unit]);
      setUnitModalOpen(false);
    } catch (err) {
      setUnitError(err instanceof ApiClientError ? err.message : 'Không thể tạo Unit mới.');
    } finally {
      setSavingUnit(false);
    }
  };

  const handleDeleteUnit = async (unit: UnitDto) => {
    const confirmed = window.confirm(
      `Xóa "Unit ${unit.unitNumber}: ${unit.title}"? Toàn bộ ${unit.examCount} đề nằm trong Unit này cũng sẽ bị xóa khỏi MongoDB.`
    );
    if (!confirmed) return;

    setBusyId(`del-unit-${unit.id}`);
    try {
      await deleteUnitApi(unit.id);
      setUnits((prev) => prev.filter((u) => u.id !== unit.id));
      setExams((prev) => prev.filter((ex) => ex.unitId !== unit.id));
    } finally {
      setBusyId(null);
    }
  };

  const openCreateExamBuilder = (unitId?: string) => {
    const targetUnitId = unitId ?? unitsInGrade[0]?.id ?? '';
    if (!targetUnitId) {
      openAddUnitModal();
      return;
    }
    const secA = makeDefaultSection(0);
    const q1 = makeDefaultQuestion(1, secA.code);
    setBuilder({
      editingExamId: null,
      gradeCode: selectedGrade,
      unitId: targetUnitId,
      title: '',
      subtitle: '',
      durationMinutes: 45,
      status: 'PUBLISHED',
      sections: [{ ...secA, questionIds: [1] }],
      questions: [q1],
    });
    setActiveBuilderSec(secA.code);
    setBuilderError(null);
    setBuilderSavedMsg(null);
  };

  const openEditExamBuilder = async (examId: string) => {
    setBusyId(`edit-${examId}`);
    setError(null);
    try {
      const { exam } = await fetchExamByIdApi(examId);
      setBuilder({
        editingExamId: exam.id,
        gradeCode: exam.gradeCode,
        unitId: exam.unitId,
        title: exam.title,
        subtitle: exam.subtitle,
        durationMinutes: exam.durationMinutes,
        status: exam.status,
        sections: exam.sections,
        questions: exam.questions,
      });
      setActiveBuilderSec(exam.sections[0]?.code ?? 'A');
      setBuilderError(null);
      setBuilderSavedMsg(null);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Không thể tải chi tiết đề.');
    } finally {
      setBusyId(null);
    }
  };

  const handlePlayExamSummary = (examId: string) => {
    onPlayExamId(examId);
  };

  const handleToggleExamStatus = async (ex: ExamSummaryDto) => {
    const nextStatus: ExamStatus = ex.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    setBusyId(`status-${ex.id}`);
    try {
      await updateExamApi(ex.id, { status: nextStatus });
      setExams((prev) =>
        prev.map((item) => (item.id === ex.id ? { ...item, status: nextStatus } : item))
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteExam = async (ex: ExamSummaryDto) => {
    const confirmed = window.confirm(`Xóa vĩnh viễn đề "${ex.title}" khỏi MongoDB?`);
    if (!confirmed) return;

    setBusyId(`del-exam-${ex.id}`);
    try {
      await deleteExamApi(ex.id);
      setExams((prev) => prev.filter((item) => item.id !== ex.id));
      setUnits((prev) =>
        prev.map((u) =>
          u.id === ex.unitId ? { ...u, examCount: Math.max(0, u.examCount - 1) } : u
        )
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleAutoFillFromFile = async (file: File | undefined) => {
    if (!file || !builder) return;
    setImportingFile(true);
    setBuilderError(null);
    setBuilderSavedMsg(null);
    try {
      const { draft } = await importExamFileApi(file);
      setBuilder((prev) =>
        prev
          ? {
              ...prev,
              title: draft.title || prev.title,
              subtitle: draft.subtitle || prev.subtitle,
              sourceFile: draft.sourceFile,
              durationMinutes: draft.durationMinutes || prev.durationMinutes,
              sections: draft.sections,
              questions: draft.questions,
            }
          : prev
      );
      setActiveBuilderSec(draft.sections[0]?.code ?? 'A');
      setBuilderSavedMsg(draft.parserNote);
    } catch (err) {
      setBuilderError(
        err instanceof ApiClientError
          ? err.message
          : 'Không thể đọc và tách nội dung từ file vừa chọn.'
      );
    } finally {
      setImportingFile(false);
    }
  };

  // ==================== VISUAL EXAM BUILDER HANDLERS ====================

  const addSectionToBuilder = () => {
    if (!builder) return;
    const nextSec = makeDefaultSection(builder.sections.length);
    const nextQId = builder.questions.length + 1;
    const newQ = makeDefaultQuestion(nextQId, nextSec.code);
    setBuilder({
      ...builder,
      sections: [...builder.sections, { ...nextSec, questionIds: [nextQId] }],
      questions: [...builder.questions, newQ],
    });
    setActiveBuilderSec(nextSec.code);
  };

  const removeSectionFromBuilder = (secCode: string) => {
    if (!builder || builder.sections.length <= 1) return;
    const confirmed = window.confirm(
      `Xóa Phần ${secCode} và toàn bộ câu hỏi trong phần này?`
    );
    if (!confirmed) return;

    const remainingSecs = builder.sections.filter((s) => s.code !== secCode);
    const remainingQs = builder.questions
      .filter((q) => q.sectionId !== secCode)
      .map((q, idx) => ({ ...q, id: idx + 1 }));

    const syncedSecs = remainingSecs.map((sec) => ({
      ...sec,
      questionIds: remainingQs.filter((q) => q.sectionId === sec.code).map((q) => q.id),
    }));

    setBuilder({
      ...builder,
      sections: syncedSecs,
      questions: remainingQs,
    });
    setActiveBuilderSec(syncedSecs[0]?.code ?? 'A');
  };

  const updateBuilderSection = (secCode: string, patch: Partial<ExamSection>) => {
    if (!builder) return;
    setBuilder({
      ...builder,
      sections: builder.sections.map((s) => (s.code === secCode ? { ...s, ...patch } : s)),
    });
  };

  const addQuestionToActiveSection = () => {
    if (!builder) return;
    const nextId = builder.questions.length + 1;
    const newQ = makeDefaultQuestion(nextId, activeBuilderSec);
    const nextQuestions = [...builder.questions, newQ];
    const nextSections = builder.sections.map((s) =>
      s.code === activeBuilderSec
        ? { ...s, questionIds: nextQuestions.filter((q) => q.sectionId === s.code).map((q) => q.id) }
        : s
    );
    setBuilder({ ...builder, sections: nextSections, questions: nextQuestions });
  };

  const updateBuilderQuestion = (qIndex: number, patch: Partial<ExamQuestion>) => {
    if (!builder) return;
    const next = builder.questions.map((q, idx) => (idx === qIndex ? { ...q, ...patch } : q));
    setBuilder({ ...builder, questions: next });
  };

  const updateBuilderOptionText = (qIndex: number, optId: OptionId, text: string) => {
    if (!builder) return;
    const next = builder.questions.map((q, idx) => {
      if (idx !== qIndex) return q;
      return {
        ...q,
        options: q.options.map((o) => (o.id === optId ? { ...o, text } : o)),
      };
    });
    setBuilder({ ...builder, questions: next });
  };

  const removeBuilderQuestion = (qIndex: number) => {
    if (!builder || builder.questions.length <= 1) return;
    const nextQuestions = builder.questions
      .filter((_, idx) => idx !== qIndex)
      .map((q, idx) => ({ ...q, id: idx + 1 }));
    const nextSections = builder.sections.map((s) => ({
      ...s,
      questionIds: nextQuestions.filter((q) => q.sectionId === s.code).map((q) => q.id),
    }));
    setBuilder({ ...builder, sections: nextSections, questions: nextQuestions });
  };

  const saveBuilderExam = async (andPlay = false) => {
    if (!builder) return;
    setBuilderError(null);
    setBuilderSavedMsg(null);

    if (!builder.title.trim()) {
      setBuilderError('Vui lòng nhập tên đề thi.');
      return;
    }
    if (!builder.unitId) {
      setBuilderError('Vui lòng chọn Unit cho đề thi.');
      return;
    }
    for (let i = 0; i < builder.questions.length; i++) {
      const q = builder.questions[i];
      if (!q.prompt.trim()) {
        setBuilderError(`Câu ${i + 1} (Phần ${q.sectionId}) đang để trống nội dung câu hỏi.`);
        setActiveBuilderSec(q.sectionId);
        return;
      }
      if (q.type === 'FILL_IN_BLANK') {
        if (!q.acceptedAnswers || q.acceptedAnswers.filter((a) => a.trim()).length === 0) {
          setBuilderError(`Câu ${i + 1} (Điền từ) cần ít nhất 1 đáp án đúng.`);
          setActiveBuilderSec(q.sectionId);
          return;
        }
      } else if (q.type !== 'ESSAY_WRITING') {
        if (q.options.length < 2 || q.options.some((o) => !o.text.trim())) {
          setBuilderError(`Câu ${i + 1} (Phần ${q.sectionId}) chưa điền đủ các phương án trả lời.`);
          setActiveBuilderSec(q.sectionId);
          return;
        }
      }
    }

    setSavingExam(true);
    try {
      const targetUnit = units.find((u) => u.id === builder.unitId);
      const resolvedGrade = targetUnit?.gradeCode ?? builder.gradeCode;

      let savedDetail: ExamDetailDto;
      if (builder.editingExamId) {
        const res = await updateExamApi(builder.editingExamId, {
          unitId: builder.unitId,
          title: builder.title.trim(),
          subtitle: builder.subtitle.trim(),
          durationMinutes: builder.durationMinutes,
          status: builder.status,
          sections: builder.sections,
          questions: builder.questions,
        });
        savedDetail = res.exam;
      } else {
        const res = await createExamApi({
          gradeCode: resolvedGrade,
          unitId: builder.unitId,
          title: builder.title.trim(),
          subtitle: builder.subtitle.trim(),
          sourceFile: builder.sourceFile,
          durationMinutes: builder.durationMinutes,
          status: builder.status,
          sections: builder.sections,
          questions: builder.questions,
        });
        savedDetail = res.exam;
      }

      await loadTree();
      setSelectedGrade(savedDetail.gradeCode);

      if (andPlay) {
        setBuilder(null);
        onPlayExamId(savedDetail.id);
        return;
      }

      setBuilder({
        editingExamId: savedDetail.id,
        gradeCode: savedDetail.gradeCode,
        unitId: savedDetail.unitId,
        title: savedDetail.title,
        subtitle: savedDetail.subtitle,
        durationMinutes: savedDetail.durationMinutes,
        status: savedDetail.status,
        sections: savedDetail.sections,
        questions: savedDetail.questions,
      });
      setBuilderSavedMsg(`Đã lưu đề "${savedDetail.title}" (${savedDetail.questions.length} câu) lên MongoDB!`);
    } catch (err) {
      setBuilderError(err instanceof ApiClientError ? err.message : 'Không thể lưu đề lên MongoDB.');
    } finally {
      setSavingExam(false);
    }
  };

  // ==================== RENDER VISUAL EXAM BUILDER ====================
  if (builder) {
    const activeSecObj =
      builder.sections.find((s) => s.code === activeBuilderSec) ?? builder.sections[0];
    const secQuestionsWithIdx = builder.questions
      .map((q, idx) => ({ q, idx }))
      .filter(({ q }) => q.sectionId === activeSecObj.code);
    const hasPassage = Boolean(activeSecObj.passage);

    return (
      <div className="space-y-5">
        {/* Builder Top Bar */}
        <div className="bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setBuilder(null)}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#FFF9ED] border-2 border-[#141414] font-display font-bold text-xs hover:bg-[#FFE566] nb-focus"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Quay lại cây đề</span>
            </button>
            <div>
              <div className="font-mono-num text-[11px] font-bold uppercase text-[#536632]">
                {builder.editingExamId ? 'CHỈNH SỬA ĐỀ TRONG MONGODB' : 'TẠO ĐỀ MỚI'}
              </div>
              <h2 className="font-display font-black text-xl text-[#141414]">
                {builder.title.trim() || 'Đề thi chưa đặt tên'}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={savingExam}
              onClick={() => saveBuilderExam(false)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#536632] text-white nb-btn nb-focus font-display font-extrabold text-sm"
            >
              {savingExam ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Lưu lên MongoDB</span>
            </button>
            <button
              type="button"
              disabled={savingExam}
              onClick={() => saveBuilderExam(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#141414] text-white nb-btn nb-focus font-display font-extrabold text-sm"
            >
              <Play className="w-4 h-4 text-[#FFE566]" />
              <span>Lưu & Làm thử ngay</span>
            </button>
          </div>
        </div>

        {builderError && (
          <div
            role="alert"
            className="p-3.5 bg-[#FEF2F2] border-2 border-[#C81E1E] text-[#C81E1E] text-sm font-bold flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{builderError}</span>
          </div>
        )}

        {builderSavedMsg && (
          <div
            aria-live="polite"
            className="p-3.5 bg-[#ECFDF5] border-2 border-[#15803D] text-[#15803D] text-sm font-bold flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{builderSavedMsg}</span>
          </div>
        )}

        {/* Auto-Fill Exam From File Dropzone (PDF, Word DOCX/DOC, TXT, MD, RTF) */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDraggingFile(true);
          }}
          onDragLeave={() => setIsDraggingFile(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDraggingFile(false);
            const dropped = e.dataTransfer.files?.[0];
            if (dropped) void handleAutoFillFromFile(dropped);
          }}
          className={`border-[3px] border-dashed border-[#141414] p-5 transition-colors ${
            isDraggingFile
              ? 'bg-[#FFE566] shadow-[5px_5px_0_#141414]'
              : 'bg-white shadow-[5px_5px_0_#141414]'
          }`}
        >
          <input
            ref={examFileInputRef}
            type="file"
            accept=".pdf,.docx,.doc,.txt,.md,.rtf,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword,text/plain"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = '';
              if (file) void handleAutoFillFromFile(file);
            }}
            className="hidden"
          />

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 shrink-0 bg-[#FFE566] border-2 border-[#141414] shadow-[3px_3px_0_#141414] flex items-center justify-center">
                {importingFile ? (
                  <Loader2 className="w-6 h-6 animate-spin text-[#141414]" />
                ) : (
                  <UploadCloud className="w-6 h-6 text-[#141414]" />
                )}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 font-mono-num text-[11px] font-black uppercase px-2 py-0.5 bg-[#141414] text-[#FFE566]">
                    <Sparkles className="w-3 h-3" />
                    TỰ ĐỘNG ĐIỀN ĐỀ TỪ FILE
                  </span>
                  <span className="font-mono-num text-[11px] font-bold text-[#4A443B]">
                    PDF · DOCX · DOC · TXT · MD (≤ 15MB)
                  </span>
                </div>
                <p className="text-sm font-bold text-[#141414]">
                  {importingFile
                    ? 'AI đang đọc file, suy luận đáp án đúng & tự động điền toàn bộ đề bài (thường mất 5–20 giây)...'
                    : 'Kéo thả hoặc chọn file đề thi bất kỳ — AI tự đọc, phân dạng câu hỏi, giải đáp án và điền sẵn bên dưới.'}
                </p>
                {builder.sourceFile && !importingFile && (
                  <p className="text-xs font-mono-num font-bold text-[#15803D]">
                    File đã nạp: {builder.sourceFile} ({builder.sections.length} phần ·{' '}
                    {builder.questions.length} câu)
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={importingFile}
              onClick={() => examFileInputRef.current?.click()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#141414] text-white nb-btn nb-focus font-display font-extrabold text-xs uppercase shrink-0 disabled:opacity-60"
            >
              {importingFile ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#FFE566]" />
              ) : (
                <UploadCloud className="w-4 h-4 text-[#FFE566]" />
              )}
              <span>{importingFile ? 'Đang đọc file...' : 'Chọn file PDF / Word'}</span>
            </button>
          </div>
        </div>

        {/* Exam Metadata Card */}
        <div className="bg-[#FFF9E3] border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-5 grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-5">
            <label
              htmlFor="exam-title"
              className="block font-display font-extrabold text-xs uppercase text-[#141414] mb-1"
            >
              Tên đề thi *
            </label>
            <input
              id="exam-title"
              type="text"
              value={builder.title}
              onChange={(e) => setBuilder({ ...builder, title: e.target.value })}
              placeholder="Ví dụ: Đề kiểm tra 15 phút - Unit 4 (Số 01)"
              className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-sm font-bold text-[#141414] placeholder:text-[#6B655B] nb-focus"
            />
          </div>

          <div className="md:col-span-4">
            <label
              htmlFor="exam-unit"
              className="block font-display font-extrabold text-xs uppercase text-[#141414] mb-1"
            >
              Thuộc Lớp → Unit *
            </label>
            <select
              id="exam-unit"
              value={builder.unitId}
              onChange={(e) => {
                const u = units.find((item) => item.id === e.target.value);
                setBuilder({
                  ...builder,
                  unitId: e.target.value,
                  gradeCode: u?.gradeCode ?? builder.gradeCode,
                });
              }}
              className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-sm font-bold text-[#141414] nb-focus"
            >
              {GRADE_LEVELS.map((g) => {
                const gUnits = units
                  .filter((u) => u.gradeCode === g.code)
                  .sort((a, b) => a.unitNumber - b.unitNumber);
                if (gUnits.length === 0) return null;
                return (
                  <optgroup key={g.code} label={`${g.groupLabel} · ${g.label}`}>
                    {gUnits.map((u) => (
                      <option key={u.id} value={u.id}>
                        {g.label} → Unit {u.unitNumber}: {u.title}
                      </option>
                    ))}
                  </optgroup>
                );
              })}
            </select>
          </div>

          <div className="md:col-span-1">
            <label
              htmlFor="exam-duration-input"
              className="block font-display font-extrabold text-xs uppercase text-[#141414] mb-1"
            >
              Phút
            </label>
            <input
              id="exam-duration-input"
              type="number"
              min={5}
              max={180}
              value={builder.durationMinutes}
              onChange={(e) =>
                setBuilder({ ...builder, durationMinutes: Math.max(5, Number(e.target.value) || 15) })
              }
              className="w-full bg-white border-2 border-[#141414] px-2.5 py-2 font-mono-num text-sm font-bold text-[#141414] nb-focus"
            />
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="exam-status-select"
              className="block font-display font-extrabold text-xs uppercase text-[#141414] mb-1"
            >
              Trạng thái
            </label>
            <select
              id="exam-status-select"
              value={builder.status}
              onChange={(e) => setBuilder({ ...builder, status: e.target.value as ExamStatus })}
              className="w-full bg-white border-2 border-[#141414] px-2.5 py-2 text-sm font-bold text-[#141414] nb-focus"
            >
              <option value="PUBLISHED">Xuất bản (Hiện cho HS)</option>
              <option value="DRAFT">Bản nháp (Chỉ GV thấy)</option>
            </select>
          </div>

          <div className="md:col-span-12">
            <label
              htmlFor="exam-subtitle"
              className="block font-display font-extrabold text-xs uppercase text-[#141414] mb-1"
            >
              Mô tả / Ghi chú cho học sinh
            </label>
            <input
              id="exam-subtitle"
              type="text"
              value={builder.subtitle}
              onChange={(e) => setBuilder({ ...builder, subtitle: e.target.value })}
              placeholder="Ví dụ: Ôn tập từ vựng & đọc hiểu trọng tâm Unit 4"
              className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-sm font-semibold text-[#141414] placeholder:text-[#6B655B] nb-focus"
            />
          </div>
        </div>

        {/* Section Tabs Bar */}
        <div className="flex flex-wrap items-center gap-2">
          {builder.sections.map((sec) => {
            const qCount = builder.questions.filter((q) => q.sectionId === sec.code).length;
            const active = sec.code === activeSecObj.code;
            return (
              <button
                key={sec.code}
                type="button"
                onClick={() => setActiveBuilderSec(sec.code)}
                className={`inline-flex items-center gap-2 px-3.5 py-2 border-2 border-[#141414] font-display font-bold text-xs nb-focus ${
                  active
                    ? 'bg-[#141414] text-white shadow-[3px_3px_0_#FF9F1C]'
                    : 'bg-white text-[#141414] hover:bg-[#FFE566]'
                }`}
              >
                <span
                  className="font-mono-num px-1.5 py-0.2 border border-[#141414]"
                  style={{ backgroundColor: sec.accentHex, color: sec.accentTextHex }}
                >
                  {sec.code}
                </span>
                <span>{sec.shortTitle}</span>
                <span className="font-mono-num opacity-80">({qCount})</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={addSectionToBuilder}
            className="inline-flex items-center gap-1 px-3 py-2 bg-[#FFE566] border-2 border-[#141414] font-display font-extrabold text-xs hover:bg-[#FDE047] nb-focus"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Thêm Phần mới</span>
          </button>
        </div>

        {/* Active Section Config + Optional Passage */}
        <div className="bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b-2 border-[#FFF9ED]">
            <h3 className="font-display font-black text-base text-[#141414]">
              Cấu hình Phần {activeSecObj.code}
            </h3>
            <div className="flex items-center gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#141414] cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasPassage}
                  onChange={(e) => {
                    if (e.target.checked) {
                      updateBuilderSection(activeSecObj.code, {
                        passage: {
                          title: '',
                          style: 'editorial',
                          paragraphs: [''],
                        },
                      });
                    } else {
                      updateBuilderSection(activeSecObj.code, { passage: undefined });
                    }
                  }}
                  className="w-4 h-4 accent-[#536632]"
                />
                <span>Có đoạn văn đọc / đục lỗ dùng chung</span>
              </label>

              {builder.sections.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeSectionFromBuilder(activeSecObj.code)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#FEF2F2] text-[#C81E1E] border border-[#C81E1E] font-display font-bold text-xs"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Xóa phần
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <label className="block font-mono-num text-[11px] font-bold uppercase text-[#4A443B] mb-1">
                Tên ngắn (hiển thị trên tab)
              </label>
              <input
                type="text"
                value={activeSecObj.shortTitle}
                onChange={(e) =>
                  updateBuilderSection(activeSecObj.code, { shortTitle: e.target.value })
                }
                className="w-full bg-white border-2 border-[#141414] px-3 py-1.5 text-sm font-bold nb-focus"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block font-mono-num text-[11px] font-bold uppercase text-[#4A443B] mb-1">
                Tiêu đề đầy đủ của phần
              </label>
              <input
                type="text"
                value={activeSecObj.title}
                onChange={(e) => updateBuilderSection(activeSecObj.code, { title: e.target.value })}
                className="w-full bg-white border-2 border-[#141414] px-3 py-1.5 text-sm font-bold nb-focus"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block font-mono-num text-[11px] font-bold uppercase text-[#4A443B] mb-1">
                Yêu cầu đề bài (Instruction)
              </label>
              <input
                type="text"
                value={activeSecObj.instruction}
                onChange={(e) =>
                  updateBuilderSection(activeSecObj.code, { instruction: e.target.value })
                }
                className="w-full bg-white border-2 border-[#141414] px-3 py-1.5 text-sm font-semibold nb-focus"
              />
            </div>
          </div>

          {activeSecObj.passage && (
            <div className="p-4 bg-[#FFF9ED] border-2 border-[#141414] space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-mono-num text-[11px] font-bold uppercase text-[#4A443B] mb-1">
                    Tiêu đề đoạn văn
                  </label>
                  <input
                    type="text"
                    value={activeSecObj.passage.title ?? ''}
                    onChange={(e) =>
                      updateBuilderSection(activeSecObj.code, {
                        passage: { ...activeSecObj.passage!, title: e.target.value },
                      })
                    }
                    placeholder="Ví dụ: ASEAN Cultural Exchange Campaign"
                    className="w-full bg-white border-2 border-[#141414] px-3 py-1.5 text-sm font-bold nb-focus"
                  />
                </div>
                <div>
                  <label className="block font-mono-num text-[11px] font-bold uppercase text-[#4A443B] mb-1">
                    Kiểu hiển thị
                  </label>
                  <select
                    value={activeSecObj.passage.style}
                    onChange={(e) =>
                      updateBuilderSection(activeSecObj.code, {
                        passage: {
                          ...activeSecObj.passage!,
                          style: e.target.value as 'advertisement' | 'leaflet' | 'editorial' | 'academic',
                        },
                      })
                    }
                    className="w-full bg-white border-2 border-[#141414] px-3 py-1.5 text-sm font-bold nb-focus"
                  >
                    <option value="editorial">Đoạn văn thường</option>
                    <option value="academic">Bài đọc đánh số P1, P2...</option>
                    <option value="advertisement">Quảng cáo (Ad Cloze)</option>
                    <option value="leaflet">Tờ rơi (Leaflet Cloze)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-mono-num text-[11px] font-bold uppercase text-[#4A443B] mb-1">
                  Nội dung đoạn văn (tách đoạn bằng 1 dòng trống · dùng{' '}
                  <code>{'{{blank:1}}'}</code> cho chỗ trống đục lỗ)
                </label>
                <textarea
                  rows={5}
                  value={activeSecObj.passage.paragraphs.join('\n\n')}
                  onChange={(e) =>
                    updateBuilderSection(activeSecObj.code, {
                      passage: {
                        ...activeSecObj.passage!,
                        paragraphs: e.target.value.split(/\n\s*\n/),
                      },
                    })
                  }
                  placeholder="Nhập nội dung đoạn đọc hoặc đoạn đục lỗ..."
                  className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-sm font-semibold nb-focus"
                />
              </div>
            </div>
          )}
        </div>

        {/* Questions Editor List */}
        <div className="space-y-4">
          {secQuestionsWithIdx.map(({ q, idx }) => (
            <div
              key={`${q.sectionId}-${idx}`}
              className="bg-white border-[3px] border-[#141414] shadow-[4px_4px_0_#141414] p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono-num text-xs font-black px-2.5 py-1 bg-[#141414] text-white">
                    Câu {String(idx + 1).padStart(2, '0')}
                  </span>
                  <select
                    aria-label={`Dạng câu hỏi ${idx + 1}`}
                    value={
                      QUESTION_TYPE_OPTIONS.some((o) => o.value === q.type)
                        ? q.type
                        : 'MULTIPLE_CHOICE'
                    }
                    onChange={(e) => {
                      const nextType = e.target.value as QuestionType;
                      if (nextType === 'TRUE_FALSE') {
                        updateBuilderQuestion(idx, {
                          type: 'TRUE_FALSE',
                          options: [
                            { id: 'A', text: 'True' },
                            { id: 'B', text: 'False' },
                          ],
                          correctOptionId: 'A',
                        });
                      } else if (nextType === 'FILL_IN_BLANK') {
                        updateBuilderQuestion(idx, {
                          type: 'FILL_IN_BLANK',
                          options: [],
                          acceptedAnswers: q.acceptedAnswers?.length ? q.acceptedAnswers : [''],
                        });
                      } else if (nextType === 'ESSAY_WRITING') {
                        updateBuilderQuestion(idx, {
                          type: 'ESSAY_WRITING',
                          skill: 'WRITING',
                          options: [],
                          points: Math.max(2, q.points),
                        });
                      } else if (nextType === 'MULTIPLE_SELECT') {
                        const opts =
                          q.options.length === 4
                            ? q.options
                            : [
                                { id: 'A' as OptionId, text: '' },
                                { id: 'B' as OptionId, text: '' },
                                { id: 'C' as OptionId, text: '' },
                                { id: 'D' as OptionId, text: '' },
                              ];
                        updateBuilderQuestion(idx, {
                          type: 'MULTIPLE_SELECT',
                          options: opts,
                          correctOptionIds: q.correctOptionIds?.length ? q.correctOptionIds : ['A', 'B'],
                        });
                      } else {
                        const opts =
                          q.options.length === 4
                            ? q.options
                            : [
                                { id: 'A' as OptionId, text: '' },
                                { id: 'B' as OptionId, text: '' },
                                { id: 'C' as OptionId, text: '' },
                                { id: 'D' as OptionId, text: '' },
                              ];
                        updateBuilderQuestion(idx, {
                          type: 'MULTIPLE_CHOICE',
                          options: opts,
                          correctOptionId: q.correctOptionId ?? 'A',
                        });
                      }
                    }}
                    className="bg-[#FFE566] border-2 border-[#141414] px-2 py-1 text-xs font-extrabold nb-focus"
                  >
                    {QUESTION_TYPE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label={`Kỹ năng câu ${idx + 1}`}
                    value={q.skill}
                    onChange={(e) =>
                      updateBuilderQuestion(idx, { skill: e.target.value as SkillCategory })
                    }
                    className="bg-[#FFF9ED] border-2 border-[#141414] px-2 py-1 text-xs font-bold nb-focus"
                  >
                    {SKILL_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    aria-label={`Nhãn kiến thức câu ${idx + 1}`}
                    value={q.tag}
                    onChange={(e) => updateBuilderQuestion(idx, { tag: e.target.value })}
                    placeholder="Tag (Vocabulary...)"
                    className="bg-white border-2 border-[#141414] px-2.5 py-1 text-xs font-bold w-36 nb-focus"
                  />
                  <label className="inline-flex items-center gap-1 font-mono-num text-xs font-bold">
                    <span>Điểm:</span>
                    <input
                      type="number"
                      step="0.5"
                      min={0.5}
                      max={20}
                      value={q.points}
                      onChange={(e) =>
                        updateBuilderQuestion(idx, { points: Math.max(0.5, Number(e.target.value) || 1) })
                      }
                      className="w-14 bg-white border-2 border-[#141414] px-1.5 py-0.5 text-xs font-bold"
                    />
                  </label>
                </div>

                {builder.questions.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeBuilderQuestion(idx)}
                    aria-label={`Xóa câu ${idx + 1}`}
                    className="p-1.5 text-[#C81E1E] border-2 border-[#141414] hover:bg-[#FEF2F2] nb-focus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div>
                <label className="block font-mono-num text-[11px] font-bold uppercase text-[#4A443B] mb-1">
                  Nội dung câu hỏi *
                </label>
                <input
                  type="text"
                  value={q.prompt}
                  onChange={(e) => updateBuilderQuestion(idx, { prompt: e.target.value })}
                  placeholder="Ví dụ: Viet Nam has 54 ethnic ______."
                  className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-sm font-bold nb-focus"
                />
              </div>

              {q.type === 'FILL_IN_BLANK' ? (
                <div className="p-3 bg-[#ECFDF5] border-2 border-[#15803D]">
                  <label className="block font-mono-num text-[11px] font-bold uppercase text-[#15803D] mb-1">
                    Các đáp án đúng chấp nhận (ngăn cách bởi dấu phẩy , — không phân biệt hoa/thường)
                  </label>
                  <input
                    type="text"
                    value={(q.acceptedAnswers ?? []).join(', ')}
                    onChange={(e) =>
                      updateBuilderQuestion(idx, {
                        acceptedAnswers: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="Ví dụ: goes, is going"
                    className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-sm font-bold nb-focus"
                  />
                </div>
              ) : q.type === 'ESSAY_WRITING' ? (
                <div className="p-3 bg-[#FFFBEB] border-2 border-[#9A5B00] text-xs font-bold text-[#9A5B00]">
                  Câu hỏi tự luận (Essay Writing): học sinh sẽ nhập bài viết có đếm từ và Giáo viên
                  sẽ chấm điểm + nhận xét trực tiếp trong Bảng điểm.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((opt) => {
                    const isCorrect =
                      q.type === 'MULTIPLE_SELECT'
                        ? (q.correctOptionIds ?? []).includes(opt.id)
                        : q.correctOptionId === opt.id;
                    return (
                      <div
                        key={opt.id}
                        className={`flex items-center gap-2 p-2 border-2 ${
                          isCorrect
                            ? 'bg-[#ECFDF5] border-[#15803D]'
                            : 'bg-[#FFF9ED]/50 border-[#141414]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (q.type === 'MULTIPLE_SELECT') {
                              const curr = q.correctOptionIds ?? [];
                              const next = curr.includes(opt.id)
                                ? curr.filter((x) => x !== opt.id)
                                : [...curr, opt.id];
                              updateBuilderQuestion(idx, {
                                correctOptionIds: next.length > 0 ? next : [opt.id],
                              });
                            } else {
                              updateBuilderQuestion(idx, { correctOptionId: opt.id });
                            }
                          }}
                          title="Bấm để chọn làm đáp án đúng"
                          className={`w-8 h-8 shrink-0 border-2 font-mono-num text-xs font-black flex items-center justify-center nb-focus ${
                            isCorrect
                              ? 'bg-[#15803D] text-white border-[#15803D]'
                              : 'bg-white text-[#141414] border-[#141414] hover:bg-[#FFE566]'
                          }`}
                        >
                          {opt.id}
                        </button>
                        <input
                          type="text"
                          value={opt.text}
                          onChange={(e) => updateBuilderOptionText(idx, opt.id, e.target.value)}
                          placeholder={`Nhập đáp án ${opt.id}...`}
                          className="flex-1 bg-white border border-[#D6D1C7] px-2.5 py-1.5 text-sm font-semibold text-[#141414] focus:border-[#141414] focus:outline-none"
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              <div>
                <label className="block font-mono-num text-[11px] font-bold uppercase text-[#4A443B] mb-1">
                  Lời giải chi tiết (hiển thị sau khi học sinh nộp bài)
                </label>
                <input
                  type="text"
                  value={q.explanation}
                  onChange={(e) => updateBuilderQuestion(idx, { explanation: e.target.value })}
                  placeholder="Giải thích ngắn gọn vì sao chọn đáp án đúng..."
                  className="w-full bg-[#FFF9ED] border-2 border-[#141414] px-3 py-1.5 text-xs font-semibold nb-focus"
                />
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addQuestionToActiveSection}
            className="w-full py-3.5 bg-[#FFE566] text-[#141414] border-[3px] border-dashed border-[#141414] hover:bg-[#FDE047] font-display font-black text-sm flex items-center justify-center gap-2 nb-focus"
          >
            <Plus className="w-5 h-5" />
            <span>Thêm câu hỏi mới vào Phần {activeSecObj.code}</span>
          </button>
        </div>
      </div>
    );
  }

  // ==================== RENDER 3-TIER TREE VIEW (Grade -> Unit -> Exam) ====================
  return (
    <div className="space-y-6">
      {error && (
        <div
          role="alert"
          className="p-4 bg-[#FEF2F2] border-2 border-[#C81E1E] text-[#C81E1E] text-sm font-bold flex items-center justify-between gap-2"
        >
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            {error}
          </span>
          <button
            type="button"
            onClick={loadTree}
            className="px-3 py-1 bg-white border-2 border-[#C81E1E] text-xs font-bold"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* Top Quick Bar */}
      <div className="bg-[#FFF9ED] border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 font-mono-num text-xs font-bold text-[#536632]">
            <span>{gradeMeta.groupLabel}</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="px-1.5 py-0.5 bg-[#141414] text-[#FFE566]">{gradeMeta.label}</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span>{unitsInGrade.length} Unit</span>
          </div>
          <h2 className="font-display font-black text-xl text-[#141414] mt-1">
            Kho đề phân cấp: Khối / Lớp → Unit → Đề thi
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openAddUnitModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#FFE566] text-[#141414] nb-btn nb-focus font-display font-extrabold text-xs"
          >
            <FolderPlus className="w-4 h-4" />
            <span>Thêm Unit</span>
          </button>
        </div>
      </div>

      {/* Main 3-Tier Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT SIDEBAR: Tier 1 — Khối / Lớp Tree */}
        <aside className="lg:col-span-4 xl:col-span-3 bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-4 space-y-4">
          <div className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#4A443B] border-b-2 border-[#141414] pb-2">
            Tầng 1 · Chọn Khối / Lớp
          </div>

          {GROUP_META.map((group) => {
            const items = GRADE_LEVELS.filter((g) => g.group === group.code);
            return (
              <div key={group.code} className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span
                    className="font-display font-black text-[11px] uppercase px-2 py-0.5 border border-[#141414]"
                    style={{ backgroundColor: group.badgeBg, color: group.badgeText }}
                  >
                    {group.label}
                  </span>
                </div>

                <div className="space-y-1 pl-1">
                  {items.map((g) => {
                    const isSelected = selectedGrade === g.code;
                    const stat = countsByGrade.get(g.code) ?? { units: 0, exams: 0 };
                    return (
                      <button
                        key={g.code}
                        type="button"
                        onClick={() => setSelectedGrade(g.code)}
                        className={`w-full flex items-center justify-between px-3 py-2 border-2 text-left text-xs font-display font-bold transition-all nb-focus ${
                          isSelected
                            ? 'bg-[#141414] text-white border-[#141414] shadow-[3px_3px_0_#FF9F1C]'
                            : 'bg-[#FFF9ED]/60 text-[#141414] border-transparent hover:border-[#141414] hover:bg-[#FFF9ED]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <BookOpen className="w-3.5 h-3.5" />
                          {g.label}
                        </span>
                        <span
                          className={`font-mono-num text-[10px] px-1.5 py-0.5 ${
                            isSelected
                              ? 'bg-[#FFE566] text-[#141414]'
                              : stat.exams > 0
                                ? 'bg-[#ECFDF5] text-[#15803D] border border-[#15803D]'
                                : 'text-[#6B655B]'
                          }`}
                        >
                          {stat.units}U · {stat.exams}Đ
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </aside>

        {/* RIGHT WORKSPACE: Tier 2 (Units) -> Tier 3 (Exams) */}
        <div className="lg:col-span-8 xl:col-span-9 space-y-5">
          {loading ? (
            <div className="bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-12 flex items-center justify-center gap-2 font-display font-bold text-sm text-[#4A443B]">
              <Loader2 className="w-5 h-5 animate-spin text-[#536632]" />
              <span>Đang tải cây đề từ MongoDB...</span>
            </div>
          ) : unitsInGrade.length === 0 ? (
            <div className="bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] p-10 text-center space-y-4">
              <div className="w-14 h-14 mx-auto bg-[#FFF9ED] border-2 border-[#141414] shadow-[3px_3px_0_#141414] flex items-center justify-center">
                <Layers className="w-7 h-7 text-[#536632]" />
              </div>
              <div>
                <h3 className="font-display font-black text-xl text-[#141414]">
                  {gradeMeta.label} chưa có Unit nào
                </h3>
                <p className="text-sm font-semibold text-[#4A443B] mt-1 max-w-md mx-auto">
                  Hãy tạo <strong>Unit đầu tiên</strong> trong <strong>{gradeMeta.label}</strong>{' '}
                  (ví dụ: Unit 1, Unit 2...) rồi thêm các đề thi vào trong Unit đó.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={openAddUnitModal}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#536632] text-white nb-btn nb-focus font-display font-extrabold text-sm"
                >
                  <FolderPlus className="w-4 h-4" />
                  <span>Tạo Unit đầu tiên cho {gradeMeta.label}</span>
                </button>
              </div>
            </div>
          ) : (
            unitsInGrade.map((unit) => {
              const unitExams = examsByUnit.get(unit.id) ?? [];
              return (
                <div
                  key={unit.id}
                  className="bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] overflow-hidden"
                >
                  {/* Unit Header */}
                  <div className="px-5 py-4 bg-[#FFF9E3] border-b-2 border-[#141414] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-num text-xs font-black px-2 py-0.5 bg-[#141414] text-[#FFE566]">
                          UNIT {unit.unitNumber}
                        </span>
                        <span className="font-mono-num text-xs font-bold text-[#4A443B]">
                          {gradeMeta.label} · {unitExams.length} đề thi
                        </span>
                      </div>
                      <h3 className="font-display font-black text-lg text-[#141414] mt-1">
                        {unit.title}
                      </h3>
                      {unit.description && (
                        <p className="text-xs font-semibold text-[#4A443B] mt-0.5">
                          {unit.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openCreateExamBuilder(unit.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#536632] text-white nb-btn nb-focus font-display font-extrabold text-xs"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Thêm đề vào Unit {unit.unitNumber}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteUnit(unit)}
                        disabled={busyId === `del-unit-${unit.id}`}
                        aria-label={`Xóa Unit ${unit.unitNumber}`}
                        className="p-2 bg-white border-2 border-[#141414] text-[#C81E1E] hover:bg-[#FEF2F2] nb-focus"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Exams List inside this Unit */}
                  {unitExams.length === 0 ? (
                    <div className="p-6 text-center text-xs font-bold text-[#4A443B]">
                      Unit này chưa có đề thi nào. Bấm{' '}
                      <button
                        type="button"
                        onClick={() => openCreateExamBuilder(unit.id)}
                        className="underline font-display font-extrabold text-[#536632]"
                      >
                        + Thêm đề vào Unit {unit.unitNumber}
                      </button>{' '}
                      để soạn đề đầu tiên.
                    </div>
                  ) : (
                    <div className="divide-y-2 divide-[#E5E0D5]">
                      {unitExams.map((ex) => (
                        <div
                          key={ex.id}
                          className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FFF9ED]/60"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`font-mono-num text-[10px] font-bold px-2 py-0.5 border ${
                                  ex.status === 'PUBLISHED'
                                    ? 'bg-[#ECFDF5] border-[#15803D] text-[#15803D]'
                                    : 'bg-[#FFFBEB] border-[#9A5B00] text-[#9A5B00]'
                                }`}
                              >
                                {ex.status === 'PUBLISHED' ? 'ĐÃ XUẤT BẢN' : 'BẢN NHÁP'}
                              </span>
                              <span className="font-mono-num text-[11px] font-bold text-[#4A443B]">
                                {ex.code}
                              </span>
                            </div>
                            <h4 className="font-display font-black text-base text-[#141414] leading-snug">
                              {ex.title}
                            </h4>
                            <div className="flex flex-wrap items-center gap-3 text-xs font-mono-num font-bold text-[#4A443B]">
                              <span className="inline-flex items-center gap-1">
                                <FileText className="w-3.5 h-3.5 text-[#2F63E0]" />
                                {ex.sectionCount} phần · {ex.questionCount} câu
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-[#B85600]" />
                                {ex.durationMinutes} phút
                              </span>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handlePlayExamSummary(ex.id)}
                              disabled={busyId === `play-${ex.id}`}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#FFE566] text-[#141414] border-2 border-[#141414] font-display font-extrabold text-xs hover:bg-[#FDE047] nb-focus"
                            >
                              <Play className="w-3.5 h-3.5" />
                              <span>Làm thử</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => openEditExamBuilder(ex.id)}
                              disabled={busyId === `edit-${ex.id}`}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-[#141414] border-2 border-[#141414] font-display font-bold text-xs hover:bg-[#FFF9ED] nb-focus"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Sửa đề</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleToggleExamStatus(ex)}
                              disabled={busyId === `status-${ex.id}`}
                              title={ex.status === 'PUBLISHED' ? 'Chuyển về bản nháp' : 'Xuất bản cho học sinh'}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-white text-[#4A443B] border-2 border-[#141414] font-display font-bold text-xs hover:bg-[#FFF9ED] nb-focus"
                            >
                              {ex.status === 'PUBLISHED' ? (
                                <>
                                  <EyeOff className="w-3.5 h-3.5" /> Ẩn
                                </>
                              ) : (
                                <>
                                  <Eye className="w-3.5 h-3.5 text-[#15803D]" /> Xuất bản
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeleteExam(ex)}
                              disabled={busyId === `del-exam-${ex.id}`}
                              aria-label={`Xóa đề ${ex.title}`}
                              className="p-1.5 bg-white border-2 border-[#141414] text-[#C81E1E] hover:bg-[#FEF2F2] nb-focus"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* ==================== ADD UNIT MODAL ==================== */}
      {unitModalOpen && (
        <div
          className="fixed inset-0 z-[900] bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setUnitModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-unit-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white border-[3px] border-[#141414] shadow-[8px_8px_0_#141414] overflow-hidden"
          >
            <div className="px-6 py-4 bg-[#FFE566] border-b-[3px] border-[#141414] flex items-center justify-between">
              <div>
                <div className="font-mono-num text-[10px] font-bold uppercase text-[#4A443B]">
                  {gradeMeta.groupLabel} · {gradeMeta.label}
                </div>
                <h2 id="add-unit-title" className="font-display font-black text-lg text-[#141414]">
                  Thêm Unit mới
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setUnitModalOpen(false)}
                aria-label="Đóng hộp thoại thêm Unit"
                className="w-9 h-9 bg-white border-2 border-[#141414] flex items-center justify-center nb-focus"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateUnit} className="p-6 space-y-4">
              <div className="grid grid-cols-4 gap-3">
                <div className="col-span-1">
                  <label
                    htmlFor="unit-number"
                    className="block font-display font-extrabold text-xs uppercase text-[#141414] mb-1"
                  >
                    Số Unit
                  </label>
                  <input
                    id="unit-number"
                    type="number"
                    min={1}
                    max={99}
                    required
                    value={unitNumberInput}
                    onChange={(e) => setUnitNumberInput(e.target.value)}
                    className="w-full bg-white border-2 border-[#141414] px-3 py-2 font-mono-num text-sm font-bold nb-focus"
                  />
                </div>
                <div className="col-span-3">
                  <label
                    htmlFor="unit-title"
                    className="block font-display font-extrabold text-xs uppercase text-[#141414] mb-1"
                  >
                    Tên chủ đề Unit *
                  </label>
                  <input
                    id="unit-title"
                    type="text"
                    required
                    value={unitTitleInput}
                    onChange={(e) => setUnitTitleInput(e.target.value)}
                    placeholder="Ví dụ: ASEAN and Vietnam"
                    className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-sm font-bold nb-focus"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="unit-desc"
                  className="block font-display font-extrabold text-xs uppercase text-[#141414] mb-1"
                >
                  Mô tả ngắn (tùy chọn)
                </label>
                <input
                  id="unit-desc"
                  type="text"
                  value={unitDescInput}
                  onChange={(e) => setUnitDescInput(e.target.value)}
                  placeholder="Ví dụ: Bộ sách Global Success / Trọng tâm ngữ pháp"
                  className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-sm font-semibold nb-focus"
                />
              </div>

              {unitError && (
                <div
                  role="alert"
                  className="p-3 bg-[#FEF2F2] border-2 border-[#C81E1E] text-[#C81E1E] text-xs font-bold"
                >
                  {unitError}
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setUnitModalOpen(false)}
                  className="px-4 py-2 bg-white text-[#141414] nb-btn nb-focus font-display font-bold text-sm"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingUnit}
                  className="inline-flex items-center gap-1.5 px-5 py-2 bg-[#536632] text-white nb-btn nb-focus font-display font-extrabold text-sm"
                >
                  {savingUnit ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  <span>Tạo Unit</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
