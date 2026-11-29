import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getHomePathForRole } from '../components/RouteGuards';
import { PixelAstroCarrotDuo } from '../components/PixelArtwork';

export const NotFoundPage: React.FC = () => {
  const location = useLocation();
  const { user } = useAuth();
  const homePath = user ? getHomePathForRole(user.role) : '/';

  return (
    <div className="min-h-[calc(100vh-68px)] bg-[#FFF9ED] flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white border-[3px] border-[#141414] shadow-[8px_8px_0_#141414] p-8 text-center space-y-5">
        <div className="flex justify-center">
          <PixelAstroCarrotDuo mood="curious" />
        </div>

        <div className="inline-block font-mono-num text-xs font-bold uppercase px-2.5 py-1 bg-[#FFE566] text-[#141414] border-2 border-[#141414]">
          404 · KHÔNG TÌM THẤY TRANG
        </div>

        <h1 className="font-display font-black text-2xl sm:text-3xl text-[#141414] leading-tight">
          Đường dẫn này không tồn tại
        </h1>

        <p className="text-sm font-semibold text-[#4A443B] leading-relaxed">
          Không tìm thấy trang tại{' '}
          <code className="font-mono-num text-xs bg-[#FFF9ED] px-1.5 py-0.5 border border-[#141414] text-[#141414]">
            {location.pathname}
          </code>
          . Vui lòng kiểm tra lại đường dẫn hoặc quay về trang chính.
        </p>

        <div className="pt-1">
          <Link
            to={homePath}
            className="inline-flex items-stretch nb-btn nb-focus bg-[#141414] text-white"
          >
            <span className="w-10 flex items-center justify-center bg-[#FF9F1C] text-[#141414] border-r-2 border-[#141414]">
              <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
            </span>
            <span className="px-5 py-2.5 font-display font-extrabold text-xs sm:text-sm uppercase">
              {user ? 'Về không gian làm việc' : 'Về trang chủ'}
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
};
