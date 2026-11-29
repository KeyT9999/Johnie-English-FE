import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, Loader2, UserCheck } from 'lucide-react';
import { PixelAstroCarrotDuo } from './PixelArtwork';

interface StudentNameGateModalProps {
  suggestedName?: string;
  submitting?: boolean;
  externalError?: string | null;
  onConfirm: (fullName: string) => void;
  onCancel: () => void;
}

export const StudentNameGateModal: React.FC<StudentNameGateModalProps> = ({
  suggestedName,
  submitting = false,
  externalError = null,
  onConfirm,
  onCancel,
}) => {
  const [nameInput, setNameInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const cleaned = nameInput.trim().replace(/\s+/g, ' ');
  const isValid = cleaned.length >= 2;
  const displayError = validationError || externalError;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (cleaned.length < 2) {
      setValidationError('Vui lòng nhập đầy đủ họ và tên (ít nhất 2 ký tự) trước khi làm bài.');
      inputRef.current?.focus();
      return;
    }
    setValidationError(null);
    onConfirm(cleaned);
  };

  return (
    <div className="relative min-h-[calc(100vh-68px)] overflow-hidden bg-[#FFF9ED]">
      {/* Blurred Exam Room Background Preview (non-interactive until student confirms name) */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none blur-[6px] scale-[1.01] opacity-85"
      >
        {/* Fake Exam Top Bar */}
        <div className="bg-[#4E612F] text-white border-b-[3px] border-[#141414] px-6 py-4">
          <div className="max-w-[1320px] mx-auto flex items-center justify-between gap-4">
            <div className="space-y-1.5">
              <div className="h-3 w-36 bg-[#FFE566]/80" />
              <div className="h-6 w-72 bg-white/85" />
            </div>
            <div className="flex items-center gap-3">
              <div className="h-10 w-28 bg-[#141414] border-2 border-[#FFE566]" />
              <div className="h-10 w-24 bg-[#FF9F1C] border-2 border-[#141414]" />
            </div>
          </div>
        </div>

        {/* Fake Split 2-Column Reading + Questions Skeleton */}
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <div className="h-6 w-12 bg-[#2F63E0] border-2 border-[#141414]" />
              <div className="h-5 w-48 bg-[#141414]/20" />
            </div>
            <div className="space-y-2.5">
              <div className="h-4 w-full bg-[#D6D1C7]" />
              <div className="h-4 w-11/12 bg-[#D6D1C7]" />
              <div className="h-4 w-full bg-[#D6D1C7]" />
              <div className="h-4 w-4/5 bg-[#D6D1C7]" />
              <div className="h-4 w-full bg-[#D6D1C7]" />
              <div className="h-4 w-5/6 bg-[#D6D1C7]" />
              <div className="h-4 w-full bg-[#D6D1C7]" />
              <div className="h-4 w-3/4 bg-[#D6D1C7]" />
            </div>
          </div>

          <div className="lg:col-span-6 space-y-4">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="bg-white border-[3px] border-[#141414] shadow-[5px_5px_0_#141414] p-5 space-y-3"
              >
                <div className="flex items-center gap-2">
                  <div className="h-6 w-16 bg-[#FFE566] border-2 border-[#141414]" />
                  <div className="h-4 w-56 bg-[#141414]/20" />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="h-10 bg-[#FFF9ED] border-2 border-[#141414]/40" />
                  <div className="h-10 bg-[#FFF9ED] border-2 border-[#141414]/40" />
                  <div className="h-10 bg-[#FFF9ED] border-2 border-[#141414]/40" />
                  <div className="h-10 bg-[#FFF9ED] border-2 border-[#141414]/40" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Frosted Blurred Backdrop + Mandatory Full-Name Modal */}
      <div className="fixed inset-0 z-[900] bg-[#141414]/50 backdrop-blur-md flex items-center justify-center p-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="student-name-gate-title"
          className="w-full max-w-md bg-white border-[3px] border-[#141414] shadow-[8px_8px_0_#141414] overflow-hidden"
        >
          {/* Header */}
          <div className="bg-[#FFF9ED] border-b-[3px] border-[#141414] px-6 py-4 flex items-center gap-3">
            <PixelAstroCarrotDuo className="scale-75 -ml-2 shrink-0" mood="focused" />
            <div>
              <h2
                id="student-name-gate-title"
                className="font-display font-black text-lg text-[#141414] leading-tight"
              >
                Nhập họ và tên để làm bài
              </h2>
              <p className="text-xs font-bold text-[#4A443B] mt-0.5">
                Thông tin bắt buộc để lưu kết quả & bảng điểm
              </p>
            </div>
          </div>

          {/* Form Body */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="exam-student-fullname"
                className="flex items-center gap-1.5 font-display font-extrabold text-xs uppercase text-[#141414]"
              >
                <UserCheck className="w-4 h-4 text-[#536632]" />
                <span>
                  Họ và tên học sinh <span className="text-[#C81E1E]">*</span>
                </span>
              </label>

              <input
                ref={inputRef}
                id="exam-student-fullname"
                type="text"
                required
                minLength={2}
                maxLength={100}
                autoComplete="name"
                disabled={submitting}
                value={nameInput}
                onChange={(e) => {
                  setNameInput(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="Nhập đầy đủ họ và tên (VD: Nguyễn Minh Anh)"
                className="w-full bg-white border-2 border-[#141414] px-3.5 py-3 text-sm font-bold text-[#141414] placeholder:text-[#6B655B] placeholder:font-semibold nb-focus"
              />

              {suggestedName && cleaned !== suggestedName && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setNameInput(suggestedName);
                    setValidationError(null);
                    inputRef.current?.focus();
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#536632] hover:underline pt-0.5"
                >
                  <span>Điền nhanh theo hồ sơ:</span>
                  <span className="px-1.5 py-0.5 bg-[#FFF9ED] border border-[#141414] text-[#141414]">
                    {suggestedName}
                  </span>
                </button>
              )}
            </div>

            {displayError && (
              <div
                role="alert"
                className="p-3 bg-[#FEF2F2] border-2 border-[#C81E1E] text-[#C81E1E] text-xs font-bold flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{displayError}</span>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={onCancel}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white border-2 border-[#141414] font-display font-bold text-xs uppercase text-[#141414] hover:bg-[#FFF9ED] nb-focus disabled:opacity-50"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Quay lại</span>
              </button>

              <button
                type="submit"
                disabled={!isValid || submitting}
                className="inline-flex items-stretch nb-btn nb-focus bg-[#141414] text-white disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <span className="px-5 py-2.5 font-display font-extrabold text-sm uppercase tracking-wide">
                  {submitting ? 'Đang mở đề...' : 'Next'}
                </span>
                <span className="w-10 flex items-center justify-center bg-[#FF9F1C] text-[#141414] border-l-2 border-[#141414]">
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  )}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
