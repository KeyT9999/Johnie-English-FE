import React from 'react';
import {
  ArrowRight,
  Award,
  BookMarked,
  BookOpenText,
  Clock,
  FileText,
  Headphones,
  Layers,
  MessageSquareText,
  PenLine,
  Sparkles,
  Trophy,
  UploadCloud,
} from 'lucide-react';
import {
  PixelAstroCarrotDuo,
  PixelAstronaut,
  PixelCarrot,
  PixelCloudHorizon,
  PixelForestStrip,
  PixelSparkle,
} from './PixelArtwork';

interface PublicLandingProps {
  onOpenLogin: () => void;
}

const FEATURED_SECTIONS = [
  { code: 'A', shortTitle: 'Ad Cloze', count: 6, accentHex: '#2F63E0', accentTextHex: '#FFFFFF' },
  { code: 'B', shortTitle: 'Leaflet Cloze', count: 6, accentHex: '#118259', accentTextHex: '#FFFFFF' },
  { code: 'C', shortTitle: 'Arrangement', count: 5, accentHex: '#FBBD2E', accentTextHex: '#141414' },
  { code: 'D', shortTitle: 'Completion', count: 5, accentHex: '#D13D22', accentTextHex: '#FFFFFF' },
  { code: 'E', shortTitle: 'Reading 1', count: 8, accentHex: '#7B3FD1', accentTextHex: '#FFFFFF' },
  { code: 'F', shortTitle: 'Reading 2', count: 10, accentHex: '#1D2355', accentTextHex: '#FFFFFF' },
];

const MOCK_LEADERBOARD = [
  { rank: 1, name: 'An Khương Nguyễn', pts: '10.818', badgeBg: 'bg-[#FDE047]' },
  { rank: 2, name: 'Trần Thị Hồng Thắm', pts: '10.115', badgeBg: 'bg-[#E5E7EB]' },
  { rank: 3, name: 'Đinh Anh Thư', pts: '8.658', badgeBg: 'bg-[#FDBA74]' },
];

