'use strict'
;(function(root,factory){
 const api=factory()
 if(typeof module==='object')module.exports=api
 else root.DrayAdvanced=api
})(globalThis,function(){
 const profiles={
  '2915':{lan:4,ports:[1,2,3],wan:2,natWan:2,nat:10,sets:12,rules:7,vpn:32},
  '2926':{lan:8,ports:[1,2,3,4],wan:2,natWan:2,nat:10,sets:12,rules:7,vpn:32,legacy2926:true,natAlias:8},
  '2928be':{lan:8,ports:[6,7,8],wan:2,natWan:2,nat:10,sets:12,rules:7,vpn:50,modern:true,rate:[1000000,10000000]},
  '2136ax':{lan:8,ports:[2,3,4],wan:2,natWan:2,nat:10,sets:12,rules:7,vpn:16,modern:true,rate:[2500000,2500000]},
  '2927':{lan:8,ports:[1,2,3,4,5],wan:2,natWan:2,nat:40,sets:12,rules:7,vpn:64},
  '2927F':{lan:8,ports:[1,2,3,4,5],wan:2,natWan:2,nat:40,sets:12,rules:7,vpn:64},
  '2927ac':{lan:8,ports:[1,2,3,4,5],wan:2,natWan:2,nat:40,sets:12,rules:7,vpn:64},
  '2865':{lan:8,ports:[1,2,3,4],wan:2,natWan:2,nat:40,sets:12,rules:7,vpn:32},
  '3910':{lan:8,ports:[9,10,11,12],wan:8,natWan:4,nat:10,sets:50,rules:30,vpn:500}
 }
 const counts={vlan:3,fw:3,nat:3,vpn:2,qos:3}
 const error=s=>{throw new Error(s)}
 const int=(v,min,max,label)=>{
  if(!/^\d+$/.test(String(v??''))||!Number.isSafeInteger(+v)||+v<min||+v>max)error(label+' phải từ '+min+' đến '+max+'.')
  return +v
 }
 function ip(v,label){
  if(typeof v!=='string'||!/^(0|[1-9]\d{0,2})(\.(0|[1-9]\d{0,2})){3}$/.test(v)||v.split('.').some(x=>+x>255)||+v.split('.')[0]===0||+v.split('.')[0]===127||+v.split('.')[0]>=224)error(label+': IPv4 không hợp lệ.')
  return v.split('.').reduce((a,b)=>a*256+Number(b),0)
 }
 function net(v,bits,label,host=false){
  const n=ip(v,label),p=int(bits,8,30,'CIDR '+label),size=2**(32-p),lo=Math.floor(n/size)*size,hi=lo+size-1
  if(host?(n===lo||n===hi):n!==lo)error(label+(host?' phải là địa chỉ máy hợp lệ.':' phải là địa chỉ mạng, không phải IP máy.'))
  return {n,lo,hi,mask:[24,16,8,0].map(k=>((2**32-size)>>>k)&255).join('.')}
 }
 const overlap=(a,b)=>a.lo<=b.hi&&b.lo<=a.hi
 const one=(v,values,label)=>values.includes(String(v))?String(v):error(label+' không hợp lệ.')
 const name=(v,label)=>typeof v==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,14}$/.test(v)?v:error(label+': 1–15 ký tự chữ Latin, số, _ hoặc -.')
 // DrayOS 5: validated configuration worksheet, never emit legacy CLI.
 function modern(model,c,p){
  const checks=[],ranges=[],remote=[],routerIPs=[],seen=new Set(),active=[]
  const unique=(key,v)=>{const k=key+':'+v;if(seen.has(k))error(key+' bị trùng.');seen.add(k)}
  const addRange=(n,router=false)=>{if(ranges.some(r=>overlap(r,n)))error('Subnet WAN/LAN/VLAN chồng lấn.');ranges.push(n);if(router)routerIPs.push(n.n)}
  const combo=model==='2928be'?one(c.combo||'2',['2','3'],'Cổng combo WAN'):null
  const wan=i=>i===1?'WAN1':model==='2928be'?'WAN'+combo+' (P'+combo+(combo==='2'?' SFP+':' RJ45')+')':'WAN2 (P1)'
  const rows=(kind,fn)=>{for(let i=0;i<counts[kind];i++){const g=k=>c[kind+i+'_'+k];if(!g('mode'))continue;if(g('mode')!=='set')error('Chế độ không hợp lệ.');try{fn(g,i)}catch(e){error(kind.toUpperCase()+' #'+(i+1)+': '+e.message)}}}
  for(let i=0;i<p.wan;i++){
   const type=c['type'+i];if(!type)continue
   one(type,['dhcp','ppp','static'],'Loại WAN');active.push(i)
   let line='Configuration → WAN → WAN Connections · '+wan(i+1)+' · '+({dhcp:'DHCP',ppp:'PPPoE (nhập tài khoản/mật khẩu trực tiếp trên router)',static:'IP tĩnh'})[type]
   if(i===1)line+=' · Configuration → Physical Interface: '+(model==='2928be'?'chọn WAN combo P'+combo+', cổng LAN combo khác; không đồng thời dùng P2 và P3 làm WAN':'chuyển P1 thành WAN2, giữ cổng LAN quản trị khác')
   if(type==='static'){const n=net(c['ip'+i],c['prefix'+i],'WAN tĩnh',true),gw=ip(c['gw'+i],'Gateway WAN');if(gw<=n.lo||gw>=n.hi||gw===n.n)error('Gateway WAN phải cùng subnet và khác IP WAN.');addRange(n);line+=' · '+c['ip'+i]+'/'+c['prefix'+i]+' · gateway '+c['gw'+i]}
   if(c['tag'+i])line+=' · VLAN ISP '+int(c['tag'+i],1,4094,'VLAN ISP')
   checks.push(line+'. Kiểm tra trạng thái kết nối, không đổi cổng quản trị.')
  }
  if(c.lb){if(active.length<2)error('Chọn hai WAN để cân bằng tải.');one(c.lb,['ip','session'],'Chế độ cân bằng tải');checks.push('Configuration → WAN → LB & Failover / Link Health Check: chọn các đường hoạt động, cân bằng '+(c.lb==='ip'?'theo IP':'theo phiên')+' nếu firmware cung cấp; đặt trọng số theo tốc độ đo và thử ngắt từng WAN.')}
  if(c.lan==='yes'){
   const n=net(c.router,c.bits,'LAN1',true);addRange(n,true)
   let line='Configuration → LAN → LANs · LAN1 '+c.router+'/'+c.bits
   if(c.pool==='on'){const a=ip(c.start,'DHCP đầu'),b=ip(c.end,'DHCP cuối');if(a<=n.lo||b>=n.hi||b<a||(a<=n.n&&b>=n.n))error('Dải DHCP phải cùng LAN và loại trừ IP router.');line+=' · DHCP '+c.start+'–'+c.end}else if(c.pool==='off')line+=' · DHCP tắt'
   if(c.dns||c.alt){ip(c.dns,'DNS chính');ip(c.alt,'DNS phụ');line+=' · DNS '+c.dns+', '+c.alt}
   checks.push(line+'. Giữ đường quản trị tại chỗ; xác minh DHCP sau khi lưu.')
  }
  rows('vlan',g=>{const vid=int(g('vid'),1,4094,'VLAN ID'),lan=int(g('lan'),2,p.lan,'LAN'),n=net(g('gateway'),g('bits'),'Gateway VLAN',true);unique('VID',vid);unique('LAN',lan);addRange(n,true);const trunk=g('trunk');if(trunk&&!p.ports.slice(1).includes(+trunk))error('Cổng trunk không hợp lệ.');checks.push('Configuration → LAN → LANs / VLAN List / Interface VLAN: LAN'+lan+' '+g('gateway')+'/'+g('bits')+' · VID '+vid+(trunk?' · trunk P'+trunk:'')+'. Tạo VLAN và gán tagged/untagged, kiểm tra DHCP; giữ cổng quản trị P'+p.ports[0]+' untagged, chỉ cho phép Inter-LAN Routing khi cần.')})
  rows('fw',g=>{const rank=int(g('rule'),1,p.rules,'Thứ tự tham chiếu'),dir=one(g('dir'),['0','1','2'],'Hướng'),from=(dir==='1'?wan(int(g('from'),1,p.wan,'WAN nguồn')):'LAN'+int(g('from'),1,p.lan,'LAN nguồn')),to=(dir==='0'?wan(int(g('to'),1,p.wan,'WAN đích')):'LAN'+int(g('to'),1,p.lan,'LAN đích'));if(from===to)error('Nguồn và đích phải khác nhau.');const action=one(g('action'),dir==='1'?['1']:['0','1'],'Hành động'),log=one(g('log'),['0','1'],'Syslog');unique('Firewall',rank);checks.push('Security → Firewall Filters → IP Filters · tham chiếu #'+rank+' · '+from+' → '+to+' · '+(action==='1'?'Chặn':'Cho qua')+' · log '+(log==='1'?'bật':'tắt')+'. Chọn chính xác source/destination object, dịch vụ và thứ tự trong Web UI; giữ nguyên policy mặc định, không cho phép WAN vào quản trị.')})
  rows('nat',g=>{const idx=int(g('slot'),1,p.nat,'NAT tham chiếu'),n=name(g('name'),'Tên NAT'),proto=one(g('proto'),['tcp','udp'],'Giao thức'),pub=int(g('pub'),1,65535,'Port ngoài'),pri=int(g('pri'),1,65535,'Port trong'),w=wan(int(g('wan'),1,p.natWan,'WAN')),host=ip(g('host'),'IP đích'),source=ip(g('sourceIp'),'IPv4 nguồn tin cậy');if(routerIPs.includes(host))error('Không forward về router.');if(host===source)error('IP nguồn và đích phải khác nhau.');unique('NAT',idx);unique('Port NAT',w+proto+pub);checks.push('Configuration → NAT → Port Forwarding · '+n+' · '+w+' · '+proto.toUpperCase()+' '+pub+' → '+g('host')+':'+pri+' · chỉ nguồn '+g('sourceIp')+'/32. Tạo IP object/firewall giới hạn nguồn trước khi bật; nếu không thể giới hạn, giữ rule tắt. Không dùng Any/DMZ, không forward quản trị.')})
  rows('vpn',g=>{const idx=int(g('slot'),1,p.vpn,'VPN tham chiếu'),n=name(g('name'),'Tên VPN');ip(g('peer'),'IPv4 peer');const a=net(g('local'),g('localBits'),'Mạng local'),b=net(g('remote'),g('bits'),'Mạng remote');if(overlap(a,b)||[...ranges,...remote].some(r=>overlap(r,b)))error('Mạng VPN đầu xa chồng lấn.');remote.push(b);unique('VPN',idx);checks.push('VPN → Site-to-Site VPN → IPsec · '+n+' · peer '+g('peer')+' · '+g('local')+'/'+g('localBits')+' ↔ '+g('remote')+'/'+g('bits')+'. Chọn IKEv2/AES/SHA-256/PFS nếu hai đầu hỗ trợ; nhập PSK mạnh trực tiếp trên router, giữ tunnel tắt đến khi nghiệm thu.')})
  rows('qos',g=>{const i=int(g('wan'),1,p.wan,'WAN'),dir=one(g('direction'),['1','2','3'],'Chiều QoS'),d=int(g('down'),1,p.rate[i-1],'Download kbps'),u=int(g('up'),1,p.rate[i-1],'Upload kbps'),r=[1,2,3].map(k=>int(g('r'+k),1,97,'Class '+k)),sum=r.reduce((a,b)=>a+b,0);if(sum>=100)error('Tổng tỷ lệ dưới 100%.');unique('QoS',i);let line='Configuration → Bandwidth Management → QoS Setup · '+wan(i)+' · '+({'1':'Download','2':'Upload','3':'Hai chiều'})[dir]+' · '+d+'/'+u+' kbps · tỷ lệ mục tiêu '+r.join('/')+'/'+(100-sum)+'%';if(g('classHost')){ip(g('classHost'),'IP ưu tiên');line+=' · host '+g('classHost')+' class '+int(g('class'),1,3,'Class')+' · dịch vụ '+one(g('service'),['1','2','7','22','27'],'Dịch vụ').replace(/^(1|2|7|22|27)$/,x=>({'1':'Any','2':'DNS','7':'HTTPS','22':'SIP','27':'SSH'})[x])}checks.push(line+'. Điều chỉnh theo lớp/dịch vụ thực tế trên firmware, đo tốc độ/độ trễ và xác minh đơn vị trước khi bật.')})
  return {commands:[],checks}
 }
 function compile(model,c){
  const p=profiles[model];if(!p)error('Model DrayTek không được hỗ trợ.')
  if(p.modern)return modern(model,c,p)
  const commands=[],checks=[],seen=new Set(),ranges=[],remoteRanges=[]
  const unique=(k,v,label)=>{const s=k+':'+v;if(seen.has(s))error(label+' bị trùng.');seen.add(s)}
  const rows=(kind,fn)=>{for(let i=0;i<counts[kind];i++){
   const get=k=>c[kind+i+'_'+k],mode=get('mode')
   if(!mode)continue
   if(mode!=='set')error('Chế độ '+kind+' không hợp lệ.')
   try{fn(get,i)}catch(e){error(kind.toUpperCase()+' #'+(i+1)+': '+e.message)}
  }}
  if(p.legacy2926){
   if(c.lb)checks.push('Vigor'+model+' · WAN >> General Setup: chọn chế độ cân bằng tải '+(c.lb==='ip'?'IP-based':'Session-based')+' trong Web UI. CLI wan lb chỉ thêm WAN1/WAN2 làm thành viên; không tự đổi thuật toán hoặc dựng failover.')
   if(c.lan==='yes')checks.push('Vigor'+model+' · LAN1/DHCP: DNS CLI không có tham số lan1; cấu hình DNS chung có thể ảnh hưởng IP Routed Subnet. Đối chiếu gateway/DHCP trước khi áp dụng. Manual yêu cầu reboot với một số lệnh DHCP; không tự reboot.')
  }
  if(c.lan==='yes')ranges.push(net(c.router,c.bits,'LAN1',true))
  for(let i=0;i<p.wan;i++)if(c['type'+i]==='static')ranges.push(net(c['ip'+i],c['prefix'+i],'WAN'+(i+1),true))
  rows('vlan',g=>{
   const slot=int(g('slot'),1,7,'Nhóm VLAN (không dùng nhóm 0 quản trị)'),vid=int(g('vid'),1,4094,'VLAN ID'),lan=int(g('lan'),2,p.lan,'LAN')
   unique('vlanslot',slot,'Nhóm VLAN');unique('vid',vid,'VLAN ID');unique('lan',lan,'LAN VLAN')
   const network=net(g('gateway'),g('bits'),'Gateway VLAN',true)
   if(ranges.some(n=>overlap(n,network)))error('Subnet VLAN chồng lấn WAN/LAN đã chọn.')
   ranges.push(network)
   const trunk=g('trunk')?int(g('trunk'),p.ports[1],p.ports.at(-1),'Cổng trunk'):null
   if(trunk&&!p.ports.slice(1).includes(trunk))error('Chọn cổng LAN cố định không phải cổng quản trị.')
   // Set allows a trunk port to join several groups. Bind subnet in Web UI.
   if(trunk)commands.push('vlan group '+slot+' set p'+trunk)
   commands.push('vlan vid '+slot+' '+vid,'vlan tagged '+slot+' on')
   checks.push('VLAN '+slot+' · VID '+vid+' → LAN'+lan+' ('+g('gateway')+'/'+g('bits')+')'+(trunk?' · trunk P'+trunk:'')+'. Trong LAN >> General Setup / VLAN: tạo LAN, DHCP nếu cần, gán nhóm vào LAN'+lan+' và xác minh membership/cổng trunk; giữ một cổng quản trị untagged riêng. Kiểm tra VID chưa được sử dụng nội bộ và không bật VLAN toàn cục bằng CLI. Sau đó chạy vlan status và thử DHCP/cách ly.')
  })
  rows('fw',g=>{
   const s=int(g('set'),2,p.sets,'Data Filter Set'),r=int(g('rule'),1,p.rules,'Rule')
   const dir=one(g('dir'),['0','1','2'],'Hướng'),fromMax=dir==='1'?p.wan:p.lan,toMax=dir==='0'?p.wan:p.lan
   const from=(dir==='1'?'WAN':'LAN')+int(g('from'),1,fromMax,'Interface nguồn')
   const to=(dir==='0'?'WAN':'LAN')+int(g('to'),1,toMax,'Interface đích')
   if(from===to)error('Nguồn và đích phải khác nhau.')
   const action=one(g('action'),dir==='1'?['1']:['0','1'],'Hành động (WAN vào chỉ cho chặn)')
   const log=one(g('log'),['0','1'],'Syslog')
   unique('fw',s+':'+r,'Filter Set/Rule')
   const base='ipf rule '+s+' '+r
   if(p.legacy2926){
    checks.push('Firewall Web UI (Vigor'+model+') · Filter Setup, Data Filter Set '+s+' / Rule '+r+' · '+from+' → '+to+' · '+(action==='1'?'Block Immediately':'Pass Immediately')+' · Syslog '+(log==='1'?'bật':'tắt')+'. Xác định Direction, Source/Destination LAN/WAN và subnet/object tương ứng trong Web UI; chỉ dùng slot trống thuộc chuỗi active, kiểm tra thứ tự. Không sinh CLI do manual 2926 không xác nhận cờ chọn hướng/interface/log kiểu 2927.')
    return
   }
   commands.push(base+' -e 0',base+' -D '+dir+' -I "e '+from+'" -O "e '+to+'" -F "'+action+' '+log+'"',base+' -e 1')
   checks.push('Firewall '+s+'/'+r+' · '+from+' → '+to+' · '+(action==='1'?'Chặn':'Cho qua')+'. CHỈ dùng rule trống (IP/service/schedule mặc định), xác minh Data Filter Set nằm trong chuỗi đang hoạt động và đúng thứ tự. Không thay rule quản trị. Kiểm tra IP, dịch vụ và thứ tự bằng '+base+' -v; thử lưu lượng cả hai chiều.')
  })
  rows('nat',g=>{
   const idx=int(g('slot'),1,p.nat,'NAT index'),n=name(g('name'),'Tên dịch vụ'),proto=one(g('proto'),['tcp','udp'],'Giao thức')
   const pub=int(g('pub'),1,65535,'Cổng ngoài'),pri=int(g('pri'),1,65535,'Cổng trong'),wan=int(g('wan'),1,p.natWan,'WAN')
   const type=one(g('sourceType'),p.legacy2926?['0']:['0','1'],'Loại nguồn'),src=int(g('source'),1,type==='0'?192:32,'IP Object / Group nguồn (không mở Any)')
   const host=ip(g('host'),'Host NAT'),alias=int(g('alias'),1,p.natAlias||32,'WAN Alias')
   if(c.lan==='yes'&&host===ranges[0].n)error('Không forward về IP quản trị router.')
   unique('nat',idx,'NAT index');unique('natport',wan+':'+alias+':'+proto+':'+pub,'Cổng NAT trên WAN')
   if(p.legacy2926){
    checks.push('NAT Web UI (Vigor'+model+') · NAT >> Port Redirection · Index '+idx+', tên '+n+', Single, WAN'+wan+' Alias '+alias+', '+proto.toUpperCase()+' '+pub+' → '+g('host')+':'+pri+', Source IP Object '+src+'. Tạo/kiểm tra IP Object nguồn tin cậy trước khi Enable; không chọn All, không công khai quản trị router. Manual CLI cũ không có đối số nguồn/alias nên RouterKit không sinh portmap add.')
    return
   }
   commands.push('srv nat portmap add '+[idx,n,proto,pub,type,src,g('host'),pri,'wan'+wan,alias].join(' '))
   checks.push('NAT '+idx+' · WAN'+wan+' '+proto.toUpperCase()+' '+pub+' → '+g('host')+':'+pri+'. Kiểm tra slot trống, WAN Alias '+alias+', IP Object/Group '+src+' đã giới hạn IP tin cậy, host đích cố định, không công khai quản trị router. Xác minh với srv nat portmap table; kiểm thử từ nguồn được phép và nguồn bị chặn.')
  })
  rows('vpn',g=>{
   const idx=int(g('slot'),1,p.vpn,'VPN profile'),n=name(g('name'),'Tên VPN')
   ip(g('peer'),'IP đầu xa')
   const remote=net(g('remote'),g('bits'),'Mạng đầu xa'),local=net(g('local'),g('localBits'),'Mạng tại chỗ')
   if(overlap(local,remote)||ranges.some(n=>overlap(n,remote))||remoteRanges.some(n=>overlap(n,remote)))error('Mạng VPN đầu xa trùng LAN/WAN hoặc VPN khác.')
   remoteRanges.push(remote);unique('vpn',idx,'VPN profile')
   const key=g('key')
   if(typeof key!=='string'||!/^[A-Za-z0-9_@.+!%=-]{20,49}$/.test(key)||key.startsWith('-'))error('PSK từ 20–49 ký tự CLI an toàn (chữ, số, _ @ . + ! % = -); dùng chuỗi ngẫu nhiên riêng.')
   const base='vpn option '+idx+' ena=off'
   // Only synthesize IPsec dial-out parameters supported by all manuals; keep disabled.
   commands.push(base,'vpn setup '+[idx,n,'ipsec_out',g('peer'),key,g('remote'),remote.mask].join(' '),base,'vpn l2lset '+idx+' pfs on')
   checks.push('VPN '+idx+' · IPsec Dial-Out · '+g('local')+'/'+g('localBits')+' ↔ '+g('remote')+'/'+g('bits')+'. Chỉ chạy tạo profile trên router dự phòng cô lập WAN; kiểm tra chưa bật tunnel. Trong VPN and Remote Access >> LAN to LAN đặt mạng local, chỉ IPsec, IKEv2 (nếu firmware hỗ trợ), AES-256/SHA-256 hoặc AES-GCM, DH mạnh/PFS, xác nhận 2 đầu khớp, không đổi default route qua VPN; tự bật sau khi kiểm tra. CLI không đặt IKEv2/cipher hoặc local subnet.')
  })
  rows('qos',g=>{
   const wan=int(g('wan'),1,p.wan,'WAN'),mode=one(g('direction'),['1','2','3'],'Chiều QoS')
   if(model==='2865'&&wan===1)error('WAN1 DSL: đặt băng thông trong Web UI theo tốc độ đồng bộ DSL; CLI này chỉ Ethernet.')
   const down=int(g('down'),1,100000,'Inbound kbps'),up=int(g('up'),1,100000,'Outbound kbps')
   const ratios=[1,2,3].map(i=>int(g('r'+i),1,97,'Class '+i+' (%)'))
   if(ratios.reduce((a,b)=>a+b,0)>=100)error('Tổng 3 lớp phải dưới 100% để còn lớp Others.')
   unique('qos',wan,'WAN QoS')
   // General setup CLI; numerical cap is the documented CLI range, not hardware throughput.
   if(p.legacy2926){
    if(wan===1)commands.push('qos setup -m '+mode+' -i '+down+' -o '+up+ratios.map((r,i)=>' -r '+(i+1)+':'+r).join(''))
    else checks.push('QoS WAN2 (Vigor'+model+') · Web UI: Bandwidth Management >> Quality of Service; chọn WAN2, hướng '+({1:'IN',2:'OUT',3:'BOTH'})[mode]+', IN/OUT '+down+'/'+up+' kbps, Class 1/2/3 '+ratios.join('/')+'%. Manual 2926 chỉ minh họa qos setup cho WAN1, không xác nhận cờ -W.')
   }else commands.push('qos setup -W '+wan+' -m '+mode+' -i '+down+' -o '+up+ratios.map((r,i)=>' -r '+(i+1)+':'+r).join(''))
   if(g('classHost')){
    const addr=ip(g('classHost'),'Máy ưu tiên QoS'),cl=int(g('class'),1,3,'QoS Class'),service=one(g('service'),['1','2','7','22','27'],'Service QoS')
    unique('qoshost',addr+':'+service,'IP/dịch vụ QoS')
    commands.push('qos class -c '+cl+' -a -m 1 -l '+g('classHost')+' -s '+service)
    checks.push('QoS Class '+cl+' · IP '+g('classHost')+' · service '+service+'. Rule class áp dụng chung, không riêng WAN. Kiểm tra chưa có rule trùng trước khi thêm; xem qos class -V '+cl+'.')
   }
   checks.push('QoS WAN'+wan+' · Down/Up '+down+'/'+up+' kbps · Class 1/2/3: '+ratios.join('/')+'%, Others: '+(100-ratios.reduce((a,b)=>a+b,0))+'%. Đặt Class Rules theo IP/protocol/dịch vụ trong Bandwidth Management >> Quality of Service; kiểm tra qos setup -V. Với >100 Mbps dùng Web UI theo firmware, không hạ giới hạn đường truyền ngoài ý muốn.')
  })
  return {commands,checks}
 }
 function maskCLI(code){
  return code.replace(/ -p \S+/g,' -p ••••••').replace(/^(vpn setup \d+ \S+ ipsec_out \S+) \S+/gm,'$1 ••••••')
 }
 function safeFilename(name,size){return typeof name==='string'&&/^[^/\\\x00-\x1f]+\.cfg$/i.test(name)&&Number.isInteger(size)&&size>0&&size<=32*1024*1024}
 return {profiles,counts,compile,maskCLI,safeFilename}
})
