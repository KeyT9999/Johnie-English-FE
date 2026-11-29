---
version: "2.0"
name: The IELTS Dictionary (Neubrutalist Pixel EdTech)
description: |
  Playful Neubrutalism meets Retro Pixel-Art EdTech design system derived from
  live UI screenshots of The IELTS Dictionary and audited/upgraded with UI UX Pro Max.
  Combines a warm sage-green graph-paper Hero section with a bright sky-blue cloud
  canvas hosting 5 color-coded stepped-stripe IELTS skill cards, numbered Bento
  modules (01–06), hard-bordered offset-shadow components, tactile split CTAs,
  gamified leaderboards, an accessible consultation form, and a pixel-art forest
  footer. All foreground/background pairs are mathematically verified for WCAG 2.1 AA+.
source:
  url: "https://theieltsdictionary.com/"
  derivedFrom:
    - "Original DOM token extraction (v1.0)"
    - "4 live UI screenshots (Hero + Modal, 5 Skill Cards + 01–02, E-Learning + 04–06, Stats + Form + Pixel Footer)"
    - "UI UX Pro Max audit (Neubrutalism, Pixel Art, EdTech UX, WCAG 2.1 AA, HTML/Tailwind)"
  updatedAt: "2026-11-29"
  tokensMeasured: true
  wcagVerified: "AA/AAA"

colors:
  # Brand & Core Atmosphere
  primary: "#536632"          # Deepened sage green (6.34:1 with white) — Primary CTA & active brand fill
  primary-soft: "#6A8042"     # Original sage green — Decorative brand fills, large display highlights
  hero-bg: "#4E612F"          # Hero sage-green graph-paper background (6.83:1 with white)
  accent: "#ED7A13"           # Energetic orange (6.49:1 with ink #141414) — Highlights, stickers, icons
  accent-deep: "#B85600"      # Deep orange (4.81:1 with white) — White-text orange badges/tags
  amber-cta: "#FF9F1C"        # Split-button arrow square (8.97:1 with ink #141414)

  # Sky Canvas Background
  sky-top: "#5FB2EA"
  sky-mid: "#8DCBF2"
  sky-bottom: "#BFE2F8"

  # Neutrals & Surfaces
  canvas: "#FFFFFF"           # Pure card/input/modal surface
  cream: "#FFF9ED"            # Warm cream stat sub-cards & pill highlights
  cream-warm: "#FFF9E3"       # Warm butter-cream consultation form surface
  surface-muted: "#F4F1EA"    # Subtle neutral tint
  ink: "#141414"              # Primary headings, borders (2–3px), offset shadows, dark CTA bar
  body: "#1F1D1A"             # Body copy on light surfaces (16.5:1 on white)
  muted: "#4A443B"            # Secondary captions & labels (9.63:1 on white, 9.18:1 on cream)
  placeholder: "#6B655B"      # Input placeholder & hints (5.77:1 on white — replaces unreadable #F1DFC4)
  border-subtle: "#D6D1C7"    # Hairline internal dividers inside cards

  # 5 IELTS Skill Cards (Tuned top-band surface + guaranteed WCAG AA/AAA text)
  skill-listening: "#2F63E0"       # White text 5.27:1 [AA] (original #4E7FF5 preserved in lower stripe)
  skill-listening-mid: "#4E7FF5"
  skill-reading: "#118259"         # White text 4.82:1 [AA] (original #1EB57E preserved in lower stripe)
  skill-reading-mid: "#1EB57E"
  skill-speaking: "#FBBD2E"        # Ink #141414 text 10.90:1 [AAA] (fixes original 1.69:1 white-on-yellow FAIL)
  skill-writing: "#D13D22"         # White text 4.77:1 [AA] (original #F0563A preserved in lower stripe)
  skill-writing-mid: "#F0563A"
  skill-vocab: "#7B3FD1"           # White text 6.05:1 [AA] (original #9B5DE6 preserved in lower stripe)
  skill-vocab-mid: "#9B5DE6"

  # Numbered Bento Module Surfaces (01–06 + Stats + Decorative)
  bento-01-pink: "#F7A4B6"         # 01 Adaptive Learning (Ink #141414 -> 9.60:1 AAA)
  bento-02-navy: "#1D2355"         # 02 Hôm nay học gì (White -> 14.75:1 AAA)
  bento-03-sky: "#4FADEA"          # 03 Khóa học E-Learning banner (Ink #141414 -> 7.45:1 AAA)
  bento-04-yellow: "#F6C948"       # 04 Đua Top / Săn VIP (Ink #141414 -> 11.73:1 AAA)
  bento-05-olive: "#476D33"        # 05 TID Community (White -> 5.99:1 AA)
  bento-06-orange: "#F3793A"       # 06 Bài viết của TID (Ink #141414 -> 6.67:1 AA)
  stats-green: "#1E7A52"           # Stats container green (White -> 5.30:1 AA)
  fab-yellow: "#FDE047"            # Floating GÓP Ý button (Ink #141414 -> 13.97:1 AAA)
  sticker-pink: "#F472B6"          # "MỚI" tilted sticker (Ink #141414 -> 6.96:1 AA)
  highlight-yellow: "#FFE566"      # Text highlighter mark (Ink #141414 -> 14.61:1 AAA)

  # Pixel Forest Footer Palette
  pixel-grass: "#78CB47"
  pixel-tree-pink: "#F49AB6"
  pixel-tree-leaf: "#7BC145"
  pixel-tree-pine: "#3B7A3B"
  pixel-tree-trunk: "#6E4226"

  # Semantic Status Colors (NEW in v2.0 — WCAG AA verified)
  success: "#15803D"
  success-bg: "#ECFDF5"
  warning: "#9A5B00"
  warning-bg: "#FFFBEB"
  error: "#C81E1E"
  error-bg: "#FEF2F2"
  info: "#1D4ED8"
  info-bg: "#EFF6FF"

