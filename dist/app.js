'use strict'
const $=id=>document.getElementById(id)
const icons={expand:'M9 3H3v6M15 3h6v6M21 15v6h-6M9 21H3v-6',
 router:'M4 13h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2ZM6 17h.01M10 17h.01M18 13V7M15 5q3-3 6 0M17 8q1-1 2 0',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z',
 lan:'M9 2h6v6H9zM2 16h7v6H2zM15 16h7v6h-7zM12 8v4M5 16v-4h14v4',
 dns:'M3 3h18v7H3zM3 14h18v7H3zM6 6.5h.01M6 17.5h.01M10 6.5h.01M10 17.5h.01',
 shield:'M12 2c3 2 6 3 9 3v6c0 6-6 10-9 11-3-1-9-5-9-11V5q5 0 9-3ZM8 12l3 3 5-6',
 wifi:'M2 8q10-9 20 0M5 12q7-6 14 0M8.5 16q3.5-3 7 0M12 20h.01',
 key:'M21 8a6 6 0 1 0-11 3L2 19v3h5v-3h3v-3l3-3a6 6 0 0 0 8-5ZM16 7h.01',
 nat:'M3 7h17l-4-4M21 17H4l4 4',gauge:'M3 19a10 10 0 1 1 18 0H3ZM12 15l5-6M5 13h1M12 6v1',
 pulse:'M2 12h5l3-9 4 18 3-9h5',
 folder:'M3 19V5q0-2 2-2h5l3 4h7q2 0 2 2v2H6l-3 9h16l3-9',
 reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 moon:'M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2M12 21v2M1 12h2M21 12h2M4 4l1 1M19 19l1 1M20 4l-1 1M4 20l1-1',
 code:'m7 7-5 5 5 5M17 7l5 5-5 5M14 4l-4 16',
 download:'M12 3v12m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4',
 menu:'M3 5h18M3 12h18M3 19h18',x:'M5 5l14 14M19 5 5 19',
 chip:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3',
 id:'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2ZM11 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM6 16q3-4 6 0M15 10h4M15 14h3',
 port:'M3 3h18v14h-5v4H8v-4H3zM7 7v3M10 7v3M14 7v3M17 7v3',
 eye:'M2 12q10-15 20 0-10 15-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 check:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM7 12l3 3 7-7',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v6M12 7h.01',
 sliders:'M4 7h5m5 0h6M4 17h9m5 0h2M14 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
 plus:'M4 12h16M12 4v16',copy:'M9 9h12v12H9zM15 6V3H3v12h3',
 save:'M3 3h14l4 4v14H3zM7 3v6h9V3M7 21v-8h10v8',
}
const I=(name,n=19)=>`<svg width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[name]}"/></svg>`
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=I(el.dataset.i))
const tabs=['Thiết bị & cổng','WAN','LAN / VLAN','DNS & DHCP','Bảo mật','Wi-Fi','VPN','NAT / Port Forward','QoS & Hotspot','Vận hành','Nhập / Lưu',...launchers.slice(1)]
const glyph=['router','globe','lan','dns','shield','wifi','key','nat','gauge','pulse','folder']
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
const btn=(a,t,i='',cl='btn',more='')=>`<button class="${cl}" data-act="${a}" ${more}>${i?I(i,18):''}${t}</button>`
const grid=(...xs)=>'<div class="grid">'+xs.join('')+'</div>'
const full=x=>'<div class="full">'+x+'</div>'
const desc=x=>'<p class="desc">'+x+'</p>'
const hint=x=>'<p class="hint">'+x+'</p>'
const section=(i,t,b,extra='')=>'<section><div class="portheading"><h2>'+I(i,21)+t+'</h2><div class="fill"></div>'+extra+'</div>'+b+'</section>'
const form=(i,t,...xs)=>section(i,t,grid(...xs))
let s=defaults(),tab=0,staged=null,lastCode='',timer
const get=p=>p.split('.').reduce((a,k)=>a[k],s)
function set(p,v){const bits=p.split('.'),k=bits.pop();bits.reduce((a,b)=>a[b],s)[k]=v}
const entries=x=>Array.isArray(x)?Object.fromEntries(x.map(k=>[k,k])):x
const select=(p,l,opts,help='')=>`<label class="field">${l}<select data-p="${p}" aria-label="${l}">${Object.entries(entries(opts)).map(([v,t])=>`<option value="${esc(v)}" ${get(p)===v?'selected':''}>${esc(t)}</option>`).join('')}</select>${help?'<small>'+help+'</small>':''}</label>`
function field(p,l,placeholder='',kind='',help=''){
 const pass=kind==='pass'
 return `<div class="field"><label for="i-${p}">${l}</label><div class="${pass?'pass':''}"><input id="i-${p}" data-p="${p}" type="${pass?'password':'text'}" autocomplete="${pass?'new-password':'off'}" ${kind==='num'?'inputmode="numeric"':''} autocapitalize="none" spellcheck="false" maxlength="512" value="${esc(get(p))}" placeholder="${esc(placeholder)}">${pass?btn('eye','','eye','plain','aria-label="Hiện hoặc ẩn mật khẩu"'):''}</div>${help?'<small>'+help+'</small>':''}</div>`
}
const toggle=(p,l,h='')=>full(`<label class="toggle"><span>${l}${h?'<small>'+h+'</small>':''}</span><input type="checkbox" role="switch" data-p="${p}" ${get(p)?'checked':''}></label>`)
const addBtn=(p,t)=>btn('add:'+p,t,'plus','link')
const rows=(p,title,fn)=>get(p).map((v,i)=>full('<div class="sub"><div class="row"><h3>'+title+' '+(i+1)+'</h3>'+btn('del:'+p+':'+i,'Xóa','x','link delete')+'</div>'+grid(...fn(p+'.'+i+'.',v))+'</div>')).join('')
const roleList={lan:'LAN',trunk:'Trunk',access:'Access',off:'Bỏ qua'}
const speed=p=>p.startsWith('sfp28')?'25 Gbps':p.startsWith('sfp-sfp')?'10 Gbps':devices[s.model].fast&&p==='ether1'?'2.5 Gbps':'1 Gbps'
const vopts=()=>Object.fromEntries([['','Chọn VLAN'],...s.vlans.map(v=>[v.id,v.id+' · '+v.name])])
function portFields(p){
 const r=active(s,p)
 return [r==='wan'?full('<div class="row"><strong>'+esc(p)+' · WAN '+(1+s.wans.findIndex(w=>w.type!=='lte'&&w.port===p))+'</strong>'+btn('go:1','Chỉnh WAN','globe','link')+'</div>'):select('roles.'+p+'.type',p+' · '+speed(p),roleList),r==='access'?select('roles.'+p+'.id','VLAN access',vopts()):''].join('')
}
function device(){
 const d=devices[s.model],ps=names(s.model)
 const spec=[['port',d.eth+' Ethernet'],...(d.sfp.length?[['chip',s.model==='CCR2004'?'12 SFP+ · 2 SFP28':'1 SFP'+(d.sfp[0].includes('plus')?'+':'')]]:[]),['wifi',d.wifi?'Wi-Fi 6':'Không Wi-Fi']]
 return `<section class="hero"><div class="info"><h2>${I('router',22)}Thiết bị MikroTik</h2>
 ${select('ros','Phiên bản RouterOS',rosVersions)}
 ${select('model','Model thiết bị',Object.fromEntries(modelList(s.ros).map(([k,v])=>[k,v.name])))}
 ${is6(s)?'<div class="version-note">Hồ sơ IPv4 · RouterOS 6.49.x. Chỉ chọn router đang chạy v6; không hạ cấp thiết bị RouterOS 7.</div>':''}
 <div class="spec">${spec.map(([i,v])=>'<span>'+I(i)+v+'</span>').join('')}</div></div><div class="art">${routerArt(s.model)}</div></section>`+
 form('id','Nhận diện thiết bị',field('identity','Tên thiết bị'),select('zone','Múi giờ',zones),field('ntp','Máy chủ NTP',is6(s)?'IPv4 thứ nhất, IPv4 thứ hai':'time.cloudflare.com, pool.ntp.org','',''+(is6(s)?'Tối đa 2 địa chỉ IPv4; bỏ trống nếu cài NTP riêng.':'')),field('admin','Mật khẩu admin <span class="opt">(tùy chọn)</span>','Tối thiểu 12 ký tự','pass'))+
 section('lan','Vai trò từng cổng',`<div class="ports" style="--n:${ps.length>10?8:ps.length}">${ps.map(p=>{
 const r=active(s,p),label=p.replace('sfp-sfpplus','SFP+').replace('sfp28-','S28-')
 return `<button class="port ${esc(r)}" title="${p} · ${speed(p)}" data-act="port:${p}">${I('port',25)}${label}<b>${r==='wan'?'WAN '+(1+s.wans.findIndex(w=>w.type!=='lte'&&w.port===p)):roleList[r]||'?'}</b></button>`
 }).join('')}</div>`+hint('Chọn từng cổng để đổi vai trò. Cổng WAN được quản lý trong mục WAN.')+(s.model==='RB3011'?hint('RB3011: ether1–5 và ether6–10 là hai nhóm switch riêng; Bridge VLAN Filtering xử lý qua CPU. Ether10 có PoE-out; kiểm tra trên thiết bị, RouterKit không thay đổi PoE.'):'' ),btn('port:all','Chỉnh sửa cổng','sliders','link'))+
 section('shield',is6(s)?'Sao lưu cấu hình':'Sao lưu & tự khôi phục',grid(toggle('backup','Sao lưu trước khi thay đổi','Tạo bản .backup có mã hóa và bản .rsc trên router.'),s.backup?(is6(s)?full(desc('RouterOS 6: chỉ sao lưu, tự khôi phục theo lịch chưa được hỗ trợ. Chuẩn bị truy cập cục bộ và khôi phục thủ công.')):field('rollback','Tự khôi phục sau (phút)','10','num','Từ 1–120 phút. Nhập 0 để tắt lịch.')+full('<div id="protectInfo"></div>')):full(desc('Đang tắt sao lưu.'))),s.backup?btn('protect','Xem lệnh bảo vệ','code','link'):'')
}
function wanPage(){
 const ps=names(s.model)
 return form('globe','Kết nối Internet',select('mode','Chế độ WAN',is6(s)?{single:modes.single,fail:modes.fail,pcc:modes.pcc}:modes),'<div class="hint">'+({ecmp:'Nhiều đường mặc định cùng độ ưu tiên. Việc phân luồng do RouterOS thực hiện.',single:'Một đường truyền Internet.',fail:'Ưu tiên WAN 1. Các WAN sau dự phòng theo thứ tự.',pcc:'Chia kết nối mới theo tỷ lệ tốc độ từng WAN. Một kết nối chỉ đi qua một WAN.'})[s.mode]+'</div>',s.mode!=='single'?(is6(s)?full(desc('RouterOS 6: hỗ trợ Failover/PCC theo trạng thái PPPoE/gateway, chưa hỗ trợ ECMP hay kiểm tra đích ngoài. WAN IP/DHCP phải có subnet và gateway riêng. Kiểm tra từng đường trên thiết bị thử.')):toggle('health','Kiểm tra Internet qua hai đích mỗi WAN','Tạo route /32 riêng và kiểm tra ping qua gateway đệ quy. Chỉ chuyển dự phòng khi cả hai đích đều mất. Nếu tắt, chỉ kiểm tra gateway hoặc trạng thái PPPoE.'))+full('<div id="wanRatios"></div>'):'')+
 section('nat','Đường truyền',grid(...s.wans.map((w,i)=>{
  const p='wans.'+i+'.'
  return full('<div class="sub"><div class="row"><h3>WAN '+(i+1)+'</h3>'+(s.wans.length>1?btn('del:wans:'+i,'Xóa','x','link delete'):'')+'</div>'+grid(field(p+'label','Tên đường truyền','Ví dụ FPT'),w.type==='lte'?field(p+'apn','APN của lte1'):select(p+'port','Cổng',Object.fromEntries(ps.map(k=>[k,k+' · '+speed(k)]))),select(p+'type','Loại kết nối',{dhcp:'DHCP Client',pppoe:'PPPoE',static:'IP tĩnh',...(is6(s)?{}:{lte:'LTE / 4G (lte1)'})}),w.type==='pppoe'?field(p+'user','Tài khoản PPPoE')+field(p+'password','Mật khẩu PPPoE','','pass'):w.type==='static'?field(p+'ip','Địa chỉ IP / CIDR','192.168.1.2/24')+field(p+'gateway','Gateway','192.168.1.1'):'',w.type==='lte'?'':field(p+'tag','VLAN nhà mạng (tùy chọn)','Bỏ trống khi không gắn thẻ','num'),s.mode==='pcc'?field(p+'mbps','Tốc độ WAN (Mbps)','','num'):'',s.health&&s.mode!=='single'?full(grid(field(p+'probeA','Đích ping thứ nhất',probeDefaults[i][0]),field(p+'probeB','Đích ping thứ hai',probeDefaults[i][1]))):'')+'</div>')
 })),s.wans.length<4?addBtn('wans','Thêm WAN'):'')+
 section('router','Mẫu hEX S',desc('RB760iGS · PPPoE ether1 · DHCP ether2 · Dự phòng · LAN 172.16.99.1/24 · WinBox 18899'),btn('preset','Dùng mẫu','','link'))
}
function netFields(p,v){return [full(field(p+'ip','IP gateway / CIDR','192.168.88.1/24','', 'Khi đổi subnet, kiểm tra lại dải cấp phát bên dưới.')),toggle(p+'dhcp','Bật DHCP Server'),v.dhcp?field(p+'start','IP bắt đầu')+field(p+'end','IP kết thúc'):'' ]}
function lanPage(){return form('lan','LAN chính',field('bridge','Tên bridge'),field('duration','Thời gian thuê DHCP'),...netFields('lan.',s.lan))+
 section('nat','Mạng VLAN',desc('Mặc định tách VLAN khỏi LAN và nhau. Cổng trunk mang toàn bộ VLAN có gắn thẻ. VLAN 1 dành cho LAN chính.')+grid(rows('vlans','VLAN',(p,v)=>[field(p+'id','VLAN ID','2–4094','num'),field(p+'name','Tên mạng'),toggle(p+'isolated','Cô lập khỏi LAN chính'),full(select(p+'via','Đường ra Internet',Object.fromEntries([['','Theo WAN'],...s.tunnels.filter(t=>t.name).map(t=>[t.name,'VPN · '+t.name])]),'Khi dùng VPN, chặn chuyển sang WAN nếu tunnel bị ngắt. DNS của router vẫn dùng đường chính.')),...netFields(p,v)]),full(btn('port:all','Gán cổng trunk hoặc access','sliders','link'))),addBtn('vlans','Thêm VLAN'))}
