# Johnie English — LMS & Interactive Exam Demo

Bản demo tương tác nền tảng học và giao bài tập Tiếng Anh theo phong cách **Retro Gamified Neo-Brutalism**, sử dụng bộ đề thật **40 câu hỏi (6 phần A–F)** trích xuất từ `GS 11 - U4 - ADVANCED 02.pdf`.

## Cấu trúc thư mục

- `frontend/` — Ứng dụng React + TypeScript + Vite + Tailwind CSS v4 + Lucide Icons
- `theieltsdictionary.com-DESIGN.md` — Đặc tả Design System v2.0 (WCAG AA/AAA verified tokens & component specs)
- `GS 11 - U4 - ADVANCED 02.pdf` — File đề gốc Global Success 11, Unit 4: ASEAN and Vietnam (8 trang, 40 câu)

## Tính năng trong bản Demo

- **Cổng Học sinh (`StudentPortal`):** Giao diện Neo-Brutalism + Pixel Art, 5 thẻ kỹ năng sọc bậc thang chuẩn tương phản WCAG, bảng xếp hạng tuần, Sổ tay lỗi sai đồng bộ tự động.
- **Phòng làm bài 40 câu (`ExamRoom`):**
  - Giao diện 2 cột song song cho các phần có đoạn văn chung (Phần A, B, D, E, F) với chỗ trống `(1)–(22)` tương tác và điền đáp án trực tiếp trong đoạn văn.
  - Sắp xếp hội thoại / bức thư / đoạn văn cho Phần C (13–17).
  - Đếm ngược 50 phút, tự động lưu bài (`localStorage`), phím tắt `A/B/C/D`, bảng điều hướng 40 câu, nút `Điền mẫu demo`, chấm điểm tự động thang 10 + biểu đồ 6 phần + lời giải tiếng Việt chi tiết.
- **Góc nhìn Giáo viên (`TeacherPreview`):** Mô phỏng quy trình 4 bước AI Import PDF, chỉnh sửa/duyệt đáp án trực tiếp (đồng bộ live sang Phòng làm bài Học sinh), và cấu hình giao bài.

## Chạy local

```bash
cd frontend
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:5173/`.
