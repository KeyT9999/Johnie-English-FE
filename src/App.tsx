import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from './context/AuthContext';
import type { AuthUser } from './types/auth';
import { Navbar, type TeacherTab } from './components/Navbar';
import { PublicLanding } from './components/PublicLanding';
import { AuthModal } from './components/AuthModal';
import {
  getHomePathForRole,
  RequireAuth,
  TeacherWorkspaceLayout,
} from './components/RouteGuards';
import { TeacherDashboard } from './components/TeacherDashboard';
import { TeacherClassManager } from './components/TeacherClassManager';
import { TeacherExamLibrary } from './components/TeacherExamLibrary';
import { TeacherAssignmentsPanel } from './components/TeacherAssignmentsPanel';
import { TeacherTeamManager } from './components/TeacherTeamManager';
import { TeacherVocabManager } from './components/TeacherVocabManager';
import { StudentHome } from './components/StudentHome';
import { StudentExamCatalog } from './components/StudentExamCatalog';
import { StudentHistoryView } from './components/StudentHistoryView';
import { StudentVocabPortal } from './pages/StudentVocabPortal';
import { ExamRoutePage } from './pages/ExamRoutePage';
import { AttemptReviewRoutePage } from './pages/AttemptReviewRoutePage';
import { ProfilePage } from './pages/ProfilePage';
import { NotFoundPage } from './pages/NotFoundPage';

const TEACHER_TAB_PATHS: Record<TeacherTab, string> = {
  overview: '/teacher',
  classes: '/teacher/classes',
  exams: '/teacher/exams',
  vocab: '/teacher/vocab',
  assignments: '/teacher/assignments',
  teachers: '/teacher/teachers',
};

function getPageTitle(pathname: string): string {
  if (pathname === '/') return 'Johnie English — Nền tảng Luyện & Giao bài Tiếng Anh';
  if (pathname === '/teacher') return 'Tổng quan Giáo viên · Johnie English';
  if (pathname.startsWith('/teacher/classes')) return 'Quản lý Lớp học · Johnie English';
  if (pathname.startsWith('/teacher/exams')) return 'Kho Đề Giáo viên · Johnie English';
  if (pathname.startsWith('/teacher/vocab')) return 'Kho Từ vựng AI · Johnie English';
  if (pathname.startsWith('/teacher/assignments')) return 'Giao bài & Bảng điểm · Johnie English';
  if (pathname.startsWith('/teacher/teachers')) return 'Quản lý Giáo viên · Johnie English';
  if (pathname.startsWith('/teacher/grade')) return 'Chấm bài Học sinh · Johnie English';
  if (pathname === '/student') return 'Trang chủ Học sinh · Johnie English';
  if (pathname.startsWith('/student/vocab') || pathname.startsWith('/vocab/')) {
    return 'Phòng luyện Từ vựng · Johnie English';
  }
  if (pathname.startsWith('/student/exams')) return 'Kho Đề luyện tập · Johnie English';
  if (pathname.startsWith('/student/history')) return 'Lịch sử & Sổ tay lỗi sai · Johnie English';
  if (pathname.startsWith('/exam/')) return 'Phòng làm bài · Johnie English';
  if (pathname.startsWith('/review/')) return 'Kết quả & Giải thích · Johnie English';
  if (pathname.startsWith('/profile')) return 'Hồ sơ cá nhân · Johnie English';
  return 'Không tìm thấy trang · Johnie English';
}

function canUserAccessPath(user: AuthUser, path: string): boolean {
  if (!path || path === '/') return false;
  if (path.startsWith('/teacher')) return user.role === 'TEACHER';
  if (path.startsWith('/student')) return user.role === 'STUDENT';
  if (
    path.startsWith('/exam/') ||
    path.startsWith('/review/') ||
    path.startsWith('/profile') ||
    path.startsWith('/vocab/')
  ) {
    return true;
  }
  return false;
}

