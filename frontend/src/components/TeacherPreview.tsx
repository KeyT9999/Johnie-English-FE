import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCheck,
  CheckCircle2,
  Clock,
  Copy,
  FileSpreadsheet,
  FileUp,
  Layers,
  Loader2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Users,
} from 'lucide-react';
import type { ExamData, OptionId, SectionCode } from '../types/exam';
import { RichText } from './RichText';

interface TeacherPreviewProps {
  exam: ExamData;
  onUpdateAnswerKey: (questionId: number, newCorrect: OptionId) => void;
  onToggleVerifyQuestion: (questionId: number) => void;
  onVerifyAllQuestions: () => void;
  onOpenExamAsStudent: () => void;
}

const PIPELINE_STEPS = [
  { id: 1, label: '1. Trích xuất PDF', desc: 'Đọc 8 trang, giữ nguyên in đậm/gạch chân & dấu [I]-[IV]' },
  { id: 2, label: '2. AI Phân tích cấu trúc', desc: 'Nhận diện 6 Section, 4 đoạn đọc dùng chung & 40 câu' },
  { id: 3, label: '3. Tạo JSON & Gợi ý đáp án', desc: 'Sinh cấu trúc MongoDB Document + lời giải tiếng Việt' },
  { id: 4, label: '4. Giáo viên duyệt & Giao lớp', desc: 'Xác nhận đáp án chuẩn trước khi xuất bản phiên bản đề' },
];

