'use strict'
// Model-specific product gallery. Photo sources and hardware codes are in PHOTOS.md.
const catalog={
 RB5009:['rb5009','RB5009','rb5009ug_s_in',2],
 RB760iGS:['hexs','hEX S','hex_s',4],
 RB750Gr3:['hex','hEX','RB750Gr3',3],
 RB3011:['rb3011','RB3011','RB3011UiAS-RM',2],
 RB4011:['rb4011','RB4011','rb4011igs_rm',4],
 'hAP ax²':['ax2','hAP ax²','hap_ax2',2],
 'hAP ax³':['ax3','hAP ax³','hap_ax3',3],
 CCR2004:['ccr','CCR2004','ccr2004_1g_12s_2xs',3]
}
function photo(k,n=0){
 return 'routers/'+catalog[k][0]+n+'.webp'
}
function routerArt(k){
 const [id,label,slug,total]=catalog[k]
 return `<button class="photoMain ${id}" data-act="zoom:0" aria-label="Phóng to ảnh ${devices[k].name}">
 <img src="${photo(k)}" alt="${devices[k].name}" decoding="async">
 <span class="zoom">${I('expand',17)}</span></button>
 <div class="angles">${Array.from({length:total},(_,j)=>`<button data-act="angle:${j}" aria-pressed="${j===0}" aria-label="Góc ảnh ${j+1} của ${label}"><span></span></button>`).join('')}</div>`
}
function productBanner(){
 const keys=is6(s)?ros6Models:['RB760iGS','RB5009','RB3011','hAP ax²','hAP ax³']
 return `<div class="showInner"><div class="showText"><div class="tiny">ROUTERKIT <b>3.0</b></div><div class="headline">Cấu hình MikroTik</div><div class="lead">Chọn nhanh thiết bị để tạo script ${rosVersions[s.ros]}.</div></div>
 <div class="models models-five">${keys.map(k=>`<button class="pick ${catalog[k][0]}" data-act="choose:${k}" aria-label="Chọn ${catalog[k][1]}" aria-pressed="${s.model===k}"><span><img src="${photo(k)}" alt="${devices[k].name}"></span><strong>${catalog[k][1]}</strong></button>`).join('')}</div></div>`
}
function chooseModel(k){
 if(!supportedModel(k,s.ros)||s.model===k)return
 const next={...s,model:k,identity:defaults(k,s.ros).identity,ipv6Reviewed:false,wans:[wan()],roles:roles(k),mode:'single',wifi:false,wifiPass:''}
 if(JSON.stringify(s)===JSON.stringify(defaults(s.model,s.ros))){s=next;render();return}
 stage(next,'Đổi sang '+devices[k].name+' sẽ đặt lại tên, cổng, WAN và Wi-Fi tích hợp. Các mục khác được giữ lại, hãy kiểm tra trước khi xuất.')
}
function angle(n){
 const el=document.querySelector('.photoMain')
 el.querySelector('img').src=photo(s.model,n)
 el.dataset.act='zoom:'+n
 document.querySelectorAll('.angles button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
}
function zoom(n){
 const k=s.model,[id,label,slug,total]=catalog[k]
 modal(devices[k].name,`<div class="gallery"><img src="${photo(k,n)}" alt="${devices[k].name} · góc ${n+1}"></div><div class="thumbs">${Array.from({length:total},(_,i)=>`<button aria-pressed="${n===i}" data-act="zoom:${i}" aria-label="Xem ảnh ${i+1}"><img src="${photo(k,i)}" alt=""></button>`).join('')}</div><div class="sourcePhoto"><a href="https://mikrotik.com/product/${slug}" target="_blank" rel="noopener noreferrer">Ảnh sản phẩm từ MikroTik</a><span>${n+1} / ${total}</span></div>`,true)
 angle(n)
}
