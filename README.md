# RouterKit 3.0 Basic

Phiên bản ngoại tuyến, không đăng nhập và không có khu vực Cấu hình nâng cao. Xem [nhật ký bàn giao](NHAT-KY-BAN-GIAO.md).

**GitHub Pages:** Khi triển khai từ nhánh main (thư mục /root), trang index.html sẽ tự mở công cụ dist/index.html.

Công cụ tạo cấu hình IPv4 cho MikroTik RouterOS 6.49.x và 7.20 trở lên (mặc định), dùng tiếng Việt.

## Chạy web

Mở index.html trong thư mục chứa các tệp web (dist trong repository). Có thể đặt toàn bộ tệp web trên máy chủ HTTP tĩnh. Không cần Node.js để chạy. Trong bản ZIP đã giải nén, mục tải mã nguồn chỉ hoạt động nếu có sẵn RouterKit-OS7.zip cùng thư mục.

## Chọn RouterOS 6.49.x hoặc 7.20+

- Tại **Thiết bị & cổng → Phiên bản RouterOS**, chọn phiên bản đang chạy trên router. Hồ sơ 6.49.x lọc các model hiện có: hEX S (RB760iGS), hEX (RB750Gr3), RB3011UiAS-RM, RB4011 và CCR2004 (1G-12S+2XS; chỉ thiết bị đã chạy v6). Không dùng chức năng này để hạ cấp RouterOS 7. Chọn phiên bản trước khi nhập cấu hình; đổi phiên bản hoặc model sẽ khởi tạo lại biểu mẫu, cần lưu dự án trước.
- RB3011UiAS-RM: hỗ trợ cả v6.49.x và v7.20+, 10 cổng Gigabit ether1–10, cổng SFP 1 Gb/s tên sfp1, không có Wi-Fi tích hợp. Ether1–5 và ether6–10 thuộc hai QCA8337 khác nhau; bridge VLAN filtering dùng CPU (đặt hw=no trên cổng bridge), không hứa hẹn chuyển mạch VLAN ở tốc độ dây. RouterKit không chỉnh PoE-out của ether10. Xem [thông số thiết bị](https://mikrotik.com/product/RB3011UiAS-RM) và [Basic VLAN switching](https://help.mikrotik.com/docs/spaces/ROS/pages/103841826/Basic+VLAN+switching).
- Hồ sơ v6 có WAN DHCP/PPPoE/IP tĩnh, một WAN hoặc nhiều WAN PCC/Failover, LAN/VLAN, DHCP server, DNS, firewall/NAT IPv4, giới hạn băng thông, L2TP/IPsec server, Netwatch ICMP cơ bản và sao lưu. Với nhiều WAN, DHCP/IP tĩnh yêu cầu các mạng và gateway khác nhau; kiểm tra thực tế vì gateway trả lời không đảm bảo có Internet.
- Bộ sinh v6 dùng `routing-mark`, NTP IPv4 `primary-ntp`/`secondary-ntp` và cú pháp FastTrack/Netwatch tương ứng. Xuất file có hậu tố `-ros6.rsc` và kiểm tra phiên bản trước khi thay đổi. Import .rsc có header v6 sẽ chọn hồ sơ v6; JSON lưu phiên bản RouterOS.
- Các cấu hình chưa triển khai cho v6 bị chặn: ECMP, định tuyến đệ quy hai đích/WAN, LTE, WiFi/CAPsMAN legacy, VPN client theo VLAN, Telegram và khôi phục tự động. WireGuard, Back to Home và CAKE thuộc hồ sơ v7. Mục Lab CHR tự động chỉ dùng cho v7.
- Cần tự kiểm tra gói IPv6 và firewall IPv6 (hoặc tắt gói IPv6 nếu không dùng), xác nhận tại Bảo mật trước khi xuất. Xác nhận không được lưu trong JSON. Kiểm tra gói tùy chọn cho dịch vụ, tài khoản quản trị, WinBox, tên cổng, sao lưu và mạng thực tế trước khi import. RouterOS 6 không có import dry-run; thử riêng trên CHR 6.49.x hoặc router dự phòng sạch, không nhập chồng vào thiết bị đang vận hành. Các kiểm thử v6 hiện chỉ kiểm tra sinh lệnh và giao diện; chưa nghiệm thu trên CHR/router thật.

## Công cụ 3.0

Trên điện thoại, vuốt ngang thanh công cụ hoặc mở menu. Ảnh thiết bị và thư viện QR nằm trong gói web. Dùng HTTPS hoặc localhost để có Web Crypto. Trên PC có Python, chạy `python3 -m http.server 8080 --bind 127.0.0.1 --directory dist` ở thư mục đã giải nén và truy cập http://127.0.0.1:8080.

- **Phân tích .rsc** nhận bản /export mặc định. Kiểm tra subnet, DHCP, WAN, VLAN, một số điều kiện firewall, dịch vụ và PCC. Báo cáo ghi vị trí cần xem lại. Phân tích tĩnh có thể bỏ sót hoặc cảnh báo nhầm. Bộ đọc không chạy script, không mô phỏng toàn bộ CLI hoặc tính trạng thái cuối của chuỗi add, set, remove.
- **So sánh** nhận hai bản xuất hoặc lấy một bản từ biểu mẫu hợp lệ. Đối chiếu tham số và thay đổi thứ tự quy tắc. Một lệnh sửa hiện thành bỏ và thêm. Mật khẩu thông dụng, chú thích và nội dung script được ẩn hoặc bỏ qua. File xuất tùy biến có thể chứa thông tin nhạy cảm trong trường khác. Kiểm tra trước khi chia sẻ.
- **WAN** có tùy chọn kiểm tra hai đích công cộng riêng biệt mỗi WAN bằng ICMP và định tuyến đệ quy. Mặc định tắt để giữ hành vi cũ. Chọn đích ổn định cho phép ping, tách khỏi DNS, VPN và dịch vụ. Với DHCP, script cập nhật tuyến khi nhận hoặc mất lease. Khi cả hai đích mất phản hồi, WAN dự phòng tiếp nhận kết nối mới nếu khả dụng. Cần thử đường truyền thực, kể cả khi gateway vẫn hoạt động. Dịch vụ DNS, HTTPS hoặc ứng dụng có thể lỗi dù ping vẫn tốt.
- **PCC** lấy tốc độ khai báo theo Mbps để tính số phần theo tỷ lệ, tối đa 32 phần và tối thiểu một phần mỗi WAN. 300 và 100 Mbps cho 3 phần và 1 phần. Đây là tỷ trọng kết nối dự kiến. Một phiên không gộp băng thông.
- **Sơ đồ mạng** vẽ theo biểu mẫu. Bấm nhánh để chỉnh cấu hình. Thử mất WAN cho phép tắt bật các đích mô phỏng. Trạng thái trên màn hình không phải số đo trực tuyến.
- **Chi nhánh** lưu tối đa 200 phiên bản trên trình duyệt. Hồ sơ bỏ mật khẩu, khóa riêng, community và bot token, giữ tên tài khoản, địa chỉ, ghi chú và khóa công khai. Không chèn bí mật vào ghi chú. Sao lưu kho JSON trước khi đổi máy hoặc xóa dữ liệu web. Khi mở lại dự án, nhập lại bí mật và dùng đúng khóa riêng WireGuard của router cũ nếu cần duy trì peer.
- **WireGuard QR** sử dụng X25519 trong trình duyệt. Chế độ mới tạo peer trong biểu mẫu và tạo khóa máy chủ nếu chưa có. Cần lưu cấu hình tổng an toàn trước khi đóng trang. Chế độ router đã có dùng khóa công khai của router, yêu cầu đăng ký khóa công khai của điện thoại ở phía router. Dùng UDP có thể truy cập, kiểm tra NAT, CGNAT, firewall và thông số LAN. Quét bằng WireGuard trên iPhone hoặc nhập .conf từ Tệp. QR và .conf chứa khóa riêng, cần bảo mật. Chế độ toàn bộ IPv4 không xử lý IPv6.
- **Lab CHR** cho phép dùng máy ảo riêng theo quy trình dưới đây. Các kết quả mẫu trong giao diện là kết quả thử nghiệm của phiên bản 3.0.

## Kiểm tra cấu hình riêng bằng CHR

1. Cài Python 3.10+ và QEMU có qemu-system-x86_64 trong PATH. Tải [CHR 7.20.8](https://download.mikrotik.com/routeros/7.20.8/chr-7.20.8.img.zip) chính thức. Dùng ảnh sạch. SHA-256 ZIP đã dùng khi thử là `1cc2a2ff76d8e81d2311243fdf3a8914ee188bfcbb96d8ac271520d682c585d8`.
2. Vào Lab CHR, tạo gói JSON. Hạn mức 58.000 byte mã .rsc. Gói thử thay giá trị bí mật bằng dữ liệu thử và ánh xạ cổng SFP sang ether, giữ tên và dải mạng. Dùng bản sao không bật Wi-Fi, CAPsMAN, LTE, Back to Home. Đặt gói và ảnh CHR cùng thư mục với chr-lab.py.
3. Chạy `python3 chr-lab.py routerkit-lab.json chr-7.20.8.img.zip`. Windows có thể dùng py. Tùy chọn --qemu nhận đường dẫn file chạy QEMU. Máy ảo dùng snapshot, các cổng tách biệt, giao tiếp serial. Chỉ kiểm tra cú pháp bằng verbose=yes dry-run. Không áp dụng cấu hình lên router thật.
4. Nạp routerkit-lab.report.json tại Lab CHR. Sau khi đóng trang, cần mở lại đúng gói JSON đã dùng. Mã SHA-256 khớp nội dung script giúp tránh nhầm gói. Đây không phải chữ ký số và không bảo đảm tính đúng đắn của chính sách mạng.

## Bài thử tích hợp đã chạy trên CHR 7.20.8

- Mẫu DHCP một WAN có thời hạn 1 phút, tạo backup, nhập thành công và thêm 192.168.88.1/24. Sau khi hết hạn không xác nhận, CHR khởi động lại, tên trở về MikroTik, không còn IP thử và lịch hẹn.
- Mẫu hai WAN PPPoE và DHCP, PCC 3:1, VLAN 88, WireGuard, CAKE nhập thành công. Chưa kiểm thử xác thực với nhà mạng, bắt tay VPN trên iPhone hoặc tải thực.
- Mẫu dự phòng với WAN 1 IP tĩnh và WAN 2 DHCP. Khi giữ ARP hoạt động nhưng dừng phản hồi cả hai đích ICMP WAN 1, bảng main chọn WAN 2. Khi trả lời lại, bảng main quay lại WAN 1.
- Mẫu cấu hình và script kiểm thử chuyển tuyến CHR nội bộ không có trong bản Public để tránh công khai thông số nhạy cảm. Các kiểm thử đơn vị vẫn dùng được; hãy tạo gói CHR riêng theo hướng dẫn ở trên.

## Sử dụng

1. Chọn đúng model. Mẫu hEX S ở mục WAN hoặc Nhập / Lưu dùng ether1 PPPoE, ether2 DHCP, LAN 172.16.99.1/24 và WinBox 18899. Điền tài khoản PPPoE riêng.
2. Kiểm tra cổng LAN quản trị, dải DHCP, VLAN và firewall. Khi tắt kiểm tra hai đích, chế độ WAN dự phòng dùng trạng thái PPPoE và kiểm tra gateway cho DHCP hoặc IP tĩnh. Một gateway trả lời ping không đảm bảo có Internet. PCC chia kết nối, không gộp tốc độ một phiên.
3. Xem mã, kiểm tra theo từng phần và tải file .rsc. File, bản in và clipboard có thể chứa mật khẩu rõ. Dự án JSON bỏ qua mật khẩu và khóa chia sẻ, vẫn chứa thông tin mạng. Bảo vệ tất cả những tệp này.
4. Sao lưu router và tải bản sao về máy tính trước khi thay đổi. Thử trước trên CHR có cổng tương ứng hoặc thiết bị thử. Dùng cấu hình trống, tên cổng mặc định, ngắt kết nối WAN, đặt mật khẩu quản trị mạnh và chuẩn bị truy cập cục bộ. Không nhập chồng, không chạy lại nhiều lần. Đọc quy trình xác nhận bên dưới.
5. Đưa file vào Files của WinBox trên thiết bị thử và đối chiếu với phiên bản, gói cài đặt. Với RouterOS 7, kiểm tra device-mode và dùng dry-run hiển thị khi xuất; dry-run không xác nhận kết nối thực tế. Với RouterOS 6, không có dry-run, cần thử riêng trên CHR hoặc router dự phòng. Chỉ áp dụng sau khi kiểm tra. Kiểm tra WinBox, địa chỉ LAN, VLAN, DNS, Internet, VPN và tình huống mất từng đường truyền.
6. Đọc .rsc cũ chỉ chuyển một phần thông số cơ bản. Dùng JSON để mở lại dự án RouterKit. Khi đổi model cần kiểm tra các cổng và WAN được đặt lại.

## Tự khôi phục khi chưa xác nhận

Chức năng tự khôi phục chỉ dùng hồ sơ RouterOS 7; RouterOS 6 chỉ tạo bản sao lưu để khôi phục thủ công. Chức năng này tạo lệnh cho RouterOS, đã thử trên CHR 7.20.8 với mẫu một WAN, chưa thử trên phần cứng. Không dựa vào cơ chế này như phương án cứu hộ duy nhất. Đóng trang, mất Wi-Fi hoặc bấm nút chép không hủy lịch.

- Cấu hình tổng có bước bảo vệ ngay đầu. Trên router trống, bản sao cũng là cấu hình trống. Để bảo vệ router đang vận hành trước khi chỉnh thủ công, chỉ tải file bảo vệ riêng trong mục Kiểm tra & phục hồi. Không chạy cả hai.
- Mặc định 10 phút, có thể chọn 1–120 phút hoặc 0 để chỉ sao lưu. Dự án cũ V1 mở với thời hạn 0 để tránh tự khởi động lại ngoài ý muốn.
- Xác minh Scheduler được phép trong device-mode. Chạy thử trên thiết bị dự phòng cùng phiên bản. Sau khi import, phải thấy file .backup và bộ đếm run-count của rk-restore tăng theo chu kỳ 30 giây. Nếu có lỗi, dừng và kiểm tra ngay bản sao lẫn trạng thái lịch.
- File .backup được mã hóa AES. Khóa sinh ngẫu nhiên trong trình duyệt và có trong file .rsc đã tải, không nằm trong JSON. Giữ file đó ở nơi an toàn. Không công khai nội dung Scheduler, Telegram hoặc script. Trên router có flash, file bảo vệ dùng thư mục flash.
- Trước hạn, kiểm tra DHCP, WinBox từ một phiên mới, WAN và tách VLAN. Chỉ sau khi xác minh thành công, chạy riêng lệnh sau trên router và kiểm tra rằng không còn lịch rk-restore.

```routeros
/system scheduler remove [find where name="rk-restore"]
```

Nếu không có xác nhận, sau khoảng thời gian đã chọn cộng tối đa một chu kỳ trong điều kiện bình thường, lịch tự vô hiệu hóa rồi thử nạp lại bản sao một lần. Khôi phục thành công sẽ khởi động lại router. Khởi động lại giữa chừng làm bộ đếm chạy lại từ đầu. Nếu lịch bị khóa, thiếu quyền, hết dung lượng hoặc nạp lỗi, cần khôi phục thủ công trên cùng thiết bị. Không có kiểm tra tự động xem cấu hình đúng hay sai.

## Phạm vi

Các tính năng dưới đây mô tả hồ sơ RouterOS 7. Giới hạn riêng của v6 được nêu ở mục Chọn RouterOS.

- ECMP và PCC cho nhiều đường truyền, LTE yêu cầu có lte1. Đổi tên cổng thủ công trên router có thể làm script không phù hợp.
- Chính sách định tuyến qua WireGuard hoặc L2TP áp dụng cho VLAN đã chọn. Các truy vấn DNS do router tạo vẫn theo tuyến chính. Kiểm tra đường rò và quyền truy cập bằng thiết bị thật.
- Cấu hình CAPsMAN hướng tới CAP Wi-Fi 6 dùng WiFi của MikroTik. Cần cấu hình thêm phía CAP và switch. Back to Home yêu cầu phần cứng, phiên bản và kết nối Cloud hỗ trợ.
- Telegram cần token, chat ID, chứng chỉ tin cậy, Netwatch và quyền Fetch. SNMP cần giới hạn mạng quản trị. Các tính năng này chỉ sử dụng khi được bật trong script trên thiết bị.
- Nhập .rsc hỗ trợ một số định dạng xuất phổ biến. Không chuyển chính xác mọi quy tắc, script, firewall, VLAN lai hoặc chính sách định tuyến tùy chỉnh. Đối chiếu với bản gốc trước khi sử dụng.

## Kiểm thử

Chạy `node test.cjs`, `node test3.cjs`, `node test-nav.cjs` và `node test-ros6.cjs` trên Node.js 20+ để kiểm tra bộ sinh lệnh. Bộ kiểm thử không thực thi lệnh trong hệ điều hành RouterOS.

## Tài liệu đối chiếu MikroTik

- [Quản lý cấu hình](https://help.mikrotik.com/docs/spaces/ROS/pages/328155/Configuration+Management)
- [Định tuyến PCC](https://help.mikrotik.com/docs/spaces/ROS/pages/152600617/Per+connection+classifier)
- [DHCP](https://help.mikrotik.com/docs/spaces/ROS/pages/24805500/DHCP)
- [Bridge](https://help.mikrotik.com/docs/spaces/ROS/pages/328068/Bridging+and+Switching)

- [Backup](https://help.mikrotik.com/docs/spaces/ROS/pages/40992852/Backup)
- [Scheduler](https://help.mikrotik.com/docs/spaces/ROS/pages/40992881/Scheduler)
- [Device mode](https://help.mikrotik.com/docs/spaces/ROS/pages/93749258/Device-mode)

- [MikroTik — Upgrading to v7](https://help.mikrotik.com/docs/spaces/ROS/pages/115736772/Upgrading+to+v7)

## DrayTek
Mở dist/index.html#draytek để lập phương án IPv4 cho Vigor2915, Vigor2927, Vigor2927F, Vigor2927ac, Vigor2865 hoặc Vigor3910. Bản đầu dùng bốn mạng /24. Tỷ lệ tải xuống và mốc 90% tải lên chỉ là điểm khởi đầu để đo thử. Nhập thủ công theo firmware, không import TXT. Chạy node test-dray.cjs.

### DrayTek CLI
Chọn model và khai báo riêng các WAN cần thay đổi. Có DHCP, PPPoE, IP tĩnh, LAN1, DHCP, DNS. Dòng 2927 có thêm VLAN nhà mạng và cân bằng tải. Chỉ nhập các lệnh sau khi đối chiếu CLI của đúng firmware DrayOS. Đảm bảo cổng WAN đã bật, kiểm tra số WAN thực tế, chuẩn bị DSL và cấu hình Wi-Fi riêng. Sao lưu CFG trước, thử từng dòng trên thiết bị dự phòng, chuẩn bị truy cập tại chỗ nếu đổi IP. Không tự khởi động lại. Tệp CLI chứa mật khẩu rõ nếu có PPPoE. Không dùng Restore CFG cho tệp văn bản. Tối ưu mạng là mục tham khảo riêng, không ghi đè cấu hình CLI.
- [Vigor2927 User Guide](https://draytek.com/download_de/Firmwares-Router/Vigor2927-Serie/DrayTek_UG_Vigor2927_V1.6.pdf)
- [Vigor2865 User Guide](https://draytek.com/download_de/Firmwares-Router/Vigor2865-Serie/DrayTek_UG_Vigor2865_V1.6.pdf)
- [Vigor3910 User Guide](https://draytek.pl/wp-content/uploads/2020/07/userguide_vigor3910_v1.61_en.pdf)
- [Vigor2915 User Guide](https://manualzz.com/doc/68329725/draytek-vigor2915-owner-manual)

### DrayTek · Firewall, NAT, VPN, VLAN, QoS (19/12/2026)

Mỗi model trong tám model có hồ sơ giới hạn CLI riêng (2926/2926ac hỗ trợ một số mục qua Web UI, xem phần cập nhật). Có 3 mục VLAN, Firewall, NAT và QoS, cùng 2 profile VPN trên mỗi biểu mẫu (có thể lập thêm lô riêng). Mặc định mọi mục giữ nguyên. Không tự kết nối thiết bị hoặc gửi cấu hình lên máy chủ; mục Tối ưu mạng cũ vẫn độc lập.

| Module | CLI được tạo | Kiểm tra hoặc hoàn thành bằng Web UI |
| --- | --- | --- |
| VLAN | `vlan vid`, `vlan tagged`, tùy chọn `vlan group ... set pX` | Khai báo LAN/subnet/DHCP, liên kết VLAN–LAN, xác minh membership và giữ cổng quản trị untagged. Không tự bật VLAN hoặc restart. |
| Firewall | `ipf rule` hướng LAN/WAN, interface, block/pass và Syslog | Chỉ dùng rule trống; Data Filter Set phải nằm trong chuỗi xử lý hoạt động. Không thay default policy, không mở WAN inbound. Đối chiếu IP/service/schedule mặc định. |
| NAT | `srv nat portmap add` TCP/UDP và IP Object/Group nguồn | Chọn index chưa dùng, WAN Alias, IP Object/Group đã lập. Không mở nguồn Any, không mở quản trị router. |
| VPN | `vpn setup ... ipsec_out`, `vpn option ... ena=off`, `vpn l2lset ... pfs on` | Chỉ chạy trên router dự phòng cô lập khỏi WAN. Profile được đặt tắt sau tạo; xác nhận IKEv2, local subnet, cipher mạnh và cấu hình hai đầu trước khi tự bật. Không tự bật PPTP, không tự kết nối. |
| QoS | `qos setup` cho WAN Ethernet; tùy chọn `qos class` để thêm rule theo IP/dịch vụ | Dải CLI bảo thủ 1–100.000 kbps theo manual (không phải giới hạn phần cứng). WAN1 DSL trên Vigor2865 hoặc tốc độ >100 Mbps chỉnh bằng Web UI. Class Rules áp dụng chung, tránh tạo trùng. |

Danh mục CLI có checklist riêng và xác nhận trước khi tải/sao chép. PPPoE và PSK được che ở preview, không ghi vào bộ nhớ chuyển model. Khi tải CLI, bí mật ở dạng rõ; chỉ giữ trên máy riêng. Không chia sẻ file chứa mật khẩu/PSK hoặc backup thật trong GitHub. Giới hạn một số LAN, WAN, trunk port bảo thủ theo phần CLI rõ ràng trong manual; không bao phủ toàn bộ firmware/biến thể. Đối chiếu lệnh help trên đúng firmware; không import hàng loạt.

#### Quy trình CFG gốc

DrayOS có định dạng backup riêng (có thể mã hóa); tài liệu công khai không đủ để sinh CFG nhị phân tương thích từ dữ liệu biểu mẫu. RouterKit không đổi đuôi TXT thành CFG và không xác thực cấu trúc nội bộ tệp. Thực hiện trên router thử vật lý cùng model/firmware:

1. Backup nguyên gốc qua System Maintenance → Configuration Backup.
2. Áp dụng CLI và hoàn thành checklist trong Web UI, kiểm tra mạng, tạo CFG mới từ router.
3. Chọn trước/sau ở Backup / Restore .cfg trong RouterKit, nhập firmware chính xác và xác nhận nguồn tệp. Tệp đọc tại trình duyệt, kiểm tra tên/kích thước và SHA-256 để tránh chọn nhầm hai bản giống nhau; hash không chứng minh định dạng hợp lệ hoặc khả năng restore.
4. Tải lại file sau cấu hình **nguyên byte**, giữ tên gốc. Thử Restore trên thiết bị dự phòng tương thích, giữ bản rollback và truy cập tại chỗ. Mật khẩu backup, certificate, khóa và dữ liệu khác cần quản lý riêng theo firmware.

Tài liệu: [DrayTek Resource Center](https://www.draytek.com/support/resources/), [Vigor2915 User Guide 1.2](https://draytek.pl/wp-content/uploads/2020/03/userguide_seriavigor2915_v1.2_en.pdf), các User Guide phía trên (CLI: ipf rule, srv nat portmap, vlan group/vid/tagged, vpn setup/option/l2lset, qos setup/class). Kiểm thử: `node test-dray-advanced.cjs`; tùy chọn `npm install --no-save jsdom@26` rồi `node test-dray-dom.cjs`. DOM test dùng file giả lập để kiểm tra byte, không phải CFG thiết bị. Chưa test trên firmware hay router vật lý.

### CFG Lab — nghiên cứu xuất CFG trực tiếp (19/12/2026)

Mục **Backup / Restore .cfg → Mở CFG Lab** hoặc `dist/cfg-lab.html`: lấy hồ sơ 4 mẫu cơ sở và 7 mẫu module cho đúng model/firmware, SHA-256/mức khác biệt được tính tại trình duyệt, xuất JSON metadata không gồm nội dung CFG/tên tệp. CSP cấm kết nối mạng từ công cụ. Không giải mã, không vá CFG, không chứng nhận Restore từ thống kê. Có prototype `tools/cfg-capture.py` để FordPC/Ubuntu local thu file native được người vận hành bấm Backup trên router lab private bằng browser tạm, không tự nhập mật khẩu, không tự ghi/restore. Cần cài Playwright local nếu dùng. Chi tiết chuẩn bị, bốn mẫu, test vật lý, giới hạn và lộ trình native/offline: [DRAYTEK-CFG-LAB.md](DRAYTEK-CFG-LAB.md).

Kiểm thử `node test-cfg-lab.cjs`, `python test-cfg-capture.py`; DOM tùy chọn `npm install --no-save jsdom@26` rồi `node test-cfg-lab-dom.cjs`. Kiểm thử dùng bytes giả lập; chưa truy cập thiết bị thực.

Andy dùng iPhone; xem quy trình thử bằng Safari trong DRAYTEK-CFG-LAB.md. Danh mục hiện tại đã bỏ Vigor2926ac theo yêu cầu.

### Vigor2926 — hồ sơ cấu hình (19/12/2026)

Vigor2926 không Wi-Fi; bản 2926ac đã được bỏ khỏi danh mục hiện hành. 1 WAN Gigabit cố định, P5 WAN2/LAN, 4 LAN Gigabit cố định P1–P4, 2 USB; 8 LAN subnet theo thông số sản phẩm. Giới hạn bảo thủ theo User Guide V1.4 (CLI pp. 741–747, 782–785, 827–831, 839–842, 848–849, 880–884, 895–904, 923–926), không sao chép profile 2927.

- WAN DHCP/PPPoE/Static, VLAN nhà mạng; cân bằng tải: CLI chỉ thêm WAN1/WAN2 làm member, chọn IP/session trong Web UI. WAN2 là P5.
- LAN1/DHCP/DNS: cú pháp DNS 2926 không thêm `lan1`, một số thay đổi DHCP yêu cầu reboot; RouterKit không tự reboot.
- VLAN: CLI tag/group trong dải 1–7 của manual cũ, bảo lưu nhóm 0/cổng quản trị; tạo/ghép subnet DHCP trong Web UI.
- Firewall: biểu mẫu lọc hướng/interface và log xuất checklist Web UI; manual 2926 không xác nhận cờ -D/-I/-O và -F có log như 2927.
- NAT: biểu mẫu port redirection theo IP Object nguồn và WAN Alias, 10 index CLI bảo thủ, 8 alias theo V1.4; xuất checklist Web UI. Không phát sinh lệnh NAT mở nguồn vì cú pháp portmap cũ thiếu source/alias.
- VPN: IPsec dial-out, tối đa 32 profile LAN-to-LAN theo manual CLI, profile giữ tắt; đặt IKEv2/cipher và subnet local bằng Web UI trước khi bật.
- QoS: setup WAN1 với cú pháp không có -W, giới hạn 100.000 kbps theo manual, WAN2 setup trực tiếp Web UI. Class theo IP/service CLI (dùng chung).
- Có ảnh mặt cổng đúng model từ PDF hãng. Hỗ trợ chọn trực tiếp `?model=2926#draytek`; CFG Lab hiện có 9 profile. Chưa tạo CFG offline, chưa test trên router/build thực tế.
- Nguồn: [Vigor2926 Series product specifications](https://www.draytek.com/products/vigor2926/), [User Guide V1.4 và firmware](https://www.draytek.com.au/support/downloads/vigor2926-series/).

### Vigor2928be và Vigor2136ax — DrayOS 5 (19/12/2026)

- Thay Vigor2926ac bằng hai model mới; giữ Vigor2926. 9 model hoạt động: 2915, 2926, 2927, 2927F, 2927ac, 2865, 3910, 2928be, 2136ax.
- Vigor2928be Wi-Fi 7: WAN1 1GbE, chọn combo WAN P2 SFP+ hoặc P3 RJ45 10G (không đồng thời); P5 2.5GbE giữ LAN trong hồ sơ vì User Guide V1.0 chỉ mô tả LAN, dù trang sản phẩm ghi switchable. P6–P8 1GbE cố định. Vigor2136ax Wi-Fi 6 AX3000, WAN1 2.5G + P1 WAN2/LAN 2.5G, P2–P4 LAN 1G.
- DrayOS 5: form WAN, LAN/DHCP, VLAN, IP firewall, port forwarding giới hạn nguồn, site-to-site IPsec, QoS, tối ưu mạng. Kiểm tra trùng subnet, gateway, VID, giới hạn cổng, NAT source; xuất checklist TXT, không yêu cầu mật khẩu/PSK trong công cụ, không phát CLI 3/4. Các giới hạn form (ví dụ 10 NAT, 7 thứ tự, 3 rule nhập) là phạm vi hỗ trợ giao diện chứ không phải toàn bộ khả năng thiết bị.
- Backup/restore và CFG Lab riêng từng model: giữ file native nguyên byte; chưa sinh CFG offline hoặc chứng nhận khôi phục trên router thật.
- [Vigor2928 series](https://www.draytek.com/products/vigor2928/), [Vigor2136 series](https://www.draytek.com/products/vigor2136/), User Guide V2928 V1.0 / V2136 V1.2.

## hAP ax² chạy RouterOS 7.8.x

Chọn 7.8.x trong Thiết bị & cổng và xuất lại file. Bản này dùng wifiwave2. Lệnh import thực thi ngay sau khi chạy trên router. Sao lưu trước và kiểm tra cấu hình còn lại nếu lần nhập trước đã dừng giữa chừng. Để tra lỗi, dán nội dung file gốc vào ô .rsc, chọn Tìm dòng lỗi và nhập 96:32. Không đăng file chứa mật khẩu lên GitHub.
