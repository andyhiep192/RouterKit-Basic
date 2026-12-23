'use strict'
const launchers=['Cấu hình','Phân tích .rsc','So sánh','Sơ đồ mạng','Chi nhánh','WireGuard QR','Lab CHR']
const entryPoints=['router','shield','nat','lan','folder','key','code']
const buttonTab=[0,11,12,13,14,15,16]
const state3={left:'',right:'',branch:'',phone:'',report:null,lab:null}
const profileKey='routerkit-v3-profiles'
function projectSnapshot(){
 return {format:'routerkit-3',project:clean(s)}
}
function profiles(){
 try{const rows=JSON.parse(localStorage.getItem(profileKey)||'[]');if(!Array.isArray(rows))throw Error();return rows}
 catch{throw Error('Không đọc được kho hồ sơ. Kiểm tra quyền lưu trữ của trình duyệt.')}
}
function validatedProfiles(rows){
 if(!Array.isArray(rows)||rows.length>200)throw Error('Kho có tối đa 200 phiên bản.')
 return rows.map(r=>{
  if(typeof r?.id!=='string'||!/^[a-f0-9]{16}$/.test(r.id)||!Number.isSafeInteger(r.time)||r.time<0||r.time>8640000000000000||typeof r.branch!=='string'||!r.branch.trim()||r.branch.length>70)throw Error('Hồ sơ không hợp lệ.')
  const st=restore(r.data)
  return {id:r.id,branch:r.branch,time:r.time,data:{format:'routerkit-3',project:clean(st)}}
 })
}
function persistProfiles(rows){
 const safe=validatedProfiles(rows)
 try{localStorage.setItem(profileKey,JSON.stringify(safe))}catch{throw Error('Không đủ dung lượng hoặc trình duyệt đã tắt lưu trữ. Tải JSON thay thế.')}
}
function randomId(){return Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('')}
function saveBranch(branch){
 if(!branch.trim())throw Error('Nhập tên chi nhánh trước khi lưu.')
 const record={id:randomId(),time:Date.now(),branch:branch.trim(),data:projectSnapshot()}
 persistProfiles([record,...profiles()])
 state3.branch=record.branch
}
function importCatalog(data){
 if(data?.format!=='routerkit-fleet-3')throw Error('Chọn file kho chi nhánh RouterKit 3.')
 const incoming=validatedProfiles(data.rows),old=profiles(),ids=new Set(old.map(r=>r.id))
 for(const r of incoming)if(!ids.has(r.id)){ids.add(r.id);old.push(r)}
 persistProfiles(old.sort((a,b)=>b.time-a.time))
}
function formatDate(n){return new Date(n).toLocaleString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh',dateStyle:'short',timeStyle:'short'})}
function wgBytes(s){return Uint8Array.from(atob(s),x=>x.charCodeAt(0))}
function as64(x){return btoa(String.fromCharCode(...x))}
async function deriveWG(privateKey){
 if(!globalThis.crypto?.subtle)throw Error('Cần trình duyệt hỗ trợ X25519 qua HTTPS hoặc localhost.')
 const raw=wgBytes(privateKey)
 if(raw.length!==32||raw.every(x=>x===0))throw Error('Khóa riêng WireGuard không hợp lệ.')
 const prefix=[48,46,2,1,0,48,5,6,3,43,101,110,4,34,4,32]
 const key=await crypto.subtle.importKey('pkcs8',new Uint8Array([...prefix,...raw]),{name:'X25519'},true,['deriveBits'])
 const jwk=await crypto.subtle.exportKey('jwk',key)
 return as64(wgBytes(jwk.x.replaceAll('-','+').replaceAll('_','/')+'='))
}
function newWG(){
 const a=crypto.getRandomValues(new Uint8Array(32))
 a[0]&=248;a[31]&=127;a[31]|=64
 return as64(a)
}
function phoneConfig({host,port,ip:address,privateKey,server,allowed,dns}){
 if(!uint(port)||!ip(address)||!wgKey(privateKey)||!wgKey(server)||!domain(host)||!host.includes('.')||host.endsWith('.invalid')||/^[\d.]+$/.test(host)&&!ip(host)||dns&&!ip(dns))throw Error('Kiểm tra endpoint IPv4 hoặc tên miền, khóa công khai, IP, DNS và cổng UDP.')
 return ['[Interface]','PrivateKey = '+privateKey,'Address = '+address+'/32',...(dns?['DNS = '+dns]:[]),'','[Peer]','PublicKey = '+server,'Endpoint = '+host+':'+port,'AllowedIPs = '+allowed,'PersistentKeepalive = 25',''].join('\n')
}
function makeQR(config){
 const code=qrcode(0,'M');code.addData(config,'Byte');code.make()
 const n=code.getModuleCount(),m=4
 let path=''
 for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(code.isDark(r,c))path+='M'+(c+m)+' '+(r+m)+'h1v1h-1z'
 return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="QR chứa khóa riêng của thiết bị" viewBox="0 0 '+(n+8)+' '+(n+8)+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><path fill="black" d="'+path+'"/></svg>'
}
function labPackage(s){
 if(is6(s)||is78(s))throw Error('Gói CHR tự động hiện chỉ hỗ trợ RouterOS 7.20+, không có dry-run trên 6.49.x và 7.8.')
 const st=structuredClone(s),notes=[],ports=names(st.model)
 if(st.wifi||st.caps||st.bth||st.wans.some(w=>w.type==='lte'))throw Error('CHR không mô phỏng radio Wi-Fi, CAPsMAN, Back to Home hoặc modem LTE. Tắt các mục này trong bản sao dự án rồi thử lại.')
 if(st.admin){st.admin='LabOnly!'+randomId();notes.push('Đổi mật khẩu quản trị thành chuỗi thử nghiệm.')}
 for(const w of st.wans)if(w.type==='pppoe'){w.user='lab-isp';w.password='LabOnly!'+randomId()}
 if(st.wg){st.wgPrivate=newWG();notes.push('Dùng khóa WireGuard thử nghiệm.')}
 if(st.l2tp){st.vpnUser='lab';st.vpnPass='LabOnly!'+randomId();st.psk='LabOnly!'+randomId()}
 if(st.hotspot){st.hotUser='lab';st.hotPass='LabOnly!'+randomId()}
 for(const t of st.tunnels){t.user='lab';t.password='LabOnly!'+randomId();if(t.psk)t.psk='LabOnly!'+randomId();t.privateKey=newWG()}
 if(st.snmp)st.community=randomId()
 if(st.botToken){st.botToken='123456789:'+randomId()+randomId();st.chat='1000000'}
 const validity=validate(st)
 if(validity.errors.length)throw Error(validity.errors[0].msg)
 let rsc=build(st)
 const map=ports.map((p,i)=>[p,'ether'+(i+1)])
 for(const [p,next] of map)if(p!==next)rsc=rsc.replaceAll(new RegExp('(?<![a-zA-Z0-9_-])'+p+'(?![a-zA-Z0-9_-])','g'),next)
 rsc=rsc.replaceAll(rkKey,'LAB'+randomId()+randomId())
 notes.push('Đổi các cổng SFP sang ether tương ứng. Không thay IP, VLAN, tên mạng hoặc nội dung ghi chú.')
 return {format:'routerkit-chr-3',ports:ports.length,map,rsc,notes}
}
async function digest(text){
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))
 return Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')
}
async function readReport(report,pkg){
 if(!pkg||pkg.format!=='routerkit-chr-3'||typeof pkg.rsc!=='string')throw Error('Mở lại đúng gói lab JSON trước khi nạp báo cáo.')
 if(report.format!=='routerkit-report-3'||typeof report.syntax!=='boolean'||typeof report.version!=='string'||report.sha256!==await digest(pkg.rsc))throw Error('Báo cáo không khớp SHA-256 của gói lab.')
 return report
}
