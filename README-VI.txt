BÌNH VIDEO STUDIO AI — BẢN NỀN TẢNG 1.0
========================================

ĐÂY LÀ GÌ?
- Ứng dụng web/PWA chỉnh sửa video chạy trong trình duyệt.
- Có nhập video, xem trước, cắt theo điểm đầu/cuối, chỉnh tốc độ,
  âm lượng, bộ lọc xem trước, chữ phủ xem trước và xuất MP4 cơ bản.
- Đây là nền móng có thể mở rộng, CHƯA phải bản thay thế CapCut hoàn chỉnh.
- Chưa có nhiều track thực, thư viện nhạc, keyframe, transition, auto-caption,
  xóa nền, AI dựng video, đồng bộ cloud hay xuất 4K bảo đảm.

CÁCH TRIỂN KHAI KHÔNG CẦN MÁY TÍNH (GITHUB PAGES)
1. Trên iPad/Android mở Safari hoặc Chrome và đăng nhập github.com.
2. Tạo repository mới, tên: binh-video-studio-ai.
3. Chọn Public (để dùng GitHub Pages miễn phí), tạo repository.
4. Chọn Add file > Upload files. Tải toàn bộ 5 tệp trong thư mục này lên
   thư mục gốc của repository: index.html, style.css, app.js,
   manifest.webmanifest, sw.js. Commit changes.
5. Vào Settings > Pages.
6. Ở Build and deployment, chọn Deploy from a branch.
7. Branch: main; Folder: /(root); Save.
8. Đợi GitHub công bố địa chỉ dạng:
   https://TEN-TAI-KHOAN.github.io/binh-video-studio-ai/
9. Mở địa chỉ đó bằng Safari/Chrome. Dùng HTTPS để FFmpeg/WASM hoạt động.

CÀI NHƯ ỨNG DỤNG
- iPad: mở trang bằng Safari > nút Chia sẻ > Add to Home Screen.
- Android: mở bằng Chrome > menu ⋮ > Install app hoặc Add to Home screen.
- Tên/mục menu có thể khác đôi chút theo phiên bản trình duyệt.

CÁCH DÙNG
1. Nhấn Nhập video và chọn một video trong Ảnh/Tệp.
2. Phát thử. Kéo thanh thời gian để xem.
3. Chọn Chỉnh màu/Văn bản/Âm thanh/Tốc độ ở thanh công cụ.
4. Nhập điểm đầu và điểm cuối (giây), nhấn Áp dụng đoạn cắt.
5. Nhấn Xuất video và chờ xử lý; lần đầu cần tải bộ máy FFmpeg từ CDN.
6. Nhấn Tải video đã xuất.

LƯU Ý QUAN TRỌNG
- Xuất video chạy trên thiết bị, có thể ngốn RAM và pin. Hãy thử clip 10–30 giây.
- iPad/iPhone có thể giới hạn bộ nhớ hoặc dừng tab nền; giữ trang mở.
- Nếu xuất lỗi: cập nhật Safari/Chrome, thử video ngắn hơn/độ phân giải thấp hơn,
  đóng các tab khác, mở lại trang qua HTTPS.
- Bộ lọc màu và chữ ở phiên bản này mới là xem trước; file xuất hiện chưa
  ghi chữ phủ hoặc các thông số bộ lọc. Cắt, tốc độ và âm lượng gốc được đưa
  vào lệnh xuất.
- Mã nguồn tải FFmpeg từ jsDelivr; cần internet ở lần tải đầu.
- Không đưa API key Gemini vào app.js hay repository công khai. Khi tích hợp AI,
  phải dùng backend/proxy có kiểm soát hoặc Firebase Functions và quy tắc bảo mật.

LỘ TRÌNH PHÁT TRIỂN TIẾP
PHẦN 2: timeline nhiều lớp, ảnh, nhạc nền, tách âm thanh, cắt/chia clip.
PHẦN 3: ghi chữ/phụ đề vào video xuất, chuyển cảnh, preset màu/LUT.
PHẦN 4: Gemini hỗ trợ kịch bản, phụ đề, phân tích cảnh và gợi ý dựng.
PHẦN 5: lưu dự án, tối ưu iPad/Android, kiểm thử xuất video dài.

GHI CHÚ
Bản này là starter code có thể triển khai trực tiếp bằng GitHub Pages.
Để đạt mức CapCut, cần phát triển và kiểm thử từng phân hệ; không thể đảm bảo
mọi tính năng CapCut hoặc xuất 4K trên mọi thiết bị/trình duyệt.
