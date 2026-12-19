'use strict'
;(function(root,factory){
 const api=factory()
 if(typeof module==='object')module.exports=api
 else root.DrayAdvanced=api
})(globalThis,function(){
 const profiles={
  '2915':{lan:4,ports:[1,2,3],wan:2,natWan:2,nat:10,sets:12,rules:7,vpn:32},
  '2926':{lan:8,ports:[1,2,3,4],wan:2,natWan:2,nat:10,sets:12,rules:7,vpn:32,legacy2926:true,natAlias:8},
  '2926ac':{lan:8,ports:[1,2,3,4],wan:2,natWan:2,nat:10,sets:12,rules:7,vpn:32,legacy2926:true,natAlias:8},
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
 function compile(model,c){
  const p=profiles[model];if(!p)error('Model DrayTek không được hỗ trợ.')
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
