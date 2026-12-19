# RouterKit — nghiên cứu và nghiệm thu xuất CFG native

## Mục tiêu

Xuất CFG trực tiếp từ biểu mẫu theo từng model/firmware, có thể nhập vào router. Hiện chưa chứng nhận bộ sinh CFG offline. Bản DrayOS 4 dùng sao lưu nhị phân; tài liệu hãng mô tả lấy/khôi phục backup trên router và giới hạn di chuyển giữa các model. Việc có thể backup mà không chọn mật khẩu ngoài không đồng nghĩa tệp trở thành văn bản hoặc giải mã được.

Lộ trình:
1. **Native bằng router mẫu**: lựa chọn model và firmware chính xác, thiết lập cấu hình trong lab, lấy backup gốc từ chính router. Bước hiện tại: thu file gốc với thao tác Backup của người vận hành, chưa tự động login/áp dụng lệnh hoặc nhấn Restore.
2. **RouterKit Local Agent** trên FordPC/Ubuntu: sau khi quan sát đúng firmware, phát triển adapter khai báo và xác thực model/build, đưa các tham số đã có phép lên router mẫu cô lập, kiểm tra cấu hình, tạo CFG native và trả file nguyên byte. Chỉ dùng HTTPS/SSH trong mạng lab; người dùng duyệt thao tác ghi và backup. Không mở port quản trị WAN và không tự dùng router đang phục vụ. Nếu sử dụng VigorACS, hãng có quy trình Backup/Restore CPE; cần có hệ thống ACS riêng, quyền phù hợp và xác minh API cho đúng phiên bản trước khi tích hợp. Không giả lập endpoint.
3. **Offline**: nếu hãng cung cấp định dạng/SDK phù hợp hoặc các mẫu lab cho phép xác minh đáng tin cậy, nghiên cứu serializer theo model/build. Chỉ bật xuất CFG tự sinh khi kiểm tra restore/reboot/rollback đều đạt; không vá mù byte/checksum, không chứng nhận dựa trên hash. Không yêu cầu người dùng cung cấp khóa bí mật hay bypass mã hóa. Nếu không đủ cơ sở, giữ phương án native qua router mẫu thay vì xuất tệp không dùng được.

## Andy cần chuẩn bị

- Một router dự phòng (Andy có Vigor2926ac, sử dụng model này trước), **không dùng thiết bị đang phục vụ mạng chính**. Chỉ cần một model cho đợt đầu, không cần mua đủ các model. Model chính xác (ví dụ 2927F không thay cho 2927ac), firmware + build, hardware rev nếu có; trên Dashboard/System Status, che serial/MAC/IP WAN.
- Một máy tính kết nối LAN trực tiếp (FordPC Windows 11 hoặc Ubuntu local); có cáp Ethernet, nguồn ổn định, cổng quản trị dự phòng. Nếu hiện chỉ có iPhone, tải CFG trực tiếp qua Safari trên Wi-Fi lab và dùng CFG Lab trong RouterKit; thử nghiệm runner dành cho FordPC sau.
- Cấu hình lab tối thiểu với dữ liệu giả; WAN thử nghiệm cô lập mạng chính, không PPPoE, Wi-Fi, PSK, khách hàng, mật khẩu production. Tạo riêng tài khoản/mật khẩu lab, nhập trên máy tại chỗ; không gửi qua chat.
- Backup/rollback của môi trường lab. Nếu có thiết bị đang sử dụng, giữ backup sản xuất an toàn ở máy riêng, không chuyển vào công cụ Lab; dùng router khác. Chứng chỉ/khóa riêng theo cơ chế backup chứng chỉ của hãng.
- Nếu dùng SSH, dịch vụ chỉ bind/allow từ LAN lab, SSH host key xác nhận tại chỗ, không cần IP public/DDNS hoặc mở Telnet. Chỉ ghi kết quả phiên bản từ `sys version`, `sys cfg status` nếu cần. Không tự đặt lại router.

## Bốn mẫu đầu tiên (cùng thiết bị, build, chế độ backup)

Mọi mẫu phải được chính router tạo từ System Maintenance → Configuration Backup. Dùng cùng mode backup (nếu đặt mật khẩu ngoài, dùng chế độ nhất quán; không cung cấp mật khẩu cho RouterKit). Chọn thư mục riêng, không commit dữ liệu binary vào repo.

