import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  CheckCheck,
  ChevronDown,
  ClipboardList,
  FolderKanban,
  History,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Users,
  X,
} from 'lucide-react';
import type { AuthUser } from '../types/auth';
import type { NotificationDto } from '../types/lms';
import { fetchNotificationsApi, markAllNotificationsReadApi } from '../services/api';

export type TeacherTab = 'overview' | 'classes' | 'exams' | 'assignments';
export type StudentTab = 'home' | 'catalog' | 'history';

interface NavbarProps {
  user: AuthUser | null;
  authInitializing: boolean;
  teacherTab: TeacherTab;
  studentTab: StudentTab;
  inExamRoom: boolean;
  onSelectTeacherTab: (tab: TeacherTab) => void;
  onSelectStudentTab: (tab: StudentTab) => void;
  onOpenLogin: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  authInitializing,
  teacherTab,
  studentTab,
  inExamRoom,
  onSelectTeacherTab,
  onSelectStudentTab,
  onOpenLogin,
  onLogout,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationDto[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const menuRef = useRef<HTMLDivElement | null>(null);
  const notifRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }
    let active = true;
    fetchNotificationsApi()
      .then((res) => {
        if (!active) return;
        setNotifications(res.notifications);
        setUnreadCount(res.unreadCount);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user, teacherTab, studentTab, inExamRoom]);

