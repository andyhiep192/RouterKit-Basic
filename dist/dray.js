'use strict'
;(()=>{
const models={
 2915:['1 WAN Gigabit · 1 WAN/LAN · 3 LAN cố định',['WAN 1','WAN 2'],[1000,1000]],
 '2927F':['WAN 1 SFP · WAN 2 Ethernet · 5 LAN Gigabit',['WAN 1 SFP','WAN 2'],[1000,1000]],
 '2927ac':['2 WAN Gigabit · 5 LAN · Wi-Fi 5 hai băng tần',['WAN 1','WAN 2'],[1000,1000]],
 2927:['1 WAN Gigabit cố định · 1 WAN/LAN Gigabit · 5 LAN Gigabit',['WAN 1','WAN 2'],[1000,1000]],
 2865:['1 DSL · 1 WAN/LAN Gigabit · 5 LAN Gigabit',['DSL','Ethernet'],[null,1000]],
 3910:['8 WAN/LAN gồm 2 SFP+ 10G, 2 Ethernet 2.5G và 4 Gigabit · 4 LAN Gigabit',Array.from({length:8},(_,i)=>'Đường '+(i+1)),[10000,10000,2500,2500,1000,1000,1000,1000]]
}
function plan(m,mode,lines,groups){
 const errors=[],limits=models[m][2],notes=[]
 if(!lines.length||lines.length>limits.length||mode==='single'&&lines.length!==1||mode!=='single'&&lines.length<2)errors.push('Kiểm tra số đường truyền.')
 const valid=n=>Number.isInteger(n)&&n>0
 const rates=lines.map(([name,d,u])=>{
 if(!valid(d)||!valid(u))errors.push(name+' cần tốc độ nguyên dương theo Mbps.')
 return Math.max(d,u)})
 if(m==='3910')notes.push('Gán đường nhanh nhất cho SFP+ phù hợp module, tiếp đến cổng 2.5G. Số đường là thứ tự ưu tiên, không phải số cổng.')
 if(rates.some((v,i)=>(m==='2865'?lines[i][0]==='Ethernet'&&v>1000:v>limits[i])))errors.push('Tốc độ vượt khả năng cổng. Kiểm tra tốc độ hoặc xếp đường nhanh trước.')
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
 const text=['Vigor'+m+' · '+({single:'Một WAN',balance:'Cân bằng tải',fail:'Dự phòng'})[mode],models[m][0],'','1. WAN · Internet Access']
 lines.forEach(([name,d,u],i)=>text.push(name+' ↓ '+d+' / ↑ '+u+' Mbps · '+(mode==='fail'&&i?'Dự phòng '+i:shares[i].toFixed(1)+'%')))
 text.push(...notes,mode==='balance'?'Tỷ lệ theo tốc độ tải xuống, dùng để tham khảo khi đặt trọng số. Giữ phiên POS/ngân hàng trên một WAN bằng Route Policy. Không cộng tốc độ một phiên.':mode==='fail'?'Đặt đường đầu làm chính. Bật kiểm tra kết nối Internet, thử ngắt từng đường và kiểm tra khi phục hồi.':'Kiểm tra kiểu kết nối và VLAN với nhà mạng trước khi đổi WAN.','','2. LAN · General Setup / VLAN')
 groups.forEach(([name,id,oct,n],i)=>{
 const base='192.168.'+oct+'.'
 text.push(name+' · VLAN '+id+' · LAN '+(i+1)+'\nGateway '+base+'1/24 · DHCP '+base+'20–'+base+Math.min(254,19+Math.ceil(n*1.2))+' ('+n+' máy)')
 if(n>195)text.push('Ít hơn 20% dự phòng DHCP. Cân nhắc chia subnet.')
 })
 text.push('Kiểm tra trùng mạng WAN, VPN và LAN cũ. Giữ cổng quản trị riêng. Gắn thẻ VLAN trên trunk tới switch/AP, để cổng thiết bị đầu cuối ở chế độ untagged đúng VLAN.','','3. Firewall và QoS','Tắt định tuyến liên LAN không cần thiết. Chặn khách truy cập mạng nội bộ và trang quản trị. Chỉ cho camera tới đầu ghi và dịch vụ cần thiết. Ưu tiên POS, thoại và giới hạn tải khách khi nghẽn.','Mốc thử giới hạn tổng tải lên từng đường ở 90% tốc độ đo được, sau đó đo lại độ trễ khi tải nặng.',...lines.map(([k,d,u])=>k+' · '+(u*.9).toFixed(1)+' Mbps'),'','Sao lưu trước khi chỉnh. Kiểm tra DHCP, cách ly VLAN và truy cập quản trị tại chỗ trước khi đưa vào dùng.')
 return {text:text.join('\n'),shares}
}
if(typeof module!=='undefined'){module.exports=Object.assign(plan,{compile});return}
const root=document.getElementById('draytek'),el=id=>root.querySelector('#dv-'+id)
const num=(id,label,v)=>'<label>'+label+'<input type="number" inputmode="numeric" id="dv-'+id+'" value="'+v+'"></label>'
const groups=['Quản trị','POS','Khách','Camera']
root.innerHTML='<h1>Cấu hình DrayTek</h1><div class="dv-cards">'+[2927,2915,'2927F','2927ac',2865,3910].map(m=>'<button data-model="'+m+'"><img src="routers/v'+m+'.webp" alt="">Vigor'+m+'</button>').join('')+'</div><div id="dv-nav"></div><div id="dv-config"></div><div id="dv-opt" class="dv-grid" hidden><div class="dv-panel"><h2 id="dv-name"></h2><p id="dv-spec"></p><a id="dv-link" target="_blank" rel="noopener">Thông số DrayTek ↗</a><hr><label>Chế độ WAN<select id="dv-mode"><option value="single">Một WAN</option><option value="fail">Dự phòng</option><option value="balance">Cân bằng tải</option></select></label><div id="dv-wan"></div><hr><h2>Phân vùng mạng</h2><p>Mỗi mạng dùng 192.168.x.0/24. Nhập số máy kết nối cùng lúc để tính dải DHCP.</p>'+groups.map((g,i)=>'<strong>'+g+'</strong><div class="dv-pair" style="grid-template-columns:1fr 1fr 1fr">'+num('v'+i,'VLAN',10+i*10)+num('x'+i,'Số x',10+i*10)+num('n'+i,'Số máy',[10,8,80,16][i])+'</div>').join('')+'</div><div class="dv-panel"><h2>Phương án cấu hình</h2><p>Dữ liệu ban đầu là ví dụ. Nhập tốc độ đo thực tế. Áp dụng thủ công trong Web UI theo firmware của thiết bị.</p><div class="dv-meter" id="dv-meter"></div><output id="dv-out" aria-live="polite"></output><button class="btn primary" id="dv-save">Tải hướng dẫn .txt</button></div></div>'
let m='2927',count=2,first=0
const cache={},mode=()=>el('mode').value
function rows(){
 const names=models[m][1],single=mode()==='single'
 el('wan').innerHTML=(single&&m==='2865'?'<label>Đầu vào<select id="dv-first"><option value="0">DSL</option><option value="1" '+(first?'selected':'')+'>Ethernet</option></select></label>':'')+(!single&&m==='3910'?'<label>Số WAN<select id="dv-count">'+names.slice(1).map((_,i)=>'<option '+(count===i+2?'selected':'')+'>'+(i+2)+'</option>').join('')+'</select></label>':'')+names.map((name,i)=>'<div id="dv-row'+i+'"><p>'+name+'</p><div class="dv-pair">'+num('d'+i,'Tải xuống (Mbps)',cache[m+'d'+i]??(i?100:200))+num('u'+i,'Tải lên (Mbps)',cache[m+'u'+i]??(i?30:50))+'</div></div>').join('')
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
 el('link').href='https://www.draytek.com/products/vigor'+m+'/'
 rows()
}
root.addEventListener('input',e=>{e.stopPropagation();if(e.target.tagName==='INPUT')update()})
root.addEventListener('change',e=>{e.stopPropagation();if(e.target===el('mode'))rows();else{if(e.target===el('count'))count=+e.target.value;if(e.target===el('first'))first=+e.target.value;update()}})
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
 const cmds=[],ranges=[],selected=[],family=model.startsWith('2927')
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
 cmds.push('wan lb '+(c.lb==='ip'?'IP':'session'),'wan lb wan1 on','wan lb wan2 on')
 }
 if(c.lan==='yes'){
 const n=network(c.router,c.bits)
 if(c.pool==='on'){
 const a=address(c.start),b=address(c.end)
 if(a<=n.lo||b>=n.hi||b<a||b-a>=254||a<=n.ip&&b>=n.ip)fail('Dải DHCP phải cùng LAN, tối đa 254 địa chỉ và loại trừ IP router.')
 cmds.push('srv dhcp startip '+c.start,'srv dhcp ipcnt '+(b-a+1),'srv dhcp gateway '+c.router,'srv dhcp on')
 }else if(c.pool==='off')cmds.push('srv dhcp off')
 if(c.dns||c.alt){
 address(c.dns);address(c.alt)
 cmds.push('srv dhcp dns1 lan1 '+c.dns,'srv dhcp dns2 lan1 '+c.alt,'srv dhcp frcdnsmanl on')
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
function draw(){
 const family=m.startsWith('2927')
 nav.innerHTML=['Thiết bị & WAN','LAN & DHCP','Xuất lệnh CLI','Tối ưu mạng'].map((v,i)=>'<button data-page="'+i+'">'+v+'</button>').join('')
 box.innerHTML='<form autocomplete="off"><div class="dv-panel"><h2>Vigor'+m+'</h2><p>'+models[m][0]+'</p><a target="_blank" rel="noopener" href="https://www.draytek.com/products/vigor'+(family?'2927':m)+'/">Thông số dòng máy ↗</a><p>Chỉ sửa các WAN được chọn. Kiểm tra số WAN và bật cổng tương ứng trên router trước khi chạy lệnh.</p>'+
 models[m][1].map((v,i)=>'<hr>'+selectD('type'+i,m==='2865'?'WAN '+(i+1)+' · '+v:m==='3910'?'WAN '+(i+1):v,{'':'Giữ nguyên',dhcp:'IP động (DHCP)',ppp:'PPPoE',static:'IP tĩnh'})+
 '<div data-case="ppp">'+pair(field('user'+i,'Tài khoản'),field('pass'+i,'Mật khẩu','','password'))+'<p>CLI hỗ trợ 1–49 ký tự chữ, số và _ @ . + ! % = - (không bắt đầu bằng dấu trừ).</p></div><div data-case="static">'+pair(field('ip'+i,'IPv4 WAN'),field('prefix'+i,'Tiền tố CIDR','24'))+field('gw'+i,'Gateway')+'</div>'+(family?'<div data-case="tag">'+field('tag'+i,'VLAN nhà mạng · trống để giữ nguyên')+'</div>':'')).join('')+
 (family?'<hr>'+selectD('lb','Cân bằng tải',{'':'Giữ nguyên',ip:'Theo IP',session:'Theo phiên'}):'')+
 (m==='2865'?'<p>Thiết lập DSL và thông số đường dây trong Web UI trước.</p>':'')+
 '</div><div class="dv-panel"><h2>Mạng nội bộ LAN1</h2>'+selectD('lan','Địa chỉ LAN',{'':'Giữ nguyên',yes:'Cấu hình LAN1'})+'<div id="dv-local">'+pair(field('router','IP router','192.168.1.1'),field('bits','Tiền tố CIDR','24'))+selectD('pool','Máy chủ DHCP',{on:'Bật',off:'Tắt'})+'<div id="dv-pool">'+pair(field('start','IP bắt đầu','192.168.1.20'),field('end','IP kết thúc','192.168.1.200'))+'</div>'+pair(field('dns','DNS chính'),field('alt','DNS phụ'))+'<p>Để trống cả hai DNS để giữ nguyên. Đổi IP LAN có thể ngắt phiên quản trị.</p></div></div>'+
 '<div class="dv-panel"><h2>Lệnh CLI · Vigor'+m+'</h2><p>Chỉ áp dụng cho DrayOS có cú pháp tương ứng. Sao lưu CFG, kiểm tra trợ giúp CLI và chạy từng dòng tại chỗ. Thay đổi LAN có thể ngắt kết nối. Một số lệnh DHCP cần khởi động lại thủ công.</p><p id="dv-warn" role="status"></p><pre id="dv-code"></pre><label><input type="checkbox" id="dv-show"> Hiện mật khẩu PPPoE</label><p>Tệp và clipboard chứa mật khẩu rõ. Không dùng với Restore CFG.</p><button type="button" class="btn" id="dv-copy">Sao chép</button> <button type="button" class="btn primary" id="dv-export">Tải lệnh CLI</button></div></form><div id="dv-next"><button class="btn primary" type="button">Tiếp theo</button></div>'
 const form=box.querySelector('form')
 form.onsubmit=e=>e.preventDefault()
 for(const [k,v] of Object.entries(memory[m]||{}))if(form.elements.namedItem(k))form.elements.namedItem(k).value=v
 if(page===2)page=0
 view()
}
function view(){
 opt.hidden=page!==3;box.hidden=page===3
 nav.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===page)))
 box.querySelectorAll('.dv-panel').forEach((p,i)=>p.hidden=i!==page)
 el('next').hidden=page>=2
 el('show').checked=false
 refreshD()
}
function refreshD(){
 const c=Object.fromEntries(new FormData(box.querySelector('form')))
 memory[m]=Object.fromEntries(Object.entries(c).filter(([k])=>!k.startsWith('pass')))
 box.querySelectorAll('[data-case]').forEach(d=>{
 const t=d.previousElementSibling
 const v=d.parentNode.querySelectorAll('select[name^=type]')[Math.floor([...box.querySelectorAll('[data-case]')].indexOf(d)/(m.startsWith('2927')?3:2))].value
 d.hidden=d.dataset.case==='tag'?!v:d.dataset.case!==v
 })
 el('local').hidden=!c.lan;el('pool').hidden=c.pool!=='on'
 let code='',msg=''
 try{code=compile(m,c);if(!code)msg='Chọn WAN hoặc bật cấu hình LAN1 để tạo lệnh.'}catch(e){msg=e.message}
 el('warn').textContent=msg
 el('copy').disabled=el('export').disabled=!code
 el('code').textContent=el('show').checked?code:code.replace(/ -p \S+/g,' -p ••••••')
 return code
}
nav.onclick=e=>{if(e.target.dataset.page){page=+e.target.dataset.page;view()}}
box.oninput=box.onchange=refreshD
box.onclick=async e=>{
 if(e.target.closest('#dv-next')){page++;view();nav.scrollIntoView();return}
 if(!['dv-copy','dv-export'].includes(e.target.id))return
 const code=refreshD();if(!code)return
 if(code.includes(' -p ')&&!confirm('Bản xuất chứa mật khẩu PPPoE rõ. Tiếp tục?'))return
 if(e.target===el('copy')){
 try{await navigator.clipboard.writeText(code);el('warn').textContent='Đã sao chép lệnh.'}catch{el('warn').textContent='Không thể chép. Dùng nút tải lệnh.'}
 }else{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([code+'\n'],{type:'text/plain'}));a.download='Vigor'+m+'-CLI.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
 }
}
choose(m)
})()