| Case | Tệp đề nghị | Thao tác local |
|---|---|---|
| baseA | baseA.cfg | Baseline lab tối thiểu; router name RK-LAB-A. |
| baseB | baseB.cfg | Tạo backup lần hai, không chỉnh gì. |
| change | change.cfg | Đổi duy nhất router name sang RK-LAB-B, lưu. |
| revert | revert.cfg | Đổi trở về RK-LAB-A, lưu. |

Mở `dist/cfg-lab.html?model=2927` (đổi model tùy thiết bị), chọn 4 file để nhận SHA-256, kích thước, thống kê khác nhau. Cùng settings nhưng hash khác có thể do metadata hoặc cơ chế bảo vệ; không đồng nghĩa cấu hình đã thay đổi. Nếu bốn mẫu chưa khả dụng thì chỉ cần gửi model/build và cho biết thiết bị. JSON chỉ chứa hồ sơ và số liệu, không raw CFG, tên tệp, IP, account, không tự kiểm tra firmware của file. Chia sẻ vào dự án riêng khi thực sự cần; không commit JSON có dấu vết môi trường nếu chưa được duyệt.

## Bảy mẫu module sau khi đủ baseline

Mỗi ca bắt đầu từ cùng baseline lab và ghi lại **một thay đổi rõ ràng**. Tạo `wan.cfg`, `lan.cfg`, `vlan.cfg`, `firewall.cfg`, `nat.cfg`, `vpn.cfg`, `qos.cfg`; có thể làm từng module, chưa cần tất cả cùng lúc. Chỉ dùng cấu hình test, không mở WAN, dự phòng đường quản trị. Với VPN, tạo profile dummy tắt; nếu nghiệm thu tunnel cần peer lab riêng. Các worksheet trong CFG Lab nêu rõ thao tác.

## Local capture trên FordPC (prototype)

Không yêu cầu VPS hoặc đưa code lên host riêng. Script `tools/cfg-capture.py` là công cụ thu backup gốc được RouterKit ghi đúng tên case; chưa tự động cấu hình hoặc bấm Backup. Cài Python và Playwright trong môi trường local nếu cần:

```powershell
python -m pip install playwright
python -m playwright install chromium
```

Chạy trên FordPC trong bản clone kho, đổi địa chỉ private, model, firmware/build và thư mục private ngoài kho theo đúng lab. Địa chỉ ví dụ chỉ để minh họa, không mặc nhận thiết bị thật có địa chỉ này:

```powershell
python tools/cfg-capture.py --router https://192.168.1.1 --model 2927 --firmware "4.x.x (build)" --case baseA --output "$HOME\RouterKit-CFG-lab-private" --lab-only
```

Browser temporary mở; tự login vào router lab bằng tài khoản riêng, kiểm tra Dashboard model/build, điều hướng tới trang Backup, quay về terminal nhấn Enter, bấm Backup trên router. Tool chỉ nhận download .cfg cùng origin của router private, kiểm tra kích thước, sao chép byte, không ghi đè, trả hash. Không tự bypass TLS: dùng certificate tin cậy trên router hoặc thực hiện bằng Web UI thủ công. HTTP chỉ có chế độ rõ ràng `--allow-http-lab` khi LAN dây cô lập và người vận hành chấp nhận, không dùng ngoài lab. Nếu firmware sử dụng URL tải khác origin, tool dừng; không tự suy đoán endpoint hoặc tắt kiểm tra bảo mật. Chưa chạy thực tế với DrayTek. Trên iPhone bỏ qua runner và dùng Backup trực tiếp.

## Ma trận chứng nhận

| Model | Firmware/build | Native restore | Offline generator |
|---|---|---|---|
| Vigor2926 | Chờ thiết bị | Chưa test | Chưa hỗ trợ |
| Vigor2926ac (lab trước) | Chờ ảnh System Status | Chưa test | Chưa hỗ trợ |
| Vigor2915 | Chờ thiết bị | Chưa test | Chưa hỗ trợ |
| Vigor2927 | Chờ thiết bị | Chưa test | Chưa hỗ trợ |
| Vigor2927F | Chờ thiết bị | Chưa test | Chưa hỗ trợ |
| Vigor2927ac | Chờ thiết bị | Chưa test | Chưa hỗ trợ |
| Vigor2865 | Chờ thiết bị | Chưa test | Chưa hỗ trợ |
| Vigor3910 | Chờ thiết bị | Chưa test | Chưa hỗ trợ |

