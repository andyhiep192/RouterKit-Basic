'use strict'
const suiteBtn=(a,t,i='',cl='btn')=>btn('suite:'+a,t,i,cl)
function picker(id,title,accept='.json'){
 return '<input type="file" id="'+id+'" data-suite="1" hidden accept="'+accept+'">'+suiteBtn('file:'+id,title,'folder')
}
function textEntry(id,title,value='',placeholder='',type='text'){
 return '<label class="field">'+title+'<input type="'+type+'" id="'+id+'" value="'+esc(value)+'" placeholder="'+esc(placeholder)+'" autocomplete="off" maxlength="160"></label>'
}
function wanRatios(){
 const unit=pccShares(s.wans),total=unit.reduce((a,b)=>a+b,0)
 const active=s.mode==='pcc'
 return (active?'<h3>Phân bổ PCC · '+unit.join(' : ')+'</h3>'+desc('Ước lượng theo số kết nối. Tối đa 32 phần, làm tròn khi cần. Tốc độ một phiên phụ thuộc đường truyền đã chọn.'):'')+
 '<div class="ratios">'+s.wans.map((w,i)=>'<div><b>WAN '+(i+1)+(w.label?' · '+esc(w.label):'')+'</b>'+(active?'<progress max="'+total+'" value="'+unit[i]+'"></progress><strong>'+Number((unit[i]/total*100).toFixed(1))+'%</strong>':'')+'<small>'+esc(s.health?probeIPs(w,i).join(' · '):w.type==='pppoe'?'Theo phiên PPPoE':w.type==='lte'?'Theo modem':'Theo gateway')+'</small></div>').join('')+'</div>'+desc('FastTrack tự tắt khi dùng nhiều WAN.')
}
function editArea(id,title){
 return '<label class="field">'+title+'<textarea spellcheck="false" id="'+id+'" placeholder="Dán /export không kèm show-sensitive">'+esc(state3[id])+'</textarea></label><div class="tools">'+picker(id+'File','Chọn .rsc','.rsc,.txt')+suiteBtn('current:'+id,'Từ biểu mẫu · ẩn bí mật','code','link')+'</div>'
}
function reviewPage(){
 return section('shield','Rà soát cấu hình RouterOS',desc('Phân tích cục bộ, không chạy lệnh. Kiểm tra VLAN, IP, DHCP, NAT, firewall, FastTrack, cổng WAN và PCC. Dùng bản export đầy đủ để giảm cảnh báo nhầm.')+grid(full(editArea('left','Cấu hình cần kiểm tra')))+
 '<div class="end">'+suiteBtn('demo','Thử bản mẫu')+suiteBtn('clear','Xóa nội dung')+suiteBtn('audit','Phân tích','shield','btn primary')+'</div>')+'<div id="report"></div>'
}
function diffPage(){
 return section('nat','Đối chiếu hai bản cấu hình',desc('Lệnh được chuẩn hóa theo tham số. Thay đổi tham số hiện thành một dòng bỏ và một dòng thêm. So sánh thứ tự firewall, queue và routing rule. Bỏ qua các trường ẩn, chú thích và thân script.')+grid(editArea('left','Trước thay đổi'),editArea('right','Sau thay đổi'))+'<div class="end">'+suiteBtn('swap','Đảo hai bản','nat')+suiteBtn('clear','Xóa nội dung')+suiteBtn('diff','So sánh lệnh','code','btn primary')+'</div>')+'<div id="report"></div>'
}
function analyze(){
 const a=inspectRsc(state3.left),f=a.findings,critical=f.filter(v=>v.level===2).length
 $('report').innerHTML=section('pulse','Kết quả · '+a.commands+' lệnh',desc(critical+' mục ưu tiên · '+(f.length-critical)+' lưu ý · bỏ qua '+a.skipped+' dòng script hoặc cú pháp phức tạp.')+(f.length?f.slice(0,100).map(v=>'<div class="finding"><span class="badge '+(v.level===2?'bad':'')+'">'+(v.line?'Dòng '+v.line:'Toàn file')+'</span><div><b>'+esc(v.title)+'</b>'+desc(esc(v.tip))+'</div></div>').join(''):'<div class="ok">Chưa phát hiện vấn đề theo các quy tắc hiện có.</div>')+hint('Hiển thị tối đa 100 mục. Các nhận xét cần được đối chiếu với cấu hình thực tế.'),suiteBtn('auditfile','Tải báo cáo','download','link'))
}
function compareViews(){
 const {changes,skipped}=compareRsc(state3.left,state3.right)
 const kinds={add:'Thêm',del:'Bỏ',move:'Đổi thứ tự'}
 $('report').innerHTML=section('code','Khác biệt',desc(Object.entries(kinds).map(([k,l])=>l+' '+changes.filter(a=>a.kind===k).length).join(' · ')+' · Bỏ qua '+skipped+' dòng phức tạp')+(changes.length?'<div class="diffs">'+changes.slice(0,500).map(c=>'<div class="'+c.kind+'"><b>'+kinds[c.kind]+' · '+(c.old?c.old+' → ':'')+c.line+'</b><code>'+esc(c.body)+'</code></div>').join('')+'</div>'+hint('Tối đa 500 dòng trên màn hình. Báo cáo tải về chứa toàn bộ khác biệt đã chuẩn hóa. Kiểm tra trước khi chia sẻ.'):'<div class="ok">Các lệnh đã so sánh giống nhau.</div>'),suiteBtn('difffile','Tải khác biệt','download','link'))
}
function mapPage(){
 const connections=s.wans.map((w,i)=>({title:w.label||'WAN '+(i+1),sub:(w.type==='lte'?'lte1':w.port)+' · '+w.type.toUpperCase(),tag:w.tag?'VLAN '+w.tag:s.mode==='pcc'?'PCC':s.mode==='fail'?(i?'Dự phòng '+i:'Ưu tiên'):modes[s.mode],tab:1}))
 const ports=r=>names(s.model).filter(p=>active(s,p)===r)
 const inside=[{title:s.bridge,sub:s.lan.ip,tag:[...ports('lan'),...wifiNetworks(s).filter(w=>!w.vid).map(w=>w.ssid)].join(', ')||'Thiếu cổng LAN',tab:2},
 ...s.vlans.map(v=>({title:v.name+' · VLAN '+v.id,sub:v.ip,tag:[...ports('trunk'),...ports('access').filter(p=>s.roles[p].id===v.id),...wifiNetworks(s).filter(w=>w.vid===v.id).map(w=>w.ssid)].join(', ')||'Chưa gán cổng',tab:2})),
 ...s.tunnels.map(t=>({title:t.name||'VPN',sub:t.host,tag:t.type==='wg'?'WireGuard':'L2TP',tab:6}))]
 if(s.wg)inside.push({title:'WireGuard',sub:s.wgIp,tag:s.peers.length+' peer',tab:15})
 if(s.l2tp)inside.push({title:'L2TP/IPsec',sub:s.l2addr,tag:s.l2pool,tab:6})
 function nodes(data){return data.map(d=>'<button data-act="go:'+d.tab+'"><strong>'+esc(d.title)+'</strong><span>'+esc(d.sub)+'</span><small>'+esc(d.tag)+'</small></button>').join('')}
 const errors=validate(s).errors
 return section('lan','Sơ đồ theo cấu hình',desc('Chọn một nhánh để chỉnh thông số. Sơ đồ mô tả cấu hình dự kiến, không phản ánh tình trạng trực tuyến.')+
 '<div class="diagram"><div class="tree uplinks">'+nodes(connections)+'</div><button class="central" data-act="go:0"><img src="'+photo(s.model)+'" alt=""><strong>'+esc(s.identity)+'</strong><small>'+esc(devices[s.model].name)+'</small></button><div class="tree locals">'+nodes(inside)+'</div></div>'+
 (errors.length?errors.map(r=>notice(r,true)).join(''):'')+hint('Cổng không sử dụng · '+(ports('off').join(', ')||'Không có')),suiteBtn('simulation','Thử mất WAN','pulse','link'))+
 section('dns','Mạng nội bộ', [s.lan,...s.vlans].map((v,i)=>'<div class="finding"><b>'+esc(i?'VLAN '+v.id:'LAN')+'</b><span>'+esc(v.ip)+' · '+(v.dhcp?'DHCP '+esc(v.start)+' – '+esc(v.end):'DHCP tắt')+desc(esc(v.via?'Qua VPN '+v.via:'Qua WAN')+(v.isolated?' · Cô lập LAN':''))+'</span></div>').join(''))
}
function fleetPage(){
 let rows
 try{rows=validatedProfiles(profiles())}catch(e){return section('folder','Kho thiết bị',desc(esc(e.message)))}
 const branches=[...new Set(rows.map(r=>r.branch))]
 return section('folder','Lưu phiên bản cấu hình',desc('Lưu riêng từng router theo chi nhánh trên trình duyệt này. Không lưu mật khẩu, khóa riêng hay token. Khi mở lại, nhập các bí mật và kiểm tra trước khi xuất.')+
 grid(textEntry('branch','Tên chi nhánh',state3.branch,'Ví dụ CHXD Túy Loan'),'<div class="fleetDevice"><b>'+esc(s.identity)+'</b>'+desc(esc(devices[s.model].name)+' · '+esc(rosVersions[s.ros])+' · '+esc(s.lan.ip))+'</div>')+'<div class="end">'+suiteBtn('savebranch','Lưu phiên bản','save','btn primary')+'</div>')+
 section('router',branches.length+' chi nhánh · '+rows.length+' phiên bản','<div class="tools">'+picker('catalogFile','Nhập kho')+suiteBtn('allbranches','Tải kho JSON','download')+'</div>'+(rows.length?branches.map(b=>'<h3 class="branchTitle">'+esc(b)+'</h3>'+rows.filter(r=>r.branch===b).map(r=>{const st=r.data.project;return '<div class="profile"><img src="'+photo(st.model)+'" alt=""><div><b>'+esc(st.identity)+'</b>'+desc(esc(st.model)+' · '+esc(rosVersions[st.ros])+' · '+st.wans.length+' WAN · '+esc(st.lan.ip))+hint(formatDate(r.time))+'</div><div class="tools">'+suiteBtn('load:'+r.id,'Mở','folder')+suiteBtn('version:'+r.id,'So với hiện tại','','link')+suiteBtn('delete:'+r.id,'Xóa','','link delete')+'</div></div>'}).join('')).join(''):desc('Chưa có hồ sơ. Đặt tên ở trên để lưu cấu hình đang mở.'))+hint('Kho dùng cho quản lý hồ sơ ngoại tuyến. Tải JSON trước khi đổi máy hoặc xóa dữ liệu trình duyệt.'))
}
function qrPage(){
 if(is6(s))return section('key','WireGuard QR',desc('WireGuard không có trên RouterOS 6.49.x. Dùng L2TP/IPsec hoặc chọn hồ sơ RouterOS 7 nếu router đang chạy v7.'),btn('go:6','Mở VPN','key','link'));
 const net=subnet(s.wgIp)
 const free=net?Array.from({length:Math.min(net.hi-net.lo-1,205)},(_,i)=>dotted(net.lo+1+i)).find(x=>x!==net.a&&!s.peers.some(p=>p.ip===x)):''
 return section('key','WireGuard cho iPhone',desc('Tạo khóa X25519 và QR ngay trong trình duyệt. Mỗi lần tạo dùng một khóa mới. Không gửi ảnh QR hoặc file .conf cho người khác.')+
 grid(full('<label class="field">Router đích<select id="qrMode"><option value="new">Router trong biểu mẫu · tạo peer cùng cấu hình</option><option value="active">Router đã có WireGuard · chỉ tạo client</option></select></label>'),
 textEntry('endpoint','IP công cộng hoặc DDNS','','vpn.example.com'),textEntry('listen','Cổng UDP',s.wgPort),textEntry('clientip','IP thiết bị trong VPN',free||''),textEntry('clientdns','DNS thiết bị (tùy chọn)','','Ví dụ 1.1.1.1'),
 full('<label class="field">Lưu lượng qua tunnel<select id="scope"><option value="lan">Chỉ LAN và IP tunnel router</option><option value="all">Toàn bộ IPv4</option></select></label>'),
 full('<div id="existingPublic" hidden>'+textEntry('publicwg','Khóa công khai WireGuard của router','','Base64')+desc('Dùng dải tunnel và LAN của biểu mẫu để tính tuyến. Đảm bảo địa chỉ peer chưa được cấp trên router thật.')+'</div>'))+
 hint('LAN '+esc(s.lan.ip)+' · WireGuard '+esc(s.wgIp)+'. Cần endpoint truy cập được từ Internet. Nếu dùng CGNAT, kiểm tra đường vào trước.')+'<div class="end">'+btn('go:6','Thiết lập VPN')+suiteBtn('generate','Tạo QR và cấu hình','key','btn primary')+'</div>')+
 '<div id="phoneOutput"></div>'+section('lock','Cách kết nối',desc('Cài ứng dụng WireGuard trên iPhone. Mở QR trên màn hình khác rồi quét trong ứng dụng. Nếu đang dùng chính iPhone, tải .conf và nhập từ Tệp. Khóa riêng của client chỉ có trong QR và file .conf.'))
}
async function generatePhone(){
 if(is6(s))throw Error('WireGuard cần RouterOS 7.')
 const val=k=>$(k).value.trim(),host=val('endpoint'),port=val('listen'),address=val('clientip'),dns=val('clientdns'),existing=val('qrMode')==='active'
 const lan=subnet(s.lan.ip),net=subnet(s.wgIp),all=val('scope')==='all'
 if(!lan||!net?.has(address)||net.a===address||s.peers.some(p=>p.ip===address))throw Error('IP peer phải còn trống trong dải WireGuard và khác IP router.')
 if(!existing&&s.peers.length&&!s.wgPrivate)throw Error('Đã có peer nhưng chưa có khóa riêng router. Hãy dùng chế độ router đã có hoặc nhập đúng khóa trong VPN.')
 if(!existing&&((!all&&!s.wgLan)||(all&&!s.masq)))throw Error('Kiểm tra quyền truy cập LAN hoặc NAT Masquerade trước khi tạo client.')
 if(!existing&&s.wg&&port!==s.wgPort)throw Error('Đổi cổng WireGuard tại mục VPN trước để tránh thay đổi peer khác.')
 if(!existing&&s.peers.length>=200)throw Error('Đã đạt giới hạn 200 peer.')
 const serverPrivate=existing?'':s.wgPrivate||newWG()
 const server=existing?val('publicwg'):await deriveWG(serverPrivate)
 const priv=newWG(),key=await deriveWG(priv)
 if(existing&&(!wgKey(server)||wgBytes(server).every(n=>n===0)))throw Error('Nhập khóa công khai router dạng Base64.')
 const client=phoneConfig({host,port,ip:address,dns,server,privateKey:priv,allowed:all?'0.0.0.0/0':lan.cidr+', '+net.a+'/32'})
 const qr=makeQR(client)
 if(tab!==15)return
 if(!existing){
  if(s.peers.some(p=>p.ip===address))throw Error('IP đã được cấp cho peer khác.')
  const candidate={...s,wg:true,wgPort:port,wgPrivate:serverPrivate,peers:[...s.peers,{ip:address,key}]}
  const invalid=validate(candidate).errors.find(e=>e.tab===6||e.tab===7)
  if(invalid)throw Error(invalid.msg)
  s=candidate
 }
 state3.phone=client
 $('phoneOutput').innerHTML=section('wifi','QR cá nhân · '+esc(address),'<div class="qrResult"><div class="qr">'+qr+'</div><div><b>Khóa công khai của iPhone</b><code>'+esc(key)+'</code>'+desc(existing?'Thêm khóa công khai trên vào peer của router hiện có, đặt Allowed Address bằng '+esc(address)+'/32. Biểu mẫu không bị thay đổi.':'Đã thêm peer vào mục VPN. Xuất file tổng và lưu khóa router an toàn. Cấu hình này chưa được áp dụng lên thiết bị.')+'<div class="tools">'+suiteBtn('conf','Tải .conf','download','btn primary')+suiteBtn('hideqr','Ẩn và xóa QR')+'</div>'+hint('Tải file trước khi rời trang. Kho chi nhánh không lưu khóa riêng.')+'</div></div>')
 $('phoneOutput').scrollIntoView({block:'nearest'})
}
function simulatePlan(st,links){
 const online=links.map((v,i)=>v?i:-1).filter(i=>i>=0)
 if(!online.length)return st.wans.map(()=>0)
 const weights=st.mode==='pcc'?pccShares(st.wans):st.wans.map(()=>1),alloc=st.wans.map(()=>0)
 if(st.mode==='pcc')weights.forEach((v,i)=>alloc[links[i]?i:online[0]]+=v)
 else if(st.mode==='ecmp')online.forEach(i=>alloc[i]++)
 else alloc[online[0]]=1
 const total=alloc.reduce((a,b)=>a+b,0)
 return alloc.map(x=>100*x/total)
}
function simBody(){
 return desc('Bật hoặc tắt từng đích để mô phỏng đường ra cho kết nối mới. Không gửi ping từ trình duyệt.')+
 s.wans.map((w,i)=>'<div class="sim"><strong>WAN '+(i+1)+' · '+esc(w.label||w.type.toUpperCase())+'</strong>'+((s.wans.length>1&&s.health)?probeIPs(w,i):['Kết nối khả dụng']).map((x,j)=>'<label class="toggle">'+esc(x)+'<input type="checkbox" data-link="'+i+'" id="sim'+i+'-'+j+'" checked></label>').join('')+'</div>').join('')+'<div id="simResult"></div>'+hint('Số liệu là tỷ lệ kết nối ước tính theo bảng tuyến, không đo tốc độ hay thời gian chuyển mạch. Phiên đang chạy có thể bị gián đoạn.')
}
function updateSim(){
 const links=s.wans.map((_,i)=>[...document.querySelectorAll('[data-link="'+i+'"]')].some(e=>e.checked))
 const split=simulatePlan(s,links)
 $('simResult').innerHTML=links.some(Boolean)?'<div class="ratios">'+split.map((r,i)=>'<div><b>WAN '+(i+1)+'</b><progress max="100" value="'+r+'"></progress><strong>'+Number(r.toFixed(1))+'%</strong>'+desc(!links[i]?'Mất kết nối':r?'Đang nhận kết nối':'Dự phòng')+'</div>').join('')+'</div>':'<div class="notice error">Không còn WAN khả dụng.</div>'
}
function labPage(){
 if(is78(s))return section('pulse','RouterOS 7.8',desc('Lab dry-run không hỗ trợ 7.8. Kiểm tra trên thiết bị dự phòng cùng phiên bản.'))
 if(is6(s))return section('pulse','Thử mất kết nối WAN',desc('Mô phỏng tỷ lệ kết nối của hồ sơ RouterOS 6.49.x, không phải kiểm tra trực tiếp router.'),suiteBtn('simulation','Mở mô phỏng','pulse','btn primary'))+section('code','Kiểm tra CHR 6.49.x',desc('Gói CHR tự động của RouterKit sử dụng dry-run v7. Với v6, chỉ thử trên CHR 6.49.x sạch hoặc thiết bị dự phòng, ngắt WAN, sao lưu và kiểm tra từng bước. Chưa nghiệm thu tự động.'));
 const pkg=state3.lab,r=state3.report
 return section('pulse','Thử mất kết nối WAN',desc('Chế độ hiện tại · '+esc(modes[s.mode]))+'<div class="tools">'+btn('go:1','Chỉnh WAN','globe')+suiteBtn('simulation','Mở mô phỏng','pulse','btn primary')+'</div>')+
 section('code','Kiểm tra trên MikroTik CHR',desc('Máy ảo chạy trên PC qua QEMU. Trang này tạo gói thử và đọc kết quả, không tự kết nối router. File thử thay các bí mật bằng giá trị mẫu, vẫn giữ địa chỉ mạng và tên thiết bị.')+
 '<ol><li>Cài Python 3.10+ và QEMU x86_64. Tải <a class="link" href="https://download.mikrotik.com/routeros/7.20.8/chr-7.20.8.img.zip" target="_blank" rel="noopener noreferrer">CHR 7.20.8 từ MikroTik</a> hoặc dùng bản CHR sạch tương thích.</li><li>Đặt hai file dưới đây cùng thư mục với CHR.<div class="tools"><a href="chr-lab.py" class="btn" download>'+I('download')+'chr-lab.py</a>'+suiteBtn('labfile','Tạo gói lab JSON','download','btn primary')+'</div></li><li>Chạy trong Terminal. Nếu dùng Windows, có thể thay python3 bằng py.<pre>python3 chr-lab.py routerkit-lab.json chr-7.20.8.img.zip</pre></li><li>Nạp báo cáo routerkit-lab.report.json. Khi đã đóng trang, mở lại gói JSON đã dùng để kiểm tra đúng mã SHA-256.</li></ol>'+
 '<div class="tools">'+picker('labInput','Mở gói đã tạo')+picker('reportInput','Nạp báo cáo')+'</div>'+hint('Chỉ kiểm tra cú pháp qua dry-run. Không giả lập radio, modem, máy chủ PPPoE, ISP, tải CPU phần cứng hay xác nhận khả năng truy cập từ xa.'))+
 (pkg?section('shield','Gói đang đối chiếu',desc(pkg.ports+' cổng CHR · '+pkg.rsc.split('\n').length+' dòng · Đối chiếu gói đã tạo, độc lập với chỉnh sửa mới trong biểu mẫu.')+
 (r?'<div class="'+(r.syntax?'ok':'notice error')+'">CHR '+esc(r.version)+' · '+(r.syntax?'Không phát hiện lỗi cú pháp.':'Kiểm tra lệnh gần dòng '+esc(r.line||'?')+'.')+'</div><code>'+esc(r.sha256)+'</code>':hint('Chưa có báo cáo cho gói này.'))):'')+
 section('check','Kết quả thử mẫu trên CHR 7.20.8',desc('Đây là bài thử của phiên bản 3.0 trong mạng cách ly, độc lập với cấu hình anh đang mở.')+
 '<div class="finding"><b>Tự khôi phục</b><div>Hết hạn xác nhận, router ảo khởi động lại, trở về tên cũ và xóa IP thử cùng lịch hẹn.</div></div><div class="finding"><b>Hai WAN</b><div>Đã nhập mẫu PPPoE và DHCP, PCC 3:1, VLAN 88, WireGuard và CAKE.</div></div><div class="finding"><b>Chuyển tuyến</b><div>WAN 1 IP tĩnh → WAN 2 DHCP → WAN 1. Hai đích ping WAN 1 mất phản hồi rồi hoạt động lại. Gateway vẫn trả lời ARP.</div></div>'+hint('Mẫu kiểm thử nội bộ không có trong bản Public.'))
}
function compareVersion(row){
 const changes=[]
 function compare(a,b,path){
  if(a&&b&&typeof a==='object'&&typeof b==='object'){
   for(const k of new Set([...Object.keys(a),...Object.keys(b)]))compare(a[k],b[k],path?path+'.'+k:k)
  }else if(a!==b)changes.push([path,JSON.stringify(a)??'—',JSON.stringify(b)??'—'])
 }
 compare(row.data.project,clean(s),'')
 modal('Khác biệt với '+row.branch,desc('Hồ sơ đã lưu bên trái, biểu mẫu hiện tại bên phải. Không so sánh mật khẩu.')+changes.map(([p,a,b])=>'<div class="finding"><b>'+esc(p)+'</b><div><code>'+esc(a)+'</code> → <code>'+esc(b)+'</code></div></div>').join('')+hint(changes.length+' mục khác nhau.'),true)
}
function setReview(k,t){state3[k]=t;if($(k))$(k).value=t;if($('report'))$('report').replaceChildren()}
function reportFile(name,data){saveFile(name,JSON.stringify(data,null,2))}
function showError(e){notify(e.name==='NotSupportedError'?'Trình duyệt chưa hỗ trợ X25519. Dùng Safari hoặc Chrome mới trên HTTPS.':e.message||'Không thực hiện được thao tác.')}
document.addEventListener('input',e=>{
 if(['left','right'].includes(e.target.id))setReviewFromField(e.target)
 if(tab===15&&e.target.closest('#content')&&$('phoneOutput')){state3.phone='';$('phoneOutput').replaceChildren()}
})
function setReviewFromField(e){state3[e.id]=e.value;$('report')?.replaceChildren()}
document.addEventListener('change',async e=>{
 const el=e.target
 if(el.dataset.link!==undefined)updateSim()
 if(el.id==='qrMode')$('existingPublic').hidden=el.value!=='active'
 if(!el.dataset.suite||!el.files?.length)return
 const file=el.files[0];el.value=''
 try{
  if(file.size>3000000)throw Error('Chỉ nhận file nhỏ hơn 3 MB.')
  const t=await file.text()
  if(el.id==='leftFile'||el.id==='rightFile'){setReview(el.id.replace('File',''),t);return}
  const obj=JSON.parse(t)
  if(el.id==='catalogFile'){importCatalog(obj);render();notify('Đã hợp nhất các phiên bản mới.')}
  if(el.id==='labInput'){
   if(obj.format!=='routerkit-chr-3'||typeof obj.rsc!=='string'||!Number.isInteger(obj.ports)||obj.ports<1||obj.ports>16)throw Error('Gói lab không hợp lệ.')
   state3.lab=obj;state3.report=null;render()
  }
  if(el.id==='reportInput'){state3.report=await readReport(obj,state3.lab);render()}
 }catch(e){showError(e)}
})
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-act^="suite:"]')
 if(!b)return
 const [,a,k]=b.dataset.act.split(':')
 try{
  if(a==='file')$(k).click()
  if(a==='current')setReview(k,reviewCopy(s))
  if(a==='demo'){setReview('left','/ip address\nadd address=172.16.99.1/24 interface=bridge-lan\nadd address=172.16.99.2/24 interface=ether2\n/ip dns set allow-remote-requests=yes\n/ip firewall filter add chain=forward action=fasttrack-connection connection-state=established,related\n/queue simple add name=guest target=172.16.99.0/24 max-limit=10M/50M');analyze()}
  if(a==='clear'){setReview('left','');setReview('right','')}
  if(a==='swap'){const prev=state3.left;setReview('left',state3.right);setReview('right',prev)}
  if(a==='audit')analyze()
  if(a==='auditfile')reportFile('routerkit-review.json',inspectRsc(state3.left))
  if(a==='diff')compareViews()
  if(a==='difffile')reportFile('routerkit-diff.json',compareRsc(state3.left,state3.right))
  if(a==='generate'){b.disabled=true;await generatePhone()}
  if(a==='conf'&&state3.phone)saveFile('RouterKit-iPhone.conf',state3.phone)
  if(a==='hideqr'){state3.phone='';render()}
  if(a==='savebranch'){saveBranch($('branch').value);render();notify('Đã lưu phiên bản trên trình duyệt này.')}
  if(a==='allbranches')reportFile('routerkit-branches.json',{format:'routerkit-fleet-3',rows:validatedProfiles(profiles())})
  if(['load','version','delete','erase'].includes(a)){
   const rows=validatedProfiles(profiles()),r=rows.find(row=>row.id===k)
   if(!r)throw Error('Không tìm thấy phiên bản.')
   if(a==='load'){state3.branch=r.branch;stage(restore(r.data),'Mở '+r.branch+' · '+r.data.project.identity+'. Thay biểu mẫu hiện tại và yêu cầu nhập lại các thông tin bí mật.')}
   if(a==='version')compareVersion(r)
   if(a==='delete')modal('Xóa phiên bản?',desc(esc(r.branch)+' · '+formatDate(r.time))+ '<div class="end">'+btn('close','Hủy')+suiteBtn('erase:'+k,'Xóa phiên bản','','btn delete')+'</div>')
   if(a==='erase'){persistProfiles(rows.filter(x=>x.id!==k));$('modal').close();render()}
  }
  if(a==='simulation'){modal('Mô phỏng WAN',simBody());updateSim()}
  if(a==='labfile'){state3.lab=labPackage(s);state3.report=null;reportFile('routerkit-lab.json',state3.lab);render()}
 }catch(e){showError(e)}finally{b.disabled=false}
})
