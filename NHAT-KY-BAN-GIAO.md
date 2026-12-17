# Nhật ký bàn giao — RouterKit 3.0 Basic
- Ngày 17/12/2026 (giờ Việt Nam).
- Người thực hiện: trợ lý cộng tác dự án theo yêu cầu của Andy.
- Nguồn: commit 143808f1c50af72039c00eeea7b64348b65f38dd, bản RouterKit 3.0 lịch sử ngay trước commit bổ sung khu vực Cấu hình nâng cao.
- Phạm vi: xuất bản sao độc lập; giữ nguyên mã HTML/CSS/JS và ảnh thiết bị của phiên bản lịch sử. Không đưa backend, cơ sở dữ liệu xác thực, tài khoản, trang chào đăng nhập hoặc khu vực Cấu hình nâng cao vào gói.
- Vị trí sử dụng: dist/index.html; mở trực tiếp vào bộ tạo cấu hình RouterOS 7.
- Kiểm tra: node test.cjs (25/25) và node test3.cjs (16/16); kiểm tra cú pháp các tệp JS trong dist: đạt. Không chạy lại thử nghiệm CHR hoặc kiểm thử router thật; chưa hoàn tất kiểm tra giao diện trình duyệt do Chromium không có tệp thực thi.
- Gói này chỉ dùng để bàn giao bản cũ; không sửa, commit, push hoặc triển khai lại Site chung, GitHub hay FORDPC. Các thay đổi sau phiên bản 3.0 không nằm trong gói này.

## Mở và triển khai
1. Giải nén toàn bộ ZIP vào thư mục riêng (ví dụ RouterKit-Basic trên FORDPC).
2. Mở dist/index.html bằng trình duyệt. Hoặc từ thư mục gốc chạy trên Windows: `py -m http.server 8080 --bind 127.0.0.1 --directory dist`, rồi mở http://127.0.0.1:8080.
3. Để triển khai tĩnh trên VPS, đặt toàn bộ nội dung dist vào thư mục web của máy chủ, không cần backend/database. Dùng HTTPS nếu dùng Web Crypto (ví dụ tạo QR WireGuard).
4. Xem README.md để biết phạm vi công cụ, cách kiểm thử và lưu ý sao lưu trước khi nhập script vào router.
5. Không ghi đè thư mục bản RouterKit đang phát triển. Bản này không tự đồng bộ hoặc truy cập router thật qua API.

## 17/12/2026 — Bản GitHub Public
- Phạm vi: bản sao độc lập của RouterKit 3.0 Basic, không nhập lịch sử Git hoặc mã của bản nâng cao.
- Chuẩn bị triển khai GitHub Pages tại kho riêng RouterKit-Basic: thêm index.html ở thư mục gốc để chuyển vào dist/index.html, thêm .nojekyll để phục vụ các tệp tĩnh nguyên trạng.
- Không thay đổi, công khai hoặc hợp nhất kho RouterKit riêng tư. Không tự kết nối MikroTik API, không kèm dữ liệu kỹ thuật viên.
- Kiểm thử: chạy lại 25 bài kiểm tra test.cjs và 16 bài test3.cjs; cần xác nhận Pages đã bật và web truy cập được sau khi triển khai.
- Bảo mật khi công khai: loại bỏ mẫu cấu hình .rsc cho bài thử chuyển tuyến CHR và script phụ thuộc. Gói ZIP Public cũng không chứa hai tệp này; mã ứng dụng, ảnh, hướng dẫn CHR và 41 kiểm thử tự động vẫn được giữ.

## 17/12/2026 — Thu gọn menu iPhone / mobile
- Người thực hiện: trợ lý cộng tác theo yêu cầu của Andy. Phạm vi chỉ kho Public RouterKit-Basic.
- Menu mobile: nhóm Cấu hình mạng, Dịch vụ, Công cụ, Dự án & phục hồi thu/mở; tự mở nhóm chứa trang hiện hành, giữ đầy đủ 17 trang và các thao tác kiểm tra/đặt lại. Nút đóng rõ ràng, vùng danh sách cuộn riêng, giảm khoảng trống, trạng thái phục hồi và ghi chú riêng tư không đè lên danh sách.
- Desktop giữ danh mục cũ; không sửa bộ sinh cấu hình, không thêm xác thực hay Cấu hình nâng cao.
- Kiểm tra tự động: 25/25 + 16/16 kiểm thử cũ; 17 trạng thái điều hướng mới, kiểm tra đóng/mở drawer và liên kết giao diện; kiểm tra cú pháp JS và ZIP ngoại tuyến. Cần đối chiếu thực tế trên iPhone sau khi Pages cập nhật.
- Xử lý cache GitHub Pages: thêm tham số phiên bản cho CSS, JS và đường dẫn mở công cụ; không thay đổi logic cấu hình.
