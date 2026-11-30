import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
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
  Volume2,
  Wand2,
  X,
} from 'lucide-react';
import { GRADE_LEVELS, type GradeGroupCode, type GradeLevelCode } from '../types/exam';
import type {
  CefrLevel,
  VocabSetDetailDto,
  VocabSetStatus,
  VocabSetSummaryDto,
  VocabUnitItemDto,
  VocabWord,
} from '../types/vocab';
import {
  aiExtractVocabFromExamApi,
  aiGenerateVocabApi,
  ApiClientError,
  createUnitApi,
  createVocabSetApi,
  deleteVocabSetApi,
  fetchVocabSetByIdApi,
  fetchVocabTreeApi,
  updateVocabSetApi,
} from '../services/api';
import { speakEnglish } from '../utils/speech';

interface TeacherVocabManagerProps {
  onPracticeSetId: (setId: string) => void;
}

const GROUP_META: { code: GradeGroupCode; label: string; badgeBg: string; badgeText: string }[] = [
  { code: 'TIEU_HOC', label: 'Tiểu học (Lớp 1 – 5)', badgeBg: '#FFE566', badgeText: '#141414' },
  { code: 'THCS', label: 'THCS (Lớp 6 – 9)', badgeBg: '#8CE0C0', badgeText: '#141414' },
  { code: 'THPT', label: 'THPT (Lớp 10 – 12)', badgeBg: '#4FADEA', badgeText: '#141414' },
  { code: 'CHUNG_CHI', label: 'Cambridge & IELTS', badgeBg: '#F7A4B6', badgeText: '#141414' },
];

const CEFR_OPTIONS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];
const POS_OPTIONS = ['n', 'v', 'adj', 'adv', 'phr', 'idiom'];

function makeEmptyWord(): VocabWord {
  return {
    id: `w_${Math.random().toString(36).slice(2, 10)}`,
    term: '',
    partOfSpeech: 'n',
    ipa: '',
    meaningVi: '',
    definitionEn: '',
    example: '',
    exampleVi: '',
    collocations: [],
    wordFamily: [],
    synonyms: [],
    level: 'B1',
  };
}

interface VocabBuilderState {
  editingSetId: string | null;
  gradeCode: GradeLevelCode;
  unitId: string;
  title: string;
  description: string;
  status: VocabSetStatus;
  words: VocabWord[];
}

