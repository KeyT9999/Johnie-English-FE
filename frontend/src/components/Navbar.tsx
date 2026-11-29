import React, { useState } from 'react';
import {
  BookOpen,
  FileCheck2,
  GraduationCap,
  Menu,
  UserCheck,
  X,
} from 'lucide-react';

export type AppView = 'portal' | 'exam' | 'teacher';

interface NavbarProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  answeredCount: number;
  totalQuestions: number;
  examSubmitted: boolean;
  mistakeCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeView,
  onNavigate,
  answeredCount,
  totalQuestions,
  examSubmitted,
  mistakeCount,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: {
    id: AppView;
    label: string;
    sub: string;
    icon: React.ReactNode;
    badge?: string;
  }[] = [
    {
      id: 'portal',
      label: 'Cổng Học sinh',
      sub: 'Student',
      icon: <BookOpen className="w-4 h-4" />,
      badge: mistakeCount > 0 ? `${mistakeCount} lỗi` : undefined,
    },
    {
      id: 'exam',
      label: 'Phòng làm bài',
      sub: '40 câu PDF',
      icon: <FileCheck2 className="w-4 h-4" />,
      badge: examSubmitted
        ? 'Đã nộp'
        : answeredCount > 0
          ? `${answeredCount}/${totalQuestions}`
          : 'Mới',
    },
    {
      id: 'teacher',
      label: 'Góc nhìn Giáo viên',
      sub: 'AI Import',
      icon: <GraduationCap className="w-4 h-4" />,
    },
  ];

  const handleNav = (id: AppView) => {
    onNavigate(id);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-[100] bg-white/95 backdrop-blur-sm border-b-2 border-[#141414]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-[72px] flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => handleNav('portal')}
          className="flex items-center gap-2.5 text-left nb-focus group"
        >
          <span className="w-10 h-10 bg-[#536632] text-white border-2 border-[#141414] shadow-[3px_3px_0_#141414] flex items-center justify-center font-display font-black text-lg transition-transform duration-150 group-hover:translate-x-[1px] group-hover:translate-y-[1px] group-hover:shadow-[2px_2px_0_#141414]">
            JE
          </span>
          <div className="leading-tight">
            <div className="font-display font-black text-lg tracking-tight text-[#141414]">
              Johnie <span className="text-[#536632]">English</span>
            </div>
            <div className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-[#4A443B]">
              LMS · DEMO KHÁCH HÀNG
            </div>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav aria-label="Điều hướng chính" className="hidden lg:flex items-center gap-2">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 border-2 font-display font-bold text-sm transition-all duration-150 nb-focus ${
                  isActive
                    ? 'bg-[#FFE566] text-[#141414] border-[#141414] shadow-[3px_3px_0_#141414]'
                    : 'bg-white text-[#141414] border-transparent hover:border-[#141414] hover:bg-[#FFF9ED]'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge && (
                  <span
                    className={`font-mono-num text-[11px] font-bold px-1.5 py-0.5 border border-[#141414] ${
                      item.id === 'exam' && examSubmitted
                        ? 'bg-[#ECFDF5] text-[#15803D]'
                        : item.id === 'portal'
                          ? 'bg-[#FEF2F2] text-[#C81E1E]'
                          : 'bg-[#141414] text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Role Pill + Mobile Toggle */}
        <div className="flex items-center gap-2.5">
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FFF9ED] border-2 border-[#141414]">
            <span className="w-7 h-7 rounded-full bg-[#536632] text-white flex items-center justify-center border border-[#141414]">
              <UserCheck className="w-3.5 h-3.5" />
            </span>
            <div className="leading-none pr-1">
              <div className="font-display font-extrabold text-xs text-[#141414]">
                {activeView === 'teacher' ? 'Thầy Huy' : 'Minh Anh'}
              </div>
              <div className="font-mono-num text-[10px] font-bold uppercase text-[#4A443B]">
                {activeView === 'teacher' ? 'TEACHER' : 'STUDENT · 11A'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
            aria-expanded={mobileOpen}
            className="lg:hidden w-11 h-11 flex items-center justify-center bg-white border-2 border-[#141414] shadow-[3px_3px_0_#141414] nb-focus"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#FFF9ED] border-t-2 border-[#141414] px-4 py-4 space-y-2 shadow-[0_6px_0_#141414]">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 border-2 border-[#141414] font-display font-bold text-sm ${
                  isActive
                    ? 'bg-[#FFE566] text-[#141414] shadow-[3px_3px_0_#141414]'
                    : 'bg-white text-[#141414]'
                }`}
              >
                <span className="inline-flex items-center gap-2.5">
                  {item.icon}
                  {item.label}
                </span>
                {item.badge && (
                  <span className="font-mono-num text-xs font-bold px-2 py-0.5 bg-[#141414] text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
};