function dnsPage(){return form('dns','Máy chủ DNS và DHCP',field('dns','Máy chủ DNS','1.1.1.1, 8.8.8.8'),field('duration','Thời gian thuê IP','12h'),select('doh','DNS qua HTTPS',{off:'Tắt',cloudflare:'Cloudflare',google:'Google',quad9:'Quad9',nextdns:'NextDNS'}),s.doh==='nextdns'?field('nextId','ID NextDNS','abcdef'):'',toggle('force','Chuyển hướng DNS về router','Chuyển hướng cổng 53, chặn DoT và DoQ trên cổng 853. Không chặn DoH qua HTTPS.'))+
 section('id','IP cố định trong LAN',desc('Gán địa chỉ IP theo MAC. CSV mỗi dòng gồm MAC,IP,tên.')+grid(rows('leases','Thiết bị',p=>[field(p+'name','Tên thiết bị'),field(p+'mac','Địa chỉ MAC','00:11:22:33:44:55'),field(p+'ip','Địa chỉ IPv4')]),full(btn('csv','Dán danh sách CSV','folder','link'))),addBtn('leases','Thêm IP'))+
 section('globe','Bản ghi DNS tĩnh',s.records.length?grid(rows('records','Bản ghi',p=>[field(p+'name','Tên miền','router.home.arpa'),field(p+'ip','Địa chỉ IP')])):desc('Phân giải tên máy nội bộ bằng DNS của router.'),addBtn('records','Thêm bản ghi'))}
