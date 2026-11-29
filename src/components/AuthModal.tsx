import React, { useEffect, useState } from 'react';
import { GoogleLogin, type CredentialResponse } from '@react-oauth/google';
import { AlertCircle, Loader2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { AuthUser } from '../types/auth';
import { PixelAstroCarrotDuo } from './PixelArtwork';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated?: (user: AuthUser) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  onClose,
  onAuthenticated,
}) => {
  const { busy, error, clearError, loginWithGoogle } = useAuth();
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setLocalError(null);
      clearError();
    }
  }, [open, clearError]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const displayError = localError || error;

  const handleGoogleSuccess = async (response: CredentialResponse) => {
    setLocalError(null);
    if (!response.credential) {
      setLocalError('Không nhận được token xác thực từ Google.');
      return;
    }

    try {
      const loggedUser = await loginWithGoogle(response.credential);
      onAuthenticated?.(loggedUser);
      onClose();
    } catch {
      // error already stored in AuthContext
    }
  };

  return (
    <div
      className="fixed inset-0 z-[900] bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white border-[3px] border-[#141414] shadow-[8px_8px_0_#141414] overflow-hidden"
      >
        {/* Header Band */}
        <div className="bg-[#FFF9ED] border-b-[3px] border-[#141414] px-6 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <PixelAstroCarrotDuo className="scale-75 -ml-2" mood="happy" />
            <h2
              id="auth-modal-title"
              className="font-display font-black text-xl text-[#141414] leading-tight"
            >
              Đăng nhập Johnie English
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng hộp thoại đăng nhập"
            className="w-9 h-9 bg-white border-2 border-[#141414] flex items-center justify-center hover:bg-[#FFE566] nb-focus shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Clean Google-Only Login Body */}
        <div className="p-6 space-y-4">
          {displayError && (
            <div
              role="alert"
              className="p-3 bg-[#FEF2F2] border-2 border-[#C81E1E] text-[#C81E1E] text-xs font-bold flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{displayError}</span>
            </div>
          )}

          <div className="flex flex-col items-center gap-3 py-2">
            {busy ? (
              <div className="w-full py-3 bg-[#FFF9ED] border-2 border-[#141414] flex items-center justify-center gap-2 font-display font-bold text-sm text-[#141414]">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Đang đăng nhập...</span>
              </div>
            ) : (
              <div className="w-full flex justify-center">
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={() =>
                    setLocalError(
                      'Không thể mở cửa sổ Google Sign-In. Kiểm tra Authorized JavaScript origins (http://localhost:5173) trên Google Cloud Console.'
                    )
                  }
                  theme="outline"
                  size="large"
                  shape="rectangular"
                  text="continue_with"
                  width="360"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