typography:
  # Streamlined 3-font system (removed redundant Plus Jakarta Sans; normalized modular scale)
  families:
    display: '"Be Vietnam Pro", system-ui, -apple-system, sans-serif'
    body: '"Quicksand", system-ui, -apple-system, sans-serif'
    mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace'
  scale:
    display-xl:  { font: display, size: "clamp(2.5rem, 5vw, 4.25rem)", weight: 900, lineHeight: 1.05, tracking: "-0.03em", transform: "uppercase" }
    display-lg:  { font: display, size: "clamp(2rem, 3.6vw, 3rem)",    weight: 800, lineHeight: 1.10, tracking: "-0.025em", transform: "uppercase" }
    heading-xl:  { font: display, size: "clamp(1.625rem, 2.5vw, 2.25rem)", weight: 800, lineHeight: 1.15, tracking: "-0.02em", transform: "uppercase" }
    heading-lg:  { font: display, size: "1.5rem",   weight: 800, lineHeight: 1.20, tracking: "-0.015em", transform: "uppercase" }
    heading-md:  { font: display, size: "1.25rem",  weight: 800, lineHeight: 1.25, tracking: "-0.01em",  transform: "uppercase" }
    body-lg:     { font: body,    size: "1rem",     weight: 600, lineHeight: 1.60, tracking: "0" }
    body-md:     { font: body,    size: "0.9375rem", weight: 600, lineHeight: 1.55, tracking: "0" }
    body-sm:     { font: body,    size: "0.875rem", weight: 600, lineHeight: 1.50, tracking: "0" }
    kicker-mono: { font: mono,    size: "0.75rem",  weight: 700, lineHeight: 1.40, tracking: "0.10em", transform: "uppercase" }

spacing:
  base: 4px
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 20px
  xl: 24px
  2xl: 32px
  3xl: 40px
  section: 48px
  band: 64px

rounded:
  none: 0px          # Neubrutalist Bento cards, skill cards, inputs, split buttons
  sm: 6px            # Small tags, stat pills inside cards
  md: 12px           # Primary standalone buttons, modals (optional crisp variant)
  full: 9999px       # Header nav pills, badges, FAB circle, hero search/CTA pill

borderWidths:
  hairline: 1px      # Internal subtle dividers & secondary outline pills
  default: 2px       # Buttons, inputs, sticky navbar bottom border, sub-cards, FAB
  bold: 3px          # Major Bento cards, skill cards, modals, announcement containers

shadows:
  none: "none"
  pressed: "1px 1px 0px #141414"
  sm: "3px 3px 0px #141414"        # Compact pills, FAB, stat sub-cards, stickers
  md: "4px 4px 0px #141414"        # Buttons, split CTAs, secondary cards
  lg: "6px 6px 0px #141414"        # Major Bento cards, 5 skill cards, modal dialogs

zIndex:
  base: 1
  dropdown: 20
  sticky-nav: 100
  fab: 150
  drawer: 200
  modal-backdrop: 900
  modal: 910
  toast: 1000

breakpoints:
  sm: 640px
  md: 768px
  lg: 1024px
  xl: 1280px
  2xl: 1440px
  containerMax: 1320px
---

# Design System: The IELTS Dictionary (v2.0 — Code-Ready Spec)

> **Tóm tắt nâng cấp từ v1.0 → v2.0 (dựa trên 4 ảnh giao diện thực tế + UI UX Pro Max):**
> 1. **Bổ sung đầy đủ toàn bộ hệ màu từ 4 ảnh chụp** (v1.0 chỉ trích xuất phần Hero/Modal): Sky Canvas, 5 màu Skill Card có sọc bậc thang retro, 6 Bento Module `01–06`, Stats Container, Lead Form Cream, Split CTA, Pixel Forest Footer và thang màu trạng thái Semantic (`success`, `warning`, `error`, `info`).
> 2. **Sửa toàn bộ lỗi tương phản WCAG 2.1:** Thẻ `SPEAKING` đổi chữ trắng (1.69:1 FAIL) → chữ đen `#141414` (10.90:1 AAA); điều chỉnh top-band của 4 thẻ kỹ năng còn lại để chữ mô tả đạt ≥ 4.77:1; thay placeholder `#F1DFC4` (1.30:1 FAIL) → `#6B655B` (5.77:1 AA).
> 3. **Thống nhất hướng mỹ thuật (Art Direction):** Chốt hệ **Neubrutalism (UI/khung) + Pixel Art / Bold Black-Outline Flat (minh họa)** — loại bỏ sự xung đột với 3D render mịn ở thẻ `01–02` và nền kính quá mờ của Sticky Header.
> 4. **Khắc phục lỗi UX chuyển đổi:** Bỏ auto-popup "Đính chính" che màn hình đầu (chuyển thành announcement bar + trang riêng); bổ sung `<label>` thật cho Form + cân bằng chiều cao cột Form; đổi nút `"Đang cập nhật"` gây hiểu nhầm thành trạng thái waitlist/notify rõ ràng; thay dấu `*` trang trí bằng icon pixel sparkle SVG.
> 5. **Gọn hóa Typography:** Giảm từ 4 font + 25 cỡ chữ lẻ (`48.96px`, `37.44px`...) xuống **3 font + 9 bậc rõ ràng**, kèm CSS Variables & Tailwind tokens sẵn sàng code.

---

## 1. Visual Theme & Art Direction

**Concept:** *Playful Neubrutalism × Retro Pixel-Art EdTech* — Biến trải nghiệm luyện thi IELTS vốn căng thẳng thành một thế giới học tập giàu năng lượng, trực quan như game indie, nhưng vẫn giữ cấu trúc mô-đun rõ ràng và độ tin cậy học thuật cao.

