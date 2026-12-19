'use strict'
;(function(root,factory){
 const api=factory()
 if(typeof module==='object')module.exports=api
 else {root.CfgLab=api;root.addEventListener('DOMContentLoaded',()=>api.mount(root.document))}
})(globalThis,function(){
 const models=['2915','2926','2928be','2136ax','2927','2927F','2927ac','2865','3910']
 const cases=[
  {id:'baseA',name:'01 · Baseline A',detail:'CFG từ router thử sạch, cấu hình tối thiểu và dữ liệu giả lập.'},
  {id:'baseB',name:'02 · Baseline B',detail:'Backup lần hai, không thay đổi bất kỳ cấu hình nào.'},
  {id:'change',name:'03 · Một thay đổi nhỏ',detail:'Chỉ đổi tên router từ RK-LAB-A thành RK-LAB-B trong Web UI; lưu và backup.'},
  {id:'revert',name:'04 · Đảo thay đổi',detail:'Đổi tên router trở về RK-LAB-A; lưu và backup.'},
  {id:'wan',name:'WAN',detail:'Từ baseline, thiết lập WAN thử (không dùng tài khoản ISP thật).'},
  {id:'lan',name:'LAN / DHCP',detail:'Từ baseline, thay đổi một tham số DHCP trong LAN thử nghiệm.'},
  {id:'vlan',name:'VLAN',detail:'Từ baseline, tạo một VLAN thử và giữ cổng quản trị riêng.'},
  {id:'firewall',name:'Firewall',detail:'Từ baseline, tạo rule block thử giới hạn mạng lab.'},
  {id:'nat',name:'NAT',detail:'Từ baseline, tạo port redirection trong môi trường cô lập.'},
  {id:'vpn',name:'VPN',detail:'Từ baseline, tạo một IPsec profile thử, PSK giả lập, profile tắt.'},
  {id:'qos',name:'QoS',detail:'Từ baseline, định nghĩa một lớp QoS thử.'}
 ]
 const max=32*1024*1024, maxTotal=64*1024*1024
 const fileValid=(name,size)=>typeof name==='string'&&/^[^/\\\x00-\x1f]+\.cfg$/i.test(name)&&Number.isInteger(size)&&size>0&&size<=max
 function meta(model,firmware,hardware,profile,backupMode){
  if(!models.includes(model))throw Error('Chọn model chính xác.')
  const clean=(v,label,required=false)=>{v=String(v||'').trim();if((required&&!v)||v.length>64||!/^[a-zA-Z0-9 ._()+-]*$/.test(v))throw Error(label+' chỉ gồm chữ, số và ký tự . _ ( ) + -; tối đa 64 ký tự.');return v}
  if(!['not-protected','password-protected','unknown'].includes(backupMode))throw Error('Chọn chế độ backup.')
  return {model,firmware:clean(firmware,'Firmware',true),hardware:clean(hardware,'Hardware revision'),profile:clean(profile,'Profile version'),backupMode}
 }
 async function fingerprint(bytes,subtle){
  if(!(bytes instanceof Uint8Array)||!bytes.length||bytes.length>max)throw Error('Dữ liệu phải có từ 1 byte đến 32 MiB.')
  if(!subtle)throw Error('SHA-256 cần HTTPS hoặc môi trường offline tương thích.')
  const digest=await subtle.digest('SHA-256',bytes)
  return {size:bytes.length,sha256:Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')}
 }
 function compare(a,b){
  if(!(a instanceof Uint8Array)||!(b instanceof Uint8Array)||a.length===0||b.length===0)throw Error('Hai mẫu phải là các mảng byte không rỗng.')
  const n=Math.min(a.length,b.length)
  let prefix=0,suffix=0,changed=0,blocks=0,run=false
  while(prefix<n&&a[prefix]===b[prefix])prefix++
  // Count suffix without double-counting matched prefix.
  while(suffix<n-prefix&&a[a.length-1-suffix]===b[b.length-1-suffix])suffix++
  for(let i=0;i<n;i++){
   if(a[i]!==b[i]){changed++;if(!run)blocks++;run=true}
   else run=false
  }
  return {sizeDelta:b.length-a.length,commonLength:n,changedPositions:changed,changeRuns:blocks,commonPrefix:prefix,commonSuffix:suffix,identical:a.length===b.length&&changed===0}
 }
 async function report(metadata,inputs,subtle){
  const result={schema:'routerkit-draytek-cfg-lab/v1',scope:'lab-only; not a CFG validator or generator',device:metadata,samples:[],observations:[],certification:'not-tested'}
  const bytes=Object.create(null)
  if(cases.reduce((sum,c)=>sum+(inputs[c.id]?.length||0),0)>maxTotal)throw Error('Tổng dung lượng mẫu không vượt 64 MiB.')
  for(const c of cases){
   const input=inputs[c.id]
   if(!input)continue
   const f=await fingerprint(input,subtle)
   result.samples.push({case:c.id,...f})
   bytes[c.id]=input
  }
  if(!bytes.baseA||!bytes.baseB||!bytes.change||!bytes.revert)throw Error('Cần đủ 4 mẫu khảo sát ban đầu (Baseline A, B, thay đổi và đảo thay đổi).')
  for(const c of cases.slice(1))if(bytes[c.id])result.observations.push({against:'baseA',sample:c.id,...compare(bytes.baseA,bytes[c.id])})
  const obs=id=>result.observations.find(x=>x.sample===id)
  result.findings={
   repeatBaselineIdentical:obs('baseB').identical,
   singleChangeIdentical:obs('change').identical,
   revertIdentical:obs('revert').identical,
   moduleSamples:cases.slice(4).filter(c=>bytes[c.id]).length,
   moduleSamplesTotal:cases.length-4
  }
  return result
 }
 function mount(d){
  const $=id=>d.getElementById(id),sel=$('model'),files=$('files'),note=$('status'),analyze=$('analyze'),download=$('download'),out=$('output'),reset=$('reset')
  const inputEntries=Object.create(null)
  let version=0,last=null,busy=false
  for(const model of models){const o=d.createElement('option');o.value=model;o.textContent='Vigor'+model;sel.append(o)}
  const requested=new URL(globalThis.location.href).searchParams.get('model')
  if(models.includes(requested))sel.value=requested
  files.innerHTML=cases.map((c,i)=>'<label class="sample"><span><strong>'+c.name+'</strong><small>'+c.detail+'</small></span><input type="file" accept=".cfg" data-case="'+c.id+'" aria-label="'+c.name+'" '+(i<4?'required':'')+'><span class="sample-state" data-state="'+c.id+'">Chưa chọn</span></label>').join('')
  const allInputs=()=>Array.from(files.querySelectorAll('input'))
  const required=()=>cases.slice(0,4).every(c=>inputEntries[c.id])
  function invalidate(){
   version++;last=null;download.disabled=true;out.hidden=true
   analyze.disabled=busy||!required()||!$('lab-only').checked
  }
  function updateBack(){const u=new URL('index.html',globalThis.location.href);u.searchParams.set('v','20261219-dray5models');u.searchParams.set('model',$('model').value);u.hash='draytek';$('back').href=u.href}
  updateBack()
  files.addEventListener('change',e=>{
   const id=e.target.dataset.case;if(!id)return
   const f=e.target.files[0],state=files.querySelector('[data-state="'+id+'"]')
   delete inputEntries[id]
   if(f&&fileValid(f.name,f.size)&&Object.values(inputEntries).reduce((n,file)=>n+file.size,0)+f.size<=maxTotal){inputEntries[id]=f;state.textContent=(f.size/1024).toFixed(1)+' KiB · sẵn sàng'}
   else{state.textContent=f?'Tệp không hợp lệ (.cfg, 1 byte–32 MiB, tổng ≤64 MiB)':'Chưa chọn';if(f)e.target.value=''}
   note.textContent='Chỉ chọn các CFG đã kiểm soát dữ liệu trong lab.';invalidate()
  })
  for(const id of ['model','firmware','hardware','profile','mode','lab-only']){
   $(id).addEventListener('input',()=>{
    if(id==='model'){for(const input of allInputs()){input.value='';delete inputEntries[input.dataset.case];files.querySelector('[data-state="'+input.dataset.case+'"]').textContent='Chưa chọn'}$('firmware').value='';$('hardware').value='';$('profile').value='';$('mode').value='unknown';$('lab-only').checked=false}
    invalidate();updateBack()
   })
  }
  reset.onclick=()=>{for(const input of allInputs()){input.value='';delete inputEntries[input.dataset.case];files.querySelector('[data-state="'+input.dataset.case+'"]').textContent='Chưa chọn'}$('lab-only').checked=false;invalidate();note.textContent='Đã xóa các lựa chọn. Không có CFG nào được giữ lại.'}
  analyze.onclick=async()=>{
   if(busy||!required()||!$('lab-only').checked)return
   let md
   try{md=meta(sel.value,$('firmware').value,$('hardware').value,$('profile').value,$('mode').value)}catch(e){note.textContent=e.message;return}
   if(md.backupMode==='unknown'){note.textContent='Cần xác định chế độ backup chung của các mẫu.';return}
   const token=version
   busy=true;analyze.disabled=true;download.disabled=true;note.textContent='Đang tính hash và so sánh cục bộ…'
   const bytes=Object.create(null)
   try{
    const capture={...inputEntries}
    for(const c of cases){if(capture[c.id])bytes[c.id]=new Uint8Array(await capture[c.id].arrayBuffer());if(token!==version)return}
    last=await report(md,bytes,globalThis.crypto.subtle)
    if(token!==version){last=null;return}
    const f=last.findings
    $('summary').textContent='Vigor'+md.model+' · '+md.firmware+' · '+last.samples.length+' mẫu · '+f.moduleSamples+'/'+f.moduleSamplesTotal+' module'
    $('finding').textContent=(f.repeatBaselineIdentical?'Hai baseline giống byte.':'Hai baseline đã khác dù không đổi cấu hình; không thể suy luận trường dữ liệu chỉ từ khác biệt.')+' '+(f.singleChangeIdentical?'Mẫu thay đổi giống baseline; kiểm tra thao tác lưu và nguồn tệp.':'Mẫu thay đổi có khác biệt.')+' '+(f.revertIdentical?'Mẫu đảo thay đổi trở về đúng byte baseline.':'Mẫu đảo thay đổi chưa trở về đúng byte baseline.')+' Kết quả chỉ là chỉ dấu nghiên cứu, không xác minh khả năng Restore.'
    const tbody=$('rows');tbody.replaceChildren()
    for(const o of last.observations){
     const tr=d.createElement('tr')
     const vals=[cases.find(c=>c.id===o.sample).name,o.identical?'Giống':'Khác',String(o.sizeDelta),o.changedPositions.toLocaleString('vi-VN'),o.commonPrefix.toLocaleString('vi-VN'),o.commonSuffix.toLocaleString('vi-VN')]
     for(const v of vals){const cell=d.createElement('td');cell.textContent=v;tr.append(cell)}tbody.append(tr)
    }
    note.textContent='Đã tạo hồ sơ cục bộ. Bản JSON không chứa CFG gốc, tên tệp hoặc mật khẩu.'
    out.hidden=false;download.disabled=false
   }catch(e){if(token===version){last=null;note.textContent='Không phân tích được: '+e.message}}
   finally{for(const b of Object.values(bytes))b.fill(0);busy=false;analyze.disabled=!required()||!$('lab-only').checked}
  }
  download.onclick=()=>{
   if(!last)return
   const a=d.createElement('a'),blob=new Blob([JSON.stringify(last,null,2)+'\n'],{type:'application/json'}),url=URL.createObjectURL(blob)
   a.href=url;a.download='RouterKit-CFG-Lab-Vigor'+last.device.model+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
  }
  invalidate()
 }
 return {models,cases,fileValid,meta,fingerprint,compare,report,mount}
})
