import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Loader2, X } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import type { ActiveAttemptSession, AttemptResultPayload } from './types/lms';
import {
  ApiClientError,
  fetchAttemptResultApi,
  startAttemptApi,
} from './services/api';
import { Navbar, type StudentTab, type TeacherTab } from './components/Navbar';
import { PublicLanding } from './components/PublicLanding';
import { AuthModal } from './components/AuthModal';
import { TeacherDashboard } from './components/TeacherDashboard';
import { TeacherClassManager } from './components/TeacherClassManager';
import { TeacherExamLibrary } from './components/TeacherExamLibrary';
import { TeacherAssignmentsPanel } from './components/TeacherAssignmentsPanel';
import { StudentHome } from './components/StudentHome';
import { StudentExamCatalog } from './components/StudentExamCatalog';
import { StudentHistoryView } from './components/StudentHistoryView';
import { ServerExamRoom } from './components/ServerExamRoom';

export function App() {
  const { user, initializing, logout } = useAuth();

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [teacherTab, setTeacherTab] = useState<TeacherTab>('overview');
  const [studentTab, setStudentTab] = useState<StudentTab>('home');

  // Active server-backed Exam / Review overlay
  const [activeSession, setActiveSession] = useState<ActiveAttemptSession | null>(null);
  const [reviewResult, setReviewResult] = useState<AttemptResultPayload | null>(null);
  const [reviewAsTeacher, setReviewAsTeacher] = useState(false);
  const [launching, setLaunching] = useState(false);
  const [globalError, setGlobalError] = useState<string | null>(null);

  const inExamRoom = Boolean(activeSession || reviewResult);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [teacherTab, studentTab, inExamRoom, user?.role]);

  const exitExamRoom = useCallback(() => {
    setActiveSession(null);
    setReviewResult(null);
    setReviewAsTeacher(false);
  }, []);

  const handleLaunchAttempt = useCallback(async (payload: { assignmentId?: string; examId?: string }) => {
    setLaunching(true);
    setGlobalError(null);
    try {
      const session = await startAttemptApi(payload);
      setReviewResult(null);
      setReviewAsTeacher(false);
      setActiveSession(session);
    } catch (err) {
      setGlobalError(
        err instanceof ApiClientError ? err.message : 'Không thể bắt đầu bài làm lúc này.'
      );
    } finally {
      setLaunching(false);
    }
  }, []);

  const handleOpenAttemptResult = useCallback(async (attemptId: string, asTeacher = false) => {
    setLaunching(true);
    setGlobalError(null);
    try {
      const res = await fetchAttemptResultApi(attemptId);
      setActiveSession(null);
      setReviewAsTeacher(asTeacher);
      setReviewResult(res);
    } catch (err) {
      setGlobalError(
        err instanceof ApiClientError ? err.message : 'Không thể mở chi tiết bài làm.'
      );
    } finally {
      setLaunching(false);
    }
  }, []);

  const handleLogout = async () => {
    exitExamRoom();
    await logout();
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        user={user}
        authInitializing={initializing}
        teacherTab={teacherTab}
        studentTab={studentTab}
        inExamRoom={inExamRoom}
        onSelectTeacherTab={(tab) => {
          exitExamRoom();
          setTeacherTab(tab);
        }}
        onSelectStudentTab={(tab) => {
          exitExamRoom();
          setStudentTab(tab);
        }}
        onOpenLogin={() => setAuthModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Global API Error Toast */}
      {globalError && (
        <div className="bg-[#FEF2F2] border-b-2 border-[#C81E1E] text-[#C81E1E]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm font-bold">
            <span className="inline-flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {globalError}
            </span>
            <button
              type="button"
              onClick={() => setGlobalError(null)}
              aria-label="Đóng thông báo lỗi"
              className="p-1 hover:bg-black/5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Launching Loader Overlay */}
      {launching && (
        <div className="fixed inset-0 z-[850] bg-black/45 flex items-center justify-center p-4">
          <div className="bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] px-6 py-4 flex items-center gap-3 font-display font-extrabold text-sm text-[#141414]">
            <Loader2 className="w-5 h-5 animate-spin text-[#536632]" />
            <span>Đang chuẩn bị phòng thi...</span>
          </div>
        </div>
      )}

      <main className="flex-1">
        {initializing ? (
          <div className="min-h-[calc(100vh-68px)] bg-[#FFF9ED] flex items-center justify-center gap-2.5 font-display font-bold text-sm text-[#4A443B]">
            <Loader2 className="w-5 h-5 animate-spin text-[#536632]" />
            <span>Đang khôi phục phiên đăng nhập...</span>
          </div>
        ) : !user ? (
          <PublicLanding onOpenLogin={() => setAuthModalOpen(true)} />
        ) : inExamRoom ? (
          <ServerExamRoom
            session={activeSession}
            initialResult={reviewResult}
            isTeacherGrading={reviewAsTeacher}
            onExit={exitExamRoom}
          />
        ) : user.role === 'TEACHER' ? (
          /* ==================== TEACHER WORKSPACE (Restrained & Efficient) ==================== */
          <div className="min-h-[calc(100vh-68px)] bg-[#F4F1EA] py-6 pb-16">
            <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
              {teacherTab === 'overview' && (
                <TeacherDashboard
                  user={user}
                  onNavigateTab={setTeacherTab}
                  onGradeAttempt={(id) => handleOpenAttemptResult(id, true)}
                />
              )}
              {teacherTab === 'classes' && <TeacherClassManager />}
              {teacherTab === 'exams' && (
                <TeacherExamLibrary
                  onPlayExamId={(examId) => handleLaunchAttempt({ examId })}
                />
              )}
              {teacherTab === 'assignments' && (
                <TeacherAssignmentsPanel
                  onInspectAttempt={(id) => handleOpenAttemptResult(id, true)}
                />
              )}
            </div>
          </div>
        ) : (
          /* ==================== STUDENT WORKSPACE (Clean & Easy to Use) ==================== */
          <>
            {studentTab === 'home' && (
              <StudentHome
                user={user}
                onStartAssignment={(assignmentId) => handleLaunchAttempt({ assignmentId })}
                onReviewAttempt={(id) => handleOpenAttemptResult(id, false)}
                onOpenCatalog={() => setStudentTab('catalog')}
                onOpenHistory={() => setStudentTab('history')}
              />
            )}
            {studentTab === 'catalog' && (
              <StudentExamCatalog
                onStartExamId={(examId) => handleLaunchAttempt({ examId })}
              />
            )}
            {studentTab === 'history' && (
              <StudentHistoryView
                onReviewAttempt={(id) => handleOpenAttemptResult(id, false)}
              />
            )}
          </>
        )}
      </main>

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={(loggedUser) => {
          if (loggedUser.role === 'TEACHER') setTeacherTab('overview');
          else setStudentTab('home');
        }}
      />
    </div>
  );
}

export default App;