  const handleMarkAllRead = async () => {
    await markAllNotificationsReadApi().catch(() => {});
    setUnreadCount(0);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const teacherItems: { id: TeacherTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Tổng quan', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'classes', label: 'Lớp học', icon: <Users className="w-4 h-4" /> },
    { id: 'exams', label: 'Kho Đề', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'assignments', label: 'Giao bài & Điểm', icon: <ClipboardList className="w-4 h-4" /> },
  ];

  const studentItems: { id: StudentTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Trang chủ', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'catalog', label: 'Kho Đề luyện', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'history', label: 'Lịch sử & Lỗi sai', icon: <History className="w-4 h-4" /> },
  ];

  const initials = user?.fullName
    ? user.fullName
        .split(' ')
        .map((w) => w[0])
        .slice(-2)
        .join('')
        .toUpperCase()
    : 'JE';

  return (
    <header className="sticky top-0 z-[100] bg-white/95 backdrop-blur-sm border-b-2 border-[#141414]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-[68px] flex items-center justify-between gap-4">
        {/* Brand */}
        <button
          type="button"
          onClick={() => {
            if (user?.role === 'TEACHER') onSelectTeacherTab('overview');
            else if (user?.role === 'STUDENT') onSelectStudentTab('home');
          }}
          className="flex items-center gap-2.5 text-left nb-focus group"
        >
          <span className="w-9 h-9 bg-[#536632] text-white border-2 border-[#141414] shadow-[3px_3px_0_#141414] flex items-center justify-center font-display font-black text-base transition-transform duration-150 group-hover:translate-x-[1px] group-hover:translate-y-[1px] group-hover:shadow-[2px_2px_0_#141414]">
            JE
          </span>
          <div className="leading-tight">
            <div className="font-display font-black text-base sm:text-lg tracking-tight text-[#141414]">
              Johnie <span className="text-[#536632]">English</span>
            </div>
            <div className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-[#4A443B]">
              {user?.role === 'TEACHER'
                ? 'TEACHER WORKSPACE'
                : user?.role === 'STUDENT'
                  ? 'STUDENT PORTAL'
                  : 'ENGLISH LMS'}
            </div>
          </div>
        </button>

        {/* Role-Specific Desktop Navigation */}
        {user && (
          <nav aria-label="Điều hướng chính" className="hidden lg:flex items-center gap-1.5">
            {user.role === 'TEACHER'
              ? teacherItems.map((item) => {
                  const active = !inExamRoom && teacherTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectTeacherTab(item.id)}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 border-2 font-display font-bold text-sm transition-all nb-focus ${
                        active
                          ? 'bg-[#FFE566] text-[#141414] border-[#141414] shadow-[3px_3px_0_#141414]'
                          : 'bg-white text-[#141414] border-transparent hover:border-[#141414] hover:bg-[#FFF9ED]'
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  );
                })
              : studentItems.map((item) => {
                  const active = !inExamRoom && studentTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectStudentTab(item.id)}
                      className={`inline-flex items-center gap-2 px-3.5 py-2 border-2 font-display font-bold text-sm transition-all nb-focus ${
                        active
                          ? 'bg-[#FFE566] text-[#141414] border-[#141414] shadow-[3px_3px_0_#141414]'
                          : 'bg-white text-[#141414] border-transparent hover:border-[#141414] hover:bg-[#FFF9ED]'
                      }`}
                    >
                      {item.icon}
                      <span>{item.label}</span>
                    </button>
                  );
                })}
          </nav>
        )}

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          {authInitializing ? (
            <div className="h-9 w-32 bg-[#FFF9ED] border-2 border-[#141414] animate-pulse" />
          ) : user ? (
            <>
              {/* Live Notification Bell */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => setNotifOpen((p) => !p)}
                  aria-label="Thông báo"
                  className="relative w-10 h-10 bg-white border-2 border-[#141414] flex items-center justify-center hover:bg-[#FFF9ED] nb-focus"
                >
                  <Bell className="w-4 h-4 text-[#141414]" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 bg-[#C81E1E] text-white font-mono-num text-[10px] font-black border border-[#141414] flex items-center justify-center">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] z-[120] overflow-hidden">
                    <div className="px-4 py-3 bg-[#FFF9ED] border-b-2 border-[#141414] flex items-center justify-between">
                      <span className="font-display font-black text-xs uppercase text-[#141414]">
                        Thông báo ({unreadCount} mới)
                      </span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={handleMarkAllRead}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-[#536632] hover:underline"
                        >
                          <CheckCheck className="w-3.5 h-3.5" /> Đã đọc hết
                        </button>
                      )}
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-[#E5E0D5]">
                      {notifications.length === 0 ? (
                        <div className="p-5 text-center text-xs font-bold text-[#4A443B]">
                          Chưa có thông báo nào.
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n.id}
                            className={`p-3.5 text-xs ${n.read ? 'bg-white' : 'bg-[#FFF9E3]'}`}
                          >
                            <div className="font-display font-extrabold text-[#141414]">
                              {n.title}
                            </div>
                            <p className="font-semibold text-[#4A443B] mt-0.5 leading-snug">
                              {n.message}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile Dropdown */}
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((p) => !p)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#FFF9ED] border-2 border-[#141414] shadow-[2px_2px_0_#141414] hover:bg-[#FFE566] transition-colors nb-focus"
                >
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.fullName}
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 rounded-full border border-[#141414] object-cover"
                    />
                  ) : (
                    <span className="w-7 h-7 rounded-full bg-[#536632] text-white flex items-center justify-center border border-[#141414] font-mono-num text-[11px] font-bold">
                      {initials}
                    </span>
                  )}
                  <div className="hidden sm:block leading-none text-left pr-0.5">
                    <div className="font-display font-extrabold text-xs text-[#141414] max-w-[125px] truncate">
                      {user.fullName}
                    </div>
                    <div className="font-mono-num text-[10px] font-bold uppercase text-[#536632] mt-0.5">
                      {user.role === 'TEACHER' ? 'GIÁO VIÊN' : 'HỌC SINH'}
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-[#141414]" />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-60 bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] z-[120] overflow-hidden"
                  >
                    <div className="p-3.5 bg-[#FFF9ED] border-b-2 border-[#141414]">
                      <div className="font-display font-black text-sm text-[#141414] truncate">
                        {user.fullName}
                      </div>
                      <div className="font-mono-num text-[11px] text-[#4A443B] truncate">
                        {user.email}
                      </div>
                      <span
                        className={`inline-block mt-2 font-mono-num text-[10px] font-bold px-2 py-0.5 border border-[#141414] ${
                          user.role === 'TEACHER'
                            ? 'bg-[#536632] text-white'
                            : 'bg-[#FFE566] text-[#141414]'
                        }`}
                      >
                        {user.role === 'TEACHER' ? 'GIÁO VIÊN' : 'HỌC SINH'}
                      </span>
                    </div>
                    <div className="p-2">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuOpen(false);
                          onLogout();
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-left text-xs font-display font-bold text-[#C81E1E] hover:bg-[#FEF2F2] border border-transparent hover:border-[#C81E1E]"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Đăng xuất</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setMobileOpen((p) => !p)}
                aria-label="Mở menu điều hướng"
                className="lg:hidden w-10 h-10 flex items-center justify-center bg-white border-2 border-[#141414] shadow-[2px_2px_0_#141414] nb-focus"
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#141414] text-white nb-btn nb-focus font-display font-extrabold text-xs sm:text-sm"
            >
              <LogIn className="w-4 h-4 text-[#FFE566]" />
              <span>Đăng nhập Google</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && user && (
        <div className="lg:hidden bg-[#FFF9ED] border-t-2 border-[#141414] px-4 py-3 space-y-2 shadow-[0_6px_0_#141414]">
          {(user.role === 'TEACHER' ? teacherItems : studentItems).map((item) => {
            const active =
              !inExamRoom &&
              (user.role === 'TEACHER' ? teacherTab === item.id : studentTab === item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (user.role === 'TEACHER') onSelectTeacherTab(item.id as TeacherTab);
                  else onSelectStudentTab(item.id as StudentTab);
                  setMobileOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-4 py-2.5 border-2 border-[#141414] font-display font-bold text-sm ${
                  active ? 'bg-[#FFE566] text-[#141414] shadow-[3px_3px_0_#141414]' : 'bg-white'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