Nghiệm thu từng dòng: (a) backup baseline; (b) tạo cấu hình mong muốn lab; (c) lấy CFG native hoặc CFG do bộ sinh đã xác minh; (d) khôi phục vào đúng model + firmware trên router dự phòng, khởi động lại; (e) kiểm tra gateway/DHCP, lưu lượng VLAN, rule Firewall, NAT bằng test host, VPN bằng peer thử nghiệm và QoS; (f) restore bản baseline, kiểm tra lại cổng quản trị và kết nối. Chỉ đánh dấu đạt trên firmware/build đã thực hiện. Với backup giữa model khác chỉ dùng khi hãng xác nhận tương thích và test riêng. Ghi kết quả dạng báo cáo an toàn, không commit CFG, mật khẩu, serial, IP thật hoặc config sản xuất.

## Tài liệu hãng / nhà phân phối chính thức

- [DrayTek — Backup and Restore the Configuration of Vigor Router](https://www.draytek.com/support/knowledge-base/backup-and-restore-the-configuration-of-vigor-router)
- [DrayTek UK — DrayOS4 backup & restore](https://www.draytek.co.uk/support/support-articles/routers/firmware-maintenance/backup-and-restore-the-configuration-of-vigor-router-drayos4-47155953882257)
- [DrayTek UK — tương thích cấu hình khác model](https://www.draytek.co.uk/support/support-articles/routers/firmware-maintenance/import-configuration-file-from-old-draytek-router-to-new-draytek-router-42647297143185)
- [DrayTek Ireland — dữ liệu nhạy cảm trong CFG](https://www.draytek.ie/support/guides/kb-config-backup)
- [DrayTek — VigorACS backup/restore CPE](https://www.draytek.com/support/knowledge-base/backup-and-restore-cpes-config-via-vigoracs-2)
- User Guide từng model ở README; CLI `sys cfg status` và `sys version` đọc trạng thái/phiên bản, không phải lệnh xuất CFG.

### Thiết bị Andy đã xác nhận: Vigor2926ac, iPhone

- Đã thêm Vigor2926 và Vigor2926ac vào danh mục chính, CFG Lab/capture với hồ sơ riêng. Sau đối chiếu User Guide V1.4, hỗ trợ CLI WAN/LAN/VLAN/VPN/QoS WAN1; Firewall, NAT, WAN2 QoS có checklist Web UI. Chưa test firmware thực tế hoặc tạo CFG offline.
- Tài liệu Vigor2927 có liệt kê khả năng nhận backup của Vigor2926 firmware 3.9.1.4 trở lên, nhưng không bảo đảm chiều ngược lại hoặc tất cả tham số/model. Không chứng nhận Vigor2927ac chỉ bằng nghiệm thu Vigor2926ac.
- Trên iPhone: kết nối Wi-Fi riêng của router thử, xem Cài đặt → Wi-Fi → (i) → Bộ định tuyến để biết địa chỉ LAN; mở địa chỉ đó trong Safari, tự login. Chụp Model/Firmware Version (ẩn MAC, serial, IP WAN). Không cần bật API/SSH/Telnet, không cập nhật firmware hay reset.
- Chọn System Maintenance → Configuration Backup, Backup bốn lần theo các case phía trên; dùng Tệp/Downloads đổi tên mỗi bản ngay sau tải. Không dùng dữ liệu sản xuất, không gửi raw nếu có thông tin nhạy cảm. Mở CFG Lab với `?model=2926ac`, chọn 4 file, backup mode và firmware chính xác, tải JSON thống kê. Nếu iPhone chuyển sang router lab không Internet, tải trang CFG Lab trước hoặc kết nối lại Internet sau khi giữ 4 file trong Tệp.
- DrayTek cũng tài liệu hóa backup/restore riêng chức năng (Firewall, IP Objects, VPN... tùy model/firmware). Nghiên cứu bổ sung sau khi có firmware 2926ac và xác minh menu; đây không phải file CFG toàn router và không giả định mọi chức năng đều hỗ trợ.
- Tham khảo [migration theo chức năng](https://www.draytek.com/support/knowledge-base/how-to-backup/restore-multiple-functions-separately), [Vigor2927 User Guide, Configuration Backup](https://draytek.com/download_de/Firmwares-Router/Vigor2927-Serie/DrayTek_UG_Vigor2927_V1.6.pdf#page=484).