function security(){return section('shield','Tường lửa',desc('Chỉ cho quản trị từ LAN chính. Chặn kết nối mới từ WAN trừ VPN và các quy tắc chuyển tiếp đã khai báo.')+grid(toggle('strict','Chế độ chặt','Lọc địa chỉ nguồn bất thường trên WAN, giảm giới hạn ping.'),toggle('guard','Chặn riêng SSH và WinBox từ WAN','Khi tắt, quy tắc mặc định vẫn chặn quản trị từ Internet.'),toggle('ping','Cho phép ping từ WAN','Giới hạn số gói ICMP echo request.'),toggle('fast','FastTrack',canFast(s)?'Đang bật cho một WAN.':s.fast?'Tự tắt khi dùng nhiều WAN, VPN client, QoS hoặc Hotspot.':'Đang tắt.'),is6(s)?toggle('ipv6Reviewed','Đã kiểm tra và bảo vệ IPv6','RouterOS 6 có gói IPv6 riêng. Tắt gói nếu không dùng hoặc cấu hình firewall IPv6 độc lập; RouterKit chỉ sinh IPv4. Xác nhận trước khi xuất.'):select('ipv6','Chính sách IPv6',{block:'Chặn định tuyến, chỉ quản trị LAN',off:'Tắt IPv6',secure:'Bật + firewall cho LAN chính'},'Cần cấu hình prefix IPv6 theo nhà mạng riêng.')))+
 form('lock','Dịch vụ quản trị',field('winPort','Cổng WinBox','','num'),field('sshPort','Cổng SSH','','num'),toggle('ssh','Cho phép SSH từ LAN'),field('winFrom','WinBox chỉ từ CIDR','Trống = LAN chính'),field('sshFrom','SSH chỉ từ CIDR','Trống = LAN chính'),toggle('mac','MAC Server và MAC WinBox trong LAN'),toggle('discovery','Neighbor Discovery trong LAN'),toggle('btest','Bandwidth Test có xác thực'),toggle('upnp','UPnP trên WAN 1','Chỉ bật khi thực sự cần mở cổng động.'))+
 form('sliders','Dịch vụ bổ sung',...Object.entries({telnet:'Telnet',ftp:'FTP',www:'WebFig HTTP',api:'API',apiSSL:'API SSL'}).map(([k,t])=>toggle(k,t+' trong LAN')))}
function ssidFields(p){
 return [field(p+'ssid','Tên mạng (SSID)'),field(p+'wifiPass','Mật khẩu Wi-Fi','8–63 ký tự','pass'),select(p+'band','Băng tần',{both:'2.4 GHz và 5 GHz',2:'Chỉ 2.4 GHz',5:'Chỉ 5 GHz'}),select(p+'vid','Mạng', {...vopts(),'':'LAN chính'}),toggle(p+'guest','Cô lập client trên radio','Nên gán VLAN riêng cho mạng khách.')]
}
function wireless(){if(is6(s))return section('wifi','Wi-Fi / CAPsMAN',desc('Hồ sơ RouterOS 6 chưa hỗ trợ sinh lệnh wireless/CAPsMAN cổ điển. Các model có dây đang hỗ trợ cấu hình mạng; cấu hình AP ngoài riêng.'));return form('wifi','Radio và bộ điều khiển',devices[s.model].wifi?toggle('wifi','Bật Wi-Fi tích hợp','Cần wifi-qcom. Kiểm tra wifi1 là 5 GHz và wifi2 là 2.4 GHz.'):full(desc('Model này không có Wi-Fi tích hợp. Có thể quản lý CAP ngoài qua LAN.')),toggle('caps','Bật WiFi CAPsMAN','Tạo quy tắc cấp cấu hình cho CAP Wi-Fi 6. Cần ghép CAP và thiết lập đường trunk trên AP.'),field('country','Quốc gia phát sóng'))+
 ((s.caps||s.wifi)?section('router','Mạng Wi-Fi',grid(...ssidFields(''),rows('extraSSIDs','SSID bổ sung',ssidFields)),s.extraSSIDs.length<7?addBtn('extraSSIDs','Thêm SSID'):''):'')}
function l2tpSection(){return form('lock','L2TP/IPsec',toggle('l2tp','Bật L2TP với IPsec bắt buộc','Thiết bị VPN được truy cập LAN và Internet.'),s.l2tp?field('l2addr','IP router trong VPN (/24)')+field('l2pool','Dải IP VPN')+field('psk','Khóa chia sẻ IPsec','','pass')+field('vpnUser','Tên đăng nhập')+field('vpnPass','Mật khẩu VPN','','pass'):'')}
function vpn(){if(is6(s))return l2tpSection()+section('key','Tương thích RouterOS 6',desc('WireGuard, QR, Back to Home cần RouterOS 7. VPN client định tuyến theo VLAN chưa được nghiệm thu ở v6.'));return section('key','WireGuard cho iPhone',desc('Tạo peer kèm QR hoặc dùng khóa công khai của router đã có.'),btn('go:15','Tạo QR','plus','link'))+form('key','WireGuard',toggle('wg','Bật WireGuard Server','Để trống khóa riêng để router tự tạo.'),s.wg?full(field('wgPrivate','Khóa riêng của router (tùy chọn)','Base64','pass'))+field('wgIp','IP tunnel / CIDR')+field('wgPort','Cổng UDP','','num')+toggle('wgLan','Cho phép peer truy cập LAN')+rows('peers','Peer',p=>[field(p+'key','Khóa công khai (Base64)'),field(p+'ip','IP tunnel của peer')])+full(addBtn('peers','Thêm peer')):'')+
 l2tpSection()+
 form('globe','Back to Home',toggle('bth','Bật Back to Home','Yêu cầu Cloud DDNS và thiết bị tương thích.'),s.bth?full(field('bthUsers','Người dùng được vào LAN','Cách nhau bằng dấu phẩy')):'')+
 section('nat','VPN client',desc('Tạo kết nối đi, sau đó chọn tên VPN trong mục LAN / VLAN.')+grid(rows('tunnels','VPN client',(p,t)=>[field(p+'name','Tên VPN','office'),select(p+'type','Loại',{wg:'WireGuard',l2tp:'L2TP'}),field(p+'host','Máy chủ VPN','Địa chỉ IP hoặc tên miền'),t.type==='wg'?field(p+'port','Cổng UDP','','num')+field(p+'ip','IP trong tunnel','10.2.0.2/32')+field(p+'privateKey','Khóa riêng','','pass')+full(field(p+'key','Khóa công khai máy chủ')):field(p+'user','Tài khoản')+field(p+'password','Mật khẩu','','pass')+field(p+'psk','Khóa IPsec (tùy chọn)','','pass')])),addBtn('tunnels','Thêm VPN'))}
