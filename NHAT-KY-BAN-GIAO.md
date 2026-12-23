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

## 17/12/2026 — Bổ sung hồ sơ RouterOS 6.49.x
- Người thực hiện: trợ lý cộng tác theo yêu cầu của Andy. Chỉ cập nhật kho Public RouterKit-Basic; không chỉnh sửa kho riêng, tài khoản xác thực, Cấu hình nâng cao hay router thật.
- Thêm chọn phiên bản ở Thiết bị & cổng, mặc định 7.20+, lọc 4 model v6 trong danh sách hiện tại; đổi phiên bản có xác nhận nếu biểu mẫu đã thay đổi. Lưu phiên bản trong JSON và nhận diện header khi nhập .rsc. Phiên bản hiển thị trên thanh đầu và bản xuất.
- Bộ sinh riêng v6: DHCP/PPPoE/static, PCC/Failover, routing-mark của v6, lease script theo từng WAN, NTP IPv4, Netwatch ICMP, L2TP/IPsec server, IPv4 LAN/VLAN/DHCP/DNS/firewall/NAT, QoS phù hợp; xuất -ros6.rsc và kiểm tra phiên bản trước khi chạy. Chỉ sao lưu, không tự khôi phục. Yêu cầu xác nhận kiểm tra IPv6 thủ công.
- Chặn chức năng không tương thích hoặc chưa hỗ trợ v6: WireGuard/Back to Home, CAKE, ECMP, kiểm tra WAN đệ quy hai đích, LTE, WiFi/CAPsMAN legacy, VPN client theo VLAN, Telegram, lab tự động, tự khôi phục. Không thay đổi bộ sinh v7 ngoài các cập nhật chung giao diện/nhận diện phiên bản.
- Nghiệm thu: 25/25 + 16/16 kiểm thử cũ, 17 trạng thái menu, 18 kiểm thử tương thích v6 (sinh lệnh tĩnh/giao diện); chưa chạy CHR 6.49.x hoặc router thật. Cần thử riêng trên thiết bị dự phòng trước khi đưa vào sử dụng. Không thay đổi dữ liệu trên router.
- Bổ sung test-ros6.cjs, cập nhật README, gói ZIP ngoại tuyến và phiên bản cache 20261217-ros6a. Giữ tên RouterKit-OS7.zip để tương thích link tải cũ; bên trong chứa cả hai hồ sơ.

## 17/12/2026 — Thêm MikroTik RB3011UiAS-RM
- Người thực hiện: trợ lý cộng tác theo yêu cầu của Andy; chỉ cập nhật kho Public RouterKit-Basic. Không đụng kho riêng, xác thực hoặc Cấu hình nâng cao.
- Thêm RB3011UiAS-RM cho hồ sơ 6.49.x và 7.20+, 10 cổng Ethernet Gigabit, 1 SFP (sfp1), không Wi-Fi tích hợp. Chọn nhanh trên banner và dropdown; thêm hai ảnh chính hãng dùng ngoại tuyến. Nhận diện khi đọc header .rsc, hỗ trợ dự án JSON.
- Bridge VLAN filtering xử lý qua CPU do hai chip QCA8337; đặt hw=no cho cổng bridge của riêng RB3011, cảnh báo hiệu năng và PoE-out ether10. Không tự đổi PoE. Tham khảo tài liệu MikroTik trong README.
- Kiểm tra sinh lệnh: bộ cũ 26 + 16 kiểm thử, 17 trạng thái menu, 19 kiểm thử tương thích v6/multi-version; thêm ca RB3011 gồm cổng, VLAN, SFP WAN, nhập .rsc/JSON, hình ảnh, cảnh báo, cả hai phiên bản. Chưa thử router RB3011 thật/CHR. Cần sao lưu và thử trên thiết bị dự phòng trước khi import.
- Cập nhật gói ZIP và cache assets 20261217-rb3011.

## 18/12/2026 — DrayTek trong RouterKit Basic
- Theo yêu cầu của Andy, thêm lựa chọn hãng, ảnh Vigor2927, 2865, 3910, tính tỷ lệ WAN và gợi ý QoS, tách bốn subnet, kiểm tra VLAN và pool DHCP. Tệp TXT để đối chiếu Web UI thủ công. Không áp dụng lên router, chưa thử phần cứng.
- Mã riêng dist/dray.js và dray.css, test-dray.cjs, giữ trạng thái MikroTik khi chuyển hãng. Các giá trị ban đầu là ví dụ. Không sửa kho riêng.