export const TeacherVocabManager: React.FC<TeacherVocabManagerProps> = ({ onPracticeSetId }) => {
  const [units, setUnits] = useState<VocabUnitItemDto[]>([]);
  const [sets, setSets] = useState<VocabSetSummaryDto[]>([]);
  const [availableExams, setAvailableExams] = useState<
    { id: string; unitId: string; gradeCode: GradeLevelCode; title: string; questionCount: number }[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [selectedGrade, setSelectedGrade] = useState<GradeLevelCode>('LOP_11');

  // Create Unit Modal
  const [unitModalOpen, setUnitModalOpen] = useState(false);
  const [unitNumberInput, setUnitNumberInput] = useState('');
  const [unitTitleInput, setUnitTitleInput] = useState('');
  const [unitDescInput, setUnitDescInput] = useState('');
  const [savingUnit, setSavingUnit] = useState(false);
  const [unitError, setUnitError] = useState<string | null>(null);

  // Builder State
  const [builder, setBuilder] = useState<VocabBuilderState | null>(null);
  const [savingSet, setSavingSet] = useState(false);
  const [builderError, setBuilderError] = useState<string | null>(null);
  const [builderMsg, setBuilderMsg] = useState<string | null>(null);

  // AI Generator Panel State inside Builder
  const [aiTab, setAiTab] = useState<'word_list' | 'topic' | 'from_exam'>('word_list');
  const [aiInput, setAiInput] = useState('');
  const [aiCount, setAiCount] = useState(12);
  const [selectedExamId, setSelectedExamId] = useState('');
  const [aiBusy, setAiBusy] = useState(false);

  const loadTree = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchVocabTreeApi();
      setUnits(data.units);
      setSets(data.sets);
      setAvailableExams(data.availableExams ?? []);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Không thể tải kho từ vựng.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTree();
  }, [loadTree]);

  const countsByGrade = useMemo(() => {
    const map = new Map<GradeLevelCode, { units: number; sets: number }>();
    GRADE_LEVELS.forEach((g) => map.set(g.code, { units: 0, sets: 0 }));
    units.forEach((u) => {
      const entry = map.get(u.gradeCode);
      if (entry) entry.units += 1;
    });
    sets.forEach((s) => {
      const entry = map.get(s.gradeCode);
      if (entry) entry.sets += 1;
    });
    return map;
  }, [units, sets]);

  const gradeMeta = GRADE_LEVELS.find((g) => g.code === selectedGrade) ?? GRADE_LEVELS[10];
  const unitsInGrade = useMemo(
    () =>
      units
        .filter((u) => u.gradeCode === selectedGrade)
        .sort((a, b) => a.unitNumber - b.unitNumber),
    [units, selectedGrade]
  );

  const setsByUnit = useMemo(() => {
    const map = new Map<string, VocabSetSummaryDto[]>();
    sets.forEach((s) => {
      const list = map.get(s.unitId) ?? [];
      list.push(s);
      map.set(s.unitId, list);
    });
    return map;
  }, [sets]);

  const openAddUnitModal = () => {
    const nextNum =
      unitsInGrade.length > 0 ? Math.max(...unitsInGrade.map((u) => u.unitNumber)) + 1 : 1;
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
      setUnits((prev) => [
        ...prev,
        {
          id: unit.id,
          gradeCode: unit.gradeCode,
          gradeLabel: unit.gradeLabel,
          unitNumber: unit.unitNumber,
          title: unit.title,
          description: unit.description,
          setCount: 0,
        },
      ]);
      setUnitModalOpen(false);
    } catch (err) {
      setUnitError(err instanceof ApiClientError ? err.message : 'Không thể tạo Unit mới.');
    } finally {
      setSavingUnit(false);
    }
  };

  const openCreateSet = (unitId: string) => {
    const unitExams = availableExams.filter((e) => e.unitId === unitId);
    setSelectedExamId(unitExams[0]?.id ?? availableExams[0]?.id ?? '');
    setAiInput('');
    setBuilder({
      editingSetId: null,
      gradeCode: selectedGrade,
      unitId,
      title: '',
      description: '',
      status: 'PUBLISHED',
      words: [makeEmptyWord()],
    });
    setBuilderError(null);
    setBuilderMsg(null);
  };

  const openEditSet = async (setId: string) => {
    setBusyId(`edit-${setId}`);
    setError(null);
    try {
      const { set } = await fetchVocabSetByIdApi(setId);
      const unitExams = availableExams.filter((e) => e.unitId === set.unitId);
      setSelectedExamId(unitExams[0]?.id ?? availableExams[0]?.id ?? '');
      setBuilder({
        editingSetId: set.id,
        gradeCode: set.gradeCode,
        unitId: set.unitId,
        title: set.title,
        description: set.description,
        status: set.status,
        words: set.words.length > 0 ? set.words : [makeEmptyWord()],
      });
      setBuilderError(null);
      setBuilderMsg(null);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Không thể tải chi tiết bộ từ vựng.');
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleStatus = async (s: VocabSetSummaryDto) => {
    const nextStatus: VocabSetStatus = s.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    setBusyId(`st-${s.id}`);
    try {
      await updateVocabSetApi(s.id, { status: nextStatus });
      setSets((prev) => prev.map((item) => (item.id === s.id ? { ...item, status: nextStatus } : item)));
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteSet = async (s: VocabSetSummaryDto) => {
    const ok = window.confirm(`Xóa vĩnh viễn bộ từ vựng "${s.title}" (${s.wordCount} từ)?`);
    if (!ok) return;
    setBusyId(`del-${s.id}`);
    try {
      await deleteVocabSetApi(s.id);
      setSets((prev) => prev.filter((item) => item.id !== s.id));
    } finally {
      setBusyId(null);
    }
  };

  const handleRunAiGenerate = async () => {
    if (!builder) return;
    setAiBusy(true);
    setBuilderError(null);
    setBuilderMsg(null);
    try {
      let draft;
      if (aiTab === 'from_exam') {
        if (!selectedExamId) {
          setBuilderError('Chưa có đề thi nào để trích xuất từ vựng.');
          return;
        }
        const res = await aiExtractVocabFromExamApi(selectedExamId, aiCount);
        draft = res.draft;
      } else {
        if (!aiInput.trim()) {
          setBuilderError(
            aiTab === 'word_list'
              ? 'Vui lòng dán danh sách từ tiếng Anh cần tạo thẻ.'
              : 'Vui lòng nhập chủ đề từ vựng cần AI tuyển chọn.'
          );
          return;
        }
        const res = await aiGenerateVocabApi({
          unitId: builder.unitId,
          mode: aiTab,
          input: aiInput.trim(),
          count: aiCount,
        });
        draft = res.draft;
      }

      const existingFilled = builder.words.filter((w) => w.term.trim() && w.meaningVi.trim());
      const mergedWords = existingFilled.length > 0 ? [...existingFilled, ...draft.words] : draft.words;

      setBuilder((prev) =>
        prev
          ? {
              ...prev,
              title: prev.title.trim() ? prev.title : draft.title,
              description: prev.description.trim() ? prev.description : draft.description,
              words: mergedWords,
            }
          : prev
      );
      setBuilderMsg(
        `AI (${draft.providerLabel}) đã tự động sinh ${draft.words.length} thẻ từ vựng kèm IPA, ví dụ, Collocations & Word Family!`
      );
    } catch (err) {
      setBuilderError(
        err instanceof ApiClientError ? err.message : 'AI chưa thể sinh bộ từ lúc này. Vui lòng thử lại.'
      );
    } finally {
      setAiBusy(false);
    }
  };

  const updateWord = (idx: number, patch: Partial<VocabWord>) => {
    setBuilder((prev) => {
      if (!prev) return prev;
      const next = prev.words.map((w, i) => (i === idx ? { ...w, ...patch } : w));
      return { ...prev, words: next };
    });
  };

  const removeWord = (idx: number) => {
    setBuilder((prev) => {
      if (!prev || prev.words.length <= 1) return prev;
      return { ...prev, words: prev.words.filter((_, i) => i !== idx) };
    });
  };

  const saveSet = async (andPractice = false) => {
    if (!builder) return;
    setBuilderError(null);
    setBuilderMsg(null);

    if (!builder.title.trim()) {
      setBuilderError('Vui lòng nhập tên bộ từ vựng.');
      return;
    }

    const validWords = builder.words.filter((w) => w.term.trim() && w.meaningVi.trim());
    if (validWords.length === 0) {
      setBuilderError('Cần ít nhất 1 thẻ từ có đầy đủ Từ tiếng Anh và Nghĩa tiếng Việt.');
      return;
    }

    setSavingSet(true);
    try {
      let saved: VocabSetDetailDto;
      if (builder.editingSetId) {
        const res = await updateVocabSetApi(builder.editingSetId, {
          unitId: builder.unitId,
          title: builder.title.trim(),
          description: builder.description.trim(),
          status: builder.status,
          words: validWords,
        });
        saved = res.set;
      } else {
        const res = await createVocabSetApi({
          unitId: builder.unitId,
          title: builder.title.trim(),
          description: builder.description.trim(),
          status: builder.status,
          words: validWords,
        });
        saved = res.set;
      }

      await loadTree();
      setSelectedGrade(saved.gradeCode);

      if (andPractice) {
        setBuilder(null);
        onPracticeSetId(saved.id);
        return;
      }

      setBuilder({
        editingSetId: saved.id,
        gradeCode: saved.gradeCode,
        unitId: saved.unitId,
        title: saved.title,
        description: saved.description,
        status: saved.status,
        words: saved.words,
      });
      setBuilderMsg(`Đã lưu bộ từ "${saved.title}" (${saved.words.length} từ) lên MongoDB!`);
    } catch (err) {
      setBuilderError(err instanceof ApiClientError ? err.message : 'Không thể lưu bộ từ vựng.');
    } finally {
      setSavingSet(false);
    }
  };

  // ==================== RENDER VOCAB BUILDER ====================
  if (builder) {
    const examsInSameUnit = availableExams.filter((e) => e.unitId === builder.unitId);
    const examOptions = examsInSameUnit.length > 0 ? examsInSameUnit : availableExams;

    return (
      <div className="space-y-5">
        {/* Top Action Bar */}
        <div className="bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setBuilder(null)}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#FFF9ED] border-2 border-[#141414] font-display font-bold text-xs hover:bg-[#FFE566] nb-focus"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Quay lại kho từ</span>
            </button>
            <div>
              <div className="font-mono-num text-[11px] font-bold uppercase text-[#7B3FD1]">
                {builder.editingSetId ? 'CHỈNH SỬA BỘ TỪ VỰNG' : 'TẠO BỘ TỪ VỰNG MỚI'} ·{' '}
                {builder.words.filter((w) => w.term.trim()).length} TỪ
              </div>
              <h2 className="font-display font-black text-xl text-[#141414]">
                {builder.title.trim() || 'Bộ từ vựng chưa đặt tên'}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              disabled={savingSet}
              onClick={() => saveSet(false)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#536632] text-white nb-btn nb-focus font-display font-extrabold text-sm"
            >
              {savingSet ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Lưu bộ từ</span>
            </button>
            <button
              type="button"
              disabled={savingSet}
              onClick={() => saveSet(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#141414] text-white nb-btn nb-focus font-display font-extrabold text-sm"
            >
              <Play className="w-4 h-4 text-[#FFE566]" />
              <span>Lưu & Học thử ngay</span>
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

        {builderMsg && (
          <div
            aria-live="polite"
            className="p-3.5 bg-[#ECFDF5] border-2 border-[#15803D] text-[#15803D] text-sm font-bold flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{builderMsg}</span>
          </div>
        )}

        {/* AI Vocabulary Magic Generator Panel */}
        <div className="bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] overflow-hidden">
          <div className="px-5 py-3.5 bg-[#7B3FD1] text-white border-b-2 border-[#141414] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#FFE566]" />
              <span className="font-display font-black text-sm uppercase tracking-wide">
                Trợ lý AI tạo thẻ từ vựng chuẩn Oxford / Cambridge
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'word_list', label: 'Dán danh sách từ' },
                  { id: 'topic', label: 'Sinh theo chủ đề' },
                  { id: 'from_exam', label: 'Rút từ Đề thi trong Unit' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setAiTab(tab.id)}
                  className={`px-3 py-1 border-2 border-[#141414] font-display font-extrabold text-xs transition-colors ${
                    aiTab === tab.id
                      ? 'bg-[#FFE566] text-[#141414]'
                      : 'bg-white/15 text-white hover:bg-white/25'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 bg-[#FFF9ED] space-y-3">
            {aiTab === 'from_exam' ? (
              <div className="flex flex-col md:flex-row gap-3">
                <div className="flex-1">
                  <label className="block font-display font-extrabold text-xs uppercase text-[#141414] mb-1">
                    Chọn Đề thi để AI tự động rút từ vựng trọng tâm
                  </label>
                  {examOptions.length === 0 ? (
                    <div className="p-3 bg-white border-2 border-[#141414] text-xs font-bold text-[#4A443B]">
                      Bạn chưa có đề thi nào trong Kho Đề. Hãy chuyển sang tab &ldquo;Dán danh sách
                      từ&rdquo; hoặc &ldquo;Sinh theo chủ đề&rdquo;.
                    </div>
                  ) : (
                    <select
                      value={selectedExamId}
                      onChange={(e) => setSelectedExamId(e.target.value)}
                      className="w-full bg-white border-2 border-[#141414] px-3 py-2.5 text-sm font-bold text-[#141414] nb-focus"
                    >
                      {examOptions.map((ex) => (
                        <option key={ex.id} value={ex.id}>
                          {ex.title} ({ex.questionCount} câu)
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="w-full md:w-28">
                  <label className="block font-display font-extrabold text-xs uppercase text-[#141414] mb-1">
                    Số từ rút
                  </label>
                  <input
                    type="number"
                    min={6}
                    max={20}
                    value={aiCount}
                    onChange={(e) => setAiCount(Math.max(6, Math.min(20, Number(e.target.value) || 12)))}
                    className="w-full bg-white border-2 border-[#141414] px-3 py-2.5 font-mono-num text-sm font-bold"
                  />
                </div>

                <div className="flex items-end">
                  <button
                    type="button"
                    disabled={aiBusy || examOptions.length === 0}
                    onClick={handleRunAiGenerate}
                    className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#141414] text-white nb-btn nb-focus font-display font-extrabold text-xs uppercase disabled:opacity-50"
                  >
                    {aiBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#FFE566]" />
                    ) : (
                      <Wand2 className="w-4 h-4 text-[#FFE566]" />
                    )}
                    <span>{aiBusy ? 'AI đang trích xuất...' : 'AI Rút từ vựng'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col md:flex-row gap-3 items-stretch">
                <div className="flex-1">
                  <label className="block font-display font-extrabold text-xs uppercase text-[#141414] mb-1">
                    {aiTab === 'word_list'
                      ? 'Nhập / dán danh sách từ tiếng Anh (cách nhau bằng dấu phẩy hoặc xuống dòng)'
                      : 'Nhập chủ đề hoặc mô tả nội dung cần AI tạo bộ từ vựng'}
                  </label>
                  <textarea
                    rows={2}
                    value={aiInput}
                    onChange={(e) => setAiInput(e.target.value)}
                    placeholder={
                      aiTab === 'word_list'
                        ? 'VD: cultural exchange, volunteer, leadership skill, eye-opening, qualify, represent...'
                        : 'VD: Từ vựng trọng tâm chủ đề Bảo vệ môi trường & Biến đổi khí hậu chuẩn IELTS 6.5+'
                    }
                    className="w-full bg-white border-2 border-[#141414] px-3.5 py-2 text-sm font-semibold text-[#141414] placeholder:text-[#6B655B] nb-focus"
                  />
                </div>

                {aiTab === 'topic' && (
                  <div className="w-full md:w-24 flex flex-col justify-end">
                    <label className="block font-display font-extrabold text-xs uppercase text-[#141414] mb-1">
                      Số từ
                    </label>
                    <input
                      type="number"
                      min={4}
                      max={25}
                      value={aiCount}
                      onChange={(e) =>
                        setAiCount(Math.max(4, Math.min(25, Number(e.target.value) || 12)))
                      }
                      className="w-full bg-white border-2 border-[#141414] px-3 py-2.5 font-mono-num text-sm font-bold"
                    />
                  </div>
                )}

                <div className="flex items-end">
                  <button
                    type="button"
                    disabled={aiBusy}
                    onClick={handleRunAiGenerate}
                    className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#141414] text-white nb-btn nb-focus font-display font-extrabold text-xs uppercase disabled:opacity-50"
                  >
                    {aiBusy ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#FFE566]" />
                    ) : (
                      <Wand2 className="w-4 h-4 text-[#FFE566]" />
                    )}
                    <span>{aiBusy ? 'AI đang tạo thẻ...' : 'AI Tự điền thẻ từ'}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Metadata Card */}
        <div className="bg-[#FFF9E3] border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-5 grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-5">
            <label className="block font-display font-extrabold text-xs uppercase text-[#141414] mb-1">
              Tên bộ từ vựng *
            </label>
            <input
              type="text"
              value={builder.title}
              onChange={(e) => setBuilder({ ...builder, title: e.target.value })}
              placeholder="VD: Từ vựng trọng tâm Unit 4 · ASEAN & Vietnam"
              className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-sm font-bold nb-focus"
            />
          </div>

          <div className="md:col-span-4">
            <label className="block font-display font-extrabold text-xs uppercase text-[#141414] mb-1">
              Thuộc Lớp → Unit *
            </label>
            <select
              value={builder.unitId}
              onChange={(e) => {
                const u = units.find((item) => item.id === e.target.value);
                setBuilder({
                  ...builder,
                  unitId: e.target.value,
                  gradeCode: u?.gradeCode ?? builder.gradeCode,
                });
              }}
              className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-sm font-bold nb-focus"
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

          <div className="md:col-span-3">
            <label className="block font-display font-extrabold text-xs uppercase text-[#141414] mb-1">
              Trạng thái
            </label>
            <select
              value={builder.status}
              onChange={(e) => setBuilder({ ...builder, status: e.target.value as VocabSetStatus })}
              className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-sm font-bold nb-focus"
            >
              <option value="PUBLISHED">Xuất bản (Hiện cho HS)</option>
              <option value="DRAFT">Bản nháp (Chỉ GV thấy)</option>
            </select>
          </div>

          <div className="md:col-span-12">
            <label className="block font-display font-extrabold text-xs uppercase text-[#141414] mb-1">
              Mô tả ngắn
            </label>
            <input
              type="text"
              value={builder.description}
              onChange={(e) => setBuilder({ ...builder, description: e.target.value })}
              placeholder="Ghi chú ngắn giúp học sinh biết mục tiêu bộ từ..."
              className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-sm font-semibold nb-focus"
            />
          </div>
        </div>

        {/* Editable Word Cards */}
        <div className="space-y-4">
          {builder.words.map((w, idx) => (
            <div
              key={w.id}
              className="bg-white border-[3px] border-[#141414] shadow-[4px_4px_0_#141414] p-5 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b-2 border-[#FFF9ED]">
                <div className="flex items-center gap-2">
                  <span className="font-mono-num text-xs font-black px-2 py-0.5 bg-[#141414] text-[#FFE566]">
                    #{idx + 1}
                  </span>
                  {w.term.trim() && (
                    <>
                      <button
                        type="button"
                        onClick={() => speakEnglish(w.term, 'US')}
                        className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#EFF6FF] border border-[#141414] text-[#1D4ED8] font-mono-num text-[11px] font-bold hover:bg-[#DBEAFE]"
                      >
                        <Volume2 className="w-3 h-3" /> US
                      </button>
                      <button
                        type="button"
                        onClick={() => speakEnglish(w.term, 'UK')}
                        className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#ECFDF5] border border-[#141414] text-[#15803D] font-mono-num text-[11px] font-bold hover:bg-[#D1FAE5]"
                      >
                        <Volume2 className="w-3 h-3" /> UK
                      </button>
                    </>
                  )}
                </div>

                {builder.words.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeWord(idx)}
                    aria-label={`Xóa từ số ${idx + 1}`}
                    className="p-1.5 text-[#C81E1E] border border-[#C81E1E] hover:bg-[#FEF2F2]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <div className="md:col-span-4">
                  <label className="block font-mono-num text-[10px] font-bold uppercase text-[#4A443B] mb-1">
                    Từ / Cụm từ tiếng Anh *
                  </label>
                  <input
                    type="text"
                    value={w.term}
                    onChange={(e) => updateWord(idx, { term: e.target.value })}
                    placeholder="VD: cultural exchange"
                    className="w-full bg-white border-2 border-[#141414] px-3 py-1.5 text-sm font-black nb-focus"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-mono-num text-[10px] font-bold uppercase text-[#4A443B] mb-1">
                    Từ loại
                  </label>
                  <select
                    value={w.partOfSpeech}
                    onChange={(e) => updateWord(idx, { partOfSpeech: e.target.value })}
                    className="w-full bg-white border-2 border-[#141414] px-2 py-1.5 text-sm font-bold nb-focus"
                  >
                    {POS_OPTIONS.map((p) => (
                      <option key={p} value={p}>
                        ({p})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-4">
                  <label className="block font-mono-num text-[10px] font-bold uppercase text-[#4A443B] mb-1">
                    Phiên âm IPA
                  </label>
                  <input
                    type="text"
                    value={w.ipa}
                    onChange={(e) => updateWord(idx, { ipa: e.target.value })}
                    placeholder="/ˌkʌltʃərəl ɪksˈtʃeɪndʒ/"
                    className="w-full bg-white border-2 border-[#141414] px-3 py-1.5 font-mono-num text-xs font-bold nb-focus"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block font-mono-num text-[10px] font-bold uppercase text-[#4A443B] mb-1">
                    CEFR
                  </label>
                  <select
                    value={w.level}
                    onChange={(e) => updateWord(idx, { level: e.target.value as CefrLevel })}
                    className="w-full bg-[#FFE566] border-2 border-[#141414] px-2 py-1.5 font-mono-num text-xs font-black nb-focus"
                  >
                    {CEFR_OPTIONS.map((lv) => (
                      <option key={lv} value={lv}>
                        {lv}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-6">
                  <label className="block font-mono-num text-[10px] font-bold uppercase text-[#4A443B] mb-1">
                    Nghĩa tiếng Việt *
                  </label>
                  <input
                    type="text"
                    value={w.meaningVi}
                    onChange={(e) => updateWord(idx, { meaningVi: e.target.value })}
                    placeholder="VD: giao lưu văn hóa"
                    className="w-full bg-[#ECFDF5] border-2 border-[#15803D] px-3 py-1.5 text-sm font-bold text-[#141414] nb-focus"
                  />
                </div>

                <div className="md:col-span-6">
                  <label className="block font-mono-num text-[10px] font-bold uppercase text-[#4A443B] mb-1">
                    Định nghĩa tiếng Anh (tùy chọn)
                  </label>
                  <input
                    type="text"
                    value={w.definitionEn}
                    onChange={(e) => updateWord(idx, { definitionEn: e.target.value })}
                    placeholder="Short English definition..."
                    className="w-full bg-white border-2 border-[#141414] px-3 py-1.5 text-xs font-semibold nb-focus"
                  />
                </div>

                <div className="md:col-span-6">
                  <label className="block font-mono-num text-[10px] font-bold uppercase text-[#4A443B] mb-1">
                    Câu ví dụ tiếng Anh
                  </label>
                  <input
                    type="text"
                    value={w.example}
                    onChange={(e) => updateWord(idx, { example: e.target.value })}
                    placeholder="Students join cultural exchange programmes..."
                    className="w-full bg-[#FFF9ED] border-2 border-[#141414] px-3 py-1.5 text-xs font-semibold nb-focus"
                  />
                </div>

                <div className="md:col-span-6">
                  <label className="block font-mono-num text-[10px] font-bold uppercase text-[#4A443B] mb-1">
                    Dịch nghĩa câu ví dụ
                  </label>
                  <input
                    type="text"
                    value={w.exampleVi}
                    onChange={(e) => updateWord(idx, { exampleVi: e.target.value })}
                    placeholder="Học sinh tham gia các chương trình giao lưu văn hóa..."
                    className="w-full bg-[#FFF9ED] border-2 border-[#141414] px-3 py-1.5 text-xs font-semibold nb-focus"
                  />
                </div>

                <div className="md:col-span-4">
                  <label className="block font-mono-num text-[10px] font-bold uppercase text-[#4A443B] mb-1">
                    Collocations (cách nhau dấu phẩy)
                  </label>
                  <input
                    type="text"
                    value={w.collocations.join(', ')}
                    onChange={(e) =>
                      updateWord(idx, {
                        collocations: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="promote cultural exchange, ..."
                    className="w-full bg-white border border-[#141414] px-2.5 py-1.5 text-xs font-semibold"
                  />
                </div>

                <div className="md:col-span-4">
                  <label className="block font-mono-num text-[10px] font-bold uppercase text-[#4A443B] mb-1">
                    Word Family (cách nhau dấu phẩy)
                  </label>
                  <input
                    type="text"
                    value={w.wordFamily.join(', ')}
                    onChange={(e) =>
                      updateWord(idx, {
                        wordFamily: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="culture (n), cultural (adj), ..."
                    className="w-full bg-white border border-[#141414] px-2.5 py-1.5 text-xs font-semibold"
                  />
                </div>

                <div className="md:col-span-4">
                  <label className="block font-mono-num text-[10px] font-bold uppercase text-[#4A443B] mb-1">
                    Từ đồng nghĩa (cách nhau dấu phẩy)
                  </label>
                  <input
                    type="text"
                    value={w.synonyms.join(', ')}
                    onChange={(e) =>
                      updateWord(idx, {
                        synonyms: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      })
                    }
                    placeholder="cross-cultural interaction, ..."
                    className="w-full bg-white border border-[#141414] px-2.5 py-1.5 text-xs font-semibold"
                  />
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={() =>
              setBuilder((prev) => (prev ? { ...prev, words: [...prev.words, makeEmptyWord()] } : prev))
            }
            className="w-full py-3.5 bg-[#FFE566] text-[#141414] border-[3px] border-dashed border-[#141414] hover:bg-[#FDE047] font-display font-black text-sm flex items-center justify-center gap-2 nb-focus"
          >
            <Plus className="w-5 h-5" />
            <span>Thêm thẻ từ vựng thủ công</span>
          </button>
        </div>
      </div>
    );
  }

  // ==================== RENDER 3-TIER VOCAB TREE ====================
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

      {/* Top Quick Bar (Clean — only Thêm Unit) */}
      <div className="bg-[#FFF9ED] border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-1.5 font-mono-num text-xs font-bold text-[#7B3FD1]">
            <span>{gradeMeta.groupLabel}</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="px-1.5 py-0.5 bg-[#141414] text-[#FFE566]">{gradeMeta.label}</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span>{unitsInGrade.length} Unit</span>
          </div>
          <h2 className="font-display font-black text-xl text-[#141414] mt-1">
            Kho Từ vựng phân cấp: Khối / Lớp → Unit → Bộ từ vựng
          </h2>
        </div>

        <button
          type="button"
          onClick={openAddUnitModal}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#FFE566] text-[#141414] nb-btn nb-focus font-display font-extrabold text-xs"
        >
          <FolderPlus className="w-4 h-4" />
          <span>Thêm Unit</span>
        </button>
      </div>

      {/* Main 3-Tier Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <aside className="lg:col-span-4 xl:col-span-3 bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-4 space-y-4">
          <div className="font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#4A443B] border-b-2 border-[#141414] pb-2">
            Tầng 1 · Chọn Khối / Lớp
          </div>

          {GROUP_META.map((group) => {
            const items = GRADE_LEVELS.filter((g) => g.group === group.code);
            return (
              <div key={group.code} className="space-y-1.5">
                <span
                  className="inline-block font-display font-black text-[11px] uppercase px-2 py-0.5 border border-[#141414]"
                  style={{ backgroundColor: group.badgeBg, color: group.badgeText }}
                >
                  {group.label}
                </span>

                <div className="space-y-1 pl-1">
                  {items.map((g) => {
                    const isSelected = selectedGrade === g.code;
                    const stat = countsByGrade.get(g.code) ?? { units: 0, sets: 0 };
                    return (
                      <button
                        key={g.code}
                        type="button"
                        onClick={() => setSelectedGrade(g.code)}
                        className={`w-full flex items-center justify-between px-3 py-2 border-2 text-left text-xs font-display font-bold transition-all nb-focus ${
                          isSelected
                            ? 'bg-[#141414] text-white border-[#141414] shadow-[3px_3px_0_#7B3FD1]'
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
                              : stat.sets > 0
                                ? 'bg-[#F3E8FF] text-[#7B3FD1] border border-[#7B3FD1]'
                                : 'text-[#6B655B]'
                          }`}
                        >
                          {stat.units}U · {stat.sets}B
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </aside>

        <div className="lg:col-span-8 xl:col-span-9 space-y-5">
          {loading ? (
            <div className="bg-white border-[3px] border-[#141414] p-12 flex items-center justify-center gap-2 font-display font-bold text-sm text-[#4A443B]">
              <Loader2 className="w-5 h-5 animate-spin text-[#7B3FD1]" />
              <span>Đang tải kho từ vựng...</span>
            </div>
          ) : unitsInGrade.length === 0 ? (
            <div className="bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] p-10 text-center space-y-4">
              <div className="w-14 h-14 mx-auto bg-[#F3E8FF] border-2 border-[#141414] shadow-[3px_3px_0_#141414] flex items-center justify-center">
                <Layers className="w-7 h-7 text-[#7B3FD1]" />
              </div>
              <div>
                <h3 className="font-display font-black text-xl text-[#141414]">
                  {gradeMeta.label} chưa có Unit nào
                </h3>
                <p className="text-sm font-semibold text-[#4A443B] mt-1 max-w-md mx-auto">
                  Hãy tạo <strong>Unit đầu tiên</strong> trong <strong>{gradeMeta.label}</strong>{' '}
                  rồi tạo bộ từ vựng bằng AI hoặc rút từ đề thi có sẵn.
                </p>
              </div>
              <button
                type="button"
                onClick={openAddUnitModal}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#7B3FD1] text-white nb-btn nb-focus font-display font-extrabold text-sm"
              >
                <FolderPlus className="w-4 h-4" />
                <span>Tạo Unit đầu tiên cho {gradeMeta.label}</span>
              </button>
            </div>
          ) : (
            unitsInGrade.map((unit) => {
              const unitSets = setsByUnit.get(unit.id) ?? [];
              return (
                <div
                  key={unit.id}
                  className="bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] overflow-hidden"
                >
                  <div className="px-5 py-4 bg-[#FFF9E3] border-b-2 border-[#141414] flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-num text-xs font-black px-2 py-0.5 bg-[#141414] text-[#FFE566]">
                          UNIT {unit.unitNumber}
                        </span>
                        <span className="font-mono-num text-xs font-bold text-[#4A443B]">
                          {gradeMeta.label} · {unitSets.length} bộ từ
                        </span>
                      </div>
                      <h3 className="font-display font-black text-lg text-[#141414] mt-1">
                        {unit.title}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => openCreateSet(unit.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#7B3FD1] text-white nb-btn nb-focus font-display font-extrabold text-xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tạo bộ từ vào Unit {unit.unitNumber}</span>
                    </button>
                  </div>

                  {unitSets.length === 0 ? (
                    <div className="p-6 text-center text-xs font-bold text-[#4A443B]">
                      Unit này chưa có bộ từ vựng nào. Bấm{' '}
                      <button
                        type="button"
                        onClick={() => openCreateSet(unit.id)}
                        className="underline font-display font-extrabold text-[#7B3FD1]"
                      >
                        + Tạo bộ từ vào Unit {unit.unitNumber}
                      </button>{' '}
                      để dùng AI tạo thẻ tự động trong vài giây.
                    </div>
                  ) : (
                    <div className="divide-y-2 divide-[#E5E0D5]">
                      {unitSets.map((s) => (
                        <div
                          key={s.id}
                          className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#FFF9ED]/60"
                        >
                          <div className="space-y-1.5 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`font-mono-num text-[10px] font-bold px-2 py-0.5 border ${
                                  s.status === 'PUBLISHED'
                                    ? 'bg-[#ECFDF5] border-[#15803D] text-[#15803D]'
                                    : 'bg-[#FFFBEB] border-[#9A5B00] text-[#9A5B00]'
                                }`}
                              >
                                {s.status === 'PUBLISHED' ? 'ĐÃ XUẤT BẢN' : 'BẢN NHÁP'}
                              </span>
                              <span className="font-mono-num text-[11px] font-bold text-[#7B3FD1] inline-flex items-center gap-1">
                                <FileText className="w-3 h-3" /> {s.wordCount} từ vựng
                              </span>
                            </div>

                            <h4 className="font-display font-black text-base text-[#141414]">
                              {s.title}
                            </h4>

                            {s.previewTerms.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pt-0.5">
                                {s.previewTerms.map((term) => (
                                  <span
                                    key={term}
                                    className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#F3E8FF] border border-[#141414] text-[#141414]"
                                  >
                                    {term}
                                  </span>
                                ))}
                                {s.wordCount > s.previewTerms.length && (
                                  <span className="font-mono-num text-[11px] font-bold text-[#4A443B] px-1 py-0.5">
                                    +{s.wordCount - s.previewTerms.length} từ khác
                                  </span>
                                )}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => onPracticeSetId(s.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#FFE566] text-[#141414] border-2 border-[#141414] font-display font-extrabold text-xs hover:bg-[#FDE047] nb-focus"
                            >
                              <Play className="w-3.5 h-3.5" />
                              <span>Học thử</span>
                            </button>
                            <button
                              type="button"
                              disabled={busyId === `edit-${s.id}`}
                              onClick={() => openEditSet(s.id)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 bg-white text-[#141414] border-2 border-[#141414] font-display font-bold text-xs hover:bg-[#FFF9ED] nb-focus"
                            >
                              {busyId === `edit-${s.id}` ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Edit3 className="w-3.5 h-3.5" />
                              )}
                              <span>Sửa</span>
                            </button>
                            <button
                              type="button"
                              disabled={busyId === `st-${s.id}`}
                              onClick={() => handleToggleStatus(s)}
                              title={s.status === 'PUBLISHED' ? 'Chuyển sang Bản nháp' : 'Xuất bản cho học sinh'}
                              className="p-2 bg-white border-2 border-[#141414] hover:bg-[#FFF9ED] nb-focus"
                            >
                              {s.status === 'PUBLISHED' ? (
                                <EyeOff className="w-3.5 h-3.5 text-[#9A5B00]" />
                              ) : (
                                <Eye className="w-3.5 h-3.5 text-[#15803D]" />
                              )}
                            </button>
                            <button
                              type="button"
                              disabled={busyId === `del-${s.id}`}
                              onClick={() => handleDeleteSet(s)}
                              aria-label={`Xóa bộ từ ${s.title}`}
                              className="p-2 bg-white border-2 border-[#141414] text-[#C81E1E] hover:bg-[#FEF2F2] nb-focus"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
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

      {/* Create Unit Modal */}
      {unitModalOpen && (
        <div
          className="fixed inset-0 z-[900] bg-black/55 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setUnitModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white border-[3px] border-[#141414] shadow-[8px_8px_0_#141414] overflow-hidden"
          >
            <div className="bg-[#FFF9ED] border-b-[3px] border-[#141414] px-5 py-4 flex items-center justify-between">
              <div>
                <div className="font-mono-num text-[10px] font-bold uppercase text-[#536632]">
                  {gradeMeta.groupLabel} · {gradeMeta.label}
                </div>
                <h3 className="font-display font-black text-lg text-[#141414]">
                  Tạo Unit mới cho {gradeMeta.label}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setUnitModalOpen(false)}
                className="w-8 h-8 bg-white border-2 border-[#141414] flex items-center justify-center hover:bg-[#FFE566]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateUnit} className="p-5 space-y-4">
              {unitError && (
                <div className="p-3 bg-[#FEF2F2] border-2 border-[#C81E1E] text-[#C81E1E] text-xs font-bold">
                  {unitError}
                </div>
              )}

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-display font-extrabold text-xs uppercase mb-1">
                    Số Unit
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={unitNumberInput}
                    onChange={(e) => setUnitNumberInput(e.target.value)}
                    className="w-full bg-white border-2 border-[#141414] px-3 py-2 font-mono-num text-sm font-bold"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block font-display font-extrabold text-xs uppercase mb-1">
                    Tên chủ đề Unit *
                  </label>
                  <input
                    type="text"
                    required
                    value={unitTitleInput}
                    onChange={(e) => setUnitTitleInput(e.target.value)}
                    placeholder="VD: ASEAN and Vietnam"
                    className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-sm font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-display font-extrabold text-xs uppercase mb-1">
                  Mô tả ngắn
                </label>
                <input
                  type="text"
                  value={unitDescInput}
                  onChange={(e) => setUnitDescInput(e.target.value)}
                  placeholder="Ghi chú nội dung của Unit..."
                  className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-sm font-semibold"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUnitModalOpen(false)}
                  className="px-4 py-2 bg-white border-2 border-[#141414] font-display font-bold text-xs uppercase"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingUnit}
                  className="px-5 py-2 bg-[#141414] text-white nb-btn font-display font-extrabold text-xs uppercase"
                >
                  {savingUnit ? 'Đang tạo...' : 'Tạo Unit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
