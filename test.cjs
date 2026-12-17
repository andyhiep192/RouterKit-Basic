const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const {devices,defaults,build,validate,preset,restore,clean,parseRsc,wan,vlan,net,subnet}=vm.runInNewContext(fs.readFileSync('dist/engine.js','utf8')+';({devices,defaults,build,validate,preset,restore,clean,parseRsc,wan,vlan,net,subnet})',{TextEncoder,crypto:require('node:crypto').webcrypto})
let count=0
function test(label,f){f();console.log('OK',label);count++}
const fails=s=>assert.throws(()=>build(s))
const load=p=>restore({format:'routerkit-2',project:p})
for(const m in devices)test(m,()=>{
 const s=defaults(m),t=build(s)
 assert.equal(t,build(load(s)))
 assert.ok(!t.includes('undefined')&&!t.includes('NaN'))
 assert.ok(!t.includes('bridge=bridge-lan interface=ether1 '))
 assert.match(t,/add interface=ether1 use-peer-dns=no/)
 assert.ok(t.indexOf('chain=input action=drop')<t.indexOf('/ip dhcp-client enable'))
 assert.equal(parseRsc(t,m).state.lan.ip,s.lan.ip)
})
test('Dual WAN failover and secret escaping',()=>{
 const s=preset();fails(s)
 Object.assign(s.wans[0],{user:'lab',password:'a$"\\b!'})
 const t=build(s)
 assert.match(t,/main:2,to_wan1:3,to_wan2:1/)
 assert.ok(t.includes('password="a\\$\\"\\\\b!"'))
 assert.ok(!t.includes('fasttrack')&&!t.includes('classifier='))
 assert.equal(clean(s).wans[0].password,'')
 assert.equal(parseRsc(t,s.model).state.wans[0].password,'')
})
test('PCC for 2–4 WANs',()=>{
 for(let n=2;n<=4;n++){
 const s=defaults();s.mode='pcc'
 while(s.wans.length<n)s.wans.push(wan('ether'+(s.wans.length+1)))
 const t=build(s)
 assert.equal((t.match(/per-connection-classifier=/g)||[]).length,n)
 assert.equal((t.match(/chain=output/g)||[]).length,n)
 assert.ok(!t.includes('fasttrack'))
 }
})
test('WAN tag + static',()=>{
 const s=defaults();Object.assign(s.wans[0],{tag:'50',type:'static',ip:'192.168.100.10/24',gateway:'192.168.100.1'})
 assert.match(build(s),/address=192.168.100.10\/24 interface=isp1/)
 s.wans[0].gateway='192.168.88.1';fails(s)
})
test('Duplicate WAN, missing management port, invalid model',()=>{
 const s=preset();Object.assign(s.wans[0],{user:'test',password:'test',port:'ether2'});fails(s)
 s.wans[0].port='ether1';for(const p in s.roles)s.roles[p].type='off';fails(s)
 assert.throws(()=>load({...s,model:'__proto__'}))
})
test('VLAN filtering, overlap, DHCP boundaries',()=>{
 const s=defaults();s.vlans.push(vlan());fails(s)
 s.roles.ether3.type='trunk';s.roles.ether4={type:'access',id:'88'}
 assert.match(build(s),/vlan-ids=88 tagged=bridge-lan,ether3 untagged=ether4/)
 s.lan=net('172.16.88.1/24');fails(s)
 s.lan=net('172.16.99.1/24');s.lan.start='172.16.99.1';fails(s)
 assert.equal(subnet('172.16.98.7/22').cidr,'172.16.96.0/22')
})
test('VPN, port forwarding, queues and Wi-Fi',()=>{
 const s=defaults('hAP ax²')
 Object.assign(s,{wifi:true,wifiPass:'lab-password',wg:true,l2tp:true,psk:'lab-password',vpnPass:'lab-password',vpnUser:'test',admin:'lab-password',hairpin:true})
 s.queues.push({target:'192.168.88.33',up:'2',down:'4'})
 s.forwards.push({protocol:'tcp',ext:'2099',int:'8080',ip:'192.168.88.33',source:''})
 s.watch.push({host:'1.1.1.1',interval:'30'})
 const t=build(s)
 for(const sig of ['wireguard add','wifi set','ipsec-secret','dst-nat','netwatch add','max-limit=2M/4M'])assert.ok(t.includes(sig))
 assert.ok(!t.includes('fasttrack'))
 assert.ok(!JSON.stringify(clean(s)).includes('lab-password'))
 s.forwards.push(s.forwards[0]);fails(s)
})
test('Structured import, unsupported statements, invalid data',()=>{
 const source='/system identity\nset name=TEST\n/ip dns\nset servers=1.1.1.1\n/system script\nadd name=unknown source="ignore"'
 const s=parseRsc(source,'RB5009').state
 assert.equal(s.identity,'TEST')
 assert.ok(!build(s).includes('unknown'))
 assert.throws(()=>parseRsc('/system reboot','RB5009'))
 s.wans[0].port='ether1\n/test';fails(s);assert.throws(()=>load(s))
})
test('Time limit, one-shot rollback and manual confirmation',()=>{
 for(const min of ['1','10','15','120']){
  const s=defaults();s.rollback=min;const code=build(s)
  assert.ok(code.indexOf('backup save')<code.indexOf('scheduler add name="rk-restore"'))
  assert.ok(code.indexOf('scheduler add name="rk-restore"')<code.indexOf('/system identity'))
  assert.ok(code.includes('run-count] > '+(+min*2)+')'))
  assert.ok(code.includes('interval=30s'))
  assert.ok(code.indexOf('disable $rkId')<code.indexOf('backup load'))
  assert.equal(code.split('\n').filter(l=>l.includes('scheduler remove')&&!l.startsWith('#')).length,0)
  const keys=code.match(/password="[0-9a-f]{40}"/g)
  assert.equal(keys.length,2);assert.equal(keys[0],keys[1])
  assert.ok(code.includes('Backup missing')&&code.includes('Existing rk-restore'))
 }
})
test('Backup without timer, manual mode and invalid deadlines',()=>{
 const s=defaults();s.rollback='0'
 assert.match(build(s),/backup save/);assert.ok(!build(s).includes('backup load'))
 for(const v of ['121','-1','0s','1.1','']){s.rollback=v;fails(s)}
 s.backup=false;assert.ok(!build(s).includes('backup save'))
})
test('Import V1 with no automatic reboot',()=>{
 const s=defaults();delete s.rollback;delete s.bridge
 const r=restore({format:'routerkit-1',project:s})
 assert.equal(r.rollback,'0');assert.equal(r.bridge,'bridge-lan')
})
test('ECMP with LTE and DHCP',()=>{
 const s=defaults();s.mode='ecmp';s.wans.push(wan('ether2','lte'))
 let t=build(s);assert.ok(t.includes('gateway=lte1 routing-table=main distance=1'))
 assert.match(t,/default-route-tables=main:1/);assert.match(t,/bridge=bridge-lan interface=ether2 /)
 s.wans[0].type='lte';fails(s)
})
test('VLAN via VPN with fallback blocked and private keys redacted',()=>{
 const s=defaults();s.roles.ether3.type='trunk';s.vlans.push({...vlan(),via:'office'})
 s.tunnels.push({type:'wg',name:'office',host:'vpn.example.org',port:'51820',ip:'10.80.0.2/32',privateKey:'Q'.repeat(43)+'=',key:'P'.repeat(43)+'='})
 const code=build(s);assert.match(code,/in-interface=vlan88 out-interface-list=WAN/);assert.match(code,/lookup-only-in-table table=via-office/)
 assert.ok(!code.includes('fasttrack'));assert.equal(clean(s).tunnels[0].privateKey,'')
 s.tunnels[0].ip='192.168.88.5/32';fails(s)
 s.tunnels[0]={type:'l2tp',name:'office',host:'vpn.example.org',user:'test',password:'test',psk:'test'}
 assert.match(build(s),/l2tp-client add/);s.tunnels=[];fails(s)
})
test('WiFi multiple SSIDs and CAPsMAN',()=>{
 const s=defaults('hAP ax³')
 Object.assign(s,{wifi:true,caps:true,wifiPass:'test-pass',extraSSIDs:[{ssid:'guest',band:'2',guest:true,vid:'88',wifiPass:'test-guest'}]})
 s.vlans.push(vlan())
 const t=build(s);assert.match(t,/tagged=bridge-lan,rk-wifi2-1/);assert.match(t,/slave-configurations=rk-ssid1/)
 assert.equal(clean(s).extraSSIDs[0].wifiPass,'')
})
test('RouterOS import handles common fields and flags skipped rules',()=>{
 const s=defaults('RB760iGS');s.bridge='br-office';s.roles.ether3.type='trunk';s.vlans.push(vlan())
 s.forwards=[{name:'Web',protocol:'tcp',ext:'8443',int:'443',ip:'192.168.88.3',source:''}]
 s.queues=[{name:'test',up:'5',down:'20',target:'192.168.88.40'}]
 const code=build(s);assert.ok(!code.includes('bridge-lan'))
 const r=parseRsc(code,'RB5009');assert.equal(r.state.model,'RB760iGS');assert.equal(r.state.vlans[0].id,'88')
 assert.equal(r.state.roles.ether3.type,'trunk');assert.equal(r.state.forwards.length,1);assert.equal(r.state.queues[0].up,'5');assert.ok(r.skipped.length)
})
test('CAKE, NextDNS, SNMP, Telegram and secret redaction',()=>{
 const s=defaults();Object.assign(s,{qos:'cake',doh:'nextdns',nextId:'abcd12',snmp:true,community:'MyTestingString',botToken:'12345678:'+'A'.repeat(30),chat:'-11111',watch:[{host:'1.1.1.1',interval:'30',name:'Test'}]})
 const t=build(s);for(const text of ['kind=cake','dns.nextdns.io/abcd12','/snmp community add','check-certificate=yes','telegram.org'])assert.ok(t.includes(text))
 const safe=JSON.stringify(clean(s));assert.ok(!safe.includes(s.community)&&!safe.includes(s.botToken))
 s.watch[0].name='bad"command';fails(s)
})
test('BTH model restrictions, admin subnet and IPv6',()=>{
 const s=defaults('RB760iGS');s.bth=true;fails(s)
 const r=defaults();r.bth=true;r.bthUsers='test';r.ipv6='secure';r.winFrom='192.168.88.10/32'
 const t=build(r);assert.match(t,/back-to-home-users add/);assert.match(t,/protocol=icmpv6/)
 r.winFrom='0.0.0.0/0';fails(r)
})
test('RSC import skips restricted port-forward and rejects malformed role',()=>{
 const x=parseRsc('/system identity set name=my-router\n/ip firewall nat add chain=dstnat action=dst-nat src-address-list=trusted protocol=tcp dst-port=443 to-addresses=192.168.88.4','RB5009')
 assert.equal(x.state.forwards.length,0)
 const s=defaults();s.roles.ether1.type='invalid';assert.throws(()=>load(s))
})
test('Gallery assets for each exact model',()=>{
 const catalog=vm.runInNewContext(fs.readFileSync('dist/art.js','utf8')+';catalog')
 let images=0
 for(const model of Object.keys(devices)){
  const [prefix,short,slug,count]=catalog[model]
  assert.ok(short&&slug)
  for(let i=0;i<count;i++){
   const f=fs.readFileSync('dist/routers/'+prefix+i+'.webp')
   assert.equal(f.toString('ascii',8,12),'WEBP')
   images++
  }
 }
 assert.equal(images,23)
})
console.log('Total passed',count)
