'use strict'
// Parse the ordinary, declarative subset of RouterOS exports. Imported text is never evaluated.
const secretKey=/(?:^|[.-])(?:pass|password|passphrase|private-key|pre-?shared-key|secret|community|token|auth-key|encryption-key|wpa2?-pre-shared-key|psk|api-key|authentication-password|encryption-password|pin|key-string|radius-secret)$/i
const unsafeBody=/^(?:source|on-event|script|up-script|down-script|test-script|on-up|on-down|comment|user|username|url|http-data|contents|otp-secret|private-key)$/i
function rscRows(raw){
 if(!raw.trim())throw Error('Hãy chọn file hoặc dán cấu hình.')
 if(raw.length>1500000)throw Error('Giới hạn 1,5 MB mỗi cấu hình.')
 const rows=[];let menu='',skipped=0,depth=0
 const lines=raw.replace(/^\uFEFF/,'').split(/\r?\n/)
 for(let i=0;i<lines.length;i++){
  let t=lines[i].trim(),line=i+1
  while(t.endsWith('\\')&&i<lines.length-1)t=t.slice(0,-1)+lines[++i].trimStart()
  if(!t||t.startsWith('#'))continue
  const plain=t.replace(/"(?:[^"\\]|\\.)*"/g,'')
  const before=depth
  depth=Math.max(0,depth+(plain.match(/{/g)||[]).length-(plain.match(/}/g)||[]).length)
  if(before||t.startsWith('{')||t.startsWith(':')||t.startsWith('}')||plain.includes(';')||plain.includes('"')){skipped++;continue}
  if(t.startsWith('/')){
   const m=t.match(/^(\/[\w\/ -]+?)\s+(add|set|enable|disable|remove)\s+(.+)$/i)
   if(!m){menu=/^\/[\w\/ -]+$/.test(t)?t.replaceAll('/',' ').trim().replace(/ +/g,' '):'';if(!menu)skipped++;continue}
   menu=m[1].replaceAll('/',' ').trim().replace(/ +/g,' ');t=m[2]+' '+m[3]
  }
  const match=t.match(/^(add|set|enable|disable|remove)\s+(.+)$/)
  if(!match||!menu){skipped++;continue}
  const [,act,rest]=match
  const fields=Object.create(null)
  let sensitive=false
  for(const [,key,value] of rest.matchAll(/(?:^|\s)([\w.-]+)=("(?:[^"\\]|\\.)*"|[^\s"]+)/g)){
   const val=value.replace(/^"|"$/g,'')
   if(secretKey.test(key)&&val&&!/^\*+$/.test(val))sensitive=true
   fields[key]=secretKey.test(key)||unsafeBody.test(key)||['snmp community','user','ppp secret'].includes(menu)&&key==='name'||/bot\d+:|:\/\/[^\/]+@/.test(val)?'[ẩn]':val
  }
  const target=rest.match(/^([\w.-]+)(?=\s|$)/)?.[1]||''
  const safeTarget=menu==='snmp community'||menu==='user'?'':target
  const body=[menu,act,safeTarget,...Object.keys(fields).sort().map(k=>k+'='+fields[k])].filter(Boolean).join(' ')
  rows.push({menu,act,fields,line,sensitive,body:'/'+body,off:fields.disabled==='yes'||act==='disable'})
  if(rows.length>7000)throw Error('Tối đa 7.000 lệnh mỗi bản cấu hình.')
 }
 if(!rows.length)throw Error('Không tìm thấy lệnh RouterOS dạng add, set, enable, disable hoặc remove.')
 return {rows,skipped}
}
function inspectRsc(raw){
 const {rows,skipped}=rscRows(raw),findings=[]
 const add=(level,r,title,tip)=>findings.push({level,line:r?.line||0,title,tip})
 const enabled=rows.filter(r=>!r.off)
 const by=m=>enabled.filter(r=>r.menu===m)
 const filters=by('ip firewall filter')
 const inputs=filters.filter(r=>r.fields.chain==='input')
 const hasDrop=inputs.some(r=>['reject','drop'].includes(r.fields.action))
 const firstDrop=inputs.find(r=>['reject','drop'].includes(r.fields.action)&&Object.keys(r.fields).every(k=>['action','chain','comment','disabled','log','log-prefix'].includes(k)))
 const fast=filters.find(r=>r.fields.action==='fasttrack-connection')
 const foundSecret=rows.find(r=>r.sensitive)
 if(foundSecret)add(2,foundSecret,'Có trường chứa bí mật','Xuất lại bằng /export không kèm show-sensitive. Không chia sẻ bản này.')
 if(!hasDrop)add(2,null,'Chưa thấy quy tắc chặn input','Nếu đây là bản đầy đủ, kiểm tra truy cập vào router từ WAN.')
 const dns=by('ip dns').find(r=>r.fields['allow-remote-requests']==='yes')
 if(dns&&!hasDrop)add(2,dns,'DNS nhận truy vấn từ xa','Kiểm tra cả TCP và UDP 53 từ WAN. Chỉ cho mạng tin cậy truy vấn.')
 const pcc=by('ip firewall mangle').filter(r=>r.fields['per-connection-classifier'])
 if(fast&&(pcc.length||by('queue simple').length||by('ip firewall mangle').some(r=>r.fields.action==='mark-routing')))add(2,fast,'FastTrack đi cùng định tuyến hoặc queue','Loại lưu lượng đánh dấu khỏi FastTrack hoặc tắt FastTrack cho luồng cần kiểm soát.')
 for(const r of inputs){
  const f=r.fields
  if(firstDrop&&r.line>firstDrop.line)add(1,r,'Quy tắc nằm sau lệnh chặn toàn bộ','Xem lại thứ tự chain input, đặc biệt quy tắc quản trị.')
  if(f.action==='accept'&&(!f['in-interface-list']||f['in-interface-list']==='WAN')&&(!f['src-address']||f['src-address']==='0.0.0.0/0')&&!f['src-address-list']&&!f['in-interface']&&!f['connection-state']&&(!f.protocol||f.protocol==='tcp'&&(!f['dst-port']||/(^|,)(22|23|80|443|8291|8728|8729)(,|$)/.test(f['dst-port']))))add(2,r,'Quy tắc input cho phép rộng','Xác minh phạm vi quản trị, thứ tự và địa chỉ nguồn.')
 }
 const networks=[],seen=new Map()
 const bridgePorts=by('interface bridge port').map(r=>r.fields.interface)
 const wasWan=by('interface list member').filter(r=>r.fields.list==='WAN').map(r=>r.fields.interface)
 for(const r of enabled){
  const f=r.fields
  if(r.menu==='ip address'&&f.address){
   const n=subnet(f.address)
   if(!n)add(1,r,'IP hoặc prefix ngoài phạm vi kiểm tra','Rà lại địa chỉ thiết bị. Bộ kiểm tra hỗ trợ /8 đến /30.')
   else{
    const conflict=networks.find(x=>x.n.lo<=n.hi&&x.n.hi>=n.lo&&x.vrf===(f.vrf||''))
    if(conflict)add(2,r,'Dải IP chồng lên dòng '+conflict.line,'Kiểm tra subnet trên các cổng và VRF.')
    networks.push({n,line:r.line,vrf:f.vrf||''})
   }
  }
  if(r.menu==='ip firewall nat'&&f.action==='dst-nat'&&!f['src-address']&&!f['src-address-list']&&!f['in-interface']&&!f['dst-address-type'])add(1,r,'Chuyển tiếp cổng chưa giới hạn IP nguồn','Chỉ cho phép các IP cần kết nối, kiểm tra firewall forward.')
  if(r.menu==='interface bridge port'&&wasWan.includes(f.interface)||['ip dhcp-client','interface pppoe-client'].includes(r.menu)&&bridgePorts.includes(f.interface))add(2,r,'Cổng WAN trùng thành viên bridge','Đối chiếu vai trò cổng với modem và mạng nội bộ.')
  if(r.menu==='ip service'&&/\b(telnet|ftp|www|api)\b(?!-)/.test(r.body)&&!f.address&&f.disabled==='no')add(1,r,'Dịch vụ quản trị chưa giới hạn nguồn','Xem xét tắt các dịch vụ không mã hóa.')
  if(r.menu==='ip dhcp-server network'&&f.gateway&&f.address){
   const p=f.address.split('/')[1],n=subnet(f.gateway+'/'+p)
   if(!n||n.cidr!==f.address)add(2,r,'Gateway DHCP không thuộc subnet','Đối chiếu gateway và địa chỉ mạng cấp cho máy trạm.')
  }
  let key=''
  if(r.menu==='interface vlan')key=f.interface+'-'+f['vlan-id']
  if(r.menu==='ip dhcp-server lease')key=f.address
  if(r.menu==='interface bridge port')key=f.interface
  if(key){key=r.menu+key;if(seen.has(key))add(1,r,'Bản ghi trùng dòng '+seen.get(key),'Đối chiếu VLAN, cổng hoặc địa chỉ tĩnh.');seen.set(key,r.line)}
 }
 const pc=new Map()
 for(const r of pcc){
  const f=r.fields,[,kind,n,k]=f['per-connection-classifier'].match(/^(.+):(\d+)\/(\d+)$/)||[]
  if(!n||+k>=+n){add(2,r,'PCC sai mẫu số hoặc số dư','Số dư cần nhỏ hơn mẫu số.');continue}
  const group=[kind,n,f.chain,f['in-interface'],f['in-interface-list'],f['src-address-list']].join('|')
  const v=pc.get(group)||{r,n:+n,slots:new Set()}
  if(v.slots.has(k))add(1,r,'PCC trùng số dư','Kiểm tra tiêu chí phân luồng và điều kiện đi kèm.')
  v.slots.add(k);pc.set(group,v)
 }
 for(const v of pc.values())if(v.slots.size!==v.n)add(1,v.r,'PCC chỉ có '+v.slots.size+'/'+v.n+' phần','Kiểm tra phần lưu lượng còn lại có đi theo bảng main theo chủ đích không.')
 return {commands:rows.length,skipped,findings:findings.sort((a,b)=>b.level-a.level||a.line-b.line)}
}
function compareRsc(left,right){
 const a=rscRows(left),b=rscRows(right),changes=[]
 const locations=new Map()
 for(const r of b.rows){if(!locations.has(r.body))locations.set(r.body,[]);locations.get(r.body).push(r)}
 const matched=new Set(),last=new Map()
 for(const r of a.rows){
  const other=locations.get(r.body)?.shift()
  if(!other){changes.push({kind:'del',...r});continue}
  matched.add(other)
  if(/firewall|routing rule|queue simple/.test(r.menu)){
   if(last.get(r.menu)>other.line)changes.push({kind:'move',...other,old:r.line})
   last.set(r.menu,Math.max(last.get(r.menu)||0,other.line))
  }
 }
 for(const r of b.rows)if(!matched.has(r))changes.push({kind:'add',...r})
 return {changes,skipped:a.skipped+b.skipped}
}

// Render a review copy only. Backups, notification scripts and passwords never enter the edit area.
function reviewCopy(st){
 const raw=build(st)
 return raw.replaceAll(rkKey,'********').replace(/(^|\s)([\w.-]+)=("(?:[^"\\]|\\.)*"|[^\s"]+)/gm,(pair,space,k,val)=>{
  if(secretKey.test(k)||unsafeBody.test(k)&&k!=='comment'||k==='name'&&st.community&&val===q(st.community))return space+k+'="********"'
  return pair
 })
}