## 18/12/2026 — DrayTek CLI theo model
- Theo yêu cầu của Andy, thêm Vigor2915, Vigor2927F và Vigor2927ac kèm ảnh. Sáu model có biểu mẫu WAN, LAN1/DHCP/DNS, xem trước, chép và tải CLI. Dòng 2927 thêm VLAN WAN và cân bằng tải. Mục Tối ưu mạng riêng.
- Kiểm tra mã sinh, giới hạn đầu vào và chuyển trang qua DOM mô phỏng cho sáu model. Chưa nghiệm thu firmware hoặc router vật lý. Không ghi cấu hình trực tiếp, không sinh CFG. Xem giới hạn tại README. Không thay đổi kho riêng.

## 19/12/2026 — DrayTek: 5 module CLI và workflow CFG gốc
- Người thực hiện: trợ lý cộng tác theo yêu cầu của Andy. Phạm vi RouterKit-Basic public; dành cho chủ dự án hiepmuzik@gmail.com kiểm tra tiến độ. Không đụng kho riêng, xác thực, MikroTik ROS6/7 hoặc Cấu hình nâng cao.
- Thêm 5 danh mục VLAN, Firewall, NAT, VPN, QoS cho Vigor2915/2927/2927F/2927ac/2865/3910. Mỗi model có giới hạn CLI riêng; input validation, chống trùng index/subnet/port trong cùng lô, hạn chế lệnh/tên chèn ký tự. 3 mục VLAN/Firewall/NAT/QoS và 2 VPN; các mục chưa bật giữ nguyên. Có checklist các tham số cần chỉnh trực tiếp trong Web UI, xem trước có che PSK/PPPoE, xác nhận trước export CLI. Mục Tối ưu mạng giữ nguyên.
- Tách dist/dray-advanced.js (logic), cập nhật dist/dray.js, dray.css, dist/index.html, index.html. Lệnh theo User Guide từng dòng; giới hạn bảo thủ, không bao phủ toàn bộ chế độ hoặc firmware; VPN site-to-site IPsec Dial-Out giữ profile tắt và yêu cầu hoàn thiện IKEv2/cipher trong Web UI, VLAN subnet/DHCP và Firewall rule trống cần đối chiếu. Không tự kết nối router.
- Backup / Restore .cfg: chọn CFG trước/sau từ router thật, hash SHA-256 và chọn đúng model/firmware, tải bản sau nguyên byte, không upload, không sinh CFG giả. Không xác thực cấu trúc nội bộ, không tự Restore. Cần nghiệm thu backup/restore trên đúng router vật lý và firmware, giữ file rollback. Không ghi PSK, CFG thực hoặc dữ liệu sản xuất lên repo.
- Test: test-dray-advanced.cjs cho 6 model, dữ liệu hợp lệ/sai, trùng và che bí mật; test-dray-dom.cjs (jsdom) xác nhận form, điều hướng, gate export, reset PSK/file theo model, hai hash giống nhau bị chặn, tải byte nguyên trạng bằng dữ liệu mô phỏng. Chưa nghiệm thu thiết bị thật hoặc hình ảnh trình duyệt/iPhone. Giữ bundle ZIP, bump cache 20261219-dray3. Xem README để bàn giao.

## 19/12/2026 — CFG Lab và native capture cho DrayTek
- Andy yêu cầu tiếp tục R&D bộ xuất CFG trực tiếp từng model; chủ dự án hiepmuzik@gmail.com đối chiếu. Chỉ cập nhật RouterKit-Basic công khai. Không thay bộ sinh MikroTik/CLI DrayTek cũ, không đụng kho riêng, không chuyển dữ liệu thật lên GitHub, không thực hiện kết nối router.
- Nghiên cứu các tài liệu DrayTek DrayOS4/CFG binary, tương thích model, bảo mật backup, VigorACS backup/restore CPE. CLI `sys cfg status` chỉ đọc profile; không có bằng chứng trong User Guide đã dùng về CLI xuất CFG hoặc đặc tả serializer. Không tự gọi endpoint không kiểm chứng.
- Thêm `dist/cfg-lab.html`, `cfg-lab.css`, `cfg-lab.js`, link trong Backup/Restore. Hồ sơ 6 model/build, 4 mẫu baseline và 7 mẫu module, SHA-256/diff so vị trí, JSON chỉ metadata, không giữ raw/tên file khi xuất; reset model, giới hạn file/tổng dung lượng và CSP connect-src none. Không có khả năng tự sinh/giải mã/kiểm chứng định dạng native; kết quả không chứng nhận Restore.
- Thêm prototype thu CFG gốc trên FordPC/Ubuntu `tools/cfg-capture.py`: chạy browser tạm, người dùng xác nhận lab, login thủ công, bấm Backup, chỉ chấp nhận private origin đã chọn và .cfg, giữ byte + hash, cấm lưu trong repo, không overwrite/ghi log bí mật, không auto apply/restore. Chưa chạy với router thật.
- Thêm `DRAYTEK-CFG-LAB.md` ma trận và quy trình chuẩn bị/4 mẫu ban đầu/test sau reboot/rollback. Test JS cho sáu model, DOM (jsdom) và Python giả lập kiểm tra private origin, tên file, byte-exact và không overwrite. Chưa test trên router, GUI phần cứng hoặc iPhone. Hướng đi ưu tiên native router mẫu; offline generator chỉ bật nếu đủ bằng chứng kiểm thử. Cache 20261219-cfglab.

