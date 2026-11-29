# Johnie English — Frontend

Giao diện web cho hệ thống học & giao bài Tiếng Anh **Johnie English LMS**, xây dựng bằng **React 19 + TypeScript + Vite + Tailwind CSS v4** theo phong cách Neo-Brutalism × Retro Pixel.

## Tính năng chính

- **Trang chủ & Đăng nhập Google**: Tích hợp `@react-oauth/google`, tự động điều hướng theo vai trò Giáo viên / Học sinh sau khi đăng nhập.
- **Không gian Giáo viên (Teacher Workspace)**: Tổng quan KPI & bài chờ chấm, Quản lý lớp học (mã lớp 6 ký tự), Kho Đề phân cấp 3 tầng (`Khối/Lớp → Unit → Đề`) kèm Visual Builder + Upload PDF, Giao bài theo lớp, Bảng điểm & Xuất Excel.
- **Không gian Học sinh (Student Portal)**: Tham gia lớp bằng mã, danh sách bài tập được giao & hạn nộp, Kho Đề luyện tập tự do, Phòng thi 2 khung song song (đoạn đọc – câu hỏi) có auto-save & đồng hồ đếm ngược, Lịch sử làm bài, Sổ tay lỗi sai & Bảng xếp hạng lớp.

## Cài đặt & Chạy local

```bash
npm install
cp .env.example .env
# Điền VITE_API_URL và VITE_GOOGLE_CLIENT_ID vào .env
npm run dev
```

## Build production

```bash
npm run build
npm run preview
```