function nat(){return form('nat','NAT',toggle('masq','Masquerade trên mọi WAN','Dịch địa chỉ nguồn cho kết nối Internet.'),toggle('hairpin','Hairpin NAT','Cho phép máy trong LAN truy cập dịch vụ chuyển tiếp qua IP WAN của router.'))+
 section('globe','Chuyển tiếp cổng',desc('Áp dụng cho tất cả đường WAN. Địa chỉ đích phải thuộc LAN chính.')+grid(rows('forwards','Quy tắc',p=>[field(p+'name','Tên dịch vụ'),select(p+'protocol','Giao thức',{tcp:'TCP',udp:'UDP'}),field(p+'ext','Cổng ngoài','','num'),field(p+'ip','Địa chỉ IP nội bộ'),field(p+'int','Cổng nội bộ','','num'),field(p+'source','Chỉ cho IP nguồn','Bỏ trống để cho phép mọi IP')])),addBtn('forwards','Thêm quy tắc'))}
function qos(){return form('sliders','QoS toàn mạng',full(select('qos','Chế độ',{off:'Tắt giới hạn tổng',...(is6(s)?{}:{cake:'CAKE · giảm độ trễ khi tải nặng'}),limit:'Giới hạn tổng băng thông'})),s.qos!=='off'?field('qUp','Tải lên (Mbps)','','num')+field('qDown','Tải xuống (Mbps)','','num')+full(desc(is6(s)?'RouterOS 6 dùng Simple Queue. Điều chỉnh giới hạn theo tải CPU và tốc độ đo được.':'Với CAKE, bắt đầu ở 90–95% tốc độ đo được rồi kiểm tra tải CPU và độ trễ.')):'')+
 section('gauge','Giới hạn băng thông',desc('Simple Queue cho một IP trong LAN hoặc toàn subnet. Đặt quy tắc theo IP trước quy tắc toàn mạng.')+grid(rows('queues','Giới hạn',p=>[field(p+'name','Tên giới hạn'),full(field(p+'target','IP hoặc subnet',subnet(s.lan.ip)?.cidr)),field(p+'up','Tải lên (Mbps)','','num'),field(p+'down','Tải xuống (Mbps)','','num')])),addBtn('queues','Thêm giới hạn'))+
 form('wifi','Hotspot khách',toggle('hotspot','Bật Hotspot trên VLAN','Cần gói Hotspot và VLAN đã bật DHCP. Không kết hợp với PCC.'),s.hotspot?select('hotId','VLAN khách',vopts())+field('hotUser','Tên đăng nhập')+field('hotPass','Mật khẩu','','pass'):'')}
function ops(){return form('pulse','Dịch vụ hệ thống',toggle('ddns','MikroTik Cloud DDNS','Khi bật, router gửi địa chỉ IP tới MikroTik Cloud.'),toggle('weekly','Sao lưu định kỳ','Chủ nhật 03:00 theo giờ router. Bản rk-weekly được ghi đè. Giữ khóa mã hóa trong file xuất.'),field('syslog','Syslog từ xa','IP máy chủ (tùy chọn)'))+
 form('lock','SNMP',toggle('snmp','Bật SNMP chỉ đọc','Giới hạn trong LAN. Không chia sẻ community.'),s.snmp?field('community','Community','Tối thiểu 12 ký tự','pass')+field('snmpFrom','CIDR được phép','Trống = LAN chính'):'')+
 (is6(s)?'':form('pulse','Cảnh báo Telegram',field('botToken','Bot token','Bỏ trống để tắt','pass'),field('chat','Chat ID'),full(desc('Router gửi thông báo khi trạng thái Netwatch thay đổi. Cần CA tin cậy, DNS, đồng hồ đúng và quyền chạy Fetch. Trang web không gọi bot.'))))+
 section('globe','Netwatch',desc('Ghi vào log khi máy đích mất kết nối hoặc hoạt động trở lại.')+grid(rows('watch','Máy đích',p=>[field(p+'name','Tên máy','Ví dụ ISP1'),field(p+'host','Địa chỉ IP'),field(p+'interval','Chu kỳ (giây)','','num')])),addBtn('watch','Thêm máy'))}
function projects(){return section('folder','Dự án RouterKit',desc('Dự án JSON lưu thông số trên máy của bạn và loại bỏ mật khẩu, khóa chia sẻ. Nhập lại các thông tin này sau khi mở dự án.')+'<div class="end">'+btn('open','Mở dự án','folder')+btn('save','Tải dự án JSON','save','btn primary')+'</div><input id="jsonfile" type="file" hidden accept=".json">')+
 section('code','Nhập từ RouterOS',desc('Đọc một phần bản export dạng văn bản, gồm model, LAN, VLAN, cổng, DHCP, IP cố định, DNS, WAN, chuyển tiếp cổng và Simple Queue cơ bản. Các mục khác sẽ dùng mặc định của model đang chọn. Không chạy lệnh trong file.')+'<textarea id="source" aria-label="Nội dung RSC" placeholder="Dán nội dung /export không kèm thông tin nhạy cảm"></textarea><input id="rscfile" type="file" hidden accept=".rsc,.txt"><div class="end">'+btn('pick','Chọn file .rsc','folder')+btn('parse','Đọc cấu hình','code','btn primary')+btn('locate','Tìm dòng lỗi','search')+'</div>')+
 section('router','Mẫu cấu hình hEX S',desc('RB760iGS · 2 WAN dự phòng · LAN 172.16.99.1/24'),btn('preset','Dùng mẫu','','link'))+
 (location.protocol==='file:'?'':section('download','Bản chạy ngoại tuyến · RouterKit 3.0',desc('Tải mã nguồn tĩnh, giải nén và mở dist/index.html bằng trình duyệt. Gói này không chứa thông số đã nhập.')+'<div class="end"><a class="btn" href="RouterKit-OS7.zip" download>'+I('download',18)+'Tải mã nguồn ZIP</a></div>'))}
