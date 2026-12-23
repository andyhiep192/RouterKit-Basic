'use strict'
const devices={
 RB5009:{name:'RB5009UG+S+IN',eth:8,sfp:['sfp-sfpplus1'],fast:true},
 RB760iGS:{name:'hEX S (RB760iGS)',eth:5,sfp:['sfp1']},
 RB750Gr3:{name:'hEX (RB750Gr3)',eth:5,sfp:[]},
 RB3011:{name:'RB3011UiAS-RM',eth:10,sfp:['sfp1']},
 RB4011:{name:'RB4011iGS+RM',eth:10,sfp:['sfp-sfpplus1']},
 'hAP ax²':{name:'hAP ax² (C52iG-5HaxD2HaxD-TC)',eth:5,sfp:[],wifi:true},
 'hAP ax³':{name:'hAP ax³ (C53UiG+5HPaxD2HPaxD)',eth:5,sfp:[],wifi:true,fast:true},
 CCR2004:{name:'CCR2004-1G-12S+2XS',eth:1,sfp:[...Array.from({length:12},(_,i)=>'sfp-sfpplus'+(i+1)),'sfp28-1','sfp28-2']}
}
// Explicit generation targets. RouterOS 6.49.x is the legacy IPv4 profile.
const rosVersions={'7.8':'RouterOS 7.8.x · wifiwave2','7':'RouterOS 7.20+','6':'RouterOS 6.49.x'}
const ros6Models=['RB760iGS','RB750Gr3','RB3011','RB4011','CCR2004']
const is78=s=>s.ros==='7.8'
const is6=s=>s.ros==='6'
const supportedModel=(model,ros)=>Object.hasOwn(devices,model)&&Object.hasOwn(rosVersions,ros)&&(ros!=='6'||ros6Models.includes(model))
const modelList=ros=>Object.entries(devices).filter(([k])=>supportedModel(k,ros))
function names(model){const d=devices[model];return [...Array.from({length:d.eth},(_,i)=>'ether'+(i+1)),...d.sfp]}
const wan=(port='ether1',type='dhcp')=>({port,type,mbps:'100',probeA:'',probeB:'',label:'',apn:'internet',user:'',password:'',ip:'',gateway:'',tag:''})
const net=(ip='192.168.88.1/24')=>({ip,dhcp:true,start:ip.split('.').slice(0,3).join('.')+'.10',end:ip.split('.').slice(0,3).join('.')+'.250'})
const vlan=(id=88)=>({...net('172.16.'+id+'.1/24'),isolated:true,via:'',id:String(id),name:'guest'+id})
const role=()=>({type:'lan',id:''})
const roles=model=>Object.fromEntries(names(model).map(p=>[p,role()]))
const wifiRow=()=>({ssid:'',wifiPass:'',band:'both',vid:'',guest:false})
const tunnelRow=()=>({name:'',type:'wg',host:'',port:'51820',ip:'',privateKey:'',key:'',user:'',password:'',psk:''})
const samples={extraSSIDs:wifiRow(),tunnels:tunnelRow(),wans:wan(),vlans:vlan(),leases:{mac:'',ip:'',name:''},records:{name:'',ip:''},forwards:{name:'',protocol:'tcp',ext:'',ip:'',int:'',source:''},queues:{name:'',target:'',up:'10',down:'50'},watch:{name:'',host:'1.1.1.1',interval:'60'},peers:{key:'',ip:'10.77.0.2'}}
const defaults=(model='RB5009',ros='7')=>({model,ros,ipv6Reviewed:false,identity:'MikroTik-'+model.replace('hAP ax²','ax2').replace('hAP ax³','ax3'),zone:'Asia/Ho_Chi_Minh',rollback:ros==='6'?'0':'10',bridge:'bridge-lan',nextId:'',strict:false,guard:true,sshFrom:'',winFrom:'',discovery:true,btest:false,upnp:false,telnet:false,ftp:false,www:false,api:false,apiSSL:false,
 country:'Vietnam',band:'both',vid:'',guest:false,extraSSIDs:[],wgPrivate:'',l2addr:'10.78.0.1',l2pool:'10.78.0.10-10.78.0.250',bth:false,bthUsers:'',tunnels:[],qos:'off',qUp:'45',qDown:'90',snmp:false,community:'',snmpFrom:'',botToken:'',chat:'',ntp:ros==='6'?'':'time.cloudflare.com, pool.ntp.org',admin:'',backup:true,
 roles:roles(model),mode:'single',health:false,wans:[wan()],lan:net(),vlans:[],dns:'1.1.1.1, 8.8.8.8',duration:'12h',force:false,doh:'off',leases:[],records:[],fast:true,ping:false,ssh:true,sshPort:'22',winPort:'8291',mac:true,ipv6:ros==='6'?'manual':'block',wifi:false,ssid:'MikroTik',wifiPass:'',caps:false,wg:false,wgPort:'13231',wgIp:'10.77.0.1/24',wgLan:true,peers:[],l2tp:false,psk:'',vpnUser:'',vpnPass:'',masq:true,hairpin:false,forwards:[],queues:[],hotspot:false,hotId:'',hotUser:'',hotPass:'',ddns:false,weekly:false,syslog:'',watch:[]})