**Hai quy tắc bất di bất dịch khi code giao diện này:**
1. **Neubrutalist Structural Shell:** Mọi khối nội dung lớn (Skill Cards, Bento `01–06`, Form, Modal) đều dùng góc vuông sắc (`0px`), viền đen đậm `2px–3px solid #141414`, và **đổ bóng cứng 0px blur** (`4px 4px 0` hoặc `6px 6px 0`). Không bao giờ dùng drop-shadow mờ mềm trên card.
2. **Unified Illustration Language:** Toàn bộ linh vật & minh họa dùng **Pixel Art** (`image-rendering: pixelated`) hoặc **Bold Flat Vector nét đen 2–3px** (như tờ báo `TID NEWS` hay tem thư `TID COMMUNITY`). **Không trộn** hình 3D mượt không viền (thay quả địa cầu/mặt trăng 3D ở khối `01` & `02` bằng phiên bản pixel-art hoặc flat viền đen).

---

## 2. Color System & Verified Contrast Matrix

### 2.1 Core Brand, Atmosphere & Neutrals

| Token | Hex | Vai trò sử dụng | Cặp màu chữ chuẩn | Tỷ lệ WCAG |
| :--- | :--- | :--- | :--- | :--- |
| `--color-hero-bg` | `#4E612F` | Nền Hero xanh rêu có lưới ô vuông | `#FFFFFF` | **6.83:1 (AA)** |
| `--color-primary` | `#536632` | Nút CTA chính, trạng thái active | `#FFFFFF` | **6.34:1 (AA)** |
| `--color-primary-soft` | `#6A8042` | Logo, mảng nhấn trang trí lớn | `#FFFFFF` (chữ lớn ≥24px) | **4.39:1 (AA-Lg)** |
| `--color-accent` | `#ED7A13` | Sticker, highlight, viền nhấn, icon | `#141414` | **6.49:1 (AA)** |
| `--color-accent-deep` | `#B85600` | Badge/nút cam dùng chữ trắng | `#FFFFFF` | **4.81:1 (AA)** |
| `--color-amber-cta` | `#FF9F1C` | Ô mũi tên `[→]` bên trái Split Button | `#141414` | **8.97:1 (AAA)** |
| `--color-sky-top` | `#5FB2EA` | Đỉnh nền bầu trời trang chính | `#141414` | **7.93:1 (AAA)** |
| `--color-sky-bottom` | `#BFE2F8` | Đáy nền bầu trời sát hàng cây pixel | `#141414` | **13.55:1 (AAA)** |
| `--color-canvas` | `#FFFFFF` | Nền input, modal, header đặc | `#141414` | **18.42:1 (AAA)** |
| `--color-cream` | `#FFF9ED` | Thẻ số liệu con (`01–04`), pill tóm tắt | `#141414` / `#4A443B` | **17.6:1 / 9.18:1** |
| `--color-cream-warm` | `#FFF9E3` | Nền khối Form tư vấn | `#141414` / `#4A443B` | **17.4:1 / 9.10:1** |
| `--color-ink` | `#141414` | Tiêu đề chính, viền card, bóng cứng, thanh nút đen | `#FFFFFF` | **18.42:1 (AAA)** |
| `--color-muted` | `#4A443B` | Chú thích, mô tả phụ, nhãn nhỏ | trên `#FFFFFF` / `#FFF9ED` | **9.63:1 (AAA)** |
| `--color-placeholder` | `#6B655B` | Placeholder input, text gợi ý | trên `#FFFFFF` | **5.77:1 (AA)** |

### 2.2 5 IELTS Skill Cards (Màu sọc bậc thang retro — Đã hiệu chỉnh WCAG AA+)

Mỗi thẻ kỹ năng giữ cấu trúc **58% đỉnh đặc màu để chứa chữ đọc rõ**, sau đó chuyển xuống **3 bậc sọc ngang nhạt dần (58% → 72% → 86% → 100%)** làm nền cho hình minh họa & khủng long pixel:

| Kỹ năng | Top Band (Vùng chữ) | Lower Mid Stripe | Màu chữ bắt buộc | Contrast |
| :--- | :--- | :--- | :--- | :--- |
| **LISTENING** | `#2F63E0` | `#4E7FF5` | `#FFFFFF` | **5.27:1 (AA)** |
| **READING** | `#118259` | `#1EB57E` | `#FFFFFF` | **4.82:1 (AA)** |
| **SPEAKING** | `#FBBD2E` | `#FCD062` | **`#141414` (BẮT BUỘC)** | **10.90:1 (AAA)** |
| **WRITING** | `#D13D22` | `#F0563A` | `#FFFFFF` | **4.77:1 (AA)** |
| **VOCAB & GRAMMAR** | `#7B3FD1` | `#9B5DE6` | `#FFFFFF` | **6.05:1 (AA)** |

### 2.3 Numbered Bento Modules (`01`–`06`) & Stats/Footer

| Khối / Module | Surface Hex | Foreground Hex | Contrast |
| :--- | :--- | :--- | :--- |
| `01` Adaptive Learning | `#F7A4B6` | `#141414` | **9.60:1 (AAA)** |
| `02` Hôm nay học gì | `#1D2355` | `#FFFFFF` | **14.75:1 (AAA)** |
| `03` Khóa học E-Learning | `#4FADEA` (stepped sky) | `#141414` | **7.45:1 (AAA)** |
| `04` Đua Top · Săn VIP | `#F6C948` | `#141414` | **11.73:1 (AAA)** |
| `05` TID Community | `#476D33` | `#FFFFFF` | **5.99:1 (AA)** |
| `06` Bài viết của TID | `#F3793A` | `#141414` | **6.67:1 (AA)** |
| Stats Container (trái Form) | `#1E7A52` | `#FFFFFF` (nhãn) / `#FFF9ED` (sub-cards) | **5.30:1 (AA)** |
| Nút nổi `GÓP Ý` (FAB) | `#FDE047` | `#141414` | **13.97:1 (AAA)** |
| Sticker `MỚI` / Highlight | `#F472B6` / `#FFE566` | `#141414` | **6.96:1 / 14.61:1** |

