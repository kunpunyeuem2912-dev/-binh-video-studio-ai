# BÌNH STUDIO PRO — bản nền tảng giao diện mới

## Cấu trúc
- `index.html`: giao diện studio.
- `style.css`: giao diện responsive.
- `app.js`: nhập media, xem trước, timeline cơ bản, lớp chữ, điều chỉnh màu và xuất WebM cho clip video đang xem.

## Cài trên GitHub Pages bằng iPad/Android
1. Mở repository `-binh-video-studio-ai`.
2. Mở từng tệp `index.html`, `style.css`, `app.js` → Edit (biểu tượng bút).
3. Thay toàn bộ nội dung tệp bằng nội dung tương ứng trong bộ mã này.
4. Commit changes trực tiếp vào nhánh `main`.
5. Đợi GitHub Pages triển khai, sau đó mở website và tải lại mạnh/ẩn danh nếu còn cache.

## Lưu ý kỹ thuật
Đây là nền tảng biên tập chạy trong trình duyệt, chưa phải bản thay thế đầy đủ CapCut. Hiện có nhập media, preview, clip cơ bản, split, duplicate, delete, lớp chữ, bộ lọc/điều chỉnh và xuất WebM cho video đang xem. Chưa có render timeline đa clip hoàn chỉnh, keyframe, chuyển cảnh nâng cao, phụ đề tự động hoặc xuất MP4/H.264. Các tính năng đó cần được phát triển tiếp và kiểm thử trên Safari iPadOS/Chrome Android.
