import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  Loader2,
  Lock,
  Maximize2,
  Shield,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import {
  resolveAntiCheatConfig,
  type AntiCheatConfig,
} from '../types/lms';
import {
  getIsInFullscreen,
  isFullscreenSupported,
  requestExamFullscreen,
} from '../hooks/useExamProctor';
import { PixelAstroCarrotDuo } from './PixelArtwork';

interface StudentNameGateModalProps {
  suggestedName?: string;
  examTitle?: string;
  antiCheatConfig?: Partial<AntiCheatConfig> | null;
  submitting?: boolean;
  externalError?: string | null;
  onConfirm: (fullName: string) => void;
  onCancel: () => void;
}

export const StudentNameGateModal: React.FC<StudentNameGateModalProps> = ({
  suggestedName,
  examTitle,
  antiCheatConfig,
  submitting = false,
  externalError = null,
  onConfirm,
  onCancel,
}) => {
  const [nameInput, setNameInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const fullscreenSupported = useMemo(() => isFullscreenSupported(), []);
  const cfg = useMemo(() => resolveAntiCheatConfig(antiCheatConfig), [antiCheatConfig]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const cleaned = nameInput.trim().replace(/\s+/g, ' ');
  const isValid = cleaned.length >= 2;
  const displayError = validationError || externalError;

  const isProctored = cfg.mode !== 'RELAXED';
  const willRequestFullscreen = isProctored && cfg.requireFullscreen && fullscreenSupported;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (cleaned.length < 2) {
      setValidationError('Vui lòng nhập đầy đủ họ và tên (ít nhất 2 ký tự) trước khi làm bài.');
      inputRef.current?.focus();
      return;
    }
    setValidationError(null);

    // CRITICAL: Trigger fullscreen synchronously inside the user gesture event handler
    // BEFORE awaiting startAttemptApi so browsers grant activation immediately.
    if (willRequestFullscreen && !getIsInFullscreen()) {
      void requestExamFullscreen();
    }

    onConfirm(cleaned);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#FFF9ED]">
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

      {/* Frosted Blurred Backdrop + Mandatory Full-Name & Security Briefing Modal */}
      <div className="fixed inset-0 z-[900] bg-[#141414]/55 backdrop-blur-md flex items-center justify-center p-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="student-name-gate-title"
          className="w-full max-w-lg max-h-[92vh] overflow-y-auto bg-white border-[3px] border-[#141414] shadow-[8px_8px_0_#141414]"
        >
          {/* Header */}
          <div className="bg-[#FFF9ED] border-b-[3px] border-[#141414] px-6 py-4 flex items-center gap-3">
            <PixelAstroCarrotDuo className="scale-75 -ml-2 shrink-0" mood="focused" />
            <div className="min-w-0">
              <h2
                id="student-name-gate-title"
                className="font-display font-black text-lg text-[#141414] leading-tight"
              >
                Xác nhận danh tính vào phòng thi
              </h2>
              <p className="text-xs font-bold text-[#4A443B] mt-0.5 truncate">
                {examTitle || 'Thông tin bắt buộc để lưu kết quả & bảng điểm'}
              </p>
            </div>
          </div>

          {/* Form Body */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Exam Security Briefing ("Quy chế phòng thi") */}
            <div
              className={`border-2 border-[#141414] shadow-[3px_3px_0_#141414] p-3.5 space-y-2.5 ${
                cfg.mode === 'STRICT'
                  ? 'bg-[#FEF2F2]'
                  : cfg.mode === 'MONITORED'
                    ? 'bg-[#FFF9E3]'
                    : 'bg-[#ECFDF5]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="inline-flex items-center gap-1.5 font-display font-black text-xs uppercase text-[#141414]">
                  {cfg.mode === 'STRICT' ? (
                    <ShieldAlert className="w-4 h-4 text-[#C81E1E]" />
                  ) : cfg.mode === 'MONITORED' ? (
                    <ShieldCheck className="w-4 h-4 text-[#7B3FD1]" />
                  ) : (
                    <Shield className="w-4 h-4 text-[#15803D]" />
                  )}
                  <span>Quy chế phòng thi</span>
                </div>

                <span
                  className={`font-mono-num text-[10px] font-black uppercase px-2 py-0.5 border-2 border-[#141414] ${
                    cfg.mode === 'STRICT'
                      ? 'bg-[#C81E1E] text-white'
                      : cfg.mode === 'MONITORED'
                        ? 'bg-[#FFE566] text-[#141414]'
                        : 'bg-[#15803D] text-white'
                  }`}
                >
                  {cfg.mode === 'STRICT'
                    ? `Thi nghiêm ngặt · Tối đa ${cfg.maxViolations} lỗi`
                    : cfg.mode === 'MONITORED'
                      ? 'Giám sát phòng thi'
                      : 'Luyện tập tự do'}
                </span>
              </div>

              {cfg.mode === 'RELAXED' ? (
                <p className="text-xs font-bold text-[#1F1D1A] leading-snug">
                  Bài làm ở chế độ tự do: không bắt buộc toàn màn hình, phù hợp để ôn tập kiến thức.
                </p>
              ) : (
                <ul className="space-y-1.5 text-xs font-bold text-[#1F1D1A]">
                  {cfg.requireFullscreen && (
                    <li className="flex items-start gap-2">
                      <Maximize2 className="w-3.5 h-3.5 text-[#141414] shrink-0 mt-0.5" />
                      <span>
                        {fullscreenSupported
                          ? 'Màn hình sẽ tự động chuyển sang Toàn màn hình khi bắt đầu. Nhấn ESC để thoát sẽ bị ghi nhận vi phạm.'
                          : 'Thiết bị di động sẽ bật Chế độ Tập trung (Focus Mode). Vui lòng giữ nguyên tab phòng thi.'}
                      </span>
                    </li>
                  )}
                  <li className="flex items-start gap-2">
                    <Eye className="w-3.5 h-3.5 text-[#7B3FD1] shrink-0 mt-0.5" />
                    <span>
                      Không chuyển tab, rời cửa sổ sang ứng dụng khác hoặc chia đôi màn hình trong lúc thi.
                    </span>
                  </li>
                  {cfg.blockCopyPaste && (
                    <li className="flex items-start gap-2">
                      <Lock className="w-3.5 h-3.5 text-[#B85600] shrink-0 mt-0.5" />
                      <span>
                        Đã vô hiệu hóa Copy/Paste, chuột phải và phím tắt DevTools.
                        {cfg.enableWatermark ? ' Watermark danh tính sẽ hiển thị trên bài thi.' : ''}
                      </span>
                    </li>
                  )}
                  {cfg.mode === 'STRICT' && (
                    <li className="mt-1 p-2 bg-white border-2 border-[#C81E1E] text-[#C81E1E] font-extrabold flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        Chế độ nghiêm ngặt: Hệ thống tự động thu bài và chấm điểm ngay khi vượt quá{' '}
                        <strong className="font-mono-num">{cfg.maxViolations}</strong> lần vi phạm!
                      </span>
                    </li>
                  )}
                </ul>
              )}
            </div>

            {/* Full Name Input */}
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
                <span className="px-4 sm:px-5 py-2.5 font-display font-extrabold text-xs sm:text-sm uppercase tracking-wide">
                  {submitting
                    ? 'Đang mở đề...'
                    : willRequestFullscreen
                      ? 'Vào thi toàn màn hình'
                      : 'Bắt đầu làm bài'}
                </span>
                <span className="w-10 flex items-center justify-center bg-[#FF9F1C] text-[#141414] border-l-2 border-[#141414]">
                  {submitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : willRequestFullscreen ? (
                    <Maximize2 className="w-4 h-4 stroke-[2.5]" />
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