### 2.4 Semantic Status Colors (Mới — dùng cho Form, Quiz, Alert)

| Trạng thái | Text / Border | Surface Background | Contrast |
| :--- | :--- | :--- | :--- |
| **Success** (Đạt mục tiêu / Đáp án đúng) | `#15803D` | `#ECFDF5` | **4.76:1 (AA)** |
| **Warning** (Lưu ý / Sắp hết giờ) | `#9A5B00` | `#FFFBEB` | **5.23:1 (AA)** |
| **Error** (Lỗi nhập liệu / Đáp án sai) | `#C81E1E` | `#FEF2F2` | **5.24:1 (AA)** |
| **Info** (Thông báo / Đính chính) | `#1D4ED8` | `#EFF6FF` | **6.16:1 (AA)** |

---

## 3. Typography Rules

### 3.1 Font Import (Hỗ trợ đầy đủ dấu tiếng Việt)

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@600;700;800;900&family=JetBrains+Mono:wght@600;700&family=Quicksand:wght@500;600;700&display=swap"
  rel="stylesheet"
/>
```

### 3.2 Modular Scale (9 bậc chuẩn)

| Role | Font Family | Size | Weight | Line Height | Tracking | Ứng dụng thực tế |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Display XL** | Be Vietnam Pro | `clamp(2.5rem, 5vw, 4.25rem)` | 900 | `1.05` | `-0.03em` | Tiêu đề Hero & Banner `KHOÁ HỌC E-LEARNING` |
| **Display LG** | Be Vietnam Pro | `clamp(2rem, 3.6vw, 3rem)` | 800 | `1.10` | `-0.025em` | Tiêu đề thẻ Bento lớn (`01`, `02`, `04`) |
| **Heading XL** | Be Vietnam Pro | `clamp(1.625rem, 2.5vw, 2.25rem)` | 800 | `1.15` | `-0.02em` | Tiêu đề thẻ Bento 3 cột (`05`, `06`), số lớn `4000+`, `90%` |
| **Heading LG** | Be Vietnam Pro | `1.5rem` (24px) | 800 | `1.20` | `-0.015em` | Tiêu đề 5 thẻ kỹ năng (`LISTENING`, `READING`...) |
| **Heading MD** | Be Vietnam Pro | `1.25rem` (20px) | 800 | `1.25` | `-0.01em` | Tiêu đề Modal, Form header, Subsection |
| **Body LG** | Quicksand | `1rem` (16px) | 600 | `1.60` | `0` | Đoạn giới thiệu Hero, nội dung bài đọc/modal |
| **Body MD** | Quicksand | `0.9375rem` (15px) | 600 | `1.55` | `0` | Mô tả trong thẻ Bento, Input text, Button label |
| **Body SM** | Quicksand | `0.875rem` (14px) | 600 | `1.50` | `0` | Mô tả 5 thẻ kỹ năng, caption, form label |
| **Kicker / Mono** | JetBrains Mono | `0.75rem` (12px) | 700 | `1.40` | `+0.10em` | Badge `01`–`06`, `100+ ĐỀ`, điểm số `10.818`, `SINCE 2021` |

> **Quy tắc số liệu:** Dùng `font-variant-numeric: tabular-nums;` cho bảng xếp hạng (`10.818`, `10.115`) và thẻ thống kê (`4000+`, `90%`) để các cột số luôn thẳng hàng.

---

## 4. Component Specifications (Code-Ready)

> **Quy tắc Icon (UI UX Pro Max):** Dùng hoàn toàn bộ **Lucide Icons** (SVG stroke `2px`, `viewBox="0 0 24 24"`, kích thước cố định `w-4 h-4` / `w-5 h-5`). **Cấm dùng emoji** (`📧`, `📞`, `🔒`) làm UI icon trong form hoặc nút.

### 4.1 Sticky Top Navigation Bar *(Đã nâng cấp từ glass mờ → thanh rõ nét có điều hướng)*
- **Container:** `sticky top-0 z-[100] h-[72px] bg-white/95 backdrop-blur-sm border-b-2 border-[#141414]`
- **Left:** Brand mark (icon sách chữ D bo góc `8px` nền `#536632`) + wordmark **The IELTS** (`#141414`, bold) **Dictionary** (`#536632`, bold).
- **Center (Desktop `lg:flex`, ẩn trên mobile vào Drawer):** 4–5 liên kết chính: `Luyện đề`, `Lộ trình`, `Khóa học`, `Cộng đồng`, `Bài viết` (`Be Vietnam Pro` 14px, weight 700, hover underline đậm `2px`).
- **Right:**
  - Language pill (`VI` + globe SVG), Notification icon button (`w-10 h-10`, bắt buộc có `aria-label="Thông báo"`), User pill (`Khách` + avatar + chevron).
  - Mobile `< 1024px`: Nút Hamburger (`w-10 h-10`, `border-2 border-[#141414]`, `rounded-full`, `aria-label="Mở menu"`) mở slide-over Drawer.

### 4.2 Announcement Bar *(Thay thế auto-popup "Đính chính" ở Ảnh 1)*
- **Không auto-open modal khi vừa tải trang.**
- Nếu cần đăng thông báo quan trọng (như cảnh báo giả mạo / đính chính sĩ số lớp `7–11 bạn`), đặt một thanh thông báo mỏng (`min-h-[40px]`, nền `#FFE566`, chữ `#141414`, `border-b-2 border-[#141414]`) ngay trên hoặc dưới Navbar với nút `Xem chi tiết →` mở Modal hoặc chuyển sang `/dinh-chinh`.

### 4.3 Hero Section *(Từ Ảnh 1)*
- **Background:** `#4E612F` kết hợp lưới ô vuông graph-paper `40px × 40px` (`rgba(255,255,255,0.10)`).
- **Layout:** 2 cột trên desktop (`grid-cols-1 lg:grid-cols-12`, max-width `1320px`).
  - Trái (7 cột): H1 `Display XL` trắng + highlight chữ quan trọng bằng nền `#FFE566` chữ `#141414`; đoạn mô tả ngắn; CTA chính kiểu pill lớn hoặc Split Button; hàng link phụ (`Facebook`, `Cảnh báo lừa đảo →` dạng pill nhỏ nền `#B85600` chữ trắng).
  - Phải (5 cột): Linh vật Mặt trời cười / T-Rex cử nhân (thống nhất nét đen bold vector hoặc pixel art).
- **Bottom Transition:** Đường viền mây pixel trắng chuyển mềm xuống nền trời xanh `#5FB2EA → #BFE2F8`.

### 4.4 5-Column IELTS Skill Cards *(Từ Ảnh 4 — Đã sửa contrast & căn hàng)*
- **Grid:** `grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5`
- **Card Shell:** `relative flex flex-col justify-between min-h-[360px] border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] rounded-none p-5 cursor-pointer transition-transform duration-150 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[4px_4px_0_#141414] active:translate-x-[4px] active:translate-y-[4px] active:shadow-[2px_2px_0_#141414]`
- **Anatomy:**
  1. **Badge dòng đầu:** `[100+]` (ô đen `#141414`, chữ trắng mono `11px`, padding `2px 6px`) + `ĐỀ` (mono `11px` uppercase kế bên).
  2. **Tiêu đề kỹ năng (`min-h-[3.5rem]`):** Cố định chiều cao 2 dòng để thẻ `VOCAB & GRAMMAR` không đẩy phần mô tả lệch hàng so với `LISTENING / READING / SPEAKING / WRITING`.
  3. **Mô tả ngắn (`Body SM`):** Tối đa 3–4 dòng, dùng màu chữ tương phản đạt chuẩn (đen `#141414` trên `SPEAKING`, trắng `#FFFFFF` trên 4 thẻ còn lại).
  4. **Graphic + Mascot đáy thẻ:** Biểu tượng bán trong suốt phía sau (tai nghe, sách, bong bóng thoại, trang viết, khối chữ `Aa V S`) + sprite khủng long pixel biểu cảm riêng ở góc dưới phải (`image-rendering: pixelated`) + dải mây pixel trắng sát đáy.
  5. **Click Affordance:** Mũi tên tròn nhỏ hoặc nhãn `Luyện ngay →` ở góc dưới trái hiện rõ hơn khi hover.

### 4.5 Numbered Bento Module Cards (`01`–`06`) *(Từ Ảnh 3 & Ảnh 4)*
- **Shared Anatomy:**
  - `border-[3px] border-[#141414] shadow-[6px_6px_0_#141414] rounded-none p-6 md:p-8`
  - **Module Kicker:** Khối `[01]` (`bg-[#141414] text-white font-mono text-xs font-bold px-2 py-0.5`) + nhãn uppercase mono tracking rộng (`LỘ TRÌNH`, `HÔM NAY`, `KHOÁ HỌC`, `ĐUA TOP · 11/2026`, `SINCE 2021 · HÀ NỘI`, `ĐỌC MIỄN PHÍ`).
  - **Headline Decoration:** Thay dấu hoa thị `*` (dễ bị hiểu nhầm là chú thích điều kiện ẩn) bằng **icon ngôi sao 4 cánh pixel SVG** (`w-5 h-5 inline-block ml-1 text-[#ED7A13]` hoặc `#FFE566` trên nền tối).
- **Layout cụ thể từng cặp:**
  - **Row 1 (2 cột đều `grid-cols-1 md:grid-cols-2 gap-6`):**
    - `01 ADAPTIVE LEARNING` (nền `#F7A4B6`, chữ `#141414`, minh họa **Trái đất pixel-art** có vệ tinh — thay 3D mượt).
    - `02 HÔM NAY HỌC GÌ` (nền `#1D2355`, chữ `#FFFFFF`, minh họa **Mặt trăng pixel-art** có tên lửa — thay 3D mượt).
  - **Row 2 (Full-width banner):**
    - `03 KHOÁ HỌC E-LEARNING` (nền sọc bậc trời `#4FADEA`, chữ `#141414`, khủng long pixel cỡ lớn + speech bubble nền trắng viền đen `2px` bóng `4px 4px 0`: *"Học IELTS thông minh hơn, tiết kiệm đến **80%** chi phí."*).
    - **CTA sửa lỗi False Affordance:** Nếu khóa học chưa mở, hiển thị badge mono `SẮP RA MẮT` + nút Split Button thật: `[→] Nhận thông báo mở lớp` (thay vì nút đen giả bấm được ghi `"Đang cập nhật"`).
  - **Row 3 (3 cột đều `grid-cols-1 md:grid-cols-3 gap-6`):**
    - `04 ĐUA TOP` (nền `#F6C948`): Bảng trắng `SĂN VIP` viền `2px` hiển thị top 3 với badge hạng vuông (`1` vàng, `2` xám, `3` cam đất) + `tabular-nums`, tiêu đề lớn bên dưới.
    - `05 TID COMMUNITY` (nền `#476D33`, chữ trắng): 3 ảnh học viên thật trong khung **tem thư răng cưa trắng** nghiêng nhẹ (`-4deg`, `0deg`, `+3deg`), dải nhãn đỏ/cam dưới ảnh ghi `Tên + Band điểm`.
    - `06 BÀI VIẾT CỦA TID` (nền `#F3793A`, chữ `#141414`): Minh họa tờ báo flat nét đen `TID NEWS` dán sticker hồng `MỚI` nghiêng `+6deg`, dòng tag `Chiến lược · Ngữ pháp · Tips`.

### 4.6 Split Action CTA Button & Button Variants *(Từ Ảnh 2 & Ảnh 3)*
- **Split CTA (Đặc trưng của trang):**
  - Cấu trúc `inline-flex items-stretch border-2 border-[#141414] shadow-[4px_4px_0_#141414] cursor-pointer`
  - Ô trái: `w-12 flex items-center justify-center bg-[#FF9F1C] text-[#141414] border-r-2 border-[#141414]` chứa icon mũi tên Lucide `ArrowRight`.
  - Ô phải: `flex-1 px-6 py-3 bg-[#141414] text-white font-display font-extrabold text-sm md:text-base tracking-wide`
  - Hover: `translate-x-[2px] translate-y-[2px] shadow-[2px_2px_0_#141414]` + ô mũi tên sáng nhẹ hoặc mũi tên trượt sang phải `2px`.
  - Focus: `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2F63E0] focus-visible:ring-offset-2`.
- **Primary Button (Standalone):** `bg-[#536632] text-white border-2 border-[#141414] rounded-xl px-6 h-12 shadow-[4px_4px_0_#141414] font-display font-bold`
- **Disabled / Coming Soon State:** `opacity-60 cursor-not-allowed shadow-none bg-[#E5E0D5] text-[#4A443B]` — phân biệt rạch ròi với nút bấm được.

### 4.7 Stats Bento + Accessible Lead Capture Form *(Từ Ảnh 2 — Đã sửa A11y & cân cột)*
- **Grid:** `grid-cols-1 lg:grid-cols-2 gap-6 items-stretch`
- **Cột trái — Stats Container (`#1E7A52`, viền `3px`, bóng `6px 6px 0`):**
  - Lưới 2×2 thẻ con nền `#FFF9ED` (`border-2 border-[#141414] shadow-[3px_3px_0_#141414] p-5`):
    - Hàng trên: Badge số màu (`01`, `02`, `03`, `04`) + nhãn mono xám đậm `#4A443B`.
    - Số liệu nổi bật (`5 năm`, `100%`, `4000+`, `90%`) + gạch nhấn màu ngắn `w-8 h-1` + mô tả ngắn.
  - Dải pill trắng kem ở đáy có avatar tròn đen `TID` + câu tuyên ngôn giá trị.
- **Cột phải — Consultation Form (`#FFF9E3`, viền `3px`, bóng `6px 6px 0`, `p-6 md:p-8 flex flex-col justify-between`):**
  - Tiêu đề ngắn (`Đăng ký tư vấn lộ trình miễn phí`).
  - **Mỗi input BẮT BUỘC có `<label for="...">` hiển thị rõ phía trên**, kèm thuộc tính `autocomplete` (`name`, `email`, `tel`) và icon Lucide đơn sắc `#4A443B` bên trái (không dùng emoji):
    1. `Họ và tên` (`type="text"`, `autocomplete="name"`)
    2. `Email` (`type="email"`, `autocomplete="email"`)
    3. `Số điện thoại` (`type="tel"`, `autocomplete="tel"`)
    4. `Mục tiêu IELTS` (`<select>` gồm 6.5 / 7.0 / 7.5 / 8.0+ — giúp lấp đầy khoảng trống thừa ở bản gốc và tăng chất lượng lead!)
  - Nút submit kiểu **Split CTA** toàn chiều rộng (`[→] Gửi đăng ký tư vấn!`), có trạng thái `loading` (spinner), `success` (box `#ECFDF5` + `aria-live="polite"`), và `error` inline đỏ `#C81E1E` ngay dưới ô lỗi.
  - Dòng bảo mật dưới nút: icon `Lock` SVG (Lucide) + chữ `#4A443B` (`12px`, weight 700): `THÔNG TIN CỦA BẠN ĐƯỢC BẢO MẬT TUYỆT ĐỐI`.

### 4.8 On-Demand Neubrutalist Modal & Floating Feedback Button
- **Modal (chỉ mở khi người dùng chủ động click):**
  - Backdrop `bg-black/60 backdrop-blur-[2px]`, dialog `max-w-[680px] max-h-[85vh] bg-white border-[3px] border-[#141414] shadow-[8px_8px_0_#141414]`.
  - Hỗ trợ `role="dialog"`, `aria-modal="true"`, đóng bằng phím `Esc`, click backdrop, hoặc nút tròn `X` (`w-10 h-10`, `aria-label="Đóng hộp thoại"`).
  - Nếu nội dung có nhiều ảnh minh chứng dài, đặt tóm tắt 3 dòng trong modal + nút mở trang chi tiết riêng thay vì nhồi ảnh nhỏ li ti.
- **Floating Feedback Button (`GÓP Ý`):**
  - `fixed bottom-5 right-5 z-[150] w-14 h-14 rounded-full bg-[#FDE047] text-[#141414] border-2 border-[#141414] shadow-[3px_3px_0_#141414] flex flex-col items-center justify-center cursor-pointer`
  - Dùng icon Lucide `Megaphone` (`w-5 h-5`) + chữ `9px` bold `GÓP Ý`, kèm `aria-label="Gửi góp ý"`.

### 4.9 Pixel Forest Footer *(Từ Ảnh 2)*
- Dải cây pixel (cây anh đào hồng `#F49AB6`, cây tán tròn xanh `#7BC145`, cây thông `#3B7A3B`, thân gỗ `#6E4226`, hoa nhỏ) đứng trên thảm cỏ `#78CB47` chạy toàn chiều ngang dưới đáy bầu trời xanh.
- Bên dưới thảm cỏ là khối Footer thông tin liên hệ nền `#141414` hoặc `#2B1B12` chữ `#FFF9ED` (contrast > 14:1) chứa links, địa chỉ, bản quyền và link chính sách / đính chính.

---

## 5. Page Architecture Blueprint (Thứ tự code trang chủ)

Dùng đúng cấu trúc 8 band này khi code trang landing để tái hiện trọn vẹn nhịp thị giác của 4 ảnh chụp (đã tối ưu UX):

1. **Band 0 — Announcement Bar (tùy chọn):** Thanh vàng `#FFE566` mỏng 1 dòng (thay thế auto-popup).
2. **Band 1 — Sticky Navbar:** Trắng đục `bg-white/95` + viền đen đáy `2px`, có menu desktop + mobile drawer.
3. **Band 2 — Hero Section:** Nền xanh rêu `#4E612F` có lưới graph-paper + mascot + H1 + CTA + đường viền mây pixel chuyển xuống nền trời.
4. **Band 3 — 5 IELTS Skill Cards (Sky Canvas mở đầu):** Lưới 5 cột (Listening, Reading, Speaking, Writing, Vocab & Grammar) trên nền trời xanh `#5FB2EA → #BFE2F8`.
5. **Band 4 — Bento Row 1 (`01` & `02`):** 2 cột `01 Adaptive Learning` (hồng) & `02 Hôm nay học gì` (xanh navy).
6. **Band 5 — Full-Width E-Learning Banner (`03`):** Banner trời xanh + khủng long cử nhân + speech bubble + nút Waitlist/Notify.
7. **Band 6 — Bento Row 2 (`04`, `05`, `06`):** 3 cột `04 Đua Top Săn VIP` (vàng), `05 TID Community` (xanh olive + tem thư), `06 Bài viết của TID` (cam + báo TID NEWS).
8. **Band 7 — Social Proof Stats & Lead Form:** 2 cột cân chiều cao (Stats xanh `#1E7A52` bên trái + Form kem `#FFF9E3` bên phải).
9. **Band 8 — Pixel Forest & Footer + FAB `GÓP Ý`:** Hàng cây pixel trên cỏ xanh nối xuống chân trang tối.

---

## 6. Motion, Accessibility & Responsive Rules

### Motion & Interaction
- **Tactile Press (không gây layout shift):** Các nút và thẻ click được dịch chuyển theo hướng bóng (`translate(2px, 2px)` khi hover, `translate(4px, 4px)` khi active) đồng thời thu ngắn `box-shadow` tương ứng (`duration: 150ms`, `ease-out`). **Không dùng `scale()`** làm xê dịch các phần tử kế bên.
- **Pixel Crispness:** Mọi ảnh/SVG pixel art bắt buộc có `image-rendering: pixelated;`.
- **Reduced Motion:** Bắt buộc bọc chuyển động trong `@media (prefers-reduced-motion: reduce)` để tắt animation trôi mây / nhún mascot cho người nhạy cảm chuyển động.

### Responsive Strategy (Mobile-First)
- **Container:** `max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8` (tăng từ 12px cố định ở v1.0 lên padding đáp ứng theo chuẩn Tailwind/UI UX Pro Max).
- **Mobile (`375px`):** 1 cột cho toàn bộ Bento & Stats/Form; 5 thẻ kỹ năng chuyển thành 1 cột hoặc cuộn ngang có `snap-x` (tuyệt đối không để tràn ngang toàn trang `overflow-x-hidden`); kích thước chạm tối thiểu `44px × 44px`.
- **Tablet (`768px`):** 2 cột cho Skill Cards (hoặc 3+2), 2 cột cho `01–02`, 2–3 cột cho `04–06`.
- **Desktop (`1024px`–`1440px`):** Đủ 5 cột Skill Cards, 2 cột `01–02`, full banner `03`, 3 cột `04–06`, 2 cột Stats + Form.

---

## 7. Ready-to-Code Tokens (CSS & Tailwind)

Sao chép trực tiếp khối này vào file `globals.css` (tương thích cả CSS thuần và Tailwind CSS v4 `@theme`):

```css
:root {
  /* Core Brand & Canvas */
  --color-hero-bg: #4E612F;
  --color-primary: #536632;
  --color-primary-soft: #6A8042;
  --color-accent: #ED7A13;
  --color-accent-deep: #B85600;
  --color-amber-cta: #FF9F1C;

  --color-sky-top: #5FB2EA;
  --color-sky-mid: #8DCBF2;
  --color-sky-bottom: #BFE2F8;

  /* Neutrals */
  --color-canvas: #FFFFFF;
  --color-cream: #FFF9ED;
  --color-cream-warm: #FFF9E3;
  --color-ink: #141414;
  --color-body: #1F1D1A;
  --color-muted: #4A443B;
  --color-placeholder: #6B655B;
  --color-border-subtle: #D6D1C7;

  /* Skill Cards (WCAG Verified) */
  --color-skill-listening: #2F63E0;
  --color-skill-reading: #118259;
  --color-skill-speaking: #FBBD2E;
  --color-skill-writing: #D13D22;
  --color-skill-vocab: #7B3FD1;

  /* Bento Modules */
  --color-bento-01: #F7A4B6;
  --color-bento-02: #1D2355;
  --color-bento-03: #4FADEA;
  --color-bento-04: #F6C948;
  --color-bento-05: #476D33;
  --color-bento-06: #F3793A;
  --color-stats-green: #1E7A52;
  --color-fab-yellow: #FDE047;
  --color-highlight: #FFE566;
  --color-sticker-pink: #F472B6;

  /* Semantic Status */
  --color-success: #15803D;
  --color-success-bg: #ECFDF5;
  --color-warning: #9A5B00;
  --color-warning-bg: #FFFBEB;
  --color-error: #C81E1E;
  --color-error-bg: #FEF2F2;
  --color-info: #1D4ED8;
  --color-info-bg: #EFF6FF;

  /* Typography */
  --font-display: "Be Vietnam Pro", system-ui, -apple-system, sans-serif;
  --font-body: "Quicksand", system-ui, -apple-system, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;

  /* Neubrutalist Borders & Hard Shadows */
  --border-nb: 3px solid var(--color-ink);
  --border-nb-sm: 2px solid var(--color-ink);
  --shadow-nb-sm: 3px 3px 0px var(--color-ink);
  --shadow-nb-md: 4px 4px 0px var(--color-ink);
  --shadow-nb-lg: 6px 6px 0px var(--color-ink);
  --shadow-nb-pressed: 1px 1px 0px var(--color-ink);
}

/* Reusable Surfaces & Patterns */
.bg-hero-grid {
  background-color: var(--color-hero-bg);
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px);
  background-size: 40px 40px;
}

.bg-sky-canvas {
  background: linear-gradient(
    180deg,
    var(--color-sky-top) 0%,
    var(--color-sky-mid) 55%,
    var(--color-sky-bottom) 100%
  );
}

/* Stepped Retro Band Helper for Skill Cards (58% solid top for text legibility) */
.skill-listening {
  background: linear-gradient(180deg, #2F63E0 0% 58%, #4E7FF5 58% 72%, #769DF8 72% 86%, #A3BDFB 86% 100%);
  color: #FFFFFF;
}
.skill-reading {
  background: linear-gradient(180deg, #118259 0% 58%, #1EB57E 58% 72%, #52CA9E 72% 86%, #8CE0C0 86% 100%);
  color: #FFFFFF;
}
.skill-speaking {
  background: linear-gradient(180deg, #FBBD2E 0% 58%, #FCCD59 58% 72%, #FDDC86 72% 86%, #FEEBB4 86% 100%);
  color: #141414; /* AAA 10.90:1 */
}
.skill-writing {
  background: linear-gradient(180deg, #D13D22 0% 58%, #F0563A 58% 72%, #F57D66 72% 86%, #F9A696 86% 100%);
  color: #FFFFFF;
}
.skill-vocab {
  background: linear-gradient(180deg, #7B3FD1 0% 58%, #9B5DE6 58% 72%, #B585EE 72% 86%, #D0B0F6 86% 100%);
  color: #FFFFFF;
}

/* Neubrutalist Interactive Card */
.nb-card {
  border: var(--border-nb);
  box-shadow: var(--shadow-nb-lg);
  border-radius: 0;
  transition: transform 150ms ease-out, box-shadow 150ms ease-out;
}
.nb-card-interactive {
  cursor: pointer;
}
.nb-card-interactive:hover {
  transform: translate(2px, 2px);
  box-shadow: var(--shadow-nb-md);
}
.nb-card-interactive:active {
  transform: translate(4px, 4px);
  box-shadow: var(--shadow-nb-pressed);
}
.nb-card-interactive:focus-visible {
  outline: 3px solid #2F63E0;
  outline-offset: 3px;
}

.pixel-art {
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

@media (prefers-reduced-motion: reduce) {
  .nb-card,
  .nb-card-interactive {
    transition: none;
  }
  .nb-card-interactive:hover,
  .nb-card-interactive:active {
    transform: none;
  }
}
```

---

## 8. Do's, Don'ts & Pre-Delivery Checklist (UI UX Pro Max)

### Do
- Giữ bóng cứng 0px blur (`4px 4px 0 #141414`, `6px 6px 0 #141414`) và viền đen `2–3px` xuyên suốt các thẻ & nút.
- Dùng chữ đen `#141414` trên mọi nền sáng (vàng `SPEAKING`, vàng `04 ĐUA TOP`, hồng `01`, trời `03`, cam `06`, nút `GÓP Ý`).
- Gắn `min-height` đồng đều cho vùng tiêu đề 5 thẻ kỹ năng để mô tả thẳng hàng.
- Dùng `<label for>` + `autocomplete` + trạng thái lỗi/thành công rõ ràng cho mọi form.
- Dùng Lucide SVG cho toàn bộ UI icon và pixel art/flat nét đen đồng bộ cho minh họa.

### Don't
- **Không** auto-popup modal dài đầy chữ ngay khi vào trang.
- **Không** đặt chữ trắng lên nền vàng (`#FBBD2E`) hay dùng `#F1DFC4` làm màu placeholder trên nền trắng.
- **Không** trộn hình 3D mượt không viền chung với pixel art & viền neubrutalist sắc cạnh.
- **Không** làm nút disabled/sắp ra mắt trông giống hệt nút CTA bấm được.
- **Không** gắn dấu `*` vào tiêu đề nếu không có chú thích pháp lý tương ứng.

### Pre-Delivery Verification Checklist
- [ ] Không dùng emoji làm UI icon (100% SVG Lucide/custom pixel SVG).
- [ ] Tất cả thẻ/nút bấm được có `cursor-pointer`, hover mượt `150ms` không gây layout shift.
- [ ] Mọi nút chỉ có icon (chuông thông báo, nút đóng `X`, hamburger, `GÓP Ý`) đều có `aria-label`.
- [ ] Mọi cặp màu chữ/nền đạt tối thiểu WCAG AA `4.5:1` (đã kiểm chứng ở mục 2).
- [ ] Tất cả ô input có `<label>` liên kết qua `for`/`id` và `autocomplete`.
- [ ] Focus ring hiển thị rõ ràng khi nhấn phím `Tab` (`:focus-visible`).
- [ ] Tôn trọng `@media (prefers-reduced-motion: reduce)`.
- [ ] Kiểm thử responsive ở `375px`, `768px`, `1024px`, `1440px` không phát sinh thanh cuộn ngang.
