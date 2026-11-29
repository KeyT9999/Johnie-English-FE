import React, { useCallback, useEffect, useState } from 'react';
import { Megaphone, Send, X } from 'lucide-react';
import { GS11_UNIT4_EXAM } from './data/gs11Unit4Exam';
import type {
  ExamAttemptState,
  ExamData,
  MistakeItem,
  OptionId,
  SectionCode,
} from './types/exam';
import { Navbar, type AppView } from './components/Navbar';
import { StudentPortal } from './components/StudentPortal';
import { ExamRoom } from './components/ExamRoom';
import { TeacherPreview } from './components/TeacherPreview';

const STORAGE_KEY_ATTEMPT = 'je_demo_gs11_u4_attempt_v1';
const STORAGE_KEY_MISTAKES = 'je_demo_gs11_u4_mistakes_v1';

const createFreshAttempt = (durationMinutes: number): ExamAttemptState => ({
  answers: {},
  flagged: [],
  remainingSeconds: durationMinutes * 60,
  submitted: false,
  submittedAt: null,
  timeSpentSeconds: 0,
});

export function App() {
  const [activeView, setActiveView] = useState<AppView>('portal');
  const [launchSection, setLaunchSection] = useState<SectionCode>('A');
  const [exam, setExam] = useState<ExamData>(GS11_UNIT4_EXAM);

  const [attempt, setAttempt] = useState<ExamAttemptState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_ATTEMPT);
      if (raw) return JSON.parse(raw) as ExamAttemptState;
    } catch {
      // ignore storage errors
    }
    return createFreshAttempt(GS11_UNIT4_EXAM.durationMinutes);
  });

  const [mistakes, setMistakes] = useState<MistakeItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_MISTAKES);
      if (raw) return JSON.parse(raw) as MistakeItem[];
    } catch {
      // ignore storage errors
    }
    return [];
  });

  // Feedback FAB Modal
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackName, setFeedbackName] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);

  // Always reset scroll cleanly to top whenever switching top-level views
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeView]);

  // Persist attempt & mistakes automatically
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_ATTEMPT, JSON.stringify(attempt));
    } catch {
      // ignore quota errors
    }
  }, [attempt]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_MISTAKES, JSON.stringify(mistakes));
    } catch {
      // ignore quota errors
    }
  }, [mistakes]);

  const handleStartExam = (sectionId: SectionCode = 'A') => {
    setLaunchSection(sectionId);
    setActiveView('exam');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectAnswer = useCallback((questionId: number, optionId: OptionId) => {
    setAttempt((prev) => {
      if (prev.submitted) return prev;
      return {
        ...prev,
        answers: {
          ...prev.answers,
          [questionId]: optionId,
        },
      };
    });
  }, []);

  const handleToggleFlag = useCallback((questionId: number) => {
    setAttempt((prev) => {
      if (prev.submitted) return prev;
      const exists = prev.flagged.includes(questionId);
      return {
        ...prev,
        flagged: exists
          ? prev.flagged.filter((id) => id !== questionId)
          : [...prev.flagged, questionId],
      };
    });
  }, []);

  const handleTickTimer = useCallback(() => {
    setAttempt((prev) => {
      if (prev.submitted) return prev;
      const nextRemaining = Math.max(0, prev.remainingSeconds - 1);
      return {
        ...prev,
        remainingSeconds: nextRemaining,
        timeSpentSeconds: prev.timeSpentSeconds + 1,
      };
    });
  }, []);

  const handleDemoAutoFill = useCallback(() => {
    // Realistic demo sample: 34 correct + 6 intentional mistakes across all 6 sections
    const intentionalWrongIds = new Set([4, 12, 16, 21, 27, 35]);
    const sampleAnswers: Record<number, OptionId> = {};
    const allOpts: OptionId[] = ['A', 'B', 'C', 'D'];

    exam.questions.forEach((q) => {
      if (intentionalWrongIds.has(q.id)) {
        const wrongOpt = allOpts.find((o) => o !== q.correctOptionId) ?? 'A';
        sampleAnswers[q.id] = wrongOpt;
      } else {
        sampleAnswers[q.id] = q.correctOptionId;
      }
    });

    setAttempt((prev) => ({
      ...prev,
      answers: sampleAnswers,
      flagged: [12, 27],
      timeSpentSeconds: Math.max(prev.timeSpentSeconds, 1142), // 19:02 realistic demo duration
      remainingSeconds: Math.min(prev.remainingSeconds, exam.durationMinutes * 60 - 1142),
    }));
  }, [exam]);

  const handleSubmitExam = useCallback(() => {
    setAttempt((prev) => {
      const wrongItems: MistakeItem[] = exam.questions
        .filter((q) => prev.answers[q.id] !== q.correctOptionId)
        .map((q) => ({
          questionId: q.id,
          selectedOptionId: prev.answers[q.id],
          savedAt: new Date().toISOString(),
        }));

      setMistakes(wrongItems);

      return {
        ...prev,
        submitted: true,
        submittedAt: new Date().toISOString(),
      };
    });
  }, [exam.questions]);

  const handleResetExam = useCallback(() => {
    setAttempt(createFreshAttempt(exam.durationMinutes));
    setMistakes([]);
  }, [exam.durationMinutes]);

  const handleToggleMistake = useCallback(
    (questionId: number) => {
      setMistakes((prev) => {
        const exists = prev.some((m) => m.questionId === questionId);
        if (exists) return prev.filter((m) => m.questionId !== questionId);
        return [
          ...prev,
          {
            questionId,
            selectedOptionId: attempt.answers[questionId],
            savedAt: new Date().toISOString(),
          },
        ];
      });
    },
    [attempt.answers]
  );

  // Teacher live edits sync straight to Exam Room
  const handleUpdateAnswerKey = useCallback((questionId: number, newCorrect: OptionId) => {
    setExam((prev) => ({
      ...prev,
      questions: prev.questions.map((q) =>
        q.id === questionId ? { ...q, correctOptionId: newCorrect, verified: true } : q
      ),
    }));
  }, []);

  const handleToggleVerifyQuestion = useCallback((questionId: number) => {
    setExam((prev) => ({
      ...prev,
      questions: prev.questions.map((q) =>
        q.id === questionId ? { ...q, verified: !q.verified } : q
      ),
    }));
  }, []);

  const handleVerifyAllQuestions = useCallback(() => {
    setExam((prev) => ({
      ...prev,
      questions: prev.questions.map((q) => ({ ...q, verified: true })),
    }));
  }, []);

  const handleSendFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;
    setFeedbackSent(true);
    window.setTimeout(() => {
      setFeedbackSent(false);
      setFeedbackOpen(false);
      setFeedbackName('');
      setFeedbackText('');
    }, 1500);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        activeView={activeView}
        onNavigate={setActiveView}
        answeredCount={Object.keys(attempt.answers).length}
        totalQuestions={exam.totalQuestions}
        examSubmitted={attempt.submitted}
        mistakeCount={mistakes.length}
      />

      <main className="flex-1">
        {activeView === 'portal' && (
          <StudentPortal
            exam={exam}
            attempt={attempt}
            mistakes={mistakes}
            onStartExam={handleStartExam}
            onOpenTeacher={() => {
              setActiveView('teacher');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'exam' && (
          <ExamRoom
            exam={exam}
            initialSection={launchSection}
            attempt={attempt}
            mistakes={mistakes}
            onSelectAnswer={handleSelectAnswer}
            onToggleFlag={handleToggleFlag}
            onTickTimer={handleTickTimer}
            onDemoAutoFill={handleDemoAutoFill}
            onSubmitExam={handleSubmitExam}
            onResetExam={handleResetExam}
            onToggleMistake={handleToggleMistake}
            onBackToPortal={() => {
              setActiveView('portal');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'teacher' && (
          <TeacherPreview
            exam={exam}
            onUpdateAnswerKey={handleUpdateAnswerKey}
            onToggleVerifyQuestion={handleToggleVerifyQuestion}
            onVerifyAllQuestions={handleVerifyAllQuestions}
            onOpenExamAsStudent={() => handleStartExam('A')}
          />
        )}
      </main>

      {/* Signature Floating Feedback Button (GÓP Ý) */}
      <button
        type="button"
        onClick={() => setFeedbackOpen(true)}
        aria-label="Gửi góp ý cho bản demo"
        className="fixed bottom-5 right-5 z-[150] w-14 h-14 rounded-full bg-[#FDE047] text-[#141414] border-2 border-[#141414] shadow-[3px_3px_0_#141414] flex flex-col items-center justify-center gap-0.5 hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0_#141414] transition-all nb-focus"
      >
        <Megaphone className="w-5 h-5 stroke-[2.2]" />
        <span className="font-display font-black text-[9px] leading-none tracking-tight">
          GÓP Ý
        </span>
      </button>

      {/* Accessible On-Demand Feedback Modal */}
      {feedbackOpen && (
        <div
          className="fixed inset-0 z-[900] bg-black/55 flex items-center justify-center p-4"
          onClick={() => setFeedbackOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-[#FFF9E3] border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] p-6"
          >
            <div className="flex items-center justify-between pb-3 mb-4 border-b-2 border-[#141414]">
              <h2 id="feedback-title" className="font-display font-black text-lg text-[#141414]">
                Ghi chú góp ý từ khách hàng
              </h2>
              <button
                type="button"
                onClick={() => setFeedbackOpen(false)}
                aria-label="Đóng hộp thoại góp ý"
                className="w-9 h-9 bg-white border-2 border-[#141414] flex items-center justify-center hover:bg-[#FFE566] nb-focus"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {feedbackSent ? (
              <div
                aria-live="polite"
                className="p-4 bg-[#ECFDF5] border-2 border-[#15803D] text-[#15803D] font-bold text-sm text-center"
              >
                Đã ghi nhận góp ý! Cảm ơn bạn đã trải nghiệm bản demo.
              </div>
            ) : (
              <form onSubmit={handleSendFeedback} className="space-y-4">
                <div>
                  <label
                    htmlFor="fb-name"
                    className="block font-display font-bold text-xs uppercase text-[#4A443B] mb-1"
                  >
                    Tên của bạn
                  </label>
                  <input
                    id="fb-name"
                    type="text"
                    autoComplete="name"
                    value={feedbackName}
                    onChange={(e) => setFeedbackName(e.target.value)}
                    placeholder="Ví dụ: Thầy Huy / Cô Lan"
                    className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-sm font-semibold text-[#141414] placeholder:text-[#6B655B] nb-focus"
                  />
                </div>
                <div>
                  <label
                    htmlFor="fb-text"
                    className="block font-display font-bold text-xs uppercase text-[#4A443B] mb-1"
                  >
                    Nội dung góp ý cho giao diện / tính năng *
                  </label>
                  <textarea
                    id="fb-text"
                    required
                    rows={3}
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="Nhập yêu cầu chỉnh sửa để hoàn thiện trước khi làm full-stack..."
                    className="w-full bg-white border-2 border-[#141414] px-3 py-2 text-sm font-semibold text-[#141414] placeholder:text-[#6B655B] nb-focus"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#141414] text-white nb-btn nb-focus font-display font-extrabold text-sm"
                >
                  <Send className="w-4 h-4" />
                  <span>Lưu góp ý demo</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
