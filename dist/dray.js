'use strict'
;(()=>{
const models={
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
if(typeof module!=='undefined'){module.exports=plan;return}
const root=document.getElementById('draytek'),el=id=>root.querySelector('#dv-'+id)
const num=(id,label,v)=>'<label>'+label+'<input type="number" inputmode="numeric" id="dv-'+id+'" value="'+v+'"></label>'
const groups=['Quản trị','POS','Khách','Camera']
root.innerHTML='<h1>Tối ưu mạng DrayTek</h1><div class="dv-cards">'+[2927,2865,3910].map(m=>'<button data-model="'+m+'"><img src="routers/v'+m+'.webp" alt="">Vigor'+m+'</button>').join('')+'</div><div class="dv-grid"><div class="dv-panel"><h2 id="dv-name"></h2><p id="dv-spec"></p><a id="dv-link" target="_blank" rel="noopener">Thông số DrayTek ↗</a><hr><label>Chế độ WAN<select id="dv-mode"><option value="single">Một WAN</option><option value="fail">Dự phòng</option><option value="balance">Cân bằng tải</option></select></label><div id="dv-wan"></div><hr><h2>Phân vùng mạng</h2><p>Mỗi mạng dùng 192.168.x.0/24. Nhập số máy kết nối cùng lúc để tính dải DHCP.</p>'+groups.map((g,i)=>'<strong>'+g+'</strong><div class="dv-pair" style="grid-template-columns:1fr 1fr 1fr">'+num('v'+i,'VLAN',10+i*10)+num('x'+i,'Số x',10+i*10)+num('n'+i,'Số máy',[10,8,80,16][i])+'</div>').join('')+'</div><div class="dv-panel"><h2>Phương án cấu hình</h2><p>Dữ liệu ban đầu là ví dụ. Nhập tốc độ đo thực tế. Áp dụng thủ công trong Web UI theo firmware của thiết bị.</p><div class="dv-meter" id="dv-meter"></div><output id="dv-out" aria-live="polite"></output><button class="btn primary" id="dv-save">Tải hướng dẫn .txt</button></div></div>'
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
 m=k;count=2;first=0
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
choose(m)
})()