export function App() {
  const { user, initializing, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const pendingRedirectRef = useRef<string | null>(null);
  const isExamFocusRoute = location.pathname.startsWith('/exam/');

  // Scroll to top & update browser document title on route transitions
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    document.title = getPageTitle(location.pathname);

    // Ensure fullscreen is cleanly exited whenever leaving an active exam route
    if (!location.pathname.startsWith('/exam/')) {
      const doc = document as Document & {
        webkitFullscreenElement?: Element | null;
        webkitExitFullscreen?: () => Promise<void> | void;
      };
      if (doc.fullscreenElement || doc.webkitFullscreenElement) {
        try {
          const p = doc.exitFullscreen?.() ?? doc.webkitExitFullscreen?.();
          if (p && typeof (p as Promise<void>).catch === 'function') {
            (p as Promise<void>).catch(() => {});
          }
        } catch {
          // Ignore browser fullscreen exit restrictions
        }
      }
    }
  }, [location.pathname]);

  // Auto-open login modal when redirected from a protected route while signed out
  useEffect(() => {
    const state = location.state as { requireAuth?: boolean; from?: string } | null;
    if (!initializing && !user && state?.requireAuth) {
      pendingRedirectRef.current = state.from ?? null;
      setAuthModalOpen(true);
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [initializing, user, location.pathname, location.state, navigate]);

  const handleAuthenticated = useCallback(
    (loggedUser: AuthUser) => {
      const target = pendingRedirectRef.current;
      pendingRedirectRef.current = null;
      if (target && canUserAccessPath(loggedUser, target)) {
        navigate(target, { replace: true });
      } else {
        navigate(getHomePathForRole(loggedUser.role), { replace: true });
      }
    },
    [navigate]
  );

  const handleLogout = useCallback(async () => {
    pendingRedirectRef.current = null;
    await logout();
    navigate('/', { replace: true });
  }, [logout, navigate]);

  return (
    <div className="min-h-screen flex flex-col">
      {!isExamFocusRoute && (
        <Navbar
          user={user}
          authInitializing={initializing}
          onOpenLogin={() => setAuthModalOpen(true)}
          onLogout={handleLogout}
        />
      )}

      <main className="flex-1">
        {initializing ? (
          <div
            className={`${
              isExamFocusRoute ? 'min-h-screen' : 'min-h-[calc(100vh-68px)]'
            } bg-[#FFF9ED] flex items-center justify-center gap-2.5 font-display font-bold text-sm text-[#4A443B]`}
          >
            <Loader2 className="w-5 h-5 animate-spin text-[#536632]" />
            <span>Đang khôi phục phiên đăng nhập...</span>
          </div>
        ) : (
          <Routes>
            {/* Public Home Route */}
            <Route
              path="/"
              element={
                user ? (
                  <Navigate to={getHomePathForRole(user.role)} replace />
                ) : (
                  <PublicLanding onOpenLogin={() => setAuthModalOpen(true)} />
                )
              }
            />

            {/* ==================== TEACHER WORKSPACE ROUTES ==================== */}
            <Route element={<RequireAuth allowedRoles={['TEACHER']} />}>
              <Route element={<TeacherWorkspaceLayout />}>
                <Route
                  path="/teacher"
                  element={
                    user ? (
                      <TeacherDashboard
                        user={user}
                        onNavigateTab={(tab) => navigate(TEACHER_TAB_PATHS[tab])}
                        onGradeAttempt={(id) =>
                          navigate(`/teacher/grade/${id}`, {
                            state: { returnTo: '/teacher' },
                          })
                        }
                      />
                    ) : null
                  }
                />
                <Route path="/teacher/classes" element={<TeacherClassManager />} />
                <Route
                  path="/teacher/exams"
                  element={
                    <TeacherExamLibrary
                      onPlayExamId={(examId) =>
                        navigate(`/exam/practice/${examId}`, {
                          state: { returnTo: '/teacher/exams' },
                        })
                      }
                    />
                  }
                />
                <Route
                  path="/teacher/vocab"
                  element={
                    <TeacherVocabManager
                      onPracticeSetId={(setId) => navigate(`/vocab/${setId}`)}
                    />
                  }
                />
                <Route
                  path="/teacher/assignments"
                  element={
                    <TeacherAssignmentsPanel
                      onInspectAttempt={(id) =>
                        navigate(`/teacher/grade/${id}`, {
                          state: { returnTo: '/teacher/assignments' },
                        })
                      }
                    />
                  }
                />
                <Route path="/teacher/teachers" element={<TeacherTeamManager />} />
              </Route>

              {/* Deep-linkable Teacher Grading View */}
              <Route
                path="/teacher/grade/:attemptId"
                element={<AttemptReviewRoutePage isTeacherGrading />}
              />
            </Route>

            {/* ==================== STUDENT PORTAL ROUTES ==================== */}
            <Route element={<RequireAuth allowedRoles={['STUDENT']} />}>
              <Route
                path="/student"
                element={
                  user ? (
                    <StudentHome
                      user={user}
                      onStartAssignment={(assignmentId) =>
                        navigate(`/exam/assignment/${assignmentId}`, {
                          state: { returnTo: '/student' },
                        })
                      }
                      onReviewAttempt={(id) =>
                        navigate(`/review/${id}`, {
                          state: { returnTo: '/student' },
                        })
                      }
                      onOpenVocab={() => navigate('/student/vocab')}
                      onOpenCatalog={() => navigate('/student/exams')}
                      onOpenHistory={() => navigate('/student/history')}
                    />
                  ) : null
                }
              />
              <Route path="/student/vocab" element={<StudentVocabPortal />} />
              <Route path="/student/vocab/:setId" element={<StudentVocabPortal />} />
              <Route
                path="/student/exams"
                element={
                  <StudentExamCatalog
                    onStartExamId={(examId) =>
                      navigate(`/exam/practice/${examId}`, {
                        state: { returnTo: '/student/exams' },
                      })
                    }
                  />
                }
              />
              <Route
                path="/student/history"
                element={
                  <StudentHistoryView
                    onReviewAttempt={(id) =>
                      navigate(`/review/${id}`, {
                        state: { returnTo: '/student/history' },
                      })
                    }
                  />
                }
              />
            </Route>

            {/* ==================== SHARED AUTHENTICATED ROUTES (Profile, Exam & Review) ==================== */}
            <Route element={<RequireAuth />}>
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/vocab/:setId" element={<StudentVocabPortal />} />
              <Route
                path="/exam/assignment/:assignmentId"
                element={<ExamRoutePage mode="assignment" />}
              />
              <Route
                path="/exam/practice/:examId"
                element={<ExamRoutePage mode="practice" />}
              />
              <Route
                path="/review/:attemptId"
                element={<AttemptReviewRoutePage isTeacherGrading={false} />}
              />
            </Route>

            {/* 404 Fallback */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        )}
      </main>

      <AuthModal
        open={authModalOpen}
        onClose={() => {
          setAuthModalOpen(false);
          pendingRedirectRef.current = null;
        }}
        onAuthenticated={handleAuthenticated}
      />
    </div>
  );
}

export default App;
