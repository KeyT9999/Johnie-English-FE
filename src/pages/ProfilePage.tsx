import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Mail,
  Phone,
  Save,
  School,
  Target,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ApiClientError } from '../services/api';
import { getHomePathForRole } from '../components/RouteGuards';
import { PixelAstroCarrotDuo } from '../components/PixelArtwork';

function formatDateVi(iso?: string): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export const ProfilePage: React.FC = () => {
  const { user, updateProfile } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [phone, setPhone] = useState(user?.profile?.phone ?? '');
  const [dateOfBirth, setDateOfBirth] = useState(user?.profile?.dateOfBirth ?? '');
  const [grade, setGrade] = useState<string>(
    user?.profile?.grade ? String(user.profile.grade) : ''
  );
  const [className, setClassName] = useState(user?.profile?.className ?? '');
  const [school, setSchool] = useState(user?.profile?.school ?? '');
  const [targetBand, setTargetBand] = useState(user?.profile?.targetBand ?? '');
  const [bio, setBio] = useState(user?.profile?.bio ?? '');

  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    if (!user) return;
    setFullName(user.fullName);
    setPhone(user.profile?.phone ?? '');
    setDateOfBirth(user.profile?.dateOfBirth ?? '');
    setGrade(user.profile?.grade ? String(user.profile.grade) : '');
    setClassName(user.profile?.className ?? '');
    setSchool(user.profile?.school ?? '');
    setTargetBand(user.profile?.targetBand ?? '');
    setBio(user.profile?.bio ?? '');
  }, [user]);

  if (!user) return null;

  const isTeacher = user.role === 'TEACHER';
  const backPath = getHomePathForRole(user.role);
  const initials = user.fullName
    .split(' ')
    .map((w) => w[0])
    .slice(-2)
    .join('')
    .toUpperCase();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = fullName.trim().replace(/\s+/g, ' ');
    if (cleanedName.length < 2) {
      setStatusMsg({ type: 'error', text: 'Vui lòng nhập họ và tên đầy đủ (tối thiểu 2 ký tự).' });
      return;
    }

    setSaving(true);
    setStatusMsg(null);
    try {
      await updateProfile({
        fullName: cleanedName,
        profile: {
          phone: phone.trim() || null,
          dateOfBirth: dateOfBirth.trim() || null,
          grade: grade ? Number(grade) : null,
          className: className.trim() || null,
          school: school.trim() || null,
          targetBand: targetBand.trim() || null,
          bio: bio.trim() || null,
        },
      });
      setStatusMsg({
        type: 'success',
        text: 'Đã lưu thông tin hồ sơ thành công!',
      });
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text: err instanceof ApiClientError ? err.message : 'Không thể lưu hồ sơ lúc này.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-68px)] bg-[#FFF9ED] py-7 pb-16">
      <div className="max-w-[920px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Back Navigation */}
        <div className="flex items-center justify-between gap-3">
          <Link
            to={backPath}
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border-2 border-[#141414] shadow-[3px_3px_0_#141414] font-display font-bold text-xs uppercase text-[#141414] hover:bg-[#FFE566] transition-colors nb-focus"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại</span>
          </Link>
          <span className="font-mono-num text-xs font-bold uppercase text-[#4A443B]">
            HỒ SƠ CÁ NHÂN
          </span>
        </div>

        {/* Profile Overview Header Card */}
        <div className="bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            {user.avatar ? (
              <img
                src={user.avatar}
                alt={user.fullName}
                referrerPolicy="no-referrer"
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-[3px] border-[#141414] object-cover shrink-0 shadow-[3px_3px_0_#141414]"
              />
            ) : (
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-[#536632] text-white border-[3px] border-[#141414] shadow-[3px_3px_0_#141414] flex items-center justify-center font-display font-black text-2xl shrink-0">
                {initials}
              </div>
            )}

            <div className="min-w-0 space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span
                  className={`font-mono-num text-[11px] font-bold px-2 py-0.5 border-2 border-[#141414] ${
                    isTeacher ? 'bg-[#536632] text-white' : 'bg-[#FFE566] text-[#141414]'
                  }`}
                >
                  {isTeacher ? 'GIÁO VIÊN' : 'HỌC SINH'}
                </span>
                <span className="font-mono-num text-[11px] font-bold text-[#4A443B]">
                  Tham gia: {formatDateVi(user.createdAt)}
                </span>
              </div>
              <h1 className="font-display font-black text-xl sm:text-2xl text-[#141414] truncate">
                {user.fullName}
              </h1>
              <div className="inline-flex items-center gap-1.5 font-mono-num text-xs font-semibold text-[#4A443B] truncate">
                <Mail className="w-3.5 h-3.5 text-[#536632] shrink-0" />
                <span className="truncate">{user.email}</span>
              </div>
            </div>
          </div>

          <PixelAstroCarrotDuo className="hidden sm:inline-flex scale-90 shrink-0" mood="happy" />
        </div>

        {/* Editable Profile Form */}
        <form
          onSubmit={handleSubmit}
          className="bg-white border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] overflow-hidden"
        >
          <div className="px-6 py-4 bg-[#FFF9E3] border-b-[3px] border-[#141414] flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display font-black text-lg text-[#141414]">
                Chỉnh sửa thông tin cá nhân
              </h2>
              <p className="text-xs font-semibold text-[#4A443B] mt-0.5">
                Họ và tên bạn cập nhật tại đây sẽ được giữ cố định kể cả khi đăng nhập lại bằng
                Google.
              </p>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {statusMsg && (
              <div
                role="status"
                aria-live="polite"
                className={`p-3.5 border-2 text-xs sm:text-sm font-bold flex items-center gap-2 ${
                  statusMsg.type === 'success'
                    ? 'bg-[#ECFDF5] border-[#15803D] text-[#15803D]'
                    : 'bg-[#FEF2F2] border-[#C81E1E] text-[#C81E1E]'
                }`}
              >
                {statusMsg.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0" />
                )}
                <span>{statusMsg.text}</span>
              </div>
            )}

            {/* Row 1: Full Name & Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-fullname"
                  className="flex items-center gap-1.5 font-display font-extrabold text-xs uppercase text-[#141414]"
                >
                  <UserIcon className="w-3.5 h-3.5 text-[#536632]" />
                  <span>
                    Họ và tên <span className="text-[#C81E1E]">*</span>
                  </span>
                </label>
                <input
                  id="profile-fullname"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="VD: Nguyễn Minh Anh"
                  className="w-full bg-white border-2 border-[#141414] px-3.5 py-2.5 text-sm font-bold text-[#141414] placeholder:text-[#6B655B] placeholder:font-semibold nb-focus"
                />
                <p className="text-[11px] font-semibold text-[#4A443B]">
                  Hiển thị trong lớp học, bảng điểm và khi nộp bài.
                </p>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="profile-email"
                  className="flex items-center gap-1.5 font-display font-extrabold text-xs uppercase text-[#141414]"
                >
                  <Mail className="w-3.5 h-3.5 text-[#4A443B]" />
                  <span>Email tài khoản Google</span>
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={user.email}
                  disabled
                  className="w-full bg-[#F4F1EA] border-2 border-[#141414]/40 px-3.5 py-2.5 font-mono-num text-sm font-semibold text-[#4A443B] cursor-not-allowed"
                />
                <p className="text-[11px] font-semibold text-[#4A443B]">
                  Email gắn với tài khoản Google và không thể thay đổi.
                </p>
              </div>
            </div>

            {/* Row 2: Phone & Date of Birth */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-phone"
                  className="flex items-center gap-1.5 font-display font-extrabold text-xs uppercase text-[#141414]"
                >
                  <Phone className="w-3.5 h-3.5 text-[#536632]" />
                  <span>Số điện thoại</span>
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  maxLength={25}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="VD: 0912 345 678"
                  className="w-full bg-white border-2 border-[#141414] px-3.5 py-2.5 text-sm font-semibold text-[#141414] placeholder:text-[#6B655B] nb-focus"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="profile-dob"
                  className="flex items-center gap-1.5 font-display font-extrabold text-xs uppercase text-[#141414]"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#536632]" />
                  <span>Ngày sinh</span>
                </label>
                <input
                  id="profile-dob"
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  className="w-full bg-white border-2 border-[#141414] px-3.5 py-2.5 text-sm font-semibold text-[#141414] nb-focus"
                />
              </div>
            </div>

            {/* Row 3: School & Grade / Class */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="profile-school"
                  className="flex items-center gap-1.5 font-display font-extrabold text-xs uppercase text-[#141414]"
                >
                  <School className="w-3.5 h-3.5 text-[#536632]" />
                  <span>{isTeacher ? 'Trường / Trung tâm giảng dạy' : 'Trường học'}</span>
                </label>
                <input
                  id="profile-school"
                  type="text"
                  maxLength={150}
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  placeholder={isTeacher ? 'VD: Johnie English Center' : 'VD: THPT Chu Văn An'}
                  className="w-full bg-white border-2 border-[#141414] px-3.5 py-2.5 text-sm font-semibold text-[#141414] placeholder:text-[#6B655B] nb-focus"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="profile-target"
                  className="flex items-center gap-1.5 font-display font-extrabold text-xs uppercase text-[#141414]"
                >
                  <Target className="w-3.5 h-3.5 text-[#B85600]" />
                  <span>{isTeacher ? 'Chuyên môn / Khối phụ trách' : 'Mục tiêu Tiếng Anh'}</span>
                </label>
                <input
                  id="profile-target"
                  type="text"
                  maxLength={80}
                  value={targetBand}
                  onChange={(e) => setTargetBand(e.target.value)}
                  placeholder={
                    isTeacher ? 'VD: THPT & IELTS 7.0+' : 'VD: IELTS 6.5+, 9+ Tiếng Anh THPT'
                  }
                  className="w-full bg-white border-2 border-[#141414] px-3.5 py-2.5 text-sm font-semibold text-[#141414] placeholder:text-[#6B655B] nb-focus"
                />
              </div>
            </div>

            {/* Student-specific Grade & Class row */}
            {!isTeacher && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="profile-grade"
                    className="flex items-center gap-1.5 font-display font-extrabold text-xs uppercase text-[#141414]"
                  >
                    <GraduationCap className="w-3.5 h-3.5 text-[#536632]" />
                    <span>Khối lớp</span>
                  </label>
                  <select
                    id="profile-grade"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="w-full bg-white border-2 border-[#141414] px-3.5 py-2.5 text-sm font-bold text-[#141414] nb-focus"
                  >
                    <option value="">-- Chọn khối lớp --</option>
                    {Array.from({ length: 12 }, (_, i) => i + 1).map((g) => (
                      <option key={g} value={String(g)}>
                        Lớp {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="profile-class"
                    className="flex items-center gap-1.5 font-display font-extrabold text-xs uppercase text-[#141414]"
                  >
                    <School className="w-3.5 h-3.5 text-[#536632]" />
                    <span>Lớp ở trường</span>
                  </label>
                  <input
                    id="profile-class"
                    type="text"
                    maxLength={40}
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    placeholder="VD: 11A1"
                    className="w-full bg-white border-2 border-[#141414] px-3.5 py-2.5 text-sm font-semibold text-[#141414] placeholder:text-[#6B655B] nb-focus"
                  />
                </div>
              </div>
            )}

            {/* Bio / Note */}
            <div className="space-y-1.5">
              <label
                htmlFor="profile-bio"
                className="font-display font-extrabold text-xs uppercase text-[#141414] block"
              >
                Giới thiệu ngắn / Ghi chú
              </label>
              <textarea
                id="profile-bio"
                rows={3}
                maxLength={500}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder={
                  isTeacher
                    ? 'Thông tin liên hệ lớp học, lịch dạy hoặc lời nhắn cho học sinh...'
                    : 'Sở thích học tập, phần kỹ năng muốn cải thiện...'
                }
                className="w-full bg-white border-2 border-[#141414] px-3.5 py-2.5 text-sm font-semibold text-[#141414] placeholder:text-[#6B655B] nb-focus resize-y"
              />
            </div>

            {/* Submit Actions */}
            <div className="pt-2 flex flex-wrap items-center justify-end gap-3 border-t-2 border-[#E5E0D5]">
              <Link
                to={backPath}
                className="px-4 py-2.5 bg-white border-2 border-[#141414] font-display font-bold text-xs uppercase text-[#141414] hover:bg-[#FFF9ED] nb-focus"
              >
                Hủy
              </Link>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-stretch nb-btn nb-focus bg-[#141414] text-white disabled:opacity-60"
              >
                <span className="w-10 flex items-center justify-center bg-[#FF9F1C] text-[#141414] border-r-2 border-[#141414]">
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 stroke-[2.5]" />
                  )}
                </span>
                <span className="px-5 py-2.5 font-display font-extrabold text-xs sm:text-sm uppercase">
                  {saving ? 'Đang lưu...' : 'Lưu thông tin'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