function preset(ros='7'){let s=defaults('RB760iGS',ros);s.lan=net('172.16.99.1/24');s.wans=[wan('ether1','pppoe'),wan('ether2')];s.mode='fail';s.winPort='18899';return s}
const modes={ecmp:'Cân bằng tải (ECMP)',single:'Một WAN',fail:'Dự phòng (Failover)',pcc:'Cân bằng tải (PCC)'}
const zones=['Asia/Ho_Chi_Minh','Asia/Bangkok','Asia/Singapore','Asia/Tokyo','Asia/Shanghai','Asia/Hong_Kong','Asia/Seoul','Europe/London','America/Los_Angeles','Etc/UTC']
const list=x=>x.split(',').map(s=>s.trim()).filter(Boolean)
const uint=(s,max=65535,min=1)=>/^(0|[1-9]\d*)$/.test(s)&&Number(s)<=max&&Number(s)>=min
function addr(x){const a=x.split('.');return a.length===4&&a.every(n=>uint(n,255,0))&&+a[0]>0&&+a[0]<224&&+a[0]!==127?a.reduce((v,n)=>v*256+Number(n),0):NaN}
const ip=x=>Number.isFinite(addr(x))
const dotted=n=>[24,16,8,0].map(b=>(n>>>b)&255).join('.')
function subnet(x){
 const [a,p,...tail]=x.split('/');if(tail.length||!ip(a)||!uint(p,30,8))return null
 const size=2**(32-p),n=addr(a),lo=Math.floor(n/size)*size,hi=lo+size-1
 if(n===lo||n===hi)return null
 return {a,p,lo,hi,cidr:dotted(lo)+'/'+p,has:x=>addr(x)>lo&&addr(x)<hi}
}
const unique=(items)=>new Set(items).size===items.length
const domain=x=>x.length<=253&&x.split('.').every(t=>/^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/.test(t))
const q=x=>'"'+x.replace(/[\\$"]/g,c=>'\\'+c)+'"'
const active=(s,p)=>s.wans.some(w=>w.type!=='lte'&&w.port===p)?'wan':s.roles[p].type
const canFast=s=>s.fast&&!(is6(s)&&s.l2tp)&&!s.tunnels.length&&s.qos==='off'&&s.mode==='single'&&!s.queues.length&&!s.hotspot
const hostIn=(s,x)=>subnet(s.lan.ip)?.has(x)&&x!==subnet(s.lan.ip).a
const secretFields=['password','admin','wifiPass','vpnPass','psk','hotPass','wgPrivate','privateKey','botToken','community']
const clean=s=>JSON.parse(JSON.stringify(s,(k,v)=>k==='ipv6Reviewed'?false:secretFields.includes(k)?'':v))
function validate(s){
 const errors=[],warnings=[],err=(tab,msg)=>errors.push({tab,msg}),warn=(tab,msg)=>warnings.push({tab,msg})
 if(!supportedModel(s.model,s.ros)){
  err(0,'Phiên bản RouterOS hoặc model không tương thích. Chọn lại thiết bị đúng phiên bản.')
  return {errors,warnings}
 }
 const networks=[],lan=subnet(s.lan.ip),ps=names(s.model)
 legacyChecks(s,err,warn)
 if(s.model==='RB3011')warn(0,'RB3011: ether1–5 và ether6–10 thuộc hai switch chip. Bridge VLAN filtering xử lý qua CPU (không hardware offload); kiểm tra tải thực tế. Ether10 có PoE-out, RouterKit không thay đổi chế độ PoE.')
 function checkNet(tab,x,label){
  const n=subnet(x)
  if(!n){err(tab,label+' cần địa chỉ IP thiết bị kèm tiền tố /8 đến /30.');return}
  for(const [o,other] of networks)if(o.lo<=n.hi&&o.hi>=n.lo)err(tab,label+' trùng dải với '+other+'.')
  networks.push([n,label]);return n
 }
 function password(t,x,l,min=12,max=64){if(x.length<min||x.length>max||!/^[ -~]+$/.test(x))err(t,l+' cần '+min+'–'+max+' ký tự ASCII in được.')}
 if(!/^[\w.-]{1,63}$/.test(s.identity))err(0,'Tên thiết bị chỉ gồm chữ không dấu, số, dấu chấm, gạch ngang hoặc gạch dưới.')
 if(!zones.includes(s.zone))err(0,'Múi giờ không hợp lệ.')
 if(!is6(s)&&s.ntp&&(!list(s.ntp).length||list(s.ntp).some(x=>!domain(x))))err(0,'Hãy kiểm tra tên máy chủ NTP.')
 if(s.admin)password(0,s.admin,'Mật khẩu admin')
 else warn(0,'Chưa đặt mật khẩu admin trong file. Hãy đặt trực tiếp trên router trước khi nối WAN.')
 if(!ps.some(p=>active(s,p)==='lan'))err(0,'Giữ ít nhất một cổng LAN để truy cập quản trị.')
 for(const p of ps){
  const r=active(s,p)
  if(!['trunk','access','lan','off'].includes(s.roles[p].type))err(0,'Vai trò cổng không hợp lệ.')
  if(r==='access'&&!s.vlans.some(v=>v.id===s.roles[p].id))err(0,p+' chưa có VLAN access hợp lệ.')
  if(r==='trunk'&&!s.vlans.length)err(2,'Cần tạo VLAN để sử dụng cổng trunk.')
 }
 if(!Object.hasOwn(modes,s.mode)||!s.wans.length||s.wans.length>4||(s.mode==='single')!==(s.wans.length===1))err(1,'Kiểm tra chế độ và số lượng WAN (1–4).')
 if(!unique(s.wans.map(w=>w.type==='lte'?'lte1':w.port)))err(1,'Mỗi WAN phải sử dụng một cổng riêng.')
 s.wans.forEach((w,i)=>{
  const l='WAN '+(i+1)
  if(!ps.includes(w.port)||!['dhcp','pppoe','static','lte'].includes(w.type))err(1,l+' có cổng hoặc loại kết nối không hợp lệ.')
  if(w.tag&&!uint(w.tag,4094))err(1,l+' cần VLAN ID từ 1 đến 4094.')
  if(w.type==='pppoe'&&(!w.user.trim()||!w.password||!/^[ -~]+$/.test(w.user+w.password)))err(1,l+' cần tài khoản và mật khẩu PPPoE hợp lệ.')
  if(w.type==='static'){const n=checkNet(1,w.ip,l);if(!n?.has(w.gateway)||n.a===w.gateway)err(1,l+' cần gateway khác IP WAN, cùng mạng.')}
 })
 if(!unique(s.vlans.map(v=>v.id)))err(2,'VLAN ID bị trùng.')
 ;[s.lan,...s.vlans].forEach((v,i)=>{
  const l=i?'VLAN '+v.id:'LAN',n=checkNet(2,v.ip,l)
  if(i){
   if(!uint(v.id,4094,2)||!v.name.trim())err(2,'Nhập tên VLAN và ID từ 2 đến 4094.')
   if(!(s.wifi&&wifiNetworks(s).some(w=>w.vid===v.id))&&!ps.some(p=>active(s,p)==='trunk'||(active(s,p)==='access'&&s.roles[p].id===v.id)))err(0,l+' chưa có cổng trunk hoặc access.')
  }
  if(n&&v.dhcp&&(!n.has(v.start)||!n.has(v.end)||addr(v.start)>addr(v.end)||(addr(n.a)>=addr(v.start)&&addr(n.a)<=addr(v.end))))err(2,'Pool DHCP của '+l+' phải cùng subnet, đúng thứ tự và không chứa gateway.')
 })
 if(!list(s.dns).length||!list(s.dns).every(ip))err(3,'DNS cần ít nhất một địa chỉ IPv4.')
 if(!/^[1-9]\d{0,3}[mhd]$/.test(s.duration))err(3,'Thời gian thuê dạng 30m, 12h hoặc 1d.')
 if(!['off','cloudflare','google','quad9','nextdns'].includes(s.doh))err(3,'Nhà cung cấp DoH không hợp lệ.')
 if(s.doh!=='off')warn(3,'DoH cần chứng chỉ CA tin cậy và đồng hồ chính xác. Kiểm tra trên router trước khi bật.')
 if(s.leases.length&&!s.lan.dhcp)err(3,'Cần bật DHCP cho LAN để sử dụng IP cố định.')
 if(!unique(s.leases.map(v=>v.mac.toUpperCase()))||!unique(s.leases.map(v=>v.ip)))err(3,'IP hoặc địa chỉ MAC bị trùng.')
 if(s.leases.some(v=>!/^([\da-f]{2}:){5}[\da-f]{2}$/i.test(v.mac)||!hostIn(s,v.ip)))err(3,'Kiểm tra MAC và IP cố định trong LAN.')
 if(s.records.some(v=>!domain(v.name)||!ip(v.ip)))err(3,'Kiểm tra tên miền và địa chỉ DNS tĩnh.')
 if(!uint(s.winPort)||!uint(s.sshPort)||s.winPort===s.sshPort||[s.winPort,s.sshPort].includes('53'))err(4,'Cổng WinBox và SSH phải khác nhau, từ 1–65535 và khác 53.')
 if(!(is6(s)?['manual']:['block','off','secure']).includes(s.ipv6))err(4,'Hãy chọn chính sách IPv6.')
 if(s.wifi||s.caps){if(s.wifi&&!devices[s.model].wifi)err(5,'Model này không có Wi-Fi tích hợp.');if(!s.ssid.trim()||new TextEncoder().encode(s.ssid).length>32)err(5,'Tên Wi-Fi cần 1–32 byte.');password(5,s.wifiPass,'Mật khẩu Wi-Fi',8,63)}
 if(s.wg){
  const n=checkNet(6,s.wgIp,'WireGuard')
  if(!uint(s.wgPort)||s.wgPort==='53'||(s.l2tp&&['500','1701','4500'].includes(s.wgPort)))err(6,'Cổng WireGuard không hợp lệ hoặc trùng dịch vụ.')
  if(!s.peers.length)warn(6,'WireGuard chưa có peer. Thêm khóa công khai của thiết bị sau khi tạo tunnel.')
  if(!unique(s.peers.map(v=>v.ip))||!unique(s.peers.map(v=>v.key))||s.peers.some(v=>!n?.has(v.ip)||n.a===v.ip||!/^[A-Za-z0-9+/]{43}=$/.test(v.key)))err(6,'Kiểm tra khóa công khai và IP của từng peer WireGuard.')
 }
 if(s.l2tp){checkNet(6,s.l2addr+'/24','L2TP');password(6,s.psk,'Khóa IPsec');password(6,s.vpnPass,'Mật khẩu VPN');if(!s.vpnUser.trim())err(6,'Nhập tên người dùng VPN.')}
 if(!unique(s.forwards.map(v=>v.protocol+v.ext))||s.forwards.some(v=>!['tcp','udp'].includes(v.protocol)||!uint(v.ext)||!uint(v.int)||!hostIn(s,v.ip)||(v.source&&!ip(v.source))||(v.protocol==='udp'&&((s.wg&&v.ext===s.wgPort)||(s.l2tp&&['500','4500','1701'].includes(v.ext))))))err(7,'Kiểm tra cổng trùng, giao thức, IP nguồn và IP đích thuộc LAN.')
 if(s.forwards.some(v=>!v.source))warn(7,'Có dịch vụ được chuyển tiếp cho mọi IP nguồn trên WAN. Nên giới hạn IP nguồn.')
 if(!unique(s.queues.map(v=>v.target)))err(8,'Mỗi IP hoặc subnet chỉ nên có một hàng đợi.')
 if(s.queues.some(v=>!([s.lan,...s.vlans].some(n=>{const a=subnet(n.ip);return a&&((a.has(v.target)&&v.target!==a.a)||localRange(v.target,a))}))||!uint(v.up,100000)||!uint(v.down,100000)))err(8,'Queue cần IP máy trong LAN hoặc địa chỉ mạng CIDR đã khai báo và tốc độ nguyên dương.')
 if(s.hotspot){
  if(s.mode==='pcc'||!s.vlans.some(v=>v.id===s.hotId&&v.dhcp)||!s.hotUser.trim())err(8,'Hotspot cần VLAN có DHCP, tên đăng nhập và chế độ không dùng PCC.')
  password(8,s.hotPass,'Mật khẩu Hotspot')
  warn(8,is6(s)?'Kiểm tra gói Hotspot, trang đăng nhập và chứng chỉ trên thiết bị trước khi phục vụ khách.':'Kiểm tra device-mode, trang đăng nhập Hotspot và chứng chỉ trên thiết bị trước khi phục vụ khách.')
 }
 if((s.syslog&&!ip(s.syslog))||s.watch.some(v=>!ip(v.host)||!uint(v.interval,3600,5)))err(9,'Kiểm tra IP syslog, IP Netwatch và chu kỳ 5–3600 giây.')
 advancedChecks(s,err,warn,lan,networks)
 if(s.mode==='pcc'&&s.wans.some(w=>!uint(w.mbps,100000)))err(1,'Mỗi WAN cần tốc độ nguyên từ 1 đến 100.000 Mbps để tính PCC.')
 if(s.health&&s.wans.length>1){
  const targets=s.wans.flatMap((w,i)=>probeIPs(w,i))
  if(!unique(targets))err(1,'Mỗi địa chỉ kiểm tra Internet chỉ được dùng một lần.')
  if(targets.some(x=>!ip(x)||!isProbe(x)||networks.some(([n])=>addr(x)>=n.lo&&addr(x)<=n.hi)))err(1,'Dùng IP công cộng hợp lệ ngoài các dải đã cấu hình cho từng đích ping.')
  if(targets.some(x=>list(s.dns).includes(x)||s.tunnels.some(t=>t.host===x)))err(1,'Đích ping đã trùng DNS hoặc máy chủ VPN. Hãy chọn IP khác để tránh cố định đường đi của dịch vụ.')
  warn(1,'Đích kiểm tra được ghim theo từng WAN. Chọn máy chủ trả lời ICMP và không dùng làm DNS, VPN hay dịch vụ quan trọng.')
 }
 return {errors,warnings}
}
function legacyChecks(s,err,warn){
 if(is78(s)){
  if(s.bth)err(6,'RouterOS 7.8 chưa có Back To Home. Tắt tính năng này hoặc chọn đúng bản mới hơn.')
  warn(0,'RouterOS 7.8 không hỗ trợ dry-run. Khi dùng Wi-Fi AX cần gói wifiwave2, kiểm tra tên wifi1 và wifi2.')
 }
 if(!is6(s))return
 if(s.ntp&&(!list(s.ntp).length||list(s.ntp).length>2||list(s.ntp).some(x=>!ip(x))))err(0,'RouterOS 6: NTP chỉ nhận tối đa hai địa chỉ IPv4, hoặc để trống.')
 if(!s.ipv6Reviewed)err(4,'RouterOS 6: xác nhận đã kiểm tra/gia cố IPv6 hoặc tắt gói IPv6 trước khi nhập cấu hình IPv4.')
 if(s.backup&&s.rollback!=='0')err(0,'RouterOS 6 chỉ hỗ trợ sao lưu; tự khôi phục theo lịch chưa được nghiệm thu.')
 if(s.mode==='ecmp')err(1,'ECMP trên RouterOS 6 cần cơ chế nhiều gateway riêng; chọn PCC hoặc Failover trong hồ sơ này.')
 if(s.health)err(1,'Kiểm tra hai đích đệ quy hiện chỉ hỗ trợ RouterOS 7.')
 if(s.wans.some(w=>w.type==='lte'))err(1,'LTE chưa được hỗ trợ trong hồ sơ RouterOS 6.')
 if(s.wifi||s.caps||s.extraSSIDs.length)err(5,'WiFi/CAPsMAN trong RouterKit hiện chỉ sinh lệnh RouterOS 7. Thiết lập wireless v6 riêng.')
 if(s.wg||s.bth||s.peers.length||s.wgPrivate)err(6,'WireGuard và Back to Home cần RouterOS 7.')
 if(s.tunnels.length||s.vlans.some(v=>v.via))err(6,'VPN client định tuyến theo VLAN chưa được hỗ trợ trên RouterOS 6.')
 if(s.qos==='cake')err(8,'CAKE cần RouterOS 7; chọn giới hạn tổng hoặc Simple Queue.')
 if(s.botToken||s.chat)err(9,'Telegram qua Netwatch chưa được nghiệm thu trên RouterOS 6.')
 if(s.wans.length>1)warn(1,'RouterOS 6: nhiều WAN dùng gateway/phiên PPPoE, mỗi WAN IP/DHCP cần subnet và gateway riêng; không đo Internet đến đích ngoài. Thử từng đường trên thiết bị dự phòng.')
 warn(4,'RouterKit 6 chỉ sinh cấu hình IPv4, không sửa gói IPv6. Kiểm tra firewall IPv6 hoặc tắt package IPv6 trên router và xác minh trước khi nối WAN.')
 warn(0,'Hồ sơ RouterOS 6.49.x: thử trên thiết bị trống đúng phiên bản. Không có import dry-run hoặc tự phục hồi theo lịch trong hồ sơ này.')
}
function build(s){
 const {errors}=validate(s)
 if(errors.length)throw Error(errors[0].msg)
 const out=[],add=(...lines)=>out.push(...lines.map(line=>is78(s)?line.replace(/^\/interface wifi /,'/interface wifiwave2 '):line)),head=t=>add('','# '+t)
 const ps=names(s.model),ports=t=>ps.filter(p=>active(s,p)===t),lan=subnet(s.lan.ip),nets=[s.lan,...s.vlans],iface=i=>i?'vlan'+nets[i].id:'bridge-lan',multi=s.wans.length>1
 const paths=s.wans.map((w,i)=>w.type==='lte'?'lte1':w.type==='pppoe'?'pppoe'+(i+1):w.tag?'isp'+(i+1):w.port)
 add('# RouterKit | MikroTik '+devices[s.model].name+' | '+rosVersions[s.ros],'# Clean configuration only. Test in a lab before import. Disconnect WAN first.','# Do not share this file. It can contain credentials.')
 if(is6(s)){add('# IPv4 only: verify IPv6 package is disabled or independently protected before connecting WAN.');if(!s.backup)add('{ :if ([:pick [/system resource get version] 0 4] != "6.49") do={ :error "RouterKit: expected RouterOS 6.49.x. Stop." } }')}
 if(s.backup)add(...protection(s))
 head('System')
 add('/system identity set name='+q(s.identity),'/system clock set time-zone-name='+s.zone)
 if(s.admin)add('/user set [find where name="admin"] password='+q(s.admin))
 else add('# Set a strong admin password manually before connecting WAN.')
 add('/interface list add name=WAN','/interface list add name=LAN','/interface list add name=MGMT','/interface bridge add name=bridge-lan vlan-filtering=no')
 head('LAN ports')
 if(s.model==='RB3011')add('# RB3011: bridge VLAN filtering via CPU; no switch-chip VLAN offload.')
 for(const p of ps){
  const r=active(s,p)
  if(r==='wan'||r==='off')continue
  const options=r==='trunk'?' frame-types=admit-only-vlan-tagged':' pvid='+(r==='access'?s.roles[p].id:'1')+' frame-types=admit-only-untagged-and-priority-tagged'
  add('/interface bridge port add bridge=bridge-lan interface='+p+' ingress-filtering=yes'+(s.model==='RB3011'?' hw=no':'')+options)
 }
 add('/interface list member add list=MGMT interface=bridge-lan')
 const radios=wirelessCommands(s,add)
 head('LAN and VLAN addressing')
 nets.forEach((v,i)=>{
  if(i){
   const u=ports('access').filter(p=>s.roles[p].id===v.id)
   add('/interface vlan add name='+iface(i)+' interface=bridge-lan vlan-id='+v.id+' comment='+q(v.name),'/interface bridge vlan add bridge=bridge-lan vlan-ids='+v.id+' tagged='+['bridge-lan',...ports('trunk'),...radios.filter(r=>r.vid===v.id).map(r=>r.name)].join(',')+(u.length?' untagged='+u.join(','):''))
  }
  add('/interface list member add list=LAN interface='+iface(i),'/ip address add address='+v.ip+' interface='+iface(i))
 })
 add('/interface bridge set [find name=bridge-lan] vlan-filtering=yes')
 head('Management and firewall')
 serviceCommands(s,add,lan)
 if(is6(s))add('# IPv6 is not modified by RouterKit on RouterOS 6. Verify its package and firewall manually.')
 else if(s.ipv6==='off')add('/ipv6 settings set disable-ipv6=yes')
 else{
  add('/ipv6 settings set disable-ipv6=no','/ipv6 firewall filter add chain=input action=accept connection-state=established,related','/ipv6 firewall filter add chain=input action=accept in-interface=bridge-lan')
  if(s.ipv6==='secure')add('/ipv6 firewall filter add chain=input protocol=icmpv6 action=accept','/ipv6 firewall filter add chain=input in-interface-list=WAN src-address=fe80::/10 protocol=udp dst-port=546 action=accept','/ipv6 firewall filter add chain=forward action=accept connection-state=established,related','/ipv6 firewall filter add chain=forward action=drop connection-state=invalid','/ipv6 firewall filter add chain=forward in-interface=bridge-lan out-interface-list=WAN action=accept')
  add('/ipv6 firewall filter add chain=input action=drop','/ipv6 firewall filter add chain=forward action=drop')
 }
 const rule=(chain,params,action='accept')=>add('/ip firewall filter add chain='+chain+' action='+action+(params?' '+params:''))
 const input=p=>rule('input',p),forward=p=>rule('forward',p)
 if(s.wans.some(w=>w.type==='dhcp'))input('in-interface-list=WAN protocol=udp src-port=67 dst-port=68')
 input('connection-state=established,related,untracked')
 rule('input','connection-state=invalid','drop')
 if(s.strict){
  for(const block of ['0.0.0.0/8','127.0.0.0/8','224.0.0.0/4','240.0.0.0/4'])add('/ip firewall address-list add list=RK-BOGON address='+block)
  for(const chain of ['input','forward'])rule(chain,'in-interface-list=WAN src-address-list=RK-BOGON','drop')
 }
 if(s.guard)rule('input','in-interface-list=WAN protocol=tcp dst-port='+s.sshPort+','+s.winPort+' connection-state=new comment="Block WAN management"','drop')
 input('in-interface=bridge-lan src-address='+lan.cidr)

 input('in-interface-list=LAN protocol=udp dst-port=67')
 for(const proto of ['tcp','udp'])input('in-interface-list=LAN protocol='+proto+' dst-port=53')
 if(s.ping)input('in-interface-list=WAN protocol=icmp icmp-options=8:0 limit='+(s.strict?'2,4':'5,10')+':packet')
 if(s.wg)input('in-interface-list=WAN protocol=udp dst-port='+s.wgPort)
 if(s.l2tp){input('in-interface-list=WAN protocol=udp dst-port=500,4500');input('in-interface-list=WAN protocol=ipsec-esp');input('protocol=udp dst-port=1701 ipsec-policy=in,ipsec')}
 rule('input','','drop')
 if(canFast(s))rule('forward','connection-state=established,related'+(is6(s)?'':' hw-offload=yes'),'fasttrack-connection')
 forward('connection-state=established,related,untracked')
 rule('forward','connection-state=invalid','drop')
 if(s.force)for(const proto of ['udp','tcp'])rule('forward','in-interface-list=LAN protocol='+proto+' dst-port=853','drop')
 for(const v of s.vlans){
  if(!v.isolated){forward('in-interface=vlan'+v.id+' out-interface=bridge-lan');forward('in-interface=bridge-lan out-interface=vlan'+v.id)}
  if(v.via)rule('forward','in-interface=vlan'+v.id+' out-interface-list=WAN','drop')
 }
 forward('in-interface-list=LAN out-interface-list=WAN')
 if(s.forwards.length||s.upnp)forward('connection-nat-state=dstnat out-interface=bridge-lan')
 head('VPN')
 if(s.wg){
  add('/interface wireguard add name=wg-office listen-port='+s.wgPort+(s.wgPrivate?' private-key='+q(s.wgPrivate):''),'/ip address add address='+s.wgIp+' interface=wg-office')
  for(const p of s.peers)add('/interface wireguard peers add interface=wg-office public-key='+q(p.key)+' allowed-address='+p.ip+'/32')
  if(s.wgLan)forward('in-interface=wg-office out-interface=bridge-lan')
  forward('in-interface=wg-office out-interface-list=WAN')
 }
 if(s.l2tp){
  add('/interface list add name=L2TP-USERS','/ip pool add name=pool-l2tp ranges='+s.l2pool,'/ppp profile add name=profile-l2tp local-address='+s.l2addr+' remote-address=pool-l2tp interface-list=L2TP-USERS use-encryption=required','/ppp secret add service=l2tp profile=profile-l2tp name='+q(s.vpnUser)+' password='+q(s.vpnPass),'/interface l2tp-server server set default-profile=profile-l2tp use-ipsec=required ipsec-secret='+q(s.psk)+' authentication=mschap2 enabled=yes')
  forward('in-interface-list=L2TP-USERS out-interface=bridge-lan')
  forward('in-interface-list=L2TP-USERS out-interface-list=WAN')
 }
 vpnCommands(s,add,forward)
 rule('forward','comment="RK-FWD-DROP"','drop')
 head('DNS and DHCP')
 add('/ip dns set servers='+list(s.dns).join(',')+' allow-remote-requests=yes')
 for(const r of s.records)add('/ip dns static add name='+q(r.name)+' address='+r.ip)
 if(s.ntp){
  if(is6(s)){const [primary,secondary]=list(s.ntp);add('/system ntp client set enabled=yes primary-ntp='+primary+' secondary-ntp='+(secondary||'0.0.0.0'))}
  else{for(const server of list(s.ntp))add('/system ntp client servers add address='+q(server));add('/system ntp client set enabled=yes')}
 }
 if(s.doh!=='off')add('/ip dns set use-doh-server="https://'+({google:'dns.google/dns-query',cloudflare:'cloudflare-dns.com/dns-query',quad9:'dns.quad9.net/dns-query',nextdns:'dns.nextdns.io/'+s.nextId})[s.doh]+'" verify-doh-cert=yes')
 if(s.force)for(const proto of ['udp','tcp'])add('/ip firewall nat add chain=dstnat in-interface-list=LAN protocol='+proto+' dst-port=53 action=redirect to-ports=53')
 nets.forEach((v,i)=>{
  if(!v.dhcp)return
  const n=subnet(v.ip)
  add('/ip pool add name=pool'+i+' ranges='+v.start+'-'+v.end,'/ip dhcp-server add name=dhcp'+i+' interface='+iface(i)+' address-pool=pool'+i+' lease-time='+s.duration+' disabled=no','/ip dhcp-server network add address='+n.cidr+' gateway='+n.a+' dns-server='+n.a)
 })
 for(const r of s.leases)add('/ip dhcp-server lease add server=dhcp0 mac-address='+r.mac+' address='+r.ip+' comment='+q(r.name))
 head('WAN and routing')
 const tables=['main']
 if(multi)s.wans.forEach((w,i)=>{tables.push('to_wan'+(i+1));if(!is6(s))add('/routing table add name='+tables[i+1]+' fib')})
 s.wans.forEach((w,i)=>{
  let base=w.type==='lte'?'lte1':w.tag?'isp'+(i+1):w.port
  if(w.label&&w.type!=='lte')add('/interface set [find where name='+w.port+'] comment='+q(w.label))
  if(w.type==='lte')add('/interface lte apn add name=rk-apn apn='+q(w.apn)+' use-network-apn=no use-peer-dns=no add-default-route=no','/interface lte set [find where name=lte1] apn-profiles=rk-apn disabled=no')
  if(w.tag)add('/interface vlan add name='+base+' interface='+w.port+' vlan-id='+w.tag)
  if(w.type==='pppoe')add('/interface pppoe-client add name='+paths[i]+' interface='+base+' user='+q(w.user)+' password='+q(w.password)+' use-peer-dns=no add-default-route=no disabled=yes')
  add('/interface list member add list=WAN interface='+paths[i])
  const dist=j=>!j?(s.mode==='ecmp'?1:i+1):j===i+1?1:i+2
  if(is6(s))legacyWan(w,i,base,paths[i],tables,dist,add)
  else if(multi&&s.health)recursiveWan(s,w,i,paths[i],tables,dist,add)
  else if(is78(s)&&multi&&w.type==='dhcp'){
   const tag='RK-DHCP-'+(i+1)
   const routes=tables.map((t,j)=>'/ip route add dst-address=0.0.0.0/0 gateway=$rkGw routing-table='+t+' check-gateway=ping distance='+dist(j)+' comment='+tag)
   const script='/ip route remove [find where comment="'+tag+'"]; :if ($bound=1) do={ :local rkGw ($"gateway-address" . "%'+base+'"); '+routes.join('; ')+' }'
   add('/ip dhcp-client add interface='+base+' use-peer-dns=no add-default-route=no script='+q(script)+' disabled=yes')
  }
  else if(w.type==='dhcp')add('/ip dhcp-client add interface='+base+' use-peer-dns=no add-default-route=yes '+(multi?'default-route-tables='+tables.map((t,j)=>t+':'+dist(j)).join(',')+' check-gateway=ping':'default-route-distance=1')+' disabled=yes')
  else{
   if(w.type==='static')add('/ip address add address='+w.ip+' interface='+base)
   tables.forEach((t,j)=>add('/ip route add dst-address=0.0.0.0/0 gateway='+(w.type==='static'?w.gateway+(j?'@main':'')+' check-gateway=ping':paths[i])+' routing-table='+t+' distance='+dist(j)))
  }
 })
 if(multi){
  head('Return traffic and policy routing')
  const m=x=>add('/ip firewall mangle add '+x)
  for(const n of [...nets.map(v=>subnet(v.ip).cidr),...(s.wg?[subnet(s.wgIp).cidr]:[]),...(s.l2tp?[subnet(s.l2addr+'/24').cidr]:[]),...s.wans.filter(w=>w.type==='static').map(w=>subnet(w.ip).cidr)])add('/ip firewall address-list add list=RK-LOCAL address='+n)
  m('chain=prerouting in-interface-list=LAN dst-address-list=RK-LOCAL action=accept')
  if(s.force)for(const proto of ['tcp','udp'])m('chain=prerouting in-interface-list=LAN protocol='+proto+' dst-port=53 action=accept')
  const shares=pccShares(s.wans),total=shares.reduce((a,b)=>a+b,0)
  let slot=0
  paths.forEach((p,i)=>{
   const k=i+1
   m('chain=prerouting in-interface='+p+' connection-state=new connection-mark=no-mark action=mark-connection new-connection-mark=wan'+k+'_conn passthrough=yes')
   if(s.mode==='pcc')for(let x=0;x<shares[i];x++)m('chain=prerouting in-interface-list=LAN dst-address-type=!local connection-state=new connection-mark=no-mark per-connection-classifier=both-addresses-and-ports:'+total+'/'+(slot++)+' action=mark-connection new-connection-mark=wan'+k+'_conn passthrough=yes')
   m('chain=prerouting in-interface-list=LAN dst-address-type=!local connection-mark=wan'+k+'_conn action=mark-routing new-routing-mark=to_wan'+k+' passthrough=no')
   m('chain=output connection-mark=wan'+k+'_conn action=mark-routing new-routing-mark=to_wan'+k+' passthrough=no')
  })
 }
 head('NAT')
 if(s.masq)add('/ip firewall nat add chain=srcnat out-interface-list=WAN action=masquerade')
 for(const f of s.forwards){
  const dst=(f.name?' comment='+q(f.name):'')+' protocol='+f.protocol+' dst-port='+f.ext+' action=dst-nat to-addresses='+f.ip+' to-ports='+f.int
  add('/ip firewall nat add chain=dstnat in-interface-list=WAN'+(f.source?' src-address='+f.source:'')+dst)
  if(s.hairpin)add('/ip firewall nat add chain=dstnat in-interface=bridge-lan dst-address-type=local dst-address=!'+lan.cidr+dst)
 }
 if(s.hairpin&&s.forwards.length)add('/ip firewall nat add chain=srcnat src-address='+lan.cidr+' dst-address='+lan.cidr+' out-interface=bridge-lan connection-nat-state=dstnat action=masquerade')
 head('Queues and Hotspot')
 queueCommands(s,add,nets)
 if(s.hotspot){
  const idx=nets.findIndex(v=>v.id===s.hotId)
  add('/ip hotspot profile add name=guest-profile hotspot-address='+subnet(nets[idx].ip).a+' login-by=http-chap','/ip hotspot add name=guest-hotspot interface='+iface(idx)+' profile=guest-profile disabled=no','/ip hotspot user add server=guest-hotspot name='+q(s.hotUser)+' password='+q(s.hotPass))
 }
 head('Enable interfaces')
 s.wans.forEach((w,i)=>{if(w.type==='dhcp')add('/ip dhcp-client enable [find interface='+paths[i]+']');if(w.type==='pppoe')add('/interface pppoe-client enable [find name='+paths[i]+']')})
 for(const r of radios)add('/interface wifi enable [find name='+r.name+']')
 if(s.ddns||s.bth)add('/ip cloud set ddns-enabled=yes')
 if(s.bth){
  add('/ip cloud set back-to-home-vpn=enabled',
   ':delay 3s',
   '{ :local rkBth [/ip cloud get vpn-interface]; :if ([:len $rkBth] > 0) do={ /ip firewall filter add chain=forward in-interface=$rkBth out-interface=bridge-lan action=accept place-before=[find comment="RK-FWD-DROP"]; /ip firewall filter add chain=forward in-interface=$rkBth out-interface-list=WAN action=accept place-before=[find comment="RK-FWD-DROP"] } else={ :log warning "Check BTH interface before use" } }')
  for(const name of list(s.bthUsers))add('/ip cloud back-to-home-users add name='+q(name)+' allow-lan=yes')
 }
 if(s.upnp){add('/ip upnp interfaces add interface=bridge-lan type=internal','/ip upnp interfaces add interface='+paths[0]+' type=external','/ip upnp set enabled=yes allow-disable-external-interface=no')}
 if(s.weekly)add('/system scheduler add name=rk-weekly interval=7d start-date='+(is78(s)?'jan/07/2024':'2024-01-07')+' start-time=03:00:00 on-event='+q('/system backup save name=rk-weekly encryption=aes-sha256 password='+rkKey))
 if(s.syslog)add('/system logging action add name=rklog target=remote remote='+s.syslog,'/system logging add topics=warning action=rklog','/system logging add topics=error action=rklog')
 operationCommands(s,add,lan)
 if(s.backup&&+s.rollback)add('# Only after verification, manually run the next line without the leading #','# '+confirmCommand)
 return out.map(l=>l.replace(/(interfaces?=|bridge=|name=|tagged=)bridge-lan(?= |,|\]|$)(?=(?:[^"]*"[^"]*")*[^"]*$)/g,(_,a)=>a+s.bridge)).join('\n')+'\n'
}
// Projects are data only. Rebuild the allowlisted structure and omit credentials.
// Legacy defaults use routing-mark on marked routes; the main table has no mark.
function legacyWan(w,i,base,path,tables,dist,add){
 const mark=t=>t==='main'?'':' routing-mark='+t
 const route=(gateway,t,j,check,comment='')=>'/ip route add dst-address=0.0.0.0/0 gateway='+gateway+mark(t)+' distance='+dist(j)+(check?' check-gateway=ping':'')+(comment?' comment='+comment:'')
 if(w.type==='dhcp'){
  if(tables.length===1){add('/ip dhcp-client add interface='+base+' use-peer-dns=no add-default-route=yes default-route-distance=1 disabled=yes');return}
  // On lease change/loss remove only routes owned by this WAN, then rebuild them.
  const label='RK-DHCP-'+(i+1),commands=tables.map((t,j)=>route('$"gateway-address"',t,j,true,label))
  const script='/ip route remove [find where comment="'+label+'"]; :if ($bound=1) do={ '+commands.join('; ')+' }'
  add('/ip dhcp-client add interface='+base+' use-peer-dns=no add-default-route=no script='+q(script)+' disabled=yes')
 }else{
  if(w.type==='static')add('/ip address add address='+w.ip+' interface='+base)
  tables.forEach((t,j)=>add(route(w.type==='static'?w.gateway:path,t,j,w.type==='static')))
 }
}
function restore(data){
 if(!['routerkit-1','routerkit-2','routerkit-3'].includes(data?.format)||!Object.hasOwn(devices,data.project?.model))throw Error('Chọn đúng dự án JSON của RouterKit.')
 function safe(example,v,key){
  if(v===undefined)v=example
  if(Array.isArray(example)){
   if(!Array.isArray(v)||v.length>200)throw Error('Danh sách không hợp lệ hoặc vượt quá 200 dòng.')
   return v.map(a=>safe(samples[key],a,''))
  }
  if(typeof example==='object')return Object.fromEntries(Object.entries(example).map(([k,t])=>[k,safe(t,v?.[k],k)]))
  if(typeof v!==typeof example||typeof v==='string'&&(v.length>512||/[\x00-\x1f\x7f]/.test(v)))throw Error('Dữ liệu dự án không hợp lệ.')
  return v
 }
 const ros=data.project.ros===undefined?'7':data.project.ros
 if(!supportedModel(data.project.model,ros))throw Error('Model hoặc phiên bản RouterOS trong dự án không được hỗ trợ.')
 const s=clean(safe(defaults(data.project.model,ros),data.project,''))
 if(names(s.model).some(p=>!['trunk','access','lan','off'].includes(s.roles[p].type)))throw Error('Vai trò cổng không được hỗ trợ.')
 if(!Object.hasOwn(modes,s.mode)||!s.wans.length||s.wans.length>4)throw Error('Dự án cần 1–4 WAN.')
 if(data.format==='routerkit-1')s.rollback='0'
 return s
}
function parseRsc(text,model,ros='7'){
 const hint=text.match(/^#\s*model\s*=\s*([^\s]+)/mi)?.[1]
 const detected=Object.keys(devices).find(k=>hint&&(devices[k].name.includes(hint)||hint.startsWith(k))||text.startsWith('# RouterKit | MikroTik '+devices[k].name+' |'))
 const version=/^#.*?\bRouterOS\s+7\.8(?:\.|\b)/mi.test(text)?'7.8':text.match(/^#.*?\bRouterOS\s+([67])(?:\.|\b)/mi)?.[1]||ros
 if(detected&&!supportedModel(detected,version))throw Error('Model trong file không tương thích phiên bản RouterOS đã nhận diện.')
 const chosen=detected||(supportedModel(model,version)?model:version==='6'?'RB760iGS':'RB5009')
 const s=defaults(chosen,version),ps=names(s.model),found=new Set(),ws=[],ips=[],bridges=[],pools=Object.create(null),servers=[],items=[]
 if(detected)found.add('model '+detected)
 if(text.match(/^#.*?\bRouterOS\s+([67])(?:\.|\b)/mi))found.add('RouterOS '+version)
 const own=text.startsWith('# RouterKit |')
 let path=''
 for(const raw of text.replace(/\\\r?\n\s*/g,'').split(/\r?\n/)){
  let line=raw.trim()
  if(!line||line.startsWith('#')||line.replace(/"(?:[^"\\]|\\.)*"/g,'').includes(';'))continue
  if(line.startsWith('/')){
   const match=line.match(/^(\/[^=]+?)\s+(add|set)\s+(.*)$/)
   if(!match){path=line;continue}
   path=match[1];line=match[2]+' '+match[3]
  }
  if(!/^(add|set) /.test(line))continue
  const x=Object.fromEntries([...line.matchAll(/(?:^|\s)([\w-]+)=("(?:[^"\\]|\\.)*"|[^\s"]+)/g)].map(m=>[m[1],m[2].replace(/^"|"$/g,'')]))
  items.push({path,x})
  if(x.disabled==='yes'&&!((path==='/ip dhcp-client'||path==='/interface pppoe-client')&&own))continue
  if(path==='/system identity'&&x.name){s.identity=x.name;found.add('tên thiết bị')}
  if(path==='/system clock'&&zones.includes(x['time-zone-name'])){s.zone=x['time-zone-name'];found.add('múi giờ')}
  if(path==='/ip dns'&&x.servers){s.dns=x.servers;found.add('DNS')}
  if(path==='/interface bridge'&&x.name)bridges.push(x.name)
  if(path==='/ip address'&&x.address)ips.push(x)
  if(path==='/ip pool'&&x.name&&x.ranges)pools[x.name]=x.ranges
  if(path==='/ip dhcp-server')servers.push(x)
  if(['/ip dhcp-client','/interface pppoe-client'].includes(path)&&ps.includes(x.interface)&&!ws.some(w=>w.port===x.interface)&&ws.length<4)ws.push({...wan(x.interface,path==='/ip dhcp-client'?'dhcp':'pppoe'),user:x.user||''})
  if(path==='/ip dhcp-server lease'&&x.address&&x['mac-address']&&s.leases.length<200){s.leases.push({ip:x.address,mac:x['mac-address'],name:x.comment||''});found.add('IP cố định')}
 }
 const l=ips.find(a=>bridges.includes(a.interface))
 if(l){
  s.lan=net(l.address);found.add('LAN')
  const server=servers.find(v=>v.interface===l.interface),range=server&&pools[server['address-pool']]
  s.lan.dhcp=!!server
  if(typeof range==='string'&&/^[\d.]+-[\d.]+$/.test(range)){[s.lan.start,s.lan.end]=range.split('-');found.add('pool DHCP')}
 }
 if(ws.length){s.wans=ws;s.mode=ws.length>1?'fail':'single';found.add('WAN')}
 const skipped=moreImport(s,items,ps,bridges,ips,pools,servers,found,own)
 if(!found.size)throw Error('Không nhận diện được mục hỗ trợ trong file .rsc.')
 return {state:restore({format:'routerkit-2',project:s}),found:[...found],skipped}
}

// Backup passwords exist only for the current page and in exported scripts.
const rkKey=Array.from(crypto.getRandomValues(new Uint8Array(20)),n=>n.toString(16).padStart(2,'0')).join('')
const backupName='rk-before-'+Array.from(crypto.getRandomValues(new Uint8Array(5)),n=>n.toString(16).padStart(2,'0')).join('')
const confirmCommand='/system scheduler remove [find where name="rk-restore"]'
function protection(s){
 if(!s.backup)return []
 if(!uint(s.rollback,120,0))throw Error('Thời gian phải từ 0 đến 120 phút.')
 if(is6(s)&&s.rollback!=='0')throw Error('RouterOS 6 chỉ hỗ trợ sao lưu, chưa hỗ trợ lịch tự phục hồi.')
 const locate=':local rkFile "'+backupName+'"; :if ([:len [/file find where name="flash"]] > 0) do={ :set rkFile ("flash/" . $rkFile) }'
 const job=[
  '# Backup and optional delayed restore. Keep the backup key private.',
  '{',
  '  :if ([:len [/system scheduler find where name="rk-restore"]] > 0) do={ :error "Existing rk-restore job. Stop." }',
  '  '+locate,
  '  :local rkBackup ($rkFile . ".backup")',
  '  :if ([:len [/file find where name=$rkBackup]] > 0) do={ :error "Backup already exists. Stop." }',
  '  /system backup save name=$rkFile encryption=aes-sha256 password="'+rkKey+'"',
  '  :delay 2s',
  '  :if ([:len [/file find where name=$rkBackup]] != 1) do={ :error "Backup missing. Stop." }',
  '  :if ([/file get [find where name=$rkBackup] size] < 1) do={ :error "Empty backup. Stop." }',
  '  /export file=$rkFile'
 ]
 if(+s.rollback)job.push(
  ...(is78(s)?[]:['  :if ([/system device-mode get scheduler] != true) do={ :error "Scheduler unavailable. Stop." }']),
  '  /system scheduler add name="rk-restore" interval=30s start-time=startup policy=read,write,policy,test,password,sensitive,reboot,ftp on-event={',
  '    :local rkId [/system scheduler find where name="rk-restore"]',
  '    :if ([:len $rkId] = 1) do={',
  '      :if ([/system scheduler get $rkId run-count] > '+(2*Number(s.rollback))+') do={',
  '        '+locate.replaceAll('rkFile','rkPath'),
  '        :local rkSaved ($rkPath . ".backup")',
  '        /system scheduler disable $rkId',
  '        :log warning "RouterKit: confirmation missing. Loading previous backup."',
  '        :do { /system backup load name=$rkSaved password="'+rkKey+'" } on-error={ :log error "RouterKit: restore failed. Manual recovery required." }',
  '      }',
  '    }',
  '  }',
  '  :if ([:len [/system scheduler find where name="rk-restore" and disabled=no]] != 1) do={ :error "Restore guard missing. Stop." }',
  '  :log warning "RouterKit: check management and WAN, then remove rk-restore"'
 )
 return [...(is6(s)?['{ :if ([:pick [/system resource get version] 0 4] != "6.49") do={ :error "RouterKit: expected RouterOS 6.49.x. Stop." } }']:[]),...job,'}']
}
const wifiNetworks=s=>s.wifi||s.caps?[s,...s.extraSSIDs]:[]
const wgKey=x=>/^[A-Za-z0-9+/]{43}=$/.test(x)
function localRange(x,n){
 const [a,p,...tail]=x.split('/')
 if(tail.length||!n||!ip(a)||!uint(p,32,+n.p))return false
 const size=2**(32-p)
 return addr(a)%size===0&&addr(a)>=n.lo&&addr(a)+size-1<=n.hi
}
function advancedChecks(s,err,warn,lan,networks){
 if(s.backup&&!uint(s.rollback,120,0))err(0,'Thời gian khôi phục từ 0 đến 120 phút. Đặt 0 để tắt.')
 if(!/^[A-Za-z][A-Za-z0-9_-]{0,30}$/.test(s.bridge)||/^(ether|sfp|vlan|pppoe|isp|wifi|rk-|wg-|lte|all$|none$)/i.test(s.bridge))err(2,'Đặt tên bridge không trùng cổng, bắt đầu bằng chữ, tối đa 31 ký tự.')
 if(s.wans.some(w=>w.type==='lte')){
  warn(1,'Cần modem có interface lte1 và hỗ trợ APN. Kiểm tra modem trước khi chạy.')
  if(s.wans.some(w=>w.type==='lte'&&(!/^[\w.-]{1,100}$/.test(w.apn)||w.tag)))err(1,'LTE cần APN hợp lệ và không dùng VLAN nhà mạng.')
 }
 if(s.mode==='ecmp'&&!s.health&&s.wans.some(w=>w.type==='dhcp'))warn(1,'Xác minh các tuyến DHCP động đều hoạt động và có cờ ECMP trên đúng bản RouterOS.')
 for(const v of s.vlans)if(v.via&&!s.tunnels.some(t=>t.name===v.via))err(2,'VLAN '+v.id+' chưa có VPN client tương ứng.')
 if(s.doh==='nextdns'&&!/^[0-9a-f]{6}$/i.test(s.nextId))err(3,'Nhập ID cấu hình NextDNS gồm 6 ký tự hex.')
 if([s.winFrom,s.sshFrom,s.snmp?s.snmpFrom:''].some(x=>x&&!localRange(x,lan)))err(4,'CIDR quản trị và SNMP phải nằm trong LAN chính, ví dụ IP máy quản trị kèm /32.')
 if([s.telnet,s.ftp,s.www,s.api].some(Boolean))warn(4,'Đã chọn dịch vụ quản trị không mã hóa. Chỉ sử dụng trong LAN tin cậy.')
 if(s.upnp)warn(4,'UPnP cho phép ứng dụng trong LAN tự mở cổng trên WAN 1.')
 if([['telnet',23],['ftp',21],['www',80],['api',8728],['apiSSL',8729]].some(([k,n])=>s[k]&&[+s.winPort,+s.sshPort].includes(n)))err(4,'Cổng quản trị trùng với dịch vụ đang mở.')
 if(s.wifi||s.caps){
  if(!/^[a-zA-Z ()'-]{2,45}$/.test(s.country))err(5,'Kiểm tra tên quốc gia trong RouterOS WiFi.')
  const ws=wifiNetworks(s)
  if(ws.length>8||!unique(ws.map(w=>w.ssid)))err(5,'Tối đa 8 tên SSID riêng biệt.')
  for(const w of ws){
   if(!['both','2','5'].includes(w.band)||!w.ssid.trim()||new TextEncoder().encode(w.ssid).length>32||!/^[ -~]{8,63}$/.test(w.wifiPass))err(5,'Mỗi SSID cần băng tần, tên tối đa 32 byte và mật khẩu từ 8–63 ký tự ASCII.')
   if(w.vid&&!s.vlans.some(v=>v.id===w.vid))err(5,'VLAN của SSID không tồn tại.')
   if(w.guest&&!s.vlans.some(v=>v.id===w.vid&&v.isolated))warn(5,'Cô lập client trên cùng radio chưa tách mạng khách khỏi LAN. Nên chọn VLAN cô lập.')
  }
  if(s.caps)warn(5,'Cần CAP dùng WiFi tương thích và cấu hình bridge, đường trunk ở AP. Kiểm tra VLAN trên CAP trước khi cấp cho khách.')
 }
 if(s.wg&&s.wgPrivate&&!wgKey(s.wgPrivate))err(6,'Khóa riêng WireGuard phải là khóa Base64 hợp lệ.')
 if(s.l2tp){
  const n=subnet(s.l2addr+'/24'),[a,b,...r]=s.l2pool.split('-')
  if(!n||r.length||!n.has(a)||!n.has(b)||addr(a)>addr(b)||(addr(n.a)>=addr(a)&&addr(n.a)<=addr(b)))err(6,'Pool L2TP phải nằm cùng /24, đúng thứ tự và không chứa IP router.')
 }
 if(s.bth){
  if(['RB760iGS','RB750Gr3'].includes(s.model))err(6,'Back to Home cần CPU ARM, ARM64 hoặc TILE. Model này dùng MMIPS.')
  if(!unique(list(s.bthUsers))||list(s.bthUsers).some(n=>!/^[\w.-]{1,32}$/.test(n)))err(6,'Tên người dùng Back to Home cần khác nhau, dùng chữ không dấu, số, chấm hoặc gạch.')
  warn(6,'Back to Home bật Cloud DDNS và tạo kết nối từ xa. Kiểm tra trạng thái, firewall và từng người dùng trên router.')
 }
 if(!unique(s.tunnels.map(t=>t.name)))err(6,'Mỗi kết nối VPN cần một tên khác nhau.')
 s.tunnels.forEach(t=>{
  if(!/^[a-z][\w-]{0,19}$/i.test(t.name)||!domain(t.host)||!['wg','l2tp'].includes(t.type))err(6,'Nhập tên VPN không dấu và địa chỉ máy chủ.')
  if(t.type==='wg'){
   const [a,p,...r]=t.ip.split('/')
   if(!uint(t.port)||!ip(a)||!uint(p,32,8)||r.length||!wgKey(t.privateKey)||!wgKey(t.key))err(6,'VPN WireGuard cần cổng, IP/CIDR, khóa riêng và khóa công khai của máy chủ.')
   else{
    const size=2**(32-Number(p)),lo=Math.floor(addr(a)/size)*size,hi=lo+size-1
    if(networks.some(([n])=>lo<=n.hi&&hi>=n.lo))err(6,'Dải tunnel '+t.name+' chồng lên mạng đã có.')
    networks.push([{lo,hi},t.name])
   }
  }else{
   if(!t.user||!t.password)err(6,'Điền tài khoản và mật khẩu L2TP client.')
   if(!t.psk)warn(6,'L2TP client chưa bật IPsec. Không nên dùng đường truyền này cho dữ liệu nhạy cảm.')
  }
  if(!s.vlans.some(v=>v.via===t.name))warn(6,'VPN '+t.name+' chưa gắn với VLAN nào.')
 })
 if(s.qos!=='off'&&s.queues.some(v=>+v.up>+s.qUp||+v.down>+s.qDown))err(8,'Giới hạn riêng không được vượt giới hạn tổng.')
 if(!['off','cake','limit'].includes(s.qos)||s.qos!=='off'&&(!uint(s.qUp,100000)||!uint(s.qDown,100000)))err(8,'Tốc độ tổng cần là số Mbps nguyên dương.')
 if(s.hotspot&&s.vlans.some(v=>v.id===s.hotId&&v.via))err(8,'Hotspot cần đường ra Internet chính, không dùng bảng định tuyến VPN.')
 if(s.snmp&&!/^[a-zA-Z0-9_@.-]{12,64}$/.test(s.community))err(9,'SNMP cần community 12–64 ký tự gồm chữ, số, @, chấm, gạch ngang hoặc gạch dưới.')
 if(s.botToken||s.chat){
  if(!/^\d{5,16}:[\w-]{20,100}$/.test(s.botToken)||! /^-?\d{1,20}$/.test(s.chat)||!s.watch.length)err(9,'Telegram cần bot token, Chat ID và ít nhất một máy Netwatch.')
  warn(9,'Router sẽ gửi tên và trạng thái máy đến Telegram qua HTTPS. Token có trong script và cấu hình Netwatch.')
 }
 if(s.watch.some(w=>w.name&&!/^[\w.-]{1,48}$/.test(w.name)))err(9,'Tên Netwatch dùng chữ không dấu, số, dấu chấm hoặc gạch.')
}
function serviceCommands(s,add,lan){
 for(const service of ['telnet','ftp','www','www-ssl','api','api-ssl']){
  const on=s[service==='api-ssl'?'apiSSL':service]
  add('/ip service set '+service+(on?' disabled=no address='+lan.cidr:' disabled=yes'))
 }
 add('/ip service set winbox disabled=no port='+s.winPort+' address='+(s.winFrom||lan.cidr),'/ip service set ssh disabled='+(s.ssh?'no':'yes')+' port='+s.sshPort+' address='+(s.sshFrom||lan.cidr),'/tool mac-server set allowed-interface-list='+(s.mac?'MGMT':'none'),'/tool mac-server mac-winbox set allowed-interface-list='+(s.mac?'MGMT':'none'),'/ip neighbor discovery-settings set discover-interface-list='+(s.discovery?'MGMT':'none'),'/tool bandwidth-server set enabled='+(s.btest?'yes':'no')+' authenticate=yes')
}
function wirelessCommands(s,add){
 const radios=[],ws=wifiNetworks(s)
 if(!ws.length)return radios
 ws.forEach((w,i)=>{
  add('/interface wifi configuration add name=rk-ssid'+i+' mode=ap country='+q(s.country)+' ssid='+q(w.ssid)+' security.authentication-types=wpa2-psk,wpa3-psk security.passphrase='+q(w.wifiPass)+' datapath.client-isolation='+(w.guest?'yes':'no')+(w.vid?' datapath.vlan-id='+w.vid:''))
 })
 if(s.caps)add('/interface wifi capsman set enabled=yes interfaces=bridge-lan')
 for(const [radio,band] of [['wifi1','5'],['wifi2','2']]){
  const profiles=[]
  ws.forEach((w,i)=>{
   if(w.band!=='both'&&w.band!==band)return
   const name=profiles.length?'rk-'+radio+'-'+i:radio
   if(s.wifi){
    if(name===radio)add('/interface wifi set [find default-name='+radio+'] configuration=rk-ssid'+i+' disabled=yes')
    else add('/interface wifi add name='+name+' master-interface='+radio+' configuration=rk-ssid'+i+' disabled=yes')
    add('/interface bridge port add bridge=bridge-lan interface='+name+(w.vid?' ingress-filtering=yes frame-types=admit-only-vlan-tagged':' pvid=1 frame-types=admit-only-untagged-and-priority-tagged'))
    radios.push({name,vid:w.vid})
   }
   profiles.push('rk-ssid'+i)
  })
  if(s.caps&&profiles.length)add('/interface wifi provisioning add action=create-dynamic-enabled supported-bands='+(band==='5'?'5ghz-ax':'2ghz-ax')+' master-configuration='+profiles[0]+(profiles.length>1?' slave-configurations='+profiles.slice(1).join(','):''))
 }
 return radios
}
function vpnCommands(s,add,forward){
 s.tunnels.forEach(t=>{
  const n='rk-tun-'+t.name,table='via-'+t.name
  if(t.type==='wg'){
   add('/interface wireguard add name='+n+' private-key='+q(t.privateKey),
    '/ip address add interface='+n+' address='+t.ip,
    '/interface wireguard peers add interface='+n+' public-key='+q(t.key)+' endpoint-address='+q(t.host)+' endpoint-port='+t.port+' allowed-address=0.0.0.0/0 persistent-keepalive=25s')
  }else add('/interface l2tp-client add name='+n+' connect-to='+q(t.host)+' user='+q(t.user)+' password='+q(t.password)+(t.psk?' use-ipsec=yes ipsec-secret='+q(t.psk):' use-ipsec=no')+' add-default-route=no use-peer-dns=no disabled=no')
  add('/routing table add fib name='+table,'/ip route add gateway='+n+' dst-address=0.0.0.0/0 routing-table='+table,'/ip firewall nat add chain=srcnat out-interface='+n+' action=masquerade')
  for(const v of s.vlans.filter(v=>v.via===t.name)){
   const dev='vlan'+v.id
   if(!v.isolated)add('/routing rule add interface='+dev+' dst-address='+subnet(s.lan.ip).cidr+' action=lookup-only-in-table table=main')
   add('/ip firewall mangle add chain=prerouting in-interface='+dev+' action=accept',
    '/routing rule add interface='+dev+' action=lookup-only-in-table table='+table)
   forward('in-interface='+dev+' out-interface='+n)
  }
 })
}
function queueCommands(s,add,nets){
 const all=s.qos!=='off',cake=s.qos==='cake'
 if(cake)for(const [d,rate] of [['up',s.qUp],['down',s.qDown]])add('/queue type add name=rk-'+d+' kind=cake cake-bandwidth='+rate+'M cake-nat=yes')
 if(all)add('/queue simple add name=rk-total target='+nets.map(n=>subnet(n.ip).cidr).join(',')+' max-limit='+s.qUp+'M/'+s.qDown+'M'+(cake?' queue=rk-up/rk-down':''))
 for(const [i,v] of s.queues.entries())add('/queue simple add name=limit'+(i+1)+(v.name?' comment='+q(v.name):'')+' target='+v.target+(ip(v.target)?'/32':'')+' max-limit='+v.up+'M/'+v.down+'M'+(all?' parent=rk-total':'')+(cake?' queue=rk-up/rk-down':''))
}
function operationCommands(s,add,lan){
 if(s.snmp)add('/snmp community set [find name="public"] read-access=no write-access=no','/snmp community add name='+q(s.community)+' addresses='+(s.snmpFrom||lan.cidr)+' read-access=yes write-access=no','/snmp set enabled=yes')
 for(const w of s.watch){
  const label=w.name||w.host
  function action(state){
   const note=label+' '+state
   const log=':log '+(state==='UP'?'info':'warning')+' '+q(note)
   if(!s.botToken)return q(log)
   return q(log+'; /tool fetch url='+q('https://api.telegram.org/bot'+s.botToken+'/sendMessage')+' http-method=post check-certificate=yes keep-result=no http-data='+q('chat_id='+s.chat+'&text='+encodeURIComponent(note)))
  }
  add('/tool netwatch add host='+w.host+' comment='+q(label)+' interval='+w.interval+'s'+(is6(s)?'':' type=simple')+' up-script='+action('UP')+' down-script='+action('DOWN'))
 }
}
function moreImport(s,items,ps,bridges,ips,pools,servers,found,own){
 const skipped=new Set()
 const read=p=>items.filter(r=>r.path===p&&r.x.disabled!=='yes').map(r=>r.x)
 const br=bridges.find(b=>ips.some(a=>a.interface===b))||bridges[0]
 if(br)s.bridge=br
 const members=read('/interface bridge port').filter(v=>v.bridge===br)
 if(members.length){
  for(const p of ps)s.roles[p].type='off'
  for(const m of members){
   const p=m.interface
   if(!ps.includes(p)){skipped.add('cổng '+(p||'?'));continue}
   const tag=m.pvid||'1'
   if(tag!=='1')s.roles[p]={type:'access',id:tag}
   else s.roles[p].type=m['frame-types']==='admit-only-vlan-tagged'?'trunk':'lan'
  }
  found.add('cổng bridge')
 }
 const trunks=read('/interface bridge vlan').filter(x=>x.bridge===br)
 for(const t of trunks){
  for(const p of list(t.tagged||''))if(ps.includes(p))s.roles[p].type='trunk'
  for(const p of list(t.untagged||''))if(ps.includes(p)&&uint(t['vlan-ids'],4094,2))s.roles[p]={type:'access',id:t['vlan-ids']}
 }
 if(trunks.length)skipped.add('cần đối chiếu từng VLAN trên trunk')
 const tags=read('/interface vlan')
 for(const t of tags.filter(t=>t.interface===br)){
  const id=t['vlan-id'],ip=ips.find(a=>a.interface===t.name)
  if(!ip||!uint(id,4094,2)){skipped.add('VLAN thiếu IP/ID');continue}
  const server=servers.find(x=>x.interface===t.name),range=server&&pools[server['address-pool']]
  const v={...vlan(id),...net(ip.address),name:t.comment||t.name,dhcp:!!server}
  if(range&&/^[\d.]+-[\d.]+$/.test(range))[v.start,v.end]=range.split('-')
  s.vlans.push(v);found.add('VLAN')
 }
 const lease=servers.find(x=>x.interface===br)?.['lease-time']
 if(lease&&/^[1-9]\d*[mhd]$/.test(lease))s.duration=lease
 let links=found.has('WAN')?s.wans:[]
 for(const {path,x} of items){
  if(!['/interface pppoe-client','/ip dhcp-client'].includes(path)||x.disabled==='yes'&&!own)continue
  const t=tags.find(t=>t.name===x.interface&&ps.includes(t.interface))
  if(t&&links.length<4)links.push({...wan(t.interface,path==='/ip dhcp-client'?'dhcp':'pppoe'),tag:t['vlan-id'],user:x.user||''})
 }
 for(const a of ips.filter(a=>ps.includes(a.interface))){
  const route=read('/ip route').find(r=>(!r['dst-address']||r['dst-address']==='0.0.0.0/0')&&subnet(a.address)?.has(r.gateway||''))
  if(route&&links.length<4&&!links.some(v=>v.port===a.interface))links.push({...wan(a.interface,'static'),ip:a.address,gateway:route.gateway})
 }
 if(links.length){s.wans=links;s.mode=links.length>1?'fail':'single';found.add('WAN')}
 for(const r of read('/ip firewall nat')){
  if(r.chain==='dstnat'&&r.action==='dst-nat'&&Object.keys(r).every(k=>['chain','action','protocol','src-address','in-interface-list','dst-port','to-addresses','to-ports','comment','disabled'].includes(k))&&['tcp','udp'].includes(r.protocol)&&uint(r['dst-port'])&&ip(r['to-addresses']||'')&&(!r['src-address']||ip(r['src-address']))&&!Object.keys(r).some(k=>/address-list|dst-address|^time|src-port|packet-mark/.test(k))){
   if(r['in-interface']||r['in-interface-list']&&r['in-interface-list']!=='WAN'){skipped.add('NAT giới hạn theo cổng');continue}
   s.forwards.push({name:r.comment||'',protocol:r.protocol,ext:r['dst-port'],int:r['to-ports']||r['dst-port'],ip:r['to-addresses'],source:r['src-address']||''});found.add('chuyển tiếp cổng')
  }else skipped.add('quy tắc NAT khác')
 }
 for(const r of read('/queue simple')){
  const rate=r['max-limit']?.match(/^(\d+)M\/(\d+)M$/)
  if(!rate||!r.target||r.target.includes(',')){skipped.add('queue phức tạp');continue}
  s.queues.push({target:r.target.replace(/\/32$/,''),up:rate[1],down:rate[2],name:r.comment||r.name||''});found.add('Simple Queue')
 }
 for(const r of read('/ip dns static'))if(r.name&&r.address){s.records.push({name:r.name,ip:r.address});found.add('DNS tĩnh')}
 const handled=['/system identity','/system clock','/ip dns','/ip dns static','/ip dhcp-client','/interface pppoe-client','/ip address','/ip pool','/ip dhcp-server','/ip dhcp-server lease','/interface bridge','/interface bridge port','/interface bridge vlan','/interface vlan','/ip firewall nat','/queue simple']
 for(const r of items)if(!handled.includes(r.path))skipped.add(r.path.slice(0,60))
 return [...skipped].slice(0,20)
}

const probeDefaults=[['9.9.9.9','208.67.222.222'],['8.8.4.4','1.0.0.1'],['149.112.112.112','208.67.220.220'],['94.140.14.14','76.76.2.0']]
const probeIPs=(w,i)=>[w.probeA||probeDefaults[i]?.[0],w.probeB||probeDefaults[i]?.[1]]
function isProbe(x){
 return !/^(10\.|172\.(1[6-9]|2\d|3[01])\.|192\.(168\.|0\.2\.)|169\.254\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.|198\.(1[89]\.|51\.100\.)|203\.0\.113\.)/.test(x)
}
function pccShares(wans){
 const rates=wans.map(w=>uint(w.mbps,100000)?Number(w.mbps):1)
 const gcd=(a,b)=>b?gcd(b,a%b):a
 const common=rates.reduce(gcd)
 const scale=rates.reduce((a,b)=>a+b,0)
 if(scale/common<=32)return rates.map(x=>x/common)
 const weights=rates.map(()=>1)
 for(let x=rates.length;x<32;x++){
  const gap=rates.map((r,i)=>32*r/scale-weights[i])
  weights[gap.indexOf(Math.max(...gap))]++
 }
 const d=weights.reduce(gcd)
 return weights.map(x=>x/d)
}
function recursiveWan(s,w,i,path,tables,dist,add){
 const probes=probeIPs(w,i),label='RK-PROBE-'+(i+1)
 if(w.type==='static')add('/ip address add address='+w.ip+' interface='+path)
 const direct=(a,g)=>'/ip route add dst-address='+a+'/32 scope=10 target-scope=10 gateway='+g+' comment='+label
 if(w.type==='dhcp'){
  const script='/ip route remove [find where comment="'+label+'"]; :if ($bound=1) do={ :local rkGw ($"gateway-address" . "%'+path+'"); '+probes.map(a=>direct(a,'$rkGw')).join('; ')+' }'
  add('/ip dhcp-client add interface='+path+' use-peer-dns=no add-default-route=no script='+q(script)+' disabled=yes')
 }else for(const a of probes)add(direct(a,w.type==='static'?w.gateway+'%'+path:path))
 for(const a of probes){
  add('/ip route add blackhole dst-address='+a+'/32 distance=254 scope=30 comment=RK-PIN-'+(i+1))
  tables.forEach((t,j)=>add('/ip route add dst-address=0.0.0.0/0 gateway='+a+(j?'@main':'')+' check-gateway=ping target-scope=11 routing-table='+t+' distance='+dist(j)+' comment=RK-WAN-'+(i+1)))
 }
}