const pages=[device,wanPage,lanPage,dnsPage,security,wireless,vpn,nat,qos,ops,projects,reviewPage,diffPage,mapPage,fleetPage,qrPage,labPage]
// Mobile uses one compact accordion; desktop retains its full navigation.
function renderNavigation(current){
 const step=i=>btn('go:'+i,tabs[i],glyph[i],current===i?'active':'',current===i?'aria-current="step"':'')
 const list=(start,end)=>Array.from({length:end-start},(_,i)=>step(start+i)).join('')
 const utilities=step(10)+btn('checks','Kiểm tra & phục hồi','shield','')+btn('reset','Đặt lại','reset','')
 const tools=launchers.slice(1).map((t,i)=>btn('go:'+buttonTab[i+1],t,entryPoints[i+1],current===buttonTab[i+1]?'active':'',current===buttonTab[i+1]?'aria-current="page"':'')).join('')
 const fold=(label,icon,html,active)=>'<details class="nav-fold'+(active?' current':'')+'" name="routerkit-mobile-nav"'+(active?' open':'')+'><summary>'+I(icon,18)+'<span>'+label+'</span><span class="fold-chevron" aria-hidden="true"></span></summary><div class="fold-items">'+html+'</div></details>'
 const desktop='<div class="desktopNav"><div class="navgroup">Cấu hình mạng</div>'+list(0,5)+'<hr><div class="navgroup">Dịch vụ</div>'+list(5,10)+'<hr>'+utilities+'</div>'
 const mobile='<div class="mobileNav">'+fold('Cấu hình mạng','router',list(0,5),current<5)+fold('Dịch vụ','wifi',list(5,10),current>=5&&current<10)+fold('Công cụ','sliders',tools,current>=11)+fold('Dự án & phục hồi','folder',utilities,current===10)+'</div>'
 return desktop+mobile
}
function setDrawer(open){
 const wasOpen=document.body.classList.contains('open')
 document.body.classList.toggle('open',open)
 const toggle=$('menuToggle')
 toggle.setAttribute('aria-expanded',String(open))
 if(open&&!wasOpen)$('side').querySelector('.drawer-close')?.focus({preventScroll:true})
 if(!open&&wasOpen)toggle.focus({preventScroll:true})
}
function render(){
 $('osBadge').textContent=is6(s)?'RouterOS v6':is78(s)?'RouterOS 7.8':'RouterOS v7'
 $('showcase').hidden=tab!==0
 $('showcase').innerHTML=tab===0?productBanner():''
 $('launchers').innerHTML=launchers.map((label,i)=>btn('go:'+buttonTab[i],label,entryPoints[i],(i===0?tab<11:tab===buttonTab[i])?'current':'')).join('')
 $('nav').innerHTML=renderNavigation(tab)
 $('title').textContent=tabs[tab];$('step').hidden=tab>10;$('step').textContent=tab===10?'JSON / RSC':'Bước '+(tab+1)+'/10'
 $('content').innerHTML=pages[tab]()+(tab<10?'<details class="live" id="inline"><summary>'+I('code')+'Mã theo bước · '+tabs[tab]+'</summary><div id="inlineBody"></div></details>':'')
 if($('inline'))$('inline').ontoggle=renderSnippet
 refresh()
}
function notice(x,bad){return btn('go:'+x.tab,esc(tabs[x.tab]+' · '+x.msg),'info','notice'+(bad?' error':''))}
function refresh(){
 const {errors,warnings}=validate(s)
 if($('wanRatios'))$('wanRatios').innerHTML=wanRatios()
 $('messages').hidden=tab>=11
 $('foot').hidden=tab>=11
 if($('protectInfo'))$('protectInfo').innerHTML=recoveryNote()
 if($('inline')?.open)renderSnippet()
 const en=s.backup&&uint(s.rollback,120)
 $('status').innerHTML=I('shield',17)+(is6(s)?(s.backup?'Sao lưu · phục hồi thủ công':'Chưa bật sao lưu'):(en?'Mẫu phục hồi · '+esc(s.rollback)+' phút':'Chưa hẹn phục hồi'))
 $('messages').innerHTML=errors.map(x=>notice(x,true)).join('')+warnings.filter(x=>x.tab===tab&&!(tab===0&&!s.admin)).map(x=>notice(x,false)).join('')
 $('foot').innerHTML='<div class="end">'+(!errors.length?'<span class="ok">'+I('check',18)+'Thông số hợp lệ</span>':'')+'<div class="fill"></div>'+(tab>0?btn('go:'+(tab-1),'Quay lại'):'')+(tab<9?btn('go:'+(tab+1),'Tiếp theo · '+tabs[tab+1],'','btn primary'):btn('export','Xuất cấu hình','download','btn primary'))+'</div>'
}
function go(n){if(n!==15)state3.phone='';$('modal').close();setDrawer(false);tab=n;render();window.scrollTo(0,0);$('launchers').querySelector('.current')?.scrollIntoView({block:'nearest',inline:'nearest'})}
function modal(title,html,wide=false){
 $('dialogtitle').textContent=title;$('body').innerHTML=html;$('modal').classList.toggle('wide',wide)
 if(!$('modal').open)$('modal').showModal()
 $('modal').scrollTop=0
}
function stage(next,msg){staged=next;modal('Thay cấu hình hiện tại?',desc(esc(msg))+'<div class="end">'+btn('close','Hủy')+btn('apply','Xác nhận','','btn primary')+'</div>')}
function notify(t){
 const e=$('modal').open?$('body'):$('toast')
 if(e.id==='body'){const a=document.createElement('div');a.className='ok';a.textContent=t;e.append(a);a.scrollIntoView({block:'nearest'});setTimeout(()=>a.remove(),2600)}
 else{clearTimeout(timer);e.textContent=t;timer=setTimeout(()=>e.textContent='',2800)}
}
let editPort=''
function portDialog(p){
 editPort=p
 modal(p==='all'?'Chỉnh sửa cổng':p+' · '+speed(p),desc('LAN không gắn thẻ. Access dành cho một VLAN. Trunk chỉ nhận các VLAN gắn thẻ. Cổng bỏ qua không tham gia bridge.')+grid(...(p==='all'?names(s.model):[p]).map(portFields))+'<div class="end">'+btn('go:2','Quản lý VLAN')+btn('close','Xong','check','btn primary')+'</div>')
}
function importHelp(s,name){
 if(is78(s))return '<div class="notice error" role="alert"><div><strong>RouterOS 7.8 không hỗ trợ dry-run.</strong> Import áp dụng ngay. Nếu lần trước có lỗi, kiểm tra cấu hình đã áp dụng và lịch rk-restore trước khi thử lại. Không nhập chồng lên cấu hình cũ.</div></div><label><input type="checkbox" id="importAck"> Tôi đã sao lưu và kiểm tra trên thiết bị dự phòng. Hiện lệnh áp dụng thật.</label><code id="importLive"></code>'
 if(is6(s))return hint('RouterOS 6 không có dry-run. Kiểm tra IPv6 và thử trên thiết bị dự phòng đã sao lưu.')
 return hint('Lệnh kiểm tra sau khi tải file lên router')+'<code>/import file-name="'+name+'" verbose=yes dry-run</code>'
}
function result(download){
 const {errors,warnings}=validate(s)
 if(errors.length){modal('Cần kiểm tra cấu hình',desc('Chọn một lỗi để đến mục cần sửa trước khi tạo mã.')+errors.map(v=>notice(v,true)).join(''));return}
 lastCode=build(s)
 const alerts=warnings.map(v=>notice(v,false)).join('')
 const privateData=s.backup||s.weekly||JSON.stringify({...clean(s),ipv6Reviewed:s.ipv6Reviewed})!==JSON.stringify(s)
 const caution='<div class="notice">'+I('info')+'<div>Chỉ dùng cho '+rosVersions[s.ros]+' có cấu hình trống và tên cổng mặc định. Kiểm thử trên CHR hoặc thiết bị dự phòng trước. '+(privateData?'<strong>File và nội dung sao chép chứa mật khẩu rõ.</strong>':'')+'</div></div>'
 const chapters=lastCode.trimEnd().split(/\n\n(?=# )/).filter(part=>part.includes('\n/')||part.includes('/system backup save'))
 const choices=['Mở đầu','Hệ thống','Cổng LAN','Địa chỉ LAN và VLAN','Quản trị và tường lửa','VPN và quy tắc chuyển tiếp','DNS và DHCP','WAN và định tuyến','Định tuyến theo kết nối','NAT','Băng thông và Hotspot','Kích hoạt và vận hành']
 const titles=['RouterKit','System','LAN ports','LAN and VLAN addressing','Management and firewall','VPN','DNS and DHCP','WAN and routing','Return traffic and policy routing','NAT','Queues and Hotspot','Enable interfaces']
 const selector='<label class="field">Phần mã hiển thị<select id="chapter"><option value="">Toàn bộ cấu hình</option>'+chapters.map((part,i)=>'<option value="'+i+'">'+choices[titles.findIndex(x=>part.startsWith('# '+x))]+'</option>').join('')+'</select></label>'
 const name=esc(s.identity)+(is6(s)?'-ros6':is78(s)?'-ros78':'')+'.rsc'
 modal(download?'Xuất cấu hình '+rosVersions[s.ros]:'Mã '+rosVersions[s.ros],importHelp(s,name)+'<div class="row"><strong>'+name+'</strong><span class="hint" style="margin:0">'+lastCode.trim().split('\n').length+' dòng</span></div>'+caution+recoveryNote()+alerts+selector+'<div id="chapterHelp"></div>'+
 '<pre>'+lastCode.split('\n').map(l=>l.startsWith('#')?'<span>'+esc(l)+'</span>':esc(l)).join('\n')+'</pre>'+
 '<div class="end">'+btn('print','In')+btn('copy','Sao chép','copy')+btn('download','Tải file .rsc','download','btn primary')+'</div>',true)
 const ack=$('importAck')
 if(ack)ack.onchange=()=>{$('importLive').textContent=ack.checked?'/import file-name="'+s.identity+'-ros78.rsc" verbose=yes':''}
 $('chapter').onchange=e=>{
  const whole=e.target.value===''
  $('chapterHelp').innerHTML=whole?'':chapterAdvice(titles.findIndex(x=>chapters[Number(e.target.value)].startsWith('# '+x)))
  const value=whole?lastCode:chapters[Number(e.target.value)]+'\n'
  $('body').querySelector('pre').innerHTML=value.split('\n').map(l=>l.startsWith('#')?'<span>'+esc(l)+'</span>':esc(l)).join('\n')
  $('body').querySelector('[data-act="copy"]').innerHTML=I('copy',18)+(whole?'Sao chép':'Chép phần này')
  $('body').querySelector('[data-act="download"]').innerHTML=I('download',18)+(whole?'Tải file .rsc':'Tải toàn bộ .rsc')
 }

}
function saveFile(name,text){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type:'application/octet-stream'}))
 a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