export const TeacherPreview: React.FC<TeacherPreviewProps> = ({
  exam,
  onUpdateAnswerKey,
  onToggleVerifyQuestion,
  onVerifyAllQuestions,
  onOpenExamAsStudent,
}) => {
  const [selectedSection, setSelectedSection] = useState<'ALL' | SectionCode>('A');
  const [copiedCode, setCopiedCode] = useState(false);
  const [simulatingStep, setSimulatingStep] = useState<number>(4);
  const [isSimulating, setIsSimulating] = useState(false);
  const [durationConfig, setDurationConfig] = useState(50);
  const [showExplainAfterSubmit, setShowExplainAfterSubmit] = useState(true);
  const [shuffleOptions, setShuffleOptions] = useState(false);

  const verifiedCount = useMemo(
    () => exam.questions.filter((q) => q.verified).length,
    [exam.questions]
  );

  const filteredQuestions = useMemo(() => {
    if (selectedSection === 'ALL') return exam.questions;
    return exam.questions.filter((q) => q.sectionId === selectedSection);
  }, [exam.questions, selectedSection]);

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText('ENG11-U4');
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    }
  };

  const runImportSimulation = () => {
    if (isSimulating) return;
    setIsSimulating(true);
    setSimulatingStep(1);
    window.setTimeout(() => setSimulatingStep(2), 700);
    window.setTimeout(() => setSimulatingStep(3), 1500);
    window.setTimeout(() => {
      setSimulatingStep(4);
      setIsSimulating(false);
    }, 2300);
  };

  return (
    <div className="min-h-screen bg-[#F4F1EA] pb-16 pt-6">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header Row — Clean Restrained Neo-Brutalism for Teacher Productivity */}
        <div className="bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 mb-1.5">
              <span className="font-mono-num text-xs font-bold px-2 py-0.5 bg-[#141414] text-white">
                TEACHER STUDIO · PREVIEW
              </span>
              <span className="font-mono-num text-xs font-bold px-2 py-0.5 bg-[#ECFDF5] text-[#15803D] border border-[#15803D]">
                ĐỒNG BỘ LIVE VỚI PHÒNG THI
              </span>
            </div>
            <h1 className="font-display font-black text-2xl sm:text-3xl text-[#141414]">
              AI Import Đề PDF & Duyệt Đáp Án Giáo Viên
            </h1>
            <p className="text-sm font-semibold text-[#4A443B] mt-1">
              Mọi thay đổi đáp án giáo viên chỉnh ở đây sẽ cập nhật ngay sang bộ chấm điểm của
              Phòng làm bài Học sinh.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onVerifyAllQuestions}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#ECFDF5] text-[#15803D] nb-btn nb-focus font-display font-extrabold text-sm"
            >
              <CheckCheck className="w-4 h-4" />
              <span>Duyệt toàn bộ ({verifiedCount}/40)</span>
            </button>
            <button
              type="button"
              onClick={onOpenExamAsStudent}
              className="inline-flex items-stretch nb-btn nb-focus bg-[#141414] text-white"
            >
              <span className="w-10 flex items-center justify-center bg-[#FF9F1C] text-[#141414] border-r-2 border-[#141414]">
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </span>
              <span className="px-4 py-2.5 font-display font-extrabold text-sm">
                Xem thử như Học sinh
              </span>
            </button>
          </div>
        </div>

        {/* 4 Clean KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#FFF9ED] nb-card-sm p-4">
            <div className="flex items-center justify-between text-xs font-mono-num font-bold text-[#4A443B]">
              <span>NGUỒN PDF</span>
              <FileSpreadsheet className="w-4 h-4 text-[#536632]" />
            </div>
            <div className="font-mono-num font-black text-2xl text-[#141414] mt-1">
              {exam.sourcePages} trang
            </div>
            <div className="text-xs font-bold text-[#4A443B] truncate mt-0.5">{exam.sourceFile}</div>
          </div>

          <div className="bg-[#FFF9ED] nb-card-sm p-4">
            <div className="flex items-center justify-between text-xs font-mono-num font-bold text-[#4A443B]">
              <span>CẤU TRÚC ĐỀ</span>
              <Layers className="w-4 h-4 text-[#2F63E0]" />
            </div>
            <div className="font-mono-num font-black text-2xl text-[#141414] mt-1">
              6 Phần · 40 Câu
            </div>
            <div className="text-xs font-bold text-[#4A443B] mt-0.5">4 đoạn đọc dùng chung</div>
          </div>

          <div className="bg-[#FFF9ED] nb-card-sm p-4">
            <div className="flex items-center justify-between text-xs font-mono-num font-bold text-[#4A443B]">
              <span>ĐÁP ÁN ĐÃ DUYỆT</span>
              <ShieldCheck className="w-4 h-4 text-[#15803D]" />
            </div>
            <div className="font-mono-num font-black text-2xl text-[#15803D] mt-1">
              {verifiedCount} / {exam.totalQuestions}
            </div>
            <div className="text-xs font-bold text-[#4A443B] mt-0.5">
              Bấm vào nút A/B/C/D để sửa trực tiếp
            </div>
          </div>

          <div className="bg-[#FFF9ED] nb-card-sm p-4">
            <div className="flex items-center justify-between text-xs font-mono-num font-bold text-[#4A443B]">
              <span>MÃ LỚP HỌC</span>
              <Users className="w-4 h-4 text-[#B85600]" />
            </div>
            <div className="flex items-center justify-between mt-1">
              <span className="font-mono-num font-black text-2xl text-[#141414]">ENG11-U4</span>
              <button
                type="button"
                onClick={handleCopyCode}
                className="inline-flex items-center gap-1 px-2 py-1 bg-white border-2 border-[#141414] text-xs font-bold hover:bg-[#FFE566] nb-focus"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? 'Đã chép' : 'Chép'}</span>
              </button>
            </div>
            <div className="text-xs font-bold text-[#4A443B] mt-0.5">Lớp 11A · 32 học sinh</div>
          </div>
        </div>

        {/* AI PDF Import Pipeline Visualizer + Assignment Settings */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Pipeline Panel */}
          <div className="lg:col-span-8 bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display font-black text-lg text-[#141414] flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#ED7A13]" />
                  Quy trình AI chuyển PDF → Đề tương tác
                </h2>
                <p className="text-xs font-bold text-[#4A443B] mt-0.5">
                  File nguồn: <span className="font-mono-num text-[#141414]">{exam.sourceFile}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={runImportSimulation}
                disabled={isSimulating}
                className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#FFE566] text-[#141414] nb-btn nb-focus font-display font-extrabold text-xs"
              >
                {isSimulating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Đang phân tích PDF...
                  </>
                ) : (
                  <>
                    <FileUp className="w-4 h-4" /> Chạy mô phỏng AI Import
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {PIPELINE_STEPS.map((step) => {
                const done = simulatingStep >= step.id && (!isSimulating || simulatingStep > step.id);
                const active = isSimulating && simulatingStep === step.id;
                return (
                  <div
                    key={step.id}
                    className={`p-3 border-2 border-[#141414] transition-colors ${
                      active
                        ? 'bg-[#FFE566]'
                        : done
                          ? 'bg-[#ECFDF5] border-[#15803D]'
                          : 'bg-[#F4F1EA]'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-display font-extrabold text-xs text-[#141414]">
                        {step.label}
                      </span>
                      {active ? (
                        <Loader2 className="w-4 h-4 animate-spin text-[#141414] shrink-0" />
                      ) : done ? (
                        <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
                      ) : null}
                    </div>
                    <p className="text-[11.5px] font-semibold text-[#4A443B] leading-snug">
                      {step.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Assignment Settings Preview */}
          <div className="lg:col-span-4 bg-[#FFF9E3] border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-5 space-y-4">
            <h2 className="font-display font-black text-lg text-[#141414] flex items-center gap-2">
              <SlidersHorizontal className="w-5 h-5 text-[#536632]" />
              Cấu hình giao bài
            </h2>

            <div className="space-y-3 text-sm font-bold">
              <div>
                <label
                  htmlFor="exam-duration"
                  className="block font-display text-xs uppercase text-[#4A443B] mb-1"
                >
                  Thời gian làm bài (phút)
                </label>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#4A443B]" />
                  <select
                    id="exam-duration"
                    value={durationConfig}
                    onChange={(e) => setDurationConfig(Number(e.target.value))}
                    className="flex-1 bg-white border-2 border-[#141414] px-3 py-1.5 font-mono-num font-bold text-sm nb-focus"
                  >
                    <option value={45}>45 phút</option>
                    <option value={50}>50 phút (Chuẩn THPT 2025)</option>
                    <option value={60}>60 phút</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center justify-between gap-2 p-2.5 bg-white border-2 border-[#141414] cursor-pointer">
                <span className="text-xs">Hiện giải thích sau khi nộp bài</span>
                <input
                  type="checkbox"
                  checked={showExplainAfterSubmit}
                  onChange={(e) => setShowExplainAfterSubmit(e.target.checked)}
                  className="w-4 h-4 accent-[#536632]"
                />
              </label>

              <label className="flex items-center justify-between gap-2 p-2.5 bg-white border-2 border-[#141414] cursor-pointer">
                <span className="text-xs">Trộn thứ tự đáp án A/B/C/D</span>
                <input
                  type="checkbox"
                  checked={shuffleOptions}
                  onChange={(e) => setShuffleOptions(e.target.checked)}
                  className="w-4 h-4 accent-[#536632]"
                />
              </label>
            </div>
          </div>
        </div>

        {/* ==================== QUESTION BANK & ANSWER KEY VERIFICATION ==================== */}
        <div className="bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414]">
          <div className="p-5 border-b-2 border-[#141414] flex flex-wrap items-center justify-between gap-3 bg-[#FFF9ED]">
            <div>
              <h2 className="font-display font-black text-xl text-[#141414]">
                Kiểm duyệt 40 câu hỏi & Bảng đáp án
              </h2>
              <p className="text-xs font-bold text-[#4A443B] mt-0.5">
                File PDF gốc không kèm đáp án — AI đã gợi ý đáp án & lời giải. Giáo viên có thể đổi
                đáp án đúng bằng 1 click.
              </p>
            </div>

            {/* Section Filter Tabs */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setSelectedSection('ALL')}
                className={`px-3 py-1.5 border-2 border-[#141414] font-mono-num text-xs font-bold nb-focus ${
                  selectedSection === 'ALL'
                    ? 'bg-[#141414] text-white'
                    : 'bg-white text-[#141414] hover:bg-[#FFE566]'
                }`}
              >
                Tất cả (40)
              </button>
              {exam.sections.map((sec) => (
                <button
                  key={sec.code}
                  type="button"
                  onClick={() => setSelectedSection(sec.code)}
                  className={`px-2.5 py-1.5 border-2 border-[#141414] font-mono-num text-xs font-bold nb-focus ${
                    selectedSection === sec.code
                      ? 'bg-[#141414] text-white'
                      : 'bg-white text-[#141414] hover:bg-[#FFE566]'
                  }`}
                >
                  {sec.code} ({sec.questionIds.length})
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y-2 divide-[#E5E0D5]">
            {filteredQuestions.map((q) => (
              <div key={q.id} className="p-5 hover:bg-[#FFF9ED]/60 transition-colors">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono-num text-xs font-black px-2 py-0.5 bg-[#141414] text-white">
                        Câu {String(q.id).padStart(2, '0')}
                      </span>
                      <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#EFF6FF] text-[#1D4ED8] border border-[#1D4ED8]">
                        Phần {q.sectionId}
                      </span>
                      <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#F4F1EA] text-[#4A443B] border border-[#141414]">
                        {q.tag}
                      </span>
                    </div>

                    <p className="font-body font-bold text-sm text-[#141414]">
                      <RichText text={q.prompt} />
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {q.options.map((opt) => {
                        const isKey = q.correctOptionId === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => onUpdateAnswerKey(q.id, opt.id)}
                            title="Bấm để chọn làm đáp án đúng"
                            className={`text-left flex items-center gap-2 px-3 py-2 border-2 text-xs font-bold transition-colors nb-focus ${
                              isKey
                                ? 'bg-[#ECFDF5] border-[#15803D] text-[#141414]'
                                : 'bg-white border-[#D6D1C7] text-[#4A443B] hover:border-[#141414]'
                            }`}
                          >
                            <span
                              className={`w-5 h-5 flex items-center justify-center font-mono-num text-[11px] font-black border shrink-0 ${
                                isKey
                                  ? 'bg-[#15803D] text-white border-[#15803D]'
                                  : 'bg-[#F4F1EA] text-[#141414] border-[#141414]'
                              }`}
                            >
                              {opt.id}
                            </span>
                            <span className="truncate">{opt.text}</span>
                          </button>
                        );
                      })}
                    </div>

                    <p className="text-xs font-semibold text-[#4A443B] bg-[#F4F1EA] px-3 py-2 border-l-4 border-[#536632]">
                      <strong className="text-[#141414]">Lời giải:</strong> {q.explanation}
                    </p>
                  </div>

                  {/* Verify Toggle */}
                  <div className="shrink-0 flex md:flex-col items-end justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleVerifyQuestion(q.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 border-2 font-display font-extrabold text-xs nb-focus ${
                        q.verified
                          ? 'bg-[#ECFDF5] text-[#15803D] border-[#15803D]'
                          : 'bg-[#FFFBEB] text-[#9A5B00] border-[#9A5B00]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{q.verified ? 'Đã duyệt' : 'Chờ duyệt'}</span>
                    </button>
                    <span className="font-mono-num text-[11px] font-bold text-[#4A443B]">
                      Đáp án: <strong className="text-[#15803D]">{q.correctOptionId}</strong>
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