export const PublicLanding: React.FC<PublicLandingProps> = ({ onOpenLogin }) => {
  const skillCards: {
    id: string;
    count: string;
    title: string;
    desc: string;
    cssClass: string;
    mascot: React.ReactNode;
    icon: React.ReactNode;
    isDarkText?: boolean;
  }[] = [
    {
      id: 'listening',
      count: '100+ ĐỀ',
      title: 'LISTENING',
      desc: 'Luyện nghe hội thoại thực tế, audio phát chuẩn theo từng section như đề thi.',
      cssClass: 'skill-listening',
      mascot: <PixelAstronaut className="w-16 h-16 shrink-0" mood="happy" />,
      icon: <Headphones className="w-16 h-16 opacity-25" />,
    },
    {
      id: 'reading',
      count: '18 CÂU LIVE',
      title: 'READING',
      desc: 'Đọc hiểu song song 2 khung: đoạn văn đánh dấu từ khóa & câu hỏi bên cạnh.',
      cssClass: 'skill-reading',
      mascot: <PixelCarrot className="w-16 h-16 shrink-0" mood="proud" />,
      icon: <BookOpenText className="w-16 h-16 opacity-25" />,
    },
    {
      id: 'speaking',
      count: 'AI RUBRIC',
      title: 'SPEAKING',
      desc: 'Thu âm trực tiếp theo chủ đề Global Success & IELTS, giáo viên chấm điểm.',
      cssClass: 'skill-speaking',
      mascot: <PixelAstronaut className="w-16 h-16 shrink-0" mood="celebrate" />,
      icon: <MessageSquareText className="w-16 h-16 opacity-20 text-[#141414]" />,
      isDarkText: true,
    },
    {
      id: 'writing',
      count: '5 CÂU LIVE',
      title: 'WRITING',
      desc: 'Hoàn thành đoạn văn, sắp xếp mạch lập luận và viết luận chấm điểm chi tiết.',
      cssClass: 'skill-writing',
      mascot: <PixelCarrot className="w-16 h-16 shrink-0" mood="focused" />,
      icon: <PenLine className="w-16 h-16 opacity-25" />,
    },
    {
      id: 'vocab',
      count: '12 CÂU LIVE',
      title: 'VOCAB & GRAMMAR',
      desc: 'Đục lỗ quảng cáo & tờ rơi, điền trực tiếp vào chỗ trống và kiểm tra tức thì.',
      cssClass: 'skill-vocab',
      mascot: (
        <div className="inline-flex items-end -space-x-2 shrink-0" aria-hidden="true">
          <PixelAstronaut className="w-12 h-12" mood="curious" />
          <PixelCarrot className="w-11 h-11" mood="happy" />
        </div>
      ),
      icon: <Layers className="w-16 h-16 opacity-25" />,
    },
  ];

  return (
    <div className="min-h-[calc(100vh-68px)] flex flex-col">
      {/* ==================== HERO SECTION (Sage Green Graph Paper) ==================== */}
      <section className="bg-hero-grid text-white pt-10 pb-12 md:pt-14 md:pb-16">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Hero Copy */}
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 bg-[#141414] text-white px-3 py-1.5 border-2 border-[#FFE566] font-mono-num text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-[#FFE566]" />
              <span>GLOBAL SUCCESS 11 · UNIT 4 · ASEAN & VIETNAM</span>
            </div>

            <h1 className="font-display font-black uppercase tracking-tight leading-[1.06] text-[clamp(2.25rem,4.8vw,3.85rem)]">
              Nền tảng{' '}
              <span className="inline-block bg-[#FFE566] text-[#141414] px-2.5 py-0.5 border-2 border-[#141414] shadow-[4px_4px_0_#141414] -rotate-1">
                Luyện & Giao bài
              </span>{' '}
              Tiếng Anh thông minh
            </h1>

            <p className="text-white/95 font-semibold text-base md:text-lg max-w-2xl leading-relaxed">
              Giáo viên tải đề PDF lên hệ thống để tự động tách câu hỏi tương tác, giao cho lớp học
              và chấm điểm tức thì. Học sinh làm bài song song văn bản – câu hỏi, tự động lưu bài và
              xem giải thích chi tiết từng câu.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              {/* Signature Split CTA Button */}
              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex items-stretch nb-btn nb-focus bg-[#141414] text-white"
              >
                <span className="w-12 flex items-center justify-center bg-[#FF9F1C] text-[#141414] border-r-2 border-[#141414]">
                  <ArrowRight className="w-5 h-5 stroke-[2.5]" />
                </span>
                <span className="px-6 py-3.5 font-display font-extrabold text-sm sm:text-base tracking-wide">
                  Làm đề Unit 4 ngay (40 câu)
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex items-center gap-2 px-5 py-3.5 bg-white text-[#141414] nb-btn nb-focus font-display font-extrabold text-sm sm:text-base"
              >
                <UploadCloud className="w-4 h-4 text-[#536632]" />
                <span>Dành cho Giáo viên</span>
              </button>
            </div>
          </div>

          {/* Right Hero Live Assignment Spotlight Card */}
          <div className="lg:col-span-5">
            <div className="bg-[#FFF9ED] text-[#141414] nb-card p-6 relative">
              <div className="flex items-start justify-between gap-3 pb-4 border-b-2 border-[#141414]">
                <div>
                  <div className="inline-flex items-center gap-1.5 font-mono-num text-[11px] font-bold uppercase tracking-wider text-[#4A443B]">
                    <span className="px-1.5 py-0.5 bg-[#141414] text-white">PDF LIVE</span>
                    <span>MÃ LỚP: ENG11-U4</span>
                  </div>
                  <h2 className="font-display font-black text-xl mt-2 leading-snug">
                    GS 11 · Unit 4 — Advanced 02
                  </h2>
                  <p className="text-sm font-semibold text-[#4A443B] mt-0.5">
                    ASEAN and Vietnam · 6 phần chuẩn đề 2025
                  </p>
                </div>
                <PixelAstroCarrotDuo className="shrink-0" mood="happy" />
              </div>

              {/* 6 Sections Mini Breakdown */}
              <div className="grid grid-cols-2 gap-2.5 my-4">
                {FEATURED_SECTIONS.map((sec) => (
                  <button
                    key={sec.code}
                    type="button"
                    onClick={onOpenLogin}
                    className="text-left p-2.5 bg-white border-2 border-[#141414] hover:bg-[#FFE566] transition-colors nb-focus group"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="font-mono-num text-[11px] font-bold px-1.5 py-0.5 border border-[#141414]"
                        style={{
                          backgroundColor: sec.accentHex,
                          color: sec.accentTextHex,
                        }}
                      >
                        {sec.code}
                      </span>
                      <span className="font-mono-num text-[11px] font-bold text-[#4A443B]">
                        0/{sec.count}
                      </span>
                    </div>
                    <div className="font-display font-bold text-xs text-[#141414] mt-1.5 truncate">
                      {sec.shortTitle}
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between text-xs font-bold text-[#4A443B] pt-3 border-t-2 border-dashed border-[#141414]">
                <span className="inline-flex items-center gap-1.5 font-mono-num">
                  <FileText className="w-4 h-4 text-[#536632]" />
                  40 câu · 8 trang PDF
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono-num">
                  <Clock className="w-4 h-4 text-[#B85600]" />
                  50 phút · Chấm tự động
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pixel Cloud Horizon Transition */}
      <PixelCloudHorizon topColor="#4E612F" bottomColor="#5FB2EA" />

      {/* ==================== SKY CANVAS BODY ==================== */}
      <div className="bg-sky-canvas flex-1 pt-8 md:pt-12">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 space-y-10 md:space-y-12">
          {/* 5 Color-Coded Stepped-Stripe Skill Cards (WCAG AA/AAA Verified) */}
          <section aria-labelledby="skills-heading">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
              <div>
                <div className="inline-flex items-center gap-2 mb-1">
                  <span className="font-mono-num text-xs font-bold px-2 py-0.5 bg-[#141414] text-white">
                    01
                  </span>
                  <span className="font-mono-num text-xs font-bold uppercase tracking-widest text-[#141414]">
                    KHO LUYỆN TẬP 5 KỸ NĂNG
                  </span>
                </div>
                <h2
                  id="skills-heading"
                  className="font-display font-black uppercase text-2xl md:text-3xl text-[#141414]"
                >
                  Chọn kỹ năng để vào bài luyện{' '}
                  <PixelSparkle className="w-5 h-5 inline-block -mt-1" color="#ED7A13" />
                </h2>
              </div>
              <p className="text-sm font-bold text-[#141414] bg-white/80 px-3 py-1.5 border-2 border-[#141414]">
                Bấm vào thẻ bất kỳ để đăng nhập và bắt đầu luyện bài ngay
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
              {skillCards.map((card) => (
                <button
                  key={card.id}
                  type="button"
                  onClick={onOpenLogin}
                  className={`text-left relative flex flex-col justify-between min-h-[340px] nb-card nb-interactive nb-focus p-5 overflow-hidden ${card.cssClass}`}
                >
                  <div className="relative z-10">
                    {/* Mono Count Tag */}
                    <div className="inline-flex items-center gap-1.5 mb-3">
                      <span className="font-mono-num text-[11px] font-bold px-2 py-0.5 bg-[#141414] text-white">
                        {card.count}
                      </span>
                    </div>

                    {/* Fixed min-h so VOCAB & GRAMMAR aligns baseline with 1-line titles */}
                    <h3
                      className={`font-display font-black uppercase text-[22px] leading-[1.15] tracking-tight min-h-[3.3rem] ${
                        card.isDarkText ? 'text-[#141414]' : 'text-white'
                      }`}
                    >
                      {card.title}
                    </h3>

                    <p
                      className={`text-sm font-semibold leading-snug mt-1 ${
                        card.isDarkText ? 'text-[#141414]' : 'text-white'
                      }`}
                    >
                      {card.desc}
                    </p>
                  </div>

                  {/* Background decorative SVG + Pixel Mascot + Click Affordance */}
                  <div className="relative z-10 flex items-end justify-between gap-2 mt-6 pt-3">
                    <span className="inline-flex items-center gap-1 font-display font-extrabold text-xs uppercase px-2.5 py-1 border-2 border-[#141414] bg-white text-[#141414] shadow-[2px_2px_0_#141414]">
                      Luyện ngay
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                    {card.mascot}
                  </div>

                  {/* Subtle Watermark Icon */}
                  <div className="absolute left-4 bottom-14 pointer-events-none">{card.icon}</div>
                </button>
              ))}
            </div>
          </section>

          {/* 3-Column Bento Row: Leaderboard + Mistake Notebook + Teacher AI Import */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* 02 Leaderboard */}
            <div className="bg-[#F6C948] text-[#141414] nb-card p-6 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 mb-4">
                  <span className="font-mono-num text-xs font-bold px-2 py-0.5 bg-[#141414] text-white">
                    02
                  </span>
                  <span className="font-mono-num text-xs font-bold uppercase tracking-widest">
                    ĐUA TOP · LỚP 11A
                  </span>
                </div>

                <div className="bg-white border-2 border-[#141414] shadow-[3px_3px_0_#141414] p-3.5 space-y-2.5 mb-5">
                  <div className="flex items-center justify-between font-mono-num text-[11px] font-bold uppercase text-[#4A443B] border-b border-[#D6D1C7] pb-2">
                    <span className="inline-flex items-center gap-1">
                      <Trophy className="w-3.5 h-3.5 text-[#B85600]" />
                      SĂN SAO TUẦN NÀY
                    </span>
                    <span>ĐIỂM XP</span>
                  </div>
                  {MOCK_LEADERBOARD.map((row) => (
                    <div
                      key={row.rank}
                      className="flex items-center justify-between text-sm font-bold"
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-6 h-6 flex items-center justify-center border-2 border-[#141414] font-mono-num text-xs font-bold ${row.badgeBg}`}
                        >
                          {row.rank}
                        </span>
                        <span className="truncate">{row.name}</span>
                      </div>
                      <span className="font-mono-num text-xs font-bold text-[#4A443B]">
                        {row.pts}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-display font-black uppercase text-2xl leading-tight">
                  Học đều mỗi ngày, tích lũy huy hiệu{' '}
                  <PixelSparkle className="w-5 h-5 inline-block -mt-1" color="#B85600" />
                </h3>
              </div>
            </div>

            {/* 03 Mistake Notebook */}
            <div className="bg-[#476D33] text-white nb-card p-6 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 mb-4">
                  <span className="font-mono-num text-xs font-bold px-2 py-0.5 bg-[#141414] text-white">
                    03
                  </span>
                  <span className="font-mono-num text-xs font-bold uppercase tracking-widest text-[#FFE566]">
                    SỔ TAY LỖI SAI
                  </span>
                </div>

                <div className="bg-[#FFF9ED] text-[#141414] border-2 border-[#141414] shadow-[3px_3px_0_#141414] p-4 mb-5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 font-display font-extrabold text-sm">
                      <BookMarked className="w-4 h-4 text-[#C81E1E]" />
                      Câu cần ôn lại
                    </span>
                    <span className="font-mono-num text-xl font-black px-2 py-0.5 bg-[#FFE566] border-2 border-[#141414]">
                      12
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#4A443B] mt-2 leading-relaxed">
                    Hoàn thành và nộp bài — các câu làm sai sẽ tự động được gom vào Sổ tay lỗi sai
                    kèm giải thích chi tiết để bạn ôn tập lại.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-display font-black uppercase text-2xl leading-tight">
                  Ôn đúng lỗ hổng kiến thức{' '}
                  <PixelSparkle className="w-5 h-5 inline-block -mt-1" color="#FFE566" />
                </h3>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#FFE566] text-[#141414] nb-btn nb-focus font-display font-extrabold text-xs uppercase"
                >
                  Làm bài để kiểm tra trình độ
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 04 Teacher AI Import Spotlight */}
            <div className="bg-[#F3793A] text-[#141414] nb-card p-6 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 mb-4">
                  <span className="font-mono-num text-xs font-bold px-2 py-0.5 bg-[#141414] text-white">
                    04
                  </span>
                  <span className="font-mono-num text-xs font-bold uppercase tracking-widest">
                    DÀNH CHO GIÁO VIÊN
                  </span>
                </div>

                <div className="bg-white border-2 border-[#141414] shadow-[4px_4px_0_#141414] p-4 relative mb-5">
                  <span className="absolute -top-3 -right-2 bg-[#F472B6] text-[#141414] font-mono-num text-[11px] font-bold px-2 py-0.5 border-2 border-[#141414] rotate-6">
                    AI IMPORT
                  </span>
                  <div className="flex items-center gap-2 font-mono-num text-xs font-bold text-[#4A443B]">
                    <Award className="w-4 h-4 text-[#B85600]" />
                    <span>PDF → BÀI TẬP TƯƠNG TÁC</span>
                  </div>
                  <p className="text-sm font-bold text-[#141414] mt-2">
                    Tải file đề PDF → tự động tách đoạn đọc, câu hỏi & đáp án → Giáo viên duyệt,
                    giao bài theo Lớp / Unit và xuất bảng điểm Excel chỉ trong 2 phút.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="font-display font-black uppercase text-2xl leading-tight">
                  Không gian quản lý Giáo viên
                </h3>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="inline-flex items-stretch nb-btn nb-focus bg-[#141414] text-white"
                >
                  <span className="w-10 flex items-center justify-center bg-[#FF9F1C] text-[#141414] border-r-2 border-[#141414]">
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </span>
                  <span className="px-4 py-2 font-display font-extrabold text-xs uppercase">
                    Mở Teacher Workspace
                  </span>
                </button>
              </div>
            </div>
          </section>
        </div>

        {/* Pixel Forest Bottom Illustration */}
        <PixelForestStrip />

        {/* Compact Footer */}
        <footer className="bg-[#141414] text-[#FFF9ED] border-t-4 border-[#141414]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-semibold">
            <div>
              <strong className="font-display text-white">Johnie English LMS</strong> — Nền tảng
              học, luyện đề & quản lý lớp Tiếng Anh trực tuyến.
            </div>
            <div className="font-mono-num text-[#D6D1C7]">
              Tiểu học · THCS · THPT · Cambridge & IELTS
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