- Bổ sung sau xác nhận của Andy: thiết bị thử Vigor2926ac, chỉ có iPhone. CFG Lab/capture thêm profile thứ 7 (không dùng nhầm 2927ac), có hướng dẫn Safari/Tệp và chờ xác nhận firmware. Chưa sinh CLI riêng 2926ac, chưa thử phần cứng.

## 19/12/2026 — Thêm Vigor2926 và Vigor2926ac vào cấu hình chính
- Theo yêu cầu của Andy "Update thêm 2926 lên RTK"; cập nhật kho RouterKit-Basic công khai, chủ dự án hiepmuzik@gmail.com đối chiếu. Thêm cả bản có dây Vigor2926 và Wi-Fi Vigor2926ac, ảnh mặt cổng từ User Guide V1.4, thông số 1 WAN + P5 WAN/LAN, 4 LAN cố định, 8 LAN subnet; profile tách biệt trong cấu hình/CFG Lab/capture. 
- Đối chiếu Vigor2926 User Guide V1.4: WAN DHCP/PPPoE/static + tag WAN; wan lb chỉ membership, mode đặt Web UI. DNS CLI 2926 không có lan1. VLAN nhóm 1–7/cổng P2–P4 trunk, VPN IPsec profile giữ tắt giới hạn 32, QoS WAN1 không có -W, WAN2 điều chỉnh Web UI. Firewall/NAT có form và checklist xuất TXT, **không sinh CLI chưa có thông số direction/interface/log hoặc source/alias**. Không bật quản trị WAN hoặc reboot. Chi tiết README.
- Cập nhật CFG Lab 8 model và link chọn nhanh ?model=2926ac#draytek, giữ byte-native workflow. Không tự sinh file CFG chưa xác minh, không kết nối thiết bị, không thay MikroTik hoặc kho riêng. Test Node 8 model WAN/LAN/static/advanced, DOM và CFG SHA/diff/byte download, Python capture giữ nguyên byte; chưa nghiệm thu firmware/vật lý/iPhone. Cache 20261219-dray2926, ZIP đồng bộ.

## 19/12/2026 — Thay Vigor2926ac bằng Vigor2928be và Vigor2136ax
- Andy yêu cầu bỏ 2926ac, thêm 2928be và 2136ax. Chỉ cập nhật RouterKit-Basic public; chủ dự án hiepmuzik@gmail.com đối chiếu; giữ Vigor2926 và MikroTik không đổi. Danh mục, ảnh, advanced profiles, CFG Lab và capture đồng bộ 9 model; bỏ ảnh/profile active 2926ac, giữ lịch sử trong Git.
- DrayOS 5: hồ sơ riêng và kiểm tra dữ liệu WAN/LAN/VLAN/Firewall/NAT/IPsec/QoS, tối ưu mạng; export TXT hướng dẫn Web UI; không sinh CLI cũ, không thu mật khẩu PPPoE/PSK. WAN combo 2928be chỉ P2 hoặc P3, chưa hỗ trợ WAN P5 vì User Guide V1.0 và product page khác mô tả; P5 giữ LAN. 2136ax P1 switch WAN2. Thông số và ảnh chính hãng ghi README/PHOTOS.
- CFG native download giữ byte; CFG Lab theo model/build; chưa có CFG offline và chưa nghiệm thu router thực, không kết nối router hoặc thay đổi config thật. Cache 20261219-dray5models. Package ZIP cập nhật.

## 23/12/2026 — hAP ax² và RouterOS 7.8.x

Thêm hồ sơ 7.8, cập nhật WiFi, DHCP nhiều WAN, lịch và cảnh báo trước khi nhập thật. Thêm tra cứu dòng/cột cục bộ. Chạy node test-ros78.cjs cùng bốn bộ kiểm thử hiện có. Chưa kiểm chứng trên phần cứng hoặc với file gốc báo lỗi dòng 96.
