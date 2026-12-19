'use strict'
;(()=>{
const models={
 2926:['1 WAN Gigabit · P5 WAN/LAN · 4 LAN Gigabit cố định · không Wi-Fi',['WAN 1','WAN 2 (P5)'],[1000,1000]],
 '2928be':['DrayOS 5 · Wi-Fi 7 · WAN1 1G + combo 10G (P2 SFP+ hoặc P3 RJ45) · P5 2.5G · 3 LAN 1G',['WAN 1 (P1)','WAN combo 10G (P2/P3)'],[1000,10000]],
 '2136ax':['DrayOS 5 · Wi-Fi 6 AX3000 · WAN 2.5G + P1 WAN/LAN 2.5G · 3 LAN 1G',['WAN 1 (2.5G)','WAN 2 (P1)'],[2500,2500]],
 2915:['1 WAN Gigabit · 1 WAN/LAN · 3 LAN cố định',['WAN 1','WAN 2'],[1000,1000]],
 '2927F':['WAN 1 SFP · WAN 2 Ethernet · 5 LAN Gigabit',['WAN 1 SFP','WAN 2'],[1000,1000]],
 '2927ac':['2 WAN Gigabit · 5 LAN · Wi-Fi 5 hai băng tần',['WAN 1','WAN 2'],[1000,1000]],
 2927:['1 WAN Gigabit cố định · 1 WAN/LAN Gigabit · 5 LAN Gigabit',['WAN 1','WAN 2'],[1000,1000]],
 2865:['1 DSL · 1 WAN/LAN Gigabit · 5 LAN Gigabit',['DSL','Ethernet'],[null,1000]],
 3910:['8 WAN/LAN gồm 2 SFP+ 10G, 2 Ethernet 2.5G và 4 Gigabit · 4 LAN Gigabit',Array.from({length:8},(_,i)=>'Đường '+(i+1)),[10000,10000,2500,2500,1000,1000,1000,1000]]
}
const legacy2926=m=>String(m).startsWith('2926')
const modern=m=>m==='2928be'||m==='2136ax'
const taggedWAN=m=>String(m).startsWith('2927')||legacy2926(m)||modern(m)
const productFamily=m=>m==='2928be'?'2928':m==='2136ax'?'2136':legacy2926(m)?'2926':String(m).startsWith('2927')?'2927':m
function plan(m,mode,lines,groups){
 const errors=[],limits=models[m][2],notes=[]
 if(!lines.length||lines.length>limits.length||mode==='single'&&lines.length!==1||mode!=='single'&&lines.length<2)errors.push('Kiểm tra số đường truyền.')
 const valid=n=>Number.isInteger(n)&&n>0
 const rates=lines.map(([name,d,u])=>{
 if(!valid(d)||!valid(u))errors.push(name+' cần tốc độ nguyên dương theo Mbps.')
 return Math.max(d,u)})
 if(legacy2926(m))notes.push('WAN2 dùng cổng P5, không còn là LAN khi bật. Thông số hãng: NAT 500 Mbps, tăng tốc phần cứng tới 900 Mbps, IPsec 80 Mbps (điều kiện thử của hãng, không bảo đảm thực tế).')
 if(m==='2928be')notes.push('Chọn P2 SFP+ hoặc P3 RJ45 làm WAN combo; không bật đồng thời cả hai WAN. P5 chỉ dùng LAN trong hồ sơ hiện tại; đối chiếu build nếu muốn chuyển WAN.');
 if(m==='2136ax')notes.push('WAN2 dùng LAN P1 chuyển chế độ trong Physical Interface; giữ P2–P4 cho LAN.');
 if(m==='3910')notes.push('Gán đường nhanh nhất cho SFP+ phù hợp module, tiếp đến cổng 2.5G. Số đường là thứ tự ưu tiên, không phải số cổng.')
 if(rates.some((v,i)=>(m==='2865'?lines[i][0]==='Ethernet'&&v>1000:v>limits[modern(m)?models[m][1].indexOf(lines[i][0]):i])))errors.push('Tốc độ vượt khả năng cổng. Kiểm tra tốc độ hoặc xếp đường nhanh trước.')
 const seen=new Set(),nets=new Set()
 for(const [name,id,oct,n] of groups){
 if(!valid(id)||id>4094||seen.has(id))errors.push(name+' cần VLAN riêng từ 1 đến 4094.')
 if(!Number.isInteger(oct)||oct<0||oct>255||nets.has(oct))errors.push(name+' cần subnet riêng, số thứ ba từ 0 đến 255.')
 if(!valid(n)||n>235)errors.push(name+' cần 1–235 máy cho pool .20–.254. Chia thêm mạng nếu vượt mức.')
 seen.add(id);nets.add(oct)
 }
 if(errors.length)return {errors}
 const sum=lines.reduce((a,b)=>a+b[1],0)
 const shares=lines.map((l,i)=>mode==='balance'?100*l[1]/sum:i?0:100)
 const text=['Vigor'+m+' · '+({single:'Một WAN',balance:'Cân bằng tải',fail:'Dự phòng'})[mode],models[m][0],'',modern(m)?'1. Configuration → WAN → WAN Connections':'1. WAN · Internet Access']
 lines.forEach(([name,d,u],i)=>text.push(name+' ↓ '+d+' / ↑ '+u+' Mbps · '+(mode==='fail'&&i?'Dự phòng '+i:shares[i].toFixed(1)+'%')))
 text.push(...notes,mode==='balance'?'Tỷ lệ theo tốc độ tải xuống, dùng để tham khảo khi đặt trọng số. Giữ phiên POS/ngân hàng trên một WAN bằng Route Policy. Không cộng tốc độ một phiên.':mode==='fail'?'Đặt đường đầu làm chính. Bật kiểm tra kết nối Internet, thử ngắt từng đường và kiểm tra khi phục hồi.':'Kiểm tra kiểu kết nối và VLAN với nhà mạng trước khi đổi WAN.','',modern(m)?'2. Configuration → LAN → LANs / VLAN List / Interface VLAN':'2. LAN · General Setup / VLAN')
 groups.forEach(([name,id,oct,n],i)=>{
 const base='192.168.'+oct+'.'
 text.push(name+' · VLAN '+id+' · LAN '+(i+1)+'\nGateway '+base+'1/24 · DHCP '+base+'20–'+base+Math.min(254,19+Math.ceil(n*1.2))+' ('+n+' máy)')
 if(n>195)text.push('Ít hơn 20% dự phòng DHCP. Cân nhắc chia subnet.')
 })
 text.push('Kiểm tra trùng mạng WAN, VPN và LAN cũ. Giữ cổng quản trị riêng. Gắn thẻ VLAN trên trunk tới switch/AP, để cổng thiết bị đầu cuối ở chế độ untagged đúng VLAN.','','3. Firewall và QoS','Tắt định tuyến liên LAN không cần thiết. Chặn khách truy cập mạng nội bộ và trang quản trị. Chỉ cho camera tới đầu ghi và dịch vụ cần thiết. Ưu tiên POS, thoại và giới hạn tải khách khi nghẽn.','Mốc thử giới hạn tổng tải lên từng đường ở 90% tốc độ đo được, sau đó đo lại độ trễ khi tải nặng.',...lines.map(([k,d,u])=>k+' · '+(u*.9).toFixed(1)+' Mbps'),'','Sao lưu trước khi chỉnh. Kiểm tra DHCP, cách ly VLAN và truy cập quản trị tại chỗ trước khi đưa vào dùng.')
 return {text:text.join('\n'),shares}
}
const A=typeof module!=='undefined'?require('./dray-advanced.js'):globalThis.DrayAdvanced
if(typeof module!=='undefined'){module.exports=Object.assign(plan,{compile,advanced:A});return}
const root=document.getElementById('draytek'),el=id=>root.querySelector('#dv-'+id)
const num=(id,label,v)=>'<label>'+label+'<input type="number" inputmode="numeric" id="dv-'+id+'" value="'+v+'"></label>'
const groups=['Quản trị','POS','Khách','Camera']
root.innerHTML='<h1>Cấu hình DrayTek</h1><div class="dv-cards">'+[2926,2927,'2927ac','2927F','2928be','2136ax',2915,2865,3910].map(m=>'<button data-model="'+m+'"><img src="routers/v'+m+'.webp" alt="">Vigor'+m+'</button>').join('')+'</div><div id="dv-nav"></div><div id="dv-config"></div><div id="dv-opt" class="dv-grid" hidden><div class="dv-panel"><h2 id="dv-name"></h2><p id="dv-spec"></p><a id="dv-link" target="_blank" rel="noopener">Thông số DrayTek ↗</a><hr><label>Chế độ WAN<select id="dv-mode"><option value="single">Một WAN</option><option value="fail">Dự phòng</option><option value="balance">Cân bằng tải</option></select></label><div id="dv-wan"></div><hr><h2>Phân vùng mạng</h2><p>Mỗi mạng dùng 192.168.x.0/24. Nhập số máy kết nối cùng lúc để tính dải DHCP.</p>'+groups.map((g,i)=>'<strong>'+g+'</strong><div class="dv-pair" style="grid-template-columns:1fr 1fr 1fr">'+num('v'+i,'VLAN',10+i*10)+num('x'+i,'Số x',10+i*10)+num('n'+i,'Số máy',[10,8,80,16][i])+'</div>').join('')+'</div><div class="dv-panel"><h2>Phương án cấu hình</h2><p>Dữ liệu ban đầu là ví dụ. Nhập tốc độ đo thực tế. Áp dụng thủ công trong Web UI theo firmware của thiết bị.</p><div class="dv-meter" id="dv-meter"></div><output id="dv-out" aria-live="polite"></output><button class="btn primary" id="dv-save">Tải hướng dẫn .txt</button></div></div>'
let m='2927',count=2,first=0
const cache={},mode=()=>el('mode').value
function rows(){
 const names=models[m][1],single=mode()==='single'
 el('wan').innerHTML=(single&&(m==='2865'||modern(m))?'<label>Đầu vào<select id="dv-first">'+names.map((n,i)=>'<option value="'+i+'" '+(first===i?'selected':'')+'>'+n+'</option>').join('')+'</select></label>':'')+(!single&&m==='3910'?'<label>Số WAN<select id="dv-count">'+names.slice(1).map((_,i)=>'<option '+(count===i+2?'selected':'')+'>'+(i+2)+'</option>').join('')+'</select></label>':'')+names.map((name,i)=>'<div id="dv-row'+i+'"><p>'+name+'</p><div class="dv-pair">'+num('d'+i,'Tải xuống (Mbps)',cache[m+'d'+i]??(i?100:200))+num('u'+i,'Tải lên (Mbps)',cache[m+'u'+i]??(i?30:50))+'</div></div>').join('')
 update()
}
function update(){
 const val=id=>Number(el(id).value||NaN),lines=[]
 models[m][1].forEach((name,i)=>{
 const active=mode()==='single'?i===first:i<count
 el('row'+i).hidden=!active
 for(const k of ['d','u'])cache[m+k+i]=el(k+i).value
 if(active)lines.push([name,val('d'+i),val('u'+i)])
 })
 const r=plan(m,mode(),lines,groups.map((g,i)=>[g,val('v'+i),val('x'+i),val('n'+i)]))
 el('out').textContent=r.text||r.errors.join('\n')
 el('out').className=r.errors?'invalid':''
 el('save').disabled=!!r.errors
 el('meter').innerHTML=(r.shares||[]).map((p,i)=>'<span style="width:'+p+'%;background:hsl('+(218-i*27)+' 73% 48%)"></span>').join('')
}
function choose(k){
 m=k;count=2;first=0;draw()
 root.querySelectorAll('[data-model]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.model===m)))
 el('name').textContent='Vigor'+m
 el('spec').textContent=models[m][0]
 el('link').href='https://www.draytek.com/products/vigor'+productFamily(m)+'/'
 rows()
}
root.addEventListener('input',e=>{e.stopPropagation();if(el('opt').contains(e.target)&&e.target.tagName==='INPUT')update()})
root.addEventListener('change',e=>{e.stopPropagation();if(!el('opt').contains(e.target))return;if(e.target===el('mode'))rows();else{if(e.target===el('count'))count=+e.target.value;if(e.target===el('first'))first=+e.target.value;update()}})
root.addEventListener('click',e=>{
 e.stopPropagation()
 const k=e.target.closest('[data-model]')?.dataset.model
 if(k&&k!==m)choose(k)
 if(e.target===el('save')){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['\ufeff',el('out').textContent],{type:'text/plain;charset=utf-8'}))
 a.download='RouterKit-Vigor'+m+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
})

function compile(model,c){
 if(modern(model))return A.compile(model,c).commands.join('\n')
 const cmds=[],ranges=[],selected=[],family=taggedWAN(model)
 const fail=t=>{throw Error(t)}
 function address(v){
 if(!/^(0|[1-9]\d{0,2})(\.(0|[1-9]\d{0,2})){3}$/.test(v)||v.split('.').some(x=>+x>255)||+v.split('.')[0]===0||+v.split('.')[0]>=224||+v.split('.')[0]===127)fail('Kiểm tra địa chỉ IPv4 '+v)
 return v.split('.').reduce((a,b)=>a*256+Number(b),0)
 }
 function network(v,p){
 if(!/^(?:[89]|[12]\d|30)$/.test(p))fail('Tiền tố mạng phải từ 8 đến 30.')
 const ip=address(v),size=2**(32-p),lo=Math.floor(ip/size)*size,hi=lo+size-1
 if(ip===lo||ip===hi)fail('IP không được là địa chỉ mạng hoặc broadcast.')
 if(ranges.some(r=>lo<=r.hi&&hi>=r.lo))fail('Các mạng tĩnh đang chồng lấn.')
 ranges.push({lo,hi})
 return {ip,lo,hi,mask:[24,16,8,0].map(n=>((2**32-size)>>>n)&255).join('.')}
 }
 models[model][1].forEach((label,i)=>{
 const id=i+1,t=c['type'+i],base='internet -W '+id+' -M '
 if(!t)return
 selected.push(id)
 if(t==='dhcp')cmds.push(base+'2')
 else if(t==='static'){
 const n=network(c['ip'+i],c['prefix'+i]),gw=address(c['gw'+i])
 if(gw<=n.lo||gw>=n.hi||gw===n.ip)fail(label+' cần gateway khác IP và cùng subnet.')
 cmds.push(base+'3 -w '+c['ip'+i]+' -n '+n.mask+' -g '+c['gw'+i])
 }else if(t==='ppp'){
 const user=c['user'+i],pass=c['pass'+i]
 if(![user,pass].every(x=>typeof x==='string'&&/^[a-zA-Z0-9_@.+!%=-]{1,49}$/.test(x)&&!x.startsWith('-')))fail(label+' cần tài khoản và mật khẩu PPPoE. Với ký tự đặc biệt ngoài danh sách, nhập trực tiếp trên Web UI.')
 cmds.push(base+'1 -P on -u '+user+' -p '+pass+' -a 0 -t -1 -i 0.0.0.0')
 }else fail('Loại WAN không hợp lệ.')
 if(family&&c['tag'+i]){
 const v=c['tag'+i]
 if(!/^[1-9]\d{0,3}$/.test(v)||+v>4094)fail('VLAN nhà mạng từ 1 đến 4094.')
 cmds.push('wan vlan wan '+id+' tag '+v,'wan vlan wan '+id+' enable')
 }
 })
 if(family&&c.lb){
 if(selected.length<2)fail('Chọn cả hai WAN để cân bằng tải.')
 if(!['ip','session'].includes(c.lb))fail('Chế độ cân bằng tải không hợp lệ.')
 if(!legacy2926(model))cmds.push('wan lb '+(c.lb==='ip'?'IP':'session'))
 cmds.push('wan lb wan1 on','wan lb wan2 on')
 }
 cmds.push(...A.compile(model,c).commands)
 if(c.lan==='yes'){
 const n=network(c.router,c.bits)
 if(c.pool==='on'){
 const a=address(c.start),b=address(c.end)
 if(a<=n.lo||b>=n.hi||b<a||b-a>=254||a<=n.ip&&b>=n.ip)fail('Dải DHCP phải cùng LAN, tối đa 254 địa chỉ và loại trừ IP router.')
 cmds.push('srv dhcp startip '+c.start,'srv dhcp ipcnt '+(b-a+1),'srv dhcp gateway '+c.router,'srv dhcp on')
 }else if(c.pool==='off')cmds.push('srv dhcp off')
 if(c.dns||c.alt){
 address(c.dns);address(c.alt)
 const lanPrefix=legacy2926(model)?'':'lan1 '
 cmds.push('srv dhcp dns1 '+lanPrefix+c.dns,'srv dhcp dns2 '+lanPrefix+c.alt,'srv dhcp frcdnsmanl on')
 }
 cmds.push('ip nmask '+n.mask,'ip addr '+c.router)
 }
 return cmds.join('\n')
}
const nav=el('nav'),box=el('config'),opt=el('opt')
let page=0
const memory={}
const field=(key,label,value='',type='text')=>'<label>'+label+'<input autocomplete="off" autocapitalize="none" spellcheck="false" type="'+type+'" name="'+key+'" value="'+value+'"></label>'
const selectD=(key,label,options)=>'<label>'+label+'<select name="'+key+'">'+Object.entries(options).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select></label>'
const pair=(a,b)=>'<div class="dv-pair">'+a+b+'</div>'
const cfgState={before:null,after:null,revision:0}
const names=['Thiết bị & WAN','LAN & DHCP','VLAN','Firewall','NAT','VPN','QoS','Xuất lệnh CLI','Backup / Restore .cfg','Tối ưu mạng']
const optRange=(min,max,prefix='')=>Object.fromEntries(Array.from({length:max-min+1},(_,i)=>[String(min+i),prefix+(min+i)]))
const ranged=(k,l,min,max,value)=>field(k,l,String(value),'number')
function advancedPanels(){
 const p=A.profiles[m]
 const block=(kind,title,intro,make)=>'<div class="dv-panel"><h2>'+title+' · Vigor'+m+'</h2><p>'+intro+'</p>'+Array.from({length:A.counts[kind]},(_,i)=>{
  const k=kind+i+'_',f=(n,l,v='',t='text')=>field(k+n,l,v,t),n=(key,label,v)=>f(key,label,v,'number'),s=(n,l,o)=>selectD(k+n,l,o)
  return '<section class="dv-rule"><h3>'+title+' '+(i+1)+'</h3>'+s('mode','Thao tác',{'':'Giữ nguyên',set:'Cấu hình'})+'<div data-advanced="'+k+'">'+make({i,f,n,s})+'</div></section>'
 }).join('')+'</div>'
 return block('vlan','VLAN','Tạo tag 802.1Q cho nhóm VLAN đã được chuẩn bị. Nhóm 0 quản trị được giữ nguyên; tạo subnet/DHCP và gán cổng trong Web UI trước khi áp dụng. Cổng LAN cố định đã đối chiếu: '+p.ports.map(x=>'P'+x).join(', ')+'.',({i,f,n,s})=>pair(s('slot','Nhóm VLAN (1–7)',optRange(1,7,'VLAN ')),n('vid','VLAN ID',20+i*10))+s('lan','LAN cần gán',optRange(2,p.lan,'LAN '))+pair(f('gateway','Gateway','192.168.'+(20+i*10)+'.1'),n('bits','CIDR',24))+s('trunk','Cổng trunk (tùy chọn)',{'':'Giữ membership',...Object.fromEntries(p.ports.slice(1).map(x=>[x,'P'+x]))})+'<p>Đối chiếu nhóm VLAN và VID chưa dùng, giữ cổng quản trị riêng. Không tự đổi DHCP hay bật VLAN toàn cục.</p>')+
 block('fw','Firewall',p.modern?'IP Filters trong Web UI DrayOS 5; thứ tự tham chiếu, không ghi đè rule hiện có.':(p.legacy2926?'Web UI checklist riêng cho DrayOS 2926. ':'')+'Data Filter IPv4 theo interface, không thay default policy. Chỉ chọn slot trống và Data Filter Set đang được gọi. Luôn sao lưu trước.',({i,f,n,s})=>(p.modern?n('rule','Thứ tự tham chiếu',i+1):pair(n('set','Data Filter Set (2–'+p.sets+')',2),n('rule','Rule (1–'+p.rules+')',i+1)))+s('dir','Luồng',{'2':'LAN → LAN','0':'LAN → WAN','1':'WAN → LAN (chỉ chặn)'})+pair(n('from','Số interface nguồn',2),n('to','Số interface đích',1))+pair(s('action','Hành động',{'1':'Chặn ngay','0':'Cho qua ngay'}),s('log','Syslog',{'1':'Ghi log','0':'Không'}))+'<p>Chỉ sửa hành động/interface; rule phải chưa có IP object, service, lịch hoặc filter khác.</p>')+
 block('nat','NAT',p.modern?'Port Forwarding TCP/UDP; chỉ cho IPv4 nguồn tin cậy, không bật Any hoặc DMZ.':(p.legacy2926?'Web UI checklist riêng để không mất giới hạn IP nguồn. ':'')+'Port Redirection TCP/UDP. Giới hạn theo IP Object/Group đã tạo trên router; không bật Any hoặc DMZ.',({i,f,n,s})=>pair(n('slot','Index (1–'+p.nat+')',i+1),f('name','Tên dịch vụ','svc'+(i+1)))+pair(s('proto','Giao thức',{tcp:'TCP',udp:'UDP'}),s('wan','WAN',optRange(1,p.natWan,'WAN ')))+pair(n('pub','Port công khai',8443+i),n('pri','Port nội bộ',443))+f('host','IP máy đích','192.168.1.10')+(p.modern?f('sourceIp','IPv4 nguồn tin cậy (bắt buộc)'):pair(s('sourceType','Giới hạn nguồn',p.legacy2926?{'0':'IP Object'}:{'0':'IP Object','1':'IP Group'}),n('source','Index nguồn đã có',1))+n('alias','WAN Alias index (1–'+(p.natAlias||32)+')',1))+'<p>Không chuyển tiếp cổng quản trị router; nên dùng VPN cho quản trị từ xa.</p>')+
 block('vpn','VPN','IPsec site-to-site Dial-Out. Tạo profile và giữ tắt; cấu hình IKEv2, cipher và subnet local trên Web UI trước khi bật.',({i,f,n,s})=>pair(n('slot','Profile (1–'+p.vpn+')',i+1),f('name','Tên profile','branch'+(i+1)))+f('peer','IPv4 đầu xa')+pair(f('local','Mạng local','192.168.1.0'),n('localBits','CIDR local',24))+pair(f('remote','Mạng đầu xa','192.168.'+(100+i)+'.0'),n('bits','CIDR remote',24))+(p.modern?'<p>Nhập PSK trực tiếp trên router, không nhập vào RouterKit.</p>':f('key','PSK ngẫu nhiên (20–49 ký tự)','','password'))+'<p>PSK không lưu vào bộ nhớ biểu mẫu. Dùng thiết bị thử cô lập khỏi WAN. Không sinh PPTP, không tự bật tunnel.</p>')+
 block('qos','QoS',p.modern?'QoS Setup trong Web UI; giới hạn theo tốc độ cổng, nhập tốc độ đo thực tế.':(p.legacy2926?'WAN2 thiết lập trong Web UI; CLI setup chỉ WAN1. ':'')+'Băng thông theo WAN Ethernet; giới hạn CLI theo manual 1–100.000 kbps. Dùng Web UI nếu tốc độ lớn hơn hoặc dùng DSL. Đặt Class Rules trực tiếp trên router.',({i,f,n,s})=>s('wan','WAN',optRange(m==='2865'?2:1,p.wan,'WAN '))+s('direction','Chiều QoS',{'3':'Hai chiều','1':'Tải xuống','2':'Tải lên'})+pair(n('down','Download (kbps)',90000),n('up','Upload (kbps)',45000))+'<div class="dv-pair dv-trio">'+n('r1','Class 1 (%)',40)+n('r2','Class 2 (%)',30)+n('r3','Class 3 (%)',20)+'</div><p>Phần còn lại thuộc Others. Chọn mức theo băng thông đo thực tế.</p>'+f('classHost','IP máy ưu tiên (trống = không thêm rule)')+pair(s('class','QoS class',optRange(1,3,'Class ')),s('service','Dịch vụ',{'1':'Any','2':'DNS','7':'HTTPS','22':'SIP','27':'SSH'}))+'<p>Rule phân loại áp dụng chung; mỗi mục QoS có thể thêm một rule nếu cần.</p>')
}
function cfgPanel(){
 return '<div class="dv-panel" id="dv-cfg"><h2>Backup / Restore CFG · Vigor'+m+'</h2><div class="dv-notice"><strong>File CFG gốc từ DrayTek</strong><p>RouterKit không tự tạo định dạng nhị phân riêng của DrayOS. Tệp CLI hoặc TXT không dùng được với Restore. Chỉ xuất lại nguyên vẹn CFG đã được router tạo; checksum không xác nhận khả năng restore.</p></div><ol class="dv-steps"><li>Trên router thử cùng model và firmware, mở System Maintenance → '+(modern(m)?'Backup & Restore':'Configuration Backup')+', sao lưu trước khi thay đổi.</li><li>'+(modern(m)?'Áp dụng checklist trong Web UI tại chỗ.':'Áp dụng CLI từng lệnh tại chỗ; hoàn thành các mục kiểm tra Web UI.')+' Nghiệm thu kết nối rồi sao lưu lần nữa.</li><li>Chọn hai bản CFG từ thiết bị thử. Sau khi xác nhận đúng model và firmware, tải lại bản sau cấu hình để dùng Restore trên thiết bị đích tương thích. Chuẩn bị truy cập quản trị tại chỗ.</li></ol><label>Firmware chính xác của router thử<input id="dv-fw-version" placeholder="Ví dụ: 4.x.x (build)" maxlength="60" autocomplete="off"></label><label>CFG trước thay đổi<input id="dv-before" type="file" accept=".cfg"></label><p id="dv-before-info">Chưa chọn tệp.</p><label>CFG sau cấu hình<input id="dv-after" type="file" accept=".cfg"></label><p id="dv-after-info">Chưa chọn tệp.</p><label class="dv-check"><input id="dv-attest" type="checkbox"> Tôi xác nhận hai CFG do Vigor'+m+' tạo, cùng firmware với thiết bị đích, và đã kiểm tra cấu hình trên router thử.</label><p id="dv-cfg-status" role="status">Không tải tệp lên mạng. Tệp có thể chứa thông tin nhạy cảm; ưu tiên backup mã hóa nếu firmware hỗ trợ.</p><button type="button" class="btn primary" id="dv-native-save" disabled>Tải CFG sau cấu hình (nguyên gốc)</button><p>Chứng chỉ, khóa hoặc dữ liệu riêng có thể cần sao lưu riêng. Không tự Restore hoặc reboot router.</p><a class="btn" href="cfg-lab.html?model='+m+'">Mở CFG Lab · Nghiệm thu model</a></div>'
}
function draw(){
 const family=taggedWAN(m)
 cfgState.before=cfgState.after=null;cfgState.revision++
 nav.innerHTML=names.map((v,i)=>'<button data-page="'+i+'">'+(i===7&&modern(m)?'Checklist cấu hình':v)+'</button>').join('')
 box.innerHTML='<form autocomplete="off"><div class="dv-panel"><h2>Vigor'+m+'</h2><p>'+models[m][0]+'</p><a target="_blank" rel="noopener" href="https://www.draytek.com/products/vigor'+productFamily(m)+'/">Thông số dòng máy ↗</a><p>Chỉ sửa các WAN được chọn. Kiểm tra số WAN và bật cổng tương ứng trên router trước khi chạy lệnh.</p>'+
 (m==='2928be'?selectD('combo','WAN combo 10G',{'2':'P2 SFP+ (WAN2)','3':'P3 RJ45 (WAN3)'})+'<p>Chỉ chọn một WAN combo. P5 giữ LAN trong hồ sơ hiện tại; xác minh firmware trước khi đổi vai trò.</p>':'')+models[m][1].map((v,i)=>'<hr>'+selectD('type'+i,m==='2865'?'WAN '+(i+1)+' · '+v:m==='3910'?'WAN '+(i+1):v,{'':'Giữ nguyên',dhcp:'IP động (DHCP)',ppp:'PPPoE',static:'IP tĩnh'})+
 '<div data-case="ppp">'+(modern(m)?'<p>Nhập thông tin PPPoE trực tiếp trên router.</p>':pair(field('user'+i,'Tài khoản'),field('pass'+i,'Mật khẩu','','password'))+'<p>CLI hỗ trợ 1–49 ký tự chữ, số và _ @ . + ! % = - (không bắt đầu bằng dấu trừ).</p>')+'</div><div data-case="static">'+pair(field('ip'+i,'IPv4 WAN'),field('prefix'+i,'Tiền tố CIDR','24'))+field('gw'+i,'Gateway')+'</div>'+(family?'<div data-case="tag">'+field('tag'+i,'VLAN nhà mạng · trống để giữ nguyên')+'</div>':'')).join('')+
 (family?'<hr>'+selectD('lb','Cân bằng tải',{'':'Giữ nguyên',ip:'Theo IP',session:'Theo phiên'}):'')+
 (legacy2926(m)?'<p>DrayOS 3.x · P5 chuyển WAN2/LAN trong Web UI. Chọn đúng firmware; Firewall, NAT và WAN2 QoS dùng checklist Web UI, do cú pháp CLI 2926 khác 2927. Không tự reboot.</p>':'')+
 (m==='2865'?'<p>Thiết lập DSL và thông số đường dây trong Web UI trước.</p>':'')+
 '</div><div class="dv-panel"><h2>Mạng nội bộ LAN1</h2>'+selectD('lan','Địa chỉ LAN',{'':'Giữ nguyên',yes:'Cấu hình LAN1'})+'<div id="dv-local">'+pair(field('router','IP router','192.168.1.1'),field('bits','Tiền tố CIDR','24'))+selectD('pool','Máy chủ DHCP',{on:'Bật',off:'Tắt'})+'<div id="dv-pool">'+pair(field('start','IP bắt đầu','192.168.1.20'),field('end','IP kết thúc','192.168.1.200'))+'</div>'+pair(field('dns','DNS chính'),field('alt','DNS phụ'))+'<p>Để trống cả hai DNS để giữ nguyên. Đổi IP LAN có thể ngắt phiên quản trị.</p></div></div>'+
 advancedPanels()+
 '<div class="dv-panel"><h2>'+ (modern(m)?'Checklist DrayOS 5':'Lệnh CLI')+' · Vigor'+m+'</h2><p>'+ (modern(m)?'Thực hiện checklist Web UI trên router thử; không tạo CLI hoặc CFG chưa xác minh.':'Chỉ áp dụng trên DrayOS có cú pháp tương ứng. Thử trên thiết bị dự phòng cô lập, sao lưu CFG trước, đối chiếu help và chạy từng dòng. Không paste toàn bộ vào router đang phục vụ. Thay đổi LAN có thể ngắt phiên.')+'</p><p id="dv-warn" role="status"></p><pre id="dv-code"></pre><label class="dv-check"><input type="checkbox" id="dv-show"> Hiện mật khẩu PPPoE / VPN PSK</label><p>Tệp và clipboard có thể chứa bí mật dạng rõ. Không dùng với Restore CFG.</p><div id="dv-checklist" hidden><h3>Việc phải kiểm tra / hoàn thành trong Web UI</h3><output id="dv-checks"></output><button type="button" class="btn" id="dv-check-save">Tải checklist .txt</button><label class="dv-check"><input id="dv-cli-ack" type="checkbox"> Đã đọc checklist, có sao lưu và sẽ thử trên router dự phòng.</label></div><button type="button" class="btn" id="dv-copy">Sao chép</button> <button type="button" class="btn primary" id="dv-export">Tải lệnh CLI</button></div></form>'+cfgPanel()+'<div id="dv-next"><button class="btn primary" type="button">Tiếp theo</button></div>'
 if(modern(m)){for(const id of ['code','show','copy','export','cli-ack']){const e=el(id);(e.closest('label')||e).hidden=true}el('show').closest('label').nextElementSibling.hidden=true;}
 const form=box.querySelector('form')
 form.onsubmit=e=>e.preventDefault()
 for(let i=0;i<3;i++){
  form.elements.namedItem('vlan'+i+'_slot').value=String(i+1)
  form.elements.namedItem('vlan'+i+'_trunk').value=''
  form.elements.namedItem('vlan'+i+'_lan').value=String(i+2)
  form.elements.namedItem('fw'+i+'_dir').value='2'
  form.elements.namedItem('fw'+i+'_action').value='1'
  form.elements.namedItem('fw'+i+'_log').value='1'
  form.elements.namedItem('qos'+i+'_direction').value='3'
 }
 for(const [k,v] of Object.entries(memory[m]||{}))if(form.elements.namedItem(k))form.elements.namedItem(k).value=v
 view()
}
function view(){
 opt.hidden=page!==9;box.hidden=page===9
 nav.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===page)))
 box.querySelectorAll('.dv-panel').forEach((p,i)=>p.hidden=i!==page)
 el('next').hidden=page>=7
 el('show').checked=false
 refreshD()
}
function refreshD(){
 const c=Object.fromEntries(new FormData(box.querySelector('form')))
 memory[m]=Object.fromEntries(Object.entries(c).filter(([k])=>!k.startsWith('pass')&&!/^vpn\d+_key$/.test(k)))
 box.querySelectorAll('[data-case]').forEach((d,i)=>{
 const v=d.parentNode.querySelectorAll('select[name^=type]')[Math.floor(i/(taggedWAN(m)?3:2))].value
 d.hidden=d.dataset.case==='tag'?!v:d.dataset.case!==v
 })
 box.querySelectorAll('[data-advanced]').forEach(d=>d.hidden=!c[d.dataset.advanced+'mode'])
 el('local').hidden=!c.lan;el('pool').hidden=c.pool!=='on'
 let code='',msg='',checks=[]
 try{code=compile(m,c);checks=A.compile(m,c).checks;if(!code)msg=checks.length?'Cấu hình này cần thực hiện trong Web UI. Tải checklist bên dưới; không sinh CLI chưa xác minh.':'Chọn cấu hình từ các danh mục để tạo lệnh.'}catch(e){msg=e.message}
 el('warn').textContent=msg
 el('checklist').hidden=!checks.length
 el('checks').textContent=checks.map((x,i)=>(i+1)+'. '+x).join('\n\n')
 el('copy').disabled=el('export').disabled=!code||(checks.length>0&&!el('cli-ack').checked)
 el('code').textContent=el('show').checked?code:A.maskCLI(code)
 return code
}
function download(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function cfgUpdate(){
 const b=cfgState.before,a=cfgState.after
 const compatible=b&&a&&b.hash!==a.hash&&el('fw-version').value.trim()&&el('attest').checked
 el('native-save').disabled=!compatible
 el('cfg-status').textContent=b&&a&&b.hash===a.hash?'Hai tệp giống nhau theo SHA-256. Chưa có bằng chứng thay đổi; kiểm tra lại bản sau.':compatible?'Sẵn sàng tải lại CFG nguyên gốc. Kiểm tra tương thích và mật khẩu backup trước Restore.':'Cần hai CFG khác nhau, firmware chính xác và xác nhận. Tệp chỉ được đọc tại thiết bị này.'
}
async function readCFG(which,input){
 const revision=cfgState.revision, file=input.files[0]
 const info=el(which+'-info');cfgState[which]=null;el('attest').checked=false;cfgUpdate()
 if(!file){info.textContent='Chưa chọn tệp.';return}
 if(!A.safeFilename(file.name,file.size)){info.textContent='Chọn CFG không rỗng, tối đa 32 MiB, tên hợp lệ.';return}
 info.textContent='Đang tính SHA-256 trên thiết bị…'
 try{
  const bytes=await file.arrayBuffer(),hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(b=>b.toString(16).padStart(2,'0')).join('')
  if(revision!==cfgState.revision||input.files[0]!==file)return
  cfgState[which]={file,hash}
  info.textContent=file.name+' · '+file.size.toLocaleString('vi-VN')+' byte · SHA-256: '+hash
  cfgUpdate()
 }catch(e){if(revision===cfgState.revision&&input.files[0]===file)info.textContent='Không đọc/hash được tệp. Dùng HTTPS hoặc trình duyệt tương thích.'}
}
nav.onclick=e=>{if(e.target.dataset.page){page=+e.target.dataset.page;view()}}
box.oninput=e=>{
 if(e.target.closest('#dv-cfg')){if(e.target===el('fw-version'))el('attest').checked=false;cfgUpdate();return}
 if(e.target.name)el('cli-ack').checked=false
 refreshD()
}
box.onchange=e=>{
 if(e.target===el('before')||e.target===el('after')){readCFG(e.target===el('before')?'before':'after',e.target);return}
 if(e.target.closest('#dv-cfg')){cfgUpdate();return}
 if(e.target.name)el('cli-ack').checked=false
 refreshD()
}
box.onclick=async e=>{
 if(e.target.closest('#dv-next')){page++;view();nav.scrollIntoView();return}
 if(e.target===el('native-save')){cfgUpdate();if(!e.target.disabled)download(cfgState.after.file,cfgState.after.file.name);return}
 if(e.target===el('check-save')){download(new Blob(['\ufeffVigor'+m+' · Checklist\n'+el('checks').textContent],{type:'text/plain;charset=utf-8'}),'Vigor'+m+'-kiem-tra.txt');return}
 if(!['dv-copy','dv-export'].includes(e.target.id))return
 const code=refreshD();if(!code||e.target.disabled)return
 if((code.includes(' -p ')||code.includes(' ipsec_out '))&&!confirm('Bản xuất chứa mật khẩu hoặc PSK rõ. Tiếp tục?'))return
 if(e.target===el('copy')){
 try{await navigator.clipboard.writeText(code);el('warn').textContent='Đã sao chép lệnh.'}catch{el('warn').textContent='Không thể chép. Dùng nút tải lệnh.'}
 }else download(new Blob([code+'\n'],{type:'text/plain'}),'Vigor'+m+'-CLI.txt')
}
const requested=new URLSearchParams(location.search).get('model')
choose(Object.hasOwn(models,requested)?requested:m)
})()