function help(){modal('Hướng dẫn sử dụng',`<ol>
 <li>Trên điện thoại, vuốt ngang thanh công cụ hoặc mở menu để tìm <b>Phân tích .rsc</b>, <b>So sánh</b>, <b>Sơ đồ mạng</b>, <b>Chi nhánh</b>, <b>WireGuard QR</b> và <b>Lab CHR</b>.</li>
 <li>Chọn phiên bản RouterOS 6.49.x, 7.8.x hoặc 7.20+, model, cổng và loại WAN. Vào <b>Nhập / Lưu</b> để dùng mẫu hEX S hoặc mở dự án cũ.</li>
 <li>Trong <b>WAN</b>, chọn dự phòng hoặc cân bằng tải và bật kiểm tra hai đích nếu dùng RouterOS 7 và cần. Với PCC, nhập tốc độ từng WAN. Xem <b>Sơ đồ mạng → Thử mất WAN</b> để kiểm tra phân bổ dự kiến.</li>
 <li>Giữ ít nhất một cổng LAN để quản trị. Kiểm tra tên cổng thực tế, gói Wi-Fi, phiên bản và device-mode (RouterOS 7) của thiết bị.</li>
 <li>Chọn <b>Xem mã</b> để kiểm tra toàn bộ script. Chọn từng lỗi để quay lại chỉnh sửa. Dùng <b>Xuất cấu hình</b> và tải file .rsc.</li>
 <li>Sao lưu router đang dùng và tải bản sao về máy riêng. Script tạo mới bridge, DHCP, NAT và firewall. Không nhập chồng lên cấu hình đang hoạt động.</li>
 <li>Thử trên thiết bị sạch tại chỗ, ngắt WAN và đặt mật khẩu admin mạnh. Tải file lên Files trong WinBox rồi đối chiếu từng dòng trước khi import. Hồ sơ 7.20+ có dry-run. Với 6.49 và 7.8 chỉ thử trên thiết bị dự phòng cùng phiên bản, không chạy thử trên router đang hoạt động.</li>
 <li>Kiểm tra đăng nhập, DHCP, Internet, cách ly VLAN và thử ngắt từng WAN. Nếu bật hẹn giờ, chỉ hủy lịch trên router sau khi kiểm tra thành công. Web không có kết nối trực tiếp với router.</li>
 </ol>`+desc('Biểu mẫu chỉ tồn tại trong tab hiện tại trừ hồ sơ lưu riêng trong mục Chi nhánh. Tải JSON trước khi làm mới hoặc đóng trang. RouterKit là công cụ độc lập.')+'<div class="end">'+btn('close','Đã hiểu','','btn primary')+'</div>')}
function more(key){
 if(s[key].length>=200){notify('Tối đa 200 dòng.');return}
 if(key==='wans'){
  if(s.wans.length>=4)return
  const p=names(s.model).find(p=>active(s,p)==='lan')||names(s.model).find(p=>active(s,p)!=='wan')
  if(!p)return
  s.wans.push(wan(p));if(s.mode==='single')s.mode='fail'
 }else if(key==='vlans'){
  let id=88;while(s.vlans.some(v=>v.id===String(id)))id++
  s.vlans.push({...vlan(id),...net('172.16.'+(id%256)+'.1/24')})
 }else s[key].push({...samples[key]})
 render()
}
document.addEventListener('input',e=>{
 const el=e.target,p=el.dataset.p
 if(!p||el.tagName!=='INPUT'||el.type==='checkbox')return
 if(/^(lan|vlans\.\d+)\.ip$/.test(p)){
  const network=get(p.slice(0,-3)),old=subnet(network.ip)
  if(old&&!el.dataset.previous)el.dataset.previous=old.cidr
 }
 set(p,el.value);refresh()
})
document.addEventListener('change',async e=>{
 const el=e.target,p=el.dataset.p
 if(el.type==='file'&&el.dataset.suite)return
 if(el.type==='file'){
  const f=el.files[0];el.value=''
  if(!f)return
  try{
   if(f.size>2000000)throw Error('Chỉ nhận file dưới 2 MB.')
   const data=await f.text()
   if(el.id==='jsonfile')stage(restore(JSON.parse(data)),'Mở dự án sẽ thay các thông số hiện tại. Cần nhập lại mật khẩu.')
   else{$('source').value=data;parse(data)}
  }catch(err){notify(err instanceof SyntaxError?'File JSON không hợp lệ.':err.message)}
  return
 }
 if(!p)return
 if(el.dataset.previous){
  const n=subnet(el.value),network=get(p.slice(0,-3))
  if(n && n.cidr!==el.dataset.previous && n.p==='24' && network.dhcp && !n.has(network.start) && !n.has(network.end)){
    const proposed=net(el.value)
    if(addr(n.a)<addr(proposed.start)||addr(n.a)>addr(proposed.end)){
     Object.assign(network,proposed)
     for(const k of ['start','end'])$('i-'+p.slice(0,-2)+k).value=network[k]
     refresh();notify('Đã cập nhật dải DHCP theo subnet /24 mới.')
    }
  }
  delete el.dataset.previous
 }
 if(p==='ros'){
  const nextRos=el.value;el.value=s.ros
  if(!Object.hasOwn(rosVersions,nextRos)||nextRos===s.ros)return
  if(!is6(s)&&nextRos!=='6'){s.ros=nextRos;render();return}
  const nextModel=supportedModel(s.model,nextRos)?s.model:nextRos==='6'?'RB760iGS':'RB5009'
  const next=defaults(nextModel,nextRos)
  if(JSON.stringify(s)===JSON.stringify(defaults(s.model,s.ros))){s=next;render();return}
  stage(next,'Chuyển sang '+rosVersions[nextRos]+' sẽ tạo biểu mẫu mới ('+devices[nextModel].name+'). Lưu JSON hiện tại trước nếu cần. Các thông số đã nhập sẽ bị thay thế khi xác nhận.')
  return
 }
 if(p==='model'){
  const next=el.value
  el.value=s.model
  chooseModel(next)
  return
 }
 if(p==='mode'&&el.value==='single'&&s.wans.length>1){el.value=s.mode;stage({...s,mode:'single',wans:s.wans.slice(0,1)},'Chỉ giữ lại WAN 1 và bỏ các WAN còn lại.');return}
 if(el.type==='checkbox'||el.tagName==='SELECT'){
  set(p,el.type==='checkbox'?el.checked:el.value)
  if(p.endsWith('.type')&&el.value==='lte')set(p.replace(/type$/,'tag'),'')
  if(p==='mode'&&s.mode!=='single'&&s.wans.length===1)more('wans')
  render()
  if(p.startsWith('roles.')){const pos=$('modal').scrollTop;portDialog(editPort);$('modal').scrollTop=pos}
 }
})
function parse(data){
 try{const r=parseRsc(data,s.model,s.ros);stage(r.state,'Đã đọc '+r.found.join(', ')+'. '+(r.skipped.length?'Bỏ qua hoặc chỉ đọc một phần '+r.skipped.join(', ')+'. ':'')+'Các thiết lập còn lại về mặc định. Kiểm tra lại VLAN, firewall, WAN và NAT trước khi xuất.')}
 catch(err){notify(err.message)}
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-act]');if(!b)return
 const [a,x,y]=b.dataset.act.split(':')
 switch(a){
 case 'go':go(Number(x));break
 case 'choose':chooseModel(x);break
 case 'angle':angle(+x);break
 case 'zoom':zoom(+x);break
 case 'menu':setDrawer(!document.body.classList.contains('open'));break
 case 'theme':$('theme').innerHTML=I(document.documentElement.classList.toggle('dark')?'sun':'moon');break
 case 'eye':{const f=b.previousElementSibling;f.type=f.type==='password'?'text':'password';break}
 case 'help':help();break
 case 'protect':showProtection();break
 case 'snippet':await copyText(b.closest('.snippet').querySelector('pre').textContent);break
 case 'confirmcopy':await copyText(confirmCommand);break
 case 'guardfile':saveFile('RouterKit-protect.rsc',protection(s).join('\n')+'\n');break
 case 'checks':setDrawer(false);showChecks();break
 case 'close':$('modal').close();break
 case 'reset':setDrawer(false);stage(defaults(is6(s)?'RB760iGS':'RB5009',s.ros),'Các thay đổi chưa lưu sẽ mất. Giữ phiên bản RouterOS đang chọn và trở về mẫu mặc định.');break
 case 'preset':stage(preset(s.ros),'Dùng mẫu hEX S sẽ thay toàn bộ biểu mẫu. Cần nhập tài khoản và mật khẩu WAN 1.');break
 case 'apply':if(staged){const t=staged;s=t;staged=null;go(tab>=10?0:tab)}break
 case 'port':portDialog(x);break
 case 'add':more(x);break
 case 'del':s[x].splice(Number(y),1);if(x==='wans'&&s.wans.length===1)s.mode='single';render();break
 case 'code':case 'export':result(a==='export');break
 case 'copy':try{await navigator.clipboard.writeText($('body').querySelector('pre').textContent);notify('Đã sao chép mã RouterOS.')}catch{const r=document.createRange();r.selectNodeContents($('body').querySelector('pre'));getSelection().removeAllRanges();getSelection().addRange(r);notify('Đã chọn mã. Dùng lệnh sao chép trên thiết bị.')}break
 case 'download':saveFile(s.identity+(is6(s)?'-ros6':is78(s)?'-ros78':'')+'.rsc',lastCode);break
 case 'print':window.print();break
 case 'save':saveFile('RouterKit-'+s.model+'.json',JSON.stringify({format:'routerkit-3',project:clean(s)},null,2));break
 case 'open':$('jsonfile').click();break
 case 'pick':$('rscfile').click();break
 case 'locate':{
  const src=$('source')
  if(!src.value){notify('Dán nội dung .rsc vào ô trước khi tìm dòng lỗi.');break}
  const pos=prompt('Nhập dòng và cột theo WinBox, ví dụ 96:32 hoặc line 96 column 32')
  if(pos===null)break
  const pair=pos.match(/^\s*(?:line\s+)?(\d+)(?:\s*:\s*|\s+column\s+)(\d+)\s*$/i)
  const rows=src.value.split('\n'),n=Number(pair?.[1]),col=Number(pair?.[2])
  if(!n||!col||n>rows.length||col>rows[n-1].length+1){notify('Dòng hoặc cột nằm ngoài nội dung đã dán.');break}
  const offset=rows.slice(0,n-1).reduce((a,r)=>a+r.length+1,0)+col-1
  src.focus();src.setSelectionRange(offset,offset+1)
  notify('Dòng '+n+', cột '+col+' · Không chạy lệnh.')
  break
 }
 case 'parse':parse($('source').value);break
 case 'csv':modal('Nhập IP cố định',desc('Mỗi dòng gồm MAC,IP,tên. Không kèm tiêu đề.')+'<textarea id="csv" placeholder="00:11:22:33:44:55,192.168.88.5,Server"></textarea><div class="end">'+btn('append','Thêm vào danh sách','plus','btn primary')+'</div>');break
 case 'append':{
  const lines=$('csv').value.trim().split(/\r?\n/).filter(Boolean).map(l=>{const [mac,ip,name='']=l.split(',').map(t=>t.trim());return {mac,ip:ip||'',name}})
  if(!lines.length||s.leases.length+lines.length>200||lines.some(v=>Object.values(v).some(t=>/[\x00-\x1f\x7f]/.test(t)||t.length>512))){notify('Kiểm tra lại dữ liệu CSV (1–200 dòng).');break}
  s.leases.push(...lines);$('modal').close();render();break
 }
 }
})
$('modal').addEventListener('close',()=>{staged=null;lastCode='';$('body').replaceChildren()})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('open'))setDrawer(false)})
render()
function recoveryNote(){
 if(is6(s)||!s.backup||!uint(s.rollback,120))return ''
 return '<div class="restore"><h3>'+I('shield')+'Chờ xác nhận khoảng '+s.rollback+' phút</h3>'+desc('Sau khi import, router sẽ thử phục hồi bản sao và khởi động lại nếu chưa hủy lịch. Kiểm tra truy cập WinBox, DHCP và Internet rồi chạy riêng lệnh dưới đây trong Terminal của router.')+'<div class="row"><code>'+esc(confirmCommand)+'</code>'+btn('confirmcopy','Chép lệnh','copy','link')+'</div>'+desc('Nút chỉ sao chép, không hủy lịch trên router. Bộ đếm trên router chạy mỗi 30 giây và bắt đầu lại nếu router khởi động lại.')+'</div>'
}
async function copyText(value){
 try{await navigator.clipboard.writeText(value);notify('Đã chép lệnh. Chưa thực thi trên router.')}
 catch{const node=[...($('modal').open?$('body'):document).querySelectorAll('.restore code,.snippet pre')].find(n=>n.textContent===value);if(node){const r=document.createRange();r.selectNodeContents(node);getSelection().removeAllRanges();getSelection().addRange(r)}notify('Dùng lệnh sao chép trên thiết bị.')}
}
function showProtection(){
 if(!s.backup||!uint(s.rollback,120,0)||is6(s)&&s.rollback!=='0'){notify(is6(s)?'Bật sao lưu; RouterOS 6 không hỗ trợ lịch tự phục hồi.':'Bật sao lưu và chọn 0–120 phút.');return}
 modal('Bảo vệ trước khi thay đổi',desc('Chỉ dùng file bảo vệ riêng nếu anh định chỉnh thủ công trên router hiện có. File cấu hình tổng đã chứa bước này. Không chạy cả hai trên cùng thiết bị.')+recoveryNote()+
 '<div class="notice">'+(is6(s)?'Giữ file riêng tư vì chứa khóa mã hóa. Kiểm tra file .backup, dung lượng và lưu bản sao ngoài router; chỉ phục hồi thủ công. Chưa nghiệm thu trên RouterOS 6 thật.':'Giữ file riêng tư vì chứa khóa mã hóa. Trước khi sửa, kiểm tra file .backup, quyền Scheduler, dung lượng và xác nhận bộ đếm run-count tăng. Chưa kiểm chứng trên thiết bị thật.')+'</div><pre>'+esc(protection(s).join('\n'))+'</pre><div class="end">'+btn('guardfile','Tải file bảo vệ','download','btn primary')+'</div>',true)
}
function showChecks(){
 const {errors,warnings}=validate(s)
 const ps=names(s.model).filter(p=>active(s,p)==='lan')
 const lines=[...(is6(s)?['/system resource print','/system package print']:[is78(s)?'/system resource print':'/system device-mode print','/system scheduler print proplist=name,disabled,run-count,next-run where name="rk-restore"']),'/file print where name~"rk-before-"','/interface bridge port print','/ip address print','/ip dhcp-server print','/ip route print where dst-address=0.0.0.0/0','/ping 1.1.1.1 count=4','/ping example.com count=4']
 modal('Kiểm tra & phục hồi',desc('Đây là hướng dẫn thao tác tại router. Trang web không theo dõi phiên import hay trạng thái thiết bị.')+
 (errors.length?errors.map(e=>notice(e,true)).join(''):'<div class="ok">'+I('check')+'Đã kiểm tra thông số trong biểu mẫu</div>')+
 warnings.map(v=>notice(v,false)).join('')+
 '<h3>Trước khi thay đổi</h3>'+desc('Tải một bản sao lưu riêng về máy. Chuẩn bị truy cập cục bộ, kiểm tra phiên bản, tên cổng; với v7 kiểm tra Scheduler và device-mode, v6 kiểm tra gói IPv6. Chỉ dùng file tổng với cấu hình trống. Bản sao khi đó cũng là cấu hình trống.')+
 '<ol><li>Cắm máy quản trị vào '+esc(ps.join(', ')||'cổng LAN hợp lệ')+'. Thử mở một phiên WinBox mới tại <b>'+esc(s.lan.ip.split('/')[0])+':'+esc(s.winPort)+'</b>.</li><li>Kiểm tra địa chỉ DHCP, phân giải DNS, Internet và VLAN khách. Với nhiều WAN, thử ngắt từng đường khi có kết nối quản trị dự phòng.</li><li>Đối chiếu file sao lưu và lịch khôi phục (nếu có) trên router trước khi xác nhận.</li></ol><pre>'+esc(lines.join('\n'))+'</pre>'+recoveryNote()+'<h3>Trường hợp mất kết nối</h3>'+desc(is6(s)?'RouterOS 6: không có lịch tự khôi phục trong hồ sơ này. Dùng truy cập tại chỗ, chọn đúng bản .backup của chính router và khóa mã hóa, phục hồi thủ công theo tài liệu MikroTik.':'Nếu lịch đã chạy, giữ nguồn và chờ hết thời gian cộng thêm một chu kỳ 30 giây và thời gian khởi động. Sau đó thử IP và tài khoản cũ. Nếu không khôi phục được, truy cập tại chỗ, chọn đúng bản .backup của chính router trong Files → Restore và dùng khóa trong file .rsc đã xuất. Lịch chỉ thử phục hồi một lần.')+'<div class="end">'+(s.backup?btn('protect','File bảo vệ riêng','shield'):'')+btn('close','Đóng','','btn primary')+'</div>',true)
}
function chapterAdvice(i){
 const tips=[
 'Kiểm tra bản .backup và run-count của rk-restore trước khi thay đổi tiếp.',
 'Kiểm tra tên, đồng hồ và khả năng đăng nhập trước khi nối WAN.',
 'Giữ một cổng LAN quản trị ngoài các cổng WAN và trunk.',
 'Khi bật VLAN filtering, kiểm tra lại thành viên tagged, untagged và PVID.',
 'Thử mở phiên WinBox thứ hai từ IP được phép trước khi đóng phiên hiện tại.',
 'Thử kết nối từ mạng di động và kiểm tra quyền truy cập LAN của từng peer.',
 'Gia hạn DHCP và kiểm tra phân giải DNS trên máy khách.',
 'Kiểm tra default route đang hoạt động và gateway của mỗi WAN.',
 'Kiểm tra bộ đếm mangle và các bảng định tuyến khi tạo kết nối mới.',
 'Thử từ mạng bên ngoài và kiểm tra giới hạn IP nguồn.',
 'Kiểm tra độ trễ khi tải nặng, CPU và khả năng đăng nhập Hotspot.',
 'Kiểm tra Internet, trạng thái Netwatch và xác nhận cấu hình sau cùng.'
 ]
 return desc((is6(s)&&i===0?'Kiểm tra bản .backup và giữ bản sao ngoài router.':tips[i]||'')+(is6(s)?' Nếu có lỗi, dừng và phục hồi thủ công khi cần.':' Nếu có lỗi, dừng các bước tiếp theo và kiểm tra lịch khôi phục.'))
}
function renderSnippet(){
 if(!$('inline')?.open)return
 const pane=$('inlineBody')
 if(validate(s).errors.length){pane.innerHTML=desc('Sửa các lỗi bên dưới để xem mã hoàn chỉnh của bước này.');return}
 const titles=['RouterKit','System','LAN ports','LAN and VLAN addressing','Management and firewall','VPN','DNS and DHCP','WAN and routing','Return traffic and policy routing','NAT','Queues and Hotspot','Enable interfaces']
 const blocks=[[0,1,2],[7,8,11],[2,3,6],[6],[4],[2,3,11],[4,5,11],[9],[10],[11]][tab]
 const names=['Sao lưu & bảo vệ','Thiết lập hệ thống','Cổng và Wi-Fi','Bridge và VLAN','Tường lửa','VPN','DNS và DHCP','Đường WAN','Định tuyến','NAT','Queue và Hotspot','Kích hoạt và giám sát']
 const parts=build(s).trim().split(/\n\n(?=# )/)
 pane.innerHTML='<div class="notice">Một số khối lệnh dùng chung giữa các bước. Chạy một lần theo thứ tự của file tổng. Mã có thể chứa mật khẩu và khóa riêng.</div>'+parts.map(block=>{
  const i=titles.findIndex(t=>block.startsWith('# '+t))
  if(!blocks.includes(i)||!block.includes('\n/')&&!block.includes('backup save'))return ''
  return '<div class="snippet"><div class="row"><h3>'+names[i]+'</h3>'+btn('snippet','Chép','copy','link')+'</div>'+chapterAdvice(i)+'<pre>'+esc(block)+'</pre></div>'
 }).join('')
}
